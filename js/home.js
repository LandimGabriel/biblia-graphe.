/* Bíblia Graphé — Início, sequência de dias, medalhas, atividade e aba Você */
'use strict';
(function () {
  const { $, $$, esc } = G;
  const U = G.user;
  U.days = U.days || []; U.stats = U.stats || {}; U.medals = U.medals || {}; U.log = U.log || []; U.read = U.read || {}; U.seenNotes = U.seenNotes || {}; U.imgs = U.imgs || []; U.plansDone = U.plansDone || 0;

  /* ================= sequência de dias ================= */
  const dayNum = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86400000); };
  const isoOf = (n) => { const d = new Date(n * 86400000); return d.toISOString().slice(0, 10); };
  G.touchDay = () => {
    const t = G.todayISO();
    if (!U.days.includes(t)) { U.days.push(t); U.days.sort(); if (U.days.length > 800) U.days = U.days.slice(-800); G.saveUser(); }
    G.checkMedals();
  };
  G.stats = () => {
    const set = new Set(U.days); const today = dayNum(G.todayISO());
    let streak = 0; for (let n = today; set.has(isoOf(n)); n--) streak++;
    let best = 0, run = 0, prev = null;
    U.days.forEach((d) => { const n = dayNum(d); run = prev !== null && n === prev + 1 ? run + 1 : 1; prev = n; if (run > best) best = run; });
    best = Math.max(best, U.stats.bestStreak || 0); if (best > (U.stats.bestStreak || 0)) { U.stats.bestStreak = best; }
    const y = G.todayISO().slice(0, 4);
    return { streak, best, daysYear: U.days.filter((d) => d.startsWith(y)).length, total: U.days.length };
  };

  /* ================= registro de atividade ================= */
  G.logEvent = (t, data) => {
    U.log.unshift(Object.assign({ t, ts: Date.now() }, data || {}));
    if (U.log.length > 300) U.log.length = 300;
    G.saveUser(); G.checkMedals();
  };

  /* ================= medalhas ================= */
  const ICONS = {
    book: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V19.5',
    flame: 'M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.8 1.6-3.7.2 1.4.9 2.2 1.9 2.4C11 8 11 5.5 12 3z',
    pen: 'M4 20l4-1 10-10-3-3L5 16l-1 4zM14 7l3 3',
    note: 'M6 3.5h9l3 3v14H6zM9 11h6M9 14.5h6M9 18h4',
    share: 'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6',
    study: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c3 2 7 2 10 0v-4.5',
    check: 'M4 12.5l5 5L20 6.5',
    people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2 .7 3 2.8 3 6',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  };
  const TIERS = { 1: ['#C9A15C', '#8C6A33'], 2: ['#9FB1C4', '#5E7389'], 3: ['#E0B65C', '#A47A26'], 4: ['#8A4F7D', '#5A2F52'] };
  G.MEDALS = [
    { id: 'primeiro', name: 'Primeiro passo', d: 'Abriu a Bíblia Graphé', icon: 'book', tier: 1, ok: (s) => s.total >= 1 },
    { id: 'seq3', name: 'Três dias seguidos', d: '3 dias seguidos na Palavra', icon: 'flame', tier: 1, ok: (s) => s.best >= 3 },
    { id: 'seq7', name: 'Uma semana', d: '7 dias seguidos', icon: 'flame', tier: 2, ok: (s) => s.best >= 7 },
    { id: 'seq30', name: 'Um mês fiel', d: '30 dias seguidos', icon: 'flame', tier: 3, ok: (s) => s.best >= 30 },
    { id: 'seq100', name: 'Cem dias', d: '100 dias seguidos', icon: 'flame', tier: 4, ok: (s) => s.best >= 100 },
    { id: 'grifo', name: 'Marca-texto', d: 'Primeiro versículo grifado', icon: 'pen', tier: 1, ok: (s) => s.hl >= 1 },
    { id: 'grifo50', name: 'Página colorida', d: '50 versículos grifados', icon: 'pen', tier: 3, ok: (s) => s.hl >= 50 },
    { id: 'nota', name: 'Primeira anotação', d: 'Escreveu sua primeira anotação', icon: 'note', tier: 1, ok: (s) => s.notes >= 1 },
    { id: 'nota20', name: 'Caderno de estudo', d: '20 anotações pessoais', icon: 'note', tier: 3, ok: (s) => s.notes >= 20 },
    { id: 'share', name: 'Semeador', d: 'Compartilhou um versículo', icon: 'share', tier: 1, ok: (s) => s.shares >= 1 },
    { id: 'share10', name: 'Boa semente', d: '10 versículos compartilhados', icon: 'share', tier: 2, ok: (s) => s.shares >= 10 },
    { id: 'estudo10', name: 'Bereano', d: '10 notas de estudo lidas (At 17.11)', icon: 'study', tier: 2, ok: (s) => s.studies >= 10 },
    { id: 'estudo50', name: 'Estudioso', d: '50 notas de estudo lidas', icon: 'study', tier: 3, ok: (s) => s.studies >= 50 },
    { id: 'cap50', name: 'Leitor', d: '50 capítulos lidos', icon: 'book', tier: 2, ok: (s) => s.chapters >= 50 },
    { id: 'cap300', name: 'Leitor assíduo', d: '300 capítulos lidos', icon: 'book', tier: 3, ok: (s) => s.chapters >= 300 },
    { id: 'plano', name: 'Plano concluído', d: 'Terminou um plano de leitura', icon: 'check', tier: 3, ok: (s) => s.plans >= 1 },
    { id: 'amigo', name: 'Em comunhão', d: 'Fez o primeiro amigo na Graphé', icon: 'people', tier: 2, ok: (s) => s.friends >= 1 },
    { id: 'encorajar', name: 'Encorajador', d: 'Encorajou um amigo (Hb 10.24)', icon: 'heart', tier: 2, ok: (s) => s.enc >= 1 },
  ];
  G.medalSVG = (m, locked, size = 56) => {
    const [a, b] = locked ? ['#C9C5BD', '#9B968D'] : TIERS[m.tier]; const id = 'mg' + m.id + (locked ? 'l' : '');
    return '<svg class="medal' + (locked ? ' locked' : '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 56 56" aria-label="' + esc(m.name) + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' +
      '<circle cx="28" cy="28" r="27" fill="url(#' + id + ')"/><circle cx="28" cy="28" r="21.5" fill="' + (locked ? '#EDEBE6' : '#1C2940') + '"/><circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>' +
      '<g transform="translate(16 16)"><path d="' + ICONS[m.icon] + '" fill="none" stroke="' + (locked ? '#A8A399' : a) + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
  };
  const medalStats = () => {
    const s = G.stats();
    return Object.assign(s, { hl: Object.keys(U.hl).length, notes: Object.keys(U.notes).length, shares: U.stats.shares || 0, studies: Object.keys(U.seenNotes).length, chapters: Object.keys(U.read).length, plans: U.plansDone || 0, friends: (G.cloud && G.cloud.friends.length) || 0, enc: U.stats.enc || 0 });
  };
  G.checkMedals = () => {
    const s = medalStats(); let fresh = null;
    G.MEDALS.forEach((m) => { if (!U.medals[m.id] && m.ok(s)) { U.medals[m.id] = Date.now(); fresh = m; U.log.unshift({ t: 'medal', id: m.id, ts: Date.now() }); } });
    if (fresh) { G.saveUser(); if (G._booted) setTimeout(() => G.toast('Nova medalha: ' + fresh.name, 3000), 400); }
  };

  /* ================= capítulos lidos e notas vistas ================= */
  const prevOpen = G.openVerse;
  G.openVerse = (b, c, v) => {
    prevOpen(b, c, v);
    const ns = G.notesFor(b, c, v); let changed = false;
    ns.forEach((n) => { if (!U.seenNotes[n._id]) { U.seenNotes[n._id] = Date.now(); changed = true; } });
    if (changed) { G.saveUser(); G.checkMedals(); }
  };

  /* ================= plano: resumo ================= */
  G.planSummary = () => {
    const up = U.plan; if (!up) return null; const plan = window.PLANS.find((p) => p.id === up.id); if (!plan) return null;
    const days = G.planDays(plan); const done = Object.keys(up.done || {}).length;
    let next = 0; for (let i = 0; i < days.length; i++) if (!(up.done || {})[i]) { next = i; break; }
    return { id: plan.id, name: plan.name, start: up.start, total: days.length, done, next, label: G.dayLabel(days[next]), pct: Math.round((done / days.length) * 100) };
  };

  /* ================= versículo do dia ================= */
  G.votd = (iso) => {
    const list = window.VOTD || ['Jo 3.16']; const ref = list[dayNum(iso || G.todayISO()) % list.length];
    return G.parseRefs(ref)[0];
  };
  const rangeText = (r, tr) => { const out = []; for (let v = r.v; v <= (r.v2 || r.v); v++) { const t = G.verseText(tr || G.settings.tr, r.b, r.c, v); if (t) out.push(t); } return out.join(' '); };
  G.rangeText = rangeText;

  /* ================= Início ================= */
  const greet = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite'; };
  const dateLine = () => { try { const t = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); } catch (e) { return G.todayISO(); } };
  const firstName = () => { const n = (G.cloud && G.cloud.profile && G.cloud.profile.name) || U.name || ''; return n.split(' ')[0]; };
  const ENC = { orando: 'está orando por você', firme: 'mandou: continue firme!', parabens: 'te deu parabéns pela sequência' };

  /* foto de perfil */
  G.myAvatar = () => (G.cloud && G.cloud.profile && G.cloud.profile.avatar) || U.avatar || '';
  G.avatarHTML = (name, src, cls) => '<span class="avatar' + (cls ? ' ' + cls : '') + '">' + (src ? '<img src="' + esc(src) + '" alt="">' : esc((name || '?').charAt(0).toUpperCase())) + '</span>';
  G.pickPhoto = () => {
    let inp = document.getElementById('photo-in');
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'photo-in'; inp.hidden = true; document.body.appendChild(inp); }
    inp.value = '';
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const img = new Image(); const url = URL.createObjectURL(f);
      img.onload = async () => {
        const S = 160; const cv = document.createElement('canvas'); cv.width = S; cv.height = S; const ctx = cv.getContext('2d');
        const m = Math.min(img.width, img.height); ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
        URL.revokeObjectURL(url); const data = cv.toDataURL('image/jpeg', 0.82);
        U.avatar = data; if (!G.userUid) U.avatarV = 1; G.saveUser();
        try { if (G.cloud && G.cloud.user) await G.cloud.setAvatar(data); G.toast('Foto atualizada'); } catch (e) { G.toast('Foto salva neste aparelho. Não foi possível enviar agora.', 3000); }
        G.refreshViews();
      };
      img.onerror = () => { URL.revokeObjectURL(url); G.toast('Não foi possível abrir essa imagem.'); };
      img.src = url;
    };
    inp.click();
  };

  G.renderHome = () => {
    const el = $('#view-inicio'); const s = G.stats(); const nm = firstName();
    let h = '<header class="home-head"><div><h1>' + greet() + (nm ? ', ' + esc(nm) : '') + '</h1><p class="muted">' + esc(dateLine()) + '</p></div>';
    h += '<button class="avatar-btn" data-go-tab="eu" aria-label="Você">' + G.avatarHTML(nm || 'G', G.myAvatar()) + '</button></header>';
    /* convite para ativar as notificações: some de vez quando a pessoa ativa */
    if (G.pushCanAsk()) h += '<section class="card notif-card"><span class="notif-ico">' + G.ico('bell') + '</span><div class="grow"><b>Receba o versículo do dia</b><p class="muted small">Ative as notificações e receba um versículo toda manhã.</p></div><button class="btn sm" data-push-on>Ativar</button></section>';
    /* mensagens e pedidos de amizade novos */
    if (G.cloud && G.cloud.user && G.inboxSummary) { const ib = G.inboxSummary(); if (ib) h += ib; }
    /* versículo do dia */
    const r = G.votd(); const vt = r ? rangeText(r) : '';
    h += '<section class="votd"><div class="eyebrow">Versículo do dia</div>';
    h += vt ? '<blockquote>' + esc(vt) + '</blockquote>' : '<blockquote class="muted">Baixe o texto da Bíblia para ver o versículo do dia.</blockquote>';
    if (r) h += '<div class="votd-ref">' + esc(G.refLong(r.b, r.c, r.v, r.v2)) + ' · ' + G.TR[G.settings.tr].short + '</div>';
    if (r) h += '<div class="votd-actions"><button class="vbtn" data-votd="img">' + G.ico('image', 'sm') + 'Imagem</button><button class="vbtn" data-votd="send">' + G.ico('share', 'sm') + 'Enviar</button><button class="vbtn" data-votd="read">' + G.ico('book', 'sm') + 'Ler</button></div>';
    h += '</section>';
    /* sequência */
    h += '<div class="stat-row"><section class="stat"><div class="eyebrow">Sequência</div><div class="stat-n">' + s.streak + '<span class="flame">' + '<svg viewBox="0 0 24 24" width="24" height="24"><path d="' + ICONS.flame + '" fill="currentColor"/></svg></span></div><p class="muted small">' + (s.streak === 1 ? 'dia seguido' : 'dias seguidos') + ' · recorde ' + s.best + '</p></section>';
    h += '<section class="stat"><div class="eyebrow">Neste ano</div><div class="stat-n">' + s.daysYear + '</div><p class="muted small">' + (s.daysYear === 1 ? 'dia na Palavra' : 'dias na Palavra') + '</p></section></div>';
    /* continuar */
    const B = G.BOOKS[G.pos.b];
    h += '<section class="card row-card" data-go-tab="ler"><div><div class="eyebrow">Continuar lendo</div><b class="serif">' + esc(B.name + ' ' + G.pos.c) + '</b><p class="muted small">' + esc(G.eraFor(G.pos.b, G.pos.c) || B.cat) + '</p></div><span class="chev">›</span></section>';
    /* plano */
    const ps = G.planSummary();
    if (ps) h += '<section class="card" data-plan-read><div class="eyebrow">Plano · ' + esc(ps.name) + '</div><b class="serif">Dia ' + (ps.next + 1) + ': ' + esc(ps.label) + '</b><div class="progress"><i style="width:' + ps.pct + '%"></i></div><p class="muted small">' + ps.done + ' de ' + ps.total + ' dias · ' + ps.pct + '%' + (ps.behind ? ' · <span class="warn">' + ps.behind + (ps.behind === 1 ? ' dia atrasado' : ' dias atrasados') + '</span>' : '') + '</p><div class="row gap"><span class="btn sm">' + (ps.behind ? 'Continuar' : 'Ler o dia') + '</span><span class="btn ghost sm" data-go-tab="planos">Ver plano</span></div></section>';
    else h += '<section class="card row-card" data-go-tab="planos"><div><div class="eyebrow">Planos de leitura</div><b class="serif">Comece um plano</b><p class="muted small">Cronológico, Bíblia em 1 ano, Evangelhos em 30 dias…</p></div><span class="chev">›</span></section>';
    /* estudo do dia */
    const all = []; Object.keys(G.NOTES).forEach((k) => (G.NOTES[k] || []).forEach((n) => all.push(n)));
    if (all.length) {
      const n = all[dayNum(G.todayISO()) % all.length];
      h += '<section class="card row-card" data-study="' + n._b + '.' + n._c + '.' + n._v1 + '"><div><div class="eyebrow">Estudo do dia · ' + esc(G.refLabel(n._b, n._c, n._v1, n._v2)) + '</div><b class="serif">' + esc(n.t) + '</b><p class="muted small">' + esc((n.e || '').replace(/\*/g, '').slice(0, 110)) + '…</p></div><span class="chev">›</span></section>';
    }
    /* amigos */
    if (G.cloud && G.cloud.user) {
      const fr = G.cloud.friends;
      h += '<section class="card"><div class="row between"><div class="eyebrow">Amigos</div><button class="link" data-friends>' + (fr.length ? 'Ver todos' : 'Convidar') + '</button></div>';
      if (!fr.length) h += '<p class="small muted">Convide amigos para acompanhar a sequência e o plano uns dos outros.</p>';
      fr.slice(0, 4).forEach((f) => { const un = (G.cloud.unread || {})[f.id] || 0; h += '<button class="friend-mini" data-chat="' + f.id + '">' + G.avatarHTML(f.name, f.avatar, 'sm') + '<b>' + esc(f.name || 'Amigo') + '</b><span class="muted small">' + (un ? '<i class="badge">' + un + '</i>' : (f.streak || 0) + ' dias') + '</span></button>'; });
      h += '</section>';
    } else if (G.cloud && G.cloud.available()) {
      h += '<section class="card row-card" data-account><div><div class="eyebrow">Estude com amigos</div><b class="serif">Entre ou crie sua conta</b><p class="muted small">Seus grifos ficam no aparelho; a conta liga você aos amigos.</p></div><span class="chev">›</span></section>';
    }
    /* notificações */
    /* medalhas */
    const got = G.MEDALS.filter((m) => U.medals[m.id]);
    h += '<section class="card" data-go-tab="eu"><div class="row between"><div class="eyebrow">Medalhas</div><span class="muted small">' + got.length + ' de ' + G.MEDALS.length + ' ›</span></div><div class="medal-row">' + (got.length ? got.slice(-6).reverse().map((m) => G.medalSVG(m, false, 46)).join('') : '<p class="small muted">Leia, grife e compartilhe para ganhar medalhas.</p>') + '</div></section>';
    el.innerHTML = h;
  };

  document.addEventListener('DOMContentLoaded', () => {
    $('#view-inicio').addEventListener('click', async (e) => {
      const t = e.target.closest('[data-go-tab],[data-votd],[data-plan-read],[data-study],[data-chat],[data-friends],[data-account],[data-push-on],[data-push-no]'); if (!t) return;
      if (t.dataset.chat) return G.openChat(t.dataset.chat);
      if (t.dataset.goTab) { G.showTab(t.dataset.goTab); if (t.dataset.goTab === 'ler') G.renderChapter({ keepScroll: true }); }
      else if (t.dataset.votd) {
        const r = G.votd(); if (!r) return;
        if (t.dataset.votd === 'img') G.openShare(r.b, r.c, r.v, r.v2); else if (t.dataset.votd === 'send') G.shareText(r.b, r.c, r.v, r.v2); else G.go(r.b, r.c, r.v);
      } else if (t.hasAttribute('data-plan-read')) { const ps = G.planSummary(); const plan = window.PLANS.find((p) => p.id === ps.id); const d = G.planDays(plan)[ps.next]; const ck = G.user.plan.chk || {}; const f = d.find(([b, c]) => !ck[ps.next + ':' + b + '.' + c]) || d[0]; G._planDay = { i: ps.next, chs: d }; G.go(f[0], f[1]); }
      else if (t.dataset.study) { const [b, c, v] = t.dataset.study.split('.').map(Number); G.go(b, c, v, true); }
      else if (t.hasAttribute('data-friends')) G.openFriends();
      else if (t.hasAttribute('data-account')) G.openAccount();
      else if (t.hasAttribute('data-push-on')) G.quickPush(t);
    });
  });

  /* ================= conta (entrar / criar) ================= */
  G.openAccount = (mode) => {
    const el = $('#qsheet'); let m = mode || 'entrar'; let busy = false, err = '', info = '';
    const draw = () => {
      let h = '<div class="grab"></div><div class="sheet-head"><h3>' + (m === 'criar' ? 'Criar conta' : m === 'senha' ? 'Recuperar senha' : m === 'nova-senha' ? 'Nova senha' : 'Entrar') + '</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body"><form class="form" novalidate>';
      if (m === 'criar') h += '<label>Seu nome<input name="name" autocomplete="name" required maxlength="60" placeholder="Como seus amigos te conhecem"></label>';
      if (m !== 'nova-senha') h += '<label>E-mail<input name="email" type="email" autocomplete="email" required placeholder="voce@email.com"></label>';
      if (m !== 'senha') h += '<label>' + (m === 'nova-senha' ? 'Nova senha' : 'Senha') + '<input name="pass" type="password" autocomplete="' + (m === 'entrar' ? 'current-password' : 'new-password') + '" required minlength="6" placeholder="Pelo menos 6 caracteres"></label>';
      if (err) h += '<p class="err small">' + esc(err) + '</p>'; if (info) h += '<p class="ok small">' + esc(info) + '</p>';
      h += '<button class="btn big" type="submit"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Aguarde…' : m === 'criar' ? 'Criar conta' : m === 'senha' ? 'Enviar link' : m === 'nova-senha' ? 'Salvar senha' : 'Entrar') + '</button></form>';
      if (m === 'entrar') h += '<div class="form-links"><button class="link" data-m="criar">Criar uma conta</button><button class="link" data-m="senha">Esqueci a senha</button></div>';
      else if (m !== 'nova-senha') h += '<div class="form-links"><button class="link" data-m="entrar">Já tenho conta</button></div>';
      h += '<p class="muted small">Seus grifos e anotações continuam no aparelho. A conta serve para amigos e encorajamentos.</p></div>';
      el.innerHTML = h;
    };
    draw();
    el.onclick = (e) => { const t = e.target.closest('button'); if (!t) return; if (t.hasAttribute('data-close')) G.popLayer(); else if (t.dataset.m) { m = t.dataset.m; err = info = ''; draw(); } };
    el.onsubmit = async (e) => {
      e.preventDefault(); if (busy) return; const f = new FormData(e.target);
      const name = String(f.get('name') || '').trim(), email = String(f.get('email') || '').trim(), pass = String(f.get('pass') || '');
      if (m === 'criar' && !name) { err = 'Digite seu nome.'; return draw(); }
      busy = true; err = ''; draw();
      try {
        if (m === 'criar') { const r = await G.cloud.signUp(name, email, pass); if (r.confirm) { info = 'Enviamos um link para ' + email + '. Confirme e depois entre.'; m = 'entrar'; } else { G.popLayer(); G.toast('Bem-vindo à Graphé, ' + name.split(' ')[0] + '!'); } }
        else if (m === 'entrar') { await G.cloud.signIn(email, pass); G.popLayer(); G.toast('Você entrou na sua conta'); }
        else if (m === 'senha') { await G.cloud.resetPassword(email); info = 'Se houver conta com esse e-mail, enviamos um link para criar nova senha.'; }
        else if (m === 'nova-senha') { await G.cloud.updatePassword(pass); G.popLayer(); G.toast('Senha alterada'); }
      } catch (ex) { err = ex.message; }
      busy = false; if (el.classList.contains('open')) draw();
      G.refreshViews();
    };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };

  /* ================= amigos ================= */
  G.openFriends = async () => {
    const el = $('#isheet'); const c = G.cloud;
    if (!c.user) { G.openAccount(); return; }
    const draw = () => {
      let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Comunhão</div><h2>Amigos</h2></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
      h += '<div class="card soft"><b>Convide um amigo</b><p class="small">Envie seu link. Quando a pessoa entrar pela Graphé, vocês viram amigos.</p><div class="row gap"><button class="btn sm" data-invite>Enviar convite</button><span class="muted small">Seu código: <b class="code">' + esc((c.profile && c.profile.invite_code) || '…') + '</b></span></div>';
      h += '<form class="row gap top" data-code-form><input name="code" placeholder="Tenho um código" maxlength="12" autocapitalize="off" class="inp"><button class="btn sm ghost">Adicionar</button></form></div>';
      if (!c.friends.length) h += '<p class="muted pad center">Você ainda não tem amigos na Graphé.</p>';
      c.friends.forEach((f) => {
        const plan = f.plan_name ? esc(f.plan_name) + ' · ' + (f.plan_done || 0) + '/' + (f.plan_total || 0) : 'Sem plano no momento';
        h += '<article class="friend">' + G.avatarHTML(f.name, f.avatar) + '<div class="grow"><b>' + esc(f.name || 'Amigo') + '</b><p class="small muted">' + (f.streak || 0) + ' dias seguidos · recorde ' + (f.best_streak || 0) + '</p><p class="small muted">' + plan + '</p>';
        h += '<div class="enc-row"><button class="chip" data-enc="orando" data-to="' + f.id + '">Estou orando por você</button><button class="chip" data-enc="firme" data-to="' + f.id + '">Continue firme</button>' + ((f.streak || 0) >= 3 ? '<button class="chip" data-enc="parabens" data-to="' + f.id + '">Parabéns pela sequência</button>' : '') + '</div></div>';
        h += '<button class="icon-btn sm" data-unfriend="' + f.id + '" aria-label="Remover amigo">⋯</button></article>';
      });
      h += '</div>'; el.innerHTML = h;
    };
    draw();
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.hasAttribute('data-invite')) {
        const link = c.inviteLink(); const txt = 'Vamos estudar a Bíblia juntos na Bíblia Graphé? Entre pelo meu convite: ' + link;
        if (navigator.share) { try { await navigator.share({ title: 'Convite · Bíblia Graphé', text: txt }); } catch (er) {} } else { try { await navigator.clipboard.writeText(txt); G.toast('Convite copiado'); } catch (er) {} }
      } else if (t.dataset.enc) {
        try { await c.encourage(t.dataset.to, t.dataset.enc); t.disabled = true; t.textContent = 'Enviado ✓'; G.logEvent('enc', { to: c.friendName(t.dataset.to), kind: t.dataset.enc }); } catch (er) { G.toast(er.message); }
      } else if (t.dataset.unfriend) {
        if (await G.confirm('Remover ' + c.friendName(t.dataset.unfriend) + ' dos seus amigos?', 'Remover')) { await c.removeFriend(t.dataset.unfriend); draw(); }
      }
    };
    el.onsubmit = async (e) => {
      e.preventDefault(); const code = String(new FormData(e.target).get('code') || '').trim(); if (!code) return;
      try { const r = await c.acceptInvite(code); G.toast(r.ok ? 'Agora você e ' + (r.nome || 'seu amigo') + ' são amigos' : r.erro, 3000); if (r.ok) { G.checkMedals(); draw(); } } catch (er) { G.toast(er.message); }
    };
    if (!el.classList.contains('open')) G.openSheetEl(el);
    el.scrollTop = 0; c.refresh().then(() => { if (el.classList.contains('open')) draw(); }).catch(() => {});
  };

  /* ================= notificações ================= */
  G.openNotifSettings = (autoEnable) => {
    const el = $('#qsheet'); const c = G.cloud; const p = Object.assign({ hour: 7, verse: true, plan: true }, G.settings.push || {});
    let busy = false, err = '';
    const draw = () => {
      let h = '<div class="grab"></div><div class="sheet-head"><h3>Notificações</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
      h += '<label class="switch-row"><span><b>Versículo do dia</b><span class="muted small">Um versículo por dia, igual para todos os amigos</span></span><input type="checkbox" name="verse"' + (p.verse ? ' checked' : '') + '></label>';
      h += '<label class="switch-row"><span><b>Lembrete do plano</b><span class="muted small">O dia da sua leitura, quando houver plano ativo</span></span><input type="checkbox" name="plan"' + (p.plan ? ' checked' : '') + '></label>';
      h += '<label class="switch-row"><span><b>Mensagens dos amigos</b><span class="muted small">Aviso na hora de mensagens, versículos e pedidos de amizade</span></span><input type="checkbox" name="msgs"' + (p.msgs !== false ? ' checked' : '') + '></label>';
      h += '<label class="field">Horário<select name="hour" class="inp">'; for (let i = 5; i <= 22; i++) h += '<option value="' + i + '"' + (i === p.hour ? ' selected' : '') + '>' + i + 'h</option>'; h += '</select></label>';
      if (err) h += '<p class="err small">' + esc(err) + '</p>';
      h += c.pushOn() ? '<div class="row gap"><button class="btn" data-save>Salvar</button><button class="btn ghost" data-off>Desativar</button></div>' : '<button class="btn big" data-on' + (busy ? ' disabled' : '') + '>' + (busy ? 'Ativando…' : 'Ativar notificações') + '</button>';
      if (c.isIOS() && !c.isStandalone()) h += '<p class="muted small top">No iPhone (iOS 16.4 ou mais novo), as notificações só funcionam com o app instalado: Compartilhar → "Adicionar à Tela de Início".</p>';
      h += '</div>'; el.innerHTML = h;
    };
    const read = () => { const f = el; p.verse = $('[name=verse]', f).checked; p.plan = $('[name=plan]', f).checked; p.msgs = $('[name=msgs]', f).checked; p.hour = +$('[name=hour]', f).value; };
    draw();
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      read();
      if (t.hasAttribute('data-on') || t.hasAttribute('data-save')) {
        busy = true; err = ''; draw();
        try { await c.enablePush(p); G.popLayer(); G.toast('Notificações ativadas às ' + p.hour + 'h'); G.refreshViews(); }
        catch (ex) { err = ex.message; busy = false; draw(); }
      } else if (t.hasAttribute('data-off')) { await c.disablePush(); G.popLayer(); G.toast('Notificações desativadas'); G.refreshViews(); }
    };
    el.onsubmit = (e) => e.preventDefault();
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };

  /* ================= aba Você ================= */
  let tab = 'atividade', sub = null, filter = 'todos';
  const fmtAgo = (ts) => { const d = Math.floor((Date.now() - ts) / 86400000); if (d < 1) return 'hoje'; if (d === 1) return 'ontem'; if (d < 7) return d + ' dias'; if (d < 60) return Math.floor(d / 7) + ' sem'; return Math.floor(d / 30) + ' meses'; };
  const feedItem = (ev) => {
    const tr = G.settings.tr; let title = '', body = '', open = '', icon = 'book';
    if (ev.t === 'hl' || ev.t === 'fav' || ev.t === 'note') {
      const [b, c, v] = ev.k.split('.').map(Number); if (!G.BOOKS[b]) return '';
      icon = ev.t === 'hl' ? 'pen' : ev.t === 'fav' ? 'heart' : 'note';
      title = (ev.t === 'hl' ? 'Você grifou ' : ev.t === 'fav' ? 'Você favoritou ' : 'Você anotou em ') + '<b>' + esc(G.refLabel(b, c, v)) + '</b>';
      body = '<blockquote' + (ev.t === 'hl' && U.hl[ev.k] ? ' class="hlq hl-' + U.hl[ev.k] + '"' : '') + '>' + esc(ev.t === 'note' ? (U.notes[ev.k] || '') : G.verseText(tr, b, c, v)) + '</blockquote>';
      open = ev.k;
    } else if (ev.t === 'medal') { const m = G.MEDALS.find((x) => x.id === ev.id); if (!m) return ''; title = 'Você conquistou a medalha <b>' + esc(m.name) + '</b>'; body = '<div class="feed-medal">' + G.medalSVG(m, false, 64) + '<span class="muted small">' + esc(m.d) + '</span></div>'; icon = 'check'; }
    else if (ev.t === 'plan') { title = ev.x === 'fim' ? 'Você concluiu o plano <b>' + esc(ev.name) + '</b>' : 'Você leu o dia ' + (ev.day + 1) + ' de <b>' + esc(ev.name) + '</b>'; icon = 'check'; }
    else if (ev.t === 'share') { const [b, c, v] = ev.k.split('.').map(Number); title = 'Você compartilhou <b>' + esc(G.refLabel(b, c, v)) + '</b>'; icon = 'share'; open = ev.k; }
    else if (ev.t === 'enc') { title = 'Você encorajou <b>' + esc(ev.to) + '</b>'; icon = 'heart'; }
    else return '';
    return '<article class="feed"' + (open ? ' data-open="' + open + '"' : '') + '><div class="feed-head"><span class="feed-ico"><svg viewBox="0 0 24 24" width="18" height="18"><path d="' + ICONS[icon] + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><p>' + title + '</p><span class="muted small">' + fmtAgo(ev.ts) + '</span></div>' + body + '</article>';
  };

  G.renderMe = () => {
    const el = $('#view-eu'); const c = G.cloud; const s = medalStats();
    const name = (c.profile && c.profile.name) || U.name || 'Visitante';
    let h = '<header class="me-head"><div><h1>' + esc(name) + '</h1>';
    h += c.user ? '<p class="muted small">' + esc(c.user.email || '') + '</p>' : '<button class="link" data-account>Entrar ou criar conta ›</button>';
    h += '</div><button class="avatar-btn" data-photo aria-label="Trocar foto de perfil">' + G.avatarHTML(name, G.myAvatar(), 'lg') + '<i class="avatar-cam" aria-hidden="true">＋</i></button></header>';
    h += '<div class="tabs-line">' + [['atividade', 'Atividade'], ['salvos', 'Salvos'], ['perfil', 'Perfil']].map(([k, l]) => '<button class="' + (tab === k ? 'on' : '') + '" data-tab2="' + k + '">' + l + '</button>').join('') + '</div>';
    if (tab === 'atividade') {
      h += '<div class="stat-row"><section class="stat"><div class="eyebrow">Sequência</div><div class="stat-n">' + s.streak + '<span class="flame"><svg viewBox="0 0 24 24" width="24" height="24"><path d="' + ICONS.flame + '" fill="currentColor"/></svg></span></div><p class="muted small">Recorde: ' + s.best + '</p></section><section class="stat"><div class="eyebrow">Dias neste ano</div><div class="stat-n">' + s.daysYear + '</div><p class="muted small">' + s.chapters + (s.chapters === 1 ? ' capítulo lido' : ' capítulos lidos') + '</p></section></div>';
      if (c.user) h += '<section class="card"><div class="row between" data-friends><div><div class="eyebrow">Amigos</div><b class="serif">' + c.friends.length + (c.friends.length === 1 ? ' amigo' : ' amigos') + '</b><p class="muted small">' + (c.profile && c.profile.username ? '@' + esc(c.profile.username) + ' · ' : '') + 'conversas e versículos</p></div><span class="chev">›</span></div><button class="btn sm" data-friends style="margin-top:10px">' + G.ico('userPlus', 'sm') + ' Adicionar amigo</button></section>';
      else h += '<section class="card"><div class="eyebrow">Amigos</div><p class="small">Entre na sua conta para adicionar amigos, conversar e mandar versículos.</p><button class="btn sm" data-account>Entrar ou criar conta</button></section>';
      h += '<section class="card"><div class="row between"><div class="eyebrow">Medalhas</div><span class="muted small">' + G.MEDALS.filter((m) => U.medals[m.id]).length + ' de ' + G.MEDALS.length + '</span></div><div class="medal-grid">';
      G.MEDALS.forEach((m) => { const got = !!U.medals[m.id]; h += '<div class="medal-cell' + (got ? '' : ' off') + '" title="' + esc(m.d) + '">' + G.medalSVG(m, !got, 52) + '<span>' + esc(m.name) + '</span></div>'; });
      h += '</div></section>';
      h += '<div class="chips scroll">' + [['todos', 'Todos'], ['hl', 'Grifos'], ['note', 'Anotações'], ['plan', 'Planos'], ['medal', 'Medalhas'], ['share', 'Imagens']].map(([k, l]) => '<button class="chip' + (filter === k ? ' on' : '') + '" data-filter="' + k + '">' + l + '</button>').join('') + '</div>';
      const items = U.log.filter((ev) => filter === 'todos' || ev.t === filter || (filter === 'hl' && ev.t === 'fav')).slice(0, 60).map(feedItem).join('');
      h += items || '<p class="muted pad center">Sua atividade aparece aqui: grifos, anotações, planos e medalhas.</p>';
    } else if (tab === 'salvos') {
      if (!sub) {
        const rows = [['notes', 'Anotações', Object.keys(U.notes).length, 'note'], ['hl', 'Grifos', Object.keys(U.hl).length, 'pen'], ['fav', 'Favoritos', Object.keys(U.fav).length, 'heart'], ['imgs', 'Imagens', U.imgs.length, 'share'], ['plans', 'Planos', U.plan ? 1 : 0, 'check']];
        h += '<div class="list">' + rows.map(([k, l, n, ic]) => '<button class="list-row" data-sub="' + k + '"><svg viewBox="0 0 24 24" width="22" height="22"><path d="' + ICONS[ic] + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="grow">' + l + '</span><span class="muted small">' + n + '</span><span class="chev">›</span></button>').join('') + '</div>';
      } else {
        h += '<button class="btn ghost sm" data-sub="">‹ Salvos</button>';
        if (sub === 'imgs') {
          h += '<div class="my-list">' + (U.imgs.length ? U.imgs.map((im, i) => '<button class="res" data-img="' + i + '"><b>' + esc(G.refLabel(im.b, im.c, im.v, im.v2)) + '</b><span>' + esc(fmtAgo(im.ts)) + ' · toque para abrir</span></button>').join('') : '<p class="muted pad center">As imagens de versículo que você criar aparecem aqui.</p>') + '</div>';
        } else if (sub === 'plans') {
          const ps = G.planSummary();
          h += ps ? '<section class="card" data-go-tab="planos"><div class="eyebrow">Plano ativo</div><b class="serif">' + esc(ps.name) + '</b><div class="progress"><i style="width:' + ps.pct + '%"></i></div><p class="muted small">' + ps.done + ' de ' + ps.total + ' dias</p></section>' : '<p class="muted pad center">Nenhum plano ativo.</p>';
          h += '<p class="muted small">Planos concluídos: ' + (U.plansDone || 0) + '</p>';
        } else {
          const src = sub === 'hl' ? U.hl : sub === 'notes' ? U.notes : U.fav;
          const keys = Object.keys(src).sort((a, b) => { const A = a.split('.').map(Number), B = b.split('.').map(Number); return A[0] - B[0] || A[1] - B[1] || A[2] - B[2]; });
          h += '<div class="my-list">' + (keys.length ? keys.map((k) => { const [b, c2, v] = k.split('.').map(Number); return '<button class="res" data-open="' + k + '">' + (sub === 'hl' ? '<i class="sw hl-' + U.hl[k] + '"></i>' : '') + '<b>' + esc(G.refLabel(b, c2, v)) + '</b><span>' + esc(sub === 'notes' ? U.notes[k] : G.verseText(G.settings.tr, b, c2, v)) + '</span></button>'; }).join('') : '<p class="muted pad center">Nada salvo ainda.</p>') + '</div>';
        }
      }
    } else {
      h += '<div class="list">';
      h += '<button class="list-row" data-photo><span class="grow">Foto de perfil</span><span class="muted small">' + (G.myAvatar() ? 'Trocar' : 'Adicionar') + '</span><span class="chev">›</span></button>';
      if (c.user) h += '<button class="list-row" data-friends><span class="grow">Amigos · adicionar e convidar</span><span class="muted small">' + c.friends.length + '</span><span class="chev">›</span></button><button class="list-row" data-rename><span class="grow">Nome</span><span class="muted small">' + esc(name) + '</span><span class="chev">›</span></button><button class="list-row" data-username><span class="grow">Nome de usuário</span><span class="muted small">' + (c.profile && c.profile.username ? '@' + esc(c.profile.username) : 'Escolher') + '</span><span class="chev">›</span></button><button class="list-row" data-syncinfo><span class="grow">Salvo na nuvem</span><span class="muted small">' + (c.syncState && c.syncState.at ? 'Grifos, anotações e leitura' : 'Sincronizando…') + '</span><span class="chev">›</span></button>';
      else if (c.available()) h += '<button class="list-row" data-account><span class="grow">Entrar ou criar conta</span><span class="chev">›</span></button>';
      h += '<button class="list-row" data-notif><span class="grow">Notificações</span><span class="muted small">' + (c.pushOn() ? 'Ativadas · ' + G.settings.push.hour + 'h' : 'Desativadas') + '</span><span class="chev">›</span></button>';
      h += '<button class="list-row" data-quick><span class="grow">Leitura</span><span class="muted small">Letra, tema, fonte</span><span class="chev">›</span></button>';
      h += '<button class="list-row" data-trmenu><span class="grow">Tradução</span><span class="muted small">' + esc(G.TR[G.settings.tr].name) + '</span><span class="chev">›</span></button></div>';
      h += '<h3 class="sec-title">Aplicativo</h3><div class="card">';
      if (G._installEvt) h += '<button class="btn" data-install>Instalar a Bíblia Graphé</button><p class="muted small">Fica na tela inicial e funciona sem internet.</p>';
      else if (c.isStandalone()) h += '<p class="small">✓ Instalado neste aparelho.</p>';
      else h += '<p class="small"><b>Para instalar:</b> no iPhone, toque em Compartilhar e em “Adicionar à Tela de Início”. No Android, menu ⋮ do navegador → “Instalar app”. No PC, ícone de instalar na barra de endereço.</p>';
      h += '<button class="btn ghost sm" data-shareapp>Enviar o app para um amigo</button></div>';
      h += '<h3 class="sec-title">Backup</h3><div class="card"><p class="small">Grifos, anotações, favoritos e planos ficam neste aparelho. Exporte um backup para não perder nada ao trocar de celular.</p><div class="row gap"><button class="btn ghost" data-export>Exportar backup</button><label class="btn ghost">Importar<input type="file" accept="application/json,.json" id="imp" hidden></label></div></div>';
      h += '<h3 class="sec-title">Sobre</h3><div class="list"><button class="list-row" data-tour-again><span class="grow">Ver o tutorial</span><span class="chev">›</span></button><button class="list-row" data-about><span class="grow">Sobre a Bíblia Graphé</span><span class="muted small">Versão 1.5</span><span class="chev">›</span></button><a class="list-row" href="mailto:bibliagraphe@gmail.com?subject=Suporte%20B%C3%ADblia%20Graph%C3%A9"><span class="grow">Suporte e sugestões</span><span class="muted small">bibliagraphe@gmail.com</span><span class="chev">›</span></a></div>';
      if (c.user) h += '<button class="btn ghost" data-logout>Sair da conta</button>';
    }
    el.innerHTML = h;
  };

  /* ---------- Sobre ---------- */
  G.openAbout = () => {
    const el = $('#isheet'); const nb = Object.keys(window.NOTES || {}).map(Number).sort((x, y) => x - y).map((b) => G.BOOKS[b].name);
    const list = nb.length > 1 ? nb.slice(0, -1).join(', ') + ' e ' + nb[nb.length - 1] : nb.join('');
    let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Sobre</div><h2>Bíblia Graphé</h2></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body prose">';
    h += '<p class="about-greek"><span lang="el">γραφή</span> · <em>graphé</em>, “Escritura”</p>';
    h += '<p><b>O nome.</b> <em>Graphé</em> é a palavra grega usada por Paulo em 2Timóteo 3.16: “Toda a Escritura é inspirada por Deus e útil para o ensino, para a repreensão, para a correção e para a educação na justiça”. “Inspirada” traduz <em>theópneustos</em>, literalmente “soprada por Deus”. A Bíblia não é apenas um livro sobre Deus: é a Palavra que ele mesmo deu.</p>';
    h += '<p><b>O propósito.</b> Uma Bíblia de estudo gratuita, para ler, entender e aplicar as Escrituras no dia a dia. As notas aparecem nas passagens que pedem estudo: palavras no original hebraico e grego, contexto histórico, mapas, símbolos e as principais interpretações.</p>';
    h += '<p><b>Os princípios.</b> A Bíblia Graphé quer ser fiel às Escrituras e tem a Palavra de Deus como autoridade final (<em>sola Scriptura</em>). Onde cristãos sinceros divergem, as posições das diferentes tradições são apresentadas com respeito, para que o leitor examine tudo à luz da Palavra, como os bereanos (At 17.11).</p>';
    h += '<p><b>Sempre em aprimoramento.</b> O conteúdo é revisado e está em contínuo aprimoramento: novas notas, livros e recursos são adicionados regularmente. As notas são preparadas com apoio de ferramentas de inteligência artificial e não substituem a leitura atenta das Escrituras nem o ensino da sua igreja local. Hoje há notas de estudo em ' + esc(list) + '.</p>';
    h += '<p><b>Desenvolvimento.</b> Criada e desenvolvida por <b>Gabriel Landim</b>.</p>';
    h += '<p><b>Suporte e sugestões.</b> Encontrou um erro ou tem uma ideia? Escreva para <a href="mailto:bibliagraphe@gmail.com">bibliagraphe@gmail.com</a>.</p>';
    h += '<h4>Créditos</h4><p class="small">' + Object.values(G.TR).map((t) => esc(t.credit)).join('<br>') + '<br>Referências cruzadas: OpenBible.info (CC BY). Gravuras: domínio público, com créditos em cada imagem. Fontes: Bitter, Inter e Cardo (SIL OFL).</p>';
    h += '<p class="muted small">Versão 1.5 · Gratuita, sem anúncios.</p></div>';
    el.innerHTML = h; el.scrollTop = 0;
    el.onclick = (e) => { if (e.target.closest('[data-close]')) G.popLayer(); };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };

  document.addEventListener('DOMContentLoaded', () => {
    const el = $('#view-eu');
    el.addEventListener('click', async (e) => {
      const t = e.target.closest('button, label, [data-open], [data-go-tab], [data-friends], [data-account]'); if (!t) return;
      if (t.dataset.tab2) { tab = t.dataset.tab2; sub = null; G.renderMe(); }
      else if (t.dataset.filter) { filter = t.dataset.filter; G.renderMe(); }
      else if (t.dataset.sub !== undefined && t.hasAttribute('data-sub')) { sub = t.dataset.sub || null; G.renderMe(); window.scrollTo(0, 0); }
      else if (t.dataset.open) { const [b, c, v] = t.dataset.open.split('.').map(Number); G.go(b, c, v, true); }
      else if (t.hasAttribute('data-about')) G.openAbout();
      else if (t.hasAttribute('data-tour-again')) G.startTour();
      else if (t.hasAttribute('data-photo')) G.pickPhoto();
      else if (t.dataset.img) { const im = U.imgs[+t.dataset.img]; if (im) G.openShare(im.b, im.c, im.v, im.v2, im); }
      else if (t.dataset.goTab) G.showTab(t.dataset.goTab);
      else if (t.hasAttribute('data-account')) G.openAccount();
      else if (t.hasAttribute('data-friends')) G.openFriends();
      else if (t.hasAttribute('data-username')) G.openUsername();
      else if (t.hasAttribute('data-syncinfo')) { G.toast('Sincronizando…'); await G.cloud.sync(); G.toast(G.cloud.syncState.err ? 'Sem conexão agora. Seus dados continuam no aparelho e sobem depois.' : 'Tudo salvo na nuvem', 3000); G.renderMe(); }
      else if (t.hasAttribute('data-notif')) G.openNotifSettings();
      else if (t.hasAttribute('data-quick')) G.openQuick();
      else if (t.hasAttribute('data-trmenu')) G.openTrMenu();
      else if (t.dataset.dl) { if (await G.ensureBible(t.dataset.dl)) G.renderMe(); }
      else if (t.hasAttribute('data-rename')) {
        const nm = await G.promptText('Seu nome', (G.cloud.profile && G.cloud.profile.name) || '');
        if (nm && nm.trim()) { try { await G.cloud.setName(nm.trim().slice(0, 60)); G.renderMe(); } catch (er) { G.toast(er.message); } }
      } else if (t.hasAttribute('data-logout')) { if (await G.confirm('Sair da sua conta neste aparelho?', 'Sair')) { await G.cloud.signOut(); G.refreshViews(); } }
      else if (t.hasAttribute('data-install') && G._installEvt) { G._installEvt.prompt(); try { await G._installEvt.userChoice; } catch (er) {} G._installEvt = null; G.renderMe(); }
      else if (t.hasAttribute('data-shareapp')) {
        const url = location.origin + location.pathname.replace(/index\.html$/, '');
        const txt = 'Conheça a Bíblia Graphé: Bíblia de estudo gratuita, com notas no hebraico e no grego, mapas e planos de leitura. ' + url;
        if (navigator.share) { try { await navigator.share({ title: 'Bíblia Graphé', text: txt }); } catch (er) {} } else { try { await navigator.clipboard.writeText(txt); G.toast('Link copiado'); } catch (er) {} }
      } else if (t.hasAttribute('data-export')) {
        const data = { app: 'biblia-graphe', version: 2, exported: new Date().toISOString(), user: G.user, settings: G.settings };
        const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'biblia-graphe-backup-' + G.todayISO() + '.json';
        document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); G.toast('Backup exportado');
      }
    });
    el.addEventListener('change', async (e) => {
      if (e.target.id !== 'imp' || !e.target.files[0]) return;
      try {
        const data = JSON.parse(await e.target.files[0].text());
        if (data.app !== 'biblia-graphe' || !data.user) throw new Error('arquivo');
        if (!(await G.confirm('Importar este backup? Ele será somado aos seus dados atuais.', 'Importar'))) return;
        ['hl', 'notes', 'fav', 'medals', 'read', 'seenNotes'].forEach((k) => Object.assign(G.user[k] = G.user[k] || {}, data.user[k] || {}));
        if (Array.isArray(data.user.days)) G.user.days = Array.from(new Set(G.user.days.concat(data.user.days))).sort();
        if (Array.isArray(data.user.log)) G.user.log = data.user.log.concat(G.user.log).slice(0, 300);
        if (data.user.plan) G.user.plan = data.user.plan;
        G.saveUser(); G.refreshViews(); G.toast('Backup importado');
      } catch (er) { G.toast('Arquivo de backup inválido'); }
      e.target.value = '';
    });
  });

  /* ---------- convite para ativar as notificações ---------- */
  const permDenied = () => { try { return Notification.permission === 'denied'; } catch (e) { return false; } };
  G.pushCanAsk = () => !G.cloud.pushOn() && G.cloud.pushSupported() && !permDenied();
  G.quickPush = async (btn) => {
    if (btn) { btn.disabled = true; btn.textContent = 'Ativando…'; }
    try {
      await G.cloud.enablePush();
      G.toast('Pronto! O versículo do dia chega às ' + G.settings.push.hour + 'h. Mude o horário no Perfil.', 3800);
    } catch (e) { G.toast(e.message || 'Não foi possível ativar', 4200); }
    const fp = $('#notif-float'); if (fp) fp.remove();
    G.refreshViews();
  };
  /* aviso flutuante: aparece uma única vez, na primeira abertura */
  const firstPrompt = () => {
    if (G._touring || G.settings.notifPrompted || G.cloud.pushOn() || permDenied()) return;
    const ios = G.cloud.isIOS() && !G.cloud.isStandalone();
    if (!G.cloud.pushSupported() && !ios) return;
    if (G.layers && G.layers.length) return setTimeout(firstPrompt, 4000);
    G.settings.notifPrompted = 1; G.saveSettings();
    const el = document.createElement('div'); el.id = 'notif-float'; el.className = 'notif-float';
    el.innerHTML = '<span class="notif-ico">' + G.ico('bell') + '</span><div class="grow"><b>Receba o versículo do dia</b>'
      + (ios ? '<p class="small">No iPhone, instale o app primeiro: toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>. Depois abra pelo ícone e ative as notificações.</p><div class="row gap"><button class="btn sm ghost" data-nf-x>Entendi</button></div>'
        : '<p class="small">Ative as notificações e receba um versículo toda manhã.</p><div class="row gap"><button class="btn sm" data-nf-on>Ativar</button><button class="btn sm ghost" data-nf-x>Agora não</button></div>')
      + '</div>';
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-nf-on]')) G.quickPush(e.target.closest('[data-nf-on]'));
      else if (e.target.closest('[data-nf-x]')) { el.classList.remove('in'); setTimeout(() => el.remove(), 250); }
    });
  };
  G.afterTour = () => setTimeout(firstPrompt, 1200);
  /* primeira abertura: tutorial guiado; quem já usava o app vê só o aviso de notificações */
  const waitBoot = setInterval(() => {
    if (!G._booted) return; clearInterval(waitBoot);
    if (G._fresh && !G.settings.tourDone && G.startTour) setTimeout(G.startTour, 900);
    else setTimeout(firstPrompt, 1800);
  }, 300);

  G.refreshViews = () => { if (G.tab === 'inicio') G.renderHome(); if (G.tab === 'eu') G.renderMe(); };
  G.onCloudChange = () => { G.checkMedals(); G.refreshViews(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { G.touchDay(); G.cloud.pingPresence && G.cloud.pingPresence(); if (G.tab === 'inicio') G.renderHome(); G.cloud.syncProfile && G.cloud.user && G.cloud.syncProfile(); } });
})();
