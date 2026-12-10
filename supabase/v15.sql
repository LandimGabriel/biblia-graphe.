-- Bíblia Graphé 1.5 — já aplicado no Supabase (registro)
-- 1) as funções de envio (service role) precisam ler as inscrições, perfis e mensagens
grant select, update on public.push_subscriptions to service_role;
grant select on public.profiles, public.messages to service_role;

-- 2) aviso de ausência: último dia em que o app foi aberto e último aviso enviado
alter table public.push_subscriptions add column if not exists last_seen date default ((now() at time zone 'America/Sao_Paulo')::date);
alter table public.push_subscriptions add column if not exists last_nudge date;
create or replace function public.push_ping(p_endpoint text)
returns void language sql security definer set search_path to '' as $$
  update public.push_subscriptions
     set last_seen = (now() at time zone coalesce(nullif(tz, ''), 'America/Sao_Paulo'))::date
   where endpoint = p_endpoint and active;
$$;
revoke all on function public.push_ping(text) from public;
grant execute on function public.push_ping(text) to anon, authenticated;

-- 3) aviso de ausência pausado até a 1.5 ser publicada (o app novo marca a presença ao abrir)
alter table public.push_subscriptions alter column last_seen drop default;
update public.push_subscriptions set last_seen = null where last_seen is not null;
