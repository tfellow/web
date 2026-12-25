-- MY Board · 모두의 담벼락 — 표와 서버 함수 (Claude, 2026-12-25)
-- 브라우저는 표를 직접 읽지 못하고 bd_call 하나만 부른다. 누가 무엇을 볼 수 있는지는 모두 여기서 정한다.
--  · 학생: 자기 카드 전부 + 자기 반이 볼 수 있는 게시판의 '보이는' 카드 (다른 친구는 닉네임만, 원래 파일 이름은 숨김)
--  · 선생님: 자기가 연 게시판의 모든 카드 (닉네임 · 이름 · 학번)
--  · bd_drive: 학교 드라이브 창고(Apps Script)가 한 번 쓰는 입장권으로만 부른다
-- 여러 번 실행해도 괜찮다.
create table if not exists public.bd_config (
  id int primary key default 1 check (id = 1),
  school_domain text not null default 'smy.ms.kr',
  allow_external boolean not null default false,   -- 학교 밖 이메일 허용 (기본 꺼짐)
  drive_url text not null default '',              -- 드라이브 창고 주소. 비어 있으면 파일 올리기를 숨긴다
  same_person text[] not null default '{}'         -- 한 선생님이 쓰는 여러 계정
);
insert into public.bd_config(id) values (1) on conflict do nothing;

