/* Bíblia Graphé — grifos, anotações, favoritos, leitura e plano salvos na nuvem.
   O aparelho continua sendo a fonte principal (funciona sem internet); quando há conexão,
   junta o que mudou aqui com o que mudou em outros aparelhos, comparando com a última versão sincronizada. */
'use strict';
(function () {
  const cloud = G.cloud;
  const MAPS = ['hl', 'notes', 'fav', 'read', 'seenNotes', 'medals'];
  const LISTS = ['days', 'log', 'imgs'];
  const ATOMS = ['plan', 'plansDone', 'stats', 'name'];
  const FIELDS = MAPS.concat(LISTS, ATOMS);
  const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
  const same = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
  const pick = (u) => { const o = {}; FIELDS.forEach((f) => { if (u[f] !== undefined) o[f] = clone(u[f]); }); return o; };

  const mergeMap = (b = {}, l = {}, r = {}) => {
    const out = {}; new Set([...Object.keys(b), ...Object.keys(l), ...Object.keys(r)]).forEach((k) => {
      const v = !same(l[k], b[k]) ? l[k] : !same(r[k], b[k]) ? r[k] : b[k];
      if (v !== undefined && v !== null) out[k] = v;
    });
    return out;
  };
  const keyOf = (x) => (typeof x === 'string' ? x : (x && (x.ts || '') + '|' + (x.t || '') + '|' + (x.b != null ? x.b + '.' + x.c + '.' + x.v : '')) || JSON.stringify(x));
  const mergeList = (b = [], l = [], r = []) => {
    const bk = new Set(b.map(keyOf)), lk = new Set(l.map(keyOf)), rk = new Set(r.map(keyOf));
    const gone = new Set([...bk].filter((k) => !lk.has(k) || !rk.has(k)));
    const seen = new Set(); const out = [];
    l.concat(r).forEach((x) => { const k = keyOf(x); if (gone.has(k) && bk.has(k)) return; if (seen.has(k)) return; seen.add(k); out.push(x); });
    return out;
  };
  const merge = (b, l, r) => {
    const o = {};
    MAPS.forEach((f) => { const m = mergeMap(b[f], l[f], r[f]); if (Object.keys(m).length || l[f] || r[f]) o[f] = m; });
    LISTS.forEach((f) => { if (!l[f] && !r[f]) return; let m = mergeList(b[f], l[f], r[f]);
      if (f === 'days') m = m.filter((x) => typeof x === 'string').sort().slice(-800);
      else m = m.sort((x, y) => (y.ts || 0) - (x.ts || 0)).slice(0, f === 'log' ? 300 : 60);
      o[f] = m; });
    ATOMS.forEach((f) => { const v = !same(l[f], b[f]) ? l[f] : !same(r[f], b[f]) ? r[f] : b[f]; if (v !== undefined) o[f] = clone(v); });
    return o;
  };
  G._syncMerge = merge;

  let busy = false, again = false;
  cloud.syncState = { at: 0, err: '' };
  cloud.sync = async () => {
    if (!cloud.client || !cloud.user) return;
    if (busy) { again = true; return; }
    const uid = cloud.user.id; if (G.userUid !== uid) return;
    if (navigator.onLine === false) return;
    busy = true;
    try {
      for (let tries = 0; tries < 3; tries++) {
        const snapKey = 'sync@' + uid; const snap = G.store.get(snapKey, null);
        const { data: row, error } = await cloud.client.from('user_data').select('data, updated_at').eq('user_id', uid).maybeSingle();
        if (error) throw error;
        const rem = (row && row.data) || {}; const loc = pick(G.user); const base = (snap && snap.data) || {};
        const merged = merge(base, loc, rem);
        let ts = row && row.updated_at;
        if (!same(merged, rem) || !row) {
          if (row) {
            const { data: up, error: e2 } = await cloud.client.from('user_data').update({ data: merged }).eq('user_id', uid).eq('updated_at', row.updated_at).select('updated_at');
            if (e2) throw e2;
            if (!up || !up.length) continue; /* outro aparelho salvou no meio: junta de novo */
            ts = up[0].updated_at;
          } else {
            const { data: ins, error: e3 } = await cloud.client.from('user_data').insert({ user_id: uid, data: merged }).select('updated_at');
            if (e3) { if (String(e3.code) === '23505') continue; throw e3; }
            ts = ins && ins[0] && ins[0].updated_at;
          }
        }
        if (G.userUid !== uid) return;
        const now = pick(G.user);
        if (!same(now, loc)) { again = true; } /* mudou algo aqui durante a sincronização: roda de novo depois */
        else if (!same(merged, loc)) { Object.keys(merged).forEach((f) => { G.user[f] = clone(merged[f]); }); G.saveUser(true); G.afterSyncApply && G.afterSyncApply(); }
        G.store.set(snapKey, { data: merged, at: ts });
        cloud.syncState = { at: Date.now(), err: '' };
        break;
      }
    } catch (e) { cloud.syncState.err = cloud.errorText ? cloud.errorText(e) : String(e); }
    finally { busy = false; if (again) { again = false; setTimeout(() => cloud.sync().catch(() => {}), 1500); } }
  };
  const later = G.debounce(() => cloud.sync().catch(() => {}), 4000);
  G.onUserSaved = () => { if (cloud.user) later(); };
  window.addEventListener('online', () => { if (cloud.user) cloud.sync().catch(() => {}); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && cloud.user && Date.now() - cloud.syncState.at > 60000) cloud.sync().catch(() => {}); });

  /* depois de trocar de conta ou de receber dados de outro aparelho, redesenha o que estiver na tela */
  G.afterUserSwitch = () => {
    const U = G.user;
    ['days', 'log', 'imgs'].forEach((k) => { if (!Array.isArray(U[k])) U[k] = []; });
    ['stats', 'medals', 'read', 'seenNotes', 'hl', 'notes', 'fav'].forEach((k) => { if (!U[k] || typeof U[k] !== 'object') U[k] = {}; });
    try { if (G._booted) G.renderChapter({ keepScroll: true }); } catch (e) {}
    try { G.refreshViews && G.refreshViews(); } catch (e) {}
  };
  G.afterSyncApply = G.debounce(() => G.afterUserSwitch(), 300);
})();
