// MY Teacher Hub · 배치 편집
// 앱 바로가기(Teacher Hub)와 첫 페이지(myeverse)의 카테고리 이름·순서와 앱 카드 위치를 바꿔요.
// 저장: Supabase mv_layouts (id 'hub' = 이 화면, 'front' = 첫 페이지). 저장은 교사(is_admin)만 돼요.
// 표 만들기: teacher/supabase_layouts.sql
// Teacher Hub 화면은 apps.js 가 그려요 (번호순 / 내 배치). 여기서 저장한 배치가 "내 배치"예요.
// 카드 정보는 HTML에서 읽어요. 그래서 새 앱 카드를 HTML에 넣으면 저장된 배치에 없어도 원래 칸에 저절로 나와요.

import { setLayout } from "./apps.js?v=1";

const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
const TOKEN_KEY = "sb-jkxdhyvnrvsiokbbbjtu-auth-token"; // hub.js 의 Supabase 로그인
const HUB_CACHE = "hub.layout.v1";
const ID_RE = /^[\w-]{1,40}$/;

const launcher = document.getElementById("launcher");
const links = launcher?.querySelector(".links");
const editorAt = document.getElementById("appsEditor"), sec = document.getElementById("apps");

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const newId = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function lget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function lset(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} }

// ---------------- Supabase (REST, hub.js 의 로그인을 그대로 써요) ----------------
function token() {
  const t = lget(TOKEN_KEY);
  if (t?.access_token && (!t.expires_at || t.expires_at * 1000 > Date.now() + 20000)) return t;
  return null;
}
async function fetchLayout(id) {
  const r = await fetch(`${SB_URL}/rest/v1/mv_layouts?id=eq.${id}&select=data,updated_at`, { headers: { apikey: SB_KEY }, cache: "no-store" });
  if (!r.ok) throw new Error(r.status === 404 ? "no-table" : "HTTP " + r.status);
  return (await r.json())[0] || null;
}
// 누구나 읽는 표라서 저장한 사람의 이메일은 보내지 않아요
async function saveLayout(id, data) {
  const t = token();
  if (!t) throw new Error("login");
  const r = await fetch(`${SB_URL}/rest/v1/mv_layouts?on_conflict=id`, {
    method: "POST",
    headers: { apikey: SB_KEY, Authorization: "Bearer " + t.access_token, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ id, data, updated_at: new Date().toISOString() }),
  });
  if (!r.ok) {
    const msg = await r.text().catch(() => "");
    throw new Error(r.status === 404 ? "no-table" : /row-level security|permission denied/i.test(msg) ? "not-admin" : "HTTP " + r.status);
  }
}
const errText = e => ({
  "login": "저장하려면 위쪽 연결 단추에서 학습 앱 기록에 선생님 계정으로 로그인해 주세요.",
  "not-admin": "이 계정은 교사(관리자) 계정이 아니라서 저장할 수 없어요.",
  "no-table": "배치를 저장할 표(mv_layouts)가 아직 없어요. teacher/supabase_layouts.sql 을 실행해 주세요.",
}[e.message] || "저장하지 못했어요: " + e.message);

// ---------------- Teacher Hub 앱 바로가기 ----------------
const lkId = el => (el.querySelector("a")?.getAttribute("href") || "").replace(/^(\.\.\/)+/, "").replace(/\/$/, "") || "home";
const hubEls = new Map();
function readHubDefault() {
  const groups = [];
  let g = null;
  for (const el of [...links.children]) {
    if (el.classList.contains("lk-group")) {
      const name = el.textContent.trim();
      g = { id: "d-" + groups.length, name, apps: [] };
      groups.push(g);
    } else if (el.classList.contains("lk")) {
      if (!g) { g = { id: "d-x", name: "기타", apps: [] }; groups.push(g); }
      const id = lkId(el);
      if (hubEls.has(id)) continue;
      hubEls.set(id, el);
      el.dataset.lid = id;
      g.apps.push(id);
    }
  }
  return { v: 1, groups };
}
// 기본 칸 id 는 HTML 순서(d-0, d-1 …)지만, 이름으로도 맞춰 봐요 (HTML 에 칸이 끼어들어도 안 섞이게)
// 2026-12-26에 기본 칸이 앱 번호 분류로 바뀌었어요. 그전에 저장한 배치에는 예전 이름이 남아 있어서 이어 줘요.
const OLD = { "매일 · 나": "문법 · 쓰기 · 말하기", "읽기 · 교과서": "읽기", "단어 · 게임": "단어 · 게임", "문법": "문법 · 쓰기 · 말하기", "말하기 · 쓰기": "문법 · 쓰기 · 말하기",
  "레벨 · 기초": "읽기", "다른 교과": "읽기", "퀴즈 · 퍼즐": "퀴즈", "학급": "수업 도구", "교사 도구": "수업 도구", "사이트": "수업 도구" };
