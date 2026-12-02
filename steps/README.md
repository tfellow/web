# MY Basic Steps (기초 영어 단계 학습)

https://tfellow.github.io/web/steps/ · 교사 화면: `#/teacher` · 설명서: `guide.html`

MY Basic Test(기초 레벨 테스트) 결과로 시작 유닛을 정하고, **5단계 38유닛**을 차례로 공부해요.
유닛 = 한국어 개념 설명 → 연습 5문항 → 퀴즈 10문항(4지선다, 8개 이상 통과 → 다음 유닛). 단계마다 마무리 테스트 10문항. 오답노트.

## 처음 한 번
Supabase → SQL Editor → `supabase_steps.sql` 붙여 넣고 Run. (MY Level Test·MY Basic Test와 같은 프로젝트·로그인·`is_admin`·`roster` 사용)

## 파일
| 파일 | 내용 |
|---|---|
| `content.js` | 5단계 학습 내용(`window.BL_CONTENT`). 레벨 → 시작 유닛(`placement`), 유닛별 설명·연습·퀴즈. 2단계는 낱말 목록(`words`)으로 문항을 자동으로 만들어요. 5단계는 지문(`passages`, 문항의 `p`) |
| `app.js` | 로그인 · 학습 화면 · 진도 저장 · 교사 화면 |
| `supabase_steps.sql` | `bs_progress`(학생 1명 = 1행, `data` jsonb), `bs_settings`, RLS |
| `guide.html` | 학생·교사 설명서 |

## 문항 규칙
- 퀴즈는 언제나 10문항·4지선다. 유닛마다 12문항을 두고 풀 때마다 10개를 골라요.
- `o[0]`이 정답. 화면에서 정답 위치가 1~4번에 고르게 가도록 4문항마다 0·1·2·3을 한 번씩 써요.
- 보기 길이를 비슷하게, 오답은 학생들이 실제로 하는 실수로 만들어요.

## 저장
`bs_progress.data` = `{ level, start, placedAt, units: {"1-1": {best, last, tries, passed, at}}, st: {"1": {...}}, wrong: {key: {item, unit, n, at}}, log: [{u, s, t}] }`
- 저장할 때마다 이 기기(localStorage `bs.p.<이메일>`)에도 두고 0.6초 뒤 서버에 올려요. 서버 저장이 실패하면 다음 저장 때 다시 올려요.
- `log`는 퀴즈(`u` = 유닛 id)·마무리 테스트(`u` = `T1`~`T5`) 응시 기록(최근 400개). Teacher Hub가 이걸로 활동을 보여 줘요.
- 기초 레벨 테스트 결과는 `bt_attempts`에서 학생 자기 최근 행을 읽어요.