create table if not exists public.bd_boards (
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  title text not null,
  guide text not null default '',                  -- 질문·안내
  classes text[] not null default '{}',            -- '2-1' 모양. 비어 있으면 모든 학생
  layout text not null default 'wall' check (layout in ('wall', 'cols', 'line')),   -- 담벼락 / 칸 나누기 / 순서대로
  cols text[] not null default '{}',               -- 칸 이름 (cols일 때 2~8개)
  check_text boolean not null default false,       -- 글도 확인한 뒤 보이기
  check_file boolean not null default false,       -- 사진·파일·링크는 확인한 뒤 보이기 (처음에는 모두 확인 없이 바로 보인다)
  allow_photo boolean not null default true,
  allow_file boolean not null default true,
  max_cards int not null default 5 check (max_cards between 1 and 20),
  theme text not null default '',                  -- 게시판 배경
  hall text not null default '',                   -- 전시 배경
  hall_opt jsonb not null default '{}',            -- 전시 보기 방식 (흐르기, 액자 크기, 전체 화면 메뉴). 화면에서 정해진 값만 골라 쓴다
  hall_open boolean not null default false,        -- 학생에게 전시 보기 열기
  state text not null default 'open' check (state in ('open', 'closed', 'hidden')),   -- 쓰는 중 / 보기만 / 학생에게 숨김
  due timestamptz,
  rev bigint not null default 1,                   -- 무엇이든 바뀔 때마다 1씩 늘어난다 (새 글 확인용)
  created_at timestamptz not null default now()
);
alter table public.bd_boards add column if not exists hall_opt jsonb not null default '{}';
alter table public.bd_boards alter column check_file set default false;
create table if not exists public.bd_cards (
  id bigint generated always as identity primary key,
  board_id uuid not null references public.bd_boards(id) on delete cascade,
  email text not null check (email = lower(email)),
  col int not null default 0,
  title text not null default '',
  body text not null default '',
  link text not null default '',
  style jsonb not null default '{}',               -- 색·글씨·스티커. 화면에서만 풀이하고 글자로 넣지 않는다
  state text not null default 'wait' check (state in ('wait', 'ok', 'back', 'hide')),
  reason text not null default '',
  comment text not null default '',                -- 선생님 한마디 (쓴 학생만 본다)
  pin boolean not null default false,
  hall boolean not null default true,              -- 전시에 넣기
  pos double precision not null default extract(epoch from clock_timestamp()),
  rev bigint not null default 0,
  created_at timestamptz not null default now(),
  at timestamptz not null default clock_timestamp()
);
create index if not exists bd_cards_board on public.bd_cards (board_id, rev);
create index if not exists bd_cards_email on public.bd_cards (email);
create table if not exists public.bd_files (
  id uuid primary key default gen_random_uuid(),
  board_id uuid references public.bd_boards(id) on delete set null,
  card_id bigint references public.bd_cards(id) on delete set null,
  email text not null check (email = lower(email)),
  kind text not null check (kind in ('photo', 'file')),
  name text not null default '',                   -- 원래 파일 이름 (올린 학생과 선생님만 본다)
  ext text not null default '',
  size int not null default 0,
  w int not null default 0, h int not null default 0,
  drive text unique,                               -- 드라이브 파일 주소 (kind = file)
  shared boolean not null default false,
  ticket text unique,                              -- 드라이브 창고 입장권. 한 번 쓰면 지운다
  until timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists bd_files_card on public.bd_files (card_id);
create index if not exists bd_files_email on public.bd_files (email, created_at);
create table if not exists public.bd_stamps (
  card_id bigint not null references public.bd_cards(id) on delete cascade,
  email text not null,
  kind int not null check (kind between 1 and 6),
  at timestamptz not null default now(),
  primary key (card_id, email)
);
alter table public.bd_config enable row level security;
alter table public.bd_boards enable row level security;
alter table public.bd_cards  enable row level security;
alter table public.bd_files  enable row level security;
alter table public.bd_stamps enable row level security;
revoke all on public.bd_config, public.bd_boards, public.bd_cards, public.bd_files, public.bd_stamps from public, anon, authenticated;

create or replace function public.bd_fail(msg text, code text default 'BD400') returns void
language plpgsql set search_path = '' as $$ begin raise exception using errcode = code, message = msg; end $$;

create or replace function public.bd_line(t text, n int) returns text   -- 한 줄로 만들고 길이를 자른다
language sql immutable set search_path = '' as $$ select btrim(left(btrim(regexp_replace(coalesce(t, ''), '[\x01-\x1f\x7f\s]+', ' ', 'g')), n)) $$;

create or replace function public.bd_para(t text, n int) returns text   -- 줄바꿈은 살리되 빈 줄은 두 줄까지
language sql immutable set search_path = '' as $$
  select btrim(left(btrim(regexp_replace(regexp_replace(replace(coalesce(t, ''), E'\r', ''), '[\x01-\x09\x0b-\x1f\x7f]', ' ', 'g'), '\n{3,}', E'\n\n', 'g'), E' \n'), n), E' \n') $$;

create or replace function public.bd_word(t text) returns text   -- 배경 이름
language sql immutable set search_path = '' as $$ select case when t ~ '^[a-z0-9-]{1,24}$' then t else '' end $$;

create or replace function public.bd_opt(o jsonb, old jsonb) returns jsonb   -- 전시 보기 방식: 작은 꾸러미만 받는다
language sql immutable set search_path = '' as $$ select case when jsonb_typeof(o) = 'object' and octet_length(o::text) <= 300 then o else coalesce(old, '{}') end $$;

create or replace function public.bd_nick(p_email text) returns text
language sql stable set search_path = '' as $$ select coalesce((select nickname from public.profiles where lower(email) = p_email limit 1), '이름 없는 친구') $$;

create or replace function public.bd_class(p_email text) returns text   -- '2-1' 또는 null
language sql stable set search_path = '' as $$ select grade || '-' || class_no from public.roster where lower(email) = p_email limit 1 $$;

create or replace function public.bd_open(b public.bd_boards) returns boolean
language sql stable set search_path = '' as $$ select b.state = 'open' and (b.due is null or b.due > now()) $$;

create or replace function public.bd_can_see(b public.bd_boards, me text) returns boolean
language sql stable set search_path = '' as $$ select b.state <> 'hidden' and (b.classes = '{}' or coalesce(public.bd_class(me) = any(b.classes), false)) $$;

create or replace function public.bd_mine(b public.bd_boards, me text) returns boolean   -- 이 선생님의 게시판인가 (같은 선생님의 다른 계정 포함)
language sql stable set search_path = '' as $$
  select public.is_admin_email(me) and (b.owner = me or exists (select 1 from public.bd_config c where me = any(c.same_person) and b.owner = any(c.same_person))) $$;

create or replace function public.bd_board_json(b public.bd_boards) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', b.id, 'title', b.title, 'guide', b.guide, 'classes', to_jsonb(b.classes), 'layout', b.layout, 'cols', to_jsonb(b.cols),
    'checkText', b.check_text, 'checkFile', b.check_file, 'photo', b.allow_photo, 'file', b.allow_file and (select drive_url <> '' from public.bd_config where id = 1),
    'max', b.max_cards, 'theme', b.theme, 'hall', b.hall, 'hallOpt', b.hall_opt, 'hallOpen', b.hall_open, 'due', b.due, 'rev', b.rev, 'createdAt', b.created_at,
    'state', case when b.state = 'open' and not public.bd_open(b) then 'closed' else b.state end,
    'shown', (select count(*) from public.bd_cards where board_id = b.id and state = 'ok')) $$;

create or replace function public.bd_files_json(p_card bigint, full_name boolean) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'ext', f.ext, 'size', f.size, 'w', f.w, 'h', f.h, 'drive', f.drive)
      || case when full_name then jsonb_build_object('name', f.name) else '{}' end order by f.kind desc, f.created_at, f.id), '[]')
  from public.bd_files f where f.card_id = p_card $$;

