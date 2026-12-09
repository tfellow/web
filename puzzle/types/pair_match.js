(() => {
"use strict";

const eye = PZ.eye;
const asymmetric = eye.ICONS.filter(icon => !icon.sym);

function pairs(tiles) {
  const found = [];
  const seen = new Map();
  tiles.forEach((value, index) => {
    const key = eye.itemKey(value);
    const earlier = seen.get(key) || [];
    for (const first of earlier) found.push([first, index]);
    earlier.push(index);
    seen.set(key, earlier);
  });
  return found;
}

function build(rng, level, safe) {
  const [rows, cols] = [[3, 3], [3, 4], [4, 4], [4, 5], [5, 5]][level - 1];
  const source = safe ? eye.byId.fish : rng.pick(level >= 4 ? asymmetric : eye.ICONS);
  const twin = eye.item(source.id, rng.int(1, 8),
    level === 5 ? rng.pick([0, 90, 180, 270]) : 0, level === 5 && rng.chance(0.5));
  const colorDecoys = (level <= 2 ? eye.contrastColors(twin.c) : eye.COLORS.map(color => color.id))
    .filter(color => color !== twin.c).map(c => ({ ...twin, c }));
  const near = rng.sample(colorDecoys, [0, 1, 5, 5, 7][level - 1]);
  if (level >= 4) {
    const turns = rng.sample([90, 180, 270], level === 5 ? 3 : 2);
    near.push(...turns.map(turn => ({ ...twin, r: (twin.r + turn) % 360 })), { ...twin, f: !twin.f });
  }
  const others = rng.sample(eye.ICONS.filter(icon => icon.id !== twin.i), rows * cols - near.length - 2);
  const decoys = others.map(icon => level === 5 ? { ...twin, i: icon.id } : eye.item(icon.id, rng.int(1, 8)));
  const tiles = rng.shuffle([twin, { ...twin }, ...near, ...decoys]);
  const matches = pairs(tiles);
  if (matches.length !== 1 || tiles.length !== rows * cols) return null;
  return {
    rows, cols, tiles, answer: matches[0],
    prompt: "똑같은 그림 두 칸을 골라요.",
    hints: ["같은 모양끼리 먼저 모아 생각해 봐요.",
      level >= 4 ? "색이 같아도 그림이 향하는 방향을 확인해 봐요." : "모양이 같다면 색도 비교해 봐요."],
    explain: `두 그림은 모두 ${source.en}(${source.ko})이고 색과 방향도 같아요.`
  };
}

PZ.register({
  id: "pair_match", zone: "eye", ko: "짝 찾기", en: "Find the Twins", icon: "👯",
  desc: "모양과 색, 방향이 같은 두 그림을 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "pair_match", build); },
  check(p, response) { return eye.sameIndices(p.answer, response); },
  wrong(p) { return [p.answer[0], p.tiles.findIndex((_, i) => !p.answer.includes(i))].sort((a, b) => a - b); },
  render(el, p, ui) {
    const tiles = p.tiles.map((value, i) => eye.tile(eye.card(value), eye.itemLabel(value), () => toggle(i)));
    const toggle = eye.selection(ui, tiles, p.answer, { limit: 2, count: 2 });
    el.append(eye.grid(p.cols, tiles));
  }
});
})();
