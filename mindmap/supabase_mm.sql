-- MY Mind Map · 생각 지도 — 표와 서버 함수 (Claude, 2026-12-29)
-- 브라우저는 표를 직접 읽지 못하고 mm_call 하나만 부른다. 누가 무엇을 보고 고칠 수 있는지는 모두 여기서 정한다.
--  · 내 지도(act_id 없음): 만든 학생만 고치고, 선생님은 볼 수 있다
--  · 수업 지도: 우리 반이 함께(all) / 모둠별(group) / 혼자(solo). 친구 지도는 선생님이 '함께 보기'를 켰을 때만 본다
--  · 학생끼리는 닉네임만, 선생님은 닉네임 · 이름 · 학번
--  · 생각(노드) 하나가 한 줄이라서 여러 명이 동시에 고쳐도 서로 덮어쓰지 않는다
-- 여러 번 실행해도 괜찮다.
create table if not exists public.mm_config (
  id int primary key default 1 check (id = 1),
  school_domain text not null default 'smy.ms.kr',
  allow_external boolean not null default false,   -- 학교 밖 이메일 허용 (기본 꺼짐)
  same_person text[] not null default '{}'         -- 한 선생님이 쓰는 여러 계정
);
insert into public.mm_config(id) values (1) on conflict do nothing;
do $$ begin
  if to_regclass('public.bd_config') is not null then
    execute 'update public.mm_config set same_person = (select same_person from public.bd_config where id = 1) where same_person = ''{}''';
  end if;
end $$;

