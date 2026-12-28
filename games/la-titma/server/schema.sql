-- لعبة «لا تطمع»: الغرف والمقاعد والمتفرجين. كل شي يبدأ بـ hj_dice_ ومستقل عن الباقي.
-- الخادم هو الحكم: يرمي النرد، يتأكد من الحركة، ويلعب عن البوتات. الجداول مقفولة والوصول من الدوال فقط.
create table public.hj_dice_rooms (
  id bigint generated always as identity primary key,
  code text unique,
  topic uuid not null unique default gen_random_uuid(),
  size smallint not null check (size between 2 and 4),
  phase text not null default 'wait' check (phase in ('wait', 'play', 'end')),
  g jsonb, ver integer not null default 0, due timestamptz,
  created_at timestamptz not null default now()
);
create table public.hj_dice_seats (
  room_id bigint not null references public.hj_dice_rooms on delete cascade, seat smallint not null check (seat between 0 and 3),
  dev bytea not null unique, name text not null, idle smallint not null default 0, seen_at timestamptz not null default now(), primary key (room_id, seat)
);
create table public.hj_dice_watch (
  dev bytea primary key, room_id bigint not null references public.hj_dice_rooms on delete cascade, seen_at timestamptz not null default now()
);
create index hj_dice_watch_room on public.hj_dice_watch (room_id);
alter table public.hj_dice_rooms enable row level security;
alter table public.hj_dice_seats enable row level security;
alter table public.hj_dice_watch enable row level security;
revoke all on public.hj_dice_rooms, public.hj_dice_seats, public.hj_dice_watch from public, anon, authenticated;

create function public.hj_dice_dev(p text) returns bytea language plpgsql immutable set search_path = '' as $$
begin if p is null or p !~ '^[0-9a-f]{32}$' then raise exception 'bad_tok'; end if; return sha256(convert_to(p, 'UTF8')); end $$;

-- القوانين
create function public.hj_dice_len(c integer) returns integer language sql immutable set search_path = '' as $$ select 13 - 2 * abs(7 - c) $$;
create function public.hj_dice_at(g jsonb, c integer) returns integer language sql immutable set search_path = '' as $$
  select coalesce((g->'run'->>c::text)::int, (g->'pos'->(g->>'turn')::int->>c::text)::int, 0) $$;
create function public.hj_dice_can(g jsonb, c integer) returns boolean language sql immutable set search_path = '' as $$
  select not (g->'own') ? c::text and public.hj_dice_at(g, c) < public.hj_dice_len(c) and ((g->'run') ? c::text or (select count(*) from jsonb_object_keys(g->'run')) < 3) $$;
-- كل الحركات المسموحة لأربع نردات
create function public.hj_dice_moves(g jsonb, d integer[]) returns jsonb language plpgsql immutable set search_path = '' as $$
declare r jsonb := '[]'; p int[]; a int; b int; x boolean; y boolean; free int := 3 - (select count(*) from jsonb_object_keys(g->'run'));
begin
  foreach p slice 1 in array array[[1,2,3,4],[1,3,2,4],[1,4,2,3]] loop
    a := least(d[p[1]] + d[p[2]], d[p[3]] + d[p[4]]); b := greatest(d[p[1]] + d[p[2]], d[p[3]] + d[p[4]]); x := public.hj_dice_can(g, a); y := public.hj_dice_can(g, b);
    if a = b then if x then r := r || jsonb_build_array(case when public.hj_dice_at(g, a) + 2 <= public.hj_dice_len(a) then jsonb_build_array(a, a) else jsonb_build_array(a) end); end if;
    elsif x and y and not (free = 1 and not (g->'run') ? a::text and not (g->'run') ? b::text) then r := r || jsonb_build_array(jsonb_build_array(a, b));
    else if x then r := r || jsonb_build_array(jsonb_build_array(a)); end if; if y then r := r || jsonb_build_array(jsonb_build_array(b)); end if; end if;
  end loop; return r;
end $$;
create function public.hj_dice_risk(g jsonb) returns numeric language sql immutable set search_path = '' as $$
  with o as materialized (select array_agg(c) a from generate_series(2, 12) c where public.hj_dice_can(g, c))
  select count(*) filter (where not (array[i+j, k+l, i+k, j+l, i+l, j+k] && coalesce(o.a, '{}'))) / 1296.0 from o, generate_series(1,6) i, generate_series(1,6) j, generate_series(1,6) k, generate_series(1,6) l $$;
