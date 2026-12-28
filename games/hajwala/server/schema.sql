-- لعبة هجولة وطعوس: اللاعبين والغرف والنقاط والحفظ.
-- كل شي يبدأ بـ hj_ ومستقل عن بقية المشروع. الجداول مقفولة (RLS بدون سياسات) والوصول من الدوال فقط.
create table public.hj_players (
  id bigint generated always as identity primary key,
  key_hash bytea not null unique,
  name text not null,
  save jsonb,
  best integer not null default 0,
  wins integer not null default 0,
  rounds integer not null default 0,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index hj_players_best on public.hj_players (best desc);
create index hj_players_created on public.hj_players (created_at);
create table public.hj_rooms (
  id bigint generated always as identity primary key,
  topic uuid not null unique default gen_random_uuid(),
  code text unique,
  created_at timestamptz not null default now(),
  used_at timestamptz not null default now()
);
create table public.hj_members (
  player_id bigint primary key references public.hj_players on delete cascade,
  room_id bigint not null references public.hj_rooms on delete cascade,
  sid uuid not null default gen_random_uuid(),
  seat smallint not null check (seat between 0 and 4),
  score integer not null default 0,
  round bigint not null default -1,
  paid bigint not null default -1,
  seen_at timestamptz not null default now(),
  unique (room_id, seat)
);
alter table public.hj_players enable row level security;
alter table public.hj_rooms enable row level security;
alter table public.hj_members enable row level security;
revoke all on public.hj_players, public.hj_rooms, public.hj_members from public, anon, authenticated;

create function public.hj_me(p_key text) returns bigint language plpgsql security definer set search_path = '' as $$
declare v bigint;
begin
  select id into v from public.hj_players where key_hash = sha256(convert_to(upper(coalesce(p_key, '')), 'UTF8'));
  if v is null then raise exception 'bad_key'; end if;
  return v;
end $$;
create function public.hj_name_ok(p_name text) returns text language plpgsql immutable set search_path = '' as $$
declare v text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if v !~ '^[\u0621-\u064A\u0660-\u0669A-Za-z0-9 _.-]{2,14}$' then raise exception 'bad_name'; end if;
  return v;
end $$;
create function public.hj_rand(n integer) returns text language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (get_byte(b, i) & 31) + 1, 1), '')
  from (select extensions.gen_random_bytes(n) b offset 0) q, generate_series(0, n - 1) i
$$;

-- حساب جديد: يرجع رمز الحساب مرة وحدة، والمحفوظ بصمته بس
create function public.hj_register(p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := public.hj_rand(12); n text := public.hj_name_ok(p_name); v bigint;
begin
  if (select count(*) from public.hj_players where created_at > now() - interval '1 minute') > 60
    or (select count(*) from public.hj_players where created_at > now() - interval '1 day') > 5000 then raise exception 'busy'; end if;
  delete from public.hj_players where seen_at < now() - interval '1 year';
  insert into public.hj_players (key_hash, name) values (sha256(convert_to(k, 'UTF8')), n) returning id into v;
  return jsonb_build_object('key', k, 'id', v, 'name', n);
end $$;
create function public.hj_login(p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint := public.hj_me(p_key);
begin
  update public.hj_players set seen_at = now() where id = v;
  return (select jsonb_build_object('id', id, 'name', name, 'save', save, 'best', best, 'wins', wins, 'rounds', rounds) from public.hj_players where id = v);
end $$;
create function public.hj_rename(p_key text, p_name text) returns text language plpgsql security definer set search_path = '' as $$
declare v bigint := public.hj_me(p_key); n text := public.hj_name_ok(p_name);
begin update public.hj_players set name = n where id = v; return n; end $$;
create function public.hj_save(p_key text, p_save jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare v bigint := public.hj_me(p_key);
begin
  if jsonb_typeof(p_save) is distinct from 'object' or octet_length(p_save::text) > 8000 then raise exception 'bad_save'; end if;
  update public.hj_players set save = p_save, seen_at = now() where id = v;
end $$;

-- حالة الغرفة: جولة 180 ثانية ثم 20 ثانية نتائج
create function public.hj_state(p_room bigint) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('round', floor(extract(epoch from now() - r.created_at) / 200)::bigint, 't', extract(epoch from now() - r.created_at)::numeric % 200, 'code', r.code, 'room', r.id, 'now', extract(epoch from now()),
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'seat', m.seat, 'wins', p.wins,
      'score', case when m.round = floor(extract(epoch from now() - r.created_at) / 200) then m.score else 0 end) order by m.seat), '[]')
      from public.hj_members m join public.hj_players p on p.id = m.player_id where m.room_id = r.id))
  from public.hj_rooms r where r.id = p_room
