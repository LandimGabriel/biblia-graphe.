// Bíblia Graphé — aviso para todos os aparelhos com notificação ligada (ex.: versão nova do app)
// Uso manual: POST com cabeçalho x-cron-secret e corpo { title, body, url?, tag? }.
import { createClient } from 'jsr:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cfg, error } = await sb.rpc('get_push_config');
  if (error || !cfg) return json({ erro: 'configuração indisponível' }, 500);
  if (req.headers.get('x-cron-secret') !== cfg.cron) return json({ erro: 'não autorizado' }, 401);
  const b = await req.json().catch(() => ({}));
  if (!b.title || !b.body) return json({ erro: 'faltam title e body' }, 400);
  webpush.setVapidDetails(cfg.subject, cfg.public, cfg.private);
  const { data: subs, error: e2 } = await sb.from('push_subscriptions').select('id, endpoint, p256dh, auth').eq('active', true);
  if (e2) return json({ erro: e2.message }, 500);
  const payload = JSON.stringify({ title: String(b.title).slice(0, 80), body: String(b.body).slice(0, 240), url: b.url || './', tag: b.tag || 'graphe-aviso' });
  let sent = 0, disabled = 0;
  for (const s of subs || []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { disabled++; await sb.from('push_subscriptions').update({ active: false }).eq('id', s.id); }
    }
  }
  return json({ sent, disabled, total: (subs || []).length });
});
