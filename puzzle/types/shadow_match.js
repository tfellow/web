(() => {
"use strict";

const eye = PZ.eye;
const width = 120;
const middle = width / 2;
const resolution = 40;
const minimumDifference = Math.ceil(resolution ** 2 * 0.03);
const singleIcons = ["fish", "key", "umbrella", "cup", "boat", "snail", "sock", "teapot", "flag"];
const compounds = [
  [["boat", 62, 72, 93], ["flag", 72, 36, 57], ["leaf", 36, 74, 42]],
  [["leaf", 57, 80, 93], ["snail", 68, 51, 68], ["flower", 50, 50, 53]],
  [["rocket", 64, 51, 94], ["cloud", 47, 81, 59], ["star", 87, 38, 36]],
  [["umbrella", 57, 55, 90], ["balloon", 81, 54, 68], ["gift", 61, 81, 53]],
  [["kite", 57, 53, 92], ["flag", 75, 70, 61], ["star", 40, 35, 33]]
];
const blocks = [
  [["block", 49, 66, 78], ["block", 77, 37, 51], ["block", 83, 78, 56]],
  [["block", 66, 63, 82], ["block", 42, 36, 44], ["block", 38, 82, 53]],
  [["block", 61, 57, 76], ["block", 37, 83, 53], ["block", 80, 84, 58]]
];

function transform(parts, turn, mirror) {
  const angle = turn * Math.PI / 180;
  const cos = Math.round(Math.cos(angle));
  const sin = Math.round(Math.sin(angle));
  return parts.map(part => {
    const x = (part.x - middle) * (mirror ? -1 : 1);
    const y = part.y - middle;
    return { ...part, x: middle + x * cos - y * sin, y: middle + x * sin + y * cos,
      r: (turn + (mirror ? -part.r : part.r) + 360) % 360, f: mirror ? !part.f : part.f };
  });
}

function raster(parts) {
  const mask = new Uint8Array(resolution ** 2);
  const step = width / resolution;
  for (const part of parts) {
    const angle = part.r * Math.PI / 180;
    const cos = Math.cos(angle) * 100 / part.size;
    const sin = Math.sin(angle) * 100 / part.size;
    const flip = part.f ? -1 : 1;
    const extent = part.size * 0.72;
    const start = coordinate => Math.max(0, Math.floor((coordinate - extent) / step));
    const end = coordinate => Math.min(resolution, Math.ceil((coordinate + extent) / step));
    const left = start(part.x);
    const right = end(part.x);
    for (let row = start(part.y); row < end(part.y); row++) {
      const dy = (row + 0.5) * step - part.y;
      for (let col = left; col < right; col++) {
        const index = row * resolution + col;
        if (mask[index]) continue;
        const dx = (col + 0.5) * step - part.x;
        const x = 50 + (dx * cos + dy * sin) * flip;
        const y = 50 - dx * sin + dy * cos;
        if (x < 0 || x > 100 || y < 0 || y > 100) continue;
        if (part.i === "block" ? x >= 11 && x <= 89 && y >= 11 && y <= 89 : eye.contains(part.i, x, y)) mask[index] = 1;
      }
    }
  }
  return mask;
}

function separated(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && ++different >= minimumDifference) return true;
  }
  return false;
}

function connectedMask(parts) {
  const masks = parts.map(part => raster([part]));
  const union = masks.shift();
  while (masks.length) {
    const index = masks.findIndex(mask => {
      let shared = 0;
      return mask.some((value, i) => value && union[i] && ++shared >= 4);
    });
    if (index === -1) return null;
    const [part] = masks.splice(index, 1);
    part.forEach((value, i) => { union[i] |= value; });
  }
  return union;
}

