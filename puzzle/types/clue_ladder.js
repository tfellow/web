(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";
const kinds = ["What am I?", "Where am I?", "Who am I?", "What are we?", "Who are we?"];
// 연 단서 수 → 깎이는 값(힌트 몇 개와 같은지): 1~2개 10점, 3~4개 7점, 5개 4점
const costOf = opened => opened >= 5 ? 2 : opened >= 3 ? 1 : 0;

function usable(item) {
  if (![item.id, item.a, item.explain].every(hasText) || !kinds.includes(item.kind)) return false;
  if (![item.clues, item.clues_ko].every(list => Array.isArray(list) && list.length === 5 && [...list].every(hasText))) return false;
  if (!Array.isArray(item.wrong) || item.wrong.length !== 3 || ![...item.wrong].every(hasText)) return false;
  return new Set([item.a, ...item.wrong].map(text => text.trim())).size === 4;
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.ladder;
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
  id: "clue_ladder", zone: "quiz", ko: "5단계 힌트 추리", en: "Clue Ladder", icon: "🕵️",
  desc: "어려운 단서부터 하나씩 열어 정체를 맞혀요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank ladder is empty");
    const item = PZ.bankPick(list, ctx);
    const answer = item.a.trim();
    const wrong = item.wrong.map(text => text.trim());
    return {
      itemId: item.id, kind: item.kind, clues: item.clues.slice(), korean: item.clues_ko.slice(),
      prompt: "단서를 읽고 정체를 맞혀요. 단서를 적게 볼수록 점수가 높아요!",
      answer, options: rng.shuffle([answer, ...wrong]), explain: item.explain,
      hints: wrong.slice(0, 2).map(w => `${PZ.josa(`‘${w}’`, "은/는")} 답이 아니에요.`)
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    let count = 0;
    let showKorean = false;
    const translations = [];
    const list = h("ol", { class: "pz-clue_ladder-list", "aria-live": "polite" });
    const worth = h("span", { class: "pz-clue_ladder-worth", lang: "ko", "aria-live": "polite" });
    const showWorth = () => { worth.textContent = `🎯 지금 맞히면 ${ui.worth}점`; };
    el.appendChild(h("div", { class: "pz-clue_ladder-question" }, [
      h("p", { class: "pz-clue_ladder-kind" }, [h("span", { lang: "en", text: p.kind }), worth]), list
    ]));
    ui.onHint(showWorth);

    function reveal(n) {
      while (count < n) {
        const translation = h("p", { class: "pz-clue_ladder-korean", lang: "ko", text: p.korean[count] });
        translation.hidden = !showKorean;
        translations.push(translation);
        list.appendChild(h("li", { class: "pz-clue_ladder-clue" }, [
          h("p", { lang: "en", text: p.clues[count] }), translation
        ]));
        count++;
      }
      next.disabled = count === p.clues.length;
      next.textContent = next.disabled ? "🔎 단서 모두 보기 완료" : `🔎 다음 단서 (${count + 1}/${p.clues.length})`;
    }

    const next = ui.button("🔎 다음 단서 (2/5)", () => {
      if (ui.locked || count >= p.clues.length) return;
      reveal(count + 1);
      ui.setCost(costOf(count));   // 답을 낸 뒤 나머지 단서를 보여 줄 때는 깎지 않아요
      showWorth();
    }, "pz-clue_ladder-next");
    const korean = ui.button("🇰🇷 우리말 보기", () => {
      showKorean = !showKorean;
      for (const translation of translations) translation.hidden = !showKorean;
      korean.textContent = showKorean ? "🇰🇷 우리말 숨기기" : "🇰🇷 우리말 보기";
      korean.setAttribute("aria-expanded", String(showKorean));
    }, "pz-clue_ladder-toggle pz-keep");
    korean.setAttribute("aria-expanded", "false");
    reveal(1);
    showWorth();

    const choices = ui.choices(p.options, {
      cols: 2, render: text => h("span", { class: "pz-clue_ladder-option", lang: "en", text })
    });
    // The shell only calls onReveal for a wrong answer, so reveal before either answer is graded.
    choices.addEventListener("click", event => {
      if (ui.locked || !event.target.closest("button")) return;
      reveal(p.clues.length);
      worth.hidden = true;
    }, true);
  },
  check(p, response) { return typeof response === "string" && response.trim() === p.answer; }
});
})();
