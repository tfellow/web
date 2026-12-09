(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";

function usable(item) {
  if (![item.id, item.title, item.title_ko, item.explain].every(hasText)) return false;
  if (!Array.isArray(item.pairs) || item.pairs.length !== 4) return false;
  const pairs = [...item.pairs];
  if (!pairs.every(pair => Array.isArray(pair) && pair.length === 2 && [...pair].every(hasText))) return false;
  return [0, 1].every(side => new Set(pairs.map(pair => pair[side].trim())).size === 4);
}

function items(level, ctx) {
  const bank = (ctx?.bank ?? PZ.bank)?.match;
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
  id: "quiz_match", zone: "quiz", ko: "짝짓기", en: "Matching", icon: "🔗",
  desc: "서로 어울리는 영어 낱말을 이어요",
  bankSize(level, ctx) { return items(level, ctx).length; },
  generate(rng, level, ctx) {
    const list = items(level, ctx);
    if (!list.length) throw new Error("bank match is empty");
    const item = PZ.bankPick(list, ctx);
    const pairs = item.pairs.map(([left, right]) => [left.trim(), right.trim()]);
    const pairHints = pairs.slice(0, 2).map(([left, right]) =>
      `‘${left}’의 짝은 ${PZ.josa(`‘${right}’`, "이에요/예요")}.`);
    return {
      itemId: item.id, title: item.title, korean: item.title_ko,
      prompt: "왼쪽과 오른쪽에서 하나씩 골라 짝을 이어요.",
      left: rng.shuffle(pairs.map(([left]) => left)),
      right: rng.shuffle(pairs.map(([, right]) => right)),
      answer: Object.fromEntries(pairs), explain: item.explain,
      hints: ["확실히 아는 짝부터 이어 보세요.", ...pairHints]
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    let selected = null;
    const links = new Map();
    const badges = [1, 2, 3, 4];
    const leftCards = new Map();
    const rightCards = new Map();

    function paintCard(card, link, active, graded, correct) {
      card.button.disabled = graded;
      card.button.setAttribute("aria-pressed", String(active || !!link));
      card.button.classList.toggle("pz-quiz_match-selected", active);
      if (link) card.button.dataset.link = link.number;
      else delete card.button.dataset.link;
      if (graded) card.button.dataset.result = correct ? "ok" : "no";
      card.badge.hidden = !link;
      card.badge.textContent = link ? String(link.number) : "";
      if (graded && link) card.badge.textContent += correct ? "✓" : "✕";
    }

    function paint(graded = false) {
      for (const [left, card] of leftCards) {
        paintCard(card, links.get(left), selected === left, graded, links.get(left)?.right === p.answer[left]);
      }
      for (const [right, card] of rightCards) {
        const owner = [...links].find(([, link]) => link.right === right);
        paintCard(card, owner?.[1], false, graded, owner && p.answer[owner[0]] === right);
      }
      confirm.disabled = graded || links.size !== p.left.length;
    }

    function chooseLeft(left) {
      if (ui.locked) return;
      if (!links.delete(left)) selected = selected === left ? null : left;
      paint();
    }

    function chooseRight(right) {
      if (ui.locked) return;
      const owner = [...links].find(([, link]) => link.right === right);
      if (owner) links.delete(owner[0]);
      else if (selected !== null) {
        const used = [...links.values()].map(link => link.number);
        links.set(selected, { right, number: badges.find(number => !used.includes(number)) });
        selected = null;
      }
      paint();
    }

    function column(values, cards, choose) {
      return h("div", { class: "pz-quiz_match-column" }, values.map(value => {
        const badge = h("span", { class: "pz-quiz_match-badge", hidden: "" });
        const button = h("button", {
          type: "button", class: "pz-quiz_match-card", "aria-pressed": "false", onclick: () => choose(value)
        }, [h("span", { class: "pz-quiz_match-text", lang: "en", text: value }), badge]);
        cards.set(value, { button, badge });
        return button;
      }));
    }

    const confirm = ui.button("확인", () => {
      if (ui.locked || links.size !== p.left.length) return;
      const response = Object.fromEntries(p.left.map(left => [left, links.get(left).right]));
      paint(true);
      ui.submit(response);
    }, "pz-quiz_match-confirm");
    confirm.disabled = true;

    el.append(
      h("p", { class: "pz-quiz_match-question", lang: "en", text: p.title }),
      h("div", { class: "pz-quiz_match-columns" }, [
        column(p.left, leftCards, chooseLeft), column(p.right, rightCards, chooseRight)
      ])
    );
    ui.koHelp(p.korean);
    ui.onReveal(answer => {
      el.appendChild(h("div", { class: "pz-quiz_match-reveal" }, [
        h("p", { class: "pz-quiz_match-reveal-title", text: "올바른 짝" }),
        h("ul", { class: "pz-quiz_match-pairs" }, p.left.map(left =>
          h("li", { class: "pz-quiz_match-pair", lang: "en" }, [
            h("span", { text: left }), h("span", { "aria-hidden": "true", text: "↔" }), h("span", { text: answer[left] })
          ])))
      ]));
    });
  },
  check(p, response) {
    return response !== null && typeof response === "object" && !Array.isArray(response) &&
      Object.keys(response).length === p.left.length &&
      p.left.every(left => Object.hasOwn(response, left) && response[left] === p.answer[left]);
  },
  wrong(p) {
    const [first, second] = p.left;
    return { ...p.answer, [first]: p.answer[second], [second]: p.answer[first] };
  }
});
})();
