// MY English Journey · 학생이 보는 나의 기록 (Claude)
// 자료는 Teacher Hub(teacher/hub.js 의 studentSummary)가 Supabase hub_summary 표에 올린 요약이에요. 학생은 자기 줄만 읽어요.
// 새 앱을 넣을 때: APPS 에 한 줄(그림은 myeverse/assets), REC 에 기록을 보여 주는 함수 하나.
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
// 로그인 없는 체험 모드(?demo=1). 지금은 꺼 둠. 다시 켜려면 true 로 (가상 학생 기록은 demo.js)
const DEMO_ENABLED = false;
const DEMO = DEMO_ENABLED && new URLSearchParams(location.search).has("demo");

// 분야 (앱 번호의 십의 자리). i = 아이콘 이름
const LANDS = [
  { id: 0, name: "매일·나", i: "sun" }, { id: 1, name: "읽기·교과서", i: "book" }, { id: 2, name: "단어·게임", i: "abc" }, { id: 3, name: "문법", i: "pen" },
  { id: 4, name: "말하기·쓰기", i: "mic" }, { id: 5, name: "레벨·기초", i: "compass" }, { id: 6, name: "다른 교과", i: "pillar" }, { id: 7, name: "퀴즈·퍼즐", i: "puzzle" },
];
// id, 앱 번호, 이름, 한국어 이름, 이모지, 주소, 그림, 특별 표시(old: 지난 기록만, test: 레벨 테스트, me: 나를 꾸미는 앱)
const APPS = [
  ["daily", 1, "MY Daily", "매일 17분 맞춤 공부", "☀️", "daily/", "daily.jpg"],
  ["today", 2, "MY Today", "오늘의 영어 한 쪽", "📅", "today/", "today.jpg"],
  ["planet", 4, "MY Planet", "캐릭터 꾸미기", "🪐", "planet/", "planet.jpg?v=2", "me"],
  ["mtf", 5, "MY Type Finder", "성격유형 탐험", "🧩", "mbti/", "type-finder.jpg", "me"],
  ["retry", 6, "MY Second Try", "오답 모아 풀기", "✈️", "retry/", "retry.jpg"],
  ["voyage", 7, "MY Word Voyage", "매일 단어 항해", "⛵", "voyage/", "voyage.jpg"],
  ["passport", 11, "MY Reading Passport", "독서 여권", "📖", "app/", "reading-passport.jpg"],
  ["knowledge", 12, "MY Knowledge Passport", "지식 여권", "🔭", "reading2/app/", "knowledge-passport.jpg"],
  ["metro", 13, "MY Reading Metro", "교과서 본문 읽기", "🚇", "metro/", "reading-metro.jpg"],
  ["lessonlab", 14, "MY Lesson Lab", "교과서 단원 워크북", "🧪", "lessonlab/", "textbook.jpg"],
  ["escape", 15, "MY Lesson Escape", "교과서 방탈출", "🗝️", "escape/", "lesson-escape.jpg"],
  ["story", 16, "MY Story Choice", "내가 고르는 이야기", "📸", "story/", "story.jpg"],
  ["vocab", 21, "MY Word Forest", "단어숲", "🌳", "danuhsup/", "word-forest.jpg"],
  ["warcade", 22, "MY Word Arcade", "교과서 단어 게임", "🕹️", "wordarcade/", "word-arcade.jpg?v=2"],
  ["wquest", 23, "MY Word Quest", "단계별 단어 퀘스트", "🔤", "wordquest/", "word-quest.jpg"],
  ["sgym", 24, "MY Sentence Gym", "교과서 문장 게임", "🏋️", "sentence/", "sentence-gym.jpg"],
  ["wordsearch", 25, "MY Word Search", "낱말 찾기", "🔎", "wordsearch/", "wordsearch.jpg"],
  ["crossword", 26, "MY Crossword", "가로세로 낱말 퍼즐", "✏️", "crossword/", "crossword.jpg"],
  ["hangman", 27, "MY Hangman", "낱말 구조대", "🎈", "hangman/", "hangman.jpg"],
  ["worddice", 28, "MY Word Dice", "글자판 낱말 찾기", "🎲", "worddice/", "worddice.jpg"],
  ["mindreader", 29, "MY Mind Reader", "마음을 읽는 스무고개", "🦉", "mindreader/", "mindreader.jpg"],
  ["myarcade", 22, "English Arcade", "지난 기록", "🎮", "wordarcade/", "english-arcade.jpg", "old"],
  ["wordrush", 22, "Word Rush", "지난 기록", "🏁", "wordarcade/", "word-rush.jpg", "old"],
  ["grammar", 31, "MY Grammar", "문법 배우고 풀기", "✏️", "grammar/", "grammar.jpg"],
  ["grammar2", 32, "MY Grammar 2.0", "중고등 문법의 집", "🏠", "grammar2/", "grammar.jpg"],
  ["xray", 33, "MY Sentence X-ray", "품사·문장성분·절", "🩻", "xray/", "grammar.jpg"],
  ["speaking", 41, "MY Speaking", "대화문 말하기", "🎤", "speaking/", "speaking.jpg"],
  ["writing", 42, "MY Writing Tutor", "한국어를 영어로 쓰기", "✍️", "writing1/", "writing.jpg"],
  ["pattern", 43, "MY Pattern Writing", "문장 틀로 영작하기", "🧱", "pattern/", "pattern-writing.jpg"],
  ["cinquain", 44, "MY Cinquain", "다섯 줄 영시", "🖼️", "cinquain/", "cinquain.jpg"],
  ["cloze", 45, "MY Cloze", "빈칸·문장 순서", "🧩", "cloze/", "cloze.jpg"],
  ["listen", 46, "MY Listening", "영어 듣기", "🎧", "listening/", "listening.jpg"],
  ["board", 47, "MY Board", "모두의 담벼락", "📌", "board/", "board.jpg"],
  ["mindmap", 48, "MY Mind Map", "생각 지도", "🗺️", "mindmap/", "mindmap.jpg"],
  ["level", 51, "MY Level Test", "영어 레벨 테스트", "🧭", "level/", "level-test.jpg", "test"],
  ["vtest", 52, "MY Vocab Test", "어휘 레벨 테스트", "🔠", "vocab/", "vocab-test.jpg", "test"],
  ["gtest", 53, "MY Grammar Test", "문법 레벨 테스트", "📐", "grammartest/", "grammar.jpg", "test"],
  ["basic", 54, "MY Basic Test", "기초 레벨 테스트", "🌱", "basic/", "level-test.jpg", "test"],
  ["steps", 55, "MY Basic Steps", "기초 영어 단계 학습", "🪜", "steps/", "grammar.jpg"],
  ["boost", 56, "MY Basic Boost", "기초학력 다지기", "🌿", "boost/", "grammar.jpg"],
  ["history", 61, "MY History Museum", "역사 교과서 박물관", "🏛️", "history/", "history.jpg"],
  ["hexam", 62, "MY History Exam", "한국사능력검정 대비", "📜", "historyexam/", "history-exam.jpg"],
  ["kvtest", 63, "MY Korean Vocab Test", "말숲 · 한국어 어휘", "🌲", "korvocab/", "korean-vocab-test.jpg", "test"],
  ["cexam", 64, "MY Computer Exam", "컴활 2급 필기", "💻", "computerexam/", "computer-exam.jpg"],
  ["brainup", 71, "MY Brain Up", "랜덤 상식 퀴즈", "🧠", "brainup/", "brain-up.jpg"],
  ["puzzle", 72, "MY Puzzle Lab", "두뇌 퍼즐 연구소", "🔬", "puzzle/", "puzzle-lab.jpg"],
  ["quiz", 73, "Quiz Queens", "룰렛 상식 퀴즈", "👑", "quiz/", "quiz-queens.jpg"],
  ["qbattle", 74, "MY Quiz Battle", "실시간 퀴즈 대결", "⚔️", "quizbattle/", "quiz-battle.jpg"],
  ["wchain", 75, "MY Word Chain", "영어 끝말잇기", "🚂", "wordchain/", "wordchain.jpg"],
  ["wsplash", 76, "MY Word Splash", "함께 하는 워드서치·크로스워드", "🎨", "wordsplash/", "wordsplash.jpg"],
  ["kahoot", 74, "옛 MY Kahoot", "지난 기록", "⚡", "", "kahoot.jpg", "old"],
  ["c123", 0, "MY Class", "으쓱", "⭐", "", "", "class"],
].map(([id, no, name, ko, icon, url, art, kind]) => ({ id, no, name, ko, icon, url: url && "../" + url, art: art && "../myeverse/assets/" + art, kind: kind || "", land: Math.floor(no / 10) }));
const APP = Object.fromEntries(APPS.map(a => [a.id, a]));
const LISTED = APPS.filter(a => a.kind !== "class");

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const un = v => String(v ?? "").replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[k]); // 허브가 미리 바꿔 둔 글자를 되돌려요
const num = v => Number(v || 0).toLocaleString();
const ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const KST = 9 * 3600e3, DAY = 864e5, WD = "일월화수목금토";
const kday = ms => new Date(ms + KST).toISOString().slice(0, 10);
const kstart = d => Date.parse(d + "T00:00:00+09:00");
const monday = () => { const t = kstart(kday(Date.now())); return t - ((new Date(t + KST).getUTCDay() + 6) % 7) * DAY; };
const dayName = d => { const x = new Date(kstart(d) + KST); return `${x.getUTCMonth() + 1}월 ${x.getUTCDate()}일 ${WD[x.getUTCDay()]}요일`; };
function when(ms) {
  if (!ms) return "";
  const d = Math.floor((kstart(kday(Date.now())) - kstart(kday(ms))) / DAY);
  return d <= 0 ? "오늘" : d === 1 ? "어제" : d < 7 ? d + "일 전" : `${+kday(ms).slice(5, 7)}월 ${+kday(ms).slice(8)}일`;
}
const clock = ms => new Date(ms + KST).toISOString().slice(11, 16);
let sb = null;
const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));

