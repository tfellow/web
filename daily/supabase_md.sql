-- MY Daily (매일 공부) 표 (2026-12-23, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 다른 MYeVerse 앱과 같은 프로젝트·같은 로그인(is_admin, roster, profiles)을 써요. 이름은 모두 md_ 로 시작해요.
-- 학생은 표에 직접 쓰지 못하고 아래 함수로만 기록해요. 별은 서버가 세어요 (하루 코너 수만큼, 최대 4개).
-- ★ 2026-12-26부터 별 지갑은 MY Planet 과 하나예요. 이 파일을 다시 실행하면 md_stars 가 옛 셈으로 돌아가요. 꼭 이어서 planet/supabase_stars.sql 도 실행해 주세요.

create table if not exists public.md_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
-- audience: mode = off(교사만) / classes(고른 반만) / all(학교 학생 모두). classes = ["2-1", ...]
-- plan: {"all": {...}, "1": {...}, "2": {...}, "3": {...}, "2-1": {...}} 좁은 범위가 앞서요
insert into public.md_settings (key, value) values
  ('audience', '{"mode":"off","classes":[]}'),
  ('allow_external', 'false'),
  ('plan', '{"all":{"daily":1,"mine":5,"review":true,"repeat":3,"question":true}}')
on conflict (key) do nothing;

-- 교사가 직접 정한 수준 (없으면 MY Level Test 의 가장 최근 결과)
create table if not exists public.md_levels (
  email text primary key check (email = lower(email)),
  level text not null check (level in ('A0','A1','A2','B1','B2','C1')),
  updated_at timestamptz not null default now()
);

create table if not exists public.md_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  goal text,
  equip text,
  updated_at timestamptz not null default now()
);

-- 학생 1명 × 날짜(한국 시간) 1행
create table if not exists public.md_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  day date not null,
  level text not null,
  plan jsonb not null,                    -- 그날의 계획 (steps, read, practice, words ...)
  steps text[] not null,                  -- recap / warm / read / practice 가운데 그날의 코너
  picked text,                            -- 고른 읽기: 'R:책id' 또는 'K:글id'
  opened jsonb not null default '{}',     -- 다른 앱을 연 시각
  done jsonb not null default '{}',       -- {"warm":{"at":..., "self":false}}
  again jsonb not null default '[]',      -- 다시 볼 단어
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists md_days_day_idx on public.md_days (day);

create table if not exists public.md_items (
  id text primary key, name text not null, price int not null check (price between 1 and 500),
  sort int not null default 0, active boolean not null default true
);
create table if not exists public.md_owned (
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null references public.md_items(id),
  price int not null,
  at timestamptz not null default now(),
  primary key (user_id, item)
);

-- 별로만 받을 수 있는 배경 (그림: daily/img/bg_<id>.webp). 별 개수는 나중에 이 표에서 바꿔도 돼요
insert into public.md_items (id, name, price, sort) values
  ('snow', '눈 내리는 마을', 15, 1), ('cherry', '벚꽃 언덕', 20, 2), ('sea', '노을 바다', 25, 3),
  ('aurora', '오로라 하늘', 30, 4), ('library', '별빛 도서관', 40, 5), ('balloon', '열기구 여행', 50, 6)
on conflict (id) do nothing;

