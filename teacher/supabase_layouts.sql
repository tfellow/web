-- 앱 카드 배치 (MY Teacher Hub 의 "배치 편집")
-- id 'hub'   = Teacher Hub 앱 바로가기 분류·순서
-- id 'front' = 첫 페이지(myeverse) 분류·순서
-- id 'passport-theme' = MY Reading Passport 기본 화면 디자인 (app/design.js), 'knowledge-theme' = MY Knowledge Passport (reading2/app/design.js)
-- 누구나 읽을 수 있어요(첫 페이지가 로그인 없이 읽어야 해서). 바꾸는 건 교사(is_admin)만.
-- Supabase 대시보드 → SQL Editor 에 붙여 넣고 Run. 여러 번 실행해도 안전해요.

create table if not exists public.mv_layouts (
  id         text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.mv_layouts enable row level security;

drop policy if exists mv_layouts_read on public.mv_layouts;
create policy mv_layouts_read on public.mv_layouts for select to anon, authenticated using (true);

drop policy if exists mv_layouts_insert on public.mv_layouts;
create policy mv_layouts_insert on public.mv_layouts for insert to authenticated
  with check (public.is_admin() and id in ('hub', 'front', 'passport-theme', 'knowledge-theme'));

drop policy if exists mv_layouts_update on public.mv_layouts;
create policy mv_layouts_update on public.mv_layouts for update to authenticated
  using (public.is_admin()) with check (public.is_admin() and id in ('hub', 'front', 'passport-theme', 'knowledge-theme'));

revoke all on public.mv_layouts from anon, authenticated;
grant select on public.mv_layouts to anon, authenticated;
grant insert, update on public.mv_layouts to authenticated;

-- 누구나 읽는 표라서 저장한 사람의 이메일은 남기지 않아요 (예전 화면이 보내도 서버에서 비워요)
create or replace function public.mv_layouts_no_email() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_by := null;
  return new;
end $$;
revoke all on function public.mv_layouts_no_email() from public, anon, authenticated;

create or replace trigger mv_layouts_no_email before insert or update on public.mv_layouts
  for each row execute function public.mv_layouts_no_email();

update public.mv_layouts set updated_by = null where updated_by is not null;
