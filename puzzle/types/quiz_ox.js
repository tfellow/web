(() => {
"use strict";

const topics = {
  space: "우주", earth: "지구", science: "과학", animals: "동물", plants: "식물",
  human_body: "우리 몸", food_health: "음식·건강", geography: "세계 지리", korea: "한국",
  world_culture: "세계 문화", history: "역사", inventions: "발명", sports: "스포츠",
  arts_music: "예술·음악", language: "영어 낱말", math: "수학"
};
const hasText = value => typeof value === "string" && value.trim() !== "";

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.tf;
  if (!Array.isArray(bank)) return [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    if (lv < 1 || lv > 5) continue;
    const list = bank.filter(item => item?.lv === lv && typeof item.a === "boolean" &&
      [item.id, item.s, item.s_ko, item.explain].every(hasText));
    if (list.length) return list;
  }
  return [];
}

PZ.register({
  id: "quiz_ox", zone: "quiz", ko: "O/X 퀴즈", en: "True or False", icon: "⭕",
  desc: "영어로 읽고 사실인지 판단해요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank tf is empty");
    const item = PZ.bankPick(list, ctx);
    const topic = Object.hasOwn(topics, item.topic) ? topics[item.topic] : "상식";
    return {
      itemId: item.id, statement: item.s, korean: item.s_ko,
      prompt: "영어 문장을 읽고 맞으면 O, 틀리면 X를 고르세요.",
      answer: item.a, options: [true, false], explain: item.explain,
      hints: [`‘${topic}’에 관한 문장이에요. 핵심 단어에 밑줄을 긋듯 읽어 봐요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-quiz_ox-question", lang: "en", text: p.statement }));
    ui.koHelp(p.korean);
    ui.choices(p.options, {
      cols: 2,
      render: value => PZ.h("span", { class: "pz-quiz_ox-option" }, [
        value ? "⭕ " : "❌ ", PZ.h("span", { lang: "en", text: value ? "True" : "False" }),
        value ? " (맞아요)" : " (틀려요)"
      ])
    });
  },
  check(p, response) { return response === p.answer; }
});
})();
