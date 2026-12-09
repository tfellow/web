(() => {
"use strict";

function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  return [item.fake, item.explain].every(hasText) && textList(item.facts, 3) &&
    distinct([item.fake, ...item.facts].map(text => text.trim().replace(/[.!?]$/, "")));
}
const list = (level, ctx) => PZ.moreBank.items("fact", level, ctx, usable);

PZ.register({
  id: "fact_or_fake", zone: "quiz", ko: "진짜일까 가짜일까", en: "Fact or Fake?", icon: "🎭",
  desc: "여러 문장 가운데 사실과 다른 문장을 찾아요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, entries = list(level, ctx);
    if (!entries.length) return bank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const facts = rng.sample(item.facts.map((fact, i) => ({
      en: fact.trim(), ko: bank.text(Array.isArray(item.facts_ko) ? item.facts_ko[i] : "")
    })), level <= 2 ? 2 : 3);
    const answer = item.fake.trim();
    const cards = rng.shuffle([...facts, { en: answer, ko: bank.text(item.fake_ko) }]);
    return {
      itemId: item.id, answer, options: cards.map(card => card.en),
      korean: cards.map(({ ko }, i) => ko ? `${"ABCD"[i]}. ${ko}` : "").filter(Boolean).join("\n"),
      hintCard: rng.pick(facts).en,
      prompt: "문장을 읽고 사실과 다른 문장 하나를 골라요.",
      explain: item.explain,
      hints: ["‘항상’, ‘모든’ 같은 말이나 숫자에 주목해 봐요.", "사실인 문장 하나에 ‘✔ 진짜’ 표시를 해 둘게요."]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h, badges = [];
    el.append(h("p", { class: "pz-fact_or_fake-title", lang: "en", text: "Which one is FAKE?" }));
    ui.koHelp(p.korean);
    const wrap = ui.choices(p.options, {
      cols: 1,
      render(value) {
        const fake = value === p.answer;
        const stamp = h("small", {
          class: "pz-fact_or_fake-stamp", "data-fake": String(fake), hidden: "", text: fake ? "✘ 가짜" : "✔ 진짜"
        });
        badges.push(stamp);
        return h("span", { class: "pz-fact_or_fake-card" }, [h("span", { lang: "en", text: value }), stamp]);
      }
    });
    ui.onHint(k => {
      if (k !== 1) return;
      const badge = badges[p.options.indexOf(p.hintCard)];
      badge.hidden = false;
      badge.closest("button").disabled = true;
    });
    PZ.moreBank.afterChoice(wrap, ui, () => badges.forEach(badge => { badge.hidden = false; }));
  },
  check(p, response) { return !p.unavailable && response === p.answer; }
});
})();
