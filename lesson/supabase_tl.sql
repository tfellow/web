-- MY Lesson Path (오늘의 수업) 표와 함수 (2027-01-02, Claude)
-- 여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요.
-- 다른 앱의 기록 표는 읽기만 해요. 교과서 본문과 문제는 담지 않고, 단원 번호와 제목만 담아요.
-- 세 표는 아무도 직접 읽거나 쓸 수 없고, 아래 함수로만 다뤄요.
--   학생: tl_home, tl_open, tl_check, tl_self, tl_front (자기 반 수업과 자기 표시만)
--   교사: tl_t_* (관리자 계정인지 먼저 확인)

-- 1) 표
create table if not exists public.tl_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
insert into public.tl_settings (key, value) values ('open', 'false'), ('allow_external', 'false') on conflict (key) do nothing;

create table if not exists public.tl_lessons (
  id         uuid primary key default gen_random_uuid(),
  owner      text not null,                               -- 만든 선생님
  year       int  not null,                               -- 학년도 (3월에 바뀌어요)
  grade      int  not null check (grade between 1 and 3),
  class_no   int  not null check (class_no between 1 and 20),
  title      text not null check (length(title) between 1 and 60),
  note       text not null default '' check (length(note) <= 120),
  steps      jsonb not null,                              -- [{app, ref, title, min}] 1~5개. 몇 번째인지가 활동 번호
  state      text not null default 'draft' check (state in ('draft','open','closed')),
  day        date,                                        -- 연 날
  open_at    timestamptz,
  close_at   timestamptz,
  settled_at timestamptz,                                 -- 현황을 마지막으로 새로 확인한 때
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists tl_lessons_one_open on public.tl_lessons (year, grade, class_no) where state = 'open';
create index if not exists tl_lessons_class on public.tl_lessons (year, grade, class_no, open_at desc);

create table if not exists public.tl_marks (              -- 수업 × 활동 × 학생
  lesson_id  uuid not null references public.tl_lessons(id) on delete cascade,
  step       int  not null check (step between 1 and 5),
  email      text not null,
  user_id    uuid references auth.users(id) on delete cascade,
  grade      int, class_no int, student_no int,           -- 그때의 반과 번호
  opened_at  timestamptz,                                 -- 이 화면에서 활동을 연 때
  base       jsonb,                                       -- 열 때 이미 있던 기록 {n: 개수, t: 마지막 시각(초)}
  done_at    timestamptz,
  via        text check (via in ('auto','self','teacher')),   -- 앱 기록 / 학생이 직접 / 선생님
  score      int, total int,
  primary key (lesson_id, step, email)
);
create index if not exists tl_marks_email on public.tl_marks (email);

alter table public.tl_settings enable row level security;
alter table public.tl_lessons  enable row level security;
alter table public.tl_marks    enable row level security;
revoke all on public.tl_settings, public.tl_lessons, public.tl_marks from public, anon, authenticated;

-- 2) 도우미 (밖에서 부를 수 없어요)
create or replace function public.tl_today() returns date language sql stable set search_path = public as $$ select (now() at time zone 'Asia/Seoul')::date $$;
create or replace function public.tl_year() returns int language sql stable set search_path = public as $$
  select extract(year from (now() at time zone 'Asia/Seoul') - interval '2 months')::int   -- 3월 1일에 새 학년도
$$;
create or replace function public.tl_set(k text) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select value = 'true'::jsonb from tl_settings where key = k), false)
$$;
create or replace function public.tl_email() returns text language sql stable set search_path = public as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

create or replace function public.tl_can() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (public.is_admin() or (tl_set('open')
    and (tl_email() like '%@smy.ms.kr' or tl_set('allow_external'))))
$$;
create or replace function public.tl_guard() returns void
language plpgsql stable security definer set search_path = public as $$
begin if not tl_can() then raise exception 'TL_CLOSED'; end if; end $$;
create or replace function public.tl_admin() returns void
language plpgsql stable security definer set search_path = public as $$
begin if auth.uid() is null or not public.is_admin() then raise exception 'TL_ADMIN'; end if; end $$;

