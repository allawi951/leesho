-- لا توقّف: الإعلانات والمتصدرين. جداول منفصلة، مقفلة، والوصول من الدوال فقط.
create table public.hj_ads (id bigint generated always as identity primary key, name text not null, img text not null, active boolean not null default true, views bigint not null default 0, created_at timestamptz not null default now());
create table public.hj_ads_key (id int primary key check (id = 1), hash bytea not null);
create table public.hj_run_scores (dev bytea primary key, name text not null, score bigint not null, dist int not null, at timestamptz not null default now());
create table public.hj_run_hits (kind text not null, ip bytea not null, at timestamptz not null default now());
create index hj_run_scores_i on public.hj_run_scores (score desc); create index hj_run_hits_i on public.hj_run_hits (kind, ip, at);
alter table public.hj_ads enable row level security; alter table public.hj_ads_key enable row level security; alter table public.hj_run_scores enable row level security; alter table public.hj_run_hits enable row level security;
revoke all on public.hj_ads, public.hj_ads_key, public.hj_run_scores, public.hj_run_hits from anon, authenticated;

create function public.hj_run_limit(p_kind text, p_max int, p_add boolean default true) returns boolean language plpgsql set search_path to '' as $$
begin
  delete from public.hj_run_hits where at < now() - interval '1 hour';
  if (select count(*) from public.hj_run_hits where kind = p_kind and ip = public.hj_ip()) >= p_max then return false; end if;
  if p_add then insert into public.hj_run_hits (kind, ip) values (p_kind, public.hj_ip()); end if; return true;
end $$;
revoke execute on function public.hj_run_limit(text, int, boolean) from public, anon, authenticated;

create function public.hj_ads_list() returns jsonb language sql stable security definer set search_path to '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id) order by id), '[]') from public.hj_ads where active $$;
create function public.hj_ads_img(p_id bigint) returns text language sql stable security definer set search_path to '' as $$
  select img from public.hj_ads where id = p_id and active $$;
create function public.hj_ads_seen(p jsonb) returns void language plpgsql security definer set search_path to '' as $$
begin
  if jsonb_typeof(p) <> 'object' or length(p::text) > 600 or not public.hj_run_limit('seen', 60) then return; end if;
  update public.hj_ads a set views = a.views + least(greatest((e.value)::numeric, 0), 300)::int from jsonb_each_text(p) e where e.key ~ '^\d{1,12}$' and e.value ~ '^\d{1,6}$' and a.id = e.key::bigint and a.active;
end $$;
-- لوحة التحكم: عملية وحدة لكل طلب، والرد فيه القائمة المحدثة
create function public.hj_ads_admin(p_key text, p_op text default 'list', p jsonb default '{}') returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text;
begin
  if not public.hj_run_limit('key', 15, false) then return '{"error":"busy"}'; end if;
  if not exists (select 1 from public.hj_ads_key where hash = sha256(convert_to(coalesce(p_key, ''), 'UTF8'))) then perform public.hj_run_limit('key', 15); return '{"error":"bad_key"}'; end if;
  if p_op = 'add' then
    v := p ->> 'img'; if v is null or length(v) > 700000 or v !~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$' then return '{"error":"bad_img"}'; end if;
    if (select count(*) from public.hj_ads) >= 20 then return '{"error":"full"}'; end if;
    insert into public.hj_ads (name, img) values (left(coalesce(nullif(btrim(p ->> 'name'), ''), 'إعلان'), 40), v);
  elsif p_op = 'toggle' then update public.hj_ads set active = not active where id = (p ->> 'id')::bigint;
  elsif p_op = 'del' then delete from public.hj_ads where id = (p ->> 'id')::bigint;
  elsif p_op = 'key' then v := p ->> 'new'; if length(coalesce(v, '')) < 8 then return '{"error":"short"}'; end if; update public.hj_ads_key set hash = sha256(convert_to(v, 'UTF8')) where id = 1;
  end if;
  return jsonb_build_object('ads', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'img', img, 'active', active, 'views', views) order by id desc), '[]') from public.hj_ads));
end $$;

create function public.hj_run_top(p_dev text) returns jsonb language sql stable security definer set search_path to '' as $$
  with d as (select sha256(convert_to(coalesce(p_dev, ''), 'UTF8')) h), m as (select s.score, s.at from public.hj_run_scores s, d where s.dev = d.h)
  select jsonb_build_object('top', coalesce((select jsonb_agg(jsonb_build_object('name', t.name, 'score', t.score, 'me', t.dev = d.h) order by t.score desc, t.at) from (select * from public.hj_run_scores order by score desc, at limit 20) t, d), '[]'),
    'rank', (select 1 + count(*) from public.hj_run_scores s, m where s.score > m.score or (s.score = m.score and s.at < m.at)) * nullif((select count(*) from m), 0)) $$;
create function public.hj_run_submit(p_dev text, p_name text, p_score bigint, p_dist int, p_secs int) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text := public.hj_name_ok(p_name);
begin
  if p_dev is null or p_dev !~ '^[0-9a-f]{32}$' or p_score is null or p_dist is null or p_secs is null or p_score < 1 or p_secs < 1 or p_secs > 36000 or p_dist > p_secs * 46 + 100 or p_score > p_dist::bigint * 90 + 3000 then raise exception 'bad_score'; end if;
  if not public.hj_run_limit('score', 120) then raise exception 'busy'; end if;
  insert into public.hj_run_scores as s (dev, name, score, dist) values (sha256(convert_to(p_dev, 'UTF8')), v, p_score, p_dist)
  on conflict (dev) do update set name = excluded.name, at = case when excluded.score > s.score then now() else s.at end, dist = case when excluded.score > s.score then excluded.dist else s.dist end, score = greatest(s.score, excluded.score);
  return public.hj_run_top(p_dev);
end $$;
revoke execute on function public.hj_ads_list(), public.hj_ads_img(bigint), public.hj_ads_seen(jsonb), public.hj_ads_admin(text, text, jsonb), public.hj_run_top(text), public.hj_run_submit(text, text, bigint, int, int) from public;
grant execute on function public.hj_ads_list(), public.hj_ads_img(bigint), public.hj_ads_seen(jsonb), public.hj_ads_admin(text, text, jsonb), public.hj_run_top(text), public.hj_run_submit(text, text, bigint, int, int) to anon, authenticated;
