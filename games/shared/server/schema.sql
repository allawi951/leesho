-- النادي: رصيد وصناديق وسلسلة ودوري وتحديات مشتركة بين الألعاب. كل شي يبدأ بـ hj_club_
-- القاعدة: الخادم هو اللي يحسب الوقت والرصيد والحظ. المتصفح يقول «أنا ألعب» بس، وما يقدر يرسل رصيد أو جائزة.
-- يعتمد على: hj_me, hj_name_ok, hj_rand, hj_run_limit, hj_dice_* (موجودة).
create table public.hj_club_conf (k text primary key, v text not null);
insert into public.hj_club_conf values ('seed', encode(extensions.gen_random_bytes(16), 'hex'));
create table public.hj_club_players (
  id bigint generated always as identity primary key, account bigint unique references public.hj_players on delete set null, name text,
  coins integer not null default 0 check (coins >= 0), streak integer not null default 0, best_streak integer not null default 0, day date, frozen date,
  equip jsonb not null default '{}', news_at timestamptz not null default now(), created_at timestamptz not null default now(), seen_at timestamptz not null default now());
create table public.hj_club_devs (tok bytea primary key, player bigint not null references public.hj_club_players on delete cascade, created_at timestamptz not null default now());
create index hj_club_devs_p on public.hj_club_devs (player);
create table public.hj_club_sess (player bigint primary key references public.hj_club_players on delete cascade, sid uuid not null, game text not null, at timestamptz not null default now(), acc numeric not null default 0, secs numeric not null default 0);
create table public.hj_club_days (player bigint not null references public.hj_club_players on delete cascade, day date not null, game text not null, secs numeric not null default 0, coins integer not null default 0, primary key (player, day, game));
create table public.hj_club_box (player bigint not null references public.hj_club_players on delete cascade, game text not null, secs numeric not null default 0, earned integer not null default 0, bonus integer not null default 0, opened integer not null default 0, primary key (player, game));
create table public.hj_club_catalog (id text primary key, game text not null, kind text not null, rarity smallint not null, price integer not null check (price > 0), active boolean not null default true);
create table public.hj_club_items (player bigint not null references public.hj_club_players on delete cascade, item text not null references public.hj_club_catalog, src text not null, at timestamptz not null default now(), primary key (player, item));
-- سجل كل حركة على الرصيد غير اللعب (اللعب مجموع في hj_club_days)
create table public.hj_club_ledger (id bigint generated always as identity primary key, player bigint not null references public.hj_club_players on delete cascade, delta integer not null, why text not null, ref text, at timestamptz not null default now());
create index hj_club_ledger_p on public.hj_club_ledger (player, id);
create table public.hj_club_duels (code text primary key, game text not null, mode text not null, seed integer not null, owner bigint not null references public.hj_club_players on delete cascade, at timestamptz not null default now());
create index hj_club_duels_o on public.hj_club_duels (owner);
create table public.hj_club_runs (
  id uuid primary key default gen_random_uuid(), player bigint not null references public.hj_club_players on delete cascade, game text not null, kind text not null, mode text not null, seed integer not null,
  code text references public.hj_club_duels on delete set null, sid uuid, base numeric not null default 0, started_at timestamptz not null default now(), done_at timestamptz,
  score bigint, dist integer, secs integer, pts integer not null default 0, day date not null, week date not null, state jsonb, ref text unique);
create index hj_club_runs_p on public.hj_club_runs (player, game, week);
create index hj_club_runs_d on public.hj_club_runs (game, day) where kind = 'daily';
create index hj_club_runs_c on public.hj_club_runs (code) where code is not null;
create table public.hj_club_league (player bigint not null references public.hj_club_players on delete cascade, game text not null, week date not null, tier smallint not null, grp integer not null, primary key (player, game, week));
create index hj_club_league_g on public.hj_club_league (game, week, tier, grp);
do $$ declare t text; begin
  foreach t in array array['conf', 'players', 'devs', 'sess', 'days', 'box', 'catalog', 'items', 'ledger', 'duels', 'runs', 'league'] loop
    execute format('alter table public.hj_club_%s enable row level security', t); execute format('revoke all on public.hj_club_%s from public, anon, authenticated', t);
  end loop; end $$;

