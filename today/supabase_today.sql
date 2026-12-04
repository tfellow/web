-- MY Today (오늘의 영어) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 앱과 같은 프로젝트, 같은 로그인(is_admin)을 써요. 이 앱의 표와 함수는 모두 이름이 td_ 로 시작해요.
--
-- 저장하는 것
--   td_quiz     : 학생 1명 × 날짜 1행 (오늘의 퀴즈 3문항 결과). 한국 시간으로 "오늘" 퀴즈만 저장돼요.
--   td_events   : 선생님이 넣는 학교 일정 (공개한 것만 학교 계정 학생에게 보여요)
--   td_settings : 학교 밖 계정 허용 (기본: 끔)
-- 오늘의 명언·역사 같은 내용은 표가 아니라 today/data/*.json 파일이에요.

-- ======================================================================
-- 1) 표
-- ======================================================================
create table if not exists public.td_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.td_settings (key, value) values ('allow_external', 'false')
on conflict (key) do nothing;

create table if not exists public.td_quiz (
  id         bigserial primary key,
  user_id    uuid not null default auth.uid(),
  email      text not null,
  day        date not null,                                    -- 퀴즈 날짜 (한국 시간 오늘)
  n          int not null default 3 check (n between 1 and 10),
  ok         int not null default 0 check (ok between 0 and 10),
  answers    jsonb not null default '[]' check (jsonb_typeof(answers) = 'array' and length(answers::text) < 4000),
  created_at timestamptz not null default now(),
  unique (user_id, day)
);
create index if not exists td_quiz_day_idx on public.td_quiz (day);
create index if not exists td_quiz_time_idx on public.td_quiz (created_at);

create table if not exists public.td_events (
  id         bigserial primary key,
  day        date not null,
  title_en   text not null check (length(title_en) <= 120),
  title_ko   text not null default '' check (length(title_ko) <= 120),
  note       text not null default '' check (length(note) <= 300),
  target     text not null default 'all' check (target in ('all','1','2','3')),  -- 전체 / 학년
  published  boolean not null default true,
  created_by text default lower(auth.jwt() ->> 'email'),
  updated_at timestamptz not null default now()
);
create index if not exists td_events_day_idx on public.td_events (day);

-- ======================================================================
-- 2) 함수
-- ======================================================================
create or replace function public.td_can() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    public.is_admin()
    or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
    or coalesce((select value = 'true'::jsonb from public.td_settings where key = 'allow_external'), false))
$$;

-- 퀴즈는 한국 시간 "오늘" 날짜만, 저장 시각은 서버 시계로
create or replace function public.td_quiz_guard() returns trigger
language plpgsql as $$
begin
  new.created_at := now();
  if new.day <> (now() at time zone 'Asia/Seoul')::date then
    raise exception 'TD_NOT_TODAY';
  end if;
  if new.ok > new.n then raise exception 'TD_BAD_SCORE'; end if;
  return new;
end $$;
drop trigger if exists td_quiz_guard on public.td_quiz;
create trigger td_quiz_guard before insert on public.td_quiz
  for each row execute function public.td_quiz_guard();

create or replace function public.td_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists td_touch on public.td_events;
create trigger td_touch before insert or update on public.td_events
  for each row execute function public.td_touch();

-- ======================================================================
-- 3) 읽기·쓰기 권한 (RLS)
-- ======================================================================
alter table public.td_quiz     enable row level security;
alter table public.td_events   enable row level security;
alter table public.td_settings enable row level security;

-- 퀴즈 기록: 학생은 자기 것만 읽고 하루 한 번 넣어요(고치기 없음). 교사는 전체를 읽고 지울 수 있어요.
drop policy if exists td_quiz_read on public.td_quiz;
create policy td_quiz_read on public.td_quiz for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists td_quiz_insert on public.td_quiz;
create policy td_quiz_insert on public.td_quiz for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.td_can());
drop policy if exists td_quiz_delete on public.td_quiz;
create policy td_quiz_delete on public.td_quiz for delete to authenticated
  using (public.is_admin());

-- 학교 일정: 공개한 것은 학교 계정 학생이 읽고, 쓰기는 교사만
drop policy if exists td_events_read on public.td_events;
create policy td_events_read on public.td_events for select to authenticated
  using ((published and public.td_can()) or public.is_admin());
drop policy if exists td_events_write on public.td_events;
create policy td_events_write on public.td_events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 설정: 로그인한 사람은 읽고, 교사만 바꿔요
drop policy if exists td_set_read on public.td_settings;
create policy td_set_read on public.td_settings for select to authenticated using (true);
drop policy if exists td_set_write on public.td_settings;
create policy td_set_write on public.td_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 이 프로젝트는 새 표에 기본 권한을 주지 않아요. 아래 줄이 없으면 앱이 "준비 중"에서 멈춰요.
revoke all on public.td_quiz, public.td_events, public.td_settings from anon;
grant select, insert, delete         on public.td_quiz     to authenticated;
grant select, insert, update, delete on public.td_events   to authenticated;
grant select, insert, update, delete on public.td_settings to authenticated;
grant usage, select on sequence public.td_quiz_id_seq   to authenticated;
grant usage, select on sequence public.td_events_id_seq to authenticated;
grant execute on function public.td_can() to authenticated;
