/* Bíblia Graphé — leitor, seletor de livros, painel do versículo */
'use strict';
(function () {
  const { $, $$, esc } = G;
  G.pos = Object.assign({ b: 42, c: 3 }, G.store.get('pos', {}));
  const savePos = () => G.store.set('pos', { b: G.pos.b, c: G.pos.c });
  const HL = ['amarelo', 'verde', 'azul', 'rosa', 'roxo'];
  G.HL = HL;

  const other = (tr) => G.other(tr);

  /* ---------- cabeçalho ---------- */
  G.renderTop = () => {
    const B = G.BOOKS[G.pos.b];
    $('#tb-book').textContent = B.name + ' ' + G.pos.c;
    const t = G.TR[G.settings.tr];
    $('#tb-tr').textContent = G.settings.parallel ? t.short + '+' + G.TR[other(G.settings.tr)].short : t.short;
  };

  G.eraFor = (b, c) => {
    const e = G.BOOKS[b].era || []; let label = '';
    for (const [from, l] of e) if (c >= from) label = l;
    return label;
  };

  /* ---------- capítulo ---------- */
  G.renderChapter = (opts = {}) => {
    const { b, c } = G.pos; const B = G.BOOKS[b]; const tr = G.settings.tr;
    const bible = G.bibles[tr]; const chap = (bible && bible[b] && bible[b][c - 1]) || [];
    const par = G.settings.parallel && G.bibles[other(tr)];
    const starts = G.noteStarts(b, c);
    const era = G.eraFor(b, c);
    let h = '<header class="ch-head">';
    h += '<div class="ch-book">' + esc(B.name) + '</div><button class="ch-num" data-act="chaps" aria-label="Escolher outro capítulo de ' + esc(B.name) + '">' + c + '</button>';
    if (era) h += '<div class="era"><span class="era-dot"></span>' + esc(era) + '</div>';
    h += '<div class="ch-tools">';
    if (B.intro) h += '<button class="chip" data-act="intro">Sobre o livro</button>';
    const nCount = (G.noteIndex[b + '.' + c] || []).length;
    if (nCount) h += '<span class="chip soft"><i class="dot-note"></i>' + nCount + (nCount > 1 ? ' notas de estudo' : ' nota de estudo') + '</span>';
    h += '</div></header>';
    h += '<div class="verses' + (G.settings.flow && !par ? ' flow' : '') + '">';
    if (!chap.length) h += '<p class="muted center pad">Texto ainda não carregado.</p>';
    chap.forEach((txt, i) => {
      if (!txt) return;
      const v = i + 1; const k = G.vkey(b, c, v);
      const cls = ['v'];
      const hl = G.user.hl[k]; if (hl) cls.push('hl-' + hl);
      h += '<span class="' + cls.join(' ') + '" data-v="' + v + '" id="v' + v + '">';
      h += '<sup class="vn">' + v + '</sup>';
      if (starts.has(v)) h += '<i class="dot-note" title="Nota de estudo"></i>';
      h += '<span class="vt">' + esc(txt) + '</span>';
      if (G.user.notes[k]) h += '<i class="ico-mynote" title="Sua anotação">' + G.ico('pen', 'xs') + '</i>';
      if (G.user.fav[k]) h += '<i class="ico-fav" title="Salvo">' + G.ico('heart', 'xs fill') + '</i>';
      if (par) { const t2 = G.verseText(other(tr), b, c, v); if (t2) h += '<span class="v2"><b>' + G.TR[other(tr)].short + '</b> ' + esc(t2) + '</span>'; }
      h += '</span>';
    });
    h += '</div>';
    h += '<nav class="ch-nav">';
    const prev = G.prevChap(b, c), next = G.nextChap(b, c);
    h += prev ? '<button class="btn ghost" data-go="' + prev.b + '.' + prev.c + '">‹ ' + esc(G.BOOKS[prev.b].abbr + ' ' + prev.c) + '</button>' : '<span></span>';
    h += next ? '<button class="btn ghost" data-go="' + next.b + '.' + next.c + '">' + esc(G.BOOKS[next.b].abbr + ' ' + next.c) + ' ›</button>' : '<span></span>';
    h += '</nav>';
    h += '<p class="credit">' + esc(G.TR[tr].credit) + (par ? ' ' + esc(G.TR[other(tr)].credit) : '') + '</p>';
    const el = $('#reader'); el.innerHTML = h;
    el.style.setProperty('--fs', G.settings.size + 'px');
    G.renderTop(); savePos();
    if (opts.verse) {
      const ve = $('#v' + opts.verse, el);
      if (ve) { setTimeout(() => { ve.scrollIntoView({ block: 'center' }); ve.classList.add('flash'); setTimeout(() => ve.classList.remove('flash'), 1600); }, 60); }
    } else if (!opts.keepScroll) { window.scrollTo(0, 0); }
    if (G.onChapterRendered) G.onChapterRendered();
  };

  G.prevChap = (b, c) => (c > 1 ? { b, c: c - 1 } : b > 0 ? { b: b - 1, c: G.BOOKS[b - 1].ch } : null);
  G.nextChap = (b, c) => (c < G.BOOKS[b].ch ? { b, c: c + 1 } : b < 65 ? { b: b + 1, c: 1 } : null);
  G.go = (b, c, verse, openSheet) => {
    if (G.audio && G.audio.playing && (b !== G.pos.b || c !== G.pos.c)) G.audioStop();
    G.pos.b = b; G.pos.c = Math.max(1, Math.min(c, G.BOOKS[b].ch));
    G.showTab('ler');
    G.renderChapter({ verse });
    if (openSheet && verse) setTimeout(() => G.openVerse(b, G.pos.c, verse), 120);
  };

  /* eventos do leitor */
  document.addEventListener('DOMContentLoaded', () => {
    const r = $('#reader');
    r.addEventListener('click', (e) => {
      const go = e.target.closest('[data-go]');
      if (go) { const [b, c] = go.dataset.go.split('.').map(Number); G.go(b, c); return; }
      if (e.target.closest('[data-act="intro"]')) { G.openIntro(G.pos.b); return; }
      if (e.target.closest('[data-act="chaps"]')) { G.openPicker({ book: G.pos.b }); return; }
      const v = e.target.closest('.v');
      if (v) { const sel = window.getSelection && String(window.getSelection()); if (sel && sel.length > 2) return; G.openVerse(G.pos.b, G.pos.c, +v.dataset.v); }
    });
    /* deslizar para trocar de capítulo */
    let sx = 0, sy = 0, st = 0;
    r.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
    r.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy;
      if (Date.now() - st < 600 && Math.abs(dx) > 70 && Math.abs(dy) < 45) {
        const n = dx < 0 ? G.nextChap(G.pos.b, G.pos.c) : G.prevChap(G.pos.b, G.pos.c);
        if (n) G.go(n.b, n.c);
      }
    }, { passive: true });
  });

  /* ---------- seletor: livro → capítulo → versículo ---------- */
  G.openPicker = (opts = {}) => {
    const el = $('#picker'); let sel = opts.book != null ? opts.book : null, chap = null; let mode = (sel != null ? sel : G.pos.b) >= 39 ? 'NT' : 'AT';
    const draw = () => {
      let h = '<div class="sheet-head"><div class="seg">';
      h += '<button class="' + (mode === 'AT' ? 'on' : '') + '" data-m="AT">Antigo Testamento</button>';
      h += '<button class="' + (mode === 'NT' ? 'on' : '') + '" data-m="NT">Novo Testamento</button></div>';
      h += '<button class="icon-btn" data-close aria-label="Fechar">✕</button></div><div class="sheet-body">';
      if (sel == null) {
        let cat = '';
        G.BOOKS.forEach((B, i) => {
          if (B.t !== mode) return;
          if (B.cat !== cat) { if (cat) h += '</div>'; cat = B.cat; h += '<h5 class="cat">' + esc(cat) + '</h5><div class="book-grid">'; }
          const n = G.noteCount(i);
          h += '<button class="book' + (i === G.pos.b ? ' cur' : '') + '" data-b="' + i + '"><span>' + esc(B.name) + '</span><span class="marks">' + (n ? '<i class="dot-note"></i>' : '') + (G.gravurasBook && G.gravurasBook(i).length ? G.IMG_ICO : '') + '</span></button>';
        });
        h += '</div>';
      } else if (chap == null) {
        const B = G.BOOKS[sel];
        h += '<div class="pick-crumb"><button class="btn ghost sm" data-back="books">‹ Livros</button><span class="muted small">Escolha o capítulo</span></div>';
        h += '<div class="pick-title"><h3>' + esc(B.name) + '</h3>';
        if (B.intro) h += '<button class="chip" data-intro="' + sel + '">Sobre o livro</button>';
        h += '</div><div class="chap-grid">';
        for (let c = 1; c <= B.ch; c++) {
          const hasN = (G.noteIndex[sel + '.' + c] || []).length;
          h += '<button class="chap' + (sel === G.pos.b && c === G.pos.c ? ' cur' : '') + (G.user.read && G.user.read[sel + '.' + c] ? ' read' : '') + '" data-c="' + c + '">' + c + (hasN ? '<i class="dot-note"></i>' : '') + (G.gravurasChapter && G.gravurasChapter(sel, c).length ? G.IMG_ICO : '') + '</button>';
        }
        h += '</div>';
      } else {
        const B = G.BOOKS[sel]; const n = G.chapterLen(G.settings.tr, sel, chap) || 0;
        const starts = G.noteStarts(sel, chap);
        h += '<div class="pick-crumb"><button class="btn ghost sm" data-back="chaps">‹ Capítulos</button><span class="muted small">Escolha o versículo</span></div>';
        h += '<div class="pick-title"><h3>' + esc(B.name) + ' ' + chap + '</h3><button class="chip" data-whole>Ler o capítulo</button></div><div class="chap-grid">';
        if (!n) h += '<p class="muted small">Baixe o texto para escolher o versículo.</p>';
        for (let v = 1; v <= n; v++) {
          if (!G.verseText(G.settings.tr, sel, chap, v)) continue;
          h += '<button class="chap" data-v="' + v + '">' + v + (starts.has(v) ? '<i class="dot-note"></i>' : '') + (G.gravurasVerse && G.gravurasVerse(sel, chap, v).some((g) => g._v1 === v) ? G.IMG_ICO : '') + '</button>';
        }
        h += '</div>';
      }
      h += '</div>';
      el.innerHTML = h; el.scrollTop = 0;
    };
    draw();
    el.onclick = (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.m) { mode = t.dataset.m; sel = null; chap = null; draw(); }
      else if (t.hasAttribute('data-close')) G.popLayer();
      else if (t.dataset.b) { sel = +t.dataset.b; chap = G.BOOKS[sel].ch === 1 ? 1 : null; draw(); }
      else if (t.dataset.back === 'books') { sel = null; chap = null; draw(); }
      else if (t.dataset.back === 'chaps') { chap = null; if (G.BOOKS[sel].ch === 1) sel = null; draw(); }
      else if (t.dataset.intro) { G.popLayer(); G.openIntro(+t.dataset.intro); }
      else if (t.dataset.c) { chap = +t.dataset.c; draw(); }
      else if (t.hasAttribute('data-whole')) { const b = sel, c = chap; G.popLayer(); G.go(b, c); }
      else if (t.dataset.v) { const b = sel, c = chap, v = +t.dataset.v; G.popLayer(); G.go(b, c, v); }
    };
    G.openSheetEl(el);
  };

  /* abre/fecha qualquer folha inferior */
  G.openSheetEl = (el, onClose) => {
    const scrim = $('#scrim');
    el.classList.add('open'); scrim.classList.add('open'); document.body.classList.add('locked');
    const close = () => {
      el.classList.remove('open', 'full');
      if (!G.$$('.sheet.open').length) { scrim.classList.remove('open'); document.body.classList.remove('locked'); }
      onClose && onClose();
    };
    G.pushLayer(close);
  };

  /* ---------- painel do versículo ---------- */
  G.openVerse = (b, c, v) => {
    $$('.v.sel').forEach((x) => x.classList.remove('sel'));
    const ve = $('#v' + v); if (ve && b === G.pos.b && c === G.pos.c) ve.classList.add('sel');
    const el = $('#vsheet'); G._vs = { b, c, v };
    el.innerHTML = G.verseSheetHTML(b, c, v);
    el.scrollTop = 0;
    if (!el.classList.contains('open')) G.openSheetEl(el, () => $$('.v.sel').forEach((x) => x.classList.remove('sel')));
    G.fillXrefs(b, c, v);
    G.fillMap && G.fillMap(b, c, v);
  };

  G.verseSheetHTML = (b, c, v) => {
    const tr = G.settings.tr; const k = G.vkey(b, c, v);
    const txt = G.verseText(tr, b, c, v); const t2 = G.verseText(other(tr), b, c, v);
    const notes = G.notesFor(b, c, v);
    let h = '<div class="grab" data-act="expand"></div>';
    h += '<div class="vs-head"><div><div class="vs-ref">' + esc(G.refLong(b, c, v)) + '</div>';
    h += '<div class="vs-sub">' + esc(G.BOOKS[b].name) + ' · capítulo ' + c + '</div></div>';
    h += '<div class="row"><button class="icon-btn" data-act="prevv" aria-label="Versículo anterior">‹</button><button class="icon-btn" data-act="nextv" aria-label="Próximo versículo">›</button><button class="icon-btn" data-act="close" aria-label="Fechar">✕</button></div></div>';
    h += '<div class="vs-text"><p>' + esc(txt) + ' <span class="tr-tag">' + G.TR[tr].short + '</span></p>';
    if (t2) h += '<p class="alt">' + esc(t2) + ' <span class="tr-tag">' + G.TR[other(tr)].short + '</span></p>';
    h += '</div>';
    /* ações */
    h += '<div class="vs-actions"><div class="hl-row">';
    HL.forEach((c2) => { h += '<button class="hl-dot hl-' + c2 + (G.user.hl[k] === c2 ? ' on' : '') + '" data-hl="' + c2 + '" aria-label="Grifar ' + c2 + '"></button>'; });
    h += '<button class="hl-dot clear" data-hl="" aria-label="Remover grifo">' + G.ico('none', 'sm') + '</button></div>';
    h += '<div class="act-row">';
    h += '<button class="act' + (G.user.fav[k] ? ' on' : '') + '" data-act="fav">' + G.ico('heart') + 'Salvar</button>';
    h += '<button class="act" data-act="note">' + G.ico('pen') + 'Anotar</button>';
    h += '<button class="act" data-act="share">' + G.ico('image') + 'Imagem</button>';
    h += '<button class="act" data-act="sharetext">' + G.ico('share') + 'Compartilhar</button>';
    h += '<button class="act" data-act="friend">' + G.ico('send') + 'Amigo</button>';
    h += '<button class="act" data-act="copy">' + G.ico('copy') + 'Copiar</button>';
    h += '<button class="act" data-act="listen">' + G.ico('speaker') + 'Ouvir</button>';
    h += '</div></div>';
    /* anotação pessoal */
    h += '<div class="mynote' + (G.user.notes[k] ? ' has' : '') + '" id="mynote"><label>Minha anotação</label><textarea placeholder="Escreva o que Deus está te ensinando neste versículo…" rows="3">' + esc(G.user.notes[k] || '') + '</textarea></div>';
    /* notas de estudo */
    if (notes.length) notes.forEach((n) => { h += G.noteHTML(n); });
    else h += '<div class="no-note"><p>Este versículo ainda não tem nota de estudo.</p><p class="muted small">As notas cobrem os versículos-chave dos livros marcados com ponto dourado, e novos livros chegam a cada versão. Abaixo, as referências cruzadas e o mapa (quando houver lugar citado).</p></div>';
    h += '<section class="vs-sec" id="vs-map" hidden></section>';
    h += '<section class="vs-sec" id="vs-xref"><h4>Referências cruzadas</h4><div class="xref-list muted small">Carregando…</div></section>';
    h += '<div class="ref-pop" id="refpop" hidden></div>';
    return h;
  };

  G.noteHTML = (n) => {
    let h = '<article class="note"><div class="note-ref"><i class="dot-note"></i>Nota de estudo · ' + esc(G.refLabel(n._b, n._c, n._v1, n._v2)) + '</div>';
    h += '<h3>' + esc(n.t || '') + '</h3>';
    if (n.e) h += '<div class="prose">' + G.rich(n.e) + '</div>';
    if (n.w && n.w.length) {
      h += '<h4>No original</h4><div class="words">';
      n.w.forEach((w) => {
        const [orig, tl, strong, morph, mean] = w;
        h += '<div class="word"><div class="w-top"><span class="w-orig" lang="' + (/[֐-׿]/.test(orig) ? 'he' : 'el') + '">' + esc(orig) + '</span>';
        h += '<span class="w-tl">' + esc(tl) + '</span>' + (strong ? '<span class="w-st">' + esc(strong) + '</span>' : '') + '</div>';
        if (morph) h += '<div class="w-morph">' + G.inline(morph) + '</div>';
        if (mean) h += '<div class="w-mean">' + G.rich(mean) + '</div>';
        h += '</div>';
      });
      h += '</div>';
    }
    if (n.tx) h += '<h4>Crítica textual</h4><div class="prose box">' + G.rich(n.tx) + '</div>';
    if (n.h) h += '<h4>Contexto histórico</h4><div class="prose">' + G.rich(n.h) + '</div>';
    if (n.s) h += '<h4>Simbologia</h4><div class="prose">' + G.rich(n.s) + '</div>';
    if (n.v && n.v.length) {
      const pbv = n.pb && n.v.some((x) => /presbiter/i.test(x[0]) && !/batist/i.test(x[0])) && n.v.some((x) => /batist/i.test(x[0]) && !/presbiter/i.test(x[0]));
    h += '<h4>' + (pbv ? 'Visões presbiteriana e batista' : 'Interpretações') + '</h4><div class="views">';
      n.v.forEach(([label, text]) => { h += '<details class="interp"><summary>' + esc(label) + '</summary><div class="prose">' + G.rich(text) + '</div></details>'; });
      h += '</div>';
    }
    if (Array.isArray(n.q) && n.q.length === 3) h += '<h4>Na voz dos pregadores</h4><blockquote class="preacher"><p>' + G.inline(n.q[1]) + '</p><footer><b>' + esc(n.q[0]) + '</b> · ' + esc(n.q[2]) + '</footer></blockquote>';
    if (n.cf) h += '<h4>Nas confissões</h4><div class="prose small">' + G.rich(n.cf) + '</div>';
    if (n.x) {
      const refs = G.parseRefs(n.x);
      if (refs.length) {
        h += '<h4>Veja também</h4><div class="chips">';
        refs.forEach((r) => { h += '<button class="chip ref" data-ref="' + r.b + '.' + r.c + '.' + r.v + '.' + (r.v2 || 0) + '">' + esc(G.refLabel(r.b, r.c, r.v, r.v2)) + '</button>'; });
        h += '</div>';
      }
    }
    h += '</article>';
    return h;
  };

  G.fillXrefs = (b, c, v) => {
    const box = $('#vs-xref .xref-list'); if (!box) return;
    G.loadXrefs().then((x) => {
      if (!G._vs || G._vs.b !== b || G._vs.c !== c || G._vs.v !== v) return;
      const s = x[G.vkey(b, c, v)];
      if (!s) { box.textContent = 'Sem referências cruzadas para este versículo.'; return; }
      let h = '';
      s.split(';').forEach((r) => {
        const q = G.decodeKeyRef(r); const t = G.verseText(G.settings.tr, q.b, q.c, q.v);
        h += '<button class="xref" data-ref="' + q.b + '.' + q.c + '.' + q.v + '.' + (q.v2 || 0) + '"><b>' + esc(G.refLabel(q.b, q.c, q.v, q.v2)) + '</b><span>' + esc(t.length > 140 ? t.slice(0, 137) + '…' : t) + '</span></button>';
      });
      box.classList.remove('muted', 'small'); box.innerHTML = h + '<p class="credit">Referências: OpenBible.info (CC BY), baseadas no Tesouro do Conhecimento Bíblico.</p>';
    }).catch(() => { box.textContent = 'Conecte-se à internet uma vez para baixar as referências cruzadas.'; });
  };

  const showRefPop = (b, c, v, v2) => {
    const pop = $('#refpop'); if (!pop) return;
    const tr = G.settings.tr; let body = '';
    if (!v) { body = '<p>' + esc(G.refLong(b, c)) + ' — capítulo inteiro.</p>'; }
    else {
      const end = Math.min(v2 || v, v + 7);
      for (let i = v; i <= end; i++) { const t = G.verseText(tr, b, c, i); if (t) body += '<p><sup>' + i + '</sup> ' + esc(t) + '</p>'; }
      if ((v2 || v) > end) body += '<p class="muted small">…</p>';
    }
    pop.innerHTML = '<div class="rp-head"><b>' + esc(G.refLong(b, c, v, v2)) + '</b><button class="icon-btn sm" data-act="rpclose">✕</button></div><div class="rp-body">' + (body || '<p class="muted">Texto indisponível.</p>') + '</div><button class="btn sm" data-open="' + b + '.' + c + '.' + v + '">Abrir passagem</button>';
    pop.hidden = false;
    pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  /* eventos do painel */
  document.addEventListener('DOMContentLoaded', () => {
    const el = $('#vsheet');
    el.addEventListener('click', (e) => {
      const { b, c, v } = G._vs || {};
      const hl = e.target.closest('[data-hl]');
      if (hl) {
        const k = G.vkey(b, c, v); const col = hl.dataset.hl;
        if (!col || G.user.hl[k] === col) delete G.user.hl[k]; else { G.user.hl[k] = col; G.logEvent && G.logEvent('hl', { k }); }
        G.saveUser(); G.openVerse(b, c, v); G.refreshVerse(b, c, v); return;
      }
      const ref = e.target.closest('[data-ref]');
      if (ref) { const [rb, rc, rv, rv2] = ref.dataset.ref.split('.').map(Number); showRefPop(rb, rc, rv, rv2); return; }
      const open = e.target.closest('[data-open]');
      if (open) { const [ob, oc, ov] = open.dataset.open.split('.').map(Number); G.popLayer(); setTimeout(() => G.go(ob, oc, ov || undefined, !!ov), 50); return; }
      const a = e.target.closest('[data-act]'); if (!a) return;
      const act = a.dataset.act; const k = G.vkey(b, c, v);
      if (act === 'close') G.popLayer();
      else if (act === 'expand') el.classList.toggle('full');
      else if (act === 'rpclose') $('#refpop').hidden = true;
      else if (act === 'prevv' || act === 'nextv') {
        const n = G.chapterLen(G.settings.tr, b, c); let nv = v + (act === 'nextv' ? 1 : -1);
        if (nv >= 1 && nv <= n) { G.openVerse(b, c, nv); if (b === G.pos.b && c === G.pos.c) { const ve = $('#v' + nv); ve && ve.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
      } else if (act === 'fav') { if (G.user.fav[k]) delete G.user.fav[k]; else { G.user.fav[k] = Date.now(); G.logEvent && G.logEvent('fav', { k }); } G.saveUser(); a.classList.toggle('on'); G.refreshVerse(b, c, v); G.toast(G.user.fav[k] ? 'Adicionado aos favoritos' : 'Removido dos favoritos'); }
      else if (act === 'note') { const t = $('#mynote textarea'); $('#mynote').classList.add('has'); t.focus(); }
      else if (act === 'copy') {
        const s = '"' + G.verseText(G.settings.tr, b, c, v) + '" — ' + G.refLong(b, c, v) + ' (' + G.TR[G.settings.tr].short + ')';
        (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => G.toast('Versículo copiado')).catch(() => G.toast('Não foi possível copiar'));
      } else if (act === 'share') G.openShare(b, c, v);
      else if (act === 'sharetext') G.shareText(b, c, v);
      else if (act === 'friend') G.sendToFriend && G.sendToFriend({ b, c, vs: [v] });
      else if (act === 'listen') { G.popLayer(); if (b !== G.pos.b || c !== G.pos.c) G.go(b, c); setTimeout(() => G.audioPlay(v), 80); }
    });
    el.addEventListener('input', G.debounce((e) => {
      if (!e.target.matches('#mynote textarea') || !G._vs) return;
      const { b, c, v } = G._vs; const k = G.vkey(b, c, v); const val = e.target.value.trim();
      if (val) { if (!G.user.notes[k] && G.logEvent) G.logEvent('note', { k }); G.user.notes[k] = val; } else delete G.user.notes[k];
      G.saveUser(); G.refreshVerse(b, c, v);
    }, 400));
  });

  /* atualiza só um versículo no leitor (grifo/ícones) */
  G.refreshVerse = (b, c, v) => {
    if (b !== G.pos.b || c !== G.pos.c) return;
    const ve = $('#v' + v); if (!ve) return; const k = G.vkey(b, c, v);
    HL.forEach((x) => ve.classList.remove('hl-' + x)); if (G.user.hl[k]) ve.classList.add('hl-' + G.user.hl[k]);
    $$('.ico-mynote,.ico-fav', ve).forEach((x) => x.remove());
    const vt = $('.vt', ve);
    if (G.user.fav[k]) vt.insertAdjacentHTML('afterend', '<i class="ico-fav">' + G.ico('heart', 'xs fill') + '</i>');
    if (G.user.notes[k]) vt.insertAdjacentHTML('afterend', '<i class="ico-mynote">' + G.ico('pen', 'xs') + '</i>');
  };

  /* ---------- introdução do livro ---------- */
  G.openIntro = (b) => {
    const B = G.BOOKS[b]; const I = B.intro; if (!I) return;
    const el = $('#isheet');
    let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Introdução · ' + esc(B.cat) + '</div><h2>' + esc(B.name) + '</h2></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body intro">';
    h += '<dl class="meta">';
    if (I.autor) h += '<dt>Autor</dt><dd>' + esc(I.autor) + '</dd>';
    if (I.data) h += '<dt>Data</dt><dd>' + esc(I.data) + '</dd>';
    if (I.dest) h += '<dt>Destinatários</dt><dd>' + esc(I.dest) + '</dd>';
    h += '</dl>';
    if (I.tema) h += '<h4>Tema</h4><div class="prose">' + G.rich(I.tema) + '</div>';
    if (I.estrutura && I.estrutura.length) { h += '<h4>Estrutura</h4><ol class="outline">'; I.estrutura.forEach((s) => { h += '<li>' + esc(s) + '</li>'; }); h += '</ol>'; }
    if (I.cristo) h += '<div class="christ"><div class="eyebrow">Cristo em ' + esc(B.name) + '</div>' + G.rich(I.cristo) + '</div>';
    if (I.chave) { const r = G.parseRefs(I.chave)[0]; if (r) h += '<h4>Texto-chave</h4><button class="chip ref-go" data-open="' + r.b + '.' + r.c + '.' + r.v + '">' + esc(G.refLong(r.b, r.c, r.v, r.v2)) + '</button>'; }
    const nc = G.noteCount(b);
    h += '<div class="row gap top"><button class="btn" data-start="' + b + '">Começar a ler</button>' + (nc ? '<span class="muted small">' + nc + ' notas de estudo neste livro</span>' : '') + '</div>';
    h += '</div>';
    el.innerHTML = h;
    el.onclick = (e) => {
      if (e.target.closest('[data-close]')) G.popLayer();
      const s = e.target.closest('[data-start]'); if (s) { G.popLayer(); G.go(+s.dataset.start, 1); }
      const o = e.target.closest('[data-open]'); if (o) { const [ob, oc, ov] = o.dataset.open.split('.').map(Number); G.popLayer(); setTimeout(() => G.go(ob, oc, ov, true), 50); }
    };
    el.scrollTop = 0;
    G.openSheetEl(el);
  };
})();
