(() => {
"use strict";

const digitNames = "0123456789".split("");
const operators = ["+", "−"];
const digitSegments = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const bitCount = mask => {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
};
const masks = Object.fromEntries(digitNames.map((digit, i) =>
  [digit, [...digitSegments[i]].reduce((mask, segment) => mask | (1 << "abcdefg".indexOf(segment)), 0)]));
Object.assign(masks, { "+": 3, "−": 1, "=": 3 });

const steps = Object.fromEntries(Object.keys(masks).map(glyph => {
  const pool = glyph === "=" ? ["="] : operators.includes(glyph) ? operators : digitNames;
  return [glyph, pool.map(to => ({
    to, removed: bitCount(masks[glyph] & ~masks[to]), added: bitCount(masks[to] & ~masks[glyph])
  }))];
}));

function layout(a, op, b, result) {
  return [...String(a), op, ...String(b), "=", ...String(result)];
}

function parts(tokens) {
  const operatorAt = tokens.findIndex(glyph => operators.includes(glyph));
  const equalsAt = tokens.indexOf("=");
  return [tokens.slice(0, operatorAt).join(""), tokens[operatorAt],
    tokens.slice(operatorAt + 1, equalsAt).join(""), tokens.slice(equalsAt + 1).join("")];
}

const calculate = (a, op, b) => op === "+" ? Number(a) + Number(b) : Number(a) - Number(b);

function error(tokens) {
  const [a, op, b, value] = parts(tokens);
  return Math.abs(calculate(a, op, b) - Number(value));
}

const arithmetic = tokens => error(tokens) === 0;
const hasAtMostOneZero = tokens => tokens.filter(glyph => glyph === "0").length <= 1;

function display(tokens) {
  const [a, op, b, value] = parts(tokens);
  return a + " " + op + " " + b + " = " + value;
}

function leadingIndices(tokens) {
  return [0, tokens.findIndex(glyph => operators.includes(glyph)) + 1, tokens.indexOf("=") + 1]
    .filter(index => digitNames.includes(tokens[index + 1]));
}

function enumerate(tokens, moves, include, cap = Infinity) {
  const leading = leadingIndices(tokens);
  const alternatives = tokens.map((glyph, i) => steps[glyph].filter(change => change.to !== "0" || !leading.includes(i)));
  const found = [];
  const candidate = tokens.slice();
  function search(index, removed, added) {
    if (index === tokens.length) {
      if (!removed && !added && include(candidate)) found.push(candidate.slice());
      return;
    }
    for (const change of alternatives[index]) {
      if (change.removed > removed || change.added > added) continue;
      candidate[index] = change.to;
      search(index + 1, removed - change.removed, added - change.added);
      if (found.length === cap) return;
    }
  }
  search(0, moves, moves);
  return found;
}

function changes(from, to) {
  const removed = [];
  const added = [];
  for (const [i, glyph] of from.entries()) {
    for (let segment = 0; segment < 7; segment++) {
      const bit = 1 << segment;
      if (masks[glyph] & bit && !(masks[to[i]] & bit)) removed.push([i, segment]);
      if (masks[to[i]] & bit && !(masks[glyph] & bit)) added.push([i, segment]);
    }
  }
  return { removed, added };
}

function singleDigitPuzzles() {
  const candidates = new Map();
  for (let a = 0; a < 10; a++) {
    for (let b = 0; b < 10; b++) {
      for (const op of operators) {
        const value = op === "+" ? a + b : a - b;
        if (value < 0 || value > 9) continue;
        const answer = layout(a, op, b, value);
        for (const tokens of enumerate(answer, 1, option => !arithmetic(option))) {
          const key = tokens.join("");
          if (candidates.has(key)) candidates.set(key, null);
          else candidates.set(key, { tokens, answer });
        }
      }
    }
  }
  return [...candidates.values()].filter(Boolean).map(puzzle => {
    const { removed, added } = changes(puzzle.tokens, puzzle.answer);
    const from = removed[0][0];
    const to = added[0][0];
    const sign = puzzle.tokens.findIndex(glyph => operators.includes(glyph));
    return { ...puzzle, kind: from === to ? "within" : from === sign || to === sign ? "sign" : "between" };
  });
}

const singles = singleDigitPuzzles();
const singlePools = [
  singles.filter(puzzle => puzzle.kind === "within" ||
    (puzzle.kind === "between" && puzzle.tokens[0] !== "0" && puzzle.tokens[2] !== "0")),
  singles.filter(puzzle => puzzle.kind === "between"),
  singles.filter(puzzle => puzzle.kind !== "within")
];
const signPuzzles = singles.filter(puzzle => puzzle.kind === "sign");
const longFallbacks = [
  { tokens: layout(81, "−", 54, 93), answer: layout(87, "−", 54, 33) },
  { tokens: layout(37, "−", 41, 92), answer: layout(51, "+", 41, 92) }
];

function randomTrue(rng) {
  const a = rng.int(10, 99);
  const b = rng.int(1, 89);
  const op = rng.pick(operators);
  const result = op === "+" ? a + b : a - b;
  return result >= 0 && result <= 99 ? layout(a, op, b, result) : null;
}

function longPuzzle(rng, moves) {
  for (let attempt = 0; attempt < 45; attempt++) {
    const answer = randomTrue(rng);
    if (!answer) continue;
    const scrambled = enumerate(answer, moves, candidate => !arithmetic(candidate));
    for (const tokens of rng.sample(scrambled, Math.min(16, scrambled.length))) {
      if (moves === 2 && enumerate(tokens, 1, arithmetic, 1).length) continue;
      const fixes = enumerate(tokens, moves, arithmetic, 2);
      if (fixes.length === 1 && PZ.eq(fixes[0], answer)) return { tokens, answer };
    }
  }
  return null;
}

function check(p, response) {
  if (typeof response !== "string") return false;
  const tokens = response.replace(/\s+/g, "").replace(/-/g, "−").split("");
  if (tokens.length !== p.tokens.length ||
      tokens.some((glyph, i) => !steps[p.tokens[i]].some(change => change.to === glyph)) ||
      leadingIndices(p.tokens).some(i => tokens[i] === "0") || !arithmetic(tokens)) return false;
  const { removed, added } = changes(p.tokens, tokens);
  return removed.length === p.moves && added.length === p.moves;
}

function distractors(rng, p, solution) {
  const [a, op, b, value] = parts(solution);
  const trueOptions = new Set();
  for (let da = -3; da <= 3; da++) {
    for (let db = -3; db <= 3; db++) {
      if (Number(a) + da < 0 || Number(b) + db < 0) continue;
      const left = String(Number(a) + da);
      const right = String(Number(b) + db);
      const result = String(calculate(left, op, right));
      if (left.length !== a.length || right.length !== b.length ||
          result.length !== value.length || result.startsWith("-")) continue;
      const tokens = layout(left, op, right, result);
      if (!hasAtMostOneZero(tokens)) continue;
      const option = display(tokens);
      if (!check(p, option)) trueOptions.add(option);
    }
  }
  const nearMisses = enumerate(p.tokens, p.moves, option => hasAtMostOneZero(option) && !arithmetic(option));
  const falseOptions = rng.shuffle(nearMisses).map(tokens => ({ text: display(tokens), difference: error(tokens) }))
    .sort((a, b) => a.difference - b.difference).map(option => option.text);
  const out = falseOptions.splice(0, trueOptions.size >= 2 ? 1 : 3 - trueOptions.size);
  out.push(...rng.sample([...trueOptions], 3 - out.length));
  return out;
}

const segmentNames = ["맨 위 가로", "오른쪽 위 세로", "오른쪽 아래 세로", "맨 아래 가로",
  "왼쪽 아래 세로", "왼쪽 위 세로", "가운데 가로"];

function describe(tokens, [index, segment]) {
  const op = tokens.findIndex(glyph => operators.includes(glyph));
  const equals = tokens.indexOf("=");
  if (index === op) return "계산 기호의 " + (segment ? "세로" : "가로") + " 자리";
  const [name, start, end] = index < op ? ["첫 번째 수", 0, op]
    : index < equals ? ["두 번째 수", op + 1, equals]
      : ["등호 오른쪽 수", equals + 1, tokens.length];
  const place = end - start === 1 ? "" : index === start ? " 십의 자리" : " 일의 자리";
  return name + place + "의 " + segmentNames[segment] + " 자리";
}

function build(rng, level, candidate) {
  const { tokens, answer: solution } = candidate;
  const moves = level === 5 ? 2 : 1;
  const answer = display(solution);
  const base = { tokens, moves, answer };
  const options = rng.shuffle([answer, ...distractors(rng, base, solution)]);
  if (options.length !== 4 || !check(base, answer) ||
      options.filter(option => check(base, option)).length !== 1) return null;
  const { removed, added } = changes(tokens, solution);
  const sentences = removed.map((from, i) =>
    `${describe(tokens, from)}에서 성냥개비를 빼서 ${PZ.josa(describe(tokens, added[i]), "으로/로")} 옮겨요.`);
  return {
    ...base, options,
    prompt: `등호를 그대로 두고 성냥개비 ${moves}개를 옮겼을 때 나오는 올바른 식을 고르세요.`,
    hints: ["성냥개비를 뺐을 때와 더했을 때 숫자나 기호가 어떻게 바뀌는지 살펴봐요.",
      level === 1 ? (removed[0][0] === added[0][0] ? "한 숫자 안에서 성냥개비의 위치를 바꿔 봐요."
        : "한 숫자에서 뺀 성냥개비를 다른 숫자에 놓아 봐요.")
        : level === 3 ? "세로 성냥개비에 따라 +와 −가 서로 바뀔 수도 있어요."
          : "보기의 식과 주어진 식을 비교해 성냥개비가 빠진 자리와 늘어난 자리를 세어 봐요."],
    explain: [...sentences, `그러면 ${PZ.josa(answer, "이/가")} 돼요.`].join(" ")
  };
}

const lines = {
  a: [7, 7, 31, 7], b: [33, 9, 33, 33], c: [33, 38, 33, 62], d: [7, 64, 31, 64],
  e: [5, 38, 5, 62], f: [5, 9, 5, 33], g: [7, 35.5, 31, 35.5]
};
const signLines = { "+": [[7, 35.5, 31, 35.5], [19, 22, 19, 49]],
  "−": [[7, 35.5, 31, 35.5]], "=": [[7, 29, 31, 29], [7, 42, 31, 42]] };

function sticks(tokens) {
  const svg = PZ.svg;
  let x = 4;
  const glyphs = tokens.map(glyph => {
    const sign = operators.includes(glyph) || glyph === "=";
    if (sign) x += 5;
    const segments = sign ? signLines[glyph] : [...digitSegments[Number(glyph)]].map(segment => lines[segment]);
    const group = svg("g", { transform: "translate(" + x + " 0)" }, segments.flatMap(([x1, y1, x2, y2]) => [
      svg("line", { x1, y1, x2, y2, class: "pz-matchstick-wood" }),
      svg("circle", { cx: x1, cy: y1, r: 2.8, class: "pz-matchstick-tip" })
    ]));
    x += sign ? 49 : 43;
    return group;
  });
  return svg("svg", { viewBox: "0 0 " + (x + 2) + " 72", class: "pz-svg pz-matchstick-board",
    role: "img", "aria-label": display(tokens) }, glyphs);
}

PZ.register({
  id: "matchstick", zone: "figure", en: "Matchstick Equations", ko: "성냥개비",
  icon: "🟠", desc: "성냥개비를 옮겨 식을 바르게 만들어요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = level <= 3
        ? rng.pick(level === 3 && rng.chance(0.55) ? signPuzzles : singlePools[level - 1])
        : longPuzzle(rng, level === 5 ? 2 : 1);
      if (!candidate) continue;
      const puzzle = build(rng, level, candidate);
      if (puzzle) return puzzle;
    }
    const fallback = PZ.rng("matchstick-fallback-" + level);
    return build(fallback, level,
      level <= 3 ? fallback.pick(singlePools[level - 1]) : longFallbacks[level - 4]);
  },
  check,
  render(el, p, ui) {
    const svg = PZ.svg;
    el.append(sticks(p.tokens));
    const choices = ui.choices(p.options, { cols: 2, render: equation =>
      svg("svg", { viewBox: "0 0 150 42", class: "pz-matchstick-choice", role: "img", "aria-label": equation }, [
        svg("text", { x: 75, y: 22, "text-anchor": "middle", "dominant-baseline": "middle",
          "font-size": 17, "font-family": "inherit", fill: "var(--pz-ink)" }, [equation])
      ])
    });
    choices.classList.add("pz-matchstick-options");
  }
});
})();
