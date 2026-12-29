/* 낱말판 그리기: 워드서치와 크로스워드, 학생 화면과 전자칠판이 함께 써요 (Claude, 2026-12-29)
 * 층: 종이 → 물감(SVG) → 글자. 물감은 글자 아래에 깔려서 글자가 늘 잘 보여요. */
import {div, el, blob, soft, motion} from './ui.js?v=2'
import {faceEl} from './avatar.js?v=2'
import {cellsOf} from './makecross.js?v=2'
const NS = 'http://www.w3.org/2000/svg'
const svg = (t, a = {}, ...kids) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...kids); return e }
export function makeGrid(b, {upper = true} = {}) {
  const {cols, rows, kind} = b, cross = kind === 'cross', letters = div('letters'), paint = svg('svg', {class: 'paint', viewBox: `0 0 ${cols} ${rows}`, preserveAspectRatio: 'none'}), low = svg('g'), mid = svg('g'), top = svg('g', {class: 'splats'}), faces = div('faces'), root = div('grid ' + kind, paint, letters, faces)
  paint.append(low, mid, top); root.style.setProperty('--cols', cols); root.style.setProperty('--rows', rows); root.classList.toggle('lower', !upper)
  const cell = [], own = new Map()
  if (cross) {
    for (const x of b.items) cellsOf(x, cols).forEach((c, k) => {
      if (!cell[c]) { const e = div('cell'); e.style.gridArea = `${((c / cols) | 0) + 1}/${c % cols + 1}`; e.dataset.c = c; letters.append(e); cell[c] = e; own.set(c, []) }
      own.get(c).push([x.i, k]); if (!k && !cell[c].dataset.n) { cell[c].dataset.n = x.num; cell[c].append(el('sup', '', x.num)) }
      if (!cell[c].querySelector('b')) cell[c].append(el('b'))
    })
  } else for (let c = 0; c < cols * rows; c++) { const e = div('cell', el('b', '', b.letters[c])); letters.append(e); cell[c] = e }
  const xy = c => [c % cols + .5, ((c / cols) | 0) + .5]
  // 찾은 사람 얼굴: 첫 글자를 가리지 않게 낱말 바로 앞에
  const show = (person, x, y, dx, dy) => { const s = Math.max(30, Math.round(G.size() * 1.35)), f = div('face', faceEl(person, s)), k = .5 + s / G.size() / 2; f.style.left = (x - dx * k) / cols * 100 + '%'; f.style.top = (y - dy * k) / rows * 100 + '%'; faces.append(f); setTimeout(() => f.remove(), 2600) }
  let ghost = null, start = null
  const drawn = new Map() // 열쇠 → 요소들
  const G = {root, cell, own, cols, rows,
    /** 상자에 꼭 맞게 */
    fit(w, h, max = 96) { const s = Math.max(8, Math.min(max, w / cols, h / rows)); root.style.setProperty('--s', s + 'px'); return s },
    size: () => parseFloat(root.style.getPropertyValue('--s')) || 20,
    /** 화면 위의 점 → 판의 자리(소수) */
    at(x, y) { const r = letters.getBoundingClientRect(), s = r.width / cols; return [(x - r.left) / s - .5, (y - r.top) / s - .5] },
    /** 긋고 있는 줄 */
    drag(a, z, color) {
      if (a == null) { ghost?.remove(); ghost = null; return }
      const [x1, y1] = xy(a), [x2, y2] = xy(z); ghost ||= mid.appendChild(svg('line', {class: 'ghost'}))
      for (const [k, v] of Object.entries({x1, y1, x2: x2 + .001, y2, stroke: soft(color, 45)})) ghost.setAttribute(k, v)
    },
    first(c) { if (start != null) cell[start]?.classList.remove('start'); start = c; if (c != null) cell[c]?.classList.add('start') },
    /** 낱말 자리에 물감 칠하기. splash 면 붓이 지나가며 튀어요 */
    stroke(key, a, z, color, {splash = false, person = null, gold = false} = {}) {
      if (drawn.has(key)) return
      const [x1, y1] = xy(a), [x2, y2] = xy(z), len = Math.hypot(x2 - x1, y2 - y1)
      const l = svg('line', {class: 'stroke', x1, y1, x2: x2 + .001, y2, stroke: soft(color, 52)}), rim = svg('line', {class: 'rim', x1, y1, x2: x2 + .001, y2, stroke: gold ? '#ffb800' : color}); low.append(rim, l); drawn.set(key, [l, rim])
      if (!splash || !motion()) return
      const t = Math.min(620, 220 + len * 45)
      for (const e of [l, rim]) { const w = len + 1.2; e.style.strokeDasharray = w; e.animate([{strokeDashoffset: w}, {strokeDashoffset: 0}], {duration: t, easing: 'cubic-bezier(.3,.7,.3,1)'}).onfinish = () => { e.style.strokeDasharray = '' } }
      setTimeout(() => G.splat(z, color, 1.5), t * .8); G.splat(a, color, 1)
      if (person) show(person, x1, y1, Math.sign(x2 - x1), Math.sign(y2 - y1))
    },
    splat(c, color, k = 1) {
      const [x, y] = xy(c), g = svg('g', {transform: `translate(${x} ${y})`}), p = svg('path', {d: blob(), fill: soft(color, 72)}); g.append(p)
      for (let i = 0; i < 7; i++) { const a = Math.random() * 6.3, d = .9 + Math.random() * 1.5, dot = svg('circle', {r: .08 + Math.random() * .17, fill: soft(color, 80)}); g.append(dot); dot.animate([{transform: 'translate(0,0)'}, {transform: `translate(${Math.cos(a) * d * k}px,${Math.sin(a) * d * k}px)`}], {duration: 420, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards'}) }
      top.append(g); p.animate([{transform: 'scale(.1)', opacity: 1}, {transform: `scale(${k})`, opacity: .95, offset: .35}, {transform: `scale(${k * 1.04})`, opacity: 0}], {duration: 1000, easing: 'ease-out', fill: 'forwards'}); g.animate([{opacity: 1}, {opacity: 1, offset: .5}, {opacity: 0}], {duration: 1050, fill: 'forwards'}).onfinish = () => g.remove()
    },
    erase(key) { drawn.get(key)?.forEach(e => e.remove()); drawn.delete(key) },
    has: key => drawn.has(key),
    /** 크로스워드: 푼 낱말의 글자를 물감과 함께 채우기 */
    fill(x, w, color, {splash = false, person = null} = {}) {
      const cells = cellsOf(x, cols)
      cells.forEach((c, k) => { const e = cell[c], go = () => { e.querySelector('b').textContent = w[k]; e.classList.add('on'); e.classList.remove('hinted'); e.style.setProperty('--p', soft(color, 46)); if (splash && motion()) e.animate([{transform: 'scale(.4) rotate(-12deg)'}, {transform: 'scale(1.18)'}, {transform: 'none'}], 330) }; splash && motion() ? setTimeout(go, k * 65) : go() })
      if (splash && motion()) { cells.forEach((c, k) => { if (k % 2 === 0) setTimeout(() => G.splat(c, color, .95), k * 65) }); if (person) show(person, ...xy(cells[0]), x.d ? 0 : 1, x.d ? 1 : 0) }
    },
    /** 힌트 글자(크로스워드)나 반짝이는 첫 칸(워드서치) */
    hintLetter(c, t) { const e = cell[c]; if (!e || e.classList.contains('on')) return; e.querySelector('b').textContent = t; e.classList.add('hinted') },
    glow(c, on = true) { cell[c]?.classList.toggle('glow', on) },
    mark(cells, cls) { root.querySelectorAll('.' + cls).forEach(e => e.classList.remove(cls)); cells.forEach(c => cell[c]?.classList.add(cls)) },
    shake() { if (motion()) root.animate([0, -7, 6, -4, 3, 0].map(x => ({transform: `translateX(${x}px)`})), 260) },
    upper(on) { root.classList.toggle('lower', !on) }
  }
  return G
}
