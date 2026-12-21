-- ⚠️ 옛 내용이에요. 지금은 teacher/supabase_names_rule.sql 이 기준이니 다시 실행하지 마세요.
-- ======================================================================
-- 순위표의 가린 실명(김*영)을 공용 닉네임으로 바꾸기 (2026-12-21, 선생님 요청)
--   MY Lesson Escape(esc_rank), MY Word Quest(wq_rank), MY Word Rush(wr_get_leaderboard)
--   학생에게는 닉네임, 관리자에게는 "실명 (닉네임)"이 보여요. 점수·순위 계산은 그대로예요. 여러 번 실행해도 안전해요.
--   esc_rank·wq_rank 는 각 앱의 SQL 파일과 같은 내용이에요.
-- ======================================================================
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
        'rank', rk, 'class_no', class_no, 'score', score, 'd', d, 'me', email = v_me,
        'name', case when v_admin then coalesce(name, email) || coalesce(' (' || (select p.nickname from public.profiles p where lower(p.email) = t.email limit 1) || ')', '')
                     else coalesce((select p.nickname from public.profiles p where lower(p.email) = t.email limit 1), '학생') end,
        'email', case when v_admin then email end,
        'acc', case when v_admin then acc end, 'fast', case when v_admin then fast end, 'sec', case when v_admin then sec end)
        order by rk, sec)
      from (select * from r order by rk, sec limit case when v_admin then 500 else 10 end) t), '[]'::jsonb)) into res;
  return res;
end $$;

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
      'score', score, 'daily', daily, 'grade', grade, 'class_no', class_no, 'me', email = v_me,
      'email', case when v_admin then email end,
      'name', case when v_admin then coalesce(name, email) || coalesce(' (' || (select p.nickname from public.profiles p where lower(p.email) = t.email limit 1) || ')', '')
                     else coalesce((select p.nickname from public.profiles p where lower(p.email) = t.email limit 1), '학생') end) order by score desc), '[]'::jsonb)
    into res
  from (select * from r order by score desc limit case when v_admin then 1000 else 50 end) t;
  return res;
end $$;

create or replace function public.wr_get_leaderboard(p_game_id text default 'all', p_limit int default 20)
returns table (display_name text, grade int, best_score int, total_plays int, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then t.display_name || coalesce(' (' || t.nick || ')', '')
              when t.nick is null then public.wr_mask_name(t.display_name)
              else btrim(coalesce(substring(t.display_name from '^\s*(\d+-\d+)\s'), '') || ' ' || t.nick) end,
         t.grade, t.best_score, t.total_plays, t.updated_at
  from (
    select l.display_name, l.grade,
      (select p.nickname from public.profiles p where lower(p.email) = lower(l.email) limit 1) as nick,
      case when p_game_id = 'all' then sum(l.best_score)::int else max(l.best_score)::int end as best_score,
      sum(l.total_plays)::int as total_plays, max(l.updated_at) as updated_at
    from public.wr_leaderboard l
    where public.wr_can_use() and not public.is_admin_email(l.email)
      and (p_game_id = 'all' or l.game_id = p_game_id)
    group by l.email, l.display_name, l.grade
    order by best_score desc, total_plays desc
    limit least(greatest(p_limit, 1), 50)) t
  order by t.best_score desc, t.total_plays desc;
$$;

-- 권한은 전과 같아요
revoke all on function public.esc_rank(int, int), public.wq_rank(text) from public, anon;
grant execute on function public.esc_rank(int, int), public.wq_rank(text) to authenticated;
revoke all on function public.wr_get_leaderboard(text, int) from anon;
grant execute on function public.wr_get_leaderboard(text, int) to authenticated;
