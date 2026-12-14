# MY Vocab Test · 어휘 레벨 테스트

적응형 어휘량 테스트 (빈도 1K~10K 띠 × 30단어 = 300단어 · 600문항, 뜻 고르기 + 문장 빈칸).
결과: 추정 어휘량, CEFR, 교육과정 기본어휘(초등 800 / 중·고 공통 / 고등 선택) 수준, 띠별 프로필, 다시 볼 단어.

- 화면·문항 은행·엔진: Codex (gpt-6.3-astra) — `js/app.js engine.js score.js result.js teacher.js ui.js`, `data/bank.json`
- 로그인·저장: Claude — `js/api.js`, `supabase_vt.sql` (vt_settings / vt_progress / vt_results, vt_me / vt_can_start)
- 학생 `#/`, 교사 `#/teacher` (관리자만). 학교 계정만 기본, 학교 밖 계정은 교사 설정에서 켤 수 있어요 (기본 꺼짐).
- 교사 결과 표 맨 오른쪽 **지우기**: 응시 기록 1건을 지워요 (확인 창, 되돌릴 수 없음). 가장 최근 기록을 지우면 재응시 대기 기간도 그만큼 풀려요.
- 문항 은행을 고칠 때는 Codex 작업 폴더의 `tools/check_bank.mjs`(중복·형태·길이 치우침 검사)와 `tests/sim.test.mjs`(1,000명 시뮬레이션)를 다시 돌려요.
