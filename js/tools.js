/* Bíblia Graphé — busca, planos, imagem, áudio, estudos, perfil, inicialização */
'use strict';
(function () {
  const { $, $$, esc } = G;
  const other = (tr) => G.other(tr);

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
    if (theme === 'preto') theme = s.theme = 'dark';
    if (theme === 'auto') theme = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.dataset.theme = theme; root.dataset.font = G.FONTS.some((f) => f[0] === s.font) ? s.font : 'serif';
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = { dark: '#101215', pb: '#FFFFFF', preto: '#000000' }[theme] || '#FBFAF7';
    root.style.setProperty('--fs', s.size + 'px');
  };
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => G.settings.theme === 'auto' && G.applySettings()); } catch (e) {}

  /* ajustes rápidos de leitura (Aa) */
  G.openQuick = () => {
    const el = $('#qsheet'); const s = G.settings;
    el.innerHTML = '<div class="grab"></div><div class="sheet-head"><h3>Leitura</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">' +
      '<label class="field">Tamanho da letra <span class="muted" id="q-size-l">' + s.size + ' px</span><input type="range" min="15" max="28" step="1" value="' + s.size + '" id="q-size"></label>' +
      '<div class="field">Tema<div class="theme-grid">' + [['auto', 'Automático', 'linear-gradient(135deg,#FBFAF7 50%,#101215 50%)'], ['light', 'Claro', '#FBFAF7'], ['dark', 'Escuro', '#101215'], ['pb', 'Preto e branco', 'linear-gradient(135deg,#FFF 50%,#000 50%)']].map(([k, l, bg]) => '<button data-theme="' + k + '" class="th-opt' + (s.theme === k ? ' on' : '') + '"><i style="background:' + bg + '"></i>' + l + '</button>').join('') + '</div></div>' +
      '<div class="field">Fonte do texto<div class="font-grid">' + G.FONTS.map(([k, l, fam, d]) => '<button data-font="' + k + '" class="font-opt' + ((s.font || 'serif') === k ? ' on' : '') + '"><b style="font-family:' + fam + '">No princípio era o Verbo</b><span>' + l + ' · ' + d + '</span></button>').join('') + '</div></div>' +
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
    const mb = (t) => (t.est / 1048576 * 0.4).toFixed(1).replace('.', ',');
    let h = '<div class="grab"></div><div class="sheet-head"><h3>Tradução</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
    G.trByLang().forEach(([l, nome, list]) => {
      h += '<h5 class="cat lang-cat">' + esc(nome) + '</h5>';
      if (l === 'en') h += '<p class="muted small lang-note">Em outro idioma, só o texto bíblico muda. Grifos, anotações e favoritos continuam nos mesmos versículos, e os estudos e o menu ficam em português.</p>';
      list.forEach((t) => {
        h += '<button class="opt' + (s.tr === t.id ? ' on' : '') + '" data-tr="' + t.id + '"><b>' + esc(t.name) + ' <span class="tr-tag">' + t.short + '</span></b><span>' + esc(t.desc) + '</span>' + (G.bibles[t.id] ? '' : '<em class="muted small">Toque para baixar (cerca de ' + mb(t) + ' MB)</em>') + '</button>';
      });
    });
    h += '<h4 style="margin:18px 0 6px">Leitura em paralelo</h4><p class="muted small" style="margin:0 0 8px">Mostra uma segunda tradução abaixo de cada versículo.</p><div class="chips par-row"><button class="chip' + (!s.parallel ? ' on' : '') + '" data-par="">Desligada</button>';
    Object.values(G.TR).forEach((t) => { if (t.id !== s.tr) h += '<button class="chip' + (s.parallel && G.other(s.tr) === t.id ? ' on' : '') + '" data-par="' + t.id + '">' + t.short + '</button>'; });
    h += '</div><p class="muted small" style="margin-top:16px">Por que não ARA, NAA, NVI, NVT ou ACF? Essas traduções têm direitos autorais e não podem ser distribuídas gratuitamente. Todas as versões aqui são livres ou de domínio público.</p></div>';
    el.innerHTML = h;
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.par !== undefined) {
        const id = t.dataset.par;
        if (!id) s.parallel = false;
        else { if (!G.bibles[id] && !(await G.ensureBible(id))) return; s.tr2 = id; s.parallel = true; }
        G.saveSettings(); G.renderChapter({ keepScroll: true }); return G.openTrMenu();
      }
      const id = t.dataset.tr; if (!id) return;
      if (!G.bibles[id] && !(await G.ensureBible(id))) return;
      s.tr = id; if (s.tr2 === id) s.parallel = false;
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
  G.planChanged = () => { if (G.cloud) { G.cloud.updatePush(); if (G.cloud.user) G.cloud.syncProfile(); } };
  G.planDayDone = (i) => {
    const ps = G.planSummary && G.planSummary(); if (!ps) return;
    G.logEvent('plan', { day: i, name: ps.name });
    if (ps.done >= ps.total && !G.user.plan.finished) { G.user.plan.finished = 1; G.user.plansDone = (G.user.plansDone || 0) + 1; G.logEvent('plan', { x: 'fim', name: ps.name }); G.toast('Plano concluído! Glória a Deus.', 3500); }
    G.planChanged();
  };
  /* ================= estudos ================= */
  G.renderStudies = () => {
    const el = $('#view-estudos');
    let h = '<div class="page-head"><h1>Estudos</h1><p class="muted">Notas de estudo nos versículos-chave, com o original hebraico e grego, contexto histórico, simbologia e as posições das principais tradições onde elas divergem.</p></div>';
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

  /* imagem para compartilhar: js/imagem.js */
  const appURL = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const verseURL = (b, c, v) => appURL() + '?r=' + b + '.' + c + '.' + v;
  G.verseURL = verseURL;
  G.shareText = async (b, c, v, v2) => {
    const vs = []; for (let i = v; i <= (v2 || v); i++) vs.push(i); const body = G.textList ? G.textList(b, c, vs) : G.verseText(G.settings.tr, b, c, v);
    const t = '"' + body + '"\n— ' + G.refLong(b, c, v, v2) + ' (' + G.TR[G.settings.tr].short + ')\n\nEstude este versículo na Bíblia Graphé: ' + verseURL(b, c, v);
    G.user.stats.shares = (G.user.stats.shares || 0) + 1; G.logEvent('share', { k: b + '.' + c + '.' + v });
    if (navigator.share) { try { await navigator.share({ title: G.refLong(b, c, v, v2), text: t }); return; } catch (e) { return; } }
    try { await navigator.clipboard.writeText(t); G.toast('Texto e link copiados'); } catch (e) { G.toast('Não foi possível compartilhar'); }
  };

  /* ================= áudio (voz do aparelho) ================= */
  G.audio = { playing: false, paused: false, v: 1 };
  const pickVoice = (lg = 'pt') => {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    if (lg !== 'pt') return vs.find((x) => new RegExp('^' + lg, 'i').test(x.lang) && /google|natural/i.test(x.name)) || vs.find((x) => new RegExp('^' + lg, 'i').test(x.lang)) || null;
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
    const u = new SpeechSynthesisUtterance(txt); const lg = G.trLang(G.settings.tr); u.lang = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', fr: 'fr-FR' }[lg] || 'pt-BR'; const voice = pickVoice(lg); if (voice) u.voice = voice; u.rate = G.settings.audioRate || 1;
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
    el.innerHTML = '<button class="icon-btn" data-pa="toggle" aria-label="' + (A.paused ? 'Continuar' : 'Pausar') + '">' + (A.paused ? '<svg class="ico" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>' : '<svg class="ico" viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg>') + '</button><div class="pl-t"><b>Ouvindo ' + esc(G.refLabel(G.pos.b, G.pos.c, A.v)) + '</b><span>Voz do seu aparelho</span></div><button class="chip" data-pa="rate">' + (G.settings.audioRate || 1).toString().replace('.', ',') + '×</button><button class="icon-btn" data-pa="stop" aria-label="Parar"><svg class="ico" viewBox="0 0 24 24"><path d="M7 7h10v10H7z"/></svg></button>';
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
      let h = '<div class="wl-inner"><img src="icons/icon-192.png" alt="" class="wl-logo" width="84" height="84"><div class="wl-brand"><span class="wm-pre">Bíblia</span>' + G.wordmarkSVG() + '</div><p class="wl-tag">BÍBLIA DE ESTUDO GRATUITA</p><p class="wl-sub">Estude e medite nas Escrituras com facilidade.<br>Notas no original hebraico e grego, mapas, planos de leitura e muito mais.</p>';
      if (state === 'pick') {
        h += '<div class="wl-tr">';
        G.trByLang().forEach(([l, nome, list]) => {
          if (l !== 'pt') h += '<h5 class="cat lang-cat">' + esc(nome) + '</h5>';
          list.forEach((t) => { h += '<button class="opt' + (pick === t.id ? ' on' : '') + '" data-pick="' + t.id + '"><b>' + esc(t.name) + '</b><span>' + esc(t.desc) + '</span></button>'; });
        });
        h += '</div><button class="btn big" data-go>Baixar e começar</button><p class="muted small">O texto é baixado uma única vez e depois tudo funciona sem internet.</p>';
      } else if (state === 'dl') {
        h += '<div class="progress big"><i style="width:' + Math.round(pct * 100) + '%"></i></div><p class="muted small">Baixando a Bíblia… ' + Math.round(pct * 100) + '%</p>';
      } else if (state === 'err') {
        h += '<p class="err">' + esc(err) + '</p><button class="btn big" data-go>Tentar de novo</button>';
      }
      h += '</div>'; el.innerHTML = h;
    };
    draw('pick'); el.hidden = false; G._fresh = true;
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
    const qs = new URLSearchParams(location.search); const q = qs.get('r'); const tab = qs.get('tab'); const inv = qs.get('convite'); const chat = qs.get('chat'); const am = qs.get('amigos'); const tema = qs.get('tema');
    if (q || tab || inv || chat || am || tema) history.replaceState(null, '', location.pathname);
    if (tema && window.TEMAS && window.TEMAS.temas[tema] && G.openTema) setTimeout(() => { G.showTab('estudos'); G.openTema(tema); }, 450);
    if ((chat || am) && G.openSocialFromURL) setTimeout(() => G.openSocialFromURL(chat, am), 400);
    G.renderChapter(); G._booted = true;
    setTimeout(() => G.loadXrefs().catch(() => {}), 2500);
    if (inv && G.cloud.available()) { G.cloud.pendingInvite = inv; G.cloud.init().then(() => { if (G.cloud.user) G.cloud.refresh(); else { G.toast('Entre ou crie sua conta para aceitar o convite', 3500); G.openAccount('criar'); } }).catch(() => {}); }
    if (q && /^\d+\.\d+(\.\d+)?$/.test(q)) { const [b, c, v] = q.split('.').map(Number); if (G.BOOKS[b]) { G.go(b, c, v, !!v); return; } }
    G.showTab(tab && document.getElementById('view-' + tab) ? tab : 'inicio');
  };

  document.addEventListener('DOMContentLoaded', async () => {
    G.applySettings(); G.touchDay();
    if (G.cloud.available() && (G.cloud.hasSession() || G.cloud.pushOn())) G.cloud.init().then(async () => { G.refreshViews(); await G.cloud.updatePush(); G.cloud.pingPresence(); }).catch(() => {});
    const bw = $('#brand-wm'); if (bw) bw.innerHTML = '<span class="wm-pre">Bíblia</span>' + G.wordmarkSVG();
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
        try { await G.loadBible(tr); } catch (e1) { await new Promise((r) => setTimeout(r, 600)); await G.loadBible(tr); } /* uma segunda tentativa antes de mostrar as boas-vindas */
        if (G.settings.parallel && (await G.hasBible(other(tr)))) await G.loadBible(other(tr)); else G.settings.parallel = false;
        G.hasBible(other(tr)).then((has) => { if (has && !G.bibles[other(tr)]) G.loadBible(other(tr)).catch(() => {}); });
        startReading();
      } else showWelcome();
    } catch (e) { showWelcome(); }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
      /* app instalado que volta do segundo plano não recarrega a página: procura versão nova ao voltar (no máximo a cada 30 min) */
      let lastCheck = Date.now();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible' || Date.now() - lastCheck < 30 * 60 * 1000) return;
        lastCheck = Date.now(); navigator.serviceWorker.getRegistration().then((r) => r && r.update()).catch(() => {});
      });
      /* toque na notificação com o app já aberto */
      navigator.serviceWorker.addEventListener('message', (ev) => {
        const d = ev.data || {}; if (d.type !== 'open-url' || !G._booted) return;
        const qs = new URL(d.url).searchParams; const q = qs.get('r'); const tab = qs.get('tab');
        while (G.layers.length) G.popLayer();
        if ((qs.get('chat') || qs.get('amigos')) && G.openSocialFromURL) return G.openSocialFromURL(qs.get('chat'), qs.get('amigos'));
        if (q && /^\d+\.\d+(\.\d+)?$/.test(q)) { const [b, c, v] = q.split('.').map(Number); if (G.BOOKS[b]) return setTimeout(() => G.go(b, c, v, !!v), 120); }
        if (tab && document.getElementById('view-' + tab)) G.showTab(tab);
      });
    }
  });
})();
