// MY Teacher Hub · 앱 목록
// 원본은 index.html 의 #launcher 안에 있는 목록(.lk)이에요. 이 파일은 그 목록을 읽어 화면을 그리기만 해요.
//   번호순  : 앱 번호의 십의 자리 분류 (첫 페이지·사이드 메뉴와 같은 번호와 순서)
//   내 배치 : 선생님이 [배치 편집]으로 저장한 분류와 순서 (layout.js 가 알려 줘요)
// 즐겨찾기(hub.favs)와 최근에 연 앱(hub.recent)은 이 기기(브라우저)에만 기억해요.

const $ = s => document.querySelector(s);
export const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const svg = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;

const SITE = "https://tfellow.github.io/web/teacher/"; // QR 주소는 늘 실제 사이트 주소로
const ART = "../myeverse/assets/";
export const appId = href => (href || "").replace(/^(\.\.\/)+/, "").replace(/\/$/, "") || "home"; // 저장된 배치와 같은 이름 (바꾸지 않기)

// ---------- 목록 읽기 ----------
export const BANDS = [];              // {id, name, apps:[id]}
export const LIST = new Map();        // id → {id, no, name, icon, sub, tag, art, main, teacher, student, mainLabel, go}
{
  let band = null;
  for (const el of document.querySelectorAll("#launcher .links > *")) {
    if (el.classList.contains("lk-group")) { band = { id: el.dataset.band || "x", name: el.textContent.trim(), apps: [] }; BANDS.push(band); continue; }
    const a = el.querySelector("a"); if (!a) continue;
    const main = a.getAttribute("href"), id = appId(main);
    if (LIST.has(id)) continue;
    const m = a.textContent.trim().match(/^(\p{Extended_Pictographic}\S*)\s+(.*)$/u);
    const teacher = el.querySelector("a.sub:not(.st)")?.getAttribute("href") || "", student = el.querySelector("a.st")?.getAttribute("href") || "";
    const label = el.dataset.main || "";
    LIST.set(id, {
      id, no: el.dataset.no || "", tag: el.dataset.tag || "", icon: m ? m[1] : "", name: m ? m[2] : a.textContent.trim(),
      sub: el.querySelector(".small")?.textContent.trim() || "", art: el.dataset.art ? ART + el.dataset.art : "",
      main, teacher, student: student || (teacher && main !== teacher && !label ? main : ""), mainLabel: label,
      go: label ? main : teacher || main, band: band?.id,
    });
    band?.apps.push(id);
  }
}
const byFolder = new Map([...LIST.values()].map(a => [a.id.split("/#")[0].replace(/\/teacher\.html$/, ""), a]));
// 학생 기록에 쓰는 앱(hub.js 의 APPS, url "../app/")의 번호
export const noOf = url => byFolder.get(appId(url))?.no || "";
export const appOf = url => byFolder.get(appId(url)) || null;

// ---------- 즐겨찾기 · 최근 ----------
const FIRST = ["class123", "classtoday/teacher.html", "quizbattle/teacher.html", "daily/#/teacher", "app", "textbook"];
let favs = load("hub.favs", null) || FIRST;
export const isFav = id => favs.includes(id);
function toggleFav(id) {
  favs = isFav(id) ? favs.filter(x => x !== id) : [...favs, id];
  save("hub.favs", favs);
}
const recent = () => load("hub.recent", []).filter(id => LIST.has(id));
function opened(id) { save("hub.recent", [id, ...recent().filter(x => x !== id)].slice(0, 12)); }

// ---------- 카드 ----------
const link = (href, label, cls) => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
export const numTile = (a, tag = "span") => {
  const t = a.no || a.tag;
  return t ? `<${tag} class="no">${esc(t)}</${tag}>` : `<${tag} class="no em">${a.icon || "·"}</${tag}>`;
};
function row(a) {
  const btns = [];
  if (a.mainLabel) btns.push(link(a.main, esc(a.mainLabel), "go"));
  if (a.teacher) btns.push(link(a.teacher, "교사", "go"));
  if (a.student) btns.push(link(a.student, "학생", "go st"));
  if (!btns.length) btns.push(link(a.main, "열기", "go"));
  return `<article class="app" data-id="${esc(a.id)}">
    <button type="button" class="no${a.no || a.tag ? "" : " em"}" data-qr="${esc(a.id)}" title="QR코드 크게 보기" aria-label="${esc(a.name)} QR코드 크게 보기"><b>${esc(a.no || a.tag) || a.icon}</b>${svg("qr")}</button>
    <a class="app-t" href="${esc(a.go)}" target="_blank" rel="noopener"><b>${esc(a.name).replace(/\S+-\S+/g, '<span class="nb">$&</span>')}</b><small>${esc(a.sub)}</small></a>
    <span class="app-b">${btns.join("")}</span>
    <button type="button" class="fav" data-fav="${esc(a.id)}" aria-pressed="${isFav(a.id)}" title="자주 쓰는 앱" aria-label="${esc(a.name)} 자주 쓰는 앱에 넣기">${svg("star")}</button>
  </article>`;
}

