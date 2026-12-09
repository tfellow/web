(function () {
"use strict";

const rule = (id, label, expression, apply, scope = "line") => ({ id, label, expression, apply, scope });
const PAIR = [
  rule("add", "두 수의 합", (a, b) => `${a} + ${b}`, (a, b) => a + b),
  rule("subtract", "첫째 수와 둘째 수의 차", (a, b) => `${a} − ${b}`, (a, b) => a - b),
  rule("reverse_subtract", "둘째 수와 첫째 수의 차", (a, b) => `${b} − ${a}`, (a, b) => b - a),
  rule("multiply", "두 수의 곱", (a, b) => `${a} × ${b}`, (a, b) => a * b),
  rule("double_sum", "두 수의 합의 두 배", (a, b) => `(${a} + ${b}) × 2`, (a, b) => (a + b) * 2),
  rule("product_minus_first", "두 수의 곱에서 첫째 수 빼기", (a, b) => `${a} × ${b} − ${a}`, (a, b) => a * b - a),
  rule("product_minus_second", "두 수의 곱에서 둘째 수 빼기", (a, b) => `${a} × ${b} − ${b}`, (a, b) => a * b - b)
];
const TRIPLE = [
  rule("add_product", "둘째 수와 셋째 수를 곱한 뒤 첫째 수 더하기", (a, b, c) => `${a} + ${b} × ${c}`, (a, b, c) => a + b * c),
  rule("sum_times_third", "첫째 수와 둘째 수를 더한 뒤 셋째 수 곱하기", (a, b, c) => `(${a} + ${b}) × ${c}`, (a, b, c) => (a + b) * c),
  rule("product_plus_third", "첫째 수와 둘째 수를 곱한 뒤 셋째 수 더하기", (a, b, c) => `${a} × ${b} + ${c}`, (a, b, c) => a * b + c),
  rule("difference_times_third", "첫째 수에서 둘째 수를 뺀 뒤 셋째 수 곱하기", (a, b, c) => `(${a} − ${b}) × ${c}`, (a, b, c) => (a - b) * c),
  rule("sum_plus_column", "첫째 수와 둘째 수의 합에 셋째 열의 합 더하기", (a, b, c) => `${a} + ${b} + ${c}`, (a, b, c) => a + b + c, "board"),
  rule("product_plus_column", "첫째 수와 둘째 수의 곱에 셋째 열의 합 더하기", (a, b, c) => `${a} × ${b} + ${c}`, (a, b, c) => a * b + c, "board"),
  rule("sum_times_column", "첫째 수와 둘째 수의 합에 셋째 열의 합 곱하기", (a, b, c) => `(${a} + ${b}) × ${c}`, (a, b, c) => (a + b) * c, "board")
];
const LEVEL_RULES = [[], [PAIR[0]], PAIR.slice(1, 4), PAIR.slice(4), TRIPLE.slice(0, 4), TRIPLE.slice(4)];
const THREE_COLUMNS = [...PAIR, ...TRIPLE];
const FALLBACK = [[8, 3, 6], [11, 6, 4], [7, 4, 5]];
const show = n => String(n).replace("-", "−");

function makePuzzle(rng, level, fixed = false) {
  const selected = fixed ? LEVEL_RULES[level][0] : rng.pick(LEVEL_RULES[level]);
  const width = level >= 4 ? 4 : 3;
  const hole = fixed ? 2 : rng.int(0, 2);
  const input = fixed ? FALLBACK : Array.from({ length: 3 }, () => {
    const a = rng.int(2, level === 1 ? 13 : 12);
    const b = rng.int(2, level === 1 ? 13 : 12);
    if (selected.id === "subtract" || selected.id === "difference_times_third") return [Math.max(a, b), Math.min(a, b), rng.int(2, 8)];
    if (selected.id === "reverse_subtract") return [Math.min(a, b), Math.max(a, b), rng.int(2, 8)];
    return [a, b, rng.int(2, 8)];
  });
  if (new Set(input.map(row => row.slice(0, width - 1).join(","))).size !== 3) return null;

  const columnSum = input.reduce((sum, row) => sum + row[2], 0);
  const args = (r, i) => [input[i][0], input[i][1], r.scope === "board" ? columnSum : input[i][2]];
  const output = (r, i) => r.apply(...args(r, i));
  const totals = input.map((_, i) => output(selected, i));
  const rules = width === 3 ? PAIR : THREE_COLUMNS;
  const matches = rules.filter(r => totals.every((n, i) => i === hole || n === output(r, i)));
  if (matches.length !== 1 || matches[0] !== selected) return null;

  const answer = totals[hole];
  const wrong = rules.filter(r => r !== selected).map(r => output(r, hole));
  if (level === 5) {
    // A common slip is to use only the known rows when adding the third column.
    wrong.unshift(selected.apply(input[hole][0], input[hole][1], columnSum - input[hole][2]));
  }
  const distractors = PZ.uniq([...wrong, answer + 1, answer - 1, answer + 2, answer + 3])
    .filter(n => n !== answer && (answer < 0 || n >= 0)).slice(0, 3);
  const lines = input.map((row, i) => [...row.slice(0, width - 1), i === hole ? null : totals[i]]);
  const columns = width === 3 && !fixed && rng.chance(0.5);
  const grid = columns ? lines[0].map((_, c) => lines.map(row => row[c])) : lines;
  const direction = columns ? "열" : "행";
  const sumText = level === 5 ? `셋째 열의 합은 ${input.map(row => row[2]).join(" + ")} = ${PZ.josa(columnSum, "이에요/예요")}. ` : "";
  return {
    grid, answer, direction, rule: selected.id,
    prompt: level === 5
      ? "셋째 열의 세 수로 공통값을 만든 뒤, 각 행의 앞 두 수와 함께 써요. ?에 들어갈 수를 고르세요."
      : `완성된 두 ${direction}에서 같은 계산 규칙을 찾아 ?에 들어갈 수를 고르세요.`,
    options: rng.shuffle([answer, ...distractors]),
    explain: `${sumText}‘${selected.label}’ 규칙을 써요. ${selected.expression(...args(selected, hole))} = ${PZ.josa(show(answer), "이/가")} 돼요.`,
    hints: level === 5
      ? ["완성된 두 행에서 오른쪽 수가 어떻게 만들어지는지 비교해 봐요.", "셋째 열의 세 수를 더한 값과 각 행의 앞 두 수를 함께 써 봐요."]
      : [`완성된 ${direction} 두 개에서 마지막 수가 어떻게 만들어지는지 비교해 봐요.`, `‘${selected.label}’ 규칙을 써 봐요.`]
  };
}

PZ.register({
  id: "number_grid", zone: "number", en: "Number Grid", ko: "숫자 격자", icon: "▦",
  desc: "행이나 열에 숨어 있는 계산 규칙을 찾아요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 80; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    let missing;
    const rows = p.grid.map(row => PZ.h("tr", {}, row.map(n => {
      const cell = PZ.h("td", { class: n === null ? "pz-number_grid-missing" : "", text: n === null ? "?" : show(n) });
      if (n === null) missing = cell;
      return cell;
    })));
    el.appendChild(PZ.h("table", { class: "pz-number_grid-board", "aria-label": "숫자 격자" }, [PZ.h("tbody", {}, rows)]));
    ui.choices(p.options, { cols: 2, render: show });
    ui.onReveal(answer => { missing.textContent = show(answer); });
  },
  check(p, response) { return response === p.answer; }
});
})();
