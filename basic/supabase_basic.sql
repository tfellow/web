-- MY Basic Test (기초 레벨 테스트) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- MY Level Test 와 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 1) 응시 결과 (시험 1번 = 1행)
create table if not exists public.bt_attempts (
  id            bigserial primary key,
  user_id       uuid not null default auth.uid(),
  email         text not null,
  started_at    timestamptz,
  finished_at   timestamptz not null default now(),
  duration_sec  int,
  level         text,          -- S0(알파벳 단계) / P1·P2·P3(Pre-A1 하·중·상) / A1L·A1M·A1H(A1 하·중·상) / A2(A2 이상)
  theta         real,
  lexile        int,           -- 음수 = BR (예: -120 = BR120L)
  ar            real,
  strands       jsonb not null default '{}',  -- 영역별 숙달도(%): {"alpha":97,"phonics":90,...}
  flags         text[] not null default '{}',
  result        jsonb not null,  -- 화면에 보이는 결과 전체
  responses     jsonb not null   -- 문항별 응답 (문항 분석·보정용)
);
create index if not exists bt_attempts_email_idx on public.bt_attempts (email, finished_at desc);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.bt_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.bt_settings (key, value) values
  ('open', 'true'), ('retake_days', '30'), ('allow_external', 'false'), ('item_b', '{}'), ('unlock', '{}')
on conflict (key) do nothing;

-- 응시 가능: 교사, 학교 계정(@smy.ms.kr), 또는 외부 허용이 켜져 있을 때
create or replace function public.bt_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.bt_settings where key = 'allow_external'), false)
$$;

-- 재응시 간격·응시 열림을 서버에서도 지켜요 (교사는 예외)
create or replace function public.bt_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare d int; o boolean; last timestamptz; un timestamptz;
begin
  if public.is_admin() then return new; end if;
  select (value #>> '{}')::boolean into o from public.bt_settings where key = 'open';
  if coalesce(o, true) = false then raise exception 'BT_CLOSED'; end if;
  select (value #>> '{}')::int into d from public.bt_settings where key = 'retake_days';
  select max(finished_at) into last from public.bt_attempts where user_id = new.user_id;
  select (value ->> lower(new.email))::timestamptz into un from public.bt_settings where key = 'unlock';
  if un is not null and last is not null and un > last then new.finished_at := now(); return new; end if;
  if last is not null and coalesce(d, 0) > 0 and last > now() - make_interval(days => d) then
    raise exception 'BT_COOLDOWN';
  end if;
  new.finished_at := now();
  return new;
end $$;
drop trigger if exists bt_before_insert on public.bt_attempts;
create trigger bt_before_insert before insert on public.bt_attempts
  for each row execute function public.bt_before_insert();

alter table public.bt_attempts enable row level security;
alter table public.bt_settings enable row level security;

drop policy if exists bt_att_read on public.bt_attempts;
create policy bt_att_read on public.bt_attempts for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists bt_att_insert on public.bt_attempts;
create policy bt_att_insert on public.bt_attempts for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.bt_can());
drop policy if exists bt_att_delete on public.bt_attempts;
create policy bt_att_delete on public.bt_attempts for delete to authenticated
  using (public.is_admin());

drop policy if exists bt_set_read on public.bt_settings;
create policy bt_set_read on public.bt_settings for select to authenticated using (true);
drop policy if exists bt_set_write on public.bt_settings;
create policy bt_set_write on public.bt_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.bt_attempts, public.bt_settings from anon;
grant select, insert, delete on public.bt_attempts to authenticated;
grant select, insert, update, delete on public.bt_settings to authenticated;
grant usage, select on sequence public.bt_attempts_id_seq to authenticated;
