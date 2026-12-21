-- MY Cinquain · 다섯 줄 영시 전시관 — 표와 서버 함수 (Claude, 2026-12-22)
-- 브라우저는 표를 직접 읽지 못하고 cq_call 하나만 부른다. 누가 무엇을 볼 수 있는지는 모두 여기서 정한다.
--  · 학생: 자기 시 전부 + 자기 반이 볼 수 있는 전시회의 '전시된' 시 (다른 친구는 닉네임만)
--  · 선생님: 자기가 연 전시회에 낸 시 (닉네임 · 이름 · 학번). 내지 않은 초안은 쓰는 사람만 보이고 내용은 보이지 않는다
-- 여러 번 실행해도 괜찮다.
create table if not exists public.cq_config (
  id int primary key default 1 check (id = 1),
  school_domain text not null default 'smy.ms.kr',
  allow_external boolean not null default false,   -- 학교 밖 이메일 허용 (기본 꺼짐)
  same_person text[] not null default '{}'         -- 한 선생님이 쓰는 여러 계정
);
insert into public.cq_config(id) values (1) on conflict do nothing;

create table if not exists public.cq_shows (
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  title text not null,
  topic text not null default '',                  -- 주제·안내
  form text not null default 'any' check (form in ('any', 'word', 'syllable')),
  classes text[] not null default '{}',            -- '2-1' 모양. 비어 있으면 모든 학생
  review boolean not null default true,            -- 선생님이 확인한 뒤 전시
  max_poems int not null default 3 check (max_poems between 1 and 10),
  theme text not null default '',
  state text not null default 'open' check (state in ('open', 'closed', 'hidden')),   -- 받는 중 / 감상만 / 학생에게 숨김
  due timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.cq_poems (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email)),
  show_id uuid references public.cq_shows(id) on delete set null,
  form text not null default 'word' check (form in ('word', 'syllable')),
  title text not null default '',
  lines jsonb not null default '["","","","",""]',
  note text not null default '',                   -- 시인의 말
  style jsonb not null default '{}',               -- 액자·배경·글씨. 화면에서만 풀이하고 글자로 넣지 않는다
  state text not null default 'draft' check (state in ('draft', 'wait', 'ok', 'back')),
  reason text not null default '',
  comment text not null default '',                -- 선생님 한마디 (쓴 학생만 본다)
  created_at timestamptz not null default now(),
  at timestamptz not null default clock_timestamp(),
  shown_at timestamptz
);
create index if not exists cq_poems_email on public.cq_poems (email);
create index if not exists cq_poems_show on public.cq_poems (show_id, state);
create table if not exists public.cq_claps (
  poem_id uuid not null references public.cq_poems(id) on delete cascade,
  email text not null,
  kind int not null check (kind between 1 and 6),
  at timestamptz not null default now(),
  primary key (poem_id, email)
);
alter table public.cq_config enable row level security;
alter table public.cq_shows  enable row level security;
alter table public.cq_poems  enable row level security;
alter table public.cq_claps  enable row level security;
revoke all on public.cq_config, public.cq_shows, public.cq_poems, public.cq_claps from public, anon, authenticated;

create or replace function public.cq_fail(msg text, code text default 'CQ400') returns void
language plpgsql set search_path = '' as $$ begin raise exception using errcode = code, message = msg; end $$;

create or replace function public.cq_text(t text, n int) returns text   -- 한 줄로 만들고 길이를 자른다
language sql immutable set search_path = '' as $$ select btrim(left(btrim(regexp_replace(coalesce(t, ''), '[\x01-\x1f\x7f\s]+', ' ', 'g')), n)) $$;

create or replace function public.cq_theme(p jsonb) returns text
language sql immutable set search_path = '' as $$ select case when p->>'theme' ~ '^[a-z0-9-]{1,24}$' then p->>'theme' else '' end $$;

create or replace function public.cq_nick(p_email text) returns text
language sql stable set search_path = '' as $$ select coalesce((select nickname from public.profiles where lower(email) = p_email limit 1), '이름 없는 시인') $$;

create or replace function public.cq_class(p_email text) returns text   -- '2-1' 또는 null
language sql stable set search_path = '' as $$ select grade || '-' || class_no from public.roster where lower(email) = p_email limit 1 $$;