function build(rng, level, safe) {
  let recipe;
  if (level <= 2) recipe = [[safe ? "fish" : rng.pick(singleIcons), middle, middle, rng.int(96, 110)]];
  else if (level >= 4 && rng.chance(0.45) && !safe) recipe = rng.pick(blocks);
  else recipe = safe ? compounds[1] : rng.pick(compounds);
  const parts = recipe.map(([i, x, y, size]) => ({ i, x, y, size, c: rng.int(1, 8), r: 0, f: false }));
  const oriented = safe ? parts : transform(parts, level === 1 ? 0 : rng.pick([0, 90, 180, 270]), rng.chance(0.5));
  const source = oriented.slice(0, level === 5 ? 3 : 2);
  const sourceMask = connectedMask(source);
  if (!sourceMask) return null;
  const turned = [[0, true], [90, false], [180, false], [270, false], [180, true], [90, true], [270, true]]
    .map(([turn, mirror]) => transform(source, turn, mirror));
  const details = source.flatMap((part, i) => {
    const at = patch => source.map((old, j) => j === i ? { ...old, ...patch } : old);
    const dx = part.x < middle ? 22 : -22;
    const dy = part.y < middle ? 22 : -22;
    return [at({ x: part.x + dx }), at({ y: part.y + dy }),
      at({ size: Math.round(part.size * 0.71) }), source.filter((_, j) => i !== j)];
  });
  if (level === 4) details.push(oriented);
  const alternatives = level <= 2 ? (level === 1 ? [...turned.slice(0, 3), ...rng.shuffle(turned.slice(3))] : rng.shuffle(turned))
    : level === 3 ? [rng.pick(turned.slice(0, 3)), ...rng.shuffle(details), ...turned]
      : [...rng.shuffle(details), ...rng.shuffle(turned)];

  const selected = [{ parts: source, mask: sourceMask }];
  for (const parts of alternatives) {
    const mask = raster(parts);
    if (selected.every(other => separated(other.mask, mask))) selected.push({ parts, mask });
    if (selected.length === 4) break;
  }
  if (selected.length !== 4) return null;
  const ordered = rng.shuffle(selected);
  const options = eye.indices(ordered);
  const solutions = options.filter(i => !separated(selected[0].mask, ordered[i].mask));
  if (solutions.length !== 1) return null;
  const first = eye.byId[source[0].i];
  return {
    source, figures: ordered.map(value => value.parts), options, answer: solutions[0],
    prompt: "위 물체와 모양과 방향이 같은 그림자를 골라요.",
    hints: ["그림 안의 선은 가리고 바깥 윤곽을 따라가 봐요.",
      level <= 2 ? "튀어나온 부분이 어느 쪽을 향하는지 비교해 봐요."
        : "겹쳐 붙은 부분의 크기와 튀어나온 자리를 비교해 봐요."],
    explain: (level <= 2 ? `${first.en}(${first.ko})의 바깥선` : "서로 붙은 부분을 하나로 본 바깥선") +
      "이 같은 방향에서 그림자와 겹쳐요."
  };
}

function draw(parts, shadow, cls) {
  const children = parts.map(part => {
    if (part.i !== "block") return eye.drawItem(part, { x: part.x, y: part.y, size: part.size, shadow });
    return PZ.svg("rect", {
      x: -part.size * 0.39, y: -part.size * 0.39, width: part.size * 0.78, height: part.size * 0.78,
      transform: `translate(${part.x} ${part.y}) rotate(${part.r})`,
      class: shadow ? "pz-shadow_match-block-shadow" : "pz-shadow_match-block",
      fill: shadow ? "var(--pz-ink)" : eye.COLORS[part.c - 1].css
    });
  });
  return eye.svg(width, width, children, cls);
}

PZ.register({
  id: "shadow_match", zone: "eye", ko: "그림자 찾기", en: "Shadow Match", icon: "🌗",
  desc: "물체의 바깥선을 보고 같은 그림자를 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "shadow_match", build); },
  check(p, response) {
    return p.options.includes(response) && !separated(raster(p.source), raster(p.figures[response]));
  },
  render(el, p, ui) {
    const source = draw(p.source, false, "pz-shadow_match-target");
    source.removeAttribute("aria-hidden");
    source.setAttribute("role", "img");
    source.setAttribute("aria-label", "색칠된 물체");
    el.append(source);
    const choices = ui.choices(p.options, { cols: 2, render: index => draw(p.figures[index], true, "pz-shadow_match-choice") });
    choices.classList.add("pz-shadow_match-options");
  }
});
})();
