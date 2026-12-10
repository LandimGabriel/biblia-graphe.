/* Bíblia Graphé — mapas bíblicos em SVG */
'use strict';
(function () {
  const { $, esc } = G;
  const GEO = window.GEO; const P = {}; GEO.places.forEach((p) => { P[p.id] = p; });
  G.PLACES = P;

  /* rótulos padrão de cada mapa (visão geral) e posição do rótulo */
  const OVERVIEW = {
    israel: ['jerusalem', 'belem', 'hebrom', 'berseba', 'betel', 'siquem', 'jerico', 'nazare', 'cana', 'cafarnaum', 'gaza', 'jope', 'cesareia', 'carmelo', 'megido', 'samaria', 'tiro', 'sidom', 'cesfilipe', 'damasco', 'nebo', 'peniel', 'emaus', 'sodoma', 'gerar', 'silo', 'dota'],
    oriente: ['ur', 'hara', 'babilonia', 'ninive', 'susa', 'damasco', 'egito', 'sinai', 'cades', 'jerusalem'],
    med: ['antioquia', 'tarso', 'pafos', 'iconio', 'troade', 'filipos', 'tessalonica', 'atenas', 'corinto', 'efeso', 'rodes', 'creta', 'malta', 'siracusa', 'puteoli', 'roma', 'alexandria', 'cirene', 'jerusalem'],
  };
  const LP = { ur: 'l', damasco: 'l', susa: 'l', jope: 'l', cesareia: 'l', gaza: 'l', tiro: 'l', sidom: 'l', carmelo: 'l', cana: 'r', tiberiades: 'l', belem: 'b', emaus: 'l', gerar: 'l', dota: 'l', silo: 'l', betel: 'l', iconio: 't', listra: 'l', derbe: 'b', antpisidia: 't', perge: 'b', cencreia: 'b', corinto: 'l', bereia: 'l', regio: 'b', siracusa: 'l', mileto: 'b', colossos: 'b', ramesses: 'l', gosen: 'l', egito: 'b' };
  GEO.routes.push({ id: 'igrejas', name: 'Sete igrejas (Ap 2–3)', map: 'med', color: '#B0793A', pts: ['efeso', 'esmirna', 'pergamo', 'tiatira', 'sardes', 'filadelfia', 'laodiceia'], d: 'A ordem em que as cartas do Apocalipse percorrem a província da Ásia.' });

  /* compila os padrões de reconhecimento */
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  GEO.places.forEach((p) => {
    if (!p.n || !p.n.length) return;
    const names = p.n.map((n) => escRe(p.x1 ? n : G.stripDia(n)));
    p._re = new RegExp('(^|[^A-Za-zÀ-ÿ])(' + names.join('|') + ')' + (p.rx || '') + '(?![A-Za-zÀ-ÿ])', p.cs || p.x1 ? '' : 'i');
  });

  G.placesIn = (b, c, v) => {
    const k = b + '.' + c + '.' + v;
    const raw = [G.verseText('almeida', b, c, v), G.verseText('livre', b, c, v)].join(' • ');
    const plain = G.stripDia(raw);
    const out = [];
    GEO.places.forEach((p) => {
      if (p.only) { if (p.only.includes(k)) out.push(p.id); return; }
      if (!p._re || (p.skip && p.skip.includes(k))) return;
      if (p._re.test(p.x1 ? raw : plain)) out.push(p.id);
    });
    G.notesFor(b, c, v).forEach((n) => (n.m || []).forEach((id) => { if (P[id] && !out.includes(id)) out.push(id); }));
    return out;
  };

  const inside = (m, at) => at[0] >= m.lat[0] && at[0] <= m.lat[1] && at[1] >= m.lon[0] && at[1] <= m.lon[1];
  G.chooseMap = (ids) => {
    for (const mid of ['israel', 'oriente', 'med']) if (ids.every((id) => inside(GEO.maps[mid], P[id].at))) return mid;
    return 'oriente';
  };

  const proj = (m) => {
    const [lo0, lo1] = m.lon, [la0, la1] = m.lat;
    const cos = Math.cos(((la0 + la1) / 2) * Math.PI / 180);
    const W = 1000, k = W / ((lo1 - lo0) * cos), H = Math.round((la1 - la0) * k);
    return { W, H, k, xy: (lat, lon) => [+((lon - lo0) * cos * k).toFixed(1), +((la1 - lat) * k).toFixed(1)] };
  };
  const path = (pr, pts, close) => pts.map((p, i) => (i ? 'L' : 'M') + pr.xy(p[0], p[1]).join(' ')).join('') + (close ? 'Z' : '');
  const ptOf = (x) => (typeof x === 'string' ? P[x].at : x);

  /* desenha o mapa: opts {places:[ids], routes:[ids], focus:[ids], overview:bool} */
  G.renderMap = (mid, opts = {}) => {
    const m = GEO.maps[mid]; const pr = proj(m);
    let s = '<svg class="map" viewBox="0 0 ' + pr.W + ' ' + pr.H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mapa: ' + esc(m.name) + '">';
    s += '<defs><marker id="arr-' + mid + '" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>';
    s += '<rect class="m-land" width="100%" height="100%"/>';
    /* grade sutil */
    for (let lat = Math.ceil(m.lat[0]); lat <= m.lat[1]; lat++) { const y = pr.xy(lat, m.lon[0])[1]; s += '<line class="m-grid" x1="0" x2="' + pr.W + '" y1="' + y + '" y2="' + y + '"/>'; }
    for (let lon = Math.ceil(m.lon[0]); lon <= m.lon[1]; lon++) { const x = pr.xy(m.lat[0], lon)[0]; s += '<line class="m-grid" y1="0" y2="' + pr.H + '" x1="' + x + '" x2="' + x + '"/>'; }
    Object.values(GEO.seas).forEach((poly) => { s += '<path class="m-sea" d="' + path(pr, poly, true) + '"/>'; });
    Object.values(GEO.islands).forEach((poly) => { s += '<path class="m-land m-island" d="' + path(pr, poly, true) + '"/>'; });
    Object.values(GEO.lakes).forEach((poly) => { s += '<path class="m-sea m-lake" d="' + path(pr, poly, true) + '"/>'; });
    const rw = mid === 'israel' ? 4 : mid === 'oriente' ? 3 : 2.5;
    Object.values(GEO.rivers).forEach((line) => { s += '<path class="m-river" style="stroke-width:' + rw + '" d="' + path(pr, line) + '"/>'; });
    GEO.labels.forEach((l) => {
      if (!l.maps.includes(mid)) return; const [x, y] = pr.xy(l.at[0], l.at[1]);
      s += '<text class="m-lbl' + (l.water ? ' w' : '') + (l.region ? ' r' : '') + (l.small ? ' s' : '') + '" x="' + x + '" y="' + y + '" text-anchor="' + (l.anchor || 'middle') + '">' + esc(l.t) + '</text>';
    });
    /* rotas */
    (opts.routes || []).forEach((rid) => {
      const r = GEO.routes.find((q) => q.id === rid); if (!r) return;
      s += '<path class="m-route" style="stroke:' + r.color + '" marker-mid="url(#arr-' + mid + ')" marker-end="url(#arr-' + mid + ')" d="' + path(pr, r.pts.map(ptOf)) + '"/>';
    });
    /* lugares */
    const focus = new Set(opts.focus || []);
    let ids = opts.places || [];
    if (opts.overview) ids = GEO.places.filter((p) => inside(m, p.at) && !p.mini).map((p) => p.id);
    const labeled = new Set(opts.overview ? OVERVIEW[mid] : ids);
    (opts.routes || []).forEach((rid) => { const r = GEO.routes.find((q) => q.id === rid); r && r.pts.forEach((x) => { if (typeof x === 'string') { labeled.add(x); if (!ids.includes(x)) ids = ids.concat(x); } }); });
    focus.forEach((id) => { labeled.add(id); if (!ids.includes(id)) ids = ids.concat(id); });
    const fs = mid === 'med' ? 30 : 27;
    const drawPlace = (id, on) => {
      const p = P[id]; if (!p || !inside(m, p.at)) return '';
      const [x, y] = pr.xy(p.at[0], p.at[1]);
      let t = '<g class="m-pl' + (on ? ' on' : '') + '" data-place="' + id + '">';
      t += '<circle class="hit" cx="' + x + '" cy="' + y + '" r="26"/>';
      if (on) t += '<circle class="ring" cx="' + x + '" cy="' + y + '" r="20"/>';
      t += '<circle class="dot" cx="' + x + '" cy="' + y + '" r="' + (on ? 10 : 7) + '"/>';
      if (labeled.has(id) || on) {
        const lp = LP[id] || 'r'; let lx = x + 14, ly = y + 9, an = 'start';
        if (lp === 'l') { lx = x - 14; an = 'end'; } else if (lp === 'b') { lx = x; ly = y + fs + 12; an = 'middle'; } else if (lp === 't') { lx = x; ly = y - 16; an = 'middle'; }
        const nm = p.short || p.name.replace(/ \(.+\)$/, '');
        t += '<text class="m-pt" x="' + lx + '" y="' + ly + '" text-anchor="' + an + '" style="font-size:' + (on ? fs + 3 : fs) + 'px">' + esc(nm) + '</text>';
      }
      return t + '</g>';
    };
    ids.filter((id) => !focus.has(id)).forEach((id) => { s += drawPlace(id, false); });
    focus.forEach((id) => { s += drawPlace(id, true); });
    s += '</svg>';
    return s;
  };

  /* fotos reais (data/fotos.js) */
  G.fotosDe = (id) => (window.FOTOS || []).filter((f) => f.lugar === id);
  const fotoHTML = (id) => {
    const fs = G.fotosDe(id); if (!fs.length) return '';
    const f = fs[0];
    let h = '<figure class="pc-foto"><img src="' + esc(f.arquivo) + '" alt="' + esc(f.titulo || '') + '" loading="lazy" decoding="async" data-engr="' + esc(f.arquivo) + '"><figcaption>' + esc(f.titulo || '') + (f.quando ? ' · ' + esc(f.quando) : '') + (f.autor ? ' · ' + esc(f.autor) : '') + (f.licenca && !/dom[ií]nio p[uú]blico/i.test(f.licenca) ? ' · ' + esc(f.licenca) : '') + '</figcaption></figure>';
    if (fs.length > 1) h += '<div class="engr-strip pc-strip">' + fs.slice(1).map((x) => '<img src="' + esc(x.arquivo) + '" alt="' + esc(x.titulo || '') + '" loading="lazy" data-engr="' + esc(x.arquivo) + '">').join('') + '</div>';
    return h;
  };
  G.placeCard = (id) => {
    const p = P[id]; if (!p) return '';
    let h = '<div class="pc">' + fotoHTML(id) + '<div class="pc-head"><b>' + esc(p.name) + '</b></div><p>' + esc(p.d || '') + '</p>';
    const subs = GEO.places.filter((q) => q.mini === id);
    if (subs.length) h += '<p class="muted small pc-sub">Em ' + esc(p.name) + ':</p><div class="chips">' + subs.map((q) => '<button class="chip" data-place="' + q.id + '">' + esc(q.name) + '</button>').join('') + '</div>';
    const refs = G.parseRefs(p.x || '');
    if (refs.length) { h += '<div class="chips">'; refs.forEach((r) => { h += '<button class="chip ref-go" data-open="' + r.b + '.' + r.c + '.' + (r.v || 0) + '">' + esc(G.refLabel(r.b, r.c, r.v, r.v2)) + '</button>'; }); h += '</div>'; }
    return h + '</div>';
  };

  /* mapa no painel do versículo */
  G.fillMap = (b, c, v) => {
    const box = $('#vs-map'); if (!box) return;
    let ids = G.placesIn(b, c, v); if (!ids.length) { box.hidden = true; return; }
    /* o lugar mais específico (e com foto) vem primeiro no cartão */
    const rank = (id) => (P[id].mini ? 0 : 2) + (G.fotosDe(id).length ? 0 : 1);
    ids = ids.slice().sort((a, z) => rank(a) - rank(z));
    const mid = G.chooseMap(ids);
    box.hidden = false;
    box.innerHTML = '<h4>Mapa · ' + esc(GEO.maps[mid].name) + '</h4><div class="map-box">' + G.renderMap(mid, { places: ids, focus: ids }) + '</div><div class="map-info">' + G.placeCard(ids[0]) + '</div><button class="btn ghost sm" data-mapgo="' + mid + ':' + ids.join(',') + '">Abrir no mapa completo</button>';
    box.onclick = (e) => {
      const g = e.target.closest('[data-place]'); if (g) { box.querySelector('.map-info').innerHTML = G.placeCard(g.dataset.place); return; }
      const mg = e.target.closest('[data-mapgo]'); if (mg) { const [m2, list] = mg.dataset.mapgo.split(':'); G.popLayer(); G.openMaps(m2, list.split(',')); }
    };
  };

  /* aba Mapas */
  const MS = { map: 'israel', route: null, focus: [], zoom: 1, place: null };
  G.openMaps = (mid, focus) => { if (mid) { MS.map = mid; MS.route = null; MS.focus = focus || []; MS.place = (focus && focus[0]) || null; } G.showTab('mapas'); };
  G.renderMaps = () => {
    const el = $('#view-mapas'); const m = GEO.maps[MS.map];
    let h = '<div class="page-head"><h1>Mapas</h1><p class="muted">Toque num lugar para ver a história e as passagens.</p></div>';
    h += '<div class="seg wide">';
    [['israel', 'Israel'], ['oriente', 'Oriente Próximo'], ['med', 'Mediterrâneo']].forEach(([id, l]) => { h += '<button class="' + (MS.map === id ? 'on' : '') + '" data-map="' + id + '">' + l + '</button>'; });
    h += '</div><div class="chips scroll">';
    GEO.routes.filter((r) => r.map === MS.map).forEach((r) => { h += '<button class="chip' + (MS.route === r.id ? ' on' : '') + '" data-route="' + r.id + '"><i class="sw" style="background:' + r.color + '"></i>' + esc(r.name) + '</button>'; });
    h += '</div>';
    h += '<div class="map-stage"><div class="map-scroll" style="--z:' + MS.zoom + '">' + G.renderMap(MS.map, { overview: !MS.route, routes: MS.route ? [MS.route] : [], focus: MS.focus }) + '</div>';
    h += '<div class="zoom"><button class="icon-btn" data-z="1" aria-label="Aproximar">＋</button><button class="icon-btn" data-z="-1" aria-label="Afastar">－</button></div></div>';
    h += '<div class="map-info card">';
    if (MS.place) h += G.placeCard(MS.place);
    else if (MS.route) { const r = GEO.routes.find((q) => q.id === MS.route); h += '<div class="pc"><div class="pc-head"><b>' + esc(r.name) + '</b></div><p>' + esc(r.d) + '</p></div>'; }
    else h += '<p class="muted">' + esc(m.name) + ': escolha uma rota acima ou toque num ponto do mapa.</p>';
    h += '</div><p class="credit">Mapas ilustrativos com coordenadas aproximadas. Localizações marcadas como debatidas seguem a proposta tradicional.</p>';
    el.innerHTML = h;
  };
  G._MS = MS;
  document.addEventListener('DOMContentLoaded', () => {
    const el = $('#view-mapas');
    el.addEventListener('click', (e) => {
      const t = e.target.closest('[data-map],[data-route],[data-z],[data-place],[data-open]'); if (!t) return;
      if (t.dataset.map) { MS.map = t.dataset.map; MS.route = null; MS.focus = []; MS.place = null; MS.zoom = 1; }
      else if (t.dataset.route) { MS.route = MS.route === t.dataset.route ? null : t.dataset.route; MS.place = null; MS.focus = []; }
      else if (t.dataset.z) { MS.zoom = Math.max(1, Math.min(3, MS.zoom + (+t.dataset.z) * 0.5)); }
      else if (t.dataset.place) { MS.place = t.dataset.place; MS.focus = [t.dataset.place]; }
      else if (t.dataset.open) { const [b, c, v] = t.dataset.open.split('.').map(Number); G.go(b, c, v || undefined, !!v); return; }
      const sc = $('.map-scroll', el); const keep = sc ? [sc.scrollLeft, sc.scrollTop] : null;
      G.renderMaps();
      if (keep && !t.dataset.map) { const s2 = $('.map-scroll', el); s2.scrollLeft = keep[0]; s2.scrollTop = keep[1]; }
    });
  });
})();
