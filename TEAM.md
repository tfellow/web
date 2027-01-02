# MYeVerse 담당표 (누가 무엇을 맡나요)

이 저장소에는 세 AI가 함께 작업해요: **Claude**, **ChatGPT·Codex**, **Antigravity·Gemini**.
작업 규칙은 `AGENTS.md`의 "여러 AI가 함께 작업할 때"를 따르고, 작업 기록은 `WORKLOG.md`에 남겨요.

## 1. 공용 영역 — Claude 담당

여러 앱이 같이 쓰는 부분이에요. 하나가 잘못되면 **모든 앱**의 로그인이나 화면이 깨질 수 있어요.
다른 AI는 이 부분을 직접 바꾸지 말고 `WORKLOG.md`의 "요청" 칸에 적어 주세요.
급하게 꼭 바꿔야 했다면, 바꾼 내용을 기록하고 선생님께 "Claude 확인 필요"라고 알려 주세요.

| 무엇 | 어디 |
|---|---|
| 앱마다 있는 로그인·관리자 확인 코드 | 각 앱의 `config.js`, `sb.js`, `auth*.js`, 로그인 부분 |
| 데이터베이스(Supabase) | 각 앱의 `*.sql`, 표 이름, 저장 방식 |
| 공용 닉네임 | `profiles.nickname` 하나 (`teacher/supabase_nickname.sql`). 새 앱은 닉네임을 따로 만들지 말고 이것을 읽고, 바꿀 때는 `set_nickname`을 써요. 실명·학번은 서버가 막아요 (`nick_bad`) |
| 공용 파일 | `assets/` 전체 (`my-apps.js` 앱 서랍, `myeverse-brand.js`, 로고, `mv-face.js` MY Planet 캐릭터 얼굴, 닉네임으로 찾는 함수는 `planet/supabase_looks.sql`) |
| 교사·학생 기록 모음 | `teacher/` (Teacher Hub), `me/` (MY English Journey) |
| 사이트 문서 | `index.html`, `privacy.html`, `AGENTS.md`, `TEAM.md` |

## 2. 앱별 담당

"앱 내용"은 게임·문제·화면 디자인·설명서예요. **만든 AI가 우선 담당**해요.
로그인과 기록 저장은 어느 앱이든 1번 공용 영역이라 Claude가 맡아요.

