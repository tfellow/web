# MY Word Arcade (교과서 단어 게임)

주소(배포 후): https://tfellow.github.io/web/wordarcade/

## 파일
- `index.html`, `style.css` — 화면
- `core.js` — 로그인, 단어장, 홈, 결과 저장, 오답 노트, 내 기록
- `games.js` — 게임 7개 (match, spell, order, listen, cross, battle, crypto)
- `games2.js` — 게임 9개 (meaning, wordpick, define, write, memory, anagram, ox, connect, wordle). MY Word Rush·MY English Arcade와 합칠 때 추가 (Codex 초안, Claude 수정)
- `rank.js` — 랭킹 화면 (`wa_rank`)
- `supabase_wa_merge.sql` — 새 게임 저장 허용 + 랭킹 함수 (`supabase_wordarcade.sql` 다음에 실행)
- `teacher.js` — 교사 화면 (학생 통계, 취약 어휘, 단어장 올리기, 설정)
- `data/g1.json`, `data/g2.json`, `data/g3.json` — 기본 단어장 (`G1-G3_박_New_Words_영영풀이_정리본.xlsx`에서 변환, 2027-01-02)
- `supabase_wordarcade.sql` — 표·함수 (모두 `wa_` 로 시작)
- `guide.html` — 설명서

## 데이터베이스 (Supabase tfellow-web, 다른 앱과 같은 로그인)
- `wa_plays` 한 판에 1행 · `wa_wordstat` 학생×단어 · `wa_banks` 올린 단어장 · `wa_settings`
- 함수: `wa_submit`, `wa_me`, `wa_roster`, `wa_word_top`, `wa_allowed`, `wa_set`, `wa_ping`
- 관리자는 기존 `is_admin()` 을 써요. 학생 이름·학번은 기존 `roster` 에서 읽기만 해요.

## 단어장 형식 (JSON)
```json
{ "id": "g1", "name": "1학년 교과서 단어", "grade": 1,
  "words": [ { "g": 1, "l": 1, "n": 1, "w": "active", "ko": "adj. 활동적인",
               "def": "adj. doing things that require physical movement and energy",
               "ex": "She is very active and friendly.", "exKo": "그녀는 매우 활동적이며 친절하다." } ] }
```
엑셀은 열 이름 `grade · lesson · no. · words · 한글 뜻 · 영영풀이 · 예문 · 예문 해석` 그대로 올리면 돼요.

뜻이 여러 개인 단어는 **뜻마다 한 줄**로 적어요 (같은 `l`, `n`, `w`). `core.js`의 `WA.link`가 같은 단어의 줄을 묶어서, 두 뜻이 같은 문제의 보기로 함께 나오지 않고 한 판에는 한 번만 나와요. 뜻이 비슷해서 보기로 함께 내면 안 되는 다른 단어 짝은 `core.js`의 `NEAR` 목록에 더해요.
