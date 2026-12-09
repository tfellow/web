(function () {
"use strict";

const LABEL = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째"];
const LIMITS = [null, [0, 200], [0, 200], [0, 200], [-100, 300], [-200, 500]];
const show = n => String(n).replace("-", "−");

function extend(terms, length, next) {
  while (terms.length < length) terms.push(next(terms, terms.length));
  return terms;
}

function pattern(rng, kind, length, [min, max], fixed) {
  const pick = (lo, hi, example) => fixed ? example : rng.int(lo, hi);
  const start = pick(1, 28, 7);
  const a = pick(2, 8, 4);
  const b = pick(1, 6, 3);
  const factor = pick(2, 3, 2);

  switch (kind) {
    case "add":
      return { terms: extend([start], length, (s, i) => s[i - 1] + a), rule: `앞의 수에 ${a}씩 더해요.`, hint: "이웃한 두 수의 차이를 구해 봐요." };
    case "subtract": {
      const step = pick(1, 12, 4);
      return { terms: extend([start + step * (length - 1)], length, (s, i) => s[i - 1] - step), rule: `앞의 수에서 ${step}씩 빼요.`, hint: "한 칸 옆으로 갈 때 얼마나 작아지는지 살펴봐요." };
    }
    case "multiply": {
      const multiplier = factor ** (length - 1) <= max ? factor : 2;
      const first = pick(1, Math.floor(max / multiplier ** (length - 1)), 1);
      return { terms: extend([first], length, (s, i) => s[i - 1] * multiplier), rule: `앞의 수에 ${PZ.josa(multiplier, "을/를")} 계속 곱해요.`, hint: "앞의 수가 몇 배가 되는지 살펴봐요." };
    }
    case "differences": {
      const step = pick(1, 2, 2);
      const first = pick(1, 70, 7);
      return { terms: extend([first], length, (s, i) => s[i - 1] + i * step), rule: `처음에는 ${PZ.josa(step, "을/를")} 더하고, 다음부터는 더하는 수를 ${step}씩 늘려요.`, hint: "이웃한 수의 차이를 차례대로 적어 봐요." };
    }
    case "squares": {
      const direction = !fixed && rng.chance(0.35) ? -1 : 1;
      const largest = Math.floor(Math.sqrt(max));
      const first = direction > 0 ? pick(1, largest - length + 1, 5) : pick(length, largest, 5);
      return { terms: extend([], length, (_, i) => (first + i * direction) ** 2), rule: `${first}부터 자연수를 하나씩 ${direction > 0 ? "늘려" : "줄여"} 가며 제곱해요.`, hint: "어떤 수를 자기 자신과 곱해서 만들 수 있는지 살펴봐요." };
    }
    case "alternate":
      return { terms: extend([start], length, (s, i) => s[i - 1] + (i % 2 ? a : -b)), rule: `+ ${a}, − ${b} 두 계산을 번갈아 해요.`, hint: "첫 번째와 세 번째 이동에서 같은 계산을 했는지 살펴봐요." };
    case "interleaved": {
      const evenStep = a + b;
      return { terms: extend([start, start + b + 4], length, (s, i) => s[i - 2] + (i % 2 ? evenStep : a)), rule: `홀수 번째 수는 ${a}씩, 짝수 번째 수는 ${evenStep}씩 커져요.`, hint: "한 칸씩 건너뛰어 홀수 번째와 짝수 번째 수를 따로 살펴봐요." };
    }
    case "fibonacci":
      return { terms: extend([start, b + 2], length, (s, i) => s[i - 2] + s[i - 1]), rule: "셋째 수부터 바로 앞의 두 수를 더해서 만들어요.", hint: "셋째 수를 만들 때 첫째 수와 둘째 수를 함께 써 봐요." };
    case "affine":
    case "negative": {
      const negative = kind === "negative";
      const limit = negative ? -min : max;
      // Even a start and change of 1 must fit after all the steps.
      const multiplier = factor === 3 && (3 ** length - 1) / 2 <= limit ? 3 : 2;
      const power = multiplier ** (length - 1);
      const changeWeight = (power - 1) / (multiplier - 1);
      const change = Math.min(b, Math.floor((limit - power) / changeWeight));
      const first = pick(1, Math.floor((limit - change * changeWeight) / power), 1);
      const sign = negative ? -1 : 1;
      const rule = `앞의 수에 ${PZ.josa(multiplier, "을/를")} 곱한 뒤 ${PZ.josa(change, "을/를")} ${negative ? "빼요" : "더해요"}.`;
      return { terms: extend([sign * first], length, (s, i) => s[i - 1] * multiplier + sign * change), rule, hint: "한 칸 옆으로 갈 때 어떤 계산을 두 번 이어서 하는지 살펴봐요." };
    }
    case "second_order": {
      const rise = pick(1, 4, 2);
      let difference = a;
      let second = b;
      return { terms: extend([start, start + a], length, (s, i) => {
        difference += second;
        second += rise;
        return s[i - 1] + difference;
      }), rule: `이웃한 수의 차이는 ${a}에서 시작해요. 그 차이는 처음에 ${b}만큼 커지고, 다음부터는 커지는 양이 ${rise}씩 늘어요.`, hint: "이웃한 수의 차이를 구한 다음, 그 차이들끼리 다시 빼 봐요." };
    }
    case "mixed": {
      const addend = pick(-7, 7, -3) || 4;
      const rule = `먼저 ${PZ.josa(factor, "을/를")} 곱하고, 다음에는 ${PZ.josa(Math.abs(addend), "을/를")} ${addend > 0 ? "더해요" : "빼요"}. 두 계산을 번갈아 해요.`;
      return { terms: extend([b + 1], length, (s, i) => i % 2 ? s[i - 1] * factor : s[i - 1] + addend), rule, hint: "한 칸씩 이동할 때 곱셈과 덧셈 또는 뺄셈이 번갈아 나오는지 살펴봐요." };
    }
  }
}

// Each relation is a sum of coefficients times terms that must equal zero.
function sliding(length, coefficients, stride = 1, offset = 0, step = 1) {
  const rows = [];
  for (let i = offset; i + stride * (coefficients.length - 1) < length; i += step) {
    rows.push(coefficients.map((c, j) => [i + j * stride, c]));
  }
  return rows;
}

function models(length) {
  const rules = [
    sliding(length, [1, -2, 1]),
    sliding(length, [-1, 3, -3, 1]),
    sliding(length, [1, -4, 6, -4, 1]),
    sliding(length, [-1, -1, 1]),
    sliding(length, [1, -1, -1, 1]),
    sliding(length, [1, -2, 1], 2)
  ];
  for (const factor of [2, 3]) {
    rules.push(sliding(length, [factor, -factor - 1, 1]));
    for (const offset of [0, 1]) {
      rules.push([
        ...sliding(length, [-factor, 1], 1, offset, 2),
        ...sliding(length, [1, -1, -1, 1], 1, 1 - offset, 2)
      ]);
    }
  }
  return rules;
}

const MODELS = [[], [], [], [], [], models(5), models(6), models(7)];

function inferredValue(seq, hole, relations) {
  let value;
  for (const row of relations) {
    let known = 0;
    let missing = 0;
    for (const [i, coefficient] of row) {
      if (i === hole) missing = coefficient;
      else known += coefficient * seq[i];
    }
    if (!missing) {
      if (known) return undefined;
    } else {
      const candidate = -known / missing;
      if (!Number.isInteger(candidate) || (value !== undefined && value !== candidate)) return undefined;
      value = candidate;
    }
  }
  return value;
}

function distractors(terms, hole, kind, [min, max]) {
  const previous = terms[hole - 1];
  const older = terms[hole - 2];
  const earlier = terms[hole - 3];
  const lastStep = previous - older;
  const earlierStep = older - earlier;
  const answer = terms[hole];
  const sameStep = previous + lastStep;
  const sameSecondDifference = sameStep + lastStep - earlierStep;
  const root = Math.sqrt(previous);
  const rootStep = root - Math.sqrt(older);
  const factor = lastStep / earlierStep;
  const addend = previous - factor * older;
  const otherFactor = factor === 2 ? 3 : 2;
  const guesses = {
    add: [sameStep + 1, sameStep - 1, sameStep + lastStep],
    subtract: [sameStep + 1, sameStep - 1, previous + Math.abs(lastStep)],
    multiply: [sameStep, previous * otherFactor, previous + factor],
    differences: [sameStep, previous + earlierStep, sameSecondDifference + 1],
    squares: [(root + 2 * rootStep) ** 2, previous + 2 * root * rootStep, sameStep],
    alternate: [sameStep, previous - lastStep, sameSecondDifference],
    interleaved: [older + previous - earlier, sameStep, older + lastStep],
    fibonacci: [sameStep, previous + earlier, 2 * previous],
    affine: [previous * factor, previous * factor - addend, previous * otherFactor + addend],
    negative: [previous * factor, previous * factor - addend, previous * otherFactor + addend],
    second_order: [sameSecondDifference, sameStep, sameSecondDifference + lastStep - earlierStep],
    mixed: [sameStep, 2 * previous, 3 * previous]
  }[kind];
  const lower = terms.some(n => n < 0) ? min : 0;
  return PZ.uniq([...guesses, sameStep, answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3])
    .filter(n => Number.isInteger(n) && n !== answer && n >= lower && n <= max).slice(0, 3);
}

const KINDS = [[], ["add"], ["subtract", "multiply"], ["differences", "squares", "alternate"],
  ["interleaved", "fibonacci", "affine"], ["second_order", "negative", "mixed"]];

function makePuzzle(rng, level, fixed = false) {
  const kind = fixed ? KINDS[level][0] : rng.pick(KINDS[level]);
  const length = fixed ? 7 : rng.int(level >= 4 ? 6 : 5, 7);
  const limits = LIMITS[level];
  const { terms, rule, hint } = pattern(rng, kind, length, limits, fixed);
  if (terms.some(n => n < limits[0] || n > limits[1])) return null;
  const hole = !fixed && level >= 4 && rng.chance(0.4) ? rng.int(3, length - 2) : length - 1;
  const seq = terms.map((n, i) => i === hole ? null : n);
  const answer = terms[hole];
  const implied = PZ.uniq(MODELS[length].map(model => inferredValue(seq, hole, model)).filter(n => n !== undefined));
  if (implied.length !== 1 || implied[0] !== answer) return null;
  const wrong = distractors(terms, hole, kind, limits);
  if (wrong.length !== 3) return null;
  return {
    seq, answer, kind,
    prompt: "수열의 규칙을 찾아 ?에 들어갈 수를 고르세요.",
    options: rng.shuffle([answer, ...wrong]),
    explain: `${rule} ${terms.map(show).join(", ")} 순서예요.`,
    hints: [hint, rule]
  };
}

PZ.register({
  id: "number_sequence", zone: "number", en: "Number Sequence", ko: "수열", icon: "🔢",
  desc: "수열의 규칙을 찾아 빈칸을 채워요", levels: 5,
  generate(rng, level) {
    for (let i = 0; i < 80; i++) {
      const puzzle = makePuzzle(rng, level);
      if (puzzle) return puzzle;
    }
    return makePuzzle(rng, level, true);
  },
  render(el, p, ui) {
    let missing;
    const terms = p.seq.map((n, i) => {
      const box = PZ.h("li", {
        class: "pz-number_sequence-term" + (n === null ? " pz-number_sequence-missing" : ""),
        text: n === null ? "?" : show(n),
        "aria-label": `${LABEL[i]} 수 ${n === null ? "빈칸" : n}`
      });
      if (n === null) missing = box;
      return box;
    });
    el.appendChild(PZ.h("ol", { class: "pz-number_sequence-board", "aria-label": "수열" }, terms));
    ui.choices(p.options, { cols: 2, render: show });
    ui.onReveal(answer => { missing.textContent = show(answer); missing.removeAttribute("aria-label"); });
  },
  check(p, response) { return response === p.answer; }
});
})();
