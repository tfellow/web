(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function blankPattern(word) {
  const literal = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${literal}\\b`);
}

function usable(item) {
  if (!item || !Number.isInteger(item.lv) || item.lv < 1 || item.lv > 5 ||
      ![item.id, item.en, item.blank, item.ko, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  const options = [item.blank, ...item.wrong].map(text => text.trim());
  return options.every(text => !/\s/.test(text)) && new Set(options).size === 4 && blankPattern(options[0]).test(item.en);
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.proverb;
  const all = Array.isArray(bank) ? bank.filter(usable) : [];
  const levels = [level];
  for (let d = 1; d < 5; d++) levels.push(level - d, level + d);
  for (const lv of levels) {
    const list = all.filter(item => item.lv === lv);
    if (list.length) return { list, all };
  }
  return { list: [], all };
}

PZ.register({
  id: "proverb", zone: "wit", ko: "영어 속담", en: "Proverbs", icon: "📜",
  desc: "영어 속담을 완성하거나 뜻을 골라요",
  bankSize(level, ctx) { return items(level, ctx).list.length; },
  generate(rng, level, ctx) {
    const { list, all } = items(level, ctx);
    if (!list.length) throw new Error("bank proverb is empty");
    const item = PZ.bankPick(list, ctx);
    const meaning = item.ko.trim();
    const same = PZ.uniq(list.map(other => other.ko.trim())).filter(text => text !== meaning);
    const elsewhere = PZ.uniq(all.map(other => other.ko.trim())).filter(text => text !== meaning && !same.includes(text));

    if (rng.chance(0.5) || same.length + elsewhere.length < 3) {
      const answer = item.blank.trim();
      const letter = answer[0].toUpperCase();
      return {
        itemId: item.id, mode: "blank", proverb: item.en.replace(blankPattern(answer), "____"), korean: meaning,
        prompt: "빈칸에 들어갈 단어를 골라 영어 속담을 완성해요.",
        answer, options: rng.shuffle([answer, ...item.wrong.map(text => text.trim())]),
        explain: `${item.explain} (뜻: ${meaning})`,
        hints: ["뜻을 먼저 떠올려 봐요. 우리말 보기를 눌러도 좋아요.", `답은 ${PZ.josa(letter, "으로/로")} 시작해요.`]
      };
    }

    // 보기는 모두 ' · ' 앞의 짧은 뜻만 써요. 정답만 짧거나 길어서 티가 나지 않게 해요.
    const short = text => text.split(" · ", 1)[0].trim();
    const answer = short(meaning);
    const pool = PZ.uniq(same.map(short)).filter(text => text !== answer);
    const far = PZ.uniq(elsewhere.map(short)).filter(text => text !== answer && !pool.includes(text));
    // 길이가 비슷한 보기 6개 가운데 3개를 골라요 (정답만 유난히 길거나 짧지 않게).
    const near = list => list.slice().sort((x, y) => Math.abs(x.length - answer.length) - Math.abs(y.length - answer.length)).slice(0, 6);
    const wrong = rng.sample(near(pool), 3);
    if (wrong.length < 3) wrong.push(...rng.sample(near(far), 3 - wrong.length));
    const shortWrong = wrong[0];
    return {
      itemId: item.id, mode: "meaning", proverb: item.en,
      prompt: "영어 속담의 뜻을 골라요.",
      answer, options: rng.shuffle([answer, ...wrong]), explain: `${item.explain} (${item.en} = ${meaning})`,
      hints: ["속담 속 낱말이 무엇을 빗대는지 생각해 봐요.", `${PZ.josa(`‘${shortWrong}’`, "은/는")} 답이 아니에요.`]
    };
  },
  render(el, p, ui) {
    el.appendChild(PZ.h("p", { class: "pz-proverb-question", lang: "en", text: p.proverb }));
    const blank = p.mode === "blank";
    if (blank) ui.koHelp(p.korean);
    ui.choices(p.options, {
      cols: blank ? 2 : 1,
      render: text => PZ.h("span", { class: "pz-proverb-option", lang: blank ? "en" : "ko", text })
    });
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();