-- 학생의 학년도·반·번호: 명단이 먼저, 명단에 없으면 학교 계정 숫자(학년도4 학년1 반2 번호2)
create or replace function public.tl_who(p_email text)
returns table (year int, grade int, class_no int, student_no int, name text)
language sql stable security definer set search_path = public as $$
  select coalesce((m.d)[1]::int, tl_year()), coalesce(r.grade, (m.d)[2]::int), coalesce(r.class_no, (m.d)[3]::int), coalesce(r.student_no, (m.d)[4]::int), r.name
  from (select 1) one
  left join lateral (select regexp_match(lower(p_email), '^(20\d\d)([1-3])(\d\d)(\d\d)@smy\.ms\.kr$') d) m on true
  left join lateral (select * from roster where roster.email = lower(p_email) and roster.grade is not null limit 1) r on true
$$;

-- 한 학생이 한 단원을 끝낸 기록 모두 (앱마다 표가 달라요). n = 남은 차례, t = 시각
create or replace function public.tl_recs(p_user uuid, p_app text, p_ref text)
returns table (n bigint, t timestamptz, part int, score int, total int)
language plpgsql stable security definer set search_path = public as $$
declare a text[] := regexp_split_to_array(p_ref, case when p_app = 'listen' then ':' else '-' end);
begin
  if p_app = 'metro' then
    return query select row_number() over (order by q.submitted_at, q.id), q.submitted_at, 0, q.score, q.total
      from tm_attempts q where q.user_id = p_user and q.unit_id = p_ref and q.kind = 'quiz';
  elsif p_app = 'read' then
    return query select row_number() over (order by q.submitted_at, q.id), q.submitted_at, 0, q.score, q.total
      from quiz_attempts q where q.user_id = p_user and q.book_id = p_ref;
  elsif p_app = 'know' then
    return query select row_number() over (order by q.submitted_at, q.id), q.submitted_at, 0, q.score, q.total
      from r2_quiz_attempts q where q.user_id = p_user and q.book_id = p_ref;
  elsif p_app = 'listen' then
    return query select row_number() over (order by q.created_at, q.id), q.created_at, 0, q.correct, q.total
      from ln_results q where q.user_id = p_user and q.lv = a[1] and q.kind = 'type' and q.key = a[2];
  elsif p_app = 'lab' then
    return query select row_number() over (order by x.o), to_timestamp((x.e ->> 't')::numeric / 1000), 0, (x.e ->> 's')::numeric::int, 100
      from ll_progress p, jsonb_array_elements(case when jsonb_typeof(p.data -> 'log') = 'array' then p.data -> 'log' else '[]' end) with ordinality x(e, o)
      where p.user_id = p_user and x.e ->> 'set' = p_ref and coalesce(x.e ->> 'mode', 'set') <> 'retry';
  elsif p_app = 'escape' then
    return query select row_number() over (order by x.o), to_timestamp((x.e ->> 't')::numeric / 1000), 0, (x.e ->> 'stars')::numeric::int, 3
      from esc_progress p, jsonb_array_elements(case when jsonb_typeof(p.data -> 'log') = 'array' then p.data -> 'log' else '[]' end) with ordinality x(e, o)
      where p.user_id = p_user and x.e ->> 'kind' = 'escape' and x.e ->> 'g' = a[1] and x.e ->> 'n' = a[2] and x.e ->> 'd' = a[3];
  elsif p_app = 'g2' then
    return query select row_number() over (order by x.o), to_timestamp((x.e ->> 't')::numeric / 1000), 0, (x.e ->> 's')::numeric::int, 100
      from g2_progress p, jsonb_array_elements(case when jsonb_typeof(p.data -> 'log') = 'array' then p.data -> 'log' else '[]' end) with ordinality x(e, o)
      where p.user_id = p_user and x.e ->> 'u' = p_ref;
  elsif p_app = 'xray' then
    return query select row_number() over (order by x.o), (x.e ->> 't')::timestamptz, 0, (x.e ->> 's')::numeric::int, 10
      from sx_progress p, jsonb_array_elements(case when jsonb_typeof(p.data -> 'log') = 'array' then p.data -> 'log' else '[]' end) with ordinality x(e, o)
      where p.user_id = p_user and x.e ->> 'u' = p_ref;
  elsif p_app = 'pattern' then                            -- 문제마다 한 줄. 네 단계(s 0~3)에서 하나씩은 맞혀야 끝
    return query select row_number() over (order by x.o), to_timestamp((x.e ->> 't')::numeric / 1000), (x.e ->> 's')::numeric::int, 4, 4
      from pw_progress p, jsonb_array_elements(case when jsonb_typeof(p.data -> 'log') = 'array' then p.data -> 'log' else '[]' end) with ordinality x(e, o)
      where p.user_id = p_user and x.e ->> 'f' = p_ref and (x.e ->> 'ok')::numeric > 0;
  end if;
