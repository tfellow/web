// 생활기록부 근거 모음 · 자료 만들기
// Hub가 이미 불러온 기록(events)을 학생 한 명의 "한 일" 줄로 바꾸고, 쓴 글과 작품의 본문을 따로 읽어 와요.
// 사실만 옮겨요. 평가하는 말이나 문장을 만들지 않아요. 화면은 record.js 가 그려요.

const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const low = s => String(s || "").toLowerCase().trim();
const sum = (l, k) => l.reduce((t, e) => t + num(e[k]), 0);
const uniq = (l, f) => new Set(l.map(f)).size;
const pct = (s, n) => n > 0 ? Math.round(s / n * 100) : null;
const mean = l => { const p = l.map(e => e.p).filter(v => v != null); return p.length ? Math.round(p.reduce((a, b) => a + num(b), 0) / p.length) : null; };
const comma = n => num(n).toLocaleString("ko-KR");
const join = (...a) => a.filter(Boolean).join(", ");
const acc = l => { const w = l.filter(e => num(e.n)); const p = pct(sum(w, "s"), sum(w, "n")); return p == null ? "" : `맞힘 ${p}%`; };
const avgText = (l, u = "%") => { const m = mean(l); return m == null ? "" : `평균 ${m}${u}`; };
const KST = 9 * 3600e3, DAY = 864e5;
export const kday = ms => new Date(ms + KST).toISOString().slice(0, 10);
const RANK = { gold: 3, silver: 2, bronze: 1 };

const STORY = { fourth: "The Fourth Photo", thief: "The Song Thief", jo: "작은 아씨들", necklace: "목걸이", mermaid: "인어공주", anne: "빨간 머리 앤",
  phantom: "오페라의 유령", pride: "오만과 편견", daddy: "키다리 아저씨", garden: "비밀의 화원", eyre: "제인 에어" };

// 같은 것을 여러 번 했으면 한 줄로 묶고, 가장 잘한 결과와 처음 한 날을 보여 줘요
function group(list, key, name, val, once) {
  const m = new Map();
  list.forEach(e => { const k = key(e), o = m.get(k); if (!o) m.set(k, { e, first: e.t, n: 1 }); else { o.n++; o.first = Math.min(o.first, e.t); if (num(e.p ?? e.s) > num(o.e.p ?? o.e.s)) o.e = e; } });
  return [...m.values()].sort((a, b) => a.first - b.first).map(o => ({ d: kday(o.first), t: name(o.e), v: [val ? val(o.e) : o.e.n ? `${num(o.e.s)}/${o.e.n}` : "", o.n > 1 && !once ? `${o.n}번` : ""].filter(Boolean).join(" · ") }));
}
const cut = re => e => String(e.title || "").replace(re, "").trim();
const byTitle = (l, re, val) => group(l, e => e.title, cut(re), val);

