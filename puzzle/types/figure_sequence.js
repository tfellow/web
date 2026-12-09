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
  rotation: Array.from({ length: 8 }, (_, i) => i * 45),
  count: [1, 2, 3, 4, 5, 6],
  colour: [0, 1, 2, 3],
  position: [0, 1, 2, 3],
  fill: ["solid", "empty", "striped", "half"]
};
const names = { rotation: "방향", count: "점의 개수", colour: "색", position: "모서리 점의 위치", fill: "채우는 방식" };
const shapes = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "star", "cross"];
const tracksByLevel = [
  [["rotation"], ["count"], ["colour"]],
  [["rotation"], ["count"], ["position"]],
  [["rotation", "count"], ["position", "fill"], ["rotation", "colour"], ["count", "fill"]],
  [["rotation", "position"]],
  [["rotation", "position", "fill"]]
];

const wrap = (value, size) => ((value % size) + size) % size;
const direction = sign => sign > 0 ? "시계 방향" : "반시계 방향";

function countTrack(rng, level, length) {
  const sign = rng.pick([-1, 1]);
  const steps = level === 2 ? rng.shuffle([2 * sign, -sign]) : [sign];
  const offsets = [0];
  for (let i = 1; i < length; i++) offsets.push(offsets[i - 1] + steps[(i - 1) % steps.length]);
  const first = rng.int(attributes.count[0] - Math.min(...offsets), attributes.count.at(-1) - Math.max(...offsets));
  const [a, b] = steps;
  const description = steps.length === 1 ? `점이 1개씩 ${a > 0 ? "늘어요" : "줄어요"}.`
    : `점이 ${Math.abs(a)}개 ${a > 0 ? "늘었다가" : "줄었다가"} ${Math.abs(b)}개 ${b > 0 ? "늘어요" : "줄어요"}. 이 변화가 반복돼요.`;
  return { values: offsets.map(offset => first + offset), description };
}

function track(rng, key, level, length) {
  if (key === "count") return countTrack(rng, level, length);
  if (key === "colour" || key === "fill") {
    const cycle = rng.sample(attributes[key], key === "colour" ? 4 : 2);
    return {
      values: Array.from({ length }, (_, i) => cycle[i % cycle.length]),
      description: key === "colour" ? "네 가지 색이 같은 순서로 반복돼요." : "두 가지 채우기 방식이 번갈아 나와요."
    };
  }

  const sign = rng.pick([-1, 1]);
  const shortFirst = rng.chance(0.5);
  const alternating = level === 2 || (key === "rotation" && level >= 4);
  const steps = alternating ? (shortFirst ? [1, 2] : [2, 1]) : [key === "rotation" ? rng.int(1, 2) : 1];
  let value = rng.int(0, attributes[key].length - 1);
  const values = Array.from({ length }, (_, i) => {
    const shown = attributes[key][value];
    value = wrap(value + sign * steps[i % steps.length], attributes[key].length);
    return shown;
  });
  const rotation = key === "rotation";
  const amount = steps.map(n => rotation ? n * 45 + "°씩" : n + "칸씩").join(", ");
  const subject = rotation ? "화살표가" : "모서리의 점이";
  const verb = rotation ? "돌아가요." : "움직여요.";
  return { values, description: `${subject} ${PZ.josa(direction(sign), "으로/로")} ${amount} ${alternating ? "번갈아 " : ""}${verb}` };
}

function predict(frames, key) {
  const values = frames.map(figure => figure[key]);
  const domain = attributes[key];
  if (values.every(value => value === values[0])) return [values[0]];
  const predictions = new Set();
  if (key === "colour" || key === "fill") {
    for (let period = 2; period < values.length; period++) {
      if (values.every((value, i) => value === values[i % period])) predictions.add(values[values.length % period]);
    }
    return [...predictions];
  }

  const cyclic = key !== "count";
  const steps = values.map(value => cyclic ? domain.indexOf(value) : value);
  const deltas = steps.slice(1).map((value, i) => cyclic
    ? wrap(value - steps[i], domain.length)
    : value - steps[i]);
  for (const period of [1, 2]) {
    if (!deltas.every((value, i) => value === deltas[i % period])) continue;
    const next = steps.at(-1) + deltas[deltas.length % period];
    const predicted = cyclic ? domain[wrap(next, domain.length)] : next;
    if (domain.includes(predicted)) predictions.add(predicted);
  }
  return [...predictions];
}