end $$;

-- 열 때 이미 있던 기록. 학생 기기의 시계가 틀려도 되도록 개수와 시각을 함께 적어요
create or replace function public.tl_base(p_user uuid, p_app text, p_ref text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  return (select jsonb_build_object('n', count(*), 't', coalesce(extract(epoch from max(r.t)), 0)) from tl_recs(p_user, p_app, p_ref) r);
exception when others then return '{"n":0,"t":0}';        -- 학생 기록의 모양이 잘못됐을 때
end $$;

-- 새로 끝낸 기록. p_base가 있으면 그 뒤에 늘어난 것만, 없으면 p_since(수업을 연 때)부터
create or replace function public.tl_find(p_user uuid, p_app text, p_ref text, p_base jsonb, p_since timestamptz)
returns table (score int, total int)
language plpgsql stable security definer set search_path = public as $$
begin
  return query
    with f as (select r.* from tl_recs(p_user, p_app, p_ref) r
      where case when p_base is null then r.t >= p_since
                 else r.n > (p_base ->> 'n')::bigint or extract(epoch from r.t) > (p_base ->> 't')::numeric end)
    select greatest(0, least(f.score, f.total)), f.total from f
      where p_app <> 'pattern' or (select count(distinct g.part) from f g where g.part between 0 and 3) = 4
      order by f.n desc limit 1;
exception when others then return;
end $$;

-- 아직 안 끝난 칸을 다른 앱의 기록과 맞춰 봐요. p_email이 null이면 반 전체
create or replace function public.tl_settle(p_lesson uuid, p_email text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons; r record; f record;
begin
  select * into l from tl_lessons where id = p_lesson;
  if not found or l.open_at is null then return; end if;
  for r in
    select s.email, u.id as uid, x.o::int as step, x.e ->> 'app' as app, x.e ->> 'ref' as ref, m.base
    from (select p_email as email where p_email is not null
          union select ro.email from roster ro where p_email is null and ro.grade = l.grade and ro.class_no = l.class_no and left(ro.email, 4) = l.year::text
          union select k.email from tl_marks k where p_email is null and k.lesson_id = l.id) s
    join auth.users u on u.email = s.email
    cross join lateral jsonb_array_elements(l.steps) with ordinality x(e, o)
    left join tl_marks m on m.lesson_id = l.id and m.step = x.o and m.email = s.email
    where m.done_at is null
    order by s.email, x.o
  loop
    select * into f from tl_find(r.uid, r.app, r.ref, r.base, l.open_at);
    if found then
      insert into tl_marks as k (lesson_id, step, email, user_id, grade, class_no, student_no, done_at, via, score, total)
        select l.id, r.step, r.email, r.uid, w.grade, w.class_no, w.student_no, now(), 'auto', f.score, f.total from tl_who(r.email) w
        on conflict (lesson_id, step, email) do update
          set done_at = now(), via = 'auto', score = excluded.score, total = excluded.total where k.done_at is null;
    end if;
  end loop;
end $$;

-- 이 사람이 이 수업에 들어갈 수 있나요? 선생님은 모두, 학생은 올해 자기 반의 연 수업만
create or replace function public.tl_enter(p_lesson uuid) returns public.tl_lessons
language plpgsql stable security definer set search_path = public as $$
declare l tl_lessons; w record;
begin
  perform tl_guard();
  select * into l from tl_lessons where id = p_lesson;
  if found and public.is_admin() then return l; end if;
  select * into w from tl_who(tl_email());
  if l.id is null or l.state = 'draft' or (l.year, l.grade, l.class_no) is distinct from (w.year, w.grade, w.class_no) then raise exception 'TL_NONE'; end if;
  return l;
end $$;

-- 수업 하나와 그 사람의 표시
create or replace function public.tl_json(l public.tl_lessons, p_email text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', l.id, 'grade', l.grade, 'class_no', l.class_no, 'title', l.title, 'note', l.note, 'steps', l.steps, 'day', l.day,
    'open', l.state = 'open' and l.day = tl_today(),
    'marks', coalesce((select jsonb_object_agg(m.step, jsonb_build_object('opened', m.opened_at, 'done', m.done_at, 'via', m.via, 'score', m.score, 'total', m.total))
      from tl_marks m where m.lesson_id = l.id and m.email = p_email), '{}'))
$$;

-- 3) 학생이 부르는 함수
-- 처음 화면: 지금 열린 수업과, 지난 30일 수업 가운데 다 못 한 것. 선생님은 p_lesson으로 어느 수업이든 미리 봐요
create or replace function public.tl_home(p_lesson uuid default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare w record; me text := tl_email(); l tl_lessons; cur jsonb; past jsonb := '[]'; j jsonb;
begin
  if auth.uid() is null then raise exception 'TL_LOGIN'; end if;
  if not tl_can() then return jsonb_build_object('can', false); end if;
  select * into w from tl_who(me);
  if public.is_admin() then
    if p_lesson is not null then
      select * into l from tl_lessons where id = p_lesson;
      if found then perform tl_settle(l.id, me); cur := tl_json(l, me); end if;
    end if;
  else
    select * into l from tl_lessons where year = w.year and grade = w.grade and class_no = w.class_no and state = 'open' and day = tl_today();
    if found then perform tl_settle(l.id, me); cur := tl_json(l, me); end if;
    for l in select * from tl_lessons where year = w.year and grade = w.grade and class_no = w.class_no and state <> 'draft'
        and not (state = 'open' and day = tl_today()) and day > tl_today() - 30 order by open_at desc limit 8 loop
      perform tl_settle(l.id, me);
      j := tl_json(l, me);
      if (select count(*) from jsonb_each(j -> 'marks') x where x.value ->> 'done' is not null) < jsonb_array_length(l.steps) then past := past || j; end if;
    end loop;
  end if;
  return jsonb_build_object('can', true, 'admin', public.is_admin(), 'open', tl_set('open'), 'nick', public.nick_of(me),
    'grade', w.grade, 'class_no', w.class_no, 'lesson', cur, 'past', past);
end $$;

-- 활동을 열 때: 그 순간까지의 기록을 적어 둬요
create or replace function public.tl_open(p_lesson uuid, p_step int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons := tl_enter(p_lesson); s jsonb := l.steps -> (p_step - 1); me text := tl_email();
begin
  if p_step < 1 or s is null then raise exception 'TL_BAD'; end if;
  perform tl_settle(l.id, me);                            -- 수업을 연 뒤에 이미 끝냈다면 그것부터 세요
  insert into tl_marks as k (lesson_id, step, email, user_id, grade, class_no, student_no, opened_at, base)
    select l.id, p_step, me, auth.uid(), w.grade, w.class_no, w.student_no, now(), tl_base(auth.uid(), s ->> 'app', s ->> 'ref') from tl_who(me) w
    on conflict (lesson_id, step, email) do update set opened_at = coalesce(k.opened_at, now()), base = coalesce(k.base, excluded.base) where k.done_at is null;
  return tl_json(l, me);
end $$;

-- 돌아왔을 때: 새 기록이 있는지 확인해요
create or replace function public.tl_check(p_lesson uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons := tl_enter(p_lesson);
begin
  perform tl_settle(l.id, tl_email());
  return tl_json(l, tl_email());
end $$;

-- 기록을 못 찾을 때: 연 지 3분이 지나면 학생이 직접 표시해요 (선생님 화면에는 '직접 표시')
create or replace function public.tl_self(p_lesson uuid, p_step int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons := tl_enter(p_lesson); me text := tl_email(); m tl_marks;
begin
  perform tl_settle(l.id, me);
  select * into m from tl_marks where lesson_id = l.id and step = p_step and email = me for update;
  if not found or m.opened_at is null then raise exception 'TL_FIRST'; end if;
  if m.done_at is null then
    if m.opened_at > now() - interval '3 minutes' then raise exception 'TL_SOON'; end if;
    update tl_marks set done_at = now(), via = 'self' where lesson_id = l.id and step = p_step and email = me;
  end if;
  return tl_json(l, me);
end $$;

-- MYeVerse 첫 화면 카드: 지금 열린 수업이 없거나 볼 수 없으면 null
create or replace function public.tl_front() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare w record; me text := tl_email();
begin
  if not tl_can() then return null; end if;
  if public.is_admin() then
    return (select jsonb_build_object('admin', true, 'shown', tl_set('open'), 'lessons', jsonb_agg(jsonb_build_object('id', l.id, 'grade', l.grade, 'class_no', l.class_no, 'title', l.title) order by l.grade, l.class_no))
      from tl_lessons l where l.state = 'open' and l.day = tl_today() having count(*) > 0);
  end if;
  select * into w from tl_who(me);
  return (select jsonb_build_object('title', l.title, 'n', jsonb_array_length(l.steps),
      'done', (select count(*) from tl_marks m where m.lesson_id = l.id and m.email = me and m.done_at is not null))
    from tl_lessons l where l.year = w.year and l.grade = w.grade and l.class_no = w.class_no and l.state = 'open' and l.day = tl_today());
end $$;

-- 4) 선생님이 부르는 함수
-- 마치는 것을 잊은 수업은 그날 밤 12시에 닫힌 것으로 해요
create or replace function public.tl_sweep() returns void
language sql volatile security definer set search_path = public as $$
  update tl_lessons set state = 'closed', close_at = (day + 1)::timestamp at time zone 'Asia/Seoul', updated_at = now() where state = 'open' and day < tl_today()
$$;

-- 지난 수업은 최근 30일 것만, p_all이면 올해 것 모두
create or replace function public.tl_t_home(p_all boolean default false) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare y int := tl_year();
begin
  perform tl_admin(); perform tl_sweep();
  return jsonb_build_object('open', tl_set('open'), 'year', y, 'today', tl_today(),
    'years', (select jsonb_agg(v order by v) from (select y as v union select distinct left(email, 4)::int from roster where email ~ '^20\d{7}@' and left(email, 4)::int > y) a),
    'classes', coalesce((select jsonb_agg(c order by c ->> 'year', c ->> 'grade', c ->> 'class_no') from (
      select jsonb_build_object('year', left(email, 4)::int, 'grade', grade, 'class_no', class_no, 'n', count(*)) c from roster
      where email ~ '^20\d{7}@' and grade is not null and class_no is not null group by left(email, 4), grade, class_no) a), '[]'),
    'lessons', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'year', l.year, 'grade', l.grade, 'class_no', l.class_no, 'title', l.title, 'note', l.note,
        'steps', l.steps, 'state', l.state, 'day', l.day, 'finished', d.n,
        'size', (select count(*) from roster r where r.grade = l.grade and r.class_no = l.class_no and left(r.email, 4) = l.year::text)) order by coalesce(l.open_at, l.created_at) desc)
      from tl_lessons l left join lateral (select count(*) n from (select m.email from tl_marks m where m.lesson_id = l.id and m.done_at is not null and not public.is_admin_email(m.email)
        group by m.email having count(*) = jsonb_array_length(l.steps)) q) d on true
      where l.year >= y and (l.state <> 'closed' or coalesce(p_all, false) or l.day > tl_today() - 30)), '[]'));