| 폴더 | 앱 | 처음 만든 AI | 앱 내용 담당 |
|---|---|---|---|
| `myeverse/` | MYeVerse 첫 페이지 | ChatGPT | ChatGPT (새 앱 카드 추가만 Claude) |
| `my-english-arcade/` | MY English Arcade (2026-12-23 Word Arcade로 합침, 옛 주소는 자동 이동) | Codex | Codex (로그인 기록: `AUTH-HANDOFF.md`) |
| `wordquest/` | MY Word Quest | Codex (게임·화면·문제 엔진) | Codex · 로그인/DB(`js/api.js`, `supabase_wq.sql`)는 Claude |
| `wordsearch/`, `crossword/`, `hangman/`, `worddice/`, `mindreader/` | 단어 게임 5종 로그인 버전: MY Word Search(25), MY Crossword(26), MY Hangman(27), MY Word Dice(28), MY Mind Reader(29) | Codex (낱말 찾기·가로세로 퍼즐·낱말 구조대) + Antigravity (글자판 낱말 찾기·스무고개) | Claude. 로그인·저장·교사 통계는 `wordgames/api.js` 하나를 함께 씀 (표 wg_*, `wordgames/supabase_wg.sql`, 단어장 `wordgames/books/`: wordsplash 도 함께 씀. 교과서 단어장은 `★Claude★/단어 게임 5종/work/park_books.py` 가 `wordarcade/data/` 에서 만듦. 뜻이 여러 개면 `more`, 오늘의 뜻은 `wordgames/sense.js`) |
| `quizbattle/` | MY Quiz Battle (실시간 퀴즈, MY Kahoot 다음 버전) | Codex (게임·화면·음악·모드, 작업 폴더 `★ChatGPT★/영어 학습 게임/quizbattle`) | Codex · 로그인/실시간/DB(`js/api.js`, `js/api.supabase.js`, `supabase_qb.sql`, `supabase_qb_arcade.sql`)는 Claude |
| `wordchain/` | MY Word Chain (영어 끝말잇기: 실시간 개인전·단체전, 볼트와 연습, 학교 계정 로그인, 표 wc_*) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/wordchain`) + Claude (규칙·사전·서버) | Claude (작업 폴더 `★Claude★/MY Word Chain`: 사전 `work/build_dict.py`, 규칙 시험 `server/sql_test.mjs`, 시험 서버 `server/dev.mjs`). 선착순과 점수는 서버 함수에서만 정해요. `js/rules.js`와 `supabase_wc.sql`의 규칙은 늘 같게 |
| `wordsplash/` | MY Word Splash (함께 하는 워드서치·크로스워드: 실시간 개인전·단체전, 학교 계정 로그인, 표 ws_*) | Claude + Codex (그림) | Claude (시험 도구 `★Claude★/MY Word Splash`: 서버 규칙 시험 `server/sql_test.mjs`, 시험 서버 `server/dev.mjs`, 판 만들기 시험 `work/engine_test.mjs`). 먼저 찾은 사람과 점수는 서버 함수에서만 정해요. `js/rules.js`와 `supabase_ws.sql`의 규칙은 늘 같게 |
| `grammartest/` | MY Grammar Test | Claude (엔진·화면·로그인·DB `supabase_gt.sql`) | Claude · 문항·단원 목록은 `grammar2/data`를 함께 써요 |
| `vocab/` | MY Vocab Test | Codex (문항 은행·적응형 엔진·화면) | Codex · 로그인/DB(`js/api.js`, `supabase_vt.sql`)는 Claude |
| `korvocab/` | MY Korean Vocab Test (말숲, 한국어 어휘 레벨 테스트) | Codex (문항 200개·채점 엔진·학생 화면·그림, 작업 폴더 `★ChatGPT★/영어 문장 게임/말숲`) | Codex · 로그인/DB/교사 화면·통계(`account.js`, `teacher.js`, `teacher.css`, `supabase_kv.sql`)는 Claude |
| `computerexam/` | MY Computer Exam (컴활 2급 필기) | Claude (화면·로그인·DB `supabase_ce.sql`), 문항 초안은 Codex (작업 폴더 `★Claude★/컴퓨터활용능력/work`) | Claude |
| `historyexam/` | MY History Exam (한국사능력검정 대비: 안내·핵심 정리·외우기·기출 풀이, 표 kh_*) | Antigravity (화면·학습 글·해설) + Claude (기출 자료·검수·로그인·DB `supabase_kh.sql`) | Claude · 기출문제 글·그림은 저작권 때문에 저장소에 올리지 않고 Supabase(비공개)에만 둬요. 작업 폴더 `★Claude★/한국사능력검정` |
| `textbook/` | 교과서 수업실 | ChatGPT | ChatGPT |
| `wordrush/` | MY Word Rush (2026-12-23 Word Arcade로 합침, 옛 주소는 자동 이동) | Antigravity | Antigravity |
| `writing1/` | MY Writing Tutor (영작문) | Antigravity | Antigravity |
| `class123/` | MY Class | Antigravity (자리 화면 `seats*`는 Codex+Claude) | Antigravity, `seats*`는 Claude (학생 백업 파일은 절대 커밋 금지) |
| `seats/` | MY Seats (로그인 없는 자리 바꾸기, 자료는 브라우저에만) | Codex+Claude | Claude |
| `lunch/` | 오늘의 급식 (나이스 급식 조회, 로그인·서버 저장 없음, 학교 3곳 선택) | Codex+Claude | Claude |
| `schoollunch/` | MY School Lunch (전국 학교 급식, 로그인·서버 저장 없음. 학교 목록 `schools.js`는 `tools/make_schools.py`로 만들고 해마다 3월에 새로 만듦) | Claude | Claude |
| `wordgames/index.html`, `wordsearch-open/`, `crossword-open/`, `hangman-open/`, `worddice-open/`, `mindreader-open/` | MY Word Games (로그인 없는 단어 게임 5종과 모음 페이지, 서버 저장 없음) | Codex (낱말 찾기·가로세로 퍼즐·낱말 구조대) + Antigravity (글자판 낱말 찾기·스무고개) | Claude (올린 뒤로는 저장소가 원본. 만들 때 폴더: `★ChatGPT★/단어 게임`, `★Antigravity★/단어 게임`, 지시문 `★Claude★/단어 게임 5종`) |
| `qr/` | MY QR (로그인 없는 QR코드 만들기, 자료는 브라우저에만) | Codex+Claude | Claude |
| `manito/` | MY Manito (비밀 친구 행사, 방 코드로 입장·학교 계정은 선택, 표 mn_*) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/manito`) | Codex · 서버(`js/api.js`, `supabase_mn.sql`)는 Claude. 공개 전에 마니또가 누구인지 학생 화면으로 절대 보내지 않아요 |
| `classtoday/` | MY Class Today (학급 알림판: 학생·교사·전자칠판, 학교 계정 로그인, 표 ct_*) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/classtoday`) | Codex · 서버(`js/api.js`, `js/auth.js`, Edge Function `classtoday`, `supabase_ct.sql`)는 Claude. 칠판·학생 응답에 다른 학생의 이름·이메일·확인 여부를 절대 넣지 않아요. 캘린더 비공개 주소는 저장소·로그·응답에 남기지 않아요 |
| `rolling/` | MY Rolling Paper (학년말 롤링페이퍼: 학생·교사·전자칠판 공개식, 학교 계정 로그인, 표 rp_*) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/rolling`) | Codex · 서버(`js/api.js`, `js/auth.js`, `supabase_rp.sql`)는 Claude. 공개 전이나 확인 안 된 글, 다른 학생이 받은 글 수는 학생 화면으로 절대 보내지 않아요 |
| `vote/`, `ballot/` | MY Class Vote (학교 계정 로그인만 쓰는 선거, 이메일 명단), MY Ballot Box (로그인 없는 선거: 기기 한 대 `ballot/`, 각자 기기 `ballot/online/`) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/classvote`), `vote/` 화면은 2026-12-19부터 Claude | Codex · `vote/` 화면(app.js)과 서버(`vote/js/api.js`, `ballot/online/js/api.js`, `auth.js`, Edge Function `classvote`, 표 el_*)는 Claude. 누가 누구를 뽑았는지 이어 붙일 수 있는 자료는 절대 만들지 않아요 |
| `quiz/`, `quiz-queens/` | Quiz Queens | Antigravity | Antigravity |
| `app/` | MY Reading Passport | 선생님 업로드 | Claude |
| `books/` | 전자책 플립북 (독서 여권 교재 A1~B2 학생용·교사용(-teacher), 22번 앱을 여세요, 강의안, 사례 보고서. 로그인·서버 저장 없음) | Claude | Claude (`★Claude★/플립북/build_site.py`로 만들어요. index.html을 직접 고치지 않아요) |
| `cloze/`, `danuhsup/` | MY Cloze, MY Word Forest | Claude | Claude |
| `brainup/`, `grammar/`, `level/`, `metro/`, `history/` | Brain Up, 문법, Level Test, Reading Metro, History Museum | Claude | Claude |
| `quizshow/`, `kahoot/`, `reading2/`, `speaking/` | Quiz Show, Kahoot, Knowledge Passport, Speaking | Claude | Claude |
| `sentence/`, `wordarcade/` | Sentence Gym, Word Arcade | Claude | Claude |
| `boost/` | MY Basic Boost (기초학력 다지기) | Codex 초안 + Claude | Claude (문항·화면 수정은 Codex에 맡길 수 있음) |
| `xray/` | MY Sentence X-ray (품사·문장성분·절) | Codex 초안 + Claude | Claude (문항·화면 수정은 Codex에 맡길 수 있음) |
| `grammar2/` | MY Grammar 2.0 (중고등 문법의 집, 문법 레벨 테스트) | Codex 초안 + Gemini 검토 + Claude | Claude (원본 작업 폴더 `★Claude★/영문법2`, `work/deploy.js`로 옮김. 기존 `grammar/`와 따로) |
| `mbti/` | MY Type Finder (나의 성격유형 탐험, 한국어·A2 영어, 로그인 필수, 결과 mtf_results) | Codex 초안 + Claude | Claude (문항·결과 글은 모두 새로 씀. 시판 검사 문항을 넣지 않아요) |
| `lessonlab/` | MY Lesson Lab (교과서 단원 워크북, YBM 중1·2 지도서 워크시트 풀이, 결과 ll_progress) | Codex 화면 초안 + Antigravity·Codex 자료 변환 + Claude | Claude (원본 작업 폴더 `★Claude★/중1 워크북`, `work/deploy.js`로 옮김. 문제 자료는 저장소에 두지 않고 Supabase ll_lessons에만) |
| `escape/` | MY Lesson Escape (교과서 방탈출: 단원마다 본문·대화·어휘·듣기·문법·독해 방 6개, 쉬움·보통·어려움, 결과 esc_progress) | Codex 화면·이해 문제 초안 + Claude | Claude (원본 작업 폴더 `★Claude★/교과서 방탈출`. 본문·이해 문제는 저장소에 두지 않고 Supabase esc_banks 에만, 어휘~독해 방은 ll_lessons 를 읽어요) |
| `pattern/` | MY Pattern Writing (패턴 작문: 문장 틀 208·의사소통 표현 100, 4단계 쓰기 + AI 첨삭, 결과 pw_progress) | Codex 자료 초안 + Gemini 검토 + Claude | Claude (원본 작업 폴더 `★Claude★/패턴 작문`, `app_build/pw_data.py`가 `pattern/data/`를 만들어요. data 파일은 손으로 고치지 않아요) |
| `cinquain/` | MY Cinquain (다섯 줄 영시 전시관: 학생 시 쓰기·전시관, 교사 확인·전자칠판·인쇄, 학교 계정 로그인, 표 cq_*) | Codex (화면·그림·낱말 상자, 작업 폴더 `★ChatGPT★/영어 학습 게임/cinquain`) | Codex · 서버(`js/api.js`, `js/auth.js`, `supabase_cq.sql`)는 Claude. 학생 화면에는 닉네임만, 도장 개수와 순위는 전시관에 절대 보이지 않아요 |
| `board/` | MY Board (모두의 담벼락: 학생 글·사진·파일 모으기, 교사 확인·전시·인쇄, 학교 계정 로그인, 표 bd_*, 사진 저장소 bd-photos, 파일은 학교 드라이브) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/board`) | Codex · 서버(`js/api.js`, `js/auth.js`, `supabase_bd.sql`)와 드라이브 연결(`★Claude★/MY Board/드라이브 창고`)은 Claude. 학생 화면에는 닉네임만 |
| `mindmap/` | MY Mind Map (생각 지도: 반·모둠이 함께 또는 혼자 만드는 마인드맵, 교사 수업 열기·전자칠판·발표·인쇄, 학교 계정 로그인, 표 mm_*) | Codex (화면·그림, 작업 폴더 `★ChatGPT★/영어 학습 게임/mindmap`) | Codex · 서버와 함께 편집하는 엔진(`js/api.js`, `js/auth.js`, `js/store.js`, `js/ui.js`, `supabase_mm.sql`)은 Claude. 학생 화면에는 닉네임만 |
| `story/` | MY Story Choice (선택형 영어 이야기: 고른 문장에 따라 결말이 바뀜. 첫 이야기 The Fourth Photo, 결말 6가지, A2·B1, 표 sy_*) | Claude (이야기·화면·서버·음성) + Codex (그림) | Claude (원본 `★Claude★/MY Story Choice/work`: story/*.txt를 고치면 build.py → tts.py → build.py 차례로) |
| `listening/` | MY Listening (영어 듣기 연습: 중1~고3 유형 정리·패턴 연습·실전·기출, 학교 계정 로그인, 표 ln_*, 기출 그림은 비공개 저장소 ln-exam) | Codex (문항·화면·그림) + Claude (유형 분석·서버·음성) | Claude (원본 `★Claude★/MY Listening/work`: 문항을 고치면 build.py → tts.py → build.py 차례로) |
| `daily/` | MY Daily (매일 공부: 수준에 맞는 하루 17분, 복습·깨우기·읽기·다지기, 별과 배경, 학교 계정 로그인, 표 md_*) | Codex (화면·그림) + Claude (계획·서버) | Claude (작업 폴더 `★Claude★/MY Daily`, 시험용 가짜 서버 `앱작업/serve.js`). 별은 서버 함수로만 세요. 처음에는 교사만 |
| `retry/` | MY Second Try (오답 모아 풀기: 두 Passport·문법·Brain Up에서 틀린 문제를 3일 간격으로 다시 풀기, 학교 계정 로그인, 표 rt_*) | Codex (화면·그림) + Claude (서버) | Claude (작업 폴더 `★Claude★/MY Second Try`, 시험용 가짜 서버 `앱작업/serve.js`). 정답과 채점은 서버 함수에서만. 처음에는 교사만 |
| `lesson/` | MY Lesson Path · 오늘의 수업 (앱 번호 8: 선생님이 앱 9개의 단원을 골라 반에 열고, 학생은 차례대로 하고, 마친 것은 각 앱의 기록으로 확인, 학교 계정 로그인, 표 tl_*) | Claude | Claude (시안·설계안·시험 도구 `★Claude★/오늘의 수업`: 서버 시험 `앱작업/test_sql.mjs`, 시험 서버 `앱작업/serve.mjs`). 다른 앱의 기록 표는 **읽기만** 해요. 그 앱들이 단원 주소(`#/…`)나 기록 모양(log의 set·u·f·s·t 같은 이름)을 바꾸면 `lesson/js/units.js`와 `supabase_tl.sql`의 `tl_recs`도 같이 고쳐요. 지금은 교사만 볼 수 있어요(`tl_settings.open`). 첫 화면의 수업 카드는 `myeverse/lesson-card.js` |
| `voyage/` | MY Word Voyage (매일 단어 항해: 수준·하루 단어 수를 정해 배우기 → 문제 → 1·3·7·21·60일 복습, 학교 계정 로그인, 표 wv_*) | Codex (그림·화면) + Claude (사전·규칙·서버) + Antigravity (단어·화면 검토) | Claude (작업 폴더 `★Claude★/MY Word Voyage`: 사전 만들기 `work/`, 서버 규칙 시험 `server/test.mjs`, 문제 시험 `server/quiz_test.mjs`, 화면 시험 `점검/`). 단어 번호(`work/ids.json`)는 바꾸지 않아요. `js/core.js`의 규칙과 `supabase_wv.sql`은 늘 같게 |
| `planet/` | MY Planet (나의 행성: 12간지 동물·사람 캐릭터 옷 입히기, 학교 계정 로그인, 표 pl_*) | Claude (그림: Codex, 원본과 자르는 스크립트 `★Claude★/MY Planet/옷 입히기 원본`) | Claude · 그림 조각은 `planet/parts.json` (cut.py·cut2.py로 만듦). 별·상점·내 옷장은 `planet/supabase_stars.sql`, 교사 화면 `planet/stars.js` (별 규칙·값은 이 SQL의 표 pl_star_apps, pl_items, 별자리는 pl_cons·pl_lit 와 `planet/sky.js`·`sky-data.js`. MY Daily와 별 지갑이 하나) |
| `puzzle/` | MY Puzzle Lab (두뇌 퍼즐 연구소: 수리·논리·도형·영어 낱말 퍼즐 20종, 레벨 5단계, 문제는 그때그때 생성, 결과 pz_plays·pz_progress) | Codex 퍼즐 엔진(types/) + Antigravity 책 분석·단어장 + Claude | Claude (원본 작업 폴더 `★Claude★/Quiz Books/site/puzzle`, 검사 `node test/run.js`. **js·css를 고치면 `node puzzle/build.js`로 `dist/`를 다시 묶어 함께 커밋해요**(화면은 `dist/` 3개만 읽어요). `data/words.js`는 `Quiz Books/work/build_words.py`가 만들어요. 퍼즐 책의 문제·그림은 넣지 않아요) |

처음 만든 AI가 확실하지 않은 앱은 선생님이 알려 주시면 고쳐요.

## 3. 고칠 일이 생기면 누구에게?

- **게임·문제·화면을 고칠 때** → 표의 "앱 내용 담당" AI에게 맡기는 게 가장 안전해요.
  다른 AI에게 맡겨도 돼요. 그 AI가 `WORKLOG.md`에 기록을 남기면 다음 AI가 이어서 알 수 있어요.
- **로그인, 기록 저장, Teacher Hub, 첫 페이지·앱 서랍 등록** → Claude
- **어디가 문제인지 모를 때** → Claude에게 먼저 물어보세요. 원인을 찾은 뒤 어느 AI가 고치면 좋을지 알려 드려요.
- **다른 AI가 만든 새 앱을 사이트에 올릴 때** → 그 AI가 앱을 만들고, Claude가 로그인·DB·등록(첫 페이지, 앱 서랍, Teacher Hub, 학생 페이지, 개인정보처리방침)을 붙여서 올려요.