function normHub(lay, def) {
  if (!lay || !Array.isArray(lay.groups)) return clone(def);
  const seen = new Set();
  const groups = lay.groups.filter(g => g && ID_RE.test(g.id)).map(g => ({
    id: g.id, name: String(g.name || "").trim() || "이름 없음", src: g.src || null,
    apps: (Array.isArray(g.apps) ? g.apps : []).filter(a => hubEls.has(a) && !seen.has(a) && seen.add(a)),
  }));
  for (const dg of def.groups) for (const a of dg.apps) {
    if (seen.has(a)) continue;
    seen.add(a);
    let tg = groups.find(g => g.src === dg.name) || groups.find(g => g.src && g.src === OLD[dg.name]) || groups.find(g => g.id === dg.id && !g.src);
    if (!tg) {
      tg = { id: "n" + dg.id, name: dg.name, src: dg.name, apps: [] }; groups.push(tg);
    }
    tg.apps.push(a);
  }
  return { v: 1, groups };
}
function applyHub(m) { setLayout(m); }
function hubItem(id) {
  const el = hubEls.get(id);
  return { name: (el.dataset.no ? el.dataset.no + " · " : "") + (el.querySelector("a")?.textContent.trim().replace(/^\p{Extended_Pictographic}\S*\s+/u, "") || id), sub: el.querySelector(".small")?.textContent.trim() || "" };
}

