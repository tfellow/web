/* MY Today · 로그인 · 오늘의 퀴즈 기록 · 학교 일정 · 교사 화면 (Supabase)
 * 읽기(명언·역사 등)는 로그인 없이 누구나. 퀴즈 기록·보상·학교 일정은 학교 계정 로그인 후.
 * 로그인 방식은 다른 MYeVerse 앱과 같아요 (같은 Supabase 프로젝트, 같은 Google client ID).
 *   td_quiz     : 학생 1명 × 날짜 1행 (한국 시간 오늘만 저장) → Teacher Hub 으쓱 보상 · MY English Journey
 *   td_events   : 교사가 넣는 학교 일정
 *   td_settings : allow_external (학교 밖 계정 허용, 기본 끔)
 * app.js(화면)가 window.TD.onDay 로 날짜가 바뀔 때마다 불러 줘요.
 */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키

const TD = window.TD = window.TD || { onDay: [] };
TD.onDay = TD.onDay || [];
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const GRADES = { all: "전체", 1: "1학년", 2: "2학년", 3: "3학년" };
const GRADE_LIST = [["all", "전체"], ["1", "1학년"], ["2", "2학년"], ["3", "3학년"]];

let sb = null;
const client = () => sb || (sb = window.TD_MOCK_CLIENT || window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));
const U = TD.user = { email: "", uid: "", admin: false, ok: false };   // ok = 기록·일정을 쓸 수 있는 계정
const S = { allow_external: false, setup: false, mine: [], events: null, cur: null };

/* ---------- 한국 날짜 ---------- */
const seoulToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const dayDiff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);

/* ---------- 로그인 ---------- */
function gsiButton(el) {
  (function draw() {
    if (!el.isConnected) return;
    if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
    google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => {
      client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(res => {
        if (res.error) return toast("로그인하지 못했어요: " + res.error.message);
        start(true);
      });
    } });
    google.accounts.id.renderButton(el, { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
  })();
}

const MISSING = /td_|schema cache|does not exist|42P01|PGRST20[25]|permission denied/i;
async function start(fresh) {
  if (!window.supabase && !window.TD_MOCK_CLIENT) { drawWho(); return route(); }
  const { data } = await client().auth.getSession();
  const s = data.session;
  if (!s) { Object.assign(U, { email: "", uid: "", admin: false, ok: false }); drawWho(); route(); return; }
  U.email = String(s.user.email || "").toLowerCase();
  U.uid = s.user.id;
  try {
    const a = await client().rpc("is_admin");
    U.admin = !!a.data;
    const st = await client().from("td_settings").select("key,value");
    if (st.error) throw st.error;
    (st.data || []).forEach(k => S[k.key] = k.value);
    const school = /@smy\.ms\.kr$/.test(U.email);
    U.ok = school || U.admin || S.allow_external === true || S.allow_external === "true";
    if (!U.ok && fresh) toast("학교 계정(@smy.ms.kr)으로 로그인하면 퀴즈 기록과 보상을 받을 수 있어요.", 3500);
    if (U.ok) await loadMine();
    S.setup = false;
  } catch (e) {
    console.warn(e);
    S.setup = MISSING.test((e.message || "") + (e.code || ""));
    U.ok = false;
  }
  S.events = null;
  drawWho();
  route();
}

async function loadMine() {
  const r = await client().from("td_quiz").select("day,n,ok").eq("user_id", U.uid).gte("day", addDays(seoulToday(), -400)).order("day", { ascending: false });
  if (r.error) throw r.error;
  S.mine = r.data || [];
}

function drawWho() {
  const who = $("#who"); if (!who) return;
  if (U.email) {
    who.innerHTML = `<button class="td-btn sm" id="tdOut" title="${esc(U.email)}">로그아웃</button>`;
    $("#tdOut").onclick = () => client().auth.signOut().then(() => { location.hash = ""; location.reload(); });
  } else {
    who.innerHTML = `<button class="td-btn sm" id="tdIn">로그인</button>`;
    $("#tdIn").onclick = () => { const q = $("#quiz"); if (q) q.scrollIntoView({ behavior: "smooth" }); };
  }
  const t = $("#teacherLink"); if (t) t.classList.toggle("hidden", !U.admin);
}

