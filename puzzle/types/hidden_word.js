(() => {
"use strict";

const lettersOnly = sentence => sentence.toLowerCase().replace(/[^a-z]/g, "");
const englishWord = word => /^[a-z]{2,}$/i.test(word.trim());
function locate(sentence, answer) {
  const letters = lettersOnly(sentence), word = answer.trim().toLowerCase();
  const first = letters.indexOf(word);
  return first >= 0 && letters.indexOf(word, first + 1) < 0 ? [first, first + word.length - 1] : null;
}
function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  if (![item.category, item.s, item.answer, item.explain].every(hasText) || !textList(item.wrong, 3)) return false;
  const options = [item.answer, ...item.wrong];
  const letters = lettersOnly(item.s);
  return options.every(englishWord) && distinct(options) && !!locate(item.s, item.answer) &&
    item.wrong.every(word => !letters.includes(PZ.norm(word)));
}
const list = (level, ctx) => PZ.moreBank.items("hidden", level, ctx, usable);

PZ.register({
  id: "hidden_word", zone: "word", ko: "숨은 단어", en: "Hidden Words", icon: "🫥",
  desc: "문장에 숨어 있는 영어 낱말을 찾아요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, choices = list(level, ctx);
    if (!choices.length) return bank.unavailable();
    const item = PZ.bankPick(choices, ctx);
    const word = PZ.norm(item.answer);
    const span = locate(item.s, word);
    const tap = level >= 3 && rng.chance(0.5);
    const categoryKo = bank.text(item.category_ko), sentenceKo = bank.text(item.s_ko);
    return {
      itemId: item.id, mode: tap ? "tap" : "choose", sentence: item.s, word, span,
      title: `Find the hidden ${item.category.trim()}!`,
      clue: [categoryKo, `${word.length}글자`].filter(Boolean).join(" · "),
      prompt: tap
        ? "숨은 낱말의 첫 글자와 마지막 글자를 차례로 누른 뒤 확인해요."
        : "문장 속에 이어진 글자를 보고 숨어 있는 낱말을 골라요.",
      answer: tap ? span : word,
      ...(tap ? {} : { options: rng.shuffle([word, ...item.wrong.map(PZ.norm)]) }),
      explain: sentenceKo ? `${item.explain} [${sentenceKo}]` : item.explain,
      hints: ["숨은 낱말의 글자 수와 분류를 살펴봐요.", `첫 글자는 ${PZ.josa(word[0].toUpperCase(), "이에요/예요")}.`]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h, tap = p.mode === "tap";
    const clue = h("p", { class: "pz-hidden_word-clue", lang: "ko", hidden: "", text: p.clue });
    const sentence = h("p", { class: "pz-hidden_word-sentence", lang: "en" });
    const tiles = [];
    let first = null, second = null, confirm;
    for (const token of p.sentence.match(/\S+|\s+/g)) {
      if (!/\S/.test(token)) {
        if (!tap) sentence.append(token);
        continue;
      }
      const group = h("span", { class: tap ? "pz-hidden_word-group" : "pz-hidden_word-token" });
      for (const ch of token) {
        if (!/[a-z]/i.test(ch)) {
          group.append(ch);
          continue;
        }
        const index = tiles.length;
        const tile = h(tap ? "button" : "span", {
          type: tap ? "button" : null, class: tap ? "pz-hidden_word-tile" : "pz-hidden_word-letter", text: ch,
          onclick: tap ? () => {
            if (ui.locked) return;
            if (first === null || second !== null) {
              first = index;
              second = null;
            } else if (index < first) {
              first = index;
            } else {
              second = index;
            }
            paint();
          } : null
        });
        group.append(tile);
        tiles.push(tile);
      }
      sentence.append(group);
    }
    if (tap) sentence.classList.add("pz-hidden_word-tap");
    function paint(graded = false) {
      const [from, to] = graded ? p.span : [first, second ?? first];
      tiles.forEach((tile, i) => {
        const lit = from !== null && i >= from && i <= to;
        tile.classList.toggle("pz-hidden_word-selected", lit && !graded);
        tile.classList.toggle("pz-hidden_word-found", lit && graded);
        if (tap) {
          tile.disabled = graded;
          tile.setAttribute("aria-pressed", String(lit));
        }
      });
      if (confirm) confirm.disabled = graded || second === null;
    }
    function reveal() {
      clue.hidden = false;
      paint(true);
    }
    el.append(h("p", { class: "pz-hidden_word-title", lang: "en", text: p.title }), clue, sentence);
    ui.onHint(k => { if (k === 0) clue.hidden = false; });
    if (tap) {
      confirm = ui.button("확인", () => {
        if (ui.locked || second === null) return;
        const response = [first, second];
        if (PZ.eq(response, p.span)) reveal();
        ui.submit(response);
      }, "pz-hidden_word-confirm");
      paint();
      ui.onReveal(reveal);
    } else {
      const wrap = ui.choices(p.options, {
        render: word => h("span", { class: "pz-hidden_word-option", lang: "en", text: word })
      });
      PZ.moreBank.afterChoice(wrap, ui, reveal);
    }
  },
  check(p, response) {
    return !p.unavailable && (p.mode === "tap" ? Array.isArray(response) && PZ.eq(response, p.span) : response === p.word);
  },
  wrong(p) {
    if (p.unavailable) return null;
    return p.mode === "tap" ? [p.span[0], p.span[1] - 1] : p.options.find(word => word !== p.word);
  }
});
})();
