-- MY Basic Boost (기초학력 다지기) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- MY Level Test · MY Basic Test 와 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 1) 학생별 진도 (학생 1명 = 1행). data 안에 진단 결과·주제별 점수·오답노트·응시 기록(log)이 있어요.
create table if not exists public.bb_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists bb_progress_email_idx on public.bb_progress (email);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.bb_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.bb_settings (key, value) values ('allow_external', 'false')
on conflict (key) do nothing;

-- 학습 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때
create or replace function public.bb_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.bb_settings where key = 'allow_external'), false)
$$;

-- 저장 시각은 서버 시계로 기록해요
create or replace function public.bb_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists bb_touch on public.bb_progress;
create trigger bb_touch before insert or update on public.bb_progress
  for each row execute function public.bb_touch();

alter table public.bb_progress enable row level security;
alter table public.bb_settings enable row level security;

-- 학생은 자기 기록만, 교사는 전체를 읽어요
drop policy if exists bb_prog_read on public.bb_progress;
create policy bb_prog_read on public.bb_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists bb_prog_insert on public.bb_progress;
create policy bb_prog_insert on public.bb_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.bb_can());
drop policy if exists bb_prog_update on public.bb_progress;
create policy bb_prog_update on public.bb_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.bb_can());
drop policy if exists bb_prog_delete on public.bb_progress;
create policy bb_prog_delete on public.bb_progress for delete to authenticated
  using (public.is_admin());

drop policy if exists bb_set_read on public.bb_settings;
create policy bb_set_read on public.bb_settings for select to authenticated using (true);
drop policy if exists bb_set_write on public.bb_settings;
create policy bb_set_write on public.bb_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.bb_progress, public.bb_settings from anon;
grant select, insert, update, delete on public.bb_progress to authenticated;
grant select, insert, update, delete on public.bb_settings to authenticated;
