// MY Basic Steps — 화면 · 진도 관리 · 로그인 · 교사 화면
// 학습 내용은 content.js 에 있어요. 진도·오답은 Supabase bs_progress(학생 1명 = 1행)에 저장하고,
// 인터넷이 끊겨도 잃지 않게 이 기기(localStorage "bs.p.<이메일>")에도 함께 저장해요.
// 로그인·관리자 확인 방식은 MY Basic Test(basic/app.js)·MY Level Test 와 같아요.
// 기초 레벨 테스트(bt_attempts)의 최근 결과로 시작 유닛을 정해요.
(function () {
  "use strict";
  var GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  var SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  var SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
  // 로그인 없는 체험 모드(?demo=1). 배포할 때는 꺼 둬요.
  var DEMO_ENABLED = false;
  var DEMO = DEMO_ENABLED && new URLSearchParams(location.search).has("demo");
  var C = window.BL_CONTENT;
  var PASS = 8, QN = 10, KST = 9 * 3600e3;

  // ---------------------------------------------------------------- 도우미
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var toastT;
  function toast(m) { var el = $("#toast"); el.textContent = m; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2600); }
  function top() { try { window.scrollTo(0, 0); } catch (e) {} }

  // ---------------------------------------------------------------- 소리 (브라우저 음성 합성)
  var voice = null;
  function pickVoice() {
    try {
      var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]/i.test(v.lang); });
      voice = vs.filter(function (v) { return /en[-_]US/i.test(v.lang) && /Google|Samantha|Jenny|Aria|Zira/i.test(v.name); })[0] ||
        vs.filter(function (v) { return /en[-_]US/i.test(v.lang); })[0] || vs[0] || null;
    } catch (e) { voice = null; }
  }
  var TTS = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  if (TTS) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }
  function speak(t) {
    if (!TTS || !t) return false;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = 0.8; if (voice) u.voice = voice; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- 학습 구조
  var STAGES = C.stages, UNITS = [], U = {};
  STAGES.forEach(function (s) { s.units.forEach(function (u) { u.stage = s; u.idx = UNITS.length; UNITS.push(u); U[u.id] = u; }); });
  function stageOf(n) { return STAGES.filter(function (s) { return s.n === n; })[0]; }
  function lvInfo(code) { return C.levels.filter(function (l) { return l.code === code; })[0]; }

  // ---------------------------------------------------------------- 로그인 · 저장 (Supabase)
  var sb = null;
  function client() { return sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } })); }
  var state = { email: "", admin: false, bt: null, settings: { allow_external: false }, missing: false };
  var P = blank();
  function blank() { return { units: {}, st: {}, wrong: {}, log: [] }; }
  function norm(x) { x = x && typeof x === "object" ? x : {}; var b = blank(); Object.keys(b).forEach(function (k) { if (!x[k]) x[k] = b[k]; }); return x; }
  function localKey() { return "bs.p." + state.email; }
  var saveT = null, saveFail = false;
  function save() {
    P.t = Date.now();
    lset(localKey(), P);
    if (DEMO || state.missing) return;
    clearTimeout(saveT);
    saveT = setTimeout(push, 600);
  }
  function push() {
    return client().from("bs_progress").upsert({ email: state.email, data: P, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
      .then(function (r) {
        if (r.error) throw r.error;
        if (saveFail) toast("기록을 다시 저장했어요.");
        saveFail = false; P.synced = P.t; lset(localKey(), P);
      })
      .catch(function (e) { console.warn(e); if (!saveFail) toast("기록을 서버에 저장하지 못했어요. 이 기기에 두었다가 다음에 다시 저장해요."); saveFail = true; });
  }
  function showLogin(msg) {
    $("#nav").innerHTML = "";
    $("#main").innerHTML = '<section class="card center login"><div class="hero-ico">🪜</div><h2>기초부터 한 계단씩, 영어 계단 오르기</h2>' +
      '<p class="muted">알파벳부터 짧은 글 읽기까지 5단계 38유닛이에요.<br>유닛마다 <b>개념 → 연습 → 퀴즈 10문항</b>, 8개 이상 맞히면 다음 유닛이 열려요.</p>' +
      '<div class="chips"><span>알파벳·파닉스</span><span>기초 어휘</span><span>문장 기초</span><span>문법 확장</span><span>짧은 글 읽기·쓰기</span></div>' +
      (msg ? '<p class="err">' + esc(msg) + "</p>" : "") +
      '<div id="gsi" style="display:flex;justify-content:center;margin-top:12px"></div>' +
      '<p class="note" style="margin-top:14px">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.' + (DEMO_ENABLED ? ' · <a href="?demo=1">체험해 보기</a>' : "") + "</p></section>";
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
      state.email = "demo@smy.ms.kr"; state.admin = true;
      P = norm(lget(localKey(), null));
      return route();
    }
    client().auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) return showLogin();
      state.email = String(s.user.email || "").toLowerCase();
      return client().rpc("is_admin").then(function (a) {
        state.admin = !!a.data;
        return Promise.all([
          client().from("bs_settings").select("key,value").then(function (x) { if (x.error) throw x.error; (x.data || []).forEach(function (k) { state.settings[k.key] = k.value; }); }),
          client().from("bs_progress").select("data,updated_at").eq("email", state.email).maybeSingle().then(function (x) { if (x.error) throw x.error; return x.data; }),
          client().from("bt_attempts").select("level,finished_at").eq("email", state.email).order("finished_at", { ascending: false }).limit(1)
            .then(function (x) { return x.error ? null : (x.data || [])[0] || null; }, function () { return null; })
        ]);
      }).then(function (res) {
        var srv = res[1] && res[1].data ? norm(res[1].data) : null, loc = lget(localKey(), null);
        state.bt = res[2] && C.placement[res[2].level] ? res[2] : null;
        var school = /@smy\.ms\.kr$/.test(state.email), ext = state.settings.allow_external === true || state.settings.allow_external === "true";
        if (!school && !state.admin && !ext) { client().auth.signOut(); return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email); }
        // 이 기기에만 있고 서버에 아직 못 올린 기록이 더 새것이면 그걸 써요
        if (loc && loc.t && loc.synced !== loc.t && (!srv || loc.t > (srv.t || 0))) { P = norm(loc); save(); }
        else P = srv || blank();
        route();
      }).catch(function (e) {
        console.warn(e); state.missing = true;
        $("#main").innerHTML = state.admin
          ? '<section class="card"><h2>처음 한 번만 설정해 주세요 🛠️</h2><p>Supabase에 기초 단계 학습 표가 아직 없어요. <b>SQL Editor</b>에서 <code>steps/supabase_steps.sql</code> 내용을 붙여 넣고 <b>Run</b>을 눌러 주세요.</p><p class="note">' + esc(e.message || "") + "</p></section>"
          : '<section class="card center"><h2>곧 열려요 🛠️</h2><p class="muted">선생님이 기초 단계 학습을 준비하고 있어요.</p></section>';
      });
    });
  }
  window.addEventListener("hashchange", function () { if (state.email && !state.missing) route(); });
  function route() {
    if (location.hash === "#/teacher" && state.admin) return viewTeacher();
    if (P.start) viewMap(); else viewPlace();
  }
  function startIdx() { return P.start && U[P.start] ? U[P.start].idx : -1; }
  function passed(u) { return !!(P.units[u.id] && P.units[u.id].passed); }
  function stagePassed(s) {
    if (P.st[s.n] && P.st[s.n].passed) return true;
    var last = s.units[s.units.length - 1];
    return last.idx < startIdx(); // 배치 결과로 건너뛴 단계
  }
  function unitOpen(u) {
    if (!P.start || !u.stage.ready) return false;
    if (u.idx <= startIdx()) return true;
    var prev = UNITS[u.idx - 1];
    if (prev.stage === u.stage) return passed(prev);
    return stagePassed(prev.stage);
  }
  function stageTestOpen(s) {
    if (!s.ready || !P.start) return false;
    var si = startIdx();
    return s.units.every(function (u) { return u.idx < si || passed(u); }) && s.units.some(function (u) { return unitOpen(u); });
  }
  function nextUnit() {
    for (var i = Math.max(0, startIdx()); i < UNITS.length; i++) {
      var u = UNITS[i];
      if (!u.stage.ready) return null;
      if (unitOpen(u) && !passed(u)) return { unit: u };
      var s = u.stage, last = s.units[s.units.length - 1];
      if (u === last && stageTestOpen(s) && !stagePassed(s)) return { stage: s };
    }
    return null;
  }
  function readyUnits() { return UNITS.filter(function (u) { return u.stage.ready; }); }
  function stars(best) { return best >= 10 ? 3 : best >= 9 ? 2 : best >= PASS ? 1 : 0; }
  function starStr(n) { return n ? "★★★".slice(0, n) + "☆☆☆".slice(n) : ""; }

  // ---------------------------------------------------------------- 문항 만들기
  // 정답 위치가 1~4번에 고르게: 4문항마다 0,1,2,3 을 한 번씩
  function positions(n) { var out = []; while (out.length < n) out = out.concat(shuffle([0, 1, 2, 3])); return out.slice(0, n); }
  function build(raw, pos) {
    var others = shuffle(raw.o.slice(1)), opts = [];
    for (var k = 0; k < 4; k++) opts.push(k === pos ? raw.o[0] : others.shift());
    return { raw: raw, opts: opts, ans: pos };
  }
  function prepare(raws) { var ps = positions(raws.length); return raws.map(function (r, i) { return build(r, ps[i]); }); }

  // 2단계: 낱말 목록으로 문항 만들기 (오답은 같은 유닛 낱말 중 길이가 비슷한 것)
  function near(list, target, len) {
    return shuffle(list).sort(function (a, b) { return Math.abs(len(a) - len(target)) - Math.abs(len(b) - len(target)); });
  }
  function genWord(u, w, type) {
    var others = u.words.filter(function (x) { return x !== w; });
    if (type === "emo" && !w.e) type = "mean";
    if (type === "listen" && !TTS) type = "word";
    var key = u.id + ":" + type + ":" + w.w;
    if (type === "mean") {
      var seen = {}; seen[w.ko] = 1;
      var ds = near(others, w, function (x) { return x.ko.length; }).filter(function (x) { if (seen[x.ko]) return false; seen[x.ko] = 1; return true; }).slice(0, 3);
      return { key: key, unit: u.id, k: "단어의 뜻은?", show: w.w, say: w.w, o: [w.ko].concat(ds.map(function (x) { return x.ko; })), ex: w.w + " = " + w.ko };
    }
    var dw = near(others, w, function (x) { return x.w.length; });
    if (type === "emo") dw = dw.filter(function (x) { return x.e !== w.e; });
    dw = dw.slice(0, 3).map(function (x) { return x.w; });
    var ex = (w.e ? w.e + " " : "") + w.w + " = " + w.ko;
    if (type === "emo") return { key: key, unit: u.id, k: "그림에 알맞은 단어는?", show: w.e, emoShow: 1, o: [w.w].concat(dw), ex: ex };
    if (type === "listen") return { key: key, unit: u.id, k: "🔊 듣고 알맞은 단어를 고르세요.", say: w.w, o: [w.w].concat(dw), ex: ex };
    return { key: key, unit: u.id, k: "‘" + w.ko + "’에 알맞은 단어는?", o: [w.w].concat(dw), ex: ex };
  }
  function genSet(u, n, types) {
    var ws = shuffle(u.words).slice(0, n), ts = [];
    while (ts.length < n) ts = ts.concat(shuffle(types));
    return ws.map(function (w, i) { return genWord(u, w, ts[i]); });
  }
  function tag(u, list, pre) { return list.map(function (r, i) { var c = Object.assign({}, r); c.key = c.key || (u.id + "-" + pre + (i + 1)); c.unit = u.id; if (c.p && u.passages) c.ptext = u.passages[c.p]; return c; }); }
  function quizPool(u) {
    if (u.words) return shuffle(genSet(u, QN - u.sent.length, ["emo", "mean", "word", "listen"]).concat(tag(u, u.sent, "s")));
    return shuffle(tag(u, u.quiz, "q")).slice(0, QN);
  }
  function practicePool(u) {
    if (u.words) return genSet(u, 5, ["emo", "mean", "word", "listen", "emo"]);
    return tag(u, u.practice, "p");
  }
  function stagePool(s) {
    var pools = s.units.map(function (u) { return quizPool(u); }), out = [], keys = {}, r = 0;
    while (out.length < QN && r < 12) {
      shuffle(pools).forEach(function (p) { if (out.length >= QN) return; var it = p[r]; if (it && !keys[it.key]) { keys[it.key] = 1; out.push(it); } });
      r++;
    }
    return shuffle(out);
  }

  // ---------------------------------------------------------------- 머리글
  function header() {
    var nw = Object.keys(P.wrong).length;
    $("#nav").innerHTML = (P.start ?
      '<button class="btn sm" id="goMap" type="button">🗺️ 학습 지도</button>' +
      '<button class="btn sm" id="goNote" type="button">📒 오답노트' + (nw ? ' <span class="cnt">' + nw + "</span>" : "") + "</button>" : "") +
      (state.admin ? '<a class="btn sm" href="#/teacher">👩‍🏫 교사</a>' : "") +
      (DEMO ? "" : '<button class="btn sm" id="out" type="button">로그아웃</button>');
    if ($("#goMap")) $("#goMap").onclick = function () { leaveTeacher(); viewMap(); };
    if ($("#goNote")) $("#goNote").onclick = function () { leaveTeacher(); viewNote(); };
    if ($("#out")) $("#out").onclick = function () { client().auth.signOut().then(function () { location.hash = ""; location.reload(); }); };
  }
  function main(html) { stopKeys(); $("#main").innerHTML = html; header(); top(); }

  // ---------------------------------------------------------------- 1. 시작 단계 고르기
  function leaveTeacher() { if (location.hash === "#/teacher") history.replaceState(null, "", location.pathname + location.search); }
  function detectLevel() {
    if (state.bt) return { code: state.bt.level, from: "test" }; // MY Basic Test 최근 결과
    try { var q = new URLSearchParams(location.search).get("level"); if (q && C.placement[q]) return { code: q, from: "link" }; } catch (e) {}
    return null;
  }
  function viewPlace(fromMap) {
    var found = detectLevel(), pick = P.level || (found && found.code) || "";
    main(
      '<section class="card hero">' +
        '<p class="eyebrow">기초 레벨 테스트 다음 단계</p>' +
        "<h2>나에게 맞는 단계부터 시작해요</h2>" +
        '<p class="muted">MY Basic Test에서 받은 결과를 고르면 시작할 유닛을 정해 줘요. 유닛마다 <b>개념 → 연습 → 퀴즈 10문항</b> 순서로 공부하고, 퀴즈를 <b>8개 이상</b> 맞히면 다음 유닛이 열려요.</p>' +
        (found ? '<p class="found">🔎 기초 레벨 테스트 결과 <b>' + esc(lvInfo(found.code).label) + "</b>을(를) 찾았어요. 그대로 시작하기를 누르면 돼요.</p>" :
          '<p class="found">💡 아직 기초 레벨 테스트를 안 봤다면 <a href="../basic/">MY Basic Test</a>를 먼저 보면 내 출발점을 정확히 알 수 있어요.</p>') +
      "</section>" +
      '<section class="card"><h3>레벨 테스트 결과</h3><div class="lvgrid" role="radiogroup" aria-label="레벨 테스트 결과">' +
        C.levels.map(function (l) {
          var st = U[C.placement[l.code].start];
          return '<button type="button" role="radio" class="lvbtn' + (pick === l.code ? " on" : "") + '" data-c="' + l.code + '" style="--c:' + l.color + '" aria-checked="' + (pick === l.code) + '">' +
            '<b class="lv">' + esc(l.label) + "</b><small>" + esc(st.stage.n + "단계 · " + st.title) + "부터</small></button>";
        }).join("") +
        '<button type="button" role="radio" class="lvbtn none' + (pick === "none" ? " on" : "") + '" data-c="none" style="--c:#8a8f9e" aria-checked="' + (pick === "none") + '"><b class="lv">아직 안 봤어요</b><small>1단계 처음부터</small></button>' +
      '</div><p id="why" class="why muted"></p>' +
      '<div class="row-btns end">' + (fromMap ? '<button class="btn" id="cancel" type="button">취소</button>' : "") + '<button class="btn navy big" id="go" type="button" disabled>시작하기</button></div></section>' +
      '<section class="card"><h3>5단계 학습 지도</h3><ol class="stagelist">' +
        STAGES.map(function (s) { return '<li style="--c:' + s.color + '"><span class="sico">' + s.ico + "</span><div><b>" + s.n + "단계 " + esc(s.name) + "</b> <small class='muted'>" + esc(s.en) + "</small><br><small class='muted'>" + esc(s.desc) + "</small></div>" + (s.ready ? "" : '<span class="pill off">준비 중</span>') + "</li>"; }).join("") +
      "</ol></section>"
    );
    function sel(c) {
      pick = c;
      $$(".lvbtn").forEach(function (b) { var on = b.getAttribute("data-c") === c; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
      var start = c === "none" ? "1-1" : C.placement[c].start, u = U[start];
      $("#why").innerHTML = (c === "none" ? "1단계 알파벳부터 차근차근 시작해요." : esc(C.placement[c].why)) +
        "<br>👉 시작 유닛: <b>" + u.id + " " + esc(u.title) + "</b>" +
        (u.stage.ready ? "" : " <span class='warn-t'>(" + u.stage.n + "단계는 아직 준비 중이에요. 그동안 1·2단계를 자유롭게 복습할 수 있어요.)</span>");
      $("#go").disabled = false;
    }
    $$(".lvbtn").forEach(function (b) { b.onclick = function () { sel(b.getAttribute("data-c")); }; });
    if (pick) sel(pick);
    $("#go").onclick = function () {
      P.level = pick === "none" ? null : pick;
      P.start = pick === "none" ? "1-1" : C.placement[pick].start;
      P.placedAt = Date.now();
      save(); toast("시작 유닛을 정했어요."); viewMap();
    };
    if ($("#cancel")) $("#cancel").onclick = viewMap;
  }

  // ---------------------------------------------------------------- 2. 학습 지도
  function viewMap() {
    if (!P.start) return viewPlace();
    var ru = readyUnits(), done = ru.filter(passed).length, pct = Math.round(done / ru.length * 100);
    var starsAll = ru.reduce(function (t, u) { return t + stars((P.units[u.id] || {}).best || 0); }, 0);
    var nx = nextUnit(), lv = P.level ? lvInfo(P.level) : null, su = U[P.start];
    var nxHtml = nx ? (nx.unit ?
        '<button class="btn gold big" id="cont" type="button">▶ 이어서 학습: ' + nx.unit.id + " " + esc(nx.unit.title) + "</button>" :
        '<button class="btn gold big" id="cont" type="button">🏁 ' + nx.stage.n + "단계 마무리 테스트 보기</button>") :
      (su.stage.ready ? '<p class="done-msg">🎉 지금 열린 단계를 모두 마쳤어요! 다음 단계가 열리면 이어서 공부해요.</p>' :
        '<p class="done-msg">🚧 ' + su.stage.n + "단계(" + esc(su.stage.name) + ")는 준비 중이에요. 그동안 1·2단계를 골라 복습하거나 마무리 테스트로 기초를 점검해 보세요.</p>");
    main(
      '<section class="card summary">' +
        '<div class="sum-top"><div><p class="eyebrow">나의 학습</p><h2>' + done + " / " + ru.length + ' 유닛 통과</h2></div>' +
        '<div class="sum-meta">' + (lv ? '<span class="lv" style="--c:' + lv.color + '">' + esc(lv.label) + "</span>" : "") +
        '<span class="pill">시작 ' + esc(su.id) + "</span>" + '<span class="pill gold">★ ' + starsAll + "</span></div></div>" +
        '<div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>' +
        '<div class="row-btns">' + nxHtml + "</div>" + newTestNote() +
      "</section>" +
      STAGES.map(stageCard).join("") +
      '<section class="card settings"><h3>설정</h3><div class="row-btns">' +
        '<button class="btn sm" id="replace" type="button">🎯 시작 단계 다시 고르기</button>' +
        '<button class="btn sm" id="reset" type="button">🗑️ 모든 기록 지우기</button>' +
        '<a class="btn sm" href="guide.html">📖 설명서</a></div>' +
        '<p class="note">진도와 오답노트는 학교 계정에 저장돼요. 다른 기기에서 로그인해도 이어서 공부할 수 있어요.</p></section>'
    );
    if ($("#cont")) $("#cont").onclick = function () { if (nx.unit) viewUnit(nx.unit.id, "learn"); else startStageTest(nx.stage); };
    $$("[data-u]").forEach(function (b) { b.onclick = function () { viewUnit(b.getAttribute("data-u"), "learn"); }; });
    $$("[data-st]").forEach(function (b) { b.onclick = function () { startStageTest(stageOf(+b.getAttribute("data-st"))); }; });
    $("#replace").onclick = function () { viewPlace(true); };
    if ($("#reTest")) $("#reTest").onclick = function () { viewPlace(true); };
    var armed = false;
    $("#reset").onclick = function () {
      if (!armed) { armed = true; this.textContent = "⚠️ 한 번 더 누르면 모두 지워요"; this.classList.add("red"); return; }
      P = blank(); save(); toast("기록을 모두 지웠어요."); viewPlace();
    };
  }
  // 시작 단계를 정한 뒤에 기초 레벨 테스트를 다시 봤으면 알려 줘요
  function newTestNote() {
    var b = state.bt; if (!b || b.level === P.level) return "";
    var t = Date.parse(b.finished_at); if (!t || (P.placedAt && t < P.placedAt)) return "";
    return '<div class="newtest"><p>🌱 새 기초 레벨 테스트 결과 <b>' + esc(lvInfo(b.level).label) + "</b>이(가) 있어요. 시작 단계를 다시 고를 수 있어요. (지금까지 기록은 그대로 남아요)</p>" +
      '<button class="btn sm navy" id="reTest" type="button">시작 단계 다시 고르기</button></div>';
  }
  function stageCard(s) {
    var si = startIdx(), ready = s.ready;
    var done = s.units.filter(passed).length;
    var st = P.st[s.n] || {}, sp = stagePassed(s), stOpen = stageTestOpen(s);
    var head = '<div class="st-h"><span class="sico">' + s.ico + '</span><div><h2>' + s.n + "단계 " + esc(s.name) + ' <small class="muted">' + esc(s.en) + "</small></h2>" +
      '<p class="muted small">' + esc(s.desc) + "</p></div>" +
      (ready ? '<span class="pill' + (sp ? " ok" : "") + '">' + (sp ? "✔ 통과" : done + " / " + s.units.length) + "</span>" : '<span class="pill off">준비 중</span>') + "</div>";
    var tiles = s.units.map(function (u) {
      var r = P.units[u.id] || {}, open = unitOpen(u), isStart = u.id === P.start, pass = passed(u);
      var cls = "tile-u" + (pass ? " pass" : open ? " open" : " lock") + (isStart ? " start" : "");
      var state = !ready ? "준비 중" : pass ? '<span class="stars">' + starStr(stars(r.best)) + "</span> " + r.best + "/10" :
        open ? (u.idx < si ? "복습 가능" : r.tries ? "최고 " + r.best + "/10" : "학습 시작") : "🔒 잠김";
      var inner = '<span class="uico">' + u.ico + '</span><span class="ut"><small>' + u.id + "</small><b>" + esc(u.title) + "</b><em>" + state + "</em></span>" +
        (isStart ? '<span class="badge">시작</span>' : "");
      return open ? '<button type="button" class="' + cls + '" data-u="' + u.id + '">' + inner + "</button>" :
        '<div class="' + cls + '" title="' + esc(ready ? "앞 유닛 퀴즈를 8개 이상 맞히면 열려요" : "준비 중이에요") + '">' + inner + "</div>";
    }).join("");
    var test = ready ? (stOpen ?
        '<button type="button" class="tile-t' + (sp ? " pass" : "") + '" data-st="' + s.n + '"><span class="uico">🏁</span><span class="ut"><small>' + s.n + "단계</small><b>마무리 테스트</b><em>" +
        (st.tries ? "최고 " + st.best + "/10" + (st.passed ? " · 통과" : "") : "10문항 · 8개 이상 통과") + "</em></span></button>" :
        '<div class="tile-t lock"><span class="uico">🏁</span><span class="ut"><small>' + s.n + "단계</small><b>마무리 테스트</b><em>🔒 유닛을 모두 통과하면 열려요</em></span></div>") : "";
    return '<section class="card stage' + (ready ? "" : " soon") + '" style="--c:' + s.color + '">' + head + '<div class="tiles-u">' + tiles + test + "</div></section>";
  }

  // ---------------------------------------------------------------- 3. 유닛 (개념 → 연습 → 퀴즈)
  function viewUnit(id, step) {
    var u = U[id]; if (!u || !unitOpen(u)) return viewMap();
    var r = P.units[id] || {};
    var steps = [["learn", "① 개념"], ["practice", "② 연습"], ["quiz", "③ 퀴즈"]];
    main(
      '<section class="card unit-h" style="--c:' + u.stage.color + '"><div class="st-h"><span class="sico">' + u.ico + '</span><div><p class="eyebrow">' + u.stage.n + "단계 " + esc(u.stage.name) + " · 유닛 " + u.id + "</p>" +
        "<h2>" + esc(u.title) + ' <small class="muted">' + esc(u.en) + "</small></h2>" +
        '<p class="muted small">🎯 ' + esc(u.goal) + "</p></div>" + (r.passed ? '<span class="pill ok">' + starStr(stars(r.best)) + " " + r.best + "/10</span>" : "") + "</div>" +
        '<div class="tabs" role="tablist">' + steps.map(function (s) { return '<button type="button" role="tab" data-step="' + s[0] + '" class="' + (s[0] === step ? "on" : "") + '" aria-selected="' + (s[0] === step) + '">' + s[1] + "</button>"; }).join("") + "</div>" +
      '</section><div id="stepBody"></div>'
    );
    $$("[data-step]").forEach(function (b) { b.onclick = function () { viewUnit(id, b.getAttribute("data-step")); }; });
    if (step === "learn") stepLearn(u);
    else if (step === "practice") runQuiz({ mode: "practice", unit: u, items: practicePool(u), el: $("#stepBody") });
    else stepQuizIntro(u);
  }
  function speakBtn(t, label) { return '<button type="button" class="spk" data-say="' + esc(t) + '" aria-label="' + esc((label || t) + " 듣기") + '">🔊</button>'; }
  function bindSpeak(root) {
    $$("[data-say]", root).forEach(function (b) {
      b.onclick = function (e) { e.stopPropagation(); if (!speak(b.getAttribute("data-say"))) toast("이 기기에서는 소리를 낼 수 없어요."); };
    });
  }
  function stepLearn(u) {
    var grid = "";
    if (u.grid) {
      var L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
      grid = '<div class="abcgrid">' + L.map(function (c, i) {
        return '<button type="button" class="abc-t" data-say="' + c + '" aria-label="' + c + ' 듣기">' + (u.grid === "pairs" ? c + "<i>" + c.toLowerCase() + "</i>" : "<small>" + (i + 1) + "</small>" + c) + "</button>";
      }).join("") + "</div>";
    }
    var cards = u.cards || u.words;
    var cardHtml = cards ? '<h3>단어 카드 <small class="muted">누르면 발음을 들어요</small></h3><div class="wcards">' + cards.map(function (w) {
      return '<button type="button" class="wcard" data-say="' + esc(w.w) + '"><span class="we">' + (w.e || "🔤") + '</span><b>' + esc(w.w) + "</b><small>" + esc(w.ko) + "</small></button>";
    }).join("") + "</div>" : "";
    var pa = u.passages && u.passages.a ? '<h3>📖 읽어 보기 <small class="muted">연습 문제는 이 글로 풀어요</small></h3><div class="passage"><div class="p-h"><b>Read</b>' + speakBtn(u.passages.a, "글") + '</div><p class="ptext">' + esc(u.passages.a) + "</p>" +
      (u.trans ? '<details class="trans"><summary>해석 보기</summary><p>' + esc(u.trans) + "</p></details>" : "") + "</div>" : "";
    $("#stepBody").innerHTML = '<section class="card learn">' + u.learn + pa + grid + cardHtml +
      '<div class="row-btns end"><button type="button" class="btn navy big" id="toPrac">다 읽었어요 · 연습하기 ▶</button></div></section>';
    bindSpeak($("#stepBody"));
    $("#toPrac").onclick = function () { viewUnit(u.id, "practice"); };
  }
  function stepQuizIntro(u) {
    var r = P.units[u.id] || {};
    $("#stepBody").innerHTML = '<section class="card center">' +
      '<div class="hero-ico">📝</div><h2>유닛 퀴즈</h2>' +
      '<p class="muted">4지선다 <b>10문항</b>이에요. <b>8개 이상</b> 맞히면 통과하고 다음 유닛이 열려요.<br>틀린 문제는 오답노트에 모여요.</p>' +
      (r.tries ? '<p class="muted small">지금까지 ' + r.tries + "번 풀었어요 · 최고 " + r.best + "/10</p>" : "") +
      '<button type="button" class="btn navy big" id="qgo">퀴즈 시작</button></section>';
    $("#qgo").onclick = function () { runQuiz({ mode: "quiz", unit: u, items: quizPool(u), el: $("#stepBody") }); };
  }
  function startStageTest(s) {
    if (!stageTestOpen(s)) return viewMap();
    main('<section class="card unit-h" style="--c:' + s.color + '"><div class="st-h"><span class="sico">🏁</span><div><p class="eyebrow">' + s.n + "단계 " + esc(s.name) + "</p><h2>마무리 테스트</h2>" +
      '<p class="muted small">이 단계의 모든 유닛에서 골고루 10문항이 나와요. 8개 이상 맞히면 ' + (stageOf(s.n + 1) ? s.n + 1 + "단계가 열려요." : "모든 단계를 마쳐요.") + "</p></div></div></section><div id=\"stepBody\"></div>");
    runQuiz({ mode: "stage", stage: s, items: stagePool(s), el: $("#stepBody") });
  }

  // ---------------------------------------------------------------- 4. 문제 풀이 (연습 · 퀴즈 · 마무리 · 오답 복습)
  var keyHandler = null;
  function stopKeys() { if (keyHandler) document.removeEventListener("keydown", keyHandler); keyHandler = null; }
  function runQuiz(cfg) {
    var Q = prepare(cfg.items), i = 0, answers = [], el = cfg.el;
    var MODE = { practice: "연습", quiz: "퀴즈", stage: "마무리 테스트", review: "오답 복습" }[cfg.mode];
    function render() {
      var q = Q[i], raw = q.raw, chosen = answers[i];
      var showHtml = "";
      if (raw.show) showHtml = '<div class="show' + (raw.emoShow ? " emo" : raw.big ? " big" : "") + '">' + esc(raw.show) +
        (raw.say && !raw.emoShow && raw.show === raw.say ? " " + speakBtn(raw.say) : "") + "</div>";
      if (raw.say && raw.show !== raw.say) showHtml += '<div class="listen"><button type="button" class="btn navy big" data-say="' + esc(raw.say) + '">🔊 다시 듣기</button>' +
        (TTS ? "" : '<p class="note">소리가 나지 않아요. 소리: ‘' + esc(raw.kr || raw.say) + "’</p>") + "</div>";
      var fb = "";
      if (chosen != null) {
        var ok = chosen === q.ans;
        fb = '<div class="fb ' + (ok ? "ok" : "no") + '" role="status"><b>' + (ok ? "⭕ 맞았어요!" : "❌ 아쉬워요. 정답은 " + (q.ans + 1) + "번 ‘" + esc(q.opts[q.ans]) + "’") + "</b>" +
          (raw.ex ? "<p>" + esc(raw.ex) + "</p>" : "") + "</div>";
      }
      el.innerHTML = '<section class="card qcard">' +
        '<div class="q-top"><span class="pill">' + MODE + "</span><span class='qn'>" + (i + 1) + " / " + Q.length + "</span>" +
        '<button type="button" class="btn sm ghost" id="quit">그만하기</button></div>' +
        '<div class="dots">' + Q.map(function (_, j) { var a = answers[j]; return "<i class='" + (j === i ? "on " : "") + (a == null ? "" : a === Q[j].ans ? "ok" : "no") + "'></i>"; }).join("") + "</div>" +
        (raw.ptext ? '<div class="passage"><div class="p-h"><b>📖 글을 읽고 답하세요</b>' + speakBtn(raw.ptext, "글") + '</div><p class="ptext">' + esc(raw.ptext) + "</p></div>" : "") +
        "<h2 class='qk'>" + esc(raw.k) + "</h2>" + showHtml +
        '<div class="opts' + (raw.big ? " big" : "") + '">' + q.opts.map(function (o, k) {
          var cls = "opt";
          if (chosen != null) { if (k === q.ans) cls += " right"; else if (k === chosen) cls += " wrong"; else cls += " dim"; }
          return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (chosen != null ? " disabled" : "") + '><span class="key">' + (k + 1) + '</span><span class="t">' + esc(o) + "</span></button>";
        }).join("") + "</div>" + fb +
        (chosen != null ? '<div class="row-btns end"><button type="button" class="btn navy big" id="next">' + (i + 1 < Q.length ? "다음 문제 ▶" : "결과 보기") + "</button></div>" : "") +
        "</section>";
      bindSpeak(el);
      $$(".opt", el).forEach(function (b) { b.onclick = function () { pickAns(+b.getAttribute("data-k")); }; });
      if ($("#next", el)) { $("#next", el).onclick = next; $("#next", el).focus(); }
      $("#quit", el).onclick = function () { stopKeys(); speakStop(); if (cfg.mode === "review") viewNote(); else if (cfg.unit) viewUnit(cfg.unit.id, cfg.mode === "practice" ? "practice" : "quiz"); else viewMap(); };
      if (chosen == null && raw.say && raw.show !== raw.say) speak(raw.say);
    }
    function pickAns(k) { if (answers[i] != null) return; answers[i] = k; if (k === Q[i].ans) speakOk(); render(); }
    function next() { if (answers[i] == null) return; if (i + 1 < Q.length) { i++; render(); top(); } else finish(); }
    function finish() {
      stopKeys();
      var score = 0, wrong = [];
      Q.forEach(function (q, j) { if (answers[j] === q.ans) score++; else wrong.push(q); });
      var now = Date.now();
      if (cfg.mode === "quiz" || cfg.mode === "stage") {
        wrong.forEach(function (q) { var w = P.wrong[q.raw.key] || { n: 0 }; w.item = q.raw; w.unit = q.raw.unit; w.n++; w.at = now; P.wrong[q.raw.key] = w; });
      }
      if (cfg.mode === "review") Q.forEach(function (q, j) { if (answers[j] === q.ans) delete P.wrong[q.raw.key]; });
      var pass = score >= PASS, wasOpen = null;
      if (cfg.mode === "quiz") {
        var r = P.units[cfg.unit.id] || { best: 0, tries: 0 }, nu = UNITS[cfg.unit.idx + 1];
        wasOpen = nu ? unitOpen(nu) : null;
        r.tries++; r.last = score; r.best = Math.max(r.best || 0, score); if (pass) r.passed = true; r.at = now;
        P.units[cfg.unit.id] = r;
      }
      if (cfg.mode === "stage") {
        var t = P.st[cfg.stage.n] || { best: 0, tries: 0 };
        t.tries++; t.last = score; t.best = Math.max(t.best || 0, score); if (pass) t.passed = true; t.at = now;
        P.st[cfg.stage.n] = t;
      }
      if (cfg.mode === "quiz" || cfg.mode === "stage") {
        P.log.push({ u: cfg.mode === "quiz" ? cfg.unit.id : "T" + cfg.stage.n, s: score, t: now });
        if (P.log.length > 400) P.log = P.log.slice(-400);
      }
      save(); header();
      showResult(cfg, Q, answers, score, pass, wrong, wasOpen);
    }
    keyHandler = function (e) {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= 4 && answers[i] == null) { e.preventDefault(); pickAns(n - 1); }
      else if (e.key === "Enter" && answers[i] != null && document.activeElement && document.activeElement.id !== "quit") { e.preventDefault(); next(); }
    };
    stopKeys(); document.addEventListener("keydown", keyHandler);
    render();
  }
  function speakOk() {}
  function speakStop() { try { if (TTS) speechSynthesis.cancel(); } catch (e) {} }

  function showResult(cfg, Q, answers, score, pass, wrong, wasOpen) {
    var el = cfg.el, html, btns = [];
    var pct = score * 10;
    if (cfg.mode === "practice") {
      html = '<div class="hero-ico">' + (score >= 4 ? "👍" : "💪") + '</div><h2>연습 ' + score + " / " + Q.length + "</h2>" +
        '<p class="muted">' + (score >= 4 ? "잘했어요! 이제 퀴즈로 실력을 확인해 봐요." : "틀린 문제의 해설을 다시 읽고, 개념을 한 번 더 보면 좋아요.") + "</p>";
      btns.push(['btn navy big', "toQuiz", "퀴즈 풀러 가기 ▶"], ["btn", "again", "연습 다시 하기"], ["btn", "toLearn", "개념 다시 보기"]);
    } else if (cfg.mode === "review") {
      var left = Object.keys(P.wrong).length;
      html = '<div class="hero-ico">📒</div><h2>오답 복습 ' + score + " / " + Q.length + "</h2>" +
        '<p class="muted">맞힌 ' + score + "문제는 오답노트에서 지웠어요. 남은 오답 " + left + "개.</p>";
      btns.push(["btn navy big", "toNote", "오답노트로"], ["btn", "toMap", "학습 지도"]);
    } else {
      var nm = cfg.mode === "stage" ? cfg.stage.n + "단계 마무리 테스트" : "유닛 " + cfg.unit.id + " 퀴즈";
      var st = stars(score);
      html = '<div class="hero-ico">' + (pass ? (st === 3 ? "🏆" : "🎉") : "🌱") + "</div><p class='eyebrow'>" + esc(nm) + "</p>" +
        '<h2 class="score">' + score + ' <small>/ 10</small></h2>' + (pass ? '<p class="stars big-st">' + starStr(st) + "</p>" : "") +
        '<div class="bar wide"><i style="width:' + pct + '%"></i><b class="cut" style="left:80%"></b></div>' +
        '<p class="' + (pass ? "pass-t" : "fail-t") + '">' + (pass ?
          (cfg.mode === "stage" ? "통과! " + (stageOf(cfg.stage.n + 1) ? (cfg.stage.n + 1) + "단계가 열렸어요." + (stageOf(cfg.stage.n + 1).ready ? "" : " (지금은 준비 중이에요)") : "모든 단계를 마쳤어요.") :
            (UNITS[cfg.unit.idx + 1] && UNITS[cfg.unit.idx + 1].stage === cfg.unit.stage ? (wasOpen ? "통과! 다음 유닛으로 가요." : "통과! 다음 유닛이 열렸어요.") : "통과! 이 단계의 마무리 테스트가 열렸는지 학습 지도에서 확인해요.")) :
          "8개 이상 맞히면 통과예요. 틀린 문제를 확인하고 다시 도전해요!") + "</p>";
      var nu = cfg.mode === "quiz" ? UNITS[cfg.unit.idx + 1] : null;
      if (pass && nu && unitOpen(nu) && nu.stage === cfg.unit.stage) btns.push(["btn gold big", "toNext", "다음 유닛: " + nu.id + " " + nu.title + " ▶"]);
      if (pass && cfg.mode === "quiz" && (!nu || nu.stage !== cfg.unit.stage) && stageTestOpen(cfg.unit.stage) && !stagePassed(cfg.unit.stage)) btns.push(["btn gold big", "toStage", "🏁 " + cfg.unit.stage.n + "단계 마무리 테스트"]);
      if (pass && cfg.mode === "stage") { var ns = stageOf(cfg.stage.n + 1); if (ns && ns.ready) btns.push(["btn gold big", "toNextStage", ns.n + "단계 시작 ▶"]); }
      btns.push([pass ? "btn" : "btn navy big", "again", "다시 풀기"]);
      if (!pass && cfg.mode === "quiz") btns.push(["btn", "toLearn", "개념 다시 보기"]);
      btns.push(["btn", "toMap", "학습 지도"]);
    }
    var wl = wrong.length ? '<h3>틀린 문제 ' + wrong.length + "개</h3><ol class='wlist'>" + wrong.map(function (q) {
      var raw = q.raw, j = Q.indexOf(q), mine = answers[j];
      return "<li><b>" + esc(raw.k) + "</b>" + (raw.show ? " <span class='wshow'>" + esc(raw.show) + "</span>" : raw.say ? " <span class='wshow'>🔊 " + esc(raw.say) + "</span>" : "") +
        "<br><span class='no-t'>내 답: " + esc(q.opts[mine]) + "</span> · <span class='ok-t'>정답: " + esc(q.opts[q.ans]) + "</span>" +
        (raw.ex ? "<br><small class='muted'>" + esc(raw.ex) + "</small>" : "") + "</li>";
    }).join("") + "</ol>" + (cfg.mode === "quiz" || cfg.mode === "stage" ? '<p class="note">📒 틀린 문제는 오답노트에 모였어요.</p>' : "") : "";
    el.innerHTML = '<section class="card center result">' + html +
      '<div class="row-btns center-b">' + btns.map(function (b) { return '<button type="button" class="' + b[0] + '" id="' + b[1] + '">' + esc(b[2]) + "</button>"; }).join("") + "</div></section>" +
      (wl ? '<section class="card">' + wl + "</section>" : "");
    top();
    var on = function (id, fn) { if ($("#" + id, el)) $("#" + id, el).onclick = fn; };
    on("toQuiz", function () { viewUnit(cfg.unit.id, "quiz"); });
    on("toLearn", function () { viewUnit(cfg.unit.id, "learn"); });
    on("toNote", viewNote);
    on("toMap", viewMap);
    on("toNext", function () { viewUnit(UNITS[cfg.unit.idx + 1].id, "learn"); });
    on("toStage", function () { startStageTest(cfg.unit.stage); });
    on("toNextStage", function () { viewUnit(stageOf(cfg.stage.n + 1).units[0].id, "learn"); });
    on("again", function () {
      if (cfg.mode === "practice") runQuiz({ mode: "practice", unit: cfg.unit, items: practicePool(cfg.unit), el: el });
      else if (cfg.mode === "quiz") runQuiz({ mode: "quiz", unit: cfg.unit, items: quizPool(cfg.unit), el: el });
      else if (cfg.mode === "stage") startStageTest(cfg.stage);
    });
  }

  // ---------------------------------------------------------------- 5. 오답노트
  function viewNote() {
    var all = Object.keys(P.wrong).map(function (k) { return P.wrong[k]; }).filter(function (w) { return w.item && w.item.o; });
    var by = {}; all.forEach(function (w) { (by[w.unit] = by[w.unit] || []).push(w); });
    var ids = Object.keys(by).sort(function (a, b) { return (U[a] ? U[a].idx : 99) - (U[b] ? U[b].idx : 99); });
    main(
      '<section class="card"><div class="st-h"><span class="sico">📒</span><div><h2>오답노트</h2>' +
        '<p class="muted small">퀴즈와 마무리 테스트에서 틀린 문제가 모여요. 복습에서 맞히면 노트에서 지워져요.</p></div>' +
        '<span class="pill' + (all.length ? " gold" : " ok") + '">' + all.length + "개</span></div>" +
        (all.length ? '<div class="row-btns"><button type="button" class="btn navy big" id="rv">오답 ' + Math.min(QN, all.length) + "문제 다시 풀기</button></div>" :
          '<p class="done-msg">🎉 오답노트가 비어 있어요. 퀴즈에서 틀린 문제가 생기면 여기에 모여요.</p>') +
      "</section>" +
      ids.map(function (id) {
        var u = U[id], list = by[id].sort(function (a, b) { return b.n - a.n; });
        return '<section class="card"><h3>' + (u ? u.ico + " " + u.id + " " + esc(u.title) : esc(id)) + ' <small class="muted">' + list.length + "문제</small></h3><ul class='nlist'>" +
          list.map(function (w) {
            return "<li><span>" + (w.item.ptext ? "<small class='pex'>📖 " + esc(w.item.ptext.split(/\n/)[0].slice(0, 60)) + "…</small><br>" : "") + "<b>" + esc(w.item.k) + "</b>" + (w.item.show ? " <span class='wshow'>" + esc(w.item.show) + "</span>" : w.item.say ? " <span class='wshow'>🔊 " + esc(w.item.say) + "</span>" : "") +
              "<br><span class='ok-t'>정답: " + esc(w.item.o[0]) + "</span>" + (w.item.ex ? " <small class='muted'>· " + esc(w.item.ex) + "</small>" : "") + "</span>" +
              (w.n > 1 ? "<em class='pill wpill'>" + w.n + "번 틀림</em>" : "") + "</li>";
          }).join("") + "</ul></section>";
      }).join("")
    );
    if ($("#rv")) $("#rv").onclick = function () {
      var pick = all.slice().sort(function (a, b) { return a.at - b.at; }).slice(0, QN).map(function (w) { return w.item; });
      main('<section class="card unit-h"><div class="st-h"><span class="sico">📒</span><div><h2>오답 복습</h2><p class="muted small">맞힌 문제는 오답노트에서 지워져요.</p></div></div></section><div id="stepBody"></div>');
      runQuiz({ mode: "review", items: shuffle(pick), el: $("#stepBody") });
    };
  }

  // ---------------------------------------------------------------- 6. 교사 화면 (#/teacher)
  var T = { rows: null, roster: null, bt: null, cls: lget("bs.tClass", "") };
  function viewTeacher() {
    stopKeys(); header(); top();
    $("#main").innerHTML = '<section class="card center muted">학생 기록을 불러오는 중…</section>';
    var load = DEMO ? Promise.resolve([[{ email: state.email, data: P, updated_at: new Date().toISOString() }], [], []]) : Promise.all([
      allRows(function () { return client().from("bs_progress").select("email,data,updated_at"); }),
      client().from("roster").select("email,name,grade,class_no,student_no").range(0, 4999).then(function (r) { return r.error ? [] : r.data || []; }),
      allRows(function () { return client().from("bt_attempts").select("email,level,finished_at").order("finished_at", { ascending: false }); }).catch(function () { return []; })
    ]);
    load.then(function (res) { T.rows = res[0]; T.roster = res[1]; T.bt = res[2]; drawTeacher(); })
      .catch(function (e) { $("#main").innerHTML = '<section class="card"><h2>불러오지 못했어요</h2><p class="err">' + esc(e.message || e) + "</p></section>"; });
  }
  function allRows(make) {
    var out = [];
    function page(from) { return make().range(from, from + 999).then(function (r) { if (r.error) throw r.error; out = out.concat(r.data || []); return (r.data || []).length < 1000 ? out : page(from + 1000); }); }
    return page(0);
  }
  function fmtT(ms) { if (!ms) return ""; var d = new Date(ms + KST).toISOString(); return d.slice(5, 10).replace("-", "/") + " " + d.slice(11, 16); }
  function drawTeacher() {
    var ros = {}; T.roster.forEach(function (r) { ros[String(r.email).toLowerCase()] = r; });
    var lastBt = {}; T.bt.forEach(function (b) { var e = String(b.email).toLowerCase(); if (!lastBt[e]) lastBt[e] = b; });
    var ready = readyUnits(), total = ready.length;
    var list = T.rows.map(function (row) {
      var d = norm(row.data), e = String(row.email).toLowerCase(), p = ros[e] || {};
      var passedN = ready.filter(function (u) { return d.units[u.id] && d.units[u.id].passed; }).length;
      var starsN = ready.reduce(function (t, u) { return t + stars((d.units[u.id] || {}).best || 0); }, 0);
      var tests = STAGES.filter(function (s) { return d.st[s.n] && d.st[s.n].passed; }).map(function (s) { return s.n; });
      var furthest = null; ready.forEach(function (u) { if (d.units[u.id] && d.units[u.id].passed) furthest = u; });
      return { e: e, name: p.name || "", cls: p.class_no, grade: p.grade, no: p.student_no, d: d, passedN: passedN, starsN: starsN, tests: tests, furthest: furthest,
        tries: (d.log || []).length, wrong: Object.keys(d.wrong || {}).length, last: Date.parse(row.updated_at) || d.t || 0, bt: lastBt[e] };
    });
    var classes = {}; list.forEach(function (x) { if (x.grade && x.cls) classes[x.grade + "-" + x.cls] = 1; });
    var shown = list.filter(function (x) { return !T.cls || (x.grade + "-" + x.cls) === T.cls; })
      .sort(function (a, b) { return (a.grade || 99) - (b.grade || 99) || (a.cls || 99) - (b.cls || 99) || (a.no || 999) - (b.no || 999) || a.e.localeCompare(b.e); });
    var week = Date.now() - 7 * 864e5;
    var active = shown.filter(function (x) { return x.last > week; }).length;
    var avgPass = shown.length ? Math.round(shown.reduce(function (t, x) { return t + x.passedN; }, 0) / shown.length * 10) / 10 : 0;
    var ext = state.settings.allow_external === true || state.settings.allow_external === "true";
    $("#main").innerHTML =
      '<section class="card"><div class="t-head"><h2>👩‍🏫 기초 단계 학습 현황</h2>' +
        '<select id="cls" aria-label="반 고르기"><option value="">전체 반</option>' + Object.keys(classes).sort().map(function (k) { return '<option value="' + k + '"' + (T.cls === k ? " selected" : "") + ">" + k.replace("-", "학년 ") + "반</option>"; }).join("") + "</select></div>" +
        '<div class="kpis"><div><span>학습을 시작한 학생</span><b>' + shown.length + '명</b></div><div><span>최근 7일 학습</span><b>' + active + '명</b></div>' +
        '<div><span>평균 통과 유닛</span><b>' + avgPass + " / " + total + '</b></div><div><span>퀴즈·테스트 응시</span><b>' + shown.reduce(function (t, x) { return t + x.tries; }, 0) + "번</b></div></div>" +
      "</section>" +
      '<section class="card"><div class="tbl-wrap"><table class="tt"><thead><tr><th>학번</th><th>이름</th><th>기초 테스트</th><th>시작</th><th>통과 유닛</th><th>가장 멀리 간 유닛</th><th>마무리 테스트</th><th>★</th><th>오답</th><th>응시</th><th>최근 학습</th></tr></thead><tbody>' +
        (shown.length ? shown.map(function (x) {
          var lv = x.bt ? lvInfo(x.bt.level) : null, pc = Math.round(x.passedN / total * 100);
          return "<tr" + (x.last < week ? ' class="dim"' : "") + "><td>" + esc(x.grade ? x.grade + "-" + x.cls + "-" + x.no : "") + "</td><td>" + esc(x.name || x.e) + "</td>" +
            "<td>" + (lv ? '<span class="lv" style="--c:' + lv.color + '">' + esc(lv.label) + "</span>" : '<span class="muted">안 봄</span>') + "</td>" +
            "<td>" + esc(x.d.start || "") + "</td>" +
            '<td><span class="ubar"><i style="width:' + pc + '%"></i></span>' + x.passedN + "</td>" +
            "<td>" + (x.furthest ? esc(x.furthest.id + " " + x.furthest.title) : "") + "</td>" +
            "<td>" + (x.tests.length ? x.tests.map(function (n) { return n + "단계"; }).join(", ") : "") + "</td>" +
            "<td>" + x.starsN + "</td><td>" + x.wrong + "</td><td>" + x.tries + "</td><td>" + fmtT(x.last) + "</td></tr>";
        }).join("") : '<tr><td colspan="11" class="muted">아직 학습을 시작한 학생이 없어요.</td></tr>') +
      '</tbody></table></div><p class="note">흐린 줄은 7일 넘게 학습하지 않은 학생이에요. ‘시작’은 학생이 고른 시작 유닛, ‘통과 유닛’은 퀴즈를 8개 이상 맞힌 유닛 수예요.</p></section>' +
      '<section class="card"><h3>⚙️ 설정</h3><label class="form-row"><input type="checkbox" id="ext"' + (ext ? " checked" : "") + '> 학교 밖 구글 계정도 로그인 허용 (기본: 끔)</label></section>';
    $("#cls").onchange = function () { T.cls = this.value; lset("bs.tClass", T.cls); drawTeacher(); };
    $("#ext").onchange = function () {
      var v = this.checked;
      if (DEMO) { state.settings.allow_external = v; return; }
      client().from("bs_settings").upsert({ key: "allow_external", value: v }).then(function (r) {
        if (r.error) { toast("설정을 저장하지 못했어요: " + r.error.message); return; }
        state.settings.allow_external = v; toast(v ? "학교 밖 계정도 로그인할 수 있어요." : "학교 계정만 로그인할 수 있어요.");
      });
    };
  }

  // ---------------------------------------------------------------- 시작
  boot();

})();
