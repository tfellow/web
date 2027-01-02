/* MY Word Voyage · 규칙 (Claude). 화면은 이 파일의 window.WV 와 api.js 의 window.WV_API 만 써요.
 * 단어 자료, 계획, 오늘 목록, 문제 만들기, 복습 간격이 여기 있어요. apply() 는 supabase_wv.sql 의 wv_save 와 같은 규칙이에요. */
(function (root) {
"use strict";
const WV = root.WV = {}, DAY = 864e5, IV = [0, 1, 3, 7, 21, 60], DATA_V = 5;
WV.IV = IV;

/* ---------- 날짜 (모두 'YYYY-MM-DD' 글자, 서버의 today 기준) ---------- */
WV.plus = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
WV.diff = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);   // b - a
WV.dow = d => new Date(d + "T00:00:00Z").getUTCDay() || 7;                                             // 1 월 … 7 일
WV.dayKo = d => { const [, m, x] = d.split("-").map(Number); return m + "월 " + x + "일"; };
const DOW = ["", "월", "화", "수", "목", "금", "토", "일"];
WV.daysKo = l => { const s = [...l].sort().join(""); return s === "1234567" ? "매일" : s === "12345" ? "월~금" : s === "67" ? "토·일" : [...s].map(n => DOW[n]).join("·"); };

/* ---------- 난수 (같은 씨앗이면 같은 순서) ---------- */
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let a = hash(seed); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const shuffle = (l, r) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
WV.hash = hash; WV.shuffle = (l, seed) => shuffle(l, rng(seed));

/* ---------- 단어 자료 ---------- */
const byId = new Map(), twins = new Map(); let D = null;   // twins: 단어 글자 → 그 단어의 모든 뜻
const LEVELS = [["A1", "초등 기본"], ["A1", "중학교 첫걸음"], ["A2", "중1 기초"], ["A2", "중1 탄탄"], ["B1", "중2 기본"], ["B1", "중2 탄탄"], ["B1", "중3 기본"], ["B2", "중3 탄탄"], ["B2", "고등 준비"], ["C1", "고등 도전"]];
/* raw = data/words.json. 한 단어 = [번호, 단어, 품사, 뜻, 갈래들, 단계, CEFR, 교육과정, 빈도 띠, 풀이, 예문({ } 는 정답 자리), 해석] · 쉬운 것부터 차례로 */
WV.use = raw => {
  byId.clear(); twins.clear();
  const words = raw.words.map((a, ord) => { const w = { id: a[0], w: a[1], pos: a[2].split(",")[0], pos2: a[2].split(",")[1] || "", ko: a[3], cats: a[4].split(","), lv: a[5], cefr: a[6], cur: a[7], band: a[8], en: a[9], ex: a[10].replace(/[{}]/g, ""), exKo: a[11], ord };
    const m = a[10].match(/^(.*?)\{(.+?)\}(.*)$/s); w.gap = m ? { pre: m[1], form: m[2], post: m[3] } : null; byId.set(w.id, w); const k = w.w.toLowerCase(); twins.has(k) ? twins.get(k).push(w) : twins.set(k, [w]); return w; });
  D = { words, cats: raw.cats, books: raw.books };
  WV.words = words; WV.topics = raw.cats.map(([id, ko]) => ({ id, ko, n: words.filter(w => w.cats.includes(id)).length }));
  /* books = [{id, title, short, grade(1·2·3, 0 = 교육과정), unit('과'|'일차'|''), lessons:[{n, ids}]}] */
  WV.books = raw.books;
  WV.levels = LEVELS.map(([cefr, name], i) => ({ n: i + 1, cefr, name, ids: words.filter(w => w.lv === i + 1).map(w => w.id) }));
  return WV;
};
WV.load = async () => {
  if (D) return WV;
  const url = "data/words.json?v=" + DATA_V; let r = null, box = null;
  try { box = await caches.open("wv-words"); r = await box.match(url); } catch (e) { box = null; }
  if (!r) { r = await fetch(url); if (!r.ok) throw new Error("단어를 불러오지 못했어요. 인터넷을 확인하고 새로고침해 주세요.");
    if (box) { try { for (const k of await box.keys()) await box.delete(k); await box.put(url, r.clone()); } catch (e) {} } }
  return WV.use(await r.json());
};
WV.word = id => byId.get(id) || null;
const POS = { n: "명사", v: "동사", adj: "형용사", adv: "부사", prep: "전치사", conj: "접속사", pron: "대명사", det: "한정사", num: "수", int: "감탄사", phr: "숙어" };
WV.posKo = w => typeof w === "string" ? POS[w] || "" : [w.pos, w.pos2].filter(Boolean).map(p => POS[p] || "").join(" · ");
WV.find = (text, max = 30) => { const q = String(text).trim().toLowerCase(); if (!q) return []; const ko = /[가-힣]/.test(q);
  return D.words.filter(w => ko ? w.ko.includes(q) : w.w.toLowerCase().includes(q)).sort((a, b) => ko ? a.ord - b.ord : (a.w.toLowerCase().indexOf(q) - b.w.toLowerCase().indexOf(q)) || a.w.length - b.w.length).slice(0, max); };

/* ---------- 계획 ----------
 * plan = { v:1, src:{t:'level', lv:4, by:'vt'|'self'|'quick'|'rec'} | {t:'book', books:[{id, ls:[1,2]}]} | {t:'topic', cats:['food'], lv:[2,6]} | {t:'mine', ids:[…]},
 *          n:10, days:[1..7], order:'easy'|'book'|'mix', phr:true, set:5|10|0(한 번에), rev:40, revFirst:false,
 *          q:{listen:true, def:false, cloze:true, spell:'tile'|'type'|'off'}, card:{auto:true, def:true, hide:true}, skip:[…], seed:123 } */
WV.defaults = () => ({ v: 1, src: { t: "level", lv: 3, by: "self" }, n: 10, days: [1, 2, 3, 4, 5, 6, 7], order: "easy", phr: true, set: 5, rev: 40, revFirst: false,
  q: { listen: true, def: false, cloze: true, spell: "tile" }, card: { auto: true, def: true, hide: true }, skip: [], seed: 1 + Math.floor(Math.random() * 1e6) });
WV.fill = p => { const d = WV.defaults(); if (!p) return d; return { ...d, seed: 7, ...p, q: { ...d.q, ...p.q }, card: { ...d.card, ...p.card }, skip: p.skip || [] }; };
WV.presets = [5, 10, 15, 20, 30];
/* 이 계획으로 배울 단어 번호 (순서대로). 이미 배운 단어도 들어 있어요 */
WV.planIds = plan => {
  const p = WV.fill(plan), s = p.src; let l = [];
  if (s.t === "level") l = D.words.filter(w => w.lv >= s.lv).map(w => w.id);
  else if (s.t === "book") { const seen = new Set(); for (const b of s.books || []) { const B = D.books.find(x => x.id === b.id); if (B) for (const L of B.lessons) if (b.ls.includes(L.n)) for (const i of L.ids) if (!seen.has(i)) { seen.add(i); l.push(i); } } }
  else if (s.t === "topic") { const [a, b] = s.lv || [1, 10]; l = D.words.filter(w => w.lv >= a && w.lv <= b && w.cats.some(c => (s.cats || []).includes(c))).map(w => w.id); }
  else if (s.t === "mine") l = [...new Set(s.ids || [])];
  l = l.filter(i => byId.has(i) && !p.skip.includes(i) && (p.phr || s.t === "mine" || byId.get(i).pos !== "phr"));
  if (p.order === "easy" && s.t !== "level") l.sort((a, b) => byId.get(a).ord - byId.get(b).ord);
  if (p.order === "mix") { if (s.t === "level") { const out = []; for (let n = s.lv; n <= 10; n++) out.push(...WV.shuffle(l.filter(i => byId.get(i).lv === n), p.seed + ":" + n)); l = out; } else l = WV.shuffle(l, p.seed); }
  return l;
};
WV.srcKo = plan => { const s = plan.src;
  if (s.t === "level") return WV.levels[s.lv - 1].n + "단계 " + WV.levels[s.lv - 1].name + "부터";
  if (s.t === "book") { const l = (s.books || []).map(b => { const B = D.books.find(x => x.id === b.id); if (!B) return ""; const all = B.lessons.length === b.ls.length; return B.short + (all ? "" : " " + WV.spanKo(b.ls) + B.unit); }).filter(Boolean); return l.length > 2 ? l[0] + " 외 " + (l.length - 1) + "권" : l.join(", "); }
  if (s.t === "topic") { const l = (s.cats || []).map(c => (WV.topics.find(t => t.id === c) || {}).ko).filter(Boolean); return "주제: " + (l.length > 2 ? l.slice(0, 2).join(", ") + " 외 " + (l.length - 2) : l.join(", ")); }
  return "내가 담은 단어 " + (s.ids || []).length + "개"; };
WV.spanKo = l => { const s = [...l].sort((a, b) => a - b), out = []; for (let i = 0; i < s.length;) { let j = i; while (s[j + 1] === s[j] + 1) j++; out.push(j > i ? s[i] + "~" + s[j] : "" + s[i]); i = j + 1; } return out.join(", "); };
/* 계획을 고를 때 보여 줄 예상: 남은 단어, 공부할 날 수, 끝나는 날, 하루 시간(분) */
WV.estimate = (plan, st) => { const p = WV.fill(plan), done = st.words, ids = WV.planIds(p), left = ids.filter(i => !done.has(i)).length, need = Math.ceil(left / p.n);
  const arrive = n => { let end = st.today, k = Math.ceil(n / p.n), guard = 0; if (p.days.length && n) { let d = st.today; while (k > 0 && guard++ < 6000) { if (p.days.includes(WV.dow(d))) { k--; end = d; } if (k > 0) d = WV.plus(d, 1); } } return end; }, end = arrive(left);
  /* 단계로 공부하면 끝이 아주 멀어서, 지금 단계까지를 먼저 보여 줘요 */
  let stage = null; if (p.src.t === "level") for (let l = p.src.lv; l <= 10 && !stage; l++) { const m = ids.filter(i => !done.has(i) && byId.get(i).lv === l).length; if (m) stage = { lv: l, name: WV.levels[l - 1].name, left: m, end: arrive(m) }; }
  const rev = Math.min(p.rev, Math.round(p.n * 3.6)); return { total: ids.length, left, days: need, end, stage, rev, min: Math.max(2, Math.round((p.n * 40 + rev * 8) / 60)) }; };

/* ---------- 수준 추천 ---------- */
/* 어휘 레벨(MY Vocab Test) 결과 → {lv, know:[단계마다 아는 비율 0~1]} */
WV.recommend = vt => {
  if (!vt) return null;
  const at = b => { if (Array.isArray(vt.bands) && vt.bands.length === 10) return Math.max(0, Math.min(1, (vt.bands[Math.min(10, b) - 1] - .15) / .85) * (b > 10 ? .8 : 1)); return 1 / (1 + Math.exp((b * 1000 - 500 - vt.size) / 700)); };
  const raw = WV.levels.map(L => L.ids.reduce((s, i) => s + at(byId.get(i).band), 0) / Math.max(1, L.ids.length)), g = [];
  for (const k of raw) { g.push([k, 1]); while (g.length > 1 && g[g.length - 1][0] > g[g.length - 2][0]) { const [a, m] = g.pop(), [b, n] = g.pop(); g.push([(a * m + b * n) / (m + n), m + n]); } }   // 어려운 단계의 비율이 더 높아 보이면 이웃끼리 평균을 내요
  const know = g.flatMap(([k, n]) => Array(n).fill(k)); let lv = know.findIndex(k => k < .65) + 1; if (!lv) lv = 10;
  return { lv, know };
};
/* 1분 확인: 단어 8개를 보여 주고 뜻을 아는 것만 고르게 해요. const q = WV.quick(학년); q.words → 고른 뒤 q.answer(아는 개수) → q.lv 가 생기면 끝 */
WV.quick = (grade, seed = Date.now()) => {
  let lv = ({ 1: 2, 2: 4, 3: 6 })[grade] || 3; const seen = {}, r = rng(seed), q = { round: 0, lv: null, words: [], level: lv };
  const draw = () => { q.level = lv; q.round++; q.words = shuffle(WV.levels[lv - 1].ids.filter(i => byId.get(i).pos !== "phr"), r).slice(0, 8).map(WV.word); };
  q.answer = known => { seen[lv] = known; const go = known >= 7 ? lv + 1 : known <= 4 ? lv - 1 : 0;
    if (!go) q.lv = lv; else if (go > 10) q.lv = 10; else if (go < 1) q.lv = 1; else if (go in seen) q.lv = Math.max(lv, go) === lv && known <= 4 ? lv : Math.max(lv, go); else { lv = go; draw(); }
    if (q.lv) q.words = []; return q; };
  draw(); return q;
};

/* ---------- 상태 ----------
 * WV.state(home) : 서버의 wv_home 결과 → 화면이 쓰는 상태. st.words = Map(번호 → {id, step, due, ok, bad, known, first, last}) */
const unrow = a => ({ id: a[0], step: a[1], due: a[2], ok: a[3], bad: a[4], known: !!a[5], first: a[6], last: a[7] });
const unday = a => ({ day: a[0], goal: a[1], new_n: a[2], known_n: a[3], rev_goal: a[4], rev_n: a[5], rev_ok: a[6], sec: a[7], done: !!a[8] });
WV.state = h => ({ ...h, plan: h.plan ? WV.fill(h.plan) : null, words: new Map((h.words || []).map(a => [a[0], unrow(a)])), days: (h.days || []).map(unday) });
/* 저장할 것(items)을 화면의 상태에 바로 반영해요. 서버의 wv_save 와 같은 규칙 */
WV.apply = (st, items, sec = 0) => {
  const d = st.today, r = st.day; if (!r) return st;
  for (const x of items) { const w = st.words.get(x.id);
    if (x.k === "new" || x.k === "known") { if (w || !r.words.includes(x.id)) continue; const m = x.k === "new" ? Math.min(20, x.miss || 0) : 0, s = x.k === "known" ? 5 : 1;
      st.words.set(x.id, { id: x.id, step: s, due: WV.plus(d, IV[s]), ok: 1, bad: m, known: x.k === "known", first: d, last: d }); if (x.k === "known") r.known_n++; else { r.new_n++; if (!m) r.new_ok++; } }
    else if (x.k === "rev") { if (!w || !w.due || w.due > d) continue; const s = x.ok ? Math.min(6, w.step + 1) : Math.max(1, Math.min(w.step, 5) - 2);
      st.words.set(x.id, { ...w, step: s, due: !x.ok ? WV.plus(d, 1) : s === 6 ? null : WV.plus(d, IV[s]), ok: w.ok + (x.ok ? 1 : 0), bad: w.bad + (x.ok ? 0 : 1), last: d }); r.rev_n++; if (x.ok) r.rev_ok++; } }
  r.sec = Math.min(36000, r.sec + Math.max(0, Math.min(sec, 1800)));
  if (!r.done && r.new_n + r.known_n >= r.words.length && r.rev_n >= r.rev_goal && r.new_n + r.known_n + r.rev_n > 0) r.done = true;
  const row = { day: r.day, goal: r.goal, new_n: r.new_n, known_n: r.known_n, rev_goal: r.rev_goal, rev_n: r.rev_n, rev_ok: r.rev_ok, sec: r.sec, done: r.done }, i = st.days.findIndex(x => x.day === d);
  if (i < 0) st.days.push(row); else st.days[i] = row; return st;
};
/* 오늘 할 일. day 가 없으면(아직 시작 전) 시작했을 때의 모습을 미리 셈해요 */
WV.today = st => {
  if (!st || !st.plan) return null;
  const p = st.plan, ids = WV.planIds(p), fresh = ids.filter(i => !st.words.has(i)), due = [...st.words.values()].filter(w => w.due && w.due <= st.today)
    .sort((a, b) => a.step - b.step || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0) || hash(a.id + st.today) - hash(b.id + st.today)).map(w => w.id).filter(i => byId.has(i));
  const day = st.day, list = (day ? day.words : fresh.slice(0, p.n)).filter(i => byId.has(i)), left = list.filter(i => !st.words.has(i));
  const revGoal = day ? day.rev_goal : Math.min(p.rev, due.length), revDone = day ? day.rev_n : 0, reviews = due.slice(0, Math.max(0, revGoal - revDone));
  const size = p.set || Math.max(1, list.length), sets = []; for (let i = 0; i < list.length; i += size) sets.push(list.slice(i, i + size));
  /* 마지막 묶음이 2개 이하면 앞 묶음에 붙여요 */ if (sets.length > 1 && sets[sets.length - 1].length <= 2) sets[sets.length - 2].push(...sets.pop());
  const seen = WV.seen(st), legs = sets.flatMap((s, i) => { const l = s.filter(x => !st.words.has(x)); return [{ k: "study", i, ids: s, left: l.filter(x => !seen.has(x)), done: l.every(x => seen.has(x)) }, { k: "quiz", i, ids: s, left: l, done: !l.length }]; });
  const rev = revGoal > 0 ? [{ k: "review", i: 0, ids: reviews, left: reviews, n: revGoal, got: revDone, done: !reviews.length }] : [];
  const all = p.revFirst ? [...rev, ...legs] : [...legs, ...rev];
  return { started: !!day, rest: !day && !p.days.includes(WV.dow(st.today)), list, left, reviews, revGoal, revDone, due: due.length, legs: all, next: all.find(l => !l.done) || null, done: !!day && day.done, freshLeft: fresh.filter(i => !list.includes(i)).length, planDone: !fresh.length };
};
/* 오늘 카드를 본 단어 (이 기기에만) */
const seenKey = st => "wv_seen_" + (st.uid || "x") + "_" + st.today;
WV.seen = st => { try { return new Set(JSON.parse(localStorage.getItem(seenKey(st)) || "[]")); } catch (e) { return new Set(); } };
WV.markSeen = (st, ids) => { try { const k = seenKey(st), s = WV.seen(st); ids.forEach(i => s.add(i)); for (let i = localStorage.length - 1; i >= 0; i--) { const x = localStorage.key(i); if (x && x.startsWith("wv_seen_") && x !== k) localStorage.removeItem(x); } localStorage.setItem(k, JSON.stringify([...s])); } catch (e) {} };
/* 아는 단어를 뺐을 때나 '더 공부하기'에서 더할 단어 n개 */
WV.more = (st, n) => { const have = new Set(st.day ? st.day.words : []); return WV.planIds(st.plan).filter(i => !st.words.has(i) && !have.has(i)).slice(0, n); };

