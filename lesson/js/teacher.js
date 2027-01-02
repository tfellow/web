/* 오늘의 수업 · 교사 화면: 수업 목록, 만들기, 현황, 칠판 (Claude). 서버가 관리자인지 다시 확인해요 */
(function () {
"use strict";
const api = window.TL_API.teacher, U = window.TL_UNITS, { APPS, KINDS } = U, EVERY = 10000;
let T = null, data = null, draft = null, tab = "lab", word = "", filter = "all", all = false, timer = 0, turn = 0;
const stop = () => { clearTimeout(timer); turn++; };
const load = async () => data = await api.home(all);
const les = id => data && data.lessons.find(x => x.id === id);
/* 고를 수 있는 반: 그 학년도 명단이 아직 없으면 가장 가까운 명단의 반을 보여 줘요 */
const classes = y => { const a = data.classes.filter(c => c.year === y), z = Math.max(0, ...data.classes.map(c => c.year)); return a.length ? a : data.classes.filter(c => c.year === z); };
const clsName = (g, n) => `${g}학년 ${n}반`;
const loading = t => { T.main.innerHTML = `<p class="muted" role="status">${t}</p>`; };

async function show(a, b) {
  T = window.TL; stop(); const me = turn;
  try {
    if (a === "wall") return await wall(b, me);
    if (a && a !== "new") return await board(a, me);
    if (!data || a !== "new") { if (!data) loading("수업을 불러오고 있어요…"); await load(); if (me !== turn) return; }
    if (a === "new") return await maker(me);
    draft = null; list();
  } catch (e) { if (me === turn) T.fail(e, () => show(a, b)); }
}

/* ---------- 수업 목록 ---------- */
function list() {
  const { esc, ic, main, day } = T, on = data.open;
  const line = x => {
    const live = x.state === "open", acts = `<div class="acts">${x.steps.map((s, i) => `<span><span class="kn">${i + 1}</span>${esc(s.title)}</span>`).join("")}</div>`;
    return `<li class="lesson ${live ? "card on" : ""}"><div class="cls">${T.cls(x)}${live ? "" : `<small>${x.state === "draft" ? x.year !== data.year ? `${x.year}학년도` : "준비함" : day(x.day)}</small>`}</div><div><h3>${esc(x.title)}</h3>${acts}${x.state === "draft" ? "" : `<div class="meter"><i><b style="width:${x.size ? Math.min(100, x.finished / x.size * 100) : 0}%"></b></i><span class="num">모두 마침 ${x.finished}${x.size ? ` / ${x.size}` : ""}명</span></div>`}</div>
    <div class="row">${live ? `<a class="btn navy" href="#/teacher/${x.id}">현황 보기</a><a class="btn" href="#/teacher/wall/${x.id}">칠판에 띄우기</a>` : x.state === "draft" ? `<button type="button" class="btn navy" data-open="${x.id}">지금 열기</button><button type="button" class="btn" data-edit="${x.id}">고치기</button>` : `<a class="btn" href="#/teacher/${x.id}">결과 보기</a>`}<button type="button" class="btn" data-copy="${x.id}">다른 반에 복사</button>${x.state === "draft" ? `<button type="button" class="btn quiet sq" data-del="${x.id}" aria-label="${esc(x.title)} 지우기">${ic("x")}</button>` : ""}</div></li>`;
  };
  const box = (t, s, none, more = "") => `<section class="sect"><h2>${t}</h2><ul>${data.lessons.filter(x => x.state === s).map(line).join("") || `<li class="muted">${none}</li>`}</ul>${more}</section>`;
  main.innerHTML = `<div class="head"><div><h1>오늘 할 활동을 골라 반에 열어요</h1><p>한 반에는 수업이 한 번에 하나만 열려요. 학생은 늘 같은 QR로 들어와요.</p></div><a class="btn navy big" href="#/teacher/new">${ic("plus")}새 수업</a></div>
  ${on ? "" : '<p class="note">지금은 <b>선생님만</b> 볼 수 있어요. 수업을 열어도 학생 화면에는 아무것도 나오지 않아요.</p>'}
  ${box("지금 열린 수업", "open", "지금 열린 수업이 없어요. 준비한 수업을 열거나 새로 만들어 보세요.")}${box("준비한 수업", "draft", "준비해 둔 수업이 없어요.")}${box(all ? "지난 수업 (올해 모두)" : "지난 수업 (최근 30일)", "closed", "아직 지난 수업이 없어요.", `<div class="row more">${all ? "" : '<button type="button" class="btn quiet" id="more">올해 수업 모두 보기</button>'}<button type="button" class="btn quiet" id="old">작년 수업에서 가져오기</button></div>`)}
  <section class="sect set"><h2>설정</h2><div class="row"><span>학생에게 <b>${on ? "보여요" : "보이지 않아요"}</b></span><button type="button" class="btn" id="show">${on ? "선생님만 보기로 바꾸기" : "학생에게 열기"}</button></div><p class="small muted">열면 학교 계정으로 로그인한 학생이 자기 반 수업을 볼 수 있어요.</p></section>`;
  main.onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.open) return openLesson(les(d.open));
    if (d.edit) { const x = les(d.edit); draft = { ...JSON.parse(JSON.stringify(x)), cls: [x.class_no], g: x.grade, l: +(x.title.match(/^(\d+)과/) || [])[1] || 1, kind: "", edit: x.id }; location.hash = "#/teacher/new"; return; }
    if (d.copy) return copy(les(d.copy));
    if (d.del) { const x = les(d.del); return T.ask(`<h2>준비한 수업을 지울까요?</h2><p>${T.cls(x)} · ${esc(x.title)}</p><p class="muted">지우면 되돌릴 수 없어요.</p>`, [["지우기", () => T.run(async () => { await api.remove(x.id); await load(); T.keep(list); T.toast("지웠어요."); }), "red"], ["그만두기", null, "quiet"]]); }
    if (b.id === "more") return T.run(async () => { all = true; await load(); T.keep(list); });
    if (b.id === "old") return T.run(async () => {
      const a = await api.old(); if (!a.length) return T.toast("아직 작년 수업이 없어요.");
      const w = T.ask(`<h2>어느 수업을 가져올까요?</h2><p class="muted">활동 구성만 가져와요. 작년 학생의 기록은 오지 않아요.</p><ul class="list">${a.map((x, i) => `<li><span>${x.year} · ${T.cls(x)} · ${esc(x.title)}</span><button type="button" class="btn quiet" data-o="${i}">고르기</button></li>`).join("")}</ul>`, [["그만두기", null, "quiet"]]);
      w.addEventListener("click", ev => { const o = ev.target.closest("[data-o]"); if (o) { w.close(); copy(a[o.dataset.o]); } });
    });
    if (b.id === "show") return T.ask(on ? "<h2>선생님만 보기로 바꿀까요?</h2><p>학생 화면에서 오늘의 수업이 모두 사라져요. 기록은 그대로 남아요.</p>" : "<h2>학생에게 열까요?</h2><p>열린 수업이 있는 반의 학생에게 MYeVerse 첫 화면 카드와 이 앱이 바로 보여요.</p>", [[on ? "선생님만 보기" : "학생에게 열기", () => T.run(async () => { await api.show(!on); await load(); T.keep(list); T.toast(on ? "이제 선생님만 볼 수 있어요." : "이제 학생도 볼 수 있어요."); }), "navy"], ["그만두기", null, "quiet"]]);
  };
}
function copy(x) {
  const y = data.year, here = classes(y).filter(c => c.grade === x.grade), pick = new Set();
  const d = T.ask(`<h2>어느 반에 복사할까요?</h2><p class="muted">${T.esc(x.title)}</p><div class="chips" id="cc">${here.map(c => `<button type="button" class="chip" data-c="${c.class_no}" aria-pressed="false">${clsName(c.grade, c.class_no)}</button>`).join("")}</div>`, [["준비한 수업에 넣기", () => {
    if (!pick.size) return T.toast("반을 고르지 않아서 복사하지 않았어요.");
    T.run(async () => { await api.save({ year: y, classes: [...pick].sort((a, b) => a - b).map(n => [x.grade, n]), title: x.title, note: x.note, steps: x.steps }); await load(); if (location.hash === "#/teacher") T.keep(list); T.toast(`${pick.size}개 반의 준비한 수업에 넣었어요.`); });
  }, "navy"], ["그만두기", null, "quiet"]]);
  T.$("#cc", d).onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; const n = +b.dataset.c, on = !pick.has(n); on ? pick.add(n) : pick.delete(n); b.setAttribute("aria-pressed", on); };
}
function openLesson(x, force) {
  return T.run(async () => {
    try { await api.state(x.id, "open", force); } catch (e) {
      if (e.code !== "TL_BUSY") throw e;
      const o = data.lessons.find(y => y.state === "open" && y.year === x.year && y.grade === x.grade && y.class_no === x.class_no);
      return void T.ask(`<h2>${T.cls(x)}에는 이미 열린 수업이 있어요</h2><p>${o ? `‘${T.esc(o.title)}’` : "그"} 수업을 마치고 새 수업을 열까요? 학생 기록은 그대로 남아요.</p>`, [["마치고 열기", () => openLesson(x, true), "navy"], ["그만두기", null, "quiet"]]);
    }
    data = null; T.toast(`${T.cls(x)} 수업을 열었어요.`); location.hash = "#/teacher/" + x.id;
  });
}

