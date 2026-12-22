/* MY Daily · 하루 계획 (Claude)
 * 화면과 로그인을 모르는 순수한 계산만 있어요. 날짜는 모두 서버가 준 한국 날짜(YYYY-MM-DD)예요.
 * 책 목록 = ../app/books.js, 글 목록 = ../reading2/app/books.js (둘 다 window.BOOKS 라서 MD_PLAN.load 가 차례로 읽어요)
 */
(function (root) {
"use strict";
const LV = ["A0", "A1", "A2", "B1", "B2", "C1"];
const WORD_LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
const LV_NAME = { A0: ["기초", "Pre-A1"], A1: ["초급", "A1"], A2: ["중급", "A2"], B1: ["중상급", "B1"], B2: ["상급", "B2"], C1: ["최상급", "C1"] };
const POS = { n: "명사", v: "동사", adj: "형용사", adv: "부사", prep: "전치사", conj: "접속사", phr: "표현", "phr v": "구동사", pron: "대명사", num: "수사", det: "한정사", interj: "감탄사", noun: "명사", verb: "동사", adjective: "형용사", adverb: "부사" };
const posKo = p => POS[String(p || "").toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim()] || "";
const dayNum = d => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
const addDay = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const weekday = d => new Date(d + "T00:00:00Z").getUTCDay();   // 0 = 일요일
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const clean = t => String(t || "").replace(/ \((A0|A1|A2|B1|B2|Pre-A1)\)$/, "");

/* ---- 자료 불러오기 ---- */
const D = { R: null, K: null };
const BASE = { R: "../app/", K: "../reading2/app/" };
function script(src) {
  return new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = src; s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(new Error("자료를 불러오지 못했어요: " + src)); };
    document.head.append(s);
  });
}
let loading = null;
function load(v) {
  return loading || (loading = (async () => {
    for (const k of ["R", "K"]) { root.BOOKS = null; await script(BASE[k] + "books.js?d=" + v); D[k] = root.BOOKS; }
    await Promise.all([script("../xray/units-1.js"), script("../grammar2/data/index.js"), script("../pattern/data/index.js")]
      .concat([2, 3, 4, 5, 6, 7, 8].map(n => script("../xray/units-" + n + ".js"))));
  })().catch(e => { loading = null; throw e; }));
}
const find = key => { const b = key && D[key[0]] && D[key[0]].find(x => x.id === key.slice(2)); return b ? card(key[0], b) : null; };
const card = (k, b) => ({ key: k + ":" + b.id, kind: k === "R" ? "책" : "글", title: clean(b.title), titleKo: clean(b.titleKo), words: b.words, cefr: b.cefr, emoji: b.emoji || "",
  url: BASE[k] + "#/book/" + b.id });
const textMemo = {};
function text(key) {
  return textMemo[key] || (textMemo[key] = (async () => {
    const id = key.slice(2);
    if (!(root.BOOK_CONTENT && root.BOOK_CONTENT[id] && root.BOOK_CONTENT[id].__k === key[0])) {
      await script(BASE[key[0]] + "books/" + encodeURIComponent(id) + ".js");
      root.BOOK_CONTENT[id].__k = key[0];
    }
    return root.BOOK_CONTENT[id];
  })().catch(e => { delete textMemo[key]; throw e; }));
}

/* ---- 내 수준 단어: 글에 실린 단어 가운데 내 수준과 가까운 것부터 ---- */
function rank(content, level, n) {
  const me = Math.max(0, WORD_LV.indexOf(level));
  const all = (content.vocab || []).flatMap(g => g.items.map(i => ({ en: i[0], pos: posKo(i[1]), ko: i[2], def: i[3], lv: g.level.slice(0, 2) })));
  const seen = new Set();
  return all.map((v, i) => { const d = Math.max(0, WORD_LV.indexOf(v.lv)) - me; return [Math.abs(d) * 2 - (d > 0 ? 1 : 0), i, v]; })
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2])
    .filter(v => { const k = v.en.toLowerCase(); return !seen.has(k) && seen.add(k); }).slice(0, n);
}
const wordsOf = async (key, level, n) => n > 0 ? rank(await text(key), level, n) : [];

/* ---- 오늘의 단어: MY Today 의 그날 단어. 2개 이상이면 지난 날의 단어를 이어서 ---- */
const monthMemo = {};
const month = m => monthMemo[m] || (monthMemo[m] = fetch("../today/data/" + m + ".json").then(r => { if (!r.ok) throw new Error("오늘의 단어를 불러오지 못했어요"); return r.json(); }).catch(e => { delete monthMemo[m]; throw e; }));
async function dailyWords(day, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = addDay(day, -i), w = (await month(d.slice(5, 7)))[d.slice(5)];
    if (w && w.word) out.push(Object.assign({}, w.word, { en: w.word.word, pos: posKo(w.word.pos) || w.word.pos, day: d }));
  }
  return out;
}

/* ---- 읽기 둘 고르기: 아직 퀴즈를 풀지 않은 것, 학생마다 다르게 ---- */
function pickRead(k, home) {
  const done = new Set(home.reads[k]), lv = home.level === "C1" ? "B2" : home.level, i = LV.indexOf(lv);
  const order = [lv, LV[i + 1], LV[i - 1], LV[i - 2], LV[i - 3]].filter(x => x && x !== "C1");
  for (const l of order) {
    const pool = D[k].filter(b => b.cefr === l && !done.has(b.id));
    if (pool.length) return card(k, pool.sort((a, b) => hash(home.email + home.today + a.id) - hash(home.email + home.today + b.id))[0]);
  }
  const all = D[k].filter(b => b.cefr === lv);
  return card(k, all[hash(home.email + home.today) % all.length]);
}

