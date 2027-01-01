-- MY Quiz Battle · 게임 모드 (학생 자율: 로켓 레이스·보물 캐기·탑 쌓기·반딧불 섬)
-- supabase_qb.sql 다음에 실행해요. 여러 번 실행해도 괜찮아요. 기존 데이터는 지우지 않아요.
-- 반딧불 섬과 깜짝 미션은 supabase_qb_rally.sql 에 더 있어요 (이 파일 다음에 실행).
-- 점수 규칙은 js/game/arcade.js (모의 서버)와 똑같아요 — 바꾸면 두 곳을 함께 바꿔요.

alter table public.qb_players add column if not exists progress jsonb not null default '{}';

create table if not exists public.qb_play_log (
  id bigserial primary key,
  game_id text not null references public.qb_games(id) on delete cascade,
  email text not null,
  qid text not null,
  correct boolean not null,
  ms int,
  at timestamptz not null default now()
);
create index if not exists qb_play_log_game_idx on public.qb_play_log (game_id);
alter table public.qb_games add column if not exists rally jsonb not null default '{}';   -- 지금 미션과 섬 지도
alter table public.qb_play_log enable row level security;
drop policy if exists qb_admin_all on public.qb_play_log;
create policy qb_admin_all on public.qb_play_log for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.qb_play_log to authenticated;
grant usage, select on sequence public.qb_play_log_id_seq to authenticated;

-- 문제 하나 꺼내기 (id가 없으면 'q'+순번)
create or replace function public.qb_arcade_q(p_questions jsonb, p_qid text) returns jsonb
language sql immutable as $$
  select q from jsonb_array_elements(p_questions) with ordinality as t(q, n)
  where coalesce(q ->> 'id', 'q' || n) = p_qid limit 1
$$;

create or replace function public.qb_norm(s text) returns text
language sql immutable as $$ select lower(trim(regexp_replace(trim(coalesce(s, '')), '\.+$', ''))) $$;

