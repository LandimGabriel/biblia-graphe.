/* Bíblia Graphé — palavras-chave do original (toque na palavra) e gravuras */
'use strict';
(function () {
  const { $, $$, esc } = G;
  const KW = window.PALAVRAS || []; const byId = {}; const byVerse = {}; const byStrong = {};
  KW.forEach((k) => {
    byId[k.id] = k;
    String(k.strong || '').split(/\s*·\s*/).forEach((s) => { if (s) byStrong[s] = k.id; });
    (k.ocorre || []).forEach((o) => { const r = G.parseRefs(o.r)[0]; if (!r) return; const key = r.b + '.' + r.c + '.' + r.v; (byVerse[key] = byVerse[key] || []).push({ id: k.id, w: o.w || [] }); });
  });
  /* 'Lc 1.27, 34-35' → 'Lc 1.27; Lc 1.34-35' */
  const expand = (x) => String(x || '').split(';').map((p) => p.trim()).filter(Boolean).map((p) => { const m = p.match(/^(.+?\d+\.)(.+)$/); return (!m || p.indexOf(',') < 0) ? p : m[2].split(',').map((s) => m[1] + s.trim()).join('; '); }).join('; ');
  G.kwExpand = expand;
  G.kwForVerse = (b, c, v) => byVerse[b + '.' + c + '.' + v] || [];

  /* ---------- gravuras ---------- */
  const GR = (window.GRAVURAS || []).map((g) => {
    const out = Object.assign({}, g); const bi = G.BOOKS.findIndex((B) => B.id === g.livro);
    out._b = bi; out._intro = g.ref === 'intro';
    if (!out._intro) { const r = G.parseRefs(g.ref)[0]; if (r) { out._b = r.b; out._c = r.c; out._v1 = r.v || 0; out._v2 = r.v2 || r.v || 0; } }
    return out;
  }).filter((g) => g._b >= 0 && g.arquivo);
  const figure = (g, cls) => '<figure class="engr ' + (cls || '') + '"><img src="' + esc(g.arquivo) + '" alt="' + esc(g.titulo || '') + '" loading="lazy" decoding="async" data-engr="' + esc(g.arquivo) + '"><figcaption><b>' + esc(g.titulo || '') + '</b>' + (g.artista ? ' · ' + esc(g.artista) : '') + (g.ano ? ', ' + esc(g.ano) : '') + (g.licenca ? ' · ' + esc(g.licenca) : '') + '</figcaption></figure>';
  G.gravurasIntro = (b) => GR.filter((g) => g._b === b && g._intro);
  G.gravurasChapter = (b, c) => GR.filter((g) => g._b === b && g._c === c);
  G.gravurasVerse = (b, c, v) => GR.filter((g) => g._b === b && g._c === c && g._v1 && v >= g._v1 && v <= g._v2);
  G.gravurasBook = (b) => GR.filter((g) => g._b === b);
  G.gravurasAll = () => GR;

  const openLightbox = (src) => {
    const f = (window.FOTOS || []).find((x) => x.arquivo === src);
    const g = GR.find((x) => x.arquivo === src) || (f && { arquivo: f.arquivo, titulo: f.titulo, artista: f.autor, ano: f.quando, licenca: f.licenca, fonte: f.fonte }); if (!g) return;
    const el = document.createElement('div'); el.className = 'lightbox';
    el.innerHTML = '<img src="' + esc(g.arquivo) + '" alt="' + esc(g.titulo || '') + '"><p><b>' + esc(g.titulo || '') + '</b>' + (g.artista ? ' · ' + esc(g.artista) : '') + (g.ano ? ', ' + esc(g.ano) : '') + '<br>' + esc(g.licenca || 'Domínio público') + (g.fonte ? ' · <a href="' + esc(g.fonte) + '" target="_blank" rel="noopener">fonte</a>' : '') + '</p>';
    document.body.appendChild(el);
    const close = () => el.remove(); G.pushLayer(close);
    el.addEventListener('click', (e) => { if (!e.target.closest('a')) G.popLayer(); });
  };
  G.openLightbox = (src) => openLightbox(src);
  document.addEventListener('click', (e) => { const im = e.target.closest('img[data-engr]'); if (im) { e.stopPropagation(); openLightbox(im.dataset.engr); } }, true);

  /* ---------- texto do capítulo: sublinhar palavras-chave e inserir gravura ---------- */
  const wrapWord = (html, forms, id) => {
    for (const f of forms) {
      const re = new RegExp('(^|[^A-Za-zÀ-ÿ])(' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-zÀ-ÿ])', 'i');
      if (re.test(html)) return html.replace(re, '$1<span class="kw" data-kw="' + id + '">$2</span>');
    }
    return html;
  };
  const baseRender = G.renderChapter;
  G.renderChapter = (opts) => {
    baseRender(opts);
    const { b, c } = G.pos; const el = $('#reader');
    $$('.v', el).forEach((ve) => {
      const list = G.kwForVerse(b, c, +ve.dataset.v); if (!list.length) return;
      const vt = $('.vt', ve); let html = vt.innerHTML; list.forEach((k) => { html = wrapWord(html, k.w, k.id); }); vt.innerHTML = html;
    });
    const imgs = G.gravurasChapter(b, c);
    if (imgs.length) { const head = $('.ch-head', el); if (head) head.insertAdjacentHTML('beforeend', figure(imgs[0], 'ch-engr')); }
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#reader').addEventListener('click', (e) => { const k = e.target.closest('.kw'); if (k) { e.stopPropagation(); G.openKeyword(k.dataset.kw); } }, true);
  });

  /* ---------- painel do versículo: palavras e gravuras ---------- */
  const baseSheet = G.verseSheetHTML;
  G.verseSheetHTML = (b, c, v) => {
    let h = baseSheet(b, c, v);
    const ids = new Set(G.kwForVerse(b, c, v).map((k) => k.id));
    G.notesFor(b, c, v).forEach((n) => (n.w || []).forEach((w) => String(w[2] || '').split(/\s*·\s*/).forEach((s) => { if (byStrong[s]) ids.add(byStrong[s]); })));
    let extra = '';
    const imgs = G.gravurasVerse(b, c, v); if (imgs.length) extra += '<div class="vs-sec">' + figure(imgs[0]) + '</div>';
    if (ids.size) {
      extra += '<section class="vs-sec"><h4>Palavras no original para comparar</h4><div class="chips">';
      ids.forEach((id) => { const k = byId[id]; const parts = k.orig.split(' · '); const heb = (x) => /[\u0590-\u05FF]/.test(x); const o = parts.find((x) => (b >= 39 ? !heb(x) : heb(x))) || parts[0];
        extra += '<button class="chip" data-kwopen="' + id + '"><span class="w-orig sm" style="font-size:16px">' + esc(o) + '</span> ' + esc(k.pt) + '</button>'; });
      extra += '</div><p class="muted small">Veja onde mais a palavra aparece e em que sentidos.</p></section>';
    }
    if (extra) h = h.replace('<section class="vs-sec" id="vs-map"', extra + '<section class="vs-sec" id="vs-map"');
    /* botão nos cartões de palavra das notas */
    h = h.replace(/<span class="w-st">([^<]+)<\/span>/g, (m, st) => { const id = String(st).split(/\s*·\s*/).map((s) => byStrong[s]).find(Boolean); return id ? m + '<button class="kw-btn" data-kwopen="' + id + '">Onde mais aparece ›</button>' : m; });
    return h;
  };
  document.addEventListener('DOMContentLoaded', () => {
    $('#vsheet').addEventListener('click', (e) => { const t = e.target.closest('[data-kwopen]'); if (t) { e.stopPropagation(); G.openKeyword(t.dataset.kwopen); } }, true);
  });

  /* ---------- introdução do livro: gravura no topo ---------- */
  const baseIntro = G.openIntro;
  G.openIntro = (b) => {
    baseIntro(b);
    const imgs = G.gravurasIntro(b); const body = $('#isheet .sheet-body'); if (imgs.length && body) body.insertAdjacentHTML('afterbegin', imgs.map((g) => figure(g)).join(''));
  };

  /* ---------- folha da palavra-chave ---------- */
  G.openKeyword = (id) => {
    const k = byId[id]; if (!k) return; const el = $('#isheet');
    const chips = (x) => { const refs = G.parseRefs(expand(x)); return '<div class="chips">' + refs.map((r) => '<button class="chip ref" data-kref="' + r.b + '.' + r.c + '.' + r.v + '.' + (r.v2 || 0) + '">' + esc(G.refLabel(r.b, r.c, r.v, r.v2)) + '</button>').join('') + '</div>'; };
    let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Palavra no original · ' + esc(k.strong) + '</div><h2><span class="w-orig" lang="' + (/[֐-׿]/.test(k.orig) ? 'he' : 'el') + '">' + esc(k.orig) + '</span></h2><div class="w-tl">' + esc(k.tl) + ' · “' + esc(k.pt) + '”</div></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
    h += '<div class="prose">' + G.rich(k.resumo) + '</div>';
    (k.sentidos || []).forEach((s) => { h += '<div class="kw-sense"><h4>' + esc(s.t) + '</h4><p>' + G.inline(s.d) + '</p>' + chips(s.x) + '</div>'; });
    (k.comparar || []).forEach((c) => { h += '<div class="kw-compare"><div class="eyebrow">Compare</div><div class="w-top"><span class="w-orig">' + esc(c.orig) + '</span><span class="w-tl">' + esc(c.tl) + '</span><span class="w-st">' + esc(c.strong) + '</span></div><p class="small"><b>' + esc(c.pt) + '.</b> ' + G.inline(c.d) + '</p>' + chips(c.x) + '</div>'; });
    if (k.visoes && k.visoes.length) { h += '<h4>Interpretações</h4><div class="views">'; k.visoes.forEach(([l, t]) => { h += '<details class="interp"><summary>' + esc(l) + '</summary><div class="prose">' + G.rich(t) + '</div></details>'; }); h += '</div>'; }
    h += '<div class="ref-pop" id="kwpop" hidden></div></div>';
    el.innerHTML = h; el.scrollTop = 0;
    el.onclick = (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.kref) {
        const [b, c, v, v2] = t.dataset.kref.split('.').map(Number); const pop = $('#kwpop'); let body = '';
        for (let i = v; i <= Math.min(v2 || v, v + 6); i++) { const tx = G.verseText(G.settings.tr, b, c, i); if (tx) body += '<p><sup>' + i + '</sup> ' + esc(tx) + '</p>'; }
        pop.innerHTML = '<div class="rp-head"><b>' + esc(G.refLong(b, c, v, v2)) + '</b><button class="icon-btn sm" data-pclose>✕</button></div><div class="rp-body">' + (body || '<p class="muted">Texto indisponível.</p>') + '</div><button class="btn sm" data-kgo="' + b + '.' + c + '.' + v + '">Abrir passagem</button>';
        pop.hidden = false; pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (t.hasAttribute('data-pclose')) $('#kwpop').hidden = true;
      else if (t.dataset.kgo) { const [b, c, v] = t.dataset.kgo.split('.').map(Number); while (G.layers.length) G.popLayer(); setTimeout(() => G.go(b, c, v), 80); }
    };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };
})();
