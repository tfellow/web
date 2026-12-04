(() => {
  "use strict";

  const TD = { day: koreaToday(), entry: null, onDay: [], makeQuiz };
  window.TD = TD;

  const SEASONS = {
    "01-05": ["Minor Cold", "소한", "Around this time, the days get very cold.", "이 무렵에는 날씨가 아주 추워져요."],
    "01-20": ["Major Cold", "대한", "Around this time, winter is often very cold.", "이 무렵에는 겨울 추위가 한창이에요."],
    "02-04": ["Start of Spring", "입춘", "Around this time, the traditional spring begins.", "이 무렵에는 절기상 봄이 시작돼요."],
    "02-19": ["Rain Water", "우수", "Around this time, snow starts to turn to rain.", "이 무렵부터 눈이 비로 바뀌기 시작해요."],
    "03-05": ["Awakening of Insects", "경칩", "Around this time, insects start to wake up.", "이 무렵에는 벌레들이 깨어나기 시작해요."],
    "03-20": ["Spring Equinox", "춘분", "Around this time, day and night are about the same length.", "이 무렵에는 낮과 밤의 길이가 비슷해요."],
    "04-05": ["Clear and Bright", "청명", "Around this time, spring skies are often clear.", "이 무렵에는 봄 하늘이 맑은 날이 많아요."],
    "04-20": ["Grain Rain", "곡우", "Around this time, spring rain helps crops grow.", "이 무렵에는 봄비가 농작물이 자라도록 도와줘요."],
    "05-05": ["Start of Summer", "입하", "Around this time, the traditional summer begins.", "이 무렵에는 절기상 여름이 시작돼요."],
    "05-21": ["Small Fullness", "소만", "Around this time, grains begin to fill out.", "이 무렵에는 곡식의 낟알이 차기 시작해요."],
    "06-06": ["Grain in Ear", "망종", "Around this time, farmers plant rice.", "이 무렵에는 농부들이 모를 심어요."],
    "06-21": ["Summer Solstice", "하지", "Around this time, we get the longest day of the year.", "이 무렵에는 일 년 중 낮이 가장 길어요."],
    "07-07": ["Minor Heat", "소서", "Around this time, summer really starts to heat up.", "이 무렵에는 본격적인 여름 더위가 찾아와요."],
    "07-23": ["Major Heat", "대서", "Around this time, summer is often very hot.", "이 무렵에는 여름 더위가 한창이에요."],
    "08-07": ["Start of Autumn", "입추", "Around this time, the traditional autumn begins.", "이 무렵에는 절기상 가을이 시작돼요."],
    "08-23": ["End of Heat", "처서", "Around this time, the summer heat starts to ease.", "이 무렵에는 여름 더위가 한풀 꺾여요."],
    "09-08": ["White Dew", "백로", "Around this time, you may see drops of water on grass in the morning.", "이 무렵에는 아침에 풀잎에 이슬이 맺혀요."],
    "09-23": ["Autumn Equinox", "추분", "Around this time, day and night are about the same length.", "이 무렵에는 낮과 밤의 길이가 비슷해요."],
    "10-08": ["Cold Dew", "한로", "Around this time, the mornings get colder.", "이 무렵에는 아침이 더 쌀쌀해져요."],
    "10-23": ["First Frost", "상강", "Around this time, frost may appear on the ground.", "이 무렵에는 땅에 서리가 내리기도 해요."],
    "11-07": ["Start of Winter", "입동", "Around this time, the traditional winter begins.", "이 무렵에는 절기상 겨울이 시작돼요."],
    "11-22": ["Minor Snow", "소설", "Around this time, some places see their first snow.", "이 무렵에는 첫눈이 오는 곳도 있어요."],
    "12-07": ["Major Snow", "대설", "Around this time, snow can become more common.", "이 무렵에는 눈이 더 자주 내리기도 해요."],
    "12-22": ["Winter Solstice", "동지", "Around this time, we get the shortest day of the year.", "이 무렵에는 일 년 중 낮이 가장 짧아요."]
  };

  const $ = (id) => document.getElementById(id);
  const cards = $("cards");
  const monthCache = new Map();
  const englishDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric", timeZone: "UTC"
  });
  const koreanDate = new Intl.DateTimeFormat("ko-KR", {
    weekday: "long", month: "long", day: "numeric", timeZone: "UTC"
  });
  const speechAvailable = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let renderVersion = 0;
  let globalKorean = false;

  try {
    globalKorean = localStorage.getItem("td_ko") === "1";
  } catch {
    // 저장소를 쓸 수 없어도 토글은 동작해요.
  }

  function koreaToday() {
    const parts = new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts();
    const part = (type) => parts.find((item) => item.type === type).value;
    return `${part("year").padStart(4, "0")}-${part("month")}-${part("day")}`;
  }

  function parseDay(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return null;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
      ? date : null;
  }

  function shiftDay(day, offset) {
    const date = parseDay(day);
    date.setUTCDate(date.getUTCDate() + offset);
    const value = date.toISOString().split("T")[0];
    return parseDay(value) ? value : null;
  }

  function go(day) {
    if (!day) return;
    const hash = `#/${day}`;
    if (location.hash === hash) void render(day);
    else location.hash = hash;
  }

  function route() {
    // 교사 경로는 연결 스크립트가 처리해요.
    if (location.hash === "#/teacher") {
      if (renderVersion === 0) void render(koreaToday());
      return;
    }
    const requested = location.hash.slice(2);
    const day = location.hash.startsWith("#/") && parseDay(requested)
      ? requested : koreaToday();
    void render(day);
  }

  function getMonth(month) {
    if (!monthCache.has(month)) {
      const request = fetch(`data/${month}.json?v=2`).then((response) => {
        if (response.status === 404) return {};
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      }).catch((error) => {
        monthCache.delete(month);
        throw error;
      });
      monthCache.set(month, request);
    }
    return monthCache.get(month);
  }

  async function render(day) {
    const version = ++renderVersion;
    const date = parseDay(day);
    const today = koreaToday();
    const isToday = day === today;
    if (speechAvailable) window.speechSynthesis.cancel();

    $("dateEn").dateTime = day;
    $("dateEn").textContent = englishDate.format(date);
    $("dateKo").textContent = koreanDate.format(date);
    $("datePicker").value = day;
    $("previous").disabled = !shiftDay(day, -1);
    $("next").disabled = !shiftDay(day, 1);
    if (isToday) $("today").setAttribute("aria-current", "date");
    else $("today").removeAttribute("aria-current");
    $("returnToday").hidden = isToday;
    $("returnToday").textContent = `Today is ${englishDate.format(parseDay(today))}`;

    cards.replaceChildren();
    cards.setAttribute("aria-busy", "true");
    $("status").textContent = "Loading…";

    let entry = null;
    let loadFailed = false;
    try {
      const monthData = await getMonth(day.slice(5, 7));
      entry = monthData?.[day.slice(5)] ?? null;
    } catch {
      loadFailed = true;
    }
    // 날짜를 빠르게 바꿔도 마지막 선택만 그려요.
    if (version !== renderVersion) return;

    TD.day = day;
    TD.entry = entry;
    const content = document.createDocumentFragment();
    if (loadFailed) {
      const retry = button("Try again", () => void render(day));
      retry.className = "answer-button";
      addCard(content, "🌤️", "Couldn’t load this day", [
        paragraph("Please check your connection."),
        retry
      ], "Couldn’t load this day. Please check your connection.");
    } else if (!entry) {
      addCard(content, "🌱", "Coming soon", [
        paragraph("We’re getting this day ready. Try another date!")
      ], "Coming soon. We’re getting this day ready. Try another date!");
    }
    renderCards(content, entry ?? {}, SEASONS[day.slice(5)]);
    cards.replaceChildren(content);
    cards.setAttribute("aria-busy", "false");
    $("status").textContent = "";
    applyGlobalKorean();

    for (const callback of [...TD.onDay]) {
      if (typeof callback !== "function") continue;
      try {
        Promise.resolve(callback(day, entry, isToday)).catch(reportExtensionError);
      } catch (error) {
        reportExtensionError(error);
      }
    }

    function reportExtensionError() {
      if (version === renderVersion) $("status").textContent = "Some extras couldn’t load.";
    }
  }

  // 데이터는 텍스트 노드로 넣고 출처 주소는 HTTP(S)만 허용해요.
  function element(tag, value, className) {
    const node = document.createElement(tag);
    if (value != null) node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function paragraph(value, className) {
    return value == null || value === "" ? null : element("p", value, className);
  }

  function korean(value, prefix = "") {
    if (typeof value !== "string" || !value.trim()) return null;
    const node = paragraph(prefix + value, "ko");
    node.lang = "ko";
    return node;
  }

  function append(parent, children) {
    parent.append(...children.filter((child) => child != null));
  }

  function button(label, action) {
    const node = element("button", label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  // 기기에 있는 영어 음성 중 가장 자연스러운 것을 골라요 (자연 음성 > 구글 > 온라인 > 그 밖의 미국 영어)
  function bestVoice(list) {
    const score = (v) => {
      const n = v.name || "", l = (v.lang || "").replace("_", "-");
      if (!/^en(-|$)/i.test(l)) return -1;
      let s = /^en-US$/i.test(l) ? 20 : /^en-(GB|AU|CA)$/i.test(l) ? 10 : 5;
      if (/natural|neural/i.test(n)) s += 100;                    // Edge·Windows 자연 음성 (Aria, Jenny, Ava…)
      if (/google/i.test(n)) s += 60;                             // Chrome의 Google US English
      if (/enhanced|premium|siri/i.test(n)) s += 60;               // iPhone·Mac 고급 음성
      if (/samantha|ava|allison|aria|jenny|guy|zira/i.test(n)) s += 15;
      if (v.localService === false) s += 10;                      // 온라인 음성이 대체로 더 자연스러워요
      if (/david|mark|espeak|compact/i.test(n)) s -= 20;           // 기계음 같은 옛 음성
      return s;
    };
    return list.map((v) => [score(v), v]).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0])[0]?.[1] || null;
  }
  if ("speechSynthesis" in window) speechSynthesis.getVoices();  // 음성 목록을 미리 불러요

  // 연도(1000~2099)를 영어 글자로 바꿔요. 음성마다 숫자 읽는 법이 달라서 "nineteen ninety-eight"처럼 맞춰요.
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
    "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function twoDigits(n) {
    return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  }
  function yearWords(y) {
    if (y >= 2000 && y <= 2009) return "two thousand" + (y % 10 ? " " + ONES[y % 10] : "");
    const hi = Math.floor(y / 100), lo = y % 100;
    if (lo === 0) return twoDigits(hi) + " hundred";
    return twoDigits(hi) + " " + (lo < 10 ? "oh " + ONES[lo] : twoDigits(lo));
  }
  function spokenYears(text) {
    // 쉼표가 없는 네 자리 수만 (2,000 같은 수량은 그대로), 단위가 붙은 수(1500 meters)는 그대로
    return String(text).replace(/(^|[^\d,.])(1\d{3}|20\d{2})(?![\d,.]\d)(?!\s*(?:meters?|km|kilometers?|people|years?|dollars?|won|kg|miles?|feet|degrees?))/gi,
      (m, pre, y) => pre + yearWords(Number(y)));
  }

  function speak(value) {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenYears(value));
    utterance.lang = "en-US";
    utterance.rate = voicePrefs().rate;
    const voice = chosenVoice();
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  }

  function addCard(parent, icon, title, children, speech) {
    const card = element("article", null, "card");
    const header = element("header", null, "card-header");
    const heading = element("h2");
    const emoji = element("span", icon);
    emoji.setAttribute("aria-hidden", "true");
    heading.append(emoji, ` ${title}`);
    const actions = element("div", null, "card-actions");
    const toggle = button("🇰🇷", () => setCardKorean(card, toggle, card.dataset.ko !== "true"));
    toggle.className = "card-ko";
    toggle.setAttribute("aria-label", `Korean translation for ${title}`);
    setCardKorean(card, toggle, globalKorean);
    actions.append(toggle);

    if (speechAvailable) {
      const audio = button("🔊", () => {
        const value = typeof speech === "function" ? speech() : speech;
        if (value) speak(value);
      });
      audio.setAttribute("aria-label", `Listen to ${title}`);
      actions.append(audio);
    }

    const body = element("div", null, "card-body");
    append(body, children);
    header.append(heading, actions);
    card.append(header, body);
    parent.append(card);
  }

  function setCardKorean(card, toggle, visible) {
    card.dataset.ko = String(visible);
    toggle.setAttribute("aria-pressed", String(visible));
  }

  function applyGlobalKorean() {
    document.body.classList.toggle("show-ko", globalKorean);
    $("allKo").setAttribute("aria-pressed", String(globalKorean));
    cards.querySelectorAll(".card-ko").forEach((toggle) => {
      setCardKorean(toggle.closest(".card"), toggle, globalKorean);
    });
  }

  function sourceLink(value) {
    if (!value) return null;
    try {
      const url = new URL(value);
      if (!["https:", "http:"].includes(url.protocol)) return null;
      const link = element("a", "Wikipedia", "source");
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener";
      return link;
    } catch {
      return null;
    }
  }

  function joinSpeech(parts) {
    return parts.filter((part) => part != null && part !== "").join(" ");
  }

  function addRecords(parent, icon, title, records) {
    if (!Array.isArray(records) || !records.length) return;
    const list = element("ul", null, "records");
    for (const record of records) {
      const item = element("li");
      append(item, [
        paragraph(record.name, "lead"),
        record.year == null ? null : element("span", record.year, "badge"),
        paragraph(record.en),
        korean(record.ko),
        sourceLink(record.wiki)
      ]);
      list.append(item);
    }
    addCard(parent, icon, title, [list],
      joinSpeech(records.map(({ name, year, en }) => joinSpeech([name, year, en]))));
  }

  function highlightedExample(example, word) {
    if (!example || !word) return paragraph(example);
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const matches = example.matchAll(new RegExp(`\\b${escaped}\\b`, "gi"));
    const node = element("p");
    let end = 0;
    for (const match of matches) {
      node.append(example.slice(end, match.index), element("mark", match[0]));
      end = match.index + match[0].length;
    }
    node.append(example.slice(end));
    return node;
  }

  function renderCards(parent, data, season) {
    const { quote, proverb, history, born, day, word, idiom, question, fact, riddle } = data;
    if (quote) {
      addCard(parent, "💬", "Quote of the Day", [
        paragraph(quote.en, "lead"), paragraph(quote.who, "meta"), korean(quote.ko)
      ], joinSpeech([quote.en, quote.who]));
    }
    if (proverb) {
      addCard(parent, "🤝", "Proverb of the Day", [
        paragraph(proverb.en, "lead"), paragraph(proverb.meaning),
        korean(proverb.ko), korean(proverb.ko_like, "Like: ")
      ], joinSpeech([proverb.en, proverb.meaning]));
    }
    addRecords(parent, "📜", "On This Day", history);
    addRecords(parent, "🎂", "Born on This Day", born);
    if (day) {
      addCard(parent, "🎉", "Special Day", [
        paragraph(day.name, "lead"), korean(day.ko_name), paragraph(day.en), korean(day.ko)
      ], joinSpeech([day.name, day.en]));
    }
    if (season) {
      const [name, nameKo, sentence, sentenceKo] = season;
      const heading = paragraph(name, "lead");
      const label = element("span", ` (${nameKo})`, "ko");
      label.lang = "ko";
      heading.append(label);
      addCard(parent, "🍃", "Season", [
        heading, paragraph(sentence), korean(sentenceKo)
      ], joinSpeech([name, sentence]));
    }
    if (word) {
      addCard(parent, "📖", "Word of the Day", [
        paragraph(word.word, "word"), paragraph(word.pos, "meta"), paragraph(word.def),
        korean(word.ko), highlightedExample(word.ex, word.word), korean(word.ex_ko)
      ], joinSpeech([word.word, word.pos, word.def, word.ex]));
    }
    if (idiom) {
      addCard(parent, "🧩", "Idiom of the Day", [
        paragraph(idiom.en, "lead"), paragraph(idiom.def), korean(idiom.ko),
        paragraph(idiom.ex), korean(idiom.ex_ko)
      ], joinSpeech([idiom.en, idiom.def, idiom.ex]));
    }
    if (question) {
      addCard(parent, "🎤", "Question of the Day", [
        paragraph(question.en, "lead"), korean(question.ko)
      ], question.en);
    }
    if (fact) {
      addCard(parent, "💡", "Fun Fact", [paragraph(fact.en), korean(fact.ko)], fact.en);
    }
    if (riddle) {
      const answer = element("div", null, "answer");
      answer.id = "riddleAnswer";
      answer.hidden = true;
      append(answer, [paragraph(riddle.a, "lead"), korean(riddle.a_ko)]);
      const reveal = button("Show answer", () => {
        answer.hidden = !answer.hidden;
        reveal.textContent = answer.hidden ? "Show answer" : "Hide answer";
        reveal.setAttribute("aria-expanded", String(!answer.hidden));
      });
      reveal.className = "answer-button";
      reveal.setAttribute("aria-controls", answer.id);
      reveal.setAttribute("aria-expanded", "false");
      addCard(parent, "❓", "Riddle", [
        paragraph(riddle.q), korean(riddle.q_ko), reveal, answer
      ], () => joinSpeech([riddle.q, answer.hidden ? "" : riddle.a]));
    }
  }

  // 날짜별 난수로 문제 순서와 보기 순서를 고정해요.
  function randomFor(day) {
    let state = 2166136261;
    for (const character of day) {
      state = Math.imul(state ^ character.charCodeAt(0), 16777619) >>> 0;
    }
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function shuffle(items, random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function makeQuiz(entry, monthData) {
    if (!entry) return [];
    const rows = Object.entries(monthData ?? {}).sort(([a], [b]) => a.localeCompare(b));
    const entryKey = rows.find(([, value]) => value === entry)?.[0];
    const day = entryKey && entryKey !== TD.day.slice(5)
      ? `${TD.day.slice(0, 4)}-${entryKey}` : TD.day;
    const others = rows.filter(([key, value]) => value && value !== entry && key !== day.slice(5))
      .map(([, value]) => value);
    const random = randomFor(day);
    const { word, history, quote, idiom, riddle } = entry;
    const questions = [];

    function add(q, correct, pool, ko = "", rank = () => 0) {
      if (typeof correct !== "string" || !correct.trim()) return;
      correct = correct.trim();
      const seen = new Set([correct.toLowerCase()]);
      const unique = [];
      for (const value of pool) {
        if (typeof value !== "string" || !value.trim()) continue;
        const choice = value.trim();
        const key = choice.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        unique.push(choice);
      }
      // 자료가 적으면 네 보기를 만들 수 있는 유형만 사용해요.
      if (unique.length < 3) return;
      const wrong = shuffle(unique, random).sort((a, b) => rank(a) - rank(b)).slice(0, 3);
      const choices = shuffle([correct, ...wrong], random);
      questions.push({ q, choices, answer: choices.indexOf(correct), ko: ko || "" });
    }

    if (word?.word) {
      add(`What does '${word.word}' mean?`, word.def,
        others.filter((row) => row.word?.word?.toLowerCase() !== word.word.toLowerCase())
          .map((row) => row.word?.def),
        `'${word.word}'은(는) 무슨 뜻인가요?`);
    }

    const event = history?.[0];
    const year = Number(event?.year);
    if (event?.en && Number.isInteger(year) && year > 0) {
      const nearby = [];
      for (let offset = 3; offset <= 40; offset++) {
        if (year > offset) nearby.push(String(year - offset));
        nearby.push(String(year + offset));
      }
      add(`When did this happen? ${event.en}`, String(year), nearby,
        joinSpeech(["이 일은 몇 년에 일어났나요?", event.ko]));
    }

    if (quote?.en) {
      const words = [...quote.en.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)];
      const letters = (value) => value.replace(/[^A-Za-z]/g, "").length;
      const longest = words.reduce((best, match) =>
        letters(match[0]) > (best ? letters(best[0]) : 3) ? match : best, null);
      if (longest) {
        const [correct] = longest;
        const distance = (value) => Math.abs(letters(value) - letters(correct));
        const pool = others.flatMap((row) => row.quote?.en?.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? [])
          .filter((value) => letters(value) >= 4 && distance(value) <= 3);
        const blank = quote.en.slice(0, longest.index) + "_____" +
          quote.en.slice(longest.index + correct.length);
        add(blank, correct, pool, "빈칸에 들어갈 단어를 고르세요.", distance);
      }
    }

    if (idiom?.en) {
      add(`What does '${idiom.en}' mean?`, idiom.def,
        others.filter((row) => row.idiom?.en?.toLowerCase() !== idiom.en.toLowerCase())
          .map((row) => row.idiom?.def),
        `'${idiom.en}'은(는) 무슨 뜻인가요?`);
    }

    if (riddle?.q) {
      add(`Riddle: ${riddle.q}`, riddle.a, others.map((row) => row.riddle?.a), riddle.q_ko);
    }

    return shuffle(questions, random).slice(0, 3);
  }

  $("previous").addEventListener("click", () => go(shiftDay($("datePicker").value || TD.day, -1)));
  $("next").addEventListener("click", () => go(shiftDay($("datePicker").value || TD.day, 1)));
  $("today").addEventListener("click", () => go(koreaToday()));
  $("returnToday").addEventListener("click", () => go(koreaToday()));
  $("datePicker").addEventListener("change", (event) => {
    const value = event.currentTarget.value;
    if (parseDay(value)) go(value);
    else event.currentTarget.value = $("dateEn").dateTime;
  });
  $("allKo").addEventListener("click", () => {
    globalKorean = !globalKorean;
    applyGlobalKorean();
    try {
      localStorage.setItem("td_ko", globalKorean ? "1" : "0");
    } catch {
      // 현재 화면에서는 선택을 유지해요.
    }
  });

  // ---------- 음성 고르기 (이 기기에 기억) ----------
  function voicePrefs() {
    try { return Object.assign({ uri: "", rate: 0.9 }, JSON.parse(localStorage.getItem("td_voice") || "{}")); }
    catch { return { uri: "", rate: 0.9 }; }
  }
  function saveVoicePrefs(p) { try { localStorage.setItem("td_voice", JSON.stringify(p)); } catch { /* 화면에서만 유지 */ } }
  function englishVoices() {
    return window.speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang || ""));
  }
  function chosenVoice() {
    const list = window.speechSynthesis.getVoices(), uri = voicePrefs().uri;
    return (uri && list.find((v) => v.voiceURI === uri)) || bestVoice(list);
  }
  function drawVoicePanel() {
    const panel = $("voicePanel");
    if (!panel || panel.hidden) return;
    const p = voicePrefs(), list = englishVoices(), auto = bestVoice(window.speechSynthesis.getVoices());
    const opt = (v) => `<option value="${escapeHtml(v.voiceURI)}"${v.voiceURI === p.uri ? " selected" : ""}>${escapeHtml(v.name)} (${escapeHtml(v.lang)})${v === auto ? " ★" : ""}</option>`;
    panel.innerHTML = list.length
      ? `<label class="voice-row"><span>음성 <small>Voice</small></span>
          <select id="voiceSel"><option value="">자동 (추천${auto ? ": " + escapeHtml(auto.name) : ""})</option>${list.map(opt).join("")}</select></label>
         <label class="voice-row"><span>빠르기 <small>Speed</small></span>
          <select id="voiceRate">${[[0.7, "아주 느리게"], [0.8, "느리게"], [0.9, "보통"], [1, "빠르게"]].map(([r, l]) => `<option value="${r}"${r === p.rate ? " selected" : ""}>${l}</option>`).join("")}</select></label>
         <div class="voice-row"><button type="button" id="voiceTry">▶ 들어 보기</button><button type="button" id="voiceClose">닫기</button></div>
         <p class="voice-note">이 기기에 있는 영어 음성이에요. ★ 표시가 자동으로 고른 음성이고, 고른 음성은 이 기기에 기억돼요.</p>`
      : `<p class="voice-note">이 기기에는 영어 음성이 없어요. 기기 설정의 "텍스트 음성 변환"에서 영어 음성을 설치해 주세요.</p><button type="button" id="voiceClose">닫기</button>`;
    const sel = $("voiceSel"), rate = $("voiceRate");
    if (sel) sel.onchange = () => { const q = voicePrefs(); q.uri = sel.value; saveVoicePrefs(q); };
    if (rate) rate.onchange = () => { const q = voicePrefs(); q.rate = Number(rate.value); saveVoicePrefs(q); };
    if ($("voiceTry")) $("voiceTry").onclick = () => speak("Hello! This is your English voice for MY Today.");
    $("voiceClose").onclick = () => { panel.hidden = true; $("voiceBtn").setAttribute("aria-expanded", "false"); };
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  if (speechAvailable && $("voiceBtn")) {
    $("voiceBtn").hidden = false;
    $("voiceBtn").addEventListener("click", () => {
      const panel = $("voicePanel");
      panel.hidden = !panel.hidden;
      $("voiceBtn").setAttribute("aria-expanded", String(!panel.hidden));
      drawVoicePanel();
    });
    window.speechSynthesis.addEventListener?.("voiceschanged", drawVoicePanel);
  }

  window.addEventListener("hashchange", route);
  applyGlobalKorean();
  route();
})();
