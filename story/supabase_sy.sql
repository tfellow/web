-- MY Story Choice (선택형 영어 이야기) 표 (2026-12-24, Claude)
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, is_admin_email, roster)을 써요.

create table if not exists public.sy_settings (key text primary key, value jsonb not null);
insert into public.sy_settings (key, value) values ('open', 'true'), ('allow_external', 'false') on conflict (key) do nothing;

create or replace function public.sy_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or (coalesce((select value <> 'false'::jsonb from public.sy_settings where key = 'open'), true)
          and (lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
               or coalesce((select value = 'true'::jsonb from public.sy_settings where key = 'allow_external'), false)))
$$;
revoke all on function public.sy_can() from public, anon;
grant execute on function public.sy_can() to authenticated;

-- 읽던 자리와 모은 결말 (학생마다 이야기 하나에 1행)
create table if not exists public.sy_saves (
  user_id    uuid not null default auth.uid(),
  story      text not null check (length(story) <= 40),
  data       jsonb not null default '{}' check (pg_column_size(data) < 60000),
  updated_at timestamptz not null default now(),
  primary key (user_id, story)
);

-- 결말에 닿을 때마다 1행
create table if not exists public.sy_runs (
  user_id    uuid not null default auth.uid(),
  id         text not null check (length(id) <= 40),
  email      text not null,
  story      text not null check (length(story) <= 40),
  level      text not null check (level in ('a','b')),       -- a = A2, b = B1
  ending     text not null check (length(ending) <= 40),
  picks      jsonb not null default '[]' check (pg_column_size(picks) < 8000),  -- [["장면", 고른 번호], ...]
  words      jsonb not null default '[]' check (pg_column_size(words) < 8000),  -- 눌러 본 낱말
  secs       int,
  q_total    int check (q_total between 1 and 20),
  q_correct  int check (q_correct between 0 and 20),
  q_detail   jsonb check (pg_column_size(q_detail) < 4000),
  note       text check (length(note) <= 600),               -- 보미에게 보내는 한마디 (선생님만 봐요)
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists sy_runs_email_idx on public.sy_runs (email, created_at desc);
create index if not exists sy_runs_time_idx  on public.sy_runs (created_at desc);

alter table public.sy_settings enable row level security;
alter table public.sy_saves    enable row level security;
alter table public.sy_runs     enable row level security;

drop policy if exists sy_set_read on public.sy_settings;
create policy sy_set_read on public.sy_settings for select to authenticated using (true);
drop policy if exists sy_set_write on public.sy_settings;
create policy sy_set_write on public.sy_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists sy_sav_read on public.sy_saves;
create policy sy_sav_read on public.sy_saves for select to authenticated using (user_id = auth.uid());
drop policy if exists sy_sav_insert on public.sy_saves;
create policy sy_sav_insert on public.sy_saves for insert to authenticated with check (user_id = auth.uid() and public.sy_can());
drop policy if exists sy_sav_update on public.sy_saves;
create policy sy_sav_update on public.sy_saves for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.sy_can());

drop policy if exists sy_run_read on public.sy_runs;
create policy sy_run_read on public.sy_runs for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists sy_run_insert on public.sy_runs;
create policy sy_run_insert on public.sy_runs for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sy_can());
drop policy if exists sy_run_update on public.sy_runs;
create policy sy_run_update on public.sy_runs for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.sy_can());
drop policy if exists sy_run_delete on public.sy_runs;
create policy sy_run_delete on public.sy_runs for delete to authenticated using (public.is_admin());

revoke all on public.sy_settings, public.sy_saves, public.sy_runs from anon, authenticated;
grant select, insert, update on public.sy_settings to authenticated;
grant select, insert, update on public.sy_saves to authenticated;
grant select, insert, delete on public.sy_runs to authenticated;
grant update (q_total, q_correct, q_detail, note) on public.sy_runs to authenticated;

-- 친구들의 선택: 이름 없이 사람 수만 돌려줘요 (한 사람은 갈림길마다 처음 고른 것 한 번만, 교사 계정은 빼고)
create or replace function public.sy_stats(p_story text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.sy_can() then raise exception 'not allowed'; end if;
  with runs as (
    select user_id, picks, ending, created_at from public.sy_runs where story = p_story and not public.is_admin_email(email)
  ), p as (
    select distinct on (r1.user_id, x ->> 0) x ->> 0 as s, x ->> 1 as i
    from runs r1 cross join lateral jsonb_array_elements(r1.picks) x
    order by r1.user_id, x ->> 0, r1.created_at
  )
  select jsonb_build_object(
    'picks',   coalesce((select jsonb_object_agg(k, n) from (select s || '.' || i as k, count(*) as n from p group by 1) a), '{}'::jsonb),
    'endings', coalesce((select jsonb_object_agg(ending, n) from (select ending, count(distinct user_id) as n from runs group by 1) b), '{}'::jsonb),
    'people',  (select count(distinct user_id) from runs)) into r;
  return r;
end $$;
revoke all on function public.sy_stats(text) from public, anon;
grant execute on function public.sy_stats(text) to authenticated;

create or replace function public.sy_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')), 'admin', public.is_admin(), 'can', public.sy_can(),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.sy_me() from public, anon;
grant execute on function public.sy_me() to authenticated;

select 'sy ok' as result;
