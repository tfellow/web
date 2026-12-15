-- MY Korean Vocab Test · 말숲 (한국어 어휘 레벨 테스트) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 1) 응시 결과 (검사 1번 = 1행)
create table if not exists public.kv_attempts (
  id            bigserial primary key,
  user_id       uuid not null default auth.uid(),
  email         text not null,
  finished_at   timestamptz not null default now(),
  duration_sec  int,              -- 문제를 보고 있던 시간의 합
  level         int not null check (level between 1 and 20),
  lo            int not null check (lo between 1 and 20),   -- 예상 범위
  hi            int not null check (hi between 1 and 20),
  n_right       int not null check (n_right between 0 and 30),
  n_items       int not null check (n_items = 30),
  bank_ver      int not null default 1,   -- 문항·채점 버전 (engine.js의 BANK_VER)
  areas         jsonb not null,   -- 영역별 정답 수 [일상, 교과 학습, 한자어, 추상 개념어, 학술]
  answers       jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) = 30)
                                  -- [{id, pick, ms}] pick: 고른 보기(0 = 정답), ms: 걸린 시간
);
create index if not exists kv_attempts_email_idx on public.kv_attempts (email, finished_at desc);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.kv_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.kv_settings (key, value) values
  ('open', 'true'), ('retake_days', '14'), ('allow_external', 'false'), ('unlock', '{}')
on conflict (key) do nothing;

-- 응시 가능: 교사, 학교 계정(@smy.ms.kr), 또는 외부 허용이 켜져 있을 때
create or replace function public.kv_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.kv_settings where key = 'allow_external'), false)
$$;

-- 학생은 재응시 허용 명단 전체가 아니라 자기 허용 시각만 받아요
create or replace function public.kv_my_unlock() returns text
language sql stable security definer set search_path = public as $$
  select s.value ->> lower(coalesce(auth.jwt() ->> 'email', '')) from public.kv_settings s where s.key = 'unlock' and auth.uid() is not null
$$;

-- 재응시 간격·응시 열림을 서버에서도 지켜요 (교사는 예외)
create or replace function public.kv_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare d int; o boolean; last timestamptz; un timestamptz;
begin
  new.finished_at := now();
  if public.is_admin() then return new; end if;
  perform pg_advisory_xact_lock(hashtext('kv:' || new.user_id::text));   -- 두 창에서 동시에 내도 1번만
  select (value #>> '{}')::boolean into o from public.kv_settings where key = 'open';
  if coalesce(o, true) = false then raise exception 'KV_CLOSED'; end if;
  select (value #>> '{}')::int into d from public.kv_settings where key = 'retake_days';
  select max(finished_at) into last from public.kv_attempts where user_id = new.user_id;
  -- 교사가 이 학생에게 "지금 재응시 허용"을 눌렀다면(마지막 응시 뒤) 간격을 건너뛰어요
  select (value ->> lower(new.email))::timestamptz into un from public.kv_settings where key = 'unlock';
  if un is not null and last is not null and un > last then return new; end if;
  if last is not null and coalesce(d, 0) > 0 and last > now() - make_interval(days => d) then
    raise exception 'KV_COOLDOWN';
  end if;
  return new;
end $$;
drop trigger if exists kv_before_insert on public.kv_attempts;
create trigger kv_before_insert before insert on public.kv_attempts
  for each row execute function public.kv_before_insert();

alter table public.kv_attempts enable row level security;
alter table public.kv_settings enable row level security;

drop policy if exists kv_att_read on public.kv_attempts;
create policy kv_att_read on public.kv_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists kv_att_insert on public.kv_attempts;
create policy kv_att_insert on public.kv_attempts for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.kv_can());
drop policy if exists kv_att_delete on public.kv_attempts;
create policy kv_att_delete on public.kv_attempts for delete to authenticated
  using (public.is_admin());

-- 설정은 로그인한 사람이 읽되, 재응시 허용 명단(unlock)은 관리자만
drop policy if exists kv_set_read on public.kv_settings;
create policy kv_set_read on public.kv_settings for select to authenticated
  using (key <> 'unlock' or public.is_admin());
drop policy if exists kv_set_write on public.kv_settings;
create policy kv_set_write on public.kv_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.kv_attempts, public.kv_settings from anon;
grant select, insert, delete on public.kv_attempts to authenticated;
grant select, insert, update, delete on public.kv_settings to authenticated;
revoke truncate, references, trigger on public.kv_attempts, public.kv_settings from authenticated;
revoke update on public.kv_attempts from authenticated;
revoke all on sequence public.kv_attempts_id_seq from anon;
grant usage, select on sequence public.kv_attempts_id_seq to authenticated;
revoke all on function public.kv_my_unlock() from public, anon;
grant execute on function public.kv_my_unlock() to authenticated;
revoke all on function public.kv_can() from public, anon;
grant execute on function public.kv_can() to authenticated;
revoke all on function public.kv_before_insert() from public, anon, authenticated;