/* ---------- 앱마다 기록을 보여 주는 말: [큰 글씨, 작은 줄...] ---------- */
const lex = v => (v < 0 ? "BR" + Math.abs(v) : v) + "L";
const quizLine = (n, avg, unit = "%") => n ? `퀴즈 ${n}번${avg != null ? " · 평균 " + avg + unit : ""}` : "";
const game = g => [`${g.n}판${g.avg != null ? " · " + g.avg + "%" : ""}`, g.q ? `${num(g.q)}문제 풀이` : "", g.xp ? `+${num(g.xp)} XP` : ""];
const battle = k => [`${k.live}판 · ${k.acc ?? "-"}%`, `3등 안 ${k.top3}번 · 10등 안 ${k.top10}번`, k.hw ? `과제 ${k.hw}개` : "", k.best ? `최고 ${k.best}등` : ""];
const REC = {
  passport: p => [`메달 ${p.medals}권`, `금메달 ${p.gold}권 · 퀴즈 ${p.tries}번`],
  knowledge: k => [`메달 ${k.medals}편`, `금메달 ${k.gold}편 · 퀴즈 ${k.tries}번`],
  metro: m => [`${m.stations}역`, quizLine(m.tries, m.avg), m.perfect ? `만점 ${m.perfect}역` : "", m.summary ? `줄거리 완성 ${m.summary}번` : ""],
  grammar: g => [`${num(g.xp)} XP`, `단원 스탬프 ${g.stamps}개`, g.streak ? `연속 ${g.streak}일` : ""],
  quiz: q => [`${num(q.xp)} XP`, `레벨 ${q.level} · ${num(q.answered)}문제`, q.acc != null ? `정답률 ${q.acc}%` : ""],
  brainup: b => [`${num(b.pts)}점`, `${num(b.n)}문제 · 정답률 ${b.acc}%`, b.enN ? `영어 문제 ${b.en}/${b.enN} 맞힘` : "", b.d10 ? `오늘의 10문제 완주 ${b.d10}번` : "",
    b.tiers != null ? `${b.queen ? ["", "브론즈 퀸", "실버 퀸", "골드 퀸", "그랜드 브레인 퀸"][b.queen] + " · " : ""}배지 단계 ${b.tiers}/32` : ""],
  vocab: v => [`단어 ${num(v.learned)}개`, `${num(v.xp)} XP${v.streak ? " · 연속 " + v.streak + "일" : ""}`, v.tests ? `단원 테스트 ${v.tests}번 · 평균 ${v.avg}%` : ""],
  cloze: c => [`평균 ${c.avg}%`, `${c.n}번 풀이`, c.perfect ? `만점 ${c.perfect}번` : ""],
  writing: w => [`${w.n}편`, `평균 ${w.avg}점`, w.cefr ? `최근 수준 ${esc(w.cefr)}` : ""],
  pattern: p => [`끝낸 틀 ${p.done}개`, p.tries ? `단계 ${p.tries}번${p.rate != null ? " · 한 번에 맞힘 " + p.rate + "%" : ""}` : "", p.writings ? `내가 쓴 영작 ${p.writings}개` : ""],
  speaking: s => [`평균 ${s.avg}점`, `${s.lines}줄 · 말하기 ${s.n}번`],
  story: s => [`결말 ${s.ends}가지`, `${s.n}번 읽음`, s.acc != null ? `이해 문제 ${s.acc}%` : ""],
  listen: l => [`${num(l.q)}문항 · ${l.acc}%`, l.exams ? `실전·기출 ${l.exams}번 · 최고 ${l.best}%` : ""],
  vtest: v => [`${num(v.size)}단어`, v.cefr ? `CEFR ${esc(v.cefr)}` : "", v.n > 1 ? `${v.n}번 응시` : ""],
  gtest: g => [esc(g.label || "테스트 완료"), g.score ? `문법 지수 ${esc(g.score)}` : "", g.items ? `${g.s}/${g.items} 맞힘` : "", g.n > 1 ? `${g.n}번 응시` : ""],
  kvtest: k => [esc(k.label || "테스트 완료"), k.items ? `${k.s}/${k.items} 맞힘` : "", k.n > 1 ? `${k.n}번 응시` : ""],
  level: l => [`${l.cefr === "A0" ? "Pre-A1" : esc(l.cefr)} ${esc(l.sub || "")}`, `Lexile ${lex(l.lex)} · AR ${l.ar}`, `어휘 약 ${num(l.vsize)}단어`],
  basic: b => [esc(b.label || "테스트 완료"), b.lex != null ? `Lexile ${lex(b.lex)}${b.ar != null ? " · AR " + b.ar : ""}` : "", b.n > 1 ? `테스트 ${b.n}번` : ""],
  steps: s => [`${s.passed}유닛 통과`, s.start ? `시작 유닛 ${s.start}` : "", s.tests ? `마무리 테스트 ${s.tests}단계 통과` : "", quizLine(s.tries, s.avg), s.wrong ? `오답노트 ${s.wrong}문제` : ""],
  boost: b => [`${b.passed}개 주제 통과`, b.diag ? `진단 검사지 ${b.diag}` : "", quizLine(b.tries, b.avg), b.wrong ? `오답노트 ${b.wrong}문제` : ""],
  xray: x => [`${x.passed}개 단원 통과`, x.place ? `레벨 찾기 추천 ${x.place}층` : "", quizLine(x.tries, x.avg), x.wrong ? `오답노트 ${x.wrong}문제` : ""],
  grammar2: g => [`통과한 단원 ${g.passed}개`, g.test ? `레벨 테스트 ${esc(g.test)}` : "", g.tries ? `문제 ${g.tries}번${g.avg != null ? " · 평균 " + g.avg + "점" : ""}` : "", g.units ? `푼 단원 ${g.units}개` : ""],
  lessonlab: l => [`별 ${l.stars}개`, `푼 세트 ${l.sets}개`, l.tries ? `풀이 ${l.tries}번${l.avg != null ? " · 평균 " + l.avg + "점" : ""}` : "", l.wrong ? `남은 오답 ${l.wrong}문항` : ""],
  escape: e => [`탈출 ${e.done}개`, `별 ${e.stars}개`, e.tries ? `모두 ${e.tries}번 탈출` : "", e.acc != null ? `방 문제 정답률 ${e.acc}%` : ""],
  cexam: c => [c.exams ? `최고 ${c.best}점` : `문제 풀이 ${c.n}번`, c.exams ? `모의고사 ${c.exams}번 · 합격선 넘음 ${c.pass}번` : "", c.q ? `푼 문제 ${num(c.q)}개 · 정답률 ${c.acc}%` : ""],
  hexam: h => [`${num(h.n)}문제`, `정답률 ${h.acc}%`, h.best != null ? `실전 최고 ${h.lv === "b" ? "기본" : "심화"} ${h.best}점${h.grade ? ` · ${h.grade}급` : ""}` : "", h.exams > 1 ? `실전 ${h.exams}번` : ""],
  history: h => [`${h.n}실 관람`, h.avg != null ? `퀴즈 평균 ${h.avg}%` : "", h.puzzles || h.mastered ? `퍼즐 ${h.puzzles}개 · 카드 ${h.mastered}장 익힘` : ""],
  puzzle: p => [`별 ${p.stars}개`, p.solved ? `맞힌 퍼즐 ${p.solved}개` : "", p.n ? `${p.n}문제 · 정답률 ${p.acc}%` : ""],
  mtf: m => [esc(m.type), m.n > 1 ? `탐험 ${m.n}번` : ""],
  planet: p => [esc(p.chr), "내 캐릭터를 꾸몄어요"],
  cinquain: c => [`전시된 시 ${c.shown}편`, `낸 시 ${c.n}편`],
  board: b => [`붙인 카드 ${b.n}장`, `친구들에게 보이는 카드 ${b.shown}장`],
  mindmap: b => [`함께하거나 혼자 만든 지도 ${b.n}장`, `지도에 쓴 생각 ${b.thoughts}개`],
  daily: d => [`${d.days}일 공부`, `모두 마친 날 ${d.full}일 · 모은 별 ${d.stars}개`],
  voyage: v => [`배운 단어 ${num(v.words)}개`, `${v.days}일 공부 · 모두 마친 날 ${v.full}일`, v.rev ? `복습 ${num(v.rev)}개 · 맞힘 ${v.acc}%` : ""],
  retry: r => [`졸업한 문제 ${r.done}개`, `다시 푼 문제 ${num(r.n)}개 · 맞힘 ${r.acc}%`],
  wchain: w => [`이은 낱말 ${num(w.words)}개`, `대결 ${w.live}판 · 연습 ${w.n - w.live}판`, w.best ? `최고 ${w.best}등` : ""],
  wsplash: w => [`찾은 낱말 ${num(w.words)}개`, `워드서치 ${w.search}판 · 크로스워드 ${w.n - w.search}판`, w.best ? `최고 ${w.best}등` : ""],
  today: t => [`퀴즈 ${t.n}일${t.avg != null ? " · " + t.avg + "%" : ""}`, t.q ? `${t.q}문제 풀이` : ""],
  warcade: game, myarcade: game, wordrush: game, wquest: game, sgym: game, wordsearch: game, crossword: game, hangman: game, worddice: game, mindreader: game, qbattle: battle, kahoot: battle,
};
function rec(id, d) { try { const r = REC[id](d); return [r[0], r.slice(1).filter(Boolean)]; } catch (e) { console.warn(id, e); return ["기록 있음", []]; } }