// ---------------- 첫 페이지 (myeverse/index.html 을 읽어서) ----------------
const ownText = h => h ? [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim() : "";
let frontDef = null; // { sections: [{key, role, title, groups:[{id,name,desc,topic,apps}]}], items: Map(role:id → {name,sub,img}) }
async function readFrontDefault() {
  if (frontDef) return frontDef;
  const html = await (await fetch("../myeverse/index.html", { cache: "no-cache" })).text();
  const doc = new DOMParser().parseFromString(html, "text/html");
  const base = new URL("../myeverse/", location.href);
  const sections = [], items = new Map();
  doc.querySelectorAll("[data-domain-section]").forEach(sec => {
    const s = { key: sec.dataset.domainSection, role: sec.dataset.role, title: sec.querySelector(".domain-heading h3")?.textContent.trim() || sec.dataset.domainSection, groups: [] };
    sec.querySelectorAll(".app-group").forEach(gr => {
      const cards = [...gr.querySelectorAll(".app-card")];
      const g = { id: gr.dataset.group, name: ownText(gr.querySelector(".group-heading h4")) || gr.dataset.group,
        desc: gr.querySelector(".group-heading p")?.textContent.trim() || "", topic: cards[0]?.dataset.topic || gr.dataset.group, apps: [] };
      cards.forEach(c => {
        const id = c.dataset.app, key = s.role + ":" + id;
        if (items.has(key)) return;
        const img = c.querySelector("img.app-art");
        items.set(key, { name: (c.dataset.no ? c.dataset.no + " · " : "") + (c.querySelector("h5")?.textContent.trim() || id), sub: c.querySelector(".app-subtitle")?.textContent.trim() || "",
          img: img ? new URL(img.getAttribute("src"), base).href : "" });
        g.apps.push(id);
      });
      s.groups.push(g);
    });
    sections.push(s);
  });
  frontDef = { sections, items };
  return frontDef;
}
// 저장된 배치 + 지금 HTML → 편집할 배치 (없어진 앱은 빼고, 새 앱은 원래 칸에)
function normFront(lay, def) {
  const out = { v: 2, sections: {} };
  if (lay?.v !== 2) lay = null; // v1은 앱 번호 분류가 생기기 전(2026-12-23)의 배치라서 쓰지 않아요
  const seen = {}; // role → Set
  const has = (role, a) => def.items.has(role + ":" + a);
  for (const s of def.sections) {
    const spec = lay?.sections?.[s.key];
    seen[s.role] ||= new Set();
    if (!Array.isArray(spec)) { out.sections[s.key] = null; continue; }
    out.sections[s.key] = spec.filter(g => g && ID_RE.test(g.id)).map(g => ({
      id: g.id, name: String(g.name || "").trim() || "이름 없음", desc: typeof g.desc === "string" ? g.desc : "",
      topic: ID_RE.test(g.topic || "") ? g.topic : g.id,
      apps: (Array.isArray(g.apps) ? g.apps : []).filter(a => has(s.role, a) && !seen[s.role].has(a) && seen[s.role].add(a)),
    }));
  }
  for (const s of def.sections) {
    if (!out.sections[s.key]) { // 저장된 적 없는 영역은 HTML 그대로
      out.sections[s.key] = s.groups.map(g => ({ ...clone(g), apps: g.apps.filter(a => !seen[s.role].has(a)) }));
      out.sections[s.key].forEach(g => g.apps.forEach(a => seen[s.role].add(a)));
    }
  }
  for (const s of def.sections) for (const dg of s.groups) for (const a of dg.apps) {
    if (seen[s.role].has(a)) continue;
    seen[s.role].add(a);
    let tg = null;
    for (const k in out.sections) { tg = out.sections[k].find(g => g.id === dg.id); if (tg) break; }
    if (!tg) {
      const list = out.sections[s.key];
      tg = list.find(g => g.id === "new-" + s.key);
      if (!tg) { tg = { id: "new-" + s.key, name: "새로 추가된 앱", desc: "", topic: "new-" + s.key, apps: [] }; list.push(tg); }
    }
    tg.apps.push(a);
  }
  return out;
}

// ---------------- 편집 화면 ----------------
let ui = null;          // 편집 상자
let target = "hub";     // 'hub' | 'front'
let dirty = false;
let hubModel = null;    // 지금 적용된 Hub 배치
let HUB_DEFAULT = null;

function chipHtml(id, info) {
  return `<div class="lyo-chip" data-id="${esc(id)}" title="끌어서 옮겨요">${info.img ? `<img src="${esc(info.img)}" alt="" loading="lazy">` : ""}<span class="lyo-cn">${esc(info.name)}</span>${info.sub ? `<span class="lyo-cs">${esc(info.sub)}</span>` : ""}</div>`;
}
function groupHtml(g, scope, info, front) {
  return `<div class="lyo-group" data-gid="${esc(g.id)}" data-topic="${esc(g.topic || "")}">
    <div class="lyo-ghead">
      <input class="lyo-name" value="${esc(g.name)}" maxlength="30" aria-label="카테고리 이름">
      ${front ? `<input class="lyo-desc" value="${esc(g.desc || "")}" maxlength="80" placeholder="설명 (첫 페이지 카테고리 아래에 보여요)" aria-label="카테고리 설명">` : ""}
      <span class="lyo-gbtns"><button type="button" class="btn sm" data-act="up" title="위로">↑</button><button type="button" class="btn sm" data-act="down" title="아래로">↓</button><button type="button" class="btn sm" data-act="del" title="카테고리 지우기">✕</button></span>
    </div>
    <div class="lyo-grid" data-scope="${scope}">${g.apps.map(a => chipHtml(a, info(a))).join("")}</div>
  </div>`;
}
function renderBoard(model) {
  const board = ui.querySelector(".lyo-board");
  if (target === "hub") {
    board.innerHTML = `<div class="lyo-sec" data-sec="hub"><div class="lyo-groups">${model.groups.map(g => groupHtml(g, "hub", hubItem, false)).join("")}</div>
      <button type="button" class="btn sm lyo-add" data-act="add">＋ 카테고리 추가</button></div>`;
  } else {
    const def = frontDef;
    const roleName = { student: "학생용", teacher: "교사용" };
    board.innerHTML = def.sections.map(s => `<div class="lyo-sec" data-sec="${esc(s.key)}">
      <h3 class="lyo-st">${esc(s.title)} <span class="small muted">· ${roleName[s.role] || s.role} 영역</span></h3>
      <div class="lyo-groups">${model.sections[s.key].map(g => groupHtml(g, s.role, a => def.items.get(s.role + ":" + a) || { name: a }, true)).join("")}</div>
      <button type="button" class="btn sm lyo-add" data-act="add">＋ 카테고리 추가</button></div>`).join("");
  }
  dirty = false;
  status("");
}
function collect() {
  const groupOf = el => ({
    id: el.dataset.gid,
    name: el.querySelector(".lyo-name").value.trim() || "이름 없음",
    apps: [...el.querySelectorAll(".lyo-chip:not(.lyo-ph)")].map(c => c.dataset.id),
  });
  const board = ui.querySelector(".lyo-board");
  if (target === "hub") {
    const def = new Map(HUB_DEFAULT.groups.map(g => [g.id, g.name]));
    return { v: 1, groups: [...board.querySelectorAll(".lyo-group")].map(el => {
      const g = groupOf(el);
      const src = hubModel.groups.find(x => x.id === g.id)?.src || def.get(g.id) || null; // 기본 칸이면 원래 이름을 기억
      return src ? { ...g, src } : g;
    }) };
  }
  const out = { v: 2, sections: {} };
  board.querySelectorAll(".lyo-sec").forEach(sec => {
    out.sections[sec.dataset.sec] = [...sec.querySelectorAll(".lyo-group")].map(el => ({
      ...groupOf(el), desc: el.querySelector(".lyo-desc")?.value.trim() || "", topic: el.dataset.topic || el.dataset.gid,
    }));
  });
  return out;
}
function status(msg, kind) {
  const el = ui.querySelector(".lyo-status");
  el.textContent = msg;
  el.className = "lyo-status small" + (kind ? " " + kind : "");
}

async function loadTarget(t) {
  target = t;
  ui.querySelectorAll("[data-target]").forEach(b => b.classList.toggle("on", b.dataset.target === t));
  ui.querySelector(".lyo-front-link").classList.toggle("hidden", t !== "front");
  const board = ui.querySelector(".lyo-board");
  if (t === "hub") { renderBoard(clone(hubModel)); return; }
  board.innerHTML = `<p class="muted small">첫 페이지 카드를 불러오고 있어요…</p>`;
  try {
    const def = await readFrontDefault();
    let saved = null;
    try { saved = (await fetchLayout("front"))?.data || null; } catch (e) { if (e.message !== "no-table") throw e; }
    if (target !== "front") return;
    renderBoard(normFront(saved, def));
    if (!saved) status("아직 저장한 첫 페이지 배치가 없어요. 지금 모습 그대로예요.");
  } catch (e) {
    board.innerHTML = `<p class="small" style="color:var(--warn)">첫 페이지를 불러오지 못했어요 (${esc(e.message)}).</p>`;
  }
}

function openEditor() {
  if (ui) return;
  ui = document.createElement("div");
  ui.className = "lyo";
  ui.innerHTML = `
    <div class="lyo-bar">
      <div class="lyo-seg" role="group" aria-label="편집할 곳"><button type="button" data-target="hub">Teacher Hub</button><button type="button" data-target="front">첫 페이지</button></div>
      <a class="lyo-front-link small hidden" href="../myeverse/" target="_blank" rel="noopener">첫 페이지 열기 ↗</a>
      <span class="lyo-sp"></span>
      <button type="button" class="btn sm" data-act="reset">기본 배치로</button>
      <button type="button" class="btn sm" data-act="cancel">닫기</button>
      <button type="button" class="btn sm main" data-act="save">저장</button>
    </div>
    <p class="small muted lyo-help">카드를 끌어서 다른 칸이나 다른 순서로 옮겨요 (손가락으로도 돼요). 카테고리 이름은 눌러서 고치고, ↑↓로 순서를 바꿔요. 빈 카테고리는 화면에 안 보여요.</p>
    <div class="lyo-status small"></div>
    <div class="lyo-board"></div>`;
  sec.classList.add("editing");
  editorAt.append(ui);
  ui.addEventListener("click", onClick);
  ui.addEventListener("input", () => { dirty = true; });
  ui.addEventListener("pointerdown", onDown);
  loadTarget("hub");
}
function closeEditor() {
  if (!ui) return;
  ui.remove();
  ui = null;
  sec.classList.remove("editing");
  applyHub(hubModel);
}
const leaveOk = () => !dirty || confirm("저장하지 않은 바꾼 내용이 있어요. 버릴까요?");

async function onClick(e) {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.target) {
    if (b.dataset.target !== target && leaveOk()) loadTarget(b.dataset.target);
    return;
  }
  const act = b.dataset.act;
  const group = b.closest(".lyo-group");
  if (act === "up" || act === "down") {
    const sib = act === "up" ? group.previousElementSibling : group.nextElementSibling;
    if (sib) { act === "up" ? sib.before(group) : sib.after(group); dirty = true; b.focus(); }
  } else if (act === "del") {
    const n = group.querySelectorAll(".lyo-chip").length;
    const to = group.previousElementSibling || group.nextElementSibling;
    const name = group.querySelector(".lyo-name").value.trim() || "이 카테고리";
    if (n && !to) { alert("카드가 있는 마지막 카테고리는 지울 수 없어요."); return; }
    if (n && !confirm(`"${name}"을(를) 지울까요? 안에 있는 카드 ${n}개는 ${to === group.previousElementSibling ? "바로 위" : "바로 아래"} 카테고리로 옮겨요.`)) return;
    if (n) to.querySelector(".lyo-grid").append(...group.querySelectorAll(".lyo-chip"));
    group.remove();
    dirty = true;
  } else if (act === "add") {
    const sec = b.closest(".lyo-sec");
    const scope = target === "hub" ? "hub" : frontDef.sections.find(s => s.key === sec.dataset.sec).role;
    const id = newId();
    sec.querySelector(".lyo-groups").insertAdjacentHTML("beforeend", groupHtml({ id, name: "새 카테고리", desc: "", topic: id, apps: [] }, scope, null, target === "front"));
    const inp = sec.querySelector(`.lyo-group[data-gid="${id}"] .lyo-name`);
    inp.focus(); inp.select();
    dirty = true;
  } else if (act === "reset") {
    if (!confirm("처음(HTML) 배치로 되돌릴까요? 저장을 눌러야 적용돼요.")) return;
    renderBoard(target === "hub" ? clone(HUB_DEFAULT) : normFront(null, frontDef));
    dirty = true;
    status("기본 배치를 불러왔어요. 저장을 눌러야 적용돼요.");
  } else if (act === "cancel") {
    if (leaveOk()) closeEditor();
  } else if (act === "save") {
    const data = collect();
    b.disabled = true;
    status("저장하고 있어요…");
    try {
      if (target === "hub") {
        hubModel = normHub(data, HUB_DEFAULT);
        lset(HUB_CACHE, hubModel);
        applyHub(hubModel);
        dirty = false; // 이 브라우저에는 바로 적용돼요
        await saveLayout("hub", hubModel);
        status("저장했어요. 다른 컴퓨터의 Teacher Hub에도 적용돼요.", "ok");
      } else {
        await saveLayout("front", data);
        status("저장했어요. 첫 페이지를 새로고침하면 바뀐 배치가 보여요.", "ok");
      }
      dirty = false;
    } catch (err) {
      status(errText(err) + (target === "hub" ? " (이 브라우저에는 적용해 두었어요)" : ""), "err");
    } finally { b.disabled = false; }
  }
}

