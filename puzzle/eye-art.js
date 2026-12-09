(() => {
"use strict";

const ink = "var(--pz-ink)";
const poly = points => ({ points: points.split(" ").map(point => point.split(",").map(Number)) });
const oval = (cx, cy, rx, ry = rx) => ({ cx, cy, rx, ry });
const line = d => ({ d });
const dot = (cx, cy, r = 3.6) => ({ cx, cy, r });
const starPoints = Array.from({ length: 10 }, (_, i) => {
  const angle = (i * 36 - 90) * Math.PI / 180;
  const radius = i % 2 ? 21 : 44;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
});
const sunPoints = Array.from({ length: 32 }, (_, i) => {
  const angle = i * Math.PI / 16;
  const radius = i % 4 === 0 ? 44 : i % 4 === 2 ? 24 : 29;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
});

const definitions = [
  ["apple", "사과", "먹을거리", false, [
    poly("50,32 40,25 29,24 17,30 11,43 12,57 19,74 30,84 39,86 50,81 61,86 70,84 81,74 88,57 89,43 83,30 71,24 60,25"),
    poly("49,26 51,14 63,8 77,8 72,19 62,24")
  ], [line("M50 34 Q49 20 40 15")]],
  ["star", "별", "자연", true, [{ points: starPoints }], [], 72],
  ["heart", "하트", "모양", true, [
    poly("50,28 41,17 27,13 15,17 8,28 8,43 16,57 30,72 50,89 70,72 84,57 92,43 92,28 85,17 73,13 59,17")
  ]],
  ["moon", "달", "자연", false, [
    poly("65,10 47,9 31,15 18,26 10,43 9,59 17,76 31,87 49,91 65,88 80,79 89,65 71,67 56,61 45,48 44,34 51,20")
  ]],
  ["sun", "해", "자연", true, [{ points: sunPoints }], [line("M50 34a16 16 0 1 1 0 32a16 16 0 1 1 0-32")], 45],
  ["fish", "물고기", "동물", false, [
    poly("25,39 36,30 42,15 57,25 72,29 86,39 93,50 86,62 72,71 55,75 38,72 25,62 9,75 9,26")
  ], [dot(75, 45), line("M58 43 Q51 50 58 58")]],
  ["cat", "고양이", "동물", true, [
    poly("15,53 15,15 37,32 63,32 85,15 85,53 89,66 82,78 68,87 50,90 32,87 18,78 11,66")
  ], [dot(34, 56), dot(66, 56), line("M45 65 L50 69 55 65 M16 63 L27 67 M84 63 L73 67")]],
  ["house", "집", "건물", true, [
    poly("7,44 50,9 93,44 81,44 81,88 19,88 19,44")
  ], [line("M40 87 V60 H60 V87 M20 44 H80")]],
  ["tree", "나무", "식물", true, [
    poly("42,91 42,71 25,71 12,64 8,52 14,40 23,35 24,24 34,13 50,8 66,13 76,24 77,35 86,40 92,52 88,64 75,71 58,71 58,91")
  ], [line("M50 69 V42 M50 58 L38 49 M50 58 L62 49")]],
  ["flower", "꽃", "식물", true, [
    poly("44,91 44,70 33,72 22,66 20,55 27,46 20,37 22,25 32,19 42,22 44,11 50,8 56,11 58,22 68,19 78,25 80,37 73,46 80,55 78,66 67,72 56,70 56,91")
  ], [line("M50 34a12 12 0 1 1 0 24a12 12 0 1 1 0-24")]],
  ["key", "열쇠", "생활용품", false, [
    poly("24,23 38,23 49,32 53,42 90,42 90,65 80,65 80,55 70,55 70,68 59,68 59,56 53,56 47,68 36,76 23,77 12,70 6,60 6,41 12,30")
  ], [line("M28 40a9 9 0 1 1 0 18a9 9 0 1 1 0-18")]],
  ["umbrella", "우산", "생활용품", false, [
    poly("45,46 55,46 55,78 58,83 64,84 69,80 69,74 79,74 79,85 72,92 59,94 49,89 45,81"),
    poly("8,51 13,33 26,19 43,12 50,6 57,12 74,19 87,33 92,51 78,47 64,51 50,47 36,51 22,47")
  ]],
  ["cup", "컵", "생활용품", false, [
    poly("64,31 82,31 92,38 94,51 89,63 77,69 66,68 67,58 78,57 83,51 82,44 76,41 64,41"),
    poly("9,26 70,26 67,65 59,79 48,85 31,85 20,79 12,65")
  ], [line("M12 38 H67")]],
  ["book", "책", "학용품", true, [
    poly("50,24 37,17 21,15 8,18 8,76 24,75 38,79 50,85 62,79 76,75 92,76 92,18 79,15 63,17")
  ], [line("M50 25 V83 M19 34 Q30 32 39 39 M81 34 Q70 32 61 39 M19 49 Q30 47 39 54 M81 49 Q70 47 61 54")]],
  ["bell", "종", "생활용품", true, [
    oval(50, 79, 12), poly("12,73 20,65 24,51 25,36 31,24 42,19 45,10 55,10 58,19 69,24 75,36 76,51 80,65 88,73 88,80 12,80")
  ]],
  ["leaf", "잎", "식물", false, [
    poly("12,88 21,74 14,61 16,44 26,30 42,22 70,22 89,10 87,33 82,54 72,70 57,80 40,82 28,79 18,92")
  ], [line("M24 77 Q44 51 72 35 M44 55 L39 40 M52 48 L67 53")]],
  ["boat", "배", "탈것", false, [
    poly("40,9 69,47 40,47"), poly("39,9 47,9 47,67 39,67"),
    poly("8,58 93,58 83,77 71,88 27,88 16,77")
  ], [line("M19 70 H80")]],
  ["cloud", "구름", "자연", true, [
    poly("24,77 14,73 8,65 8,54 14,44 23,39 29,26 39,20 50,18 61,20 71,26 77,39 86,44 92,54 92,65 86,73 76,77")
  ]],
  ["balloon", "풍선", "장난감", false, [
    oval(50, 38, 27, 30), poly("50,64 58,73 51,75 55,82 53,88 44,94 39,89 47,84 45,76 41,73")
  ], [line("M34 37 Q35 28 42 23")]],
  ["mushroom", "버섯", "숲에서 자라는 것", true, [
    poly("39,56 61,56 65,84 59,90 41,90 35,84"),
    poly("8,55 13,39 23,24 37,14 50,11 63,14 77,24 87,39 92,55 87,62 13,62")
  ], [dot(50, 29, 5), dot(31, 43, 4), dot(69, 43, 4)]],
  ["crown", "왕관", "옷차림", true, [
    poly("11,29 32,44 50,16 68,44 89,29 80,82 20,82")
  ], [line("M21 69 H79"), dot(50, 54, 5)]],
  ["gift", "선물", "생활용품", true, [
    poly("50,32 33,29 22,20 23,13 30,9 39,13 50,26 61,13 70,9 77,13 78,20 67,29"),
    poly("12,33 88,33 88,50 82,50 82,88 18,88 18,50 12,50")
  ], [line("M18 50 H82 M43 34 V87 M57 34 V87")]],
  ["rocket", "로켓", "탈것", false, [
    poly("35,51 27,59 24,82 37,76 43,91 52,79 61,83 71,69 63,51"),
    poly("34,67 34,42 39,28 48,16 60,8 67,20 70,36 65,53 56,69 49,76")
  ], [dot(53, 37, 7)]],
  ["candy", "사탕", "먹을거리", false, [
    poly("32,39 11,25 8,69 32,61"), poly("69,40 90,34 92,62 69,59"), oval(50, 50, 26, 23)
  ], [line("M43 31 Q54 47 45 69 M56 30 Q67 48 58 69")]],
  ["clock", "시계", "생활용품", false, [
    oval(50, 50, 37), poly("47,11 47,6 59,6 59,13"), poly("25,76 16,90 26,91 35,83"), poly("67,81 76,91 86,90 78,76")
  ], [line("M50 29 V50 L66 58"), dot(50, 50)]],
  ["glasses", "안경", "옷차림", true, [
    poly("11,36 36,36 46,43 54,43 64,36 89,36 93,45 87,63 80,69 66,69 58,62 54,52 46,52 42,62 34,69 20,69 13,63 7,45")
  ], [line("M18 46 Q18 58 25 59 M82 46 Q82 58 75 59")]],
  ["kite", "연", "장난감", false, [
    poly("50,57 60,57 57,66 64,74 59,81 64,91 58,94 51,82 55,74 49,68"),
    poly("52,6 83,31 48,63 18,33")
  ], [line("M20 33 L81 31 M52 8 L48 61")]],
  ["snail", "달팽이", "동물", false, [
    poly("9,76 23,65 65,65 70,54 71,36 67,27 75,24 80,36 83,26 90,28 86,43 91,54 93,70 86,80 11,83"), oval(42, 51, 24)
  ], [dot(83, 48), line("M46 61 C24 65 25 34 45 37 C59 39 56 55 44 52")]],
  ["flag", "깃발", "생활용품", false, [
    poly("19,88 19,12 47,12 59,20 84,20 74,36 84,53 55,53 44,44 28,44 28,88")
  ], [line("M28 14 V44")]],
  ["teapot", "찻주전자", "생활용품", false, [
    poly("70,36 84,32 93,38 93,53 85,64 72,67 72,58 81,54 84,44 79,41 70,45"),
    poly("30,53 15,41 7,41 13,57 28,67"),
    poly("26,54 31,38 42,29 45,20 56,20 59,29 70,38 75,54 73,70 64,80 37,80 28,70")
  ], [line("M35 37 H66")]],
  ["pencil", "연필", "학용품", false, [
    poly("16,83 20,65 68,15 75,11 85,20 88,27 37,79")
  ], [line("M20 65 L37 79 M63 21 L80 36 M16 83 L23 75")]],
  ["sock", "양말", "옷차림", false, [
    poly("42,10 78,10 76,51 72,65 52,83 36,90 25,89 15,83 12,72 18,63 36,51 42,41")
  ], [line("M43 23 H77 M66 69 Q58 56 74 51 M29 58 Q39 65 40 87")]]
];

function drawShape(shape) {
  if (shape.points) return PZ.svg("polygon", { points: shape.points.map(point => point.join(",")).join(" ") });
  return PZ.svg("ellipse", shape);
}

const ICONS = definitions.map(([id, ko, category, sym, body, details = [], period = 360]) => ({
  id, en: id, ko, category, sym, period,
  draw(mode = "color") {
    const children = body.map(drawShape);
    if (mode !== "shadow") {
      for (const detail of details) {
        children.push(detail.d ? PZ.svg("path", { d: detail.d, fill: "none" })
          : PZ.svg("circle", mode === "outline" ? { ...detail, fill: "none", "stroke-width": 2.6 }
            : { ...detail, fill: ink, stroke: "none" }));
      }
    }
    return children;
  }
}));
const byId = Object.fromEntries(ICONS.map(icon => [icon.id, icon]));
const bodies = Object.fromEntries(definitions.map(([id, , , , body]) => [id, body]));
const englishEndings = {
  apple: "플", moon: "문", sun: "선", cat: "캣", cup: "컵", book: "북", bell: "벨",
  balloon: "룬", mushroom: "룸", crown: "운", rocket: "켓", clock: "록", snail: "일", pencil: "슬", sock: "삭"
};
const COLORS = ["빨강", "주황", "노랑", "초록", "하늘", "파랑", "보라", "분홍"].map((ko, index) => ({
  id: index + 1, ko, css: `var(--pz-e${index + 1})`
}));

function englishJosa(id, pair) {
  // PZ.josa reads isolated Latin letters. Use the last spoken syllable for whole words.
  const ending = englishEndings[id] || "어";
  return byId[id].en + PZ.josa(ending, pair).slice(ending.length);
}

function icon(id, { x = 50, y = 50, size = 100, color = 1, rot = 0, flip = false, outline = false, shadow = false } = {}) {
  const scale = size / 100;
  return PZ.svg("g", {
    class: "pz-eye-icon" + (outline ? " pz-eye-outline" : shadow ? " pz-eye-shadow" : ""),
    transform: `translate(${x} ${y}) rotate(${rot}) scale(${flip ? -scale : scale} ${scale}) translate(-50 -50)`,
    fill: outline ? "none" : shadow ? ink : COLORS[color - 1].css,
    stroke: shadow ? "none" : ink
  }, byId[id].draw(shadow ? "shadow" : outline ? "outline" : "color"));
}

function svg(viewW, viewH, kids, cls = "") {
  return PZ.svg("svg", { viewBox: `0 0 ${viewW} ${viewH}`, class: `pz-svg ${cls}`.trim(), "aria-hidden": "true" }, kids);
}

const item = (i, c, r = 0, f = false) => ({ i, c, r, f });
const drawItem = (value, opts) => icon(value.i, { color: value.c, rot: value.r, flip: value.f, ...opts });
const card = (value, cls) => svg(100, 100, [drawItem(value)], cls);
const itemLabel = value => {
  const orientation = [value.r ? `${value.r}도 회전` : "", value.f ? "좌우 뒤집기" : ""].filter(Boolean);
  return [byId[value.i].en, COLORS[value.c - 1].ko, ...orientation].join(", ");
};

function itemKey(value) {
  if (!value) return "";
  const { period, sym } = byId[value.i];
  const angle = ((value.r || 0) % period + period) % period;
  return `${value.i}/${value.c}/${angle}/${!sym && !!value.f}`;
}

const sameItem = (a, b) => itemKey(a) === itemKey(b);
const indices = values => values.map((_, index) => index);
const sortIndices = values => [...values].sort((a, b) => a - b);
const sameIndices = (answer, response) => Array.isArray(response) &&
  response.length === answer.length && sortIndices(response).every((value, i) => value === answer[i]);

function contrastColors(color) {
  const light = [3, 5, 8];
  return light.includes(color) ? [6, 7] : [1, 4, 6, 7].includes(color) ? [3, 5] : [6, 7];
}

function retry(rng, level, id, build) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const puzzle = build(rng, level);
    if (puzzle) return puzzle;
  }
  return build(PZ.rng(`eye-${id}-fallback-${level}`), level, true);
}