/* ---------- 로그인과 시작 ---------- */
const say = (h, p, more = "") => { $("#main").innerHTML = `<section class="say"><h2>${h}</h2><p>${p}</p>${more}</section>`; };
function showLogin(msg) {
  document.body.classList.add("out");
  $("#main").innerHTML = `<section class="hero gate"><div class="hero-t"><p class="hero-d">나의 영어 여정</p><h2>내가 걸어온 길을<br>한눈에 봐요</h2>
    <p class="hero-s">읽기, 단어, 문법, 말하기와 쓰기, 게임까지. 여러 MY 앱에서 공부한 기록이 여기에 모여요.</p>
    ${msg ? `<p class="gate-err" role="alert">${esc(msg)}</p>` : ""}<div id="gsi"></div><p class="gate-n">학교 구글 계정(@smy.ms.kr)으로 로그인해 주세요.</p></div></section>`;
  (function draw() {
    if (!$("#gsi")) return;
    if (!window.google?.accounts?.id) return setTimeout(draw, 300);
    google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: async r => {
      const res = await client().auth.signInWithIdToken({ provider: "google", token: r.credential });
      if (res.error) return showLogin("로그인하지 못했어요: " + res.error.message);
      document.body.classList.remove("out"); start();
    } });
    google.accounts.id.renderButton($("#gsi"), { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
  })();
}
async function start() {
  if (DEMO) { const m = await import("./demo.js"); return m.run({ show, starTile, showLook, showLogin }); }
  const c = client(), { data } = await c.auth.getSession();
  if (!data.session) return showLogin();
  const email = data.session.user.email.toLowerCase();
  $("#out").classList.remove("hidden");
  $("#out").onclick = async () => { await c.auth.signOut(); location.reload(); };
  let admin = false;
  try { admin = !!(await c.rpc("is_admin")).data; } catch {}
  if (!email.endsWith("@smy.ms.kr") && !admin) return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + email);
  if (admin) teacherBar();
  const target = admin ? (new URLSearchParams(location.search).get("email") || "").toLowerCase() : email;
  if (admin && !target) return say("선생님 계정이에요", "위 칸에 학생 이메일을 넣으면 그 학생이 보는 화면을 미리 볼 수 있어요.");
  const r = await c.from("hub_summary").select("data,updated_at").eq("email", target).maybeSingle();
  if (r.error) { console.warn(r.error); return say("기록을 불러오지 못했어요", "인터넷 연결을 확인하고 새로고침해 주세요.", `<button class="btn main" type="button" onclick="location.reload()">새로고침</button>`); }
  if (r.data) show(r.data.data || {}, target, Date.parse(r.data.updated_at)); else show({ fresh: true }, target, 0);
  showLook(target, admin);
  if (!admin) stars(c);
}
function teacherBar() {
  const cur = new URLSearchParams(location.search).get("email") || "";
  $("#tbar").innerHTML = `<form class="tbar" id="tf"><label for="te">선생님 미리보기</label><input id="te" type="email" autocomplete="off" placeholder="학생 이메일" value="${esc(cur)}"><button class="btn">보기</button></form>`;
  $("#tf").onsubmit = e => { e.preventDefault(); location.search = "?email=" + encodeURIComponent($("#te").value.trim()); };
}
// 맨 위에 서 있는 내 캐릭터 (MY Planet, 전신). 기록이 먼저 뜨고 그림은 나중에 와요
const loadJs = src => new Promise((ok, no) => { const e = document.createElement("script"); e.src = src; e.onload = ok; e.onerror = no; document.head.append(e); });
async function showLook(email, admin, look) {
  const hero = $("#main .hero"); if (!hero) return;
  try {
    let row = look;
    if (row === undefined) { const r = await client().from("pl_avatars").select("chr,wear").eq("email", email).maybeSingle(); if (r.error) throw r.error; row = r.data; }
    const has = /^(g[0-9]|b[0-7])$/.test(row?.chr || "");
    if (!has && admin) return; // 선생님 미리보기: 캐릭터가 없는 학생
    const a = document.createElement(admin ? "div" : "a"); a.className = "me-look"; if (!admin) a.href = "../planet/";
    if (has) {
      await loadJs("../planet/dress.js?v=17");
      await window.eval("loadParts")("../planet/parts2.json?v=18");
      const E = window.eval("({ render, cleanLook })"), l = E.cleanLook(row), v = E.render(l.chr, null, l.wear, .8);
      v.setAttribute("role", "img"); v.setAttribute("aria-label", "내 캐릭터"); a.append(v);
    }
    if (!admin) { const t = document.createElement("span"); t.textContent = has ? "꾸미기" : "내 캐릭터 만들기"; a.append(t); }
    hero.append(a); hero.classList.add(has ? "has-me" : "no-me");
  } catch (e) { console.warn(e); }
}
// 모은 별 (MY Planet 별 지갑). 못 불러오면 조용히 빼요
async function stars(c) { try { const r = await c.rpc("pl_home"); if (r.error) throw r.error; starTile(r.data); } catch (e) { console.warn(e); } }
function starTile(s) {
  const dl = $(".hero dl"); if (!dl || s?.stars == null) return;
  dl.insertAdjacentHTML("beforeend", `<div><dt>${s.open ? "쓸 수 있는 별" : "모은 별"}</dt><dd>${num(s.open ? s.stars : s.total ?? s.stars)}</dd></div>`);
}

