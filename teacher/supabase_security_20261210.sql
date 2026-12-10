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