-- 채점 (js/game/judge.js와 같은 규칙)
create or replace function public.qb_judge(q jsonb, a jsonb) returns boolean
language plpgsql immutable as $$
declare t text := q ->> 'type'; v numeric;
begin
  if a is null or a = 'null'::jsonb or a = '""'::jsonb then return false; end if;
  if t in ('quiz', 'truefalse') then
    if jsonb_typeof(a) <> 'number' then return false; end if;
    return coalesce((q -> 'options' -> (a::text)::int ->> 'correct')::boolean, false);
  elsif t = 'type' then
    return jsonb_typeof(a) = 'string' and exists (select 1 from jsonb_array_elements_text(coalesce(q -> 'accepted', '[]')) x
      where public.qb_norm(x) <> '' and public.qb_norm(x) = public.qb_norm(a #>> '{}'));
  elsif t = 'puzzle' then
    return jsonb_typeof(a) = 'array' and a = q -> 'items';
  elsif t = 'slider' then
    if jsonb_typeof(a) <> 'number' then return false; end if;
    v := (a::text)::numeric;
    return v >= (q -> 'slider' ->> 'min')::numeric and v <= (q -> 'slider' ->> 'max')::numeric
       and abs(v - (q -> 'slider' ->> 'answer')::numeric) <= coalesce((q -> 'slider' ->> 'tolerance')::numeric, 0) + 0.000000001;
  end if;
  return false;
end $$;

create or replace function public.qb_correct_text(q jsonb) returns text
language sql immutable as $$
  select case
    when q ? 'options' then (select string_agg(o ->> 'text', ' / ') from jsonb_array_elements(q -> 'options') o where (o ->> 'correct')::boolean)
    when q ? 'items' then (select string_agg(x, ' → ') from jsonb_array_elements_text(q -> 'items') x)
    when q ? 'accepted' then (select string_agg(x, ' / ') from jsonb_array_elements_text(q -> 'accepted') x)
    when q ? 'slider' then (q -> 'slider' ->> 'answer') || case when coalesce((q -> 'slider' ->> 'tolerance')::numeric, 0) > 0 then ' ± ' || (q -> 'slider' ->> 'tolerance') else '' end
    else '' end
$$;

-- ===== 교사 =====
-- 게임 시작·시간 연장·멈춤: 서버 시각으로 정해요. {startedAt, endsAt} (ms)
create or replace function public.qb_arcade_start(p_game text, p_minutes numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_start timestamptz := clock_timestamp(); v_end timestamptz;
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  v_end := v_start + make_interval(secs => greatest(30, p_minutes * 60));
  update qb_games set q_started_at = v_start, q_ends_at = v_end, paused_at = null where id = p_game and status = 'open';
  if not found then raise exception 'QB_NO_GAME'; end if;
  return jsonb_build_object('startedAt', (extract(epoch from v_start) * 1000)::bigint, 'endsAt', (extract(epoch from v_end) * 1000)::bigint);
end $$;

create or replace function public.qb_arcade_extend(p_game text, p_sec numeric) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_end timestamptz;
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  update qb_games set q_ends_at = greatest(q_ends_at, clock_timestamp()) + make_interval(secs => p_sec)
  where id = p_game and status = 'open' returning q_ends_at into v_end;
  if v_end is null then raise exception 'QB_NO_GAME'; end if;
  return jsonb_build_object('endsAt', (extract(epoch from v_end) * 1000)::bigint);
end $$;

create or replace function public.qb_arcade_stop(p_game text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_now timestamptz := clock_timestamp();
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  update qb_games set q_ends_at = least(coalesce(q_ends_at, v_now), v_now) where id = p_game;
  return jsonb_build_object('endsAt', (extract(epoch from v_now) * 1000)::bigint);
end $$;

-- ===== 학생 =====
-- 공개 문제 (정답 없음, 투표 문제 빼고, 순서 맞추기는 섞어서)
create or replace function public.qb_arcade_questions(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games;
begin
  select * into g from qb_games where id = p_game and status = 'open';
  if not found or g.mode not like 'arcade-%'
     or not exists (select 1 from qb_players where game_id = p_game and email = v_me and not kicked) then
    raise exception 'QB_DENIED';
  end if;
  return coalesce((select jsonb_agg(
      jsonb_strip_nulls(jsonb_build_object(
        'id', coalesce(q ->> 'id', 'q' || n), 'type', q ->> 'type', 'text', q ->> 'text', 'image', q -> 'image',
        'timeLimit', q -> 'timeLimit', 'points', q -> 'points',
        'options', case when q ? 'options' then (select jsonb_agg(jsonb_build_object('text', o ->> 'text') order by k) from jsonb_array_elements(q -> 'options') with ordinality as oo(o, k)) end,
        'items', case when q ? 'items' then (select jsonb_agg(x order by random()) from jsonb_array_elements(q -> 'items') x) end,
        'slider', case when q ? 'slider' then jsonb_build_object('min', q -> 'slider' -> 'min', 'max', q -> 'slider' -> 'max', 'step', q -> 'slider' -> 'step') end
      )) order by n)
    from jsonb_array_elements(g.questions) with ordinality as t(q, n)
    where coalesce(q ->> 'type', '') <> 'poll'), '[]');
end $$;

-- 답하기: 서버가 채점하고 보상을 계산해요
create or replace function public.qb_arcade_answer(p_game text, p_qid text, p_answer jsonb, p_ms int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players; q jsonb;
  v_now timestamptz := clock_timestamp(); ok boolean; pr jsonb; v_streak int; v_reward jsonb := '{}'; v_add int; r numeric; v_gold int; v_chest text;
  v_help boolean; v_mend boolean := false;
begin
  select * into g from qb_games where id = p_game and status = 'open';
  select * into p from qb_players where game_id = p_game and email = v_me for update;
  if g.id is null or p.email is null or p.kicked or g.mode not like 'arcade-%' then raise exception 'QB_DENIED'; end if;
  if g.q_started_at is null or v_now < g.q_started_at or v_now > g.q_ends_at + interval '1 second' then
    return jsonb_build_object('late', true);
  end if;
  q := public.qb_arcade_q(g.questions, p_qid);
  if q is null then raise exception 'QB_NO_QUESTION'; end if;
  ok := public.qb_judge(q, p_answer);
  pr := '{"score":0,"correct":0,"wrong":0,"streak":0,"best":0,"fuel":0,"gold":0,"blocks":0,"star":0,"moves":0}'::jsonb || coalesce(p.progress, '{}');
  v_help := coalesce(pr ->> 'help' = p_qid, false);           -- 도움을 받은 문제: 연속 기록은 그대로, 기본 보상만
  pr := pr || '{"help":null}';
  if ok then
    v_streak := (pr ->> 'streak')::int + case when v_help then 0 else 1 end;
    pr := pr || jsonb_build_object('streak', v_streak, 'best', greatest((pr ->> 'best')::int, v_streak), 'correct', (pr ->> 'correct')::int + 1);
    if g.mode = 'arcade-rocket' then
      v_add := 1 + case when v_streak >= 3 and not v_help then 1 else 0 end;
      pr := pr || jsonb_build_object('fuel', (pr ->> 'fuel')::int + v_add);
      pr := pr || jsonb_build_object('score', (pr ->> 'fuel')::int * 100);
      v_reward := jsonb_build_object('fuel', v_add, 'boost', v_streak >= 3 and not v_help);
    elsif g.mode = 'arcade-treasure' then
      r := random();
      v_gold := case when r < 0.30 then 10 when r < 0.55 then 20 when r < 0.75 then 30 when r < 0.88 then 50 when r < 0.96 then 100 else 200 end;
      if v_streak >= 5 and not v_help then v_gold := v_gold * 2; end if;
      v_chest := case when v_gold >= 200 then 'legend' when v_gold >= 100 then 'big' else 'small' end;
      pr := pr || jsonb_build_object('gold', (pr ->> 'gold')::int + v_gold);
      pr := pr || jsonb_build_object('score', (pr ->> 'gold')::int);
      v_reward := jsonb_build_object('gold', v_gold, 'chest', v_chest);
    elsif g.mode = 'arcade-tower' then
      v_add := 1 + case when v_streak >= 3 and not v_help then 1 else 0 end;
      pr := pr || jsonb_build_object('blocks', (pr ->> 'blocks')::int + v_add);
      pr := pr || jsonb_build_object('score', (pr ->> 'blocks')::int * 10);
      v_reward := jsonb_build_object('blocks', v_add);
    elsif g.mode = 'arcade-island' then                       -- 맞힌 만큼 걸어요 (qb_isle_walk). 아까 틀린 문제를 다시 맞히면 별 1개 더
      v_mend := coalesce((select not l.correct from qb_play_log l where l.game_id = p_game and l.email = v_me and l.qid = p_qid order by l.id desc limit 1), false);
      v_add := least(3, (pr ->> 'moves')::int + 1 + case when v_streak >= 3 and not v_help then 1 else 0 end);
      pr := pr || jsonb_build_object('moves', v_add, 'star', (pr ->> 'star')::int + case when v_mend then 1 else 0 end);
      pr := pr || jsonb_build_object('score', (pr ->> 'star')::int * 10);
      v_reward := jsonb_build_object('moves', v_add, 'mend', case when v_mend then 1 else 0 end);
    end if;
  else
    pr := pr || jsonb_build_object('streak', 0, 'wrong', (pr ->> 'wrong')::int + 1);
  end if;
  pr := pr || jsonb_build_object('last', jsonb_build_object('correct', ok, 'reward', v_reward, 'at', (extract(epoch from v_now) * 1000)::bigint));
  update qb_players set progress = pr where game_id = p_game and email = v_me;
  insert into qb_play_log (game_id, email, qid, correct, ms) values (p_game, v_me, p_qid, ok, p_ms);
  return jsonb_build_object('correct', ok, 'correctText', public.qb_correct_text(q), 'explanation', coalesce(q ->> 'explanation', ''),
    'reward', v_reward, 'progress', pr);
end $$;

-- 새로고침 복구
create or replace function public.qb_arcade_mine(p_game text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players;
begin
  select * into g from qb_games where id = p_game;
  select * into p from qb_players where game_id = p_game and email = v_me;
  if g.id is null or p.email is null or p.kicked then raise exception 'QB_DENIED'; end if;
  if g.rally ? 'map' and p.progress ->> 'pos' is null then      -- 섬에 처음 서는 자리 (js/game/island.js 의 spawn)
    p.progress := p.progress || jsonb_build_object('pos', ('x' || substr(p.user_id::text, 1, 6))::bit(24)::int % ((g.rally -> 'map' ->> 'cols')::int * (g.rally -> 'map' ->> 'rows')::int));
  end if;
  return jsonb_build_object('progress', p.progress, 'game', g.mode, 'team', p.team, 'rally', g.rally - 'truth' - 'map',
    'map', case when g.rally ? 'map' then (g.rally -> 'map') || jsonb_build_object('round', coalesce(g.rally -> 'round', '0'), 'plus', coalesce(g.rally -> 'plus', '0')) end,
    'startedAt', (extract(epoch from g.q_started_at) * 1000)::bigint, 'endsAt', (extract(epoch from g.q_ends_at) * 1000)::bigint);
end $$;

-- 대기실 메시지 'arcade-lobby'도 'lobby'처럼 (설정·팀 저장, 참여 허용)
create or replace function public.qb_set_state(p_game text, p_msg jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g qb_games; v_now timestamptz := clock_timestamp(); v_delta interval; v_msg jsonb := p_msg;
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  select * into g from qb_games where id = p_game and status = 'open' for update;
  if not found then raise exception 'QB_NO_GAME'; end if;
  if p_msg ->> 'type' = 'arcade-time' then          -- 게임 중 시간 연장·탑 높이: 진행 중인 화면(arcade-play)에 덧붙여 저장하고, 보낼 때는 그대로
    if g.state ->> 'type' = 'arcade-play' then update qb_games set state = g.state || (p_msg - 'type') where id = p_game; end if;
    return p_msg;
  end if;
  if p_msg ->> 'type' = 'paused' then
    update qb_games set paused_at = v_now where id = p_game;
    v_msg := g.state || p_msg || jsonb_build_object('pausedAt', (extract(epoch from v_now) * 1000)::bigint);
  elsif p_msg ->> 'type' = 'resumed' and g.paused_at is not null then
    v_delta := v_now - g.paused_at;
    update qb_games set q_started_at = q_started_at + v_delta, q_ends_at = q_ends_at + v_delta, paused_at = null where id = p_game;
    v_msg := (g.state - 'pausedAt') || jsonb_build_object('type', 'question',
      'startedAt', (extract(epoch from g.q_started_at + v_delta) * 1000)::bigint,
      'endsAt', (extract(epoch from g.q_ends_at + v_delta) * 1000)::bigint);
  elsif p_msg ->> 'type' in ('lobby', 'arcade-lobby') then
    if p_msg ? 'settings' then update qb_games set settings = p_msg -> 'settings' where id = p_game; end if;
    if p_msg ? 'players' then
      update qb_players pl set team = (
        select t from jsonb_array_elements(coalesce(p_msg -> 'teams', '[]')) t
        where t ->> 'id' = (select p ->> 'team' from jsonb_array_elements(p_msg -> 'players') p where p ->> 'uid' = pl.user_id::text or lower(p ->> 'email') = pl.email limit 1) limit 1)
      where pl.game_id = p_game;
    end if;
  end if;
  update qb_games set state = v_msg where id = p_game;
  return v_msg;
end $$;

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
      and g.state ->> 'type' not in ('podium', 'end', 'arcade-end')
      and (g.state ->> 'type' in ('lobby', 'arcade-lobby') or p.email is not null or coalesce((g.settings ->> 'late')::boolean, false))), '[]');
end $$;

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
  if p.email is null and (g.state ->> 'type' in ('podium', 'end', 'arcade-end')
     or (g.state ->> 'type' not in ('lobby', 'arcade-lobby') and not coalesce((g.settings ->> 'late')::boolean, false))) then
    raise exception '이미 시작한 게임이에요.';
  end if;
  select name, grade, class_no, student_no into v_name, v_grade, v_class, v_no from roster where lower(email) = v_me limit 1;
  insert into qb_players (game_id, email, user_id, name, nickname, grade, class_no, student_no, avatar)
  values (g.id, v_me, auth.uid(), coalesce(v_name, split_part(v_me, '@', 1)), nick_of(v_me), v_grade, v_class, v_no, p_avatar)
  on conflict (game_id, email) do update set avatar = coalesce(excluded.avatar, qb_players.avatar), nickname = excluded.nickname, left_at = null, user_id = auth.uid();
  return jsonb_build_object('gameId', g.id, 'title', g.title, 'mode', g.mode, 'state', public.qb_my_state(g.id));
end $$;

-- 게임 끝: 기존과 같고, 게임 모드 답 기록(qb_play_log)도 지워요 (보고서에 들어갔으니)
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
  delete from qb_answers where game_id = p_game;
  delete from qb_play_log where game_id = p_game;
end $$;

grant execute on function public.qb_arcade_start(text, numeric), public.qb_arcade_extend(text, numeric), public.qb_arcade_stop(text),
  public.qb_arcade_questions(text), public.qb_arcade_answer(text, text, jsonb, int), public.qb_arcade_mine(text) to authenticated;

select 'qb arcade ok' as result;
