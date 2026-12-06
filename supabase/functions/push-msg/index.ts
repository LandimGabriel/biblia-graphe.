// Bíblia Graphé — aviso imediato de mensagem nova ou pedido de amizade.
// Chamado pelo próprio banco (gatilho com pg_net). Autenticação: cabeçalho x-cron-secret (segredo no Vault).
import { createClient } from 'jsr:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const ABBR = ["Gn","Êx","Lv","Nm","Dt","Js","Jz","Rt","1Sm","2Sm","1Rs","2Rs","1Cr","2Cr","Ed","Ne","Et","Jó","Sl","Pv","Ec","Ct","Is","Jr","Lm","Ez","Dn","Os","Jl","Am","Ob","Jn","Mq","Na","Hc","Sf","Ag","Zc","Ml","Mt","Mc","Lc","Jo","At","Rm","1Co","2Co","Gl","Ef","Fp","Cl","1Ts","2Ts","1Tm","2Tm","Tt","Fm","Hb","Tg","1Pe","2Pe","1Jo","2Jo","3Jo","Jd","Ap"];
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const refLabel = (r: { b: number; c: number; vs?: number[] }) => {
  const vs = (r.vs || []).slice().sort((a, b) => a - b);
  return (ABBR[r.b] || '') + ' ' + r.c + (vs.length ? '.' + vs[0] + (vs.length > 1 ? '-' + vs[vs.length - 1] : '') : '');
};

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cfg, error } = await sb.rpc('get_push_config');
  if (error || !cfg) return json({ erro: 'configuração indisponível' }, 500);
  if (req.headers.get('x-cron-secret') !== cfg.cron) return json({ erro: 'não autorizado' }, 401);
  const body = await req.json().catch(() => ({}));
  const to = String(body.para || ''), from = String(body.de || '');
  if (!to || !from) return json({ erro: 'faltam dados' }, 400);
  const { data: sender } = await sb.from('profiles').select('name').eq('id', from).maybeSingle();
  const name = (sender && sender.name) || 'Um amigo';
  let title = name, text = '', url = './?chat=' + from, tag = 'chat-' + from;
  if (body.tipo === 'pedido') {
    title = 'Pedido de amizade'; text = name + ' quer ser seu amigo na Bíblia Graphé.'; url = './?amigos=1'; tag = 'pedido-' + from;
  } else {
    const { data: m } = await sb.from('messages').select('kind, body, ref').eq('id', body.id).maybeSingle();
    if (!m) return json({ ok: true, enviados: 0 });
    if (m.kind === 'texto') text = cut(m.body || '', 140);
    else if (m.kind === 'versiculo') text = 'Versículo ' + refLabel(m.ref || {}) + (m.ref && m.ref.txt ? ': ' + cut(m.ref.txt, 110) : '');
    else text = 'Imagem de ' + refLabel(m.ref || {});
  }
  webpush.setVapidDetails(cfg.subject, cfg.public, cfg.private);
  const { data: subs } = await sb.from('push_subscriptions').select('id, endpoint, p256dh, auth').eq('user_id', to).eq('active', true).eq('want_msgs', true);
  let sent = 0;
  for (const s of subs || []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title, body: text, url, tag }), { TTL: 86400, urgency: 'high' });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from('push_subscriptions').update({ active: false }).eq('id', s.id);
    }
  }
  return json({ ok: true, enviados: sent });
});
