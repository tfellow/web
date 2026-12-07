/* MY Grammar 2.0 — 문법 레벨 테스트 (Claude)
 * 3모수 문항반응이론(3PL IRT) 컴퓨터 적응형 검사(CAT)
 *   P(정답 | θ) = c + (1 − c) / (1 + e^(−a(θ − b)))     a = 1.3, c = 0.25 (4지선다 찍기)
 *   문항 난이도 b = 층 기준값 + (d − 2) × 0.55            (d: 출제자 난이도 1~3)
 *   능력 = EAP(사후 기대값), 다음 문항 = 가장 덜 본 주제 중에서 지금 θ 정보량 최대 (상위 3개 중 무작위)
 *   너무 빨리 고른 답(1.5초 미만)은 추정에서 빼요. "모르겠어요"는 오답으로 봐요.
 * 결과: 전체 레벨(층 + 하/중/상), 주제별 집(층마다 익힘/거의/아직), 복습할 단원, 틀린 문항 해설.
 * 데이터: window.MG2_BANK (data/test_bank.js), 단원 정보는 window.MG2 (unit.js)
 */
(function () {
  "use strict";
  const A = 1.3, C = 0.25, N_ITEMS = 30, FAST_MS = 1500;
  const FB = {1: -1.6, 2: -0.5, 3: 0.5, 4: 1.5};                       // 층 기준 난이도
  const CUTS = [-2.2, -1.05, 0, 1.0, 2.1];                              // 1층 시작 | 1|2 | 2|3 | 3|4 | 4층 끝
  const GRADES = [["중1", -1.3, 1], ["중2", -0.6, 2], ["중3", 0.1, 3], ["고1", 0.7, 4], ["고2·고3", 1.2, 4]];
  const GRID = []; for (let g = -4; g <= 4.0001; g += 0.05) GRID.push(+g.toFixed(2));
  const P = (t, b) => C + (1 - C) / (1 + Math.exp(-A * (t - b)));
  const INFO = (t, b) => { const p = P(t, b); return A * A * ((p - C) / (1 - C)) ** 2 * ((1 - p) / p); };
  function eap(resp, m, s) {
    const lw = GRID.map(t => -0.5 * ((t - m) / s) ** 2);
    resp.forEach(r => GRID.forEach((t, i) => { const p = P(t, r.b); lw[i] += r.u ? Math.log(p) : Math.log(1 - p); }));
    const mx = Math.max(...lw); let sw = 0, s1 = 0, s2 = 0;
    GRID.forEach((t, i) => { const w = Math.exp(lw[i] - mx); sw += w; s1 += w * t; s2 += w * t * t; });
    const th = s1 / sw; return {theta: th, se: Math.sqrt(Math.max(0, s2 / sw - th * th))};
  }
  function levelOf(th) {
    if (th < CUTS[0]) return {floor: 0, label: "1층 준비 단계", sub: "be동사·일반동사부터 차근차근"};
    if (th >= CUTS[4]) return {floor: 4, label: "4층 고등 완성", sub: "수능 어법 실전 수준"};
    const f = th < CUTS[1] ? 1 : th < CUTS[2] ? 2 : th < CUTS[3] ? 3 : 4, lo = CUTS[f - 1], hi = CUTS[f];
    const k = Math.min(2, Math.floor((th - lo) / ((hi - lo) / 3)));
    return {floor: f, label: `${f}층 ${["중1", "중2", "중3", "고등"][f - 1]} ${["하", "중", "상"][k]}`, sub: ""};
  }

  let G, S;   // G = MG2 helpers, S = 시험 상태
  const bank = () => (window.MG2_BANK || []).map(it => {
    const u = G.units.find(x => x.id === it.unit); if (!u || !Array.isArray(it.o) || it.o.length !== 4) return null;
    return Object.assign({}, it, {floor: u.floor, topic: u.topic, b: FB[u.floor] + ((+it.d || 2) - 2) * 0.55});
  }).filter(Boolean);

  function pick() {
    const used = new Set(S.items.map(x => x.unit)), th = S.est.theta;
    const pool = S.bank.filter(it => !used.has(it.unit));
    const cnt = {}; S.items.forEach(x => cnt[x.topic] = (cnt[x.topic] || 0) + 1);
    const near = pool.filter(it => Math.abs(it.b - th) < 1.3), base = near.length >= 3 ? near : pool;
    const minC = Math.min(...base.map(it => cnt[it.topic] || 0));
    const cand = base.filter(it => (cnt[it.topic] || 0) === minC).sort((x, y) => INFO(th, y.b) - INFO(th, x.b)).slice(0, 3);
    return cand[Math.floor(Math.random() * cand.length)];
  }
  function start(gi) {
    const [, m] = GRADES[gi];
    S = {grade: gi, m, bank: bank(), items: [], resp: [], est: {theta: m, se: 1.2}, t0: 0};
    next();
  }
  function next() {
    if (S.items.length >= N_ITEMS || !S.bank.length) return finish();
    const it = pick(); if (!it) return finish();
    S.cur = it; S.order = G.ordered(it.o); S.sel = null; S.t0 = Date.now();
    draw();
  }
  function answer(choice) {           // choice: 원래 보기 번호(0 = 정답) 또는 -1 = 모르겠어요
    const it = S.cur, ms = Date.now() - S.t0, u = choice === 0 ? 1 : 0;
    S.items.push(it); S.resp.push({it, choice, u, ms, b: it.b, use: choice === -1 || ms >= FAST_MS});
    S.est = eap(S.resp.filter(r => r.use), S.m, 1.2);
    next();
  }

  /* ---------- 결과 ---------- */
  function topicTheta(topic, th) {
    const rs = S.resp.filter(r => r.use && r.it.topic === topic);
    return {n: rs.length, theta: rs.length ? eap(rs, th, 0.7).theta : th};
  }
  function status(tt, f) { return tt >= FB[f] + 0.31 ? "ok" : tt >= FB[f] - 0.3 ? "mid" : "no"; }
  function finish() {
    const th = S.est.theta, lv = levelOf(th), gf = GRADES[S.grade][2];
    const rows = G.TOPICS.map(([t, nm]) => {
      const us = G.units.filter(u => u.topic === t); if (!us.length) return null;
      const tt = topicTheta(t, th), floors = [1, 2, 3, 4].filter(f => us.some(u => u.floor === f));
      return {t, nm, n: tt.n, theta: tt.theta, cells: floors.map(f => ({f, st: status(tt.theta, f)}))};
    }).filter(Boolean);
    const rec = G.units.filter(u => u.floor <= gf).map(u => { const r = rows.find(x => x.t === u.topic); return {u, st: status(r.theta, u.floor), gap: FB[u.floor] + 0.31 - r.theta}; })
      .filter(x => x.st !== "ok").sort((x, y) => x.u.floor - y.u.floor || y.gap - x.gap).slice(0, 8);
    const res = {date: new Date().toISOString(), grade: GRADES[S.grade][0], theta: +th.toFixed(2), se: +S.est.se.toFixed(2), label: lv.label,
      right: S.resp.filter(r => r.u).length, n: S.resp.length, rows: rows.map(r => ({t: r.t, theta: +r.theta.toFixed(2)}))};
    const hist = G.store.get("test.history", []); hist.unshift(res); G.store.set("test.history", hist.slice(0, 20));
    S.done = {th, lv, rows, rec, res};
    draw();
  }

  /* ---------- 화면 ---------- */
  const css = `
.lt .card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;margin:14px 0}
.lt .gr{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
.lt .gr button{min-height:48px;padding:0 18px;border-radius:12px;border:2px solid var(--line);background:var(--bg);font-weight:700;cursor:pointer}
.lt .gr button:hover{border-color:var(--brand)}
.lt .prog{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:6px 0 14px}.lt .prog i{display:block;height:100%;background:var(--brand)}
.lt .item .s{font-size:19px;margin:6px 0 14px;line-height:1.6}
.lt .item .opt{width:100%;text-align:left}.lt .item .opt.sel{border-color:var(--brand);background:var(--mark)}
.lt .big{font-size:34px;font-weight:700;color:var(--brand);line-height:1.2}
.lt .house{width:100%;border-collapse:separate;border-spacing:4px}.lt .house th{text-align:left;font-weight:500;font-size:14px;white-space:nowrap;padding-right:6px}
.lt .house td{height:30px;border-radius:8px;text-align:center;font-size:12px;width:20%}
.lt .house .ok{background:var(--okbg);color:var(--ok)}.lt .house .mid{background:#fff3c4;color:#8a6100}.lt .house .no{background:var(--nobg);color:var(--no)}.lt .house .na{background:transparent}
:root[data-theme=dark] .lt .house .mid{background:#3d3416;color:#ffd866}
.lt .legend{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--soft)}.lt .legend i{display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:4px;vertical-align:-1px}
.lt .recs a{display:flex;gap:8px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin:6px 0;text-decoration:none;color:inherit;background:var(--bg)}
.lt .recs a:hover{border-color:var(--brand)}
.lt details{border-top:1px solid var(--line);padding:8px 0}.lt summary{cursor:pointer}
`;
  function shell(inner) {
    return `<style>${css}</style><div class="hero"><div class="wrap" style="display:block"><h1>문법 레벨 테스트</h1><p class="sub">30문항 · 15분 안팎 · 맞히면 더 어려운, 틀리면 더 쉬운 문제가 나와요.</p><div class="vt"><a href="#course-1">학년 코스</a><a href="#map">문법 지도</a><a href="#test" class="on">레벨 테스트</a></div></div></div><section class="lt"><div class="wrap">${inner}</div></section>`;
  }
  function draw() {
    const host = G.$("#app"), e = G.esc, md = G.md;
    if (!S) {
      const last = G.store.get("test.history", [])[0];
      host.innerHTML = shell(`<div class="card"><h2 style="margin-top:0">이렇게 진행돼요</h2>
        <ul><li>중1부터 고등까지 <b>135개 단원</b>에서 뽑은 문제가 <b>30문항</b> 나와요. 주제(시제, 관계사, 가정법 …)를 골고루 물어봐요.</li>
        <li>맞히면 더 어려운 문제, 틀리면 더 쉬운 문제가 나와요. 그래서 어려운 문제가 나오면 잘하고 있다는 뜻이에요.</li>
        <li>모르는 문제는 찍지 말고 <b>모르겠어요</b>를 눌러요. 그래야 결과가 정확해요.</li>
        <li>끝나면 <b>문법 레벨</b>, <b>주제별 집 그림</b>(어느 층까지 익혔는지), <b>먼저 복습할 단원</b>을 알려 줘요.</li></ul>
        <h3>지금 학년을 골라 시작해요</h3><div class="gr">${GRADES.map((g, i) => `<button data-lt-start="${i}">${g[0]}</button>`).join("")}</div>
        <p class="note">학년은 첫 문제의 난이도만 정해요. 결과는 실력대로 나와요.</p></div>
        ${last ? `<div class="card"><b>지난 결과</b> · ${e(new Date(last.date).toLocaleDateString("ko-KR"))} · ${e(last.grade)} · <b>${e(last.label)}</b> (${last.right}/${last.n})</div>` : ""}`);
      return;
    }
    if (S.done) {
      const {lv, rows, rec} = S.done, wrong = S.resp.filter(r => !r.u);
      const cell = c => `<td class="${c.st}">${["", "중1", "중2", "중3", "고등"][c.f]}</td>`;
      host.innerHTML = shell(`<div class="card"><div class="note">나의 문법 레벨</div><div class="big">${e(lv.label)}</div>${lv.sub ? `<div>${e(lv.sub)}</div>` : ""}
        <p>${S.resp.length}문항 중 <b>${S.resp.filter(r => r.u).length}개</b> 맞혔어요. 문제마다 난이도가 달라서 맞힌 개수보다 <b>어떤 난이도까지 맞혔는지</b>로 레벨을 정해요. 30문항 검사라 앞뒤 한 단계(예: 중2 중~중2 상) 정도 차이는 있을 수 있어요.</p>
        <div class="row"><button class="btn" data-lt-again>처음으로</button></div></div>
        <div class="card"><h2 style="margin-top:0">주제별 집 그림</h2><p class="note">칸 하나가 그 주제의 한 층(학년)이에요. 주제마다 1~2문항으로 본 추정이라 참고용이에요.</p>
        <div class="legend"><span><i style="background:var(--okbg)"></i>익혔어요</span><span><i style="background:#fff3c4"></i>거의 다 왔어요</span><span><i style="background:var(--nobg)"></i>아직이에요</span></div>
        <table class="house">${rows.map(r => `<tr><th>${e(r.nm)}</th>${[1, 2, 3, 4].map(f => { const c = r.cells.find(x => x.f === f); return c ? cell(c) : '<td class="na"></td>'; }).join("")}</tr>`).join("")}</table></div>
        <div class="card recs"><h2 style="margin-top:0">먼저 복습할 단원</h2>${rec.length ? rec.map(x => `<a href="#${e(x.u.id)}"><span class="chip2">${e(x.u.topicName)}</span><span class="note">${["", "중1", "중2", "중3", "고등"][x.u.floor]}</span><b>${md(x.u.title)}</b></a>`).join("") : "<p>지금 학년까지의 단원은 거의 다 익혔어요. 다음 층 단원으로 올라가 봐요!</p>"}</div>
        <div class="card"><h2 style="margin-top:0">틀린 문제 다시 보기 <span class="note">${wrong.length}개</span></h2>${wrong.map(r => { const it = r.it, u = G.units.find(x => x.id === it.unit);
          return `<details><summary>${md(it.q)} <span class="note">· ${e(u.topicName)} ${["", "중1", "중2", "중3", "고등"][u.floor]}</span></summary>${it.s ? `<p class="en">${md(it.s)}</p>` : ""}<p>정답: <b class="en">${md(it.o[0])}</b>${r.choice > 0 ? ` · 내 답: <span class="en" style="color:var(--no)">${md(it.o[r.choice])}</span>` : " · 모르겠어요"}</p><p>${md(it.why)}</p><a href="#${e(u.id)}">이 단원 공부하기 →</a></details>`; }).join("") || "<p>모두 맞혔어요!</p>"}</div>`);
      return;
    }
    const it = S.cur, k = S.items.length;
    host.innerHTML = shell(`<div class="card item"><div class="note">${k + 1} / ${N_ITEMS}</div><div class="prog"><i style="width:${k / N_ITEMS * 100}%"></i></div>
      <div class="qq">${md(it.q)}</div>${it.s ? `<div class="s en">${md(it.s)}</div>` : ""}
      <div class="opts" style="flex-direction:column">${S.order.map(([t, i]) => `<button class="opt en" data-lt-o="${i}">${md(t)}</button>`).join("")}</div>
      <div class="row"><button class="btn" data-lt-next disabled>다음 →</button><button class="btn ghost" data-lt-skip>모르겠어요</button></div></div>`);
  }

  document.addEventListener("click", ev => {
    if (!G || location.hash !== "#test") return;
    const s = ev.target.closest("[data-lt-start]"); if (s) { start(+s.dataset.ltStart); window.scrollTo(0, 0); return; }
    const o = ev.target.closest("[data-lt-o]"); if (o) { S.sel = +o.dataset.ltO; document.querySelectorAll("[data-lt-o]").forEach(b => b.classList.toggle("sel", b === o)); document.querySelector("[data-lt-next]").disabled = false; return; }
    if (ev.target.closest("[data-lt-next]") && S && S.sel != null) return answer(S.sel);
    if (ev.target.closest("[data-lt-skip]") && S) return answer(-1);
    if (ev.target.closest("[data-lt-again]")) { S = null; draw(); window.scrollTo(0, 0); }
  });

  window.MG2_TEST = {
    render(host) { G = window.MG2; if (!S || S.done) S = null; draw(); },
    _sim: { P, eap, levelOf, FB, bank: () => (G = window.MG2, bank()) }   // 시뮬레이션·검사용
  };
  if (location.hash === "#test" && window.MG2) window.MG2_TEST.render();
})();
