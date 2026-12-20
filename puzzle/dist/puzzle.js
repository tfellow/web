/* build.js 가 만든 파일이에요. 손으로 고치지 마세요. */
/* ==== core.js ==== */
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

;
/* ==== eye-art.js ==== */
(() => {
"use strict";

const ink = "var(--pz-ink)";
const poly = points => ({ points: points.split(" ").map(point => point.split(",").map(Number)) });
const oval = (cx, cy, rx, ry = rx) => ({ cx, cy, rx, ry });
const line = d => ({ d });
const dot = (cx, cy, r = 3.6) => ({ cx, cy, r });
const starPoints = Array.from({ length: 10 }, (_, i) => {
  const angle = (i * 36 - 90) * Math.PI / 180;
  const radius = i % 2 ? 21 : 44;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
});
const sunPoints = Array.from({ length: 32 }, (_, i) => {
  const angle = i * Math.PI / 16;
  const radius = i % 4 === 0 ? 44 : i % 4 === 2 ? 24 : 29;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
});

const definitions = [
  ["apple", "사과", "먹을거리", false, [
    poly("50,32 40,25 29,24 17,30 11,43 12,57 19,74 30,84 39,86 50,81 61,86 70,84 81,74 88,57 89,43 83,30 71,24 60,25"),
    poly("49,26 51,14 63,8 77,8 72,19 62,24")
  ], [line("M50 34 Q49 20 40 15")]],
  ["star", "별", "자연", true, [{ points: starPoints }], [], 72],
  ["heart", "하트", "모양", true, [
    poly("50,28 41,17 27,13 15,17 8,28 8,43 16,57 30,72 50,89 70,72 84,57 92,43 92,28 85,17 73,13 59,17")
  ]],
  ["moon", "달", "자연", false, [
    poly("65,10 47,9 31,15 18,26 10,43 9,59 17,76 31,87 49,91 65,88 80,79 89,65 71,67 56,61 45,48 44,34 51,20")
  ]],
  ["sun", "해", "자연", true, [{ points: sunPoints }], [line("M50 34a16 16 0 1 1 0 32a16 16 0 1 1 0-32")], 45],
  ["fish", "물고기", "동물", false, [
    poly("25,39 36,30 42,15 57,25 72,29 86,39 93,50 86,62 72,71 55,75 38,72 25,62 9,75 9,26")
  ], [dot(75, 45), line("M58 43 Q51 50 58 58")]],
  ["cat", "고양이", "동물", true, [
    poly("15,53 15,15 37,32 63,32 85,15 85,53 89,66 82,78 68,87 50,90 32,87 18,78 11,66")
  ], [dot(34, 56), dot(66, 56), line("M45 65 L50 69 55 65 M16 63 L27 67 M84 63 L73 67")]],
  ["house", "집", "건물", true, [
    poly("7,44 50,9 93,44 81,44 81,88 19,88 19,44")
  ], [line("M40 87 V60 H60 V87 M20 44 H80")]],
  ["tree", "나무", "식물", true, [
    poly("42,91 42,71 25,71 12,64 8,52 14,40 23,35 24,24 34,13 50,8 66,13 76,24 77,35 86,40 92,52 88,64 75,71 58,71 58,91")
  ], [line("M50 69 V42 M50 58 L38 49 M50 58 L62 49")]],
  ["flower", "꽃", "식물", true, [
    poly("44,91 44,70 33,72 22,66 20,55 27,46 20,37 22,25 32,19 42,22 44,11 50,8 56,11 58,22 68,19 78,25 80,37 73,46 80,55 78,66 67,72 56,70 56,91")
  ], [line("M50 34a12 12 0 1 1 0 24a12 12 0 1 1 0-24")]],
  ["key", "열쇠", "생활용품", false, [
    poly("24,23 38,23 49,32 53,42 90,42 90,65 80,65 80,55 70,55 70,68 59,68 59,56 53,56 47,68 36,76 23,77 12,70 6,60 6,41 12,30")
  ], [line("M28 40a9 9 0 1 1 0 18a9 9 0 1 1 0-18")]],
  ["umbrella", "우산", "생활용품", false, [
    poly("45,46 55,46 55,78 58,83 64,84 69,80 69,74 79,74 79,85 72,92 59,94 49,89 45,81"),
    poly("8,51 13,33 26,19 43,12 50,6 57,12 74,19 87,33 92,51 78,47 64,51 50,47 36,51 22,47")
  ]],
  ["cup", "컵", "생활용품", false, [
    poly("64,31 82,31 92,38 94,51 89,63 77,69 66,68 67,58 78,57 83,51 82,44 76,41 64,41"),
    poly("9,26 70,26 67,65 59,79 48,85 31,85 20,79 12,65")
  ], [line("M12 38 H67")]],
  ["book", "책", "학용품", true, [
    poly("50,24 37,17 21,15 8,18 8,76 24,75 38,79 50,85 62,79 76,75 92,76 92,18 79,15 63,17")
  ], [line("M50 25 V83 M19 34 Q30 32 39 39 M81 34 Q70 32 61 39 M19 49 Q30 47 39 54 M81 49 Q70 47 61 54")]],
  ["bell", "종", "생활용품", true, [
    oval(50, 79, 12), poly("12,73 20,65 24,51 25,36 31,24 42,19 45,10 55,10 58,19 69,24 75,36 76,51 80,65 88,73 88,80 12,80")
  ]],
  ["leaf", "잎", "식물", false, [
    poly("12,88 21,74 14,61 16,44 26,30 42,22 70,22 89,10 87,33 82,54 72,70 57,80 40,82 28,79 18,92")
  ], [line("M24 77 Q44 51 72 35 M44 55 L39 40 M52 48 L67 53")]],
  ["boat", "배", "탈것", false, [
    poly("40,9 69,47 40,47"), poly("39,9 47,9 47,67 39,67"),
    poly("8,58 93,58 83,77 71,88 27,88 16,77")
  ], [line("M19 70 H80")]],
  ["cloud", "구름", "자연", true, [
    poly("24,77 14,73 8,65 8,54 14,44 23,39 29,26 39,20 50,18 61,20 71,26 77,39 86,44 92,54 92,65 86,73 76,77")
  ]],
  ["balloon", "풍선", "장난감", false, [
    oval(50, 38, 27, 30), poly("50,64 58,73 51,75 55,82 53,88 44,94 39,89 47,84 45,76 41,73")
  ], [line("M34 37 Q35 28 42 23")]],
  ["mushroom", "버섯", "숲에서 자라는 것", true, [
    poly("39,56 61,56 65,84 59,90 41,90 35,84"),
    poly("8,55 13,39 23,24 37,14 50,11 63,14 77,24 87,39 92,55 87,62 13,62")
  ], [dot(50, 29, 5), dot(31, 43, 4), dot(69, 43, 4)]],
  ["crown", "왕관", "옷차림", true, [
    poly("11,29 32,44 50,16 68,44 89,29 80,82 20,82")
  ], [line("M21 69 H79"), dot(50, 54, 5)]],
  ["gift", "선물", "생활용품", true, [
    poly("50,32 33,29 22,20 23,13 30,9 39,13 50,26 61,13 70,9 77,13 78,20 67,29"),
    poly("12,33 88,33 88,50 82,50 82,88 18,88 18,50 12,50")
  ], [line("M18 50 H82 M43 34 V87 M57 34 V87")]],
  ["rocket", "로켓", "탈것", false, [
    poly("35,51 27,59 24,82 37,76 43,91 52,79 61,83 71,69 63,51"),
    poly("34,67 34,42 39,28 48,16 60,8 67,20 70,36 65,53 56,69 49,76")
  ], [dot(53, 37, 7)]],
  ["candy", "사탕", "먹을거리", false, [
    poly("32,39 11,25 8,69 32,61"), poly("69,40 90,34 92,62 69,59"), oval(50, 50, 26, 23)
  ], [line("M43 31 Q54 47 45 69 M56 30 Q67 48 58 69")]],
  ["clock", "시계", "생활용품", false, [
    oval(50, 50, 37), poly("47,11 47,6 59,6 59,13"), poly("25,76 16,90 26,91 35,83"), poly("67,81 76,91 86,90 78,76")
  ], [line("M50 29 V50 L66 58"), dot(50, 50)]],
  ["glasses", "안경", "옷차림", true, [
    poly("11,36 36,36 46,43 54,43 64,36 89,36 93,45 87,63 80,69 66,69 58,62 54,52 46,52 42,62 34,69 20,69 13,63 7,45")
  ], [line("M18 46 Q18 58 25 59 M82 46 Q82 58 75 59")]],
  ["kite", "연", "장난감", false, [
    poly("50,57 60,57 57,66 64,74 59,81 64,91 58,94 51,82 55,74 49,68"),
    poly("52,6 83,31 48,63 18,33")
  ], [line("M20 33 L81 31 M52 8 L48 61")]],
  ["snail", "달팽이", "동물", false, [
    poly("9,76 23,65 65,65 70,54 71,36 67,27 75,24 80,36 83,26 90,28 86,43 91,54 93,70 86,80 11,83"), oval(42, 51, 24)
  ], [dot(83, 48), line("M46 61 C24 65 25 34 45 37 C59 39 56 55 44 52")]],
  ["flag", "깃발", "생활용품", false, [
    poly("19,88 19,12 47,12 59,20 84,20 74,36 84,53 55,53 44,44 28,44 28,88")
  ], [line("M28 14 V44")]],
  ["teapot", "찻주전자", "생활용품", false, [
    poly("70,36 84,32 93,38 93,53 85,64 72,67 72,58 81,54 84,44 79,41 70,45"),
    poly("30,53 15,41 7,41 13,57 28,67"),
    poly("26,54 31,38 42,29 45,20 56,20 59,29 70,38 75,54 73,70 64,80 37,80 28,70")
  ], [line("M35 37 H66")]],
  ["pencil", "연필", "학용품", false, [
    poly("16,83 20,65 68,15 75,11 85,20 88,27 37,79")
  ], [line("M20 65 L37 79 M63 21 L80 36 M16 83 L23 75")]],
  ["sock", "양말", "옷차림", false, [
    poly("42,10 78,10 76,51 72,65 52,83 36,90 25,89 15,83 12,72 18,63 36,51 42,41")
  ], [line("M43 23 H77 M66 69 Q58 56 74 51 M29 58 Q39 65 40 87")]]
];

function drawShape(shape) {
  if (shape.points) return PZ.svg("polygon", { points: shape.points.map(point => point.join(",")).join(" ") });
  return PZ.svg("ellipse", shape);
}

const ICONS = definitions.map(([id, ko, category, sym, body, details = [], period = 360]) => ({
  id, en: id, ko, category, sym, period,
  draw(mode = "color") {
    const children = body.map(drawShape);
    if (mode !== "shadow") {
      for (const detail of details) {
        children.push(detail.d ? PZ.svg("path", { d: detail.d, fill: "none" })
          : PZ.svg("circle", mode === "outline" ? { ...detail, fill: "none", "stroke-width": 2.6 }
            : { ...detail, fill: ink, stroke: "none" }));
      }
    }
    return children;
  }
}));
const byId = Object.fromEntries(ICONS.map(icon => [icon.id, icon]));
const bodies = Object.fromEntries(definitions.map(([id, , , , body]) => [id, body]));
const englishEndings = {
  apple: "플", moon: "문", sun: "선", cat: "캣", cup: "컵", book: "북", bell: "벨",
  balloon: "룬", mushroom: "룸", crown: "운", rocket: "켓", clock: "록", snail: "일", pencil: "슬", sock: "삭"
};
const COLORS = ["빨강", "주황", "노랑", "초록", "하늘", "파랑", "보라", "분홍"].map((ko, index) => ({
  id: index + 1, ko, css: `var(--pz-e${index + 1})`
}));

function englishJosa(id, pair) {
  // PZ.josa reads isolated Latin letters. Use the last spoken syllable for whole words.
  const ending = englishEndings[id] || "어";
  return byId[id].en + PZ.josa(ending, pair).slice(ending.length);
}

function icon(id, { x = 50, y = 50, size = 100, color = 1, rot = 0, flip = false, outline = false, shadow = false } = {}) {
  const scale = size / 100;
  return PZ.svg("g", {
    class: "pz-eye-icon" + (outline ? " pz-eye-outline" : shadow ? " pz-eye-shadow" : ""),
    transform: `translate(${x} ${y}) rotate(${rot}) scale(${flip ? -scale : scale} ${scale}) translate(-50 -50)`,
    fill: outline ? "none" : shadow ? ink : COLORS[color - 1].css,
    stroke: shadow ? "none" : ink
  }, byId[id].draw(shadow ? "shadow" : outline ? "outline" : "color"));
}

function svg(viewW, viewH, kids, cls = "") {
  return PZ.svg("svg", { viewBox: `0 0 ${viewW} ${viewH}`, class: `pz-svg ${cls}`.trim(), "aria-hidden": "true" }, kids);
}

const item = (i, c, r = 0, f = false) => ({ i, c, r, f });
const drawItem = (value, opts) => icon(value.i, { color: value.c, rot: value.r, flip: value.f, ...opts });
const card = (value, cls) => svg(100, 100, [drawItem(value)], cls);
const itemLabel = value => {
  const orientation = [value.r ? `${value.r}도 회전` : "", value.f ? "좌우 뒤집기" : ""].filter(Boolean);
  return [byId[value.i].en, COLORS[value.c - 1].ko, ...orientation].join(", ");
};

function itemKey(value) {
  if (!value) return "";
  const { period, sym } = byId[value.i];
  const angle = ((value.r || 0) % period + period) % period;
  return `${value.i}/${value.c}/${angle}/${!sym && !!value.f}`;
}

const sameItem = (a, b) => itemKey(a) === itemKey(b);
const indices = values => values.map((_, index) => index);
const sortIndices = values => [...values].sort((a, b) => a - b);
const sameIndices = (answer, response) => Array.isArray(response) &&
  response.length === answer.length && sortIndices(response).every((value, i) => value === answer[i]);

function contrastColors(color) {
  const light = [3, 5, 8];
  return light.includes(color) ? [6, 7] : [1, 4, 6, 7].includes(color) ? [3, 5] : [6, 7];
}

function retry(rng, level, id, build) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const puzzle = build(rng, level);
    if (puzzle) return puzzle;
  }
  return build(PZ.rng(`eye-${id}-fallback-${level}`), level, true);
}

function contains(id, x, y) {
  for (const shape of bodies[id]) {
    if (!shape.points) {
      if (((x - shape.cx) / shape.rx) ** 2 + ((y - shape.cy) / shape.ry) ** 2 <= 1) return true;
      continue;
    }
    const { points } = shape;
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i], [bx, by] = points[j];
      if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

function grid(cols, children) {
  return PZ.h("div", { class: "pz-eye-grid", style: `--pz-eye-cols: ${cols}` }, children);
}

function tile(drawing, label, onTap) {
  return PZ.h("button", {
    type: "button", class: "pz-eye-tile", "aria-label": label, "aria-pressed": "false", onclick: onTap
  }, [drawing]);
}

function counter() {
  return PZ.h("p", { class: "pz-eye-counter", "aria-live": "polite" });
}

function selection(ui, marks, answer, { limit = Infinity, count = 1, counter, message, scalar = false, after } = {}) {
  const picked = new Set();
  const reveal = () => {
    marks.forEach((mark, index) => {
      const correct = answer.includes(index);
      mark.classList.remove("pz-eye-picked");
      mark.classList.toggle("pz-eye-correct", correct);
      mark.classList.toggle("pz-eye-missed", correct && !picked.has(index));
      mark.classList.toggle("pz-eye-incorrect", !correct && picked.has(index));
      if (mark.localName === "button") mark.disabled = true;
      if (mark.hasAttribute("aria-pressed")) {
        mark.setAttribute("aria-disabled", "true");
        mark.setAttribute("aria-pressed", String(picked.has(index)));
      }
    });
    if (after) after();
  };
  const confirm = ui.button("확인", () => {
    if (ui.locked || confirm.disabled) return;
    const values = sortIndices(picked);
    confirm.disabled = true;
    if (sameIndices(answer, values)) reveal();
    ui.submit(scalar ? values[0] : values);
  }, "pz-eye-confirm");
  const update = () => {
    confirm.disabled = picked.size < count;
    if (counter) counter.textContent = message(picked.size);
  };
  update();
  ui.onReveal(reveal);
  return index => {
    if (ui.locked) return;
    if (!picked.delete(index)) {
      if (limit === 1) picked.clear();
      if (picked.size >= limit) return;
      picked.add(index);
    }
    marks.forEach((mark, i) => {
      mark.classList.toggle("pz-eye-picked", picked.has(i));
      if (mark.hasAttribute("aria-pressed")) mark.setAttribute("aria-pressed", String(picked.has(i)));
    });
    update();
  };
}

PZ.eye = {
  ICONS, COLORS, byId, icon, svg, item, itemKey, sameItem, drawItem, card, itemLabel, englishJosa, indices,
  sameIndices, contrastColors, retry, contains, grid, tile, counter, selection
};
})();

;
/* ==== types/anagram.js ==== */
(() => {
"use strict";

const levels = [
  [3, 4, ["A1"]],
  [4, 5, ["A1", "A2"]],
  [5, 6, ["A2"]],
  [6, 8, ["B1", "A2"]],
  [7, 10, ["B1", "B2"]]
];
const fallback = [
  ["dog", "A1", "개", "A pet that barks"],
  ["egg", "A1", "달걀", "An oval food laid by a hen"],
  ["milk", "A1", "우유", "A white drink that comes from cows"],
  ["fish", "A1", "물고기", "An animal that lives in water and has fins"],
  ["bread", "A1", "빵", "A baked food made from flour"],
  ["cloud", "A2", "구름", "A white or grey shape made of drops of water in the sky"],
  ["pocket", "A2", "주머니", "A small bag sewn into clothes"],
  ["puzzle", "A2", "퍼즐", "A game that you solve by thinking carefully"],
  ["harvest", "B1", "수확", "The time when farmers gather their crops"],
  ["balance", "B1", "균형", "The ability to stay steady without falling"],
  ["boundary", "B2", "경계", "A line showing where one area ends and another begins"],
  ["curiosity", "B2", "호기심", "A strong wish to learn about something"]
].map(([w, lv, ko, clue]) => ({ w, lv, ko, clue }));

// Other common words are competitors, even when they have no clue in the dictionary.
const commonWords = `
  ace act add age aid aim air ale ant any ape apt arc are ark arm art ash ask ate awe
  bad bag bar bat bay bed bee bet bid big bin bit bow box boy bud bug bun bus buy
  cab can cap car cat cod cog cop cot cow coy cry cub cue cup cut
  dab dad dam day den dew did die dig dim dip doe dog dot dry due dug duo dye
  ear eat eel egg elf elk elm end era eye fan far fat fed fee few fig fin fir fit fix
  fly fog for fox fry fun fur gap gas gel gem get gig god got gum gut guy gym
  had ham hat hay hem hen her hid him hip his hit hog hop hot how hub hue hug hum hut
  ice ink inn ion its jam jar jaw jay jet jig job jog jot joy jug key kid kin kit
  lab lad lag lap law lay led leg let lid lie lip lit log lot low mad man map mar mat
  may men met mew mix mob moo mop mow mud mug nap nay net new nib nip nod nor not now
  nun nut oak oar oat odd ode off oil old one orb ore our out owe owl own
  pad pal pan par pat paw pay pea peg pen pet pew pie pig pin pit pod pop pot pro pry pun pup put
  rag ram ran rap rat raw ray red rep rib rid rig rim rip rob rod roe rot row rub rug run
  sad sag sap sat saw say sea see set sew she shy sip sir sit six ski sky sly sob son soy spa spy
  sub sue sum sun tab tag tan tap tar tax tea tee ten the tie tin tip toe ton too top tow toy try tub tug two
  urn use van vat vet via vow wag was wax way web wed wee wet who why wig win wit won wow yak yam yay yes yet you zip zoo

  able bale bath stab tabs bats bare bear beat beta bead bade bowl blow brag grab
  card care race acre coal cola coat taco calm clam cold clod cots cost
  dare dear read date debt dial laid diet edit tide tied dome demo done node
  doer redo rode dole lode doted dote toed dupe duet
  earn near east seat eats teas easy emit time item mite face fade
  fare fear feat fate feel flee file life fire rife fist sift fits
  flaw flea leaf flow fowl wolf foal loaf form from gash
  glow glue gulp golf flog gore ogre grin ring grit girt
  hail hair halt lath hams mash hare hear heap heat hate help helm
  herb hero hose shoe shop hops posh host shot huts shut thus
  idle deli lied irks risk isle lies joke jolt
  kale lake leak keen knee kiln link knit knot
  lace lacy lair liar rail lamb balm lamp palm
  lane lean laps pals slap last salt slat late tale teal
  lead deal dale leap pale peal plea leer reel lets lest
  lime mile line lien lion loin lips slip lisp list silt slit live evil veil vile
  load lobe lobs logs slog lore role lose sole sloe lost lots slot
  loop pool polo loot tool loud love lure rule
  made dame maid mail main mane mean name amen mare ream
  mark mart tram mate meat tame team melt meld mend menu mint mist mitt
  mode moon mono mope poem mops more mold mood doom
  nail lain nape pane neck nest nets tens sent noon none neon
  note tone oars soar oats oast once cone ones nose eons only
  open nope oral oval pace cape page gape pail paid
  pans span snap pare pear reap part trap rapt tarp past pats spat taps
  paws swap wasp peas apes peat tape pate pets pest step pews spew
  pier ripe pies pose peso pins spin snip pits spit tips plod plow plot
  pole lope pore rope port prop post pots spot stop tops opts
  pray prey prod drop pugs puma pump pure purse
  rage gear rags tags stag rank rants
  rare rear rate tear tare rats arts star real earl
  reed deer rent tern rest rift rips rise sire rite tier tire
  road rove romp rose sore ores roes
  rota taro rout tour rows sows rubs runs urns rues sure user ruse
  safe sage ages sail ails sale seal ales leas scar cars arcs
  same seam save vase sear ears eras
  sewn news skew week side dies sign sing silk sill
  silo oils soil sink skin inks site ties skis skit slab labs
  slam alms slaw laws slid lids slim
  slob slow lows owls smug gums snag nags sang
  snow owns sown snub buns soak oaks sobs boss sort rots
  soup opus sour ours spar rasp raps
  stem stew west wets stow twos tows stub tubs stud dust stun nuts
  swan sawn sway ways tack tact tail take teak
  tend dent tent text thaw what them then thin hint this hits
  toad toes tofu toil told dolt toll tomb tore rote torn trot tort
  tuna aunt turn runt tusk used dues sued
  vale veal vane nave vest vets veto vote vine vein
  wade awed wags swag wake weak wane anew wean wand dawn ward draw
  ware wear warp wrap when hewn wire weir with whit woes wore
  wren yard dray yarn yawn year yell yelp yeti yoke yolk

  alert alter later alerts alters staler angel angle glean angels angles signal aligns
  arise raise asleep elapse please baste beast beats below bowel beard bread board broad
  brake break caster caters crates reacts recast traces cheap peach cheat teach cheats chaste
  cheater teacher chase aches chaser arches chapter patcher coins sonic
  created reacted catered direct credit article recital danger garden ranged anger range earned neared
  dearth thread hatred death hated dates stead sated detail tailed dilate
  drawer reward warder drawers redraws rewards earth heart hater heater reheat theater theatre
  enlist inlets listen silent tinsel files flies false fleas stale steal slate least tales
  finder friend fried fired freed forest foster softer former reform general enlarge
  greet egret groan organ groans organs hears share shear hares
  insect incest insert inters lemon melon lemons melons lighting lightly nightly
  mainly namely meanly menial marine remain seminar remains marines master stream tamers
  smarten smartest trainers restrain retrains merit timer remit miter minister terminus
  models seldom night thing noise snore senior notes stone tones onset
  ocean canoe other throe those ethos paint inapt point input
  panel plane planet platen plate pleat petal leapt parent partner planter rental learnt antler
  pearly player replay barely barley bleary poster presto poets pesto praise pairs sepia
  practise practice spices prices quiet quite quilt raced cared cedar cadre scared sacred cedars
  rescue secure reused reversed reserved observer route outer
  shale leash heals hales heaps shape phase shelf flesh
  short shorts sport ports sorts singer signer resign design smile slime miles limes
  spare spear pears reaps parse pares state taste teats
  steer terse trees reset stout truest trust strut stray trays suite suits sites sties
  table bleat tamed mated aimed media maiden median tender rented
  thrown north worth throw trail trial trials trails treated retread retreat
  ultimate mutilate united untied unties unites universe inverse vines veins
  waist waste sweat warned wander wardens wanders weird wired wider drier
  winter writer write writes yeast years
`.trim().split(/\s+/);
const signature = word => [...word].sort().join("");

PZ.register({
  id: "anagram", zone: "word", en: "Anagram", ko: "철자 바꾸기",
  icon: "🔀", desc: "글자 타일의 순서를 바꿔 영어 단어를 만들어요", levels: 5,

  generate(rng, level, ctx) {
    const [min, max, preferred] = levels[level - 1];
    const entries = ctx.words || [];
    const bySignature = new Map();
    for (const word of [...commonWords, ...fallback.map(e => e.w), ...entries.map(e => e.w)]) {
      if (word.length < min || word.length > max) continue;
      const key = signature(word);
      if (!bySignature.has(key)) bySignature.set(key, word);
      else if (bySignature.get(key) !== word) bySignature.set(key, null);
    }
    const suitable = ({ w }) => bySignature.get(signature(w)) === w && new Set(w).size > 1;
    const eligible = entries.filter(suitable);
    const primary = eligible.filter(e => preferred.includes(e.lv));
    const reserve = fallback.filter(suitable);
    const nearby = eligible.filter(e => levels.some(([, , bands], i) =>
      Math.abs(i + 1 - level) === 1 && bands.includes(e.lv)));
    const entry = rng.pick(primary.length ? primary : nearby.length ? nearby : eligible.length ? eligible : reserve);
    let tiles = [...entry.w];
    for (let attempt = 0; attempt < 8 && tiles.join("") === entry.w; attempt++) {
      tiles = rng.shuffle(tiles);
    }
    if (tiles.join("") === entry.w) tiles.push(tiles.shift());
    return {
      prompt: "글자를 순서대로 누르거나 입력해 영어 단어를 만들어요.",
      answer: entry.w, tiles, clue: entry.clue, meaning: "",   // 우리말 뜻은 힌트 1에서만 보여요
      explain: `글자를 바르게 배열한 단어: ${entry.w} (뜻: ${entry.ko})`,
      hints: [`${PZ.josa("‘" + entry.ko + "’", "이라는/라는")} 뜻이에요.`, `첫 글자는 ${PZ.josa(entry.w[0], "이에요/예요")}.`]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    el.append(h("p", { class: "pz-anagram-clue", lang: "en", text: p.clue }));
    if (p.meaning) el.append(h("p", { class: "pz-anagram-meaning", text: p.meaning }));
    const placed = h("div", { class: "pz-anagram-tiles", role: "group", "aria-label": "고른 글자" });
    const rack = h("div", { class: "pz-anagram-tiles", role: "group", "aria-label": "섞인 글자" });
    ui.area.append(placed, rack);
    const input = ui.input({ type: "text", placeholder: "영어 단어", maxlength: p.tiles.length });
    input.setAttribute("aria-label", "만든 영어 단어");
    input.setAttribute("lang", "en");
    const selected = [];

    const slots = p.tiles.map((_, i) => h("button", {
      type: "button", class: "pz-anagram-slot", lang: "en", onclick: () => {
        if (!ui.locked) {
          selected.splice(i, 1);
          updateInput();
        }
      }
    }));
    const tiles = p.tiles.map((letter, i) => h("button", {
      type: "button", class: "pz-anagram-tile", lang: "en", text: letter, onclick: () => {
        if (!ui.locked && !selected.includes(i)) {
          selected.push(i);
          updateInput();
        }
      }
    }));
    placed.append(...slots);
    rack.append(...tiles);

    function updateTiles() {
      slots.forEach((slot, i) => {
        const letter = p.tiles[selected[i]];
        slot.textContent = letter || "_";
        slot.disabled = ui.locked || !letter;
        slot.setAttribute("aria-label", letter ? `${letter} 빼기` : `${i + 1}번째 빈칸`);
      });
      tiles.forEach((tile, i) => { tile.disabled = ui.locked || selected.includes(i); });
    }
    function updateInput() {
      input.value = selected.map(i => p.tiles[i]).join("");
      updateTiles();
    }
    function readInput() {
      if (ui.locked) return;
      const caret = input.selectionStart;
      let nextCaret = 0;
      selected.length = 0;
      [...PZ.norm(input.value)].forEach((letter, position) => {
        const index = p.tiles.findIndex((tile, i) => tile === letter && !selected.includes(i));
        if (index < 0) return;
        selected.push(index);
        if (position < caret) nextCaret++;
      });
      updateInput();
      input.setSelectionRange(nextCaret, nextCaret);
    }
    input.addEventListener("input", event => { if (!event.isComposing) readInput(); });
    input.addEventListener("compositionend", readInput);
    updateTiles();
    ui.onReveal(answer => {
      const available = p.tiles.slice();
      selected.length = 0;
      for (const letter of answer) {
        const i = available.indexOf(letter);
        selected.push(i);
        available[i] = "";
      }
      updateInput();
      placed.classList.add("pz-anagram-revealed");
    });
  },

  check(p, response) { return typeof response === "string" && PZ.norm(response) === p.answer; },
  wrong(p) { return p.tiles.join(""); }
});
})();

;
/* ==== types/balance_scale.js ==== */
(function () {
"use strict";

const SHAPES = ["●", "▲", "■", "◆", "★", "✚", "♥", "⬟"];
const pile = (shape, count = 1) => Array(count).fill(shape);
const weight = (pan, weights) => pan.reduce((sum, i) => sum + weights[i], 0);

function relations(rng, level, fixed) {
  const pick = (lo, hi, example) => fixed ? example : rng.int(lo, hi);
  const n = pick(1, 4, 3);
  const k = pick(2, 5, 4);
  const m = pick(2, 3, 2);
  switch (level) {
    case 1:
      return { count: 2, scales: [[[0], pile(1, k)]], left: pile(0, n) };
    case 2:
      return { count: 3, scales: [[[0], pile(1, k)], [[1], pile(2, m)]], left: pile(0, n) };
    case 3: {
      const copies = pick(3, 6, 5);
      const second = m * pick(1, 2, 2);
      return { count: 3, scales: [[pile(0, m), pile(1, copies)], [[1], pile(2, second)]], left: [...pile(0, n), 1] };
    }
    case 4: {
      const b = pick(2, 4, 2);
      const total = b + k;
      return { count: 3, scales: [[[0, 1], pile(2, total)], [[1], pile(2, b)]], left: [...pile(0, n), ...pile(1, m)] };
    }
    case 5: {
      const [a, b, c] = fixed ? [4, 5, 6] : rng.sample([2, 3, 4, 5, 6, 7], 3);
      const counts = [a + b - c, a + c - b, b + c - a];
      if (counts.some(v => v < 1 || v > 7)) return null;
      return {
        count: 4,
        scales: [[[0, 1], [2, ...pile(3, counts[0])]], [[0, 2], [1, ...pile(3, counts[1])]], [[1, 2], [0, ...pile(3, counts[2])]]],
        left: [...pile(0, n), ...pile(1, m - 1), 2]
      };
    }
  }
}

function solve(scales, count) {
  const matrix = scales.map(([left, right]) => {
    const row = Array(count + 1).fill(0);
    for (const i of left) row[i]++;
    for (const i of right) row[i]--;
    return row;
  });
  // Use one copy of the requested shape as the unit of weight.
  matrix.push([...Array(count - 1).fill(0), 1, 1]);
  for (let col = 0; col < count; col++) {
    const pivot = matrix.findIndex((row, i) => i >= col && Math.abs(row[col]) > 1e-9);
    if (pivot < 0) return null;
    [matrix[col], matrix[pivot]] = [matrix[pivot], matrix[col]];
    const divisor = matrix[col][col];
    matrix[col] = matrix[col].map(n => n / divisor);
    for (let i = 0; i < count; i++) {
      if (i === col) continue;
      const multiple = matrix[i][col];
      matrix[i] = matrix[i].map((n, j) => n - multiple * matrix[col][j]);
    }
  }
  const weights = matrix.map(row => Math.round(row[count]));
  return weights.every(n => n > 0) && scales.every(([left, right]) => weight(left, weights) === weight(right, weights))
    ? weights : null;
}

function makePuzzle(rng, level, fixed = false) {
  const data = relations(rng, level, fixed);
  if (!data) return null;
  const { count, scales, left } = data;
  const weights = solve(scales, count);
  if (!weights) return null;
  const symbols = fixed ? SHAPES.slice(0, count) : rng.sample(SHAPES, count);
  const target = symbols[count - 1];
  const answer = weight(left, weights);
  const copies = left.length;
  const mistakes = level === 1
    ? [weights[0] + copies, weights[0] * (copies + 1), weights[0] * (copies - 1), answer - 1, answer + 1]
    : [answer - weights[0], answer + weights[0], weight(left, weights.map((n, i) => i === 0 ? weights[1] : n)), answer - 1, answer + 1];
  const distractors = PZ.uniq(mistakes).filter(n => n > 0 && n !== answer).slice(0, 3);
  const shownWeights = symbols.slice(0, -1).map((shape, i) => `${shape} 1개는 ${target} ${weights[i]}개`).join(", ");
  const hints = [
    [],
    ["위 저울에서 무게가 같은 두 접시를 비교해 봐요.", `위 저울에서 ${symbols[0]} 1개와 무게가 같은 ${target}의 개수를 세고, 그 수에 마지막 왼쪽 접시의 ${symbols[0]} 개수를 곱해 봐요.`],
    [`${symbols[1]} 1개가 ${target} 몇 개와 무게가 같은지 먼저 세어 봐요.`, `${symbols[0]} 1개와 무게가 같은 ${symbols[1]} 모양을 모두 ${target} 모양으로 바꿔 봐요.`],
    [`${symbols[1]} 모양을 모두 같은 무게의 ${target} 모양으로 바꿔 봐요.`, `같은 모양이 여러 개 올라가 있으면 그 무게를 개수로 나눠 봐요.`],
    [`${symbols[1]} 모양만 올라간 접시를 보고 ${symbols[1]}의 무게를 구해 봐요.`, `두 모양이 섞인 저울의 양쪽 접시에서 같은 무게만큼 덜어 내면 ${symbols[0]}만 남아요.`],
    ["위 저울 두 개의 왼쪽끼리, 오른쪽끼리 합쳐서 생각해 봐요.", `양쪽에 공통으로 놓인 모양을 덜어 내면 남은 무게를 ${target}의 개수로 나타낼 수 있어요.`]
  ][level];
  const drawnScales = scales.map(([a, b]) => [a, b].map(pan => pan.map(i => symbols[i])));
  if (level >= 4 && !fixed) drawnScales.reverse();
  return {
    scales: drawnScales, left: left.map(i => symbols[i]), target, answer,
    prompt: `위 저울들은 균형이 맞아요. 마지막 저울도 균형을 이루려면 오른쪽에 ${target} 몇 개가 필요할까요?`,
    options: rng.shuffle([answer, ...distractors]),
    explain: `저울의 양쪽 무게를 비교하면 ${PZ.josa(shownWeights, "이에요/예요")}. 마지막 왼쪽 접시의 무게를 모두 더하면 ${target} ${answer}개와 같아요.`,
    hints
  };
}

function drawScale(left, right, index, target) {
  const svg = PZ.svg;
  const x1 = 86;
  const x2 = 274;
  const tilt = target ? 9 : 0;
  const className = "pz-balance_scale-";
  function pan(x, beam, items) {
    const y = beam + 58;
    const tokens = items.map((item, i) => {
      const rowSize = Math.min(5, items.length - Math.floor(i / 5) * 5);
      return svg("text", {
        class: className + (item === "?" ? "unknown" : "token"), x: x + ((i % 5) - (rowSize - 1) / 2) * 19,
        y: y - 7 - Math.floor(i / 5) * 20, "text-anchor": "middle", "font-family": "inherit", "font-size": 19
      }, [item]);
    });
    return svg("g", {}, [
      svg("path", { class: className + "cord", d: `M${x} ${beam} L${x - 58} ${y} M${x} ${beam} L${x + 58} ${y}` }),
      svg("path", { class: className + "pan", d: `M${x - 62} ${y} H${x + 62} L${x + 55} ${y + 7} H${x - 55} Z` }),
      ...tokens
    ]);
  }
  const label = target
    ? `마지막 저울, 왼쪽 ${left.join(" ")}, 오른쪽 ${target} 개수는 빈칸`
    : `${index + 1}번째 균형 저울, 왼쪽 ${left.join(" ")}, 오른쪽 ${right.join(" ")}`;
  return svg("g", { transform: `translate(0 ${index * 103})`, role: "img", "aria-label": label }, [
    svg("path", { class: className + "stand", d: "M180 23 L203 92 H157 Z" }),
    svg("line", { class: className + "beam", x1, x2, y1: 24 + tilt, y2: 24 - tilt }),
    svg("circle", { class: className + "pin", cx: 180, cy: 24, r: 5 }),
    pan(x1, 24 + tilt, left), pan(x2, 24 - tilt, right)
  ]);
}

PZ.register({
  id: "balance_scale", zone: "number", en: "Balance Scale", ko: "저울", icon: "⚖️",
  desc: "균형 잡힌 저울을 보고 모양의 무게를 비교해요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 60; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    const index = p.scales.length;
    const last = drawScale(p.left, [p.target, "?"], index, p.target);
    el.appendChild(PZ.svg("svg", { viewBox: `0 0 360 ${(index + 1) * 103}`, class: "pz-svg pz-balance_scale-board", role: "group", "aria-label": "양팔 저울" }, [
      ...p.scales.map(([left, right], i) => drawScale(left, right, i)), last
    ]));
    ui.choices(p.options, { cols: 2, render: option => `${option}개` });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/categories.js ==== */
(() => {
"use strict";

PZ.register({
  id: "categories", zone: "word", ko: "분류하기", en: "Sort It Out", icon: "🧺",
  desc: "낱말을 알맞은 바구니에 담아요",
  generate(rng, level, ctx) {
    const { topics, topicGroups } = PZ.moreWord;
    const groups = topicGroups(rng, level, ctx, level >= 4 ? [3, 3, 3] : [level === 3 ? 4 : 3, level === 3 ? 4 : 3]);
    const entries = groups.flatMap(({ topic, words }) => words.map(({ w, ko }) => ({ w, ko, topic })));
    const answer = Object.fromEntries(entries.map(({ w, topic }) => [w, topic]));
    return {
      prompt: "낱말을 누른 뒤 알맞은 바구니를 눌러요. 담은 낱말을 다시 누르면 뺄 수 있어요.",
      answer,
      words: rng.shuffle(entries.map(({ w, ko }) => ({ w, ko }))),
      baskets: groups.map(({ topic }) => ({ topic, en: topics[topic][0], ko: topics[topic][1] })),
      hintWord: rng.pick(entries).w,
      explain: "낱말을 이렇게 분류해요. " + groups.map(({ topic, words }) =>
        `${words.map(({ w }) => w).join(", ")} → ${topics[topic][1]}`).join(" · "),
      hints: ["낱말마다 우리말 뜻을 보고 어느 바구니에 어울리는지 생각해 봐요.", "낱말 하나를 알맞은 바구니에 담아 둘게요."]
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    const assigned = new Map();
    let selected = null, fixed = null, meanings = false;
    const tray = h("div", { class: "pz-categories-tray", role: "group", "aria-label": "분류할 낱말" });
    const contents = new Map();
    const baskets = p.baskets.map(({ topic, en, ko }) => {
      const pile = h("div", { class: "pz-categories-pile" });
      contents.set(topic, pile);
      const deposit = event => {
        if (ui.locked || selected === null || event.target.closest(".pz-categories-chip")) return;
        assigned.set(selected, topic);
        selected = null;
        paint();
      };
      return h("section", { class: "pz-categories-basket", onclick: deposit }, [
        h("button", { type: "button", class: "pz-categories-label" }, [
          h("span", { lang: "en", text: en }), h("small", { lang: "ko", text: ` · ${ko}` })
        ]), pile
      ]);
    });
    const chips = p.words.map(({ w, ko }) => {
      const label = h("small", { class: "pz-categories-meaning", lang: "ko", text: ko });
      const chip = h("button", { type: "button", class: "pz-categories-chip", onclick(event) {
        event.stopPropagation();
        if (ui.locked || fixed === w) return;
        if (assigned.delete(w)) selected = null;
        else selected = selected === w ? null : w;
        paint();
      } }, [h("span", { lang: "en", text: w }), label]);
      return { w, chip, label };
    });
    const confirm = ui.button("확인", () => {
      if (ui.locked || assigned.size !== p.words.length) return;
      const response = Object.fromEntries(assigned);
      if (PZ.types.categories.check(p, response)) reveal();
      ui.submit(response);
    }, "pz-categories-confirm");

    function paint(graded = false) {
      for (const { w, chip, label } of chips) {
        const topic = assigned.get(w);
        const destination = contents.get(topic) || tray;
        if (chip.parentNode !== destination) destination.append(chip);
        chip.disabled = graded || w === fixed;
        chip.setAttribute("aria-pressed", String(w === selected));
        label.hidden = !meanings;
        chip.dataset.state = graded ? (topic === p.answer[w] ? "ok" : "no") : w === fixed ? "ok" : "";
      }
      if (graded) baskets.forEach(basket => { basket.querySelector("button").disabled = true; });
      confirm.disabled = graded || assigned.size !== p.words.length;
    }
    function reveal() {
      meanings = true;
      paint(true);
    }
    el.append(tray, h("div", { class: "pz-categories-baskets" }, baskets));
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        fixed = p.hintWord;
        assigned.set(fixed, p.answer[fixed]);
        if (selected === fixed) selected = null;
      }
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) {
    return response !== null && typeof response === "object" && !Array.isArray(response) &&
      Object.keys(response).length === p.words.length &&
      p.words.every(({ w }) => Object.hasOwn(response, w) && response[w] === p.answer[w]);
  },
  wrong(p) {
    const [{ topic: first }, { topic: second }] = p.baskets;
    return Object.fromEntries(Object.entries(p.answer).map(([w, topic]) => [w, topic === first ? second : topic]));
  }
});
})();

;
/* ==== types/cipher_code.js ==== */
(function () {
"use strict";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MORSE = [".-", "-...", "-.-.", "-..", ".", "..-.", "--.", "....", "..", ".---", "-.-", ".-..", "--",
  "-.", "---", ".--.", "--.-", ".-.", "...", "-", "..-", "...-", ".--", "-..-", "-.--", "--.."]
  .map(code => code.replace(/\./g, "·").replace(/-/g, "−"));
const KEYWORDS = ["LIBRARY", "JUNGLE", "PUZZLE", "WINDOW", "SUNLIGHT", "CAMPFIRE", "NOTEBOOK", "BACKPACK", "SNOWFLAKE", "COMPASS", "ORCHARD", "RAINBOW"];
const FALLBACK = `
apple=사과|banana=바나나|orange=오렌지|lemon=레몬|grape=포도|peach=복숭아|pear=배|melon=멜론|berry=작은 열매|cherry=체리
bread=빵|rice=쌀|milk=우유|water=물|juice=주스|soup=수프|salad=샐러드|cheese=치즈|butter=버터|sugar=설탕
carrot=당근|potato=감자|tomato=토마토|onion=양파|corn=옥수수|bean=콩|cookie=쿠키|cake=케이크|honey=꿀|pizza=피자
cat=고양이|dog=개|rabbit=토끼|mouse=생쥐|horse=말|sheep=양|goat=염소|pig=돼지|duck=오리|hen=암탉
bird=새|fish=물고기|frog=개구리|turtle=거북|snake=뱀|tiger=호랑이|lion=사자|bear=곰|panda=판다|zebra=얼룩말
school=학교|class=수업|pencil=연필|eraser=지우개|ruler=자|paper=종이|book=책|desk=책상|chair=의자|board=칠판
room=방|house=집|door=문|window=창문|table=탁자|bed=침대|lamp=등|clock=시계|mirror=거울|garden=정원
shirt=셔츠|coat=외투|dress=원피스|skirt=치마|socks=양말|shoes=신발|hat=모자|scarf=목도리|glove=장갑|belt=벨트
family=가족|mother=어머니|father=아버지|sister=자매|brother=형제|friend=친구|child=아이|baby=아기|uncle=삼촌|aunt=이모
city=도시|town=마을|park=공원|road=길|bridge=다리|station=역|market=시장|shop=가게|farm=농장|beach=해변
river=강|lake=호수|sea=바다|forest=숲|hill=언덕|field=들판|flower=꽃|tree=나무|leaf=잎|grass=풀
sun=태양|moon=달|star=별|cloud=구름|rain=비|snow=눈|wind=바람|storm=폭풍|sky=하늘|stone=돌
red=빨간색|blue=파란색|green=초록색|yellow=노란색|pink=분홍색|purple=보라색|white=흰색|black=검은색|brown=갈색|gray=회색
read=읽다|write=쓰다|draw=그리다|paint=색칠하다|sing=노래하다|dance=춤추다|swim=수영하다|jump=뛰어오르다|run=달리다|walk=걷다
look=보다|listen=듣다|speak=말하다|open=열다|close=닫다|wash=씻다|cook=요리하다|play=놀다|learn=배우다|think=생각하다`
  .trim().split(/[|\n]/).map(entry => {
    const [w, ko] = entry.split("=");
    return { w, ko };
  });

function makeKey(rng, level, word) {
  if (level === 1) {
    const padded = rng.chance(0.5);
    return { codes: Array.from(ALPHABET, (_, i) => String(i + 1).padStart(padded ? 2 : 1, "0")) };
  }
  if (level === 3) return { codes: MORSE };
  if (level === 5) {
    const keyword = rng.pick(KEYWORDS);
    return { codes: PZ.uniq([...(keyword + ALPHABET)]) };
  }
  const shift = level === 2 ? rng.int(1, 9) : rng.int(2, 25);
  const codes = Array.from(ALPHABET, (_, i) => ALPHABET[(i + shift) % ALPHABET.length]);
  const pair = level === 4 ? rng.pick([...ALPHABET].filter(c => !word.includes(c))) : null;
  return { codes, shift, pair };
}

PZ.register({
  id: "cipher_code", zone: "logic", en: "Cipher Code", ko: "암호 해독", icon: "🔐",
  desc: "암호표를 보고 영어 낱말을 찾아요", levels: 5,
  generate(rng, level, ctx = {}) {
    const levels = level <= 3 ? ["A1", "A2"] : ["A2", "B1"];
    const words = (ctx.words || []).filter(entry => levels.includes(entry.lv) && /^[a-z]{3,8}$/.test(entry.w) && typeof entry.ko === "string" && entry.ko.trim());
    const { w, ko } = rng.pick(words.length ? words : FALLBACK);
    const word = w.toUpperCase();
    const { codes, shift, pair } = makeKey(rng, level, word);
    const encoded = Array.from(word, letter => codes[ALPHABET.indexOf(letter)]);
    const answer = encoded.map(code => ALPHABET[codes.indexOf(code)]).join("").toLowerCase();
    const decoding = encoded.map((code, i) => `${code} → ${word[i]}`).join(", ");
    const key = pair ? [[pair, codes[ALPHABET.indexOf(pair)]]] : Array.from(ALPHABET, (letter, i) => [letter, codes[i]]);
    const directions = ["", "암호표에서 숫자에 맞는 글자를 찾아 영어 낱말을 쓰세요.",
      `알파벳을 오른쪽으로 ${shift}칸 밀어서 만든 암호예요. 원래 영어 낱말을 쓰세요.`,
      "점과 선의 묶음을 한 글자씩 읽어서 영어 낱말을 쓰세요.",
      "모든 글자를 알파벳에서 같은 칸 수만큼 오른쪽으로 밀었어요. 암호표의 한 쌍으로 이동 칸 수를 알아내 영어 낱말을 쓰세요. Z 다음은 A예요.",
      "암호표에서 암호 글자를 찾아 원래 글자로 바꿔요. 해독한 영어 낱말을 쓰세요."];
    const firstHints = ["", "암호 숫자를 표의 아랫줄에서 찾아 바로 위 글자를 읽어 봐요.",
      "암호를 만들 때와 반대 방향으로 알파벳을 움직여 봐요.",
      "점과 선의 순서까지 아랫줄과 같은 묶음을 찾아봐요.",
      "표에 있는 두 글자 사이에 알파벳을 몇 칸 옮겼는지 세어 봐요.",
      "아랫줄에서 암호 글자를 찾고 같은 칸의 윗줄을 봐요."];
    return {
      encoded, key, answer, columns: pair ? 1 : rng.int(4, 8), shift: level === 2 ? shift : null,
      prompt: directions[level],
      explain: `${level === 4 ? `암호 글자를 각각 왼쪽으로 ${shift}칸 옮겨요. ` : ""}${decoding} 순서로 바꾸면 정답은 ${word} (뜻: ${ko}).`,
      hints: [firstHints[level], `첫 글자: ${word[0]}`, `낱말의 뜻은 ${PZ.josa(`‘${ko}’`, "이에요/예요")}.`]
    };
  },
  render(el, p, ui) {
    const encoded = PZ.h("ol", { class: "pz-cipher_code-message", "aria-label": "해독할 암호" }, p.encoded.map(code => PZ.h("li", { text: code })));
    const caption = PZ.h("figcaption", { class: "pz-cipher_code-caption", text: `윗줄은 원래 글자, 아랫줄은 암호예요.${p.shift ? ` (+${p.shift})` : ""}` });
    const table = PZ.h("dl", {
      class: "pz-cipher_code-key", style: `--pz-cipher_code-columns: ${p.columns}`
    }, p.key.map(([letter, code]) => PZ.h("div", {}, [PZ.h("dt", { text: letter }), PZ.h("dd", { text: code })])));
    el.append(encoded, PZ.h("figure", { class: "pz-cipher_code-figure" }, [caption, table]));
    ui.input({ type: "text", placeholder: "영어 낱말", maxlength: 8 });
  },
  check(p, response) { return PZ.norm(response) === p.answer; },
  wrong(p) { return p.answer + "z"; }
});
})();

;
/* ==== types/clue_ladder.js ==== */
(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";
const kinds = ["What am I?", "Where am I?", "Who am I?", "What are we?", "Who are we?"];
// 연 단서 수 → 깎이는 값(힌트 몇 개와 같은지): 1~2개 10점, 3~4개 7점, 5개 4점
const costOf = opened => opened >= 5 ? 2 : opened >= 3 ? 1 : 0;

function usable(item) {
  if (![item.id, item.a, item.explain].every(hasText) || !kinds.includes(item.kind)) return false;
  if (![item.clues, item.clues_ko].every(list => Array.isArray(list) && list.length === 5 && [...list].every(hasText))) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.ladder;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && usable(item));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "clue_ladder", zone: "quiz", ko: "5단계 힌트 추리", en: "Clue Ladder", icon: "🕵️",
  desc: "어려운 단서부터 하나씩 열어 정체를 맞혀요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank ladder is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    return {
      itemId: item.id, kind: item.kind, clues: item.clues.slice(), korean: item.clues_ko.slice(),
      prompt: "단서를 읽고 정체를 맞혀요. 단서를 적게 볼수록 점수가 높아요!",
      answer, options: rng.shuffle([answer, ...wrong]), explain: item.explain,
      hints: wrong.slice(0, 2).map(w => `${PZ.josa(`‘${w}’`, "은/는")} 답이 아니에요.`)
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    let count = 0;
    let showKorean = false;
    const translations = [];
    const list = h("ol", { class: "pz-clue_ladder-list", "aria-live": "polite" });
    const worth = h("span", { class: "pz-clue_ladder-worth", lang: "ko", "aria-live": "polite" });
    const showWorth = () => { worth.textContent = `🎯 지금 맞히면 ${ui.worth}점`; };
    el.appendChild(h("div", { class: "pz-clue_ladder-question" }, [
      h("p", { class: "pz-clue_ladder-kind" }, [h("span", { lang: "en", text: p.kind }), worth]), list
    ]));
    ui.onHint(showWorth);

    function reveal(n) {
      while (count < n) {
        const translation = h("p", { class: "pz-clue_ladder-korean", lang: "ko", text: p.korean[count] });
        translation.hidden = !showKorean;
        translations.push(translation);
        list.appendChild(h("li", { class: "pz-clue_ladder-clue" }, [
          h("p", { lang: "en", text: p.clues[count] }), translation
        ]));
        count++;
      }
      next.disabled = count === p.clues.length;
      next.textContent = next.disabled ? "🔎 단서 모두 보기 완료" : `🔎 다음 단서 (${count + 1}/${p.clues.length})`;
    }

    const next = ui.button("🔎 다음 단서 (2/5)", () => {
      if (ui.locked || count >= p.clues.length) return;
      reveal(count + 1);
      ui.setCost(costOf(count));   // 답을 낸 뒤 나머지 단서를 보여 줄 때는 깎지 않아요
      showWorth();
    }, "pz-clue_ladder-next");
    const korean = ui.button("🇰🇷 우리말 보기", () => {
      showKorean = !showKorean;
      for (const translation of translations) translation.hidden = !showKorean;
      korean.textContent = showKorean ? "🇰🇷 우리말 숨기기" : "🇰🇷 우리말 보기";
      korean.setAttribute("aria-expanded", String(showKorean));
    }, "pz-clue_ladder-toggle pz-keep");
    korean.setAttribute("aria-expanded", "false");
    reveal(1);
    showWorth();

    const choices = ui.choices(p.options, {
      cols: 2, render: text => h("span", { class: "pz-clue_ladder-option", lang: "en", text })
    });
    // The shell only calls onReveal for a wrong answer, so reveal before either answer is graded.
    choices.addEventListener("click", event => {
      if (ui.locked || !event.target.closest("button")) return;
      reveal(p.clues.length);
      worth.hidden = true;
    }, true);
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();

;
/* ==== types/crossword.js ==== */
(() => {
"use strict";

const levels = [
  [7, 5, 6, 5, ["A1"]],
  [8, 6, 7, 6, ["A1", "A2"]],
  [9, 7, 9, 6, ["A2"]],
  [10, 9, 10, 7, ["B1", "A2"]],
  [11, 10, 12, 7, ["B1", "B2"]]
];
const fallback = [
  ["apple", "A1", "사과", "A crunchy round fruit that can be red or green"],
  ["bird", "A1", "새", "An animal with feathers and wings"],
  ["bread", "A1", "빵", "A baked food made from flour"],
  ["cake", "A1", "케이크", "A sweet food often served at birthday parties"],
  ["chair", "A1", "의자", "A seat for one person with a back"],
  ["desk", "A1", "책상", "A table where you write or study"],
  ["duck", "A1", "오리", "A bird that swims and goes quack"],
  ["fish", "A1", "물고기", "An animal that lives in water and has fins"],
  ["hand", "A1", "손", "The part of your body with five fingers"],
  ["heart", "A1", "심장", "The organ that pumps blood around your body"],
  ["lemon", "A1", "레몬", "A brightly colored, very sour fruit"],
  ["milk", "A1", "우유", "A white drink that comes from cows"],
  ["rain", "A1", "비", "Drops of water that fall from clouds"],
  ["sand", "A2", "모래", "Tiny grains found at beaches"],
  ["shelf", "A2", "선반", "A flat board used to hold books or other things"],
  ["soup", "A1", "수프", "A liquid meal eaten with a spoon"],
  ["star", "A1", "별", "A point of light you see in the night sky"],
  ["tea", "A1", "차", "A drink often made from dried leaves in hot water"],
  ["tiger", "A1", "호랑이", "A big wild cat with dark stripes"],
  ["train", "A1", "기차", "A connected group of vehicles that runs on tracks"],
  ["tree", "A1", "나무", "A tall plant with a hard trunk and branches"],
  ["cloud", "A2", "구름", "A shape in the sky made of tiny drops of water"],
  ["bridge", "A2", "다리", "A structure that lets you cross above a river or road"],
  ["pocket", "A2", "주머니", "A small bag sewn into clothes"],
  ["turtle", "A2", "거북이", "An animal with a hard shell on its back"],
  ["window", "A1", "창문", "A glass opening that lets light into a room"],
  ["balance", "B1", "균형", "The ability to stay steady without falling"],
  ["harvest", "B1", "수확", "The time when farmers gather their crops"],
  ["shelter", "B1", "피난처", "A place that protects you from rain or wind"],
  ["whisper", "B1", "속삭이다", "To speak in a very quiet voice"]
].map(([w, lv, ko, clue]) => ({ w, lv, ko, clue }));

const ACROSS = 1, DOWN = 2;

function layout(rng, size, count, entries) {
  // Padding leaves a blank border for all side and end checks.
  const stride = size + 2;
  const letters = Array(stride * stride).fill("");
  const directions = new Uint8Array(letters.length);
  const index = new Map();
  for (const entry of entries) {
    for (let i = 0; i < entry.w.length; i++) {
      const letter = entry.w[i];
      if (!index.has(letter)) index.set(letter, []);
      index.get(letter).push({ entry, offset: i });
    }
  }
  const placed = [], used = new Set();
  const step = dir => dir === ACROSS ? 1 : stride;

  function put(placement) {
    const { entry, start, dir } = placement;
    const move = step(dir);
    for (let i = 0; i < entry.w.length; i++) {
      const pos = start + i * move;
      letters[pos] = entry.w[i];
      directions[pos] |= dir;
    }
    placed.push(placement);
    used.add(entry.w);
  }
  function remove() {
    const { entry, start, dir } = placed.pop();
    const move = step(dir);
    for (let i = 0; i < entry.w.length; i++) {
      const pos = start + i * move;
      directions[pos] ^= dir;
      if (!directions[pos]) letters[pos] = "";
    }
    used.delete(entry.w);
  }
  function score(entry, row, col, dir) {
    const { w } = entry;
    if (row < 1 || col < 1 ||
        row + (dir === DOWN ? w.length - 1 : 0) > size ||
        col + (dir === ACROSS ? w.length - 1 : 0) > size) return -1;
    const start = row * stride + col;
    const move = step(dir), side = step(dir === ACROSS ? DOWN : ACROSS);
    if (letters[start - move] || letters[start + move * w.length]) return -1;

    let crosses = 0;
    for (let i = 0; i < w.length; i++) {
      const pos = start + move * i;
      if (letters[pos]) {
        if (letters[pos] !== w[i] || directions[pos] & dir) return -1;
        crosses++;
      } else if (letters[pos - side] || letters[pos + side]) return -1;
    }
    return crosses ? 6 * crosses - w.length / 5 : -1;
  }
  function candidates() {
    const frontier = [];
    for (let pos = stride + 1; pos < letters.length - stride; pos++) {
      if (directions[pos] === ACROSS || directions[pos] === DOWN) frontier.push(pos);
    }
    const result = [];
    const seen = new Set();
    for (const pos of rng.shuffle(frontier)) {
      const dir = directions[pos] === ACROSS ? DOWN : ACROSS;
      const row = Math.floor(pos / stride), col = pos % stride;
      const matching = index.get(letters[pos]);
      const shift = rng.int(0, matching.length - 1);
      for (let i = 0; i < matching.length; i++) {
        const { entry, offset } = matching[(shift + i) % matching.length];
        if (used.has(entry.w)) continue;
        const r = row - (dir === DOWN ? offset : 0);
        const c = col - (dir === ACROSS ? offset : 0);
        const rank = score(entry, r, c, dir);
        if (rank < 0) continue;
        const start = r * stride + c;
        const key = `${start}:${dir}:${entry.w}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({ entry, start, dir, rank });
        if (result.length === 16) return result.sort((a, b) => b.rank - a.rank);
      }
    }
    return result.sort((a, b) => b.rank - a.rank);
  }
  let visits = 0;
  function extend() {
    if (placed.length === count) return true;
    if (++visits > 44) return false;
    for (const candidate of candidates().slice(0, 4)) {
      put(candidate);
      if (extend()) return true;
      remove();
    }
    return false;
  }
  const root = rng.pick(entries);
  const dir = rng.chance(0.5) ? ACROSS : DOWN;
  const center = Math.ceil(size / 2) + rng.int(-1, 1);
  const from = 1 + Math.floor((size - root.w.length) / 2);
  const start = dir === ACROSS ? center * stride + from : from * stride + center;
  put({ entry: root, start, dir });
  if (!extend()) return null;
  return placed.map(({ entry, start, dir }) => ({
    entry, row: Math.floor(start / stride) - 1, col: start % stride - 1, dir
  }));
}

function build(rng, size, count, entries, attempts) {
  if (entries.length < count) return null;
  for (let i = 0; i < attempts; i++) {
    const placed = layout(rng, size, count, rng.sample(entries, Math.min(entries.length, 90)));
    if (placed) return placed;
  }
  return null;
}

const cellKey = (row, col) => `${row},${col}`;

PZ.register({
  id: "crossword", zone: "word", en: "Crossword", ko: "크로스워드",
  icon: "🧩", desc: "가로와 세로 단서를 읽고 빈칸을 채워요", levels: 5,

  generate(rng, level, ctx) {
    const [size, min, max, maxLength, bands] = levels[level - 1];
    const count = rng.int(min, max);
    const fits = ({ w }) => w.length <= maxLength;
    const entries = (ctx.words || []).filter(fits);
    const nearBands = new Set(levels.flatMap(([, , , , group], i) =>
      Math.abs(i + 1 - level) === 1 ? group : []));
    const preferred = entries.filter(e => bands.includes(e.lv));
    const nearby = entries.filter(e => bands.includes(e.lv) || nearBands.has(e.lv));
    const reserve = fallback.filter(fits);
    const placed = build(rng, size, count, preferred, 5) ||
      build(rng, size, count, nearby, 3) ||
      build(rng, size, count, entries, 3) ||
      build(rng, size, count, reserve, 6) ||
      build(PZ.rng("crossword-reserve-" + level), size, min, reserve, 36);

    // Match conventional numbering: a shared start has one number, assigned in reading order.
    placed.sort((a, b) => a.row - b.row || a.col - b.col || a.dir - b.dir);
    const numbers = new Map();
    const answer = {};
    const clues = placed.map(({ entry, row, col, dir }) => {
      const start = cellKey(row, col);
      if (!numbers.has(start)) numbers.set(start, numbers.size + 1);
      const cells = Array.from(entry.w, (letter, i) => {
        const key = cellKey(row + (dir === DOWN ? i : 0), col + (dir === ACROSS ? i : 0));
        answer[key] = letter;
        return key;
      });
      return { no: numbers.get(start), dir, cells, clue: entry.clue, meaning: entry.ko };
    });
    const example = placed[0], side = example.dir === ACROSS ? "가로" : "세로";
    // 힌트 1을 누르면 모든 단서 옆에 우리말 뜻이 나타나요 (render 의 ui.onHint).
    const hint = "단서마다 우리말 뜻을 보여 줄게요. 가로와 세로가 만나는 칸에는 같은 글자가 들어가요.";
    // Each white square, including blank squares in a submission, has a zero-based "row,col" key.
    return {
      prompt: "가로와 세로 단서를 읽고 칸을 눌러 영어 글자를 써요.",
      answer, size, clues,
      explain: "가로와 세로에서 만나는 두 단어는 교차하는 칸의 글자가 같아요.",
      hints: [hint, `${side} 1번의 첫 글자는 ${PZ.josa(example.entry.w[0], "이에요/예요")}.`]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    const scroller = h("div", { class: "pz-crossword-scroll" });
    const board = h("div", { class: "pz-crossword-board", role: "group", "aria-label": "크로스워드 글자판" });
    board.style.setProperty("--pz-crossword-size", p.size);
    const keyboard = h("input", {
      class: "pz-crossword-keyboard", type: "text", tabindex: "-1", inputmode: "text", lang: "en",
      autocapitalize: "off", autocomplete: "off", spellcheck: "false", "aria-label": "선택한 칸에 영어 글자 입력"
    });
    // Keep a character in the input so mobile keyboards can emit a backward deletion at a blank cell.
    const marker = "·";
    function resetKeyboard() {
      keyboard.value = marker;
      keyboard.setSelectionRange(marker.length, marker.length);
    }

    const values = Object.fromEntries(Object.keys(p.answer).map(key => [key, ""]));
    const owners = new Map(), starts = new Map(), tiles = new Map(), buttons = new Map();
    for (const clue of p.clues) {
      starts.set(clue.cells[0], clue.no);
      for (const key of clue.cells) {
        if (!owners.has(key)) owners.set(key, []);
        owners.get(key).push(clue);
      }
    }
    let selected = null, current = null;
    function paint() {
      for (const [key, { button }] of tiles) {
        button.classList.toggle("pz-crossword-selected", !!selected?.cells.includes(key));
        button.classList.toggle("pz-crossword-current", key === current);
      }
      for (const [clue, button] of buttons) {
        button.classList.toggle("pz-crossword-selected-clue", clue === selected);
        button.setAttribute("aria-pressed", String(clue === selected));
      }
    }
    function write(key, letter) {
      values[key] = letter;
      const { symbol, button, label } = tiles.get(key);
      symbol.textContent = letter;
      button.setAttribute("aria-label", letter ? `${label} ${letter}` : `${label} 빈칸`);
    }
    function scrollToCell(key) {
      const cell = tiles.get(key).button;
      const viewport = scroller.getBoundingClientRect(), box = cell.getBoundingClientRect();
      if (box.left < viewport.left) scroller.scrollLeft -= viewport.left - box.left;
      if (box.right > viewport.right) scroller.scrollLeft += box.right - viewport.right;
    }
    function select(clue, key) {
      if (ui.locked) return;
      selected = clue;
      current = key;
      paint();
      scrollToCell(key);
      resetKeyboard();
      keyboard.focus({ preventScroll: true });
    }
    function selectCell(key) {
      const available = owners.get(key);
      const existing = available.indexOf(selected);
      const clue = key === current && existing >= 0 ? available[(existing + 1) % available.length] :
        available.find(word => word.dir === selected?.dir) || available[0];
      select(clue, key);
    }
    for (let row = 0; row < p.size; row++) {
      for (let col = 0; col < p.size; col++) {
        const key = cellKey(row, col);
        if (!owners.has(key)) {
          board.appendChild(h("span", { class: "pz-crossword-block", "aria-hidden": "true" }));
          continue;
        }
        const label = `${row + 1}행 ${col + 1}열`;
        const symbol = h("span", { class: "pz-crossword-letter", "aria-hidden": "true" });
        const button = h("button", {
          type: "button", class: "pz-crossword-cell", "aria-label": `${label} 빈칸`,
          onclick: () => selectCell(key)
        }, [
          starts.has(key) ? h("span", { class: "pz-crossword-number", text: starts.get(key), "aria-hidden": "true" }) : null,
          symbol
        ]);
        tiles.set(key, { symbol, button, label });
        board.appendChild(button);
      }
    }
    scroller.append(board);
    const sections = h("div", { class: "pz-crossword-clues" });
    for (const [dir, heading] of [[ACROSS, "가로"], [DOWN, "세로"]]) {
      const list = h("div", { role: "group", "aria-label": heading });
      list.appendChild(h("h3", { text: heading }));
      for (const clue of p.clues.filter(item => item.dir === dir)) {
        const button = h("button", {
          type: "button", class: "pz-crossword-clue", "aria-pressed": "false",
          onclick: () => select(clue, clue.cells.find(key => !values[key]) || clue.cells[0])
        }, [
          h("span", { text: `${clue.no}. ` }),
          h("span", { lang: "en", text: clue.clue }),
          clue.meaning ? h("span", { class: "pz-crossword-meaning", text: ` (${clue.meaning})` }) : null
        ]);
        buttons.set(clue, button);
        list.appendChild(button);
      }
      sections.appendChild(list);
    }
    const content = h("div", { class: "pz-crossword-content" }, [scroller, keyboard, sections]);
    el.appendChild(content);
    const showKo = () => el.classList.add("pz-crossword-show-ko");
    if (ui.onHint) ui.onHint(i => { if (i === 0) showKo(); });
    ui.onReveal(showKo);

    function backspace() {
      const i = selected.cells.indexOf(current);
      if (!values[current] && i > 0) {
        current = selected.cells[i - 1];
        write(current, "");
      } else {
        write(current, "");
        if (i > 0) current = selected.cells[i - 1];
      }
      paint();
      scrollToCell(current);
    }
    function typeLetters(raw) {
      let i = selected.cells.indexOf(current);
      for (const letter of PZ.norm(raw)) {
        if (!/[a-z]/.test(letter)) continue;
        if (i === selected.cells.length) break;
        write(selected.cells[i++], letter);
      }
      current = selected.cells[Math.min(i, selected.cells.length - 1)];
      paint();
      scrollToCell(current);
    }
    keyboard.addEventListener("keydown", event => {
      if (event.key === "Backspace" && selected && !ui.locked && !event.isComposing) {
        event.preventDefault();
        backspace();
        resetKeyboard();
      } else if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        submit();
      }
    });
    keyboard.addEventListener("input", event => {
      if (!selected || ui.locked || event.isComposing) return;
      if (event.inputType === "deleteContentBackward") backspace();
      else typeLetters(keyboard.value);
      resetKeyboard();
    });
    keyboard.addEventListener("compositionend", () => {
      if (selected && !ui.locked) typeLetters(keyboard.value);
      resetKeyboard();
    });
    resetKeyboard();
    function submit() {
      if (ui.locked) return;
      ui.submit({ ...values });
      confirm.disabled = keyboard.disabled = true;
      for (const { button } of tiles.values()) button.disabled = true;
      for (const button of buttons.values()) button.disabled = true;
    }
    const confirm = ui.button("확인", submit);
    ui.onReveal(answer => {
      current = selected = null;
      paint();
      for (const [key, letter] of Object.entries(answer)) write(key, letter);
      board.classList.add("pz-crossword-revealed");
    });
  },

  check(p, response) {
    if (!response || typeof response !== "object" || Array.isArray(response)) return false;
    const keys = Object.keys(p.answer);
    return Object.keys(response).length === keys.length && keys.every(key =>
      Object.hasOwn(response, key) && typeof response[key] === "string" && PZ.norm(response[key]) === p.answer[key]);
  },
  wrong(p) { return Object.fromEntries(Object.keys(p.answer).map(key => [key, ""])); }
});
})();

;
/* ==== types/cube_net.js ==== */
(() => {
"use strict";

const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const symbols = ["●", "▲", "■", "◆", "★", "✚"];
const names = ["동그라미", "삼각형", "네모", "마름모", "별", "십자"];
const order = ([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2;
const opposite = vector => vector.map(n => n ? -n : 0);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const identical = (a, b) => a.every((value, i) => value === b[i]);

function normalize(cells) {
  const minR = Math.min(...cells.map(cell => cell[0]));
  const minC = Math.min(...cells.map(cell => cell[1]));
  return cells.map(([r, c]) => [r - minR, c - minC]).sort(order);
}

function outline(cells) {
  const keys = [];
  let shape = cells;
  for (let turn = 0; turn < 4; turn++) {
    keys.push(JSON.stringify(normalize(shape)), JSON.stringify(normalize(shape.map(([r, c]) => [r, -c]))));
    shape = shape.map(([r, c]) => [c, -r]);
  }
  return keys.sort()[0];
}

function bend({ right, down, normal }, dir) {
  return [
    { right: opposite(normal), down, normal: right },
    { right, down: opposite(normal), normal: down },
    { right: normal, down, normal: opposite(right) },
    { right, down: normal, normal: opposite(down) }
  ][dir];
}

function fold(cells) {
  if (!Array.isArray(cells) || cells.length !== 6 ||
      cells.some(cell => !Array.isArray(cell) || cell.length !== 2 || !cell.every(Number.isInteger))) return null;
  const coords = new Map(cells.map((point, i) => [String(point), i]));
  if (coords.size !== 6) return null;

  const faces = [{ right: [1, 0, 0], down: [0, 1, 0], normal: [0, 0, 1] }];
  const queue = [0];
  for (let i = 0; i < queue.length; i++) {
    const face = queue[i];
    const [r, c] = cells[face];
    for (let dir = 0; dir < 4; dir++) {
      const [dr, dc] = directions[dir];
      const next = coords.get(String([r + dr, c + dc]));
      if (next === undefined) continue;
      const frame = bend(faces[face], dir);
      if (faces[next]) {
        if (!PZ.eq(faces[next], frame)) return null;
      } else {
        faces[next] = frame;
        queue.push(next);
      }
    }
  }
  if (queue.length !== 6 || new Set(faces.map(face => String(face.normal))).size !== 6) return null;
  return faces;
}

function buildLibrary() {
  let pieces = [[[0, 0]]];
  for (let size = 1; size < 6; size++) {
    const next = new Map();
    for (const cells of pieces) {
      const existing = new Set(cells.map(String));
      for (const [r, c] of cells) {
        for (const [dr, dc] of directions) {
          const cell = [r + dr, c + dc];
          if (existing.has(String(cell))) continue;
          const grown = normalize([...cells, cell]);
          next.set(JSON.stringify(grown), grown);
        }
      }
    }
    pieces = [...next.values()];
  }
  const valid = new Map();
  const invalid = new Map();
  for (const cells of pieces) {
    const key = outline(cells);
    const pool = fold(cells) ? valid : invalid;
    if (!pool.has(key)) pool.set(key, []);
    pool.get(key).push(cells);
  }
  return { valid: [...valid.values()], invalid: [...invalid.values()] };
}

const library = buildLibrary();
const sharedEdges = cells => {
  const coords = new Set(cells.map(String));
  return cells.reduce((total, [r, c]) =>
    total + Number(coords.has(String([r + 1, c]))) + Number(coords.has(String([r, c + 1]))), 0);
};

function netPuzzle(rng, level) {
  const makeCube = level === 1;
  const good = rng.sample(library.valid, makeCube ? 1 : 3).map(variants => rng.pick(variants));
  const invalid = makeCube ? library.invalid : library.invalid.filter(variants => sharedEdges(variants[0]) === 5);
  const bad = rng.sample(invalid, makeCube ? 3 : 1).map(variants => rng.pick(variants));
  const answer = (makeCube ? good : bad)[0];
  const options = rng.shuffle([...good, ...bad]);
  return {
    prompt: makeCube ? "접어서 정육면체를 만들 수 있는 전개도를 고르세요."
      : "접어서 정육면체를 만들 수 없는 전개도를 고르세요.",
    mode: makeCube ? "valid" : "invalid", options, answer,
    hints: ["한 칸을 바닥으로 정하고, 이웃한 칸을 하나씩 접어 봐요.",
      "접었을 때 같은 자리에 두 칸이 포개지는지 살펴봐요."],
    explain: makeCube ? "접으면 여섯 칸이 정육면체의 서로 다른 여섯 면을 채워요."
      : "이 전개도는 접는 중에 두 면이 같은 자리를 차지해요."
  };
}

function oppositeSymbol(p) {
  const model = fold(p.net);
  const target = model[p.labels.indexOf(0)].normal;
  return p.labels[model.findIndex(face => dot(target, face.normal) === -1)];
}

function arrowDirection(face, turn, up, right) {
  const actual = [opposite(face.down), face.right, face.down, opposite(face.right)][turn];
  return [up, right, opposite(up), opposite(right)].findIndex(dir => identical(actual, dir));
}

function cubeViews(net, labels, arrows) {
  const model = fold(net);
  const views = [];
  for (const [t, top] of model.entries()) {
    for (const [f, front] of model.entries()) {
      if (dot(top.normal, front.normal) !== 0) continue;
      const towardRight = cross(front.normal, top.normal);
      const r = model.findIndex(face => identical(face.normal, towardRight));
      views.push({
        faces: [labels[t], labels[f], labels[r]],
        arrows: arrows ? [
          arrowDirection(top, arrows[t], opposite(front.normal), towardRight),
          arrowDirection(front, arrows[f], top.normal, towardRight),
          arrowDirection(model[r], arrows[r], top.normal, opposite(front.normal))
        ] : null
      });
    }
  }
  return views;
}

function viewDistractors(rng, views, answer, count) {
  const valid = new Set(views.map(view => JSON.stringify(view)));
  const wrong = new Map();
  const add = view => {
    const key = JSON.stringify(view);
    if (!valid.has(key)) wrong.set(key, view);
  };
  if (answer.arrows) {
    // Show the right faces with one arrow turned, and other legal face triples with a wrong arrow.
    const sources = [answer, ...rng.shuffle(views.filter(view => view !== answer))];
    for (const source of sources) {
      const arrows = source.arrows.slice();
      const face = rng.int(0, 2);
      arrows[face] = (arrows[face] + rng.int(1, 3)) % 4;
      add({ faces: source.faces, arrows });
    }
  } else {
    const [top, front, right] = answer.faces;
    add({ faces: [top, right, front], arrows: null });
    for (const view of rng.shuffle(views)) {
      const i = rng.int(0, 2);
      const faces = view.faces.slice();
      const replacements = symbols.map((_, symbol) => symbol).filter(symbol => !faces.includes(symbol));
      for (const symbol of rng.shuffle(replacements)) add({
        faces: faces.map((face, j) => i === j ? symbol : face), arrows: null
      });
    }
  }
  return [...wrong.values()].slice(0, count);
}

function foldedPuzzle(rng, level) {
  const net = rng.pick(rng.pick(library.valid));
  const labels = rng.shuffle(symbols.map((_, i) => i));
  if (level === 3) {
    const answer = oppositeSymbol({ net, labels });
    return {
      prompt: "이 전개도를 접으면 ● 기호가 있는 면 맞은편에는 어떤 기호가 있나요?",
      mode: "opposite", net, labels, arrows: null, answer,
      options: rng.shuffle([answer, ...rng.sample(labels.filter(i => i !== 0 && i !== answer), 3)]),
      hints: ["● 기호가 있는 면을 바닥으로 놓고 접어 봐요.", "이웃한 면은 옆으로 서고, 마주 보는 면은 바닥과 나란해져요."],
      explain: `● 기호가 있는 면을 바닥에 놓고 접으면 ${names[answer]} 기호가 있는 면이 위로 와요.`
    };
  }

  const arrows = level === 5 ? labels.map(() => rng.int(0, 3)) : null;
  const views = cubeViews(net, labels, arrows);
  if (views.length !== 24 || new Set(views.map(view => JSON.stringify(view))).size !== 24) return null;
  const answer = rng.pick(views);
  const options = rng.shuffle([answer, ...viewDistractors(rng, views, answer, level === 5 ? 5 : 4)]);
  const [top, front, right] = answer.faces.map(face => names[face]);
  return {
    prompt: level === 5 ? "접은 주사위의 모습 중 기호와 화살표 방향이 모두 맞는 것을 고르세요."
      : "이 전개도를 접어서 만든 주사위의 모습을 고르세요.",
    mode: "view", net, labels, arrows, options, answer,
    hints: ["서로 마주 보는 두 면은 한 번에 보이지 않아요.",
      arrows ? "종이를 접을 때 화살표 끝이 어느 모서리를 향하는지 기호와 함께 따라가 봐요."
        : "한 꼭짓점에 모인 세 면이 어느 순서로 붙어 있는지도 확인해 봐요."],
    explain: "위에는 " + top + ", 왼쪽에는 " + front + ", 오른쪽에는 " + right + " 기호가 보여요." +
      (arrows ? " 화살표 끝이 향하는 모서리도 보기와 일치해요." : "")
  };
}

function check(p, response) {
  if (p.mode === "opposite") return response === oppositeSymbol(p);
  if (p.mode === "view") return cubeViews(p.net, p.labels, p.arrows).some(view => PZ.eq(view, response));
  const offered = p.options.some(option => PZ.eq(option, response));
  return offered && Boolean(fold(response)) === (p.mode === "valid");
}

function drawSymbol(symbol, x, y, size) {
  return PZ.svg("text", { x, y, "text-anchor": "middle", "dominant-baseline": "middle",
    "font-size": size, "font-family": "inherit", class: "pz-cube_net-symbol" }, [symbols[symbol]]);
}

function drawArrow(x, y, length) {
  const svg = PZ.svg;
  return svg("path", {
    d: "M " + x + " " + (y + length) + " v " + (-2 * length) +
      " m " + (-length / 2) + " " + (length / 2) + " l " + (length / 2) + " " + (-length / 2) +
      " l " + (length / 2) + " " + (length / 2),
    class: "pz-cube_net-arrow"
  });
}

function drawFaceMark(symbol, x, y, turn) {
  if (turn == null) return drawSymbol(symbol, x, y, 19);
  return PZ.svg("g", { transform: "rotate(" + turn * 90 + " " + x + " " + y + ")" }, [
    drawSymbol(symbol, x, y + 6, 16),
    drawArrow(x, y - 8, 4.7)
  ]);
}

function drawNet(cells, labels, arrows, choice) {
  const svg = PZ.svg;
  const maxR = 1 + Math.max(...cells.map(cell => cell[0]));
  const maxC = 1 + Math.max(...cells.map(cell => cell[1]));
  const step = choice ? 22 : 36;
  const width = choice ? 140 : maxC * step + 8;
  const height = choice ? 140 : maxR * step + 8;
  const tiles = cells.map(([r, c], i) => {
    const x = (width - maxC * step) / 2 + c * step;
    const y = (height - maxR * step) / 2 + r * step;
    const cx = x + step / 2;
    const cy = y + step / 2;
    return svg("g", {}, [
      svg("rect", { x, y, width: step, height: step, class: "pz-cube_net-square" }),
      labels ? drawFaceMark(labels[i], cx, cy, arrows?.[i]) : null
    ]);
  });
  return svg("svg", {
    viewBox: "0 0 " + width + " " + height, width, height,
    class: choice ? "pz-cube_net-choice" : "pz-svg pz-cube_net-board",
    role: "img", "aria-label": labels ? "기호가 있는 전개도" : "여섯 칸의 전개도"
  }, tiles);
}

function drawView(view) {
  const svg = PZ.svg;
  const planes = [
    [1, 0.5, -1, 0.5, 50, 9],
    [1, 0.5, 0, 1, 10, 29],
    [1, -0.5, 0, 1, 50, 49]
  ];
  const sides = planes.map((plane, i) => svg("g", { transform: "matrix(" + plane.join(" ") + ")" }, [
    svg("rect", { width: 40, height: 40, class: "pz-cube_net-face-" + i }),
    drawFaceMark(view.faces[i], 20, 20, view.arrows?.[i])
  ]));
  return svg("svg", { viewBox: "0 0 100 98", class: "pz-cube_net-choice", role: "img",
    "aria-label": ["위", "왼쪽", "오른쪽"].map((side, i) => side + " " + names[view.faces[i]]).join(", ") }, sides);
}

PZ.register({
  id: "cube_net", zone: "figure", en: "Cube Nets", ko: "전개도와 주사위",
  icon: "🎲", desc: "전개도를 접어 면의 자리를 찾아요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const p = level <= 2 ? netPuzzle(rng, level) : foldedPuzzle(rng, level);
      if (p && p.options.length === (level <= 3 ? 4 : level === 4 ? 5 : 6) &&
          check(p, p.answer) && p.options.filter(option => check(p, option)).length === 1) return p;
    }
    const fallback = PZ.rng("cube-net-fallback-" + level);
    return level <= 2 ? netPuzzle(fallback, level) : foldedPuzzle(fallback, level);
  },
  check,
  render(el, p, ui) {
    const svg = PZ.svg;
    if (p.net) el.append(drawNet(p.net, p.labels, p.arrows, false));
    const choices = ui.choices(p.options, { cols: p.options.length <= 4 ? 2 : 3, render: option => {
      if (p.mode === "view") return drawView(option);
      if (p.mode !== "opposite") return drawNet(option, null, null, true);
      return svg("svg", { viewBox: "0 0 60 60", class: "pz-cube_net-choice",
        role: "img", "aria-label": names[option] }, [drawSymbol(option, 30, 30, 30)]);
    } });
    choices.classList.add("pz-cube_net-options");
  }
});
})();

;
/* ==== types/fact_or_fake.js ==== */
(() => {
"use strict";

function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  return [item.fake, item.explain].every(hasText) && textList(item.facts, 3) &&
    distinct([item.fake, ...item.facts].map(text => text.trim().replace(/[.!?]$/, "")));
}
const list = (level, ctx) => PZ.moreBank.items("fact", level, ctx, usable);

PZ.register({
  id: "fact_or_fake", zone: "quiz", ko: "진짜일까 가짜일까", en: "Fact or Fake?", icon: "🎭",
  desc: "여러 문장 가운데 사실과 다른 문장을 찾아요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, entries = list(level, ctx);
    if (!entries.length) return bank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const facts = rng.sample(item.facts.map((fact, i) => ({
      en: fact.trim(), ko: bank.text(Array.isArray(item.facts_ko) ? item.facts_ko[i] : "")
    })), level <= 2 ? 2 : 3);
    const answer = item.fake.trim();
    const cards = rng.shuffle([...facts, { en: answer, ko: bank.text(item.fake_ko) }]);
    return {
      itemId: item.id, answer, options: cards.map(card => card.en),
      korean: cards.map(({ ko }, i) => ko ? `${"ABCD"[i]}. ${ko}` : "").filter(Boolean).join("\n"),
      hintCard: rng.pick(facts).en,
      prompt: "문장을 읽고 사실과 다른 문장 하나를 골라요.",
      explain: item.explain,
      hints: ["‘항상’, ‘모든’ 같은 말이나 숫자에 주목해 봐요.", "사실인 문장 하나에 ‘✔ 진짜’ 표시를 해 둘게요."]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h, badges = [];
    el.append(h("p", { class: "pz-fact_or_fake-title", lang: "en", text: "Which one is FAKE?" }));
    ui.koHelp(p.korean);
    const wrap = ui.choices(p.options, {
      cols: 1,
      render(value) {
        const fake = value === p.answer;
        const stamp = h("small", {
          class: "pz-fact_or_fake-stamp", "data-fake": String(fake), hidden: "", text: fake ? "✘ 가짜" : "✔ 진짜"
        });
        badges.push(stamp);
        return h("span", { class: "pz-fact_or_fake-card" }, [h("span", { lang: "en", text: value }), stamp]);
      }
    });
    ui.onHint(k => {
      if (k !== 1) return;
      const badge = badges[p.options.indexOf(p.hintCard)];
      badge.hidden = false;
      badge.closest("button").disabled = true;
    });
    PZ.moreBank.afterChoice(wrap, ui, () => badges.forEach(badge => { badge.hidden = false; }));
  },
  check(p, response) { return !p.unavailable && response === p.answer; }
});
})();

;
/* ==== types/figure_matrix.js ==== */
(() => {
"use strict";

// Install the shared glyph renderer when the first figure type loads.
PZ.fig ||= (() => {
  const svg = (...args) => PZ.svg(...args);
  const circle = (cx, cy, r, fill) => svg("circle", { cx, cy, r, fill });
  const rounded = (n) => Math.round(n * 100) / 100;
  const regular = (sides, radius, phase = -90, inner = radius) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (phase + i * 360 / sides) * Math.PI / 180;
      const r = i % 2 ? inner : radius;
      return [rounded(r * Math.cos(angle)), rounded(r * Math.sin(angle))];
    }).map(point => point.join(",")).join(" ");
  const polygons = {
    square: "-23,-23 23,-23 23,23 -23,23",
    triangle: "0,-30 29,22 -29,22",
    diamond: "0,-31 25,0 0,31 -25,0",
    pentagon: regular(5, 29),
    hexagon: regular(6, 29, 0),
    heptagon: regular(7, 29),
    star: regular(10, 31, -90, 14),
    cross: "-9,-29 9,-29 9,-9 29,-9 29,9 9,9 9,29 -9,29 -9,9 -29,9 -29,-9 -9,-9",
    arrow: "-29,-9 0,-9 0,-21 29,0 0,21 0,9 -29,9"
  };
  const ink = "var(--pz-ink)";
  let clipIndex = 0;

  function draw(figure) {
    const colour = figure.colour == null ? "var(--pz-fill)" : "var(--pz-c" + (figure.colour + 1) + ")";
    if (figure.cells) {
      const width = 1 + Math.max(...figure.cells.map(cell => cell[1]));
      const height = 1 + Math.max(...figure.cells.map(cell => cell[0]));
      const step = 68 / Math.max(width, height);
      return svg("g", {}, figure.cells.map(([r, c]) => svg("rect", {
        x: 50 + step * (c - width / 2), y: 50 + step * (r - height / 2),
        width: step, height: step, fill: colour, stroke: ink, "stroke-width": 1.7
      })));
    }

    const hasCount = figure.count != null;
    const scale = [0.48, 0.64, 0.8, 0.98, 1.13][figure.size ?? 3] * (hasCount ? 0.84 : 1);
    const centreY = hasCount ? 37 : 50;
    const glyph = svg("g", {
      transform: "translate(50 " + centreY + ") rotate(" + (figure.rotation ?? 0) + ") scale(" + scale + ")"
    });
    const shape = attrs => figure.shape === "circle"
      ? svg("circle", { r: 28, ...attrs })
      : svg("polygon", { points: polygons[figure.shape], ...attrs });
    const fill = figure.fill ?? "solid";
    if (fill === "half" || fill === "striped") {
      const id = "pz-figure-clip-" + ++clipIndex;
      glyph.append(svg("clipPath", { id }, [shape({})]));
      const paint = fill === "half"
        ? [svg("rect", { x: -34, y: -34, width: 34, height: 68, fill: colour })]
        : Array.from({ length: 13 }, (_, i) => svg("line", {
          x1: i * 10 - 88, y1: 34, x2: i * 10 - 20, y2: -34, stroke: colour, "stroke-width": 4.8
        }));
      glyph.append(svg("g", { "clip-path": "url(#" + id + ")" }, paint));
    }
    glyph.append(shape({
      fill: fill === "solid" ? colour : "none", stroke: ink, "stroke-width": 3.2, "stroke-linejoin": "round"
    }));
    const group = svg("g", {}, [glyph]);
    if (hasCount) {
      const top = figure.count <= 2 ? figure.count : Math.ceil(figure.count / 2);
      const bottom = figure.count - top;
      [top, bottom].forEach((count, row) => {
        const y = bottom ? 76 + row * 15 : 84;
        for (let i = 0; i < count; i++) {
          group.append(circle(50 + (i - (count - 1) / 2) * 16, y, 5.2, ink));
        }
      });
    }
    if (figure.position != null) {
      const [x, y] = [[13, 13], [87, 13], [87, 87], [13, 87]][figure.position];
      group.append(circle(x, y, 5.5, ink));
    }
    return group;
  }

  function card(figure, cls) {
    return svg("svg", { viewBox: "0 0 100 100", class: cls, "aria-hidden": "true" }, [draw(figure)]);
  }

  return { draw, card };
})();

const attributes = {
  count: [1, 2, 3, 4, 5, 6],
  size: [0, 1, 2, 3, 4],
  colour: [0, 1, 2, 3],
  fill: ["solid", "empty", "striped", "half"],
  shape: ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "cross", "star"]
};
const names = { count: "점의 개수", size: "크기", colour: "색", fill: "채우는 방식", shape: "모양" };

function ruleFits(lines, key, rule) {
  const values = lines.map(row => row.map(figure => figure[key]));
  if (rule === "constant") return values.every(row => row.every(value => value === row[0]));
  if (rule === "progression") {
    if (key !== "size" && key !== "count") return false;
    return values.every(row => {
      const step = row[1] - row[0];
      return step !== 0 && row.every((value, c) => value === row[0] + c * step);
    });
  }
  const target = new Set(values[0]);
  return target.size === values.length &&
    values.every(row => new Set(row).size === values.length && row.every(value => target.has(value))) &&
    values[0].every((_, c) => new Set(values.map(row => row[c])).size === values.length);
}

function completed(grid, response) {
  return [...grid.slice(0, -1), [...grid.at(-1).slice(0, -1), response]];
}

function matches(grid, rules, response) {
  const base = grid[0][0];
  if (!response || Object.keys(response).length !== Object.keys(base).length) return false;
  if (Object.keys(attributes).some(key => key in base
    ? !attributes[key].includes(response[key]) : response[key] !== undefined)) return false;
  const full = completed(grid, response);
  return Object.keys(attributes).every(key => rules[key]
    ? ruleFits(full, key, rules[key])
    : response[key] === base[key]);
}

function makeValues(rng, size, key, rule, offset) {
  if (rule === "constant") {
    return rng.sample(attributes[key], size).map(value => Array(size).fill(value));
  }
  if (rule === "latin") {
    const values = rng.sample(attributes[key], size);
    const rows = rng.shuffle(values.map((_, i) => i));
    const cols = rng.shuffle(rows);
    return rows.map(r => cols.map(c => values[(r + c) % size]));
  }

  const domain = attributes[key];
  const maxStep = Math.floor((domain.length - (offset ? size : 1)) / (size - 1));
  const step = rng.pick([-1, 1]) * (key === "count" ? rng.int(1, Math.min(2, maxStep)) : 1);
  const starts = domain.filter(value => domain.includes(value + step * (size - 1)));
  const startsByRow = offset ? rng.sample(starts, size) : Array(size).fill(rng.pick(starts));
  return startsByRow.map(start => Array.from({ length: size }, (_, c) => start + c * step));
}

function chooseRules(rng, level) {
  if (level === 1) return rng.pick([
    { count: "progression" }, { size: "progression" }, { fill: "constant" }, { shape: "constant" }
  ]);
  if (level === 2) return rng.pick([{ shape: "latin" }, { colour: "latin" }, { count: "latin" }]);
  const numeric = level >= 4 ? "count" : rng.pick(["count", "size"]);
  const latin = rng.pick(["shape", "colour", "fill"]);
  const rules = { [numeric]: "progression", [latin]: "latin" };
  if (level === 5) {
    const remaining = ["size", "shape", "colour", "fill"].filter(key => key !== latin);
    const compatible = remaining.filter(key => !([key, latin].includes("colour") && [key, latin].includes("fill")));
    rules[rng.pick(compatible)] = "constant";
  }
  return rules;
}

function describe(key, rule) {
  const name = names[key];
  if (rule === "constant") return `같은 가로줄 안에서는 ${PZ.josa(name, "이/가")} 같아요.`;
  if (rule === "latin") return "가로줄과 세로줄마다 서로 다른 " + name + " 세 가지가 한 번씩 나와요.";
  return `각 가로줄에서 ${PZ.josa(name, "이/가")} 한 칸마다 같은 만큼 늘거나 줄어요.`;
}

function build(rng, level) {
  const size = level === 1 ? 2 : 3;
  const rules = chooseRules(rng, level);
  const base = {
    shape: rng.pick(attributes.shape), count: rng.int(1, 5), size: rng.pick([2, 3, 4]),
    colour: rng.int(0, 3), fill: rules.colour ? rng.pick(["solid", "half", "striped"]) : rng.pick(attributes.fill)
  };
  // Dots are visible only when their count is one of the clues.
  if (!rules.count) delete base.count;
  const active = Object.keys(rules);
  const layers = active.map(key => makeValues(rng, size, key, rules[key], level >= 4));
  const grid = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => {
    const cell = { ...base };
    active.forEach((key, i) => { cell[key] = layers[i][r][c]; });
    return cell;
  }));
  const answer = grid[size - 1][size - 1];
  grid[size - 1][size - 1] = null;

  // A different rule from the same row/column family must predict the same last value.
  for (const key of active) {
    const possible = attributes[key].filter(value => ["constant", "progression", "latin"].some(rule =>
      ruleFits(completed(grid, { ...answer, [key]: value }), key, rule)));
    if (possible.length !== 1 || possible[0] !== answer[key]) return null;
  }

  const count = level <= 2 ? 4 : level < 5 ? 5 : 6;
  const pools = active.map(key => rng.shuffle(attributes[key].filter(value => value !== answer[key]))
    .map(value => ({ ...answer, [key]: value })));
  const distractors = pools.map(pool => pool.shift());
  distractors.push(...rng.sample(pools.flat(), count - 1 - distractors.length));
  const options = rng.shuffle([answer, ...distractors]);
  if (options.length !== count || !matches(grid, rules, answer) ||
      options.filter(option => matches(grid, rules, option)).length !== 1) return null;
  return {
    prompt: "가로줄과 세로줄의 규칙을 찾아 빈칸에 들어갈 도형을 고르세요.",
    grid, rules, options, answer,
    hints: ["가로줄을 하나씩 보면서 무엇이 같고 달라지는지 찾아봐요.",
      `${PZ.josa(active.map(key => names[key]).join(", "), "을/를")} 하나씩 비교해 봐요.`],
    explain: active.map(key => describe(key, rules[key])).join(" ")
  };
}

PZ.register({
  id: "figure_matrix", zone: "figure", en: "Figure Matrix", ko: "도형 행렬",
  icon: "▦", desc: "가로줄과 세로줄을 비교해 빈칸을 채워요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(PZ.rng("figure-matrix-fallback-" + level), level);
  },
  check(p, response) {
    return matches(p.grid, p.rules, response);
  },
  render(el, p, ui) {
    const svg = PZ.svg;
    const side = p.grid.length * 106 - 6;
    const cells = p.grid.flatMap((row, r) => row.map((cell, c) => svg("g", {
      transform: "translate(" + c * 106 + " " + r * 106 + ")"
    }, [
      svg("rect", { x: 2, y: 2, width: 96, height: 96, rx: 11,
        class: cell ? "pz-figure_matrix-tile" : "pz-figure_matrix-missing" }),
      cell ? PZ.fig.draw(cell) : svg("text", { x: 50, y: 53, "text-anchor": "middle",
        "dominant-baseline": "middle", "font-size": 34, "font-family": "inherit",
        fill: "var(--pz-accent)" }, ["?"])
    ])));
    el.append(svg("svg", { viewBox: "0 0 " + side + " " + side, class: "pz-svg pz-figure_matrix-board",
      role: "img", "aria-label": p.grid.length + "행 " + p.grid.length + "열 도형 행렬" }, cells));
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: option => PZ.fig.card(option, "pz-figure_matrix-choice") });
    choices.classList.add("pz-figure_matrix-options");
  }
});
})();

;
/* ==== types/figure_sequence.js ==== */
(() => {
"use strict";

// Install the shared glyph renderer when the first figure type loads.
PZ.fig ||= (() => {
  const svg = (...args) => PZ.svg(...args);
  const circle = (cx, cy, r, fill) => svg("circle", { cx, cy, r, fill });
  const rounded = (n) => Math.round(n * 100) / 100;
  const regular = (sides, radius, phase = -90, inner = radius) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (phase + i * 360 / sides) * Math.PI / 180;
      const r = i % 2 ? inner : radius;
      return [rounded(r * Math.cos(angle)), rounded(r * Math.sin(angle))];
    }).map(point => point.join(",")).join(" ");
  const polygons = {
    square: "-23,-23 23,-23 23,23 -23,23",
    triangle: "0,-30 29,22 -29,22",
    diamond: "0,-31 25,0 0,31 -25,0",
    pentagon: regular(5, 29),
    hexagon: regular(6, 29, 0),
    heptagon: regular(7, 29),
    star: regular(10, 31, -90, 14),
    cross: "-9,-29 9,-29 9,-9 29,-9 29,9 9,9 9,29 -9,29 -9,9 -29,9 -29,-9 -9,-9",
    arrow: "-29,-9 0,-9 0,-21 29,0 0,21 0,9 -29,9"
  };
  const ink = "var(--pz-ink)";
  let clipIndex = 0;

  function draw(figure) {
    const colour = figure.colour == null ? "var(--pz-fill)" : "var(--pz-c" + (figure.colour + 1) + ")";
    if (figure.cells) {
      const width = 1 + Math.max(...figure.cells.map(cell => cell[1]));
      const height = 1 + Math.max(...figure.cells.map(cell => cell[0]));
      const step = 68 / Math.max(width, height);
      return svg("g", {}, figure.cells.map(([r, c]) => svg("rect", {
        x: 50 + step * (c - width / 2), y: 50 + step * (r - height / 2),
        width: step, height: step, fill: colour, stroke: ink, "stroke-width": 1.7
      })));
    }

    const hasCount = figure.count != null;
    const scale = [0.48, 0.64, 0.8, 0.98, 1.13][figure.size ?? 3] * (hasCount ? 0.84 : 1);
    const centreY = hasCount ? 37 : 50;
    const glyph = svg("g", {
      transform: "translate(50 " + centreY + ") rotate(" + (figure.rotation ?? 0) + ") scale(" + scale + ")"
    });
    const shape = attrs => figure.shape === "circle"
      ? svg("circle", { r: 28, ...attrs })
      : svg("polygon", { points: polygons[figure.shape], ...attrs });
    const fill = figure.fill ?? "solid";
    if (fill === "half" || fill === "striped") {
      const id = "pz-figure-clip-" + ++clipIndex;
      glyph.append(svg("clipPath", { id }, [shape({})]));
      const paint = fill === "half"
        ? [svg("rect", { x: -34, y: -34, width: 34, height: 68, fill: colour })]
        : Array.from({ length: 13 }, (_, i) => svg("line", {
          x1: i * 10 - 88, y1: 34, x2: i * 10 - 20, y2: -34, stroke: colour, "stroke-width": 4.8
        }));
      glyph.append(svg("g", { "clip-path": "url(#" + id + ")" }, paint));
    }
    glyph.append(shape({
      fill: fill === "solid" ? colour : "none", stroke: ink, "stroke-width": 3.2, "stroke-linejoin": "round"
    }));
    const group = svg("g", {}, [glyph]);
    if (hasCount) {
      const top = figure.count <= 2 ? figure.count : Math.ceil(figure.count / 2);
      const bottom = figure.count - top;
      [top, bottom].forEach((count, row) => {
        const y = bottom ? 76 + row * 15 : 84;
        for (let i = 0; i < count; i++) {
          group.append(circle(50 + (i - (count - 1) / 2) * 16, y, 5.2, ink));
        }
      });
    }
    if (figure.position != null) {
      const [x, y] = [[13, 13], [87, 13], [87, 87], [13, 87]][figure.position];
      group.append(circle(x, y, 5.5, ink));
    }
    return group;
  }

  function card(figure, cls) {
    return svg("svg", { viewBox: "0 0 100 100", class: cls, "aria-hidden": "true" }, [draw(figure)]);
  }

  return { draw, card };
})();

const attributes = {
  rotation: Array.from({ length: 8 }, (_, i) => i * 45),
  count: [1, 2, 3, 4, 5, 6],
  colour: [0, 1, 2, 3],
  position: [0, 1, 2, 3],
  fill: ["solid", "empty", "striped", "half"]
};
const names = { rotation: "방향", count: "점의 개수", colour: "색", position: "모서리 점의 위치", fill: "채우는 방식" };
const shapes = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "star", "cross"];
const tracksByLevel = [
  [["rotation"], ["count"], ["colour"]],
  [["rotation"], ["count"], ["position"]],
  [["rotation", "count"], ["position", "fill"], ["rotation", "colour"], ["count", "fill"]],
  [["rotation", "position"]],
  [["rotation", "position", "fill"]]
];

const wrap = (value, size) => ((value % size) + size) % size;
const direction = sign => sign > 0 ? "시계 방향" : "반시계 방향";

function countTrack(rng, level, length) {
  const sign = rng.pick([-1, 1]);
  const steps = level === 2 ? rng.shuffle([2 * sign, -sign]) : [sign];
  const offsets = [0];
  for (let i = 1; i < length; i++) offsets.push(offsets[i - 1] + steps[(i - 1) % steps.length]);
  const first = rng.int(attributes.count[0] - Math.min(...offsets), attributes.count.at(-1) - Math.max(...offsets));
  const [a, b] = steps;
  const description = steps.length === 1 ? `점이 1개씩 ${a > 0 ? "늘어요" : "줄어요"}.`
    : `점이 ${Math.abs(a)}개 ${a > 0 ? "늘었다가" : "줄었다가"} ${Math.abs(b)}개 ${b > 0 ? "늘어요" : "줄어요"}. 이 변화가 반복돼요.`;
  return { values: offsets.map(offset => first + offset), description };
}

function track(rng, key, level, length) {
  if (key === "count") return countTrack(rng, level, length);
  if (key === "colour" || key === "fill") {
    const cycle = rng.sample(attributes[key], key === "colour" ? 4 : 2);
    return {
      values: Array.from({ length }, (_, i) => cycle[i % cycle.length]),
      description: key === "colour" ? "네 가지 색이 같은 순서로 반복돼요." : "두 가지 채우기 방식이 번갈아 나와요."
    };
  }

  const sign = rng.pick([-1, 1]);
  const shortFirst = rng.chance(0.5);
  const alternating = level === 2 || (key === "rotation" && level >= 4);
  const steps = alternating ? (shortFirst ? [1, 2] : [2, 1]) : [key === "rotation" ? rng.int(1, 2) : 1];
  let value = rng.int(0, attributes[key].length - 1);
  const values = Array.from({ length }, (_, i) => {
    const shown = attributes[key][value];
    value = wrap(value + sign * steps[i % steps.length], attributes[key].length);
    return shown;
  });
  const rotation = key === "rotation";
  const amount = steps.map(n => rotation ? n * 45 + "°씩" : n + "칸씩").join(", ");
  const subject = rotation ? "화살표가" : "모서리의 점이";
  const verb = rotation ? "돌아가요." : "움직여요.";
  return { values, description: `${subject} ${PZ.josa(direction(sign), "으로/로")} ${amount} ${alternating ? "번갈아 " : ""}${verb}` };
}

function predict(frames, key) {
  const values = frames.map(figure => figure[key]);
  const domain = attributes[key];
  if (values.every(value => value === values[0])) return [values[0]];
  const predictions = new Set();
  if (key === "colour" || key === "fill") {
    for (let period = 2; period < values.length; period++) {
      if (values.every((value, i) => value === values[i % period])) predictions.add(values[values.length % period]);
    }
    return [...predictions];
  }

  const cyclic = key !== "count";
  const steps = values.map(value => cyclic ? domain.indexOf(value) : value);
  const deltas = steps.slice(1).map((value, i) => cyclic
    ? wrap(value - steps[i], domain.length)
    : value - steps[i]);
  for (const period of [1, 2]) {
    if (!deltas.every((value, i) => value === deltas[i % period])) continue;
    const next = steps.at(-1) + deltas[deltas.length % period];
    const predicted = cyclic ? domain[wrap(next, domain.length)] : next;
    if (domain.includes(predicted)) predictions.add(predicted);
  }
  return [...predictions];
}

function matches(frames, keys, response) {
  const properties = Object.keys(frames[0]);
  if (!response || Object.keys(response).length !== properties.length) return false;
  return properties.every(key => keys.includes(key)
    ? predict(frames, key).includes(response[key])
    : response[key] === frames[0][key]);
}

function build(rng, level) {
  const keys = rng.pick(tracksByLevel[level - 1]);
  const length = level >= 3 || keys.includes("colour") ? 5 : 4;
  const tracks = keys.map(key => track(rng, key, level, length + 1));
  const base = {
    shape: keys.includes("rotation") ? "arrow" : rng.pick(shapes),
    fill: keys.includes("colour") ? rng.pick(["solid", "striped", "half"]) : rng.pick(attributes.fill),
    colour: rng.int(0, 3),
    size: rng.pick([2, 3, 4])
  };
  const figures = Array.from({ length: length + 1 }, (_, i) => {
    const figure = { ...base };
    keys.forEach((key, j) => { figure[key] = tracks[j].values[i]; });
    return figure;
  });
  const answer = figures.pop();
  const count = level <= 2 ? 4 : level < 5 ? 5 : 6;
  const pools = keys.map(key => rng.shuffle(attributes[key].filter(value => value !== answer[key]))
    .map(value => ({ ...answer, [key]: value })));
  const distractors = pools.map(pool => pool.shift());
  distractors.push(...rng.sample(pools.flat(), count - 1 - distractors.length));
  const options = rng.shuffle([answer, ...distractors]);
  if (keys.some(key => predict(figures, key).length !== 1) ||
      options.filter(option => matches(figures, keys, option)).length !== 1 ||
      !matches(figures, keys, answer)) return null;

  const descriptions = tracks.map(track => track.description);
  return {
    prompt: "규칙을 찾아 다음에 올 도형을 고르세요.",
    figures, keys, options, answer,
    hints: ["이웃한 그림을 두 장씩 보면서 무엇이 바뀌는지 살펴봐요.",
      keys.map(key => names[key]).join(", ") + "의 변화를 각각 따라가 봐요."],
    explain: descriptions.join(" ")
  };
}

PZ.register({
  id: "figure_sequence", zone: "figure", en: "Figure Sequence", ko: "도형 수열",
  icon: "🔁", desc: "그림의 변화를 따라 다음 도형을 찾아요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(PZ.rng("figure-sequence-fallback-" + level), level);
  },
  check(p, response) {
    return matches(p.figures, p.keys, response);
  },
  render(el, p, ui) {
    const svg = PZ.svg;
    const frames = p.figures.map((figure, i) => svg("g", { transform: "translate(" + i * 106 + " 0)" }, [
      svg("rect", { x: 2, y: 2, width: 96, height: 96, rx: 11, class: "pz-figure_sequence-tile" }),
      PZ.fig.draw(figure)
    ]));
    frames.push(svg("g", { transform: "translate(" + p.figures.length * 106 + " 0)" }, [
      svg("rect", { x: 2, y: 2, width: 96, height: 96, rx: 11, class: "pz-figure_sequence-missing" }),
      svg("text", { x: 50, y: 53, "text-anchor": "middle", "dominant-baseline": "middle",
        "font-size": 38, "font-family": "inherit", fill: "var(--pz-accent)" }, ["?"])
    ]));
    el.append(svg("svg", { viewBox: "0 0 " + (frames.length * 106 - 6) + " 100",
      class: "pz-svg pz-figure_sequence-board", role: "img", "aria-label": "다음 도형을 채울 수열" }, frames));
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: option => PZ.fig.card(option, "pz-figure_sequence-choice") });
    choices.classList.add("pz-figure_sequence-options");
  }
});
})();

;
/* ==== types/hidden_object.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const width = 360;
const cellHeight = 72;
const similar = [
  ["apple", "balloon", "clock", "teapot", "cloud", "mushroom"],
  ["star", "sun", "flower", "kite", "crown"],
  ["fish", "boat", "leaf", "rocket", "pencil"],
  ["cup", "bell", "mushroom", "umbrella", "crown"],
  ["book", "house", "gift", "flag", "kite"]
];

function nearest(items, x, y) {
  let index = -1;
  let distance = 49 ** 2;
  items.forEach((value, i) => {
    const next = (x - value.x) ** 2 + (y - value.y) ** 2;
    if (next < distance) {
      distance = next;
      index = i;
    }
  });
  return index;
}

function build(rng, level, safe) {
  const [cols, rows] = [[4, 3], [4, 4], [5, 4], [5, 5], [5, 6]][level - 1];
  const height = rows * cellHeight;
  const family = rng.pick(similar);
  const icon = safe ? eye.byId.kite : level >= 4 ? eye.byId[rng.pick(family)] : rng.pick(eye.ICONS);
  const near = level >= 4 ? rng.sample(family.filter(id => id !== icon.id), 3) : [];
  const pool = eye.ICONS.filter(value => value.id !== icon.id && !near.includes(value.id));
  const ids = rng.shuffle([icon.id, ...near, ...rng.sample(pool, cols * rows - near.length - 1).map(value => value.id)]);
  // 레벨 3부터는 목표 그림을 가장자리가 아닌 안쪽(겹침이 많은 곳)에 숨겨요
  if (level >= 3) {
    const inner = ids.map((_, k) => k).filter(k => k % cols > 0 && k % cols < cols - 1 && k >= cols && k < cols * (rows - 1));
    const from = ids.indexOf(icon.id), to = rng.pick(inner);
    [ids[from], ids[to]] = [ids[to], ids[from]];
  }
  const cellWidth = (width - 14) / cols;
  const sizeRange = [[53, 67], [62, 79], [74, 94], [89, 110], [103, 128]][level - 1];
  const angles = [[0], [0, 0, 0, 30, -30], [0, 45, -45, 90, 180], [0, 45, -45, 90, 180, 270],
    [30, -30, 60, -60, 90, 120, 150, 180, 210, 240, 270, 300]][level - 1];
  const jitter = level >= 4 ? 7 : 4;
  const items = ids.map((i, index) => {
    const x = 7 + (index % cols + 0.5) * cellWidth + rng.int(-jitter, jitter);
    const y = (Math.floor(index / cols) + 0.5) * cellHeight + rng.int(-jitter, jitter);
    const max = Math.floor((Math.min(x, width - x, y, height - y) - 2) * 1.76);
    return { i, x, y, size: Math.min(rng.int(...sizeRange), max), r: rng.pick(angles) };
  });
  const found = eye.indices(items).filter(i => items[i].i === icon.id);
  if (found.length !== 1 || items.length !== cols * rows) return null;
  const target = items[found[0]];
  // Every centre owns a clear tap region even when the drawings overlap.
  if (nearest(items, target.x, target.y) !== found[0] || items.some((a, i) =>
    items.some((b, j) => i < j && Math.hypot(a.x - b.x, a.y - b.y) < 54))) return null;
  return {
    cols, rows, height, items, target: icon.id, answer: found[0],
    prompt: `숨은 ${eye.englishJosa(icon.id, "을/를")} 찾아 눌러요.`,
    hints: [`${icon.en}의 우리말은 ${PZ.josa(icon.ko, "이에요/예요")}. 테두리 안을 살펴봐요.`,
      "더 좁게 표시한 구역에서 그림의 바깥선을 따라가 봐요."],
    explain: `${icon.en}(${icon.ko}) 그림을 초록색 테두리로 표시했어요. 겹친 선 사이에서 모양을 따라가 봐요.`
  };
}

function setRegion(region, item, height, divisions) {
  const w = width / divisions;
  const h = height / divisions;
  region.setAttribute("x", Math.max(2, Math.floor(item.x / w) * w + 2));
  region.setAttribute("y", Math.max(2, Math.floor(item.y / h) * h + 2));
  region.setAttribute("width", w - 4);
  region.setAttribute("height", h - 4);
  region.classList.add("pz-eye-visible");
}

PZ.register({
  id: "hidden_object", zone: "eye", ko: "숨은 그림 찾기", en: "Hidden Picture", icon: "🪁",
  desc: "겹쳐 보이는 선 사이에서 숨은 그림을 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "hidden_object", build); },
  check(p, response) { return Number.isInteger(response) && p.items[response]?.i === p.target; },
  wrong(p) { return (p.answer + 1) % p.items.length; },
  render(el, p, ui) {
    const h = PZ.h;
    const svg = PZ.svg;
    const { en, ko } = eye.byId[p.target];
    const name = h("figcaption", { class: "pz-hidden_object-name" }, [
      h("span", { lang: "en", text: en }), h("span", { text: ` · ${ko}`, hidden: "" })
    ]);
    const korean = name.lastElementChild;
    const target = h("figure", { class: "pz-hidden_object-target" }, [
      eye.svg(100, 100, [eye.icon(p.target, { outline: true })]), name
    ]);
    const region = svg("rect", { rx: 12, class: "pz-hidden_object-region" });
    const marks = p.items.map(({ x, y, size }) =>
      svg("g", {}, [svg("circle", { cx: x, cy: y, r: Math.max(26, size * 0.42), class: "pz-eye-mark" })]));
    const board = eye.svg(width, p.height, [
      svg("rect", { x: 1, y: 1, width: width - 2, height: p.height - 2, rx: 14, class: "pz-hidden_object-frame" }),
      region, ...p.items.map(({ i, x, y, size, r }) => eye.icon(i, { x, y, size, rot: r, outline: true })), ...marks
    ], "pz-hidden_object-board");
    board.removeAttribute("aria-hidden");
    board.setAttribute("role", "img");
    board.setAttribute("aria-label", "여러 그림의 선이 겹쳐 있는 숨은 그림 판");
    const toggle = eye.selection(ui, marks, [p.answer], {
      limit: 1, scalar: true, after: () => {
        korean.hidden = false;
        region.classList.remove("pz-eye-visible");
      }
    });
    board.addEventListener("click", event => {
      if (ui.locked) return;
      const point = board.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const local = point.matrixTransform(board.getScreenCTM().inverse());
      const i = nearest(p.items, local.x, local.y);
      if (i >= 0) toggle(i);
    });
    ui.onHint(index => {
      korean.hidden = false;
      setRegion(region, p.items[p.answer], p.height, index === 0 ? 2 : 3);
    });
    el.append(target, board);
  }
});
})();

;
/* ==== types/hidden_word.js ==== */
(() => {
"use strict";

const lettersOnly = sentence => sentence.toLowerCase().replace(/[^a-z]/g, "");
const englishWord = word => /^[a-z]{2,}$/i.test(word.trim());
function locate(sentence, answer) {
  const letters = lettersOnly(sentence), word = answer.trim().toLowerCase();
  const first = letters.indexOf(word);
  return first >= 0 && letters.indexOf(word, first + 1) < 0 ? [first, first + word.length - 1] : null;
}
function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  if (![item.category, item.s, item.answer, item.explain].every(hasText) || !textList(item.wrong, 3)) return false;
  const options = [item.answer, ...item.wrong];
  const letters = lettersOnly(item.s);
  return options.every(englishWord) && distinct(options) && !!locate(item.s, item.answer) &&
    item.wrong.every(word => !letters.includes(PZ.norm(word)));
}
const list = (level, ctx) => PZ.moreBank.items("hidden", level, ctx, usable);

PZ.register({
  id: "hidden_word", zone: "word", ko: "숨은 단어", en: "Hidden Words", icon: "🫥",
  desc: "문장에 숨어 있는 영어 낱말을 찾아요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, choices = list(level, ctx);
    if (!choices.length) return bank.unavailable();
    const item = PZ.bankPick(choices, ctx);
    const word = PZ.norm(item.answer);
    const span = locate(item.s, word);
    const tap = level >= 3 && rng.chance(0.5);
    const categoryKo = bank.text(item.category_ko), sentenceKo = bank.text(item.s_ko);
    return {
      itemId: item.id, mode: tap ? "tap" : "choose", sentence: item.s, word, span,
      title: `Find the hidden ${item.category.trim()}!`,
      clue: [categoryKo, `${word.length}글자`].filter(Boolean).join(" · "),
      prompt: tap
        ? "숨은 낱말의 첫 글자와 마지막 글자를 차례로 누른 뒤 확인해요."
        : "문장 속에 이어진 글자를 보고 숨어 있는 낱말을 골라요.",
      answer: tap ? span : word,
      ...(tap ? {} : { options: rng.shuffle([word, ...item.wrong.map(PZ.norm)]) }),
      explain: sentenceKo ? `${item.explain} [${sentenceKo}]` : item.explain,
      hints: ["숨은 낱말의 글자 수와 분류를 살펴봐요.", `첫 글자는 ${PZ.josa(word[0].toUpperCase(), "이에요/예요")}.`]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h, tap = p.mode === "tap";
    const clue = h("p", { class: "pz-hidden_word-clue", lang: "ko", hidden: "", text: p.clue });
    const sentence = h("p", { class: "pz-hidden_word-sentence", lang: "en" });
    const tiles = [];
    let first = null, second = null, confirm;
    for (const token of p.sentence.match(/\S+|\s+/g)) {
      if (!/\S/.test(token)) {
        if (!tap) sentence.append(token);
        continue;
      }
      const group = h("span", { class: tap ? "pz-hidden_word-group" : "pz-hidden_word-token" });
      for (const ch of token) {
        if (!/[a-z]/i.test(ch)) {
          group.append(ch);
          continue;
        }
        const index = tiles.length;
        const tile = h(tap ? "button" : "span", {
          type: tap ? "button" : null, class: tap ? "pz-hidden_word-tile" : "pz-hidden_word-letter", text: ch,
          onclick: tap ? () => {
            if (ui.locked) return;
            if (first === null || second !== null) {
              first = index;
              second = null;
            } else if (index < first) {
              first = index;
            } else {
              second = index;
            }
            paint();
          } : null
        });
        group.append(tile);
        tiles.push(tile);
      }
      sentence.append(group);
    }
    if (tap) sentence.classList.add("pz-hidden_word-tap");
    function paint(graded = false) {
      const [from, to] = graded ? p.span : [first, second ?? first];
      tiles.forEach((tile, i) => {
        const lit = from !== null && i >= from && i <= to;
        tile.classList.toggle("pz-hidden_word-selected", lit && !graded);
        tile.classList.toggle("pz-hidden_word-found", lit && graded);
        if (tap) {
          tile.disabled = graded;
          tile.setAttribute("aria-pressed", String(lit));
        }
      });
      if (confirm) confirm.disabled = graded || second === null;
    }
    function reveal() {
      clue.hidden = false;
      paint(true);
    }
    el.append(h("p", { class: "pz-hidden_word-title", lang: "en", text: p.title }), clue, sentence);
    ui.onHint(k => { if (k === 0) clue.hidden = false; });
    if (tap) {
      confirm = ui.button("확인", () => {
        if (ui.locked || second === null) return;
        const response = [first, second];
        if (PZ.eq(response, p.span)) reveal();
        ui.submit(response);
      }, "pz-hidden_word-confirm");
      paint();
      ui.onReveal(reveal);
    } else {
      const wrap = ui.choices(p.options, {
        render: word => h("span", { class: "pz-hidden_word-option", lang: "en", text: word })
      });
      PZ.moreBank.afterChoice(wrap, ui, reveal);
    }
  },
  check(p, response) {
    return !p.unavailable && (p.mode === "tap" ? Array.isArray(response) && PZ.eq(response, p.span) : response === p.word);
  },
  wrong(p) {
    if (p.unavailable) return null;
    return p.mode === "tap" ? [p.span[0], p.span[1] - 1] : p.options.find(word => word !== p.word);
  }
});
})();

;
/* ==== types/idiom.js ==== */
(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.idiom, item.ex, item.ex_ko, item.a, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.idiom;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && usable(item));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "idiom", zone: "wit", ko: "영어 관용어", en: "Idioms", icon: "💬",
  desc: "예문을 읽고 영어 표현의 뜻을 골라요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank idiom is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    return {
      itemId: item.id, idiom: item.idiom.trim(), example: item.ex,
      prompt: "밑줄 친 영어 표현의 뜻을 골라요.",
      answer, options: rng.shuffle([answer, ...wrong]),
      explain: `${item.explain} (예문: ${item.ex_ko})`,
      hints: ["단어 하나하나의 뜻보다 문장 전체의 상황을 생각해 봐요.",
        `${PZ.josa(`‘${wrong[0]}’`, "은/는")} 답이 아니에요.`]
    };
  },
  render(el, p, ui) {
    const start = p.example.toLowerCase().indexOf(p.idiom.toLowerCase());
    const end = start + p.idiom.length;
    const example = start === -1 ? [p.example] : [
      p.example.slice(0, start),
      PZ.h("mark", { class: "pz-idiom-highlight", text: p.example.slice(start, end) }),
      p.example.slice(end)
    ];
    el.appendChild(PZ.h("div", { class: "pz-idiom-question", lang: "en" }, [
      PZ.h("p", { class: "pz-idiom-expression", text: p.idiom }),
      PZ.h("p", { class: "pz-idiom-example" }, example)
    ]));
    ui.choices(p.options, {
      cols: 1, render: text => PZ.h("span", { class: "pz-idiom-option", lang: "ko", text })
    });
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();

;
/* ==== types/logic_grid.js ==== */
(function () {
"use strict";

const PEOPLE = ["민지", "서준", "하은", "도윤", "지우", "유나", "현우", "서아", "지호", "예린", "지민", "수빈"];
const ATTRIBUTES = [
  { label: "반려동물", values: ["고양이", "강아지", "토끼", "햄스터", "거북이", "금붕어"], verbs: ["키워요", "키우지 않아요", "키우는"] },
  { label: "좋아하는 과목", values: ["수학", "미술", "과학", "음악", "영어", "체육"] },
  { label: "동아리", values: ["방송부", "미술부", "합창부", "과학부", "독서부", "신문부"], verbs: ["속해요", "속하지 않아요", "속한"] },
  { label: "좋아하는 색", values: ["빨간색", "파란색", "초록색", "보라색", "노란색", "분홍색"] },
  { label: "좋아하는 간식", values: ["쿠키", "만두", "푸딩", "떡", "팝콘", "요구르트"] }
];
const LIKES = ["좋아해요", "좋아하지 않아요", "좋아하는"];

function phrase(group, value, mode) {
  const item = group.values[value];
  const object = group.label === "동아리" ? `${item}에` : PZ.josa(item, "을/를");
  return `${object} ${(group.verbs || LIKES)[mode]}`;
}

function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((n, i) => permutations(values.filter((_, j) => j !== i)).map(rest => [n, ...rest]));
}

const SMALL = permutations([0, 1, 2]);
const LARGE = permutations([0, 1, 2, 3]);
const SINGLE = SMALL.map(owners => [owners]);
const pairs = all => all.flatMap(a => all.map(b => [a, b]));
const DOUBLE = pairs(SMALL);
const QUAD = pairs(LARGE);

const fact = (kind, attr, value, other, otherValue = 0) => ({ kind, attr, value, other, otherValue });

function matches(solution, clue) {
  const holder = solution[clue.attr][clue.value];
  if (clue.kind === "is") return holder === clue.other;
  if (clue.kind === "isnt") return holder !== clue.other;
  const same = holder === solution[clue.other][clue.otherValue];
  return clue.kind === "link" ? same : !same;
}

function pool(solution, level, count) {
  const clues = [];
  for (const [attr, owners] of solution.entries()) {
    for (const [value, person] of owners.entries()) {
      if (level !== 2) clues.push(fact("is", attr, value, person));
      if (level === 1) continue;
      for (let p = 0; p < count; p++) {
        if (p !== person) clues.push(fact("isnt", attr, value, p));
      }
      if (solution.length === 1 || attr !== 0) continue;
      for (const [otherValue, otherPerson] of solution[1].entries()) {
        if (person === otherPerson) clues.push(fact("link", 0, value, 1, otherValue));
        else if (level >= 4) clues.push(fact("no_link", 0, value, 1, otherValue));
      }
    }
  }
  return clues;
}

function narrow(all, ordered) {
  let remaining = all;
  const chosen = [];
  for (const clue of ordered) {
    const next = remaining.filter(solution => matches(solution, clue));
    if (next.length === remaining.length) continue;
    chosen.push(clue);
    remaining = next;
    if (remaining.length === 1) return chosen;
  }
  return null;
}

function minimal(all, chosen) {
  const clues = chosen.slice();
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (all.filter(solution => rest.every(clue => matches(solution, clue))).length === 1) clues.splice(i, 1);
  }
  return clues;
}

function fallback(solution, level) {
  const owners = solution[0];
  const count = owners.length;
  const clues = [];
  if (level === 2 || level === 5) {
    for (let a = 0; a < count - 1; a++) {
      for (let b = a + 1; b < count; b++) clues.push(fact("isnt", 0, b, owners[a]));
    }
  } else {
    for (let i = 0; i < count - 1; i++) clues.push(fact("is", 0, i, owners[i]));
  }
  if (solution.length === 2) {
    for (let i = 0; i < count - 1; i++) {
      const negative = level === 5 && i === count - 2;
      const owner = owners[negative ? count - 1 : i];
      clues.push(fact(negative ? "no_link" : "link", 0, i, 1, solution[1].indexOf(owner)));
    }
  }
  return clues;
}

function clueText(clue, people, groups) {
  const { kind, attr, value, other, otherValue } = clue;
  if (kind === "is" || kind === "isnt") return `${PZ.josa(people[other], "은/는")} ${phrase(groups[attr], value, kind === "is" ? 0 : 1)}.`;
  return `${phrase(groups[attr], value, 2)} 친구는 ${phrase(groups[other], otherValue, kind === "link" ? 0 : 1)}.`;
}

PZ.register({
  id: "logic_grid", zone: "logic", en: "Logic Grid", ko: "논리 추리", icon: "🧩",
  desc: "단서를 맞춰 친구마다 알맞은 항목을 찾아요", levels: 5,
  generate(rng, level) {
    const count = level <= 3 ? 3 : 4;
    const all = level <= 2 ? SINGLE : level === 3 ? DOUBLE : QUAD;
    const people = rng.sample(PEOPLE, count);
    const groups = rng.sample(ATTRIBUTES, level <= 2 ? 1 : 2).map(group => ({ ...group, values: rng.sample(group.values, count) }));
    const solution = rng.pick(all);
    const candidates = pool(solution, level, count);
    let clues;
    for (let i = 0; i < 35; i++) {
      const ordered = rng.shuffle(candidates);
      if (level >= 3) {
        const firstLink = ordered.findIndex(clue => clue.kind === "link");
        ordered.unshift(ordered.splice(firstLink, 1)[0]);
      }
      const chosen = narrow(all, ordered);
      if (!chosen) continue;
      const reduced = minimal(all, chosen);
      if (level >= 3 && !reduced.some(clue => clue.kind === "link")) continue;
      if (level === 4 && (reduced.length < 5 || reduced.length > 8)) continue;
      if (level === 5 && (reduced.length < 7 || reduced.length > 9 || !reduced.some(clue => clue.kind === "no_link"))) continue;
      clues = reduced;
      break;
    }
    if (!clues) clues = minimal(all, fallback(solution, level));

    const attr = groups.length - 1;
    const indirect = groups[attr].values.map((_, i) => i)
      .filter(value => !clues.some(clue => clue.kind === "is" && clue.attr === attr && clue.value === value));
    const value = rng.pick(indirect.length ? indirect : groups[attr].values.map((_, i) => i));
    const answer = people[solution[attr][value]];
    const assignments = groups.map((group, i) => `${group.label}(${group.values.map((item, j) => `${people[solution[i][j]]}–${item}`).join(", ")})`).join(" / ");
    return {
      people, groups: groups.map(({ label, values }) => ({ label, values })),
      clues: rng.shuffle(clues).map(clue => clueText(clue, people, groups)), answer,
      options: rng.shuffle(people),
      prompt: `친구들은 각 항목에서 서로 다른 것을 하나씩 골랐어요. ${phrase(groups[attr], value, 2)} 친구는 누구일까요?`,
      explain: `단서를 맞춰 보면 ${PZ.josa(assignments, "으로/로")} 짝이 정해져요. ${phrase(groups[attr], value, 2)} 친구는 ${PZ.josa(answer, "이에요/예요")}.`,
      hints: level <= 2
        ? [level === 1 ? "단서에 나온 짝부터 표시해 봐요." : "단서에서 각 친구가 고르지 않은 것부터 지워 봐요.",
          "한 친구의 짝이 정해지면 다른 친구는 그 항목에서 같은 것을 고를 수 없어요."]
        : ["친구와 항목을 표로 정리하고, 짝이 될 수 없는 칸부터 표시해 봐요.", "두 항목을 이어 주는 단서에서 같은 친구가 고른 것인지 확인해 봐요."]
    };
  },
  render(el, p, ui) {
    const groups = PZ.h("dl", { class: "pz-logic_grid-groups" }, [
      PZ.h("div", {}, [PZ.h("dt", { text: "친구" }), PZ.h("dd", { text: p.people.join(" · ") })]),
      ...p.groups.map(group => PZ.h("div", {}, [PZ.h("dt", { text: group.label }), PZ.h("dd", { text: group.values.join(" · ") })]))
    ]);
    const clues = PZ.h("ol", { class: "pz-logic_grid-clues", "aria-label": "단서" }, p.clues.map(clue => PZ.h("li", { text: clue })));
    el.append(groups, clues);
    ui.choices(p.options, { cols: p.people.length === 4 ? 2 : 3 });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/magic_square.js ==== */
(function () {
"use strict";

const BASE = {
  3: [[8, 1, 6], [3, 5, 7], [4, 9, 2]],
  4: [[16, 2, 3, 13], [5, 11, 10, 8], [9, 7, 6, 12], [4, 14, 15, 1]]
};
const MASKS = [[], [0, 1], [0, 1, 2, 4], [0, 1, 2, 3, 4, 6], [0, 1, 2, 5], [0, 1, 2, 3, 5, 6, 8, 12]];

function lines(size) {
  const rows = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => r * size + c));
  const columns = rows[0].map((_, c) => rows.map(row => row[c]));
  return [
    ...rows.map((cells, i) => ({ cells, name: `${i + 1}번째 행` })),
    ...columns.map((cells, i) => ({ cells, name: `${i + 1}번째 열` })),
    { cells: rows.map((row, i) => row[i]), name: "왼쪽 위에서 오른쪽 아래로 내려가는 대각선" },
    { cells: rows.map((row, i) => row[size - i - 1]), name: "오른쪽 위에서 왼쪽 아래로 내려가는 대각선" }
  ];
}

const LINES = { 3: lines(3), 4: lines(4) };

function solve(puzzle, size, total) {
  const values = puzzle.slice();
  const rounds = [];
  while (true) {
    const updates = new Map();
    for (const line of LINES[size]) {
      const blanks = line.cells.filter(i => values[i] === null);
      const known = line.cells.map(i => values[i]).filter(n => n !== null);
      const remaining = total - known.reduce((sum, n) => sum + n, 0);
      if (!blanks.length && remaining !== 0) return null;
      if (blanks.length !== 1) continue;
      const cell = blanks[0];
      if (updates.has(cell) && updates.get(cell).value !== remaining) return null;
      if (!updates.has(cell)) updates.set(cell, { cell, value: remaining, known, line: line.name });
    }
    if (!updates.size) return values.includes(null) ? null : { values, rounds };
    for (const { cell, value } of updates.values()) values[cell] = value;
    rounds.push([...updates.values()]);
  }
}

function makePuzzle(rng, level, fixed = false) {
  const size = level <= 3 ? 3 : 4;
  const rotations = rng.int(0, 3);
  const reflect = rng.chance(0.5);
  const multiplier = level === 1 ? 1 : rng.int(1, level >= 4 ? 3 : 2);
  const offset = rng.int(0, level === 1 ? 12 : 18);
  let square = BASE[size].map(row => (reflect ? row.slice().reverse() : row).map(n => n * multiplier + offset));
  for (let i = 0; i < rotations; i++) square = square[0].map((_, c) => square.map(row => row[c]).reverse());
  const total = square[0].reduce((sum, n) => sum + n, 0);
  const values = square.flat();
  const blankCount = [0, 2, rng.int(3, 4), 6, rng.int(4, 5), 8][level];
  const blanks = fixed ? MASKS[level] : rng.sample(values.map((_, i) => i), blankCount);
  const grid = values.map((n, i) => blanks.includes(i) ? null : n);
  const solution = solve(grid, size, total);
  const depth = level === 5 ? 3 : level >= 3 ? 2 : 1;
  if (!solution || solution.rounds.length < depth || !PZ.eq(values, solution.values)) return null;

  const lastRound = solution.rounds[solution.rounds.length - 1];
  const { cell, value, line, known } = rng.pick(lastRound);
  const first = solution.rounds[0][0];
  const calculation = `${total} − (${known.join(" + ")}) = ${PZ.josa(value, "이/가")} 돼요.`;
  const explain = solution.rounds.length === 1
    ? `${line}의 합도 ${PZ.josa(total, "이/가")} 되어야 해요. ${calculation}`
    : `${first.line}부터 빈칸을 하나씩 채워요. 마지막으로 ${line}에서 ${calculation}`;
  return {
    size, grid, solution: values, total, question: cell, answer: value,
    prompt: "가로줄, 세로줄, 두 대각선의 합이 모두 같아요. ?에 들어갈 수를 구해 보세요.",
    explain,
    hints: ["빈칸이 하나뿐인 줄부터 찾아봐요.", `${first.line}에서 마법의 합과 보이는 수들의 합을 비교해 봐요.`]
  };
}

PZ.register({
  id: "magic_square", zone: "number", en: "Magic Square", ko: "마방진", icon: "▣",
  desc: "가로, 세로, 대각선의 합을 맞춰요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 80; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    const blanks = [];
    const rows = Array.from({ length: p.size }, (_, row) => PZ.h("tr", {}, p.grid.slice(row * p.size, (row + 1) * p.size).map((n, col) => {
      const i = row * p.size + col;
      const isQuestion = i === p.question;
      const cell = PZ.h("td", {
        class: isQuestion ? "pz-magic_square-question" : n === null ? "pz-magic_square-blank" : "",
        text: isQuestion ? "?" : n === null ? "" : n,
        "aria-label": n === null ? (isQuestion ? "구할 칸" : "빈칸") : null
      });
      if (n === null) blanks.push([i, cell]);
      return cell;
    })));
    el.appendChild(PZ.h("table", { class: "pz-magic_square-board", "aria-label": "마방진" }, [
      PZ.h("caption", { class: "pz-magic_square-total", text: `마법의 합 ${p.total}` }), PZ.h("tbody", {}, rows)
    ]));
    ui.input({ type: "number", placeholder: "?에 들어갈 수", maxlength: 4 });
    ui.onReveal(() => {
      for (const [i, cell] of blanks) {
        cell.textContent = p.solution[i];
        cell.removeAttribute("aria-label");
      }
    });
  },
  check(p, response) { return response === p.answer; },
  wrong(p) { return p.answer + 1; }
});
})();

;
/* ==== types/matchstick.js ==== */
(() => {
"use strict";

const digitNames = "0123456789".split("");
const operators = ["+", "−"];
const digitSegments = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const bitCount = mask => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
};
const masks = Object.fromEntries(digitNames.map((digit, i) =>
  [digit, [...digitSegments[i]].reduce((mask, segment) => mask | (1 << "abcdefg".indexOf(segment)), 0)]));
Object.assign(masks, { "+": 3, "−": 1, "=": 3 });

const steps = Object.fromEntries(Object.keys(masks).map(glyph => {
  const pool = glyph === "=" ? ["="] : operators.includes(glyph) ? operators : digitNames;
  return [glyph, pool.map(to => ({
    to, removed: bitCount(masks[glyph] & ~masks[to]), added: bitCount(masks[to] & ~masks[glyph])
  }))];
}));

function layout(a, op, b, result) {
  return [...String(a), op, ...String(b), "=", ...String(result)];
}

function parts(tokens) {
  const operatorAt = tokens.findIndex(glyph => operators.includes(glyph));
  const equalsAt = tokens.indexOf("=");
  return [tokens.slice(0, operatorAt).join(""), tokens[operatorAt],
    tokens.slice(operatorAt + 1, equalsAt).join(""), tokens.slice(equalsAt + 1).join("")];
}

const calculate = (a, op, b) => op === "+" ? Number(a) + Number(b) : Number(a) - Number(b);

function error(tokens) {
  const [a, op, b, value] = parts(tokens);
  return Math.abs(calculate(a, op, b) - Number(value));
}

const arithmetic = tokens => error(tokens) === 0;
const hasAtMostOneZero = tokens => tokens.filter(glyph => glyph === "0").length <= 1;

function display(tokens) {
  const [a, op, b, value] = parts(tokens);
  return a + " " + op + " " + b + " = " + value;
}

function leadingIndices(tokens) {
  return [0, tokens.findIndex(glyph => operators.includes(glyph)) + 1, tokens.indexOf("=") + 1]
    .filter(index => digitNames.includes(tokens[index + 1]));
}

function enumerate(tokens, moves, include, cap = Infinity) {
  const leading = leadingIndices(tokens);
  const alternatives = tokens.map((glyph, i) => steps[glyph].filter(change => change.to !== "0" || !leading.includes(i)));
  const found = [];
  const candidate = tokens.slice();
  function search(index, removed, added) {
    if (index === tokens.length) {
      if (!removed && !added && include(candidate)) found.push(candidate.slice());
      return;
    }
    for (const change of alternatives[index]) {
      if (change.removed > removed || change.added > added) continue;
      candidate[index] = change.to;
      search(index + 1, removed - change.removed, added - change.added);
      if (found.length === cap) return;
    }
  }
  search(0, moves, moves);
  return found;
}

function changes(from, to) {
  const removed = [];
  const added = [];
  for (const [i, glyph] of from.entries()) {
    for (let segment = 0; segment < 7; segment++) {
      const bit = 1 << segment;
      if (masks[glyph] & bit && !(masks[to[i]] & bit)) removed.push([i, segment]);
      if (masks[to[i]] & bit && !(masks[glyph] & bit)) added.push([i, segment]);
    }
  }
  return { removed, added };
}

function singleDigitPuzzles() {
  const candidates = new Map();
  for (let a = 0; a < 10; a++) {
    for (let b = 0; b < 10; b++) {
      for (const op of operators) {
        const value = op === "+" ? a + b : a - b;
        if (value < 0 || value > 9) continue;
        const answer = layout(a, op, b, value);
        for (const tokens of enumerate(answer, 1, option => !arithmetic(option))) {
          const key = tokens.join("");
          if (candidates.has(key)) candidates.set(key, null);
          else candidates.set(key, { tokens, answer });
        }
      }
    }
  }
  return [...candidates.values()].filter(Boolean).map(puzzle => {
    const { removed, added } = changes(puzzle.tokens, puzzle.answer);
    const from = removed[0][0];
    const to = added[0][0];
    const sign = puzzle.tokens.findIndex(glyph => operators.includes(glyph));
    return { ...puzzle, kind: from === to ? "within" : from === sign || to === sign ? "sign" : "between" };
  });
}

const singles = singleDigitPuzzles();
const singlePools = [
  singles.filter(puzzle => puzzle.kind === "within" ||
    (puzzle.kind === "between" && puzzle.tokens[0] !== "0" && puzzle.tokens[2] !== "0")),
  singles.filter(puzzle => puzzle.kind === "between"),
  singles.filter(puzzle => puzzle.kind !== "within")
];
const signPuzzles = singles.filter(puzzle => puzzle.kind === "sign");
const longFallbacks = [
  { tokens: layout(81, "−", 54, 93), answer: layout(87, "−", 54, 33) },
  { tokens: layout(37, "−", 41, 92), answer: layout(51, "+", 41, 92) }
];

function randomTrue(rng) {
  const a = rng.int(10, 99);
  const b = rng.int(1, 89);
  const op = rng.pick(operators);
  const result = op === "+" ? a + b : a - b;
  return result >= 0 && result <= 99 ? layout(a, op, b, result) : null;
}

function longPuzzle(rng, moves) {
  for (let attempt = 0; attempt < 45; attempt++) {
    const answer = randomTrue(rng);
    if (!answer) continue;
    const scrambled = enumerate(answer, moves, candidate => !arithmetic(candidate));
    for (const tokens of rng.sample(scrambled, Math.min(16, scrambled.length))) {
      if (moves === 2 && enumerate(tokens, 1, arithmetic, 1).length) continue;
      const fixes = enumerate(tokens, moves, arithmetic, 2);
      if (fixes.length === 1 && PZ.eq(fixes[0], answer)) return { tokens, answer };
    }
  }
  return null;
}

function check(p, response) {
  if (typeof response !== "string") return false;
  const tokens = response.replace(/\s+/g, "").replace(/-/g, "−").split("");
  if (tokens.length !== p.tokens.length ||
      tokens.some((glyph, i) => !steps[p.tokens[i]].some(change => change.to === glyph)) ||
      leadingIndices(p.tokens).some(i => tokens[i] === "0") || !arithmetic(tokens)) return false;
  const { removed, added } = changes(p.tokens, tokens);
  return removed.length === p.moves && added.length === p.moves;
}

function distractors(rng, p, solution) {
  const [a, op, b, value] = parts(solution);
  const trueOptions = new Set();
  for (let da = -3; da <= 3; da++) {
    for (let db = -3; db <= 3; db++) {
      if (Number(a) + da < 0 || Number(b) + db < 0) continue;
      const left = String(Number(a) + da);
      const right = String(Number(b) + db);
      const result = String(calculate(left, op, right));
      if (left.length !== a.length || right.length !== b.length ||
          result.length !== value.length || result.startsWith("-")) continue;
      const tokens = layout(left, op, right, result);
      if (!hasAtMostOneZero(tokens)) continue;
      const option = display(tokens);
      if (!check(p, option)) trueOptions.add(option);
    }
  }
  const nearMisses = enumerate(p.tokens, p.moves, option => hasAtMostOneZero(option) && !arithmetic(option));
  const falseOptions = rng.shuffle(nearMisses).map(tokens => ({ text: display(tokens), difference: error(tokens) }))
    .sort((a, b) => a.difference - b.difference).map(option => option.text);
  const out = falseOptions.splice(0, trueOptions.size >= 2 ? 1 : 3 - trueOptions.size);
  out.push(...rng.sample([...trueOptions], 3 - out.length));
  return out;
}

const segmentNames = ["맨 위 가로", "오른쪽 위 세로", "오른쪽 아래 세로", "맨 아래 가로",
  "왼쪽 아래 세로", "왼쪽 위 세로", "가운데 가로"];

function describe(tokens, [index, segment]) {
  const op = tokens.findIndex(glyph => operators.includes(glyph));
  const equals = tokens.indexOf("=");
  if (index === op) return "계산 기호의 " + (segment ? "세로" : "가로") + " 자리";
  const [name, start, end] = index < op ? ["첫 번째 수", 0, op]
    : index < equals ? ["두 번째 수", op + 1, equals]
      : ["등호 오른쪽 수", equals + 1, tokens.length];
  const place = end - start === 1 ? "" : index === start ? " 십의 자리" : " 일의 자리";
  return name + place + "의 " + segmentNames[segment] + " 자리";
}

function build(rng, level, candidate) {
  const { tokens, answer: solution } = candidate;
  const moves = level === 5 ? 2 : 1;
  const answer = display(solution);
  const base = { tokens, moves, answer };
  const options = rng.shuffle([answer, ...distractors(rng, base, solution)]);
  if (options.length !== 4 || !check(base, answer) ||
      options.filter(option => check(base, option)).length !== 1) return null;
  const { removed, added } = changes(tokens, solution);
  const sentences = removed.map((from, i) =>
    `${describe(tokens, from)}에서 성냥개비를 빼서 ${PZ.josa(describe(tokens, added[i]), "으로/로")} 옮겨요.`);
  return {
    ...base, options,
    prompt: `등호를 그대로 두고 성냥개비 ${moves}개를 옮겼을 때 나오는 올바른 식을 고르세요.`,
    hints: ["성냥개비를 뺐을 때와 더했을 때 숫자나 기호가 어떻게 바뀌는지 살펴봐요.",
      level === 1 ? (removed[0][0] === added[0][0] ? "한 숫자 안에서 성냥개비의 위치를 바꿔 봐요."
        : "한 숫자에서 뺀 성냥개비를 다른 숫자에 놓아 봐요.")
        : level === 3 ? "세로 성냥개비에 따라 +와 −가 서로 바뀔 수도 있어요."
          : "보기의 식과 주어진 식을 비교해 성냥개비가 빠진 자리와 늘어난 자리를 세어 봐요."],
    explain: [...sentences, `그러면 ${PZ.josa(answer, "이/가")} 돼요.`].join(" ")
  };
}

const lines = {
  a: [7, 7, 31, 7], b: [33, 9, 33, 33], c: [33, 38, 33, 62], d: [7, 64, 31, 64],
  e: [5, 38, 5, 62], f: [5, 9, 5, 33], g: [7, 35.5, 31, 35.5]
};
const signLines = { "+": [[7, 35.5, 31, 35.5], [19, 22, 19, 49]],
  "−": [[7, 35.5, 31, 35.5]], "=": [[7, 29, 31, 29], [7, 42, 31, 42]] };

function sticks(tokens) {
  const svg = PZ.svg;
  let x = 4;
  const glyphs = tokens.map(glyph => {
    const sign = operators.includes(glyph) || glyph === "=";
    if (sign) x += 5;
    const segments = sign ? signLines[glyph] : [...digitSegments[Number(glyph)]].map(segment => lines[segment]);
    const group = svg("g", { transform: "translate(" + x + " 0)" }, segments.flatMap(([x1, y1, x2, y2]) => [
      svg("line", { x1, y1, x2, y2, class: "pz-matchstick-wood" }),
      svg("circle", { cx: x1, cy: y1, r: 2.8, class: "pz-matchstick-tip" })
    ]));
    x += sign ? 49 : 43;
    return group;
  });
  return svg("svg", { viewBox: "0 0 " + (x + 2) + " 72", class: "pz-svg pz-matchstick-board",
    role: "img", "aria-label": display(tokens) }, glyphs);
}

PZ.register({
  id: "matchstick", zone: "figure", en: "Matchstick Equations", ko: "성냥개비",
  icon: "🟠", desc: "성냥개비를 옮겨 식을 바르게 만들어요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = level <= 3
        ? rng.pick(level === 3 && rng.chance(0.55) ? signPuzzles : singlePools[level - 1])
        : longPuzzle(rng, level === 5 ? 2 : 1);
      if (!candidate) continue;
      const puzzle = build(rng, level, candidate);
      if (puzzle) return puzzle;
    }
    const fallback = PZ.rng("matchstick-fallback-" + level);
    return build(fallback, level,
      level <= 3 ? fallback.pick(singlePools[level - 1]) : longFallbacks[level - 4]);
  },
  check,
  render(el, p, ui) {
    const svg = PZ.svg;
    el.append(sticks(p.tokens));
    const choices = ui.choices(p.options, { cols: 2, render: equation =>
      svg("svg", { viewBox: "0 0 150 42", class: "pz-matchstick-choice", role: "img", "aria-label": equation }, [
        svg("text", { x: 75, y: 22, "text-anchor": "middle", "dominant-baseline": "middle",
          "font-size": 17, "font-family": "inherit", fill: "var(--pz-ink)" }, [equation])
      ])
    });
    choices.classList.add("pz-matchstick-options");
  }
});
})();

;
/* ==== types/maze_path.js ==== */
(() => {
"use strict";

const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const cellSize = 40;
const inset = 2;
const snap = index => Math.floor(index + 0.5);
const sameCell = (a, b) => a[0] === b[0] && a[1] === b[1];
const inBounds = (size, r, c) => r >= 0 && r < size && c >= 0 && c < size;
const offset = (size, [r, c]) => r * size + c;

function neighbours(size, [r, c]) {
  return directions.map(([dr, dc], dir) => ({ cell: [r + dr, c + dc], dir }))
    .filter(({ cell }) => inBounds(size, ...cell));
}

function carve(rng, size, start) {
  const passages = Array(size * size).fill(0);
  const stack = [start];
  const seen = new Set([offset(size, start)]);
  while (stack.length) {
    const current = stack.at(-1);
    const available = neighbours(size, current).filter(({ cell }) => !seen.has(offset(size, cell)));
    if (!available.length) {
      stack.pop();
      continue;
    }
    const { cell, dir } = rng.pick(available);
    const next = offset(size, cell);
    passages[offset(size, current)] |= 1 << dir;
    passages[next] |= 1 << ((dir + 2) % 4);
    seen.add(next);
    stack.push(cell);
  }
  return passages;
}

function solve(size, passages, start, exit) {
  const queue = [start];
  const parents = new Map([[offset(size, start), null]]);
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (sameCell(cell, exit)) {
      const path = [];
      let current = cell;
      while (current) {
        path.push(current);
        current = parents.get(offset(size, current));
      }
      return path.reverse();
    }
    for (const next of neighbours(size, cell)) {
      const key = offset(size, next.cell);
      if (!(passages[offset(size, cell)] & (1 << next.dir)) || parents.has(key)) continue;
      parents.set(key, cell);
      queue.push(next.cell);
    }
  }
  return [];
}

function canStep(p, from, to) {
  const dir = directions.findIndex(([dr, dc]) => from[0] + dr === to[0] && from[1] + dc === to[1]);
  return dir >= 0 && Boolean(p.passages[offset(p.size, from)] & (1 << dir));
}

function check(p, response) {
  if (!Array.isArray(response) || response.length === 0 ||
      response.some(cell => !Array.isArray(cell) || cell.length !== 2 ||
        !cell.every(Number.isInteger) || !inBounds(p.size, ...cell))) return false;
  if (!sameCell(response[0], p.start) || !sameCell(response.at(-1), p.exit)) return false;

  // Erase loops only after validating every step, including the backtracking steps.
  const path = [response[0]];
  const visited = new Map([[offset(p.size, response[0]), 0]]);
  for (let i = 1; i < response.length; i++) {
    const cell = response[i];
    if (!canStep(p, response[i - 1], cell)) return false;
    const key = offset(p.size, cell);
    if (visited.has(key)) {
      const previous = visited.get(key);
      while (path.length - 1 > previous) visited.delete(offset(p.size, path.pop()));
    } else {
      visited.set(key, path.length);
      path.push(cell);
    }
  }
  let star = 0;
  for (const cell of path) {
    if (star < p.stars.length && sameCell(cell, p.stars[star])) star++;
  }
  return star === p.stars.length;
}

function drawMaze(p) {
  const svg = PZ.svg;
  const span = p.size * cellSize + 2 * inset;
  const board = svg("svg", {
    viewBox: `${-inset} ${-inset} ${span} ${span}`, class: "pz-svg pz-maze_path-board",
    role: "img", "aria-label": `${p.size} × ${p.size} 미로`
  });
  const walls = [];
  for (let r = 0; r < p.size; r++) {
    for (let c = 0; c < p.size; c++) {
      const x = c * cellSize;
      const y = r * cellSize;
      const bits = p.passages[offset(p.size, [r, c])];
      if (!(bits & 1)) walls.push("M" + x + " " + y + "h" + cellSize);
      if (!(bits & 8)) walls.push("M" + x + " " + y + "v" + cellSize);
      if (c === p.size - 1) walls.push("M" + (x + cellSize) + " " + y + "v" + cellSize);
      if (r === p.size - 1) walls.push("M" + x + " " + (y + cellSize) + "h" + cellSize);
    }
  }
  const centre = ([r, c]) => [(c + 0.5) * cellSize, (r + 0.5) * cellSize];
  const path = svg("polyline", { class: "pz-maze_path-trail" });
  const solution = svg("polyline", { class: "pz-maze_path-solution" });
  const marker = (cell, label, cls) => {
    const [x, y] = centre(cell);
    return svg("g", { class: cls }, [
      svg("rect", { x: x - 18, y: y - 13, width: 36, height: 26, rx: 6 }),
      svg("text", { x, y: y + 1, "text-anchor": "middle", "dominant-baseline": "middle",
        "font-size": 15, "font-family": "inherit" }, [label])
    ]);
  };
  board.append(path, solution, svg("path", { d: walls.join(" "), class: "pz-maze_path-walls" }),
    marker(p.start, "출발", "pz-maze_path-start"), marker(p.exit, "도착", "pz-maze_path-exit"),
    ...p.stars.map((cell, i) => marker(cell, "★" + (i + 1), "pz-maze_path-star")));
  const paint = (line, route) => line.setAttribute("points", route.map(cell => centre(cell).join(",")).join(" "));
  return { board, path, solution, paint, span };
}

PZ.register({
  id: "maze_path", zone: "figure", en: "Maze Path", ko: "미로",
  icon: "🧭", desc: "벽을 피해 출발점에서 도착점까지 길을 그려요", levels: 5,
  generate(rng, level) {
    const size = 2 * level + 3;
    const start = rng.pick([[0, 0], [0, size - 1], [size - 1, 0], [size - 1, size - 1]]);
    const exit = start.map(value => size - 1 - value);
    let answer = [];
    let passages;
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = carve(rng, size, start);
      const route = solve(size, candidate, start, exit);
      if (route.length > answer.length) {
        answer = route;
        passages = candidate;
      }
      if (answer.length >= size * (level >= 4 ? 4 : 3)) break;
    }
    const count = level === 5 ? rng.int(1, 2) : 0;
    const intervals = Array.from({ length: count }, (_, i) => {
      const portion = answer.length / (count + 1);
      return rng.int(Math.floor(portion * (i + 0.7)), Math.floor(portion * (i + 1.3)));
    });
    const stars = intervals.map(i => answer[i]);
    return {
      prompt: stars.length
        ? "출발에서 도착까지 길을 그려요. 별은 번호순으로 지나가세요."
        : "출발에서 도착까지 길을 따라 선을 그려요.",
      size, passages, start, exit, stars, answer,
      hints: ["막다른길에 닿으면 한 칸씩 되돌아가 갈림길을 찾아봐요.",
        stars.length ? "다음 번호의 별까지 이어지는 길을 먼저 찾아봐요."
          : "도착점에서 거꾸로 길을 따라가 보면 마지막 갈림길을 찾을 수 있어요."],
      explain: stars.length ? "별을 번호순으로 지나 도착점까지 이어지는 길은 하나뿐이에요."
        : "막다른길을 하나씩 지우면 도착점까지 이어지는 길이 하나 남아요."
    };
  },
  check,
  wrong(p) {
    return [p.start, p.exit];
  },
  render(el, p, ui) {
    const { board, path, solution, paint, span } = drawMaze(p);
    const route = [p.start];
    el.append(board);
    const confirm = ui.button("확인", () => {
      if (ui.locked) return;
      confirm.disabled = true;
      ui.submit(route.slice());
    }, "pz-maze_path-confirm");
    ui.onReveal(answer => {
      path.classList.add("pz-maze_path-trail-muted");
      paint(solution, answer);
    });

    function visit(r, c) {
      if (!inBounds(p.size, r, c)) return false;
      const cell = [r, c];
      if (!canStep(p, route.at(-1), cell)) return false;
      if (route.length > 1 && sameCell(route.at(-2), cell)) route.pop();
      else route.push(cell);
      return true;
    }

    function position(event) {
      const rect = board.getBoundingClientRect();
      const centreIndex = fraction => Math.max(-1, Math.min(p.size, (fraction * span - inset) / cellSize - 0.5));
      return [centreIndex((event.clientY - rect.top) / rect.height), centreIndex((event.clientX - rect.left) / rect.width)];
    }

    let pointer = null;
    let previous;
    board.addEventListener("pointerdown", event => {
      if (ui.locked || pointer !== null || event.button !== 0) return;
      pointer = event.pointerId;
      board.setPointerCapture(pointer);
      previous = position(event);
      if (visit(...previous.map(snap))) paint(path, route);
    });
    function trace(event) {
      if (ui.locked || pointer !== event.pointerId) return;
      const next = position(event);
      const [dy, dx] = next.map((value, i) => value - previous[i]);
      const steps = Math.ceil(Math.max(Math.abs(dy), Math.abs(dx)) * 4);
      let changed = false;
      // Check the cells crossed between events so a quick drag can still follow a corridor.
      for (let i = 1; i <= steps; i++) {
        const r = snap(previous[0] + dy * i / steps);
        const c = snap(previous[1] + dx * i / steps);
        if (visit(r, c)) changed = true;
      }
      previous = next;
      if (changed) paint(path, route);
    }
    board.addEventListener("pointermove", trace);
    board.addEventListener("pointerup", trace);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      board.addEventListener(type, event => {
        if (event.pointerId === pointer) pointer = null;
      });
    }
  }
});
})();

;
/* ==== types/memory.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const questions = {
  absent: "보이지 않았던 그림은 무엇일까요?",
  position: "★ 자리에 있던 그림은 무엇일까요?",
  color: "★ 자리 그림은 무슨 색이었나요?",
  english: "그림에 있었던 것을 영어로 골라요."
};

function matches(p, option) {
  if (p.kind === "position") return p.cards[p.at].i === option;
  if (p.kind === "color") return p.cards[p.at].c === option;
  const present = p.cards.some(card => card.i === option);
  return p.kind === "absent" ? !present : present;
}

function build(rng, level, safe) {
  const cols = level === 1 ? 2 : 3;
  const n = [4, 6, 6, 9, 9][level - 1];
  const modes = [
    ["absent", "position"], ["absent", "position"],
    ["absent", "position", "color", "color"],
    ["absent", "position", "color", "english"],
    ["absent", "position", "position", "color", "color", "english"]
  ][level - 1];
  const kind = safe ? modes.at(-1) : rng.pick(modes);
  const displayColor = rng.int(1, 8);
  const cards = rng.sample(eye.ICONS, n).map(icon => eye.item(icon.id, level === 1 ? displayColor : rng.int(1, 8)));
  const shown = cards.map(card => card.i);
  const unseen = eye.ICONS.filter(icon => !shown.includes(icon.id)).map(icon => icon.id);
  const at = kind === "absent" ? -1 : rng.int(0, n - 1);
  const otherCards = eye.indices(cards).filter(i => i !== at);
  const answer = kind === "color" ? cards[at].c : kind === "absent" ? rng.pick(unseen) : cards[at].i;
  let decoys;
  if (kind === "absent") decoys = rng.sample(shown, 3);
  else if (kind === "position") decoys = rng.sample(otherCards, 3).map(i => cards[i].i);
  else if (kind === "english") decoys = rng.sample(unseen, 3);
  else decoys = rng.sample(eye.COLORS.map(color => color.id).filter(color => color !== answer), 3);
  const options = rng.shuffle([answer, ...decoys]);
  const p = { cols, cards, kind, at, displayColor, options, answer, peek: rng.pick(otherCards) };
  if (new Set(options).size !== 4 || options.filter(option => matches(p, option)).length !== 1 || !matches(p, answer)) return null;

  const { en, ko, category } = eye.byId[kind === "color" ? cards[at].i : answer];
  const name = `${en}(${ko})`;
  const rowCounts = Array.from({ length: n / cols }, (_, row) =>
    `${row + 1}줄: ${cards.slice(row * cols, (row + 1) * cols).length}개`).join(" · ");
  p.prompt = "그림을 기억해요. 다 외우면 아래 버튼을 눌러요.";
  p.hints = [
    kind === "color" || kind === "position" ? "다른 카드 한 장을 2초 동안 다시 보여 드려요." : rowCounts,
    kind === "color" ? `별 자리에 있던 그림은 ‘${category}’에 속해요. 그 그림의 색을 떠올려 봐요.`
      : kind === "absent" ? `보이지 않았던 그림은 ‘${category}’에 속해요.`
        : `찾는 그림은 ‘${category}’에 속해요.`
  ];
  p.explain = kind === "absent" ? `${name} 그림은 카드에 없었어요. 나머지 세 그림은 카드에서 볼 수 있었어요.`
    : kind === "position" ? `★ 자리에는 ${name} 그림이 있었어요.`
      : kind === "english" ? `카드에 있었던 ${ko} 그림을 영어로 ${eye.englishJosa(answer, "이라고/라고")} 해요.`
        : `★ 자리의 ${name} 그림은 ${eye.COLORS[answer - 1].ko}색이었어요.`;
  return p;
}

PZ.register({
  id: "memory", zone: "eye", ko: "기억력", en: "Memory", icon: "🧠",
  desc: "그림을 외운 다음 모양, 색, 자리를 떠올려요",
  generate(rng, level) { return eye.retry(rng, level, "memory", build); },
  check(p, response) { return p.options.includes(response) && matches(p, response); },
  render(el, p, ui) {
    const h = PZ.h;
    const targeted = p.kind === "position" || p.kind === "color";
    const studyHelp = el.previousElementSibling?.querySelector(".pz-prompt");
    const hint = ui.actions.querySelector(".pz-hint-btn");
    hint.hidden = true;
    const faces = p.cards.map((value, i) => {
      const star = targeted && i === p.at;
      return h("div", { class: "pz-memory-card", role: "img", "aria-label": eye.itemLabel(value) }, [
        eye.card(value, "pz-memory-face"),
        h("span", { class: "pz-memory-back", "aria-hidden": "true", text: star ? "★" : "" })
      ]);
    });
    const grid = eye.grid(p.cols, faces);
    grid.classList.add("pz-memory-grid");
    const duration = `${3 + p.cards.length}s`;
    const progress = h("div", { class: "pz-memory-progress", "aria-hidden": "true", style: `--pz-memory-duration: ${duration}` },
      [h("span")]);
    const question = h("p", { class: "pz-memory-question", text: questions[p.kind], tabindex: -1 });
    let phase = "study";
    let peekTimer;

    function show(index, faceUp) {
      const face = faces[index];
      face.classList.toggle("pz-memory-covered", !faceUp);
      face.setAttribute("aria-label", faceUp ? eye.itemLabel(p.cards[index])
        : targeted && index === p.at ? "별표가 있는 뒤집힌 카드" : "뒤집힌 카드");
    }

    function reveal() {
      phase = "answer";
      clearTimeout(peekTimer);
      faces.forEach((_, index) => show(index, true));
      if (p.at >= 0) faces[p.at].classList.add("pz-eye-correct");
    }

    function drawOption(option) {
      if (p.kind === "english") return h("span", { class: "pz-memory-word", text: option, lang: "en" });
      const value = p.kind === "color" ? { ...p.cards[p.at], c: option }
        : p.kind === "position" ? p.cards.find(card => card.i === option)
          : eye.item(option, p.displayColor);
      const drawing = eye.card(value, "pz-memory-option");
      return drawing;
    }

    const ready = ui.button("다 외웠어요 👀", () => {
      if (phase !== "study" || ui.locked) return;
      phase = "question";
      if (studyHelp) studyHelp.hidden = true;
      ready.hidden = true;
      progress.hidden = true;
      hint.hidden = false;
      faces.forEach((_, index) => show(index, false));
      ui.area.append(question);
      const choices = ui.choices(p.options, { cols: 2, render: drawOption });
      choices.classList.add("pz-memory-options");
      Array.from(choices.children).forEach((button, i) => {
        const option = p.options[i];
        if (p.kind === "english") return;
        const label = p.kind === "color" ? eye.COLORS[option - 1].ko : eye.byId[option].en;
        button.setAttribute("aria-label", `${"ABCD"[i]}. ${label}`);
      });
      choices.addEventListener("click", event => {
        const button = event.target.closest("[data-pz-opt]");
        if (phase === "question" && button && matches(p, JSON.parse(button.dataset.pzOpt))) reveal();
      }, true);
      question.focus({ preventScroll: true });
    }, "pz-memory-ready");
    ready.style.setProperty("--pz-memory-duration", duration);
    ui.onHint(index => {
      if (phase !== "question" || index !== 0 || !targeted) return;
      show(p.peek, true);
      peekTimer = setTimeout(() => {
        if (phase === "question") show(p.peek, false);
      }, 2000);
    });
    ui.onReveal(reveal);
    el.append(grid, progress);
  }
});
})();

;
/* ==== types/mirror_rotate.js ==== */
(() => {
"use strict";

const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const operations = {
  lr: "좌우로 뒤집기", ud: "위아래로 뒤집기",
  cw: "시계 방향으로 90° 돌리기", ccw: "반시계 방향으로 90° 돌리기", half: "180° 돌리기"
};
const commands = {
  lr: "좌우로 뒤집어요.", ud: "위아래로 뒤집어요.",
  cw: "시계 방향으로 90° 돌려요.", ccw: "반시계 방향으로 90° 돌려요.", half: "180° 돌려요."
};
const order = ([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2;
const turns = [[], ["cw"], ["half"], ["ccw"]];
const transforms = [...turns, ...turns.map(steps => [...steps, "lr"])];

function apply(point, size, steps) {
  const end = size - 1;
  return steps.reduce(([r, c], step) => ({
    lr: [r, end - c], ud: [end - r, c], cw: [c, end - r], ccw: [end - c, r], half: [end - r, end - c]
  })[step], point);
}

function transform(figure, size, steps) {
  return {
    cells: figure.cells.map(cell => apply(cell, size, steps)).sort(order),
    mark: figure.mark ? apply(figure.mark, size, steps) : null
  };
}

function signature(cells) {
  const r0 = Math.min(...cells.map(cell => cell[0]));
  const c0 = Math.min(...cells.map(cell => cell[1]));
  return JSON.stringify(cells.map(([r, c]) => [r - r0, c - c0]));
}

function grow(rng, size, length) {
  const cells = [[rng.int(0, size - 1), rng.int(0, size - 1)]];
  const visited = new Set(cells.map(String));
  while (cells.length < length) {
    const candidates = cells.flatMap(([r, c]) => directions.map(([dr, dc]) => [r + dr, c + dc]))
      .filter(([r, c]) => r >= 0 && c >= 0 && r < size && c < size && !visited.has(String([r, c])));
    const cell = rng.pick(candidates);
    cells.push(cell);
    visited.add(String(cell));
  }
  return cells.sort(order);
}

function corners(cells) {
  const rows = cells.map(cell => cell[0]);
  const cols = cells.map(cell => cell[1]);
  const edges = values => [Math.min(...values), Math.max(...values)];
  const horizontal = edges(rows);
  const vertical = edges(cols);
  return cells.filter(([r, c]) => horizontal.includes(r) && vertical.includes(c));
}

function plan(rng, level) {
  if (level === 1) return ["lr"];
  if (level === 2) return [rng.pick(["cw", "ccw"])];
  if (level === 3) return [rng.pick(["ud", "half"])];
  const turn = rng.pick(["cw", "ccw"]);
  const flip = rng.pick(["lr", "ud"]);
  return level === 4 ? [turn, flip] : [flip, turn];
}

function build(rng, level, safe = false) {
  const size = level <= 2 ? 4 : 5;
  const cells = safe ? [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]] : grow(rng, size, rng.int(level <= 2 ? 5 : 6, level === 1 ? 6 : level === 2 ? 7 : 8));
  const cornerCells = corners(cells);
  if (level === 5 && !cornerCells.length) return null;
  const figure = { cells, mark: level < 3 ? null : rng.pick(level === 5 ? cornerCells : cells) };
  const images = transforms.map(steps => transform(figure, size, steps));
  if (new Set(images.map(image => signature(image.cells))).size !== 8) return null;
  const steps = plan(rng, level);
  const answer = transform(figure, size, steps);
  const preferred = steps.length > 1
    ? [steps.slice().reverse(), [steps[0]], [steps[1]], []]
    : [[], level === 1 ? ["ud"] : ["half"]];
  const distinct = new Map();
  for (const option of [...preferred.map(steps => transform(figure, size, steps)), ...rng.shuffle(images)]) {
    if (!PZ.eq(option, answer)) distinct.set(JSON.stringify(option), option);
  }
  const count = level <= 2 ? 4 : 5;
  const options = rng.shuffle([answer, ...[...distinct.values()].slice(0, count - 1)]);
  if (options.filter(option => PZ.eq(option, transform(figure, size, steps))).length !== 1) return null;

  const task = steps.map(step => operations[step]);
  const prompt = steps.length === 1
    ? (steps[0] === "lr" ? "도형을 좌우로 뒤집은 모습을 고르세요."
      : task[0].replace(/뒤집기$/, "뒤집은").replace(/돌리기$/, "돌린") + " 모습을 고르세요.")
    : "① " + task[0] + " → ② " + task[1] + " 순서로 바꾼 모습을 고르세요.";
  return {
    prompt, size, figure, colour: rng.int(level <= 2 ? 0 : 2, 3), steps, options, answer,
    hints: [level >= 3 ? "색칠된 점이 어느 칸으로 옮겨 가는지 먼저 생각해 봐요."
      : "가장 눈에 띄는 칸 하나가 어디로 옮겨 가는지 생각해 봐요.",
    steps.length === 1 ? "격자의 가운데를 기준으로 칸의 위치를 바꿔 봐요."
      : "첫 번째 동작이 끝난 모습을 그려 본 다음, 그 그림에 두 번째 동작을 해 봐요."],
    explain: steps.length === 1 ? "격자의 가운데를 기준으로 " + commands[steps[0]] +
      (figure.mark ? " 색칠된 점도 도형과 함께 움직여요." : "")
      : "먼저 " + commands[steps[0]] + " 그다음 " + commands[steps[1]] + " 점도 도형과 함께 움직여요."
  };
}

function draw(figure, size, colour, cls) {
  const svg = PZ.svg;
  const step = 100 / size;
  const filled = new Set(figure.cells.map(String));
  const marked = String(figure.mark);
  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const x = c * step;
      const y = r * step;
      const key = String([r, c]);
      cells.push(svg("rect", { x: x + 0.7, y: y + 0.7, width: step - 1.4, height: step - 1.4,
        fill: filled.has(key) ? (figure.mark ? "var(--pz-accent)" : "var(--pz-c" + (colour + 1) + ")") : "var(--pz-soft)",
        class: filled.has(key) ? "pz-mirror_rotate-filled" : "pz-mirror_rotate-empty" }));
      if (key === marked) cells.push(svg("circle", { cx: x + step / 2, cy: y + step / 2,
        r: step / 6, fill: "var(--pz-c" + (colour + 1) + ")", class: "pz-mirror_rotate-mark" }));
    }
  }
  return svg("svg", { viewBox: "-1 -1 102 102", class: cls, role: "img",
    "aria-label": "채워진 칸으로 된 도형" }, cells);
}

PZ.register({
  id: "mirror_rotate", zone: "figure", en: "Mirror and Rotate", ko: "거울·회전",
  icon: "🔄", desc: "도형을 뒤집거나 돌렸을 때의 모양을 찾아요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(rng, level, true);
  },
  check(p, response) {
    return PZ.eq(transform(p.figure, p.size, p.steps), response);
  },
  render(el, p, ui) {
    el.append(draw(p.figure, p.size, p.colour, "pz-svg pz-mirror_rotate-board"));
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: option => draw(option, p.size, p.colour, "pz-mirror_rotate-choice") });
    choices.classList.add("pz-mirror_rotate-options");
  }
});
})();

;
/* ==== types/missing_letters.js ==== */
(() => {
"use strict";

const levels = [
  { bands: ["A1"], lengths: [3, 6], blanks: [1, 1] },
  { bands: ["A1", "A2"], lengths: [4, 6], blanks: [2, 2] },
  { bands: ["A2"], lengths: [5, 7], blanks: [2, 3] },
  { bands: ["B1", "A2"], lengths: [6, 9], blanks: [3, 4] },
  { bands: ["B1", "B2"], lengths: [7, 10], blanks: null }
];
const fallback = [
  ["apple", "A1", "사과", "A crunchy round fruit that can be red or green"],
  ["milk", "A1", "우유", "A white drink that comes from cows"],
  ["duck", "A1", "오리", "A bird that swims and goes quack"],
  ["flower", "A1", "꽃", "The colorful part of a plant that makes seeds"],
  ["cloud", "A2", "구름", "A white or gray shape high in the sky"],
  ["pocket", "A2", "주머니", "A small bag sewn into clothes"],
  ["puzzle", "A2", "퍼즐", "A game that you solve by thinking carefully"],
  ["harvest", "B1", "수확", "The time when farmers gather their crops"],
  ["balance", "B1", "균형", "The ability to stay steady without falling"],
  ["boundary", "B2", "경계", "A line showing where one area ends and another begins"],
  ["curiosity", "B2", "호기심", "A strong wish to learn about something"]
].map(([w, lv, ko, clue]) => ({ w, lv, ko, clue }));

// Include familiar words and inflections that may not have dictionary clues.
const commonWords = `
  ace act add age ago aid aim air all and ant any ape are arm art ash ask ate awe
  bad bag bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus buy
  cab cam can cap car cat cob cod cog coo cop cot cow coy cry cub cue cup cut
  dad day den dew did die dig dim dip doe dog dot dry due dug duo dye
  ear eat ebb eel egg ego elf elk elm end era err eve eye
  fan far fat fax fed fee few fig fin fir fit fix fly fog for fox fry fun fur
  gap gas gel gem get gig god goo got gum gut guy gym
  had ham has hat hay hem hen her hey hid him hip his hit hog hop hot how hub hue hug hum hut
  ice icy ill ink inn ion its jam jar jaw jay jet job jog jot joy jug
  key kid kin kit lab lad lag lap law lay led leg let lid lie lip lit log lop lot low
  mad man map mat max may men met mew mid mix mob moo mop mow mud mug
  nag nap nay net new nib nip nit nix nod nor not now nun nut oak oar oat odd
  ode off oil old one orb ore our out owe owl own pad pal pan pap par pat paw pay pea peg
  pen pep per pet pew pie pig pin pip pit ply pod pop pot pro pry pug pun pup put
  rag ram ran rap rat raw ray red rep rib rid rig rim rip rob rod roe rot row rub rug run
  sad sag sap sat saw say sea see set sew she shy sip sir sis sit six ski sky sly sob son soy
  spa spy sub sue sum sun tab tad tag tan tap tar tax tea tee ten the tie tin tip toe ton
  too top tot tow toy try tub tug two use van vat vet via vow wag was wax way web wed wee
  wet who why wig win wit won woo wow wry yak yam yap yay yes yet you zap zip zoo

  able acid acre acts aged ages ends aide airy alas aloe also alum amid anew arch area
  army arts atom aunt aura auto avid away axle axes babe baby back bags bait bake bald
  bale ball balm band bank bare bark barn base bash bask bass bath bats bays bead beak
  beam bean bear beat beds bees beet bell belt bend bent best bias bike bill bind bird
  bite bits blob blot blow blue blur boar boat body boil bold bolt bond bone bonk book
  boom boot bore born boss both bowl bows brag bran bred brew brim brow buck buds bulb
  bulk bull bump bunk buoy burn burp bury bush busk bust busy buzz byte
  cafe cage cake calf call calm came camp cane cape caps card care carp cars cart case
  cash cast cats cave cell cent chat chef chew chin chip chop chow city clam clan clap
  claw clay clip clog clot club clue coal coat coax code coil coin cola cold colt comb
  come cone cook cool coop cope copy cord core cork corn cost cosy cove cows cozy crab
  cram crew crib crop crow cube cubs cuff cups curb cure curl cute cuts cyan
  damp dare dark darn dart dash data date dawn days daze deaf deal dear debt deck deed deem
  deep deer deli dell demo dens dent deny desk dial dice diet dill dime dine ding dips
  dirt disc dish disk diva dive dock dodo does dogs dole doll dome done door dorm dose
  doted dots dove down drag draw drew drip drop drum dual duck duct dude duel dues duke
  dull duly dump dune dunk dusk dust duty dyed dyes each earn ease east easy eave echo
  edge edit eels eggs elms else emit envy epic even ever exam exit expo eyes face fact
  fade fail fair fake fall fame fang fare farm fast fate fawn fear feat feed feel feet fell
  felt fend fern figs file fill film find fine fins fire firm fish fist fits five fizz
  flag flap flat flaw flax flea fled flee flew flex flip flit flop flow foal foam foil
  fold folk fond font food foot ford fore fork form fort four fowl fray free frog from
  fuel full fume fund fuse fuss
  gain gait gala gale game gang gaps gate gave gaze gear geek gems gene germ gets gift
  gill girl give glad glee glow glue gnat gnaw goal goat goes gold golf gone good gown
  grab grad gram gray grew grey grid grin grip grit grow grub gulf gull gulp gums guru
  gush gust hail hair half hall halo halt hand hang hard hare harp hash haul have hawk haze
  head heal heap hear heat heel heir held helm help hems hens herb herd here hero hide
  high hike hill hint hips hire hiss hits hive hold hole holy home hone honk hood hoof
  hook hoop hoot hope horn hose host hour howl huff huge hull hump hung hunk hush husk hymn
  idea idle idol inch info inks inky inns into ions iris iron isle item
  jack jade jams jars jaws jazz jeer jest jets jobs jogs join joke jolt joys judo jugs
  jump junk jury just kale keen keep kegs kelp keys kick kids kiln kilo kind king kiss kite
  kits kiwi knee knew knit knob knot know lace lack lacy lads lady lair lake lamb lame
  lamp land lane lard lark lash last late lava lawn laws lays lazy lead leaf leak lean
  leap left lend lens lent less lets levy liar lice lick lied lies lieu life lift like
  lily limb lime limp line link lint lion list live load loaf loan lobe lock loft logo
  logs loin lone long look loom loop loot lord lore lose loss lost lots loud love lows
  luck lull lump lure lurk lush lynx
  made maid mail main make male mall malt mane many maps mare mark marsh mart mash mask
  mass mast mate math mats maul maze meal mean meat meek meet meld melt meme memo mend
  menu mere mesh mess mice mild mile milk mill mime mind mine mini mink mint mire miss
  mist mite mitt moan moat mock mode mold mole molt monk mood moon moor moos mops more
  moss most moth move mows much muck muff mule mull mums muse mush must mute myth
  nags nail name nape naps near neat neck need neon nerd nest nets news newt next nibs
  nice nick nine nips nits node nods none nook noon nope norm nose nosy note noun nova
  numb nuns nuts oaks oars oath oats obey oboe odds odes ogre ohms oils oily oink okay
  okra omen omit once ones only onto onyx ooze opal open opts oral orbs orca ores oust
  outs oval oven over owed owes owls owns pace pack pact pads page paid pail pain pair
  pale palm pals pane pang pans pant papa pare park part pass past path pats pave pawn
  paws pays peak pear peas peat peck peek peel peep peer pegs pelt pens pent perk perm
  peso pest pets pews pick pier pies pike pile pill pine ping pink pins pint pips pipe
  pita pits pity plan play plea plod plop plot plow ploy plug plum plus pods poem poet
  poke pole poll polo pomp pond pong pony pool poor pops pore pork port pose posh post
  pots pour pout pray prep prey prim prod prom prop prow puck pugs pull puma pump punk
  puns punt puny pupa pups pure purr push puts putt quip quit quiz
  race rack raft rage rags raid rail rain rake ramp rams rang rank rant raps rapt rare
  rash rasp rate rats rave rays read real ream reap rear redo reed reef reek reel rein
  rely rent rest ribs rice rich ride rids riff rift rigs rile rims rind ring rink ripe
  rips rise risk rite road roam roar robe robs rock rode rods role roll romp roof rook
  room root rope rosy rote rots rout rove rows rubs ruby rude rugs ruin rule rump rune
  rung runs runt ruse rush rust sack safe sage said sail sake sale salt same sand sane
  sang sank sari sash save sawn says scab scan scar seal seam sear seas seat seed seek
  seem seen seep sees self sell send sent sets sewn sews shed shin ship shod shoe shoo
  shop show shut sick side sift sigh sign silk sill silo silt sine sing sink site sits
  size skew skid skim skin skip skis skit slab slam slap slat sled slew slid slim slip slit
  slog slop slot slow slug slum smog smug snag snap snip snob snow snug soak soap soar
  sobs sock soda sofa soft soil sold sole solo some song sons soot sore sort soul soup
  sour sown sows span spar spat sped spew spin spit spot spry spud spun spur stag star
  stay stem step stew stir stop stow stub stud stun subs such suds suit sulk sums sung
  sunk suns sure surf swam swan swap swat sway swim swum sync tabs tack taco tact tags
  tail take tale talk tall tame tank tape taps tarp tart task taut taxi teak teal team
  tear teas tech teen tees tell temp tend tens tent term test text than that thaw them
  then they thin this thud thus tick tide tidy tied tier ties tile till tilt time tine
  tins tint tiny tips tire toad toes tofu toga toil told toll tomb tone tongs tons took
  tool toot tops tore torn toss tote tots tour tout town tows toys tram trap tray tree
  trek trim trio trip trot true tuba tube tubs tuck tuft tugs tuna tune turf turn tusk
  twig twin twos type typo undo unit unto upon urge urns used user uses vain vale vane
  vans vary vase vast vats veer veil vein vent verb very vest veto vets vial vibe vice
  vied vies view vine visa void vole volt vote vows wade waft wage wags wail wait wake
  walk wall wand wane want ward ware warm warn warp wart wary wash wasp watt wave wavy
  waxy ways weak wear webs weed week weep weld well went wept were west wets what when
  whet whey whim whip whir whiz whoa whom wick wide wife wigs wild will wilt wily wimp
  wind wing wink wins wipe wire wiry wise wish wisp wits woes woke woks wolf wood woof
  wool word wore work worm worn wove wrap wren yaks yams yank yaps yard yarn yawn yeah
  year yell yelp yeti yews yoga yoke yolk yore your yuck yurt zeal zero zest zinc zing
  zips zone zoom

  apples apply ample baker beach beady beaks bears beast beats beets bench belly bends berry
  bikes bills birds black blade blame blank bland blast blaze blend bless blind blink bliss
  blocks blond blood bloom blown blues blunt blush boats bodes bogey boils bolts bonds bones
  books boost booth boots bored borne borrows bowls boxes braid brain brake brand brass bread
  break brief bring brisk broad broke brown brush builds bulbs bumps bunch bunny burly
  burns burst buyer cabin cable cakes calls calmly camel camps candy canes canoe cards cares
  cargo carry carts carve cases catch cause caves cease cedar cells cents chain chair chalk chant
  charm chart chase cheat cheek cheer chess chest chews chick chief child chill chime chips
  choir chose chows churn cider cited civil claim clamp clang claps clash clasp class clean
  clear clerk click cliff climb cling cloak clock clogs close cloth cloud clout clown clubs
  coach coals coast coats cobble cocoa codes coils coins color comes comet comfy comic comma
  cones cooks coral cords cores corks corny costs couch cough could count court cover coves
  crack craft cramp crane crash crawl crazy cream creek creep crest crews cried cries crisp
  croak crops cross crowd crown crude cruel crumb crush cubes cuffs curls curly curry cycle
  daily dairy daisy dance dared darts dated dates dawns deals dealt dears debut decaf decay
  decks decor deeds deems delay delta dents depth derby desks deuce devil diary diced dices
  diets digit diners dines dingy dirty discs ditch ditto diver dives dizzy docks dodgy dodge
  doing dolls doner donor doors dotes doubt dough doves dozen draft drain drama drank drape
  drawl drawn draws dream dress dried drier dries drift drill drink drive drops drove drown
  drums dryer ducks ducts dusty dwarf dwell eager eagle early earthy eaten eater ebony
  edges edits eight elder elect elite email ember empty enact ended enemy enjoys entry equal
  erase error essay event every exact exams excel exert exile exist exits extra fable facet
  facts fades fails faint fairs fairy faith falls false fancy fangs fares farms fatal faults
  favors feast feeds feels feign fence feral ferny ferry fetch fever fewer fiber field fiend
  fiery fifth fifty fight files fills films final finds fined finer fines fires firms first
  fishy fists fixed fixer fixes flack flags flail flair flake flaky flame flank flare flash
  flask flats flaws fleas fleet flesh flick flies fling flint flips flirt float flock flood
  floor flora flour flown flows fluid flush flute foals foamy focal focus foggy folds folks
  folly fonts foods foots force forge forks forms forth forty forum found foxes frame frank
  fraud frays freak freed freer fresh fried fries frill frisk frogs front frost froze fruit
  fully fumes funds fused fuses fuzzy gable gains gamer games gamma gangs gases gates gauge
  gauze gears gecko genes genie genre germs ghost giant gifts gills given giver gives gland
  glare glass glaze gleam glide globe glory gloss glove glows glued glues goals goats going
  golfs golly goods goofy goose gorse gouge grabs grace grade graft grain grand grant grape
  graph grasp grass grate grave gravy graze great greed green greet grief grill grime grimy
  grind grips groan groom group grown grows grubs guard guess guest guide guild guilt gulfs
  gummy gutsy habit hairs hairy halos halts hands handy hangs happy hardy hares harms harps
  harsh haste hasty hatch hauls haven hawks hazel heads heaps heard hears heart heath heats
  heavy hedge heeds heels hefty heist hello helps hence herbs herds heron hides highs hikes
  hills hinge hints hippy hives hobby holds holes homes honey honks hoods hooks hopes horns
  horse hosts hotel hound hours house hover hulks human humid humor hunch hurls hurry
  husky icing icons ideal ideas idiom idols igloo image imply inbox index indie inner input
  intro ionic irons irony issue ivory jacks jaded jelly jewel joins joint jokes joker jolly
  joust judge juice juicy jumps jumbo keeps ketch khaki kicks kinds kings kiosk kites kitty
  knead knees kneel knelt knife knits knobs knock knots known knows label labor laces lacks
  ladle lager lairs lakes lambs lamps lance lands lanes lanky lapel lapse large larks laser
  latch later latex laugh layer leads leafy leaks leaky leans leaps learn lease leash least
  leave ledge leech leeks lefty legal lemon lemur lends level lever light liked liken likes
  lilac limbs limes limit linen lined liner lines links lions lists liter lived liver lives
  thick loads loamy loans lobby local locks lodge lofts lofty logic loner longs
  looks looms loops loose lopes lorry loser loses lotus louse loved lover loves lower loyal
  lucky lunar lunch lunge lungs lured lures lurks lyric
  baked baking balled balloon bananas basket battles beaches beating became become bedroom
  before behind belong beside bigger biggest blanket blossom bottles breeze bridge
  bright brighter brought bubbles bucket butter button calling candle candles cannot canopy
  carbon carpet carrot castle catching catsup ceiling center chairs chapter
  cheaper cheetah chicken children circle circus clearer clever clouds cloudy colder collect
  college colors comedy coming common cookie copper corner cotton country cousin covered
  crayon creature cricket dancer dancing degree dental desert dinner doctor dollar
  drawer dreams driver driving duckling during easier easily eating eclipse eighth either
  eleven emerge emblem empire engine enough escape evening events exited expect expert
  export fabric fairly fallen family famous farmer faster father fellow female
  figure filling finest finish finger flavor flight flower foggier folder follow forest
  forget forgot formal format former fossil Friday friend frozen fruits future garden
  gentle gifted ginger giving glasses golden goodly gossip grapes grassy greedy
  ground growth guitar handle harder having health heater helping hidden higher
  hiking holder hollow honest hooked horses hotels hotter hungry hunter hurtful
  indoor insect inside island jacket jersey joined junior kettle kitten knives ladder
  larger latest layers leader league leaves legend lesson letter lighter lights little
  lizard longer lonely louder lovely lowers making market marker
  master matter mature meadow member memory metal middle mining mirror mixing modern
  moment monkey mother mountain moving muscle museum music narrow native nature needle
  neither nickel nights ninety nobody noodle normal notice novel number object office
  opener orange orchid orphan others outlet oxygen packet palace panda paper parent
  parrot party pastry people pepper pencil person photos pieces pillow planet player
  please plenty pocket poetry police polite porter poster potato powder prance
  pretty prince printed proper public purple puzzle rabbit racing raised ranger rather
  reader realize really reason recall recent recipe redder refill region relief remote
  remove repeat report rescue restock return reward ribbon riding river rocket
  rotten rubber runner saddle safety salmon school screen secret seeing select shadow
  shaper shelter shining shorter shoulder silent silver simply singer single sister
  skiing sleepy slower small smaller smiling social softer socket soccer solid solve
  speaker spider spiral spirit spoon spring spruce square stable stairs staple starry
  starts statue steady sticky stitch stolen storage stored stormy street string strong
  studio study sudden summer Sunday supper taking target taught teacher teapot teeth
  tennis theory thirty though thread through ticket tiger timber toaster today together
  tomato tongue toward towers travel triangle trophy tunnel turkey turtle twelve twenty
  umbrella under uneven unique unlike untied update useful value valley velvet
  verify violet vision volume waited waiter waking wallets walnut wanted warmer water
  wealth weekly weight whale wheeled where whole wicker widely willow window winner
  winter wisdom wooden workers working writer yellow younger zipper
`.toLowerCase().trim().split(/\s+/);

function masks(indices, count, start = 0, mask = 0, result = []) {
  if (count === 0) result.push(mask);
  else {
    for (let i = start; i <= indices.length - count; i++) {
      masks(indices, count - 1, i + 1, mask | (1 << indices[i]), result);
    }
  }
  return result;
}

function uniquePattern(rng, word, pool, indices, count) {
  const differences = [];
  for (const other of pool) {
    if (other === word) continue;
    let diff = 0;
    for (const i of indices) {
      if (word[i] !== other[i]) diff |= 1 << i;
    }
    // All positions outside indices are visible in every possible pattern.
    if (indices[0] === 1 && word[0] !== other[0]) continue;
    differences.push(diff);
  }
  return rng.shuffle(masks(indices, count)).find(mask =>
    differences.every(diff => (mask & diff) !== diff));
}

function singleBlankPatterns(pool) {
  const patterns = new Map();
  for (const words of pool) {
    for (const word of words) {
      for (let i = 1; i < word.length; i++) {
        const pattern = word.slice(0, i) + "_" + word.slice(i + 1);
        patterns.set(pattern, patterns.has(pattern) ? null : word);
      }
    }
  }
  return patterns;
}

function puzzle({ w, ko, clue }, pattern) {
  return {
    prompt: "빈칸에 들어갈 글자를 생각하고 영어 단어 전체를 써요.",
    answer: w, pattern, clue,
    explain: `빈칸을 채운 단어: ${w} (뜻: ${ko})`,
    hints: [`${PZ.josa("‘" + ko + "’", "이라는/라는")} 뜻이에요.`, `맨 왼쪽 빈칸에 들어갈 글자는 ${PZ.josa(w[pattern.indexOf("_")], "이에요/예요")}.`]
  };
}

PZ.register({
  id: "missing_letters", zone: "word", en: "Missing Letters", ko: "빠진 글자",
  icon: "✏️", desc: "빈칸을 채워 영어 단어를 완성해요", levels: 5,

  generate(rng, level, ctx) {
    const config = levels[level - 1];
    const [min, max] = config.lengths;
    const entries = ctx.words || [];
    const pool = Array.from({ length: max + 1 }, () => new Set());
    for (const word of [...commonWords, ...fallback.map(e => e.w), ...entries.map(e => e.w)]) {
      if (word.length >= min && word.length <= max) pool[word.length].add(word);
    }

    const primary = [], nearby = [], wider = [];
    const nearBands = new Set(levels.flatMap((other, i) =>
      Math.abs(i + 1 - level) === 1 ? other.bands : []));
    for (const entry of entries) {
      if (entry.w.length < min || entry.w.length > max) continue;
      (config.bands.includes(entry.lv) ? primary : nearBands.has(entry.lv) ? nearby : wider).push(entry);
    }
    const reserve = fallback.filter(e => e.w.length >= min && e.w.length <= max);
    const groups = [primary, nearby, wider, reserve];
    if (level === 1) {
      const patterns = singleBlankPatterns(pool);
      for (const group of groups) {
        const entriesByWord = new Map(group.map(entry => [entry.w, entry]));
        const choices = [...patterns].filter(([, word]) => entriesByWord.has(word));
        if (choices.length) {
          const [pattern, word] = rng.pick(choices);
          return puzzle(entriesByWord.get(word), pattern);
        }
      }
    }
    for (const group of groups) {
      for (const { w, ko, clue } of rng.shuffle(group)) {
        const indices = Array.from(w, (_, i) => i).slice(level === 5 ? 0 : 1);
        const [lo, hi] = config.blanks || [Math.floor(w.length / 2), Math.floor(w.length / 2)];
        const preferred = rng.int(lo, hi);
        const counts = [preferred, ...[lo, hi].filter(n => n !== preferred)];
        for (const count of counts) {
          const hidden = uniquePattern(rng, w, pool[w.length], indices, count);
          if (hidden === undefined) continue;
          const pattern = Array.from(w, (letter, i) => hidden & (1 << i) ? "_" : letter).join("");
          return puzzle({ w, ko, clue }, pattern);
        }
      }
    }
    throw new Error("No unique missing-letter pattern in the dictionary");
  },

  render(el, p, ui) {
    const h = PZ.h;
    const pattern = h("p", {
      class: "pz-missing_letters-pattern", lang: "en", "aria-label": [...p.pattern].join(" ")
    }, [...p.pattern].map(letter => h("span", {
      class: letter === "_" ? "pz-missing_letters-blank" : "pz-missing_letters-letter",
      text: letter
    })));
    el.append(pattern, h("p", { class: "pz-missing_letters-clue", lang: "en", text: p.clue }));
    const input = ui.input({ type: "text", placeholder: "영어 단어 전체", maxlength: p.answer.length });
    input.setAttribute("lang", "en");
    input.setAttribute("aria-label", "영어 단어 전체");
    ui.onReveal(answer => {
      [...pattern.children].forEach((cell, i) => { cell.textContent = answer[i]; });
      pattern.setAttribute("aria-label", [...answer].join(" "));
      pattern.classList.add("pz-missing_letters-revealed");
      input.value = answer;
    });
  },

  check(p, response) { return typeof response === "string" && PZ.norm(response) === p.answer; },
  wrong(p) { return p.pattern; }
});
})();

;
/* ==== types/number_grid.js ==== */
(function () {
"use strict";

const rule = (id, label, expression, apply, scope = "line") => ({ id, label, expression, apply, scope });
const PAIR = [
  rule("add", "두 수의 합", (a, b) => `${a} + ${b}`, (a, b) => a + b),
  rule("subtract", "첫째 수와 둘째 수의 차", (a, b) => `${a} − ${b}`, (a, b) => a - b),
  rule("reverse_subtract", "둘째 수와 첫째 수의 차", (a, b) => `${b} − ${a}`, (a, b) => b - a),
  rule("multiply", "두 수의 곱", (a, b) => `${a} × ${b}`, (a, b) => a * b),
  rule("double_sum", "두 수의 합의 두 배", (a, b) => `(${a} + ${b}) × 2`, (a, b) => (a + b) * 2),
  rule("product_minus_first", "두 수의 곱에서 첫째 수 빼기", (a, b) => `${a} × ${b} − ${a}`, (a, b) => a * b - a),
  rule("product_minus_second", "두 수의 곱에서 둘째 수 빼기", (a, b) => `${a} × ${b} − ${b}`, (a, b) => a * b - b)
];
const TRIPLE = [
  rule("add_product", "둘째 수와 셋째 수를 곱한 뒤 첫째 수 더하기", (a, b, c) => `${a} + ${b} × ${c}`, (a, b, c) => a + b * c),
  rule("sum_times_third", "첫째 수와 둘째 수를 더한 뒤 셋째 수 곱하기", (a, b, c) => `(${a} + ${b}) × ${c}`, (a, b, c) => (a + b) * c),
  rule("product_plus_third", "첫째 수와 둘째 수를 곱한 뒤 셋째 수 더하기", (a, b, c) => `${a} × ${b} + ${c}`, (a, b, c) => a * b + c),
  rule("difference_times_third", "첫째 수에서 둘째 수를 뺀 뒤 셋째 수 곱하기", (a, b, c) => `(${a} − ${b}) × ${c}`, (a, b, c) => (a - b) * c),
  rule("sum_plus_column", "첫째 수와 둘째 수의 합에 셋째 열의 합 더하기", (a, b, c) => `${a} + ${b} + ${c}`, (a, b, c) => a + b + c, "board"),
  rule("product_plus_column", "첫째 수와 둘째 수의 곱에 셋째 열의 합 더하기", (a, b, c) => `${a} × ${b} + ${c}`, (a, b, c) => a * b + c, "board"),
  rule("sum_times_column", "첫째 수와 둘째 수의 합에 셋째 열의 합 곱하기", (a, b, c) => `(${a} + ${b}) × ${c}`, (a, b, c) => (a + b) * c, "board")
];
const LEVEL_RULES = [[], [PAIR[0]], PAIR.slice(1, 4), PAIR.slice(4), TRIPLE.slice(0, 4), TRIPLE.slice(4)];
const THREE_COLUMNS = [...PAIR, ...TRIPLE];
const FALLBACK = [[8, 3, 6], [11, 6, 4], [7, 4, 5]];
const show = n => String(n).replace("-", "−");

function makePuzzle(rng, level, fixed = false) {
  const selected = fixed ? LEVEL_RULES[level][0] : rng.pick(LEVEL_RULES[level]);
  const width = level >= 4 ? 4 : 3;
  const hole = fixed ? 2 : rng.int(0, 2);
  const input = fixed ? FALLBACK : Array.from({ length: 3 }, () => {
    const a = rng.int(2, level === 1 ? 13 : 12);
    const b = rng.int(2, level === 1 ? 13 : 12);
    if (selected.id === "subtract" || selected.id === "difference_times_third") return [Math.max(a, b), Math.min(a, b), rng.int(2, 8)];
    if (selected.id === "reverse_subtract") return [Math.min(a, b), Math.max(a, b), rng.int(2, 8)];
    return [a, b, rng.int(2, 8)];
  });
  if (new Set(input.map(row => row.slice(0, width - 1).join(","))).size !== 3) return null;

  const columnSum = input.reduce((sum, row) => sum + row[2], 0);
  const args = (r, i) => [input[i][0], input[i][1], r.scope === "board" ? columnSum : input[i][2]];
  const output = (r, i) => r.apply(...args(r, i));
  const totals = input.map((_, i) => output(selected, i));
  const rules = width === 3 ? PAIR : THREE_COLUMNS;
  const matches = rules.filter(r => totals.every((n, i) => i === hole || n === output(r, i)));
  if (matches.length !== 1 || matches[0] !== selected) return null;

  const answer = totals[hole];
  const wrong = rules.filter(r => r !== selected).map(r => output(r, hole));
  if (level === 5) {
    // A common slip is to use only the known rows when adding the third column.
    wrong.unshift(selected.apply(input[hole][0], input[hole][1], columnSum - input[hole][2]));
  }
  const distractors = PZ.uniq([...wrong, answer + 1, answer - 1, answer + 2, answer + 3])
    .filter(n => n !== answer && (answer < 0 || n >= 0)).slice(0, 3);
  const lines = input.map((row, i) => [...row.slice(0, width - 1), i === hole ? null : totals[i]]);
  const columns = width === 3 && !fixed && rng.chance(0.5);
  const grid = columns ? lines[0].map((_, c) => lines.map(row => row[c])) : lines;
  const direction = columns ? "열" : "행";
  const sumText = level === 5 ? `셋째 열의 합은 ${input.map(row => row[2]).join(" + ")} = ${PZ.josa(columnSum, "이에요/예요")}. ` : "";
  return {
    grid, answer, direction, rule: selected.id,
    prompt: level === 5
      ? "셋째 열의 세 수로 공통값을 만든 뒤, 각 행의 앞 두 수와 함께 써요. ?에 들어갈 수를 고르세요."
      : `완성된 두 ${direction}에서 같은 계산 규칙을 찾아 ?에 들어갈 수를 고르세요.`,
    options: rng.shuffle([answer, ...distractors]),
    explain: `${sumText}‘${selected.label}’ 규칙을 써요. ${selected.expression(...args(selected, hole))} = ${PZ.josa(show(answer), "이/가")} 돼요.`,
    hints: level === 5
      ? ["완성된 두 행에서 오른쪽 수가 어떻게 만들어지는지 비교해 봐요.", "셋째 열의 세 수를 더한 값과 각 행의 앞 두 수를 함께 써 봐요."]
      : [`완성된 ${direction} 두 개에서 마지막 수가 어떻게 만들어지는지 비교해 봐요.`, `‘${selected.label}’ 규칙을 써 봐요.`]
  };
}

PZ.register({
  id: "number_grid", zone: "number", en: "Number Grid", ko: "숫자 격자", icon: "▦",
  desc: "행이나 열에 숨어 있는 계산 규칙을 찾아요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 80; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    let missing;
    const rows = p.grid.map(row => PZ.h("tr", {}, row.map(n => {
      const cell = PZ.h("td", { class: n === null ? "pz-number_grid-missing" : "", text: n === null ? "?" : show(n) });
      if (n === null) missing = cell;
      return cell;
    })));
    el.appendChild(PZ.h("table", { class: "pz-number_grid-board", "aria-label": "숫자 격자" }, [PZ.h("tbody", {}, rows)]));
    ui.choices(p.options, { cols: 2, render: show });
    ui.onReveal(answer => { missing.textContent = show(answer); });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/number_sequence.js ==== */
(function () {
"use strict";

const LABEL = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째"];
const LIMITS = [null, [0, 200], [0, 200], [0, 200], [-100, 300], [-200, 500]];
const show = n => String(n).replace("-", "−");

function extend(terms, length, next) {
  while (terms.length < length) terms.push(next(terms, terms.length));
  return terms;
}

function pattern(rng, kind, length, [min, max], fixed) {
  const pick = (lo, hi, example) => fixed ? example : rng.int(lo, hi);
  const start = pick(1, 28, 7);
  const a = pick(2, 8, 4);
  const b = pick(1, 6, 3);
  const factor = pick(2, 3, 2);

  switch (kind) {
    case "add":
      return { terms: extend([start], length, (s, i) => s[i - 1] + a), rule: `앞의 수에 ${a}씩 더해요.`, hint: "이웃한 두 수의 차이를 구해 봐요." };
    case "subtract": {
      const step = pick(1, 12, 4);
      return { terms: extend([start + step * (length - 1)], length, (s, i) => s[i - 1] - step), rule: `앞의 수에서 ${step}씩 빼요.`, hint: "한 칸 옆으로 갈 때 얼마나 작아지는지 살펴봐요." };
    }
    case "multiply": {
      const multiplier = factor ** (length - 1) <= max ? factor : 2;
      const first = pick(1, Math.floor(max / multiplier ** (length - 1)), 1);
      return { terms: extend([first], length, (s, i) => s[i - 1] * multiplier), rule: `앞의 수에 ${PZ.josa(multiplier, "을/를")} 계속 곱해요.`, hint: "앞의 수가 몇 배가 되는지 살펴봐요." };
    }
    case "differences": {
      const step = pick(1, 2, 2);
      const first = pick(1, 70, 7);
      return { terms: extend([first], length, (s, i) => s[i - 1] + i * step), rule: `처음에는 ${PZ.josa(step, "을/를")} 더하고, 다음부터는 더하는 수를 ${step}씩 늘려요.`, hint: "이웃한 수의 차이를 차례대로 적어 봐요." };
    }
    case "squares": {
      const direction = !fixed && rng.chance(0.35) ? -1 : 1;
      const largest = Math.floor(Math.sqrt(max));
      const first = direction > 0 ? pick(1, largest - length + 1, 5) : pick(length, largest, 5);
      return { terms: extend([], length, (_, i) => (first + i * direction) ** 2), rule: `${first}부터 자연수를 하나씩 ${direction > 0 ? "늘려" : "줄여"} 가며 제곱해요.`, hint: "어떤 수를 자기 자신과 곱해서 만들 수 있는지 살펴봐요." };
    }
    case "alternate":
      return { terms: extend([start], length, (s, i) => s[i - 1] + (i % 2 ? a : -b)), rule: `+ ${a}, − ${b} 두 계산을 번갈아 해요.`, hint: "첫 번째와 세 번째 이동에서 같은 계산을 했는지 살펴봐요." };
    case "interleaved": {
      const evenStep = a + b;
      return { terms: extend([start, start + b + 4], length, (s, i) => s[i - 2] + (i % 2 ? evenStep : a)), rule: `홀수 번째 수는 ${a}씩, 짝수 번째 수는 ${evenStep}씩 커져요.`, hint: "한 칸씩 건너뛰어 홀수 번째와 짝수 번째 수를 따로 살펴봐요." };
    }
    case "fibonacci":
      return { terms: extend([start, b + 2], length, (s, i) => s[i - 2] + s[i - 1]), rule: "셋째 수부터 바로 앞의 두 수를 더해서 만들어요.", hint: "셋째 수를 만들 때 첫째 수와 둘째 수를 함께 써 봐요." };
    case "affine":
    case "negative": {
      const negative = kind === "negative";
      const limit = negative ? -min : max;
      // Even a start and change of 1 must fit after all the steps.
      const multiplier = factor === 3 && (3 ** length - 1) / 2 <= limit ? 3 : 2;
      const power = multiplier ** (length - 1);
      const changeWeight = (power - 1) / (multiplier - 1);
      const change = Math.min(b, Math.floor((limit - power) / changeWeight));
      const first = pick(1, Math.floor((limit - change * changeWeight) / power), 1);
      const sign = negative ? -1 : 1;
      const rule = `앞의 수에 ${PZ.josa(multiplier, "을/를")} 곱한 뒤 ${PZ.josa(change, "을/를")} ${negative ? "빼요" : "더해요"}.`;
      return { terms: extend([sign * first], length, (s, i) => s[i - 1] * multiplier + sign * change), rule, hint: "한 칸 옆으로 갈 때 어떤 계산을 두 번 이어서 하는지 살펴봐요." };
    }
    case "second_order": {
      const rise = pick(1, 4, 2);
      let difference = a;
      let second = b;
      return { terms: extend([start, start + a], length, (s, i) => {
        difference += second;
        second += rise;
        return s[i - 1] + difference;
      }), rule: `이웃한 수의 차이는 ${a}에서 시작해요. 그 차이는 처음에 ${b}만큼 커지고, 다음부터는 커지는 양이 ${rise}씩 늘어요.`, hint: "이웃한 수의 차이를 구한 다음, 그 차이들끼리 다시 빼 봐요." };
    }
    case "mixed": {
      const addend = pick(-7, 7, -3) || 4;
      const rule = `먼저 ${PZ.josa(factor, "을/를")} 곱하고, 다음에는 ${PZ.josa(Math.abs(addend), "을/를")} ${addend > 0 ? "더해요" : "빼요"}. 두 계산을 번갈아 해요.`;
      return { terms: extend([b + 1], length, (s, i) => i % 2 ? s[i - 1] * factor : s[i - 1] + addend), rule, hint: "한 칸씩 이동할 때 곱셈과 덧셈 또는 뺄셈이 번갈아 나오는지 살펴봐요." };
    }
  }
}

// Each relation is a sum of coefficients times terms that must equal zero.
function sliding(length, coefficients, stride = 1, offset = 0, step = 1) {
  const rows = [];
  for (let i = offset; i + stride * (coefficients.length - 1) < length; i += step) {
    rows.push(coefficients.map((c, j) => [i + j * stride, c]));
  }
  return rows;
}

function models(length) {
  const rules = [
    sliding(length, [1, -2, 1]),
    sliding(length, [-1, 3, -3, 1]),
    sliding(length, [1, -4, 6, -4, 1]),
    sliding(length, [-1, -1, 1]),
    sliding(length, [1, -1, -1, 1]),
    sliding(length, [1, -2, 1], 2)
  ];
  for (const factor of [2, 3]) {
    rules.push(sliding(length, [factor, -factor - 1, 1]));
    for (const offset of [0, 1]) {
      rules.push([
        ...sliding(length, [-factor, 1], 1, offset, 2),
        ...sliding(length, [1, -1, -1, 1], 1, 1 - offset, 2)
      ]);
    }
  }
  return rules;
}

const MODELS = [[], [], [], [], [], models(5), models(6), models(7)];

function inferredValue(seq, hole, relations) {
  let value;
  for (const row of relations) {
    let known = 0;
    let missing = 0;
    for (const [i, coefficient] of row) {
      if (i === hole) missing = coefficient;
      else known += coefficient * seq[i];
    }
    if (!missing) {
      if (known) return undefined;
    } else {
      const candidate = -known / missing;
      if (!Number.isInteger(candidate) || (value !== undefined && value !== candidate)) return undefined;
      value = candidate;
    }
  }
  return value;
}

function distractors(terms, hole, kind, [min, max]) {
  const previous = terms[hole - 1];
  const older = terms[hole - 2];
  const earlier = terms[hole - 3];
  const lastStep = previous - older;
  const earlierStep = older - earlier;
  const answer = terms[hole];
  const sameStep = previous + lastStep;
  const sameSecondDifference = sameStep + lastStep - earlierStep;
  const root = Math.sqrt(previous);
  const rootStep = root - Math.sqrt(older);
  const factor = lastStep / earlierStep;
  const addend = previous - factor * older;
  const otherFactor = factor === 2 ? 3 : 2;
  const guesses = {
    add: [sameStep + 1, sameStep - 1, sameStep + lastStep],
    subtract: [sameStep + 1, sameStep - 1, previous + Math.abs(lastStep)],
    multiply: [sameStep, previous * otherFactor, previous + factor],
    differences: [sameStep, previous + earlierStep, sameSecondDifference + 1],
    squares: [(root + 2 * rootStep) ** 2, previous + 2 * root * rootStep, sameStep],
    alternate: [sameStep, previous - lastStep, sameSecondDifference],
    interleaved: [older + previous - earlier, sameStep, older + lastStep],
    fibonacci: [sameStep, previous + earlier, 2 * previous],
    affine: [previous * factor, previous * factor - addend, previous * otherFactor + addend],
    negative: [previous * factor, previous * factor - addend, previous * otherFactor + addend],
    second_order: [sameSecondDifference, sameStep, sameSecondDifference + lastStep - earlierStep],
    mixed: [sameStep, 2 * previous, 3 * previous]
  }[kind];
  const lower = terms.some(n => n < 0) ? min : 0;
  return PZ.uniq([...guesses, sameStep, answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3])
    .filter(n => Number.isInteger(n) && n !== answer && n >= lower && n <= max).slice(0, 3);
}

const KINDS = [[], ["add"], ["subtract", "multiply"], ["differences", "squares", "alternate"],
  ["interleaved", "fibonacci", "affine"], ["second_order", "negative", "mixed"]];

function makePuzzle(rng, level, fixed = false) {
  const kind = fixed ? KINDS[level][0] : rng.pick(KINDS[level]);
  const length = fixed ? 7 : rng.int(level >= 4 ? 6 : 5, 7);
  const limits = LIMITS[level];
  const { terms, rule, hint } = pattern(rng, kind, length, limits, fixed);
  if (terms.some(n => n < limits[0] || n > limits[1])) return null;
  const hole = !fixed && level >= 4 && rng.chance(0.4) ? rng.int(3, length - 2) : length - 1;
  const seq = terms.map((n, i) => i === hole ? null : n);
  const answer = terms[hole];
  const implied = PZ.uniq(MODELS[length].map(model => inferredValue(seq, hole, model)).filter(n => n !== undefined));
  if (implied.length !== 1 || implied[0] !== answer) return null;
  const wrong = distractors(terms, hole, kind, limits);
  if (wrong.length !== 3) return null;
  return {
    seq, answer, kind,
    prompt: "수열의 규칙을 찾아 ?에 들어갈 수를 고르세요.",
    options: rng.shuffle([answer, ...wrong]),
    explain: `${rule} ${terms.map(show).join(", ")} 순서예요.`,
    hints: [hint, rule]
  };
}

PZ.register({
  id: "number_sequence", zone: "number", en: "Number Sequence", ko: "수열", icon: "🔢",
  desc: "수열의 규칙을 찾아 빈칸을 채워요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 80; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    let missing;
    const terms = p.seq.map((n, i) => {
      const box = PZ.h("li", {
        class: "pz-number_sequence-term" + (n === null ? " pz-number_sequence-missing" : ""),
        text: n === null ? "?" : show(n),
        "aria-label": `${LABEL[i]} 수 ${n === null ? "빈칸" : n}`
      });
      if (n === null) missing = box;
      return box;
    });
    el.appendChild(PZ.h("ol", { class: "pz-number_sequence-board", "aria-label": "수열" }, terms));
    ui.choices(p.options, { cols: 2, render: show });
    ui.onReveal(answer => { missing.textContent = show(answer); missing.removeAttribute("aria-label"); });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/odd_figure.js ==== */
(() => {
"use strict";

// Install the shared glyph renderer when the first figure type loads.
PZ.fig ||= (() => {
  const svg = (...args) => PZ.svg(...args);
  const circle = (cx, cy, r, fill) => svg("circle", { cx, cy, r, fill });
  const rounded = (n) => Math.round(n * 100) / 100;
  const regular = (sides, radius, phase = -90, inner = radius) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (phase + i * 360 / sides) * Math.PI / 180;
      const r = i % 2 ? inner : radius;
      return [rounded(r * Math.cos(angle)), rounded(r * Math.sin(angle))];
    }).map(point => point.join(",")).join(" ");
  const polygons = {
    square: "-23,-23 23,-23 23,23 -23,23",
    triangle: "0,-30 29,22 -29,22",
    diamond: "0,-31 25,0 0,31 -25,0",
    pentagon: regular(5, 29),
    hexagon: regular(6, 29, 0),
    heptagon: regular(7, 29),
    star: regular(10, 31, -90, 14),
    cross: "-9,-29 9,-29 9,-9 29,-9 29,9 9,9 9,29 -9,29 -9,9 -29,9 -29,-9 -9,-9",
    arrow: "-29,-9 0,-9 0,-21 29,0 0,21 0,9 -29,9"
  };
  const ink = "var(--pz-ink)";
  let clipIndex = 0;

  function draw(figure) {
    const colour = figure.colour == null ? "var(--pz-fill)" : "var(--pz-c" + (figure.colour + 1) + ")";
    if (figure.cells) {
      const width = 1 + Math.max(...figure.cells.map(cell => cell[1]));
      const height = 1 + Math.max(...figure.cells.map(cell => cell[0]));
      const step = 68 / Math.max(width, height);
      return svg("g", {}, figure.cells.map(([r, c]) => svg("rect", {
        x: 50 + step * (c - width / 2), y: 50 + step * (r - height / 2),
        width: step, height: step, fill: colour, stroke: ink, "stroke-width": 1.7
      })));
    }

    const hasCount = figure.count != null;
    const scale = [0.48, 0.64, 0.8, 0.98, 1.13][figure.size ?? 3] * (hasCount ? 0.84 : 1);
    const centreY = hasCount ? 37 : 50;
    const glyph = svg("g", {
      transform: "translate(50 " + centreY + ") rotate(" + (figure.rotation ?? 0) + ") scale(" + scale + ")"
    });
    const shape = attrs => figure.shape === "circle"
      ? svg("circle", { r: 28, ...attrs })
      : svg("polygon", { points: polygons[figure.shape], ...attrs });
    const fill = figure.fill ?? "solid";
    if (fill === "half" || fill === "striped") {
      const id = "pz-figure-clip-" + ++clipIndex;
      glyph.append(svg("clipPath", { id }, [shape({})]));
      const paint = fill === "half"
        ? [svg("rect", { x: -34, y: -34, width: 34, height: 68, fill: colour })]
        : Array.from({ length: 13 }, (_, i) => svg("line", {
          x1: i * 10 - 88, y1: 34, x2: i * 10 - 20, y2: -34, stroke: colour, "stroke-width": 4.8
        }));
      glyph.append(svg("g", { "clip-path": "url(#" + id + ")" }, paint));
    }
    glyph.append(shape({
      fill: fill === "solid" ? colour : "none", stroke: ink, "stroke-width": 3.2, "stroke-linejoin": "round"
    }));
    const group = svg("g", {}, [glyph]);
    if (hasCount) {
      const top = figure.count <= 2 ? figure.count : Math.ceil(figure.count / 2);
      const bottom = figure.count - top;
      [top, bottom].forEach((count, row) => {
        const y = bottom ? 76 + row * 15 : 84;
        for (let i = 0; i < count; i++) {
          group.append(circle(50 + (i - (count - 1) / 2) * 16, y, 5.2, ink));
        }
      });
    }
    if (figure.position != null) {
      const [x, y] = [[13, 13], [87, 13], [87, 87], [13, 87]][figure.position];
      group.append(circle(x, y, 5.5, ink));
    }
    return group;
  }

  function card(figure, cls) {
    return svg("svg", { viewBox: "0 0 100 100", class: cls, "aria-hidden": "true" }, [draw(figure)]);
  }

  return { draw, card };
})();

const shapes = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "heptagon", "star", "cross", "arrow"];
const fills = ["solid", "empty", "striped", "half"];
const sides = { triangle: 3, square: 4, diamond: 4, pentagon: 5, hexagon: 6, heptagon: 7 };
const neighbours = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const compareCells = ([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2;

function normalize(cells) {
  const top = Math.min(...cells.map(cell => cell[0]));
  const left = Math.min(...cells.map(cell => cell[1]));
  return cells.map(([r, c]) => [r - top, c - left]).sort(compareCells);
}

function rotations(cells) {
  const result = [normalize(cells)];
  for (let turn = 1; turn < 4; turn++) result.push(normalize(result.at(-1).map(([r, c]) => [c, -r])));
  return result;
}

function rotationKey(cells) {
  return rotations(cells).map(cells => JSON.stringify(cells)).sort()[0];
}

function oddIndices(figures, properties) {
  const odds = new Set();
  for (const property of properties) {
    const values = figures.map(property);
    values.forEach((value, i) => {
      if (values.filter(other => other === value).length !== 1) return;
      const rest = values.filter((_, j) => j !== i);
      if (rest.every(other => other === rest[0])) odds.add(i);
    });
  }
  return [...odds];
}

function tileMotif(rng, length) {
  const cells = [[0, 0]];
  const seen = new Set(["0,0"]);
  while (cells.length < length) {
    const candidates = cells.flatMap(([r, c]) => neighbours.map(([dr, dc]) => [r + dr, c + dc]))
      .filter(cell => !seen.has(cell.join(",")));
    const next = rng.pick(candidates);
    cells.push(next);
    seen.add(next.join(","));
  }
  return cells;
}

function makeFigures(rng, level) {
  const base = { colour: rng.int(0, 3), fill: rng.pick(fills), size: rng.pick([2, 3, 4]) };
  if (level <= 2) {
    const shape = rng.pick(shapes);
    const shared = { ...base, shape, fill: rng.pick(["solid", "striped", "half"]) };
    const other = { ...shared };
    const total = level === 1 ? 4 : 5;
    let explain = "나머지 도형은 모두 모양이 같아요.";
    let hint = "채워진 부분보다 바깥선을 먼저 봐요.";
    if (level === 1) {
      other.shape = rng.pick(shapes.filter(value => value !== shape));
    } else if (rng.chance(0.5)) {
      // When filling is the clue, the shared colour stays visible.
      shared.fill = rng.pick(["solid", "striped", "half"]);
      other.fill = rng.pick(fills.filter(value => value !== shared.fill));
      explain = "나머지 도형은 모두 같은 방식으로 채워져 있어요.";
      hint = "도형의 안쪽을 채운 방식을 비교해 봐요.";
    } else {
      shared.count = rng.int(1, 6);
      other.count = rng.pick([shared.count - 1, shared.count + 1].filter(value => value >= 1 && value <= 6));
      explain = "나머지 도형은 아래에 있는 점의 개수가 같아요.";
      hint = "도형 아래의 점을 세어 봐요.";
    }
    const colours = rng.sample([0, 1, 2, 3], 2);
    const sizes = rng.sample([1, 2, 3, 4], 2);
    const figures = Array.from({ length: total }, (_, i) => ({
      ...(i === total - 1 ? other : shared),
      colour: colours[i % 2],
      size: sizes[Math.floor(i / 2) % 2]
    }));
    return { figures, explain, hint };
  }

  if (level === 3) {
    const cells = tileMotif(rng, rng.int(5, 7));
    const same = rotations(cells);
    const reflected = rotations(cells.map(([r, c]) => [r, -c]));
    const distinct = new Set([...same, ...reflected].map(value => JSON.stringify(value)));
    if (distinct.size !== 8) return null;
    const figures = [...same, rng.pick(reflected)].map(cells => ({ cells, colour: base.colour }));
    return {
      figures, explain: "네 도형은 돌리면 서로 겹쳐요. 나머지 하나는 거울에 비춘 모양이에요.",
      hint: "튀어나온 칸을 기준으로 도형을 돌려 보고 칸이 어느 쪽에 있는지 확인해 봐요."
    };
  }

  const polygons = rng.sample(Object.keys(sides), 5);
  const figures = polygons.map((shape, i) => {
    const edges = sides[shape];
    const count = level === 4 ? edges - 1 : rng.int(1, 6);
    const different = level === 4 && i === 4;
    return { ...base, shape, count: different ? rng.pick([count - 2, count + 2].filter(n => n >= 1 && n <= 6)) : count };
  });
  return {
    figures,
    explain: level === 4 ? "네 도형은 점의 개수가 변의 개수보다 1개 적어요. 하나만 그 차이가 달라요." : "",
    hint: level === 4 ? "각 도형의 변과 점을 세고, 두 개수의 차이를 비교해 봐요."
      : "변의 개수와 점의 개수를 더해서 짝수인지 홀수인지 살펴봐요."
  };
}

function propertiesFor(level) {
  if (level === 3) return [
    figure => rotationKey(figure.cells),
    figure => figure.cells.length,
    figure => figure.colour,
    figure => Math.max(...figure.cells.map(cell => cell[0])),
    figure => Math.max(...figure.cells.map(cell => cell[1]))
  ];
  const properties = ["shape", "fill", "size", "colour", "count"].map(key => figure => figure[key]);
  if (level <= 2) return properties;
  const counts = figure => [sides[figure.shape], figure.count];
  properties.push(
    figure => sides[figure.shape],
    figure => sides[figure.shape] % 2,
    figure => figure.count % 2,
    figure => Math.sign(counts(figure)[0] - counts(figure)[1]),
    figure => sides[figure.shape] - figure.count,
    figure => Math.abs(sides[figure.shape] - figure.count),
    figure => sides[figure.shape] + figure.count,
    figure => (sides[figure.shape] + figure.count) % 2
  );
  return properties;
}

function build(rng, level) {
  const candidate = makeFigures(rng, level);
  if (!candidate) return null;
  const { figures, hint } = candidate;
  let { explain } = candidate;
  const intended = level === 5
    ? oddIndices(figures, [figure => (sides[figure.shape] + figure.count) % 2])[0]
    : figures.length - 1;
  const possible = oddIndices(figures, propertiesFor(level));
  if (possible.length !== 1 || possible[0] !== intended ||
      new Set(figures.map(figure => JSON.stringify(figure))).size !== figures.length) return null;

  if (level === 5) {
    const common = figures.find((_, i) => i !== intended);
    const parity = (sides[common.shape] + common.count) % 2 ? "홀수" : "짝수";
    explain = `네 도형은 변의 개수와 점의 개수를 더하면 ${PZ.josa(parity, "이에요/예요")}.`;
  }
  const options = rng.shuffle(figures.map((_, i) => i));
  return {
    prompt: level <= 2 ? "나머지와 다른 도형을 고르세요." : "나머지 네 도형의 공통 규칙에서 벗어나는 하나를 고르세요.",
    figures, options, answer: intended, explain,
    hints: ["나머지 도형에서 똑같이 나타나는 특징이 있는지 찾아봐요.", hint]
  };
}

PZ.register({
  id: "odd_figure", zone: "figure", en: "Odd Figure", ko: "다른 하나 찾기",
  icon: "🔍", desc: "도형의 공통점을 찾고 다른 하나를 골라요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(PZ.rng("odd-fallback-" + level + (level === 5 ? "-5" : "-0")), level);
  },
  check(p, response) {
    return Number.isInteger(response) && response === p.answer;
  },
  render(el, p, ui) {
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: index => PZ.fig.card(p.figures[index], "pz-odd_figure-choice") });
    choices.classList.add("pz-odd_figure-options");
  }
});
})();

;
/* ==== types/odd_word_out.js ==== */
(() => {
"use strict";

const bands = [["A1"], ["A1", "A2"], ["A2"], ["B1", "A2"], ["B1", "B2"]];
const topics = {
  family: ["Family", "가족", "부모 조부모 형제 자매 친척"],
  body: ["Body", "몸", "신체 다리 팔꿈치"],
  food: ["Food", "음식", "식품 요리 고기 과일 채소"],
  home: ["Home", "집", "주택 가구 침실 거실 부엌"],
  school: ["School", "학교", "교실 수업 학급 교과"],
  jobs: ["Jobs", "직업", "직종"],
  transport: ["Transport", "교통", "차량 자동차 기차 운송"],
  animals: ["Animals", "동물", "짐승 가축 반려동물"],
  weather: ["Weather", "날씨", "기상 기후 강수"],
  clothes: ["Clothes", "옷", "의류 복장 의복"],
  sports: ["Sports", "운동", "스포츠 경기 체육"],
  music_art: ["Music & Art", "음악·미술", "음악 미술 악기 그림 조각상"],
  colors: ["Colors", "색깔", "색상 색채"],
  numbers: ["Numbers", "숫자", "수치 수량"],
  nature: ["Nature", "자연", "식물 나무 숲 산맥 해양"],
  technology: ["Technology", "기술", "전자 컴퓨터 기계 인터넷"]
};
// Common senses that can supply a competing category.
const ambiguous = new Set((
  "orange bat watch ring fly glass iron letter card fan cold chicken fish lamb turkey spring fall match bank " +
  "kid pet plant bass bark bear duck seal crane mole mouse jam date mint roll toast sole nail hand foot head " +
  "arm trunk drill coach pitcher club tie bow brush organ chip tablet board class table screen pool tank " +
  "plane train coach staff driver cap button boot sock track block race draft crop shell net cleat horn " +
  "cabinet monitor note scale drum bass clef mouse ram robin state switch pin collar fabric fleece " +
  "squash shuttle console server character root branch wave stream cloud star slide pupil shark turkey " +
  "ruler desk notebook book paper lab frame pen pencil printer fork dish yard cotton wool household " +
  "coach referee conductor sailor pilot cyclist athlete goalkeeper champ champion porter steward model " +
  "eight ball ice rock stone earth field grade goal score court stage picture film palette ivory amber " +
  "heart tongue bone shoulder cheek stomach spine tea egg water grain pepper honey menu recipe meal " +
  "ingredient flavor spice herb garnish poultry calorie uniform director captain officer career salary " +
  "occupation profession colleague patent faculty discipline concept criterion survey project report " +
  "research chapter summary diagram schedule formula geography habitat creature feather herd burrow prey " +
  "family weather music art sport sports color colour number food clothes job jobs school home animal nature technology body " +
  "heritage artifact upbringing generation motif hue interior offspring guardian textile attire seam median"
).split(/\s+/));
const closeTopics = [
  ["nature", "weather"], ["home", "school"], ["transport", "technology"], ["food", "animals"],
  ["music_art", "hobbies"], ["body", "animals"], ["nature", "animals"], ["school", "jobs"],
  ["sports", "jobs"], ["sports", "clothes"], ["sports", "transport"], ["school", "sports"],
  ["school", "technology"], ["school", "music_art"], ["music_art", "technology"], ["home", "technology"],
  ["family", "jobs"], ["food", "home"], ["food", "nature"], ["transport", "weather"],
  ["animals", "clothes"], ["animals", "family"], ["numbers", "school"], ["colors", "music_art"],
  ["jobs", "music_art"], ["jobs", "transport"], ["jobs", "food"], ["body", "clothes"], ["body", "food"]
];
const apart = (a, b) => a !== b && !closeTopics.some(pair => pair.includes(a) && pair.includes(b));
const topicWords = Object.entries(topics).map(([key, [, ko, more]]) => [key, [ko, ...more.split(" ")]]);
const fallback = [
  ["family", "mother:어머니 father:아버지 sister:언니 brother:형 cousin:사촌 uncle:삼촌 aunt:이모 nephew:조카"],
  ["food", "bread:빵 milk:우유 rice:쌀 soup:수프 lemon:레몬 tomato:토마토 potato:감자 yogurt:요구르트"],
  ["animals", "tiger:호랑이 zebra:얼룩말 rabbit:토끼 panda:판다 elephant:코끼리 giraffe:기린 penguin:펭귄 dolphin:돌고래"],
  ["clothes", "shirt:셔츠 skirt:치마 sweater:스웨터 jacket:재킷 scarf:목도리 glove:장갑 sandal:샌들 zipper:지퍼"],
  ["weather", "rain:비 snow:눈 wind:바람 thunder:천둥 fog:안개 storm:폭풍 lightning:번개 blizzard:눈보라"]
].flatMap(([topic, entries]) => entries.split(" ").map(entry => {
  const [w, ko] = entry.split(":");
  return { w, ko, topic, pos: "n" };
}));

function groupBy(entries, key) {
  const groups = new Map();
  for (const entry of entries) {
    if (!groups.has(entry[key])) groups.set(entry[key], []);
    groups.get(entry[key]).push(entry);
  }
  return groups;
}

function wordPools(entries, level) {
  const preferred = bands[level - 1];
  const near = bands.flatMap((group, index) => Math.abs(index + 1 - level) === 1 ? group : []);
  return [
    entries.filter(entry => preferred.includes(entry.lv)),
    entries.filter(entry => preferred.includes(entry.lv) || near.includes(entry.lv)),
    entries
  ];
}

function safeWords(entries) {
  const byWord = groupBy(entries.filter(entry => typeof entry?.w === "string" && /^[a-z]{3,10}$/.test(entry.w)), "w");
  return [...byWord.values()].flatMap(group => {
    const [entry] = group;
    const { w, pos, topic, ko } = entry;
    if (pos !== "n" || !Object.hasOwn(topics, topic) || ambiguous.has(w) || typeof ko !== "string" ||
        !ko.trim() || group.some(other => other.topic !== topic || other.pos !== pos) ||
        topicWords.some(([key, words]) => key !== topic && words.some(word => ko.includes(word)))) return [];
    return [entry];
  });
}

function topicGroups(rng, level, ctx, sizes) {
  const entries = safeWords(Array.isArray(ctx?.words) ? ctx.words : []);
  for (const pool of [...wordPools(entries, level), safeWords(fallback)]) {
    const byTopic = groupBy(pool, "topic");
    const keys = rng.shuffle([...byTopic.keys()]);
    const pick = (chosen) => {
      if (chosen.length === sizes.length) return chosen;
      for (const key of keys) {
        if (byTopic.get(key).length < sizes[chosen.length] || !chosen.every(other => apart(key, other))) continue;
        const group = pick([...chosen, key]);
        if (group) return group;
      }
      return null;
    };
    const selected = pick([]);
    if (!selected) continue;
    const groups = selected.map((topic, i) => ({
      topic, words: rng.sample(byTopic.get(topic), sizes[i]).map(({ w, ko }) => ({ w, ko }))
    }));
    const words = groups.flatMap(group => group.words.map(({ w }) => w));
    if (new Set(words).size === words.length) return groups;
  }
  return null;
}

// Both topic types use this filter, and all four procedural types use the same CEFR pools.
PZ.moreWord = { topics, topicGroups, wordPools };

PZ.register({
  id: "odd_word_out", zone: "word", ko: "다른 단어 찾기", en: "Odd One Out", icon: "🦩",
  desc: "다른 분류에 속하는 영어 낱말을 골라요",
  generate(rng, level, ctx) {
    const [common, other] = topicGroups(rng, level, ctx, [level >= 4 ? 4 : 3, 1]);
    const words = common.words.map(({ w }) => w);
    const answer = other.words[0].w;
    const topic = topics[common.topic][1], oddTopic = topics[other.topic][1];
    return {
      prompt: "나머지 낱말과 분류가 다른 낱말을 골라요.",
      answer, options: rng.shuffle([...words, answer]),
      meanings: Object.fromEntries([...common.words, ...other.words].map(({ w, ko }) => [w, ko])),
      explain: `‘${topic}’ 낱말: ${words.join(", ")} · ${answer}만 ‘${oddTopic}’ 낱말이에요.`,
      hints: ["낱말마다 우리말 뜻을 보고 공통점을 찾아봐요.", `나머지 낱말의 공통점은 ${PZ.josa(`‘${topic}’`, "이에요/예요")}.`]
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    const labels = [];
    const choices = ui.choices(p.options, { render(word) {
      const label = h("small", { class: "pz-odd_word_out-meaning", hidden: "", text: p.meanings[word], lang: "ko" });
      labels.push(label);
      return h("span", { class: "pz-odd_word_out-word" }, [h("span", { lang: "en", text: word }), label]);
    } });
    const show = () => labels.forEach(label => { label.hidden = false; });
    ui.onHint(k => { if (k === 0) show(); });
    ui.onReveal(show);
    choices.addEventListener("click", () => { if (ui.locked) show(); });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/ordering.js ==== */
(() => {
"use strict";

function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  return [item.title, item.explain].every(hasText) && textList(item.items, 4) && distinct(item.items);
}
const list = (level, ctx) => PZ.moreBank.items("order", level, ctx, usable);

PZ.register({
  id: "ordering", zone: "quiz", ko: "순서대로", en: "In Order", icon: "📶",
  desc: "영어로 된 항목을 알맞은 순서로 놓아요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, entries = list(level, ctx);
    if (!entries.length) return bank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const answer = item.items.map(bank.text);
    const tiles = rng.shuffle(answer);
    if (PZ.eq(tiles, answer)) tiles.push(tiles.shift());
    return {
      itemId: item.id, answer, tiles, title: item.title, korean: bank.text(item.title_ko),
      meanings: answer.map((_, i) => bank.text(Array.isArray(item.items_ko) ? item.items_ko[i] : "")),
      values: answer.map((_, i) => {
        const value = Array.isArray(item.values) ? item.values[i] : "";
        return typeof value === "number" && Number.isFinite(value) ? String(value) : bank.text(value);
      }),
      prompt: "항목을 누르면 다음 빈칸에 들어가요. 칸을 누르면 항목을 다시 뺄 수 있어요.",
      explain: item.explain,
      hints: ["항목의 우리말 뜻을 살펴봐요.", "맨 앞에 올 항목을 첫째 칸에 놓아 둘게요."]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h;
    const placed = p.answer.map(() => null);
    let meanings = false, fixed = false;
    const rack = h("div", { class: "pz-ordering-rack", role: "group", "aria-label": "순서를 정할 항목" });
    const set = h("ol", { class: "pz-ordering-slots", "aria-label": "순서 칸" });
    function label(item, value = "") {
      const translation = p.meanings[p.answer.indexOf(item)];
      return [
        h("span", { lang: "en", text: item }),
        meanings && translation ? h("small", { class: "pz-ordering-meaning", lang: "ko", text: translation }) : null,
        value ? h("small", { class: "pz-ordering-value", text: value }) : null
      ].filter(Boolean);
    }
    const tiles = p.tiles.map(item => h("button", {
      type: "button", class: "pz-ordering-tile", onclick() {
        const next = placed.indexOf(null);
        if (ui.locked || next < 0 || placed.includes(item)) return;
        placed[next] = item;
        paint();
      }
    }));
    const slots = placed.map((_, i) => h("button", {
      type: "button", class: "pz-ordering-slot", onclick() {
        if (ui.locked || (fixed && i === 0)) return;
        placed[i] = null;
        paint();
      }
    }));
    slots.forEach((slot, i) => set.append(h("li", { class: "pz-ordering-row" }, [
      h("span", { class: "pz-ordering-number", text: i + 1 }), slot
    ])));
    const confirm = ui.button("확인", () => {
      if (ui.locked || placed.includes(null)) return;
      const response = placed.slice();
      if (PZ.eq(response, p.answer)) reveal();
      ui.submit(response);
    }, "pz-ordering-confirm");
    function paint(graded = false) {
      tiles.forEach((tile, i) => {
        tile.hidden = placed.includes(p.tiles[i]);
        tile.replaceChildren(...label(p.tiles[i]));
        tile.disabled = graded;
      });
      slots.forEach((slot, i) => {
        const item = placed[i];
        slot.replaceChildren(...(item ? label(item, graded ? p.values[i] : "") : ["빈칸"]));
        slot.disabled = graded || !item || (fixed && i === 0);
        slot.dataset.state = graded || (fixed && i === 0) ? "ok" : "";
        slot.setAttribute("aria-label", graded ? [item, p.meanings[i], p.values[i]].filter(Boolean).join(", ") :
          `${i + 1}번째 칸${item ? `, ${item} 빼기` : ""}`);
      });
      confirm.disabled = graded || placed.includes(null);
    }
    function reveal() {
      meanings = true;
      placed.splice(0, placed.length, ...p.answer);
      paint(true);
    }
    rack.append(...tiles);
    el.append(h("p", { class: "pz-ordering-title", lang: "en", text: p.title }), rack, set);
    ui.koHelp(p.korean);
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        fixed = true;
        const from = placed.indexOf(p.answer[0]);
        if (from > 0) placed[from] = placed[0];
        placed[0] = p.answer[0];
      }
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) { return !p.unavailable && Array.isArray(response) && PZ.eq(response, p.answer); },
  wrong(p) { return p.unavailable ? null : p.tiles; }
});
})();

;
/* ==== types/pair_match.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const asymmetric = eye.ICONS.filter(icon => !icon.sym);

function pairs(tiles) {
  const found = [];
  const seen = new Map();
  tiles.forEach((value, index) => {
    const key = eye.itemKey(value);
    const earlier = seen.get(key) || [];
    for (const first of earlier) found.push([first, index]);
    earlier.push(index);
    seen.set(key, earlier);
  });
  return found;
}

function build(rng, level, safe) {
  const [rows, cols] = [[3, 3], [3, 4], [4, 4], [4, 5], [5, 5]][level - 1];
  const source = safe ? eye.byId.fish : rng.pick(level >= 4 ? asymmetric : eye.ICONS);
  const twin = eye.item(source.id, rng.int(1, 8),
    level === 5 ? rng.pick([0, 90, 180, 270]) : 0, level === 5 && rng.chance(0.5));
  const colorDecoys = (level <= 2 ? eye.contrastColors(twin.c) : eye.COLORS.map(color => color.id))
    .filter(color => color !== twin.c).map(c => ({ ...twin, c }));
  const near = rng.sample(colorDecoys, [0, 1, 5, 5, 7][level - 1]);
  if (level >= 4) {
    const turns = rng.sample([90, 180, 270], level === 5 ? 3 : 2);
    near.push(...turns.map(turn => ({ ...twin, r: (twin.r + turn) % 360 })), { ...twin, f: !twin.f });
  }
  const others = rng.sample(eye.ICONS.filter(icon => icon.id !== twin.i), rows * cols - near.length - 2);
  const decoys = others.map(icon => level === 5 ? { ...twin, i: icon.id } : eye.item(icon.id, rng.int(1, 8)));
  const tiles = rng.shuffle([twin, { ...twin }, ...near, ...decoys]);
  const matches = pairs(tiles);
  if (matches.length !== 1 || tiles.length !== rows * cols) return null;
  return {
    rows, cols, tiles, answer: matches[0],
    prompt: "똑같은 그림 두 칸을 골라요.",
    hints: ["같은 모양끼리 먼저 모아 생각해 봐요.",
      level >= 4 ? "색이 같아도 그림이 향하는 방향을 확인해 봐요." : "모양이 같다면 색도 비교해 봐요."],
    explain: `두 그림은 모두 ${source.en}(${source.ko})이고 색과 방향도 같아요.`
  };
}

PZ.register({
  id: "pair_match", zone: "eye", ko: "짝 찾기", en: "Find the Twins", icon: "👯",
  desc: "모양과 색, 방향이 같은 두 그림을 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "pair_match", build); },
  check(p, response) { return eye.sameIndices(p.answer, response); },
  wrong(p) { return [p.answer[0], p.tiles.findIndex((_, i) => !p.answer.includes(i))].sort((a, b) => a - b); },
  render(el, p, ui) {
    const tiles = p.tiles.map((value, i) => eye.tile(eye.card(value), eye.itemLabel(value), () => toggle(i)));
    const toggle = eye.selection(ui, tiles, p.answer, { limit: 2, count: 2 });
    el.append(eye.grid(p.cols, tiles));
  }
});
})();

;
/* ==== types/proverb.js ==== */
(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function blankPattern(word) {
  const literal = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${literal}\\b`);
}

function usable(item) {
  if (!item || !Number.isInteger(item.lv) || item.lv < 1 || item.lv > 5 ||
      ![item.id, item.en, item.blank, item.ko, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  const options = [item.blank, ...item.wrong].map(text => text.trim());
  return options.every(text => !/\s/.test(text)) && new Set(options).size === 4 && blankPattern(options[0]).test(item.en);
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.proverb;
  const all = Array.isArray(bank) ? bank.filter(usable) : [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    const list = all.filter(item => item.lv === lv);
    if (list.length) return { list, all };
  }
  return { list: [], all };
}

PZ.register({
  id: "proverb", zone: "wit", ko: "영어 속담", en: "Proverbs", icon: "📜",
  desc: "영어 속담을 완성하거나 뜻을 골라요",
  bankSize(level, ctx) { return items(level, ctx).list.length; },
  generate(rng, level, ctx) {
    const { list, all } = items(level, ctx);
    if (!list.length) throw new Error("bank proverb is empty");
    const item = PZ.bankPick(list, ctx);
    const meaning = item.ko.trim();
    const same = PZ.uniq(list.map(other => other.ko.trim())).filter(text => text !== meaning);
    const elsewhere = PZ.uniq(all.map(other => other.ko.trim())).filter(text => text !== meaning && !same.includes(text));

    if (rng.chance(0.5) || same.length + elsewhere.length < 3) {
      const answer = item.blank.trim();
      const letter = answer[0].toUpperCase();
      return {
        itemId: item.id, mode: "blank", proverb: item.en.replace(blankPattern(answer), "____"), korean: meaning,
        prompt: "빈칸에 들어갈 단어를 골라 영어 속담을 완성해요.",
        answer, options: rng.shuffle([answer, ...item.wrong.map(text => text.trim())]),
        explain: `${item.explain} (뜻: ${meaning})`,
        hints: ["뜻을 먼저 떠올려 봐요. 우리말 보기를 눌러도 좋아요.", `답은 ${PZ.josa(letter, "으로/로")} 시작해요.`]
      };
    }

    // 보기는 모두 ' · ' 앞의 짧은 뜻만 써요. 정답만 짧거나 길어서 티가 나지 않게 해요.
    const short = text => text.split(" · ", 1)[0].trim();
    const answer = short(meaning);
    const pool = PZ.uniq(same.map(short)).filter(text => text !== answer);
    const far = PZ.uniq(elsewhere.map(short)).filter(text => text !== answer && !pool.includes(text));
    // 길이가 비슷한 보기 6개 가운데 3개를 골라요 (정답만 유난히 길거나 짧지 않게).
    const near = list => list.slice().sort((x, y) => Math.abs(x.length - answer.length) - Math.abs(y.length - answer.length)).slice(0, 6);
    const wrong = rng.sample(near(pool), 3);
    if (wrong.length < 3) wrong.push(...rng.sample(near(far), 3 - wrong.length));
    const shortWrong = wrong[0];
    return {
      itemId: item.id, mode: "meaning", proverb: item.en,
      prompt: "영어 속담의 뜻을 골라요.",
      answer, options: rng.shuffle([answer, ...wrong]), explain: `${item.explain} (${item.en} = ${meaning})`,
      hints: ["속담 속 낱말이 무엇을 빗대는지 생각해 봐요.", `${PZ.josa(`‘${shortWrong}’`, "은/는")} 답이 아니에요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-proverb-question", lang: "en", text: p.proverb }));
    const blank = p.mode === "blank";
    if (blank) ui.koHelp(p.korean);
    ui.choices(p.options, {
      cols: blank ? 2 : 1,
      render: text => PZ.h("span", { class: "pz-proverb-option", lang: blank ? "en" : "ko", text })
    });
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();

;
/* ==== types/pun.js ==== */
(() => {
"use strict";

const key = value => value.trim().toLowerCase().replace(/[^a-z0-9\s]/g, "");
const tokens = value => (value.match(/\S+/g) || []).map(label => ({ label, key: key(label) }));
const phraseWords = value => tokens(value).map(token => token.key).filter(Boolean);
const optionKey = value => PZ.norm(value).replace(/[.!?]+$/, "");
function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  if (![item.setup, item.punch, item.pun, item.m1, item.m2, item.explain].every(hasText) ||
      !textList(item.wrong, 3) || !distinct([item.punch, ...item.wrong].map(optionKey)) ||
      !distinct([item.m1, item.m2])) return false;
  const punch = phraseWords(item.punch), phrase = phraseWords(item.pun);
  return phrase.length > 0 && punch.some((_, i) => phrase.every((word, j) => word === punch[i + j]));
}
const list = (level, ctx) => PZ.moreBank.items("pun", level, ctx, usable);

PZ.register({
  id: "pun", zone: "wit", ko: "말장난", en: "Pun Fun", icon: "🥁",
  desc: "두 가지 뜻이나 비슷한 소리로 만든 농담을 풀어요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, entries = list(level, ctx);
    if (!entries.length) return bank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const phrase = phraseWords(item.pun);
    const words = tokens(item.punch);
    const matches = words.filter(token => phrase.includes(token.key));
    // Every clickable occurrence is a possible answer. Use punchline mode if more than one could win.
    const spot = level >= 2 && matches.length === 1 && words.some(token => token.key && token.key !== matches[0].key) &&
      rng.chance(0.4);
    const answer = spot ? matches[0].key : item.punch.trim();
    const korean = [bank.text(item.setup_ko), spot ? bank.text(item.punch_ko) : ""].filter(Boolean).join(" / ");
    const wrong = item.wrong.map(bank.text);
    return {
      itemId: item.id, mode: spot ? "spot" : "punchline", answer, korean,
      setup: item.setup, punch: item.punch, pun: item.pun, meanings: [item.m1, item.m2], words,
      ...(spot ? {} : { options: rng.shuffle([answer, ...wrong]) }),
      prompt: spot ? "답에서 말장난을 만드는 낱말을 눌러요." : "질문을 읽고 말장난이 되는 대답을 골라요.",
      explain: item.explain,
      hints: spot
        ? ["소리나 뜻이 두 가지인 낱말을 찾아봐요.", `그 낱말의 뜻 하나는 ${PZ.josa(`‘${item.m1}’`, "이에요/예요")}.`]
        : ["답 속 한 낱말이 두 가지 뜻으로 쓰여요.", `${PZ.josa(`‘${rng.pick(wrong)}’`, "은/는")} 그냥 평범한 대답이에요.`]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h, spot = p.mode === "spot";
    const chips = [];
    el.append(h("div", { class: "pz-pun-bubble" }, [
      h("p", { class: "pz-pun-setup", lang: "en", text: p.setup })
    ]));
    el.append(h("p", {
      class: "pz-pun-instruction", lang: "en",
      text: spot ? "Tap the word that makes the joke!" : "Which answer is the joke?"
    }));
    function reveal(correct) {
      chips.forEach(({ token, chip }) => {
        chip.disabled = true;
        if (token.key === p.answer) chip.classList.add("pz-pun-found");
      });
      el.append(h("section", { class: "pz-pun-reveal" }, [
        h("h3", { text: "왜 웃길까?" }),
        h("p", { class: "pz-pun-key", lang: "en", text: p.pun }),
        h("div", { class: "pz-pun-meanings" }, p.meanings.map((meaning, i) =>
          h("p", { class: "pz-pun-meaning", text: `${["①", "②"][i]} ${meaning}` }))),
        h("p", { text: p.explain }),
        correct ? h("p", { class: "pz-pun-drum", lang: "en", text: "🥁 Ba-dum-tss!" }) : null
      ]));
    }
    ui.koHelp(p.korean);
    if (spot) {
      el.append(h("div", { class: "pz-pun-tokens", role: "group", "aria-label": "말장난이 들어 있는 답" },
        p.words.map(token => {
          if (!token.key) return h("span", { lang: "en", text: token.label });
          const chip = h("button", { type: "button", class: "pz-pun-chip", lang: "en", text: token.label, onclick() {
            if (ui.locked) return;
            chip.classList.add("pz-pun-picked");
            if (token.key === p.answer) reveal(true);
            ui.submit(token.key);
          } });
          chips.push({ token, chip });
          return chip;
        })));
      ui.onReveal(() => reveal(false));
    } else {
      const wrap = ui.choices(p.options, {
        cols: 1,
        render: value => h("span", { class: "pz-pun-option", lang: "en", text: value })
      });
      PZ.moreBank.afterChoice(wrap, ui, reveal);
    }
  },
  check(p, response) {
    return !p.unavailable && typeof response === "string" &&
      (p.mode === "spot" ? key(response) === p.answer : response === p.answer);
  }
});
})();

;
/* ==== types/quiz_choice.js ==== */
(() => {
"use strict";

const topics = {
  space: "우주", earth: "지구", science: "과학", animals: "동물", plants: "식물",
  human_body: "우리 몸", food_health: "음식·건강", geography: "세계 지리", korea: "한국",
  world_culture: "세계 문화", history: "역사", inventions: "발명", sports: "스포츠",
  arts_music: "예술·음악", language: "영어 낱말", math: "수학"
};
const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.q, item.q_ko, item.a, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.mcq;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && usable(item));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "quiz_choice", zone: "quiz", ko: "상식 퀴즈", en: "Trivia Quiz", icon: "❓",
  desc: "영어로 읽고 교과 상식에 도전해요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank mcq is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    const topic = Object.hasOwn(topics, item.topic) ? topics[item.topic] : "상식";
    return {
      itemId: item.id, question: item.q, korean: item.q_ko,
      prompt: "영어 질문을 읽고 알맞은 답을 고르세요.",
      answer, options: rng.shuffle([answer, ...wrong]), explain: item.explain,
      hints: [`주제는 ‘${topic}’이에요.`, `${PZ.josa(`‘${wrong[0]}’`, "은/는")} 답이 아니에요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-quiz_choice-question", lang: "en", text: p.question }));
    ui.koHelp(p.korean);
    const choices = ui.choices(p.options, {
      cols: 2,
      render: text => PZ.h("span", { class: "pz-quiz_choice-option", lang: "en", text })
    });
    if (p.options.some(text => text.length > 22)) choices.classList.add("pz-quiz_choice-long");
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();

;
/* ==== types/quiz_match.js ==== */
(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.title, item.title_ko, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.pairs) || item.pairs.length !== 4) return false;
  const pairs = [...item.pairs];
  if (!pairs.every(pair => Array.isArray(pair) && pair.length === 2 && [...pair].every(hasText))) return false;
  return [0, 1].every(side => new Set(pairs.map(pair => pair[side].trim())).size === 4);
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.match;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && usable(item));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "quiz_match", zone: "quiz", ko: "짝짓기", en: "Matching", icon: "🔗",
  desc: "서로 어울리는 영어 낱말을 이어요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank match is empty");
    const item = PZ.bankPick(list, ctx);
    const pairs = item.pairs.map(([left, right]) => [left.trim(), right.trim()]);
    const pairHints = pairs.slice(0, 2).map(([left, right]) =>
      `‘${left}’의 짝은 ${PZ.josa(`‘${right}’`, "이에요/예요")}.`);
    return {
      itemId: item.id, title: item.title, korean: item.title_ko,
      prompt: "왼쪽과 오른쪽에서 하나씩 골라 짝을 이어요.",
      left: rng.shuffle(pairs.map(([left]) => left)),
      right: rng.shuffle(pairs.map(([, right]) => right)),
      answer: Object.fromEntries(pairs), explain: item.explain,
      hints: ["확실히 아는 짝부터 이어 보세요.", ...pairHints]
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    let selected = null;
    const links = new Map();
    const badges = [1, 2, 3, 4];
    const leftCards = new Map();
    const rightCards = new Map();

    function paintCard(card, link, active, graded, correct) {
      card.button.disabled = graded;
      card.button.setAttribute("aria-pressed", String(active || !!link));
      card.button.classList.toggle("pz-quiz_match-selected", active);
      if (link) card.button.dataset.link = link.number;
      else delete card.button.dataset.link;
      if (graded) card.button.dataset.result = correct ? "ok" : "no";
      card.badge.hidden = !link;
      card.badge.textContent = link ? String(link.number) : "";
      if (graded && link) card.badge.textContent += correct ? "✓" : "✕";
    }

    function paint(graded = false) {
      for (const [left, card] of leftCards) {
        paintCard(card, links.get(left), selected === left, graded, links.get(left)?.right === p.answer[left]);
      }
      for (const [right, card] of rightCards) {
        const owner = [...links].find(([, link]) => link.right === right);
        paintCard(card, owner?.[1], false, graded, owner && p.answer[owner[0]] === right);
      }
      confirm.disabled = graded || links.size !== p.left.length;
    }

    function chooseLeft(left) {
      if (ui.locked) return;
      if (!links.delete(left)) selected = selected === left ? null : left;
      paint();
    }

    function chooseRight(right) {
      if (ui.locked) return;
      const owner = [...links].find(([, link]) => link.right === right);
      if (owner) links.delete(owner[0]);
      else if (selected !== null) {
        const used = [...links.values()].map(link => link.number);
        links.set(selected, { right, number: badges.find(number => !used.includes(number)) });
        selected = null;
      }
      paint();
    }

    function column(values, cards, choose) {
      return h("div", { class: "pz-quiz_match-column" }, values.map(value => {
        const badge = h("span", { class: "pz-quiz_match-badge", hidden: "" });
        const button = h("button", {
          type: "button", class: "pz-quiz_match-card", "aria-pressed": "false", onclick: () => choose(value)
        }, [h("span", { class: "pz-quiz_match-text", lang: "en", text: value }), badge]);
        cards.set(value, { button, badge });
        return button;
      }));
    }

    const confirm = ui.button("확인", () => {
      if (ui.locked || links.size !== p.left.length) return;
      const response = Object.fromEntries(p.left.map(left => [left, links.get(left).right]));
      paint(true);
      ui.submit(response);
    }, "pz-quiz_match-confirm");
    confirm.disabled = true;

    el.append(
      h("p", { class: "pz-quiz_match-question", lang: "en", text: p.title }),
      h("div", { class: "pz-quiz_match-columns" }, [
        column(p.left, leftCards, chooseLeft), column(p.right, rightCards, chooseRight)
      ])
    );
    ui.koHelp(p.korean);
    ui.onReveal(answer => {
      el.appendChild(h("div", { class: "pz-quiz_match-reveal" }, [
        h("p", { class: "pz-quiz_match-reveal-title", text: "올바른 짝" }),
        h("ul", { class: "pz-quiz_match-pairs" }, p.left.map(left =>
          h("li", { class: "pz-quiz_match-pair", lang: "en" }, [
            h("span", { text: left }), h("span", { "aria-hidden": "true", text: "↔" }), h("span", { text: answer[left] })
          ])))
      ]));
    });
  },
  check(p, response) {
    return response !== null && typeof response === "object" && !Array.isArray(response) &&
      Object.keys(response).length === p.left.length &&
      p.left.every(left => Object.hasOwn(response, left) && response[left] === p.answer[left]);
  },
  wrong(p) {
    const [first, second] = p.left;
    return { ...p.answer, [first]: p.answer[second], [second]: p.answer[first] };
  }
});
})();

;
/* ==== types/quiz_ox.js ==== */
(() => {
"use strict";

const topics = {
  space: "우주", earth: "지구", science: "과학", animals: "동물", plants: "식물",
  human_body: "우리 몸", food_health: "음식·건강", geography: "세계 지리", korea: "한국",
  world_culture: "세계 문화", history: "역사", inventions: "발명", sports: "스포츠",
  arts_music: "예술·음악", language: "영어 낱말", math: "수학"
};
const hasText = value => typeof value === "string" && value.trim() !== "";

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.tf;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && typeof item.a === "boolean" &&
      [item.id, item.s, item.s_ko, item.explain].every(hasText));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "quiz_ox", zone: "quiz", ko: "O/X 퀴즈", en: "True or False", icon: "⭕",
  desc: "영어로 읽고 사실인지 판단해요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank tf is empty");
    const item = PZ.bankPick(list, ctx);
    const topic = Object.hasOwn(topics, item.topic) ? topics[item.topic] : "상식";
    return {
      itemId: item.id, statement: item.s, korean: item.s_ko,
      prompt: "영어 문장을 읽고 맞으면 O, 틀리면 X를 고르세요.",
      answer: item.a, options: [true, false], explain: item.explain,
      hints: [`‘${topic}’에 관한 문장이에요. 핵심 단어에 밑줄을 긋듯 읽어 봐요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-quiz_ox-question", lang: "en", text: p.statement }));
    ui.koHelp(p.korean);
    ui.choices(p.options, {
      cols: 2,
      render: value => PZ.h("span", { class: "pz-quiz_ox-option" }, [
        value ? "⭕ " : "❌ ", PZ.h("span", { lang: "en", text: value ? "True" : "False" }),
        value ? " (맞아요)" : " (틀려요)"
      ])
    });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/riddle.js ==== */
(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.q, item.q_ko, item.a, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.riddle;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && usable(item));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "riddle", zone: "wit", ko: "수수께끼", en: "Riddles", icon: "🤔",
  desc: "영어 낱말의 여러 뜻과 말장난을 찾아요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank riddle is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    const letter = answer[0].toUpperCase();
    return {
      itemId: item.id, question: item.q, korean: item.q_ko,
      prompt: "영어 수수께끼를 읽고 답을 골라요.",
      answer, options: rng.shuffle([answer, ...wrong]), explain: item.explain,
      hints: ["말장난이나 단어의 다른 뜻을 생각해 봐요.",
        `${PZ.josa(`‘${wrong[0]}’`, "은/는")} 답이 아니에요.`,
        `답은 ${PZ.josa(letter, "으로/로")} 시작해요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-riddle-question", lang: "en", text: p.question }));
    ui.koHelp(p.korean);
    ui.choices(p.options, {
      cols: 2, render: text => PZ.h("span", { class: "pz-riddle-option", lang: "en", text })
    });
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();

;
/* ==== types/same_picture.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const differences = (a, b) => eye.indices(a).filter(i => !eye.sameItem(a[i], b[i]));
const signature = picture => picture.map(eye.itemKey).join("|");

function oneChange(target, picture) {
  const changed = differences(target, picture);
  if (changed.length === 1) return true;
  if (changed.length !== 2) return false;
  const [a, b] = changed;
  return eye.sameItem(target[a], picture[b]) && eye.sameItem(target[b], picture[a]);
}

function build(rng, level, safe) {
  const [cols, rows, n] = [[2, 2, 3], [3, 2, 4], [3, 2, 5], [3, 3, 5], [3, 3, 6]][level - 1];
  const icons = rng.sample(eye.ICONS, n);
  if (level >= 4 && (safe || !icons.some(icon => !icon.sym))) {
    icons[0] = eye.ICONS.find(icon => !icon.sym && !icons.includes(icon));
  }
  const target = rng.shuffle([
    ...icons.map(icon => eye.item(icon.id, rng.int(1, 8),
      level >= 3 && icon.period === 360 ? rng.pick(level >= 4 ? [0, 90, 180, 270] : [0, 0, 90]) : 0,
      level >= 4 && !icon.sym && rng.chance(level === 5 ? 0.5 : 0.25))),
    ...Array(cols * rows - n).fill(null)
  ]);
  const occupied = eye.indices(target).filter(i => target[i]);
  const spare = eye.ICONS.filter(icon => !icons.includes(icon));
  const at = (i, value) => target.map((old, j) => j === i ? value : old);
  const groups = {
    icon: occupied.map(i => at(i, { ...target[i], i: rng.pick(spare).id })),
    color: occupied.map(i => at(i, { ...target[i], c: rng.pick(eye.contrastColors(target[i].c)) })),
    missing: occupied.map(i => at(i, null)),
    swap: occupied.flatMap((a, i) => occupied.slice(i + 1).map(b =>
      target.map((value, j) => j === a ? target[b] : j === b ? target[a] : value))),
    mirror: occupied.filter(i => !eye.byId[target[i].i].sym).map(i => at(i, { ...target[i], f: !target[i].f }))
  };
  const kinds = level === 1 ? ["icon", "color", "missing"]
    : level <= 3 ? rng.sample(["icon", "color", "swap", "missing"], 3)
    : ["icon", "color", "swap", "mirror", "missing"];
  const pictures = rng.shuffle([target, ...kinds.map(kind => rng.pick(groups[kind]))]);
  if (pictures.some(picture => !picture)) return null;
  const options = eye.indices(pictures);
  const matches = options.filter(i => differences(target, pictures[i]).length === 0);
  if (matches.length !== 1 || new Set(pictures.map(signature)).size !== pictures.length ||
      pictures.some((picture, i) => i !== matches[0] && !oneChange(target, picture))) return null;
  const example = eye.byId[target[occupied[0]].i];
  return {
    cols, rows, target, pictures, options, answer: matches[0],
    prompt: "위 그림과 똑같은 그림을 골라요.",
    hints: ["위에서 아래로 한 칸씩 비교해 봐요.",
      level >= 4 ? "같은 모양이라도 좌우가 바뀌었는지, 빈 자리까지 같은지 살펴봐요."
        : "그림의 종류, 색, 자리가 모두 같은지 살펴봐요."],
    explain: `${example.en}(${example.ko}) 그림을 포함해 모든 그림의 자리, 색, 방향이 같아요. 빈 자리도 같아요.`
  };
}

function draw(p, picture, cls) {
  const cell = 100;
  const width = p.cols * cell;
  const height = p.rows * cell;
  const kids = [PZ.svg("rect", { x: 2, y: 2, width: width - 4, height: height - 4, rx: 15, class: "pz-same_picture-frame" })];
  picture.forEach((value, i) => {
    const x = i % p.cols * cell;
    const y = Math.floor(i / p.cols) * cell;
    kids.push(PZ.svg("rect", { x: x + 7, y: y + 7, width: 86, height: 86, rx: 10, class: "pz-same_picture-slot" }));
    if (value) kids.push(eye.drawItem(value, { x: x + 50, y: y + 50, size: 90 }));
  });
  return eye.svg(width, height, kids, cls);
}

const label = picture => picture.map(value => value ? eye.itemLabel(value) : "빈 칸").join(" / ");

PZ.register({
  id: "same_picture", zone: "eye", ko: "같은 그림 찾기", en: "Same Picture", icon: "🖼️",
  desc: "그림의 색과 자리까지 같은 보기를 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "same_picture", build); },
  check(p, response) { return p.options.includes(response) && differences(p.target, p.pictures[response]).length === 0; },
  render(el, p, ui) {
    const target = draw(p, p.target, "pz-same_picture-target");
    target.removeAttribute("aria-hidden");
    target.setAttribute("role", "img");
    target.setAttribute("aria-label", label(p.target));
    el.append(target);
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: index => draw(p, p.pictures[index], "pz-same_picture-choice") });
    choices.classList.add("pz-same_picture-options");
    Array.from(choices.children).forEach((button, i) =>
      button.setAttribute("aria-label", `${"ABCDEF"[i]}. ${label(p.pictures[p.options[i]])}`));
  }
});
})();

;
/* ==== types/shadow_match.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const width = 120;
const middle = width / 2;
const resolution = 40;
const minimumDifference = Math.ceil(resolution ** 2 * 0.03);
const singleIcons = ["fish", "key", "umbrella", "cup", "boat", "snail", "sock", "teapot", "flag"];
const compounds = [
  [["boat", 62, 72, 93], ["flag", 72, 36, 57], ["leaf", 36, 74, 42]],
  [["leaf", 57, 80, 93], ["snail", 68, 51, 68], ["flower", 50, 50, 53]],
  [["rocket", 64, 51, 94], ["cloud", 47, 81, 59], ["star", 87, 38, 36]],
  [["umbrella", 57, 55, 90], ["balloon", 81, 54, 68], ["gift", 61, 81, 53]],
  [["kite", 57, 53, 92], ["flag", 75, 70, 61], ["star", 40, 35, 33]]
];
const blocks = [
  [["block", 49, 66, 78], ["block", 77, 37, 51], ["block", 83, 78, 56]],
  [["block", 66, 63, 82], ["block", 42, 36, 44], ["block", 38, 82, 53]],
  [["block", 61, 57, 76], ["block", 37, 83, 53], ["block", 80, 84, 58]]
];

function transform(parts, turn, mirror) {
  const angle = turn * Math.PI / 180;
  const cos = Math.round(Math.cos(angle));
  const sin = Math.round(Math.sin(angle));
  return parts.map(part => {
    const x = (part.x - middle) * (mirror ? -1 : 1);
    const y = part.y - middle;
    return { ...part, x: middle + x * cos - y * sin, y: middle + x * sin + y * cos,
      r: (turn + (mirror ? -part.r : part.r) + 360) % 360, f: mirror ? !part.f : part.f };
  });
}

function raster(parts) {
  const mask = new Uint8Array(resolution ** 2);
  const step = width / resolution;
  for (const part of parts) {
    const angle = part.r * Math.PI / 180;
    const cos = Math.cos(angle) * 100 / part.size;
    const sin = Math.sin(angle) * 100 / part.size;
    const flip = part.f ? -1 : 1;
    const extent = part.size * 0.72;
    const start = coordinate => Math.max(0, Math.floor((coordinate - extent) / step));
    const end = coordinate => Math.min(resolution, Math.ceil((coordinate + extent) / step));
    const left = start(part.x);
    const right = end(part.x);
    for (let row = start(part.y); row < end(part.y); row++) {
      const dy = (row + 0.5) * step - part.y;
      for (let col = left; col < right; col++) {
        const index = row * resolution + col;
        if (mask[index]) continue;
        const dx = (col + 0.5) * step - part.x;
        const x = 50 + (dx * cos + dy * sin) * flip;
        const y = 50 - dx * sin + dy * cos;
        if (x < 0 || x > 100 || y < 0 || y > 100) continue;
        if (part.i === "block" ? x >= 11 && x <= 89 && y >= 11 && y <= 89 : eye.contains(part.i, x, y)) mask[index] = 1;
      }
    }
  }
  return mask;
}

function separated(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && ++different >= minimumDifference) return true;
  }
  return false;
}

function connectedMask(parts) {
  const masks = parts.map(part => raster([part]));
  const union = masks.shift();
  while (masks.length) {
    const index = masks.findIndex(mask => {
      let shared = 0;
      return mask.some((value, i) => value && union[i] && ++shared >= 4);
    });
    if (index === -1) return null;
    const [part] = masks.splice(index, 1);
    part.forEach((value, i) => { union[i] |= value; });
  }
  return union;
}

function build(rng, level, safe) {
  let recipe;
  if (level <= 2) recipe = [[safe ? "fish" : rng.pick(singleIcons), middle, middle, rng.int(96, 110)]];
  else if (level >= 4 && rng.chance(0.45) && !safe) recipe = rng.pick(blocks);
  else recipe = safe ? compounds[1] : rng.pick(compounds);
  const parts = recipe.map(([i, x, y, size]) => ({ i, x, y, size, c: rng.int(1, 8), r: 0, f: false }));
  const oriented = safe ? parts : transform(parts, level === 1 ? 0 : rng.pick([0, 90, 180, 270]), rng.chance(0.5));
  const source = oriented.slice(0, level === 5 ? 3 : 2);
  const sourceMask = connectedMask(source);
  if (!sourceMask) return null;
  const turned = [[0, true], [90, false], [180, false], [270, false], [180, true], [90, true], [270, true]]
    .map(([turn, mirror]) => transform(source, turn, mirror));
  const details = source.flatMap((part, i) => {
    const at = patch => source.map((old, j) => j === i ? { ...old, ...patch } : old);
    const dx = part.x < middle ? 22 : -22;
    const dy = part.y < middle ? 22 : -22;
    return [at({ x: part.x + dx }), at({ y: part.y + dy }),
      at({ size: Math.round(part.size * 0.71) }), source.filter((_, j) => i !== j)];
  });
  if (level === 4) details.push(oriented);
  const alternatives = level <= 2 ? (level === 1 ? [...turned.slice(0, 3), ...rng.shuffle(turned.slice(3))] : rng.shuffle(turned))
    : level === 3 ? [rng.pick(turned.slice(0, 3)), ...rng.shuffle(details), ...turned]
      : [...rng.shuffle(details), ...rng.shuffle(turned)];

  const selected = [{ parts: source, mask: sourceMask }];
  for (const parts of alternatives) {
    const mask = raster(parts);
    if (selected.every(other => separated(other.mask, mask))) selected.push({ parts, mask });
    if (selected.length === 4) break;
  }
  if (selected.length !== 4) return null;
  const ordered = rng.shuffle(selected);
  const options = eye.indices(ordered);
  const solutions = options.filter(i => !separated(selected[0].mask, ordered[i].mask));
  if (solutions.length !== 1) return null;
  const first = eye.byId[source[0].i];
  return {
    source, figures: ordered.map(value => value.parts), options, answer: solutions[0],
    prompt: "위 물체와 모양과 방향이 같은 그림자를 골라요.",
    hints: ["그림 안의 선은 가리고 바깥 윤곽을 따라가 봐요.",
      level <= 2 ? "튀어나온 부분이 어느 쪽을 향하는지 비교해 봐요."
        : "겹쳐 붙은 부분의 크기와 튀어나온 자리를 비교해 봐요."],
    explain: (level <= 2 ? `${first.en}(${first.ko})의 바깥선` : "서로 붙은 부분을 하나로 본 바깥선") +
      "이 같은 방향에서 그림자와 겹쳐요."
  };
}

function draw(parts, shadow, cls) {
  const children = parts.map(part => {
    if (part.i !== "block") return eye.drawItem(part, { x: part.x, y: part.y, size: part.size, shadow });
    return PZ.svg("rect", {
      x: -part.size * 0.39, y: -part.size * 0.39, width: part.size * 0.78, height: part.size * 0.78,
      transform: `translate(${part.x} ${part.y}) rotate(${part.r})`,
      class: shadow ? "pz-shadow_match-block-shadow" : "pz-shadow_match-block",
      fill: shadow ? "var(--pz-ink)" : eye.COLORS[part.c - 1].css
    });
  });
  return eye.svg(width, width, children, cls);
}

PZ.register({
  id: "shadow_match", zone: "eye", ko: "그림자 찾기", en: "Shadow Match", icon: "🌗",
  desc: "물체의 바깥선을 보고 같은 그림자를 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "shadow_match", build); },
  check(p, response) {
    return p.options.includes(response) && !separated(raster(p.source), raster(p.figures[response]));
  },
  render(el, p, ui) {
    const source = draw(p.source, false, "pz-shadow_match-target");
    source.removeAttribute("aria-hidden");
    source.setAttribute("role", "img");
    source.setAttribute("aria-label", "색칠된 물체");
    el.append(source);
    const choices = ui.choices(p.options, { cols: 2, render: index => draw(p.figures[index], true, "pz-shadow_match-choice") });
    choices.classList.add("pz-shadow_match-options");
  }
});
})();

;
/* ==== types/short_answer.js ==== */
(() => {
"use strict";

const numbers = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
const write = value => typeof value === "number" && Number.isFinite(value) ? String(value) : PZ.moreBank.text(value);
const normalize = value => PZ.norm(value).replace(/[.!?]$/, "").replace(/^(?:a|an|the) /, "");
function accepted(item) {
  const values = [item.a, ...(Array.isArray(item.alt) ? item.alt : [])].map(write).map(normalize).filter(Boolean);
  for (const value of [...values]) {
    const index = numbers.indexOf(value);
    if (index !== -1) values.push(String(index));
    else if (/^(?:[0-9]|1[0-9]|20)$/.test(value)) values.push(numbers[Number(value)]);
  }
  return PZ.uniq(values);
}
function usable(item) {
  const { hasText, distinct } = PZ.moreBank;
  if (![item.q, item.explain].every(hasText) || !normalize(write(item.a)) ||
      !Array.isArray(item.wrong) || item.wrong.length !== 3) return false;
  const alternatives = accepted(item);
  const wrong = item.wrong.map(write).map(normalize);
  return [...wrong].every(word => word && !alternatives.includes(word)) && distinct(wrong);
}
const list = (level, ctx) => PZ.moreBank.items("short", level, ctx, usable);

PZ.register({
  id: "short_answer", zone: "quiz", ko: "단답형 퀴즈", en: "Quick Answer", icon: "⌨️",
  desc: "영어 질문을 읽고 낱말이나 숫자로 답해요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const entries = list(level, ctx);
    if (!entries.length) return PZ.moreBank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const answer = write(item.a), word = normalize(answer);
    const numeric = /^-?\d+(?:\.\d+)?$/.test(word) || numbers.includes(word);
    const firstHint = numeric ? "숫자로 써요." :
      `${word.replace(/\s/g, "").length}글자이고 ${PZ.josa(word[0].toUpperCase(), "으로/로")} 시작해요.`;
    const wrong = item.wrong.map(write);
    return {
      itemId: item.id, question: item.q, korean: PZ.moreBank.text(item.q_ko),
      prompt: "질문을 읽고 영어 낱말이나 숫자로 답을 써요.",
      answer, accepted: accepted(item), wrong: wrong[0], explain: item.explain,
      hints: [firstHint, `이 중 하나예요. ${rng.shuffle([answer, ...wrong]).join(" · ")}`]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    el.append(PZ.h("p", { class: "pz-short_answer-question", lang: "en", text: p.question }));
    ui.koHelp(p.korean);
    const input = ui.input({ type: "text", placeholder: "영어 한 단어 또는 숫자" });
    input.setAttribute("aria-label", "영어 한 단어 또는 숫자");
  },
  check(p, response) { return !p.unavailable && typeof response === "string" && p.accepted.includes(normalize(response)); },
  wrong(p) { return p.unavailable ? null : p.wrong; }
});
})();

;
/* ==== types/spot_difference.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const changedSlots = (a, b) => eye.indices(a).filter(i => !eye.sameItem(a[i], b[i]));

function build(rng, level, safe) {
  const [cols, rows, n, k] = [[4, 3, 8, 2], [4, 3, 10, 3], [4, 4, 12, 3], [5, 4, 14, 4], [5, 4, 16, 5]][level - 1];
  const icons = rng.sample(eye.ICONS, n);
  if (level >= 3 && (safe || !icons.some(icon => !icon.sym))) {
    icons[0] = eye.ICONS.find(icon => !icon.sym && !icons.includes(icon));
  }
  const a = rng.shuffle([...icons.map(icon => eye.item(icon.id, rng.int(1, 8))), ...Array(cols * rows - n).fill(null)]);
  const b = a.slice();
  const occupied = eye.indices(a).filter(i => a[i]);
  const spare = eye.ICONS.filter(icon => !icons.includes(icon));
  const kinds = level === 1 ? ["swap", rng.pick(["color", "missing"])]
    : level === 2 ? ["swap", "color", "missing"]
    : ["mirror", ...rng.sample(["swap", "color", "missing"], level === 5 ? 3 : 2), ...(level >= 4 ? ["extra"] : [])];
  const used = [];
  for (const kind of kinds) {
    const candidates = kind === "extra" ? eye.indices(a).filter(i => !a[i])
      : occupied.filter(i => !used.includes(i) && (kind !== "mirror" || !eye.byId[a[i].i].sym));
    if (!candidates.length) return null;
    const i = rng.pick(candidates);
    used.push(i);
    if (kind === "missing") b[i] = null;
    else if (kind === "mirror") b[i] = { ...a[i], f: true };
    else if (kind === "color") b[i] = { ...a[i], c: rng.pick(eye.contrastColors(a[i].c)) };
    else if (kind === "swap") b[i] = { ...a[i], i: rng.pick(spare).id };
    else b[i] = eye.item(rng.pick(spare).id, rng.int(1, 8));
  }

  const answer = changedSlots(a, b);
  if (answer.length !== k || !eye.sameIndices(answer, used)) return null;
  const example = eye.byId[(a[answer[0]] || b[answer[0]]).i];
  return {
    a, b, cols, rows, answer, scene: rng.pick(["room", "garden"]),
    offsets: a.map(() => [rng.int(-4, 4), rng.int(-4, 4)]),
    hintRow: Math.floor(rng.pick(answer) / cols),
    prompt: `두 그림을 비교해요. 아래 그림에서 다른 곳 ${k}곳을 눌러요.`,
    hints: ["같은 줄을 위아래로 번갈아 봐요. 빈 자리도 살펴봐요.",
      "테두리로 표시한 줄에 다른 곳이 하나 이상 있어요."],
    explain: `${example.en}(${example.ko}) 그림이 있는 자리처럼, 달라진 곳 ${k}곳을 아래 그림에 표시했어요.`
  };
}

function picture(p, items, interactive, onTap) {
  const svg = PZ.svg;
  const width = 360;
  const cell = width / p.cols;
  const height = p.rows * cell;
  const floor = height - 10;
  const decor = p.scene === "garden"
    ? `M8 ${floor} Q90 ${floor - 9} 180 ${floor} T352 ${floor} M20 ${floor - 2} l-4 -7 m4 7 l6 -7 M330 ${floor - 2} l-4 -7 m4 7 l6 -7`
    : `M8 ${floor - 5} H352 M8 ${floor} H352 M6 ${floor - 5} V13 M354 ${floor - 5} V13`;
  const kids = [
    svg("rect", { x: 1, y: 1, width: width - 2, height: height - 2, rx: 13,
      class: `pz-spot_difference-frame pz-spot_difference-${p.scene}` }),
    svg("path", { d: decor, class: "pz-spot_difference-decor" })
  ];
  const slots = items.map((value, i) => {
    const x = (i % p.cols) * cell;
    const y = Math.floor(i / p.cols) * cell;
    const [dx, dy] = p.offsets[i];
    const attrs = interactive ? { tabindex: 0, role: "button", "aria-pressed": "false",
      "aria-label": `${Math.floor(i / p.cols) + 1}행 ${i % p.cols + 1}열` } : {};
    const group = svg("g", { class: "pz-spot_difference-slot", ...attrs }, [
      svg("circle", { cx: x + cell / 2 + dx, cy: y + cell / 2 + dy, r: cell * 0.44, class: "pz-eye-mark" }),
      value ? eye.drawItem(value, { x: x + cell / 2 + dx, y: y + cell / 2 + dy, size: cell * 0.84 }) : null
    ]);
    if (interactive) {
      group.append(svg("rect", { x, y, width: cell, height: cell, class: "pz-eye-hit" }));
      group.addEventListener("click", () => onTap(i));
      group.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) onTap(i);
      });
    }
    return group;
  });
  const rowMark = svg("rect", { x: 2, y: p.hintRow * cell + 2, width: width - 4,
    height: cell - 4, rx: 11, class: "pz-spot_difference-row-hint" });
  const board = eye.svg(width, height, [...kids, ...slots, interactive ? rowMark : null], "pz-spot_difference-board");
  board.removeAttribute("aria-hidden");
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", interactive ? "아래 그림. 찾은 칸을 눌러요." : "위 그림");
  return { board, slots, rowMark };
}

PZ.register({
  id: "spot_difference", zone: "eye", ko: "다른 그림 찾기", en: "Spot the Difference", icon: "🧐",
  desc: "두 그림을 한 자리씩 비교해 달라진 곳을 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "spot_difference", build); },
  check(p, response) { return eye.sameIndices(changedSlots(p.a, p.b), response); },
  wrong(p) {
    const other = p.b.findIndex((_, i) => !p.answer.includes(i));
    return [...p.answer.slice(1), other].sort((a, b) => a - b);
  },
  render(el, p, ui) {
    const n = p.answer.length;
    const counter = eye.counter();
    const top = picture(p, p.a, false);
    const bottom = picture(p, p.b, true, i => toggle(i));
    const toggle = eye.selection(ui, bottom.slots, p.answer, {
      limit: n, count: n, counter, message: count => `찾은 곳 ${count} / ${n}`,
      after: () => bottom.rowMark.classList.remove("pz-eye-visible")
    });
    ui.onHint(index => {
      if (index === 1) bottom.rowMark.classList.add("pz-eye-visible");
    });
    el.append(PZ.h("div", { class: "pz-spot_difference-scenes" }, [top.board, bottom.board, counter]));
  }
});
})();

;
/* ==== types/symbol_math.js ==== */
(function () {
"use strict";

const SYMBOLS = ["🍎", "🍌", "🍇", "🍓", "🍒", "🍐", "⭐", "🔺", "🔷", "🟩"];
const FORMULAS = [null,
  { equations: [[0, "+", 0], [0, "+", 1]], question: [1, "+", 1] },
  { equations: [[0, "+", 1], [1, "+", 2], [0, "+", 2]], question: [0, "+", 1, "+", 2] },
  { equations: [[0, "+", 1], [1, "−", 2], [0, "−", 2]], question: [0, "+", 1, "−", 2] },
  { equations: [[0, "+", 1], [1, "+", 2], [0, "×", 2]], question: [0, "×", 1, "−", 2] },
  { equations: [[0, "+", 1], [1, "+", 2], [0, "×", 2], [2, "×", 3, "+", 1]], question: [0, "×", 3, "+", 1, "×", 2] }
];

function evaluate(tokens, values) {
  // Accumulate each product before adding or subtracting it.
  let result = 0;
  let term = values[tokens[0]];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const next = values[tokens[i + 1]];
    if (op === "×") term *= next;
    else {
      result += term;
      term = op === "+" ? next : -next;
    }
  }
  return result + term;
}

function solve(equations, size) {
  // Check each equation as soon as all its symbols have been assigned.
  const ready = Array.from({ length: size }, () => []);
  for (const eq of equations) {
    const last = Math.max(...eq.tokens.filter(token => typeof token === "number"));
    ready[last].push(eq);
  }
  const values = [];
  const solutions = [];
  function search(index) {
    if (index === size) {
      solutions.push(values.slice());
      return;
    }
    for (let n = 1; n <= 20 && solutions.length < 2; n++) {
      values[index] = n;
      if (ready[index].every(eq => evaluate(eq.tokens, values) === eq.total)) search(index + 1);
    }
  }
  search(0);
  return solutions;
}

const format = (tokens, values) => tokens.map(token => typeof token === "number" ? values[token] : token).join(" ");

function makePuzzle(rng, level, fixed = false) {
  const count = level === 1 ? 2 : level === 5 ? 4 : 3;
  const symbols = fixed ? SYMBOLS.slice(0, count) : rng.sample(SYMBOLS, count);
  const min = level >= 4 ? 3 : 1;
  const max = [0, 8, 12, 14, 16, 20][level];
  const values = fixed ? [6, 5, 3, 4].slice(0, count) : symbols.map(() => rng.int(min, max));
  if (!fixed && new Set(values).size !== count) return null;
  if (level === 3) {
    const smallest = values.indexOf(Math.min(...values));
    [values[smallest], values[2]] = [values[2], values[smallest]];
  }
  const { equations, question } = FORMULAS[level];
  const equalities = equations.map(tokens => ({ tokens, total: evaluate(tokens, values) }));
  const solutions = solve(equalities, count);
  if (solutions.length !== 1 || !PZ.eq(solutions[0], values)) return null;

  const answer = evaluate(question, values);
  if (answer <= 0) return null;
  const hints = [
    [],
    [`${symbols[0]} 두 개의 합부터 살펴봐요.`, "같은 두 기호의 합을 반으로 나누면 기호 하나의 값을 알 수 있어요."],
    ["세 식을 모두 더하면 각 기호가 두 번씩 나와요.", "세 식의 결과를 더한 뒤 반으로 나누면 물어본 합을 구할 수 있어요."],
    [`두 뺄셈식을 더하면 ${symbols[2]} 기호를 두 번 빼게 돼요.`, `그 결과를 덧셈식의 결과와 비교해서 ${symbols[2]} 기호의 값을 구해 봐요.`],
    [`두 덧셈식의 결과를 비교하면 ${symbols[0]} 기호와 ${symbols[2]} 기호의 값이 얼마나 차이 나는지 알 수 있어요.`, "곱과 차를 모두 만족하는 두 수를 찾아 덧셈식에 넣어 봐요."],
    [`${symbols[3]} 기호가 없는 세 식을 먼저 살펴봐요.`, `두 덧셈식에서 공통인 ${symbols[1]} 기호를 빼면 나머지 두 기호의 값이 얼마나 차이 나는지 알 수 있어요.`]
  ][level];
  const assignments = symbols.map((symbol, i) => `${symbol} = ${values[i]}`).join(", ");
  return {
    symbols, equations: level >= 3 ? rng.shuffle(equalities) : equalities, question, answer,
    prompt: "같은 기호는 항상 같은 수를 나타내요. 각 기호의 값은 1부터 20까지의 자연수예요. 값을 찾아 마지막 식을 계산해 보세요.",
    explain: `기호의 값은 ${PZ.josa(assignments, "으로/로")} 정해져요. 마지막 식에 넣으면 ${format(question, values)} = ${PZ.josa(answer, "이/가")} 돼요.`,
    hints
  };
}

PZ.register({
  id: "symbol_math", zone: "number", en: "Symbol Math", ko: "기호 계산", icon: "🔷",
  desc: "식에 들어 있는 기호의 값을 찾아 계산해요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 60; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    const rows = p.equations.map(eq => PZ.h("li", { text: `${format(eq.tokens, p.symbols)} = ${eq.total}` }));
    const question = PZ.h("p", { class: "pz-symbol_math-question", text: `${format(p.question, p.symbols)} = ?` });
    el.append(PZ.h("ul", { class: "pz-symbol_math-equations", "aria-label": "주어진 식" }, rows), question);
    ui.input({ type: "number", placeholder: "계산한 수", maxlength: 5 });
    ui.onReveal(answer => { question.textContent = `${format(p.question, p.symbols)} = ${answer}`; });
  },
  check(p, response) { return response === p.answer; },
  wrong(p) { return p.answer + 1; }
});
})();

;
/* ==== types/truth_liar.js ==== */
(function () {
"use strict";

const NAMES = ["민지", "서준", "하은", "도윤", "지우", "유나", "현우", "서아", "지호", "예린", "지민", "수빈"];
const STORIES = [
  { intro: "접시에 있던 마지막 쿠키를 친구 한 명이 가져갔어요.", act: "마지막 쿠키를 가져간", present: "마지막 쿠키를 가져갔어요", past: "마지막 쿠키를 가져가지 않았어요" },
  { intro: "친구 한 명이 교실에 깜짝 선물을 숨겼어요.", act: "선물을 숨긴", present: "선물을 숨겼어요", past: "선물을 숨기지 않았어요" },
  { intro: "친구 한 명이 창가에 있던 작은 화분을 옮겼어요.", act: "화분을 옮긴", present: "화분을 옮겼어요", past: "화분을 옮기지 않았어요" }
];
const subject = name => PZ.josa(name, "이/가");
const together = (a, b) => `${PZ.josa(a, "과/와")} ${b}`;

const FALLBACK = [null,
  [["actor", 0], ["actor", 0], ["actor", 2]],
  [["not_actor", 0], ["actor", 0], ["actor", 0]],
  [["pair", 0, 1], ["actor", 0], ["actor", 2], ["actor", 3]],
  [["pair", 0, 1], ["actor", 0], ["actor", 0], ["liar", 2]],
  [["pair", 0, 1], ["actor", 0], ["not_actor", 2], ["honest", 1], ["honest", 0]]
];

function statementHolds([kind, a, b], actor, truth) {
  switch (kind) {
    case "actor": return a === actor;
    case "not_actor": return a !== actor;
    case "pair": return a === actor || b === actor;
    case "honest": return truth[a];
    case "liar": return !truth[a];
    case "different": return truth[a] !== truth[b];
  }
}

function cases(statements, rule) {
  const size = statements.length;
  const results = [];
  for (let actor = 0; actor < size; actor++) {
    for (let mask = 0; mask < 1 << size; mask++) {
      const truth = statements.map((_, i) => Boolean(mask & (1 << i)));
      const liars = truth.filter(value => !value).length;
      if (rule === "actor" ? liars !== 1 || truth[actor] : liars !== rule) continue;
      if (statements.every((statement, i) => statementHolds(statement, actor, truth) === truth[i])) results.push({ actor, truth });
      if (results.length > 1) return results;
    }
  }
  return results;
}

function randomStatements(rng, level, size) {
  const people = Array.from({ length: size }, (_, i) => i);
  const honesty = level === 4 ? 1 : level === 5 ? rng.int(2, 3) : 0;
  const pairs = level >= 3 ? 1 : 0;
  const kinds = rng.shuffle([...Array(honesty).fill("truth"), ...Array(pairs).fill("pair"), ...Array(size - honesty - pairs).fill("action")]);
  return kinds.map((kind, i) => {
    if (kind === "truth") {
      const others = people.filter(p => p !== i);
      if (level === 5 && rng.chance(0.3)) return ["different", ...rng.sample(others, 2).sort((a, b) => a - b)];
      return [rng.pick(["honest", "liar"]), rng.pick(others)];
    }
    if (kind === "pair") return ["pair", ...rng.sample(people, 2).sort((a, b) => a - b)];
    return [rng.pick(["actor", "not_actor"]), rng.pick(people)];
  });
}

function describe([kind, a, b], speaker, names, story) {
  const who = speaker === a ? "제가" : subject(names[a]);
  switch (kind) {
    case "actor": return `${who} ${story.present}.`;
    case "not_actor": return `${who} ${story.past}.`;
    case "pair": {
      const pair = a === speaker || b === speaker ? `저와 ${names[a === speaker ? b : a]}` : together(names[a], names[b]);
      return `${pair} 중 한 명이 ${story.present}.`;
    }
    case "honest": return `${who} 참말을 해요.`;
    case "liar": return `${who} 거짓말을 해요.`;
    case "different": return `${together(names[a], names[b])} 중 한 명만 거짓말을 해요.`;
  }
}

PZ.register({
  id: "truth_liar", zone: "logic", en: "Truth and Lies", ko: "참말·거짓말", icon: "💬",
  desc: "친구들의 말과 주어진 조건을 맞춰 봐요", levels: 5,
  generate(rng, level) {
    const size = level <= 2 ? 3 : level <= 4 ? 4 : 5;
    const names = rng.sample(NAMES, size);
    const story = rng.pick(STORIES);
    let rule = level === 1 ? 1 : level === 2 ? "actor" : level >= 4 && rng.chance(0.4) ? "actor" : 2;
    let statements;
    let outcome;
    for (let i = 0; i < 120; i++) {
      const candidate = randomStatements(rng, level, size);
      if (level >= 3 && new Set(candidate.map(s => s.join(","))).size !== size) continue;
      const valid = cases(candidate, rule);
      if (valid.length !== 1) continue;
      statements = candidate;
      outcome = valid[0];
      break;
    }
    if (!outcome) {
      rule = level === 1 ? 1 : level === 2 ? "actor" : 2;
      statements = FALLBACK[level];
      [outcome] = cases(statements, rule);
    }

    const liars = names.filter((_, i) => !outcome.truth[i]);
    const actor = names[outcome.actor];
    const askLiar = liars.length === 1 && rng.chance(0.5);
    const question = askLiar ? "거짓말을 한 친구는 누구일까요?" : `${story.act} 친구는 누구일까요?`;
    const condition = rule === "actor" ? `${story.act} 친구만 거짓말을 해요.` : `${rule === 1 ? "한" : "두"} 명만 거짓말을 해요.`;
    const hints = ["한 친구가 그 일을 했다고 가정하고, 친구들의 말이 맞는지 하나씩 확인해 봐요.",
      level >= 4 ? "다른 친구가 참말이나 거짓말을 한다는 말도 그 친구의 실제 말과 맞아야 해요." : `거짓말이 몇 개인지 센 뒤 조건과 비교해 봐요. ${condition}`];
    return {
      speakers: names.map((name, i) => ({ name, text: describe(statements[i], i, names, story) })),
      answer: askLiar ? liars[0] : actor, options: rng.shuffle(names),
      prompt: `${story.intro} ${condition} ${question}`,
      explain: `${subject(actor)} 그 일을 했다고 보면 ${subject(liars.length === 1 ? liars[0] : together(...liars))} 한 말이 거짓이에요. 이 경우에만 주어진 조건에 맞아요.`,
      hints
    };
  },
  render(el, p, ui) {
    const bubbles = p.speakers.map(({ name, text }) => PZ.h("li", { class: "pz-truth_liar-speaker" }, [
      PZ.h("span", { class: "pz-truth_liar-name", text: name }),
      PZ.h("p", { class: "pz-truth_liar-bubble", text })
    ]));
    el.appendChild(PZ.h("ul", { class: "pz-truth_liar-board", "aria-label": "친구들의 말" }, bubbles));
    ui.choices(p.options, { cols: p.options.length === 3 ? 3 : 2 });
  },
  check(p, response) { return response === p.answer; }
});
})();

;
/* ==== types/visual_scanning.js ==== */
(() => {
"use strict";

const eye = PZ.eye;
const letters = ["b", "d", "p", "q"];
const arrows = ["arrow0", "arrow90", "arrow180", "arrow270"];
const pairs = [["6", "9"], ["E", "Ǝ"], ["2", "5"], ["M", "W"]];
const directionalIcons = ["fish", "key", "umbrella", "cup", "boat", "snail", "sock", "teapot"];
const same = (a, b) => typeof a === "string" || typeof b === "string" ? a === b : eye.sameItem(a, b);
const matches = (tiles, target) => eye.indices(tiles).filter(i => same(tiles[i], target));

function pool(rng, level, safe) {
  if (level <= 2) {
    const icon = safe ? eye.byId.fish : rng.pick(eye.ICONS);
    const target = eye.item(icon.id, rng.int(1, 8));
    const others = level === 1 ? rng.sample(eye.ICONS.filter(other => other.id !== icon.id), 7)
      .map(other => eye.item(other.id, rng.int(1, 8)))
      : eye.contrastColors(target.c).map(c => ({ ...target, c }));
    return { target, others };
  }
  if (level === 3) {
    const family = rng.pick([letters, arrows]);
    const target = rng.pick(family);
    return { target, others: family.filter(value => value !== target) };
  }
  if (level === 4) {
    const target = eye.item(rng.pick(directionalIcons), rng.int(1, 8), rng.pick([0, 90, 180, 270]), rng.chance(0.5));
    const others = [{ ...target, f: !target.f }, ...[90, 180, 270].map(turn => ({ ...target, r: (target.r + turn) % 360 }))];
    return { target, others };
  }

  const family = rng.pick([...pairs, arrows, letters]);
  const target = rng.pick(family);
  const near = family.filter(value => value !== target);
  const extras = [...letters, ...arrows, ...pairs.flat()].filter(value => !family.includes(value));
  return { target, others: [...near, ...near, ...near, ...rng.sample(extras, 4)] };
}

function build(rng, level, safe) {
  const rows = level >= 4 ? 6 : 5;
  const cols = level === 5 ? 6 : 5;
  const n = rng.int([3, 3, 4, 4, 5][level - 1], [4, 5, 5, 6, 7][level - 1]);
  const { target, others } = pool(rng, level, safe);
  const eligibleRows = rng.sample(Array.from({ length: rows }, (_, i) => i), rows - 2);
  const spots = rng.sample(eligibleRows.flatMap(row => Array.from({ length: cols }, (_, col) => row * cols + col)), n);
  const tiles = Array.from({ length: rows * cols }, (_, i) => spots.includes(i) ? target : rng.pick(others));
  if (level === 5) {
    const distractors = eye.indices(tiles).filter(i => !spots.includes(i));
    const [a, b] = rng.sample(distractors, 2);
    tiles[a] = rng.pick(arrows.filter(value => value !== target));
    tiles[b] = rng.pick([...pairs.flat(), ...letters].filter(value => value !== target));
  }
  const answer = matches(tiles, target);
  if (answer.length !== n || !eye.sameIndices(answer, spots)) return null;
  const emptyRows = Array.from({ length: rows }, (_, i) => i).filter(row => answer.every(i => Math.floor(i / cols) !== row));
  const name = typeof target === "string" ? null : eye.byId[target.i];
  return {
    rows, cols, tiles, target, answer, dimRows: rng.sample(emptyRows, Math.ceil(emptyRows.length / 2)),
    prompt: "이 그림을 모두 찾아 눌러요.",
    hints: [`모두 ${n}개예요.`, "흐리게 표시된 줄에는 찾는 그림이 없어요."],
    explain: (name ? `모양, 색, 방향이 같은 ${name.en}(${name.ko}) 그림` : "모양과 방향이 같은 기호") + `가 모두 ${n}개 있어요.`
  };
}

function draw(value, cls) {
  if (typeof value !== "string") return eye.card(value, cls);
  const shape = value.startsWith("arrow")
    ? PZ.svg("path", { d: "M13 40H53V23L87 50 53 77V60H13Z", transform: `rotate(${Number(value.slice(5))} 50 50)`,
      class: "pz-visual_scanning-arrow" })
    : PZ.svg("text", { x: 50, y: 52, "text-anchor": "middle", "dominant-baseline": "central",
      "font-family": "inherit", "font-size": 72, class: "pz-visual_scanning-glyph",
      transform: value === "Ǝ" ? "translate(100 0) scale(-1 1)" : null }, [value === "Ǝ" ? "E" : value]);
  return eye.svg(100, 100, [shape], cls);
}

function label(value) {
  if (typeof value !== "string") return eye.itemLabel(value);
  return value.startsWith("arrow") ? `${["오른쪽", "아래쪽", "왼쪽", "위쪽"][Number(value.slice(5)) / 90]} 화살표` : value;
}

PZ.register({
  id: "visual_scanning", zone: "eye", ko: "빠르게 훑기", en: "Quick Scan", icon: "🔦",
  desc: "여러 기호 사이에서 같은 그림을 모두 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "visual_scanning", build); },
  check(p, response) { return eye.sameIndices(matches(p.tiles, p.target), response); },
  wrong(p) { return p.answer.slice(1); },
  render(el, p, ui) {
    const counter = eye.counter();
    const target = draw(p.target, "pz-visual_scanning-target");
    target.removeAttribute("aria-hidden");
    target.setAttribute("role", "img");
    target.setAttribute("aria-label", label(p.target));
    const tiles = p.tiles.map((value, i) => eye.tile(draw(value), label(value), () => toggle(i)));
    const toggle = eye.selection(ui, tiles, p.answer, {
      counter, message: count => `${count}개 골랐어요`
    });
    ui.onHint(index => {
      if (index === 1) tiles.forEach((tile, i) => tile.classList.toggle("pz-visual_scanning-dim",
        p.dimRows.includes(Math.floor(i / p.cols))));
    });
    el.append(PZ.h("div", { class: "pz-visual_scanning-layout" }, [target, eye.grid(p.cols, tiles), counter]));
  }
});
})();

;
/* ==== types/word_chain.js ==== */
(() => {
"use strict";

const reserve = (
  "apple:사과 eagle:독수리 ear:귀 rabbit:토끼 tiger:호랑이 rain:비 nose:코 egg:달걀 goat:염소 " +
  "turtle:거북이 east:동쪽 tomato:토마토 ocean:바다 night:밤 tree:나무 elbow:팔꿈치 water:물 " +
  "bread:빵 doll:인형 moon:달 sock:양말 zebra:얼룩말 cloud:구름 desk:책상 king:왕 lamp:등 " +
  "panda:판다 cat:고양이 drum:북 music:음악 carrot:당근 window:창문"
).split(" ").map(entry => {
  const [w, ko] = entry.split(":");
  return { w, ko };
});
const last = word => word.slice(-1);

function build(pool, rng, steps, width) {
  if (pool.length < 1 + steps * width) return null;
  const starts = new Map();
  const shuffled = rng.shuffle(pool);
  for (const entry of shuffled) {
    const letter = entry.w[0];
    if (!starts.has(letter)) starts.set(letter, []);
    starts.get(letter).push(entry);
  }
  const chain = [];
  const used = new Set();
  let visits = 0;
  function extend(candidates) {
    if (chain.length === steps + 1) return true;
    if (++visits > 320) return false;
    for (const choice of candidates) {
      if (used.has(choice.w)) continue;
      chain.push(choice);
      used.add(choice.w);
      if (extend(starts.get(last(choice.w)) || [])) return true;
      chain.pop();
      used.delete(choice.w);
    }
    return false;
  }
  if (!extend(shuffled)) return null;
  const rounds = [];
  for (let step = 0; step < steps; step++) {
    const letter = last(chain[step].w);
    const distractors = rng.sample(
      pool.filter(({ w }) => !used.has(w) && w[0] !== letter), width - 1
    );
    if (distractors.length !== width - 1) return null;
    for (const { w } of distractors) used.add(w);
    const choices = rng.shuffle([chain[step + 1], ...distractors]);
    if (choices.filter(({ w }) => w[0] === letter).length !== 1) return null;
    rounds.push(choices.map(({ w, ko }) => ({ w, ko })));
  }
  return { start: chain[0], answer: chain.slice(1).map(({ w }) => w), rounds };
}

PZ.register({
  id: "word_chain", zone: "word", ko: "끝말잇기", en: "Word Chain", icon: "⛓️",
  desc: "마지막 글자로 시작하는 영어 낱말을 이어요",
  generate(rng, level, ctx) {
    const steps = level <= 2 ? 3 : level === 3 ? 4 : 5;
    const width = level <= 2 ? 3 : 4;
    const byWord = new Map();
    for (const entry of Array.isArray(ctx?.words) ? ctx.words : []) {
      if (typeof entry?.w !== "string" || !/^[a-z]{3,10}$/.test(entry.w) || byWord.has(entry.w)) continue;
      const { w, lv, ko } = entry;
      byWord.set(w, { w, lv, ko: typeof ko === "string" ? ko : "" });
    }
    for (const pool of [...PZ.moreWord.wordPools([...byWord.values()], level), reserve]) {
      const board = build(pool, rng, steps, width);
      if (!board) continue;
      const { start, answer, rounds } = board;
      return {
        start: { w: start.w, ko: start.ko }, answer, rounds,
        prompt: "마지막 글자로 시작하는 낱말을 골라 이어요. 마지막 낱말을 누르면 한 칸 되돌아가요.",
        explain: `앞 낱말의 마지막 글자와 다음 낱말의 첫 글자가 같아요. ${[start.w, ...answer].join(" → ")}`,
        hints: ["보기의 우리말 뜻을 보여 줄게요. 이어지는 글자를 살펴봐요.", "첫 번째 연결을 채워 둘게요."]
      };
    }
    return PZ.moreBank.unavailable();
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h;
    const selected = [];
    let meanings = false;
    const path = h("div", { class: "pz-word_chain-path", role: "group", "aria-label": "이어진 낱말" });
    const options = h("div", { class: "pz-word_chain-options", role: "group", "aria-label": "다음 낱말 보기" });
    const cue = h("p", { class: "pz-word_chain-cue", role: "status", "aria-live": "polite" });
    const confirm = ui.button("확인", () => {
      if (ui.locked || selected.length !== p.answer.length) return;
      const response = selected.map(({ w }) => w);
      if (PZ.eq(response, p.answer)) reveal();
      ui.submit(response);
    }, "pz-word_chain-confirm");
    function paint(graded = false) {
      const entries = [p.start, ...selected];
      path.replaceChildren();
      entries.forEach(({ w, ko }, i) => {
        const final = i === entries.length - 1;
        const canUndo = !graded && final && i > 0;
        if (i > 0) path.append(h("span", { class: "pz-word_chain-arrow", "aria-hidden": "true", text: "→" }));
        const content = [
          h("span", { lang: "en" }, [
            i > 0 ? h("mark", { class: "pz-word_chain-join", text: w[0] }) : w[0],
            w.slice(1, -1),
            !final ? h("mark", { class: "pz-word_chain-join", text: last(w) }) : last(w)
          ]),
          meanings && ko ? h("small", { class: "pz-word_chain-meaning", lang: "ko", text: ko }) : null
        ];
        path.append(h(canUndo ? "button" : "span", {
          class: "pz-word_chain-chip", type: canUndo ? "button" : null,
          "aria-label": canUndo ? `${w} 빼기${meanings && ko ? `, ${ko}` : ""}` : null,
          onclick: canUndo ? () => {
            if (ui.locked) return;
            selected.pop();
            cue.textContent = "";
            paint();
          } : null
        }, content));
      });
      options.replaceChildren();
      const round = p.rounds[selected.length] || [];
      if (!graded) {
        options.append(...round.map(entry => h("button", {
          type: "button", class: "pz-word_chain-option", onclick() {
            if (ui.locked) return;
            const letter = last(entries[entries.length - 1].w);
            if (entry.w[0] !== letter) {
              cue.textContent = "앞 낱말의 끝 글자와 시작 글자가 달라요. 다른 낱말을 골라 봐요.";
              return;
            }
            selected.push(entry);
            cue.textContent = "";
            paint();
          }
        }, [
          h("span", { lang: "en", text: entry.w }),
          meanings && entry.ko ? h("small", { class: "pz-word_chain-meaning", lang: "ko", text: entry.ko }) : null
        ])));
      }
      confirm.disabled = graded || selected.length !== p.answer.length;
    }
    function reveal() {
      meanings = true;
      selected.splice(0, selected.length, ...p.answer.map((word, i) => p.rounds[i].find(({ w }) => w === word)));
      cue.textContent = "";
      paint(true);
    }
    el.append(path, options, cue);
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else if (!selected.length) selected.push(p.rounds[0].find(({ w }) => w === p.answer[0]));
      cue.textContent = "";
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) { return !p.unavailable && Array.isArray(response) && PZ.eq(response, p.answer); },
  wrong(p) { return p.unavailable ? null : [p.rounds[0].find(({ w }) => w !== p.answer[0]).w, ...p.answer.slice(1)]; }
});
})();

;
/* ==== types/word_jigsaw.js ==== */
(() => {
"use strict";

const reserve = [
  ["lemon", "레몬", "A sour yellow fruit"],
  ["zebra", "얼룩말", "An African animal with black and white stripes"],
  ["rabbit", "토끼", "A small furry animal with long ears"],
  ["pencil", "연필", "A wooden tool with a thin dark center for writing"],
  ["dolphin", "돌고래", "A sea mammal that often jumps out of the water"],
  ["blanket", "담요", "A thick cover that keeps you warm in bed"],
  ["elephant", "코끼리", "A large animal with a trunk and wide ears"],
  ["cucumber", "오이", "A long green vegetable with a cool, watery inside"],
  ["pineapple", "파인애플", "A rough tropical fruit with yellow flesh"],
  ["octagonal", "팔각형의", "Having eight straight sides"],
  ["skateboard", "스케이트보드", "A narrow board with wheels that you ride standing up"],
  ["strawberry", "딸기", "A small red fruit with seeds on the outside"]
].map(([w, ko, clue]) => ({ w, ko, clue }));

function split(word, rng, level) {
  const cuts = [];
  for (let i = 2; i <= word.length - 2; i++) {
    cuts.push([i]);
    if (level < 4 || word.length < 7) continue;
    for (let j = i + 2; j <= word.length - 2; j++) cuts.push([i, j]);
  }
  const ends = [0, ...rng.pick(cuts), word.length];
  return ends.slice(1).map((end, i) => word.slice(ends[i], end));
}

function dictionaryIndex(words) {
  const prefixes = new Set();
  const full = new Set(words.filter(word => /^[a-z]{5,10}$/.test(word)));
  for (const word of full) {
    for (let i = 2; i < word.length; i++) prefixes.add(word.slice(0, i));
  }
  return { full, prefixes };
}

function hasCompetitor(row, chunks, { full, prefixes }) {
  function search(prefix, used) {
    if (prefix.length === row.w.length) return prefix !== row.w && full.has(prefix);
    if (prefix.length > row.w.length || (prefix && !prefixes.has(prefix))) return false;
    return chunks.some((chunk, i) => !(used & (1 << i)) && search(prefix + chunk, used | (1 << i)));
  }
  return search("", 0);
}

function build(entries, dictionary, count, rng, level) {
  const byLength = new Map();
  for (const entry of entries) {
    const length = entry.w.length;
    if (!byLength.has(length)) byLength.set(length, []);
    byLength.get(length).push(entry);
  }
  const lengths = [...byLength.keys()];
  if (lengths.length < count) return null;
  for (let attempt = 0; attempt < 72; attempt++) {
    // Different lengths keep the intended words from competing for one clue row.
    const rows = rng.sample(lengths, count).map(length => {
      const { w, clue, ko } = rng.pick(byLength.get(length));
      return { w, clue, ko: typeof ko === "string" ? ko : "", pieces: split(w, rng, level) };
    });
    const chunks = rows.flatMap(row => row.pieces);
    if (new Set(chunks).size !== chunks.length || rows.some(row => hasCompetitor(row, chunks, dictionary))) continue;
    return { rows, chunks: rng.shuffle(chunks) };
  }
  return null;
}

PZ.register({
  id: "word_jigsaw", zone: "word", ko: "단어 조각", en: "Word Jigsaw", icon: "✂️",
  desc: "영어 단서를 읽고 조각을 이어 낱말을 만들어요",
  generate(rng, level, ctx) {
    const entries = Array.isArray(ctx?.words)
      ? ctx.words.filter(entry => typeof entry?.w === "string" && /^[a-z]{5,10}$/.test(entry.w)) : [];
    const dictionary = dictionaryIndex([...entries, ...reserve].map(({ w }) => w));
    const eligible = entries.filter(({ w, clue }) => typeof clue === "string" && clue.trim() &&
      !new RegExp(`\\b${w}\\b`, "i").test(clue));
    const count = level >= 4 ? 4 : 3;
    for (const pool of [...PZ.moreWord.wordPools(eligible, level), reserve]) {
      const board = build(pool, dictionary, count, rng, level);
      if (!board) continue;
      const answer = board.rows.map(row => row.w);
      return {
        ...board, answer,
        prompt: "영어 단서를 읽고 조각을 순서대로 눌러 낱말을 만들어요. 줄을 바꾸려면 그 줄의 단서를 눌러요.",
        explain: `조각을 단서에 맞춰 이어 붙이면 ${PZ.josa(answer.join(", "), "이/가")} 돼요.`,
        hints: ["단서 옆에 우리말 뜻을 보여 줄게요.", "낱말마다 첫 조각을 채워 둘게요."]
      };
    }
    return PZ.moreBank.unavailable();
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h;
    let active = 0, lockedFirst = false, meanings = false;
    const placed = p.rows.map(() => []);
    const rack = h("div", { class: "pz-word_jigsaw-rack", role: "group", "aria-label": "단어 조각" });
    const tiles = p.chunks.map(piece => h("button", {
      type: "button", class: "pz-word_jigsaw-tile", lang: "en", text: piece, onclick() {
        if (ui.locked || placed[active].length >= p.rows[active].pieces.length) return;
        placed[active].push(piece);
        if (placed[active].length === p.rows[active].pieces.length) {
          const next = placed.findIndex((row, i) => row.length < p.rows[i].pieces.length);
          if (next >= 0) active = next;
        }
        paint();
      }
    }));
    const cards = p.rows.map(({ w, clue, ko, pieces }, row) => {
      const meaning = h("small", { class: "pz-word_jigsaw-meaning", lang: "ko", text: ko });
      const clueButton = h("button", { type: "button", class: "pz-word_jigsaw-clue" },
        [h("span", { lang: "en", text: clue }), h("small", { text: `${w.length}글자` }), meaning]);
      const slots = pieces.map((_, slot) => h("button", {
        type: "button", class: "pz-word_jigsaw-slot", lang: "en", onclick() {
          if (ui.locked || (lockedFirst && slot === 0)) return;
          placed[row].splice(slot, 1);
          active = row;
          paint();
        }
      }));
      const card = h("section", { class: "pz-word_jigsaw-row", onclick(event) {
        if (ui.locked || event.target.closest(".pz-word_jigsaw-slot")) return;
        active = row;
        paint();
      } }, [
        clueButton, h("div", { class: "pz-word_jigsaw-slots" }, slots)
      ]);
      return { card, clueButton, slots, meaning };
    });
    const full = () => placed.every((row, i) => row.length === p.rows[i].pieces.length);
    const confirm = ui.button("확인", () => {
      if (ui.locked || !full()) return;
      const response = placed.map(row => row.join(""));
      if (PZ.eq(response, p.answer)) reveal();
      ui.submit(response);
    }, "pz-word_jigsaw-confirm");

    function paint(graded = false) {
      const used = placed.flat();
      tiles.forEach((tile, i) => { tile.hidden = used.includes(p.chunks[i]); tile.disabled = graded; });
      cards.forEach(({ card, clueButton, slots, meaning }, row) => {
        const selected = !graded && row === active;
        card.classList.toggle("pz-word_jigsaw-active", selected);
        clueButton.setAttribute("aria-pressed", String(selected));
        clueButton.disabled = graded;
        meaning.hidden = !meanings || !p.rows[row].ko;
        slots.forEach((slot, i) => {
          const piece = placed[row][i];
          slot.textContent = piece || "·";
          slot.setAttribute("aria-label", piece ? `${piece} 빼기` : `${i + 1}번째 빈칸`);
          slot.disabled = graded || !piece || (lockedFirst && i === 0);
          slot.classList.toggle("pz-word_jigsaw-fixed", graded || (lockedFirst && i === 0));
          if (graded) slot.setAttribute("aria-label", piece);
        });
      });
      confirm.disabled = graded || !full();
    }
    function reveal() {
      meanings = true;
      p.rows.forEach(({ pieces }, i) => { placed[i] = pieces.slice(); });
      paint(true);
    }
    rack.append(...tiles);
    el.append(...cards.map(({ card }) => card), rack);
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        lockedFirst = true;
        const first = p.rows.map(row => row.pieces[0]);
        placed.forEach((row, i) => {
          placed[i] = [first[i], ...row.filter(piece => !first.includes(piece)).slice(0, p.rows[i].pieces.length - 1)];
        });
        if (placed[active].length === p.rows[active].pieces.length) {
          const next = placed.findIndex((row, i) => row.length < p.rows[i].pieces.length);
          if (next >= 0) active = next;
        }
      }
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) { return !p.unavailable && Array.isArray(response) && PZ.eq(response, p.answer); },
  wrong(p) { return p.unavailable ? null : [...p.answer].reverse(); }
});
})();

;
/* ==== types/word_ladder.js ==== */
(() => {
"use strict";

const commonWords = `
  ace act add age ago aid aim air all and ant any ape are arm art ash ask ate awe
  bad bag ban bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus buy
  cab can cap car cat cop cot cow cry cub cue cup cut
  dad dam day den dew did die dig dim dip dog dot dry due dug dye
  ear eat eel egg elf end eye
  fan far fat fed fee few fig fin fit fix fly fog for fox fry fun fur
  gap gas gel gem get gig got gum gut guy gym
  had ham has hat hay hem hen her hey hid him hip his hit hop hot how hub hug hum hut
  ice icy ill ink its jam jar jaw jet job jog joy jug
  key kid kit lab lag lap law lay led leg let lid lie lip lit log lot low
  mad man map mat max may men met mid mix mop mow mud mug
  nag nap net new nip nod nor not now nun nut oak oar oat odd
  off oil old one ore our out owe owl own
  pad pal pan pat paw pay pea peg pen per pet pie pig pin pit pop pot pup put
  ran rat raw ray red rib rid rim rip rob rod rot row rub rug run
  sad sat saw say sea see set sew she shy sip sir sit six ski sky son soy
  spy sub sum sun tab tag tan tap tar tax tea tee ten the tie tin tip toe ton too top tow toy try tub tug two
  urn use van vet wag was wax way web wed wet who why wig win wit won woo wow
  yak yam yap yay yes yet you zap zip zoo

  able ache acid acre acts aged ages aide airy alas also arch area
  army arts atom aunt auto avid away axes baby back bags bait bake bald ball
  band bang bank bare bark barn base bath bats bays bead beak
  beam bean bear beat beds bees beet bell belt bend bent best bike bill bind bird
  bite bits blob blot blow blue blur boat body boil bold bolt bond bone book
  boom boot bore born boss both bowl bows brag bran bred brew brow buds bulb
  bulk bull bump bunk burn burp bury bush busy buzz
  cafe cage cake calf call calm came camp cane cape caps card care carp cars cart case
  cash cast cats cave cell chat chef chew chin chip chop city clam clap
  claw clay clip clog club clue coal coat code coil coin cola cold comb
  come cone cook cool coop cope copy cord core cork corn cost cosy cows cozy crab
  crew crop crow cube cubs cups cure curl cute cuts
  damp dare dark dart dash data date dawn days deaf deal dear debt deck deed
  deep deer dens dent deny desk dial dice diet dill dime dine ding dips
  dirt dish disk dive dock does dogs doll done door dose
  dots dove down drag draw drew drip drop drum duck dude
  dull dump dune dunk dusk dust duty dyes each earn ease east easy echo
  edge edit eels eggs elms else even ever exam exit eyes face fact
  fade fail fair fake fall fame fare farm fast fate fear feed feel feet fell
  felt figs file fill find fine fire firm fish fits five fizz
  flag flap flat flaw flea fled flee flew flex flip flop flow foam
  fold font food foot fork form fort four free frog from
  fuel full fund fuse
  gain game gaps gate gave gaze gear geek gems gene germ gets gift
  girl give glad glee glow glue goal goat goes gold golf gone good gown
  grab gram gray grew grey grid grin grip grow gums
  hail hair half hall hand hang hard hare hash have hawk
  head heal heap hear heat heel held helm help hems hens herb herd here hero hide
  high hike hill hint hips hire hits hive hold hole holy home hood
  hook hoop hope horn hose host hour howl huge hump hung hush
  idea idle inch info inks into iron
  jade jams jars jaws jazz jets jobs jogs join joke jolt joys jugs
  jump junk jury just kale keen keep keys kick kids kind king kiss kite
  kits kiwi knee knew knit knob knot know lace lack lads lady lake lamb lame
  lamp land lane lash last late lawn laws lays lazy lead leaf leak lean
  leap left lend lens lent less lets liar lice lick lied lies life lift like
  lily limb lime line link lion list live load loaf loan lock logo
  logs lone long look loom loop lord lose loss lost lots loud love lows
  luck lump
  made maid mail main make male mall mane many maps mare mark mash mask
  mass mast mate math mats maze meal mean meat meet melt memo mend
  mesh mess mice mild mile milk mill mind mine mini mint miss
  mist moan mock mode mold mole monk mood moon moos mops more
  moss most moth move mows much mule must
  nags nail name naps near neat neck need nest nets news next
  nice nine nods none noon nope nose note noun
  nuns nuts oaks oars oats obey odds oils oily okay
  once ones only onto open opts oral
  outs oval oven over owed owes owls owns pace pack pads page paid pail pain pair
  pale palm pals pans pant papa park part pass past path pats pave
  paws pays peak pear peas peck peek peel peer pegs pens
  pest pets pews pick pier pies pile pill pine pink pins pint pipe
  pits pity plan play plot plow plug plum plus pods poem poet
  poke pole poll polo pond pong pony pool poor pops pork port pose post
  pots pour pray prep prey pull pump
  puns pups pure push puts quit quiz
  race rack raft rail rain rams rare
  rash rate rats rays read real redo
  rely rent rest ribs rice rich ride rims ring ripe
  rips rise risk road roam roar robe rock rode rods role roll roof
  room root rope rots rows rubs ruby rude rugs ruin rule
  runs rush rust sack safe sage said sail sale salt same sand
  sang sank save says scan scar seal seam seas seat seed seek
  seem seen sees self sell send sent sets sewn sews shed shin ship shoe
  shop show shut sick side sigh sign silk sing sink site sits
  size skim skin skip skis slam slap slid slim slip
  slot slow snap snow soak soap
  sock soda sofa soft soil sold sole solo some song sons sore sort soul soup
  sour span spat spin spit spot star
  stay stem step stew stir stop subs such suit sums sung
  sunk suns sure swam swan swap sway swim tabs taco tags
  tail take tale talk tall tame tank tape taps tart task taxi team
  tear teas tech teen tees tell tend tens tent term test text than that them
  then they thin this thus tide tidy tied ties tile till tilt time
  tins tint tiny tips tire toad toes tofu told toll tone tons took
  tool tops tore torn toss tour town toys trap tray tree
  trim trip trot true tube tubs tuck tuna tune turn
  twig twin type typo undo unit upon urge used user uses vain
  vans vary vase vast verb very vest vets vice
  view vine visa vote wage wait wake
  walk wall want warm warn wash wave
  weak wear webs weed week weep weld well went were west wets what when
  wide wife wigs wild will
  wind wing wink wins wipe wire wise wish woke wolf wood
  wool word wore work worm worn wrap yaks yank yard yarn yawn yeah
  year yell yoga your yuck zero
  zips zone zoom
`.trim().split(/\s+/);

const levels = [
  [3, [2], ["A1"]],
  [3, [3], ["A1", "A2"]],
  [4, [3], ["A2"]],
  [4, [4], ["B1", "A2"]],
  [4, [4, 5], ["B1", "B2"]]
];
const meanings = {
  act: "행동하다", age: "나이", aim: "목표", ape: "유인원", arc: "호",
  ban: "금지하다", bat: "박쥐", bay: "만", bid: "값을 제시하다", bin: "통",
  bit: "조금", bow: "활", bud: "싹", bug: "벌레", bun: "작은 둥근 빵",
  cap: "모자", cub: "어린 동물", den: "동물의 굴", dip: "담그다",
  dot: "점", dye: "염료", eel: "장어", elf: "요정", fan: "부채",
  gel: "젤", gem: "보석", gym: "체육관", ham: "햄", hay: "건초",
  hen: "암탉", hop: "깡충 뛰다", hug: "껴안다", ink: "잉크",
  jam: "잼", jar: "병", jet: "제트기", lab: "실험실", lap: "무릎",
  lid: "뚜껑", lip: "입술", log: "통나무", mat: "매트", mud: "진흙",
  mug: "머그잔", nap: "낮잠", net: "그물", nut: "견과류", oak: "참나무",
  oar: "노", oat: "귀리", pan: "냄비", paw: "동물의 발", pea: "완두콩",
  pet: "반려동물", pin: "핀", pit: "구덩이", pod: "콩깍지", pot: "냄비",
  pup: "강아지", rag: "헝겊", rat: "쥐", ray: "빛줄기", rib: "갈비뼈",
  rod: "막대기", rub: "문지르다", rug: "깔개", sap: "수액", sip: "한 모금 마시다",
  sob: "흐느껴 울다", soy: "콩", sum: "합계", tag: "꼬리표", tap: "가볍게 두드리다",
  tax: "세금", tip: "끝부분", toe: "발가락", ton: "톤", tub: "통",
  wag: "흔들다", wax: "밀랍", web: "거미줄", wig: "가발", wit: "재치", zip: "지퍼",
  bare: "덮인 것이 없는", beam: "빛줄기", bend: "구부리다", bind: "묶다",
  bold: "대담한", bond: "유대", bore: "지루하게 하다", calf: "송아지", cart: "수레",
  clan: "씨족", clue: "단서", coil: "감다", colt: "어린 말", cone: "원뿔",
  core: "핵심", cove: "작은 만", dart: "작은 화살", dash: "황급히 달리다",
  deck: "갑판", dime: "10센트 동전", dive: "물속으로 뛰어들다", dove: "비둘기",
  drip: "물방울이 떨어지다", dusk: "해 질 무렵", echo: "메아리", emit: "내뿜다",
  fang: "송곳니", fare: "요금", fern: "고사리", flap: "펄럭이다", flaw: "결점",
  flea: "벼룩", foam: "거품", foil: "금속박", font: "글꼴", fuel: "연료",
  fuse: "퓨즈", gale: "강풍", gate: "문", gear: "장비",
  glue: "풀", gown: "드레스", grow: "자라다", gulf: "큰 만", hail: "우박",
  hare: "산토끼", harp: "하프", haze: "연무", heap: "더미", heel: "발꿈치",
  herb: "허브", herd: "동물 떼", hive: "벌집", hood: "두건", hoof: "발굽",
  horn: "뿔", hose: "호스", howl: "울부짖다", iris: "홍채", isle: "섬",
  kiln: "가마", knit: "뜨개질하다", knot: "매듭", lace: "끈", lane: "차선",
  lava: "용암", lawn: "잔디밭", leak: "새다", leap: "뛰어오르다", lens: "렌즈",
  lime: "라임", limp: "절뚝거리다", lint: "보풀", load: "짐", loaf: "빵 한 덩이",
  loan: "대출", loom: "베틀", loop: "고리", lure: "유인하다", lynx: "스라소니",
  mane: "갈기", mare: "암말", mast: "돛대", maze: "미로", meek: "온순한",
  mend: "수선하다", mesh: "그물망", mime: "몸짓으로 표현하다", mink: "밍크",
  mint: "박하", mist: "옅은 안개", moat: "성을 둘러싼 도랑", mold: "틀",
  mole: "두더지", moth: "나방", mule: "노새", mute: "소리를 끄다", myth: "신화",
  neon: "네온", newt: "영원", node: "마디", nook: "아늑한 구석", noun: "명사",
  ooze: "스며 나오다", opal: "오팔", orca: "범고래", oval: "타원형",
  pace: "속도", pail: "양동이", palm: "손바닥", pane: "창유리", pare: "껍질을 벗기다",
  pave: "포장하다", pawn: "체스의 졸", peak: "꼭대기", peck: "쪼다", peek: "슬쩍 보다",
  peel: "껍질을 벗기다", peep: "살짝 보다", peer: "또래", pest: "해충",
  pier: "부두", pike: "민물고기의 한 종류", pine: "소나무", pint: "파인트",
  pita: "납작한 빵의 한 종류", plea: "간청", plot: "줄거리", plow: "쟁기",
  plum: "자두", poem: "시", pole: "기둥", pond: "연못", pore: "모공",
  pork: "돼지고기", port: "항구", pout: "입을 삐죽 내밀다", prey: "먹이",
  puma: "퓨마", pupa: "번데기", purr: "가르랑거리다", raft: "뗏목",
  rake: "갈퀴", ramp: "경사로", rash: "발진", reap: "거두다", reed: "갈대",
  reef: "암초", reel: "감개", rein: "고삐", rind: "껍질", rink: "스케이트장",
  ripe: "익은", roam: "거닐다", roar: "으르렁거리다", robe: "긴 겉옷",
  rook: "체스의 룩", rosy: "장밋빛의", ruby: "루비", rune: "룬 문자",
  rust: "녹", sack: "자루", sage: "현자", sash: "띠", seam: "솔기",
  seep: "스며들다", shoo: "쫓아내다", sift: "체로 거르다", sigh: "한숨 쉬다",
  silk: "비단", sill: "창턱", silo: "곡물 저장고", site: "장소", skid: "미끄러지다",
  skim: "훑어보다", skit: "짧은 연극", slab: "두꺼운 판", sled: "썰매",
  slit: "길게 찢어진 틈", slug: "민달팽이", smug: "우쭐한", snag: "걸리다",
  snip: "싹둑 자르다", snug: "아늑한", soar: "높이 날다", sole: "발바닥",
  soot: "그을음", sow: "씨를 뿌리다", span: "길이", spun: "빙빙 돌았다",
  stag: "수사슴", stem: "줄기", stow: "챙겨 넣다", swan: "백조", swap: "맞바꾸다",
  sync: "동기화하다", tack: "압정", tact: "요령", tame: "길들이다",
  tarp: "방수포", taut: "팽팽한", teal: "청록색", tent: "텐트", thaw: "녹다",
  thud: "쿵 하는 소리", tick: "똑딱 소리", tier: "층", tilt: "기울이다",
  tine: "포크의 갈래", tint: "옅은 색조", toad: "두꺼비", toil: "힘들게 일하다",
  toll: "통행료", tone: "음색", toot: "빵 하는 소리를 내다", tote: "나르다",
  tram: "전차", trek: "긴 도보 여행을 하다", trim: "다듬다", trio: "세 명으로 이루어진 모임",
  trot: "빠른 걸음으로 가다", tuck: "밀어 넣다", tuft: "작은 다발", tuna: "참치",
  turf: "잔디", tusk: "엄니", twig: "작은 가지", undo: "되돌리다", urge: "권하다",
  vane: "바람개비 날개", veer: "방향을 바꾸다", veil: "베일", vent: "통풍구",
  vine: "덩굴", vole: "들쥐", wade: "물속을 걸어가다", waft: "공중에 떠다니다",
  wail: "큰 소리로 울다", wand: "지팡이", wane: "줄어들다", ware: "제품",
  warp: "휘다", wart: "사마귀", wary: "경계하는", wasp: "말벌", watt: "와트",
  weld: "용접하다", whey: "유청", whim: "변덕", whir: "윙윙거리다", wick: "심지",
  wilt: "시들다", wisp: "가느다란 한 줄기", wok: "웍", woof: "멍멍",
  wren: "굴뚝새", yam: "참마", yarn: "실", yawn: "하품하다", yelp: "날카롭게 소리치다",
  yoke: "멍에", yolk: "노른자", yurt: "천막집", zeal: "열의", zest: "열정", zinc: "아연"
};

function graph(words) {
  const patterns = new Map(), keys = new Map();
  for (const word of words) {
    const row = [];
    for (let i = 0; i < word.length; i++) {
      const key = word.slice(0, i) + "_" + word.slice(i + 1);
      row.push(key);
      if (!patterns.has(key)) patterns.set(key, []);
      patterns.get(key).push(word);
    }
    keys.set(word, row);
  }
  return { patterns, keys };
}

function shortestFrom(start, steps, { patterns, keys }) {
  const queue = [start];
  const visited = new Map([[start, { previous: null, depth: 0 }]]);
  const expanded = new Set();
  for (let i = 0; i < queue.length; i++) {
    const word = queue[i], depth = visited.get(word).depth;
    if (depth === steps) break;
    for (const key of keys.get(word)) {
      if (expanded.has(key)) continue;
      expanded.add(key);
      for (const next of patterns.get(key)) {
        if (visited.has(next)) continue;
        visited.set(next, { previous: word, depth: depth + 1 });
        queue.push(next);
      }
    }
  }
  return visited;
}

function pairsAtDistance(primary, nearby, steps, network) {
  const preferred = new Set(primary), reserve = new Set(nearby);
  const pairs = [], extended = [];
  for (const start of primary) {
    for (const [end, { depth }] of shortestFrom(start, steps, network)) {
      if (depth !== steps) continue;
      if (preferred.has(end)) pairs.push([start, end]);
      else if (reserve.has(end)) extended.push([start, end], [end, start]);
    }
  }
  // Sample pairs uniformly. Add neighboring levels when too few pairs are available,
  // retaining at least one word from the requested level.
  return pairs.length >= 600 ? pairs : pairs.concat(extended);
}

function backupPair(rng, words, steps, network) {
  for (const start of rng.shuffle(words)) {
    const targets = [...shortestFrom(start, steps, network)]
      .filter(([, { depth }]) => depth === steps).map(([word]) => word);
    if (targets.length) return [start, rng.pick(targets)];
  }
  return null;
}

function oneLetterApart(a, b) {
  if (a.length !== b.length) return false;
  let changes = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && ++changes > 1) return false;
  }
  return changes === 1;
}

PZ.register({
  id: "word_ladder", zone: "word", en: "Word Ladder", ko: "단어 사다리",
  icon: "🪜", desc: "한 번에 한 글자씩 바꿔 마지막 단어에 도착해요", levels: 5,

  generate(rng, level, ctx) {
    const [length, distances, bands] = levels[level - 1];
    const steps = rng.pick(distances);
    const entries = (ctx.words || []).filter(e => e.w.length === length);
    const validWords = PZ.uniq([...commonWords.filter(w => w.length === length), ...entries.map(e => e.w)]);
    const preferred = PZ.uniq(entries.filter(e => bands.includes(e.lv)).map(e => e.w));
    const nearBands = new Set(levels.flatMap(([, , group], i) =>
      Math.abs(i + 1 - level) === 1 ? group : []));
    const nearby = PZ.uniq(entries.filter(e => bands.includes(e.lv) || nearBands.has(e.lv)).map(e => e.w));
    const network = graph(rng.shuffle(validWords));
    const pairs = pairsAtDistance(preferred, nearby, steps, network);
    const [start, end] = pairs.length ? rng.pick(pairs) :
      backupPair(rng, nearby, steps, network) || backupPair(rng, validWords, steps, network);
    const visited = shortestFrom(start, steps, network);
    const path = [];
    for (let word = end; word !== null; word = visited.get(word).previous) path.push(word);
    path.reverse();
    const first = path[1];
    const meaning = entries.find(e => e.w === first)?.ko || meanings[first];
    const hint = meaning ? `첫 빈칸에 넣을 수 있는 단어는 ${PZ.josa("‘" + meaning + "’", "이라는/라는")} 뜻이에요.` :
      "각 줄을 바로 위 단어와 비교해요. 글자 하나만 바꿔야 해요.";
    return {
      prompt: "한 번에 한 글자만 바꿔 마지막 단어에 도착해요. 중간에도 영어 단어를 써요.",
      answer: path.slice(1, -1), start, end, steps, validWords,
      explain: `이렇게 이어 갈 수 있어요. ${path.join(" → ")}`,
      hints: [hint, `한 가지 방법으로 풀면 첫 빈칸 단어는 ${PZ.josa(first[0], "으로/로")} 시작해요.`]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    const ladder = h("ol", { class: "pz-word_ladder-rungs", "aria-label": "단어 사다리" });
    function addRung(node) {
      ladder.appendChild(h("li", { class: "pz-word_ladder-rung" }, [node]));
    }
    function endpoint(word, label) {
      return h("span", { class: "pz-word_ladder-endpoint" }, [
        h("span", { class: "pz-word_ladder-label", text: label }),
        h("strong", { lang: "en", text: word })
      ]);
    }
    addRung(endpoint(p.start, "시작"));
    const inputs = p.answer.map((_, i) => {
      const input = h("input", {
        type: "text", class: "pz-word_ladder-input", lang: "en", inputmode: "text",
        enterkeyhint: i < p.answer.length - 1 ? "next" : "done",
        autocapitalize: "off", autocomplete: "off", spellcheck: "false",
        maxlength: p.start.length, placeholder: "_ ".repeat(p.start.length).trim(),
        "aria-label": `${i + 1}번째 빈칸 단어`
      });
      addRung(input);
      return input;
    });
    addRung(endpoint(p.end, "도착"));
    ui.area.appendChild(ladder);
    function submit() {
      if (ui.locked) return;
      ui.submit(inputs.map(input => PZ.norm(input.value)));
      confirm.disabled = true;
    }
    inputs.forEach((input, i) => input.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing || ui.locked) return;
      event.preventDefault();
      if (inputs[i + 1]) inputs[i + 1].focus();
      else submit();
    }));
    const confirm = ui.button("확인", submit);
    ui.onReveal(answer => {
      inputs.forEach((input, i) => {
        input.value = answer[i];
        input.classList.add("pz-word_ladder-revealed");
      });
    });
  },

  check(p, response) {
    if (!Array.isArray(response) || response.length !== p.steps - 1) return false;
    const valid = new Set(p.validWords);
    let previous = p.start;
    for (const entry of response) {
      const word = PZ.norm(entry);
      if (typeof entry !== "string" || !valid.has(word) || !oneLetterApart(previous, word)) return false;
      previous = word;
    }
    return oneLetterApart(previous, p.end);
  },
  wrong(p) { return p.answer.map(() => p.start); }
});
})();

;
/* ==== types/word_pairs.js ==== */
(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";
const text = value => hasText(value) ? value.trim() : "";
const textList = (value, size) => Array.isArray(value) && value.length === size && [...value].every(hasText);
const distinct = values => new Set(values.map(PZ.norm)).size === values.length;

function items(name, level, ctx, usable) {
  const bank = (ctx?.bank ?? PZ.bank)?.[name];
  if (!Array.isArray(bank)) return [];
  const valid = bank.filter(item => item && hasText(item.id) && usable(item));
  const neighborLevels = [level];
  for (let d = 1; d < 5; d++) neighborLevels.push(level - d, level + d);
  const shelves = neighborLevels.filter(lv => lv >= 1 && lv <= 5)
    .map(lv => valid.filter(item => item.lv === lv)).filter(list => list.length);
  const [nearest = [], ...neighbors] = shelves;
  // Samples have four authored items per level. Borrow one nearby sample for a five-item round.
  const sampleId = new RegExp(`^${name}-s\\d+$`);
  if (nearest.length === 4 && nearest.every(item => sampleId.test(item.id))) {
    const spare = neighbors.flat().find(item => sampleId.test(item.id));
    if (spare) return [...nearest, spare];
  }
  return nearest;
}

function unavailable() {
  return {
    unavailable: true, answer: null, prompt: "지금 풀 수 있는 문제가 없어요.",
    explain: "이 문제를 건너뛰어요.", hints: ["다음 문제에서 다시 도전해 봐요."]
  };
}

function skip(ui) {
  const button = ui.button("건너뛰기", () => {
    if (ui.locked) return;
    button.disabled = true;
    ui.submit(null);
  });
}

function afterChoice(wrap, ui, reveal) {
  let revealed = false;
  const show = correct => {
    if (revealed) return;
    revealed = true;
    reveal(correct);
  };
  ui.onReveal(() => show(false));
  wrap.addEventListener("click", event => {
    if (ui.locked && event.target.closest("[data-pz-opt]")) show(true);
  });
}

// Shared bank validation and rendering conventions for Phase 2b.
PZ.moreBank = { hasText, text, textList, distinct, items, unavailable, skip, afterChoice };

function usable(item) {
  return [item.title, item.explain].every(hasText) &&
    Array.isArray(item.pairs) && item.pairs.length === 4 && [...item.pairs].every(pair => textList(pair, 2)) &&
    [0, 1].every(i => distinct(item.pairs.map(pair => pair[i])));
}
const list = (level, ctx) => items("pairs", level, ctx, usable);

PZ.register({
  id: "word_pairs", zone: "word", ko: "짝 단어", en: "Word Pairs", icon: "🧲",
  desc: "서로 어울리는 영어 낱말을 한 쌍씩 이어요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const entries = list(level, ctx);
    if (!entries.length) return unavailable();
    const item = PZ.bankPick(entries, ctx);
    const pairs = item.pairs.map(([left, right]) => [left.trim(), right.trim()]);
    const translations = pairs.map((_, i) => Array.isArray(item.pairs_ko?.[i]) ? item.pairs_ko[i] : []);
    return {
      itemId: item.id, title: item.title, compound: PZ.norm(item.kind) === "compound words",
      left: rng.shuffle(pairs.map(([left]) => left)),
      right: rng.shuffle(pairs.map(([, right]) => right)),
      korean: [0, 1].map(side => Object.fromEntries(pairs.map((pair, i) => [pair[side], text(translations[i][side])]))),
      answer: Object.fromEntries(pairs), hintWord: rng.pick(pairs)[0],
      prompt: "왼쪽 낱말을 고른 뒤 오른쪽에서 알맞은 짝을 눌러 이어요.",
      explain: item.explain,
      hints: ["낱말의 우리말 뜻을 보고 서로 어울리는 짝을 생각해 봐요.", "짝 하나를 먼저 이어 둘게요."]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return skip(ui);
    const h = PZ.h;
    let selected = null, meanings = false, fixed = null;
    const links = new Map();
    const cards = [new Map(), new Map()];
    const ownerOf = right => [...links].find(([, link]) => link.right === right)?.[0];
    const unlink = left => { if (left !== fixed) links.delete(left); };
    function link(left, right) {
      const used = new Set([...links.values()].map(value => value.number));
      links.set(left, { right, number: [1, 2, 3, 4].find(number => !used.has(number)) });
    }
    function paint(graded = false) {
      cards.forEach((column, side) => {
        for (const [value, { button, meaning, badge }] of column) {
          const left = side === 0 ? value : ownerOf(value);
          const linked = links.get(left);
          const active = side === 0 && selected === value;
          const isFixed = fixed !== null && left === fixed;
          button.disabled = graded || isFixed;
          button.setAttribute("aria-pressed", String(active || !!linked));
          button.classList.toggle("pz-word_pairs-active", active);
          button.dataset.link = linked?.number || "";
          button.dataset.result = graded ? (linked?.right === p.answer[left] ? "ok" : "no") : isFixed ? "ok" : "";
          meaning.hidden = !meanings || !meaning.textContent;
          badge.hidden = !linked;
          badge.textContent = linked ? String(linked.number) : "";
          if (graded && linked) badge.textContent += linked.right === p.answer[left] ? "✓" : "✕";
        }
      });
      confirm.disabled = graded || links.size !== p.left.length;
    }
    function choose(side, value) {
      if (ui.locked) return;
      if (side === 0) {
        if (links.has(value)) unlink(value);
        else selected = selected === value ? null : value;
      } else {
        const owner = ownerOf(value);
        if (owner !== undefined) unlink(owner);
        else if (selected !== null) {
          link(selected, value);
          selected = null;
        }
      }
      paint();
    }
    function column(side, words) {
      return h("div", { class: "pz-word_pairs-column" }, words.map(word => {
        const meaning = h("small", { class: "pz-word_pairs-meaning", lang: "ko", text: p.korean[side][word] });
        const badge = h("span", { class: "pz-word_pairs-badge", hidden: "" });
        const button = h("button", {
          type: "button", class: "pz-word_pairs-card", onclick: () => choose(side, word)
        }, [h("span", { class: "pz-word_pairs-text" }, [h("span", { lang: "en", text: word }), meaning]), badge]);
        cards[side].set(word, { button, meaning, badge });
        return button;
      }));
    }
    function reveal(correct) {
      meanings = true;
      paint(true);
      if (correct && !p.compound) return;
      el.append(h("ul", { class: "pz-word_pairs-reveal", "aria-label": "올바른 짝" }, p.left.map(left => {
        const right = p.answer[left];
        const result = p.compound ? `${left} + ${right} = ${left}${right}` : `${left} ↔ ${right}`;
        return h("li", { lang: "en", text: result });
      })));
    }
    const confirm = ui.button("확인", () => {
      if (ui.locked || links.size !== p.left.length) return;
      const response = Object.fromEntries(p.left.map(left => [left, links.get(left).right]));
      if (PZ.types.word_pairs.check(p, response)) reveal(true);
      ui.submit(response);
    }, "pz-word_pairs-confirm");
    el.append(h("p", { class: "pz-word_pairs-title", lang: "en", text: p.title }),
      h("div", { class: "pz-word_pairs-columns" }, [column(0, p.left), column(1, p.right)]));
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        const left = p.hintWord, right = p.answer[left];
        links.delete(left);
        links.delete(ownerOf(right));
        link(left, right);
        if (selected === left) selected = null;
        fixed = left;
      }
      paint();
    });
    ui.onReveal(() => reveal(false));
  },
  check(p, response) {
    return !p.unavailable && response !== null && typeof response === "object" && !Array.isArray(response) &&
      Object.keys(response).length === p.left.length &&
      p.left.every(word => Object.hasOwn(response, word) && response[word] === p.answer[word]);
  },
  wrong(p) {
    if (p.unavailable) return null;
    const [a, b] = p.left;
    return { ...p.answer, [a]: p.answer[b], [b]: p.answer[a] };
  }
});
})();

;
/* ==== types/word_search.js ==== */
(() => {
"use strict";

const right = [0, 1], down = [1, 0], diagonal = [1, 1], otherDiagonal = [1, -1];
const forward = [right, down];
const diagonalForward = [...forward, diagonal, otherDiagonal];
const allDirections = [...diagonalForward, ...diagonalForward.map(([r, c]) => [-r, -c])];
const levels = [
  [7, 4, 3, 5, ["A1"], forward, forward],
  [8, 5, 3, 6, ["A1", "A2"], forward, forward],
  [10, 6, 4, 7, ["A2"], diagonalForward, [right, down, diagonal]],
  [11, 7, 5, 9, ["B1", "A2"], diagonalForward, diagonalForward],
  [12, 8, 5, 10, ["B1", "B2"], allDirections, allDirections]
];
const fallback = [
  ["apple", "A1", "사과"], ["bird", "A1", "새"], ["bread", "A1", "빵"],
  ["cake", "A1", "케이크"], ["desk", "A1", "책상"], ["milk", "A1", "우유"],
  ["lemon", "A1", "레몬"], ["shoe", "A1", "신발"], ["tiger", "A1", "호랑이"],
  ["bridge", "A2", "다리"], ["cloud", "A2", "구름"], ["desert", "A2", "사막"],
  ["jacket", "A2", "재킷"], ["pocket", "A2", "주머니"], ["shadow", "A2", "그림자"],
  ["turtle", "A2", "거북이"], ["window", "A2", "창문"],
  ["balance", "B1", "균형"], ["harvest", "B1", "수확"], ["whisper", "B1", "속삭이다"],
  ["shelter", "B1", "피난처"], ["content", "B1", "내용"], ["flexible", "B1", "유연한"],
  ["boundary", "B2", "경계"], ["curiosity", "B2", "호기심"],
  ["estimate", "B2", "추정하다"], ["principle", "B2", "원칙"]
].map(([w, lv, ko]) => ({ w, lv, ko }));
const alphabet = "abcdefghijklmnopqrstuvwxyz";
const reverse = word => [...word].reverse().join("");

function pickTargets(rng, entries, count, showMeanings) {
  const chosen = [];
  for (const entry of rng.shuffle(entries)) {
    const { w, ko } = entry;
    const back = reverse(w);
    if (w === back || chosen.some(other =>
      w.includes(other.w) || back.includes(other.w) ||
      other.w.includes(w) || other.w.includes(back) || (showMeanings && ko === other.ko))) continue;
    chosen.push(entry);
    if (chosen.length === count) return chosen;
  }
  return null;
}

function placeWords(rng, size, targets, directions, required) {
  const grid = Array(size * size).fill("");
  const order = targets.slice().sort((a, b) => b.w.length - a.w.length);
  const requiredOrder = rng.shuffle(required);
  const placements = [];
  for (const entry of order) {
    const { w } = entry;
    const variants = requiredOrder.length ? [requiredOrder.pop()] : directions;
    const options = [];
    for (const [dr, dc] of variants) {
      const offset = dr * size + dc;
      for (let r = 0; r < size; r++) {
        const endRow = r + dr * (w.length - 1);
        if (endRow < 0 || endRow >= size) continue;
        for (let c = 0; c < size; c++) {
          const endCol = c + dc * (w.length - 1);
          if (endCol < 0 || endCol >= size) continue;
          const start = r * size + c;
          let i = 0;
          while (i < w.length && (!grid[start + offset * i] || grid[start + offset * i] === w[i])) i++;
          if (i === w.length) options.push({ start, offset });
        }
      }
    }
    if (!options.length) return null;
    const { start, offset } = rng.pick(options);
    const cells = Array.from(w, (letter, i) => {
      const index = start + offset * i;
      grid[index] = letter;
      return index;
    });
    placements.push({ word: w, cells });
  }
  return { grid, placements };
}

function occursOnlyOnPath(grid, size, { word, cells }) {
  // Check all eight reading directions, including directions disabled in play.
  const start = cells[0], step = cells[1] - start;
  for (let pos = 0; pos < grid.length; pos++) {
    if (grid[pos] !== word[0]) continue;
    const row = Math.floor(pos / size), col = pos % size;
    for (const [dr, dc] of allDirections) {
      const lastRow = row + dr * (word.length - 1), lastCol = col + dc * (word.length - 1);
      const offset = dr * size + dc;
      if (lastRow < 0 || lastRow >= size || lastCol < 0 || lastCol >= size ||
          (pos === start && offset === step)) continue;
      let i = 1;
      while (i < word.length && grid[pos + offset * i] === word[i]) i++;
      if (i === word.length) return false;
    }
  }
  return true;
}

function build(rng, entries, config, showMeanings, attempts) {
  const [size, count, , , , directions, required] = config;
  if (entries.length < count) return null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const targets = pickTargets(rng, entries, count, showMeanings);
    if (!targets) continue;
    const layout = placeWords(rng, size, targets, directions, required);
    if (!layout || !layout.placements.every(path => occursOnlyOnPath(layout.grid, size, path))) continue;
    for (let fill = 0; fill < 8; fill++) {
      const grid = layout.grid.map(letter => letter || alphabet[rng.int(0, 25)]);
      if (layout.placements.every(path => occursOnlyOnPath(grid, size, path))) {
        return { grid, placements: layout.placements, targets };
      }
    }
  }
  return null;
}

function straightCells(size, from, to) {
  const rowDiff = Math.floor(to / size) - Math.floor(from / size);
  const colDiff = to % size - from % size;
  if (rowDiff && colDiff && Math.abs(rowDiff) !== Math.abs(colDiff)) return [];
  const step = Math.sign(rowDiff) * size + Math.sign(colDiff);
  return Array.from({ length: 1 + Math.max(Math.abs(rowDiff), Math.abs(colDiff)) },
    (_, i) => from + i * step);
}

PZ.register({
  id: "word_search", zone: "word", en: "Word Search", ko: "단어 찾기",
  icon: "🔎", desc: "글자판에 숨은 영어 단어를 찾아요", levels: 5,

  generate(rng, level, ctx) {
    const config = levels[level - 1];
    const [size, , min, max, bands] = config;
    const showMeanings = level >= 4;
    const fits = ({ w }) => w.length >= min && w.length <= max;
    const entries = (ctx.words || []).filter(fits);
    const nearBands = new Set(levels.flatMap(([, , , , group], i) =>
      Math.abs(i + 1 - level) === 1 ? group : []));
    const preferred = entries.filter(e => bands.includes(e.lv));
    const nearby = entries.filter(e => bands.includes(e.lv) || nearBands.has(e.lv));
    const reserve = fallback.filter(fits);
    const result = build(rng, preferred, config, showMeanings, 12) ||
      build(rng, nearby, config, showMeanings, 10) ||
      build(rng, entries, config, showMeanings, 10) ||
      build(rng, reserve, config, showMeanings, 24) ||
      build(PZ.rng("word-search-reserve-" + level), reserve, config, showMeanings, 48);
    const { grid, placements, targets } = result;
    const answer = targets.map(e => e.w).sort();
    const example = targets[0];
    const examplePath = placements.find(path => path.word === example.w).cells;
    const row = Math.floor(examplePath[0] / size) + 1;
    const col = examplePath[0] % size + 1;
    return {
      prompt: showMeanings ? "뜻에 맞는 영어 단어를 찾아 첫 글자부터 끝 글자까지 이어요." :
        "목록의 영어 단어를 찾아 첫 글자부터 끝 글자까지 이어요.",
      answer, size, grid, placements, showMeanings,
      targets: targets.map(({ w, ko }) => ({ word: w, label: showMeanings ? ko : w })),
      explain: `글자판에 숨은 단어: ${answer.join(", ")}`,
      hints: [
        showMeanings ? `‘${example.ko}’에 해당하는 단어는 ${PZ.josa(example.w[0], "으로/로")} 시작해요.` :
          `목록의 첫 단어는 ${PZ.josa("‘" + example.ko + "’", "이라는/라는")} 뜻이에요.`,
        `목록의 첫 단어는 위에서 ${row}번째 줄, 왼쪽에서 ${col}번째 칸에서 시작해요.`
      ]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    const wrap = h("div", { class: "pz-word_search-wrap" });
    const scroller = h("div", { class: "pz-word_search-scroll" });
    const board = h("div", { class: "pz-word_search-board", role: "group", "aria-label": "단어 찾기 글자판" });
    board.style.setProperty("--pz-word_search-size", p.size);
    const list = h("ul", { class: "pz-word_search-list", "aria-label": "찾을 단어" });
    const labels = new Map(p.targets.map(({ word, label }) => [
      word, h("li", { lang: p.showMeanings ? "ko" : "en", text: label })
    ]));
    const controls = h("div", { class: "pz-word_search-scroll-controls", "data-size": p.size });
    for (const [label, direction] of [["← 왼쪽 칸", -1], ["오른쪽 칸 →", 1]]) {
      controls.appendChild(h("button", { type: "button", class: "pz-word_search-scroll-button",
        text: label, onclick: () => scroller.scrollBy({ left: direction * 160 }) }));
    }
    const found = new Set();
    let pending = null, drag = null;
    const cells = p.grid.map((letter, i) => h("button", {
      type: "button", class: "pz-word_search-cell", "data-cell": i, lang: "en", text: letter,
      "aria-label": `${Math.floor(i / p.size) + 1}행 ${i % p.size + 1}열 ${letter}`,
      onclick: event => { if (event.detail === 0) tap(i); }
    }));
    board.append(...cells);
    scroller.append(board);
    list.append(...labels.values());
    wrap.append(scroller, controls);
    el.append(wrap, list);

    function paintPreview(path) {
      const selected = new Set(path);
      cells.forEach((cell, i) => cell.classList.toggle("pz-word_search-preview", selected.has(i)));
    }
    function finish(path) {
      paintPreview([]);
      const match = p.placements.find(({ cells: route }) =>
        route.length === path.length && route.every((cell, i) => cell === path[i]));
      if (!match || found.has(match.word) || ui.locked) return;
      found.add(match.word);
      for (const i of match.cells) cells[i].classList.add("pz-word_search-found");
      labels.get(match.word).classList.add("pz-word_search-done");
      if (found.size === p.answer.length) submit();
    }
    function tap(i) {
      if (ui.locked) return;
      if (pending === null || pending === i) {
        pending = pending === i ? null : i;
        paintPreview(pending === null ? [] : [i]);
      } else {
        const path = straightCells(p.size, pending, i);
        pending = null;
        finish(path);
      }
    }
    function hit(event) {
      const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cell]");
      return cell && cell.parentNode === board ? Number(cell.dataset.cell) : null;
    }
    board.addEventListener("pointerdown", event => {
      if (ui.locked || drag || event.button !== 0 || !event.isPrimary) return;
      const from = hit(event);
      if (from === null) return;
      drag = { id: event.pointerId, from, moved: false };
      board.setPointerCapture(event.pointerId);
      paintPreview([from]);
    });
    board.addEventListener("pointermove", event => {
      if (ui.locked || !drag || event.pointerId !== drag.id) return;
      const to = hit(event);
      if (to === null) return;
      if (to !== drag.from) drag.moved = true;
      paintPreview(straightCells(p.size, drag.from, to));
    });
    board.addEventListener("pointerup", event => {
      if (!drag || event.pointerId !== drag.id) return;
      const { from, moved } = drag;
      drag = null;
      const to = hit(event);
      if (to === from && !moved) {
        tap(from);
      } else {
        pending = null;
        finish(to === null ? [] : straightCells(p.size, from, to));
      }
    });
    function cancelDrag() {
      if (!drag) return;
      drag = null;
      paintPreview(pending === null ? [] : [pending]);
    }
    board.addEventListener("pointercancel", cancelDrag);
    board.addEventListener("lostpointercapture", cancelDrag);
    function submit() {
      if (ui.locked) return;
      ui.submit([...found].sort());
      confirm.disabled = true;
      cells.forEach(cell => { cell.disabled = true; });
    }
    const confirm = ui.button("포기하고 확인", submit);
    ui.onReveal(() => {
      paintPreview([]);
      p.placements.forEach(({ word, cells: route }) => {
        if (found.has(word)) return;
        labels.get(word).classList.add("pz-word_search-revealed-label");
        route.forEach(i => cells[i].classList.add("pz-word_search-revealed"));
      });
    });
  },

  check(p, response) {
    if (!Array.isArray(response) || response.length !== p.answer.length) return false;
    return response.every(word => typeof word === "string") &&
      PZ.eq(response.map(PZ.norm), p.answer);
  },
  wrong() { return []; }
});
})();

;
/* ==== ui.js ==== */
/* MY Puzzle Lab · 퍼즐 한 문제 화면 (Claude)
 * PZ.mount(host, puzzle, { onResult({correct, response, ms, hints}) }) 로 한 문제를 띄워요.
 * 유형의 render(el, p, ui) 가 받는 ui 도구는 여기서 만들어요. 계약은 SPEC.md "ui".
 */
(function () {
"use strict";
const PZ = window.PZ, h = PZ.h;

PZ.mount = function (host, p, opt) {
  opt = opt || {};
  const t = PZ.types[p.type];
  host.innerHTML = "";
  const t0 = Date.now();
  let hintsUsed = 0, extra = 0, done = false;
  const used = () => Math.min(3, hintsUsed + extra);   // 서버 기록(pz_plays.hints)은 0~3
  const revealers = [], hintFns = [];
  const hintLabel = left => left > 0 ? `💡 힌트 (${left}) · −${PZ.HINT_COST}점` : "💡 힌트 없음";

  const head = h("div", { class: "pz-q" }, [
    h("span", { class: "pz-q-tag", text: `${t.icon} ${t.ko} · ${"★".repeat(p.level)}` }),
    h("p", { class: "pz-prompt", text: p.prompt })
  ]);
  const board = h("div", { class: "pz-board", "data-type": p.type });
  const area = h("div", { class: "pz-area" });
  const actions = h("div", { class: "pz-actions" });
  const hintBox = h("ol", { class: "pz-hints" });
  const result = h("div", { class: "pz-result", role: "status", "aria-live": "polite" });
  const hintBtn = h("button", { type: "button", class: "pz-btn pz-hint-btn", text: hintLabel(p.hints.length), onclick: () => {
    if (done || hintsUsed >= p.hints.length) return;
    const k = hintsUsed++;
    hintBox.appendChild(h("li", { text: p.hints[k] }));
    hintBtn.textContent = hintLabel(p.hints.length - hintsUsed);
    hintBtn.disabled = hintsUsed >= p.hints.length;
    hintFns.forEach(fn => { try { fn(k); } catch (e) { console.warn(e); } });
  } });
  actions.appendChild(hintBtn);
  host.append(head, board, area, actions, hintBox, result);

  const ui = {
    area, actions, lang: "ko",
    get locked() { return done; },
    submit(response) {
      if (done) return;
      let correct = false;
      try { correct = !!t.check(p, response); } catch (e) { console.warn(e); }
      done = true;
      host.classList.add("pz-locked");
      area.querySelectorAll("button,input,select").forEach(b => { if (!b.classList.contains("pz-keep")) b.disabled = true; });
      hintBtn.disabled = true;
      const ms = Date.now() - t0;
      result.className = "pz-result " + (correct ? "ok" : "no");
      result.innerHTML = "";
      const pts = PZ.points(correct, used());
      result.append(
        h("strong", { text: correct ? `정답이에요! 🎉 +${pts}점` + (pts < 10 ? ` (${[extra ? "단서" : "", hintsUsed ? `힌트 ${hintsUsed}개` : ""].filter(Boolean).join("·")} −${10 - pts}점)` : "") : "아쉬워요. 다시 생각해 봐요." }),
        h("p", { class: "pz-explain", text: p.explain })
      );
      if (!correct) revealers.forEach(fn => { try { fn(p.answer); } catch (e) { console.warn(e); } });
      area.querySelectorAll("[data-pz-opt]").forEach(b => {
        if (PZ.eq(JSON.parse(b.dataset.pzOpt), p.answer)) b.classList.add("is-answer");
      });
      if (opt.onResult) opt.onResult({ correct, response, ms, hints: used(), asked: hintsUsed });
    },
    choices(options, o) {
      o = o || {};
      const wrap = h("div", { class: "pz-choices" + (o.cols ? " cols-" + o.cols : "") });
      options.forEach((op, i) => {
        const b = h("button", { type: "button", class: "pz-choice", "data-pz-opt": JSON.stringify(op), onclick: () => {
          b.classList.add("is-picked"); ui.submit(op);
        } }, [h("span", { class: "pz-choice-no", text: "ABCDEF"[i] })]);
        const c = o.render ? o.render(op, i) : String(op);
        b.appendChild(typeof c === "string" ? h("span", { class: "pz-choice-txt", text: c }) : c);
        wrap.appendChild(b);
      });
      area.appendChild(wrap);
      return wrap;
    },
    input(o) {
      o = o || {};
      const inp = h("input", { class: "pz-input", type: o.type === "number" ? "text" : "text", inputmode: o.type === "number" ? "numeric" : "text",
        placeholder: o.placeholder || "답을 쓰세요", maxlength: o.maxlength || 40, autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      const go = () => {
        const v = inp.value.trim(); if (!v) return inp.focus();
        ui.submit(o.type === "number" ? Number(v.replace(/[^\d.-]/g, "")) : v);
      };
      inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
      const row = h("div", { class: "pz-input-row" }, [inp, h("button", { type: "button", class: "pz-btn pz-go", text: "확인", onclick: go })]);
      area.appendChild(row);
      setTimeout(() => { if (!done && matchMedia("(pointer:fine)").matches) inp.focus(); }, 50);
      return inp;
    },
    button(label, fn, cls) {
      const b = h("button", { type: "button", class: "pz-btn " + (cls || ""), text: label, onclick: fn });
      actions.insertBefore(b, hintBtn);
      return b;
    },
    onReveal(fn) { revealers.push(fn); },
    // 힌트 버튼 말고 다른 도움(단서 더 열기)으로 점수가 깎이는 유형용: n = 힌트 몇 개와 같은 값인지
    setCost(n) { extra = n; },
    get worth() { return PZ.points(true, used()); },   // 지금 맞히면 받는 점수
    onHint(fn) { hintFns.push(fn); },   // fn(k): 힌트 k(0부터)를 연 직후
    // 영어 문제의 우리말 풀이를 접었다 폈다 하는 버튼 (Quiz·Wit 연구소). 답을 낸 뒤에도 눌러 볼 수 있어요.
    koHelp(text) {
      if (!text) return null;
      const box = h("p", { class: "pz-ko-help", lang: "ko", text }); box.hidden = true;
      const label = () => box.hidden ? "🇰🇷 우리말 보기" : "🇰🇷 우리말 숨기기";
      const b = h("button", { type: "button", class: "pz-btn pz-ko-btn pz-keep", text: "🇰🇷 우리말 보기", onclick: () => { box.hidden = !box.hidden; b.textContent = label(); } });
      board.insertAdjacentElement("afterend", box);
      actions.insertBefore(b, hintBtn);
      return b;
    }
  };

  try { t.render(board, p, ui); }
  catch (e) { console.error(e); board.textContent = "이 문제를 그리지 못했어요."; }
  return ui;
};
})();

;
/* ==== app.js ==== */
/* MY Puzzle Lab · 앱 화면 (Claude)
 * 홈(오늘의 퍼즐 + 연구소 4곳) → 연구소(유형 목록) → 유형(레벨 고르기) → 5문제 도전 → 결과.
 * 진행 상황: PZ_SERVER.loadProgress/saveProgress (Supabase pz_progress) + localStorage 캐시.
 * 푼 기록: PZ_SERVER.savePlay (Supabase pz_plays). 서버가 없으면(로컬 미리보기) 기기에만 저장해요.
 *
 * 진행 데이터 모양: { v:1, types: { <typeId>: { open: 1..5, stars: {"1":3,"2":1} } },
 *                    solved: 정답 수, played: 푼 수, days: ["2026-12-09", ...최근 60일], daily: { "2026-12-09": 4 },
 *                    escape: { "lab:easy": { stars, best(초), n } } }   ← 탈출 미션 (escape.js)
 */
(function () {
"use strict";
const PZ = window.PZ, h = PZ.h;
const ROUND = 5;          // 한 번 도전하면 5문제
const PASS = 4;           // 4문제 이상 맞히면 다음 레벨이 열려요
let me = { email: "", name: "", admin: false };
let prog = null;
const $app = () => document.getElementById("app");

/* ---------- 날짜 (한국 시간) ---------- */
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

/* ---------- 진행 상황 ---------- */
const LKEY = () => "pz_prog@" + (me.email || "guest");
function blank() { return { v: 1, types: {}, solved: 0, played: 0, days: [], daily: {}, escape: {} }; }
function tp(id) { return prog.types[id] || (prog.types[id] = { open: 1, stars: {} }); }
function saveLocal() { try { localStorage.setItem(LKEY(), JSON.stringify(prog)); } catch (e) {} }
let saveTimer = null;
function persist() {
  saveLocal();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { if (window.PZ_SERVER) window.PZ_SERVER.saveProgress(prog).catch(e => console.warn("progress", e)); }, 800);
}
function merge(a, b) {          // 두 기기 기록 합치기: 더 많이 연 쪽, 별은 큰 값
  const m = blank();
  for (const src of [a, b]) {
    if (!src || !src.types) continue;
    for (const id in src.types) {
      const t = m.types[id] || (m.types[id] = { open: 1, stars: {} }), s = src.types[id];
      t.open = Math.max(t.open, s.open || 1);
      for (const k in s.stars || {}) t.stars[k] = Math.max(t.stars[k] || 0, s.stars[k]);
    }
    m.solved = Math.max(m.solved, src.solved || 0);
    m.played = Math.max(m.played, src.played || 0);
    m.days = PZ.uniq(m.days.concat(src.days || [])).sort().slice(-60);
    for (const d in src.daily || {}) m.daily[d] = Math.max(m.daily[d] || 0, src.daily[d]);
    for (const k in src.escape || {}) {   // 탈출 미션: 별은 큰 값, 기록(초)은 작은 값, 횟수는 큰 값
      const s = src.escape[k], e = m.escape[k];
      m.escape[k] = e ? { stars: Math.max(e.stars, s.stars || 0), best: Math.min(e.best, s.best || 1e9), n: Math.max(e.n, s.n || 0) } : { stars: s.stars || 0, best: s.best || 0, n: s.n || 0 };
    }
  }
  return m;
}
function streak() {
  const set = new Set(prog.days); let n = 0;
  let d = new Date(today() + "T00:00:00Z");
  if (!set.has(today())) d = new Date(d - 864e5);
  while (set.has(d.toISOString().slice(0, 10))) { n++; d = new Date(d - 864e5); }
  return n;
}

/* ---------- 오늘의 퍼즐: 날짜로 정하는 5문제 (모두 같은 문제) ---------- */
function dailySet(day) {
  const r = PZ.rng("daily:" + day);
  const zones = PZ.ZONES.map(z => z.id).filter(z => typesIn(z).length);
  const picks = [];
  zones.forEach(z => picks.push(r.pick(typesIn(z))));
  const rest = PZ.order.filter(id => usable(id) && !picks.includes(id));
  while (picks.length < ROUND && rest.length) picks.push(rest.splice(r.int(0, rest.length - 1), 1)[0]);
  const levels = [2, 2, 3, 3, 4];
  return r.shuffle(picks).slice(0, ROUND).map((id, i) => ({ type: id, level: levels[i], seed: "d" + day + "-" + i }));
}

/* ---------- 화면 공통 ---------- */
function crumb(items) {
  return h("nav", { class: "pz-crumb", "aria-label": "위치" }, items.map((it, i) =>
    i < items.length - 1 ? h("a", { href: it[1], text: it[0] }) : h("span", { text: it[0] })));
}
function starStr(n, max) { return "★".repeat(n) + "☆".repeat((max || 3) - n); }
function zoneOf(id) { return PZ.ZONES.find(z => z.id === id); }
const SHOW_ORDER = ["number_sequence", "number_grid", "symbol_math", "balance_scale", "magic_square",
  "cipher_code", "logic_grid", "truth_liar",
  "figure_sequence", "figure_matrix", "odd_figure", "mirror_rotate", "maze_path", "cube_net", "matchstick",
  "crossword", "word_search", "anagram", "missing_letters", "word_ladder", "odd_word_out", "categories", "word_jigsaw", "word_chain", "word_pairs", "hidden_word",
  "quiz_choice", "quiz_ox", "quiz_match", "clue_ladder", "short_answer", "fact_or_fake", "ordering",
  "riddle", "idiom", "proverb", "pun",
  "pair_match", "same_picture", "spot_difference", "hidden_object", "visual_scanning", "shadow_match", "memory"];
const rank = id => { const i = SHOW_ORDER.indexOf(id); return i < 0 ? 99 : i; };
// 문항 은행 유형(Quiz·Wit)은 은행이 비어 있으면 숨겨요
function usable(id) { const t = PZ.types[id]; try { return !t.bankSize || t.bankSize(1, PZ.ctx()) > 0; } catch (e) { return false; } }
function typesIn(zone) { return PZ.order.filter(id => PZ.types[id].zone === zone && usable(id)).sort((a, b) => rank(a) - rank(b)); }
function zoneStats(zone) {
  const ids = typesIn(zone); let got = 0;
  ids.forEach(id => { const t = prog.types[id]; if (t) for (const k in t.stars) got += t.stars[k]; });
  return { got, max: ids.reduce((s, id) => s + PZ.types[id].levels * 3, 0) };
}

/* ---------- 홈 ---------- */
function home() {
  const el = $app(); el.innerHTML = "";
  const d = today(), done = prog.daily[d];
  const hero = h("section", { class: "pz-hero" }, [
    h("div", {}, [
      h("p", { class: "pz-hello", text: `${me.name || "친구"}님, 오늘도 머리 말랑말랑하게! 🧠` }),
      h("div", { class: "pz-stats" }, [
        stat("🔥", streak() + "일", "연속"), stat("✅", prog.solved, "맞힌 퍼즐"), stat("⭐", totalStars(), "모은 별")
      ])
    ])
  ]);
  const daily = h("a", { class: "pz-daily" + (done != null ? " is-done" : ""), href: "#/daily" }, [
    h("span", { class: "pz-daily-ico", text: "📅" }),
    h("span", { class: "pz-daily-txt" }, [
      h("strong", { text: "오늘의 퍼즐 5" }),
      h("small", { text: done != null ? `오늘 ${done}/${ROUND} 맞혔어요 · 다시 풀어도 돼요` : "연구소마다 한 문제씩, 오늘만 나오는 퍼즐" })
    ]),
    h("span", { class: "pz-go", text: done != null ? "다시" : "시작" })
  ]);
  const zones = h("section", { class: "pz-zones" }, PZ.ZONES.filter(z => typesIn(z.id).length).map(z => {
    const s = zoneStats(z.id);
    return h("a", { class: "pz-zone zone-" + z.id, href: "#/zone/" + z.id }, [
      h("span", { class: "pz-zone-ico", text: z.icon }),
      h("strong", { lang: "en", text: z.en }),
      h("span", { class: "pz-zone-ko", text: z.ko }),
      h("small", { text: `${typesIn(z.id).length}가지 퍼즐 · ${z.desc}` }),
      h("span", { class: "pz-bar" }, [h("i", { style: `width:${Math.round(100 * s.got / Math.max(1, s.max))}%` })]),
      h("span", { class: "pz-zone-star", text: `⭐ ${s.got} / ${s.max}` })
    ]);
  }));
  const es = window.PZ_ESCAPE ? window.PZ_ESCAPE.stats() : null;
  const escape = es && h("a", { class: "pz-daily pz-escape-card", href: "#/escape" }, [
    h("span", { class: "pz-daily-ico", text: "🚪" }),
    h("span", { class: "pz-daily-txt" }, [
      h("strong", { text: "탈출 미션" }),
      h("small", { text: es.rooms ? `탈출한 방 ${es.rooms} / ${es.total} · 자물쇠 5개를 열고 영어 암호로 탈출해요` : "잠긴 방에서 퍼즐 5개를 풀고 영어 암호로 탈출해요" })
    ]),
    h("span", { class: "pz-go", text: "도전" })
  ]);
  const battle = window.PZ_BATTLE && h("a", { class: "pz-daily pz-battle-card", href: "#/battle" }, [
    h("span", { class: "pz-daily-ico", text: "⚔️" }),
    h("span", { class: "pz-daily-txt" }, [
      h("strong", { text: "반 대항 배틀" }),
      h("small", { text: "맞힌 퍼즐이 모두 우리 반 점수가 돼요 · 이번 주 순위 보기" })
    ]),
    h("span", { class: "pz-go", text: "순위" })
  ]);
  el.append(hero, daily, escape || "", battle || "", zones);
}
function stat(ico, num, label) { return h("span", { class: "pz-stat" }, [h("b", { text: `${ico} ${num}` }), h("small", { text: label })]); }
function totalStars() { let n = 0; for (const id in prog.types) for (const k in prog.types[id].stars) n += prog.types[id].stars[k]; return n; }

/* ---------- 연구소 ---------- */
function zonePage(zid) {
  const z = zoneOf(zid); if (!z) return go("#/");
  const el = $app(); el.innerHTML = "";
  el.append(crumb([["홈", "#/"], [z.ko, ""]]),
    h("h2", { class: "pz-h2" }, [z.icon + " ", h("span", { lang: "en", text: z.en }), " · " + z.ko]),
    h("section", { class: "pz-types" }, typesIn(zid).map(id => {
      const t = PZ.types[id], p = prog.types[id] || { open: 1, stars: {} };
      return h("a", { class: "pz-type", href: "#/type/" + id }, [
        h("span", { class: "pz-type-ico", text: t.icon }),
        h("strong", { text: t.ko }), h("small", { lang: "en", class: "pz-en", text: t.en }),
        h("span", { class: "pz-type-desc", text: t.desc }),
        h("span", { class: "pz-lvdots" }, Array.from({ length: t.levels }, (_, i) => {
          const s = p.stars[i + 1] || 0;
          return h("i", { class: s ? "s" + s : i + 1 <= p.open ? "open" : "lock", title: `레벨 ${i + 1}` });
        }))
      ]);
    })));
}

/* ---------- 유형: 레벨 고르기 ---------- */
function typePage(id) {
  const t = PZ.types[id]; if (!t) return go("#/");
  const z = zoneOf(t.zone), p = tp(id);
  const el = $app(); el.innerHTML = "";
  el.append(crumb([["홈", "#/"], [z.ko, "#/zone/" + z.id], [t.ko, ""]]),
    h("h2", { class: "pz-h2" }, [t.icon + " " + t.ko + " ", h("small", { lang: "en", class: "pz-en", text: t.en })]),
    h("p", { class: "pz-lead", text: `${t.desc}. 한 번에 ${ROUND}문제를 풀고, ${PASS}문제 이상 맞히면 다음 레벨이 열려요.` }),
    h("section", { class: "pz-levels" }, Array.from({ length: t.levels }, (_, i) => {
      const lv = i + 1, open = lv <= p.open || me.admin, s = p.stars[lv] || 0;
      return h(open ? "a" : "span", { class: "pz-level" + (open ? "" : " is-lock"), href: open ? `#/play/${id}/${lv}` : null }, [
        h("b", { text: "레벨 " + lv }),
        h("span", { class: "pz-level-stars", text: open ? starStr(s) : "🔒" }),
        h("small", { text: ["몸풀기", "쉬움", "보통", "어려움", "도전!"][i] || "" })
      ]);
    })));
}

/* ---------- 도전 (5문제) ---------- */
let round = null;
function startRound(list, mode, back) {
  round = { list, mode, back, i: 0, res: [] };
  showQ();
}
function showQ() {
  const r = round, el = $app(); el.innerHTML = "";
  const it = r.list[r.i];
  const t = PZ.types[it.type];
  const head = h("div", { class: "pz-round-head" }, [
    h("a", { class: "pz-quit", href: r.back, text: "✕ 그만하기" }),
    h("span", { class: "pz-dots" }, r.list.map((_, k) => h("i", { class: k < r.res.length ? (r.res[k].correct ? "ok" : "no") : k === r.i ? "now" : "" }))),
    h("span", { class: "pz-count", text: `${r.i + 1} / ${r.list.length}` })
  ]);
  const host = h("div", { class: "pz-card" });
  el.append(head, host);
  let p;
  try { p = PZ.make(it.type, it.level, it.seed); }
  catch (e) { console.error(e); host.textContent = "문제를 만들지 못했어요. 다음 문제로 넘어가요."; r.res.push({ correct: false, skipped: true }); return nextBtn(host); }
  PZ.mount(host, p, { onResult(res) {
    r.res.push(res);
    recordPlay(it, res, r.mode);
    nextBtn(host);
  } });
  window.scrollTo({ top: 0 });
  void t;
}
// 한 문제를 푼 기록: 진행 데이터(맞힌 수·푼 날) + 서버 pz_plays.  mode: practice | daily | escape
function recordPlay(it, res, mode) {
  prog.played++; if (res.correct) prog.solved++;
  if (!prog.days.includes(today())) prog.days = prog.days.concat(today()).slice(-60);
  persist();
  if (window.PZ_SERVER) window.PZ_SERVER.savePlay({ type: it.type, level: it.level, seed: String(it.seed), mode, correct: res.correct, ms: Math.min(res.ms, 3600e3), hints: res.hints })
    .catch(e => console.warn("save", e));
}
function nextBtn(host) {
  const last = round.i >= round.list.length - 1;
  const b = h("button", { type: "button", class: "pz-btn pz-next pz-keep", text: last ? "결과 보기" : "다음 문제 →", onclick: () => {
    if (last) return finish();
    round.i++; showQ();
  } });
  host.appendChild(b);
  b.scrollIntoView({ behavior: "smooth", block: "nearest" });
  // 답을 낸 뒤 Enter(또는 스페이스)를 한 번 더 누르면 다음 문제로 넘어가요: 버튼에 포커스를 줘요.
  // 답을 낸 그 Enter 는 이미 끝난 뒤라 바로 넘어가지 않아요.
  setTimeout(() => { if (b.isConnected) b.focus({ preventScroll: true }); }, 0);
}
function finish() {
  const r = round, ok = r.res.filter(x => x.correct).length, el = $app(); el.innerHTML = "";
  // 점수 = 문제마다 PZ.points (힌트를 쓰면 깎여요). 별은 점수로, 다음 레벨은 맞힌 수(4문제)로 정해요.
  const score = r.res.reduce((t, x) => t + PZ.points(x.correct, x.hints), 0), max = r.list.length * 10;
  // hintsN = 💡 버튼으로 본 힌트 수, cut = 힌트나 단서를 봐서 점수가 깎인 적이 있는지
  const hintsN = r.res.reduce((t, x) => t + ((x.asked == null ? x.hints : x.asked) | 0), 0), cut = r.res.some(x => x.hints > 0);
  let msg = "", stars = score >= 45 ? 3 : score >= 35 ? 2 : score >= 25 ? 1 : 0;
  if (r.mode === "daily") {
    const d = today(); prog.daily[d] = Math.max(prog.daily[d] || 0, ok);
    msg = ok === ROUND ? "오늘의 퍼즐을 모두 맞혔어요! 내일 또 만나요." : "내일은 새로운 퍼즐이 나와요.";
  } else {
    const it = r.list[0], p = tp(it.type);
    p.stars[it.level] = Math.max(p.stars[it.level] || 0, stars);
    if (ok >= PASS && it.level === p.open && p.open < PZ.types[it.type].levels) { p.open++; msg = `레벨 ${PZ.josa(p.open, "이/가")} 열렸어요! 🔓`; }
    else if (ok >= PASS) msg = "아주 잘했어요!";
    else msg = `${PASS}문제 이상 맞히면 다음 레벨이 열려요. 다시 도전해 봐요!`;
  }
  if (r.mode !== "daily" && stars < 3 && cut && ok >= PASS) msg += r.list[0].type === "clue_ladder" ? " 단서를 적게 보고 맞히면 별을 더 받아요. ⭐" : " 힌트를 덜 쓰면 별을 더 받아요. ⭐";
  persist();
  const again = r.mode === "daily" ? "#/daily" : `#/play/${r.list[0].type}/${r.list[0].level}`;
  el.append(h("section", { class: "pz-finish" }, [
    h("p", { class: "pz-finish-big", text: `${score}점` }),
    h("p", { class: "pz-finish-sub", text: `${r.list.length}문제 중 ${ok}문제 맞힘` + (hintsN ? ` · 힌트 ${hintsN}개 사용` : cut ? "" : " · 힌트 없이") + ` · ${max}점 만점` }),
    h("p", { class: "pz-finish-stars", "aria-label": `별 ${stars}개`, text: r.mode === "daily" ? "📅" : starStr(stars) }),
    h("p", { text: msg }),
    h("div", { class: "pz-finish-btns" }, [
      h("a", { class: "pz-btn", href: again, onclick: e => { if (location.hash === again) { e.preventDefault(); route(); } }, text: "다시 도전" }),
      h("a", { class: "pz-btn pz-primary", href: r.back, text: "목록으로" })
    ])
  ]));
  round = null;
}

/* ---------- 길 찾기 ---------- */
function go(hash) { if (location.hash !== hash) location.hash = hash; else route(); }
function route() {
  if (!prog) return;
  const hs = location.hash || "#/";
  if (hs === "#/teacher") return;
  let m;
  if ((m = hs.match(/^#\/zone\/(\w+)/))) return zonePage(m[1]);
  if ((m = hs.match(/^#\/type\/(\w+)/))) return typePage(m[1]);
  if ((m = hs.match(/^#\/play\/(\w+)\/(\d)/))) {
    const id = m[1], lv = +m[2], t = PZ.types[id];
    if (!t || (lv > tp(id).open && !me.admin)) return go("#/type/" + id);
    const base = Date.now().toString(36);
    return startRound(Array.from({ length: ROUND }, (_, i) => ({ type: id, level: lv, seed: base + "-" + i })), "practice", "#/type/" + id);
  }
  if (hs === "#/daily") return startRound(dailySet(today()), "daily", "#/");
  if (hs.startsWith("#/escape") && window.PZ_ESCAPE) return window.PZ_ESCAPE.route(hs);
  if (hs === "#/battle" && window.PZ_BATTLE) return window.PZ_BATTLE.route();
  home();
}

window.PZ_APP = {
  async start(user) {
    me = user;
    let local = null;
    try { local = JSON.parse(localStorage.getItem(LKEY()) || "null"); } catch (e) {}
    prog = merge(blank(), local);
    if (window.PZ_SERVER) {
      try { const remote = await window.PZ_SERVER.loadProgress(); if (remote) prog = merge(prog, remote); } catch (e) { console.warn("load", e); }
    }
    saveLocal();
    if (window.PZ_BATTLE) window.PZ_BATTLE.init({ crumb, go });
    if (window.PZ_ESCAPE) window.PZ_ESCAPE.init({ get prog() { return prog; }, get me() { return me; }, persist, recordPlay, typesIn, crumb, go });
    window.addEventListener("hashchange", route);
    route();
  },
  route
};
})();

;
/* ==== escape.js ==== */
/* MY Puzzle Lab · 탈출 미션 (Claude)
 * 방 하나 = 자물쇠 5개 + 마지막 문.  자물쇠마다 여러 연구소의 퍼즐이 한 문제씩 걸려 있어요.
 * 자물쇠를 열면 영어 글자 카드(기호 붙음)를 얻고, 모은 글자로 영어 암호 낱말을 맞히면 탈출해요.
 *   쉬움·보통: 문에 기호 순서가 적혀 있어요 → 글자를 그 순서로 읽어요.
 *   어려움   : 기호 순서가 없어요 → 글자 5개를 섞어 방과 어울리는 낱말을 만들어요(애너그램).
 * 틀리면 자물쇠가 그대로 잠겨 있고, 새 문제로 다시 도전해요.  별: 실수+힌트가 적을수록 많아요.
 * 진행 중인 미션은 sessionStorage 에 남겨서, 새로고침해도 이어서 풀어요.
 * 푼 문제 → pz_plays (mode "escape"), 방 기록 → 진행 데이터 prog.escape["방:난이도"] = { stars, best(초), n }
 */
(function () {
"use strict";
const PZ = window.PZ, h = PZ.h;
const SYMS = ["●", "▲", "■", "★", "◆"];
const DIFFS = {
  easy: { ko: "쉬움", icon: "🌱", levels: [1, 1, 2, 2, 2] },
  normal: { ko: "보통", icon: "🌿", levels: [2, 3, 3, 3, 3] },
  hard: { ko: "어려움", icon: "🌳", levels: [4, 4, 4, 5, 5] }
};
/* 암호 낱말: 5글자, 다른 낱말로 바꿔 쓸 수 없는 것만 (어려움 모드는 글자를 섞어 맞혀요) */
const ROOMS = [
  { id: "lab", icon: "🔬", ko: "잠긴 과학실", en: "The Locked Lab",
    story: "실험을 마치고 정리하는 사이, 과학실 문이 '찰칵' 잠겼어요. 문에는 자물쇠 다섯 개와 쪽지가 붙어 있어요.",
    note: "Solve my five locks and say the secret word. Then the door will open!", noteKo: "내 자물쇠 다섯 개를 풀고 비밀 낱말을 말해. 그러면 문이 열릴 거야!",
    zones: ["number", "figure", "logic", "quiz", "eye"],
    locks: ["실험대 서랍", "현미경 상자", "약품 선반", "칠판 뒤 금고", "창문 걸쇠"],
    words: [["light", "빛"], ["water", "물"], ["plant", "식물"], ["sound", "소리"], ["motor", "모터"]] },
  { id: "library", icon: "📚", ko: "비밀 도서관", en: "The Secret Library",
    story: "도서관 맨 안쪽 책장을 밀었더니 숨은 방이 나왔어요. 들어서자마자 책장이 스르르 닫혔어요!",
    note: "Every book has a key. Find five keys and read the secret word.", noteKo: "책마다 열쇠가 있어. 열쇠 다섯 개를 찾아 비밀 낱말을 읽어 봐.",
    zones: ["word", "wit", "logic", "eye", "quiz"],
    locks: ["낡은 사전", "시집 상자", "열쇠 달린 일기장", "지구본 받침", "책장 손잡이"],
    words: [["story", "이야기"], ["pages", "쪽들(책장)"], ["title", "제목"], ["novel", "소설"], ["poems", "시들"]] },
  { id: "space", icon: "🚀", ko: "우주 정거장", en: "Space Station",
    story: "우주 정거장 견학 중에 비상벨이 울리고 통로 문이 닫혔어요. 탈출 캡슐로 가려면 잠금장치를 풀어야 해요.",
    note: "Captain's log: five systems are locked. Fix them and enter the code.", noteKo: "선장의 기록: 장치 다섯 개가 잠겼다. 모두 고치고 암호를 넣어라.",
    zones: ["number", "figure", "quiz", "logic", "eye"],
    locks: ["산소 장치", "통신 패널", "태양광 날개", "로봇 팔", "캡슐 문"],
    words: [["stars", "별들"], ["orbit", "궤도"], ["comet", "혜성"], ["robot", "로봇"], ["moons", "위성들(달들)"]] },
  { id: "island", icon: "🏝️", ko: "보물섬", en: "Treasure Island",
    story: "작은 섬의 동굴에서 커다란 보물 상자를 찾았어요. 그런데 상자에 자물쇠가 다섯 개나 달려 있어요.",
    note: "Only a clever sailor can open my chest. Five locks, one word.", noteKo: "영리한 선원만 내 상자를 열 수 있지. 자물쇠 다섯 개, 낱말 하나.",
    zones: ["logic", "figure", "word", "number", "wit"],
    locks: ["밧줄 매듭", "나침반 상자", "낡은 지도 통", "모래시계", "상자 뚜껑"],
    words: [["chest", "상자"], ["beach", "해변"], ["shell", "조개껍데기"], ["shark", "상어"], ["waves", "파도"]] },
  { id: "museum", icon: "🏛️", ko: "한밤의 박물관", en: "Museum at Midnight",
    story: "박물관 견학 중에 깜빡 잠이 들었는데, 눈을 떠 보니 한밤중이에요! 출구로 가는 문이 모두 잠겨 있어요.",
    note: "Look closely, think wisely. Five rooms, five letters, one way out.", noteKo: "자세히 보고 현명하게 생각해. 방 다섯, 글자 다섯, 나가는 길은 하나.",
    zones: ["eye", "quiz", "wit", "figure", "word"],
    locks: ["그림 액자", "왕관 진열장", "도자기 받침", "공룡 뼈 옆 상자", "출구 문"],
    words: [["crown", "왕관"], ["paint", "물감"], ["clock", "시계"], ["jewel", "보석"], ["globe", "지구본"]] },
  { id: "castle", icon: "❄️", ko: "얼음 성", en: "The Ice Castle",
    story: "눈보라를 피해 들어간 얼음 성의 문이 꽁꽁 얼어붙었어요. 자물쇠 다섯 개를 녹여야 나갈 수 있어요.",
    note: "Warm hearts and sharp minds melt my locks. Find the frozen word.", noteKo: "따뜻한 마음과 똑똑한 머리가 내 자물쇠를 녹여. 얼어붙은 낱말을 찾아봐.",
    zones: ["wit", "word", "number", "eye", "logic"],
    locks: ["얼음 거울", "눈송이 상자", "고드름 문", "썰매 창고", "성문"],
    words: [["frost", "서리"], ["white", "하얀색"], ["snowy", "눈이 오는"], ["chill", "냉기"], ["flake", "눈송이(조각)"]] }
];

let K = null;        // app.js 가 주는 도구 (prog, persist, recordPlay ...)
let M = null;        // 지금 풀고 있는 미션
let tick = null;
const $app = () => document.getElementById("app");
const roomOf = id => ROOMS.find(r => r.id === id);
const SKEY = (rid, d) => `pz_escape@${K.me.email || "guest"}:${rid}:${d}`;
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const elapsed = () => Math.round(((M.done ? M.doneAt : Date.now()) - M.t0) / 1000);
const recKey = (rid, d) => rid + ":" + d;
function rec(rid, d) { const e = K.prog.escape || {}; return e[recKey(rid, d)] || null; }
function save() { try { sessionStorage.setItem(SKEY(M.room, M.diff), JSON.stringify(M)); } catch (e) {} }
function clear() { try { sessionStorage.removeItem(SKEY(M.room, M.diff)); } catch (e) {} }
function stopTick() { clearInterval(tick); tick = null; }

/* ---------- 새 미션: 자물쇠마다 연구소에서 퍼즐 유형 하나 ---------- */
function newMission(room, diff) {
  const base = Date.now().toString(36);
  const r = PZ.rng("escape:" + room.id + ":" + base);
  const used = [];
  const locks = room.zones.map((z, i) => {
    const ids = K.typesIn(z).filter(id => !used.includes(id));
    const type = ids.length ? r.pick(ids) : r.pick(PZ.order.filter(id => !used.includes(id)));
    used.push(type);
    return { type, level: DIFFS[diff].levels[i], tries: 0, open: false, hints: 0 };
  });
  const word = r.pick(room.words);
  let order = r.shuffle([0, 1, 2, 3, 4]);             // order[k] = 자물쇠 k 가 주는 글자의 자리
  // 자물쇠 순서대로 읽었을 때 바로 낱말이 되지 않게 해요
  for (let i = 0; i < 20 && order.map(j => word[0][j]).join("") === word[0]; i++) order = r.shuffle(order);
  return { v: 1, room: room.id, diff, base, locks, word: word[0], ko: word[1], order,
    syms: r.shuffle(SYMS.slice()), misses: 0, doorTries: 0, t0: Date.now(), started: false, done: false, doneAt: 0 };
}
const letterOf = k => M.word[M.order[k]].toUpperCase();
const symOf = k => M.diff === "hard" ? "" : M.syms[M.order[k]];   // 기호는 글자 자리마다 하나 (어려움: 기호 없음)

/* ---------- 방 목록 ---------- */
function list() {
  stopTick();
  const el = $app(); el.innerHTML = "";
  el.append(K.crumb([["홈", "#/"], ["탈출 미션", ""]]),
    h("h2", { class: "pz-h2" }, ["🚪 탈출 미션 ", h("small", { lang: "en", class: "pz-en", text: "Escape Missions" })]),
    h("p", { class: "pz-lead", text: "잠긴 방에서 나가려면 자물쇠 5개를 모두 열어야 해요. 자물쇠를 열 때마다 영어 글자를 하나씩 얻고, 모은 글자로 암호 낱말을 맞히면 탈출이에요!" }),
    h("section", { class: "pz-esc-rooms" }, ROOMS.map(room => h("article", { class: "pz-esc-room room-" + room.id }, [
      h("div", { class: "pz-esc-room-head" }, [
        h("span", { class: "pz-esc-room-ico", text: room.icon }),
        h("div", {}, [h("strong", { text: room.ko }), h("small", { lang: "en", class: "pz-en", text: room.en })])
      ]),
      h("p", { class: "pz-esc-room-story", text: room.story }),
      h("p", { class: "pz-esc-room-zones", text: room.zones.map(z => (PZ.ZONES.find(x => x.id === z) || {}).icon).join(" ") }),
      h("div", { class: "pz-esc-diffs" }, Object.keys(DIFFS).map(d => {
        const r = rec(room.id, d), live = hasLive(room.id, d);
        return h("a", { class: "pz-esc-diff" + (r ? " is-done" : ""), href: `#/escape/${room.id}/${d}` }, [
          h("b", { text: DIFFS[d].icon + " " + DIFFS[d].ko }),
          h("small", { text: live ? "이어서 하기" : r ? `${"★".repeat(r.stars)}${"☆".repeat(3 - r.stars)} · ${mmss(r.best)}` : "도전!" })
        ]);
      }))
    ]))));
}
function hasLive(rid, d) {
  try { const s = JSON.parse(sessionStorage.getItem(SKEY(rid, d)) || "null"); return !!(s && !s.done); } catch (e) { return false; }
}

/* ---------- 미션 시작 / 이어서 ---------- */
function open(rid, diff) {
  const room = roomOf(rid);
  if (!room || !DIFFS[diff]) return K.go("#/escape");
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem(SKEY(rid, diff)) || "null"); } catch (e) {}
  M = s && !s.done && s.v === 1 && s.locks && s.locks.every(l => PZ.types[l.type]) ? s : newMission(room, diff);
  if (!M.started) return intro(room);
  roomView();
}
function intro(room) {
  stopTick();
  const el = $app(); el.innerHTML = "";
  const d = DIFFS[M.diff];
  el.append(K.crumb([["홈", "#/"], ["탈출 미션", "#/escape"], [room.ko, ""]]),
    h("section", { class: "pz-esc-intro room-" + room.id }, [
      h("p", { class: "pz-esc-big", text: room.icon }),
      h("h2", { class: "pz-h2", text: room.ko }),
      h("p", { class: "pz-esc-story", text: room.story }),
      h("figure", { class: "pz-esc-note" }, [
        h("p", { lang: "en", text: "“" + room.note + "”" }),
        h("figcaption", { text: "— 문에 붙은 쪽지" })
      ]),
      noteHelp(room),
      h("ul", { class: "pz-esc-rules" }, [
        h("li", { text: "자물쇠 5개를 아무 순서로나 열어요. 자물쇠마다 다른 연구소의 퍼즐이 나와요." }),
        h("li", { text: "자물쇠를 열면 기호가 붙은 영어 글자 카드를 얻어요." }),
        h("li", { text: M.diff === "hard" ? "마지막 문에서는 글자 5개를 섞어 방과 어울리는 영어 낱말을 만들어요." : "마지막 문에 적힌 기호 순서대로 글자를 읽으면 암호 낱말이 나와요." }),
        h("li", { text: "틀려도 괜찮아요. 새 문제로 다시 도전할 수 있어요. 실수와 힌트가 적을수록 별을 많이 받아요." })
      ]),
      h("p", { class: "pz-esc-diffline", text: `${d.icon} ${d.ko} · 퍼즐 레벨 ${d.levels[0]}~${d.levels[4]}` }),
      h("button", { type: "button", class: "pz-btn pz-primary pz-esc-start", text: "🔦 미션 시작", onclick: () => {
        M.started = true; M.t0 = Date.now(); save(); roomView();
      } })
    ]));
  window.scrollTo({ top: 0 });
}

function noteHelp(room) {
  const box = h("p", { class: "pz-ko-help", lang: "ko", text: room.noteKo }); box.hidden = true;
  const b = h("button", { type: "button", class: "pz-btn pz-ko-btn", text: "🇰🇷 쪽지 우리말 보기", onclick: () => {
    box.hidden = !box.hidden; b.textContent = box.hidden ? "🇰🇷 쪽지 우리말 보기" : "🇰🇷 우리말 숨기기";
  } });
  return h("div", { class: "pz-esc-notehelp" }, [b, box]);
}

/* ---------- 방 화면: 자물쇠 5개 + 문 ---------- */
function header(room) {
  const timer = h("span", { class: "pz-esc-timer", text: "⏱ " + mmss(elapsed()) });
  stopTick();
  if (!M.done) tick = setInterval(() => { if (!timer.isConnected) return stopTick(); timer.textContent = "⏱ " + mmss(elapsed()); }, 1000);
  return h("div", { class: "pz-esc-head" }, [
    h("a", { class: "pz-quit", href: "#/escape", text: "✕ 나가기" }),
    h("strong", { text: room.icon + " " + room.ko }),
    timer
  ]);
}
function cards() {
  return h("div", { class: "pz-esc-cards", "aria-label": "모은 글자 카드" }, M.locks.map((l, k) => l.open
    ? h("span", { class: "pz-esc-card is-got" }, [h("i", { text: symOf(k) }), h("b", { lang: "en", text: letterOf(k) })])
    : h("span", { class: "pz-esc-card" }, [h("i", { text: "?" }), h("b", { text: "" })])));
}
function roomView() {
  const room = roomOf(M.room), el = $app(); el.innerHTML = "";
  const left = M.locks.filter(l => !l.open).length;
  el.append(header(room),
    h("p", { class: "pz-esc-status", text: left ? `자물쇠 ${5 - left} / 5 열림 · 자물쇠를 골라 퍼즐을 풀어요.` : "자물쇠가 모두 열렸어요! 이제 문의 암호를 맞혀요. 🔑" }),
    cards(),
    h("section", { class: "pz-esc-locks" }, M.locks.map((l, k) => {
      const t = PZ.types[l.type], z = PZ.ZONES.find(x => x.id === t.zone) || {};
      return h("button", { type: "button", class: "pz-esc-lock" + (l.open ? " is-open" : ""), disabled: l.open || null, onclick: () => lockView(k) }, [
        h("span", { class: "pz-esc-lock-ico", text: l.open ? "🔓" : "🔒" }),
        h("strong", { text: room.locks[k] }),
        h("small", { text: `${z.icon || ""} ${t.ko} · ★${l.level}` }),
        h("span", { class: "pz-esc-lock-state", text: l.open ? `글자 ${symOf(k)} ${letterOf(k)}`.replace("  ", " ") : l.tries ? `${l.tries}번 도전` : "잠김" })
      ]);
    })),
    door(room));
  window.scrollTo({ top: 0 });
  // 자물쇠를 다 열었으면 마지막 문이 보이게 내려가요 (휴대폰)
  if (!left) setTimeout(() => { const d = el.querySelector(".pz-esc-door"); if (d) d.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250);
}

/* ---------- 자물쇠 하나: 퍼즐 ---------- */
function lockView(k) {
  const room = roomOf(M.room), l = M.locks[k], el = $app(); el.innerHTML = "";
  const host = h("div", { class: "pz-card" });
  el.append(header(room),
    h("p", { class: "pz-esc-status", text: `🔒 ${room.locks[k]} — 퍼즐을 풀면 열려요.` }),
    host);
  const seed = `${M.base}-${k}-${l.tries}`;
  let p;
  try { p = PZ.make(l.type, l.level, seed); }
  catch (e) { console.error(e); host.textContent = "문제를 만들지 못했어요. 이 자물쇠는 그냥 열어 줄게요."; l.open = true; save(); return host.append(backBtn("방으로 돌아가기")); }
  PZ.mount(host, p, { onResult(res) {
    l.tries++; l.hints += (res.asked == null ? res.hints : res.asked) | 0;   // 단서 열기는 실수·힌트로 세지 않아요
    K.recordPlay({ type: l.type, level: l.level, seed }, res, "escape");
    if (res.correct) {
      l.open = true; save();
      host.append(h("div", { class: "pz-esc-got" }, [
        h("p", { text: "🔓 자물쇠가 열렸어요! 글자 카드를 얻었어요." }),
        h("span", { class: "pz-esc-card is-got is-new" }, [h("i", { text: symOf(k) }), h("b", { lang: "en", text: letterOf(k) })])
      ]));
      host.append(backBtn(M.locks.every(x => x.open) ? "🚪 마지막 문으로" : "방으로 돌아가기 →"));
    } else {
      M.misses++; save();
      host.append(h("p", { class: "pz-esc-miss", text: "자물쇠가 꿈쩍도 하지 않아요. 새 문제로 다시 도전해요!" }),
        h("div", { class: "pz-finish-btns" }, [
          h("button", { type: "button", class: "pz-btn pz-primary pz-keep", text: "🔁 새 문제로 다시", onclick: () => lockView(k) }),
          backBtn("방으로 돌아가기", true)
        ]));
      focusLast(host);
    }
  } });
  window.scrollTo({ top: 0 });
}
function backBtn(label, plain) {
  const b = h("button", { type: "button", class: "pz-btn pz-keep " + (plain ? "" : "pz-next"), text: label, onclick: roomView });
  if (!plain) setTimeout(() => { if (b.isConnected) { b.scrollIntoView({ behavior: "smooth", block: "nearest" }); b.focus({ preventScroll: true }); } }, 0);
  return b;
}
function focusLast(host) { setTimeout(() => { const b = host.querySelector(".pz-esc-miss + .pz-finish-btns .pz-btn"); if (b) { b.scrollIntoView({ behavior: "smooth", block: "nearest" }); b.focus({ preventScroll: true }); } }, 0); }

/* ---------- 마지막 문: 암호 낱말 ---------- */
function door(room) {
  const ready = M.locks.every(l => l.open);
  const box = h("section", { class: "pz-esc-door" + (ready ? " is-ready" : "") }, [
    h("p", { class: "pz-esc-door-ico", text: ready ? "🚪✨" : "🚪" }),
    h("strong", { text: "마지막 문" })
  ]);
  if (M.diff !== "hard") {
    box.append(h("p", { class: "pz-esc-door-code", "aria-label": "기호 순서" }, M.syms.map(s => h("span", { text: s }))),
      h("small", { text: "문에 새겨진 기호 순서예요. 이 순서대로 글자 카드를 읽어요." }));
  } else {
    box.append(h("small", { text: `글자 5개를 섞어 ‘${room.ko}’에 어울리는 영어 낱말을 만들어요.` }));
  }
  if (!ready) { box.append(h("p", { class: "pz-esc-door-wait", text: "자물쇠를 모두 열면 암호를 넣을 수 있어요." })); return box; }
  const inp = h("input", { class: "pz-input", type: "text", maxlength: 12, placeholder: "암호 낱말 (영어)", autocomplete: "off", autocapitalize: "off", spellcheck: "false", lang: "en" });
  const msg = h("p", { class: "pz-esc-door-msg", role: "status", "aria-live": "polite" });
  const tryIt = () => {
    const v = inp.value.trim().toLowerCase().replace(/[^a-z]/g, "");
    if (!v) return inp.focus();
    if (v === M.word) return escaped();
    M.doorTries++; M.misses++; save();
    box.classList.remove("is-shake"); void box.offsetWidth; box.classList.add("is-shake");
    const letters = v.length === 5 && v.split("").sort().join("") === M.word.split("").sort().join("");
    msg.textContent = letters ? "글자는 맞는데 순서가 달라요. 다시 읽어 봐요!" : "문이 열리지 않아요. 글자 카드를 다시 확인해요.";
    inp.select();
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") tryIt(); });
  const help = h("button", { type: "button", class: "pz-btn pz-hint-btn", text: "💡 첫 글자 보기 (실수 1번으로 세요)", onclick: () => {
    M.misses++; M.doorHint = 1; save(); help.disabled = true;
    msg.textContent = `첫 글자는 ${M.word[0].toUpperCase()}예요.`;
  } });
  if (M.doorHint) { help.disabled = true; msg.textContent = `첫 글자는 ${M.word[0].toUpperCase()}예요.`; }
  box.append(h("div", { class: "pz-input-row" }, [inp, h("button", { type: "button", class: "pz-btn pz-go", text: "열기", onclick: tryIt })]), help, msg);
  setTimeout(() => { if (inp.isConnected && matchMedia("(pointer:fine)").matches) inp.focus(); }, 60);
  return box;
}

/* ---------- 탈출! ---------- */
function escaped() {
  M.done = true; M.doneAt = Date.now(); clear(); stopTick();
  const room = roomOf(M.room), secs = elapsed();
  const hints = M.locks.reduce((t, l) => t + l.hints, 0);
  const slips = M.misses + hints;
  const stars = slips <= 1 ? 3 : slips <= 4 ? 2 : 1;
  const e = K.prog.escape || (K.prog.escape = {}), key = recKey(M.room, M.diff), old = e[key];
  const best = !old || secs < old.best;
  e[key] = { stars: Math.max(stars, old ? old.stars : 0), best: old ? Math.min(old.best, secs) : secs, n: (old ? old.n : 0) + 1 };
  K.persist();
  const el = $app(); el.innerHTML = "";
  el.append(h("section", { class: "pz-finish pz-esc-win room-" + room.id }, [
    h("p", { class: "pz-esc-big", text: "🎉🚪🏃" }),
    h("p", { class: "pz-finish-big", text: "탈출 성공!" }),
    h("p", { class: "pz-esc-word" }, [h("b", { lang: "en", text: M.word.toUpperCase() }), " = " + M.ko]),
    h("p", { class: "pz-finish-sub", text: `${room.ko} · ${DIFFS[M.diff].ko} · ⏱ ${mmss(secs)}` + (best && old ? " · 최고 기록! 🏅" : "") }),
    h("p", { class: "pz-finish-stars", "aria-label": `별 ${stars}개`, text: "★".repeat(stars) + "☆".repeat(3 - stars) }),
    h("p", { text: `실수 ${M.misses}번 · 힌트 ${hints}개` + (stars < 3 ? " · 실수와 힌트를 합쳐 1개 이하면 별 3개예요." : " · 완벽한 탈출이에요!") }),
    h("div", { class: "pz-finish-btns" }, [
      h("a", { class: "pz-btn", href: `#/escape/${room.id}/${M.diff}`, onclick: ev => { ev.preventDefault(); M = null; open(room.id, ev.currentTarget.dataset.d); }, "data-d": M.diff, text: "다시 도전" }),
      h("a", { class: "pz-btn pz-primary", href: "#/escape", text: "다른 방 고르기" })
    ])
  ]));
  window.scrollTo({ top: 0 });
}

window.PZ_ESCAPE = {
  ROOMS, DIFFS,
  init(kit) { K = kit; },
  route(hs) {
    const m = hs.match(/^#\/escape\/(\w+)\/(\w+)/);
    if (m) return open(m[1], m[2]);
    return list();
  },
  stats() {   // 홈 카드용: 탈출한 방 수
    const e = (K && K.prog.escape) || {};
    return { rooms: new Set(Object.keys(e).map(k => k.split(":")[0])).size, total: ROOMS.length };
  }
};
})();

;
/* ==== battle.js ==== */
/* MY Puzzle Lab · 반 대항 배틀 (Claude)
 * 같은 학년의 반끼리 이번 주(월~일, 한국 시간) 퍼즐 점수로 겨뤄요.  서버 함수 pz_class_league(p_week) 가 반별 합계만 돌려줘요
 * (다른 학생의 이름·기록은 오지 않아요).
 *   점수: 맞힌 문제마다 PZ.points (10점, 힌트 하나에 −3점, 최소 4점) · 한 사람이 하루에 쌓을 수 있는 점수는 200점까지
 *   반 점수: 반 학생 모두의 점수 합 ÷ 반 학생 수 (인원이 많은 반이 유리하지 않아요)
 * 연습·오늘의 퍼즐·탈출 미션 모두 들어가요.
 */
(function () {
"use strict";
const PZ = window.PZ, h = PZ.h;
const DAY_CAP = 200;
let K = null, grade = null, cache = null;
const $app = () => document.getElementById("app");
const medal = r => ["🥇", "🥈", "🥉"][r - 1] || String(r);
const num = v => Number(v) || 0;
const fmt = v => (Math.round(num(v) * 10) / 10).toLocaleString("ko-KR");
const md = iso => { const d = new Date(iso + "T00:00:00Z"); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };

async function load(force) {
  if (cache && !force && Date.now() - cache.at < 60e3) return cache;
  const [now, last] = await Promise.all([window.PZ_SERVER.classLeague(0), window.PZ_SERVER.classLeague(1).catch(() => null)]);
  cache = { at: Date.now(), now, last };
  return cache;
}

function daysLeft(end) {
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  return Math.round((new Date(end + "T00:00:00Z") - new Date(today + "T00:00:00Z")) / 864e5) + 1;
}

async function page(force) {
  const el = $app(); el.innerHTML = "";
  el.append(K.crumb([["홈", "#/"], ["반 대항 배틀", ""]]),
    h("h2", { class: "pz-h2" }, ["⚔️ 반 대항 배틀 ", h("small", { lang: "en", class: "pz-en", text: "Class Battle" })]));
  const body = h("div", { class: "pz-bt" }, [h("p", { class: "pz-lead", text: "점수를 모으고 있어요… ⏳" })]);
  el.append(body);
  if (!window.PZ_SERVER || !window.PZ_SERVER.classLeague) { body.innerHTML = ""; body.append(h("p", { class: "pz-lead", text: "로그인하면 반 대항 배틀을 볼 수 있어요." })); return; }
  let d;
  try { d = await load(force); }
  catch (e) { console.warn(e); body.innerHTML = ""; body.append(h("p", { class: "pz-lead", text: "점수를 불러오지 못했어요. 잠시 뒤에 다시 해 봐요." }), refreshBtn()); return; }
  if (!body.isConnected) return;
  body.innerHTML = "";
  draw(body, d);
}

function refreshBtn() { return h("button", { type: "button", class: "pz-btn", text: "🔄 새로 보기", onclick: () => page(true) }); }

function draw(body, d) {
  const now = d.now || {}, classes = (now.classes || []).map(c => Object.assign({}, c, { avg: num(c.avg_pts) }));
  const me = now.me || null;
  const grades = PZ.uniq(classes.map(c => c.grade)).sort((a, b) => a - b);
  if (grade == null || !grades.includes(grade)) grade = me && grades.includes(me.grade) ? me.grade : grades[0];
  const left = now.end ? daysLeft(now.end) : 0;

  body.append(h("p", { class: "pz-bt-week", text: now.week ? `이번 주 ${md(now.week)}(월) ~ ${md(now.end)}(일) · ${left > 1 ? `${left}일 남았어요` : "오늘이 마지막 날이에요!"}` : "" }));
  if (!classes.length) { body.append(h("p", { class: "pz-lead", text: "아직 반 정보가 없어요. 선생님이 학생 명단을 올리면 시작돼요." }), rules()); return; }

  // 우리 반
  if (me && me.grade) {
    const mine = classes.find(c => c.grade === me.grade && c.class_no === me.class_no);
    const same = classes.filter(c => c.grade === me.grade).sort((a, b) => a.rank - b.rank);
    if (mine) {
      const above = same.filter(c => c.avg > mine.avg).pop();
      const below = same.find(c => c.avg < mine.avg);
      let rival = "";
      if (above) {
        const need = Math.max(1, Math.ceil(((above.avg - mine.avg) * mine.size + 0.01) / 10));
        rival = `${above.class_no}반을 따라잡으려면 우리 반이 문제를 ${need}개 더 맞히면 돼요! 힌트 없이 맞히면 10점씩이에요.`;
      } else if (below) rival = `학년 1위를 지키고 있어요! 2위 ${below.class_no}반과 ${fmt(mine.avg - below.avg)}점 차이예요.`;
      else if (mine.avg === 0) rival = "아직 아무 반도 점수가 없어요. 먼저 시작하는 반이 앞서요!";
      else rival = "공동 1위예요! 한 문제만 더 맞히면 단독 1위가 돼요.";
      body.append(h("section", { class: "pz-bt-mine" }, [
        h("div", { class: "pz-bt-mine-top" }, [
          h("span", { class: "pz-bt-medal", text: medal(mine.rank) }),
          h("div", {}, [
            h("strong", { text: `${mine.grade}학년 ${mine.class_no}반` }),
            h("small", { text: `${mine.grade}학년 ${same.length}개 반 중 ${mine.rank}위 · 반 점수 ${fmt(mine.avg)}점` })
          ])
        ]),
        h("p", { class: "pz-bt-rival", text: rival }),
        h("p", { class: "pz-bt-me", text: `내가 보탠 점수 ${num(me.pts).toLocaleString("ko-KR")}점 · 푼 문제 ${num(me.n)}개 · 우리 반 참여 ${mine.players}/${mine.size}명` })
      ]));
    }
  } else {
    body.append(h("p", { class: "pz-bt-note", text: "학생 명단에 있는 학교 계정으로 퍼즐을 풀면 그 반의 점수가 돼요." }));
  }

  // 학년 탭
  if (grades.length > 1) body.append(h("div", { class: "pz-bt-tabs", role: "tablist" }, grades.map(g =>
    h("button", { type: "button", role: "tab", "aria-selected": String(g === grade), class: "pz-bt-tab" + (g === grade ? " is-on" : ""), text: `${g}학년`,
      onclick: () => { grade = g; body.innerHTML = ""; draw(body, d); } }))));

  // 순위표
  const rows = classes.filter(c => c.grade === grade).sort((a, b) => a.rank - b.rank || a.class_no - b.class_no);
  const top = Math.max(1, ...rows.map(c => c.avg));
  body.append(h("ol", { class: "pz-bt-board", "aria-label": `${grade}학년 반 순위` }, rows.map(c => {
    const isMe = me && me.grade === c.grade && me.class_no === c.class_no;
    return h("li", { class: "pz-bt-row" + (isMe ? " is-me" : "") + (c.rank === 1 && c.avg > 0 ? " is-top" : "") }, [
      h("span", { class: "pz-bt-rank", text: c.avg > 0 ? medal(c.rank) : "–" }),
      h("span", { class: "pz-bt-cls", text: `${c.class_no}반` + (isMe ? " (우리 반)" : "") }),
      h("span", { class: "pz-bt-bar" }, [h("i", { style: `width:${Math.round(100 * c.avg / top)}%` })]),
      h("span", { class: "pz-bt-pts" }, [h("b", { text: fmt(c.avg) + "점" }), h("small", { text: `참여 ${c.players}/${c.size}명` })])
    ]);
  })));

  // 지난주 우승
  const last = d.last && d.last.classes ? d.last.classes.filter(c => c.rank === 1 && num(c.avg_pts) > 0) : [];
  if (last.length) body.append(h("section", { class: "pz-bt-last" }, [
    h("strong", { text: `🏆 지난주 우승 (${md(d.last.week)}~${md(d.last.end)})` }),
    h("p", {}, PZ.uniq(last.map(c => c.grade)).sort((a, b) => a - b).map(g =>
      h("span", { class: "pz-bt-champ", text: `${g}학년 ` + last.filter(c => c.grade === g).map(c => c.class_no + "반").join("·") })))
  ]));

  body.append(rules(), h("div", { class: "pz-finish-btns" }, [refreshBtn(), h("a", { class: "pz-btn pz-primary", href: "#/daily", text: "📅 오늘의 퍼즐로 점수 모으기" })]));
}

function rules() {
  return h("details", { class: "pz-bt-rules" }, [
    h("summary", { text: "점수는 이렇게 매겨요" }),
    h("ul", {}, [
      h("li", { text: "어떤 퍼즐이든 맞히면 10점이에요. 힌트를 하나 볼 때마다 3점씩 줄어요(최소 4점)." }),
      h("li", { text: "연구소 연습, 오늘의 퍼즐, 탈출 미션이 모두 들어가요." }),
      h("li", { text: `한 사람이 하루에 쌓을 수 있는 점수는 ${DAY_CAP}점까지예요. 여러 친구가 함께할수록 유리해요.` }),
      h("li", { text: "반 점수는 반 학생 모두의 점수를 더해서 반 학생 수로 나눈 값이에요. 그래서 인원이 많은 반이 유리하지 않아요." }),
      h("li", { text: "같은 학년의 반끼리 겨루고, 매주 월요일에 새로 시작해요. 다른 친구의 이름이나 점수는 보이지 않아요." })
    ])
  ]);
}

window.PZ_BATTLE = {
  init(kit) { K = kit; },
  route() { return page(false); }
};
})();

;
/* ==== teacher.js ==== */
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

;
/* ==== auth.js ==== */
/* MY Puzzle Lab · 로그인 + 기록 저장 (Claude)
 * 다른 MYeVerse 앱과 같은 로그인: 같은 Supabase 프로젝트 + 같은 Google client ID.
 * 학교 계정(@smy.ms.kr)과 관리자만 들어와요. 교사가 설정(pz_settings.allow_external)을 켜면 다른 계정도 들어와요(기본 꺼짐).
 * 저장: pz_plays(문제마다 1행), pz_progress(학생마다 1행, 별·레벨). SQL은 supabase_puzzle.sql.
 * 로그인되면 app.js 의 PZ_APP.start({ email, name, admin }) 를 불러요. 관리자는 #/teacher 에서 기록을 봐요.
 */
(function () {
"use strict";
const GOOGLE_CLIENT_ID = "359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com";
const SB_URL = "https://jkxdhyvnrvsiokbbbjtu.supabase.co";
const SB_KEY = "sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF"; // 공개 키
const ADMINS = ["tfellow@gmail.com", "tfellow@smy.ms.kr", "engwords@smy.ms.kr", "hist1026@gmail.com"];
const SCHOOL = /@smy\.ms\.kr$/;

const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let sb = null;
const client = () => sb || (sb = window.PZ_MOCK_CLIENT || window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } }));

function gate(html) {
  const g = $("#gate"), app = $("#app");
  if (app) app.hidden = true;
  g.hidden = false;
  g.innerHTML = `<div class="gate-card">
    <div class="gate-emoji" aria-hidden="true">🧠</div>
    <h2 lang="en">MY Puzzle Lab</h2>
    <p lang="ko">두뇌 퍼즐 연구소 · 로그인한 학생만 할 수 있어요.</p>
    ${html}
  </div>`;
}

function showLogin(msg) {
  gate(`${msg ? `<p class="gate-msg" role="alert">${msg}</p>` : ""}
    <p class="gate-hint" lang="ko">학교 Google 계정(@smy.ms.kr)으로 로그인해 주세요.</p>
    <div id="gsiBtn" class="gate-btn"></div>`);
  const el = $("#gsiBtn");
  (function draw() {
    if (!el.isConnected) return;
    if (!window.google || !google.accounts || !google.accounts.id) return setTimeout(draw, 300);
    google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => {
      client().auth.signInWithIdToken({ provider: "google", token: r.credential }).then(res => {
        if (res.error) return showLogin("로그인하지 못했어요: " + esc(res.error.message));
        check();
      });
    } });
    google.accounts.id.renderButton(el, { theme: "filled_blue", size: "large", text: "signin_with", locale: "ko", shape: "pill" });
  })();
}

async function signOut() {
  try { await client().auth.signOut(); } catch (e) { console.warn(e); }
  try { window.google && google.accounts && google.accounts.id.disableAutoSelect(); } catch (e) {}
  location.reload();
}

function whoBar(email, name) {
  const w = $("#who");
  if (!w) return;
  w.innerHTML = `<span class="who-name">${esc(name || email)}</span> <button type="button" class="who-out">로그아웃</button>`;
  w.querySelector(".who-out").addEventListener("click", signOut);
}

async function allowExternal() {
  try {
    const r = await client().from("pz_settings").select("value").eq("key", "allow_external").maybeSingle();
    return !!(r.data && r.data.value === true);
  } catch (e) { return false; }
}

async function check() {
  if (!window.supabase && !window.PZ_MOCK_CLIENT) return gate(`<p class="gate-msg" role="alert">로그인 도구를 불러오지 못했어요. 새로고침해 주세요.</p>`);
  const { data } = await client().auth.getSession();
  const s = data && data.session;
  if (!s) return showLogin("");
  const email = String(s.user.email || "").toLowerCase();
  const meta = s.user.user_metadata || {};
  const name = String(meta.full_name || meta.name || email.split("@")[0]).slice(0, 80);
  let admin = ADMINS.includes(email);
  if (!admin) {
    try { const a = await client().rpc("is_admin"); admin = !!a.data; } catch (e) { console.warn(e); }
  }
  if (!SCHOOL.test(email) && !admin && !(await allowExternal())) {
    gate(`<p class="gate-msg" role="alert">${esc(email)} 계정으로는 들어올 수 없어요.<br>학교 계정(@smy.ms.kr)으로 다시 로그인해 주세요.</p>
      <button type="button" class="gate-out">다른 계정으로 로그인</button>`);
    $(".gate-out").addEventListener("click", signOut);
    return;
  }
  $("#gate").hidden = true;
  $("#gate").innerHTML = "";
  whoBar(email, name);
  if (admin) {
    const a = document.createElement("a");
    a.href = "#/teacher"; a.className = "who-teacher"; a.textContent = "교사";
    $("#who").prepend(a);
  }

  window.PZ_SERVER = {
    async savePlay(r) {
      const res = await client().from("pz_plays").insert({
        email, name, type: r.type, level: r.level, seed: r.seed.slice(0, 40), mode: r.mode,
        correct: !!r.correct, ms: Math.max(0, Math.round(r.ms || 0)), hints: r.hints | 0
      });
      if (res.error) throw res.error;
    },
    async loadProgress() {
      const res = await client().from("pz_progress").select("data").eq("user_id", s.user.id).maybeSingle();
      if (res.error) throw res.error;
      return res.data ? res.data.data : null;
    },
    // 반 대항 배틀: 반별 합계만 (p_week 0 = 이번 주, 1 = 지난주)
    async classLeague(week) {
      const res = await client().rpc("pz_class_league", { p_week: week | 0 });
      if (res.error) throw res.error;
      return res.data;
    },
    async saveProgress(d) {
      const res = await client().from("pz_progress").upsert({ user_id: s.user.id, email, name, data: d }, { onConflict: "user_id" });
      if (res.error) throw res.error;
    }
  };

  let started = false;
  const route = () => {
    const teacher = admin && location.hash === "#/teacher";
    $("#teacher").hidden = !teacher;
    $("#app").hidden = teacher;
    if (teacher) return window.PZ_TEACHER.render(client());
    $("#teacher").innerHTML = "";
    if (!started) { started = true; window.PZ_APP.start({ email, name, admin }); }
  };
  window.addEventListener("hashchange", route);
  route();
}

function boot() {
  if (!window.PZ_APP || !window.PZ_TEACHER) return setTimeout(boot, 100);
  check().catch(e => { console.warn(e); showLogin("잠시 문제가 생겼어요. 다시 로그인해 주세요."); });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