create function public.hj_club_today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Riyadh')::date $$;
create function public.hj_club_week(d date) returns date language sql immutable set search_path = '' as $$ select d - extract(dow from d)::int $$;
create function public.hj_club_tok(p text) returns bytea language plpgsql immutable set search_path = '' as $$ begin if p is null or p !~ '^[0-9a-f]{32}$' then raise exception 'bad_tok'; end if; return sha256(convert_to(p, 'UTF8')); end $$;
create function public.hj_club_id(p_tok text) returns bigint language plpgsql stable set search_path = '' as $$
declare v bigint; begin select player into v from public.hj_club_devs where tok = public.hj_club_tok(p_tok); if v is null then raise exception 'no_player'; end if; return v; end $$;
create function public.hj_club_g(p text) returns text language plpgsql immutable set search_path = '' as $$ begin if p is null or p not in ('titma', 'twagef', 'hajwala', 'faris', 'sniper') then raise exception 'bad_game'; end if; return p; end $$;
-- تحدي اليوم: نفس الطريق والسيارة والنردات للكل
create function public.hj_club_daily(p_game text, d date, out mode text, out seed integer) language plpgsql stable set search_path = '' as $$
declare h bytea := sha256(convert_to((select v from public.hj_club_conf where k = 'seed') || p_game || d, 'UTF8')); n int := d - date '2026-01-01';
begin
  seed := 1 + get_byte(h, 0) + get_byte(h, 1) * 256 + (get_byte(h, 2) % 64) * 65536;
  mode := case p_game when 'twagef' then (array['board', 'bike', 'skate'])[1 + n % 3] when 'hajwala' then (array['classic', 'wanit', 'sedan', 'muscle', 'jeep', 'lux', 'ghamara'])[1 + n % 7] when 'faris' then 'daily' when 'sniper' then 'm' || (7 + get_byte(h, 3) % 64) else 'solo' end;
  if p_game = 'faris' then seed := d - date '1970-01-01'; end if;
end $$;
-- أول صندوق بعد دقيقتين، وبعده كل 10 دقايق لعب
create function public.hj_club_need(n integer) returns integer language sql immutable set search_path = '' as $$ select 120 + 600 * n $$;
create function public.hj_club_left(p bigint, p_game text) returns integer language sql stable set search_path = '' as $$
  select count(*)::int from public.hj_club_catalog c where c.game = p_game and c.active and not exists (select 1 from public.hj_club_items i where i.player = p and i.item = c.id) $$;
create function public.hj_club_boxv(p bigint, p_game text) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('ready', least(coalesce(b.earned + b.bonus - b.opened, 0), q.l), 'secs', floor(coalesce(b.secs, 0))::int, 'from', case when coalesce(b.earned, 0) = 0 then 0 else public.hj_club_need(b.earned - 1) end, 'need', public.hj_club_need(coalesce(b.earned, 0)), 'left', q.l)
  from (select public.hj_club_left(p, p_game) l) q left join public.hj_club_box b on b.player = p and b.game = p_game $$;

-- الدوري الأسبوعي: مجموعات من 20، والنقاط مجموع أفضل 25 جولة في الأسبوع
-- فارس الظلال: المرحلة تنحسب مرة وحدة بأحسن نتيجة، عشان ما يعيد نفس المرحلة 25 مرة
create function public.hj_club_wpts(p bigint, p_game text, w date) returns integer language sql stable set search_path = '' as $$
  select coalesce(sum(pts), 0)::int from (select max(pts) pts from public.hj_club_runs where player = p and game = p_game and week = w and done_at is not null group by case when p_game = 'sniper' then mode when p_game = 'faris' and mode <> 'surv' then mode || case when mode = 'daily' then seed else 0 end else id::text end order by 1 desc limit 25) q $$;
create function public.hj_club_seat(p bigint, p_game text, w date) returns void language plpgsql volatile set search_path = '' as $$
declare o public.hj_club_league; t int := 0; k int; n int; mine int; g int;
begin
  if exists (select 1 from public.hj_club_league where player = p and game = p_game and week = w) then return; end if;
  perform pg_advisory_xact_lock(hashtext('hj_club_league' || p_game));
  select * into o from public.hj_club_league where player = p and game = p_game and week < w order by week desc limit 1;
  if o.player is not null then
    mine := public.hj_club_wpts(p, p_game, o.week);
    select count(*), 1 + count(*) filter (where public.hj_club_wpts(l.player, p_game, o.week) > mine) into n, k from public.hj_club_league l where l.game = p_game and l.week = o.week and l.tier = o.tier and l.grp = o.grp;
    t := greatest(0, least(4, o.tier + case when k <= ceil(n * .25) and mine >= 200 then 1 when n >= 8 and k > n - floor(n * .25) and o.week = w - 7 then -1 else 0 end));
  end if;
  select l.grp into g from public.hj_club_league l where l.game = p_game and l.week = w and l.tier = t group by l.grp having count(*) < 20 order by l.grp desc limit 1;
  if g is null then select coalesce(max(grp), 0) + 1 into g from public.hj_club_league where game = p_game and week = w and tier = t; end if;
  insert into public.hj_club_league values (p, p_game, w, t, g) on conflict do nothing;
