(() => {
  "use strict";

  const host = document.getElementById("app");
  const catalog = window.LL_CATALOG;
  const sections = [
    { name: "단어", cats: ["vocab", "words", "wcomm", "wread"] },
    { name: "듣기·말하기", cats: ["dict", "listen"] },
    { name: "문법", cats: ["gpoint", "gprac", "gwrite"] },
    { name: "읽기", cats: ["read", "more"] }
  ];
  const categoryNames = {
    vocab: "어휘 목록 · 단어 카드", words: "단어", wcomm: "의사소통 단어",
    wread: "본문 단어", dict: "받아쓰기", listen: "듣고 말하기",
    gpoint: "문법 개념", gprac: "문법 연습", gwrite: "문법 쓰기",
    read: "본문 이해", more: "더 읽기"
  };
  const levelNames = { s: "보충 · 쉬움", b: "기본", a: "심화 · 도전" };
  const levelOrder = { s: 0, b: 1, a: 2 };
  const lessonColors = ["violet", "mint", "peach", "blue", "rose", "sand", "teal", "lilac"];
  const lessonRequests = new Map();
  const unitSections = new Map();
  let store;
  let routeVersion = 0;

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = value;
    return node;
  }

  function button(label, action, kind = "quiet") {
    const node = element("button", `button button-${kind}`, label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function link(label, href, kind = "quiet") {
    const node = element("a", `button button-${kind}`, label);
    node.href = href;
    return node;
  }

  function press(node, selected) {
    node.setAttribute("aria-pressed", String(selected));
  }

  function focus(node) {
    node.tabIndex = -1;
    node.focus({ preventScroll: true });
  }

  function showView(view) {
    host.replaceChildren(view);
    host.removeAttribute("aria-busy");
    focus(view.querySelector("h1") || host);
    window.scrollTo(0, 0);
    refreshSpeechUI();
  }

  function storageFallback() {
    const memory = new Map();
    function read(key, fallback) {
      if (memory.has(key)) return memory.get(key);
      try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
      } catch {
        return fallback;
      }
    }
    function write(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        memory.set(key, value);
      }
    }
    return {
      get(key, fallback) { return read("ll.kv", {})[key] ?? fallback; },
      set(key, value) { write("ll.kv", { ...read("ll.kv", {}), [key]: value }); },
      log(event) { write("ll.log", [...read("ll.log", []).slice(-599), event]); }
    };
  }

  async function loadLesson(g, n) {
    const key = `${g}-${n}`;
    if (window.LL_LOAD) return window.LL_LOAD(g, n);
    if (window.LL_LOCAL?.[key]) return window.LL_LOCAL[key];
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `data/G${g}/L${n}.js`;
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => { script.remove(); reject(new Error("단원 자료를 불러올 수 없어요.")); };
      document.head.append(script);
    });
    return window.LL_LOCAL?.[key];
  }

  function lessonData(grade, lesson) {
    const key = `${grade}-${lesson}`;
    if (!lessonRequests.has(key)) {
      const request = loadLesson(grade, lesson)
        .then(data => Array.isArray(data?.sets) && data.sets.length ? data : null)
        .catch(() => null);
      lessonRequests.set(key, request);
    }
    return lessonRequests.get(key);
  }

  function lessonPath(grade, lesson) {
    return `#/g${grade}/L${lesson}`;
  }

  function setPath(grade, lesson, id) {
    return `${lessonPath(grade, lesson)}/${encodeURIComponent(id)}`;
  }

  function unitTheme(node, lesson) {
    node.dataset.unit = lessonColors[(lesson - 1) % lessonColors.length];
  }

  function grammarChips(grammar) {
    const row = element("div", "chips");
    for (const topic of grammar) row.append(element("span", "chip grammar-chip", topic));
    return row;
  }

  function progressRing(percent) {
    const ring = element("span", "progress-ring");
    ring.style.setProperty("--progress", `${percent}%`);
    ring.setAttribute("role", "img");
    ring.setAttribute("aria-label", `진행률 ${percent}%`);
    ring.append(element("span", "", `${percent}%`));
    return ring;
  }

  function stars(count) {
    const node = element("span", "stars");
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", `별 ${count}개`);
    node.append(element("span", "", "★".repeat(count)), element("span", "star-empty", "★".repeat(3 - count)));
    return node;
  }

  function heroArt() {
    const art = element("div", "hero-art");
    art.setAttribute("aria-hidden", "true");
    const page = element("div", "hero-page");
    page.append(element("span", "page-title", "Aa"), element("span", "page-line"),
      element("span", "page-line page-line-short"), element("span", "page-line"));
    art.append(element("span", "hero-orbit"), page, element("span", "hero-check", "✓"),
      element("span", "hero-spark hero-spark-one", "✦"), element("span", "hero-spark hero-spark-two", "✧"));
    return art;
  }

  function renderHome(book) {
    const page = element("div", "home-page");
    const hero = element("section", "hero home-hero");
    const copy = element("div", "hero-copy");
    const title = element("h1", "", "MY Lesson Lab");
    title.lang = "en";
    copy.append(title, element("p", "", "교과서 단원별 워크시트를 직접 풀고 바로 채점해요"));
    const last = store.get("last", null);
    const lastBook = catalog.find(entry => entry.grade === last?.grade);
    const lastLesson = lastBook?.lessons.find(entry => entry.lesson === last.lesson);
    if (lastLesson && typeof last.set === "string") {
      copy.append(link("이어서 하기 →", setPath(last.grade, last.lesson, last.set), "lime"));
    }
    hero.append(copy, heroArt());

    const gradeSection = element("section", "grade-section");
    const gradeTabs = element("nav", "grade-tabs");
    gradeTabs.setAttribute("aria-label", "학년 고르기");
    for (const entry of catalog) {
      const tab = link(entry.label, `#/g${entry.grade}`, "grade");
      if (entry.grade === book.grade) tab.setAttribute("aria-current", "page");
      gradeTabs.append(tab);
    }
    gradeSection.append(element("h2", "", "학년 고르기"), gradeTabs);
    const units = element("section", "units-section");
    const heading = element("div", "section-heading");
    heading.append(element("h2", "", book.book), element("span", "muted", `${book.lessons.length}개 단원`));
    const grid = element("div", "lesson-grid");
    for (const lesson of book.lessons) grid.append(lessonCard(book, lesson));
    units.append(heading, grid);
    page.append(hero, gradeSection, units);
    showView(page);
  }

  function lessonCard(book, lesson) {
    const card = element("article", "lesson-card");
    unitTheme(card, lesson.lesson);
    const ribbon = element("div", "lesson-ribbon");
    ribbon.append(element("span", "lesson-number", String(lesson.lesson).padStart(2, "0")));
    const body = element("div", "lesson-card-body");
    const title = element("h3", "unit-title", lesson.title);
    title.lang = "en";
    const reading = element("p", "lesson-reading");
    const readingTitle = element("span", "", lesson.reading);
    readingTitle.lang = "en";
    reading.append(element("span", "reading-label", "본문"), readingTitle);
    body.append(title, reading, grammarChips(lesson.grammar));
    const footer = element("div", "lesson-card-footer");
    footer.append(element("span", "muted", "자료 확인 중"));
    card.append(ribbon, body, footer);
    lessonData(book.grade, lesson.lesson).then(data => {
      if (!card.isConnected) return;
      if (!data) {
        card.classList.add("is-pending");
        footer.replaceChildren(element("span", "chip pending-chip", "준비 중"));
        return;
      }
      const bests = data.sets.map(set => store.get(`best.${set.id}`, null)).filter(Boolean);
      const totalStars = bests.reduce((total, best) => total + best.stars, 0);
      ribbon.append(progressRing(Math.round(100 * bests.length / data.sets.length)));
      const href = lessonPath(book.grade, lesson.lesson);
      const titleLink = element("a", "", lesson.title);
      titleLink.href = href;
      title.replaceChildren(titleLink);
      card.classList.add("is-ready");
      const summary = element("span", "lesson-summary");
      summary.append(element("span", "", `${bests.length}/${data.sets.length} 세트`),
        element("span", "star-total", `★ ${totalStars}`));
      summary.lastChild.setAttribute("aria-label", `별 합계 ${totalStars}개`);
      const arrow = element("span", "lesson-arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      footer.replaceChildren(summary, arrow);
    });
    return card;
  }

  function setLabel(set) {
    const suffix = set.id.split("-").at(-1);
    if (set.cat === "gpoint" && /^[AB]$/.test(suffix)) return `문법 개념 ${suffix}`;
    if (set.cat === "more" && /^\d+$/.test(suffix)) return `더 읽기 ${suffix}`;
    return categoryNames[set.cat] || set.title || "워크시트";
  }

  function wrongKeys(set) {
    const saved = new Set(store.get(`wrong.${set.id}`, []));
    const keys = [];
    set.blocks.forEach((block, b) => {
      if (block.type !== "group") return;
      block.items.forEach((item, i) => {
        const key = `${b}.${i}`;
        if (item.t !== "open" && saved.has(key)) keys.push(key);
      });
    });
    return keys;
  }

  function unitHeader(book, lesson) {
    const heading = element("section", "unit-hero");
    unitTheme(heading, lesson.lesson);
    const mark = element("span", "unit-mark", String(lesson.lesson).padStart(2, "0"));
    mark.setAttribute("aria-hidden", "true");
    const copy = element("div", "unit-copy");
    const title = element("h1", "unit-title", lesson.title);
    title.lang = "en";
    const reading = element("p", "lesson-reading");
    const readingTitle = element("span", "", lesson.reading);
    readingTitle.lang = "en";
    reading.append(element("span", "reading-label", "본문"), readingTitle);
    copy.append(element("div", "eyebrow", `${book.label} · Lesson ${lesson.lesson}`), title, reading, grammarChips(lesson.grammar));
    heading.append(copy, mark);
    return heading;
  }

  function renderUnit(book, lesson, data) {
    const page = element("div", "unit-page");
    page.append(link("← 단원 목록", `#/g${book.grade}`), unitHeader(book, lesson));
    if (!data) {
      page.append(emptyCard("준비 중", "이 단원의 워크시트는 아직 준비 중이에요."));
      showView(page);
      return;
    }

    const wrong = data.sets.reduce((count, set) => count + wrongKeys(set).length, 0);
    const controls = element("div", "unit-controls");
    const tabs = element("div", "section-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "학습 구역");
    const grid = element("div", "set-grid");
    const key = `${book.grade}-${lesson.lesson}`;
    function select(index) {
      unitSections.set(key, index);
      [...tabs.children].forEach((tab, i) => press(tab, i === index));
      const sets = data.sets.filter(set => sections[index].cats.includes(set.cat));
      sets.sort((a, b) => sections[index].cats.indexOf(a.cat) - sections[index].cats.indexOf(b.cat)
        || (levelOrder[a.level] ?? 0) - (levelOrder[b.level] ?? 0));
      grid.replaceChildren(...(sets.length
        ? sets.map(set => setCard(book, lesson, set))
        : [emptyCard("준비 중", "이 구역의 워크시트는 아직 준비 중이에요.")]));
    }
    sections.forEach((section, index) => tabs.append(button(section.name, () => select(index), "tab")));
    controls.append(tabs);
    if (wrong) controls.append(link(`오답 다시 풀기 · ${wrong}문항`, `${lessonPath(book.grade, lesson.lesson)}/review`, "outline"));
    page.append(controls, grid);
    select(unitSections.get(key) ?? 0);
    showView(page);
  }

  function setCard(book, lesson, set) {
    const card = element("a", "set-card");
    card.href = setPath(book.grade, lesson.lesson, set.id);
    const head = element("div", "set-card-head");
    head.append(element("h2", "", setLabel(set)));
    if (levelNames[set.level]) head.append(element("span", `chip level-${set.level}`, levelNames[set.level]));
    card.append(head);
    if (set.title) card.append(element("p", "set-subtitle", set.title));
    const count = set.blocks.reduce((total, block) => total + (block.type === "group" ? block.items.length : 0), 0);
    const deckCount = set.blocks.reduce((total, block) => total + (block.type === "deck" ? block.words.length : 0), 0);
    const footer = element("div", "set-card-foot");
    footer.append(element("span", "muted", deckCount ? `단어 ${deckCount}개${count ? ` · ${count}문항` : ""}` : `${count}문항`));
    const best = store.get(`best.${set.id}`, null);
    if (best) {
      const record = element("span", "set-best");
      record.append(element("span", "", best.n ? `최고 ${best.s}점` : "학습 완료"), stars(best.stars));
      footer.append(record);
    } else {
      footer.append(element("span", "set-new", "풀기 →"));
    }
    card.append(footer);
    return card;
  }

  function emptyCard(title, message) {
    const card = element("section", "panel empty-card");
    card.append(element("h2", "", title), element("p", "muted", message));
    return card;
  }

  async function navigate() {
    const version = ++routeVersion;
    stopSpeech();
    const hash = location.hash;
    if (hash === "#/teacher" && typeof window.LL_TEACHER === "function") {
      host.replaceChildren();
      host.removeAttribute("aria-busy");
      await window.LL_TEACHER(host);
      return;
    }
    const match = hash.match(/^#\/g(\d+)(?:\/L(\d+)(?:\/([^/]+))?)?\/?$/);
    const book = catalog.find(entry => entry.grade === Number(match?.[1]))
      || catalog.find(entry => entry.grade === Number(store.get("grade", catalog[0].grade)))
      || catalog[0];
    if (store.get("grade", null) !== book.grade) store.set("grade", book.grade);
    const lesson = match && book.grade === Number(match[1])
      ? book.lessons.find(entry => entry.lesson === Number(match[2])) : null;
    if (!lesson) {
      renderHome(book);
      return;
    }
    host.setAttribute("aria-busy", "true");
    const loading = element("p", "route-loading", "워크시트를 불러오는 중이에요…");
    loading.setAttribute("role", "status");
    host.replaceChildren(loading);
    const data = await lessonData(book.grade, lesson.lesson);
    if (version !== routeVersion) return;
    if (!data || !match[3]) {
      renderUnit(book, lesson, data);
      return;
    }
    if (match[3] === "review") {
      const entries = data.sets.map(set => ({ set, keys: wrongKeys(set) })).filter(entry => entry.keys.length);
      renderSession(book, lesson, entries, "retry", true);
      return;
    }
    let id;
    try { id = decodeURIComponent(match[3]); } catch { id = ""; }
    const set = data.sets.find(entry => entry.id === id);
    if (!set) {
      renderUnit(book, lesson, data);
      return;
    }
    store.set("last", { grade: book.grade, lesson: lesson.lesson, set: set.id });
    const index = sections.findIndex(section => section.cats.includes(set.cat));
    if (index >= 0) unitSections.set(`${book.grade}-${lesson.lesson}`, index);
    renderSession(book, lesson, [{ set }], "set", false);
  }

  const synth = window.speechSynthesis;
  let speechVersion = 0;
  let speaking = false;
  let currentUtterance;

  function englishVoices() {
    const voices = synth?.getVoices() || [];
    const american = voices.filter(voice => /^en[-_]US$/i.test(voice.lang));
    return american.length ? american : voices.filter(voice => /^en[-_]GB$/i.test(voice.lang));
  }

  function refreshSpeechUI() {
    for (const node of host.querySelectorAll("[data-tts]")) node.hidden = !canHear(node.dataset.tts === "script");
    for (const node of host.querySelectorAll("[data-tts-fallback]")) node.hidden = canHear(node.dataset.ttsFallback === "script");
    for (const node of host.querySelectorAll("[data-tts-stop]")) node.hidden = !speaking;
  }

  function stopSpeech() {
    speechVersion++;
    if (speaking) synth?.cancel();
    player?.pause();
    speaking = false;
    currentUtterance = null;
    refreshSpeechUI();
  }

  function voiceFor(voices, speaker) {
    const male = /^(B|M|남자)$/i.test(speaker || "");
    const female = /^(G|W|여자)$/i.test(speaker || "");
    const femaleName = /\b(female|zira|samantha|jenny|aria|susan|emma|hazel|michelle|jessica|sara|sonia|libby)\b/i;
    const maleName = /\b(male|david|mark|daniel|guy|ryan|george|james|alex|tom|fred|christopher|brian)\b/i;
    const named = male ? voices.find(voice => maleName.test(voice.name))
      : female ? voices.find(voice => femaleName.test(voice.name)) : null;
    const voice = named || voices.find(voice => voice.default) || voices[0];
    const pitch = named ? 1 : male ? 0.88 : female ? 1.12 : /^A$/i.test(speaker || "") ? 1.05 : 1;
    return { voice, pitch };
  }

  // 목소리 목록이 비어 있어도(갤럭시 탭 크롬에서 흔함) lang만 주면 읽어 줘요
  function canSpeak() {
    return !!(synth && window.SpeechSynthesisUtterance);
  }
  // "(1) ", "A: " 같은 번호·화자 표시는 읽지 않아요
  function spokenText(text) {
    return String(text || "").replace(/^\s*\(\d+\)\s*/, "").replace(/^\s*[A-Z][a-z]{0,10}\s*:\s*/, "").replace(/_{2,}/g, " ");
  }

  /* 녹음 목소리 시작 — 작업 폴더의 work/voice_list.js 도 이 조각으로 파일 이름을 만들어요. 고치면 녹음 이름이 달라져요.
   * G 소녀 · B 소년 · W 여자 어른 · M 남자 어른 · H 소녀 둘이 말할 때 두 번째 소녀 */
  function voiceRole(line) {
    return line.v || { G1: "G", G2: "H", A: "G" }[line.sp] || (/^[GBWM]$/.test(line.sp || "") ? line.sp : "W");
  }
  function voiceFile(line) {
    const text = spokenText(line.text).replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      a = Math.imul(a ^ code, 2654435761);
      b = Math.imul(b ^ code, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return `${voiceRole(line)}_${(4294967296 * (2097151 & b) + (a >>> 0)).toString(36)}.mp3`;
  }
  /* 녹음 목소리 끝 */

  const player = window.Audio ? new Audio() : null;
  const voiceUrls = new Map(); // 파일 이름 → 로그인한 사람만 여는 주소 (약속)

  function canHear(script) {
    return canSpeak() || (script && !!player && typeof window.LL_VOICE === "function");
  }

  // 세트를 열 때 필요한 녹음 주소를 한 번에 받아 둬요
  const wantedLines = []; // 지금 그리는 화면의 듣기 버튼이 쓰는 말
  function prepareVoices(lines) {
    if (!player || typeof window.LL_VOICE !== "function") return;
    const files = [...new Set(lines.map(voiceFile))].filter(file => !voiceUrls.has(file));
    if (!files.length) return;
    const asked = window.LL_VOICE(files).catch(() => ({}));
    for (const file of files) voiceUrls.set(file, asked.then(urls => {
      if (!urls[file]) voiceUrls.delete(file);
      return urls[file];
    }));
  }

  // 듣기 대본은 녹음으로 들려줘요. 녹음을 못 받으면 기기 음성이 대신 읽어요.
  async function playScript(lines) {
    stopSpeech();
    const version = speechVersion;
    speaking = true;
    refreshSpeechUI();
    prepareVoices(lines);
    const urls = await Promise.all(lines.map(line => voiceUrls.get(voiceFile(line))));
    if (version !== speechVersion) return;
    function giveUp(index) {
      if (version !== speechVersion) return;
      for (const line of lines) voiceUrls.delete(voiceFile(line));
      if (canSpeak()) speak(lines.slice(index));
      else stopSpeech();
    }
    function next(index) {
      if (version !== speechVersion) return;
      if (index === lines.length) {
        stopSpeech();
        return;
      }
      player.onended = () => setTimeout(next, 320, index + 1);
      player.onerror = () => giveUp(index);
      player.src = urls[index];
      player.playbackRate = Number(store.get("tts.rate", 1)) === 0.8 ? 0.8 : 1;
      player.play().catch(error => { if (error.name !== "AbortError") giveUp(index); });
      if (urls[index + 1]) new Audio(urls[index + 1]).preload = "auto";
    }
    if (urls.every(Boolean)) next(0);
    else giveUp(0);
  }

  function speak(lines) {
    const voices = englishVoices();
    if (!canSpeak() || !lines.length) return;
    stopSpeech();
    const version = speechVersion;
    const speed = Number(store.get("tts.rate", 1)) === 0.8 ? 0.8 : 1;
    function next(index) {
      if (version !== speechVersion) return;
      if (index === lines.length) {
        speaking = false;
        currentUtterance = null;
        refreshSpeechUI();
        return;
      }
      const line = lines[index];
      const { voice, pitch } = voiceFor(voices, line.sp);
      const utterance = new SpeechSynthesisUtterance(spokenText(line.text));
      if (voice) utterance.voice = voice;
      utterance.lang = voice ? voice.lang : "en-US";
      utterance.pitch = pitch;
      utterance.rate = speed;
      utterance.onend = () => next(index + 1);
      utterance.onerror = () => {
        if (version === speechVersion) stopSpeech();
      };
      currentUtterance = utterance;
      synth.speak(currentUtterance);
    }
    speaking = true;
    refreshSpeechUI();
    next(0);
  }

  // 듣기 대본을 들려주는 버튼
  function soundButton(label, lines, kind = "quiet") {
    const control = button(label, () => playScript(lines), kind);
    wantedLines.push(...lines);
    control.dataset.tts = "script";
    control.hidden = !canHear(true);
    return control;
  }

  function audioSettings() {
    const bar = element("div", "audio-settings");
    const options = element("div", "audio-options");
    options.dataset.tts = "script";
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", "듣기 속도");
    options.append(element("span", "muted", "듣기 속도"));
    const rates = [0.8, 1];
    for (const rate of rates) {
      const control = button(`${rate.toFixed(1)}×`, () => {
        store.set("tts.rate", rate);
        [...options.querySelectorAll("button")].forEach((node, i) => press(node, rates[i] === rate));
      }, "speed");
      press(control, rate === Number(store.get("tts.rate", 1)));
      options.append(control);
    }
    const stop = button("듣기 중지", stopSpeech);
    stop.dataset.tts = "";
    stop.dataset.ttsStop = "";
    const fallback = element("p", "muted audio-fallback", "이 기기에서 영어 음성을 사용할 수 없어요. 기기의 영어 음성 설정을 확인해 주세요.");
    fallback.dataset.ttsFallback = "script";
    bar.append(options, stop, fallback);
    return bar;
  }

  function appendBold(node, line) {
    const chunks = line.split(/(\*\*[^*]+\*\*)/g);
    for (const chunk of chunks) {
      if (chunk.startsWith("**") && chunk.endsWith("**") && chunk.length > 4) {
        node.append(element("strong", "", chunk.slice(2, -2)));
      } else {
        node.append(chunk);
      }
    }
  }

  function markdown(source) {
    const content = element("div", "markdown");
    const lines = source.split(/\r?\n/);
    const tableRow = /^\s*\|.*\|\s*$/;
    for (let i = 0; i < lines.length;) {
      const line = lines[i];
      const heading = line.match(/^\s*#{1,6}\s+(.+)$/);
      if (!line.trim()) {
        i++;
      } else if (heading) {
        const title = element("h3");
        appendBold(title, heading[1]);
        content.append(title);
        i++;
      } else if (tableRow.test(line)) {
        const wrap = element("div", "table-wrap");
        const table = element("table");
        const head = table.createTHead();
        const body = table.createTBody();
        const firstRow = i;
        while (i < lines.length && tableRow.test(lines[i])) {
          const cells = lines[i].trim().slice(1, -1).split("|").map(text => text.trim());
          if (!cells.every(text => /^:?-{3,}:?$/.test(text))) {
            const row = (i === firstRow ? head : body).insertRow();
            for (const cell of cells) {
              const node = element(i === firstRow ? "th" : "td");
              if (node.tagName === "TH") node.scope = "col";
              appendBold(node, cell);
              row.append(node);
            }
          }
          i++;
        }
        wrap.append(table);
        content.append(wrap);
      } else if (/^\s*-\s+/.test(line)) {
        const list = element("ul");
        while (i < lines.length && /^\s*-\s+/.test(lines[i])) {
          const item = element("li");
          appendBold(item, lines[i++].replace(/^\s*-\s+/, ""));
          list.append(item);
        }
        content.append(list);
      } else {
        const paragraph = element("p");
        appendBold(paragraph, line);
        content.append(paragraph);
        i++;
      }
    }
    return content;
  }

  function noteBlock(block) {
    const card = element("section", "panel note-block");
    card.append(element("h2", "", block.title || "문법 설명"), markdown(block.md));
    return card;
  }

  function sentences(paragraph) {
    if (typeof Intl.Segmenter === "function") {
      return [...new Intl.Segmenter("en", { granularity: "sentence" }).segment(paragraph)]
        .map(entry => entry.segment);
    }
    return paragraph.match(/[^.!?]+(?:[.!?]+["”']*\s*|$)/g) || [paragraph];
  }

  function passageBlock(block) {
    const card = element("details", "panel passage-block");
    card.open = true;
    card.append(element("summary", "disclosure", block.title || "읽기 지문"));
    const content = element("div", "reading-text");
    content.lang = "en";
    for (const paragraph of block.text.trim().split(/\n\s*\n/)) {
      const line = element("p");
      for (const segment of sentences(paragraph)) {
        const sentence = segment.trim();
        if (!sentence) continue;
        // <button>은 줄 중간에서 접히지 않아서, 지문 문장은 누를 수 있는 span으로 만들어요
        const audio = element("span", "button-sentence", sentence);
        audio.setAttribute("role", "button");
        audio.tabIndex = 0;
        audio.setAttribute("aria-label", `🔊 ${sentence}`);
        audio.dataset.tts = "";
        audio.hidden = !canSpeak();
        audio.addEventListener("click", () => speak([{ text: sentence }]));
        audio.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); speak([{ text: sentence }]); } });
        const plain = element("span", "", sentence);
        plain.dataset.ttsFallback = "";
        line.append(audio, plain, " ");
      }
      content.append(line);
    }
    card.append(content);
    if (block.ko) {
      const translation = element("details", "translation");
      translation.append(element("summary", "disclosure", "해석 보기"), element("div", "preserve", block.ko));
      card.append(translation);
    }
    return card;
  }

  // 대본을 번호 버튼으로 나눠요. 대화는 한 사람의 말 한 마디씩, 혼자 길게 말하는 글은 한 문장씩이에요.
  function scriptPieces(lines) {
    const spoken = lines.filter(line => !/^\s*\([^)]*\)\s*$/.test(line.text)); // "(Music turns on.)" 같은 설명 줄은 빼요
    return spoken.flatMap(line => {
      const sentences = line.text.replace(/(\b(?:Mr|Mrs|Ms|Dr)\.\s+)|([.!?]["']?)\s+(?=["'(]?[A-Z])/g,
        (_, title, end) => title || `${end}\n`).split("\n");
      return sentences.length >= 4 || (spoken.length === 1 && sentences.length > 1)
        ? sentences.map(text => ({ sp: line.sp, text })) : [line];
    });
  }

  function lineButtons(script, state) {
    if (state.set.cat === "dict") return null; // 받아쓰기는 문항마다 ‘문장 듣기’가 있어요
    const pieces = scriptPieces(script.lines);
    if (pieces.length < 2) return null;
    const row = element("div", "line-audio");
    const unit = new Set(pieces.map(piece => piece.sp)).size > 1 ? "한 마디씩" : "한 문장씩";
    const label = element("span", "muted", unit);
    label.dataset.tts = "script";
    label.hidden = !canHear(true);
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", `${unit} 듣기`);
    row.append(label, ...pieces.map((piece, i) => {
      const control = soundButton(String(i + 1), [piece], "line");
      control.setAttribute("aria-label", `${i + 1}번째 ${unit === "한 마디씩" ? "말" : "문장"} 듣기`);
      return control;
    }));
    // 들은 순서를 묻는 문제는 번호가 곧 답이라서, 채점한 뒤에 보여 줘요
    if (state.set.blocks.some(block => block.ref === script.id && /순서/.test(block.instr || ""))) {
      row.hidden = true;
      state.lineRows.push(row);
    }
    return row;
  }

  function scriptBlock(block, state) {
    const card = element("section", "panel script-block");
    const header = element("div", "script-heading");
    header.append(element("h2", "", block.title || "듣기"), soundButton("▶ 전체 듣기", scriptPieces(block.lines), "outline"));
    const lineRow = lineButtons(block, state);
    const message = element("p", "muted", "문제를 모두 채점하면 대본을 볼 수 있어요.");
    const script = element("details", "transcript");
    script.hidden = true;
    script.append(element("summary", "disclosure", "대본 보기"));
    for (const line of block.lines) {
      const row = element("p", "script-line");
      if (line.sp) row.append(element("strong", "speaker", line.sp));
      const text = element("span", "", line.text);
      text.lang = "en";
      row.append(text);
      script.append(row);
    }
    state.transcripts.push({ message, script });
    card.append(header, ...(lineRow ? [lineRow] : []), message, script);
    return card;
  }

  function straightQuotes(text) {
    return text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  }

  function spaced(text) {
    return straightQuotes(String(text)).trim().replace(/\s+/g, " ");
  }

  function normalized(text) {
    return spaced(text).replace(/[.!?]+[\s"']*$/, ending => ending.replace(/[.!?]/g, ""))
      .trim().toLowerCase();
  }

  function accepts(value, answers) {
    return normalized(value) !== "" && answers.some(answer => normalized(answer) === normalized(value));
  }

  function inputField(label, multiline = false) {
    const field = element(multiline ? "textarea" : "input", multiline ? "answer-field" : "blank-input");
    field.setAttribute("aria-label", label);
    field.setAttribute("autocapitalize", "off");
    field.setAttribute("autocomplete", "off");
    field.spellcheck = false;
    if (multiline) field.rows = 3;
    else field.type = "text";
    return field;
  }

  function choices(labels, values, className = "options") {
    const row = element(className === "inline-options" ? "span" : "div", className);
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "답 고르기");
    let selected;
    const controls = labels.map((label, i) => {
      const control = button(label, () => {
        selected = values[i];
        controls.forEach((node, j) => press(node, j === i));
      }, "option");
      press(control, false);
      return control;
    });
    row.append(...controls);
    return { row, value: () => selected };
  }

  function blankQuestion(item, body, registerBlank) {
    const parts = item.text.split(/\{\{([^{}]+)\}\}/g);
    const line = element("div", "question-text inline-question");
    const fields = [];
    const answers = [];
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) {
        line.append(parts[i]);
      } else {
        const variants = parts[i].split("|");
        const field = inputField(`빈칸 ${fields.length + 1}`);
        const width = Math.max(...variants.map(value => value.length));
        field.style.setProperty("--blank-ch", `${Math.min(30, Math.max(2, width)) + 1}ch`);
        fields.push(field);
        answers.push(variants);
        registerBlank(field);
        line.append(field);
      }
    }
    body.append(line);
    const complete = parts.map((part, i) => i % 2 ? part.split("|")[0] : part).join("");
    const solution = answers.every(variants => variants.length === 1) ? complete
      : `${complete}\n허용 답안 · ${answers.map(variants => variants.join(" / ")).join(" · ")}`;
    return { check: () => fields.every((field, i) => accepts(field.value, answers[i])), solution, complete };
  }

  function inlineChoiceQuestion(item, body) {
    const parts = item.text.split(/\[\[([^\[\]]+)\]\]/g);
    const line = element("div", "question-text inline-question");
    const choicesByGap = [];
    const completed = parts.map((part, i) => {
      if (i % 2 === 0) {
        line.append(part);
        return part;
      }
      const options = part.split("|");
      const values = options.map((_, j) => j);
      const selection = choices(options.map(option => option.replace(/^\*/, "")), values, "inline-options");
      const correct = values.filter(j => options[j].startsWith("*"));
      choicesByGap.push(() => correct.includes(selection.value()));
      line.append(selection.row);
      return correct.map(j => options[j].slice(1)).join(" / ");
    }).join("");
    body.append(line);
    return { check: () => choicesByGap.every(check => check()), solution: completed, complete: completed };
  }

  function selectionQuestion(item, body) {
    const isOx = item.t === "ox";
    const labels = isOx ? ["O", "X"] : item.opts.map((option, i) => `${"①②③④⑤⑥⑦⑧⑨⑩"[i] || `${i + 1}.`} ${option}`);
    const values = isOx ? [true, false] : labels.map((_, i) => i);
    const selection = choices(labels, values, isOx ? "options ox-options" : "options");
    body.append(element("div", "question-text preserve", item.q), selection.row);
    return { check: () => selection.value() === item.a, solution: labels[values.indexOf(item.a)] };
  }

  function orderQuestion(item, body) {
    const tray = element("div", "order-tray");
    const pool = element("div", "tile-pool");
    tray.setAttribute("role", "group");
    tray.setAttribute("aria-label", "놓은 순서");
    pool.setAttribute("role", "group");
    pool.setAttribute("aria-label", "남은 조각");
    const placeholder = element("span", "muted", "조각을 순서대로 눌러 문장을 완성해요.");
    const order = [];
    const tiles = item.tokens.map((token, index) => button(token, () => {
      const position = order.indexOf(index);
      if (position < 0) order.push(index);
      else order.splice(position, 1);
      const tile = tiles[index];
      const wasFocused = document.activeElement === tile;
      repaint();
      if (wasFocused) tile.focus({ preventScroll: true });
    }, "tile"));
    function repaint() {
      tiles.forEach((tile, index) => press(tile, order.includes(index)));
      tray.replaceChildren(...(order.length ? order.map(index => tiles[index]) : [placeholder]));
      pool.replaceChildren(...tiles.filter((_, index) => !order.includes(index)));
    }
    repaint();
    body.append(tray, pool);
    return {
      check: () => order.length === item.tokens.length
        && accepts(order.map(i => item.tokens[i]).join(" ").replace(/\s+([,.!?;:])/g, "$1"), [item.a, ...(item.alts || [])]),
      solution: item.a
    };
  }

  function fixQuestion(item, body) {
    const line = element("div", "fix-line");
    line.setAttribute("role", "group");
    line.setAttribute("aria-label", "고칠 부분 고르기");
    const words = [...item.text.matchAll(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*|[^\s]/gu)];
    let start = -1;
    let end = -1;
    const controls = words.map((word, index) => button(word[0], () => {
      if (start === end && start === index) start = end = -1;
      else if (index === start - 1 && start >= 0) start = index;
      else if (index === end + 1 && end >= 0) end = index;
      else if (index === start) start++;
      else if (index === end) end--;
      else start = end = index;
      controls.forEach((node, i) => press(node, i >= start && i <= end));
    }, /^[^\p{L}\p{N}]/u.test(word[0]) ? "punctuation" : "tile"));
    controls.forEach(node => press(node, false));
    line.append(...controls);
    // 틀린 부분을 누르기만 하면 채점돼요. 바르게 고친 말은 채점 뒤에 보여 줘요.
    body.append(line);
    return {
      check: () => start >= 0
        && spaced(item.text.slice(words[start].index, words[end].index + words[end][0].length)) === spaced(item.wrong),
      solution: `${item.wrong} → ${item.a.map(answer => String(answer).trim() ? answer : "(삭제)").join(" / ")}`
    };
  }

  function writeQuestion(item, body) {
    const field = inputField(item.t === "open" ? "활동 메모" : "영어 답안", true);
    field.placeholder = item.t === "open" ? "자유롭게 메모해요" : "영어 답을 써요";
    body.append(element("div", "question-text preserve", item.q), field);
    if (item.t === "open") {
      if (item.model) {
        const example = element("details", "example");
        example.append(element("summary", "disclosure", "예시 보기"), element("div", "preserve", item.model));
        body.append(example);
      }
      return {};
    }
    return { check: () => accepts(field.value, item.a), solution: item.a.join("\n") };
  }

  function matchQuestion(item, body) {
    const board = element("div", "match-board");
    const left = element("div", "match-column");
    const right = element("div", "match-column");
    left.setAttribute("role", "group");
    left.setAttribute("aria-label", "왼쪽");
    right.setAttribute("role", "group");
    right.setAttribute("aria-label", "오른쪽");
    const pairs = new Map();
    let selected = -1;
    function paint(control, index, active) {
      press(control, active || index >= 0);
      control.classList.toggle("match-active", active);
      control.classList.toggle("matched", index >= 0);
      if (index >= 0) control.dataset.pair = index % 8;
      else delete control.dataset.pair;
      control.firstChild.textContent = index >= 0 ? index + 1 : "·";
    }
    function repaint() {
      leftButtons.forEach((control, i) => paint(control, pairs.has(i) ? i : -1, selected === i));
      rightButtons.forEach((control, j) => {
        const pair = [...pairs].find(([, value]) => value === j);
        paint(control, pair ? pair[0] : -1, false);
      });
    }
    function matchButton(text, action) {
      const control = button("", action, "match");
      control.append(element("span", "pair-mark"), element("span", "", text));
      return control;
    }
    const leftButtons = item.left.map((text, i) => matchButton(text, () => {
      if (pairs.has(i)) {
        pairs.delete(i);
        selected = -1;
      } else {
        selected = selected === i ? -1 : i;
      }
      repaint();
    }));
    const rightButtons = item.right.map((text, j) => matchButton(text, () => {
      const pair = [...pairs].find(([, value]) => value === j);
      if (pair) pairs.delete(pair[0]);
      if (selected >= 0) pairs.set(selected, j);
      selected = -1;
      repaint();
    }));
    repaint();
    left.append(...leftButtons);
    right.append(...rightButtons);
    board.append(left, right);
    body.append(element("p", "muted interaction-hint", "왼쪽, 오른쪽 순으로 눌러요. 연결한 짝은 다시 누르면 풀려요."), board);
    return {
      check: () => pairs.size === item.left.length && item.a.every((answer, i) => pairs.get(i) === answer),
      solution: item.left.map((text, i) => `${text} → ${item.right[item.a[i]]}`).join("\n")
    };
  }

  function shuffled(values) {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function puzzleGrid(words) {
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]];
    const longestFirst = [...words].sort((a, b) => b.length - a.length);
    const base = Math.max(10, ...words.map(word => word.length));
    function populated(grid) {
      const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      return grid.map(row => row.map(letter => letter || alphabet[Math.floor(Math.random() * alphabet.length)]));
    }
    for (let size = base; size < base + 4; size++) {
      const grid = Array.from({ length: size }, () => Array(size).fill(""));
      const origins = shuffled(Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size]));
      const placed = longestFirst.every(word => {
        for (const [r, c] of shuffled(origins)) {
          for (const [dr, dc] of shuffled(directions)) {
            const endRow = r + dr * (word.length - 1);
            const endCol = c + dc * (word.length - 1);
            if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) continue;
            const letters = [...word];
            if (letters.every((letter, i) => !grid[r + dr * i][c + dc * i] || grid[r + dr * i][c + dc * i] === letter)) {
              letters.forEach((letter, i) => { grid[r + dr * i][c + dc * i] = letter; });
              return true;
            }
          }
        }
        return false;
      });
      if (placed) return populated(grid);
    }
    const size = Math.max(base, words.length);
    return populated(Array.from({ length: size }, (_, row) => {
      const letters = Array(size).fill("");
      [...(words[row] || "")].forEach((letter, column) => { letters[column] = letter; });
      return letters;
    }));
  }

  function wordsearchQuestion(item, body) {
    const words = item.words.map(word => word.en.toUpperCase().replace(/[^A-Z]/g, ""));
    const grid = puzzleGrid(words.filter(Boolean));
    const size = grid.length;
    const scroller = element("div", "puzzle-scroll");
    const board = element("div", "puzzle-board");
    board.style.setProperty("--size", size);
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", "낱말 퍼즐 격자");
    const marks = element("div", "puzzle-marks");
    marks.setAttribute("aria-hidden", "true");
    const list = element("ul", "puzzle-words");
    const status = element("p", "muted puzzle-status", "단어의 첫 글자와 끝 글자를 차례로 눌러요.");
    status.setAttribute("role", "status");
    const scrollHint = element("p", "muted puzzle-scroll-hint", "격자는 좌우로 밀어서 볼 수 있어요.");
    const found = new Set();
    const targets = item.words.map(word => element("li", "chip", word.en));
    list.append(...targets);
    let anchor = null;
    const cells = grid.map((row, r) => row.map((letter, c) => {
      const cell = button(letter, () => choose(r, c), "cell");
      cell.setAttribute("aria-label", `${r + 1}행 ${c + 1}열 ${letter}`);
      press(cell, false);
      return cell;
    }));
    function choose(r, c) {
      if (!anchor) {
        anchor = [r, c];
        press(cells[r][c], true);
        status.textContent = "이제 끝 글자를 눌러요.";
        return;
      }
      const [r0, c0] = anchor;
      anchor = null;
      press(cells[r0][c0], false);
      const dr = r - r0;
      const dc = c - c0;
      if (dr && dc && Math.abs(dr) !== Math.abs(dc)) {
        status.textContent = "가로, 세로, 대각선으로 이어진 글자를 찾아요.";
        return;
      }
      const positions = Array.from({ length: Math.max(Math.abs(dr), Math.abs(dc)) + 1 },
        (_, i) => [r0 + i * Math.sign(dr), c0 + i * Math.sign(dc)]);
      const picked = positions.map(([row, col]) => grid[row][col]);
      const forward = picked.join("");
      const backward = picked.reverse().join("");
      const hits = words.flatMap((word, i) => (word === forward || word === backward) && !found.has(i) ? [i] : []);
      if (!hits.length) {
        status.textContent = "아직 찾지 않은 단어의 첫 글자와 끝 글자를 눌러요.";
        return;
      }
      for (const index of hits) {
        found.add(index);
        const word = item.words[index];
        targets[index].textContent = `✓ ${word.en} · ${word.ko}`;
        targets[index].classList.add("word-found");
      }
      for (const [row, col] of positions) cells[row][col].classList.add("found-letter");
      const line = element("span", "puzzle-line");
      line.style.left = `${(c0 + 0.5) * 100 / size}%`;
      line.style.top = `${(r0 + 0.5) * 100 / size}%`;
      line.style.width = `${Math.hypot(dc, dr) * 100 / size}%`;
      line.style.setProperty("--angle", `${Math.atan2(dr, dc)}rad`);
      marks.append(line);
      status.textContent = found.size === words.length ? "모든 단어를 찾았어요!" : `${found.size}/${words.length}개 찾았어요.`;
    }
    board.append(...cells.flat(), marks);
    scroller.append(board);
    body.append(list, status, scrollHint, scroller);
    return {
      check: () => found.size === words.length,
      solution: item.words.map(word => `${word.en} · ${word.ko}`).join(" / ")
    };
  }

  // 대본에 그대로 나오는 문장인지 봐요. 아니면(순서 번호, 내용 요약 등) 읽어 줄 때 답이 드러나서 듣기 버튼을 달지 않아요.
  const plainWords = text => ` ${String(text || "").toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, " ").trim()} `;
  function scriptWords(set, ref) {
    const script = set.blocks.find(block => block.type === "script" && block.id === ref);
    return script ? plainWords(script.lines.map(line => line.text).join(" ")) : "";
  }

  function questionView(item, index, key, registerBlank, heard = "") {
    const card = element("article", "question");
    const number = element("span", "question-number", String(index + 1).padStart(2, "0"));
    number.setAttribute("aria-label", `${index + 1}번`);
    const content = element("div", "question-content");
    const body = element("fieldset", "question-body");
    const legend = element("legend", "sr-only", `${index + 1}번 문항`);
    body.append(legend);
    if (item.ko) body.append(element("p", "question-ko preserve", item.ko));
    if (item.hint) body.append(element("p", "chip hint-chip", item.hint));
    let activity;
    switch (item.t) {
      case "blank": activity = blankQuestion(item, body, registerBlank); break;
      case "choice": activity = inlineChoiceQuestion(item, body); break;
      case "mc":
      case "ox": activity = selectionQuestion(item, body); break;
      case "order": activity = orderQuestion(item, body); break;
      case "fix": activity = fixQuestion(item, body); break;
      case "write":
      case "open": activity = writeQuestion(item, body); break;
      case "match": activity = matchQuestion(item, body); break;
      case "wordsearch": activity = wordsearchQuestion(item, body); break;
      default: activity = {};
    }
    if (item.sp && activity.complete && heard.includes(plainWords(activity.complete))) {
      const audio = element("div", "item-audio");
      audio.append(element("span", "speaker", item.sp),
        soundButton("🔊 문장 듣기", [{ sp: item.sp, text: activity.complete }]));
      content.append(audio);
    }
    const first = content.firstElementChild || legend.nextElementSibling;
    if (first?.classList.contains("item-audio")) card.classList.add("first-audio");
    else if (first?.classList.contains("inline-question")) card.classList.add("first-inline");
    content.append(body);
    card.append(number, content);
    return { card, body, content, item, key, ...activity };
  }

  function gradeQuestion(question, update) {
    question.correct = question.check();
    question.body.disabled = true;
    const feedback = element("div", "feedback");
    const result = element("strong", "feedback-label");
    feedback.append(result);
    function paint() {
      question.card.classList.toggle("question-right", question.correct);
      question.card.classList.toggle("question-wrong", !question.correct);
      result.textContent = question.self ? "✓ 맞았어요 · 자기 채점" : question.correct ? "✓ 맞았어요" : "✕ 다시 확인해요";
    }
    paint();
    if (!question.correct) {
      const answer = element("p", "preserve");
      answer.append(element("strong", "", question.item.t === "write" ? "모범 답안 " : "정답 "), question.solution || "");
      feedback.append(answer);
    }
    if (question.item.ex) feedback.append(element("p", "preserve explanation", question.item.ex));
    if (!question.correct && question.item.t === "write") {
      question.override = button("내 답도 맞아요", () => {
        question.self = true;
        question.correct = true;
        question.override.disabled = true;
        paint();
        update();
      }, "outline");
      feedback.append(question.override);
    }
    question.content.append(feedback);
  }

  function groupView(block, blockIndex, state, update) {
    const group = element("section", "panel group-block");
    const heading = element("h2", "group-instruction preserve", block.instr);
    const fields = [];
    let activeField;
    function registerBlank(field) {
      fields.push(field);
      field.addEventListener("focus", () => { activeField = field; });
    }
    const questions = [];
    const heard = scriptWords(state.set, block.ref);
    const list = element("div", "question-list");
    block.items.forEach((item, index) => {
      const key = `${blockIndex}.${index}`;
      if (state.keys && !state.keys.has(key)) return;
      const question = questionView(item, index, key, registerBlank, heard);
      if (question.check) questions.push(question);
      list.append(question.card);
    });
    group.append(heading);
    const bankButtons = [];
    if (block.bank?.length) {
      const bank = element("div", "word-bank");
      const chips = element("div", "chips");
      bank.append(element("strong", "bank-label", "보기"), chips);
      // 타이핑 없이: 빈칸을 누르고 보기 단어를 누르거나, 보기 단어를 빈칸으로 끌어 놓아요.
      const fill = (field, word) => {
        if (!field || field.readOnly === false) return;
        field.value = word;
        const next = fields.find(other => !other.value) || field;
        pick(next);
      };
      const pick = field => {
        activeField = field;
        fields.forEach(other => other.classList.toggle("blank-active", other === field));
      };
      for (const field of fields) {
        field.readOnly = true;
        field.setAttribute("inputmode", "none");
        field.classList.add("blank-tap");
        field.addEventListener("click", () => {
          if (activeField === field && field.value) field.value = "";
          pick(field);
        });
      }
      if (fields.length) pick(fields[0]);
      let dragged = false;
      for (const word of block.bank) {
        const control = button(word, () => {
          if (dragged) { dragged = false; return; }
          fill(activeField || fields.find(other => !other.value) || fields[0], word);
        }, "tile");
        control.disabled = fields.length === 0;
        control.addEventListener("mousedown", event => event.preventDefault());
        control.addEventListener("pointerdown", down => {
          if (control.disabled || down.button > 0) return;
          let ghost = null;
          const move = event => {
            if (!ghost && Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) < 8) return;
            if (!ghost) {
              ghost = element("span", "button button-tile drag-ghost", word);
              document.body.append(ghost);
              try { control.setPointerCapture(down.pointerId); } catch {}
            }
            ghost.style.left = `${event.clientX}px`;
            ghost.style.top = `${event.clientY}px`;
            event.preventDefault();
          };
          const up = event => {
            control.removeEventListener("pointermove", move);
            control.removeEventListener("pointerup", up);
            control.removeEventListener("pointercancel", up);
            if (!ghost) return;
            ghost.remove();
            dragged = true;
            setTimeout(() => { dragged = false; }, 400);
            const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".blank-tap");
            if (target && fields.includes(target) && event.type === "pointerup") fill(target, word);
          };
          control.addEventListener("pointermove", move);
          control.addEventListener("pointerup", up);
          control.addEventListener("pointercancel", up);
        });
        bankButtons.push(control);
        chips.append(control);
      }
      bank.append(element("p", "muted bank-help", "빈칸을 누르고 보기 단어를 누르거나, 단어를 빈칸으로 끌어 놓아요. 채운 빈칸을 한 번 더 누르면 지워져요."));
      group.append(bank);
    }
    group.append(list);
    if (questions.length) {
      const actions = element("div", "group-actions");
      const status = element("span", "group-status muted");
      status.setAttribute("role", "status");
      const entry = { group, heading, questions, done: false };
      function updateGroup() {
        status.textContent = `${questions.filter(question => question.correct).length}/${questions.length}문항 맞았어요.`;
        update();
      }
      const grade = button("채점하기", () => {
        for (const question of questions) gradeQuestion(question, updateGroup);
        entry.done = true;
        grade.disabled = true;
        grade.textContent = "채점 완료";
        bankButtons.forEach(control => { control.disabled = true; });
        updateGroup();
      }, "primary");
      actions.append(status, grade);
      group.append(actions);
      state.groups.push(entry);
    }
    return group;
  }

  function score(questions) {
    const n = questions.length;
    const ok = questions.filter(question => question.correct).length;
    const s = n ? Math.round(100 * ok / n) : 0;
    return { s, n, ok, stars: s >= 90 ? 3 : s >= 70 ? 2 : 1 };
  }

  function saveScore(book, lesson, set, result, mode, self, updateBest) {
    const { s, n, ok } = result;
    if (updateBest) {
      const key = `best.${set.id}`;
      const best = store.get(key, null);
      if (!best || s > best.s) store.set(key, { ...result, at: Date.now() });
    }
    store.log({ set: set.id, grade: book.grade, lesson: lesson.lesson, s, n, ok, mode, ...(self ? { self: true } : {}) });
  }

  function saveWorksheet(book, lesson, state, mode) {
    const questions = state.groups.flatMap(group => group.questions);
    const { set } = state;
    const key = `wrong.${set.id}`;
    const wrong = new Set(store.get(key, []));
    for (const question of questions) {
      if (question.correct) wrong.delete(question.key);
      else wrong.add(question.key);
    }
    store.set(key, [...wrong]);
    saveScore(book, lesson, set, score(questions), mode, questions.some(question => question.self), mode === "set");
    return { set, keys: questions.filter(question => !question.correct).map(question => question.key) };
  }

  function quizQuestions(words) {
    const order = shuffled(words);
    const firstEnglish = Math.random() < 0.5;
    return Array.from({ length: 10 }, (_, i) => {
      const word = order[i % order.length];
      const from = (i % 2 === 0) === firstEnglish ? "en" : "ko";
      const to = from === "en" ? "ko" : "en";
      const answer = word[to];
      const alternatives = new Set(words.filter(other => other[from] === word[from]).map(other => other[to]));
      const distractors = shuffled([...new Set(words.map(other => other[to]))]).filter(value => !alternatives.has(value));
      const options = shuffled([answer, ...distractors.slice(0, 3)]);
      return { prompt: word[from], from, options, answer };
    });
  }

  function deckBlock(block, book, lesson, state, deckOnly) {
    const card = element("section", "panel deck-block");
    const top = element("div", "script-heading");
    top.append(element("h2", "", "단어 카드"));
    card.append(top);
    const words = block.words.filter(word => word.en && word.ko);
    if (!words.length) {
      card.append(element("p", "muted", "아직 연습할 단어가 없어요."));
      return card;
    }
    const key = `deck.${state.set.id}`;
    const known = new Set(store.get(key, []));
    let index = 0;
    let flipped = false;
    const counter = element("span", "deck-counter");
    const face = button("", () => { flipped = !flipped; paint(); }, "flashcard");
    const audio = button("🔊 발음 듣기", () => speak([{ text: words[index].en }]));
    audio.dataset.tts = "";
    const tray = element("div", "deck-actions");
    const mark = button("알아요 ✓", () => advance(true), "lime");
    const repeat = button("다시 볼래요", () => advance(false), "outline");
    const previous = button("← 이전", () => step(-1));
    const next = button("다음 →", () => step(1));
    const quizArea = element("div", "quiz-area");
    const start = button("단어 퀴즈 →", startQuiz, "primary");
    function paint() {
      const word = words[index];
      counter.textContent = `${index + 1}/${words.length} · 알아요 ${words.filter(entry => known.has(entry.en)).length}개`;
      face.classList.toggle("flipped", flipped);
      const label = element("span", "flash-label", flipped ? "우리말 뜻" : "영어 단어");
      const text = element("strong", "", flipped ? word.ko : word.en);
      text.lang = flipped ? "ko" : "en";
      face.replaceChildren(label, text, element("span", "flash-help", flipped ? "눌러서 영어 보기" : "눌러서 뜻 보기"));
      press(face, flipped);
    }
    function step(delta) {
      index = (index + delta + words.length) % words.length;
      flipped = false;
      stopSpeech();
      paint();
    }
    function advance(isKnown) {
      if (isKnown) known.add(words[index].en);
      else known.delete(words[index].en);
      store.set(key, [...known]);
      step(1);
    }
    function startQuiz() {
      start.hidden = true;
      const questions = quizQuestions(words);
      const results = [];
      function showQuestion(i) {
        const question = questions[i];
        const label = element("p", "muted", `단어 퀴즈 · ${i + 1}/${questions.length} · ${question.from === "en" ? "우리말 뜻 고르기" : "영어 단어 고르기"}`);
        const prompt = element("h3", "quiz-prompt", question.prompt);
        prompt.lang = question.from;
        const selection = choices(question.options, question.options);
        const warn = element("p", "muted", "");
        warn.setAttribute("role", "status");
        const proceed = button(i + 1 === questions.length ? "퀴즈 결과 보기" : "다음 문제 →", () => {
          const answer = selection.value();
          if (answer === undefined) {
            warn.textContent = "답을 하나 골라 주세요.";
            return;
          }
          results.push({ correct: answer === question.answer, question, answer });
          if (i + 1 < questions.length) showQuestion(i + 1);
          else showQuizResult();
        }, "primary");
        quizArea.replaceChildren(label, prompt, selection.row, warn, proceed);
        focus(prompt);
        quizArea.scrollIntoView({ block: "nearest" });
      }
      function showQuizResult() {
        const result = score(results);
        saveScore(book, lesson, state.set, result, "set", false, deckOnly);
        const summary = resultCard(result);
        const missed = results.filter(entry => !entry.correct);
        if (missed.length) {
          const list = element("ul", "quiz-missed");
          for (const { question } of missed) list.append(element("li", "", `${question.prompt} → ${question.answer}`));
          summary.append(list);
        }
        const actions = element("div", "result-actions");
        actions.append(button("단어 퀴즈 다시 풀기", startQuiz, "outline"),
          link("단원으로", lessonPath(book.grade, lesson.lesson)));
        summary.append(actions);
        if (deckOnly) addSkipped(summary, state.set.skipped?.length || 0);
        quizArea.replaceChildren(summary);
        focus(summary.querySelector("h2"));
        summary.scrollIntoView({ block: "nearest" });
      }
      showQuestion(0);
    }
    top.append(counter);
    tray.append(previous, repeat, mark, next);
    const footer = element("div", "deck-footer");
    footer.append(audio, start);
    card.append(face, tray, footer, quizArea);
    paint();
    return card;
  }

  function isDeckOnly(set) {
    return set.blocks.some(block => block.type === "deck") && !set.blocks.some(block => block.type === "group");
  }

  function renderBlocks(state, book, lesson, update) {
    const container = element("div", "blocks");
    const { set, keys } = state;
    const blocks = set.blocks.map((block, index) => ({ block, index }));
    const selectedGroups = new Set(blocks.filter(({ block, index }) => block.type === "group"
      && (!keys || block.items.some((_, i) => keys.has(`${index}.${i}`)))));
    const refs = new Set([...selectedGroups].map(({ block }) => block.ref).filter(Boolean));
    const visible = blocks.filter(entry => {
      const { block } = entry;
      if (block.type === "group") return selectedGroups.has(entry);
      return !keys || block.type === "note" || refs.has(block.id);
    });
    const passages = new Map(blocks.filter(({ block }) => block.type === "passage").map(({ block }) => [block.id, block]));
    const scripts = new Map(blocks.filter(({ block }) => block.type === "script").map(({ block }) => [block.id, block]));
    const deckOnly = isDeckOnly(set);
    let passageGroup;
    let previous;
    for (let i = 0; i < visible.length; i++) {
      const { block, index } = visible[i];
      const next = visible[i + 1]?.block;
      if (block.type === "passage" && next?.type === "group" && next.ref === block.id) {
        passageGroup = null;
        continue;
      }
      if (block.type === "group") {
        const group = groupView(block, index, state, update);
        if (passages.has(block.ref)) {
          if (passageGroup?.id !== block.ref) {
            const layout = element("div", "reading-layout");
            const groups = element("div", "blocks");
            layout.append(passageBlock(passages.get(block.ref)), groups);
            passageGroup = { id: block.ref, groups };
            container.append(layout);
          }
          passageGroup.groups.append(group);
        } else {
          const script = scripts.get(block.ref);
          if (script && previous?.id !== block.ref) {
            const playback = element("div", "group-playback");
            playback.append(soundButton("▶ 전체 듣기", scriptPieces(script.lines), "outline"));
            const lineRow = lineButtons(script, state);
            if (lineRow) playback.append(lineRow);
            group.insertBefore(playback, group.children[1]);
          }
          container.append(group);
          passageGroup = null;
        }
      } else {
        let card;
        if (block.type === "note") card = noteBlock(block);
        if (block.type === "passage") card = passageBlock(block);
        if (block.type === "script") card = scriptBlock(block, state);
        if (block.type === "deck") card = deckBlock(block, book, lesson, state, deckOnly);
        if (!card) continue;
        container.append(card);
        passageGroup = null;
      }
      previous = block;
    }
    return container;
  }

  function usesAudio({ set }) {
    return set.blocks.some(block => ["passage", "deck", "script"].includes(block.type)
      || (block.type === "group" && block.items.some(item => item.t === "blank" && item.sp)));
  }

  function resultCard(result) {
    const card = element("section", "panel result-card");
    const title = element("h2", "", result.n ? "학습 결과" : "활동을 마쳤어요");
    card.append(title);
    if (result.n) {
      const mark = element("div", "result-score");
      mark.append(element("strong", "", result.s), element("span", "", "점"));
      card.append(mark, stars(result.stars), element("p", "result-count", `${result.n}문항 중 ${result.ok}문항 정답`));
    }
    const message = !result.n ? "오늘의 활동을 끝까지 해냈어요."
      : result.ok === result.n ? "모든 문항을 정확하게 풀었어요!"
      : result.ok > 0 ? `${result.ok}문항의 답을 정확하게 찾았어요.` : "끝까지 풀고 정답을 확인했어요.";
    card.append(element("p", "", message));
    if (result.n && result.stars === 3) {
      const confetti = element("div", "celebration");
      confetti.setAttribute("aria-hidden", "true");
      confetti.append(...Array.from({ length: 7 }, () => element("i")));
      card.append(confetti);
    }
    return card;
  }

  function addSkipped(card, count) {
    if (count) card.append(element("p", "muted skipped", `그림이 필요한 문제 ${count}개는 종이 워크시트로 풀어요.`));
  }

  function renderSession(book, lesson, entries, mode, isReview) {
    const page = element("div", "worksheet-page");
    const path = lessonPath(book.grade, lesson.lesson);
    page.append(link("← 단원으로", path));
    const header = element("div", "worksheet-header");
    unitTheme(header, lesson.lesson);
    const first = entries[0]?.set;
    const title = isReview ? "오답 다시 풀기" : mode === "retry" ? "틀린 문항 다시 풀기" : setLabel(first);
    header.append(element("div", "eyebrow", `${book.label} · Lesson ${lesson.lesson} · ${lesson.title}`),
      element("h1", "", title));
    if (!isReview && first.title) header.append(element("p", "", first.title));
    if (!isReview && levelNames[first.level]) header.append(element("span", `chip level-${first.level}`, levelNames[first.level]));
    page.append(header);
    if (!entries.length) {
      page.append(emptyCard("다시 풀 오답이 없어요", "새로운 워크시트에 도전해 볼까요?"), link("단원으로 →", path, "primary"));
      showView(page);
      return;
    }
    if (entries.some(usesAudio)) page.append(audioSettings());
    const states = entries.map(entry => ({
      set: entry.set, keys: entry.keys ? new Set(entry.keys) : null, groups: [], transcripts: [], lineRows: []
    }));
    const actions = element("div", "session-actions");
    const status = element("span", "muted session-status");
    status.setAttribute("role", "status");
    function update() {
      for (const state of states) {
        const done = state.groups.length > 0 && state.groups.every(group => group.done);
        for (const { message, script } of state.transcripts) {
          message.hidden = done;
          script.hidden = !done;
        }
        for (const row of state.lineRows) row.hidden = !done;
      }
      const groups = states.flatMap(state => state.groups);
      status.textContent = groups.length ? `묶음 채점 ${groups.filter(group => group.done).length}/${groups.length}` : "";
    }
    const stack = element("div", "worksheet-stack");
    for (const state of states) {
      const bundle = element("section", "worksheet-bundle");
      if (isReview) {
        const head = element("div", "review-set-head");
        head.append(element("h2", "", setLabel(state.set)));
        if (state.set.title) head.append(element("p", "muted", state.set.title));
        bundle.append(head);
      }
      bundle.append(renderBlocks(state, book, lesson, update));
      stack.append(bundle);
    }
    page.append(stack);
    const groups = states.flatMap(state => state.groups);
    const deckOnly = mode === "set" && states.length === 1 && isDeckOnly(states[0].set);
    prepareVoices(wantedLines.splice(0));
    update();
    if (!deckOnly) {
      const resultButton = button("결과 보기 →", () => {
        const pending = groups.find(group => !group.done);
        if (pending) {
          status.textContent = "아직 채점하지 않은 묶음이 있어요.";
          focus(pending.heading);
          pending.group.scrollIntoView({ block: "start" });
          return;
        }
        const questions = groups.flatMap(group => group.questions);
        for (const question of questions) {
          if (question.override) question.override.disabled = true;
        }
        const missed = states.map(state => saveWorksheet(book, lesson, state, mode)).filter(entry => entry.keys.length);
        const result = resultCard(score(questions));
        const options = element("div", "result-actions");
        if (missed.length) {
          const count = missed.reduce((total, entry) => total + entry.keys.length, 0);
          options.append(button(`틀린 문항 다시 풀기 · ${count}문항`, () => {
            stopSpeech();
            renderSession(book, lesson, missed, "retry", isReview);
          }, "primary"));
        }
        options.append(link("단원으로 →", path, missed.length ? "outline" : "primary"));
        result.append(options);
        addSkipped(result, states.reduce((count, state) => count + (state.set.skipped?.length || 0), 0));
        actions.replaceWith(result);
        focus(result.querySelector("h2"));
        result.scrollIntoView({ block: "start" });
      }, "primary");
      actions.append(status, resultButton);
      page.append(actions);
    }
    showView(page);
  }

  async function start() {
    try {
      await window.LL_READY;
    } catch {
      // Let the lesson loader handle unavailable data if optional startup fails.
    }
    store = window.LL_STORE || storageFallback();
    synth?.addEventListener("voiceschanged", refreshSpeechUI);
    document.querySelector(".skip-link")?.addEventListener("click", event => {
      event.preventDefault();
      focus(host);
      host.scrollIntoView({ block: "start" });
    });
    window.addEventListener("hashchange", navigate);
    await navigate();
  }

  start();
})();
