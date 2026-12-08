/* MY Type Finder · 교사 화면 #/teacher (Claude)
 * 관리자만: 학생 결과 목록, 유형 분포, 검색·필터, CSV 내려받기, 지우기.
 * auth.js 가 window.MTF_TEACHER.render(client) 를 불러요.
 */
(function () {
"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const TYPES = ["ISTJ", "ISFJ", "INFJ", "INTJ", "ISTP", "ISFP", "INFP", "INTP", "ESTP", "ESFP", "ENFP", "ENTP", "ESTJ", "ESFJ", "ENFJ", "ENTJ"];
const AXES = [["E", "I"], ["S", "N"], ["T", "F"], ["J", "P"]];
const T = { rows: null, error: "", q: "", type: "", latest: true, lang: "" };
let sb = null;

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

async function load() {
  T.rows = null; T.error = ""; draw();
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
  T.rows = all; draw();
}

function view() {
  let rows = T.rows || [];
  if (T.latest) {
    const seen = new Set();
    rows = rows.filter(r => !seen.has(r.email) && seen.add(r.email));
  }
  if (T.lang) rows = rows.filter(r => r.lang === T.lang);
  if (T.type) rows = rows.filter(r => r.type === T.type);
  const q = T.q.trim().toLowerCase();
  if (q) rows = rows.filter(r => (r.name + " " + r.email + " " + r.type).toLowerCase().includes(q));
  return rows;
}

function bars(c) {
  return AXES.map(([l, r]) => {
    const a = (c && c[l]) || 0, b = (c && c[r]) || 0;
    return `<span class="tc-ax" title="${l} ${a} : ${b} ${r}">${l}${a}·${b}${r}</span>`;
  }).join("");
}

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
  const dist = Object.fromEntries(TYPES.map(t => [t, 0]));
  rows.forEach(r => { dist[r.type] = (dist[r.type] || 0) + 1; });
  const students = new Set((T.rows || []).map(r => r.email)).size;

  box.innerHTML = `<section class="panel tc">
    <div class="tc-head">
      <h2>교사 화면 · 학생 결과</h2>
      <a class="tc-btn" href="#/">검사로 돌아가기</a>
    </div>
    <p class="tc-sum">검사한 학생 <b>${students}</b>명 · 전체 기록 <b>${(T.rows || []).length}</b>개 · 지금 보는 줄 <b>${rows.length}</b>개</p>
    <div class="tc-tools">
      <input type="search" id="tcQ" placeholder="이름·이메일·유형 찾기" value="${esc(T.q)}" aria-label="찾기">
      <select id="tcLang" aria-label="언어">
        <option value="">모든 언어</option><option value="ko"${T.lang === "ko" ? " selected" : ""}>한국어판</option><option value="en"${T.lang === "en" ? " selected" : ""}>영어판</option>
      </select>
      <label class="tc-check"><input type="checkbox" id="tcLatest"${T.latest ? " checked" : ""}> 학생마다 최근 결과만</label>
      <button type="button" class="tc-btn" id="tcCsv">CSV 내려받기</button>
      <button type="button" class="tc-btn" id="tcReload">새로고침</button>
    </div>
    <div class="tc-dist" role="group" aria-label="유형 분포 (누르면 그 유형만)">
      ${TYPES.map(t => `<button type="button" class="tc-type${T.type === t ? " on" : ""}" data-t="${t}" aria-pressed="${T.type === t}"><b>${t}</b><span>${dist[t]}</span></button>`).join("")}
    </div>
    <div class="tc-wrap"><table class="tc-table">
      <thead><tr><th>날짜</th><th>이름</th><th>아이디</th><th>판</th><th>유형</th><th>고른 수</th><th></th></tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr>
        <td>${esc(when(r.created_at))}</td>
        <td>${esc(r.name)}</td>
        <td class="tc-id" title="${esc(r.email)}">${esc(idOf(r.email))}</td>
        <td>${r.lang === "en" ? "영어" : "한국어"}</td>
        <td><b>${esc(r.type)}</b> <span class="tc-nick">${esc(nick(r.type))}</span></td>
        <td class="tc-axes">${bars(r.counts)}</td>
        <td><button type="button" class="tc-del" data-id="${r.id}" aria-label="${esc(r.name)} 결과 지우기">지우기</button></td>
      </tr>`).join("") : `<tr><td colspan="7" class="tc-empty">아직 결과가 없어요.</td></tr>`}</tbody>
    </table></div>
    <p class="tc-note">고른 수는 축마다 11문항 중 몇 개를 골랐는지예요 (예: E7·4I). 결과는 학생과 관리자만 볼 수 있어요.</p>
  </section>`;

  const q = $("#tcQ");
  q.oninput = () => { T.q = q.value; const pos = q.selectionStart; draw(); const n = $("#tcQ"); n.focus(); n.setSelectionRange(pos, pos); };
  $("#tcLang").onchange = e => { T.lang = e.target.value; draw(); };
  $("#tcLatest").onchange = e => { T.latest = e.target.checked; draw(); };
  $("#tcReload").onclick = load;
  $("#tcCsv").onclick = () => csv(rows);
  box.querySelectorAll(".tc-type").forEach(b => b.onclick = () => { T.type = T.type === b.dataset.t ? "" : b.dataset.t; draw(); });
  box.querySelectorAll(".tc-del").forEach(b => b.onclick = async () => {
    const row = (T.rows || []).find(r => String(r.id) === b.dataset.id);
    if (!row || !confirm(`${row.name || row.email} 학생의 ${when(row.created_at)} 결과(${row.type})를 지울까요? 되돌릴 수 없어요.`)) return;
    const r = await sb.from("mtf_results").delete().eq("id", row.id);
    if (r.error) return alert("지우지 못했어요: " + r.error.message);
    T.rows = T.rows.filter(x => x !== row); draw();
  });
}

function csv(rows) {
  const head = ["날짜", "이름", "이메일", "판", "유형", "별명", "E", "I", "S", "N", "T", "F", "J", "P"];
  const cell = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
  const lines = [head.map(cell).join(",")].concat(rows.map(r => [
    when(r.created_at), r.name, r.email, r.lang === "en" ? "영어" : "한국어", r.type, nick(r.type).replace(/^\S+\s/, ""),
    ...["E", "I", "S", "N", "T", "F", "J", "P"].map(k => (r.counts || {})[k])
  ].map(cell).join(",")));
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `성격유형_결과_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

window.MTF_TEACHER = {
  render(client) { sb = client; draw(); load(); }
};
})();
