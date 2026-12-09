(() => {
"use strict";

const hasText = value => typeof value === "string" && value.trim() !== "";
const text = value => hasText(value) ? value.trim() : "";
const textList = (value, size) => Array.isArray(value) && value.length === size && [...value].every(hasText);
const distinct = values => new Set(values.map(PZ.norm)).size === values.length;

function items(name, level, ctx, usable) {
  const bank = (ctx?.bank ?? PZ.bank)?.[name];
  if (!Array.isArray(bank)) return [];
  const valid = bank.filter(item => item && hasText(item.id) && usable(item));
  const neighborLevels = [level];
  for (let d = 1; d < 5; d++) neighborLevels.push(level - d, level + d);
  const shelves = neighborLevels.filter(lv => lv >= 1 && lv <= 5)
    .map(lv => valid.filter(item => item.lv === lv)).filter(list => list.length);
  const [nearest = [], ...neighbors] = shelves;
  // Samples have four authored items per level. Borrow one nearby sample for a five-item round.
  const sampleId = new RegExp(`^${name}-s\\d+$`);
  if (nearest.length === 4 && nearest.every(item => sampleId.test(item.id))) {
    const spare = neighbors.flat().find(item => sampleId.test(item.id));
    if (spare) return [...nearest, spare];
  }
  return nearest;
}

function unavailable() {
  return {
    unavailable: true, answer: null, prompt: "지금 풀 수 있는 문제가 없어요.",
    explain: "이 문제를 건너뛰어요.", hints: ["다음 문제에서 다시 도전해 봐요."]
  };
}

function skip(ui) {
  const button = ui.button("건너뛰기", () => {
    if (ui.locked) return;
    button.disabled = true;
    ui.submit(null);
  });
}

function afterChoice(wrap, ui, reveal) {
  let revealed = false;
  const show = correct => {
    if (revealed) return;
    revealed = true;
    reveal(correct);
  };
  ui.onReveal(() => show(false));
  wrap.addEventListener("click", event => {
    if (ui.locked && event.target.closest("[data-pz-opt]")) show(true);
  });
}

// Shared bank validation and rendering conventions for Phase 2b.
PZ.moreBank = { hasText, text, textList, distinct, items, unavailable, skip, afterChoice };

function usable(item) {
  return [item.title, item.explain].every(hasText) &&
    Array.isArray(item.pairs) && item.pairs.length === 4 && [...item.pairs].every(pair => textList(pair, 2)) &&
    [0, 1].every(i => distinct(item.pairs.map(pair => pair[i])));
}
const list = (level, ctx) => items("pairs", level, ctx, usable);

PZ.register({
  id: "word_pairs", zone: "word", ko: "짝 단어", en: "Word Pairs", icon: "🧲",
  desc: "서로 어울리는 영어 낱말을 한 쌍씩 이어요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const entries = list(level, ctx);
    if (!entries.length) return unavailable();
    const item = PZ.bankPick(entries, ctx);
    const pairs = item.pairs.map(([left, right]) => [left.trim(), right.trim()]);
    const translations = pairs.map((_, i) => Array.isArray(item.pairs_ko?.[i]) ? item.pairs_ko[i] : []);
    return {
      itemId: item.id, title: item.title, compound: PZ.norm(item.kind) === "compound words",
      left: rng.shuffle(pairs.map(([left]) => left)),
      right: rng.shuffle(pairs.map(([, right]) => right)),
      korean: [0, 1].map(side => Object.fromEntries(pairs.map((pair, i) => [pair[side], text(translations[i][side])]))),
      answer: Object.fromEntries(pairs), hintWord: rng.pick(pairs)[0],
      prompt: "왼쪽 낱말을 고른 뒤 오른쪽에서 알맞은 짝을 눌러 이어요.",
      explain: item.explain,
      hints: ["낱말의 우리말 뜻을 보고 서로 어울리는 짝을 생각해 봐요.", "짝 하나를 먼저 이어 둘게요."]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return skip(ui);
    const h = PZ.h;
    let selected = null, meanings = false, fixed = null;
    const links = new Map();
    const cards = [new Map(), new Map()];
    const ownerOf = right => [...links].find(([, link]) => link.right === right)?.[0];
    const unlink = left => { if (left !== fixed) links.delete(left); };
    function link(left, right) {
      const used = new Set([...links.values()].map(value => value.number));
      links.set(left, { right, number: [1, 2, 3, 4].find(number => !used.has(number)) });
    }
    function paint(graded = false) {
      cards.forEach((column, side) => {
        for (const [value, { button, meaning, badge }] of column) {
          const left = side === 0 ? value : ownerOf(value);
          const linked = links.get(left);
          const active = side === 0 && selected === value;
          const isFixed = fixed !== null && left === fixed;
          button.disabled = graded || isFixed;
          button.setAttribute("aria-pressed", String(active || !!linked));
          button.classList.toggle("pz-word_pairs-active", active);
          button.dataset.link = linked?.number || "";
          button.dataset.result = graded ? (linked?.right === p.answer[left] ? "ok" : "no") : isFixed ? "ok" : "";
          meaning.hidden = !meanings || !meaning.textContent;
          badge.hidden = !linked;
          badge.textContent = linked ? String(linked.number) : "";
          if (graded && linked) badge.textContent += linked.right === p.answer[left] ? "✓" : "✕";
        }
      });
      confirm.disabled = graded || links.size !== p.left.length;
    }
    function choose(side, value) {
      if (ui.locked) return;
      if (side === 0) {
        if (links.has(value)) unlink(value);
        else selected = selected === value ? null : value;
      } else {
        const owner = ownerOf(value);
        if (owner !== undefined) unlink(owner);
        else if (selected !== null) {
          link(selected, value);
          selected = null;
        }
      }
      paint();
    }
    function column(side, words) {
      return h("div", { class: "pz-word_pairs-column" }, words.map(word => {
        const meaning = h("small", { class: "pz-word_pairs-meaning", lang: "ko", text: p.korean[side][word] });
        const badge = h("span", { class: "pz-word_pairs-badge", hidden: "" });
        const button = h("button", {
          type: "button", class: "pz-word_pairs-card", onclick: () => choose(side, word)
        }, [h("span", { class: "pz-word_pairs-text" }, [h("span", { lang: "en", text: word }), meaning]), badge]);
        cards[side].set(word, { button, meaning, badge });
        return button;
      }));
    }
    function reveal(correct) {
      meanings = true;
      paint(true);
      if (correct && !p.compound) return;
      el.append(h("ul", { class: "pz-word_pairs-reveal", "aria-label": "올바른 짝" }, p.left.map(left => {
        const right = p.answer[left];
        const result = p.compound ? `${left} + ${right} = ${left}${right}` : `${left} ↔ ${right}`;
        return h("li", { lang: "en", text: result });
      })));
    }
    const confirm = ui.button("확인", () => {
      if (ui.locked || links.size !== p.left.length) return;
      const response = Object.fromEntries(p.left.map(left => [left, links.get(left).right]));
      if (PZ.types.word_pairs.check(p, response)) reveal(true);
      ui.submit(response);
    }, "pz-word_pairs-confirm");
    el.append(h("p", { class: "pz-word_pairs-title", lang: "en", text: p.title }),
      h("div", { class: "pz-word_pairs-columns" }, [column(0, p.left), column(1, p.right)]));
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        const left = p.hintWord, right = p.answer[left];
        links.delete(left);
        links.delete(ownerOf(right));
        link(left, right);
        if (selected === left) selected = null;
        fixed = left;
      }
      paint();
    });
    ui.onReveal(() => reveal(false));
  },
  check(p, response) {
    return !p.unavailable && response !== null && typeof response === "object" && !Array.isArray(response) &&
      Object.keys(response).length === p.left.length &&
      p.left.every(word => Object.hasOwn(response, word) && response[word] === p.answer[word]);
  },
  wrong(p) {
    if (p.unavailable) return null;
    const [a, b] = p.left;
    return { ...p.answer, [a]: p.answer[b], [b]: p.answer[a] };
  }
});
})();
