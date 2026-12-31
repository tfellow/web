-- MY Word Voyage (매일 단어 항해) 표와 함수 (2026-12-31, Claude)
-- Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요.
-- 화면의 계산(js/core.js 의 apply)과 규칙이 같아야 해요. 바꿀 때는 둘을 함께 고치고 server/test.mjs 로 견줘요.
-- 단계(step): 1 오늘 배움 → 2 → 3 → 4 → 5 진주. 맞히면 한 단계 위로, 틀리면 두 단계 아래로(1보다 아래는 없음) 가고 내일 다시.
-- 다음 복습: 1단계 1일 뒤, 2단계 3일, 3단계 7일, 4단계 21일, 5단계 60일 뒤 마지막 확인. 그것도 맞히면 6(끝, 복습 없음).

-- 1) 표
create table if not exists public.wv_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
insert into public.wv_settings (key, value) values ('open', 'false'), ('allow_external', 'false'), ('min', '3'), ('max', '50'), ('rec', '{}') on conflict (key) do nothing;

create table if not exists public.wv_plans (            -- 학생 한 명의 계획
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null, plan jsonb not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists wv_plans_email_idx on public.wv_plans (email);

create table if not exists public.wv_words (            -- 학생 × 단어 (단어 번호는 data/words.json)
  user_id uuid not null references auth.users(id) on delete cascade,
  word    int not null,
  step    smallint not null check (step between 1 and 6),
  due     date,                                          -- null = 복습 끝
  ok      smallint not null default 0, bad smallint not null default 0,
  known   boolean not null default false,                -- 배우기 전에 이미 알던 단어
  first_day date not null, last_day date not null,
  primary key (user_id, word)
);

create table if not exists public.wv_days (             -- 학생 × 날짜
  user_id uuid not null references auth.users(id) on delete cascade,
  email   text not null, day date not null,
  goal    smallint not null,                             -- 그날 정한 새 단어 수
  words   int[] not null default '{}',                   -- 그날의 새 단어 목록 (아는 단어를 빼면 뒤에 더해져요)
  new_n   smallint not null default 0, new_ok smallint not null default 0,   -- 배운 단어, 한 번에 맞힌 단어
  known_n smallint not null default 0,
  rev_goal smallint not null default 0, rev_n smallint not null default 0, rev_ok smallint not null default 0,
  sec     int not null default 0,
  done_at timestamptz, last_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists wv_days_day_idx on public.wv_days (day);
create index if not exists wv_days_email_idx on public.wv_days (email);

alter table public.wv_settings enable row level security;
alter table public.wv_plans enable row level security;
alter table public.wv_words enable row level security;
alter table public.wv_days  enable row level security;
revoke all on public.wv_settings, public.wv_plans, public.wv_words, public.wv_days from anon, authenticated;
grant select on public.wv_settings, public.wv_plans, public.wv_words, public.wv_days to authenticated;
grant insert, update on public.wv_settings to authenticated;
drop policy if exists wv_set_read on public.wv_settings;
create policy wv_set_read on public.wv_settings for select to authenticated using (public.is_admin());
drop policy if exists wv_set_ins on public.wv_settings;
create policy wv_set_ins on public.wv_settings for insert to authenticated with check (public.is_admin());
drop policy if exists wv_set_upd on public.wv_settings;
create policy wv_set_upd on public.wv_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists wv_plans_read on public.wv_plans;
create policy wv_plans_read on public.wv_plans for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wv_words_read on public.wv_words;
create policy wv_words_read on public.wv_words for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists wv_days_read on public.wv_days;
create policy wv_days_read on public.wv_days for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- 2) 도우미 (학생이 직접 부를 수 없어요)
create or replace function public.wv_today() returns date language sql stable as $$ select (now() at time zone 'Asia/Seoul')::date $$;
create or replace function public.wv_set(k text) returns jsonb language sql stable security definer set search_path = public as $$ select value from wv_settings where key = k $$;
create or replace function public.wv_can() returns boolean language sql stable security definer set search_path = public as $$
  select is_admin() or (coalesce(wv_set('open') = 'true'::jsonb, false)
    and (lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr' or coalesce(wv_set('allow_external') = 'true'::jsonb, false)))
$$;
create or replace function public.wv_guard() returns uuid language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not wv_can() then raise exception 'WV_CLOSED'; end if;
  return auth.uid();
end $$;
create or replace function public.wv_day_json(p_user uuid, p_day date) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('day', day, 'goal', goal, 'words', to_jsonb(words), 'new_n', new_n, 'new_ok', new_ok, 'known_n', known_n,
    'rev_goal', rev_goal, 'rev_n', rev_n, 'rev_ok', rev_ok, 'sec', sec, 'done', done_at is not null) from wv_days where user_id = p_user and day = p_day
$$;

-- 3) 학생 화면
create or replace function public.wv_home() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); em text := lower(coalesce(auth.jwt() ->> 'email', '')); d date := wv_today(); g int; vt jsonb; star boolean;
begin
  if u is null then return null; end if;
  if not wv_can() then return jsonb_build_object('can', false, 'admin', false); end if;
  select grade into g from roster where lower(email) = em limit 1;
  begin   -- 어휘 레벨 테스트(MY Vocab Test)의 가장 최근 결과
    select jsonb_build_object('size', size, 'cefr', cefr, 'sub', data ->> 'cefrSub', 'bands', data -> 'bands', 'at', created_at) into vt
      from vt_results where user_id = u order by created_at desc limit 1;
  exception when others then vt := null; end;
  begin select is_on into star from pl_star_apps where app = 'voyage';   -- MY Planet 이 이 앱에 별을 주고 있는지 (마침 화면의 글)
  exception when others then star := false; end;
  return jsonb_build_object('can', true, 'admin', is_admin(), 'open', coalesce(wv_set('open'), 'false'), 'uid', u, 'nick', nick_of(em), 'grade', g, 'today', d, 'vt', vt, 'star', coalesce(star, false),
    'min', coalesce(wv_set('min'), '3'), 'max', coalesce(wv_set('max'), '50'),
    'rec', coalesce(nullif(wv_set('rec') -> g::text, 'null'), nullif(wv_set('rec') -> '0', 'null')),
    'plan', (select plan from wv_plans where user_id = u),
    'day', wv_day_json(u, d),
    'days', (select coalesce(jsonb_agg(jsonb_build_array(day, goal, new_n, known_n, rev_goal, rev_n, rev_ok, sec, (done_at is not null)::int) order by day), '[]') from wv_days where user_id = u and day > d - 400),
    'words', (select coalesce(jsonb_agg(jsonb_build_array(word, step, due, ok, bad, known::int, first_day, last_day) order by first_day, word), '[]') from wv_words where user_id = u));
end $$;

create or replace function public.wv_plan_save(p_plan jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := wv_guard(); em text := lower(auth.jwt() ->> 'email'); n int; p jsonb := p_plan;
begin
  if jsonb_typeof(p) <> 'object' or jsonb_typeof(p -> 'src') is distinct from 'object' or length(p::text) > 30000 or coalesce(p ->> 'n', '') !~ '^\d{1,3}$'
    or coalesce(p ->> 'rev', '') !~ '^\d{1,3}$' then raise exception 'WV_PLAN'; end if;
  n := greatest((wv_set('min'))::int, least((wv_set('max'))::int, (p ->> 'n')::int));
  p := p || jsonb_build_object('n', n, 'rev', greatest(5, least(300, (p ->> 'rev')::int)));
  insert into wv_plans (user_id, email, plan) values (u, em, p)
    on conflict (user_id) do update set plan = excluded.plan, email = excluded.email, updated_at = now();
  -- 오늘 아직 아무것도 하지 않았으면 오늘 목록을 새 계획으로 다시 정해요
  delete from wv_days where user_id = u and day = wv_today() and new_n = 0 and known_n = 0 and rev_n = 0;
  return p;
end $$;

-- 오늘의 새 단어 목록을 정하거나 뒤에 더해요. 이미 배운 단어와 겹치는 단어는 빼요. 하루에 모두 150개까지.
create or replace function public.wv_open_day(p_words int[]) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := wv_guard(); em text := lower(auth.jwt() ->> 'email'); d date := wv_today(); pl jsonb; have int[]; add int[];
begin
  select plan into pl from wv_plans where user_id = u;
  if pl is null then raise exception 'WV_PLAN'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text, 11));
  insert into wv_days (user_id, email, day, goal, rev_goal) values (u, em, d, (pl ->> 'n')::int,
      least((pl ->> 'rev')::int, (select count(*) from wv_words where user_id = u and due <= d)))
    on conflict (user_id, day) do nothing;
  select words into have from wv_days where user_id = u and day = d;
  select coalesce(array_agg(w order by o), '{}') into add from (select w, min(o) o from unnest(coalesce(p_words, '{}')) with ordinality t(w, o)
    where w between 1 and 99999 and not w = any (have) and not exists (select 1 from wv_words x where x.user_id = u and x.word = w) group by w) z;
  update wv_days set words = (have || add)[1:150], last_at = now() where user_id = u and day = d;
  return wv_day_json(u, d);