create function public.hj_dice_score(g jsonb, p integer) returns integer language sql immutable set search_path = '' as $$
  select count(*)::int from jsonb_each_text(g->'own') where value = p::text $$;

-- البوت
create function public.hj_dice_bot_pick(g jsonb) returns jsonb language plpgsql volatile set search_path = '' as $$
declare m jsonb; best jsonb; bs numeric := -1e9; s numeric; h jsonb; c int; v int;
begin
  for m in select value from jsonb_array_elements(public.hj_dice_moves(g, array(select value::int from jsonb_array_elements_text(g->'dice')))) loop
    s := random() * .4; h := g->'run';
    for c in select value::int from jsonb_array_elements_text(m) loop
      v := coalesce((h->>c::text)::int, public.hj_dice_at(g, c)); if not h ? c::text then s := s - 2.2; end if;
      h := h || jsonb_build_object(c::text, v + 1); s := s + 8.0 / public.hj_dice_len(c) + 3.0 * v / public.hj_dice_len(c) + case when v + 1 = public.hj_dice_len(c) then 6 else 0 end + case when (g->'run') ? c::text then 1.5 else 0 end;
    end loop;
    if s > bs then bs := s; best := m; end if;
  end loop; return best;
end $$;
create function public.hj_dice_bot_stop(g jsonb, nerve integer) returns boolean language plpgsql volatile set search_path = '' as $$
declare t int := (g->>'turn')::int; c int[]; top int; s int;
begin
  select array_agg(key::int), count(*) filter (where value::int >= public.hj_dice_len(key::int)), sum((value::int - coalesce((g->'pos'->t->>key)::int, 0) + 1) * (abs(7 - key::int) + 1)) into c, top, s from jsonb_each_text(g->'run');
  if public.hj_dice_score(g, t) + top >= 3 then return true; end if;
  if cardinality(c) < 3 then return top > 0 and public.hj_dice_risk(g) > .12; end if;
  if c[1] % 2 = 1 and c[2] % 2 = 1 and c[3] % 2 = 1 then s := s + 2; elsif c[1] % 2 = 0 and c[2] % 2 = 0 and c[3] % 2 = 0 then s := s - 2; end if;
  if greatest(c[1], c[2], c[3]) < 8 or least(c[1], c[2], c[3]) > 6 then s := s + 4; end if;
  return s >= nerve - top * 8;
end $$;