/* ---------- 만들기 ---------- */
async function maker(me) {
  if (!U.ready("lab") || !U.ready("metro") || !U.ready("g2") || !U.ready("pattern")) { loading("단원 목록을 불러오고 있어요…"); await U.load("lab", "metro", "g2", "pattern"); if (me !== turn) return; }
  if (!draft) { const c = classes(data.year).find(x => x.grade === 2) || classes(data.year)[0] || { grade: 2, class_no: 1 }; draft = { year: data.year, g: c.grade, cls: [], l: 1, kind: "read", title: "", note: "", steps: [] }; fill(); }
  drawMaker();
}
const fill = () => { const d = draft; if (U.lessons(d.g).length && d.kind) { d.steps = U.bundle(d.g, d.l, d.kind); d.title = `${d.l}과 · ${KINDS[d.kind]}`; } };
function drawMaker() {
  const { esc, ic, main, $ } = T, d = draft, book = U.lessons(d.g), unit = book.find(r => r[2] === d.l), grades = [...new Set(classes(d.year).map(c => c.grade))];
  if (!APPS[tab].grades.includes(d.g)) tab = "g2";
  const sum = d.steps.reduce((a, s) => a + s.min, 0);
  main.innerHTML = `<div class="head"><div><h1>${d.edit ? "수업 고치기" : "새 수업 만들기"}</h1><p>단원을 고르면 활동 세 개가 저절로 채워져요. 마음에 안 드는 것만 바꾸면 돼요.</p></div><a class="btn quiet" href="#/teacher">${ic("back")}목록으로</a></div>
  <div class="make"><div>
  ${data.years.length > 1 ? `<fieldset><legend>어느 학년도인가요?</legend><div class="chips" data-box="y">${data.years.map(y => `<button type="button" class="chip k" data-v="${y}" data-k="y${y}" aria-pressed="${y === d.year}">${y}학년도</button>`).join("")}</div></fieldset>` : ""}
  <fieldset><legend>어느 반인가요?</legend><div class="chips" data-box="g">${grades.map(g => `<button type="button" class="chip k" data-v="${g}" data-k="g${g}" aria-pressed="${g === d.g}">${g}학년</button>`).join("")}</div>
  <div class="chips two" data-box="c">${classes(d.year).filter(c => c.grade === d.g).map(c => `<button type="button" class="chip" data-v="${c.class_no}" data-k="c${c.class_no}" aria-pressed="${d.cls.includes(c.class_no)}">${c.class_no}반</button>`).join("")}</div>${d.edit ? "" : '<p class="small muted">여러 반을 고르면 반마다 하나씩 만들어져요.</p>'}</fieldset>
  ${book.length ? `<fieldset><legend>교과서 몇 과인가요?</legend><div class="chips" data-box="l">${book.map(r => `<button type="button" class="chip k" data-v="${r[2]}" data-k="l${r[2]}" aria-pressed="${r[2] === d.l}">${r[2]}과</button>`).join("")}</div>${unit ? `<p class="small muted"><span lang="en">${esc(unit[3])}</span> · ${esc(unit[5].join(", "))}</p>` : ""}</fieldset>
  <fieldset><legend>어떤 수업인가요?</legend><div class="chips" data-box="k">${Object.entries(KINDS).map(([k, t]) => `<button type="button" class="chip" data-v="${k}" data-k="k${k}" aria-pressed="${k === d.kind}">${t}</button>`).join("")}</div></fieldset>` : `<p class="note">${d.g}학년 교과서는 본문과 워크북이 아직 앱에 없어요. 문법, 쓰기, 듣기, 읽기 앱에서 직접 골라 주세요.</p>`}
  <fieldset><label class="lab" for="title">수업 이름</label><input class="field" id="title" maxlength="60" value="${esc(d.title)}" placeholder="예: 3과 2차시 · 본문 읽기"></fieldset>
  <fieldset><label class="lab" for="note">학생에게 한마디 (안 써도 돼요)</label><input class="field" id="note" maxlength="120" value="${esc(d.note)}" placeholder="예: 모르는 단어는 1번에서 먼저 익혀요."></fieldset>
  </div><div class="plan"><h2>학생이 할 차례</h2><ol>${d.steps.map((s, i) => `<li class="slot"><span class="n">${i + 1}</span><div>${T.appTag(s.app)}<h3>${esc(s.title)}</h3><p class="small muted">${T.A(s.app).rule} 끝낸 것으로 봐요.</p></div>
  <div class="foot"><label class="small"><input type="number" min="1" max="60" inputmode="numeric" data-min="${i}" data-k="min${i}" value="${s.min}" aria-label="${i + 1}번 활동 시간(분)"> 분쯤</label><button type="button" class="btn quiet sq" data-up="${i}" data-k="up${i}" ${i ? "" : "disabled"} aria-label="${i + 1}번을 위로">${ic("up")}</button><button type="button" class="btn quiet sq" data-dn="${i}" data-k="dn${i}" ${i < d.steps.length - 1 ? "" : "disabled"} aria-label="${i + 1}번을 아래로">${ic("down")}</button><a class="btn quiet" target="_blank" rel="noopener" href="${esc(T.link(s))}">열어 보기${ic("out")}</a><button type="button" class="btn quiet sq" data-rm="${i}" data-k="rm${i}" aria-label="${i + 1}번 빼기">${ic("x")}</button></div></li>`).join("")}</ol>
  ${d.steps.length ? `<div class="sum"><span>활동 ${d.steps.length}개</span><span class="num">모두 ${sum}분쯤</span></div>${sum > 45 ? '<p class="note">45분이 넘어요. 활동을 줄이거나 시간을 고쳐 보세요.</p>' : ""}` : '<p class="note">아래에서 활동을 하나 이상 넣어 주세요.</p>'}
  <div class="pick"><h3>다른 활동 넣기</h3><div class="chips" data-box="tabs">${Object.entries(APPS).filter(([, a]) => a.grades.includes(d.g)).map(([k, a]) => `<button type="button" class="chip k small" data-v="${k}" data-k="t${k}" aria-pressed="${k === tab}">${a.no} ${a.ko}</button>`).join("")}</div>
  <label class="sr" for="find">단원 찾기</label><input class="field" id="find" type="search" placeholder="${APPS[tab].find ? "제목이나 수준(A2)으로 찾기" : "단원 이름으로 찾기"}" value="${esc(word)}"><ul class="list" id="list"></ul></div>
  <div class="row go"><button type="button" class="btn navy big" id="open">지금 열기</button><button type="button" class="btn big" id="keep">준비해 두기</button></div></div></div>`;
  const units = () => {
    const box = $("#list"); if (!box) return;
    if (!U.ready(tab)) { const k = tab; box.innerHTML = '<li class="muted">목록을 불러오고 있어요…</li>'; U.load(k).then(() => { if (k === tab) units(); }).catch(e => { if (k === tab && $("#list")) $("#list").innerHTML = `<li class="muted">${esc(e.message)}</li>`; }); return; }
    const w = word.trim().toLowerCase(), rows = APPS[tab].rows(d.g, w ? 0 : book.length ? d.l : 0).filter(r => !w || (r[0] + " " + r[1]).toLowerCase().includes(w)), full = d.steps.length >= 5;
    box.innerHTML = (full ? '<li class="muted">활동은 다섯 개까지 넣을 수 있어요.</li>' : "") + rows.slice(0, 60).map(r => `<li><span>${esc(r[1])}</span><button type="button" class="btn quiet" data-add="${esc(r[0])}" data-t="${esc(r[1])}" aria-label="${esc(r[1])} 넣기" ${full || d.steps.some(s => s.app === tab && s.ref === r[0]) ? "disabled" : ""}>넣기</button></li>`).join("") + (rows.length > 60 ? `<li class="small muted">${rows.length - 60}개가 더 있어요. 이름으로 찾아보세요.</li>` : rows.length ? "" : '<li class="muted">찾는 단원이 없어요.</li>');
  };
  units();
  main.oninput = e => { if (e.target.id === "find") { word = e.target.value; units(); } else if (e.target.id === "title") d.title = e.target.value; else if (e.target.id === "note") d.note = e.target.value; };
  main.onchange = e => { const i = e.target.dataset.min; if (i) { d.steps[i].min = Math.max(1, Math.min(60, Math.round(+e.target.value) || 1)); T.keep(drawMaker); } };
  main.onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const v = b.dataset.v, t = b.dataset, box = b.parentElement.dataset.box;
    if (box === "y") { d.year = +v; d.cls = []; }
    else if (box === "g") { if (+v === d.g) return; d.g = +v; d.cls = []; d.l = 1; word = ""; if (U.lessons(d.g).length) { d.kind ||= "read"; fill(); } else { d.steps = []; d.title = ""; } }
    else if (box === "c") d.cls = d.edit ? [+v] : d.cls.includes(+v) ? d.cls.filter(c => c !== +v) : [...d.cls, +v].sort((x, y) => x - y);
    else if (box === "l") { d.l = +v; d.kind ||= "read"; word = ""; fill(); }
    else if (box === "k") { d.kind = v; fill(); }
    else if (box === "tabs") { tab = v; word = ""; }
    else if (t.up) { const i = +t.up; [d.steps[i - 1], d.steps[i]] = [d.steps[i], d.steps[i - 1]]; }
    else if (t.dn) { const i = +t.dn; [d.steps[i + 1], d.steps[i]] = [d.steps[i], d.steps[i + 1]]; }
    else if (t.rm) d.steps.splice(+t.rm, 1);
    else if (t.add) { d.steps.push({ app: tab, ref: t.add, title: t.t, min: APPS[tab].min }); T.toast(`${d.steps.length}번 활동으로 넣었어요.`); }
    else if (b.id === "open" || b.id === "keep") return store(b.id === "open");
    else return;
    T.keep(drawMaker);
  };
}
function store(now) {
  const d = draft;
  if (!d.cls.length) return T.toast("어느 반인지 골라 주세요.");
  if (!d.steps.length) return T.toast("활동을 하나 이상 넣어 주세요.");
  if (!d.title.trim()) { T.$("#title").focus(); return T.toast("수업 이름을 적어 주세요."); }
  T.run(async () => {
    const ids = await api.save({ id: d.edit || undefined, year: d.year, classes: d.cls.map(n => [d.g, n]), title: d.title, note: d.note, steps: d.steps });
    draft = null; await load();
    if (now && ids.length === 1) return les(ids[0]);
    T.toast(ids.length > 1 ? `${ids.length}개 반에 준비해 두었어요. 수업 때 반마다 열어 주세요.` : "준비한 수업에 넣었어요."); location.hash = "#/teacher";
  }).then(x => { if (x) { location.hash = "#/teacher"; openLesson(x); } });
}

