-- MY Puzzle Lab (두뇌 퍼즐 연구소) 표
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 앱과 같은 프로젝트, 같은 로그인(is_admin)을 써요. 이 앱의 표는 모두 이름이 pz_ 로 시작해요.
--
-- 저장하는 것
--   pz_plays    : 학생이 퍼즐 한 문제를 풀 때마다 1행 (유형, 레벨, 시드, 맞았는지, 걸린 시간, 힌트 수)
--                 문제 내용은 저장하지 않아요. 같은 유형·레벨·시드면 언제나 같은 문제가 만들어져요.
--   pz_progress : 학생마다 1행 (레벨별 별, 열린 레벨, 맞힌 수, 출석한 날)
--   pz_settings : 교사 설정 (allow_external: 학교 밖 계정 허용, 기본 false)
-- 학생은 자기 기록만 읽고 써요. 교사(관리자)는 전체를 읽고, 기록을 지울 수 있어요.

-- ======================================================================
-- 1) 표
-- ======================================================================
create table if not exists public.pz_plays (
  id         bigserial primary key,
  user_id    uuid not null default auth.uid(),
  email      text not null,
  name       text not null default '' check (length(name) <= 80),
  type       text not null check (type ~ '^[a-z][a-z0-9_]{1,30}$'),
  level      smallint not null check (level between 1 and 5),
  seed       text not null check (length(seed) <= 40),
  mode       text not null default 'practice' check (mode in ('practice','daily','escape')),
  correct    boolean not null,
  ms         integer not null default 0 check (ms between 0 and 3600000),
  hints      smallint not null default 0 check (hints between 0 and 3),
  created_at timestamptz not null default now()
);
create index if not exists pz_plays_user_idx on public.pz_plays (user_id, created_at desc);
create index if not exists pz_plays_time_idx on public.pz_plays (created_at desc);
create index if not exists pz_plays_type_idx on public.pz_plays (type, level);

create table if not exists public.pz_progress (
  user_id    uuid primary key default auth.uid(),
  email      text not null,
  name       text not null default '' check (length(name) <= 80),
  data       jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and length(data::text) < 60000),
  updated_at timestamptz not null default now()
);

create table if not exists public.pz_settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.pz_settings (key, value) values ('allow_external', 'false'::jsonb) on conflict (key) do nothing;

-- 저장 시각은 서버 시계로
create or replace function public.pz_touch() returns trigger language plpgsql as $$
begin
  if tg_table_name = 'pz_plays' then new.created_at := now(); else new.updated_at := now(); end if;
  return new;
end $$;
drop trigger if exists pz_plays_touch on public.pz_plays;
create trigger pz_plays_touch before insert on public.pz_plays for each row execute function public.pz_touch();
drop trigger if exists pz_progress_touch on public.pz_progress;
create trigger pz_progress_touch before insert or update on public.pz_progress for each row execute function public.pz_touch();
drop trigger if exists pz_settings_touch on public.pz_settings;
create trigger pz_settings_touch before insert or update on public.pz_settings for each row execute function public.pz_touch();

-- 학생이 쓸 수 있는 계정인지: 관리자, 학교 계정, 또는 교사가 허용했을 때
create or replace function public.pz_can_write() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.pz_settings where key = 'allow_external'), false)
$$;

-- ======================================================================
-- 2) 읽기·쓰기 권한 (RLS)
-- ======================================================================
alter table public.pz_plays enable row level security;
alter table public.pz_progress enable row level security;
alter table public.pz_settings enable row level security;

drop policy if exists pz_plays_read on public.pz_plays;
create policy pz_plays_read on public.pz_plays for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists pz_plays_insert on public.pz_plays;
create policy pz_plays_insert on public.pz_plays for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pz_can_write());
drop policy if exists pz_plays_delete on public.pz_plays;
create policy pz_plays_delete on public.pz_plays for delete to authenticated
  using (public.is_admin());

drop policy if exists pz_progress_read on public.pz_progress;
create policy pz_progress_read on public.pz_progress for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists pz_progress_insert on public.pz_progress;
create policy pz_progress_insert on public.pz_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pz_can_write());
drop policy if exists pz_progress_update on public.pz_progress;
create policy pz_progress_update on public.pz_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.pz_can_write());
drop policy if exists pz_progress_delete on public.pz_progress;
create policy pz_progress_delete on public.pz_progress for delete to authenticated
  using (public.is_admin());

