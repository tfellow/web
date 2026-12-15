-- MY History Exam (한국사능력검정 대비) 표 (2026-12-15, Claude)
-- Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.
-- 기출문제(글·이미지)는 공개 저장소에 올리지 않고, 로그인한 허용 계정만 읽는 kh_questions 표와 비공개 저장소 kh-exam 에만 둬요.

-- 0) 설정 (교사만 바꿔요)
create table if not exists public.kh_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.kh_settings (key, value) values ('open', 'true'), ('allow_external', 'false')
on conflict (key) do nothing;

-- 이용 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때. 닫혀 있으면 교사만
create or replace function public.kh_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or (coalesce((select value <> 'false'::jsonb from public.kh_settings where key = 'open'), true)
          and (lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
               or coalesce((select value = 'true'::jsonb from public.kh_settings where key = 'allow_external'), false)))
$$;
revoke all on function public.kh_can() from public, anon;
grant execute on function public.kh_can() to authenticated;

-- 1) 시험지(회차)와 문항
create table if not exists public.kh_papers (
  id     text primary key,          -- '81a' (a 심화 / b 기본)
  round  int  not null,
  level  text not null check (level in ('a', 'b')),
  date   date not null,
  ready  boolean not null default false
);
create table if not exists public.kh_questions (
  id     text primary key,          -- '81a-12'
  paper  text not null references public.kh_papers(id) on delete cascade,
  n      int  not null,
  ans    int  not null,             -- 0 = 정답 없음(모두 정답 처리)
  pts    int  not null,
  unit   text,
  era    text,
  kind   text,
  topic  text,
  data   jsonb not null default '{}' -- {stem, clues, why, opts, tip}
);
create index if not exists kh_questions_paper_idx on public.kh_questions (paper, n);
create index if not exists kh_questions_unit_idx  on public.kh_questions (unit);

-- 2) 학습 상태 (학생 1명 = 1행)
create table if not exists public.kh_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists kh_progress_email_idx on public.kh_progress (email);

-- 3) 응시 기록 (1번 = 1행)
create table if not exists public.kh_attempts (
  user_id     uuid not null default auth.uid(),
  id          text not null,        -- 앱이 만든 id → 다시 보내도 한 번만 저장
  email       text not null,
  mode        text not null,        -- exam | practice | unit | review
  paper       text,
  level       text,
  score       int,
  grade       int,                  -- 급수 1~6, 불합격은 null
  total       int,
  correct     int,
  data        jsonb not null default '{}',
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists kh_attempts_email_idx on public.kh_attempts (email, created_at desc);

alter table public.kh_settings  enable row level security;
alter table public.kh_papers    enable row level security;
alter table public.kh_questions enable row level security;
alter table public.kh_progress  enable row level security;
alter table public.kh_attempts  enable row level security;

drop policy if exists kh_set_read on public.kh_settings;
create policy kh_set_read on public.kh_settings for select to authenticated using (true);
drop policy if exists kh_set_write on public.kh_settings;
create policy kh_set_write on public.kh_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists kh_pap_read on public.kh_papers;
create policy kh_pap_read on public.kh_papers for select to authenticated using (public.kh_can());
drop policy if exists kh_pap_write on public.kh_papers;
create policy kh_pap_write on public.kh_papers for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists kh_q_read on public.kh_questions;
create policy kh_q_read on public.kh_questions for select to authenticated using (public.kh_can());
drop policy if exists kh_q_write on public.kh_questions;
create policy kh_q_write on public.kh_questions for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists kh_prog_read on public.kh_progress;
create policy kh_prog_read on public.kh_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists kh_prog_insert on public.kh_progress;
create policy kh_prog_insert on public.kh_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.kh_can());
drop policy if exists kh_prog_update on public.kh_progress;
create policy kh_prog_update on public.kh_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.kh_can());

drop policy if exists kh_att_read on public.kh_attempts;
create policy kh_att_read on public.kh_attempts for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists kh_att_insert on public.kh_attempts;
create policy kh_att_insert on public.kh_attempts for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.kh_can());
drop policy if exists kh_att_delete on public.kh_attempts;
create policy kh_att_delete on public.kh_attempts for delete to authenticated using (public.is_admin());

revoke all on public.kh_settings, public.kh_papers, public.kh_questions, public.kh_progress, public.kh_attempts from anon;
grant select, insert, update, delete on public.kh_settings, public.kh_papers, public.kh_questions to authenticated;
grant select, insert, update on public.kh_progress to authenticated;
grant select, insert, delete on public.kh_attempts to authenticated;
revoke truncate, references, trigger on public.kh_settings, public.kh_papers, public.kh_questions, public.kh_progress, public.kh_attempts from authenticated;

-- 4) 문제 이미지 저장소 (비공개). 파일 이름은 '81a/12.webp'
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kh-exam', 'kh-exam', false, 1048576, array['image/webp'])
on conflict (id) do nothing;
drop policy if exists kh_img_read on storage.objects;
create policy kh_img_read on storage.objects for select to authenticated using (bucket_id = 'kh-exam' and public.kh_can());
drop policy if exists kh_img_insert on storage.objects;
create policy kh_img_insert on storage.objects for insert to authenticated with check (bucket_id = 'kh-exam' and public.is_admin());
drop policy if exists kh_img_update on storage.objects;
create policy kh_img_update on storage.objects for update to authenticated
  using (bucket_id = 'kh-exam' and public.is_admin()) with check (bucket_id = 'kh-exam' and public.is_admin());

-- 5) 내 정보: 이메일·명단(이름·학년·반·번호)·교사 여부·이용 가능 여부
create or replace function public.kh_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')),
    'admin', public.is_admin(),
    'can', public.kh_can(),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.kh_me() from public, anon;
grant execute on function public.kh_me() to authenticated;

select 'kh ok' as result;
