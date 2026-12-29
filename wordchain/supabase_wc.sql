-- MY Word Chain (영어 끝말잇기) 표와 규칙 (2026-12-28, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 기록을 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, is_admin_email, roster, nick_of, pl_avatars)을 써요.
-- 구조: 규칙과 선착순은 모두 서버 함수가 정해요. 게임 한 줄(wc_games)을 잠그고 차례로 처리해서, 먼저 도착한 낱말 하나만 뽑혀요.
--       바뀐 상태는 서버가 비공개 채널 wc:<게임 id> 로 알려요 (realtime.send). 학생에게는 닉네임과 뜻 없는 계정 번호만 보내요.
--       화면 쪽 규칙 js/rules.js 와 같아야 해요. 한쪽을 고치면 다른 쪽도 고쳐요.

-- 0) 설정·이용 자격
create table if not exists public.wc_settings (key text primary key, value jsonb not null);
insert into public.wc_settings (key, value) values ('allow_external', 'false') on conflict (key) do nothing;

create or replace function public.wc_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.wc_settings where key = 'allow_external'), false)
$$;
create or replace function public.wc_need(p_admin boolean default false) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.wc_can() or (p_admin and not public.is_admin()) then raise exception 'WC_DENIED'; end if;
end $$;
create or replace function public.wc_ms(t timestamptz) returns bigint language sql immutable as $$ select (extract(epoch from t) * 1000)::bigint $$;

-- 1) 낱말 사전 (교사 화면의 "사전 올리기"가 채워요. 원본: ★Claude★/MY Word Chain/data/words.tsv)
create table if not exists public.wc_words (w text primary key, base text not null, lv int not null default 4, ko text);
-- pos: 품사 (1 명사, 2 동사, 4 형용사, 8 부사를 더한 수. 0 은 그 밖의 말) + 16 × 볼트와 힌트가 골라도 되는 품사(우리말 뜻도 그 품사인 것만). 2026-12-29
alter table public.wc_words add column if not exists pos int not null default 0;
create index if not exists wc_words_pick_idx on public.wc_words (left(w, 1), lv) where ko is not null and w = base;
create table if not exists public.wc_words_extra (w text primary key check (w ~ '^[a-z]{2,20}$'), kind text not null check (kind in ('add', 'block')), ko text, by_email text, created_at timestamptz not null default now());

-- 쓸 수 있는 낱말이면 기본형, 아니면 null
create or replace function public.wc_base(p_w text) returns text
language sql stable security definer set search_path = public as $$
  select case (select kind from public.wc_words_extra where w = p_w) when 'block' then null when 'add' then p_w
    else (select base from public.wc_words where w = p_w) end
$$;
-- 그 품사로 쓰는 낱말인가 (n 명사, v 동사, a 형용사, d 부사). 품사를 정하지 않았거나 선생님이 더한 낱말이면 늘 맞아요
create or replace function public.wc_bit(p_pos text) returns int language sql immutable as $$ select case p_pos when 'n' then 1 when 'v' then 2 when 'a' then 4 when 'd' then 8 else 15 end $$;
create or replace function public.wc_is(p_w text, p_pos text) returns boolean
language sql stable security definer set search_path = public as $$
  select p_pos is null or exists (select 1 from public.wc_words_extra where w = p_w and kind = 'add')
    or coalesce((select pos & public.wc_bit(p_pos) > 0 from public.wc_words where w = p_w), false)
$$;
-- 다음 첫 글자: x로 끝나면 그 앞 글자
create or replace function public.wc_next(p_w text) returns text language sql immutable as $$
  select right(coalesce(nullif(regexp_replace(p_w, 'x+$', ''), ''), p_w), 1)
$$;
create or replace function public.wc_bonus(p_w text, p_event text, p_gold text, p_box int) returns int language sql immutable as $$
  select case when p_event = 'double' then length(p_w) when p_event = 'gold' and position(p_gold in p_w) > 0 then 5 when p_event = 'box' then coalesce(p_box, 0) else 0 end
$$;

-- 2) 게임
create table if not exists public.wc_games (
  id          text primary key,
  pin         text not null,
  host_email  text not null,
  host_name   text,
  status      text not null default 'lobby' check (status in ('lobby', 'play', 'end', 'closed')),
  settings    jsonb not null default '{}',
  title       text not null default '끝말잇기',
  mode        text not null default 'solo',
  pick        text not null default 'fast',
  v           int  not null default 1,
  round       int  not null default 0,
  word        text, letter text, prev_letter text,
  event       text, gold text, box int,
  bolt_word   text, hint jsonb,
  open_at timestamptz, hint_at timestamptz, close_at timestamptz, end_at timestamptz, paused_at timestamptz,
  last        jsonb,
  created_at  timestamptz not null default now(), started_at timestamptz, ended_at timestamptz
);
alter table public.wc_games add column if not exists pos text, add column if not exists prev_pos text;
create unique index if not exists wc_games_pin_idx on public.wc_games (pin) where status in ('lobby', 'play');
create index if not exists wc_games_time_idx on public.wc_games (created_at desc);
create table if not exists public.wc_players (
  game_id text not null references public.wc_games (id) on delete cascade,
  user_id uuid not null,
  email   text not null,
  nick    text not null default '학생',
  av      jsonb,
  team    int,
  score   int not null default 0, wins int not null default 0, also int not null default 0,
  rest_until int not null default 0,
  rank    int,
  kicked  boolean not null default false,
  joined_at timestamptz not null default now(), left_at timestamptz,
  primary key (game_id, user_id)
);
create index if not exists wc_players_user_idx on public.wc_players (user_id);
create index if not exists wc_players_email_idx on public.wc_players (email);
-- 기차 칸(link: start·win·bolt)과 따라 쓴 낱말(also), 긴 낱말 모드에서 낸 낱말(entry)
create table if not exists public.wc_plays (
  id      bigint generated always as identity primary key,
  game_id text not null references public.wc_games (id) on delete cascade,
  round   int not null,
  kind    text not null check (kind in ('start', 'win', 'bolt', 'also', 'entry')),
  word    text not null, base text not null,
  user_id uuid, email text,
  pts int not null default 0, bonus int not null default 0, event text, box int, ms int,
  created_at timestamptz not null default clock_timestamp()
);
create unique index if not exists wc_plays_link_idx on public.wc_plays (game_id, round) where kind in ('start', 'win', 'bolt');
create unique index if not exists wc_plays_base_idx on public.wc_plays (game_id, base) where kind in ('start', 'win', 'bolt');
create unique index if not exists wc_plays_side_idx on public.wc_plays (game_id, round, user_id) where kind in ('also', 'entry');
create index if not exists wc_plays_user_idx on public.wc_plays (user_id);

-- 이 게임에서 못 쓰는 낱말: '지난 게임 낱말 안 쓰기', '오늘 쓴 낱말 안 쓰기'를 고르면 출발할 때 채워요
create table if not exists public.wc_ban (
  game_id text not null references public.wc_games (id) on delete cascade,
  base    text not null,
  primary key (game_id, base)
);

