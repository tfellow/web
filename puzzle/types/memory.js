(() => {
"use strict";

const eye = PZ.eye;
const questions = {
  absent: "보이지 않았던 그림은 무엇일까요?",
  position: "★ 자리에 있던 그림은 무엇일까요?",
  color: "★ 자리 그림은 무슨 색이었나요?",
  english: "그림에 있었던 것을 영어로 골라요."
};

function matches(p, option) {
  if (p.kind === "position") return p.cards[p.at].i === option;
  if (p.kind === "color") return p.cards[p.at].c === option;
  const present = p.cards.some(card => card.i === option);
  return p.kind === "absent" ? !present : present;
}

function build(rng, level, safe) {
  const cols = level === 1 ? 2 : 3;
  const n = [4, 6, 6, 9, 9][level - 1];
  const modes = [
    ["absent", "position"], ["absent", "position"],
    ["absent", "position", "color", "color"],
    ["absent", "position", "color", "english"],
    ["absent", "position", "position", "color", "color", "english"]
  ][level - 1];
  const kind = safe ? modes.at(-1) : rng.pick(modes);
  const displayColor = rng.int(1, 8);
  const cards = rng.sample(eye.ICONS, n).map(icon => eye.item(icon.id, level === 1 ? displayColor : rng.int(1, 8)));
  const shown = cards.map(card => card.i);
  const unseen = eye.ICONS.filter(icon => !shown.includes(icon.id)).map(icon => icon.id);
  const at = kind === "absent" ? -1 : rng.int(0, n - 1);
  const otherCards = eye.indices(cards).filter(i => i !== at);
  const answer = kind === "color" ? cards[at].c : kind === "absent" ? rng.pick(unseen) : cards[at].i;
  let decoys;
  if (kind === "absent") decoys = rng.sample(shown, 3);
  else if (kind === "position") decoys = rng.sample(otherCards, 3).map(i => cards[i].i);
  else if (kind === "english") decoys = rng.sample(unseen, 3);
  else decoys = rng.sample(eye.COLORS.map(color => color.id).filter(color => color !== answer), 3);
  const options = rng.shuffle([answer, ...decoys]);
  const p = { cols, cards, kind, at, displayColor, options, answer, peek: rng.pick(otherCards) };
  if (new Set(options).size !== 4 || options.filter(option => matches(p, option)).length !== 1 || !matches(p, answer)) return null;

  const { en, ko, category } = eye.byId[kind === "color" ? cards[at].i : answer];
  const name = `${en}(${ko})`;
  const rowCounts = Array.from({ length: n / cols }, (_, row) =>
    `${row + 1}줄: ${cards.slice(row * cols, (row + 1) * cols).length}개`).join(" · ");
  p.prompt = "그림을 기억해요. 다 외우면 아래 버튼을 눌러요.";
  p.hints = [
    kind === "color" || kind === "position" ? "다른 카드 한 장을 2초 동안 다시 보여 드려요." : rowCounts,
    kind === "color" ? `별 자리에 있던 그림은 ‘${category}’에 속해요. 그 그림의 색을 떠올려 봐요.`
      : kind === "absent" ? `보이지 않았던 그림은 ‘${category}’에 속해요.`
        : `찾는 그림은 ‘${category}’에 속해요.`
  ];
  p.explain = kind === "absent" ? `${name} 그림은 카드에 없었어요. 나머지 세 그림은 카드에서 볼 수 있었어요.`
    : kind === "position" ? `★ 자리에는 ${name} 그림이 있었어요.`
      : kind === "english" ? `카드에 있었던 ${ko} 그림을 영어로 ${eye.englishJosa(answer, "이라고/라고")} 해요.`
        : `★ 자리의 ${name} 그림은 ${eye.COLORS[answer - 1].ko}색이었어요.`;
  return p;
}

PZ.register({
  id: "memory", zone: "eye", ko: "기억력", en: "Memory", icon: "🧠",
  desc: "그림을 외운 다음 모양, 색, 자리를 떠올려요",
  generate(rng, level) { return eye.retry(rng, level, "memory", build); },
  check(p, response) { return p.options.includes(response) && matches(p, response); },
  render(el, p, ui) {
    const h = PZ.h;
    const targeted = p.kind === "position" || p.kind === "color";
    const studyHelp = el.previousElementSibling?.querySelector(".pz-prompt");
    const hint = ui.actions.querySelector(".pz-hint-btn");
    hint.hidden = true;
    const faces = p.cards.map((value, i) => {
      const star = targeted && i === p.at;
      return h("div", { class: "pz-memory-card", role: "img", "aria-label": eye.itemLabel(value) }, [
        eye.card(value, "pz-memory-face"),
        h("span", { class: "pz-memory-back", "aria-hidden": "true", text: star ? "★" : "" })
      ]);
    });
    const grid = eye.grid(p.cols, faces);
    grid.classList.add("pz-memory-grid");
    const duration = `${3 + p.cards.length}s`;
    const progress = h("div", { class: "pz-memory-progress", "aria-hidden": "true", style: `--pz-memory-duration: ${duration}` },
      [h("span")]);
    const question = h("p", { class: "pz-memory-question", text: questions[p.kind], tabindex: -1 });
    let phase = "study";
    let peekTimer;

    function show(index, faceUp) {
      const face = faces[index];
      face.classList.toggle("pz-memory-covered", !faceUp);
      face.setAttribute("aria-label", faceUp ? eye.itemLabel(p.cards[index])
        : targeted && index === p.at ? "별표가 있는 뒤집힌 카드" : "뒤집힌 카드");
    }

    function reveal() {
      phase = "answer";
      clearTimeout(peekTimer);
      faces.forEach((_, index) => show(index, true));
      if (p.at >= 0) faces[p.at].classList.add("pz-eye-correct");
    }

    function drawOption(option) {
      if (p.kind === "english") return h("span", { class: "pz-memory-word", text: option, lang: "en" });
      const value = p.kind === "color" ? { ...p.cards[p.at], c: option }
        : p.kind === "position" ? p.cards.find(card => card.i === option)
          : eye.item(option, p.displayColor);
      const drawing = eye.card(value, "pz-memory-option");
      return drawing;
    }

    const ready = ui.button("다 외웠어요 👀", () => {
      if (phase !== "study" || ui.locked) return;
      phase = "question";
      if (studyHelp) studyHelp.hidden = true;
      ready.hidden = true;
      progress.hidden = true;
      hint.hidden = false;
      faces.forEach((_, index) => show(index, false));
      ui.area.append(question);
      const choices = ui.choices(p.options, { cols: 2, render: drawOption });
      choices.classList.add("pz-memory-options");
      Array.from(choices.children).forEach((button, i) => {
        const option = p.options[i];
        if (p.kind === "english") return;
        const label = p.kind === "color" ? eye.COLORS[option - 1].ko : eye.byId[option].en;
        button.setAttribute("aria-label", `${"ABCD"[i]}. ${label}`);
      });
      choices.addEventListener("click", event => {
        const button = event.target.closest("[data-pz-opt]");
        if (phase === "question" && button && matches(p, JSON.parse(button.dataset.pzOpt))) reveal();
      }, true);
      question.focus({ preventScroll: true });
    }, "pz-memory-ready");
    ready.style.setProperty("--pz-memory-duration", duration);
    ui.onHint(index => {
      if (phase !== "question" || index !== 0 || !targeted) return;
      show(p.peek, true);
      peekTimer = setTimeout(() => {
        if (phase === "question") show(p.peek, false);
      }, 2000);
    });
    ui.onReveal(reveal);
    el.append(grid, progress);
  }
});
})();