/* ---------- 화면 ---------- */
const S = { land: -1, sort: "last", more: {} };
// 처음에 몇 개까지 보여 줄지: 휴대폰, 태블릿 세로, 넓은 화면 (줄이 비지 않게 칸 수에 맞춰요)
const phone = matchMedia("(max-width: 680px)"), mid = matchMedia("(max-width: 1020px)"), few = (a, b, c) => phone.matches ? a : mid.matches ? b : c;
let D = null;
const face = (a, cls = "") => a.art ? `<img class="pic ${cls}" src="${a.art}" alt="" width="64" height="64" loading="lazy">` : `<span class="pic ${cls}">${a.icon}</span>`;
const noTag = a => a.kind === "old" ? "" : `<i class="no">${a.no}</i>`;

function show(d, email, updated) {
  const A = d.apps || {}, fresh = !!d.fresh, late = !!updated && updated < monday(); // 지난주에 모은 기록이면 '이번 주'로 보여 주지 않아요
  const W = late ? {} : d.week || {}, weekApps = LISTED.filter(a => W[a.id]).sort((a, b) => W[b.id] - W[a.id]), n = weekApps.length;
  D = { d, A, W, updated, late, weekApps };
  const now = LISTED.filter(a => a.kind !== "old"), been = now.filter(a => A[a.id]).length, name = esc(String(d.name || "").slice(0, 20));
  const line = fresh ? "첫걸음을 떼 볼까요?" : late ? "이번 주도 시작해 볼까요?" : n ? `이번 주에 ${n}곳을 다녀왔어요` : "이번 주도 시작해 볼까요?";
  const medals = (A.passport?.medals || 0) + (A.knowledge?.medals || 0);
  $("#main").innerHTML = `
  <section class="hero" aria-label="인사"><div class="hero-t">
    <p class="hero-d">${dayName(kday(Date.now()))}</p>
    <h2>${name ? `<span>${name} 님,</span> ` : ""}<span>${line}</span></h2>
    <dl><div><dt>받은 으쓱</dt><dd>${num(A.c123?.e)}</dd></div><div><dt>읽기 메달</dt><dd>${num(medals)}</dd></div><div><dt>가 본 앱</dt><dd>${been}<small>/${now.length}</small></dd></div></dl>
  </div></section>
  ${goOn()}
  ${fresh ? `<p class="fresh">앱에서 공부하면 기록이 여기에 모여요. 선생님이 기록을 모으는 시간에 맞춰 바뀌어요.</p>`
    : `<nav class="jump" aria-label="이 쪽의 차례"><a href="#week">이번 주</a><a href="#map">여정 지도</a><a href="#level">영어 레벨</a>${logName() ? `<a href="#log">${logName()}</a>` : ""}</nav><div class="two" id="week">${week()}${goals()}</div>`}
  <section id="map" class="map">${mapHead()}<div id="land"></div></section>
  ${fresh ? "" : `<section id="level" class="panel">${level()}</section>${log()}`}
  <p class="stamp">${updated ? `${when(updated)} ${clock(updated)}에 모은 기록이에요. 방금 한 공부는 선생님이 다시 모은 뒤에 나와요.` : ""}</p>`;
  land(); route(); spy();
}