function toast(msg, ms) {
  let t = $("#tdToast");
  if (!t) { t = document.createElement("div"); t.id = "tdToast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("on");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), ms || 2400);
}

/* ---------- 날짜가 바뀔 때 (app.js가 불러 줘요) ---------- */
TD.onDay.push((day, entry, isToday) => {
  S.cur = { day, entry, isToday: day === seoulToday() };
  drawQuiz(); drawSchool();
});
function rerender() { if (S.cur) { drawQuiz(); drawSchool(); } }

/* ---------- 연속 출석 · 이번 달 스탬프 ---------- */
function streak() {
  const days = new Set(S.mine.map(r => r.day));
  let d = seoulToday(), n = 0;
  if (!days.has(d)) d = addDays(d, -1);          // 오늘 아직 안 풀었으면 어제부터 셈
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
function stampMonth() {
  const today = seoulToday(), ym = today.slice(0, 7);
  const first = new Date(ym + "-01T00:00:00Z"), dow = first.getUTCDay();
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  const map = {}; S.mine.forEach(r => map[r.day] = r);
  let cells = "";
  for (let i = 0; i < dow; i++) cells += `<span></span>`;
  for (let d = 1; d <= last; d++) {
    const k = ym + "-" + String(d).padStart(2, "0"), r = map[k];
    const cls = r ? (r.ok === r.n ? "full" : "done") : (k === today ? "today" : "");
    cells += `<span class="${cls}" title="${k}${r ? ` · ${r.ok}/${r.n}` : ""}">${r ? (r.ok === r.n ? "⭐" : "✔") : d}</span>`;
  }
  return `<div class="td-stamps"><div class="td-dow">${["S", "M", "T", "W", "T", "F", "S"].map(x => `<b>${x}</b>`).join("")}</div><div class="td-grid">${cells}</div></div>`;
}

/* ---------- 오늘의 퀴즈 ---------- */
let monthCache = {};
async function monthData(day) {
  const mm = day.slice(5, 7);
  if (!monthCache[mm]) monthCache[mm] = fetch(`data/${mm}.json?v=${TD.dataV || 1}`).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  return monthCache[mm];
}
let Q = null;  // { day, items, i, picks, done, saved }
async function drawQuiz() {
  const box = $("#quiz"); if (!box || !S.cur) return;
  const { day, entry, isToday } = S.cur;
  if (!entry || !TD.makeQuiz) { box.innerHTML = ""; box.classList.add("hidden"); return; }
  box.classList.remove("hidden");
  const mine = S.mine.find(r => r.day === day);
  const head = `<div class="td-qhead"><h2>🎯 Today's Quiz <small>오늘의 퀴즈</small></h2>${U.ok ? `<span class="td-streak" title="연속으로 푼 날">🔥 ${streak()}일 연속</span>` : ""}</div>`;
  if (S.setup && U.admin) { box.innerHTML = `<div class="card td-card">${head}<p>처음 한 번만 설정해 주세요 🛠️ Supabase <b>SQL Editor</b>에서 <code>today/supabase_today.sql</code>을 실행해 주세요.</p></div>`; return; }
  if (isToday && U.ok && mine) {
    box.innerHTML = `<div class="card td-card">${head}<p class="td-result">오늘 퀴즈 완료! <b>${mine.ok} / ${mine.n}</b> ${mine.ok === mine.n ? "⭐ 만점" : "✔"}</p><p class="muted small">내일 새 퀴즈가 열려요. 다른 날짜의 퀴즈는 연습으로 풀 수 있어요.</p>${stampMonth()}</div>`;
    return;
  }
  if (!Q || Q.day !== day) {
    const md = await monthData(day);
    if (S.cur.day !== day) return;
    let items = [];
    try { items = TD.makeQuiz(entry, md) || []; } catch (e) { console.warn(e); }
    Q = { day, items, i: 0, picks: [], done: false };
  }
  const note = isToday
    ? (U.ok ? `<p class="muted small">3문제를 풀면 기록되고, 선생님 보상(으쓱)을 받을 수 있어요. 하루 한 번만 기록돼요.</p>`
      : `<p class="muted small">학교 계정으로 로그인하면 기록되고 보상을 받을 수 있어요.</p><div class="td-gsi"></div>`)
    : `<p class="muted small">📝 연습 모드 — 오늘이 아닌 날짜는 기록되지 않아요.</p>`;
  if (!Q.items.length) { box.innerHTML = `<div class="card td-card">${head}<p class="muted">이 날짜는 퀴즈를 만들 수 없어요.</p></div>`; return; }
  if (Q.done) { box.innerHTML = `<div class="card td-card">${head}${resultHtml()}${U.ok && isToday ? stampMonth() : ""}</div>`; bindResult(); return; }
  const it = Q.items[Q.i];
  box.innerHTML = `<div class="card td-card">${head}${note}
    <div class="td-q"><div class="td-qn">Q${Q.i + 1} / ${Q.items.length}</div>
    <p class="td-qtext">${esc(it.q)}</p>${it.ko ? `<p class="ko">${esc(it.ko)}</p>` : ""}
    <div class="td-choices">${it.choices.map((c, i) => `<button class="td-choice" data-i="${i}">${String.fromCharCode(65 + i)}. ${esc(c)}</button>`).join("")}</div></div></div>`;
  const g = box.querySelector(".td-gsi"); if (g) gsiButton(g);
  box.querySelectorAll(".td-choice").forEach(b => b.onclick = () => pick(+b.dataset.i));
}
function pick(i) {
  const it = Q.items[Q.i], box = $("#quiz");
  Q.picks.push(i);
  box.querySelectorAll(".td-choice").forEach((b, k) => {
    b.disabled = true;
    if (k === it.answer) b.classList.add("right");
    else if (k === i) b.classList.add("wrong");
  });
  setTimeout(() => {
    Q.i++;
    if (Q.i >= Q.items.length) { Q.done = true; save(); }
    drawQuiz();
  }, i === it.answer ? 700 : 1500);
}
function score() { return Q.picks.filter((p, i) => p === Q.items[i].answer).length; }
function resultHtml() {
  const ok = score(), n = Q.items.length;
  return `<p class="td-result">${ok === n ? "🎉 Perfect!" : ok ? "👍 Good job!" : "💪 Try again tomorrow!"} <b>${ok} / ${n}</b></p>
    <ol class="td-review">${Q.items.map((it, i) => `<li class="${Q.picks[i] === it.answer ? "ok" : "no"}">${esc(it.q)}<br><b>${esc(it.choices[it.answer])}</b></li>`).join("")}</ol>
    ${Q.saved === "ok" ? `<p class="td-saved">✅ 기록했어요.</p>` : Q.saved === "err" ? `<p class="err">기록하지 못했어요. <button class="td-btn sm" id="tdRetry">다시 보내기</button></p>` : ""}
    ${S.cur.isToday && U.ok ? "" : `<button class="td-btn sm" id="tdAgain">다시 풀기</button>`}`;
}
function bindResult() {
  const a = $("#tdAgain"); if (a) a.onclick = () => { Q = null; drawQuiz(); };
  const r = $("#tdRetry"); if (r) r.onclick = save;
}
async function save() {
  if (!(S.cur.isToday && U.ok) || Q.day !== seoulToday()) return;
  const row = { email: U.email, day: Q.day, n: Q.items.length, ok: score(), answers: Q.picks };
  const r = await client().from("td_quiz").insert(row);
  if (r.error && !/duplicate|23505/.test(r.error.message + r.error.code)) { console.warn(r.error); Q.saved = "err"; }
  else { Q.saved = "ok"; S.mine = [{ day: row.day, n: row.n, ok: row.ok }, ...S.mine.filter(x => x.day !== row.day)]; }
  if (Q.done) drawQuiz();
}

/* ---------- 학교 일정 ---------- */
async function loadEvents() {
  if (S.events) return S.events;
  const from = addDays(seoulToday(), -60), to = addDays(seoulToday(), 400);
  const r = await client().from("td_events").select("id,day,title_en,title_ko,note,target,published").gte("day", from).lte("day", to).order("day");
  if (r.error) throw r.error;
  return (S.events = r.data || []);
}
async function drawSchool() {
  const box = $("#school"); if (!box || !S.cur) return;
  if (!U.ok || S.setup) { box.innerHTML = ""; box.classList.add("hidden"); return; }
  box.classList.remove("hidden");
  let ev;
  try { ev = await loadEvents(); } catch (e) { console.warn(e); box.innerHTML = ""; return; }
  const g = localStorage.getItem("td_grade") || "all";
  const mine = ev.filter(e => e.published && (g === "all" || e.target === "all" || e.target === g));
  const day = S.cur.day;
  const on = mine.filter(e => e.day === day);
  const next = mine.filter(e => e.day > day).slice(0, 5);
  const row = e => { const d = dayDiff(day, e.day); return `<li><span class="td-dday">${d === 0 ? "D-DAY" : d > 0 ? "D-" + d : "D+" + -d}</span><span class="td-edate">${e.day.slice(5).replace("-", "/")}</span> <b>${esc(e.title_en)}</b>${e.target !== "all" ? ` <span class="td-tag">${GRADES[e.target]}</span>` : ""}${e.title_ko ? `<span class="ko"> ${esc(e.title_ko)}</span>` : ""}${e.note ? `<div class="muted small">${esc(e.note)}</div>` : ""}</li>`; };
  box.innerHTML = `<div class="card td-card"><div class="td-qhead"><h2>🏫 School Calendar <small>학교 일정</small></h2>
    <select id="tdGrade" aria-label="학년">${GRADE_LIST.map(([k, v]) => `<option value="${k}"${k === g ? " selected" : ""}>${v}</option>`).join("")}</select></div>
    ${on.length ? `<ul class="td-events today">${on.map(row).join("")}</ul>` : `<p class="muted small">이날은 학교 일정이 없어요.</p>`}
    ${next.length ? `<h3 class="td-sub">Coming up <small>다가오는 일정</small></h3><ul class="td-events">${next.map(row).join("")}</ul>` : ""}</div>`;
  $("#tdGrade").onchange = e => { localStorage.setItem("td_grade", e.target.value); drawSchool(); };
}

/* ---------- 교사 화면 (#/teacher) ---------- */
function route() {
  const on = location.hash.startsWith("#/teacher");
  document.body.classList.toggle("td-teacher", on);
  let v = $("#tdTeacher");
  if (!on) { if (v) v.remove(); rerender(); return; }
  if (!v) { v = document.createElement("main"); v.id = "tdTeacher"; v.className = "td-tview"; const m = document.querySelector("main") || document.body; m.parentNode.insertBefore(v, m.nextSibling); }
  if (!U.email) { v.innerHTML = `<div class="card td-card"><h2>교사 화면</h2><p>관리자 계정으로 로그인해 주세요.</p><div class="td-gsi"></div></div>`; gsiButton(v.querySelector(".td-gsi")); return; }
  if (!U.admin) { v.innerHTML = `<div class="card td-card"><h2>교사 화면</h2><p>관리자만 볼 수 있어요.</p><a class="td-btn" href="#/">오늘로 돌아가기</a></div>`; return; }
  if (S.setup) { v.innerHTML = `<div class="card td-card"><h2>처음 한 번만 설정해 주세요 🛠️</h2><p>Supabase <b>SQL Editor</b>에서 <code>today/supabase_today.sql</code> 내용을 붙여 넣고 <b>Run</b>을 눌러 주세요.</p></div>`; return; }
  teacher(v);
}
window.addEventListener("hashchange", route);

let T = { tab: "events", edit: null };
async function teacher(v) {
  v.innerHTML = `<div class="card td-card"><div class="td-qhead"><h2>👩‍🏫 MY Today 교사 화면</h2><a class="td-btn sm" href="#/">← 오늘 화면</a></div>
    <div class="td-tabs">${[["events", "🏫 학교 일정"], ["quiz", "🎯 퀴즈 현황"], ["settings", "⚙️ 설정"]].map(([k, l]) => `<button class="td-tab${T.tab === k ? " on" : ""}" data-t="${k}">${l}</button>`).join("")}</div>
    <div id="tdTBody"><p class="muted">불러오는 중…</p></div></div>`;
  v.querySelectorAll(".td-tab").forEach(b => b.onclick = () => { T.tab = b.dataset.t; teacher(v); });
  const body = $("#tdTBody");
  try {
    if (T.tab === "events") await tEvents(body, v);
    else if (T.tab === "quiz") await tQuiz(body);
    else tSettings(body);
  } catch (e) { console.warn(e); body.innerHTML = `<p class="err">${esc(e.message || e)}</p>`; }
}

async function tEvents(body, v) {
  S.events = null;
  const r = await client().from("td_events").select("*").gte("day", addDays(seoulToday(), -400)).order("day");
  if (r.error) throw r.error;
  const list = r.data || [], e = T.edit || { day: seoulToday(), title_en: "", title_ko: "", note: "", target: "all", published: true };
  body.innerHTML = `<form id="tdEv" class="td-form">
      <h3>${e.id ? "일정 고치기" : "새 일정 넣기"}</h3>
      <label>날짜 <input type="date" name="day" required value="${esc(e.day)}"></label>
      <label>영어 제목 <input name="title_en" required maxlength="120" value="${esc(e.title_en)}" placeholder="Final exams start"></label>
      <label>한국어 제목 <input name="title_ko" maxlength="120" value="${esc(e.title_ko)}" placeholder="2학기 기말고사 시작"></label>
      <label>메모 (선택) <input name="note" maxlength="300" value="${esc(e.note)}" placeholder="Bring a black pen."></label>
      <label>대상 <select name="target">${GRADE_LIST.map(([k, l]) => `<option value="${k}"${k === e.target ? " selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="td-check"><input type="checkbox" name="published"${e.published ? " checked" : ""}> 학생에게 보이기</label>
      <div><button class="td-btn">${e.id ? "고친 내용 저장" : "일정 넣기"}</button>${e.id ? ` <button type="button" class="td-btn sm" id="tdCancel">취소</button>` : ""}</div>
      <p class="muted small">영어 제목은 학생이 읽을 쉬운 영어로 써 주세요. 예: Sports Day, Summer vacation starts, School trip to Gyeongju</p>
    </form>
    <h3 class="td-sub">일정 목록 (${list.length})</h3>
    <table class="td-table"><thead><tr><th>날짜</th><th>제목</th><th>대상</th><th>공개</th><th></th></tr></thead><tbody>
    ${list.map(x => `<tr class="${x.day < seoulToday() ? "past" : ""}"><td>${x.day}</td><td><b>${esc(x.title_en)}</b><br><span class="muted small">${esc(x.title_ko)}</span></td><td>${GRADES[x.target]}</td><td>${x.published ? "✅" : "—"}</td>
      <td><button class="td-btn sm" data-e="${x.id}">고치기</button> <button class="td-btn sm danger" data-d="${x.id}">지우기</button></td></tr>`).join("") || `<tr><td colspan="5" class="muted">아직 일정이 없어요.</td></tr>`}
    </tbody></table>`;
  const f = $("#tdEv");
  f.onsubmit = async ev => {
    ev.preventDefault();
    const fd = new FormData(f);
    const row = { day: fd.get("day"), title_en: fd.get("title_en").trim(), title_ko: fd.get("title_ko").trim(), note: fd.get("note").trim(), target: fd.get("target"), published: !!fd.get("published") };
    const q = e.id ? client().from("td_events").update(row).eq("id", e.id) : client().from("td_events").insert(row);
    const res = await q;
    if (res.error) return toast("저장하지 못했어요: " + res.error.message, 3500);
    T.edit = null; toast("저장했어요."); teacher(v);
  };
  const c = $("#tdCancel"); if (c) c.onclick = () => { T.edit = null; teacher(v); };
  body.querySelectorAll("[data-e]").forEach(b => b.onclick = () => { T.edit = list.find(x => String(x.id) === b.dataset.e); teacher(v); window.scrollTo(0, 0); });
  body.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => {
    const x = list.find(y => String(y.id) === b.dataset.d);
    if (!confirm(`"${x.title_en}" (${x.day}) 일정을 지울까요?`)) return;
    const res = await client().from("td_events").delete().eq("id", x.id);
    if (res.error) return toast("지우지 못했어요: " + res.error.message, 3500);
    teacher(v);
  });
}

async function tQuiz(body) {
  const from = addDays(seoulToday(), -29);
  let rows = [], off = 0;
  for (;;) {
    const r = await client().from("td_quiz").select("email,day,n,ok").gte("day", from).order("day", { ascending: false }).range(off, off + 999);
    if (r.error) throw r.error;
    rows = rows.concat(r.data || []);
    if (!r.data || r.data.length < 1000) break;
    off += 1000;
  }
  const byDay = {}, byStu = {};
  rows.forEach(r => {
    (byDay[r.day] = byDay[r.day] || { n: 0, ok: 0, full: 0 }); byDay[r.day].n++; byDay[r.day].ok += r.ok / r.n; if (r.ok === r.n) byDay[r.day].full++;
    const s = byStu[r.email] = byStu[r.email] || { days: new Set(), full: 0, ok: 0 }; s.days.add(r.day); if (r.ok === r.n) s.full++; s.ok += r.ok / r.n;
  });
  const stuStreak = days => { let d = seoulToday(), n = 0; if (!days.has(d)) d = addDays(d, -1); while (days.has(d)) { n++; d = addDays(d, -1); } return n; };
  const stu = Object.entries(byStu).map(([e, s]) => ({ e, n: s.days.size, full: s.full, avg: Math.round(s.ok / s.days.size * 100), st: stuStreak(s.days) })).sort((a, b) => b.n - a.n || b.st - a.st);
  T.csv = [["email", "day", "n", "ok"], ...rows.map(r => [r.email, r.day, r.n, r.ok])];
  body.innerHTML = `<p class="muted small">최근 30일 · 기록 ${rows.length}개 · 학생 ${stu.length}명. 으쓱 보상은 Teacher Hub의 보상 규칙(MY Today)에서 정해요.</p>
    <button class="td-btn sm" id="tdCsv">CSV 내려받기</button>
    <h3 class="td-sub">날짜별</h3>
    <table class="td-table"><thead><tr><th>날짜</th><th>참여</th><th>평균</th><th>만점</th></tr></thead><tbody>
    ${Object.entries(byDay).sort((a, b) => a[0] < b[0] ? 1 : -1).map(([d, x]) => `<tr><td>${d}</td><td>${x.n}명</td><td>${Math.round(x.ok / x.n * 100)}%</td><td>${x.full}명</td></tr>`).join("") || `<tr><td colspan="4" class="muted">아직 기록이 없어요.</td></tr>`}
    </tbody></table>
    <h3 class="td-sub">학생별</h3>
    <table class="td-table"><thead><tr><th>학생</th><th>푼 날</th><th>만점</th><th>평균</th><th>연속</th></tr></thead><tbody>
    ${stu.map(s => `<tr><td>${esc(s.e.replace(/@.*/, ""))}</td><td>${s.n}</td><td>${s.full}</td><td>${s.avg}%</td><td>🔥${s.st}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">아직 기록이 없어요.</td></tr>`}
    </tbody></table>`;
  $("#tdCsv").onclick = () => {
    const t = "﻿" + T.csv.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = `my-today-quiz-${seoulToday()}.csv`; a.click();
  };
}

function tSettings(body) {
  const on = S.allow_external === true || S.allow_external === "true";
  body.innerHTML = `<label class="td-check"><input type="checkbox" id="tdExt"${on ? " checked" : ""}> 학교 밖 계정도 퀴즈 기록·학교 일정 허용</label>
    <p class="muted small">기본은 꺼짐이에요. 꺼져 있으면 학교 계정(@smy.ms.kr)과 관리자만 기록돼요. 읽기는 누구나 할 수 있어요.</p>`;
  $("#tdExt").onchange = async e => {
    const val = e.target.checked;
    const r = await client().from("td_settings").upsert({ key: "allow_external", value: val });
    if (r.error) { e.target.checked = !val; return toast("저장하지 못했어요: " + r.error.message, 3500); }
    S.allow_external = val; toast("저장했어요.");
  };
}

/* ---------- 시작 ---------- */
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => start(false));
else start(false);
})();