function matches(frames, keys, response) {
  const properties = Object.keys(frames[0]);
  if (!response || Object.keys(response).length !== properties.length) return false;
  return properties.every(key => keys.includes(key)
    ? predict(frames, key).includes(response[key])
    : response[key] === frames[0][key]);
}

function build(rng, level) {
  const keys = rng.pick(tracksByLevel[level - 1]);
  const length = level >= 3 || keys.includes("colour") ? 5 : 4;
  const tracks = keys.map(key => track(rng, key, level, length + 1));
  const base = {
    shape: keys.includes("rotation") ? "arrow" : rng.pick(shapes),
    fill: keys.includes("colour") ? rng.pick(["solid", "striped", "half"]) : rng.pick(attributes.fill),
    colour: rng.int(0, 3),
    size: rng.pick([2, 3, 4])
  };
  const figures = Array.from({ length: length + 1 }, (_, i) => {
    const figure = { ...base };
    keys.forEach((key, j) => { figure[key] = tracks[j].values[i]; });
    return figure;
  });
  const answer = figures.pop();
  const count = level <= 2 ? 4 : level < 5 ? 5 : 6;
  const pools = keys.map(key => rng.shuffle(attributes[key].filter(value => value !== answer[key]))
    .map(value => ({ ...answer, [key]: value })));
  const distractors = pools.map(pool => pool.shift());
  distractors.push(...rng.sample(pools.flat(), count - 1 - distractors.length));
  const options = rng.shuffle([answer, ...distractors]);
  if (keys.some(key => predict(figures, key).length !== 1) ||
      options.filter(option => matches(figures, keys, option)).length !== 1 ||
      !matches(figures, keys, answer)) return null;

  const descriptions = tracks.map(track => track.description);
  return {
    prompt: "규칙을 찾아 다음에 올 도형을 고르세요.",
    figures, keys, options, answer,
    hints: ["이웃한 그림을 두 장씩 보면서 무엇이 바뀌는지 살펴봐요.",
      keys.map(key => names[key]).join(", ") + "의 변화를 각각 따라가 봐요."],
    explain: descriptions.join(" ")
  };
}

PZ.register({
  id: "figure_sequence", zone: "figure", en: "Figure Sequence", ko: "도형 수열",
  icon: "🔁", desc: "그림의 변화를 따라 다음 도형을 찾아요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 40; attempt++) {
      const puzzle = build(rng, level);
      if (puzzle) return puzzle;
    }
    return build(PZ.rng("figure-sequence-fallback-" + level), level);
  },
  check(p, response) {
    return matches(p.figures, p.keys, response);
  },
  render(el, p, ui) {
    const svg = PZ.svg;
    const frames = p.figures.map((figure, i) => svg("g", { transform: "translate(" + i * 106 + " 0)" }, [
      svg("rect", { x: 2, y: 2, width: 96, height: 96, rx: 11, class: "pz-figure_sequence-tile" }),
      PZ.fig.draw(figure)
    ]));
    frames.push(svg("g", { transform: "translate(" + p.figures.length * 106 + " 0)" }, [
      svg("rect", { x: 2, y: 2, width: 96, height: 96, rx: 11, class: "pz-figure_sequence-missing" }),
      svg("text", { x: 50, y: 53, "text-anchor": "middle", "dominant-baseline": "middle",
        "font-size": 38, "font-family": "inherit", fill: "var(--pz-accent)" }, ["?"])
    ]));
    el.append(svg("svg", { viewBox: "0 0 " + (frames.length * 106 - 6) + " 100",
      class: "pz-svg pz-figure_sequence-board", role: "img", "aria-label": "다음 도형을 채울 수열" }, frames));
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: option => PZ.fig.card(option, "pz-figure_sequence-choice") });
    choices.classList.add("pz-figure_sequence-options");
  }
});
})();
