/* 시화 (Claude, 2026-12-26) — 사진이나 그림 위에 글을 얹은 카드.
   카드의 style.poem에 고른 값만 저장하고, 글은 그림 크기에 비례해 그려서 벽·전시장·인쇄에서 똑같이 보인다. */
export const ARTS = '눈 놀이터|빗방울|바다|달밤|숲길|꽃밭|단풍|책상|카페|도시|운동장|음악|강아지|부엌|우주|색종이'.split('|')
// 이름, 글꼴, 크기 보정, 줄 간격. 저장된 번호가 바뀌지 않게 새 글꼴은 맨 뒤에만 더한다
export const FONTS = [
  ['고운바탕', '"Gowun Batang"', 1, 1.55],
  ['나눔명조', '"Nanum Myeongjo"', 1, 1.55],
  ['송명', '"Song Myung"', 1.04, 1.5],
  ['고운돋움', '"Gowun Dodum"', 1, 1.5],
  ['주아', 'Jua', 1.04, 1.45],
  ['해바라기', 'Sunflower', 1, 1.5],
  ['개구쟁이', 'Gaegu', 1.14, 1.35],
  ['손글씨', '"Nanum Pen Script"', 1.36, 1.18],
  ['붓글씨', '"Nanum Brush Script"', 1.42, 1.15],
  ['거친 붓', '"East Sea Dokdo"', 1.5, 1.1],
  ['영어 필기체', '"Dancing Script","Nanum Pen Script"', 1.12, 1.4],
]
export const COLORS = Object.entries({ '#ffffff': '흰색', '#fff6d8': '크림색', '#ffe27a': '노랑', '#ffc9d6': '분홍', '#bfe6ff': '하늘색', '#c9f2d4': '연두', '#c2352b': '빨강', '#1f6fb2': '파랑', '#1f4a2e': '초록', '#6b1f3a': '자주', '#46306e': '보라', '#1c2f57': '남색', '#4a2c1a': '밤색', '#1d1d1f': '검정' })
const SIZE = [4.7, 6.1, 7.8, 10], BOLD = [0, 0.035, 0.075], LINE = [0, 0.045, 0.085, 0.14], VEIL = [0, 0.38, 0.72]
const ROWS = ['위', '가운데', '아래'], SIDES = ['왼쪽', '가운데', '오른쪽']
export const LONG = 200 // 이보다 길면 글씨가 작아진다고 알려 준다
const mid = (lo, x, hi) => Math.max(lo, Math.min(hi, x))