end $$;

-- 푼 결과 저장. 같은 것을 두 번 보내도 한 번만 남아요.
-- p_items = [{"id":12,"k":"new","miss":0}, {"id":7,"k":"rev","ok":true}, {"id":9,"k":"known"}]
create or replace function public.wv_save(p_items jsonb, p_sec int default 0) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := wv_guard(); d date := wv_today(); r wv_days; x jsonb; i int; k text; okb boolean; m int; w wv_words; st int; changed int[] := '{}';
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 400 then raise exception 'WV_ITEMS'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text, 11));
  select * into r from wv_days where user_id = u and day = d;
  if r.user_id is null then raise exception 'WV_DAY'; end if;
  for x in select * from jsonb_array_elements(p_items) loop
    if coalesce(x ->> 'id', '') !~ '^\d{1,5}$' then continue; end if;
    i := (x ->> 'id')::int; k := x ->> 'k';
    select * into w from wv_words where user_id = u and word = i;
    if k in ('new', 'known') then
      if w.user_id is not null or not i = any (r.words) then continue; end if;
      m := case when k = 'new' and coalesce(x ->> 'miss', '') ~ '^\d{1,3}$' then least((x ->> 'miss')::int, 20) else 0 end;
      st := case when k = 'known' then 5 else 1 end;
      insert into wv_words (user_id, word, step, due, ok, bad, known, first_day, last_day) values (u, i, st, d + (array[1,3,7,21,60])[st], 1, m, k = 'known', d, d);
      if k = 'known' then r.known_n := r.known_n + 1; else r.new_n := r.new_n + 1; r.new_ok := r.new_ok + (m = 0)::int; end if;
    elsif k = 'rev' then
      if w.user_id is null or w.due is null or w.due > d then continue; end if;
      okb := coalesce(x -> 'ok' = 'true'::jsonb, false); st := case when okb then least(6, w.step + 1) else greatest(1, least(w.step, 5) - 2) end;
      update wv_words set step = st, due = case when not okb then d + 1 when st = 6 then null else d + (array[1,3,7,21,60])[st] end,
        ok = least(30000, ok + okb::int), bad = least(30000, bad + (not okb)::int), last_day = d where user_id = u and word = i;
      r.rev_n := r.rev_n + 1; r.rev_ok := r.rev_ok + okb::int;
    else continue; end if;
    changed := changed || i;
  end loop;
  update wv_days set new_n = r.new_n, new_ok = r.new_ok, known_n = r.known_n, rev_n = r.rev_n, rev_ok = r.rev_ok, sec = least(36000, sec + greatest(0, least(coalesce(p_sec, 0), 1800))), last_at = now(),
      done_at = coalesce(done_at, case when r.new_n + r.known_n >= cardinality(r.words) and r.rev_n >= r.rev_goal and r.new_n + r.known_n + r.rev_n > 0 then now() end)
    where user_id = u and day = d;
  return jsonb_build_object('day', wv_day_json(u, d), 'words', (select coalesce(jsonb_agg(jsonb_build_array(word, step, due, ok, bad, known::int, first_day, last_day)), '[]') from wv_words where user_id = u and word = any (changed)));
