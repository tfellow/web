# MYeVerse 작업 기록

모든 AI(Claude, ChatGPT·Codex, Antigravity·Gemini)가 함께 쓰는 기록이에요. 규칙은 `AGENTS.md`, 담당은 `TEAM.md`를 보세요.

## 지금 작업 중

작업을 시작할 때 한 줄 적고, 끝나면 지워요. 다른 AI가 같은 폴더를 작업 중이면 끝날 때까지 기다리거나 선생님께 물어봐요.
형식: `- 폴더 · AI · 시작 시각 · 하는 일`

- 2026-12-14 · Claude · teacher (hub.js v39) · (선생님 요청) 지급 대기함: 같은 학생의 두 번째 줄부터도 이름·학번을 흐리게 표시. MY Class를 못 찾은 줄에 까닭 표시(반 없음 / 이름·번호 다름 / 자료 못 불러옴), "MY Class 반을 이렇게 읽었어요" 목록 추가 · (이 커밋)
- 2026-12-14 · Claude · grammartest, teacher(hub.js v38), me · (선생님 요청) θ 대신 **문법 지수**(500+100θ, 10 단위, 100G~900G)와 **CEFR 참고 수준**(층·하중상 → Pre-A1~B2, engine.js gIndex·cefrOf, hub.js gtScore 같은 계산)을 학생 결과·나의 결과·교사 표·상세·CSV(θ도 남김)·Teacher Hub·MY English Journey에 표시, 설명서 고침, engine v2·app v3·css v2 · cf39fd9
- 2026-12-14 · Claude · grammartest · (선생님 요청) 교사 표의 θ 칸 이름을 "실력 점수"로, 표 아래·설명서에 뜻과 층 기준 설명, CSV 머리글 "실력 점수(θ)", app.js v2 · 3fbc35c
- 2026-12-14 · Claude · vocab · 교사 결과 표에 응시 기록 1건 **지우기** 버튼 (확인 창, api.teacher.remove → vt_results delete, 기존 RLS vt_res_delete 관리자만, SQL 변경 없음), app.css v2 · cb01fa4

## 요청 (다른 담당에게 부탁할 일)

담당이 아닌 부분을 바꿔야 할 때 여기에 적어요. 해결되면 줄을 지우고 아래 기록에 남겨요.
형식: `- 날짜 · 누가 → 누구에게 · 폴더/파일 · 부탁 내용`


## 기록 (최신이 위)

