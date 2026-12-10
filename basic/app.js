// MY Basic Test — 화면 (로그인 · 시험 진행 · 결과 보고서 · 교사 화면)
// 평가 계산은 engine.js, 문항은 bank.js 에 있어요. 기록은 Supabase bt_attempts 에 저장해요.
// 로그인·관리자 확인·저장 방식은 MY Level Test(level/app.js)와 같아요.
(function () {
  "use strict";
  var GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  var SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  var SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
  // 로그인 없는 체험 모드(?demo=1). 배포할 때는 꺼 둬요. (미리보기 페이지는 window.BT_FORCE_DEMO 로 켜요)
  var DEMO_ENABLED = false;
  var DEMO = !!window.BT_FORCE_DEMO || (DEMO_ENABLED && new URLSearchParams(location.search).has("demo"));
  var BANK = window.BT_BANK, BT = window.BT, BY = BT.byId(BANK);
  var DAY = 864e5, KST = 9 * 3600e3;

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function low(s) { return String(s || "").toLowerCase().trim(); }
  function kday(ms) { return new Date(ms + KST).toISOString().slice(0, 10); }
  function fmtDate(t) { var d = new Date(Date.parse(t) + KST).toISOString(); return d.slice(0, 10).replace(/-/g, ".") + " " + d.slice(11, 16); }
  function lget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var toastT;
  function toast(m) { var el = $("#toast"); el.textContent = m; el.classList.remove("hidden"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.add("hidden"); }, 3200); }
  function mmss(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + "분 " + String(sec % 60).padStart(2, "0") + "초"; }
  function num(n) { return Number(n || 0).toLocaleString("ko-KR"); }

  // ======================================================================
  //  레벨 설명 (세분 8단계)
  // ======================================================================
  var LVINFO = {
    S0: { stage: "🌰 알파벳 익히기", color: "#a58a5c", can: ["알파벳 글자를 일부 알아요.", "대문자와 소문자, 알파벳 순서는 아직 헷갈려요."], next: "알파벳 26자의 대문자·소문자 짝과 순서를 먼저 익혀요. 하루 5글자씩 쓰고 읽어 보세요." },
    P1: { stage: "🌱 소리와 글자", color: "#8fb35a", can: ["알파벳은 대부분 알아요.", "글자가 내는 소리(b-ㅂ, s-ㅅ)를 익히는 중이에요."], next: "cat, pen, map처럼 세 글자 단어를 소리 내어 읽는 연습(파닉스)을 해요." },
    P2: { stage: "🌿 낱말 읽기", color: "#5fa868", can: ["쉬운 낱말을 소리 내어 읽을 수 있어요.", "dog, apple 같은 그림 낱말을 알아요."], next: "I, he, the, they 같은 자주 쓰는 단어(사이트워드)와 sh·ch 소리를 익혀요." },
    P3: { stage: "🍀 쉬운 문장", color: "#3f9a76", can: ["‘I like apples.’ 같은 짧은 문장의 뜻을 알아요.", "생활 속 기초 낱말을 꽤 많이 알아요."], next: "be동사·일반동사 문장을 익히고, 그림이 많은 쉬운 그림책을 읽어 보세요." },
    A1L: { stage: "📗 짧은 글 읽기 1", color: "#2f8f9d", can: ["두세 문장으로 된 짧은 글에서 쉬운 정보를 찾아요.", "현재시제 문장을 대체로 이해해요."], next: "짧은 글을 읽고 누가·무엇을·어디서를 찾는 연습을 해요." },
    A1M: { stage: "📘 짧은 글 읽기 2", color: "#2d6fa0", can: ["안내문·짧은 이야기에서 필요한 정보를 찾아요.", "과거형(went, was)을 조금씩 이해해요."], next: "과거시제와 대명사(his, her, their)를 익히고 리더스북을 꾸준히 읽어요." },
    A1H: { stage: "📙 짧은 글 읽기 3", color: "#2d5291", can: ["짧은 글의 주제와 까닭을 파악하기 시작해요.", "기초 문법을 대부분 알고 있어요."], next: "비교급·접속사를 익히고, MY Level Test로 정규 레벨을 확인해 보세요." },
    A2: { stage: "🚀 정규 과정으로", color: "#6a3fa0", can: ["기초 테스트 범위를 넘어섰어요.", "영어 기초가 잘 갖춰져 있어요."], next: "MY Level Test(정규 레벨 테스트)로 더 정확한 레벨을 확인하세요." }
  };
  var STRAND_TIP = {
    alpha: "알파벳 노래와 함께 대문자·소문자 카드 짝 맞추기, b·d·p·q처럼 헷갈리는 글자 구별하기",
    phonics: "글자 소리(a-애, e-에, i-이) 익히고 cat·pen·sit 같은 3글자 단어 소리 내어 읽기, sh·ch·ee 같은 이중 글자 익히기",
    sight: "Dolch 사이트워드(I, the, he, they, was, saw) 카드를 매일 10개씩 보고 바로 읽기",
    vocab: "그림 단어 카드로 동물·음식·색·요일·날씨 같은 생활 낱말 익히기",
    read: "한 줄 문장 → 세 줄 글 순서로 소리 내어 읽고, 누가·무엇을·어디서 찾기",
    gram: "I am / You are / He is, 복수형 -s, 일반동사 3인칭 -s 문장을 패턴으로 익히기"
  };
  var BAND_KO = { ok: "숙달", mid: "발달 중", low: "집중 지도" };
  function lvColor(code) { return (LVINFO[code] || LVINFO.P2).color; }
  function lvLabel(code) { return BT.levelByCode(code).label; }
  function lvPill(code, label) { return '<span class="lv" style="--c:' + lvColor(code) + '">' + esc(label || lvLabel(code)) + "</span>"; }

  // ======================================================================
  //  저장소: Supabase (실제) / localStorage (체험)
  // ======================================================================
  var sb = null;
  function client() { return sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } })); }
  function all(make) {
    var out = [];
    function page(from) {
      return make().range(from, from + 999).then(function (r) {
        if (r.error) throw r.error;
        out = out.concat(r.data || []);
        return (r.data || []).length < 1000 ? out : page(from + 1000);
      });
    }
    return page(0);
  }
  var DEF_SET = { open: true, retake_days: 30, allow_external: false, item_b: {}, unlock: {} };
  var COLS = "id,email,started_at,finished_at,duration_sec,level,theta,lexile,ar,strands,flags,result";
  var real = {
    settings: function () {
      return client().from("bt_settings").select("key,value").then(function (r) {
        if (r.error) throw r.error;
        var s = JSON.parse(JSON.stringify(DEF_SET)); (r.data || []).forEach(function (x) { s[x.key] = x.value; }); return s;
      }).then(function (s) {
        // 재응시 허용 명단(unlock)은 관리자만 읽어요. 학생은 자기 허용 시각만 서버에 물어봐요 (2026-12-10)
        if (state.admin || !state.email) return s;
        return client().rpc("bt_my_unlock").then(function (r) {
          s.unlock = {};
          if (!r.error && r.data) s.unlock[String(state.email).toLowerCase()] = r.data;
          return s;
        }, function () { return s; });
      });
    },
    setSetting: function (k, v) { return client().from("bt_settings").upsert({ key: k, value: v }).then(function (r) { if (r.error) throw r.error; }); },
    mine: function () { return client().from("bt_attempts").select(COLS).eq("email", state.email).order("finished_at", { ascending: false }).then(function (r) { if (r.error) throw r.error; return r.data || []; }); },
    save: function (row) { return client().from("bt_attempts").insert(row).select(COLS).single().then(function (r) { if (r.error) throw r.error; return r.data; }); },
    allAttempts: function (withResp) { return all(function () { return client().from("bt_attempts").select(COLS + (withResp ? ",responses" : "")).order("finished_at", { ascending: false }); }); },
    del: function (id) { return client().from("bt_attempts").delete().eq("id", id).then(function (r) { if (r.error) throw r.error; }); },
    roster: function () { return client().from("roster").select("email,name,grade,class_no,student_no").range(0, 4999).then(function (r) { if (r.error) throw r.error; return r.data || []; }); },
    // MY Level Test 결과 (교사만 읽을 수 있어요) → 기초 테스트 대상 학생 찾기
    levelTests: function () { return all(function () { return client().from("lt_attempts").select("email,finished_at,overall_cefr,overall_sub,overall_theta,lexile").order("finished_at", { ascending: false }); }); }
  };
  var demo = {
    settings: function () { return Promise.resolve(Object.assign({}, DEF_SET, lget("bt.demo.set", {}))); },
    setSetting: function (k, v) { var s = lget("bt.demo.set", {}); s[k] = v; lset("bt.demo.set", s); return Promise.resolve(); },
    mine: function () { return Promise.resolve(demoAll().filter(function (a) { return a.email === state.email; })); },
    save: function (row) { var a = lget("bt.demo.mine", []); row.id = Date.now(); row.finished_at = new Date().toISOString(); a.unshift(row); lset("bt.demo.mine", a); return Promise.resolve(row); },
    allAttempts: function () { return Promise.resolve(demoAll()); },
    del: function (id) { lset("bt.demo.mine", lget("bt.demo.mine", []).filter(function (a) { return a.id !== id; })); demoCache = null; return Promise.resolve(); },
    roster: function () { return Promise.resolve(demoRoster()); },
    levelTests: function () { demoAll(); return Promise.resolve(demoLT); }
  };
  var store = DEMO ? demo : real;

  // 체험 모드: 가상 학생 40명. 레벨 테스트에서 낮게 나온 학생들이 실제 알고리즘으로 기초 테스트를 본 결과를 만들어요
  var demoCache = null, demoLT = [];
  function demoRoster() {
    var a = [], names = ["김하은", "이서윤", "박지우", "최수아", "정하린", "강예린", "조서연", "윤지아", "장민서", "임채원", "한유나", "오다인", "서가은", "신예서", "권소율", "황지민", "안나연", "송하율", "류은서", "홍시은"];
    for (var c = 1; c <= 2; c++) for (var n = 1; n <= 20; n++) a.push({ email: "202610" + c + String(n).padStart(2, "0") + "@smy.ms.kr", name: names[(n + c * 7) % 20], grade: 1, class_no: c, student_no: n });
    a.push({ email: "202610199@smy.ms.kr", name: "나(체험)", grade: 1, class_no: 1, student_no: 99 });
    return a;
  }
  function demoAll() {
    if (!demoCache) {
      var rnd = BT.rng(20261202), out = [], lt = [];
      demoRoster().forEach(function (p, i) {
        if (p.student_no === 99) return;
        var th = -6 + 6.5 * Math.pow(rnd(), 0.8) + (p.class_no === 2 ? 0.2 : 0);
        var t = Date.now() - Math.floor(rnd() * 9) * DAY - Math.floor(rnd() * 6e6);
        var ltTh = th + (rnd() - 0.5) * 0.6, ltCefr = ltTh < -2 ? "A0" : ltTh < -1 ? "A1" : ltTh < 0 ? "A2" : "B1";
        var lo = { A0: -3, A1: -2, A2: -1, B1: 0 }[ltCefr], pos = Math.max(0, Math.min(0.99, ltTh - lo));
        lt.push({ email: p.email, finished_at: new Date(t - 20 * DAY).toISOString(), overall_cefr: ltCefr, overall_sub: pos < 1 / 3 ? "하" : pos < 2 / 3 ? "중" : "상", overall_theta: Math.round(ltTh * 100) / 100, lexile: BT.lexileOf(ltTh) });
        if (th > -1.2 || rnd() < 0.12) return;
        var S = simulate(th, rnd), R = BT.finalize(S, BANK);
        out.push(rowFrom(p.email, S, R, new Date(t - (420 + rnd() * 360) * 1000).toISOString(), new Date(t).toISOString(), i + 1));
      });
      demoCache = out; demoLT = lt;
    }
    return lget("bt.demo.mine", []).concat(demoCache);
  }
  function simulate(th, rnd) {
    var S = newSession(Math.floor(rnd() * 1e9)), it;
    while ((it = BT.nextItem(S, BANK, rnd))) {
      var ok = rnd() < BT.P(th, it.b);
      S.resp.push({ id: it.id, s: it.s, b: it.b, ok: ok, dk: !ok && rnd() < 0.5 ? true : undefined, ms: 3000 + rnd() * 9000, p: it.p ? 1 : undefined, big: it.big || it.emo ? 1 : undefined });
    }
    return S;
  }

  // ======================================================================
  //  상태 · 로그인
  // ======================================================================
  var state = { email: "", uid: "", admin: false, settings: DEF_SET, mine: [], ready: false, missing: false, tTab: lget("bt.tTab", "target"), tClass: lget("bt.tClass", "") };

  function showLogin(msg) {
    $("#main").innerHTML = '<div class="card center login"><div class="hero-ico">🌱</div><h2>영어, 어디서부터 시작하면 좋을까?</h2>' +
      '<p class="muted">알파벳부터 짧은 글 읽기까지 6가지를 살펴봐요.<br>10~15분이면 끝나고, 어려우면 <b>“잘 모르겠어요”</b>를 눌러도 괜찮아요.</p>' +
      '<div class="chips"><span>알파벳</span><span>파닉스</span><span>사이트워드</span><span>그림 어휘</span><span>문장 읽기</span><span>기초 문법</span></div>' +
      (msg ? '<p class="err">' + esc(msg) + "</p>" : "") +
      '<div id="gsi" style="display:flex;justify-content:center;margin-top:12px"></div>' +
      '<p class="small muted" style="margin-top:14px">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.' + (DEMO_ENABLED ? ' · <a href="?demo=1">체험해 보기</a>' : "") + "</p></div>";
    (function draw() {
      if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: function (r) {
        client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(function (res) {
          if (res.error) return showLogin("로그인하지 못했어요: " + res.error.message);
          boot();
        });
      } });
      google.accounts.id.renderButton($("#gsi"), { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
    })();
  }

  function boot() {
    if (DEMO) {
      state.email = "202610199@smy.ms.kr"; state.admin = true;
      $("#banner").innerHTML = '<div class="demo-banner">🧪 체험판이에요. 로그인 없이 학생 화면과 교사 화면을 모두 볼 수 있어요. 기록은 이 기기에만 저장되고, 교사 화면에는 가상 학생 40명의 결과가 보여요.</div>';
      $("#tLink").classList.remove("hidden");
      return loadData();
    }
    client().auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) return showLogin();
      state.email = low(s.user.email); state.uid = s.user.id;
      $("#out").classList.remove("hidden");
      $("#out").onclick = function () { client().auth.signOut().then(function () { location.hash = ""; location.reload(); }); };
      return client().rpc("is_admin").then(function (a) {
        state.admin = !!a.data;
        if (state.admin) $("#tLink").classList.remove("hidden");
        return loadData();
      });
    });
  }
  function loadData() {
    return store.settings().then(function (s) {
      state.settings = s;
      return store.mine().then(function (m) { state.mine = m; });
    }).then(function () { state.ready = true; state.missing = false; })
      .catch(function (e) { console.warn(e); state.ready = true; state.missing = true; state.err = e.message; })
      .then(function () {
        var school = state.email.endsWith("@smy.ms.kr");
        if (!DEMO && !school && !state.admin && !(state.settings.allow_external === true || state.settings.allow_external === "true")) {
          return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
        }
        route();
      });
  }
  function itemB() { return state.settings.item_b || {}; }

  // ======================================================================
  //  화면 이동
  // ======================================================================
  window.addEventListener("hashchange", route);
  function route() {
    if (!state.ready) return;
    clearInterval(clockT);
    window.scrollTo(0, 0);
    var h = location.hash.replace(/^#\/?/, "").split("/");
    if (state.missing) return viewMissing();
    if (h[0] === "test") return viewTest();
    if (h[0] === "result") return viewMyResult(h[1]);
    if (h[0] === "about") return viewAbout();
    if (h[0] === "teacher" && state.admin) {
      if (h[1] === "student" && h[2]) return viewStudent(decodeURIComponent(h[2]));
      return viewTeacher();
    }
    viewHome();
  }
  function viewMissing() {
    $("#main").innerHTML = state.admin
      ? '<div class="card"><h2>처음 한 번만 설정해 주세요 🛠️</h2><p>Supabase에 기초 레벨 테스트 표가 아직 없어요. <b>SQL Editor</b>에서 <code>basic/supabase_basic.sql</code> 내용을 붙여 넣고 <b>Run</b>을 눌러 주세요.</p><p class="small muted">' + esc(state.err || "") + "</p></div>"
      : '<div class="card center"><h2>곧 열려요 🛠️</h2><p class="muted">선생님이 기초 레벨 테스트를 준비하고 있어요.</p></div>';
  }

  // ---------- 학생 홈 ----------
  function sessKey() { return "bt.session." + state.email; }
  function nextAllowedAt(email, lastIso) {
    var days = +state.settings.retake_days || 0;
    if (!lastIso || days <= 0) return 0;
    var un = (state.settings.unlock || {})[low(email)];
    if (un && Date.parse(un) > Date.parse(lastIso)) return 0;
    var next = Date.parse(lastIso) + days * DAY;
    return next > Date.now() ? next : 0;
  }
  function canStart() {
    if (state.admin) return { ok: true };
    var s = state.settings;
    if (s.open === false || s.open === "false") return { ok: false, msg: "지금은 기초 레벨 테스트가 닫혀 있어요. 선생님이 열어 주시면 볼 수 있어요." };
    var last = state.mine[0], next = last ? nextAllowedAt(state.email, last.finished_at) : 0;
    if (next) return { ok: false, msg: "다음 응시는 " + kday(next).replace(/-/g, ".") + "부터 할 수 있어요. (재응시 간격 " + s.retake_days + "일)" };
    return { ok: true };
  }
  function viewHome() {
    var sess = lget(sessKey(), null), last = state.mine[0], cs = canStart();
    if (sess && Date.now() - sess.startedAt > 2 * DAY) { lset(sessKey(), null); sess = null; }
    var html = "";
    var pend = lget("bt.pending." + state.email, null);
    if (pend) html += '<div class="card warn-card"><b>⚠️ 저장되지 않은 결과가 있어요.</b> 인터넷이 끊겼을 때 끝낸 시험이에요. <button class="btn sm navy" id="retrySave">다시 저장</button></div>';
    html += '<div class="card intro">' +
      '<h2>🌱 기초 레벨 테스트</h2><p class="muted">영어를 어디서부터 시작하면 좋을지 찾아 주는 시험이에요. 점수를 매기려는 게 아니라, <b>내가 이미 아는 것과 이제 배울 것</b>을 알려 줘요. 내 답에 따라 문제가 쉬워지거나 어려워져요.</p>' +
      '<div class="strand-steps">' + BANK.strands.map(function (s, i) { return '<div class="sstep"><span class="sico">' + s.ico + '</span><div><b>' + (i + 1) + ". " + esc(s.name) + '</b><small>' + esc(s.desc) + "</small></div></div>"; }).join("") + "</div>" +
      '<ul class="tips"><li>모르는 문제는 찍지 말고 <b>“잘 모르겠어요”</b>를 눌러요. 그게 더 정확해요.</li><li>어려운 부분이 나오면 시험이 알아서 짧게 끝내 줘요. 걱정하지 마세요.</li><li>사전·번역기 없이 혼자 풀어요. 중간에 나가도 이어서 할 수 있어요.</li></ul>' +
      '<div class="row-btns">' +
      (sess ? '<a class="btn navy big" href="#/test">▶ 이어서 하기</a><button class="btn" id="restart">처음부터 다시</button>'
        : cs.ok ? '<a class="btn navy big" href="#/test">▶ 시작하기</a>' : '<p class="note">' + esc(cs.msg) + "</p>") +
      '<a class="btn" href="#/about">평가 방법 알아보기</a></div></div>';
    if (last) {
      var R = last.result;
      html += '<div class="card"><h2>내 최근 결과 <span class="small muted">' + fmtDate(last.finished_at) + "</span></h2>" + miniSummary(R) +
        '<div class="row-btns"><a class="btn gold" href="#/result/' + last.id + '">📄 결과 보고서 보기</a><a class="btn navy" href="../steps/">🪜 MY Basic Steps로 공부하기</a></div></div>';
    }
    if (state.mine.length > 1) html += '<div class="card"><h2>📈 나의 성장 기록</h2>' + growth(state.mine) + "</div>";
    $("#main").innerHTML = html;
    if ($("#restart")) $("#restart").onclick = function () { if (confirm("지금까지 푼 것을 지우고 처음부터 다시 할까요?")) { lset(sessKey(), null); if (cs.ok) location.hash = "#/test"; else viewHome(); } };
    if ($("#retrySave")) $("#retrySave").onclick = function () { saveRow(pend); };
  }
  function miniSummary(R) {
    return '<div class="mini">' +
      '<div><span>기초 레벨</span>' + lvPill(R.level, R.label) + "</div>" +
      "<div><span>Lexile</span><b>" + esc(R.level === "S0" ? "읽기 준비" : R.lexLabel) + "</b></div>" +
      "<div><span>AR</span><b>" + R.ar.toFixed(1) + "</b></div>" +
      "<div><span>먼저 연습할 것</span><b class=\"sm-b\">" + esc(R.focus ? strandName(R.focus) : "정규 과정") + "</b></div></div>";
  }
  function strandName(id) { var s = BANK.strands.filter(function (x) { return x.id === id; })[0]; return s ? s.ico + " " + s.name : id; }
  var LADDER = BT.LEVELS.map(function (l) { return l.code; });
  function growth(list) {
    var rows = list.slice(0, 8).reverse().map(function (a) {
      var i = LADDER.indexOf(a.level), pct = Math.max(6, Math.round((i + 1) / LADDER.length * 100));
      return '<div class="g-row"><span class="small muted">' + fmtDate(a.finished_at).slice(0, 10) + '</span><div class="g-bar"><i style="width:' + pct + "%;background:" + lvColor(a.level) + '"></i></div><span>' + lvPill(a.level) + '</span><span class="small">' + esc(a.result ? a.result.lexLabel : BT.lexLabel(a.lexile)) + "</span></div>";
    }).join("");
    return '<div class="growth">' + rows + "</div>";
  }

  // ======================================================================
  //  시험 진행
  // ======================================================================
  function newSession(seed) { return { v: 1, seed: seed, n: 0, startedAt: Date.now(), part: "intro", si: 0, resp: [], cur: null, seen: "" }; }
  function sRnd(S) { S.n = (S.n || 0) + 1; return BT.rng(S.seed + S.n * 7919); }
  var S = null, clockT = null, shownAt = 0, picked = null;
  function persist() { lset(sessKey(), S); }
  function viewTest() {
    S = lget(sessKey(), null);
    if (!S) {
      var cs = canStart();
      if (!cs.ok) { toast(cs.msg); location.hash = "#/"; return; }
      S = newSession(Math.floor(Math.random() * 1e9)); persist();
    }
    renderStep();
    clockT = setInterval(function () { var el = $("#clock"); if (el) el.textContent = "⏱ " + mmss((Date.now() - S.startedAt) / 1000); }, 1000);
  }
  function frame(strand, body) {
    var si = BT.ORDER.indexOf(strand), info = BANK.strands[si] || BANK.strands[0];
    var dots = BANK.strands.map(function (s, i) { return '<i class="' + (i < si ? "done" : i === si ? "on" : "") + '" title="' + esc(s.name) + '">' + s.ico + "</i>"; }).join("");
    return '<div class="testbar"><div class="tb-top"><span class="part">' + info.ico + " " + esc(info.name) + '</span><span id="clock" class="small muted">⏱ ' + mmss((Date.now() - S.startedAt) / 1000) + '</span><a class="small" href="#/">잠시 멈추기</a></div>' +
      '<div class="sdots">' + dots + "</div></div>" + body;
  }
  function renderStep() {
    picked = null; shownAt = Date.now();
    if (S.part === "intro") {
      $("#main").innerHTML = '<div class="card center intro-card"><div class="hero-ico">🌱</div><h2>준비됐나요?</h2><p class="muted">6가지 영역을 차례로 풀어요. 문제마다 <b>한국어 설명</b>이 있어요.<br>정답을 고르고 <b>다음 →</b>을 눌러요. 모르면 <b>잘 모르겠어요</b>를 눌러요.<br>어려운 영역은 시험이 알아서 일찍 끝내 줘요.</p><button class="btn navy big" id="go">시작 →</button></div>';
      $("#go").onclick = function () { S.part = "q"; persist(); renderStep(); };
      return;
    }
    if (S.part === "done") return finish();
    var cur = S.cur;
    if (!cur) {
      var it = BT.nextItem(S, BANK, sRnd(S), itemB());
      if (!it) { S.part = "done"; persist(); return renderStep(); }
      cur = S.cur = { id: it.id, order: BT.arrange(S, sRnd(S)) }; persist();
    }
    var item = BY[cur.id];
    if (S.seen !== item.s) return strandIntro(item.s);
    renderItem(item, cur);
  }
  function strandIntro(s) {
    var si = BT.ORDER.indexOf(s), info = BANK.strands[si];
    var cheer = si === 0 ? "첫 번째 영역이에요." : ["좋아요! 다음 영역으로 가요.", "잘하고 있어요!", "절반을 넘었어요.", "거의 다 왔어요!", "마지막 영역이에요. 힘내요!"][Math.min(4, si - 1)];
    $("#main").innerHTML = frame(s, '<div class="card center intro-card"><div class="stepno">' + (si + 1) + '</div><div class="hero-ico">' + info.ico + "</div><h2>" + esc(info.name) + '</h2><p class="muted">' + esc(cheer) + "<br>" + esc(info.desc) + '</p><button class="btn navy big" id="go">시작 →</button></div>');
    $("#go").onclick = function () { S.seen = s; persist(); renderStep(); };
  }
  function renderItem(item, cur) {
    var n = S.resp.length + 1;
    var show = "";
    if (item.p) show += '<article class="card passage mini-p"><div class="ptext">' + esc(BANK.passages[item.p]) + "</div></article>";
    if (item.show) {
      var cls = item.emoShow ? "show emo" : item.big ? "show big" : item.p ? "show quote" : "show";
      show += '<div class="' + cls + '">' + esc(item.show).replace("___", '<span class="blank">　　　</span>') + "</div>";
    }
    if (item.sub) show += '<p class="center-t muted">' + esc(item.sub) + "</p>";
    $("#main").innerHTML = frame(item.s, '<div class="card qcard"><div class="q-head"><h2>' + esc(item.k) + '</h2><span class="pill">' + n + "번</span></div>" + show +
      optsHtml(item, cur.order) + '<div class="row-btns end"><button class="btn" id="dk">🤔 잘 모르겠어요</button><button class="btn navy big" id="next" disabled>다음 →</button></div></div>');
    var opts = $$(".opt");
    function sel(k) { picked = k; opts.forEach(function (b) { b.classList.toggle("on", +b.getAttribute("data-k") === k); }); $("#next").disabled = false; }
    function done(choice, dk) {
      S.resp.push({ id: item.id, s: item.s, b: BT.itemB(item, itemB()), ok: choice === item.a, dk: dk || undefined, c: choice, pos: cur.order.indexOf(item.a), ms: Date.now() - shownAt, p: item.p ? 1 : undefined, big: item.big || item.emo ? 1 : undefined });
      S.cur = null; persist(); renderStep();
    }
    opts.forEach(function (b) { b.onclick = function () { sel(+b.getAttribute("data-k")); }; });
    $("#next").onclick = function () { if (picked != null) done(picked, false); };
    $("#dk").onclick = function () { done(-1, true); };
    keyOpts(function (pos) { if (cur.order[pos] != null) sel(cur.order[pos]); }, function () { if (picked != null) done(picked, false); });
  }
  function optsHtml(item, order) {
    var cls = item.emo ? "opts emo" : item.big ? "opts big" : (item.o.some(function (o) { return o.length > 14; }) ? "opts one" : "opts");
    return '<div class="' + cls + '">' + order.map(function (k, pos) { return '<button class="opt" data-k="' + k + '"><span class="key">' + (pos + 1) + '</span><span class="t">' + esc(item.o[k]) + "</span></button>"; }).join("") + "</div>";
  }
  var keyH = null;
  function keyOpts(onNum, onEnter) {
    if (keyH) document.removeEventListener("keydown", keyH);
    keyH = function (e) {
      if (!/^#\/test/.test(location.hash)) return;
      if (e.key >= "1" && e.key <= "4") onNum(+e.key - 1);
      else if (e.key === "Enter" && onEnter) onEnter();
    };
    document.addEventListener("keydown", keyH);
  }
  // ---- 끝: 채점·저장 ----
  function rowFrom(email, S2, R, startedIso, finishedIso, id) {
    var st = {}; R.strands.forEach(function (x) { st[x.id] = x.pct; });
    return { id: id, email: email, started_at: startedIso, finished_at: finishedIso,
      duration_sec: Math.round((Date.parse(finishedIso || new Date().toISOString()) - Date.parse(startedIso)) / 1000),
      level: R.level, theta: R.theta, lexile: R.lexile, ar: R.ar, strands: st, flags: R.flags, result: R,
      responses: S2.resp };
  }
  function finish() {
    clearInterval(clockT);
    var R = BT.finalize(S, BANK, itemB());
    var row = rowFrom(state.email, S, R, new Date(S.startedAt).toISOString(), new Date().toISOString());
    delete row.id; delete row.finished_at;
    $("#main").innerHTML = '<div class="card center"><div class="hero-ico spin">🌱</div><h2>수고했어요! 결과를 계산하고 있어요…</h2><p class="muted">' + R.items + "문항의 답으로 나의 출발점을 찾는 중이에요.</p></div>";
    lset("bt.pending." + state.email, row); lset(sessKey(), null);
    setTimeout(function () { saveRow(row); }, 700);
  }
  function saveRow(row) {
    store.save(row).then(function (saved) {
      lset("bt.pending." + state.email, null);
      state.mine.unshift(saved);
      location.hash = "#/result/" + saved.id;
    }).catch(function (e) {
      var m = String(e.message || e);
      if (/BT_COOLDOWN|BT_CLOSED/.test(m)) { lset("bt.pending." + state.email, null); toast(/CLOSED/.test(m) ? "테스트가 닫혀 있어 저장하지 않았어요." : "재응시 간격이 지나지 않아 저장하지 않았어요."); }
      else toast("저장하지 못했어요. 인터넷을 확인하고 홈에서 ‘다시 저장’을 눌러 주세요.");
      showResult(row.result, { date: new Date().toISOString(), unsaved: true });
    });
  }

  // ======================================================================
  //  결과 보고서
  // ======================================================================
  function viewMyResult(id) {
    var a = state.mine.filter(function (x) { return String(x.id) === String(id); })[0] || state.mine[0];
    if (!a) { location.hash = "#/"; return; }
    showResult(a.result, { date: a.finished_at, dur: a.duration_sec, own: true });
  }
  function ladder(code) {
    var idx = LADDER.indexOf(code);
    return '<div class="bladder">' + BT.LEVELS.map(function (l, i) {
      return '<div class="bstep' + (i === idx ? " me" : i < idx ? " past" : "") + '" style="--c:' + lvColor(l.code) + '"><i></i><span>' + esc(l.label.replace("알파벳 단계", "알파벳")) + "</span>" + (i === idx ? "<b>나</b>" : "") + "</div>";
    }).join("") + "</div>";
  }
  function showResult(R, meta) {
    meta = meta || {};
    var info = LVINFO[R.level] || LVINFO.P2;
    var warn = [];
    if (R.flags.indexOf("rapid") >= 0) warn.push("너무 빨리 고른 답이 많았어요. 그런 답은 계산에서 뺐지만, 결과가 실제 실력과 다를 수 있어요.");
    if (R.flags.indexOf("many_dk") >= 0) warn.push("‘잘 모르겠어요’가 많았어요. 지금은 알파벳·소리부터 천천히 다지면 돼요.");
    var focus = R.focus ? R.strands.filter(function (x) { return x.id === R.focus; })[0] : null;
    var html = '<div class="report">' +
      '<div class="card rep-hero" style="--c:' + info.color + '">' +
      '<div class="rh-top"><div><p class="small muted">' + (meta.date ? fmtDate(meta.date) : "") + (meta.dur ? " · " + mmss(meta.dur) : "") + (meta.name ? " · " + esc(meta.name) : "") + '</p><h2>나의 영어 출발점</h2></div>' +
      '<img src="../assets/myeverse/logo.svg" alt="" width="44" height="44" onerror="this.remove()"></div>' +
      '<div class="big-lv"><span class="code">' + esc(R.label) + '</span><div><b>' + esc(info.stage) + '</b><p class="small">CEFR ' + esc(R.cefr) + " 기준 세분 레벨 · 가능 범위 " + esc(R.range[0] === R.range[1] ? R.range[0] : R.range[0] + " ~ " + R.range[1]) + "</p></div></div>" +
      ladder(R.level) +
      '<ul class="can">' + info.can.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="tiles">' +
      tile("🎓", "CEFR", esc(R.cefr), lvPill(R.level, R.label), R.cefr === "A2" ? "기초 범위를 넘었어요" : R.cefr === "A1" ? "유럽 공통 기준 첫 단계(기초)" : "유럽 공통 기준 A1 이전(입문)") +
      tile("📏", "Lexile 지수", R.level === "S0" ? "읽기 준비" : esc(R.lexLabel), "", R.lexile < 0 ? "BR = Beginning Reader(읽기 시작 단계)" : "글 읽기 수준 지수") +
      tile("🎯", "AR 지수", R.ar.toFixed(1), "", "미국 학년 기준 약 " + R.ar.toFixed(1) + "학년 수준의 책") +
      tile("🖼️", "기초 어휘", "약 " + num(R.vocab) + "<small> 단어</small>", "", "그림·생활 낱말 기준 추정") +
      tile("👀", "사이트워드", "약 " + R.sight + "<small> / 220</small>", "", "Dolch 사이트워드 220개 중") +
      "</div>" +
      (warn.length ? '<div class="card warn-card">' + warn.map(function (w) { return "<p>⚠️ " + esc(w) + "</p>"; }).join("") + "</div>" : "") +
      '<div class="card"><h2>🔍 영역별 숙달도</h2><p class="small muted">각 영역의 문제를 얼마나 알고 있는지 추정한 값이에요. 80% 이상 <b class="g">숙달</b>, 50~79% <b class="m">발달 중</b>, 50% 미만 <b class="w">집중 지도</b>.</p>' +
      strandBars(R.strands) +
      (focus ? '<div class="focus"><b>👉 가장 먼저 연습할 것: ' + esc(focus.ico + " " + focus.name) + "</b><p>" + esc(STRAND_TIP[focus.id]) + "</p></div>" : '<div class="focus ok"><b>🎉 6개 영역을 모두 숙달했어요!</b><p>' + esc(info.next) + "</p></div>") +
      '<p class="next"><b>다음 단계로 가려면</b> ' + esc(info.next) + "</p></div>" +
      (meta.back ? "" : '<div class="card no-print"><h2>🪜 이 결과로 기초 공부 시작하기</h2><p class="muted small">MY Basic Steps가 이 결과에 맞는 유닛부터 시작하게 해 줘요. 유닛마다 개념 → 연습 → 퀴즈 10문항으로 한 계단씩 올라가요.</p><div class="row-btns"><a class="btn navy big" href="../steps/">▶ MY Basic Steps로 공부하기</a></div></div>') +
      '<div class="card" id="recs"><h2>📕 지금 읽기 좋은 책</h2><p class="muted small">MY Reading Passport의 Pre-A1·A1 책 중에서 골랐어요.</p><div id="recList" class="recs muted">불러오는 중…</div></div>' +
      '<div class="card no-print"><div class="row-btns">' +
      (R.level === "A2" || R.level === "A1H" ? '<a class="btn gold" href="../level/">🧭 MY Level Test 보러 가기</a>' : "") +
      '<button class="btn" onclick="window.print()">🖨️ 인쇄 · PDF</button>' +
      (meta.back ? '<a class="btn" href="' + meta.back + '">← 돌아가기</a>' : '<a class="btn" href="#/">홈으로</a>') +
      '<a class="btn" href="#/about">평가 방법</a></div>' + (meta.unsaved ? '<p class="err small">이 결과는 아직 저장되지 않았어요.</p>' : "") + "</div>" +
      '<p class="small muted center-t">※ CEFR·Lexile·AR 지수는 이 시험의 결과를 각 기준에 맞춰 환산한 값이에요. 공식 시험 점수는 아니에요.</p>' +
      "</div>";
    $("#main").innerHTML = html;
    if (R.level === "S0") { $("#recs").innerHTML = '<h2>🔤 지금 해 보면 좋은 활동</h2><ul class="tips"><li>알파벳 노래를 들으며 대문자·소문자 카드 짝 맞추기</li><li>내 이름을 영어 대문자·소문자로 써 보기</li><li>b·d·p·q, m·n·w처럼 헷갈리는 글자 구별하기</li></ul>'; return; }
    loadBooks(function (books) { fillRecs(books, R); });
  }
  function strandBars(list) {
    return '<div class="sbars">' + list.map(function (x) {
      var stopTxt = x.stop === "mastery" ? "빠르게 통과" : x.stop === "stop" ? "어려워서 일찍 끝냄" : "";
      return '<div class="sbar ' + x.band + '"><span class="sn">' + x.ico + " " + esc(x.name) + '</span><div class="st"><i style="width:' + Math.max(3, x.pct) + '%"></i></div><span class="sp"><b>' + x.pct + "%</b> " + BAND_KO[x.band] + '</span><span class="sm small muted">' + x.ok + "/" + x.n + " 정답" + (stopTxt ? " · " + stopTxt : "") + "</span></div>";
    }).join("") + "</div>";
  }
  function tile(ico, name, main, pill, note) {
    return '<div class="tile"><div class="t-h">' + ico + " " + name + '</div><div class="t-main">' + main + "</div>" + (pill ? '<div class="t-pill">' + pill + "</div>" : "") + '<div class="t-note">' + note + "</div></div>";
  }
  var booksCb = [];
  function loadBooks(cb) {
    if (window.BOOKS) return cb(window.BOOKS);
    booksCb.push(cb); if (booksCb.length > 1) return;
    var s = document.createElement("script"); s.src = "../app/books.js?bt=1";
    s.onload = function () { booksCb.forEach(function (f) { f(window.BOOKS || []); }); booksCb = []; };
    s.onerror = function () { booksCb.forEach(function (f) { f([]); }); booksCb = []; };
    document.head.appendChild(s);
  }
  function fillRecs(books, R) {
    var el = $("#recList"); if (!el) return;
    var lv = /^(A1|A2)/.test(R.level) ? "A1" : "A0";
    var pool = books.filter(function (b) { return b.cefr === lv && !/exam/.test(b.id); });
    var lexN = function (b) { var m = String(b.lexile || "").match(/-?\d+/); return m ? +m[0] * (/BR/i.test(b.lexile) ? -1 : 1) : null; };
    pool.sort(function (x, y) { var a = lexN(x), b = lexN(y); return (a == null ? 999 : Math.abs(a - R.lexile)) - (b == null ? 999 : Math.abs(b - R.lexile)); });
    var pick = BT.shuffle(pool.slice(0, 10), BT.rng(Math.round(R.theta * 1000) + 7)).slice(0, 4);
    if (!pick.length) { $("#recs").innerHTML = '<h2>📕 지금 읽기 좋은 책</h2><p class="muted small">MY Reading Passport에서 <b>' + (lv === "A0" ? "Pre-A1 그림책" : "A1 이솝 우화·전래동화") + "</b>부터 읽어 보세요.</p>"; return; }
    el.classList.remove("muted");
    el.innerHTML = pick.map(function (b) {
      return '<a class="rec" href="../app/#/book/' + encodeURIComponent(b.id) + '" target="_blank" rel="noopener" style="--c:' + esc(b.color || "#2d5291") + '"><span class="emo">' + esc(b.emoji || "📘") + '</span><span><b>' + esc(b.title) + '</b><small>' + esc(b.titleKo || "") + (b.lexile ? " · " + esc(b.lexile) : "") + "</small></span></a>";
    }).join("");
  }

  // ---------- 평가 방법 ----------
  function viewAbout() {
    $("#main").innerHTML = '<div class="card about"><h2>🌱 기초 레벨 테스트는 어떻게 계산하나요?</h2>' +
      "<h3>1. 무엇을 보나요?</h3><p>영어 읽기의 기초를 6개 영역으로 나눠서 봐요. <b>알파벳 → 파닉스(글자와 소리) → 사이트워드 → 기초 어휘 → 문장 읽기 → 기초 문법</b> 순서예요. 읽기를 배우는 순서와 같아서, 어디에서 막혔는지 알 수 있어요. (듣기·말하기는 보지 않아요)</p>" +
      "<h3>2. 적응형 시험</h3><p>모든 문제에는 미리 정해 둔 <b>난이도</b>가 있어요. 맞히면 조금 더 어려운 문제, 틀리면 더 쉬운 문제가 나와요. 그래서 적은 문제로도 출발점을 정확하게 찾아요. 정규 레벨 테스트(MY Level Test)와 <b>같은 눈금</b>을 써서 두 결과를 이어서 볼 수 있어요.</p>" +
      "<h3>3. 시작·중지 규칙</h3><p>표준화된 진단 검사처럼 <b>쉬운 영역을 처음부터 잘 맞히면 빠르게 통과</b>하고, <b>3문제 연속 어려워하면 그 영역을 일찍 끝내요</b>. 알파벳·파닉스가 아직 어려운 친구는 나머지 영역을 3문제씩만 봐서, 힘들지 않게 끝낼 수 있어요.</p>" +
      "<h3>4. 숙달도</h3><p>영역마다 그 영역의 모든 문제를 얼마나 알고 있을지 추정해요. 4지선다에서 찍어서 맞힐 확률(25%)은 빼고 계산해요. 그래서 찍기보다 <b>“잘 모르겠어요”</b>가 더 정확해요.</p>" +
      "<h3>5. 세분 레벨과 환산</h3><table class=\"conv\"><tr><th>기초 레벨</th><th>단계</th><th>Lexile</th><th>AR</th></tr>" +
      BT.LEVELS.map(function (l, i) {
        var lo = i === 0 ? -6 : BT.LEVELS[i - 1].hi, hi = l.hi > 50 ? 0 : l.hi;
        var lx = i === 0 ? "읽기 준비" : BT.lexLabel(BT.lexileOf(lo)) + " ~ " + (l.hi > 50 ? "" : BT.lexLabel(BT.lexileOf(hi)));
        var ar = i === 0 ? "0.1" : BT.arOf(BT.lexileOf(lo)).toFixed(1) + " ~ " + (l.hi > 50 ? "" : BT.arOf(BT.lexileOf(hi)).toFixed(1));
        return "<tr><td>" + lvPill(l.code) + "</td><td>" + esc(LVINFO[l.code].stage) + "</td><td>" + lx + "</td><td>" + ar + "</td></tr>";
      }).join("") + "</table>" +
      '<p class="small muted">Lexile의 <b>BR</b>은 Beginning Reader(읽기를 시작하는 단계)라는 뜻이고, 숫자가 클수록 더 쉬운 글이에요. AR(ATOS)은 미국 학년으로 나타낸 책 레벨이에요. 모두 이 시험 결과를 각 기준에 맞춰 <b>환산한 값</b>이에요.</p>' +
      "<h3>6. 참고한 진단 도구</h3><p class=\"small\">Cambridge Pre A1 Starters(CEFR Pre-A1 기준), DIBELS(알파벳·파닉스 해독 진단), Dolch·Fry 사이트워드 목록, 문항반응이론(IRT) 기반 적응형 검사의 시작·중지 규칙을 참고해서, 우리 학교 학생에게 맞게 새로 만든 문항이에요.</p>" +
      '<div class="row-btns"><a class="btn" href="#/">← 홈으로</a></div></div>';
  }

  // ======================================================================
  //  교사 화면
  // ======================================================================
  var T = { att: null, roster: null, lt: null };
  function loadTeacher(withResp) {
    return Promise.all([store.allAttempts(withResp), store.roster().catch(function () { return []; }), store.levelTests().catch(function () { return []; })])
      .then(function (r) { T.att = r[0]; T.roster = r[1]; T.lt = r[2]; });
  }
  function rosterMap() { var m = {}; (T.roster || []).forEach(function (p) { m[low(p.email)] = p; }); return m; }
  function classKey(p) { return p ? p.grade + "-" + p.class_no : "기타"; }
  function hakbun(p) { return p.grade === 9 || !p.student_no ? "" : String(p.grade) + String(p.class_no).padStart(2, "0") + String(p.student_no).padStart(2, "0"); }
  function viewTeacher() {
    var tabs = [["target", "🎯 대상 학생"], ["results", "📋 결과"], ["groups", "🗂️ 레벨별 명단"], ["needs", "🧑‍🏫 영역별 지도"], ["dist", "📊 분포"], ["items", "🧪 문항 분석"], ["settings", "⚙️ 설정"]];
    $("#main").innerHTML = '<div class="tabs">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '"' + (state.tTab === t[0] ? ' class="on"' : "") + ">" + t[1] + "</button>"; }).join("") + '</div><div id="tBody" class="card muted">불러오는 중…</div>';
    $$(".tabs button").forEach(function (b) { b.onclick = function () { state.tTab = b.getAttribute("data-t"); lset("bt.tTab", state.tTab); viewTeacher(); }; });
    loadTeacher(state.tTab === "items").then(function () {
      ({ target: tTarget, groups: tGroups, needs: tNeeds, dist: tDist, items: tItems, settings: tSettings }[state.tTab] || tResults)();
    }).catch(function (e) { $("#tBody").innerHTML = '<p class="err">불러오지 못했어요: ' + esc(e.message) + "</p>"; });
  }
  function latestBy(arr) { var m = {}; (arr || T.att).forEach(function (a) { var e = low(a.email); if (!m[e]) m[e] = { last: a, n: 0 }; m[e].n++; }); return m; }
  function classes() { var s = {}; (T.roster || []).forEach(function (p) { s[classKey(p)] = 1; }); return Object.keys(s).sort(function (a, b) { var x = a.split("-"), y = b.split("-"); return x[0] - y[0] || x[1] - y[1]; }); }
  function classSel() {
    return '<select id="cls"><option value="">전체 반</option>' + classes().map(function (c) { return '<option value="' + c + '"' + (state.tClass === c ? " selected" : "") + ">" + c.replace("-", "학년 ") + "반</option>"; }).join("") + "</select>";
  }
  function bindClass(fn) { var s = $("#cls"); if (s) s.onchange = function () { state.tClass = s.value; lset("bt.tClass", state.tClass); fn(); }; }
  function people() {
    var rm = rosterMap(), lb = latestBy(), list = [];
    (T.roster || []).forEach(function (p) { if (state.tClass && classKey(p) !== state.tClass) return; list.push({ p: p, x: lb[low(p.email)] }); });
    if (!state.tClass) Object.keys(lb).forEach(function (e) { if (!rm[e]) list.push({ p: { email: e, name: "(명단 밖)", grade: 9, class_no: 99, student_no: 0 }, x: lb[e] }); });
    list.sort(function (a, b) { return a.p.grade - b.p.grade || a.p.class_no - b.p.class_no || a.p.student_no - b.p.student_no; });
    return list;
  }
  function stuChip(r, extra) {
    var p = r.p, a = r.x && r.x.last, inner = "<b>" + esc(hakbun(p) || "-") + "</b> " + esc(p.name) + (extra || "");
    return a ? '<a class="stu" href="#/teacher/student/' + encodeURIComponent(p.email) + '">' + inner + "</a>" : '<span class="stu off">' + inner + "</span>";
  }
  function copyText(text) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast("명단을 복사했어요. 붙여 넣기 하면 돼요."); }).catch(function () { window.prompt("아래 내용을 복사하세요", text); });
  }
  function lines(arr) { return arr.map(function (r) { return (hakbun(r.p) ? hakbun(r.p) + " " : "") + r.p.name; }).join("\n"); }
  function download(name, rows) {
    var csv = "﻿" + rows.map(function (r) { return r.map(function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = name; a.click();
  }
  function ltName(a) { return a ? (a.overall_cefr === "A0" ? "Pre-A1" : a.overall_cefr) + " " + (a.overall_sub || "") : ""; }

  // ---------- 🎯 대상 학생: MY Level Test 에서 낮게 나온 학생 ----------
  var TARGETS = [["pre", "Pre-A1만", function (a) { return a.overall_cefr === "A0"; }], ["a1l", "Pre-A1 + A1 하", function (a) { return a.overall_cefr === "A0" || (a.overall_cefr === "A1" && a.overall_sub === "하"); }], ["a1", "Pre-A1 + A1 전체", function (a) { return a.overall_cefr === "A0" || a.overall_cefr === "A1"; }]];
  function tTarget() {
    var key = lget("bt.target", "a1l"), tg = TARGETS.filter(function (t) { return t[0] === key; })[0] || TARGETS[1];
    var lt = latestBy(T.lt || []), list = people().filter(function (r) { var a = lt[low(r.p.email)]; return a && tg[2](a.last); });
    list.forEach(function (r) { r.lt = lt[low(r.p.email)].last; });
    list.sort(function (a, b) { return (a.lt.overall_theta || 0) - (b.lt.overall_theta || 0); });
    var done = list.filter(function (r) { return r.x; }), todo = list.filter(function (r) { return !r.x; });
    var html = '<div class="t-head"><h2>🎯 기초 레벨 테스트 대상 학생</h2><div class="row-btns no-print">' + classSel() +
      '<select id="tg">' + TARGETS.map(function (t) { return '<option value="' + t[0] + '"' + (t === tg ? " selected" : "") + ">레벨 테스트 " + t[1] + "</option>"; }).join("") + "</select>" +
      '<button class="btn sm" id="tgCopy">📋 미응시 명단 복사</button><button class="btn sm" id="tgCsv">⬇️ CSV</button></div></div>' +
      '<p class="small muted">MY Level Test의 가장 최근 결과가 <b>' + esc(tg[1]) + "</b>인 학생이에요 (레벨 테스트 점수가 낮은 순). 대상 " + list.length + "명 · 기초 테스트 응시 " + done.length + "명 · 미응시 " + todo.length + "명</p>" +
      (T.lt && T.lt.length ? "" : '<p class="note">MY Level Test 결과를 불러오지 못했거나 아직 응시한 학생이 없어요.</p>') +
      '<div class="tbl-wrap"><table><thead><tr><th>학번</th><th>이름</th><th>레벨 테스트</th><th>Lexile</th><th>기초 테스트</th><th>먼저 지도할 영역</th><th>상태</th></tr></thead><tbody>' +
      list.map(function (r) {
        var a = r.x && r.x.last, R = a && a.result;
        return "<tr" + (a ? "" : ' class="dim-soft"') + "><td>" + esc(hakbun(r.p) || "-") + "</td><td>" + (a ? '<a href="#/teacher/student/' + encodeURIComponent(r.p.email) + '">' + esc(r.p.name) + "</a>" : esc(r.p.name)) + "</td><td>" + esc(ltName(r.lt)) + '</td><td class="num">' + BT.lexLabel(r.lt.lexile || 0) + "</td><td>" + (a ? lvPill(a.level) : "-") + "</td><td>" + (R && R.focus ? esc(strandName(R.focus)) : a ? "없음" : "") + "</td><td>" + (a ? '<span class="pill ok">응시 ' + fmtDate(a.finished_at).slice(5, 10) + "</span>" : '<span class="pill gold">미응시</span>') + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="small muted">대상 기준은 안내용이에요. 누구나 기초 레벨 테스트를 볼 수 있어요. 학생에게 주소(<code>' + esc(DEMO ? "https://tfellow.github.io/web/basic/" : location.origin + location.pathname) + "</code>)를 알려 주세요.</p>";
    $("#tBody").className = "card"; $("#tBody").innerHTML = html;
    bindClass(tTarget);
    $("#tg").onchange = function () { lset("bt.target", this.value); tTarget(); };
    $("#tgCopy").onclick = function () { copyText("기초 레벨 테스트 미응시 (" + todo.length + "명)\n" + lines(todo)); };
    $("#tgCsv").onclick = function () {
      var rows = [["학번", "이름", "이메일", "레벨테스트", "레벨테스트 Lexile", "기초레벨", "먼저 지도할 영역", "기초 응시일"]];
      list.forEach(function (r) { var a = r.x && r.x.last; rows.push([hakbun(r.p), r.p.name, r.p.email, ltName(r.lt), BT.lexLabel(r.lt.lexile || 0), a ? lvLabel(a.level) : "미응시", a && a.result.focus ? strandName(a.result.focus).replace(/^\S+ /, "") : "", a ? fmtDate(a.finished_at) : ""]); });
      download("기초테스트_대상_" + (state.tClass || "전체") + "_" + kday(Date.now()) + ".csv", rows);
    };
  }

  // ---------- 📋 결과 ----------
  var PRESETS = [[0, "제한 없음"], [7, "1주"], [14, "2주"], [30, "1달"], [60, "2달"], [90, "3달"], [120, "한 학기"]];
  function daysTxt(d) { d = +d || 0; var p = PRESETS.filter(function (x) { return x[0] === d; })[0]; return d === 0 ? "제한 없음" : d + "일" + (p ? " (" + p[1] + ")" : ""); }
  function unlockEmails(emails, after) {
    var u = Object.assign({}, state.settings.unlock || {}), now = new Date().toISOString();
    emails.forEach(function (e) { u[low(e)] = now; });
    return store.setSetting("unlock", u).then(function () { state.settings.unlock = u; toast(emails.length + "명이 지금 바로 다시 볼 수 있어요"); if (after) after(); }).catch(function (e) { toast("저장 실패: " + e.message); });
  }
  var FLAG_KO = { rapid: "빠른 찍기", many_dk: "모름 많음" };
  function pctCell(v) { v = v == null ? null : +v; if (v == null) return "<td>-</td>"; var b = v >= 80 ? "ok" : v >= 50 ? "mid" : "low"; return '<td class="num pc ' + b + '">' + v + "</td>"; }
  function tResults() {
    var list = people(), took = list.filter(function (r) { return r.x; });
    var html = '<div class="t-head"><h2>학생별 최근 결과</h2><div class="row-btns no-print">' + classSel() + '<button class="btn sm" id="unlockAll">재응시 허용</button><button class="btn sm" id="csv">⬇️ CSV</button></div></div>' +
      '<p class="small muted">응시 ' + took.length + "명 / " + list.length + "명 · 숫자는 영역별 숙달도(%)예요. <b class=\"g\">80 이상</b> · <b class=\"m\">50~79</b> · <b class=\"w\">50 미만</b>. 이름을 누르면 상세 보고서가 열려요.</p>" +
      '<div class="tbl-wrap"><table><thead><tr><th>학번</th><th>이름</th><th>응시일</th><th>기초 레벨</th>' + BANK.strands.map(function (s) { return '<th title="' + esc(s.name) + '">' + s.ico + "<br><span class=\"small\">" + esc(s.name) + "</span></th>"; }).join("") + "<th>Lexile</th><th>AR</th><th>소요</th><th>횟수</th><th>주의</th></tr></thead><tbody>" +
      list.map(function (r) {
        var p = r.p, a = r.x && r.x.last;
        if (!a) return '<tr class="dim"><td>' + esc(hakbun(p) || "-") + "</td><td>" + esc(p.name) + '</td><td colspan="13" class="small muted">아직 응시하지 않았어요</td></tr>';
        var st = a.strands || {};
        return "<tr><td>" + esc(hakbun(p) || "-") + '</td><td><a href="#/teacher/student/' + encodeURIComponent(p.email) + '">' + esc(p.name) + "</a></td><td>" + fmtDate(a.finished_at).slice(5, 16) + "</td><td>" + lvPill(a.level) + "</td>" +
          BT.ORDER.map(function (s) { return pctCell(st[s]); }).join("") +
          '<td class="num">' + esc(a.level === "S0" ? "-" : BT.lexLabel(a.lexile)) + '</td><td class="num">' + (+a.ar).toFixed(1) + '</td><td class="num">' + Math.round((a.duration_sec || 0) / 60) + '분</td><td class="num">' + r.x.n + "</td><td>" + (a.flags || []).map(function (f) { return '<span class="pill off">' + (FLAG_KO[f] || f) + "</span>"; }).join(" ") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    $("#tBody").className = "card"; $("#tBody").innerHTML = html;
    bindClass(tResults);
    $("#unlockAll").onclick = function () {
      var em = took.filter(function (r) { return nextAllowedAt(r.p.email, r.x.last.finished_at); }).map(function (r) { return r.p.email; });
      if (!em.length) return toast("기다리는 학생이 없어요. 모두 지금 응시할 수 있어요.");
      if (confirm(em.length + "명이 재응시 간격과 관계없이 지금 바로 다시 볼 수 있게 할까요?")) unlockEmails(em, tResults);
    };
    $("#csv").onclick = function () {
      var rows = [["학번", "학년", "반", "번호", "이름", "이메일", "응시일", "기초레벨", "CEFR", "theta"].concat(BANK.strands.map(function (s) { return s.name + "(%)"; })).concat(["먼저 지도할 영역", "Lexile", "AR", "기초어휘", "사이트워드", "소요(분)", "응시횟수", "주의"])];
      list.forEach(function (r) {
        var p = r.p, a = r.x && r.x.last, R = a && a.result;
        rows.push([hakbun(p), p.grade === 9 ? "" : p.grade, p.grade === 9 ? "" : p.class_no, p.student_no || "", p.name, p.email].concat(a ? [fmtDate(a.finished_at), lvLabel(a.level), R.cefr, a.theta].concat(BT.ORDER.map(function (s) { return (a.strands || {})[s]; })).concat([R.focus ? strandName(R.focus).replace(/^\S+ /, "") : "", a.level === "S0" ? "" : BT.lexLabel(a.lexile), a.ar, R.vocab, R.sight, Math.round((a.duration_sec || 0) / 60), r.x.n, (a.flags || []).map(function (f) { return FLAG_KO[f] || f; }).join(" ")]) : []));
      });
      download("기초레벨테스트_" + (state.tClass || "전체") + "_" + kday(Date.now()) + ".csv", rows);
    };
  }

  // ---------- 🗂️ 레벨별 명단 (학번과 함께) ----------
  function tGroups() {
    var list = people(), g = {}, none = [], LVS = LADDER.slice().reverse();
    LVS.forEach(function (l) { g[l] = []; });
    list.forEach(function (r) { if (!r.x) none.push(r); else (g[r.x.last.level] || (g[r.x.last.level] = [])).push(r); });
    var took = list.length - none.length;
    function block(lv, arr, title, color) {
      return '<section class="grp" style="--c:' + color + '"><div class="grp-h"><span class="lv" style="--c:' + color + '">' + esc(title) + '</span><b>' + arr.length + "명</b>" +
        (took && lv ? '<span class="small muted">' + Math.round(arr.length / took * 100) + "%</span>" : "") +
        (arr.length ? '<button class="btn sm no-print" data-copy="' + (lv || "none") + '">📋 복사</button>' : "") + "</div>" +
        (lv ? '<p class="small muted grp-d">' + esc(LVINFO[lv].stage) + " · " + esc(LVINFO[lv].can[0]) + "</p>" : "") +
        (arr.length ? '<div class="stus">' + arr.map(function (r) { return stuChip(r); }).join("") + "</div>" : '<p class="small muted" style="margin:6px 0 0">해당 학생이 없어요.</p>') + "</section>";
    }
    var html = '<div class="t-head"><h2>레벨별 학생 명단</h2><div class="row-btns no-print">' + classSel() + '<button class="btn sm" id="gCsv">⬇️ CSV</button><button class="btn sm" onclick="window.print()">🖨️ 인쇄</button></div></div>' +
      '<p class="small muted">' + (state.tClass ? state.tClass.replace("-", "학년 ") + "반" : "전체") + " · 응시 " + took + "명 / " + list.length + "명 · 가장 최근 결과로 묶었어요. 학번은 학년·반·번호 순이에요 (예: 1학년 1반 5번 = 10105).</p>" +
      LVS.map(function (l) { return block(l, g[l], lvLabel(l), lvColor(l)); }).join("") + block("", none, "아직 응시하지 않음", "#9aa0ad");
    $("#tBody").className = "card"; $("#tBody").innerHTML = html;
    bindClass(tGroups);
    $$("[data-copy]").forEach(function (b) {
      b.onclick = function () { var k = b.getAttribute("data-copy"), arr = k === "none" ? none : g[k]; copyText((k === "none" ? "미응시" : lvLabel(k)) + " (" + arr.length + "명)\n" + lines(arr)); };
    });
    $("#gCsv").onclick = function () {
      var rows = [["기초레벨", "단계", "학번", "학년", "반", "번호", "이름"].concat(BANK.strands.map(function (s) { return s.name + "(%)"; })).concat(["Lexile", "AR", "응시일"])];
      LVS.forEach(function (l) { g[l].forEach(function (r) { var p = r.p, a = r.x.last; rows.push([lvLabel(l), LVINFO[l].stage.replace(/^\S+ /, ""), hakbun(p), p.grade, p.class_no, p.student_no, p.name].concat(BT.ORDER.map(function (s) { return (a.strands || {})[s]; })).concat([a.level === "S0" ? "" : BT.lexLabel(a.lexile), a.ar, fmtDate(a.finished_at)])); }); });
      none.forEach(function (r) { var p = r.p; rows.push(["미응시", "", hakbun(p), p.grade, p.class_no, p.student_no, p.name]); });
      download("기초레벨별명단_" + (state.tClass || "전체") + "_" + kday(Date.now()) + ".csv", rows);
    };
  }

  // ---------- 🧑‍🏫 영역별 지도 그룹 ----------
  function tNeeds() {
    var list = people().filter(function (r) { return r.x; });
    var html = '<div class="t-head"><h2>영역별 지도 그룹</h2><div class="row-btns no-print">' + classSel() + '<button class="btn sm" onclick="window.print()">🖨️ 인쇄</button></div></div>' +
      '<p class="small muted">영역마다 숙달도가 50% 미만인 학생(<b class="w">집중 지도</b>)과 50~79%인 학생(<b class="m">발달 중</b>)을 묶었어요. 보충 수업·모둠을 짤 때 쓰세요. 읽기는 앞 영역부터 쌓이니, <b>위쪽 영역부터</b> 지도하는 게 좋아요.</p>';
    BANK.strands.forEach(function (s) {
      var lowA = [], mid = [];
      list.forEach(function (r) { var v = (r.x.last.strands || {})[s.id]; if (v == null) return; if (v < 50) lowA.push(r); else if (v < 80) mid.push(r); });
      var pct = function (r) { return '<i>' + (r.x.last.strands || {})[s.id] + "%</i>"; };
      html += '<section class="grp need"><div class="grp-h"><span class="sico">' + s.ico + "</span><b>" + esc(s.name) + '</b><span class="small muted">' + esc(s.desc) + '</span><button class="btn sm no-print" data-cp="' + s.id + '">📋 집중 지도 복사</button></div>' +
        '<p class="small grp-d">💡 ' + esc(STRAND_TIP[s.id]) + "</p>" +
        '<div class="need-row"><span class="pill wpill">집중 지도 ' + lowA.length + "명</span>" + (lowA.length ? '<div class="stus">' + lowA.map(function (r) { return stuChip(r, pct(r)); }).join("") + "</div>" : '<span class="small muted">없어요</span>') + "</div>" +
        '<div class="need-row"><span class="pill mpill">발달 중 ' + mid.length + "명</span>" + (mid.length ? '<div class="stus">' + mid.map(function (r) { return stuChip(r, pct(r)); }).join("") + "</div>" : '<span class="small muted">없어요</span>') + "</div></section>";
      s._low = lowA;
    });
    $("#tBody").className = "card"; $("#tBody").innerHTML = html;
    bindClass(tNeeds);
    $$("[data-cp]").forEach(function (b) { b.onclick = function () { var s = BANK.strands.filter(function (x) { return x.id === b.getAttribute("data-cp"); })[0]; copyText(s.name + " 집중 지도 (" + s._low.length + "명)\n" + lines(s._low)); }; });
  }

  // ---------- 📊 분포 ----------
  function tDist() {
    var lb = latestBy(), rm = rosterMap(), groups = {};
    Object.keys(lb).forEach(function (e) { var p = rm[e]; if (!p) return; var k = classKey(p); (groups[k] = groups[k] || []).push(lb[e].last); });
    var keys = classes().filter(function (k) { return groups[k]; });
    function row(name, arr) {
      var cnt = {}; arr.forEach(function (a) { cnt[a.level] = (cnt[a.level] || 0) + 1; });
      var n = arr.length, avg = function (s) { return Math.round(arr.reduce(function (t, a) { return t + (+(a.strands || {})[s] || 0); }, 0) / n); };
      return '<div class="dist-row"><div class="d-name"><b>' + esc(name) + '</b><span class="small muted">' + n + "명</span></div>" +
        '<div class="stack">' + LADDER.map(function (l) { return cnt[l] ? '<i style="flex:' + cnt[l] + ";background:" + lvColor(l) + '" title="' + lvLabel(l) + " " + cnt[l] + '명">' + (cnt[l] / n >= 0.1 ? cnt[l] : "") + "</i>" : ""; }).join("") + "</div>" +
        '<div class="d-avg small">평균 숙달도 · ' + BANK.strands.map(function (s) { return s.ico + " <b>" + avg(s.id) + "</b>"; }).join(" · ") + "</div></div>";
    }
    var allArr = []; keys.forEach(function (k) { allArr = allArr.concat(groups[k]); });
    $("#tBody").className = "card";
    $("#tBody").innerHTML = '<h2>반별 기초 레벨 분포 (최근 결과 기준)</h2><div class="legend">' + LADDER.map(function (l) { return lvPill(l); }).join(" ") + "</div>" +
      (allArr.length ? row("전체", allArr) + keys.map(function (k) { return row(k.replace("-", "학년 ") + "반", groups[k]); }).join("") : '<p class="muted">아직 결과가 없어요.</p>');
  }

  // ---------- 🧪 문항 분석 ----------
  function tItems() {
    var recs = T.att.map(function (a) { return { theta: a.theta, resp: a.responses || [] }; });
    var cal = BT.calibrate(recs, BANK), cur = itemB(), MIN = 20, GAP = 0.3;
    var nReady = cal.filter(function (c) { return c.n >= MIN && c.bNew != null && Math.abs(c.bNew - c.b) >= GAP; }).length;
    var posCnt = [0, 0, 0, 0]; T.att.forEach(function (a) { (a.responses || []).forEach(function (r) { if (r.pos != null) posCnt[r.pos]++; }); });
    var html = '<div class="t-head"><h2>문항 분석 · 난이도 보정</h2><div class="row-btns"><button class="btn sm navy" id="apply"' + (nReady ? "" : " disabled") + ">보정 적용 (" + nReady + "문항)</button>" + (Object.keys(cur).length ? '<button class="btn sm" id="reset">보정 초기화</button>' : "") + "</div></div>" +
      '<p class="small muted">응답자 ' + recs.length + "명 · 문항 " + BANK.items.length + "개. 학생 실력(θ)을 고정하고 문항 난이도(b)를 다시 추정해요. 응답 " + MIN + "개 이상, " + GAP + " 이상 차이 나는 문항만 보정해요." +
      (posCnt[0] + posCnt[1] + posCnt[2] + posCnt[3] ? " 정답 위치 분포: " + posCnt.map(function (c, i) { return (i + 1) + "번 " + c; }).join(" · ") : "") + "</p>" +
      '<div class="tbl-wrap"><table><thead><tr><th>ID</th><th>영역</th><th>문항</th><th>응답</th><th>정답률</th><th>기대</th><th>b</th><th>추정 b</th><th>평균 시간</th></tr></thead><tbody>' +
      cal.map(function (c) {
        var diff = c.bNew != null ? c.bNew - c.b : 0, hot = c.n >= MIN && Math.abs(diff) >= GAP;
        return "<tr" + (c.n ? "" : ' class="dim"') + "><td>" + c.id + "</td><td>" + esc(strandName(c.s)) + '</td><td class="q-cell">' + esc(c.q) + '</td><td class="num">' + c.n + '</td><td class="num">' + (c.p == null ? "-" : Math.round(c.p * 100) + "%") + '</td><td class="num">' + (c.expP == null ? "-" : Math.round(c.expP * 100) + "%") + '</td><td class="num">' + (cur[c.id] != null ? "<b>" + cur[c.id] + '</b> <s class="small muted">' + c.b + "</s>" : c.b) + '</td><td class="num' + (hot ? (diff > 0 ? " up" : " down") : "") + '">' + (c.bNew == null ? "-" : c.bNew + (hot ? (diff > 0 ? " ▲" : " ▼") : "")) + '</td><td class="num">' + (c.avgMs ? (c.avgMs / 1000).toFixed(1) + "초" : "-") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    $("#tBody").className = "card"; $("#tBody").innerHTML = html;
    $("#apply").onclick = function () {
      var nb = Object.assign({}, cur);
      cal.forEach(function (c) { if (c.n >= MIN && c.bNew != null && Math.abs(c.bNew - c.b) >= GAP) nb[c.id] = c.bNew; });
      store.setSetting("item_b", nb).then(function () { state.settings.item_b = nb; toast("난이도 보정을 적용했어요"); tItems(); }).catch(function (e) { toast("저장 실패: " + e.message); });
    };
    if ($("#reset")) $("#reset").onclick = function () { if (!confirm("보정값을 모두 지우고 처음 난이도로 돌릴까요?")) return; store.setSetting("item_b", {}).then(function () { state.settings.item_b = {}; toast("초기화했어요"); tItems(); }); };
  }

  // ---------- ⚙️ 설정 ----------
  function tSettings() {
    var s = state.settings, on = function (v) { return v === true || v === "true"; };
    $("#tBody").className = "card";
    $("#tBody").innerHTML = '<h2>설정</h2><div class="form">' +
      '<label class="chk"><input type="checkbox" id="sOpen"' + (on(s.open) ? " checked" : "") + "> 학생 응시 열기</label>" +
      '<label>재응시 간격 (일, 0 = 제한 없음)<input type="number" id="sDays" min="0" max="365" value="' + (+s.retake_days || 0) + '"></label>' +
      '<div class="presets">' + PRESETS.map(function (x) { return '<button type="button" class="btn sm' + (x[0] === +s.retake_days ? " navy" : "") + '" data-d="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      '<p class="small muted" style="margin:0">지금: <b>' + daysTxt(s.retake_days) + "</b>. 기초 학습 뒤 성장을 보려면 1달~한 학기 간격을 권해요.</p>" +
      '<label class="chk"><input type="checkbox" id="sExt"' + (on(s.allow_external) ? " checked" : "") + "> 학교 밖 계정(@smy.ms.kr 아닌 계정)도 응시 허용</label>" +
      '<div class="row-btns"><button class="btn navy" id="sSave">저장</button></div></div>' +
      '<p class="small muted">교사 계정은 설정과 관계없이 언제든 볼 수 있어요(시험 체험용).</p>';
    $$(".presets [data-d]").forEach(function (b) { b.onclick = function () { $("#sDays").value = b.getAttribute("data-d"); $$(".presets .btn").forEach(function (x) { x.classList.toggle("navy", x === b); }); }; });
    $("#sSave").onclick = function () {
      var days = Math.max(0, Math.min(365, parseInt($("#sDays").value, 10) || 0));
      Promise.all([store.setSetting("open", $("#sOpen").checked), store.setSetting("retake_days", days), store.setSetting("allow_external", $("#sExt").checked)])
        .then(function () { state.settings.open = $("#sOpen").checked; state.settings.retake_days = days; state.settings.allow_external = $("#sExt").checked; toast("저장했어요"); })
        .catch(function (e) { toast("저장 실패: " + e.message); });
    };
  }
  function viewStudent(email) {
    $("#main").innerHTML = '<div class="card muted">불러오는 중…</div>';
    (T.att ? Promise.resolve() : loadTeacher(false)).then(function () {
      var p = rosterMap()[low(email)] || { name: email };
      var list = T.att.filter(function (a) { return low(a.email) === low(email); });
      if (!list.length) { $("#main").innerHTML = '<div class="card">기록이 없어요. <a href="#/teacher">← 교사 화면</a></div>'; return; }
      var lt = latestBy(T.lt || [])[low(email)];
      var sel = list[0];
      function draw() {
        showResult(sel.result, { date: sel.finished_at, dur: sel.duration_sec, name: (hakbun(p) ? hakbun(p) + " " : "") + p.name, back: "#/teacher" });
        var box = document.createElement("div"); box.className = "card no-print";
        box.innerHTML = "<h2>응시 기록 (" + list.length + "회)</h2>" + growth(list) +
          (lt ? '<p class="small">🧭 MY Level Test 최근 결과: <b>' + esc(ltName(lt.last)) + "</b> (" + fmtDate(lt.last.finished_at).slice(0, 10) + ")</p>" : "") +
          '<div class="row-btns">' + list.map(function (a, i) { return '<button class="btn sm' + (a === sel ? " navy" : "") + '" data-i="' + i + '">' + fmtDate(a.finished_at).slice(0, 10) + "</button>"; }).join("") + '<button class="btn sm red" id="del">이 기록 삭제</button></div>' +
          '<p class="small">🔁 다음 응시: ' + (function () { var n = nextAllowedAt(email, list[0].finished_at); return n ? "<b>" + kday(n).replace(/-/g, ".") + "</b>부터 (간격 " + daysTxt(state.settings.retake_days) + ') <button class="btn sm gold" id="unlock1">지금 재응시 허용</button>' : "<b>지금 가능</b>"; })() + "</p>";
        $(".report").insertBefore(box, $(".report").children[1]);
        $$("[data-i]", box).forEach(function (b) { b.onclick = function () { sel = list[+b.getAttribute("data-i")]; draw(); }; });
        if ($("#unlock1")) $("#unlock1").onclick = function () { unlockEmails([email], draw); };
        $("#del").onclick = function () {
          if (!confirm(fmtDate(sel.finished_at) + " 기록을 삭제할까요? 되돌릴 수 없어요.")) return;
          store.del(sel.id).then(function () { T.att = T.att.filter(function (a) { return a.id !== sel.id; }); toast("삭제했어요"); location.hash = "#/teacher"; }).catch(function (e) { toast("삭제 실패: " + e.message); });
        };
      }
      draw();
    });
  }

  boot();
})();
