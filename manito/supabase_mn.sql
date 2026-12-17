-- MY Manito · 비밀 친구 (Claude, 2026-12-17)
-- 로그인 없는 앱이라 표는 아무도 직접 읽거나 쓰지 못하게 잠그고, 아래 함수 7개로만 드나들어요.
--   mn_create · mn_admin_login · mn_teacher(op)   /   mn_check · mn_enter · mn_student(op)
-- 학교 계정 입장(선택): mn_school(op). 방 설정 login = code(기본) | both | school.
--   로그인한 이메일은 화면이 보내지 않고 서버가 auth.jwt()에서 직접 읽어요. 들어온 뒤에는 코드 입장과 똑같은 세션을 써요.
-- 함수는 실패해도 예외 대신 {"error","message"}를 돌려줘요 (틀린 횟수가 되돌려지지 않게).
-- 여러 번 실행해도 되고, 기존 자료를 지우지 않아요.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.mn_config (
  id int primary key default 1 check (id = 1),
  create_key_hash text,              -- 개설 코드(해시). 비어 있으면 방을 만들 수 없음
  open_create boolean not null default false  -- true면 개설 코드 없이 누구나 방을 만듦
);
alter table public.mn_config add column if not exists school_domain text not null default 'smy.ms.kr';
insert into public.mn_config(id) values (1) on conflict do nothing;

create table if not exists public.mn_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique,
  admin_code text not null unique,
  pass_hash text not null,
  title text not null,
  phase text not null default 'setup' check (phase in ('setup','open','revealed','closed')),
  start_date date not null,
  end_date date not null,
  settings jsonb not null default '{}',
  missions jsonb not null default '[]',
  fail int not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.mn_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.mn_rooms on delete cascade,
  sort int not null default 0,
  name text not null,
  code text not null,
  pin_hash text,
  agreed boolean not null default false,
  opened boolean not null default false,
  profile jsonb not null default '{}',
  hints jsonb not null default '[]',
  guess_id uuid,
  buddy_id uuid,                     -- 내가 챙기는 마니띠
  active boolean not null default true,
  joined_at timestamptz,
  last_active timestamptz,
  fail int not null default 0,
  locked_until timestamptz,
  unique (room_id, code)
);
alter table public.mn_rooms add column if not exists owner_email text;     -- 학교 계정으로 만든 선생님 (코드 없이 다시 들어오기)
alter table public.mn_members add column if not exists email text;         -- 연결된 학교 계정(소문자)
create unique index if not exists mn_members_email on public.mn_members(room_id, email) where email is not null;
create index if not exists mn_members_email2 on public.mn_members(email) where email is not null;
create index if not exists mn_members_buddy on public.mn_members(buddy_id);
create table if not exists public.mn_avoid (
  room_id uuid not null references public.mn_rooms on delete cascade,
  a uuid not null references public.mn_members on delete cascade,
  b uuid not null references public.mn_members on delete cascade,
  primary key (a, b)
);
create index if not exists mn_avoid_room on public.mn_avoid(room_id);
create table if not exists public.mn_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.mn_rooms on delete cascade,
  from_id uuid not null references public.mn_members on delete cascade,
  to_id uuid not null references public.mn_members on delete cascade,
  box text not null check (box in ('buddy','manito')),  -- 보낸 사람 쪽에서 본 상대
  kind text not null check (kind in ('note','reply','thanks')),
  text text not null,
  paper text not null default '',
  status text not null default 'shown' check (status in ('shown','waiting','hidden')),
  reported boolean not null default false,
  report_reason text,
  flagged boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists mn_messages_room on public.mn_messages(room_id, created_at);
create index if not exists mn_messages_to on public.mn_messages(to_id);
create index if not exists mn_messages_from on public.mn_messages(from_id, created_at);
create table if not exists public.mn_done (
  member_id uuid not null references public.mn_members on delete cascade,
  day date not null,
  memo text not null default '',
  primary key (member_id, day)
);
create table if not exists public.mn_sessions (
  token_hash text primary key,
  room_id uuid not null references public.mn_rooms on delete cascade,
  member_id uuid references public.mn_members on delete cascade,  -- null = 선생님
  expires_at timestamptz not null
);

alter table public.mn_config   enable row level security;
alter table public.mn_rooms    enable row level security;
alter table public.mn_members  enable row level security;
alter table public.mn_avoid    enable row level security;
alter table public.mn_messages enable row level security;
alter table public.mn_done     enable row level security;
alter table public.mn_sessions enable row level security;
revoke all on public.mn_config, public.mn_rooms, public.mn_members, public.mn_avoid,
  public.mn_messages, public.mn_done, public.mn_sessions from public, anon, authenticated;

-- ───────── 작은 도구 ─────────
create or replace function public.mn_err(c text, m text, extra jsonb default '{}') returns jsonb
language sql immutable as $$ select jsonb_build_object('error', c, 'message', m) || extra $$;

create or replace function public.mn_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Seoul')::date $$;

create or replace function public.mn_code(n int) returns text
language plpgsql volatile set search_path = public, extensions as $$
declare a text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; r bytea := gen_random_bytes(n); o text := '';
begin
  for i in 0..n-1 loop o := o || substr(a, get_byte(r, i) % 31 + 1, 1); end loop;
  return o;
end $$;

-- 지금 로그인한 학교 계정. 로그인 안 했거나 학교 계정이 아니면 null
create or replace function public.mn_school_email() returns text
language sql stable set search_path = public as $$
  select e from (select lower(auth.jwt()->>'email') e) q, mn_config c
  where c.id = 1 and e like '%@' || c.school_domain and coalesce(auth.jwt()->>'role','') = 'authenticated'
$$;

create or replace function public.mn_norm(t text) returns text
language sql immutable as $$ select upper(regexp_replace(coalesce(t,''), '[^0-9A-Za-z]', '', 'g')) $$;

