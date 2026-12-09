(() => {
"use strict";

const levels = [
  [7, 5, 6, 5, ["A1"]],
  [8, 6, 7, 6, ["A1", "A2"]],
  [9, 7, 9, 6, ["A2"]],
  [10, 9, 10, 7, ["B1", "A2"]],
  [11, 10, 12, 7, ["B1", "B2"]]
];
const fallback = [
  ["apple", "A1", "사과", "A crunchy round fruit that can be red or green"],
  ["bird", "A1", "새", "An animal with feathers and wings"],
  ["bread", "A1", "빵", "A baked food made from flour"],
  ["cake", "A1", "케이크", "A sweet food often served at birthday parties"],
  ["chair", "A1", "의자", "A seat for one person with a back"],
  ["desk", "A1", "책상", "A table where you write or study"],
  ["duck", "A1", "오리", "A bird that swims and goes quack"],
  ["fish", "A1", "물고기", "An animal that lives in water and has fins"],
  ["hand", "A1", "손", "The part of your body with five fingers"],
  ["heart", "A1", "심장", "The organ that pumps blood around your body"],
  ["lemon", "A1", "레몬", "A brightly colored, very sour fruit"],
  ["milk", "A1", "우유", "A white drink that comes from cows"],
  ["rain", "A1", "비", "Drops of water that fall from clouds"],
  ["sand", "A2", "모래", "Tiny grains found at beaches"],
  ["shelf", "A2", "선반", "A flat board used to hold books or other things"],
  ["soup", "A1", "수프", "A liquid meal eaten with a spoon"],
  ["star", "A1", "별", "A point of light you see in the night sky"],
  ["tea", "A1", "차", "A drink often made from dried leaves in hot water"],
  ["tiger", "A1", "호랑이", "A big wild cat with dark stripes"],
  ["train", "A1", "기차", "A connected group of vehicles that runs on tracks"],
  ["tree", "A1", "나무", "A tall plant with a hard trunk and branches"],
  ["cloud", "A2", "구름", "A shape in the sky made of tiny drops of water"],
  ["bridge", "A2", "다리", "A structure that lets you cross above a river or road"],
  ["pocket", "A2", "주머니", "A small bag sewn into clothes"],
  ["turtle", "A2", "거북이", "An animal with a hard shell on its back"],
  ["window", "A1", "창문", "A glass opening that lets light into a room"],
  ["balance", "B1", "균형", "The ability to stay steady without falling"],
  ["harvest", "B1", "수확", "The time when farmers gather their crops"],
  ["shelter", "B1", "피난처", "A place that protects you from rain or wind"],
  ["whisper", "B1", "속삭이다", "To speak in a very quiet voice"]
].map(([w, lv, ko, clue]) => ({ w, lv, ko, clue }));

const ACROSS = 1, DOWN = 2;

function layout(rng, size, count, entries) {
  // Padding leaves a blank border for all side and end checks.
  const stride = size + 2;
  const letters = Array(stride * stride).fill("");
  const directions = new Uint8Array(letters.length);
  const index = new Map();
  for (const entry of entries) {
    for (let i = 0; i < entry.w.length; i++) {
      const letter = entry.w[i];
      if (!index.has(letter)) index.set(letter, []);
      index.get(letter).push({ entry, offset: i });
    }
  }
  const placed = [], used = new Set();
  const step = dir => dir === ACROSS ? 1 : stride;

  function put(placement) {
    const { entry, start, dir } = placement;
    const move = step(dir);
    for (let i = 0; i < entry.w.length; i++) {
      const pos = start + i * move;
      letters[pos] = entry.w[i];
      directions[pos] |= dir;
    }
    placed.push(placement);
    used.add(entry.w);
  }
  function remove() {
    const { entry, start, dir } = placed.pop();
    const move = step(dir);
    for (let i = 0; i < entry.w.length; i++) {
      const pos = start + i * move;
      directions[pos] ^= dir;
      if (!directions[pos]) letters[pos] = "";
    }
    used.delete(entry.w);
  }
  function score(entry, row, col, dir) {
    const { w } = entry;
    if (row < 1 || col < 1 ||
        row + (dir === DOWN ? w.length - 1 : 0) > size ||
        col + (dir === ACROSS ? w.length - 1 : 0) > size) return -1;
    const start = row * stride + col;
    const move = step(dir), side = step(dir === ACROSS ? DOWN : ACROSS);
    if (letters[start - move] || letters[start + move * w.length]) return -1;

    let crosses = 0;
    for (let i = 0; i < w.length; i++) {
      const pos = start + move * i;
      if (letters[pos]) {
        if (letters[pos] !== w[i] || directions[pos] & dir) return -1;
        crosses++;
      } else if (letters[pos - side] || letters[pos + side]) return -1;
    }
    return crosses ? 6 * crosses - w.length / 5 : -1;
  }
  function candidates() {
    const frontier = [];
    for (let pos = stride + 1; pos < letters.length - stride; pos++) {
      if (directions[pos] === ACROSS || directions[pos] === DOWN) frontier.push(pos);
    }
    const result = [];
    const seen = new Set();
    for (const pos of rng.shuffle(frontier)) {
      const dir = directions[pos] === ACROSS ? DOWN : ACROSS;
      const row = Math.floor(pos / stride), col = pos % stride;
      const matching = index.get(letters[pos]);
      const shift = rng.int(0, matching.length - 1);
      for (let i = 0; i < matching.length; i++) {
        const { entry, offset } = matching[(shift + i) % matching.length];
        if (used.has(entry.w)) continue;
        const r = row - (dir === DOWN ? offset : 0);
        const c = col - (dir === ACROSS ? offset : 0);
        const rank = score(entry, r, c, dir);
        if (rank < 0) continue;
        const start = r * stride + c;
        const key = `${start}:${dir}:${entry.w}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({ entry, start, dir, rank });
        if (result.length === 16) return result.sort((a, b) => b.rank - a.rank);
      }
    }
    return result.sort((a, b) => b.rank - a.rank);
  }
  let visits = 0;
  function extend() {
    if (placed.length === count) return true;
    if (++visits > 44) return false;
    for (const candidate of candidates().slice(0, 4)) {
      put(candidate);
      if (extend()) return true;
      remove();
    }
    return false;
  }
  const root = rng.pick(entries);
  const dir = rng.chance(0.5) ? ACROSS : DOWN;
  const center = Math.ceil(size / 2) + rng.int(-1, 1);
  const from = 1 + Math.floor((size - root.w.length) / 2);
  const start = dir === ACROSS ? center * stride + from : from * stride + center;
  put({ entry: root, start, dir });
  if (!extend()) return null;
  return placed.map(({ entry, start, dir }) => ({
    entry, row: Math.floor(start / stride) - 1, col: start % stride - 1, dir
  }));
}

function build(rng, size, count, entries, attempts) {
  if (entries.length < count) return null;
  for (let i = 0; i < attempts; i++) {
    const placed = layout(rng, size, count, rng.sample(entries, Math.min(entries.length, 90)));
    if (placed) return placed;
  }
  return null;
}

const cellKey = (row, col) => `${row},${col}`;

PZ.register({
  id: "crossword", zone: "word", en: "Crossword", ko: "크로스워드",
  icon: "🧩", desc: "가로와 세로 단서를 읽고 빈칸을 채워요", levels: 5,

  generate(rng, level, ctx) {
    const [size, min, max, maxLength, bands] = levels[level - 1];
    const count = rng.int(min, max);
    const fits = ({ w }) => w.length <= maxLength;
    const entries = (ctx.words || []).filter(fits);
    const nearBands = new Set(levels.flatMap(([, , , , group], i) =>
      Math.abs(i + 1 - level) === 1 ? group : []));
    const preferred = entries.filter(e => bands.includes(e.lv));
    const nearby = entries.filter(e => bands.includes(e.lv) || nearBands.has(e.lv));
    const reserve = fallback.filter(fits);
    const placed = build(rng, size, count, preferred, 5) ||
      build(rng, size, count, nearby, 3) ||
      build(rng, size, count, entries, 3) ||
      build(rng, size, count, reserve, 6) ||
      build(PZ.rng("crossword-reserve-" + level), size, min, reserve, 36);

    // Match conventional numbering: a shared start has one number, assigned in reading order.
    placed.sort((a, b) => a.row - b.row || a.col - b.col || a.dir - b.dir);
    const numbers = new Map();
    const answer = {};
    const clues = placed.map(({ entry, row, col, dir }) => {
      const start = cellKey(row, col);
      if (!numbers.has(start)) numbers.set(start, numbers.size + 1);
      const cells = Array.from(entry.w, (letter, i) => {
        const key = cellKey(row + (dir === DOWN ? i : 0), col + (dir === ACROSS ? i : 0));
        answer[key] = letter;
        return key;
      });
      return { no: numbers.get(start), dir, cells, clue: entry.clue, meaning: entry.ko };
    });
    const example = placed[0], side = example.dir === ACROSS ? "가로" : "세로";
    // 힌트 1을 누르면 모든 단서 옆에 우리말 뜻이 나타나요 (render 의 ui.onHint).
    const hint = "단서마다 우리말 뜻을 보여 줄게요. 가로와 세로가 만나는 칸에는 같은 글자가 들어가요.";
    // Each white square, including blank squares in a submission, has a zero-based "row,col" key.
    return {
      prompt: "가로와 세로 단서를 읽고 칸을 눌러 영어 글자를 써요.",
      answer, size, clues,
      explain: "가로와 세로에서 만나는 두 단어는 교차하는 칸의 글자가 같아요.",
      hints: [hint, `${side} 1번의 첫 글자는 ${PZ.josa(example.entry.w[0], "이에요/예요")}.`]
    };
  },

  render(el, p, ui) {
    const h = PZ.h;
    const scroller = h("div", { class: "pz-crossword-scroll" });
    const board = h("div", { class: "pz-crossword-board", role: "group", "aria-label": "크로스워드 글자판" });
    board.style.setProperty("--pz-crossword-size", p.size);
    const keyboard = h("input", {
      class: "pz-crossword-keyboard", type: "text", tabindex: "-1", inputmode: "text", lang: "en",
      autocapitalize: "off", autocomplete: "off", spellcheck: "false", "aria-label": "선택한 칸에 영어 글자 입력"
    });
    // Keep a character in the input so mobile keyboards can emit a backward deletion at a blank cell.
    const marker = "·";
    function resetKeyboard() {
      keyboard.value = marker;
      keyboard.setSelectionRange(marker.length, marker.length);
    }

    const values = Object.fromEntries(Object.keys(p.answer).map(key => [key, ""]));
    const owners = new Map(), starts = new Map(), tiles = new Map(), buttons = new Map();
    for (const clue of p.clues) {
      starts.set(clue.cells[0], clue.no);
      for (const key of clue.cells) {
        if (!owners.has(key)) owners.set(key, []);
        owners.get(key).push(clue);
      }
    }
    let selected = null, current = null;
    function paint() {
      for (const [key, { button }] of tiles) {
        button.classList.toggle("pz-crossword-selected", !!selected?.cells.includes(key));
        button.classList.toggle("pz-crossword-current", key === current);
      }
      for (const [clue, button] of buttons) {
        button.classList.toggle("pz-crossword-selected-clue", clue === selected);
        button.setAttribute("aria-pressed", String(clue === selected));
      }
    }
    function write(key, letter) {
      values[key] = letter;
      const { symbol, button, label } = tiles.get(key);
      symbol.textContent = letter;
      button.setAttribute("aria-label", letter ? `${label} ${letter}` : `${label} 빈칸`);
    }
    function scrollToCell(key) {
      const cell = tiles.get(key).button;
      const viewport = scroller.getBoundingClientRect(), box = cell.getBoundingClientRect();
      if (box.left < viewport.left) scroller.scrollLeft -= viewport.left - box.left;
      if (box.right > viewport.right) scroller.scrollLeft += box.right - viewport.right;
    }
    function select(clue, key) {
      if (ui.locked) return;
      selected = clue;
      current = key;
      paint();
      scrollToCell(key);
      resetKeyboard();
      keyboard.focus({ preventScroll: true });
    }
    function selectCell(key) {
      const available = owners.get(key);
      const existing = available.indexOf(selected);
      const clue = key === current && existing >= 0 ? available[(existing + 1) % available.length] :
        available.find(word => word.dir === selected?.dir) || available[0];
      select(clue, key);
    }
    for (let row = 0; row < p.size; row++) {
      for (let col = 0; col < p.size; col++) {
        const key = cellKey(row, col);
        if (!owners.has(key)) {
          board.appendChild(h("span", { class: "pz-crossword-block", "aria-hidden": "true" }));
          continue;
        }
        const label = `${row + 1}행 ${col + 1}열`;
        const symbol = h("span", { class: "pz-crossword-letter", "aria-hidden": "true" });
        const button = h("button", {
          type: "button", class: "pz-crossword-cell", "aria-label": `${label} 빈칸`,
          onclick: () => selectCell(key)
        }, [
          starts.has(key) ? h("span", { class: "pz-crossword-number", text: starts.get(key), "aria-hidden": "true" }) : null,
          symbol
        ]);
        tiles.set(key, { symbol, button, label });
        board.appendChild(button);
      }
    }
    scroller.append(board);
    const sections = h("div", { class: "pz-crossword-clues" });
    for (const [dir, heading] of [[ACROSS, "가로"], [DOWN, "세로"]]) {
      const list = h("div", { role: "group", "aria-label": heading });
      list.appendChild(h("h3", { text: heading }));
      for (const clue of p.clues.filter(item => item.dir === dir)) {
        const button = h("button", {
          type: "button", class: "pz-crossword-clue", "aria-pressed": "false",
          onclick: () => select(clue, clue.cells.find(key => !values[key]) || clue.cells[0])
        }, [
          h("span", { text: `${clue.no}. ` }),
          h("span", { lang: "en", text: clue.clue }),
          clue.meaning ? h("span", { class: "pz-crossword-meaning", text: ` (${clue.meaning})` }) : null
        ]);
        buttons.set(clue, button);
        list.appendChild(button);
      }
      sections.appendChild(list);
    }
    const content = h("div", { class: "pz-crossword-content" }, [scroller, keyboard, sections]);
    el.appendChild(content);
    const showKo = () => el.classList.add("pz-crossword-show-ko");
    if (ui.onHint) ui.onHint(i => { if (i === 0) showKo(); });
    ui.onReveal(showKo);

    function backspace() {
      const i = selected.cells.indexOf(current);
      if (!values[current] && i > 0) {
        current = selected.cells[i - 1];
        write(current, "");
      } else {
        write(current, "");
        if (i > 0) current = selected.cells[i - 1];
      }
      paint();
      scrollToCell(current);
    }
    function typeLetters(raw) {
      let i = selected.cells.indexOf(current);
      for (const letter of PZ.norm(raw)) {
        if (!/[a-z]/.test(letter)) continue;
        if (i === selected.cells.length) break;
        write(selected.cells[i++], letter);
      }
      current = selected.cells[Math.min(i, selected.cells.length - 1)];
      paint();
      scrollToCell(current);
    }
    keyboard.addEventListener("keydown", event => {
      if (event.key === "Backspace" && selected && !ui.locked && !event.isComposing) {
        event.preventDefault();
        backspace();
        resetKeyboard();
      } else if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        submit();
      }
    });
    keyboard.addEventListener("input", event => {
      if (!selected || ui.locked || event.isComposing) return;
      if (event.inputType === "deleteContentBackward") backspace();
      else typeLetters(keyboard.value);
      resetKeyboard();
    });
    keyboard.addEventListener("compositionend", () => {
      if (selected && !ui.locked) typeLetters(keyboard.value);
      resetKeyboard();
    });
    resetKeyboard();
    function submit() {
      if (ui.locked) return;
      ui.submit({ ...values });
      confirm.disabled = keyboard.disabled = true;
      for (const { button } of tiles.values()) button.disabled = true;
      for (const button of buttons.values()) button.disabled = true;
    }
    const confirm = ui.button("확인", submit);
    ui.onReveal(answer => {
      current = selected = null;
      paint();
      for (const [key, letter] of Object.entries(answer)) write(key, letter);
      board.classList.add("pz-crossword-revealed");
    });
  },

  check(p, response) {
    if (!response || typeof response !== "object" || Array.isArray(response)) return false;
    const keys = Object.keys(p.answer);
    return Object.keys(response).length === keys.length && keys.every(key =>
      Object.hasOwn(response, key) && typeof response[key] === "string" && PZ.norm(response[key]) === p.answer[key]);
  },
  wrong(p) { return Object.fromEntries(Object.keys(p.answer).map(key => [key, ""])); }
});
})();
