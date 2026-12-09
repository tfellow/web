(() => {
"use strict";

// Install the shared glyph renderer when the first figure type loads.
PZ.fig ||= (() => {
  const svg = (...args) => PZ.svg(...args);
  const circle = (cx, cy, r, fill) => svg("circle", { cx, cy, r, fill });
  const rounded = (n) => Math.round(n * 100) / 100;
  const regular = (sides, radius, phase = -90, inner = radius) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (phase + i * 360 / sides) * Math.PI / 180;
      const r = i % 2 ? inner : radius;
      return [rounded(r * Math.cos(angle)), rounded(r * Math.sin(angle))];
    }).map(point => point.join(",")).join(" ");
  const polygons = {
    square: "-23,-23 23,-23 23,23 -23,23",
    triangle: "0,-30 29,22 -29,22",
    diamond: "0,-31 25,0 0,31 -25,0",
    pentagon: regular(5, 29),
    hexagon: regular(6, 29, 0),
    heptagon: regular(7, 29),
    star: regular(10, 31, -90, 14),
    cross: "-9,-29 9,-29 9,-9 29,-9 29,9 9,9 9,29 -9,29 -9,9 -29,9 -29,-9 -9,-9",
    arrow: "-29,-9 0,-9 0,-21 29,0 0,21 0,9 -29,9"
  };
  const ink = "var(--pz-ink)";
  let clipIndex = 0;

  function draw(figure) {
    const colour = figure.colour == null ? "var(--pz-fill)" : "var(--pz-c" + (figure.colour + 1) + ")";
    if (figure.cells) {
      const width = 1 + Math.max(...figure.cells.map(cell => cell[1]));
      const height = 1 + Math.max(...figure.cells.map(cell => cell[0]));
      const step = 68 / Math.max(width, height);
      return svg("g", {}, figure.cells.map(([r, c]) => svg("rect", {
        x: 50 + step * (c - width / 2), y: 50 + step * (r - height / 2),
        width: step, height: step, fill: colour, stroke: ink, "stroke-width": 1.7
      })));
    }

    const hasCount = figure.count != null;
    const scale = [0.48, 0.64, 0.8, 0.98, 1.13][figure.size ?? 3] * (hasCount ? 0.84 : 1);
    const centreY = hasCount ? 37 : 50;
    const glyph = svg("g", {
      transform: "translate(50 " + centreY + ") rotate(" + (figure.rotation ?? 0) + ") scale(" + scale + ")"
    });
    const shape = attrs => figure.shape === "circle"
      ? svg("circle", { r: 28, ...attrs })
      : svg("polygon", { points: polygons[figure.shape], ...attrs });
    const fill = figure.fill ?? "solid";
    if (fill === "half" || fill === "striped") {
      const id = "pz-figure-clip-" + ++clipIndex;
      glyph.append(svg("clipPath", { id }, [shape({})]));
      const paint = fill === "half"
        ? [svg("rect", { x: -34, y: -34, width: 34, height: 68, fill: colour })]
        : Array.from({ length: 13 }, (_, i) => svg("line", {
          x1: i * 10 - 88, y1: 34, x2: i * 10 - 20, y2: -34, stroke: colour, "stroke-width": 4.8
        }));
      glyph.append(svg("g", { "clip-path": "url(#" + id + ")" }, paint));
    }
    glyph.append(shape({
      fill: fill === "solid" ? colour : "none", stroke: ink, "stroke-width": 3.2, "stroke-linejoin": "round"
    }));
    const group = svg("g", {}, [glyph]);
    if (hasCount) {
      const top = figure.count <= 2 ? figure.count : Math.ceil(figure.count / 2);
      const bottom = figure.count - top;
      [top, bottom].forEach((count, row) => {
        const y = bottom ? 76 + row * 15 : 84;
        for (let i = 0; i < count; i++) {
          group.append(circle(50 + (i - (count - 1) / 2) * 16, y, 5.2, ink));
        }
      });
    }
    if (figure.position != null) {
      const [x, y] = [[13, 13], [87, 13], [87, 87], [13, 87]][figure.position];
      group.append(circle(x, y, 5.5, ink));
    }
    return group;
  }

  function card(figure, cls) {
    return svg("svg", { viewBox: "0 0 100 100", class: cls, "aria-hidden": "true" }, [draw(figure)]);
  }

  return { draw, card };
})();