-- خطوة وحدة في اللعبة: roll أو pick أو bank أو auto (انتهى الوقت أو دور بوت)
create function public.hj_dice_move(r public.hj_dice_rooms, act text, m jsonb default null) returns public.hj_dice_rooms language plpgsql volatile set search_path = '' as $$
declare g jsonb := r.g; t int; d int[]; c text; v int; i int; got jsonb := '[]'; human boolean; n int;
begin
  if r.phase = 'wait' then
    g := jsonb_build_object('n', r.size, 'pos', (select jsonb_agg('{}'::jsonb) from generate_series(1, r.size)), 'own', '{}'::jsonb, 'turn', floor(random() * r.size)::int, 'run', '{}'::jsonb, 'dice', null, 'rolls', 0, 'win', null, 'st', 'go', 'ev', jsonb_build_object('k', 'start'));
    r.phase := 'play';
  elsif r.phase = 'end' then
    r.phase := 'wait'; r.g := null; select count(*) into n from public.hj_dice_seats where room_id = r.id;
    r.due := case when r.code is not null then null when n >= r.size then now() + interval '4 seconds' else now() + interval '12 seconds' end; return r;
  else
    t := (g->>'turn')::int;
    if act = 'auto' then
      if g->>'st' = 'bust' then act := 'next';
      elsif g->>'st' = 'pick' then act := 'pick'; m := public.hj_dice_bot_pick(g);
      elsif (g->>'rolls')::int = 0 then act := 'roll';
      elsif exists (select 1 from public.hj_dice_seats where room_id = r.id and seat = t) then act := 'bank';
      else act := case when public.hj_dice_bot_stop(g, 25 + ((r.id + t * 5) % 9)::int) then 'bank' else 'roll' end; end if;
    end if;
    if act = 'roll' then
      if g->>'st' <> 'go' then raise exception 'bad_act'; end if;
      d := array(select 1 + floor(random() * 6)::int from generate_series(1, 4)); g := g || jsonb_build_object('dice', to_jsonb(d));
      if jsonb_array_length(public.hj_dice_moves(g, d)) = 0 then g := g || jsonb_build_object('st', 'bust', 'ev', jsonb_build_object('k', 'bust', 'p', t)); else g := g || jsonb_build_object('st', 'pick', 'ev', jsonb_build_object('k', 'roll', 'p', t)); end if;
    elsif act = 'pick' then
      if g->>'st' <> 'pick' or m is null or not exists (select 1 from jsonb_array_elements(public.hj_dice_moves(g, array(select value::int from jsonb_array_elements_text(g->'dice')))) q where q = m) then raise exception 'bad_act'; end if;
      for c in select value from jsonb_array_elements_text(m) loop g := jsonb_set(g, array['run', c], to_jsonb(public.hj_dice_at(g, c::int) + 1)); end loop;
      g := g || jsonb_build_object('st', 'go', 'rolls', (g->>'rolls')::int + 1, 'ev', jsonb_build_object('k', 'move', 'p', t, 'm', m));
    elsif act = 'bank' then
      if g->>'st' <> 'go' or (g->>'rolls')::int = 0 then raise exception 'bad_act'; end if;
      for c, v in select key, value::int from jsonb_each_text(g->'run') loop
        g := jsonb_set(g, array['pos', t::text, c], to_jsonb(v));
        if v >= public.hj_dice_len(c::int) then got := got || to_jsonb(c::int); g := jsonb_set(g, array['own', c], to_jsonb(t)); for i in 0 .. r.size - 1 loop if i <> t then g := g #- array['pos', i::text, c]; end if; end loop; end if;
      end loop;
      g := g || jsonb_build_object('ev', jsonb_build_object('k', 'bank', 'p', t, 'got', got), 'run', '{}'::jsonb, 'rolls', 0);
      if public.hj_dice_score(g, t) >= 3 then g := g || jsonb_build_object('win', t, 'st', 'end'); r.phase := 'end'; else g := g || jsonb_build_object('turn', (t + 1) % r.size, 'st', 'go'); end if;
    elsif act = 'next' then g := g || jsonb_build_object('run', '{}'::jsonb, 'rolls', 0, 'turn', (t + 1) % r.size, 'st', 'go', 'ev', jsonb_build_object('k', 'turn'));
    else raise exception 'bad_act'; end if;
  end if;
  human := exists (select 1 from public.hj_dice_seats where room_id = r.id and seat = (g->>'turn')::int);
  r.g := g; r.due := now() + case when r.phase = 'end' then interval '14 seconds' when g->>'st' = 'bust' then interval '2 seconds' when human then interval '30 seconds'
    when g->>'st' = 'pick' then interval '1.25 seconds' when g->'ev'->>'k' in ('bank', 'turn', 'start') then interval '0.9 seconds' else interval '0.75 seconds' end;
  return r;
end $$;
create function public.hj_dice_put(r public.hj_dice_rooms) returns void language plpgsql volatile set search_path = '' as $$
begin
  update public.hj_dice_rooms set g = r.g, phase = r.phase, due = r.due, ver = ver + 1 where id = r.id;
  begin perform realtime.send(jsonb_build_object('v', r.ver + 1), 'v', 'hj:dice:' || r.topic, false); exception when others then null; end;
end $$;
create function public.hj_dice_view(p_room bigint, d bytea) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'code', r.code, 'topic', r.topic, 'size', r.size, 'phase', r.phase, 'ver', r.ver, 'left', extract(epoch from r.due - now()), 'g', r.g,
    'me', (select seat from public.hj_dice_seats where room_id = r.id and dev = d),
    'seats', (select jsonb_agg((select s.name from public.hj_dice_seats s where s.room_id = r.id and s.seat = i) order by i) from generate_series(0, r.size - 1) i),
    'eyes', (select count(*) from public.hj_dice_watch w where w.room_id = r.id and w.seen_at > now() - interval '25 seconds'))
  from public.hj_dice_rooms r where r.id = p_room $$;
create function public.hj_dice_clean() returns void language sql volatile set search_path = '' as $$
  delete from public.hj_dice_watch where seen_at < now() - interval '60 seconds';
  delete from public.hj_dice_rooms r where r.created_at < now() - case when r.code is null then interval '60 seconds' else interval '15 minutes' end
    and not exists (select 1 from public.hj_dice_seats s where s.room_id = r.id and s.seen_at > now() - case when r.code is null then interval '60 seconds' else interval '15 minutes' end)
    and not exists (select 1 from public.hj_dice_watch w where w.room_id = r.id);
$$;
create function public.hj_dice_free(p_room bigint, p_size integer) returns integer language sql stable set search_path = '' as $$
  select i from generate_series(0, p_size - 1) i where not exists (select 1 from public.hj_dice_seats s where s.room_id = p_room and s.seat = i) order by i limit 1 $$;