// 이어서 하기: 요즘 한 앱 → 모자라면 매일 하기 좋은 앱
function goOn() {
  const { A } = D, able = LISTED.filter(a => a.url && !a.kind);
  const last = able.filter(a => A[a.id]?.last).sort((a, b) => A[b.id].last - A[a.id].last).slice(0, 4);
  const more = ["daily", "passport", "vocab", "today", "warcade"].map(id => APP[id]).filter(a => !last.includes(a)).slice(0, 4 - last.length);
  return `<section class="go"><h2>${last.length ? "이어서 하기" : "여기서 시작해요"}</h2><div class="go-l">${[...last, ...more].map(a => `<a href="${a.url}">${face(a)}<span><b>${a.name}</b><small>${A[a.id]?.last ? `${when(A[a.id].last)} · ${rec(a.id, A[a.id])[0]}` : a.ko}</small></span>${ic("go")}</a>`).join("")}</div></section>`;
}

const UNIT = { grammar: "문제", brainup: "문제", puzzle: "문제", daily: "일", retry: "일", voyage: "일", today: "일" };
function week() {
  const { W, weekApps, late } = D, n = Math.min(weekApps.length, 3), lim = S.more.week ? 99 : few(5, 8, 8);
  const chal = `<div class="chal ${n >= 3 ? "done" : ""}"><span class="dots" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}">${i < n ? ic("check") : ""}</i>`).join("")}</span><p><b>${n >= 3 ? "3개 앱 도전 성공!" : "3개 앱 도전"}</b><small>${n >= 3 ? "이번 주에 세 가지 넘게 공부했어요." : `다른 앱 ${3 - n}개에서 더 공부하면 성공이에요.`}</small></p></div>`;
  const list = weekApps.length ? `<ul class="wk">${weekApps.slice(0, lim).map(a => `<li><a ${a.url ? `href="${a.url}"` : ""}>${face(a, "s")}<span>${a.name}</span><b>${num(W[a.id])}${UNIT[a.id] || "번"}</b></a></li>`).join("")}</ul>${weekApps.length > lim ? `<button class="more" type="button" data-more="week">${weekApps.length - lim}개 더 보기</button>` : ""}`
    : `<p class="none">${late ? "이번 주 기록은 아직 모으지 않았어요. 선생님이 모으면 여기에 나와요." : "이번 주에 모인 기록이 아직 없어요."}</p>`;
  return `<section class="panel" id="p-week"><h2>이번 주</h2>${late && !weekApps.length ? "" : chal}${list}</section>`;
}
function goals() {
  const g = (D.d.next || []).slice().sort((a, b) => b.have / b.need - a.have / a.need);
  if (!g.length) return `<section class="panel" id="p-goal"><h2>다음 으쓱까지</h2><p class="none">지금은 앱으로 받는 으쓱 조건이 없어요. 선생님이 정하면 여기에 나와요.</p></section>`;
  return `<section class="panel" id="p-goal"><h2>다음 으쓱까지</h2><p class="sub">조건을 채우면 선생님이 MY Class 으쓱을 줘요.</p><ul class="goals">${g.slice(0, S.more.goal ? 99 : 3).map(x => { const a = APP[x.app], p = Math.round(x.have / x.need * 100);
    return `<li><a ${a?.url ? `href="${a.url}"` : ""}><span class="g-t"><b>${esc(x.label)}</b><em>으쓱 ${x.give}개</em></span><span class="track" role="img" aria-label="${x.need} 가운데 ${x.have}"><i style="width:${p}%"></i></span><small>${x.have}/${x.need} · 앞으로 ${x.need - x.have}</small></a></li>`; }).join("")}</ul>${g.length > 3 && !S.more.goal ? `<button class="more" type="button" data-more="goal">${g.length - 3}개 더 보기</button>` : ""}</section>`;
}

// 여정 지도: 분야 여덟 곳을 잇는 길. 누르면 그 분야의 기록만 나와요
function mapHead() {
  const { A } = D;
  return `<div class="map-h"><h2>여정 지도</h2><p class="sub">분야를 누르면 그곳의 기록과 앱만 나와요.</p></div>
  <div class="route" id="route"><svg class="road" aria-hidden="true"><path/><path/></svg>${LANDS.map(l => { const all = LISTED.filter(a => a.land === l.id && a.kind !== "old"), been = all.filter(a => A[a.id]).length;
    return `<button type="button" class="stop s${l.id} ${been ? "been" : ""}" data-land="${l.id}" aria-pressed="false" style="--p:${Math.round(been / all.length * 100)}%"><span class="disc">${ic(l.i)}</span><b>${l.name}</b><small aria-label="앱 ${all.length}개 가운데 ${been}개">${been}/${all.length}</small></button>`; }).join("")}</div>`;
}
function land() {
  const { A } = D, one = LANDS[S.land], pool = LISTED.filter(a => !one || a.land === one.id);
  const got = pool.filter(a => A[a.id]), not = pool.filter(a => !A[a.id] && a.kind !== "old" && a.url);
  got.sort(S.sort === "no" ? (a, b) => a.no - b.no : (a, b) => (A[b.id].last || 0) - (A[a.id].last || 0));
  const lim = one || S.more.rec ? 99 : few(6, 8, 9), lim2 = one || S.more.not ? 99 : few(4, 9, 8);
  $$(".stop").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.land === S.land)));
  $("#land").innerHTML = `<div class="bar"><h3>${one ? one.name : "내 기록 모두"} <small>앱 ${got.length}개</small></h3>
    ${one ? `<button type="button" class="btn sm" data-land="-1">전체 보기</button>` : ""}
    ${got.length > 1 ? `<div class="seg" role="group" aria-label="순서"><button type="button" data-sort="last" aria-pressed="${S.sort === "last"}">최근 순</button><button type="button" data-sort="no" aria-pressed="${S.sort === "no"}">번호 순</button></div>` : ""}</div>
    ${got.length ? `<div class="recs">${got.slice(0, lim).map(a => { const [big, lines] = rec(a.id, A[a.id]), t = a.url ? "a" : "div";
      return `<${t} class="rec" ${a.url ? `href="${a.url}"` : ""}>${face(a)}<span class="rec-n">${noTag(a)}<b>${a.name}</b></span><strong>${big}</strong><span class="rec-l">${[...lines, A[a.id].last ? "마지막 " + when(A[a.id].last) : ""].filter(Boolean).map(l => `<span>${l}</span>`).join("")}</span></${t}>`; }).join("")}</div>${got.length > lim ? `<button class="more" type="button" data-more="rec">기록 ${got.length - lim}개 더 보기</button>` : ""}`
      : `<p class="none">${one ? `${one.name} 쪽은 아직 가 보지 않았어요. 아래에서 하나 골라 볼까요?` : "아래에서 하나 골라 시작해 보세요."}</p>`}
    ${not.length ? `<h3 class="not-h">아직 가 보지 않은 곳 <small>앱 ${not.length}개</small></h3><div class="nots">${not.slice(0, lim2).map(a => `<a href="${a.url}">${face(a, "s")}<span><b>${a.name}</b><small>${a.no}번 · ${a.ko}</small></span></a>`).join("")}</div>${not.length > lim2 ? `<button class="more" type="button" data-more="not">${not.length - lim2}개 더 보기</button>` : ""}` : ""}`;
}
// 길 그리기: 정류장 동그라미의 가운데를 순서대로 부드럽게 이어요
function route() {
  const box = $("#route"); if (!box) return;
  const draw = () => {
    const r = box.getBoundingClientRect(); if (!r.width) return;
    const P = $$(".disc", box).map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; });
    let s = `M${P[0]}`;
    for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], [u, v] = P[i];
      if (Math.abs(u - x) < 30) { const k = x > r.width / 2 ? 46 : -46; s += ` C${x + k},${y + 10} ${u + k},${v - 10} ${u},${v}`; } // 다음 줄로 꺾이는 곳
      else { const m = (x + u) / 2; s += ` C${m},${y} ${m},${v} ${u},${v}`; } }
    const g = $(".road", box); g.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`); $$("path", g).forEach(p => p.setAttribute("d", s));
  };
  draw(); new ResizeObserver(draw).observe(box);
}