/* 연속으로 지킨 날: 공부하는 요일만 세요. 오늘을 아직 안 했으면 어제까지 */
WV.streak = st => { const did = new Set(st.days.filter(d => d.done).map(d => d.day)), on = st.plan ? st.plan.days : [1, 2, 3, 4, 5, 6, 7]; let d = st.today, n = 0; if (!did.has(d)) d = WV.plus(d, -1);
  for (let k = 0; k < 400; k++, d = WV.plus(d, -1)) { if (did.has(d)) n++; else if (on.includes(WV.dow(d))) break; } return n; };
/* 모은 것: 배운 단어 50개마다 섬 하나 */
WV.stepKo = n => n >= 5 ? "진주" : "조개 " + n;
WV.sea = st => { let learned = 0, known = 0, pearl = 0; const steps = [0, 0, 0, 0, 0, 0]; for (const w of st.words.values()) { if (w.known) { known++; continue; } learned++; steps[Math.min(5, w.step)]++; if (w.step >= 5) pearl++; }
  return { learned, known, pearl, steps, islands: Math.floor(learned / 50), inIsland: learned % 50, toNext: 50 - learned % 50, done: st.days.filter(d => d.done).length, sec: st.days.reduce((s, d) => s + d.sec, 0) }; };

/* ---------- 문제 ----------
 * q = { type, id, word, options:[{id, text}] | null, answer, … }
 *   mean 영어 → 뜻 · listen 소리 → 뜻 · word 뜻 → 영어 · cloze 예문 빈칸(해석 있음) → 영어 · def 영영풀이 → 영어 (모두 4지선다, 답은 고른 보기의 id)
 *   spell 뜻 → 철자 (tiles = 섞은 글자. 숙어는 낱말 조각), 답은 글자 */
