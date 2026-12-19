-- MY Class Today · 우리 반 오늘 — 아침 체크인과 상담 기록 (Claude, 2026-12-20)
-- supabase_ct.sql 다음에 한 번 실행해요. 여러 번 실행해도 괜찮고, 있던 표와 자료는 바꾸지 않아요.
-- 읽기·쓰기는 Edge Function "classtoday"만 해요. 브라우저는 이 표들을 직접 읽지 못해요(RLS + 권한 없음).
create table if not exists public.ct_checkins (
  class_id uuid not null references public.ct_classes(id) on delete cascade,
  member_id text not null,
  date date not null,
  arrived_at timestamptz,                                   -- 서버 시각
  arrived_by text check (arrived_by in ('student', 'teacher')),
  secret text,                                              -- 마음 날씨(1~5)와 학생이 처음 누른 시각: 암호화한 글
  primary key (class_id, member_id, date)
);
create index if not exists ct_checkins_class_date on public.ct_checkins (class_id, date);
create index if not exists ct_checkins_date on public.ct_checkins (date);
create table if not exists public.ct_memos (
  id uuid primary key,
  class_id uuid not null references public.ct_classes(id) on delete cascade,
  member_id text not null,
  date date not null,
  author text not null,
  secret text not null,                                     -- 상담 메모: 암호화한 글
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create index if not exists ct_memos_member on public.ct_memos (class_id, member_id, date);
create index if not exists ct_memos_date on public.ct_memos (date);
alter table public.ct_checkins enable row level security;
alter table public.ct_memos    enable row level security;
revoke all on public.ct_checkins, public.ct_memos from public, anon, authenticated;

-- 지난 학년도(3월 1일 전) 기록을 지워요. 누가 앱을 쓸 때 하루 한 번, pg_cron이 켜져 있으면 매일 새벽에도 불러요.
create or replace function public.ct_purge(p_today date default (now() at time zone 'Asia/Seoul')::date) returns void
language sql security definer set search_path = '' as $$
  delete from public.ct_checkins where date < make_date(extract(year from p_today - interval '2 months')::int, 3, 1);
  delete from public.ct_memos    where date < make_date(extract(year from p_today - interval '2 months')::int, 3, 1);
$$;
revoke all on function public.ct_purge(date) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('ct_purge', '40 18 * * *', 'select public.ct_purge()');
  end if;
end $$;

-- 확인: 새 표 2개, pg_cron이 켜져 있는지
select (select count(*) from information_schema.tables where table_schema = 'public' and table_name in ('ct_checkins', 'ct_memos')) as new_tables,
       exists (select 1 from pg_extension where extname = 'pg_cron') as has_cron;
