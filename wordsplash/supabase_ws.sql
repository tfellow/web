-- MY Word Splash (함께 하는 워드서치·크로스워드) 표와 규칙 (2026-12-29, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 기록을 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, is_admin_email, roster, nick_of, pl_avatars)을 써요.
-- 구조: 방(ws_games) 하나에 판(ws_boards)이 여러 개. 판은 교사 화면이 만들어 올리고, 정답(words)은 교사에게만 보내요.
--       먼저 찾은 사람은 고유 색인(ws_finds_first_idx)이 정해요. 게임 줄을 잠그고 기다리지 않아서 한꺼번에 눌러도 느려지지 않아요.
--       점수 규칙은 화면 쪽 js/rules.js 와 같아야 해요. 한쪽을 고치면 다른 쪽도 고쳐요.

-- 0) 설정·이용 자격
create table if not exists public.ws_settings (key text primary key, value jsonb not null);
insert into public.ws_settings (key, value) values ('allow_external', 'false') on conflict (key) do nothing;
create or replace function public.ws_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.ws_settings where key = 'allow_external'), false)
$$;
create or replace function public.ws_need(p_admin boolean default false) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.ws_can() or (p_admin and not public.is_admin()) then raise exception 'WS_DENIED'; end if;
end $$;
create or replace function public.ws_ms(t timestamptz) returns bigint language sql immutable as $$ select (extract(epoch from t) * 1000)::bigint $$;
create or replace function public.ws_int(t text, lo int, hi int, d int) returns int language sql immutable as $$ select least(hi, greatest(lo, case when t ~ '^-?\d{1,6}$' then t::int else d end)) $$;

-- 1) 방
create table if not exists public.ws_games (
  id         text primary key,
  pin        text not null,
  host_email text not null,
  host_name  text,
  title      text not null default '함께 하는 낱말판',
  status     text not null default 'lobby' check (status in ('lobby', 'play', 'end', 'final', 'closed')),
  v          int  not null default 1,
  no         int  not null default 0,           -- 지금 판 번호 (0 = 아직 없음)
  mode       text not null default 'solo',      -- solo 개인전 · team 단체전
  teams      int  not null default 3,
  team_names jsonb not null default '[]',
  start_at timestamptz, end_at timestamptz, paused_at timestamptz,
  created_at timestamptz not null default now(), ended_at timestamptz
);
create unique index if not exists ws_games_pin_idx on public.ws_games (pin) where status in ('lobby', 'play', 'end', 'final');
create index if not exists ws_games_time_idx on public.ws_games (created_at desc);

-- 2) 판. words: [{w, ko, en, ex, a, b, d, num, gold}] 정답까지 다 들어 있어요
create table if not exists public.ws_boards (
  game_id text not null references public.ws_games (id) on delete cascade,
  no      int  not null,
  kind    text not null check (kind in ('search', 'cross')),
  share   text not null default 'all' check (share in ('all', 'team', 'me')),
  clue    text not null default 'ko' check (clue in ('en', 'ko', 'def', 'ex')),
  mode    text not null default 'solo',
  echo    int  not null default 8,
  minutes int  not null default 5,
  auto_hint boolean not null default true,
  hint    int  not null default 0,
  cols    int  not null, rows int not null, letters text not null default '',
  salt    text not null,
  words   jsonb not null check (pg_column_size(words) < 200000),
  total   int  not null,
  len_sec numeric,                              -- 실제로 진행한 시간(초)
  created_at timestamptz not null default now(), started_at timestamptz, ended_at timestamptz,
  primary key (game_id, no)
);

-- 3) 사람. pts·n·also 는 지금 판, total 은 이 방에서 한 모든 판의 합
create table if not exists public.ws_players (
  game_id text not null references public.ws_games (id) on delete cascade,
  user_id uuid not null,
  email   text not null,
  nick    text not null default '학생',
  av      jsonb,
  team    int,
  color   int not null default 0,
  pts int not null default 0, n int not null default 0, also int not null default 0, total int not null default 0,
  kicked  boolean not null default false,
  joined_at timestamptz not null default now(), left_at timestamptz,
  primary key (game_id, user_id)
);
create index if not exists ws_players_user_idx on public.ws_players (user_id);
create index if not exists ws_players_email_idx on public.ws_players (email);

-- 4) 찾은 낱말. owner = 판의 주인 (all · t0… · 사람 번호). kind: first 먼저 찾음 · also 덤 · done 완주(i = -1)
create table if not exists public.ws_finds (
  id      bigint generated always as identity primary key,
  game_id text not null, no int not null,
  owner   text not null,
  i       int  not null,
  kind    text not null check (kind in ('first', 'also', 'done')),
  user_id uuid not null, email text not null, team int,
  pts int not null default 0, ms int,
  created_at timestamptz not null default clock_timestamp(),
  foreign key (game_id, no) references public.ws_boards (game_id, no) on delete cascade
);
create unique index if not exists ws_finds_first_idx on public.ws_finds (game_id, no, owner, i) where kind in ('first', 'done');
create unique index if not exists ws_finds_user_idx on public.ws_finds (game_id, no, i, user_id) where kind in ('first', 'also');
create index if not exists ws_finds_who_idx on public.ws_finds (user_id);

-- 5) 판이 끝날 때 남기는 결과 (학생 기록, Teacher Hub, 근거 모음)
create table if not exists public.ws_results (
  game_id text not null, no int not null,
  user_id uuid not null, email text not null,
  kind text not null, team int,
  pts int not null, n int not null, also int not null, total int not null, -- total = 판의 낱말 수
  rank int not null, players int not null,
  day date not null default (now() at time zone 'Asia/Seoul')::date,
  created_at timestamptz not null default now(),
  primary key (game_id, no, user_id),
  foreign key (game_id, no) references public.ws_boards (game_id, no) on delete cascade
);
create index if not exists ws_results_user_idx on public.ws_results (user_id, created_at desc);
create index if not exists ws_results_email_idx on public.ws_results (email);

