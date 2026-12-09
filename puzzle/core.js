/* MY Puzzle Lab · core (Claude)
 * 모든 퍼즐 유형이 쓰는 공용 도구: 시드 난수, 유형 등록, SVG 도우미, 답 고르기/입력 UI.
 * 브라우저와 Node(test/run.js) 양쪽에서 돌아가요. DOM 도우미는 브라우저에서만 써요.
 *
 * 퍼즐 유형 파일(types/*.js)은 PZ.register({...}) 한 번만 불러요. 계약은 SPEC.md 참고.
 */
(function (root) {
"use strict";
const PZ = root.PZ || (root.PZ = {});
PZ.version = 1;
PZ.types = PZ.types || {};
PZ.order = PZ.order || [];
PZ.ZONES = [
  { id: "number", icon: "🔢", en: "Number Lab", ko: "수리 연구소", desc: "숫자 규칙과 계산 퍼즐" },
  { id: "logic", icon: "🧩", en: "Logic Lab", ko: "논리·암호 연구소", desc: "추리하고 암호를 풀어요" },
  { id: "figure", icon: "📐", en: "Shape Lab", ko: "도형·공간 연구소", desc: "도형 규칙과 공간 감각" },
  { id: "eye", icon: "👀", en: "Eye Lab", ko: "눈 연구소", desc: "눈으로 찾고 기억하는 그림 퍼즐" },
  { id: "word", icon: "🔤", en: "Word Lab", ko: "영어 낱말 연구소", desc: "영어 단어 퍼즐" },
  { id: "quiz", icon: "🌍", en: "Quiz Lab", ko: "영어 상식 연구소", desc: "영어로 푸는 상식 퀴즈" },
  { id: "wit", icon: "😄", en: "Wit Lab", ko: "재치 연구소", desc: "수수께끼·관용어·속담·말장난" }
];

/* ---------- 시드 난수 (mulberry32) ---------- */
PZ.hashSeed = function (str) {
  let h = 2166136261 >>> 0;
  str = String(str);
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
PZ.rng = function (seed) {
  let a = (typeof seed === "number" ? seed : PZ.hashSeed(seed)) >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    float: next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),          // lo..hi 포함
    pick: arr => arr[Math.floor(next() * arr.length)],
    chance: p => next() < p,
    shuffle: arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
    sample: (arr, n) => r.shuffle(arr).slice(0, n)
  };
  return r;
};

/* ---------- 유형 등록 ---------- */
const ZONE_IDS = PZ.ZONES.map(z => z.id);
PZ.register = function (def) {
  const need = ["id", "zone", "en", "ko", "icon", "desc", "generate", "render", "check"];
  for (const k of need) if (def[k] == null) throw new Error("PZ.register: " + (def.id || "?") + " needs " + k);
  if (!ZONE_IDS.includes(def.zone)) throw new Error("PZ.register: bad zone " + def.zone);
  if (!/^[a-z][a-z0-9_]*$/.test(def.id)) throw new Error("PZ.register: bad id " + def.id);
  def.levels = def.levels || 5;
  if (!PZ.types[def.id]) PZ.order.push(def.id);
  PZ.types[def.id] = def;
};

/* 한 문제 만들기: 같은 (유형, 레벨, 시드)는 언제나 같은 문제 */
PZ.make = function (typeId, level, seed, ctx) {
  const t = PZ.types[typeId];
  if (!t) throw new Error("unknown type " + typeId);
  const lv = Math.max(1, Math.min(t.levels, level | 0));
  const c = Object.assign({}, ctx || PZ.ctx(), { seed: String(seed), typeId, level: lv });
  const p = t.generate(PZ.rng(typeId + ":" + lv + ":" + seed), lv, c);
  p.type = typeId; p.level = lv; p.seed = String(seed);
  return p;
};
/* 점수: 맞히면 10점, 힌트 하나마다 −3점 (맞히면 최소 4점), 틀리면 0점. 한 판 5문제 = 50점 만점 */
PZ.HINT_COST = 3;
PZ.points = (correct, hints) => correct ? Math.max(4, 10 - PZ.HINT_COST * (hints | 0)) : 0;

PZ.ctx = function () { return { words: PZ.words || [], bank: PZ.bank || {} }; };

/* 문항 은행에서 하나 고르기 (Quiz·Wit 연구소).  시드가 "기준-번호" 꼴이면(한 판 = 기준이 같은 시드 5개)
 * 기준마다 은행을 한 번 섞고 번호 순서대로 골라서, 한 판 안에서는 같은 문항이 다시 나오지 않아요. */
PZ.bankPick = function (list, ctx) {
  if (!list || !list.length) throw new Error("empty bank for " + ctx.typeId + " L" + ctx.level);
  const s = String(ctx.seed), m = /^(.*)-(\d+)$/.exec(s), salt = "bank:" + ctx.typeId + ":" + ctx.level + ":";
  if (m) {
    const order = PZ.rng(salt + m[1]).shuffle(list.map((_, i) => i));
    return list[order[Number(m[2]) % list.length]];
  }
  return list[PZ.hashSeed(salt + s) % list.length];
};

/* 공통 도구 */
PZ.uniq = arr => Array.from(new Set(arr));
PZ.eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
PZ.norm = s => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");

/* ---------- 한국어 조사: PZ.josa("18", "이/가") → "18이", PZ.josa("L", "이에요/예요") → "L이에요" ----------
 * 쌍: 이/가, 을/를, 은/는, 과/와, 으로/로, 이에요/예요, 이라/라. 숫자·영어 글자·한글 모두 읽는 소리의 받침으로 골라요. */
const DIGIT_END = { 0: "ㅇ", 1: "ㄹ", 2: "", 3: "ㅁ", 4: "", 5: "", 6: "ㄱ", 7: "ㄹ", 8: "ㄹ", 9: "" };
const LETTER_END = { l: "ㄹ", m: "ㅁ", n: "ㄴ", r: "ㄹ" };
function endSound(word) {
  const s = String(word).replace(/[\s)\]"'’”.,!?]+$/, "");
  const ch = s.slice(-1);
  if (!ch) return "";
  if (/\d/.test(ch)) {
    const m = s.match(/(\d+)$/)[1];
    if (/[1-9]$/.test(m)) return DIGIT_END[m.slice(-1)];
    const z = m.match(/0+$/)[0].length;          // 10 십, 100 백, 1000 천, 10000 만
    return m === "0" ? "ㅇ" : ({ 1: "ㅂ", 2: "ㄱ", 3: "ㄴ", 4: "ㄴ" }[z] || "ㄴ");
  }
  if (/[a-z]/i.test(ch)) return LETTER_END[ch.toLowerCase()] || "";
  const c = ch.charCodeAt(0) - 0xAC00;
  if (c < 0 || c > 11171) return "";
  const j = c % 28;
  return j === 0 ? "" : j === 8 ? "ㄹ" : "x";
}
PZ.josa = function (word, pair) {
  const [withB, noB] = pair.split("/");
  const e = endSound(word);
  if (pair === "으로/로") return word + (e === "" || e === "ㄹ" ? "로" : "으로");
  return word + (e ? withB : noB);
};

/* ---------- 브라우저 전용: SVG·UI 도우미 ---------- */
if (typeof document !== "undefined") {
  const NS = "http://www.w3.org/2000/svg";
  PZ.svg = function (tag, attrs, kids) {
    const el = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    (kids || []).forEach(k => k != null && el.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
    return el;
  };
  PZ.h = function (tag, attrs, kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (attrs[k] == null) continue;
      if (k === "class") el.className = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(k => k != null && el.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
    return el;
  };
}
if (typeof module !== "undefined" && module.exports) module.exports = PZ;
})(typeof window !== "undefined" ? window : globalThis);