// ---------------- 끌어서 옮기기 (마우스·터치 모두 pointer 이벤트) ----------------
let drag = null;
function onDown(e) {
  const chip = e.target.closest(".lyo-chip");
  if (!chip || e.button > 0) return;
  drag = { chip, pid: e.pointerId, x0: e.clientX, y0: e.clientY, started: false };
}
function startDrag(e) {
  const c = drag.chip, r = c.getBoundingClientRect();
  drag.started = true;
  drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top;
  drag.scope = c.parentElement.dataset.scope;
  drag.ph = document.createElement("div");
  drag.ph.className = "lyo-chip lyo-ph";
  drag.ph.style.height = r.height + "px";
  c.after(drag.ph);
  Object.assign(c.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", zIndex: 1000, pointerEvents: "none" });
  c.classList.add("lyo-dragging");
  document.body.classList.add("lyo-noselect");
  ui.querySelectorAll(`.lyo-grid[data-scope="${drag.scope}"]`).forEach(g => g.classList.add("lyo-target"));
}
function place(e) {
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const grid = el?.closest(".lyo-grid") || el?.closest(".lyo-group")?.querySelector(".lyo-grid");
  if (!grid || grid.dataset.scope !== drag.scope || !ui.contains(grid)) return;
  const chips = [...grid.querySelectorAll(".lyo-chip:not(.lyo-ph)")].filter(c => c !== drag.chip);
  if (!chips.length) { grid.append(drag.ph); return; }
  let best = null, bd = Infinity;
  for (const c of chips) {
    const r = c.getBoundingClientRect();
    const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    if (d < bd) { bd = d; best = { c, r }; }
  }
  const { c, r } = best;
  const after = e.clientY > r.bottom || (e.clientY >= r.top && e.clientX > r.left + r.width / 2);
  if (after) { if (c.nextElementSibling !== drag.ph) c.after(drag.ph); }
  else if (c.previousElementSibling !== drag.ph) c.before(drag.ph);
}
window.addEventListener("pointermove", e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.started) {
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
    startDrag(e);
  }
  e.preventDefault();
  drag.chip.style.left = e.clientX - drag.dx + "px";
  drag.chip.style.top = e.clientY - drag.dy + "px";
  place(e);
  const edge = 70;
  if (e.clientY < edge) window.scrollBy(0, -14);
  else if (e.clientY > innerHeight - edge) window.scrollBy(0, 14);
}, { passive: false });
function endDrag() {
  if (!drag) return;
  if (drag.started) {
    const c = drag.chip;
    drag.ph.replaceWith(c);
    c.removeAttribute("style");
    c.classList.remove("lyo-dragging");
    document.body.classList.remove("lyo-noselect");
    ui?.querySelectorAll(".lyo-target").forEach(g => g.classList.remove("lyo-target"));
    dirty = true;
  }
  drag = null;
}
window.addEventListener("pointerup", endDrag);
window.addEventListener("pointercancel", endDrag);

// ---------------- 시작 ----------------
if (launcher && links) {
  HUB_DEFAULT = readHubDefault();
  hubModel = normHub(lget(HUB_CACHE), HUB_DEFAULT);
  applyHub(hubModel);
  // 다른 컴퓨터에서 바꾼 배치를 받아요
  fetchLayout("hub").then(row => {
    if (!row?.data) return;
    const m = normHub(row.data, HUB_DEFAULT);
    if (JSON.stringify(m) === JSON.stringify(hubModel)) return;
    hubModel = m;
    lset(HUB_CACHE, m);
    if (!ui) applyHub(m);
  }).catch(() => {});

  document.getElementById("btnLayout").addEventListener("click", () => { ui ? (leaveOk() && closeEditor()) : openEditor(); });
  window.addEventListener("beforeunload", e => { if (ui && dirty) { e.preventDefault(); e.returnValue = ""; } });
}
