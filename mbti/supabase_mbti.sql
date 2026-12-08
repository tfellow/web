-- MY Type Finder (나의 성격유형 탐험) 결과 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 앱과 같은 프로젝트, 같은 로그인(is_admin)을 써요. 이 앱의 표와 함수는 모두 이름이 mtf_ 로 시작해요.
--
-- 저장하는 것
--   mtf_results : 학생이 검사를 끝낼 때마다 1행 (언어, 유형 4글자, 8가지 선호별 고른 수, 44개 답)
-- 학생은 자기 결과만 읽고, 교사(관리자)는 전체를 읽고 지울 수 있어요. 고치기는 없어요.

-- ======================================================================
-- 1) 표
-- ======================================================================
create table if not exists public.mtf_results (
  id         bigserial primary key,
  user_id    uuid not null default auth.uid(),
  email      text not null,
  name       text not null default '' check (length(name) <= 80),
  lang       text not null check (lang in ('ko','en')),
  type       text not null check (type ~ '^[EI][SN][TF][JP]$'),
  counts     jsonb not null check (jsonb_typeof(counts) = 'object'),        -- {"E":6,"I":5,"S":..}
  answers    jsonb not null default '[]' check (jsonb_typeof(answers) = 'array' and length(answers::text) < 1000),
  created_at timestamptz not null default now()
);
create index if not exists mtf_results_user_idx on public.mtf_results (user_id, created_at desc);
create index if not exists mtf_results_time_idx on public.mtf_results (created_at desc);

-- ======================================================================
-- 2) 함수: 저장할 때 숫자와 유형이 맞는지 서버가 확인해요
-- ======================================================================
create or replace function public.mtf_guard() returns trigger
language plpgsql as $$
declare
  c jsonb := new.counts;
  ax text[] := array['EI','SN','TF','JP'];
  a text; l text; r text; nl int; nr int; t text := '';
begin
  new.created_at := now();
  foreach a in array ax loop
    l := substr(a, 1, 1); r := substr(a, 2, 1);
    nl := coalesce((c ->> l)::int, -1); nr := coalesce((c ->> r)::int, -1);
    if nl < 0 or nr < 0 or nl + nr <> 11 then raise exception 'MTF_BAD_COUNTS'; end if;
    t := t || case when nl > nr then l else r end;
  end loop;
  if t <> new.type then raise exception 'MTF_BAD_TYPE'; end if;
  return new;
end $$;
drop trigger if exists mtf_guard on public.mtf_results;
create trigger mtf_guard before insert on public.mtf_results
  for each row execute function public.mtf_guard();

-- ======================================================================
-- 3) 읽기·쓰기 권한 (RLS)
-- ======================================================================
alter table public.mtf_results enable row level security;

drop policy if exists mtf_read on public.mtf_results;
create policy mtf_read on public.mtf_results for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 학교 계정(@smy.ms.kr)과 관리자만 저장해요
drop policy if exists mtf_insert on public.mtf_results;
create policy mtf_insert on public.mtf_results for insert to authenticated
  with check (
    user_id = auth.uid()
    and lower(email) = lower(auth.jwt() ->> 'email')
    and (public.is_admin() or lower(auth.jwt() ->> 'email') like '%@smy.ms.kr')
  );

drop policy if exists mtf_delete on public.mtf_results;
create policy mtf_delete on public.mtf_results for delete to authenticated
  using (public.is_admin());

-- 이 프로젝트는 새 표에 기본 권한을 주지 않아요. 아래 줄이 없으면 저장이 안 돼요.
revoke all on public.mtf_results from anon;
grant select, insert, delete on public.mtf_results to authenticated;
grant usage, select on sequence public.mtf_results_id_seq to authenticated;

-- 확인: 아래 결과에 mtf_results 가 보이면 끝이에요.
select 'mtf_results' as ready, count(*) as rows from public.mtf_results;