-- 6) 알림: 서버가 비공개 채널로 보내요. 못 보내도 게임은 계속돼요 (화면이 몇 초마다 스스로 물어봐요)
--    ws:<방> 모두 · ws:<방>:host 전자칠판 · ws:<방>:t0… 팀
create or replace function public.ws_emit(p_game text, p_event text, p_payload jsonb, p_sub text default null) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform realtime.send(p_payload, p_event, 'ws:' || p_game || coalesce(':' || p_sub, ''), true);
exception when others then raise warning 'ws_emit %', sqlerrm;
end $$;

-- 7) 상태
-- (팀 번호는 k. ws_finds 에 i 칸이 있어서 i 라고 쓰면 그 칸으로 읽혀요)
create or replace function public.ws_team_json(g public.ws_games) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when g.mode <> 'team' then '[]'::jsonb else (
    select jsonb_agg(jsonb_build_object('name', coalesce(nullif(g.team_names ->> k, ''), (k + 1) || '팀'),
      'pts', coalesce((select sum(pts) from public.ws_players where game_id = g.id and team = k and not kicked), 0) + coalesce((select sum(pts) from public.ws_finds where game_id = g.id and no = g.no and owner = 't' || k and kind = 'done'), 0),
      'n', (select count(*) from public.ws_finds where game_id = g.id and no = g.no and kind = 'first' and team = k),
      'total', coalesce((select sum(total) from public.ws_players where game_id = g.id and team = k and not kicked), 0) + coalesce((select sum(pts) from public.ws_finds where game_id = g.id and owner = 't' || k and kind = 'done'), 0)) order by k)
    from generate_series(0, g.teams - 1) k) end
$$;
-- 모두에게 똑같은 상태
create or replace function public.ws_state_json(g public.ws_games) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('v', g.v, 'status', case when g.status = 'closed' then 'final' else g.status end, 'title', g.title, 'no', g.no, 'mode', g.mode,
    'paused', g.paused_at is not null, 'startAt', public.ws_ms(g.start_at), 'endAt', public.ws_ms(g.end_at), 'pausedAt', public.ws_ms(g.paused_at),
    'hint', coalesce(b.hint, 0), 'kind', b.kind, 'share', b.share, 'clue', b.clue, 'echo', b.echo, 'minutes', b.minutes, 'size', b.total, 'cols', b.cols, 'rows', b.rows,
    'scores', coalesce((select jsonb_object_agg(user_id, jsonb_build_array(pts, n, also, total)) from public.ws_players where game_id = g.id and not kicked), '{}'::jsonb),
    'teams', public.ws_team_json(g))
  from (select 1) one left join public.ws_boards b on b.game_id = g.id and b.no = g.no
$$;
create or replace function public.ws_owner(p_share text, p_user uuid, p_team int) returns text language sql immutable as $$
  select case p_share when 'all' then 'all' when 'team' then 't' || coalesce(p_team, 0) else p_user::text end
$$;
-- 찾은 낱말 한 줄: [번호, 주인, 찾은 사람, 시각, 점수, 낱말, 시작 칸, 끝 칸]
create or replace function public.ws_find_json(f public.ws_finds, p_words jsonb) returns jsonb language sql stable as $$
  select jsonb_build_array(f.i, f.owner, f.user_id, public.ws_ms(f.created_at), f.pts, p_words -> f.i ->> 'w', (p_words -> f.i ->> 'a')::int, (p_words -> f.i ->> 'b')::int)
$$;
create or replace function public.ws_player_json(p public.ws_players) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('uid', p.user_id, 'nick', p.nick, 'av', p.av, 'team', p.team, 'color', p.color, 'online', p.left_at is null)
$$;
-- 바뀐 방을 저장하고 번호(v)를 올려 모두에게 알려요
create or replace function public.ws_put(g public.ws_games) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare r public.ws_games; s jsonb;
begin
  update public.ws_games set status = g.status, v = v + 1, no = g.no, mode = g.mode, teams = g.teams, team_names = g.team_names, title = g.title,
    start_at = g.start_at, end_at = g.end_at, paused_at = g.paused_at, ended_at = g.ended_at where id = g.id returning * into r;
  s := public.ws_state_json(r);
  perform public.ws_emit(g.id, 'state', s);
  return s;
end $$;
-- 팀이 없는 사람을 인원이 적은 팀에 하나씩 넣어요
create or replace function public.ws_fill_teams(p_game text, p_teams int) returns void
language plpgsql volatile security definer set search_path = public as $$
declare p record; k int;
begin
  for p in select user_id from public.ws_players where game_id = p_game and not kicked and (team is null or team >= p_teams) order by random() loop
    select i into k from generate_series(0, p_teams - 1) i order by (select count(*) from public.ws_players x where x.game_id = p_game and x.team = i and not x.kicked and x.left_at is null), random() limit 1;
    update public.ws_players set team = k where game_id = p_game and user_id = p.user_id;
  end loop;
end $$;
-- 판 끝내기: 순위와 결과를 남겨요
create or replace function public.ws_finish(g public.ws_games) returns public.ws_games
language plpgsql volatile security definer set search_path = public as $$
declare b public.ws_boards; t timestamptz := clock_timestamp();
begin
  select * into b from public.ws_boards where game_id = g.id and no = g.no;
  insert into public.ws_results (game_id, no, user_id, email, kind, team, pts, n, also, total, rank, players)
    select g.id, g.no, p.user_id, p.email, b.kind, case when g.mode = 'team' then p.team end, p.pts, p.n, p.also, b.total, rank() over (order by p.pts desc, p.n desc), count(*) over ()
      from public.ws_players p where p.game_id = g.id and not p.kicked and (p.left_at is null or p.pts > 0)
    on conflict (game_id, no, user_id) do nothing;
  update public.ws_boards set ended_at = t, len_sec = greatest(0, extract(epoch from least(t, coalesce(g.end_at, t)) - g.start_at)) where game_id = g.id and no = g.no;
  g.status := 'end'; g.paused_at := null; g.ended_at := t;
  return g;
end $$;

-- 8) 방: 만들기·찾기·들어가기
create or replace function public.ws_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('email', lower(coalesce(auth.jwt() ->> 'email', '')), 'admin', public.is_admin(), 'can', public.ws_can(),
    'nick', public.nick_of(auth.jwt() ->> 'email'), 'name', (select name from public.roster where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1),
    'av', (select jsonb_build_object('chr', chr, 'wear', wear) from public.pl_avatars where user_id = auth.uid()),
    'now', public.ws_ms(clock_timestamp()))
