# 단어숲 — 학교 영어 어휘 학습 웹앱

휴대폰·태블릿에서 쓰는 어휘 학습 + 테스트 웹앱입니다. 설치 없이 브라우저로 접속하고, "홈 화면에 추가"하면 앱처럼 쓸 수 있습니다.

- **체험 모드**: `src/config.js`의 `apiKey`가 비어 있으면 기록이 그 기기 브라우저에만 저장됩니다. 교사 화면에는 가상의 학생 32명 데이터가 들어 있습니다.
- **운영 모드**: 서버(Supabase)에 연결되어 학생 기록이 서버에 저장되고, 선생님이 어느 기기에서든 반 전체 통계를 볼 수 있습니다. (2026-11 Firebase 에서 옮김)

## 현재 설치 상태 (우리 학교)

- 주소: https://tfellow.github.io/web/danuhsup/
- GitHub 저장소 `tfellow/web` 의 `danuhsup/` 폴더에 들어 있고, 다른 앱처럼 master 에 올라가면 바로 공개됩니다.
- 저장소: **Supabase `tfellow-web`** (독서 여권 등 다른 MY 앱과 같은 프로젝트·같은 학교 구글 로그인). 단어숲 표는 `ds_` 로 시작해요 (`ds_users`, `ds_progress`, `ds_board`, `ds_results`, `ds_books`).
- 표·보안 규칙은 `cloze/supabase_cloze.sql` 에 Cloze 와 함께 들어 있어요. 예전 Firestore 기록은 `cloze/migrate.html` 로 옮겨요 (순서는 `cloze/README.md`).
- 교사 권한은 Supabase `admins` 표가 정해요. `src/config.js` 의 `teacherEmails` 는 화면 표시용이라 함께 맞춰 두세요.

### 고치는 방법
`source/` 폴더가 원본 코드입니다. 고친 뒤 `cd source && npm install && node build.mjs` 를 실행하면 `source/dist/` 가 만들어지고, 그 안의 파일(`sw.js` 포함)을 `danuhsup/` 로 복사하면 됩니다.

### 오프라인 학습
`sw.js`(서비스 워커)가 앱 파일과 Supabase 프로그램을 기기에 저장해 두어, 한 번 접속한 기기는 인터넷이 끊겨도 앱이 열리고 학습할 수 있습니다. 학습 기록은 기기(localStorage)에 먼저 적어 두었다가 인터넷이 다시 연결되면 자동으로 서버에 올라갑니다. 새 버전을 올리면 학생 기기는 다음에 앱을 열 때 자동으로 새 버전을 받습니다.

### 영어 어휘 챌린지 (경시대회)
- 표와 함수는 `supabase_ds_challenge.sql` (`ds_challenges`, `ds_ch_entries`, `ds_ch_*` 함수). 시간 재기·채점·순위는 모두 서버 함수가 하고, 시험 중에는 정답을 보내지 않아요.
- 문제 생성 `src/lib/challenge.js`, 뜻이 같은 단어 판별 `src/lib/meaning.js` + `src/data/syn.json`, 문장 속 변화형 `src/lib/inflect.js`.
- 화면 `src/views/challenge.js`(학생), `src/views/challenge-teacher.js`(교사).

## 기능 한눈에 보기

| 학생 | 교사 |
|---|---|
| 스마트 학습(새 단어 → 객관식 → 철자까지 단계별, 간격 반복 복습) | 대시보드: 오늘 학습 인원, 7일 참여율, 평균 정답률, 테스트 평균 |
| 단어 카드(뒤집기·스와이프, 자동 발음) | 일별 학습 학생 수, 단원별 암기율·학습률·테스트 평균 |
| 퀴즈 6종: 뜻 고르기, 단어 고르기, 영영풀이, 듣고 고르기, 예문 빈칸, 철자 쓰기 | 반별 비교표(참여율, XP, 학습/암기 단어, 정답률, 테스트, 연속일) |
| 짝 맞추기 게임(시간 기록) | 관심 필요 학생(3일 이상 미접속, 정답률 낮음), 칭찬할 학생 |
| 영어 어휘 챌린지: 정해진 시간에 한 번 응시, 정답률·시간 순위 | 챌린지 만들기(단어장 여러 권, 유형별 문제 수, 시작·종료 시각), 순위·답안·CSV |
| 단원 테스트 20문항 → 결과가 교사에게 전달 | 학생별 표(정렬·검색) + 개인 상세(학습 달력, 단원 진도, 자주 틀리는 단어, 테스트 기록, 배지) |
| 오늘의 복습, 오답 노트, 즐겨찾기, 랜덤 20 | 단어 분석: 오답률 높은 단어 순위(단원별) |
| 연속 학습일(+보호권), 하루 목표, XP·레벨, 배지 22종, 반/학년 주간 랭킹 | 테스트 결과: 학생 × 단원 점수표, 최근 응시 |
| 학습 달력, 테스트 기록, 발음(미국/영국, 속도) 설정 | 단어장 업로드(엑셀/CSV), CSV 내보내기(구글 시트로 열기) |

## 단어장 형식

지금 쓰시는 엑셀과 같은 머리글이면 교사 화면 → 단어장에서 그대로 올릴 수 있습니다.

`grade | lesson | no. | words | 한글 뜻 | 영영풀이 | 예문 | 예문 해석`

품사는 `n. 수족관`처럼 뜻 앞에 쓰면 자동으로 분리됩니다.

## 다른 학교에서 새로 설치할 때
Supabase 프로젝트를 만들고(무료), Google 로그인(클라이언트 ID)을 켠 뒤 `cloze/supabase_cloze.sql` 을 실행하고 `src/config.js` 의 `supabaseConfig` 를 바꿔요. `admins` 표와 `is_admin()` 함수는 독서 여권 설치 SQL 에 있어요.
학생은 처음 구글 로그인할 때 이름·학년·반·번호를 한 번 입력하고, 다른 학생의 상세 기록은 볼 수 없어요(랭킹에는 이름·XP·연속일만 공개).

## 폴더 구조

```
src/config.js          설정 (Supabase 값, 교사 이메일, 학교 이름)
src/data/              단어장 (g2-park.json = 중2 교과서 356단어 371줄, g3-park.json = 중3 교과서 225단어 237줄. 뜻마다 한 줄. 중1 318단어는 서버 ds_books 의 bmvxux6sr)
src/lib/game.js        간격 반복, XP·레벨, 연속 학습, 배지 규칙
src/lib/quiz.js        문제 생성기 (예문 빈칸 자동 생성 포함)
src/store/local.js     체험 모드 저장소 (+가상 학생 데이터)
src/store/supabase.js  운영 모드 저장소 (구글 로그인 + Supabase, 오프라인 대기열)
src/views/             화면 (로그인, 학생, 학습 진행, 교사)
firestore.rules        예전 Firebase 규칙 (옛 기록 읽기 전용)
build.mjs              빌드 → dist/ (배포용), demo/ (단일 파일 체험판)
sw.js                  오프라인 지원 서비스 워커 (빌드 때 버전 이름이 붙음)
src/lib/mascot.js      마스코트 새싹이 그림 (기분: happy, cheer, sad, sleep)
```