/* ---------- 현황 ---------- */
let B = null;
async function board(id, me) {
  if (!B || B.id !== id) { B = null; filter = "all"; loading("현황을 불러오고 있어요…"); }
  const x = await api.board(id); if (me !== turn) return;
  B = x; drawBoard(); tick(id, me, async () => { B = await api.board(id); if (me === turn) T.keep(drawBoard); });
}
/* 열린 수업만, 화면을 보고 있을 때만 10초마다 새로 물어요 */
function tick(id, me, job) {
  clearTimeout(timer);
  timer = setTimeout(async () => { if (me !== turn) return; if (!document.hidden && !document.querySelector("dialog[open]")) { try { await job(); } catch (e) { console.warn(e.cause || e); if (me === turn) T.$("#late")?.removeAttribute("hidden"); } } if (me === turn && (B || W || {}).open !== false) tick(id, me, job); }, EVERY);
}
const hm = t => t ? new Date(t).toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" }) : "";
function drawBoard() {
  const { esc, ic, main, fin } = T, L = B, n = L.steps.length, S = L.students, size = S.length;
  const got = s => L.steps.filter((x, k) => fin(s.marks[k + 1])).length, kind = s => { const k = got(s); return k === n ? "fin" : Object.keys(s.marks).length ? "ing" : "no"; };
  const cnt = { all: size, no: 0, ing: 0, fin: 0 }; S.forEach(s => cnt[kind(s)]++);
  const cell = (s, i, k) => { const m = s.marks[k + 1], a = `type="button" data-c="${i},${k}" data-k="c${i},${k}"`; return !m ? `<button ${a} class="cell no" aria-label="${esc(s.name)} ${k + 1}번 아직 안 함">아직</button>` : !fin(m) ? `<button ${a} class="cell open" title="${hm(m.opened)}에 열었어요">하는 중</button>` : `<button ${a} class="cell ${m.via === "auto" ? "done" : "self"}" title="${hm(m.done)}에 마쳤어요">${ic("check")}${esc(T.result(L.steps[k], m))}</button>`; };
  main.innerHTML = `<div class="head"><div><h1>${T.cls(L)}</h1><p>${esc(L.title)}${L.open ? "" : ` · ${T.day(L.day)}에 마친 수업`}</p></div><div class="row"><a class="btn quiet" href="#/teacher">${ic("back")}목록으로</a>${L.state === "draft" ? "" : `<a class="btn" href="#/l/${L.id}">학생 화면</a>`}${L.open ? `<a class="btn navy" href="#/teacher/wall/${L.id}">칠판에 띄우기</a><button type="button" class="btn" id="end">수업 마치기</button>` : L.day === new Date(Date.parse(L.now) + 324e5).toISOString().slice(0, 10) ? '<button type="button" class="btn" id="reopen">다시 열기</button>' : ""}</div></div>
  <ol class="steps3" style="--n:${n}">${L.steps.map((x, k) => { const c = S.filter(s => fin(s.marks[k + 1])).length; return `<li class="card"><div>${T.appTag(x.app)}<h3><span class="kn">${k + 1}</span>${esc(x.title)}</h3></div><div class="num"><b>${c}</b> / ${size}명</div><div class="bar"><i style="width:${size ? c / size * 100 : 0}%"></i></div></li>`; }).join("")}</ol>
  <div class="tools"><div class="chips" data-box="f">${[["all", "모두"], ["no", "아직 안 들어옴"], ["ing", "하는 중"], ["fin", "모두 마침"]].map(([k, t]) => `<button type="button" class="chip" data-v="${k}" data-k="f${k}" aria-pressed="${k === filter}">${t} <span class="num">${cnt[k]}</span></button>`).join("")}</div><button type="button" class="btn end" id="now">${ic("redo")}새로 확인</button></div>
  <p class="note" id="late" hidden>새 기록을 불러오지 못하고 있어요. 인터넷을 확인해 주세요.</p>
  <div class="scroll" tabindex="0" role="region" aria-label="학생별 현황"><table class="board"><thead><tr><th>번호</th><th>이름 <span>별명</span></th>${L.steps.map((x, k) => `<th class="c">${k + 1}번</th>`).join("")}</tr></thead><tbody>${S.map((s, i) => filter === "all" || filter === kind(s) ? `<tr><td class="num">${s.no ?? ""}</td><td class="nm">${esc(s.name)}<small>${esc(s.nick)}</small></td>${L.steps.map((x, k) => `<td class="c">${cell(s, i, k)}</td>`).join("")}</tr>` : "").join("")}</tbody></table>${cnt[filter] ? "" : `<p class="muted none">${size ? "여기에 해당하는 학생이 없어요." : "이 반의 명단이 아직 없어요. 학생이 들어오면 여기에 나와요."}</p>`}</div>
  <div class="legend"><span><i class="a"></i>앱에 남은 기록으로 확인함</span><span><i class="b"></i>학생이나 선생님이 직접 표시함</span><span><i class="c"></i>앱을 열고 하는 중</span></div>
  <p class="small muted">칸을 누르면 직접 표시하거나 지울 수 있어요.${L.open ? " 10초마다 저절로 새로 확인해요." : ""} 수업을 연 뒤에 끝낸 것만 세요.</p>`;
  main.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const again = async () => { B = await api.board(L.id); T.keep(drawBoard); };
    if (b.parentElement.dataset.box === "f") { filter = b.dataset.v; return T.keep(drawBoard); }
    if (b.id === "now") return T.run(async () => { await again(); T.toast("새로 확인했어요."); });
    if (b.id === "end") return T.ask(`<h2>이 수업을 마칠까요?</h2><p>학생 첫 화면에서 내려가고 ‘지난 수업’으로 옮겨져요. 못 마친 학생은 지난 수업에서 이어서 할 수 있어요.</p>`, [["수업 마치기", () => T.run(async () => { await api.state(L.id, "closed"); B = null; location.hash = "#/teacher"; T.toast("수업을 마쳤어요."); }), "navy"], ["계속하기", null, "quiet"]]);
    if (b.id === "reopen") { B = null; return openLesson(L).then(() => show(L.id)); }
    if (b.dataset.c) {
      const [i, k] = b.dataset.c.split(",").map(Number), s = S[i], m = s.marks[k + 1], d = fin(m);
      const st = !m ? "아직 열지 않았어요." : !d ? `${hm(m.opened)}에 열고 하는 중이에요.` : m.via === "auto" ? `앱 기록으로 확인했어요 (${esc(T.result(L.steps[k], m))}). ${hm(m.done)}` : m.via === "self" ? `학생이 직접 끝냈다고 표시했어요. 앱 기록은 찾지 못했어요. ${hm(m.done)}` : `선생님이 표시했어요. ${hm(m.done)}`;
      const set = v => () => T.run(async () => { await api.mark(L.id, k + 1, s.email, v); await again(); });
      T.ask(`<h2>${s.no ?? ""}번 ${esc(s.name)}</h2><p>${k + 1}. ${esc(L.steps[k].title)}</p><p class="muted">${st}</p>${d && m.via === "auto" ? '<p class="small muted">지우면 이제부터 새로 끝낸 것만 다시 세요. 앱에 남은 기록은 지워지지 않아요.</p>' : ""}`, [d ? ["표시 지우기", set(false)] : ["끝냄으로 표시", set(true), "navy"], ["닫기", null, "quiet"]]);
    }
  };
}

