-- ======================================================================
-- 이름 규칙 (2026-12-21, 선생님 결정)
--   학생들끼리는 닉네임만, 교사는 닉네임 · 이름 · 학번을 모두 봐요. 학년·반도 학생 순위표에서는 빼요.
--   서버가 학생에게 다른 학생의 실명·번호·이메일을 아예 보내지 않아요. 점수·순위 계산은 그대로예요.
--   새 앱의 순위표는 이름 자리에 public.who_label(이메일) 을 쓰면 돼요 (security definer 함수 안에서).
--   아래 함수들은 각 앱의 SQL 파일과 같은 내용이에요. 여러 번 실행해도 안전하고 지우는 기록은 없어요.
--   Word Rush 는 앱 SQL(wordrush/supabase_wr.sql)이 옛 내용이라 이 파일이 기준이에요.
-- ======================================================================
create or replace function public.nick_of(p_email text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select nickname from public.profiles where lower(email) = lower(p_email) limit 1), '학생');
$$;
create or replace function public.who_label(p_email text) returns text
language sql stable security definer set search_path = public as $$
  select case when not public.is_admin() then public.nick_of(p_email)
    else concat_ws(' · ', public.nick_of(p_email), coalesce(nullif(r.name, ''), split_part(p_email, '@', 1)),
                   (r.grade * 10000 + r.class_no * 100 + r.student_no)::text) end
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster where lower(email) = lower(p_email) limit 1) r on true;
$$;
revoke all on function public.nick_of(text), public.who_label(text) from public, anon, authenticated;

-- 단어숲 랭킹: 표(ds_board)에는 실명·번호가 있어서 본인과 교사만 읽고, 순위는 함수로만 받아요
create or replace function public.ds_rank(p_grade int, p_class int default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not cz_school() then raise exception 'NOT_ALLOWED'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', who_label(b.id), 'me', b.id = cz_me(),
      'xp', b.data -> 'xp', 'weekXp', b.data -> 'weekXp', 'weekKey', b.data -> 'weekKey', 'streak', b.data -> 'streak',
      'lastDay', b.data -> 'lastDay', 'learned', b.data -> 'learned', 'mastered', b.data -> 'mastered', 'badges', b.data -> 'badges') order by md5(b.id))
    from ds_board b where b.data ->> 'grade' = p_grade::text and (p_class is null or b.data ->> 'classNo' = p_class::text)), '[]');
end $$;
revoke all on function public.ds_rank(int, int) from public, anon;
grant execute on function public.ds_rank(int, int) to authenticated;
drop policy if exists ds_board_read on public.ds_board;
create policy ds_board_read on public.ds_board for select to authenticated
  using (public.cz_school() and (id = public.cz_me() or public.is_admin()));

