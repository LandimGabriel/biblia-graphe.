/* Bíblia Graphé — seleção de vários versículos (tocar e segurar) e indicação de gravuras */
'use strict';
(function () {
  const { $, $$, esc } = G;

  /* ---------- referências de listas de versículos ---------- */
  G.vsRuns = (vs) => {
    const a = Array.from(new Set(vs)).sort((x, y) => x - y); const out = [];
    a.forEach((v) => { const last = out[out.length - 1]; if (last && v === last[1] + 1) last[1] = v; else out.push([v, v]); });
    return out;
  };
  G.refList = (b, c, vs, short) => {
    const B = G.BOOKS[b]; const runs = G.vsRuns(vs);
    return (short ? B.abbr : B.name) + ' ' + c + '.' + runs.map(([x, y]) => (x === y ? x : x + '-' + y)).join(', ');
  };
  G.textList = (b, c, vs, tr) => G.vsRuns(vs).map(([x, y]) => { const t = []; for (let v = x; v <= y; v++) t.push(G.verseText(tr || G.settings.tr, b, c, v)); return t.filter(Boolean).join(' '); }).join(' (…) ');

  /* ---------- seleção ---------- */
  const S = (G.sel = { on: false, vs: new Set() });
  let timer = null, sx = 0, sy = 0, suppressUntil = 0, suppressOne = false;
  const inReader = (t) => t && t.closest && t.closest('#reader .v');
  const list = () => Array.from(S.vs).sort((a, b) => a - b);

  const barEl = () => {
    let el = $('#selbar');
    if (!el) {
      el = document.createElement('div'); el.id = 'selbar'; el.className = 'selbar'; el.setAttribute('role', 'toolbar');
      document.body.appendChild(el); el.addEventListener('click', onBar);
    }
    return el;
  };
  const paint = () => {
    $$('#reader .v').forEach((ve) => ve.classList.toggle('picked', S.vs.has(+ve.dataset.v)));
    const el = barEl();
    if (!S.on) { el.classList.remove('open'); document.body.classList.remove('selecting'); return; }
    document.body.classList.add('selecting');
    const vs = list(); const { b, c } = G.pos; const ks = vs.map((v) => G.vkey(b, c, v));
    const allFav = ks.every((k) => G.user.fav[k]);
    let h = '<div class="sb-head"><button class="icon-btn sm" data-sb="close" aria-label="Cancelar seleção">✕</button><b>' + esc(G.refList(b, c, vs)) + '</b><span class="muted small">' + vs.length + (vs.length > 1 ? ' versículos' : ' versículo') + '</span></div>';
    h += '<div class="sb-hl">' + G.HL.map((col) => '<button class="hl-dot hl-' + col + '" data-sbhl="' + col + '" aria-label="Grifar ' + col + '"></button>').join('') + '<button class="hl-dot clear" data-sbhl="" aria-label="Tirar grifo">' + G.ico('none', 'sm') + '</button></div>';
    h += '<div class="sb-acts">';
    h += '<button data-sb="fav" class="' + (allFav ? 'on' : '') + '">' + G.ico('heart') + (allFav ? 'Salvo' : 'Salvar') + '</button>';
    h += '<button data-sb="note">' + G.ico('pen') + 'Anotar</button>';
    h += '<button data-sb="img">' + G.ico('image') + 'Imagem</button>';
    h += '<button data-sb="share">' + G.ico('share') + 'Compartilhar</button>';
    h += '<button data-sb="friend">' + G.ico('send') + 'Amigo</button>';
    h += '<button data-sb="copy">' + G.ico('copy') + 'Copiar</button>';
    h += '<button data-sb="study">' + G.ico('book') + 'Estudo</button>';
    h += '</div>';
    el.innerHTML = h; el.classList.add('open');
  };
  G.selClear = () => { S.on = false; S.vs.clear(); paint(); };
  const toggle = (v) => { if (S.vs.has(v)) S.vs.delete(v); else S.vs.add(v); if (!S.vs.size) S.on = false; paint(); };
  const begin = (v) => { S.on = true; S.vs.add(v); paint(); try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

  const copyText = (b, c, vs) => '"' + G.textList(b, c, vs) + '" — ' + G.refList(b, c, vs) + ' (' + G.TR[G.settings.tr].short + ')';

  async function onBar(e) {
    const t = e.target.closest('button'); if (!t) return;
    const vs = list(); const { b, c } = G.pos; if (!vs.length) return G.selClear();
    if (t.dataset.sbhl != null) {
      const col = t.dataset.sbhl;
      vs.forEach((v) => { const k = G.vkey(b, c, v); if (col) G.user.hl[k] = col; else delete G.user.hl[k]; });
      if (col && G.logEvent) G.logEvent('hl', { k: G.vkey(b, c, vs[0]), n: vs.length });
      G.saveUser(); vs.forEach((v) => G.refreshVerse(b, c, v)); G.selClear(); return;
    }
    const a = t.dataset.sb;
    if (a === 'close') return G.selClear();
    if (a === 'fav') {
      const ks = vs.map((v) => G.vkey(b, c, v)); const allFav = ks.every((k) => G.user.fav[k]);
      ks.forEach((k) => { if (allFav) delete G.user.fav[k]; else if (!G.user.fav[k]) G.user.fav[k] = Date.now(); });
      if (!allFav && G.logEvent) G.logEvent('fav', { k: ks[0], n: ks.length });
      G.saveUser(); vs.forEach((v) => G.refreshVerse(b, c, v)); G.toast(allFav ? 'Removido dos salvos' : (vs.length > 1 ? 'Versículos salvos' : 'Versículo salvo')); G.selClear();
    } else if (a === 'copy') {
      try { await navigator.clipboard.writeText(copyText(b, c, vs)); G.toast(vs.length > 1 ? 'Versículos copiados' : 'Versículo copiado'); } catch (er) { G.toast('Não foi possível copiar'); }
      G.selClear();
    } else if (a === 'share') {
      const txt = copyText(b, c, vs) + '\n\nEstude na Bíblia Graphé: ' + location.origin + location.pathname.replace(/index\.html$/, '') + '?r=' + b + '.' + c + '.' + vs[0];
      G.user.stats.shares = (G.user.stats.shares || 0) + 1; G.saveUser();
      if (navigator.share) { try { await navigator.share({ title: G.refList(b, c, vs), text: txt }); } catch (er) {} }
      else { try { await navigator.clipboard.writeText(txt); G.toast('Texto e link copiados'); } catch (er) {} }
      G.selClear();
    } else if (a === 'img') { G.selClear(); G.openShare(b, c, vs[0], 0, { vs }); }
    else if (a === 'friend') { G.selClear(); G.sendToFriend && G.sendToFriend({ b, c, vs }); }
    else if (a === 'note') { G.selClear(); G.openVerse(b, c, vs[0]); setTimeout(() => { const ta = $('#mynote textarea'); if (ta) { $('#mynote').classList.add('has'); if (vs.length > 1 && !ta.value) ta.value = '(' + G.refList(b, c, vs, true) + ') '; ta.focus(); } }, 150); }
    else if (a === 'study') { G.selClear(); G.openVerse(b, c, vs[0]); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const r = $('#reader');
    r.addEventListener('pointerdown', (e) => {
      const ve = inReader(e.target); if (!ve || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (e.target.closest('img, [data-gimg]')) return;
      sx = e.clientX; sy = e.clientY; clearTimeout(timer);
      const v = +ve.dataset.v;
      timer = setTimeout(() => { timer = null; suppressUntil = Date.now() + 900; suppressOne = true; if (!S.on) begin(v); else if (!S.vs.has(v)) toggle(v); }, 430);
    });
    const cancel = () => { clearTimeout(timer); timer = null; };
    r.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel(); });
    r.addEventListener('pointerup', cancel); r.addEventListener('pointercancel', cancel); r.addEventListener('pointerleave', cancel);
    r.addEventListener('contextmenu', (e) => { if (inReader(e.target)) e.preventDefault(); });
    /* no modo de seleção, tocar adiciona ou tira o versículo (antes de qualquer outro clique do leitor) */
    document.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('#reader')) return;
      if (suppressOne) { suppressOne = false; if (Date.now() < suppressUntil) { e.stopPropagation(); e.preventDefault(); return; } }
      if (!S.on || e.target.closest('[data-gimg], [data-gallery]')) return;
      const ve = inReader(e.target);
      if (ve) { e.stopPropagation(); e.preventDefault(); toggle(+ve.dataset.v); }
    }, true);
  });
  /* trocar de capítulo ou de aba encerra a seleção */
  const baseRender = G.renderChapter;
  G.renderChapter = (opts) => { if (S.on) { S.on = false; S.vs.clear(); paint(); } baseRender(opts); };
  const baseShow = G.showTab;
  if (baseShow) G.showTab = (t) => { if (S.on && t !== 'ler') G.selClear(); return baseShow(t); };

  /* ---------- gravuras: ícone no versículo e contador no capítulo ---------- */
  const IMG_ICO = '<svg class="ico ico-img" viewBox="0 0 24 24" aria-hidden="true"><path d="' + G.ICO.image + '"/></svg>';
  G.IMG_ICO = IMG_ICO;
  const baseRender2 = G.renderChapter;
  G.renderChapter = (opts) => {
    baseRender2(opts);
    const { b, c } = G.pos; const el = $('#reader'); if (!G.gravurasChapter) return;
    const gs = G.gravurasChapter(b, c);
    gs.forEach((g) => { if (!g._v1) return; const ve = $('#v' + g._v1, el); if (ve && !$('.ico-img', ve)) { const vn = $('.vn', ve); (vn || ve).insertAdjacentHTML('afterend', '<button class="ico-img-btn" data-gimg="' + esc(g.arquivo) + '" aria-label="Ver gravura: ' + esc(g.titulo || '') + '">' + IMG_ICO + '</button>'); } });
    if (gs.length > 1) { const tools = $('.ch-tools', el); if (tools) tools.insertAdjacentHTML('beforeend', '<button class="chip soft" data-gallery>' + IMG_ICO + gs.length + ' gravuras</button>'); }
    else if (gs.length === 1) { const tools = $('.ch-tools', el); if (tools) tools.insertAdjacentHTML('beforeend', '<button class="chip soft" data-gimg="' + esc(gs[0].arquivo) + '">' + IMG_ICO + '1 gravura</button>'); }
  };
  G.openGallery = (items, title) => {
    const el = $('#isheet');
    let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Gravuras</div><h2>' + esc(title) + '</h2></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body gallery">';
    items.forEach((g) => { h += '<figure class="engr"><img src="' + esc(g.arquivo) + '" alt="' + esc(g.titulo || '') + '" loading="lazy" decoding="async" data-engr="' + esc(g.arquivo) + '"><figcaption><b>' + esc(g.titulo || '') + '</b> · ' + esc(g.ref === 'intro' ? 'Introdução' : g.ref) + (g.artista ? ' · ' + esc(g.artista) : '') + (g.ano ? ', ' + esc(g.ano) : '') + '</figcaption></figure>'; });
    h += '</div>'; el.innerHTML = h; el.scrollTop = 0;
    el.onclick = (e) => { if (e.target.closest('[data-close]')) G.popLayer(); };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };
  document.addEventListener('click', (e) => {
    const gb = e.target.closest && e.target.closest('[data-gimg]');
    if (gb) { e.stopPropagation(); e.preventDefault(); G.openLightbox(gb.dataset.gimg); return; }
    const ga = e.target.closest && e.target.closest('#reader [data-gallery]');
    if (ga) { e.stopPropagation(); G.openGallery(G.gravurasChapter(G.pos.b, G.pos.c), G.BOOKS[G.pos.b].name + ' ' + G.pos.c); }
  }, true);
})();
