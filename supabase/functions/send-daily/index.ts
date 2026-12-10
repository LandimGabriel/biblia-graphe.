// Bíblia Graphé — envio diário de notificações (versículo do dia, lembrete do plano e aviso de ausência)
// Chamado de hora em hora pelo pg_cron. Autenticação: cabeçalho x-cron-secret (segredo no Vault).
import { createClient } from 'jsr:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const ABBR = ["Gn","Êx","Lv","Nm","Dt","Js","Jz","Rt","1Sm","2Sm","1Rs","2Rs","1Cr","2Cr","Ed","Ne","Et","Jó","Sl","Pv","Ec","Ct","Is","Jr","Lm","Ez","Dn","Os","Jl","Am","Ob","Jn","Mq","Na","Hc","Sf","Ag","Zc","Ml","Mt","Mc","Lc","Jo","At","Rm","1Co","2Co","Gl","Ef","Fp","Cl","1Ts","2Ts","1Tm","2Tm","Tt","Fm","Hb","Tg","1Pe","2Pe","1Jo","2Jo","3Jo","Jd","Ap"];
const VOTD = ["Gn 1.1","Sl 23.1","Jo 3.16","Is 41.10","Fp 4.13","Rm 8.28","Pv 3.5-6","Jr 29.11","Mt 11.28","Sl 46.1","Jo 14.6","Rm 5.8","Ef 2.8-9","2Co 5.17","Gl 2.20","Hb 11.1","Sl 119.105","Js 1.9","Lm 3.22-23","1Pe 5.7","Gn 1.27","Gn 12.2","Gn 15.6","Gn 28.15","Gn 50.20","Êx 14.14","Êx 15.2","Êx 20.3","Êx 33.14","Êx 34.6","Lv 19.18","Nm 6.24-26","Dt 6.5","Dt 7.9","Dt 31.6","Dt 31.8","Js 1.8","Js 24.15","1Sm 16.7","2Sm 22.31","1Cr 16.11","1Cr 16.34","2Cr 7.14","Ne 8.10","Jó 19.25","Jó 42.2","Sl 1.1-2","Sl 4.8","Sl 16.11","Sl 18.2","Sl 19.1","Sl 19.14","Sl 23.4","Sl 27.1","Sl 27.14","Sl 28.7","Sl 32.8","Sl 34.8","Sl 34.18","Sl 37.4","Sl 37.5","Sl 40.1","Sl 42.11","Sl 46.10","Sl 51.10","Sl 55.22","Sl 56.3","Sl 62.1-2","Sl 63.1","Sl 73.26","Sl 84.11","Sl 90.12","Sl 91.1-2","Sl 95.6","Sl 100.4","Sl 103.2","Sl 103.12","Sl 118.24","Sl 119.11","Sl 121.1-2","Sl 127.1","Sl 130.4","Sl 136.1","Sl 139.14","Sl 145.18","Sl 147.3","Pv 4.23","Pv 9.10","Pv 16.3","Pv 16.9","Pv 18.10","Pv 22.6","Ec 3.1","Ec 12.13","Is 9.6","Is 26.3","Is 40.8","Is 40.31","Is 43.2","Is 53.5","Is 55.8-9","Is 55.11","Jr 17.7","Jr 31.3","Jr 33.3","Ez 36.26","Mq 6.8","Mq 7.18","Na 1.7","Hc 2.4","Hc 3.17-18","Sf 3.17","Ml 3.6","Mt 4.4","Mt 5.3","Mt 5.14","Mt 5.16","Mt 6.33","Mt 6.34","Mt 7.7","Mt 11.29","Mt 16.16","Mt 22.37","Mt 28.19","Mt 28.20","Mc 10.45","Mc 12.30","Lc 1.37","Lc 2.11","Lc 9.23","Lc 19.10","Jo 1.1","Jo 1.12","Jo 1.14","Jo 6.35","Jo 8.12","Jo 8.32","Jo 10.10","Jo 10.11","Jo 10.28","Jo 11.25","Jo 13.34","Jo 14.1","Jo 14.27","Jo 15.5","Jo 16.33","Jo 17.3","Jo 20.31","At 1.8","At 2.38","At 4.12","At 16.31","At 17.11","Rm 1.16","Rm 3.23-24","Rm 5.1","Rm 6.23","Rm 8.1","Rm 8.18","Rm 8.31","Rm 8.38-39","Rm 10.9","Rm 10.17","Rm 11.36","Rm 12.1","Rm 12.2","Rm 12.12","Rm 15.13","1Co 1.18","1Co 10.13","1Co 13.4","1Co 13.13","1Co 15.3-4","1Co 15.57","1Co 16.14","2Co 4.17","2Co 5.7","2Co 5.21","2Co 12.9","Gl 5.1","Gl 5.22-23","Gl 6.9","Ef 1.3","Ef 2.10","Ef 3.20","Ef 4.32","Ef 6.10","Fp 1.6","Fp 1.21","Fp 2.3","Fp 3.14","Fp 4.4","Fp 4.6-7","Fp 4.19","Cl 1.15","Cl 3.2","Cl 3.17","Cl 3.23","1Ts 5.16-18","2Ts 3.3","1Tm 1.15","1Tm 2.5","2Tm 1.7","2Tm 3.16","2Tm 4.7","Tt 2.11","Tt 3.5","Hb 4.12","Hb 4.16","Hb 10.23","Hb 11.6","Hb 12.1-2","Hb 13.5","Hb 13.8","Tg 1.5","Tg 1.17","Tg 1.22","Tg 4.8","1Pe 1.3","1Pe 2.9","2Pe 3.9","1Jo 1.9","1Jo 3.1","1Jo 4.8","1Jo 4.19","1Jo 5.13","Jd 1.24-25","Ap 3.20","Ap 21.4","Ap 22.20"];

