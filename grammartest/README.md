# MY Grammar Test · 문법 레벨 테스트

- 주소: https://tfellow.github.io/web/grammartest/ · 교사 화면 `#/teacher` · 설명서 `guide.html`
- 2026-12-14 MY Grammar 2.0의 `#test` 탭을 따로 된 앱으로 옮겼어요 (Claude). Grammar 2.0의 레벨 테스트 메뉴는 이 앱으로 와요.
- 문항(`../grammar2/data/test_bank.js`, 537개)과 단원 목록(`../grammar2/data/index.js`)은 Grammar 2.0의 파일을 함께 써요. 원본은 `★Claude★/영문법2`, `work/deploy.js`가 grammar2/data로 복사해요.
- `engine.js`: 3PL IRT 적응형 검사 30문항 (a=1.3, c=0.25, EAP, 주제 고르게, 1.5초 안 답은 추정에서 뺌). `app.js`: 로그인·화면·저장·교사 화면.
- DB: `supabase_gt.sql` — `gt_attempts`(시험 1번 = 1행), `gt_settings`(open, retake_days 기본 14, allow_external 기본 false, unlock). 재응시 간격·열림은 서버 트리거도 지켜요. 재응시 허용 명단은 관리자만 읽고 학생은 `gt_my_unlock()`으로 자기 시각만 받아요.
- 등록: 첫 페이지 '레벨 테스트' 칸(카드 grammar-test), 서랍 `assets/my-apps.js`, Teacher Hub(gtest), MY English Journey(gtest), privacy.html, 자료 수(count-content.mjs / stats.js).
