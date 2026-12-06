-- Bíblia Graphé 1.4: nome de usuário, pedidos de amizade, bloqueio, conversas, sincronização e aviso de mensagens

-- ---------- nome de usuário ----------
alter table public.profiles add column if not exists username text;
create unique index if not exists profiles_username_key on public.profiles (lower(username));
alter table public.profiles drop constraint if exists profiles_username_formato;
alter table public.profiles add constraint profiles_username_formato check (username is null or username ~ '^[a-z0-9_.]{3,20}$');

-- ---------- bloqueios e pedidos de amizade ----------
create table if not exists public.blocks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked_id), check (user_id <> blocked_id)
);
alter table public.blocks enable row level security;
create index if not exists blocks_blocked_idx on public.blocks(blocked_id);
create policy "bloqueios: ver os próprios" on public.blocks for select to authenticated using (user_id = (select auth.uid()));

create table if not exists public.friend_requests (
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id), check (from_id <> to_id)
);
alter table public.friend_requests enable row level security;
create index if not exists friend_requests_to_idx on public.friend_requests(to_id);
create policy "pedidos: ver enviados e recebidos" on public.friend_requests for select to authenticated
  using (from_id = (select auth.uid()) or to_id = (select auth.uid()));

create or replace function public.is_blocked(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.blocks x where (x.user_id = a and x.blocked_id = b) or (x.user_id = b and x.blocked_id = a));
$$;

create or replace function public.norm(t text)
returns text language sql immutable set search_path = '' as $$
  select translate(lower(coalesce(t, '')), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn');
$$;

create or replace function public.set_username(u text)
returns json language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); v text := lower(trim(regexp_replace(coalesce(u, ''), '^@', '')));
begin
  if me is null then raise exception 'login necessário'; end if;
  if v !~ '^[a-z0-9_.]{3,20}$' then return json_build_object('ok', false, 'erro', 'Use de 3 a 20 caracteres: letras sem acento, números, ponto ou _'); end if;
  if exists (select 1 from public.profiles where lower(username) = v and id <> me) then return json_build_object('ok', false, 'erro', 'Esse nome de usuário já está em uso'); end if;
  update public.profiles set username = v, updated_at = now() where id = me;
  return json_build_object('ok', true, 'username', v);
exception when unique_violation then
  return json_build_object('ok', false, 'erro', 'Esse nome de usuário já está em uso');
end;
$$;

create or replace function public.search_users(q text)
returns table (id uuid, name text, username text, avatar text, status text)
language sql stable security definer set search_path = '' as $$
  with me as (select (select auth.uid()) as uid),
       t as (select public.norm(trim(regexp_replace(coalesce(q, ''), '^@', ''))) as s)
  select p.id, p.name, p.username, p.avatar,
    case when exists (select 1 from public.friendships f where f.user_id = me.uid and f.friend_id = p.id and f.active) then 'amigo'
         when exists (select 1 from public.friend_requests r where r.from_id = me.uid and r.to_id = p.id) then 'enviado'
         when exists (select 1 from public.friend_requests r where r.to_id = me.uid and r.from_id = p.id) then 'recebido'
         else 'nenhum' end
  from public.profiles p, me, t
  where me.uid is not null and p.id <> me.uid and char_length(t.s) >= 3
    and not public.is_blocked(me.uid, p.id)
    and (starts_with(lower(coalesce(p.username, '')), t.s) or p.invite_code = t.s or strpos(public.norm(p.name), t.s) > 0)
  order by (lower(coalesce(p.username, '')) = t.s) desc, starts_with(lower(coalesce(p.username, '')), t.s) desc, p.name
  limit 15;
$$;

create or replace function public.send_friend_request(target uuid)
returns json language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); other public.profiles%rowtype;
begin
  if me is null then raise exception 'login necessário'; end if;
  if target = me then return json_build_object('ok', false, 'erro', 'Esse é você'); end if;
  select * into other from public.profiles where id = target;
  if not found then return json_build_object('ok', false, 'erro', 'Usuário não encontrado'); end if;
  if public.is_blocked(me, target) then return json_build_object('ok', false, 'erro', 'Não foi possível enviar o pedido'); end if;
  if exists (select 1 from public.friendships where user_id = me and friend_id = target and active) then
    return json_build_object('ok', true, 'status', 'amigos', 'nome', other.name);
  end if;
  if exists (select 1 from public.friend_requests where from_id = target and to_id = me) then
    insert into public.friendships (user_id, friend_id, active) values (me, target, true), (target, me, true)
      on conflict (user_id, friend_id) do update set active = true;
    delete from public.friend_requests where (from_id = target and to_id = me) or (from_id = me and to_id = target);
    return json_build_object('ok', true, 'status', 'amigos', 'nome', other.name);
  end if;
  if (select count(*) from public.friend_requests where from_id = me) >= 40 then
    return json_build_object('ok', false, 'erro', 'Você tem muitos pedidos sem resposta. Aguarde alguns serem aceitos.');
  end if;
  insert into public.friend_requests (from_id, to_id) values (me, target) on conflict do nothing;
  return json_build_object('ok', true, 'status', 'enviado', 'nome', other.name);
