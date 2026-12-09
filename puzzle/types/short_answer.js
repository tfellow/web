(() => {
"use strict";

const numbers = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
const write = value => typeof value === "number" && Number.isFinite(value) ? String(value) : PZ.moreBank.text(value);
const normalize = value => PZ.norm(value).replace(/[.!?]$/, "").replace(/^(?:a|an|the) /, "");
function accepted(item) {
  const values = [item.a, ...(Array.isArray(item.alt) ? item.alt : [])].map(write).map(normalize).filter(Boolean);
  for (const value of [...values]) {
    const index = numbers.indexOf(value);
    if (index !== -1) values.push(String(index));
    else if (/^(?:[0-9]|1[0-9]|20)$/.test(value)) values.push(numbers[Number(value)]);
  }
  return PZ.uniq(values);
}
function usable(item) {
  const { hasText, distinct } = PZ.moreBank;
  if (![item.q, item.explain].every(hasText) || !normalize(write(item.a)) ||
      !Array.isArray(item.wrong) || item.wrong.length !== 3) return false;
  const alternatives = accepted(item);
  const wrong = item.wrong.map(write).map(normalize);
  return [...wrong].every(word => word && !alternatives.includes(word)) && distinct(wrong);
}
const list = (level, ctx) => PZ.moreBank.items("short", level, ctx, usable);

PZ.register({
  id: "short_answer", zone: "quiz", ko: "단답형 퀴즈", en: "Quick Answer", icon: "⌨️",
  desc: "영어 질문을 읽고 낱말이나 숫자로 답해요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const entries = list(level, ctx);
    if (!entries.length) return PZ.moreBank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const answer = write(item.a), word = normalize(answer);
    const numeric = /^-?\d+(?:\.\d+)?$/.test(word) || numbers.includes(word);
    const firstHint = numeric ? "숫자로 써요." :
      `${word.replace(/\s/g, "").length}글자이고 ${PZ.josa(word[0].toUpperCase(), "으로/로")} 시작해요.`;
    const wrong = item.wrong.map(write);
    return {
      itemId: item.id, question: item.q, korean: PZ.moreBank.text(item.q_ko),
      prompt: "질문을 읽고 영어 낱말이나 숫자로 답을 써요.",
      answer, accepted: accepted(item), wrong: wrong[0], explain: item.explain,
      hints: [firstHint, `이 중 하나예요. ${rng.shuffle([answer, ...wrong]).join(" · ")}`]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    el.append(PZ.h("p", { class: "pz-short_answer-question", lang: "en", text: p.question }));
    ui.koHelp(p.korean);
    const input = ui.input({ type: "text", placeholder: "영어 한 단어 또는 숫자" });
    input.setAttribute("aria-label", "영어 한 단어 또는 숫자");
  },
  check(p, response) { return !p.unavailable && typeof response === "string" && p.accepted.includes(normalize(response)); },
  wrong(p) { return p.unavailable ? null : p.wrong; }
});
})();
