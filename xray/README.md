# MY Sentence X-ray · 품사·문장성분·절

https://tfellow.github.io/web/xray/ · 교사 화면 `#/teacher` · 설명서 `guide.html`

품사·문장성분·구·절을 모르는 중학생(1~3학년, 고1 준비까지)이 문장 구조를 색 블록으로 보며 익히는 앱입니다.

- 역할: 화면·학습 내용 초안 Codex(ChatGPT), 설계·SQL·정답 검수·사이트 연결 Claude. 설계서와 작업 파일: `★Claude★\문장구조\work` (SPEC.md, prompt_*.txt, check.js)
- 5층 "문장 건물", 36단원: 1층 품사 10 · 2층 문장성분과 문장 형식 11(2-8~2-11 문장 형식 자세히) · 3층 구 4 · 4층 절 6 · 5층 고등 준비 5
- 단원마다 개념 카드 4~5장(문장 블록·겹친 절·표·품사 카드 그림), 연습 6, 퀴즈 풀 12(화면에서는 10문항, 8개 이상 통과)
- 문항 유형: 골라 보기(mc), 꼬리표 붙이기(tag), 괄호 치기(span), 분류하기(sort), 문장 만들기(order), 맞다/틀리다(ox) — 모두 648문항
- 색 약속: 명사·명사구·명사절은 파랑, 형용사 계열 초록, 부사 계열 주황. 성분은 주어 파랑·동사 빨강·목적어 초록·보어 보라·수식어 회색 점선

## 파일
- `index.html`, `style.css`, `app.js` — 로그인(Google → Supabase), 홈(문장 건물), 색 약속 `#/colors`, 레벨 찾기 `#/place`, 단원 `#/u/<id>`, 섞어 풀기 `#/mix`, 오답노트 `#/note`, 교사 화면 `#/teacher`
- `units-1.js` … `units-8.js` — 학습 내용(`window.SX_UNITS`). 단원 순서는 id 숫자 순으로 정렬해 써요
- `supabase_xray.sql` — `sx_progress`(학생 1명 = 1행, data jsonb), `sx_settings`(`allow_external` 기본 false), RLS, grant
- `guide.html` — 학생 설명서

저장: `data = { units:{ "2-3":{best,last,tries,passed,at,prac} }, wrong:{}, log:[{u,s,t}], place:{at,stage,scores}, last }`, 이 기기 사본 키 `sx.p.<이메일>`.

## 문항 검사
`★Claude★\문장구조\work`에서 `node check.js dump` — 개수, 낱말 번호, 꼬리표 이름, 보기 중복·정답 길이를 검사하고 `dump.txt`(검수용 전체 목록)를 만들어요. `check.js`는 `xray/` 폴더의 units 파일을 읽으니, 고친 파일을 작업 폴더에도 같이 두세요.