end $$;

-- 4) 교사 화면
create or replace function public.wv_teacher(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'WV_ADMIN'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('email', lower(r.email), 'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no, 'nick', nick_of(r.email),
      'plan', p.plan, 'learned', coalesce(w.n, 0), 'pearl', coalesce(w.pearl, 0), 'late', coalesce(w.late, 0),
      'days', coalesce(d.days, 0), 'done', coalesce(d.done, 0), 'new_n', coalesce(d.new_n, 0), 'rev_n', coalesce(d.rev_n, 0), 'rev_ok', coalesce(d.rev_ok, 0), 'sec', coalesce(d.sec, 0), 'last', l.last)
      order by r.grade, r.class_no, r.student_no), '[]')
    from (select distinct on (lower(email)) * from roster order by lower(email)) r
    left join wv_plans p on p.email = lower(r.email)
    left join lateral (select count(*) filter (where not known) n, count(*) filter (where step >= 5 and not known) pearl, count(*) filter (where due <= wv_today()) late from wv_words where user_id = p.user_id) w on true
    left join lateral (select count(*) filter (where new_n + known_n + rev_n > 0) days, count(done_at) done, sum(new_n) new_n, sum(rev_n) rev_n, sum(rev_ok) rev_ok, sum(sec) sec from wv_days where user_id = p.user_id and day between p_from and p_to) d on true
    left join lateral (select max(last_at) last from wv_days where user_id = p.user_id and new_n + known_n + rev_n > 0) l on true
    where not is_admin_email(r.email));
