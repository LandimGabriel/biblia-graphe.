/* Bíblia Graphé — aba Estudos: estudos por tema, tradições e controvérsias, notas por livro */
'use strict';
(function () {
  const { $, $$, esc } = G;
  const TM = () => window.TEMAS || { grupos: [], temas: {} };
  const TR = () => window.TRADICOES;

  /* ---------- notas de cada tema ---------- */
  const byKey = {};
  Object.keys(G.NOTES).forEach((b) => (G.NOTES[b] || []).forEach((n) => { byKey[b + ':' + n.r] = n; }));
  const temaNotes = {};
  const addTN = (id, n) => { if (!n) return; const l = (temaNotes[id] = temaNotes[id] || []); if (!l.includes(n)) l.push(n); };
  Object.keys(TM().temas).forEach((id) => (TM().temas[id].notas || []).forEach((k) => addTN(id, byKey[k])));
  Object.values(byKey).forEach((n) => (n.tm || []).forEach((id) => { if (TM().temas[id]) addTN(id, n); }));
  Object.keys(temaNotes).forEach((id) => temaNotes[id].sort((a, b) => a._b - b._b || a._c - b._c || a._v1 - b._v1));
  G.temaNotes = (id) => temaNotes[id] || [];
  G.temasOfNote = (n) => { const out = []; Object.keys(temaNotes).forEach((id) => { if (temaNotes[id].includes(n)) out.push(id); }); return out; };

  const gravurasFor = (refs) => {
    const all = (G.gravurasAll && G.gravurasAll()) || []; const out = [];
    (refs || []).forEach((ref) => {
      const r = G.parseRefs(ref)[0]; if (!r) return;
      const g = all.find((x) => x._b === r.b && x._c === r.c && (!r.v || !x._v1 || (x._v1 <= (r.v2 || r.v) && (x._v2 || x._v1) >= r.v)));
      if (g && !out.includes(g)) out.push(g);
    });
    return out;
  };
  const fig = (g) => '<figure class="engr"><img src="' + esc(g.arquivo) + '" alt="' + esc(g.titulo || '') + '" loading="lazy" decoding="async" data-engr="' + esc(g.arquivo) + '"><figcaption><b>' + esc(g.titulo || '') + '</b> · ' + esc(g.ref) + (g.artista ? ' · ' + esc(g.artista) : '') + (g.ano ? ', ' + esc(g.ano) : '') + '</figcaption></figure>';
  const seen = (n) => !!(G.user.seenNotes && G.user.seenNotes[n._id]);
  const CHECK = '<svg class="ico xs seen-ico" viewBox="0 0 24 24" aria-label="lido"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const noteBtn = (n) => '<li><button data-open="' + n._b + '.' + n._c + '.' + n._v1 + '"' + (seen(n) ? ' class="seen"' : '') + '><span class="nr">' + esc(G.refLabel(n._b, n._c, n._v1, n._v2)) + '</span><span class="nt">' + esc(n.t) + '</span>' + (seen(n) ? CHECK : '') + '</button></li>';
  const readCount = (list) => list.filter(seen).length;

  /* ---------- aba Estudos ---------- */
  G.renderStudies = () => {
    const el = $('#view-estudos'); const T = TM();
    let h = '<div class="page-head"><h1>Estudos</h1><p class="muted">Estudos por tema, notas nos versículos-chave com o original hebraico e grego, e como as tradições cristãs entendem os pontos em que divergem.</p></div>';
    h += '<div class="card soft small"><b>Como usar:</b> no texto, o ponto dourado <i class="dot-note"></i> indica nota de estudo e o ícone ' + (G.IMG_ICO || '') + ' indica gravura. Toque no versículo para abrir o estudo; toque e segure para selecionar vários.</div>';
    h += '<h3 class="sec-title">Estudos por tema</h3>';
    T.grupos.forEach((gr) => {
      h += '<h5 class="cat">' + esc(gr.nome) + '</h5><div class="tema-grid">';
      gr.temas.forEach((id) => { const t = T.temas[id]; if (!t) return; const nl = G.temaNotes(id); const n = nl.length; const lid = readCount(nl); const all = n && lid === n; h += '<button class="tema-card' + (all ? ' done' : '') + '" data-tema="' + id + '"><b>' + esc(t.nome) + '</b><span class="muted small">' + (t.sub ? esc(t.sub) : '') + '</span><span class="tema-n">' + (t.texto ? 'Estudo' : '') + (n ? ' · ' + n + (n > 1 ? ' notas' : ' nota') : '') + (lid ? '<span class="tema-lidas">' + CHECK + (all ? 'todas lidas' : lid + ' lida' + (lid > 1 ? 's' : '')) + '</span>' : '') + '</span></button>'; });
      h += '</div>';
    });
    h += '<button class="card row-card wide-btn trad-card" data-tradicoes><div><div class="eyebrow">Tradições e controvérsias</div><b class="serif">Como cada igreja entende</b><p class="muted small">Presbiterianos, batistas, Assembleia de Deus e outras, e onde a Reforma diverge de católicos e ortodoxos, com a resposta bíblica.</p></div><span class="chev">›</span></button>';
    h += '<button class="card row-card wide-btn" data-maps><div><div class="eyebrow">Mapas bíblicos</div><b class="serif">Israel, Oriente Próximo e Mediterrâneo</b><p class="muted small">Jornada de Abraão, Êxodo, ministério de Jesus e viagens de Paulo</p></div><span class="chev">›</span></button>';
    const ng = ((G.gravurasAll && G.gravurasAll()) || []).length;
    if (ng) h += '<button class="card row-card wide-btn" data-galeria><div><div class="eyebrow">Gravuras</div><b class="serif">' + ng + ' gravuras clássicas</b><p class="muted small">Doré, Dürer, Schnorr von Carolsfeld e outros, em domínio público</p></div><span class="chev">›</span></button>';
    h += '<h3 class="sec-title">Notas por livro</h3>';
    Object.keys(G.NOTES).map(Number).sort((a, b) => a - b).forEach((b) => {
      const list = G.NOTES[b] || []; if (!list.length) return;
      const lb = readCount(list);
      h += '<details class="card study-book"><summary><div><b>' + esc(G.BOOKS[b].name) + '</b><span class="muted small">' + list.length + ' notas' + (lb ? ' · ' + lb + (lb > 1 ? ' lidas' : ' lida') : '') + '</span></div></summary><ul class="note-list">';
      list.slice().sort((x, y) => x._c - y._c || x._v1 - y._v1).forEach((n) => { h += noteBtn(n); });
      h += '</ul></details>';
    });
    h += '<h3 class="sec-title">Introduções aos 66 livros</h3><p class="muted small">Autor, data, tema, estrutura e como cada livro aponta para Cristo.</p>';
    ['AT', 'NT'].forEach((t) => {
      h += '<h5 class="cat">' + (t === 'AT' ? 'Antigo Testamento' : 'Novo Testamento') + '</h5><div class="book-grid">';
      G.BOOKS.forEach((B, i) => { if (B.t === t) h += '<button class="book" data-intro="' + i + '"><span>' + esc(B.name) + '</span><span class="marks">' + (G.noteCount(i) ? '<i class="dot-note"></i>' : '') + (G.gravurasBook && G.gravurasBook(i).length ? G.IMG_ICO : '') + '</span></button>'; });
      h += '</div>';
    });
    el.innerHTML = h;
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#view-estudos').addEventListener('click', (e) => {
      const t = e.target.closest('[data-tema],[data-tradicoes],[data-galeria]'); if (!t) return;
      e.stopImmediatePropagation();
      if (t.dataset.tema) G.openTema(t.dataset.tema);
      else if (t.hasAttribute('data-tradicoes')) G.openTradicoes();
      else G.openGallery(G.gravurasAll(), 'Todas as gravuras');
    }, true);
  });

  /* ---------- página do tema ---------- */
  const verseLine = (ref) => {
    const r = G.parseRefs(ref)[0]; if (!r) return '';
    const vs = []; for (let v = r.v || 1; v <= (r.v2 || r.v || 1) && vs.length < 3; v++) vs.push(v);
    const txt = r.v ? G.textList(r.b, r.c, vs) : '';
    return { r, txt: txt + (r.v2 && r.v2 - r.v >= 3 ? ' …' : '') };
  };
  G.openTema = (id) => {
    const T = TM(); const t = T.temas[id]; if (!t) return;
    const el = $('#isheet'); el.classList.remove('chat-mode');
    const grupo = (T.grupos.find((g) => g.temas.includes(id)) || {}).nome || 'Estudo por tema';
    let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">' + esc(grupo) + '</div><h2>' + esc(t.nome) + '</h2>' + (t.sub ? '<p class="muted small">' + esc(t.sub) + '</p>' : '') + '</div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body tema">';
    const imgs = gravurasFor(t.imgs);
    if (imgs.length) { h += fig(imgs[0]); if (imgs.length > 1) h += '<div class="engr-strip">' + imgs.slice(1).map((g) => '<img src="' + esc(g.arquivo) + '" alt="' + esc(g.titulo || '') + '" loading="lazy" data-engr="' + esc(g.arquivo) + '">').join('') + '</div>'; }
    if (t.texto) h += '<div class="prose">' + G.rich(t.texto) + '</div>';
    else h += '<p class="muted">O estudo deste tema está sendo escrito. Por enquanto, veja as notas relacionadas.</p>';
    if (t.chaves && t.chaves.length) {
      h += '<h4>Passagens-chave</h4><div class="key-list">';
      t.chaves.forEach(([ref, com]) => {
        G.parseRefs(ref).forEach((r, i) => {
          const vl = verseLine(G.refLabel(r.b, r.c, r.v, r.v2));
          h += '<button class="key-row" data-open="' + r.b + '.' + r.c + '.' + (r.v || 1) + '"><b>' + esc(G.refLabel(r.b, r.c, r.v, r.v2)) + '</b>' + (i === 0 && com ? '<span>' + esc(com) + '</span>' : '') + (vl && vl.txt ? '<q>' + esc(vl.txt) + '</q>' : '') + '</button>';
        });
      });
      h += '</div>';
    }
    if (t.trad && TR() && TR().temas[t.trad]) h += '<button class="card row-card wide-btn" data-trad="' + t.trad + '"><div><div class="eyebrow">Tradições</div><b>Como cada igreja entende ' + esc(TR().temas[t.trad].nome) + '</b></div><span class="chev">›</span></button>';
    const ns = G.temaNotes(id);
    if (ns.length) { const lt = readCount(ns); h += '<h4>Notas de estudo sobre o tema (' + ns.length + ')' + (lt ? '<span class="muted small"> · ' + (lt === ns.length ? 'todas lidas' : lt + (lt > 1 ? ' lidas' : ' lida')) + '</span>' : '') + '</h4><ul class="note-list">' + ns.map(noteBtn).join('') + '</ul>'; }
    h += '<button class="btn ghost share-study" data-share-tema="' + id + '">' + G.ico('share', 'sm') + ' Compartilhar este estudo</button>';
    const rel = []; T.grupos.forEach((g) => { if (g.temas.includes(id)) g.temas.forEach((x) => { if (x !== id) rel.push(x); }); });
    if (rel.length) h += '<h4>Outros temas</h4><div class="chips">' + rel.map((x) => '<button class="chip" data-tema="' + x + '">' + esc(T.temas[x].nome) + '</button>').join('') + '</div>';
    h += '</div>';
    el.innerHTML = h; el.scrollTop = 0; el.classList.add('full');
    el.onclick = sheetClick;
    if (!el.classList.contains('open')) G.openSheetEl(el, () => el.classList.remove('full'));
  };
  const sheetClick = (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-close')) return G.popLayer();
    if (t.dataset.tema) return G.openTema(t.dataset.tema);
    if (t.dataset.trad) return G.openTradicao(t.dataset.trad);
    if (t.hasAttribute('data-tradlist')) return G.openTradicoes();
    if (t.dataset.open) { const [b, c, v] = t.dataset.open.split('.').map(Number); while (G.layers.length) G.popLayer(); setTimeout(() => G.go(b, c, v, true), 60); }
  };

  /* ---------- tradições ---------- */
  const refChips = (x) => { const refs = G.parseRefs(x || ''); return refs.length ? '<div class="chips">' + refs.map((r) => '<button class="chip ref" data-open="' + r.b + '.' + r.c + '.' + (r.v || 1) + '">' + esc(G.refLabel(r.b, r.c, r.v, r.v2)) + '</button>').join('') + '</div>' : ''; };
  G.tradHTML = (tm, full) => {
    const T = TR(); const t = T && T.temas[tm]; if (!t) return '';
    let h = '<div class="views">';
    const prot = (T.ordem || []).concat(['protestantes']).filter((id) => t.pos[id]);
    prot.forEach((id) => { const tr = T.tradicoes[id]; h += '<details class="interp"' + (full && id === 'protestantes' ? ' open' : '') + '><summary><span class="sum-t"><b>' + esc(tr.nome) + '</b><span class="sum-d">' + esc(tr.doc) + '</span></span></summary><div class="prose">' + G.rich(t.pos[id]) + '</div></details>'; });
    const fora = (T.ordemFora || []).filter((id) => t.pos[id]);
    if (fora.length) {
      h += '<p class="fora-lbl">Fora do protestantismo</p>';
      fora.forEach((id) => { const tr = T.tradicoes[id]; h += '<details class="interp fora"><summary><span class="sum-t"><b>' + esc(tr.nome) + '</b><span class="sum-d">' + esc(tr.doc) + '</span></span></summary><div class="prose">' + G.rich(t.pos[id]) + '</div></details>'; });
    }
    h += '</div>';
    if (t.contra && t.contra.length) {
      h += '<div class="contra-box"><h5>Controvérsia · a resposta bíblica</h5>';
      t.contra.forEach((c) => { h += '<details class="contra"' + (full ? ' open' : '') + '><summary><span class="tag-x">Ensino em questão</span>' + esc(c.ponto) + '</summary><div class="prose">' + G.rich(c.resposta) + '</div>' + refChips(c.refs) + '</details>'; });
      h += '</div>';
    }
    return h;
  };
  G.openTradicoes = () => {
    const T = TR(); const el = $('#isheet'); el.classList.remove('chat-mode');
    let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Estudos</div><h2>Tradições e controvérsias</h2></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
    h += '<p class="muted small">A Bíblia Graphé segue a fé reformada, presbiteriana e batista. Aqui você vê, com respeito, como outras igrejas entendem cada tema, e onde a Reforma mostra pelas Escrituras por que discorda.</p>';
    (T.grupos || []).forEach((g) => {
      h += '<h3 class="sec-title">' + esc(g.nome) + '</h3><div class="list">';
      g.temas.forEach((id) => { const t = T.temas[id]; if (!t) return; h += '<button class="list-row" data-trad="' + id + '"><span class="grow"><b>' + esc(t.nome.charAt(0).toUpperCase() + t.nome.slice(1)) + '</b><span class="muted small block">' + esc(t.intro) + '</span></span>' + (t.contra ? '<span class="tag-x sm">controvérsia</span>' : '') + '<span class="chev">›</span></button>'; });
      h += '</div>';
    });
    h += '<p class="muted small top">' + esc(T.aviso || '') + '</p></div>';
    el.innerHTML = h; el.scrollTop = 0; el.classList.add('full'); el.onclick = sheetClick;
    if (!el.classList.contains('open')) G.openSheetEl(el, () => el.classList.remove('full'));
  };
  G.openTradicao = (tm) => {
    const T = TR(); const t = T.temas[tm]; if (!t) return; const el = $('#isheet');
    let h = '<div class="grab"></div><div class="sheet-head"><div><button class="link small" data-tradlist>‹ Tradições</button><h2>' + esc(t.nome.charAt(0).toUpperCase() + t.nome.slice(1)) + '</h2><p class="muted small">' + esc(t.intro) + '</p></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
    h += G.tradHTML(tm, true);
    const refs = Object.keys(T.notas).filter((k) => T.notas[k] === tm).map((k) => byKey[k]).filter(Boolean);
    if (refs.length) h += '<h4>Passagens com nota sobre o tema</h4><ul class="note-list">' + refs.map(noteBtn).join('') + '</ul>';
    if (t.contra) h += '<p class="muted small top">' + esc(T.aviso || '') + '</p>';
    h += '</div>'; el.innerHTML = h; el.scrollTop = 0; el.classList.add('full'); el.onclick = sheetClick;
    if (!el.classList.contains('open')) G.openSheetEl(el, () => el.classList.remove('full'));
  };

  /* ---------- painel do versículo: temas na nota e tradições completas ---------- */
  const baseNote = G.noteHTML;
  G.noteHTML = (n) => {
    let h = baseNote(n); const ts = G.temasOfNote(n);
    if (ts.length) h = h.replace(/<\/article>$/, '<div class="note-temas"><span class="muted small">Temas:</span>' + ts.map((id) => '<button class="chip sm" data-tema="' + id + '">' + esc(TM().temas[id].nome) + '</button>').join('') + '</div></article>');
    h = h.replace(/<\/article>$/, '<button class="btn ghost sm share-study" data-share-note="' + n._b + ':' + esc(n.r) + '">' + G.ico('share', 'sm') + ' Compartilhar estudo</button></article>');
    return h;
  };
  /* ---------- compartilhar um estudo (nota ou tema) com o link do app ---------- */
  const plain = (txt) => String(txt || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
  const appURL = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const sendText = async (title, text) => {
    G.user.stats.shares = (G.user.stats.shares || 0) + 1; G.saveUser();
    if (navigator.share) { try { await navigator.share({ title, text }); } catch (e) { /* cancelado */ } return; }
    try { await navigator.clipboard.writeText(text); G.toast('Estudo e link copiados'); } catch (e) { G.toast('Não foi possível compartilhar'); }
  };
  G.shareNote = (n) => {
    const ref = G.refLong(n._b, n._c, n._v1, n._v2);
    const body = n.t + '\n' + ref + '\n\n' + plain(n.e) + (n.q ? '\n\n"' + n.q[1] + '" (' + n.q[0] + ')' : '')
      + '\n\nLeia o estudo completo na Bíblia Graphé:\n' + G.verseURL(n._b, n._c, n._v1);
    sendText(n.t, body);
  };
  G.shareTema = (id) => {
    const t = TM().temas[id]; if (!t) return;
    const body = t.nome + (t.sub ? '\n' + t.sub : '') + '\n\n' + plain(t.texto)
      + '\n\nLeia o estudo completo e as passagens na Bíblia Graphé:\n' + appURL() + '?tema=' + id;
    sendText(t.nome, body);
  };
  document.addEventListener('click', (e) => {
    const sn = e.target.closest && e.target.closest('[data-share-note],[data-share-tema]'); if (!sn) return;
    e.stopPropagation();
    if (sn.dataset.shareTema) return G.shareTema(sn.dataset.shareTema);
    const n = byKey[sn.dataset.shareNote]; if (n) G.shareNote(n);
  }, true);
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('#vsheet [data-tema], #vsheet [data-tradfull]'); if (!t) return;
    e.stopPropagation();
    if (t.dataset.tema) G.openTema(t.dataset.tema); else G.openTradicao(t.dataset.tradfull);
  }, true);
})();