const tok = s => s.replace(/\(.*?\)|~/g, " ").split(/[,;·/ ]+/).map(t => t.replace(/(하다|되다|한|하는|적인|의|을|를|에|이|히|하게|스러운|로운)$/, "")).filter(t => t.length > 0);
const group = p => ({ num: "det", pron: "det", conj: "adv", prep: "adv", int: "adv" })[p] || p;
const okPair = (a, b) => { if (a.id === b.id || a.w.toLowerCase() === b.w.toLowerCase()) return false; if (a.cats.some(c => b.cats.includes(c))) return false;
  const x = a.w.toLowerCase(), y = b.w.toLowerCase(); if (x.includes(y) || y.includes(x) || (x.length > 4 && y.length > 4 && x.slice(0, 5) === y.slice(0, 5))) return false;
  const tb = new Set(tok(b.ko)); if (tok(a.ko).some(t => tb.has(t) || [...tb].some(u => t.length > 1 && u.length > 1 && (t.includes(u) || u.includes(t))))) return false; return true; };
/* 한 문제의 보기로 함께 써도 되는지: 뜻이 여러 개인 단어는 다른 뜻까지 모두 견줘요 ('꽃의 꿀' 문제에 honey 가 나오지 않게) */
const senses = w => twins.get(w.w.toLowerCase()) || [w], apart = (a, b) => senses(a).every(x => senses(b).every(y => okPair(x, y)));
WV.okPair = apart;
const wrongs = (w, r, n = 3) => { for (let span = 1; span <= 10; span += 2) { const pool = D.words.filter(x => Math.abs(x.lv - w.lv) <= span && group(x.pos) === group(w.pos) && /\s/.test(x.w) === /\s/.test(w.w)), out = [];
    for (let k = 0; k < 400 && out.length < n && pool.length; k++) { const x = pool[Math.floor(r() * pool.length)]; if (apart(w, x) && out.every(o => apart(o, x))) out.push(x); } if (out.length === n) return out; }
  return shuffle(D.words.filter(x => apart(w, x)), r).slice(0, n); };