/* ---- 다지기: 요일마다 다른 연습, 수준마다 다른 앱 ---- */
const GRADE = { A0: "중1", A1: "중1", A2: "중2", B1: "중3", B2: "고등", C1: "고등" };
const APP = {
  forest: ["MY Word Forest", "../danuhsup/"], grammar2: ["MY Grammar 2.0", "../grammar2/#"], pattern: ["MY Pattern Writing", "../pattern/#/f/"],
  xray: ["MY Sentence X-ray", "../xray/#/u/"], steps: ["MY Basic Steps", "../steps/"], sentence: ["MY Sentence Gym", "../sentence/"],
  arcade: ["MY Word Arcade", "../wordarcade/"], writing: ["MY Writing Tutor", "../writing1/"]
};
function units(app, level) {
  if (app === "grammar2") {
    const U = root.MG2_UNITS, topics = [...new Set(U.slice(2).concat(U).map(u => u.topic))];
    return U.filter(u => u.grade === GRADE[level]).sort((a, b) => topics.indexOf(a.topic) - topics.indexOf(b.topic) || a.id.localeCompare(b.id, "en", { numeric: true }))
      .map(u => ({ id: u.id, title: u.title }));
  }
  if (app === "pattern") return root.PW_INDEX.frames.filter(u => u.g === GRADE[level]).map(u => ({ id: u.id, title: u.frame, sub: u.use }));
  if (app === "xray") {
    const g = GRADE[level] === "고등" ? "고1" : GRADE[level];
    return root.SX_UNITS.filter(u => u.level === g).sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true })).map(u => ({ id: u.id, title: u.title }));
  }
  return [];
}
function practice(home) {
  const w = weekday(home.today), l = home.level, count = a => home.days.filter(d => d.practice === a && d.day < home.today).length;
  const low = l === "A0", top = l === "C1", high = l === "B2" || top;
  let kind, app, title = "";
  if (w === 1) { kind = "단어"; app = "forest"; title = "단어장 하나 골라 외우기"; }
  else if (w === 2) { kind = "문법"; app = low ? "steps" : "grammar2"; }
  else if (w === 3) { kind = "문장 쓰기"; app = low ? "sentence" : top ? "writing" : "pattern"; }
  else if (w === 4) { kind = "문장 구조"; app = low ? "steps" : high ? "writing" : "xray"; if (high) kind = "글쓰기"; }
  else { kind = "가벼운 게임"; app = (count("arcade") + count("sentence")) % 2 ? "sentence" : "arcade"; title = "게임 한 판"; }
  if (app === "steps") title = "오늘의 유닛 하나";
  if (app === "sentence" && !title) title = "문장 게임 한 판";
  if (app === "writing") title = top ? "읽은 글에 대한 내 생각 5문장" : "읽은 글 짧게 쓰기 5문장";
  const out = { app, kind, name: APP[app][0], url: APP[app][1], title };
  const list = units(app, l);
  if (list.length) { const u = list[count(app) % list.length]; out.unit = u.id; out.title = u.title; out.sub = u.sub || ""; out.url += u.id; }
  return out;
}

/* ---- 하루 계획과 시간 ---- */
const FULL = { daily: 1, mine: 5, review: true, repeat: 3, question: true };
const settings = s => Object.assign({}, FULL, s || {});
function build(home) {
  const s = settings(home.settings), steps = ["warm", "read", "practice"];
  if (home.last && s.review && (s.repeat > 0 || s.question)) steps.unshift("recap");
  return { v: 1, s, steps, read: [pickRead("R", home), pickRead("K", home)], practice: practice(home) };
}
function minutes(step, s) {
  if (step === "recap") return Math.max(1, Math.ceil((s.repeat * 3 + (s.question ? 10 : 0)) / 10));
  if (step === "warm") return Math.max(1, Math.ceil((s.daily + s.mine) * 0.4));
  return step === "read" ? 7 : 5;
}
const total = (steps, s) => steps.reduce((n, k) => n + minutes(k, s), 0);

/* ---- 출석: 이번 주(월~일)와 이어진 주. 한 주에 5일이면 채운 주 ---- */
function attendance(days, today) {
  const monday = d => addDay(d, -((weekday(d) + 6) % 7)), m = monday(today), byWeek = {};
  days.forEach(d => { const k = monday(d.day); byWeek[k] = (byWeek[k] || 0) + 1; });
  let weeks = (byWeek[m] || 0) >= 5 ? 1 : 0;
  for (let k = addDay(m, -7); (byWeek[k] || 0) >= 5; k = addDay(k, -7)) weeks++;
  return { monday: m, week: byWeek[m] || 0, lastWeek: days.filter(d => monday(d.day) === addDay(m, -7) && dayNum(d.day) <= dayNum(today) - 7).length, weeks };
}

root.MD_PLAN = { LV, LV_NAME, load, find, text, rank, wordsOf, dailyWords, build, practice, pickRead, minutes, total, settings, attendance, addDay, weekday, D };
if (typeof module !== "undefined") module.exports = root.MD_PLAN;
})(typeof window !== "undefined" ? window : globalThis);
