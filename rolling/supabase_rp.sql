-- MY Rolling Paper · 롤링페이퍼 — 표와 서버 함수 (Claude, 2026-12-19)
-- 브라우저는 표를 직접 읽지 못하고 rp_call 하나만 부른다. 누가 무엇을 볼 수 있는지는 모두 여기서 정한다.
--  · 학생: 자기가 쓴 글, 공개된 뒤 자기가 받은 글과 '우리 반에게' 글(선생님이 확인한 것만)
--  · 선생님: 자기가 만든 롤링페이퍼의 모든 글
-- 여러 번 실행해도 괜찮다.
create table if not exists public.rp_config (
  id int primary key default 1 check (id = 1),
  school_domain text not null default 'smy.ms.kr',
  allow_external boolean not null default false,   -- 학교 밖 이메일 학생 허용 (기본 꺼짐)
  same_person text[] not null default '{}'         -- 한 선생님이 쓰는 여러 계정
);
insert into public.rp_config(id) values (1) on conflict do nothing;

create table if not exists public.rp_rooms (
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  title text not null,
  state text not null default 'write' check (state in ('write', 'closed', 'open')),
  due timestamptz,
  show_names boolean not null default true,
  to_teacher boolean not null default true,
  to_class boolean not null default true,
  theme text not null default '',
  opened_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.rp_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rp_rooms(id) on delete cascade,
  email text not null check (email = lower(email)),
  name text not null,
  number int not null default 0,
  role text not null default 'student' check (role in ('student', 'teacher', 'class')),   -- class = '우리 반에게' 칸 (사람이 아님)
  theme text not null default '',                  -- 받은 사람이 고른 내 롤링페이퍼 테마
  unique (room_id, email)
);
create index if not exists rp_members_email on public.rp_members (email);
create table if not exists public.rp_notes (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rp_rooms(id) on delete cascade,
  from_id uuid not null references public.rp_members(id) on delete cascade,
  to_id uuid not null references public.rp_members(id) on delete cascade,
  body text not null,
  style jsonb not null default '{}',               -- 종이·글씨·스티커·손그림. 화면에서만 풀이하고 글자로 넣지 않는다
  thanks int not null default 0,                   -- 받은 사람이 보낸 마음 1~5
  state text not null default 'wait' check (state in ('wait', 'ok', 'back')),
  reason text not null default '',
  at timestamptz not null default clock_timestamp(),
  unique (from_id, to_id),
  check (from_id <> to_id)
);
create index if not exists rp_notes_to on public.rp_notes (to_id);
create index if not exists rp_notes_room on public.rp_notes (room_id);

alter table public.rp_config  enable row level security;
alter table public.rp_rooms   enable row level security;
alter table public.rp_members enable row level security;
alter table public.rp_notes   enable row level security;
revoke all on public.rp_config, public.rp_rooms, public.rp_members, public.rp_notes from public, anon, authenticated;

create or replace function public.rp_fail(msg text, code text default 'RP400') returns void
language plpgsql set search_path = '' as $$ begin raise exception using errcode = code, message = msg; end $$;

-- 지우는 날: 공개한 날에서 90일, 공개하지 않았으면 만든 날에서 1년
create or replace function public.rp_until(r public.rp_rooms) returns timestamptz
language sql stable set search_path = '' as $$ select coalesce(r.opened_at + interval '90 days', r.created_at + interval '1 year') $$;

create or replace function public.rp_theme(p jsonb) returns text
language sql immutable set search_path = '' as $$ select case when p->>'theme' ~ '^[a-z0-9-]{1,24}$' then p->>'theme' else '' end $$;

create or replace function public.rp_room_json(r public.rp_rooms) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'title', r.title, 'state', case when r.state = 'write' and r.due <= now() then 'closed' else r.state end,
    'due', r.due, 'theme', r.theme, 'showNames', r.show_names, 'toTeacher', r.to_teacher, 'toClass', r.to_class, 'until', public.rp_until(r)) $$;

-- 공개된 글: 이름을 숨긴 롤링페이퍼면 쓴 사람의 이름을 보내지 않고, 순서로도 짐작할 수 없게 섞는다
create or replace function public.rp_got(r public.rp_rooms, p_to uuid) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'body', o.body, 'style', o.style, 'thanks', o.thanks, 'teacher', f.role = 'teacher',
      'from', case when r.show_names or f.role = 'teacher' then f.name end)
    order by f.role = 'teacher' desc, case when r.show_names then f.number end, o.id), '[]')
  from public.rp_notes o join public.rp_members f on f.id = o.from_id where o.to_id = p_to and o.state = 'ok' $$;

