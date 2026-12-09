(function () {
"use strict";

const SYMBOLS = ["🍎", "🍌", "🍇", "🍓", "🍒", "🍐", "⭐", "🔺", "🔷", "🟩"];
const FORMULAS = [null,
  { equations: [[0, "+", 0], [0, "+", 1]], question: [1, "+", 1] },
  { equations: [[0, "+", 1], [1, "+", 2], [0, "+", 2]], question: [0, "+", 1, "+", 2] },
  { equations: [[0, "+", 1], [1, "−", 2], [0, "−", 2]], question: [0, "+", 1, "−", 2] },
  { equations: [[0, "+", 1], [1, "+", 2], [0, "×", 2]], question: [0, "×", 1, "−", 2] },
  { equations: [[0, "+", 1], [1, "+", 2], [0, "×", 2], [2, "×", 3, "+", 1]], question: [0, "×", 3, "+", 1, "×", 2] }
];

function evaluate(tokens, values) {
  // Accumulate each product before adding or subtracting it.
  let result = 0;
  let term = values[tokens[0]];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i];
    const next = values[tokens[i + 1]];
    if (op === "×") term *= next;
    else {
      result += term;
      term = op === "+" ? next : -next;
    }
  }
  return result + term;
}

function solve(equations, size) {
  // Check each equation as soon as all its symbols have been assigned.
  const ready = Array.from({ length: size }, () => []);
  for (const eq of equations) {
    const last = Math.max(...eq.tokens.filter(token => typeof token === "number"));
    ready[last].push(eq);
  }
  const values = [];
  const solutions = [];
  function search(index) {
    if (index === size) {
      solutions.push(values.slice());
      return;
    }
    for (let n = 1; n <= 20 && solutions.length < 2; n++) {
      values[index] = n;
      if (ready[index].every(eq => evaluate(eq.tokens, values) === eq.total)) search(index + 1);
    }
  }
  search(0);
  return solutions;
}

const format = (tokens, values) => tokens.map(token => typeof token === "number" ? values[token] : token).join(" ");

function makePuzzle(rng, level, fixed = false) {
  const count = level === 1 ? 2 : level === 5 ? 4 : 3;
  const symbols = fixed ? SYMBOLS.slice(0, count) : rng.sample(SYMBOLS, count);
  const min = level >= 4 ? 3 : 1;
  const max = [0, 8, 12, 14, 16, 20][level];
  const values = fixed ? [6, 5, 3, 4].slice(0, count) : symbols.map(() => rng.int(min, max));
  if (!fixed && new Set(values).size !== count) return null;
  if (level === 3) {
    const smallest = values.indexOf(Math.min(...values));
    [values[smallest], values[2]] = [values[2], values[smallest]];
  }
  const { equations, question } = FORMULAS[level];
  const equalities = equations.map(tokens => ({ tokens, total: evaluate(tokens, values) }));
  const solutions = solve(equalities, count);
  if (solutions.length !== 1 || !PZ.eq(solutions[0], values)) return null;

  const answer = evaluate(question, values);
  if (answer <= 0) return null;
  const hints = [
    [],
    [`${symbols[0]} 두 개의 합부터 살펴봐요.`, "같은 두 기호의 합을 반으로 나누면 기호 하나의 값을 알 수 있어요."],
    ["세 식을 모두 더하면 각 기호가 두 번씩 나와요.", "세 식의 결과를 더한 뒤 반으로 나누면 물어본 합을 구할 수 있어요."],
    [`두 뺄셈식을 더하면 ${symbols[2]} 기호를 두 번 빼게 돼요.`, `그 결과를 덧셈식의 결과와 비교해서 ${symbols[2]} 기호의 값을 구해 봐요.`],
    [`두 덧셈식의 결과를 비교하면 ${symbols[0]} 기호와 ${symbols[2]} 기호의 값이 얼마나 차이 나는지 알 수 있어요.`, "곱과 차를 모두 만족하는 두 수를 찾아 덧셈식에 넣어 봐요."],
    [`${symbols[3]} 기호가 없는 세 식을 먼저 살펴봐요.`, `두 덧셈식에서 공통인 ${symbols[1]} 기호를 빼면 나머지 두 기호의 값이 얼마나 차이 나는지 알 수 있어요.`]
  ][level];
  const assignments = symbols.map((symbol, i) => `${symbol} = ${values[i]}`).join(", ");
  return {
    symbols, equations: level >= 3 ? rng.shuffle(equalities) : equalities, question, answer,
    prompt: "같은 기호는 항상 같은 수를 나타내요. 각 기호의 값은 1부터 20까지의 자연수예요. 값을 찾아 마지막 식을 계산해 보세요.",
    explain: `기호의 값은 ${PZ.josa(assignments, "으로/로")} 정해져요. 마지막 식에 넣으면 ${format(question, values)} = ${PZ.josa(answer, "이/가")} 돼요.`,
    hints
  };
}

PZ.register({
  id: "symbol_math", zone: "number", en: "Symbol Math", ko: "기호 계산", icon: "🔷",
  desc: "식에 들어 있는 기호의 값을 찾아 계산해요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 60; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    const rows = p.equations.map(eq => PZ.h("li", { text: `${format(eq.tokens, p.symbols)} = ${eq.total}` }));
    const question = PZ.h("p", { class: "pz-symbol_math-question", text: `${format(p.question, p.symbols)} = ?` });
    el.append(PZ.h("ul", { class: "pz-symbol_math-equations", "aria-label": "주어진 식" }, rows), question);
    ui.input({ type: "number", placeholder: "계산한 수", maxlength: 5 });
    ui.onReveal(answer => { question.textContent = `${format(p.question, p.symbols)} = ${answer}`; });
  },
  check(p, response) { return response === p.answer; },
  wrong(p) { return p.answer + 1; }
});
})();