do $$ declare t text; begin
  foreach t in array array['md_settings','md_levels','md_users','md_days','md_items','md_owned'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

drop policy if exists md_settings_admin on public.md_settings;
create policy md_settings_admin on public.md_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists md_levels_admin on public.md_levels;
create policy md_levels_admin on public.md_levels for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists md_days_read on public.md_days;
create policy md_days_read on public.md_days for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select, insert, update on public.md_settings to authenticated;
grant select, insert, update, delete on public.md_levels to authenticated;
grant select on public.md_days to authenticated;

-- ---------- 안에서만 쓰는 함수 ----------
create or replace function public.md_today() returns date language sql stable set search_path = public as $$
  select (now() at time zone 'Asia/Seoul')::date $$;

create or replace function public.md_can() returns boolean
language plpgsql stable security definer set search_path = public as $$
declare e text := lower(coalesce(auth.jwt() ->> 'email', '')); a jsonb; r record;
begin
  if auth.uid() is null then return false; end if;
  if public.is_admin() then return true; end if;
  select value into a from md_settings where key = 'audience';
  if e like '%@smy.ms.kr' then
    if a ->> 'mode' = 'all' then return true; end if;
    if a ->> 'mode' = 'classes' then
      select grade, class_no into r from roster where lower(email) = e limit 1;
      return found and coalesce(a -> 'classes' ? (r.grade || '-' || r.class_no), false);
    end if;
    return false;
  end if;
  return a ->> 'mode' = 'all' and coalesce((select value = 'true'::jsonb from md_settings where key = 'allow_external'), false);
end $$;

create or replace function public.md_guard() returns void
language plpgsql stable security definer set search_path = public as $$
begin if not public.md_can() then raise exception 'MD_CLOSED'; end if; end $$;

create or replace function public.md_stars(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select (coalesce((select sum((select count(*) from jsonb_object_keys(d.done))) from md_days d where d.user_id = p_user), 0)
        - coalesce((select sum(price) from md_owned where user_id = p_user), 0))::int $$;

create or replace function public.md_row(p_user uuid, p_day date) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('day', day, 'level', level, 'plan', plan, 'steps', steps, 'picked', picked,
    'opened', opened, 'done', done, 'again', again) from md_days where user_id = p_user and day = p_day $$;

-- 끝낸 공부 찾기: 아직 완료가 아닌 읽기·다지기를, 그날(한국 시간 0시~24시) 다른 앱에 남은 기록으로 완료해요.
-- 학생이 MY Daily 로 돌아오지 않은 날도 나중에 찾아요. 최근 14일까지만 봐요. p_user 가 null 이면 모든 학생
create or replace function public.md_settle(p_user uuid, p_from date, p_to date) returns void
language plpgsql security definer set search_path = public as $$
declare d md_days; t0 timestamptz; t1 timestamptz; k text; ok boolean;
begin
  for d in select * from md_days where (p_user is null or user_id = p_user) and day between greatest(p_from, md_today() - 14) and p_to
      and not done ?& array['read','practice'] order by day, user_id for update loop
    t0 := d.day::timestamp at time zone 'Asia/Seoul'; t1 := (d.day + 1)::timestamp at time zone 'Asia/Seoul';
    if not d.done ? 'read' then
      k := null;
      select x.key into k from (select r ->> 'key' as key from jsonb_array_elements(d.plan -> 'read') r) x
        where (x.key like 'R:%' and exists (select 1 from quiz_attempts q where q.user_id = d.user_id and q.book_id = substr(x.key, 3) and q.submitted_at >= t0 and q.submitted_at < t1))
           or (x.key like 'K:%' and exists (select 1 from r2_quiz_attempts q where q.user_id = d.user_id and q.book_id = substr(x.key, 3) and q.submitted_at >= t0 and q.submitted_at < t1))
        order by (x.key = d.picked) desc nulls last limit 1;
      if k is not null then
        update md_days set picked = k, done = done || jsonb_build_object('read', jsonb_build_object('at', now())) where user_id = d.user_id and day = d.day;
      end if;
    end if;
    if not d.done ? 'practice' then
      ok := case d.plan -> 'practice' ->> 'app'
        when 'xray' then exists (select 1 from sx_progress where user_id = d.user_id and updated_at >= t0 and updated_at < t1)
        when 'pattern' then exists (select 1 from pw_progress where user_id = d.user_id and updated_at >= t0 and updated_at < t1)
        when 'grammar2' then exists (select 1 from g2_progress where user_id = d.user_id and updated_at >= t0 and updated_at < t1)
        when 'steps' then exists (select 1 from bs_progress where user_id = d.user_id and updated_at >= t0 and updated_at < t1)
        when 'boost' then exists (select 1 from bb_progress where user_id = d.user_id and updated_at >= t0 and updated_at < t1)
        when 'sentence' then exists (select 1 from sg_plays where user_id = d.user_id and created_at >= t0 and created_at < t1)
        when 'arcade' then exists (select 1 from wa_plays where user_id = d.user_id and created_at >= t0 and created_at < t1)
        when 'forest' then exists (select 1 from ds_results where uid = d.email and created_at >= t0 and created_at < t1)
                        or exists (select 1 from ds_progress where uid = d.email and updated_at >= t0 and updated_at < t1)
        when 'writing' then exists (select 1 from w1_submissions where uid = d.email and created_at >= t0 and created_at < t1)
        else false end;
      if ok then
        update md_days set done = done || jsonb_build_object('practice', jsonb_build_object('at', now())) where user_id = d.user_id and day = d.day;
      end if;
    end if;
  end loop;
end $$;

revoke all on function public.md_guard(), public.md_stars(uuid), public.md_row(uuid, date), public.md_settle(uuid, date, date) from public, anon, authenticated;

-- ---------- 학생 ----------
create or replace function public.md_home() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := auth.uid(); e text := lower(coalesce(auth.jwt() ->> 'email', '')); r record; s jsonb; g text; c text; lv text; src text; last_day date;
begin
  if u is null then return jsonb_build_object('can', false); end if;
  if not public.md_can() then return jsonb_build_object('email', e, 'admin', false, 'can', false); end if;
  perform md_settle(u, md_today() - 14, md_today()); -- 열 때마다 끝낸 공부부터 찾아요
  select grade, class_no into r from roster where lower(email) = e limit 1;
  g := r.grade::text; c := r.grade || '-' || r.class_no;
  select coalesce(value -> 'all', '{}') || coalesce(value -> g, '{}') || coalesce(value -> c, '{}') into s from md_settings where key = 'plan';
  select level into lv from md_levels where email = e;
  src := case when lv is null then 'test' else 'teacher' end;
  if lv is null then
    select overall_cefr into lv from lt_attempts where lower(email) = e and overall_cefr is not null order by finished_at desc limit 1;
  end if;
  select max(day) into last_day from md_days where user_id = u and day < md_today() and done <> '{}'::jsonb;
  return jsonb_build_object(
    'email', e, 'admin', public.is_admin(), 'can', true,
    'nick', public.nick_of(e), 'grade', r.grade, 'class_no', r.class_no,
    'today', md_today(), 'level', lv, 'level_from', src, 'settings', s,
    'row', md_row(u, md_today()), 'last', md_row(u, last_day),
    'stars', md_stars(u),
    'goal', (select goal from md_users where user_id = u),
    'equip', (select equip from md_users where user_id = u),
    'owned', coalesce((select jsonb_agg(item order by at) from md_owned where user_id = u), '[]'),
    'items', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'price', price) order by sort) from md_items where active), '[]'),
    'avatar', (select jsonb_build_object('chr', chr, 'wear', wear) from pl_avatars where user_id = u),
    'reads', jsonb_build_object(
      'R', coalesce((select jsonb_agg(distinct book_id) from quiz_attempts where user_id = u), '[]'),
      'K', coalesce((select jsonb_agg(distinct book_id) from r2_quiz_attempts where user_id = u), '[]')),
    'days', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'n', (select count(*) from jsonb_object_keys(done)), 'of', cardinality(steps),
        'read', case when done ? 'read' then picked end, 'practice', case when done ? 'practice' then plan -> 'practice' ->> 'app' end) order by day)
      from md_days where user_id = u and day > md_today() - 400 and done <> '{}'::jsonb), '[]'));
