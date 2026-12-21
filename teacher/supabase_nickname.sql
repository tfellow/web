-- ======================================================================
-- MY 앱 공용 닉네임 (2026-12-21, 선생님 요청)
--   기준은 profiles.nickname 하나예요. (독서 여권, 지식 여권, 역사 박물관, 리딩 메트로가 원래 쓰던 것)
--   문법(mg_players), Brain Up(bu_profile), Cloze(cz_users, 순위표 cz_board)는 자기 칸을 그대로 두고 트리거로 똑같이 맞춰요.
--   어느 앱에서 바꿔도 모든 앱에서 바뀌어요. English Arcade 는 화면 코드에서 profiles.nickname 을 읽고 set_nickname 으로 바꿔요.
--   여러 번 실행해도 안전해요. 이미 있던 닉네임 합치기는 아래 supabase_nickname_merge.sql 에서 한 번만 해요.
-- ======================================================================

-- 실명·학번 금지 (2026-12-21, 선생님 결정). 쓸 수 있으면 null, 안 되면 학생에게 보여 줄 까닭을 돌려줘요.
--   실명은 명단(roster)의 자기 이름이에요 (없으면 profiles.name). 띄어쓰기나 기호를 끼워 넣어도 걸러요.
--   학번은 이어진 숫자 5자리 이상이면 모두 막아요 (지난 학년 학번, 전화번호도 같이 걸려요).
create or replace function public.nick_bad(p_email text, p_nick text) returns text
language plpgsql stable security definer set search_path = public as $$
declare v text := regexp_replace(coalesce(p_nick, ''), '[^가-힣a-zA-Z0-9]', '', 'g'); nm text;
begin
  if public.is_admin_email(p_email) then return null; end if;
  if v ~ '[0-9]{5}' then return '닉네임에 학번 같은 긴 숫자는 넣을 수 없어요.'; end if;
  select regexp_replace(name, '[^가-힣]', '', 'g') into nm from public.roster where lower(email) = lower(p_email) limit 1;
  if coalesce(nm, '') = '' then
    select regexp_replace(name, '[^가-힣]', '', 'g') into nm from public.profiles where lower(email) = lower(p_email) limit 1;
  end if;
  if length(nm) >= 2 and position(nm in v) > 0 then return '닉네임에 내 이름은 넣을 수 없어요. 다른 닉네임으로 정해 주세요.'; end if;
  return null;
end $$;
revoke all on function public.nick_bad(text, text) from public, anon, authenticated;

-- 새 닉네임을 정하라고 안내할 학생 (supabase_nickname_fix.sql 이 넣어요). 닉네임을 바꾸면 done_at 이 채워져요.
create table if not exists public.nick_todo (
  id uuid primary key references auth.users(id) on delete cascade,
  old_nick text, temp_nick text, made_at timestamptz not null default now(), done_at timestamptz);
alter table public.nick_todo enable row level security;
revoke all on public.nick_todo from public, anon, authenticated;
-- 안내 창(assets/myeverse-brand.js)이 물어봐요: 안내할 것이 있으면 지금 닉네임, 없으면 null
create or replace function public.nick_ask() returns text
language sql stable security definer set search_path = public as $$
  select p.nickname from public.nick_todo t join public.profiles p on p.id = t.id where t.id = auth.uid() and t.done_at is null;
$$;
create or replace function public.nick_keep() returns void   -- 지금 닉네임을 그대로 쓰기로 함
language sql security definer set search_path = public as $$
  update public.nick_todo set done_at = now() where id = auth.uid() and done_at is null;
$$;
revoke all on function public.nick_ask(), public.nick_keep() from public, anon;
grant execute on function public.nick_ask(), public.nick_keep() to authenticated;

