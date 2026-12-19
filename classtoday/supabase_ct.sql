-- MY Class Today · 우리 반 오늘 — 서버 저장소 (Claude, 2026-12-19)
-- 모든 읽기·쓰기는 Edge Function "classtoday"만 한다. 학생·교사 브라우저는 이 표들을 직접 읽지 못한다(RLS + 권한 없음).
create table if not exists public.ct_config (
  id int primary key default 1 check (id = 1),
  aes_key text not null default encode(extensions.gen_random_bytes(32), 'base64'),  -- 캘린더 비밀 주소 잠그기
  school_domain text not null default 'smy.ms.kr',
  allow_external boolean not null default false,        -- 학교 밖 이메일 학생 허용 (기본 꺼짐)
  neis_key text,                                        -- 없어도 됨(있으면 나이스를 더 적은 횟수로 받음)
  same_person text[] not null default '{}', -- 같은 사람의 두 계정
  school jsonb not null default '{"office":"B10","code":"","mealCode":"","lat":37.57,"lon":126.98}'
);
insert into public.ct_config(id) values (1) on conflict do nothing;

create table if not exists public.ct_teachers (          -- 반을 만들 수 있는 선생님 (관리자는 항상 가능)
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);
create table if not exists public.ct_classes (
  id uuid primary key,
  owner text not null,
  partners text[] not null default '{}',
  students text[] not null default '{}',
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ct_classes_students on public.ct_classes using gin (students);
create index if not exists ct_classes_partners on public.ct_classes using gin (partners);
create table if not exists public.ct_posts (
  id uuid primary key,
  class_id uuid not null references public.ct_classes(id) on delete cascade,
  kind text not null,
  date date not null,
  until date not null,
  deleted_at timestamptz,
  data jsonb not null
);
create index if not exists ct_posts_class_date on public.ct_posts (class_id, date, until);
create table if not exists public.ct_feed (              -- 나이스·급식·캘린더에서 마지막으로 잘 받은 자료
  k text primary key,
  data jsonb,
  got_at timestamptz,
  tried_at timestamptz not null default now(),
  failed boolean not null default false
);
alter table public.ct_config   enable row level security;
alter table public.ct_teachers enable row level security;
alter table public.ct_classes  enable row level security;
alter table public.ct_posts    enable row level security;
alter table public.ct_feed     enable row level security;
revoke all on public.ct_config, public.ct_teachers, public.ct_classes, public.ct_posts, public.ct_feed from public, anon, authenticated;

-- 확인: 표 5개, config 1줄
select (select count(*) from public.ct_config) as config_rows,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name like 'ct\_%') as ct_tables;
