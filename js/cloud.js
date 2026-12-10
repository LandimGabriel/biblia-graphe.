/* Bíblia Graphé — conta, amigos, encorajamentos e notificações (Supabase) */
'use strict';
(function () {
  const C = window.GRAPHE_CONFIG || {};
  const cloud = (G.cloud = { client: null, user: null, profile: null, friends: [], enc: [], loading: null });
  cloud.available = () => !!(C.supabaseUrl && C.supabaseKey);
  cloud.hasSession = () => { try { return !!localStorage.getItem('graphe-auth'); } catch (e) { return false; } };

  const loadLib = () => new Promise((res, rej) => {
    if (window.supabase && window.supabase.createClient) return res();
    const s = document.createElement('script'); s.src = C.supabaseLib; s.async = true;
    s.onload = () => res(); s.onerror = () => rej(new Error('Sem conexão com o servidor')); document.head.appendChild(s);
  });

  cloud.init = () => {
    if (!cloud.available()) return Promise.reject(new Error('Servidor não configurado'));
    if (cloud.client) return Promise.resolve(cloud.client);
    if (cloud.loading) return cloud.loading;
    cloud.loading = (async () => {
      await loadLib();
      cloud.client = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'graphe-auth' } });
      const { data } = await cloud.client.auth.getSession();
      cloud.user = data && data.session ? data.session.user : null;
      cloud.client.auth.onAuthStateChange((ev, session) => {
        const was = cloud.user && cloud.user.id; cloud.user = session ? session.user : null;
        if (ev === 'SIGNED_OUT') { cloud.profile = null; cloud.friends = []; cloud.enc = []; cloud.requests = []; cloud.unread = {}; cloud.last = {}; cloud.stopLive && cloud.stopLive(); if (G.switchUser('')) G.afterUserSwitch && G.afterUserSwitch(); }
        if (ev === 'PASSWORD_RECOVERY') G.openAccount && G.openAccount('nova-senha');
        if ((cloud.user && cloud.user.id) !== was) cloud.refresh().finally(() => G.onCloudChange && G.onCloudChange());
      });
      if (cloud.user) await cloud.refresh();
      return cloud.client;
    })().catch((e) => { cloud.loading = null; throw e; });
    return cloud.loading;
  };

  const msg = (e) => {
    const m = String((e && e.message) || e || '');
    if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
    if (/already registered|already been registered/i.test(m)) return 'Este e-mail já tem conta. Entre com sua senha.';
    if (/Password should be at least/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/Email not confirmed/i.test(m)) return 'Confirme seu e-mail pelo link que enviamos e tente de novo.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Aguarde alguns minutos.';
    if (/valid email|invalid email/i.test(m)) return 'Digite um e-mail válido.';
    if (/fetch|network|conex/i.test(m)) return 'Sem conexão. Verifique a internet.';
    return m || 'Algo deu errado. Tente de novo.';
  };
  cloud.errorText = msg;

  cloud.signUp = async (name, email, password) => {
    await cloud.init();
    const { data, error } = await cloud.client.auth.signUp({ email, password, options: { data: { name } } });
    if (error) throw new Error(msg(error));
    if (!data.session) return { confirm: true };
    cloud.user = data.user; await cloud.refresh();
    if (cloud.profile && !cloud.profile.name && name) await cloud.client.from('profiles').update({ name }).eq('id', cloud.user.id);
    return {};
  };
  cloud.signIn = async (email, password) => {
    await cloud.init();
    const { data, error } = await cloud.client.auth.signInWithPassword({ email, password });
    if (error) throw new Error(msg(error));
    cloud.user = data.user; await cloud.refresh(); return {};
  };
  cloud.signOut = async () => { if (!cloud.client) return; await cloud.sync().catch(() => {}); await cloud.client.auth.signOut(); cloud.user = null; cloud.profile = null; cloud.friends = []; if (G.switchUser('')) G.afterUserSwitch && G.afterUserSwitch(); };
  cloud.resetPassword = async (email) => {
    await cloud.init();
    const { error } = await cloud.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) throw new Error(msg(error));
  };
  cloud.updatePassword = async (password) => {
    const { error } = await cloud.client.auth.updateUser({ password }); if (error) throw new Error(msg(error));
  };

  cloud.refresh = async () => {
    if (!cloud.client || !cloud.user) return;
    const uid = cloud.user.id;
    if (G.switchUser(uid)) G.afterUserSwitch && G.afterUserSwitch();
    const p = await cloud.client.from('profiles').select('*').eq('id', uid).maybeSingle();
    cloud.profile = p.data || null;
    /* a foto fica guardada por conta; a da nuvem vale mais que a do aparelho */
    if (cloud.profile && cloud.profile.avatar) { if (G.user.avatar !== cloud.profile.avatar) { G.user.avatar = cloud.profile.avatar; G.saveUser(true); } }
    else if (cloud.profile && G.user.avatar && G.userUid === uid) cloud.setAvatar(G.user.avatar).catch(() => {});
    const fr = await cloud.client.from('friendships').select('friend_id').eq('user_id', uid).eq('active', true);
    const ids = (fr.data || []).map((x) => x.friend_id);
    if (ids.length) {
      const fp = await cloud.client.from('profiles').select('id,name,username,avatar,streak,best_streak,days_year,last_active,plan_name,plan_done,plan_total').in('id', ids);
      cloud.friends = (fp.data || []).sort((a, b) => (b.streak || 0) - (a.streak || 0));
    } else cloud.friends = [];
    cloud.enc = [];
    await Promise.all([cloud.loadRequests().catch(() => {}), cloud.loadInbox().catch(() => {})]);
    cloud.startLive && cloud.startLive();
    cloud.sync().catch(() => {});
    if (cloud.pendingInvite) { const code = cloud.pendingInvite; cloud.pendingInvite = null; cloud.acceptInvite(code).then((r) => G.toast(r.ok ? 'Agora você e ' + (r.nome || 'seu amigo') + ' são amigos na Graphé' : r.erro, 3500)).catch(() => {}); }
    cloud.syncProfile();
  };
  cloud.friendName = (id) => { const f = cloud.friends.find((x) => x.id === id); return (f && f.name) || 'Um amigo'; };

  cloud.syncProfile = G.debounce(async () => {
    if (!cloud.client || !cloud.user || !G.stats) return;
    const s = G.stats(); const plan = G.planSummary ? G.planSummary() : null;
    const row = { streak: s.streak, best_streak: s.best, days_year: s.daysYear, last_active: G.todayISO(), plan_name: plan ? plan.name : null, plan_done: plan ? plan.done : null, plan_total: plan ? plan.total : null, updated_at: new Date().toISOString() };
    const { data } = await cloud.client.from('profiles').update(row).eq('id', cloud.user.id).select().maybeSingle();
    if (data) cloud.profile = data;
  }, 1500);
  cloud.setAvatar = async (avatar) => {
    await cloud.init(); if (!cloud.user) return;
    const { data, error } = await cloud.client.from('profiles').update({ avatar }).eq('id', cloud.user.id).select().maybeSingle();
    if (error) throw new Error(msg(error)); if (data) cloud.profile = data;
  };
  cloud.setName = async (name) => {
    const { data, error } = await cloud.client.from('profiles').update({ name }).eq('id', cloud.user.id).select().maybeSingle();
    if (error) throw new Error(msg(error)); cloud.profile = data;
  };
  cloud.acceptInvite = async (code) => {
    await cloud.init();
    if (!cloud.user) { cloud.pendingInvite = code; return { ok: false, erro: 'Entre na sua conta para aceitar o convite' }; }
    const { data, error } = await cloud.client.rpc('aceitar_convite', { code });
    if (error) throw new Error(msg(error));
    if (data && data.ok) await cloud.refresh();
    return data || { ok: false, erro: 'Convite inválido' };
  };
  cloud.removeFriend = async (fid) => { await cloud.client.rpc('remove_friend', { fid }); await cloud.refresh(); };
  cloud.encourage = async (toId, kind) => {
    const { error } = await cloud.client.from('encouragements').insert({ from_id: cloud.user.id, to_id: toId, kind });
    if (error) throw new Error(msg(error));
    G.user.stats.enc = (G.user.stats.enc || 0) + 1; G.saveUser();
  };
  cloud.markSeen = async (ids) => {
    if (!ids.length || !cloud.client) return;
    await cloud.client.from('encouragements').update({ seen: true }).in('id', ids);
    cloud.enc.forEach((e) => { if (ids.includes(e.id)) e.seen = true; });
  };
  cloud.inviteLink = () => (cloud.profile ? location.origin + location.pathname.replace(/index\.html$/, '') + '?convite=' + cloud.profile.invite_code : '');

  /* ---------- notificações ---------- */
  const b64ToBytes = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
  cloud.isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  cloud.isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  cloud.pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!C.vapidPublicKey;
  cloud.pushOn = () => !!(G.settings.push && G.settings.push.on);

  const saveSub = async (sub) => {
    await cloud.init();
    const j = sub.toJSON(); const p = G.settings.push || {}; const plan = G.planSummary ? G.planSummary() : null;
    let tz = 'America/Sao_Paulo'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
    const { error } = await cloud.client.rpc('save_push_sub', {
      p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_tz: tz, p_hour: p.hour == null ? 7 : p.hour,
      p_want_verse: p.verse !== false, p_want_plan: p.plan !== false,
      p_plan_name: plan ? plan.name : null, p_plan_start: plan ? plan.start : null, p_plan_days: plan ? plan.total : null,
      p_want_msgs: p.msgs !== false,
    });
    if (error) throw new Error(msg(error));
  };
  cloud.enablePush = async (opts = {}) => {
    if (!cloud.pushSupported()) throw new Error(cloud.isIOS() && !cloud.isStandalone() ? 'No iPhone, instale o app primeiro: toque em Compartilhar e em "Adicionar à Tela de Início". Depois abra pelo ícone e ative aqui.' : 'Este navegador não aceita notificações.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('Permissão negada. Libere as notificações da Graphé nas configurações do aparelho.');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(C.vapidPublicKey) });
    G.settings.push = Object.assign({ on: true, hour: 7, verse: true, plan: true }, G.settings.push || {}, opts, { on: true });
    G.saveSettings(); await saveSub(sub);
    try { reg.showNotification('Notificações ativadas', { body: 'Você vai receber o versículo do dia às ' + G.settings.push.hour + 'h.', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: 'graphe-ok' }); } catch (e) {}
  };
  cloud.updatePush = async () => {
    if (!cloud.pushOn() || !cloud.pushSupported()) return;
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await saveSub(sub); } catch (e) {}
  };
  /* presença: avisa o servidor que o app foi aberto hoje (base do aviso de ausência) */
  cloud.pingPresence = async () => {
    if (!cloud.pushOn() || !cloud.pushSupported()) return;
    const d = new Date(); const today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (G.settings.pingDay === today) return;
    try {
      const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (!sub) return;
      await cloud.init(); const { error } = await cloud.client.rpc('push_ping', { p_endpoint: sub.endpoint });
      if (!error) { G.settings.pingDay = today; G.saveSettings(); }
    } catch (e) {}
  };
  cloud.disablePush = async () => {
    try {
      const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription();
      if (sub) { const ep = sub.endpoint; await sub.unsubscribe(); await cloud.init(); await cloud.client.rpc('disable_push_subscription', { p_endpoint: ep }); }
    } catch (e) {}
    G.settings.push = Object.assign({}, G.settings.push || {}, { on: false }); G.saveSettings();
  };
})();