-- 3) 혼자 연습 (볼트와)
create table if not exists public.wc_solo (
  id      bigint generated always as identity primary key,
  user_id uuid not null, email text not null,
  level   int not null check (level between 1 and 3),
  score   int not null, count int not null, ms int not null,
  words   jsonb not null check (pg_column_size(words) < 60000),
  day     date not null default (now() at time zone 'Asia/Seoul')::date,
  created_at timestamptz not null default now()
);
alter table public.wc_solo add column if not exists pos text;
create index if not exists wc_solo_user_idx on public.wc_solo (user_id, created_at desc);
create index if not exists wc_solo_day_idx on public.wc_solo (day);

-- 4) 알림: 서버가 채널로 보내요. 못 보내도 게임은 계속돼요 (화면이 몇 초마다 스스로 물어봐요)
create or replace function public.wc_emit(p_game text, p_event text, p_payload jsonb, p_host boolean default false) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform realtime.send(p_payload, p_event, 'wc:' || p_game || case when p_host then ':host' else '' end, true);
exception when others then raise warning 'wc_emit %', sqlerrm;
end $$;

-- 5) 모두에게 보내는 상태
create or replace function public.wc_state_json(g public.wc_games) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'v', g.v, 'status', case when g.status = 'closed' then 'end' else g.status end, 'paused', g.paused_at is not null, 'settings', g.settings,
    'round', g.round, 'word', g.word, 'letter', g.letter, 'pos', g.pos, 'event', g.event, 'gold', g.gold,
    'openAt', public.wc_ms(g.open_at), 'hintAt', public.wc_ms(g.hint_at), 'closeAt', public.wc_ms(g.close_at), 'endAt', public.wc_ms(g.end_at), 'pausedAt', public.wc_ms(g.paused_at),
    'hint', g.hint, 'last', g.last,
    'cars', (select count(*) from public.wc_plays where game_id = g.id and kind in ('start', 'win', 'bolt')),
    'chain', coalesce((select jsonb_agg(jsonb_build_object('round', c.round, 'word', c.word, 'uid', c.user_id, 'pts', c.pts + c.bonus, 'ms', c.ms, 'event', c.event) order by c.round)
       from (select * from public.wc_plays where game_id = g.id and kind in ('start', 'win', 'bolt') order by round desc limit case when g.status in ('end', 'closed') then 2000 else 8 end) c), '[]'::jsonb),
    'scores', coalesce((select jsonb_object_agg(user_id, jsonb_build_array(score, wins, also)) from public.wc_players where game_id = g.id and not kicked), '{}'::jsonb),
    'rests', coalesce((select jsonb_object_agg(user_id, rest_until) from public.wc_players where game_id = g.id and rest_until >= g.round and g.status = 'play'), '{}'::jsonb),
    'teams', case when g.mode <> 'team' then '[]'::jsonb else (
       select jsonb_agg(jsonb_build_object('name', coalesce(g.settings -> 'teamNames' ->> i, (i + 1) || '팀'), 'score', coalesce((select sum(score) from public.wc_players where game_id = g.id and team = i and not kicked), 0)) order by i)
       from generate_series(0, (g.settings ->> 'teams')::int - 1) i) end)
$$;
create or replace function public.wc_player_json(p public.wc_players) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('uid', p.user_id, 'nick', p.nick, 'av', p.av, 'team', p.team, 'online', p.left_at is null)
$$;
-- 바꾼 게임을 저장하고 번호(v)를 올려 모두에게 알려요
create or replace function public.wc_put(g public.wc_games) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare r public.wc_games; s jsonb;
begin
  update public.wc_games set status = g.status, v = v + 1, round = g.round, word = g.word, letter = g.letter, prev_letter = g.prev_letter, pos = g.pos, prev_pos = g.prev_pos, event = g.event, gold = g.gold, box = g.box,
    bolt_word = g.bolt_word, hint = g.hint, open_at = g.open_at, hint_at = g.hint_at, close_at = g.close_at, end_at = g.end_at, paused_at = g.paused_at, last = g.last,
    settings = g.settings, started_at = g.started_at, ended_at = g.ended_at where id = g.id returning * into r;
  s := public.wc_state_json(r);
  perform public.wc_emit(g.id, 'state', s);
  return s;
end $$;

-- 볼트 차장(그리고 힌트)의 낱말: 뜻이 있고 이 게임에 안 나온 쉬운 낱말
drop function if exists public.wc_pick(text, text, int);
create or replace function public.wc_pick(p_game text, p_letter text, p_lv int default 2, p_pos text default null) returns text
language plpgsql volatile security definer set search_path = public as $$
declare r text; n int;
begin
  for n in p_lv .. 4 loop
    select w into r from public.wc_words d where left(w, 1) = p_letter and w = base and ko is not null and lv <= n and length(w) between 3 and 9
      and (p_pos is null or pos & (public.wc_bit(p_pos) * 16) > 0)
      and not exists (select 1 from public.wc_plays p where p.game_id = p_game and p.base = d.base and p.kind in ('start', 'win', 'bolt'))
      and not exists (select 1 from public.wc_ban x where x.game_id = p_game and x.base = d.base)
      and not exists (select 1 from public.wc_words_extra x where x.w = d.w and x.kind = 'block')
      order by random() limit 1;
    if r is not null then return r; end if;
  end loop;
  return null;
end $$;
-- 품사를 정한 판의 첫 글자: 끝 글자부터 앞으로 가며, 그 품사의 낱말이 넉넉히(6개) 남은 첫 글자를 골라요 (happy → 형용사는 y가 적어서 p).
-- 부사는 거의 ly로 끝나서 ly 앞 글자부터 봐요 (slowly → w). 품사를 정하지 않은 판은 원래 규칙 그대로예요
create or replace function public.wc_letter(p_game text, p_word text, p_pos text, p_old text default null) returns text
language plpgsql stable security definer set search_path = public as $$
declare i int; c text; n int; best text; top int := 0;
begin
  if p_pos is null then return public.wc_next(p_word); end if;
  i := length(p_word);
  if i > 4 and right(p_word, 2) = 'ly' and 'd' in (p_pos, coalesce(p_old, '')) then i := i - 2; end if;
  while i > 0 loop
    c := substr(p_word, i, 1);
    select count(*) into n from (select 1 from public.wc_words d where left(w, 1) = c and w = base and ko is not null and lv <= 3 and pos & (public.wc_bit(p_pos) * 16) > 0
      and not exists (select 1 from public.wc_plays p where p.game_id = p_game and p.base = d.base and p.kind in ('start', 'win', 'bolt'))
      and not exists (select 1 from public.wc_ban x where x.game_id = p_game and x.base = d.base) limit 6) x;
    if n >= 6 then return c; end if;
    if n > top then top := n; best := c; end if;
    i := i - 1;
  end loop;
  return coalesce(best, public.wc_next(p_word));
