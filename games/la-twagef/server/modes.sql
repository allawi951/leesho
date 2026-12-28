-- سكور منفصل لكل وضع: مكس، سيكل، سكيت، جزم السكيتي، الطائرة الورقية. ينفذ بعد ads_scores.sql
drop function public.hj_run_submit(text, text, bigint, int, int); drop function public.hj_run_top(text);
alter table public.hj_run_scores add column mode text not null default 'mix' check (mode in ('mix', 'bike', 'board', 'skate', 'kite'));
alter table public.hj_run_scores drop constraint hj_run_scores_pkey, add primary key (dev, mode);
drop index public.hj_run_scores_i; create index hj_run_scores_i on public.hj_run_scores (mode, score desc);
create function public.hj_run_top(p_dev text, p_mode text) returns jsonb language sql stable security definer set search_path to '' as $$
  with d as (select sha256(convert_to(coalesce(p_dev, ''), 'UTF8')) h), m as (select s.score, s.at from public.hj_run_scores s, d where s.dev = d.h and s.mode = p_mode)
  select jsonb_build_object('top', coalesce((select jsonb_agg(jsonb_build_object('name', t.name, 'score', t.score, 'me', t.dev = d.h) order by t.score desc, t.at) from (select * from public.hj_run_scores where mode = p_mode order by score desc, at limit 20) t, d), '[]'),
    'rank', (select 1 + count(*) from public.hj_run_scores s, m where s.mode = p_mode and (s.score > m.score or (s.score = m.score and s.at < m.at))) * nullif((select count(*) from m), 0)) $$;
create function public.hj_run_submit(p_dev text, p_mode text, p_name text, p_score bigint, p_dist int, p_secs int) returns jsonb language plpgsql security definer set search_path to '' as $$
declare v text := public.hj_name_ok(p_name); h bytea := sha256(convert_to(coalesce(p_dev, ''), 'UTF8'));
begin
  if p_dev is null or p_dev !~ '^[0-9a-f]{32}$' or p_mode is null or p_mode not in ('mix', 'bike', 'board', 'skate', 'kite') or p_score is null or p_dist is null or p_secs is null or p_score < 1 or p_secs < 1 or p_secs > 36000 or p_dist > p_secs * 50 + 100 or p_score > p_dist::bigint * 90 + 3000 then raise exception 'bad_score'; end if;
  if not public.hj_run_limit('score', 120) then raise exception 'busy'; end if;
  insert into public.hj_run_scores as s (dev, mode, name, score, dist) values (h, p_mode, v, p_score, p_dist)
  on conflict (dev, mode) do update set at = case when excluded.score > s.score then now() else s.at end, dist = case when excluded.score > s.score then excluded.dist else s.dist end, score = greatest(s.score, excluded.score);
  update public.hj_run_scores set name = v where dev = h and name <> v;
  return public.hj_run_top(p_dev, p_mode);
end $$;
revoke execute on function public.hj_run_top(text, text), public.hj_run_submit(text, text, text, bigint, int, int) from public;
grant execute on function public.hj_run_top(text, text), public.hj_run_submit(text, text, text, bigint, int, int) to anon, authenticated;