end $$;
create function public.hj_club_leaguev(p bigint, p_game text) returns jsonb language sql stable set search_path = '' as $$
  with me as (select * from public.hj_club_league where player = p and game = p_game order by week desc limit 1), w as (select public.hj_club_week(public.hj_club_today()) d),
  r as (select l.player, coalesce(x.name, 'ضيف ' || (l.player % 1000)) n, public.hj_club_wpts(l.player, p_game, l.week) s from public.hj_club_league l join me on l.week = me.week and l.tier = me.tier and l.grp = me.grp join public.hj_club_players x on x.id = l.player where l.game = p_game and me.week = (select d from w))
  select jsonb_build_object('tier', coalesce((select tier from me), 0), 'in', exists (select 1 from r), 'ends', extract(epoch from ((select d from w) + 7)::timestamp at time zone 'Asia/Riyadh' - now())::int, 'up', ceil((select count(*) from r) * .25)::int,
    'rows', coalesce((select jsonb_agg(jsonb_build_object('n', n, 's', s, 'me', player = p) order by s desc, player) from r), '[]')) $$;
create function public.hj_club_dailyv(p bigint, p_game text) returns jsonb language sql stable set search_path = '' as $$
  with d as (select public.hj_club_today() d), b as (select r.player, max(r.score) s, min(r.done_at) a from public.hj_club_runs r, d where r.kind = 'daily' and r.game = p_game and r.day = d.d and r.done_at is not null group by r.player), k as (select player, s, row_number() over (order by s desc, a) n from b)
  select jsonb_build_object('mode', (select mode from public.hj_club_daily(p_game, d.d)), 'n', (select count(*) from k), 'best', (select s from k where player = p), 'rank', (select n from k where player = p),
    'left', case when p_game = 'titma' then case when exists (select 1 from public.hj_club_runs where player = p and kind = 'daily' and game = p_game and day = d.d and done_at is not null) then 0 else 1 end else greatest(0, 3 - (select count(*) from public.hj_club_runs where player = p and kind = 'daily' and game = p_game and day = d.d))::int end,
    'next', (select jsonb_build_object('n', coalesce(x.name, 'ضيف ' || (k.player % 1000)), 's', k.s) from k join public.hj_club_players x on x.id = k.player where k.n = (select n - 1 from k where player = p)),
    'top', coalesce((select jsonb_agg(jsonb_build_object('n', coalesce(x.name, 'ضيف ' || (k.player % 1000)), 's', k.s, 'me', k.player = p) order by k.n) from k join public.hj_club_players x on x.id = k.player where k.n <= 10), '[]'),
    'ends', extract(epoch from (d.d + 1)::timestamp at time zone 'Asia/Riyadh' - now())::int) from d $$;
create function public.hj_club_duelv(p bigint, p_code text) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('code', d.code, 'game', d.game, 'mode', d.mode, 'mine', (select max(score) from public.hj_club_runs where code = d.code and player = p and done_at is not null),
    'top', coalesce((select jsonb_agg(jsonb_build_object('n', coalesce(x.name, 'ضيف ' || (q.player % 1000)), 's', q.s, 'me', q.player = p) order by q.s desc, q.a) from (select player, max(score) s, min(done_at) a from public.hj_club_runs where code = d.code and done_at is not null group by player order by 2 desc, 3 limit 10) q join public.hj_club_players x on x.id = q.player), '[]'))
  from public.hj_club_duels d where d.code = p_code $$;

create function public.hj_club_view(p bigint, p_game text) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('name', x.name, 'pid', (select pid from public.hj_players a where a.id = x.account), 'coins', x.coins,
    'streak', case when x.day >= public.hj_club_today() - 1 or (x.day = public.hj_club_today() - 2 and (x.frozen is null or x.frozen < public.hj_club_today() - 7)) then x.streak else 0 end, 'lit', x.day = public.hj_club_today(), 'best_streak', x.best_streak,
    'today', (select floor(coalesce(sum(secs), 0))::int from public.hj_club_days where player = p and day = public.hj_club_today()), 'cap', 14400, 'box', public.hj_club_boxv(p, p_game),
    'items', coalesce((select jsonb_agg(i.item) from public.hj_club_items i join public.hj_club_catalog c on c.id = i.item where i.player = p and c.game = p_game), '[]'), 'equip', coalesce(x.equip->p_game, '{}'),
    'daily', public.hj_club_dailyv(p, p_game), 'league', public.hj_club_leaguev(p, p_game),
    'news', coalesce((select jsonb_agg(jsonb_build_object('n', coalesce(q.name, 'ضيف ' || (q.id % 1000)), 's', q.s, 'code', q.code)) from (
      select y.id, y.name, r.code, max(r.score) s from public.hj_club_runs r join public.hj_club_duels d on d.code = r.code join public.hj_club_players y on y.id = r.player where d.game = p_game and r.player <> p and r.done_at > x.news_at
        and r.score > (select max(m.score) from public.hj_club_runs m where m.code = r.code and m.player = p and m.done_at is not null) group by y.id, y.name, r.code order by max(r.done_at) desc limit 5) q), '[]'))
  from public.hj_club_players x where x.id = p $$;

