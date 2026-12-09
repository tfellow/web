(() => {
"use strict";

const eye = PZ.eye;
const width = 360;
const cellHeight = 72;
const similar = [
  ["apple", "balloon", "clock", "teapot", "cloud", "mushroom"],
  ["star", "sun", "flower", "kite", "crown"],
  ["fish", "boat", "leaf", "rocket", "pencil"],
  ["cup", "bell", "mushroom", "umbrella", "crown"],
  ["book", "house", "gift", "flag", "kite"]
];

function nearest(items, x, y) {
  let index = -1;
  let distance = 49 ** 2;
  items.forEach((value, i) => {
    const next = (x - value.x) ** 2 + (y - value.y) ** 2;
    if (next < distance) {
      distance = next;
      index = i;
    }
  });
  return index;
}

function build(rng, level, safe) {
  const [cols, rows] = [[4, 3], [4, 4], [5, 4], [5, 5], [5, 6]][level - 1];
  const height = rows * cellHeight;
  const family = rng.pick(similar);
  const icon = safe ? eye.byId.kite : level >= 4 ? eye.byId[rng.pick(family)] : rng.pick(eye.ICONS);
  const near = level >= 4 ? rng.sample(family.filter(id => id !== icon.id), 3) : [];
  const pool = eye.ICONS.filter(value => value.id !== icon.id && !near.includes(value.id));
  const ids = rng.shuffle([icon.id, ...near, ...rng.sample(pool, cols * rows - near.length - 1).map(value => value.id)]);
  // 레벨 3부터는 목표 그림을 가장자리가 아닌 안쪽(겹침이 많은 곳)에 숨겨요
  if (level >= 3) {
    const inner = ids.map((_, k) => k).filter(k => k % cols > 0 && k % cols < cols - 1 && k >= cols && k < cols * (rows - 1));
    const from = ids.indexOf(icon.id), to = rng.pick(inner);
    [ids[from], ids[to]] = [ids[to], ids[from]];
  }
  const cellWidth = (width - 14) / cols;
  const sizeRange = [[53, 67], [62, 79], [74, 94], [89, 110], [103, 128]][level - 1];
  const angles = [[0], [0, 0, 0, 30, -30], [0, 45, -45, 90, 180], [0, 45, -45, 90, 180, 270],
    [30, -30, 60, -60, 90, 120, 150, 180, 210, 240, 270, 300]][level - 1];
  const jitter = level >= 4 ? 7 : 4;
  const items = ids.map((i, index) => {
    const x = 7 + (index % cols + 0.5) * cellWidth + rng.int(-jitter, jitter);
    const y = (Math.floor(index / cols) + 0.5) * cellHeight + rng.int(-jitter, jitter);
    const max = Math.floor((Math.min(x, width - x, y, height - y) - 2) * 1.76);
    return { i, x, y, size: Math.min(rng.int(...sizeRange), max), r: rng.pick(angles) };
  });
  const found = eye.indices(items).filter(i => items[i].i === icon.id);
  if (found.length !== 1 || items.length !== cols * rows) return null;
  const target = items[found[0]];
  // Every centre owns a clear tap region even when the drawings overlap.
  if (nearest(items, target.x, target.y) !== found[0] || items.some((a, i) =>
    items.some((b, j) => i < j && Math.hypot(a.x - b.x, a.y - b.y) < 54))) return null;
  return {
    cols, rows, height, items, target: icon.id, answer: found[0],
    prompt: `숨은 ${eye.englishJosa(icon.id, "을/를")} 찾아 눌러요.`,
    hints: [`${icon.en}의 우리말은 ${PZ.josa(icon.ko, "이에요/예요")}. 테두리 안을 살펴봐요.`,
      "더 좁게 표시한 구역에서 그림의 바깥선을 따라가 봐요."],
    explain: `${icon.en}(${icon.ko}) 그림을 초록색 테두리로 표시했어요. 겹친 선 사이에서 모양을 따라가 봐요.`
  };
}

function setRegion(region, item, height, divisions) {
  const w = width / divisions;
  const h = height / divisions;
  region.setAttribute("x", Math.max(2, Math.floor(item.x / w) * w + 2));
  region.setAttribute("y", Math.max(2, Math.floor(item.y / h) * h + 2));
  region.setAttribute("width", w - 4);
  region.setAttribute("height", h - 4);
  region.classList.add("pz-eye-visible");
}

PZ.register({
  id: "hidden_object", zone: "eye", ko: "숨은 그림 찾기", en: "Hidden Picture", icon: "🪁",
  desc: "겹쳐 보이는 선 사이에서 숨은 그림을 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "hidden_object", build); },
  check(p, response) { return Number.isInteger(response) && p.items[response]?.i === p.target; },
  wrong(p) { return (p.answer + 1) % p.items.length; },
  render(el, p, ui) {
    const h = PZ.h;
    const svg = PZ.svg;
    const { en, ko } = eye.byId[p.target];
    const name = h("figcaption", { class: "pz-hidden_object-name" }, [
      h("span", { lang: "en", text: en }), h("span", { text: ` · ${ko}`, hidden: "" })
    ]);
    const korean = name.lastElementChild;
    const target = h("figure", { class: "pz-hidden_object-target" }, [
      eye.svg(100, 100, [eye.icon(p.target, { outline: true })]), name
    ]);
    const region = svg("rect", { rx: 12, class: "pz-hidden_object-region" });
    const marks = p.items.map(({ x, y, size }) =>
      svg("g", {}, [svg("circle", { cx: x, cy: y, r: Math.max(26, size * 0.42), class: "pz-eye-mark" })]));
    const board = eye.svg(width, p.height, [
      svg("rect", { x: 1, y: 1, width: width - 2, height: p.height - 2, rx: 14, class: "pz-hidden_object-frame" }),
      region, ...p.items.map(({ i, x, y, size, r }) => eye.icon(i, { x, y, size, rot: r, outline: true })), ...marks
    ], "pz-hidden_object-board");
    board.removeAttribute("aria-hidden");
    board.setAttribute("role", "img");
    board.setAttribute("aria-label", "여러 그림의 선이 겹쳐 있는 숨은 그림 판");
    const toggle = eye.selection(ui, marks, [p.answer], {
      limit: 1, scalar: true, after: () => {
        korean.hidden = false;
        region.classList.remove("pz-eye-visible");
      }
    });
    board.addEventListener("click", event => {
      if (ui.locked) return;
      const point = board.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const local = point.matrixTransform(board.getScreenCTM().inverse());
      const i = nearest(p.items, local.x, local.y);
      if (i >= 0) toggle(i);
    });
    ui.onHint(index => {
      korean.hidden = false;
      setRegion(region, p.items[p.answer], p.height, index === 0 ? 2 : 3);
    });
    el.append(target, board);
  }
});
})();
