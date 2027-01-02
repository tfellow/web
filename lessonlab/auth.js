/* MY Lesson Lab — 로그인 · 단원 데이터 · 기록 저장 · 교사 화면 (Claude)
 * - 구글 로그인(학교 계정 @smy.ms.kr) → Supabase. 다른 MYeVerse 앱과 같은 프로젝트·같은 교사(is_admin)·같은 명단(roster).
 * - 단원 데이터(출판사 워크시트)는 ll_lessons 에만 있어요 → window.LL_LOAD(g, n)
 * - 학생 1명 = ll_progress 1행. data = {kv:{"best.세트":{s,n,ok,stars,at}, "wrong.세트":[...], ...}, log:[{t,set,grade,lesson,s,n,ok,mode}]}
 * - app.js 는 window.LL_STORE 로 기록을 읽고 써요. 이 기기에도 두었다가 서버에 다시 저장해요.
 * - 교사 화면: #/teacher (학생 현황 · 단원 데이터 올리기 · 학교 밖 계정 설정)
 */
(function () {
  "use strict";
  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const LOG_MAX = 800;
  window.LL_LIVE = true;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const lget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const fmt = t => { const d = new Date(t); return isNaN(d) ? "—" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  const state = {email: "", admin: false, settings: {allow_external: false}};
  const blank = () => ({kv: {}, log: []});
  const norm = v => ({kv: v && typeof v.kv === "object" && v.kv ? v.kv : {}, log: Array.isArray(v && v.log) ? v.log : []});
  const external = () => [true, "true"].includes(state.settings.allow_external);
  const localKey = () => "ll.p." + state.email;
  let P = blank(), at = "", synced = "", saveT, inFlight, saveFail = false, sb, ready;
  window.LL_READY = new Promise(r => { ready = r; });
  const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}}));

  /* app.js 가 쓰는 기록 창구 */
  window.LL_STORE = {
    get(k, d) { const v = P.kv[k]; return v === undefined || v === null ? d : JSON.parse(JSON.stringify(v)); },
    set(k, v) { P.kv[k] = v; save(); },
    log(e) { P.log.push(Object.assign({t: Date.now()}, e)); if (P.log.length > LOG_MAX) P.log = P.log.slice(-LOG_MAX); save(); }
  };

  /* 단원 데이터: 서버에서 한 번 받아 이 탭에서 다시 써요 */
  const cache = {};
  window.LL_LOAD = function (g, n) {
    const key = `${g}-${n}`;
    if (!cache[key]) cache[key] = (async () => {
      const r = await client().from("ll_lessons").select("data").eq("grade", g).eq("lesson", n).maybeSingle();
      if (r.error) throw r.error;
      if (!r.data) throw new Error("아직 준비 중인 단원이에요.");
      return r.data.data;
    })().catch(e => { delete cache[key]; throw e; });
    return cache[key];
  };

  /* 듣기 대본 녹음: 비공개 보관함 ll-voice 에 있고, 로그인한 이용자에게만 6시간 동안 열리는 주소를 줘요 */
  window.LL_VOICE = async function (files) {
    const r = await client().storage.from("ll-voice").createSignedUrls(files, 21600);
    if (r.error) throw r.error;
    return Object.fromEntries(r.data.filter(x => x.signedUrl && !x.error).map(x => [x.path, x.signedUrl]));
  };

  /* ---------- 화면 조각 ---------- */
  const css = `
.ll-login{max-width:560px;margin:40px auto;padding:28px;border-radius:22px;background:var(--card, #fff);box-shadow:0 10px 30px rgba(86,68,203,.12);text-align:center}
.ll-login h2{margin:.2em 0;font-size:28px}.ll-login p{color:var(--ll-muted, #5b5675)}.ll-login .err{color:var(--warn, #c62828);font-weight:700}
.ll-login #gsi{display:flex;justify-content:center;min-height:44px;margin:18px 0 8px}
.top-inner .guide-link{margin-left:auto}
.ll-who{margin-left:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ll-who a,.ll-who button{color:inherit;background:var(--navy-soft,rgba(86,68,203,.1));border:0;border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none;cursor:pointer;min-height:36px;font-family:inherit}
.ll-who a:hover,.ll-who button:hover{background:var(--paper,rgba(86,68,203,.2))}
.ll-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--navy, #1d1640);color:var(--on-navy,#fff);padding:10px 16px;border-radius:12px;z-index:90;max-width:92vw;font-size:15px}
.ll-t{max-width:1100px;margin:18px auto;padding:0 16px}.ll-t h2{margin:0 0 6px}.ll-t .between{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.ll-t .card{background:var(--card, #fff);border-radius:18px;padding:16px 18px;margin:14px 0;box-shadow:0 6px 20px rgba(86,68,203,.08)}
.ll-t table{border-collapse:collapse;width:100%;font-size:14px}.ll-t th,.ll-t td{border-bottom:1px solid var(--line, #e6e1fa);padding:7px 8px;text-align:left;vertical-align:top}
.ll-t th{background:var(--solid, #f6f3ff);position:sticky;top:0;white-space:nowrap}.ll-t td:first-child{white-space:nowrap}.ll-t .num{text-align:right;font-variant-numeric:tabular-nums}
.ll-t .scroll{overflow:auto;max-height:70vh;border:1px solid var(--line, #e6e1fa);border-radius:14px}
.ll-t button.link{background:none;border:0;color:var(--navy, #5644cb);font-weight:700;cursor:pointer;padding:0;text-align:left;font:inherit}
.ll-t .btn{background:var(--navy, #5644cb);color:var(--on-navy,#fff);border:0;border-radius:12px;padding:9px 14px;font:inherit;cursor:pointer;min-height:40px}
.ll-t .btn.ghost{background:var(--navy-soft, #efeaff);color:var(--navy, #5644cb)}
.ll-t label{display:flex;gap:8px;align-items:center}.ll-t .note{color:var(--ll-muted, #6b6685);font-size:14px}
.ll-t input[type=search]{min-height:40px;border:1px solid var(--ll-muted, #d8d0ff);border-radius:10px;padding:0 10px;width:min(320px,100%);font:inherit}
.ll-t .gtabs{display:flex;gap:6px}.ll-t .gtabs button{border:0;border-radius:99px;padding:6px 14px;background:var(--navy-soft, #efeaff);color:var(--navy, #5644cb);font:inherit;cursor:pointer;min-height:36px}
.ll-t .gtabs button[aria-pressed=true]{background:var(--navy, #5644cb);color:var(--on-navy,#fff)}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function toast(msg) {
    let t = $(".ll-toast"); if (!t) { t = document.createElement("div"); t.className = "ll-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3600);
  }
  function who() {
    const nav = $(".top-inner") || $(".top"); if (!nav) return;
    let w = $(".ll-who"); if (!w) { w = document.createElement("div"); w.className = "ll-who"; nav.appendChild(w); }
    if (!state.email) { w.innerHTML = ""; return; }
    w.innerHTML = `${state.admin ? `<a href="#/teacher">교사</a>` : ""}<button type="button" id="ll-out">로그아웃</button>`;
    $("#ll-out").onclick = async function () {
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
    $("#app").innerHTML = `<section class="ll-login">
      <h2>MY Lesson Lab</h2><p>교과서 단원별 워크시트를 직접 풀고 바로 채점해요.<br>중1 · 중2 단어 · 듣기 · 문법 · 읽기</p>
      ${message ? `<p class="err">${esc(message)}</p>` : ""}
      <div id="gsi" aria-label="구글 로그인"></div><p class="note">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p></section>`;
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
        const r = await client().from("ll_progress").upsert({email: state.email, data: snapshot, updated_at: sent}, {onConflict: "user_id"});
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
      const [admin, settings] = await Promise.all([client().rpc("is_admin"), client().from("ll_settings").select("key,value")]);
      state.admin = admin.data === true && !admin.error;
      if (settings.error) throw settings.error;
      state.settings = {allow_external: false};
      for (const s of settings.data || []) state.settings[s.key] = s.value;
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      const remote = await client().from("ll_progress").select("data,updated_at").eq("email", state.email).maybeSingle();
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
      $("#app").innerHTML = `<section class="ll-login"><h2>학습 화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p><p class="note">${esc(e.message || e)}</p><button class="btn" id="ll-retry">다시 시도</button></section>`;
      $("#ll-retry").onclick = boot;
    }
  }

  /* ---------- 교사 화면 (#/teacher) ---------- */
  const CATK = {vocab: "어휘 목록", words: "단어", wcomm: "의사소통 단어", wread: "본문 단어", dict: "받아쓰기", listen: "듣고 말하기", gpoint: "문법 개념", gprac: "문법 연습", gwrite: "문법 쓰기", read: "본문 이해", more: "더 읽기"};
  const LVK = {s: "보충", b: "기본", a: "심화", A: "A", B: "B", 1: "1", 2: "2"};
  const setLabel = id => { const m = String(id).match(/^G(\d)-L(\d)-([a-z]+)-?(.*)$/); return m ? `중${m[1]} L${m[2]} ${CATK[m[3]] || m[3]}${m[4] ? " " + (LVK[m[4]] || m[4]) : ""}` : id; };
  function summary(data) {
    const d = norm(data), best = {};
    for (const [k, v] of Object.entries(d.kv)) {
      const m = k.match(/^best\.(.+)$/);
      if (m && v && typeof v.s === "number") best[m[1]] = v;
    }
    const ids = Object.keys(best), scores = ids.map(id => best[id].s);
    const stars = ids.reduce((t, id) => t + (best[id].stars || 0), 0);
    const wrong = Object.entries(d.kv).filter(([k]) => k.startsWith("wrong.")).reduce((t, [, v]) => t + (Array.isArray(v) ? v.length : 0), 0);
    const byLesson = {};
    for (const id of ids) { const m = id.match(/^G(\d)-L(\d)-/); if (m) { const k = `${m[1]}-${m[2]}`; byLesson[k] = (byLesson[k] || 0) + 1; } }
    const triesBySet = {}, wrongBySet = {};
    for (const l of d.log) if (l && l.set) triesBySet[l.set] = (triesBySet[l.set] || 0) + 1;
    for (const [k, v] of Object.entries(d.kv)) { const m = k.match(/^wrong\.(.+)$/); if (m && Array.isArray(v)) wrongBySet[m[1]] = v; }
    return {best, ids, stars, wrong, byLesson, triesBySet, wrongBySet, tries: d.log.length, avg: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null, log: d.log};
  }
  // 교사용 문항 한 줄 보기(정답을 [ ]로)
  function qText(it) {
    const t = it.t === "choice" ? String(it.text).replace(/\[\[([^\]]+)\]\]/g, (m, i) => "[" + (i.split("|").find(x => x[0] === "*") || "*").slice(1) + "]")
      : it.t === "blank" ? String(it.text).replace(/\{\{([^}]+)\}\}/g, (m, i) => "[" + i.split("|")[0] + "]")
      : it.t === "mc" ? `${it.q} → ${it.opts[it.a]}` : it.t === "ox" ? `${it.q} → ${it.a ? "O" : "X"}`
      : it.t === "order" ? `${it.ko || ""} → ${it.a}` : it.t === "fix" ? `${it.text} (${it.wrong} → ${(it.a || []).map(x => String(x).trim() || "삭제").join(" / ")})`
      : it.t === "match" ? "짝 맞추기" : it.t === "wordsearch" ? "낱말 퍼즐" : (it.q || it.text || "");
    const s = String(t).replace(/\s+/g, " ").trim();
    return s.length > 170 ? s.slice(0, 170) + "…" : s;
  }
  const mean = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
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
  function checkLesson(o) {
    if (!o || typeof o !== "object") return "JSON 객체가 아니에요";
    if (![1, 2, 3].includes(o.grade) || !(o.lesson >= 1 && o.lesson <= 12)) return "grade·lesson 이 없어요";
    if (!Array.isArray(o.sets) || !o.sets.length) return "sets 가 비어 있어요";
    if (o.sets.some(s => !String(s.id || "").startsWith(`G${o.grade}-L${o.lesson}-`))) return "세트 id가 학년·단원과 맞지 않아요";
    return "";
  }
  window.LL_TEACHER = async function (host) {
    if (!state.admin) { location.hash = "#/"; return; }
    host.innerHTML = `<div class="ll-t"><p style="padding:30px 0">학생 기록을 불러오는 중…</p></div>`;
    let rows, roster, lessons;
    try {
      [rows, roster, lessons] = await Promise.all([
        allRows(() => client().from("ll_progress").select("email,data,updated_at").order("email")),
        allRows(() => client().from("roster").select("email,name").order("email")).catch(() => []),
        allRows(() => client().from("ll_lessons").select("grade,lesson,updated_at").order("grade").order("lesson")).catch(() => [])
      ]);
    } catch (e) {
      host.innerHTML = `<div class="ll-t"><div class="card"><h2>학생 기록을 불러오지 못했어요</h2><p class="note">${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">다시 시도</button></div></div>`;
      return;
    }
    if (location.hash !== "#/teacher") return;
    const names = new Map(roster.map(r => [String(r.email).toLowerCase(), r.name]));
    const S = rows.map(r => ({email: String(r.email).toLowerCase(), name: names.get(String(r.email).toLowerCase()) || "", at: r.updated_at, s: summary(r.data)}));
    const cols = ["이메일", "이름", "푼 세트", "평균 점수", "별", "남은 오답", "풀이 횟수", "최근 학습일"];
    const vals = S.map(x => [x.email, x.name, x.s.ids.length, x.s.avg ?? "—", x.s.stars, x.s.wrong, x.s.tries, fmt(x.at)]);
    const lessonRows = [];
    for (const g of [1, 2]) for (let n = 1; n <= 8; n++) {
      const k = `${g}-${n}`, tried = S.filter(x => x.s.byLesson[k]).length;
      const up = lessons.find(l => l.grade === g && l.lesson === n);
      const pre = `G${g}-L${n}-`, sc = [], tries = S.reduce((t, x) => t + Object.entries(x.s.triesBySet).filter(([id]) => id.startsWith(pre)).reduce((a, [, c]) => a + c, 0), 0);
      for (const x of S) for (const id of x.s.ids) if (id.startsWith(pre)) sc.push(x.s.best[id].s);
      lessonRows.push({g, n, cells: [`중${g} L${n}`, up ? fmt(up.updated_at) : "없음", tried, tried ? (S.reduce((t, x) => t + (x.s.byLesson[k] || 0), 0) / tried).toFixed(1) : "—", mean(sc) ?? "—", tries], ready: !!up});
    }
    host.innerHTML = `<div class="ll-t">
      <div class="card"><div class="between"><h2>학생 학습 현황 · ${S.length}명</h2><span><input type="search" id="ll-q" placeholder="이메일·이름 찾기" aria-label="학생 찾기"> <button class="btn ghost" id="ll-csv">CSV 내려받기</button></span></div>
      <p class="note">평균 점수는 학생이 푼 세트마다 최고 점수의 평균이에요(100점 만점). 별은 세트마다 1~3개.</p>
      ${table(cols, vals.map((v, i) => [`<button class="link" data-st="${i}">${esc(v[0])}</button>`, ...v.slice(1).map(esc)]), ["", "", "num", "num", "num", "num", "num", ""])}
      ${S.length ? "" : `<p class="note">아직 학생 기록이 없어요.</p>`}</div>
      <div id="ll-detail"></div>
      <div class="card"><h2>단원별 현황</h2><p class="note">평균 점수는 그 단원 세트들의 학생별 최고 점수 평균이에요. ‘세트별 통계’를 누르면 세트마다 푼 학생·평균 점수·많이 틀린 문항을 볼 수 있어요.</p>
        ${table(["단원", "데이터 올린 날", "푼 학생", "학생 1명당 푼 세트", "평균 점수", "풀이 횟수", ""], lessonRows.map(r => [...r.cells.map(esc), r.ready ? `<button class="link" data-ls="${r.g}-${r.n}">세트별 통계</button>` : ""]), ["", "", "num", "num", "num", "num", ""])}</div>
      <div id="ll-sets"></div>
      <div class="card"><h2>단원 데이터 올리기</h2><p class="note">작업 폴더의 <b>data/G1/L1.json</b> 같은 파일을 여러 개 한꺼번에 고르세요. 같은 학년·단원은 새 파일로 바뀌어요. 학생 기록은 그대로예요.</p>
        <input type="file" id="ll-up" accept=".json,application/json" multiple> <span id="ll-upmsg" class="note"></span></div>
      <div class="card"><h2>설정</h2><label><input type="checkbox" id="ll-ext"${external() ? " checked" : ""}> 학교 밖 구글 계정도 이용 허용 (기본은 꺼짐)</label></div></div>`;
    $("#ll-q").oninput = e => { const q = e.target.value.trim().toLowerCase(); host.querySelectorAll("[data-st]").forEach(b => { const x = S[+b.dataset.st]; b.closest("tr").hidden = !!q && !(x.email + " " + x.name).toLowerCase().includes(q); }); };
    host.querySelectorAll("[data-st]").forEach(b => b.onclick = () => {
      const x = S[+b.dataset.st], d = $("#ll-detail");
      const br = x.s.ids.sort().map(id => { const v = x.s.best[id]; return [esc(setLabel(id)), esc(v.s), esc(`${v.ok ?? "—"}/${v.n ?? "—"}`), esc("★".repeat(v.stars || 0)), esc(fmt(v.at))]; });
      const lr = x.s.log.slice(-30).reverse().map(l => [esc(fmt(l.t)), esc(setLabel(l.set)), esc(l.mode === "retry" ? "오답 다시" : l.mode === "deck" ? "단어 퀴즈" : "풀이"), esc(l.s ?? "—")]);
      d.innerHTML = `<div class="card"><h2 tabindex="-1">${esc(x.name || x.email)}</h2>
        <h3>세트별 최고 점수 (${br.length}개)</h3>${br.length ? table(["세트", "점수", "맞힌 수", "별", "날짜"], br, ["", "num", "num", "", ""]) : `<p class="note">아직 푼 세트가 없어요.</p>`}
        <h3>최근 풀이 30회</h3>${lr.length ? table(["날짜", "세트", "종류", "점수"], lr, ["", "", "", "num"]) : `<p class="note">기록이 없어요.</p>`}</div>`;
      $("h2", d).focus(); d.scrollIntoView({behavior: "smooth"});
    });
    // 단원 → 세트별 통계 → 세트 하나 자세히(학생별 점수, 많이 틀린 문항)
    host.querySelectorAll("[data-ls]").forEach(b => b.onclick = async () => {
      const [g, n] = b.dataset.ls.split("-").map(Number), box = $("#ll-sets");
      box.innerHTML = `<div class="card"><p class="note">중${g} L${n} 세트를 불러오는 중…</p></div>`;
      let lesson;
      try { lesson = await window.LL_LOAD(g, n); } catch (e) { box.innerHTML = `<div class="card"><p class="note">단원 데이터를 불러오지 못했어요. ${esc(e.message || e)}</p></div>`; return; }
      const sets = lesson.sets || [];
      const info = sets.map(set => {
        const items = []; (set.blocks || []).forEach((bl, bi) => (bl.items || []).forEach((it, ii) => items.push({key: `${bi}.${ii}`, it})));
        const done = S.filter(x => x.s.best[set.id]), sc = done.map(x => x.s.best[set.id].s);
        const tries = S.reduce((t, x) => t + (x.s.triesBySet[set.id] || 0), 0);
        const wrongStudents = S.filter(x => (x.s.wrongBySet[set.id] || []).length).length;
        return {set, items, done, avg: mean(sc), high: sc.filter(v => v >= 90).length, tries, wrongStudents};
      });
      const label = set => `${CATK[set.cat] || set.cat}${set.level ? " · " + (LVK[set.level] || set.level) : ""}`;
      const rowsH = info.map((x, i) => [`<button class="link" data-set="${i}">${esc(x.set.title || x.set.id)}</button>`, esc(label(x.set)), esc(x.items.length), esc(x.done.length), esc(x.avg ?? "—"), esc(x.done.length ? `${x.high}명` : "—"), esc(x.tries), esc(x.wrongStudents ? `${x.wrongStudents}명` : "—")]);
      box.innerHTML = `<div class="card"><div class="between"><h2 tabindex="-1">중${g} L${n} ${esc(lesson.title || "")} · 세트별 통계</h2><button class="btn ghost" id="ll-setcsv">CSV 내려받기</button></div>
        <p class="note">세트 이름을 누르면 학생별 점수와 많이 틀린 문항을 볼 수 있어요. ‘오답 남은 학생’은 오답 다시 풀기를 아직 끝내지 않은 학생 수예요.</p>
        ${table(["세트", "영역·수준", "문항 수", "푼 학생", "평균 점수", "90점 이상", "풀이 횟수", "오답 남은 학생"], rowsH, ["", "", "num", "num", "num", "num", "num", "num"])}
        <div id="ll-set1"></div></div>`;
      $("h2", box).focus(); box.scrollIntoView({behavior: "smooth"});
      $("#ll-setcsv").onclick = () => {
        const head = ["세트", "영역·수준", "문항 수", "푼 학생", "평균 점수", "90점 이상", "풀이 횟수", "오답 남은 학생"];
        const data = info.map(x => [x.set.title || x.set.id, label(x.set), x.items.length, x.done.length, x.avg ?? "", x.high, x.tries, x.wrongStudents]);
        const cell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
        const blob = new Blob(["﻿" + [head, ...data].map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"});
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `lessonlab_중${g}_L${n}_세트별_${fmt(Date.now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
      box.querySelectorAll("[data-set]").forEach(sb => sb.onclick = () => {
        const x = info[+sb.dataset.set], one = $("#ll-set1");
        const studs = x.done.map(st => ({st, v: st.s.best[x.set.id]})).sort((a, b) => a.v.s - b.v.s);
        const sr = studs.map(({st, v}) => [esc(st.name || st.email), esc(v.s), esc(`${v.ok ?? "—"}/${v.n ?? "—"}`), esc("★".repeat(v.stars || 0)), esc(st.s.triesBySet[x.set.id] || 0), esc((st.s.wrongBySet[x.set.id] || []).length), esc(fmt(v.at))]);
        const cnt = new Map();
        for (const st of S) for (const k of st.s.wrongBySet[x.set.id] || []) cnt.set(k, (cnt.get(k) || 0) + 1);
        const byKey = new Map(x.items.map(o => [o.key, o.it]));
        const hard = [...cnt].filter(([k]) => byKey.has(k)).sort((a, b) => b[1] - a[1]).slice(0, 10)
          .map(([k, c]) => { const [bi, ii] = k.split(".").map(Number); return [esc(`${ii + 1}번 (${bi + 1}묶음)`), esc(qText(byKey.get(k))), esc(`${c}명`)]; });
        one.innerHTML = `<h3 tabindex="-1" style="margin-top:18px">${esc(x.set.title || x.set.id)} · ${esc(label(x.set))}</h3>
          <p class="note">푼 학생 ${x.done.length}명 · 평균 ${x.avg ?? "—"}점 · 문항 ${x.items.length}개</p>
          <h3>많이 틀린 문항</h3>${hard.length ? table(["문항", "문제 (정답은 [ ])", "틀린 채 남은 학생"], hard, ["", "", "num"]) : `<p class="note">아직 틀린 채 남은 문항이 없어요.</p>`}
          <h3>학생별 점수 (낮은 순)</h3>${sr.length ? table(["학생", "최고 점수", "맞힌 수", "별", "풀이 횟수", "남은 오답", "날짜"], sr, ["", "num", "num", "", "num", "num", ""]) : `<p class="note">아직 이 세트를 푼 학생이 없어요.</p>`}`;
        $("h3", one).focus(); one.scrollIntoView({behavior: "smooth"});
      });
    });
    $("#ll-csv").onclick = () => {
      const cell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
      const blob = new Blob(["﻿" + [cols, ...vals].map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"});
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `lessonlab_${fmt(Date.now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $("#ll-up").onchange = async e => {
      const msg = $("#ll-upmsg"), done = [], bad = [];
      for (const f of e.target.files) {
        try {
          const o = JSON.parse(await f.text()), why = checkLesson(o);
          if (why) { bad.push(`${f.name}: ${why}`); continue; }
          const r = await client().from("ll_lessons").upsert({grade: o.grade, lesson: o.lesson, data: o}, {onConflict: "grade,lesson"});
          if (r.error) throw r.error;
          done.push(`중${o.grade} L${o.lesson}`);
        } catch (err) { bad.push(`${f.name}: ${err.message || err}`); }
      }
      msg.textContent = `${done.length ? "올림: " + done.join(", ") : ""}${bad.length ? " · 못 올림: " + bad.join(" / ") : ""}`;
      e.target.value = "";
      if (done.length) toast(`${done.length}개 단원을 올렸어요.`);
    };
    $("#ll-ext").onchange = async e => {
      const on = e.target.checked;
      const r = await client().from("ll_settings").upsert({key: "allow_external", value: on});
      if (r.error) { e.target.checked = !on; return toast("설정을 저장하지 못했어요."); }
      state.settings.allow_external = on; toast(on ? "학교 밖 계정도 이용할 수 있어요." : "학교 계정만 이용할 수 있어요.");
    };
  };

  /* 시작: 스크립트가 모두 실행된 뒤 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
