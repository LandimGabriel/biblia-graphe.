/* Bíblia Graphé — amigos: @usuário, pedidos, QR Code, conversas e envio de versículos */
'use strict';
(function () {
  const { $, $$, esc } = G; const cloud = G.cloud;
  cloud.requests = []; cloud.unread = {}; cloud.last = {}; cloud.blocked = [];
  const REACT = { amo: G.ico('heart', 'xs fill'), amem: 'Amém', orando: 'Orando', gloria: 'Glória a Deus' };
  const me = () => cloud.user && cloud.user.id;
  const err = (e) => (cloud.errorText ? cloud.errorText(e) : String(e && e.message || e));
  const rpc = async (fn, args) => { const { data, error } = await cloud.client.rpc(fn, args || {}); if (error) throw new Error(err(error)); return data; };

  /* ---------- dados ---------- */
  cloud.loadRequests = async () => { if (!me()) return; cloud.requests = (await rpc('list_friend_requests')) || []; };
  cloud.loadInbox = async () => {
    if (!me()) return; const uid = me();
    const { data, error } = await cloud.client.from('messages').select('id,from_id,to_id,kind,body,ref,reaction,seen,created_at').or('from_id.eq.' + uid + ',to_id.eq.' + uid).order('created_at', { ascending: false }).limit(300);
    if (error) throw new Error(err(error));
    cloud.last = {}; cloud.unread = {};
    (data || []).forEach((m) => { const f = m.from_id === uid ? m.to_id : m.from_id; if (!cloud.last[f]) cloud.last[f] = m; if (m.to_id === uid && !m.seen) cloud.unread[f] = (cloud.unread[f] || 0) + 1; });
    paintBadge();
  };
  cloud.unreadTotal = () => Object.values(cloud.unread || {}).reduce((a, b) => a + b, 0);
  cloud.incoming = () => (cloud.requests || []).filter((r) => r.dir === 'recebido');
  cloud.conversation = async (fid, before) => {
    const uid = me(); let q = cloud.client.from('messages').select('*').or('and(from_id.eq.' + uid + ',to_id.eq.' + fid + '),and(from_id.eq.' + fid + ',to_id.eq.' + uid + ')').order('created_at', { ascending: false }).limit(80);
    if (before) q = q.lt('created_at', before);
    const { data, error } = await q; if (error) throw new Error(err(error)); return (data || []).reverse();
  };
  cloud.sendMsg = async (fid, msg) => {
    const row = Object.assign({ from_id: me(), to_id: fid, kind: 'texto' }, msg);
    const { data, error } = await cloud.client.from('messages').insert(row).select().single();
    if (error) throw new Error(/row-level|policy/i.test(error.message) ? 'Vocês não são mais amigos na Graphé.' : err(error));
    cloud.last[fid] = data; return data;
  };
  cloud.markRead = async (fid) => {
    if (!cloud.unread[fid]) return; cloud.unread[fid] = 0; paintBadge();
    await cloud.client.from('messages').update({ seen: true }).eq('to_id', me()).eq('from_id', fid).eq('seen', false);
  };
  cloud.react = async (id, r) => { const { error } = await cloud.client.from('messages').update({ reaction: r || null }).eq('id', id); if (error) throw new Error(err(error)); };
  cloud.deleteMsg = async (id) => { const { error } = await cloud.client.from('messages').delete().eq('id', id); if (error) throw new Error(err(error)); };
  cloud.search = (q) => rpc('search_users', { q });
  cloud.request = (id) => rpc('send_friend_request', { target: id });
  cloud.respond = (id, accept) => rpc('respond_friend_request', { other: id, accept });
  cloud.cancelRequest = (id) => rpc('cancel_friend_request', { other: id });
  cloud.block = (id) => rpc('block_user', { target: id });
  cloud.unblock = (id) => rpc('unblock_user', { target: id });
  cloud.listBlocked = async () => { cloud.blocked = (await rpc('list_blocked')) || []; return cloud.blocked; };
  cloud.setUsername = async (u) => { const r = await rpc('set_username', { u }); if (r && r.ok && cloud.profile) cloud.profile.username = r.username; return r; };
  cloud.inviteLink = () => (cloud.profile ? location.origin + location.pathname.replace(/index\.html$/, '') + '?convite=' + (cloud.profile.username || cloud.profile.invite_code) : '');

  /* ---------- tempo real ---------- */
  let chan = null; let openChatId = null; let chatOnMsg = null, chatOnUpd = null;
  cloud.startLive = () => {
    if (chan || !me() || !cloud.client.channel) return; const uid = me();
    chan = cloud.client.channel('graphe-msg-' + uid)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'to_id=eq.' + uid }, (p) => {
        const m = p.new; cloud.last[m.from_id] = m;
        if (openChatId === m.from_id && chatOnMsg) { chatOnMsg(m); return; }
        cloud.unread[m.from_id] = (cloud.unread[m.from_id] || 0) + 1; paintBadge();
        if (!document.hidden) G.toast('Mensagem de ' + cloud.friendName(m.from_id), 2600);
        if (G.tab === 'inicio') G.renderHome();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: 'from_id=eq.' + uid }, (p) => { if (openChatId === p.new.to_id && chatOnUpd) chatOnUpd(p.new); })
      .subscribe();
  };
  cloud.stopLive = () => { if (chan) { try { cloud.client.removeChannel(chan); } catch (e) {} chan = null; } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && me()) { cloud.loadInbox().catch(() => {}); cloud.loadRequests().then(paintBadge).catch(() => {}); } });

  const paintBadge = () => {
    const n = cloud.unreadTotal() + cloud.incoming().length; const tab = $('#tabs [data-tab="eu"]'); if (!tab) return;
    let b = $('.tab-badge', tab); if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('i'); b.className = 'tab-badge'; tab.appendChild(b); } b.textContent = n > 9 ? '9+' : n;
  };
  cloud.paintBadge = paintBadge;

  G.inboxSummary = () => {
    const inc = cloud.incoming(); const ids = Object.keys(cloud.unread).filter((k) => cloud.unread[k]);
    if (!inc.length && !ids.length) return '';
    let h = '<section class="enc-card">';
    if (ids.length) { const names = ids.slice(0, 3).map((id) => esc(cloud.friendName(id).split(' ')[0])).join(', '); const n = cloud.unreadTotal(); h += '<p>' + G.ico('chat', 'sm') + ' <b>' + n + (n > 1 ? ' mensagens novas' : ' mensagem nova') + '</b> de ' + names + '</p>'; }
    if (inc.length) h += '<p>' + G.ico('userPlus', 'sm') + ' <b>' + inc.length + (inc.length > 1 ? ' pedidos de amizade' : ' pedido de amizade') + '</b></p>';
    h += '<button class="btn sm ghost" ' + (ids.length === 1 && !inc.length ? 'data-chat="' + ids[0] + '"' : 'data-friends') + '>Abrir</button></section>';
    return h;
  };

  /* ---------- utilidades ---------- */
  G.loadScript = (src) => new Promise((res, rej) => { if (document.querySelector('script[data-src="' + src + '"]')) return res(); const s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = () => res(); s.onerror = () => rej(new Error('Não foi possível carregar')); document.head.appendChild(s); });
  const ago = (iso) => { const d = new Date(iso); const diff = (Date.now() - d) / 60000; if (diff < 1) return 'agora'; if (diff < 60) return Math.floor(diff) + ' min'; if (diff < 1440 && d.getDate() === new Date().getDate()) return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); if (diff < 2880) return 'ontem'; return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const preview = (m) => { if (!m) return ''; const mine = m.from_id === me(); const p = mine ? 'Você: ' : ''; if (m.kind === 'texto') return p + (m.body || ''); const r = m.ref || {}; const lab = r.b != null && G.BOOKS[r.b] ? G.refList(r.b, r.c, r.vs || [r.v || 1], true) : 'versículo'; return p + (m.kind === 'imagem' ? 'Imagem · ' : 'Versículo · ') + lab; };
  const friend = (id) => (cloud.friends || []).find((f) => f.id === id);
  const needLogin = () => { if (!cloud.user) { G.openAccount(); return true; } return false; };

  /* ---------- lista de amigos e conversas ---------- */
  G.openFriends = async () => {
    if (!cloud.available()) return G.toast('Servidor indisponível');
    try { await cloud.init(); } catch (e) { return G.toast('Sem conexão. Tente de novo.'); }
    if (needLogin()) return;
    const el = $('#isheet'); el.classList.remove('chat-mode');
    const draw = () => {
      let h = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">Comunhão</div><h2>Amigos</h2></div><div class="row"><button class="btn sm" data-add>' + G.ico('userPlus', 'sm') + ' Adicionar</button><button class="icon-btn" data-close>✕</button></div></div><div class="sheet-body">';
      if (cloud.profile && !cloud.profile.username) h += '<button class="card soft row-card wide-btn" data-username><div><b>Escolha seu nome de usuário</b><p class="muted small">Assim seus amigos te acham pela busca, como @' + esc(suggestUser()) + '.</p></div><span class="chev">›</span></button>';
      const inc = cloud.incoming();
      if (inc.length) {
        h += '<h3 class="sec-title">Pedidos de amizade</h3>';
        inc.forEach((r) => { h += '<article class="friend req">' + G.avatarHTML(r.name, r.avatar) + '<div class="grow"><b>' + esc(r.name || 'Alguém') + '</b>' + (r.username ? '<p class="small muted">@' + esc(r.username) + '</p>' : '') + '<div class="req-acts"><button class="btn sm" data-accept="' + r.id + '">Aceitar</button><button class="btn sm ghost" data-decline="' + r.id + '">Recusar</button></div></div></article>'; });
      }
      const fr = (cloud.friends || []).slice().sort((a, b) => { const la = cloud.last[a.id], lb = cloud.last[b.id]; return (lb ? Date.parse(lb.created_at) : 0) - (la ? Date.parse(la.created_at) : 0) || String(a.name).localeCompare(b.name); });
      h += '<h3 class="sec-title">Conversas</h3>';
      if (!fr.length) h += '<div class="empty-friends"><p>Você ainda não tem amigos na Graphé.</p><p class="muted small">Toque em <b>Adicionar</b> para buscar pelo nome ou @usuário, ou mostre seu QR Code para quem estiver perto.</p></div>';
      fr.forEach((f) => {
        const lm = cloud.last[f.id]; const un = cloud.unread[f.id] || 0;
        const sub = lm ? esc(preview(lm)) : (f.streak || 0) + ' dias seguidos' + (f.plan_name ? ' · ' + esc(f.plan_name) + ' ' + (f.plan_done || 0) + '/' + (f.plan_total || 0) : '');
        h += '<button class="conv' + (un ? ' unread' : '') + '" data-chat="' + f.id + '">' + G.avatarHTML(f.name, f.avatar) + '<span class="grow"><b>' + esc(f.name || 'Amigo') + '</b><span class="small muted ell">' + sub + '</span></span><span class="conv-meta">' + (lm ? '<span class="small muted">' + ago(lm.created_at) + '</span>' : '') + (un ? '<i class="badge">' + un + '</i>' : '<span class="small muted streak">' + G.ico('flame', 'sm fill') + (f.streak || 0) + '</span>') + '</span></button>';
      });
      const out = (cloud.requests || []).filter((r) => r.dir === 'enviado');
      if (out.length) { h += '<h3 class="sec-title">Pedidos enviados</h3>'; out.forEach((r) => { h += '<article class="friend sm">' + G.avatarHTML(r.name, r.avatar, 'sm') + '<div class="grow"><b>' + esc(r.name || '') + '</b><p class="small muted">Aguardando resposta</p></div><button class="btn sm ghost" data-cancel="' + r.id + '">Cancelar</button></article>'; }); }
      if (cloud.blocked.length) { h += '<details class="card soft top"><summary class="small">Bloqueados (' + cloud.blocked.length + ')</summary>'; cloud.blocked.forEach((b) => { h += '<div class="row between top"><span>' + esc(b.name || '') + (b.username ? ' <span class="muted small">@' + esc(b.username) + '</span>' : '') + '</span><button class="btn sm ghost" data-unblock="' + b.id + '">Desbloquear</button></div>'; }); h += '</details>'; }
      h += '</div>'; el.innerHTML = h;
    };
    draw();
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.hasAttribute('data-add')) return G.openAddFriend();
      if (t.hasAttribute('data-username')) return G.openUsername(() => draw());
      if (t.dataset.chat) return G.openChat(t.dataset.chat);
      try {
        if (t.dataset.accept) { t.disabled = true; await cloud.respond(t.dataset.accept, true); await cloud.refresh(); G.toast('Agora vocês são amigos'); G.checkMedals && G.checkMedals(); }
        else if (t.dataset.decline) { await cloud.respond(t.dataset.decline, false); await cloud.loadRequests(); }
        else if (t.dataset.cancel) { await cloud.cancelRequest(t.dataset.cancel); await cloud.loadRequests(); }
        else if (t.dataset.unblock) { await cloud.unblock(t.dataset.unblock); await cloud.listBlocked(); }
        paintBadge(); draw();
      } catch (er) { G.toast(er.message); t.disabled = false; }
    };
    if (!el.classList.contains('open')) G.openSheetEl(el, () => el.classList.remove('chat-mode'));
    el.scrollTop = 0;
    Promise.all([cloud.refresh(), cloud.listBlocked()]).then(() => { if (el.classList.contains('open') && !el.classList.contains('chat-mode')) draw(); }).catch(() => {});
  };

  const suggestUser = () => {
    const n = ((cloud.profile && cloud.profile.name) || 'amigo').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    return (n || 'amigo').slice(0, 16);
  };

  /* ---------- nome de usuário ---------- */
  G.openUsername = (after) => {
    if (needLogin()) return;
    const el = $('#qsheet'); let msg = '', busy = false; let val = (cloud.profile && cloud.profile.username) || suggestUser();
    const draw = () => {
      el.innerHTML = '<div class="grab"></div><div class="sheet-head"><h3>Nome de usuário</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">' +
        '<p class="muted small">É como seus amigos te encontram na busca e aparece no seu QR Code. Use letras sem acento, números, ponto ou _ (3 a 20).</p>' +
        '<form data-uform class="user-form"><span class="at">@</span><input class="inp" name="u" value="' + esc(val) + '" maxlength="20" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="btn"' + (busy ? ' disabled' : '') + '>Salvar</button></form>' +
        (msg ? '<p class="err small">' + esc(msg) + '</p>' : '') + '</div>';
    };
    draw();
    el.onclick = (e) => { if (e.target.closest('[data-close]')) G.popLayer(); };
    el.onsubmit = async (e) => {
      e.preventDefault(); val = String(new FormData(e.target).get('u') || '').trim().toLowerCase().replace(/^@/, ''); busy = true; msg = ''; draw();
      try { const r = await cloud.setUsername(val); if (r && r.ok) { G.popLayer(); G.toast('Agora você é @' + r.username); G.refreshViews(); after && after(); return; } msg = (r && r.erro) || 'Não foi possível salvar'; }
      catch (er) { msg = er.message; }
      busy = false; draw();
    };
    if (!el.classList.contains('open')) G.openSheetEl(el);
  };

  /* ---------- adicionar amigo: busca, QR Code e convite ---------- */
  G.openAddFriend = () => {
    if (needLogin()) return;
    const el = $('#qsheet'); let results = null, q = '', loading = false, picked = [];
    const status = { amigo: ['Amigos ✓', 'disabled'], enviado: ['Pedido enviado', 'disabled'], recebido: ['Aceitar', 'data-accept'], nenhum: ['Adicionar', 'data-req'] };
    const list = () => {
      if (loading) return '<p class="muted small pad">Buscando…</p>';
      if (!results) return '';
      if (!results.length) return '<p class="muted small pad">Ninguém encontrado com "' + esc(q) + '".</p>';
      return results.map((u) => { const [lab, attr] = status[u.status] || status.nenhum; return '<article class="friend sm">' + G.avatarHTML(u.name, u.avatar, 'sm') + '<div class="grow"><b>' + esc(u.name || 'Sem nome') + '</b>' + (u.username ? '<p class="small muted">@' + esc(u.username) + '</p>' : '') + '</div><button class="btn sm' + (attr === 'disabled' ? ' ghost' : '') + '" ' + (attr === 'disabled' ? 'disabled' : attr + '="' + u.id + '"') + '>' + lab + '</button></article>'; }).join('');
    };
    const draw = () => {
      const p = cloud.profile || {};
      let h = '<div class="grab"></div><div class="sheet-head"><h3>Adicionar amigo</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">';
      h += '<label class="search-box"><input class="inp" id="af-q" placeholder="Nome, @usuário ou código" autocomplete="off" autocapitalize="off" value="' + esc(q) + '"></label><div id="af-res">' + list() + '</div>';
      h += '<div class="qr-card"><div class="qr-box" id="af-qr"></div><div class="grow"><b>Meu QR Code</b><p class="muted small">Seu amigo aponta a câmera do celular e vocês viram amigos na hora.</p>' + (p.username ? '<p class="qr-user">@' + esc(p.username) + '</p>' : '<button class="link small" data-username>Escolher @usuário</button>') + '</div></div>';
      h += '<div class="row gap top"><button class="btn grow" data-scan>' + G.ico('camera', 'sm') + ' Ler QR Code</button><button class="btn ghost grow" data-invite>' + G.ico('share', 'sm') + ' Enviar convite</button></div>';
      h += '<button class="btn ghost wide top" data-agenda>' + G.ico('contacts', 'sm') + (pickerOK() ? ' Convidar da agenda pelo WhatsApp' : ' Convidar pelo WhatsApp') + '</button>';
      if (picked.length) h += '<div class="picked top">' + picked.map((c, i) => '<article class="friend sm"><div class="grow"><b>' + esc(c.name) + '</b><p class="small muted">' + esc(c.tel || 'sem telefone') + '</p></div>' + (c.num ? '<button class="btn sm" data-wa="' + i + '">' + (c.sent ? 'Enviado ✓' : 'Enviar') + '</button>' : '') + '</article>').join('') + '</div>';
      h += '</div>'; el.innerHTML = h; drawQR($('#af-qr'));
    };
    const search = G.debounce(async () => {
      if (q.replace(/^@/, '').length < 3) { results = null; loading = false; $('#af-res', el).innerHTML = ''; return; }
      try { results = await cloud.search(q); } catch (e) { results = []; G.toast(e.message); }
      loading = false; const r = $('#af-res', el); if (r) r.innerHTML = list();
    }, 350);
    draw();
    el.oninput = (e) => { if (e.target.id === 'af-q') { q = e.target.value.trim(); loading = q.replace(/^@/, '').length >= 3; $('#af-res', el).innerHTML = list(); search(); } };
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.hasAttribute('data-username')) return G.openUsername(() => G.openAddFriend());
      if (t.hasAttribute('data-scan')) return G.scanQR();
      if (t.hasAttribute('data-invite')) return shareInvite();
      if (t.hasAttribute('data-agenda')) {
        if (!pickerOK()) return openWA('');
        try {
          const cs = await navigator.contacts.select(['name', 'tel'], { multiple: true });
          picked = (cs || []).map((c) => { const tel = (c.tel || [])[0] || ''; return { name: (c.name || [])[0] || tel || 'Contato', tel, num: waNumber(tel) }; });
          if (picked.length === 1 && picked[0].num) { openWA(picked[0].num); picked[0].sent = true; }
          draw();
        } catch (er) { /* a pessoa fechou a agenda */ }
        return;
      }
      if (t.dataset.wa !== undefined) { const c = picked[+t.dataset.wa]; if (c && c.num) { openWA(c.num); c.sent = true; draw(); } return; }
      try {
        if (t.dataset.req) { t.disabled = true; const r = await cloud.request(t.dataset.req); if (!r.ok) { G.toast(r.erro); t.disabled = false; return; } const u = results.find((x) => x.id === t.dataset.req); if (u) u.status = r.status === 'amigos' ? 'amigo' : 'enviado'; if (r.status === 'amigos') { await cloud.refresh(); G.toast('Agora você e ' + (r.nome || '') + ' são amigos'); } else G.toast('Pedido enviado para ' + (r.nome || '')); }
        else if (t.dataset.accept) { t.disabled = true; await cloud.respond(t.dataset.accept, true); const u = results.find((x) => x.id === t.dataset.accept); if (u) u.status = 'amigo'; await cloud.refresh(); G.toast('Agora vocês são amigos'); }
        $('#af-res', el).innerHTML = list(); cloud.loadRequests().then(paintBadge).catch(() => {});
      } catch (er) { G.toast(er.message); t.disabled = false; }
    };
    G.openSheetEl(el);
    setTimeout(() => { const i = $('#af-q', el); if (i && !('ontouchstart' in window)) i.focus(); }, 200);
  };
  /* ---------- convite pela agenda do celular (Android/Chrome) e WhatsApp ---------- */
  const pickerOK = () => 'contacts' in navigator && navigator.contacts && typeof navigator.contacts.select === 'function';
  const waNumber = (tel) => {
    let d = String(tel || '').trim(); const intl = /^(\+|00)/.test(d); d = d.replace(/\D/g, '');
    if (!d) return '';
    if (intl) return d.replace(/^00/, '');
    d = d.replace(/^0+/, '');
    if (d.length === 10 || d.length === 11) return '55' + d; /* número brasileiro com DDD */
    if ((d.length === 12 || d.length === 13) && d.startsWith('55')) return d;
    return d.length >= 10 ? d : '';
  };
  const inviteText = () => 'Vamos estudar a Bíblia juntos na Bíblia Graphé? Toque para virar meu amigo lá: ' + cloud.inviteLink();
  const openWA = (num) => { window.open('https://wa.me/' + (num || '') + '?text=' + encodeURIComponent(inviteText()), '_blank', 'noopener'); };
  const shareInvite = async () => {
    const link = cloud.inviteLink(); const txt = 'Vamos estudar a Bíblia juntos na Bíblia Graphé? Toque para virar meu amigo lá: ' + link;
    if (navigator.share) { try { await navigator.share({ title: 'Convite · Bíblia Graphé', text: txt }); } catch (e) {} }
    else { try { await navigator.clipboard.writeText(txt); G.toast('Convite copiado'); } catch (e) {} }
  };
  const drawQR = async (box) => {
    if (!box) return;
    try {
      await G.loadScript('js/vendor/qrcode.js');
      const q = window.qrcode(0, 'M'); q.addData(cloud.inviteLink()); q.make();
      const n = q.getModuleCount(), s = 6, m = 3, size = (n + m * 2) * s; const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, size, size); ctx.fillStyle = '#111A2A';
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect((c + m) * s, (r + m) * s, s, s);
      box.innerHTML = ''; box.appendChild(cv);
    } catch (e) { box.innerHTML = '<p class="muted small">QR indisponível sem internet</p>'; }
  };

  /* ---------- leitor de QR Code (câmera) ---------- */
  G.scanQR = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return G.toast('Este aparelho não deixa o app usar a câmera. Use a câmera do celular para ler o QR.', 4000);
    const ov = document.createElement('div'); ov.className = 'scanner';
    ov.innerHTML = '<video playsinline muted></video><div class="scan-frame"></div><p>Aponte para o QR Code do seu amigo</p><button class="btn ghost" data-x>Cancelar</button>';
    document.body.appendChild(ov);
    let stream = null, stop = false; const video = $('video', ov);
    const close = () => { stop = true; if (stream) stream.getTracks().forEach((t) => t.stop()); ov.remove(); };
    G.pushLayer(close); $('[data-x]', ov).onclick = () => G.popLayer();
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
    catch (e) { G.popLayer(); return G.toast('Sem acesso à câmera. Libere a câmera para a Graphé nas configurações.', 4000); }
    video.srcObject = stream; try { await video.play(); } catch (e) {}
    let detect = null;
    if ('BarcodeDetector' in window) { try { const bd = new window.BarcodeDetector({ formats: ['qr_code'] }); detect = async () => { const r = await bd.detect(video); return r && r[0] && r[0].rawValue; }; } catch (e) {} }
    if (!detect) {
      try { await G.loadScript('js/vendor/jsqr.js'); } catch (e) { G.popLayer(); return G.toast('Não foi possível abrir o leitor agora.'); }
      const cv = document.createElement('canvas'); const ctx = cv.getContext('2d', { willReadFrequently: true });
      detect = async () => { const w = video.videoWidth, h = video.videoHeight; if (!w) return null; const sc = Math.min(1, 640 / w); cv.width = w * sc; cv.height = h * sc; ctx.drawImage(video, 0, 0, cv.width, cv.height); const d = ctx.getImageData(0, 0, cv.width, cv.height); const r = window.jsQR(d.data, d.width, d.height, { inversionAttempts: 'dontInvert' }); return r && r.data; };
    }
    const loop = async () => {
      if (stop) return; let val = null; try { val = await detect(); } catch (e) {}
      if (val) { G.popLayer(); handleScan(val); return; }
      setTimeout(loop, 220);
    };
    loop();
  };
  const handleScan = async (val) => {
    let code = '';
    try { const u = new URL(val); code = u.searchParams.get('convite') || ''; } catch (e) { code = String(val).trim(); }
    if (!code) return G.toast('Esse QR Code não é um convite da Graphé.');
    try { const r = await cloud.acceptInvite(code); G.toast(r.ok ? 'Agora você e ' + (r.nome || 'seu amigo') + ' são amigos' : r.erro, 3500); if (r.ok) { G.checkMedals && G.checkMedals(); if ($('#isheet').classList.contains('open')) G.openFriends(); } }
    catch (e) { G.toast(e.message); }
  };

  /* ---------- conversa ---------- */
  G.openChat = async (fid) => {
    try { await cloud.init(); } catch (e) { return G.toast('Sem conexão. Tente de novo.'); }
    if (needLogin()) return;
    const f = friend(fid) || { id: fid, name: cloud.friendName(fid) };
    const el = $('#isheet'); el.classList.add('chat-mode', 'full');
    let msgs = [], loading = true, oldest = null, more = true;
    const uid = me();
    const bubble = (m) => {
      const mine = m.from_id === uid; let inner = '';
      if (m.kind === 'texto') inner = '<p>' + esc(m.body || '').replace(/\n/g, '<br>') + '</p>';
      else {
        const r = m.ref || {}; const vs = r.vs || [r.v || 1]; const ok = G.BOOKS[r.b];
        const lab = ok ? G.refList(r.b, r.c, vs) : 'Versículo';
        if (m.kind === 'imagem') inner = '<div class="msg-img" data-imgmsg="' + m.id + '"><canvas></canvas></div><p class="small">' + esc(lab) + '</p>';
        else inner = '<div class="msg-verse"><div class="eyebrow">' + esc(lab) + (r.tr && G.TR[r.tr] ? ' · ' + esc(G.TR[r.tr].short) : '') + '</div><p class="serif">' + esc(r.txt || '') + '</p>' + (ok ? '<button class="link small" data-openref="' + r.b + '.' + r.c + '.' + vs[0] + '">Abrir no texto ›</button>' : '') + '</div>';
        if (m.body) inner += '<p>' + esc(m.body) + '</p>';
      }
      const react = m.reaction && REACT[m.reaction] ? '<span class="msg-react">' + REACT[m.reaction] + '</span>' : '';
      return '<div class="msg ' + (mine ? 'me' : 'them') + '" data-mid="' + m.id + '"><div class="msg-b">' + inner + '<span class="msg-t">' + new Date(m.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + (mine && m.seen ? ' ✓✓' : '') + '</span></div>' + react + '</div>';
    };
    const dayLabel = (iso) => { const d = new Date(iso); const t = new Date(); const y = new Date(Date.now() - 86400000); if (d.toDateString() === t.toDateString()) return 'Hoje'; if (d.toDateString() === y.toDateString()) return 'Ontem'; return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); };
    const listHTML = () => {
      if (loading) return '<p class="muted small center pad">Carregando…</p>';
      if (!msgs.length) return '<div class="chat-empty"><p>Comece a conversa com ' + esc((f.name || '').split(' ')[0]) + '.</p><p class="muted small">Mande um versículo pelo botão do livro ou, no texto, toque e segure nos versículos e escolha <b>Amigo</b>.</p></div>';
      let h = more ? '<button class="link small center-block" data-older>Mensagens anteriores</button>' : ''; let day = '';
      msgs.forEach((m) => { const dl = dayLabel(m.created_at); if (dl !== day) { day = dl; h += '<div class="chat-day">' + dl + '</div>'; } h += bubble(m); });
      return h;
    };
    const paintImgs = () => { $$('[data-imgmsg]', el).forEach((box) => { const m = msgs.find((x) => String(x.id) === box.dataset.imgmsg); const cv = $('canvas', box); if (!m || !cv || cv.dataset.done) return; cv.dataset.done = 1; const r = m.ref || {}; G.renderShare(cv, Object.assign({}, r.img || {}, { b: r.b, c: r.c, vs: r.vs || [r.v || 1], tr: (r.img && r.img.tr) || r.tr }), 300); }); };
    const scrollEnd = () => { const b = $('.chat-body', el); if (b) b.scrollTop = b.scrollHeight; };
    const drawList = (keep) => { const b = $('.chat-body', el); if (!b) return; const prevH = b.scrollHeight, prevT = b.scrollTop; b.innerHTML = listHTML(); paintImgs(); if (keep) b.scrollTop = b.scrollHeight - prevH + prevT; else scrollEnd(); };
    const draw = () => {
      let h = '<div class="chat-head"><button class="icon-btn" data-back aria-label="Voltar">‹</button>' + G.avatarHTML(f.name, f.avatar, 'sm') + '<div class="grow"><b>' + esc(f.name || 'Amigo') + '</b><span class="small muted">' + (f.username ? '@' + esc(f.username) + ' · ' : '') + G.ico('flame', 'sm fill') + (f.streak || 0) + ' dias' + (f.plan_name ? ' · ' + esc(f.plan_name) : '') + '</span></div><button class="icon-btn" data-menu aria-label="Opções">' + G.ico('more') + '</button></div>';
      h += '<div class="chat-body">' + listHTML() + '</div>';
      h += '<form class="chat-input" data-cform><button type="button" class="icon-btn" data-verse aria-label="Mandar versículo">' + G.ico('book') + '</button><textarea name="t" rows="1" maxlength="2000" placeholder="Mensagem"></textarea><button class="send" aria-label="Enviar">' + G.ico('send', 'sm') + '</button></form>';
      h += '<div class="react-pop" hidden>' + Object.entries(REACT).map(([k, v]) => '<button data-react="' + k + '">' + v + (k === 'amo' ? ' Amei' : '') + '</button>').join('') + '<button data-react="" class="muted" aria-label="Tirar reação">✕</button></div>';
      el.innerHTML = h; paintImgs(); scrollEnd();
    };
    openChatId = fid;
    chatOnMsg = (m) => { if (msgs.some((x) => x.id === m.id)) return; msgs.push(m); drawList(); cloud.markRead(fid).catch(() => {}); cloud.unread[fid] = 0; };
    chatOnUpd = (m) => { const i = msgs.findIndex((x) => x.id === m.id); if (i >= 0) { msgs[i] = m; drawList(true); } };
    draw();
    const close = () => { openChatId = null; chatOnMsg = chatOnUpd = null; el.classList.remove('chat-mode', 'full'); };
    if (!el.classList.contains('open')) G.openSheetEl(el, close); else G.pushLayer(() => { close(); G.openFriends(); });
    try { msgs = await cloud.conversation(fid); more = msgs.length >= 80; oldest = msgs[0] && msgs[0].created_at; } catch (e) { G.toast(e.message); }
    loading = false; drawList(); cloud.markRead(fid).catch(() => {});
    let target = null; const pop = () => $('.react-pop', el);
    el.onclick = async (e) => {
      const t = e.target.closest('button, [data-imgmsg], .msg');
      if (!t) { if (pop()) pop().hidden = true; return; }
      if (t.hasAttribute('data-back')) { G.popLayer(); return; }
      if (t.hasAttribute('data-menu')) return chatMenu(f);
      if (t.hasAttribute('data-verse')) return pickVerse(fid, (m) => { msgs.push(m); drawList(); });
      if (t.hasAttribute('data-older')) { const old = await cloud.conversation(fid, oldest).catch(() => []); more = old.length >= 80; if (old.length) { oldest = old[0].created_at; msgs = old.concat(msgs); } drawList(true); return; }
      if (t.dataset.openref) { const [b, c, v] = t.dataset.openref.split('.').map(Number); while (G.layers.length) G.popLayer(); G.go(b, c, v); return; }
      if (t.dataset.imgmsg) { const m = msgs.find((x) => String(x.id) === t.dataset.imgmsg); if (m) { const r = m.ref || {}; G.openShare(r.b, r.c, (r.vs || [1])[0], 0, Object.assign({}, r.img || {}, { vs: r.vs })); } return; }
      if (t.dataset.react != null) { pop().hidden = true; if (!target) return; const m = msgs.find((x) => x.id === target); if (!m) return; m.reaction = t.dataset.react || null; drawList(true); cloud.react(m.id, m.reaction).catch((er) => G.toast(er.message)); return; }
      if (t.classList.contains('msg')) {
        const m = msgs.find((x) => String(x.id) === t.dataset.mid); if (!m) return;
        if (m.from_id === uid) { if (await G.confirm('Apagar esta mensagem para os dois?', 'Apagar')) { await cloud.deleteMsg(m.id).catch((er) => G.toast(er.message)); msgs = msgs.filter((x) => x.id !== m.id); drawList(true); } return; }
        target = m.id; const p = pop(); const r = t.getBoundingClientRect(); p.hidden = false; p.style.top = Math.max(60, r.top - 54) + 'px'; p.style.left = Math.min(window.innerWidth - 250, Math.max(12, r.left)) + 'px';
      }
    };
    el.onsubmit = async (e) => {
      e.preventDefault(); const ta = $('textarea', el); const txt = ta.value.trim(); if (!txt) return;
      ta.value = ''; ta.style.height = '';
      try { const m = await cloud.sendMsg(fid, { kind: 'texto', body: txt }); msgs.push(m); drawList(); }
      catch (er) { G.toast(er.message); ta.value = txt; }
    };
    el.oninput = (e) => { if (e.target.tagName === 'TEXTAREA') { e.target.style.height = 'auto'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; } };
    el.onkeydown = (e) => { if (e.target.tagName === 'TEXTAREA' && e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); el.querySelector('form').requestSubmit(); } };
  };
  const chatMenu = async (f) => {
    const el = $('#qsheet');
    el.innerHTML = '<div class="grab"></div><div class="sheet-head"><h3>' + esc(f.name || 'Amigo') + '</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body list">' +
      '<button class="list-row" data-rm><span class="grow">Remover dos amigos</span></button><button class="list-row danger" data-bl><span class="grow">Bloquear</span><span class="muted small">Não poderá mais te achar nem mandar mensagens</span></button></div>';
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.hasAttribute('data-rm') && await G.confirm('Remover ' + (f.name || 'este amigo') + ' dos seus amigos?', 'Remover')) { await cloud.removeFriend(f.id); while (G.layers.length) G.popLayer(); G.openFriends(); }
      if (t.hasAttribute('data-bl') && await G.confirm('Bloquear ' + (f.name || 'esta pessoa') + '? Vocês deixam de ser amigos.', 'Bloquear')) { await cloud.block(f.id); await cloud.refresh(); while (G.layers.length) G.popLayer(); G.openFriends(); }
    };
    G.openSheetEl(el);
  };

  /* ---------- mandar versículo ---------- */
  const versePayload = (b, c, vs, img) => {
    const tr = G.settings.tr; const txt = G.textList(b, c, vs, tr).slice(0, 1600);
    const ref = { b, c, vs: vs.slice(0, 40), tr, txt }; if (img) ref.img = img; return ref;
  };
  const pickVerse = (fid, done) => {
    const el = $('#qsheet'); const here = G.pos; let err = '';
    const draw = () => {
      el.innerHTML = '<div class="grab"></div><div class="sheet-head"><h3>Mandar versículo</h3><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">' +
        '<form data-vform class="row gap"><input class="inp grow" name="r" placeholder="Ex.: Jo 3.16 ou Sl 23.1-3" autocomplete="off"><button class="btn">Mandar</button></form>' + (err ? '<p class="err small">' + esc(err) + '</p>' : '') +
        '<p class="muted small top">Ou mande do texto: toque e segure nos versículos e escolha <b>Amigo</b>.</p>' +
        '<button class="list-row" data-here><span class="grow">Onde você está lendo</span><span class="muted small">' + esc(G.BOOKS[here.b].name + ' ' + here.c) + '</span><span class="chev">›</span></button></div>';
    };
    draw();
    el.onclick = (e) => { const t = e.target.closest('button'); if (!t) return; if (t.hasAttribute('data-close')) G.popLayer(); if (t.hasAttribute('data-here')) { while (G.layers.length) G.popLayer(); G.go(here.b, here.c); G.toast('Toque e segure nos versículos e escolha Amigo', 3500); } };
    el.onsubmit = async (e) => {
      e.preventDefault(); const r = G.parseRefs(String(new FormData(e.target).get('r') || ''))[0];
      if (!r || !r.v) { err = 'Escreva livro, capítulo e versículo, como Jo 3.16'; return draw(); }
      if (!(await G.ensureBible(G.settings.tr).catch(() => true))) return;
      const vs = []; for (let v = r.v; v <= (r.v2 || r.v) && vs.length < 20; v++) vs.push(v);
      if (!G.verseText(G.settings.tr, r.b, r.c, vs[0])) { err = 'Não achei esse versículo'; return draw(); }
      try { const m = await cloud.sendMsg(fid, { kind: 'versiculo', ref: versePayload(r.b, r.c, vs) }); G.popLayer(); done && done(m); } catch (er) { err = er.message; draw(); }
    };
    G.openSheetEl(el);
  };
  G.sendToFriend = async ({ b, c, vs, img }) => {
    if (!cloud.available()) return G.toast('Servidor indisponível');
    try { await cloud.init(); } catch (e) { return G.toast('Sem conexão. Tente de novo.'); }
    if (needLogin()) return;
    const fr = cloud.friends || [];
    if (!fr.length) { G.toast('Adicione um amigo primeiro'); return G.openAddFriend(); }
    const el = $('#qsheet'); const sent = new Set();
    const lab = G.refList(b, c, vs);
    el.innerHTML = '<div class="grab"></div><div class="sheet-head"><div><div class="eyebrow">' + (img ? 'Enviar imagem' : 'Enviar versículo') + '</div><h3>' + esc(lab) + '</h3></div><button class="icon-btn" data-close>✕</button></div><div class="sheet-body">' +
      '<textarea class="inp" id="sf-msg" rows="2" maxlength="500" placeholder="Escreva algo (opcional)"></textarea><div class="send-list">' +
      fr.map((f) => '<button class="conv" data-to="' + f.id + '">' + G.avatarHTML(f.name, f.avatar, 'sm') + '<span class="grow"><b>' + esc(f.name || 'Amigo') + '</b></span><span class="btn sm">Enviar</span></button>').join('') + '</div></div>';
    el.classList.toggle('top', $('#share').classList.contains('open'));
    el.onclick = async (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-close')) return G.popLayer();
      if (t.dataset.to && !sent.has(t.dataset.to)) {
        const body = ($('#sf-msg', el).value || '').trim() || null; const lb = $('.btn', t); lb.textContent = '…';
        try { await cloud.sendMsg(t.dataset.to, { kind: img ? 'imagem' : 'versiculo', body, ref: versePayload(b, c, vs, img) }); sent.add(t.dataset.to); lb.textContent = 'Enviado ✓'; lb.classList.add('ghost'); G.logEvent && G.logEvent('share', { k: b + '.' + c + '.' + vs[0] }); }
        catch (er) { lb.textContent = 'Enviar'; G.toast(er.message); }
      }
    };
    G.openSheetEl(el, () => el.classList.remove('top'));
  };

  /* ---------- abrir pelo link da notificação ---------- */
  G.openSocialFromURL = async (chat, am) => {
    try { await cloud.init(); } catch (e) { return; }
    if (!cloud.user) return G.openAccount();
    if (!cloud.friends.length) await cloud.refresh().catch(() => {});
    if (chat) G.openChat(chat); else if (am) G.openFriends();
  };
})();
