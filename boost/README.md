# MY Basic Boost · 기초학력 다지기

https://tfellow.github.io/web/boost/ · 교사 화면 `#/teacher` · 설명서 `guide.html`

중학교 1학년 기초학력 학생용 영어 학습 앱입니다. 기초학력 진단·향상도 검사(진단G·H, A01~A03)에서 틀린 문항 번호를 넣으면 다시 볼 주제를 추천해요.

- 역할: 화면·문항 초안 Codex(ChatGPT), 설계·SQL·검토·사이트 연결 Claude.
- 주제 22개와 문항 번호 → 주제 표는 「기초학력 1학년 영어과 늘품이」 목차를 따랐어요. 문항·대화·글은 모두 새로 썼어요(자료의 문제를 옮기지 않음).

## 처음 한 번
Supabase → SQL Editor → `supabase_boost.sql` 붙여 넣고 Run (`bb_progress`, `bb_settings`, RLS, grant).

## 앱 설명 빌드 없이 기존 MYeVerse 사이트의 같은 출처에서 `boost/index.html`을 제공합니다. 상위 `assets/`는 기존 사이트 파일을 사용합니다.

- `index.html`, `style.css` — 앱 진입점과 반응형 화면
- `app.js` — Google 로그인, 진단 추천, 학습, 오답 복습, 진도 저장, 교사 화면
- `grade2.js`, `grade3.js` — 2학년 28주제·3학년 16주제(「기초학력 2·3학년 영어과 늘품이」 목차와 진단 문항 번호). 주제마다 핵심 카드·연습 5·실력 다지기 8·퀴즈 12, 주제 번호는 `2-1`, `3-16`처럼 써요(1학년은 예전처럼 `1`~`22`). Codex 초안(추론 xhigh) → Claude 검토. 초안 작업 폴더: `★Claude★\기초학력\boost-작업\g23` (build.js로 합침)
- `skill.js` — 주제마다 실력 다지기 8문항(고르기·쓰기·짝 맞추기·문장 순서·낱말 순서), 모두 176문항
- `content.js` — 22개 주제, 진단 매핑, 핵심 카드, 연습 110문항, 퀴즈 풀 264문항
- `guide.html` — 학생 설명서

진단은 `#/diag`, 주제는 `#/u/1`~`#/u/22`(1학년)·`#/u/2-1`·`#/u/3-1`(2·3학년), 학년은 학습 지도 위 탭에서 바꾸고 `data.grade`에 저장, 2·3학년 진단은 `data.diag2`·`data.diag3`, 오답노트는 `#/note`, 교사 화면은 `#/teacher`에서 열립니다. 교사 화면은 `is_admin()`이 true인 계정만 열 수 있습니다. 이름은 기존 `roster`에서 이메일로 연결합니다. 이 기기 저장 키는 `bb.p.<이메일>`입니다. 사이트에서 `bb_progress`, `bb_settings`와 접근 정책을 준비한 후 학교 계정으로 로그인해 저장과 교사 조회를 확인합니다.

## 문항 검증

```sh
node -e "const a=require('node:assert/strict'), c=require('./boost/content.js'); a.equal(c.units.length,22); for(const u of c.units){ a.ok(u.points.length>=2 && u.points.length<=4); a.equal(u.practice.length,5); a.equal(u.quiz.length,12); for(const q of [...u.practice,...u.quiz]){ if(q.t==='order') a.ok(q.a.trim().split(/\s+/).length>=3); else { a.equal(q.o.length,4); a.equal(new Set(q.o).size,4); } } } console.log('22 topics · 110 practice · 264 quiz items');"
```
