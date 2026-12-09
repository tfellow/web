(() => {
"use strict";

const topics = {
  space: "우주", earth: "지구", science: "과학", animals: "동물", plants: "식물",
  human_body: "우리 몸", food_health: "음식·건강", geography: "세계 지리", korea: "한국",
  world_culture: "세계 문화", history: "역사", inventions: "발명", sports: "스포츠",
  arts_music: "예술·음악", language: "영어 낱말", math: "수학"
};
const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.q, item.q_ko, item.a, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.mcq;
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
  id: "quiz_choice", zone: "quiz", ko: "상식 퀴즈", en: "Trivia Quiz", icon: "❓",
  desc: "영어로 읽고 교과 상식에 도전해요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank mcq is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    const topic = Object.hasOwn(topics, item.topic) ? topics[item.topic] : "상식";
    return {
      itemId: item.id, question: item.q, korean: item.q_ko,
      prompt: "영어 질문을 읽고 알맞은 답을 고르세요.",
      answer, options: rng.shuffle([answer, ...wrong]), explain: item.explain,
      hints: [`주제는 ‘${topic}’이에요.`, `${PZ.josa(`‘${wrong[0]}’`, "은/는")} 답이 아니에요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-quiz_choice-question", lang: "en", text: p.question }));
    ui.koHelp(p.korean);
    const choices = ui.choices(p.options, {
      cols: 2,
      render: text => PZ.h("span", { class: "pz-quiz_choice-option", lang: "en", text })
    });
    if (p.options.some(text => text.length > 22)) choices.classList.add("pz-quiz_choice-long");
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();
