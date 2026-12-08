/* MY Type Finder · 교사 화면 #/teacher (Claude)
 * 관리자만: 학년·반별 통계, 학생 결과 목록, 유형 분포, 검색·필터, CSV 내려받기, 지우기.
 * 학년·반·번호는 로그인한 학교 이메일 9자리(입학연도4+학년1+반2+번호2)를 먼저 따르고 (선생님 지시 2026-12-08),
 *   이메일로 알 수 없을 때만 독서 여권 명단(roster 표, 안 되면 admin_extras RPC)을 써요. 명단은 반 인원 수(분모)에도 써요.
 * auth.js 가 window.MTF_TEACHER.render(client) 를 불러요.
 */
(function () {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TYPES = ["ISTJ", "ISFJ", "INFJ", "INTJ", "ISTP", "ISFP", "INFP", "INTP", "ESTP", "ESFP", "ENFP", "ENTP", "ESTJ", "ESFJ", "ENFJ", "ENTJ"];
const AXES = [["E", "I"], ["S", "N"], ["T", "F"], ["J", "P"]];
const AXIS_KO = { E: "외향", I: "내향", S: "감각", N: "직관", T: "사고", F: "감정", J: "판단", P: "인식" };
const T = { rows: null, error: "", q: "", type: "", latest: true, lang: "", grade: "", cls: "", sort: "new", roster: new Map(), rosterN: 0 };
let sb = null;

const low = s => String(s || "").trim().toLowerCase();
const nick = code => {
  const t = window.MTF_DATA_KO && window.MTF_DATA_KO.types[code];
  return t ? `${t.emoji} ${t.nick}` : "";
};
const when = iso => {
  const d = new Date(iso);
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const idOf = email => String(email || "").split("@")[0];
function fromEmail(email) {
  const m = low(email).match(/^(\d{4})(\d)(\d{2})(\d{2})@smy\.ms\.kr$/);
  return m ? { grade: +m[2], cls: +m[3], no: +m[4] } : {};
}
const num = v => (v == null || v === "" || isNaN(+v)) ? null : +v;
function who(email) {
  const r = T.roster.get(low(email)) || {}, e = fromEmail(email);
  if (e.grade) return { name: r.name || "", grade: e.grade, cls: e.cls, no: e.no };   // 로그인 이메일이 먼저
  return { name: r.name || "", grade: num(r.grade), cls: num(r.cls), no: num(r.no) };
}
const clsLabel = (g, c) => g ? (c ? `${g}학년 ${c}반` : `${g}학년`) : "학년·반 모름";

async function loadRoster() {
  try {
    let rows;
    const r = await sb.from("roster").select("email,name,grade,class_no,student_no").range(0, 4999);
    if (r.error) { const x = await sb.rpc("admin_extras"); if (x.error) throw x.error; rows = (x.data && x.data.roster) || []; } else rows = r.data || [];
    T.roster = new Map(rows.map(s => [low(s.email), { name: s.name, grade: s.grade, cls: s.class_no, no: s.student_no }]));
  } catch (e) { console.warn("명단", e); T.roster = new Map(); }
}

async function load() {
  T.rows = null; T.error = ""; draw();
  const rosterP = loadRoster();
  const all = [];
  for (let from = 0; ; from += 1000) {
    const r = await sb.from("mtf_results").select("id,email,name,lang,type,counts,created_at")
      .order("created_at", { ascending: false }).range(from, from + 999);
    if (r.error) {
      T.error = /mtf_|schema cache|does not exist|42P01|PGRST20[25]|permission denied/i.test((r.error.message || "") + (r.error.code || ""))
        ? "setup" : r.error.message;
      T.rows = []; return draw();
    }
    all.push(...r.data);
    if (r.data.length < 1000) break;
  }
  await rosterP;
  all.forEach(r => { const w = who(r.email); Object.assign(r, { grade: w.grade, cls: w.cls, no: w.no, real: w.name || r.name }); });
  T.rows = all; draw();
}

/* 학생마다 가장 최근 결과 한 줄 (rows 는 최근순) */
function latestOnly(rows) {
  const seen = new Set();
  return rows.filter(r => !seen.has(r.email) && seen.add(r.email));
}
/* 학년·반·언어·검색 필터 (유형 필터 전) */
function base() {
  let rows = T.rows || [];
  if (T.grade) rows = rows.filter(r => String(r.grade) === T.grade);
  if (T.cls) rows = rows.filter(r => String(r.cls) === T.cls);
  if (T.lang) rows = rows.filter(r => r.lang === T.lang);
  const q = T.q.trim().toLowerCase();
  if (q) rows = rows.filter(r => (r.real + " " + r.name + " " + r.email + " " + r.type).toLowerCase().includes(q));
  return rows;
}
function view() {
  let rows = base();
  if (T.latest) rows = latestOnly(rows);
  if (T.type) rows = rows.filter(r => r.type === T.type);
  if (T.sort === "no") rows = rows.slice().sort((a, b) => (a.grade || 99) - (b.grade || 99) || (a.cls || 99) - (b.cls || 99) || (a.no || 999) - (b.no || 999) || b.created_at.localeCompare(a.created_at));
  return rows;
}

function bars(c) {
  return AXES.map(([l, r]) => {
    const a = (c && c[l]) || 0, b = (c && c[r]) || 0;
    return `<span class="tc-ax" title="${l} ${a} : ${b} ${r}">${l}${a}·${b}${r}</span>`;
  }).join("");
}

/* ---------- 학년·반 통계 ---------- */
function groupStats(rows) {           // rows = 학생마다 최근 결과
  const n = rows.length, type = {}, pole = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  rows.forEach(r => { type[r.type] = (type[r.type] || 0) + 1; r.type.split("").forEach(ch => pole[ch]++); });
  const top = Object.entries(type).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
  return { n, type, pole, top };
}
function rosterCount(g, c) {
  let k = 0;
  T.roster.forEach(s => { if ((!g || num(s.grade) === g) && (!c || num(s.cls) === c)) k++; });
  return k;
}
function axisCell(st, l, r) {
  if (!st.n) return `<td class="tc-mute">—</td>`;
  const a = Math.round(st.pole[l] / st.n * 100);
  return `<td><div class="tc-mini" title="${AXIS_KO[l]} ${st.pole[l]}명 · ${AXIS_KO[r]} ${st.pole[r]}명"><i style="width:${a}%"></i></div><span class="tc-mini-t">${l} ${a}% · ${100 - a}% ${r}</span></td>`;
}
function statsRow(label, st, rosterN, strong) {
  const part = rosterN ? `${st.n}/${rosterN}명 <span class="tc-mute">(${Math.round(st.n / rosterN * 100)}%)</span>` : `${st.n}명`;
  const top = st.top.length ? st.top.map(([t, k]) => `<b>${t}</b> ${k}`).join(" · ") : "—";
  return `<tr${strong ? ' class="tc-total"' : ""}><th scope="row">${esc(label)}</th><td>${part}</td>${AXES.map(([l, r]) => axisCell(st, l, r)).join("")}<td class="tc-top">${top}</td></tr>`;
}
function statsTable() {
  // 통계는 언어·검색 필터와 상관없이, 학년 필터 안에서 학생마다 최근 결과로 세요
  let rows = latestOnly(T.rows || []);
  if (T.lang) rows = rows.filter(r => r.lang === T.lang);
  const g = T.grade ? +T.grade : null;
  const keys = new Map();       // "g-c" → rows
  const add = (k, r) => { if (!keys.has(k)) keys.set(k, []); keys.get(k).push(r); };
  rows.forEach(r => { if (g && r.grade !== g) return; add(`${r.grade || 0}-${r.cls || 0}`, r); });
  // 명단에 있는 반도 (검사한 학생이 없어도) 보여 줘요
  T.roster.forEach(s => { const sg = num(s.grade), sc = num(s.cls); if (sg && sc && (!g || sg === g) && !keys.has(`${sg}-${sc}`)) keys.set(`${sg}-${sc}`, []); });
  const order = [...keys.keys()].sort((a, b) => { const [ag, ac] = a.split("-").map(Number), [bg, bc] = b.split("-").map(Number); return (ag || 99) - (bg || 99) || (ac || 99) - (bc || 99); });
  const grades = [...new Set(order.map(k => +k.split("-")[0]))];
  let body = "";
  grades.forEach(gr => {
    const ks = order.filter(k => +k.split("-")[0] === gr);
    ks.forEach(k => {
      const c = +k.split("-")[1];
      body += statsRow(gr ? (c ? clsLabel(gr, c) : `${gr}학년 (반 모름)`) : "학년·반 모름", groupStats(keys.get(k)), gr && c ? rosterCount(gr, c) : 0, false);
    });
    if (gr && ks.length > 1) body += statsRow(`${gr}학년 전체`, groupStats(ks.flatMap(k => keys.get(k))), rosterCount(gr, null), true);
  });
  if (!g && grades.filter(Boolean).length > 1) body += statsRow("전체 (학년·반 아는 학생)", groupStats(order.filter(k => +k.split("-")[0]).flatMap(k => keys.get(k))), rosterCount(null, null), true);
  return `<section class="tc-stats" aria-labelledby="tcStatsH">
    <div class="tc-head"><h3 id="tcStatsH">📊 ${g ? g + "학년 " : ""}반별 통계</h3><button type="button" class="tc-btn" id="tcStatsCsv">통계 CSV</button></div>
    <div class="tc-wrap"><table class="tc-table tc-stat">
      <thead><tr><th>학년·반</th><th>검사한 학생</th><th>E · I</th><th>S · N</th><th>T · F</th><th>J · P</th><th>많은 유형</th></tr></thead>
      <tbody>${body || `<tr><td colspan="7" class="tc-empty">아직 결과가 없어요.</td></tr>`}</tbody>
    </table></div>
    <p class="tc-note">학생마다 가장 최근 결과 1개로 세요. 학년·반은 로그인한 학교 이메일로 정하고, "검사한 학생"의 분모는 독서 여권 명단 인원이에요${T.roster.size ? "" : " (명단을 불러오지 못해 분모는 빠졌어요)"}.</p>
  </section>`;
}
function statsCsv() {
  const rows = [...document.querySelectorAll(".tc-stat tbody tr")].map(tr => [...tr.children].map(td => td.innerText.replace(/\s+/g, " ").trim()));
  download([["학년·반", "검사한 학생", "E·I", "S·N", "T·F", "J·P", "많은 유형"], ...rows], `성격유형_반별통계_${new Date().toISOString().slice(0, 10)}.csv`);
}

/* ---------- 화면 ---------- */
function draw() {
  const box = $("#teacher");
  if (!box) return;
  if (T.rows === null) { box.innerHTML = `<section class="panel"><h2>교사 화면</h2><p>불러오는 중…</p></section>`; return; }
  if (T.error === "setup") {
    box.innerHTML = `<section class="panel"><h2>처음 한 번만 설정해 주세요 🛠️</h2>
      <p>Supabase <b>SQL Editor</b>에서 <code>mbti/supabase_mbti.sql</code> 내용을 붙여 넣고 <b>Run</b>을 눌러 주세요.</p>
      <p class="actions"><a class="tc-btn" href="#/">검사로 돌아가기</a></p></section>`;
    return;
  }
  if (T.error) { box.innerHTML = `<section class="panel"><h2>교사 화면</h2><p class="save-error">불러오지 못했어요: ${esc(T.error)}</p><p class="actions"><button type="button" class="tc-btn" id="tcReload">다시 불러오기</button></p></section>`; $("#tcReload").onclick = load; return; }

  const rows = view();
  const distRows = T.latest ? latestOnly(base()) : base();
  const dist = Object.fromEntries(TYPES.map(t => [t, 0]));
  distRows.forEach(r => { dist[r.type] = (dist[r.type] || 0) + 1; });
  const students = new Set((T.rows || []).map(r => r.email)).size;
  const grades = [...new Set((T.rows || []).map(r => r.grade).concat([...T.roster.values()].map(s => num(s.grade))).filter(Boolean))].sort((a, b) => a - b);
  const classes = [...new Set((T.rows || []).filter(r => !T.grade || String(r.grade) === T.grade).map(r => r.cls)
    .concat([...T.roster.values()].filter(s => !T.grade || String(num(s.grade)) === T.grade).map(s => num(s.cls))).filter(Boolean))].sort((a, b) => a - b);
  const scope = T.grade ? clsLabel(+T.grade, T.cls ? +T.cls : null) : "전체";

  box.innerHTML = `<section class="panel tc">
    <div class="tc-head">
      <h2>교사 화면 · 학생 결과</h2>
      <a class="tc-btn" href="#/">검사로 돌아가기</a>
    </div>
    <p class="tc-sum">검사한 학생 <b>${students}</b>명 · 전체 기록 <b>${(T.rows || []).length}</b>개</p>
    <div class="tc-tools">
      <select id="tcGrade" aria-label="학년"><option value="">모든 학년</option>${grades.map(g => `<option value="${g}"${T.grade === String(g) ? " selected" : ""}>${g}학년</option>`).join("")}</select>
      <select id="tcCls" aria-label="반"${T.grade ? "" : " disabled"}><option value="">모든 반</option>${T.grade ? classes.map(c => `<option value="${c}"${T.cls === String(c) ? " selected" : ""}>${c}반</option>`).join("") : ""}</select>
      <select id="tcLang" aria-label="언어">
        <option value="">모든 언어</option><option value="ko"${T.lang === "ko" ? " selected" : ""}>한국어판</option><option value="en"${T.lang === "en" ? " selected" : ""}>영어판</option>
      </select>
      <input type="search" id="tcQ" placeholder="이름·이메일·유형 찾기" value="${esc(T.q)}" aria-label="찾기">
    </div>
    ${T.cls ? "" : statsTable()}
    <h3 class="tc-h3">🧩 ${esc(scope)} 유형 분포 <span class="tc-mute">(누르면 그 유형 학생만)</span></h3>
    <div class="tc-dist" role="group" aria-label="유형 분포">
      ${TYPES.map(t => `<button type="button" class="tc-type${T.type === t ? " on" : ""}" data-t="${t}" aria-pressed="${T.type === t}"><b>${t}</b><span>${dist[t]}</span></button>`).join("")}
    </div>
    ${T.cls ? axisSummary(latestOnly(base())) : ""}
    <div class="tc-tools">
      <label class="tc-check"><input type="checkbox" id="tcLatest"${T.latest ? " checked" : ""}> 학생마다 최근 결과만</label>
      <select id="tcSort" aria-label="정렬"><option value="new"${T.sort === "new" ? " selected" : ""}>최근순</option><option value="no"${T.sort === "no" ? " selected" : ""}>학년·반·번호순</option></select>
      <span class="tc-mute">지금 보는 줄 <b>${rows.length}</b>개</span>
      <button type="button" class="tc-btn" id="tcCsv">결과 CSV</button>
      <button type="button" class="tc-btn" id="tcReload">새로고침</button>
    </div>
    <div class="tc-wrap"><table class="tc-table">
      <thead><tr><th>날짜</th><th>학년·반·번호</th><th>이름</th><th>아이디</th><th>판</th><th>유형</th><th>고른 수</th><th></th></tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr>
        <td>${esc(when(r.created_at))}</td>
        <td>${r.grade ? `${r.grade}-${r.cls || "?"}${r.no ? "-" + r.no : ""}` : `<span class="tc-mute">—</span>`}</td>
        <td>${esc(r.real)}</td>
        <td class="tc-id" title="${esc(r.email)}">${esc(idOf(r.email))}</td>
        <td>${r.lang === "en" ? "영어" : "한국어"}</td>
        <td><b>${esc(r.type)}</b> <span class="tc-nick">${esc(nick(r.type))}</span></td>
        <td class="tc-axes">${bars(r.counts)}</td>
        <td><button type="button" class="tc-del" data-id="${r.id}" aria-label="${esc(r.real)} 결과 지우기">지우기</button></td>
      </tr>`).join("") : `<tr><td colspan="8" class="tc-empty">조건에 맞는 결과가 없어요.</td></tr>`}</tbody>
    </table></div>
    <p class="tc-note">고른 수는 축마다 11문항 중 몇 개를 골랐는지예요 (예: E7·4I). 결과는 학생과 관리자만 볼 수 있어요.</p>
  </section>`;

  const q = $("#tcQ");
  q.oninput = () => { T.q = q.value; const pos = q.selectionStart; draw(); const n = $("#tcQ"); n.focus(); n.setSelectionRange(pos, pos); };
  $("#tcGrade").onchange = e => { T.grade = e.target.value; T.cls = ""; draw(); };
  $("#tcCls").onchange = e => { T.cls = e.target.value; draw(); };
  $("#tcLang").onchange = e => { T.lang = e.target.value; draw(); };
  $("#tcLatest").onchange = e => { T.latest = e.target.checked; draw(); };
  $("#tcSort").onchange = e => { T.sort = e.target.value; draw(); };
  $("#tcReload").onclick = load;
  $("#tcCsv").onclick = () => csv(rows);
  const sc = $("#tcStatsCsv"); if (sc) sc.onclick = statsCsv;
  box.querySelectorAll(".tc-type").forEach(b => b.onclick = () => { T.type = T.type === b.dataset.t ? "" : b.dataset.t; draw(); });
  box.querySelectorAll(".tc-del").forEach(b => b.onclick = async () => {
    const row = (T.rows || []).find(r => String(r.id) === b.dataset.id);
    if (!row || !confirm(`${row.real || row.email} 학생의 ${when(row.created_at)} 결과(${row.type})를 지울까요? 되돌릴 수 없어요.`)) return;
    const r = await sb.from("mtf_results").delete().eq("id", row.id);
    if (r.error) return alert("지우지 못했어요: " + r.error.message);
    T.rows = T.rows.filter(x => x !== row); draw();
  });
}

/* 반 하나를 골랐을 때: 네 가지 선호 막대 */
function axisSummary(rows) {
  const st = groupStats(rows);
  const rn = rosterCount(+T.grade, +T.cls);
  if (!st.n) return `<p class="tc-mute">이 반은 아직 검사한 학생이 없어요${rn ? ` (명단 ${rn}명)` : ""}.</p>`;
  return `<div class="tc-axsum">
    <p class="tc-sum">검사한 학생 <b>${st.n}</b>명${rn ? ` / 명단 ${rn}명 (${Math.round(st.n / rn * 100)}%)` : ""} · 많은 유형 ${st.top.map(([t, k]) => `<b>${t}</b> ${k}명`).join(" · ")}</p>
    ${AXES.map(([l, r]) => { const a = Math.round(st.pole[l] / st.n * 100); return `<div class="tc-axrow"><span>${l} ${AXIS_KO[l]} ${st.pole[l]}명</span><div class="tc-mini big"><i style="width:${a}%"></i></div><span>${st.pole[r]}명 ${AXIS_KO[r]} ${r}</span></div>`; }).join("")}
  </div>`;
}

function download(table, name) {
  const cell = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const blob = new Blob(["﻿" + table.map(r => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function csv(rows) {
  const head = ["날짜", "학년", "반", "번호", "이름", "이메일", "판", "유형", "별명", "E", "I", "S", "N", "T", "F", "J", "P"];
  download([head].concat(rows.map(r => [
    when(r.created_at), r.grade || "", r.cls || "", r.no || "", r.real, r.email, r.lang === "en" ? "영어" : "한국어", r.type, nick(r.type).replace(/^\S+\s/, ""),
    ...["E", "I", "S", "N", "T", "F", "J", "P"].map(k => (r.counts || {})[k])
  ])), `성격유형_결과_${new Date().toISOString().slice(0, 10)}.csv`);
}

window.MTF_TEACHER = {
  render(client) { sb = client; draw(); load(); }
};
})();
