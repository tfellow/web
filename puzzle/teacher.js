/* MY Puzzle Lab · 교사 화면 #/teacher (Claude)
 * 관리자만: 학생별 기록(푼 수·정답률·별·최근), 학년·반 필터, 유형×레벨 정답률(난이도 점검), CSV, 설정(학교 밖 계정 허용).
 * 학년·반·번호는 학교 이메일 9자리(입학연도4+학년1+반2+번호2)를 먼저 따르고, 모르면 독서 여권 명단(roster)을 써요.
 * auth.js 가 window.PZ_TEACHER.render(client) 를 불러요.
 */
(function () {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const low = s => String(s || "").trim().toLowerCase();
const num = v => (v == null || v === "" || isNaN(+v)) ? null : +v;
const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "-";
const T = { plays: [], progress: [], roster: new Map(), days: 30, grade: "", cls: "", q: "", tab: "students", err: "", allowExt: false, loaded: false };
let sb = null;

function fromEmail(email) {
  const m = low(email).match(/^(\d{4})(\d)(\d{2})(\d{2})@smy\.ms\.kr$/);
  return m ? { grade: +m[2], cls: +m[3], no: +m[4] } : {};
}
function who(email) {
  const r = T.roster.get(low(email)) || {}, e = fromEmail(email);
  if (e.grade) return { name: r.name || "", grade: e.grade, cls: e.cls, no: e.no };
  return { name: r.name || "", grade: num(r.grade), cls: num(r.cls), no: num(r.no) };
}
const when = iso => { const d = new Date(iso), p = n => String(n).padStart(2, "0"); return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
const typeName = id => (window.PZ.types[id] ? window.PZ.types[id].icon + " " + window.PZ.types[id].ko : id);

async function loadAll() {
  T.err = "";
  const since = T.days ? new Date(Date.now() - T.days * 864e5).toISOString() : "2000-01-01";
  const rows = [];
  for (let from = 0; from < 60000; from += 1000) {
    const r = await sb.from("pz_plays").select("email,name,type,level,mode,correct,ms,hints,created_at").gte("created_at", since)
      .order("created_at", { ascending: false }).range(from, from + 999);
    if (r.error) { T.err = r.error.message; break; }
    rows.push(...r.data);
    if (r.data.length < 1000) break;
  }
  T.plays = rows;
  const p = await sb.from("pz_progress").select("email,name,data,updated_at").range(0, 4999);
  T.progress = p.error ? [] : p.data;
  try {
    const r = await sb.from("roster").select("email,name,grade,class_no,student_no").range(0, 4999);
    let list = r.data;
    if (r.error) { const x = await sb.rpc("admin_extras"); list = (x.data && x.data.roster) || []; }
    T.roster = new Map((list || []).map(s => [low(s.email), { name: s.name, grade: s.grade, cls: s.class_no, no: s.student_no }]));
  } catch (e) { T.roster = new Map(); }
  try { const s = await sb.from("pz_settings").select("value").eq("key", "allow_external").maybeSingle(); T.allowExt = !!(s.data && s.data.value === true); } catch (e) {}
  T.loaded = true;
}

function students() {
  const map = new Map();
  const get = (email, name) => {
    const k = low(email);
    if (!map.has(k)) { const w = who(k); map.set(k, { email: k, name: w.name || name || k.split("@")[0], grade: w.grade, cls: w.cls, no: w.no, n: 0, ok: 0, hints: 0, ms: 0, last: "", zones: {}, stars: 0, opened: 0, esc: 0, escStars: 0 }); }
    return map.get(k);
  };
  T.plays.forEach(r => {
    const s = get(r.email, r.name); s.n++; if (r.correct) s.ok++; s.hints += r.hints; s.ms += r.ms;
    if (r.created_at > s.last) s.last = r.created_at;
    const z = window.PZ.types[r.type] ? window.PZ.types[r.type].zone : "etc";
    const zz = s.zones[z] || (s.zones[z] = { n: 0, ok: 0 }); zz.n++; if (r.correct) zz.ok++;
  });
  T.progress.forEach(p => {
    const s = get(p.email, p.name), d = p.data || {};
    for (const id in d.types || {}) { const t = d.types[id]; for (const k in t.stars || {}) s.stars += t.stars[k]; s.opened += Math.max(0, (t.open || 1) - 1); }
    for (const k in d.escape || {}) { s.esc++; s.escStars += d.escape[k].stars || 0; }   // 탈출 미션: 탈출한 방·난이도 수
  });
  let list = Array.from(map.values());
  if (T.grade) list = list.filter(s => String(s.grade) === T.grade);
  if (T.cls) list = list.filter(s => String(s.cls) === T.cls);
  if (T.q) { const q = low(T.q); list = list.filter(s => low(s.name).includes(q) || s.email.includes(q)); }
  return list.sort((a, b) => (a.grade || 99) - (b.grade || 99) || (a.cls || 99) - (b.cls || 99) || (a.no || 999) - (b.no || 999) || b.n - a.n);
}

function typeTable() {
  const m = {};
  T.plays.forEach(r => {
    const w = who(r.email);
    if (T.grade && String(w.grade) !== T.grade) return;
    if (T.cls && String(w.cls) !== T.cls) return;
    const t = m[r.type] || (m[r.type] = { n: 0, ok: 0, lv: {} });
    t.n++; if (r.correct) t.ok++;
    const l = t.lv[r.level] || (t.lv[r.level] = { n: 0, ok: 0, ms: 0 }); l.n++; if (r.correct) l.ok++; l.ms += r.ms;
  });
  const ids = window.PZ.order.concat(Object.keys(m).filter(k => !window.PZ.order.includes(k)));
  return `<table class="tc-table"><thead><tr><th>퍼즐</th><th>푼 수</th>${[1, 2, 3, 4, 5].map(l => `<th>레벨 ${l}<br><small>정답률 · 평균 시간</small></th>`).join("")}</tr></thead><tbody>
    ${ids.filter(id => m[id]).map(id => { const t = m[id]; return `<tr><td>${esc(typeName(id))}</td><td>${t.n}</td>${[1, 2, 3, 4, 5].map(l => {
      const x = t.lv[l]; if (!x) return "<td class='tc-mute'>-</td>";
      const r = x.ok / x.n, cls = x.n >= 10 && (r < 0.35 ? "tc-hard" : r > 0.9 ? "tc-easy" : "");
      return `<td class="${cls || ""}">${pct(x.ok, x.n)} <small class="tc-mute">· ${Math.round(x.ms / x.n / 1000)}초 · ${x.n}회</small></td>`;
    }).join("")}</tr>`; }).join("") || `<tr><td colspan="7" class="tc-mute">아직 기록이 없어요.</td></tr>`}
  </tbody></table>
  <p class="tc-note">정답률이 35%보다 낮으면 <span class="tc-hard">빨강</span>, 90%보다 높으면 <span class="tc-easy">초록</span>이에요 (10회 이상 푼 칸만). 레벨 난이도를 고칠 때 참고해요.</p>`;
}

function csv() {
  const L = [["학년", "반", "번호", "이름", "이메일", "푼 문제", "맞힌 문제", "정답률", "힌트", "별", "최근"]];
  students().forEach(s => L.push([s.grade || "", s.cls || "", s.no || "", s.name, s.email, s.n, s.ok, s.n ? Math.round(100 * s.ok / s.n) : "", s.hints, s.stars, s.last ? s.last.slice(0, 16).replace("T", " ") : ""]));
  const text = "﻿" + L.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  a.download = `MY_Puzzle_Lab_기록_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

function draw() {
  const el = $("#teacher");
  if (!T.loaded) { el.innerHTML = `<div class="tc-wrap"><p>기록을 불러오는 중…</p></div>`; return; }
  const list = students();
  const grades = Array.from(new Set(T.plays.map(r => who(r.email).grade).concat(T.progress.map(p => who(p.email).grade)).filter(Boolean))).sort();
  const totalN = list.reduce((a, s) => a + s.n, 0), totalOk = list.reduce((a, s) => a + s.ok, 0);
  el.innerHTML = `<div class="tc-wrap">
    <div class="tc-top"><h2>🧠 MY Puzzle Lab · 교사</h2><a class="pz-btn" href="#/">학생 화면으로</a></div>
    ${T.err ? `<p class="gate-msg">기록을 불러오지 못했어요: ${esc(T.err)}<br>supabase_puzzle.sql 을 실행했는지 확인해 주세요.</p>` : ""}
    <div class="tc-filters">
      <label>기간 <select id="tcDays">${[[7, "최근 7일"], [30, "최근 30일"], [90, "최근 90일"], [0, "전체"]].map(([v, t]) => `<option value="${v}" ${T.days === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <label>학년 <select id="tcGrade"><option value="">전체</option>${grades.map(g => `<option ${T.grade === String(g) ? "selected" : ""}>${g}</option>`).join("")}</select></label>
      <label>반 <select id="tcCls"><option value="">전체</option>${Array.from({ length: 12 }, (_, i) => i + 1).map(c => `<option ${T.cls === String(c) ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      <label>찾기 <input id="tcQ" value="${esc(T.q)}" placeholder="이름·이메일"></label>
      <button type="button" class="pz-btn" id="tcCsv">CSV 내려받기</button>
    </div>
    <p class="tc-sum">학생 ${list.length}명 · 푼 문제 ${totalN} · 정답률 ${pct(totalOk, totalN)}</p>
    <div class="tc-tabs" role="tablist">
      <button type="button" data-tab="students" class="${T.tab === "students" ? "on" : ""}">학생별</button>
      <button type="button" data-tab="types" class="${T.tab === "types" ? "on" : ""}">퍼즐·레벨별</button>
      <button type="button" data-tab="settings" class="${T.tab === "settings" ? "on" : ""}">설정</button>
    </div>
    <div class="tc-body">${T.tab === "types" ? typeTable() : T.tab === "settings" ? settings() : studentTable(list)}</div>
  </div>`;
  el.querySelector("#tcDays").onchange = async e => { T.days = +e.target.value; T.loaded = false; draw(); await loadAll(); draw(); };
  el.querySelector("#tcGrade").onchange = e => { T.grade = e.target.value; draw(); };
  el.querySelector("#tcCls").onchange = e => { T.cls = e.target.value; draw(); };
  el.querySelector("#tcQ").oninput = e => { T.q = e.target.value; clearTimeout(T.qt); T.qt = setTimeout(() => { draw(); const q = $("#tcQ"); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }, 300); };
  el.querySelector("#tcCsv").onclick = csv;
  el.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { T.tab = b.dataset.tab; draw(); });
  const ext = el.querySelector("#tcExt");
  if (ext) ext.onchange = async () => {
    const r = await sb.from("pz_settings").upsert({ key: "allow_external", value: ext.checked });
    if (r.error) { alert("저장하지 못했어요: " + r.error.message); ext.checked = !ext.checked; } else T.allowExt = ext.checked;
  };
}

function studentTable(list) {
  const zones = window.PZ.ZONES.filter(z => window.PZ.order.some(id => window.PZ.types[id].zone === z.id));
  return `<table class="tc-table"><thead><tr><th>학년·반·번호</th><th>이름</th><th>푼 문제</th><th>정답률</th>${zones.map(z => `<th>${z.icon} ${esc(z.ko.replace(" 연구소", ""))}</th>`).join("")}<th>별</th><th title="탈출한 방·난이도 수 (별)">🚪 탈출</th><th>힌트</th><th>최근</th></tr></thead><tbody>
  ${list.map(s => `<tr><td>${s.grade ? `${s.grade}-${s.cls}-${s.no}` : "<span class='tc-mute'>-</span>"}</td><td title="${esc(s.email)}">${esc(s.name)}</td><td>${s.n}</td><td>${pct(s.ok, s.n)}</td>
    ${zones.map(z => { const x = s.zones[z.id]; return `<td>${x ? `${x.ok}/${x.n}` : "<span class='tc-mute'>-</span>"}</td>`; }).join("")}
    <td>⭐ ${s.stars}</td><td>${s.esc ? `${s.esc} (★${s.escStars})` : "<span class='tc-mute'>-</span>"}</td><td>${s.hints}</td><td>${s.last ? when(s.last) : "-"}</td></tr>`).join("") || `<tr><td colspan="${8 + zones.length}" class="tc-mute">아직 기록이 없어요.</td></tr>`}
  </tbody></table>`;
}

function settings() {
  return `<div class="tc-settings">
    <label class="tc-switch"><input type="checkbox" id="tcExt" ${T.allowExt ? "checked" : ""}> 학교 계정(@smy.ms.kr)이 아닌 Google 계정도 들어올 수 있게 하기</label>
    <p class="tc-note">기본은 꺼져 있어요. 켜면 누구나 로그인해서 퍼즐을 풀고 기록이 저장돼요.</p>
  </div>`;
}

window.PZ_TEACHER = {
  async render(client) {
    sb = client;
    draw();
    await loadAll();
    draw();
  }
};
})();