-- يجلّس اللاعب: مكان فاضي قبل البداية أو مكان بوت بعدها، ومعه تقدّم البوت
create function public.hj_dice_sit(p_room bigint, d bytea, n text) returns boolean language plpgsql volatile set search_path = '' as $$
declare r public.hj_dice_rooms; s int; f int;
begin
  select * into r from public.hj_dice_rooms where id = p_room for update; if r.id is null then raise exception 'no_room'; end if;
  delete from public.hj_dice_seats where room_id = r.id and seen_at < now() - interval '30 seconds' and dev <> d;
  if exists (select 1 from public.hj_dice_seats where room_id = r.id and dev = d) then update public.hj_dice_seats set seen_at = now(), idle = 0, name = n where dev = d; return true; end if;
  s := public.hj_dice_free(r.id, r.size); if s is null then return false; end if;
  if r.g is not null then select i into f from generate_series(0, r.size - 1) i where not exists (select 1 from public.hj_dice_seats x where x.room_id = r.id and x.seat = i) order by public.hj_dice_score(r.g, i) desc, (select coalesce(sum(value::int), 0) from jsonb_each_text(r.g->'pos'->i)) desc limit 1; s := coalesce(f, s); end if;
  delete from public.hj_dice_seats where dev = d; delete from public.hj_dice_watch where dev = d;
  insert into public.hj_dice_seats (room_id, seat, dev, name) values (r.id, s, d, n);
  if r.phase = 'wait' and public.hj_dice_free(r.id, r.size) is null then r.due := now() + interval '3 seconds'; end if;
  if r.phase = 'play' and (r.g->>'turn')::int = s and r.g->>'st' <> 'bust' then r.due := now() + interval '30 seconds'; end if;
  perform public.hj_dice_put(r); return true;
end $$;

