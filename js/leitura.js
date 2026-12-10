/* Bíblia Graphé 1.3 — capítulo lido, planos de leitura, comparar traduções, tradições,
   instalar o app e zoom (só nas imagens e no mapa) */
'use strict';
(function () {
  const { $, $$, esc } = G;
  const U = G.user; U.read = U.read || {};
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmtDay = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);

  /* ================= estado do plano ================= */
  const P = () => {
    const up = U.plan; if (!up) return null; const plan = window.PLANS.find((p) => p.id === up.id); if (!plan) return null;
    up.done = up.done || {}; up.chk = up.chk || {};
    const days = G.planDays(plan); const N = days.length;
    const isDone = (i) => !!up.done[i];
    const chkd = (i, b, c) => !!up.chk[i + ':' + b + '.' + c] || isDone(i);
    let next = N - 1; for (let i = 0; i < N; i++) if (!isDone(i)) { next = i; break; }
    const today = Math.max(0, Math.min(N - 1, G.daysBetween(up.start, G.todayISO())));
    const nd = Object.keys(up.done).length;
    return { up, plan, days, N, isDone, chkd, next, today, behind: Math.max(0, today - next), nd, pct: Math.round((nd / N) * 100), finished: nd >= N };
  };
  G.planSummary = () => {
    const p = P(); if (!p) return null;
    return { id: p.plan.id, name: p.plan.name, start: p.up.start, total: p.N, done: p.nd, next: p.next, today: p.today, behind: p.behind, label: G.dayLabel(p.days[p.next]), pct: p.pct };
  };

  /* marca ou desmarca um capítulo; atualiza o plano */
  G.markRead = (b, c, on) => {
    const key = b + '.' + c;
    if (on) U.read[key] = Date.now(); else delete U.read[key];
    const p = P(); let dayDone = -1;
    if (p) {
      let i = -1; const pd = G._planDay;
      if (pd && pd.chs.some(([x, y]) => x === b && y === c)) i = pd.i;
      if (i < 0) i = p.days.findIndex((d, k) => !p.isDone(k) && d.some(([x, y]) => x === b && y === c));
      if (i < 0 && !on) i = p.days.findIndex((d) => d.some(([x, y]) => x === b && y === c));
      if (i >= 0) {
        const k = i + ':' + key;
        if (on) {
          p.up.chk[k] = 1;
          if (!p.up.done[i] && p.days[i].every(([x, y]) => p.up.chk[i + ':' + x + '.' + y])) { p.up.done[i] = 1; dayDone = i; }
        } else { delete p.up.chk[k]; if (p.up.done[i]) delete p.up.done[i]; }
      }
    }
    G.saveUser();
    if (on) { G.logEvent && G.logEvent('read', { k: key }); G.checkMedals && G.checkMedals(); }
    if (dayDone >= 0) { G.planDayDone(dayDone); G.toast('Dia ' + (dayDone + 1) + ' do plano concluído. Deus te abençoe!', 3000); }
    return dayDone;
  };
  const setDayDone = (i, on) => {
    const p = P(); if (!p) return;
    p.days[i].forEach(([b, c]) => { const k = i + ':' + b + '.' + c; if (on) { p.up.chk[k] = 1; U.read[b + '.' + c] = U.read[b + '.' + c] || Date.now(); } else delete p.up.chk[k]; });
    if (on) { if (!p.up.done[i]) { p.up.done[i] = 1; G.saveUser(); G.planDayDone(i); } }
    else { delete p.up.done[i]; G.saveUser(); }
  };

  /* ================= fim do capítulo: "Marcar como lido" ================= */
  G.onChapterRendered = () => {
    const nav = $('#reader .ch-nav'); if (!nav) return;
    const { b, c } = G.pos; const key = b + '.' + c;
    const pd = G._planDay && G.user.plan ? G._planDay : null;
    const idx = pd ? pd.chs.findIndex(([x, y]) => x === b && y === c) : -1;
    const box = document.createElement('div'); box.className = 'read-end';
    const draw = () => {
      const read = !!U.read[key];
      let h = '';
      if (idx >= 0) h += '<p class="eyebrow">Plano · Dia ' + (pd.i + 1) + ' · ' + (idx + 1) + ' de ' + pd.chs.length + '</p>';
      h += '<button class="read-btn' + (read ? ' on' : '') + '" data-readtoggle><span class="rb-ico">' + (read ? '✓' : '') + '</span>' + (read ? 'Capítulo lido' : 'Marcar como lido') + '</button>';
      if (read && idx >= 0 && idx < pd.chs.length - 1) h += '<button class="btn sm" data-pnext>Próximo da leitura: ' + esc(G.BOOKS[pd.chs[idx + 1][0]].name + ' ' + pd.chs[idx + 1][1]) + ' ›</button>';
      if (read && idx === pd.chs.length - 1) h += '<button class="btn ghost sm" data-goplan>Voltar ao plano</button>';
      box.innerHTML = h;
    };
    draw(); nav.parentNode.insertBefore(box, nav);
    box.onclick = (e) => {
      if (e.target.closest('[data-readtoggle]')) { G.markRead(b, c, !U.read[key]); draw(); }
      else if (e.target.closest('[data-pnext]')) { const n = pd.chs[idx + 1]; G.go(n[0], n[1]); }
      else if (e.target.closest('[data-goplan]')) { G._planDay = null; G.showTab('planos'); }
    };
  };

  /* ================= página de planos ================= */
  let sel = null; /* dia selecionado */
  const ring = (pct) => { const r = 30, C = 2 * Math.PI * r; return '<svg class="ring" viewBox="0 0 72 72" width="72" height="72"><circle cx="36" cy="36" r="' + r + '" class="ring-bg"/><circle cx="36" cy="36" r="' + r + '" class="ring-fg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"/><text x="36" y="41" text-anchor="middle">' + pct + '%</text></svg>'; };
  G.renderPlans = () => {
    const el = $('#view-planos'); const p = P();
    let h = '<div class="page-head"><h1>Planos de leitura</h1><p class="muted">Leia um pouco a cada dia e marque cada capítulo lido.</p></div>';
    if (p) {
      if (sel == null || sel >= p.N) sel = p.behind ? p.next : p.today;
      h += '<section class="card plan-hero">' + ring(p.pct) + '<div class="grow"><div class="eyebrow">Plano ativo</div><h2>' + esc(p.plan.name) + '</h2>';
      if (p.finished) h += '<p class="ok small">Plano concluído. Glória a Deus!</p>';
      else if (p.behind) h += '<p class="small warn">' + plural(p.behind, 'dia atrasado', 'dias atrasados') + '</p>';
      else h += '<p class="small ok">' + (p.isDone(p.today) ? 'Leitura de hoje concluída ✓' : 'Em dia · hoje é o dia ' + (p.today + 1)) + '</p>';
      h += '<p class="muted small">' + p.nd + ' de ' + p.N + ' dias lidos</p></div></section>';
      if (p.behind && !p.finished) h += '<div class="card soft row-card"><p class="small grow">Sem problema. Você pode continuar do ponto em que parou e ajustar as datas daqui para frente.</p><button class="btn sm" data-recalc>Recalcular datas</button></div>';
      /* faixa de dias */
      h += '<div class="day-strip" id="daystrip">';
      for (let i = 0; i < p.N; i++) {
        const iso = addDays(p.up.start, i);
        h += '<button class="ds' + (i === sel ? ' cur' : '') + (p.isDone(i) ? ' done' : '') + (i === p.today ? ' today' : '') + '" data-day="' + i + '"><small>' + new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') + '</small><b>' + (i + 1) + '</b><i>' + (p.isDone(i) ? '✓' : '') + '</i></button>';
      }
      h += '</div>';
      /* dia selecionado */
      const d = p.days[sel]; const allRead = d.every(([b, c]) => p.chkd(sel, b, c));
      h += '<section class="card day-card"><div class="row between"><div><div class="eyebrow">Dia ' + (sel + 1) + ' · ' + esc(fmtDay(addDays(p.up.start, sel))) + '</div><b class="serif">' + esc(G.dayLabel(d)) + '</b></div>' + (p.isDone(sel) ? '<span class="badge-ok">Concluído</span>' : '') + '</div><ul class="day-items">';
      d.forEach(([b, c]) => {
        const on = p.chkd(sel, b, c);
        h += '<li class="' + (on ? 'on' : '') + '"><button class="chk" data-chk="' + b + '.' + c + '" aria-label="Marcar ' + esc(G.BOOKS[b].name + ' ' + c) + '">' + (on ? '✓' : '') + '</button><button class="di" data-opench="' + b + '.' + c + '">' + esc(G.BOOKS[b].name + ' ' + c) + '<span class="chev">›</span></button></li>';
      });
      h += '</ul><div class="row gap">';
      const first = d.find(([b, c]) => !p.chkd(sel, b, c)) || d[0];
      h += '<button class="btn" data-opench="' + first[0] + '.' + first[1] + '">' + (allRead ? 'Ler de novo' : d.some(([b, c]) => p.chkd(sel, b, c)) ? 'Continuar a leitura' : 'Começar a leitura') + '</button>';
      h += '<button class="btn ghost" data-daydone="' + (p.isDone(sel) ? 0 : 1) + '">' + (p.isDone(sel) ? 'Desmarcar o dia' : 'Marcar o dia como lido') + '</button></div></section>';
      h += '<div class="row gap wrap"><button class="btn ghost sm" data-invite>Convidar alguém para ler junto</button><button class="btn ghost sm" data-stop>Encerrar plano</button></div>';
    }
    h += '<h3 class="sec-title">' + (p ? 'Outros planos' : 'Escolha um plano') + '</h3><div class="plan-list">';
    window.PLANS.forEach((pl) => {
      if (p && p.plan.id === pl.id) return;
      h += '<article class="card plan"><div><h3>' + esc(pl.name) + '</h3><p class="muted small">' + esc(pl.sub) + '</p><p class="small">' + esc(pl.desc) + '</p></div><button class="btn ghost" data-start="' + pl.id + '">Começar</button></article>';
    });
    h += '</div>';
    el.innerHTML = h;
    const st = $('#daystrip'); const s = st && st.querySelector('.ds.cur'); if (s) st.scrollLeft = s.offsetLeft - st.clientWidth / 2 + s.clientWidth / 2;
  };
  const startPlan = async (id, ask) => {
    const pl = window.PLANS.find((x) => x.id === id); if (!pl) return;
    if (U.plan && U.plan.id !== id && !(await G.confirm('Trocar de plano? O progresso do plano atual será apagado.', 'Trocar'))) return;
    if (ask && !(await G.confirm('Começar o plano “' + pl.name + '” hoje?', 'Começar'))) return;
    U.plan = { id, start: G.todayISO(), done: {}, chk: {} }; sel = 0; G.saveUser(); G.planChanged(); G.logEvent && G.logEvent('plan', { x: 'inicio', name: pl.name });
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#view-planos').addEventListener('click', async (e) => {
      const t = e.target.closest('button'); if (!t) return; const p = P();
      if (t.dataset.start) { await startPlan(t.dataset.start); G.renderPlans(); window.scrollTo(0, 0); return; }
      if (!p) return;
      if (t.dataset.day) { sel = +t.dataset.day; G.renderPlans(); return; }
      if (t.dataset.chk) { const [b, c] = t.dataset.chk.split('.').map(Number); const on = !p.chkd(sel, b, c); G._planDay = { i: sel, chs: p.days[sel] }; G.markRead(b, c, on); G._planDay = null; G.renderPlans(); return; }
      if (t.dataset.opench) { const [b, c] = t.dataset.opench.split('.').map(Number); G._planDay = { i: sel, chs: p.days[sel] }; G.go(b, c); return; }
      if (t.dataset.daydone) { setDayDone(sel, t.dataset.daydone === '1'); G.renderPlans(); return; }
      if (t.hasAttribute('data-recalc')) { p.up.start = addDays(G.todayISO(), -p.next); sel = p.next; G.saveUser(); G.planChanged(); G.toast('Datas ajustadas. Hoje é o dia ' + (p.next + 1) + '.'); G.renderPlans(); return; }
      if (t.hasAttribute('data-invite')) {
        const url = location.origin + location.pathname.replace(/index\.html$/, '') + '?plano=' + p.plan.id;
        const text = 'Vamos ler juntos o plano “' + p.plan.name + '” na Bíblia Graphé? ' + url;
        try { if (navigator.share) await navigator.share({ title: 'Bíblia Graphé', text }); else { await navigator.clipboard.writeText(text); G.toast('Convite copiado'); } } catch (err) {}
        return;
      }
      if (t.hasAttribute('data-stop')) { if (await G.confirm('Encerrar o plano atual? O progresso será apagado.', 'Encerrar')) { U.plan = null; sel = null; G.saveUser(); G.renderPlans(); G.planChanged(); } }
    });
    /* convite: ?plano=id */
    const qs = new URLSearchParams(location.search); const pid = qs.get('plano');
    if (pid) {
      const wait = setInterval(async () => {
        if (!G._booted) return; clearInterval(wait);
        history.replaceState(null, '', location.pathname);
        const pl = window.PLANS.find((x) => x.id === pid); if (!pl) return;
        if (U.plan && U.plan.id === pid) { G.showTab('planos'); return; }
        await startPlan(pid, true); if (U.plan && U.plan.id === pid) G.showTab('planos');
      }, 300);
    }
  });

  /* ================= painel do versículo: comparar traduções e tradições ================= */
  const baseSheet = G.verseSheetHTML;
  G.verseSheetHTML = (b, c, v) => {
    let h = baseSheet(b, c, v); let extra = '';
    /* tradições */
    const temas = []; (G.notesFor(b, c, v) || []).forEach((n) => { const T = window.TRADICOES; if (!T) return; const tm = n.tema || T.notas[b + ':' + n.r]; if (tm && T.temas[tm] && !temas.includes(tm)) temas.push(tm); });
    temas.forEach((tm) => {
      const T = window.TRADICOES; const t = T.temas[tm];
      extra += '<section class="vs-sec trad"><h4>Como cada tradição entende: ' + esc(t.nome) + '</h4><p class="muted small">' + esc(t.intro) + '</p>';
      if (G.tradHTML) extra += G.tradHTML(tm) + '<button class="link small" data-tradfull="' + tm + '">Ver o tema completo em Tradições ›</button>';
      else { extra += '<div class="views">'; T.ordem.forEach((id) => { const pos = t.pos[id]; if (!pos) return; const tr = T.tradicoes[id]; extra += '<details class="interp"><summary>' + esc(tr.nome) + '</summary><div class="prose">' + G.rich(pos) + '</div></details>'; }); extra += '</div>'; }
      extra += '</section>';
    });
    /* comparar traduções */
    const cur = G.settings.tr; const rows = []; const missing = [];
    Object.values(G.TR).forEach((t) => {
      if (t.id === cur) return;
      if (G.bibles[t.id]) { const tx = G.verseText(t.id, b, c, v); rows.push('<p><span class="tr-tag">' + t.short + '</span> ' + (tx ? esc(tx) : '<span class="muted">(versículo ausente nesta tradução)</span>') + '</p>'); }
      else if ((t.lang || 'pt') === 'pt' || t.lang === G.trLang(cur)) missing.push(t);
    });
    extra += '<section class="vs-sec cmp"><h4>Comparar traduções</h4>' + rows.join('');
    if (missing.length) extra += '<p class="muted small">' + (rows.length ? 'Baixe outras' : 'Baixe outras traduções') + ' para comparar:</p><div class="chips">' + missing.map((t) => '<button class="chip" data-dltr="' + t.id + '">+ ' + esc(t.short) + ' · ' + esc(t.name) + '</button>').join('') + '</div>';
    extra += '</section>';
    return h.replace('<section class="vs-sec" id="vs-map"', extra + '<section class="vs-sec" id="vs-map"');
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#vsheet').addEventListener('click', async (e) => {
      const t = e.target.closest('[data-dltr]'); if (!t) return; e.stopPropagation();
      const vs = G._vs; if (await G.ensureBible(t.dataset.dltr) && vs) { const sc = $('#vsheet').scrollTop; $('#vsheet').innerHTML = G.verseSheetHTML(vs.b, vs.c, vs.v); $('#vsheet').scrollTop = sc; G.fillXrefs(vs.b, vs.c, vs.v); G.fillMap && G.fillMap(vs.b, vs.c, vs.v); }
    }, true);
  });

  /* ================= instalar o app ================= */
  const standalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  G.installCardHTML = () => {
    if (standalone() || G.settings.noInstall) return '';
    let h = '<section class="card install-card"><img src="icons/icon-192.png" alt="" width="52" height="52"><div class="grow"><b>Instale a Bíblia Graphé</b>';
    if (isIOS()) h += '<p class="small">No iPhone: toque em <b>Compartilhar</b> <span class="ios-share" aria-hidden="true">⬆︎</span> na barra do Safari e depois em <b>Adicionar à Tela de Início</b>.</p>';
    else if (G._installEvt) h += '<p class="small">Fica na tela inicial, abre mais rápido e funciona sem internet.</p><button class="btn sm" data-install-now>Instalar agora</button>';
    else h += '<p class="small">No menu ⋮ do navegador, toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p>';
    h += '</div><button class="icon-btn sm" data-install-x aria-label="Fechar">✕</button></section>';
    return h;
  };
  const baseHome = G.renderHome;
  G.renderHome = () => {
    baseHome();
    const card = G.installCardHTML(); if (!card) return;
    const head = $('#view-inicio .home-head'); if (head) head.insertAdjacentHTML('afterend', card);
  };
  document.addEventListener('click', async (e) => {
    if (e.target.closest('[data-install-now]') && G._installEvt) { G._installEvt.prompt(); try { await G._installEvt.userChoice; } catch (err) {} G._installEvt = null; G.renderHome(); }
    else if (e.target.closest('[data-install-x]')) { G.settings.noInstall = 1; G.saveSettings(); const c = e.target.closest('.install-card'); if (c) c.remove(); }
  });
  window.addEventListener('beforeinstallprompt', () => { setTimeout(() => { if (G.tab === 'inicio' && G._booted) G.renderHome(); }, 0); });
  window.addEventListener('appinstalled', () => { G._installEvt = null; if (G.tab === 'inicio') G.renderHome(); });

  /* ================= zoom: só nas imagens e no mapa ================= */
  document.addEventListener('gesturestart', (e) => { if (!e.target.closest || !e.target.closest('.lightbox, .map-scroll')) e.preventDefault(); });
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  /* lightbox: pinça, arrastar e toque duplo */
  const zoomable = (img) => {
    let s = 1, x = 0, y = 0, d0 = 0, s0 = 1, px = 0, py = 0, x0 = 0, y0 = 0, lastTap = 0;
    const apply = () => { img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; };
    const clamp = () => { if (s <= 1) { s = 1; x = 0; y = 0; } apply(); };
    img.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) { d0 = dist(e.touches); s0 = s; }
      else if (e.touches.length === 1) { px = e.touches[0].clientX; py = e.touches[0].clientY; x0 = x; y0 = y; const now = Date.now(); if (now - lastTap < 300) { s = s > 1 ? 1 : 2.5; if (s === 1) { x = 0; y = 0; } apply(); } lastTap = now; }
    }, { passive: true });
    img.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) { e.preventDefault(); s = Math.max(1, Math.min(5, s0 * dist(e.touches) / d0)); apply(); }
      else if (e.touches.length === 1 && s > 1) { e.preventDefault(); x = x0 + e.touches[0].clientX - px; y = y0 + e.touches[0].clientY - py; apply(); }
    }, { passive: false });
    img.addEventListener('touchend', clamp);
    img.addEventListener('wheel', (e) => { e.preventDefault(); s = Math.max(1, Math.min(5, s * (e.deltaY < 0 ? 1.15 : 0.87))); clamp(); }, { passive: false });
    img.addEventListener('dblclick', () => { s = s > 1 ? 1 : 2.5; x = 0; y = 0; apply(); });
    img.addEventListener('click', (e) => { if (s > 1) e.stopPropagation(); });
  };
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType === 1 && n.classList.contains('lightbox')) { const im = n.querySelector('img'); if (im) zoomable(im); }
  }))).observe(document.body || document.documentElement, { childList: true });
  /* mapa: pinça ajusta o zoom do mapa */
  let mz = null;
  document.addEventListener('touchstart', (e) => {
    const sc = e.target.closest && e.target.closest('.map-scroll'); if (!sc || e.touches.length !== 2) return;
    const z = parseFloat(getComputedStyle(sc).getPropertyValue('--z')) || 1;
    mz = { sc, d0: dist(e.touches), z0: z, z };
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!mz || e.touches.length !== 2) return; e.preventDefault();
    const { sc } = mz; const r = sc.getBoundingClientRect();
    const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, my = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top;
    const z = Math.max(1, Math.min(4, mz.z0 * dist(e.touches) / mz.d0)); const k = z / mz.z;
    sc.style.setProperty('--z', z.toFixed(3));
    sc.scrollLeft = (sc.scrollLeft + mx) * k - mx; sc.scrollTop = (sc.scrollTop + my) * k - my; mz.z = z;
  }, { passive: false });
  document.addEventListener('touchend', (e) => { if (mz && e.touches.length < 2) { if (G._MS) G._MS.zoom = mz.z; mz = null; } });
})();
