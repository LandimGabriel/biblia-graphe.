/* Bíblia Graphé — tutorial guiado da primeira abertura (1.5)
   Destaca um elemento por vez e espera a pessoa tocar nele; quem quiser pode pular. */
'use strict';
(function () {
  const { $, esc } = G;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const find = async (sel, ms = 2500) => {
    const t0 = Date.now();
    for (;;) {
      const el = typeof sel === 'function' ? sel() : $(sel);
      if (el && el.getClientRects().length) return el;
      if (Date.now() - t0 > ms) return null;
      await wait(120);
    }
  };
  const closeAll = () => { while (G.layers && G.layers.length) G.popLayer(); };
  const center = (el) => { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); } };

  /* versículo usado no passeio: Gênesis 1.26 (estudo, hebraico e interpretações) */
  const B = 0, C = 1, V = 26;
  const ios = () => G.cloud && G.cloud.isIOS() && !G.cloud.isStandalone();
  const STEPS = [
    { card: true, title: 'Bem-vindo à Bíblia Graphé', text: 'Quer um passeio rápido pelo app? Leva menos de um minuto e você pode parar quando quiser.', start: true },
    { target: '#tabs [data-tab="ler"]', title: 'Abrir a Bíblia', text: 'Toque em <b>Bíblia</b> para abrir o texto.', tap: true },
    { target: '#tb-book', title: 'Escolher o livro', text: 'Toque aqui para escolher o livro e o capítulo.', tap: true },
    {
      before: async () => { const at = await find('#picker [data-m="AT"]'); if (at && !at.classList.contains('on')) at.click(); await wait(150); },
      target: '#picker [data-b="0"]', title: 'Gênesis', text: 'Vamos começar pelo começo: toque em <b>Gênesis</b>.', tap: true,
    },
    { target: '#picker [data-c="1"]', title: 'O capítulo', text: 'Agora toque no capítulo <b>1</b>. O ponto dourado mostra os capítulos com estudo.', tap: true },
    { target: '#picker [data-v="' + V + '"]', title: 'Ir a um versículo', text: 'Dá para ir direto a um versículo. Toque no <b>' + V + '</b>.', tap: true },
    {
      before: async () => { const v = await find('#v' + V); if (v) { center(v); await wait(450); } },
      target: '#v' + V, title: 'Abrir o estudo', text: 'O ponto dourado ao lado do versículo indica que há estudo. Toque no versículo.', tap: true,
    },
    {
      before: async () => { const n = await find('#vsheet article.note h3', 3000); if (n) { center(n); await wait(450); } },
      target: '#vsheet article.note h3', title: 'O estudo', text: 'Aqui fica o estudo da passagem: explicação, contexto histórico e ligação com o resto da Bíblia.',
    },
    {
      before: async () => { const w = await find('#vsheet .words .word'); if (w) { center(w); await wait(450); } },
      target: '#vsheet .words .word', title: 'No original', text: 'A palavra no <b>hebraico</b> (ou no grego, no Novo Testamento), com a pronúncia e o sentido.', optional: true,
    },
    {
      before: async () => { const x = await find('#vsheet .vs-sec.trad, #vsheet .views', 800); if (x) { center(x); await wait(450); } },
      target: () => $('#vsheet .vs-sec.trad') || $('#vsheet .views'), title: 'Visões das igrejas', text: 'Como as diferentes igrejas e tradições entendem o texto. Toque em cada uma para ler.', optional: true,
    },
    {
      before: async () => { const s = await find('#vsheet [data-share-note]', 800); if (s) { center(s); await wait(450); } },
      target: '#vsheet [data-share-note]', title: 'Compartilhar', text: 'Mande o estudo para quem você quiser, com o link para ler no app.', optional: true,
    },
    {
      before: async () => { closeAll(); await wait(450); },
      target: '#tb-aa', title: 'Tamanho, fonte e tema', text: 'Toque em <b>Aa</b> para ajustar a leitura.', tap: true,
    },
    {
      before: async () => { await find('#qsheet #q-size'); await wait(300); },
      target: '#qsheet .sheet-body', title: 'Do seu jeito', text: 'Arraste para mudar o tamanho da letra e escolha o tema (claro, escuro, preto e branco) e a fonte.', place: 'top',
    },
    {
      before: async () => { closeAll(); await wait(400); const v = await find('#v' + (V + 1)); if (v) { center(v); await wait(450); } },
      target: '#v' + (V + 1), title: 'Grifar e selecionar', text: 'Toque e <b>segure</b> um versículo para selecionar vários e grifar, copiar, anotar ou compartilhar.',
    },
    {
      skip: () => !(G.pushCanAsk && G.pushCanAsk()) && !ios(),
      card: true, title: 'Versículo do dia', notif: true,
      text: () => (ios() ? 'No iPhone, instale o app para receber o versículo do dia: toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>. Depois abra pelo ícone e ative em Você › Notificações.' : 'Ative as notificações e receba um versículo toda manhã.'),
    },
    { target: '#tabs [data-tab="eu"]', title: 'Amigos', text: 'Em <b>Você</b> ficam seus amigos: adicione pelo @usuário, pelo QR Code ou pela agenda, e mande versículos e estudos.' },
    { card: true, title: 'Pronto!', text: 'Você já está em Gênesis 1. Boa leitura e bons estudos.', end: true },
  ];

  let ui = null, idx = -1, raf = 0, curTarget = null, tapWatch = null, busy = false;
  const total = STEPS.length - 2;

  const build = () => {
    ui = document.createElement('div'); ui.id = 'tour'; ui.className = 'tour';
    ui.innerHTML = '<div class="tour-hole"></div><div class="tour-blk" data-b="t"></div><div class="tour-blk" data-b="b"></div><div class="tour-blk" data-b="l"></div><div class="tour-blk" data-b="r"></div><div class="tour-bubble" role="dialog" aria-live="polite"></div>';
    document.body.appendChild(ui);
    ui.addEventListener('click', onUIClick);
  };
  const finish = (completed) => {
    G.settings.tourDone = 1; G.saveSettings();
    cancelAnimationFrame(raf); if (tapWatch) document.removeEventListener('click', tapWatch, true);
    if (ui) ui.remove(); ui = null; idx = -1; curTarget = null; G._touring = false;
    if (!completed) { closeAll(); G.afterTour && G.afterTour(); }
  };
  const place = () => {
    if (!ui) return;
    const hole = ui.querySelector('.tour-hole'); const bub = ui.querySelector('.tour-bubble');
    const W = innerWidth, H = innerHeight; const P = 6;
    let r = null;
    if (curTarget && curTarget.isConnected) { const b = curTarget.getBoundingClientRect(); r = { x: Math.max(4, b.left - P), y: Math.max(4, b.top - P), w: Math.min(W - 8, b.width + P * 2), h: Math.min(H - 8, b.height + P * 2) }; }
    const blk = (k, x, y, w, h) => { const e = ui.querySelector('[data-b="' + k + '"]'); e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + Math.max(0, w) + 'px;height:' + Math.max(0, h) + 'px'; };
    if (r) {
      hole.style.cssText = 'display:block;left:' + r.x + 'px;top:' + r.y + 'px;width:' + r.w + 'px;height:' + r.h + 'px';
      blk('t', 0, 0, W, r.y); blk('b', 0, r.y + r.h, W, H - r.y - r.h); blk('l', 0, r.y, r.x, r.h); blk('r', r.x + r.w, r.y, W - r.x - r.w, r.h);
      const st = STEPS[idx] || {};
      /* passos sem toque: o destaque também não recebe toques */
      ui.classList.toggle('no-tap', !st.tap);
      const bh = bub.offsetHeight; const below = H - (r.y + r.h); const above = r.y;
      let top = st.place === 'top' || (below < bh + 24 && above > below) ? r.y - bh - 14 : r.y + r.h + 14;
      top = Math.max(12, Math.min(H - bh - 12, top));
      bub.style.top = top + 'px'; bub.classList.remove('mid');
    } else {
      hole.style.display = 'none'; blk('t', 0, 0, W, H); blk('b', 0, 0, 0, 0); blk('l', 0, 0, 0, 0); blk('r', 0, 0, 0, 0);
      bub.style.top = ''; bub.classList.add('mid'); ui.classList.add('no-tap');
    }
    raf = requestAnimationFrame(place);
  };
  const render = (st) => {
    const bub = ui.querySelector('.tour-bubble');
    const n = idx; const txt = typeof st.text === 'function' ? st.text() : st.text;
    let h = (st.card ? '' : '<div class="tour-n">' + n + ' de ' + total + '</div>') + '<b class="tour-t">' + esc(st.title) + '</b><p>' + txt + '</p><div class="tour-btns">';
    if (st.start) h += '<button class="btn ghost sm" data-tour="skip">Pular</button><button class="btn sm" data-tour="next">Seguir o tutorial</button>';
    else if (st.end) h += '<button class="btn sm" data-tour="end">Começar</button>';
    else if (st.notif) h += '<button class="btn ghost sm" data-tour="next">Agora não</button>' + (ios() ? '' : '<button class="btn sm" data-tour="push">Ativar</button>');
    else h += '<button class="link small" data-tour="skip">Pular tutorial</button>' + (st.tap ? '' : '<button class="btn sm" data-tour="next">Próximo</button>');
    bub.innerHTML = h + '</div>';
  };
  const go = async (to) => {
    if (busy) return; busy = true;
    if (tapWatch) { document.removeEventListener('click', tapWatch, true); tapWatch = null; }
    idx = to; const st = STEPS[idx];
    if (!st) { busy = false; return finish(true); }
    if (st.skip && st.skip()) { busy = false; return go(idx + 1); }
    curTarget = null; ui.classList.add('moving');
    try { if (st.before) await st.before(); } catch (e) {}
    if (!ui) { busy = false; return; }
    if (st.target) {
      curTarget = await find(st.target);
      if (!curTarget) { busy = false; return go(idx + 1); } /* se algo não existir, segue em frente */
    }
    render(st); ui.classList.remove('moving');
    if (st.tap && curTarget) {
      const tgt = curTarget;
      tapWatch = (e) => {
        if (!tgt.contains(e.target)) return;
        document.removeEventListener('click', tapWatch, true); tapWatch = null;
        curTarget = null; ui.classList.add('moving');
        setTimeout(() => go(idx + 1), 550);
      };
      document.addEventListener('click', tapWatch, true);
    }
    busy = false;
  };
  const onUIClick = async (e) => {
    const b = e.target.closest('[data-tour]'); if (!b) { e.stopPropagation(); return; }
    e.stopPropagation();
    const a = b.dataset.tour;
    if (a === 'skip') return finish(false);
    if (a === 'end') { closeAll(); return finish(true); }
    if (a === 'push') { b.disabled = true; b.textContent = 'Ativando…'; await G.quickPush(); return go(idx + 1); }
    if (a === 'next') return go(idx + 1);
  };

  G.startTour = () => {
    if (ui) return;
    closeAll(); G._touring = true; build(); place();
    go(0);
  };
})();
