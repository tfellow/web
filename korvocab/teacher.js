/* MY Korean Vocab Test · 말숲 — 교사 화면 #/teacher (Claude)
 * 탭: 결과(학생별) · 통계(레벨 분포·영역·유형·반 비교·추이·성장) · 어휘·문항(문항 분석) · 설정
 * 교사 계정이 시험 삼아 본 기록은 결과 탭에만 나오고 통계에는 넣지 않아요.
 */
const Teacher = (() => {
  "use strict";
  const ADMINS = ["tfellow@gmail.com", "tfellow@smy.ms.kr", "engwords@smy.ms.kr", "hist1026@gmail.com"];
  const TABS = [["results", "결과"], ["stats", "통계"], ["items", "어휘·문항"], ["settings", "설정"]];
  const FAST = 2000;          // 2초 안에 고른 답은 '빠른 답'
  const MIN_JUDGE = 10;       // 문항 난이도 판정에 필요한 최소 응답 수
  const S = {att: null, roster: [], byEmail: new Map(), rosterError: "", tab: "results", cls: "", term: "all", use: "last", q: "", sort: "sid", who: "", area: "", kind: "", min: 3, isort: "rate"};
  const {low, fmt} = KV;
  const sum = (a, f = x => x) => a.reduce((t, x) => t + f(x), 0);
  const avg = a => a.length ? sum(a) / a.length : null;
  const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const one = v => v === null ? "—" : (Math.round(v * 10) / 10).toString();
  const signed = v => (v > 0 ? "+" : v < 0 ? "−" : "±") + Math.abs(v);
  const tip = t => `data-tip="${esc(t)}"`;
  const opt = (v, n, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? " selected" : ""}>${esc(n)}</option>`;
  const className = c => c.replace("-", "학년 ") + "반";
  const byName = (a, b) => a.localeCompare(b, "ko", {numeric: true});

  /* ---------- 자료 ---------- */
  async function all(make) {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const r = await make().range(from, from + 999);
      if (r.error) throw r.error;
      out.push(...r.data);
      if (r.data.length < 1000) return out;
    }
  }
  async function load() {
    let rosterError = "";
    const [att, roster] = await Promise.all([
      all(() => KV.client().from("kv_attempts").select("id,email,finished_at,level,lo,hi,n_right,duration_sec,areas,answers").order("finished_at", {ascending: false}).order("id", {ascending: false})),
      all(() => KV.client().from("roster").select("email,name,grade,class_no,student_no").order("email")).catch(e => { rosterError = e.message || String(e); return []; })
    ]);
    S.roster = roster.map(p => ({email: low(p.email), name: p.name || "", grade: p.grade, cls: p.grade ? `${p.grade}-${p.class_no}` : "",
      sid: p.grade ? `${p.grade}${String(p.class_no || 0).padStart(2, "0")}${String(p.student_no || 0).padStart(2, "0")}` : ""}));
    S.byEmail = new Map(S.roster.map(p => [p.email, p]));
    S.att = att.map(a => ({...a, email: low(a.email), t: Date.parse(a.finished_at), answers: (a.answers || []).filter(x => byId.has(x.id))}));
    S.rosterError = rosterError;
  }
  const person = e => S.byEmail.get(e) || {email: e, name: "", grade: null, cls: "", sid: ""};
  // 반 고르기: "" 전체, "g1" 1학년 전체, "1-3" 1학년 3반
  const inClass = (p, c = S.cls) => !c || (c[0] === "g" ? String(p.grade) === c.slice(1) : p.cls === c);
  const isTeacher = p => ADMINS.includes(p.email);
  function people(cls = S.cls) {
    const since = S.term === "all" ? 0 : Date.now() - S.term * 864e5, by = new Map();
    for (const a of S.att) if (a.t >= since) { if (!by.has(a.email)) by.set(a.email, []); by.get(a.email).push(a); }
    const emails = new Set([...by.keys(), ...(cls ? S.roster.map(p => p.email) : [])]);   // 반을 고르면 아직 안 본 학생도
    return [...emails].map(e => ({...person(e), list: by.get(e) || []})).filter(p => inClass(p, cls));
  }
  // 통계에 쓰는 응시: 교사 계정은 빼고, 기준에 따라 학생마다 최근 1번 또는 모든 응시
  function sample(cls = S.cls, use = S.use) {
    const ps = people(cls).filter(p => p.list.length && !isTeacher(p));
    return {ps, att: ps.flatMap(p => use === "last" ? p.list.slice(0, 1) : p.list)};
  }
  const fastCount = a => a.answers.filter(x => x.ms != null && x.ms < FAST).length;
  const minutes = a => a.duration_sec ? Math.max(1, Math.round(a.duration_sec / 60)) + "분" : "";

  /* ---------- 틀 ---------- */
  async function open() {
    render("teacher", `<p class="muted" style="padding:30px 0">학생 결과를 불러오는 중…</p>`);
    menu();
    if (!S.att) {
      try { await load(); } catch (e) {
        if (screen !== "teacher") return;
        main.innerHTML = `<div class="panel"><h1>결과를 불러오지 못했어요</h1><p class="muted">${esc(e.message || e)}</p><div class="actions">${btn("reload", "다시 시도", "primary")}</div></div>`;
        return;
      }
    }
    if (screen === "teacher") draw();
  }
  const pick = (name, key, list) => `<label>${name}<select data-f="${key}">${list.map(([v, n]) => opt(v, n, S[key])).join("")}</select></label>`;
  function filters() {
    if (S.tab === "settings") return "";
    const classes = [...new Set(S.roster.map(p => p.cls).filter(Boolean))].sort(byName);
    const grades = [...new Set(classes.map(c => c.split("-")[0]))];
    const list = [["", "전체"], ...grades.flatMap(g => [["g" + g, g + "학년 전체"], ...classes.filter(c => c.startsWith(g + "-")).map(c => [c, className(c)])])];
    const common = pick("반", "cls", list) + pick("기간", "term", [["all", "전체"], [7, "최근 1주"], [30, "최근 1달"], [90, "최근 3달"], [180, "최근 6달"]]);
    const use = pick("기준", "use", [["last", "학생마다 최근 1번"], ["all", "모든 응시"]]);
    const more = {
      stats: use,
      results: pick("정렬", "sort", [["sid", "학번순"], ["high", "레벨 높은 순"], ["low", "레벨 낮은 순"], ["new", "최근 응시순"]])
        + `<label class="grow">찾기<input type="search" data-f="q" value="${esc(S.q)}" placeholder="이름·학번·이메일"></label>`,
      items: use + pick("영역", "area", [["", "모든 영역"], ...areas.map((n, i) => [i, n])]) + pick("유형", "kind", [["", "모든 유형"], ...kinds.map((n, i) => [i, n])])
        + pick("응답", "min", [[1, "1번 이상"], [3, "3번 이상"], [10, "10번 이상"], [30, "30번 이상"]])
        + pick("정렬", "isort", [["rate", "정답률 낮은 순"], ["hard", "예상보다 어려운 순"], ["easy", "예상보다 쉬운 순"], ["n", "응답 많은 순"], ["level", "문항 레벨순"]])
    }[S.tab];
    return `<div class="tFilters">${common}${more}</div>`;
  }
  const act2 = (t, text, style = "mini", v = "") => `<button class="${style}" data-t="${t}" data-v="${esc(v)}">${text}</button>`;
  const card = (title, note, body, right = "") => `<div class="panel tCard"><div class="row"><h2>${title}</h2>${right}</div>${note ? `<p class="muted">${note}</p>` : ""}${body}</div>`;
  const empty = text => `<div class="panel tCard"><p class="muted">${text}</p></div>`;
  const table = (head, rows) => `<div class="tScroll"><table><thead><tr>${head.map(h => h[0] === ">" ? `<th class="num">${h.slice(1)}</th>` : `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  const num = v => `<td class="num">${v}</td>`;
  const student = p => `<button class="tLink" data-t="student" data-v="${esc(p.email)}">${esc(p.name || p.email)}</button>`;
  const place = () => S.cls ? (S.cls[0] === "g" ? S.cls.slice(1) + "학년" : className(S.cls)) : "전체";
  function draw() {
    main.innerHTML = `<section class="teacher"><div class="row tHead"><div><h1>교사 화면</h1><p class="muted">학생 결과와 어휘 통계</p></div>${act2("refresh", "새로고침")}</div>
      <div class="tTabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" aria-selected="${S.tab === k}" data-t="tab" data-v="${k}">${n}</button>`).join("")}</div>
      ${filters()}${S.rosterError ? `<p class="notice warn">학생 명단을 불러오지 못해 이름과 반이 나오지 않아요. ${esc(S.rosterError)}</p>` : ""}<div id="tBody">${{results, stats, items, settings}[S.tab]()}</div></section>`;
  }

  /* ---------- 결과 탭 ---------- */
  function rows() {
    const q = S.q.trim().toLowerCase();
    const list = people().filter(p => !q || `${p.name} ${p.sid} ${p.email}`.toLowerCase().includes(q));
    const bySid = (a, b) => (a.sid || "z" + a.email).localeCompare(b.sid || "z" + b.email);
    const key = {high: p => -(p.list[0]?.level ?? 0), low: p => p.list[0]?.level ?? 99, new: p => -(p.list[0]?.t ?? 0)}[S.sort];
    return list.sort((a, b) => key ? key(a) - key(b) || bySid(a, b) : bySid(a, b));
  }
  const change = p => p.list.length > 1 ? p.list[0].level - p.list[1].level : null;
  const nextFor = p => isTeacher(p) ? null : KV.nextAllowed(p.email, S.att.find(a => a.email === p.email)?.finished_at);
  const waiting = () => rows().filter(p => p.list.length && nextFor(p)).map(p => p.email);
  const AREA_SHORT = ["일상", "교과", "한자어", "추상어", "학술"];
  function results() {
    const ps = rows(), took = ps.filter(p => p.list.length), wait = waiting();
    const body = ps.map(p => {
      const a = p.list[0];
      if (!a) return `<tr><td>${esc(p.sid)}</td><td class="nowrap">${student(p)}</td><td class="muted" colspan="${areas.length + 7}">아직 보지 않았어요</td></tr>`;
      const c = change(p), next = nextFor(p), fast = fastCount(a);
      return `<tr${p.email === S.who ? ' class="on"' : ""}><td>${esc(p.sid)}</td><td class="nowrap">${student(p)}</td><td class="nowrap"><b>${label(a.level)}</b></td>${num(a.hi === a.lo ? a.lo : a.lo + "~" + a.hi)}${num(a.n_right + "/30")}
        ${a.areas.map(n => `<td class="num heat" style="--p:${Math.round(n / 6 * 70)}%">${n}</td>`).join("")}
        ${num(p.list.length + (c === null ? "" : ` <small>(${signed(c)})</small>`))}<td class="num nowrap">${minutes(a)}${fast >= 5 ? ` <span class="flag" ${tip(`2초 안에 고른 답이 ${fast}개예요. 문제를 읽지 않고 골랐을 수 있어요.`)} tabindex="0">빠른 답 ${fast}</span>` : ""}</td>
        <td class="nowrap">${fmt(a.t)}</td><td class="nowrap">${next ? `${fmt(next)} ${act2("unlock", "지금 허용", "mini", p.email)}` : "가능"}</td></tr>`;
    });
    return card(`${place()} · 응시 ${took.length}명${S.cls ? ` / ${ps.length}명` : ""}`,
      `최근 결과 기준이에요. 영역 칸은 6문항 중 맞힌 수예요. 이름을 누르면 응시 기록과 문항별 답을 볼 수 있어요. 재응시 간격: <b>${esc(KV.daysText(KV.settings.retake_days))}</b>`,
      ps.length ? table(["학번", "이름", "레벨", ">예상 범위", ">정답", ...AREA_SHORT.map(n => ">" + n), ">응시 (변화)", ">걸린 시간", "최근 응시", "다음 응시"], body)
        : `<p class="muted">${S.att.length ? "조건에 맞는 학생이 없어요." : "아직 응시한 학생이 없어요."}</p>`,
      `<span class="tBtns">${ps.length ? act2("csv", "CSV 내려받기") : ""}${wait.length ? act2("unlockAll", `${wait.length}명 지금 재응시 허용`) : ""}</span>`)
      + `<div id="tDetail">${S.who ? detail(S.who) : ""}</div>`;
  }
  function detail(email) {
    const p = person(email), list = S.att.filter(a => a.email === email);
    return card(`${esc(p.name || p.email)} <small>${esc(p.sid)} ${p.name ? esc(p.email) : ""}</small>`, "",
      list.length ? (list.length > 1 ? growth([...list].reverse()) : "") + table(["날짜", "레벨", ">예상 범위", ">정답", ">걸린 시간", ">빠른 답", ""],
        list.map(a => `<tr><td>${fmt(a.t)}</td><td class="nowrap"><b>${label(a.level)}</b></td>${num(a.lo + "~" + a.hi)}${num(a.n_right + "/30")}${num(minutes(a))}${num(fastCount(a))}<td class="nowrap">${act2("view", "결과 보기", "mini", a.id)} ${act2("remove", "지우기", "mini", a.id)}</td></tr>`))
        : `<p class="muted">아직 보지 않았어요.</p>`, act2("closeStudent", "닫기"));
  }
  // 응시할 때마다 레벨이 어떻게 달라졌는지 (선 1개)
  function growth(list) {
    const W = 640, H = 170, L = 34, R = 18, T = 16, B = 28;
    const x = i => L + (W - L - R) * i / (list.length - 1), y = v => T + (H - T - B) * (1 - (v - 1) / 19);
    const path = list.map((a, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(a.level).toFixed(1)}`).join("");
    return `<svg class="line" viewBox="0 0 ${W} ${H}" role="img" aria-label="응시별 레벨: ${list.map(a => fmt(a.t) + " Lv." + a.level).join(", ")}">
      ${[1, 5, 10, 15, 20].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
      <path d="${path}" class="stroke"/>${list.map((a, i) => `<circle cx="${x(i)}" cy="${y(a.level)}" r="5" class="dot"/><circle cx="${x(i)}" cy="${y(a.level)}" r="16" class="hit" tabindex="0" ${tip(`${fmt(a.t)} · ${label(a.level)} · ${a.n_right}/30`)}/>`).join("")}
      <text x="${L}" y="${H - 8}">${fmt(list[0].t)}</text><text x="${W - R}" y="${H - 8}" text-anchor="end">${fmt(list.at(-1).t)}</text></svg>`;
  }

  /* ---------- 통계 탭 ---------- */
  // 학생마다 푸는 문제의 난이도가 달라서 정답률끼리는 비교할 수 없어요.
  // 그 학생의 레벨이면 기대되는 정답률을 함께 세어 둘의 차이를 봐요.
  function group(att, keyOf, size) {
    const g = Array.from({length: size}, () => ({n: 0, c: 0, e: 0}));
    for (const a of att) for (const x of a.answers) {
      const q = byId.get(x.id), k = g[keyOf(q)];
      k.n++; k.c += correct(x) ? 1 : 0; k.e += chance(q.difficulty, a.level);
    }
    return g;
  }
  function rateBars(names, g) {
    return `<div class="bars">${names.map((name, i) => {
      const r = g[i]; if (!r.n) return "";
      const real = pct(r.c, r.n), exp = pct(r.e, r.n), d = real - exp;
      return `<div class="bar" tabindex="0" ${tip(`${name}: 정답률 ${real}% (${r.c}/${r.n}) · 기대 ${exp}%`)}><span>${name}</span><div class="barTrack"><i style="width:${real}%"></i><u style="left:${exp}%"></u></div><b>${real}%</b><small class="${d <= -5 ? "weak" : ""}">${d <= -5 ? "약함 " : d >= 5 ? "강함 " : ""}${signed(d)}</small></div>`;
    }).join("")}</div><p class="muted legend"><span><i class="sw"></i>실제 정답률</span><span><i class="tick"></i>레벨로 기대한 정답률</span><span>오른쪽은 둘의 차이(%p)</span></p>`;
  }
  function columns(data, height) {
    const max = Math.max(1, ...data.map(d => d.v));
    return `<div class="tScroll"><div class="cols" style="--h:${height}px">${data.map(d => `<div class="col" tabindex="0" ${tip(d.tip)}><div><b>${d.v || ""}</b><i style="height:${d.v / max * 100}%"></i></div><span>${d.name}</span></div>`).join("")}</div></div>`;
  }
  function stats() {
    const {ps, att} = sample();
    if (!att.length) return empty(S.att.length ? "조건에 맞는 결과가 없어요." : "아직 응시한 학생이 없어요. 학생이 테스트를 마치면 여기에 통계가 나와요.");
    const lv = att.map(a => a.level), unit = S.use === "last" ? "명" : "건";
    const roster = S.roster.filter(p => inClass(p) && !isTeacher(p)), onRoster = ps.filter(p => S.byEmail.has(p.email)).length;
    const timed = att.filter(a => a.duration_sec), grown = ps.filter(p => p.list.length > 1), gain = grown.map(p => p.list[0].level - p.list.at(-1).level);
    const tile = (n, v, s) => `<div class="tile"><small>${n}</small><strong>${v}</strong><span>${s}</span></div>`;
    const tiles = `<div class="tiles">
      ${tile("응시한 학생", ps.length + "명", roster.length ? `명단 ${roster.length}명 중 ${pct(onRoster, roster.length)}%` : "명단 없음")}
      ${tile("평균 레벨", one(avg(lv)), `중앙값 ${one(median(lv))} · ${Math.min(...lv)}~${Math.max(...lv)}`)}
      ${tile("평균 정답", one(avg(att.map(a => a.n_right))) + " / 30", `정답률 ${pct(sum(att, a => a.n_right), att.length * 30)}%`)}
      ${tile("평균 풀이 시간", timed.length ? one(avg(timed.map(a => a.duration_sec / 60))) + "분" : "—", `빠른 답 5개 이상 ${att.filter(a => fastCount(a) >= 5).length}건`)}
      ${tile("다시 본 학생의 변화", gain.length ? signed(Math.round(avg(gain) * 10) / 10) + " 레벨" : "—", gain.length ? `${gain.length}명 평균, 처음 → 최근` : "두 번 이상 본 학생이 없어요")}</div>`;
    const dist = scale.map((desc, i) => { const v = lv.filter(l => l === i + 1).length; return {name: i + 1, v, tip: `${label(i + 1)} (${desc}): ${v}${unit} · ${pct(v, att.length)}%`}; });
    const bandRow = `<div class="bands">${levels.map((n, i) => { const v = lv.filter(l => band(l) === i).length; return `<span><b>${n}</b>${v}${unit} · ${pct(v, att.length)}%</span>`; }).join("")}</div>`;
    return tiles
      + card("레벨 분포", `${place()} ${S.use === "last" ? "학생 수" : "응시 건수"}예요. 막대 아래 숫자가 레벨이에요.`, columns(dist, 150) + bandRow)
      + `<div class="tTwo">${card("영역별 정답률", "‘약함’은 같은 레벨에서 기대하는 것보다 많이 틀렸다는 뜻이에요.", rateBars(areas, group(att, q => q.area, areas.length)))}
        ${card("문항 유형별 정답률", "뜻만 아는지, 문장에서 구별해 쓰는지 비교해 보세요.", rateBars(kinds, group(att, q => q.type, kinds.length)))}</div>`
      + compare() + trend() + growers(grown);
  }
  function compare() {
    const by = new Map();
    for (const a of sample("").att) { const c = person(a.email).cls || "명단에 없음"; if (!by.has(c)) by.set(c, []); by.get(c).push(a); }
    const list = [...by].sort((a, b) => byName(a[0], b[0]));
    return card("반별 비교", "반 고르기와 상관없이 모든 반을 보여 줘요. 막대는 평균 레벨(20레벨 기준), 오른쪽 다섯 칸은 단계별 인원이에요.", table(["반", ">응시 학생", ">응시율", "평균 레벨", ">중앙값", ">최저~최고", ...levels.map(n => ">" + n)],
      list.map(([c, as]) => {
        const ls = as.map(a => a.level), n = new Set(as.map(a => a.email)).size, total = S.roster.filter(p => p.cls === c && !isTeacher(p)).length, m = avg(ls);
        return `<tr${c === S.cls ? ' class="on"' : ""}><td class="nowrap">${c.includes("-") ? className(c) : c}</td>${num(n + (total ? "/" + total : ""))}${num(total ? pct(n, total) + "%" : "")}<td class="nowrap"><span class="mBar"><i style="width:${m / 20 * 100}%"></i></span> <b>${one(m)}</b></td>${num(one(median(ls)))}${num([...new Set([Math.min(...ls), Math.max(...ls)])].join("~"))}${levels.map((_, i) => num(ls.filter(l => band(l) === i).length || "")).join("")}</tr>`;
      })));
  }
  function trend() {
    const {att} = sample(S.cls, "all"), ts = att.map(a => a.t);
    const monthly = Math.max(...ts) - Math.min(...ts) > 45 * 864e5, by = new Map();
    for (const a of att) { const k = fmt(a.t).slice(0, monthly ? 7 : 10); if (!by.has(k)) by.set(k, []); by.get(k).push(a.level); }
    const data = [...by].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-24).map(([k, ls]) => ({name: monthly ? k.slice(2) : k.slice(5), v: ls.length, tip: `${k}: 응시 ${ls.length}건 · 평균 레벨 ${one(avg(ls))}`}));
    return card("응시 추이", `${monthly ? "달마다" : "응시한 날마다"} 끝낸 테스트 수예요. 막대를 누르면 평균 레벨도 나와요.`, columns(data, 100));
  }
  function growers(ps) {
    if (!ps.length) return "";
    const list = ps.map(p => ({p, d: p.list[0].level - p.list.at(-1).level})).sort((a, b) => b.d - a.d || a.p.sid.localeCompare(b.p.sid));
    return card("다시 본 학생의 변화", "고른 기간의 첫 응시와 최근 응시를 비교해요. 30문항 검사라 1~2레벨 차이는 오차일 수 있어요.", table(["학번", "이름", ">응시", "처음", "최근", ">변화"],
      list.map(({p, d}) => `<tr><td>${esc(p.sid)}</td><td class="nowrap">${student(p)}</td>${num(p.list.length)}<td class="nowrap">${label(p.list.at(-1).level)}</td><td class="nowrap">${label(p.list[0].level)}</td>${num(`<b>${signed(d)}</b>`)}</tr>`)));
  }

  /* ---------- 어휘·문항 탭 ---------- */
  // 레벨과 정답 여부의 상관 (변별도). 응답 20개부터
  function corr(xs) {
    if (xs.length < 20) return null;
    const mx = avg(xs.map(x => x[0])), my = avg(xs.map(x => x[1]));
    const sx = Math.sqrt(sum(xs, x => (x[0] - mx) ** 2)), sy = Math.sqrt(sum(xs, x => (x[1] - my) ** 2));
    return sx && sy ? sum(xs, x => (x[0] - mx) * (x[1] - my)) / sx / sy : null;
  }
  function itemStats() {
    const m = new Map(pool.map(q => [q.id, {q, n: 0, c: 0, e: 0, picks: [0, 0, 0, 0], bands: levels.map(() => ({n: 0, c: 0})), xs: []}]));
    for (const a of sample().att) for (const x of a.answers) {
      const s = m.get(x.id), ok = correct(x) ? 1 : 0, b = s.bands[band(a.level)];
      s.n++; s.c += ok; s.e += chance(s.q.difficulty, a.level); s.picks[x.pick]++;
      b.n++; b.c += ok; s.xs.push([a.level, ok]);
    }
    return [...m.values()].map(s => {
      const rate = pct(s.c, s.n), exp = pct(s.e, s.n), diff = rate - exp, w = [1, 2, 3].reduce((b, i) => s.picks[i] > s.picks[b] ? i : b, 1);
      return {...s, rate, exp, diff, disc: corr(s.xs), wrong: s.picks[w] ? w : 0,
        judge: s.n < MIN_JUDGE ? "자료 부족" : diff <= -20 ? "예상보다 어려움" : diff >= 20 ? "예상보다 쉬움" : "적절"};
    });
  }
  function itemRows() {
    const key = {rate: s => s.rate, hard: s => s.diff, easy: s => -s.diff, n: s => -s.n, level: s => s.q.difficulty}[S.isort];
    return itemStats().filter(s => s.n >= S.min && (S.area === "" || s.q.area === +S.area) && (S.kind === "" || s.q.type === +S.kind))
      .sort((a, b) => key(a) - key(b) || b.n - a.n || a.q.id - b.q.id);
  }
  function items() {
    const total = sample().att.length, list = itemRows();
    if (!total) return empty("아직 결과가 없어요.");
    const judged = list.filter(s => s.n >= MIN_JUDGE), off = judged.filter(s => s.judge !== "적절");
    return card(`어휘 ${list.length}개 · 응시 ${total}건`, `낱말을 누르면 문제와 보기별 선택을 볼 수 있어요. <b>기대</b>는 푼 학생들의 레벨로 계산한 정답률이에요. 응답이 ${MIN_JUDGE}번 넘고 실제 정답률과 20%p 이상 다르면 난이도를 다시 볼 문항으로 표시해요.${judged.length ? ` (판정한 ${judged.length}개 중 ${off.length}개)` : ""}`,
      list.length ? table(["어휘", "영역", "유형", ">문항 Lv.", ">응답", "정답률", ">기대", ">차이", "많이 고른 오답", ">변별도", "난이도 판정"],
        list.map(s => `<tr><td class="nowrap">${act2("item", s.q.word, "tLink", s.q.id)}</td><td class="nowrap">${areas[s.q.area]}</td><td class="nowrap">${kinds[s.q.type]}</td>${num(s.q.difficulty)}${num(s.n)}<td class="nowrap"><span class="mBar"><i style="width:${s.rate}%"></i></span> <b>${s.rate}%</b></td>${num(s.exp + "%")}${num(signed(s.diff))}
          <td class="wrong">${s.wrong ? `${s.q.choices[s.wrong]} <small>${s.picks[s.wrong]}명</small>` : ""}</td>${num(s.disc === null ? "—" : s.disc.toFixed(2))}<td class="nowrap">${["적절", "자료 부족"].includes(s.judge) ? `<small>${s.judge}</small>` : `<b class="weak">${s.judge}</b>`}</td></tr>`))
        : `<p class="muted">조건에 맞는 어휘가 없어요. 위의 ‘응답’을 낮춰 보세요.</p>`, list.length ? act2("itemCsv", "CSV 내려받기") : "");
  }
  function showItem(id) {
    const s = itemStats().find(x => x.q.id === id), q = s.q;
    popup(`${q.word} <small>문항 Lv.${q.difficulty}</small>`, `<p class="muted">${areas[q.area]} · ${kinds[q.type]}<br>${prompts[q.type]}</p><p class="example">${sentence(q, true)}</p>
      <div class="bars picks">${q.choices.map((c, i) => `<div class="bar"><span>${i ? "" : "<b>정답</b> "}${c}</span><div class="barTrack"><i${i ? ' class="gray"' : ""} style="width:${pct(s.picks[i], s.n)}%"></i></div><b>${s.picks[i]}명</b></div>`).join("")}</div>
      <h3>학생 단계별 정답률</h3><div class="bars picks">${s.bands.map((b, i) => b.n ? `<div class="bar"><span>${levels[i]} (Lv.${i * 4 + 1}~${i * 4 + 4})</span><div class="barTrack"><i style="width:${pct(b.c, b.n)}%"></i></div><b>${b.c}/${b.n}</b></div>` : "").join("")}</div>
      <p>${q.hint}</p>`);
  }

  /* ---------- 설정 탭 ---------- */
  function settings() {
    const s = KV.settings, d = +s.retake_days || 0;
    return card("설정", "", `<label class="check"><input type="checkbox" id="sOpen"${KV.off(s.open) ? "" : " checked"}> 학생이 테스트를 볼 수 있어요 (끄면 시작할 수 없어요)</label>
      <h3>재응시 간격</h3><p class="muted">한 번 본 뒤 다시 볼 수 있을 때까지의 기간이에요. 이미 본 학생에게도 바로 적용돼요. 몇 명만 먼저 다시 보게 하려면 결과 탭의 ‘지금 허용’을 누르세요.</p>
      <div class="tBtns" id="sDays">${KV.PRESETS.map(([v, n]) => `<button class="mini" data-t="days" data-v="${v}" aria-pressed="${v === d}">${n}</button>`).join("")}</div>
      <label class="check">직접 입력 <input type="number" id="sNum" min="0" max="365" value="${d}"> 일 (0 = 제한 없음)</label>
      <label class="check"><input type="checkbox" id="sExt"${KV.on(s.allow_external) ? " checked" : ""}> 학교 밖 구글 계정도 로그인할 수 있어요 (기본은 꺼짐)</label>
      <div class="tBtns">${act2("save", "저장", "primary")}</div>`);
  }
  async function put(key, value) {
    const r = await KV.client().from("kv_settings").upsert({key, value});
    if (r.error) throw r.error;
    KV.settings[key] = value;
  }
  async function unlock(emails) {
    const now = new Date().toISOString();
    try {
      await KV.loadSettings();   // 다른 선생님이 방금 허용한 것을 지우지 않게 새로 받아서 더해요
      await put("unlock", {...KV.settings.unlock, ...Object.fromEntries(emails.map(e => [low(e), now]))});
      draw();
      toast(`${emails.length}명이 지금 바로 다시 볼 수 있어요.`);
    } catch (e) { toast("저장하지 못했어요: " + (e.message || e)); }
  }

  /* ---------- 공통 ---------- */
  function toast(text) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = text; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 3500);
  }
  function download(name, lines) {
    // =, +, -, @ 로 시작하는 글자는 엑셀이 수식으로 읽지 않게 앞에 ' 를 붙여요
    const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v) && isNaN(v)) v = "'" + v; return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
    const url = URL.createObjectURL(new Blob(["﻿" + lines.map(r => r.map(cell).join(",")).join("\r\n")], {type: "text/csv;charset=utf-8"}));
    const a = document.createElement("a"); a.href = url; a.download = `말숲_${name}_${fmt(Date.now()).replaceAll(".", "")}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  const csv = () => download("결과", [["학번", "이름", "이메일", "레벨", "단계", "수준", "예상 범위 낮음", "예상 범위 높음", "정답 수", ...areas.map(a => a + "(6문항)"), "응시 횟수", "지난번보다", "걸린 시간(초)", "빠른 답(2초 안)", "최근 응시"],
    ...rows().map(p => { const a = p.list[0]; return a ? [p.sid, p.name, p.email, a.level, badge(a.level), scale[a.level - 1], a.lo, a.hi, a.n_right, ...a.areas, p.list.length, change(p), a.duration_sec, fastCount(a), fmt(a.t)] : [p.sid, p.name, p.email, "미응시"]; })]);
  const itemCsv = () => download("어휘통계", [["번호", "어휘", "영역", "유형", "문항 레벨", "응답 수", "정답 수", "정답률(%)", "기대 정답률(%)", "차이(%p)", "변별도", "난이도 판정", "정답", "정답 고른 수", "오답1", "오답1 고른 수", "오답2", "오답2 고른 수", "오답3", "오답3 고른 수"],
    ...itemRows().map(s => [s.q.id, s.q.word, areas[s.q.area], kinds[s.q.type], s.q.difficulty, s.n, s.c, s.rate, s.exp, s.diff, s.disc === null ? "" : s.disc.toFixed(2), s.judge, ...s.q.choices.flatMap((c, i) => [c, s.picks[i]])])]);

  async function remove(id) {
    const r = await KV.client().from("kv_attempts").delete().eq("id", id);
    if (r.error) return toast("지우지 못했어요: " + r.error.message);
    S.att = S.att.filter(a => a.id !== id);
    KV.records = KV.records.filter(x => x.id !== id);
    draw(); toast("응시 기록 1건을 지웠어요.");
  }
  const actions = {
    tab: v => { S.tab = v; draw(); $(`[data-t="tab"][data-v="${v}"]`).focus(); },
    refresh: () => { S.att = null; open(); },
    student: v => { S.who = v; S.tab = "results"; draw(); $("#tDetail").scrollIntoView({behavior: "smooth", block: "nearest"}); },
    closeStudent: () => { S.who = ""; draw(); },
    unlock: v => unlock([v]),
    unlockAll: () => { const em = waiting(); if (em.length && confirm(`${em.length}명이 재응시 간격과 관계없이 지금 바로 다시 볼 수 있게 할까요?`)) unlock(em); },
    view: v => {
      const a = S.att.find(x => x.id === +v), p = person(a.email);
      report = {answers: a.answers, date: a.t, who: p.name ? `${p.sid} ${p.name}` : a.email};
      onlyWrong = a.answers.some(x => !correct(x));
      result();
    },
    remove: v => { if (confirm("이 응시 기록을 지울까요? 되돌릴 수 없어요.")) remove(+v); },
    item: v => showItem(+v),
    csv, itemCsv,
    days: v => { $("#sNum").value = v; document.querySelectorAll("#sDays button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); },
    save: async () => {
      const days = Math.max(0, Math.min(365, parseInt($("#sNum").value, 10) || 0)), isOpen = $("#sOpen").checked, ext = $("#sExt").checked;
      try {
        await put("open", isOpen); await put("retake_days", days); await put("allow_external", ext);
        draw(); toast("설정을 저장했어요.");
      } catch (e) { toast("저장하지 못했어요: " + (e.message || e)); }
    }
  };
  document.addEventListener("click", ev => {
    const el = ev.target.closest("[data-t]");
    if (el && KV.admin && actions[el.dataset.t]) actions[el.dataset.t](el.dataset.v);
  });
  document.addEventListener("change", ev => {
    const el = ev.target.closest("select[data-f]");
    if (!el) return;
    S[el.dataset.f] = el.dataset.f === "min" ? +el.value : el.value;
    draw(); $(`[data-f="${el.dataset.f}"]`).focus();
  });
  // 찾기: 입력 칸은 그대로 두고 표만 다시 그려요 (한글 조합이 끊기지 않게)
  let typing;
  document.addEventListener("input", ev => {
    const el = ev.target;
    if (!el.matches('input[data-f="q"]')) return;
    clearTimeout(typing);
    typing = setTimeout(() => { if (el.isConnected) { S.q = el.value; $("#tBody").innerHTML = results(); } }, 250);
  });

  /* 말풍선: 마우스·터치·키보드 */
  const bubble = document.createElement("div");
  bubble.className = "bubble"; bubble.hidden = true;
  document.body.append(bubble);
  function showTip(el) {
    bubble.textContent = el.dataset.tip; bubble.hidden = false;
    const r = el.getBoundingClientRect(), w = bubble.offsetWidth, h = bubble.offsetHeight;
    bubble.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
    bubble.style.top = (r.top - h - 8 > 4 ? r.top - h - 8 : r.bottom + 8) + "px";
  }
  for (const type of ["pointerover", "focusin", "pointerdown"]) document.addEventListener(type, ev => { const el = ev.target.closest?.("[data-tip]"); if (el) showTip(el); else bubble.hidden = true; });
  document.addEventListener("scroll", () => { bubble.hidden = true; }, {passive: true, capture: true});

  return {open};
})();