- 2026-12-24 · Claude(+Codex 그림 33장, Antigravity 영어·정답 검수) · **story (새 앱 MY Story Choice, 16번)**, myeverse(index, stats v14, count-content, story.jpg), assets/my-apps.js(v34, 모든 페이지: 닫힌 메뉴의 그림자가 왼쪽 끝에 비치던 것도 고침), teacher(hub.js v52: story), me, qr, privacy, TEAM · (선생님 요청) 영어 문장을 골라 결말을 바꾸는 이야기 앱. 첫 이야기 The Fourth Photo: 37장면, 결말 6가지, A2·B1, 인물별 목소리(Kokoro mp3), 교사 화면. sy_ 표 SQL 실행함(supabase_sy.sql). 이야기 고치기: ★Claude★/MY Story Choice/work 에서 build.py → tts.py → build.py
- 2026-12-24 · Claude · teacher (supabase_hub_read_20261224.sql) · (선생님 요청) 지식 여권 교사 화면의 '추천 글' 체크가 저장되도록 r2_books의 featured 칸만 쓰기 권한 추가 (RLS로 관리자만). **SQL 실행 완료** · 이 커밋
- 2026-12-24 · Claude · teacher (supabase_hub_read_20261224.sql) · (선생님 요청) Teacher Hub가 리딩 메트로 기록과 글·전시실 제목을 못 읽던 문제(403) 해결: tm_units·hm_rooms·r2_books는 제목 등 필요한 칸만, tm_attempts는 전체 읽기 권한 추가. RLS와 쓰기 권한은 그대로. **SQL 실행 완료** · 이 커밋
- 2026-12-24 · Claude(+Codex 문제·화면·그림, Antigravity 정답 검수) · **listening (새 앱 MY Listening, 46번)**, myeverse(index, stats v13, count-content), assets/my-apps.js(v33, 모든 페이지), teacher(hub v51), me, qr, privacy · (선생님 요청) 중1~고3 영어 듣기: 유형 정리·패턴 연습·실전 문제(직접 만든 593문항, 608물음)·기출 도전(문제지·정답은 Supabase에만, 저장소에 올리지 않음). 음성은 Kokoro로 미리 만든 mp3, 브라우저 음성은 쓰지 않음. SQL listening/supabase_ln.sql 실행 완료. 문항 원본·만드는 도구는 ★Claude★/MY Listening/work (data/*.json 을 직접 고치지 말고 build.py 로).
- 2026-12-24 [Claude] 작은 불편 고치기 (Rainbow 요청): lunch·vote·manito·rolling·classtoday·writing1·cloze·quizshow·quizbattle 첫 화면에 MY 메뉴(my-apps.js v32, 새 옵션 data-hide-when="선택자" 로 투표용지·편지 쓰기·제한 시간·퀴즈 중에는 숨김). quizshow 확대 허용, 휴대폰 윗줄 넘침 고침(writing1도). textbook·danuhsup·app·reading2·metro·history 와 여권 디자인 6종의 12px 미만 글씨를 12px로(app v72, reading2 v83). metro·speaking·level·history·me·cloze·writing1·quizshow 에 guide.html(공용 모양 assets/guide.css).
- 2026-12-24 · Claude · myeverse (index) · (선생님 요청) 첫 페이지 **오늘의 첫걸음** 세 칸을 MY Daily · 독서 여권 · 레벨 테스트 차례로 바꿈. Word Arcade는 이 띠에서만 빠지고 앱 목록(22번)에는 그대로 · 이 커밋
- 2026-12-23 · Claude · lunch · (선생님 요청) 하루 급식을 스크롤 없이 한 화면에 맞춤: 메뉴 칸이 남은 높이를 나눠 가지고(한 줄/두 줄 자동), 영양 정보·원산지는 펼치는 대신 창으로 열림 · 이 커밋
- 2026-12-23 · Claude · myeverse (numbers.html, app v9, styles v12) · (선생님 요청) 번호표를 버튼으로, 번호표에서 앱을 누르면 바로 열기(최근에 연 앱에도 기록), 교사용에서 누르면 교사용 번호표(`#teacher`) · 이 커밋
- 2026-12-23 · Claude · myeverse (app v8, layout v2, extras v3, styles v11, numbers.html, tools/check-numbers.mjs), assets/my-apps.js (v31, 39개 페이지), teacher (layout v3), AGENTS.md · (선생님 요청) **앱 번호와 새 분류**: 십의 자리가 분류인 고정 번호, 번호 검색(Enter로 열기), 간단히·자세히 보기, 사이드 메뉴도 같은 번호·분류·찾기, 인쇄용 번호표. 번호 전에 저장한 첫 페이지 배치(v1)는 쓰지 않고 DB에는 그대로 둠. SQL 변경 없음 · 이 커밋
- 2026-12-23 · Claude · myeverse (app v7, styles v10) · (선생님 요청) 로그인하면 첫 페이지 계정 단추에 "내 계정" 대신 **이메일 앞부분**(@ 앞) 표시, 긴 것은 … 로 줄임 · 이 커밋
- 2026-12-23 · Claude · myeverse (styles v9), assets/themes (v2) · (선생님 요청) 첫 페이지 "앱 둘러보기" 옆에 **앱 테마** 단추. 첫 페이지 모습은 그대로이고 앱 7개의 테마만 골라요. 새 앱에 테마를 넣으면 myeverse/index.html 의 data-mvt-hub 목록에 앱 이름을 더하세요. 테마 창 스타일은 today 위젯의 .mvt 와 섞이지 않게 .mvt-grid 안으로 한정 · 이 커밋
- 2026-12-23 · Claude · assets/themes (새 공용 파일 mv-theme.css·js), sentence, speaking, steps, brainup, app (v70), reading2/app (v81), wordarcade (design v2·teacher v3) · (선생님 요청) **화면 테마 7가지를 4개 앱에 추가**, 한 앱에서 고르면 같은 기기의 테마 앱 모두에 적용(열쇠 mv_design·myrp_design·mkp_design·wa_design), 기본 테마 저장은 mv_layouts 세 줄에 함께. 배경 그림은 app/designs/*.svg. style.css에서 단추 글씨 색 등은 var(--on-navy, #fff)처럼 써요. SQL 변경 없음 · 이 커밋
- 2026-12-23 · Claude + Codex(그림) · wordarcade (design.js·themes.css·icons/·themes/ 새로, core v4·teacher v2·style v5, guide, supabase_design.sql 실행함), myeverse (카드 그림) · (선생님 요청) **게임 아이콘 16개·카드 그림과 화면 테마 7가지**: 배경 그림은 app/designs/*.svg를 함께 써요(지우거나 이름을 바꾸면 안 됨). 학생 선택은 기기에 저장(wa_design), 기본 테마는 교사 화면 → 설정(mv_layouts `arcade-theme`). app/supabase_design.sql을 다시 실행하면 그 뒤에 wordarcade/supabase_design.sql도 실행해요. 뜻에 남던 품사 표시(/ v.)도 고침 · 이 커밋
- 2026-12-23 · Claude(지휘·서버·점검) + Codex(게임 9종 초안) + Antigravity(문항·문구 점검) · wordarcade (games2.js·rank.js 새 파일, supabase_wa_merge.sql 실행함), wordrush·my-english-arcade (자동 이동), myeverse, assets/my-apps.js v30, qr/apps.js, teacher (hub.js v51), me, privacy · (선생님 요청) **영어 게임 3개를 MY Word Arcade 하나로 합침**: 16종 게임 + 랭킹(게임별 최고 점수, 닉네임만). 옛 두 주소는 새 앱으로 이동하고(`?old=1`을 붙이면 옛 앱), 지난 기록은 지우지 않고 Teacher Hub·학생 페이지에 그대로 보여요. 옛 두 앱은 더 고치지 마세요 · 이 커밋
- 2026-12-23 · Claude · teacher (hub.js v50, index), me · (선생님 요청) **MY Daily 연결**: Teacher Hub에 "매일 공부" 칸(공부한 날·모두 마친 날·별)·앱 바로가기·최근 활동, 학생 페이지 MY English Journey에 카드. 자료는 md_days, 부르기 전에 md_teacher로 끝낸 공부 찾기 · (이 커밋)
- 2026-12-23 · Claude · myeverse (daily 카드·그림), assets/my-apps.js v29, qr/apps.js · (선생님 요청) 첫 페이지 "학습 기록" 칸에 **MY Daily** 카드, 앱 서랍과 QR 앱 목록에도 넣음. Teacher Hub·학생 페이지 연결은 아직 · (이 커밋)
- 2026-12-23 · Claude · daily (supabase_md.sql md_settle 추가, md_home·md_check·md_teacher 고침, 실행함, guide) · (선생님 요청) **끝낸 공부 빠짐없이 완료**: 앱을 새로 열거나 교사 현황을 열 때 최근 14일의 읽기·다지기 기록을 서버가 그날 기록으로 찾아 완료·별 표시 · (이 커밋)
- 2026-12-23 · Claude · daily (app.js·api.js v2, guide, supabase_md.sql에 md_preview 추가, 실행함) · (선생님 요청) 선생님 계정에만 보이는 **수준 고르기**: 레벨 테스트 없이 Pre-A1~C1 학생 화면 보기. 고르면 선생님의 오늘 기록만 새로 시작 · 이 커밋
- 2026-12-23 · Claude + Codex(화면·그림) · daily (새 앱 MY Daily), writing1 (app.js v8), privacy, TEAM · (선생님 요청) **MY Daily 매일 공부**: 레벨에 맞춘 하루 약 17분(깨우기 단어·읽기·연습, 다음 날 복습), 별과 목표 배경 6가지, 교사 화면 #/teacher. SQL supabase_md.sql 실행함. **아직 선생님만 열림(audience off)**: 첫 페이지·앱 서랍·Teacher Hub·me·qr에 등록하지 마세요 (학생 공개 때 Claude가 연결). writing1: `?topic=` 주소로 자유 주제 쓰기 바로 열기, 주제를 채점에 전달, 같은 자유 주제 두 번 제출 가능 · 이 커밋
- 2026-12-23 · Claude · myeverse (guide.html·guide.css·guide.js 새 파일) · (선생님 요청) 학습 안내·수업 활용 페이지. **아직 비공개**: 주소로만 열리고 noindex. 첫 페이지·앱 서랍에 링크를 걸지 마세요 (선생님이 공개를 정하면 Claude가 연결) · 이 커밋
- 2026-12-22 · Claude · quizbattle · (선생님 요청) **세트 합치기·나누기**: 라이브러리 "✂️ 합치기·나누기"와 카드 ⋯ 메뉴 "✂️ 나누기". 하나 고르면 나누기(몇 문항씩 / 몇 세트로), 둘 이상이면 고른 순서대로 합치기(같은 문제 한 번만, 순서 섞기). 원래 세트는 기본으로 남기고, 지우기를 골라도 과제에 쓰는 세트는 남김. 계산 js/regroup.js, 화면 js/ui/regroup.js. 라이브러리 휴대폰 폭 줄바꿈. SQL 변경 없음, teacher.js v13·teacher.css v8
- 2026-12-22 · Claude · quizbattle · (선생님 요청) **문항당 시간을 원하는 초(5~300)로 한 번에 바꾸기**: 라이브러리 "⏱ 문항 시간"(보이는 세트를 골라 모두 저장), 게임 시작 창의 "문항당 시간"(이번 게임만, 실시간 퀴즈), 편집 화면 "모든 문항에 적용". 문항 시간은 정해진 9가지가 아니라 5~300초 아무 정수나 됨 (data.js okTime). SQL 변경 없음, teacher.js v12
- 2026-12-22 · Claude (그림: Codex) · planet (dress.js·app.js·style.css·parts2.json v7, bg/) · (선생님 요청) 한복·정장 신발 여 8(꽃신·당혜·고무신·털 꽃신·정장 구두·리본 플랫·스트랩·옥스퍼드), 남 8(태사혜·목화·고무신·짚신·윙팁·버클·첼시·태슬), 사진 찍기 그림 배경 12가지 추가(모두 17가지, 고를 때만 불러옴) · (이 커밋)
- 2026-12-22 · Claude · quizbattle · (선생님 문의: 오늘 한 게임이 보고서에 없음) 까닭: 보고서는 "게임 마치기"를 눌러야만 저장됐고, 시상식에서 창을 닫거나 새 게임을 열면 남지 않았음. **시상식이 열릴 때(게임 모드는 시간이 끝날 때) 보고서를 바로 저장**하게 고침 (host.js keep → host.saveReport, 교사 권한으로 qb_reports upsert, SQL 변경 없음). 게임 마치기를 누르면 같은 보고서를 갱신해서 중복 없음. 주의: "보기 순서 섞기"의 섞인 순서는 서버에 저장되지 않아 qb_answers 만으로 그대로 채점하면 틀림. teacher.js v11
- 2026-12-22 · Claude · quizbattle · (선생님 요청) **순위 이름 선택**: 순위표·시상식·전체 순위·MVP·게임 모드 칠판에 학번 5자리·실명·닉네임을 골라 함께 표시 (기본 닉네임, 하나 이상 필수, 이 기기에 기억). 고르는 곳은 게임 설정, 대기실·순위표·시상식 아래, 게임 모드의 "이름 표시" 단추. 대기실 명단과 학생 기기로 보내는 순위는 그대로 닉네임만 (host.js top). shared.js whoBox·whoPick·onWho, SQL 변경 없음, teacher.js v10
- 2026-12-22 · Claude (그림: Codex) · planet (dress.js·app.js·parts2.json v6) · (선생님 요청) 안경을 안경만 따로 그려 새로 만듦(얼굴·머리카락 조각 없음, 테 색이 뚜렷함), 3종 추가(캣아이·반테·하트 선글라스), 캐릭터마다 눈 위치에 맞춤(EYE), 모자에 묻은 머리카락 조각 지움 · (이 커밋)
- 2026-12-22 · Claude (그림: Codex) · planet (dress.js·parts2.json v5, guide) · (선생님 요청) 한 벌 옷에 한복 세트 여 6벌(당의·색동·꽃자수·털배자·생활한복·궁중 원삼), 남 6벌(도포·곤룡포·쾌자·철릭·마고자·생활한복), 양말·신발에 묻은 살색 줄 지움, 만드는 법 MY Planet/2.0 작업/add_hanbok.py·fix_socks.py·fix_shoes.py · (이 커밋)
- 2026-12-22 · Claude (그림: Codex, 교복 사진은 보내지 않고 말로만 설명) · planet (dress.js·app.js·parts2.json v5, guide) · (선생님 요청) 한 벌 옷에 우리 학교 동복·하복(여·남, 색 고정 f:1, 교표 없음), 여자 드레스 8벌, 교복 입히기·정장 입히기 단추 삭제, 만드는 법 MY Planet/2.0 작업/add_dress.py · (이 커밋)
- 2026-12-22 · Claude (그림: Codex) · planet (dress.js·parts2.json v4, guide) · (선생님 요청) 남자 한 벌 옷에 정장 세트 8벌, 넥타이·나비넥타이 새로 그림(3배 크기 z:3), 만드는 법 MY Planet/2.0 작업/add_suits.py · (이 커밋)
- 2026-12-22 · Claude · planet (dress.js·app.js·parts2.json v4, guide) · (선생님 요청) 겉옷(정장 재킷·카디건) 밖으로 나오던 윗옷·기본 티 가리기, 패딩·교복 재킷 같은 재킷류와 겉옷은 하나만 입기(저장된 꾸미기도 정리), 잠근 재킷류·한복에는 넥타이 안 매기, 넥타이 그림 구멍·정장 앞섶 살색 조각 고침(MY Planet/2.0 작업/fix_tie_suit.py) · (이 커밋)
- 2026-12-22 · Claude · danuhsup (app.js·app.css·sw.js, source/src main.js·config.js·styles.css) · (선생님 요청) 상단 머리글을 다른 MY 앱과 같게: 새싹이 대신 MYeVerse 로고 + 영어 이름 "MY Word Forest" + 부제 "단어숲"(교사·체험 표시는 부제 옆). 좁은 휴대폰(360px)에서 넘치지 않게 크기 조절 · (이 커밋)
- 2026-12-22 · Claude · planet · 양말·신발 분리(맨발 몸, 양말 5/3종 + 신발 새로 그림), 💇 머리 색 11가지, 🐾 애완동물 8마리, 📸 사진 찍기(배경 5종, PNG 저장·공유, 서버 저장 없음), parts2.json v3, 설명서·개인정보처리방침 고침 · (이 커밋)
- 2026-12-22 · Claude · planet (MY Planet 2.0: dress.js·app.js·teacher.js v2, style.css v2, parts2.json, parts.json 삭제), teacher (hub.js v49 캐릭터 이름), myeverse (planet 카드 그림·설명) · (선생님 요청) 1.0 동물 캐릭터를 2.0 수채화 7등신 캐릭터로 바꿈: 여자 8·남자 8(젊은 선생님 포함) 얼굴, 옷 69가지(여자 32·남자 37: 정장 재킷·조끼·카디건 겉옷 칸, 넥타이·나비넥타이 칸 색 따로, 체크 셔츠 긴팔·반팔, 슬리퍼), 14색, 🏫 교복·👔 정장 입히기. 저장 모양 그대로(chr "g0"~"b7"), SQL 바꾸지 않음. 1.0 저장은 처음 모습으로. 그림 원본·스크립트: ★Claude★/MY Planet/2.0 작업 · (이 커밋)
- 2026-12-22 · Claude · cinquain · 시 글 상자 없애고 그림마다 어울리는 글자색+테두리 빛(글자색 "그림 색" 기본), 학생이 고르는 글 상자 진하기 5단계(없음~진하게), PNG 저장도 같게 · (이 커밋)
- 2026-12-22 · Claude · planet (새 앱 MY Planet v1), assets/my-apps.js v28, qr/apps.js, myeverse 카드(학습 기록), teacher (hub.js, index), me, privacy, TEAM · (선생님 요청) 학교 계정 로그인 + 12간지 동물·똬리 뱀·사람 2명(15명) 옷 입히기(아이템 48가지, 12색) + 1초 뒤 자동 저장(pl_avatars), 교사 #/teacher 학생 캐릭터 보기·다른 계정 허용(꺼짐), 설명서. supabase_planet.sql Claude가 실행, 되돌리는 확인 통과. 별·상점은 다음 단계 · (이 커밋)
- 2026-12-22 · Claude · cinquain (style.css v3, output.js v3) · (선생님 요청) 시 글 상자가 그림을 덜 가리게: 반투명(약 66%)+살짝 흐림, 글자에 밝은 테두리 빛, 상자 크기를 글에 맞춤, 둥근 모서리. PNG 저장도 같은 모양
- 2026-12-22 · Claude · cinquain v2 · (선생님 요청) 학생이 저장만 하고 내지 않으면 선생님이 못 보던 문제: "저장만 하기"·"아직 내지 않았어요" 안내와 내러 가기 버튼, 교사 화면에 쓰는 중 학생 표시(내용은 안 보임), 모든 전시회 화면에 ⚙ 설정 버튼. SQL 함수 갱신
- 2026-12-22 · Codex(화면·그림·낱말 상자) + Claude(서버·검토·등록) · cinquain(새 앱), 첫 화면 카드 2장, 앱 서랍 v27, qr/apps.js, teacher(hub.js), me, privacy, TEAM · (선생님 요청) **MY Cinquain 다섯 줄 영시 전시관**: 낱말 시(1-2-3-4-1)·음절 시(2-4-6-8-2) 쓰기, 그림 16·액자 6·글씨 8, 교사 확인 뒤 전시, 전자칠판·인쇄·학급 시집. 표 cq_*(SQL 실행 완료, 함수 cq_call만 공개), 학생에게는 닉네임만, 도장은 글쓴이만 봄. 실제 로그인·태블릿·종이 인쇄 확인 남음
- 2026-12-21 · Claude · teacher/supabase_nickname.sql(고침)·supabase_nickname_fix.sql(새 파일), assets/myeverse-brand.js, app v71, reading2/app v82, brainup v15, grammar app.js v5, cloze(common.js v5), quiz v22, 각 설명서 · (선생님 요청) **닉네임에 실명·학번 금지**: 서버 `nick_bad`가 자기 이름과 이어진 숫자 5개 이상을 막아요(교사가 바꿀 때도 같아요). 이미 쓰던 학생은 임시 닉네임으로 바꾸고(전 이름은 `nick_todo.old_nick`) 공용 스크립트가 새로 정하는 창을 띄워요. Quiz Queens(Antigravity 담당)는 로그인·닉네임 저장 부분만 고쳤어요: 처음 닉네임 "퀸_1-1_3번" 대신 공용 닉네임을 써요.
- 2026-12-21 · Claude · 순위가 있는 앱 전체 · **이름 규칙**: 학생들끼리는 닉네임만, 교사는 닉네임·이름·학번을 봐요. 새 순위·알림을 만들 때는 서버 함수에서 `public.who_label(이메일)`을 쓰고, 이름이나 이메일을 학생 기기로 보내지 않아요 (SQL `teacher/supabase_names_rule.sql`, 실행함). 단어숲·Cloze 순위표는 표를 직접 읽지 않고 `ds_rank`·`cz_rank`로 받아요. Quiz Battle은 닉네임만 방송해요.
- 2026-12-21 · Claude · teacher/supabase_rank_nickname.sql(새 파일, 실행 완료), escape(auth.js v4, guide, SQL), wordquest/supabase_wq.sql · (선생님 요청) Lesson Escape·Word Quest·Word Rush 순위표의 가린 실명을 공용 닉네임으로. 관리자에게는 "실명 (닉네임)" · 이 커밋
- 2026-12-21 · Claude · teacher/supabase_nickname.sql·supabase_nickname_merge.sql(새 파일, 실행 완료), app v69, reading2/app v80, grammar(app.js v4), brainup(app.js v13), cloze(js v4), my-english-arcade(app.js), 각 설명서 · (선생님 요청) 닉네임을 하나로 통일: 기준은 profiles.nickname, 문법·Brain Up·Cloze는 트리거로 서로 맞춤, English Arcade는 profiles.nickname을 읽고 set_nickname으로 바꿈. 바꾸기 전 이름은 nick_backup_20261221(관리자 SQL로만 볼 수 있음) · 이 커밋
- 2026-12-21 · Claude · app v68, reading2/app v79 (style.css 끝, 버전 번호) · (선생님 요청) "오늘의 추천" 책을 7가지 디자인 모두 책장 책과 같은 크기로(--pick-w), 안내 글은 책 옆에. 클레이 칸 여백, 벤토의 빈 명예의 전당 칸도 고침. 이 칸은 반이 없는 계정에만 나오니 점검할 때 꼭 볼 것 · 이 커밋
- 2026-12-21 · Claude · korvocab · (선생님 요청) 560 수렴하다 문항 고침: 예문을 "의견이 점차 수렴되었다"로, 보기 귀착되었다→모아졌다, 풀이에 두 낱말 뜻 추가. 정답·보기 순서 그대로, BANK_VER 2 · 이번 커밋
- 2026-12-21 · Claude · wordrush/supabase_wr.sql · (선생님 요청) 단어 세트 표(wr_custom_sets)에 만든 사람 이메일이 저장되지 않게 트리거 추가, SQL 실행 완료 · 이 커밋
- 2026-12-21 · Claude · classtoday · 디자인 테마 6가지(딸기우유 토끼·별빛 고양이·곰돌이 빵집·몽실 구름 양·바다 해달·리본 다이어리) 추가. 학생은 꾸미기에서 자기 기기 화면만, 교사는 반 설정에서 반·칠판 테마를 골라요. 그림·화면은 ChatGPT(Codex), 검토·안전장치·서버(look 필드, Edge Function 재배포)는 Claude. · 이 커밋
- 2026-12-21 · Claude · reading2/app v78(새 design.js, designs/ 미리 보기 그림, guide.html 화면 디자인 장), app/supabase_design.sql, teacher/supabase_layouts.sql · (선생님 요청) MY Knowledge Passport에도 독서 여권과 같은 화면 디자인 6가지를 테마로 추가. CSS는 app/designs/ 를 함께 써서, 그 파일을 고치면 두 앱의 버전을 모두 올려야 함. 학생 선택은 앱마다 따로 저장, 교사 기본값은 mv_layouts "knowledge-theme"(SQL 실행 완료) · 이 커밋
- 2026-12-21 · Claude · classtoday(js/engine·teacher·guide) · (선생님 요청) 생일을 "무지개 0101"처럼 이름과 월일 네 자리로 한꺼번에 붙여넣기. 미리보기에서 명단에 없는 이름·같은 이름·잘못된 날짜를 알려 줌. 생일은 서버에만 저장하고 저장소에는 없음 · 서버 변경 없음 · 이 커밋
- 2026-12-21 · Claude · wordrush(supabase-client.js v4, app.js v5, supabase_wr.sql) · (선생님 요청) 로그인한 학생도 읽는 표에 교사의 이메일이 남던 것 고침: 외부 계정 허용 설정(wr_settings)과 커스텀 단어장(wr_custom_sets) 모두 화면에서 이메일을 보내지 않음. wr_settings는 서버 트리거로도 비움(SQL 실행 완료). wr_custom_sets의 서버 규칙과 예전 값은 아직 그대로 · 담당 Antigravity는 고치기 전에 pull · 이 커밋
- 2026-12-21 · Claude · classtoday(js/guide·morning) · (선생님 요청) 학생 설명서의 아침 항목을 한 문장씩으로 줄이고, 설명서와 아침 체크인 안내에서 상담 내용을 뺌(상담 메모 기능과 개인정보 안내는 그대로) · 이 커밋
- 2026-12-21 · Claude · classtoday(app.css, js/checkin·guide) · (선생님 요청) 학생 아침 카드에 등교 완료를 누를 수 있는 때를 한 줄로 안내(6시 전·종례 뒤·쉬는 날). 사용 안내의 선생님용은 선생님 계정에만 표시, 학생과 로그인하지 않은 사람은 학생용만 · 서버 변경 없음 · 이 커밋
- 2026-12-21 · Claude · teacher(layout.js v2, supabase_layouts.sql) · (선생님 요청) 누구나 읽는 배치 표(mv_layouts)에 저장한 교사의 이메일이 남던 것 고침: 화면에서 보내지 않고, 서버 트리거가 updated_by를 비움. 이미 있던 값도 지움(SQL 실행 완료, 배치 내용은 그대로) · 이 커밋
- 2026-12-21 · Codex(디자인 CSS·그림, gpt-6.3-astra) + Claude(고르기·저장·검사·수정) · app v67(새 design.js, designs/, supabase_design.sql, guide.html 화면 디자인 장), teacher/supabase_layouts.sql · (선생님 요청) 화면 디자인 6가지(글라스·벤토 미니멀·팝 스티커·말랑 클레이·여행 다이어리·미드나이트)를 테마로 추가. 겉모습 CSS만 바꾸고 기본은 지금 디자인 그대로. 학생은 🎨 디자인(기기에 저장), 교사는 설정 → 기본 화면 디자인(mv_layouts "passport-theme", SQL 실행 완료). 새 화면 요소를 만들면 7가지 디자인에서 모두 확인 · 이 커밋
- 2026-12-20 · Claude · app·basic·boost·brainup·grammar·history·level·me·metro·quiz·reading2/app·sentence·speaking·steps·teacher·wordarcade(index.html), puzzle(build.js·dist 새로), AGENTS·TEAM · (선생님 요청) 느린 인터넷에서 앱 화면이 늦게 뜨던 것 개선: 스크립트에 defer, 글꼴이 화면을 막지 않게, 퍼즐 파일 묶기. 앱 내용·로그인 코드는 그대로 · 이 커밋
- 2026-12-20 · Claude · rolling(teacher.js, app.js v4) · 선생님 화면 제목 아래에 "false" 글자가 보이던 것 고침 · 이 커밋
- 2026-12-20 · Claude · rolling(app.js v3, editor.js, art.js) · (선생님 요청) 한 사람이 받는 편지가 모두 같은 편지지이던 것 고침: 처음 편지지를 쓰는 사람과 받는 사람 번호로 정해 골고루 다르게, 편지지 오른쪽 위 장식은 보는 사람의 테마가 아니라 편지지를 따름. 사용 안내 갱신 · 이 커밋
- 2026-12-20 · Claude · rolling(app.js·style.css v2) · (선생님 요청) 마감 시간이 지나면 학생 화면이 "확인 중"으로만 보이던 것 고침: 지난 시간은 저장을 막고, 1시간 안이면 묻고, 남은 시간과 마감 비우기 표시, 닫힌 까닭을 선생님·학생 화면에 안내. 사용 안내 갱신 · 이 커밋
- 2026-12-20 · Codex(화면·그림, gpt-6.3-astra) + Claude(지시서·서버·검사·수정) · rolling(새 앱), myeverse·teacher·privacy·qr·서랍(my-apps.js v26)·TEAM 등록 · (선생님 요청) 학년말 롤링페이퍼 MY Rolling Paper. 테마·편지지 24가지, 스티커 68가지, 손그림, 편지 열기 장면, 벽·책·하나씩·두루마리 보기, 인쇄·그림·오프라인 책, 전자칠판 공개식. 선생님이 확인한 글만 공개 뒤에 보이고 90일 뒤 삭제. 서버는 함수 rp_call 하나(supabase_rp.sql 실행함) · 이 커밋
- 2026-12-20 · Claude · classtoday(app.css, js/index·teacher·guide), privacy · (선생님 요청) 제출물 "했어요" 버튼: 글을 올릴 때 학생이 직접 체크를 켠 제출물에만(기본 꺼짐). 학생이 누른 것과 선생님이 받은 것을 따로 저장하고, 다른 학생만 보기·아직인 번호 복사. 학생은 자기 것만 바꾸고 취소할 수 있음. 칠판·다른 학생 응답에는 넣지 않음(서버 시험 추가). 새 표 없음, Edge Function 재배포 필요 · 이 커밋
- 2026-12-20 · Claude(서버·검사) + ChatGPT(화면·그림) · classtoday(checkin.js·morning.js·mood 그림 새 파일, supabase_ct_checkin.sql), privacy · (선생님 요청) 아침 체크인: 학생 화면 맨 위 등교 완료(버튼 방식, 서버 시각)와 마음 날씨 그림 5개(선택, 한 번 누르면 저장). 선생님 아침 탭: 오늘, 학생 기록(흐름 그래프·평균·날씨별 날 수·달력·상담 메모·인쇄·CSV), 반 흐름(이름 없이 주별·요일별 평균). 등교 시각 고치기(고침 표시). 기록이 3번보다 적으면 평균을 보이지 않음. 처음에는 꺼져 있고 담임이 안내 확인 뒤 켬. 새 표 ct_checkins·ct_memos(마음·메모는 암호화), 학년도가 끝나면 자동 삭제, 명단에서 뺀 학생 기록도 삭제. 학생에게는 숫자와 평균을 보내지 않고, 칠판·다른 학생 응답에는 아무것도 넣지 않음(서버 시험 14개 추가). Teacher Hub·MY English Journey에는 일부러 넣지 않음 · 이 커밋
- 2026-12-19 · Claude · classtoday · (선생님 요청) 학생 화면의 오늘의 영어 한 줄과 오늘의 10문제를 카드 두 개로 나눔 · 이 커밋
- 2026-12-19 · Claude · myeverse·lunch·classtoday·서랍(my-apps.js v25)·qr·teacher·privacy · (선생님 요청) 첫 페이지에 오늘의 급식 카드(학생용·교사용), MY Class Today 학생 화면·전자칠판의 급식을 누르면 그날 급식 페이지(lunch/?date=YYYY-MM-DD) · 이 커밋
- 2026-12-19 · Claude · classtoday · (선생님 요청) 학생 화면 오늘의 영어 한 줄 아래에 MY Brain Up 오늘의 10문제 도전하기 버튼(brainup/#/daily). 사용 안내 갱신 · 이 커밋
- 2026-12-19 · Claude · classtoday · (선생님 요청) 전날·다음 날 버튼: 학생 화면, 전자칠판(위쪽 날짜 옆 화살표, 10분 뒤 오늘로), 선생님 오늘 한눈에·인쇄. 사용 안내 갱신 · 이 커밋
- 2026-12-19 · Codex(화면·그림, gpt-6.3-astra) + Claude(지시서·서버·검수·수정) · classtoday(새 앱), myeverse·teacher·privacy·qr·서랍(my-apps.js v24)·TEAM 등록 · (선생님 요청) 학급 알림판 MY Class Today(우리 반 오늘). 교사가 한 번 올리면 학생 화면과 전자칠판에 함께 보임. 시간표·학교 일정·급식은 나이스 오픈 API, 행사는 Google 캘린더 비공개 iCal(암호화 보관), 날씨·미세먼지는 Open-Meteo. 서버는 Edge Function `classtoday`(표 ct_*, 브라우저 역할은 직접 못 읽음). 원본 서버 코드와 시험은 `★Claude★/MY Class Today/server` · 이 커밋
- 2026-12-19 · Claude · vote(app.js v4, art.js v2, style.css v3) · (선생님 요청) 학생 화면에서 선거별 목록 칸을 빼고 한 칸만 남김, 투표를 마치면 빨간 "투표완료" 도장 표시
- 2026-12-19 · Claude · vote(app.js v3) · (선생님 요청) 학생 화면에서 지난 투표 결과와 축하 카드 버튼을 뺌. 결과는 선생님 화면과 개표 방송에서만 보임
- 2026-12-19 · Claude · vote(app.js·api.js 새로 씀, live.js 삭제), myeverse·teacher·privacy 문구, TEAM · (선생님 요청) MY Class Vote를 간단하게 바꿈: 투표할 학생 이메일과 후보만 입력, 학생은 학교 Google 로그인만 하면 바로 투표용지, 한 이메일에 한 표(서버가 확인), 교사는 누가 투표했는지 이메일로 확인(누구를 뽑았는지는 저장 안 함). 선거 코드·비밀번호·투표소·소견 발표 시간 없앰. Edge Function `classvote`에 mode 'class' 추가(옛 'vote' 방식은 없앰, ballot/online은 그대로). MY Ballot Box는 바꾸지 않음
- 2026-12-19 · Claude · myeverse · (선생님 요청) 첫 화면을 앱으로 설치하면 MYeVerse 아이콘이 나오게 manifest.webmanifest와 아이콘 4개(로고 A로 만듦) 추가. scope는 "./"로 좁게 둠: "/web/"으로 넓히면 급식·독서 여권 같은 앱을 따로 설치할 때 겹칠 수 있음 · 이 커밋
- 2026-12-19 · Codex(화면) + Claude(학교 선택·아이콘·검수) · lunch(새 앱), TEAM 등록 · (선생님 요청) 나이스 급식을 보여 주는 로그인 없는 앱. 학교 이름은 선생님 확인을 받고 그대로 둠. 나이스 인증키는 파일에 넣지 않음(⚙️ 설정 → 브라우저에만 저장). 첫 화면·서랍·QR 목록에는 아직 넣지 않음 · 이 커밋
- 2026-12-19 · Codex(화면·그림, gpt-6.3-astra) + Claude(지시서·서버·검수·수정) · vote·ballot(새 앱 2개), myeverse·teacher·privacy·qr·서랍(my-apps.js v23)·TEAM 등록 · (선생님 요청) 학급 회장·부회장 선거 앱. MY Class Vote(vote/, 학교 계정·코드 카드·투표소) + MY Ballot Box(ballot/ 기기 한 대는 서버 없이 브라우저에만, ballot/online/ 각자 기기는 코드 카드). 기호 추첨, 소견 발표 타이머, 正 자 개표 방송, 결선·추첨, 당선증·기록지. 서버는 Edge Function `classvote`(Codex 엔진을 그대로 서버에서 돌림, 표 el_store·el_config, 선거 자료는 AES 암호문, 비밀 투표: 투표한 사람 명단과 표는 따로·섞어 저장). 개설 코드는 MY Manito와 같음, 관리자 계정은 없이 개설. 원본 서버 코드는 `★Claude★/MY Class Vote/server`(build.mjs로 만든 index.ts를 대시보드에 올림), 화면 작업 폴더 `★ChatGPT★/영어 학습 게임/classvote`. 학생 기록 앱이 아니라 Hub 기록·me에는 넣지 않음 · 이 커밋
- 2026-12-18 · Codex(gpt-6.3-astra high) + Claude(지시서·검수·수정) · qr(새 앱), myeverse·teacher·privacy·TEAM 등록 · (선생님 요청) 로그인 없는 QR코드 만들기 앱 MY QR: 7가지 종류, 모양 10가지, 크게 보기, 엑셀 붙여넣기, A4 인쇄판, 보물찾기(view.html# 주소에 글을 담고 정답으로 잠금), QR 읽기(jsQR CDN). 저장은 localStorage my_qr_v1만(CSP connect-src none). 앱 목록은 qr/apps.js에 따로 있으니 앱이 늘면 함께 고쳐요 · 이 커밋
- 2026-12-17 · Claude · assets/my-apps.js · (선생님 요청) 앱 서랍에 MY Manito 추가, 서랍을 쓰는 35개 페이지 ?v=22 · 이 커밋
- 2026-12-17 · Claude · myeverse · (선생님 요청) 학생용 목록에 MY Manito 카드 추가: 상식·함께하는 퀴즈 영역에 새 칸 "학급 행사"(classevent) · 이 커밋
- 2026-12-17 · Codex(화면·그림, gpt-6.3-astra) + Claude(지시서·서버·검수·수정) · manito(새 앱), myeverse·teacher·privacy·TEAM 등록 · (선생님 요청) 학급 마니또 행사 앱 MY Manito: 방 코드+개인 코드(QR)+비밀번호 4자리, 학교 계정 입장은 방마다 선택, 한 고리 뽑기, 미션·쪽지·답장·힌트·신고, 전자칠판 공개식, 감사·추억 카드. 표 mn_*는 모두 잠그고 함수 7개로만 드나들어요(supabase_mn.sql). 행사 끝난 뒤 30일에 자동 삭제. 학생 기록 앱이 아니라서 Hub 기록·me·서랍에는 넣지 않음 · 이 커밋
- 2026-12-17 · Codex(gpt-6.3-astra high) + Claude(지시서·검수·수정) · seats(새 앱), myeverse·teacher·privacy·TEAM 등록 · (선생님 요청) MY Class 자리 화면을 떼어 낸 독립 앱 MY Seats: 로그인 없음, 명단 붙여넣기(학번·두 벌 표·나이스 형식), 반 여러 개, 으쓱·머쓱 없음, 저장은 localStorage my_seats_v1만(CSP connect-src none), 파일로 옮기기. seats-engine.js는 class123과 같은 파일이니 고치면 양쪽을 맞춰요. class123은 그대로 · 이 커밋
- 2026-12-17 · Codex(화면·계산, gpt-6.3-astra xhigh) + Claude(설계·검수·수정) · class123(v2.4.0), myeverse·teacher 카드 설명, privacy.html · (선생님 요청) MY Class에 🪑 자리 탭: 분단·모둠·ㄷ자 배치, 남는 학생 처리, 짝궁·짝궁 금지·앞자리·지난 짝 조건(선생님만 보는 창), 자리·분단·모둠을 눌러 으쓱/머쓱, 공개 화면, 저장한 배치, 인쇄 3가지 꾸밈. 새 파일 seats-engine.js·seats.js·seats.css. 저장은 cls.seating(JSON 문자열). 실제 로그인·다른 기기 동기화 확인은 선생님 대기 · 이 커밋
- 2026-12-16 · Claude · quizbattle(student.js v5·teacher.js v8) · (선생님 요청) 새 문제 유형 힌트 퀴즈(hint, js/game/hint.js): 힌트 3~5개가 제한 시간에 맞춰 하나씩 열리고 1000~200점. 편집기·엑셀(힌트1~5 열)·보고서·과제(힌트 더 보기)·설명서 포함. 게임 모드에서는 쉬운 힌트 3개를 붙인 객관식으로 바꿔 보내서 SQL 변경 없음. Who Am I 세트 8개(95문항)는 DB에만 있음 · 이 커밋
- 2026-12-16 · Claude · puzzle · (선생님 요청) 5단계 힌트 추리에 Who Am I 문항 95개 추가(75→170), 연 단서 수에 따라 10·7·4점, 힌트는 오답 지우기로 변경, "레벨 2이" 조사 수정, 설명서 갱신, quiz.js v3·app.js v8 · 이 커밋
형식: `- 날짜 · AI · 폴더 · 한 일 · 커밋`

- 2026-12-16 · Claude · myeverse · (선생님 요청) MY Quiz Battle 카드 2장 설명을 지금 있는 게임(로켓 레이스·보물 캐기·탑 쌓기)에 맞게 고침 · 이 커밋
- 2026-12-16 · Claude · computerexam(v3) · (선생님 요청) 제목 줄의 장식 `fx`와 `A1`을 빼고, 왼쪽 칸은 단원 번호(20단원)·문제 번호(21/40)가 있을 때만 표시 · 이 커밋
- 2026-12-16 · ChatGPT(Codex) 그림·화면 + Claude 검수 · computerexam(v2), myeverse/assets/computer-exam.jpg · (선생님 요청) 컴활 앱 그래픽 개선: 초록 셀 로봇 장면 그림 9장, 단원 아이콘 28장(img/, WebP 774KB), 홈·실력표·외우기(3D 카드)·모의고사 목록·결과(합격 기준선)·어두운 화면. 채점·저장·데이터는 그대로. js 모듈 import에 `?v=2`를 붙였으니 js를 고치면 모두 함께 올려요 · 이 커밋
- 2026-12-16 · Antigravity(화면·학습 글·해설) + Codex(해설) + Claude(기출 자료·검수·로그인·DB·교사 화면) · historyexam (새 앱), myeverse(역사 칸 카드·history-exam.jpg·stats), assets/my-apps.js(v21, 모든 페이지), teacher(hub.js v45: hexam), me, privacy.html, TEAM.md · (선생님 요청) **MY History Exam · 한국사능력검정 대비**: 시험 안내, 24개 단원 핵심 정리, 왕·문화유산·비교 외우기, 자주 나온 주제, 제57~81회 기출 39회분 1,950문항(실전·연습)과 해설, 오답 노트. 기출 글·그림은 저작권 때문에 저장소에 넣지 않고 Supabase(비공개 kh_*, kh-exam)에만 둠. 기출 문제 검수 수정은 작업 폴더에서 하고 교사 계정으로 다시 올려요 · 이번 커밋
- 2026-12-16 · Claude(+Codex 문항 초안, Gemini 교차 풀이) · computerexam(신규), myeverse, teacher, me, assets, privacy · (선생님 요청) **MY Computer Exam · 컴활 2급 필기**: 2027~2029 출제기준, 28개 단원(정리·암기 카드·O/X·단축키), 새로 쓴 736문항(모의고사 10회×40 + 단원 336, 기출 없음), 오답 노트, 교사 화면. 표 `ce_*`(SQL 실행함), 로그인은 학교 계정만. 첫 화면 "자격증" 묶음, 서랍, Hub id `cexam`, 나의 페이지 등록. 실제 학생 로그인 저장은 아직 확인 전 · 이 커밋
- 2026-12-16 · Claude(+Codex 유의어 묶음) · danuhsup · (선생님 요청) 🏆 영어 어휘 챌린지: 단어장별 경시대회. 교사 [챌린지] 탭에서 단어장·단원(여러 권), 유형 8종 문제 수, 시작·종료 시각을 정하면 문제 자동 생성(뜻이 같은 보기 제외, 문장 빈칸은 변화형까지 일치). 학생은 한 번 응시, 정답률→걸린 시간(0.1초) 순위, 종료 후 공개. 시간·채점은 서버(ds_challenges, ds_ch_entries, ds_ch_* 함수, supabase_ds_challenge.sql 실행함). 기존 퀴즈 보기도 같은 뜻 제외. 설명서 갱신 · 이번 커밋
- 2026-12-15 · Codex + Claude · korvocab (새 앱), myeverse(국어·문학 칸 카드·korean-vocab-test.jpg), assets/my-apps.js(v19, 모든 페이지), teacher(hub.js v43: kvtest), me, privacy.html, TEAM.md · (선생님 요청) MY Korean Vocab Test · 말숲: Codex가 만든 한국어 어휘 레벨 테스트(200문항, 20레벨)에 Claude가 로그인·서버 저장·이어 풀기·재응시 간격(기본 2주)·교사 화면(결과 / 통계 / 어휘·문항 / 설정) 추가, 문항 7개의 보기·예문 손봄, supabase_kv.sql 실행 완료. 앞으로 원본은 이 폴더(★ChatGPT★ 쪽 말숲은 옛 사본). 실제 학생 계정 로그인 확인은 아직 · 이번 커밋
- 2026-12-15 · Claude(+Codex) · quizbattle, teacher/hub.js · 학생 자율 게임 모드 3종(🚀 로켓 레이스·💎 보물 캐기·🏰 탑 쌓기 팀전): 교사는 세트·게임·시간만 정하고 학생은 각자 무작위 문제를 풂(틀린 문제는 3문제 뒤 다시). 화면·게임은 Codex, 서버 채점(qb_arcade_* RPC, qb_play_log, supabase_qb_arcade.sql 실행함)·api·Hub 정답률은 Claude. 실시간 모드는 클래식·팀 대결만 남김 · (이 커밋)
- 2026-12-15 · Claude · quizbattle · (선생님 요청) 방향키·프리젠터로 건너뛰기도 (문제가 나온 뒤 2초부터) · 이번 커밋
- 2026-12-15 · Claude · quizbattle · (선생님 요청) "옛 MY Kahoot 퀴즈 가져오기" 버튼·js/import-old.js 뺌 (가져오기 끝남) · 이번 커밋
- 2026-12-15 · Claude · myeverse, teacher(hub.js v41), me, privacy.html · (선생님 요청) 옛 MY Kahoot 숨김 → MY Quiz Battle로 교체: 첫 화면 카드 2장·Hub 바로가기 뺌, Hub 기록 열은 "옛 Kahoot"으로 남김, 학생 페이지는 옛 기록 있는 학생만 카드(링크 없음). /kahoot/ 폴더·Firebase 데이터는 그대로 · 이번 커밋
- 2026-12-15 · Claude · quizbattle · (선생님 요청) 객관식 보기 번호(1~4) 없앰 — 칠판 문제·정답 공개·학생 화면 (순서 맞추기 자리 번호는 둠) · 이번 커밋
- 2026-12-15 · Claude · quizbattle · (선생님 요청) 방향키·프리젠터로 게임 시작·게임 마치기도 (시상식은 5초 뒤부터) · 이번 커밋
- 2026-12-15 · Claude · quizbattle · (선생님 요청) 방향키·프리젠터(→↓ PageDown Space Enter)로 다음, 팀 상의 시간 없앰, 전체 순위 팝업 큰 글씨 3열, 순서 맞추기 조작 다시 만듦(끌기·▲▼·두 번 누르기, 같은 문제 두 번 와도 다시 안 그림), 학생마다 보기 순서 다르게(설정 mixEach 기본 켬) · 이번 커밋
- 2026-12-15 · Claude · quizbattle (새 앱, Codex 화면·게임 + Claude 로그인·실시간·DB qb_), myeverse(카드 2장·quiz-battle.jpg), assets/my-apps.js(v18, 모든 페이지), teacher(hub.js v40: qbattle 기록·Kahoot 보상 규칙에 합산), me, privacy.html, TEAM.md · (선생님 요청) MY Quiz Battle 실시간 퀴즈 대결 앱 추가 — 옛 /kahoot/는 그대로 둠, qb_ SQL 실행함 · dfc6d1f + 이번 커밋
- 2026-12-14 · Claude · grammartest (새 앱), grammar2, myeverse, assets/my-apps.js(v17, 모든 페이지), teacher(hub.js v37), me, privacy.html, TEAM.md · (선생님 요청) MY Grammar Test 문법 레벨 테스트를 따로 된 앱으로: Grammar 2.0 #test의 30문항 적응형 검사(문항 537개는 grammar2/data를 함께 씀)에 로그인·서버 저장(gt_attempts/gt_settings, supabase_gt.sql)·재응시 간격·이어 풀기·교사 화면 #/teacher(결과·반별·약한 주제·재응시 허용·설정·CSV)·설명서. Grammar 2.0의 레벨 테스트 메뉴는 새 앱으로 연결(unit.js v2, test.js·test_bank.js는 grammar2에서 안 불러옴). 첫 페이지에 '레벨 테스트' 칸(MY Level Test·Vocab Test·Grammar Test·Basic Test) 새로 만들고 기존 칸 이름은 '학습 기록', 저장 배치 mv_layouts('front')도 같게 고침, 자료 수 grammar-test(stats.js v9) · 0c83a9c
- 2026-12-14 · Codex + Claude · vocab (새 앱) (+myeverse, assets/my-apps.js v16, teacher hub.js v36, me, privacy) · (선생님 요청) MY Vocab Test 어휘 레벨 테스트: Codex(gpt-6.3-astra, high)가 화면·적응형 엔진·문항 600개(빈도 1K~10K × 30단어, 뜻·빈칸) 제작, Claude가 문항 전체 검토(교육과정 표시 1개 수정)·로그인/저장(js/api.js)·vt_ SQL 실행(vt_settings/progress/results, vt_me, vt_can_start, 재응시 간격 서버 확인)·Teacher Hub(vtest)·학생 페이지·첫 페이지 카드(data-added 2026-12-14)·서랍·개인정보·자료 수 연결 · (이 커밋)
- 2026-12-13 · Claude · my-english-arcade, wordrush · (선생님 요청) 11-21 22:47부터 커밋 안 된 채 남아 있던 수정 확인 후 올림: English Arcade 리스닝 랩 문제마다 단어 소리 자동 재생(한 번만, 듣기 버튼으로 다시 듣기)·입력 칸 커서, WordRush Word Puzzle 자판 ⌫ 왼쪽·확인 오른쪽, 빈칸 입력 줄 확인 버튼 오른쪽 끝. 로컬에서 동작 확인(데스크톱·375px), style.css·word-puzzle.js v=4 · (이 커밋)
- 2026-12-13 · Claude · danuhsup · (선생님 요청) 학생 학습 화면에 중2(박)만 보이고 다른 학년 단어장을 못 고르던 문제 수정: 11-21 Supabase로 옮길 때 ds_books data 안의 id가 빠져 단어장 5권·_settings가 하나로 겹쳤음. SQL로 data에 id 채움(실행함, 지운 것 없음) + listBooks가 행 id를 쓰도록(store/supabase.js) → app.js·sw.js 다시 빌드 · (이 커밋)
- 2026-12-13 · Codex + Claude · myeverse · (선생님 요청) 첫 페이지 디자인 개선: Codex(gpt-6.3-astra, high)가 사본에서 작업 — 우주 히어로(별자리·언덕·천문대 SVG, 위성 칩 궤도 움직임, 로고 모양 그대로), 오늘의 첫걸음·MY Today·새 앱 정리, 탐색 칸 정돈(태블릿 이상 상단 고정), 분야별 색·아이콘 머리글, 카드 정돈, 동작 줄이기 시 GIF 정지(extras.js). 카드 41개·data-*·스크립트 계약 그대로(대조 0건), styles.css v=8, extras.js v=2. Claude 검토(375/820/1440, 콘솔 오류 없음) · fb22b1f
- 2026-12-13 · Claude · wordquest · 단어숲 Word Master 4권(BASIC 800·실력 1,200·고난도 900·고난도 P 2,115) 추가 → 5,689단어, 레벨 재계산(빈도+Codex 난이도), 예문 빈칸 정답 검사, 단어장 이름 표시·겹치는 단어 한 번만 · 02cfea0
- 2026-12-13 · Claude · wordquest (+myeverse, assets/my-apps.js v15, teacher, me, privacy) · MY Word Quest 공개: Codex(gpt-6.3-astra) 제작 게임에 로그인·저장(js/api.js), wq_ SQL 실행 완료(wq_settings/books/progress/sessions, wq_me/wq_rank/wq_can/wq_admin_emails), Teacher Hub(wquest)·학생 페이지·첫 페이지 카드·서랍·개인정보 연결 · (이 커밋)
- 2026-12-10 · Claude · level·basic · 재응시 허용 명단(lt/bt_settings 'unlock')은 관리자만 읽음(alter policy, 실행함). 학생은 lt_my_unlock()/bt_my_unlock()으로 자기 시각만 받음 (43433b2) · (이 커밋)
- 2026-12-10 · Claude · teacher(공통 SQL) · 외부 계정 보안 점검: 모든 표 RLS 켜짐, Google 로그인만 켜짐, Firebase 규칙 적용 확인. mg_roster_lookup 바깥 실행 권한 뺌(실행함). lt/bt_settings unlock 읽기 제한은 확인 대기 (teacher/supabase_security_20261210.sql) · (이 커밋)
- 2026-12-10 · Claude · teacher(공통 SQL) · Word Rush 순위표 이름: 학생에게는 '1-1 이*안'(학번 없이 가림), 관리자는 실명. wr_mask_name() + wr_get_leaderboard 재정의, Supabase 실행 완료 · (이 커밋)
- 2026-12-10 · Claude · teacher(공통 SQL) · MY Word Rush 순위표(wr_get_leaderboard)도 관리자 제외, Supabase 실행 완료. 앞 줄의 'wr_get_leaderboard는 DB에 없음'은 잘못된 확인이었음(함수 있음) · (이 커밋)
- 2026-12-10 · Claude · teacher(공통 SQL) · 순위표에서 관리자 계정 제외: is_admin_email() + leaderboard·r2_leaderboard·(r2_)book/my_hall_of_fame·bu_board·pz_class_league·esc_rank 조건 추가, Supabase에서 실행 완료 (teacher/supabase_rank_no_admin.sql). MY Grammar는 원래 제외. 주의: wr_get_leaderboard는 DB에 없음 · (이 커밋)
- 2026-12-10 · Claude · escape · 본문·대화 방 쉬움도 영어(A1) 10문항씩(320문항, Codex escape-quiz 스킬), 모든 영어 질문에 우리말 번역 + ‘가 우리말로 보기(−3점)’ 버튼, 교사 화면 우리말 보기 횟수, 점수 칸 한 줄 · (이 커밋)
- 2026-12-10 · Claude · escape · 본문·대화 방 보통·어려움을 퀴즈 스킬 규칙의 영어 4지선다 10문항씩으로 교체(16단원 640문항, 은행 업로드), 마지막 문 암호를 다음 단원 단어로, 방 카드 자물쇠 아이콘, 점수·등수(난이도별 점수, 오답 감점, 너무 빠른 답 0점, 3연속 오답 20초 쉬기, 시작 전 경고, esc_rank RPC), 교사 화면 점수·정답률·빠른 답·등수 · (이 커밋)
- 2026-12-10 · Claude + Codex · escape · (선생님 요청) 대화 방 문제도 난이도별 언어로: 쉬움 우리말, 보통 A2 영어, 어려움 B1 영어(16단원 192문항 질문을 영어로, 보기는 원래 영어). esc_banks 16개 다시 올림, guide 안내 · (이 커밋)
- 2026-12-10 · Claude + Codex · escape · (선생님 요청) 본문 방 문제를 난이도별 언어로: 쉬움 우리말, 보통 A2 영어, 어려움 B1 영어(16단원 384문항, Codex 초안 + Claude 검토, 답한 뒤 우리말 문제 표시). esc_banks 16개 다시 올림, guide 안내 · (이 커밋)
- 2026-12-10 · Claude · escape · (선생님 요청) Lesson Lab 문제의 제시어(괄호 속 단어·밑줄 친 말·표 내용) 278문항을 늘 보여 주고, 우리말·표·그림 지시문 문제 167문항은 우리말을 먼저 보여 줌. app.js v=3, app.css v=2, guide · (이 커밋)
- 2026-12-10 · Claude · escape · (선생님 요청) 마지막 문 암호의 우리말 뜻을 처음부터 보여 주지 않고 💡 뜻 보기 → 첫 글자 보기 힌트로만(모든 난이도, 쉬움은 무료 힌트 3번 안). 문장 없이 보기만 있는 고르기 문제(우리말 뜻 → 영어 단어 109문항)는 우리말 뜻을 문제로 보여 줌, 뜻도 없는 철자 고르기 6문항은 "철자가 바른 단어를 골라 봅시다." 안내. app.js v=2, guide · (이 커밋)
- 2026-12-10 · Claude + Codex · escape (새 앱) · (선생님 요청) MY Lesson Escape 교과서 방탈출: 중1·중2 YBM 16개 단원 × 방 6개(본문·대화 이해 문제 + MY Lesson Lab 어휘·듣기·문법·독해) × 쉬움·보통·어려움, 글자 카드 → 마지막 문 암호. 화면·이해 문제 864개 초안 Codex, 문제 검토 Codex + Claude, 로그인(auth.js)·esc_ SQL·#/teacher·등록 Claude. 등록: 첫 화면 카드(lesson-escape.jpg)·my-apps.js(모든 페이지 ?v=14)·teacher/index.html·hub.js v=34(esc_progress)·me/index.html·privacy.html·TEAM.md. 본문·문제는 저장소에 없고 Supabase esc_banks 에만 · (이 커밋)
- 2026-12-10 · Claude · textbook · 1-6과 본문을 선생님이 고친 대로 맞춤(선생님 요청, 담당 ChatGPT): 사진 속 글 4문장(Yumin’s World, Is she sleeping?, Wake up!, Look at her hair!) 삭제, 조언을 Student 1~6 장으로 나누고 speaker 추가, 문장 34~43 → 30~39로 번호 당김(ids·irregulars 함께 이관, 교사 편집 저장분은 1-6과에 없음 확인), 삭제 문장에 기댄 문법 카드 1장 삭제·1장 설명 수정, catalog count 43→39 · 이 커밋
- 2026-12-10 · Claude · puzzle · ⚔️ 반 대항 배틀(battle.js·battle.css): 같은 학년 반끼리 이번 주(월~일 KST) 점수 경쟁, 반 점수 = 합계 ÷ 명단 인원, 1인 하루 200점 상한, 우리 반 순위·따라잡기 문제 수·지난주 우승. 서버 함수 pz_class_league(p_week) 만들어 실행함(반별 합계만, security definer) · 이 커밋
- 2026-12-10 · Claude · puzzle · 🚪 탈출 미션 모드(escape.js·escape.css): 방 6곳 × 쉬움·보통·어려움, 자물쇠 5개(연구소마다 퍼즐 1개) → 영어 글자 카드 → 영어 암호 낱말로 탈출. 기록 pz_plays mode 'escape'(제약 조건 SQL 실행함), 방 기록은 진행 데이터 escape. 교사 화면 🚪 탈출 칸, Hub에 (탈출 미션) 표시(hub v=33) · 이 커밋
- 2026-12-10 · Claude + Codex · puzzle (3단계) · 👀 눈 연구소 새로 열기: 짝 찾기·같은 그림 찾기·다른 그림 찾기·숨은 그림 찾기·빠르게 훑기·그림자 찾기·기억력 7종(모두 44종). 그림 32종은 eye-art.js에서 SVG로 직접 그려요(그림 파일 없음). Teacher Hub 퍼즐 이름 7개(hub v=32). 새 SQL 없음 · 이 커밋
- 2026-12-10 · Claude + Codex + Antigravity · puzzle (2단계) · 영어 상식 연구소(상식 퀴즈·O/X·짝짓기·5단계 힌트 추리·단답형·진짜일까 가짜일까·순서대로)와 재치 연구소(수수께끼·관용어·속담·말장난) 새로 열고, 영어 낱말 연구소에 6종(다른 단어 찾기·분류하기·단어 조각·끝말잇기·짝 단어·숨은 단어) 더해 모두 37종. 문항 1,579개(Antigravity 초안 → Codex 사실 확인 → Claude 검수, data/quiz.js·wit.js·wordbank.js는 Quiz Books/work/bank/build_bank.py가 만들어요). Teacher Hub 퍼즐 이름 17개 추가(hub v=31), 첫 페이지 카드에 문항 수. 새 SQL 없음 · 이 커밋
- 2026-12-10 · Claude · teacher(layout.js 새 파일, hub.css v=4, supabase_layouts.sql, README), myeverse(layout.js 새 파일, app.js v=6 분야 버튼을 그때그때 찾게) · (선생님 요청) Teacher Hub 앱 바로가기 **✏️ 배치 편집**: 카테고리 만들기·이름 고치기·순서·지우기, 카드 끌어서 옮기기(마우스·터치), Teacher Hub와 첫 페이지를 따로 편집. 저장은 Supabase `mv_layouts`(hub/front, 읽기는 누구나·쓰기는 is_admin, SQL 실행함). 첫 페이지는 저장된 배치가 있을 때만 카드 자리·칸 이름·설명·분야 버튼을 바꾸고 카드 HTML은 그대로라, 새 앱 카드는 지금처럼 `myeverse/index.html`에 넣으면 돼요 · 이 커밋

- 2026-12-09 · Claude · puzzle · (선생님 요청) 크로스워드·철자 바꾸기의 우리말 뜻은 첫 힌트에서만 보이게, 힌트 하나마다 −3점(맞히면 10점, 최소 4점)·별은 점수로(45/35/25), 답을 낸 뒤 Enter로 다음 문제, 교사 화면은 문제가 있는 연구소만 열로, guide.html · 이 커밋
- 2026-12-09 · Claude + Codex + Antigravity · puzzle (새 앱), myeverse(카드·그림 puzzle-lab.jpg, stats.js v=7, count-content), assets/my-apps.js(v=13, 모든 페이지), teacher(hub.js v=30), me, privacy.html, TEAM.md · (선생님 요청) MY Puzzle Lab 두뇌 퍼즐 연구소: 퍼즐 책 31권을 Antigravity가 분석해 유형만 참고(문제·그림은 옮기지 않음), Codex(xhigh)가 퍼즐 엔진 20종(수리 5·논리 3·도형 7·영어 낱말 5, 답이 하나인지 검사하는 생성기), Antigravity가 A1~B2 단어장 1,499개, Claude가 화면·로그인·DB(pz_plays·pz_progress·pz_settings)·교사 화면 #/teacher·검수(조사, 숫자 범위, 폰 화면). 레벨 5단계, 4/5 맞히면 다음 레벨, 오늘의 퍼즐 5, 힌트, 설명서 guide.html · 이 커밋

- 2026-12-09 · Claude + Codex · pattern · 문제 더 풀기 고등 완성(전 학년 끝): 고등 틀 42개 예문 10개·단계마다 문제 5개, 고등 의사소통 C4-01~15 대화 4개 더·문제 5개. Codex 초안 → Claude 검수(practice_fixes.json 121곳), PW_VER 5 · 이 커밋

- 2026-12-09 · Claude + Codex · pattern · 문제 더 풀기 중3 완성: 중3 틀 48개 모두 예문 10개·단계마다 문제 5개, 의사소통 C3-08~14 추가(중3 의사소통 전부). Codex 초안 → Claude 검수(practice_fixes.json 105곳), PW_VER 4 · 이 커밋

- 2026-12-09 · Claude + Codex · pattern · 문제 더 풀기 중2 추가: 중2 틀 53개 예문 10개·단계마다 문제 5개, 중3 일부(P3-01~08, 의사소통 C3-01~07·C3-15~25)도 검수 끝난 것부터. Codex 초안 → Claude 검수(practice_fixes.json 93곳), PW_VER 3 · 이 커밋

- 2026-12-09 · Claude + Codex · pattern · (선생님 요청) ① 문제 더 풀기: 틀마다 예문 10개(예문 더 보기), 의사소통 대화 4개 더(대화 더 보기), 단계마다 문제 5개(기본 1+추가 4, 다른 문제 더 풀기, 한 문제만 맞혀도 단계 완료). 중1 틀 65개·의사소통 중1·중2 먼저, 나머지 학년은 검수 끝나는 대로 추가. Codex 초안 → Claude 검수(practice_fixes.json, codex/reviewed.txt에 적힌 묶음만 배포). ② 단계별 연습 #/drill: 단계 하나·범위(학년/의사소통/YBM 과/끝낸 틀/시작한 틀)·10/20문제, 틀린 문제 다시 풀기, 최근 연습 기록(kv drill.h). 기록 sx.ID 비트·로그 n/d 추가, 교사 화면에 추가·연습 문제 열, guide.html, ?v=2 · 이 커밋

- 2026-12-09 · Claude + Codex + Gemini · pattern (새 앱), myeverse(카드·그림 pattern-writing.jpg, stats.js v=6, count-content), assets/my-apps.js(v=12, 모든 페이지), teacher(hub.js v=29), me, privacy.html, TEAM.md · (선생님 요청) MY Pattern Writing 패턴 작문: 학년별 문장 틀 208·의사소통 표현 100·YBM 중1·2 과별 연결, 틀마다 예문 4개·흔한 오류·Grammar 2.0 단원 링크, ① 배열 ② 빈칸 ③ 한→영 ④ 조건 영작 4단계(1,232문항), 한→영·조건 영작은 AI 첨삭(writing1-grade Edge Function 재사용). 자료는 Codex 초안 → Gemini·Claude 검수, `★Claude★/패턴 작문/app_build/pw_data.py`가 data/ 생성. 기록 pw_progress·설정 pw_settings(SQL 실행됨), 교사 화면 #/teacher(학생별 단계·쓴 영작·AI 첨삭, 어려워한 틀, CSV, AI 첨삭 켜기/끄기), 설명서 guide.html · 이 커밋

- 2026-12-08 · Claude · myeverse · (선생님 요청) 태블릿·컴퓨터·전자칠판에서도 앱 카드를 가로형으로(641px 이상 2열, 1025px 이상 3열, 그림 76~84px), styles.css v=7 · 이 커밋

- 2026-12-08 · ChatGPT(초안)+Claude(점검) · myeverse · (선생님 요청) 최근에 연 앱 줄, NEW 배지(data-added, 21일)·새로 나온 앱 줄, 휴대폰 가로형 카드·분야 버튼 고정·맨 위로 버튼(extras.js), 카드 설명 37개 다시 씀 · 6d5f6bd

- 2026-12-08 · Claude + Codex + Antigravity · lessonlab · (선생님 요청) 새 앱 MY Lesson Lab(교과서 단원 워크북): YBM 중1·2 지도서 워크시트 405장 → 399세트·약 5,000문항(단어·듣기·문법·읽기, 보충/기본/심화). Antigravity·Codex가 hwpx 글자를 JSON으로 변환, Codex가 화면 초안, Claude가 검수(원본 정답 대조, 정답표 오타 수정)·로그인·DB(ll_lessons/ll_progress/ll_settings)·교사 화면(#/teacher, 단원 데이터 올리기). 문제 자료는 출판사 자료라 저장소에 넣지 않음. 첫 화면 카드, my-apps.js(v=11), Teacher Hub(lessonlab), me/, privacy.html · 이 커밋

- 2026-12-08 · Claude + Codex · mbti · (선생님 요청) 결과 자세히 보기: more.js + data-more-ko.js·data-more-en.js(영어는 글마다 {en,ko}) — 한눈에 보기(장점 4·조심할 점 3, 더 보기로 설명), 나의 학습 유형(방법·함정·환경), 더 발전하려면 4, 영어 공부 팁, 모둠 역할·다른 성향 친구, 스트레스와 회복, 닮았다고 자주 이야기되는 인물 5(실존 3·이야기 속 2, 추정임을 밝힘), 어울릴 수 있는 직업 6. Codex 4묶음 초안 → Claude 검수(어린이에게 안 맞는 인물 교체, 실존 인물 영어 과거형), 16유형 창에도 적용, guide.html, app.js v=3·style.css v=4 · 이 커밋

- 2026-12-08 · Claude · mbti · (선생님 요청) 교사 화면 학년·반·번호를 로그인 학교 이메일 9자리 우선으로 (명단은 이메일로 모를 때와 반 인원 분모에만), teacher.js v=3 · 이 커밋

- 2026-12-08 · Claude · mbti · (선생님 요청) 교사 화면에 학년·반별 통계: 학년·반 고르기(독서 여권 roster 명단, 없으면 학교 이메일 9자리), 반별 표(검사한 학생/명단 인원, E·I/S·N/T·F/J·P 비율, 많은 유형, 학년 전체·전체 줄, 통계 CSV), 반을 고르면 유형 분포와 선호 막대, 결과 목록에 학년·반·번호 칸과 번호순 정렬, CSV에 학년·반·번호, teacher.js v=2 · 이 커밋

- 2026-12-08 · Claude · mbti · (선생님 요청) 사용 안내(guide.html)에서 "기록" 단락 뺌 · 이 커밋

- 2026-12-08 · Claude · mbti, myeverse(카드·그림 type-finder.jpg), assets/my-apps.js(v=10, 모든 페이지), teacher(hub.js v=27), me, privacy.html, TEAM.md · (선생님 요청) MY Type Finder 결과 저장 + 첫 페이지 공개: 표 mtf_results(끝낼 때마다 1행, 서버가 유형·고른 수 확인, 학생은 자기 것만·관리자는 전체, `mbti/supabase_mbti.sql` 실행 필요), 교사 화면 #/teacher(유형 분포·검색·최근 결과만·CSV·지우기), 사용 안내 guide.html, Teacher Hub 성격유형 칸, MY English Journey 카드, 개인정보처리방침 항목 · 이 커밋

- 2026-12-08 · Claude + Codex · mbti (새 앱), TEAM.md · (선생님 요청) MY Type Finder 나의 성격유형 탐험: 4가지 선호(E/I·S/N·T/F·J/P) 44문항 + 16유형 결과(강점·조심할 점·공부 팁·친구·활동·성장 한마디), 한국어판과 쉬운 영어(A2)판, 영어판은 🇰🇷 한국어 번역 버튼(질문·결과 전체). 문항·설명은 모두 새로 씀(선생님이 준 PDF는 시판 검사라 쓰지 않음). 로그인 필수(학교 계정·관리자), 첫 페이지·앱 서랍·Hub에는 넣지 않음, 결과는 서버에 저장하지 않음(SQL 없음) · 이 커밋

- 2026-12-08 · Claude · grammar2 · (선생님 요청) SEN-1-6·SEN-2-1에 부정의문문 vs 부가의문문 구별 팁, SEN-1-6 대답 팁 문구 고침, STR-2-3·STR-4-2에 원형부정사 용어 소개, MG2_VER=2 · 이 커밋

- 2026-12-07 · Claude (+ Codex 초안, Gemini 검토) · grammar2 (새 앱), assets/my-apps.js(v=9, 모든 페이지), myeverse(카드·stats·count-content), teacher(hub.js v=26), me, privacy.html, TEAM.md · (선생님 요청) MY Grammar 2.0 중고등 문법의 집: 20개 주제 × 4층(중1~고등) 135단원(설명·자주 틀리는 것·시험 포인트·암기법·직접 해 보기·1분 정리·3단계 문제 2,970문항) + 문법 레벨 테스트(#test, 적응형 30문항, 문항 537개). 단원 내용은 data/u/단원.json으로 나눠 열 때 내려받음. 표 g2_progress·g2_settings(SQL은 선생님이 실행), 교사 화면 #teacher. 기존 grammar/ 는 그대로 · 이 커밋

- 2026-12-06 · Claude · xray · (선생님 요청) 관사 설명 보강: 1-1·1-9 카드에 "8품사로는 a·an·the가 형용사" 설명과 팁, 1-9 퀴즈 OX 1문항 교체, units-1·2.js?v=2 · 이 커밋

- 2026-12-06 · Claude + Codex · xray (새 앱), assets/my-apps.js(v=8, 모든 페이지), myeverse, teacher(hub.js v=25), me, privacy.html, TEAM.md · (선생님 요청) MY Sentence X-ray 품사·문장성분·절: 5층 36단원(품사 10, 문장성분·문장 형식 11, 구 4, 절 6, 고등 준비 5), 단원마다 개념 카드·연습 6·퀴즈 12(꼬리표 붙이기·괄호 치기·분류하기 등 648문항). Codex 초안 9개(추론 xhigh) → Claude 정답 검수·연결, 표 sx_progress·sx_settings(SQL은 선생님이 실행) · 이 커밋

- 2026-12-06 · Claude + Codex · boost, teacher(hub.js v=24), me, myeverse · (선생님 요청) 2·3학년 늘품이 추가: grade2.js(28주제)·grade3.js(16주제), 주제마다 핵심 카드·연습 5·실력 다지기 8·퀴즈 12(모두 새로 씀), 학습 지도 학년 탭(data.grade), 학년별 진단(diag2·diag3)·추천, 교사 화면 학년 탭, Hub 활동 제목 "기초학력 2학년 5번", 학생 페이지 통과 수 표시. Codex 5개 동시(추론 xhigh) 초안 → Claude 1,100여 문항 검토·수정. 1학년 기록·주제 번호는 그대로 · 이 커밋
- 2026-12-06 · Claude + Codex · boost · (선생님 요청: 단원마다 실력 다지기 문제 유형) skill.js 새로 추가: 22주제 × 8문항(고르기 106·영어로 쓰기 39·짝 맞추기 19·문장 순서 7·낱말 순서 5), 주제 화면에 ③ 실력 다지기 탭, 오답노트·학생 기록(data.skill)·교사 화면 칸, Codex 초안(high) → Claude 검토·수정, guide.html · 이 커밋
- 2026-12-06 · Claude + Codex · boost · (선생님 요청: 핵심 콕콕 설명이 적음) points.js 새로 추가: 22주제 핵심 카드 78장(설명 2~4문장·공식·예문 3~4개 🔊·낱말 카드·팁), Codex 초안 → Claude 검토·수정, app.js v=2·style.css v=2 · 이 커밋
- 2026-12-06 · Claude + Codex · boost (새 앱), assets/my-apps.js(v=7, 모든 페이지), myeverse, teacher(hub.js v=23), me, privacy.html, TEAM.md · (선생님 요청) MY Basic Boost 기초학력 다지기: 「기초학력 1학년 영어 늘품이」 22개 주제, 진단G·H·A01~A03 틀린 문항 번호 → 추천 주제, 주제 = 핵심 콕콕 → 연습 5 → 퀴즈 10(12개 중, 8개 통과·별), 낱말 순서 맞추기·듣기 문항, 오답노트, 교사 화면 #/teacher. 설계·SQL·검토·사이트 연결 Claude, 화면·문항 초안 Codex(문항은 모두 새로 씀, Claude가 애매한 보기·순서 글 손봄). Teacher Hub boost 칸, MY English Journey 카드. `boost/supabase_boost.sql` 실행 필요 · 이 커밋
- 2026-12-06 · Claude · myeverse · 첫 페이지 영어 학습에 "읽기 교재" 묶음 추가: MY Reading Passport A1·A2·B1 전자책(FlipHTML5) 카드 3개, 표지는 선생님이 주신 GIF를 잘라 assets/book-a1·a2·b1.gif로 · (이 커밋)
- 2026-12-05 · Claude · brainup, grammar(DB만) · 학생 오류 제보 2건: Brain Up 직유법 #755 보기④를 의인법으로 바꿔 정답 하나로 + 해설 보완, 화폐 #108 정답에 ₩ 추가, bu_norm이 ₩·￦를 '원'으로 비교, 객관식 복수정답('1|3') 채점·50:50·정답 표시·업로드("1,3") 지원(supabase_fix_20261205.sql, DB 반영·확인 완료). Grammar M1-01-2는 04_fix_movie_question.sql이 미반영이라 DB에 적용("…good last night?") · (이 커밋)
- 2026-12-05 · Claude · myeverse, assets/myeverse · 선생님이 e를 Playfair Display 이탤릭으로 다시 고르심: 히어로·logo.svg 두 곳의 e를 글꼴 윤곽 패스로 교체, AGENTS.md·AI 규칙 사본·★ChatGPT★ 사본/메모 갱신 · (이 커밋)

- 2026-12-05 · Claude · myeverse, assets/myeverse · 선생님 확정 로고 적용: 히어로 행성에 Verse 문구, 고리 앞쪽 테두리 제거, 라임 위성 e를 Quicksand 모양 패스로(logo.svg 두 곳 포함), styles.css?v=5, AGENTS.md 로고 규칙. ★ChatGPT★ 사본 교체 + Claude_전달사항_20261205_로고.md · (이 커밋)

- 2026-12-05 · Claude · myeverse · 선생님 요청으로 히어로 행성("MYe / VERSE" 글자)을 로고 A와 같은 SVG(행성 + MY 모노그램 + 고리 + 라임 e 위성)로 교체, 라벨 위치 조정, styles.css?v=4 · (이 커밋)

- 2026-12-05 · Claude · 여러 폴더 · 선생님 지시로 "문영/MOONYOUNG" 표기 삭제: Kahoot 예시 문제(MY = MYeVerse), Quiz Queens 미리보기 이메일·인증서 번호(MYeVerse-QQ), 각 앱 README·노트·변환 스크립트. AGENTS.md에 새 규칙(학교 이름 금지, MYeVerse 표기, Title Case 제목, 그림 잘림 확인) 추가 → ★ChatGPT★·★Antigravity★ 사본도 맞춤. Quiz Queens 학교 상식 문항과 wordrush/css 주석(Antigravity 작업 중)은 그대로 · 이 커밋
- 2026-12-05 · Claude · today/data · MY Today 3~11월 내용 올림 → 1년 치 완성(Antigravity 작성 → Codex 겹침 정리 → Antigravity·Codex 사실 확인 → Codex 수정, check.js 오류 0) · 이 커밋
- 2026-12-05 · Claude · today/data · MY Today 1월·2월 내용 올림(Antigravity 작성·검색 확인 → Claude 검토 → Codex 수정·중복 정리, check.js 오류 0), 12월 질문 2개 손봄 · ed77858
- 2026-12-05 · Claude · today (새 앱), myeverse, assets/my-apps.js, teacher, me, privacy.html, 앱 index.html들(my-apps.js v=6) · (선생님 요청) MY Today 오늘의 영어: 날짜별 명언·속담·이날의 역사·오늘 태어난 사람·기념일·24절기·단어·관용어·질문·재미있는 사실·수수께끼(쉬운 영어, 한국어는 버튼), 어제/오늘/내일·날짜 고르기, 오늘의 퀴즈 3문항(로그인, 한국 시간 오늘만 기록, td_quiz), 학교 일정(td_events, 교사 #/teacher), 첫 페이지 오늘 카드(today/widget.js)·앱 카드, Teacher Hub today 칸·보상 규칙(hub.js v=22), MY English Journey 카드, 설명서. 내용: Gemini 초안 → check.js → Antigravity 사실 확인 → Codex 수정, 화면 초안 Codex. 12월분만 올림. `today/supabase_today.sql` 실행됨 · 이 커밋
- 2026-12-03 · Claude · sentence, teacher, me, myeverse, privacy.html · (선생님 요청) MY Sentence Gym에 학교 계정 로그인·서버 기록(sg_plays, sg_progress 오답 노트 동기화)·선생님 문장 세트 서버 저장/공개(sg_sets)·교사 화면 #/teacher(반·기간별 현황, 학생별 기록, 게임별, 많이 틀린 문장, CSV, 학교 밖 계정 설정) 추가. Teacher Hub sgym 칸(hub.js v=21)·교사 링크, MY English Journey 카드, 개인정보처리방침, 첫 페이지 카드 문구, 설명서 갱신. `sentence/supabase_sentence.sql` 실행됨 · 이 커밋
- 2026-12-02 · Claude · teacher · (선생님 요청) 보상 지급 대기함 "MY Class에서 못 찾음" 수정: MY Class 반 이름 "2026-1-3"처럼 앞에 연도가 붙은 형태를 읽게 함 (hub.js v=20) · 35f70b0
- 2026-12-02 · Claude · steps · (선생님 요청) 설명서 guide.html에서 선생님 안내 칸 뺌 · f4759d1
- 2026-12-02 · Claude · steps (새 앱), basic, assets/my-apps.js, myeverse, teacher, me, privacy.html · (선생님 요청) MY Basic Steps 기초 영어 단계 학습 추가: 5단계 38유닛(알파벳·파닉스, 기초 어휘, 문장 기초, 문법 확장, 짧은 글 읽기·쓰기), 유닛 = 개념 → 연습 5 → 퀴즈 10(8개 통과), 단계 마무리 테스트, 오답노트, 기초 레벨 테스트(bt_attempts) 결과로 시작 유닛 자동 배정, 교사 화면(#/teacher), 설명서. 기초 테스트 결과 화면에 학습 앱 버튼(basic app.js v=2). Teacher Hub(hub.js v=19)·MY English Journey에 기초 테스트·기초 학습 칸 추가, 앱 서랍 v=5, 자료 수(basic-steps) 집계 추가. `steps/supabase_steps.sql` 실행 필요 · PR
- 2026-12-02 · Claude · basic (새 앱), assets/my-apps.js, myeverse, teacher/index.html, privacy.html · (선생님 요청) MY Basic Test 기초 레벨 테스트 추가: 6개 영역(알파벳·파닉스·사이트워드·그림 어휘·문장 읽기·기초 문법) 적응형 진단, 세분 레벨(알파벳 단계·Pre-A1 하/중/상·A1 하/중/상), Lexile(BR)·AR, 교사 화면(대상 학생·결과·레벨별 명단·영역별 지도 그룹·분포·문항 분석·설정). `basic/supabase_basic.sql` 실행 필요. 앱 서랍 v=4. 남은 일: Teacher Hub(hub.js)·MY English Journey 기록 카드, 학생 설명서 · PR
- 2026-11-26 · Claude · app · (학생 제보) 밝은 책 색 카드·상세·퀴즈 머리글 글자가 흰색이라 안 보이던 문제: 배경 밝기로 진한 글자(.light) 자동 적용(76권), v65 · 이 커밋
- 2026-11-26 · Claude · metro · (학생 제보) 단어 쓰기에서 빈칸 형태(records·interested 등)를 오답 처리하던 문제: 빈칸 낱말·표제어·forms 모두 정답, 글자 수·힌트도 빈칸 기준, app.js?v=2 · 이 커밋
- 2026-11-26 · Claude · AGENTS.md · (선생님 요청) `deploy.ps1` 사용 금지 규칙 추가, Antigravity에 전달 · 이 커밋

- 2026-11-26 · Claude · app · MY Reading Passport 47편 추가(카페 27편 + 새 20편: Codex 14·Antigravity 6 초안, Claude 검수), 523→570편, v64, 설명서 갱신 · 이 커밋
- 2026-11-26 · Claude · reading2 · 새 글 20편 추가(Codex 작성, Claude 검수), 356→376편, v=77, 설명서 숫자 갱신 · 이 커밋
- 2026-11-25 · Claude · myeverse · (선생님 요청) DB가 356편·3,560문항으로 글 목록과 맞아 지식 여권 퀴즈 수 다시 표시, stats.js?v=3, 자료 수 다시 집계 · 이 커밋
- 2026-11-25 · Claude · myeverse, AGENTS.md, .github · (선생님 요청) 앱 카드에 자료 수와 최근 7일 증가 표시, 매일 자동 집계(stats.json), 카드 설명의 고정 숫자 제거 · 이 커밋
- 2026-11-25 · Claude · reading2 · 새 글 36편 추가(Codex·Antigravity 작성, Claude 검수), 320→356편, v=76, 설명서 숫자 갱신 · 이 커밋
- 2026-11-25 · Claude · reading2 · 새 글 8편 추가(Gemini 초안, Codex 교정, Claude 검수), 312→320편, v=75, 설명서 숫자 갱신 · 이 커밋
- 2026-11-25 · Claude · reading2 · 새 글 12편 추가(Codex 초안, Claude 검수), 300→312편, v=74, 설명서 숫자 갱신 · 이 커밋

- 2026-11-22 · Claude · myeverse · 로그인돼 있어도 첫 화면 버튼이 '로그인'으로 나오던 문제 수정(페이지 열 때 저장된 로그인 확인), app.js?v=4 · 이 커밋
- 2026-11-22 · Claude · wordarcade · 암호 해독에 키보드 타이핑 추가(글자·⌫·Enter·←/→), 설명서 갱신 · 이 커밋
- 2026-11-22 · Claude · wordarcade · 스펠 배틀에 키보드 타이핑 추가(타일 글자만, Enter=공격), 결과 화면 버튼 글자 안 보이던 문제(.result .big) 수정, 설명서 갱신 · caa50db
- 2026-11-22 · Claude · wordarcade · SQL에 표 권한(grant to authenticated) 추가 — 빠져서 로그인해도 '준비 중'만 보였음 · 이 커밋
- 2026-11-22 · Claude · myeverse · (선생님 요청) 학생용 기본 탭을 '학생용 전체'로, MY Cloze 카드를 읽기 → 말하기·쓰기로 옮김 · 이 커밋

- 2026-11-22 · Claude · (저장소 전체) · 여러 AI 작업 규칙(`AGENTS.md`), 담당표(`TEAM.md`), 이 기록 파일, Gemini용 `GEMINI.md`를 만듦 · 이 커밋

- 2026-11-22 Claude: class123 header + login 🌱 icon → MYeVerse logo (bae7731), at Rainbow's request.
