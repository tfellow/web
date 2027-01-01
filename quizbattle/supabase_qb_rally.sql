-- MY Quiz Battle · 반딧불 섬과 깜짝 미션
-- supabase_qb.sql, supabase_qb_arcade.sql 다음에 실행해요. 여러 번 실행해도 괜찮아요. 기존 데이터는 지우지 않아요.
-- 규칙은 js/game/island.js, js/game/arcade.js 와 똑같아요. 바꾸면 두 곳을 함께 바꿔요.
-- 학생은 늘 자기 줄(qb_players 한 줄)만 고쳐요. 함께 쓰는 줄이 없어서 30명이 한꺼번에 눌러도 서로 기다리지 않아요.

-- 지금 미션: {map:{cols,rows,seed}, round, plus, id, kind, qid, truth, pose, picks, order, startedAt, endsAt}
alter table public.qb_games add column if not exists rally jsonb not null default '{}';
create index if not exists qb_play_log_who_idx on public.qb_play_log (game_id, email, qid);

-- ===== 섬의 셈 =====
create or replace function public.qb_isle_star(p_cell int, p_seed bigint, p_round bigint, p_plus int) returns int
language sql immutable as $$
  select case when r < 55 then 1 when r < 82 then 2 when r < 96 then 3 else 5 end + coalesce(p_plus, 0)
  from (select (p_cell::bigint * p_cell * 31 + p_cell::bigint * 7919 + p_round * p_round * 977 + p_round * p_cell * 104729 + p_seed) % 100003 % 100 as r) x
$$;
create or replace function public.qb_isle_near(a int, b int, p_cols int, p_rows int) returns boolean
language sql immutable as $$
  select coalesce(b >= 0 and b < p_cols * p_rows and a <> b and abs(a % p_cols - b % p_cols) <= 1 and abs(a / p_cols - b / p_cols) <= 1, false)
$$;
create or replace function public.qb_isle_spawn(p_uid uuid, p_cells int) returns int
language sql immutable as $$ select ('x' || substr(p_uid::text, 1, 6))::bit(24)::int % p_cells $$;
create or replace function public.qb_fresh() returns jsonb
language sql immutable as $$
  select '{"score":0,"correct":0,"wrong":0,"streak":0,"best":0,"fuel":0,"gold":0,"blocks":0,"star":0,"moves":0,"spark":0,"pos":null,"lit":{},"help":null,"helps":0,"joined":0,"hit":0,"rally":null,"last":null}'::jsonb
$$;