// ---------- 앱 목록 화면 ----------
let mode = load("hub.appsMode", "no"), band = "", q = "", my = null; // my = 저장된 배치 {groups:[{id,name,apps}]}
export function setLayout(m) { my = m; draw(); }
export function match(a, s) {
  s = s.trim().toLowerCase(); if (!s) return true;
  if (/^\d+$/.test(s)) return a.no.startsWith(s);
  const t = (a.name + " " + a.sub + " " + a.id + " " + (BANDS.find(b => b.id === a.band)?.name || "")).toLowerCase();
  return s.split(/\s+/).every(w => t.includes(w)) || t.replace(/\s/g, "").includes(s.replace(/\s/g, ""));
}
const groupsNow = () => mode === "my" && my ? my.groups.map(g => ({ id: g.id, name: g.name, band: "", apps: g.apps })) : BANDS.map(b => ({ ...b, band: b.id }));
function draw() {
  const board = $("#appsBoard"); if (!board) return;
  document.querySelectorAll("#appsMode button").forEach(b => { b.classList.toggle("on", b.dataset.mode === mode); b.setAttribute("aria-pressed", b.dataset.mode === mode); });
  const groups = groupsNow();
  if (band && band !== "fav" && !groups.some(g => g.id === band)) band = "";
  $("#appBands").innerHTML = [["", "전체"], ["fav", "자주 쓰는 앱"], ...groups.filter(g => g.apps.length).map(g => [g.id, g.name])]
    .map(([id, n]) => `<button type="button" data-band="${esc(id)}" class="${id === band ? "on" : ""}" aria-pressed="${id === band}">${esc(n)}</button>`).join("");
  const sec = (name, no, ids) => {
    const apps = ids.map(id => LIST.get(id)).filter(a => a && match(a, q));
    return apps.length ? `<section class="band"><h3>${no ? `<i>${no}</i>` : ""}${esc(name)}<small>${apps.length}</small></h3><div class="app-grid">${apps.map(row).join("")}</div></section>` : "";
  };
  const html = band === "fav" ? sec("자주 쓰는 앱", "", favs)
    : groups.filter(g => !band || g.id === band).map(g => sec(g.name, /^\d+$/.test(g.band) ? (g.band === "1" ? "1" : g.band) + "번대" : "", g.apps)).join("");
  board.innerHTML = html || `<p class="empty">${q ? `"${esc(q)}"에 맞는 앱이 없어요.` : "별을 눌러 자주 쓰는 앱을 모아 보세요."}</p>`;
}

// ---------- 홈의 빠른 줄 ----------
export function quickRow() {
  const f = favs.map(id => LIST.get(id)).filter(Boolean), r = recent().filter(id => !isFav(id)).slice(0, 4).map(id => LIST.get(id));
  const tile = a => `<a class="q" href="${esc(a.go)}" target="_blank" rel="noopener" data-open="${esc(a.id)}" title="${esc(a.sub)}">
    <span class="q-art">${a.art ? `<img src="${esc(a.art)}" alt="" loading="lazy" width="72" height="72">` : `<em>${a.icon}</em>`}${a.no ? `<b>${a.no}</b>` : ""}</span><span class="q-n">${esc(a.name.replace(/^MY /, ""))}</span></a>`;
  return `<div class="quick" role="group" aria-label="자주 쓰는 앱">${f.map(tile).join("")}${r.length ? `<span class="q-sep">최근</span>${r.map(tile).join("")}` : ""}
    <button type="button" class="q more" data-tab="apps"><span class="q-art">${svg("apps")}</span><span class="q-n">모두 보기</span></button></div>`;
}

// ---------- QR ----------
export async function showQr(id) {
  const a = LIST.get(id), box = $("#qrBox"); if (!a) return;
  const url = new URL(a.student || a.main, SITE).href;
  let matrix;
  try { ({ matrix } = (await import("../qr/qr-engine.js?v=1")).encode(url, { level: "L" })); }
  catch { alert("QR코드를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."); return; }
  const n = matrix.length + 8;
  box.innerHTML = `<div class="box-h"><h2 id="qrT">${numTile(a)}${esc(a.name)}</h2><button type="button" class="ico" data-close aria-label="닫기">${svg("x")}</button></div>
    <svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(a.name)} QR코드"><path shape-rendering="crispEdges" d="${matrix.flatMap((r, y) => r.map((on, x) => on ? `M${x + 4} ${y + 4}h1v1h-1z` : "")).join("")}"/></svg>
    <p>${esc(url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</p>`;
  if (!box.open) box.showModal();
}

// ---------- 누르기 ----------
document.addEventListener("click", e => {
  const qr = e.target.closest("[data-qr]"); if (qr) return showQr(qr.dataset.qr);
  const fv = e.target.closest("[data-fav]");
  if (fv) { toggleFav(fv.dataset.fav); if (band === "fav") draw(); else document.querySelectorAll(`[data-fav="${CSS.escape(fv.dataset.fav)}"]`).forEach(b => b.setAttribute("aria-pressed", isFav(fv.dataset.fav))); return; }
  const a = e.target.closest(".app a[href], [data-open]"); if (a) opened(a.dataset.open || a.closest(".app").dataset.id);
});
$("#appsMode").onclick = e => { const b = e.target.closest("[data-mode]"); if (!b) return; mode = b.dataset.mode; band = ""; save("hub.appsMode", mode); draw(); };
$("#appBands").onclick = e => { const b = e.target.closest("[data-band]"); if (!b) return; band = b.dataset.band; draw(); };
$("#appQ").oninput = e => { q = e.target.value; if (q) band = ""; draw(); };
$("#appQ").onkeydown = e => { if (e.key === "Enter") $("#appsBoard .app-t")?.click(); };
draw();
