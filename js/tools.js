/* Bíblia Graphé — busca, planos, imagem, áudio, estudos, perfil, inicialização */
'use strict';
(function () {
  const { $, $$, esc } = G;
  const other = (tr) => (tr === 'almeida' ? 'livre' : 'almeida');

  /* ================= abas ================= */
  G.tab = 'inicio';
  G.showTab = (t) => {
    G.tab = t;
    $$('.view').forEach((v) => { v.hidden = v.id !== 'view-' + t; });
    const hl = t === 'mapas' ? 'estudos' : t;
    $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === hl));
    document.body.dataset.tab = t;
    if (t === 'inicio') G.renderHome();
    if (t === 'estudos') G.renderStudies();
    if (t === 'planos') G.renderPlans();
    if (t === 'mapas') G.renderMaps();
    if (t === 'eu') G.renderMe();
    if (t !== 'ler') window.scrollTo(0, 0);
  };

  /* ================= tema e preferências ================= */
  G.applySettings = () => {
    const s = G.settings; const root = document.documentElement;
    let theme = s.theme;
    if (theme === 'auto') theme = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.theme = theme; root.dataset.font = s.font === 'sans' ? 'sans' : 'serif';
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = theme === 'dark' ? '#101215' : '#FBFAF7';
    root.style.setProperty('--fs', s.size + 'px');
  };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => G.settings.theme === 'auto' && G.applySettings()); } catch (e) {}

  /* ajustes rápidos de leitura (Aa) */
  G.openQuick = () => {
    const el = $('#qsheet'); const s = G.settings;
    el.innerHTML = '<div class="grab"></div><div class="sheet-head"><h3>Leitura</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">' +
      '<label class="field">Tamanho da letra <span class="muted" id="q-size-l">' + s.size + ' px</span><input type="range" min="15" max="28" step="1" value="' + s.size + '" id="q-size"></label>' +
      '<div class="field">Tema<div class="seg">' + [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, l]) => '<button data-theme="' + k + '" class="' + (s.theme === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div></div>' +
      '<div class="field">Fonte do texto<div class="seg"><button data-font="serif" class="' + (s.font !== 'sans' ? 'on' : '') + '" style="font-family:Bitter,serif">Serifada (Bitter)</button><button data-font="sans" class="' + (s.font === 'sans' ? 'on' : '') + '" style="font-family:Inter,sans-serif">Sem serifa (Inter)</button></div><span class="muted small">Duas fontes desenhadas para leitura em tela.</span></div>' +
      '<div class="field">Formato<div class="seg"><button data-flow="0" class="' + (!s.flow ? 'on' : '') + '">Um versículo por linha</button><button data-flow="1" class="' + (s.flow ? 'on' : '') + '">Texto corrido</button></div></div>' +
      '</div>';
    el.onclick = (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.theme) { s.theme = t.dataset.theme; G.saveSettings(); G.applySettings(); G.openQuickRefresh(); }
      if (t.dataset.font) { s.font = t.dataset.font; G.saveSettings(); G.applySettings(); G.openQuickRefresh(); }
      if (t.dataset.flow) { s.flow = t.dataset.flow === '1'; G.saveSettings(); G.renderChapter({ keepScroll: true }); G.openQuickRefresh(); }
    };
    el.oninput = (e) => {
      if (e.target.id === 'q-size') { s.size = +e.target.value; $('#q-size-l').textContent = s.size + ' px'; G.saveSettings(); G.applySettings(); $('#reader').style.setProperty('--fs', s.size + 'px'); }
    };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };
  G.openQuickRefresh = () => { const sc = $('#qsheet').scrollTop; G.openQuick(); $('#qsheet').scrollTop = sc; };

  /* ================= tradução ================= */
  G.openTrMenu = () => {
    const el = $('#qsheet'); const s = G.settings;
    let h = '<div class="grab"></div><div class="sheet-head"><h3>Tradução</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
    Object.values(G.TR).forEach((t) => {
      h += '<button class="opt' + (s.tr === t.id && !s.parallel ? ' on' : '') + '" data-tr="' + t.id + '"><b>' + esc(t.name) + ' <span class="tr-tag">' + t.short + '</span></b><span>' + esc(t.full) + '</span>' + (G.bibles[t.id] ? '' : '<em class="muted small">Toque para baixar (cerca de 1 MB comprimido)</em>') + '</button>';
    });
    h += '<button class="opt' + (s.parallel ? ' on' : '') + '" data-tr="par"><b>Paralelo</b><span>As duas traduções, versículo por versículo</span></button>';
    h += '<p class="muted small">Por que não ARA, ARC ou NVI? Essas traduções têm direitos autorais e não podem ser distribuídas gratuitamente. As duas versões aqui são livres.</p></div>';
    el.innerHTML = h;
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      const id = t.dataset.tr; if (!id) return;
      if (id === 'par') {
        const o = other(s.tr);
        if (!G.bibles[o] && !(await G.ensureBible(o))) return;
        s.parallel = !s.parallel;
      } else {
        if (!G.bibles[id] && !(await G.ensureBible(id))) return;
        s.tr = id; s.parallel = false;
      }
      G.saveSettings(); G.popLayer(); G.renderChapter({ keepScroll: true });
    };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };
  G.ensureBible = async (id) => {
    const bar = $('#dlbar'); bar.hidden = false; bar.querySelector('span').textContent = 'Baixando ' + G.TR[id].name + '…';
    const fill = bar.querySelector('i');
    try { await G.loadBible(id, (p) => { fill.style.width = Math.round(p * 100) + '%'; }); bar.hidden = true; G.toast(G.TR[id].name + ' pronta para uso offline'); return true; }
    catch (e) { bar.hidden = true; G.toast('Não foi possível baixar. Verifique a internet.', 3500); return false; }
  };

  /* ================= busca ================= */
  let normCache = {};
  const buildNorm = (tr) => {
    if (normCache[tr]) return normCache[tr];
    const arr = []; const bk = G.bibles[tr] || [];
    bk.forEach((chs, b) => (chs || []).forEach((vs, ci) => (vs || []).forEach((t, vi) => { if (t) arr.push([b, ci + 1, vi + 1, G.norm(t)]); })));
    return (normCache[tr] = arr);
  };
  G.openSearch = () => {
    const el = $('#ssheet');
    el.innerHTML = '<div class="sheet-head search-head"><input type="search" id="s-q" placeholder="Buscar palavra, frase ou referência (ex.: Jo 3.16)" autocomplete="off" enterkeyhint="search"><button class="icon-btn" data-close>✕</button></div>' +
      '<div class="seg small" id="s-scope"><button data-sc="all" class="on">Toda a Bíblia</button><button data-sc="at">AT</button><button data-sc="nt">NT</button><button data-sc="book">' + esc(G.BOOKS[G.pos.b].name) + '</button><button data-sc="notes">Notas</button></div>' +
      '<div class="sheet-body" id="s-res"><p class="muted small pad">Digite pelo menos 3 letras. A busca ignora acentos.</p></div>';
    let scope = 'all';
    const run = () => {
      const q = $('#s-q').value.trim(); const box = $('#s-res');
      if (q.length < 2) { box.innerHTML = '<p class="muted small pad">Digite pelo menos 3 letras. A busca ignora acentos.</p>'; return; }
      let h = '';
      const refs = /\d/.test(q) ? G.parseRefs(q) : [];
      if (refs.length) { const r = refs[0]; h += '<button class="res ref-hit" data-open="' + r.b + '.' + r.c + '.' + (r.v || 0) + '"><b>Ir para ' + esc(G.refLong(r.b, r.c, r.v, r.v2)) + '</b></button>'; }
      const words = G.norm(q).split(/\s+/).filter((w) => w.length > 1);
      if (scope === 'notes') {
        let n = 0;
        Object.keys(G.NOTES).forEach((b) => (G.NOTES[b] || []).forEach((note) => {
          const hay = G.norm([note.t, note.e, note.h, note.s, (note.w || []).map((w) => w.join(' ')).join(' ')].join(' '));
          if (words.every((w) => hay.includes(w))) { n++; h += '<button class="res" data-open="' + note._b + '.' + note._c + '.' + note._v1 + '"><b>' + esc(G.refLabel(note._b, note._c, note._v1, note._v2)) + ' · ' + esc(note.t) + '</b></button>'; }
        }));
        box.innerHTML = h || '<p class="muted pad">Nenhuma nota encontrada.</p>'; return;
      }
      const pureRef = refs.length && /^\s*[1-3]?\s?[A-Za-zÀ-ÿ]+\.?\s*\d+([.:]\d+)?(\s*[-–]\s*\d+)?\s*$/.test(q);
      if (!words.length || q.length < 3 || pureRef) { box.innerHTML = h || ''; return; }
      const tr = G.settings.tr; const arr = buildNorm(tr); const res = [];
      for (const [b, c, v, t] of arr) {
        if (scope === 'at' && b > 38) continue; if (scope === 'nt' && b < 39) continue; if (scope === 'book' && b !== G.pos.b) continue;
        if (words.every((w) => t.includes(w))) res.push([b, c, v]);
      }
      h += '<p class="muted small pad-x">' + res.length + (res.length === 1 ? ' versículo' : ' versículos') + (res.length > 200 ? ' (mostrando 200)' : '') + '</p>';
      const hlRe = new RegExp('(' + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split('').map((ch) => {
        const map = { a: '[aáàâãä]', e: '[eéèêë]', i: '[iíìîï]', o: '[oóòôõö]', u: '[uúùûü]', c: '[cç]' }; return map[ch] || ch;
      }).join('')).join('|') + ')', 'gi');
      res.slice(0, 200).forEach(([b, c, v]) => {
        const t = esc(G.verseText(tr, b, c, v)).replace(hlRe, '<mark>$1</mark>');
        h += '<button class="res" data-open="' + b + '.' + c + '.' + v + '"><b>' + esc(G.refLabel(b, c, v)) + '</b><span>' + t + '</span></button>';
      });
      box.innerHTML = h;
    };
    const deb = G.debounce(run, 280);
    el.oninput = (e) => { if (e.target.id === 's-q') deb(); };
    el.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); $('#s-q').blur(); } };
    el.onclick = (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.sc) { scope = t.dataset.sc; $$('#s-scope button').forEach((x) => x.classList.toggle('on', x === t)); run(); }
      if (t.dataset.open) { const [b, c, v] = t.dataset.open.split('.').map(Number); G.popLayer(); setTimeout(() => G.go(b, c, v || undefined, !!v && scope === 'notes'), 60); }
    };
    G.openSheetEl(el);
    el.classList.add('full');
    setTimeout(() => $('#s-q').focus(), 250);
  };

  /* ================= planos de leitura ================= */
  G.planDays = (plan) => {
    if (plan._days) return plan._days;
    const chs = []; plan.seq.forEach(([b, c1, c2]) => { for (let c = c1; c <= c2; c++) chs.push([b, c]); });
    const D = plan.days, N = chs.length, days = [];
    for (let i = 0; i < D; i++) days.push(chs.slice(Math.floor((i * N) / D), Math.floor(((i + 1) * N) / D)));
    return (plan._days = days);
  };
  G.dayLabel = (day) => {
    const parts = []; let cur = null;
    day.forEach(([b, c]) => { if (cur && cur.b === b && cur.c2 === c - 1) cur.c2 = c; else { cur = { b, c1: c, c2: c }; parts.push(cur); } });
    return parts.map((p) => G.BOOKS[p.b].name + ' ' + p.c1 + (p.c2 !== p.c1 ? '–' + p.c2 : '')).join(' · ');
  };
  G.renderPlans = () => {
    const el = $('#view-planos'); const up = G.user.plan;
    let h = '<div class="page-head"><h1>Planos de leitura</h1><p class="muted">Escolha um plano e marque cada dia lido.</p></div>';
    if (up) {
      const plan = window.PLANS.find((p) => p.id === up.id);
      if (plan) {
        const days = G.planDays(plan); const done = up.done || {}; const nd = Object.keys(done).length;
        let today = Math.max(0, Math.min(days.length - 1, G.daysBetween(up.start, G.todayISO())));
        let next = today; for (let i = 0; i < days.length; i++) if (!done[i]) { next = i; break; }
        const pct = Math.round((nd / days.length) * 100);
        h += '<section class="card plan-active"><div class="eyebrow">Plano ativo</div><h2>' + esc(plan.name) + '</h2>';
        h += '<div class="progress"><i style="width:' + pct + '%"></i></div><p class="muted small">' + nd + ' de ' + days.length + ' dias · ' + pct + '%' + (next < today ? ' · ' + (today - next) + ' dia(s) para colocar em dia' : '') + '</p>';
        h += '<div class="today"><div><div class="eyebrow">' + (done[next] ? 'Concluído' : 'Dia ' + (next + 1)) + '</div><b>' + esc(G.dayLabel(days[next])) + '</b></div><div class="row"><button class="btn" data-read="' + next + '">Ler</button><button class="btn ghost" data-done="' + next + '">' + (done[next] ? 'Desmarcar' : 'Marcar como lido') + '</button></div></div>';
        h += '<details class="days"><summary>Ver todos os dias</summary><ol class="day-list">';
        days.forEach((d, i) => { h += '<li class="' + (done[i] ? 'done' : '') + (i === today ? ' today' : '') + '"><button class="chk" data-done="' + i + '" aria-label="Marcar dia ' + (i + 1) + '">' + (done[i] ? '✓' : '') + '</button><button class="dl" data-read="' + i + '"><span>Dia ' + (i + 1) + '</span>' + esc(G.dayLabel(d)) + '</button></li>'; });
        h += '</ol></details><div class="row end"><button class="btn ghost sm" data-stop>Encerrar plano</button></div></section>';
      }
    }
    h += '<h3 class="sec-title">' + (up ? 'Outros planos' : 'Escolha um plano') + '</h3><div class="plan-list">';
    window.PLANS.forEach((p) => {
      if (up && up.id === p.id) return;
      h += '<article class="card plan"><div><h3>' + esc(p.name) + '</h3><p class="muted small">' + esc(p.sub) + '</p><p class="small">' + esc(p.desc) + '</p></div><button class="btn ghost" data-start="' + p.id + '">Começar</button></article>';
    });
    h += '</div>';
    el.innerHTML = h;
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#view-planos').addEventListener('click', async (e) => {
      const t = e.target.closest('button'); if (!t) return; const up = G.user.plan;
      if (t.dataset.start) {
        if (up && !(await G.confirm('Trocar de plano? O progresso do plano atual será apagado.', 'Trocar'))) return;
        G.user.plan = { id: t.dataset.start, start: G.todayISO(), done: {} }; G.saveUser(); G.renderPlans(); window.scrollTo(0, 0);
        G.planChanged();
      } else if (t.dataset.done != null && up) {
        const i = t.dataset.done; if (up.done[i]) delete up.done[i]; else { up.done[i] = 1; G.planDayDone(+i); } G.saveUser(); G.renderPlans();
      } else if (t.dataset.read != null && up) {
        const plan = window.PLANS.find((p) => p.id === up.id); const d = G.planDays(plan)[+t.dataset.read];
        G._planDay = { i: +t.dataset.read, chs: d }; G.go(d[0][0], d[0][1]);
      } else if (t.hasAttribute('data-stop')) {
        if (await G.confirm('Encerrar o plano atual? O progresso será apagado.', 'Encerrar')) { G.user.plan = null; G.saveUser(); G.renderPlans(); G.planChanged(); }
      }
    });
  });
  G.planChanged = () => { if (G.cloud) { G.cloud.updatePush(); if (G.cloud.user) G.cloud.syncProfile(); } };
  G.planDayDone = (i) => {
    const ps = G.planSummary && G.planSummary(); if (!ps) return;
    G.logEvent('plan', { day: i, name: ps.name });
    if (ps.done >= ps.total && !G.user.plan.finished) { G.user.plan.finished = 1; G.user.plansDone = (G.user.plansDone || 0) + 1; G.logEvent('plan', { x: 'fim', name: ps.name }); G.toast('Plano concluído! Glória a Deus.', 3500); }
    G.planChanged();
  };
  /* barra de progresso do dia do plano, no fim do capítulo */
  G.onChapterRendered = () => {
    const pd = G._planDay; const up = G.user.plan; if (!pd || !up) return;
    const idx = pd.chs.findIndex(([b, c]) => b === G.pos.b && c === G.pos.c); if (idx < 0) return;
    const nav = $('#reader .ch-nav'); const last = idx === pd.chs.length - 1;
    const box = document.createElement('div'); box.className = 'plan-strip';
    box.innerHTML = '<span>Plano · Dia ' + (pd.i + 1) + ' · ' + (idx + 1) + ' de ' + pd.chs.length + '</span>' + (last ? '<button class="btn sm" data-pdone>Concluir o dia ✓</button>' : '<button class="btn sm" data-pnext>Próximo da leitura ›</button>');
    nav.parentNode.insertBefore(box, nav);
    box.onclick = (e) => {
      if (e.target.closest('[data-pnext]')) { const n = pd.chs[idx + 1]; G.go(n[0], n[1]); }
      if (e.target.closest('[data-pdone]')) { up.done[pd.i] = 1; G.planDayDone(pd.i); G.saveUser(); G._planDay = null; G.toast('Dia ' + (pd.i + 1) + ' concluído. Deus te abençoe!'); box.remove(); }
    };
  };

  /* ================= estudos ================= */
  G.renderStudies = () => {
    const el = $('#view-estudos');
    let h = '<div class="page-head"><h1>Estudos</h1><p class="muted">Notas de estudo nos versículos-chave, com o original hebraico e grego, contexto histórico, simbologia e as visões presbiteriana e batista onde elas divergem.</p></div>';
    h += '<div class="card soft small"><b>Como usar:</b> no texto, um ponto dourado <i class="dot-note"></i> indica que o versículo tem nota. Toque em qualquer versículo para abrir o painel de estudo.</div>';
    h += '<h3 class="sec-title">Notas por livro</h3>';
    Object.keys(G.NOTES).map(Number).sort((a, b) => a - b).forEach((b) => {
      const list = G.NOTES[b] || []; if (!list.length) return;
      h += '<details class="card study-book"><summary><div><b>' + esc(G.BOOKS[b].name) + '</b><span class="muted small">' + list.length + ' notas</span></div></summary><ul class="note-list">';
      list.slice().sort((x, y) => x._c - y._c || x._v1 - y._v1).forEach((n) => { h += '<li><button data-open="' + n._b + '.' + n._c + '.' + n._v1 + '"><span class="nr">' + esc(G.refLabel(n._b, n._c, n._v1, n._v2)) + '</span>' + esc(n.t) + '</button></li>'; });
      h += '</ul></details>';
    });
    h += '<button class="card row-card wide-btn" data-maps><div><div class="eyebrow">Mapas bíblicos</div><b class="serif">Israel, Oriente Próximo e Mediterrâneo</b><p class="muted small">Jornada de Abraão, Êxodo, ministério de Jesus e viagens de Paulo</p></div><span class="chev">›</span></button>';
    h += '<h3 class="sec-title">Introduções aos 66 livros</h3><p class="muted small">Autor, data, tema, estrutura e como cada livro aponta para Cristo.</p>';
    ['AT', 'NT'].forEach((t) => {
      h += '<h5 class="cat">' + (t === 'AT' ? 'Antigo Testamento' : 'Novo Testamento') + '</h5><div class="book-grid">';
      G.BOOKS.forEach((B, i) => { if (B.t === t) h += '<button class="book" data-intro="' + i + '"><span>' + esc(B.name) + '</span>' + (G.noteCount(i) ? '<i class="dot-note"></i>' : '') + '</button>'; });
      h += '</div>';
    });
    el.innerHTML = h;
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#view-estudos').addEventListener('click', (e) => {
      const o = e.target.closest('[data-open]'); if (o) { const [b, c, v] = o.dataset.open.split('.').map(Number); G.go(b, c, v, true); return; }
      const i = e.target.closest('[data-intro]'); if (i) G.openIntro(+i.dataset.intro);
      if (e.target.closest('[data-maps]')) G.openMaps();
    });
  });

  /* ================= imagem para compartilhar ================= */
  const BGS = [
    { id: 'tinta', name: 'Tinta', g: ['#1E2A3B', '#34465F'], fg: '#F5F1E8', ac: '#C9A46A' },
    { id: 'pergaminho', name: 'Pergaminho', g: ['#F6F1E7', '#EADFCB'], fg: '#1E2A3B', ac: '#9C7440', grain: 1 },
    { id: 'oliva', name: 'Oliveira', g: ['#2E3A2C', '#55684A'], fg: '#F2EFE4', ac: '#D8C38E' },
    { id: 'areia', name: 'Areia', g: ['#EBDDC5', '#D3BB96'], fg: '#2B241A', ac: '#7A5525' },
    { id: 'noite', name: 'Noite', g: ['#0D1015', '#1D2534'], fg: '#EDE8DD', ac: '#C9A46A', stars: 1 },
    { id: 'vinho', name: 'Vinho', g: ['#3A1E2A', '#6E3046'], fg: '#F6EDE6', ac: '#E2B98C' },
    { id: 'mar', name: 'Galileia', g: ['#10314A', '#2F6C8F'], fg: '#F0F4F6', ac: '#E7C98F' },
    { id: 'branco', name: 'Branco', g: ['#FFFFFF', '#F4F2EE'], fg: '#1B1F24', ac: '#A88250', frame: 1 },
  ];
  const SH = { b: 0, c: 0, v: 0, v2: 0, bg: 0, fmt: 'feed', font: 'serif' };
  const appURL = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const verseURL = (b, c, v) => appURL() + '?r=' + b + '.' + c + '.' + v;
  const rangeText = () => { let t = []; for (let i = SH.v; i <= (SH.v2 || SH.v); i++) t.push(G.verseText(G.settings.tr, SH.b, SH.c, i)); return t.join(' '); };

  const wrap = (ctx, text, maxW) => {
    const words = text.split(/\s+/); const lines = []; let line = '';
    words.forEach((w) => { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line); return lines;
  };
  G.drawShare = async (canvas) => {
    const W = 1080, H = SH.fmt === 'story' ? 1920 : 1350; canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d'); const bg = BGS[SH.bg];
    try { await Promise.all(['400 60px Bitter', 'italic 400 60px Bitter', '600 30px Inter', '400 30px Inter'].map((f) => document.fonts.load(f))); } catch (e) {}
    const grd = ctx.createLinearGradient(0, 0, W * 0.4, H); grd.addColorStop(0, bg.g[0]); grd.addColorStop(1, bg.g[1]);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
    if (bg.stars) { let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 140; i++) { const r = rnd() * 1.8 + 0.3; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H * 0.9, r, 0, 7); ctx.fill(); } }
    if (bg.grain) { let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 2600; i++) { ctx.fillStyle = 'rgba(120,90,50,' + (rnd() * 0.06) + ')'; ctx.fillRect(rnd() * W, rnd() * H, 2, 2); } }
    if (bg.frame) { ctx.strokeStyle = bg.ac; ctx.globalAlpha = 0.5; ctx.lineWidth = 2; ctx.strokeRect(48, 48, W - 96, H - 96); ctx.globalAlpha = 1; }
    const text = rangeText(); const ref = G.refLong(SH.b, SH.c, SH.v, SH.v2) + '  ·  ' + G.TR[G.settings.tr].short;
    const padX = 120, maxW = W - padX * 2, maxH = H * (SH.fmt === 'story' ? 0.52 : 0.56);
    const fam = SH.font === 'serif' ? 'Bitter, Georgia, serif' : 'Inter, system-ui, sans-serif';
    let size = 86, lines, lh;
    for (; size >= 30; size -= 2) { ctx.font = (SH.font === 'serif' ? 'italic 400 ' : '500 ') + size + 'px ' + fam; lh = size * 1.38; lines = wrap(ctx, '“' + text + '”', maxW); if (lines.length * lh <= maxH) break; }
    const blockH = lines.length * lh; const top = (H - blockH) / 2 - 40;
    ctx.fillStyle = bg.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lh + size));
    /* referência */
    const ry = top + blockH + 86;
    ctx.fillStyle = bg.ac; ctx.fillRect(W / 2 - 36, ry - 50, 72, 3);
    ctx.font = '600 34px Inter, system-ui, sans-serif'; ctx.fillStyle = bg.fg; ctx.globalAlpha = 0.92;
    ctx.fillText(ref.toUpperCase(), W / 2, ry); ctx.globalAlpha = 1;
    /* rodapé */
    const fy = H - (SH.fmt === 'story' ? 170 : 96);
    const WM = window.BRAND && window.BRAND.wordmark;
    if (WM && window.Path2D) {
      const wh = 46, sc = wh / WM.h * 1.15, ww = WM.w * sc;
      ctx.save(); ctx.translate(W / 2 - ww / 2, fy - wh * 0.98); ctx.scale(sc, sc);
      WM.paths.forEach((p) => { ctx.fillStyle = p.a ? bg.ac : bg.fg; ctx.globalAlpha = p.a ? 1 : 0.9; ctx.fill(new Path2D(p.d)); });
      ctx.restore();
    } else { ctx.font = '600 30px Inter, system-ui, sans-serif'; ctx.fillStyle = bg.fg; ctx.globalAlpha = 0.85; ctx.fillText('Bíblia Graphé', W / 2, fy); }
    ctx.fillStyle = bg.fg; ctx.globalAlpha = 0.6; ctx.font = '400 24px Inter, system-ui, sans-serif';
    ctx.fillText(location.host || 'bibliagraphe', W / 2, fy + 38); ctx.globalAlpha = 1;
  };
  G.openShare = (b, c, v, v2, preset) => {
    Object.assign(SH, { b, c, v, v2: v2 || 0 }, preset ? { bg: preset.bg || 0, fmt: preset.fmt || 'feed', font: preset.font || 'serif' } : {});
    const el = $('#share');
    const draw = () => {
      let h = '<div class="share-top"><button class="icon-btn" data-close aria-label="Fechar">✕</button><b>Imagem do versículo</b><span></span></div>';
      h += '<div class="share-prev ' + SH.fmt + '"><canvas id="sh-canvas"></canvas></div>';
      h += '<div class="share-ctl"><div class="seg small"><button data-fmt="feed" class="' + (SH.fmt === 'feed' ? 'on' : '') + '">Feed 4:5</button><button data-fmt="story" class="' + (SH.fmt === 'story' ? 'on' : '') + '">Stories 9:16</button></div>';
      h += '<div class="seg small"><button data-font="serif" class="' + (SH.font === 'serif' ? 'on' : '') + '">Serifa</button><button data-font="sans" class="' + (SH.font === 'sans' ? 'on' : '') + '">Moderna</button></div>';
      h += '<div class="bg-row">' + BGS.map((g, i) => '<button class="bg-sw' + (SH.bg === i ? ' on' : '') + '" data-bg="' + i + '" style="background:linear-gradient(160deg,' + g.g[0] + ',' + g.g[1] + ')" aria-label="' + g.name + '"></button>').join('') + '</div>';
      const n = G.chapterLen(G.settings.tr, b, c);
      h += '<div class="row center gap"><button class="btn ghost sm" data-less ' + (!SH.v2 ? 'disabled' : '') + '>− versículo</button><span class="muted small">' + esc(G.refLabel(b, c, v, SH.v2)) + '</span><button class="btn ghost sm" data-more ' + ((SH.v2 || v) - v >= 4 || (SH.v2 || v) >= n ? 'disabled' : '') + '>+ versículo</button></div>';
      h += '<div class="row gap"><button class="btn grow" data-send>Compartilhar</button><button class="btn ghost" data-save>Baixar</button></div></div>';
      el.innerHTML = h; G.drawShare($('#sh-canvas'));
    };
    draw();
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.fmt) SH.fmt = t.dataset.fmt; else if (t.dataset.font) SH.font = t.dataset.font; else if (t.dataset.bg) SH.bg = +t.dataset.bg;
      else if (t.hasAttribute('data-more')) SH.v2 = (SH.v2 || SH.v) + 1;
      else if (t.hasAttribute('data-less')) SH.v2 = SH.v2 - 1 <= SH.v ? 0 : SH.v2 - 1;
      else if (t.hasAttribute('data-send') || t.hasAttribute('data-save')) {
        const cv = $('#sh-canvas'); const name = 'biblia-graphe-' + G.BOOKS[SH.b].id + '-' + SH.c + '-' + SH.v + (SH.v2 ? '-' + SH.v2 : '') + '.png';
        const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
        const file = new File([blob], name, { type: 'image/png' });
        const txt = G.refLong(SH.b, SH.c, SH.v, SH.v2) + ' — leia na Bíblia Graphé: ' + verseURL(SH.b, SH.c, SH.v);
        const U = G.user; U.stats.shares = (U.stats.shares || 0) + 1;
        U.imgs = [{ b: SH.b, c: SH.c, v: SH.v, v2: SH.v2, bg: SH.bg, fmt: SH.fmt, font: SH.font, ts: Date.now() }].concat((U.imgs || []).filter((x) => !(x.b === SH.b && x.c === SH.c && x.v === SH.v && x.v2 === SH.v2))).slice(0, 60);
        G.logEvent('share', { k: SH.b + '.' + SH.c + '.' + SH.v });
        if (t.hasAttribute('data-send') && navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], text: txt }); } catch (err) {}
        } else {
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); G.toast('Imagem salva');
        }
        return;
      } else return;
      draw();
    };
    el.classList.add('open'); document.body.classList.add('locked');
    G.pushLayer(() => { el.classList.remove('open'); if (!$$('.sheet.open').length) document.body.classList.remove('locked'); });
  };
  G.shareText = async (b, c, v, v2) => {
    const body = G.rangeText ? G.rangeText({ b, c, v, v2 }) : G.verseText(G.settings.tr, b, c, v);
    const t = '"' + body + '"\n— ' + G.refLong(b, c, v, v2) + ' (' + G.TR[G.settings.tr].short + ')\n\nEstude este versículo na Bíblia Graphé: ' + verseURL(b, c, v);
    G.user.stats.shares = (G.user.stats.shares || 0) + 1; G.logEvent('share', { k: b + '.' + c + '.' + v });
    if (navigator.share) { try { await navigator.share({ title: G.refLong(b, c, v, v2), text: t }); return; } catch (e) { return; } }
    try { await navigator.clipboard.writeText(t); G.toast('Texto e link copiados'); } catch (e) { G.toast('Não foi possível compartilhar'); }
  };

  /* ================= áudio (voz do aparelho) ================= */
  G.audio = { playing: false, paused: false, v: 1 };
  const pickVoice = () => {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    return vs.find((x) => /pt[-_]BR/i.test(x.lang) && /google|natural|luciana|francisca|thalita/i.test(x.name)) || vs.find((x) => /pt[-_]BR/i.test(x.lang)) || vs.find((x) => /^pt/i.test(x.lang)) || null;
  };
  const speakVerse = () => {
    const A = G.audio; const n = G.chapterLen(G.settings.tr, G.pos.b, G.pos.c);
    while (A.v <= n && !G.verseText(G.settings.tr, G.pos.b, G.pos.c, A.v)) A.v++;
    if (A.v > n) {
      const nx = G.nextChap(G.pos.b, G.pos.c);
      if (nx && A.cont) { const keep = A.playing; A.playing = false; G.go(nx.b, nx.c); A.playing = keep; A.v = 1; return setTimeout(speakVerse, 400); }
      return G.audioStop();
    }
    $$('.v.speaking').forEach((x) => x.classList.remove('speaking'));
    const ve = $('#v' + A.v); if (ve) { ve.classList.add('speaking'); ve.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    const txt = (A.v === 1 ? G.BOOKS[G.pos.b].name + ', capítulo ' + G.pos.c + '. ' : '') + G.verseText(G.settings.tr, G.pos.b, G.pos.c, A.v);
    const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-BR'; const voice = pickVoice(); if (voice) u.voice = voice; u.rate = G.settings.audioRate || 1;
    u.onend = () => { if (!A.playing || A.paused) return; A.v++; speakVerse(); };
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') { G.toast('A voz do aparelho falhou'); G.audioStop(); } };
    A.u = u; speechSynthesis.speak(u); renderPlayer();
  };
  G.audioPlay = (from) => {
    if (!('speechSynthesis' in window)) { G.toast('Seu navegador não tem leitura em voz alta'); return; }
    speechSynthesis.cancel(); const A = G.audio; A.playing = true; A.paused = false; A.v = from || 1; A.cont = true; speakVerse();
  };
  G.audioStop = () => {
    const A = G.audio; A.playing = false; A.paused = false; try { speechSynthesis.cancel(); } catch (e) {}
    $$('.v.speaking').forEach((x) => x.classList.remove('speaking')); renderPlayer();
  };
  const renderPlayer = () => {
    const el = $('#player'); const A = G.audio;
    if (!A.playing) { el.hidden = true; document.body.classList.remove('playing'); return; }
    el.hidden = false; document.body.classList.add('playing');
    el.innerHTML = '<button class="icon-btn" data-pa="toggle" aria-label="' + (A.paused ? 'Continuar' : 'Pausar') + '">' + (A.paused ? '▶' : '❚❚') + '</button><div class="pl-t"><b>Ouvindo ' + esc(G.refLabel(G.pos.b, G.pos.c, A.v)) + '</b><span>Voz do seu aparelho</span></div><button class="chip" data-pa="rate">' + (G.settings.audioRate || 1).toString().replace('.', ',') + '×</button><button class="icon-btn" data-pa="stop" aria-label="Parar">■</button>';
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#player').addEventListener('click', (e) => {
      const t = e.target.closest('[data-pa]'); if (!t) return; const A = G.audio;
      if (t.dataset.pa === 'stop') G.audioStop();
      else if (t.dataset.pa === 'toggle') { if (A.paused) { A.paused = false; speechSynthesis.cancel(); speakVerse(); } else { A.paused = true; speechSynthesis.cancel(); renderPlayer(); } }
      else if (t.dataset.pa === 'rate') { const rates = [0.8, 1, 1.2, 1.5]; const i = rates.indexOf(G.settings.audioRate || 1); G.settings.audioRate = rates[(i + 1) % rates.length]; G.saveSettings(); if (!A.paused) { speechSynthesis.cancel(); speakVerse(); } else renderPlayer(); }
    });
    if ('speechSynthesis' in window) speechSynthesis.getVoices();
  });

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); G._installEvt = e; if (G.tab === 'eu') G.renderMe(); });

  /* ================= boas-vindas e início ================= */
  const showWelcome = () => {
    const el = $('#welcome'); let pick = G.settings.tr;
    const draw = (state, pct, err) => {
      let h = '<div class="wl-inner"><img src="icons/icon-192.png" alt="" class="wl-logo" width="84" height="84"><div class="wl-brand">' + G.wordmarkSVG() + '</div><p class="wl-tag">BÍBLIA DE ESTUDO</p><p class="wl-sub">Bíblia de estudo reformada, gratuita.<br>Notas no original hebraico e grego, mapas, planos de leitura e muito mais.</p>';
      if (state === 'pick') {
        h += '<div class="wl-tr">';
        Object.values(G.TR).forEach((t) => { h += '<button class="opt' + (pick === t.id ? ' on' : '') + '" data-pick="' + t.id + '"><b>' + esc(t.name) + '</b><span>' + esc(t.id === 'almeida' ? 'Linguagem clássica, próxima da ARC' : 'Português mais atual, revisada em 2018') + '</span></button>'; });
        h += '</div><button class="btn big" data-go>Baixar e começar</button><p class="muted small">O texto é baixado uma única vez (cerca de 1 MB) e depois tudo funciona sem internet.</p>';
      } else if (state === 'dl') {
        h += '<div class="progress big"><i style="width:' + Math.round(pct * 100) + '%"></i></div><p class="muted small">Baixando a Bíblia… ' + Math.round(pct * 100) + '%</p>';
      } else if (state === 'err') {
        h += '<p class="err">' + esc(err) + '</p><button class="btn big" data-go>Tentar de novo</button>';
      }
      h += '</div>'; el.innerHTML = h;
    };
    draw('pick'); el.hidden = false;
    el.onclick = async (e) => {
      const p = e.target.closest('[data-pick]'); if (p) { pick = p.dataset.pick; draw('pick'); return; }
      if (!e.target.closest('[data-go]')) return;
      draw('dl', 0);
      try {
        await G.loadBible(pick, (x) => { const bar = $('#welcome .progress i'); if (bar) { bar.style.width = Math.round(x * 100) + '%'; const tl = $('#welcome .progress + p'); if (tl) tl.textContent = 'Baixando a Bíblia… ' + Math.round(x * 100) + '%'; } });
        G.settings.tr = pick; G.saveSettings(); el.hidden = true; startReading();
      } catch (er) { draw('err', 0, 'Não foi possível baixar o texto. Verifique sua conexão com a internet e tente de novo.'); }
    };
  };

  const startReading = () => {
    const qs = new URLSearchParams(location.search); const q = qs.get('r'); const tab = qs.get('tab'); const inv = qs.get('convite');
    if (q || tab || inv) history.replaceState(null, '', location.pathname);
    G.renderChapter(); G._booted = true;
    setTimeout(() => G.loadXrefs().catch(() => {}), 2500);
    if (inv && G.cloud.available()) { G.cloud.pendingInvite = inv; G.cloud.init().then(() => { if (G.cloud.user) G.cloud.refresh(); else { G.toast('Entre ou crie sua conta para aceitar o convite', 3500); G.openAccount('criar'); } }).catch(() => {}); }
    if (q && /^\d+\.\d+(\.\d+)?$/.test(q)) { const [b, c, v] = q.split('.').map(Number); if (G.BOOKS[b]) { G.go(b, c, v, !!v); return; } }
    G.showTab(tab && document.getElementById('view-' + tab) ? tab : 'inicio');
  };

  document.addEventListener('DOMContentLoaded', async () => {
    G.applySettings(); G.touchDay();
    if (G.cloud.available() && (G.cloud.hasSession() || G.cloud.pushOn())) G.cloud.init().then(() => { G.refreshViews(); G.cloud.updatePush(); }).catch(() => {});
    const bw = $('#brand-wm'); if (bw) bw.innerHTML = G.wordmarkSVG();
    $('#tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { if (b.dataset.tab === 'ler' && G.tab === 'ler') window.scrollTo({ top: 0, behavior: 'smooth' }); G.showTab(b.dataset.tab); if (b.dataset.tab === 'ler') G.renderChapter({ keepScroll: true }); } });
    $('#tb-book').addEventListener('click', G.openPicker);
    $('#tb-tr').addEventListener('click', G.openTrMenu);
    $('#tb-search').addEventListener('click', G.openSearch);
    $('#tb-aa').addEventListener('click', G.openQuick);
    $('#tb-audio').addEventListener('click', () => (G.audio.playing ? G.audioStop() : G.audioPlay(1)));
    $('#scrim').addEventListener('click', () => { if (G.layers.length) G.popLayer(); });
    try {
      const tr = G.settings.tr;
      if (await G.hasBible(tr)) {
        await G.loadBible(tr);
        if (G.settings.parallel && (await G.hasBible(other(tr)))) await G.loadBible(other(tr)); else G.settings.parallel = false;
        G.hasBible(other(tr)).then((has) => { if (has && !G.bibles[other(tr)]) G.loadBible(other(tr)).catch(() => {}); });
        startReading();
      } else showWelcome();
    } catch (e) { showWelcome(); }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
      /* toque na notificação com o app já aberto */
      navigator.serviceWorker.addEventListener('message', (ev) => {
        const d = ev.data || {}; if (d.type !== 'open-url' || !G._booted) return;
        const qs = new URL(d.url).searchParams; const q = qs.get('r'); const tab = qs.get('tab');
        while (G.layers.length) G.popLayer();
        if (q && /^\d+\.\d+(\.\d+)?$/.test(q)) { const [b, c, v] = q.split('.').map(Number); if (G.BOOKS[b]) return setTimeout(() => G.go(b, c, v, !!v), 120); }
        if (tab && document.getElementById('view-' + tab)) G.showTab(tab);
      });
    }
  });
})();
