/* 오늘의 수업에서 쓸 수 있는 앱 9개 (Claude)
 * 조건: 단원마다 바로 여는 주소가 있고, 끝낸 기록이 서버에 남는 앱이에요.
 * 앱을 더하려면: 아래 APPS 에 한 칸 + supabase_tl.sql 의 tl_recs 와 tl_t_save 의 앱 목록에 한 줄.
 * 단원 목록은 각 앱이 쓰는 목록 파일을 그 자리에서 읽어요. 앱에 새 단원이 생기면 여기에도 저절로 나와요 (선생님의 만들기 화면에서만 읽어요).
 *   ref = 서버에 적는 단원 번호, rows(학년, 과) = [[ref, 이름]…], url(ref) = /web/ 아래 주소, res(점수, 만점) = 화면에 쓰는 결과
 */
(function () {
"use strict";
const ROOT = new URL("../../", document.currentScript.src).href, D = {}, doing = {}, day = new Date().toISOString().slice(0, 10);
const script = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = `${ROOT}${src}?d=${day}`; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("단원 목록을 불러오지 못했어요. 인터넷을 확인하고 다시 해 주세요.")); }; document.head.append(s); });
const json = src => fetch(`${ROOT}${src}?d=${day}`).then(r => { if (!r.ok) throw new Error("단원 목록을 불러오지 못했어요."); return r.json(); });
/* 두 여권은 목록 이름이 같아서(window.BOOKS) 하나씩 차례로 읽어요 */
let line = Promise.resolve();
const books = src => line = line.catch(() => {}).then(async () => { window.BOOKS = null; await script(src); const b = window.BOOKS; window.BOOKS = null; return b.map(x => [x.id, `${x.titleKo || x.title} · ${String(x.cefr).replace("A0", "Pre-A1")}`]); });
const LOAD = {
  lab: () => window.TL_API.teacher.lab(),
  metro: async () => { await script("metro/catalog.js"); return window.METRO.lines.filter(l => l.publisher === "YBM" && l.school === "중" && l.status === "open" && /^m\d$/.test(l.id)).flatMap(l => l.stations.map(x => [x.id, l.grade, x.unit, x.unitTitle, x.readingTitle, x.coreGrammar || []])); },
  g2: async () => { await script("grammar2/data/index.js"); return window.MG2_UNITS.map(u => [u.id, u.floor, `${u.topicName} · ${u.title}`]); },
  xray: async () => { for (let i = 1; i <= 8; i++) await script(`xray/units-${i}.js`); return window.SX_UNITS.map(u => [u.id, `${u.id} ${u.title}`]); },
  pattern: async () => { await script("pattern/data/index.js"); return window.PW_INDEX.frames.map(f => [f.id, f.g, f.use, f.unit || "", f.ybm || []]); },
  listen: async () => { const [t, ...lv] = await Promise.all(["types", "m1", "m2", "m3"].map(f => json(`listening/data/${f}.json`))); return lv.flatMap((a, i) => { const it = Array.isArray(a) ? a : a.items; return t.types.map(x => [x.id, i + 1, x.name, it.filter(q => q.set === "p" && q.ty === x.id && !q.noimg).length]).filter(x => x[3]); }); },
  read: () => books("app/books.js"), know: () => books("reading2/app/books.js")
};
const load = k => D[k] ? Promise.resolve(D[k]) : doing[k] || (doing[k] = LOAD[k]().then(v => D[k] = v).finally(() => delete doing[k]));
const of = (k, g, l) => (D[k] || []).filter(r => r[1] === g && (!l || r[2] === l)), ten = (a, b) => `${a}/${b}`;
const APPS = {
  lab: { no: 14, name: "MY Lesson Lab", ko: "교과서 단원 워크북", min: 8, rule: "채점까지 마치면", grades: [1, 2], rows: (g, l) => of("lab", g, l).map(r => [r[0], `${r[2]}과 ${r[3]}`]), url: id => { const m = id.match(/^G(\d+)-L(\d+)-/) || []; return `lessonlab/#/g${m[1]}/L${m[2]}/${id}`; }, res: s => `${s}점` },
  metro: { no: 13, name: "MY Reading Metro", ko: "교과서 본문 읽기", min: 15, rule: "본문 퀴즈를 끝까지 내면", grades: [1, 2], rows: (g, l) => of("metro", g, l).map(r => [r[0], `${r[2]}과 본문 · ${r[4]}`]), url: id => `metro/#/s/${id}`, res: ten },
  escape: { no: 15, name: "MY Lesson Escape", ko: "교과서 방탈출", min: 30, rule: "방 6개를 열고 탈출하면", grades: [1, 2], needs: ["metro"], rows: (g, l) => of("metro", g, l).flatMap(r => ["쉬움", "보통", "어려움"].map((t, i) => [`${g}-${r[2]}-${i + 1}`, `${r[2]}과 방탈출 · ${t}`])), url: id => `escape/#/${id.replace(/-/g, "/")}`, res: s => `별 ${s}개` },
  g2: { no: 32, name: "MY Grammar 2.0", ko: "중고등 문법의 집", min: 12, rule: "한 단계 문제를 끝까지 풀면", grades: [1, 2, 3], rows: g => of("g2", g).map(r => [r[0], r[2]]), url: id => `grammar2/#${id}`, res: s => `${s}점` },
  xray: { no: 33, name: "MY Sentence X-ray", ko: "품사·문장성분·절", min: 12, rule: "단원 퀴즈 10문제를 내면", grades: [1, 2, 3], rows: () => (D.xray || []).slice(), url: id => `xray/#/u/${id}`, res: ten },
  pattern: { no: 43, name: "MY Pattern Writing", ko: "문장 틀로 영작하기", min: 10, rule: "네 단계를 모두 쓰면", grades: [1, 2, 3], rows: (g, l) => { const all = D.pattern || [], a = all.filter(r => l && r[4].some(y => y.startsWith(`중${g} L${l} `))); return [...a, ...all.filter(r => r[1] === `중${g}` && !a.includes(r))].map(r => [r[0], `문장 쓰기 · ${r[2]}`]); }, url: id => `pattern/#/f/${id}`, res: () => "4단계" },
  listen: { no: 46, name: "MY Listening", ko: "영어 듣기 유형 연습", min: 8, rule: "그 유형 문제를 끝까지 풀면", grades: [1, 2, 3], rows: g => of("listen", g).map(r => [`m${g}:${r[0]}`, `듣기 · ${r[2]} (${r[3]}문제)`]), url: id => `listening/#/l/${id.split(":")[0]}/play/${id.split(":")[1]}`, res: ten },
  read: { no: 11, name: "MY Reading Passport", ko: "세계문학 읽고 퀴즈", min: 20, rule: "책 퀴즈를 끝까지 내면", grades: [1, 2, 3], find: true, rows: () => D.read || [], url: id => `app/#/book/${id}`, res: ten },
  know: { no: 12, name: "MY Knowledge Passport", ko: "지식 글 읽고 퀴즈", min: 15, rule: "글 퀴즈를 끝까지 내면", grades: [1, 2, 3], find: true, rows: () => D.know || [], url: id => `reading2/app/#/book/${id}`, res: ten }
};
/* 단원 추천: 이미 있는 교과서·문장 틀·문법 단원의 짝을 그대로 써요. 없는 단원은 빼요 */
const KINDS = { read: "단어와 본문", gram: "문법과 쓰기", review: "단원 마무리" };
function bundle(g, l, kind) {
  const frame = ab => (D.pattern || []).find(r => r[4].includes(`중${g} L${l} ${ab}`)), a = frame("A"), b = frame("B") || a;
  const step = (app, ref) => { const r = ref && APPS[app].rows(g, app === "g2" || app === "pattern" ? 0 : l).concat(app === "g2" ? (D.g2 || []).map(x => [x[0], x[2]]) : app === "pattern" ? (D.pattern || []).map(x => [x[0], `문장 쓰기 · ${x[2]}`]) : []).find(x => x[0] === ref); return r ? { app, ref, title: r[1], min: APPS[app].min } : null; };
  const lab = k => step("lab", `G${g}-L${l}-${k}`), st = (of("metro", g, l)[0] || [])[0];
  return (kind === "read" ? [lab("words-b"), step("metro", st), lab("read-b")] : kind === "gram" ? [step("g2", a && a[3]), lab("gprac-b"), step("pattern", a && a[0])] : [lab("wread-b"), step("pattern", b && b[0]), step("escape", `${g}-${l}-1`)]).filter(Boolean);
}
window.TL_UNITS = { ROOT, APPS, KINDS, bundle, lessons: g => of("metro", g), ready: k => (APPS[k].needs || [k]).every(x => D[x]), load: (...ks) => Promise.all(ks.flatMap(k => APPS[k].needs || [k]).map(load)) };
})();
