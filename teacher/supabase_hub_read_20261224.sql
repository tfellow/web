-- Teacher Hub 가 리딩 메트로 기록과 글·전시실 제목을 읽을 수 있게 하는 읽기 권한 (2026-12-24)
-- 표의 보안 규칙(RLS)은 그대로예요: tm_units·hm_rooms 는 관리자만, tm_attempts 는 본인과 관리자만, r2_books 는 공개된 글만 보여요.
-- 여러 번 실행해도 괜찮아요. 쓰기는 맨 아래 '추천 글' 칸 하나만이에요.
grant select (id, title) on public.tm_units to authenticated;
grant select on public.tm_attempts to authenticated;
grant select (id, title) on public.hm_rooms to authenticated;
grant select (id, title, featured, published) on public.r2_books to authenticated;

-- 지식 여권 교사 화면의 '추천 글' 체크 저장 (featured 칸만, RLS r2_books_admin 때문에 관리자만 바뀌어요)
grant update (featured) on public.r2_books to authenticated;