create table if not exists public.mm_acts (          -- 수업 (선생님이 연다)
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  title text not null,
  guide text not null default '',
  classes text[] not null default '{}',            -- '2-1' 모양. 비어 있으면 모든 학생
  way text not null default 'all' check (way in ('all', 'group', 'solo')),
  groups int not null default 6 check (groups between 2 and 12),
  seats int not null default 0 check (seats between 0 and 12),       -- 한 모둠 인원 (0 = 제한 없음)
  power text not null default 'own' check (power in ('own', 'free')), -- 내 생각만 고치기 / 모두의 생각 고치기
  keep boolean not null default true,              -- 선생님이 넣은 틀을 학생이 못 바꾼다
  topic boolean not null default false,            -- 가운데 주제는 학생이 정한다 (틀을 지켜도)
  anon boolean not null default false,             -- 학생끼리 닉네임도 숨긴다
  look text not null default '',
  shape text not null default '',
  starter jsonb not null default '[]',             -- 처음 틀
  state text not null default 'open' check (state in ('open', 'closed', 'hidden')),   -- 쓰는 중 / 보기만 / 숨김
  show boolean not null default false,             -- 친구 지도 함께 보기
  due timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.mm_maps (
  id uuid primary key default gen_random_uuid(),
  act_id uuid references public.mm_acts(id) on delete cascade,
  owner text check (owner = lower(owner)),         -- 내 지도와 solo만. 함께 만드는 지도는 null
  klass text not null default '',
  grp int not null default 0,
  look text not null default '',
  shape text not null default '',
  rev bigint not null default 1,                   -- 무엇이든 바뀔 때마다 1씩 (바뀐 것만 보내려고)
  meta_rev bigint not null default 1,              -- 지도 정보가 바뀐 때의 rev
  done boolean not null default false,             -- 완성했어요
  lock boolean not null default false,             -- 선생님이 잠시 잠금
  comment text not null default '',                -- 선생님 한마디
  dead boolean not null default false,             -- 휴지통 (내 지도만)
  created_at timestamptz not null default now(),
  at timestamptz not null default clock_timestamp()
);
create unique index if not exists mm_maps_solo on public.mm_maps (act_id, owner) where act_id is not null and owner is not null;
create unique index if not exists mm_maps_team on public.mm_maps (act_id, klass, grp) where act_id is not null and owner is null;
create index if not exists mm_maps_owner on public.mm_maps (owner) where act_id is null;
create table if not exists public.mm_nodes (         -- 생각 하나. link가 있으면 두 생각을 잇는 선(parent → link)
  map_id uuid not null references public.mm_maps(id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9]{4,16}$'),
  parent text,                                     -- 가운데 주제(root)만 null
  link text,
  pos double precision not null default 0,
  side smallint not null default 0 check (side between -1 and 1),
  text text not null default '',
  note text not null default '',
  emoji text not null default '',
  color smallint not null default 0,
  mark smallint not null default 0,
  fix boolean not null default false,              -- 선생님의 틀
  seed boolean not null default false,             -- 틀이나 복사로 들어온 것 (활동 기록에 세지 않는다)
  email text not null check (email = lower(email)),
  dead boolean not null default false,
  gone_by text,
  rev bigint not null default 1,
  created_at timestamptz not null default clock_timestamp(),
  primary key (map_id, id)
);
create index if not exists mm_nodes_rev on public.mm_nodes (map_id, rev);
create index if not exists mm_nodes_email on public.mm_nodes (email);
create table if not exists public.mm_people (        -- 이 지도에 들어온 사람: 번호 n(화면에는 이것만 나간다)과 지금 고치는 생각
  map_id uuid not null references public.mm_maps(id) on delete cascade,
  email text not null,
  n int not null,
  node text not null default '',
  at timestamptz not null default clock_timestamp(),
  primary key (map_id, email)
);
create table if not exists public.mm_seats (         -- 모둠 자리
  act_id uuid not null references public.mm_acts(id) on delete cascade,
  email text not null,
  map_id uuid not null references public.mm_maps(id) on delete cascade,
  primary key (act_id, email)
);
create index if not exists mm_seats_map on public.mm_seats (map_id);
alter table public.mm_config enable row level security;
alter table public.mm_acts   enable row level security;
alter table public.mm_maps   enable row level security;
alter table public.mm_nodes  enable row level security;
alter table public.mm_people enable row level security;
alter table public.mm_seats  enable row level security;
revoke all on public.mm_config, public.mm_acts, public.mm_maps, public.mm_nodes, public.mm_people, public.mm_seats from public, anon, authenticated;

-- ---------- 작은 도구 ----------
create or replace function public.mm_fail(msg text, code text default 'MM400') returns void
language plpgsql set search_path = '' as $$ begin raise exception using errcode = code, message = msg; end $$;

create or replace function public.mm_line(t text, n int) returns text
language sql immutable set search_path = '' as $$ select btrim(left(btrim(regexp_replace(coalesce(t, ''), '[\x01-\x1f\x7f\s]+', ' ', 'g')), n)) $$;

create or replace function public.mm_para(t text, n int) returns text   -- 줄바꿈은 살린다
language sql immutable set search_path = '' as $$
  select btrim(left(btrim(regexp_replace(regexp_replace(replace(coalesce(t, ''), E'\r', ''), '[\x01-\x09\x0b-\x1f\x7f]', ' ', 'g'), '\n{3,}', E'\n\n', 'g'), E' \n'), n), E' \n') $$;

create or replace function public.mm_word(t text) returns text   -- 모습 이름
language sql immutable set search_path = '' as $$ select case when t ~ '^[a-z0-9-]{1,24}$' then t else '' end $$;

create or replace function public.mm_emoji(t text) returns text   -- 이모지만. 글자와 꺾쇠는 버린다
language sql immutable set search_path = '' as $$ select case when length(coalesce(t, '')) between 1 and 16 and t !~ '[A-Za-z<>"''&\\가-힣]' then t else '' end $$;

create or replace function public.mm_num(t text, d double precision) returns double precision   -- 이상한 숫자(NaN, 끝없이 큰 수)는 버린다
language sql immutable set search_path = '' as $$ select case when t ~ '^-?[0-9]{1,9}(\.[0-9]{1,17})?$' then t::double precision else d end $$;

create or replace function public.mm_int(t text, lo int, hi int) returns int
language sql immutable set search_path = '' as $$ select greatest(least(round(public.mm_num(t, 0))::int, hi), lo) $$;

create or replace function public.mm_nick(p_email text) returns text
language sql stable set search_path = '' as $$ select coalesce((select nickname from public.profiles where lower(email) = p_email limit 1), '이름 없는 친구') $$;

create or replace function public.mm_class(p_email text) returns text
language sql stable set search_path = '' as $$ select grade || '-' || class_no from public.roster where lower(email) = p_email limit 1 $$;

-- 사람 정보. full이면 이름과 학번까지 (선생님에게만)
create or replace function public.mm_who(p_email text, full_name boolean, hide boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('nick', case when public.is_admin_email(p_email) then '선생님' when hide and not full_name then '친구' else public.mm_nick(p_email) end)
    || case when full_name then (select jsonb_build_object('email', p_email, 'name', coalesce(max(r.name), split_part(p_email, '@', 1)), 'number', max(r.grade * 10000 + r.class_no * 100 + r.student_no)::text)
      from public.roster r where lower(r.email) = p_email) else '{}' end $$;

create or replace function public.mm_open(a public.mm_acts) returns boolean
language sql stable set search_path = '' as $$ select a.state = 'open' and (a.due is null or a.due > now()) $$;

create or replace function public.mm_can_see(a public.mm_acts, me text) returns boolean
language sql stable set search_path = '' as $$ select a.state <> 'hidden' and (a.classes = '{}' or coalesce(public.mm_class(me) = any(a.classes), false)) $$;

create or replace function public.mm_mine(a public.mm_acts, me text) returns boolean   -- 이 선생님의 수업인가 (같은 선생님의 다른 계정 포함)
language sql stable set search_path = '' as $$
  select public.is_admin_email(me) and (a.owner = me or exists (select 1 from public.mm_config c where me = any(c.same_person) and a.owner = any(c.same_person))) $$;

-- 이 지도에서 내 역할: boss 모두 / edit 모두의 생각 / add 내 생각만 / see 보기만 / null 볼 수 없음
create or replace function public.mm_role(m public.mm_maps, me text) returns text
language plpgsql stable set search_path = '' as $$
declare a public.mm_acts; member boolean;
begin
  if m.id is null then return null; end if;
  if m.act_id is null then
    if m.owner = me then return case when m.dead then 'see' else 'edit' end; end if;
    return case when public.is_admin_email(me) and not m.dead then 'see' end;
  end if;
  select * into a from public.mm_acts where id = m.act_id;
  if public.mm_mine(a, me) then return 'boss'; end if;
  member := case a.way when 'solo' then m.owner = me
    when 'group' then exists (select 1 from public.mm_seats s where s.act_id = a.id and s.email = me and s.map_id = m.id)
    else public.mm_can_see(a, me) and m.klass = coalesce(public.mm_class(me), '') end;
  if member and public.mm_can_see(a, me) then
    if not public.mm_open(a) or m.lock then return 'see'; end if;
    return case when a.way = 'solo' or a.power = 'free' then 'edit' else 'add' end;
  end if;
  if member and a.way <> 'all' then return 'see'; end if;   -- 수업을 숨겨도 내가 만든 지도는 본다
  return case when a.show and public.mm_can_see(a, me) then 'see' end;
end $$;

create or replace function public.mm_person(p_map uuid, p_email text) returns int   -- 지도 안에서 쓰는 사람 번호
language plpgsql set search_path = '' as $$
declare k int;
begin
  select n into k from public.mm_people where map_id = p_map and email = p_email;
  if k is not null then return k; end if;
  perform pg_advisory_xact_lock(hashtext('mm:p:' || p_map));
  insert into public.mm_people (map_id, email, n) select p_map, p_email, coalesce(max(n), 0) + 1 from public.mm_people where map_id = p_map on conflict (map_id, email) do nothing;
  select n into k from public.mm_people where map_id = p_map and email = p_email;
  return k;
end $$;

create or replace function public.mm_alive(p_map uuid, p_id text) returns text   -- 살아 있는 가장 가까운 윗생각
language plpgsql stable set search_path = '' as $$
declare q public.mm_nodes; k text := p_id;
begin
  for i in 1..60 loop
    select * into q from public.mm_nodes where map_id = p_map and id = k;
    if not found or k = 'root' then return 'root'; end if;
    if not q.dead and q.link is null then return k; end if;
    k := q.parent;
  end loop;
  return 'root';
end $$;

create or replace function public.mm_under(p_map uuid, p_id text) returns text[]   -- 이 생각과 그 아래 살아 있는 생각 모두
language sql stable set search_path = '' as $$
  with recursive t as (
    select id, 1 d from public.mm_nodes where map_id = p_map and id = p_id
    union all select c.id, t.d + 1 from public.mm_nodes c join t on c.parent = t.id where c.map_id = p_map and not c.dead and c.link is null and t.d < 60)
  select coalesce(array_agg(id), '{}') from t $$;

-- ---------- 화면으로 보내는 모양 ----------
create or replace function public.mm_node_json(x public.mm_nodes, p_n int) returns jsonb   -- 기본값은 빼고 보낸다
language sql immutable set search_path = '' as $$
  select case when x.dead then jsonb_build_object('id', x.id, 'dead', true) else jsonb_strip_nulls(jsonb_build_object('id', x.id, 'parent', x.parent, 'link', x.link, 'pos', nullif(x.pos, 0), 'side', nullif(x.side, 0),
    'text', nullif(x.text, ''), 'note', nullif(x.note, ''), 'emoji', nullif(x.emoji, ''), 'color', nullif(x.color, 0), 'mark', nullif(x.mark, 0), 'fix', nullif(x.fix, false), 'seed', nullif(x.seed, false),
    'by', p_n, 'born', floor(extract(epoch from x.created_at)))) end $$;

create or replace function public.mm_mini(p_map uuid) returns jsonb   -- 작은 그림용: 글과 자리만
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', x.id, 'parent', x.parent, 'link', x.link, 'pos', nullif(x.pos, 0), 'side', nullif(x.side, 0), 'text', nullif(x.text, ''),
    'emoji', nullif(x.emoji, ''), 'color', nullif(x.color, 0), 'mark', nullif(x.mark, 0))) order by x.pos, x.id), '[]') from public.mm_nodes x where x.map_id = p_map and not x.dead $$;