-- الدخول: كل جهاز له رمز سري، والمحفوظ بصمته بس
create function public.hj_club_hello(p_tok text, p_game text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare h bytea := public.hj_club_tok(p_tok); g text := public.hj_club_g(p_game); v bigint;
begin
  select player into v from public.hj_club_devs where tok = h;
  if v is null then
    if not public.hj_run_limit('clubnew', 120) then raise exception 'busy'; end if;
    insert into public.hj_club_players default values returning id into v; insert into public.hj_club_devs (tok, player) values (h, v);
  else update public.hj_club_players set seen_at = now() where id = v; end if;
  if random() < .01 then delete from public.hj_club_runs where started_at < now() - interval '90 days' and code is null; delete from public.hj_club_runs where done_at is null and started_at < now() - interval '2 days'; end if;
  return public.hj_club_view(v, g);
end $$;
create function public.hj_club_seen(p_tok text) returns void language sql security definer set search_path = '' as $$ update public.hj_club_players set news_at = now() where id = public.hj_club_id(p_tok) $$;

-- نبضة اللعب: المدة تنحسب من ساعة الخادم بين نبضتين، وجلسة وحدة فقط لكل لاعب
create function public.hj_club_beat(p_tok text, p_sid uuid, p_game text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); g text := public.hj_club_g(p_game); d date := public.hj_club_today(); x public.hj_club_players; s public.hj_club_sess; b public.hj_club_box; e numeric; a numeric := 0; c int := 0; t numeric; l int; up boolean := false; got boolean := false;
begin
  if p_sid is null then raise exception 'bad_sid'; end if;
  select * into x from public.hj_club_players where id = p for update; select * into s from public.hj_club_sess where player = p;
  if s.player is null or s.sid <> p_sid then
    insert into public.hj_club_sess (player, sid, game) values (p, p_sid, g) on conflict (player) do update set sid = p_sid, game = g, at = now(), secs = 0; 
  else
    e := extract(epoch from clock_timestamp() - s.at); a := case when e > 25 then 0 else least(greatest(e, 0), 15) end;
    if g = 'faris' then update public.hj_club_sess set at = clock_timestamp(), game = g, secs = secs + a where player = p; return jsonb_build_object('secs', s.secs + a); end if; -- له فضته وصناديقه في اللعبة، فما يلمس الرصيد
    select coalesce(sum(secs), 0) into t from public.hj_club_days where player = p and day = d; s.acc := s.acc + case when t < 14400 then a else 0 end;
    c := floor((s.acc + .6) / 10); update public.hj_club_sess set at = clock_timestamp(), game = g, secs = secs + a, acc = s.acc - c * 10 where player = p;
    if t < 14400 and a > 0 then
      insert into public.hj_club_days as y (player, day, game, secs, coins) values (p, d, g, a, c) on conflict (player, day, game) do update set secs = y.secs + a, coins = y.coins + c;
      insert into public.hj_club_box as y (player, game, secs) values (p, g, a) on conflict (player, game) do update set secs = y.secs + a returning * into b;
      l := public.hj_club_left(p, g); while b.secs >= public.hj_club_need(b.earned) and b.earned + b.bonus - b.opened < l loop b.earned := b.earned + 1; got := true; end loop;
      if l = 0 then b.secs := least(b.secs, public.hj_club_need(b.earned) - 1); end if;
      if t + a >= 60 and x.day is distinct from d then up := true;
        if x.day = d - 1 then x.streak := x.streak + 1; elsif x.day = d - 2 and (x.frozen is null or x.frozen < d - 7) then x.streak := x.streak + 1; x.frozen := d - 1; else x.streak := 1; end if; x.day := d;
        if x.streak = 3 or x.streak % 7 = 0 then b.bonus := b.bonus + 1; got := true; end if;
      end if;
      update public.hj_club_box set secs = b.secs, earned = b.earned, bonus = b.bonus where player = p and game = g;
      update public.hj_club_players set coins = coins + c, streak = x.streak, best_streak = greatest(best_streak, x.streak), day = x.day, frozen = x.frozen, seen_at = now() where id = p returning coins into x.coins;
    end if;
  end if;
  return jsonb_build_object('coins', x.coins, 'add', c, 'box', public.hj_club_boxv(p, g), 'streak', x.streak, 'lit', x.day = d, 'up', up, 'got', got, 'capped', coalesce(t, 0) >= 14400);
end $$;

-- الصندوق والمتجر: السحب والخصم في الخادم، وبدون تكرار قطع عندك
create function public.hj_club_open(p_tok text, p_game text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); g text := public.hj_club_g(p_game); b public.hj_club_box; i text; z int;
begin
  perform 1 from public.hj_club_players where id = p for update; select * into b from public.hj_club_box where player = p and game = g;
  if b.player is null or b.earned + b.bonus <= b.opened then raise exception 'no_box'; end if;
  select q.rarity into z from (select c.rarity, (array[60, 28, 10, 2])[c.rarity + 1] w from public.hj_club_catalog c where c.game = g and c.active and not exists (select 1 from public.hj_club_items o where o.player = p and o.item = c.id) group by c.rarity) q order by -ln(1 - random()) / q.w limit 1;
  if z is null then raise exception 'complete'; end if;
  select c.id into i from public.hj_club_catalog c where c.game = g and c.active and c.rarity = z and not exists (select 1 from public.hj_club_items o where o.player = p and o.item = c.id) order by random() limit 1;
  insert into public.hj_club_items (player, item, src) values (p, i, 'box'); update public.hj_club_box set opened = opened + 1 where player = p and game = g;
  return jsonb_build_object('item', i, 'box', public.hj_club_boxv(p, g));
end $$;
create function public.hj_club_buy(p_tok text, p_item text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); c public.hj_club_catalog; x public.hj_club_players;
begin
  select * into x from public.hj_club_players where id = p for update; select * into c from public.hj_club_catalog where id = p_item and active; if c.id is null then raise exception 'no_item'; end if;
  if exists (select 1 from public.hj_club_items where player = p and item = c.id) then raise exception 'owned'; end if; if x.coins < c.price then raise exception 'poor'; end if;
  update public.hj_club_players set coins = coins - c.price where id = p returning coins into x.coins; insert into public.hj_club_items (player, item, src) values (p, c.id, 'buy'); insert into public.hj_club_ledger (player, delta, why, ref) values (p, -c.price, 'buy', c.id);
  return jsonb_build_object('coins', x.coins, 'item', c.id, 'box', public.hj_club_boxv(p, c.game));
end $$;
create function public.hj_club_equip(p_tok text, p_game text, p_kind text, p_item text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); g text := public.hj_club_g(p_game); e jsonb;
begin
  if p_kind is null or not exists (select 1 from public.hj_club_catalog where game = g and kind = p_kind) then raise exception 'no_item'; end if;
  if p_item is not null and not exists (select 1 from public.hj_club_items i join public.hj_club_catalog c on c.id = i.item where i.player = p and i.item = p_item and c.game = g and c.kind = p_kind) then raise exception 'no_item'; end if;
  update public.hj_club_players set equip = equip || jsonb_build_object(g, case when p_item is null then coalesce(equip->g, '{}') - p_kind else coalesce(equip->g, '{}') || jsonb_build_object(p_kind, p_item) end) where id = p returning equip->g into e; return e;
end $$;

-- الجولات: تذكرة من الخادم عند البداية، والنتيجة ما تنقبل إلا إذا الوقت والسرعة والنبضات منطقية
create function public.hj_club_pts(p_game text, p_mode text, s bigint) returns integer language sql immutable set search_path = '' as $$
  select greatest(1, least(100, round(case when p_game = 'faris' then s / 100.0 when p_game = 'sniper' then s / 20.0 when p_game = 'twagef' then 100 * sqrt(s / 20000.0) when p_game = 'titma' then s / 5.0 when p_mode = 'online' then 100 * sqrt(s / 70000.0) when p_mode = 'chase' then s / 1.2 when p_mode = 'dune' then s / .36 else 100 * sqrt(s / 35000.0) end)))::int $$;
create function public.hj_club_solo0() returns jsonb language sql immutable set search_path = '' as $$ select '{"n":1,"pos":[{}],"own":{},"turn":0,"run":{},"dice":null,"rolls":0,"win":null,"st":"go","ev":{"k":"start"},"k":0,"left":8}'::jsonb $$;
create function public.hj_club_start(p_tok text, p_sid uuid, p_game text, p_kind text, p_mode text default null, p_seed integer default null, p_code text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); g text := public.hj_club_g(p_game); d date := public.hj_club_today(); m text := p_mode; sd int := p_seed; r public.hj_club_runs; q public.hj_club_duels; b numeric;
begin
  perform 1 from public.hj_club_players where id = p for update; if (select count(*) from public.hj_club_runs where player = p and started_at > now() - interval '1 hour') > 300 then raise exception 'busy'; end if;
  if p_kind = 'daily' then
    if g = 'titma' then select * into r from public.hj_club_runs where player = p and game = g and kind = 'daily' and day = d; if r.done_at is not null then raise exception 'no_tries'; end if;
    elsif (select count(*) from public.hj_club_runs where player = p and game = g and kind = 'daily' and day = d) >= 3 then raise exception 'no_tries'; end if;
    select o.mode, o.seed into m, sd from public.hj_club_daily(g, d) o;
  elsif p_kind = 'duel' then
    select * into q from public.hj_club_duels where code = upper(btrim(p_code)) and game = g; if q.code is null then raise exception 'no_duel'; end if; m := q.mode; sd := q.seed;
    if g = 'titma' then select * into r from public.hj_club_runs where player = p and code = q.code order by started_at limit 1; if r.done_at is not null then raise exception 'no_tries'; end if; end if;
  elsif p_kind = 'free' then
    if m is null or not (case g when 'titma' then m = 'solo' when 'twagef' then m in ('mix', 'bike', 'board', 'skate', 'kite') when 'faris' then m ~ '^(l([1-9]|[1-9][0-9]|100)|surv)$' when 'sniper' then m ~ '^m([0-9]|[1-7][0-9]|8[0-6])$' else m in ('dune', 'chase', 'online') or m in ('classic', 'wanit', 'sedan', 'muscle', 'jeep', 'lux', 'ghamara', 'van', 'buggy') end) then raise exception 'bad_mode'; end if;
    sd := case when g = 'titma' then 1 + floor(random() * 4000000)::int else greatest(1, abs(coalesce(sd, 0) % 4194304)) end;
  else raise exception 'bad_kind'; end if;
  select case when sid = p_sid then secs else 0 end into b from public.hj_club_sess where player = p;
  if r.id is null then insert into public.hj_club_runs (player, game, kind, mode, seed, code, sid, base, day, week, state) values (p, g, p_kind, m, sd, q.code, p_sid, coalesce(b, 0), d, public.hj_club_week(d), case when g = 'titma' then public.hj_club_solo0() end) returning * into r; end if;
  return jsonb_build_object('run', r.id, 'kind', r.kind, 'mode', r.mode, 'seed', case when g <> 'titma' then r.seed end, 'g', r.state, 'duel', case when q.code is not null then public.hj_club_duelv(p, q.code) end, 'daily', case when p_kind = 'daily' then public.hj_club_dailyv(p, g) end);
end $$;
create function public.hj_club_after(r public.hj_club_runs) returns jsonb language plpgsql volatile set search_path = '' as $$
begin
  perform public.hj_club_seat(r.player, r.game, r.week);
  return jsonb_build_object('run', r.id, 'kind', r.kind, 'mode', r.mode, 'score', r.score, 'pts', r.pts, 'daily', public.hj_club_dailyv(r.player, r.game), 'league', public.hj_club_leaguev(r.player, r.game), 'box', public.hj_club_boxv(r.player, r.game), 'duel', case when r.code is not null then public.hj_club_duelv(r.player, r.code) end);
end $$;
-- فارس الظلال: أعلى نتيجة ممكنة حسب صعوبة المرحلة ووقتها. نفس أرقام net.js (الحرف = صعوبة المرحلة، 0 تعليمية)
create function public.hj_club_faris(p_mode text, s integer) returns integer language sql immutable set search_path = '' as $$
  select case p_mode when 'surv' then 700 + s * 220 when 'daily' then 10000
    else (array[400, 1000, 2000, 3500, 5500, 8000])[1 + substr('0000000000132421534321435231432135142343123243435312334243541233443354123342435412334343542344344355', substr(p_mode, 2)::int, 1)::int] * 5 / 4 end $$;
-- Sniper Girl: أعلى نتيجة لكل مهمة (تدريب 0، وبعده رقم الفصل). نفس حساب sniper-girl/js/club.js
create function public.hj_club_sniper(p_mode text) returns integer language sql immutable set search_path = '' as $$
  select 2 * (400 + 60 * case when n < 7 then 0 else (n - 7) / 8 + 1 end) from (select substr(p_mode, 2)::int n) q $$;
create function public.hj_club_finish(p_tok text, p_run uuid, p_score bigint, p_secs integer, p_dist integer default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); r public.hj_club_runs; s public.hj_club_sess; e numeric; ok boolean;
begin
  select * into r from public.hj_club_runs where id = p_run and player = p for update; if r.id is null or r.done_at is not null or r.game = 'titma' then raise exception 'bad_run'; end if;
  select * into s from public.hj_club_sess where player = p; e := extract(epoch from now() - r.started_at);
  ok := p_score >= 0 and p_secs >= 1 and p_secs <= e + 4 and e < 7200 and s.sid = r.sid and s.at > now() - interval '40 seconds' and s.secs - r.base >= p_secs * .7 - 15;
  if r.game = 'twagef' then ok := ok and p_dist >= 0 and p_dist <= p_secs * 50 + 100 and p_score <= p_dist::bigint * 90 + 3000;
  elsif r.game = 'faris' then ok := ok and p_secs >= 4 and p_score <= public.hj_club_faris(r.mode, p_secs);
  elsif r.game = 'sniper' then ok := ok and p_secs >= 3 and p_score <= public.hj_club_sniper(r.mode);
  elsif r.mode = 'chase' then ok := ok and p_score <= 120 and p_score <= p_secs + 2; elsif r.mode = 'dune' then ok := ok and p_score <= 110 and p_secs >= 8;
  elsif r.mode = 'online' then ok := ok and p_secs <= 200 and p_score <= p_secs * 4000::bigint; else ok := ok and p_secs >= 85 and p_score <= 400000; end if;
  if ok is not true then raise exception 'bad_run'; end if;
  update public.hj_club_runs set done_at = now(), score = p_score, dist = p_dist, secs = p_secs, pts = public.hj_club_pts(game, mode, p_score) where id = r.id returning * into r;
  return public.hj_club_after(r);
end $$;
-- «لا تطمع» لحالك: ثمان أدوار بنفس النردات. الخادم يرمي ويحسب كل حركة
create function public.hj_club_solo(p_tok text, p_run uuid, p_act text, p_m jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); r public.hj_club_runs; g jsonb; d int[]; h bytea; c text; v int; got jsonb := '[]'; sc int;
begin
  select * into r from public.hj_club_runs where id = p_run and player = p and game = 'titma' for update; if r.id is null or r.done_at is not null then raise exception 'bad_run'; end if; g := r.state;
  if p_act = 'roll' and g->>'st' = 'go' then
    h := sha256(convert_to((select k.v from public.hj_club_conf k where k.k = 'seed') || r.seed || ':' || (g->>'k'), 'UTF8')); d := array(select 1 + get_byte(h, i) % 6 from generate_series(0, 3) i); g := g || jsonb_build_object('dice', to_jsonb(d), 'k', (g->>'k')::int + 1);
    if jsonb_array_length(public.hj_dice_moves(g, d)) = 0 then g := g || jsonb_build_object('st', 'bust', 'left', (g->>'left')::int - 1, 'ev', jsonb_build_object('k', 'bust', 'p', 0)); else g := g || jsonb_build_object('st', 'pick', 'ev', jsonb_build_object('k', 'roll', 'p', 0)); end if;
  elsif p_act = 'pick' and g->>'st' = 'pick' and p_m is not null and exists (select 1 from jsonb_array_elements(public.hj_dice_moves(g, array(select value::int from jsonb_array_elements_text(g->'dice')))) q where q = p_m) then
    for c in select value from jsonb_array_elements_text(p_m) loop g := jsonb_set(g, array['run', c], to_jsonb(public.hj_dice_at(g, c::int) + 1)); end loop; g := g || jsonb_build_object('st', 'go', 'rolls', (g->>'rolls')::int + 1, 'ev', jsonb_build_object('k', 'move', 'p', 0, 'm', p_m));
  elsif p_act = 'bank' and g->>'st' = 'go' and (g->>'rolls')::int > 0 then
    for c, v in select key, value::int from jsonb_each_text(g->'run') loop g := jsonb_set(g, array['pos', '0', c], to_jsonb(v)); if v >= public.hj_dice_len(c::int) then got := got || to_jsonb(c::int); g := jsonb_set(g, array['own', c], '0'); end if; end loop;
    g := g || jsonb_build_object('ev', jsonb_build_object('k', 'bank', 'p', 0, 'got', got), 'run', '{}'::jsonb, 'rolls', 0, 'left', (g->>'left')::int - 1);
  elsif p_act = 'next' and g->>'st' = 'bust' then g := g || jsonb_build_object('run', '{}'::jsonb, 'rolls', 0, 'st', 'go', 'ev', jsonb_build_object('k', 'turn', 'p', 0));
  else raise exception 'bad_act'; end if;
  select coalesce(sum(round(100.0 * value::int / public.hj_dice_len(key::int))), 0) into sc from jsonb_each_text(g->'pos'->0); g := g || jsonb_build_object('score', sc);
  if (g->>'left')::int = 0 then g := g || '{"over":true}'; end if;
  update public.hj_club_runs set state = g, done_at = case when g ? 'over' then now() end, score = sc, pts = case when g ? 'over' then public.hj_club_pts('titma', 'solo', sc) else 0 end where id = r.id returning * into r;
  return jsonb_build_object('g', g, 'end', case when g ? 'over' then public.hj_club_after(r) end);
end $$;
-- مباراة أونلاين في «لا تطمع»: النتيجة من الغرفة نفسها، ولازم لاعبين حقيقيين
create function public.hj_club_match(p_tok text, p_dice text, p_room bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); o public.hj_dice_rooms; s int; d date := public.hj_club_today(); r public.hj_club_runs;
begin
  select * into o from public.hj_dice_rooms where id = p_room; select seat into s from public.hj_dice_seats where room_id = p_room and dev = public.hj_dice_dev(p_dice);
  if o.phase is distinct from 'end' or s is null or (select count(*) from public.hj_dice_seats where room_id = p_room) < 2 then raise exception 'bad_run'; end if;
  insert into public.hj_club_runs (player, game, kind, mode, seed, day, week, done_at, score, pts, ref) values (p, 'titma', 'match', 'online', 0, d, public.hj_club_week(d), now(), public.hj_dice_score(o.g, s), case when (o.g->>'win')::int = s then 100 else 35 end, 'm' || o.id || ':' || s || ':' || md5(o.g::text)) on conflict (ref) do nothing returning * into r;
  if r.id is null then raise exception 'bad_run'; end if; return public.hj_club_after(r);
end $$;

-- تحدّي الأخويا
create function public.hj_club_duel(p_tok text, p_run uuid) returns text language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); r public.hj_club_runs; c text;
begin
  select * into r from public.hj_club_runs where id = p_run and player = p and done_at is not null and kind <> 'match' and mode not in ('online', 'dune', 'chase') for update; if r.id is null then raise exception 'bad_run'; end if; if r.code is not null then return r.code; end if;
  if (select count(*) from public.hj_club_duels where owner = p and at > now() - interval '1 day') > 60 then raise exception 'busy'; end if;
  if r.kind = 'daily' then raise exception 'bad_run'; end if;
  loop c := null; insert into public.hj_club_duels (code, game, mode, seed, owner) values (public.hj_rand(6), r.game, r.mode, r.seed, p) on conflict do nothing returning code into c; exit when c is not null; end loop;
  update public.hj_club_runs set code = c where id = r.id; return c;
