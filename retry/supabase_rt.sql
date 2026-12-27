-- MY Second Try (오답 모아 풀기) 표와 함수 (2026-12-27, Claude)
-- Supabase 대시보드 → SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전해요. 있는 자료를 지우지 않아요.
-- 다른 앱의 기록은 읽기만 해요. 이 앱에서 푼 결과는 rt_ 표에만 남고, 다른 앱의 점수·메달·XP는 바뀌지 않아요.
--   R 독서 여권 퀴즈 · K 지식 여권 퀴즈 · G 문법 문제 · B Brain Up 문제
-- 규칙: 어제까지 틀린 문제만 나와요. 한 문제는 하루 한 번. 맞히면 3일 뒤에 한 번 더, 또 맞히면 졸업. 틀리면 내일 다시.

-- 1) 표
create table if not exists public.rt_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
insert into public.rt_settings (key, value) values ('open', 'false'), ('allow_external', 'false'), ('daily', '10') on conflict (key) do nothing;

create table if not exists public.rt_state (          -- 학생 × 문제
  user_id    uuid not null references auth.users(id) on delete cascade,
  email      text not null,
  key        text not null,                            -- 'R:책:번호' 'K:글:번호' 'G:문제' 'B:문제'
  step       int  not null default 0 check (step between 0 and 2),   -- 0 다시 풀기 · 1 한 번 맞힘 · 2 졸업
  due        date not null,
  tries      int  not null default 0,
  ok_n       int  not null default 0,
  last_ok    boolean not null default false,
  last_given text,
  last_at    timestamptz not null default now(),
  done_at    timestamptz,
  primary key (user_id, key)
);
create index if not exists rt_state_email_idx on public.rt_state (email);

create table if not exists public.rt_days (           -- 학생 × 날짜
  user_id uuid not null references auth.users(id) on delete cascade,
  email   text not null,
  day     date not null,
  n       int not null default 0,
  ok      int not null default 0,
  done    int not null default 0,                      -- 그날 졸업한 문제
  last_at timestamptz not null default now(),
  primary key (user_id, day)
);
create index if not exists rt_days_day_idx on public.rt_days (day);

alter table public.rt_settings enable row level security;
alter table public.rt_state    enable row level security;
alter table public.rt_days     enable row level security;
revoke all on public.rt_settings, public.rt_state, public.rt_days from anon, authenticated;
grant select, insert, update on public.rt_settings to authenticated;
grant select on public.rt_state, public.rt_days to authenticated;
drop policy if exists rt_set_read on public.rt_settings;
create policy rt_set_read on public.rt_settings for select to authenticated using (public.is_admin());
drop policy if exists rt_set_ins on public.rt_settings;
create policy rt_set_ins on public.rt_settings for insert to authenticated with check (public.is_admin());
drop policy if exists rt_set_upd on public.rt_settings;
create policy rt_set_upd on public.rt_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists rt_state_read on public.rt_state;
create policy rt_state_read on public.rt_state for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists rt_days_read on public.rt_days;
create policy rt_days_read on public.rt_days for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- 2) 도우미 (학생이 직접 부를 수 없어요)
create or replace function public.rt_today() returns date language sql stable as $$ select (now() at time zone 'Asia/Seoul')::date $$;
create or replace function public.rt_set(k text) returns jsonb language sql stable security definer set search_path = public as $$ select value from rt_settings where key = k $$;