-- اللي يناديه المتصفح
create function public.hj_dice_open(p_tok text, p_name text, p_size integer, p_private boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d bytea := public.hj_dice_dev(p_tok); n text := public.hj_name_ok(p_name); r public.hj_dice_rooms;
begin
  if p_size is null or p_size not between 2 and 4 then raise exception 'bad_size'; end if;
  if not public.hj_run_limit('dice', 60) then raise exception 'busy'; end if; perform public.hj_dice_clean();
  if (select count(*) from public.hj_dice_rooms) > 2000 then raise exception 'busy'; end if;
  loop insert into public.hj_dice_rooms (size, code, due) values (p_size, case when p_private then public.hj_rand(4) end, case when p_private then null else now() + interval '25 seconds' end) on conflict (code) do nothing returning * into r; exit when r.id is not null; end loop;
  perform public.hj_dice_sit(r.id, d, n); return public.hj_dice_view(r.id, d);
end $$;
create function public.hj_dice_join(p_tok text, p_name text, p_room bigint default null, p_code text default null, p_watch boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d bytea := public.hj_dice_dev(p_tok); v bigint; ok boolean := false;
begin
  if nullif(btrim(p_code), '') is not null then
    if not public.hj_run_limit('dicecode', 200) then raise exception 'busy'; end if;
    select id into v from public.hj_dice_rooms where code = upper(btrim(p_code));
  else select id into v from public.hj_dice_rooms where id = p_room and (code is null or exists (select 1 from public.hj_dice_seats where room_id = p_room and dev = d) or exists (select 1 from public.hj_dice_watch where room_id = p_room and dev = d)); end if;
  if v is null then raise exception 'no_room'; end if;
  if not p_watch then ok := public.hj_dice_sit(v, d, public.hj_name_ok(p_name)); end if;
  if not ok then delete from public.hj_dice_seats where dev = d; insert into public.hj_dice_watch (dev, room_id) values (d, v) on conflict (dev) do update set room_id = v, seen_at = now(); end if;
  return public.hj_dice_view(v, d) || jsonb_build_object('full', not ok and not p_watch);
end $$;
create function public.hj_dice_quick(p_tok text, p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d bytea := public.hj_dice_dev(p_tok); n text := public.hj_name_ok(p_name); v bigint;
begin
  perform public.hj_dice_clean();
  for v in select r.id from public.hj_dice_rooms r where r.code is null and r.phase in ('wait', 'play') and exists (select 1 from public.hj_dice_seats s where s.room_id = r.id and s.seen_at > now() - interval '30 seconds' and s.dev <> d)
      and (select count(*) from public.hj_dice_seats s where s.room_id = r.id and s.seen_at > now() - interval '30 seconds') < r.size order by (r.phase = 'wait') desc, random() limit 8 loop
    if public.hj_dice_sit(v, d, n) then return public.hj_dice_view(v, d); end if;
  end loop;
  return public.hj_dice_open(p_tok, p_name, 4, false);
end $$;
create function public.hj_dice_list() returns jsonb language sql volatile security definer set search_path = '' as $$
  select coalesce(jsonb_agg(q.j order by q.w desc, q.p desc, q.id desc), '[]') from (select r.id, (r.phase = 'wait') w, count(s.*) p, jsonb_build_object('id', r.id, 'size', r.size, 'phase', r.phase, 'left', extract(epoch from r.due - now()), 'names', jsonb_agg(s.name order by s.seat),
    'eyes', (select count(*) from public.hj_dice_watch w where w.room_id = r.id and w.seen_at > now() - interval '25 seconds')) j
    from public.hj_dice_rooms r join public.hj_dice_seats s on s.room_id = r.id and s.seen_at > now() - interval '30 seconds' where r.code is null group by r.id order by w desc, p desc limit 40) q $$;
create function public.hj_dice_sync(p_tok text, p_room bigint) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d bytea := public.hj_dice_dev(p_tok); r public.hj_dice_rooms; k int;
begin
  -- الغرفة تنقفل قبل المقاعد دايم، عشان المتصفحات ما تعلّق بعضها
  select * into r from public.hj_dice_rooms where id = p_room; if r.due <= now() then select * into r from public.hj_dice_rooms where id = p_room for update; end if;
  update public.hj_dice_seats set seen_at = now() where dev = d and room_id = p_room; get diagnostics k = row_count;
  if k = 0 then update public.hj_dice_watch set seen_at = now() where dev = d and room_id = p_room; get diagnostics k = row_count; end if;
  if k = 0 then return jsonb_build_object('gone', true); end if;
  if r.due <= now() then
    delete from public.hj_dice_seats where room_id = r.id and seen_at < now() - interval '30 seconds';
    if r.phase = 'play' and r.g->>'st' <> 'bust' then update public.hj_dice_seats set idle = idle + 1 where room_id = r.id and seat = (r.g->>'turn')::int; end if;
    r := public.hj_dice_move(r, 'auto'); delete from public.hj_dice_seats where room_id = r.id and idle >= 3; perform public.hj_dice_put(r);
  end if;
  return public.hj_dice_view(p_room, d);
end $$;
create function public.hj_dice_act(p_tok text, p_room bigint, p_ver integer, p_act text, p_m jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d bytea := public.hj_dice_dev(p_tok); r public.hj_dice_rooms; s int;
begin
  select * into r from public.hj_dice_rooms where id = p_room for update; if r.id is null then return jsonb_build_object('gone', true); end if;
  update public.hj_dice_seats set seen_at = now(), idle = 0 where dev = d and room_id = r.id returning seat into s;
  if s is null then return public.hj_dice_view(r.id, d); end if;
  if p_act = 'start' and r.phase = 'wait' then r := public.hj_dice_move(r, 'auto'); perform public.hj_dice_put(r);
  elsif p_act = 'again' and r.phase = 'end' then r := public.hj_dice_move(r, 'auto'); perform public.hj_dice_put(r);
  elsif p_act in ('roll', 'pick', 'bank') and r.phase = 'play' and r.ver = p_ver and (r.g->>'turn')::int = s then r := public.hj_dice_move(r, p_act, p_m); perform public.hj_dice_put(r); end if;
  return public.hj_dice_view(r.id, d);
end $$;
create function public.hj_dice_leave(p_tok text) returns void language plpgsql security definer set search_path = '' as $$
declare d bytea := public.hj_dice_dev(p_tok); v bigint; s int; r public.hj_dice_rooms;
begin
  delete from public.hj_dice_watch where dev = d; select room_id into v from public.hj_dice_seats where dev = d; if v is null then return; end if;
  select * into r from public.hj_dice_rooms where id = v for update; delete from public.hj_dice_seats where dev = d and room_id = v returning seat into s; if r.phase = 'play' and (r.g->>'turn')::int = s then r.due := least(r.due, now() + interval '1.5 seconds'); end if;
  if r.id is not null then perform public.hj_dice_put(r); end if;
end $$;
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'hj\_dice\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('hj_dice_open', 'hj_dice_join', 'hj_dice_quick', 'hj_dice_list', 'hj_dice_sync', 'hj_dice_act', 'hj_dice_leave') then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;