-- 명단 넣기: 이메일이 같으면 같은 학생으로 보고 글을 지킨다
create or replace function public.rp_set_members(p_room uuid, p_owner text[], list jsonb) returns void
language plpgsql set search_path = '' as $$
declare c public.rp_config; bad text;
begin
  select * into c from public.rp_config where id = 1;
  if jsonb_typeof(list) is distinct from 'array' or jsonb_array_length(list) not between 2 and 60 then
    perform public.rp_fail('학생은 2명에서 60명까지 넣을 수 있어요.'); end if;
  create temp table if not exists rp_in (email text, name text, number int) on commit drop;
  truncate pg_temp.rp_in;
  insert into pg_temp.rp_in
    select lower(btrim(coalesce(x->>'email', ''))), left(btrim(coalesce(x->>'name', '')), 20),
           case when x->>'number' ~ '^\d{1,3}$' then (x->>'number')::int else 0 end
    from jsonb_array_elements(list) x;
  select email into bad from pg_temp.rp_in where name = '' or email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' limit 1;
  if found then perform public.rp_fail('이름과 이메일을 다시 확인해 주세요: ' || coalesce(nullif(bad, ''), '빈 이메일')); end if;
  select email into bad from pg_temp.rp_in group by email having count(*) > 1 limit 1;
  if found then perform public.rp_fail('같은 이메일이 두 번 있어요: ' || bad); end if;
  select email into bad from pg_temp.rp_in where email = any(p_owner) limit 1;
  if found then perform public.rp_fail('선생님 이메일은 학생 명단에 넣을 수 없어요: ' || bad); end if;
  if not c.allow_external then
    select email into bad from pg_temp.rp_in where split_part(email, '@', 2) <> c.school_domain limit 1;
    if found then perform public.rp_fail('학교 이메일만 넣을 수 있어요: ' || bad); end if;
  end if;
  delete from public.rp_members m where m.room_id = p_room and m.role = 'student'
    and not exists (select 1 from pg_temp.rp_in i where i.email = m.email);
  insert into public.rp_members (room_id, email, name, number) select p_room, email, name, number from pg_temp.rp_in
    on conflict (room_id, email) do update set name = excluded.name, number = excluded.number;
end $$;

