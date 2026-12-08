-- MY Pattern Writing (패턴 작문) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 1) 학생별 기록 (학생 1명 = 1행)
--    data = {kv: {"st.틀번호": [배열, 빈칸, 한→영, 조건 영작] (0 안 함 · 1 완료 · 2 한 번에 맞힘),
--                 "w.틀번호": {t: {a, ok, fb, fix, at}, w: {...}} (마지막으로 쓴 영작과 AI 첨삭)},
--            log: [{t, f, s, ok}]}
create table if not exists public.pw_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists pw_progress_email_idx on public.pw_progress (email);

-- 2) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.pw_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.pw_settings (key, value) values ('allow_external', 'false'), ('ai_feedback', 'true')
on conflict (key) do nothing;

-- 학습 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때
create or replace function public.pw_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.pw_settings where key = 'allow_external'), false)
$$;

-- 저장 시각은 서버 시계로 기록해요
create or replace function public.pw_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists pw_touch on public.pw_progress;
create trigger pw_touch before insert or update on public.pw_progress
  for each row execute function public.pw_touch();

alter table public.pw_progress enable row level security;
alter table public.pw_settings enable row level security;

-- 학생은 자기 기록만, 교사는 전체를 읽어요
drop policy if exists pw_prog_read on public.pw_progress;
create policy pw_prog_read on public.pw_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists pw_prog_insert on public.pw_progress;
create policy pw_prog_insert on public.pw_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pw_can());
drop policy if exists pw_prog_update on public.pw_progress;
create policy pw_prog_update on public.pw_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pw_can());
drop policy if exists pw_prog_delete on public.pw_progress;
create policy pw_prog_delete on public.pw_progress for delete to authenticated
  using (public.is_admin());

drop policy if exists pw_set_read on public.pw_settings;
create policy pw_set_read on public.pw_settings for select to authenticated using (true);
drop policy if exists pw_set_write on public.pw_settings;
create policy pw_set_write on public.pw_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.pw_progress, public.pw_settings from anon;
grant select, insert, update, delete on public.pw_progress to authenticated;
grant select, insert, update, delete on public.pw_settings to authenticated;
