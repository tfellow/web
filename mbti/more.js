/* MY Type Finder · 결과 자세히 보기 (Claude)
 * 한눈에 보기(장점·조심할 점) → 학습 유형 → 더 발전하려면 → 영어 공부 → 모둠·친구 → 스트레스와 회복 → 닮은 인물 → 어울리는 직업
 * 내용: data-more-ko.js (window.MTF_MORE_KO), data-more-en.js (window.MTF_MORE_EN, 글마다 { en, ko })
 * app.js 의 결과 화면이 window.MTF_MORE.render(code, lang) 를 불러요. 내용이 없으면 null → 예전 결과 카드.
 */
(function () {
"use strict";

const L = {
  ko: {
    glance: "✨ 한눈에 보기", pros: "💪 나의 장점", cons: "🌱 조심할 점",
    learn: "📚 나의 학습 유형", best: "잘 맞는 공부 방법", traps: "빠지기 쉬운 함정", place: "공부가 잘 되는 환경",
    grow: "🚀 더 발전하려면", english: "🔤 나에게 맞는 영어 공부", team: "👥 모둠과 친구", role: "모둠에서 잘 맞는 역할", others: "다른 성향의 친구와 함께할 때",
    stress: "🔋 스트레스와 회복", signs: "힘들 때 나타나기 쉬운 모습", recharge: "힘을 되찾는 방법",
    people: "🌟 이 유형과 닮았다고 자주 이야기되는 인물", peopleNote: "실제로 이 검사를 받은 사람들은 아니에요. 삶과 행동을 보고 많은 사람이 이 유형과 닮았다고 이야기하는 인물이에요.",
    person: "실제 인물", character: "이야기 속 인물",
    jobs: "💼 어울릴 수 있는 직업", jobsNote: "유형은 직업을 정해 주지 않아요. 내 성향을 살리기 쉬운 예시일 뿐이고, 어떤 유형이든 원하는 일을 할 수 있어요.",
    more: "더 보기 ▾", less: "접기 ▴"
  },
  en: {
    glance: ["✨ At a Glance", "✨ 한눈에 보기"], pros: ["💪 My Strengths", "💪 나의 장점"], cons: ["🌱 Things to Watch", "🌱 조심할 점"],
    learn: ["📚 My Learning Style", "📚 나의 학습 유형"], best: ["Good Ways to Study", "잘 맞는 공부 방법"], traps: ["Easy Traps", "빠지기 쉬운 함정"], place: ["Where I Study Best", "공부가 잘 되는 환경"],
    grow: ["🚀 How to Grow", "🚀 더 발전하려면"], english: ["🔤 English Study Tips for Me", "🔤 나에게 맞는 영어 공부"], team: ["👥 Groups and Friends", "👥 모둠과 친구"], role: ["My Best Role in a Group", "모둠에서 잘 맞는 역할"], others: ["With Different Friends", "다른 성향의 친구와 함께할 때"],
    stress: ["🔋 Stress and Energy", "🔋 스트레스와 회복"], signs: ["When I Feel Stressed", "힘들 때 나타나기 쉬운 모습"], recharge: ["How I Get Energy Back", "힘을 되찾는 방법"],
    people: ["🌟 People Often Said to Be Like This Type", "🌟 이 유형과 닮았다고 자주 이야기되는 인물"], peopleNote: ["They did not take this test. Many people say their lives and actions look like this type.", "실제로 이 검사를 받은 사람들은 아니에요. 삶과 행동을 보고 많은 사람이 이 유형과 닮았다고 이야기하는 인물이에요."],
    person: ["Real person", "실제 인물"], character: ["Story character", "이야기 속 인물"],
    jobs: ["💼 Jobs That May Fit", "💼 어울릴 수 있는 직업"], jobsNote: ["Your type does not choose your job. These are only examples. Any type can do any job.", "유형은 직업을 정해 주지 않아요. 예시일 뿐이고, 어떤 유형이든 원하는 일을 할 수 있어요."],
    more: ["More ▾", "더 보기"], less: ["Less ▴", "접기"]
  }
};

let lang = "ko", uid = 0;

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}
function ko(n, k) {
  if (lang === "en" && k) { const s = el("span", k, "translation"); s.lang = "ko"; n.append(s); }
  return n;
}
/* 데이터 글: 한국어판은 문자열, 영어판은 { en, ko } */
function T(tag, v, cls) {
  if (v == null) return el(tag, "", cls);
  return lang === "en" && typeof v === "object" ? ko(el(tag, v.en, cls), v.ko) : el(tag, typeof v === "object" ? v.ko : v, cls);
}
/* 화면 이름표: L.ko 는 문자열, L.en 은 [영어, 한국어] */
function lab(tag, key, cls) {
  const v = L[lang][key];
  return Array.isArray(v) ? ko(el(tag, v[0], cls), v[1]) : el(tag, v, cls);
}
function list(items, cls, fn) {
  const ul = el("ul", null, cls);
  (items || []).forEach((x, i) => ul.append(fn ? fn(x, i) : T("li", x)));
  return ul;
}
function card(key, cls) {
  const s = el("section", null, "more-card" + (cls ? " " + cls : ""));
  s.append(lab("h3", key));
  return s;
}
/* "더 보기" 버튼: body 를 접고 펴요 */
function moreButton(body) {
  const id = "mtf-more-" + (++uid);
  body.id = id; body.hidden = true; body.classList.add("more-body");
  const b = el("button", null, "more-btn");
  b.type = "button";
  b.setAttribute("aria-expanded", "false");
  b.setAttribute("aria-controls", id);
  const label = () => { b.replaceChildren(); const k = body.hidden ? "more" : "less"; const v = L[lang][k]; b.append(Array.isArray(v) ? v[0] : v); if (Array.isArray(v)) ko(b, v[1]); };
  label();
  b.addEventListener("click", () => {
    body.hidden = !body.hidden;
    b.setAttribute("aria-expanded", String(!body.hidden));
    label();
  });
  return b;
}
/* 제목(t) 목록 + 더 보기 누르면 설명(d)이 각 줄 밑에 */
function titledList(items, cls) {
  const wrap = el("div");
  const ul = el("ul", null, "more-list " + (cls || ""));
  const bodies = [];
  items.forEach(x => {
    const li = el("li");
    li.append(T("strong", x.t));
    const d = T("p", x.d, "more-d");
    d.hidden = true;
    bodies.push(d);
    li.append(d);
    ul.append(li);
  });
  const holder = el("div");          // 버튼 하나로 모든 설명을 함께 펴요
  const b = moreButton(holder);
  b.addEventListener("click", () => bodies.forEach(d => { d.hidden = holder.hidden; }));
  wrap.append(ul, b, holder);
  return wrap;
}

function render(code, language) {
  const data = language === "en" ? window.MTF_MORE_EN : window.MTF_MORE_KO;
  const m = data && data[code];
  if (!m) return null;
  lang = language;
  const root = el("div", null, "more");

  // 1) 한눈에 보기
  const g = card("glance", "glance");
  const cols = el("div", null, "glance-cols");
  const p = el("div", null, "glance-col pros"); p.append(lab("h4", "pros"), titledList(m.pros, "pros"));
  const c = el("div", null, "glance-col cons"); c.append(lab("h4", "cons"), titledList(m.cons, "cons"));
  cols.append(p, c); g.append(cols); root.append(g);

  // 2) 학습 유형
  const l = card("learn", "learn");
  l.append(T("p", m.learn.name, "learn-name"), T("p", m.learn.summary));
  const lb = el("div");
  lb.append(T("p", m.learn.detail), lab("h4", "best"), list(m.learn.best, "check"), lab("h4", "traps"), list(m.learn.traps, "warn"), lab("h4", "place"), T("p", m.learn.place));
  l.append(moreButton(lb), lb); root.append(l);

  // 3) 더 발전하려면
  const gr = card("grow", "grow"); gr.append(titledList(m.grow, "grow")); root.append(gr);

  // 4) 영어 공부
  const en = card("english", "english"); en.append(list(m.english, "check")); root.append(en);

  // 5) 모둠과 친구
  const tm = card("team", "team");
  const rb = el("p", null, "role"); rb.append(lab("span", "role", "role-label"), T("strong", m.team.role));
  const tb = el("div"); tb.append(lab("h4", "others"), list(m.team.others));
  tm.append(rb, T("p", m.team.d), moreButton(tb), tb); root.append(tm);

  // 6) 스트레스와 회복
  const st = card("stress", "stress");
  const sc = el("div", null, "glance-cols");
  const s1 = el("div"); s1.append(lab("h4", "signs"), list(m.stress.signs));
  const s2 = el("div"); s2.append(lab("h4", "recharge"), list(m.stress.recharge, "check"));
  sc.append(s1, s2); st.append(sc); root.append(st);

  // 7) 닮은 인물
  const pp = card("people", "people");
  const chips = el("div", null, "chips");
  m.people.forEach(x => {
    const ch = el("span", null, "chip " + (x.kind === "character" ? "char" : "real"));
    ch.append(el("span", x.kind === "character" ? "📖 " : "🧑 ", "chip-i"), T("b", x.name));
    if (language === "ko" && x.en) ch.append(el("small", " " + x.en));
    chips.append(ch);
  });
  const pb = el("div");
  pb.append(list(m.people, "people-notes", x => {
    const li = el("li");
    li.append(T("strong", x.name), el("span", " · "), lab("span", x.kind === "character" ? "character" : "person", "kind"), T("p", x.note));
    return li;
  }));
  pp.append(chips, moreButton(pb), pb, lab("p", "peopleNote", "note")); root.append(pp);

  // 8) 직업
  const jb = card("jobs", "jobs");
  const jc = el("div", null, "chips");
  m.jobs.forEach(x => { const ch = el("span", null, "chip job"); ch.append(T("b", x.name)); jc.append(ch); });
  const jbb = el("div");
  jbb.append(list(m.jobs, "job-notes", x => { const li = el("li"); li.append(T("strong", x.name), T("p", x.why)); return li; }));
  jb.append(jc, moreButton(jbb), jbb, lab("p", "jobsNote", "note")); root.append(jb);

  return root;
}

window.MTF_MORE = { render };
})();