create or replace function public.bd_card_json(o public.bd_cards, me text, boss boolean) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', o.id, 'col', o.col, 'title', o.title, 'body', o.body, 'link', o.link, 'style', o.style, 'state', o.state, 'pin', o.pin, 'hall', o.hall,
      'pos', o.pos, 'rev', o.rev, 'at', o.at, 'createdAt', o.created_at, 'nick', public.bd_nick(o.email), 'teacher', public.is_admin_email(o.email), 'mine', o.email = me,
      'files', public.bd_files_json(o.id, boss or o.email = me),
      'stamp', coalesce((select kind from public.bd_stamps where card_id = o.id and email = me), 0))
    -- 도장이 몇 개인지, 돌려받은 까닭, 선생님 한마디는 쓴 학생과 선생님만 본다
    || case when boss or o.email = me then jsonb_build_object('reason', o.reason, 'comment', o.comment, 'stamps',
      (select coalesce(jsonb_object_agg(kind, n), '{}') from (select kind, count(*) n from public.bd_stamps where card_id = o.id group by kind) x)) else '{}' end
    || case when boss then (select jsonb_build_object('email', o.email, 'name', coalesce(max(r.name), split_part(o.email, '@', 1)), 'number', max(r.grade * 10000 + r.class_no * 100 + r.student_no)::text)
      from public.roster r where lower(r.email) = o.email) else '{}' end $$;

create or replace function public.bd_touch(p_board uuid) returns bigint   -- 게시판이 바뀌었다고 표시한다. 같은 게시판의 변경은 여기서 줄을 선다
language sql set search_path = '' as $$ update public.bd_boards set rev = rev + 1 where id = p_board returning rev $$;