create or replace function public.mn_hash(t text) returns text
language sql immutable set search_path = public, extensions as $$ select encode(digest(coalesce(t,''), 'sha256'), 'hex') $$;

create or replace function public.mn_new_session(r uuid, m uuid, life interval) returns text
language plpgsql volatile set search_path = public, extensions as $$
declare t text := encode(gen_random_bytes(24), 'hex');
begin
  delete from mn_sessions where expires_at < now();
  insert into mn_sessions values (mn_hash(t), r, m, now() + life);
  return t;
end $$;

-- 화면(engine.js)에도 같은 검사가 있고, 여기는 마지막 그물이에요.
create or replace function public.mn_bad_text(t text) returns boolean
language sql immutable as $$
  select regexp_replace(t, '[\s.,!~*_\-]', '', 'g') ~* '(씨발|씨빨|시발(?!점|역|택시|자동차)|ㅅㅂ|ㅆㅂ|개새끼|병신(?!년)|ㅂㅅ|지랄|좆|존나|닥쳐|꺼져|미친년|미친놈|썅|창녀|느금마|니애미|자살해|죽어버려|뒤져라|fuck|bitch)'
      or t ~ '01[016789][\s.\-]*[0-9]{3,4}[\s.\-]*[0-9]{4}'
$$;

create or replace function public.mn_settings(p jsonb, old jsonb default '{}') returns jsonb
language sql immutable as $$
  with s as (select coalesce(old,'{}') || coalesce(case when jsonb_typeof(p) = 'object' then p end, '{}') v)
  select jsonb_build_object(
    'moderation', case when v->>'moderation' = 'before' then 'before' else 'after' end,
    'dailyLimit', case when v->>'dailyLimit' in ('3','5','10') then (v->>'dailyLimit')::int else 5 end,
    'hints', coalesce(v->>'hints','true') <> 'false',
    'guess', coalesce(v->>'guess','false') = 'true',
    'login', case when v->>'login' in ('code','both','school') then v->>'login' else 'code' end,
    'english', case when v->>'english' in ('none','mix','only') then v->>'english' else 'none' end) from s
$$;

create or replace function public.mn_missions_ok(p jsonb) returns boolean
language plpgsql immutable as $$
declare x jsonb;
begin
  if jsonb_typeof(p) <> 'array' or length(p::text) > 60000 or jsonb_array_length(p) > 80 then return false; end if;
  for x in select * from jsonb_array_elements(p) loop
    if jsonb_typeof(x) <> 'object' or coalesce(x->>'day','') !~ '^\d{4}-\d{2}-\d{2}$' then return false; end if;
  end loop;
  return true;
end $$;

create or replace function public.mn_thermo(r mn_rooms) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'value', (select count(*) from mn_done d join mn_members m on m.id = d.member_id where m.room_id = r.id)
           + (select count(*) from mn_messages where room_id = r.id and status = 'shown'),
    'goal', greatest(1, 2 * (select count(*) from mn_members where room_id = r.id and active)
           * (select count(*) from generate_series(r.start_date, r.end_date, interval '1 day') g where extract(isodow from g) < 6)))
$$;

-- 끝나는 날에서 30일이 지난 방은 모두 지워요 (pg_cron이 있으면 매일, 없으면 누가 앱을 쓸 때)
create or replace function public.mn_purge() returns void
language sql volatile security definer set search_path = public as $$
  delete from mn_rooms where end_date + 30 < mn_today();
$$;

create or replace function public.mn_add_member(r uuid, n text, s int) returns uuid
language plpgsql volatile set search_path = public as $$
declare i uuid; c text;
begin
  loop
    c := mn_code(6);
    exit when not exists (select 1 from mn_members where room_id = r and code = c);
  end loop;
  insert into mn_members(room_id, sort, name, code) values (r, s, n, c) returning id into i;
  return i;
end $$;

