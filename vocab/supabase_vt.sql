-- MY Vocab Test (어휘 레벨 테스트) 표 (2026-12-14, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster)을 써요.

-- 0) 설정 (교사만 바꿔요). unlock = {학생 이메일: 허용 시각} 은 교사만 읽어요.
create table if not exists public.vt_settings (
  key   text primary key,
  value jsonb not null
);
insert into public.vt_settings (key, value) values
  ('open', 'true'), ('retake_days', '14'), ('allow_external', 'false'), ('disabled_items', '[]'), ('unlock', '{}')
on conflict (key) do nothing;

-- 이용 가능: 교사, 학교 계정(@smy.ms.kr), 또는 학교 밖 계정 허용이 켜져 있을 때
create or replace function public.vt_can() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr'
      or coalesce((select value = 'true'::jsonb from public.vt_settings where key = 'allow_external'), false)
$$;

-- 1) 푸는 중인 시험 (학생 1명 = 1행). 다른 기기에서도 이어 풀어요. 끝나면 지워요.
create table if not exists public.vt_progress (
  user_id     uuid primary key default auth.uid(),
  email       text not null,
  data        jsonb not null default '{}',
  updated_at  timestamptz not null default now()
);
create index if not exists vt_progress_email_idx on public.vt_progress (email);

-- 2) 끝낸 시험 (1번 = 1행). data = 앱의 결과 객체 {theta, se, size, cefr, cur, bands, answers:[{id,pick,ok,idk,ms}], ...}
create table if not exists public.vt_results (
  user_id     uuid not null default auth.uid(),
  id          text not null,                -- 앱이 만든 id → 같은 결과를 다시 보내도 한 번만 저장
  email       text not null,
  size        int,
  cefr        text,
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);
create index if not exists vt_results_email_idx on public.vt_results (email, created_at desc);

-- 다음 응시 가능 시각 (null = 지금 가능). 열림·재응시 간격·교사 허용을 함께 봐요.
create or replace function public.vt_next_at(p_user uuid, p_email text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d int; o boolean; last timestamptz; un timestamptz;
begin
  select (value #>> '{}')::boolean into o from public.vt_settings where key = 'open';
  if coalesce(o, true) = false then return jsonb_build_object('ok', false, 'closed', true); end if;
  select (value #>> '{}')::int into d from public.vt_settings where key = 'retake_days';
  select max(created_at) into last from public.vt_results where user_id = p_user;
  select (value ->> lower(p_email))::timestamptz into un from public.vt_settings where key = 'unlock';
  if last is null or coalesce(d, 0) <= 0 or (un is not null and un > last) or last <= now() - make_interval(days => d) then
    return jsonb_build_object('ok', true);
  end if;
  return jsonb_build_object('ok', false, 'next_at', last + make_interval(days => d));
end $$;
revoke all on function public.vt_next_at(uuid, text) from public, anon, authenticated;

create or replace function public.vt_can_start() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null or not public.vt_can() then jsonb_build_object('ok', false)
              else public.vt_next_at(auth.uid(), coalesce(auth.jwt() ->> 'email', '')) end
$$;
revoke all on function public.vt_can_start() from public, anon;
grant execute on function public.vt_can_start() to authenticated;

-- 서버에서도 지켜요: 닫혀 있거나 재응시 기간이면 결과를 받지 않아요 (교사는 예외)
create or replace function public.vt_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare chk jsonb;
begin
  new.created_at := now();
  if public.is_admin() then return new; end if;
  chk := public.vt_next_at(new.user_id, new.email);
  if (chk ->> 'closed') = 'true' then raise exception 'VT_CLOSED'; end if;
  if (chk ->> 'ok') <> 'true' then raise exception 'VT_COOLDOWN'; end if;
  return new;
end $$;
drop trigger if exists vt_before_insert on public.vt_results;
create trigger vt_before_insert before insert on public.vt_results for each row execute function public.vt_before_insert();

alter table public.vt_settings enable row level security;
alter table public.vt_progress enable row level security;
alter table public.vt_results  enable row level security;

drop policy if exists vt_set_read on public.vt_settings;
create policy vt_set_read on public.vt_settings for select to authenticated using (key <> 'unlock' or public.is_admin());
drop policy if exists vt_set_write on public.vt_settings;
create policy vt_set_write on public.vt_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists vt_prog_read on public.vt_progress;
create policy vt_prog_read on public.vt_progress for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists vt_prog_insert on public.vt_progress;
create policy vt_prog_insert on public.vt_progress for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.vt_can());
drop policy if exists vt_prog_update on public.vt_progress;
create policy vt_prog_update on public.vt_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.vt_can());
drop policy if exists vt_prog_delete on public.vt_progress;
create policy vt_prog_delete on public.vt_progress for delete to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists vt_res_read on public.vt_results;
create policy vt_res_read on public.vt_results for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists vt_res_insert on public.vt_results;
create policy vt_res_insert on public.vt_results for insert to authenticated
  with check (user_id = auth.uid() and lower(email) = lower(auth.jwt() ->> 'email') and public.vt_can());
drop policy if exists vt_res_delete on public.vt_results;
create policy vt_res_delete on public.vt_results for delete to authenticated using (public.is_admin());

revoke all on public.vt_settings, public.vt_progress, public.vt_results from anon;
grant select, insert, update, delete on public.vt_settings, public.vt_progress to authenticated;
grant select, insert, delete on public.vt_results to authenticated;
grant execute on function public.vt_can() to authenticated;
-- 이 프로젝트는 새 표에 TRUNCATE·REFERENCES·TRIGGER 권한도 붙여서 빼 둬요
revoke truncate, references, trigger on public.vt_settings, public.vt_progress, public.vt_results from authenticated;

-- 3) 내 정보: 이메일·명단(이름·학년·반·번호)·교사 여부·이용 가능 여부
create or replace function public.vt_me() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'email', lower(coalesce(auth.jwt() ->> 'email', '')),
    'admin', public.is_admin(),
    'can', public.vt_can(),
    'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no)
  from (select 1) one
  left join lateral (select name, grade, class_no, student_no from public.roster x
                     where lower(x.email) = lower(coalesce(auth.jwt() ->> 'email', '')) limit 1) r on true
$$;
revoke all on function public.vt_me() from public, anon;
grant execute on function public.vt_me() to authenticated;

select 'vt ok' as result;