create or replace function public.mm_act_json(a public.mm_acts, boss boolean) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', a.id, 'title', a.title, 'guide', a.guide, 'classes', to_jsonb(a.classes), 'way', a.way, 'groups', a.groups, 'seats', a.seats, 'power', a.power, 'keep', a.keep, 'topic', a.topic,
    'anon', a.anon, 'look', a.look, 'shape', a.shape, 'show', a.show, 'due', a.due, 'createdAt', a.created_at, 'state', case when a.state = 'open' and not public.mm_open(a) then 'closed' else a.state end)
    || case when boss then jsonb_build_object('starter', a.starter) else '{}' end $$;

-- 지도 한 장의 요약. full이면 선생님용
create or replace function public.mm_card(m public.mm_maps, full_name boolean, hide boolean default false) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'title', coalesce((select text from public.mm_nodes where map_id = m.id and id = 'root'), ''), 'look', m.look, 'shape', m.shape, 'klass', m.klass, 'grp', m.grp,
    'rev', m.rev, 'done', m.done, 'at', m.at, 'count', (select count(*) from public.mm_nodes where map_id = m.id and not dead and link is null and id <> 'root'),
    'who', case when m.owner is not null then public.mm_who(m.owner, full_name, hide) end)
    || case when full_name then jsonb_build_object('lock', m.lock, 'comment', m.comment) else '{}' end $$;

create or replace function public.mm_map_json(m public.mm_maps, me text, p_role text) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'look', m.look, 'shape', m.shape, 'klass', m.klass, 'grp', m.grp, 'done', m.done, 'lock', m.lock, 'dead', m.dead, 'mine', coalesce(m.owner = me, false),
    'member', p_role in ('edit', 'add', 'boss') or coalesce(m.owner = me, false) or exists (select 1 from public.mm_seats s where s.map_id = m.id and s.email = me),
    'who', case when m.owner is not null and m.owner <> me then public.mm_who(m.owner, public.is_admin_email(me), coalesce(a.anon, false)) end,
    'comment', case when p_role = 'boss' or public.is_admin_email(me) or m.owner = me or exists (select 1 from public.mm_seats s where s.map_id = m.id and s.email = me)
      or (a.way = 'all' and m.klass = coalesce(public.mm_class(me), '')) then m.comment else '' end,
    'act', case when a.id is not null then public.mm_act_json(a, false) end)
  from (select 1) one left join public.mm_acts a on a.id = m.act_id $$;

-- ---------- 틀 넣기 (새 지도, 복사, 수업의 처음 틀) ----------
-- nodes: [{id, parent, link, pos, side, text, note, emoji, color, mark}], 첫 줄은 id 'root'
create or replace function public.mm_clean(nodes jsonb, lim int) returns jsonb   -- 틀을 검사하고 다듬는다. 부모가 먼저 나와야 한다
language plpgsql immutable set search_path = '' as $$
declare q jsonb; seen text[] := '{}'; res jsonb := '[]'; nid text; par text; lk text; tx text; em text; i int := 0;
begin
  if jsonb_typeof(nodes) is distinct from 'array' then perform public.mm_fail('지도의 틀을 다시 골라 주세요.'); end if;
  if jsonb_array_length(nodes) > lim then perform public.mm_fail('한 지도에는 생각을 ' || lim || '개까지 넣을 수 있어요.'); end if;
  for q in select x from jsonb_array_elements(nodes) x loop
    i := i + 1; nid := q->>'id'; par := q->>'parent'; lk := q->>'link'; tx := public.mm_para(q->>'text', 120); em := public.mm_emoji(q->>'emoji');
    if nid is null or nid !~ '^[a-z0-9]{4,16}$' or nid = any(seen) then perform public.mm_fail('지도의 틀을 읽지 못했어요.'); end if;
    if (i = 1) <> (nid = 'root') or (i > 1 and (par is null or not par = any(seen))) or (lk is not null and not lk = any(seen)) then perform public.mm_fail('지도의 틀을 읽지 못했어요.'); end if;
    if tx = '' and em = '' and lk is null and i > 1 then continue; end if;
    seen := seen || nid;
    res := res || jsonb_build_array(jsonb_build_object('id', nid, 'parent', case when i > 1 then par end, 'link', lk, 'pos', public.mm_num(q->>'pos', i), 'side', public.mm_int(q->>'side', -1, 1),
      'text', tx, 'note', public.mm_para(q->>'note', 600), 'emoji', em, 'color', public.mm_int(q->>'color', 0, 12), 'mark', public.mm_int(q->>'mark', 0, 3)));
  end loop;
  if i = 0 then perform public.mm_fail('가운데 주제를 써 주세요.'); end if;
  return res;
end $$;

create or replace function public.mm_seed(p_map uuid, p_email text, nodes jsonb, p_fix boolean, p_topic boolean) returns void
language sql set search_path = '' as $$
  insert into public.mm_nodes (map_id, id, parent, link, pos, side, text, note, emoji, color, mark, fix, seed, email)
  select p_map, q->>'id', q->>'parent', q->>'link', (q->>'pos')::float8, (q->>'side')::int, q->>'text', q->>'note', q->>'emoji', (q->>'color')::int, (q->>'mark')::int,
    p_fix and not (p_topic and q->>'id' = 'root'), true, p_email from jsonb_array_elements(nodes) q $$;