-- ───────── 선생님 ─────────
create or replace function public.mn_create(p jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare cfg mn_config; r mn_rooms; ids uuid[] := '{}'; n text; nm text[]; em text[]; x jsonb; sd date; ed date; i int; j int; k int := 0;
begin
  perform mn_purge();
  select * into cfg from mn_config where id = 1;
  if not cfg.open_create and not coalesce(public.is_admin(), false) and (cfg.create_key_hash is null or mn_hash(mn_norm(p->>'createKey')) <> cfg.create_key_hash) then
    perform pg_sleep(0.5);
    return mn_err('bad_key', '개설 코드가 맞지 않아요.');
  end if;
  if (select count(*) from mn_rooms) >= 300 then return mn_err('limit', '지금은 방을 더 만들 수 없어요.'); end if;
  if length(coalesce(p->>'password','')) not between 8 and 64 then return mn_err('bad_input', '비밀번호는 8자 이상이어야 해요.'); end if;
  if length(trim(coalesce(p->>'title',''))) not between 1 and 40 then return mn_err('bad_input', '행사 이름은 1~40자로 써 주세요.'); end if;
  begin sd := (p->>'startDate')::date; ed := (p->>'endDate')::date;
  exception when others then return mn_err('bad_input', '날짜를 다시 확인해 주세요.'); end;
  if sd is null or ed is null or ed < sd or ed - sd > 60 or sd < mn_today() - 7 or sd > mn_today() + 180 then
    return mn_err('bad_input', '날짜를 다시 확인해 주세요. 행사는 60일까지 할 수 있어요.'); end if;
  if jsonb_typeof(p->'names') is distinct from 'array' then return mn_err('bad_input', '명단이 없어요.'); end if;
  select array_agg(trim(e) order by o) into nm from jsonb_array_elements_text(p->'names') with ordinality t(e, o);
  if coalesce(cardinality(nm), 0) not between 3 and 60 then return mn_err('bad_input', '참가자는 3명부터 60명까지예요.'); end if;
  if exists (select 1 from unnest(nm) u where length(u) not between 1 and 20) then return mn_err('bad_input', '이름은 1~20자로 써 주세요.'); end if;
  if (select count(distinct u) from unnest(nm) u) <> cardinality(nm) then return mn_err('bad_input', '같은 이름이 있어요. 구분되게 고쳐 주세요.'); end if;
  if not mn_missions_ok(coalesce(p->'missions','[]')) then return mn_err('bad_input', '미션 일정을 다시 확인해 주세요.'); end if;
  -- 학교 계정 연결은 관리자 선생님만. 주소는 화면이 아니라 서버의 명단(roster)에서 찾아요.
  if jsonb_typeof(p->'emails') = 'array' then
    if not coalesce(public.is_admin(), false) then return mn_err('bad_key', '학교 명단은 선생님 계정으로 로그인해야 쓸 수 있어요.'); end if;
    select array_agg(lower(e) order by o) into em from jsonb_array_elements_text(p->'emails') with ordinality t(e, o);
    if cardinality(em) <> cardinality(nm)
      or exists (select 1 from unnest(em) e where e is not null and not exists (select 1 from roster x where lower(x.email) = e))
      or (select count(e) <> count(distinct e) from unnest(em) e) then return mn_err('bad_input', '학교 명단과 맞지 않아요. 명단을 다시 불러와 주세요.'); end if;
  end if;
  insert into mn_rooms(room_code, admin_code, pass_hash, title, start_date, end_date, settings, missions, owner_email)
    values (mn_code(6), mn_code(10), crypt(p->>'password', gen_salt('bf', 8)), trim(p->>'title'), sd, ed,
            mn_settings(p->'settings'), coalesce(p->'missions','[]'),
            case when public.is_admin() then lower(auth.jwt()->>'email') end) returning * into r;
  foreach n in array nm loop k := k + 1; ids := ids || mn_add_member(r.id, n, k);
    if em[k] is not null then update mn_members set email = em[k] where id = ids[k]; end if;
  end loop;
  if jsonb_typeof(p->'avoid') = 'array' then
    for x in select * from jsonb_array_elements(p->'avoid') loop
      i := (x->>0)::int + 1; j := (x->>1)::int + 1;
      if i <> j and ids[i] is not null and ids[j] is not null then
        insert into mn_avoid values (r.id, least(ids[i], ids[j]), greatest(ids[i], ids[j])) on conflict do nothing;
      end if;
    end loop;
  end if;
  return jsonb_build_object('adminCode', r.admin_code, 'token', mn_new_session(r.id, null, interval '12 hours'));
end $$;

create or replace function public.mn_admin_login(p_code text, p_password text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare r mn_rooms;
begin
  perform mn_purge();
  select * into r from mn_rooms where admin_code = mn_norm(p_code) for update;
  if not found then perform pg_sleep(0.5); return mn_err('bad_password', '관리 코드나 비밀번호가 맞지 않아요.'); end if;
  if r.locked_until > now() then return mn_err('locked', '여러 번 틀려서 잠깐 잠겼어요. 조금 뒤에 다시 해 주세요.', jsonb_build_object('retryAt', r.locked_until)); end if;
  if crypt(coalesce(p_password,''), r.pass_hash) <> r.pass_hash then
    update mn_rooms set fail = case when fail >= 7 then 0 else fail + 1 end,
      locked_until = case when fail >= 7 then now() + interval '10 minutes' end where id = r.id;
    return mn_err('bad_password', '관리 코드나 비밀번호가 맞지 않아요.');
  end if;
  update mn_rooms set fail = 0, locked_until = null where id = r.id;
  return jsonb_build_object('token', mn_new_session(r.id, null, interval '12 hours'));
end $$;

create or replace function public.mn_teacher(p_token text, p_op text, p jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare r mn_rooms; m mn_members; g mn_members; ids uuid[]; x jsonb; n int; i int; va uuid; vb uuid; d date; t text; c text;
begin
  select q.* into r from mn_sessions s join mn_rooms q on q.id = s.room_id
    where s.token_hash = mn_hash(p_token) and s.member_id is null and s.expires_at > now();
  if not found then return mn_err('expired', '다시 들어와 주세요.'); end if;
  p := coalesce(p, '{}');

  if p_op = 'state' then
    update mn_sessions set expires_at = now() + interval '12 hours' where token_hash = mn_hash(p_token);
    return jsonb_build_object(
      'room', jsonb_build_object('title', r.title, 'roomCode', r.room_code, 'adminCode', r.admin_code, 'phase', r.phase,
        'startDate', r.start_date, 'endDate', r.end_date, 'settings', r.settings, 'missions', r.missions,
        'deleteOn', r.end_date + 30, 'today', mn_today()),
      'members', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'code', q.code,
          'joined', q.joined_at is not null, 'school', q.email is not null, 'hasPin', q.pin_hash is not null, 'active', q.active, 'buddyId', q.buddy_id,
          'missionsDone', coalesce((select jsonb_agg(k.day order by k.day) from mn_done k where k.member_id = q.id), '[]'),
          'sent', (select count(*) from mn_messages where from_id = q.id and box = 'buddy'),
          'received', (select count(*) from mn_messages where to_id = q.id and box = 'buddy' and status = 'shown'),
          'lastActive', greatest((select (max(created_at) at time zone 'Asia/Seoul')::date from mn_messages where from_id = q.id),
                                 (select max(day) from mn_done where member_id = q.id)),
          'hints', q.hints, 'profile', q.profile, 'guessId', q.guess_id) order by q.sort, q.name)
        from mn_members q where q.room_id = r.id), '[]'),
      'avoid', coalesce((select jsonb_agg(jsonb_build_array(v.a, v.b)) from mn_avoid v where v.room_id = r.id), '[]'),
      'thermometer', mn_thermo(r),
      'messages', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'day', (q.created_at at time zone 'Asia/Seoul')::date,
          'at', q.created_at, 'kind', q.kind, 'fromId', q.from_id, 'toId', q.to_id, 'text', q.text, 'paper', q.paper,
          'status', q.status, 'reported', q.reported, 'reason', q.report_reason, 'flagged', q.flagged) order by q.created_at desc)
        from mn_messages q where q.room_id = r.id), '[]'));

  elsif p_op = 'logout' then
    delete from mn_sessions where token_hash = mn_hash(p_token);

  elsif p_op = 'updateRoom' then
    if p ? 'title' then
      if length(trim(p->>'title')) not between 1 and 40 then return mn_err('bad_input', '행사 이름은 1~40자로 써 주세요.'); end if;
      update mn_rooms set title = trim(p->>'title') where id = r.id;
    end if;
    if p ? 'endDate' then
      begin d := (p->>'endDate')::date; exception when others then d := null; end;
      if d is null or d < r.start_date or d - r.start_date > 60 then return mn_err('bad_input', '끝나는 날을 다시 확인해 주세요.'); end if;
      update mn_rooms set end_date = d where id = r.id;
    end if;
    if p ? 'settings' then update mn_rooms set settings = mn_settings(p->'settings', r.settings) where id = r.id; end if;
    if p ? 'missions' then
      if not mn_missions_ok(p->'missions') then return mn_err('bad_input', '미션 일정을 다시 확인해 주세요.'); end if;
      update mn_rooms set missions = p->'missions' where id = r.id;
    end if;

  elsif p_op = 'addMembers' then
    if r.phase <> 'setup' then return mn_err('wrong_phase', '이미 뽑기를 했어요. 늦게 온 학생 넣기를 써 주세요.'); end if;
    if jsonb_typeof(p->'names') is distinct from 'array' then return mn_err('bad_input', '이름이 없어요.'); end if;
    select count(*), coalesce(max(sort), 0) into n, i from mn_members where room_id = r.id;
    if n + jsonb_array_length(p->'names') > 60 then return mn_err('limit', '참가자는 60명까지예요.'); end if;
    if exists (select 1 from jsonb_array_elements_text(p->'names') e where length(trim(e)) not between 1 and 20) then
      return mn_err('bad_input', '이름은 1~20자로 써 주세요.'); end if;
    for t in select trim(e) from jsonb_array_elements_text(p->'names') e loop
      if not exists (select 1 from mn_members where room_id = r.id and name = t) then
        i := i + 1; perform mn_add_member(r.id, t, i);
      end if;
    end loop;

  elsif p_op = 'setAvoid' then
    if r.phase <> 'setup' then return mn_err('wrong_phase', '뽑기 전에만 바꿀 수 있어요.'); end if;
    delete from mn_avoid where room_id = r.id;
    for x in select * from jsonb_array_elements(coalesce(p->'pairs','[]')) loop
      va := (x->>0)::uuid; vb := (x->>1)::uuid;
      if va <> vb and (select count(*) from mn_members where room_id = r.id and id in (va, vb)) = 2 then
        insert into mn_avoid values (r.id, least(va, vb), greatest(va, vb)) on conflict do nothing;
      end if;
    end loop;

  elsif p_op = 'saveDraw' then
    if r.phase <> 'setup' then return mn_err('wrong_phase', '이미 뽑기를 했어요.'); end if;
    select array_agg(e::uuid order by o) into ids from jsonb_array_elements_text(coalesce(p->'ring','[]')) with ordinality q(e, o);
    n := coalesce(cardinality(ids), 0);
    -- 전원이 꼭 한 번씩 들어간 하나의 고리인지
    if n < 3 or n <> (select count(*) from mn_members where room_id = r.id and active)
       or n <> (select count(*) from mn_members where room_id = r.id and active and id = any(ids)) then
      return mn_err('bad_input', '뽑기 결과가 명단과 맞지 않아요. 다시 뽑아 주세요.'); end if;
    for i in 1..n loop
      va := ids[i]; vb := ids[i % n + 1];
      if exists (select 1 from mn_avoid v where v.a = least(va, vb) and v.b = greatest(va, vb)) then
        return mn_err('bad_input', '피해야 할 짝이 들어 있어요. 다시 뽑아 주세요.'); end if;
    end loop;
    for i in 1..n loop update mn_members set buddy_id = ids[i % n + 1] where id = ids[i]; end loop;
    update mn_rooms set phase = 'open' where id = r.id;

  elsif p_op = 'addLate' then
    if r.phase <> 'open' then return mn_err('wrong_phase', '행사가 진행 중일 때만 넣을 수 있어요.'); end if;
    t := trim(coalesce(p->>'name',''));
    if length(t) not between 1 and 20 then return mn_err('bad_input', '이름은 1~20자로 써 주세요.'); end if;
    if exists (select 1 from mn_members where room_id = r.id and name = t) then return mn_err('bad_input', '같은 이름이 있어요.'); end if;
    select count(*), max(sort) into n, i from mn_members where room_id = r.id;
    if n >= 60 then return mn_err('limit', '참가자는 60명까지예요.'); end if;
    select * into g from mn_members where room_id = r.id and active and id = (p->>'afterId')::uuid;
    if not found then return mn_err('not_found', '참가자를 찾지 못했어요.'); end if;
    va := mn_add_member(r.id, t, i + 1);
    update mn_members set buddy_id = g.buddy_id where id = va;
    update mn_members set buddy_id = va, opened = false where id = g.id;

  elsif p_op in ('renameMember','removeMember','resetPin','newCode','unlinkSchool') then
    select * into m from mn_members where room_id = r.id and id = (p->>'id')::uuid;
    if not found then return mn_err('not_found', '참가자를 찾지 못했어요.'); end if;
    if p_op = 'renameMember' then
      t := trim(coalesce(p->>'name',''));
      if length(t) not between 1 and 20 then return mn_err('bad_input', '이름은 1~20자로 써 주세요.'); end if;
      if exists (select 1 from mn_members where room_id = r.id and name = t and id <> m.id) then return mn_err('bad_input', '같은 이름이 있어요.'); end if;
      update mn_members set name = t where id = m.id;
    elsif p_op = 'removeMember' then
      if r.phase = 'setup' then
        delete from mn_members where id = m.id;
      elsif r.phase <> 'open' or not m.active then
        return mn_err('wrong_phase', '지금은 뺄 수 없어요.');
      else
        if (select count(*) from mn_members where room_id = r.id and active) <= 3 then
          return mn_err('bad_input', '3명보다 적으면 마니또를 할 수 없어요.'); end if;
        if exists (select 1 from mn_members q join mn_avoid v on v.a = least(q.id, m.buddy_id) and v.b = greatest(q.id, m.buddy_id)
                   where q.room_id = r.id and q.buddy_id = m.id) then
          return mn_err('bad_input', '빼면 피해야 할 짝끼리 이어져요. 짝 보기로 이 학생의 마니또를 확인하고, 그 뒤에 선생님을 늦은 참가자로 넣은 다음 빼 주세요.'); end if;
        -- 빠지는 사람의 마니또가 빠지는 사람의 마니띠를 이어서 챙김 (봉투를 다시 열어요)
        update mn_members set active = false, buddy_id = null, email = null where id = m.id;
        update mn_members set buddy_id = m.buddy_id, opened = false where room_id = r.id and buddy_id = m.id;
        update mn_members set guess_id = null where room_id = r.id and guess_id = m.id;
        delete from mn_sessions where member_id = m.id;
      end if;
    elsif p_op = 'unlinkSchool' then
      -- 예전 카드로 다시 연결하지 못하게 개인 코드도 새로 만들어요
      loop
        c := mn_code(6);
        exit when not exists (select 1 from mn_members where room_id = r.id and code = c);
      end loop;
      update mn_members set email = null, code = c where id = m.id;
      delete from mn_sessions where member_id = m.id;
    elsif p_op = 'resetPin' then
      update mn_members set pin_hash = null, fail = 0, locked_until = null where id = m.id;
      delete from mn_sessions where member_id = m.id;
    else
      loop
        c := mn_code(6);
        exit when not exists (select 1 from mn_members where room_id = r.id and code = c);
      end loop;
      update mn_members set code = c, pin_hash = null, fail = 0, locked_until = null where id = m.id;
      delete from mn_sessions where member_id = m.id;
      return jsonb_build_object('code', c);
    end if;

  elsif p_op = 'moderate' then
    update mn_messages set status = case when p->>'status' = 'hide' then 'hidden' else 'shown' end
      where room_id = r.id and id = (p->>'id')::uuid;
  elsif p_op = 'resolveReport' then
    update mn_messages set reported = false where room_id = r.id and id = (p->>'id')::uuid;

  elsif p_op = 'reveal' then
    if r.phase <> 'open' then return mn_err('wrong_phase', '지금은 공개할 수 없어요.'); end if;
    update mn_rooms set phase = 'revealed' where id = r.id;
  elsif p_op = 'close' then
    if r.phase <> 'revealed' then return mn_err('wrong_phase', '공개한 뒤에 마칠 수 있어요.'); end if;
    update mn_rooms set phase = 'closed' where id = r.id;
  elsif p_op = 'deleteRoom' then
    if trim(coalesce(p->>'title','')) <> r.title then return mn_err('bad_input', '행사 이름이 맞지 않아요.'); end if;
    delete from mn_rooms where id = r.id;
  else
    return mn_err('bad_input', '알 수 없는 요청이에요.');
  end if;
  return '{"ok":true}';
