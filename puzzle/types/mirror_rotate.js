(() => {
"use strict";

const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const operations = {
  lr: "좌우로 뒤집기", ud: "위아래로 뒤집기",
  cw: "시계 방향으로 90° 돌리기", ccw: "반시계 방향으로 90° 돌리기", half: "180° 돌리기"
};
const commands = {
  lr: "좌우로 뒤집어요.", ud: "위아래로 뒤집어요.",
  cw: "시계 방향으로 90° 돌려요.", ccw: "반시계 방향으로 90° 돌려요.", half: "180° 돌려요."
};
const order = ([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2;
const turns = [[], ["cw"], ["half"], ["ccw"]];
const transforms = [...turns, ...turns.map(steps => [...steps, "lr"])];

function apply(point, size, steps) {
  const end = size - 1;
  return steps.reduce(([r, c], step) => ({
    lr: [r, end - c], ud: [end - r, c], cw: [c, end - r], ccw: [end - c, r], half: [end - r, end - c]
  })[step], point);
}

function transform(figure, size, steps) {
  return {
    cells: figure.cells.map(cell => apply(cell, size, steps)).sort(order),
    mark: figure.mark ? apply(figure.mark, size, steps) : null
  };
}

function signature(cells) {
  const r0 = Math.min(...cells.map(cell => cell[0]));
  const c0 = Math.min(...cells.map(cell => cell[1]));
  return JSON.stringify(cells.map(([r, c]) => [r - r0, c - c0]));
}

function grow(rng, size, length) {
  const cells = [[rng.int(0, size - 1), rng.int(0, size - 1)]];
  const visited = new Set(cells.map(String));
  while (cells.length < length) {
    const candidates = cells.flatMap(([r, c]) => directions.map(([dr, dc]) => [r + dr, c + dc]))
      .filter(([r, c]) => r >= 0 && c >= 0 && r < size && c < size && !visited.has(String([r, c])));
    const cell = rng.pick(candidates);
    cells.push(cell);
    visited.add(String(cell));
  }
  return cells.sort(order);
}

function corners(cells) {
  const rows = cells.map(cell => cell[0]);
  const cols = cells.map(cell => cell[1]);
  const edges = values => [Math.min(...values), Math.max(...values)];
  const horizontal = edges(rows);
  const vertical = edges(cols);
  return cells.filter(([r, c]) => horizontal.includes(r) && vertical.includes(c));
}

function plan(rng, level) {
  if (level === 1) return ["lr"];
  if (level === 2) return [rng.pick(["cw", "ccw"])];
  if (level === 3) return [rng.pick(["ud", "half"])];
  const turn = rng.pick(["cw", "ccw"]);
  const flip = rng.pick(["lr", "ud"]);
  return level === 4 ? [turn, flip] : [flip, turn];
}

function build(rng, level, safe = false) {
  const size = level <= 2 ? 4 : 5;
  const cells = safe ? [[0, 1], [0, 2], [1, 0], [1, 1], [2, 1]] : grow(rng, size, rng.int(level <= 2 ? 5 : 6, level === 1 ? 6 : level === 2 ? 7 : 8));
  const cornerCells = corners(cells);
  if (level === 5 && !cornerCells.length) return null;
  const figure = { cells, mark: level < 3 ? null : rng.pick(level === 5 ? cornerCells : cells) };
  const images = transforms.map(steps => transform(figure, size, steps));
  if (new Set(images.map(image => signature(image.cells))).size !== 8) return null;
  const steps = plan(rng, level);
  const answer = transform(figure, size, steps);
  const preferred = steps.length > 1
    ? [steps.slice().reverse(), [steps[0]], [steps[1]], []]
    : [[], level === 1 ? ["ud"] : ["half"]];
  const distinct = new Map();
  for (const option of [...preferred.map(steps => transform(figure, size, steps)), ...rng.shuffle(images)]) {
    if (!PZ.eq(option, answer)) distinct.set(JSON.stringify(option), option);
  }
  const count = level <= 2 ? 4 : 5;
  const options = rng.shuffle([answer, ...[...distinct.values()].slice(0, count - 1)]);
  if (options.filter(option => PZ.eq(option, transform(figure, size, steps))).length !== 1) return null;

  const task = steps.map(step => operations[step]);
  const prompt = steps.length === 1
    ? (steps[0] === "lr" ? "도형을 좌우로 뒤집은 모습을 고르세요."
      : task[0].replace(/뒤집기$/, "뒤집은").replace(/돌리기$/, "돌린") + " 모습을 고르세요.")
    : "① " + task[0] + " → ② " + task[1] + " 순서로 바꾼 모습을 고르세요.";
  return {
    prompt, size, figure, colour: rng.int(level <= 2 ? 0 : 2, 3), steps, options, answer,
    hints: [level >= 3 ? "색칠된 점이 어느 칸으로 옮겨 가는지 먼저 생각해 봐요."
      : "가장 눈에 띄는 칸 하나가 어디로 옮겨 가는지 생각해 봐요.",
    steps.length === 1 ? "격자의 가운데를 기준으로 칸의 위치를 바꿔 봐요."
      : "첫 번째 동작이 끝난 모습을 그려 본 다음, 그 그림에 두 번째 동작을 해 봐요."],
    explain: steps.length === 1 ? "격자의 가운데를 기준으로 " + commands[steps[0]] +
      (figure.mark ? " 색칠된 점도 도형과 함께 움직여요." : "")
      : "먼저 " + commands[steps[0]] + " 그다음 " + commands[steps[1]] + " 점도 도형과 함께 움직여요."
  };
}

function draw(figure, size, colour, cls) {
  const svg = PZ.svg;
  const step = 100 / size;
  const filled = new Set(figure.cells.map(String));
  const marked = String(figure.mark);
  const cells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const x = c * step;
      const y = r * step;
      const key = String([r, c]);
      cells.push(svg("rect", { x: x + 0.7, y: y + 0.7, width: step - 1.4, height: step - 1.4,
        fill: filled.has(key) ? (figure.mark ? "var(--pz-accent)" : "var(--pz-c" + (colour + 1) + ")") : "var(--pz-soft)",
        class: filled.has(key) ? "pz-mirror_rotate-filled" : "pz-mirror_rotate-empty" }));
      if (key === marked) cells.push(svg("circle", { cx: x + step / 2, cy: y + step / 2,
        r: step / 6, fill: "var(--pz-c" + (colour + 1) + ")", class: "pz-mirror_rotate-mark" }));
    }
  }
  return svg("svg", { viewBox: "-1 -1 102 102", class: cls, role: "img",
    "aria-label": "채워진 칸으로 된 도형" }, cells);
}

PZ.register({
  id: "mirror_rotate", zone: "figure", en: "Mirror and Rotate", ko: "거울·회전",
  icon: "🔄", desc: "도형을 뒤집거나 돌렸을 때의 모양을 찾아요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(rng, level, true);
  },
  check(p, response) {
    return PZ.eq(transform(p.figure, p.size, p.steps), response);
  },
  render(el, p, ui) {
    el.append(draw(p.figure, p.size, p.colour, "pz-svg pz-mirror_rotate-board"));
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: option => draw(option, p.size, p.colour, "pz-mirror_rotate-choice") });
    choices.classList.add("pz-mirror_rotate-options");
  }
});
})();
