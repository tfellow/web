/* MY Grammar Test · 문법 레벨 테스트 — 화면 · 로그인 · 저장 · 교사 화면 (Claude)
 * - 구글 로그인(학교 계정 @smy.ms.kr) → Supabase. 다른 MYeVerse 앱과 같은 프로젝트·같은 교사(is_admin)·같은 명단(roster).
 * - 시험 1번 = gt_attempts 1행. 재응시 간격·응시 열림은 gt_settings, 서버 트리거도 같은 규칙을 지켜요.
 * - 풀던 시험은 이 기기에 두었다가(gt.run.이메일) 새로고침해도 이어서 풀어요. 저장 못 한 결과는 gt.pending.이메일에 두고 다시 보내요.
 * - 교사 화면: #/teacher
 */
(function () {
  "use strict";
  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const G = window.GT;
  const PRESETS = [[0, "제한 없음"], [7, "1주"], [14, "2주"], [30, "1달"], [60, "2달"], [90, "3달"], [120, "한 학기"], [180, "6달"]];
  const UNIT_URL = id => "../grammar2/#" + encodeURIComponent(id);

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/&lt;(\/?)u&gt;/g, "<$1u>").replace(/\n/g, "<br>");
  const plain = s => String(s ?? "").replace(/\*\*/g, "").replace(/<\/?u>/g, "");
  const low = s => String(s || "").trim().toLowerCase();
  const lget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const lset = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const day = t => { const d = new Date(t); return isNaN(d) ? "—" : `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`; };
  const daysTxt = d => { d = +d || 0; const p = PRESETS.find(x => x[0] === d); return d === 0 ? "제한 없음" : p ? `${p[1]}(${d}일)` : `${d}일`; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 보기 순서: ①~⑤, 0개~5개, ⓐⓑ 조합, (A)(B)(C) 조합은 시험지처럼 정해진 순서로, 나머지는 섞어요 (정답은 늘 o[0]) */
  const ordered = o => {
    const p = o.map((t, i) => [String(t).trim(), i]), all = re => p.every(([t]) => re.test(t));
    if (all(/^[①-⑳]$/) || all(/^[ⓐ-ⓩ][ⓐ-ⓩ,\s·]*$/)) return p.sort((x, y) => x[0] < y[0] ? -1 : 1);
    if (all(/^\d+\s*개$/)) return p.sort((x, y) => parseInt(x[0]) - parseInt(y[0]));
    if (all(/ [-–] /) || all(/^\(A\)/)) return p.sort((x, y) => x[0].localeCompare(y[0], "en"));
    return shuffle(p);
  };

  let sb;
  const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}}));
  const state = {email: "", admin: false, settings: {open: true, retake_days: 14, allow_external: false, unlock: {}}, mine: [], view: "home"};
  let RUN = null, ORDER = null, SEL = null, T0 = 0;     // 풀고 있는 시험, 보기 순서, 고른 보기, 문항 시작 시각
  const runKey = () => "gt.run." + state.email, pendKey = () => "gt.pending." + state.email;
  const external = () => [true, "true"].includes(state.settings.allow_external);

  function toast(msg) {
    let t = $(".gt-toast"); if (!t) { t = document.createElement("div"); t.className = "gt-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3400);
  }
  function who() {
    const w = $("#who"); if (!w) return;
    w.innerHTML = `<a href="guide.html">설명서</a>` + (state.email ? `${state.admin ? `<a href="#/teacher">교사</a>` : ""}<button type="button" id="gt-out">로그아웃</button>` : "");
    const out = $("#gt-out");
    if (out) out.onclick = async () => { out.disabled = true; await client().auth.signOut(); location.hash = ""; location.reload(); };
  }
  const app = () => $("#app");
  function hero(title, sub) {
    return `<div class="hero"><div class="wrap"><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div></div>`;
  }

  /* ---------- 로그인 ---------- */
  function showLogin(message) {
    state.email = ""; who();
    app().innerHTML = hero("문법 레벨 테스트", "MY Grammar Test · 30문항 · 15분 안팎") + `<div class="wrap"><section class="card login">
      <h2>로그인하고 시작해요</h2><p>중1부터 고등까지 135개 문법 단원에서 뽑은 문제로 나의 문법 레벨을 알아봐요.</p>
      ${message ? `<p class="err">${esc(message)}</p>` : ""}
      <div id="gsi" aria-label="구글 로그인"></div><p class="note">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p></section></div>`;
    const target = $("#gsi"), start = Date.now();
    (function draw() {
      if (!target.isConnected) return;
      const gis = window.google && window.google.accounts && window.google.accounts.id;
      if (!gis) {
        if (Date.now() - start < 12000) return setTimeout(draw, 300);
        target.textContent = "구글 로그인 버튼을 불러오지 못했어요. 페이지를 새로고침해 주세요.";
        return;
      }
      gis.initialize({client_id: GOOGLE_CLIENT_ID, callback: async response => {
        try {
          const r = await client().auth.signInWithIdToken({provider: "google", token: response.credential});
          if (r.error) throw r.error;
          boot();
        } catch (e) { showLogin("로그인하지 못했어요. " + (e.message || e)); }
      }});
      gis.renderButton(target, {theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill"});
    })();
  }

  /* ---------- 서버 ---------- */
  async function loadSettings() {
    const r = await client().from("gt_settings").select("key,value");
    if (r.error) throw r.error;
    const s = {open: true, retake_days: 14, allow_external: false, unlock: {}};
    for (const x of r.data || []) s[x.key] = x.value;
    if (!state.admin) {   // 재응시 허용 명단은 관리자만 읽어요. 학생은 자기 허용 시각만 받아요
      s.unlock = {};
      const u = await client().rpc("gt_my_unlock");
      if (!u.error && u.data) s.unlock[state.email] = u.data;
    }
    state.settings = s;
  }
  async function loadMine() {
    const r = await client().from("gt_attempts").select("id,finished_at,grade_pick,floor,label,theta,se,n_right,n_items,duration_sec,result,responses")
      .eq("email", state.email).order("finished_at", {ascending: false}).limit(50);
    if (r.error) throw r.error;
    state.mine = r.data || [];
  }
  function nextAllowedAt(email, lastAt) {
    const d = +state.settings.retake_days || 0; if (!lastAt || d <= 0) return null;
    const un = (state.settings.unlock || {})[low(email)];
    if (un && Date.parse(un) > Date.parse(lastAt)) return null;
    const n = new Date(Date.parse(lastAt) + d * 864e5);
    return n > new Date() ? n : null;
  }
  function canStart() {
    if (state.admin) return {ok: true};
    if ([false, "false"].includes(state.settings.open)) return {ok: false, msg: "지금은 선생님이 문법 레벨 테스트를 닫아 두었어요."};
    const last = state.mine[0], n = last && nextAllowedAt(state.email, last.finished_at);
    if (n) return {ok: false, msg: `다음 응시는 ${day(n)}부터 할 수 있어요. (재응시 간격 ${daysTxt(state.settings.retake_days)})`};
    return {ok: true};
  }
  async function sendResult(row) {
    lset(pendKey(), row);
    const r = await client().from("gt_attempts").insert(Object.assign({email: state.email}, row)).select("id,finished_at").single();
    if (r.error) throw r.error;
    lset(pendKey(), null);
    return r.data;
  }

  async function boot() {
    try {
      if (!window.supabase) throw new Error("supabase 라이브러리를 불러오지 못했어요.");
      if (!G || !G.bank.length) throw new Error("문항을 불러오지 못했어요.");
      const r = await client().auth.getSession();
      if (r.error) throw r.error;
      const session = r.data.session;
      if (!session) return showLogin();
      state.email = low(session.user.email);
      const admin = await client().rpc("is_admin");
      state.admin = admin.data === true && !admin.error;
      await loadSettings();
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      await loadMine();
      who();
      const pend = lget(pendKey(), null);           // 지난번에 저장하지 못한 결과
      if (pend) {
        try { await sendResult(pend); await loadMine(); toast("지난번에 저장하지 못한 결과를 저장했어요."); }
        catch (e) { if (/GT_COOLDOWN|GT_CLOSED/.test(e.message || "")) lset(pendKey(), null); }
      }
      const run = lget(runKey(), null);
      RUN = run && Array.isArray(run.items) && run.items.every(id => G.itemById.has(id)) && (!run.cur || G.itemById.has(run.cur)) ? run : null;
      if (!RUN) lset(runKey(), null);
      route();
    } catch (e) {
      console.warn(e);
      app().innerHTML = `<div class="wrap"><section class="card login"><h2>화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p><p class="note">${esc(e.message || e)}</p><button class="btn" id="gt-retry">다시 시도</button></section></div>`;
      $("#gt-retry").onclick = boot;
    }
  }
  function route() {
    if (!state.email) return;
    if (location.hash === "#/teacher") { if (state.admin) return teacher(); location.hash = ""; return; }
    home();
  }
  window.addEventListener("hashchange", route);

  /* ---------- 학생: 첫 화면 ---------- */
  function home() {
    document.title = "MY Grammar Test · 문법 레벨 테스트";
    const can = canStart();
    const startBox = RUN
      ? `<div class="card hi"><h2>풀던 시험이 있어요</h2><p>${RUN.items.length}문항까지 풀었어요. 이어서 풀까요?</p><div class="row"><button class="btn" data-resume>이어서 풀기</button><button class="btn ghost" data-drop>처음부터 다시</button></div></div>`
      : can.ok
        ? `<h3>지금 학년을 골라 시작해요</h3><div class="grades">${G.GRADES.map((g, i) => `<button class="btn ghost" data-start="${i}">${g[0]}</button>`).join("")}</div>
           <p class="note">학년은 첫 문제의 난이도만 정해요. 결과는 실력대로 나와요.</p>`
        : `<p class="box">${esc(can.msg)}</p>`;
    app().innerHTML = hero("문법 레벨 테스트", "MY Grammar Test · 30문항 · 15분 안팎 · 맞히면 더 어려운, 틀리면 더 쉬운 문제가 나와요.") + `<div class="wrap">
      <section class="card"><h2>이렇게 진행돼요</h2>
        <ul><li>중1부터 고등까지 <b>135개 단원</b>에서 뽑은 문제가 <b>30문항</b> 나와요. 주제(시제, 관계사, 가정법 …)를 골고루 물어봐요.</li>
        <li>맞히면 더 어려운 문제, 틀리면 더 쉬운 문제가 나와요. 어려운 문제가 나오면 잘하고 있다는 뜻이에요.</li>
        <li>모르는 문제는 찍지 말고 <b>모르겠어요</b>를 눌러요. 그래야 결과가 정확해요.</li>
        <li>끝나면 <b>문법 레벨</b>, <b>주제별 집 그림</b>(어느 층까지 익혔는지), <b>먼저 복습할 단원</b>을 알려 줘요. 단원은 MY Grammar 2.0에서 바로 공부할 수 있어요.</li></ul>
        ${startBox}</section>
      ${state.mine.length ? `<section class="card"><h2>나의 결과</h2><div class="hist">${state.mine.map((a, i) => `<button class="hrow" data-past="${i}"><span>${esc(day(a.finished_at))}</span><b>${esc(a.label)}</b><span class="note">${gi(a)} · ${cf(a)} · ${a.n_right}/${a.n_items} · ${esc(a.grade_pick || "")}에서 시작</span></button>`).join("")}</div></section>` : ""}
      <section class="card others"><h2>다른 레벨 테스트도 해 봐요</h2><div class="olinks">
        <a href="../level/"><b>MY Level Test</b><span>읽기·종합 레벨 (CEFR·Lexile)</span></a>
        <a href="../vocab/"><b>MY Vocab Test</b><span>어휘 레벨 (어휘량)</span></a>
        <a href="../basic/"><b>MY Basic Test</b><span>기초 레벨 (알파벳~짧은 글)</span></a></div></section></div>`;
  }

  /* ---------- 학생: 시험 ---------- */
  function startRun(gi) {
    const can = canStart(); if (!can.ok) { toast(can.msg); return home(); }
    RUN = G.newRun(gi);
    if (!G.next(RUN)) { RUN = null; return toast("문항을 고르지 못했어요."); }
    lset(runKey(), RUN); drawItem();
  }
  function drawItem() {
    if (!RUN.cur && !G.next(RUN)) return done();
    const it = G.itemById.get(RUN.cur), k = RUN.items.length;
    ORDER = ordered(it.o); SEL = null; T0 = Date.now();
    document.title = `${k + 1}/${G.N_ITEMS} · 문법 레벨 테스트`;
    app().innerHTML = `<div class="wrap"><section class="card item"><div class="between"><span class="note">${k + 1} / ${G.N_ITEMS}</span><button class="link" data-quit>그만두기</button></div>
      <div class="prog" aria-hidden="true"><i style="width:${k / G.N_ITEMS * 100}%"></i></div>
      <div class="qq">${md(it.q)}</div>${it.s ? `<div class="s en">${md(it.s)}</div>` : ""}
      <div class="opts">${ORDER.map(([t, i]) => `<button class="opt en" data-o="${i}">${md(t)}</button>`).join("")}</div>
      <div class="row"><button class="btn" data-next disabled>다음 →</button><button class="btn ghost" data-skip>모르겠어요</button></div></section></div>`;
    window.scrollTo(0, 0);
  }
  function answer(choice) {
    G.answer(RUN, choice, Date.now() - T0);
    if (RUN.items.length < G.N_ITEMS && G.next(RUN)) { lset(runKey(), RUN); return drawItem(); }
    done();
  }
  async function done() {
    const row = G.finish(RUN);
    RUN = null; lset(runKey(), null);
    app().innerHTML = `<div class="wrap"><section class="card"><p>결과를 저장하는 중…</p></section></div>`;
    let saved = null, note = "";
    try { saved = await sendResult(row); }
    catch (e) {
      const m = e.message || String(e);
      if (/GT_COOLDOWN/.test(m)) { lset(pendKey(), null); note = "재응시 간격이 지나지 않아 이 결과는 저장하지 않았어요."; }
      else if (/GT_CLOSED/.test(m)) { lset(pendKey(), null); note = "선생님이 테스트를 닫아 두어서 이 결과는 저장하지 않았어요."; }
      else note = "결과를 서버에 저장하지 못했어요. 이 기기에 두었다가 다음에 열 때 다시 저장해요.";
    }
    const rec = Object.assign({}, row, saved || {finished_at: new Date().toISOString()});
    if (saved) state.mine.unshift(rec);
    showResult(rec, note);
  }

  /* ---------- 결과 화면 (방금 본 시험·지난 시험·교사 화면 공통) ---------- */
  const gi = a => a && a.theta != null && a.theta !== "" ? G.gIndex(+a.theta) + "G" : "";
  const cf = a => a && a.theta != null && a.theta !== "" ? G.cefrOf(+a.theta) : "";
  function resultHTML(a, opt = {}) {
    const lv = G.levelOf(+a.theta), rows = G.houseRows(a.result), recIds = (a.result && a.result.rec) || [];
    const resp = Array.isArray(a.responses) ? a.responses : [], wrong = resp.filter(r => !r.u && G.itemById.has(r.id));
    const cell = c => `<td class="${c.st}">${G.FLOORS[c.f]}</td>`;
    return `<section class="card res"><div class="note">${opt.who ? esc(opt.who) + " · " : ""}${esc(day(a.finished_at))} · ${esc(a.grade_pick || "")}에서 시작</div>
        <div class="note">나의 문법 레벨</div><div class="big">${esc(a.label || lv.label)}</div>${lv.sub ? `<div>${esc(lv.sub)}</div>` : ""}
        <div class="gscore"><span><small>문법 지수</small><b>${gi(a)}</b></span><span><small>CEFR</small><b>${cf(a)}</b></span></div>
        <p>${a.n_items}문항 중 <b>${a.n_right}개</b> 맞혔어요. 문제마다 난이도가 달라서 맞힌 개수보다 <b>어떤 난이도까지 맞혔는지</b>로 레벨을 정해요. 30문항 검사라 앞뒤 한 단계(예: 중2 중~중2 상) 정도 차이는 있을 수 있어요.</p>
        <p class="note">문법 지수는 100G~900G 점수예요. 500G가 중3 시작 무렵이고, 높을수록 잘해요. CEFR은 내 층이 다루는 문법 범위를 국제 기준(A1~C2)에 맞춘 참고 수준이에요.</p>
        ${opt.note ? `<p class="box">${esc(opt.note)}</p>` : ""}${opt.actions || ""}</section>
      <section class="card"><h2>주제별 집 그림</h2><p class="note">칸 하나가 그 주제의 한 층(학년)이에요. 주제마다 1~2문항으로 본 추정이라 참고용이에요.</p>
        <div class="legend"><span><i class="ok"></i>익혔어요</span><span><i class="mid"></i>거의 다 왔어요</span><span><i class="no"></i>아직이에요</span></div>
        <div class="scroll-x"><table class="house">${rows.map(r => `<tr><th>${esc(r.nm)}</th>${[1, 2, 3, 4].map(f => { const c = r.cells.find(x => x.f === f); return c ? cell(c) : '<td class="na"></td>'; }).join("")}</tr>`).join("")}</table></div></section>
      <section class="card recs"><h2>먼저 복습할 단원</h2>${recIds.length ? recIds.map(id => G.unitById.get(id)).filter(Boolean).map(u => `<a href="${UNIT_URL(u.id)}"><span class="chip2">${esc(u.topicName)}</span><span class="note">${G.FLOORS[u.floor]}</span><b>${md(u.title)}</b></a>`).join("") : "<p>지금 학년까지의 단원은 거의 다 익혔어요. 다음 층 단원으로 올라가 봐요!</p>"}
        <p class="note">단원을 누르면 MY Grammar 2.0에서 설명과 문제를 볼 수 있어요.</p></section>
      <section class="card"><h2>틀린 문제 다시 보기 <span class="note">${wrong.length}개</span></h2>${wrong.map(r => { const it = G.itemById.get(r.id), u = G.unitById.get(it.unit);
        return `<details><summary>${md(it.q)} <span class="note">· ${esc(u.topicName)} ${G.FLOORS[u.floor]}</span></summary>${it.s ? `<p class="en">${md(it.s)}</p>` : ""}<p>정답: <b class="en">${md(it.o[0])}</b>${r.c > 0 ? ` · 고른 답: <span class="en wrong">${md(it.o[r.c])}</span>` : " · 모르겠어요"}</p><p>${md(it.why)}</p><a href="${UNIT_URL(u.id)}">이 단원 공부하기 →</a></details>`; }).join("") || (resp.length ? "<p>모두 맞혔어요!</p>" : "<p class=\"note\">문항 기록이 없어요.</p>")}</section>`;
  }
  function showResult(a, note) {
    document.title = "결과 · 문법 레벨 테스트";
    app().innerHTML = hero("문법 레벨 테스트 결과", "") + `<div class="wrap">${resultHTML(a, {note, actions: `<div class="row"><button class="btn" data-home>처음으로</button></div>`})}</div>`;
    window.scrollTo(0, 0);
  }

  /* ---------- 학생 화면 클릭 ---------- */
  document.addEventListener("click", ev => {
    if (!state.email || location.hash === "#/teacher") return;
    const t = ev.target;
    const s = t.closest("[data-start]"); if (s) return startRun(+s.dataset.start);
    if (t.closest("[data-resume]")) return drawItem();
    if (t.closest("[data-drop]")) { if (confirm("풀던 시험을 지우고 처음부터 다시 할까요?")) { RUN = null; lset(runKey(), null); home(); } return; }
    const o = t.closest("[data-o]");
    if (o && RUN) { SEL = +o.dataset.o; document.querySelectorAll("[data-o]").forEach(b => b.classList.toggle("sel", b === o)); $("[data-next]").disabled = false; return; }
    if (t.closest("[data-next]") && RUN && SEL != null) return answer(SEL);
    if (t.closest("[data-skip]") && RUN) return answer(-1);
    if (t.closest("[data-quit]")) { toast("풀던 곳까지 이 기기에 저장했어요. 나중에 이어서 풀 수 있어요."); return home(); }
    const p = t.closest("[data-past]"); if (p) return showResult(state.mine[+p.dataset.past]);
    if (t.closest("[data-home]")) { home(); window.scrollTo(0, 0); }
  });

  /* ---------- 교사 화면 (#/teacher) ---------- */
  const TS = {att: null, roster: null, cls: "", q: "", tab: "results"};
  async function allRows(make) {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const r = await make().range(from, from + 999);
      if (r.error) throw r.error;
      all.push(...(r.data || []));
      if (!r.data || r.data.length < 1000) return all;
    }
  }
  const sid = p => p && p.grade ? `${p.grade}${String(p.class_no || 0).padStart(2, "0")}${String(p.student_no || 0).padStart(2, "0")}` : "";
  const clsOf = p => p && p.grade ? `${p.grade}-${p.class_no}` : "";
  async function teacherLoad() {
    const [att, roster] = await Promise.all([
      allRows(() => client().from("gt_attempts").select("id,email,finished_at,grade_pick,floor,label,theta,se,n_right,n_items,duration_sec,result").order("finished_at", {ascending: false})),
      allRows(() => client().from("roster").select("email,name,grade,class_no,student_no").order("email")).catch(() => [])
    ]);
    TS.att = att; TS.roster = roster;
  }
  function people() {
    const rmap = new Map(TS.roster.map(p => [low(p.email), p])), by = new Map();
    TS.att.forEach(a => { const e = low(a.email); if (!by.has(e)) by.set(e, []); by.get(e).push(a); });
    const emails = new Set([...by.keys(), ...TS.roster.map(p => low(p.email))]);
    return [...emails].map(e => {
      const p = rmap.get(e) || {}, list = by.get(e) || [];
      return {email: e, name: p.name || "", sid: sid(p), cls: clsOf(p), grade: p.grade, list, last: list[0] || null};
    }).filter(x => (!TS.cls || x.cls === TS.cls) && (!TS.q || (x.email + " " + x.name + " " + x.sid).toLowerCase().includes(TS.q)))
      .filter(x => x.list.length || TS.cls)   // 반을 고르면 아직 안 본 학생도 보여 줘요
      .sort((a, b) => (a.sid || "z" + a.email).localeCompare(b.sid || "z" + b.email));
  }
  function tShell(body) {
    const classes = [...new Set(TS.roster.map(clsOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ko", {numeric: true}));
    return hero("문법 레벨 테스트 · 교사", "학생 결과 · 반별 약한 주제 · 재응시 · 설정") + `<div class="wrap tview">
      <div class="tabs">${[["results", "결과"], ["topics", "약한 주제"], ["settings", "설정"]].map(([k, n]) => `<button class="${TS.tab === k ? "on" : ""}" data-ttab="${k}">${n}</button>`).join("")}</div>
      ${TS.tab === "settings" ? "" : `<div class="filters"><select id="t-cls" aria-label="반 고르기"><option value="">전체 (응시한 학생)</option>${classes.map(c => `<option value="${c}"${c === TS.cls ? " selected" : ""}>${c.replace("-", "학년 ")}반</option>`).join("")}</select>
        <input type="search" id="t-q" placeholder="이름·학번·이메일 찾기" value="${esc(TS.q)}" aria-label="학생 찾기"></div>`}
      <div id="t-body">${body}</div><div id="t-detail"></div></div>`;
  }
  async function teacher() {
    document.title = "교사 · MY Grammar Test";
    if (!TS.att) {
      app().innerHTML = `<div class="wrap"><p style="padding:30px 0">학생 결과를 불러오는 중…</p></div>`;
      try { await teacherLoad(); } catch (e) {
        app().innerHTML = `<div class="wrap"><section class="card"><h2>결과를 불러오지 못했어요</h2><p class="note">${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">다시 시도</button></section></div>`;
        return;
      }
      if (location.hash !== "#/teacher") return;
    }
    tDraw();
  }
  function tDraw() {
    const body = TS.tab === "settings" ? tSettings() : TS.tab === "topics" ? tTopics() : tResults();
    app().innerHTML = tShell(body);
    const c = $("#t-cls"); if (c) c.onchange = e => { TS.cls = e.target.value; tDraw(); };
    const q = $("#t-q"); if (q) q.oninput = e => { TS.q = e.target.value.trim().toLowerCase(); clearTimeout(tDraw.t); tDraw.t = setTimeout(() => { tDraw(); const n = $("#t-q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    if (TS.tab === "settings") tSettingsBind();
  }
  function tResults() {
    const ps = people(), took = ps.filter(x => x.last);
    const dist = [0, 1, 2, 3, 4].map(f => took.filter(x => x.last.floor === f).length);
    const rows = ps.map((x, i) => {
      const n = x.last && nextAllowedAt(x.email, x.last.finished_at);
      return `<tr><td>${esc(x.sid)}</td><td><button class="link" data-st="${esc(x.email)}">${esc(x.name || x.email)}</button></td>
        <td>${x.last ? `<b>${esc(x.last.label)}</b>` : '<span class="note">미응시</span>'}</td><td class="num">${x.last ? `${x.last.n_right}/${x.last.n_items}` : ""}</td>
        <td class="num">${x.last ? gi(x.last) : ""}</td><td>${x.last ? cf(x.last) : ""}</td><td class="num">${x.list.length || ""}</td><td>${x.last ? esc(day(x.last.finished_at)) : ""}</td>
        <td>${x.last ? (n ? `${esc(day(n))} <button class="btn sm ghost" data-unlock="${esc(x.email)}">지금 허용</button>` : "가능") : ""}</td></tr>`;
    }).join("");
    return `<section class="card"><div class="between"><h2>${TS.cls ? TS.cls.replace("-", "학년 ") + "반" : "전체"} · 응시 ${took.length}명${TS.cls ? ` / ${ps.length}명` : ""}</h2>
        <span class="row" style="margin:0"><button class="btn sm ghost" id="t-csv">CSV 내려받기</button>${took.length ? `<button class="btn sm ghost" id="t-unlock-all">${TS.cls ? "이 반" : "모두"} 지금 재응시 허용</button>` : ""}</span></div>
      <div class="dist">${["준비", "중1", "중2", "중3", "고등"].map((nm, f) => `<span><b>${dist[f]}</b>${f ? f + "층 " : ""}${nm}</span>`).join("")}</div>
      <p class="note">최근 결과 기준이에요. 재응시 간격: <b>${esc(daysTxt(state.settings.retake_days))}</b> (설정 탭에서 바꿔요).</p>
      <div class="scroll"><table><thead><tr><th>학번</th><th>이름</th><th>최근 결과</th><th class="num">맞힌 수</th><th class="num" title="문제 난이도까지 따져 계산한 점수 (100G~900G)">문법 지수</th><th>CEFR</th><th class="num">응시</th><th>최근 응시</th><th>다음 응시</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note"><b>문법 지수</b>는 맞힌 개수가 아니라 문제 난이도까지 따져 계산한 점수예요 (100G~900G, 500G가 중3 시작 무렵). 층 기준: 280G 1층 · 400G 2층 · 500G 3층 · 600G 4층 · 710G 고등 완성. <b>CEFR</b>은 층이 다루는 문법 범위로 맞춘 참고 수준이에요.</p>
      ${ps.length ? "" : `<p class="note">${TS.att.length ? "찾는 학생이 없어요." : "아직 응시한 학생이 없어요."}</p>`}</section>`;
  }
  function tTopics() {
    const ps = people().filter(x => x.last && x.last.result && Array.isArray(x.last.result.rows));
    if (!ps.length) return `<section class="card"><p class="note">아직 결과가 없어요.</p></section>`;
    // 학생이 고른 학년의 층에서 '아직'(no)·'거의'(mid)인 비율. 고등(고1~)은 4층으로 봐요
    const gFloor = g => { const x = G.GRADES.find(r => r[0] === g); return x ? x[2] : 2; };
    const rows = G.TOPICS.map(([t, nm]) => {
      const us = G.units.filter(u => u.topic === t); if (!us.length) return null;
      let no = 0, mid = 0, n = 0;
      ps.forEach(x => {
        const r = x.last.result.rows.find(y => y.t === t); if (!r) return;
        const floors = [1, 2, 3, 4].filter(f => f <= gFloor(x.last.grade_pick) && us.some(u => u.floor === f)); if (!floors.length) return;
        const st = G.status(r.theta, floors[floors.length - 1]); n++; if (st === "no") no++; else if (st === "mid") mid++;
      });
      return n ? {nm, n, no, mid} : null;
    }).filter(Boolean).sort((a, b) => b.no / b.n - a.no / a.n || b.mid / b.n - a.mid / a.n);
    const bar = r => `<span class="tbar"><i class="no" style="width:${r.no / r.n * 100}%"></i><i class="mid" style="width:${r.mid / r.n * 100}%"></i></span>`;
    return `<section class="card"><h2>약한 주제 · ${ps.length}명 최근 결과</h2>
      <p class="note">학생마다 고른 학년의 층에서 그 주제를 <b>아직</b>(빨강)·<b>거의</b>(노랑)으로 본 비율이에요. 주제마다 1~2문항으로 본 추정이라 수업 계획의 참고용으로만 보세요.</p>
      <div class="scroll"><table><thead><tr><th>주제</th><th>아직 · 거의</th><th class="num">아직</th><th class="num">거의</th><th class="num">학생</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${esc(r.nm)}</td><td>${bar(r)}</td><td class="num">${Math.round(r.no / r.n * 100)}%</td><td class="num">${Math.round(r.mid / r.n * 100)}%</td><td class="num">${r.n}</td></tr>`).join("")}</tbody></table></div></section>`;
  }
  function tSettings() {
    const s = state.settings, d = +s.retake_days || 0;
    return `<section class="card"><h2>설정</h2>
      <label class="chk"><input type="checkbox" id="s-open"${[false, "false"].includes(s.open) ? "" : " checked"}> 학생이 테스트를 볼 수 있어요 (끄면 시작 버튼이 사라져요)</label>
      <h3>재응시 간격</h3><p class="note">한 번 본 뒤 다음에 볼 수 있을 때까지 기다리는 기간이에요. 바꾸면 이미 본 학생에게도 바로 적용돼요. 특정 학생만 먼저 다시 보게 하려면 결과 탭의 <b>지금 허용</b>을 누르세요.</p>
      <div class="presets">${PRESETS.map(([v, n]) => `<button type="button" class="btn sm ${v === d ? "" : "ghost"}" data-days="${v}">${n}</button>`).join("")}</div>
      <label>직접 입력 (일, 0 = 제한 없음) <input type="number" id="s-days" min="0" max="365" value="${d}"></label>
      <label class="chk"><input type="checkbox" id="s-ext"${external() ? " checked" : ""}> 학교 밖 구글 계정도 로그인 허용 (기본은 꺼짐)</label>
      <div class="row"><button class="btn" id="s-save">저장</button></div></section>`;
  }
  async function setSetting(key, value) {
    const r = await client().from("gt_settings").upsert({key, value});
    if (r.error) throw r.error;
    state.settings[key] = value;
  }
  function tSettingsBind() {
    document.querySelectorAll("[data-days]").forEach(b => b.onclick = () => { $("#s-days").value = b.dataset.days; document.querySelectorAll("[data-days]").forEach(x => x.classList.toggle("ghost", x !== b)); });
    $("#s-save").onclick = async () => {
      const days = Math.max(0, Math.min(365, parseInt($("#s-days").value, 10) || 0));
      try {
        await Promise.all([setSetting("open", $("#s-open").checked), setSetting("retake_days", days), setSetting("allow_external", $("#s-ext").checked)]);
        toast("저장했어요."); tDraw();
      } catch (e) { toast("저장하지 못했어요: " + (e.message || e)); }
    };
  }
  async function unlock(emails) {
    const u = Object.assign({}, state.settings.unlock || {}), now = new Date().toISOString();
    emails.forEach(e => { u[low(e)] = now; });
    try { await setSetting("unlock", u); toast(`${emails.length}명이 지금 바로 다시 볼 수 있어요.`); tDraw(); }
    catch (e) { toast("저장하지 못했어요: " + (e.message || e)); }
  }
  async function tDetail(email) {
    const ps = people(), x = ps.find(p => p.email === email) || {email, name: "", list: TS.att.filter(a => low(a.email) === email)};
    const box = $("#t-detail");
    box.innerHTML = `<section class="card"><h2 tabindex="-1">${esc(x.name || x.email)} <span class="note">${esc(x.sid || "")} ${esc(x.email)}</span></h2>
      ${x.list.length ? `<div class="scroll"><table><thead><tr><th>날짜</th><th>시작 학년</th><th>결과</th><th class="num">맞힌 수</th><th class="num" title="문제 난이도까지 따져 계산한 점수 (100G~900G)">문법 지수</th><th>CEFR</th><th class="num">걸린 시간</th><th></th></tr></thead><tbody>
      ${x.list.map(a => `<tr><td>${esc(day(a.finished_at))}</td><td>${esc(a.grade_pick || "")}</td><td><b>${esc(a.label)}</b></td><td class="num">${a.n_right}/${a.n_items}</td><td class="num">${gi(a)}</td><td>${cf(a)}</td><td class="num">${a.duration_sec ? Math.round(a.duration_sec / 60) + "분" : ""}</td>
        <td><button class="btn sm ghost" data-view="${a.id}">결과 보기</button> <button class="btn sm ghost" data-del="${a.id}">지우기</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="note">아직 보지 않았어요.</p>`}
      <div id="t-one"></div></section>`;
    $("h2", box).focus(); box.scrollIntoView({behavior: "smooth"});
    box.onclick = async ev => {
      const v = ev.target.closest("[data-view]"), d = ev.target.closest("[data-del]");
      if (v) {
        const r = await client().from("gt_attempts").select("*").eq("id", +v.dataset.view).single();
        if (r.error) return toast("불러오지 못했어요.");
        $("#t-one").innerHTML = resultHTML(r.data, {who: x.name || x.email});
        $("#t-one").scrollIntoView({behavior: "smooth"});
      }
      if (d && confirm("이 응시 기록을 지울까요? 되돌릴 수 없어요.")) {
        const r = await client().from("gt_attempts").delete().eq("id", +d.dataset.del);
        if (r.error) return toast("지우지 못했어요: " + r.error.message);
        TS.att = TS.att.filter(a => a.id !== +d.dataset.del); toast("지웠어요."); tDraw(); tDetail(email);
      }
    };
  }
  function csv() {
    const ps = people(), cell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    const head = ["학번", "이름", "이메일", "최근 결과", "맞힌 수", "문항 수", "문법 지수", "CEFR", "θ", "시작 학년", "응시 횟수", "최근 응시"];
    const lines = ps.map(x => [x.sid, x.name, x.email, x.last ? x.last.label : "미응시", x.last ? x.last.n_right : "", x.last ? x.last.n_items : "", gi(x.last), cf(x.last), x.last ? x.last.theta : "", x.last ? x.last.grade_pick : "", x.list.length, x.last ? day(x.last.finished_at) : ""]);
    const blob = new Blob(["﻿" + [head, ...lines].map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `grammar_test_${day(Date.now()).replace(/\./g, "")}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  document.addEventListener("click", ev => {
    if (location.hash !== "#/teacher" || !state.admin) return;
    const t = ev.target;
    const tab = t.closest("[data-ttab]"); if (tab) { TS.tab = tab.dataset.ttab; return tDraw(); }
    const st = t.closest("[data-st]"); if (st) return tDetail(st.dataset.st);
    const un = t.closest("[data-unlock]"); if (un) return unlock([un.dataset.unlock]);
    if (t.closest("#t-unlock-all")) {
      const em = people().filter(x => x.last).map(x => x.email);
      if (em.length && confirm(`${em.length}명이 재응시 간격과 관계없이 지금 바로 다시 볼 수 있게 할까요?`)) unlock(em);
      return;
    }
    if (t.closest("#t-csv")) return csv();
  });

  /* 시작: 스크립트가 모두 실행된 뒤 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