// 영어 레벨: 테스트마다 따로 잰 수준을 같은 자(CEFR) 위에
const BAND = ["Pre-A1", "A1", "A2", "B1", "B2", "C1"];
function cefr(s, sub) {
  s = String(s || ""); const f = { 하: .2, 중: .5, 상: .8 }[sub];
  if (/A0|Pre-?A1/i.test(s)) return { i: 0, f: f ?? .5, t: "Pre-A1" };
  const m = /([ABC])([12])(\+?)/.exec(s); if (!m) return null;
  return { i: Math.min(5, "ABC".indexOf(m[1]) * 2 + +m[2]), f: f ?? (m[3] ? .82 : .5), t: m[0] + (sub ? " " + sub : "") };
}
function level() {
  const { A } = D;
  const L = [["읽기", "level", A.level && cefr(A.level.cefr, A.level.sub), A.level && `Lexile ${lex(A.level.lex)}`], ["어휘", "vtest", A.vtest && cefr(A.vtest.cefr), A.vtest && `${num(A.vtest.size)}단어`],
    ["문법", "gtest", A.gtest && cefr(A.gtest.score), A.gtest && esc(String(A.gtest.score || "").split(" · ")[0])], ["쓰기", "writing", A.writing && cefr(A.writing.cefr), A.writing && `평균 ${A.writing.avg}점`]];
  return `<h2>영어 레벨</h2><p class="sub">테스트와 영작에서 잰 수준을 국제 기준(CEFR)에 맞춰 봤어요. 왼쪽이 처음, 오른쪽으로 갈수록 높아요.</p>
  <div class="lv"><div class="lv-r lv-h" aria-hidden="true"><b></b><span class="lane">${BAND.map(b => `<i>${b}</i>`).join("")}</span></div>
  ${L.map(([ko, id, c, note]) => `<div class="lv-r"><b>${ko}</b>${c ? `<span class="lane" role="img" aria-label="${c.t}, ${note}">${"<i></i>".repeat(6)}<em class="${c.i > 2 ? "l" : ""}" style="left:${((c.i + c.f) / 6 * 100).toFixed(1)}%"><u></u><span><b>${c.t}</b> ${note || ""}</span></em></span>`
    : `<a class="lane go-test" href="${APP[id].url}"><span>${id === "writing" ? "아직 쓴 글이 없어요" : "아직 테스트를 안 봤어요"}</span><b>${id === "writing" ? "영작하러 가기" : "테스트 보기"}</b></a>`}</div>`).join("")}</div>`;
}

