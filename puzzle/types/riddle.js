(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.q, item.q_ko, item.a, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.riddle;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && usable(item));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "riddle", zone: "wit", ko: "수수께끼", en: "Riddles", icon: "🤔",
  desc: "영어 낱말의 여러 뜻과 말장난을 찾아요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank riddle is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    const letter = answer[0].toUpperCase();
    return {
      itemId: item.id, question: item.q, korean: item.q_ko,
      prompt: "영어 수수께끼를 읽고 답을 골라요.",
      answer, options: rng.shuffle([answer, ...wrong]), explain: item.explain,
      hints: ["말장난이나 단어의 다른 뜻을 생각해 봐요.",
        `${PZ.josa(`‘${wrong[0]}’`, "은/는")} 답이 아니에요.`,
        `답은 ${PZ.josa(letter, "으로/로")} 시작해요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-riddle-question", lang: "en", text: p.question }));
    ui.koHelp(p.korean);
    ui.choices(p.options, {
      cols: 2, render: text => PZ.h("span", { class: "pz-riddle-option", lang: "en", text })
    });
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();