end $$;

-- 못 쓰는 낱말 채우기 (출발할 때 한 번). 다른 반의 낱말 때문에 막히지 않게, 지금 학생들과 절반 넘게 겹치는 게임만 따져요
create or replace function public.wc_ban_fill(g public.wc_games) returns void
language plpgsql volatile security definer set search_path = public as $$
declare k text := g.settings ->> 'reuse'; me int;
begin
  if k is null or k not in ('last', 'today') then return; end if;
  select count(*) into me from public.wc_players where game_id = g.id and not kicked;
  insert into public.wc_ban (game_id, base)
    select distinct g.id, p.base from public.wc_plays p where p.kind in ('start', 'win', 'bolt') and p.game_id in (
      select o.id from public.wc_games o cross join lateral (
        select count(*) as n, count(*) filter (where exists (select 1 from public.wc_players m where m.game_id = g.id and m.user_id = w.user_id and not m.kicked)) as same
          from public.wc_players w where w.game_id = o.id and not w.kicked) c
      where o.id <> g.id and o.status in ('end', 'closed') and o.started_at > now() - interval '120 days'
        and (k = 'last' or (o.started_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date)
        and c.same > 0 and c.same * 2 >= least(c.n, me)
      order by o.started_at desc limit case when k = 'last' then 1 else 200 end)
  on conflict do nothing;
end $$;

-- 다음 판 열기: g.word 가 정해진 뒤에 불러요. 축하 시간 뒤(p_wait 초)에 열려요
create or replace function public.wc_open(g public.wc_games, p_wait numeric) returns public.wc_games
language plpgsql volatile security definer set search_path = public as $$
declare t timestamptz := clock_timestamp(); tempo text := coalesce(g.settings ->> 'tempo', 'normal'); a int; b int;
begin
  g.prev_letter := g.letter; g.prev_pos := g.pos; g.round := g.round + 1;
  -- 품사: 정해 두었으면 그대로, 'mix'면 판마다 앞 판과 다른 품사로 (부사는 조금 드물게)
  g.pos := case g.settings ->> 'pos' when 'mix' then (select x from unnest(array['n', 'n', 'v', 'v', 'a', 'a', 'd']) x where x is distinct from g.prev_pos order by random() limit 1)
    when 'n' then 'n' when 'v' then 'v' when 'a' then 'a' when 'd' then 'd' end;
  g.letter := public.wc_letter(g.id, g.word, g.pos, g.prev_pos);
  g.event := null; g.gold := null; g.box := null; g.hint := null;
  if coalesce((g.settings ->> 'events')::boolean, true) and g.round % 5 = 0 then
    g.event := (array['double', 'gold', 'box'])[1 + floor(random() * 3)::int];
    if g.event = 'gold' then
      g.gold := (select c from unnest(array['a', 'e', 'i', 'o', 'r', 'n', 'l', 't', 's']) c where c <> g.letter order by random() limit 1);
    elsif g.event = 'box' then g.box := 1 + floor(random() * 10)::int; end if;
  end if;
  g.bolt_word := public.wc_pick(g.id, g.letter, 2, g.pos);
  g.open_at := t + make_interval(secs => p_wait);
  if g.pick = 'long' then
    a := case tempo when 'fast' then 10 when 'slow' then 20 else 15 end;
    g.hint_at := null; g.close_at := g.open_at + make_interval(secs => a);
  else
    a := case tempo when 'fast' then 8 when 'slow' then 20 else 12 end; b := a * 2;
    g.hint_at := g.open_at + make_interval(secs => a); g.close_at := g.open_at + make_interval(secs => b);
  end if;
  return g;
end $$;

-- 칸 하나 잇기 (뽑힌 낱말·볼트의 낱말)
create or replace function public.wc_link(g public.wc_games, p_kind text, p_word text, p_base text, p_user uuid, p_email text, p_ms int) returns public.wc_games
language plpgsql volatile security definer set search_path = public as $$
declare bn int := 0; pt int := 0; rest int; n int; gap int := 4;
begin
  if p_kind = 'win' then pt := length(p_word); bn := public.wc_bonus(p_word, g.event, g.gold, g.box); end if;
  insert into public.wc_plays (game_id, round, kind, word, base, user_id, email, pts, bonus, event, box, ms)
    values (g.id, g.round, p_kind, p_word, p_base, p_user, p_email, pt, bn, g.event, case when g.event = 'box' and p_kind = 'win' then g.box end, p_ms);
  if p_kind = 'win' then
    -- 뽑힌 사람 쉬기: 함께 하는 사람이 적으면 모두 쉬게 되지 않도록 줄여요
    select count(*) into n from public.wc_players where game_id = g.id and not kicked and left_at is null;
    -- 가장 빠른 낱말: 앞의 3초는 옛 글자로 +1점 기회, 뒤의 2초는 새 낱말 준비 (화면의 READY). 혼자면 기다릴 까닭이 없어 짧게
    if g.pick = 'fast' then gap := case when n > 1 then 5 else 3 end; end if;
    rest := least(coalesce((g.settings ->> 'rest')::int, 0), greatest(n - 1, 0));
    update public.wc_players set score = score + pt + bn, wins = wins + 1, rest_until = case when rest > 0 then g.round + rest else 0 end
      where game_id = g.id and user_id = p_user;
  end if;
  g.last := jsonb_build_object('round', g.round, 'word', p_word, 'uid', p_user, 'kind', p_kind, 'pts', pt, 'bonus', bn, 'event', g.event, 'gold', g.gold,
    'box', case when g.event = 'box' and p_kind = 'win' then g.box end, 'ms', p_ms);
  g.word := p_word;
  return public.wc_open(g, gap);
end $$;
create or replace function public.wc_bolt(g public.wc_games) returns public.wc_games
language plpgsql volatile security definer set search_path = public as $$
declare w text := coalesce(g.bolt_word, public.wc_pick(g.id, g.letter, 2, g.pos));
begin
  -- 그 글자로 이을 낱말이 다 떨어지면 볼트가 새 낱말로 다시 시작해요
  if w is null then select x into w from (select public.wc_pick(g.id, c, 1, g.pos) x from unnest(array['a', 'b', 'c', 'e', 'f', 'm', 'p', 's', 't']) c order by random()) q where x is not null limit 1; end if;
  if w is null then return public.wc_open(g, 1); end if;
  return public.wc_link(g, 'bolt', w, public.wc_base(w), null, null, null);
end $$;
create or replace function public.wc_end_row(g public.wc_games) returns public.wc_games
language plpgsql volatile security definer set search_path = public as $$
begin
  update public.wc_players p set rank = r.rk from (select user_id, rank() over (order by score desc, wins desc) rk from public.wc_players where game_id = g.id and not kicked) r
    where p.game_id = g.id and p.user_id = r.user_id;
  g.status := 'end'; g.ended_at := clock_timestamp(); g.paused_at := null; g.hint := null; g.bolt_word := null;
  return g;
end $$;

-- 6) 방: 만들기·찾기·들어가기
create or replace function public.wc_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('email', lower(coalesce(auth.jwt() ->> 'email', '')), 'admin', public.is_admin(), 'can', public.wc_can(),
    'nick', public.nick_of(auth.jwt() ->> 'email'), 'name', (select name from public.roster where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1),
    'av', (select jsonb_build_object('chr', chr, 'wear', wear) from public.pl_avatars where user_id = auth.uid()),
    'extra', jsonb_build_object('add', coalesce((select jsonb_agg(jsonb_build_object('w', w, 'ko', coalesce(ko, ''))) from public.wc_words_extra where kind = 'add'), '[]'::jsonb),
                                'block', coalesce((select jsonb_agg(w) from public.wc_words_extra where kind = 'block'), '[]'::jsonb)),
    'now', public.wc_ms(clock_timestamp()))
