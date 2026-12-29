/* 워드서치 판 만들기 (Claude, 2026-12-29). 낱말은 판에 딱 한 번만 나오고, 우연히 나쁜 말이 생기지 않아요 */
import {shuffle} from './words.js?v=2'
const BAD = 'nff phz shpx fuvg ovgpu phag qvpx pbpx cvff fyhg juber penc qnza gvg gvgf cnt frk cravf intvan cbea onyyf obbo obbof nany jnax gjng xvxr avttn avtre fuvgf fhpx cevpx fcrez encr anmv'.split(' ').map(s => s.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97)))
const rev = s => [...s].reverse().join('')
/** 방향: h 가로 → · v 세로 ↓ · d 대각선 ↘ ↗ · r 거꾸로 (켜 둔 방향의 반대쪽) */
export function vectors({h = true, v = true, d = false, r = false}) {
  const a = [...h ? [[1, 0]] : [], ...v ? [[0, 1]] : [], ...d ? [[1, 1], [1, -1]] : []]
  if (!a.length) a.push([1, 0])
  return r ? [...a, ...a.map(([x, y]) => [-x, -y])] : a
}
const FILL = 'eeeeeeeettttttaaaaaaooooooiiiiinnnnnsssssrrrrrhhhhddddllllcccuuummmwwffggyyppbbbvvkkjxqz'
/** 정답이 아닌 자리에 낱말이나 나쁜 말이 생겼는지. 생겼으면 그 가운데 바꿔도 되는(채운) 칸을 돌려줘요 */
function trouble(g, cols, rows, trie, fixed, paths, inside) {
  const hits = []
  for (let k = 0; k < g.length; k++) for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    let p = trie, x = k % cols, y = (k / cols) | 0; const seen = []
    while (x >= 0 && x < cols && y >= 0 && y < rows) {
      const c = y * cols + x; p = p[g[c]]; if (!p) break
      seen.push(c)
      if (p.end) { const key = seen[0] < c ? seen[0] + '-' + c : c + '-' + seen[0]; if (paths.get(p.end) !== key && !(BAD.includes(p.end) && inside(seen))) hits.push(seen.filter(i => !fixed[i])) }
      x += dx; y += dy
    }
  }
  return hits
}
export function makeSearch(words, {cols, rows, dirs, gold = 0}) {
  const vec = vectors(dirs), trie = {}
  const add = w => { for (const s of [w, rev(w)]) { let p = trie; for (const c of s) p = p[c] ||= {}; p.end = w } }
  const list = words.filter(x => x.w.length <= Math.max(cols, rows)); [...BAD, ...list.map(x => x.w)].forEach(add)
  let best = null
  for (let round = 0; round < 60; round++) {
    const g = Array(cols * rows).fill(''), out = []
    // 긴 낱말부터. 방향은 고르게 돌아가며 써요
    const order = shuffle([...list]).sort((a, b) => b.w.length - a.w.length), used = vec.map(() => 0)
    for (const x of order) {
      const L = x.w.length - 1; let top = null
      for (let t = 0; t < 260; t++) {
        const di = Math.floor(Math.random() * vec.length), [dx, dy] = vec[di]
        const sx = Math.floor(Math.random() * cols), sy = Math.floor(Math.random() * rows), ex = sx + dx * L, ey = sy + dy * L
        if (ex < 0 || ey < 0 || ex >= cols || ey >= rows) continue
        let same = 0, ok = true
        for (let i = 0; i <= L; i++) { const c = g[(sy + dy * i) * cols + sx + dx * i]; if (c) { if (c !== x.w[i]) { ok = false; break } same++ } }
        if (!ok || same === L + 1) continue
        const score = Math.min(same, 2) * 3 - used[di] * 1.6 + Math.random() * 3
        if (!top || score > top.score) top = {score, di, a: sy * cols + sx, b: ey * cols + ex, dx, dy, sx, sy}
        if (t > 90 && top) break
      }
      if (!top) continue
      used[top.di]++; for (let i = 0; i <= L; i++) g[(top.sy + top.dy * i) * cols + top.sx + top.dx * i] = x.w[i]
      out.push({...x, a: top.a, b: top.b})
    }
    const full = out.length === list.length
    if (!full && round < 45 && best && out.length <= best.words.length) continue
    const fixed = g.map(Boolean), paths = new Map(out.map(x => [x.w, x.a < x.b ? x.a + '-' + x.b : x.b + '-' + x.a]))
    for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = FILL[Math.floor(Math.random() * FILL.length)]
    // 정답 낱말 안에 원래 들어 있는 글자 (class 속의 ass 같은 것)는 어쩔 수 없으니 넘어가요
    const cells = out.map(x => new Set(line(cols, x.a, x.b))), inside = seen => cells.some(s => seen.every(c => s.has(c)))
    let clean = false
    for (let fix = 0; fix < 60; fix++) {
      const hit = trouble(g, cols, rows, trie, fixed, paths, inside)
      if (!hit.length) { clean = true; break }
      if (hit.some(h => !h.length)) break // 낱말끼리 만나 저절로 생긴 것은 다시 놓아야 해요
      for (const h of hit) g[h[Math.floor(Math.random() * h.length)]] = FILL[Math.floor(Math.random() * FILL.length)]
    }
    if (!clean) continue
    if (!best || out.length > best.words.length) best = {kind: 'search', cols, rows, letters: g.join(''), words: out}
    if (full) break
  }
  if (!best) throw Error('판을 만들지 못했어요. 낱말을 줄이거나 판을 키워 주세요.')
  best.words = shuffle(best.words)
  shuffle(best.words.map((_, i) => i)).slice(0, gold).forEach(i => { best.words[i].gold = true })
  best.missed = list.filter(x => !best.words.some(y => y.w === x.w)).map(x => x.w).concat(words.filter(x => !list.includes(x)).map(x => x.w))
  return best
}
/** a에서 b로 가는 칸들. 곧은 줄이 아니면 null */
export function line(cols, a, b) {
  const ax = a % cols, ay = (a / cols) | 0, dx = b % cols - ax, dy = ((b / cols) | 0) - ay, n = Math.max(Math.abs(dx), Math.abs(dy))
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null
  const sx = Math.sign(dx), sy = Math.sign(dy)
  return Array.from({length: n + 1}, (_, i) => a + i * (sx + sy * cols))
}
/** 손가락이 있는 칸(x, y)을 a에서 뻗는 여덟 방향 가운데 가장 가까운 줄의 끝 칸으로 */
export function snap(cols, rows, a, x, y) {
  const ax = a % cols, ay = (a / cols) | 0, u = x - ax, v = y - ay
  if (Math.hypot(u, v) < .55) return a
  const k = Math.round(Math.atan2(v, u) / (Math.PI / 4)), dx = Math.round(Math.cos(k * Math.PI / 4)), dy = Math.round(Math.sin(k * Math.PI / 4))
  let n = Math.round((u * dx + v * dy) / (dx * dx + dy * dy)); n = Math.max(0, n)
  while (n && (ax + dx * n < 0 || ax + dx * n >= cols || ay + dy * n < 0 || ay + dy * n >= rows)) n--
  return a + n * (dx + dy * cols)
}