// 한 줄씩: [영역, 앱 id들, 활동 말, 앱 이름, 만드는 함수(기록, 그 밖의 자료) → {value, note, items}]
const ROWS = [
  ["read", ["passport"], "영어로 쉽게 쓴 세계문학 읽고 퀴즈 풀기", "MY Reading Passport", (l, x) => {
    const m = [3, 2, 1].map(r => x.books.filter(b => RANK[b.medal] === r).length), ok = m[0] + m[1] + m[2];
    return { value: `${x.books.length}권`, note: join(`퀴즈 통과 ${ok}권`, ok && `(${["금", "은", "동"].map((t, i) => m[i] ? `${t} ${m[i]}` : "").filter(Boolean).join(" · ")})`, `퀴즈 ${l.length}번`).replace(", (", " (") };
  }],
  ["read", ["knowledge"], "영어 지식 글 읽고 퀴즈 풀기", "MY Knowledge Passport", (l, x) => ({ value: `${uniq(l, e => e.book)}편`, note: join(`퀴즈 통과 ${uniq(l.filter(e => RANK[e.medal]), e => e.book)}편`, `퀴즈 ${l.length}번`),
    items: group(l, e => e.book, e => { const b = x.know[e.book]; return b ? `${b.titleKo} (${b.title})` : e.title; }) })],
  ["read", ["story"], "길을 고르며 읽는 영어 이야기", "MY Story Choice", l => ({ value: `결말 ${uniq(l, e => e.unit)}가지`, note: sum(l, "n") ? `이해 문제 ${sum(l, "n")}개 가운데 ${sum(l, "s")}개 맞힘` : "",
    items: group(l, e => e.unit, e => `${STORY[String(e.unit).split(".")[0]] || ""} · ${cut(/^이야기 결말 · /)(e)}`) })],
  ["text", ["metro"], "교과서 본문 읽고 확인하기", "MY Reading Metro", l => { const q = l.filter(e => e.k === "quiz"); return { value: `${uniq(l, e => e.unit)}개 단원`, note: join(q.length && `퀴즈 ${q.length}번 ${avgText(q)}`, l.length - q.length && `줄거리 완성 ${l.length - q.length}번`), items: byTitle(l, /^$/) }; }],
  ["text", ["lessonlab"], "교과서 단원 문제 풀기", "MY Lesson Lab", l => ({ value: `${uniq(l, e => e.unit)}가지`, note: avgText(l, "점"), items: byTitle(l, /^단원 워크북 /, e => `${num(e.s)}점`) })],
  ["text", ["escape"], "교과서 내용으로 방탈출 문제 풀기", "MY Lesson Escape", l => ({ value: `${uniq(l, e => e.unit)}개 방`, note: "", items: byTitle(l, /^교과서 방탈출 /, () => "") })],
  ["write", ["writing"], "주제에 맞게 영어 글쓰기", "MY Writing Tutor", l => ({ value: `${l.length}편`, note: avgText(l.map(e => ({ p: e.s })), "점").replace("평균", "앱 점수 평균") })],
  ["write", ["pattern"], "문장 틀로 영어 문장 쓰기", "MY Pattern Writing", (l, x) => { const w = x.works.filter(w => w.app === "MY Pattern Writing").reduce((t, w) => t + w.text.split("\n").length, 0); return { value: `문장 틀 ${uniq(l, e => e.unit)}개`, note: w ? `직접 지은 문장 ${w}개` : "",
    items: group(l, e => e.unit, e => x.frames[e.unit] || e.unit, () => "", true) }; }],
  ["write", ["cinquain"], "다섯 줄 영시 쓰기", "MY Cinquain", l => ({ value: `${l.length}편`, note: "" })],
  ["write", ["board"], "게시판에 글 붙이기", "MY Board", l => ({ value: `${l.length}장`, note: "" })],
  ["write", ["mindmap"], "마인드맵으로 생각 정리하기", "MY Mind Map", l => ({ value: `${l.length}장`, note: `생각 ${comma(sum(l, "n"))}개`, items: byTitle(l, /^마인드맵 · /, e => `생각 ${e.n}개`) })],
  ["talk", ["speaking"], "교과서 대화 소리 내어 말하기", "MY Speaking", l => ({ value: `${l.length}번`, note: join(`대화문 ${uniq(l, e => e.set)}개`, avgText(l, "점")),
    items: group(l, e => e.set, cut(/ · \d+번 줄$/), () => "") })],
  ["talk", ["listen"], "영어 듣기 문제 풀기", "MY Listening", l => ({ value: `${comma(sum(l, "n"))}문제`, note: join(acc(l), `${l.length}번`), items: byTitle(l, /^듣기 · /) })],
  ["lang", ["vocab"], "단원별 낱말 시험", "MY Word Forest", (l, x) => ({ value: `${l.length}번`, note: avgText(l), items: group(l, e => e.title, e => { const [id, ...r] = String(e.title).split(" "); return [x.wbooks[id] || id, ...r].join(" "); }) })],
  ["lang", ["cloze"], "본문 빈칸 채우기 시험", "MY Cloze", l => ({ value: `${l.length}번`, note: avgText(l), items: byTitle(l, /^$/) })],
  ["lang", ["grammar"], "문법 단원 문제 풀기", "MY Grammar", (l, x) => { const g = x.grammar; if (!g?.attempts && !l.length) return null;
    return { value: g?.attempts ? `${comma(g.attempts)}문제` : `단원 ${l.length}개`, note: join(g?.attempts && `맞힘 ${pct(g.correct, g.attempts)}%`, l.length && `마친 단원 ${l.length}개`),
      items: l.slice().sort((a, b) => a.t - b.t).map(e => { const c = cut(/^단원 스탬프 /)(e); return { d: kday(e.t), t: x.topics[c] || c, v: "마침" }; }) }; }],
  ["lang", ["grammar2"], "문법 문제 풀기", "MY Grammar 2.0", l => { const u = l.filter(e => e.k === "unit"); return u.length ? { value: `${uniq(u, e => e.unit)}개 단원`, note: avgText(u, "점"), items: byTitle(u, /^문법 2\.0 /, e => `${num(e.s)}점`) } : null; }],
  ["lang", ["xray"], "문장 구조 익히기", "MY Sentence X-ray", l => ({ value: `${uniq(l, e => e.unit)}개 단원`, note: avgText(l), items: byTitle(l, /^문장 구조 /) })],
  ["lang", ["sgym"], "영어 문장 만들기 연습", "MY Sentence Gym", l => ({ value: `${l.length}번`, note: acc(l), items: byTitle(l, /^문장 체육관 · /) })],
  ["lang", ["steps"], "기초 영어 단계 공부", "MY Basic Steps", l => ({ value: `${uniq(l, e => e.unit)}개 단원`, note: avgText(l), items: byTitle(l, /^$/) })],
  ["lang", ["boost"], "기초 영어 다지기", "MY Basic Boost", l => ({ value: `${uniq(l, e => e.unit)}개 주제`, note: avgText(l), items: byTitle(l, /^기초학력 /) })],
  ["lang", ["warcade", "wquest", "wordsearch", "crossword", "hangman", "worddice", "mindreader", "wordrush", "myarcade"], "낱말과 문장 놀이", "MY Word Arcade · MY Word Quest · 단어 게임", l => ({ value: `${comma(l.reduce((t, e) => t + (num(e.plays) || 1), 0))}판`, note: acc(l),
    items: byTitle(l, /^(Word Arcade|Word Rush|English Arcade|단어 퀘스트) · /, () => "") })],
  ["habit", ["daily"], "날마다 하는 영어 공부", "MY Daily", l => ({ value: `${l.length}일`, note: `그날 할 일을 모두 마친 날 ${l.filter(e => e.s === e.n).length}일` })],
  ["habit", ["today"], "오늘의 영어 읽고 퀴즈 풀기", "MY Today", l => ({ value: `${uniq(l, e => kday(e.t))}일`, note: acc(l) })],
  ["habit", ["voyage"], "날마다 하는 영어 단어 공부", "MY Word Voyage", l => ({ value: `단어 ${comma(sum(l, "s"))}개`, note: join(`${l.length}일 공부`, l.some(e => e.full) && `그날 할 일을 모두 마친 날 ${l.filter(e => e.full).length}일`, sum(l, "rv") && `복습 맞힘 ${pct(sum(l, "rok"), sum(l, "rv"))}%`) })],
  ["habit", ["retry"], "틀린 문제 다시 풀기", "MY Second Try", l => ({ value: `${comma(sum(l, "n"))}문제`, note: join(acc(l), sum(l, "done") && `다 익힌 문제 ${sum(l, "done")}개`) })],
  ["class", ["qbattle", "kahoot"], "수업 퀴즈 참여", "MY Quiz Battle", l => { const v = l.filter(e => e.k === "live"), h = l.filter(e => e.k !== "live"); return { value: `${v.length}번`, note: join(avgText(v) && avgText(v).replace("평균", "맞힘 평균"), h.length && `집에서 푼 퀴즈 ${h.length}개`), items: byTitle(l, /^퀴즈 배틀( 게임)? · /) }; }],
  ["class", ["wchain"], "영어 끝말잇기", "MY Word Chain", l => { const v = l.filter(e => e.k === "live"); return { value: `낱말 ${comma(sum(l, "s"))}개`, note: join(v.length && `수업 대결 ${v.length}번`, l.length > v.length && `혼자 연습 ${l.length - v.length}번`), items: byTitle(l, /^끝말잇기 · /, e => `낱말 ${num(e.s)}개`) }; }],
  ["class", ["wsplash"], "워드서치와 크로스워드", "MY Word Splash", l => { const a = l.filter(e => e.k === "search").length; return { value: `낱말 ${comma(sum(l, "s"))}개`, note: join(a && `워드서치 ${a}판`, l.length > a && `크로스워드 ${l.length - a}판`), items: byTitle(l, /^/, e => `낱말 ${num(e.s)}개`) }; }],
  ["other", ["history"], "역사 전시실 둘러보기", "MY History Museum", l => ({ value: `${uniq(l, e => e.room)}개 방`, note: acc(l), items: byTitle(l, /^$/) })],
  ["other", ["hexam"], "한국사 문제 풀기", "MY History Exam", l => ({ value: `${comma(sum(l, "n"))}문제`, note: `${l.length}번` })],
  ["other", ["cexam"], "컴퓨터 일반 문제 풀기", "MY Computer Exam", l => ({ value: `${comma(sum(l, "n"))}문제`, note: `${l.length}번` })],
  ["other", ["brainup"], "상식 문제 풀기", "MY Brain Up", l => ({ value: `${comma(sum(l, "n"))}문제`, note: join(acc(l), `${l.length}일`) })],
  ["other", ["puzzle"], "생각하는 퍼즐 풀기", "MY Puzzle Lab", l => ({ value: `${l.length}문제`, note: `맞힘 ${l.filter(e => e.s).length}문제`, items: group(l, e => e.title, cut(/^두뇌 퍼즐 · /), () => "") })],
];
const AREAS = [["read", "읽기"], ["text", "교과서 공부"], ["write", "쓰기"], ["talk", "말하기·듣기"], ["lang", "낱말·문법"], ["habit", "꾸준히 한 공부"], ["class", "함께한 수업 퀴즈"], ["other", "그 밖의 공부"]];
const SKIP = new Set(["planet", "mtf", "c123"]);   // 꾸미기, 성격유형, 으쓱은 근거가 아니에요