const single = w => /^[A-Za-z]{2,12}$/.test(w.w);
WV.can = (w, type, p) => type === "mean" || type === "word" ? true : type === "listen" ? p.q.listen && WV.canSpeak() : type === "def" ? p.q.def && !!w.en : type === "cloze" ? p.q.cloze && !!w.gap && w.gap.form.toLowerCase() === w.w.toLowerCase()
  : p.q.spell !== "off" && (single(w) || (/^[A-Za-z' -]+$/.test(w.w) && w.w.split(" ").length >= 2 && w.w.split(" ").length <= 6));
WV.question = (id, type, seed, p) => {
  const w = byId.get(id), r = rng(seed + ":" + id + ":" + type); p = WV.fill(p); if (!WV.can(w, type, p)) type = "mean"; const q = { type, id, word: w };
  if (type === "spell") { const parts = single(w) ? [...w.w] : w.w.split(" "); let t = shuffle(parts, r); for (let k = 0; k < 9 && t.join("|") === parts.join("|"); k++) t = shuffle(parts, r); return { ...q, mode: single(w) ? "letter" : "part", input: p.q.spell === "type" && single(w) ? "type" : "tile", tiles: t, answer: w.w, options: null }; }
  const ko = type === "mean" || type === "listen", caps = type === "cloze" && /^\s*$/.test(w.gap.pre) ? t => t[0].toUpperCase() + t.slice(1) : t => t;
  return { ...q, answer: id, options: shuffle([w, ...wrongs(w, r)], r).map(x => ({ id: x.id, text: ko ? x.ko : caps(x.w) })) };
};
WV.check = (q, given) => q.type === "spell" ? String(given).replace(/\s+/g, " ").trim().toLowerCase() === q.answer.toLowerCase() : Number(given) === q.answer;
const REV = { 1: ["mean", "listen"], 2: ["word", "cloze"], 3: ["spell", "cloze", "word"], 4: ["def", "word", "listen"], 5: ["spell", "word", "cloze"] };
const choose = (w, l, p, k) => { const ok = l.filter(t => WV.can(w, t, p)); return ok.length ? ok[k % ok.length] : "mean"; };

/* 문제 풀기 한 판. kind: 'new' 오늘의 새 단어(단어마다 두 번: 알아보기 → 떠올리기) · 'rev' 복습(한 번) · 'free' 자유 연습(기록 안 함)
 *   s.q 지금 문제 · s.answer(given) → {ok, q, item} (item 이 있으면 저장할 것, 이미 맞게 만들어져 있어요) · s.next() → 다음 문제 또는 null · s.n / s.total 끝낸 단어 / 모두 */
WV.session = (kind, ids, plan, st) => {
  const p = WV.fill(plan), seed = (st ? st.today : "") + kind, cards = ids.filter(i => byId.has(i)).map((id, i) => ({ id, round: 1, miss: 0, first: null, i }));
  let queue = kind === "new" ? cards.slice() : WV.shuffle(cards, seed + ids.length), cur = null, turn = 0;
  const s = { kind, total: cards.length, n: 0, right: 0, asked: 0, wrong: [], q: null, streak: 0 };
  const type = c => { const w = byId.get(c.id), k = hash(c.id + seed) + c.miss; if (c.miss && c.round === 1) return choose(w, ["mean", "word"], p, k);
    if (kind === "new") return c.round === 1 ? choose(w, ["mean", "mean", "listen"], p, k) : choose(w, ["spell", "cloze", "word", "def"], p, k);
    const x = st && st.words.get(c.id); return choose(w, kind === "free" ? ["mean", "word", "cloze", "spell", "listen", "def"] : REV[Math.min(5, x ? x.step : 1)], p, k); };
  const make = () => { cur = queue.shift() || null; s.q = cur ? WV.question(cur.id, type(cur), seed + ":" + turn++, p) : null; s.round = cur ? cur.round : 0; return s.q; };
  s.answer = given => {
    const q = s.q, ok = WV.check(q, given), c = cur; let item = null; s.asked++;
    if (ok) { s.right++; s.streak++; } else { s.streak = 0; c.miss++; if (!s.wrong.includes(c.id)) s.wrong.push(c.id); }
    if (kind !== "new" && c.first === null) { c.first = ok; if (kind === "rev") item = { id: c.id, k: "rev", ok }; }
    if (!ok) queue.splice(Math.min(queue.length, 3), 0, c);
    else if (kind === "new" && c.round === 1) { c.round = 2; queue.splice(Math.min(queue.length, Math.max(3, cards.length)), 0, c); }
    else { s.n++; if (kind === "new") item = { id: c.id, k: "new", miss: c.miss }; }
    cur = null; return { ok, q, item, left: queue.length };
  };
  s.next = () => make(); make(); return s;
};
/* 카드에서 '이미 알아요'를 누르면 바로 묻는 확인 문제 */
WV.knowCheck = (id, plan, st) => WV.question(id, "word", "know" + st.today, plan);
/* 짝 맞추기: [{id, text, side:'en'|'ko'}] 두 줄 */
WV.pairs = (ids, seed) => ({ en: WV.shuffle(ids, "e" + seed).map(i => ({ id: i, text: byId.get(i).w })), ko: WV.shuffle(ids, "k" + seed).map(i => ({ id: i, text: byId.get(i).ko })) });
/* 고른 짝(en 카드, ko 카드)이 맞는지. 한 단어의 뜻이 두 장이거나 두 단어의 뜻이 같으면 어느 쪽과 이어도 맞아요. 남은 카드(ens, kos)가 모두 이어질 수 있을 때만 */
WV.pairOk = (ids, ens, kos, en, ko) => {
  const fit = (e, k) => ids.some(i => byId.get(i).w === byId.get(e).w && byId.get(i).ko === byId.get(k).ko), rest = (l, x) => l.filter(i => i !== x);
  const full = (a, b) => !a.length || b.some(k => fit(a[0], k) && full(a.slice(1), rest(b, k)));
  return fit(en, ko) && full(rest(ens, en), rest(kos, ko));
};

/* ---------- 소리 ---------- */
let voices = []; const synth = root.speechSynthesis, loadV = () => { try { voices = synth.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) {} };
if (synth) { loadV(); try { synth.addEventListener("voiceschanged", loadV); } catch (e) { synth.onvoiceschanged = loadV; } }
WV.canSpeak = () => !!synth && !!root.SpeechSynthesisUtterance && (voices.length > 0 || /Android|iPhone|iPad/i.test(root.navigator ? navigator.userAgent : ""));
WV.say = (text, slow) => { if (!synth) return; try { synth.cancel(); const u = new SpeechSynthesisUtterance(String(text).replace(/~/g, " ")); u.lang = "en-US"; u.rate = slow ? .65 : .92;
  const v = voices.find(v => /en[-_]US/i.test(v.lang) && /natural|google|samantha|aria|jenny/i.test(v.name)) || voices.find(v => /en[-_]US/i.test(v.lang)) || voices[0]; if (v) u.voice = v; synth.speak(u); } catch (e) {} };
WV.hush = () => { try { synth && synth.cancel(); } catch (e) {} };
if (typeof module !== "undefined") module.exports = WV;
})(typeof window !== "undefined" ? window : globalThis);