create or replace function public.cq_show_json(s public.cq_shows) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', s.id, 'title', s.title, 'topic', s.topic, 'form', s.form, 'classes', to_jsonb(s.classes), 'review', s.review,
    'max', s.max_poems, 'theme', s.theme, 'state', case when s.state = 'open' and s.due <= now() then 'closed' else s.state end, 'due', s.due,
    'shown', (select count(*) from public.cq_poems where show_id = s.id and state = 'ok')) $$;

create or replace function public.cq_claps_json(p_poem uuid) returns jsonb   -- {"1": 3, "4": 1}
language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(kind, n), '{}') from (select kind, count(*) n from public.cq_claps where poem_id = p_poem group by kind) x $$;

create or replace function public.cq_poem_json(o public.cq_poems) returns jsonb   -- 쓴 학생에게 보내는 모양
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', o.id, 'show', o.show_id, 'form', o.form, 'title', o.title, 'lines', o.lines, 'note', o.note, 'style', o.style,
    'state', o.state, 'reason', o.reason, 'comment', o.comment, 'at', o.at, 'shownAt', o.shown_at, 'claps', public.cq_claps_json(o.id)) $$;

create or replace function public.cq_can_see(s public.cq_shows, me text) returns boolean
language sql stable set search_path = '' as $$ select s.state <> 'hidden' and (s.classes = '{}' or coalesce(public.cq_class(me) = any(s.classes), false)) $$;

