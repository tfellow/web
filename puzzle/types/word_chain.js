(() => {
"use strict";

const reserve = (
  "apple:사과 eagle:독수리 ear:귀 rabbit:토끼 tiger:호랑이 rain:비 nose:코 egg:달걀 goat:염소 " +
  "turtle:거북이 east:동쪽 tomato:토마토 ocean:바다 night:밤 tree:나무 elbow:팔꿈치 water:물 " +
  "bread:빵 doll:인형 moon:달 sock:양말 zebra:얼룩말 cloud:구름 desk:책상 king:왕 lamp:등 " +
  "panda:판다 cat:고양이 drum:북 music:음악 carrot:당근 window:창문"
).split(" ").map(entry => {
  const [w, ko] = entry.split(":");
  return { w, ko };
});
const last = word => word.slice(-1);

function build(pool, rng, steps, width) {
  if (pool.length < 1 + steps * width) return null;
  const starts = new Map();
  const shuffled = rng.shuffle(pool);
  for (const entry of shuffled) {
    const letter = entry.w[0];
    if (!starts.has(letter)) starts.set(letter, []);
    starts.get(letter).push(entry);
  }
  const chain = [];
  const used = new Set();
  let visits = 0;
  function extend(candidates) {
    if (chain.length === steps + 1) return true;
    if (++visits > 320) return false;
    for (const choice of candidates) {
      if (used.has(choice.w)) continue;
      chain.push(choice);
      used.add(choice.w);
      if (extend(starts.get(last(choice.w)) || [])) return true;
      chain.pop();
      used.delete(choice.w);
    }
    return false;
  }
  if (!extend(shuffled)) return null;
  const rounds = [];
  for (let step = 0; step < steps; step++) {
    const letter = last(chain[step].w);
    const distractors = rng.sample(
      pool.filter(({ w }) => !used.has(w) && w[0] !== letter), width - 1
    );
    if (distractors.length !== width - 1) return null;
    for (const { w } of distractors) used.add(w);
    const choices = rng.shuffle([chain[step + 1], ...distractors]);
    if (choices.filter(({ w }) => w[0] === letter).length !== 1) return null;
    rounds.push(choices.map(({ w, ko }) => ({ w, ko })));
  }
  return { start: chain[0], answer: chain.slice(1).map(({ w }) => w), rounds };
}

PZ.register({
  id: "word_chain", zone: "word", ko: "끝말잇기", en: "Word Chain", icon: "⛓️",
  desc: "마지막 글자로 시작하는 영어 낱말을 이어요",
  generate(rng, level, ctx) {
    const steps = level <= 2 ? 3 : level === 3 ? 4 : 5;
    const width = level <= 2 ? 3 : 4;
    const byWord = new Map();
    for (const entry of Array.isArray(ctx?.words) ? ctx.words : []) {
      if (typeof entry?.w !== "string" || !/^[a-z]{3,10}$/.test(entry.w) || byWord.has(entry.w)) continue;
      const { w, lv, ko } = entry;
      byWord.set(w, { w, lv, ko: typeof ko === "string" ? ko : "" });
    }
    for (const pool of [...PZ.moreWord.wordPools([...byWord.values()], level), reserve]) {
      const board = build(pool, rng, steps, width);
      if (!board) continue;
      const { start, answer, rounds } = board;
      return {
        start: { w: start.w, ko: start.ko }, answer, rounds,
        prompt: "마지막 글자로 시작하는 낱말을 골라 이어요. 마지막 낱말을 누르면 한 칸 되돌아가요.",
        explain: `앞 낱말의 마지막 글자와 다음 낱말의 첫 글자가 같아요. ${[start.w, ...answer].join(" → ")}`,
        hints: ["보기의 우리말 뜻을 보여 줄게요. 이어지는 글자를 살펴봐요.", "첫 번째 연결을 채워 둘게요."]
      };
    }
    return PZ.moreBank.unavailable();
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h;
    const selected = [];
    let meanings = false;
    const path = h("div", { class: "pz-word_chain-path", role: "group", "aria-label": "이어진 낱말" });
    const options = h("div", { class: "pz-word_chain-options", role: "group", "aria-label": "다음 낱말 보기" });
    const cue = h("p", { class: "pz-word_chain-cue", role: "status", "aria-live": "polite" });
    const confirm = ui.button("확인", () => {
      if (ui.locked || selected.length !== p.answer.length) return;
      const response = selected.map(({ w }) => w);
      if (PZ.eq(response, p.answer)) reveal();
      ui.submit(response);
    }, "pz-word_chain-confirm");
    function paint(graded = false) {
      const entries = [p.start, ...selected];
      path.replaceChildren();
      entries.forEach(({ w, ko }, i) => {
        const final = i === entries.length - 1;
        const canUndo = !graded && final && i > 0;
        if (i > 0) path.append(h("span", { class: "pz-word_chain-arrow", "aria-hidden": "true", text: "→" }));
        const content = [
          h("span", { lang: "en" }, [
            i > 0 ? h("mark", { class: "pz-word_chain-join", text: w[0] }) : w[0],
            w.slice(1, -1),
            !final ? h("mark", { class: "pz-word_chain-join", text: last(w) }) : last(w)
          ]),
          meanings && ko ? h("small", { class: "pz-word_chain-meaning", lang: "ko", text: ko }) : null
        ];
        path.append(h(canUndo ? "button" : "span", {
          class: "pz-word_chain-chip", type: canUndo ? "button" : null,
          "aria-label": canUndo ? `${w} 빼기${meanings && ko ? `, ${ko}` : ""}` : null,
          onclick: canUndo ? () => {
            if (ui.locked) return;
            selected.pop();
            cue.textContent = "";
            paint();
          } : null
        }, content));
      });
      options.replaceChildren();
      const round = p.rounds[selected.length] || [];
      if (!graded) {
        options.append(...round.map(entry => h("button", {
          type: "button", class: "pz-word_chain-option", onclick() {
            if (ui.locked) return;
            const letter = last(entries[entries.length - 1].w);
            if (entry.w[0] !== letter) {
              cue.textContent = "앞 낱말의 끝 글자와 시작 글자가 달라요. 다른 낱말을 골라 봐요.";
              return;
            }
            selected.push(entry);
            cue.textContent = "";
            paint();
          }
        }, [
          h("span", { lang: "en", text: entry.w }),
          meanings && entry.ko ? h("small", { class: "pz-word_chain-meaning", lang: "ko", text: entry.ko }) : null
        ])));
      }
      confirm.disabled = graded || selected.length !== p.answer.length;
    }
    function reveal() {
      meanings = true;
      selected.splice(0, selected.length, ...p.answer.map((word, i) => p.rounds[i].find(({ w }) => w === word)));
      cue.textContent = "";
      paint(true);
    }
    el.append(path, options, cue);
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else if (!selected.length) selected.push(p.rounds[0].find(({ w }) => w === p.answer[0]));
      cue.textContent = "";
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) { return !p.unavailable && Array.isArray(response) && PZ.eq(response, p.answer); },
  wrong(p) { return p.unavailable ? null : [p.rounds[0].find(({ w }) => w !== p.answer[0]).w, ...p.answer.slice(1)]; }
});
})();