-- 닉네임 검사: 2~12글자, 나쁜 말, 실명·학번, 다른 사람과 겹침 (대소문자 구분 없이)
create or replace function public.nick_clean(p_uid uuid, p_nick text) returns text
language plpgsql stable security definer set search_path = public as $$
declare v text := regexp_replace(trim(coalesce(p_nick, '')), '\s+', ' ', 'g'); r record; why text;
begin
  if char_length(v) < 2 or char_length(v) > 12 then raise exception '닉네임은 2~12글자로 정해 주세요.'; end if;
  if v ~ '[<>&"'']' then raise exception '사용할 수 없는 글자가 들어 있어요.'; end if;
  if replace(v, ' ', '') ~* '(시발|씨발|병신|ㅅㅂ|ㅂㅅ|개새|좆|존나|섹스|애미|느금|fuck|shit|bitch|sex|admin|관리자|선생님)' then
    raise exception '사용할 수 없는 닉네임이에요.';
  end if;
  select email, nickname into r from public.profiles where id = p_uid;
  if v is distinct from r.nickname then   -- 그대로면 넘어가요 (다른 앱에 처음 들어갈 때 막히지 않게)
    why := public.nick_bad(r.email, v);
    if why is not null then raise exception '%', why; end if;
  end if;
  if exists (select 1 from public.profiles where lower(nickname) = lower(v) and id is distinct from p_uid) then
    raise exception '이미 다른 친구가 쓰는 닉네임이에요.';
  end if;
  return v;
end $$;
revoke all on function public.nick_clean(uuid, text) from public, anon, authenticated;

-- my.nick_src: 지금 닉네임을 퍼뜨리는 중인 곳. 비어 있지 않으면 아래 트리거들은 다시 퍼뜨리지 않아요.
create or replace function public.nick_push() returns trigger   -- profiles → 다른 앱
language plpgsql security definer set search_path = public as $$
declare src text := coalesce(current_setting('my.nick_src', true), '');
begin
  if new.nickname is null then return new; end if;
  update public.nick_todo set done_at = now() where id = new.id and done_at is null;
  perform set_config('my.nick_src', case when src = '' then 'profile' else src end, true);
  if src <> 'mg' then
    update public.mg_players set nickname = new.nickname where id = new.id and nickname is distinct from new.nickname;
  end if;
  if src <> 'bu' then
    update public.bu_profile set nickname = new.nickname where user_id = new.id and nickname is distinct from new.nickname;
  end if;
  if src <> 'cz' then
    update public.cz_users set data = jsonb_set(data, '{nickname}', to_jsonb(new.nickname))
     where lower(id) = lower(new.email) and data ->> 'role' = 'student' and data ->> 'nickname' is distinct from new.nickname;
  end if;
  update public.cz_board set data = jsonb_set(data, '{nickname}', to_jsonb(new.nickname))
   where uid = lower(new.email) and data ->> 'nickname' is distinct from new.nickname;
  perform set_config('my.nick_src', src, true);
  return new;
end $$;
drop trigger if exists nick_push on public.profiles;
create trigger nick_push after update of nickname on public.profiles
  for each row when (old.nickname is distinct from new.nickname) execute function public.nick_push();

-- 문법: 처음 들어오면 공용 닉네임을 넣고, 바꾸면 공용 닉네임도 바꿔요
create or replace function public.nick_from_mg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('my.nick_src', true), '') <> '' then return new; end if;
  if tg_op = 'INSERT' and new.nickname is null then
    select nickname into new.nickname from public.profiles where id = new.id;
    return new;
  end if;
  if tg_op = 'UPDATE' then
    if new.nickname is null then new.nickname := old.nickname; return new; end if;   -- 닉네임은 지우지 않아요
    if new.nickname is not distinct from old.nickname then return new; end if;
  end if;
  if not exists (select 1 from public.profiles where id = new.id) then return new; end if;
  new.nickname := public.nick_clean(new.id, new.nickname);
  perform set_config('my.nick_src', 'mg', true);
  update public.profiles set nickname = new.nickname where id = new.id and nickname is distinct from new.nickname;
  perform set_config('my.nick_src', '', true);
  return new;