end $$;
create function public.hj_club_peek(p_tok text, p_code text) returns jsonb language sql stable security definer set search_path = '' as $$ select public.hj_club_duelv(public.hj_club_id(p_tok), upper(btrim(p_code))) $$;

-- الاسم والحساب
create function public.hj_club_name(p_tok text, p_name text) returns text language plpgsql security definer set search_path = '' as $$
declare p bigint := public.hj_club_id(p_tok); n text := public.hj_name_ok(p_name); begin update public.hj_club_players set name = n where id = p; return n; end $$;
create function public.hj_club_link(p_tok text, p_key text, p_game text, p_force boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare h bytea := public.hj_club_tok(p_tok); p bigint := public.hj_club_id(p_tok); a bigint := public.hj_me(p_key); c bigint; nm text;
begin
  perform pg_advisory_xact_lock(hashtext('hj_club_link'), (a % 2147483647)::int); select name into nm from public.hj_players where id = a; select id into c from public.hj_club_players where account = a;
  if c is null then
    if (select account from public.hj_club_players where id = p) is not null then insert into public.hj_club_players (account, name) values (a, nm) returning id into c; update public.hj_club_devs set player = c where tok = h;
    else update public.hj_club_players set account = a, name = coalesce(name, nm) where id = p; c := p; end if;
  elsif c <> p then
    -- رصيد الحساب هو اللي يبقى، وما ينجمع معه رصيد الجهاز (عشان ما أحد يجمع من عشر أجهزة)
    if not coalesce(p_force, false) and exists (select 1 from public.hj_club_players x where x.id = p and x.account is null and (x.coins > 0 or exists (select 1 from public.hj_club_items i where i.player = p))) then
      return jsonb_build_object('ask', true, 'there', (select coins from public.hj_club_players where id = c), 'here', (select coins from public.hj_club_players where id = p)); end if;
    update public.hj_club_devs set player = c where tok = h; end if;
  return public.hj_club_view(c, public.hj_club_g(p_game));
end $$;
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'hj\_club\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('hj_club_hello', 'hj_club_seen', 'hj_club_beat', 'hj_club_open', 'hj_club_buy', 'hj_club_equip', 'hj_club_start', 'hj_club_finish', 'hj_club_solo', 'hj_club_match', 'hj_club_duel', 'hj_club_peek', 'hj_club_name', 'hj_club_link') then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;
