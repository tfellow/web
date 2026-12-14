/* MY Grammar Test — 채점 엔진 (Claude). MY Grammar 2.0의 레벨 테스트(2026-12-07)를 따로 떼어 낸 것이에요.
 * 3모수 문항반응이론(3PL IRT) 컴퓨터 적응형 검사(CAT)
 *   P(정답 | θ) = c + (1 − c) / (1 + e^(−a(θ − b)))     a = 1.3, c = 0.25 (4지선다 찍기)
 *   문항 난이도 b = 층 기준값 + (d − 2) × 0.55            (d: 출제자 난이도 1~3)
 *   능력 = EAP(사후 기대값), 다음 문항 = 가장 덜 본 주제 중에서 지금 θ 정보량 최대 (상위 3개 중 무작위)
 *   너무 빨리 고른 답(1.5초 미만)은 추정에서 빼요. "모르겠어요"는 오답으로 봐요.
 * 문항: window.MG2_BANK (../grammar2/data/test_bank.js, 537문항), 단원: window.MG2_UNITS (../grammar2/data/index.js)
 * 정답은 늘 보기 o[0]이라 화면에서 순서를 바꿔 보여 줘요.
 */
(function () {
  "use strict";
  const A = 1.3, C = 0.25, N_ITEMS = 30, FAST_MS = 1500;
  const FB = {1: -1.6, 2: -0.5, 3: 0.5, 4: 1.5};                       // 층 기준 난이도
  const CUTS = [-2.2, -1.05, 0, 1.0, 2.1];                              // 1층 시작 | 1|2 | 2|3 | 3|4 | 4층 끝
  const GRADES = [["중1", -1.3, 1], ["중2", -0.6, 2], ["중3", 0.1, 3], ["고1", 0.7, 4], ["고2·고3", 1.2, 4]];
  const FLOORS = ["", "중1", "중2", "중3", "고등"];
  const TOPICS = [["BE","be동사"],["VRB","일반동사"],["NOU","명사와 관사"],["PRN","대명사"],["TNS","시제"],["MOD","조동사"],["SEN","문장의 종류"],["STR","문장의 형식"],["INF","to부정사"],["GER","동명사"],["PTC","분사"],["PAS","수동태"],["ADJ","형용사와 부사"],["CMP","비교"],["PRP","전치사"],["CNJ","접속사"],["REL","관계사"],["SUB","가정법"],["AGR","일치와 화법"],["SPC","특수 구문"]];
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
    return {floor: f, label: `${f}층 ${FLOORS[f]} ${["하", "중", "상"][k]}`, sub: ""};
  }
  // 문법 지수: θ를 100G~900G로 옮긴 점수 (500G = 중3 시작 무렵, 층 경계 280·400·500·600·710G)
  const gIndex = th => Math.max(100, Math.min(900, Math.round((500 + 100 * th) / 10) * 10));
  // CEFR 참고 수준: 층(중1~고등)이 다루는 문법 범위를 English Grammar Profile 레벨에 맞춘 것
  function cefrOf(th) {
    if (th < CUTS[0]) return "Pre-A1";
    if (th >= CUTS[4]) return "B2";
    const f = th < CUTS[1] ? 1 : th < CUTS[2] ? 2 : th < CUTS[3] ? 3 : 4, lo = CUTS[f - 1], hi = CUTS[f];
    const k = Math.min(2, Math.floor((th - lo) / ((hi - lo) / 3)));
    return [null, ["A1", "A1", "A1"], ["A1+", "A2", "A2"], ["A2", "A2", "A2+"], ["B1", "B1", "B1+"]][f][k];
  }
  const status = (tt, f) => tt >= FB[f] + 0.31 ? "ok" : tt >= FB[f] - 0.3 ? "mid" : "no";

  /* 단원·문항 */
  const tIdx = t => { const i = TOPICS.findIndex(x => x[0] === t); return i < 0 ? 99 : i; };
  const nOf = u => +String(u.id).split("-").pop() || 0;
  const units = (window.MG2_UNITS || []).slice().sort((a, b) => a.floor - b.floor || tIdx(a.topic) - tIdx(b.topic) || nOf(a) - nOf(b));
  const unitById = new Map(units.map(u => [u.id, u]));
  const bank = (window.MG2_BANK || []).map(it => {
    const u = unitById.get(it.unit); if (!u || !Array.isArray(it.o) || it.o.length !== 4) return null;
    return Object.assign({}, it, {floor: u.floor, topic: u.topic, b: FB[u.floor] + ((+it.d || 2) - 2) * 0.55});
  }).filter(Boolean);
  const itemById = new Map(bank.map(it => [it.id, it]));

  /* 시험 진행: 상태 S는 저장할 수 있게 문항 ID만 들고 있어요 */
  function newRun(gi) {
    return {grade: gi, m: GRADES[gi][1], items: [], resp: [], started: new Date().toISOString(), cur: null};
  }
  function estimate(S) {
    const rs = S.resp.map(r => ({u: r.u, b: itemById.get(r.id).b, use: r.use})).filter(r => r.use);
    return eap(rs, S.m, 1.2);
  }
  function pick(S) {
    const used = new Set(S.items.map(id => itemById.get(id).unit)), th = estimate(S).theta;
    const pool = bank.filter(it => !used.has(it.unit));
    if (!pool.length) return null;
    const cnt = {}; S.items.forEach(id => { const t = itemById.get(id).topic; cnt[t] = (cnt[t] || 0) + 1; });
    const near = pool.filter(it => Math.abs(it.b - th) < 1.3), base = near.length >= 3 ? near : pool;
    const minC = Math.min(...base.map(it => cnt[it.topic] || 0));
    const cand = base.filter(it => (cnt[it.topic] || 0) === minC).sort((x, y) => INFO(th, y.b) - INFO(th, x.b)).slice(0, 3);
    return cand[Math.floor(Math.random() * cand.length)].id;
  }
  /* 다음 문항 ID를 S.cur에 넣어요. 끝났으면 false */
  function next(S) {
    if (S.items.length >= N_ITEMS) return false;
    S.cur = pick(S);
    return !!S.cur;
  }
  /* choice: 원래 보기 번호(0 = 정답) 또는 -1 = 모르겠어요 */
  function answer(S, choice, ms) {
    const id = S.cur; S.cur = null;
    S.items.push(id);
    S.resp.push({id, c: choice, u: choice === 0 ? 1 : 0, ms, use: choice === -1 || ms >= FAST_MS});
  }

  /* 결과: 저장할 행과 화면에 필요한 값 */
  function topicRows(resp, th) {
    return TOPICS.map(([t, nm]) => {
      const us = units.filter(u => u.topic === t); if (!us.length) return null;
      const rs = resp.filter(r => r.use && itemById.get(r.id).topic === t).map(r => ({u: r.u, b: itemById.get(r.id).b}));
      return {t, nm, n: rs.length, theta: rs.length ? eap(rs, th, 0.7).theta : th};
    }).filter(Boolean);
  }
  function recommend(rows, gradeFloor) {
    return units.filter(u => u.floor <= gradeFloor).map(u => {
      const r = rows.find(x => x.t === u.topic); if (!r) return null;
      return {u, st: status(r.theta, u.floor), gap: FB[u.floor] + 0.31 - r.theta};
    }).filter(x => x && x.st !== "ok").sort((x, y) => x.u.floor - y.u.floor || y.gap - x.gap).slice(0, 8).map(x => x.u.id);
  }
  function finish(S) {
    const est = estimate(S), th = est.theta, lv = levelOf(th), gf = GRADES[S.grade][2];
    const rows = topicRows(S.resp, th);
    const now = new Date();
    return {
      started_at: S.started,
      duration_sec: Math.max(0, Math.round((now - new Date(S.started)) / 1000)),
      grade_pick: GRADES[S.grade][0],
      floor: lv.floor, label: lv.label,
      theta: +th.toFixed(2), se: +est.se.toFixed(2),
      n_right: S.resp.filter(r => r.u).length, n_items: S.resp.length,
      result: {rows: rows.map(r => ({t: r.t, theta: +r.theta.toFixed(2), n: r.n})), rec: recommend(rows, gf)},
      responses: S.resp.map(r => ({id: r.id, c: r.c, u: r.u, ms: r.ms}))
    };
  }
  /* 저장된 결과로 주제별 집 그림 칸을 만들어요 */
  function houseRows(result) {
    const saved = new Map(((result && result.rows) || []).map(r => [r.t, r]));
    return TOPICS.map(([t, nm]) => {
      const us = units.filter(u => u.topic === t); if (!us.length) return null;
      const r = saved.get(t); if (!r) return null;
      const floors = [1, 2, 3, 4].filter(f => us.some(u => u.floor === f));
      return {t, nm, n: r.n, cells: floors.map(f => ({f, st: status(r.theta, f)}))};
    }).filter(Boolean);
  }

  window.GT = {N_ITEMS, FAST_MS, GRADES, FLOORS, TOPICS, units, unitById, bank, itemById,
    newRun, next, answer, finish, estimate, levelOf, gIndex, cefrOf, houseRows, status, _sim: {P, eap, FB}};
})();