function contains(id, x, y) {
  for (const shape of bodies[id]) {
    if (!shape.points) {
      if (((x - shape.cx) / shape.rx) ** 2 + ((y - shape.cy) / shape.ry) ** 2 <= 1) return true;
      continue;
    }
    const { points } = shape;
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[i], [bx, by] = points[j];
      if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

function grid(cols, children) {
  return PZ.h("div", { class: "pz-eye-grid", style: `--pz-eye-cols: ${cols}` }, children);
}

function tile(drawing, label, onTap) {
  return PZ.h("button", {
    type: "button", class: "pz-eye-tile", "aria-label": label, "aria-pressed": "false", onclick: onTap
  }, [drawing]);
}

function counter() {
  return PZ.h("p", { class: "pz-eye-counter", "aria-live": "polite" });
}

function selection(ui, marks, answer, { limit = Infinity, count = 1, counter, message, scalar = false, after } = {}) {
  const picked = new Set();
  const reveal = () => {
    marks.forEach((mark, index) => {
      const correct = answer.includes(index);
      mark.classList.remove("pz-eye-picked");
      mark.classList.toggle("pz-eye-correct", correct);
      mark.classList.toggle("pz-eye-missed", correct && !picked.has(index));
      mark.classList.toggle("pz-eye-incorrect", !correct && picked.has(index));
      if (mark.localName === "button") mark.disabled = true;
      if (mark.hasAttribute("aria-pressed")) {
        mark.setAttribute("aria-disabled", "true");
        mark.setAttribute("aria-pressed", String(picked.has(index)));
      }
    });
    if (after) after();
  };
  const confirm = ui.button("확인", () => {
    if (ui.locked || confirm.disabled) return;
    const values = sortIndices(picked);
    confirm.disabled = true;
    if (sameIndices(answer, values)) reveal();
    ui.submit(scalar ? values[0] : values);
  }, "pz-eye-confirm");
  const update = () => {
    confirm.disabled = picked.size < count;
    if (counter) counter.textContent = message(picked.size);
  };
  update();
  ui.onReveal(reveal);
  return index => {
    if (ui.locked) return;
    if (!picked.delete(index)) {
      if (limit === 1) picked.clear();
      if (picked.size >= limit) return;
      picked.add(index);
    }
    marks.forEach((mark, i) => {
      mark.classList.toggle("pz-eye-picked", picked.has(i));
      if (mark.hasAttribute("aria-pressed")) mark.setAttribute("aria-pressed", String(picked.has(i)));
    });
    update();
  };
}

PZ.eye = {
  ICONS, COLORS, byId, icon, svg, item, itemKey, sameItem, drawItem, card, itemLabel, englishJosa, indices,
  sameIndices, contrastColors, retry, contains, grid, tile, counter, selection
};
})();