const lexText = x => x == null ? "" : `${x < 0 ? "BR" + Math.abs(x) : x}L`;
const TESTS = {
  level: e => ["영어 레벨 테스트", [`${e.cefr === "A0" ? "Pre-A1" : e.cefr || ""}${e.sub ? " " + e.sub : ""}`, lexText(e.lex)].filter(Boolean).join(" · ")],
  vtest: e => ["어휘 레벨 테스트", [`${comma(e.vsize)}단어`, e.cefr].filter(Boolean).join(" · ")],
  gtest: e => ["문법 레벨 테스트", `${e.label || ""} · ${num(e.s)}/${num(e.n)}`],
  kvtest: e => ["한국어 어휘 테스트", `Lv.${e.lvl} · ${num(e.s)}/${num(e.n)}`],
  basic: e => ["기초 영어 테스트", [e.label, lexText(e.lex)].filter(Boolean).join(" · ")],
};

// 학생 한 명의 근거 자료. ctx = { evs, range:[시작 ms, 끝 ms), grammar, works, app(책 목록), know(글 목록), topics, frames }
export function makeRecord(ctx) {
  const [a, b] = ctx.range, evs = ctx.evs.filter(e => e.t >= a && e.t < b && !SKIP.has(e.a));
  const works = ctx.works.filter(w => w.t >= a && w.t < b).sort((x, y) => x.t - y.t);
  // 읽은 책: 같은 책은 한 번만. 가장 좋은 메달과 점수, 처음 푼 날
  const bk = new Map();
  evs.filter(e => e.a === "passport").sort((x, y) => x.t - y.t).forEach(e => {
    const o = bk.get(e.book) || { t: e.t, medal: "", s: -1, n: 0, id: e.book, title: e.title };
    if ((RANK[e.medal] || 0) > (RANK[o.medal] || 0)) o.medal = e.medal;
    if (num(e.s) > o.s) { o.s = num(e.s); o.n = num(e.n); }
    bk.set(e.book, o);
  });
  const books = [...bk.values()].map(o => { const m = ctx.app[o.id] || {}; return { title: m.title || o.title, titleKo: m.titleKo || o.title, author: m.author || "", authorKo: m.authorKo || m.author || "", d: kday(o.t), medal: o.medal, score: o.n ? `${o.s}/${o.n}` : "" }; });
  const x = { ...ctx, books, works };
  const areas = AREAS.map(([id, name]) => ({ id, name, facts: ROWS.filter(r => r[0] === id).map(([, apps, what, app, make]) => {
    const l = evs.filter(e => apps.includes(e.a) && !(["cinquain", "board"].includes(e.a) && e.st === "back"));
    if (!l.length && !(apps[0] === "grammar" && ctx.grammar?.attempts)) return null;
    const f = make(l, x); if (!f) return null;
    const t = l.map(e => e.t); if (apps[0] === "grammar" && ctx.grammar?.last) t.push(Math.min(ctx.grammar.last, b - 1));
    return { what, app, value: f.value, note: f.note || "", first: kday(Math.min(...t)), last: kday(Math.max(...t)), items: f.items || [] };
  }).filter(Boolean) })).filter(g => g.facts.length);
  // 활동한 날: 날짜가 남은 기록만 세요
  const days = [...new Set([...evs, ...works].map(e => kday(e.t)))].sort();
  let streak = 0, run = 0, prev = 0; const months = new Map();
  days.forEach(d => { const t = Date.parse(d); run = t - prev === DAY ? run + 1 : 1; prev = t; streak = Math.max(streak, run); months.set(d.slice(0, 7), (months.get(d.slice(0, 7)) || 0) + 1); });
  const tests = evs.filter(e => TESTS[e.a] || (e.a === "grammar2" && e.k === "test")).sort((p, q) => p.t - q.t)
    .map(e => { const [name, value] = (TESTS[e.a] || TESTS.gtest)(e); return { name, value, d: kday(e.t) }; });
  return { active: { days: days.length, first: days[0] || "", last: days.at(-1) || "", streak, months: [...months].map(([ym, n]) => ({ ym, days: n })), note: days.length ? "앱에 날짜가 남은 기록만 세었어요." : "" },
    areas, books, works: works.map(({ t, e, ...w }) => ({ ...w, d: kday(t) })), tests };
}