const attributes = {
  count: [1, 2, 3, 4, 5, 6],
  size: [0, 1, 2, 3, 4],
  colour: [0, 1, 2, 3],
  fill: ["solid", "empty", "striped", "half"],
  shape: ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "cross", "star"]
};
const names = { count: "점의 개수", size: "크기", colour: "색", fill: "채우는 방식", shape: "모양" };

function ruleFits(lines, key, rule) {
  const values = lines.map(row => row.map(figure => figure[key]));
  if (rule === "constant") return values.every(row => row.every(value => value === row[0]));
  if (rule === "progression") {
    if (key !== "size" && key !== "count") return false;
    return values.every(row => {
      const step = row[1] - row[0];
      return step !== 0 && row.every((value, c) => value === row[0] + c * step);
    });
  }
  const target = new Set(values[0]);
  return target.size === values.length &&
    values.every(row => new Set(row).size === values.length && row.every(value => target.has(value))) &&
    values[0].every((_, c) => new Set(values.map(row => row[c])).size === values.length);
}

function completed(grid, response) {
  return [...grid.slice(0, -1), [...grid.at(-1).slice(0, -1), response]];
}

function matches(grid, rules, response) {
  const base = grid[0][0];
  if (!response || Object.keys(response).length !== Object.keys(base).length) return false;
  if (Object.keys(attributes).some(key => key in base
    ? !attributes[key].includes(response[key]) : response[key] !== undefined)) return false;
  const full = completed(grid, response);
  return Object.keys(attributes).every(key => rules[key]
    ? ruleFits(full, key, rules[key])
    : response[key] === base[key]);
}

function makeValues(rng, size, key, rule, offset) {
  if (rule === "constant") {
    return rng.sample(attributes[key], size).map(value => Array(size).fill(value));
  }
  if (rule === "latin") {
    const values = rng.sample(attributes[key], size);
    const rows = rng.shuffle(values.map((_, i) => i));
    const cols = rng.shuffle(rows);
    return rows.map(r => cols.map(c => values[(r + c) % size]));
  }

  const domain = attributes[key];
  const maxStep = Math.floor((domain.length - (offset ? size : 1)) / (size - 1));
  const step = rng.pick([-1, 1]) * (key === "count" ? rng.int(1, Math.min(2, maxStep)) : 1);
  const starts = domain.filter(value => domain.includes(value + step * (size - 1)));
  const startsByRow = offset ? rng.sample(starts, size) : Array(size).fill(rng.pick(starts));
  return startsByRow.map(start => Array.from({ length: size }, (_, c) => start + c * step));
}

function chooseRules(rng, level) {
  if (level === 1) return rng.pick([
    { count: "progression" }, { size: "progression" }, { fill: "constant" }, { shape: "constant" }
  ]);
  if (level === 2) return rng.pick([{ shape: "latin" }, { colour: "latin" }, { count: "latin" }]);
  const numeric = level >= 4 ? "count" : rng.pick(["count", "size"]);
  const latin = rng.pick(["shape", "colour", "fill"]);
  const rules = { [numeric]: "progression", [latin]: "latin" };
  if (level === 5) {
    const remaining = ["size", "shape", "colour", "fill"].filter(key => key !== latin);
    const compatible = remaining.filter(key => !([key, latin].includes("colour") && [key, latin].includes("fill")));
    rules[rng.pick(compatible)] = "constant";
  }
  return rules;
}

function describe(key, rule) {
  const name = names[key];
  if (rule === "constant") return `같은 가로줄 안에서는 ${PZ.josa(name, "이/가")} 같아요.`;
  if (rule === "latin") return "가로줄과 세로줄마다 서로 다른 " + name + " 세 가지가 한 번씩 나와요.";
  return `각 가로줄에서 ${PZ.josa(name, "이/가")} 한 칸마다 같은 만큼 늘거나 줄어요.`;
}