end;
$$;

create or replace function public.respond_friend_request(other uuid, accept boolean)
returns json language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); found_req boolean;
begin
  if me is null then raise exception 'login necessário'; end if;
  delete from public.friend_requests where from_id = other and to_id = me returning true into found_req;
  if not coalesce(found_req, false) then return json_build_object('ok', false, 'erro', 'Pedido não encontrado'); end if;
  if accept and not public.is_blocked(me, other) then
    insert into public.friendships (user_id, friend_id, active) values (me, other, true), (other, me, true)
      on conflict (user_id, friend_id) do update set active = true;
  end if;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.cancel_friend_request(other uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.friend_requests where from_id = (select auth.uid()) and to_id = other;
$$;

create or replace function public.list_friend_requests()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(x order by x.created_at desc), '[]'::json) from (
    select p.id, p.name, p.username, p.avatar, 'recebido' as dir, r.created_at
      from public.friend_requests r join public.profiles p on p.id = r.from_id where r.to_id = (select auth.uid())
    union all
    select p.id, p.name, p.username, p.avatar, 'enviado' as dir, r.created_at
      from public.friend_requests r join public.profiles p on p.id = r.to_id where r.from_id = (select auth.uid())
  ) x;
$$;

create or replace function public.block_user(target uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null or target = me then return; end if;
  insert into public.blocks (user_id, blocked_id) values (me, target) on conflict do nothing;
  update public.friendships set active = false where (user_id = me and friend_id = target) or (user_id = target and friend_id = me);
  delete from public.friend_requests where (from_id = me and to_id = target) or (from_id = target and to_id = me);
end;
$$;

create or replace function public.unblock_user(target uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.blocks where user_id = (select auth.uid()) and blocked_id = target;
$$;

create or replace function public.list_blocked()
returns json language sql stable security definer set search_path = '' as $$
  select coalesce(json_agg(json_build_object('id', p.id, 'name', p.name, 'username', p.username)), '[]'::json)
  from public.blocks b join public.profiles p on p.id = b.blocked_id where b.user_id = (select auth.uid());
$$;

-- o convite por link/QR também respeita bloqueios
create or replace function public.accept_invite(code text)
returns json language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); other public.profiles%rowtype;
begin
  if me is null then raise exception 'login necessário'; end if;
  select * into other from public.profiles where invite_code = lower(trim(code)) or lower(username) = lower(trim(regexp_replace(code, '^@', '')));
  if not found then return json_build_object('ok', false, 'erro', 'Convite não encontrado'); end if;
  if other.id = me then return json_build_object('ok', false, 'erro', 'Esse é o seu próprio convite'); end if;
  if public.is_blocked(me, other.id) then return json_build_object('ok', false, 'erro', 'Não foi possível aceitar o convite'); end if;
  insert into public.friendships (user_id, friend_id, active) values (me, other.id, true), (other.id, me, true)
    on conflict (user_id, friend_id) do update set active = true;
  delete from public.friend_requests where (from_id = me and to_id = other.id) or (from_id = other.id and to_id = me);
  return json_build_object('ok', true, 'nome', other.name);
end;
$$;

-- ---------- conversas ----------
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'texto' check (kind in ('texto', 'versiculo', 'imagem')),
  body text check (char_length(body) <= 2000),
  ref jsonb check (ref is null or pg_column_size(ref) < 8000),
  reaction text check (reaction is null or reaction in ('orando', 'amo', 'amem', 'gloria')),
  seen boolean not null default false,
  created_at timestamptz not null default now(),
  check (from_id <> to_id),
  check (body is not null or ref is not null)
);
alter table public.messages enable row level security;
create index if not exists messages_to_idx on public.messages(to_id, created_at desc);
create index if not exists messages_from_idx on public.messages(from_id, created_at desc);
create policy "mensagens: ver as próprias" on public.messages for select to authenticated
  using (from_id = (select auth.uid()) or to_id = (select auth.uid()));
create policy "mensagens: enviar a amigos" on public.messages for insert to authenticated
  with check (from_id = (select auth.uid()) and public.is_friend(to_id));
create policy "mensagens: marcar como lida e reagir" on public.messages for update to authenticated
  using (to_id = (select auth.uid())) with check (to_id = (select auth.uid()));
create policy "mensagens: apagar as próprias" on public.messages for delete to authenticated
  using (from_id = (select auth.uid()));