create or replace function public.mm_new_map(p_act public.mm_acts, p_owner text, p_klass text, p_grp int) returns uuid   -- 수업 지도 한 장. 동시에 눌러도 한 장만 생긴다
language plpgsql set search_path = '' as $$
declare rid uuid;
begin
  perform pg_advisory_xact_lock(hashtext('mm:a:' || p_act.id || coalesce(p_owner, '') || p_klass || p_grp));
  select id into rid from public.mm_maps where act_id = p_act.id and owner is not distinct from p_owner and (p_owner is not null or (klass = p_klass and grp = p_grp));
  if rid is not null then return rid; end if;
  insert into public.mm_maps (act_id, owner, klass, grp, look, shape) values (p_act.id, p_owner, p_klass, p_grp, p_act.look, p_act.shape) returning id into rid;
  perform public.mm_person(rid, p_act.owner);
  perform public.mm_seed(rid, p_act.owner, p_act.starter, p_act.keep, p_act.topic);
  return rid;
end $$;

create or replace function public.mm_meta(p_map uuid) returns void   -- 지도 정보가 바뀌었다고 표시한다
language sql set search_path = '' as $$ update public.mm_maps set rev = rev + 1, meta_rev = rev + 1 where id = p_map $$;

-- ---------- 고치기 ----------
-- ops: add {id,parent,pos,side,text,note,emoji,color,mark,link} · set {id, 바꿀 것만} · del {id} · back {ids}
-- 같은 요청을 두 번 받아도 결과가 같다(인터넷이 끊겨 다시 보내도 괜찮다). 못 받아들인 것은 [{id, why}]로 돌려준다
create or replace function public.mm_push(m public.mm_maps, me text, p_role text, ops jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  q jsonb; k text; nid text; why text; res jsonb := '[]'; x public.mm_nodes; r bigint; alive int; total int; ids text[]; par text; lk text; tx text; em text; boss boolean := p_role = 'boss'; i text;
begin
  if jsonb_typeof(ops) is distinct from 'array' or jsonb_array_length(ops) > 120 then perform public.mm_fail('한꺼번에 너무 많이 바꿨어요.'); end if;
  update public.mm_maps set rev = rev + 1, at = clock_timestamp() where id = m.id returning rev into r;   -- 같은 지도의 변경은 여기서 줄을 선다
  select count(*) filter (where not dead), count(*) into alive, total from public.mm_nodes where map_id = m.id;
  for q in select v from jsonb_array_elements(ops) v loop
    k := q->>'op'; nid := q->>'id'; why := null; x := null;
    if k <> 'back' then select * into x from public.mm_nodes where map_id = m.id and id = nid; end if;

    if k = 'add' then
      tx := public.mm_para(q->>'text', 120); em := public.mm_emoji(q->>'emoji'); lk := q->>'link';
      if x.id is not null then
        if x.email <> me then why := 'bad'; end if;   -- 내가 이미 보낸 것이면 조용히 넘어간다
      elsif nid is null or nid !~ '^[a-z0-9]{6,16}$' then why := 'bad';
      elsif alive >= 600 or total >= 5000 then why := 'full';
      elsif lk is not null then
        if lk = q->>'parent' or (select count(*) from public.mm_nodes where map_id = m.id and id in (lk, q->>'parent') and not dead and link is null) <> 2 then why := 'gone';
        else insert into public.mm_nodes (map_id, id, parent, link, text, color, email, rev) values (m.id, nid, q->>'parent', lk, public.mm_line(tx, 40), public.mm_int(q->>'color', 0, 12), me, r); alive := alive + 1; total := total + 1; end if;
      elsif tx = '' and em = '' then why := 'empty';
      else
        insert into public.mm_nodes (map_id, id, parent, pos, side, text, note, emoji, color, mark, email, rev)
          values (m.id, nid, public.mm_alive(m.id, q->>'parent'), public.mm_num(q->>'pos', 0), public.mm_int(q->>'side', -1, 1), tx, public.mm_para(q->>'note', 600), em,
            public.mm_int(q->>'color', 0, 12), public.mm_int(q->>'mark', 0, 3), me, r);
        alive := alive + 1; total := total + 1;
      end if;

    elsif k = 'set' then
      if x.id is null or x.dead then why := 'gone';
      elsif x.fix and not boss then why := 'fix';
      elsif p_role = 'add' and x.email <> me then why := 'friend';
      else
        par := case when q ? 'parent' and nid <> 'root' and x.link is null then q->>'parent' end;
        if par is not null and par is distinct from x.parent then
          if not exists (select 1 from public.mm_nodes where map_id = m.id and id = par and not dead and link is null) then why := 'gone';
          elsif par = any(public.mm_under(m.id, nid)) then why := 'loop'; end if;
        end if;
        tx := case when q ? 'text' then public.mm_para(q->>'text', case when x.link is null then 120 else 40 end) else x.text end;
        em := case when q ? 'emoji' then public.mm_emoji(q->>'emoji') else x.emoji end;
        if why is null and tx = '' and em = '' and x.link is null then why := 'empty'; end if;
        if why is null then
          update public.mm_nodes set text = tx, emoji = em, note = case when q ? 'note' then public.mm_para(q->>'note', 600) else note end,
            color = case when q ? 'color' then public.mm_int(q->>'color', 0, 12) else color end, mark = case when q ? 'mark' then public.mm_int(q->>'mark', 0, 3) else mark end,
            parent = coalesce(par, parent), pos = public.mm_num(q->>'pos', pos), side = case when q ? 'side' then public.mm_int(q->>'side', -1, 1) else side end,
            fix = case when boss and q ? 'fix' then (q->>'fix')::boolean else fix end, rev = r where map_id = m.id and id = nid;
        end if;
      end if;

    elsif k = 'del' then
      if x.id is null or x.dead then null;
      elsif nid = 'root' then why := 'bad';
      elsif x.fix and not boss then why := 'fix';
      elsif p_role = 'add' and x.email <> me then why := 'friend';
      else
        ids := case when x.link is null then public.mm_under(m.id, nid) else array[nid] end;
        if p_role = 'add' and exists (select 1 from public.mm_nodes where map_id = m.id and id = any(ids) and email <> me) then why := 'branch';
        elsif not boss and exists (select 1 from public.mm_nodes where map_id = m.id and id = any(ids) and fix) then why := 'fix';
        else
          update public.mm_nodes set dead = true, gone_by = me, rev = r where map_id = m.id and not dead and (id = any(ids) or (link is not null and (parent = any(ids) or link = any(ids))));
          select count(*) into alive from public.mm_nodes where map_id = m.id and not dead;
        end if;
      end if;

    elsif k = 'back' and jsonb_typeof(q->'ids') = 'array' then   -- 지운 것 되살리기. 위에서부터 차례로
      for i in select v from jsonb_array_elements_text(q->'ids') v limit 600 loop
        select * into x from public.mm_nodes where map_id = m.id and id = i;
        if x.id is null or not x.dead then continue; end if;
        if not boss and p_role <> 'edit' and x.gone_by is distinct from me then res := res || jsonb_build_object('id', i, 'why', 'friend'); continue; end if;
        if alive >= 600 then res := res || jsonb_build_object('id', i, 'why', 'full'); continue; end if;
        if x.link is not null and (select count(*) from public.mm_nodes where map_id = m.id and id in (x.parent, x.link) and not dead) <> 2 then continue; end if;
        update public.mm_nodes set dead = false, gone_by = null, rev = r, parent = case when link is null then public.mm_alive(m.id, x.parent) else parent end where map_id = m.id and id = i;
        alive := alive + 1;
      end loop;
    else why := 'bad';
    end if;
    if why is not null then res := res || jsonb_build_object('id', nid, 'why', why); end if;
  end loop;
  return res;
end $$;

-- 고친 것을 보내면서 바뀐 것을 받는다. {map, since, pn: 아는 사람 번호, node: 지금 고치는 생각, ops}
create or replace function public.mm_sync(me text, p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare m public.mm_maps; role text; rej jsonb := '[]'; since bigint := coalesce((p->>'since')::bigint, 0); myn int; nd text := coalesce(p->>'node', ''); boss boolean; hide boolean := false; res jsonb; shared boolean;
begin
  select * into m from public.mm_maps where id = (p->>'map')::uuid;
  role := public.mm_role(m, me);
  if role is null then perform public.mm_fail('볼 수 있는 지도가 아니에요.', 'MM403'); end if;
  boss := public.is_admin_email(me);
  shared := m.act_id is not null and m.owner is null;
  if role <> 'see' then
    myn := public.mm_person(m.id, me);
    if nd !~ '^[a-z0-9]{0,16}$' then nd := ''; end if;
    update public.mm_people set node = nd, at = clock_timestamp() where map_id = m.id and email = me and (node <> nd or at < clock_timestamp() - interval '8 seconds');
  end if;
  if jsonb_typeof(p->'ops') = 'array' and jsonb_array_length(p->'ops') > 0 then
    if role = 'see' then perform public.mm_fail('지금은 보기만 할 수 있어요.', 'MM409'); end if;
    rej := public.mm_push(m, me, role, p->'ops');
    select * into m from public.mm_maps where id = m.id;
  end if;
  res := jsonb_build_object('rev', m.rev, 'role', role, 'me', myn, 'no', rej,
    'here', case when m.act_id is not null then (select coalesce(jsonb_agg(jsonb_build_array(h.n, h.node) order by h.n), '[]') from public.mm_people h where h.map_id = m.id and h.email <> me and h.at > clock_timestamp() - interval '20 seconds') else '[]' end);
  if since = m.rev and rej = '[]' then return res || '{"same": true}'; end if;
  if m.act_id is not null then select anon into hide from public.mm_acts where id = m.act_id; end if;
  return res || jsonb_build_object(
    'map', case when since < m.meta_rev then public.mm_map_json(m, me, role) end,
    'people', (select coalesce(jsonb_agg(public.mm_who(h.email, boss, hide) || jsonb_build_object('n', h.n, 'teacher', public.is_admin_email(h.email)) order by h.n), '[]') from public.mm_people h where h.map_id = m.id and h.n > coalesce((p->>'pn')::int, 0)),
    'nodes', (select coalesce(jsonb_agg(public.mm_node_json(x, h.n) order by x.created_at, x.id), '[]') from public.mm_nodes x left join public.mm_people h on h.map_id = x.map_id and h.email = x.email
      where x.map_id = m.id and (x.rev > since or rej @> jsonb_build_array(jsonb_build_object('id', x.id))) and (since > 0 or not x.dead)));
end $$;

create or replace function public.mm_put_act(p_id uuid, me text, p jsonb) returns uuid   -- 수업 만들기·고치기 공용
language plpgsql set search_path = '' as $$
declare cl text[]; rid uuid := p_id; ti text := public.mm_line(p->>'title', 60); st jsonb := p->'starter'; wy text := coalesce(p->>'way', 'all');
begin
  if ti = '' then perform public.mm_fail('수업 이름을 써 주세요.'); end if;
  if wy not in ('all', 'group', 'solo') then perform public.mm_fail('활동 방법을 다시 골라 주세요.'); end if;
  if jsonb_typeof(coalesce(p->'classes', '[]')) <> 'array' then perform public.mm_fail('반을 다시 골라 주세요.'); end if;
  select coalesce(array_agg(distinct x order by x), '{}') into cl from jsonb_array_elements_text(coalesce(p->'classes', '[]')) x;
  if exists (select 1 from unnest(cl) x where x !~ '^[1-9]-[0-9]{1,2}$') or cardinality(cl) > 60 then perform public.mm_fail('반을 다시 골라 주세요.'); end if;
  if rid is null then
    if st is null or st = '[]' then st := jsonb_build_array(jsonb_build_object('id', 'root', 'text', ti)); end if;
    insert into public.mm_acts (owner, title, way, starter) values (me, ti, wy, public.mm_clean(st, 150)) returning id into rid;
  elsif st is not null and jsonb_typeof(st) = 'array' and st <> '[]' then   -- 이미 만든 지도에는 옛 틀이 그대로 있다
    update public.mm_acts set starter = public.mm_clean(st, 150) where id = rid;
  end if;
  -- 활동 방법은 지도가 생긴 뒤에는 바꾸지 않는다
  if exists (select 1 from public.mm_maps where act_id = rid) and exists (select 1 from public.mm_acts where id = rid and way <> wy) then perform public.mm_fail('이미 시작한 수업은 활동 방법을 바꿀 수 없어요. 새 수업을 만들어 주세요.'); end if;
  update public.mm_acts set title = ti, guide = public.mm_para(p->>'guide', 500), classes = cl, way = wy, groups = least(greatest(coalesce((p->>'groups')::int, groups), 2), 12),
    seats = least(greatest(coalesce((p->>'seats')::int, seats), 0), 12), power = case when p->>'power' in ('own', 'free') then p->>'power' else power end, keep = coalesce((p->>'keep')::boolean, keep),
    topic = coalesce((p->>'topic')::boolean, topic), anon = coalesce((p->>'anon')::boolean, anon), look = public.mm_word(p->>'look'), shape = public.mm_word(p->>'shape'), show = coalesce((p->>'show')::boolean, show),
    due = (p->>'due')::timestamptz where id = rid;
  update public.mm_maps set rev = rev + 1, meta_rev = rev + 1 where act_id = rid;
  return rid;
end $$;

-- ---------- 화면이 부르는 단 하나의 함수 ----------
create or replace function public.mm_call(p_fn text, p jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me text := lower(coalesce(auth.jwt()->>'email', ''));
  c public.mm_config; boss boolean; own boolean; a public.mm_acts; m public.mm_maps; role text; g int; k text; rid uuid; st jsonb; old uuid;
begin
  if me = '' then perform public.mm_fail('다시 로그인해 주세요.', 'MM401'); end if;
  select * into c from public.mm_config where id = 1;
  boss := public.is_admin_email(me);
  if not boss and not c.allow_external and split_part(me, '@', 2) <> c.school_domain then perform public.mm_fail('학교 계정으로 로그인해 주세요.', 'MM403'); end if;

  if p_fn = 'sync' then return public.mm_sync(me, p); end if;

  if p_fn = 'me' then
    k := public.mm_class(me);
    return jsonb_build_object('teacher', boss, 'nick', public.mm_nick(me), 'klass', k,
      'acts', case when boss then '[]' else coalesce((select jsonb_agg(public.mm_act_json(x, false) || jsonb_build_object('my', case when y.id is not null then public.mm_card(y, false) || jsonb_build_object('comment', y.comment <> '',
            'mine', (select count(*) from public.mm_nodes z where z.map_id = y.id and z.email = me and not z.dead and z.link is null and not z.seed)) end) order by x.created_at desc)
          from public.mm_acts x left join public.mm_maps y on y.act_id = x.id and case x.way when 'solo' then y.owner = me when 'all' then y.klass = coalesce(k, '') else y.id = (select s.map_id from public.mm_seats s where s.act_id = x.id and s.email = me) end
          where public.mm_can_see(x, me)), '[]') end,
      'maps', coalesce((select jsonb_agg(public.mm_card(x, false) || jsonb_build_object('dead', x.dead, 'comment', x.comment <> '') order by x.at desc) from public.mm_maps x where x.act_id is null and x.owner = me), '[]'));
  end if;
  if p_fn = 'nick' then
    begin return to_jsonb(public.set_nickname(p->>'nick'));
    exception when raise_exception then perform public.mm_fail(sqlerrm); end;
  end if;

  -- ---------- 내 지도 ----------
  if p_fn in ('map.new', 'map.copy') then
    perform pg_advisory_xact_lock(hashtext('mm:n:' || me));
    if (select count(*) from public.mm_maps where act_id is null and owner = me) >= (case when boss then 500 else 60 end) then perform public.mm_fail('내 지도는 60장까지 만들 수 있어요. 휴지통을 비워 주세요.'); end if;
    if (select count(*) from public.mm_maps where act_id is null and owner = me and created_at > now() - interval '1 hour') >= 30 and not boss then perform public.mm_fail('지도를 너무 빨리 많이 만들고 있어요. 조금 뒤에 다시 해 주세요.'); end if;
    if p_fn = 'map.new' then
      st := public.mm_clean(p->'nodes', 600);
      if coalesce(st->0->>'text', '') = '' then perform public.mm_fail('가운데 주제를 써 주세요.'); end if;
      insert into public.mm_maps (owner, look, shape) values (me, public.mm_word(p->>'look'), public.mm_word(p->>'shape')) returning id into rid;
      perform public.mm_person(rid, me);
      perform public.mm_seed(rid, me, st, false, false);
    else   -- 볼 수 있는 지도를 내 지도로 복사한다
      select * into m from public.mm_maps where id = (p->>'map')::uuid;
      if public.mm_role(m, me) is null then perform public.mm_fail('볼 수 있는 지도가 아니에요.', 'MM403'); end if;
      insert into public.mm_maps (owner, look, shape) values (me, m.look, m.shape) returning id into rid;
      perform public.mm_person(rid, me);
      insert into public.mm_nodes (map_id, id, parent, link, pos, side, text, note, emoji, color, mark, seed, email, created_at)
        select rid, id, parent, link, pos, side, text, note, emoji, color, mark, true, me, created_at from public.mm_nodes where map_id = m.id and not dead;
    end if;
    return to_jsonb(rid);
  end if;
  if p_fn = 'peek' then   -- 작은 그림: 내 지도 여러 장. have {id: rev}와 같은 것은 빼고 보낸다
    return coalesce((select jsonb_object_agg(x.id, jsonb_build_object('rev', x.rev, 'look', x.look, 'shape', x.shape, 'nodes', public.mm_mini(x.id))) from (select * from public.mm_maps
      where id in (select v::uuid from jsonb_array_elements_text(coalesce(p->'ids', '[]')) v limit 60)) x
      where public.mm_role(x, me) is not null and x.rev is distinct from (p->'have'->>x.id::text)::bigint), '{}');
  end if;
  if p_fn = 'map.save' then   -- 모습, 완성 표시 (보낸 것만)
    select * into m from public.mm_maps where id = (p->>'map')::uuid for update;
    role := public.mm_role(m, me);
    if role is null then perform public.mm_fail('볼 수 있는 지도가 아니에요.', 'MM403'); end if;
    if role not in ('boss', 'edit') then perform public.mm_fail(case when role = 'add' then '지도의 모습은 선생님이 정해요.' else '지금은 보기만 할 수 있어요.' end, 'MM409'); end if;
    update public.mm_maps set look = case when p ? 'look' then public.mm_word(p->>'look') else look end, shape = case when p ? 'shape' then public.mm_word(p->>'shape') else shape end,
      done = coalesce((p->>'done')::boolean, done), at = clock_timestamp() where id = m.id;
    perform public.mm_meta(m.id);
    return 'true';
  end if;
  if p_fn in ('map.trash', 'map.erase') then
    select * into m from public.mm_maps where id = (p->>'map')::uuid and act_id is null and owner = me for update;
    if not found then perform public.mm_fail('내 지도를 찾지 못했어요.', 'MM403'); end if;
    if p_fn = 'map.trash' then update public.mm_maps set dead = coalesce((p->>'on')::boolean, true) where id = m.id; perform public.mm_meta(m.id);
    elsif m.dead then delete from public.mm_maps where id = m.id;
    else perform public.mm_fail('먼저 휴지통에 넣어 주세요.'); end if;
    return 'true';
  end if;

  -- ---------- 수업 지도 ----------
  if p_fn in ('map.open', 'act.groups', 'act.maps') then
    select * into a from public.mm_acts where id = (p->>'act')::uuid;
    own := public.mm_mine(a, me);
    if a.id is null or not (own or public.mm_can_see(a, me)) then perform public.mm_fail('볼 수 있는 수업이 아니에요.', 'MM403'); end if;
    k := coalesce(public.mm_class(me), '');
  end if;
  if p_fn = 'act.groups' then   -- 모둠 고르기: 우리 반 모둠과 닉네임
    return jsonb_build_object('act', public.mm_act_json(a, own), 'groups', (select jsonb_agg(jsonb_build_object('grp', i, 'nicks', coalesce((select jsonb_agg(case when a.anon then '친구' else public.mm_nick(s.email) end order by s.email) from public.mm_seats s
      join public.mm_maps y on y.id = s.map_id where s.act_id = a.id and y.klass = k and y.grp = i), '[]')) order by i) from generate_series(1, a.groups) i));
  end if;
  if p_fn = 'map.open' then   -- 지도에 들어간다. 없으면 만든다
    g := coalesce((p->>'grp')::int, 0);
    if own then
      if a.way = 'solo' then perform public.mm_fail('학생의 지도를 골라 주세요.'); end if;
      k := coalesce(p->>'klass', '');
      if (cardinality(a.classes) > 0 and not k = any(a.classes)) or (k <> '' and k !~ '^[1-9]-[0-9]{1,2}$') or (a.way = 'group' and g not between 1 and a.groups) then perform public.mm_fail('반과 모둠을 다시 골라 주세요.'); end if;
      return to_jsonb(public.mm_new_map(a, null, k, case when a.way = 'group' then g else 0 end));
    end if;
    if a.way = 'solo' then select id into rid from public.mm_maps where act_id = a.id and owner = me;
    elsif a.way = 'all' then select id into rid from public.mm_maps where act_id = a.id and owner is null and klass = k;
    else select map_id into rid from public.mm_seats where act_id = a.id and email = me; end if;
    if rid is not null and (a.way <> 'group' or g = 0 or g = (select grp from public.mm_maps where id = rid)) then return to_jsonb(rid); end if;
    if not public.mm_open(a) then perform public.mm_fail('이 수업은 끝나서 새로 시작할 수 없어요.', 'MM409'); end if;
    if a.way <> 'group' then return to_jsonb(public.mm_new_map(a, case when a.way = 'solo' then me end, k, 0)); end if;
    if g not between 1 and a.groups then return 'null'; end if;   -- 아직 모둠을 고르지 않았다 → 화면이 act.groups를 부른다
    perform pg_advisory_xact_lock(hashtext('mm:s:' || a.id || k));
    if rid is not null and exists (select 1 from public.mm_nodes where map_id = rid and email = me and not dead) then perform public.mm_fail('이미 생각을 쓴 모둠이 있어요. 모둠을 바꾸려면 선생님께 말씀드려 주세요.'); end if;
    if a.seats > 0 and (select count(*) from public.mm_seats s join public.mm_maps y on y.id = s.map_id where s.act_id = a.id and y.klass = k and y.grp = g) >= a.seats then perform public.mm_fail('이 모둠은 자리가 다 찼어요. 다른 모둠을 골라 주세요.', 'MM409'); end if;
    rid := public.mm_new_map(a, null, k, g);
    insert into public.mm_seats (act_id, email, map_id) values (a.id, me, rid) on conflict (act_id, email) do update set map_id = excluded.map_id;
    perform public.mm_meta(rid);
    return to_jsonb(rid);
  end if;
  if p_fn = 'act.maps' then   -- 모아 보기. have {id: rev}와 같은 지도는 nodes를 빼고 보낸다
    if not own and not a.show then perform public.mm_fail('아직 친구 지도를 볼 수 없어요.', 'MM403'); end if;
    return jsonb_build_object('act', public.mm_act_json(a, own), 'maps', coalesce((select jsonb_agg(public.mm_card(x, own, a.anon)
        || case when x.rev is distinct from (p->'have'->>x.id::text)::bigint then jsonb_build_object('nodes', public.mm_mini(x.id)) else '{}' end
        || case when a.way = 'group' then jsonb_build_object('team', (select coalesce(jsonb_agg(public.mm_who(s.email, own, a.anon) order by s.email), '[]') from public.mm_seats s where s.map_id = x.id)) else '{}' end
        order by x.klass, x.grp, (select r.student_no from public.roster r where lower(r.email) = x.owner limit 1), x.created_at) from public.mm_maps x where x.act_id = a.id and (p->>'klass' is null or x.klass = p->>'klass')), '[]'));
  end if;

  -- ---------- 선생님 ----------
  if not boss then perform public.mm_fail('선생님 계정으로 들어와 주세요.', 'MM403'); end if;
  if p_fn = 'teacher.classes' then
    return coalesce((select jsonb_agg(jsonb_build_object('id', gr || '-' || kl, 'grade', gr, 'klass', kl, 'students', cnt) order by gr, kl)
      from (select grade gr, class_no kl, count(*) cnt from public.roster where grade is not null and class_no is not null group by 1, 2) x), '[]');
  end if;
  if p_fn = 'teacher.acts' then
    return coalesce((select jsonb_agg(public.mm_act_json(x, true) || jsonb_build_object('maps', (select count(*) from public.mm_maps where act_id = x.id), 'cover', (select id from public.mm_maps where act_id = x.id order by at desc, id limit 1), 'done', (select count(*) from public.mm_maps where act_id = x.id and done),
        'thoughts', (select count(*) from public.mm_nodes z join public.mm_maps y on y.id = z.map_id where y.act_id = x.id and not z.dead and z.link is null and not z.seed)) order by x.created_at desc)
      from public.mm_acts x where public.mm_mine(x, me)), '[]');
  end if;
  if p_fn = 'teacher.create' then return to_jsonb(public.mm_put_act(null, me, p)); end if;
  if p_fn = 'teacher.personal' then   -- 학생들이 스스로 만든 지도 (휴지통 제외)
    return coalesce((select jsonb_agg(public.mm_card(x, true) order by x.at desc) from (select y.* from public.mm_maps y where y.act_id is null and not y.dead and not public.is_admin_email(y.owner)
      and (p->>'klass' is null or public.mm_class(y.owner) = p->>'klass') order by y.at desc limit 200) x), '[]');
  end if;
  if p_fn = 'teacher.hub' then   -- MY Teacher Hub 집계용: 학생 × 지도마다 한 줄 (틀과 복사로 들어온 생각은 세지 않는다)
    return coalesce((select jsonb_agg(jsonb_build_object('email', z.email, 'map', z.map_id, 'title', z.title, 'way', z.way, 'n', z.n, 'done', z.done, 'at', z.at) order by z.at) from (
      select x.email, x.map_id, coalesce(q.title, (select text from public.mm_nodes where map_id = x.map_id and id = 'root'), '') title, coalesce(q.way, 'mine') way, count(*) n, y.done, max(x.created_at) at
        from public.mm_nodes x join public.mm_maps y on y.id = x.map_id and not y.dead left join public.mm_acts q on q.id = y.act_id
        where not x.dead and x.link is null and not x.seed and not public.is_admin_email(x.email) group by x.email, x.map_id, q.title, q.way, y.done) z), '[]');
  end if;
  if p_fn = 'teacher.map' then   -- 잠금, 한마디, 완성 표시 (보낸 것만). 학생의 내 지도에는 한마디만
    select * into m from public.mm_maps where id = (p->>'map')::uuid for update;
    role := public.mm_role(m, me);
    if role is null or not (role = 'boss' or m.act_id is null) then perform public.mm_fail('지도를 찾지 못했어요.', 'MM403'); end if;
    update public.mm_maps set comment = case when p ? 'comment' then public.mm_para(p->>'comment', 300) else comment end,
      lock = case when role = 'boss' then coalesce((p->>'lock')::boolean, lock) else lock end, done = case when role = 'boss' then coalesce((p->>'done')::boolean, done) else done end where id = m.id;
    perform public.mm_meta(m.id);
    return 'true';
  end if;

  select * into a from public.mm_acts where id = (p->>'act')::uuid for update;
  if a.id is null or not public.mm_mine(a, me) then perform public.mm_fail('수업을 찾지 못했어요.', 'MM403'); end if;
  if p_fn = 'teacher.save' then perform public.mm_put_act(a.id, me, p); return 'true'; end if;
  if p_fn = 'teacher.state' then   -- 열기·닫기·숨기기, 함께 보기, 모두 잠금 (보낸 것만)
    if p ? 'state' and coalesce(p->>'state', '') not in ('open', 'closed', 'hidden') then perform public.mm_fail('다시 골라 주세요.'); end if;
    update public.mm_acts set state = coalesce(p->>'state', state), show = coalesce((p->>'show')::boolean, show), due = case when p->>'state' = 'open' and due <= now() then null else due end where id = a.id;
    if p ? 'lock' then update public.mm_maps set lock = (p->>'lock')::boolean where act_id = a.id and (p->>'klass' is null or klass = p->>'klass'); end if;
    update public.mm_maps set rev = rev + 1, meta_rev = rev + 1 where act_id = a.id;
    return 'true';
  end if;
  if p_fn = 'teacher.students' then   -- 참여 현황 (반을 정하지 않았으면 들어온 학생만)
    return (select coalesce(jsonb_agg(public.mm_who(lower(q.email), true) || jsonb_build_object('klass', q.grade || '-' || q.class_no, 'grp', coalesce(y.grp, 0), 'map', y.id, 'done', coalesce(y.done, false),
        'thoughts', (select count(*) from public.mm_nodes z join public.mm_maps w on w.id = z.map_id where w.act_id = a.id and z.email = lower(q.email) and not z.dead and z.link is null and not z.seed)) order by q.grade, q.class_no, q.student_no), '[]')
      from public.roster q left join public.mm_maps y on y.act_id = a.id and case a.way when 'solo' then y.owner = lower(q.email) when 'group' then y.id = (select s.map_id from public.mm_seats s where s.act_id = a.id and s.email = lower(q.email))
        else y.klass = q.grade || '-' || q.class_no end
      where not public.is_admin_email(q.email) and (q.grade || '-' || q.class_no = any(a.classes) or (a.classes = '{}' and exists (select 1 from public.mm_people h join public.mm_maps w on w.id = h.map_id where w.act_id = a.id and h.email = lower(q.email)))));
  end if;
  if p_fn = 'teacher.seat' then   -- 학생을 모둠에 앉힌다 (grp 0 = 자리 비우기). 쓴 생각은 옛 지도에 남는다
    k := public.mm_class(lower(p->>'email')); g := coalesce((p->>'grp')::int, 0);
    if a.way <> 'group' or k is null or g not between 0 and a.groups then perform public.mm_fail('학생과 모둠을 다시 골라 주세요.'); end if;
    select map_id into old from public.mm_seats where act_id = a.id and email = lower(p->>'email');
    delete from public.mm_seats where act_id = a.id and email = lower(p->>'email');
    if g > 0 then rid := public.mm_new_map(a, null, k, g); insert into public.mm_seats (act_id, email, map_id) values (a.id, lower(p->>'email'), rid); perform public.mm_meta(rid); end if;
    if old is not null then perform public.mm_meta(old); end if;
    return 'true';
  end if;
  if p_fn = 'teacher.remove' then delete from public.mm_acts where id = a.id; return 'true'; end if;   -- 이 수업의 지도도 모두 지워진다
  perform public.mm_fail('없는 기능이에요.');
  return null;
end $$;

-- 로그인한 사람은 mm_call만 부를 수 있다. 나머지 함수는 서버 안에서만 쓴다.
do $$ declare f record; begin
  for f in select oid::regprocedure s from pg_proc where pronamespace = 'public'::regnamespace and proname like 'mm\_%' loop
    execute 'revoke all on function ' || f.s || ' from public, anon, authenticated';
  end loop;
end $$;
grant execute on function public.mm_call(text, jsonb) to authenticated;

-- 확인: 설정 1줄, 표 6개
select (select count(*) from public.mm_config) as config_rows,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name like 'mm\_%') as mm_tables,
       has_function_privilege('authenticated', 'public.mm_call(text, jsonb)', 'execute') as can_call;
