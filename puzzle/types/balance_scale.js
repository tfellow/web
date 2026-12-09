(function () {
"use strict";

const SHAPES = ["●", "▲", "■", "◆", "★", "✚", "♥", "⬟"];
const pile = (shape, count = 1) => Array(count).fill(shape);
const weight = (pan, weights) => pan.reduce((sum, i) => sum + weights[i], 0);

function relations(rng, level, fixed) {
  const pick = (lo, hi, example) => fixed ? example : rng.int(lo, hi);
  const n = pick(1, 4, 3);
  const k = pick(2, 5, 4);
  const m = pick(2, 3, 2);
  switch (level) {
    case 1:
      return { count: 2, scales: [[[0], pile(1, k)]], left: pile(0, n) };
    case 2:
      return { count: 3, scales: [[[0], pile(1, k)], [[1], pile(2, m)]], left: pile(0, n) };
    case 3: {
      const copies = pick(3, 6, 5);
      const second = m * pick(1, 2, 2);
      return { count: 3, scales: [[pile(0, m), pile(1, copies)], [[1], pile(2, second)]], left: [...pile(0, n), 1] };
    }
    case 4: {
      const b = pick(2, 4, 2);
      const total = b + k;
      return { count: 3, scales: [[[0, 1], pile(2, total)], [[1], pile(2, b)]], left: [...pile(0, n), ...pile(1, m)] };
    }
    case 5: {
      const [a, b, c] = fixed ? [4, 5, 6] : rng.sample([2, 3, 4, 5, 6, 7], 3);
      const counts = [a + b - c, a + c - b, b + c - a];
      if (counts.some(v => v < 1 || v > 7)) return null;
      return {
        count: 4,
        scales: [[[0, 1], [2, ...pile(3, counts[0])]], [[0, 2], [1, ...pile(3, counts[1])]], [[1, 2], [0, ...pile(3, counts[2])]]],
        left: [...pile(0, n), ...pile(1, m - 1), 2]
      };
    }
  }
}

function solve(scales, count) {
  const matrix = scales.map(([left, right]) => {
    const row = Array(count + 1).fill(0);
    for (const i of left) row[i]++;
    for (const i of right) row[i]--;
    return row;
  });
  // Use one copy of the requested shape as the unit of weight.
  matrix.push([...Array(count - 1).fill(0), 1, 1]);
  for (let col = 0; col < count; col++) {
    const pivot = matrix.findIndex((row, i) => i >= col && Math.abs(row[col]) > 1e-9);
    if (pivot < 0) return null;
    [matrix[col], matrix[pivot]] = [matrix[pivot], matrix[col]];
    const divisor = matrix[col][col];
    matrix[col] = matrix[col].map(n => n / divisor);
    for (let i = 0; i < count; i++) {
      if (i === col) continue;
      const multiple = matrix[i][col];
      matrix[i] = matrix[i].map((n, j) => n - multiple * matrix[col][j]);
    }
  }
  const weights = matrix.map(row => Math.round(row[count]));
  return weights.every(n => n > 0) && scales.every(([left, right]) => weight(left, weights) === weight(right, weights))
    ? weights : null;
}

function makePuzzle(rng, level, fixed = false) {
  const data = relations(rng, level, fixed);
  if (!data) return null;
  const { count, scales, left } = data;
  const weights = solve(scales, count);
  if (!weights) return null;
  const symbols = fixed ? SHAPES.slice(0, count) : rng.sample(SHAPES, count);
  const target = symbols[count - 1];
  const answer = weight(left, weights);
  const copies = left.length;
  const mistakes = level === 1
    ? [weights[0] + copies, weights[0] * (copies + 1), weights[0] * (copies - 1), answer - 1, answer + 1]
    : [answer - weights[0], answer + weights[0], weight(left, weights.map((n, i) => i === 0 ? weights[1] : n)), answer - 1, answer + 1];
  const distractors = PZ.uniq(mistakes).filter(n => n > 0 && n !== answer).slice(0, 3);
  const shownWeights = symbols.slice(0, -1).map((shape, i) => `${shape} 1개는 ${target} ${weights[i]}개`).join(", ");
  const hints = [
    [],
    ["위 저울에서 무게가 같은 두 접시를 비교해 봐요.", `위 저울에서 ${symbols[0]} 1개와 무게가 같은 ${target}의 개수를 세고, 그 수에 마지막 왼쪽 접시의 ${symbols[0]} 개수를 곱해 봐요.`],
    [`${symbols[1]} 1개가 ${target} 몇 개와 무게가 같은지 먼저 세어 봐요.`, `${symbols[0]} 1개와 무게가 같은 ${symbols[1]} 모양을 모두 ${target} 모양으로 바꿔 봐요.`],
    [`${symbols[1]} 모양을 모두 같은 무게의 ${target} 모양으로 바꿔 봐요.`, `같은 모양이 여러 개 올라가 있으면 그 무게를 개수로 나눠 봐요.`],
    [`${symbols[1]} 모양만 올라간 접시를 보고 ${symbols[1]}의 무게를 구해 봐요.`, `두 모양이 섞인 저울의 양쪽 접시에서 같은 무게만큼 덜어 내면 ${symbols[0]}만 남아요.`],
    ["위 저울 두 개의 왼쪽끼리, 오른쪽끼리 합쳐서 생각해 봐요.", `양쪽에 공통으로 놓인 모양을 덜어 내면 남은 무게를 ${target}의 개수로 나타낼 수 있어요.`]
  ][level];
  const drawnScales = scales.map(([a, b]) => [a, b].map(pan => pan.map(i => symbols[i])));
  if (level >= 4 && !fixed) drawnScales.reverse();
  return {
    scales: drawnScales, left: left.map(i => symbols[i]), target, answer,
    prompt: `위 저울들은 균형이 맞아요. 마지막 저울도 균형을 이루려면 오른쪽에 ${target} 몇 개가 필요할까요?`,
    options: rng.shuffle([answer, ...distractors]),
    explain: `저울의 양쪽 무게를 비교하면 ${PZ.josa(shownWeights, "이에요/예요")}. 마지막 왼쪽 접시의 무게를 모두 더하면 ${target} ${answer}개와 같아요.`,
    hints
  };
}

function drawScale(left, right, index, target) {
  const svg = PZ.svg;
  const x1 = 86;
  const x2 = 274;
  const tilt = target ? 9 : 0;
  const className = "pz-balance_scale-";
  function pan(x, beam, items) {
    const y = beam + 58;
    const tokens = items.map((item, i) => {
      const rowSize = Math.min(5, items.length - Math.floor(i / 5) * 5);
      return svg("text", {
        class: className + (item === "?" ? "unknown" : "token"), x: x + ((i % 5) - (rowSize - 1) / 2) * 19,
        y: y - 7 - Math.floor(i / 5) * 20, "text-anchor": "middle", "font-family": "inherit", "font-size": 19
      }, [item]);
    });
    return svg("g", {}, [
      svg("path", { class: className + "cord", d: `M${x} ${beam} L${x - 58} ${y} M${x} ${beam} L${x + 58} ${y}` }),
      svg("path", { class: className + "pan", d: `M${x - 62} ${y} H${x + 62} L${x + 55} ${y + 7} H${x - 55} Z` }),
      ...tokens
    ]);
  }
  const label = target
    ? `마지막 저울, 왼쪽 ${left.join(" ")}, 오른쪽 ${target} 개수는 빈칸`
    : `${index + 1}번째 균형 저울, 왼쪽 ${left.join(" ")}, 오른쪽 ${right.join(" ")}`;
  return svg("g", { transform: `translate(0 ${index * 103})`, role: "img", "aria-label": label }, [
    svg("path", { class: className + "stand", d: "M180 23 L203 92 H157 Z" }),
    svg("line", { class: className + "beam", x1, x2, y1: 24 + tilt, y2: 24 - tilt }),
    svg("circle", { class: className + "pin", cx: 180, cy: 24, r: 5 }),
    pan(x1, 24 + tilt, left), pan(x2, 24 - tilt, right)
  ]);
}

PZ.register({
  id: "balance_scale", zone: "number", en: "Balance Scale", ko: "저울", icon: "⚖️",
  desc: "균형 잡힌 저울을 보고 모양의 무게를 비교해요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 60; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    const index = p.scales.length;
    const last = drawScale(p.left, [p.target, "?"], index, p.target);
    el.appendChild(PZ.svg("svg", { viewBox: `0 0 360 ${(index + 1) * 103}`, class: "pz-svg pz-balance_scale-board", role: "group", "aria-label": "양팔 저울" }, [
      ...p.scales.map(([left, right], i) => drawScale(left, right, i)), last
    ]));
    ui.choices(p.options, { cols: 2, render: option => `${option}개` });
  },
  check(p, response) { return response === p.answer; }
});
})();
