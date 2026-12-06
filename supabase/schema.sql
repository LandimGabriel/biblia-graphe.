-- Bíblia Graphé — banco de dados (Supabase)
-- Perfis, amigos, encorajamentos e inscrições de notificação.
-- Segredos (chaves VAPID e segredo do agendador) ficam no Vault, fora deste arquivo.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- ---------- perfis ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 60),
  invite_code text not null unique default substr(md5(random()::text || clock_timestamp()::text), 1, 8),
  streak int not null default 0,
  best_streak int not null default 0,
  days_year int not null default 0,
  last_active date,
  plan_name text check (char_length(plan_name) <= 80),
  plan_done int,
  plan_total int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- ---------- amizades (sempre em pares: A→B e B→A) ----------
create table if not exists public.friendships (
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);
alter table public.friendships enable row level security;
create index if not exists friendships_friend_idx on public.friendships(friend_id);

-- ---------- encorajamentos ----------
create table if not exists public.encouragements (
  id bigint generated always as identity primary key,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('orando', 'firme', 'parabens')),
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.encouragements enable row level security;
create index if not exists encouragements_to_idx on public.encouragements(to_id, created_at desc);
create index if not exists encouragements_from_idx on public.encouragements(from_id);

-- ---------- inscrições de notificação (só acessadas por funções) ----------
create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  tz text not null default 'America/Sao_Paulo',
  hour int not null default 7 check (hour between 0 and 23),
  want_verse boolean not null default true,
  want_plan boolean not null default true,
  plan_name text,
  plan_start date,
  plan_days int,
  active boolean not null default true,
  last_sent date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);

-- ---------- funções auxiliares ----------
create or replace function public.is_friend(other uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.friendships f where f.user_id = (select auth.uid()) and f.friend_id = other and f.active);
$$;

-- perfil criado automaticamente no cadastro
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(left(new.raw_user_meta_data->>'name', 60), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- políticas ----------
create policy "perfil: ver o próprio e os dos amigos" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_friend(id));
create policy "perfil: editar o próprio" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "amizades: ver as próprias" on public.friendships for select to authenticated
  using (user_id = (select auth.uid()));

create policy "encorajamentos: ver enviados e recebidos" on public.encouragements for select to authenticated
  using (to_id = (select auth.uid()) or from_id = (select auth.uid()));
create policy "encorajamentos: enviar a amigos" on public.encouragements for insert to authenticated
  with check (from_id = (select auth.uid()) and public.is_friend(to_id));
create policy "encorajamentos: marcar como visto" on public.encouragements for update to authenticated
  using (to_id = (select auth.uid())) with check (to_id = (select auth.uid()));

-- ---------- convites de amizade ----------
create or replace function public.accept_invite(code text)
returns json language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); other public.profiles%rowtype;
begin
  if me is null then raise exception 'login necessário'; end if;
  select * into other from public.profiles where invite_code = lower(trim(code));
  if not found then return json_build_object('ok', false, 'erro', 'Convite não encontrado'); end if;
  if other.id = me then return json_build_object('ok', false, 'erro', 'Esse é o seu próprio convite'); end if;
  insert into public.friendships (user_id, friend_id, active) values (me, other.id, true), (other.id, me, true)
    on conflict (user_id, friend_id) do update set active = true;
  return json_build_object('ok', true, 'nome', other.name);
end;
$$;

create or replace function public.remove_friend(fid uuid)
returns void language sql security definer set search_path = '' as $$
  update public.friendships set active = false
  where (user_id = (select auth.uid()) and friend_id = fid) or (user_id = fid and friend_id = (select auth.uid()));
$$;

-- ---------- notificações ----------
create or replace function public.save_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_tz text, p_hour int,
  p_want_verse boolean, p_want_plan boolean, p_plan_name text, p_plan_start date, p_plan_days int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_endpoint is null or p_endpoint !~ '^https://' or char_length(p_endpoint) > 1000 then raise exception 'endpoint inválido'; end if;
  insert into public.push_subscriptions as s (user_id, endpoint, p256dh, auth, tz, hour, want_verse, want_plan, plan_name, plan_start, plan_days, active)
  values ((select auth.uid()), p_endpoint, p_p256dh, p_auth, coalesce(nullif(p_tz, ''), 'America/Sao_Paulo'), coalesce(p_hour, 7),
          coalesce(p_want_verse, true), coalesce(p_want_plan, true), left(p_plan_name, 80), p_plan_start, p_plan_days, true)
  on conflict (endpoint) do update set
    user_id = coalesce(excluded.user_id, s.user_id), p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz, hour = excluded.hour,
    want_verse = excluded.want_verse, want_plan = excluded.want_plan, plan_name = excluded.plan_name,
    plan_start = excluded.plan_start, plan_days = excluded.plan_days, active = true, updated_at = now();
end;
$$;

create or replace function public.disable_push_subscription(p_endpoint text)
returns void language sql security definer set search_path = '' as $$
  update public.push_subscriptions set active = false, updated_at = now() where endpoint = p_endpoint;
$$;

-- configuração lida apenas pela função de envio (service_role)
create or replace function public.get_push_config()
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'public', (select decrypted_secret from vault.decrypted_secrets where name = 'graphe_vapid_public'),
    'private', (select decrypted_secret from vault.decrypted_secrets where name = 'graphe_vapid_private'),
    'cron', (select decrypted_secret from vault.decrypted_secrets where name = 'graphe_cron_secret'),
    'subject', 'mailto:bibliagraphe@gmail.com');
$$;

-- ---------- permissões ----------
revoke execute on function public.get_push_config() from public, anon, authenticated;
grant execute on function public.get_push_config() to service_role;
revoke execute on function public.accept_invite(text) from public, anon;
grant execute on function public.accept_invite(text) to authenticated;
revoke execute on function public.remove_friend(uuid) from public, anon;
grant execute on function public.remove_friend(uuid) to authenticated;
revoke execute on function public.is_friend(uuid) from public, anon;
grant execute on function public.is_friend(uuid) to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.save_push_subscription(text, text, text, text, int, boolean, boolean, text, date, int) to anon, authenticated;
grant execute on function public.disable_push_subscription(text) to anon, authenticated;

-- ---------- agendamento (já aplicado no projeto) ----------
-- Segredos no Vault: graphe_vapid_public, graphe_vapid_private, graphe_cron_secret
-- select cron.schedule('graphe-envio-diario', '2 * * * *', $job$
--   select net.http_post(url := 'https://<projeto>.supabase.co/functions/v1/send-daily',
--     headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',
--       (select decrypted_secret from vault.decrypted_secrets where name = 'graphe_cron_secret')),
--     body := '{}'::jsonb, timeout_milliseconds := 55000);
-- $job$);

-- 1.3.1: foto de perfil e permissões de tabela (o projeto não concede permissões por padrão)
alter table public.profiles add column if not exists avatar text;
alter table public.profiles add constraint profiles_avatar_tamanho check (avatar is null or length(avatar) < 60000) not valid;
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant update (name, avatar, streak, best_streak, days_year, last_active, plan_name, plan_done, plan_total, updated_at) on public.profiles to authenticated;
grant select on public.friendships to authenticated;
grant select, insert on public.encouragements to authenticated;
grant update (seen) on public.encouragements to authenticated;
