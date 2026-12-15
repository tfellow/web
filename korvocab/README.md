# MY Korean Vocab Test · 말숲 (한국어 어휘 레벨 테스트)

- 주소: https://tfellow.github.io/web/korvocab/ · 교사 화면 `#/teacher` · 설명서 `guide.html`
- 문항·채점·그림은 ChatGPT(Codex)의 「말숲」, 로그인·저장·교사 화면·통계는 Claude가 만들었어요 (2026-12-15). 이 폴더가 원본이에요.

| 파일 | 하는 일 |
| --- | --- |
| `bank.js` `items.js` | 문항 200개. 보기의 첫 번째가 늘 정답이고 화면에서 섞어요 |
| `reference.js` | 국립국어원·김광해 등급 |
| `engine.js` | 20레벨 이름, 문제 고르기(10문항씩 3묶음), 레벨 계산 |
| `account.js` | 구글 로그인, Supabase 저장, 이어 풀기, 재응시 간격 |
| `app.js` `style.css` `art.js` | 학생 화면 |
| `teacher.js` `teacher.css` | 교사 화면 (결과 · 통계 · 어휘·문항 · 설정) |
| `supabase_kv.sql` | `kv_attempts`(시험 1번 = 1행), `kv_settings` |

- 문항이나 채점 방법을 바꾸면 `engine.js`의 `BANK_VER`를 1 올려요. 결과마다 그때의 버전이 저장돼요.
- **이미 쓴 문항의 `id`와 보기 순서는 바꾸지 않아요.** 저장된 답이 `id`와 보기 번호로 되어 있어서, 바꾸면 지난 결과가 틀어져요. 문항을 빼고 싶으면 지우지 말고 새 문제로 뽑히지 않게만 해요.
- 재응시 간격과 응시 열림은 서버 트리거도 지켜요. 재응시 허용 명단은 관리자만 읽고, 학생은 `kv_my_unlock()`으로 자기 시각만 받아요.
- 검사: `node korvocab/tools/verify.cjs` (문항 200개, 20레벨 도달, 모의 응시 2,000번)
