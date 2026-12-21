-- MY Quiz Battle (퀴즈 배틀) 표 (2026-12-15, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.
-- 구조: 교사(관리자)만 퀴즈·게임·보고서를 읽고 써요. 학생은 RPC로만 참여·답하기를 해요 (정답이 학생에게 가지 않게).
--       실시간: 교사 → 학생은 Realtime Broadcast(비공개 채널 qb:<게임 id>), 학생 → 교사는 qb_answers·qb_players 변경 알림.
--       답한 시간은 서버가 재요 (문제 시작 시각 ~ 답 도착 시각).

-- 0) 설정·이용 자격
create table if not exists public.qb_settings (key text primary key, value jsonb not null);
insert into public.qb_settings (key, value) values ('allow_external', 'false') on conflict (key) do nothing;

create or replace function public.qb_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.qb_settings where key = 'allow_external'), false)
$$;

create or replace function public.qb_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')),
    'admin', public.is_admin(), 'can', public.qb_can(),
    'nickname', public.nick_of(auth.jwt() ->> 'email'),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no,
    'now', (extract(epoch from clock_timestamp()) * 1000)::bigint)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;

-- 1) 퀴즈 라이브러리 (교사 공용)
create table if not exists public.qb_categories (
  id text primary key, name text not null, color text, ord int not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.qb_sets (
  id text primary key,
  title text not null default '',
  category_id text,
  data jsonb not null,                 -- 세트 전체 {id,title,categoryId,description,color,questions:[...]}
  play_count int not null default 0,
  last_played_at timestamptz,
  owner_email text default lower(coalesce(auth.jwt() ->> 'email', '')),
  updated_at timestamptz not null default now()
);
-- 목록 화면용 (문항 없이 가볍게): 세트 정보와 문항 수
alter table public.qb_sets add column if not exists meta jsonb generated always as (data - 'questions') stored;
alter table public.qb_sets add column if not exists q_count int generated always as (coalesce(jsonb_array_length(data -> 'questions'), 0)) stored;

-- 2) 라이브 게임
create table if not exists public.qb_games (
  id text primary key,
  pin text not null,
  host_email text not null default lower(coalesce(auth.jwt() ->> 'email', '')),
  host_name text,
  set_id text, title text, mode text,
  join_url text,
  settings jsonb not null default '{}',
  questions jsonb not null default '[]',   -- 정답 포함 (교사만 읽어요)
  state jsonb not null default '{"type":"lobby"}',   -- 마지막으로 학생에게 보낸 화면 (새로고침한 학생이 이어 받아요)
  q_index int, q_started_at timestamptz, q_ends_at timestamptz, paused_at timestamptz,
  status text not null default 'open',     -- open | ended
  created_at timestamptz not null default now(), ended_at timestamptz
);
create unique index if not exists qb_games_open_pin on public.qb_games (pin) where status = 'open';
create index if not exists qb_games_host_idx on public.qb_games (host_email, created_at desc);

create table if not exists public.qb_players (
  game_id text not null references public.qb_games(id) on delete cascade,
  email text not null,
  user_id uuid default auth.uid(),
  name text, grade int, class_no int, student_no int,
  nickname text,   -- 학생들이 함께 보는 화면에는 이것만 나와요
  avatar text,
  team jsonb, result jsonb,
  kicked boolean not null default false, left_at timestamptz,
  joined_at timestamptz not null default now(),
  primary key (game_id, email)
);
create table if not exists public.qb_answers (
  game_id text not null references public.qb_games(id) on delete cascade,
  q_index int not null,
  email text not null,
  answer jsonb,
  elapsed_ms int not null,
  created_at timestamptz not null default now(),
  primary key (game_id, q_index, email)
);

-- 3) 보고서 (게임 1판 = 1행)
create table if not exists public.qb_reports (
  game_id text primary key,
  set_id text, title text, mode text,
  played_at timestamptz not null default now(),
  player_count int not null default 0,
  avg_accuracy numeric,
  class_keys text[] not null default '{}',
  report jsonb not null
);
create index if not exists qb_reports_played_idx on public.qb_reports (played_at desc);
create index if not exists qb_reports_emails_idx on public.qb_reports using gin ((report -> 'players') jsonb_path_ops);

