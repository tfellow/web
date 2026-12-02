/* MY Sentence Gym · 교사 화면 (#/teacher) — 관리자(is_admin)만 열려요
 * sg_plays(게임 한 판 = 1행) + roster(학번·이름) + sg_progress(오답 노트 수)로
 * 반·기간별 학생 현황, 게임별 현황, 많이 틀린 문장, 학생별 최근 기록, CSV, 설정을 보여 줘요.
 */
(function () {
"use strict";
const SG = window.SG, { $, $$, esc, LS } = SG;
const KST = 9 * 3600e3;
const T = { plays: null, roster: null, prog: null, cls: LS.get("tClass", ""), days: LS.get("tDays", 30), who: null };
const GNAME = () => Object.fromEntries(SG.GAMES.map(g => [g.id, g.emoji + " " + g.name]));

async function allRows(make) {
  let out = [];
  for (let from = 0; ; from += 1000) {
    const r = await make().range(from, from + 999);
    if (r.error) throw r.error;
    out = out.concat(r.data || []);
    if ((r.data || []).length < 1000) return out;
  }
}
const fmtT = ms => { if (!ms) return ""; const d = new Date(ms + KST).toISOString(); return d.slice(5, 10).replace("-", "/") + " " + d.slice(11, 16); };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const fmtMin = ms => { const m = Math.round(ms / 60000); return m < 60 ? m + "분" : Math.floor(m / 60) + "시간 " + (m % 60) + "분"; };

SG.pages.teacher = async () => {
  if (!SG.user.admin) { location.hash = "#/"; return; }
  $("#main").innerHTML = `<div class="card center muted">학생 기록을 불러오는 중…</div>`;
  try {
    const c = SG.client();
    const [plays, roster, prog] = await Promise.all([
      allRows(() => c.from("sg_plays").select("id,email,game,scope,set_id,review,n,ok,ms,misses,created_at").order("id")),
      c.from("roster").select("email,name,grade,class_no,student_no").range(0, 4999).then(r => r.error ? [] : r.data || []),
      allRows(() => c.from("sg_progress").select("email,data,updated_at")).catch(() => [])
    ]);
    T.plays = plays.map(p => ({ ...p, e: String(p.email).toLowerCase(), t: Date.parse(p.created_at) || 0 }));
    T.roster = roster; T.prog = prog;
    draw();
  } catch (e) {
    $("#main").innerHTML = `<div class="card"><h2>불러오지 못했어요</h2><p class="err">${esc(e.message || e)}</p></div>`;
  }
};

function draw() {
  const G = GNAME();
  const ros = {}; T.roster.forEach(r => ros[String(r.email).toLowerCase()] = r);
  const wrongN = {}; T.prog.forEach(r => wrongN[String(r.email).toLowerCase()] = Object.keys((r.data && r.data.wrong) || {}).length);
  const clsOf = e => { const p = ros[e]; return p && p.grade && p.class_no ? p.grade + "-" + p.class_no : ""; };
  const since = T.days ? Date.now() - T.days * 864e5 : 0;
  const inCls = e => !T.cls || clsOf(e) === T.cls;
  const rows = T.plays.filter(p => p.t >= since && inCls(p.e));
  const classes = {}; T.plays.forEach(p => { const k = clsOf(p.e); if (k) classes[k] = 1; });

  // 학생별
  const by = {};
  rows.forEach(p => {
    const x = by[p.e] || (by[p.e] = { e: p.e, plays: 0, n: 0, ok: 0, ms: 0, games: {}, last: 0 });
    x.plays++; x.n += p.n; x.ok += p.ok; x.ms += p.ms; x.games[p.game] = (x.games[p.game] || 0) + 1; x.last = Math.max(x.last, p.t);
  });
  const list = Object.values(by).map(x => { const p = ros[x.e] || {}; return { ...x, name: p.name || "", grade: p.grade, cls: p.class_no, no: p.student_no, top: Object.entries(x.games).sort((a, b) => b[1] - a[1])[0][0], wrong: wrongN[x.e] || 0 }; })
    .sort((a, b) => (a.grade || 99) - (b.grade || 99) || (a.cls || 99) - (b.cls || 99) || (a.no || 999) - (b.no || 999) || a.e.localeCompare(b.e));
  // 게임별
  const gs = {}; rows.forEach(p => { const g = gs[p.game] || (gs[p.game] = { plays: 0, n: 0, ok: 0, who: new Set() }); g.plays++; g.n += p.n; g.ok += p.ok; g.who.add(p.e); });
  // 많이 틀린 문장
  const miss = {}; rows.forEach(p => (p.misses || []).forEach(m => { if (!m || !m.en) return; const k = m.en; const x = miss[k] || (miss[k] = { en: m.en, id: m.id, n: 0, who: new Set() }); x.n++; x.who.add(p.e); }));
  const missTop = Object.values(miss).sort((a, b) => b.who.size - a.who.size || b.n - a.n).slice(0, 20);
  const totN = rows.reduce((t, p) => t + p.n, 0), totOk = rows.reduce((t, p) => t + p.ok, 0);
  const ext = SG.isTrue(SG.settings.allow_external);
  const pubN = SG.serverSets.filter(s => s.published).length;

  $("#main").innerHTML = `
  <section class="card">
    <div class="t-head"><h2>👩‍🏫 문장 체육관 학습 현황</h2>
      <div class="row-btns" style="margin:0">
        <select id="tcls" aria-label="반 고르기"><option value="">전체 반</option>${Object.keys(classes).sort((a, b) => a.localeCompare(b, "ko", { numeric: true })).map(k => `<option value="${k}" ${T.cls === k ? "selected" : ""}>${k.replace("-", "학년 ")}반</option>`).join("")}</select>
        <select id="tdays" aria-label="기간">${[[7, "최근 7일"], [30, "최근 30일"], [90, "최근 90일"], [0, "전체 기간"]].map(([d, n]) => `<option value="${d}" ${T.days === d ? "selected" : ""}>${n}</option>`).join("")}</select>
        <button class="btn sm" id="tcsv">⬇️ CSV</button><button class="btn sm" id="tre">🔄</button>
      </div></div>
    <div class="kpis">
      <div><span>게임한 학생</span><b>${list.length}명</b></div>
      <div><span>게임 판 수</span><b>${rows.length}판</b></div>
      <div><span>푼 문장</span><b>${totN.toLocaleString()}개</b></div>
      <div><span>처음에 맞힌 비율</span><b>${pct(totOk, totN)}%</b></div>
    </div>
  </section>

  <section class="card"><h3>🧑‍🎓 학생별</h3><div class="tbl-wrap"><table class="tt"><thead><tr><th>학번</th><th>이름</th><th>판</th><th>문장</th><th>처음 정답</th><th>많이 한 게임</th><th>시간</th><th>오답 노트</th><th>최근</th></tr></thead><tbody>
    ${list.length ? list.map(x => `<tr class="click" data-who="${esc(x.e)}"><td>${esc(x.grade ? x.grade + "-" + x.cls + "-" + x.no : "")}</td><td>${esc(x.name || x.e)}</td><td>${x.plays}</td><td>${x.n}</td>
      <td><span class="ubar"><i style="width:${pct(x.ok, x.n)}%"></i></span>${pct(x.ok, x.n)}%</td><td>${esc(G[x.top] || x.top)}</td><td>${fmtMin(x.ms)}</td><td>${x.wrong}</td><td>${fmtT(x.last)}</td></tr>`).join("")
      : `<tr><td colspan="9" class="muted">이 기간에 게임한 학생이 없어요.</td></tr>`}
  </tbody></table></div><p class="muted small">줄을 누르면 그 학생의 최근 기록과 틀린 문장이 나와요. ‘처음 정답’은 틀린 뒤 다시 풀어서 맞힌 것은 빼고 센 비율이에요. ‘오답 노트’는 지금 학생 노트에 남은 문장 수예요.</p></section>

  <div id="twho"></div>

  <section class="card"><h3>🎮 게임별</h3><div class="tbl-wrap"><table class="tt"><thead><tr><th>게임</th><th>판</th><th>학생</th><th>문장</th><th>처음 정답</th></tr></thead><tbody>
    ${SG.GAMES.map(g => { const x = gs[g.id]; return `<tr${x ? "" : ' class="dim"'}><td>${esc(G[g.id])}</td><td>${x ? x.plays : 0}</td><td>${x ? x.who.size : 0}</td><td>${x ? x.n : 0}</td><td>${x ? pct(x.ok, x.n) + "%" : ""}</td></tr>`; }).join("")}
  </tbody></table></div><p class="muted small">🙈 빈칸 4단계 암기는 ‘직접 써 보기’에서 <b>채점하기</b>를 누를 때 쓴 빈칸 수로 기록돼요.</p></section>

  <section class="card"><h3>❗ 많이 틀린 문장 <span class="muted small">(틀린 학생 수 순)</span></h3>
    ${missTop.length ? `<ol class="miss-top">${missTop.map(m => `<li>${SG.ttsBar(m.en, true)} <span>${esc(m.en)}</span> <span class="pill bad">${m.who.size}명 · ${m.n}번</span>${SG.ITEMS[m.id] && SG.ITEMS[m.id].ko ? `<br><span class="muted small">${esc(SG.ITEMS[m.id].ko)}</span>` : ""}</li>`).join("")}</ol>` : `<p class="muted">아직 없어요.</p>`}
  </section>

  <section class="card"><h3>📝 문장 세트</h3>
    <p>서버에 올린 세트 <b>${SG.serverSets.length}개</b> (학생에게 공개 <b>${pubN}개</b>). 공개한 세트는 학생 첫 화면 ‘문장 자료’에 바로 나와요.</p>
    <div class="row-btns"><a class="btn navy" href="#/sets">📝 세트 만들기·고치기</a></div></section>

  <section class="card"><h3>⚙️ 설정</h3>
    <label class="switch"><input type="checkbox" id="text" ${ext ? "checked" : ""}> 학교 밖 구글 계정도 로그인 허용 (기본: 끔)</label>
    <p class="muted small">기록은 Teacher Hub와 학생 페이지(MY English Journey)에도 함께 나와요.</p></section>`;

  $("#tcls").onchange = e => { T.cls = e.target.value; LS.set("tClass", T.cls); T.who = null; draw(); };
  $("#tdays").onchange = e => { T.days = +e.target.value; LS.set("tDays", T.days); draw(); };
  $("#tre").onclick = () => SG.pages.teacher();
  $("#tcsv").onclick = () => csv(list, G);
  $$("tr[data-who]").forEach(tr => tr.onclick = () => { T.who = T.who === tr.dataset.who ? null : tr.dataset.who; drawWho(rows, ros, G); });
  $("#text").onchange = async e => {
    const v = e.target.checked;
    try { await SG.saveSetting("allow_external", v); SG.toast(v ? "학교 밖 계정도 로그인할 수 있어요." : "학교 계정만 로그인할 수 있어요."); }
    catch (err) { e.target.checked = !v; SG.toast("설정을 저장하지 못했어요: " + (err.message || err), 3000); }
  };
  drawWho(rows, ros, G);
}

function drawWho(rows, ros, G) {
  const box = $("#twho"); if (!box) return;
  $$("tr[data-who]").forEach(tr => tr.classList.toggle("sel", tr.dataset.who === T.who));
  if (!T.who) { box.innerHTML = ""; return; }
  const p = ros[T.who] || {};
  const mine = rows.filter(r => r.e === T.who).sort((a, b) => b.t - a.t);
  const miss = {}; mine.forEach(r => (r.misses || []).forEach(m => { if (m && m.en) miss[m.en] = (miss[m.en] || 0) + 1; }));
  const top = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 15);
  box.innerHTML = `<section class="card"><div class="t-head"><h3>🔎 ${esc(p.name || T.who)} <span class="muted small">${esc(p.grade ? p.grade + "-" + p.class_no + "-" + p.student_no : "")} · ${esc(T.who)}</span></h3><button class="btn sm" id="twx">닫기</button></div>
    <div class="tbl-wrap"><table class="tt"><thead><tr><th>날짜</th><th>게임</th><th>범위</th><th>처음 정답</th><th>시간</th></tr></thead><tbody>
      ${mine.slice(0, 30).map(r => `<tr><td>${fmtT(r.t)}</td><td>${esc(G[r.game] || r.game)}</td><td>${esc(r.scope || "")}</td><td>${r.ok}/${r.n} (${pct(r.ok, r.n)}%)</td><td>${Math.round(r.ms / 1000)}초</td></tr>`).join("")}
    </tbody></table></div>${mine.length > 30 ? `<p class="muted small">최근 30판만 보여요 (이 기간 ${mine.length}판).</p>` : ""}
    ${top.length ? `<h4>이 학생이 틀린 문장</h4><ul class="miss-top">${top.map(([en, n]) => `<li>${esc(en)} <span class="pill bad">${n}번</span></li>`).join("")}</ul>` : ""}
  </section>`;
  $("#twx").onclick = () => { T.who = null; drawWho(rows, ros, G); };
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function csv(list, G) {
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [["학번", "이름", "이메일", "판", "문장", "처음 정답 수", "처음 정답 %", "많이 한 게임", "시간(분)", "오답 노트", "최근"].map(q).join(",")]
    .concat(list.map(x => [x.grade ? x.grade + "-" + x.cls + "-" + x.no : "", x.name, x.e, x.plays, x.n, x.ok, pct(x.ok, x.n), (G[x.top] || x.top).replace(/^\S+\s/, ""), Math.round(x.ms / 60000), x.wrong, fmtT(x.last)].map(q).join(",")));
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = `문장체육관_${T.cls || "전체"}_${T.days ? T.days + "일" : "전체"}_${new Date(Date.now() + KST).toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
}
})();