$$;

create or replace function public.wc_create(p_settings jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare s jsonb := coalesce(p_settings, '{}'); me text := lower(auth.jwt() ->> 'email'); gid text; pn text; o record;
begin
  perform public.wc_need(true);
  for o in select * from public.wc_games where host_email = me and status in ('lobby', 'play') loop
    if o.status = 'lobby' then delete from public.wc_games where id = o.id;
    else update public.wc_games set status = 'closed', ended_at = clock_timestamp() where id = o.id; end if;
    perform public.wc_emit(o.id, 'gone', '{}');
  end loop;
  s := jsonb_build_object(
    'title', left(coalesce(nullif(trim(s ->> 'title'), ''), '끝말잇기'), 40),
    'mode', case when s ->> 'mode' = 'team' then 'team' else 'solo' end,
    'teams', least(6, greatest(2, coalesce((s ->> 'teams')::int, 2))),
    'teamNames', case when jsonb_typeof(s -> 'teamNames') = 'array' then (select coalesce(jsonb_agg(left(x, 12)), '[]'::jsonb) from (select x from jsonb_array_elements_text(s -> 'teamNames') x limit 6) q) else '[]'::jsonb end,
    'pick', case when s ->> 'pick' = 'long' then 'long' else 'fast' end,
    'pos', case when s ->> 'pos' in ('n', 'v', 'a', 'd', 'mix') then s ->> 'pos' else 'all' end,
    'reuse', case when s ->> 'reuse' in ('last', 'today') then s ->> 'reuse' else 'ok' end,
    'minutes', least(60, greatest(0, coalesce((s ->> 'minutes')::int, 5))),
    'minLen', least(6, greatest(2, coalesce((s ->> 'minLen')::int, 3))),
    'tempo', case when s ->> 'tempo' in ('fast', 'slow') then s ->> 'tempo' else 'normal' end,
    'events', coalesce((s ->> 'events')::boolean, true),
    'rest', least(2, greatest(0, coalesce((s ->> 'rest')::int, 0))));
  for i in 1 .. 20 loop
    gid := substr(md5(random()::text || clock_timestamp()::text), 1, 12); pn := (100000 + floor(random() * 900000))::int::text;
    begin
      insert into public.wc_games (id, pin, host_email, host_name, settings, title, mode, pick)
        values (gid, pn, me, coalesce((select name from public.roster where lower(email) = me limit 1), '선생님'), s, s ->> 'title', s ->> 'mode', s ->> 'pick');
      return jsonb_build_object('gameId', gid, 'pin', pn);
    exception when unique_violation then null; end;
  end loop;
  raise exception 'WC_PIN';
end $$;
create or replace function public.wc_resume() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.wc_need(true);
  return (select jsonb_build_object('gameId', id, 'pin', pin, 'settings', settings, 'status', status) from public.wc_games
    where host_email = lower(auth.jwt() ->> 'email') and status in ('lobby', 'play') and created_at > now() - interval '6 hours' order by created_at desc limit 1);
end $$;
create or replace function public.wc_open_games() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.wc_need();
  return coalesce((select jsonb_agg(jsonb_build_object('gameId', g.id, 'pin', g.pin, 'title', g.title, 'hostName', '선생님', 'mode', g.mode, 'status', g.status,
      'count', (select count(*) from public.wc_players p where p.game_id = g.id and not p.kicked and p.left_at is null)) order by g.created_at desc)
    from public.wc_games g where g.status in ('lobby', 'play') and g.created_at > now() - interval '3 hours' and (g.end_at is null or g.end_at > now() or g.paused_at is not null)), '[]'::jsonb);
end $$;
create or replace function public.wc_join(p_key text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.wc_games; p public.wc_players; me text := lower(auth.jwt() ->> 'email'); tm int;
begin
  perform public.wc_need();
  select * into g from public.wc_games where status in ('lobby', 'play') and (pin = trim(p_key) or id = trim(p_key)) for update;
  if not found then raise exception 'WC_NO_GAME'; end if;
  select * into p from public.wc_players where game_id = g.id and user_id = auth.uid();
  if p.kicked then raise exception 'WC_KICKED'; end if;
  if p.user_id is null and (select count(*) from public.wc_players where game_id = g.id and not kicked) >= 60 then raise exception 'WC_FULL'; end if;
  tm := p.team;
  if g.mode = 'team' and tm is null then
    select i into tm from generate_series(0, (g.settings ->> 'teams')::int - 1) i
      order by (select count(*) from public.wc_players x where x.game_id = g.id and x.team = i and not x.kicked and x.left_at is null), random() limit 1;
  end if;
  insert into public.wc_players (game_id, user_id, email, nick, av, team)
    values (g.id, auth.uid(), me, public.nick_of(me), (select jsonb_build_object('chr', chr, 'wear', wear) from public.pl_avatars where user_id = auth.uid()), tm)
    on conflict (game_id, user_id) do update set nick = excluded.nick, av = excluded.av, left_at = null, team = excluded.team returning * into p;
  perform public.wc_emit(g.id, 'player', public.wc_player_json(p));
  return jsonb_build_object('gameId', g.id);
end $$;
create or replace function public.wc_leave(p_game text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare p public.wc_players;
begin
  update public.wc_players set left_at = clock_timestamp() where game_id = p_game and user_id = auth.uid() and left_at is null returning * into p;
  if found then perform public.wc_emit(p_game, 'player', public.wc_player_json(p)); end if;
end $$;
-- 지금 상태와 사람들. 교사에게만 이름·학번을 함께 줘요
create or replace function public.wc_room(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.wc_games; ad boolean := public.is_admin();
begin
  perform public.wc_need();
  select * into g from public.wc_games where id = p_game;
  if not found then return jsonb_build_object('gone', true); end if;
  if not ad and not exists (select 1 from public.wc_players where game_id = p_game and user_id = auth.uid() and not kicked) then return jsonb_build_object('gone', true); end if;
  return jsonb_build_object('gone', g.status = 'closed', 'now', public.wc_ms(clock_timestamp()), 'state', public.wc_state_json(g), 'players', coalesce((
    select jsonb_agg(public.wc_player_json(p) || case when ad then jsonb_build_object('name', coalesce(r.name, ''), 'no', coalesce((r.grade * 10000 + r.class_no * 100 + r.student_no)::text, '')) else '{}'::jsonb end order by p.joined_at)
    from public.wc_players p left join lateral (select name, grade, class_no, student_no from public.roster where ad and lower(email) = p.email limit 1) r on true
    where p.game_id = p_game and not p.kicked), '[]'::jsonb));
end $$;
-- 가벼운 확인: 게임 번호(v)와 사람 수(모두/지금)만. 화면은 이것이 달라졌을 때만 wc_room 으로 전체를 받아요. -1 은 없어졌거나 내보내진 방
create or replace function public.wc_ver(p_game text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('v', g.v, 'p', (select count(*) || '/' || count(*) filter (where left_at is null) from public.wc_players where game_id = g.id and not kicked), 'now', public.wc_ms(clock_timestamp()))
    from public.wc_games g where g.id = p_game and g.status <> 'closed'
      and (exists (select 1 from public.wc_players where game_id = g.id and user_id = auth.uid() and not kicked) or public.is_admin())), '{"v": -1}'::jsonb)
$$;

-- 7) 진행 (교사)
create or replace function public.wc_host(p_game text, p_do text, p_arg jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.wc_games; w text; b text; t timestamptz := clock_timestamp(); d interval; l public.wc_plays; q public.wc_plays; n int; p public.wc_players;
begin
  perform public.wc_need(true);
  select * into g from public.wc_games where id = p_game for update;
  if not found then raise exception 'WC_NO_GAME'; end if;
  if p_do = 'start' then
    if g.status <> 'lobby' then return public.wc_state_json(g); end if;
    perform public.wc_ban_fill(g);
    w := lower(trim(coalesce(p_arg ->> 'word', '')));
    if w <> '' then
      b := public.wc_base(w); if b is null then raise exception 'WC_WORD'; end if;
    else
      select public.wc_pick(g.id, c, 1, case when g.settings ->> 'pos' in ('n', 'v', 'a', 'd') then g.settings ->> 'pos' end) into w from unnest(array['a', 'b', 'c', 'd', 'f', 'g', 'h', 'm', 'p', 's', 't', 'w']) c order by random() limit 1;
      if w is null then raise exception 'WC_NO_WORDS'; end if;
      b := public.wc_base(w);
    end if;
    insert into public.wc_plays (game_id, round, kind, word, base) values (g.id, 0, 'start', w, b);
    g.status := 'play'; g.started_at := t; g.round := 0; g.word := w;
    g.last := jsonb_build_object('round', 0, 'word', w, 'uid', null, 'kind', 'start', 'pts', 0, 'bonus', 0, 'event', null, 'box', null, 'ms', null);
    g := public.wc_open(g, 5);
    if (g.settings ->> 'minutes')::int > 0 then g.end_at := g.open_at + make_interval(mins => (g.settings ->> 'minutes')::int); end if;
    return public.wc_put(g);
  elsif p_do = 'kick' then
    update public.wc_players set kicked = true, left_at = t where game_id = g.id and user_id = (p_arg ->> 'uid')::uuid returning * into p;
    if found then perform public.wc_emit(g.id, 'kick', jsonb_build_object('uid', p.user_id)); end if;
    return public.wc_put(g);
  elsif p_do = 'team' then
    update public.wc_players set team = least((g.settings ->> 'teams')::int - 1, greatest(0, (p_arg ->> 'team')::int)) where game_id = g.id and user_id = (p_arg ->> 'uid')::uuid and g.mode = 'team' returning * into p;
    if found then perform public.wc_emit(g.id, 'player', public.wc_player_json(p)); end if;
    return public.wc_put(g);
  elsif p_do = 'shuffle' then
    if g.mode <> 'team' then return public.wc_state_json(g); end if;
    update public.wc_players x set team = r.k from (select user_id, ((row_number() over (order by random()) - 1) % (g.settings ->> 'teams')::int)::int k from public.wc_players where game_id = g.id and not kicked and left_at is null) r
      where x.game_id = g.id and x.user_id = r.user_id;
    perform public.wc_emit(g.id, 'teams', (select coalesce(jsonb_object_agg(user_id, team), '{}'::jsonb) from public.wc_players where game_id = g.id and not kicked));
    return public.wc_put(g);
  elsif p_do = 'close' then
    if g.status = 'lobby' then delete from public.wc_games where id = g.id;
    else
      if g.status = 'play' then g := public.wc_end_row(g); update public.wc_games set ended_at = g.ended_at where id = g.id; end if;
      update public.wc_games set status = 'closed', v = v + 1 where id = g.id;
    end if;
    perform public.wc_emit(g.id, 'gone', '{}');
    return '{}'::jsonb;
  end if;
  if g.status <> 'play' then return public.wc_state_json(g); end if;
  if p_do = 'end' then return public.wc_put(public.wc_end_row(g));
  elsif p_do = 'pause' then if g.paused_at is null then g.paused_at := t; end if;
  elsif p_do = 'unpause' then
    if g.paused_at is not null then
      d := t - g.paused_at; g.paused_at := null;
      -- 다시 시작할 때 1.5초 여유를 줘요
      d := d + interval '1.5 seconds'; g.open_at := g.open_at + d; g.hint_at := g.hint_at + d; g.close_at := g.close_at + d; g.end_at := g.end_at + d;
    end if;
  elsif p_do = 'extend' then g.end_at := greatest(g.end_at, t) + make_interval(mins => least(30, greatest(1, coalesce((p_arg ->> 'min')::int, 1))));
  elsif p_do = 'skip' then
    if g.paused_at is not null or t < g.open_at then return public.wc_state_json(g); end if;
    delete from public.wc_plays where game_id = g.id and round = g.round and kind = 'entry';
    g := public.wc_bolt(g);
  elsif p_do = 'undo' then
    select * into l from public.wc_plays where game_id = g.id and kind in ('win', 'bolt') order by round desc limit 1;
    if not found then return public.wc_state_json(g); end if;
    if l.kind = 'win' then update public.wc_players set score = greatest(0, score - l.pts - l.bonus), wins = greatest(0, wins - 1), rest_until = 0 where game_id = g.id and user_id = l.user_id; end if;
    delete from public.wc_plays where id = l.id;
    delete from public.wc_plays where game_id = g.id and round = g.round and kind = 'entry';
    select * into q from public.wc_plays where game_id = g.id and kind in ('start', 'win', 'bolt') order by round desc limit 1;
    g.word := q.word; g.last := null; g.paused_at := null; g := public.wc_open(g, 3);
  else raise exception 'WC_BAD'; end if;
  return public.wc_put(g);
end $$;

-- 8) 시간이 되면: 힌트 → 볼트, 긴 낱말 뽑기, 게임 끝. 교사 화면이 부르고, 교사 화면이 멈추면 학생 화면이 조금 늦게 대신 불러요
create or replace function public.wc_tick(p_game text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.wc_games; t timestamptz; w public.wc_plays;
begin
  perform public.wc_need();
  if not public.is_admin() and not exists (select 1 from public.wc_players where game_id = p_game and user_id = auth.uid() and not kicked) then raise exception 'WC_DENIED'; end if;
  select * into g from public.wc_games where id = p_game and status = 'play' and paused_at is null for update skip locked;
  if not found then return null; end if;
  t := clock_timestamp();
  if g.pick = 'long' and t >= g.close_at then
    select * into w from public.wc_plays where game_id = g.id and round = g.round and kind = 'entry' order by length(word) desc, id limit 1;
    if found then
      delete from public.wc_plays where id = w.id;
      update public.wc_players x set score = score + 1, also = also + 1 from public.wc_plays e where e.game_id = g.id and e.round = g.round and e.kind = 'entry' and x.game_id = g.id and x.user_id = e.user_id;
      update public.wc_plays set kind = 'also', pts = 1 where game_id = g.id and round = g.round and kind = 'entry';
      g := public.wc_link(g, 'win', w.word, w.base, w.user_id, w.email, w.ms);
      if t >= g.end_at then g := public.wc_end_row(g); end if;
      return public.wc_put(g);
    end if;
  end if;
  if t >= g.end_at then return public.wc_put(public.wc_end_row(g)); end if;
  if t >= g.close_at then
    if g.pick = 'long' and g.hint is null and g.bolt_word is not null then
      g.hint := jsonb_build_object('mask', left(g.bolt_word, 1) || repeat(' _', length(g.bolt_word) - 1), 'ko', (select ko from public.wc_words where wc_words.w = g.bolt_word)); g.close_at := t + interval '8 seconds';
      return public.wc_put(g);
    end if;
    return public.wc_put(public.wc_bolt(g));
  end if;
  if g.pick = 'fast' and g.hint is null and t >= g.hint_at and g.bolt_word is not null then
    g.hint := jsonb_build_object('mask', left(g.bolt_word, 1) || repeat(' _', length(g.bolt_word) - 1), 'ko', (select ko from public.wc_words where wc_words.w = g.bolt_word));
    return public.wc_put(g);
  end if;
  return null;
end $$;

-- 9) 학생이 낱말 내기. 먼저 도착한 하나만 'win'
create or replace function public.wc_submit(p_game text, p_round int, p_word text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g public.wc_games; p public.wc_players; t timestamptz; w text := lower(trim(coalesce(p_word, ''))); b text; lt text; old public.wc_plays; side boolean; ms int; s jsonb;
begin
  perform public.wc_need();
  b := public.wc_base(w);
  -- 먼저 잠그지 않고 봐요. 이미 지나간 판이면 줄을 서지 않고 바로 답해요 (여러 명이 한꺼번에 내면 줄이 길어져서 느려져요, 2026-12-29)
  select * into g from public.wc_games where id = p_game;
  t := clock_timestamp();
  if not found or g.status <> 'play' or g.paused_at is not null then return jsonb_build_object('r', 'closed'); end if;
  if p_round < g.round - 1 or (p_round = g.round - 1 and not (t < g.open_at and g.pick = 'fast' and g.last ->> 'kind' = 'win')) then return jsonb_build_object('r', 'late'); end if;
  if p_round = g.round and g.pick = 'long' and t >= g.close_at then return jsonb_build_object('r', 'late'); end if;
  if p_round = g.round and t < g.open_at - interval '150 milliseconds' then return jsonb_build_object('r', 'closed'); end if;
  -- +1점과 긴 낱말 접수는 서로 다투지 않으니 함께 보는 잠금, 1등을 정할 때만 한 명씩. 3초 넘게 줄을 서면 그만둬요 (줄이 길어지면 다른 앱까지 멈춰요)
  perform set_config('lock_timeout', '3s', true);
  if p_round = g.round - 1 or g.pick = 'long' then select * into g from public.wc_games where id = p_game for share;
  else select * into g from public.wc_games where id = p_game for update; end if;
  t := clock_timestamp();
  if not found or g.status <> 'play' or g.paused_at is not null then return jsonb_build_object('r', 'closed'); end if;
  select * into p from public.wc_players where game_id = g.id and user_id = auth.uid() and not kicked;
  if not found then raise exception 'WC_KICKED'; end if;
  side := p_round = g.round - 1 and t < g.open_at and g.pick = 'fast' and g.last ->> 'kind' = 'win' and (g.last ->> 'round')::int = p_round;
  if p_round <> g.round and not side then return jsonb_build_object('r', 'late'); end if;
  if not side and t < g.open_at - interval '150 milliseconds' then return jsonb_build_object('r', 'closed'); end if;
  if t >= g.end_at and not (g.pick = 'long' and t < g.close_at) then return jsonb_build_object('r', 'late'); end if;
  lt := case when side then g.prev_letter else g.letter end;
  if w !~ '^[a-z]+$' then return jsonb_build_object('r', 'letters'); end if;
  if left(w, 1) <> lt then return jsonb_build_object('r', 'first'); end if;
  if length(w) < coalesce((g.settings ->> 'minLen')::int, 3) then return jsonb_build_object('r', 'short'); end if;
  if b is null then return jsonb_build_object('r', 'unknown'); end if;
  if not public.wc_is(w, case when side then g.prev_pos else g.pos end) then return jsonb_build_object('r', 'pos'); end if;
  if side and b = public.wc_base(g.last ->> 'word') then return jsonb_build_object('r', 'late'); end if;
  if exists (select 1 from public.wc_plays where game_id = g.id and base = b and kind in ('start', 'win', 'bolt')) then return jsonb_build_object('r', 'used'); end if;
  if exists (select 1 from public.wc_ban where game_id = g.id and base = b) then return jsonb_build_object('r', g.settings ->> 'reuse'); end if;
  if side then
    if (g.last ->> 'uid')::uuid = p.user_id then return jsonb_build_object('r', 'again'); end if;
    begin
      insert into public.wc_plays (game_id, round, kind, word, base, user_id, email, pts) values (g.id, p_round, 'also', w, b, p.user_id, p.email, 1);
    exception when unique_violation then return jsonb_build_object('r', 'again'); end;
    update public.wc_players set score = score + 1, also = also + 1 where game_id = g.id and user_id = p.user_id;
    perform public.wc_emit(g.id, 'echo', jsonb_build_object('uid', p.user_id, 'word', w, 'round', p_round), true);
    return jsonb_build_object('r', 'also', 'pts', 1);
  end if;
  if p.rest_until >= g.round then return jsonb_build_object('r', 'rest'); end if;
  ms := greatest(0, extract(epoch from t - g.open_at) * 1000)::int;
  if g.pick = 'long' then
    if t >= g.close_at then return jsonb_build_object('r', 'late'); end if;
    perform 1 from public.wc_players where game_id = g.id and user_id = p.user_id for update; -- 한 사람이 거의 동시에 두 번 내도 차례대로
    select * into old from public.wc_plays where game_id = g.id and round = g.round and user_id = p.user_id and kind = 'entry';
    if found then
      if length(w) <= length(old.word) then return jsonb_build_object('r', 'shorter'); end if;
      delete from public.wc_plays where id = old.id;
    end if;
    insert into public.wc_plays (game_id, round, kind, word, base, user_id, email, ms) values (g.id, g.round, 'entry', w, b, p.user_id, p.email, ms);
    perform public.wc_emit(g.id, 'entry', jsonb_build_object('uid', p.user_id, 'len', length(w), 'round', g.round), true);
    return jsonb_build_object('r', 'entered');
  end if;
  g := public.wc_link(g, 'win', w, b, p.user_id, p.email, ms);
  s := public.wc_put(g);
  return jsonb_build_object('r', 'win', 'pts', (g.last ->> 'pts')::int + (g.last ->> 'bonus')::int, 'state', s);
end $$;

-- 10) 혼자 연습 저장: 낱말 사슬을 서버가 다시 확인하고 점수(내 낱말 글자 수 합)를 계산해요
drop function if exists public.wc_solo_save(int, jsonb, int);
create or replace function public.wc_solo_save(p_level int, p_words jsonb, p_ms int, p_pos text default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare x jsonb; w text; b text; prev text; used text[] := '{}'; sc int := 0; n int := 0; best int; ps text := case when p_pos in ('n', 'v', 'a', 'd') then p_pos end;
begin
  perform public.wc_need();
  if jsonb_typeof(p_words) <> 'array' or jsonb_array_length(p_words) > 600 then raise exception 'WC_BAD'; end if;
  for x in select * from jsonb_array_elements(p_words) loop
    w := lower(coalesce(x ->> 'w', '')); b := public.wc_base(w);
    if x ->> 'by' = 'me' then
      if b is null or prev is null or length(w) < 3 or b = any (used)
        or (case when ps is null then left(w, 1) <> public.wc_next(prev) else position(left(w, 1) in prev) = 0 or not public.wc_is(w, ps) end) then raise exception 'WC_CHAIN'; end if;
      sc := sc + length(w); n := n + 1;
    end if;
    used := used || coalesce(b, w); prev := w;
  end loop;
  if n = 0 then return jsonb_build_object('score', 0, 'best', coalesce((select max(score) from public.wc_solo where user_id = auth.uid()), 0), 'isBest', false); end if;
  if coalesce(p_ms, 0) < n * 700 then raise exception 'WC_FAST'; end if;
  select max(score) into best from public.wc_solo where user_id = auth.uid();
  insert into public.wc_solo (user_id, email, level, pos, score, count, ms, words)
    values (auth.uid(), lower(auth.jwt() ->> 'email'), least(3, greatest(1, p_level)), ps, sc, n, p_ms, (select jsonb_agg(jsonb_build_array(y ->> 'w', case when y ->> 'by' = 'me' then 1 else 0 end)) from jsonb_array_elements(p_words) y));
  return jsonb_build_object('score', sc, 'best', greatest(sc, coalesce(best, 0)), 'isBest', sc > coalesce(best, 0));
end $$;
create or replace function public.wc_solo_rank() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare wk date := date_trunc('week', now() at time zone 'Asia/Seoul')::date; res jsonb;
begin
  perform public.wc_need();
  with s as (select user_id, min(email) email, max(score) score from public.wc_solo where day >= wk and not public.is_admin_email(email) group by user_id),
       r as (select *, rank() over (order by score desc) rk from s)
  select coalesce(jsonb_agg(jsonb_build_object('rank', rk, 'nick', public.nick_of(email), 'score', score, 'me', user_id = auth.uid(),
      'av', (select jsonb_build_object('chr', chr, 'wear', wear) from public.pl_avatars a where a.user_id = r.user_id)) order by rk, user_id = auth.uid() desc, md5(user_id::text)), '[]'::jsonb)
    into res from r where rk <= 20 or user_id = auth.uid();
  return res;
end $$;

-- 11) 기록
create or replace function public.wc_mine() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.wc_need();
  return jsonb_build_object(
    'games', coalesce((select jsonb_agg(x order by x ->> 'at' desc) from (
        select jsonb_build_object('gameId', g.id, 'title', g.title, 'at', g.started_at, 'mode', g.mode, 'score', p.score, 'wins', p.wins, 'rank', p.rank,
          'of', (select count(*) from public.wc_players y where y.game_id = g.id and not y.kicked),
          'words', coalesce((select jsonb_agg(w.word order by w.round) from public.wc_plays w where w.game_id = g.id and w.user_id = p.user_id and w.kind = 'win'), '[]'::jsonb)) x
        from public.wc_players p join public.wc_games g on g.id = p.game_id where p.user_id = auth.uid() and not p.kicked and g.status in ('end', 'closed') and g.started_at is not null order by g.started_at desc limit 60) q), '[]'::jsonb),
    'solo', coalesce((select jsonb_agg(x order by x ->> 'at' desc) from (
        select jsonb_build_object('at', created_at, 'level', level, 'pos', pos, 'score', score, 'count', count, 'words', (select coalesce(jsonb_agg(e ->> 0), '[]'::jsonb) from jsonb_array_elements(words) e where (e ->> 1)::int = 1)) x
        from public.wc_solo where user_id = auth.uid() order by created_at desc limit 60) q), '[]'::jsonb),
    'words', coalesce((select jsonb_agg(jsonb_build_object('w', w, 'n', n) order by w) from (
        select w, count(*) n from (
          select word w from public.wc_plays where user_id = auth.uid() and kind in ('win', 'also')
          union all select e ->> 0 from public.wc_solo s cross join lateral jsonb_array_elements(s.words) e where s.user_id = auth.uid() and (e ->> 1)::int = 1) u group by w) z), '[]'::jsonb));
end $$;
create or replace function public.wc_games_list() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare o public.wc_games;
begin
  perform public.wc_need(true);
  -- 화면이 닫혀서 끝맺지 못한 게임을 정리해요
  for o in select * from public.wc_games where status = 'play' and coalesce(end_at, created_at + interval '3 hours') < now() - interval '10 minutes' for update skip locked loop
    o := public.wc_end_row(o); update public.wc_games set status = 'closed', ended_at = o.ended_at, paused_at = null where id = o.id;
  end loop;
  delete from public.wc_games where status = 'lobby' and created_at < now() - interval '1 day';
  return coalesce((select jsonb_agg(x) from (
    select jsonb_build_object('gameId', g.id, 'title', g.title, 'at', g.started_at, 'mode', g.mode, 'pick', g.pick, 'pos', g.settings ->> 'pos',
      'count', (select count(*) from public.wc_players p where p.game_id = g.id and not p.kicked),
      'cars', (select count(*) from public.wc_plays p where p.game_id = g.id and p.kind in ('start', 'win', 'bolt')),
      'top', coalesce((select jsonb_agg(jsonb_build_object('nick', nick, 'score', score)) from (select nick, score from public.wc_players p where p.game_id = g.id and not p.kicked order by score desc, wins desc limit 3) t), '[]'::jsonb)) x
    from public.wc_games g where g.status in ('end', 'closed') and g.started_at is not null order by g.started_at desc limit 200) q), '[]'::jsonb);
end $$;
create or replace function public.wc_game(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g public.wc_games;
begin
  perform public.wc_need(true);
  select * into g from public.wc_games where id = p_game; if not found then raise exception 'WC_NO_GAME'; end if;
  return public.wc_state_json(g) || jsonb_build_object('gameId', g.id, 'title', g.title, 'at', g.started_at, 'mode', g.mode, 'pick', g.pick, 'players', coalesce((
    select jsonb_agg(jsonb_build_object('uid', p.user_id, 'nick', p.nick, 'av', p.av, 'team', p.team, 'score', p.score, 'wins', p.wins, 'also', p.also, 'rank', p.rank,
        'name', coalesce(r.name, ''), 'no', coalesce((r.grade * 10000 + r.class_no * 100 + r.student_no)::text, ''),
        'words', coalesce((select jsonb_agg(w.word order by w.round) from public.wc_plays w where w.game_id = g.id and w.user_id = p.user_id and w.kind = 'win'), '[]'::jsonb),
        'alsoWords', coalesce((select jsonb_agg(w.word order by w.round) from public.wc_plays w where w.game_id = g.id and w.user_id = p.user_id and w.kind = 'also'), '[]'::jsonb)) order by p.score desc, p.wins desc)
    from public.wc_players p left join lateral (select name, grade, class_no, student_no from public.roster where lower(email) = p.email limit 1) r on true
    where p.game_id = g.id and not p.kicked), '[]'::jsonb));
end $$;
create or replace function public.wc_remove(p_game text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin perform public.wc_need(true); delete from public.wc_games where id = p_game and status in ('end', 'closed'); end $$;

-- 12) 낱말 관리 (교사)
create or replace function public.wc_word_set(p_w text, p_kind text, p_ko text default null) returns void
language plpgsql volatile security definer set search_path = public as $$
declare x text := lower(trim(p_w));
begin
  perform public.wc_need(true);
  if x !~ '^[a-z]{2,20}$' then raise exception 'WC_WORD'; end if;
  if p_kind in ('add', 'block') then
    insert into public.wc_words_extra (w, kind, ko, by_email) values (x, p_kind, nullif(left(trim(p_ko), 60), ''), lower(auth.jwt() ->> 'email'))
      on conflict (w) do update set kind = excluded.kind, ko = excluded.ko, by_email = excluded.by_email;
  else delete from public.wc_words_extra where w = x; end if;
end $$;
create or replace function public.wc_words_load(p_rows jsonb, p_first boolean default false) returns int
language plpgsql volatile security definer set search_path = public as $$
begin
  perform public.wc_need(true);
  if p_first then truncate public.wc_words; end if;
  insert into public.wc_words (w, base, lv, ko, pos) select r ->> 0, r ->> 1, (r ->> 2)::int, nullif(r ->> 3, ''), coalesce((r ->> 4)::int, 0) from jsonb_array_elements(p_rows) r
    on conflict (w) do update set base = excluded.base, lv = excluded.lv, ko = excluded.ko, pos = excluded.pos;
  return (select count(*) from public.wc_words);
end $$;

-- 13) 읽기 권한: 학생은 자기 기록만, 교사는 모두 (Teacher Hub, MY English Journey 가 읽어요). 쓰기는 모두 위의 함수로만
do $$ declare t text; begin
  foreach t in array array['wc_settings', 'wc_words', 'wc_words_extra', 'wc_games', 'wc_players', 'wc_plays', 'wc_ban', 'wc_solo'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;
drop policy if exists wc_set_read on public.wc_settings;  create policy wc_set_read on public.wc_settings for select to authenticated using (true);
drop policy if exists wc_set_write on public.wc_settings; create policy wc_set_write on public.wc_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists wc_games_read on public.wc_games;   create policy wc_games_read on public.wc_games for select to authenticated using (public.is_admin());
drop policy if exists wc_players_read on public.wc_players; create policy wc_players_read on public.wc_players for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wc_plays_read on public.wc_plays;   create policy wc_plays_read on public.wc_plays for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wc_solo_read on public.wc_solo;     create policy wc_solo_read on public.wc_solo for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wc_words_read on public.wc_words;   create policy wc_words_read on public.wc_words for select to authenticated using (public.is_admin());
grant select, insert, update on public.wc_settings to authenticated;
grant select on public.wc_games, public.wc_players, public.wc_plays, public.wc_solo, public.wc_words to authenticated;

do $$ declare f text; begin
  -- 안에서만 쓰는 함수
  foreach f in array array['wc_need(boolean)', 'wc_base(text)', 'wc_emit(text,text,jsonb,boolean)', 'wc_state_json(public.wc_games)', 'wc_player_json(public.wc_players)', 'wc_put(public.wc_games)', 'wc_pick(text,text,int,text)', 'wc_is(text,text)', 'wc_letter(text,text,text,text)',
      'wc_open(public.wc_games,numeric)', 'wc_ban_fill(public.wc_games)', 'wc_link(public.wc_games,text,text,text,uuid,text,int)', 'wc_bolt(public.wc_games)', 'wc_end_row(public.wc_games)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon, authenticated';
  end loop;
  -- 화면이 부르는 함수
  foreach f in array array['wc_can()', 'wc_me()', 'wc_create(jsonb)', 'wc_resume()', 'wc_open_games()', 'wc_join(text)', 'wc_leave(text)', 'wc_room(text)', 'wc_ver(text)', 'wc_host(text,text,jsonb)', 'wc_tick(text)', 'wc_submit(text,int,text)',
      'wc_solo_save(int,jsonb,int,text)', 'wc_solo_rank()', 'wc_mine()', 'wc_games_list()', 'wc_game(text)', 'wc_remove(text)', 'wc_word_set(text,text,text)', 'wc_words_load(jsonb,boolean)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;

-- 14) 실시간 채널: 듣기만 (보내기는 서버만). 교사용 채널(:host)은 교사만
drop policy if exists wc_rt_listen on realtime.messages;
create policy wc_rt_listen on realtime.messages for select to authenticated
  using (realtime.topic() like 'wc:%' and public.wc_can() and (realtime.topic() not like '%:host' or public.is_admin()));

select 'wc ok' as result;