exception when invalid_text_representation then
  return mn_err('bad_input', '입력을 다시 확인해 주세요.');
end $$;

-- ───────── 학생 ─────────
create or replace function public.mn_check(p_room text, p_code text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare o jsonb;
begin
  perform mn_purge();
  select jsonb_build_object('hasPin', m.pin_hash is not null, 'name', m.name, 'title', r.title,
      'login', r.settings->>'login', 'school', m.email is not null) into o
    from mn_rooms r join mn_members m on m.room_id = r.id and m.active and m.code = mn_norm(p_code)
    where r.room_code = mn_norm(p_room);
  if o is null then perform pg_sleep(0.5); return mn_err('not_found', '코드를 다시 확인해 주세요.'); end if;
  return o;
end $$;

create or replace function public.mn_enter(p_room text, p_code text, p_pin text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare m mn_members;
begin
  select q.* into m from mn_rooms r join mn_members q on q.room_id = r.id and q.active and q.code = mn_norm(p_code)
    where r.room_code = mn_norm(p_room) for update of q;
  if not found then perform pg_sleep(0.5); return mn_err('not_found', '코드를 다시 확인해 주세요.'); end if;
  if (select settings->>'login' from mn_rooms where id = m.room_id) = 'school' then
    return mn_err('need_school', '이 방은 학교 계정으로 들어와요.'); end if;
  if coalesce(p_pin,'') !~ '^\d{4}$' then return mn_err('bad_input', '비밀번호는 숫자 4자리예요.'); end if;
  if m.locked_until > now() then return mn_err('locked', '여러 번 틀려서 잠깐 잠겼어요. 조금 뒤에 다시 해 주세요.', jsonb_build_object('retryAt', m.locked_until)); end if;
  if m.pin_hash is null then
    if p_pin ~ '^(\d)\1{3}$' or p_pin in ('1234','4321','0123','3210','2345','1004') then
      return mn_err('bad_input', '너무 쉬운 비밀번호예요. 다른 숫자로 정해 주세요.'); end if;
    update mn_members set pin_hash = crypt(p_pin, gen_salt('bf', 8)), joined_at = coalesce(joined_at, now()), last_active = now() where id = m.id;
  elsif crypt(p_pin, m.pin_hash) <> m.pin_hash then
    update mn_members set fail = case when fail >= 4 then 0 else fail + 1 end,
      locked_until = case when fail >= 4 then now() + interval '3 minutes' end where id = m.id;
    return mn_err('bad_pin', '비밀번호가 맞지 않아요.');
  else
    update mn_members set fail = 0, locked_until = null, last_active = now() where id = m.id;
  end if;
  return jsonb_build_object('token', mn_new_session(m.room_id, m.id, interval '14 days'));
end $$;

create or replace function public.mn_student(p_token text, p_op text, p jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare r mn_rooms; me mn_members; bud mn_members; man mn_members; used int; t text; k text; bx text; d date; rev boolean; st text; tgt uuid;
begin
  select q.* into me from mn_sessions s join mn_members q on q.id = s.member_id
    where s.token_hash = mn_hash(p_token) and s.expires_at > now() and q.active;
  if not found then return mn_err('expired', '다시 들어와 주세요.'); end if;
  select * into r from mn_rooms where id = me.room_id;
  p := coalesce(p, '{}');
  rev := r.phase in ('revealed','closed');
  select * into bud from mn_members where id = me.buddy_id;
  select * into man from mn_members where room_id = r.id and buddy_id = me.id and active;
  select count(*) into used from mn_messages where from_id = me.id and kind <> 'thanks'
    and (created_at at time zone 'Asia/Seoul')::date = mn_today();

  if p_op = 'state' then
    -- 주의: 공개 전에는 나의 마니또를 알 수 있는 값(이름·id·시각)을 절대 넣지 않아요.
    return jsonb_build_object(
      'room', jsonb_build_object('title', r.title, 'phase', r.phase, 'startDate', r.start_date, 'endDate', r.end_date, 'settings', r.settings, 'today', mn_today()),
      'me', jsonb_build_object('id', me.id, 'name', me.name, 'agreed', me.agreed, 'opened', me.opened, 'school', me.email is not null, 'profile', me.profile, 'hints', me.hints,
        'guessId', me.guess_id, 'left', greatest(0, (r.settings->>'dailyLimit')::int - used)),
      'buddy', case when bud.id is null then null
        when me.opened or rev then jsonb_build_object('id', bud.id, 'name', bud.name, 'profile', bud.profile)
        else jsonb_build_object('id', null, 'name', null, 'profile', '{}'::jsonb) end,
      'manito', jsonb_build_object('hints', case when (r.settings->>'hints')::boolean and man.id is not null then man.hints else '[]'::jsonb end,
        'name', case when rev then man.name end),
      'missions', coalesce((select jsonb_agg(x || jsonb_build_object('done', q.member_id is not null, 'memo', coalesce(q.memo, '')) order by x->>'day')
        from jsonb_array_elements(r.missions) x left join mn_done q on q.member_id = me.id and q.day = (x->>'day')::date
        where r.phase <> 'setup' and (x->>'day')::date <= mn_today()), '[]'),
      'inbox', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'day', (q.created_at at time zone 'Asia/Seoul')::date, 'kind', q.kind,
          'box', case q.box when 'buddy' then 'manito' else 'buddy' end, 'text', q.text, 'paper', q.paper, 'reported', q.reported, 'read', q.read_at is not null)
          order by q.created_at desc) from mn_messages q where q.to_id = me.id and q.status = 'shown'), '[]'),
      'outbox', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'day', (q.created_at at time zone 'Asia/Seoul')::date, 'kind', q.kind,
          'box', q.box, 'text', q.text, 'paper', q.paper, 'status', q.status) order by q.created_at desc)
        from mn_messages q where q.from_id = me.id and (q.box = 'manito' or q.to_id = me.buddy_id)), '[]'),
      'roster', case when r.phase = 'open' and (r.settings->>'guess')::boolean then
        coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name) order by q.sort) from mn_members q where q.room_id = r.id and q.active and q.id <> me.id), '[]')
        else '[]'::jsonb end,
      'thermometer', mn_thermo(r),
      'ring', case when rev then (with recursive c as (
          select q.id, q.name, q.buddy_id, 1 as i from mn_members q where q.id = me.id
          union all select q.id, q.name, q.buddy_id, c.i + 1 from c join mn_members q on q.id = c.buddy_id where q.id <> me.id and c.i < 60)
        select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name) order by c.i) from c) end,
      'guessResult', case when rev and me.guess_id is not null then me.guess_id = man.id end);
  end if;

  update mn_members set last_active = now() where id = me.id;

  if p_op = 'logout' then delete from mn_sessions where token_hash = mn_hash(p_token);
  elsif p_op = 'agree' then update mn_members set agreed = true where id = me.id;
  elsif p_op = 'linkSchool' then   -- 코드로 들어온 학생이 내 학교 계정을 연결
    if r.settings->>'login' = 'code' then return mn_err('wrong_phase', '이 방은 학교 계정을 쓰지 않아요.'); end if;
    t := mn_school_email();
    if t is null then return mn_err('need_school', '학교 계정으로 로그인해 주세요.'); end if;
    if me.email is not null and me.email <> t then return mn_err('bad_input', '이미 다른 학교 계정이 연결되어 있어요. 선생님께 말씀드려 주세요.'); end if;
    if exists (select 1 from mn_members where room_id = r.id and email = t and id <> me.id) then return mn_err('bad_input', '이 학교 계정은 이미 다른 이름에 연결되어 있어요. 선생님께 말씀드려 주세요.'); end if;
    update mn_members set email = t where id = me.id;
  elsif p_op = 'openEnvelope' then
    if me.buddy_id is null then return mn_err('wrong_phase', '아직 뽑기 전이에요.'); end if;
    update mn_members set opened = true where id = me.id;

  elsif p_op = 'saveProfile' then
    if r.phase not in ('setup','open') then return mn_err('wrong_phase', '지금은 고칠 수 없어요.'); end if;
    if exists (select 1 from unnest(array['likes','interest','cheer','avoid']) f where length(coalesce(p->>f,'')) > 100) then return mn_err('bad_input', '한 칸에 100자까지 쓸 수 있어요.'); end if;
    if exists (select 1 from unnest(array['likes','interest','cheer','avoid']) f where mn_bad_text(coalesce(p->>f,''))) then return mn_err('blocked_word', '다른 말로 다시 써 볼까요?'); end if;
    update mn_members set profile = (select jsonb_object_agg(f, trim(coalesce(p->>f,''))) from unnest(array['likes','interest','cheer','avoid']) f) where id = me.id;

  elsif p_op = 'saveHints' then
    if r.phase not in ('setup','open') then return mn_err('wrong_phase', '지금은 고칠 수 없어요.'); end if;
    if jsonb_typeof(p->'hints') is distinct from 'array' or jsonb_array_length(p->'hints') > 3
      or exists (select 1 from jsonb_array_elements_text(p->'hints') h where length(h) > 60) then return mn_err('bad_input', '힌트는 60자까지, 3개까지 쓸 수 있어요.'); end if;
    if exists (select 1 from jsonb_array_elements_text(p->'hints') h where mn_bad_text(h)) then return mn_err('blocked_word', '다른 말로 다시 써 볼까요?'); end if;
    if exists (select 1 from jsonb_array_elements_text(p->'hints') h cross join (select regexp_replace(me.name, '^.*\s', '') nm) z
      where length(nm) >= 2 and (position(nm in h) > 0 or (nm ~ '^[가-힣]{3}$' and position(substr(nm, 2) in h) > 0))) then
      return mn_err('bad_input', '힌트에 내 이름을 쓰면 들켜요!'); end if;
    update mn_members set hints = (select coalesce(jsonb_agg(trim(h)), '[]') from jsonb_array_elements_text(p->'hints') h where trim(h) <> '') where id = me.id;

  elsif p_op = 'doMission' then
    if r.phase <> 'open' then return mn_err('wrong_phase', '지금은 미션을 할 수 없어요.'); end if;
    d := (p->>'day')::date;
    if d is null or d > mn_today() or not exists (select 1 from jsonb_array_elements(r.missions) x where (x->>'day')::date = d) then return mn_err('not_found', '미션을 찾지 못했어요.'); end if;
    t := left(trim(coalesce(p->>'memo','')), 100);
    if mn_bad_text(t) then return mn_err('blocked_word', '다른 말로 다시 써 볼까요?'); end if;
    if coalesce(p->>'done','true') = 'true' then
      insert into mn_done values (me.id, d, t) on conflict (member_id, day) do update set memo = excluded.memo;
    else delete from mn_done where member_id = me.id and day = d; end if;

  elsif p_op = 'send' then
    t := trim(coalesce(p->>'text','')); k := p->>'kind'; bx := p->>'box';
    if not me.agreed then return mn_err('bad_input', '먼저 약속을 읽고 동의해 주세요.'); end if;
    if not coalesce((k = 'note' and bx = 'buddy') or (k in ('reply','thanks') and bx = 'manito'), false) then return mn_err('bad_input', '쪽지를 보낼 수 없어요.'); end if;
    if length(t) not between 1 and 200 then return mn_err('bad_input', '쪽지는 200자까지 쓸 수 있어요.'); end if;
    if (k = 'thanks' and r.phase <> 'revealed') or (k <> 'thanks' and r.phase <> 'open') then return mn_err('wrong_phase', '지금은 보낼 수 없어요.'); end if;
    if bx = 'buddy' and not me.opened then return mn_err('wrong_phase', '먼저 봉투를 열어 주세요.'); end if;
    tgt := case when bx = 'buddy' then bud.id else man.id end;
    if tgt is null then return mn_err('wrong_phase', '지금은 보낼 수 없어요.'); end if;
    -- 같은 학생이 동시에 여러 번 눌러도 횟수를 넘지 않게 줄을 세워요
    perform 1 from mn_members where id = me.id for update;
    select count(*) into used from mn_messages where from_id = me.id and kind <> 'thanks' and (created_at at time zone 'Asia/Seoul')::date = mn_today();
    if k <> 'thanks' and used >= (r.settings->>'dailyLimit')::int then return mn_err('limit', '오늘 보낼 수 있는 쪽지를 다 썼어요. 내일 또 보내요!'); end if;
    if k = 'thanks' and exists (select 1 from mn_messages where from_id = me.id and kind = 'thanks') then return mn_err('limit', '감사 카드는 한 장만 보낼 수 있어요.'); end if;
    if mn_bad_text(t) then return mn_err('blocked_word', '받는 친구가 속상할 수 있는 말이 있어요. 다시 써 볼까요?'); end if;
    st := case when r.settings->>'moderation' = 'before' then 'waiting' else 'shown' end;
    insert into mn_messages(room_id, from_id, to_id, box, kind, text, paper, status, flagged)
      values (r.id, me.id, tgt, bx, k, t, left(regexp_replace(coalesce(p->>'paper',''), '[^a-z0-9_-]', '', 'gi'), 20), st,
              t ~ '(바보|멍청|못생|뚱뚱|싫어|짜증|재수|찐따|왕따|죽고|자해|인스타|카톡|디엠)');

  elsif p_op = 'markRead' then
    update mn_messages set read_at = coalesce(read_at, now()) where id = (p->>'id')::uuid and to_id = me.id;
  elsif p_op = 'report' then
    update mn_messages set reported = true, report_reason = left(coalesce(p->>'reason',''), 100) where id = (p->>'id')::uuid and to_id = me.id and status = 'shown';
    if not found then return mn_err('not_found', '쪽지를 찾지 못했어요.'); end if;
  elsif p_op = 'guess' then
    if r.phase <> 'open' or not (r.settings->>'guess')::boolean then return mn_err('wrong_phase', '아직 정체 맞히기가 열리지 않았어요.'); end if;
    if not exists (select 1 from mn_members where id = (p->>'id')::uuid and room_id = r.id and active and id <> me.id) then return mn_err('not_found', '친구를 찾지 못했어요.'); end if;
    update mn_members set guess_id = (p->>'id')::uuid where id = me.id;
  else
    return mn_err('bad_input', '알 수 없는 요청이에요.');
  end if;
  return '{"ok":true}';