-- 전시회 설정을 검사해서 넣는다 (만들기·고치기 공용)
create or replace function public.cq_put_show(p_id uuid, me text, p jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare cl text[]; rid uuid := p_id; ti text := public.cq_text(p->>'title', 40);
begin
  if ti = '' then perform public.cq_fail('전시회 이름을 써 주세요.'); end if;
  if jsonb_typeof(coalesce(p->'classes', '[]')) <> 'array' then perform public.cq_fail('반을 다시 골라 주세요.'); end if;
  select coalesce(array_agg(distinct x order by x), '{}') into cl from jsonb_array_elements_text(coalesce(p->'classes', '[]')) x;
  if exists (select 1 from unnest(cl) x where x !~ '^[1-9]-[0-9]{1,2}$') or cardinality(cl) > 60 then perform public.cq_fail('반을 다시 골라 주세요.'); end if;
  if rid is null then insert into public.cq_shows (owner, title) values (me, ti) returning id into rid; end if;
  update public.cq_shows set title = ti, topic = left(btrim(replace(coalesce(p->>'topic', ''), E'\r', '')), 300),
    form = case when p->>'form' in ('word', 'syllable') then p->>'form' else 'any' end, classes = cl,
    review = coalesce((p->>'review')::boolean, true), max_poems = least(greatest(coalesce((p->>'max')::int, 3), 1), 10),
    theme = public.cq_theme(p), due = (p->>'due')::timestamptz where id = rid;
  return rid;
end $$;

create or replace function public.cq_save(me text, boss boolean, p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  o public.cq_poems; s public.cq_shows; ln jsonb; st jsonb := coalesce(p->'style', '{}'); send boolean := coalesce((p->>'submit')::boolean, false);
  sid uuid := (p->>'show')::uuid; f text := coalesce(p->>'form', 'word'); ns text;
begin
  -- 같은 학생이 두 화면에서 동시에 내도 개수 제한을 지킨다
  perform pg_advisory_xact_lock(hashtext('cq:' || me));
  if p->>'id' is not null then
    select * into o from public.cq_poems where id = (p->>'id')::uuid and email = me for update;
    if not found then perform public.cq_fail('시를 찾지 못했어요.'); end if;
  elsif (select count(*) from public.cq_poems where email = me) >= 60 then perform public.cq_fail('시는 60편까지 간직할 수 있어요. 안 쓰는 초안을 지워 주세요.');
  end if;
  if f not in ('word', 'syllable') then perform public.cq_fail('시의 종류를 다시 골라 주세요.'); end if;
  if jsonb_typeof(p->'lines') is distinct from 'array' or jsonb_array_length(p->'lines') <> 5 then perform public.cq_fail('시는 다섯 줄이어야 해요.'); end if;
  select jsonb_agg(public.cq_text(x, 60) order by i) into ln from jsonb_array_elements_text(p->'lines') with ordinality t(x, i);
  if jsonb_typeof(st) <> 'object' or octet_length(st::text) > 4000 then perform public.cq_fail('꾸미기가 너무 많아요. 조금만 줄여 주세요.'); end if;
  if o.state in ('wait', 'ok') and not send then perform public.cq_fail('이미 낸 시예요. 고쳐서 다시 내거나, 먼저 전시회에서 빼 주세요.', 'CQ409'); end if;
  if sid is not null then
    select * into s from public.cq_shows where id = sid for share;
    if not found or not (public.cq_can_see(s, me) or boss) then perform public.cq_fail('전시회를 찾지 못했어요.', 'CQ403'); end if;
  end if;
  if send then
    if sid is null then perform public.cq_fail('어느 전시회에 낼지 골라 주세요.'); end if;
    if s.state <> 'open' or s.due <= now() then perform public.cq_fail('이 전시회는 시를 받는 시간이 끝났어요.', 'CQ409'); end if;
    if s.form <> 'any' and s.form <> f then perform public.cq_fail('이 전시회에서 받는 시의 종류가 아니에요.'); end if;
    if exists (select 1 from jsonb_array_elements_text(ln) x where x = '') then perform public.cq_fail('다섯 줄을 모두 채워 주세요.'); end if;
    if (select count(*) from public.cq_poems where email = me and show_id = sid and state <> 'draft' and id is distinct from o.id) >= s.max_poems then
      perform public.cq_fail('이 전시회에는 한 사람이 ' || s.max_poems || '편까지 낼 수 있어요.'); end if;
  end if;
  ns := case when send then case when s.review and not boss then 'wait' else 'ok' end when o.state = 'back' and o.show_id is not distinct from sid then 'back' else 'draft' end;
  if o.id is null then insert into public.cq_poems (email) values (me) returning * into o; end if;
  -- 고쳐서 다시 낸 시에는 이전 칭찬 도장을 남기지 않는다 (다른 글이 되었으므로)
  if o.state = 'ok' and (o.lines <> ln or o.title <> public.cq_text(p->>'title', 40)) then delete from public.cq_claps where poem_id = o.id; end if;
  update public.cq_poems set show_id = sid, form = f, title = public.cq_text(p->>'title', 40), lines = ln, note = public.cq_text(p->>'note', 200),
    style = st, state = ns, reason = case when ns = 'back' then reason else '' end, at = clock_timestamp(),
    shown_at = case when ns = 'ok' then coalesce(shown_at, now()) end where id = o.id returning * into o;
  return public.cq_poem_json(o);
end $$;

create or replace function public.cq_call(p_fn text, p jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me text := lower(coalesce(auth.jwt()->>'email', ''));
  c public.cq_config; boss boolean; who text[]; s public.cq_shows; o public.cq_poems; n int;
begin
  if me = '' then perform public.cq_fail('다시 로그인해 주세요.', 'CQ401'); end if;
  select * into c from public.cq_config where id = 1;
  boss := public.is_admin_email(me);
  if not boss and not c.allow_external and split_part(me, '@', 2) <> c.school_domain then
    perform public.cq_fail('학교 계정으로 로그인해 주세요.', 'CQ403'); end if;
  who := case when me = any(c.same_person) then c.same_person else array[me] end;

  if p_fn = 'me' then
    return jsonb_build_object('email', me, 'teacher', boss, 'nick', public.cq_nick(me), 'klass', public.cq_class(me),
      'shows', coalesce((select jsonb_agg(public.cq_show_json(x) || jsonb_build_object('mine', (select count(*) from public.cq_poems where show_id = x.id and email = me and state <> 'draft'))
          order by x.created_at desc)
        from public.cq_shows x where case when boss then x.owner = any(who) else public.cq_can_see(x, me) end), '[]'));
  end if;
  if p_fn = 'nick' then
    begin return to_jsonb(public.set_nickname(p->>'nick'));
    exception when raise_exception then perform public.cq_fail(sqlerrm); end;
  end if;

  -- ---------- 내 시 (선생님도 자기 시를 쓸 수 있다) ----------
  if p_fn = 'poem.mine' then
    return coalesce((select jsonb_agg(public.cq_poem_json(x) order by x.at desc) from public.cq_poems x where x.email = me), '[]');
  end if;
  if p_fn = 'poem.save' then return public.cq_save(me, boss, p); end if;
  if p_fn = 'poem.withdraw' then   -- 전시회에서 빼서 초안으로
    update public.cq_poems set state = 'draft', shown_at = null, at = clock_timestamp() where id = (p->>'id')::uuid and email = me returning * into o;
    if not found then perform public.cq_fail('시를 찾지 못했어요.'); end if;
    return public.cq_poem_json(o);
  end if;
  if p_fn = 'poem.erase' then delete from public.cq_poems where id = (p->>'id')::uuid and email = me; return 'true'; end if;

  -- ---------- 전시관 ----------
  if p_fn = 'gallery' then
    select * into s from public.cq_shows where id = (p->>'show')::uuid;
    if not found or not (public.cq_can_see(s, me) or (boss and s.owner = any(who))) then perform public.cq_fail('볼 수 있는 전시회가 아니에요.', 'CQ403'); end if;
    return jsonb_build_object('show', public.cq_show_json(s), 'poems', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'form', x.form, 'title', x.title, 'lines', x.lines, 'note', x.note, 'style', x.style,
          'nick', public.cq_nick(x.email), 'teacher', public.is_admin_email(x.email), 'mine', x.email = me, 'clap', coalesce(k.kind, 0), 'shownAt', x.shown_at)
          || case when boss then jsonb_build_object('name', r.name, 'number', (r.grade * 10000 + r.class_no * 100 + r.student_no)::text) else '{}' end
        order by x.shown_at, x.id)
      from public.cq_poems x left join public.cq_claps k on k.poem_id = x.id and k.email = me
        left join lateral (select name, grade, class_no, student_no from public.roster where lower(email) = x.email limit 1) r on true
      where x.show_id = s.id and x.state = 'ok'), '[]'));
  end if;
  if p_fn = 'clap' then
    select * into o from public.cq_poems where id = (p->>'poem')::uuid and state = 'ok';
    select * into s from public.cq_shows where id = o.show_id;
    if s.id is null or not (public.cq_can_see(s, me) or (boss and s.owner = any(who))) then perform public.cq_fail('지금은 전시되지 않는 시예요.', 'CQ409'); end if;
    if o.email = me then perform public.cq_fail('내 시에는 도장을 찍을 수 없어요.'); end if;
    n := coalesce((p->>'kind')::int, 0);
    if n not between 0 and 6 then perform public.cq_fail('도장을 다시 골라 주세요.'); end if;
    if n = 0 then delete from public.cq_claps where poem_id = o.id and email = me;
    else insert into public.cq_claps (poem_id, email, kind) values (o.id, me, n) on conflict (poem_id, email) do update set kind = excluded.kind; end if;
    return 'true';
  end if;

  -- ---------- 선생님 ----------
  if not boss then perform public.cq_fail('선생님 계정으로 들어와 주세요.', 'CQ403'); end if;
  if p_fn = 'teacher.classes' then   -- 명단에 있는 반 목록
    return coalesce((select jsonb_agg(jsonb_build_object('id', g || '-' || k, 'grade', g, 'klass', k, 'students', cnt) order by g, k)
      from (select grade g, class_no k, count(*) cnt from public.roster where grade is not null and class_no is not null group by 1, 2) x), '[]');
  end if;
  if p_fn = 'teacher.shows' then
    return coalesce((select jsonb_agg(public.cq_show_json(x) || jsonb_build_object('waiting', (select count(*) from public.cq_poems where show_id = x.id and state = 'wait'),
        'drafting', (select count(*) from public.cq_poems where show_id = x.id and state = 'draft')) order by x.created_at desc)
      from public.cq_shows x where x.owner = any(who)), '[]');
  end if;
  if p_fn = 'teacher.create' then return to_jsonb(public.cq_put_show(null, me, p)); end if;
  if p_fn = 'teacher.hub' then   -- MY Teacher Hub 집계용: 모든 전시회의 낸 시 (선생님 것 제외)
    return coalesce((select jsonb_agg(jsonb_build_object('email', x.email, 'title', x.title, 'line', x.lines->>0, 'show', w.title, 'state', x.state, 'at', x.at) order by x.at)
      from public.cq_poems x join public.cq_shows w on w.id = x.show_id where x.state <> 'draft' and not public.is_admin_email(x.email)), '[]');
  end if;

  select * into s from public.cq_shows where id = (p->>'show')::uuid and owner = any(who) for update;
  if not found then perform public.cq_fail('전시회를 찾지 못했어요.', 'CQ403'); end if;
  if p_fn = 'teacher.show' then
    return jsonb_build_object('show', public.cq_show_json(s),
      'poems', (select coalesce(jsonb_agg(public.cq_poem_json(x) || jsonb_build_object('email', x.email, 'nick', public.cq_nick(x.email),
          'name', coalesce(r.name, split_part(x.email, '@', 1)), 'number', (r.grade * 10000 + r.class_no * 100 + r.student_no)::text) order by x.at), '[]')
        from public.cq_poems x left join lateral (select name, grade, class_no, student_no from public.roster where lower(email) = x.email limit 1) r on true
        where x.show_id = s.id and x.state <> 'draft'),
      -- 아직 내지 않은 학생: 누가 쓰는 중인지만 알려 주고 시 내용은 보내지 않는다
      'drafts', (select coalesce(jsonb_agg(distinct jsonb_build_object('email', x.email, 'nick', public.cq_nick(x.email),
          'name', coalesce(r.name, split_part(x.email, '@', 1)), 'number', (r.grade * 10000 + r.class_no * 100 + r.student_no)::text)), '[]')
        from public.cq_poems x left join lateral (select name, grade, class_no, student_no from public.roster where lower(email) = x.email limit 1) r on true
        where x.show_id = s.id and x.state = 'draft'),
      'students', (select coalesce(jsonb_agg(jsonb_build_object('email', lower(r.email), 'name', r.name, 'nick', public.cq_nick(lower(r.email)),
          'klass', r.grade || '-' || r.class_no, 'number', (r.grade * 10000 + r.class_no * 100 + r.student_no)::text) order by r.grade, r.class_no, r.student_no), '[]')
        from public.roster r where r.grade || '-' || r.class_no = any(s.classes) and not public.is_admin_email(r.email)));
  end if;
  if p_fn = 'teacher.save' then perform public.cq_put_show(s.id, me, p); return 'true'; end if;
  if p_fn = 'teacher.state' then
    if coalesce(p->>'state', '') not in ('open', 'closed', 'hidden') then perform public.cq_fail('다시 골라 주세요.'); end if;
    update public.cq_shows set state = p->>'state', due = case when p->>'state' = 'open' and due <= now() then null else due end where id = s.id;
    return 'true';
  end if;
  if p_fn = 'teacher.review' then
    if coalesce(p->>'state', '') not in ('ok', 'back', 'wait') or jsonb_typeof(p->'poems') is distinct from 'array' then perform public.cq_fail('다시 골라 주세요.'); end if;
    -- 선생님이 본 뒤에 학생이 고친 시(at이 다름)는 건드리지 않고, 못 바꾼 수를 돌려준다
    update public.cq_poems x set state = p->>'state', reason = case when p->>'state' = 'back' then left(btrim(coalesce(p->>'reason', '')), 200) else '' end,
        shown_at = case when p->>'state' = 'ok' then coalesce(x.shown_at, now()) end
      from jsonb_array_elements(p->'poems') q
      where x.id = (q->>'id')::uuid and x.show_id = s.id and x.state <> 'draft' and x.at = (q->>'at')::timestamptz;
    get diagnostics n = row_count;
    return to_jsonb(jsonb_array_length(p->'poems') - n);
  end if;
  if p_fn = 'teacher.comment' then
    update public.cq_poems set comment = left(btrim(coalesce(p->>'comment', '')), 200) where id = (p->>'poem')::uuid and show_id = s.id and state <> 'draft';
    if not found then perform public.cq_fail('시를 찾지 못했어요.'); end if;
    return 'true';
  end if;
  if p_fn = 'teacher.remove' then   -- 전시회만 지우고, 학생의 시는 초안으로 돌려보낸다
    update public.cq_poems set state = 'draft', show_id = null, shown_at = null where show_id = s.id;
    delete from public.cq_shows where id = s.id;
    return 'true';
  end if;
  perform public.cq_fail('없는 기능이에요.');
  return null;
end $$;

-- 로그인한 사람만 cq_call을 부를 수 있다. 나머지 함수는 서버 안에서만 쓴다.
revoke all on function public.cq_fail(text, text), public.cq_text(text, int), public.cq_theme(jsonb), public.cq_nick(text), public.cq_class(text),
  public.cq_show_json(public.cq_shows), public.cq_claps_json(uuid), public.cq_poem_json(public.cq_poems), public.cq_can_see(public.cq_shows, text),
  public.cq_put_show(uuid, text, jsonb), public.cq_save(text, boolean, jsonb), public.cq_call(text, jsonb) from public, anon, authenticated;
grant execute on function public.cq_call(text, jsonb) to authenticated;

-- 확인: 설정 1줄, 표 4개
select (select count(*) from public.cq_config) as config_rows,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name like 'cq\_%') as cq_tables;