const NUDGE_HOUR = 19;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });

function localParts(tz: string) {
  let z = tz; try { new Intl.DateTimeFormat('en-CA', { timeZone: z }); } catch { z = 'America/Sao_Paulo'; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: p.year + '-' + p.month + '-' + p.day, hour: parseInt(p.hour, 10) };
}
const dayNumber = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86400000); };
const votdFor = (iso: string) => VOTD[dayNumber(iso) % VOTD.length];
function parseRef(r: string) {
  const m = /^(\S+)\s+(\d+)\.(\d+)(?:-(\d+))?$/.exec(r);
  if (!m) return null; const b = ABBR.indexOf(m[1]); if (b < 0) return null;
  return { b, c: +m[2], v: +m[3], v2: m[4] ? +m[4] : 0 };
}
/* textos do versículo do dia (Bíblia Livre, CC BY), publicados no próprio site do app */
const TEXTS_URL = 'https://bibliagraphe.netlify.app/data/votd-textos.json';
let TEXTS: Record<string, string> | null = null;
async function texts() {
  if (TEXTS) return TEXTS;
  try { const r = await fetch(TEXTS_URL); if (r.ok) TEXTS = await r.json(); } catch { /* tenta de novo na próxima execução */ }
  return TEXTS || {};
}

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: cfg, error } = await sb.rpc('get_push_config');
  if (error || !cfg) return json({ erro: 'configuração indisponível' }, 500);
  if (req.headers.get('x-cron-secret') !== cfg.cron) return json({ erro: 'não autorizado' }, 401);
  const body = await req.json().catch(() => ({}));
  webpush.setVapidDetails(cfg.subject, cfg.public, cfg.private);
  const { data: subs, error: subErr } = await sb.from('push_subscriptions').select('*').eq('active', true);
  if (subErr) return json({ erro: 'leitura das inscrições: ' + subErr.message }, 500);
  const cache: Record<string, string> = {};
  let sent = 0, disabled = 0, nudged = 0;
  // deno-lint-ignore no-explicit-any
  const push = async (s: any, payload: Record<string, string>) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 6 * 3600 });
      return true;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { disabled++; s.active = 'no'; await sb.from('push_subscriptions').update({ active: false }).eq('id', s.id); }
      return false;
    }
  };
  for (const s of subs || []) {
    const { date, hour } = localParts(s.tz);
    /* aviso de ausência: no 2º dia sem abrir o app e depois a cada 3 dias (até 30 dias), às 19h */
    if (!body.force && hour === NUDGE_HOUR && s.last_seen && s.last_nudge !== date) {
      const away = dayNumber(date) - dayNumber(s.last_seen);
      if (away >= 2 && away <= 30 && (away - 2) % 3 === 0) {
        if (await push(s, { title: 'Já leu a Bíblia hoje?', body: 'Separe alguns minutos com a Palavra. Toque para continuar de onde parou.', url: './', tag: 'graphe-ausencia' })) {
          nudged++; await sb.from('push_subscriptions').update({ last_nudge: date }).eq('id', s.id);
        }
      }
    }
    if (s.active === 'no') continue;
    if (!body.force && (hour !== s.hour || s.last_sent === date)) continue;
    let title = '', text = '', url = './';
    if (s.want_verse) {
      const ref = votdFor(date); const p = parseRef(ref);
      if (p) {
        if (!(ref in cache)) cache[ref] = (await texts())[ref] || '';
        title = 'Versículo do dia · ' + ref;
        text = cache[ref] ? '“' + cache[ref] + '”' : 'Toque para ler o versículo de hoje.';
        url = './?r=' + p.b + '.' + p.c + '.' + p.v;
      }
    }
    if (s.want_plan && s.plan_start && s.plan_days) {
      const day = dayNumber(date) - dayNumber(s.plan_start) + 1;
      if (day >= 1 && day <= s.plan_days) {
        const line = 'Plano: dia ' + day + ' de ' + s.plan_days + (s.plan_name ? ' · ' + s.plan_name : '');
        if (title) text += '\n' + line; else { title = 'Sua leitura de hoje'; text = line; url = './?tab=planos'; }
      }
    }
    if (!title) continue;
    if (await push(s, { title, body: text, url, tag: 'graphe-diario' })) {
      sent++; await sb.from('push_subscriptions').update({ last_sent: date }).eq('id', s.id);
    }
  }
  return json({ sent, nudged, disabled, total: (subs || []).length });
});
