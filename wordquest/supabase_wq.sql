-- MY Word Quest (단어 퀘스트) 표 (2026-12-13, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, is_admin_email, roster)을 써요.

-- 0) 설정: 학교 밖 계정 허용(기본 꺼짐), 오늘의 단어 직접 지정 등
create table if not exists public.wq_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.wq_settings (key, value) values ('allow_external', 'false') on conflict (key) do nothing;

create or replace function public.wq_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.wq_settings where key = 'allow_external'), false)
$$;

-- 1) 교사가 올린 단어장 (단어장 1개 = 1행). 기본 674단어는 앱 파일(data/words.json)에 있어요.
--    data = {title, grade, rows:[{l,n,w,p,k,e,x,xk,lv,ans}], on:true}
create table if not exists public.wq_books (
  id          text primary key,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

-- 2) 학생별 학습 상태 (학생 1명 = 1행)
--    data = {words:{id:{box,seen,c,w,h,last}}, stars:{stageId:0-3}, xp, streak:{n,last,shield}, badges:[], daily:{date:true}}
create table if not exists public.wq_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists wq_progress_email_idx on public.wq_progress (email);

-- 3) 한 판 결과 (한 판 = 1행). items = 문제별 짧은 기록 [{w:단어id,g:게임0-11,ok,h:힌트,s:초,p:점수,b:원형오류,f:형태고르기,at}]
create table if not exists public.wq_sessions (
  user_id     uuid not null default auth.uid(),
  id          text not null,                         -- 앱이 만든 id → 같은 결과를 다시 보내도 한 번만 저장
  email       text not null,
  day         date not null default (now() at time zone 'Asia/Seoul')::date,
  mode        text not null,                         -- quick | stage | focus | challenge | survival | boss | daily | quiz | review | partial
  stage       text,
  n           int  not null default 0,
  correct     int  not null default 0,
  hints       int  not null default 0,
  score       int  not null default 0,
  sec         int  not null default 0,
  stars       int  not null default 0,
  items       jsonb not null default '[]',
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists wq_sessions_email_day_idx on public.wq_sessions (email, day);
create index if not exists wq_sessions_day_idx on public.wq_sessions (day);
-- 오늘의 도전·오늘의 문제는 하루 한 번만 점수로 남아요
create unique index if not exists wq_sessions_daily_once on public.wq_sessions (user_id, day, mode) where mode in ('daily', 'quiz');

create or replace function public.wq_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists wq_touch on public.wq_progress;
create trigger wq_touch before insert or update on public.wq_progress for each row execute function public.wq_touch();
drop trigger if exists wq_touch_books on public.wq_books;
create trigger wq_touch_books before insert or update on public.wq_books for each row execute function public.wq_touch();

alter table public.wq_settings enable row level security;
alter table public.wq_books    enable row level security;
alter table public.wq_progress enable row level security;
alter table public.wq_sessions enable row level security;

drop policy if exists wq_set_read on public.wq_settings;
create policy wq_set_read on public.wq_settings for select to authenticated using (true);
drop policy if exists wq_set_write on public.wq_settings;
create policy wq_set_write on public.wq_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists wq_book_read on public.wq_books;
create policy wq_book_read on public.wq_books for select to authenticated using (public.wq_can());
drop policy if exists wq_book_write on public.wq_books;
create policy wq_book_write on public.wq_books for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists wq_prog_read on public.wq_progress;
create policy wq_prog_read on public.wq_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wq_prog_insert on public.wq_progress;
create policy wq_prog_insert on public.wq_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.wq_can());
drop policy if exists wq_prog_update on public.wq_progress;
create policy wq_prog_update on public.wq_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.wq_can());
drop policy if exists wq_prog_delete on public.wq_progress;
create policy wq_prog_delete on public.wq_progress for delete to authenticated using (public.is_admin());

drop policy if exists wq_ses_read on public.wq_sessions;
create policy wq_ses_read on public.wq_sessions for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wq_ses_insert on public.wq_sessions;
create policy wq_ses_insert on public.wq_sessions for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.wq_can());
drop policy if exists wq_ses_delete on public.wq_sessions;
create policy wq_ses_delete on public.wq_sessions for delete to authenticated using (public.is_admin());

revoke all on public.wq_settings, public.wq_books, public.wq_progress, public.wq_sessions from anon;
grant select, insert, update, delete on public.wq_settings, public.wq_books, public.wq_progress to authenticated;
grant select, insert, update, delete on public.wq_sessions to authenticated;
grant execute on function public.wq_can() to authenticated;
-- 이 프로젝트는 새 표에 TRUNCATE·REFERENCES·TRIGGER 권한도 붙여서 빼 둬요
revoke truncate, references, trigger on public.wq_settings, public.wq_books, public.wq_progress, public.wq_sessions from authenticated;

-- 4) 내 정보: 이메일·명단(이름·학년·반·번호)·교사 여부·이용 가능 여부
create or replace function public.wq_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')),
    'admin', public.is_admin(),
    'can', public.wq_can(),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.wq_me() from public, anon;
grant execute on function public.wq_me() to authenticated;

-- 5) 교사 통계에서 뺄 관리자 이메일 (교사만 실행)
create or replace function public.wq_admin_emails() returns text[]
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then return array[]::text[]; end if;
  return array(select lower(email) from public.admins union select lower(email) from public.mg_admins);
end $$;
revoke all on function public.wq_admin_emails() from public, anon;
grant execute on function public.wq_admin_emails() to authenticated;

-- 6) 순위: 최근 7일(오늘 포함) 점수 합 + 오늘의 도전 점수. 관리자 계정은 빼요.
--    scope: 'class' 내 반 | 'grade' 내 학년 | 'all'. 학생에게는 다른 학생 이름 일부를 가려요.
drop function if exists public.wq_rank(text);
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
      'name', case when v_admin or email = v_me then coalesce(name, email)
                   when name is null or length(name) < 2 then '학생'
                   when length(name) = 2 then left(name, 1) || '*'
                   else left(name, 1) || repeat('*', length(name) - 2) || right(name, 1) end) order by score desc), '[]'::jsonb)
    into res
  from (select * from r order by score desc limit case when v_admin then 1000 else 50 end) t;
  return res;
end $$;
revoke all on function public.wq_rank(text) from public, anon;
grant execute on function public.wq_rank(text) to authenticated;

select 'wq ok' as result;
