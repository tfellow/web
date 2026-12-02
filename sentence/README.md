# MY Sentence Gym · 교과서 문장 체육관

교과서(YBM 박준언 중1·중2) 문장으로 하는 문장 단위 게임 9종. 첫 화면: https://tfellow.github.io/web/sentence/

- 학교 구글 계정 로그인 (다른 앱과 같은 Supabase 프로젝트·Google client ID). 학교 밖 계정 허용은 교사 화면 설정(기본 끔).
- 서버(Supabase, `supabase_sentence.sql`): `sg_plays`(한 판 = 1행), `sg_progress`(학생 1명 = 1행: 오답 노트·최고 기록), `sg_sets`(선생님 세트, 공개 여부), `sg_settings`.
- 이 기기에도 계정별로 저장해요 (`sg_wrong@이메일`, `sg_stats@이메일`, 못 보낸 기록 `sg_pending@이메일`). 학생이 만든 세트(`sg_sets`)는 이 기기에만.
- 교사 화면 `#/teacher` (관리자만): 반·기간별 학생 현황, 학생별 최근 기록, 게임별, 많이 틀린 문장, CSV, 설정. Teacher Hub(`sgym`)·MY English Journey에도 나와요.
- 다른 앱 파일은 바꾸지 않아요. `../textbook/data/*.js`(본문 sentences·대화 context·irregulars)와 `../app/emblem.png`, `../assets/my-apps.js`를 읽기만 해요.

## 파일
- `data/grammar.js` — 교과서 Language 페이지(문법 Use 예문 + Practice 정답 문장) 16단원 210문장. 형식 `[포인트(0=A,1=B), 영어, 한국어, 목표 표현, [틀린 보기…]]`. 틀린 보기는 그 자리에 넣으면 문법적으로 틀리는 것만.
- `core.js` — 자료 불러오기, 함정 보기 자동 생성(`SG.candidates`), 세션 엔진(틀린 문장은 끝에 다시, 모두 통과해야 클리어), 소리(Web Speech), 오답 노트, 라우터, 세트 공유 링크(`#set=` base64url JSON).
- `games.js` — 문장 조립 · 빈칸 4단계 · 어법 고르기 · 틀린 곳 찾기 · 형태 바꾸기 · 받아쓰기 · 대화 이어가기 · 순서 맞추기 · 스피드 매칭
- `pages.js` — 홈(범위 고르기), 오답 노트, 내 문장 세트(선생님은 서버 저장·공개)
- `server.js` — 로그인, 기록 저장(sg_plays·sg_progress), 선생님 세트(sg_sets)
- `teacher.js` — 교사 화면 `#/teacher`
- `supabase_sentence.sql` — 표·RLS (선생님이 Supabase SQL Editor에서 한 번 실행)
- `guide.html` — 사용 설명서 (앱을 바꾸면 함께 고치기)

## 문법 예문 늘리기
`data/grammar.js`의 단원 키(`"2-3"`)에 줄을 더하면 돼요. 목표 표현은 문장 속에 처음 나오는 모양 그대로(대소문자 무관) 써요.
