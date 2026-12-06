-- MY Sentence X-ray (품사·문장성분·절) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- MY Level Test · MY Basic Test 와 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 1) 학생별 진도 (학생 1명 = 1행). data 안에 단원별 점수·레벨 찾기·오답노트·응시 기록(log)이 있어요.
create table if not exists public.sx_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists sx_progress_email_idx on public.sx_progress (email);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.sx_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.sx_settings (key, value) values ('allow_external', 'false')
on conflict (key) do nothing;

-- 학습 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때
create or replace function public.sx_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.sx_settings where key = 'allow_external'), false)
$$;

-- 저장 시각은 서버 시계로 기록해요
create or replace function public.sx_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists sx_touch on public.sx_progress;
create trigger sx_touch before insert or update on public.sx_progress
  for each row execute function public.sx_touch();

alter table public.sx_progress enable row level security;
alter table public.sx_settings enable row level security;

-- 학생은 자기 기록만, 교사는 전체를 읽어요
drop policy if exists sx_prog_read on public.sx_progress;
create policy sx_prog_read on public.sx_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists sx_prog_insert on public.sx_progress;
create policy sx_prog_insert on public.sx_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sx_can());
drop policy if exists sx_prog_update on public.sx_progress;
create policy sx_prog_update on public.sx_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sx_can());
drop policy if exists sx_prog_delete on public.sx_progress;
create policy sx_prog_delete on public.sx_progress for delete to authenticated
  using (public.is_admin());

drop policy if exists sx_set_read on public.sx_settings;
create policy sx_set_read on public.sx_settings for select to authenticated using (true);
drop policy if exists sx_set_write on public.sx_settings;
create policy sx_set_write on public.sx_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.sx_progress, public.sx_settings from anon;
grant select, insert, update, delete on public.sx_progress to authenticated;
grant select, insert, update, delete on public.sx_settings to authenticated;
