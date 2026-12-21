-- ======================================================================
-- 이미 있던 닉네임을 하나로 합치기 (2026-12-21, 한 번만 실행. supabase_nickname.sql 다음에)
--   1) 독서 여권 닉네임을 학생이 직접 정했으면 그대로 둬요.
--   2) 독서 여권 닉네임이 자동 이름이면 Brain Up → 문법 → Cloze 순서로 학생이 직접 정한 이름을 가져와요.
--      (실명, 숫자만 있는 이름, 나쁜 말, 다른 학생과 겹치는 이름은 가져오지 않아요)
--   3) 고른 이름을 모든 앱에 똑같이 넣어요. 바꾸기 전 이름은 nick_backup_20261221 에 남겨요.
-- ======================================================================
do $$
declare r record; cand text; v text; moved int := 0; short int := 0;
begin
  if to_regclass('public.nick_backup_20261221') is not null then raise exception '이미 합쳤어요 (nick_backup_20261221 이 있어요)'; end if;
  create table public.nick_backup_20261221 as
    select p.id, lower(p.email) email, p.nickname p_nick, m.nickname mg_nick, b.nickname bu_nick, z.data ->> 'nickname' cz_nick
    from public.profiles p left join public.mg_players m on m.id = p.id left join public.bu_profile b on b.user_id = p.id
         left join public.cz_users z on lower(z.id) = lower(p.email) and z.data ->> 'role' = 'student';
  alter table public.nick_backup_20261221 enable row level security;
  revoke all on public.nick_backup_20261221 from public, anon, authenticated;

  perform set_config('my.nick_src', 'off', true);
  update public.mg_players set nickname = null where nickname is not null;   -- 겹침 방지. 아래에서 바로 다시 넣어요

  for r in
    select k.*, p.name, (select x.name from public.roster x where lower(x.email) = k.email limit 1) rname
    from public.nick_backup_20261221 k join public.profiles p on p.id = k.id
    where k.p_nick is null or k.p_nick ~ '^(용감한|다정한|반짝이는|느긋한|호기심 많은|씩씩한|조용한|명랑한|슬기로운|부지런한) (여우|고래|다람쥐|부엉이|수달|고양이|토끼|펭귄|사슴|돌고래) [0-9]{1,2}$'
    order by p.created_at, k.id
  loop
    v := null;
    foreach cand in array array_remove(array[r.bu_nick,
        case when r.mg_nick !~ '^(반짝이는|용감한|슬기로운|상큼한|씩씩한|빛나는|행복한|든든한|명랑한|똑똑한)(유니콘|펭귄|여우|고래|토끼|부엉이|판다|돌고래|별|다람쥐)[0-9]{2}$' then r.mg_nick end,
        r.cz_nick], null) loop
      continue when cand ~ '^[0-9 ]+$';
      continue when coalesce(length(r.rname) >= 2 and position(r.rname in cand) > 0, false) or coalesce(length(r.name) >= 2 and position(r.name in cand) > 0, false);
      begin v := public.nick_clean(r.id, cand); exit; exception when raise_exception then v := null; end;
    end loop;
    if v is not null then
      update public.profiles set nickname = v where id = r.id; moved := moved + 1;
    elsif char_length(r.p_nick) > 12 then
      v := public.new_nickname();
      update public.profiles set nickname = v where id = r.id; short := short + 1;
    end if;
  end loop;

  update public.mg_players m set nickname = p.nickname from public.profiles p where p.id = m.id;
  update public.bu_profile b set nickname = p.nickname from public.profiles p where p.id = b.user_id and b.nickname is distinct from p.nickname;
  update public.cz_users z set data = jsonb_set(z.data, '{nickname}', to_jsonb(p.nickname)) from public.profiles p
   where lower(z.id) = lower(p.email) and z.data ->> 'role' = 'student' and z.data ->> 'nickname' is distinct from p.nickname;
  update public.cz_board k set data = jsonb_set(k.data, '{nickname}', to_jsonb(p.nickname)) from public.profiles p
   where k.uid = lower(p.email) and k.data ->> 'nickname' is distinct from p.nickname
     and exists (select 1 from public.cz_users z where lower(z.id) = lower(p.email) and z.data ->> 'role' = 'student');
  perform set_config('my.nick_src', '', true);
  raise notice 'moved % short %', moved, short;
end $$;

-- 확인: 다른 이름이 남은 줄이 모두 0 이어야 해요
select jsonb_build_object(
  'profiles', (select count(*) from public.profiles),
  'changed', (select count(*) from public.nick_backup_20261221 k join public.profiles p using (id) where k.p_nick is distinct from p.nickname),
  'mg_diff', (select count(*) from public.mg_players m join public.profiles p using (id) where m.nickname is distinct from p.nickname),
  'bu_diff', (select count(*) from public.bu_profile b join public.profiles p on p.id = b.user_id where b.nickname is distinct from p.nickname),
  'cz_diff', (select count(*) from public.cz_users z join public.profiles p on lower(p.email) = lower(z.id) where z.data ->> 'role' = 'student' and z.data ->> 'nickname' is distinct from p.nickname),
  'dup', (select count(*) from (select 1 from public.profiles group by lower(nickname) having count(*) > 1) q),
  'long', (select count(*) from public.profiles where char_length(nickname) > 12),
  'triggers', (select count(*) from pg_trigger where tgname in ('nick_push','nick_from_mg','nick_from_bu','nick_from_cz'))) as out;
