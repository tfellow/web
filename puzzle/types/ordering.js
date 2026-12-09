(() => {
"use strict";

function usable(item) {
  const { hasText, textList, distinct } = PZ.moreBank;
  return [item.title, item.explain].every(hasText) && textList(item.items, 4) && distinct(item.items);
}
const list = (level, ctx) => PZ.moreBank.items("order", level, ctx, usable);

PZ.register({
  id: "ordering", zone: "quiz", ko: "순서대로", en: "In Order", icon: "📶",
  desc: "영어로 된 항목을 알맞은 순서로 놓아요",
  bankSize(level, ctx) { return list(level, ctx).length; },
  generate(rng, level, ctx) {
    const bank = PZ.moreBank, entries = list(level, ctx);
    if (!entries.length) return bank.unavailable();
    const item = PZ.bankPick(entries, ctx);
    const answer = item.items.map(bank.text);
    const tiles = rng.shuffle(answer);
    if (PZ.eq(tiles, answer)) tiles.push(tiles.shift());
    return {
      itemId: item.id, answer, tiles, title: item.title, korean: bank.text(item.title_ko),
      meanings: answer.map((_, i) => bank.text(Array.isArray(item.items_ko) ? item.items_ko[i] : "")),
      values: answer.map((_, i) => {
        const value = Array.isArray(item.values) ? item.values[i] : "";
        return typeof value === "number" && Number.isFinite(value) ? String(value) : bank.text(value);
      }),
      prompt: "항목을 누르면 다음 빈칸에 들어가요. 칸을 누르면 항목을 다시 뺄 수 있어요.",
      explain: item.explain,
      hints: ["항목의 우리말 뜻을 살펴봐요.", "맨 앞에 올 항목을 첫째 칸에 놓아 둘게요."]
    };
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h;
    const placed = p.answer.map(() => null);
    let meanings = false, fixed = false;
    const rack = h("div", { class: "pz-ordering-rack", role: "group", "aria-label": "순서를 정할 항목" });
    const set = h("ol", { class: "pz-ordering-slots", "aria-label": "순서 칸" });
    function label(item, value = "") {
      const translation = p.meanings[p.answer.indexOf(item)];
      return [
        h("span", { lang: "en", text: item }),
        meanings && translation ? h("small", { class: "pz-ordering-meaning", lang: "ko", text: translation }) : null,
        value ? h("small", { class: "pz-ordering-value", text: value }) : null
      ].filter(Boolean);
    }
    const tiles = p.tiles.map(item => h("button", {
      type: "button", class: "pz-ordering-tile", onclick() {
        const next = placed.indexOf(null);
        if (ui.locked || next < 0 || placed.includes(item)) return;
        placed[next] = item;
        paint();
      }
    }));
    const slots = placed.map((_, i) => h("button", {
      type: "button", class: "pz-ordering-slot", onclick() {
        if (ui.locked || (fixed && i === 0)) return;
        placed[i] = null;
        paint();
      }
    }));
    slots.forEach((slot, i) => set.append(h("li", { class: "pz-ordering-row" }, [
      h("span", { class: "pz-ordering-number", text: i + 1 }), slot
    ])));
    const confirm = ui.button("확인", () => {
      if (ui.locked || placed.includes(null)) return;
      const response = placed.slice();
      if (PZ.eq(response, p.answer)) reveal();
      ui.submit(response);
    }, "pz-ordering-confirm");
    function paint(graded = false) {
      tiles.forEach((tile, i) => {
        tile.hidden = placed.includes(p.tiles[i]);
        tile.replaceChildren(...label(p.tiles[i]));
        tile.disabled = graded;
      });
      slots.forEach((slot, i) => {
        const item = placed[i];
        slot.replaceChildren(...(item ? label(item, graded ? p.values[i] : "") : ["빈칸"]));
        slot.disabled = graded || !item || (fixed && i === 0);
        slot.dataset.state = graded || (fixed && i === 0) ? "ok" : "";
        slot.setAttribute("aria-label", graded ? [item, p.meanings[i], p.values[i]].filter(Boolean).join(", ") :
          `${i + 1}번째 칸${item ? `, ${item} 빼기` : ""}`);
      });
      confirm.disabled = graded || placed.includes(null);
    }
    function reveal() {
      meanings = true;
      placed.splice(0, placed.length, ...p.answer);
      paint(true);
    }
    rack.append(...tiles);
    el.append(h("p", { class: "pz-ordering-title", lang: "en", text: p.title }), rack, set);
    ui.koHelp(p.korean);
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        fixed = true;
        const from = placed.indexOf(p.answer[0]);
        if (from > 0) placed[from] = placed[0];
        placed[0] = p.answer[0];
      }
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) { return !p.unavailable && Array.isArray(response) && PZ.eq(response, p.answer); },
  wrong(p) { return p.unavailable ? null : p.tiles; }
});
})();
