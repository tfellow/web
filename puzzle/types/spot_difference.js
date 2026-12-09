(() => {
"use strict";

const eye = PZ.eye;
const changedSlots = (a, b) => eye.indices(a).filter(i => !eye.sameItem(a[i], b[i]));

function build(rng, level, safe) {
  const [cols, rows, n, k] = [[4, 3, 8, 2], [4, 3, 10, 3], [4, 4, 12, 3], [5, 4, 14, 4], [5, 4, 16, 5]][level - 1];
  const icons = rng.sample(eye.ICONS, n);
  if (level >= 3 && (safe || !icons.some(icon => !icon.sym))) {
    icons[0] = eye.ICONS.find(icon => !icon.sym && !icons.includes(icon));
  }
  const a = rng.shuffle([...icons.map(icon => eye.item(icon.id, rng.int(1, 8))), ...Array(cols * rows - n).fill(null)]);
  const b = a.slice();
  const occupied = eye.indices(a).filter(i => a[i]);
  const spare = eye.ICONS.filter(icon => !icons.includes(icon));
  const kinds = level === 1 ? ["swap", rng.pick(["color", "missing"])]
    : level === 2 ? ["swap", "color", "missing"]
    : ["mirror", ...rng.sample(["swap", "color", "missing"], level === 5 ? 3 : 2), ...(level >= 4 ? ["extra"] : [])];
  const used = [];
  for (const kind of kinds) {
    const candidates = kind === "extra" ? eye.indices(a).filter(i => !a[i])
      : occupied.filter(i => !used.includes(i) && (kind !== "mirror" || !eye.byId[a[i].i].sym));
    if (!candidates.length) return null;
    const i = rng.pick(candidates);
    used.push(i);
    if (kind === "missing") b[i] = null;
    else if (kind === "mirror") b[i] = { ...a[i], f: true };
    else if (kind === "color") b[i] = { ...a[i], c: rng.pick(eye.contrastColors(a[i].c)) };
    else if (kind === "swap") b[i] = { ...a[i], i: rng.pick(spare).id };
    else b[i] = eye.item(rng.pick(spare).id, rng.int(1, 8));
  }

  const answer = changedSlots(a, b);
  if (answer.length !== k || !eye.sameIndices(answer, used)) return null;
  const example = eye.byId[(a[answer[0]] || b[answer[0]]).i];
  return {
    a, b, cols, rows, answer, scene: rng.pick(["room", "garden"]),
    offsets: a.map(() => [rng.int(-4, 4), rng.int(-4, 4)]),
    hintRow: Math.floor(rng.pick(answer) / cols),
    prompt: `두 그림을 비교해요. 아래 그림에서 다른 곳 ${k}곳을 눌러요.`,
    hints: ["같은 줄을 위아래로 번갈아 봐요. 빈 자리도 살펴봐요.",
      "테두리로 표시한 줄에 다른 곳이 하나 이상 있어요."],
    explain: `${example.en}(${example.ko}) 그림이 있는 자리처럼, 달라진 곳 ${k}곳을 아래 그림에 표시했어요.`
  };
}

function picture(p, items, interactive, onTap) {
  const svg = PZ.svg;
  const width = 360;
  const cell = width / p.cols;
  const height = p.rows * cell;
  const floor = height - 10;
  const decor = p.scene === "garden"
    ? `M8 ${floor} Q90 ${floor - 9} 180 ${floor} T352 ${floor} M20 ${floor - 2} l-4 -7 m4 7 l6 -7 M330 ${floor - 2} l-4 -7 m4 7 l6 -7`
    : `M8 ${floor - 5} H352 M8 ${floor} H352 M6 ${floor - 5} V13 M354 ${floor - 5} V13`;
  const kids = [
    svg("rect", { x: 1, y: 1, width: width - 2, height: height - 2, rx: 13,
      class: `pz-spot_difference-frame pz-spot_difference-${p.scene}` }),
    svg("path", { d: decor, class: "pz-spot_difference-decor" })
  ];
  const slots = items.map((value, i) => {
    const x = (i % p.cols) * cell;
    const y = Math.floor(i / p.cols) * cell;
    const [dx, dy] = p.offsets[i];
    const attrs = interactive ? { tabindex: 0, role: "button", "aria-pressed": "false",
      "aria-label": `${Math.floor(i / p.cols) + 1}행 ${i % p.cols + 1}열` } : {};
    const group = svg("g", { class: "pz-spot_difference-slot", ...attrs }, [
      svg("circle", { cx: x + cell / 2 + dx, cy: y + cell / 2 + dy, r: cell * 0.44, class: "pz-eye-mark" }),
      value ? eye.drawItem(value, { x: x + cell / 2 + dx, y: y + cell / 2 + dy, size: cell * 0.84 }) : null
    ]);
    if (interactive) {
      group.append(svg("rect", { x, y, width: cell, height: cell, class: "pz-eye-hit" }));
      group.addEventListener("click", () => onTap(i));
      group.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) onTap(i);
      });
    }
    return group;
  });
  const rowMark = svg("rect", { x: 2, y: p.hintRow * cell + 2, width: width - 4,
    height: cell - 4, rx: 11, class: "pz-spot_difference-row-hint" });
  const board = eye.svg(width, height, [...kids, ...slots, interactive ? rowMark : null], "pz-spot_difference-board");
  board.removeAttribute("aria-hidden");
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", interactive ? "아래 그림. 찾은 칸을 눌러요." : "위 그림");
  return { board, slots, rowMark };
}

PZ.register({
  id: "spot_difference", zone: "eye", ko: "다른 그림 찾기", en: "Spot the Difference", icon: "🧐",
  desc: "두 그림을 한 자리씩 비교해 달라진 곳을 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "spot_difference", build); },
  check(p, response) { return eye.sameIndices(changedSlots(p.a, p.b), response); },
  wrong(p) {
    const other = p.b.findIndex((_, i) => !p.answer.includes(i));
    return [...p.answer.slice(1), other].sort((a, b) => a - b);
  },
  render(el, p, ui) {
    const n = p.answer.length;
    const counter = eye.counter();
    const top = picture(p, p.a, false);
    const bottom = picture(p, p.b, true, i => toggle(i));
    const toggle = eye.selection(ui, bottom.slots, p.answer, {
      limit: n, count: n, counter, message: count => `찾은 곳 ${count} / ${n}`,
      after: () => bottom.rowMark.classList.remove("pz-eye-visible")
    });
    ui.onHint(index => {
      if (index === 1) bottom.rowMark.classList.add("pz-eye-visible");
    });
    el.append(PZ.h("div", { class: "pz-spot_difference-scenes" }, [top.board, bottom.board, counter]));
  }
});
})();
