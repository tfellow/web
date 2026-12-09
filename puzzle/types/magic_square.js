(function () {
"use strict";

const BASE = {
  3: [[8, 1, 6], [3, 5, 7], [4, 9, 2]],
  4: [[16, 2, 3, 13], [5, 11, 10, 8], [9, 7, 6, 12], [4, 14, 15, 1]]
};
const MASKS = [[], [0, 1], [0, 1, 2, 4], [0, 1, 2, 3, 4, 6], [0, 1, 2, 5], [0, 1, 2, 3, 5, 6, 8, 12]];

function lines(size) {
  const rows = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => r * size + c));
  const columns = rows[0].map((_, c) => rows.map(row => row[c]));
  return [
    ...rows.map((cells, i) => ({ cells, name: `${i + 1}번째 행` })),
    ...columns.map((cells, i) => ({ cells, name: `${i + 1}번째 열` })),
    { cells: rows.map((row, i) => row[i]), name: "왼쪽 위에서 오른쪽 아래로 내려가는 대각선" },
    { cells: rows.map((row, i) => row[size - i - 1]), name: "오른쪽 위에서 왼쪽 아래로 내려가는 대각선" }
  ];
}

const LINES = { 3: lines(3), 4: lines(4) };

function solve(puzzle, size, total) {
  const values = puzzle.slice();
  const rounds = [];
  while (true) {
    const updates = new Map();
    for (const line of LINES[size]) {
      const blanks = line.cells.filter(i => values[i] === null);
      const known = line.cells.map(i => values[i]).filter(n => n !== null);
      const remaining = total - known.reduce((sum, n) => sum + n, 0);
      if (!blanks.length && remaining !== 0) return null;
      if (blanks.length !== 1) continue;
      const cell = blanks[0];
      if (updates.has(cell) && updates.get(cell).value !== remaining) return null;
      if (!updates.has(cell)) updates.set(cell, { cell, value: remaining, known, line: line.name });
    }
    if (!updates.size) return values.includes(null) ? null : { values, rounds };
    for (const { cell, value } of updates.values()) values[cell] = value;
    rounds.push([...updates.values()]);
  }
}

function makePuzzle(rng, level, fixed = false) {
  const size = level <= 3 ? 3 : 4;
  const rotations = rng.int(0, 3);
  const reflect = rng.chance(0.5);
  const multiplier = level === 1 ? 1 : rng.int(1, level >= 4 ? 3 : 2);
  const offset = rng.int(0, level === 1 ? 12 : 18);
  let square = BASE[size].map(row => (reflect ? row.slice().reverse() : row).map(n => n * multiplier + offset));
  for (let i = 0; i < rotations; i++) square = square[0].map((_, c) => square.map(row => row[c]).reverse());
  const total = square[0].reduce((sum, n) => sum + n, 0);
  const values = square.flat();
  const blankCount = [0, 2, rng.int(3, 4), 6, rng.int(4, 5), 8][level];
  const blanks = fixed ? MASKS[level] : rng.sample(values.map((_, i) => i), blankCount);
  const grid = values.map((n, i) => blanks.includes(i) ? null : n);
  const solution = solve(grid, size, total);
  const depth = level === 5 ? 3 : level >= 3 ? 2 : 1;
  if (!solution || solution.rounds.length < depth || !PZ.eq(values, solution.values)) return null;

  const lastRound = solution.rounds[solution.rounds.length - 1];
  const { cell, value, line, known } = rng.pick(lastRound);
  const first = solution.rounds[0][0];
  const calculation = `${total} − (${known.join(" + ")}) = ${PZ.josa(value, "이/가")} 돼요.`;
  const explain = solution.rounds.length === 1
    ? `${line}의 합도 ${PZ.josa(total, "이/가")} 되어야 해요. ${calculation}`
    : `${first.line}부터 빈칸을 하나씩 채워요. 마지막으로 ${line}에서 ${calculation}`;
  return {
    size, grid, solution: values, total, question: cell, answer: value,
    prompt: "가로줄, 세로줄, 두 대각선의 합이 모두 같아요. ?에 들어갈 수를 구해 보세요.",
    explain,
    hints: ["빈칸이 하나뿐인 줄부터 찾아봐요.", `${first.line}에서 마법의 합과 보이는 수들의 합을 비교해 봐요.`]
  };
}

PZ.register({
  id: "magic_square", zone: "number", en: "Magic Square", ko: "마방진", icon: "▣",
  desc: "가로, 세로, 대각선의 합을 맞춰요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 80; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    const blanks = [];
    const rows = Array.from({ length: p.size }, (_, row) => PZ.h("tr", {}, p.grid.slice(row * p.size, (row + 1) * p.size).map((n, col) => {
      const i = row * p.size + col;
      const isQuestion = i === p.question;
      const cell = PZ.h("td", {
        class: isQuestion ? "pz-magic_square-question" : n === null ? "pz-magic_square-blank" : "",
        text: isQuestion ? "?" : n === null ? "" : n,
        "aria-label": n === null ? (isQuestion ? "구할 칸" : "빈칸") : null
      });
      if (n === null) blanks.push([i, cell]);
      return cell;
    })));
    el.appendChild(PZ.h("table", { class: "pz-magic_square-board", "aria-label": "마방진" }, [
      PZ.h("caption", { class: "pz-magic_square-total", text: `마법의 합 ${p.total}` }), PZ.h("tbody", {}, rows)
    ]));
    ui.input({ type: "number", placeholder: "?에 들어갈 수", maxlength: 4 });
    ui.onReveal(() => {
      for (const [i, cell] of blanks) {
        cell.textContent = p.solution[i];
        cell.removeAttribute("aria-label");
      }
    });
  },
  check(p, response) { return response === p.answer; },
  wrong(p) { return p.answer + 1; }
});
})();
