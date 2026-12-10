-- MY Lesson Escape (교과서 방탈출) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.
-- 어휘·듣기·문법·독해 방 문제는 MY Lesson Lab 의 ll_lessons 를 그대로 읽어요.
-- 이용 범위(학교 계정만 / 학교 밖 계정 허용)도 MY Lesson Lab 과 같은 설정(ll_settings, ll_can)을 써요.
-- 교과서 본문·대화와 이해 문제는 공개 저장소에 두지 않고 esc_banks 에만 넣어요(로그인한 학교 이용자만 읽기).

-- 1) 단원별 본문·대화·이해 문제 (학년·단원 1개 = 1행)
--    data = {src:{grade,lesson,unitTitle,readingTitle,chapters,reading:[…],context:[…]}, bank:{story,codes,reading:[Q],context:[Q]}}
create table if not exists public.esc_banks (
  grade       int  not null,
  lesson      int  not null,
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (grade, lesson)
);

-- 2) 학생별 기록 (학생 1명 = 1행)
--    data = {kv: {"best.<g>-<n>-<d>": {stars,sec,miss,hints,at}, …}, log: [{t,kind,g,n,d,…}]}
create table if not exists public.esc_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists esc_progress_email_idx on public.esc_progress (email);

-- 저장 시각은 서버 시계로 기록해요 (ll_touch 는 MY Lesson Lab SQL 에서 이미 만들었어요)
create or replace function public.esc_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists esc_touch on public.esc_progress;
create trigger esc_touch before insert or update on public.esc_progress
  for each row execute function public.esc_touch();
drop trigger if exists esc_touch_banks on public.esc_banks;
create trigger esc_touch_banks before insert or update on public.esc_banks
  for each row execute function public.esc_touch();

alter table public.esc_banks    enable row level security;
alter table public.esc_progress enable row level security;

-- 본문·문제: 이용 가능한 사람만 읽고, 교사만 올리고 고쳐요
drop policy if exists esc_bank_read on public.esc_banks;
create policy esc_bank_read on public.esc_banks for select to authenticated using (public.ll_can());
drop policy if exists esc_bank_write on public.esc_banks;
create policy esc_bank_write on public.esc_banks for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 학생은 자기 기록만, 교사는 전체를 읽어요
drop policy if exists esc_prog_read on public.esc_progress;
create policy esc_prog_read on public.esc_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists esc_prog_insert on public.esc_progress;
create policy esc_prog_insert on public.esc_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ll_can());
drop policy if exists esc_prog_update on public.esc_progress;
create policy esc_prog_update on public.esc_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ll_can());
drop policy if exists esc_prog_delete on public.esc_progress;
create policy esc_prog_delete on public.esc_progress for delete to authenticated
  using (public.is_admin());

revoke all on public.esc_banks, public.esc_progress from anon;
grant select, insert, update, delete on public.esc_banks    to authenticated;
grant select, insert, update, delete on public.esc_progress to authenticated;
