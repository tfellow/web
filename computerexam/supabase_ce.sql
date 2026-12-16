-- MY Computer Exam (컴퓨터활용능력 2급 필기 대비) 표 (2026-12-16, Claude)
-- Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요. 문제는 새로 쓴 것이라 앱 폴더 data/ 에 있어요.

-- 0) 설정 (교사만 바꿔요)
create table if not exists public.ce_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.ce_settings (key, value) values ('open', 'true'), ('allow_external', 'false')
on conflict (key) do nothing;

-- 이용 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때. 닫혀 있으면 교사만
create or replace function public.ce_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or (coalesce((select value <> 'false'::jsonb from public.ce_settings where key = 'open'), true)
          and (lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
               or coalesce((select value = 'true'::jsonb from public.ce_settings where key = 'allow_external'), false)))
$$;
revoke all on function public.ce_can() from public, anon;
grant execute on function public.ce_can() to authenticated;

-- 1) 학습 상태 (학생 1명 = 1행)
create table if not exists public.ce_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists ce_progress_email_idx on public.ce_progress (email);

-- 2) 응시 기록 (1번 = 1행)
create table if not exists public.ce_attempts (
  user_id     uuid not null default auth.uid(),
  id          text not null,        -- 앱이 만든 id → 다시 보내도 한 번만 저장
  email       text not null,
  mode        text not null,        -- exam | practice | unit | review | quick
  paper       text,                 -- 모의고사 m01~m10
  score       int,                  -- 두 과목 평균 (0~100)
  s1          int,                  -- 컴퓨터 일반
  s2          int,                  -- 스프레드시트 일반
  pass        boolean,              -- 과목마다 40점 이상, 평균 60점 이상
  total       int,
  correct     int,
  data        jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists ce_attempts_email_idx on public.ce_attempts (email, created_at desc);

alter table public.ce_settings  enable row level security;
alter table public.ce_progress  enable row level security;
alter table public.ce_attempts  enable row level security;

drop policy if exists ce_set_read on public.ce_settings;
create policy ce_set_read on public.ce_settings for select to authenticated using (true);
drop policy if exists ce_set_write on public.ce_settings;
create policy ce_set_write on public.ce_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ce_prog_read on public.ce_progress;
create policy ce_prog_read on public.ce_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ce_prog_insert on public.ce_progress;
create policy ce_prog_insert on public.ce_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ce_can());
drop policy if exists ce_prog_update on public.ce_progress;
create policy ce_prog_update on public.ce_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ce_can());

drop policy if exists ce_att_read on public.ce_attempts;
create policy ce_att_read on public.ce_attempts for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ce_att_insert on public.ce_attempts;
create policy ce_att_insert on public.ce_attempts for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ce_can());
drop policy if exists ce_att_delete on public.ce_attempts;
create policy ce_att_delete on public.ce_attempts for delete to authenticated using (public.is_admin());

revoke all on public.ce_settings, public.ce_progress, public.ce_attempts from anon;
grant select, insert, update, delete on public.ce_settings to authenticated;
grant select, insert, update on public.ce_progress to authenticated;
grant select, insert, delete on public.ce_attempts to authenticated;
revoke truncate, references, trigger on public.ce_settings, public.ce_progress, public.ce_attempts from authenticated;

-- 3) 내 정보: 이메일·명단(이름·학년·반·번호)·교사 여부·이용 가능 여부
create or replace function public.ce_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')),
    'admin', public.is_admin(),
    'can', public.ce_can(),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.ce_me() from public, anon;
grant execute on function public.ce_me() to authenticated;

select 'ce ok' as result;
