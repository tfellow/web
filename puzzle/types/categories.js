(() => {
"use strict";

PZ.register({
  id: "categories", zone: "word", ko: "분류하기", en: "Sort It Out", icon: "🧺",
  desc: "낱말을 알맞은 바구니에 담아요",
  generate(rng, level, ctx) {
    const { topics, topicGroups } = PZ.moreWord;
    const groups = topicGroups(rng, level, ctx, level >= 4 ? [3, 3, 3] : [level === 3 ? 4 : 3, level === 3 ? 4 : 3]);
    const entries = groups.flatMap(({ topic, words }) => words.map(({ w, ko }) => ({ w, ko, topic })));
    const answer = Object.fromEntries(entries.map(({ w, topic }) => [w, topic]));
    return {
      prompt: "낱말을 누른 뒤 알맞은 바구니를 눌러요. 담은 낱말을 다시 누르면 뺄 수 있어요.",
      answer,
      words: rng.shuffle(entries.map(({ w, ko }) => ({ w, ko }))),
      baskets: groups.map(({ topic }) => ({ topic, en: topics[topic][0], ko: topics[topic][1] })),
      hintWord: rng.pick(entries).w,
      explain: "낱말을 이렇게 분류해요. " + groups.map(({ topic, words }) =>
        `${words.map(({ w }) => w).join(", ")} → ${topics[topic][1]}`).join(" · "),
      hints: ["낱말마다 우리말 뜻을 보고 어느 바구니에 어울리는지 생각해 봐요.", "낱말 하나를 알맞은 바구니에 담아 둘게요."]
    };
  },
  render(el, p, ui) {
    const h = PZ.h;
    const assigned = new Map();
    let selected = null, fixed = null, meanings = false;
    const tray = h("div", { class: "pz-categories-tray", role: "group", "aria-label": "분류할 낱말" });
    const contents = new Map();
    const baskets = p.baskets.map(({ topic, en, ko }) => {
      const pile = h("div", { class: "pz-categories-pile" });
      contents.set(topic, pile);
      const deposit = event => {
        if (ui.locked || selected === null || event.target.closest(".pz-categories-chip")) return;
        assigned.set(selected, topic);
        selected = null;
        paint();
      };
      return h("section", { class: "pz-categories-basket", onclick: deposit }, [
        h("button", { type: "button", class: "pz-categories-label" }, [
          h("span", { lang: "en", text: en }), h("small", { lang: "ko", text: ` · ${ko}` })
        ]), pile
      ]);
    });
    const chips = p.words.map(({ w, ko }) => {
      const label = h("small", { class: "pz-categories-meaning", lang: "ko", text: ko });
      const chip = h("button", { type: "button", class: "pz-categories-chip", onclick(event) {
        event.stopPropagation();
        if (ui.locked || fixed === w) return;
        if (assigned.delete(w)) selected = null;
        else selected = selected === w ? null : w;
        paint();
      } }, [h("span", { lang: "en", text: w }), label]);
      return { w, chip, label };
    });
    const confirm = ui.button("확인", () => {
      if (ui.locked || assigned.size !== p.words.length) return;
      const response = Object.fromEntries(assigned);
      if (PZ.types.categories.check(p, response)) reveal();
      ui.submit(response);
    }, "pz-categories-confirm");

    function paint(graded = false) {
      for (const { w, chip, label } of chips) {
        const topic = assigned.get(w);
        const destination = contents.get(topic) || tray;
        if (chip.parentNode !== destination) destination.append(chip);
        chip.disabled = graded || w === fixed;
        chip.setAttribute("aria-pressed", String(w === selected));
        label.hidden = !meanings;
        chip.dataset.state = graded ? (topic === p.answer[w] ? "ok" : "no") : w === fixed ? "ok" : "";
      }
      if (graded) baskets.forEach(basket => { basket.querySelector("button").disabled = true; });
      confirm.disabled = graded || assigned.size !== p.words.length;
    }
    function reveal() {
      meanings = true;
      paint(true);
    }
    el.append(tray, h("div", { class: "pz-categories-baskets" }, baskets));
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        fixed = p.hintWord;
        assigned.set(fixed, p.answer[fixed]);
        if (selected === fixed) selected = null;
      }
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) {
    return response !== null && typeof response === "object" && !Array.isArray(response) &&
      Object.keys(response).length === p.words.length &&
      p.words.every(({ w }) => Object.hasOwn(response, w) && response[w] === p.answer[w]);
  },
  wrong(p) {
    const [{ topic: first }, { topic: second }] = p.baskets;
    return Object.fromEntries(Object.entries(p.answer).map(([w, topic]) => [w, topic === first ? second : topic]));
  }
});
})();