-- encorajamentos antigos viram mensagens
insert into public.messages (from_id, to_id, kind, body, seen, created_at)
select e.from_id, e.to_id, 'texto',
  case e.kind when 'orando' then '🙏 Estou orando por você' when 'firme' then '💪 Continue firme!' else '🎉 Parabéns pela sequência!' end,
  e.seen, e.created_at
from public.encouragements e
where not exists (select 1 from public.messages m where m.from_id = e.from_id and m.to_id = e.to_id and m.created_at = e.created_at);

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ---------- sincronização de grifos, anotações, favoritos e leitura ----------
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 3000000),
  updated_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
create policy "dados: ver os próprios" on public.user_data for select to authenticated using (user_id = (select auth.uid()));
create policy "dados: criar os próprios" on public.user_data for insert to authenticated with check (user_id = (select auth.uid()));
create policy "dados: alterar os próprios" on public.user_data for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := clock_timestamp(); return new; end; $$;
drop trigger if exists user_data_touch on public.user_data;
create trigger user_data_touch before update on public.user_data for each row execute function public.touch_updated_at();

-- ---------- aviso de mensagens e pedidos (push) ----------
alter table public.push_subscriptions add column if not exists want_msgs boolean not null default true;
drop function if exists public.save_push_subscription(text, text, text, text, int, boolean, boolean, text, date, int);
create or replace function public.save_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_tz text, p_hour int,
  p_want_verse boolean, p_want_plan boolean, p_plan_name text, p_plan_start date, p_plan_days int, p_want_msgs boolean default true)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_endpoint is null or p_endpoint !~ '^https://' or char_length(p_endpoint) > 1000 then raise exception 'endpoint inválido'; end if;
  insert into public.push_subscriptions as s (user_id, endpoint, p256dh, auth, tz, hour, want_verse, want_plan, plan_name, plan_start, plan_days, want_msgs, active)
  values ((select auth.uid()), p_endpoint, p_p256dh, p_auth, coalesce(nullif(p_tz, ''), 'America/Sao_Paulo'), coalesce(p_hour, 7),
          coalesce(p_want_verse, true), coalesce(p_want_plan, true), left(p_plan_name, 80), p_plan_start, p_plan_days, coalesce(p_want_msgs, true), true)
  on conflict (endpoint) do update set
    user_id = coalesce(excluded.user_id, s.user_id), p256dh = excluded.p256dh, auth = excluded.auth, tz = excluded.tz, hour = excluded.hour,
    want_verse = excluded.want_verse, want_plan = excluded.want_plan, plan_name = excluded.plan_name,
    plan_start = excluded.plan_start, plan_days = excluded.plan_days, want_msgs = excluded.want_msgs, active = true, updated_at = now();
end;
$$;

create or replace function public.notify_push()
returns trigger language plpgsql security definer set search_path = '' as $$
declare secret text;
begin
  select decrypted_secret into secret from vault.decrypted_secrets where name = 'graphe_cron_secret';
  perform net.http_post(
    url := 'https://vibyytoljkhfoaszmmph.supabase.co/functions/v1/push-msg',
    body := jsonb_build_object('tipo', tg_argv[0], 'id', to_jsonb(new) -> 'id', 'de', new.from_id, 'para', new.to_id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', secret),
    timeout_milliseconds := 8000);
  return new;
exception when others then
  return new;
end;
$$;
drop trigger if exists messages_push on public.messages;
create trigger messages_push after insert on public.messages for each row execute function public.notify_push('msg');
drop trigger if exists friend_requests_push on public.friend_requests;
create trigger friend_requests_push after insert on public.friend_requests for each row execute function public.notify_push('pedido');

-- ---------- permissões ----------
grant select on public.blocks, public.friend_requests to authenticated;
grant select, insert, delete on public.messages to authenticated;
grant update (seen, reaction) on public.messages to authenticated;
grant select on public.user_data to authenticated;
grant insert (user_id, data) on public.user_data to authenticated;
grant update (data) on public.user_data to authenticated;
revoke execute on function public.is_blocked(uuid, uuid), public.notify_push(), public.touch_updated_at() from public, anon, authenticated;
revoke execute on function public.set_username(text), public.search_users(text), public.send_friend_request(uuid), public.respond_friend_request(uuid, boolean),
  public.cancel_friend_request(uuid), public.list_friend_requests(), public.block_user(uuid), public.unblock_user(uuid), public.list_blocked(), public.accept_invite(text) from public, anon;
grant execute on function public.set_username(text), public.search_users(text), public.send_friend_request(uuid), public.respond_friend_request(uuid, boolean),
  public.cancel_friend_request(uuid), public.list_friend_requests(), public.block_user(uuid), public.unblock_user(uuid), public.list_blocked(), public.accept_invite(text) to authenticated;
grant execute on function public.save_push_subscription(text, text, text, text, int, boolean, boolean, text, date, int, boolean) to anon, authenticated;
