(() => {
"use strict";

const eye = PZ.eye;
const letters = ["b", "d", "p", "q"];
const arrows = ["arrow0", "arrow90", "arrow180", "arrow270"];
const pairs = [["6", "9"], ["E", "Ǝ"], ["2", "5"], ["M", "W"]];
const directionalIcons = ["fish", "key", "umbrella", "cup", "boat", "snail", "sock", "teapot"];
const same = (a, b) => typeof a === "string" || typeof b === "string" ? a === b : eye.sameItem(a, b);
const matches = (tiles, target) => eye.indices(tiles).filter(i => same(tiles[i], target));

function pool(rng, level, safe) {
  if (level <= 2) {
    const icon = safe ? eye.byId.fish : rng.pick(eye.ICONS);
    const target = eye.item(icon.id, rng.int(1, 8));
    const others = level === 1 ? rng.sample(eye.ICONS.filter(other => other.id !== icon.id), 7)
      .map(other => eye.item(other.id, rng.int(1, 8)))
      : eye.contrastColors(target.c).map(c => ({ ...target, c }));
    return { target, others };
  }
  if (level === 3) {
    const family = rng.pick([letters, arrows]);
    const target = rng.pick(family);
    return { target, others: family.filter(value => value !== target) };
  }
  if (level === 4) {
    const target = eye.item(rng.pick(directionalIcons), rng.int(1, 8), rng.pick([0, 90, 180, 270]), rng.chance(0.5));
    const others = [{ ...target, f: !target.f }, ...[90, 180, 270].map(turn => ({ ...target, r: (target.r + turn) % 360 }))];
    return { target, others };
  }

  const family = rng.pick([...pairs, arrows, letters]);
  const target = rng.pick(family);
  const near = family.filter(value => value !== target);
  const extras = [...letters, ...arrows, ...pairs.flat()].filter(value => !family.includes(value));
  return { target, others: [...near, ...near, ...near, ...rng.sample(extras, 4)] };
}

function build(rng, level, safe) {
  const rows = level >= 4 ? 6 : 5;
  const cols = level === 5 ? 6 : 5;
  const n = rng.int([3, 3, 4, 4, 5][level - 1], [4, 5, 5, 6, 7][level - 1]);
  const { target, others } = pool(rng, level, safe);
  const eligibleRows = rng.sample(Array.from({ length: rows }, (_, i) => i), rows - 2);
  const spots = rng.sample(eligibleRows.flatMap(row => Array.from({ length: cols }, (_, col) => row * cols + col)), n);
  const tiles = Array.from({ length: rows * cols }, (_, i) => spots.includes(i) ? target : rng.pick(others));
  if (level === 5) {
    const distractors = eye.indices(tiles).filter(i => !spots.includes(i));
    const [a, b] = rng.sample(distractors, 2);
    tiles[a] = rng.pick(arrows.filter(value => value !== target));
    tiles[b] = rng.pick([...pairs.flat(), ...letters].filter(value => value !== target));
  }
  const answer = matches(tiles, target);
  if (answer.length !== n || !eye.sameIndices(answer, spots)) return null;
  const emptyRows = Array.from({ length: rows }, (_, i) => i).filter(row => answer.every(i => Math.floor(i / cols) !== row));
  const name = typeof target === "string" ? null : eye.byId[target.i];
  return {
    rows, cols, tiles, target, answer, dimRows: rng.sample(emptyRows, Math.ceil(emptyRows.length / 2)),
    prompt: "이 그림을 모두 찾아 눌러요.",
    hints: [`모두 ${n}개예요.`, "흐리게 표시된 줄에는 찾는 그림이 없어요."],
    explain: (name ? `모양, 색, 방향이 같은 ${name.en}(${name.ko}) 그림` : "모양과 방향이 같은 기호") + `가 모두 ${n}개 있어요.`
  };
}

function draw(value, cls) {
  if (typeof value !== "string") return eye.card(value, cls);
  const shape = value.startsWith("arrow")
    ? PZ.svg("path", { d: "M13 40H53V23L87 50 53 77V60H13Z", transform: `rotate(${Number(value.slice(5))} 50 50)`,
      class: "pz-visual_scanning-arrow" })
    : PZ.svg("text", { x: 50, y: 52, "text-anchor": "middle", "dominant-baseline": "central",
      "font-family": "inherit", "font-size": 72, class: "pz-visual_scanning-glyph",
      transform: value === "Ǝ" ? "translate(100 0) scale(-1 1)" : null }, [value === "Ǝ" ? "E" : value]);
  return eye.svg(100, 100, [shape], cls);
}

function label(value) {
  if (typeof value !== "string") return eye.itemLabel(value);
  return value.startsWith("arrow") ? `${["오른쪽", "아래쪽", "왼쪽", "위쪽"][Number(value.slice(5)) / 90]} 화살표` : value;
}

PZ.register({
  id: "visual_scanning", zone: "eye", ko: "빠르게 훑기", en: "Quick Scan", icon: "🔦",
  desc: "여러 기호 사이에서 같은 그림을 모두 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "visual_scanning", build); },
  check(p, response) { return eye.sameIndices(matches(p.tiles, p.target), response); },
  wrong(p) { return p.answer.slice(1); },
  render(el, p, ui) {
    const counter = eye.counter();
    const target = draw(p.target, "pz-visual_scanning-target");
    target.removeAttribute("aria-hidden");
    target.setAttribute("role", "img");
    target.setAttribute("aria-label", label(p.target));
    const tiles = p.tiles.map((value, i) => eye.tile(draw(value), label(value), () => toggle(i)));
    const toggle = eye.selection(ui, tiles, p.answer, {
      counter, message: count => `${count}개 골랐어요`
    });
    ui.onHint(index => {
      if (index === 1) tiles.forEach((tile, i) => tile.classList.toggle("pz-visual_scanning-dim",
        p.dimRows.includes(Math.floor(i / p.cols))));
    });
    el.append(PZ.h("div", { class: "pz-visual_scanning-layout" }, [target, eye.grid(p.cols, tiles), counter]));
  }
});
})();
