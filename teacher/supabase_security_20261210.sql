-- 외부 계정 보안 점검 (2026-12-10)
-- 1) [실행함] mg_roster_lookup(email): 로그인한 누구나 아무 이메일의 이름·학년·반·번호를 조회할 수 있었어요.
--    mg_me() 안에서만 쓰는 함수라 바깥 실행 권한을 뺐어요 (mg_me 는 소유자 권한으로 그대로 동작).
revoke all on function public.mg_roster_lookup(text) from public, anon, authenticated;

-- 2) [아직 안 함 · 선생님 확인 필요] 레벨 테스트·기초학력 진단 설정의 'unlock'(재응시 허용 학생 이메일)이
--    외부 Gmail 로그인에도 읽혀요. 학교 계정과 관리자만 읽게 바꾸는 SQL:
-- begin;
-- drop policy if exists lt_set_read on public.lt_settings;
-- create policy lt_set_read on public.lt_settings for select to authenticated
--   using (key <> 'unlock' or public.is_admin() or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr');
-- drop policy if exists bt_set_read on public.bt_settings;
-- create policy bt_set_read on public.bt_settings for select to authenticated
--   using (key <> 'unlock' or public.is_admin() or lower(coalesce(auth.jwt() ->> 'email', '')) like '%@smy.ms.kr');
-- commit;

-- 3) [실행함] 학생은 자기 재응시 허용 시각만 받는 함수 (level/app.js v6, basic/app.js v3 가 사용)
create or replace function public.lt_my_unlock() returns text
language sql stable security definer set search_path = public as $$
  select s.value ->> lower(coalesce(auth.jwt() ->> 'email', '')) from public.lt_settings s where s.key = 'unlock' and auth.uid() is not null
$$;
create or replace function public.bt_my_unlock() returns text
language sql stable security definer set search_path = public as $$
  select s.value ->> lower(coalesce(auth.jwt() ->> 'email', '')) from public.bt_settings s where s.key = 'unlock' and auth.uid() is not null
$$;
revoke all on function public.lt_my_unlock() from public, anon;
revoke all on function public.bt_my_unlock() from public, anon;
grant execute on function public.lt_my_unlock() to authenticated;
grant execute on function public.bt_my_unlock() to authenticated;
-- 4) 그다음 'unlock' 줄은 관리자만 읽게: 2) 의 정책에서 using 을 (key <> 'unlock' or public.is_admin()) 로
-- 4) [실행함] 재응시 허용 명단은 관리자만 (학교 계정도 못 읽음). 2) 대신 이걸로 했어요.
alter policy lt_set_read on public.lt_settings using (key <> 'unlock' or public.is_admin());
alter policy bt_set_read on public.bt_settings using (key <> 'unlock' or public.is_admin());
