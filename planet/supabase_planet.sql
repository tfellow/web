-- MY Planet (나의 행성) 캐릭터 꾸미기 저장 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 지우는 기록은 없어요)
-- 다른 앱과 같은 프로젝트, 같은 로그인(is_admin)을 써요. 이 앱의 표와 함수는 모두 이름이 pl_ 로 시작해요.
--
-- 저장하는 것
--   pl_avatars : 학생마다 1줄. 고른 캐릭터(chr)와 입은 옷(wear: {"hat":["beret",0], ...} 아이템 이름과 색 번호)
--   pl_config  : 앱 설정 1줄. allow_outside = 학교 계정이 아닌 학생도 저장할 수 있는지 (처음에는 false)
-- 학생은 자기 줄만 읽고 고쳐요. 교사(관리자)는 pl_teacher_list() 로 전체를 닉네임 · 이름 · 학번과 함께 봐요.
-- 별과 상점은 아직 없어요 (다음 단계). 지금은 모든 캐릭터와 옷이 자유예요.

-- ======================================================================
-- 1) 표
-- ======================================================================
create table if not exists public.pl_avatars (
  user_id    uuid primary key default auth.uid(),
  email      text not null,
  chr        text not null check (chr ~ '^[a-z0-9]{2,16}$'),
  wear       jsonb not null default '{}' check (jsonb_typeof(wear) = 'object' and length(wear::text) < 800),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pl_avatars_time_idx on public.pl_avatars (updated_at desc);

create table if not exists public.pl_config (
  id            int primary key default 1 check (id = 1),
  allow_outside boolean not null default false,
  updated_at    timestamptz not null default now()
);
insert into public.pl_config (id) values (1) on conflict (id) do nothing;

-- ======================================================================
-- 2) 함수
-- ======================================================================
-- 저장할 수 있는 사람: 관리자, 학교 계정, 또는 교사가 "다른 계정 허용"을 켰을 때 누구나
create or replace function public.pl_allowed() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select allow_outside from public.pl_config where id = 1), false);
$$;
revoke all on function public.pl_allowed() from public, anon;
grant execute on function public.pl_allowed() to authenticated;

-- 저장할 때 시각은 서버가 정해요
create or replace function public.pl_touch() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then new.created_at := now(); else new.created_at := old.created_at; end if;
  return new;
end $$;
drop trigger if exists pl_touch on public.pl_avatars;
create trigger pl_touch before insert or update on public.pl_avatars
  for each row execute function public.pl_touch();

-- 교사 화면: 학생 캐릭터 목록 (관리자만)
create or replace function public.pl_teacher_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'PL_NOT_ADMIN'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('email', a.email, 'label', public.who_label(a.email),
                     'chr', a.chr, 'wear', a.wear, 'updated_at', a.updated_at) order by a.updated_at desc)
    from public.pl_avatars a), '[]'::jsonb);
end $$;
revoke all on function public.pl_teacher_list() from public, anon;
grant execute on function public.pl_teacher_list() to authenticated;

-- ======================================================================
-- 3) 읽기·쓰기 권한 (RLS)
-- ======================================================================
alter table public.pl_avatars enable row level security;
alter table public.pl_config enable row level security;

drop policy if exists pl_av_read on public.pl_avatars;
create policy pl_av_read on public.pl_avatars for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists pl_av_insert on public.pl_avatars;
create policy pl_av_insert on public.pl_avatars for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pl_allowed());

drop policy if exists pl_av_update on public.pl_avatars;
create policy pl_av_update on public.pl_avatars for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pl_allowed());

drop policy if exists pl_cfg_read on public.pl_config;
create policy pl_cfg_read on public.pl_config for select to authenticated using (true);

drop policy if exists pl_cfg_update on public.pl_config;
create policy pl_cfg_update on public.pl_config for update to authenticated
  using (public.is_admin()) with check (public.is_admin() and id = 1);

-- 이 프로젝트는 새 표에 기본 권한을 주지 않아요. 아래 줄이 없으면 저장이 안 돼요.
revoke all on public.pl_avatars, public.pl_config from anon;
revoke truncate, references, trigger, delete on public.pl_avatars, public.pl_config from authenticated;
grant select, insert, update on public.pl_avatars to authenticated;
grant select, update on public.pl_config to authenticated;

-- 확인: 아래 결과에 두 표가 보이면 끝이에요.
select 'pl_avatars' as ready, count(*) as rows from public.pl_avatars
union all select 'pl_config', count(*) from public.pl_config;
