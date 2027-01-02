-- MY Lesson Lab (교과서 단원 워크북) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.
-- 워크시트 문제(출판사 자료)는 공개 저장소에 두지 않고 ll_lessons 에만 넣어요. 로그인한 학교 이용자만 읽을 수 있어요.
-- 문제 데이터는 교사 화면(#/teacher → "단원 데이터 올리기")에서 JSON 파일로 올려요.

-- 1) 단원 데이터 (학년·단원 1개 = 1행)
create table if not exists public.ll_lessons (
  grade       int  not null,
  lesson      int  not null,
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (grade, lesson)
);

-- 2) 학생별 기록 (학생 1명 = 1행)
--    data = {kv: {"best.세트": {s,n,ok,stars,at}, "wrong.세트": [...], "deck.세트": [...], "grade": 1, ...}, log: [{t,set,grade,lesson,s,n,ok,mode}]}
create table if not exists public.ll_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists ll_progress_email_idx on public.ll_progress (email);

-- 3) 설정 (교사만 바꿀 수 있어요)
create table if not exists public.ll_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.ll_settings (key, value) values ('allow_external', 'false')
on conflict (key) do nothing;

-- 이용 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때
create or replace function public.ll_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.ll_settings where key = 'allow_external'), false)
$$;

-- 저장 시각은 서버 시계로 기록해요
create or replace function public.ll_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists ll_touch on public.ll_progress;
create trigger ll_touch before insert or update on public.ll_progress
  for each row execute function public.ll_touch();
drop trigger if exists ll_touch_lessons on public.ll_lessons;
create trigger ll_touch_lessons before insert or update on public.ll_lessons
  for each row execute function public.ll_touch();

alter table public.ll_lessons  enable row level security;
alter table public.ll_progress enable row level security;
alter table public.ll_settings enable row level security;

-- 단원 데이터: 이용 가능한 사람만 읽고, 교사만 올리고 고쳐요
drop policy if exists ll_les_read on public.ll_lessons;
create policy ll_les_read on public.ll_lessons for select to authenticated using (public.ll_can());
drop policy if exists ll_les_write on public.ll_lessons;
create policy ll_les_write on public.ll_lessons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 학생은 자기 기록만, 교사는 전체를 읽어요
drop policy if exists ll_prog_read on public.ll_progress;
create policy ll_prog_read on public.ll_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists ll_prog_insert on public.ll_progress;
create policy ll_prog_insert on public.ll_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ll_can());
drop policy if exists ll_prog_update on public.ll_progress;
create policy ll_prog_update on public.ll_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.ll_can());
drop policy if exists ll_prog_delete on public.ll_progress;
create policy ll_prog_delete on public.ll_progress for delete to authenticated
  using (public.is_admin());

drop policy if exists ll_set_read on public.ll_settings;
create policy ll_set_read on public.ll_settings for select to authenticated using (true);
drop policy if exists ll_set_write on public.ll_settings;
create policy ll_set_write on public.ll_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

revoke all on public.ll_lessons, public.ll_progress, public.ll_settings from anon;
grant select, insert, update, delete on public.ll_lessons  to authenticated;
grant select, insert, update, delete on public.ll_progress to authenticated;
grant select, insert, update, delete on public.ll_settings to authenticated;
grant execute on function public.ll_can() to authenticated;

-- 4) 듣기 대본 녹음 (비공개 보관함, 2027-01-02). 이용 가능한 사람만 듣고, 교사만 올리고 고쳐요
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ll-voice', 'll-voice', false, 1048576, array['audio/mpeg'])
on conflict (id) do nothing;
drop policy if exists ll_voice_read on storage.objects;
create policy ll_voice_read on storage.objects for select to authenticated using (bucket_id = 'll-voice' and public.ll_can());
drop policy if exists ll_voice_insert on storage.objects;
create policy ll_voice_insert on storage.objects for insert to authenticated with check (bucket_id = 'll-voice' and public.is_admin());
drop policy if exists ll_voice_update on storage.objects;
create policy ll_voice_update on storage.objects for update to authenticated
  using (bucket_id = 'll-voice' and public.is_admin()) with check (bucket_id = 'll-voice' and public.is_admin());
