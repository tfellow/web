(() => {
"use strict";

const key = value => value.trim().toLowerCase().replace(/[^a-z0-9\s]/g, "");
const tokens = value => (value.match(/\S+/g) || []).map(label => ({ label, key: key(label) }));
const phraseWords = value => tokens(value).map(token => token.key).filter(Boolean);
const optionKey = value => PZ.norm(value).replace(/[.!?]+$/, "");
function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  if (![item.setup, item.punch, item.pun, item.m1, item.m2, item.explain].every(hasText) ||
      !textList(item.wrong, 3) || !distinct([item.punch, ...item.wrong].map(optionKey)) ||
      !distinct([item.m1, item.m2])) return false;
  const punch = phraseWords(item.punch), phrase = phraseWords(item.pun);
  return phrase.length > 0 && punch.some((_, i) => phrase.every((word, j) => word === punch[i + j]));
}
const list = (level, ctx) => PZ.moreBank.items("pun", level, ctx, usable);

PZ.register({
  id: "pun", zone: "wit", ko: "말장난", en: "Pun Fun", icon: "🥁",
  desc: "두 가지 뜻이나 비슷한 소리로 만든 농담을 풀어요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, entries = list(level, ctx);
    if (!entries.length) return bank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const phrase = phraseWords(item.pun);
    const words = tokens(item.punch);
    const matches = words.filter(token => phrase.includes(token.key));
    // Every clickable occurrence is a possible answer. Use punchline mode if more than one could win.
    const spot = level >= 2 && matches.length === 1 && words.some(token => token.key && token.key !== matches[0].key) &&
      rng.chance(0.4);
    const answer = spot ? matches[0].key : item.punch.trim();
    const korean = [bank.text(item.setup_ko), spot ? bank.text(item.punch_ko) : ""].filter(Boolean).join(" / ");
    const wrong = item.wrong.map(bank.text);
    return {
      itemId: item.id, mode: spot ? "spot" : "punchline", answer, korean,
      setup: item.setup, punch: item.punch, pun: item.pun, meanings: [item.m1, item.m2], words,
      ...(spot ? {} : { options: rng.shuffle([answer, ...wrong]) }),
      prompt: spot ? "답에서 말장난을 만드는 낱말을 눌러요." : "질문을 읽고 말장난이 되는 대답을 골라요.",
      explain: item.explain,
      hints: spot
        ? ["소리나 뜻이 두 가지인 낱말을 찾아봐요.", `그 낱말의 뜻 하나는 ${PZ.josa(`‘${item.m1}’`, "이에요/예요")}.`]
        : ["답 속 한 낱말이 두 가지 뜻으로 쓰여요.", `${PZ.josa(`‘${rng.pick(wrong)}’`, "은/는")} 그냥 평범한 대답이에요.`]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h, spot = p.mode === "spot";
    const chips = [];
    el.append(h("div", { class: "pz-pun-bubble" }, [
      h("p", { class: "pz-pun-setup", lang: "en", text: p.setup })
    ]));
    el.append(h("p", {
      class: "pz-pun-instruction", lang: "en",
      text: spot ? "Tap the word that makes the joke!" : "Which answer is the joke?"
    }));
    function reveal(correct) {
      chips.forEach(({ token, chip }) => {
        chip.disabled = true;
        if (token.key === p.answer) chip.classList.add("pz-pun-found");
      });
      el.append(h("section", { class: "pz-pun-reveal" }, [
        h("h3", { text: "왜 웃길까?" }),
        h("p", { class: "pz-pun-key", lang: "en", text: p.pun }),
        h("div", { class: "pz-pun-meanings" }, p.meanings.map((meaning, i) =>
          h("p", { class: "pz-pun-meaning", text: `${["①", "②"][i]} ${meaning}` }))),
        h("p", { text: p.explain }),
        correct ? h("p", { class: "pz-pun-drum", lang: "en", text: "🥁 Ba-dum-tss!" }) : null
      ]));
    }
    ui.koHelp(p.korean);
    if (spot) {
      el.append(h("div", { class: "pz-pun-tokens", role: "group", "aria-label": "말장난이 들어 있는 답" },
        p.words.map(token => {
          if (!token.key) return h("span", { lang: "en", text: token.label });
          const chip = h("button", { type: "button", class: "pz-pun-chip", lang: "en", text: token.label, onclick() {
            if (ui.locked) return;
            chip.classList.add("pz-pun-picked");
            if (token.key === p.answer) reveal(true);
            ui.submit(token.key);
          } });
          chips.push({ token, chip });
          return chip;
        })));
      ui.onReveal(() => reveal(false));
    } else {
      const wrap = ui.choices(p.options, {
        cols: 1,
        render: value => h("span", { class: "pz-pun-option", lang: "en", text: value })
      });
      PZ.moreBank.afterChoice(wrap, ui, reveal);
    }
  },
  check(p, response) {
    return !p.unavailable && typeof response === "string" &&
      (p.mode === "spot" ? key(response) === p.answer : response === p.answer);
  }
});
})();
