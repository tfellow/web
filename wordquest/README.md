# MY Word Quest · 단어 퀘스트

단계별 영단어 게임 (휴대폰 우선). 주소: https://tfellow.github.io/web/wordquest/ · 교사 화면: `#/teacher`

- 게임·화면·문제 엔진: Codex (원본 작업 폴더 `★ChatGPT★/영어 학습 게임/wordquest/`, 설계서 `BRIEF.md`, 인수인계 `HANDOFF.md`)
- 로그인·저장·교사 통계 서버 연결: Claude — `js/api.js`, `supabase_wq.sql`
- 이 저장소에 올라간 뒤에는 이 폴더가 원본이에요. Codex 폴더의 옛 사본으로 `js/api.js`·`index.html`을 덮어쓰지 마세요.

## 단어
- `data/words.json`: 중1 318 + 중2 356 + 중3 225 (뜻마다 한 줄이라 337 + 371 + 237줄) + Word Master BASIC 800·실력 1,200·고난도 900·고난도 P 2,115 = 5,914단어·5,960줄 (단어숲 ds_books에서 2026-12-13 가져옴, `bookTitle`·`head`=원래 표제어). 고난도는 고난도 P에 모두 들어 있어 퀘스트에서는 같은 단어·뜻을 한 번만 내요. `lv`(1–6, 빈도+AI 난이도), `cefr`(참고), `ans`(예문 속 정답 형태), `form`.
- 교과서(박) 단어의 원본은 `wordarcade/data/g1·g2·g3.json`(정리본)이에요. 고칠 때는 그 파일을 고친 뒤 `★Claude★/MY Word Quest/work/park_words.py`로 다시 만들어요. 첫 뜻은 예전 id(`g1-park:1:20`)를 그대로 쓰고 둘째 뜻부터 `:2`를 붙여서 학생 기록이 이어져요.
- 한 문제의 보기에는 같은 단어의 다른 뜻, 뜻이 하나라도 겹치는 단어, `js/near.js`의 비슷한 단어 짝이 함께 나오지 않아요 (`questions.js`의 `clash`).
- 교사가 올린 단어장은 `wq_books`에 저장돼요. 템플릿: `data/MY_Word_Quest_단어_템플릿.xlsx`.

## 표 (`supabase_wq.sql`, 여러 번 실행해도 안전)
| 표 | 내용 |
|---|---|
| `wq_progress` | 학생 1명 = 1행. 단어별 상자·정답 수, 별, XP, 연속일, 기기 간 이어 하기용 값 |
| `wq_sessions` | 한 판 = 1행 (email, day, mode, n, correct, hints, score, sec, items[문제별 기록]) — Teacher Hub가 읽어요 |
| `wq_books` | 교사가 올린 단어장 |
| `wq_settings` | `allow_external`(기본 false), `disabled`(꺼 둔 단어장), `pick`(날짜별 오늘의 단어) |
함수: `wq_can()`, `wq_me()`, `wq_rank(scope)`(최근 7일, 관리자 제외), `wq_admin_emails()`.
