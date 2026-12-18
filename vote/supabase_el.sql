-- MY Class Vote (학교 계정) + MY Ballot Box 각자 기기 — 서버 저장소 (Claude, 2026-12-18)
-- 모든 읽기·쓰기는 Edge Function "classvote"만 한다(DB 직접 연결). 학생·교사 브라우저는 이 표를 전혀 못 읽는다.
-- 선거 자료는 AES-GCM 암호문(키는 el_config)이라 대시보드에서도 표 내용이 보이지 않는다.
-- 개설 코드는 MY Manito와 같은 것을 쓴다(mn_config.create_key_hash). 관리자 계정으로 로그인한 상태면 개설 코드 없이 만든다.

create table if not exists public.el_store (
  k text primary key,                 -- 'vote.db' | 'ballot.online.db' | 'vote.fail' | 'ballot.online.fail'
  data text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.el_config (
  id int primary key default 1 check (id = 1),
  aes_key text not null default encode(extensions.gen_random_bytes(32), 'base64'),
  school_domain text not null default 'smy.ms.kr',
  allow_external boolean not null default false   -- 학교 밖 계정 허용 (기본 꺼짐)
);
insert into public.el_config(id) values (1) on conflict do nothing;

alter table public.el_store  enable row level security;
alter table public.el_config enable row level security;
revoke all on public.el_store, public.el_config from public, anon, authenticated;

create or replace function public.el_create_ok(p_key text, p_email text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select coalesce(public.is_admin_email(p_email), false)
      or exists (select 1 from public.mn_config c
                 where c.id = 1 and c.create_key_hash is not null
                   and c.create_key_hash = public.mn_hash(public.mn_norm(p_key)))
$$;
revoke all on function public.el_create_ok(text, text) from public, anon, authenticated;

-- 확인: 표 2개, config 1줄
select (select count(*) from public.el_config) as config_rows,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name like 'el\_%') as el_tables;
