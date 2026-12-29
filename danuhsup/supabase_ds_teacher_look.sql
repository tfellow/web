-- 단어숲 "선생님 한마디" 캐릭터 = 선생님이 MY Planet 에서 지금 쓰는 아바타 (2026-12-29, Claude)
-- Supabase 대시보드 → SQL Editor → New query 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전해요. 표나 기록은 바꾸지 않아요.
--   ds_teacher_look() : 얼굴 글자 "pl:b7;one=three.0" 하나만 돌려줘요 (이메일·닉네임은 보내지 않아요). 아바타가 없으면 null.
--   누구의 아바타? 한마디를 올린 선생님 (ds_books/_settings 의 notice.by = 이메일 @ 앞부분). 적혀 있지 않으면 tfellow.
--   한 선생님이 계정을 두 개 쓰면(gmail, 학교) 가장 최근에 바꾼 아바타를 써요.
create or replace function public.ds_teacher_look() returns text
language sql stable security definer set search_path = '' as $$
  select public.pl_code(a.chr, a.wear)
    from public.pl_avatars a
   where public.pl_allowed()
     and public.is_admin_email(a.email)
     and split_part(lower(a.email), '@', 1) = coalesce(
           (select nullif(lower(b.data -> 'notice' ->> 'by'), '') from public.ds_books b where b.id = '_settings'), 'tfellow')
   order by a.updated_at desc
   limit 1
$$;
revoke all on function public.ds_teacher_look() from public, anon;
grant execute on function public.ds_teacher_look() to authenticated;