end $$;

-- 오늘을 시작해요. 이미 시작했으면 처음 계획을 그대로 돌려줘요
create or replace function public.md_start(p_level text, p_plan jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); st text[];
begin
  perform md_guard();
  if p_level not in ('A0','A1','A2','B1','B2','C1') or p_plan is null or length(p_plan::text) > 12000 or jsonb_typeof(p_plan -> 'read') is distinct from 'array' then
    raise exception 'MD_BAD'; end if;
  select array_agg(k order by array_position(array['recap','warm','read','practice'], k)) into st
    from (select distinct jsonb_array_elements_text(p_plan -> 'steps') k) x where k in ('recap','warm','read','practice');
  if st is null or not st @> array['warm','read','practice'] then raise exception 'MD_BAD'; end if;
  -- 전에 공부한 날이 없으면 복습 코너는 없어요
  if 'recap' = any(st) and not exists (select 1 from md_days where user_id = u and day < md_today() and done <> '{}'::jsonb) then
    st := array_remove(st, 'recap'); end if;
  insert into md_days (user_id, email, day, level, plan, steps)
    values (u, lower(auth.jwt() ->> 'email'), md_today(), p_level, p_plan, st) on conflict (user_id, day) do nothing;
  return md_row(u, md_today());
end $$;

create or replace function public.md_pick(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform md_guard();
  update md_days set picked = p_key where user_id = auth.uid() and day = md_today() and not done ? 'read'
    and exists (select 1 from jsonb_array_elements(plan -> 'read') x where x ->> 'key' = p_key);
  return md_row(auth.uid(), md_today());
end $$;

-- 앱 안에서 끝나는 코너(복습·깨우기)만 바로 완료해요
create or replace function public.md_done(p_key text, p_again jsonb default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform md_guard();
  if p_key not in ('recap','warm') then raise exception 'MD_BAD'; end if;
  if p_again is not null and (jsonb_typeof(p_again) <> 'array' or length(p_again::text) > 4000) then raise exception 'MD_BAD'; end if;
  update md_days set done = case when done ? p_key then done else done || jsonb_build_object(p_key, jsonb_build_object('at', now())) end,
    again = coalesce(p_again, again)
    where user_id = auth.uid() and day = md_today() and p_key = any(steps);
  return jsonb_build_object('row', md_row(auth.uid(), md_today()), 'stars', md_stars(auth.uid()));
end $$;

create or replace function public.md_open(p_key text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform md_guard();
  update md_days set opened = opened || jsonb_build_object(p_key, now())
    where user_id = auth.uid() and day = md_today() and p_key in ('read','practice') and not opened ? p_key;
end $$;

-- 다른 앱에 오늘 남은 기록이 있는지 확인해요
create or replace function public.md_check() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  perform md_guard();
  perform md_settle(u, md_today(), md_today());
  if not exists (select 1 from md_days where user_id = u and day = md_today()) then return null; end if;
  return jsonb_build_object('row', md_row(u, md_today()), 'stars', md_stars(u));
end $$;

-- 했는데 표시가 안 될 때: 연 지 3분이 지나면 학생이 직접 표시해요 (교사 화면에 '직접 표시'로 보여요)
create or replace function public.md_self(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare d md_days;
begin
  perform md_guard();
  if p_key not in ('read','practice') then raise exception 'MD_BAD'; end if;
  select * into d from md_days where user_id = auth.uid() and day = md_today() for update;
  if not found or not d.opened ? p_key then raise exception 'MD_OPEN_FIRST'; end if;
  if (d.opened ->> p_key)::timestamptz > now() - interval '3 minutes' then raise exception 'MD_TOO_SOON'; end if;
  if not d.done ? p_key then
    update md_days set done = done || jsonb_build_object(p_key, jsonb_build_object('at', now(), 'self', true)),
      picked = case when p_key = 'read' then coalesce(picked, plan -> 'read' -> 0 ->> 'key') else picked end
      where user_id = auth.uid() and day = d.day;
  end if;
  return jsonb_build_object('row', md_row(auth.uid(), md_today()), 'stars', md_stars(auth.uid()));
end $$;

-- 복습 질문: 지난번에 푼 퀴즈에서 한 문제 (틀린 문제가 있으면 그것부터). 내가 푼 책·글만 나와요
create or replace function public.md_recap_q() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := auth.uid(); p text; b text; a jsonb; q record;
begin
  perform md_guard();
  select picked into p from md_days where user_id = u and day < md_today() and done <> '{}'::jsonb order by day desc limit 1;
  if p is null then return null; end if;
  b := substr(p, 3);
  if p like 'R:%' then
    select answers into a from quiz_attempts where user_id = u and book_id = b order by submitted_at desc limit 1;
    if a is null then return null; end if;
    select no, question, choices, (a ->> no::text) is distinct from (choices ->> (answer - 1)) wrong into q
      from quiz_questions where book_id = b order by 4 desc, random() limit 1;
  else
    select answers into a from r2_quiz_attempts where user_id = u and book_id = b order by submitted_at desc limit 1;
    if a is null then return null; end if;
    select no, question, choices, (a ->> no::text) is distinct from (choices ->> (answer - 1)) wrong into q
      from r2_quiz_questions where book_id = b order by 4 desc, random() limit 1;
  end if;
  if q.no is null then return null; end if;
  return jsonb_build_object('key', p, 'no', q.no, 'question', q.question, 'wrong', q.wrong,
    'choices', (select jsonb_agg(c order by random()) from jsonb_array_elements_text(q.choices) c));
end $$;

create or replace function public.md_recap_a(p_key text, p_no int, p_choice text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); b text := substr(p_key, 3); ans text;
begin
  perform md_guard();
  if p_key like 'R:%' and exists (select 1 from quiz_attempts where user_id = u and book_id = b) then
    select choices ->> (answer - 1) into ans from quiz_questions where book_id = b and no = p_no;
  elsif p_key like 'K:%' and exists (select 1 from r2_quiz_attempts where user_id = u and book_id = b) then
    select choices ->> (answer - 1) into ans from r2_quiz_questions where book_id = b and no = p_no;
  end if;
  if ans is null then raise exception 'MD_BAD'; end if;
  return jsonb_build_object('ok', ans = p_choice, 'answer', ans);
end $$;

-- ---------- 별로 받는 물건 ----------
create or replace function public.md_me_set(p_goal text, p_equip text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform md_guard();
  if p_goal is not null and not exists (select 1 from md_items where id = p_goal and active) then raise exception 'MD_BAD'; end if;
  if p_equip is not null and not exists (select 1 from md_owned where user_id = auth.uid() and item = p_equip) then raise exception 'MD_BAD'; end if;
  insert into md_users (user_id, email, goal, equip) values (auth.uid(), lower(auth.jwt() ->> 'email'), p_goal, p_equip)
    on conflict (user_id) do update set goal = excluded.goal, equip = excluded.equip, updated_at = now();
end $$;

create or replace function public.md_buy(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); pr int;
begin
  perform md_guard();
  perform pg_advisory_xact_lock(hashtext('md_buy' || u::text));
  if exists (select 1 from md_owned where user_id = u and item = p_item) then raise exception 'MD_OWNED'; end if;
  select price into pr from md_items where id = p_item and active;
  if pr is null then raise exception 'MD_BAD'; end if;
  if md_stars(u) < pr then raise exception 'MD_STARS'; end if;
  insert into md_owned (user_id, item, price) values (u, p_item, pr);
  insert into md_users (user_id, email, goal, equip) values (u, lower(auth.jwt() ->> 'email'), null, p_item)
    on conflict (user_id) do update set goal = null, equip = p_item, updated_at = now();
  return jsonb_build_object('stars', md_stars(u), 'equip', p_item);
end $$;

-- ---------- 교사 ----------
-- 교사가 수준별 학생 화면을 볼 때: 자기 수준을 정하고 자기의 오늘 줄만 지워 새로 시작해요
create or replace function public.md_preview(p_level text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not coalesce(public.is_admin(), false) then raise exception 'MD_ADMIN'; end if;
  if p_level is null or p_level not in ('A0','A1','A2','B1','B2','C1') then raise exception 'MD_BAD'; end if;
  insert into md_levels (email, level) values (lower(auth.jwt() ->> 'email'), p_level)
    on conflict (email) do update set level = excluded.level, updated_at = now();
  delete from md_days where user_id = auth.uid() and day = md_today();
end $$;

create or replace function public.md_teacher(p_from date, p_to date) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'MD_ADMIN'; end if;
  if p_to - p_from > 120 then raise exception 'MD_BAD'; end if;
  perform md_settle(null, p_from, p_to);
  return coalesce((select jsonb_agg(jsonb_build_object('email', lower(r.email), 'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no,
      'nick', public.nick_of(r.email),
      'level', coalesce(l.level, t.overall_cefr), 'level_from', case when l.level is null then 'test' else 'teacher' end,
      'days', coalesce(d.j, '[]')) order by r.grade, r.class_no, r.student_no)
    from roster r
    left join md_levels l on l.email = lower(r.email)
    left join lateral (select overall_cefr from lt_attempts a where lower(a.email) = lower(r.email) and overall_cefr is not null order by finished_at desc limit 1) t on true
    left join lateral (select jsonb_agg(jsonb_build_object('day', day, 'n', (select count(*) from jsonb_object_keys(done)), 'of', cardinality(steps),
        'self', (select count(*) from jsonb_each(done) x where x.value ->> 'self' = 'true'), 'picked', case when done ? 'read' then picked end) order by day) j
      from md_days m where m.email = lower(r.email) and m.day between p_from and p_to and m.done <> '{}'::jsonb) d on true
    where r.grade is not null and not public.is_admin_email(r.email)), '[]');
end $$;

do $$ declare f text; begin
  foreach f in array array['md_today()','md_can()','md_home()','md_start(text,jsonb)','md_pick(text)','md_done(text,jsonb)','md_open(text)','md_check()','md_self(text)',
    'md_recap_q()','md_recap_a(text,int,text)','md_me_set(text,text)','md_buy(text)','md_teacher(date,date)','md_preview(text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;

select 'md ok' as result;