-- Cloze 순위표: 표(cz_board)에는 이메일이 있어서 본인과 교사만 읽고, 순위는 함수로만 받아요
create or replace function public.cz_rank(p_test text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not cz_school() then raise exception 'NOT_ALLOWED'; end if;
  return coalesce((select jsonb_agg((b.data - 'uid' - 'ownerUid' - 'email' - 'realName' - 'studentNo')
      || jsonb_build_object('uid', case when b.uid = cz_me() then b.uid else 's' || b.k end, 'nickname', who_label(b.uid), 'me', b.uid = cz_me()))
    from (select x.data, x.uid, dense_rank() over (order by md5(x.uid)) k from cz_board x where x.test_id = p_test) b), '[]');
end $$;
revoke all on function public.cz_rank(text) from public, anon;
grant execute on function public.cz_rank(text) to authenticated;
drop policy if exists cz_board_read on public.cz_board;
create policy cz_board_read on public.cz_board for select to authenticated
  using (public.cz_school() and (uid = public.cz_me() or owner = public.cz_me() or public.is_admin()));

-- MY Word Rush
create or replace function public.wr_get_leaderboard(p_game_id text default 'all', p_limit int default 20)
returns table (display_name text, grade int, best_score int, total_plays int, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select public.who_label(t.email), case when public.is_admin() then t.grade end, t.best_score, t.total_plays, t.updated_at
  from (
    select l.email, max(l.grade) as grade,
      case when p_game_id = 'all' then sum(l.best_score)::int else max(l.best_score)::int end as best_score,
      sum(l.total_plays)::int as total_plays, max(l.updated_at) as updated_at
    from public.wr_leaderboard l
    where public.wr_can_use() and not public.is_admin_email(l.email)
      and (p_game_id = 'all' or l.game_id = p_game_id)
    group by l.email
    order by best_score desc, total_plays desc
    limit least(greatest(p_limit, 1), 50)) t
  order by t.best_score desc, t.total_plays desc;
$$;

alter table public.qb_players add column if not exists nickname text;

-- MY Lesson Escape
create or replace function public.esc_rank(p_g int, p_n int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_admin boolean := public.is_admin();
  res jsonb;
begin
  if auth.uid() is null then raise exception 'ESC_DENIED'; end if;
  with b as (
    select lower(p.email) email, d, p.data -> 'kv' -> ('best.' || p_g || '-' || p_n || '-' || d) v
    from public.esc_progress p cross join generate_series(1, 3) d where not public.is_admin_email(p.email)  -- 관리자 제외 (2026-12-10, teacher/supabase_rank_no_admin.sql)
  ), s as (
    select distinct on (email) email, d, (v ->> 'score')::int score, (v ->> 'acc')::int acc,
           coalesce((v ->> 'fast')::int, 0) fast, coalesce((v ->> 'sec')::int, 0) sec
    from b where v ? 'score'
    order by email, (v ->> 'score')::int desc, coalesce((v ->> 'sec')::int, 0)
  ), r as (
    select s.*, rank() over (order by s.score desc, s.sec) rk, ro.name, ro.class_no
    from s left join lateral (select name, class_no from public.roster x where lower(x.email) = s.email limit 1) ro on true
  )
  select jsonb_build_object(
    'n', (select count(*) from r),
    'me', (select jsonb_build_object('rank', rk, 'score', score, 'd', d) from r where email = v_me),
    'top', coalesce((select jsonb_agg(jsonb_build_object(
        'rank', rk, 'class_no', case when v_admin then class_no end, 'score', score, 'd', d, 'me', email = v_me,
        'name', public.who_label(t.email),
        'email', case when v_admin then email end,
        'acc', case when v_admin then acc end, 'fast', case when v_admin then fast end, 'sec', case when v_admin then sec end)
        order by rk, sec)
      from (select * from r order by rk, sec limit case when v_admin then 500 else 10 end) t), '[]'::jsonb)) into res;
  return res;
end $$;

-- MY Word Quest
create or replace function public.wq_rank(p_scope text default 'class') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_me text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_admin boolean := public.is_admin();
  v_today date := (now() at time zone 'Asia/Seoul')::date;
  v_grade int; v_class int; res jsonb;
begin
  if auth.uid() is null or not public.wq_can() then raise exception 'WQ_DENIED'; end if;
  select grade, class_no into v_grade, v_class from public.roster where lower(email) = v_me limit 1;
  with s as (
    select lower(email) email, sum(score)::int score,
           max(score) filter (where mode = 'daily' and day = v_today) daily
    from public.wq_sessions
    where day > v_today - 7 and not public.is_admin_email(email)
    group by lower(email)
  ), r as (
    select s.*, ro.name, ro.grade, ro.class_no
    from s left join lateral (select name, grade, class_no from public.roster x where lower(x.email) = s.email limit 1) ro on true
    where p_scope = 'all' or v_grade is null and v_admin
       or (p_scope = 'grade' and ro.grade = v_grade)
       or (p_scope = 'class' and ro.grade = v_grade and ro.class_no = v_class)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'score', score, 'daily', daily, 'grade', case when v_admin then grade end, 'class_no', case when v_admin then class_no end, 'me', email = v_me,
      'email', case when v_admin then email end,
      'name', public.who_label(t.email)) order by score desc), '[]'::jsonb)
    into res
  from (select * from r order by score desc limit case when v_admin then 1000 else 50 end) t;
  return res;
end $$;

-- MY Grammar
create or replace function public.mg_leaderboard(p_period text default 'week', p_grade int default null)
returns table (nickname text, grade int, class_no int, xp bigint, level int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with s as (
    select p.id, p.email, p.nickname, p.grade, p.class_no, p.xp as total,
           coalesce((select sum(a.xp) from public.mg_attempts a where a.user_id = p.id
             and a.created_at >= case p_period
               when 'week'  then date_trunc('week', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'
               when 'month' then date_trunc('month', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'
               else '-infinity'::timestamptz end), 0) as px
      from public.mg_players p
     where p.nickname is not null and p.is_school and (p_grade is null or p.grade = p_grade)
       and not exists (select 1 from public.mg_admins m where m.email = p.email)
  )
  -- 학생에게는 닉네임만, 교사에게는 닉네임 · 이름 · 학번 (teacher/supabase_names_rule.sql)
  select public.who_label(email), case when public.is_admin() then grade end, case when public.is_admin() then class_no end, case when p_period = 'all' then total::bigint else px::bigint end, public.mg_level(total), id = auth.uid()
    from s
   where public.mg_is_allowed() and (case when p_period = 'all' then total else px end) > 0
   order by 4 desc, s.nickname
   limit 50
$$;

-- MY Brain Up
create or replace function public.bu_board(p_scope text default 'week') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d date := public.bu_today(); ws date := date_trunc('week', public.bu_today())::date; adm boolean := public.is_admin(); res jsonb;
begin
  if auth.uid() is null or not public.bu_can() then raise exception 'BU_DENIED'; end if;
  if p_scope = 'class' then
    with r as (select lower(email) email, grade, class_no from public.roster where grade is not null and class_no is not null and not public.is_admin_email(email)),
         sz as (select grade, class_no, count(*) n from r group by 1, 2),
         w as (select lower(b.email) email, sum(b.pts) pts, sum(b.n) n, sum(b.ok) ok from public.bu_daily b where b.day >= ws group by 1),
         c as (select r.grade, r.class_no, coalesce(sum(w.pts), 0) pts, coalesce(sum(w.n), 0) n, coalesce(sum(w.ok), 0) ok,
                      count(w.email) players from r left join w on w.email = r.email group by 1, 2)
    select coalesce(jsonb_agg(to_jsonb(z) order by z.rank), '[]'::jsonb) into res from (
      select rank() over (order by round(c.pts::numeric / sz.n, 1) desc) as rank, c.grade, c.class_no, sz.n as size, c.players, c.pts, c.n, c.ok,
             round(c.pts::numeric / sz.n, 1) as avg_pts
      from c join sz using (grade, class_no)) z;
    return res;
  end if;

  with b as (
    select user_id, sum(pts) pts, sum(n) n, sum(ok) ok from public.bu_daily
    where (p_scope = 'all' or p_scope = 'acc' or day >= ws) group by user_id),
  f as (
    select b.*, p.nickname, p.email, p.tiers, p.hide_rank, r.grade, r.class_no, r.student_no, r.name,
           case when b.n > 0 then round(100.0 * b.ok / b.n, 1) else 0 end acc
    from b join public.bu_profile p using (user_id)
    left join public.roster r on lower(r.email) = lower(p.email)
    where not public.is_admin_email(p.email) and (p_scope <> 'acc' or b.n >= 20)
      and (not p.hide_rank or p.user_id = auth.uid() or adm)),
  rk as (
    select f.*, case when p_scope = 'acc' then rank() over (order by f.acc desc, f.n desc)
                     else rank() over (order by f.pts desc, f.ok desc) end as rank from f)
  select coalesce(jsonb_agg(jsonb_build_object(
      'rank', rank, 'nickname', nickname, 'grade', case when adm then grade end, 'class_no', case when adm then class_no end, 'no', case when adm then student_no end, 'pts', pts, 'n', n, 'ok', ok, 'acc', acc,
      'queen', (select coalesce(min(coalesce((tiers ->> c)::int, 0)), 0) from unnest(array['kor','eng','math','soc','sci','art','eco','it']) c),
      'tiers', (select coalesce(sum(coalesce((tiers ->> c)::int, 0)), 0) from unnest(array['kor','eng','math','soc','sci','art','eco','it']) c),
      'me', user_id = auth.uid(), 'hidden', hide_rank,
      'name', case when adm then name end, 'email', case when adm then email end) order by rank), '[]'::jsonb) into res
  from rk where rank <= case when adm then 100000 else 50 end or user_id = auth.uid();
  return res;
end $$;

-- 단어숲 어휘 챌린지
create or replace function public.ds_ch_result(p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me text := cz_me(); c ds_challenges; e ds_ch_entries;
begin
  if not cz_school() then raise exception 'NOT_ALLOWED'; end if;
  select * into c from ds_challenges where id = p_id and status = 'open';
  if not found then raise exception 'NOT_FOUND'; end if;
  if clock_timestamp() <= c.end_at + interval '3 seconds' then raise exception 'NOT_YET'; end if;
  perform ds_ch_finalize(p_id);
  select * into e from ds_ch_entries where challenge_id = p_id and email = v_me;
  if not found and not exists (select 1 from ds_users u where u.id = v_me and nullif(u.data ->> 'grade', '')::int = c.grade
      and (cardinality(c.classes) = 0 or nullif(u.data ->> 'classNo', '')::int = any (c.classes))) then
    raise exception 'NOT_TARGET';
  end if;
  return jsonb_build_object('title', c.title, 'n', jsonb_array_length(c.questions),
    'count', (select count(*) from ds_ch_entries x where x.challenge_id = p_id),
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', r.rk, 'name', who_label(r.email), 'score', r.score, 'total', r.total,
              'elapsed_ms', r.elapsed_ms, 'me', r.email = v_me) order by r.rk, r.elapsed_ms, md5(r.entry_id::text)) from ds_ch_ranked(p_id) r where r.rk <= 10), '[]'),
    'me', (select jsonb_build_object('rank', r.rk, 'score', r.score, 'total', r.total, 'elapsed_ms', r.elapsed_ms, 'submitted_at', r.submitted_at, 'auto', r.auto)
             from ds_ch_ranked(p_id) r where r.email = v_me),
    'review', case when e.id is null then '[]'::jsonb else (
        select coalesce(jsonb_agg(jsonb_build_object('id', q -> 'id', 't', q -> 't', 'p', q -> 'p', 'a', q -> 'a', 'w', q -> 'w',
          'mine', coalesce(e.answers ->> (q ->> 'id'), ''), 'ok', ds_ch_ok(q, e.answers ->> (q ->> 'id'))) order by md5(e.id::text || (q ->> 'id'))), '[]')
        from jsonb_array_elements(c.questions) q) end);
end $$;

-- 단어숲 어휘 챌린지 (교사)
create or replace function public.ds_ch_admin_result(p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'NOT_ALLOWED'; end if;
  perform ds_ch_finalize(p_id);
  return jsonb_build_object('now', clock_timestamp(),
    'rows', coalesce((select jsonb_agg(to_jsonb(r) || jsonb_build_object('nickname', nick_of(r.email), 'started_at', e.started_at, 'answers', e.answers) order by r.rk, r.class_no, r.number)
              from ds_ch_ranked(p_id) r join ds_ch_entries e on e.id = r.entry_id), '[]'),
    'doing', coalesce((select jsonb_agg(jsonb_build_object('entry_id', e.id, 'email', e.email, 'name', e.name, 'nickname', nick_of(e.email), 'grade', e.grade, 'class_no', e.class_no, 'number', e.number,
              'started_at', e.started_at, 'done', (select count(*) from jsonb_each_text(e.answers) a where a.value <> '')) order by e.class_no, e.number)
              from ds_ch_entries e where e.challenge_id = p_id and e.submitted_at is null), '[]'),
    'items', coalesce((select jsonb_object_agg(q ->> 'id', (select count(*) from ds_ch_entries e where e.challenge_id = p_id and e.submitted_at is not null and ds_ch_ok(q, e.answers ->> (q ->> 'id'))))
              from ds_challenges c, jsonb_array_elements(c.questions) q where c.id = p_id), '{}'));
end $$;

-- MY Quiz Battle: 반 친구들이 함께 보는 화면에 닉네임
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

-- MY Quiz Battle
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

-- MY Quiz Battle: 팀 나누기에서 학생을 이메일 대신 계정 번호(uid)로 알아봐요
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
