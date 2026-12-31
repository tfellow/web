/* MY English 앱 서랍 (모든 학생 앱이 함께 쓰는 작은 메뉴)
 * - 화면 왼쪽 가장자리의 "MY" 손잡이를 누르면 다른 앱으로 바로 갈 수 있어요.
 * - 각 앱 index.html 의 </body> 바로 앞에 한 줄만 넣으면 돼요:
 *     <script src="../assets/my-apps.js" defer></script>
 * - 퀴즈·시험을 푸는 화면(#/quiz, #/test, #/play, #/daily)과 전체 화면, 인쇄에서는 숨겨요.
 *   다른 화면에서도 숨기려면 data-hide-hash="정규식" 을 script 태그에 써요.
 *   주소가 바뀌지 않는 화면은 data-hide-when="CSS 선택자" 를 써요. 그 요소가 화면에 있는 동안 숨겨요.
 * - 앱을 추가·삭제할 때는 아래 GROUPS 목록만 고치면 모든 앱에 반영돼요.
 * - 끄고 싶으면 각 앱에서 이 script 한 줄을 지우면 돼요. 앱의 다른 기능에는 영향을 주지 않아요.
 */
(function () {
  "use strict";
  if (window.__myAppsDrawer) return;
  window.__myAppsDrawer = true;

  var script = document.currentScript;
  var base;
  try { base = new URL("..", script.src).href; } catch (e) { return; }

  // 번호표: 십의 자리가 분류예요. 한 번 정한 번호는 바꾸지 않고, 새 앱은 그 분류의 빈 번호를 받아요.
  // 첫 페이지 카드의 data-no 와 같아야 해요 (확인: node myeverse/tools/check-numbers.mjs).
  // [분류 이름, [번호, 폴더, 아이콘, 이름, 한 줄 설명] ...]
  var GROUPS = [
    ["매일·나",
      [1, "daily/", "☀️", "MY Daily", "매일 17분 나에게 맞는 영어"],
      [2, "today/", "📅", "MY Today", "오늘의 명언·역사·단어"],
      [3, "me/", "🗺️", "MY English Journey", "내 기록 · 나의 영어 여정"],
      [4, "planet/", "🪐", "MY Planet", "나의 행성 · 캐릭터 꾸미기"],
      [5, "mbti/", "🧩", "MY Type Finder", "나의 성격유형 탐험"],
      [6, "retry/", "✈️", "MY Second Try", "오답 모아 풀기"],
      [7, "voyage/", "⛵", "MY Word Voyage", "매일 단어 항해"]],
    ["읽기·교과서",
      [11, "app/", "📖", "MY Reading Passport", "세계문학 읽고 퀴즈"],
      [12, "reading2/app/", "🌍", "MY Knowledge Passport", "지식 글 읽고 퀴즈"],
      [13, "metro/", "🚇", "MY Reading Metro", "교과서 본문 읽기"],
      [14, "lessonlab/", "🧪", "MY Lesson Lab", "교과서 단원 워크북"],
      [15, "escape/", "🗝️", "MY Lesson Escape", "교과서 방탈출"],
      [16, "story/", "📸", "MY Story Choice", "내가 고르는 영어 이야기"]],
    ["단어·게임",
      [21, "danuhsup/", "🌳", "MY Word Forest", "단어숲 · 단어 외우기"],
      [22, "wordarcade/", "🕹️", "MY Word Arcade", "교과서 단어 게임 16종"],
      [23, "wordquest/", "🔤", "MY Word Quest", "단계별 단어 퀘스트"],
      [24, "sentence/", "🏋️", "MY Sentence Gym", "교과서 문장 게임 9종"],
      [25, "wordsearch/", "🔎", "MY Word Search", "글자판에 숨은 단어 찾기"],
      [26, "crossword/", "✏️", "MY Crossword", "가로세로 낱말 퍼즐"],
      [27, "hangman/", "🎈", "MY Hangman", "글자를 맞혀 고양이 구하기"],
      [28, "worddice/", "🎲", "MY Word Dice", "글자를 이어 단어 만들기"],
      [29, "mindreader/", "🦉", "MY Mind Reader", "영어 질문으로 단어 맞히기"]],
    ["문법",
      [31, "grammar/", "✏️", "MY Grammar", "문법 배우고 풀기"],
      [32, "grammar2/", "🏠", "MY Grammar 2.0", "중고등 문법의 집"],
      [33, "xray/", "🩻", "MY Sentence X-ray", "품사·문장성분·절"]],
    ["말하기·쓰기",
      [41, "speaking/", "🎤", "MY Speaking", "대화문 듣고 말하기"],
      [42, "writing1/", "📝", "MY Writing Tutor", "한국어를 영어로 쓰기"],
      [43, "pattern/", "🧱", "MY Pattern Writing", "문장 틀로 영작하기"],
      [44, "cinquain/", "🖼️", "MY Cinquain", "다섯 줄 영시 쓰고 전시하기"],
      [45, "cloze/", "🧷", "MY Cloze", "빈칸·문장 순서 활동"],
      [46, "listening/", "🎧", "MY Listening", "영어 듣기 유형·실전 연습"],
      [47, "board/", "📌", "MY Board", "모두의 담벼락 · 글 모아 전시하기"],
      [48, "mindmap/", "🗺️", "MY Mind Map", "생각 지도 · 함께 만드는 마인드맵"]],
    ["레벨·기초",
      [51, "level/", "🧭", "MY Level Test", "내 영어 레벨 알아보기"],
      [52, "vocab/", "🔠", "MY Vocab Test", "어휘 레벨 테스트"],
      [53, "grammartest/", "📐", "MY Grammar Test", "문법 레벨 테스트"],
      [54, "basic/", "🌱", "MY Basic Test", "기초 레벨 테스트"],
      [55, "steps/", "🪜", "MY Basic Steps", "기초 영어 단계 학습"],
      [56, "boost/", "🌿", "MY Basic Boost", "기초학력 다지기"]],
    ["다른 교과",
      [61, "history/", "🏛️", "MY History Museum", "역사 교과서 박물관"],
      [62, "historyexam/", "📜", "MY History Exam", "한국사능력검정 대비"],
      [63, "korvocab/", "🌲", "MY Korean Vocab Test", "말숲 · 한국어 어휘 테스트"],
      [64, "computerexam/", "💻", "MY Computer Exam", "컴활 2급 필기"],
      [65, "quizshow/", "🎭", "MY Quiz Show", "국어·문학 퀴즈쇼"]],
    ["퀴즈·퍼즐",
      [71, "brainup/", "💡", "MY Brain Up", "랜덤 상식 퀴즈"],
      [72, "puzzle/", "🔬", "MY Puzzle Lab", "두뇌 퍼즐 연구소"],
      [73, "quiz/", "👑", "Quiz Queens", "룰렛 상식 퀴즈"],
      [74, "quizbattle/", "⚔️", "MY Quiz Battle", "실시간 퀴즈 대결 (수업)"],
      [75, "wordchain/", "🚂", "MY Word Chain", "영어 끝말잇기 대결·연습"],
      [76, "wordsplash/", "🎨", "MY Word Splash", "함께 하는 워드서치·크로스워드"]],
    ["학급",
      [81, "classtoday/", "🪟", "MY Class Today", "우리 반 오늘 (알림장·시간표·급식)"],
      [82, "lunch/", "🍚", "오늘의 급식", "학교 급식 보기"],
      [83, "vote/", "🗳️", "MY Class Vote", "우리 반 선거 (학급 행사)"],
      [84, "manito/", "💌", "MY Manito", "비밀 친구 (학급 행사)"],
      [85, "rolling/", "💝", "MY Rolling Paper", "우리 반 롤링페이퍼 (학급 행사)"]]
  ];

  var hideWhen = script.getAttribute("data-hide-when") || "";
  var hideRe = null;
  try { hideRe = new RegExp(script.getAttribute("data-hide-hash") || "^#/(quiz|test|play|daily)"); } catch (e) {}

  var here = location.href.split("#")[0].split("?")[0];
  function isHere(path) { return here.indexOf(base + path) === 0; }

  var host = document.createElement("div");
  host.id = "my-apps-drawer";
  host.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;";
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  var css =
    ":host{all:initial}" +
    "*{box-sizing:border-box;font-family:Pretendard,'Malgun Gothic','Apple SD Gothic Neo',system-ui,sans-serif}" +
    ".tab{position:fixed;left:0;top:50%;transform:translateY(-50%);width:26px;min-height:64px;padding:8px 0;border:0;border-radius:0 12px 12px 0;" +
    "background:#1e3768;color:#e9c46a;font-weight:800;font-size:11px;line-height:1.25;letter-spacing:.04em;cursor:pointer;opacity:.72;" +
    "box-shadow:2px 2px 10px rgba(20,38,73,.3);writing-mode:vertical-rl;text-orientation:upright;touch-action:manipulation}" +
    ".tab:hover,.tab:focus-visible{opacity:1;outline:2px solid #e9c46a;outline-offset:1px}" +
    ".shade{position:fixed;inset:0;background:rgba(15,23,42,.45);opacity:0;pointer-events:none;transition:opacity .18s}" +
    ".panel{position:fixed;left:0;top:0;bottom:0;width:min(320px,86vw);background:#fbf7ef;color:#1f2937;transform:translateX(-102%);transition:transform .2s ease;" +
    "display:flex;flex-direction:column;padding-left:env(safe-area-inset-left,0px)}" +
    ".open .shade{opacity:1;pointer-events:auto}.open .panel{transform:none;box-shadow:6px 0 30px rgba(15,23,42,.3)}.open .tab{display:none}" +
    ".head{background:#1e3768;color:#fff;padding:16px 14px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    ".head b{font-size:17px;letter-spacing:-.01em}.head span{display:block;font-size:12px;color:#e9c46a;font-weight:600;margin-top:2px}" +
    ".x{width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;font-size:20px;cursor:pointer}" +
    ".x:focus-visible,a:focus-visible{outline:3px solid #e9c46a;outline-offset:-3px}" +
    ".top{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 12px 4px}" +
    ".top a{display:block;text-align:center;padding:11px 6px;border-radius:12px;background:#fff;border:1px solid #e8e1d2;color:#1e3768;font-weight:700;font-size:14px;text-decoration:none}" +
    ".find{padding:6px 12px 4px}.find input{width:100%;min-height:44px;padding:8px 14px;border:1px solid #cfc6b2;border-radius:12px;background:#fff;color:inherit;font-size:16px}" +
    ".find input:focus-visible{outline:3px solid #e9c46a;outline-offset:1px}.none{flex:1;margin:0;padding:18px;text-align:center;color:#6b7280;font-size:14px}[hidden]{display:none!important}" +
    ".g ul{list-style:none;margin:0;padding:0}.g h3{margin:12px 4px 2px;font-size:14px;color:#1e3768}.g h3 small{display:inline;margin-left:4px;font-size:12px;font-weight:600;color:#6b7280}" +
    ".list em{font-style:normal;font-weight:800;font-size:15px;width:24px;text-align:right;flex:none;color:#1e3768;font-variant-numeric:tabular-nums}.list a.now em{color:#e9c46a}" +
    ".list{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:6px 12px 10px;margin:0;list-style:none}" +
    ".list a{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 10px;border-radius:12px;color:inherit;text-decoration:none}" +
    ".list a:hover{background:#f1eadb}.list i{font-style:normal;font-size:22px;width:30px;text-align:center;flex:none}" +
    ".list b{display:block;font-size:15px}.list small{display:block;font-size:12px;color:#6b7280;margin-top:1px}" +
    ".list a.now{background:#1e3768;color:#fff}.list a.now small{color:#e9c46a}" +
    ".foot{padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid #e8e1d2;font-size:12px;color:#6b7280}.foot a{color:#1e3768}" +
    ".hide .tab{display:none}" +
    "@media print{.tab,.shade,.panel{display:none!important}}" +
    "@media (prefers-reduced-motion:reduce){.panel,.shade{transition:none}}";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var items = GROUPS.map(function (g, n) {
    return '<li class="g"><h3>' + esc(g[0]) + " <small>" + (n ? n + "0번대" : "1~9번") + "</small></h3><ul>" + g.slice(1).map(function (a) {
      var now = isHere(a[1]);
      return '<li data-no="' + a[0] + '" data-q="' + esc((a[3] + " " + a[4]).toLowerCase()) + '"><a href="' + esc(base + a[1]) + '"' + (now ? ' class="now" aria-current="page"' : "") +
        "><em>" + a[0] + '</em><i aria-hidden="true">' + a[2] + "</i><span><b>" + esc(a[3]) + "</b><small>" + (now ? "지금 여기" : esc(a[4])) + "</small></span></a></li>";
    }).join("") + "</ul></li>";
  }).join("");

  root.innerHTML = "<style>" + css + "</style>" +
    '<div class="wrap">' +
    '<button class="tab" type="button" aria-label="MY 다른 앱 열기" aria-expanded="false">MY</button>' +
    '<div class="shade"></div>' +
    '<nav class="panel" aria-label="MY 앱 목록" aria-hidden="true">' +
    '<div class="head"><div><b>MY Apps</b><span>MYeVerse 앱 모음</span></div><button class="x" type="button" aria-label="닫기">×</button></div>' +
    '<div class="top"><a href="' + esc(base) + '">🏠 처음 화면</a><a href="' + esc(base + "me/") + '">🗺️ 내 기록</a></div>' +
    '<div class="find"><input type="search" placeholder="번호나 이름 (예: 22, 단어)" aria-label="번호나 이름으로 앱 찾기" autocomplete="off" enterkeyhint="go"></div>' +
    '<ul class="list">' + items + '</ul><p class="none" hidden>찾는 앱이 없어요.</p>' +
    '<div class="foot">MYeVerse · <a href="' + esc(base + "privacy.html") + '">개인정보처리방침</a></div></nav></div>';

  var wrap = root.querySelector(".wrap");
  var tab = root.querySelector(".tab");
  var panel = root.querySelector(".panel");
  var closeBtn = root.querySelector(".x");

  function setOpen(on) {
    wrap.classList.toggle("open", on);
    tab.setAttribute("aria-expanded", on ? "true" : "false");
    panel.setAttribute("aria-hidden", on ? "false" : "true");
    if ("inert" in panel) panel.inert = !on;
    if (on) closeBtn.focus(); else if (!wrap.classList.contains("hide")) tab.focus();
  }
  function refresh() {
    var hide = !!document.fullscreenElement || !!(hideRe && hideRe.test(location.hash || "")) || !!(hideWhen && document.querySelector(hideWhen));
    wrap.classList.toggle("hide", hide);
    if (hide && wrap.classList.contains("open")) setOpen(false);
  }

  tab.addEventListener("click", function () { setOpen(true); });
  closeBtn.addEventListener("click", function () { setOpen(false); });
  root.querySelector(".shade").addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && wrap.classList.contains("open")) setOpen(false); });
  // 번호나 이름으로 찾기 (첫 페이지 검색과 같은 규칙). 하나만 남으면 Enter로 열려요.
  var find = root.querySelector(".find input"), list = root.querySelector(".list"), none = root.querySelector(".none");
  var rows = [].slice.call(root.querySelectorAll("li[data-no]"));
  function filter() {
    var v = find.value.trim().toLowerCase(), m = v.match(/^(\d{1,2})\s*번?$/), no = m && String(Number(m[1]));
    var hit = function (li) { var x = li.getAttribute("data-no"); return x === no || (m[1].length === 1 && x.length === 2 && x.charAt(0) === no); };
    var num = m && rows.some(hit), words = v.split(/\s+/).filter(Boolean);
    rows.forEach(function (li) { li.hidden = num ? !hit(li) : !words.every(function (w) { return li.getAttribute("data-q").indexOf(w) >= 0; }); });
    [].forEach.call(root.querySelectorAll(".g"), function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
    none.hidden = !!root.querySelector(".g:not([hidden])"); list.hidden = !none.hidden; list.scrollTop = 0;
  }
  find.addEventListener("input", filter);
  find.addEventListener("keydown", function (e) {
    if (e.key === "Escape") return; // 닫기는 아래 document 에서 해요
    e.stopPropagation(); // 숫자를 써도 앱이 답을 고른 것으로 여기지 않게 해요
    var left = rows.filter(function (li) { return !li.hidden; });
    if (e.key === "Enter" && !e.isComposing && find.value.trim() && left.length === 1) left[0].querySelector("a").click();
  });
  window.addEventListener("hashchange", refresh);
  document.addEventListener("fullscreenchange", refresh);
  if (hideWhen && window.MutationObserver) {
    var waiting = false;
    new MutationObserver(function () {
      if (waiting) return;
      waiting = true;
      setTimeout(function () { waiting = false; refresh(); }, 60);
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
  }

  function mount() {
    document.body.appendChild(host);
    if ("inert" in panel) panel.inert = true;
    refresh();
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