/* ---------- 칠판: 사람 수만 나오고 이름은 서버에서도 오지 않아요 ---------- */
// https://tfellow.github.io/web/lesson/ 의 QR (29×29 칸, 한 줄에 16진수 하나)
const QR = "1fce557f,1043c841,174e565d,1756795d,17559f5d,104cd541,1fd5557f,9b100,18ed4918,1e146e36,1afb3850,1f166028,164ce561,1335ff73,1bfcf87c,b5f0b5,1149790c,1eac33f7,1dd9e269,173250f0,15d62bf7,11a518,1fdce35c,10599312,174f93f9,1744370d,17473efe,1056249d,1fd60efc";
let W = null;
async function wall(id, me) {
  if (!id || id === "now") { await load(); if (me !== turn) return; const o = data.lessons.filter(x => x.state === "open"); if (o.length === 1) return location.replace("#/teacher/wall/" + o[0].id); return location.replace("#/teacher"); }
  B = null; if (!W || W.id !== id) { W = null; loading("칠판 화면을 준비하고 있어요…"); }
  if (!data) await load();
  const x = await api.wall(id); if (me !== turn) return;
  W = x; drawWall(); tick(id, me, async () => { W = await api.wall(id); if (me === turn) T.keep(drawWall); });
}
function drawWall() {
  const { esc, ic, main } = T, L = W, rows = QR.split(",").map(h => parseInt(h, 16).toString(2).padStart(29, "0")), s = 29;
  document.body.toggleAttribute("data-wall", true);
  main.innerHTML = `<div class="row bar2"><a class="btn quiet" href="#/teacher/${L.id}">${ic("back")}현황으로</a><button type="button" class="btn quiet" id="full" data-k="full">${ic("full")}전체 화면</button></div>
  <div class="wall"><div><h1>${T.cls(L)}<br>오늘의 수업</h1>${L.note ? `<p class="say2">${esc(L.note)}</p>` : ""}<ol>${L.steps.map((x, k) => `<li><span class="n">${k + 1}</span><span>${esc(x.title)}<span class="k">${T.A(x.app).no}번 <span lang="en">${esc(T.A(x.app).name)}</span></span></span><span class="cnt num">${L.counts[k]}명 마침</span></li>`).join("")}</ol></div>
  <div class="qr"><svg viewBox="-2 -2 ${s + 4} ${s + 4}" shape-rendering="crispEdges" role="img" aria-label="오늘의 수업으로 들어가는 QR코드"><path fill="#211d43" d="${rows.map((r, y) => [...r].map((v, x) => v === "1" ? `M${x} ${y}h1v1h-1z` : "").join("")).join("")}"/></svg><p>QR을 찍거나 MYeVerse 첫 화면에서<br>‘오늘의 수업’을 눌러요</p></div></div>
  ${!L.open ? '<p class="note">마친 수업이에요. 학생 첫 화면에는 나오지 않아요.</p>' : data && !data.open ? '<p class="note">지금은 선생님만 볼 수 있어서, 학생이 QR로 들어와도 수업이 보이지 않아요.</p>' : ""}`;
  main.onclick = e => { if (e.target.closest("#full")) document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); };
}
window.TL_TEACHER = { show, stop };
})();
