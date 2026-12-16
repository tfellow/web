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
