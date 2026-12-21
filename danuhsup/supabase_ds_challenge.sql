-- MY Word Forest · 단어숲 — 영어 어휘 챌린지 (경시대회)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. (여러 번 실행해도 안전해요)
-- 먼저 필요한 것: cloze/supabase_cloze.sql (cz_me, cz_school, ds_users), 독서 여권의 public.is_admin().
--
-- 공정성 규칙
--   · 문제와 정답은 ds_challenges 에 함께 있고, 학생은 이 표를 직접 읽을 수 없어요. 함수가 정답을 뺀 문제만 보내요.
--   · 시작·제출 시각과 걸린 시간은 서버 시계로 재요. 채점도 서버에서 해요.
--   · 응시는 한 번. 종료 시각이 지나면 저장된 답으로 자동 제출돼요.
--   · 순위 = 맞은 수 많은 순 → 걸린 시간 짧은 순(0.1초 단위). 둘 다 같으면 공동 순위. 순위·정답은 종료 후에만 보여요.
-- 접두어: ds_ch

create table if not exists public.ds_challenges (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (length(title) between 1 and 80),
  grade      int  not null check (grade between 1 and 3),
  classes    int[] not null default '{}',            -- 비어 있으면 학년 전체
  config     jsonb not null default '{}',            -- 단어장 이름, 유형별 문제 수 (학생 화면에도 보여요)
  questions  jsonb not null default '[]',            -- [{id, t, p, opts, a, acc, w}] 정답 포함 → 관리자만
  start_at   timestamptz not null,
  end_at     timestamptz not null,
  status     text not null default 'draft' check (status in ('draft', 'open')),
  created_by text not null default public.cz_me(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_at > start_at)
);

create table if not exists public.ds_ch_entries (
  id           uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.ds_challenges (id) on delete cascade,
  email        text not null,
  name         text not null default '',
  grade        int, class_no int, number int,
  started_at   timestamptz not null default clock_timestamp(),
  submitted_at timestamptz,
  auto         boolean not null default false,       -- 종료 시각에 자동 제출됨
  answers      jsonb not null default '{}',          -- {문제 id: 답}
  score        int, total int,
  elapsed_ms   int,
  unique (challenge_id, email)
);
create index if not exists ds_ch_entries_email_idx on public.ds_ch_entries (email);

alter table public.ds_challenges enable row level security;
alter table public.ds_ch_entries enable row level security;
revoke all on public.ds_challenges, public.ds_ch_entries from anon, authenticated;
grant select, insert, update, delete on public.ds_challenges to authenticated;
grant select, delete on public.ds_ch_entries to authenticated;

-- 표를 직접 읽고 쓰는 것은 관리자(교사)만. 학생은 아래 함수로만.
drop policy if exists ds_ch_admin on public.ds_challenges;
create policy ds_ch_admin on public.ds_challenges for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists ds_ch_ent_read on public.ds_ch_entries;
create policy ds_ch_ent_read on public.ds_ch_entries for select to authenticated using (public.is_admin());
drop policy if exists ds_ch_ent_del on public.ds_ch_entries;
create policy ds_ch_ent_del on public.ds_ch_entries for delete to authenticated using (public.is_admin());

-- 이미 응시한 학생이 있으면 문제·대상·시작 시각은 못 바꿔요. 끝난 뒤에는 종료 시각도 못 바꿔요(정답이 공개됐으므로).
create or replace function public.ds_ch_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if exists (select 1 from ds_ch_entries e where e.challenge_id = old.id) then
    if new.questions is distinct from old.questions or new.start_at is distinct from old.start_at
       or new.grade is distinct from old.grade or new.classes is distinct from old.classes
       or new.status is distinct from old.status then
      raise exception 'HAS_ENTRIES';
    end if;
    if new.end_at is distinct from old.end_at and clock_timestamp() > old.end_at then
      raise exception 'ENDED';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists ds_ch_guard on public.ds_challenges;
create trigger ds_ch_guard before update on public.ds_challenges for each row execute function public.ds_ch_guard();