drop policy if exists pz_settings_read on public.pz_settings;
create policy pz_settings_read on public.pz_settings for select to authenticated using (true);
drop policy if exists pz_settings_write on public.pz_settings;
create policy pz_settings_write on public.pz_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 이 프로젝트는 새 표에 기본 권한을 주지 않아요. 아래 줄이 없으면 저장이 안 돼요.
revoke all on public.pz_plays, public.pz_progress, public.pz_settings from anon;
grant select, insert, delete on public.pz_plays to authenticated;
grant usage, select on sequence public.pz_plays_id_seq to authenticated;
grant select, insert, update, delete on public.pz_progress to authenticated;
grant select, insert, update on public.pz_settings to authenticated;
grant execute on function public.pz_can_write() to authenticated;

-- 확인: 아래 결과에 세 표가 보이면 끝이에요.
select 'pz_plays' as ready, count(*) as rows from public.pz_plays
union all select 'pz_progress', count(*) from public.pz_progress
union all select 'pz_settings', count(*) from public.pz_settings;

-- ── 반 대항 배틀 (2026-12-10) ─────────────────────────────────────────────
-- 같은 학년의 반끼리 이번 주(월~일, 한국 시간) 퍼즐 점수로 겨뤄요. 반별 합계만 돌려줘요(다른 학생 이름·기록은 안 보내요).
-- 점수: 맞힌 문제 = greatest(4, 10 - 3 * hints), 한 사람 하루 200점까지. 반 점수 = 합계 ÷ 명단의 반 인원.
-- p_week: 0 이번 주, 1 지난주 (최대 8주 전)
create or replace function public.pz_class_league(p_week int default 0) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  ws date := date_trunc('week', (now() at time zone 'Asia/Seoul'))::date - 7 * greatest(0, least(coalesce(p_week, 0), 8));
  we date := ws + 7;
  v_me text := lower(coalesce(auth.jwt() ->> 'email', ''));
  res jsonb;
begin
  if auth.uid() is null then raise exception 'PZ_DENIED'; end if;
  with r as (select lower(email) email, grade, class_no from public.roster where grade is not null and class_no is not null),
       sz as (select grade, class_no, count(*) n from r group by 1, 2),
       d as (select lower(p.email) email, (p.created_at at time zone 'Asia/Seoul')::date dd,
                    least(200, sum(case when p.correct then greatest(4, 10 - 3 * p.hints) else 0 end)) pts,
                    count(*) n, count(*) filter (where p.correct) ok
             from public.pz_plays p
             where p.created_at >= (ws::timestamp at time zone 'Asia/Seoul') and p.created_at < (we::timestamp at time zone 'Asia/Seoul')
             group by 1, 2),
       w as (select email, sum(pts) pts, sum(n) n, sum(ok) ok from d group by 1),
       c as (select r.grade, r.class_no, coalesce(sum(w.pts), 0) pts, coalesce(sum(w.n), 0) n, coalesce(sum(w.ok), 0) ok,
                    count(w.email) players from r left join w on w.email = r.email group by 1, 2)
  select jsonb_build_object(
    'week', ws, 'end', we - 1,
    'me', (select jsonb_build_object('grade', r.grade, 'class_no', r.class_no, 'pts', coalesce(w.pts, 0), 'n', coalesce(w.n, 0))
           from r left join w on w.email = r.email where r.email = v_me limit 1),
    'classes', coalesce((select jsonb_agg(to_jsonb(z) order by z.grade, z.rank, z.class_no) from (
        select rank() over (partition by c.grade order by round(c.pts::numeric / sz.n, 1) desc) as rank,
               c.grade, c.class_no, sz.n as size, c.players, c.pts, c.n, c.ok, round(c.pts::numeric / sz.n, 1) as avg_pts
        from c join sz using (grade, class_no)) z), '[]'::jsonb)) into res;
  return res;
end $$;
revoke all on function public.pz_class_league(int) from public, anon;
grant execute on function public.pz_class_league(int) to authenticated;