create or replace function public.rp_write(r public.rp_rooms, w public.rp_members, p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare t public.rp_members; b text; st jsonb := coalesce(p->'style', '{}'); n public.rp_notes;
begin
  select * into t from public.rp_members where id = (p->>'to')::uuid and room_id = r.id;
  if not found or t.id = w.id or (t.role = 'teacher' and not r.to_teacher) or (t.role = 'class' and not r.to_class) then perform public.rp_fail('받는 친구를 찾지 못했어요.'); end if;
  b := regexp_replace(replace(coalesce(p->>'body', ''), E'\r', ''), '[\x01-\x09\x0b-\x1f\x7f]', ' ', 'g');
  b := btrim(regexp_replace(b, '\n\s*\n\s*\n+', E'\n\n', 'g'), E' \n');
  if b = '' then perform public.rp_fail('한마디를 써 주세요.'); end if;
  if char_length(b) > 200 then perform public.rp_fail('200자까지 쓸 수 있어요.'); end if;
  if array_length(string_to_array(b, E'\n'), 1) > 10 then perform public.rp_fail('열 줄까지 쓸 수 있어요.'); end if;
  if jsonb_typeof(st) <> 'object' or octet_length(st::text) > 6000 then perform public.rp_fail('그림이 너무 커요. 조금만 줄여 주세요.'); end if;
  insert into public.rp_notes as o (room_id, from_id, to_id, body, style, state)
    values (r.id, w.id, t.id, b, st, case when w.role = 'teacher' or t.role = 'teacher' then 'ok' else 'wait' end)
    on conflict (from_id, to_id) do update set body = excluded.body, style = excluded.style,
      state = excluded.state, reason = '', thanks = 0, at = clock_timestamp()
    returning * into n;
  return jsonb_build_object('body', n.body, 'style', n.style, 'state', n.state, 'reason', n.reason, 'thanks', n.thanks);
end $$;

create or replace function public.rp_call(p_fn text, p jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me text := lower(coalesce(auth.jwt()->>'email', ''));
  boss boolean; who text[]; r public.rp_rooms; m public.rp_members; n int;
begin
  if me = '' then perform public.rp_fail('다시 로그인해 주세요.', 'RP401'); end if;
  delete from public.rp_rooms x where public.rp_until(x) < now();
  boss := public.is_admin_email(me);
  select case when me = any(same_person) then same_person else array[me] end into who from public.rp_config where id = 1;

  if p_fn = 'me' then
    return jsonb_build_object('email', me, 'teacher', boss, 'papers', coalesce((
      select jsonb_agg(public.rp_room_json(x) || jsonb_build_object('name', mm.name) order by x.created_at desc)
      from public.rp_members mm join public.rp_rooms x on x.id = mm.room_id where mm.email = me and mm.role = 'student'), '[]'));
  end if;

  -- ---------- 학생 ----------
  if p_fn like 'student.%' then
    -- 쓰는 동안 선생님이 마감·공개하면 한쪽이 기다린다
    if p_fn = 'student.room' then select * into r from public.rp_rooms where id = (p->>'room')::uuid;
    else select * into r from public.rp_rooms where id = (p->>'room')::uuid for share; end if;
    select * into m from public.rp_members where room_id = r.id and email = me and role = 'student';
    if not found then perform public.rp_fail('이 롤링페이퍼의 명단에 없어요. 선생님께 말씀드려 주세요.', 'RP403'); end if;
    if p_fn = 'student.room' then
      return jsonb_build_object('room', public.rp_room_json(r), 'me', jsonb_build_object('id', m.id, 'name', m.name, 'number', m.number, 'theme', m.theme),
        'friends', (select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'number', f.number, 'role', f.role,
            'note', case when o.id is null then null else jsonb_build_object('body', o.body, 'style', o.style,
              'state', o.state, 'reason', o.reason, 'thanks', o.thanks) end) order by array_position(array['student', 'teacher', 'class'], f.role), f.number, f.name), '[]')
          from public.rp_members f left join public.rp_notes o on o.from_id = m.id and o.to_id = f.id
          where f.room_id = r.id and f.id <> m.id and (f.role <> 'teacher' or r.to_teacher) and (f.role <> 'class' or r.to_class)),
        'got', case when r.state = 'open' then public.rp_got(r, m.id) end,
        'classGot', case when r.state = 'open' and r.to_class then (select public.rp_got(r, c.id) from public.rp_members c where c.room_id = r.id and c.role = 'class') end);
    end if;
    if p_fn in ('student.theme', 'student.thank') then
      if r.state <> 'open' then perform public.rp_fail('아직 공개되지 않았어요.', 'RP409'); end if;
      if p_fn = 'student.theme' then
        if coalesce(p->>'theme', '') !~ '^[a-z0-9-]{0,24}$' then perform public.rp_fail('테마를 다시 골라 주세요.'); end if;
        update public.rp_members set theme = coalesce(p->>'theme', '') where id = m.id; return 'true';
      end if;
      update public.rp_notes set thanks = least(greatest(coalesce((p->>'thanks')::int, 0), 0), 5)
        where id = (p->>'note')::uuid and to_id = m.id and state = 'ok';
      if not found then perform public.rp_fail('글을 찾지 못했어요.'); end if;
      return 'true';
    end if;
    if r.state <> 'write' or r.due <= now() then perform public.rp_fail('쓰는 시간이 끝났어요.', 'RP409'); end if;
    if p_fn = 'student.write' then return public.rp_write(r, m, p); end if;
    if p_fn = 'student.erase' then
      delete from public.rp_notes where from_id = m.id and to_id = (p->>'to')::uuid; return 'true'; end if;
    perform public.rp_fail('없는 기능이에요.');
  end if;

  -- ---------- 선생님 ----------
  if not boss then perform public.rp_fail('선생님 계정으로 들어와 주세요.', 'RP403'); end if;
  if p_fn = 'teacher.rooms' then
    return coalesce((select jsonb_agg(public.rp_room_json(x) || jsonb_build_object(
        'students', (select count(*) from public.rp_members where room_id = x.id and role = 'student'),
        'notes', (select count(*) from public.rp_notes where room_id = x.id),
        'waiting', (select count(*) from public.rp_notes where room_id = x.id and state = 'wait')) order by x.created_at desc)
      from public.rp_rooms x where x.owner = any(who)), '[]');
  end if;
  if p_fn = 'teacher.roster' then
    return coalesce((select jsonb_agg(jsonb_build_object('number', student_no, 'name', name, 'email', lower(email)) order by student_no)
      from public.roster where grade::text = p->>'grade' and class_no::text = p->>'klass'), '[]');
  end if;
  if p_fn = 'teacher.create' then
    if btrim(coalesce(p->>'title', '')) = '' then perform public.rp_fail('제목을 써 주세요.'); end if;
    insert into public.rp_rooms (owner, title, due, theme, show_names, to_teacher, to_class)
      values (me, left(btrim(p->>'title'), 40), (p->>'due')::timestamptz, public.rp_theme(p), coalesce((p->>'showNames')::boolean, true),
        coalesce((p->>'toTeacher')::boolean, true), coalesce((p->>'toClass')::boolean, true))
      returning * into r;
    insert into public.rp_members (room_id, email, name, role)
      values (r.id, me, left(coalesce(nullif(btrim(p->>'teacherName'), ''), '선생님'), 20), 'teacher'), (r.id, 'class', '우리 반', 'class');
    perform public.rp_set_members(r.id, who, p->'members');
    return to_jsonb(r.id);
  end if;

  select * into r from public.rp_rooms where id = (p->>'room')::uuid and owner = any(who) for update;
  if not found then perform public.rp_fail('롤링페이퍼를 찾지 못했어요.', 'RP403'); end if;
  if p_fn = 'teacher.room' then
    return jsonb_build_object('room', public.rp_room_json(r),
      'members', (select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'number', x.number, 'email', case when x.role <> 'class' then x.email end, 'role', x.role, 'theme', x.theme)
        order by array_position(array['student', 'teacher', 'class'], x.role), x.number, x.name) from public.rp_members x where x.room_id = r.id),
      'notes', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'from', o.from_id, 'to', o.to_id, 'body', o.body, 'style', o.style,
        'thanks', o.thanks, 'state', o.state, 'reason', o.reason, 'at', o.at) order by o.at), '[]') from public.rp_notes o where o.room_id = r.id));
  end if;
  if p_fn = 'teacher.save' then
    if btrim(coalesce(p->>'title', '')) = '' then perform public.rp_fail('제목을 써 주세요.'); end if;
    update public.rp_rooms set title = left(btrim(p->>'title'), 40), due = (p->>'due')::timestamptz,
      show_names = coalesce((p->>'showNames')::boolean, true), to_teacher = coalesce((p->>'toTeacher')::boolean, true),
      to_class = coalesce((p->>'toClass')::boolean, true), theme = public.rp_theme(p) where id = r.id;
    update public.rp_members set name = left(coalesce(nullif(btrim(p->>'teacherName'), ''), '선생님'), 20) where room_id = r.id and role = 'teacher';
    return 'true';
  end if;
  if p_fn = 'teacher.members' then perform public.rp_set_members(r.id, who, p->'members'); return 'true'; end if;
  if p_fn = 'teacher.state' then
    if p->>'state' not in ('write', 'closed', 'open') or p->>'state' is null then perform public.rp_fail('다시 골라 주세요.'); end if;
    update public.rp_rooms set state = p->>'state', opened_at = case when p->>'state' = 'open' then coalesce(opened_at, now()) end,
      due = case when p->>'state' = 'write' and due <= now() then null else due end where id = r.id;   -- 마감이 지난 뒤 다시 열면 마감을 비운다
    return 'true';
  end if;
  if p_fn = 'teacher.review' then
    if p->>'state' not in ('ok', 'back', 'wait') or p->>'state' is null then perform public.rp_fail('다시 골라 주세요.'); end if;
    -- 선생님이 본 뒤에 학생이 고친 글은 건드리지 않는다(at이 다름). 못 바꾼 수를 돌려준다.
    update public.rp_notes o set state = p->>'state', reason = case when p->>'state' = 'back' then left(btrim(coalesce(p->>'reason', '')), 100) else '' end
      from jsonb_array_elements(p->'notes') x, public.rp_members f, public.rp_members t
      where o.id = (x->>'id')::uuid and o.room_id = r.id and o.at = (x->>'at')::timestamptz
        and f.id = o.from_id and t.id = o.to_id and f.role = 'student' and t.role <> 'teacher';
    get diagnostics n = row_count;
    return to_jsonb(jsonb_array_length(p->'notes') - n);
  end if;
  if p_fn in ('teacher.write', 'teacher.erase') then
    select * into m from public.rp_members where room_id = r.id and role = 'teacher';
    if p_fn = 'teacher.write' then return public.rp_write(r, m, p); end if;
    delete from public.rp_notes where from_id = m.id and to_id = (p->>'to')::uuid; return 'true';
  end if;
  if p_fn = 'teacher.remove' then delete from public.rp_rooms where id = r.id; return 'true'; end if;
  perform public.rp_fail('없는 기능이에요.');
  return null;
end $$;

-- 로그인한 사람만 rp_call을 부를 수 있다. 나머지 함수는 서버 안에서만 쓴다.
revoke all on function public.rp_fail(text, text), public.rp_until(public.rp_rooms), public.rp_room_json(public.rp_rooms),
  public.rp_theme(jsonb), public.rp_got(public.rp_rooms, uuid),
  public.rp_set_members(uuid, text[], jsonb), public.rp_write(public.rp_rooms, public.rp_members, jsonb), public.rp_call(text, jsonb) from public, anon, authenticated;
grant execute on function public.rp_call(text, jsonb) to authenticated;

-- 확인: 설정 1줄, 표 4개
select (select count(*) from public.rp_config) as config_rows,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name like 'rp\_%') as rp_tables;