create or replace function public.rt_can() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (public.is_admin() or (rt_set('open') = 'true'::jsonb
    and (lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr' or coalesce(rt_set('allow_external') = 'true'::jsonb, false))))
$$;
create or replace function public.rt_guard() returns uuid
language plpgsql stable security definer set search_path = public as $$
begin if not rt_can() then raise exception 'RT_CLOSED'; end if; return auth.uid(); end $$;

-- 한 학생이 지금 틀린 채로 둔 문제 (가장 최근에 푼 결과 기준, 어제까지)
create or replace function public.rt_items(u uuid) returns table (key text, src text, ref text, no int, at timestamptz)
language sql stable security definer set search_path = public as $$
  with lim as (select rt_today()::timestamp at time zone 'Asia/Seoul' t),
  r as (select distinct on (book_id) book_id, answers, submitted_at from quiz_attempts where user_id = u order by book_id, submitted_at desc),
  k as (select distinct on (book_id) book_id, answers, submitted_at from r2_quiz_attempts where user_id = u order by book_id, submitted_at desc)
  select 'R:' || q.book_id || ':' || q.no, 'R', q.book_id, q.no, r.submitted_at
    from r join books b on b.id = r.book_id and b.published join quiz_questions q on q.book_id = r.book_id, lim
    where r.submitted_at < lim.t and (r.answers ->> q.no::text) is distinct from (q.choices ->> (q.answer - 1))
  union all
  select 'K:' || q.book_id || ':' || q.no, 'K', q.book_id, q.no, k.submitted_at
    from k join r2_books b on b.id = k.book_id and b.published join r2_quiz_questions q on q.book_id = k.book_id, lim
    where k.submitted_at < lim.t and (k.answers ->> q.no::text) is distinct from (q.choices ->> (q.answer - 1))
  union all
  select 'G:' || q.id, 'G', q.id::text, null, coalesce(p.last_at, p.due_at)
    from mg_progress p join mg_questions q on q.id = p.question_id and q.active join mg_topics t on t.code = q.topic_code and t.active, lim
    where p.user_id = u and p.wrong_n > 0 and p.box = 0 and coalesce(p.last_at, p.due_at) < lim.t
  union all
  select 'B:' || q.id, 'B', q.id::text, null, s.last_at
    from bu_qstate s join bu_questions q on q.id = s.qid and q.active, lim
    where s.user_id = u and not s.last_ok and s.last_at < lim.t
$$;

-- 아직 졸업하지 않은 문제와 다음에 풀 날. 졸업한 뒤 원래 앱에서 또 틀리면 처음부터 다시 나와요
create or replace function public.rt_open(u uuid) returns table (key text, src text, ref text, no int, at timestamptz, step int, due date, tries int)
language sql stable security definer set search_path = public as $$
  select i.key, i.src, i.ref, i.no, i.at,
         case when s.last_at > i.at then s.step else 0 end,
         case when s.last_at > i.at then s.due else rt_today() end,
         coalesce(s.tries, 0)
  from rt_items(u) i left join rt_state s on s.user_id = u and s.key = i.key
  where not coalesce(s.step = 2 and s.last_at > i.at, false)
$$;

-- 문제 모양 만들기 (정답은 절대 넣지 않아요)
create or replace function public.rt_question(p_src text, p_ref text, p_no int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare o jsonb;
begin
  if p_src = 'R' then
    select jsonb_build_object('type', 'mc', 'prompt', q.question, 'title', b.title, 'level', b.cefr, 'ref', b.id,
      'choices', (select jsonb_agg(c order by random()) from jsonb_array_elements_text(q.choices) c)) into o
      from quiz_questions q join books b on b.id = q.book_id where q.book_id = p_ref and q.no = p_no;
  elsif p_src = 'K' then
    select jsonb_build_object('type', 'mc', 'prompt', q.question, 'title', b.title, 'level', b.cefr, 'ref', b.id,
      'choices', (select jsonb_agg(c order by random()) from jsonb_array_elements_text(q.choices) c)) into o
      from r2_quiz_questions q join r2_books b on b.id = q.book_id where q.book_id = p_ref and q.no = p_no;
  elsif p_src = 'G' then
    select jsonb_build_object('type', q.qtype, 'prompt', q.prompt, 'title', t.title, 'ref', t.code,
      'choices', case q.qtype
        when 'mc' then (select jsonb_agg(c order by random()) from jsonb_array_elements_text(q.choices) c)
        when 'order' then (select jsonb_agg(w order by random()) from regexp_split_to_table(trim(split_part(q.answer, '|', 1)), '\s+') w) end) into o
      from mg_questions q join mg_topics t on t.code = q.topic_code where q.id = p_ref::int;
  elsif p_src = 'B' then
    select jsonb_build_object('type', q.qtype, 'prompt', q.question, 'title', q.category, 'ko', case when q.lang = 'en' then q.ko end,
      'choices', case when q.qtype = 'mc' then (select jsonb_agg(c order by random()) from unnest(q.choices) c) end) into o
      from bu_questions q where q.id = p_ref::bigint;
  end if;
  return o;
end $$;

-- 채점: {ok, answer, explain, gold}
create or replace function public.rt_check(u uuid, p_src text, p_ref text, p_no int, p_given text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare a text; e text; okb boolean := false; gold boolean := true; g mg_questions; b bu_questions;
begin
  if p_src = 'R' then
    select choices ->> (answer - 1) into a from quiz_questions where book_id = p_ref and no = p_no;
    okb := a = p_given;
    select coalesce(bool_or(score = total), false) into gold from quiz_attempts where user_id = u and book_id = p_ref;
  elsif p_src = 'K' then
    select choices ->> (answer - 1) into a from r2_quiz_questions where book_id = p_ref and no = p_no;
    okb := a = p_given;
    select coalesce(bool_or(score = total), false) into gold from r2_quiz_attempts where user_id = u and book_id = p_ref;
  elsif p_src = 'G' then
    select * into g from mg_questions where id = p_ref::int;
    okb := mg_check(g.qtype, g.answer, coalesce(p_given, '')); a := replace(g.answer, '|', ' / '); e := g.explanation;
  else
    select * into b from bu_questions where id = p_ref::bigint;
    if b.qtype = 'mc' then
      okb := exists (select 1 from regexp_split_to_table(replace(b.answer, ' ', ''), '[|]') i where b.choices[i::int] = p_given);
      a := (select string_agg(b.choices[i::int], ' / ') from regexp_split_to_table(replace(b.answer, ' ', ''), '[|]') i);
    else
      okb := exists (select 1 from regexp_split_to_table(b.answer, '[|]') x where bu_norm(x) <> '' and bu_norm(x) = bu_norm(p_given));
      a := split_part(b.answer, '|', 1);
    end if;
    e := b.explain;
  end if;
  return jsonb_build_object('ok', coalesce(okb, false), 'answer', a, 'explain', e, 'gold', gold);
end $$;

-- 3) 학생 화면
create or replace function public.rt_home() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); em text := lower(coalesce(auth.jwt() ->> 'email', '')); d date := rt_today(); o jsonb;
begin
  if u is null then return null; end if;
  if not rt_can() then return jsonb_build_object('can', false, 'admin', false); end if;
  with q as (select src, count(*) n, count(*) filter (where due <= d) ready, count(*) filter (where step = 1) again, min(due) filter (where due > d) nxt from rt_open(u) group by src)
  select jsonb_build_object('can', true, 'admin', is_admin(), 'open', rt_set('open') = 'true'::jsonb, 'nick', nick_of(em), 'today', d,
    'daily', coalesce((rt_set('daily'))::int, 10),
    'srcs', (select coalesce(jsonb_object_agg(src, jsonb_build_object('n', n, 'ready', ready, 'again', again)), '{}') from q),
    'next', (select min(nxt) from q),
    'graduated', (select count(*) from rt_state where user_id = u and step = 2),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'n', n, 'ok', ok, 'done', done) order by day), '[]') from rt_days where user_id = u and day > d - 60),
    'others', jsonb_build_object(
      'wordforest', (select count(*) from ds_progress p, jsonb_each(coalesce(p.data -> 'words', '{}')) w
                     where p.id like replace(replace(em, '\', '\\'), '_', '\_') || '|%' and coalesce((w.value ->> 'w')::int, 0) > 0 and coalesce((w.value ->> 'b')::int, 0) < 4),
      'wordarcade', (select count(*) from wa_wordstat where user_id = u and not last_ok),
      'sentence',   (select count(*) from sg_progress p, jsonb_object_keys(coalesce(p.data -> 'wrong', '{}')) where p.user_id = u),
      'steps',      (select count(*) from bs_progress p, jsonb_object_keys(coalesce(p.data -> 'wrong', '{}')) where p.user_id = u),
      'boost',      (select count(*) from bb_progress p, jsonb_object_keys(coalesce(p.data -> 'wrong', '{}')) where p.user_id = u),
      'xray',       (select count(*) from sx_progress p, jsonb_object_keys(coalesce(p.data -> 'wrong', '{}')) where p.user_id = u))) into o;
  return o;
end $$;

-- 풀 문제 묶음: 한 번 맞힌 문제를 먼저, 그다음 앱을 번갈아 섞어요
create or replace function public.rt_play(p_src text default null, p_n int default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := rt_guard(); lim int := least(greatest(coalesce(p_n, (rt_set('daily'))::int, 10), 1), 30);
begin
  return (
    with o as (select * from rt_open(u) where due <= rt_today() and (p_src is null or src = p_src)),
    m as (select *, row_number() over (partition by src order by step desc, random()) rn from o),
    x as (select * from m order by step desc, rn, random() limit lim)
    select coalesce(jsonb_agg(jsonb_build_object('key', key, 'src', src, 'step', step, 'tries', tries) || rt_question(src, ref, no) order by step desc, rn, random()), '[]') from x
    where rt_question(src, ref, no) is not null);
end $$;

create or replace function public.rt_answer(p_key text, p_given text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := rt_guard(); em text := lower(auth.jwt() ->> 'email'); d date := rt_today(); s rt_state; i record; c jsonb; okb boolean; st int; g text := left(coalesce(p_given, ''), 500);
begin
  perform pg_advisory_xact_lock(hashtextextended(u::text || p_key, 7));
  select * into s from rt_state where user_id = u and key = p_key;
  -- 저장은 됐는데 답을 못 받은 경우: 같은 답을 다시 보내면 같은 결과를 돌려줘요
  if s.key is not null and (s.last_at at time zone 'Asia/Seoul')::date = d then
    if s.last_given is distinct from g then raise exception 'RT_TODAY'; end if;
    select * into i from rt_items(u) where key = p_key;
    if i.key is null then raise exception 'RT_GONE'; end if;
    c := rt_check(u, i.src, i.ref, i.no, g); okb := s.last_ok; st := s.step;
  else
    select * into i from rt_open(u) where key = p_key;
    if i.key is null then raise exception 'RT_GONE'; end if;
    if i.due > d then raise exception 'RT_TODAY'; end if;
    c := rt_check(u, i.src, i.ref, i.no, g); okb := (c ->> 'ok')::boolean; st := case when okb then i.step + 1 else 0 end;
    insert into rt_state as t (user_id, email, key, step, due, tries, ok_n, last_ok, last_given, last_at, done_at)
      values (u, em, p_key, st, d + case when okb then 3 else 1 end, 1, okb::int, okb, g, now(), case when st = 2 then now() end)
      on conflict (user_id, key) do update set step = excluded.step, due = excluded.due, tries = t.tries + 1, ok_n = t.ok_n + okb::int,
        last_ok = okb, last_given = g, last_at = now(), done_at = excluded.done_at;
    insert into rt_days as t (user_id, email, day, n, ok, done) values (u, em, d, 1, okb::int, (st = 2)::int)
      on conflict (user_id, day) do update set n = t.n + 1, ok = t.ok + okb::int, done = t.done + (st = 2)::int, last_at = now();
  end if;
  -- 읽기 퀴즈는 금메달을 받기 전이면 틀렸을 때 정답을 알려 주지 않아요 (다시 읽고 내일 풀기)
  return jsonb_build_object('ok', okb, 'step', st, 'due', d + case when okb then 3 else 1 end, 'explain', c -> 'explain',
    'answer', case when okb or (c ->> 'gold')::boolean then c -> 'answer' end, 'reread', not okb and i.src in ('R', 'K'));
end $$;

create or replace function public.rt_list(p_src text default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid := rt_guard();
begin
  return (select coalesce(jsonb_agg((jsonb_build_object('key', key, 'src', src, 'step', step, 'due', due, 'tries', tries, 'at', at) || rt_question(src, ref, no)) - 'choices' order by due, at desc), '[]')
          from (select * from rt_open(u) where p_src is null or src = p_src order by due, at desc limit 300) x);
end $$;

-- 4) 교사 화면
create or replace function public.rt_teacher(p_from date, p_to date) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'RT_ADMIN'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('email', lower(r.email), 'name', r.name, 'grade', r.grade, 'class_no', r.class_no, 'student_no', r.student_no, 'nick', nick_of(r.email),
      'left', coalesce(o.c, '{}'), 'graduated', coalesce(s.g, 0), 'n', coalesce(w.n, 0), 'ok', coalesce(w.ok, 0), 'done', coalesce(w.done, 0), 'days', coalesce(w.days, 0), 'last', w.last)
      order by r.grade, r.class_no, r.student_no), '[]')
    from roster r
    left join lateral (select id from profiles where lower(email) = lower(r.email) limit 1) p on true
    left join lateral (select jsonb_object_agg(src, n) c from (select src, count(*) n from rt_open(p.id) group by src) z) o on p.id is not null
    left join lateral (select count(*) g from rt_state where email = lower(r.email) and step = 2) s on true
    left join lateral (select sum(n) n, sum(ok) ok, sum(done) done, count(*) days, max(last_at) last from rt_days where email = lower(r.email) and day between p_from and p_to) w on true
    where not is_admin_email(r.email));
end $$;

-- 한 학생의 남은 오답 (정답 포함)
create or replace function public.rt_teacher_student(p_email text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare u uuid;
begin
  if not is_admin() then raise exception 'RT_ADMIN'; end if;
  select id into u from profiles where lower(email) = lower(p_email) limit 1;
  return (select coalesce(jsonb_agg((jsonb_build_object('key', key, 'src', src, 'step', step, 'due', due, 'tries', tries, 'at', at, 'answer', rt_check(u, src, ref, no, '') -> 'answer') || rt_question(src, ref, no)) - 'choices' order by src, at desc), '[]')
          from (select * from rt_open(u) order by at desc limit 300) x);
end $$;

-- 여러 학생이 함께 틀린 문제 (수업에서 다시 다루기 좋아요)
create or replace function public.rt_teacher_top(p_src text, p_grade int default null, p_class int default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'RT_ADMIN'; end if;
  return (
    with st as (select p.id from roster r join profiles p on lower(p.email) = lower(r.email) where not is_admin_email(r.email) and (p_grade is null or r.grade = p_grade) and (p_class is null or r.class_no = p_class)),
    t as (select o.key, o.src, o.ref, o.no, count(*) n from st cross join lateral rt_open(st.id) o where o.src = p_src group by 1, 2, 3, 4 having count(*) >= 2 order by count(*) desc, o.key limit 40)
    select coalesce(jsonb_agg((jsonb_build_object('key', key, 'src', src, 'n', n, 'answer', rt_check(null, src, ref, no, '') -> 'answer', 'explain', rt_check(null, src, ref, no, '') -> 'explain') || rt_question(src, ref, no)) order by n desc, key), '[]') from t);
end $$;

-- 5) 권한
revoke all on function public.rt_today(), public.rt_set(text), public.rt_can(), public.rt_guard(), public.rt_items(uuid), public.rt_open(uuid), public.rt_question(text, text, int), public.rt_check(uuid, text, text, int, text),
  public.rt_home(), public.rt_play(text, int), public.rt_answer(text, text), public.rt_list(text), public.rt_teacher(date, date), public.rt_teacher_student(text), public.rt_teacher_top(text, int, int) from public, anon, authenticated;
grant execute on function public.rt_home(), public.rt_play(text, int), public.rt_answer(text, text), public.rt_list(text), public.rt_teacher(date, date), public.rt_teacher_student(text), public.rt_teacher_top(text, int, int) to authenticated;
