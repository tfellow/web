(() => {
"use strict";

const eye = PZ.eye;
const differences = (a, b) => eye.indices(a).filter(i => !eye.sameItem(a[i], b[i]));
const signature = picture => picture.map(eye.itemKey).join("|");

function oneChange(target, picture) {
  const changed = differences(target, picture);
  if (changed.length === 1) return true;
  if (changed.length !== 2) return false;
  const [a, b] = changed;
  return eye.sameItem(target[a], picture[b]) && eye.sameItem(target[b], picture[a]);
}

function build(rng, level, safe) {
  const [cols, rows, n] = [[2, 2, 3], [3, 2, 4], [3, 2, 5], [3, 3, 5], [3, 3, 6]][level - 1];
  const icons = rng.sample(eye.ICONS, n);
  if (level >= 4 && (safe || !icons.some(icon => !icon.sym))) {
    icons[0] = eye.ICONS.find(icon => !icon.sym && !icons.includes(icon));
  }
  const target = rng.shuffle([
    ...icons.map(icon => eye.item(icon.id, rng.int(1, 8),
      level >= 3 && icon.period === 360 ? rng.pick(level >= 4 ? [0, 90, 180, 270] : [0, 0, 90]) : 0,
      level >= 4 && !icon.sym && rng.chance(level === 5 ? 0.5 : 0.25))),
    ...Array(cols * rows - n).fill(null)
  ]);
  const occupied = eye.indices(target).filter(i => target[i]);
  const spare = eye.ICONS.filter(icon => !icons.includes(icon));
  const at = (i, value) => target.map((old, j) => j === i ? value : old);
  const groups = {
    icon: occupied.map(i => at(i, { ...target[i], i: rng.pick(spare).id })),
    color: occupied.map(i => at(i, { ...target[i], c: rng.pick(eye.contrastColors(target[i].c)) })),
    missing: occupied.map(i => at(i, null)),
    swap: occupied.flatMap((a, i) => occupied.slice(i + 1).map(b =>
      target.map((value, j) => j === a ? target[b] : j === b ? target[a] : value))),
    mirror: occupied.filter(i => !eye.byId[target[i].i].sym).map(i => at(i, { ...target[i], f: !target[i].f }))
  };
  const kinds = level === 1 ? ["icon", "color", "missing"]
    : level <= 3 ? rng.sample(["icon", "color", "swap", "missing"], 3)
    : ["icon", "color", "swap", "mirror", "missing"];
  const pictures = rng.shuffle([target, ...kinds.map(kind => rng.pick(groups[kind]))]);
  if (pictures.some(picture => !picture)) return null;
  const options = eye.indices(pictures);
  const matches = options.filter(i => differences(target, pictures[i]).length === 0);
  if (matches.length !== 1 || new Set(pictures.map(signature)).size !== pictures.length ||
      pictures.some((picture, i) => i !== matches[0] && !oneChange(target, picture))) return null;
  const example = eye.byId[target[occupied[0]].i];
  return {
    cols, rows, target, pictures, options, answer: matches[0],
    prompt: "위 그림과 똑같은 그림을 골라요.",
    hints: ["위에서 아래로 한 칸씩 비교해 봐요.",
      level >= 4 ? "같은 모양이라도 좌우가 바뀌었는지, 빈 자리까지 같은지 살펴봐요."
        : "그림의 종류, 색, 자리가 모두 같은지 살펴봐요."],
    explain: `${example.en}(${example.ko}) 그림을 포함해 모든 그림의 자리, 색, 방향이 같아요. 빈 자리도 같아요.`
  };
}

function draw(p, picture, cls) {
  const cell = 100;
  const width = p.cols * cell;
  const height = p.rows * cell;
  const kids = [PZ.svg("rect", { x: 2, y: 2, width: width - 4, height: height - 4, rx: 15, class: "pz-same_picture-frame" })];
  picture.forEach((value, i) => {
    const x = i % p.cols * cell;
    const y = Math.floor(i / p.cols) * cell;
    kids.push(PZ.svg("rect", { x: x + 7, y: y + 7, width: 86, height: 86, rx: 10, class: "pz-same_picture-slot" }));
    if (value) kids.push(eye.drawItem(value, { x: x + 50, y: y + 50, size: 90 }));
  });
  return eye.svg(width, height, kids, cls);
}

const label = picture => picture.map(value => value ? eye.itemLabel(value) : "빈 칸").join(" / ");

PZ.register({
  id: "same_picture", zone: "eye", ko: "같은 그림 찾기", en: "Same Picture", icon: "🖼️",
  desc: "그림의 색과 자리까지 같은 보기를 찾아요",
  generate(rng, level) { return eye.retry(rng, level, "same_picture", build); },
  check(p, response) { return p.options.includes(response) && differences(p.target, p.pictures[response]).length === 0; },
  render(el, p, ui) {
    const target = draw(p, p.target, "pz-same_picture-target");
    target.removeAttribute("aria-hidden");
    target.setAttribute("role", "img");
    target.setAttribute("aria-label", label(p.target));
    el.append(target);
    const choices = ui.choices(p.options, { cols: p.options.length === 4 ? 2 : 3,
      render: index => draw(p, p.pictures[index], "pz-same_picture-choice") });
    choices.classList.add("pz-same_picture-options");
    Array.from(choices.children).forEach((button, i) =>
      button.setAttribute("aria-label", `${"ABCDEF"[i]}. ${label(p.pictures[p.options[i]])}`));
  }
});
})();