-- 4) 과제 (혼자 풀기)
create table if not exists public.qb_homework (
  id text primary key,
  set_id text, title text not null default '',
  class_keys text[] not null default '{}',   -- ['2-7','2-6'], 비면 전체
  due_at timestamptz,
  open boolean not null default true,
  questions jsonb not null default '[]',     -- 바로 채점하려고 정답 포함 (자기 공부용)
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.qb_hw_attempts (
  id bigint generated always as identity primary key,
  hw_id text not null references public.qb_homework(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  email text not null,
  score int not null default 0, correct int not null default 0, total int not null default 0,
  result jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists qb_hw_attempts_idx on public.qb_hw_attempts (hw_id, email);

-- 권한: 표는 교사만 직접 읽고 써요 (학생은 아래 RPC로)
do $$ declare t text; begin
  foreach t in array array['qb_settings','qb_categories','qb_sets','qb_games','qb_players','qb_answers','qb_reports','qb_homework','qb_hw_attempts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists qb_admin_all on public.%I', t);
    execute format('create policy qb_admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
  end loop;
end $$;
drop policy if exists qb_set_read on public.qb_settings;
create policy qb_set_read on public.qb_settings for select to authenticated using (true);

-- 교사 화면이 학생 입장·답을 바로 받도록 변경 알림을 켜요
do $$ declare t text; begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['qb_players','qb_answers'] loop
      if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;
alter table public.qb_players replica identity full;

-- 비공개 실시간 채널 qb:<게임 id> — 학교 계정은 듣기만, 보내기는 교사만
drop policy if exists qb_rt_listen on realtime.messages;
create policy qb_rt_listen on realtime.messages for select to authenticated
  using (realtime.topic() like 'qb:%' and public.qb_can());
drop policy if exists qb_rt_send on realtime.messages;
create policy qb_rt_send on realtime.messages for insert to authenticated
  with check (realtime.topic() like 'qb:%' and public.is_admin());

-- 문제 그림 (누구나 보기, 교사만 올리기)
insert into storage.buckets (id, name, public) values ('qb-images', 'qb-images', true) on conflict (id) do nothing;
drop policy if exists qb_img_write on storage.objects;
create policy qb_img_write on storage.objects for insert to authenticated with check (bucket_id = 'qb-images' and public.is_admin());
drop policy if exists qb_img_change on storage.objects;
create policy qb_img_change on storage.objects for update to authenticated using (bucket_id = 'qb-images' and public.is_admin());
drop policy if exists qb_img_delete on storage.objects;
create policy qb_img_delete on storage.objects for delete to authenticated using (bucket_id = 'qb-images' and public.is_admin());

-- ===== 교사 RPC =====
create or replace function public.qb_now_ms() returns bigint
language sql stable as $$ select (extract(epoch from clock_timestamp()) * 1000)::bigint $$;

-- 문제 시작: 서버가 시각을 정해요. 돌려주는 값 {startedAt, endsAt} (ms)
create or replace function public.qb_start_question(p_game text, p_q int, p_limit_sec numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_start timestamptz := clock_timestamp(); v_end timestamptz;
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  v_end := v_start + make_interval(secs => p_limit_sec);
  update qb_games set q_index = p_q, q_started_at = v_start, q_ends_at = v_end, paused_at = null where id = p_game and status = 'open';
  if not found then raise exception 'QB_NO_GAME'; end if;
  return jsonb_build_object('startedAt', (extract(epoch from v_start) * 1000)::bigint, 'endsAt', (extract(epoch from v_end) * 1000)::bigint);
end $$;

-- 학생에게 보낸 화면 저장 (+ 일시정지·다시 시작은 서버 시각도 함께 옮겨요). 저장된 화면을 돌려줘요.
create or replace function public.qb_set_state(p_game text, p_msg jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g qb_games; v_now timestamptz := clock_timestamp(); v_delta interval; v_msg jsonb := p_msg;
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  select * into g from qb_games where id = p_game and status = 'open' for update;
  if not found then raise exception 'QB_NO_GAME'; end if;
  if p_msg ->> 'type' = 'paused' then
    update qb_games set paused_at = v_now where id = p_game;
    v_msg := g.state || p_msg || jsonb_build_object('pausedAt', (extract(epoch from v_now) * 1000)::bigint);
  elsif p_msg ->> 'type' = 'resumed' and g.paused_at is not null then
    v_delta := v_now - g.paused_at;
    update qb_games set q_started_at = q_started_at + v_delta, q_ends_at = q_ends_at + v_delta, paused_at = null where id = p_game;
    v_msg := (g.state - 'pausedAt') || jsonb_build_object('type', 'question',
      'startedAt', (extract(epoch from g.q_started_at + v_delta) * 1000)::bigint,
      'endsAt', (extract(epoch from g.q_ends_at + v_delta) * 1000)::bigint);
  elsif p_msg ->> 'type' = 'lobby' then
    if p_msg ? 'settings' then update qb_games set settings = p_msg -> 'settings' where id = p_game; end if;
    if p_msg ? 'players' then
      update qb_players pl set team = (
        select t from jsonb_array_elements(coalesce(p_msg -> 'teams', '[]')) t
        where t ->> 'id' = (select p ->> 'team' from jsonb_array_elements(p_msg -> 'players') p where lower(p ->> 'email') = pl.email limit 1) limit 1)
      where pl.game_id = p_game;
    end if;
  end if;
  update qb_games set state = v_msg where id = p_game;
  return v_msg;
end $$;

-- 학생 한 명(또는 여러 명)에게 보낸 개인 결과·팀 저장. p_map = {email: msg}
create or replace function public.qb_set_private(p_game text, p_map jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  update qb_players pl set
    result = case when m.value ->> 'type' = 'result' then m.value else pl.result end,
    team = case when m.value ->> 'type' = 'assignment' then m.value -> 'team' else pl.team end
  from jsonb_each(p_map) m
  where pl.game_id = p_game and pl.email = lower(m.key);
end $$;

-- 게임 끝: 보고서 저장, 세트 플레이 횟수, 방 닫기
create or replace function public.qb_finish(p_game text, p_report jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare g qb_games; v_n int := jsonb_array_length(coalesce(p_report -> 'questions', '[]'));
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  select * into g from qb_games where id = p_game;
  if not found then return; end if;
  if v_n > 0 then
    insert into qb_reports (game_id, set_id, title, mode, played_at, player_count, avg_accuracy, class_keys, report)
    values (p_game, coalesce(p_report ->> 'setId', g.set_id), coalesce(p_report ->> 'title', g.title), coalesce(p_report ->> 'mode', g.mode),
            coalesce((p_report ->> 'playedAt')::timestamptz, now()),
            jsonb_array_length(coalesce(p_report -> 'players', '[]')),
            nullif(p_report ->> 'avgAccuracy', '')::numeric,
            coalesce(array(select jsonb_array_elements_text(p_report -> 'classKeys')), '{}'),
            p_report)
    on conflict (game_id) do update set report = excluded.report, player_count = excluded.player_count,
      avg_accuracy = excluded.avg_accuracy, class_keys = excluded.class_keys;
    update qb_sets set play_count = play_count + 1, last_played_at = now() where id = g.set_id;
  end if;
  update qb_games set status = 'ended', ended_at = now(), state = '{"type":"end"}' where id = p_game;
  delete from qb_answers where game_id = p_game;          -- 보고서에 들어갔으니 원본 답은 지워요
end $$;

-- ===== 학생 RPC =====
-- 지금 들어갈 수 있는 게임
create or replace function public.qb_open_games() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if auth.uid() is null or not public.qb_can() then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('gameId', g.id, 'pin', g.pin, 'title', g.title, 'hostName', g.host_name) order by g.created_at desc)
    from qb_games g
    left join qb_players p on p.game_id = g.id and p.email = v_me
    where g.status = 'open' and g.created_at > now() - interval '8 hours'
      and coalesce(p.kicked, false) = false
      and g.state ->> 'type' not in ('podium', 'end')
      and (g.state ->> 'type' = 'lobby' or p.email is not null or coalesce((g.settings ->> 'late')::boolean, false))), '[]');
end $$;

-- 내가 받아야 할 지금 화면 (새로고침해도 이어서)
create or replace function public.qb_my_state(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players;
begin
  select * into g from qb_games where id = p_game;
  select * into p from qb_players where game_id = p_game and email = v_me;
  if g.id is null or p.email is null or p.kicked then return jsonb_build_object('type', 'kicked'); end if;
  return g.state || jsonb_build_object(
    'submitted', exists (select 1 from qb_answers a where a.game_id = p_game and a.email = v_me and a.q_index = (g.state ->> 'qIndex')::int),
    'result', p.result, 'team', p.team);
end $$;

-- 참여하기 (PIN). 명단의 이름·학년·반·번호를 붙여요
create or replace function public.qb_join(p_pin text, p_avatar text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players;
  v_name text; v_grade int; v_class int; v_no int;
begin
  if auth.uid() is null or not public.qb_can() then raise exception '학교 계정(@smy.ms.kr)으로 로그인해 주세요.'; end if;
  select * into g from qb_games where pin = trim(p_pin) and status = 'open' and created_at > now() - interval '8 hours';
  if not found then raise exception 'PIN을 다시 확인해 주세요.'; end if;
  select * into p from qb_players where game_id = g.id and email = v_me;
  if p.kicked then raise exception '이 게임에서 퇴장했어요.'; end if;
  if p.email is null and (g.state ->> 'type' in ('podium', 'end')
     or (g.state ->> 'type' <> 'lobby' and not coalesce((g.settings ->> 'late')::boolean, false))) then
    raise exception '이미 시작한 게임이에요.';
  end if;
  select name, grade, class_no, student_no into v_name, v_grade, v_class, v_no from roster where lower(email) = v_me limit 1;
  insert into qb_players (game_id, email, user_id, name, grade, class_no, student_no, avatar)
  values (g.id, v_me, auth.uid(), coalesce(v_name, split_part(v_me, '@', 1)), v_grade, v_class, v_no, p_avatar)
  on conflict (game_id, email) do update set avatar = coalesce(excluded.avatar, qb_players.avatar), left_at = null, user_id = auth.uid();
  return jsonb_build_object('gameId', g.id, 'title', g.title, 'mode', g.mode, 'state', public.qb_my_state(g.id));
end $$;

-- 답하기: 한 문항에 첫 답만, 시간은 서버가 재요
create or replace function public.qb_answer(p_game text, p_q int, p_answer jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; v_now timestamptz := clock_timestamp(); v_n int;
begin
  select * into g from qb_games where id = p_game and status = 'open';
  if not found or not exists (select 1 from qb_players where game_id = p_game and email = v_me and not kicked)
     or g.q_index is distinct from p_q or g.paused_at is not null or g.state ->> 'type' <> 'question'
     or v_now > g.q_ends_at + interval '1 second' then
    return jsonb_build_object('ok', false, 'late', true);
  end if;
  insert into qb_answers (game_id, q_index, email, answer, elapsed_ms)
  values (p_game, p_q, v_me, p_answer, greatest(0, (extract(epoch from v_now - g.q_started_at) * 1000)::int))
  on conflict do nothing;
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', v_n = 1, 'late', false);
end $$;

create or replace function public.qb_leave(p_game text) returns void
language sql security definer set search_path = public as $$
  update public.qb_players set left_at = now() where game_id = p_game and email = lower(coalesce(auth.jwt() ->> 'email', ''));
$$;

-- 과제: 우리 반에 열린 과제 (정답 포함 — 바로 채점용)
create or replace function public.qb_hw_mine() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); v_key text;
begin
  if auth.uid() is null or not public.qb_can() then return '[]'; end if;
  select grade || '-' || class_no into v_key from roster where lower(email) = v_me limit 1;
  return coalesce((select jsonb_agg(jsonb_build_object('id', h.id, 'setId', h.set_id, 'title', h.title, 'classKeys', h.class_keys,
      'dueAt', h.due_at, 'open', h.open, 'questions', h.questions) order by h.created_at desc)
    from qb_homework h
    where h.open and (h.due_at is null or h.due_at > now())
      and (cardinality(h.class_keys) = 0 or v_key = any(h.class_keys) or public.is_admin())), '[]');
end $$;

create or replace function public.qb_hw_submit(p_hw text, p_result jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if not exists (select 1 from jsonb_array_elements(public.qb_hw_mine()) h where h ->> 'id' = p_hw) then
    raise exception '과제가 종료되었어요.';
  end if;
  insert into qb_hw_attempts (hw_id, email, score, correct, total, result)
  values (p_hw, v_me, coalesce((p_result ->> 'score')::int, 0), coalesce((p_result ->> 'correct')::int, 0),
          coalesce((p_result ->> 'total')::int, 0), p_result);
end $$;

-- 학생 기록 (MY English Journey·Teacher Hub용): 내가 참여한 게임 결과 요약
create or replace function public.qb_my_results(p_email text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_email text := lower(coalesce(case when public.is_admin() then p_email end, auth.jwt() ->> 'email', ''));
begin
  return coalesce((select jsonb_agg(jsonb_build_object('gameId', r.game_id, 'title', r.title, 'mode', r.mode, 'playedAt', r.played_at,
      'players', r.player_count, 'rank', p -> 'rank', 'score', p -> 'score', 'correct', p -> 'correct',
      'total', jsonb_array_length(r.report -> 'questions')) order by r.played_at desc)
    from qb_reports r, jsonb_array_elements(r.report -> 'players') p
    where r.report -> 'players' @> jsonb_build_array(jsonb_build_object('email', v_email)) and lower(p ->> 'email') = v_email), '[]');
end $$;

do $$ declare f text; begin
  foreach f in array array['qb_can()','qb_me()','qb_now_ms()','qb_start_question(text,int,numeric)','qb_set_state(text,jsonb)',
    'qb_set_private(text,jsonb)','qb_finish(text,jsonb)','qb_open_games()','qb_my_state(text)','qb_join(text,text)',
    'qb_answer(text,int,jsonb)','qb_leave(text)','qb_hw_mine()','qb_hw_submit(text,jsonb)','qb_my_results(text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

select 'qb ok' as result;
