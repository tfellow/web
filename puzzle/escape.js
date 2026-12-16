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