function build(rng, level) {
  const size = level === 1 ? 2 : 3;
  const rules = chooseRules(rng, level);
  const base = {
    shape: rng.pick(attributes.shape), count: rng.int(1, 5), size: rng.pick([2, 3, 4]),
    colour: rng.int(0, 3), fill: rules.colour ? rng.pick(["solid", "half", "striped"]) : rng.pick(attributes.fill)
  };
  // Dots are visible only when their count is one of the clues.
  if (!rules.count) delete base.count;
  const active = Object.keys(rules);
  const layers = active.map(key => makeValues(rng, size, key, rules[key], level >= 4));
  const grid = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => {
    const cell = { ...base };
    active.forEach((key, i) => { cell[key] = layers[i][r][c]; });
    return cell;
  }));
  const answer = grid[size - 1][size - 1];
  grid[size - 1][size - 1] = null;

  // A different rule from the same row/column family must predict the same last value.
  for (const key of active) {
    const possible = attributes[key].filter(value => ["constant", "progression", "latin"].some(rule =>
      ruleFits(completed(grid, { ...answer, [key]: value }), key, rule)));
    if (possible.length !== 1 || possible[0] !== answer[key]) return null;
  }

  const count = level <= 2 ? 4 : level < 5 ? 5 : 6;
  const pools = active.map(key => rng.shuffle(attributes[key].filter(value => value !== answer[key]))
    .map(value => ({ ...answer, [key]: value })));
  const distractors = pools.map(pool => pool.shift());
  distractors.push(...rng.sample(pools.flat(), count - 1 - distractors.length));
  const options = rng.shuffle([answer, ...distractors]);
  if (options.length !== count || !matches(grid, rules, answer) ||
      options.filter(option => matches(grid, rules, option)).length !== 1) return null;
  return {
    prompt: "가로줄과 세로줄의 규칙을 찾아 빈칸에 들어갈 도형을 고르세요.",
    grid, rules, options, answer,
    hints: ["가로줄을 하나씩 보면서 무엇이 같고 달라지는지 찾아봐요.",
      `${PZ.josa(active.map(key => names[key]).join(", "), "을/를")} 하나씩 비교해 봐요.`],
    explain: active.map(key => describe(key, rules[key])).join(" ")
  };
}

PZ.register({
  id: "figure_matrix", zone: "figure", en: "Figure Matrix", ko: "도형 행렬",
  icon: "▦", desc: "가로줄과 세로줄을 비교해 빈칸을 채워요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(PZ.rng("figure-matrix-fallback-" + level), level);
  },
  check(p, response) {
    return matches(p.grid, p.rules, response);
  },
  render(el, p, ui) {
    const svg = PZ.svg;
    const side = p.grid.length * 106 - 6;
    const cells = p.grid.flatMap((row, r) => row.map((cell, c) => svg("g", {
      transform: "translate(" + c * 106 + " " + r * 106 + ")"
    }, [
      svg("rect", { x: 2, y: 2, width: 96, height: 96, rx: 11,
        class: cell ? "pz-figure_matrix-tile" : "pz-figure_matrix-missing" }),
      cell ? PZ.fig.draw(cell) : svg("text", { x: 50, y: 53, "text-anchor": "middle",
        "dominant-baseline": "middle", "font-size": 34, "font-family": "inherit",
        fill: "var(--pz-accent)" }, ["?"])
    ])));
    el.append(svg("svg", { viewBox: "0 0 " + side + " " + side, class: "pz-svg pz-figure_matrix-board",
      role: "img", "aria-label": p.grid.length + "행 " + p.grid.length + "열 도형 행렬" }, cells));
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: option => PZ.fig.card(option, "pz-figure_matrix-choice") });
    choices.classList.add("pz-figure_matrix-options");
  }
});
})();
