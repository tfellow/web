-- MY Planet 캐릭터를 다른 앱(순위표, 게시판, 전시관, 자리표)에 보여 주기 (2026-12-26, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전해요. 표를 바꾸거나 기록을 지우지 않아요.
--   pl_code(chr, wear)  : 저장된 캐릭터 → 얼굴 글자 "pl:g0;top=cardigan.6;hair=pink.0" (assets/mv-face.js 의 code 와 같은 규칙)
--   pl_looks(닉네임들)   : 화면에 이미 나온 닉네임 → 얼굴 글자. 이메일·이름·학번은 받지도 보내지도 않아요. 캐릭터가 없으면 빠져요.
--   pl_class_looks()    : 관리자만. 명단에 있는 학생의 캐릭터 (MY Class 자리표, 단체 사진)

create or replace function public.pl_code(p_chr text, p_wear jsonb) returns text
language sql immutable set search_path = '' as $$
  select case when p_chr ~ '^(g[0-9]|b[0-7])$' then 'pl:' || p_chr || coalesce((
    select string_agg(';' || s.k || '=' || (p_wear -> s.k ->> 0) || '.'
             || case when p_wear -> s.k ->> 1 ~ '^\d{1,2}$' then p_wear -> s.k ->> 1 else '0' end, '' order by s.i)
      from unnest(array['top', 'one', 'tie', 'outer', 'neck', 'face', 'hat', 'hair', 'pin']) with ordinality s(k, i)
     where jsonb_typeof(p_wear -> s.k) = 'array' and p_wear -> s.k ->> 0 ~ '^[a-z0-9]{2,16}$'), '') end
$$;
revoke all on function public.pl_code(text, jsonb) from public, anon, authenticated;

-- 교사에게는 순위표 이름이 "닉네임 · 이름 · 학번"(who_label)으로 보여서, 맨 앞 닉네임만 떼어 찾아요.
create or replace function public.pl_looks(p_names text[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(x.n, x.look), '{}'::jsonb) from (
    select q.n, public.pl_code(a.chr, a.wear) as look
      from (select distinct n, lower(split_part(n, ' · ', 1)) as nick from unnest(p_names[1:300]) n where length(n) between 1 and 80) q
      join public.profiles p on lower(p.nickname) = q.nick
      join public.pl_avatars a on a.user_id = p.id
     where public.pl_allowed()) x
   where x.look is not null
$$;
revoke all on function public.pl_looks(text[]) from public, anon;
grant execute on function public.pl_looks(text[]) to authenticated;

create or replace function public.pl_class_looks() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'PL_NOT_ADMIN'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('g', r.grade, 'c', r.class_no, 'n', r.student_no, 'name', r.name,
             'nick', public.nick_of(r.email), 'chr', a.chr, 'wear', a.wear) order by r.grade, r.class_no, r.student_no)
      from public.roster r join public.pl_avatars a on lower(a.email) = lower(r.email)
     where r.grade is not null and r.class_no is not null), '[]'::jsonb);
end $$;
revoke all on function public.pl_class_looks() from public, anon;
grant execute on function public.pl_class_looks() to authenticated;

-- 확인: 캐릭터를 저장한 사람 수, 얼굴 글자가 만들어진 수, 겹치는 닉네임(0이어야 해요)
select (select count(*) from public.pl_avatars) as avatars,
       (select count(*) from public.pl_avatars where public.pl_code(chr, wear) is not null) as looks,
       (select count(*) from (select 1 from public.profiles where nickname is not null group by lower(nickname) having count(*) > 1) d) as same_nick;
