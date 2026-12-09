(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.idiom, item.ex, item.ex_ko, item.a, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.idiom;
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
  id: "idiom", zone: "wit", ko: "영어 관용어", en: "Idioms", icon: "💬",
  desc: "예문을 읽고 영어 표현의 뜻을 골라요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank idiom is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    return {
      itemId: item.id, idiom: item.idiom.trim(), example: item.ex,
      prompt: "밑줄 친 영어 표현의 뜻을 골라요.",
      answer, options: rng.shuffle([answer, ...wrong]),
      explain: `${item.explain} (예문: ${item.ex_ko})`,
      hints: ["단어 하나하나의 뜻보다 문장 전체의 상황을 생각해 봐요.",
        `${PZ.josa(`‘${wrong[0]}’`, "은/는")} 답이 아니에요.`]
    };
  },
  render(el, p, ui) {
    const start = p.example.toLowerCase().indexOf(p.idiom.toLowerCase());
    const end = start + p.idiom.length;
    const example = start === -1 ? [p.example] : [
      p.example.slice(0, start),
      PZ.h("mark", { class: "pz-idiom-highlight", text: p.example.slice(start, end) }),
      p.example.slice(end)
    ];
    el.appendChild(PZ.h("div", { class: "pz-idiom-question", lang: "en" }, [
      PZ.h("p", { class: "pz-idiom-expression", text: p.idiom }),
      PZ.h("p", { class: "pz-idiom-example" }, example)
    ]));
    ui.choices(p.options, {
      cols: 1, render: text => PZ.h("span", { class: "pz-idiom-option", lang: "ko", text })
    });
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();
