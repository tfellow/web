(() => {
"use strict";

const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const cellSize = 40;
const inset = 2;
const snap = index => Math.floor(index + 0.5);
const sameCell = (a, b) => a[0] === b[0] && a[1] === b[1];
const inBounds = (size, r, c) => r >= 0 && r < size && c >= 0 && c < size;
const offset = (size, [r, c]) => r * size + c;

function neighbours(size, [r, c]) {
  return directions.map(([dr, dc], dir) => ({ cell: [r + dr, c + dc], dir }))
    .filter(({ cell }) => inBounds(size, ...cell));
}

function carve(rng, size, start) {
  const passages = Array(size * size).fill(0);
  const stack = [start];
  const seen = new Set([offset(size, start)]);
  while (stack.length) {
    const current = stack.at(-1);
    const available = neighbours(size, current).filter(({ cell }) => !seen.has(offset(size, cell)));
    if (!available.length) {
      stack.pop();
      continue;
    }
    const { cell, dir } = rng.pick(available);
    const next = offset(size, cell);
    passages[offset(size, current)] |= 1 << dir;
    passages[next] |= 1 << ((dir + 2) % 4);
    seen.add(next);
    stack.push(cell);
  }
  return passages;
}

function solve(size, passages, start, exit) {
  const queue = [start];
  const parents = new Map([[offset(size, start), null]]);
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    if (sameCell(cell, exit)) {
      const path = [];
      let current = cell;
      while (current) {
        path.push(current);
        current = parents.get(offset(size, current));
      }
      return path.reverse();
    }
    for (const next of neighbours(size, cell)) {
      const key = offset(size, next.cell);
      if (!(passages[offset(size, cell)] & (1 << next.dir)) || parents.has(key)) continue;
      parents.set(key, cell);
      queue.push(next.cell);
    }
  }
  return [];
}

function canStep(p, from, to) {
  const dir = directions.findIndex(([dr, dc]) => from[0] + dr === to[0] && from[1] + dc === to[1]);
  return dir >= 0 && Boolean(p.passages[offset(p.size, from)] & (1 << dir));
}

function check(p, response) {
  if (!Array.isArray(response) || response.length === 0 ||
      response.some(cell => !Array.isArray(cell) || cell.length !== 2 ||
        !cell.every(Number.isInteger) || !inBounds(p.size, ...cell))) return false;
  if (!sameCell(response[0], p.start) || !sameCell(response.at(-1), p.exit)) return false;

  // Erase loops only after validating every step, including the backtracking steps.
  const path = [response[0]];
  const visited = new Map([[offset(p.size, response[0]), 0]]);
  for (let i = 1; i < response.length; i++) {
    const cell = response[i];
    if (!canStep(p, response[i - 1], cell)) return false;
    const key = offset(p.size, cell);
    if (visited.has(key)) {
      const previous = visited.get(key);
      while (path.length - 1 > previous) visited.delete(offset(p.size, path.pop()));
    } else {
      visited.set(key, path.length);
      path.push(cell);
    }
  }
  let star = 0;
  for (const cell of path) {
    if (star < p.stars.length && sameCell(cell, p.stars[star])) star++;
  }
  return star === p.stars.length;
}

function drawMaze(p) {
  const svg = PZ.svg;
  const span = p.size * cellSize + 2 * inset;
  const board = svg("svg", {
    viewBox: `${-inset} ${-inset} ${span} ${span}`, class: "pz-svg pz-maze_path-board",
    role: "img", "aria-label": `${p.size} × ${p.size} 미로`
  });
  const walls = [];
  for (let r = 0; r < p.size; r++) {
    for (let c = 0; c < p.size; c++) {
      const x = c * cellSize;
      const y = r * cellSize;
      const bits = p.passages[offset(p.size, [r, c])];
      if (!(bits & 1)) walls.push("M" + x + " " + y + "h" + cellSize);
      if (!(bits & 8)) walls.push("M" + x + " " + y + "v" + cellSize);
      if (c === p.size - 1) walls.push("M" + (x + cellSize) + " " + y + "v" + cellSize);
      if (r === p.size - 1) walls.push("M" + x + " " + (y + cellSize) + "h" + cellSize);
    }
  }
  const centre = ([r, c]) => [(c + 0.5) * cellSize, (r + 0.5) * cellSize];
  const path = svg("polyline", { class: "pz-maze_path-trail" });
  const solution = svg("polyline", { class: "pz-maze_path-solution" });
  const marker = (cell, label, cls) => {
    const [x, y] = centre(cell);
    return svg("g", { class: cls }, [
      svg("rect", { x: x - 18, y: y - 13, width: 36, height: 26, rx: 6 }),
      svg("text", { x, y: y + 1, "text-anchor": "middle", "dominant-baseline": "middle",
        "font-size": 15, "font-family": "inherit" }, [label])
    ]);
  };
  board.append(path, solution, svg("path", { d: walls.join(" "), class: "pz-maze_path-walls" }),
    marker(p.start, "출발", "pz-maze_path-start"), marker(p.exit, "도착", "pz-maze_path-exit"),
    ...p.stars.map((cell, i) => marker(cell, "★" + (i + 1), "pz-maze_path-star")));
  const paint = (line, route) => line.setAttribute("points", route.map(cell => centre(cell).join(",")).join(" "));
  return { board, path, solution, paint, span };
}

PZ.register({
  id: "maze_path", zone: "figure", en: "Maze Path", ko: "미로",
  icon: "🧭", desc: "벽을 피해 출발점에서 도착점까지 길을 그려요", levels: 5,
  generate(rng, level) {
    const size = 2 * level + 3;
    const start = rng.pick([[0, 0], [0, size - 1], [size - 1, 0], [size - 1, size - 1]]);
    const exit = start.map(value => size - 1 - value);
    let answer = [];
    let passages;
    for (let attempt = 0; attempt < 10; attempt++) {
      const candidate = carve(rng, size, start);
      const route = solve(size, candidate, start, exit);
      if (route.length > answer.length) {
        answer = route;
        passages = candidate;
      }
      if (answer.length >= size * (level >= 4 ? 4 : 3)) break;
    }
    const count = level === 5 ? rng.int(1, 2) : 0;
    const intervals = Array.from({ length: count }, (_, i) => {
      const portion = answer.length / (count + 1);
      return rng.int(Math.floor(portion * (i + 0.7)), Math.floor(portion * (i + 1.3)));
    });
    const stars = intervals.map(i => answer[i]);
    return {
      prompt: stars.length
        ? "출발에서 도착까지 길을 그려요. 별은 번호순으로 지나가세요."
        : "출발에서 도착까지 길을 따라 선을 그려요.",
      size, passages, start, exit, stars, answer,
      hints: ["막다른길에 닿으면 한 칸씩 되돌아가 갈림길을 찾아봐요.",
        stars.length ? "다음 번호의 별까지 이어지는 길을 먼저 찾아봐요."
          : "도착점에서 거꾸로 길을 따라가 보면 마지막 갈림길을 찾을 수 있어요."],
      explain: stars.length ? "별을 번호순으로 지나 도착점까지 이어지는 길은 하나뿐이에요."
        : "막다른길을 하나씩 지우면 도착점까지 이어지는 길이 하나 남아요."
    };
  },
  check,
  wrong(p) {
    return [p.start, p.exit];
  },
  render(el, p, ui) {
    const { board, path, solution, paint, span } = drawMaze(p);
    const route = [p.start];
    el.append(board);
    const confirm = ui.button("확인", () => {
      if (ui.locked) return;
      confirm.disabled = true;
      ui.submit(route.slice());
    }, "pz-maze_path-confirm");
    ui.onReveal(answer => {
      path.classList.add("pz-maze_path-trail-muted");
      paint(solution, answer);
    });

    function visit(r, c) {
      if (!inBounds(p.size, r, c)) return false;
      const cell = [r, c];
      if (!canStep(p, route.at(-1), cell)) return false;
      if (route.length > 1 && sameCell(route.at(-2), cell)) route.pop();
      else route.push(cell);
      return true;
    }

    function position(event) {
      const rect = board.getBoundingClientRect();
      const centreIndex = fraction => Math.max(-1, Math.min(p.size, (fraction * span - inset) / cellSize - 0.5));
      return [centreIndex((event.clientY - rect.top) / rect.height), centreIndex((event.clientX - rect.left) / rect.width)];
    }

    let pointer = null;
    let previous;
    board.addEventListener("pointerdown", event => {
      if (ui.locked || pointer !== null || event.button !== 0) return;
      pointer = event.pointerId;
      board.setPointerCapture(pointer);
      previous = position(event);
      if (visit(...previous.map(snap))) paint(path, route);
    });
    function trace(event) {
      if (ui.locked || pointer !== event.pointerId) return;
      const next = position(event);
      const [dy, dx] = next.map((value, i) => value - previous[i]);
      const steps = Math.ceil(Math.max(Math.abs(dy), Math.abs(dx)) * 4);
      let changed = false;
      // Check the cells crossed between events so a quick drag can still follow a corridor.
      for (let i = 1; i <= steps; i++) {
        const r = snap(previous[0] + dy * i / steps);
        const c = snap(previous[1] + dx * i / steps);
        if (visit(r, c)) changed = true;
      }
      previous = next;
      if (changed) paint(path, route);
    }
    board.addEventListener("pointermove", trace);
    board.addEventListener("pointerup", trace);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      board.addEventListener(type, event => {
        if (event.pointerId === pointer) pointer = null;
      });
    }
  }
});
})();
