/* MY Lesson Path (오늘의 수업) · 화면 뼈대와 학생 화면 (Claude). 교사 화면은 teacher.js */
(function () {
"use strict";
const api = window.TL_API, { APPS, ROOT } = window.TL_UNITS, $ = (s, e = document) => e.querySelector(s), main = $("#app");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const P = {
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  go: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', out: '<path d="M14 5h5v5M19 5l-9 9M17 14v5H5V7h5"/>', redo: '<path d="M20 11a8 8 0 10-2 6M20 5v6h-6"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const A = k => APPS[k] || { no: "", name: k, rule: "끝까지 하면", url: () => "", res: () => "" }; // 나중에 뺀 앱이 지난 수업에 남아 있을 때
const appTag = k => `<span class="app" data-d="${String(A(k).no)[0]}"><em>${A(k).no}</em><span lang="en">${esc(A(k).name)}</span></span>`;
const link = s => ROOT + A(s.app).url(s.ref), cls = L => `${L.grade}학년 ${L.class_no}반`, fin = m => !!(m && m.done);
const result = (s, m) => m.via === "auto" ? A(s.app).res(m.score, m.total) : m.via === "self" ? "직접 표시" : "선생님 표시";
const day = d => d ? `${+d.slice(5, 7)}월 ${+d.slice(8, 10)}일` : "";
function toast(t) { $(".toast")?.remove(); const e = document.createElement("div"); e.className = "toast"; e.textContent = t; document.body.append(e); $("#say").textContent = t; setTimeout(() => e.remove(), 3200); }
/* 묻는 창. buttons = [[글, 누르면 할 일, 모양]…] */
function ask(html, buttons) {
  const d = document.createElement("dialog"); d.innerHTML = html + `<div class="row">${buttons.map((b, i) => `<button type="button" class="btn ${b[2] || ""}" data-i="${i}">${b[0]}</button>`).join("")}</div>`;
  document.body.append(d); d.onclose = () => d.remove();
  d.onclick = e => { const b = e.target.closest("[data-i]"); if (b) { d.close(); d.remove(); buttons[b.dataset.i][1]?.(); } else if (e.target === d) d.close(); }; d.showModal(); return d;
}
/* 서버 일을 하는 동안 단추를 잠그고, 안 되면 까닭을 알려 줘요 */
let busy = false;
async function run(job, quiet) {
  if (busy) return; busy = true; document.body.toggleAttribute("data-busy", !quiet);
  try { return await job(); } catch (e) { console.warn(e.cause || e); toast(e.message); } finally { busy = false; document.body.removeAttribute("data-busy"); }
}
/* 다시 그려도 보던 자리와 누르던 단추를 지켜요 */
function keep(draw) {
  const y = scrollY, a = document.activeElement, key = a && main.contains(a) ? a.id ? "#" + a.id : a.dataset.k ? `[data-k="${CSS.escape(a.dataset.k)}"]` : "" : "";
  draw(); scrollTo(0, y); if (key) $(key, main)?.focus({ preventScroll: true });
}
const fail = (e, again) => { console.warn(e.cause || e); main.innerHTML = `<div class="card empty"><h1>${esc(e.message)}</h1><button type="button" class="btn navy">다시 해 보기</button></div>`; $("button", main).onclick = again; };
const wait = ms => new Promise(r => setTimeout(r, ms));

let home = null, L = null, note = null, turn = 0, seen = 0; // home = tl_home 결과, L = 지금 보는 수업
const face = size => `<mv-face nick="${esc(home.nick)}" size="${size}"${home.admin ? " teacher" : ""}></mv-face>`;

function login() {
  main.innerHTML = `<section class="card hello"><mv-face look="${window.mvFace ? mvFace.basic : ""}" size="120"></mv-face><h1>오늘 수업에서 할 일이 여기 있어요</h1><p class="muted">선생님이 고른 활동을 차례대로 해요. 학교 계정으로 로그인해 주세요.</p><div id="gbtn"></div><p id="lmsg" role="alert"></p></section>`;
  api.loginButton($("#gbtn"), () => boot(), t => $("#lmsg").textContent = t);
}
/* 학생 첫 화면: 지금 열린 수업이 있으면 바로 그 수업 */
function first() {
  if (home.lesson) { L = home.lesson; return lesson(); }
  L = null;
  main.innerHTML = `<section class="card hello">${face(110)}<h1>지금 열린 수업이 없어요</h1><p class="muted">선생님이 수업을 열면 여기에 나와요.</p><div class="row mid"><button type="button" class="btn navy" id="again">${ic("redo")}다시 확인</button><a class="btn" href="../daily/">MY Daily 하러 가기</a></div></section>${late()}`;
  $("#again").onclick = () => run(async () => { await refresh(); if (!home.lesson) toast("아직 열린 수업이 없어요."); });
}
const doneN = x => x.steps.filter((s, i) => fin(x.marks[i + 1])).length;
const late = () => home.past.length ? `<section class="sect"><h2>지난 수업에서 못 한 활동</h2><ul>${home.past.map(x => `<li class="lesson"><div class="muted">${day(x.day)}</div><div><h3>${esc(x.title)}</h3><p class="small muted">활동 ${x.steps.length}개 가운데 ${doneN(x)}개 마침</p></div><a class="btn" href="#/l/${x.id}">이어서 하기</a></li>`).join("")}</ul></section>` : "";

/* 수업 한 개: 길 위에서 지금 할 활동 하나가 가장 커요 */
function lesson() {
  const m = L.marks, now = L.steps.findIndex((s, i) => !fin(m[i + 1])), all = now < 0, s = L.steps[now], n = L.steps.length, msg = note ? `<div class="msg ${note.ok ? "ok" : ""}">${note.html}</div>` : "";
  main.innerHTML = `${home.admin ? `<p class="note">학생 화면을 미리 보고 있어요. 여기서 한 활동은 선생님 기록이라 현황의 사람 수에 들어가지 않아요. <a href="#/teacher/${L.id}">현황으로</a></p>` : L.open ? "" : `<p class="note">${day(L.day)}에 한 지난 수업이에요. 못 한 활동을 이어서 할 수 있어요. <a href="#/">첫 화면으로</a></p>`}
  <p class="muted where">${cls(L)}${home.admin ? "" : ` · ${esc(home.nick)}`}</p><h1>${esc(L.title)}</h1>${L.note ? `<p class="say"><b>선생님</b> ${esc(L.note)}</p>` : ""}
  <ol class="path" style="--n:${n}">${L.steps.map((y, i) => { const k = m[i + 1], d = fin(k), on = i === now; return `<li class="stop ${d ? "done" : on ? "now" : "later"}"${on ? ' aria-current="step"' : ""}><div class="node">${on ? `${face(78)}<i>${i + 1}</i>` : `<span>${d ? ic("check") : i + 1}</span>`}</div><div><h3>${d ? '<span class="sr">마침 </span>' : ""}${esc(y.title)}</h3>${appTag(y.app)}${d ? `<span class="res">${esc(result(y, k))}</span>` : ""}${on ? "" : `<div><button type="button" class="btn quiet small" data-do="${i}" data-k="do${i}">${d ? "다시 열기" : "먼저 열기"}</button></div>`}</div></li>`; }).join("")}</ol>
  ${all ? `<section class="card finish">${face(120)}<h2>활동 ${n}개를 모두 마쳤어요!</h2><p class="muted">선생님 화면에도 마친 것으로 나와요.</p>${msg}</section>`
    : `<section class="card act"><div><h2>${m[now + 1] ? "하던 활동을 이어서 해요" : now ? "다음 활동이에요" : "첫 활동부터 시작해요"}</h2><p>${esc(s.title)}</p><p class="muted">${s.min}분쯤 걸려요. ${A(s.app).rule} 여기에 저절로 표시돼요.</p></div><button type="button" class="btn navy big" data-do="${now}" data-k="do${now}">${m[now + 1] ? "이어서 하기" : "시작하기"}${ic("go")}</button>${msg}</section>`}${L === home.lesson ? late() : ""}`;
  main.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.do) return start(+b.dataset.do);
    if (b.dataset.again) return look(+b.dataset.again);
    if (b.dataset.self) run(async () => { const i = +b.dataset.self; take(await api.self(L.id, i)); note = { ok: 1, html: `${i}번을 끝냄으로 표시했어요. 선생님 화면에는 ‘직접 표시’로 보여요.` }; keep(lesson); });
  };
}
const take = x => { if (home.lesson && home.lesson.id === x.id) home.lesson = x; home.past = home.past.map(p => p.id === x.id ? x : p); if (L && L.id === x.id) L = x; seen = Date.now(); };

/* 활동 열기: 새 탭에서 열어요. 홈 화면에 설치한 앱은 새 탭이 앱 밖에서 열려서 같은 창에서 열고 뒤로 돌아와요 (MY Daily와 같은 방법) */
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let active = 0; // 방금 연 활동
function start(i, here) {
  if (busy) return;
  const s = L.steps[i], url = link(s), same = here || installed(), tab = same ? null : window.open("about:blank", "_blank");
  if (!same && !tab) return ask("<h2>새 탭이 막혀 있어요</h2><p>이 창에서 열면, 끝난 뒤에 ‘뒤로’를 눌러 돌아와요.</p>", [["이 창에서 열기", () => start(i, true), "navy"], ["그만두기", null, "quiet"]]);
  if (tab) tab.opener = null;
  turn++;
  run(async () => {
    try { take(await api.open(L.id, i + 1)); } catch (e) { tab?.close(); throw e; }
    if (!fin(L.marks[i + 1])) active = i + 1;
    if (same) return location.assign(url);
    tab.location.replace(url);
    note = { html: `${i + 1}번을 새 탭에서 열었어요. 끝나면 이 화면으로 돌아와요.` }; keep(lesson);
  });
}
/* 돌아왔을 때: 앱이 기록을 조금 늦게 보낼 수 있어서 세 번까지 찾아봐요 */
async function look(i) {
  const me = ++turn, id = L.id, was = { ...L.marks }, fresh = () => me === turn && L && L.id === id;
  note = { html: "앱에 남은 기록을 찾고 있어요…" }; keep(lesson);
  for (const ms of [0, 3000, 5000]) {
    await wait(ms); if (!fresh()) return;
    try { const x = await api.check(id); if (!fresh()) return; take(x); } catch (e) { if (!fresh()) return; note = { html: `${esc(e.message)} <button type="button" class="btn" data-again="${i}" data-k="again">다시 확인</button>` }; return keep(lesson); }
    const got = L.steps.map((s, k) => k + 1).filter(k => fin(L.marks[k]) && !fin(was[k]));
    if (got.length) {
      const k = got[got.length - 1]; if (got.includes(active)) active = 0;
      note = { ok: 1, html: `<b>${got.join("번, ")}번을 마쳤어요!</b> 앱에서 기록을 찾았어요: ${esc(result(L.steps[k - 1], L.marks[k]))}` };
      $("#say").textContent = `${got.join("번, ")}번을 마쳤어요.`; return keep(lesson);
    }
    if (fin(L.marks[i])) { note = null; return keep(lesson); }
  }
  note = { html: `${i}번을 끝낸 기록이 아직 없어요. 앱에서 ${A(L.steps[i - 1].app).rule} 기록이 남아요.<span class="row"><button type="button" class="btn" data-again="${i}" data-k="again">다시 확인</button><button type="button" class="btn quiet" data-self="${i}" data-k="self">정말 끝냈어요</button></span>` };
  keep(lesson);
}
async function refresh() {
  const x = await api.home(); if (!x) return boot();
  home = x; seen = Date.now(); const p = location.hash.slice(2).split("/");
  if (!x.can) return closed();
  if (p[0] === "") keep(first);
}
function back() { // 다른 탭이나 앱에서 돌아왔어요
  if (document.hidden || !home || !home.can || busy) return;
  const t = location.hash.slice(2).split("/")[0];
  if (t === "teacher") return;
  const i = active || (L ? L.steps.findIndex((s, k) => L.marks[k + 1] && !fin(L.marks[k + 1])) + 1 : 0);
  if (L && i) return look(i);
  if (Date.now() - seen > 5000) run(refresh, true);
}
document.addEventListener("visibilitychange", back);
addEventListener("pageshow", e => { if (e.persisted) back(); });

function closed() {
  main.innerHTML = `<section class="card hello"><mv-face look="${window.mvFace ? mvFace.basic : ""}" size="110"></mv-face><h1>아직 준비하고 있어요</h1><p class="muted">선생님이 열어 주면 여기에서 오늘의 수업을 볼 수 있어요.</p><a class="btn navy" href="../myeverse/">MYeVerse로 가기</a></section>`;
}
let last = null;
async function route() {
  if (!home) return;
  const h = location.hash || "#/", p = h.slice(2).split("/"), me = ++turn;
  document.querySelectorAll("dialog").forEach(d => d.close()); main.onclick = main.onchange = main.oninput = null; window.TL_TEACHER.stop(); document.body.removeAttribute("data-wall");
  if (h !== last) { note = null; active = 0; scrollTo(0, 0); last = h; }
  if (!home.can) return closed();
  if (p[0] === "teacher") { if (!home.admin) return location.replace("#/"); document.title = "오늘의 수업 · 교사"; return window.TL_TEACHER.show(p[1] || "", p[2] || ""); }
  document.title = "MY Lesson Path · 오늘의 수업";
  if (p[0] === "l" && /^[0-9a-f-]{36}$/.test(p[1] || "")) {
    const known = [home.lesson, ...home.past].find(x => x && x.id === p[1]);
    if (known) { L = known; return lesson(); }
    main.innerHTML = '<p class="muted" role="status">수업을 불러오고 있어요…</p>';
    try { const x = await api.check(p[1]); if (me !== turn) return; L = x; seen = Date.now(); lesson(); } catch (e) { if (me === turn) fail(e, route); }
    return;
  }
  if (home.admin) return location.replace("#/teacher");
  first();
  if (L && Object.values(L.marks).some(m => !fin(m))) { const i = L.steps.findIndex((s, k) => L.marks[k + 1] && !fin(L.marks[k + 1])) + 1; if (i) look(i); } // 같은 창으로 갔다가 돌아온 때
}
async function boot() {
  try { home = await api.home(); } catch (e) { return fail(e, boot); }
  seen = Date.now(); $("#logout").hidden = !home; $("#admin").hidden = !(home && home.admin);
  if (!home) return login();
  route();
}
$("#logout").onclick = () => api.signOut();
window.TL = { $, main, esc, ic, A, appTag, link, cls, fin, result, day, toast, ask, run, keep, fail, home: () => home };
addEventListener("hashchange", route);
boot();
})();