// ---------- 쓴 글과 작품의 본문, 이름표 읽기 ----------
// io = { all(만들기) 1000줄씩 읽기, c Supabase, toMs }. 못 읽은 것은 warns 에 앱 이름만 담아요.
export async function loadExtras({ c, all, toMs }) {
  const works = [], warns = [], out = { works, warns, app: {}, know: {}, topics: {}, frames: {}, wbooks: { "g2-park": "중2 영어 New Words", "g3-park": "YBM 중3(박) New Words" } };
  const add = (e, t, w) => { t = toMs(t); if (e && t && String(w.text || "").trim()) works.push({ e: low(e), t, prompt: "", note: "", teacher: "", meta: "", ...w, text: String(w.text).trim() }); };
  const call = async (fn, p_fn, p = {}) => { const r = await c.rpc(fn, { p_fn, p }); if (r.error) throw r.error; return r.data; };
  const script = async (url, key) => { const r = await fetch(url); if (!r.ok) throw new Error(url); const w = {}; new Function("window", await r.text())(w); return w[key]; };
  const jobs = {
    "책 목록": async () => { (await script("../app/books.js", "BOOKS")).forEach(b => out.app[b.id] = b); },
    "지식 글 목록": async () => { (await script("../reading2/app/books.js", "BOOKS")).forEach(b => out.know[b.id] = b); },
    "문법 단원 이름": async () => { (await all(() => c.from("mg_topics").select("code,title").order("code"))).forEach(t => out.topics[t.code] = t.title); },
    "단어장 이름": async () => { (await all(() => c.from("ds_books").select("id,title:data->>title,names:data->names").order("id"))).forEach(b => b.id === "_settings" ? Object.entries(b.names || {}).forEach(([k, v]) => { if (v?.title) out.wbooks[k] = v.title; }) : b.title && (out.wbooks[b.id] ||= b.title)); },
    "MY Writing Tutor": async () => {
      (await all(() => c.from("w1_submissions").select("id,data").order("id"))).forEach(({ id, data: r }) => add(r.studentEmail, r.createdAtMs || r.ts, { id: "w" + id, kind: "글", app: "MY Writing Tutor",
        title: r.topic || "영어 글쓰기", prompt: r.koreanPrompt && r.koreanPrompt !== r.topic ? r.koreanPrompt : "", text: r.originalContent, meta: [num(r.score) ? `앱 점수 ${num(r.score)}점` : "", num(r.wordCount) ? `${num(r.wordCount)}단어` : ""].filter(Boolean).join(" · ") }));
    },
    "MY Cinquain": async () => {
      for (const s of await call("cq_call", "teacher.shows")) for (const p of (await call("cq_call", "teacher.show", { show: s.id })).poems) if (p.state !== "back")
        add(p.email, p.at, { id: "c" + p.id, kind: "시", app: "MY Cinquain", title: p.title || p.lines[0] || "제목 없음", text: p.lines.join("\n"), note: p.note, teacher: p.comment, meta: s.title });
    },
    "MY Board": async () => {
      for (const b of await call("bd_call", "teacher.boards")) for (const x of (await call("bd_call", "board", { board: b.id })).cards) if (!x.teacher && !["back", "hide"].includes(x.state)) {
        const ph = x.files.filter(f => f.kind === "photo").length, fl = x.files.length - ph;
        add(x.email, x.createdAt, { id: "b" + x.id, kind: "카드", app: "MY Board", title: x.title || b.title, text: x.body || (x.files.length ? "(글 없이 사진이나 파일만 붙였어요.)" : x.title), teacher: x.comment, meta: [b.title, ph && `사진 ${ph}장`, fl && `파일 ${fl}개`].filter(Boolean).join(" · ") });
      }
    },
    "MY Pattern Writing": async () => {
      const idx = await script("../pattern/data/index.js", "PW_INDEX"); idx.frames.forEach(f => out.frames[f.id] = f.frame);
      (await all(() => c.from("pw_progress").select("email,data").order("email"))).forEach(r => {
        const l = Object.entries(r.data?.kv || {}).filter(([k]) => k.startsWith("w.")).flatMap(([k, v]) => ["t", "w"].map(m => v?.[m]).filter(o => o && String(o.a || "").trim() && o.at).map(o => ({ t: toMs(o.at), s: String(o.a).trim(), f: out.frames[k.slice(2)] || "" })));
        // 같은 날 지은 문장은 한 작품으로 묶어요
        const by = new Map(); l.sort((p, q) => p.t - q.t).forEach(o => { const d = kday(o.t); (by.get(d) || by.set(d, []).get(d)).push(o); });
        by.forEach((g, d) => add(r.email, g[0].t, { id: "p" + low(r.email) + d, kind: "문장", app: "MY Pattern Writing", title: "문장 틀로 지은 문장", text: g.map(o => o.s).join("\n"), prompt: [...new Set(g.map(o => o.f))].filter(Boolean).join(" / "), meta: `직접 지은 문장 ${g.length}개` }));
      });
    },
    "MY Story Choice": async () => {
      (await all(() => c.from("sy_runs").select("id,email,story,note,created_at").not("note", "is", null).order("created_at"))).forEach(r => add(r.email, r.created_at, { id: "s" + low(r.email) + r.id, kind: "한마디", app: "MY Story Choice", title: `${STORY[r.story] || "영어 이야기"}를 읽고`, text: r.note }));
    },
  };
  await Promise.all(Object.entries(jobs).map(async ([name, f]) => { try { await f(); } catch (e) { console.warn("근거 모음", name, e); warns.push(name); } }));
  return out;
}

