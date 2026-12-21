/* MY Lesson Escape — 로그인 · 단원 데이터 · 기록 저장 · 교사 화면 (Claude)
 * - 구글 로그인(학교 계정 @smy.ms.kr) → Supabase. 다른 MYeVerse 앱과 같은 프로젝트·같은 교사(is_admin)·같은 명단(roster).
 * - 본문·대화·이해 문제는 esc_banks, 어휘·듣기·문법·독해 방 문제는 MY Lesson Lab 의 ll_lessons 에서 읽어요 → window.ESC_LOAD(g, n)
 * - 이용 범위 설정은 MY Lesson Lab 과 같아요(ll_settings.allow_external, SQL 함수 ll_can).
 * - 학생 1명 = esc_progress 1행. data = {kv:{"best.<g>-<n>-<d>":{stars,sec,miss,hints,at}}, log:[{t,kind,g,n,d,…}]}
 * - app.js 는 window.ESC_STORE 로 기록을 읽고 써요. 이 기기에도 두었다가 서버에 다시 저장해요.
 * - 교사 화면: #/teacher (학생 현황 · 단원별 현황 · 문제 보기 · 본문/문제 올리기 · 학교 밖 계정 설정)
 */
(function () {
  "use strict";
  const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
  const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
  const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF";
  const LOG_MAX = 1200;

  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const lget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const lset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const fmt = t => { const d = new Date(t); return isNaN(d) ? "—" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const mmss = s => (s >= 0 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : "—");

  const state = {email: "", name: "", admin: false, settings: {allow_external: false}};
  const blank = () => ({kv: {}, log: []});
  const norm = v => ({kv: v && typeof v.kv === "object" && v.kv ? v.kv : {}, log: Array.isArray(v && v.log) ? v.log : []});
  const external = () => [true, "true"].includes(state.settings.allow_external);
  const localKey = () => "esc.p." + state.email;
  let P = blank(), at = "", synced = "", saveT, inFlight, saveFail = false, sb, ready;
  window.ESC_READY = new Promise(r => { ready = r; });
  const client = () => sb || (sb = window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}}));

  /* app.js 가 쓰는 기록 창구 */
  window.ESC_STORE = {
    get(k, d) { const v = P.kv[k]; return v === undefined || v === null ? d : JSON.parse(JSON.stringify(v)); },
    set(k, v) { P.kv[k] = v; save(); },
    log(e) { P.log.push(Object.assign({t: Date.now()}, e)); if (P.log.length > LOG_MAX) P.log = P.log.slice(-LOG_MAX); save(); }
  };

  /* 단원 데이터: 서버에서 한 번 받아 이 탭에서 다시 써요 */
  const cache = {};
  window.ESC_LOAD = function (g, n) {
    const key = `${g}-${n}`;
    if (!cache[key]) cache[key] = (async () => {
      const [b, l] = await Promise.all([
        client().from("esc_banks").select("data").eq("grade", g).eq("lesson", n).maybeSingle(),
        client().from("ll_lessons").select("data").eq("grade", g).eq("lesson", n).maybeSingle()
      ]);
      if (b.error) throw b.error;
      if (l.error) throw l.error;
      const data = (b.data && b.data.data) || {};
      if (!data.src && !l.data) throw new Error("아직 준비 중인 단원이에요.");
      return {src: data.src || null, bank: data.bank || null, ll: (l.data && l.data.data) || null};
    })().catch(e => { delete cache[key]; throw e; });
    return cache[key];
  };

  /* ---------- 화면 조각 ---------- */
  const css = `
.esc-login{max-width:560px;margin:40px auto;padding:28px;border-radius:24px;background:#fff;box-shadow:0 14px 40px rgba(16,24,64,.16);text-align:center;color:#1c2140}
.esc-login h2{margin:.2em 0;font-size:28px}.esc-login p{color:#4f5677}.esc-login .err{color:#c62828;font-weight:700}
.esc-login #gsi{display:flex;justify-content:center;min-height:44px;margin:18px 0 8px}
.esc-login .btn{background:#1d2a6b;color:#fff;border:0;border-radius:12px;padding:10px 16px;font:inherit;cursor:pointer;min-height:44px}
.esc-who{margin-left:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.esc-who a,.esc-who button{color:inherit;background:rgba(255,255,255,.14);border:0;border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none;cursor:pointer;min-height:36px;font-family:inherit}
.esc-who a:hover,.esc-who button:hover{background:rgba(255,255,255,.26)}
.esc-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#141a3d;color:#fff;padding:10px 16px;border-radius:12px;z-index:90;max-width:92vw;font-size:15px}
.esc-t{max-width:1150px;margin:18px auto;padding:0 16px;color:#1c2140}.esc-t h2{margin:0 0 6px}.esc-t h3{margin:16px 0 6px}
.esc-t .between{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.esc-t .card{background:#fff;border-radius:18px;padding:16px 18px;margin:14px 0;box-shadow:0 6px 20px rgba(16,24,64,.1)}
.esc-t table{border-collapse:collapse;width:100%;font-size:14px}.esc-t th,.esc-t td{border-bottom:1px solid #e3e6f3;padding:7px 8px;text-align:left;vertical-align:top}
.esc-t th{background:#f3f5fc;position:sticky;top:0;white-space:nowrap}.esc-t td:first-child{white-space:nowrap}.esc-t .num{text-align:right;font-variant-numeric:tabular-nums}
.esc-t .scroll{overflow:auto;max-height:70vh;border:1px solid #e3e6f3;border-radius:14px}
.esc-t button.link{background:none;border:0;color:#2340b5;font-weight:700;cursor:pointer;padding:0;text-align:left;font:inherit}
.esc-t .btn{background:#1d2a6b;color:#fff;border:0;border-radius:12px;padding:9px 14px;font:inherit;cursor:pointer;min-height:40px}
.esc-t .btn.ghost{background:#e9edfb;color:#1d2a6b}
.esc-t label{display:flex;gap:8px;align-items:center}.esc-t .note{color:#5d6485;font-size:14px}
.esc-t input[type=search],.esc-t select{min-height:40px;border:1px solid #cfd6f2;border-radius:10px;padding:0 10px;font:inherit;background:#fff}
.esc-t input[type=search]{width:min(320px,100%)}
.esc-t .ok{color:#0b7a5c;font-weight:700}.esc-t .tag{display:inline-block;border-radius:99px;padding:1px 8px;background:#eef1fb;font-size:12px;white-space:nowrap}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function toast(msg) {
    let t = $(".esc-toast"); if (!t) { t = document.createElement("div"); t.className = "esc-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3600);
  }
  function who() {
    const nav = $("[data-esc-who]") || $(".site-nav") || $(".top-inner") || $("header"); if (!nav) return;
    let w = $(".esc-who"); if (!w) { w = document.createElement("div"); w.className = "esc-who"; nav.appendChild(w); }
    if (!state.email) { w.innerHTML = ""; return; }
    w.innerHTML = `${state.admin ? `<a href="#/teacher">교사</a>` : ""}<button type="button" id="esc-out">로그아웃</button>`;
    $("#esc-out").onclick = async function () {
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
    $("#app").innerHTML = `<section class="esc-login">
      <h2>🗝️ MY Lesson Escape</h2><p>교과서 단원으로 여섯 개의 방을 열고 탈출해요.<br>본문 · 대화 · 어휘 · 듣기 · 문법 · 독해</p>
      ${message ? `<p class="err">${esc(message)}</p>` : ""}
      <div id="gsi" aria-label="구글 로그인"></div><p class="note">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p></section>`;
    $("#app").removeAttribute("aria-busy");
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
        const r = await client().from("esc_progress").upsert({email: state.email, data: snapshot, updated_at: sent}, {onConflict: "user_id"});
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
  /* 단원 등수: 기록을 먼저 저장한 뒤 서버 함수 esc_rank 로 받아요 (학생은 상위 10명 닉네임, 관리자는 전체와 실명) */
  window.ESC_RANK = async function (g, n) {
    await push();
    const r = await client().rpc("esc_rank", {p_g: g, p_n: n});
    if (r.error) throw r.error;
    return r.data;
  };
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
      state.name = (session.user.user_metadata && (session.user.user_metadata.full_name || session.user.user_metadata.name)) || "";
      const [admin, settings] = await Promise.all([client().rpc("is_admin"), client().from("ll_settings").select("key,value")]);
      state.admin = admin.data === true && !admin.error;
      if (settings.error) throw settings.error;
      state.settings = {allow_external: false};
      for (const s of settings.data || []) state.settings[s.key] = s.value;
      if (!/@smy\.ms\.kr$/.test(state.email) && !state.admin && !external()) {
        await client().auth.signOut();
        return showLogin("학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금: " + state.email);
      }
      const remote = await client().from("esc_progress").select("data,updated_at").eq("email", state.email).maybeSingle();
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
      if (state.admin) window.ESC_TEACHER = teacher;
      who();
      ready({email: state.email, name: state.name, isTeacher: state.admin});
    } catch (e) {
      console.warn(e);
      $("#app").innerHTML = `<section class="esc-login"><h2>학습 화면을 불러오지 못했어요.</h2><p>잠시 후 다시 시도해 주세요.</p><p class="note">${esc(e.message || e)}</p><button class="btn" id="esc-retry">다시 시도</button></section>`;
      $("#esc-retry").onclick = boot;
    }
  }

  /* ---------- 교사 화면 (#/teacher) ---------- */
  const DIFF = {1: "쉬움", 2: "보통", 3: "어려움"};
  const ROOMS = {reading: "본문", context: "대화", words: "어휘", listen: "듣기", grammar: "문법", lab: "독해"};
  const TYPES = {topic: "주제", title: "제목", main_idea: "요지", purpose: "목적", theme: "교훈", detail: "세부 내용", true: "일치", not_true: "불일치", reference: "지시어", vocab_context: "문맥 어휘", inference: "추론", cause_effect: "원인·결과", sequence: "순서", feeling: "심정", summary_blank: "요약 빈칸", situation: "상황", relationship: "관계", next_line: "이어질 말", referent: "지칭", meaning: "말의 뜻", feeling_change: "심경 변화", cause: "원인·결과", next: "이어질 일", character: "인물"};
  function summary(data) {
    const d = norm(data), best = {};
    for (const [k, v] of Object.entries(d.kv)) {
      const m = k.match(/^best\.(\d)-(\d+)-(\d)$/);
      if (m && v && typeof v.stars === "number") best[`${m[1]}-${m[2]}-${m[3]}`] = v;
    }
    const keys = Object.keys(best);
    const escapes = d.log.filter(l => l && l.kind === "escape"), rooms = d.log.filter(l => l && l.kind === "room");
    return {best, keys, stars: keys.reduce((t, k) => t + (best[k].stars || 0), 0), escapes, rooms, log: d.log};
  }
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  const pct = (ok, n) => n ? Math.round(100 * ok / n) + "%" : "—";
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
  function checkBank(o) {
    if (!o || typeof o !== "object") return "JSON 객체가 아니에요";
    if (![1, 2].includes(o.grade) || !(o.lesson >= 1 && o.lesson <= 8)) return "grade·lesson 이 없어요";
    if (!o.src || !Array.isArray(o.src.reading) || !Array.isArray(o.src.context)) return "src(본문·대화)가 없어요";
    if (o.bank && (!Array.isArray(o.bank.reading) || !Array.isArray(o.bank.context))) return "bank 형식이 맞지 않아요";
    return "";
  }

  async function teacher(host) {
    if (!state.admin) { location.hash = "#/"; return; }
    host.innerHTML = `<div class="esc-t"><p style="padding:30px 0">학생 기록을 불러오는 중…</p></div>`;
    let rows, roster, banks;
    try {
      [rows, roster, banks] = await Promise.all([
        allRows(() => client().from("esc_progress").select("email,data,updated_at").order("email")),
        allRows(() => client().from("roster").select("email,name").order("email")).catch(() => []),
        allRows(() => client().from("esc_banks").select("grade,lesson,updated_at").order("grade").order("lesson")).catch(() => [])
      ]);
    } catch (e) {
      host.innerHTML = `<div class="esc-t"><div class="card"><h2>학생 기록을 불러오지 못했어요</h2><p class="note">${esc(e.message || e)}</p><button class="btn" onclick="location.reload()">다시 시도</button></div></div>`;
      return;
    }
    if (location.hash !== "#/teacher") return;
    const names = new Map(roster.map(r => [String(r.email).toLowerCase(), r.name]));
    const S = rows.map(r => ({email: String(r.email).toLowerCase(), name: names.get(String(r.email).toLowerCase()) || "", at: r.updated_at, s: summary(r.data)}));
    const cols = ["이메일", "이름", "탈출한 단원·난이도", "별", "탈출 횟수", "연 방", "방 정답률", "최근 학습일"];
    const vals = S.map(x => {
      const ok = x.s.rooms.reduce((t, l) => t + (l.ok || 0), 0), n = x.s.rooms.reduce((t, l) => t + (l.n || 0), 0);
      return [x.email, x.name, x.s.keys.length, x.s.stars, x.s.escapes.length, x.s.rooms.length, pct(ok, n), fmt(x.at)];
    });
    const lessonRows = [];
    for (const g of [1, 2]) for (let n = 1; n <= 8; n++) {
      const up = banks.find(b => b.grade === g && b.lesson === n);
      const cells = [`중${g} L${n}`, up ? fmt(up.updated_at) : "없음"];
      for (const d of [1, 2, 3]) {
        const k = `${g}-${n}-${d}`, got = S.filter(x => x.s.best[k]);
        const sec = mean(got.map(x => x.s.best[k].sec).filter(v => v >= 0));
        cells.push(got.length ? `${got.length}명 · ${mmss(sec)}` : "—");
      }
      const rl = S.flatMap(x => x.s.rooms.filter(l => l.g === g && l.n === n));
      cells.push(Object.keys(ROOMS).map(r => { const a = rl.filter(l => l.room === r); return `${ROOMS[r]} ${pct(a.reduce((t, l) => t + (l.ok || 0), 0), a.reduce((t, l) => t + (l.n || 0), 0))}`; }).join(" · "));
      lessonRows.push({g, n, cells, ready: !!up});
    }
    host.innerHTML = `<div class="esc-t">
      <div class="card"><div class="between"><h2>학생 탈출 현황 · ${S.length}명</h2><span><input type="search" id="esc-q" placeholder="이메일·이름 찾기" aria-label="학생 찾기"> <button class="btn ghost" id="esc-csv">CSV 내려받기</button></span></div>
      <p class="note">‘탈출한 단원·난이도’는 단원과 난이도 조합마다 한 번씩 세요(16단원 × 3단계 = 48). 별은 조합마다 가장 좋은 기록의 1~3개. 방 정답률은 방에서 푼 문제 중 맞힌 비율이에요.</p>
      ${table(cols, vals.map((v, i) => [`<button class="link" data-st="${i}">${esc(v[0])}</button>`, ...v.slice(1).map(esc)]), ["", "", "num", "num", "num", "num", "num", ""])}
      ${S.length ? "" : `<p class="note">아직 학생 기록이 없어요.</p>`}</div>
      <div id="esc-detail"></div>
      <div class="card"><h2>단원별 현황</h2><p class="note">난이도 칸 = 탈출한 학생 수 · 평균 최고 기록 시간. 방별 정답률은 모든 난이도를 합친 값이에요. ‘문제 보기’로 본문·대화 이해 문제와 정답을 확인할 수 있어요.</p>
        ${table(["단원", "본문·문제 올린 날", "쉬움", "보통", "어려움", "방별 정답률", ""], lessonRows.map(r => [...r.cells.map(esc), (r.ready ? `<button class="link" data-qv="${r.g}-${r.n}">문제 보기</button> · ` : "") + `<button class="link" data-rk="${r.g}-${r.n}">등수</button>`]), ["", "", "", "", "", "", ""])}</div>
      <div id="esc-qbox"></div>
      <div class="card"><h2>본문·이해 문제 올리기</h2><p class="note">작업 폴더 <b>교과서 방탈출/work/upload</b>의 <b>G1_L1.json</b> 같은 파일을 여러 개 한꺼번에 고르세요. 같은 학년·단원은 새 파일로 바뀌어요. 학생 기록은 그대로예요. 어휘·듣기·문법·독해 방 문제는 MY Lesson Lab 데이터를 그대로 써요.</p>
        <input type="file" id="esc-up" accept=".json,application/json" multiple> <span id="esc-upmsg" class="note"></span></div>
      <div class="card"><h2>설정</h2><label><input type="checkbox" id="esc-ext"${external() ? " checked" : ""}> 학교 밖 구글 계정도 이용 허용 (기본은 꺼짐 · MY Lesson Lab 과 같은 설정이에요)</label></div></div>`;
    $("#esc-q").oninput = e => { const q = e.target.value.trim().toLowerCase(); host.querySelectorAll("[data-st]").forEach(b => { const x = S[+b.dataset.st]; b.closest("tr").hidden = !!q && !(x.email + " " + x.name).toLowerCase().includes(q); }); };
    host.querySelectorAll("[data-st]").forEach(b => b.onclick = () => {
      const x = S[+b.dataset.st], d = $("#esc-detail");
      const br = x.s.keys.sort((a, b2) => a.localeCompare(b2, undefined, {numeric: true})).map(k => { const v = x.s.best[k], [g, n, df] = k.split("-"); return [esc(`중${g} L${n}`), esc(DIFF[df]), esc(v.score ?? "—"), esc(v.acc != null ? v.acc + "%" : "—"), esc(v.fast ?? "—"), esc(v.ko ?? "—"), esc("★".repeat(v.stars || 0)), esc(mmss(v.sec)), esc(v.miss ?? "—"), esc(v.hints ?? "—"), esc(fmt(v.at))]; });
      const lr = x.s.log.slice(-40).reverse().map(l => [esc(fmt(l.t)), esc(`중${l.g} L${l.n}`), esc(DIFF[l.d] || "—"), esc(l.kind === "escape" ? "🏁 탈출" : `${ROOMS[l.room] || l.room} 방`), esc(l.kind === "escape" ? "★".repeat(l.stars || 0) + ` · ${mmss(l.sec)}` + (l.score != null ? ` · ${l.score}점 · 정답률 ${l.acc}%` + (l.fast ? ` · 빠른 답 ${l.fast}번` : "") : "") : `${l.ok ?? "—"}/${l.n ?? "—"}`)]);
      d.innerHTML = `<div class="card"><h2 tabindex="-1">${esc(x.name || x.email)}</h2>
        <h3>단원·난이도별 최고 기록 (${br.length}개)</h3>${br.length ? table(["단원", "난이도", "점수", "정답률", "빠른 답", "우리말 보기", "별", "시간", "실수", "힌트", "날짜"], br, ["", "", "num", "num", "num", "num", "", "num", "num", "num", ""]) : `<p class="note">아직 탈출한 단원이 없어요.</p>`}
        <h3>최근 기록 40개</h3>${lr.length ? table(["날짜", "단원", "난이도", "내용", "결과"], lr, ["", "", "", "", ""]) : `<p class="note">기록이 없어요.</p>`}</div>`;
      $("h2", d).focus(); d.scrollIntoView({behavior: "smooth"});
    });
    host.querySelectorAll("[data-rk]").forEach(b => b.onclick = async () => {
      const [g, n] = b.dataset.rk.split("-").map(Number), box = $("#esc-qbox");
      box.innerHTML = `<div class="card"><p class="note">중${g} L${n} 등수를 불러오는 중…</p></div>`;
      let d;
      try { d = await window.ESC_RANK(g, n); } catch (e) { box.innerHTML = `<div class="card"><p class="note">불러오지 못했어요. ${esc(e.message || e)}</p></div>`; return; }
      const rows = (d && d.top || []).map(t => [esc(t.rank), esc(t.class_no ? t.class_no + "반" : "—"), esc(t.name || t.email || "—"), esc(DIFF[t.d] || "—"), esc(t.score), esc(t.acc != null ? t.acc + "%" : "—"), esc(t.fast ?? "—"), esc(mmss(t.sec))]);
      box.innerHTML = `<div class="card"><h2 tabindex="-1">중${g} L${n} 등수 · ${esc(d && d.n || 0)}명</h2>
        <p class="note">학생마다 세 난이도 중 가장 높은 점수. 빠른 답이 많으면 찍었을 수 있어요. 학생 화면에는 상위 10명만 닉네임으로 보여요.</p>
        ${rows.length ? table(["등수", "반", "닉네임 · 이름 · 학번", "난이도", "점수", "정답률", "빠른 답", "시간"], rows, ["num", "", "", "", "num", "num", "num", "num"]) : `<p class="note">아직 점수 기록이 없어요.</p>`}</div>`;
      $("h2", box).focus(); box.scrollIntoView({behavior: "smooth"});
    });
    host.querySelectorAll("[data-qv]").forEach(b => b.onclick = async () => {
      const [g, n] = b.dataset.qv.split("-").map(Number), box = $("#esc-qbox");
      box.innerHTML = `<div class="card"><p class="note">중${g} L${n} 문제를 불러오는 중…</p></div>`;
      let d;
      try { d = await window.ESC_LOAD(g, n); } catch (e) { box.innerHTML = `<div class="card"><p class="note">불러오지 못했어요. ${esc(e.message || e)}</p></div>`; return; }
      if (!d.bank) { box.innerHTML = `<div class="card"><p class="note">이 단원은 이해 문제가 아직 없어요.</p></div>`; return; }
      const nums = "①②③④";
      const part = (qs, label) => `<h3>${label} (${qs.length}문항)</h3>` + table(["번호", "난이도", "유형", "문제", "정답"], qs.map(q => [esc(q.id), esc(DIFF[q.level]), `<span class="tag">${esc(TYPES[q.type] || q.type)}</span>`,
        esc(q.q) + (q.quote ? `<br><span class="note">${esc(q.quote.replace(/\*\*/g, ""))}</span>` : "") + `<br><span class="note">${q.opts.map((o, i) => `${nums[i]} ${esc(o)}`).join("  ")}</span>`,
        `<span class="ok">${nums[q.a]}</span>`]), ["", "", "", "", ""]);
      box.innerHTML = `<div class="card"><h2 tabindex="-1">중${g} L${n} · ${esc(d.src && d.src.readingTitle || "")}</h2>
        <p class="note">탈출 이야기: ${esc(d.bank.story && d.bank.story.ko || "")} · 최종 암호: ${["1", "2", "3"].map(k => esc(`${DIFF[k]} ${d.bank.codes && d.bank.codes[k] ? d.bank.codes[k].w : "—"}`)).join(" / ")}</p>
        ${part(d.bank.reading || [], "본문 방")}${part(d.bank.context || [], "대화 방")}</div>`;
      $("h2", box).focus(); box.scrollIntoView({behavior: "smooth"});
    });
    $("#esc-csv").onclick = () => {
      const cell = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
      const blob = new Blob(["﻿" + [cols, ...vals].map(r => r.map(cell).join(",")).join("\n")], {type: "text/csv"});
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `escape_${fmt(Date.now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $("#esc-up").onchange = async e => {
      const msg = $("#esc-upmsg"), done = [], bad = [];
      for (const f of e.target.files) {
        try {
          const o = JSON.parse(await f.text()), why = checkBank(o);
          if (why) { bad.push(`${f.name}: ${why}`); continue; }
          const r = await client().from("esc_banks").upsert({grade: o.grade, lesson: o.lesson, data: {src: o.src, bank: o.bank || null}}, {onConflict: "grade,lesson"});
          if (r.error) throw r.error;
          delete cache[`${o.grade}-${o.lesson}`];
          done.push(`중${o.grade} L${o.lesson}`);
        } catch (err) { bad.push(`${f.name}: ${err.message || err}`); }
      }
      msg.textContent = `${done.length ? "올림: " + done.join(", ") : ""}${bad.length ? " · 못 올림: " + bad.join(" / ") : ""}`;
      e.target.value = "";
      if (done.length) toast(`${done.length}개 단원을 올렸어요.`);
    };
    $("#esc-ext").onchange = async e => {
      const on = e.target.checked;
      const r = await client().from("ll_settings").upsert({key: "allow_external", value: on});
      if (r.error) { e.target.checked = !on; return toast("설정을 저장하지 못했어요."); }
      state.settings.allow_external = on; toast(on ? "학교 밖 계정도 이용할 수 있어요." : "학교 계정만 이용할 수 있어요.");
    };
  }

  /* 시작: 스크립트가 모두 실행된 뒤 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
