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

const shapes = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "heptagon", "star", "cross", "arrow"];
const fills = ["solid", "empty", "striped", "half"];
const sides = { triangle: 3, square: 4, diamond: 4, pentagon: 5, hexagon: 6, heptagon: 7 };
const neighbours = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const compareCells = ([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2;

function normalize(cells) {
  const top = Math.min(...cells.map(cell => cell[0]));
  const left = Math.min(...cells.map(cell => cell[1]));
  return cells.map(([r, c]) => [r - top, c - left]).sort(compareCells);
}

function rotations(cells) {
  const result = [normalize(cells)];
  for (let turn = 1; turn < 4; turn++) result.push(normalize(result.at(-1).map(([r, c]) => [c, -r])));
  return result;
}

function rotationKey(cells) {
  return rotations(cells).map(cells => JSON.stringify(cells)).sort()[0];
}

function oddIndices(figures, properties) {
  const odds = new Set();
  for (const property of properties) {
    const values = figures.map(property);
    values.forEach((value, i) => {
      if (values.filter(other => other === value).length !== 1) return;
      const rest = values.filter((_, j) => j !== i);
      if (rest.every(other => other === rest[0])) odds.add(i);
    });
  }
  return [...odds];
}

function tileMotif(rng, length) {
  const cells = [[0, 0]];
  const seen = new Set(["0,0"]);
  while (cells.length < length) {
    const candidates = cells.flatMap(([r, c]) => neighbours.map(([dr, dc]) => [r + dr, c + dc]))
      .filter(cell => !seen.has(cell.join(",")));
    const next = rng.pick(candidates);
    cells.push(next);
    seen.add(next.join(","));
  }
  return cells;
}

function makeFigures(rng, level) {
  const base = { colour: rng.int(0, 3), fill: rng.pick(fills), size: rng.pick([2, 3, 4]) };
  if (level <= 2) {
    const shape = rng.pick(shapes);
    const shared = { ...base, shape, fill: rng.pick(["solid", "striped", "half"]) };
    const other = { ...shared };
    const total = level === 1 ? 4 : 5;
    let explain = "나머지 도형은 모두 모양이 같아요.";
    let hint = "채워진 부분보다 바깥선을 먼저 봐요.";
    if (level === 1) {
      other.shape = rng.pick(shapes.filter(value => value !== shape));
    } else if (rng.chance(0.5)) {
      // When filling is the clue, the shared colour stays visible.
      shared.fill = rng.pick(["solid", "striped", "half"]);
      other.fill = rng.pick(fills.filter(value => value !== shared.fill));
      explain = "나머지 도형은 모두 같은 방식으로 채워져 있어요.";
      hint = "도형의 안쪽을 채운 방식을 비교해 봐요.";
    } else {
      shared.count = rng.int(1, 6);
      other.count = rng.pick([shared.count - 1, shared.count + 1].filter(value => value >= 1 && value <= 6));
      explain = "나머지 도형은 아래에 있는 점의 개수가 같아요.";
      hint = "도형 아래의 점을 세어 봐요.";
    }
    const colours = rng.sample([0, 1, 2, 3], 2);
    const sizes = rng.sample([1, 2, 3, 4], 2);
    const figures = Array.from({ length: total }, (_, i) => ({
      ...(i === total - 1 ? other : shared),
      colour: colours[i % 2],
      size: sizes[Math.floor(i / 2) % 2]
    }));
    return { figures, explain, hint };
  }

  if (level === 3) {
    const cells = tileMotif(rng, rng.int(5, 7));
    const same = rotations(cells);
    const reflected = rotations(cells.map(([r, c]) => [r, -c]));
    const distinct = new Set([...same, ...reflected].map(value => JSON.stringify(value)));
    if (distinct.size !== 8) return null;
    const figures = [...same, rng.pick(reflected)].map(cells => ({ cells, colour: base.colour }));
    return {
      figures, explain: "네 도형은 돌리면 서로 겹쳐요. 나머지 하나는 거울에 비춘 모양이에요.",
      hint: "튀어나온 칸을 기준으로 도형을 돌려 보고 칸이 어느 쪽에 있는지 확인해 봐요."
    };
  }

  const polygons = rng.sample(Object.keys(sides), 5);
  const figures = polygons.map((shape, i) => {
    const edges = sides[shape];
    const count = level === 4 ? edges - 1 : rng.int(1, 6);
    const different = level === 4 && i === 4;
    return { ...base, shape, count: different ? rng.pick([count - 2, count + 2].filter(n => n >= 1 && n <= 6)) : count };
  });
  return {
    figures,
    explain: level === 4 ? "네 도형은 점의 개수가 변의 개수보다 1개 적어요. 하나만 그 차이가 달라요." : "",
    hint: level === 4 ? "각 도형의 변과 점을 세고, 두 개수의 차이를 비교해 봐요."
      : "변의 개수와 점의 개수를 더해서 짝수인지 홀수인지 살펴봐요."
  };
}

function propertiesFor(level) {
  if (level === 3) return [
    figure => rotationKey(figure.cells),
    figure => figure.cells.length,
    figure => figure.colour,
    figure => Math.max(...figure.cells.map(cell => cell[0])),
    figure => Math.max(...figure.cells.map(cell => cell[1]))
  ];
  const properties = ["shape", "fill", "size", "colour", "count"].map(key => figure => figure[key]);
  if (level <= 2) return properties;
  const counts = figure => [sides[figure.shape], figure.count];
  properties.push(
    figure => sides[figure.shape],
    figure => sides[figure.shape] % 2,
    figure => figure.count % 2,
    figure => Math.sign(counts(figure)[0] - counts(figure)[1]),
    figure => sides[figure.shape] - figure.count,
    figure => Math.abs(sides[figure.shape] - figure.count),
    figure => sides[figure.shape] + figure.count,
    figure => (sides[figure.shape] + figure.count) % 2
  );
  return properties;
}

function build(rng, level) {
  const candidate = makeFigures(rng, level);
  if (!candidate) return null;
  const { figures, hint } = candidate;
  let { explain } = candidate;
  const intended = level === 5
    ? oddIndices(figures, [figure => (sides[figure.shape] + figure.count) % 2])[0]
    : figures.length - 1;
  const possible = oddIndices(figures, propertiesFor(level));
  if (possible.length !== 1 || possible[0] !== intended ||
      new Set(figures.map(figure => JSON.stringify(figure))).size !== figures.length) return null;

  if (level === 5) {
    const common = figures.find((_, i) => i !== intended);
    const parity = (sides[common.shape] + common.count) % 2 ? "홀수" : "짝수";
    explain = `네 도형은 변의 개수와 점의 개수를 더하면 ${PZ.josa(parity, "이에요/예요")}.`;
  }
  const options = rng.shuffle(figures.map((_, i) => i));
  return {
    prompt: level <= 2 ? "나머지와 다른 도형을 고르세요." : "나머지 네 도형의 공통 규칙에서 벗어나는 하나를 고르세요.",
    figures, options, answer: intended, explain,
    hints: ["나머지 도형에서 똑같이 나타나는 특징이 있는지 찾아봐요.", hint]
  };
}

PZ.register({
  id: "odd_figure", zone: "figure", en: "Odd Figure", ko: "다른 하나 찾기",
  icon: "🔍", desc: "도형의 공통점을 찾고 다른 하나를 골라요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(PZ.rng("odd-fallback-" + level + (level === 5 ? "-5" : "-0")), level);
  },
  check(p, response) {
    return Number.isInteger(response) && response === p.answer;
  },
  render(el, p, ui) {
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: index => PZ.fig.card(p.figures[index], "pz-odd_figure-choice") });
    choices.classList.add("pz-odd_figure-options");
  }
});
})();
