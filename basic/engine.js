// MY Basic Test — 평가 알고리즘 (화면과 분리된 순수 계산 모듈, node 에서도 실행 가능)
//
//  · 6개 진단 영역(알파벳 → 파닉스 → 사이트워드 → 기초 어휘 → 문장 읽기 → 기초 문법)을 순서대로 봐요.
//  · 모든 문항은 MY Level Test 와 같은 θ 눈금에 놓여 있어요 (Pre-A1|A1 = -2, A1|A2 = -1).
//  · 3모수 문항반응이론(3PL IRT): P(정답 | θ) = c + (1 − c) / (1 + e^(−a(θ − b))), a = 1.3, c = 0.2
//  · 능력 추정 = EAP(격자 −7 ~ 3), 다음 문항 = 지금 θ 에서 정보량이 큰 상위 3문항 중 무작위 (영역 안에서)
//  · 영역별 시작·중지 규칙 (표준화 진단검사의 basal/ceiling 규칙):
//      - 숙달 조기 통과: 알파벳·사이트워드는 처음 3문항, 파닉스는 처음 4문항을 모두 맞히면 그 영역을 끝내요.
//      - 중지: 한 영역에서 3문항 연속 틀리거나 '모르겠어요'면 그 영역을 끝내요 (좌절 줄이기).
//      - 부담 줄이기: 알파벳·파닉스를 마친 뒤 θ 가 아주 낮으면(알파벳 단계) 나머지 영역은 3문항씩만 봐요.
//  · 너무 빨리 고른 답(찍기 의심)은 추정에서 빼요.
//  · 결과: 종합 세분 레벨(알파벳 단계 · Pre-A1 하/중/상 · A1 하/중/상 · A2 이상), Lexile(BR), AR, 영역별 숙달도(%)
(function (root) {
  "use strict";
  var A = 1.3, C = 0.2;
  var GRID = []; for (var g = -7; g <= 3.0001; g += 0.05) GRID.push(Math.round(g * 100) / 100);
  var PRIOR = { m: -3, s: 1.6 };

  function P(theta, b) { return C + (1 - C) / (1 + Math.exp(-A * (theta - b))); }
  function P0(theta, b) { return 1 / (1 + Math.exp(-A * (theta - b))); } // 찍기를 뺀 '진짜로 아는' 확률
  function info(theta, b) { var p = P(theta, b); return A * A * Math.pow((p - C) / (1 - C), 2) * ((1 - p) / p); }
  function eap(resp, prior) {
    prior = prior || PRIOR;
    var lw = GRID.map(function (t) { var z = (t - prior.m) / prior.s; return -0.5 * z * z; });
    resp.forEach(function (r) { for (var i = 0; i < GRID.length; i++) { var p = P(GRID[i], r.b); lw[i] += r.u ? Math.log(p) : Math.log(1 - p); } });
    var mx = Math.max.apply(null, lw), sw = 0, s1 = 0, s2 = 0;
    for (var i = 0; i < GRID.length; i++) { var w = Math.exp(lw[i] - mx); sw += w; s1 += w * GRID[i]; s2 += w * GRID[i] * GRID[i]; }
    var m = s1 / sw; return { theta: m, se: Math.sqrt(Math.max(0, s2 / sw - m * m)) };
  }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 1e9) / 1e9; }; }
  function shuffle(arr, rnd) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function interp(pts, x) {
    if (x <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) if (x <= pts[i][0]) { var p = pts[i - 1], q = pts[i]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); }
    return pts[pts.length - 1][1];
  }

  // ---------------- 영역 규칙 ----------------
  var ORDER = ["alpha", "phonics", "sight", "vocab", "read", "gram"];
  var RULES = {
    alpha: { min: 3, max: 5, mastery: 3 },
    phonics: { min: 3, max: 6, mastery: 4 },
    sight: { min: 3, max: 5, mastery: 3 },
    vocab: { min: 3, max: 6, mastery: 0 },
    read: { min: 3, max: 6, mastery: 0 },
    gram: { min: 3, max: 6, mastery: 0 }
  };
  var STOP_RUN = 3, LOW_THETA = -4.6, LOW_MAX = 3;
  function maxItems() { var n = 0; ORDER.forEach(function (s) { n += RULES[s].max; }); return n; }

  function itemB(it, override) { return override && override[it.id] != null ? override[it.id] : it.b; }
  function byId(bank) { if (!bank._by) { bank._by = {}; bank.items.forEach(function (it) { bank._by[it.id] = it; }); } return bank._by; }

  // 찍기 의심: 그림·글자 문항 0.8초 미만, 짧은 글 문항 2.5초 미만, 그 밖 1초 미만
  function isRapid(r) { if (r.dk) return false; return r.ms < (r.p ? 2500 : r.big ? 800 : 1000); }
  function toIrt(resp, override) {
    return resp.filter(function (r) { return !isRapid(r); }).map(function (r) { return { b: override && override[r.id] != null ? override[r.id] : r.b, u: r.ok ? 1 : 0 }; });
  }
  function liveTheta(S, override) { return eap(toIrt(S.resp, override), PRIOR); }

  // 영역 진행 상황
  function strandResp(S, s) { return S.resp.filter(function (r) { return r.s === s; }); }
  function strandMax(S, s) {
    var mx = RULES[s].max;
    if (S.low && ORDER.indexOf(s) >= 2) mx = Math.min(mx, LOW_MAX);
    return mx;
  }
  // 이 영역을 끝낼지: null = 계속, 아니면 끝난 이유
  function strandStop(S, s) {
    var arr = strandResp(S, s), R = RULES[s], n = arr.length;
    if (!n) return null;
    if (R.mastery && n === R.mastery && arr.every(function (r) { return r.ok; })) return "mastery";
    if (n >= STOP_RUN && arr.slice(-STOP_RUN).every(function (r) { return !r.ok; })) return "stop";
    if (n >= strandMax(S, s)) return "max";
    return null;
  }
  // 다음 문항 (null = 시험 끝). S.si 는 지금 영역 번호
  function nextItem(S, bank, rnd, override) {
    while (S.si < ORDER.length) {
      var s = ORDER[S.si], why = strandStop(S, s);
      if (!why) {
        var used = {}; S.resp.forEach(function (r) { used[r.id] = 1; });
        var th = liveTheta(S, override).theta;
        var cand = bank.items.filter(function (it) { return it.s === s && !used[it.id]; })
          .map(function (it) { return { it: it, i: info(th, itemB(it, override)) }; })
          .sort(function (x, y) { return y.i - x.i; });
        if (cand.length) { var top = cand.slice(0, 3); return top[Math.floor(rnd() * top.length)].it; }
        why = "max";
      }
      S.stops = S.stops || {}; S.stops[s] = why;
      S.si++;
      // 알파벳·파닉스가 끝났을 때 아주 낮은 단계면 나머지 영역을 짧게 해요
      if (S.si === 2) S.low = liveTheta(S, override).theta < LOW_THETA;
    }
    return null;
  }
  // 정답이 1~4번에 고르게 가도록: 4문항마다 [0,1,2,3] 위치를 한 번씩 써요
  function arrange(S, rnd) {
    if (!S.bag || !S.bag.length) S.bag = shuffle([0, 1, 2, 3], rnd);
    var pos = S.bag.pop(), others = shuffle([1, 2, 3], rnd), order = [];
    for (var k = 0; k < 4; k++) order.push(k === pos ? 0 : others.shift());
    return order;
  }

  // ---------------- 환산 ----------------
  // 세분 레벨: θ 경계
  var LEVELS = [
    { code: "S0", cefr: "Pre-A1", sub: "", label: "알파벳 단계", hi: -4.6 },
    { code: "P1", cefr: "Pre-A1", sub: "하", label: "Pre-A1 하", hi: -3.73 },
    { code: "P2", cefr: "Pre-A1", sub: "중", label: "Pre-A1 중", hi: -2.87 },
    { code: "P3", cefr: "Pre-A1", sub: "상", label: "Pre-A1 상", hi: -2.0 },
    { code: "A1L", cefr: "A1", sub: "하", label: "A1 하", hi: -1.67 },
    { code: "A1M", cefr: "A1", sub: "중", label: "A1 중", hi: -1.33 },
    { code: "A1H", cefr: "A1", sub: "상", label: "A1 상", hi: -1.0 },
    { code: "A2", cefr: "A2", sub: "", label: "A2 이상", hi: 99 }
  ];
  function levelOf(theta) { for (var i = 0; i < LEVELS.length; i++) if (theta < LEVELS[i].hi) return LEVELS[i]; return LEVELS[LEVELS.length - 1]; }
  function levelByCode(c) { return LEVELS.filter(function (l) { return l.code === c; })[0] || LEVELS[0]; }
  // Lexile: MY Level Test 와 같은 변환(-2 → 200L, -1 → 450L)을 아래로 늘린 것. 0L 미만은 BR(Beginning Reader)
  var LEX_PTS = [[-6, -500], [-4.5, -300], [-2, 200], [-1, 450], [0, 700]];
  function lexileOf(theta) { return Math.round(interp(LEX_PTS, theta) / 10) * 10; }
  function lexLabel(l) { return l < 0 ? "BR" + Math.abs(l) + "L" : l + "L"; }
  var AR_PTS = [[-500, 0.1], [-300, 0.1], [0, 0.6], [100, 1.1], [200, 1.4], [300, 1.9], [400, 2.4], [500, 3.0], [700, 4.3]];
  function arOf(lex) { return Math.max(0.1, Math.round(interp(AR_PTS, lex) * 10) / 10); }
  // 기초 어휘 크기 (MY Level Test 의 어휘 눈금 -2 → 750단어, -1 → 1,500단어를 아래로 늘림)
  var VOC_PTS = [[-5.5, 0], [-4.5, 30], [-3.5, 150], [-2.75, 400], [-2, 750], [-1, 1500], [0, 2500]];
  function vocabSize(theta) { return Math.max(0, Math.round(interp(VOC_PTS, theta) / 10) * 10); }

  // ---------------- 최종 결과 ----------------
  function finalize(S, bank, override) {
    var all = S.resp, eAll = eap(toIrt(all, override), PRIOR), th = eAll.theta;
    var lv = levelOf(th), names = {}; bank.strands.forEach(function (x) { names[x.id] = x; });
    var strands = ORDER.map(function (s) {
      var arr = strandResp(S, s), e = eap(toIrt(arr, override), { m: th, s: 1.0 });
      var pool = bank.items.filter(function (it) { return it.s === s; });
      var m = pool.reduce(function (t, it) { return t + P0(e.theta, itemB(it, override)); }, 0) / pool.length;
      var pct = Math.round(m * 100);
      return { id: s, name: names[s].name, ico: names[s].ico, theta: r2(e.theta), pct: pct, band: pct >= 80 ? "ok" : pct >= 50 ? "mid" : "low",
        n: arr.length, ok: arr.filter(function (r) { return r.ok; }).length, stop: (S.stops || {})[s] || "" };
    });
    var by = {}; strands.forEach(function (x) { by[x.id] = x; });
    var focus = strands.filter(function (x) { return x.band === "low"; })[0] || strands.filter(function (x) { return x.band === "mid"; })[0] || null;
    var lex = lexileOf(th), ar = arOf(lex);
    var rapid = all.filter(isRapid).length, dk = all.filter(function (r) { return r.dk; }).length;
    var flags = [];
    if (rapid >= Math.max(3, all.length * 0.2)) flags.push("rapid");
    if (dk >= all.length * 0.6 && all.length >= 10) flags.push("many_dk");
    return {
      v: 1,
      theta: r2(th), se: r2(eAll.se),
      level: lv.code, label: lv.label, cefr: lv.cefr, sub: lv.sub,
      range: [levelOf(th - eAll.se).label, levelOf(th + eAll.se).label],
      lexile: lex, lexLabel: lexLabel(lex), ar: ar,
      vocab: vocabSize(by.vocab.theta * 0.7 + th * 0.3),
      sight: Math.round(by.sight.pct / 100 * 220),
      strands: strands, focus: focus ? focus.id : "",
      items: all.length, correct: all.filter(function (r) { return r.ok; }).length, rapid: rapid, dontKnow: dk, flags: flags
    };
  }
  function r2(x) { return Math.round(x * 100) / 100; }

  // ---------------- 문항 보정 (교사 화면) ----------------
  function calibrate(records, bank) {
    var byItem = {};
    records.forEach(function (rec) {
      if (rec.theta == null) return;
      (rec.resp || []).forEach(function (r) { if (isRapid(r)) return; (byItem[r.id] || (byItem[r.id] = [])).push({ th: rec.theta, u: r.ok ? 1 : 0, ms: r.ms }); });
    });
    return bank.items.map(function (it) {
      var d = byItem[it.id] || [], n = d.length, best = null;
      var p = n ? d.filter(function (x) { return x.u; }).length / n : null;
      if (n >= 5) {
        var bestLL = -Infinity;
        for (var b = -6.5; b <= 1.001; b += 0.05) {
          var ll = -0.5 * Math.pow(b - it.b, 2);
          d.forEach(function (x) { var pp = P(x.th, b); ll += x.u ? Math.log(pp) : Math.log(1 - pp); });
          if (ll > bestLL) { bestLL = ll; best = Math.round(b * 100) / 100; }
        }
      }
      return { id: it.id, s: it.s, b: it.b, n: n, p: p, bNew: best,
        expP: n ? d.reduce(function (t, x) { return t + P(x.th, it.b); }, 0) / n : null,
        avgMs: n ? Math.round(d.reduce(function (t, x) { return t + (x.ms || 0); }, 0) / n) : null,
        q: it.k + (it.show ? " " + it.show : "") };
    });
  }

  root.BT = {
    P: P, P0: P0, info: info, eap: eap, rng: rng, shuffle: shuffle, interp: interp,
    ORDER: ORDER, RULES: RULES, maxItems: maxItems, itemB: itemB, byId: byId, isRapid: isRapid,
    liveTheta: liveTheta, nextItem: nextItem, arrange: arrange, strandResp: strandResp,
    LEVELS: LEVELS, levelOf: levelOf, levelByCode: levelByCode, lexileOf: lexileOf, lexLabel: lexLabel, arOf: arOf, vocabSize: vocabSize,
    finalize: finalize, calibrate: calibrate
  };
})(typeof window !== "undefined" ? window : globalThis);