/* 저장된 값을 정해진 범위로만 읽는다 */
export function read(s) {
  const n = (k, size, d) => (Number.isInteger(s?.[k]) && s[k] >= 0 && s[k] < size ? s[k] : d), color = (k, d) => (/^#[0-9a-f]{6}$/i.test(s?.[k]) ? s[k] : d)
  return { art: n('art', ARTS.length, null), x: n('x', 3, 1), y: n('y', 3, 1), al: n('al', 3, 1), font: n('font', FONTS.length, 0), size: n('size', 4, 1), bold: n('bold', 3, 0), ink: color('ink', '#ffffff'), edge: color('edge', '#1c2f57'), line: n('line', 4, 2), veil: n('veil', 3, 0) }
}
const shot = (c) => (c.files || []).find((f) => f.kind === 'photo')
/* 시화 카드이면 고른 값을, 아니면 null을 돌려준다. 그림이 하나도 없으면 보통 카드로 보여 준다 */
export function verse(c) {
  if (!c.style?.poem) return null
  const v = read(c.style.poem)
  return shot(c) || v.art !== null ? v : null
}
export const ratio = (c) => { const f = shot(c); return f ? mid(0.45, f.w / f.h || 1, 2.4) : 1 }

/* ---------- 글꼴 ---------- */
let asked = false
export function fonts() {
  if (asked) return
  asked = true
  const x = document.createElement('link')
  x.rel = 'stylesheet'
  x.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&family=East+Sea+Dokdo&family=Nanum+Brush+Script&family=Nanum+Myeongjo:wght@700&family=Song+Myung&display=swap'
  document.head.append(x)
}
document.fonts?.addEventListener('loadingdone', () => { // 글꼴이 오면 글씨 크기를 다시 맞춘다
  known.clear()
  document.querySelectorAll('.poem').forEach((x) => x.refit?.())
})

/* ---------- 카드 ---------- */
const make = (tag, cls, text) => { const x = document.createElement(tag); x.className = cls; if (text) { x.textContent = text; x.dataset.t = text } return x }
function write(c, v) {
  const [, family, k, gap] = FONTS[v.font], lines = make('div', 'lines'), box = make('div', `verse x${v.x} y${v.y} veil${v.veil}`)
  if (c.title) lines.append(make('h3', 'v-title', c.title))
  if (c.body) lines.append(make('div', 'v-body', c.body))
  lines.style.cssText = `--fs:${(SIZE[v.size] * k * Math.sqrt(mid(1, ratio(c), 2))).toFixed(2)};--gap:${gap};--b:${BOLD[v.bold]};--w:${v.line ? BOLD[v.bold] + 2 * LINE[v.line] : 0};--ink:${v.ink};--edge:${v.edge};--veil:${v.edge}${Math.round(VEIL[v.veil] * 255).toString(16).padStart(2, '0')};font-family:${family},"Gowun Batang",serif;text-align:${['left', 'center', 'right'][v.al]}`
  box.append(lines)
  return box
}
// 글이 그림 밖으로 나가지 않게 글씨를 줄인다. 되도록 학생이 나눈 줄을 그대로 지킨다. 한 번 잰 값은 기억한다
const known = new Map()
let desk
function fit(c, v, r) {
  const key = JSON.stringify([c.title, c.body, v.font, v.size, v.bold, v.veil, r.toFixed(2)])
  if (known.has(key)) return known.get(key)
  if (!desk?.isConnected) { desk = make('div', 'poem poem-desk'); desk.ariaHidden = 'true'; document.body.append(desk) }
  desk.style.cssText = `width:${Math.round(600 * Math.max(1, r))}px;height:${Math.round(600 / Math.min(1, r))}px`
  const box = write(c, v), lines = box.firstChild
  desk.replaceChildren(box)
  const s = getComputedStyle(box), W = box.clientWidth - parseFloat(s.paddingLeft) * 2, H = box.clientHeight - parseFloat(s.paddingTop) * 2
  const set = (k) => lines.style.setProperty('--k', k)
  let k = 1
  set(1)
  lines.classList.add('free')
  const wide = lines.offsetWidth
  lines.classList.remove('free')
  if (wide > W && W / wide >= 0.68) set((k = (W / wide) * 0.99))
  for (let i = 0; i < 24 && k > 0.24 && lines.offsetHeight > H; i++) set((k *= mid(0.86, Math.sqrt(H / lines.offsetHeight), 0.975)))
  desk.replaceChildren()
  if (known.size > 600) known.clear()
  known.set(key, k)
  return k
}
/* photo: 사진 카드일 때 app.js가 만든 그림. 없으면 고른 그림을 쓴다. big이면 큰 그림을 쓴다 */
export function poem(c, v, photo, big) {
  fonts()
  const box = make('div', 'poem'), r = ratio(c)
  let img = photo, text
  if (!img) {
    img = make('img', 'photo')
    Object.assign(img, { alt: ARTS[v.art] + ' 그림', loading: big ? 'eager' : 'lazy', width: 602, height: 602, src: `assets/a${v.art}${big ? '' : 's'}.webp` })
  }
  img.onclick = null
  box.style.setProperty('--r', r)
  box.append(img)
  box.refit = () => text.firstChild.style.setProperty('--k', fit(c, v, r))
  box.set = (c2, v2) => { c = c2; v = v2; const next = write(c, v); text ? text.replaceWith(next) : box.append(next); text = next; box.refit() }
  box.set(c, v)
  return box
}

/* ---------- 그림 색 살피기 ---------- */
const seen = new Map()
export function look(src) { // 작은 점그림으로 줄여 밝기와 색을 읽는다. 읽지 못하면 null
  if (!seen.has(src)) seen.set(src, new Promise((done) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onerror = () => { seen.delete(src); done(null) }
    img.onload = () => {
      const k = 48 / Math.min(img.naturalWidth, img.naturalHeight), w = mid(8, Math.round(img.naturalWidth * k), 120), h = mid(8, Math.round(img.naturalHeight * k), 120), c = document.createElement('canvas')
      c.width = w; c.height = h
      try {
        const g = c.getContext('2d', { willReadFrequently: true })
        g.imageSmoothingQuality = 'high'
        g.drawImage(img, 0, 0, w, h)
        done({ w, h, d: g.getImageData(0, 0, w, h).data })
      } catch { done(null) }
    }
    img.src = src
  }))
  return seen.get(src)
}
function area(px, x, y) { // 글이 놓일 자리의 평균색, 밝기, 복잡한 정도
  const { w, h, d } = px, bw = w * 0.68, bh = h * 0.46, x0 = Math.round((w - bw) * x / 2), y0 = Math.round((h - bh) * y / 2), light = (i) => (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000
  let n = 0, R = 0, G = 0, B = 0, s = 0, s2 = 0, rough = 0
  for (let j = y0; j < y0 + bh - 1 && j < h - 1; j++) for (let i = x0; i < x0 + bw - 1 && i < w - 1; i++) {
    const o = (j * w + i) * 4, l = light(o)
    n++; R += d[o]; G += d[o + 1]; B += d[o + 2]; s += l; s2 += l * l
    rough += Math.abs(l - light(o + 4)) + Math.abs(l - light(o + w * 4))
  }
  return { rgb: [R / n, G / n, B / n], light: s / n, busy: Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)) * 0.6 + (rough / n) * 1.6 }
}
export function calm(px) { // 아홉 자리 가운데 그림이 가장 잔잔한 곳
  let best, low = Infinity
  for (const y of [0, 2, 1]) for (const x of [1, 0, 2]) { const b = area(px, x, y).busy + (x === 1 ? 0 : 1.5); if (b < low) { low = b; best = { x, y, al: x } } }
  return best
}
const hsl = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }; return '#' + f(0) + f(8) + f(4) }
export function tint(px, v, turn = 0) { // 자리의 색을 보고 잘 보이는 글씨색과 테두리를 고른다
  const { rgb, light, busy } = area(px, v.x, v.y), [r, g, b] = rgb.map((x) => x / 255), top = Math.max(r, g, b), low = Math.min(r, g, b), d = top - low
  const hue = !d ? 40 : (top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, sat = top ? d / top : 0, dark = light < 150, t = turn % 3
  const deep = hsl(hue, mid(0.12, sat, 0.6), 0.13), pale = hsl(hue, 0.7, 0.95)
  const pair = dark ? [['#fffaf0', deep], ['#ffe9a3', deep], [hsl((hue + 180) % 360, 0.8, 0.9), deep]][t] : [[hsl(hue, mid(0.35, sat, 0.75), 0.17), '#fffaf0'], [hsl((hue + 200) % 360, 0.6, 0.24), pale], ['#8a1f3c', '#fffaf0']][t]
  return { ink: pair[0], edge: pair[1], line: busy > 26 || (light > 105 && light < 185) ? 3 : 2, veil: 0 }
}

/* ---------- 고르는 단추들 ---------- */
export function panel({ el, btn }, v, on) {
  fonts()
  const box = el('div', 'p-panel')
  const seg = (name, k, items) => {
    const g = el('div', 'seg', ...items.map((t, i) => { const b = btn(t, () => pick({ [k]: i }), v[k] === i ? 'on' : ''); b.ariaPressed = v[k] === i; return b }))
    g.role = 'group'
    g.ariaLabel = name
    return el('div', 'hl-opt', el('b', '', name), g)
  }
  const color = (name, k) => {
    const own = !COLORS.some(([c]) => c === v[k]), other = Object.assign(el('input'), { type: 'color', value: v[k], ariaLabel: name + ' 직접 고르기' })
    other.oninput = () => on({ [k]: (v[k] = other.value) }, k)
    other.onchange = () => draw()
    const g = el('div', 'dots', ...COLORS.map(([c, t]) => { const b = btn('', () => pick({ [k]: c }), v[k] === c ? 'on' : ''); b.style.setProperty('--c', c); b.ariaLabel = b.title = t; b.ariaPressed = v[k] === c; return b }), el('label', own ? 'on' : '', other, '다른 색'))
    g.role = 'group'
    g.ariaLabel = name
    return el('div', 'hl-opt', el('b', '', name), g)
  }
  function pick(more) { Object.assign(v, more); on(more, Object.keys(more)[0]); draw() }
  function draw() {
    const here = [...box.querySelectorAll('button,input')].indexOf(document.activeElement)
    const spots = el('div', 'spots', ...ROWS.flatMap((r, y) => SIDES.map((s, x) => { const b = btn('', () => pick({ x, y, al: x }), v.x === x && v.y === y ? 'on' : ''); b.append(el('i', 'al' + x)); b.ariaLabel = b.title = x === 1 && y === 1 ? '한가운데' : s + ' ' + r; b.ariaPressed = v.x === x && v.y === y; return b })))
    spots.role = 'group'
    spots.ariaLabel = '글 자리'
    const faces = el('div', 'faces', ...FONTS.map(([t, f, k], i) => { const b = btn(t, () => pick({ font: i }), v.font === i ? 'on' : ''); b.style.fontFamily = f + ',"Gowun Batang",serif'; b.style.fontSize = Math.round(18 * k) + 'px'; b.ariaPressed = v.font === i; return b }))
    faces.role = 'group'
    faces.ariaLabel = '글씨체'
    box.replaceChildren(
      el('div', 'p-two', el('div', 'hl-opt', el('b', '', '글 자리'), spots), el('div', '', seg('글줄 맞춤', 'al', SIDES), seg('글씨 크기', 'size', ['작게', '보통', '크게', '더 크게']))),
      el('div', 'hl-opt', el('b', '', '글씨체'), faces),
      seg('글씨 굵기', 'bold', ['보통', '굵게', '더 굵게']),
      color('글씨 색', 'ink'),
      color('테두리 색', 'edge'),
      seg('테두리 굵기', 'line', ['없음', '가늘게', '보통', '굵게']),
      seg('글 뒤 바탕', 'veil', ['없음', '옅게', '진하게']),
    )
    if (here >= 0) box.querySelectorAll('button,input')[here]?.focus({ preventScroll: true })
  }
  draw()
  box.redraw = draw
  return box
}