$$;
-- p_code: دخول غرفة خاصة. p_private: فتح غرفة خاصة. بدونهم: أول غرفة عامة فيها مكان أو غرفة جديدة
create function public.hj_join(p_key text, p_code text default null, p_private boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint := public.hj_me(p_key); r public.hj_rooms; s smallint; m public.hj_members; c text := nullif(upper(btrim(coalesce(p_code, ''))), '');
begin
  perform pg_advisory_xact_lock(hashtext('hj_join'));
  delete from public.hj_members where seen_at < now() - interval '30 seconds' or player_id = v;
  delete from public.hj_rooms q where not exists (select 1 from public.hj_members x where x.room_id = q.id)
    and (q.code is null or q.used_at < now() - interval '1 day') and q.code is distinct from c;
  if c is not null then
    select * into r from public.hj_rooms where code = c; if r.id is null then raise exception 'no_room'; end if;
  elsif p_private then
    if (select count(*) from public.hj_rooms where created_at > now() - interval '1 minute') > 60 then raise exception 'busy'; end if;
    loop
      insert into public.hj_rooms (code) values (public.hj_rand(5)) on conflict (code) do nothing returning * into r; exit when r.id is not null;
    end loop;
  else
    select q.* into r from public.hj_rooms q where q.code is null and (select count(*) from public.hj_members x where x.room_id = q.id) < 5
      order by (select count(*) from public.hj_members x where x.room_id = q.id) desc, q.id limit 1;
    if r.id is null then insert into public.hj_rooms default values returning * into r; end if;
  end if;
  select g::smallint into s from generate_series(0, 4) g where not exists (select 1 from public.hj_members x where x.room_id = r.id and x.seat = g) order by g limit 1;
  if s is null then raise exception 'full'; end if;
  insert into public.hj_members (player_id, room_id, seat) values (v, r.id, s) returning * into m;
  update public.hj_rooms set used_at = now() where id = r.id;
  update public.hj_players set seen_at = now() where id = v;
  return public.hj_state(r.id) || jsonb_build_object('topic', r.topic, 'sid', m.sid, 'me', v);
end $$;
create function public.hj_beat(p_key text, p_sid uuid, p_round bigint, p_score integer) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v bigint := public.hj_me(p_key); m public.hj_members; e numeric; cur bigint; t numeric;
begin
  select * into m from public.hj_members where player_id = v and sid = p_sid for update;
  if m.room_id is null then return jsonb_build_object('gone', true); end if;
  select extract(epoch from now() - created_at) into e from public.hj_rooms where id = m.room_id; cur := floor(e / 200); t := e % 200;
  if p_round = cur then
    m.score := least(greatest(coalesce(p_score, 0), 0), 20000 + (t * 5000)::integer);
    update public.hj_members set score = m.score, round = cur, seen_at = now() where player_id = v;
  else update public.hj_members set seen_at = now() where player_id = v; end if;
  delete from public.hj_members where room_id = m.room_id and seen_at < now() - interval '30 seconds';
  if t >= 188 and p_round = cur and m.paid < cur then
    update public.hj_members set paid = cur where player_id = v;
    update public.hj_players set rounds = rounds + 1, best = greatest(best, m.score), wins = wins + (case when m.score > 0
      and (select count(*) from public.hj_members where room_id = m.room_id and round = cur) > 1
      and m.score = (select max(score) from public.hj_members where room_id = m.room_id and round = cur) then 1 else 0 end) where id = v;
  end if;
  return public.hj_state(m.room_id);
end $$;
create function public.hj_leave(p_key text, p_sid uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v bigint := public.hj_me(p_key);
begin delete from public.hj_members where player_id = v and sid = p_sid; end $$;
create function public.hj_top() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(q)), '[]') from (select name, best, wins from public.hj_players where best > 0 order by best desc, id limit 10) q
$$;
revoke all on function public.hj_me(text), public.hj_name_ok(text), public.hj_rand(integer), public.hj_state(bigint) from public, anon, authenticated;
revoke all on function public.hj_register(text), public.hj_login(text), public.hj_rename(text, text), public.hj_save(text, jsonb), public.hj_join(text, text, boolean), public.hj_beat(text, uuid, bigint, integer), public.hj_leave(text, uuid), public.hj_top() from public, authenticated;
grant execute on function public.hj_register(text), public.hj_login(text), public.hj_rename(text, text), public.hj_save(text, jsonb), public.hj_join(text, text, boolean), public.hj_beat(text, uuid, bigint, integer), public.hj_leave(text, uuid), public.hj_top() to anon;
