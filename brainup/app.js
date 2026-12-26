// MY Brain Up — 화면 (로그인 · 홈 · 문제 풀기 · 순위 · 내 기록 · 교사 화면)
// 문제 고르기와 채점은 Supabase 함수(bu_next, bu_answer)가 해요. 정답은 답을 낸 뒤에만 내려와요.
(function () {
  "use strict";
  var GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  var SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  var SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
  var XLSX_URL = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
  var QR_URL = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
  var LIVE_URL = "https://tfellow.github.io/web/brainup/";
  var START_HASH = location.hash; // QR로 #/daily 에 들어왔으면 닉네임을 정한 뒤에도 바로 오늘의 10문제로
  var BU = window.BU, CATS = BU.CATS, CAT = BU.CAT;
  var DAY = 864e5, KST = 9 * 3600e3;

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  // 정답 글자: 객관식은 번호('1' 또는 복수정답 '1|3')를 보기 글자로, 단답형은 ' / '로 이어요
  function ansKeys(r) { return String(r && r.answer != null ? r.answer : "").replace(/\s+/g, "").split("|").filter(Boolean); }
  function isAns(r, i) { return ansKeys(r).indexOf(String(i)) >= 0; }
  function ansText(r) { return r.qtype === "mc" ? ansKeys(r).map(function (k) { return (r.choices || [])[+k - 1]; }).filter(Boolean).join(" / ") : String(r.answer || "").split("|").join(" / "); }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function low(s) { return String(s || "").toLowerCase().trim(); }
  function kday(ms) { return new Date((ms == null ? Date.now() : ms) + KST).toISOString().slice(0, 10); }
  function weekStart() { var d = new Date(Date.now() + KST); var w = (d.getUTCDay() + 6) % 7; return kday(Date.now() - w * DAY); }
  function addDays(day, n) { return kday(Date.parse(day + "T00:00:00Z") - KST + n * DAY + 12 * 3600e3); }
  function lget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(n) { return Number(n || 0).toLocaleString("ko-KR"); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  var toastT;
  function toast(m) { var el = $("#toast"); el.textContent = m; el.classList.remove("hidden"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.add("hidden"); }, 3000); }
  function catPill(id) { var c = CAT[id] || { icon: "❓", name: id, color: "#888" }; return '<span class="pill" style="background:' + c.color + '1a;color:' + c.color + '">' + c.icon + " " + esc(c.name) + "</span>"; }
  function langPill(l) { return l === "en" ? '<span class="pill gold">🌏 English</span>' : ""; }
  function errMsg(e) {
    var m = (e && (e.message || e.details)) || String(e);
    var map = { BU_CLOSED: "지금은 퀴즈가 닫혀 있어요. 선생님이 열어 주시면 풀 수 있어요.", BU_DENIED: "학교 계정으로 로그인해 주세요.", BU_LIMIT: "오늘은 다 썼어요. 내일 다시 3번씩 생겨요.",
      BU_NO_TICKET: "문제를 다시 불러올게요.", BU_NO_SKIP: "오늘의 10문제에서는 건너뛸 수 없어요.", BU_NO_PROFILE: "닉네임을 먼저 정해 주세요.", BU_BAD_IMAGE: "그림이 너무 크거나 형식이 맞지 않아요." };
    for (var k in map) if (m.indexOf(k) >= 0) return map[k];
    return m;
  }
  function isMissing(e) { return /bu_|schema cache|does not exist|42P01|42883|PGRST20[25]/i.test(((e && e.message) || "") + ((e && e.code) || "")); }

  // ======================================================================
  //  Supabase
  // ======================================================================
  var sb = null;
  function client() { return sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } })); }
  function rpc(name, args) { return client().rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function sel(q) { return q.then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function all(make) {
    var out = [];
    function page(from) { return make().range(from, from + 999).then(function (r) { if (r.error) throw r.error; out = out.concat(r.data || []); return (r.data || []).length < 1000 ? out : page(from + 1000); }); }
    return page(0);
  }

  // ======================================================================
  //  상태 · 로그인
  // ======================================================================
  var DEF_MORNING = { on: false, from: "06:00", to: "08:55", pts: 3, weekdays: true };
  var DEF_SET = { open: true, english_ratio: 0.2, english_day: "", allow_external: false, timer: true, crown_rate: 0.05, morning: DEF_MORNING };
  var state = { email: "", uid: "", admin: false, settings: DEF_SET, profile: null, daily: [], wrongN: 0, ready: false,
    qtype: lget("bu.qtype", ""), round: +lget("bu.round", 10) || 0, boardTab: "week", tTab: lget("bu.tTab", "upload") };

  function showLogin(msg) {
    $("#nav").classList.add("hidden");
    $("#main").innerHTML = '<div class="card center"><div style="font-size:64px">🧠</div><h2>풀수록 똑똑해지는 MY Brain Up</h2>' +
      '<p class="muted">시작 버튼을 누르면 8개 분야에서 랜덤으로 문제가 나와요.<br>객관식 · 단답형 · 쉬운 영어 문제로 상식 퀸에 도전해 보세요!</p>' +
      '<div class="dots" style="justify-content:center">' + CATS.map(function (c) { return '<span class="pill" style="background:' + c.color + '1a;color:' + c.color + '">' + c.icon + " " + c.short + "</span>"; }).join("") + "</div>" +
      (msg ? '<p class="err">' + esc(msg) + "</p>" : "") +
      '<div id="gsi" style="display:flex;justify-content:center;margin-top:14px"></div>' +
      '<p class="small muted" style="margin-top:14px">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p></div>';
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
    client().auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) return showLogin();
      state.email = low(s.user.email); state.uid = s.user.id;
      $("#out").classList.remove("hidden");
      $("#out").onclick = function () { client().auth.signOut().then(function () { location.hash = ""; location.reload(); }); };
      return rpc("is_admin").then(function (a) {
        state.admin = !!a;
        if (state.admin) $("#tLink").classList.remove("hidden");
        return loadAll();
      });
    }).catch(function (e) { $("#main").innerHTML = '<div class="card err">' + esc(errMsg(e)) + "</div>"; });
  }
  function loadSettings() {
    return sel(client().from("bu_settings").select("key,value").neq("key", "poster_bg")).then(function (rows) {
      var s = Object.assign({}, DEF_SET); rows.forEach(function (x) { s[x.key] = x.value; }); state.settings = s;
    });
  }
  function loadMine() {
    return Promise.all([
      sel(client().from("bu_profile").select("*").eq("user_id", state.uid)),
      sel(client().from("bu_daily").select("*").eq("user_id", state.uid).order("day", { ascending: true }).range(0, 4999)),
      client().from("bu_qstate").select("qid", { count: "exact", head: true }).eq("user_id", state.uid).eq("last_ok", false),
      // 문제 은행 크기 (SQL을 다시 실행하기 전이면 조용히 숨겨요)
      rpc("bu_counts").catch(function () { return null; })
    ]).then(function (r) {
      state.profile = r[0][0] || null; state.daily = r[1]; state.wrongN = r[2].count || 0; state.counts = r[3];
    });
  }
  function loadAll() {
    return loadSettings().then(loadMine).then(function () { state.ready = true; state.missing = false; })
      .catch(function (e) { console.warn(e); state.ready = true; state.missing = true; state.err = e.message; })
      .then(function () {
        var school = state.email.endsWith("@smy.ms.kr"), ext = state.settings.allow_external === true || state.settings.allow_external === "true";
        if (!school && !state.admin && !ext) return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
        $("#nav").classList.remove("hidden");
        route();
      });
  }

  // ======================================================================
  //  화면 이동
  // ======================================================================
  window.addEventListener("hashchange", route);
  function route() {
    if (!state.ready) return;
    stopTimer(); closeOverlay();
    window.scrollTo(0, 0);
    var h = location.hash.replace(/^#\/?/, "").split("/");
    $$("#nav a").forEach(function (a) { a.classList.toggle("on", a.dataset.r === (h[0] === "play" || h[0] === "daily" || h[0] === "review" ? "" : h[0])); });
    if (state.missing) return viewMissing();
    if (!state.profile && h[0] !== "teacher") return viewNick(true);
    if (h[0] === "play") return startPlay("random", h[1] || "");
    if (h[0] === "daily") return startPlay("daily", "");
    if (h[0] === "review") return startPlay("review", "");
    if (h[0] === "board") return viewBoard();
    if (h[0] === "me") return viewMe();
    if (h[0] === "poster") return viewPosterPage();
    if (h[0] === "nick") return viewNick(false);
    if (h[0] === "teacher" && state.admin) return viewTeacher();
    viewHome();
  }
  function viewMissing() {
    $("#main").innerHTML = state.admin
      ? '<div class="card"><h2>처음 한 번만 설정해 주세요 🛠️</h2><p>Supabase에 Brain Up 표가 아직 없어요. <b>SQL Editor</b>에서 <code>brainup/supabase_brainup.sql</code> 내용을 붙여 넣고 <b>Run</b>을 눌러 주세요.</p><p class="small muted">' + esc(state.err || "") + "</p></div>"
      : '<div class="card center"><h2>곧 열려요 🛠️</h2><p class="muted">선생님이 MY Brain Up을 준비하고 있어요.</p></div>';
  }

  // ---------- 닉네임 ----------
  function viewNick(first) {
    var cur = state.profile ? state.profile.nickname : "";
    $("#main").innerHTML = '<div class="card center"><div style="font-size:52px">🧠</div><h2>' + (first ? "반가워요! 닉네임을 정해 주세요" : "닉네임 바꾸기") + "</h2>" +
      '<p class="muted">순위표에는 실명 대신 <b>닉네임</b>만 보여요. (선생님은 실명도 볼 수 있어요)<br>이 닉네임은 <b>MY 앱에서 모두 함께</b> 써요. 친구를 놀리는 말, 내 이름, 학번은 넣을 수 없어요.</p>' +
      '<form id="nickF" class="sa" style="max-width:420px;margin:14px auto 0"><input id="nickI" maxlength="12" placeholder="예: 브레인퀸, 상식요정" value="' + esc(cur) + '" required><button class="btn navy">저장</button></form>' +
      (first ? "" : '<div class="row-btns" style="justify-content:center"><a class="btn" href="#/me">취소</a></div>') + "</div>";
    $("#nickI").focus();
    // 다른 MY 앱에서 쓰는 닉네임을 미리 넣어 줘요 (공용 닉네임 = profiles.nickname)
    if (!cur) client().from("profiles").select("nickname").eq("id", state.uid).maybeSingle().then(function (r) {
      var el = $("#nickI"); if (el && !el.value && r.data && r.data.nickname) el.value = r.data.nickname;
    });
    $("#nickF").onsubmit = function (ev) {
      ev.preventDefault();
      var v = $("#nickI").value.trim();
      if (!v) return;
      rpc("bu_set_nick", { p_nick: v }).then(loadMine).then(function () { toast("닉네임: " + state.profile.nickname); location.hash = first && /^#\/?daily/.test(START_HASH) ? "#/daily" : "#/"; route(); })
        .catch(function (e) { toast(errMsg(e)); });
    };
  }

  // ======================================================================
  //  내 기록 계산
  // ======================================================================
  function sumRows(rows) {
    var t = { n: 0, ok: 0, pts: 0, mc_n: 0, mc_ok: 0, sa_n: 0, sa_ok: 0, en_n: 0, en_ok: 0, cats: {} };
    rows.forEach(function (r) {
      ["n", "ok", "pts", "mc_n", "mc_ok", "sa_n", "sa_ok", "en_n", "en_ok"].forEach(function (k) { t[k] += +r[k] || 0; });
      Object.keys(r.cats || {}).forEach(function (c) { var a = t.cats[c] || [0, 0]; a[0] += +r.cats[c][0] || 0; a[1] += +r.cats[c][1] || 0; t.cats[c] = a; });
    });
    return t;
  }
  function streakOf(days) {
    var set = {}; days.forEach(function (d) { set[d] = 1; });
    var today = kday(), cur = 0, d = set[today] ? today : addDays(today, -1);
    while (set[d]) { cur++; d = addDays(d, -1); }
    var best = 0, run = 0, prev = null;
    days.slice().sort().forEach(function (x) { run = prev && addDays(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { cur: cur, best: best, today: !!set[today] };
  }
  function my() {
    var rows = state.daily.filter(function (r) { return r.n > 0 || (r.d10 || []).length; });
    var today = kday(), ws = weekStart();
    var tr = rows.filter(function (r) { return r.day === today; })[0] || { n: 0, ok: 0, pts: 0, d10: [] };
    return { total: sumRows(rows), week: sumRows(rows.filter(function (r) { return r.day >= ws; })), today: tr, streak: streakOf(rows.map(function (r) { return r.day; })), rows: rows };
  }
  function itemsLeft(k) {
    var it = (state.profile && state.profile.items) || {};
    return it.day === kday() ? 3 - (+it[k] || 0) : 3;
  }
  function englishDay() { var v = state.settings.english_day; return v && v === kday(); }
  // 🌅 아침 보너스 설정 (서버가 채점할 때 시간을 확인해요. 화면은 안내만 해요)
  function morning() {
    var m = state.settings.morning;
    if (typeof m === "string") { try { m = JSON.parse(m); } catch (e) { m = null; } }
    return Object.assign({}, DEF_MORNING, m || {});
  }
  function morningText(m) { return m.from + "~" + m.to + (m.weekdays ? " (평일)" : ""); }
  function morningNow() {
    var m = morning(); if (!m.on) return false;
    var d = new Date(Date.now() + KST), dow = d.getUTCDay(), hm = d.toISOString().slice(11, 16);
    if (m.weekdays && (dow === 0 || dow === 6)) return false;
    return hm >= m.from && hm <= m.to;
  }

  // ======================================================================
  //  홈
  // ======================================================================
  function viewHome() {
    var m = my(), p = state.profile, d10 = m.today.d10 || [];
    var html = "";
    if (englishDay()) html += '<div class="card eday">🌏 오늘은 <b>English Day</b>! 모든 문제가 쉬운 영어로 나오고, 맞히면 <b>+1점 보너스</b>예요.</div>';
    html += '<div class="card hero"><h2>' + esc(p.nickname) + "님, 오늘도 Brain Up! 🧠</h2>" +
      '<p>' + (m.streak.today ? "오늘 " + m.today.n + "문제 풀었어요. 계속 가 볼까요?" : m.streak.cur ? "🔥 " + m.streak.cur + "일 연속 도전 중! 오늘도 이어 가요." : "시작 버튼을 누르면 바로 문제가 나와요.") + "</p>" +
      '<div class="stats"><span>🔥 연속 ' + m.streak.cur + "일</span><span>⭐ 이번 주 " + num(m.week.pts) + "점</span><span>✅ 정답률 " + pct(m.total.ok, m.total.n) + "%</span><span>" + queenChip() + "</span></div>" +
      '<div class="seg" id="seg">' + [["", "🎲 랜덤"], ["mc", "✅ 객관식"], ["sa", "✏️ 단답형"]].map(function (x) { return '<button type="button" data-t="' + x[0] + '" class="' + (state.qtype === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div><br>" +
      '<div class="seg" id="seg2">' + [[10, "10문제"], [20, "20문제"], [30, "30문제"], [0, "∞ 무제한"]].map(function (x) { return '<button type="button" data-n="' + x[0] + '" class="' + (state.round === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div><br>" +
      '<button class="start" id="go">▶ START</button>' +
      bankLine() +
      '<p class="small" style="margin:10px 0 0;opacity:.8">객관식 1점 · 단답형 2점 · 영어 문제 +1점 · 가끔 👑 왕관 찬스!</p></div>';

    html += '<div class="grid2">';
    var M = morning(), todayRow = m.today;
    html += '<div class="card"><h2>📅 오늘의 10문제</h2><p class="muted small">전교생이 오늘 같은 10문제를 풀어요. 하루 한 번, 끝까지 풀면 +3점!</p>' +
      (M.on ? '<p class="morning' + (todayRow.morning ? " got" : morningNow() && d10.length < 10 ? " now" : "") + '">' +
        (todayRow.morning ? "🌅 오늘 아침 보너스 <b>+" + M.pts + "점</b>을 받았어요!"
          : morningNow() && d10.length < 10 ? "🌅 지금은 <b>아침 보너스 시간</b>! " + esc(M.to) + "까지 끝내면 +" + M.pts + "점"
          : "🌅 아침 보너스: " + esc(morningText(M)) + "에 10문제를 끝내면 +" + M.pts + "점") + "</p>" : "") +
      '<div class="dots">' + Array.apply(null, Array(10)).map(function (_, i) { return "<i class='" + (d10[i] === 1 ? "o" : d10[i] === 0 ? "x" : "") + "'></i>"; }).join("") + "</div>" +
      (d10.length >= 10 ? '<p><b>' + d10.filter(function (x) { return x === 1; }).length + ' / 10</b> 맞혔어요!</p><div class="row-btns"><button class="btn gold" id="share">📋 결과 복사해서 자랑하기</button></div>'
        : '<div class="row-btns"><a class="btn navy" href="#/daily">' + (d10.length ? "▶ 이어서 풀기 (" + d10.length + "/10)" : "▶ 도전하기") + "</a></div>") + "</div>";
    html += '<div class="card"><h2>📝 오답 다시 풀기</h2><p class="muted small">틀린 문제를 다시 맞히면 오답 노트에서 빠져요.</p>' +
      '<p style="font-size:28px;font-weight:800;margin:6px 0;color:var(--navy)">' + state.wrongN + '<span class="small muted"> 문제</span></p>' +
      '<div class="row-btns">' + (state.wrongN ? '<a class="btn navy" href="#/review">▶ 다시 풀기</a>' : "") + '<a class="btn" href="#/me">📊 오답 노트 보기</a></div></div>';
    html += "</div>";

    html += queenCard(true) + badgeCard();
    $("#main").innerHTML = html;
    $$("#seg button").forEach(function (b) { b.onclick = function () { state.qtype = b.dataset.t; lset("bu.qtype", state.qtype); $$("#seg button").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
    $$("#seg2 button").forEach(function (b) { b.onclick = function () { state.round = +b.dataset.n; lset("bu.round", state.round); $$("#seg2 button").forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
    if ($("#cert")) $("#cert").onclick = function () { downloadCert(queenLevel()); };
    $("#go").onclick = function () { location.hash = "#/play/" + (state.qtype || "any"); };
    if ($("#share")) $("#share").onclick = function () { shareDaily(d10); };
  }
  // 📚 문제 은행: 전체 · 영어 · 단답형 + 내가 맞힌 문제 (진행 막대)
  function bankLine() {
    var c = state.counts; if (!c || !c.total) return "";
    var mine = Math.min(+c.mine || 0, c.total), pr = pct(mine, c.total);
    return '<div class="bank"><div class="bank-t"><span>📚 문제 은행 <b>' + num(c.total) + "문제</b></span><span>영어 " + num(c.en) + " · 객관식 " + num(c.mc) + " · 단답형 " + num(c.sa) + "</span></div>" +
      '<div class="bank-bar"><i style="width:' + pr + '%"></i></div><div class="bank-m">내가 맞힌 문제 <b>' + num(mine) + "</b> / " + num(c.total) + " (" + pr + "%)" + (pr === 100 ? " 👑 전부 정복!" : "") + "</div></div>";
  }
  // 분야 배지 단계: 그 분야 문제 중 정복(한 번이라도 맞힘)한 비율. 한 번 받은 단계는 내려가지 않아요
  var TIERS = [
    { name: "도전 중", icon: "⚪", at: 0 }, { name: "브론즈", icon: "🥉", at: 0.25 }, { name: "실버", icon: "🥈", at: 0.5 },
    { name: "골드", icon: "🥇", at: 0.75 }, { name: "퀸", icon: "👑", at: 1 }
  ];
  // Brain Queen 등급: 8개 분야가 모두 그 단계 이상이면
  var QUEENS = [
    null,
    { name: "브론즈 퀸", en: "Bronze Brain Queen", icon: "🥉", color: "#a0663a", rule: "8개 분야 모두 🥉 브론즈 (25% 정복)" },
    { name: "실버 퀸", en: "Silver Brain Queen", icon: "🥈", color: "#6b7a90", rule: "8개 분야 모두 🥈 실버 (50% 정복)" },
    { name: "골드 퀸", en: "Gold Brain Queen", icon: "🥇", color: "#b8860b", rule: "8개 분야 모두 🥇 골드 (75% 정복)" },
    { name: "그랜드 브레인 퀸", en: "Grand Brain Queen", icon: "👑", color: "#7a2e8e", rule: "8개 분야 모두 👑 100% 정복" }
  ];
  function tierOf(cat) { return +(((state.counts || {}).tiers || {})[cat] || 0); }
  function queenLevel() { return +((state.counts || {}).queen || 0); }
  function queenChip() {
    var q = queenLevel();
    if (q) return QUEENS[q].icon + " " + QUEENS[q].name;
    var sum = CATS.reduce(function (t, c) { return t + tierOf(c.id); }, 0);
    return "🏅 배지 단계 " + sum + "/32";
  }
  function queenCard(withCert) {
    var c = state.counts; if (!c || !c.total) return "";
    var q = queenLevel(), next = Math.min(q + 1, 4);
    var have = CATS.filter(function (x) { return tierOf(x.id) >= next; }).length;
    var steps = QUEENS.slice(1).map(function (Q, i) {
      var on = q >= i + 1;
      return '<div class="qstep' + (on ? " on" : "") + (q + 1 === i + 1 ? " next" : "") + '" style="--qc:' + Q.color + '"><span class="ic">' + Q.icon + "</span><b>" + Q.name + "</b><small>" + Q.rule.replace("8개 분야 모두 ", "모든 분야 ") + "</small></div>";
    }).join("");
    return '<div class="card queen"><div class="queen-top"><div><h2>👑 Brain Queen ' + (q ? '<span class="pill gold">' + QUEENS[q].icon + " " + QUEENS[q].name + "</span>" : '<span class="small muted">아직 도전 중</span>') + "</h2>" +
      '<p class="small muted" style="margin:0">' + (q >= 4 ? "모든 분야를 100% 정복했어요. 최고 등급이에요! 🎉" : "다음 등급 <b>" + QUEENS[next].icon + " " + QUEENS[next].name + "</b>까지: " + TIERS[next].icon + " " + TIERS[next].name + " 이상인 분야 <b>" + have + " / 8</b>") + "</p></div>" +
      (withCert && q ? '<button class="btn gold" id="cert">📜 인증서 받기</button>' : "") + "</div>" +
      '<div class="qsteps">' + steps + "</div></div>";
  }
  function badgeCard() {
    return '<div class="card"><h2>🏅 분야 배지 <span class="small muted">그 분야 문제를 정복할수록 🥉 → 🥈 → 🥇 → 👑</span></h2>' + badgeGrid() + "</div>";
  }
  function badgeGrid() {
    var c = state.counts || {}, cats = c.cats || {}, mine = c.mine_cats || {};
    return '<div class="badges">' + CATS.map(function (x) {
      var t = tierOf(x.id), n = +(cats[x.id] || 0), m = Math.min(+(mine[x.id] || 0), n), T = TIERS[t];
      var need = t < 4 && n ? Math.max(0, Math.ceil(n * TIERS[t + 1].at) - m) : 0;
      return '<div class="badge t' + t + '" title="' + esc(x.name) + '"><div class="ic">' + x.bicon + '<span class="tier">' + (t ? T.icon : "") + "</span></div><b>" + esc(x.badge) + "</b>" +
        "<small>" + x.icon + " " + esc(x.short) + " · " + (t ? T.name : "도전 중") + "</small>" +
        (c.cats ? '<div class="bbar"><i style="width:' + pct(m, n) + '%;background:' + x.color + '"></i></div><small><b>' + num(m) + "</b> / " + num(n) + " 정복</small>" +
          '<small class="muted">' + (!n ? "문제 준비 중" : t >= 4 ? "완전 정복! 👑" : "다음 " + TIERS[t + 1].icon + "까지 " + need + "문제") + "</small>" : "") + "</div>";
    }).join("") + "</div>";
  }
  function shareDaily(d10) {
    var okN = d10.filter(function (x) { return x === 1; }).length;
    var txt = "🧠 MY Brain Up " + kday().slice(5).replace("-", "/") + " 오늘의 10문제 " + okN + "/10\n" + d10.map(function (x) { return x === 1 ? "🟩" : "🟥"; }).join("") + "\n#BrainUp #MYeVerse";
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast("복사했어요! 친구에게 붙여 넣어 보세요."); }, function () { prompt("복사해서 쓰세요", txt); });
  }

  // ======================================================================
  //  문제 풀기
  // ======================================================================
  var play = null, timerT = null;
  function stopTimer() { clearInterval(timerT); timerT = null; }
  function closeOverlay() { var o = $("#overlay"); o.classList.add("hidden"); o.innerHTML = ""; }
  function overlay(html) { var o = $("#overlay"); o.innerHTML = '<div class="modal">' + html + "</div>"; o.classList.remove("hidden"); return o; }

  function startPlay(mode, qtype) {
    play = { mode: mode, qtype: qtype === "mc" || qtype === "sa" ? qtype : null, q: null, res: null, sess: { n: 0, ok: 0, pts: 0 }, busy: false,
      total: mode === "random" ? state.round : 0, log: [] };
    nextQ();
  }
  // 라벨은 "지금 이 문제"의 모드로 보여 줘요 (풀던 다른 모드 문제가 먼저 나올 수 있어서)
  function modeLabel() { var m = (play.q && play.q.mode) || play.mode; return m === "daily" ? "📅 오늘의 10문제" : m === "review" ? "📝 오답 다시 풀기" : play.qtype === "mc" ? "✅ 객관식" : play.qtype === "sa" ? "✏️ 단답형" : "🎲 랜덤"; }
  function nextQ() {
    stopTimer();
    $("#main").innerHTML = '<div class="card center muted">문제를 고르는 중… 🎲</div>';
    rpc("bu_next", { p_mode: play.mode, p_qtype: play.qtype }).then(function (q) {
      if (q.crown) return showCrown();
      if (q.daily_done) return loadMine().then(function () { viewDailyDone(); });
      if (q.empty) return viewEmpty();
      // 다른 모드에서 풀다 만 문제가 있으면 그 문제만 먼저 풀고, 다음부터는 고른 모드로 돌아가요
      if (q.resumed && q.mode && q.mode !== play.mode) toast("풀다 만 문제가 있어서 그 문제부터 마무리할게요.");
      play.q = q; play.res = null; play.hint = q.hint || null; play.removed = q.fifty || [];
      play.order = shuffle([0, 1, 2, 3].slice(0, (q.choices || []).length));
      play.deadline = Date.now() + (q.left == null ? q.limit : q.left) * 1000;
      renderQ();
    }).catch(function (e) {
      if (isMissing(e)) { state.missing = true; state.err = e.message; return viewMissing(); }
      if (/BU_NO_PROFILE/.test(e.message)) return viewNick(true);
      $("#main").innerHTML = '<div class="card center"><p class="err">' + esc(errMsg(e)) + '</p><div class="row-btns" style="justify-content:center"><a class="btn" href="#/">홈으로</a><button class="btn navy" id="again">다시 시도</button></div></div>';
      $("#again").onclick = nextQ;
    });
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function viewEmpty() {
    var msg = play.mode === "review" ? "오답 노트가 비어 있어요. 멋져요! 🎉" : "아직 문제가 없어요. 선생님이 문제를 올리면 풀 수 있어요.";
    $("#main").innerHTML = '<div class="card center"><div style="font-size:48px">' + (play.mode === "review" ? "🎉" : "📭") + "</div><h2>" + msg + '</h2><div class="row-btns" style="justify-content:center"><a class="btn navy" href="#/">홈으로</a></div></div>';
  }

  function renderQ() {
    var q = play.q, c = CAT[q.category] || {}, en = q.lang === "en";
    var html = '<div class="play-top"><span class="pill">' + modeLabel() + (q.idx ? " " + q.idx + "/10" : play.total ? " " + (play.sess.n + 1) + "/" + play.total : "") + "</span>" + catPill(q.category) + langPill(q.lang) +
      '<span class="pill ' + (q.qtype === "sa" ? "gold" : "") + '">' + (q.qtype === "sa" ? "✏️ 단답형 2점" : "✅ 객관식 1점") + (en ? " +1" : "") + "</span>" +
      (state.profile && state.profile.double_next ? '<span class="pill gold">👑 점수 2배</span>' : "") +
      '<span class="sp"></span><span class="small muted">이번 판 ' + play.sess.ok + "/" + play.sess.n + " · +" + play.sess.pts + "점</span></div>";
    html += '<div class="timer" id="tm"><i style="width:100%"></i></div>';
    html += '<div class="card qcard" style="border-top:5px solid ' + (c.color || "#888") + '">';
    html += '<div class="qtext ' + (en ? "en" : "") + '" ' + (en ? 'lang="en"' : "") + ">" + esc(q.question) + "</div>";
    html += '<div id="kohint">' + (play.hint ? '<div class="kohint">💬 ' + esc(play.hint) + "</div>" : "") + "</div>";
    if (q.qtype === "mc") {
      html += '<div class="choices" id="ch">' + play.order.map(function (oi, k) {
        var gone = play.removed.indexOf(oi + 1) >= 0;
        return '<button class="choice' + (gone ? " gone" : "") + '" data-i="' + (oi + 1) + '"' + (gone ? " disabled" : "") + ' lang="' + (en ? "en" : "ko") + '"><span class="no">' + (k + 1) + "</span><span>" + esc(q.choices[oi]) + "</span></button>";
      }).join("") + "</div>";
    } else {
      html += '<form class="sa" id="saF"><input id="saI" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" placeholder="' + (en ? "Type your answer" : "정답을 입력하세요") + '"><button class="btn navy">제출</button></form>';
    }
    html += '<div class="items" id="items">' +
      (q.qtype === "mc" ? '<button class="btn sm" id="i50"' + (play.removed.length || itemsLeft("fifty") <= 0 ? " disabled" : "") + ">✂️ 50:50 (" + itemsLeft("fifty") + ")</button>" : "") +
      (play.mode !== "daily" ? '<button class="btn sm" id="iSkip"' + (itemsLeft("skip") <= 0 ? " disabled" : "") + ">⏭️ 건너뛰기 (" + itemsLeft("skip") + ")</button>" : "") +
      (en && q.has_ko && !play.hint ? '<button class="btn sm" id="iKo">💬 한국어 보기 <span class="small muted">(보너스 −1)</span></button>' : "") +
      '<span class="sp" style="flex:1"></span><button class="btn sm" id="quit">그만하기</button></div>';
    html += '<div id="res"></div></div>';
    $("#main").innerHTML = html;

    if (q.qtype === "mc") $$("#ch .choice").forEach(function (b) { b.onclick = function () { submit(b.dataset.i, b); }; });
    else { $("#saF").onsubmit = function (ev) { ev.preventDefault(); submit($("#saI").value); }; setTimeout(function () { var i = $("#saI"); if (i) i.focus(); }, 50); }
    if ($("#i50")) $("#i50").onclick = useFifty;
    if ($("#iSkip")) $("#iSkip").onclick = useSkip;
    if ($("#iKo")) $("#iKo").onclick = useHint;
    $("#quit").onclick = quit;
    tick(); timerT = setInterval(tick, 250);
  }
  function tick() {
    if (!play || play.res) return stopTimer();
    var left = Math.max(0, play.deadline - Date.now()), frac = left / (play.q.limit * 1000);
    var el = $("#tm"); if (!el) return stopTimer();
    el.firstChild.style.width = (frac * 100).toFixed(1) + "%";
    el.classList.toggle("low", left < 8000);
    if (left <= 0) { stopTimer(); submit("", null, true); }
  }
  function submit(given, btn, timeUp) {
    if (play.busy || play.res) return;
    if (!timeUp && play.q.qtype === "sa" && !String(given).trim()) { $("#saI").classList.add("shake"); setTimeout(function () { $("#saI").classList.remove("shake"); }, 400); return; }
    play.busy = true; stopTimer();
    $$("#ch .choice, #saF button, #saI, #items button").forEach(function (x) { x.disabled = true; });
    rpc("bu_answer", { p_given: String(given) }).then(function (r) {
      play.busy = false; play.res = r; play.given = given;
      play.sess.n++; if (r.ok) play.sess.ok++; play.sess.pts += r.points || 0;
      if (!r.gone) play.log.push({ q: play.q, r: r, given: given });
      showResult(r, timeUp);
    }).catch(function (e) {
      play.busy = false;
      toast(errMsg(e));
      setTimeout(nextQ, 800);
    });
  }
  function showResult(r, timeUp) {
    if (r.gone) { toast("이 문제는 지워졌어요. 다음 문제로 갈게요."); return nextQ(); }
    var en = r.lang === "en", h = "";
    if (r.qtype === "mc") {
      $$("#ch .choice").forEach(function (b) {
        if (isAns(r, b.dataset.i)) b.classList.add("right");
        else if (b.dataset.i === String(play.given)) b.classList.add("wrong");
      });
    }
    var ansTxt = ansText(r);
    h += '<div class="result ' + (r.ok ? "ok" : "no") + '">';
    h += r.ok ? '<h3>⭕ 정답! <span class="pop">+' + r.points + "점</span>" + (r.double ? ' <span class="pill gold">👑 2배!</span>' : "") + "</h3>" : "<h3>" + (timeUp || r.timeout ? "⏰ 시간이 끝났어요" : "❌ 아쉬워요!") + "</h3>";
    if (!r.ok || r.qtype === "sa") h += "<p>정답: <b>" + esc(ansTxt) + "</b>" + (r.qtype === "sa" && !r.ok && play.given ? ' <span class="small muted">(내 답: ' + esc(play.given) + ")</span>" : "") + "</p>";
    if (r.explain) h += "<p>💡 " + esc(r.explain) + "</p>";
    if (en && r.ko) h += '<p class="small">💬 ' + esc(r.ko) + "</p>";
    var roundEnd = play.total && play.sess.n >= play.total, dailyEnd = r.mode === "daily" && r.d10len >= 10;
    if (dailyEnd) h += "<p>🎉 오늘의 10문제 완주! <b>+3점</b> 보너스가 들어 있어요." + (r.morning ? " 🌅 <b>아침 보너스 +" + r.morning_pts + "점</b>도 받았어요!" : "") + "</p>";
    h += '<div class="row-btns"><button class="btn navy big" id="nx">' + (roundEnd || dailyEnd ? "결과 보기 ▶" : "다음 문제 ▶") + '</button><button class="btn" id="quit2">그만하기</button></div></div>';
    $("#res").innerHTML = h;
    $("#items").classList.add("hidden");
    var top = $(".play-top .small"); if (top) top.textContent = "이번 판 " + play.sess.ok + "/" + play.sess.n + " · +" + play.sess.pts + "점";
    $("#nx").onclick = roundEnd ? viewRoundDone : dailyEnd ? function () { loadMine().then(viewDailyDone); } : nextQ;
    $("#quit2").onclick = quit;
    $("#nx").focus();
    // 내 기록(홈 화면용)은 조용히 새로 불러와요
    if (r.double && state.profile) state.profile.double_next = false;
    var before = Object.assign({}, (state.counts || {}).tiers || {}), qBefore = queenLevel(), had = !!(state.counts && state.counts.tiers);
    loadMine().then(function () {
      if (!had || !r.ok) return;
      var ups = CATS.filter(function (c) { return tierOf(c.id) > (+before[c.id] || 0); });
      if (ups.length || queenLevel() > qBefore) showTierUp(ups, queenLevel() > qBefore ? queenLevel() : 0);
    }).catch(function () {});
  }
  // 그만하기: 푼 문제가 있으면 이번 판 결과를 보여 줘요 (오늘의 10문제는 홈에서 이어 풀기)
  function quit() {
    stopTimer();
    if (play && play.sess.n > 0 && play.mode !== "daily") return viewRoundDone();
    location.hash = "#/"; route();
  }
  function viewRoundDone() {
    stopTimer();
    var s = play.sess, L = play.log, rate = pct(s.ok, s.n), wrong = L.filter(function (x) { return !x.r.ok; });
    var en = L.filter(function (x) { return x.r.lang === "en"; }), enOk = en.filter(function (x) { return x.r.ok; }).length;
    var label = play.mode === "review" ? "오답 다시 풀기" : (play.qtype === "mc" ? "객관식" : play.qtype === "sa" ? "단답형" : "랜덤") + " " + (play.total ? play.total + "문제" : "무제한");
    var row = L.map(function (x) { return x.r.ok ? "🟩" : "🟥"; }).join("");
    var h = '<div class="card center"><div style="font-size:60px" class="pop">' + (rate === 100 ? "👑" : rate >= 80 ? "🏆" : rate >= 50 ? "👍" : "💪") + "</div>" +
      "<h2>" + esc(label) + " 끝! " + s.n + "문제 중 " + s.ok + "개 맞혔어요</h2>" +
      '<div class="kpis" style="max-width:560px;margin:12px auto">' + kpi(rate + "%", "정답률") + kpi("+" + s.pts + "점", "이번 판 점수") + (en.length ? kpi(enOk + "/" + en.length, "🌏 영어 문제") : "") + "</div>" +
      '<div class="dots" style="justify-content:center">' + L.map(function (x) { return "<i class='" + (x.r.ok ? "o" : "x") + "'></i>"; }).join("") + "</div>" +
      '<p class="muted">' + (rate === 100 ? "완벽해요! 오늘의 상식 퀸!" : rate >= 80 ? "대단해요! 조금만 더 하면 만점이에요." : rate >= 50 ? "좋아요! 틀린 문제를 확인하고 한 판 더?" : "괜찮아요. 풀수록 똑똑해져요! 🧠") + "</p>" +
      '<div class="row-btns" style="justify-content:center"><button class="btn navy big" id="again">🔁 한 판 더</button><button class="btn gold" id="share">📋 결과 복사</button><a class="btn" href="#/">🏠 홈으로</a></div></div>';
    if (wrong.length) {
      h += '<div class="card"><h2>📝 이번 판에서 틀린 문제 <span class="small muted">' + wrong.length + "개 · 오답 노트에도 들어가요</span></h2>" + wrong.map(function (x) {
        var r = x.r, ans = ansText(r);
        var mine = r.qtype === "mc" ? (x.given ? (r.choices || [])[+x.given - 1] : "") : x.given;
        return '<div class="wrong-item"><b>' + ((CAT[r.category] || {}).icon || "") + " " + esc(x.q.question) + "</b>" +
          "<p>정답: <b>" + esc(ans) + "</b>" + (mine ? ' <span class="small muted">(내 답: ' + esc(mine) + ")</span>" : r.timeout ? ' <span class="small muted">(시간 초과)</span>' : "") + "</p>" +
          (r.explain ? "<p>💡 " + esc(r.explain) + "</p>" : "") + (r.lang === "en" && r.ko ? '<p class="small">💬 ' + esc(r.ko) + "</p>" : "") + "</div>";
      }).join("") + "</div>";
    }
    $("#main").innerHTML = h;
    window.scrollTo(0, 0);
    $("#again").onclick = function () { startPlay(play.mode, play.qtype); };
    $("#share").onclick = function () {
      var txt = "🧠 MY Brain Up " + label + " " + s.ok + "/" + s.n + " (" + rate + "%)\n" + row + "\n#BrainUp #MYeVerse";
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast("복사했어요! 친구에게 붙여 넣어 보세요."); }, function () { prompt("복사해서 쓰세요", txt); });
    };
  }
  function showTierUp(ups, queen) {
    var h = "";
    if (queen) {
      var Q = QUEENS[queen];
      h += '<div class="big pop">' + Q.icon + "</div><h2>" + Q.name + " 등급 달성!</h2><p>" + Q.rule + "을 해냈어요. 정말 대단해요!</p>";
    } else {
      var c = ups[0], T = TIERS[tierOf(c.id)];
      h += '<div class="big pop">' + c.bicon + "</div><h2>" + T.icon + " " + esc(c.name) + " " + T.name + " 달성!</h2><p>" + esc(c.badge) + " 배지가 " + T.name + " 단계가 되었어요." + (ups.length > 1 ? " (그 밖에 " + (ups.length - 1) + "개 분야도 올랐어요)" : "") + "</p>";
    }
    h += '<div class="row-btns" style="justify-content:center">' + (queen ? '<button class="btn gold" id="cert2">📜 인증서 받기</button>' : "") + '<button class="btn navy" id="ok">좋아요!</button></div>';
    var o = overlay(h);
    $("#ok", o).onclick = closeOverlay;
    if (queen) $("#cert2", o).onclick = function () { downloadCert(queen); };
  }
  // 📜 Brain Queen 인증서 (PNG)
  function downloadCert(level) {
    var Q = QUEENS[level]; if (!Q) return;
    var W = 1600, H = 1130, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var g = cv.getContext("2d"), F = '"Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';
    function txt(t, x, y, size, color, weight, font) { g.font = (weight || 400) + " " + size + "px " + (font || F); g.fillStyle = color; g.textAlign = "center"; g.fillText(t, x, y); }
    function draw(img) {
      g.fillStyle = "#fffcf6"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "#1e3768"; g.lineWidth = 18; g.strokeRect(30, 30, W - 60, H - 60);
      g.strokeStyle = "#c8962a"; g.lineWidth = 4; g.strokeRect(62, 62, W - 124, H - 124);
      if (img) g.drawImage(img, W / 2 - 55, 95, 110, 110);
      txt("CERTIFICATE OF ACHIEVEMENT", W / 2, 250, 34, "#c8962a", 700, "Georgia, serif");
      txt("MY Brain Up · 풀수록 똑똑해지는 랜덤 상식 퀴즈", W / 2, 300, 26, "#6a6f80", 500);
      txt(Q.icon + " " + Q.en, W / 2, 410, 72, Q.color, 800, "Georgia, serif");
      txt(Q.name, W / 2, 470, 34, Q.color, 700);
      var who = (state.counts && state.counts.name) || (state.profile && state.profile.nickname) || "";
      txt(who, W / 2, 590, 64, "#1c2233", 800);
      g.strokeStyle = "#e6ddcb"; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 260, 615); g.lineTo(W / 2 + 260, 615); g.stroke();
      txt("국어·문학, 영어, 수학, 사회·역사, 과학, 예술·체육, 경제·시사, IT·미래기술", W / 2, 690, 28, "#1c2233", 500);
      txt("8개 분야의 문제를 모두 " + Math.round(TIERS[level].at * 100) + "% 이상 정복하여 이 인증서를 드립니다.", W / 2, 740, 30, "#1c2233", 600);
      txt(kday().replace(/-/g, ". ") + ".", W / 2, 840, 28, "#6a6f80", 500);
      txt("MYeVerse · My English Universe", W / 2, 950, 30, "#1e3768", 700, "Georgia, serif");
      txt("나만의 영어 우주", W / 2, 995, 26, "#1e3768", 600);
      var a = document.createElement("a");
      a.href = cv.toDataURL("image/png"); a.download = "BrainUp_" + Q.en.replace(/ /g, "_") + "_" + kday() + ".png"; a.click();
      toast("📜 인증서를 내려받았어요!");
    }
    var img = new Image(); img.onload = function () { draw(img); }; img.onerror = function () { draw(null); }; img.src = "../assets/myeverse/logo.svg";
  }
  function useFifty() {
    rpc("bu_fifty").then(function (r) {
      play.removed = r.removed || [];
      if (state.profile) { var it = state.profile.items || {}; if (it.day !== kday()) it = { day: kday(), fifty: 0, skip: 0 }; it.fifty = (+it.fifty || 0) + 1; state.profile.items = it; }
      $$("#ch .choice").forEach(function (b) { if (play.removed.indexOf(+b.dataset.i) >= 0) { b.classList.add("gone"); b.disabled = true; } });
      $("#i50").disabled = true; $("#i50").textContent = "✂️ 50:50 (" + itemsLeft("fifty") + ")";
    }).catch(function (e) { toast(errMsg(e)); });
  }
  function useSkip() {
    rpc("bu_skip").then(function () {
      if (state.profile) { var it = state.profile.items || {}; if (it.day !== kday()) it = { day: kday(), fifty: 0, skip: 0 }; it.skip = (+it.skip || 0) + 1; state.profile.items = it; }
      nextQ();
    }).catch(function (e) { toast(errMsg(e)); });
  }
  function useHint() {
    rpc("bu_hint").then(function (r) {
      play.hint = r.ko;
      $("#kohint").innerHTML = '<div class="kohint">💬 ' + esc(r.ko) + "</div>";
      $("#iKo").remove();
    }).catch(function (e) { toast(errMsg(e)); });
  }
  function showCrown() {
    $("#main").innerHTML = '<div class="card center muted">👑</div>';
    var o = overlay('<div class="big pop">👑</div><h2>왕관 찬스!</h2><p>축하해요! <b>다음 문제 점수가 2배</b>예요.<br>(맞히면 단답형 4점, 영어 문제는 보너스까지 2배!)</p>' +
      '<div class="row-btns" style="justify-content:center"><button class="btn gold big" id="ok">좋아요, 다음 문제 ▶</button></div>');
    $("#ok", o).onclick = function () {
      $("#ok", o).disabled = true;
      rpc("bu_claim_crown", {}).then(function () { if (state.profile) state.profile.double_next = true; closeOverlay(); nextQ(); })
        .catch(function (e) { toast(errMsg(e)); closeOverlay(); nextQ(); });
    };
  }
  function viewDailyDone() {
    var d10 = my().today.d10 || [], okN = d10.filter(function (x) { return x === 1; }).length;
    $("#main").innerHTML = '<div class="card center"><div style="font-size:56px">' + (okN === 10 ? "👑" : okN >= 7 ? "🏆" : "📅") + "</div><h2>오늘의 10문제 " + okN + " / 10</h2>" +
      '<div class="dots" style="justify-content:center">' + d10.map(function (x) { return "<i class='" + (x === 1 ? "o" : "x") + "'></i>"; }).join("") + "</div>" +
      '<p class="muted">' + (okN === 10 ? "만점이에요! 오늘의 상식 퀸!" : "내일 또 새로운 10문제가 나와요.") + "</p>" +
      (my().today.morning ? '<p class="morning got" style="display:inline-block">🌅 아침 보너스 <b>+' + morning().pts + "점</b> 받았어요!</p>" : "") +
      '<div class="row-btns" style="justify-content:center"><button class="btn gold" id="share">📋 결과 복사</button><a class="btn navy" href="#/play/any">🎲 랜덤 문제 더 풀기</a><a class="btn" href="#/">홈으로</a></div></div>';
    $("#share").onclick = function () { shareDaily(d10); };
  }

  // ======================================================================
  //  순위
  // ======================================================================
  function className(g, c) { return g && c ? g + "-" + c : "-"; }
  // 학번 5자리: 학년 1 + 반 2 + 번호 2 (예: 1학년 1반 18번 → 10118)
  function sid(g, c, n) { var p2 = function (v) { return ("0" + v).slice(-2); }; return g && c && n ? g + p2(c) + p2(n) : g && c ? g + "-" + c : "-"; }
  function viewBoard() {
    var tabs = [["week", "⭐ 이번 주"], ["all", "🏆 전체"], ["acc", "🎯 정답률"], ["class", "🏫 반 대항전"]];
    $("#main").innerHTML = '<div class="tabs" id="btabs">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (state.boardTab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + '</div><div id="board" class="card"><p class="muted">불러오는 중…</p></div>';
    $$("#btabs button").forEach(function (b) { b.onclick = function () { state.boardTab = b.dataset.t; viewBoard(); }; });
    var tab = state.boardTab;
    rpc("bu_board", { p_scope: tab }).then(function (rows) {
      var desc = { week: "이번 주(월요일부터) 점수 순위예요. 월요일마다 새로 시작해요!", all: "지금까지 모은 점수 순위예요.", acc: "20문제 이상 푼 사람만 들어가요. 정답률이 같으면 많이 푼 사람이 먼저예요.", class: "이번 주 반 점수 ÷ 반 학생 수 = 1인당 평균 점수로 겨뤄요. 반 친구들이 많이 참여할수록 유리해요!" }[tab];
      var h = '<p class="small muted" style="margin-top:0">' + desc + "</p>";
      if (tab !== "class" && state.profile && state.profile.hide_rank) h += '<p class="small pill gold" style="white-space:normal">🙈 나는 지금 순위표에서 빠져 있어요. 내 줄은 나에게만 보여요. (📊 내 기록에서 바꿀 수 있어요)</p>';
      if (!rows.length) { $("#board").innerHTML = h + '<p class="center muted">아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!</p>'; return; }
      var medal = function (r) { return r === 1 ? "🥇" : r === 2 ? "🥈" : r === 3 ? "🥉" : r; };
      if (tab === "class") {
        h += '<div class="tbl-wrap"><table><tr><th>순위</th><th>반</th><th class="num">1인당 평균</th><th class="num">참여</th><th class="num">반 점수</th><th class="num">정답률</th></tr>' +
          rows.map(function (r) { return "<tr><td class='medal'>" + medal(r.rank) + "</td><td><b>" + className(r.grade, r.class_no) + "</b></td><td class='num'><b>" + r.avg_pts + "</b>점</td><td class='num'>" + r.players + "/" + r.size + "명</td><td class='num'>" + num(r.pts) + "</td><td class='num'>" + pct(r.ok, r.n) + "%</td></tr>"; }).join("") + "</table></div>";
      } else {
        h += '<div class="tbl-wrap"><table><tr><th>순위</th><th>닉네임</th>' + (state.admin ? "<th>이름</th><th>학번</th>" : "") + '<th class="num">' + (tab === "acc" ? "정답률" : "점수") + '</th><th class="num">' + (tab === "acc" ? "점수" : "정답률") + '</th><th class="num">푼 문제</th><th class="num">배지</th></tr>' +
          rows.map(function (r) {
            return "<tr class='" + (r.me ? "me" : "") + "'><td class='medal'>" + medal(r.rank) + "</td><td>" + '<mv-face nick="' + esc(r.nickname) + '" size="28"></mv-face>' + esc(r.nickname) + (r.me ? " (나)" : "") + (r.hidden ? ' <span title="순위표에서 빠짐">🙈</span>' : "") + "</td>" + (state.admin ? "<td>" + esc(r.name || r.email || "") + "</td><td>" + (r.grade ? r.grade * 10000 + r.class_no * 100 + (r.no || 0) : "") + "</td>" : "") +
              "<td class='num'><b>" + (tab === "acc" ? r.acc + "%" : num(r.pts)) + "</b></td><td class='num'>" + (tab === "acc" ? num(r.pts) : r.acc + "%") + "</td><td class='num'>" + num(r.n) + "</td><td class='num'>" + (r.queen ? '<span title="' + QUEENS[r.queen].name + '">' + QUEENS[r.queen].icon + "👑</span> " : "") + (r.tiers || 0) + "</td></tr>";
          }).join("") + "</table></div>";
      }
      $("#board").innerHTML = h;
    }).catch(function (e) { $("#board").innerHTML = '<p class="err">' + esc(errMsg(e)) + "</p>"; });
  }

  // ======================================================================
  //  내 기록
  // ======================================================================
  function viewMe() {
    var m = my(), t = m.total, p = state.profile;
    var h = '<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0;flex:1">📊 ' + esc(p.nickname) + "님의 기록</h2><a class='btn sm' href='#/nick'>✏️ 닉네임 바꾸기</a></div>" +
      '<div class="chk"><div><b>🙈 순위표에서 나 빼기</b><span class="small muted">켜면 친구들이 보는 순위표에 내 닉네임이 나오지 않아요. 나는 내 순위를 볼 수 있고, 점수·기록·반 대항전 점수는 그대로 쌓여요. (선생님 화면에는 보여요)</span></div><label class="switch"><input type="checkbox" id="hideRank"' + (p.hide_rank ? " checked" : "") + "><span></span></label></div>" +
      '<div class="kpis" style="margin-top:12px">' +
      kpi(num(t.pts) + "점", "모은 점수") + kpi(num(t.n), "푼 문제") + kpi(pct(t.ok, t.n) + "%", "정답률") +
      kpi("🔥 " + m.streak.cur + "일", "연속 도전 (최고 " + m.streak.best + "일)") + kpi(pct(t.mc_ok, t.mc_n) + "%", "객관식 " + t.mc_ok + "/" + t.mc_n) +
      kpi(pct(t.sa_ok, t.sa_n) + "%", "단답형 " + t.sa_ok + "/" + t.sa_n) + kpi(pct(t.en_ok, t.en_n) + "%", "🌏 영어 " + t.en_ok + "/" + t.en_n) + "</div></div>";

    h += '<div class="card"><h2>📚 분야별 정답률</h2><div class="bars">' + CATS.map(function (c) {
      var a = t.cats[c.id] || [0, 0], pr = pct(a[1], a[0]);
      return '<div class="bar"><span>' + c.icon + " " + esc(c.short) + '</span><span class="tr"><i style="width:' + pr + "%;background:" + c.color + '"></i></span><span class="small">' + (a[0] ? pr + "% (" + a[1] + "/" + a[0] + ")" : "-") + "</span></div>";
    }).join("") + "</div></div>";

    var days = []; for (var i = 13; i >= 0; i--) days.push(addDays(kday(), -i));
    var byDay = {}; m.rows.forEach(function (r) { byDay[r.day] = r; });
    var mx = Math.max.apply(null, days.map(function (d) { return (byDay[d] || {}).n || 0; }).concat([1]));
    h += '<div class="card"><h2>📅 최근 2주</h2><div class="days">' + days.map(function (d) {
      var r = byDay[d] || { n: 0 };
      return '<div title="' + d + " · " + r.n + '문제"><span>' + (r.n || "") + '</span><i style="height:' + Math.round(70 * r.n / mx) + 'px"></i><span>' + d.slice(8) + "</span></div>";
    }).join("") + "</div></div>";

    var d10rows = m.rows.filter(function (r) { return (r.d10 || []).length; }).sort(function (a, b) { return a.day < b.day ? 1 : -1; }).slice(0, 30);
    h += '<div class="card"><h2>📅 나의 오늘의 10문제 기록 <span class="small muted">최근 ' + d10rows.length + "일</span></h2>" +
      (d10rows.length ? '<div class="tbl-wrap"><table><tr><th>날짜</th><th>결과</th><th class="num">정답</th><th class="num">점수</th><th>완주 시각</th><th class="num">걸린 시간</th><th>🌅</th></tr>' +
        d10rows.map(function (r) {
          var done = r.d10.length >= 10;
          return "<tr><td>" + r.day.slice(5).replace("-", ".") + "</td><td>" + d10Dots(r.d10) + "</td><td class='num'><b>" + d10Ok(r) + "</b>/" + (done ? 10 : r.d10.length) + "</td><td class='num'>" + (r.d10_start ? r.d10_pts : "-") + "</td><td>" + (done ? fmtTime(r.d10_at) : '<span class="small muted">진행 중</span>') + "</td><td class='num'>" + fmtDur(durSec(r)) + "</td><td>" + (r.morning ? "🌅" : "") + "</td></tr>";
        }).join("") + "</table></div>" : '<p class="muted">아직 기록이 없어요. <a href="#/daily">오늘의 10문제</a>에 도전해 보세요!</p>') + "</div>";
    h += queenCard(true) + badgeCard();
    h += '<div class="card"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0;flex:1">📝 오답 노트</h2>' + (state.wrongN ? '<a class="btn navy sm" href="#/review">▶ 오답 다시 풀기</a>' : "") + '</div><div id="wrong" style="margin-top:10px"><p class="muted">불러오는 중…</p></div></div>';
    $("#main").innerHTML = h;
    if ($("#cert")) $("#cert").onclick = function () { downloadCert(queenLevel()); };
    $("#hideRank").onchange = function () {
      var c = this, v = c.checked;
      rpc("bu_set_hide", { p_hide: v }).then(function () { state.profile.hide_rank = v; toast(v ? "🙈 이제 순위표에서 내가 안 보여요" : "순위표에 다시 나와요"); })
        .catch(function (e) { c.checked = !v; toast(isMissing(e) ? "선생님이 앱을 업데이트하면 쓸 수 있어요." : errMsg(e)); });
    };
    rpc("bu_wrong_list").then(function (list) {
      if (!list.length) { $("#wrong").innerHTML = '<p class="muted">틀린 문제가 없어요. 🎉</p>'; return; }
      $("#wrong").innerHTML = list.map(function (w) {
        var ans = ansText(w);
        return '<details class="wrong-item"><summary>' + (CAT[w.category] || {}).icon + " " + esc(w.question) + "</summary>" +
          "<p>정답: <b>" + esc(ans) + "</b></p>" + (w.explain ? "<p>💡 " + esc(w.explain) + "</p>" : "") + (w.lang === "en" && w.ko ? '<p class="small">💬 ' + esc(w.ko) + "</p>" : "") + "</details>";
      }).join("");
    }).catch(function (e) { $("#wrong").innerHTML = '<p class="err">' + esc(errMsg(e)) + "</p>"; });
  }
  function kpi(v, l) { return '<div class="kpi"><b>' + v + "</b><span>" + l + "</span></div>"; }

  // ======================================================================
  //  교사 화면
  // ======================================================================
  var T = { questions: null, qstats: null, roster: null, upload: null };
  function viewTeacher() {
    var tabs = [["upload", "📤 문제 올리기"], ["questions", "📚 문제 목록"], ["students", "👩‍🎓 학생 기록"], ["daily", "📅 오늘의 10문제"], ["poster", "🖨️ QR 포스터"], ["settings", "⚙️ 설정"]];
    $("#main").innerHTML = '<div class="tabs" id="ttabs">' + tabs.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (state.tTab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + '</div><div id="tbody"></div>';
    $$("#ttabs button").forEach(function (b) { b.onclick = function () { state.tTab = b.dataset.t; lset("bu.tTab", state.tTab); viewTeacher(); }; });
    (({ upload: tUpload, questions: tQuestions, students: tStudents, daily: tDaily, poster: tPoster, settings: tSettings })[state.tTab] || tUpload)();
  }
  function loadQuestions(force) {
    if (T.questions && !force) return Promise.resolve(T.questions);
    return all(function () { return client().from("bu_questions").select("id,category,qtype,lang,question,choices,answer,explain,ko,grade,level,active,batch,created_at").order("id", { ascending: false }); })
      .then(function (q) { T.questions = q; return q; });
  }
  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = XLSX_URL; s.onload = function () { ok(window.XLSX); }; s.onerror = function () { no(new Error("엑셀 도구를 불러오지 못했어요")); }; document.head.appendChild(s); });
  }

  // ---------- 📤 문제 올리기 ----------
  function tUpload() {
    var po = lget("bu.promptOpt", { cat: "", count: 20, grade: "", enRatio: 0.3, saRatio: 0.3, topic: "" });
    var h = '<div class="card"><h2>1. 문제 만들기 (제미나이 · 챗지피티)</h2>' +
      '<p class="small muted">조건을 고르고 <b>프롬프트 복사</b>를 눌러 AI에게 붙여 넣으세요. AI가 만든 표를 그대로 복사해서 아래 <b>2번</b>에 붙여 넣으면 돼요. 엑셀 템플릿에 직접 써도 돼요.</p>' +
      '<div class="form"><div class="row">' +
      '<label>분야<select id="pCat"><option value="">8개 분야 골고루</option>' + CATS.map(function (c) { return '<option value="' + c.id + '"' + (po.cat === c.id ? " selected" : "") + ">" + c.icon + " " + c.name + "</option>"; }).join("") + "</select></label>" +
      '<label>개수<input id="pCnt" type="number" min="5" max="50" value="' + po.count + '"></label>' +
      '<label>학년<select id="pGr"><option value="">1~3학년</option><option' + (po.grade == 1 ? " selected" : "") + '>1</option><option' + (po.grade == 2 ? " selected" : "") + '>2</option><option' + (po.grade == 3 ? " selected" : "") + ">3</option></select></label>" +
      '<label>영어 문제 비율<select id="pEn">' + [0, 0.2, 0.3, 0.5, 1].map(function (v) { return '<option value="' + v + '"' + (+po.enRatio === v ? " selected" : "") + ">" + Math.round(v * 100) + "%</option>"; }).join("") + "</select></label>" +
      '<label>단답형 비율<select id="pSa">' + [0, 0.2, 0.3, 0.5, 1].map(function (v) { return '<option value="' + v + '"' + (+po.saRatio === v ? " selected" : "") + ">" + Math.round(v * 100) + "%</option>"; }).join("") + "</select></label>" +
      "</div>" +
      '<label>주제나 단원 (선택)<input id="pTopic" placeholder="예: 1학년 과학 · 물질의 상태 / 세계의 수도 / 올림픽" value="' + esc(po.topic || "") + '"></label></div>' +
      '<div class="row-btns"><button class="btn gold" id="pCopy">📋 프롬프트 복사</button><button class="btn" id="pShow">👀 프롬프트 보기</button><button class="btn" id="tpl">📥 엑셀 템플릿 받기</button></div>' +
      '<div id="pBox" class="prompt-box hidden" style="margin-top:10px"></div></div>';

    h += '<div class="card"><h2>2. 올리기</h2>' +
      '<div class="drop" id="drop"><p style="margin:0 0 8px">📄 엑셀(.xlsx)이나 CSV 파일을 여기에 끌어 놓거나</p><label class="btn navy"><input type="file" id="file" accept=".xlsx,.xls,.csv" hidden>파일 고르기</label></div>' +
      '<div class="form" style="margin-top:12px"><label>또는 AI가 만든 표를 그대로 붙여 넣기<textarea id="paste" placeholder="| 분야 | 형식 | 언어 | 문제 | 보기1 | ... 표를 통째로 복사해서 붙여 넣으세요"></textarea></label></div>' +
      '<div class="row-btns"><button class="btn navy" id="check">🔍 검사하기</button></div></div>';
    h += '<div id="preview"></div>';
    $("#tbody").innerHTML = h;

    function opts() {
      var o = { cat: $("#pCat").value, count: +$("#pCnt").value || 20, grade: $("#pGr").value, enRatio: +$("#pEn").value, saRatio: +$("#pSa").value, topic: $("#pTopic").value.trim() };
      lset("bu.promptOpt", o); return o;
    }
    $("#pCopy").onclick = function () { var t = BU.buildPrompt(opts()); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast("프롬프트를 복사했어요. AI에게 붙여 넣으세요!"); }, function () { $("#pBox").textContent = t; $("#pBox").classList.remove("hidden"); }); };
    $("#pShow").onclick = function () { $("#pBox").textContent = BU.buildPrompt(opts()); $("#pBox").classList.toggle("hidden"); };
    $("#tpl").onclick = function () {
      loadXlsx().then(function (X) {
        var wb = X.utils.book_new();
        var ws = X.utils.aoa_to_sheet([BU.HEADERS].concat(BU.EXAMPLES));
        ws["!cols"] = [10, 8, 8, 46, 12, 12, 12, 12, 14, 30, 30, 6, 6].map(function (w) { return { wch: w }; });
        X.utils.book_append_sheet(wb, ws, "문제");
        var g = X.utils.aoa_to_sheet(BU.GUIDE); g["!cols"] = [{ wch: 12 }, { wch: 90 }];
        X.utils.book_append_sheet(wb, g, "쓰는 법");
        X.writeFile(wb, "MY_Brain_Up_문제_템플릿.xlsx");
      }).catch(function (e) { toast(e.message); });
    };
    var drop = $("#drop");
    drop.ondragover = function (e) { e.preventDefault(); drop.classList.add("over"); };
    drop.ondragleave = function () { drop.classList.remove("over"); };
    drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove("over"); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); };
    $("#file").onchange = function () { if (this.files[0]) readFile(this.files[0]); };
    $("#check").onclick = function () {
      var t = $("#paste").value;
      if (!t.trim()) return toast("붙여 넣은 표가 없어요.");
      checkRows(BU.aoaToRows(BU.textToAoa(t)), "붙여넣기");
    };
    if (T.upload) renderPreview();
  }
  function readFile(f) {
    var name = f.name.replace(/\.[^.]+$/, "");
    if (/\.csv$/i.test(f.name)) { f.text().then(function (t) { checkRows(BU.aoaToRows(BU.textToAoa(t)), name); }); return; }
    loadXlsx().then(function (X) {
      return f.arrayBuffer().then(function (buf) {
        var wb = X.read(buf, { type: "array" });
        var sh = wb.Sheets[wb.SheetNames.indexOf("문제") >= 0 ? "문제" : wb.SheetNames[0]];
        checkRows(BU.aoaToRows(X.utils.sheet_to_json(sh, { header: 1, raw: false, defval: "" })), name);
      });
    }).catch(function (e) { toast("파일을 읽지 못했어요: " + e.message); });
  }
  function checkRows(rows, batch) {
    if (!rows.length) return toast("문제를 찾지 못했어요. 첫 줄에 '분야 | 형식 | ... | 문제' 머리글이 있는지 확인해 주세요.");
    $("#preview").innerHTML = '<div class="card muted">검사하는 중…</div>';
    loadQuestions(true).then(function (qs) {
      var ex = new Set(qs.map(function (q) { return BU.norm(q.question); }));
      T.upload = { rows: BU.validate(rows, ex), batch: batch + " · " + kday().slice(5) };
      renderPreview();
    }).catch(function (e) { $("#preview").innerHTML = '<div class="card err">' + esc(errMsg(e)) + "</div>"; });
  }
  function renderPreview() {
    var U = T.upload, rows = U.rows;
    var bad = rows.filter(function (r) { return r.errors.length; }).length, warn = rows.filter(function (r) { return !r.errors.length && r.warns.length; }).length, good = rows.length - bad;
    var h = '<div class="card"><h2>3. 검사 결과</h2><p><span class="pill ok">✅ 올릴 수 있음 ' + good + '</span> <span class="pill gold">⚠️ 그중 확인 필요 ' + warn + '</span> <span class="pill bad">❌ 고쳐야 함 ' + bad + "</span></p>" +
      '<p class="small muted">❌ 줄은 올라가지 않아요. 파일을 고쳐서 다시 올리면 돼요. ⚠️ 줄은 올라가지만 한 번 읽어 봐 주세요.</p>' +
      '<div class="form"><div class="row"><label>묶음 이름 (나중에 한꺼번에 지울 때 써요)<input id="batch" value="' + esc(U.batch) + '"></label><button class="btn navy" id="up"' + (good ? "" : " disabled") + ">📤 " + good + "문제 올리기</button></div></div>" +
      '<div class="tbl-wrap" style="margin-top:10px"><table><tr><th>줄</th><th>상태</th><th>분야</th><th>형식</th><th>문제 · 보기 · 정답</th><th>해설 · 번역</th></tr>' +
      rows.map(function (r) {
        var st = r.errors.length ? '<span class="st-err">❌ ' + r.errors.map(esc).join("<br>❌ ") + "</span>" : r.warns.length ? '<span class="st-warn">⚠️ ' + r.warns.map(esc).join("<br>⚠️ ") + "</span>" : '<span class="st-ok">✅</span>';
        var body = esc(r.question || "");
        if (r.qtype === "mc" && r.choices) body += '<div class="sub">' + r.choices.map(function (c, i) { return (isAns(r, i + 1) ? "<b style='color:var(--ok)'>" : "") + (i + 1) + ") " + esc(c) + (isAns(r, i + 1) ? " ✔</b>" : ""); }).join(" · ") + "</div>";
        else body += '<div class="sub">정답: <b>' + esc(String(r.answer || "").split("|").join(" / ")) + "</b></div>";
        return "<tr class='" + (r.errors.length ? "err-row" : "") + "'><td>" + r.line + "</td><td class='small'>" + st + "</td><td>" + (r.category ? catPill(r.category) : "-") + "</td><td class='small'>" + (r.qtype === "sa" ? "단답형" : "객관식") + (r.lang === "en" ? "<br>🌏 영어" : "") + "</td><td class='q'>" + body + "</td><td class='small'>" + esc(r.explain || "") + (r.ko ? "<div class='sub'>💬 " + esc(r.ko) + "</div>" : "") + "</td></tr>";
      }).join("") + "</table></div></div>";
    $("#preview").innerHTML = h;
    $("#up").onclick = function () {
      var ok = rows.filter(function (r) { return !r.errors.length; }), batch = $("#batch").value.trim() || U.batch;
      var data = ok.map(function (r) { return { category: r.category, qtype: r.qtype, lang: r.lang, question: r.question, choices: r.choices, answer: r.answer, explain: r.explain, ko: r.ko, grade: r.grade, level: r.level, batch: batch }; });
      $("#up").disabled = true; $("#up").textContent = "올리는 중…";
      var chunks = []; for (var i = 0; i < data.length; i += 200) chunks.push(data.slice(i, i + 200));
      chunks.reduce(function (p, c) { return p.then(function () { return sel(client().from("bu_questions").insert(c)); }); }, Promise.resolve())
        .then(function () { toast("✅ " + data.length + "문제를 올렸어요!"); T.upload = null; T.questions = null; state.tTab = "questions"; lset("bu.tTab", "questions"); viewTeacher(); })
        .catch(function (e) { toast("올리지 못했어요: " + errMsg(e)); $("#up").disabled = false; $("#up").textContent = "📤 다시 올리기"; });
    };
  }

  // ---------- 📚 문제 목록 ----------
  var QF = { cat: "", lang: "", qtype: "", batch: "", q: "", act: "" };
  function tQuestions() {
    $("#tbody").innerHTML = '<div class="card muted">불러오는 중…</div>';
    Promise.all([loadQuestions(false), rpc("bu_qstats")]).then(function (r) {
      T.qstats = r[1] || {};
      renderQList();
    }).catch(function (e) { $("#tbody").innerHTML = '<div class="card err">' + esc(errMsg(e)) + "</div>"; });
  }
  function renderQList() {
    var qs = T.questions, st = T.qstats;
    var batches = []; qs.forEach(function (q) { if (q.batch && batches.indexOf(q.batch) < 0) batches.push(q.batch); });
    var f = qs.filter(function (q) {
      return (!QF.cat || q.category === QF.cat) && (!QF.lang || q.lang === QF.lang) && (!QF.qtype || q.qtype === QF.qtype) && (!QF.batch || q.batch === QF.batch) &&
        (!QF.act || String(q.active) === QF.act) && (!QF.q || (q.question + " " + (q.choices || []).join(" ") + " " + q.answer).toLowerCase().indexOf(QF.q.toLowerCase()) >= 0);
    });
    var cnt = {}; qs.forEach(function (q) { if (q.active) cnt[q.category] = (cnt[q.category] || 0) + 1; });
    var h = '<div class="card"><h2>📚 문제 ' + qs.length + '개 <span class="small muted">(켜진 문제 ' + qs.filter(function (q) { return q.active; }).length + "개 · 영어 " + qs.filter(function (q) { return q.lang === "en" && q.active; }).length + "개)</span></h2>" +
      '<div class="dots">' + CATS.map(function (c) { return '<span class="pill" style="background:' + c.color + '1a;color:' + c.color + '">' + c.icon + " " + c.short + " " + (cnt[c.id] || 0) + "</span>"; }).join("") + "</div>" +
      '<div class="filters">' +
      '<select class="fsel" id="fCat"><option value="">모든 분야</option>' + CATS.map(function (c) { return '<option value="' + c.id + '"' + (QF.cat === c.id ? " selected" : "") + ">" + c.icon + " " + c.name + "</option>"; }).join("") + "</select>" +
      '<select class="fsel" id="fType"><option value="">모든 형식</option><option value="mc"' + (QF.qtype === "mc" ? " selected" : "") + '>객관식</option><option value="sa"' + (QF.qtype === "sa" ? " selected" : "") + ">단답형</option></select>" +
      '<select class="fsel" id="fLang"><option value="">모든 언어</option><option value="ko"' + (QF.lang === "ko" ? " selected" : "") + '>한국어</option><option value="en"' + (QF.lang === "en" ? " selected" : "") + ">영어</option></select>" +
      '<select class="fsel" id="fAct"><option value="">켜짐+꺼짐</option><option value="true"' + (QF.act === "true" ? " selected" : "") + '>켜진 문제</option><option value="false"' + (QF.act === "false" ? " selected" : "") + ">꺼진 문제</option></select>" +
      '<select class="fsel" id="fBatch"><option value="">모든 묶음</option>' + batches.map(function (b) { return '<option' + (QF.batch === b ? " selected" : "") + ">" + esc(b) + "</option>"; }).join("") + "</select>" +
      '<input class="fsel" id="fQ" placeholder="🔍 검색" value="' + esc(QF.q) + '">' + "</div>" +
      (QF.batch ? '<div class="row-btns" style="margin-top:0;margin-bottom:10px"><button class="btn red sm" id="delBatch">🗑️ 이 묶음 ' + f.length + "문제 모두 지우기</button></div>" : "") +
      '<div class="tbl-wrap"><table><tr><th>분야</th><th>문제 · 정답</th><th class="num">푼 학생</th><th class="num">정답률</th><th>켜기</th><th></th></tr>' +
      f.slice(0, 300).map(function (q) {
        var s = st[q.id] || [0, 0, 0], ans = ansText(q);
        return "<tr><td>" + catPill(q.category) + '<div class="sub">' + (q.qtype === "sa" ? "단답형" : "객관식") + (q.lang === "en" ? " · 🌏" : "") + (q.grade ? " · " + q.grade + "학년" : "") + "</div></td>" +
          "<td class='q'>" + esc(q.question) + '<div class="sub">정답: <b>' + esc(ans) + "</b>" + (q.explain ? " · 💡 " + esc(q.explain) : "") + "</div>" + (q.ko ? '<div class="sub">💬 ' + esc(q.ko) + "</div>" : "") + '<div class="sub">' + esc(q.batch || "") + "</div></td>" +
          "<td class='num'>" + s[0] + "</td><td class='num'>" + (s[1] ? pct(s[2], s[1]) + "%" : "-") + "</td>" +
          '<td><label class="switch"><input type="checkbox" data-act="' + q.id + '"' + (q.active ? " checked" : "") + "><span></span></label></td>" +
          '<td><button class="btn sm" data-del="' + q.id + '">🗑️</button></td></tr>';
      }).join("") + "</table></div>" + (f.length > 300 ? '<p class="small muted">처음 300개만 보여요. 검색이나 필터로 좁혀 보세요.</p>' : "") +
      '<p class="small muted">정답률이 아주 낮거나(20% 미만) 아주 높은(95% 이상) 문제는 정답이나 보기를 한 번 확인해 보세요. 고칠 문제는 끄거나 지운 뒤 다시 올리면 돼요.</p></div>';
    $("#tbody").innerHTML = h;
    var re = function () { QF.cat = $("#fCat").value; QF.qtype = $("#fType").value; QF.lang = $("#fLang").value; QF.act = $("#fAct").value; QF.batch = $("#fBatch").value; QF.q = $("#fQ").value.trim(); renderQList(); };
    ["#fCat", "#fType", "#fLang", "#fAct", "#fBatch"].forEach(function (s) { $(s).onchange = re; });
    $("#fQ").onkeydown = function (e) { if (e.key === "Enter") re(); };
    $("#fQ").onblur = function () { if ($("#fQ").value.trim() !== QF.q) re(); };
    $$("[data-act]").forEach(function (c) {
      c.onchange = function () {
        var id = +c.dataset.act, v = c.checked;
        sel(client().from("bu_questions").update({ active: v }).eq("id", id)).then(function () { T.questions.forEach(function (q) { if (q.id === id) q.active = v; }); toast(v ? "문제를 켰어요" : "문제를 껐어요 (학생에게 안 나와요)"); })
          .catch(function (e) { toast(errMsg(e)); c.checked = !v; });
      };
    });
    $$("[data-del]").forEach(function (b) {
      b.onclick = function () {
        var id = +b.dataset.del;
        if (!confirm("이 문제를 지울까요? 학생들의 이 문제 기록(오답 노트)도 같이 지워져요.")) return;
        sel(client().from("bu_questions").delete().eq("id", id)).then(function () { T.questions = T.questions.filter(function (q) { return q.id !== id; }); renderQList(); toast("지웠어요"); }).catch(function (e) { toast(errMsg(e)); });
      };
    });
    if ($("#delBatch")) $("#delBatch").onclick = function () {
      if (!confirm("'" + QF.batch + "' 묶음의 " + f.length + "문제를 모두 지울까요? 되돌릴 수 없어요.")) return;
      sel(client().from("bu_questions").delete().eq("batch", QF.batch)).then(function () { T.questions = T.questions.filter(function (q) { return q.batch !== QF.batch; }); QF.batch = ""; renderQList(); toast("묶음을 지웠어요"); }).catch(function (e) { toast(errMsg(e)); });
    };
  }

  // ---------- 👩‍🎓 학생 기록 ----------
  var SF = { period: "week", cls: "", from: "", to: "" };
  function tStudents() {
    $("#tbody").innerHTML = '<div class="card muted">불러오는 중…</div>';
    Promise.all([
      all(function () { return client().from("bu_daily").select("*"); }),
      all(function () { return client().from("bu_profile").select("email,nickname,tiers"); }),
      T.roster ? Promise.resolve(T.roster) : sel(client().from("roster").select("email,name,grade,class_no,student_no").range(0, 4999))
    ]).then(function (r) { T.daily = r[0]; T.profiles = r[1]; T.roster = r[2]; renderStudents(); })
      .catch(function (e) { $("#tbody").innerHTML = '<div class="card err">' + esc(errMsg(e)) + "</div>"; });
  }
  function periodRange() {
    var t = kday();
    if (SF.period === "today") return [t, t];
    if (SF.period === "week") return [weekStart(), t];
    if (SF.period === "month") return [t.slice(0, 8) + "01", t];
    if (SF.period === "custom") return [SF.from || "2000-01-01", SF.to || t];
    return ["2000-01-01", "2999-12-31"];
  }
  function studentRows() {
    var rg = periodRange(), byE = {};
    var ros = {}; T.roster.forEach(function (x) { ros[low(x.email)] = x; });
    var prof = {}; T.profiles.forEach(function (x) { prof[low(x.email)] = x; });
    T.daily.forEach(function (d) { var e = low(d.email); (byE[e] = byE[e] || []).push(d); });
    var emails = Object.keys(Object.assign({}, byE, prof));
    if (SF.cls) emails = Object.keys(Object.assign({}, ros, byE)).filter(function (e) { var x = ros[e]; return x && x.grade + "-" + x.class_no === SF.cls; });
    return emails.map(function (e) {
      var rows = byE[e] || [], inP = rows.filter(function (d) { return d.day >= rg[0] && d.day <= rg[1]; }), s = sumRows(inP), all_ = sumRows(rows), x = ros[e] || {}, p = prof[e] || {};
      return { email: e, name: x.name || "", grade: x.grade, cls: x.class_no, no: x.student_no, nick: p.nickname || "", badges: CATS.reduce(function (t, c) { return t + (+((p.tiers || {})[c.id]) || 0); }, 0), queen: Math.min.apply(null, CATS.map(function (c) { return +((p.tiers || {})[c.id]) || 0; })),
        s: s, all: all_, streak: streakOf(rows.filter(function (d) { return d.n > 0; }).map(function (d) { return d.day; })),
        last: rows.reduce(function (m, d) { return d.day > m ? d.day : m; }, ""), d10: inP.filter(function (d) { return (d.d10 || []).length >= 10; }).length,
        morning: inP.filter(function (d) { return d.morning; }).length };
    }).sort(function (a, b) { return (a.grade || 9) - (b.grade || 9) || (a.cls || 99) - (b.cls || 99) || (a.no || 999) - (b.no || 999) || b.s.pts - a.s.pts; });
  }
  function renderStudents() {
    var classes = []; T.roster.forEach(function (x) { var k = x.grade + "-" + x.class_no; if (x.grade && classes.indexOf(k) < 0) classes.push(k); });
    classes.sort(function (a, b) { var p = a.split("-"), q = b.split("-"); return p[0] - q[0] || p[1] - q[1]; });
    var rows = studentRows(), active = rows.filter(function (r) { return r.s.n > 0; });
    var tot = sumRows(active.map(function (r) { return r.s; }).map(function (s) { return Object.assign({}, s, { cats: {} }); }));
    var h = '<div class="card"><h2>👩‍🎓 학생 기록</h2><div class="filters">' +
      '<select class="fsel" id="sP">' + [["today", "오늘"], ["week", "이번 주"], ["month", "이번 달"], ["all", "전체"], ["custom", "기간 선택"]].map(function (p) { return '<option value="' + p[0] + '"' + (SF.period === p[0] ? " selected" : "") + ">" + p[1] + "</option>"; }).join("") + "</select>" +
      (SF.period === "custom" ? '<input type="date" class="fsel" id="sF" value="' + SF.from + '"><input type="date" class="fsel" id="sT" value="' + SF.to + '">' : "") +
      '<select class="fsel" id="sC"><option value="">참여한 학생 모두</option>' + classes.map(function (c) { return '<option' + (SF.cls === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select>" +
      '<button class="btn sm" id="csv">📥 CSV 받기</button></div>' +
      '<div class="kpis">' + kpi(active.length + "명", "참여 학생") + kpi(num(tot.n), "푼 문제") + kpi(pct(tot.ok, tot.n) + "%", "정답률") + kpi(pct(tot.en_ok, tot.en_n) + "%", "🌏 영어 정답률 (" + num(tot.en_n) + ")") + "</div>" +
      '<div class="tbl-wrap" style="margin-top:12px"><table class="nowrap-t"><tr><th>학번</th><th>이름</th><th>닉네임</th><th class="num">점수</th><th class="num">푼 문제</th><th class="num">정답률</th><th class="num">단답형</th><th class="num">영어</th><th class="num">10문제 완주</th><th class="num">🌅 아침</th><th class="num">연속</th><th class="num">배지 단계</th><th>최근</th></tr>' +
      rows.map(function (r) {
        var s = r.s;
        return "<tr><td>" + sid(r.grade, r.cls, r.no) + "</td><td>" + esc(r.name || r.email) + "</td><td>" + esc(r.nick) + "</td><td class='num'><b>" + num(s.pts) + "</b></td><td class='num'>" + num(s.n) + "</td><td class='num'>" + (s.n ? pct(s.ok, s.n) + "%" : "-") + "</td>" +
          "<td class='num'>" + (s.sa_n ? s.sa_ok + "/" + s.sa_n : "-") + "</td><td class='num'>" + (s.en_n ? s.en_ok + "/" + s.en_n : "-") + "</td><td class='num'>" + (r.d10 || "") + "</td><td class='num'>" + (r.morning || "") + "</td><td class='num'>" + (r.streak.cur ? "🔥" + r.streak.cur : "") + "</td><td class='num'>" + (r.queen ? QUEENS[r.queen].icon + "👑 " : "") + r.badges + "</td><td class='small'>" + (r.last ? r.last.slice(5).replace("-", ".") : "") + "</td></tr>";
      }).join("") + "</table></div>" + (rows.length ? "" : '<p class="muted center">아직 기록이 없어요.</p>') + "</div>";

    // 분야별 정답률 (전체 학생)
    var cats = sumRows(T.daily.filter(function (d) { var rg = periodRange(); return d.day >= rg[0] && d.day <= rg[1]; })).cats;
    h += '<div class="card"><h2>📚 분야별 정답률 <span class="small muted">(이 기간, 전체 학생)</span></h2><div class="bars">' + CATS.map(function (c) {
      var a = cats[c.id] || [0, 0], pr = pct(a[1], a[0]);
      return '<div class="bar"><span>' + c.icon + " " + esc(c.short) + '</span><span class="tr"><i style="width:' + pr + "%;background:" + c.color + '"></i></span><span class="small">' + (a[0] ? pr + "% (" + num(a[0]) + ")" : "-") + "</span></div>";
    }).join("") + "</div></div>";
    $("#tbody").innerHTML = h;
    $("#sP").onchange = function () { SF.period = this.value; if (SF.period === "custom" && !SF.from) { SF.from = weekStart(); SF.to = kday(); } renderStudents(); };
    $("#sC").onchange = function () { SF.cls = this.value; renderStudents(); };
    if ($("#sF")) { $("#sF").onchange = function () { SF.from = this.value; renderStudents(); }; $("#sT").onchange = function () { SF.to = this.value; renderStudents(); }; }
    $("#csv").onclick = function () {
      var rg = periodRange();
      var head = ["학번", "반", "번호", "이름", "이메일", "닉네임", "점수", "푼 문제", "맞힌 문제", "정답률(%)", "객관식 정답", "객관식", "단답형 정답", "단답형", "영어 정답", "영어", "10문제 완주(일)", "아침 보너스(일)", "연속 도전(일)", "최고 연속(일)", "배지 단계 합(32)", "Brain Queen", "최근 날짜", "누적 점수"];
      var lines = [head].concat(rows.map(function (r) { var s = r.s; return [sid(r.grade, r.cls, r.no), className(r.grade, r.cls), r.no || "", r.name, r.email, r.nick, s.pts, s.n, s.ok, pct(s.ok, s.n), s.mc_ok, s.mc_n, s.sa_ok, s.sa_n, s.en_ok, s.en_n, r.d10, r.morning, r.streak.cur, r.streak.best, r.badges, r.queen ? QUEENS[r.queen].name : "", r.last, r.all.pts]; }));
      var csv = "﻿" + lines.map(function (l) { return l.map(function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "BrainUp_학생기록_" + (SF.period === "all" ? "전체" : rg[0] + "_" + rg[1]) + (SF.cls ? "_" + SF.cls : "") + ".csv"; a.click();
    };
  }

  // ---------- 🖨️ QR 포스터 ----------
  // QR은 늘 같은 주소(#/daily)예요. 문제는 서버가 매일 새로 골라서, 포스터는 한 번만 붙이면 돼요.
  function loadScript(src, name) {
    if (window[name]) return Promise.resolve(window[name]);
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = function () { window[name] ? ok(window[name]) : no(new Error("불러오지 못했어요")); }; s.onerror = function () { no(new Error("QR 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.")); }; document.head.appendChild(s); });
  }
  function dailyUrl() { return (location.hostname === "tfellow.github.io" ? location.origin + location.pathname : LIVE_URL) + "#/daily"; }
  function qrMatrix(text) { var q = window.qrcode(0, "M"); q.addData(text); q.make(); return q; }
  function qrSvg(text) {
    var q = qrMatrix(text), n = q.getModuleCount(), m = 2, d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + " " + (n + 2 * m) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#111"/></svg>';
  }
  function qrPng(text) {
    var q = qrMatrix(text), n = q.getModuleCount(), m = 4, s = 24, cv = document.createElement("canvas");
    cv.width = cv.height = (n + 2 * m) * s;
    var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "#111";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + m) * s, (r + m) * s, s, s);
    var a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = "BrainUp_오늘의퀴즈_QR.png"; a.click();
  }
  var PZ_THEMES = [
    ["basic", "기본 (아침 등교)", "a bright fresh school morning: sunrise, a school gate, light clouds"],
    ["autumn", "가을", "a cozy autumn school morning: falling maple and ginkgo leaves, warm orange and yellow tones"],
    ["winter", "겨울", "a crisp winter school morning: soft snow, scarves, warm mugs, light blue and white tones"],
    ["spring", "봄", "a spring school morning: cherry blossoms, green leaves, soft pink tones"],
    ["summer", "여름", "a sunny summer school morning: blue sky, sunflowers, fresh mint tones"],
    ["newterm", "새 학기", "a new school year: new notebooks, pencils, a fresh start, cheerful tones"],
    ["exam", "시험 기간", "calm study time: books, a desk lamp, a cup of cocoa, calm and focused tones"],
    ["xmas", "크리스마스", "a cheerful Christmas morning at school: a small tree, gifts, snowflakes, red and green with gold"]
  ];
  function bgPrompt(themeId, size) {
    var th = PZ_THEMES.filter(function (t) { return t[0] === themeId; })[0] || PZ_THEMES[0];
    return [
      "학교 게시판에 붙일 " + size + " 세로 포스터의 **배경 그림만** 만들어 주세요. (Make only the BACKGROUND illustration.)",
      "",
      "[가장 중요한 규칙]",
      "- 글자, 숫자, 알파벳, 로고, QR 코드, 워터마크를 하나도 넣지 마세요. (No text, letters, numbers, logos, QR codes or watermarks at all.)",
      "- 세로 비율 1:1.414 (A용지), 인쇄용 고해상도 (예: 2480×3508 px).",
      "- 가운데 넓은 부분(세로로 위에서 25%~85%)은 아주 단순하고 밝게 비워 두세요. 그 위에 흰 카드와 큰 QR 코드를 올릴 거예요.",
      "- 그림 요소는 맨 위 띠와 맨 아래 띠, 양쪽 가장자리에만 작게 두세요.",
      "",
      "[분위기]",
      "- 주제: " + th[2] + ".",
      "- 퀴즈·두뇌 느낌의 작은 아이콘을 곳곳에: 뇌, 전구, 물음표, 책, 연필, 별, 지구본, 돋보기.",
      "- 중학생(여학교)이 좋아할 밝고 귀여운 플랫 일러스트, 부드러운 파스텔.",
      "- 포인트 색: 남색 #1E3768, 금색 #C8962A. 너무 어둡거나 복잡하지 않게.",
      "- 사람 얼굴을 크게 그리지 마세요.",
      "",
      "완성되면 그림 파일(PNG 또는 JPG)로 주세요."
    ].join("\n");
  }
  // 포스터 문구는 선생님이 정하면 서버(bu_settings 'poster')에 저장돼서 학생 📱 QR 화면에도 똑같이 보여요.
  // 배경 그림은 크기가 커서 따로('poster_bg') 저장하고, 포스터를 열 때만 불러와요. 용지(A4/A3)는 기기마다 따로예요.
  var PZ_DEF = { title: "오늘의 퀴즈 10", sub: "매일 아침 새로운 10문제! 전교생이 같은 문제에 도전해요", maker: "퀴즈반에서 만들었어요", morning: true, theme: "basic" };
  var PZ = null, PZ_BG; // PZ_BG: undefined = 아직 안 불러옴, null = 배경 그림 없음
  function posterCfg() {
    var s = state.settings.poster;
    if (typeof s === "string") { try { s = JSON.parse(s); } catch (e) { s = null; } }
    return Object.assign({}, PZ_DEF, s || {}, { size: lget("bu.posterSize", "A4") === "A3" ? "A3" : "A4" });
  }
  function loadPosterBg() {
    if (PZ_BG !== undefined) return Promise.resolve(PZ_BG);
    return sel(client().from("bu_settings").select("value").eq("key", "poster_bg"))
      .then(function (r) { PZ_BG = (r[0] && typeof r[0].value === "string" && r[0].value) || null; return PZ_BG; })
      .catch(function () { PZ_BG = null; return null; });
  }
  var pzSaveT;
  function savePosterCfg() {
    clearTimeout(pzSaveT);
    pzSaveT = setTimeout(function () {
      var o = { title: PZ.title, sub: PZ.sub, maker: PZ.maker, morning: PZ.morning, theme: PZ.theme };
      savePoster({ p_cfg: o }).then(function () { state.settings.poster = o; })
        .catch(function (e) { toast("포스터 문구를 저장하지 못했어요: " + errMsg(e)); });
    }, 700);
  }
  function sizeSelect() { return '<label>용지<select id="zSize"><option' + (PZ.size === "A4" ? " selected" : "") + '>A4</option><option' + (PZ.size === "A3" ? " selected" : "") + ">A3</option></select></label>"; }
  function posterButtons() {
    return '<div class="row-btns"><button class="btn navy big" id="zPrint">🖨️ 인쇄하기</button><button class="btn" id="zQr">📥 QR 이미지만 받기</button><button class="btn" id="zCopyUrl">🔗 주소 복사</button></div>' +
      '<p class="small muted" style="margin-bottom:0">인쇄 창에서 <b>배경 그래픽</b>을 켜고, 여백은 <b>없음</b>, 배율은 <b>100%</b>로 해 주세요. PDF로 저장해서 컬러 프린터로 보내도 돼요.</p>';
  }
  function previewCard() { return '<div class="card"><h2>👀 미리보기 <span class="small muted">' + esc(PZ.size) + ' 세로</span></h2><div class="pz-wrap" id="pzWrap"><div class="muted">QR을 만드는 중…</div></div></div>'; }
  function bindPosterButtons() {
    $("#zCopyUrl").onclick = function () { var u = dailyUrl(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast("주소를 복사했어요: " + u); }, function () { prompt("복사해서 쓰세요", u); }); };
    $("#zQr").onclick = function () { loadScript(QR_URL, "qrcode").then(function () { qrPng(dailyUrl()); toast("QR 이미지를 내려받았어요"); }).catch(function (e) { toast(e.message); }); };
    $("#zPrint").onclick = printPoster;
    $("#zSize").onchange = function () { PZ.size = this.value; lset("bu.posterSize", PZ.size); $("#pzWrap").parentNode.querySelector("h2 .small").textContent = PZ.size + " 세로"; };
    window.onresize = function () { if ($("#pzWrap")) fitPreview(); };
  }
  function drawPreview() {
    Promise.all([loadScript(QR_URL, "qrcode"), loadPosterBg()]).then(function () {
      var wrap = $("#pzWrap"); if (!wrap) return;
      wrap.innerHTML = posterHtml(PZ_BG);
      fitPreview();
      // 글꼴이 늦게 오면 크기를 한 번 더 맞춰요
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPreview);
    }).catch(function (e) { var w = $("#pzWrap"); if (w) w.innerHTML = '<p class="err">' + esc(e.message) + "</p>"; });
  }

  // 🔗 포스터 담당 학생 페이지 (#/poster): 메뉴에는 없고, 선생님이 권한을 준 학생만 쓸 수 있어요
  function posterLink() { return (location.hostname === "tfellow.github.io" ? location.origin + location.pathname : LIVE_URL) + "#/poster"; }
  function viewPosterPage() {
    $("#main").innerHTML = '<div class="card center muted">확인하는 중…</div>';
    (state.admin ? Promise.resolve(true) : rpc("bu_poster_can")).then(function (ok) {
      if (!ok) {
        $("#main").innerHTML = '<div class="card center"><div style="font-size:48px">🔒</div><h2>포스터 만들기 권한이 없어요</h2><p class="muted">선생님이 권한을 준 포스터 담당 학생만 쓸 수 있어요.</p><div class="row-btns" style="justify-content:center"><a class="btn navy" href="#/">홈으로</a></div></div>';
        return;
      }
      $("#main").innerHTML = '<div class="card"><h2>🎨 오늘의 퀴즈 포스터 만들기</h2><p class="small muted" style="margin:0">포스터 담당 학생 화면이에요. 여기서 바꾼 문구와 배경 그림은 <b>학교 포스터 하나</b>에 저장돼요(선생님 화면에도 같이 바뀌어요). 예쁘게 꾸며서 인쇄해 주세요!</p></div><div id="tbody"></div>';
      tPoster();
    }).catch(function (e) { $("#main").innerHTML = '<div class="card center err">' + esc(/BU_DENIED/.test(e.message || "") ? "포스터 만들기 권한이 없어요." : /bu_poster_can|PGRST202/.test(e.message || "") ? "선생님이 앱을 업데이트하면 쓸 수 있어요." : errMsg(e)) + "</div>"; });
  }
  // 저장은 bu_save_poster(권한 확인)로. SQL을 다시 실행하기 전이면 선생님은 예전 방식으로 저장해요
  function savePoster(args) {
    return rpc("bu_save_poster", args).catch(function (e) {
      if (!state.admin || !/bu_save_poster|PGRST202/.test(e.message || "")) throw e;
      var jobs = [];
      if (args.p_cfg) jobs.push(sel(client().from("bu_settings").upsert({ key: "poster", value: args.p_cfg })));
      if (args.p_bg_set) jobs.push(sel(client().from("bu_settings").upsert({ key: "poster_bg", value: args.p_bg || "" })));
      return Promise.all(jobs);
    });
  }
  // 👩‍🏫 포스터 담당 학생 고르기 (학번 5자리 또는 이메일)
  function editorsCard() {
    var list = Array.isArray(state.settings.poster_editors) ? state.settings.poster_editors : [];
    var bySid = {}; (T.roster || []).forEach(function (x) { bySid[low(x.email)] = x; });
    var label = function (e) { var x = bySid[low(e)]; return x && x.student_no ? sid(x.grade, x.class_no, x.student_no) : e; };
    return '<div class="card"><h2>👩‍🎓 포스터 담당 학생 (만들기 권한)</h2>' +
      '<p class="small muted">여기 적은 학생은 <b>포스터 링크</b>로 들어와서 선생님처럼 용지·제목·문구·만든 곳·배경 그림·프롬프트를 쓰고 인쇄할 수 있어요. 링크는 메뉴에 나오지 않고, 목록에 없는 학생이 열면 "권한이 없어요"가 나와요. (학교 계정으로 로그인해야 해요)</p>' +
      '<div class="form"><label>학번 5자리(예: 10118) 또는 학교 이메일, 한 줄에 한 명<textarea id="edT" style="min-height:90px" placeholder="10118&#10;20305">' + esc(list.map(label).join("\n")) + "</textarea></label></div>" +
      '<div id="edNames" class="small" style="margin-top:6px"></div>' +
      '<div class="row-btns"><button class="btn navy" id="edSave">💾 권한 저장</button><button class="btn gold" id="edLink">🔗 포스터 링크 복사</button></div>' +
      '<p class="small muted" style="margin-bottom:0">포스터 링크: <code>' + esc(posterLink()) + "</code></p></div>";
  }
  function resolveEditors(text) {
    var ros = T.roster || [], ok = [], bad = [];
    text.split(/[\n,]+/).map(function (t) { return t.trim(); }).filter(Boolean).forEach(function (t) {
      var x = /^\d{5}$/.test(t) ? ros.filter(function (r) { return sid(r.grade, r.class_no, r.student_no) === t; })[0]
        : /@/.test(t) ? (ros.filter(function (r) { return low(r.email) === low(t); })[0] || { email: low(t), name: "" }) : null;
      if (x && ok.every(function (o) { return low(o.email) !== low(x.email); })) ok.push(x); else if (!x) bad.push(t);
    });
    return { ok: ok, bad: bad };
  }
  function bindEditors() {
    var show = function () {
      var r = resolveEditors($("#edT").value);
      $("#edNames").innerHTML = (r.ok.length ? "✅ " + r.ok.map(function (x) { return esc((x.student_no ? sid(x.grade, x.class_no, x.student_no) + " " : "") + (x.name || x.email)); }).join(" · ") : '<span class="muted">아직 아무도 없어요</span>') +
        (r.bad.length ? '<br><span class="err">❓ 명단에서 못 찾았어요: ' + esc(r.bad.join(", ")) + "</span>" : "");
    };
    $("#edT").oninput = show; show();
    $("#edSave").onclick = function () {
      var r = resolveEditors($("#edT").value);
      if (r.bad.length) return toast("못 찾은 학번이 있어요. 고친 뒤 저장해 주세요.");
      var emails = r.ok.map(function (x) { return low(x.email); });
      sel(client().from("bu_settings").upsert({ key: "poster_editors", value: emails })).then(function () { state.settings.poster_editors = emails; toast("포스터 담당 학생 " + emails.length + "명을 저장했어요"); })
        .catch(function (e) { toast(errMsg(e)); });
    };
    $("#edLink").onclick = function () { var u = posterLink(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast("포스터 링크를 복사했어요. 담당 학생에게 보내 주세요!"); }, function () { prompt("복사해서 쓰세요", u); }); };
  }

  // 👩‍🏫 교사: 문구 · 배경 그림 정하기
  function tPoster() {
    PZ = posterCfg();
    $("#tbody").innerHTML = '<div class="card muted">불러오는 중…</div>';
    Promise.all([loadPosterBg(), state.admin && !T.roster ? sel(client().from("roster").select("email,name,grade,class_no,student_no").range(0, 4999)).then(function (r) { T.roster = r; }).catch(function () {}) : null]).then(renderTPoster);
  }
  function renderTPoster() {
    var M = morning();
    var h = '<div class="card"><h2>🖨️ 오늘의 퀴즈 QR 포스터</h2>' +
      '<p class="small muted">QR은 <b>매일 같은 주소</b>(오늘의 10문제)로 가고, 문제는 서버가 <b>매일 새로</b> 골라요. 그래서 포스터는 <b>한 번만</b> 인쇄해서(코팅하면 더 좋아요) 게시판에 붙여 두면 돼요. 문구와 배경 그림은 <b>학교 포스터 하나</b>로 저장돼요.' + (state.admin ? " 포스터 담당 학생에게 맡기려면 아래 <b>👩‍🎓 포스터 담당 학생</b>에서 권한을 주세요." : "") + "</p>" +
      '<div class="form"><div class="row">' + sizeSelect() +
      '<label>큰 제목<input id="zTitle" maxlength="16" value="' + esc(PZ.title) + '"></label></div>' +
      '<label>한 줄 문구<input id="zSub" maxlength="40" value="' + esc(PZ.sub) + '"></label>' +
      '<label>만든 곳 문구 <span class="small muted">(포스터 아래쪽에 들어가요. 비우면 빠져요)</span><input id="zMaker" maxlength="30" value="' + esc(PZ.maker) + '"></label>' +
      '<label class="inline"><input type="checkbox" id="zMorning"' + (PZ.morning ? " checked" : "") + (M.on ? "" : " disabled") + "> 🌅 아침 보너스 안내 넣기 " +
        (M.on ? '<span class="small muted">(' + esc(morningText(M)) + " · +" + M.pts + "점, ⚙️ 설정에서 바꿔요)</span>" : '<span class="small muted">(⚙️ 설정에서 아침 보너스를 켜면 넣을 수 있어요)</span>') + "</label></div>" +
      posterButtons() + "</div>";

    h += '<div class="card"><h2>🎨 배경 그림 꾸미기 (선택)</h2>' +
      '<p class="small muted">AI 그림은 QR과 한글 글자를 잘 못 만들어서, <b>배경 그림만</b> AI에게 받고 QR과 글자는 이 화면이 그 위에 올려요. 그래서 찍으면 꼭 열리는 포스터가 돼요.</p>' +
      '<div class="form"><div class="row"><label>분위기<select id="zTheme">' + PZ_THEMES.map(function (t) { return '<option value="' + t[0] + '"' + (PZ.theme === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label></div></div>" +
      '<ol class="small" style="margin:8px 0;padding-left:20px"><li><b>📋 배경 그림 프롬프트 복사</b> → 제미나이·챗지피티(그림 만들기)에 붙여 넣기</li><li>받은 그림을 저장하고 <b>🖼️ 배경 그림 넣기</b>로 고르기</li><li>아래 미리보기를 보고 <b>🖨️ 인쇄하기</b></li></ol>' +
      '<div class="row-btns"><button class="btn gold" id="zPrompt">📋 배경 그림 프롬프트 복사</button><button class="btn" id="zPShow">👀 프롬프트 보기</button>' +
      '<label class="btn"><input type="file" id="zBg" accept="image/*" hidden>🖼️ 배경 그림 넣기</label>' + (PZ_BG ? '<button class="btn" id="zBgOff">기본 배경으로</button>' : "") + "</div>" +
      '<div id="zPBox" class="prompt-box hidden" style="margin-top:10px"></div></div>';
    h += previewCard();
    if (state.admin && state.tTab === "poster" && /^#\/?teacher/.test(location.hash)) h += editorsCard();
    $("#tbody").innerHTML = h;
    bindPosterButtons();
    if ($("#edT")) bindEditors();

    function re() { PZ.title = $("#zTitle").value.trim() || PZ_DEF.title; PZ.sub = $("#zSub").value.trim(); PZ.maker = $("#zMaker").value.trim(); PZ.morning = $("#zMorning").checked; PZ.theme = $("#zTheme").value; savePosterCfg(); drawPreview(); }
    ["#zMorning", "#zTheme"].forEach(function (s) { $(s).onchange = re; });
    ["#zTitle", "#zSub", "#zMaker"].forEach(function (s) { $(s).oninput = re; });
    $("#zPrompt").onclick = function () { var t = bgPrompt(PZ.theme, PZ.size); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast("프롬프트를 복사했어요. 그림 AI에게 붙여 넣으세요!"); }, function () { $("#zPBox").textContent = t; $("#zPBox").classList.remove("hidden"); }); };
    $("#zPShow").onclick = function () { $("#zPBox").textContent = bgPrompt(PZ.theme, PZ.size); $("#zPBox").classList.toggle("hidden"); };
    $("#zBg").onchange = function () {
      var f = this.files[0]; if (!f) return;
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () {
        // 인쇄에 충분한 크기(가로 1600px)로 줄여서 서버에 저장해요
        var W = Math.min(1600, img.naturalWidth), H = Math.round(img.naturalHeight * W / img.naturalWidth), cv = document.createElement("canvas");
        cv.width = W; cv.height = H; cv.getContext("2d").drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
        var data = cv.toDataURL("image/jpeg", 0.85);
        toast("배경 그림을 저장하는 중…");
        savePoster({ p_bg: data, p_bg_set: true }).then(function () {
          PZ_BG = data;
          toast(Math.abs(H / W - 1.414) > 0.12 ? "저장했어요. 그림 비율이 A용지와 달라서 가장자리가 조금 잘릴 수 있어요." : "배경 그림을 저장했어요!");
          renderTPoster();
        }).catch(function (e) { toast("배경 그림을 저장하지 못했어요: " + errMsg(e)); });
      };
      img.onerror = function () { toast("그림을 읽지 못했어요"); };
      img.src = url;
    };
    if ($("#zBgOff")) $("#zBgOff").onclick = function () {
      savePoster({ p_bg: "", p_bg_set: true }).then(function () { PZ_BG = null; renderTPoster(); toast("기본 배경으로 바꿨어요"); }).catch(function (e) { toast(errMsg(e)); });
    };
    drawPreview();
  }
  function fitPreview() {
    var wrap = $("#pzWrap"), pz = wrap && $(".pz", wrap); if (!pz) return;
    var s = Math.min(1, wrap.clientWidth / pz.offsetWidth);
    pz.style.transform = "scale(" + s + ")";
    wrap.style.height = Math.ceil(pz.offsetHeight * s) + "px";
  }
  function posterHtml(bg) {
    var M = morning(), showM = PZ.morning && M.on;
    return '<div class="pz' + (bg ? " has-bg" : "") + '"' + (bg ? ' style="background-image:url(' + bg + ')"' : "") + ">" +
      '<div class="pz-top"><img src="../assets/myeverse/logo.svg" alt=""><div><b>MYeVerse</b><span>MY Brain Up 🧠</span></div></div>' +
      '<div class="pz-head">' + (PZ.sub ? '<div class="pz-kicker">' + esc(PZ.sub) + "</div>" : "") + "<h1>🧠 " + esc(PZ.title) + '</h1><div class="pz-en">Today\'s Brain Up · 10 Questions a Day</div></div>' +
      '<div class="pz-qrcard"><div class="pz-qr">' + qrSvg(dailyUrl()) + '</div><div class="pz-scan">📱 카메라로 찍고 바로 도전!</div></div>' +
      (showM ? '<div class="pz-bonus">🌅 아침 <b>' + esc(M.from) + "~" + esc(M.to) + "</b>에 끝내면 <b>+" + M.pts + "점</b> 보너스!" + (M.weekdays ? " <small>(평일)</small>" : "") + "</div>" : "") +
      '<div class="pz-steps"><div><i>1</i>QR 찍기</div><div><i>2</i>학교 계정<br>로그인</div><div><i>3</i>10문제<br>도전!</div></div>' +
      '<div class="pz-rules">끝까지 풀면 <b>+3점</b> · 객관식 1점 · 단답형 2점 · 영어 문제 +1점</div>' +
      '<div class="pz-cats">' + CATS.map(function (c) { return "<span>" + c.icon + "<small>" + esc(c.short) + "</small></span>"; }).join("") + "</div>" +
      '<div class="pz-foot">' + (PZ.maker ? "<b>✨ " + esc(PZ.maker) + "</b>" : "") + "<span>" + esc(dailyUrl().replace(/^https?:\/\//, "")) + "</span></div></div>";
  }
  function printPoster() {
    Promise.all([loadScript(QR_URL, "qrcode"), loadPosterBg()]).then(function () {
      var old = $("#pzPrint"); if (old) old.remove();
      var box = document.createElement("div"); box.id = "pzPrint"; box.className = PZ.size === "A3" ? "a3" : "a4";
      box.innerHTML = posterHtml(PZ_BG); document.body.appendChild(box);
      var st = document.createElement("style"); st.id = "pzPage"; st.textContent = "@page { size: " + PZ.size + " portrait; margin: 0; }"; document.head.appendChild(st);
      document.body.classList.add("pz-printing");
      var done = function () { document.body.classList.remove("pz-printing"); box.remove(); st.remove(); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done);
      // 엠블럼 그림과 글꼴이 다 준비된 뒤 인쇄
      var img = $("img", box);
      var imgReady = img && !img.complete ? new Promise(function (ok) { img.onload = ok; img.onerror = ok; }) : Promise.resolve();
      Promise.all([imgReady, document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()])
        .then(function () { setTimeout(function () { window.print(); }, 150); });
    }).catch(function (e) { toast(e.message); });
  }

  // ---------- 📅 오늘의 10문제 기록 (교사) ----------
  function fmtTime(ts) { return ts ? new Date(Date.parse(ts) + KST).toISOString().slice(11, 19) : ""; }
  function durSec(r) { return r.d10_start && r.d10_at ? Math.max(0, Math.round((Date.parse(r.d10_at) - Date.parse(r.d10_start)) / 1000)) : null; }
  function fmtDur(s) { return s == null ? "" : s >= 3600 ? Math.floor(s / 3600) + "시간 " + Math.floor(s % 3600 / 60) + "분" : (s >= 60 ? Math.floor(s / 60) + "분 " : "") + (s % 60) + "초"; }
  function d10Ok(r) { return (r.d10 || []).filter(function (x) { return x === 1; }).length; }
  function d10Dots(d10) { return '<span class="mini-dots">' + (d10 || []).map(function (x) { return "<i class='" + (x === 1 ? "o" : "x") + "'></i>"; }).join("") + "</span>"; }
  var DF = { from: "", to: "", cls: "", sort: "time" };
  function tDaily() {
    if (!DF.from) DF.from = DF.to = kday();
    $("#tbody").innerHTML = '<div class="card muted">불러오는 중…</div>';
    var one = DF.from === DF.to;
    Promise.all([
      all(function () { return client().from("bu_daily").select("*").gte("day", DF.from).lte("day", DF.to); }),
      T.roster ? Promise.resolve(T.roster) : sel(client().from("roster").select("email,name,grade,class_no,student_no").range(0, 4999)),
      all(function () { return client().from("bu_profile").select("email,nickname"); }),
      one ? sel(client().from("bu_d10").select("qids").eq("day", DF.from)) : Promise.resolve([]),
      one ? loadQuestions(false) : Promise.resolve(null)
    ]).then(function (r) { T.roster = r[1]; renderDaily(r[0], r[2], (r[3][0] || {}).qids || [], r[4]); })
      .catch(function (e) { $("#tbody").innerHTML = '<div class="card err">' + esc(errMsg(e)) + "</div>"; });
  }
  function renderDaily(daily, profiles, qids, questions) {
    var ros = {}; T.roster.forEach(function (x) { ros[low(x.email)] = x; });
    var nick = {}; profiles.forEach(function (p) { nick[low(p.email)] = p.nickname; });
    var classes = []; T.roster.forEach(function (x) { var k = x.grade + "-" + x.class_no; if (x.grade && classes.indexOf(k) < 0) classes.push(k); });
    classes.sort(function (a, b) { var p = a.split("-"), q = b.split("-"); return p[0] - q[0] || p[1] - q[1]; });
    var rows = daily.filter(function (d) { return (d.d10 || []).length || d.d10_start; }).map(function (d) {
      var x = ros[low(d.email)] || {};
      return { day: d.day, email: low(d.email), name: x.name || "", grade: x.grade, cls: x.class_no, no: x.student_no, nick: nick[low(d.email)] || "",
        d10: d.d10 || [], ok: d10Ok(d), done: (d.d10 || []).length >= 10, pts: d.d10_start ? +d.d10_pts || 0 : null,
        start: d.d10_start, end: d.d10_at, dur: durSec(d), morning: !!d.morning };
    }).filter(function (r) { return !DF.cls || r.grade + "-" + r.cls === DF.cls; });
    var byClass = function (a, b) { return (a.grade || 9) - (b.grade || 9) || (a.cls || 99) - (b.cls || 99) || (a.no || 999) - (b.no || 999); };
    var t = function (r) { return r.end ? Date.parse(r.end) : 9e15; };
    rows.sort(DF.sort === "class" ? function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : byClass(a, b); }
      : DF.sort === "score" ? function (a, b) { return b.ok - a.ok || (b.pts || 0) - (a.pts || 0) || (a.dur == null ? 9e9 : a.dur) - (b.dur == null ? 9e9 : b.dur) || byClass(a, b); }
      : function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : t(a) - t(b) || byClass(a, b); });
    var done = rows.filter(function (r) { return r.done; }), durs = done.map(function (r) { return r.dur; }).filter(function (s) { return s != null; });
    var avgOk = done.length ? (done.reduce(function (s, r) { return s + r.ok; }, 0) / done.length).toFixed(1) : "-";
    var avgDur = durs.length ? fmtDur(Math.round(durs.reduce(function (a, b) { return a + b; }, 0) / durs.length)) : "-";

    var h = '<div class="card"><h2>📅 오늘의 10문제 기록</h2>' +
      '<p class="small muted" style="margin-top:0">오늘의 10문제를 푼 기록만 모아 봐요. <b>완주 시각</b>은 10번째 문제를 낸 시각, <b>걸린 시간</b>은 첫 문제를 받은 때부터 끝낸 때까지예요. <b>점수</b>는 10문제에서 얻은 점수(완주 +3, 🌅 아침 보너스, 영어 보너스 포함)예요.</p>' +
      '<div class="filters"><input type="date" class="fsel" id="dF" value="' + DF.from + '"><span class="muted" style="align-self:center">~</span><input type="date" class="fsel" id="dT" value="' + DF.to + '">' +
      '<button class="btn sm" data-q="today">오늘</button><button class="btn sm" data-q="yday">어제</button><button class="btn sm" data-q="week">이번 주</button>' +
      '<select class="fsel" id="dC"><option value="">모든 반</option>' + classes.map(function (c) { return "<option" + (DF.cls === c ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select>" +
      '<select class="fsel" id="dS">' + [["time", "⏱️ 빨리 끝낸 순"], ["score", "🏆 정답 많은 순"], ["class", "🏫 학번 순"]].map(function (s) { return '<option value="' + s[0] + '"' + (DF.sort === s[0] ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + "</select>" +
      '<button class="btn sm" id="dCsv">📥 CSV 받기</button></div>' +
      '<div class="kpis">' + kpi(rows.length + "명", "도전") + kpi(done.length + "명", "완주") + kpi(done.filter(function (r) { return r.ok === 10; }).length + "명", "👑 만점") +
        kpi(avgOk + " / 10", "평균 정답 (완주)") + kpi(avgDur, "평균 걸린 시간") + kpi(rows.filter(function (r) { return r.morning; }).length + "명", "🌅 아침 보너스") + "</div>" +
      '<div class="tbl-wrap" style="margin-top:12px"><table class="nowrap-t"><tr><th>날짜</th><th>학번</th><th>이름</th><th>닉네임</th><th>결과</th><th class="num">정답</th><th class="num">점수</th><th>시작</th><th>완주 시각</th><th class="num">걸린 시간</th><th>🌅</th></tr>' +
      rows.map(function (r) {
        return "<tr><td class='small'>" + r.day.slice(5).replace("-", ".") + "</td><td>" + sid(r.grade, r.cls, r.no) + "</td><td>" + esc(r.name || r.email) + "</td><td>" + esc(r.nick) + "</td>" +
          "<td>" + d10Dots(r.d10) + "</td><td class='num'><b>" + r.ok + "</b>/" + (r.done ? 10 : r.d10.length + " <span class='small muted'>(진행 중)</span>") + "</td>" +
          "<td class='num'>" + (r.pts == null ? "-" : "<b>" + r.pts + "</b>") + "</td><td class='small'>" + fmtTime(r.start) + "</td><td><b>" + fmtTime(r.end) + "</b></td><td class='num'>" + fmtDur(r.dur) + "</td><td>" + (r.morning ? "🌅" : "") + "</td></tr>";
      }).join("") + "</table></div>" + (rows.length ? "" : '<p class="muted center">이 기간에 오늘의 10문제 기록이 없어요.</p>') +
      '<p class="small muted">시작 시각과 점수는 2026-11-12부터 기록돼요. 그 전 날짜는 "-"로 보여요.</p></div>';

    // 문항별 정답률 (하루를 골랐을 때)
    if (qids.length) {
      var qmap = {}; (questions || []).forEach(function (q) { qmap[q.id] = q; });
      var all10 = daily.filter(function (d) { return (d.d10 || []).length; });
      h += '<div class="card"><h2>📊 문항별 정답률 <span class="small muted">' + DF.from + " · 이날 푼 전체 학생</span></h2>" +
        '<div class="tbl-wrap"><table><tr><th>#</th><th>분야</th><th>문제 · 정답</th><th class="num">푼 학생</th><th class="num">정답률</th></tr>' +
        qids.map(function (id, i) {
          var q = qmap[id], n = 0, ok = 0;
          all10.forEach(function (d) { if (d.d10.length > i) { n++; if (d.d10[i] === 1) ok++; } });
          var ans = q ? ansText(q) : "";
          return "<tr><td>" + (i + 1) + "</td><td>" + (q ? catPill(q.category) : "-") + "</td><td class='q'>" + (q ? esc(q.question) + '<div class="sub">정답: <b>' + esc(ans) + "</b></div>" : '<span class="muted">지워진 문제</span>') + "</td>" +
            "<td class='num'>" + n + "</td><td class='num'><b>" + (n ? pct(ok, n) + "%" : "-") + "</b></td></tr>";
        }).join("") + "</table></div></div>";
    }
    $("#tbody").innerHTML = h;
    $("#dF").onchange = function () { DF.from = this.value || kday(); if (DF.to < DF.from) DF.to = DF.from; tDaily(); };
    $("#dT").onchange = function () { DF.to = this.value || kday(); if (DF.from > DF.to) DF.from = DF.to; tDaily(); };
    $$("[data-q]").forEach(function (b) {
      b.onclick = function () { var q = b.dataset.q; DF.to = q === "yday" ? addDays(kday(), -1) : kday(); DF.from = q === "week" ? weekStart() : DF.to; tDaily(); };
    });
    $("#dC").onchange = function () { DF.cls = this.value; renderDaily(daily, profiles, qids, questions); };
    $("#dS").onchange = function () { DF.sort = this.value; renderDaily(daily, profiles, qids, questions); };
    $("#dCsv").onclick = function () {
      var head = ["날짜", "학번", "반", "번호", "이름", "이메일", "닉네임", "정답", "푼 문제", "점수", "시작 시각", "완주 시각", "걸린 시간(초)", "아침 보너스", "결과(1=정답)"];
      var lines = [head].concat(rows.map(function (r) { return [r.day, sid(r.grade, r.cls, r.no), className(r.grade, r.cls), r.no || "", r.name, r.email, r.nick, r.ok, r.d10.length, r.pts == null ? "" : r.pts, fmtTime(r.start), fmtTime(r.end), r.dur == null ? "" : r.dur, r.morning ? "O" : "", r.d10.join("")]; }));
      var csv = "﻿" + lines.map(function (l) { return l.map(function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "BrainUp_오늘의10문제_" + (DF.from === DF.to ? DF.from : DF.from + "_" + DF.to) + (DF.cls ? "_" + DF.cls : "") + ".csv"; a.click();
    };
  }

  // ---------- ⚙️ 설정 ----------
  function tSettings() {
    var s = state.settings, on = function (v) { return v === true || v === "true"; };
    var ratio = Math.round((+s.english_ratio || 0) * 100);
    var h = '<div class="card"><h2>⚙️ 설정</h2>' +
      sw("open", "퀴즈 열기", "끄면 학생들이 문제를 풀 수 없어요. (순위·기록은 볼 수 있어요)", on(s.open)) +
      '<div class="chk"><div><b>🌏 English Day (오늘만)</b><span class="small muted">켜면 오늘 하루 모든 랜덤 문제와 오늘의 10문제가 영어로 나와요. 내일이 되면 저절로 꺼져요.<br>오늘의 10문제를 이미 누가 풀기 시작했다면 그 10문제는 바뀌지 않아요.</span></div><label class="switch"><input type="checkbox" id="eday"' + (englishDay() ? " checked" : "") + "><span></span></label></div>" +
      '<div class="chk"><div><b>영어 문제 비율 <span id="erv">' + ratio + '%</span></b><span class="small muted">랜덤 문제 중 영어 문제가 나올 확률이에요. 영어 문제가 부족하면 한국어 문제로 채워요.</span><input type="range" id="er" min="0" max="100" step="10" value="' + ratio + '" style="width:100%;margin-top:6px"></div></div>' +
      sw("timer", "시간 제한", "객관식 30초, 단답형 45초 (영어 문제는 +10초). 끄면 10분까지 기다려요.", on(s.timer)) +
      sw("allow_external", "학교 밖 계정 허용", "켜면 @smy.ms.kr 이 아닌 구글 계정도 풀 수 있어요. (기본: 끔)", on(s.allow_external)) +
      '<div class="chk"><div><b>👑 왕관 찬스 확률 <span id="crv">' + Math.round((+s.crown_rate || 0) * 100) + '%</span></b><span class="small muted">랜덤 문제를 받을 때 이 확률로 왕관 찬스가 나와요. (한 사람당 하루 1번까지)</span><input type="range" id="cr" min="0" max="20" step="1" value="' + Math.round((+s.crown_rate || 0) * 100) + '" style="width:100%;margin-top:6px"></div></div>' +
      "</div>";
    var M = morning();
    h += '<div class="card"><h2>🌅 아침 보너스</h2><p class="small muted">이 시간 안에 <b>오늘의 10문제</b>를 끝까지 풀면 완주 +3점에 더해 보너스를 줘요. 시간은 서버가 한국 시간으로 확인해서 휴대폰 시계를 바꿔도 소용없어요.</p>' +
      '<div class="chk"><div><b>아침 보너스 켜기</b><span class="small muted">끄면 홈 화면 안내도 사라져요.</span></div><label class="switch"><input type="checkbox" id="mOn"' + (M.on ? " checked" : "") + "><span></span></label></div>" +
      '<div class="form"><div class="row">' +
      '<label>시작<input type="time" id="mFrom" value="' + esc(M.from) + '"></label>' +
      '<label>끝<input type="time" id="mTo" value="' + esc(M.to) + '"></label>' +
      '<label>보너스 점수<select id="mPts">' + [1, 2, 3, 4, 5].map(function (v) { return '<option' + (+M.pts === v ? " selected" : "") + ">" + v + "</option>"; }).join("") + "</select></label>" +
      '<label>요일<select id="mWd"><option value="1"' + (M.weekdays ? " selected" : "") + '>평일만 (월~금)</option><option value="0"' + (M.weekdays ? "" : " selected") + ">매일</option></select></label>" +
      '</div></div><div class="row-btns"><button class="btn navy" id="mSave">💾 아침 보너스 저장</button></div>' +
      '<p class="small muted">학생 기록 표와 CSV의 <b>🌅 아침</b> 칸, Teacher Hub 보상 기준 <b>"Brain Up 아침 보너스"</b>로 보상할 수 있어요.</p></div>';
    h += '<div class="card"><h2>🧹 기록 정리</h2><p class="small muted">새 학기에 순위를 처음부터 다시 시작하고 싶을 때 써요. 문제는 지워지지 않아요.</p><div class="row-btns"><button class="btn red" id="reset">모든 학생 기록 지우기</button></div></div>';
    $("#tbody").innerHTML = h;
    $$("[data-sw]").forEach(function (c) { c.onchange = function () { setSetting(c.dataset.sw, c.checked); }; });
    $("#eday").onchange = function () { setSetting("english_day", this.checked ? kday() : ""); };
    $("#er").oninput = function () { $("#erv").textContent = this.value + "%"; };
    $("#er").onchange = function () { setSetting("english_ratio", +this.value / 100); };
    $("#cr").oninput = function () { $("#crv").textContent = this.value + "%"; };
    $("#cr").onchange = function () { setSetting("crown_rate", +this.value / 100); };
    function saveMorning() {
      var v = { on: $("#mOn").checked, from: $("#mFrom").value || "07:00", to: $("#mTo").value || "08:40", pts: +$("#mPts").value || 3, weekdays: $("#mWd").value === "1" };
      if (v.from >= v.to) return toast("끝 시간이 시작 시간보다 늦어야 해요.");
      setSetting("morning", v);
    }
    $("#mSave").onclick = saveMorning;
    $("#mOn").onchange = saveMorning;
    $("#reset").onclick = function () {
      if (prompt("모든 학생의 점수·기록·오답 노트를 지워요. 되돌릴 수 없어요.\n계속하려면 '지우기'라고 입력하세요.") !== "지우기") return;
      Promise.all([sel(client().from("bu_daily").delete().gte("day", "2000-01-01")), sel(client().from("bu_qstate").delete().gte("qid", 0))])
        .then(function () { return sel(client().from("bu_profile").update({ tiers: {}, crown_day: null, double_next: false }).neq("email", "")); })
        .then(function () { toast("기록을 지웠어요"); return loadMine(); }).catch(function (e) { toast(errMsg(e)); });
    };
  }
  function sw(k, t, d, v) { return '<div class="chk"><div><b>' + t + '</b><span class="small muted">' + d + '</span></div><label class="switch"><input type="checkbox" data-sw="' + k + '"' + (v ? " checked" : "") + "><span></span></label></div>"; }
  function setSetting(k, v) {
    sel(client().from("bu_settings").upsert({ key: k, value: v })).then(function () { state.settings[k] = v; toast("저장했어요"); }).catch(function (e) { toast(errMsg(e)); });
  }

  // 키보드: 객관식 1~4, 다음 문제 Enter
  document.addEventListener("keydown", function (e) {
    if (!play || !$(".qcard")) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (play.res && e.key === "Enter" && $("#nx")) { e.preventDefault(); $("#nx").click(); return; }
    if (!play.res && play.q && play.q.qtype === "mc" && /^[1-4]$/.test(e.key)) { var b = $$("#ch .choice")[+e.key - 1]; if (b && !b.disabled) b.click(); }
  });

  boot();
})();
