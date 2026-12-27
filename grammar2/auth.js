/* MY Grammar 2.0 — 로그인 · 기록 저장 · 교사 화면 (Claude)
 * - 구글 로그인(학교 계정 @smy.ms.kr) → Supabase. 다른 MYeVerse 앱과 같은 프로젝트·같은 교사(is_admin)·같은 명단(roster)을 써요.
 * - 학생 1명 = g2_progress 1행. data = {kv:{"best.단원.단계": 점수, "chk.단원": {...}, "test.history": [...]}, log:[{t,u,lv,s,n}]}
 * - unit.js · test.js 는 window.MG2_STORE 로 기록을 읽고 써요. 기록은 이 기기에도 두었다가 서버에 다시 저장해요.
 * - 교사 화면: #teacher
 */
(function () {
  "use strict";
  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const LOG_MAX = 600;
  window.MG2_LIVE = true;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const lget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const fmt = t => { const d = new Date(t); return isNaN(d) ? "—" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  const state = {email: "", admin: false, settings: {allow_external: false}};
  const blank = () => ({kv: {}, log: []});
  const norm = v => ({kv: v && typeof v.kv === "object" && v.kv ? v.kv : {}, log: Array.isArray(v && v.log) ? v.log : []});
  const external = () => [true, "true"].includes(state.settings.allow_external);
  const localKey = () => "mg2.p." + state.email;
  let P = blank(), at = "", synced = "", saveT, inFlight, saveFail = false, sb, ready;
  window.MG2_READY = new Promise(r => { ready = r; });
  const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}}));

  /* unit.js · test.js 가 쓰는 기록 창구 */
  window.MG2_STORE = {
    get(k, d) { const v = P.kv[k]; return v === undefined || v === null ? d : JSON.parse(JSON.stringify(v)); },
    set(k, v) { P.kv[k] = v; save(); },
    log(e) { P.log.push(Object.assign({t: Date.now()}, e)); if (P.log.length > LOG_MAX) P.log = P.log.slice(-LOG_MAX); save(); }
  };

  /* ---------- 화면 조각 ---------- */
  const css = `
.g2-login{max-width:560px;margin:40px auto;padding:28px;border:1px solid var(--line);border-radius:22px;background:var(--card);text-align:center}
.g2-login h2{margin:.2em 0;font-size:28px}.g2-login p{color:var(--soft)}.g2-login .err{color:var(--no);font-weight:700}
.g2-login #gsi{display:flex;justify-content:center;min-height:44px;margin:18px 0 8px}
.g2-who{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.g2-who a,.g2-who button{color:var(--navy,#fff);background:var(--navy-soft,rgba(255,255,255,.16));border:0;border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none;cursor:pointer;min-height:36px}
.g2-who a:hover,.g2-who button:hover{background:var(--gold-soft,rgba(255,255,255,.28))}
.g2-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--navy,#1d1640);color:var(--on-navy,#fff);padding:10px 16px;border-radius:12px;z-index:50;max-width:92vw;font-size:15px}
.g2-t{margin:18px 0}.g2-t h2{margin:0 0 6px}.g2-t .between{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.g2-t table{border-collapse:collapse;width:100%;font-size:14px}.g2-t th,.g2-t td{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}
.g2-t th{background:var(--card);position:sticky;top:0;white-space:nowrap}.g2-t td:first-child,.g2-t td:last-child{white-space:nowrap}.g2-t .num{text-align:right;font-variant-numeric:tabular-nums}
.g2-t .scroll{overflow:auto;max-height:70vh;border:1px solid var(--line);border-radius:14px}
.g2-t button.link{background:none;border:0;color:var(--brand);font-weight:700;cursor:pointer;padding:0;text-align:left}
.g2-t label{display:flex;gap:8px;align-items:center}
.g2-t input[type=search]{min-height:40px;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:var(--bg);width:min(320px,100%)}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function toast(msg) {
    let t = $(".g2-toast"); if (!t) { t = document.createElement("div"); t.className = "g2-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function who() {
    const nav = $(".top"); if (!nav) return;
    let w = $(".g2-who"); if (!w) { w = document.createElement("div"); w.className = "g2-who"; nav.appendChild(w); }
    if (!state.email) { w.innerHTML = `<a href="guide.html">설명서</a>`; return; }
    w.innerHTML = `<a href="guide.html">설명서</a>${state.admin ? `<a href="#teacher">교사</a>` : ""}<button type="button" id="g2-out">로그아웃</button>`;
    $("#g2-out").onclick = async function () {
      this.disabled = true;
      if (at !== synced) await push();
      const r = await client().auth.signOut();
      if (r.error) { this.disabled = false; return toast("로그아웃하지 못했어요."); }
      location.reload();
    };
  }

  /* ---------- 로그인 ---------- */
  function showLogin(message) {
    state.email = ""; who();
    $("#app").innerHTML = `<div class="wrap"><section class="g2-login">
      <h2>MY Grammar 2.0</h2><p>문법 하나를 한 집처럼, 학년은 층처럼.<br>중1부터 고등까지 135개 단원과 레벨 테스트</p>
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

  /* ---------- 저장 ---------- */
  function keepLocal() { lset(localKey(), {data: P, at, synced}); }
  function save() {
    if (!state.email) return;
    at = new Date(Math.max(Date.now(), (Date.parse(at) || 0) + 1)).toISOString();
    keepLocal();
    clearTimeout(saveT);
    saveT = setTimeout(push, 800);
  }
  async function push() {
    clearTimeout(saveT);
    while (inFlight) await inFlight;
    if (synced === at) return;
    const sent = at, snapshot = JSON.parse(JSON.stringify(P));
    inFlight = (async () => {
      try {
        const r = await client().from("g2_progress").upsert({email: state.email, data: snapshot, updated_at: sent}, {onConflict: "user_id"});
        if (r.error) throw r.error;
        if (saveFail) toast("기록을 다시 저장했어요.");
        saveFail = false; synced = sent; keepLocal();
      } catch (e) {
        console.warn(e);
        if (!saveFail) toast("기록을 서버에 저장하지 못했어요. 이 기기에 두었다가 다음에 다시 저장해요.");
        saveFail = true;
      }
    })();
    try { await inFlight; } finally { inFlight = null; }
  }
  window.addEventListener("pagehide", () => { if (state.email && at !== synced) push(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && state.email && at !== synced) push(); });

  async function boot() {
    try {
      if (!window.supabase) throw new Error("supabase 라이브러리를 불러오지 못했어요.");
      const r = await client().auth.getSession();
      if (r.error) throw r.error;
      const session = r.data.session;
      if (!session) return showLogin();
      state.email = String(session.user.email || "").toLowerCase();
      const [admin, settings] = await Promise.all([client().rpc("is_admin"), client().from("g2_settings").select("key,value")]);
      state.admin = admin.data === true && !admin.error;
      if (settings.error) throw settings.error;
      state.settings = {allow_external: false};
      for (const s of settings.data || []) state.settings[s.key] = s.value;
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      const remote = await client().from("g2_progress").select("data,updated_at").eq("email", state.email).maybeSingle();
      if (remote.error) throw remote.error;
      const local = lget(localKey(), null), serverAt = Date.parse(remote.data && remote.data.updated_at) || 0;
      if (local && local.data && Date.parse(local.at) >= serverAt) {
        P = norm(local.data); at = local.at; synced = local.synced;
        if (synced !== at) save();
      } else {
        P = norm(remote.data && remote.data.data);
        at = synced = (remote.data && remote.data.updated_at) || "";
        if (at) keepLocal();
      }
      who();
      ready();
    } catch (e) {
      console.warn(e);
      $("#app").innerHTML = `<div class="wrap"><section class="g2-login"><h2>학습 화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p><p class="note">${esc(e.message || e)}</p><button class="btn" id="g2-retry">다시 시도</button></section></div>`;
      $("#g2-retry").onclick = boot;
    }
  }

  /* ---------- 교사 화면 (#teacher) ---------- */
  const LVS = ["basic", "apply", "challenge"], LVK = {basic: "기본", apply: "응용", challenge: "도전"};
  function summary(data) {
    const d = norm(data), units = {};
    for (const [k, v] of Object.entries(d.kv)) {
      const m = k.match(/^best\.(.+)\.(basic|apply|challenge)$/);
      if (m && typeof v === "number") (units[m[1]] = units[m[1]] || {})[m[2]] = v;
    }
    const ids = Object.keys(units), maxOf = u => Math.max(...LVS.map(l => u[l] ?? -1));
    const passed = ids.filter(id => maxOf(units[id]) >= 70).length;
    const scores = d.log.map(x => x.s).filter(Number.isFinite);
    const tests = Array.isArray(d.kv["test.history"]) ? d.kv["test.history"] : [];
    return {units, ids, passed, tries: d.log.length, avg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null, test: tests[0] || null, tests, log: d.log};
  }
  async function allRows(make) {
    const all = [];
    for (let from = 0; ; from += 1000) {
      const r = await make().range(from, from + 999);
      if (r.error) throw r.error;
      all.push(...(r.data || []));
      if (!r.data || r.data.length < 1000) return all;
    }
  }
  const table = (cols, rows, cls = []) => `<div class="scroll"><table><thead><tr>${cols.map((c, i) => `<th class="${cls[i] || ""}">${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td class="${cls[i] || ""}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  window.MG2_TEACHER = async function (host) {
    if (!state.admin) { location.hash = "#course-1"; return; }
    host.innerHTML = `<div class="wrap"><p style="padding:30px 0">학생 기록을 불러오는 중…</p></div>`;
    let rows, roster;
    try {
      [rows, roster] = await Promise.all([
        allRows(() => client().from("g2_progress").select("email,data,updated_at").order("email")),
        allRows(() => client().from("roster").select("email,name").order("email")).catch(() => [])
      ]);
    } catch (e) {
      host.innerHTML = `<div class="wrap"><section class="g2-t"><h2>학생 기록을 불러오지 못했어요</h2><p class="note">${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">다시 시도</button></section></div>`;
      return;
    }
    if (location.hash !== "#teacher") return;
    const units = window.MG2.units, byId = new Map(units.map(u => [u.id, u]));
    const names = new Map(roster.map(r => [String(r.email).toLowerCase(), r.name]));
    const S = rows.map(r => ({email: String(r.email).toLowerCase(), name: names.get(String(r.email).toLowerCase()) || "", at: r.updated_at, s: summary(r.data)}));
    const cols = ["이메일", "이름", "푼 단원", "70점 넘은 단원", "문제 풀이", "평균 점수", "최근 레벨 테스트", "최근 학습일"];
    const vals = S.map(x => [x.email, x.name, x.s.ids.length, x.s.passed, x.s.tries, x.s.avg ?? "—", x.s.test ? `${x.s.test.label} (${fmt(x.s.test.date)})` : "—", fmt(x.at)]);
    const floorRows = [1, 2, 3, 4].map(f => {
      const us = units.filter(u => u.floor === f);
      const tried = S.filter(x => us.some(u => x.s.units[u.id])).length;
      const sum = S.reduce((t, x) => t + us.filter(u => Math.max(...LVS.map(l => x.s.units[u.id]?.[l] ?? -1)) >= 70).length, 0);
      return [window.MG2.FLOORS[f], us.length, tried, S.length ? (sum / S.length).toFixed(1) : "—"];
    });
    host.innerHTML = `<div class="wrap">
      <section class="g2-t"><div class="between"><h2>학생 학습 현황 · ${S.length}명</h2><span><input type="search" id="g2-q" placeholder="이메일·이름 찾기" aria-label="학생 찾기"> <button class="btn ghost" id="g2-csv">CSV 내려받기</button></span></div>
      <p class="note">평균 점수는 저장된 단원 문제 풀이(최근 ${LOG_MAX}회까지)의 100점 만점 평균이에요. 레벨 테스트는 학생이 마지막으로 본 결과예요.</p>
      ${table(cols, vals.map((v, i) => [`<button class="link" data-st="${i}">${esc(v[0])}</button>`, ...v.slice(1).map(esc)]), ["", "", "num", "num", "num", "num", "", ""])}
      ${S.length ? "" : `<p class="note">아직 학생 기록이 없어요.</p>`}</section>
      <div id="g2-detail"></div>
      <section class="g2-t"><h2>층별 현황</h2>${table(["층", "단원 수", "한 단원이라도 푼 학생", "학생 1명당 70점 넘은 단원"], floorRows.map(r => r.map(esc)), ["", "num", "num", "num"])}</section>
      <section class="g2-t"><h2>설정</h2><label><input type="checkbox" id="g2-ext"${external() ? " checked" : ""}> 학교 밖 구글 계정도 로그인 허용 (기본은 꺼짐)</label></section></div>`;
    $("#g2-q").oninput = e => { const q = e.target.value.trim().toLowerCase(); host.querySelectorAll("[data-st]").forEach(b => { const x = S[+b.dataset.st]; b.closest("tr").hidden = !!q && !(x.email + " " + x.name).toLowerCase().includes(q); }); };
    host.querySelectorAll("[data-st]").forEach(b => b.onclick = () => {
      const x = S[+b.dataset.st], d = $("#g2-detail");
      const ur = x.s.ids.map(id => byId.get(id)).filter(Boolean).sort((a, c) => a.floor - c.floor || units.indexOf(a) - units.indexOf(c))
        .map(u => [esc(window.MG2.FLOORS[u.floor]), `<a href="#${esc(u.id)}">${esc(u.id)}</a> ${esc(String(u.title).replace(/\*\*/g, ""))}`, ...LVS.map(l => esc(x.s.units[u.id][l] ?? "—"))]);
      const tr = x.s.tests.map(t => [esc(fmt(t.date)), esc(t.grade || ""), esc(t.label), esc(`${t.right}/${t.n}`), esc(t.theta)]);
      d.innerHTML = `<section class="g2-t"><h2 tabindex="-1">${esc(x.name || x.email)}</h2>
        <h3>레벨 테스트 ${x.s.tests.length}회</h3>${tr.length ? table(["날짜", "선택 학년", "결과", "맞힌 수", "θ"], tr, ["", "", "", "num", "num"]) : `<p class="note">아직 보지 않았어요.</p>`}
        <h3>단원별 최고 점수 (${ur.length}개 단원)</h3>${ur.length ? table(["층", "단원", ...LVS.map(l => LVK[l])], ur, ["", "", "num", "num", "num"]) : `<p class="note">아직 푼 단원이 없어요.</p>`}</section>`;
      $("h2", d).focus(); d.scrollIntoView({behavior: "smooth"});
    });
    $("#g2-csv").onclick = () => {
      const cell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
      const blob = new Blob(["﻿" + [cols, ...vals].map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"});
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `grammar2_${fmt(Date.now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $("#g2-ext").onchange = async e => {
      const on = e.target.checked;
      const r = await client().from("g2_settings").upsert({key: "allow_external", value: on});
      if (r.error) { e.target.checked = !on; return toast("설정을 저장하지 못했어요."); }
      state.settings.allow_external = on; toast(on ? "학교 밖 계정도 로그인할 수 있어요." : "학교 계정만 로그인할 수 있어요.");
    };
  };

  /* 시작: 스크립트가 모두 실행된 뒤 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
