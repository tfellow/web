(() => {
"use strict";

const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const symbols = ["●", "▲", "■", "◆", "★", "✚"];
const names = ["동그라미", "삼각형", "네모", "마름모", "별", "십자"];
const order = ([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2;
const opposite = vector => vector.map(n => n ? -n : 0);
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const identical = (a, b) => a.every((value, i) => value === b[i]);

function normalize(cells) {
  const minR = Math.min(...cells.map(cell => cell[0]));
  const minC = Math.min(...cells.map(cell => cell[1]));
  return cells.map(([r, c]) => [r - minR, c - minC]).sort(order);
}

function outline(cells) {
  const keys = [];
  let shape = cells;
  for (let turn = 0; turn < 4; turn++) {
    keys.push(JSON.stringify(normalize(shape)), JSON.stringify(normalize(shape.map(([r, c]) => [r, -c]))));
    shape = shape.map(([r, c]) => [c, -r]);
  }
  return keys.sort()[0];
}

function bend({ right, down, normal }, dir) {
  return [
    { right: opposite(normal), down, normal: right },
    { right, down: opposite(normal), normal: down },
    { right: normal, down, normal: opposite(right) },
    { right, down: normal, normal: opposite(down) }
  ][dir];
}

function fold(cells) {
  if (!Array.isArray(cells) || cells.length !== 6 ||
      cells.some(cell => !Array.isArray(cell) || cell.length !== 2 || !cell.every(Number.isInteger))) return null;
  const coords = new Map(cells.map((point, i) => [String(point), i]));
  if (coords.size !== 6) return null;

  const faces = [{ right: [1, 0, 0], down: [0, 1, 0], normal: [0, 0, 1] }];
  const queue = [0];
  for (let i = 0; i < queue.length; i++) {
    const face = queue[i];
    const [r, c] = cells[face];
    for (let dir = 0; dir < 4; dir++) {
      const [dr, dc] = directions[dir];
      const next = coords.get(String([r + dr, c + dc]));
      if (next === undefined) continue;
      const frame = bend(faces[face], dir);
      if (faces[next]) {
        if (!PZ.eq(faces[next], frame)) return null;
      } else {
        faces[next] = frame;
        queue.push(next);
      }
    }
  }
  if (queue.length !== 6 || new Set(faces.map(face => String(face.normal))).size !== 6) return null;
  return faces;
}

function buildLibrary() {
  let pieces = [[[0, 0]]];
  for (let size = 1; size < 6; size++) {
    const next = new Map();
    for (const cells of pieces) {
      const existing = new Set(cells.map(String));
      for (const [r, c] of cells) {
        for (const [dr, dc] of directions) {
          const cell = [r + dr, c + dc];
          if (existing.has(String(cell))) continue;
          const grown = normalize([...cells, cell]);
          next.set(JSON.stringify(grown), grown);
        }
      }
    }
    pieces = [...next.values()];
  }
  const valid = new Map();
  const invalid = new Map();
  for (const cells of pieces) {
    const key = outline(cells);
    const pool = fold(cells) ? valid : invalid;
    if (!pool.has(key)) pool.set(key, []);
    pool.get(key).push(cells);
  }
  return { valid: [...valid.values()], invalid: [...invalid.values()] };
}

const library = buildLibrary();
const sharedEdges = cells => {
  const coords = new Set(cells.map(String));
  return cells.reduce((total, [r, c]) =>
    total + Number(coords.has(String([r + 1, c]))) + Number(coords.has(String([r, c + 1]))), 0);
};

function netPuzzle(rng, level) {
  const makeCube = level === 1;
  const good = rng.sample(library.valid, makeCube ? 1 : 3).map(variants => rng.pick(variants));
  const invalid = makeCube ? library.invalid : library.invalid.filter(variants => sharedEdges(variants[0]) === 5);
  const bad = rng.sample(invalid, makeCube ? 3 : 1).map(variants => rng.pick(variants));
  const answer = (makeCube ? good : bad)[0];
  const options = rng.shuffle([...good, ...bad]);
  return {
    prompt: makeCube ? "접어서 정육면체를 만들 수 있는 전개도를 고르세요."
      : "접어서 정육면체를 만들 수 없는 전개도를 고르세요.",
    mode: makeCube ? "valid" : "invalid", options, answer,
    hints: ["한 칸을 바닥으로 정하고, 이웃한 칸을 하나씩 접어 봐요.",
      "접었을 때 같은 자리에 두 칸이 포개지는지 살펴봐요."],
    explain: makeCube ? "접으면 여섯 칸이 정육면체의 서로 다른 여섯 면을 채워요."
      : "이 전개도는 접는 중에 두 면이 같은 자리를 차지해요."
  };
}

function oppositeSymbol(p) {
  const model = fold(p.net);
  const target = model[p.labels.indexOf(0)].normal;
  return p.labels[model.findIndex(face => dot(target, face.normal) === -1)];
}

function arrowDirection(face, turn, up, right) {
  const actual = [opposite(face.down), face.right, face.down, opposite(face.right)][turn];
  return [up, right, opposite(up), opposite(right)].findIndex(dir => identical(actual, dir));
}

function cubeViews(net, labels, arrows) {
  const model = fold(net);
  const views = [];
  for (const [t, top] of model.entries()) {
    for (const [f, front] of model.entries()) {
      if (dot(top.normal, front.normal) !== 0) continue;
      const towardRight = cross(front.normal, top.normal);
      const r = model.findIndex(face => identical(face.normal, towardRight));
      views.push({
        faces: [labels[t], labels[f], labels[r]],
        arrows: arrows ? [
          arrowDirection(top, arrows[t], opposite(front.normal), towardRight),
          arrowDirection(front, arrows[f], top.normal, towardRight),
          arrowDirection(model[r], arrows[r], top.normal, opposite(front.normal))
        ] : null
      });
    }
  }
  return views;
}

function viewDistractors(rng, views, answer, count) {
  const valid = new Set(views.map(view => JSON.stringify(view)));
  const wrong = new Map();
  const add = view => {
    const key = JSON.stringify(view);
    if (!valid.has(key)) wrong.set(key, view);
  };
  if (answer.arrows) {
    // Show the right faces with one arrow turned, and other legal face triples with a wrong arrow.
    const sources = [answer, ...rng.shuffle(views.filter(view => view !== answer))];
    for (const source of sources) {
      const arrows = source.arrows.slice();
      const face = rng.int(0, 2);
      arrows[face] = (arrows[face] + rng.int(1, 3)) % 4;
      add({ faces: source.faces, arrows });
    }
  } else {
    const [top, front, right] = answer.faces;
    add({ faces: [top, right, front], arrows: null });
    for (const view of rng.shuffle(views)) {
      const i = rng.int(0, 2);
      const faces = view.faces.slice();
      const replacements = symbols.map((_, symbol) => symbol).filter(symbol => !faces.includes(symbol));
      for (const symbol of rng.shuffle(replacements)) add({
        faces: faces.map((face, j) => i === j ? symbol : face), arrows: null
      });
    }
  }
  return [...wrong.values()].slice(0, count);
}

function foldedPuzzle(rng, level) {
  const net = rng.pick(rng.pick(library.valid));
  const labels = rng.shuffle(symbols.map((_, i) => i));
  if (level === 3) {
    const answer = oppositeSymbol({ net, labels });
    return {
      prompt: "이 전개도를 접으면 ● 기호가 있는 면 맞은편에는 어떤 기호가 있나요?",
      mode: "opposite", net, labels, arrows: null, answer,
      options: rng.shuffle([answer, ...rng.sample(labels.filter(i => i !== 0 && i !== answer), 3)]),
      hints: ["● 기호가 있는 면을 바닥으로 놓고 접어 봐요.", "이웃한 면은 옆으로 서고, 마주 보는 면은 바닥과 나란해져요."],
      explain: `● 기호가 있는 면을 바닥에 놓고 접으면 ${names[answer]} 기호가 있는 면이 위로 와요.`
    };
  }

  const arrows = level === 5 ? labels.map(() => rng.int(0, 3)) : null;
  const views = cubeViews(net, labels, arrows);
  if (views.length !== 24 || new Set(views.map(view => JSON.stringify(view))).size !== 24) return null;
  const answer = rng.pick(views);
  const options = rng.shuffle([answer, ...viewDistractors(rng, views, answer, level === 5 ? 5 : 4)]);
  const [top, front, right] = answer.faces.map(face => names[face]);
  return {
    prompt: level === 5 ? "접은 주사위의 모습 중 기호와 화살표 방향이 모두 맞는 것을 고르세요."
      : "이 전개도를 접어서 만든 주사위의 모습을 고르세요.",
    mode: "view", net, labels, arrows, options, answer,
    hints: ["서로 마주 보는 두 면은 한 번에 보이지 않아요.",
      arrows ? "종이를 접을 때 화살표 끝이 어느 모서리를 향하는지 기호와 함께 따라가 봐요."
        : "한 꼭짓점에 모인 세 면이 어느 순서로 붙어 있는지도 확인해 봐요."],
    explain: "위에는 " + top + ", 왼쪽에는 " + front + ", 오른쪽에는 " + right + " 기호가 보여요." +
      (arrows ? " 화살표 끝이 향하는 모서리도 보기와 일치해요." : "")
  };
}

function check(p, response) {
  if (p.mode === "opposite") return response === oppositeSymbol(p);
  if (p.mode === "view") return cubeViews(p.net, p.labels, p.arrows).some(view => PZ.eq(view, response));
  const offered = p.options.some(option => PZ.eq(option, response));
  return offered && Boolean(fold(response)) === (p.mode === "valid");
}

function drawSymbol(symbol, x, y, size) {
  return PZ.svg("text", { x, y, "text-anchor": "middle", "dominant-baseline": "middle",
    "font-size": size, "font-family": "inherit", class: "pz-cube_net-symbol" }, [symbols[symbol]]);
}

function drawArrow(x, y, length) {
  const svg = PZ.svg;
  return svg("path", {
    d: "M " + x + " " + (y + length) + " v " + (-2 * length) +
      " m " + (-length / 2) + " " + (length / 2) + " l " + (length / 2) + " " + (-length / 2) +
      " l " + (length / 2) + " " + (length / 2),
    class: "pz-cube_net-arrow"
  });
}

function drawFaceMark(symbol, x, y, turn) {
  if (turn == null) return drawSymbol(symbol, x, y, 19);
  return PZ.svg("g", { transform: "rotate(" + turn * 90 + " " + x + " " + y + ")" }, [
    drawSymbol(symbol, x, y + 6, 16),
    drawArrow(x, y - 8, 4.7)
  ]);
}

function drawNet(cells, labels, arrows, choice) {
  const svg = PZ.svg;
  const maxR = 1 + Math.max(...cells.map(cell => cell[0]));
  const maxC = 1 + Math.max(...cells.map(cell => cell[1]));
  const step = choice ? 22 : 36;
  const width = choice ? 140 : maxC * step + 8;
  const height = choice ? 140 : maxR * step + 8;
  const tiles = cells.map(([r, c], i) => {
    const x = (width - maxC * step) / 2 + c * step;
    const y = (height - maxR * step) / 2 + r * step;
    const cx = x + step / 2;
    const cy = y + step / 2;
    return svg("g", {}, [
      svg("rect", { x, y, width: step, height: step, class: "pz-cube_net-square" }),
      labels ? drawFaceMark(labels[i], cx, cy, arrows?.[i]) : null
    ]);
  });
  return svg("svg", {
    viewBox: "0 0 " + width + " " + height, width, height,
    class: choice ? "pz-cube_net-choice" : "pz-svg pz-cube_net-board",
    role: "img", "aria-label": labels ? "기호가 있는 전개도" : "여섯 칸의 전개도"
  }, tiles);
}

function drawView(view) {
  const svg = PZ.svg;
  const planes = [
    [1, 0.5, -1, 0.5, 50, 9],
    [1, 0.5, 0, 1, 10, 29],
    [1, -0.5, 0, 1, 50, 49]
  ];
  const sides = planes.map((plane, i) => svg("g", { transform: "matrix(" + plane.join(" ") + ")" }, [
    svg("rect", { width: 40, height: 40, class: "pz-cube_net-face-" + i }),
    drawFaceMark(view.faces[i], 20, 20, view.arrows?.[i])
  ]));
  return svg("svg", { viewBox: "0 0 100 98", class: "pz-cube_net-choice", role: "img",
    "aria-label": ["위", "왼쪽", "오른쪽"].map((side, i) => side + " " + names[view.faces[i]]).join(", ") }, sides);
}

PZ.register({
  id: "cube_net", zone: "figure", en: "Cube Nets", ko: "전개도와 주사위",
  icon: "🎲", desc: "전개도를 접어 면의 자리를 찾아요", levels: 5,
  generate(rng, level) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const p = level <= 2 ? netPuzzle(rng, level) : foldedPuzzle(rng, level);
      if (p && p.options.length === (level <= 3 ? 4 : level === 4 ? 5 : 6) &&
          check(p, p.answer) && p.options.filter(option => check(p, option)).length === 1) return p;
    }
    const fallback = PZ.rng("cube-net-fallback-" + level);
    return level <= 2 ? netPuzzle(fallback, level) : foldedPuzzle(fallback, level);
  },
  check,
  render(el, p, ui) {
    const svg = PZ.svg;
    if (p.net) el.append(drawNet(p.net, p.labels, p.arrows, false));
    const choices = ui.choices(p.options, { cols: p.options.length <= 4 ? 2 : 3, render: option => {
      if (p.mode === "view") return drawView(option);
      if (p.mode !== "opposite") return drawNet(option, null, null, true);
      return svg("svg", { viewBox: "0 0 60 60", class: "pz-cube_net-choice",
        role: "img", "aria-label": names[option] }, [drawSymbol(option, 30, 30, 30)]);
    } });
    choices.classList.add("pz-cube_net-options");
  }
});
})();