// 달력이 아직 없으면 최근 기록이 먼저 나오고, 가운데 단추 이름도 그에 맞춰요
const logName = () => calendar() ? "발자국" : recent() ? "최근 기록" : rewards() ? "받은 으쓱" : "";
function log() {
  const C = calendar(), side = C + rewards(), R = recent(), P = (C ? [side, R] : [R, side]).filter(Boolean);
  return P.length ? `<div id="log" class="log ${P.length < 2 ? "one" : C ? "" : "flip"}">${P.map(x => `<div>${x}</div>`).join("")}</div>` : "";
}
// 발자국: 활동을 마친 날 (허브가 days 를 올린 뒤부터 나와요)
function calendar() {
  const days = D.d.days; if (!days || !Object.keys(days).length) return "";
  const end = monday() + 6 * DAY, today = kday(Date.now()), cells = [];
  for (let i = 34; i >= 0; i--) { const k = kday(end - i * DAY), n = days[k] || 0; cells.push(`<li class="${n ? "on" : ""} ${k === today ? "now" : ""} ${k > today ? "yet" : ""}" title="${dayName(k)}${n ? ` · 활동 ${n}개` : ""}"><span>${+k.slice(8) === 1 || i === 34 ? +k.slice(5, 7) + "/" : ""}${+k.slice(8)}</span>${n ? `<em class="sr">활동 ${n}개</em>` : ""}</li>`); }
  const cnt = Object.keys(days).filter(k => kstart(k) > end - 35 * DAY).length;
  return `<section class="panel"><h2>발자국 <small>5주 동안 ${cnt}일</small></h2><p class="sub">퀴즈나 활동을 마친 날에 도장이 찍혀요.</p><ol class="cal">${[..."월화수목금토일"].map(w => `<li class="wd" aria-hidden="true">${w}</li>`).join("")}${cells.join("")}</ol></section>`;
}
function recent() {
  const R = D.d.recent || []; if (!R.length) return "";
  const lim = S.more.log ? 99 : 7; let day = "", out = "";
  R.slice(0, lim).forEach(r => { const w = when(r.t), a = APP[r.a] || { icon: "", name: "" }, v = a.icon ? un(r.v).split(a.icon).join("").trim() : un(r.v), t = un(r.title);
    if (w !== day) { out += `${day ? "</ul>" : ""}<h3>${w}</h3><ul>`; day = w; }
    out += `<li>${a.art ? face(a, "s") : ""}<span><b>${esc(t || a.name)}</b><small>${esc(a.name)}</small></span><em>${esc(v)}</em></li>`; });
  return `<section class="panel"><h2>최근 기록</h2><div class="tl">${out}</ul></div>${R.length > lim ? `<button class="more" type="button" data-more="log">${R.length - lim}개 더 보기</button>` : ""}</section>`;
}
function rewards() {
  const R = D.d.rewards || []; if (!R.length) return "";
  return `<section class="panel"><h2>앱으로 받은 으쓱 <small>최근 ${R.reduce((s, r) => s + (r.n || 0), 0)}개</small></h2><div class="tl"><ul>${R.map(r => `<li><span><b>${esc(r.label)}</b><small>${when(r.t)}</small></span><em>으쓱 ${r.n}개</em></li>`).join("")}</ul></div></section>`;
}

