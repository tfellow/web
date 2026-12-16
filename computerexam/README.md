# MY Computer Exam (컴활 2급 필기)

2027~2029년 출제기준(Windows 11, Office 2021)으로 컴퓨터활용능력 2급 필기시험을 준비하는 앱이에요.
문제는 모두 새로 쓴 연습 문제예요. 기출문제는 넣지 않아요.

- 화면: `index.html`, `js/app.js`(주소·머리), `js/study.js`(홈·핵심 정리·외우기·오답·기록·안내), `js/quiz.js`(모의고사·문제 풀이), `js/teacher.js`(교사), `js/ui.js`(공통)
- 로그인·저장: `js/api.js` · 표 `ce_settings`, `ce_progress`, `ce_attempts` (`supabase_ce.sql`)
- 자료: `data/units.json`(28개 단원), `data/questions.json`, `data/mocks.json`(10회). 자료를 바꾸면 `js/api.js`의 `DATA_VER`를 1 올려요.
- 설명서: `guide.html`. 화면을 바꾸면 함께 고쳐요.
- 원본과 만드는 도구: `★Claude★/컴퓨터활용능력/work` (`build.py`가 data를 만들고, `excel_check.py`가 수식을 실제 엑셀로 검산해요)
