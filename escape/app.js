
(() => {
  "use strict";

  const ROOMS = [
    { id: "reading", ko: "본문 방", en: "Reading Room", icon: "📖", color: "lavender" },
    { id: "context", ko: "대화 방", en: "Dialogue Room", icon: "💬", color: "peach" },
    { id: "words", ko: "어휘 방", en: "Word Room", icon: "🔤", color: "mint", cats: ["vocab", "words", "wread", "wcomm"] },
    { id: "listen", ko: "듣기 방", en: "Listening Room", icon: "🎧", color: "blue", cats: ["listen", "dict"] },
    { id: "grammar", ko: "문법 방", en: "Grammar Room", icon: "🧩", color: "rose", cats: ["gpoint", "gprac", "gwrite"] },
    { id: "lab", ko: "독해 방", en: "Reading Lab", icon: "📚", color: "sand", cats: ["read", "more"] }
  ];
  const DIFFICULTIES = [
    null,
    { ko: "쉬움", en: "Easy", level: "s", goal: 3, hint: "처음 3번은 무료예요." },
    { ko: "보통", en: "Normal", level: "b", goal: 4, hint: "힌트를 쓸 때마다 기록해요." },
    { ko: "어려움", en: "Hard", level: "a", goal: 5, hint: "뜻과 첫 글자도 힌트로 볼 수 있어요." }
  ];
  // 점수 (2026-12-10): 정답 +ok, 오답 −miss(정답 점수의 절반 → 찍으면 손해), 힌트 −3, 마지막 문 정답 +ok×2
  const SCORE = [null, { ok: 10, miss: 5 }, { ok: 15, miss: 8 }, { ok: 20, miss: 10 }];
  const HINT_COST = 3;
  // 너무 빠른 답: 이 시간(초)보다 빨리 고르면 맞아도 0점 · 찍기 의심으로 세요
  const FAST_SEC = { reading: 2, context: 2, lab: 2, grammar: 2, words: 1, listen: 1 };
  const COOL_STREAK = 3, COOL_SEC = 20;  // 한 방에서 3번 연속 틀리면 20초 쉬기
  const NUMBERS = ["①", "②", "③", "④", "⑤"];
  const app = document.querySelector("#app");
  const lessonCache = new Map();
  const poolsCache = new WeakMap();
  const memoryRuns = new Map();
  const ui = { grade: 1, panel: null, opener: null, shake: false };
  let renderVersion = 0;
  let timer;
  let keys = {};
  let audioContext;
  let sound = false;
  let studentKey = "";
  let announcement;

  function element(tag, className, ...content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...content.flat().filter(part => part != null && part !== false));
    return node;
  }

  function button(label, className, action, options = {}) {
    const node = element("button", className, label);
    node.type = "button";
    node.disabled = Boolean(options.disabled);
    if (options.pressed != null) node.setAttribute("aria-pressed", options.pressed);
    if (options.aria) node.setAttribute("aria-label", options.aria);
    node.addEventListener("click", action);
    return node;
  }

  function link(label, href, className) {
    const node = element("a", className, label);
    node.href = href;
    return node;
  }

  // 자물쇠 아이콘 (2026-12-10): 휴대폰 이모지 🔓는 🔒와 거의 같아 보여서 직접 그린 SVG를 써요.
  function lockIcon(open) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "lock-icon" + (open ? " is-open" : ""));
    svg.setAttribute("aria-hidden", "true");
    const shackle = document.createElementNS(ns, "path");
    shackle.setAttribute("d", open ? "M17 11V7a4 4 0 0 0-7.6-1.7" : "M7 11V7a5 5 0 0 1 10 0v4");
    shackle.setAttribute("fill", "none");
    shackle.setAttribute("stroke", "currentColor");
    shackle.setAttribute("stroke-width", "2.4");
    shackle.setAttribute("stroke-linecap", "round");
    const body = document.createElementNS(ns, "rect");
    for (const [k, v] of Object.entries({ x: 4.5, y: 11, width: 15, height: 10.5, rx: 2.5, fill: "currentColor" })) body.setAttribute(k, v);
    svg.append(shackle, body);
    return svg;
  }

  function symbol(value) {
    const node = element("span", "symbol", value);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function richText(value, underline = false) {
    return String(value ?? "").split(/(\*\*[^*]+\*\*)/g).map(part => {
      return part.startsWith("**") && part.endsWith("**")
        ? element("strong", underline ? "quote-target" : "", part.slice(2, -2))
        : part;
    });
  }

  function hash(g, n, d, page) {
    return "#/" + [g, n, d, page].filter(value => value != null).join("/");
  }

  function go(href) {
    if (location.hash === href) void renderRoute(false);
    else location.hash = href;
  }

  function show(content, focus = false) {
    app.replaceChildren(content);
    if (!focus) return;
    const heading = app.querySelector("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }

  function message(title, detail, action, href) {
    const card = element("section", "surface message", element("h1", "", title), element("p", "", detail));
    if (action) card.append(button(action, "btn primary", href));
    return element("div", "layout narrow", card);
  }

  function storageKey(g, n, d) {
    return "escape.run.v1." + studentKey + "." + g + "-" + n + "-" + d;
  }

  function getRun(g, n, d) {
    const key = storageKey(g, n, d);
    if (memoryRuns.has(key)) return memoryRuns.get(key);
    try {
      const run = JSON.parse(sessionStorage.getItem(key));
      if (run) memoryRuns.set(key, run);
      return run;
    } catch {
      return null;
    }
  }

  function saveRun(run) {
    const key = storageKey(run.g, run.n, run.d);
    memoryRuns.set(key, run);
    try {
      sessionStorage.setItem(key, JSON.stringify(run));
    } catch {}
  }

  function stats(run) {
    const sec = elapsed(run);
    const states = Object.values(run.rooms);
    const tried = states.reduce((t, st) => t + (st.tried || 0), 0), ok = states.reduce((t, st) => t + (st.ok || 0), 0);
    const acc = tried ? ok / tried : 0;
    // 시간 보너스는 정확도 80% 이상일 때만, 최대 100점
    const limit = DIFFICULTIES[run.d].goal * ROOMS.length * 40;
    const bonus = acc >= 0.8 ? Math.round(100 * Math.max(0, 1 - sec / limit)) : 0;
    const score = Math.max(0, (run.pts || 0) - run.hints * HINT_COST + bonus);
    return { stars: run.miss + run.hints <= 2 ? 3 : run.miss + run.hints <= 6 ? 2 : 1,
      sec, miss: run.miss, hints: run.hints, ko: run.koViews || 0, score, bonus, acc: Math.round(acc * 100), fast: run.fast || 0,
      at: new Date().toISOString() };
  }

  function liveScore(run) {
    return (run.pts || 0) - run.hints * HINT_COST;  // 진행 중에는 마이너스도 그대로 보여 줘요
  }

  function elapsed(run) {
    return run.result ? run.result.sec : Math.max(0, Math.floor((Date.now() - run.start) / 1000));
  }

  function timeLabel(sec) {
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  }

  function useHint(run, freeOnEasy = true) {
    if (freeOnEasy && run.d === 1 && run.freeHints < 3) run.freeHints++;
    else run.hints++;
    saveRun(run);
  }

  function seedFor(value) {
    let seed = 2166136261;
    for (const letter of String(value)) seed = Math.imul(seed ^ letter.codePointAt(0), 16777619);
    return seed >>> 0;
  }

  function shuffle(values, seed) {
    let state = seedFor(seed) || 1;
    const list = [...values];
    for (let i = list.length - 1; i > 0; i--) {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      const j = (state >>> 0) % (i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function vocabDeck(ll) {
    return [...new Map((ll?.sets || []).filter(set => set.cat === "vocab")
      .flatMap(set => (set.blocks || []).filter(block => block.type === "deck").flatMap(block => block.words || []))
      .filter(word => word.en && word.ko).map(word => [word.en, word])).values()];
  }

  function codeFor(data, g, n, d) {
    const bankCode = data.bank?.codes?.[d];
    if (bankCode?.w && /^[a-z]{5,7}$/i.test(bankCode.w.trim())) {
      return { w: bankCode.w.trim().toUpperCase(), ko: bankCode.ko || "" };
    }
    const length = d + 4;
    const deck = vocabDeck(data.ll).filter(word => /^[a-z]{5,7}$/i.test(word.en));
    const exact = deck.filter(word => word.en.length === length);
    const word = shuffle(exact.length ? exact : deck, [g, n, d])[0];
    if (word) return { w: word.en.toUpperCase(), ko: word.ko };
    return [null, { w: "QUEST", ko: "모험" }, { w: "UNLOCK", ko: "잠금을 열다" },
      { w: "EXPLORE", ko: "탐험하다" }][d];
  }

  function letterCards(code) {
    return [...code.w].map((letter, index) => ({ letter, index, room: ROOMS[Math.min(index, 5)].id }));
  }

  function createRun(g, n, d, pools) {
    const run = { g, n, d, seed: Date.now() + "-" + Math.random(), start: Date.now(), miss: 0, pts: 0, fast: 0,
      hints: 0, freeHints: 0, rooms: {}, final: { selected: [], hints: 0 }, result: null };
    for (const room of ROOMS) {
      const unavailable = !pools[room.id].some(tier => tier.length);
      run.rooms[room.id] = {
        ok: 0, tried: 0, used: [], open: unavailable, unavailable, translated: false, current: null
      };
    }
    saveRun(run);
    return run;
  }

  function reconcileRooms(run, pools) {
    let changed = false;
    for (const { id } of ROOMS) {
      const state = run.rooms[id];
      if (!state.open && !pools[id].some(tier => tier.length)) {
        state.unavailable = true;
        state.open = true;
        changed = true;
      }
    }
    if (changed) saveRun(run);
  }

  function gapsFrom(text, type, bank, deck, id) {
    const pattern = type === "choice" ? /\[\[([^\]]+)\]\]/g : /\{\{([^}]+)\}\}/g;
    return [...String(text || "").matchAll(pattern)].map((match, index) => {
      const entries = match[1].split("|").map(word => word.trim());
      const right = type === "choice"
        ? entries.filter(word => word.startsWith("*")).map(word => word.slice(1).trim())
        : entries.filter(Boolean);
      const candidates = type === "choice" ? entries.map(word => word.replace(/^\*/, "").trim()) : bank;
      const wrong = [...new Set(candidates)].filter(word => word && !right.includes(word));
      if (type === "blank" && !bank.length) {
        const distractors = [...new Set(deck.map(word => word.en))].filter(word => !right.includes(word));
        wrong.push(...shuffle(distractors, id + ":" + index).slice(0, 3));
      }
      return { at: match.index, end: match.index + match[0].length, right,
        options: [...new Set([...right, ...wrong])] };
    });
  }

  function fixChoices(text, wrong) {
    const tokens = [];
    const source = String(text || "");
    const target = String(wrong || "");
    const words = [...source.matchAll(/[\p{L}\p{N}]+(?:['’‑-][\p{L}\p{N}]+)*/gu)];
    const exact = words.find(match => match[0] === target);
    const at = exact?.index ?? (target ? source.indexOf(target) : -1);
    if (at < 0) return tokens;
    for (const match of words) {
      const end = match.index + match[0].length;
      if (match.index < at + target.length && end > at) continue;
      tokens.push({ text: match[0], at: match.index, end, right: match[0] === target });
    }
    tokens.push({ text: target, at, end: at + target.length, right: true });
    return tokens.sort((a, b) => a.at - b.at);
  }

  function sentence(value) {
    return String(value ?? "").trim().replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1");
  }

  function orderKey(value) {
    return sentence(value).replace(/[.!?]+$/, "").replace(/[’‘]/g, "'").toLowerCase();
  }

  function normalizeItem(item, context, deck) {
    const q = { ...context, item, type: item.t };
    switch (item.t) {
      case "mc":
        if (Array.isArray(item.opts) && item.opts.length >= 2 && Number.isInteger(item.a) &&
          item.a >= 0 && item.a < item.opts.length) return { ...q, options: item.opts, correct: item.a };
        break;
      case "ox":
        if (typeof item.a === "boolean") return { ...q, options: ["O · 맞아요", "X · 틀려요"], correct: item.a ? 0 : 1 };
        break;
      case "choice":
      case "blank": {
        const gaps = gapsFrom(item.text, item.t, context.bank, deck, context.id);
        if (gaps.length && gaps.every(gap => gap.right.length && gap.options.length >= 2)) return { ...q, gaps };
        break;
      }
      case "order": {
        if (!Array.isArray(item.tokens) || !item.tokens.length || !item.a) break;
        const letters = value => [...orderKey(value).replace(/[\s.!?]/g, "")].sort().join("");
        const accepted = [item.a, ...(Array.isArray(item.alts) ? item.alts : [])].map(orderKey);
        const attainable = [item.a, ...(Array.isArray(item.alts) ? item.alts : [])]
          .some(answer => letters(answer) === letters(item.tokens.join(" ")));
        if (attainable) return { ...q, accepted };
        break;
      }
      case "fix": {
        const tokens = fixChoices(item.text, item.wrong);
        if (tokens.length >= 2) return { ...q, tokens };
        break;
      }
      case "match":
        if (Array.isArray(item.left) && item.left.length && Array.isArray(item.right) &&
            Array.isArray(item.a) && item.left.length === item.a.length &&
            item.a.every(index => Number.isInteger(index) && index >= 0 && index < item.right.length)) return q;
        break;
    }
    return null;
  }

  function makePools(data, d) {
    let cached = poolsCache.get(data);
    if (!cached) {
      cached = {};
      poolsCache.set(data, cached);
    }
    if (cached[d]) return cached[d];
    const deck = vocabDeck(data.ll);
    const pools = Object.fromEntries(ROOMS.map(room => [room.id, [[], [], []]]));
    for (const room of ROOMS) {
      if (!room.cats) {
        (data.bank?.[room.id] || []).forEach((item, i) => {
          const level = Number(item.level);
          if (level < 1 || level > 3 || !Number.isInteger(level)) return;
          const q = normalizeItem({ ...item, t: "mc" }, { id: room.id + ":" + (item.id ?? i), isBank: true }, deck);
          if (q) pools[room.id][Math.abs(level - d)].push(q);
        });
        continue;
      }
      for (const [setIndex, set] of (data.ll?.sets || []).entries()) {
        if (!room.cats.includes(set.cat)) continue;
        const level = DIFFICULTIES.findIndex(definition => definition?.level === set.level);
        const distance = level < 1 ? 0 : Math.abs(level - d);
        const blocks = set.blocks || [];
        const notes = blocks.filter(block => block.type === "note");
        blocks.forEach((block, blockIndex) => {
          const prefix = room.id + ":" + setIndex + ":" + blockIndex + ":";
          if (block.type === "deck" && set.cat === "vocab") {
            const side = d === 3 ? "ko" : "en";
            const back = d === 3 ? "en" : "ko";
            (block.words || []).filter(word => word.en && word.ko).forEach((word, i) => {
              const id = prefix + i;
              const wrong = [...new Set((block.words || []).map(entry => entry[back]))].filter(value => value && value !== word[back]);
              if (wrong.length < 3) return;
              pools[room.id][distance].push({ id, type: "mc", options: [word[back], ...shuffle(wrong, id).slice(0, 3)],
                correct: 0, instr: d === 3 ? "다음 뜻에 알맞은 영어 단어는?" : "다음 영어 단어의 뜻은?",
                item: { q: word[side] } });
            });
          } else if (block.type === "group") {
            const ref = blocks.find(candidate => block.ref && candidate.id === block.ref);
            (block.items || []).forEach((item, i) => {
              const q = normalizeItem(item, { id: prefix + i, cat: set.cat, instr: block.instr,
                bank: Array.isArray(block.bank) ? block.bank : [], ref, notes }, deck);
              if (q) pools[room.id][distance].push(q);
            });
          }
        });
      }
    }
    cached[d] = pools;
    return pools;
  }

  function questionFor(run, room, pools) {
    const state = run.rooms[room.id];
    const tiers = pools[room.id];
    const all = tiers.flat();
    if (state.current) {
      const existing = all.find(q => q.id === state.current.id);
      if (existing) return existing;
    }
    const used = new Set(state.used);
    let candidates = tiers.map(tier => tier.filter(q => !used.has(q.id))).find(tier => tier.length);
    if (!candidates) {
      const recent = state.used.at(-1);
      const alternatives = all.filter(q => q.id !== recent);
      candidates = alternatives.length ? alternatives : all;
    }
    const choice = shuffle(candidates, run.seed + ":" + room.id + ":" + state.used.length)[0];
    if (!choice) return null;
    state.used.push(choice.id);
    state.current = { id: choice.id, draft: [], active: 0, hidden: null, hinted: false, heard: false, answer: null, shown: Date.now() };
    saveRun(run);
    return choice;
  }

  function lessonLabel(lesson) {
    return "Lesson " + lesson.n + " · " + lesson.unit;
  }

  function starsView(count, best = false) {
    const label = count ? "별 " + count + "개" : "기록 없음";
    const stars = element("span", "stars" + (best ? " stars-small" : ""));
    stars.setAttribute("aria-label", label);
    stars.setAttribute("role", "img");
    stars.append(symbol("★".repeat(count)), element("span", "empty-stars", symbol("☆".repeat(3 - count))));
    return stars;
  }

  function home() {
    const hero = element("section", "hero",
      element("div", "hero-copy",
        element("span", "hero-label", "MY Lesson Escape"),
        element("h1", "", "교과서 방탈출"),
        element("p", "", "영어 문제를 풀고 글자 카드를 모아 마지막 문을 열어요.")),
      element("div", "hero-art", element("div", "hero-ring"), element("div", "hero-spark spark-one", "✦"),
        element("div", "hero-spark spark-two", "✧"), element("div", "hero-spark spark-three", "✦"),
        element("div", "hero-door", element("div", "hero-door-inner", symbol("✦")), element("i", "hero-knob")),
        element("div", "hero-key", element("i", ""), element("b", ""))));
    hero.querySelector(".hero-art").setAttribute("aria-hidden", "true");
    const heading = element("div", "section-heading",
      element("div", "", element("h2", "", "단원 선택")), element("div", "grade-tabs",
        [1, 2].map(g => button(g + "학년", "grade-tab", () => {
          ui.grade = g;
          home();
          app.querySelector('[aria-pressed="true"].grade-tab')?.focus();
        }, { pressed: ui.grade === g }))));
    const lessons = window.ESC_CATALOG[ui.grade].map(lesson => {
      const card = link("", hash(ui.grade, lesson.n), "lesson-card");
      card.append(element("div", "lesson-top", element("span", "lesson-number", "Lesson " + lesson.n),
        element("span", "lesson-icon", symbol("✦"))),
        element("h3", "", lesson.unit), element("p", "lesson-title", lesson.title),
        element("div", "lesson-stars", [1, 2, 3].map(d => {
          const best = window.ESC_STORE.get("best." + ui.grade + "-" + lesson.n + "-" + d, null);
          return element("div", "", element("span", "small-label", DIFFICULTIES[d].ko), starsView(best?.stars || 0, true));
        })));
      return card;
    });
    show(element("div", "layout home", hero, heading, element("div", "lesson-grid", lessons)));
  }

  function pageHeading(kicker, title, detail) {
    return element("header", "page-heading",
      kicker && element("p", "kicker", kicker),
      element("h1", "", title), detail && element("p", "page-detail", detail));
  }

  function topLink(label, href) {
    return link(element("span", "", symbol("‹"), " " + label), href, "back-link");
  }

  function lobby(g, lesson, data, focus) {
    const n = lesson.n;
    let d = [1, 2, 3].find(level => {
      const run = getRun(g, n, level);
      return run && !run.result;
    }) || 1;
    const story = data.bank?.story || {};
    const title = data.src?.readingTitle || lesson.title;
    const storyCard = element("section", "surface story",
      element("div", "story-icon", symbol("🗝️")),
      element("div", "", element("h2", "", "탈출 이야기"),
        element("p", "", story.ko || "「" + title + "」의 이야기를 읽다가 그 속에 갇혔어요. 여섯 방의 단서를 모아 마지막 문을 열어 봐요."),
        element("p", "story-en", story.en || "You’re trapped inside the story of “" + title + ".” Collect clues from six rooms to escape.")));
    const controls = element("div", "lobby-actions");
    const difficulty = element("div", "difficulty-grid");
    function updateDifficulty() {
      difficulty.replaceChildren(...DIFFICULTIES.slice(1).map((level, i) =>
        button(element("span", "difficulty-copy", element("strong", "", level.ko),
          element("span", "difficulty-en", level.en),
          element("span", "", "방마다 " + level.goal + "문제 · 정답 " + SCORE[i + 1].ok + "점"),
          element("span", "", level.hint)), "difficulty", () => {
          d = i + 1;
          updateDifficulty();
          difficulty.children[i].focus();
        }, { pressed: d === i + 1 })));
      const current = getRun(g, n, d);
      const start = () => {
        createRun(g, n, d, makePools(data, d));
        go(hash(g, n, d));
      };
      controls.replaceChildren(...(current && !current.result ? [
        button("이어 하기", "btn primary", () => go(hash(g, n, d))),
        button("처음부터", "btn secondary", start)
      ] : [button("탈출 시작", "btn primary", start)]));
    }
    updateDifficulty();
    const preview = element("div", "preview-grid", ROOMS.map(room =>
      element("div", "preview-room " + room.color,
        element("span", "preview-icon", symbol(room.icon)),
        element("strong", "", room.ko), element("span", "", room.en))));
    show(element("div", "layout", topLink("단원 목록", "#/"), pageHeading(lessonLabel(lesson), title),
      storyCard, element("section", "lobby-section", element("h2", "", "여섯 개의 방"), preview),
      element("section", "lobby-section", element("h2", "", "난이도 선택"), difficulty, rulesNote(), controls)), focus);
  }

  function rulesNote() {
    return element("aside", "rules-note", element("h3", "", symbol("⚠️"), " 시작 전에 꼭 읽어요"),
      element("ul", "",
        element("li", "", "문제를 읽지 않고 ", element("strong", "", "너무 빨리 고르면"), " 맞아도 점수를 받지 못해요. 찍은 횟수는 선생님께 보여요."),
        element("li", "", "틀리면 점수가 깎여요 (정답 점수의 절반). 찍을수록 점수가 내려가요."),
        element("li", "", "한 방에서 ", element("strong", "", "3번 연속 틀리면 20초"), " 동안 쉬어요."),
        element("li", "", "영어 질문이 어려우면 ‘🌐 우리말로 보기’를 눌러요. 힌트처럼 1번에 3점이 깎여요 (쉬움은 처음 3번 무료)."),
        element("li", "", "힌트는 1번에 3점이 깎여요. 시간 보너스는 정답률 80% 이상일 때만 받아요.")));
  }

  function statsBar(run) {
    const clock = element("strong", "", timeLabel(elapsed(run)));
    clock.dataset.clock = "";
    return element("div", "stats-bar",
      element("div", "", element("span", "", symbol("◷"), " 기록 시간"), clock),
      element("div", "", element("span", "", "실수"), element("strong", "", String(run.miss))),
      element("div", "", element("span", "", "힌트"), element("strong", "", String(run.hints))),
      element("div", "", element("span", "", "점수"), element("strong", "", String(run.result ? run.result.score ?? liveScore(run) : liveScore(run)))));
  }

  function startClock(run) {
    timer = window.setInterval(() => {
      const clock = app.querySelector("[data-clock]");
      if (clock) clock.textContent = timeLabel(elapsed(run));
    }, 250);
  }

  function letterTile(card, numbered) {
    return element("span", "letter-tile",
      numbered && element("small", "", String(card.index + 1)), element("strong", "", card.letter));
  }

  function inventory(run, code) {
    const cards = letterCards(code);
    const shown = run.d === 1 ? cards : shuffle(cards, run.seed + ":inventory");
    const arrival = ui.arrival?.run === run ? ui.arrival.room : null;
    ui.arrival = null;
    const tiles = shown.map(card => {
      if (!run.rooms[card.room].open) return element("span", "letter-tile empty", symbol("·"));
      const tile = letterTile(card, run.d === 1);
      if (arrival === card.room) tile.classList.add("arriving");
      return tile;
    });
    if (cards.length === 5 && run.rooms.lab.open) {
      const clue = element("span", "letter-tile clue", symbol("💡"));
      clue.title = run.final.hints ? "암호의 뜻 · " + code.ko : "마지막 문의 단서 카드";
      clue.setAttribute("aria-label", clue.title);
      tiles.push(clue);
    }
    const meaning = run.final.hints > 0;
    return element("section", "surface inventory",
      element("div", "", element("h2", "", "모은 글자"),
        element("p", "", meaning ? "💡 암호의 뜻 · " + code.ko : "마지막 문에 사용할 글자 카드예요.")),
      element("div", "inventory-letters", tiles));
  }

  function roomDoor(room, state, run, cards) {
    const label = state.unavailable ? "준비 중" : state.open ? "열림" : "잠김";
    const inside = [
      element("div", "door-top", element("span", "door-symbol", symbol(room.icon)), element("span", "door-status" + (state.open ? " is-open" : ""), state.unavailable ? null : lockIcon(state.open), label)),
      element("div", "mini-door", element("span", "", symbol(state.open ? "◆" : "✦")), element("i", "")),
      element("div", "door-copy", element("strong", "", room.ko), element("span", "", room.en))
    ];
    const earned = cards.filter(card => card.room === room.id);
    if (state.open) {
      inside.push(element("div", "door-letters", earned.length ? earned.map(card => letterTile(card, run.d === 1)) :
        cards.length === 5 && room.id === "lab" ? element("span", "letter-tile clue", symbol("💡")) : null));
    } else if (state.ok) {
      inside.push(element("small", "door-progress", state.ok + " / " + DIFFICULTIES[run.d].goal + "문제"));
    }
    const card = state.open ? element("div", "room-card " + room.color + " is-open", inside)
      : link(element("div", "room-card-inside", inside), hash(run.g, run.n, run.d, room.id), "room-card " + room.color);
    return card;
  }

  function mapPage(run, lesson, code, focus) {
    const open = ROOMS.filter(room => run.rooms[room.id].open).length;
    const ready = open === ROOMS.length;
    const doors = ROOMS.map(room => roomDoor(room, run.rooms[room.id], run, letterCards(code)));
    const final = ready
      ? link("마지막 문으로", hash(run.g, run.n, run.d, "final"), "btn gold")
      : button("마지막 문으로", "btn gold", () => {}, { disabled: true });
    show(element("div", "layout", topLink("난이도 선택", hash(run.g, run.n)),
      pageHeading(lessonLabel(lesson) + " · " + DIFFICULTIES[run.d].ko, "탈출 지도", "원하는 방부터 열어요."),
      statsBar(run), inventory(run, code),
      element("div", "section-heading", element("h2", "", "방 열기"), element("span", "count-pill", open + " / 6 열림")),
      element("div", "map-grid", doors),
      element("section", "final-banner", element("span", "final-banner-icon", symbol("🗝️")),
        element("div", "", element("h2", "", "마지막 문"),
          element("p", "", ready ? "모은 글자로 암호를 완성해요." : "여섯 방이 열리면 마지막 문에 도전할 수 있어요.")), final)), focus);
    startClock(run);
  }

  async function renderRoute(focus = true) {
    clearInterval(timer);
    keys = {};
    const version = ++renderVersion;
    const route = location.hash || "#/";
    if (ui.route !== route) {
      stopSpeech();
      ui.panel = null;
      ui.opener = null;
      ui.shake = false;
      ui.finalWrong = false;
      ui.roomExitFocus = false;
      ui.route = route;
    }
    if (route === "#/") {
      home();
      if (focus) {
        app.querySelector("h1")?.setAttribute("tabindex", "-1");
        app.querySelector("h1")?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
      return;
    }
    if (route === "#/teacher") {
      if (typeof window.ESC_TEACHER !== "function") {
        show(message("교사만 볼 수 있어요", "학생 화면에서 방탈출을 시작할 수 있어요.", "단원 목록", () => go("#/")), focus);
        return;
      }
      const host = element("div", "teacher-host");
      show(host);
      try {
        await window.ESC_TEACHER(host);
      } catch {
        if (version === renderVersion) show(message("교사 화면을 불러오지 못했어요", "잠시 후 다시 시도해 주세요.", "다시 시도", () => void renderRoute()), focus);
      }
      return;
    }
    const match = route.match(/^#\/([12])\/([1-8])(?:\/([123])(?:\/([a-z]+))?)?$/);
    if (!match) {
      show(message("이 화면을 찾을 수 없어요", "단원 목록에서 다시 골라 주세요.", "단원 목록", () => go("#/")), focus);
      return;
    }
    const g = Number(match[1]);
    const n = Number(match[2]);
    const d = Number(match[3]);
    const page = match[4];
    const lesson = window.ESC_CATALOG[g].find(entry => entry.n === n);
    ui.grade = g;
    const cacheKey = g + "-" + n;
    let data = lessonCache.get(cacheKey);
    if (!data) {
      const loading = element("p", "loading", "단원을 불러오고 있어요…");
      loading.setAttribute("role", "status");
      show(element("div", "layout narrow", loading));
      try {
        data = await window.ESC_LOAD(g, n);
        lessonCache.set(cacheKey, data);
      } catch {
        if (version === renderVersion) show(message("단원을 불러오지 못했어요", "연결을 확인하고 다시 시도해 주세요.", "다시 시도", () => void renderRoute()), focus);
        return;
      }
    }
    if (version !== renderVersion) return;
    if (!d) {
      lobby(g, lesson, data, focus);
      return;
    }
    const pools = makePools(data, d);
    let run = getRun(g, n, d);
    if (!run) run = createRun(g, n, d, pools);
    reconcileRooms(run, pools);
    const code = codeFor(data, g, n, d);
    if (run.result) {
      if (page !== "result") go(hash(g, n, d, "result"));
      else resultPage(run, lesson, pools, focus, code);
    } else if (page === "final" && ROOMS.every(room => run.rooms[room.id].open)) {
      finalPage(run, lesson, code, focus);
    } else {
      const room = ROOMS.find(entry => entry.id === page);
      const state = room && run.rooms[room.id];
      if (room && !state.unavailable && (!state.open || state.current?.answer?.unlocked)) {
        roomPage(run, room, pools, data, code, focus);
      } else if (page) {
        go(hash(g, n, d));
      } else {
        mapPage(run, lesson, code, focus);
      }
    }
  }

  function fillGaps(q, selected) {
    let position = 0;
    const text = q.item.text || "";
    const parts = [];
    q.gaps.forEach((gap, index) => {
      parts.push(text.slice(position, gap.at), selected(index, gap));
      position = gap.end;
    });
    parts.push(text.slice(position));
    return parts;
  }

  function optionOrder(q, run, length, slot = 0) {
    return shuffle(Array.from({ length }, (_, i) => i), run.seed + ":" + q.id + ":opts:" + slot);
  }

  function judge(q, draft) {
    const item = q.item;
    switch (q.type) {
      case "mc":
      case "ox":
        return draft[0] === q.correct;
      case "choice":
      case "blank":
        return q.gaps.every((gap, i) => gap.right.includes(draft[i]));
      case "order":
        return q.accepted.includes(orderKey(draft.map(i => item.tokens[i]).join(" ")));
      case "fix":
        return q.tokens[draft[0]]?.right === true;
      case "match":
        return item.a.every((value, i) => draft[i] === value);
      default:
        return false;
    }
  }

  function correctAnswer(q) {
    const item = q.item;
    switch (q.type) {
      case "mc":
      case "ox":
        return String(q.options[q.correct]);
      case "choice":
      case "blank":
        return fillGaps(q, (_, gap) => gap.right[0]).join("");
      case "order":
        return item.a;
      case "fix":
        return item.wrong + (item.a?.length ? " → " + item.a.map(value => value || "삭제").join(" / ") : "");
      case "match":
        return item.left.map((value, i) => value + " → " + item.right[item.a[i]]).join("\n");
      default:
        return "";
    }
  }

  function logEntry(entry) {
    return Promise.resolve().then(() => window.ESC_STORE.log(entry)).catch(() => {});
  }

  function submitAnswer(run, room, state, q) {
    const current = state.current;
    if (current.answer) return;
    const correct = judge(q, current.draft);
    // 듣기 문제는 듣기를 누른 뒤부터 시간을 재요
    const since = Date.now() - (current.heardAt || current.shown || 0);
    const quick = since < (FAST_SEC[room.id] || 2) * 1000;
    if (quick) run.fast = (run.fast || 0) + 1;
    state.tried++;
    if (correct) {
      state.ok++;
      state.streak = 0;
      if (!quick) run.pts = (run.pts || 0) + SCORE[run.d].ok;
    } else {
      run.miss++;
      run.pts = (run.pts || 0) - SCORE[run.d].miss;
      state.streak = (state.streak || 0) + 1;
      if (state.streak >= COOL_STREAK) {
        state.streak = 0;
        state.coolUntil = Date.now() + COOL_SEC * 1000;
      }
      ui.shake = true;
    }
    const unlocked = state.ok >= DIFFICULTIES[run.d].goal;
    if (unlocked) state.open = true;
    current.answer = { correct, unlocked, quick: quick && correct };
    saveRun(run);
    if (unlocked) {
      void logEntry({ kind: "room", g: run.g, lesson: run.n, d: run.d, room: room.id, ok: state.ok,
        n: state.tried, sec: elapsed(run) });
    }
    announcement.textContent = unlocked ? "방이 열렸어요!" : correct ? "정답이에요!" : "아쉬워요. 정답은 " + correctAnswer(q);
    playSound(unlocked ? "unlock" : correct ? "correct" : "wrong");
    ui.roomExitFocus = true;
    void renderRoute(false);
  }

  function questionHint(q, current, run) {
    if (current.hinted || current.answer) return;
    current.hinted = true;
    if (q.type === "mc" && q.options.length === 4) {
      current.hidden = optionOrder(q, run, q.options.length).find(index => index !== q.correct);
    }
    useHint(run);
    void renderRoute(false);
  }

  function hintText(q) {
    const item = q.item;
    switch (q.type) {
      case "mc":
      case "ox":
        if (q.type === "mc" && q.options.length === 4) return "틀린 보기 하나를 지웠어요.";
        return "첫 단서 · " + String(q.options[q.correct]).split(/\s+/)[0];
      case "choice":
      case "blank":
        return "첫 빈칸에 들어갈 말 · " + q.gaps[0].right[0];
      case "order": {
        const answer = orderKey(item.a);
        const first = item.tokens.filter(token => answer === orderKey(token) || answer.startsWith(orderKey(token) + " "))
          .sort((a, b) => b.length - a.length)[0];
        return "첫 카드 · " + (first || String(item.a).split(/\s+/)[0]);
      }
      case "fix":
        return "다시 볼 낱말 · " + item.wrong;
      case "match":
        return "첫 연결 · " + item.left[0] + " → " + item.right[item.a[0]];
      default:
        return "";
    }
  }

  function questionControls(run, room, state, q) {
    const current = state.current;
    const item = q.item;
    const done = Boolean(current.answer);
    const body = element("div", "question-body");
    const act = (change, selector) => {
      change();
      saveRun(run);
      playSound("click");
      void renderRoute(false).then(() => {
        if (selector) app.querySelector(selector)?.focus({ preventScroll: true });
      });
    };
    const check = (ready, label = "정답 확인") => button(label, "btn primary check-answer",
      () => submitAnswer(run, room, state, q), { disabled: !ready });
    const markActive = (node, slot) => {
      node.dataset.slot = slot;
      return node;
    };
    // Lesson Lab의 제시어(괄호 속 단어, 밑줄 친 말, 표·그림 내용)는 문제를 푸는 데 꼭 필요하니 늘 보여 줘요.
    if (item.hint && !q.isBank) body.append(element("p", "prompt-note given-note", "제시어 · " + item.hint));

    if (q.type === "mc" || q.type === "ox") {
      body.append(element("div", "question-stem", richText(item.q)));
      if (item.qko && current.ko) body.append(element("p", "ko-note", element("span", "ko-tag", "우리말"), item.qko));
      if (item.quote) body.append(element("blockquote", "quote", richText(item.quote, true)));
      const options = optionOrder(q, run, q.options.length).flatMap((index, display) => {
          if (index === current.hidden) return [];
          const selected = current.draft[0] === index;
          const className = "answer-option" + (done && index === q.correct ? " option-correct" :
            done && selected ? " option-wrong" : "");
          const option = button([element("span", "option-num", NUMBERS[display] || String(display + 1)),
            element("span", "", richText(q.options[index]))], className, () => {
            current.draft = [index];
            submitAnswer(run, room, state, q);
          }, { disabled: done, pressed: done ? selected : undefined });
          option.dataset.option = String(display + 1);
          if (!done) keys[display + 1] = option;
          return [option];
      });
      body.append(element("div", "answer-options", options));
    }

    if (q.type === "choice" || q.type === "blank") {
      // 보기만 있고 문장이 없는 고르기 문제(예: 우리말 뜻 → 영어 단어)는 우리말 뜻을 문제로 보여 줘요.
      const bareChoice = q.type === "choice" && !/[A-Za-z가-힣]/.test(String(item.text || "").replace(/\[\[[^\]]*\]\]/g, ""));
      // 지시문이 우리말·표·그림을 보라고 하면 우리말이 문제의 일부라서 먼저 보여 줘요.
      const koPrompt = /우리말|표를 보고|표의 |표에 |표를 참고|주어진 표|그림|사진/.test(q.instr || "") || /^표 ·|[○✕]/.test(item.ko || "");
      if (item.ko && ((q.type === "blank" && q.cat !== "dict") || bareChoice || koPrompt)) body.append(element("p", "prompt-note", item.ko));
      // 뜻도 문장도 없이 철자만 다른 보기(예: message / messege …)는 무엇을 고르는지 알려 줘요.
      else if (bareChoice && !["dict", "listen", "more", "read"].includes(q.cat)) body.append(element("p", "prompt-note", "철자가 바른 단어를 골라 봅시다."));
      body.append(element("div", "question-stem gap-stem", fillGaps(q, (i, gap) => {
        if (done && current.answer.correct) return element("strong", "gap-correct", current.draft[i]);
        const value = current.draft[i] || "빈칸 " + (i + 1);
        return markActive(button(value, "gap-slot", () => act(() => { current.active = i; }, '[data-gap-option="1"]'),
          { pressed: current.active === i, disabled: done, aria: "빈칸 " + (i + 1) + (current.draft[i] ? " " + value : "") }), i);
      })));
      if (!done) {
        const active = current.active;
        const gap = q.gaps[active];
        const options = optionOrder(q, run, gap.options.length, active).map((index, i) => {
          const value = gap.options[index];
          const option = button(value, "tile", () => act(() => {
            current.draft[active] = value;
            const next = q.gaps.findIndex((_, slot) => !current.draft[slot]);
            if (next !== -1) current.active = next;
          }, q.gaps.every((_, slot) => slot === active || current.draft[slot]) ? ".check-answer" : '[data-gap-option="1"]'),
          { pressed: current.draft[active] === value });
          option.dataset.gapOption = String(i + 1);
          keys[i + 1] = option;
          return option;
        });
        body.append(element("p", "pool-label", "빈칸 " + (active + 1) + " 보기"),
          element("div", "tile-row", options), check(q.gaps.every((_, i) => Boolean(current.draft[i]))));
      }
    }

    if (q.type === "order") {
      body.append(element("div", "question-stem", item.ko || "낱말 카드를 눌러 문장을 완성해 보세요."));
      const selected = current.draft.map(i => {
        const tile = button(item.tokens[i], "tile", () => act(() => {
          current.draft = current.draft.filter(index => index !== i);
        }, '[data-token="' + i + '"]'), { disabled: done });
        tile.dataset.selectedToken = i;
        return tile;
      });
      body.append(element("div", "tile-tray", selected.length ? selected : element("span", "muted", "고른 카드가 여기에 놓여요.")));
      if (!done) {
        body.append(element("div", "tile-row", optionOrder(q, run, item.tokens.length).map(i => {
          const tile = button(item.tokens[i], "tile", () => act(() => current.draft.push(i),
            current.draft.length + 1 === item.tokens.length ? ".check-answer" : '[data-selected-token="' + i + '"]'),
          { disabled: current.draft.includes(i) });
          tile.dataset.token = i;
          return tile;
        })), check(current.draft.length === item.tokens.length));
      }
    }

    if (q.type === "fix") {
      let end = 0;
      const parts = [];
      q.tokens.forEach((token, i) => {
        parts.push(item.text.slice(end, token.at));
        const word = button(token.text, "word-button" + (done && token.right ? " option-correct" :
          done && current.draft[0] === i ? " option-wrong" : ""), () => {
          current.draft = [i];
          submitAnswer(run, room, state, q);
        }, { disabled: done });
        word.dataset.word = i;
        parts.push(word);
        end = token.end;
      });
      parts.push(item.text.slice(end));
      body.append(element("div", "question-stem fix-stem", parts));
    }

    if (q.type === "match") {
      body.append(element("div", "question-stem", "왼쪽과 오른쪽의 카드를 연결해 보세요."));
      const left = item.left.map((text, i) => {
        const paired = Number.isInteger(current.draft[i]);
        const label = paired ? [text, element("small", "", "연결 · " + item.right[current.draft[i]])] : text;
        const node = button(label, "match-card", () => act(() => { current.active = i; }, '[data-match-right]'),
          { disabled: done, pressed: !done && i === current.active });
        node.dataset.matchLeft = i;
        return node;
      });
      const right = optionOrder(q, run, item.right.length).map(i => {
        const node = button(item.right[i], "match-card", () => act(() => {
          current.draft[current.active] = i;
          const next = item.left.findIndex((_, index) => !Number.isInteger(current.draft[index]));
          if (next !== -1) current.active = next;
        }, item.left.every((_, index) => current.active === index || Number.isInteger(current.draft[index])) ?
          ".check-answer" : '[data-match-left="' + item.left.findIndex((_, index) =>
            current.active !== index && !Number.isInteger(current.draft[index])) + '"]'),
        { disabled: done, pressed: current.draft[current.active] === i });
        node.dataset.matchRight = i;
        return node;
      });
      body.append(element("div", "match-grid",
        element("div", "", element("p", "pool-label", "왼쪽 카드"), left),
        element("div", "", element("p", "pool-label", "오른쪽 카드"), right)));
      if (!done) body.append(check(item.left.every((_, i) => Number.isInteger(current.draft[i]))));
    }
    return body;
  }

  function scriptLines(q) {
    const item = q.item;
    const listening = q.cat === "dict" || q.cat === "listen";
    if (q.gaps && item.sp && listening) {
      return [{ sp: item.sp, text: correctAnswer(q) }];
    }
    if (q.ref?.type === "script") return q.ref.lines || [];
    if (item.sp && listening && (item.text || item.q)) {
      return [{ sp: item.sp, text: item.text || item.q }];
    }
    return [];
  }

  // 읽어 주기용 대본 (2026-12-10): "(2) …" 문제는 (2) 문장만 읽고, 줄 앞의 (1)·1.·①·(a) 같은 번호는 소리 내지 않아요. 대본 보기는 그대로예요.
  const LINE_MARK = /^\s*(?:\(\s*\d+\s*\)|\d+[.)]|[①-⑳]|\([a-eA-E]\)|[a-eA-E][.)](?=\s))\s*/;
  function spokenLines(q, lines) {
    const num = /^\s*\(\s*(\d+)\s*\)/.exec(String(q.item.q || ""));
    let pick = lines;
    if (num) {
      const own = lines.filter(line => new RegExp("^\\s*\\(\\s*" + num[1] + "\\s*\\)").test(String(line.text || "")));
      if (own.length) pick = own;
    }
    return pick.map(line => ({ ...line, text: String(line.text || "").replace(LINE_MARK, "") }));
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function speak(lines) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      const live = app.querySelector(".audio-status");
      if (live) live.textContent = "이 브라우저에서는 음성을 재생할 수 없어요.";
      return;
    }
    stopSpeech();
    const synth = window.speechSynthesis;
    const american = synth.getVoices().filter(voice => voice.lang.replace("_", "-").toLowerCase() === "en-us");
    const speakers = new Map();
    lines.forEach(line => {
      if (!speakers.has(line.sp)) speakers.set(line.sp, speakers.size);
      const index = speakers.get(line.sp);
      const speech = new SpeechSynthesisUtterance(String(line.text || ""));
      speech.lang = "en-US";
      speech.rate = 0.9;
      speech.pitch = index % 2 ? 1.14 : 0.93;
      if (american.length > 1) speech.voice = american[index % american.length];
      speech.onerror = event => {
        if (event.error === "interrupted" || event.error === "canceled") return;
        const live = app.querySelector(".audio-status");
        if (live) live.textContent = "음성을 재생하지 못했어요. 기기의 영어 음성 설정을 확인해 주세요.";
      };
      synth.speak(speech);
    });
  }

  function sourceLines(data, room) {
    return room.id === "context" ? data.src?.context || [] : data.src?.reading || [];
  }

  function evidenceIds(q) {
    return new Set(q.isBank && Array.isArray(q.item.ev) ? q.item.ev.map(String) : []);
  }

  function questionFeedback(run, room, state, q, data, code) {
    const { correct, unlocked } = state.current.answer;
    const feedback = element("section", "feedback " + (correct ? "correct" : "wrong"));
    feedback.setAttribute("aria-live", "polite");
    const summary = unlocked ? "방이 열렸어요!" : correct ? "정답이에요!" : "아쉬워요. 정답을 확인해 봐요.";
    feedback.append(element("h2", "", symbol(unlocked ? "🔓" : correct ? "✓" : "✦"), " " + summary));
    if (state.current.answer.quick) feedback.append(element("p", "fast-note", symbol("⚡"), " 너무 빨리 골라서 이번 정답은 점수에 들어가지 않아요. 문제를 읽고 골라 주세요."));
    if (!correct) feedback.append(element("p", "correct-answer", correctAnswer(q)));
    if (q.item.ex) feedback.append(element("p", "", richText(q.item.ex)));
    if (q.item.ko) feedback.append(element("p", "translation", q.item.ko));
    const evidence = evidenceIds(q);
    const lines = evidence.size ? sourceLines(data, room).filter(line => evidence.has(String(line.id))) : [];
    if (lines.length) feedback.append(element("blockquote", "evidence-quote", element("strong", "", "정답의 근거"),
      lines.map(line => element("p", "", (line.sp ? line.sp + ": " : "") + line.en))));
    if (unlocked) {
      const earned = letterCards(code).filter(card => card.room === room.id);
      const reward = earned.length ? earned.map(card => letterTile(card, run.d === 1))
        : code.w.length === 5 && room.id === "lab" ? element("span", "letter-tile clue", symbol("💡")) : null;
      if (reward) feedback.append(element("div", "reward", reward,
        element("span", "", earned.length ? "글자 카드를 얻었어요." : "마지막 문의 단서 카드를 얻었어요.")));
    }
    keys.next = button(unlocked ? "탈출 지도로" : "다음 문제", "btn primary feedback-next", () => {
      state.current = null;
      saveRun(run);
      stopSpeech();
      announcement.textContent = "";
      if (unlocked) {
        ui.arrival = { run, room: room.id };
        go(hash(run.g, run.n, run.d));
      } else {
        ui.panel = null;
        void renderRoute(true);
      }
    });
    feedback.append(keys.next);
    return feedback;
  }

  function passageParagraphs(text) {
    return String(text || "").split(/\n\s*\n/).filter(Boolean).map(part => element("p", "passage-paragraph", part));
  }

  function textbookPanel(data, room, q, state) {
    const evidence = state.current.answer ? evidenceIds(q) : new Set();
    const renderLine = line => {
      const isHeading = ["제목", "소제목", "부제", "날짜"].includes(line.tag);
      const className = "text-line" + (evidence.has(String(line.id)) ? " evidence-line" : "");
      const node = element("div", className, line.sp && element("strong", "speaker", line.sp + ": "),
        isHeading ? element("strong", "", line.en) : line.en);
      if (state.translated && line.ko) node.append(element("p", "translation", line.ko));
      return node;
    };
    const lines = sourceLines(data, room);
    if (room.id === "context") {
      const speakers = [...new Set(lines.map(line => line.sp))];
      return element("div", "dialogue-text", lines.map(line => {
        const node = renderLine(line);
        if (speakers.indexOf(line.sp) % 2) node.classList.add("reply");
        return node;
      }));
    }
    const chapters = new Map();
    for (const line of lines) {
      if (!chapters.has(line.ch)) chapters.set(line.ch, []);
      chapters.get(line.ch).push(line);
    }
    return element("div", "reading-text", [...chapters].map(([part, chapter]) => {
      const name = data.src?.chapters?.[part - 1];
      return element("section", "text-chapter",
        element("h3", "", (part ? "Part " + part : "본문") + (name ? " · " + name : "")),
        chapter.map(renderLine));
    }));
  }

  function renderMarkdown(markdown) {
    const content = element("div", "note-markdown");
    const lines = String(markdown || "").split(/\r?\n/);
    const isTable = line => /^\s*\|.*\|\s*$/.test(line);
    const isList = line => /^\s*[-*]\s+/.test(line);
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        i++;
      } else if (isTable(line)) {
        const table = element("table", "note-table");
        const cells = row => row.trim().slice(1, -1).split("|").map(cell => cell.trim());
        table.append(element("thead", "", element("tr", "", cells(line).map(cell => element("th", "", richText(cell))))));
        const body = element("tbody", "");
        i++;
        while (i < lines.length && isTable(lines[i])) {
          const row = cells(lines[i++]);
          if (row.every(cell => /^:?-+:?$/.test(cell))) continue;
          body.append(element("tr", "", row.map(cell => element("td", "", richText(cell)))));
        }
        table.append(body);
        content.append(element("div", "table-wrap", table));
      } else if (isList(line)) {
        const list = element("ul", "");
        while (i < lines.length && isList(lines[i])) {
          list.append(element("li", "", richText(lines[i++].replace(/^\s*[-*]\s+/, ""))));
        }
        content.append(list);
      } else {
        content.append(element("p", "", richText(line)));
        i++;
      }
    }
    return content;
  }

  const widePanel = window.matchMedia("(min-width: 1000px)");

  function textPanel(descriptor, run, room, data, q, state) {
    const dialog = !widePanel.matches;
    const panel = element(dialog ? "dialog" : "aside", "text-panel" + (dialog ? " sheet" : ""));
    panel.setAttribute("aria-labelledby", "text-title");
    const title = element("h2", "", descriptor.title);
    title.id = "text-title";
    const close = () => {
      ui.panel = null;
      const opener = ui.opener;
      ui.opener = null;
      void renderRoute(false).then(() => app.querySelector('[data-panel="' + opener + '"]')?.focus({ preventScroll: true }));
    };
    const closingButton = button("닫기", "btn secondary compact", close);
    panel.append(element("header", "panel-heading", title, closingButton));
    if (dialog) panel.addEventListener("cancel", event => {
      event.preventDefault();
      close();
    });
    const content = element("div", "panel-content");
    if (descriptor.type === "source" || (descriptor.type === "passage" && q.ref.ko)) {
      const toggle = button(state.translated ? "해석 숨기기" : "해석 보기", "btn secondary compact", () => {
        const first = !state.translationHint;
        state.translated = !state.translated;
        if (state.translated && first) {
          state.translationHint = true;
          if (run.d > 1) useHint(run, false);
        }
        saveRun(run);
        void renderRoute(false).then(() => app.querySelector(".translation-toggle")?.focus({ preventScroll: true }));
      }, { pressed: state.translated });
      toggle.classList.add("translation-toggle");
      content.append(element("div", "translation-tools", toggle,
        !state.translationHint && run.d > 1 && element("small", "", "처음 해석을 보면 힌트 1회를 기록해요.")));
    }
    if (descriptor.type === "source") content.append(textbookPanel(data, room, q, state));
    if (descriptor.type === "passage") {
      content.append(...passageParagraphs(q.ref.text));
      if (state.translated && q.ref.ko) content.append(element("div", "translation passage-translation", passageParagraphs(q.ref.ko)));
    }
    if (descriptor.type === "note") {
      content.append(...q.notes.map(note => element("section", "note",
        note.title && element("h3", "", note.title), renderMarkdown(note.md))));
    }
    if (descriptor.type === "script") {
      content.append(...descriptor.lines.map(line => element("p", "text-line",
        line.sp && element("strong", "speaker", line.sp + ": "), line.text)));
    }
    panel.append(content);
    return panel;
  }

  function roomPage(run, room, pools, data, code, focus) {
    const state = run.rooms[room.id];
    const q = questionFor(run, room, pools);
    if (!q) {
      go(hash(run.g, run.n, run.d));
      return;
    }
    const current = state.current;
    const goal = DIFFICULTIES[run.d].goal;
    const dots = element("div", "progress-dots", Array.from({ length: goal }, (_, i) =>
      element("span", i < state.ok ? "done" : i === state.ok ? "current" : "", symbol(i < state.ok ? "✓" : "·"))));
    dots.setAttribute("aria-hidden", "true");

    const tools = element("div", "question-tools");
    const descriptors = [];
    if (q.isBank) descriptors.push({ type: "source", label: room.id === "context" ? "대화 보기" : "본문 보기",
      title: room.id === "context" ? "교과서 대화" : data.src?.readingTitle || "교과서 본문", icon: "📄" });
    if (q.ref?.type === "passage") descriptors.push({ type: "passage", label: "지문 보기", title: q.ref.title || "지문", icon: "📄" });
    if (room.id === "grammar" && q.notes?.length) descriptors.push({ type: "note", label: "문법 노트", title: "문법 노트", icon: "📘" });
    const lines = scriptLines(q);
    if (lines.length) {
      const live = element("span", "audio-status");
      live.setAttribute("role", "status");
      const play = button([symbol("▶"), " ", current.heard ? "다시 듣기" : "듣기"], "btn secondary compact", () => {
        if (!current.heard) {
          current.heard = true;
          current.heardAt = Date.now();
          saveRun(run);
          void renderRoute(false).then(() => app.querySelector(".play-audio")?.focus({ preventScroll: true }));
        }
        speak(spokenLines(q, lines));
      });
      play.classList.add("play-audio");
      tools.append(play, live);
      if (current.answer) descriptors.push({ type: "script", label: "대본 보기", title: "듣기 대본", icon: "📄", lines });
    }
    for (const descriptor of descriptors) {
      const toggle = button([symbol(descriptor.icon), " ", descriptor.label], "btn secondary compact", () => {
        ui.panel = descriptor.type;
        ui.opener = descriptor.type;
        void renderRoute(false).then(() => {
          if (widePanel.matches) app.querySelector(".panel-heading button")?.focus({ preventScroll: true });
        });
      }, { pressed: ui.panel === descriptor.type });
      toggle.dataset.panel = descriptor.type;
      tools.append(toggle);
    }
    const gated = q.cat === "dict" && lines.length && !current.heard;
    const coolLeft = !current.answer && state.coolUntil ? Math.ceil((state.coolUntil - Date.now()) / 1000) : 0;
    // 우리말로 보기 (2026-12-10): 영어 질문의 우리말 번역(qko)을 보여 줘요. 힌트처럼 −3점 (쉬움은 무료 힌트 3번 안에서는 무료)
    if (q.item.qko && !current.answer && !current.ko) tools.append(button([symbol("🌐"), " 우리말로 보기 (−" + HINT_COST + "점)"],
      "btn secondary compact", () => {
        if (current.ko) return;
        current.ko = true;
        run.koViews = (run.koViews || 0) + 1;
        useHint(run);
        void renderRoute(false);
      }));
    const hint = button([symbol("💡"), " 힌트"], "btn hint-btn compact", () => {
      questionHint(q, current, run);
    }, { disabled: gated || current.hinted || Boolean(current.answer) });
    tools.append(hint);
    const question = element("section", "surface question-card" + (ui.shake ? " shake" : "") +
      (current.answer?.unlocked ? " unlocked-card" : ""),
      element("div", "question-top",
        element("div", "", element("span", "progress-label", "정답 " + state.ok + " / " + goal), dots),
        element("span", "question-count", "문제 " + (state.tried + (current.answer ? 0 : 1)))),
      q.instr && element("p", "instructions", q.instr), tools);
    ui.shake = false;
    if (q.bank?.length && q.type !== "blank" && !gated) {
      question.append(element("div", "word-bank", element("strong", "", "보기"), q.bank.map(word => element("span", "", word))));
    }
    if (current.hinted && !current.answer) {
      const tip = element("p", "hint-box", hintText(q));
      tip.setAttribute("role", "status");
      question.append(tip);
    }
    if (coolLeft > 0) {
      const left = element("strong", "", coolLeft + "초");
      question.append(element("div", "cool-box", element("p", "", symbol("⏸"), " 3번 연속 틀렸어요. ", left,
        " 동안 쉬어요."), element("p", "", room.id === "reading" || room.id === "context"
          ? "위의 ‘" + (room.id === "context" ? "대화" : "본문") + " 보기’를 눌러 다시 읽어 보세요." : "앞에서 본 문제와 정답을 떠올려 보세요.")));
      const tick = setInterval(() => {
        const rest = Math.ceil((state.coolUntil - Date.now()) / 1000);
        if (!left.isConnected) return clearInterval(tick);
        if (rest > 0) { left.textContent = rest + "초"; return; }
        clearInterval(tick);
        state.coolUntil = 0;
        current.shown = Date.now();
        saveRun(run);
        void renderRoute(false);
      }, 500);
    } else if (gated) question.append(element("p", "audio-intro", "듣기를 누르면 문장과 보기가 나와요."));
    else question.append(questionControls(run, room, state, q));
    if (current.answer) question.append(questionFeedback(run, room, state, q, data, code));

    const activePanel = descriptors.find(descriptor => descriptor.type === ui.panel);
    const panel = activePanel ? textPanel(activePanel, run, room, data, q, state) : null;
    show(element("div", "layout room-layout",
      topLink("탈출 지도", hash(run.g, run.n, run.d)),
      pageHeading(room.en + " · " + DIFFICULTIES[run.d].ko, room.ko),
      statsBar(run), element("div", "question-layout" + (panel && widePanel.matches ? " with-panel" : ""), question, panel)), focus);
    if (panel?.tagName === "DIALOG") panel.showModal();
    if (ui.roomExitFocus) {
      if (panel?.tagName !== "DIALOG") keys.next?.focus({ preventScroll: true });
      ui.roomExitFocus = false;
    }
    startClock(run);
  }

  function finalPage(run, lesson, code, focus) {
    const final = run.final;
    const cards = letterCards(code);
    const ordered = run.d === 1 ? cards : shuffle(cards, run.seed + ":door");
    const cardButton = (card, selected) => {
      const tile = button(letterTile(card, run.d === 1), "letter-button", () => {
        final.selected = selected ? final.selected.filter(index => index !== card.index) : [...final.selected, card.index];
        ui.finalWrong = false;
        saveRun(run);
        playSound("click");
        void renderRoute(false).then(() => {
          app.querySelector('[data-code-card="' + card.index + '"]:enabled')?.focus({ preventScroll: true });
        });
      }, { disabled: !selected && final.selected.includes(card.index),
        aria: (run.d === 1 ? (card.index + 1) + "번 " : "") + card.letter + (selected ? " 빼기" : " 넣기") });
      if (!tile.disabled) tile.dataset.codeCard = String(card.index);
      return tile;
    };
    const tray = element("div", "code-tray", cards.map((_, i) => {
      const selected = cards[final.selected[i]];
      return selected ? cardButton(selected, true) : element("span", "letter-tile empty", symbol("·"));
    }));
    tray.setAttribute("aria-label", "만든 암호");
    const open = button("열기", "btn primary", () => {
      if (run.result || final.selected.length !== cards.length) return;
      const guess = final.selected.map(index => cards[index].letter).join("");
      if (guess !== code.w) {
        run.miss++;
        run.pts = (run.pts || 0) - SCORE[run.d].miss;
        ui.shake = true;
        ui.finalWrong = true;
        saveRun(run);
        playSound("wrong");
        void renderRoute(false).then(() => app.querySelector(".code-actions .primary")?.focus({ preventScroll: true }));
      } else {
        finishEscape(run);
      }
    }, { disabled: final.selected.length !== cards.length });

    const details = element("div", "code-details");
    // 뜻·첫 글자는 처음부터 보여 주지 않고, 힌트 버튼을 눌러야 나와요(모든 난이도). 쉬움은 무료 힌트 3번 안에서 세지 않아요.
    if (final.hints >= 1) details.append(element("p", "hint-box", symbol("💡"), " 뜻 · ", code.ko || "등록된 뜻이 없어요."));
    if (final.hints >= 2) details.append(element("p", "hint-box", symbol("💡"), " 첫 글자 · ", code.w[0]));
    {
      details.setAttribute("aria-live", "polite");
      if (final.hints < 2) details.append(button([symbol("💡"), final.hints ? " 첫 글자 보기" : " 뜻 보기"],
        "btn hint-btn compact", () => {
          final.hints++;
          useHint(run);
          void renderRoute(false);
        }));
    }

    const card = element("section", "surface final-card" + (ui.shake ? " shake" : ""),
      element("div", "final-lock", symbol("🔐")),
      element("p", "final-instruction", run.d === 1 ? "번호 순서대로 글자 카드를 눌러요." : "글자 카드를 눌러 영어 단어를 완성해요."),
      details, tray, element("div", "code-pool", ordered.map(letter => cardButton(letter, false))),
      element("p", "code-instruction", "고른 글자를 다시 누르면 뺄 수 있어요."),
      element("div", "code-actions", open));
    if (ui.finalWrong) {
      const error = element("p", "code-error", "암호가 달라요. 글자 순서를 다시 확인해 봐요.");
      error.setAttribute("role", "alert");
      card.append(error);
    }
    ui.shake = false;
    show(element("div", "layout narrow", topLink("탈출 지도", hash(run.g, run.n, run.d)),
      pageHeading(lessonLabel(lesson) + " · " + DIFFICULTIES[run.d].ko, "마지막 문"), statsBar(run), card), focus);
    startClock(run);
  }

  function finishEscape(run) {
    if (run.result) return;
    run.pts = (run.pts || 0) + SCORE[run.d].ok * 2;
    run.result = stats(run);
    saveRun(run);
    const { stars, sec, miss, hints, score, acc, fast } = run.result;
    const id = "best." + run.g + "-" + run.n + "-" + run.d;
    const best = window.ESC_STORE.get(id, null);
    // 최고 기록은 점수로 골라요 (점수가 없던 예전 기록은 새 기록으로 바꿔요)
    if (!best || best.score == null || score > best.score || (score === best.score && sec < best.sec)) {
      void Promise.resolve().then(() => window.ESC_STORE.set(id, run.result)).catch(() => {});
    }
    const rooms = Object.fromEntries(ROOMS.map(room => {
      const { ok, tried } = run.rooms[room.id];
      return [room.id, { ok, n: tried }];
    }));
    void logEntry({ kind: "escape", g: run.g, n: run.n, d: run.d, stars, sec, miss, hints, score, acc, fast, rooms });
    playSound("unlock");
    ui.celebrate = true;
    go(hash(run.g, run.n, run.d, "result"));
  }

  function confetti() {
    const pieces = element("div", "confetti");
    pieces.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 24; i++) {
      const piece = element("i", "");
      piece.style.setProperty("--i", i);
      pieces.append(piece);
    }
    return pieces;
  }

  function scoreCard(run) {
    const r = run.result;
    if (r.score == null) return null;
    const rows = [["정답 점수와 오답 감점", (r.score - r.bonus + r.hints * HINT_COST) + "점"], ["힌트 " + r.hints + "번", "−" + r.hints * HINT_COST + "점"],
      ["시간 보너스" + (r.acc >= 80 ? "" : " (정답률 80% 미만)"), "+" + r.bonus + "점"], ["정답률", r.acc + "%"]];
    if (r.fast) rows.push(["너무 빠른 답", r.fast + "번"]);
    return element("section", "surface score-card", element("h2", "", "점수 ", element("strong", "", r.score + "점")),
      element("ul", "", rows.map(([k, v]) => element("li", "", element("span", "", k), element("strong", "", v)))));
  }

  function rankCard(run) {
    if (!window.ESC_RANK) return null;
    const box = element("section", "surface rank-card", element("h2", "", "이 단원 등수"), element("p", "note", "등수를 불러오는 중…"));
    window.ESC_RANK(run.g, run.n).then(data => {
      const top = data?.top || [];
      const me = data?.me;
      box.replaceChildren(element("h2", "", "이 단원 등수"),
        element("p", "", me ? "내 등수 · " + me.rank + "등 / " + data.n + "명 (" + me.score + "점, " + DIFFICULTIES[me.d].ko + ")" : "아직 기록이 없어요."),
        top.length ? element("ol", "rank-list", top.map(t => element("li", t.me ? "me" : "",
          element("span", "rank-no", t.rank + "등"), element("span", "", (t.class_no ? t.class_no + "반 " : "") + (t.name || "학생")),
          element("span", "rank-d", DIFFICULTIES[t.d]?.ko || ""), element("strong", "", t.score + "점")))) : null,
        element("p", "note", "학생마다 세 난이도 중 가장 높은 점수로 순위를 매겨요."));
    }).catch(() => box.replaceChildren(element("h2", "", "이 단원 등수"), element("p", "note", "등수를 불러오지 못했어요.")));
    return box;
  }

  // 암호 단어 카드 (2026-12-10): 탈출하면 완성한 단어의 뜻과 발음을 보여 줘요. 암호는 다음 단원 단어예요 (중2 8과만 7과 단어).
  function wordCard(run, code) {
    if (!code?.w) return null;
    const where = run.g === 2 && run.n === 8 ? "중2 7과에 나온 단어예요."
      : run.n === 8 ? "중" + (run.g + 1) + " 1과에서 다시 만나요!" : "다음 단원(" + (run.n + 1) + "과)에서 다시 만나요!";
    const say = button([symbol("🔊"), " 발음 듣기"], "btn secondary compact", () => speak([{ sp: "word", text: code.w.toLowerCase() }]));
    return element("section", "surface word-card",
      element("p", "kicker", "오늘 완성한 암호 단어"),
      element("div", "word-card-main", element("strong", "word-card-word", code.w), say),
      element("p", "word-card-ko", code.ko || ""),
      element("p", "word-card-next", where));
  }

  function resultPage(run, lesson, pools, focus, code) {
    const celebrate = ui.celebrate;
    ui.celebrate = false;
    const details = ROOMS.map(room => {
      const state = run.rooms[room.id];
      const accuracy = state.tried ? Math.round(state.ok / state.tried * 100) + "%" : "";
      return element("li", "", element("span", "", symbol(room.icon), " ", room.ko),
        element("strong", "", state.unavailable ? "준비 중" : state.ok + " / " + state.tried + " · " + accuracy));
    });
    const actions = element("div", "result-actions",
      button("다시 도전", "btn primary", () => {
        createRun(run.g, run.n, run.d, pools);
        go(hash(run.g, run.n, run.d));
      }),
      link("다른 난이도", hash(run.g, run.n), "btn secondary"),
      link("단원 목록", "#/", "btn secondary"));
    show(element("div", "layout narrow",
      element("section", "result-hero", celebrate && confetti(),
        element("span", "result-icon", symbol("🗝️")), element("p", "kicker", lessonLabel(lesson) + " · " + DIFFICULTIES[run.d].ko),
        element("h1", "", "탈출 성공!"), starsView(run.result.stars)),
      wordCard(run, code), statsBar(run), scoreCard(run), rankCard(run), element("section", "surface accuracy", element("h2", "", "방별 정답률"),
        element("ul", "", details)), actions), focus);
  }

  function playSound(kind) {
    if (!sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audioContext ||= new Audio();
      if (audioContext.state === "suspended") void audioContext.resume().catch(() => {});
      const notes = { click: [350], correct: [520, 660], wrong: [195, 155], unlock: [420, 560, 760] };
      notes[kind].forEach((frequency, i) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const now = audioContext.currentTime + i * 0.09;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + 0.14);
      });
    } catch {}
  }

  function setupSound() {
    const toggle = document.querySelector("#sound");
    if (!toggle) return;
    try {
      sound = localStorage.getItem("escape.sound") === "on";
    } catch {}
    const update = () => {
      toggle.textContent = sound ? "🔊" : "🔈";
      toggle.setAttribute("aria-pressed", sound);
      toggle.title = sound ? "효과음 끄기" : "효과음 켜기";
    };
    update();
    toggle.addEventListener("click", () => {
      sound = !sound;
      try {
        localStorage.setItem("escape.sound", sound ? "on" : "off");
      } catch {}
      update();
      playSound("click");
    });
  }

  async function start() {
    if (!window.ESC_READY) return;
    try {
      const student = await window.ESC_READY;
      studentKey = seedFor(student?.email || "student").toString(36);
    } catch {
      return;
    }
    announcement = element("div", "sr-only");
    announcement.setAttribute("role", "status");
    announcement.setAttribute("aria-live", "polite");
    document.body.append(announcement);
    setupSound();
    window.addEventListener("hashchange", () => void renderRoute());
    widePanel.addEventListener("change", () => {
      if (ui.panel) void renderRoute(false);
    });
    document.addEventListener("keydown", event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.repeat ||
        event.target.closest?.("input, textarea, select, [contenteditable], dialog") || app.querySelector("dialog[open]")) return;
      const next = event.key === "Enter" && !event.target.closest?.("a") ? keys.next : null;
      const target = next || (/^[1-4]$/.test(event.key) ? keys[event.key] : null);
      if (target && !target.disabled) {
        event.preventDefault();
        target.click();
      }
    });
    void renderRoute(false);
  }

  void start();
})();
