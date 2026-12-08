(() => {
  "use strict";

  const app = document.getElementById("app");
  const languages = { ko: window.MTF_DATA_KO, en: window.MTF_DATA_EN };
  const typeFields = ["strengths", "watch", "study", "friends", "activities", "grow"];
  const groups = { NF: "nf", NT: "nt", SJ: "sj", SP: "sp" };
  let email, name, lang, data, ui, answers, index, screen, timer;
  let showKorean = false;
  let optionButtons = [];

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Keep the current session playable. */ }
  }

  function progressKey() {
    return `mtf:v1:${email}:${lang}`;
  }

  function translationKey() {
    return `mtf:v1:${email}:en:ko`;
  }

  function updateTranslation() {
    document.documentElement.dataset.showKorean = String(showKorean);
    app.querySelectorAll(".translation-toggle").forEach(toggle => {
      toggle.setAttribute("aria-pressed", String(showKorean));
    });
  }

  function loadProgress() {
    try {
      const saved = JSON.parse(read(progressKey()));
      if (!Array.isArray(saved)) return [];
      const valid = [];
      for (const [i, pole] of saved.entries()) {
        const item = data.items[i];
        if (!item || (pole !== item.a.p && pole !== item.b.p)) break;
        valid.push(pole);
      }
      return valid;
    } catch {
      return [];
    }
  }

  function selectLanguage(language) {
    lang = language;
    data = languages[lang];
    ui = data.ui;
    showKorean = lang === "en" && read(translationKey()) === "true";
    document.documentElement.lang = lang;
    updateTranslation();
    write(`mtf:v1:${email}:lang`, lang);
    answers = loadProgress();
  }

  function el(tag, content, className) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function button(label, action, className) {
    const node = el("button", label, className);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function translate(node, korean) {
    if (lang === "en" && korean) {
      const line = el("span", korean, "translation");
      line.lang = "ko";
      node.append(line);
    }
    return node;
  }

  function uiText(tag, key, className) {
    return translate(el(tag, ui[key], className), ui.ko?.[key]);
  }

  function uiButton(key, action, className) {
    return translate(button(ui[key], action, className), ui.ko?.[key]);
  }

  function translationToggle() {
    const toggle = button("🇰🇷 한국어 번역", () => {
      showKorean = !showKorean;
      write(translationKey(), String(showKorean));
      updateTranslation();
    }, "translation-toggle");
    toggle.lang = "ko";
    toggle.setAttribute("aria-pressed", String(showKorean));
    return toggle;
  }

  function heading(tag, label) {
    const node = el(tag, label);
    node.tabIndex = -1;
    return node;
  }

  function startScreen(focus) {
    screen = "start";
    const panel = el("section", undefined, "panel start");
    if (lang === "en") panel.append(translationToggle());
    const intro = uiText("p", "intro", "intro");
    intro.tabIndex = -1;
    if (name) {
      const greeting = el("p", ui.greeting.replace("{name}", () => name), "greeting");
      panel.append(translate(greeting, ui.ko?.greeting.replace("{name}", () => name)));
    }
    panel.append(intro, uiText("p", "guide", "guide"));

    const choices = el("fieldset", undefined, "language-choices");
    choices.append(uiText("legend", "language"));
    for (const [value, label] of Object.entries(ui.languages)) {
      const choice = button(label, () => {
        selectLanguage(value);
        startScreen(value);
      }, "language-card");
      choice.lang = value;
      if (value === "en") translate(choice, ui.ko?.languages.en);
      choice.setAttribute("aria-pressed", String(lang === value));
      choices.append(choice);
      if (focus === value) choice.dataset.focus = "true";
    }

    const actions = el("div", undefined, "actions");
    if (answers.length) {
      actions.append(uiButton("continue", () => {
        index = answers.length;
        if (index === data.items.length) resultScreen();
        else questionScreen();
      }, "primary"), uiButton("restart", reset));
    } else {
      actions.append(uiButton("start", reset, "primary"));
    }
    panel.append(choices, actions);
    app.replaceChildren(panel, disclaimer());
    if (focus) (choices.querySelector("[data-focus]") || intro).focus();
  }

  function disclaimer() {
    return uiText("footer", "disclaimer", "disclaimer");
  }

  function reset() {
    clearTimeout(timer);
    timer = undefined;
    answers = [];
    index = 0;
    write(progressKey(), "[]");
    questionScreen();
  }

  function questionScreen() {
    screen = "question";
    const item = data.items[index];
    const panel = el("section", undefined, "panel question enter");
    const top = el("div", undefined, "question-top");
    const count = ui.count.replace("{current}", index + 1).replace("{total}", data.items.length);
    const progress = el("progress");
    progress.value = index + 1;
    progress.max = data.items.length;
    progress.setAttribute("aria-label", ui.progress);
    top.append(progress, el("span", count, "count"));
    const title = translate(heading("h2", item.q), item.q_ko);

    const options = el("div", undefined, "options");
    optionButtons = [item.a, item.b].map((option, position) => {
      const card = button(undefined, () => answer(position), "option");
      const key = el("span", ui.options[position], "option-key");
      key.setAttribute("aria-hidden", "true");
      const words = translate(el("span", option.t), option.ko);
      card.append(key, words);
      card.setAttribute("aria-pressed", String(answers[index] === option.p));
      options.append(card);
      return card;
    });

    const controls = el("div", undefined, "question-controls");
    const previous = uiButton("back", back);
    previous.disabled = index === 0;
    controls.append(previous);
    if (lang === "en") top.append(translationToggle());
    panel.append(top, title, options, controls);
    app.replaceChildren(panel);
    title.focus();
  }

  function answer(position) {
    if (screen !== "question" || timer !== undefined) return;
    const item = data.items[index];
    answers[index] = [item.a, item.b][position].p;
    write(progressKey(), JSON.stringify(answers));
    optionButtons.forEach((card, i) => {
      card.setAttribute("aria-pressed", String(i === position));
    });
    timer = setTimeout(() => {
      timer = undefined;
      index++;
      if (index === data.items.length) resultScreen();
      else questionScreen();
    }, 250);
  }

  function back() {
    if (screen !== "question" || timer !== undefined || index === 0) return;
    index--;
    questionScreen();
  }

  function typeClass(code) {
    const group = code[1] === "N" ? code.slice(1, 3) : code[1] + code[3];
    return groups[group];
  }

  function typeCard(code) {
    const type = data.types[code];
    const card = el("section", undefined, `type-card ${typeClass(code)}`);
    const badge = el("p", undefined, "type-badge");
    const emoji = el("span", type.emoji);
    emoji.setAttribute("aria-hidden", "true");
    badge.append(emoji, el("strong", code));
    const title = translate(heading("h2", type.nick), type.nick_ko);
    card.append(badge, title, translate(el("p", type.summary, "summary"), type.summary_ko));
    return card;
  }

  function details(code) {
    const type = data.types[code];
    const grid = el("div", undefined, "details");
    typeFields.forEach((field, i) => {
      const section = el("section", undefined, "detail");
      section.append(translate(el("h3", ui.sections[i]), ui.ko?.sections[i]));
      const korean = type[field + "_ko"];
      if (Array.isArray(type[field])) {
        const list = el("ul");
        type[field].forEach((item, index) => {
          list.append(translate(el("li", item), korean?.[index]));
        });
        section.append(list);
      } else {
        section.append(translate(el("p", type[field]), korean));
      }
      grid.append(section);
    });
    return grid;
  }

  function score() {
    const counts = Object.fromEntries("EISNTFJP".split("").map(pole => [pole, 0]));
    answers.forEach(pole => { counts[pole]++; });
    return Object.keys(data.axes).map(axis => {
      const [left, right] = axis;
      const total = counts[left] + counts[right];
      const winner = counts[left] > counts[right] ? left : right;
      const wins = counts[winner];
      const clarity = wins === 6 ? 0 : wins <= 8 ? 1 : wins <= 10 ? 2 : 3;
      return { axis, left, right, winner, clarity, percent: Math.round(counts[left] / total * 100) };
    });
  }

  function preferenceBars(scores) {
    const section = el("section", undefined, "panel preferences");
    section.append(uiText("h2", "preferences"));
    const percentLabel = value => ui.percent.replace("{value}", value);
    for (const { axis, left, right, winner, clarity, percent } of scores) {
      const row = el("div", undefined, "preference");
      const poles = data.axes[axis];
      const labels = el("div", undefined, "pole-labels");
      const leftLabel = `${left} · ${poles[left].name} · ${percentLabel(percent)}`;
      const rightLabel = `${percentLabel(100 - percent)} · ${poles[right].name} · ${right}`;
      labels.append(
        translate(el("span", leftLabel), poles[left].name_ko),
        translate(el("span", rightLabel), poles[right].name_ko)
      );
      const bar = el("div", undefined, "split-bar");
      bar.style.setProperty("--split", percentLabel(percent));
      bar.dataset.winner = winner === left ? "left" : "right";
      bar.setAttribute("aria-hidden", "true");
      const outcome = translate(el("p", `${winner} · ${ui.clarity[clarity]}`, "clarity"), ui.ko?.clarity[clarity]);
      row.append(labels, bar, outcome);
      if (lang === "en") {
        const descriptions = el("div", undefined, "pole-labels pole-descriptions");
        for (const pole of [left, right]) {
          descriptions.append(translate(el("span", poles[pole].desc), poles[pole].desc_ko));
        }
        row.append(descriptions);
      }
      section.append(row);
    }
    return section;
  }

  function openType(code) {
    const dialog = el("dialog", undefined, "type-dialog");
    const card = typeCard(code);
    card.querySelector("h2").id = "dialog-title";
    dialog.setAttribute("aria-labelledby", "dialog-title");
    const close = uiButton("close", () => dialog.close());
    close.autofocus = true;
    const controls = el("div", undefined, "dialog-controls");
    if (lang === "en") controls.append(translationToggle());
    controls.append(close);
    const extra = window.MTF_MORE && window.MTF_MORE.render(code, lang);
    dialog.append(controls, card, extra || details(code));
    dialog.addEventListener("close", () => dialog.remove());
    app.append(dialog);
    dialog.showModal();
  }

  function resultScreen() {
    screen = "result";
    const scores = score();
    const code = scores.map(entry => entry.winner).join("");
    const card = typeCard(code);
    const explorer = el("section", undefined, "panel explorer");
    explorer.append(uiText("h2", "all"));
    const grid = el("div", undefined, "type-grid");
    for (const id of Object.keys(data.types).sort()) {
      const type = data.types[id];
      const entry = button(undefined, () => openType(id), typeClass(id));
      const label = el("span", type.emoji);
      label.setAttribute("aria-hidden", "true");
      entry.append(label, el("strong", id));
      grid.append(entry);
    }
    explorer.append(grid);

    const controls = el("div", undefined, "actions result-actions");
    controls.append(
      uiButton("again", reset, "primary"),
      uiButton("print", () => window.print()),
      uiButton("change", () => startScreen(lang))
    );
    // 자세한 결과(more.js)가 있으면 그것을, 없으면 예전 결과 카드를 보여 줘요
    const extra = window.MTF_MORE && window.MTF_MORE.render(code, lang);
    app.replaceChildren(card, preferenceBars(scores), extra || details(code), explorer, controls, disclaimer());
    if (lang === "en") {
      const toolbar = el("div", undefined, "result-toolbar");
      toolbar.append(translationToggle());
      app.prepend(toolbar);
    }
    card.querySelector("h2").focus();
    saveResult(card, code, scores);
  }

  /* 결과 저장 (Claude): auth.js 의 window.MTF_SAVE 가 Supabase 에 넣어요.
   * 같은 답을 두 번 저장하지 않도록 마지막으로 저장한 답을 기억해요. */
  function saveResult(card, code, scores) {
    if (typeof window.MTF_SAVE !== "function") return;
    const status = el("p", "", "save-status");
    status.setAttribute("role", "status");
    card.append(status);
    const said = {
      ko: ["결과를 저장하는 중…", "✓ 결과가 저장되었어요. 선생님이 볼 수 있어요.", "결과를 저장하지 못했어요. 인터넷을 확인하고 다시 해 주세요."],
      en: ["Saving your result…", "✓ Your result is saved. Your teacher can see it.", "Could not save your result. Check the internet and try again."]
    }[lang];
    const savedKey = `mtf:v1:${email}:${lang}:saved`;
    const signature = JSON.stringify(answers);
    if (read(savedKey) === signature) { status.textContent = said[1]; return; }
    const counts = Object.fromEntries("EISNTFJP".split("").map(pole => [pole, 0]));
    answers.forEach(pole => { counts[pole]++; });
    status.textContent = said[0];
    Promise.resolve(window.MTF_SAVE({ lang, type: code, counts, answers: answers.slice() }))
      .then(() => { write(savedKey, signature); status.textContent = said[1]; })
      .catch(error => {
        console.warn(error);
        status.textContent = said[2];
        status.classList.add("save-error");
        const retry = el("button", lang === "en" ? "Try again" : "다시 저장하기", "save-retry");
        retry.type = "button";
        retry.addEventListener("click", () => { status.remove(); saveResult(card, code, scores); });
        status.append(" ", retry);
      });
  }

  document.addEventListener("keydown", event => {
    if (screen !== "question" || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
    const key = event.key.toLowerCase();
    if (key === "backspace") {
      event.preventDefault();
      back();
    } else if (["1", "2", "a", "b"].includes(key)) {
      event.preventDefault();
      answer(key === "1" || key === "a" ? 0 : 1);
    }
  });

  window.MTF = {
    start(user) {
      clearTimeout(timer);
      timer = undefined;
      email = encodeURIComponent(user.email.trim().toLowerCase());
      name = user.name;
      const requested = new URLSearchParams(window.location.search).get("lang");
      const stored = read(`mtf:v1:${email}:lang`);
      selectLanguage(requested === "ko" || requested === "en" ? requested : stored === "en" ? "en" : "ko");
      app.hidden = false;
      startScreen();
    }
  };
})();