$$;
create or replace function public.ws_create(p_title text default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare me text := lower(auth.jwt() ->> 'email'); gid text; pn text; o record;
begin
  perform public.ws_need(true);
  -- 전에 열어 둔 내 방은 닫아요. 한 판도 하지 않은 방은 지워요
  for o in select * from public.ws_games where host_email = me and status <> 'closed' for update loop
    if o.status = 'play' then o := public.ws_finish(o); end if;
    if exists (select 1 from public.ws_boards where game_id = o.id and started_at is not null) then
      delete from public.ws_boards where game_id = o.id and started_at is null;
      update public.ws_games set status = 'closed', v = v + 1, ended_at = coalesce(ended_at, clock_timestamp()) where id = o.id;
    else delete from public.ws_games where id = o.id; end if;
    perform public.ws_emit(o.id, 'gone', '{}');
  end loop;
  for i in 1 .. 20 loop
    gid := substr(md5(random()::text || clock_timestamp()::text), 1, 12); pn := (100000 + floor(random() * 900000))::int::text;
    begin
      insert into public.ws_games (id, pin, host_email, host_name, title)
        values (gid, pn, me, coalesce((select name from public.roster where lower(email) = me limit 1), '선생님'), left(coalesce(nullif(trim(p_title), ''), '함께 하는 낱말판'), 40));
      return jsonb_build_object('gameId', gid, 'pin', pn);
    exception when unique_violation then null; end;
  end loop;
  raise exception 'WS_PIN';
end $$;
create or replace function public.ws_resume() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.ws_need(true);
  return (select jsonb_build_object('gameId', id, 'pin', pin, 'status', status) from public.ws_games
    where host_email = lower(auth.jwt() ->> 'email') and status <> 'closed' and created_at > now() - interval '5 hours' order by created_at desc limit 1);
end $$;
create or replace function public.ws_open_games() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.ws_need();
  return coalesce((select jsonb_agg(jsonb_build_object('gameId', g.id, 'title', g.title, 'status', g.status,
      'count', (select count(*) from public.ws_players p where p.game_id = g.id and not p.kicked and p.left_at is null),
      'mine', exists (select 1 from public.ws_players p where p.game_id = g.id and p.user_id = auth.uid() and not p.kicked)) order by g.created_at desc)
    from public.ws_games g where g.status in ('lobby', 'play', 'end') and g.created_at > now() - interval '3 hours'
      and coalesce(g.ended_at, g.end_at, g.start_at, g.created_at) > now() - interval '50 minutes'), '[]'::jsonb);
end $$;
create or replace function public.ws_join(p_key text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.ws_games; p public.ws_players; me text := lower(auth.jwt() ->> 'email'); tm int; cl int;
begin
  perform public.ws_need();
  select * into g from public.ws_games where status <> 'closed' and (pin = trim(p_key) or id = trim(p_key)) for update;
  if not found then raise exception 'WS_NO_GAME'; end if;
  select * into p from public.ws_players where game_id = g.id and user_id = auth.uid();
  if p.kicked then raise exception 'WS_KICKED'; end if;
  if p.user_id is null and (select count(*) from public.ws_players where game_id = g.id and not kicked) >= 60 then raise exception 'WS_FULL'; end if;
  tm := p.team; cl := p.color;
  if g.mode = 'team' and (tm is null or tm >= g.teams) then
    select i into tm from generate_series(0, g.teams - 1) i
      order by (select count(*) from public.ws_players x where x.game_id = g.id and x.team = i and not x.kicked and x.left_at is null), random() limit 1;
  end if;
  if cl is null then select coalesce(max(color), -1) + 1 into cl from public.ws_players where game_id = g.id; end if;
  insert into public.ws_players (game_id, user_id, email, nick, av, team, color)
    values (g.id, auth.uid(), me, public.nick_of(me), (select jsonb_build_object('chr', chr, 'wear', wear) from public.pl_avatars where user_id = auth.uid()), tm, cl)
    on conflict (game_id, user_id) do update set nick = excluded.nick, av = excluded.av, left_at = null, team = excluded.team returning * into p;
  perform public.ws_emit(g.id, 'player', public.ws_player_json(p));
  return jsonb_build_object('gameId', g.id);
end $$;
create or replace function public.ws_leave(p_game text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare p public.ws_players;
begin
  update public.ws_players set left_at = clock_timestamp() where game_id = p_game and user_id = auth.uid() and left_at is null returning * into p;
  if found then perform public.ws_emit(p_game, 'player', public.ws_player_json(p)); end if;
end $$;
-- 지금 상태, 사람들, 내가 볼 수 있는 찾은 낱말. 교사에게만 이름·학번을 함께 줘요
create or replace function public.ws_room(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards; ad boolean := public.is_admin(); me public.ws_players; own text;
begin
  perform public.ws_need();
  select * into g from public.ws_games where id = p_game;
  if not found then return jsonb_build_object('gone', true); end if;
  select * into me from public.ws_players where game_id = p_game and user_id = auth.uid() and not kicked;
  if not ad and not found then return jsonb_build_object('gone', true); end if;
  select * into b from public.ws_boards where game_id = g.id and no = g.no;
  own := public.ws_owner(b.share, me.user_id, me.team);
  return jsonb_build_object('gone', g.status = 'closed', 'now', public.ws_ms(clock_timestamp()), 'state', public.ws_state_json(g),
    'finds', coalesce((select jsonb_agg(public.ws_find_json(f, b.words) order by f.id) from public.ws_finds f where f.game_id = g.id and f.no = g.no and f.kind = 'first' and (ad or b.share = 'all' or f.owner = own)), '[]'::jsonb),
    'mine', coalesce((select jsonb_agg(jsonb_build_array(f.i, f.kind, f.pts)) from public.ws_finds f where f.game_id = g.id and f.no = g.no and f.user_id = auth.uid() and f.kind <> 'done'), '[]'::jsonb),
    'done', coalesce((select jsonb_agg(jsonb_build_array(f.owner, f.pts, public.ws_ms(f.created_at)) order by f.id) from public.ws_finds f where f.game_id = g.id and f.no = g.no and f.kind = 'done'), '[]'::jsonb),
    'players', coalesce((
      select jsonb_agg(public.ws_player_json(p) || case when ad then jsonb_build_object('name', coalesce(r.name, ''), 'no', coalesce((r.grade * 10000 + r.class_no * 100 + r.student_no)::text, '')) else '{}'::jsonb end order by p.joined_at)
      from public.ws_players p left join lateral (select name, grade, class_no, student_no from public.roster where ad and lower(email) = p.email limit 1) r on true
      where p.game_id = p_game and not p.kicked), '[]'::jsonb));
end $$;
-- 정답 확인용 해시 (js/rules.js 의 hash 와 같은 FNV-1a 32비트, 36진수). 학생 기기가 틀린 답을 스스로 걸러요
create or replace function public.ws_hash(p text) returns text language plpgsql immutable as $$
declare h bigint := 2166136261; s text := ''; c text := '0123456789abcdefghijklmnopqrstuvwxyz';
begin
  for i in 1 .. length(p) loop h := ((h # ascii(substr(p, i, 1))::bigint) * 16777619) & 4294967295; end loop;
  if h = 0 then return '0'; end if;
  while h > 0 loop s := substr(c, (h % 36)::int + 1, 1) || s; h := h / 36; end loop;
  return s;
end $$;
-- 판 받기 (게임마다 한 번). 학생에게는 풀이만, 판이 끝난 뒤나 교사에게는 정답까지
create or replace function public.ws_board(p_game text, p_no int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards; ad boolean := public.is_admin(); opened boolean; items jsonb;
begin
  perform public.ws_need();
  select * into g from public.ws_games where id = p_game;
  if not ad and not exists (select 1 from public.ws_players where game_id = p_game and user_id = auth.uid() and not kicked) then raise exception 'WS_DENIED'; end if;
  select * into b from public.ws_boards where game_id = p_game and no = p_no; if not found then raise exception 'WS_NO_GAME'; end if;
  opened := ad or b.ended_at is not null;
  if not opened and b.started_at is null then raise exception 'WS_WAIT'; end if;
  select jsonb_agg(case when opened then x || jsonb_build_object('i', o - 1, 'len', length(x ->> 'w')) else
      jsonb_strip_nulls(jsonb_build_object('i', o - 1, 'len', length(x ->> 'w'), 'gold', x -> 'gold', 'clue', x ->> 'clue', 'h', public.ws_hash(b.salt || ':' || (o - 1) || ':' || (x ->> 'w')),
        'w', case when b.clue = 'en' then x ->> 'w' end,
        'a', case when b.kind = 'cross' then (x ->> 'a')::int end, 'd', case when b.kind = 'cross' then (x ->> 'd')::int end, 'num', case when b.kind = 'cross' then (x ->> 'num')::int end)) end order by o)
    into items from jsonb_array_elements(b.words) with ordinality as e (x, o);
  return jsonb_build_object('no', b.no, 'kind', b.kind, 'share', b.share, 'clue', b.clue, 'mode', b.mode, 'cols', b.cols, 'rows', b.rows, 'letters', b.letters, 'salt', b.salt, 'open', opened, 'items', items);
end $$;
-- 힌트 (단계가 오른 뒤에 받아요): 1 첫 글자, 2 워드서치는 첫 글자 칸, 크로스워드는 한 글자 건너 한 글자
create or replace function public.ws_hints(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards; lv int;
begin
  perform public.ws_need();
  if not public.is_admin() and not exists (select 1 from public.ws_players where game_id = p_game and user_id = auth.uid() and not kicked) then raise exception 'WS_DENIED'; end if;
  select * into g from public.ws_games where id = p_game; select * into b from public.ws_boards where game_id = p_game and no = g.no;
  if not found or b.hint = 0 then return '{}'::jsonb; end if;
  lv := b.hint;
  return jsonb_build_object('no', b.no, 'level', lv, 'items', (select jsonb_agg(case
      when b.kind = 'cross' then to_jsonb((select string_agg(case when k = 1 or (lv >= 2 and k % 2 = 1) then substr(x ->> 'w', k, 1) else '.' end, '' order by k) from generate_series(1, length(x ->> 'w')) k))
      when lv >= 2 or b.clue = 'en' then jsonb_build_array(left(x ->> 'w', 1), (x ->> 'a')::int)
      else jsonb_build_array(left(x ->> 'w', 1), null) end order by o) from jsonb_array_elements(b.words) with ordinality as e (x, o)));
end $$;
-- 가벼운 확인: 번호(v), 사람 수, 내 판에서 찾은 수, 내 등수. 화면은 달라졌을 때만 ws_room 을 불러요. -1 은 없어졌거나 내보내진 방
create or replace function public.ws_ver(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.ws_games; me public.ws_players; ad boolean := public.is_admin(); sh text;
begin
  select * into g from public.ws_games where id = p_game and status <> 'closed'; if not found then return '{"v": -1}'::jsonb; end if;
  select * into me from public.ws_players where game_id = g.id and user_id = auth.uid() and not kicked; if not found and not ad then return '{"v": -1}'::jsonb; end if;
  select share into sh from public.ws_boards where game_id = g.id and no = g.no;
  return jsonb_build_object('v', g.v, 'now', public.ws_ms(clock_timestamp()),
    'p', (select count(*) || '/' || count(*) filter (where left_at is null) from public.ws_players where game_id = g.id and not kicked),
    'c', (select count(*) from public.ws_finds where game_id = g.id and no = g.no and kind = 'first' and (ad or owner = public.ws_owner(sh, me.user_id, me.team))),
    'top', (select jsonb_agg(jsonb_build_array(user_id, pts, n, also, total)) from (select * from public.ws_players where game_id = g.id and not kicked order by pts desc, n desc limit 5) t),
    'me', case when me.user_id is not null then jsonb_build_array(me.pts, me.n, me.also, me.total, (select count(*) + 1 from public.ws_players x where x.game_id = g.id and not x.kicked and (x.pts > me.pts or (x.pts = me.pts and x.n > me.n)))) end,
    'teams', case when g.mode = 'team' then public.ws_team_json(g) end);
end $$;

-- 9) 진행 (교사)
create or replace function public.ws_host(p_game text, p_do text, p_arg jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards; t timestamptz := clock_timestamp(); d interval; a jsonb := coalesce(p_arg, '{}'); p public.ws_players; ws jsonb; n int;
begin
  perform public.ws_need(true);
  select * into g from public.ws_games where id = p_game for update;
  if not found then raise exception 'WS_NO_GAME'; end if;
  if p_do = 'board' then
    -- 다음 판 올리기: 대기실, 판이 끝난 뒤, 총점 시상 뒤에 할 수 있어요
    if g.status = 'play' then raise exception 'WS_BUSY'; end if;
    delete from public.ws_boards where game_id = g.id and started_at is null;
    ws := a -> 'words'; n := case when jsonb_typeof(ws) = 'array' then jsonb_array_length(ws) else 0 end;
    if n < 2 or n > 80 or exists (select 1 from jsonb_array_elements(ws) x where coalesce(x ->> 'w', '') !~ '^[a-z]{3,14}$' or coalesce(x ->> 'a', '') !~ '^\d{1,4}$' or coalesce(x ->> 'b', '') !~ '^\d{1,4}$') then raise exception 'WS_BAD'; end if;
    b.cols := public.ws_int(a ->> 'cols', 3, 40, 12); b.rows := public.ws_int(a ->> 'rows', 1, 40, 12);
    if a ->> 'kind' = 'search' and (coalesce(a ->> 'letters', '') !~ '^[a-z]+$' or length(a ->> 'letters') <> b.cols * b.rows) then raise exception 'WS_BAD'; end if;
    g.no := coalesce((select max(no) from public.ws_boards where game_id = g.id), 0) + 1;
    g.mode := case when a ->> 'mode' = 'team' then 'team' else 'solo' end;
    g.teams := public.ws_int(a ->> 'teams', 2, 6, 3);
    g.team_names := case when jsonb_typeof(a -> 'teamNames') = 'array' then (select coalesce(jsonb_agg(left(x, 12)), '[]'::jsonb) from (select x from jsonb_array_elements_text(a -> 'teamNames') x limit 6) q) else '[]'::jsonb end;
    if nullif(trim(a ->> 'title'), '') is not null then g.title := left(trim(a ->> 'title'), 40); end if;
    insert into public.ws_boards (game_id, no, kind, share, clue, mode, echo, minutes, auto_hint, hint, cols, rows, letters, salt, words, total)
      values (g.id, g.no, case when a ->> 'kind' = 'cross' then 'cross' else 'search' end,
        case when a ->> 'share' = 'me' then 'me' when a ->> 'share' = 'team' and g.mode = 'team' then 'team' else 'all' end,
        case when a ->> 'clue' in ('ko', 'def', 'ex') then a ->> 'clue' when a ->> 'clue' = 'en' and a ->> 'kind' <> 'cross' then 'en' else 'ko' end,
        g.mode, public.ws_int(a ->> 'echo', 0, 20, 8), public.ws_int(a ->> 'minutes', 0, 40, 5), coalesce(a ->> 'autoHint', 'true') = 'true', case when a ->> 'first' = 'true' then 1 else 0 end,
        b.cols, b.rows, case when a ->> 'kind' = 'search' then a ->> 'letters' else '' end, substr(md5(random()::text), 1, 8),
        (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('w', x ->> 'w', 'ko', left(coalesce(x ->> 'ko', ''), 80), 'en', left(coalesce(x ->> 'en', ''), 200), 'ex', left(coalesce(x ->> 'ex', ''), 240), 'clue', left(coalesce(x ->> 'clue', ''), 240),
            'a', (x ->> 'a')::int, 'b', (x ->> 'b')::int, 'd', case when x ->> 'd' in ('0', '1') then (x ->> 'd')::int end, 'num', case when x ->> 'num' ~ '^\d{1,3}$' then (x ->> 'num')::int end, 'gold', case when x ->> 'gold' = 'true' then true end)) order by o) from jsonb_array_elements(ws) with ordinality as e (x, o)), n);
    update public.ws_players set pts = 0, n = 0, also = 0 where game_id = g.id;
    if g.mode = 'team' then perform public.ws_fill_teams(g.id, g.teams); perform public.ws_emit(g.id, 'teams', (select coalesce(jsonb_object_agg(user_id, team), '{}'::jsonb) from public.ws_players where game_id = g.id and not kicked)); end if;
    g.status := 'lobby'; g.start_at := null; g.end_at := null; g.paused_at := null;
    return public.ws_put(g);
  elsif p_do = 'start' then
    if g.status <> 'lobby' or g.no = 0 then return public.ws_state_json(g); end if;
    select * into b from public.ws_boards where game_id = g.id and no = g.no;
    if g.mode = 'team' then perform public.ws_fill_teams(g.id, g.teams); end if;
    g.status := 'play'; g.start_at := t + interval '5 seconds'; g.end_at := case when b.minutes > 0 then g.start_at + make_interval(mins => b.minutes) end; g.ended_at := null;
    update public.ws_boards set started_at = g.start_at where game_id = g.id and no = g.no;
    return public.ws_put(g);
  elsif p_do = 'kick' then
    update public.ws_players set kicked = true, left_at = t where game_id = g.id and user_id = (a ->> 'uid')::uuid returning * into p;
    if found then perform public.ws_emit(g.id, 'kick', jsonb_build_object('uid', p.user_id)); end if;
    return public.ws_put(g);
  elsif p_do = 'team' then
    if g.mode <> 'team' or g.status = 'play' then return public.ws_state_json(g); end if;
    update public.ws_players set team = public.ws_int(a ->> 'team', 0, g.teams - 1, 0) where game_id = g.id and user_id = (a ->> 'uid')::uuid returning * into p;
    if found then perform public.ws_emit(g.id, 'player', public.ws_player_json(p)); end if;
    return public.ws_put(g);
  elsif p_do = 'shuffle' then
    if g.mode <> 'team' or g.status = 'play' then return public.ws_state_json(g); end if;
    update public.ws_players x set team = r.k from (select user_id, ((row_number() over (order by random()) - 1) % g.teams)::int k from public.ws_players where game_id = g.id and not kicked and left_at is null) r
      where x.game_id = g.id and x.user_id = r.user_id;
    perform public.ws_emit(g.id, 'teams', (select coalesce(jsonb_object_agg(user_id, team), '{}'::jsonb) from public.ws_players where game_id = g.id and not kicked));
    return public.ws_put(g);
  elsif p_do = 'final' then
    if g.status = 'play' then g := public.ws_finish(g); end if;
    g.status := 'final'; return public.ws_put(g);
  elsif p_do = 'close' then
    if g.status = 'play' then g := public.ws_finish(g); end if;
    delete from public.ws_boards where game_id = g.id and started_at is null;
    if exists (select 1 from public.ws_boards where game_id = g.id) then update public.ws_games set status = 'closed', v = v + 1, ended_at = coalesce(g.ended_at, t) where id = g.id;
    else delete from public.ws_games where id = g.id; end if;
    perform public.ws_emit(g.id, 'gone', '{}');
    return '{}'::jsonb;
  end if;
  if g.status <> 'play' then return public.ws_state_json(g); end if;
  if p_do = 'end' then return public.ws_put(public.ws_finish(g));
  elsif p_do = 'pause' then if g.paused_at is null then g.paused_at := t; end if;
  elsif p_do = 'unpause' then
    if g.paused_at is not null then d := t - g.paused_at + interval '1 second'; g.paused_at := null; g.start_at := g.start_at + d; g.end_at := g.end_at + d; end if;
  elsif p_do = 'extend' then if g.end_at is not null then g.end_at := greatest(g.end_at, t) + make_interval(mins => public.ws_int(a ->> 'min', 1, 30, 1)); end if;
  elsif p_do = 'hint' then update public.ws_boards set hint = least(2, hint + 1) where game_id = g.id and no = g.no;
  else raise exception 'WS_BAD'; end if;
  return public.ws_put(g);
end $$;

-- 10) 시간이 되면: 자동 힌트, 끝. 교사 화면이 부르고, 멈춰 있으면 학생 화면이 조금 늦게 대신 불러요
create or replace function public.ws_tick(p_game text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards; t timestamptz; lv int;
begin
  perform public.ws_need();
  if not public.is_admin() and not exists (select 1 from public.ws_players where game_id = p_game and user_id = auth.uid() and not kicked) then raise exception 'WS_DENIED'; end if;
  select * into g from public.ws_games where id = p_game and status = 'play' and paused_at is null for update skip locked;
  if not found then return null; end if;
  t := clock_timestamp();
  if t >= g.end_at then return public.ws_put(public.ws_finish(g)); end if;
  select * into b from public.ws_boards where game_id = g.id and no = g.no;
  if b.auto_hint and b.minutes > 0 and b.hint < 2 then
    lv := case when t >= g.end_at - make_interval(secs => b.minutes * 15) then 2 when t >= g.end_at - make_interval(secs => b.minutes * 30) then 1 else 0 end;
    if lv > b.hint then update public.ws_boards set hint = lv where game_id = g.id and no = g.no; return public.ws_put(g); end if;
  end if;
  return null;
end $$;

-- 11) 학생이 낱말을 찾았을 때. 먼저 도착한 한 명만 'first' (고유 색인이 정해요)
create or replace function public.ws_find(p_game text, p_no int, p_i int, p_w text, p_a int default null, p_b int default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards; p public.ws_players; f public.ws_finds; x jsonb; own text; t timestamptz := clock_timestamp(); pt int; ms int; c int; rk int; nv int; sc jsonb; ends timestamptz; fin jsonb := null;
begin
  perform public.ws_need();
  select * into g from public.ws_games where id = p_game;
  if not found or g.status <> 'play' or g.paused_at is not null or g.no <> p_no then return jsonb_build_object('r', 'closed'); end if;
  if t < g.start_at - interval '200 milliseconds' then return jsonb_build_object('r', 'closed'); end if;
  if t >= g.end_at + interval '400 milliseconds' then return jsonb_build_object('r', 'late'); end if;
  select * into p from public.ws_players where game_id = g.id and user_id = auth.uid() and not kicked;
  if not found then raise exception 'WS_KICKED'; end if;
  select * into b from public.ws_boards where game_id = g.id and no = p_no;
  x := b.words -> p_i;
  if p_i < 0 or x is null or lower(coalesce(p_w, '')) <> x ->> 'w' then return jsonb_build_object('r', 'wrong'); end if;
  if b.kind = 'search' and not ((p_a = (x ->> 'a')::int and p_b = (x ->> 'b')::int) or (p_a = (x ->> 'b')::int and p_b = (x ->> 'a')::int)) then return jsonb_build_object('r', 'wrong'); end if;
  own := public.ws_owner(b.share, p.user_id, p.team);
  pt := length(x ->> 'w') * case when x ->> 'gold' = 'true' then 2 else 1 end;
  ms := greatest(0, extract(epoch from t - g.start_at) * 1000)::int;
  -- 3초 넘게 기다리게 되면 그만둬요 (줄이 길어지면 다른 앱까지 느려져요). 화면이 한 번 더 보내요
  perform set_config('lock_timeout', '3s', true);
  insert into public.ws_finds (game_id, no, owner, i, kind, user_id, email, team, pts, ms) values (g.id, p_no, own, p_i, 'first', p.user_id, p.email, p.team, pt, ms) on conflict do nothing returning * into f;
  if not found then
    select * into f from public.ws_finds where game_id = g.id and no = p_no and owner = own and i = p_i and kind = 'first';
    if f.user_id = p.user_id then return jsonb_build_object('r', 'mine'); end if;
    if b.share <> 'all' or t > f.created_at + make_interval(secs => b.echo) + interval '600 milliseconds' then return jsonb_build_object('r', 'taken', 'f', public.ws_find_json(f, b.words)); end if;
    insert into public.ws_finds (game_id, no, owner, i, kind, user_id, email, team, pts, ms) values (g.id, p_no, own, p_i, 'also', p.user_id, p.email, p.team, 2, ms) on conflict do nothing;
    if not found then return jsonb_build_object('r', 'mine'); end if;
    update public.ws_players set pts = pts + 2, also = also + 1, total = total + 2 where game_id = g.id and user_id = p.user_id returning * into p;
    perform public.ws_emit(g.id, 'also', jsonb_build_object('i', p_i, 'uid', p.user_id, 'sc', jsonb_build_array(p.pts, p.n, p.also, p.total)), 'host');
    return jsonb_build_object('r', 'also', 'pts', 2, 'sc', jsonb_build_array(p.pts, p.n, p.also, p.total));
  end if;
  update public.ws_players as u set pts = u.pts + pt, n = u.n + 1, total = u.total + pt where u.game_id = g.id and u.user_id = p.user_id returning * into p;
  -- 판을 다 채웠는지. 마지막 몇 개에서만 방을 잠가서 두 명이 동시에 끝내도 놓치지 않아요
  select count(*) into c from public.ws_finds where game_id = g.id and no = p_no and owner = own and kind = 'first';
  if c >= b.total - 3 then
    perform 1 from public.ws_games where id = g.id for update;
    select count(*) into c from public.ws_finds where game_id = g.id and no = p_no and owner = own and kind = 'first';
    select end_at into g.end_at from public.ws_games where id = g.id;
    if c >= b.total then
      if b.share = 'all' then ends := least(coalesce(g.end_at, 'infinity'), t + make_interval(secs => b.echo) + interval '2 seconds');
      else
        select count(*) + 1 into rk from public.ws_finds where game_id = g.id and no = p_no and kind = 'done';
        insert into public.ws_finds (game_id, no, owner, i, kind, user_id, email, team, pts, ms) values (g.id, p_no, own, -1, 'done', p.user_id, p.email, p.team, case rk when 1 then 10 when 2 then 7 when 3 then 5 else 3 end, ms) on conflict do nothing returning * into f;
        if found then
          fin := jsonb_build_array(own, f.pts, public.ws_ms(f.created_at));
          if b.share = 'me' then update public.ws_players as u set pts = u.pts + f.pts, total = u.total + f.pts where u.game_id = g.id and u.user_id = p.user_id returning * into p; end if;
          -- 모두 끝냈으면 기다리지 않고 마쳐요
          if rk >= (select count(distinct public.ws_owner(b.share, user_id, team)) from public.ws_players where game_id = g.id and not kicked and left_at is null) then ends := least(coalesce(g.end_at, 'infinity'), t + interval '3 seconds'); end if;
        end if;
      end if;
    end if;
  end if;
  sc := jsonb_build_array(p.pts, p.n, p.also, p.total);
  if b.share = 'all' or ends is not null then update public.ws_games set v = v + 1, end_at = coalesce(ends, end_at) where id = g.id returning v into nv; else nv := g.v; end if;
  x := jsonb_build_object('v', nv, 'no', p_no, 'f', jsonb_build_array(p_i, own, p.user_id, public.ws_ms(t), pt, x ->> 'w', (x ->> 'a')::int, (x ->> 'b')::int), 'sc', sc, 'endAt', public.ws_ms(ends), 'done', fin);
  if b.share = 'all' then perform public.ws_emit(g.id, 'find', x);
  else
    perform public.ws_emit(g.id, 'find', x, 'host');
    if b.share = 'team' then perform public.ws_emit(g.id, 'find', x, own); end if;
    if fin is not null or ends is not null then perform public.ws_emit(g.id, 'done', jsonb_build_object('v', nv, 'no', p_no, 'done', fin, 'endAt', public.ws_ms(ends))); end if;
  end if;
  return x || jsonb_build_object('r', 'first', 'pts', pt);
end $$;

-- 12) 기록
create or replace function public.ws_mine() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.ws_need();
  return coalesce((select jsonb_agg(x order by x ->> 'at' desc) from (
    select jsonb_build_object('gameId', r.game_id, 'no', r.no, 'title', g.title, 'at', b.started_at, 'kind', r.kind, 'clue', b.clue, 'pts', r.pts, 'n', r.n, 'also', r.also, 'total', r.total, 'rank', r.rank, 'of', r.players,
      'words', (select jsonb_agg(jsonb_build_object('w', e.x ->> 'w', 'ko', e.x ->> 'ko', 'en', e.x ->> 'en', 'ok', exists (select 1 from public.ws_finds f where f.game_id = r.game_id and f.no = r.no and f.user_id = r.user_id and f.i = e.o - 1 and f.kind <> 'done')) order by e.o) from jsonb_array_elements(b.words) with ordinality as e (x, o))) x
    from public.ws_results r join public.ws_boards b on b.game_id = r.game_id and b.no = r.no join public.ws_games g on g.id = r.game_id
    where r.user_id = auth.uid() order by r.created_at desc limit 60) q), '[]'::jsonb);
end $$;
create or replace function public.ws_list() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare o public.ws_games;
begin
  perform public.ws_need(true);
  -- 화면이 닫혀서 끝맺지 못한 방을 정리해요
  for o in select * from public.ws_games where status = 'play' and coalesce(end_at, start_at + interval '2 hours') < now() - interval '10 minutes' for update skip locked loop
    o := public.ws_finish(o); update public.ws_games set status = 'closed', v = v + 1, ended_at = o.ended_at, paused_at = null where id = o.id;
  end loop;
  update public.ws_games g set status = 'closed' where status in ('lobby', 'end', 'final') and created_at < now() - interval '1 day' and exists (select 1 from public.ws_boards where game_id = g.id and started_at is not null);
  delete from public.ws_games g where status = 'lobby' and created_at < now() - interval '1 day' and not exists (select 1 from public.ws_boards where game_id = g.id and started_at is not null);
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('gameId', b.game_id, 'no', b.no, 'title', g.title, 'at', b.started_at, 'kind', b.kind, 'share', b.share, 'mode', b.mode, 'clue', b.clue, 'cols', b.cols, 'rows', b.rows, 'total', b.total,
      'found', (select count(distinct i) from public.ws_finds f where f.game_id = b.game_id and f.no = b.no and f.kind = 'first'),
      'count', (select count(*) from public.ws_results r where r.game_id = b.game_id and r.no = b.no),
      'top', coalesce((select jsonb_agg(jsonb_build_object('nick', nick, 'pts', pts)) from (select p.nick, r.pts from public.ws_results r join public.ws_players p on p.game_id = r.game_id and p.user_id = r.user_id where r.game_id = b.game_id and r.no = b.no order by r.rank limit 3) t), '[]'::jsonb)) x
    from public.ws_boards b join public.ws_games g on g.id = b.game_id where b.ended_at is not null order by b.started_at desc limit 200) q), '[]'::jsonb);
end $$;
create or replace function public.ws_result(p_game text, p_no int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.ws_games; b public.ws_boards;
begin
  perform public.ws_need(true);
  select * into g from public.ws_games where id = p_game; select * into b from public.ws_boards where game_id = p_game and no = p_no; if not found then raise exception 'WS_NO_GAME'; end if;
  return jsonb_build_object('gameId', g.id, 'no', b.no, 'title', g.title, 'at', b.started_at, 'kind', b.kind, 'share', b.share, 'mode', b.mode, 'clue', b.clue, 'cols', b.cols, 'rows', b.rows, 'letters', b.letters, 'teamNames', g.team_names,
    'words', (select jsonb_agg(e.x || jsonb_build_object('found', (select count(*) from public.ws_finds f where f.game_id = b.game_id and f.no = b.no and f.i = e.o - 1 and f.kind <> 'done'),
        'by', (select p.nick from public.ws_finds f join public.ws_players p on p.game_id = f.game_id and p.user_id = f.user_id where f.game_id = b.game_id and f.no = b.no and f.i = e.o - 1 and f.kind = 'first' order by f.id limit 1)) order by e.o) from jsonb_array_elements(b.words) with ordinality as e (x, o)),
    'players', coalesce((select jsonb_agg(jsonb_build_object('uid', r.user_id, 'nick', p.nick, 'team', r.team, 'pts', r.pts, 'n', r.n, 'also', r.also, 'rank', r.rank, 'name', coalesce(s.name, ''), 'no', coalesce((s.grade * 10000 + s.class_no * 100 + s.student_no)::text, ''),
        'words', coalesce((select jsonb_agg(b.words -> f.i ->> 'w' order by f.id) from public.ws_finds f where f.game_id = r.game_id and f.no = r.no and f.user_id = r.user_id and f.kind <> 'done'), '[]'::jsonb)) order by r.rank, p.nick)
      from public.ws_results r join public.ws_players p on p.game_id = r.game_id and p.user_id = r.user_id left join lateral (select name, grade, class_no, student_no from public.roster where lower(email) = r.email limit 1) s on true
      where r.game_id = p_game and r.no = p_no), '[]'::jsonb));
end $$;
create or replace function public.ws_remove(p_game text, p_no int) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.ws_need(true);
  delete from public.ws_boards where game_id = p_game and no = p_no and ended_at is not null;
  delete from public.ws_games g where id = p_game and status = 'closed' and not exists (select 1 from public.ws_boards where game_id = g.id);
end $$;

-- 13) 읽기 권한: 학생은 자기 기록만, 교사는 모두 (Teacher Hub, MY English Journey 가 읽어요). 쓰기는 모두 위의 함수로만
do $$ declare t text; begin
  foreach t in array array['ws_settings', 'ws_games', 'ws_boards', 'ws_players', 'ws_finds', 'ws_results'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
drop policy if exists ws_set_read on public.ws_settings;    create policy ws_set_read on public.ws_settings for select to authenticated using (true);
drop policy if exists ws_set_write on public.ws_settings;   create policy ws_set_write on public.ws_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists ws_games_read on public.ws_games;     create policy ws_games_read on public.ws_games for select to authenticated using (public.is_admin());
drop policy if exists ws_boards_read on public.ws_boards;   create policy ws_boards_read on public.ws_boards for select to authenticated using (public.is_admin());
drop policy if exists ws_players_read on public.ws_players; create policy ws_players_read on public.ws_players for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ws_finds_read on public.ws_finds;     create policy ws_finds_read on public.ws_finds for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ws_results_read on public.ws_results; create policy ws_results_read on public.ws_results for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select, insert, update on public.ws_settings to authenticated;
grant select on public.ws_games, public.ws_boards, public.ws_players, public.ws_finds, public.ws_results to authenticated;

do $$ declare f text; begin
  -- 안에서만 쓰는 함수
  foreach f in array array['ws_need(boolean)', 'ws_emit(text,text,jsonb,text)', 'ws_state_json(public.ws_games)', 'ws_team_json(public.ws_games)', 'ws_find_json(public.ws_finds,jsonb)', 'ws_player_json(public.ws_players)', 'ws_put(public.ws_games)', 'ws_fill_teams(text,int)', 'ws_finish(public.ws_games)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
  end loop;
  -- 화면이 부르는 함수
  foreach f in array array['ws_can()', 'ws_me()', 'ws_create(text)', 'ws_resume()', 'ws_open_games()', 'ws_join(text)', 'ws_leave(text)', 'ws_room(text)', 'ws_board(text,int)', 'ws_hints(text)', 'ws_ver(text)', 'ws_host(text,text,jsonb)', 'ws_tick(text)', 'ws_find(text,int,int,text,int,int)',
      'ws_mine()', 'ws_list()', 'ws_result(text,int)', 'ws_remove(text,int)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;

-- 14) 실시간 채널: 듣기만 (보내기는 서버만). :host 는 교사만, 팀 채널은 그 팀만
drop policy if exists ws_rt_listen on realtime.messages;
create policy ws_rt_listen on realtime.messages for select to authenticated
  using (realtime.topic() like 'ws:%' and public.ws_can() and (public.is_admin() or split_part(realtime.topic(), ':', 3) = ''
    or exists (select 1 from public.ws_players p where p.game_id = split_part(realtime.topic(), ':', 2) and p.user_id = auth.uid() and not p.kicked and 't' || p.team = split_part(realtime.topic(), ':', 3))));

select 'ws ok' as result;