-- 미션 선물 (js/game/arcade.js 의 gifts, award)
create or replace function public.qb_award(p_mode text, p jsonb, p_kind text, p_at bigint) returns jsonb
language plpgsql immutable as $$
declare v_gift jsonb; k text; v jsonb; r jsonb := p; v_score int;
begin
  v_gift := ('{"arcade-rocket":{"join":{"fuel":1},"hit":{"fuel":3},"do":{"fuel":2},"open":{"fuel":1}},
    "arcade-treasure":{"join":{"gold":10},"hit":{"gold":60},"do":{"gold":40},"open":{"gold":20}},
    "arcade-tower":{"join":{"blocks":1},"hit":{"blocks":3},"do":{"blocks":2},"open":{"blocks":1}},
    "arcade-island":{"join":{"star":1},"hit":{"star":2,"spark":1},"do":{"star":1,"spark":1},"open":{"star":1}}}'::jsonb) -> p_mode -> p_kind;
  for k, v in select * from jsonb_each(v_gift) loop
    r := r || jsonb_build_object(k, coalesce((r ->> k)::int, 0) + (v #>> '{}')::int);
  end loop;
  if p_kind in ('join', 'hit') then r := r || jsonb_build_object('joined', coalesce((r ->> 'joined')::int, 0) + 1); end if;
  if p_kind = 'hit' then r := r || jsonb_build_object('hit', coalesce((r ->> 'hit')::int, 0) + 1); end if;
  v_score := case p_mode when 'arcade-rocket' then (r ->> 'fuel')::int * 100 when 'arcade-treasure' then (r ->> 'gold')::int
    when 'arcade-tower' then (r ->> 'blocks')::int * 10 else (r ->> 'star')::int * 10 end;
  return r || jsonb_build_object('score', v_score, 'last', jsonb_build_object('correct', p_kind <> 'join', 'rally', true, 'reward', v_gift, 'at', p_at));
end $$;

-- ===== 교사 =====
-- 지도 정하기, 미션 시작(p_def.sec 초 동안 접수), 뽑힌 학생 적기, 별 자리 바꾸기
create or replace function public.qb_rally(p_game text, p_def jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_now bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint; v_def jsonb := p_def - 'sec'; r jsonb;
begin
  if not public.is_admin() then raise exception 'QB_DENIED'; end if;
  if p_def ? 'sec' then v_def := v_def || jsonb_build_object('startedAt', v_now, 'endsAt', v_now + ((p_def ->> 'sec')::numeric * 1000)::bigint); end if;
  update qb_games set rally = rally || v_def where id = p_game and status = 'open' returning rally into r;
  if r is null then raise exception 'QB_NO_GAME'; end if;
  return jsonb_build_object('startedAt', r -> 'startedAt', 'endsAt', r -> 'endsAt');
end $$;

-- ===== 학생 =====
-- 반딧불 섬: 맞힌 만큼(moves) 옆 칸으로 가며 불을 켜요
create or replace function public.qb_isle_walk(p_game text, p_path int[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players; pr jsonb; lit jsonb;
  v_now timestamptz := clock_timestamp(); v_cols int; v_rows int; v_seed bigint; v_round int; v_plus int; v_pos int; v_spark int; v_gain int := 0; v_t bigint; c int; d int; v_cells int[] := '{}';
begin
  select * into g from qb_games where id = p_game and status = 'open';
  select * into p from qb_players where game_id = p_game and email = v_me for update;
  if g.id is null or p.email is null or p.kicked or g.mode <> 'arcade-island' or g.rally -> 'map' is null then raise exception 'QB_DENIED'; end if;
  if g.q_started_at is null or v_now > g.q_ends_at + interval '1 second' then return jsonb_build_object('late', true); end if;
  v_cols := (g.rally -> 'map' ->> 'cols')::int; v_rows := (g.rally -> 'map' ->> 'rows')::int; v_seed := (g.rally -> 'map' ->> 'seed')::bigint;
  v_round := coalesce((g.rally ->> 'round')::int, 0); v_plus := coalesce((g.rally ->> 'plus')::int, 0);
  pr := public.qb_fresh() || coalesce(p.progress, '{}'); lit := pr -> 'lit'; v_spark := (pr ->> 'spark')::int;
  v_pos := coalesce((pr ->> 'pos')::int, public.qb_isle_spawn(p.user_id, v_cols * v_rows));
  v_t := v_round::bigint * 100000 + least(99999, greatest(0, floor(extract(epoch from v_now - g.q_started_at) * 10)))::bigint;
  if coalesce(array_length(p_path, 1), 0) = 0 or array_length(p_path, 1) > (pr ->> 'moves')::int then raise exception '갈 수 없는 칸이에요.'; end if;
  foreach c in array p_path loop
    if not public.qb_isle_near(v_pos, c, v_cols, v_rows) then raise exception '갈 수 없는 칸이에요.'; end if;
    v_gain := v_gain + case when lit ->> c::text is null or (lit ->> c::text)::bigint / 100000 < v_round then public.qb_isle_star(c, v_seed, v_round, v_plus) else 1 end;
    v_pos := c; lit := lit || jsonb_build_object(c::text, v_t); v_cells := v_cells || c;
    if v_spark > 0 then
      v_spark := v_spark - 1;
      foreach d in array array[c - v_cols, c - 1, c + 1, c + v_cols] loop
        if public.qb_isle_near(c, d, v_cols, v_rows) then v_gain := v_gain + 1; lit := lit || jsonb_build_object(d::text, v_t); v_cells := v_cells || d; end if;
      end loop;
    end if;
  end loop;
  pr := pr || jsonb_build_object('pos', v_pos, 'lit', lit, 'spark', v_spark, 'moves', 0, 'star', (pr ->> 'star')::int + v_gain, 'score', ((pr ->> 'star')::int + v_gain) * 10,
    'last', jsonb_build_object('correct', true, 'walk', true, 'reward', jsonb_build_object('star', v_gain, 'cells', to_jsonb(v_cells)), 'at', (extract(epoch from v_now) * 1000)::bigint));
  update qb_players set progress = pr where game_id = p_game and email = v_me;
  return jsonb_build_object('reward', pr -> 'last' -> 'reward', 'progress', pr);
end $$;

-- 도움 받기: 보기 줄이기, 첫 글자, 맨 앞, 범위. 받고 맞히면 기본 보상만 (qb_arcade_answer 가 progress.help 를 봐요)
create or replace function public.qb_arcade_help(p_game text, p_qid text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players; q jsonb; h jsonb; pr jsonb; a text; w numeric; s jsonb;
begin
  select * into g from qb_games where id = p_game and status = 'open';
  select * into p from qb_players where game_id = p_game and email = v_me for update;
  if g.id is null or p.email is null or p.kicked or g.mode not like 'arcade-%' then raise exception 'QB_DENIED'; end if;
  q := public.qb_arcade_q(g.questions, p_qid);
  if q is null then raise exception 'QB_NO_QUESTION'; end if;
  if q ->> 'type' = 'truefalse' then return '{"none":true}'; end if;
  if q ? 'options' then                                        -- 틀린 보기 하나만 남겨요
    h := jsonb_build_object('drop', coalesce((select jsonb_agg(i) from (
      select (k - 1)::int as i from jsonb_array_elements(q -> 'options') with ordinality as o(v, k)
      where not coalesce((v ->> 'correct')::boolean, false) order by md5(p_game || v_me || p_qid || k) offset 1) x), '[]'));
  elsif q ? 'items' then h := jsonb_build_object('first', q -> 'items' -> 0);
  elsif q ? 'slider' then
    s := q -> 'slider'; w := ((s ->> 'max')::numeric - (s ->> 'min')::numeric) / 8;
    h := jsonb_build_object('lo', greatest((s ->> 'min')::numeric, floor((s ->> 'answer')::numeric - w)), 'hi', least((s ->> 'max')::numeric, ceil((s ->> 'answer')::numeric + w)));
  else a := q -> 'accepted' ->> 0; h := jsonb_build_object('first', left(a, 1), 'len', length(a)); end if;
  pr := public.qb_fresh() || coalesce(p.progress, '{}');
  if pr ->> 'help' is distinct from p_qid then
    update qb_players set progress = pr || jsonb_build_object('help', p_qid, 'helps', (pr ->> 'helps')::int + 1) where game_id = p_game and email = v_me;
  end if;
  return h;
end $$;

-- 미션에 답하기 (한 미션에 한 번)
create or replace function public.qb_rally_answer(p_game text, p_id text, p_qid text, p_value jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players; q jsonb; ok boolean; pr jsonb; v_now bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  select * into g from qb_games where id = p_game and status = 'open';
  select * into p from qb_players where game_id = p_game and email = v_me for update;
  if g.id is null or p.email is null or p.kicked or g.mode not like 'arcade-%' then raise exception 'QB_DENIED'; end if;
  pr := public.qb_fresh() || coalesce(p.progress, '{}');
  if g.rally ->> 'id' is distinct from p_id or p_id is null or v_now > (g.rally ->> 'endsAt')::bigint + 1500 or pr ->> 'rally' = p_id then return jsonb_build_object('late', true); end if;
  q := public.qb_arcade_q(g.questions, case when g.rally ->> 'kind' = 'recall' then p_qid else g.rally ->> 'qid' end);
  if q is null then raise exception 'QB_NO_QUESTION'; end if;
  ok := case when g.rally ->> 'kind' = 'truth' then coalesce(p_value = g.rally -> 'truth', false) else public.qb_judge(q, p_value) end;
  pr := public.qb_award(g.mode, pr, case when ok then 'hit' else 'join' end, v_now) || jsonb_build_object('rally', p_id);
  update qb_players set progress = pr where game_id = p_game and email = v_me;
  return jsonb_build_object('correct', ok, 'correctText', public.qb_correct_text(q), 'reward', pr -> 'last' -> 'reward', 'progress', pr);
end $$;

-- 번개 지명: 뽑힌 학생이 '같이 읽기(do)'나 '정답 열기(open)'를 골라요 (한 번)
create or replace function public.qb_rally_role(p_game text, p_id text, p_role text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_me text := lower(coalesce(auth.jwt() ->> 'email', '')); g qb_games; p qb_players; pr jsonb; v_role text := case when p_role = 'do' then 'do' else 'open' end;
begin
  select * into g from qb_games where id = p_game and status = 'open';
  select * into p from qb_players where game_id = p_game and email = v_me for update;
  if g.id is null or p.email is null or p.kicked or g.mode not like 'arcade-%' then raise exception 'QB_DENIED'; end if;
  pr := public.qb_fresh() || coalesce(p.progress, '{}');
  if g.rally ->> 'id' is distinct from p_id or p_id is null or jsonb_typeof(g.rally -> 'picks') is distinct from 'array'
     or not (g.rally -> 'picks') ? p.user_id::text or pr -> 'role' ->> 'id' = p_id then return jsonb_build_object('late', true); end if;
  pr := public.qb_award(g.mode, pr, v_role, (extract(epoch from clock_timestamp()) * 1000)::bigint) || jsonb_build_object('role', jsonb_build_object('id', p_id, 'role', v_role));
  update qb_players set progress = pr where game_id = p_game and email = v_me;
  return jsonb_build_object('reward', pr -> 'last' -> 'reward', 'progress', pr);
end $$;

do $$
declare f text;
begin
  foreach f in array array['qb_isle_star(int,bigint,bigint,int)', 'qb_isle_near(int,int,int,int)', 'qb_isle_spawn(uuid,int)', 'qb_fresh()', 'qb_award(text,jsonb,text,bigint)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);   -- 안에서만 써요
  end loop;
  foreach f in array array['qb_rally(text,jsonb)', 'qb_isle_walk(text,int[])', 'qb_arcade_help(text,text)', 'qb_rally_answer(text,text,text,jsonb)', 'qb_rally_role(text,text,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

select 'qb rally ok' as result;
