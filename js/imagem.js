/* Bíblia Graphé — imagem do versículo para compartilhar: fundos, cenas, fotos, texto e marca d'água */
'use strict';
(function () {
  const { $, $$, esc } = G;

  /* ---------- fundos ---------- */
  const GRADS = [
    { id: 'tinta', name: 'Tinta', g: ['#1E2A3B', '#34465F'], fg: '#F5F1E8', ac: '#C9A46A' },
    { id: 'pergaminho', name: 'Pergaminho', g: ['#F6F1E7', '#EADFCB'], fg: '#1E2A3B', ac: '#9C7440', grain: 1 },
    { id: 'oliva', name: 'Oliveira', g: ['#2E3A2C', '#55684A'], fg: '#F2EFE4', ac: '#D8C38E' },
    { id: 'areia', name: 'Areia', g: ['#EBDDC5', '#D3BB96'], fg: '#2B241A', ac: '#7A5525' },
    { id: 'noite', name: 'Noite', g: ['#0D1015', '#1D2534'], fg: '#EDE8DD', ac: '#C9A46A', stars: 1 },
    { id: 'vinho', name: 'Vinho', g: ['#3A1E2A', '#6E3046'], fg: '#F6EDE6', ac: '#E2B98C' },
    { id: 'mar', name: 'Galileia', g: ['#10314A', '#2F6C8F'], fg: '#F0F4F6', ac: '#E7C98F' },
    { id: 'branco', name: 'Branco', g: ['#FFFFFF', '#F4F2EE'], fg: '#1B1F24', ac: '#A88250', frame: 1 },
    { id: 'aurora', name: 'Aurora', g: ['#F6D365', '#FDA085'], fg: '#3B2314', ac: '#8A4B1E' },
    { id: 'ceu', name: 'Céu', g: ['#8FD0F2', '#E9F6FF'], fg: '#12324A', ac: '#2F6C8F' },
    { id: 'lavanda', name: 'Lavanda', g: ['#E2D5F4', '#B9A2E0'], fg: '#2A1E44', ac: '#5E3FA0' },
    { id: 'rosa', name: 'Rosa', g: ['#FBE3E6', '#F1B5C2'], fg: '#4A1B2A', ac: '#9E3A5A' },
    { id: 'esmeralda', name: 'Esmeralda', g: ['#0F3D3E', '#1E6F5C'], fg: '#F0F7F1', ac: '#BFE3C0' },
    { id: 'dourado', name: 'Dourado', g: ['#2B2112', '#6B5326'], fg: '#F8EFD9', ac: '#E6C47A' },
    { id: 'grafite', name: 'Grafite', g: ['#232526', '#4A4D50'], fg: '#F2F2F2', ac: '#C8C8C8' },
    { id: 'preto', name: 'Preto', g: ['#000000', '#161616'], fg: '#FFFFFF', ac: '#FFFFFF' },
  ];
  const OLD = ['tinta', 'pergaminho', 'oliva', 'areia', 'noite', 'vinho', 'mar', 'branco'];

  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const lin = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rad = (ctx, x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  /* silhueta de serra: pontos aleatórios ligados por curvas suaves */
  const ridge = (ctx, W, H, baseY, amp, seed, color, n) => {
    const r = rng(seed); const pts = []; const step = W / (n || 7);
    for (let x = -step; x <= W + step; x += step) pts.push([x, baseY - r() * amp]);
    ctx.beginPath(); ctx.moveTo(-10, H + 10); ctx.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const mx = (x0 + x1) / 2; ctx.quadraticCurveTo(x0 + (mx - x0) * 0.9, y0, mx, (y0 + y1) / 2); ctx.quadraticCurveTo(x1 - (x1 - mx) * 0.9, y1, x1, y1); }
    ctx.lineTo(W + 10, H + 10); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  const sunGlow = (ctx, x, y, r, core, glow) => {
    ctx.fillStyle = rad(ctx, x, y, 0, r * 5, [[0, glow], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  const cross = (ctx, x, top, h, w, color) => {
    const bw = w, bh = h * 0.62, beamY = top + h * 0.26;
    ctx.fillStyle = color; ctx.fillRect(x - bw / 2, top, bw, h); ctx.fillRect(x - bh / 2, beamY, bh, bw * 0.9);
  };
  const rays = (ctx, x, y, n, len, color, seed) => {
    const r = rng(seed); ctx.fillStyle = color;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r() * 0.1; const w = 0.03 + r() * 0.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - w) * len, y + Math.sin(a - w) * len); ctx.lineTo(x + Math.cos(a + w) * len, y + Math.sin(a + w) * len); ctx.closePath(); ctx.fill(); }
  };
  const cloud = (ctx, x, y, s, col, shade) => {
    const parts = [[0, 0, 1], [0.9, 0.15, 0.8], [-0.9, 0.2, 0.75], [0.45, -0.45, 0.85], [-0.4, -0.35, 0.7], [1.6, 0.35, 0.55], [-1.6, 0.4, 0.5]];
    ctx.fillStyle = shade; parts.forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s + s * 0.12, r * s, 0, 7); ctx.fill(); });
    ctx.fillStyle = col; parts.forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); });
  };

  const SCENES = [
    { id: 'montanhas', name: 'Montanhas ao amanhecer', fg: '#FFFFFF', ac: '#FFE2B8', pos: 'top', shadow: 1, draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#1F2C4A'], [0.38, '#5D5A86'], [0.58, '#E39A7E'], [0.72, '#F7D3A3']]); ctx.fillRect(0, 0, W, H);
      sunGlow(ctx, W * 0.5, H * 0.66, W * 0.085, '#FFF1D6', 'rgba(255,214,160,.55)');
      ridge(ctx, W, H, H * 0.70, H * 0.12, 11, 'rgba(96,82,122,.75)', 6);
      ridge(ctx, W, H, H * 0.78, H * 0.11, 29, '#463F64', 7);
      ridge(ctx, W, H, H * 0.87, H * 0.08, 53, '#25233B', 9);
    } },
    { id: 'mar', name: 'Mar ao entardecer', fg: '#FFFFFF', ac: '#FFD9A0', pos: 'top', shadow: 1, draw(ctx, W, H) {
      const hz = H * 0.64;
      ctx.fillStyle = lin(ctx, 0, 0, 0, hz, [[0, '#1B2A49'], [0.45, '#5A4E7C'], [0.78, '#C97B84'], [1, '#F2B880']]); ctx.fillRect(0, 0, W, hz);
      sunGlow(ctx, W * 0.5, hz, W * 0.1, '#FFE3B0', 'rgba(255,200,140,.5)');
      ctx.fillStyle = lin(ctx, 0, hz, 0, H, [[0, '#3A3F66'], [1, '#0E1628']]); ctx.fillRect(0, hz, W, H - hz);
      const r = rng(5);
      for (let i = 0; i < 46; i++) { const y = hz + 8 + i * i * (H - hz) / 2400; const w = W * (0.28 - i * 0.004) * (0.6 + r() * 0.6); ctx.fillStyle = 'rgba(255,214,160,' + Math.max(0.05, 0.55 - i * 0.011) + ')'; ctx.fillRect(W / 2 - w / 2 + (r() - 0.5) * W * 0.05, y, w, Math.max(2, W * 0.004)); }
    } },
    { id: 'calvario', name: 'Calvário', fg: '#FFFFFF', ac: '#F7C873', pos: 'top', shadow: 1, draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#2B1B2E'], [0.42, '#7A3B3F'], [0.66, '#E07A3F'], [0.8, '#F7C873']]); ctx.fillRect(0, 0, W, H);
      sunGlow(ctx, W * 0.5, H * 0.74, W * 0.12, '#FFE7B0', 'rgba(255,190,110,.55)');
      ctx.fillStyle = '#1A1214'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * 0.9); ctx.quadraticCurveTo(W * 0.25, H * 0.84, W * 0.5, H * 0.81); ctx.quadraticCurveTo(W * 0.75, H * 0.84, W, H * 0.9); ctx.lineTo(W, H); ctx.fill();
      cross(ctx, W * 0.5, H * 0.6, H * 0.22, W * 0.022, '#1A1214');
      cross(ctx, W * 0.27, H * 0.7, H * 0.15, W * 0.016, '#1A1214');
      cross(ctx, W * 0.73, H * 0.7, H * 0.15, W * 0.016, '#1A1214');
    } },
    { id: 'cruz', name: 'Cruz e luz', fg: '#FFFFFF', ac: '#F3D9A4', pos: 'top', shadow: 1, draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#14110F'], [0.6, '#3B2C20'], [1, '#1A130E']]); ctx.fillRect(0, 0, W, H);
      const cx = W * 0.5, cy = H * 0.72;
      rays(ctx, cx, cy, 28, H * 0.9, 'rgba(255,226,170,.06)', 9);
      ctx.fillStyle = rad(ctx, cx, cy, 0, W * 0.55, [[0, 'rgba(255,230,180,.75)'], [0.35, 'rgba(230,180,110,.28)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
      cross(ctx, cx, H * 0.6, H * 0.3, W * 0.03, '#120D0A');
    } },
    { id: 'biblia', name: 'Bíblia aberta', fg: '#FFFFFF', ac: '#F2D597', pos: 'top', shadow: 1, draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#0F1626'], [0.7, '#22304D'], [1, '#141C2E']]); ctx.fillRect(0, 0, W, H);
      const cx = W / 2, by = H * 0.86, bw = W * 0.36, bh = H * 0.1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = lin(ctx, 0, by - H * 0.55, 0, by, [[0, 'rgba(255,220,150,0)'], [1, 'rgba(255,220,150,.32)']]);
      ctx.beginPath(); ctx.moveTo(cx - bw * 0.6, by - bh * 0.5); ctx.lineTo(cx - W * 0.6, by - H * 0.6); ctx.lineTo(cx + W * 0.6, by - H * 0.6); ctx.lineTo(cx + bw * 0.6, by - bh * 0.5); ctx.fill(); ctx.restore();
      const page = (dir) => {
        ctx.beginPath(); ctx.moveTo(cx, by - bh * 0.62); ctx.quadraticCurveTo(cx + dir * bw * 0.45, by - bh * 1.05, cx + dir * bw, by - bh * 0.78);
        ctx.lineTo(cx + dir * bw, by + bh * 0.05); ctx.quadraticCurveTo(cx + dir * bw * 0.45, by - bh * 0.2, cx, by + bh * 0.12); ctx.closePath();
        ctx.fillStyle = lin(ctx, cx, 0, cx + dir * bw, 0, [[0, '#D8C9A6'], [0.25, '#F6EEDB'], [1, '#EDE2C8']]); ctx.fill();
        ctx.strokeStyle = 'rgba(120,100,70,.35)'; ctx.lineWidth = Math.max(1, W * 0.0018);
        for (let i = 1; i <= 7; i++) { const t = i / 9; ctx.beginPath(); ctx.moveTo(cx + dir * bw * 0.1, by - bh * (0.62 - t * 0.7) + bh * 0.02); ctx.quadraticCurveTo(cx + dir * bw * 0.5, by - bh * (1.0 - t * 0.72), cx + dir * bw * 0.92, by - bh * (0.76 - t * 0.7)); ctx.stroke(); }
      };
      ctx.fillStyle = '#3B1F14'; ctx.beginPath(); ctx.moveTo(cx - bw * 1.04, by - bh * 0.7); ctx.lineTo(cx + bw * 1.04, by - bh * 0.7); ctx.lineTo(cx + bw * 1.04, by + bh * 0.2); ctx.quadraticCurveTo(cx, by - bh * 0.05, cx - bw * 1.04, by + bh * 0.2); ctx.fill();
      page(-1); page(1);
      ctx.strokeStyle = 'rgba(90,60,40,.5)'; ctx.lineWidth = Math.max(1, W * 0.003); ctx.beginPath(); ctx.moveTo(cx, by - bh * 0.62); ctx.lineTo(cx, by + bh * 0.12); ctx.stroke();
      ctx.fillStyle = '#9E2B25'; ctx.fillRect(cx + bw * 0.1, by - bh * 0.1, W * 0.008, bh * 0.55);
    } },
    { id: 'trigo', name: 'Campo de trigo', fg: '#2E1F0C', ac: '#8A5A1E', pos: 'top', draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#FBF0CF'], [0.55, '#F4D48B'], [1, '#D9963B']]); ctx.fillRect(0, 0, W, H);
      sunGlow(ctx, W * 0.78, H * 0.16, W * 0.06, 'rgba(255,250,235,.9)', 'rgba(255,240,200,.6)');
      const r = rng(17); const n = 70;
      for (let i = 0; i < n; i++) {
        const x = r() * W, h = H * (0.2 + r() * 0.2), lean = (r() - 0.5) * W * 0.06, y0 = H + 5, y1 = H - h;
        ctx.strokeStyle = 'rgba(120,76,24,' + (0.45 + r() * 0.4) + ')'; ctx.lineWidth = Math.max(1, W * 0.0028);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + lean * 0.2, (y0 + y1) / 2, x + lean, y1); ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle; const gs = W * 0.008;
        for (let j = 0; j < 7; j++) { const yy = y1 + j * gs * 1.5; const xx = x + lean * (1 - j * 0.03); ctx.beginPath(); ctx.ellipse(xx - gs * 0.7, yy, gs * 0.55, gs * 1.1, -0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(xx + gs * 0.7, yy, gs * 0.55, gs * 1.1, 0.5, 0, 7); ctx.fill(); }
      }
    } },
    { id: 'estrelas', name: 'Céu estrelado', fg: '#FFFFFF', ac: '#C9D6FF', pos: 'center', shadow: 1, draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#04060C'], [0.6, '#0E1830'], [1, '#1D2A4E']]); ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W * 0.5, H * 0.45); ctx.rotate(-0.5);
      ctx.fillStyle = rad(ctx, 0, 0, 0, W * 0.6, [[0, 'rgba(170,180,255,.16)'], [1, 'rgba(0,0,0,0)']]); ctx.scale(1, 0.3); ctx.beginPath(); ctx.arc(0, 0, W * 0.9, 0, 7); ctx.fill(); ctx.restore();
      const r = rng(23);
      for (let i = 0; i < 420; i++) { const s = r(); const rr = (s > 0.97 ? 2.6 : s > 0.85 ? 1.6 : 0.9) * W / 1080; ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + r() * 0.6) + ')'; ctx.beginPath(); ctx.arc(r() * W, r() * H * 0.85, rr, 0, 7); ctx.fill(); }
      ridge(ctx, W, H, H * 0.9, H * 0.06, 41, '#03050A', 8);
    } },
    { id: 'nuvens', name: 'Céu com nuvens', fg: '#15314A', ac: '#2E6A95', pos: 'center', draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#3F86C0'], [0.55, '#9FD0EF'], [1, '#EAF6FF']]); ctx.fillRect(0, 0, W, H);
      rays(ctx, -W * 0.1, -H * 0.05, 18, H * 1.6, 'rgba(255,255,255,.07)', 3);
      cloud(ctx, W * 0.2, H * 0.12, W * 0.09, 'rgba(255,255,255,.95)', 'rgba(200,220,238,.9)');
      cloud(ctx, W * 0.85, H * 0.22, W * 0.07, 'rgba(255,255,255,.9)', 'rgba(200,220,238,.85)');
      cloud(ctx, W * 0.15, H * 0.9, W * 0.12, 'rgba(255,255,255,.98)', 'rgba(205,224,240,.95)');
      cloud(ctx, W * 0.62, H * 0.95, W * 0.14, 'rgba(255,255,255,.98)', 'rgba(205,224,240,.95)');
      cloud(ctx, W * 1.02, H * 0.86, W * 0.1, 'rgba(255,255,255,.96)', 'rgba(205,224,240,.9)');
    } },
    { id: 'deserto', name: 'Deserto', fg: '#2B1A12', ac: '#8E4A33', pos: 'top', draw(ctx, W, H) {
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#FBE9CC'], [0.5, '#F2C18A'], [0.72, '#E39B67']]); ctx.fillRect(0, 0, W, H);
      sunGlow(ctx, W * 0.3, H * 0.6, W * 0.07, '#FFF4DE', 'rgba(255,230,190,.6)');
      ridge(ctx, W, H, H * 0.72, H * 0.05, 7, '#D98E5A', 4);
      ridge(ctx, W, H, H * 0.8, H * 0.06, 19, '#B96A44', 4);
      ridge(ctx, W, H, H * 0.9, H * 0.05, 31, '#8E4A33', 5);
    } },
  ];
  const photos = () => (window.FUNDOS || []).map((f, i) => ({ id: 'foto' + i, name: f.nome || 'Foto', fg: '#FFFFFF', ac: '#F3E2BE', pos: 'center', shadow: 1, photo: f }));
  const findBg = (id) => {
    if (typeof id === 'number') id = OLD[id] || 'tinta';
    return GRADS.find((x) => x.id === id) || SCENES.find((x) => x.id === id) || photos().find((x) => x.id === id) || GRADS[0];
  };
  const imgCache = {};
  const loadImg = (src) => imgCache[src] || (imgCache[src] = new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));

  const paintBg = async (ctx, W, H, bg) => {
    const k = W / 1080;
    if (bg.draw) { bg.draw(ctx, W, H); return; }
    if (bg.photo) {
      const im = await loadImg(bg.photo.arquivo);
      ctx.fillStyle = '#222'; ctx.fillRect(0, 0, W, H);
      if (im) { const s = Math.max(W / im.width, H / im.height); const w = im.width * s, h = im.height * s; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, 'rgba(0,0,0,.25)'], [0.5, 'rgba(0,0,0,' + (bg.photo.cor === 'escuro' ? 0.25 : 0.4) + ')'], [1, 'rgba(0,0,0,.45)']]); ctx.fillRect(0, 0, W, H);
      return;
    }
    ctx.fillStyle = lin(ctx, 0, 0, W * 0.4, H, [[0, bg.g[0]], [1, bg.g[1]]]); ctx.fillRect(0, 0, W, H);
    if (bg.stars) { const r = rng(7); ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 140; i++) { const rr = (r() * 1.8 + 0.3) * k; ctx.beginPath(); ctx.arc(r() * W, r() * H * 0.9, rr, 0, 7); ctx.fill(); } }
    if (bg.grain) { const r = rng(3); for (let i = 0; i < 2600; i++) { ctx.fillStyle = 'rgba(120,90,50,' + (r() * 0.06) + ')'; ctx.fillRect(r() * W, r() * H, 2 * k, 2 * k); } }
    if (bg.frame) { ctx.strokeStyle = bg.ac; ctx.globalAlpha = 0.5; ctx.lineWidth = 2 * k; ctx.strokeRect(48 * k, 48 * k, W - 96 * k, H - 96 * k); ctx.globalAlpha = 1; }
  };

  /* ---------- fontes da imagem ---------- */
  const IFONTS = [
    ['serif', 'Bitter', 'Bitter, Georgia, serif', 'italic 400 '],
    ['cardo', 'Cardo', 'Cardo, Georgia, serif', 'italic 400 '],
    ['literata', 'Literata', 'Literata, Georgia, serif', '400 '],
    ['lora', 'Lora', 'Lora, Georgia, serif', '400 '],
    ['garamond', 'Garamond', "'EB Garamond', Georgia, serif", '400 '],
    ['merriweather', 'Merriweather', 'Merriweather, Georgia, serif', '400 '],
    ['sans', 'Inter', 'Inter, system-ui, sans-serif', '500 '],
    ['atkinson', 'Atkinson', "'Atkinson Hyperlegible', system-ui, sans-serif", '400 '],
  ];
  const fontOf = (id) => IFONTS.find((f) => f[0] === id) || IFONTS[0];
  const COLORS = [['auto', 'Automática'], ['#FFFFFF', 'Branco'], ['#F5ECD7', 'Creme'], ['#E6C47A', 'Dourado'], ['#1B1F24', 'Preto']];
  const FMTS = { feed: [1080, 1350, 'Post 4:5'], quadrado: [1080, 1080, 'Quadrado'], story: [1080, 1920, 'Stories 9:16'] };

  const wrap = (ctx, text, maxW) => {
    const words = text.split(/\s+/); const lines = []; let line = '';
    words.forEach((w) => { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line); return lines;
  };

  /* P: { b, c, vs, tr, bg, fmt, font, size, align, pos, color, wm } — W opcional para miniaturas */
  G.renderShare = async (canvas, P, Wopt) => {
    const [FW, FH] = FMTS[P.fmt] || FMTS.feed; const W = Wopt || FW, H = Math.round(W * FH / FW), k = W / 1080;
    canvas.width = W; canvas.height = H; const ctx = canvas.getContext('2d');
    const bg = findBg(P.bg); const F = fontOf(P.font);
    try { await Promise.all([F[3] + '60px ' + F[2], '600 30px Inter', '400 30px Inter', 'italic 400 60px Cardo'].map((f) => document.fonts.load(f))); } catch (e) {}
    await paintBg(ctx, W, H, bg);
    const fg = P.color && P.color !== 'auto' ? P.color : bg.fg; const ac = P.color && P.color !== 'auto' ? P.color : bg.ac;
    /* marca d'água γραφή, grande e translúcida, no canto */
    if (P.wm !== false) {
      ctx.save(); ctx.font = 'italic 400 ' + Math.round(330 * k) + 'px Cardo, Georgia, serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = fg; ctx.globalAlpha = bg.photo || bg.draw ? 0.1 : 0.07; ctx.fillText('γραφή', W + 18 * k, H - 70 * k); ctx.restore();
    }
    const tr = P.tr || G.settings.tr; const vs = P.vs && P.vs.length ? P.vs : [P.v];
    const text = G.textList(P.b, P.c, vs, tr); const ref = G.refList(P.b, P.c, vs) + '  ·  ' + (G.TR[tr] ? G.TR[tr].short : '');
    const left = P.align === 'left'; const padX = (left ? 112 : 104) * k, maxW = W - padX * 2;
    const pos = P.pos && P.pos !== 'auto' ? P.pos : (bg.pos || 'center');
    const story = P.fmt === 'story', sq = P.fmt === 'quadrado';
    const zone = { top: [0.1, story ? 0.52 : 0.56], center: [sq ? 0.12 : 0.16, sq ? 0.78 : 0.78], bottom: [story ? 0.42 : 0.4, story ? 0.82 : 0.84] }[pos] || [0.16, 0.78];
    const z0 = H * zone[0], z1 = H * zone[1], refSpace = 110 * k, maxH = z1 - z0 - refSpace;
    let size = Math.round((P.size || 86) * k), lines = [], lh = 0; const min = 26 * k;
    for (; size >= min; size -= 2 * k) { ctx.font = F[3] + size + 'px ' + F[2]; lh = size * 1.36; lines = wrap(ctx, '“' + text + '”', maxW); if (lines.length * lh <= maxH) break; }
    const blockH = lines.length * lh + refSpace;
    const top = pos === 'top' ? z0 : pos === 'bottom' ? z1 - blockH : (z0 + z1) / 2 - blockH / 2;
    if (bg.shadow || bg.photo) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 26 * k; ctx.shadowOffsetY = 2 * k; }
    ctx.fillStyle = fg; ctx.textAlign = left ? 'left' : 'center'; ctx.textBaseline = 'alphabetic';
    const tx = left ? padX : W / 2;
    ctx.font = F[3] + size + 'px ' + F[2];
    lines.forEach((l, i) => ctx.fillText(l, tx, top + i * lh + size));
    const ry = top + lines.length * lh + 82 * k;
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = ac; ctx.fillRect(left ? padX : W / 2 - 36 * k, ry - 48 * k, 72 * k, 3 * k);
    if (bg.shadow || bg.photo) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18 * k; }
    ctx.font = '600 ' + Math.round(32 * k) + 'px Inter, system-ui, sans-serif'; ctx.fillStyle = fg; ctx.globalAlpha = 0.94;
    ctx.fillText(ref.toUpperCase(), tx, ry); ctx.globalAlpha = 1;
    /* rodapé com o logotipo */
    const fy = H - (story ? 160 : 84) * k; const WM = window.BRAND && window.BRAND.wordmark;
    if (WM && window.Path2D) {
      const wh = 42 * k, sc = wh / WM.h * 1.15, ww = WM.w * sc;
      ctx.save(); ctx.translate(W / 2 - ww / 2, fy - wh * 0.98); ctx.scale(sc, sc);
      WM.paths.forEach((p) => { ctx.fillStyle = p.a ? ac : fg; ctx.globalAlpha = p.a ? 1 : 0.9; ctx.fill(new Path2D(p.d)); });
      ctx.restore();
    } else { ctx.font = '600 ' + Math.round(30 * k) + 'px Inter, system-ui, sans-serif'; ctx.fillStyle = fg; ctx.globalAlpha = 0.85; ctx.textAlign = 'center'; ctx.fillText('Bíblia Graphé', W / 2, fy); ctx.globalAlpha = 1; }
    ctx.shadowBlur = 0;
  };

  /* ---------- folha de edição ---------- */
  const SH = { b: 0, c: 0, vs: [1], bg: 'tinta', fmt: 'feed', font: 'serif', size: 0, align: 'center', pos: 'auto', color: 'auto', wm: true, tab: 'fundo' };
  G.shareState = SH;
  const thumbs = {};
  const sceneThumb = (s) => {
    if (thumbs[s.id]) return thumbs[s.id];
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 120; s.draw(cv.getContext('2d'), 96, 120);
    return (thumbs[s.id] = cv.toDataURL('image/jpeg', 0.8));
  };
  const swatch = (bg) => {
    const on = SH.bg === bg.id ? ' on' : '';
    if (bg.photo) return '<button class="bg-sw ph' + on + '" data-bg="' + bg.id + '" aria-label="' + esc(bg.name) + '"><img src="' + esc(bg.photo.arquivo) + '" alt="" loading="lazy"></button>';
    if (bg.draw) return '<button class="bg-sw ph' + on + '" data-bg="' + bg.id + '" aria-label="' + esc(bg.name) + '"><img src="' + sceneThumb(bg) + '" alt=""></button>';
    return '<button class="bg-sw' + on + '" data-bg="' + bg.id + '" style="background:linear-gradient(160deg,' + bg.g[0] + ',' + bg.g[1] + ')" aria-label="' + esc(bg.name) + '"></button>';
  };

  G.openShare = (b, c, v, v2, preset) => {
    preset = preset || {};
    let vs = preset.vs && preset.vs.length ? preset.vs.slice() : null;
    if (!vs) { vs = []; for (let i = v; i <= (v2 || v); i++) vs.push(i); }
    Object.assign(SH, { b, c, vs });
    ['bg', 'fmt', 'font', 'size', 'align', 'pos', 'color', 'wm'].forEach((key) => { if (preset[key] != null) SH[key] = preset[key]; });
    if (typeof SH.bg === 'number') SH.bg = OLD[SH.bg] || 'tinta';
    if (SH.fmt === 'feed' || SH.fmt === 'story' || SH.fmt === 'quadrado') {} else SH.fmt = 'feed';
    const el = $('#share');
    const contiguous = () => G.vsRuns(SH.vs).length === 1;
    const ctl = () => {
      let h = '<div class="sh-tabs seg small">' + [['fundo', 'Fundo'], ['texto', 'Texto'], ['formato', 'Formato']].map(([t, l]) => '<button data-tab3="' + t + '" class="' + (SH.tab === t ? 'on' : '') + '">' + l + '</button>').join('') + '</div><div class="sh-pane">';
      if (SH.tab === 'fundo') {
        h += '<h6>Cores</h6><div class="bg-row">' + GRADS.map(swatch).join('') + '</div>';
        h += '<h6>Cenas</h6><div class="bg-row">' + SCENES.map(swatch).join('') + '</div>';
        const ph = photos(); if (ph.length) h += '<h6>Fotos</h6><div class="bg-row">' + ph.map(swatch).join('') + '</div>';
      } else if (SH.tab === 'texto') {
        h += '<h6>Fonte</h6><div class="chips nowrap">' + IFONTS.map(([id, nm, fam]) => '<button class="chip' + (SH.font === id ? ' on' : '') + '" data-ifont="' + id + '" style="font-family:' + fam + '">' + nm + '</button>').join('') + '</div>';
        h += '<h6>Tamanho <span class="muted">' + (SH.size ? SH.size : 'automático') + '</span></h6><div class="row gap center"><button class="btn ghost sm" data-size="-">A−</button><input type="range" min="40" max="120" step="2" value="' + (SH.size || 86) + '" id="sh-size" class="grow"><button class="btn ghost sm" data-size="+">A+</button><button class="chip' + (!SH.size ? ' on' : '') + '" data-size="0">Auto</button></div>';
        h += '<div class="row gap wrap"><div><h6>Alinhamento</h6><div class="seg small"><button data-align="center" class="' + (SH.align !== 'left' ? 'on' : '') + '">Centro</button><button data-align="left" class="' + (SH.align === 'left' ? 'on' : '') + '">Esquerda</button></div></div>';
        h += '<div><h6>Posição</h6><div class="seg small">' + [['auto', 'Auto'], ['top', 'Topo'], ['center', 'Meio'], ['bottom', 'Base']].map(([p, l]) => '<button data-pos="' + p + '" class="' + ((SH.pos || 'auto') === p ? 'on' : '') + '">' + l + '</button>').join('') + '</div></div></div>';
        h += '<h6>Cor do texto</h6><div class="chips nowrap">' + COLORS.map(([cval, nm]) => '<button class="chip col' + (SH.color === cval ? ' on' : '') + '" data-color="' + cval + '">' + (cval === 'auto' ? '' : '<i style="background:' + cval + '"></i>') + nm + '</button>').join('') + '</div>';
        h += '<label class="switch-row tight"><span><b>Marca d\'água γραφή</b><span class="muted small">Grande e translúcida, no canto</span></span><input type="checkbox" id="sh-wm"' + (SH.wm !== false ? ' checked' : '') + '></label>';
      } else {
        h += '<h6>Formato</h6><div class="seg small">' + Object.entries(FMTS).map(([f, x]) => '<button data-fmt="' + f + '" class="' + (SH.fmt === f ? 'on' : '') + '">' + x[2] + '</button>').join('') + '</div>';
        h += '<h6>Versículos</h6>';
        if (contiguous()) {
          const n = G.chapterLen(G.settings.tr, b, c); const first = SH.vs[0], last = SH.vs[SH.vs.length - 1];
          h += '<div class="row center gap"><button class="btn ghost sm" data-less' + (SH.vs.length < 2 ? ' disabled' : '') + '>− versículo</button><span class="muted small">' + esc(G.refList(b, c, SH.vs, true)) + '</span><button class="btn ghost sm" data-more' + (SH.vs.length >= 6 || last >= n ? ' disabled' : '') + '>+ versículo</button></div>';
          if (first > 1) h += '<p class="muted small center">Toque e segure no texto para escolher versículos fora de sequência.</p>';
        } else h += '<p class="muted small">' + esc(G.refList(b, c, SH.vs)) + '</p>';
      }
      h += '</div>';
      return h;
    };
    const draw = (onlyCanvas) => {
      if (!onlyCanvas) {
        let h = '<div class="share-top"><button class="icon-btn" data-close aria-label="Fechar">✕</button><b>Imagem do versículo</b><span></span></div>';
        h += '<div class="share-prev ' + SH.fmt + '"><canvas id="sh-canvas"></canvas></div>';
        h += '<div class="share-ctl">' + ctl();
        h += '<div class="row gap sh-go"><button class="btn grow" data-send>Compartilhar</button><button class="btn ghost" data-friendimg>' + G.ico('send', 'sm') + ' Amigo</button><button class="btn ghost" data-save>Baixar</button></div></div>';
        el.innerHTML = h;
      }
      G.renderShare($('#sh-canvas'), SH);
    };
    draw();
    const rerender = G.debounce(() => draw(true), 60);
    el.oninput = (e) => {
      if (e.target.id === 'sh-size') { SH.size = +e.target.value; const lab = $('h6 .muted', el); if (lab) lab.textContent = SH.size; $$('[data-size="0"]', el).forEach((x) => x.classList.remove('on')); rerender(); }
      else if (e.target.id === 'sh-wm') { SH.wm = e.target.checked; rerender(); }
    };
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.tab3) { SH.tab = t.dataset.tab3; const p = $('.share-ctl', el); p.innerHTML = ctl() + $('.sh-go', el).outerHTML; return; }
      if (t.dataset.fmt) { SH.fmt = t.dataset.fmt; return draw(); }
      if (t.dataset.bg) { SH.bg = t.dataset.bg; $$('.bg-sw', el).forEach((x) => x.classList.toggle('on', x.dataset.bg === SH.bg)); return draw(true); }
      if (t.dataset.ifont) SH.font = t.dataset.ifont;
      else if (t.dataset.size) { SH.size = t.dataset.size === '0' ? 0 : Math.max(40, Math.min(120, (SH.size || 86) + (t.dataset.size === '+' ? 6 : -6))); }
      else if (t.dataset.align) SH.align = t.dataset.align;
      else if (t.dataset.pos) SH.pos = t.dataset.pos;
      else if (t.dataset.color) SH.color = t.dataset.color;
      else if (t.hasAttribute('data-more')) SH.vs.push(SH.vs[SH.vs.length - 1] + 1);
      else if (t.hasAttribute('data-less')) SH.vs.pop();
      else if (t.hasAttribute('data-friendimg')) { G.sendToFriend && G.sendToFriend({ b: SH.b, c: SH.c, vs: SH.vs.slice(), img: imgParams() }); return; }
      else if (t.hasAttribute('data-send') || t.hasAttribute('data-save')) { await exportImg(t.hasAttribute('data-send')); return; }
      else return;
      const p = $('.share-ctl', el); p.innerHTML = ctl() + $('.sh-go', el).outerHTML; draw(true);
    };
    el.classList.add('open'); document.body.classList.add('locked');
    G.pushLayer(() => { el.classList.remove('open'); if (!$$('.sheet.open').length) document.body.classList.remove('locked'); });
  };
  const imgParams = () => ({ bg: SH.bg, fmt: SH.fmt, font: SH.font, size: SH.size, align: SH.align, pos: SH.pos, color: SH.color, wm: SH.wm, tr: G.settings.tr });
  G.shareImgParams = imgParams;

  const exportImg = async (share) => {
    const cv = $('#sh-canvas'); const first = SH.vs[0], last = SH.vs[SH.vs.length - 1];
    const name = 'biblia-graphe-' + G.BOOKS[SH.b].id + '-' + SH.c + '-' + first + (last !== first ? '-' + last : '') + '.png';
    const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
    const file = new File([blob], name, { type: 'image/png' });
    const txt = G.refList(SH.b, SH.c, SH.vs) + ' — leia na Bíblia Graphé: ' + G.verseURL(SH.b, SH.c, first);
    const U = G.user; U.stats.shares = (U.stats.shares || 0) + 1;
    const rec = Object.assign({ b: SH.b, c: SH.c, v: first, v2: last !== first ? last : 0, vs: SH.vs.slice(), ts: Date.now() }, imgParams());
    U.imgs = [rec].concat((U.imgs || []).filter((x) => !(x.b === rec.b && x.c === rec.c && x.v === rec.v && x.v2 === rec.v2))).slice(0, 60);
    G.logEvent('share', { k: SH.b + '.' + SH.c + '.' + first }); G.saveUser();
    if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: txt }); } catch (err) {}
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); G.toast('Imagem salva');
    }
  };
})();