end $$;

create or replace function public.wv_teacher_student(p_email text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid;
begin
  if not is_admin() then raise exception 'WV_ADMIN'; end if;
  select user_id into u from wv_plans where email = lower(p_email) limit 1;
  return jsonb_build_object('plan', (select plan from wv_plans where user_id = u),
    'days', (select coalesce(jsonb_agg(jsonb_build_array(day, goal, new_n, known_n, rev_goal, rev_n, rev_ok, sec, (done_at is not null)::int) order by day), '[]') from wv_days where user_id = u and day > wv_today() - 400),
    'words', (select coalesce(jsonb_agg(jsonb_build_array(word, step, due, ok, bad, known::int, first_day, last_day) order by bad desc, first_day), '[]') from wv_words where user_id = u));
end $$;

-- 많이 틀린 단어: [단어 번호, 틀린 학생 수, 틀린 횟수, 배운 학생 수]
create or replace function public.wv_teacher_top(p_grade int default null, p_class int default null, p_from date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'WV_ADMIN'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_array(word, s, b, a) order by s desc, b desc, word), '[]') from (
    select w.word, count(*) filter (where w.bad > 0) s, sum(w.bad) b, count(*) a from wv_words w join wv_plans p on p.user_id = w.user_id
      join (select distinct on (lower(email)) * from roster order by lower(email)) r on lower(r.email) = p.email
      where not is_admin_email(p.email) and (p_grade is null or r.grade = p_grade) and (p_class is null or r.class_no = p_class) and (p_from is null or w.last_day >= p_from)
      group by w.word having sum(w.bad) > 0 order by 2 desc, 3 desc, 1 limit 200) z);
end $$;

-- 5) 권한
revoke all on function public.wv_today(), public.wv_set(text), public.wv_can(), public.wv_guard(), public.wv_day_json(uuid, date), public.wv_home(), public.wv_plan_save(jsonb), public.wv_open_day(int[]),
  public.wv_save(jsonb, int), public.wv_teacher(date, date), public.wv_teacher_student(text), public.wv_teacher_top(int, int, date) from public, anon, authenticated;
grant execute on function public.wv_home(), public.wv_plan_save(jsonb), public.wv_open_day(int[]), public.wv_save(jsonb, int),
  public.wv_teacher(date, date), public.wv_teacher_student(text), public.wv_teacher_top(int, int, date) to authenticated;
select 'wv ok' as result;