end $$;

-- 작년 수업 (활동 구성만 복사해 쓰려고)
create or replace function public.tl_t_old() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform tl_admin();
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'year', year, 'grade', grade, 'class_no', class_no, 'title', title, 'note', note, 'steps', steps, 'day', day) order by created_at desc)
    from (select * from tl_lessons where year < tl_year() and state = 'closed' order by created_at desc limit 200) l), '[]');
end $$;

-- 만들기와 고치기. p = {id?, year, classes:[[학년, 반]…], title, note, steps}. 고치기는 아직 열지 않은 수업만
create or replace function public.tl_t_save(p jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare st jsonb; c jsonb; out jsonb := '[]'; v uuid; y int := (p ->> 'year')::int; t text := btrim(coalesce(p ->> 'title', '')); nt text := btrim(coalesce(p ->> 'note', ''));
begin
  perform tl_admin();
  select jsonb_agg(jsonb_build_object('app', e ->> 'app', 'ref', e ->> 'ref', 'title', left(btrim(e ->> 'title'), 120), 'min', greatest(1, least(60, (e ->> 'min')::numeric::int))) order by o) into st
    from jsonb_array_elements(p -> 'steps') with ordinality x(e, o)
    where e ->> 'app' in ('lab','metro','escape','g2','xray','pattern','listen','read','know') and e ->> 'ref' ~ '^[A-Za-z0-9_:.\-]{1,80}$' and btrim(coalesce(e ->> 'title', '')) <> '';
  if st is null or jsonb_array_length(st) <> jsonb_array_length(p -> 'steps') or jsonb_array_length(st) > 5
    or length(t) not between 1 and 60 or length(nt) > 120 or y not between tl_year() and tl_year() + 1 or jsonb_array_length(p -> 'classes') not between 1 and 20 then raise exception 'TL_BAD'; end if;
  if p ->> 'id' is not null then
    c := p -> 'classes' -> 0;
    update tl_lessons set year = y, grade = (c ->> 0)::int, class_no = (c ->> 1)::int, title = t, note = nt, steps = st, updated_at = now()
      where id = (p ->> 'id')::uuid and state = 'draft' returning id into v;
    if v is null then raise exception 'TL_NONE'; end if;
    return jsonb_build_array(v);
  end if;
  for c in select value from jsonb_array_elements(p -> 'classes') loop
    insert into tl_lessons (owner, year, grade, class_no, title, note, steps) values (tl_email(), y, (c ->> 0)::int, (c ->> 1)::int, t, nt, st) returning id into v;
    out := out || to_jsonb(v);
  end loop;
  return out;
end $$;

-- 열기('open')와 마치기('closed'). 그 반에 이미 열린 수업이 있으면 TL_BUSY, p_force면 그 수업을 마치고 열어요
create or replace function public.tl_t_state(p_lesson uuid, p_to text, p_force boolean default false) returns void
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons;
begin
  perform tl_admin(); perform tl_sweep();
  select * into l from tl_lessons where id = p_lesson for update;
  if not found then raise exception 'TL_NONE'; end if;
  if p_to = 'closed' then
    perform tl_settle(l.id, null);
    update tl_lessons set state = 'closed', close_at = now(), updated_at = now() where id = l.id and state = 'open';
  elsif p_to = 'open' then
    if l.state = 'open' then return; end if;
    if l.state = 'closed' and l.day <> tl_today() then raise exception 'TL_OLD'; end if;   -- 다시 열기는 그날만
    if exists (select 1 from tl_lessons where year = l.year and grade = l.grade and class_no = l.class_no and state = 'open') then
      if not coalesce(p_force, false) then raise exception 'TL_BUSY'; end if;
      update tl_lessons set state = 'closed', close_at = now(), updated_at = now() where year = l.year and grade = l.grade and class_no = l.class_no and state = 'open';
    end if;
    update tl_lessons set state = 'open', day = tl_today(), open_at = coalesce(open_at, now()), close_at = null, updated_at = now() where id = l.id;
  else raise exception 'TL_BAD'; end if;
end $$;

-- 지우기는 아직 열지 않은 수업만 (학생 기록이 있는 수업은 지우지 않아요)
create or replace function public.tl_t_remove(p_lesson uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
begin perform tl_admin(); delete from tl_lessons where id = p_lesson and state = 'draft' and open_at is null; end $$;

-- 새 기록 확인은 여러 화면이 함께 물어도 8초에 한 번만
create or replace function public.tl_fresh(p_lesson uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update tl_lessons set settled_at = now() where id = p_lesson and open_at is not null and (settled_at is null or settled_at < now() - interval '8 seconds');
  if found then perform tl_settle(p_lesson, null); end if;
end $$;

create or replace function public.tl_t_board(p_lesson uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons;
begin
  perform tl_admin(); perform tl_sweep(); perform tl_fresh(p_lesson);
  select * into l from tl_lessons where id = p_lesson;
  if not found then raise exception 'TL_NONE'; end if;
  return tl_json(l, '') || jsonb_build_object('state', l.state, 'year', l.year, 'now', now(), 'students', coalesce((
    select jsonb_agg(jsonb_build_object('email', s.email, 'no', coalesce(k.student_no, w.student_no), 'name', coalesce(w.name, split_part(s.email, '@', 1)), 'nick', public.nick_of(s.email), 'marks', coalesce(k.j, '{}'))
        order by coalesce(k.student_no, w.student_no), s.email)
    from (select r.email from roster r where r.grade = l.grade and r.class_no = l.class_no and left(r.email, 4) = l.year::text
          union select m.email from tl_marks m where m.lesson_id = l.id) s
    cross join lateral tl_who(s.email) w
    left join lateral (select max(m.student_no) student_no, jsonb_object_agg(m.step, jsonb_build_object('opened', m.opened_at, 'done', m.done_at, 'via', m.via, 'score', m.score, 'total', m.total)) j
      from tl_marks m where m.lesson_id = l.id and m.email = s.email) k on true
    where not public.is_admin_email(s.email)), '[]'));
end $$;

-- 칠판: 사람 수만 (이름과 이메일은 보내지 않아요)
create or replace function public.tl_t_wall(p_lesson uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons;
begin
  perform tl_admin(); perform tl_fresh(p_lesson);
  select * into l from tl_lessons where id = p_lesson;
  if not found then raise exception 'TL_NONE'; end if;
  return (tl_json(l, '') - 'marks') || jsonb_build_object('counts', (select jsonb_agg((select count(*) from tl_marks m where m.lesson_id = l.id and m.step = g and m.done_at is not null and not public.is_admin_email(m.email)) order by g)
    from generate_series(1, jsonb_array_length(l.steps)) g));
end $$;

-- 선생님이 직접 표시하거나(true) 지워요(false). 앱 기록으로 끝난 칸을 지우면 지금부터 새로 한 것만 세요
create or replace function public.tl_t_mark(p_lesson uuid, p_step int, p_email text, p_done boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
declare l tl_lessons; s jsonb; em text := lower(p_email); uid uuid;
begin
  perform tl_admin();
  select * into l from tl_lessons where id = p_lesson and open_at is not null;
  s := l.steps -> (p_step - 1);
  if l.id is null or p_step < 1 or s is null then raise exception 'TL_BAD'; end if;
  if not exists (select 1 from roster where email = em) and not exists (select 1 from tl_marks where lesson_id = l.id and email = em) then raise exception 'TL_BAD'; end if;
  select id into uid from auth.users where email = em;
  if p_done then
    insert into tl_marks as k (lesson_id, step, email, user_id, grade, class_no, student_no, done_at, via)
      select l.id, p_step, em, uid, w.grade, w.class_no, w.student_no, now(), 'teacher' from tl_who(em) w
      on conflict (lesson_id, step, email) do update set done_at = now(), via = 'teacher', score = null, total = null where k.done_at is null;
  else
    update tl_marks k set done_at = null, score = null, total = null, via = null,
        opened_at = case when k.via = 'auto' then now() else k.opened_at end,
        base = case when k.via = 'auto' then tl_base(k.user_id, s ->> 'app', s ->> 'ref') else k.base end
      where lesson_id = l.id and step = p_step and email = em and done_at is not null;
    delete from tl_marks where lesson_id = l.id and step = p_step and email = em and done_at is null and opened_at is null;
  end if;
end $$;

-- 학생에게 보일지 정하기
create or replace function public.tl_t_show(p_open boolean) returns boolean
language plpgsql volatile security definer set search_path = public as $$
begin
  perform tl_admin();
  insert into tl_settings (key, value) values ('open', to_jsonb(coalesce(p_open, false))) on conflict (key) do update set value = excluded.value, updated_at = now();
  return tl_set('open');
end $$;

-- 만들기 화면의 Lesson Lab 세트 이름 (본문과 문제는 보내지 않아요)
create or replace function public.tl_t_lab() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform tl_admin();
  return coalesce((select jsonb_agg(jsonb_build_array(s ->> 'id', l.grade, l.lesson, s ->> 'title') order by l.grade, l.lesson, o)
    from ll_lessons l, jsonb_array_elements(l.data -> 'sets') with ordinality x(s, o) where s ->> 'cat' not in ('gpoint', 'more')), '[]');
end $$;

-- 5) 권한: 모두 막고, 화면이 쓰는 함수만 로그인한 사람에게 열어요
do $$ declare f record; begin
  for f in select p.oid::regprocedure as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'tl\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('tl_home','tl_open','tl_check','tl_self','tl_front') or f.proname like 'tl\_t\_%' then
      execute format('grant execute on function %s to authenticated', f.sig);
    end if;
  end loop;
end $$;
