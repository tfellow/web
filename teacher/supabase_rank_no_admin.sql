-- 순위표에서 관리자(선생님) 계정 빼기 (2026-12-10)
-- 관리자 = public.admins + public.mg_admins. 데이터는 지우지 않고, 순위 함수가 관리자 기록을 세지 않게만 바꿔요.
-- 지금 DB에 있는 함수 정의를 그대로 읽어서 조건만 넣어요. 고칠 자리를 못 찾으면 멈춰요(아무것도 안 바뀜).
-- 이미 관리자를 빼는 함수: mg_leaderboard, mg_class_board (MY Grammar). Word Forest 랭킹은 학생 계정만 올라가요.

begin;

create or replace function public.is_admin_email(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where lower(a.email) = lower(coalesce(p_email, '')))
      or exists (select 1 from public.mg_admins m where lower(m.email) = lower(coalesce(p_email, '')))
$$;
revoke all on function public.is_admin_email(text) from public, anon, authenticated;

do $do$
declare
  item record; def text; patched text;
begin
  for item in select * from (values
    -- 독서 여권 · 지식 여권 메달 순위
    ('leaderboard', $p$where\s+p\.show_on_board\s+and\s+p\.role\s*=\s*'school'$p$, $r$where p.show_on_board and p.role = 'school' and not public.is_admin_email(p.email)$r$),
    ('r2_leaderboard', $p$where\s+p\.show_on_board\s+and\s+p\.role\s*=\s*'school'$p$, $r$where p.show_on_board and p.role = 'school' and not public.is_admin_email(p.email)$r$),
    -- 독서 여권 · 지식 여권 명예의 전당 (첫 금메달)
    ('book_hall_of_fame', $p$p\.role\s*=\s*'school'\s+and\s+public\.medal_of$p$, $r$p.role = 'school' and not public.is_admin_email(p.email) and public.medal_of$r$),
    ('r2_book_hall_of_fame', $p$p\.role\s*=\s*'school'\s+and\s+public\.medal_of$p$, $r$p.role = 'school' and not public.is_admin_email(p.email) and public.medal_of$r$),
    ('my_hall_of_fame', $p$p\.role\s*=\s*'school'\s+and\s+public\.medal_of$p$, $r$p.role = 'school' and not public.is_admin_email(p.email) and public.medal_of$r$),
    ('r2_my_hall_of_fame', $p$p\.role\s*=\s*'school'\s+and\s+public\.medal_of$p$, $r$p.role = 'school' and not public.is_admin_email(p.email) and public.medal_of$r$),
    -- MY Brain Up 개인 순위 + 반 순위
    ('bu_board', $p$where\s+\(p_scope\s*<>\s*'acc'$p$, $r$where not public.is_admin_email(p.email) and (p_scope <> 'acc'$r$),
    ('bu_board', $p$from\s+public\.roster\s+where\s+grade\s+is\s+not\s+null\s+and\s+class_no\s+is\s+not\s+null\)$p$, $r$from public.roster where grade is not null and class_no is not null and not public.is_admin_email(email))$r$),
    -- MY Puzzle Lab 반 대항전
    ('pz_class_league', $p$from\s+public\.roster\s+where\s+grade\s+is\s+not\s+null\s+and\s+class_no\s+is\s+not\s+null\)$p$, $r$from public.roster where grade is not null and class_no is not null and not public.is_admin_email(email))$r$),
    -- MY Lesson Escape 단원 등수
    ('esc_rank', $p$from\s+public\.esc_progress\s+p\s+cross\s+join\s+generate_series\(1,\s*3\)\s+d$p$, $r$from public.esc_progress p cross join generate_series(1, 3) d where not public.is_admin_email(p.email)$r$)
  ) v(fn, pat, rep) loop
    select pg_get_functiondef(p.oid) into def from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.proname = item.fn;
    if def is null then raise exception 'NO FUNCTION %', item.fn; end if;
    if position(item.rep in def) > 0 then continue; end if;   -- 이미 고친 자리 (여러 번 실행해도 괜찮아요)
    if regexp_count(def, item.pat) <> 1 then raise exception 'PATTERN % in %: % matches', item.pat, item.fn, regexp_count(def, item.pat); end if;
    patched := regexp_replace(def, item.pat, item.rep);
    execute patched;
  end loop;
end $do$;

commit;

-- 확인: 모두 true 가 보이면 돼요
select p.proname, pg_get_functiondef(p.oid) like '%is_admin_email%' as no_admin
from pg_proc p where p.pronamespace = 'public'::regnamespace
  and p.proname in ('leaderboard','r2_leaderboard','book_hall_of_fame','r2_book_hall_of_fame','my_hall_of_fame','r2_my_hall_of_fame','bu_board','pz_class_league','esc_rank')
order by 1;

-- 추가 (2026-12-10): MY Word Rush 순위표 (wr_get_leaderboard). wordrush/supabase_wr.sql 은 Antigravity 파일이라 여기에만 기록해요.
do $do$
declare def text; pat text := $p$where\s+public\.wr_can_use\(\)$p$; rep text := $r$where public.wr_can_use() and not public.is_admin_email(l.email)$r$;
begin
  select pg_get_functiondef('public.wr_get_leaderboard(text,int)'::regprocedure) into def;
  if position(rep in def) > 0 then return; end if;
  if regexp_count(def, pat) <> 1 then raise exception 'PATTERN: % matches', regexp_count(def, pat); end if;
  execute regexp_replace(def, pat, rep);
end $do$;

-- 추가 (2026-12-10): Word Rush 순위표 이름 가리기. 관리자는 실명 그대로, 학생에게는 '1-1 이*안'(학번 없음). 위 do 블록을 대신하는 최종 정의예요.
create or replace function public.wr_mask_name(p text) returns text
language sql immutable set search_path = public as $$
  with x as (
    select coalesce(substring(coalesce(p, '') from '^\s*(\d+-\d+)\s'), '') pre,
           btrim(regexp_replace(regexp_replace(coalesce(p, ''), '^\s*\d+-\d+\s+', ''), '^\d+\s*', '')) nm)
  select btrim(pre || ' ' || case when char_length(nm) < 2 then '학생'
                                  when char_length(nm) = 2 then left(nm, 1) || '*'
                                  else left(nm, 1) || repeat('*', char_length(nm) - 2) || right(nm, 1) end) from x
$$;

create or replace function public.wr_get_leaderboard(p_game_id text default 'all', p_limit int default 20)
returns table (display_name text, grade int, best_score int, total_plays int, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then t.display_name else public.wr_mask_name(t.display_name) end,
         t.grade, t.best_score, t.total_plays, t.updated_at
  from (
    select l.display_name, l.grade,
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
revoke all on function public.wr_get_leaderboard(text, int) from anon;
grant execute on function public.wr_get_leaderboard(text, int) to authenticated;
