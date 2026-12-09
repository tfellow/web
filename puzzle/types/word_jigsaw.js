(() => {
"use strict";

const reserve = [
  ["lemon", "레몬", "A sour yellow fruit"],
  ["zebra", "얼룩말", "An African animal with black and white stripes"],
  ["rabbit", "토끼", "A small furry animal with long ears"],
  ["pencil", "연필", "A wooden tool with a thin dark center for writing"],
  ["dolphin", "돌고래", "A sea mammal that often jumps out of the water"],
  ["blanket", "담요", "A thick cover that keeps you warm in bed"],
  ["elephant", "코끼리", "A large animal with a trunk and wide ears"],
  ["cucumber", "오이", "A long green vegetable with a cool, watery inside"],
  ["pineapple", "파인애플", "A rough tropical fruit with yellow flesh"],
  ["octagonal", "팔각형의", "Having eight straight sides"],
  ["skateboard", "스케이트보드", "A narrow board with wheels that you ride standing up"],
  ["strawberry", "딸기", "A small red fruit with seeds on the outside"]
].map(([w, ko, clue]) => ({ w, ko, clue }));

function split(word, rng, level) {
  const cuts = [];
  for (let i = 2; i <= word.length - 2; i++) {
    cuts.push([i]);
    if (level < 4 || word.length < 7) continue;
    for (let j = i + 2; j <= word.length - 2; j++) cuts.push([i, j]);
  }
  const ends = [0, ...rng.pick(cuts), word.length];
  return ends.slice(1).map((end, i) => word.slice(ends[i], end));
}

function dictionaryIndex(words) {
  const prefixes = new Set();
  const full = new Set(words.filter(word => /^[a-z]{5,10}$/.test(word)));
  for (const word of full) {
    for (let i = 2; i < word.length; i++) prefixes.add(word.slice(0, i));
  }
  return { full, prefixes };
}

function hasCompetitor(row, chunks, { full, prefixes }) {
  function search(prefix, used) {
    if (prefix.length === row.w.length) return prefix !== row.w && full.has(prefix);
    if (prefix.length > row.w.length || (prefix && !prefixes.has(prefix))) return false;
    return chunks.some((chunk, i) => !(used & (1 << i)) && search(prefix + chunk, used | (1 << i)));
  }
  return search("", 0);
}

function build(entries, dictionary, count, rng, level) {
  const byLength = new Map();
  for (const entry of entries) {
    const length = entry.w.length;
    if (!byLength.has(length)) byLength.set(length, []);
    byLength.get(length).push(entry);
  }
  const lengths = [...byLength.keys()];
  if (lengths.length < count) return null;
  for (let attempt = 0; attempt < 72; attempt++) {
    // Different lengths keep the intended words from competing for one clue row.
    const rows = rng.sample(lengths, count).map(length => {
      const { w, clue, ko } = rng.pick(byLength.get(length));
      return { w, clue, ko: typeof ko === "string" ? ko : "", pieces: split(w, rng, level) };
    });
    const chunks = rows.flatMap(row => row.pieces);
    if (new Set(chunks).size !== chunks.length || rows.some(row => hasCompetitor(row, chunks, dictionary))) continue;
    return { rows, chunks: rng.shuffle(chunks) };
  }
  return null;
}

PZ.register({
  id: "word_jigsaw", zone: "word", ko: "단어 조각", en: "Word Jigsaw", icon: "✂️",
  desc: "영어 단서를 읽고 조각을 이어 낱말을 만들어요",
  generate(rng, level, ctx) {
    const entries = Array.isArray(ctx?.words)
      ? ctx.words.filter(entry => typeof entry?.w === "string" && /^[a-z]{5,10}$/.test(entry.w)) : [];
    const dictionary = dictionaryIndex([...entries, ...reserve].map(({ w }) => w));
    const eligible = entries.filter(({ w, clue }) => typeof clue === "string" && clue.trim() &&
      !new RegExp(`\\b${w}\\b`, "i").test(clue));
    const count = level >= 4 ? 4 : 3;
    for (const pool of [...PZ.moreWord.wordPools(eligible, level), reserve]) {
      const board = build(pool, dictionary, count, rng, level);
      if (!board) continue;
      const answer = board.rows.map(row => row.w);
      return {
        ...board, answer,
        prompt: "영어 단서를 읽고 조각을 순서대로 눌러 낱말을 만들어요. 줄을 바꾸려면 그 줄의 단서를 눌러요.",
        explain: `조각을 단서에 맞춰 이어 붙이면 ${PZ.josa(answer.join(", "), "이/가")} 돼요.`,
        hints: ["단서 옆에 우리말 뜻을 보여 줄게요.", "낱말마다 첫 조각을 채워 둘게요."]
      };
    }
    return PZ.moreBank.unavailable();
  },
  render(el, p, ui) {
    if (p.unavailable) return PZ.moreBank.skip(ui);
    const h = PZ.h;
    let active = 0, lockedFirst = false, meanings = false;
    const placed = p.rows.map(() => []);
    const rack = h("div", { class: "pz-word_jigsaw-rack", role: "group", "aria-label": "단어 조각" });
    const tiles = p.chunks.map(piece => h("button", {
      type: "button", class: "pz-word_jigsaw-tile", lang: "en", text: piece, onclick() {
        if (ui.locked || placed[active].length >= p.rows[active].pieces.length) return;
        placed[active].push(piece);
        if (placed[active].length === p.rows[active].pieces.length) {
          const next = placed.findIndex((row, i) => row.length < p.rows[i].pieces.length);
          if (next >= 0) active = next;
        }
        paint();
      }
    }));
    const cards = p.rows.map(({ w, clue, ko, pieces }, row) => {
      const meaning = h("small", { class: "pz-word_jigsaw-meaning", lang: "ko", text: ko });
      const clueButton = h("button", { type: "button", class: "pz-word_jigsaw-clue" },
        [h("span", { lang: "en", text: clue }), h("small", { text: `${w.length}글자` }), meaning]);
      const slots = pieces.map((_, slot) => h("button", {
        type: "button", class: "pz-word_jigsaw-slot", lang: "en", onclick() {
          if (ui.locked || (lockedFirst && slot === 0)) return;
          placed[row].splice(slot, 1);
          active = row;
          paint();
        }
      }));
      const card = h("section", { class: "pz-word_jigsaw-row", onclick(event) {
        if (ui.locked || event.target.closest(".pz-word_jigsaw-slot")) return;
        active = row;
        paint();
      } }, [
        clueButton, h("div", { class: "pz-word_jigsaw-slots" }, slots)
      ]);
      return { card, clueButton, slots, meaning };
    });
    const full = () => placed.every((row, i) => row.length === p.rows[i].pieces.length);
    const confirm = ui.button("확인", () => {
      if (ui.locked || !full()) return;
      const response = placed.map(row => row.join(""));
      if (PZ.eq(response, p.answer)) reveal();
      ui.submit(response);
    }, "pz-word_jigsaw-confirm");

    function paint(graded = false) {
      const used = placed.flat();
      tiles.forEach((tile, i) => { tile.hidden = used.includes(p.chunks[i]); tile.disabled = graded; });
      cards.forEach(({ card, clueButton, slots, meaning }, row) => {
        const selected = !graded && row === active;
        card.classList.toggle("pz-word_jigsaw-active", selected);
        clueButton.setAttribute("aria-pressed", String(selected));
        clueButton.disabled = graded;
        meaning.hidden = !meanings || !p.rows[row].ko;
        slots.forEach((slot, i) => {
          const piece = placed[row][i];
          slot.textContent = piece || "·";
          slot.setAttribute("aria-label", piece ? `${piece} 빼기` : `${i + 1}번째 빈칸`);
          slot.disabled = graded || !piece || (lockedFirst && i === 0);
          slot.classList.toggle("pz-word_jigsaw-fixed", graded || (lockedFirst && i === 0));
          if (graded) slot.setAttribute("aria-label", piece);
        });
      });
      confirm.disabled = graded || !full();
    }
    function reveal() {
      meanings = true;
      p.rows.forEach(({ pieces }, i) => { placed[i] = pieces.slice(); });
      paint(true);
    }
    rack.append(...tiles);
    el.append(...cards.map(({ card }) => card), rack);
    paint();
    ui.onHint(k => {
      if (k === 0) meanings = true;
      else {
        lockedFirst = true;
        const first = p.rows.map(row => row.pieces[0]);
        placed.forEach((row, i) => {
          placed[i] = [first[i], ...row.filter(piece => !first.includes(piece)).slice(0, p.rows[i].pieces.length - 1)];
        });
        if (placed[active].length === p.rows[active].pieces.length) {
          const next = placed.findIndex((row, i) => row.length < p.rows[i].pieces.length);
          if (next >= 0) active = next;
        }
      }
      paint();
    });
    ui.onReveal(reveal);
  },
  check(p, response) { return !p.unavailable && Array.isArray(response) && PZ.eq(response, p.answer); },
  wrong(p) { return p.unavailable ? null : [...p.answer].reverse(); }
});
})();