end $$;
drop trigger if exists nick_from_mg on public.mg_players;
create trigger nick_from_mg before insert or update of nickname on public.mg_players
  for each row execute function public.nick_from_mg();

-- Brain Up
create or replace function public.nick_from_bu() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('my.nick_src', true), '') <> '' then return new; end if;
  if tg_op = 'UPDATE' and new.nickname is not distinct from old.nickname then return new; end if;
  if not exists (select 1 from public.profiles where id = new.user_id) then return new; end if;
  new.nickname := public.nick_clean(new.user_id, new.nickname);
  perform set_config('my.nick_src', 'bu', true);
  update public.profiles set nickname = new.nickname where id = new.user_id and nickname is distinct from new.nickname;
  perform set_config('my.nick_src', '', true);
  return new;
end $$;
drop trigger if exists nick_from_bu on public.bu_profile;
create trigger nick_from_bu before insert or update of nickname on public.bu_profile
  for each row execute function public.nick_from_bu();

-- Cloze (학생만. 교사 줄은 이름이 그대로 들어 있어서 건드리지 않아요)
create or replace function public.nick_from_cz() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v text := new.data ->> 'nickname';
begin
  if coalesce(current_setting('my.nick_src', true), '') <> '' then return new; end if;
  if new.data ->> 'role' is distinct from 'student' or coalesce(v, '') = '' then return new; end if;
  if tg_op = 'UPDATE' and v is not distinct from old.data ->> 'nickname' then return new; end if;
  select id into v_uid from public.profiles where lower(email) = lower(new.id) limit 1;
  if v_uid is null then return new; end if;
  v := public.nick_clean(v_uid, v);
  perform set_config('my.nick_src', 'cz', true);
  update public.profiles set nickname = v where id = v_uid and nickname is distinct from v;
  perform set_config('my.nick_src', '', true);
  new.data := jsonb_set(new.data, '{nickname}', to_jsonb(v));
  return new;
end $$;
drop trigger if exists nick_from_cz on public.cz_users;
create trigger nick_from_cz before insert or update of data on public.cz_users
  for each row execute function public.nick_from_cz();

revoke all on function public.nick_push(), public.nick_from_mg(), public.nick_from_bu(), public.nick_from_cz() from public, anon, authenticated;

-- 독서 여권·지식 여권의 닉네임 바꾸기도 같은 검사를 써요
create or replace function public.set_nickname(p_nick text) returns text
language plpgsql security definer set search_path = public as $$
declare n text;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  n := public.nick_clean(auth.uid(), p_nick);
  update public.profiles set nickname = n where id = auth.uid();
  return n;
end $$;
-- 교사가 바꾸기 (빈칸이면 새 랜덤 이름)
create or replace function public.admin_set_nickname(p_email text, p_nick text) returns text
language plpgsql security definer set search_path = public as $$
declare n text := btrim(coalesce(p_nick, '')); why text;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if n = '' then n := public.new_nickname(); end if;
  n := left(n, 20);
  why := public.nick_bad(p_email, n);
  if why is not null then raise exception '%', why; end if;
  if exists (select 1 from public.profiles where lower(nickname) = lower(n) and lower(email) <> lower(p_email)) then
    raise exception '이미 다른 학생이 쓰는 닉네임이에요.';
  end if;
  update public.profiles set nickname = n where lower(email) = lower(p_email);
  return n;
end $$;
-- 랜덤 이름: '호기심 많은 다람쥐 12'는 12글자를 넘어서 '호기심쟁이'로 줄였어요
create or replace function public.random_nickname() returns text
language sql set search_path = public as $$
  select (array['용감한','다정한','반짝이는','느긋한','호기심쟁이','씩씩한','조용한','명랑한','슬기로운','부지런한'])[1 + floor(random()*10)::int]
      || ' ' || (array['여우','고래','다람쥐','부엉이','수달','고양이','토끼','펭귄','사슴','돌고래'])[1 + floor(random()*10)::int]
      || ' ' || (1 + floor(random()*99))::int;
$$;
