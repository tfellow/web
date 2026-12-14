-- MY Grammar Test (문법 레벨 테스트) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 1) 응시 결과 (시험 1번 = 1행)
create table if not exists public.gt_attempts (
  id            bigserial primary key,
  user_id       uuid not null default auth.uid(),
  email         text not null,
  started_at    timestamptz,
  finished_at   timestamptz not null default now(),
  duration_sec  int,
  grade_pick    text,          -- 학생이 고른 학년 (중1 … 고2·고3): 첫 문제 난이도만 정해요
  floor         int,           -- 0 준비 단계, 1 중1, 2 중2, 3 중3, 4 고등
  label         text,          -- 예: "2층 중2 상"
  theta         real,
  se            real,
  n_right       int,
  n_items       int,
  result        jsonb not null,  -- {rows:[{t,theta,n}], rec:[단원ID]} 결과 화면을 다시 그릴 때 써요
  responses     jsonb not null   -- [{id, c, u, ms}] c: 고른 보기(0 = 정답, -1 = 모르겠어요)
);
create index if not exists gt_attempts_email_idx on public.gt_attempts (email, finished_at desc);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.gt_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.gt_settings (key, value) values
  ('open', 'true'), ('retake_days', '14'), ('allow_external', 'false'), ('unlock', '{}')
on conflict (key) do nothing;

-- 응시 가능: 교사, 학교 계정(@smy.ms.kr), 또는 외부 허용이 켜져 있을 때
create or replace function public.gt_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.gt_settings where key = 'allow_external'), false)
$$;

-- 학생은 재응시 허용 명단 전체가 아니라 자기 허용 시각만 받아요
create or replace function public.gt_my_unlock() returns text
language sql stable security definer set search_path = public as $$
  select s.value ->> lower(coalesce(auth.jwt() ->> 'email', '')) from public.gt_settings s where s.key = 'unlock' and auth.uid() is not null
$$;

-- 재응시 간격·응시 열림을 서버에서도 지켜요 (교사는 예외)
create or replace function public.gt_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare d int; o boolean; last timestamptz; un timestamptz;
begin
  if public.is_admin() then new.finished_at := now(); return new; end if;
  select (value #>> '{}')::boolean into o from public.gt_settings where key = 'open';
  if coalesce(o, true) = false then raise exception 'GT_CLOSED'; end if;
  select (value #>> '{}')::int into d from public.gt_settings where key = 'retake_days';
  select max(finished_at) into last from public.gt_attempts where user_id = new.user_id;
  -- 교사가 이 학생에게 "지금 재응시 허용"을 눌렀다면(마지막 응시 뒤) 간격을 건너뛰어요
  select (value ->> lower(new.email))::timestamptz into un from public.gt_settings where key = 'unlock';
  if un is not null and last is not null and un > last then new.finished_at := now(); return new; end if;
  if last is not null and coalesce(d, 0) > 0 and last > now() - make_interval(days => d) then
    raise exception 'GT_COOLDOWN';
  end if;
  new.finished_at := now();
  return new;
end $$;
drop trigger if exists gt_before_insert on public.gt_attempts;
create trigger gt_before_insert before insert on public.gt_attempts
  for each row execute function public.gt_before_insert();

alter table public.gt_attempts enable row level security;
alter table public.gt_settings enable row level security;

drop policy if exists gt_att_read on public.gt_attempts;
create policy gt_att_read on public.gt_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists gt_att_insert on public.gt_attempts;
create policy gt_att_insert on public.gt_attempts for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.gt_can());
drop policy if exists gt_att_delete on public.gt_attempts;
create policy gt_att_delete on public.gt_attempts for delete to authenticated
  using (public.is_admin());

-- 설정은 로그인한 사람이 읽되, 재응시 허용 명단(unlock)은 관리자만
drop policy if exists gt_set_read on public.gt_settings;
create policy gt_set_read on public.gt_settings for select to authenticated
  using (key <> 'unlock' or public.is_admin());
drop policy if exists gt_set_write on public.gt_settings;
create policy gt_set_write on public.gt_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.gt_attempts, public.gt_settings from anon;
grant select, insert, delete on public.gt_attempts to authenticated;
grant select, insert, update, delete on public.gt_settings to authenticated;
revoke truncate, references, trigger on public.gt_attempts, public.gt_settings from authenticated;
grant usage, select on sequence public.gt_attempts_id_seq to authenticated;
revoke all on function public.gt_my_unlock() from public, anon;
grant execute on function public.gt_my_unlock() to authenticated;
revoke all on function public.gt_can() from public, anon;
grant execute on function public.gt_can() to authenticated;
