-- MY Grammar 2.0 (중고등 문법의 집) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요. 기존 MY Grammar(/grammar/, mg_ 표)와는 따로예요.

-- 1) 학생별 기록 (학생 1명 = 1행)
--    data = {kv: {"best.단원.단계": 최고 점수, "chk.단원": 체크리스트, "test.history": 레벨 테스트 결과[]}, log: [{t, u, lv, s, n}]}
create table if not exists public.g2_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists g2_progress_email_idx on public.g2_progress (email);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.g2_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.g2_settings (key, value) values ('allow_external', 'false')
on conflict (key) do nothing;

-- 학습 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때
create or replace function public.g2_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.g2_settings where key = 'allow_external'), false)
$$;

-- 저장 시각은 서버 시계로 기록해요
create or replace function public.g2_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists g2_touch on public.g2_progress;
create trigger g2_touch before insert or update on public.g2_progress
  for each row execute function public.g2_touch();

alter table public.g2_progress enable row level security;
alter table public.g2_settings enable row level security;

-- 학생은 자기 기록만, 교사는 전체를 읽어요
drop policy if exists g2_prog_read on public.g2_progress;
create policy g2_prog_read on public.g2_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists g2_prog_insert on public.g2_progress;
create policy g2_prog_insert on public.g2_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.g2_can());
drop policy if exists g2_prog_update on public.g2_progress;
create policy g2_prog_update on public.g2_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.g2_can());
drop policy if exists g2_prog_delete on public.g2_progress;
create policy g2_prog_delete on public.g2_progress for delete to authenticated
  using (public.is_admin());

drop policy if exists g2_set_read on public.g2_settings;
create policy g2_set_read on public.g2_settings for select to authenticated using (true);
drop policy if exists g2_set_write on public.g2_settings;
create policy g2_set_write on public.g2_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.g2_progress, public.g2_settings from anon;
grant select, insert, update, delete on public.g2_progress to authenticated;
grant select, insert, update, delete on public.g2_settings to authenticated;