-- 게시판 설정을 검사해서 넣는다 (만들기·고치기 공용)
create or replace function public.bd_put_board(p_id uuid, me text, p jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare cl text[]; co text[]; rid uuid := p_id; ti text := public.bd_line(p->>'title', 40); la text := coalesce(p->>'layout', 'wall');
begin
  if ti = '' then perform public.bd_fail('게시판 이름을 써 주세요.'); end if;
  if la not in ('wall', 'cols', 'line') then perform public.bd_fail('게시판 모양을 다시 골라 주세요.'); end if;
  if jsonb_typeof(coalesce(p->'classes', '[]')) <> 'array' or jsonb_typeof(coalesce(p->'cols', '[]')) <> 'array' then perform public.bd_fail('반과 칸을 다시 골라 주세요.'); end if;
  select coalesce(array_agg(distinct x order by x), '{}') into cl from jsonb_array_elements_text(coalesce(p->'classes', '[]')) x;
  if exists (select 1 from unnest(cl) x where x !~ '^[1-9]-[0-9]{1,2}$') or cardinality(cl) > 60 then perform public.bd_fail('반을 다시 골라 주세요.'); end if;
  select coalesce(array_agg(public.bd_line(x, 24) order by i), '{}') into co from jsonb_array_elements_text(coalesce(p->'cols', '[]')) with ordinality t(x, i);
  if la = 'cols' and (cardinality(co) not between 2 and 8 or '' = any(co)) then perform public.bd_fail('칸은 2개에서 8개까지, 이름을 모두 써 주세요.'); end if;
  if la <> 'cols' then co := '{}'; end if;
  if rid is null then insert into public.bd_boards (owner, title) values (me, ti) returning id into rid; end if;
  update public.bd_boards set title = ti, guide = public.bd_para(p->>'guide', 500), classes = cl, layout = la, cols = co,
    check_text = coalesce((p->>'checkText')::boolean, false), check_file = coalesce((p->>'checkFile')::boolean, false),
    allow_photo = coalesce((p->>'photo')::boolean, true), allow_file = coalesce((p->>'file')::boolean, true),
    max_cards = least(greatest(coalesce((p->>'max')::int, 5), 1), 20), theme = public.bd_word(p->>'theme'), hall = public.bd_word(p->>'hall'),
    hall_opt = public.bd_opt(p->'hallOpt', hall_opt), hall_open = coalesce((p->>'hallOpen')::boolean, false), due = (p->>'due')::timestamptz, rev = rev + 1 where id = rid;
  -- 칸이 줄면 사라진 칸의 카드는 마지막 칸으로 모은다
  update public.bd_cards set col = greatest(cardinality(co) - 1, 0), rev = (select rev from public.bd_boards where id = rid) where board_id = rid and col > greatest(cardinality(co) - 1, 0);
  return rid;
end $$;

create or replace function public.bd_save(me text, boss boolean, p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare
  b public.bd_boards; o public.bd_cards; st jsonb := coalesce(p->'style', '{}'); fs uuid[]; bo text := public.bd_para(p->>'body', 1500); ti text := public.bd_line(p->>'title', 60);
  li text := btrim(coalesce(p->>'link', '')); c int := coalesce((p->>'col')::int, 0); ns text; heavy boolean; r bigint; own boolean;
begin
  perform pg_advisory_xact_lock(hashtext('bd:' || me));   -- 두 화면에서 동시에 올려도 개수 제한을 지킨다
  select * into b from public.bd_boards where id = (p->>'board')::uuid for update;
  own := public.bd_mine(b, me);
  if b.id is null or not (public.bd_can_see(b, me) or own) then perform public.bd_fail('게시판을 찾지 못했어요.', 'BD403'); end if;
  if not public.bd_open(b) and not own then perform public.bd_fail('이 게시판은 글을 받는 시간이 끝났어요.', 'BD409'); end if;
  if p->>'id' is not null then
    select * into o from public.bd_cards where id = (p->>'id')::bigint and email = me and board_id = b.id for update;
    if not found then perform public.bd_fail('카드를 찾지 못했어요.', 'BD409'); end if;
  elsif not own and (select count(*) from public.bd_cards where board_id = b.id and email = me) >= b.max_cards then
    perform public.bd_fail('이 게시판에는 한 사람이 ' || b.max_cards || '장까지 붙일 수 있어요.');
  end if;
  if jsonb_typeof(st) <> 'object' or octet_length(st::text) > 3000 then perform public.bd_fail('꾸미기가 너무 많아요. 조금만 줄여 주세요.'); end if;
  if li <> '' and (li !~* '^https?://[^\s<>"'']+\.[^\s<>"'']+$' or length(li) > 600) then perform public.bd_fail('링크는 http로 시작하는 주소를 그대로 붙여 넣어 주세요.'); end if;
  if jsonb_typeof(coalesce(p->'files', '[]')) <> 'array' or jsonb_array_length(coalesce(p->'files', '[]')) > 4 then perform public.bd_fail('사진과 파일은 모두 합쳐 4개까지 붙일 수 있어요.'); end if;
  select coalesce(array_agg(distinct x::uuid), '{}') into fs from jsonb_array_elements_text(coalesce(p->'files', '[]')) x;
  if (select count(*) from public.bd_files f where f.id = any(fs) and f.email = me and f.board_id = b.id and (f.card_id is null or f.card_id = o.id)
      and case when f.kind = 'file' then f.drive is not null
        else exists (select 1 from storage.objects s where s.bucket_id = 'bd-photos' and s.name = f.id || '.webp') and exists (select 1 from storage.objects s where s.bucket_id = 'bd-photos' and s.name = f.id || '_s.webp') end) <> cardinality(fs) then
    perform public.bd_fail('아직 다 올라가지 않은 사진이나 파일이 있어요. 잠시 뒤 다시 눌러 주세요.', 'BD409'); end if;
  if ti = '' and bo = '' and li = '' and fs = '{}' then perform public.bd_fail('글을 쓰거나 사진을 붙여 주세요.'); end if;
  heavy := li <> '' or fs <> '{}';
  ns := case when own then 'ok' when o.state in ('back', 'hide') or b.check_text or (b.check_file and heavy) then 'wait' else 'ok' end;
  r := public.bd_touch(b.id);
  if o.id is null then insert into public.bd_cards (board_id, email) values (b.id, me) returning * into o; end if;
  -- 글이 바뀌면 이전 도장을 남기지 않는다 (다른 글이 되었으므로)
  if (o.title, o.body) is distinct from (ti, bo) then delete from public.bd_stamps where card_id = o.id; end if;
  update public.bd_files set card_id = case when id = any(fs) then o.id end where card_id = o.id or id = any(fs);
  update public.bd_cards set col = least(greatest(c, 0), greatest(cardinality(b.cols) - 1, 0)), title = ti, body = bo, link = li, style = st, state = ns,
    reason = case when ns = 'ok' then '' else reason end, rev = r, at = clock_timestamp() where id = o.id returning * into o;
  return public.bd_card_json(o, me, own);
end $$;

create or replace function public.bd_call(p_fn text, p jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me text := lower(coalesce(auth.jwt()->>'email', ''));
  c public.bd_config; boss boolean; own boolean; b public.bd_boards; o public.bd_cards; f public.bd_files; n int; r bigint; since bigint; ext text;
begin
  if me = '' then perform public.bd_fail('다시 로그인해 주세요.', 'BD401'); end if;
  select * into c from public.bd_config where id = 1;
  boss := public.is_admin_email(me);
  if not boss and not c.allow_external and split_part(me, '@', 2) <> c.school_domain then
    perform public.bd_fail('학교 계정으로 로그인해 주세요.', 'BD403'); end if;

  if p_fn = 'me' then
    return jsonb_build_object('email', me, 'teacher', boss, 'nick', public.bd_nick(me), 'klass', public.bd_class(me), 'drive', c.drive_url,
      'boards', coalesce((select jsonb_agg(public.bd_board_json(x) || jsonb_build_object('mine', (select count(*) from public.bd_cards where board_id = x.id and email = me),
          'back', (select count(*) from public.bd_cards where board_id = x.id and email = me and state = 'back')) order by x.created_at desc)
        from public.bd_boards x where case when boss then public.bd_mine(x, me) else public.bd_can_see(x, me) end), '[]'));
  end if;
  if p_fn = 'nick' then
    begin return to_jsonb(public.set_nickname(p->>'nick'));
    exception when raise_exception then perform public.bd_fail(sqlerrm); end;
  end if;

  -- ---------- 게시판 보기: since 뒤에 바뀐 카드만 보낸다 ----------
  if p_fn = 'board' then
    select * into b from public.bd_boards where id = (p->>'board')::uuid;
    own := public.bd_mine(b, me);
    if b.id is null or not (public.bd_can_see(b, me) or own) then perform public.bd_fail('볼 수 있는 게시판이 아니에요.', 'BD403'); end if;
    since := coalesce((p->>'since')::bigint, 0);
    if since = b.rev then return jsonb_build_object('rev', b.rev, 'same', true, 'open', public.bd_open(b)); end if;
    return jsonb_build_object('rev', b.rev, 'own', own, 'board', public.bd_board_json(b),
      'ids', (select coalesce(jsonb_agg(x.id order by x.id), '[]') from public.bd_cards x where x.board_id = b.id and (own or x.state = 'ok' or x.email = me)),
      'cards', (select coalesce(jsonb_agg(public.bd_card_json(x, me, own) order by x.id), '[]') from public.bd_cards x where x.board_id = b.id and x.rev > since and (own or x.state = 'ok' or x.email = me)));
  end if;
  if p_fn = 'card.save' then return public.bd_save(me, boss, p); end if;
  if p_fn = 'card.mine' then   -- 내가 붙인 카드 전부 (게시판을 숨겨도 내 글은 볼 수 있다)
    return coalesce((select jsonb_agg(public.bd_card_json(x, me, false) || jsonb_build_object('board', x.board_id, 'boardTitle', w.title, 'open', public.bd_open(w) and public.bd_can_see(w, me)) order by x.at desc)
      from public.bd_cards x join public.bd_boards w on w.id = x.board_id where x.email = me), '[]');
  end if;
  if p_fn = 'card.erase' then   -- 쓴 사람 또는 게시판 선생님
    select * into o from public.bd_cards where id = (p->>'id')::bigint;
    select * into b from public.bd_boards where id = o.board_id;
    if o.id is null or not (o.email = me or public.bd_mine(b, me)) then perform public.bd_fail('카드를 찾지 못했어요.', 'BD409'); end if;
    perform public.bd_touch(b.id);
    delete from public.bd_cards where id = o.id;
    return 'true';
  end if;
  if p_fn = 'stamp' then
    select * into o from public.bd_cards where id = (p->>'card')::bigint and state = 'ok';
    select * into b from public.bd_boards where id = o.board_id;
    if b.id is null or not (public.bd_can_see(b, me) or public.bd_mine(b, me)) then perform public.bd_fail('지금은 보이지 않는 카드예요.', 'BD409'); end if;
    if o.email = me then perform public.bd_fail('내 카드에는 도장을 찍을 수 없어요.'); end if;
    n := coalesce((p->>'kind')::int, 0);
    if n not between 0 and 6 then perform public.bd_fail('도장을 다시 골라 주세요.'); end if;
    if n = 0 then delete from public.bd_stamps where card_id = o.id and email = me;
    else insert into public.bd_stamps (card_id, email, kind) values (o.id, me, n) on conflict (card_id, email) do update set kind = excluded.kind; end if;
    return 'true';
  end if;

  -- ---------- 사진과 파일 ----------
  if p_fn = 'file.new' then   -- 올리기 전에 자리를 받는다. 사진은 id 이름으로 저장소에, 파일은 ticket을 들고 드라이브 창고로
    select * into b from public.bd_boards where id = (p->>'board')::uuid;
    own := public.bd_mine(b, me);
    if b.id is null or not (public.bd_can_see(b, me) or own) then perform public.bd_fail('게시판을 찾지 못했어요.', 'BD403'); end if;
    if not public.bd_open(b) and not own then perform public.bd_fail('이 게시판은 글을 받는 시간이 끝났어요.', 'BD409'); end if;
    if (select count(*) from public.bd_files where email = me and created_at > now() - interval '1 day') >= (case when boss then 300 else 60 end) then
      perform public.bd_fail('오늘은 사진과 파일을 더 올릴 수 없어요. 내일 다시 올려 주세요.'); end if;
    if p->>'kind' = 'photo' then
      if not b.allow_photo then perform public.bd_fail('이 게시판에는 사진을 붙일 수 없어요.'); end if;
      insert into public.bd_files (board_id, email, kind, ext, w, h, name) values (b.id, me, 'photo', 'webp', least(greatest(coalesce((p->>'w')::int, 0), 0), 4000), least(greatest(coalesce((p->>'h')::int, 0), 0), 4000), public.bd_line(p->>'name', 120)) returning * into f;
      return jsonb_build_object('id', f.id);
    end if;
    if not b.allow_file or c.drive_url = '' then perform public.bd_fail('이 게시판에는 파일을 붙일 수 없어요.'); end if;
    ext := lower(coalesce(substring(p->>'name' from '\.([A-Za-z0-9]{2,5})$'), ''));
    if ext not in ('pdf', 'ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx', 'hwp', 'hwpx', 'txt', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'mp3', 'm4a', 'wav', 'mp4', 'webm') then
      perform public.bd_fail('이 종류의 파일은 올릴 수 없어요.'); end if;
    insert into public.bd_files (board_id, email, kind, ext, name, ticket, until) values (b.id, me, 'file', ext, public.bd_line(p->>'name', 120),
      replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), now() + interval '30 minutes') returning * into f;
    return jsonb_build_object('id', f.id, 'ticket', f.ticket);
  end if;
  if p_fn = 'file.state' then   -- 드라이브에 다 올라갔는지 (창고의 대답을 놓쳤을 때 확인)
    select * into f from public.bd_files where id = (p->>'id')::uuid and email = me;
    return jsonb_build_object('ready', f.drive is not null, 'size', coalesce(f.size, 0));
  end if;
  if p_fn = 'file.gone' then   -- 저장소에서 지운 사진의 기록을 치운다. 저장소에 아직 남아 있으면 그대로 둔다
    delete from public.bd_files x using jsonb_array_elements_text(coalesce(p->'ids', '[]')) q where x.id = q::uuid and x.card_id is null and (x.email = me or boss)
      and not exists (select 1 from storage.objects s where s.bucket_id = 'bd-photos' and s.name in (x.id || '.webp', x.id || '_s.webp'));
    return 'true';
  end if;

  -- ---------- 선생님 ----------
  if not boss then perform public.bd_fail('선생님 계정으로 들어와 주세요.', 'BD403'); end if;
  if p_fn = 'teacher.classes' then   -- 명단에 있는 반 목록
    return coalesce((select jsonb_agg(jsonb_build_object('id', g || '-' || k, 'grade', g, 'klass', k, 'students', cnt) order by g, k)
      from (select grade g, class_no k, count(*) cnt from public.roster where grade is not null and class_no is not null group by 1, 2) x), '[]');
  end if;
  if p_fn = 'teacher.boards' then
    return coalesce((select jsonb_agg(public.bd_board_json(x) || jsonb_build_object('waiting', (select count(*) from public.bd_cards where board_id = x.id and state = 'wait'),
        'writers', (select count(distinct email) from public.bd_cards where board_id = x.id and not public.is_admin_email(email))) order by x.created_at desc)
      from public.bd_boards x where public.bd_mine(x, me)), '[]');
  end if;
  if p_fn = 'teacher.create' then return to_jsonb(public.bd_put_board(null, me, p)); end if;
  if p_fn = 'teacher.hub' then   -- MY Teacher Hub 집계용: 모든 게시판의 카드 (선생님 것 제외)
    return coalesce((select jsonb_agg(jsonb_build_object('email', x.email, 'title', coalesce(nullif(x.title, ''), left(x.body, 40)), 'board', w.title, 'state', x.state, 'at', x.at) order by x.at)
      from public.bd_cards x join public.bd_boards w on w.id = x.board_id where not public.is_admin_email(x.email)), '[]');
  end if;
  if p_fn = 'teacher.sweep' then   -- 카드에서 떨어진 지 하루가 지난 사진: 화면이 조용히 저장소에서 지운 뒤 file.gone을 부른다
    delete from public.bd_files x where x.card_id is null and x.kind = 'file' and x.created_at < now() - interval '1 day';
    return coalesce((select jsonb_agg(x.id) from (select id from public.bd_files where card_id is null and kind = 'photo' and created_at < now() - interval '1 day' order by created_at limit 100) x), '[]');
  end if;

  select * into b from public.bd_boards where id = (p->>'board')::uuid for update;
  if b.id is null or not public.bd_mine(b, me) then perform public.bd_fail('게시판을 찾지 못했어요.', 'BD403'); end if;
  if p_fn = 'teacher.students' then   -- 이 게시판에 참여하는 학생 (반을 정하지 않았으면 빈 목록)
    return (select coalesce(jsonb_agg(jsonb_build_object('email', lower(q.email), 'name', q.name, 'nick', public.bd_nick(lower(q.email)), 'klass', q.grade || '-' || q.class_no,
        'number', (q.grade * 10000 + q.class_no * 100 + q.student_no)::text, 'cards', (select count(*) from public.bd_cards where board_id = b.id and email = lower(q.email))) order by q.grade, q.class_no, q.student_no), '[]')
      from public.roster q where q.grade || '-' || q.class_no = any(b.classes) and not public.is_admin_email(q.email));
  end if;
  if p_fn = 'teacher.save' then perform public.bd_put_board(b.id, me, p); return 'true'; end if;
  if p_fn = 'teacher.state' then
    if coalesce(p->>'state', '') not in ('open', 'closed', 'hidden') then perform public.bd_fail('다시 골라 주세요.'); end if;
    update public.bd_boards set state = p->>'state', due = case when p->>'state' = 'open' and due <= now() then null else due end, rev = rev + 1 where id = b.id;
    return 'true';
  end if;
  if p_fn = 'teacher.hall' then   -- 전시 열기·닫기와 배경, 보기 방식(opt). cards(번호 목록)를 보내면 그 카드만 전시에 넣고 나머지는 뺀다
    if jsonb_typeof(p->'cards') = 'array' then
      r := public.bd_touch(b.id);
      update public.bd_cards x set hall = (p->'cards') @> to_jsonb(x.id), rev = r where x.board_id = b.id and x.state = 'ok' and x.hall is distinct from (p->'cards') @> to_jsonb(x.id);
    end if;
    update public.bd_boards set hall_open = coalesce((p->>'open')::boolean, hall_open), hall = case when p ? 'hall' then public.bd_word(p->>'hall') else hall end, hall_opt = public.bd_opt(p->'opt', hall_opt), rev = rev + 1 where id = b.id;
    return 'true';
  end if;
  if p_fn = 'teacher.review' then
    if coalesce(p->>'state', '') not in ('ok', 'back', 'hide', 'wait') or jsonb_typeof(p->'cards') is distinct from 'array' then perform public.bd_fail('다시 골라 주세요.'); end if;
    r := public.bd_touch(b.id);
    -- 선생님이 본 뒤에 학생이 고친 카드(at이 다름)는 건드리지 않고, 못 바꾼 수를 돌려준다
    update public.bd_cards x set state = p->>'state', reason = case when p->>'state' = 'back' then left(btrim(coalesce(p->>'reason', '')), 200) else '' end, rev = r
      from jsonb_array_elements(p->'cards') q where x.id = (q->>'id')::bigint and x.board_id = b.id and x.at = (q->>'at')::timestamptz;
    get diagnostics n = row_count;
    return to_jsonb(jsonb_array_length(p->'cards') - n);
  end if;
  if p_fn = 'teacher.card' then   -- 고정, 칸 옮기기, 순서, 전시에 넣기, 한마디 (보낸 것만 바꾼다)
    r := public.bd_touch(b.id);
    update public.bd_cards set pin = coalesce((p->>'pin')::boolean, pin), hall = coalesce((p->>'hall')::boolean, hall), pos = coalesce((p->>'pos')::double precision, pos),
      col = least(greatest(coalesce((p->>'col')::int, col), 0), greatest(cardinality(b.cols) - 1, 0)),
      comment = case when p ? 'comment' then left(btrim(coalesce(p->>'comment', '')), 300) else comment end, rev = r where id = (p->>'card')::bigint and board_id = b.id;
    if not found then perform public.bd_fail('카드를 찾지 못했어요.', 'BD409'); end if;
    return 'true';
  end if;
  if p_fn = 'teacher.remove' then delete from public.bd_boards where id = b.id; return 'true'; end if;   -- 카드도 함께 지워진다. 드라이브 폴더는 남는다
  perform public.bd_fail('없는 기능이에요.');
  return null;
end $$;

-- 드라이브 창고가 부르는 함수. p가 null이면 어느 폴더에 무슨 이름으로 담을지 알려 주고, 파일 주소를 주면 입장권을 없앤다
create or replace function public.bd_drive(p_ticket text, p jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare f public.bd_files; b public.bd_boards;
begin
  if coalesce(p_ticket, '') !~ '^[0-9a-f]{64}$' then perform public.bd_fail('올릴 수 있는 시간이 지났어요. 파일을 다시 골라 주세요.', 'BD409'); end if;
  select * into f from public.bd_files where ticket = p_ticket and drive is null and until > now() for update;
  select * into b from public.bd_boards where id = f.board_id;
  if b.id is null then perform public.bd_fail('올릴 수 있는 시간이 지났어요. 파일을 다시 골라 주세요.', 'BD409'); end if;
  if p is null or jsonb_typeof(p) = 'null' then return jsonb_build_object('board', b.id, 'title', b.title, 'label', public.bd_nick(f.email) || ' ' || left(f.id::text, 6)); end if;
  if coalesce(p->>'file', '') !~ '^[A-Za-z0-9_-]{20,100}$' then perform public.bd_fail('파일을 다시 올려 주세요.'); end if;
  update public.bd_files set drive = p->>'file', size = least(greatest(coalesce((p->>'size')::int, 0), 0), 30000000), shared = coalesce((p->>'shared')::boolean, false), ticket = null, until = null where id = f.id;
  return 'true';
end $$;

-- 사진 저장소 (비공개). 이름은 '<파일 id>.webp'와 작은 그림 '<파일 id>_s.webp' 두 가지뿐이다
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('bd-photos', 'bd-photos', false, 500000, array['image/webp', 'image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create or replace function public.bd_photo(p_name text, act text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare me text := lower(coalesce(auth.jwt()->>'email', '')); f public.bd_files; o public.bd_cards; b public.bd_boards;
begin
  if me = '' or p_name !~ '^[0-9a-f-]{36}(_s)?\.webp$' then return false; end if;
  select * into f from public.bd_files where id = left(p_name, 36)::uuid and kind = 'photo';
  if f.id is null then return false; end if;
  if act = 'put' then return f.email = me and f.card_id is null and f.created_at > now() - interval '30 minutes'; end if;
  if act = 'del' then return f.card_id is null and (f.email = me or public.is_admin_email(me)); end if;
  if f.email = me or (f.card_id is null and public.is_admin_email(me)) then return true; end if;
  select * into o from public.bd_cards where id = f.card_id;
  select * into b from public.bd_boards where id = o.board_id;
  return b.id is not null and (public.bd_mine(b, me) or (o.state = 'ok' and public.bd_can_see(b, me)));
end $$;
drop policy if exists bd_photo_put on storage.objects;
create policy bd_photo_put on storage.objects for insert to authenticated with check (bucket_id = 'bd-photos' and public.bd_photo(name, 'put'));
drop policy if exists bd_photo_see on storage.objects;
create policy bd_photo_see on storage.objects for select to authenticated using (bucket_id = 'bd-photos' and public.bd_photo(name, 'see'));
drop policy if exists bd_photo_del on storage.objects;
create policy bd_photo_del on storage.objects for delete to authenticated using (bucket_id = 'bd-photos' and public.bd_photo(name, 'del'));

-- 로그인한 사람은 bd_call과 사진 확인 함수만, 드라이브 창고는 bd_drive만 부를 수 있다. 나머지 함수는 서버 안에서만 쓴다.
revoke all on function public.bd_fail(text, text), public.bd_line(text, int), public.bd_para(text, int), public.bd_word(text), public.bd_opt(jsonb, jsonb), public.bd_nick(text), public.bd_class(text),
  public.bd_open(public.bd_boards), public.bd_can_see(public.bd_boards, text), public.bd_mine(public.bd_boards, text), public.bd_board_json(public.bd_boards), public.bd_files_json(bigint, boolean),
  public.bd_card_json(public.bd_cards, text, boolean), public.bd_touch(uuid), public.bd_put_board(uuid, text, jsonb), public.bd_save(text, boolean, jsonb), public.bd_call(text, jsonb),
  public.bd_drive(text, jsonb), public.bd_photo(text, text) from public, anon, authenticated;
grant execute on function public.bd_call(text, jsonb), public.bd_photo(text, text) to authenticated;
grant execute on function public.bd_drive(text, jsonb) to anon;

-- 확인: 설정 1줄, 표 5개, 사진 저장소 1개
select (select count(*) from public.bd_config) as config_rows,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name like 'bd\_%') as bd_tables,
       (select count(*) from storage.buckets where id = 'bd-photos' and not public) as private_bucket;