// 차례 줄: 지금 보고 있는 곳을 표시해요
function spy() {
  const nav = $(".jump"); if (!nav || !window.IntersectionObserver) return;
  const L = $$("a", nav), mark = id => L.forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && mark(e.target.id)), { rootMargin: "-25% 0px -65%" });
  L.forEach(a => { const t = $(a.hash); if (t && t.children.length) io.observe(t); else a.remove(); });
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-land],[data-sort],[data-more]"); if (!b || !D) return;
  if (b.dataset.sort) { S.sort = b.dataset.sort; land(); $(`[data-sort="${S.sort}"]`)?.focus(); return; }
  if (b.dataset.land) { const n = +b.dataset.land, was = S.land; S.land = n === S.land ? -1 : n; land(); if (b.closest("#land")) $(`#route [data-land="${was}"]`)?.focus({ preventScroll: true }); return; }
  const k = b.dataset.more; S.more[k] = true;
  const sel = { rec: ".recs > *", not: ".nots a", week: ".wk a", goal: ".goals a", log: ".tl li" }[k], had = document.querySelectorAll(sel).length; // 새로 나온 첫 줄로 초점을 옮겨요 (키보드)
  if (k === "rec" || k === "not") land(); else if (k === "week") $("#p-week").outerHTML = week(); else if (k === "goal") $("#p-goal").outerHTML = goals(); else if (k === "log") b.closest("section").outerHTML = recent();
  document.querySelectorAll(sel)[had]?.focus({ preventScroll: true });
});
start();
