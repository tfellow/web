-- MY Sentence Gym (교과서 문장 체육관) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 독서 여권 · Word Arcade · Basic Steps 와 같은 프로젝트, 같은 로그인(is_admin, roster)을 써요.
-- 이 앱이 만드는 표와 함수는 모두 이름이 sg_ 로 시작해요. 다른 앱의 표는 건드리지 않아요.
--
-- 저장하는 것
--   sg_plays    : 게임 한 판에 1행 (게임, 범위, 문장 수, 처음에 맞힌 수, 걸린 시간, 틀린 문장)
--   sg_progress : 학생 1명 = 1행 (오답 노트 · 게임별 최고 기록) → 다른 기기에서도 이어서
--   sg_sets     : 선생님이 만든 문장 세트 (공개하면 학생 첫 화면에 보여요)
--   sg_settings : 학교 밖 계정 허용 (기본: 끔)

-- ======================================================================
-- 1) 표
-- ======================================================================
create table if not exists public.sg_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.sg_settings (key, value) values ('allow_external', 'false')
on conflict (key) do nothing;

create table if not exists public.sg_plays (
  id         bigserial primary key,
  user_id    uuid not null default auth.uid(),
  email      text not null,
  game       text not null check (game in ('assemble','blanks','choice','spot','form','dictation','next','order','match')),
  scope      text,                              -- 고른 범위 (예: '2학년 3과 · 본문·대화', '📝 세트 이름', '오답 노트')
  set_id     text,                              -- 문장 세트로 했을 때 세트 id
  review     boolean not null default false,    -- 오답 노트 다시 풀기였는지
  n          int not null default 0 check (n between 0 and 300),   -- 문제(문장) 수
  ok         int not null default 0 check (ok between 0 and 300),  -- 처음에 맞힌 수
  ms         int not null default 0 check (ms between 0 and 7200000),
  misses     jsonb not null default '[]' check (jsonb_typeof(misses) = 'array' and length(misses::text) < 12000), -- [{id, en}]
  created_at timestamptz not null default now()
);
create index if not exists sg_plays_user_idx on public.sg_plays (user_id, created_at desc);
create index if not exists sg_plays_time_idx on public.sg_plays (created_at);

create table if not exists public.sg_progress (
  user_id    uuid primary key default auth.uid(),
  email      text not null,
  data       jsonb not null default '{}' check (length(data::text) < 200000), -- {wrong:{id:{n,t}}, stats:{game:{plays,best}}}
  updated_at timestamptz not null default now()
);
create index if not exists sg_progress_email_idx on public.sg_progress (email);

create table if not exists public.sg_sets (
  id         text primary key,
  title      text not null check (length(title) <= 60),
  lines      jsonb not null check (jsonb_typeof(lines) = 'array'),   -- [[영어, 한국어], ...]
  groups     jsonb not null default '[]',                             -- [["who","which"], ...]
  published  boolean not null default false,                          -- 켜면 학생 첫 화면에 보여요
  sort       int not null default 0,
  created_by text default lower(auth.jwt() ->> 'email'),
  updated_at timestamptz not null default now()
);

-- ======================================================================
-- 2) 함수
-- ======================================================================
-- 지금 로그인한 사람이 써도 되는지 (학교 계정 · 관리자 · 학교 밖 계정 허용)
create or replace function public.sg_can() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    public.is_admin()
    or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
    or coalesce((select value = 'true'::jsonb from public.sg_settings where key = 'allow_external'), false))
$$;

-- 저장 시각은 서버 시계로
create or replace function public.sg_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists sg_touch on public.sg_progress;
create trigger sg_touch before insert or update on public.sg_progress
  for each row execute function public.sg_touch();
drop trigger if exists sg_touch on public.sg_sets;
create trigger sg_touch before insert or update on public.sg_sets
  for each row execute function public.sg_touch();

-- 기록 시각도 서버 시계로, 하루 400판까지
create or replace function public.sg_play_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now();
  if (select count(*) from public.sg_plays where user_id = new.user_id and created_at > now() - interval '1 day') >= 400 then
    raise exception 'SG_LIMIT';
  end if;
  return new;
end $$;
drop trigger if exists sg_play_guard on public.sg_plays;
create trigger sg_play_guard before insert on public.sg_plays
  for each row execute function public.sg_play_guard();

-- ======================================================================
-- 3) 읽기·쓰기 권한 (RLS)
-- ======================================================================
alter table public.sg_plays    enable row level security;
alter table public.sg_progress enable row level security;
alter table public.sg_sets     enable row level security;
alter table public.sg_settings enable row level security;

-- 게임 기록: 학생은 자기 것만, 교사는 전체를 읽어요. 고치기는 없고, 지우기는 교사만.
drop policy if exists sg_plays_read on public.sg_plays;
create policy sg_plays_read on public.sg_plays for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists sg_plays_insert on public.sg_plays;
create policy sg_plays_insert on public.sg_plays for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sg_can());
drop policy if exists sg_plays_delete on public.sg_plays;
create policy sg_plays_delete on public.sg_plays for delete to authenticated
  using (public.is_admin());

-- 오답 노트·최고 기록: 학생 1명 = 1행
drop policy if exists sg_prog_read on public.sg_progress;
create policy sg_prog_read on public.sg_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists sg_prog_insert on public.sg_progress;
create policy sg_prog_insert on public.sg_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sg_can());
drop policy if exists sg_prog_update on public.sg_progress;
create policy sg_prog_update on public.sg_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sg_can());
drop policy if exists sg_prog_delete on public.sg_progress;
create policy sg_prog_delete on public.sg_progress for delete to authenticated
  using (public.is_admin());

-- 문장 세트: 공개한 세트는 로그인한 학생 누구나 읽고, 만들기·고치기·지우기는 교사만
drop policy if exists sg_sets_read on public.sg_sets;
create policy sg_sets_read on public.sg_sets for select to authenticated
  using (published or public.is_admin());
drop policy if exists sg_sets_write on public.sg_sets;
create policy sg_sets_write on public.sg_sets for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 설정: 모두 읽고, 교사만 바꿔요
drop policy if exists sg_set_read on public.sg_settings;
create policy sg_set_read on public.sg_settings for select to authenticated using (true);
drop policy if exists sg_set_write on public.sg_settings;
create policy sg_set_write on public.sg_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 이 프로젝트는 새 표에 기본 권한을 주지 않아요. 아래 줄이 없으면 앱이 "준비 중"에서 멈춰요.
revoke all on public.sg_plays, public.sg_progress, public.sg_sets, public.sg_settings from anon;
grant select, insert, delete         on public.sg_plays    to authenticated;
grant select, insert, update, delete on public.sg_progress to authenticated;
grant select, insert, update, delete on public.sg_sets     to authenticated;
grant select, insert, update, delete on public.sg_settings to authenticated;
grant usage, select on sequence public.sg_plays_id_seq to authenticated;
grant execute on function public.sg_can() to authenticated;