exception when invalid_text_representation or invalid_datetime_format or datetime_field_overflow then
  return mn_err('bad_input', '입력을 다시 확인해 주세요.');
end $$;

-- ───────── 학교 계정 (선택) ─────────
create or replace function public.mn_school(p_op text, p jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare e text := mn_school_email(); adm boolean := coalesce(public.is_admin(), false); r mn_rooms; m mn_members;
begin
  p := coalesce(p, '{}');
  if p_op = 'me' then
    return jsonb_build_object('school', e is not null, 'teacher', adm);

  -- 학생: 내가 들어 있는 방, 들어가기(처음이면 개인 코드로 연결)
  elsif p_op = 'rooms' then
    return jsonb_build_object('rooms', coalesce((select jsonb_agg(jsonb_build_object('roomCode', q.room_code, 'title', q.title, 'phase', q.phase, 'endDate', q.end_date) order by q.start_date desc)
      from mn_rooms q join mn_members x on x.room_id = q.id where x.email = e and x.active and q.settings->>'login' <> 'code'), '[]'));
  elsif p_op = 'enter' then
    if e is null then return mn_err('need_school', '학교 계정으로 로그인해 주세요.'); end if;
    select * into r from mn_rooms where room_code = mn_norm(p->>'room');
    if not found then perform pg_sleep(0.5); return mn_err('not_found', '코드를 다시 확인해 주세요.'); end if;
    if r.settings->>'login' = 'code' then return mn_err('wrong_phase', '이 방은 개인 코드로 들어와요.'); end if;
    select * into m from mn_members where room_id = r.id and email = e and active;
    if not found then
      if coalesce(p->>'code','') = '' then return mn_err('need_code', '처음 한 번만 카드에 있는 개인 코드를 넣어 주세요.'); end if;
      select * into m from mn_members where room_id = r.id and code = mn_norm(p->>'code') and active for update;
      if not found then perform pg_sleep(0.5); return mn_err('not_found', '코드를 다시 확인해 주세요.'); end if;
      if m.email is not null then return mn_err('bad_input', '이 카드는 다른 학교 계정에 연결되어 있어요. 선생님께 말씀드려 주세요.'); end if;
      -- 이미 비밀번호를 정한 카드는 주인이 안에서 연결해요 (남의 카드로 가로채지 못하게). 학교 계정만 쓰는 방은 선생님이 비밀번호를 초기화하면 돼요.
      if m.pin_hash is not null then return mn_err('bad_pin', '이미 쓰고 있는 카드예요. 비밀번호로 들어와서 연결하거나 선생님께 말씀드려 주세요.'); end if;
      update mn_members set email = e where id = m.id;
    end if;
    update mn_members set joined_at = coalesce(joined_at, now()), last_active = now() where id = m.id;
    return jsonb_build_object('token', mn_new_session(r.id, m.id, interval '14 days'));
  end if;

  -- 아래는 관리자 선생님만
  if not adm then return mn_err('bad_key', '선생님 계정으로 로그인해 주세요.'); end if;
  if p_op = 'classes' then
    return jsonb_build_object('classes', coalesce((select jsonb_agg(jsonb_build_object('grade', q.grade, 'classNo', q.class_no, 'count', q.n) order by q.grade, q.class_no)
      from (select grade, class_no, count(*) n from roster where grade is not null and class_no is not null and email is not null group by 1, 2) q), '[]'));
  elsif p_op = 'roster' then
    return jsonb_build_object('students', coalesce((select jsonb_agg(jsonb_build_object('no', q.student_no, 'name', q.name, 'email', lower(q.email)) order by q.student_no)
      from roster q where q.grade::text = p->>'grade' and q.class_no::text = p->>'classNo' and q.email is not null), '[]'));
  elsif p_op = 'myRooms' then
    return jsonb_build_object('rooms', coalesce((select jsonb_agg(jsonb_build_object('roomCode', q.room_code, 'title', q.title, 'phase', q.phase, 'endDate', q.end_date) order by q.start_date desc)
      from mn_rooms q where q.owner_email = lower(auth.jwt()->>'email')), '[]'));
  elsif p_op = 'adminEnter' then
    select * into r from mn_rooms where room_code = mn_norm(p->>'room') and owner_email = lower(auth.jwt()->>'email');
    if not found then return mn_err('not_found', '내가 만든 방이 아니에요.'); end if;
    return jsonb_build_object('token', mn_new_session(r.id, null, interval '12 hours'));
  end if;
  return mn_err('bad_input', '알 수 없는 요청이에요.');
end $$;

-- ───────── 실행 권한: 문 7개만 열고 나머지 도구는 잠가요 ─────────
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'mn\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname in ('mn_create','mn_admin_login','mn_teacher','mn_check','mn_enter','mn_student','mn_school') then
      execute format('grant execute on function %s to anon, authenticated', f.sig);
    end if;
  end loop;
end $$;

-- 매일 새벽 3시 30분(한국)에 오래된 방 지우기 (pg_cron이 켜져 있을 때만)
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('mn_purge', '30 18 * * *', 'select public.mn_purge()');
  end if;
end $$;

select 'mn ok' as result;