// ---------- 엑셀(CSV): 학생 한 명이 한 줄 ----------
// 학생이 쓴 글이 = + - @ 로 시작하면 엑셀이 계산식으로 읽으니 앞에 ' 를 붙여요
const q = s => { s = String(s ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export function makeCsv(list, range) {
  const head = ["학년", "반", "번호", "이름", "활동한 날", "가장 길게 이어서 한 날", "읽은 책 수", "읽은 책 (제목(저자))", ...AREAS.map(a => a[1]), "쓴 글과 작품 수", "쓴 글과 작품"];
  const rows = list.map(({ student: s, rec: r }) => [s.room || s.grade, s.room ? "" : s.cls, s.room ? "" : s.no, s.name, r.active.days, r.active.streak, r.books.length, r.books.map(bookText).join(", "),
    ...AREAS.map(([id]) => (r.areas.find(a => a.id === id)?.facts || []).map(f => `${f.what} ${f.value}${f.note ? ` (${f.note})` : ""}`).join("\n")),
    r.works.length, r.works.map(w => `[${w.d} ${w.kind}] ${w.title}\n${w.text}`).join("\n\n")]);
  return "\ufeff" + [[`생활기록부 근거 모음 ${range.from} ~ ${range.to}`], head, ...rows].map(r => r.map(q).join(",")).join("\r\n");
}
export const bookText = b => b.authorKo ? `${b.titleKo}(${b.authorKo})` : b.titleKo;
