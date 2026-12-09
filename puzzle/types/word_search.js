(() => {
"use strict";

const right = [0, 1], down = [1, 0], diagonal = [1, 1], otherDiagonal = [1, -1];
const forward = [right, down];
const diagonalForward = [...forward, diagonal, otherDiagonal];
const allDirections = [...diagonalForward, ...diagonalForward.map(([r, c]) => [-r, -c])];
const levels = [
  [7, 4, 3, 5, ["A1"], forward, forward],
  [8, 5, 3, 6, ["A1", "A2"], forward, forward],
  [10, 6, 4, 7, ["A2"], diagonalForward, [right, down, diagonal]],
  [11, 7, 5, 9, ["B1", "A2"], diagonalForward, diagonalForward],
  [12, 8, 5, 10, ["B1", "B2"], allDirections, allDirections]
];
const fallback = [
  ["apple", "A1", "사과"], ["bird", "A1", "새"], ["bread", "A1", "빵"],
  ["cake", "A1", "케이크"], ["desk", "A1", "책상"], ["milk", "A1", "우유"],
  ["lemon", "A1", "레몬"], ["shoe", "A1", "신발"], ["tiger", "A1", "호랑이"],
  ["bridge", "A2", "다리"], ["cloud", "A2", "구름"], ["desert", "A2", "사막"],
  ["jacket", "A2", "재킷"], ["pocket", "A2", "주머니"], ["shadow", "A2", "그림자"],
  ["turtle", "A2", "거북이"], ["window", "A2", "창문"],
  ["balance", "B1", "균형"], ["harvest", "B1", "수확"], ["whisper", "B1", "속삭이다"],
  ["shelter", "B1", "피난처"], ["content", "B1", "내용"], ["flexible", "B1", "유연한"],
  ["boundary", "B2", "경계"], ["curiosity", "B2", "호기심"],
  ["estimate", "B2", "추정하다"], ["principle", "B2", "원칙"]
].map(([w, lv, ko]) => ({ w, lv, ko }));
const alphabet = "abcdefghijklmnopqrstuvwxyz";
const reverse = word => [...word].reverse().join("");

function pickTargets(rng, entries, count, showMeanings) {
  const chosen = [];
  for (const entry of rng.shuffle(entries)) {
    const { w, ko } = entry;
    const back = reverse(w);
    if (w === back || chosen.some(other =>
      w.includes(other.w) || back.includes(other.w) ||
      other.w.includes(w) || other.w.includes(back) || (showMeanings && ko === other.ko))) continue;
    chosen.push(entry);
    if (chosen.length === count) return chosen;
  }
  return null;
}

function placeWords(rng, size, targets, directions, required) {
  const grid = Array(size * size).fill("");
  const order = targets.slice().sort((a, b) => b.w.length - a.w.length);
  const requiredOrder = rng.shuffle(required);
  const placements = [];
  for (const entry of order) {
    const { w } = entry;
    const variants = requiredOrder.length ? [requiredOrder.pop()] : directions;
    const options = [];
    for (const [dr, dc] of variants) {
      const offset = dr * size + dc;
      for (let r = 0; r < size; r++) {
        const endRow = r + dr * (w.length - 1);
        if (endRow < 0 || endRow >= size) continue;
        for (let c = 0; c < size; c++) {
          const endCol = c + dc * (w.length - 1);
          if (endCol < 0 || endCol >= size) continue;
          const start = r * size + c;
          let i = 0;
          while (i < w.length && (!grid[start + offset * i] || grid[start + offset * i] === w[i])) i++;
          if (i === w.length) options.push({ start, offset });
        }
      }
    }
    if (!options.length) return null;
    const { start, offset } = rng.pick(options);
    const cells = Array.from(w, (letter, i) => {
      const index = start + offset * i;
      grid[index] = letter;
      return index;
    });
    placements.push({ word: w, cells });
  }
  return { grid, placements };
}

function occursOnlyOnPath(grid, size, { word, cells }) {
  // Check all eight reading directions, including directions disabled in play.
  const start = cells[0], step = cells[1] - start;
  for (let pos = 0; pos < grid.length; pos++) {
    if (grid[pos] !== word[0]) continue;
    const row = Math.floor(pos / size), col = pos % size;
    for (const [dr, dc] of allDirections) {
      const lastRow = row + dr * (word.length - 1), lastCol = col + dc * (word.length - 1);
      const offset = dr * size + dc;
      if (lastRow < 0 || lastRow >= size || lastCol < 0 || lastCol >= size ||
          (pos === start && offset === step)) continue;
      let i = 1;
      while (i < word.length && grid[pos + offset * i] === word[i]) i++;
      if (i === word.length) return false;
    }
  }
  return true;
}

function build(rng, entries, config, showMeanings, attempts) {
  const [size, count, , , , directions, required] = config;
  if (entries.length < count) return null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const targets = pickTargets(rng, entries, count, showMeanings);
    if (!targets) continue;
    const layout = placeWords(rng, size, targets, directions, required);
    if (!layout || !layout.placements.every(path => occursOnlyOnPath(layout.grid, size, path))) continue;
    for (let fill = 0; fill < 8; fill++) {
      const grid = layout.grid.map(letter => letter || alphabet[rng.int(0, 25)]);
      if (layout.placements.every(path => occursOnlyOnPath(grid, size, path))) {
        return { grid, placements: layout.placements, targets };
      }
    }
  }
  return null;
}

function straightCells(size, from, to) {
  const rowDiff = Math.floor(to / size) - Math.floor(from / size);
  const colDiff = to % size - from % size;
  if (rowDiff && colDiff && Math.abs(rowDiff) !== Math.abs(colDiff)) return [];
  const step = Math.sign(rowDiff) * size + Math.sign(colDiff);
  return Array.from({ length: 1 + Math.max(Math.abs(rowDiff), Math.abs(colDiff)) },
    (_, i) => from + i * step);
}

PZ.register({
  id: "word_search", zone: "word", en: "Word Search", ko: "단어 찾기",
  icon: "🔎", desc: "글자판에 숨은 영어 단어를 찾아요", levels: 5,

  generate(rng, level, ctx) {
    const config = levels[level - 1];
    const [size, , min, max, bands] = config;
    const showMeanings = level >= 4;
    const fits = ({ w }) => w.length >= min && w.length <= max;
    const entries = (ctx.words || []).filter(fits);
    const nearBands = new Set(levels.flatMap(([, , , , group], i) =>
      Math.abs(i + 1 - level) === 1 ? group : []));
    const preferred = entries.filter(e => bands.includes(e.lv));
    const nearby = entries.filter(e => bands.includes(e.lv) || nearBands.has(e.lv));
    const reserve = fallback.filter(fits);
    const result = build(rng, preferred, config, showMeanings, 12) ||
      build(rng, nearby, config, showMeanings, 10) ||
      build(rng, entries, config, showMeanings, 10) ||
      build(rng, reserve, config, showMeanings, 24) ||
      build(PZ.rng("word-search-reserve-" + level), reserve, config, showMeanings, 48);
    const { grid, placements, targets } = result;
    const answer = targets.map(e => e.w).sort();
    const example = targets[0];
    const examplePath = placements.find(path => path.word === example.w).cells;
    const row = Math.floor(examplePath[0] / size) + 1;
    const col = examplePath[0] % size + 1;
    return {
      prompt: showMeanings ? "뜻에 맞는 영어 단어를 찾아 첫 글자부터 끝 글자까지 이어요." :
        "목록의 영어 단어를 찾아 첫 글자부터 끝 글자까지 이어요.",
      answer, size, grid, placements, showMeanings,
      targets: targets.map(({ w, ko }) => ({ word: w, label: showMeanings ? ko : w })),
      explain: `글자판에 숨은 단어: ${answer.join(", ")}`,
      hints: [
        showMeanings ? `‘${example.ko}’에 해당하는 단어는 ${PZ.josa(example.w[0], "으로/로")} 시작해요.` :
          `목록의 첫 단어는 ${PZ.josa("‘" + example.ko + "’", "이라는/라는")} 뜻이에요.`,
        `목록의 첫 단어는 위에서 ${row}번째 줄, 왼쪽에서 ${col}번째 칸에서 시작해요.`
      ]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    const wrap = h("div", { class: "pz-word_search-wrap" });
    const scroller = h("div", { class: "pz-word_search-scroll" });
    const board = h("div", { class: "pz-word_search-board", role: "group", "aria-label": "단어 찾기 글자판" });
    board.style.setProperty("--pz-word_search-size", p.size);
    const list = h("ul", { class: "pz-word_search-list", "aria-label": "찾을 단어" });
    const labels = new Map(p.targets.map(({ word, label }) => [
      word, h("li", { lang: p.showMeanings ? "ko" : "en", text: label })
    ]));
    const controls = h("div", { class: "pz-word_search-scroll-controls", "data-size": p.size });
    for (const [label, direction] of [["← 왼쪽 칸", -1], ["오른쪽 칸 →", 1]]) {
      controls.appendChild(h("button", { type: "button", class: "pz-word_search-scroll-button",
        text: label, onclick: () => scroller.scrollBy({ left: direction * 160 }) }));
    }
    const found = new Set();
    let pending = null, drag = null;
    const cells = p.grid.map((letter, i) => h("button", {
      type: "button", class: "pz-word_search-cell", "data-cell": i, lang: "en", text: letter,
      "aria-label": `${Math.floor(i / p.size) + 1}행 ${i % p.size + 1}열 ${letter}`,
      onclick: event => { if (event.detail === 0) tap(i); }
    }));
    board.append(...cells);
    scroller.append(board);
    list.append(...labels.values());
    wrap.append(scroller, controls);
    el.append(wrap, list);

    function paintPreview(path) {
      const selected = new Set(path);
      cells.forEach((cell, i) => cell.classList.toggle("pz-word_search-preview", selected.has(i)));
    }
    function finish(path) {
      paintPreview([]);
      const match = p.placements.find(({ cells: route }) =>
        route.length === path.length && route.every((cell, i) => cell === path[i]));
      if (!match || found.has(match.word) || ui.locked) return;
      found.add(match.word);
      for (const i of match.cells) cells[i].classList.add("pz-word_search-found");
      labels.get(match.word).classList.add("pz-word_search-done");
      if (found.size === p.answer.length) submit();
    }
    function tap(i) {
      if (ui.locked) return;
      if (pending === null || pending === i) {
        pending = pending === i ? null : i;
        paintPreview(pending === null ? [] : [i]);
      } else {
        const path = straightCells(p.size, pending, i);
        pending = null;
        finish(path);
      }
    }
    function hit(event) {
      const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cell]");
      return cell && cell.parentNode === board ? Number(cell.dataset.cell) : null;
    }
    board.addEventListener("pointerdown", event => {
      if (ui.locked || drag || event.button !== 0 || !event.isPrimary) return;
      const from = hit(event);
      if (from === null) return;
      drag = { id: event.pointerId, from, moved: false };
      board.setPointerCapture(event.pointerId);
      paintPreview([from]);
    });
    board.addEventListener("pointermove", event => {
      if (ui.locked || !drag || event.pointerId !== drag.id) return;
      const to = hit(event);
      if (to === null) return;
      if (to !== drag.from) drag.moved = true;
      paintPreview(straightCells(p.size, drag.from, to));
    });
    board.addEventListener("pointerup", event => {
      if (!drag || event.pointerId !== drag.id) return;
      const { from, moved } = drag;
      drag = null;
      const to = hit(event);
      if (to === from && !moved) {
        tap(from);
      } else {
        pending = null;
        finish(to === null ? [] : straightCells(p.size, from, to));
      }
    });
    function cancelDrag() {
      if (!drag) return;
      drag = null;
      paintPreview(pending === null ? [] : [pending]);
    }
    board.addEventListener("pointercancel", cancelDrag);
    board.addEventListener("lostpointercapture", cancelDrag);
    function submit() {
      if (ui.locked) return;
      ui.submit([...found].sort());
      confirm.disabled = true;
      cells.forEach(cell => { cell.disabled = true; });
    }
    const confirm = ui.button("포기하고 확인", submit);
    ui.onReveal(() => {
      paintPreview([]);
      p.placements.forEach(({ word, cells: route }) => {
        if (found.has(word)) return;
        labels.get(word).classList.add("pz-word_search-revealed-label");
        route.forEach(i => cells[i].classList.add("pz-word_search-revealed"));
      });
    });
  },

  check(p, response) {
    if (!Array.isArray(response) || response.length !== p.answer.length) return false;
    return response.every(word => typeof word === "string") &&
      PZ.eq(response.map(PZ.norm), p.answer);
  },
  wrong() { return []; }
});
})();