-- 주관식 비교용: 대소문자, 앞뒤·겹친 빈칸, 굽은 따옴표, 붙임표(-)와 띄어쓰기 차이는 무시. 철자는 정확해야 해요.
create or replace function public.ds_ch_norm(p text) returns text
language sql immutable as $$
  select btrim(regexp_replace(translate(lower(coalesce(p, '')), '’‘`´-‐–', '''''''''   '), '\s+', ' ', 'g'))
$$;

create or replace function public.ds_ch_ok(q jsonb, ans text) returns boolean
language sql immutable as $$
  select case
    when coalesce(ans, '') = '' then false
    when jsonb_typeof(q -> 'opts') = 'array' then ans = q ->> 'a'
    else exists (select 1 from jsonb_array_elements_text(q -> 'acc') x where ds_ch_norm(x) = ds_ch_norm(ans))
  end
$$;
alter function public.ds_ch_ok(jsonb, text) set search_path = public;

create or replace function public.ds_ch_score(qs jsonb, ans jsonb) returns int
language sql immutable set search_path = public as $$
  select count(*)::int from jsonb_array_elements(qs) q where ds_ch_ok(q, ans ->> (q ->> 'id'))
$$;

-- 종료 시각(+3초 여유)이 지났는데 제출하지 않은 응시를 저장된 답으로 마감
create or replace function public.ds_ch_finalize(p_id uuid) returns void
language sql volatile security definer set search_path = public as $$
  update ds_ch_entries e
     set submitted_at = c.end_at, auto = true,
         score = ds_ch_score(c.questions, e.answers), total = jsonb_array_length(c.questions),
         elapsed_ms = greatest(0, round(extract(epoch from c.end_at - e.started_at) * 1000))::int
    from ds_challenges c
   where c.id = e.challenge_id and c.id = p_id and e.submitted_at is null
     and clock_timestamp() > c.end_at + interval '3 seconds'
$$;

-- 학생 화면에 보내는 문제: 정답을 빼고, 문제와 보기 순서를 학생마다 다르게(같은 학생은 늘 같은 순서)
create or replace function public.ds_ch_paper(qs jsonb, seed text) returns jsonb
language sql immutable set search_path = public as $$
  select coalesce(jsonb_agg(
    jsonb_build_object('id', q -> 'id', 't', q -> 't', 'p', q -> 'p', 'opts',
      case when jsonb_typeof(q -> 'opts') = 'array'
        then (select jsonb_agg(o order by md5(seed || (q ->> 'id') || o)) from jsonb_array_elements_text(q -> 'opts') o) end)
    order by md5(seed || (q ->> 'id'))), '[]')
  from jsonb_array_elements(qs) q
$$;

-- 내가 볼 수 있는 챌린지 목록 (문제 내용은 없음)
create or replace function public.ds_ch_list() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me text := cz_me(); v_g int; v_c int; v_now timestamptz := clock_timestamp(); r record;
begin
  if not cz_school() then raise exception 'NOT_ALLOWED'; end if;
  select nullif(data ->> 'grade', '')::int, nullif(data ->> 'classNo', '')::int into v_g, v_c from ds_users where id = v_me;
  for r in select distinct e.challenge_id from ds_ch_entries e join ds_challenges c on c.id = e.challenge_id
            where e.email = v_me and e.submitted_at is null and v_now > c.end_at + interval '3 seconds' loop
    perform ds_ch_finalize(r.challenge_id);
  end loop;
  return jsonb_build_object('now', v_now, 'list', coalesce((
    select jsonb_agg(x.j order by x.s desc) from (
      select c.start_at s, jsonb_build_object('id', c.id, 'title', c.title, 'grade', c.grade, 'classes', c.classes, 'config', c.config,
        'n', jsonb_array_length(c.questions), 'start_at', c.start_at, 'end_at', c.end_at,
        'state', case when v_now < c.start_at then 'soon' when v_now <= c.end_at + interval '3 seconds' then 'open' else 'ended' end,
        'me', case when e.id is null then null else jsonb_build_object('submitted', e.submitted_at is not null, 'score', e.score, 'total', e.total,
                'elapsed_ms', e.elapsed_ms, 'submitted_at', e.submitted_at, 'auto', e.auto) end) j
      from ds_challenges c left join ds_ch_entries e on e.challenge_id = c.id and e.email = v_me
      where c.status = 'open' and c.end_at > v_now - interval '120 days'
        and (e.id is not null or (c.grade = v_g and (cardinality(c.classes) = 0 or v_c = any (c.classes))))
      order by c.start_at desc limit 30) x), '[]'));
end $$;

-- 시작(또는 이어서 풀기). 처음 부른 순간부터 시간이 흘러요.
create or replace function public.ds_ch_start(p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me text := cz_me(); c ds_challenges; e ds_ch_entries; u jsonb; v_now timestamptz := clock_timestamp();
begin
  if not cz_school() then raise exception 'NOT_ALLOWED'; end if;
  select * into c from ds_challenges where id = p_id and status = 'open';
  if not found then raise exception 'NOT_FOUND'; end if;
  select * into e from ds_ch_entries where challenge_id = p_id and email = v_me;
  if not found then
    if v_now < c.start_at then raise exception 'NOT_YET'; end if;
    if v_now >= c.end_at then raise exception 'ENDED'; end if;
    select data into u from ds_users where id = v_me and role = 'student';
    if u is null or nullif(u ->> 'grade', '')::int is distinct from c.grade
       or (cardinality(c.classes) > 0 and not coalesce(nullif(u ->> 'classNo', '')::int = any (c.classes), false)) then
      raise exception 'NOT_TARGET';
    end if;
    insert into ds_ch_entries (challenge_id, email, name, grade, class_no, number, started_at)
      values (p_id, v_me, coalesce(u ->> 'name', ''), (u ->> 'grade')::int, nullif(u ->> 'classNo', '')::int, nullif(u ->> 'number', '')::int, clock_timestamp())
      on conflict (challenge_id, email) do nothing;
    select * into e from ds_ch_entries where challenge_id = p_id and email = v_me;
  end if;
  if e.submitted_at is not null then raise exception 'DONE'; end if;
  if v_now > c.end_at then raise exception 'ENDED'; end if;
  return jsonb_build_object('id', c.id, 'title', c.title, 'end_at', c.end_at, 'started_at', e.started_at, 'now', clock_timestamp(),
    'answers', e.answers, 'questions', ds_ch_paper(c.questions, e.id::text));
end $$;

-- 푸는 동안 답 저장 (새로고침해도 남고, 종료 때 자동 제출에 쓰여요)
create or replace function public.ds_ch_save(p_id uuid, p_answers jsonb) returns timestamptz
language plpgsql volatile security definer set search_path = public as $$
declare v_now timestamptz := clock_timestamp();
begin
  if jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 60000 then raise exception 'BAD_ANSWERS'; end if;
  update ds_ch_entries e set answers = p_answers from ds_challenges c
   where c.id = e.challenge_id and c.id = p_id and e.email = cz_me() and e.submitted_at is null
     and v_now <= c.end_at + interval '3 seconds';
  if not found then raise exception 'CLOSED'; end if;
  return v_now;
end $$;

-- 제출: 서버가 시간을 멈추고 채점
create or replace function public.ds_ch_submit(p_id uuid, p_answers jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_now timestamptz := clock_timestamp(); c ds_challenges; e ds_ch_entries; v_end timestamptz;
begin
  if jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 60000 then raise exception 'BAD_ANSWERS'; end if;
  select * into e from ds_ch_entries where challenge_id = p_id and email = cz_me() for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  select * into c from ds_challenges where id = p_id;
  if e.submitted_at is null then
    if v_now > c.end_at + interval '3 seconds' then
      perform ds_ch_finalize(p_id);                  -- 늦은 제출: 마지막으로 저장된 답으로 채점
    else
      v_end := least(v_now, c.end_at);
      update ds_ch_entries set answers = p_answers, submitted_at = v_end, auto = v_now >= c.end_at,
        score = ds_ch_score(c.questions, p_answers), total = jsonb_array_length(c.questions),
        elapsed_ms = greatest(0, round(extract(epoch from v_end - e.started_at) * 1000))::int
      where id = e.id;
    end if;
    select * into e from ds_ch_entries where id = e.id;
  end if;
  return jsonb_build_object('score', e.score, 'total', e.total, 'elapsed_ms', e.elapsed_ms, 'submitted_at', e.submitted_at, 'auto', e.auto, 'end_at', c.end_at);
end $$;

-- 순위 계산 (안에서만 씀)
create or replace function public.ds_ch_ranked(p_id uuid)
returns table (entry_id uuid, email text, name text, grade int, class_no int, number int, score int, total int, elapsed_ms int, submitted_at timestamptz, auto boolean, rk bigint)
language sql stable security definer set search_path = public as $$
  select e.id, e.email, e.name, e.grade, e.class_no, e.number, e.score, e.total, e.elapsed_ms, e.submitted_at, e.auto,
         rank() over (order by e.score desc, e.elapsed_ms / 100)
    from ds_ch_entries e where e.challenge_id = p_id and e.submitted_at is not null
$$;

-- 종료 후 학생 결과: 상위 10등, 내 등수, 내 답과 정답
create or replace function public.ds_ch_result(p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare v_me text := cz_me(); c ds_challenges; e ds_ch_entries;
begin
  if not cz_school() then raise exception 'NOT_ALLOWED'; end if;
  select * into c from ds_challenges where id = p_id and status = 'open';
  if not found then raise exception 'NOT_FOUND'; end if;
  if clock_timestamp() <= c.end_at + interval '3 seconds' then raise exception 'NOT_YET'; end if;
  perform ds_ch_finalize(p_id);
  select * into e from ds_ch_entries where challenge_id = p_id and email = v_me;
  if not found and not exists (select 1 from ds_users u where u.id = v_me and nullif(u.data ->> 'grade', '')::int = c.grade
      and (cardinality(c.classes) = 0 or nullif(u.data ->> 'classNo', '')::int = any (c.classes))) then
    raise exception 'NOT_TARGET';
  end if;
  return jsonb_build_object('title', c.title, 'n', jsonb_array_length(c.questions),
    'count', (select count(*) from ds_ch_entries x where x.challenge_id = p_id),
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', r.rk, 'name', who_label(r.email), 'score', r.score, 'total', r.total,
              'elapsed_ms', r.elapsed_ms, 'me', r.email = v_me) order by r.rk, r.elapsed_ms, md5(r.entry_id::text)) from ds_ch_ranked(p_id) r where r.rk <= 10), '[]'),
    'me', (select jsonb_build_object('rank', r.rk, 'score', r.score, 'total', r.total, 'elapsed_ms', r.elapsed_ms, 'submitted_at', r.submitted_at, 'auto', r.auto)
             from ds_ch_ranked(p_id) r where r.email = v_me),
    'review', case when e.id is null then '[]'::jsonb else (
        select coalesce(jsonb_agg(jsonb_build_object('id', q -> 'id', 't', q -> 't', 'p', q -> 'p', 'a', q -> 'a', 'w', q -> 'w',
          'mine', coalesce(e.answers ->> (q ->> 'id'), ''), 'ok', ds_ch_ok(q, e.answers ->> (q ->> 'id'))) order by md5(e.id::text || (q ->> 'id'))), '[]')
        from jsonb_array_elements(c.questions) q) end);
end $$;

-- 교사용 전체 결과 (순위 + 아직 푸는 중인 학생 + 문제별 정답률)
create or replace function public.ds_ch_admin_result(p_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'NOT_ALLOWED'; end if;
  perform ds_ch_finalize(p_id);
  return jsonb_build_object('now', clock_timestamp(),
    'rows', coalesce((select jsonb_agg(to_jsonb(r) || jsonb_build_object('nickname', nick_of(r.email), 'started_at', e.started_at, 'answers', e.answers) order by r.rk, r.class_no, r.number)
              from ds_ch_ranked(p_id) r join ds_ch_entries e on e.id = r.entry_id), '[]'),
    'doing', coalesce((select jsonb_agg(jsonb_build_object('entry_id', e.id, 'email', e.email, 'name', e.name, 'nickname', nick_of(e.email), 'grade', e.grade, 'class_no', e.class_no, 'number', e.number,
              'started_at', e.started_at, 'done', (select count(*) from jsonb_each_text(e.answers) a where a.value <> '')) order by e.class_no, e.number)
              from ds_ch_entries e where e.challenge_id = p_id and e.submitted_at is null), '[]'),
    'items', coalesce((select jsonb_object_agg(q ->> 'id', (select count(*) from ds_ch_entries e where e.challenge_id = p_id and e.submitted_at is not null and ds_ch_ok(q, e.answers ->> (q ->> 'id'))))
              from ds_challenges c, jsonb_array_elements(c.questions) q where c.id = p_id), '{}'));
end $$;

-- 함수 권한: 안에서만 쓰는 함수는 아무도 직접 못 부르고, 나머지는 로그인한 사람만
revoke all on function public.ds_ch_guard(), public.ds_ch_norm(text), public.ds_ch_ok(jsonb, text), public.ds_ch_score(jsonb, jsonb),
  public.ds_ch_finalize(uuid), public.ds_ch_paper(jsonb, text), public.ds_ch_ranked(uuid) from public, anon, authenticated;
revoke all on function public.ds_ch_list(), public.ds_ch_start(uuid), public.ds_ch_save(uuid, jsonb), public.ds_ch_submit(uuid, jsonb),
  public.ds_ch_result(uuid), public.ds_ch_admin_result(uuid) from public, anon;
grant execute on function public.ds_ch_list(), public.ds_ch_start(uuid), public.ds_ch_save(uuid, jsonb), public.ds_ch_submit(uuid, jsonb),
  public.ds_ch_result(uuid), public.ds_ch_admin_result(uuid) to authenticated;

select 'ds_challenge ok' as result,
  (select count(*) from pg_policies where schemaname = 'public' and tablename in ('ds_challenges', 'ds_ch_entries')) as policies,
  (select bool_and(relrowsecurity) from pg_class where relname in ('ds_challenges', 'ds_ch_entries')) as rls_on;
