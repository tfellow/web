/* 크로스워드 판 만들기 (Claude, 2026-12-29). 많은 낱말을 서로 걸어서 정해진 판 안에 놓아요 */
import {clash, shuffle} from './words.js?v=3'
function attempt(pool, target, C, R) {
  const g = new Array(C * R).fill(''), own = new Array(C * R).fill(0), out = [], used = new Set() // own: 1 가로 2 세로 3 둘 다
  let x0 = C, x1 = -1, y0 = R, y1 = -1, crosses = 0
  const put = (x, sx, sy, d) => {
    let h = 0
    for (let i = 0; i < x.w.length; i++) { const c = d ? (sy + i) * C + sx : sy * C + sx + i; if (g[c]) h++; g[c] = x.w[i]; own[c] |= d ? 2 : 1 }
    crosses += h; out.push({x, sx, sy, d})
    x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, d ? sx : sx + x.w.length - 1); y1 = Math.max(y1, d ? sy + x.w.length - 1 : sy)
    for (const y of pool) if (y === x || clash(x, y)) used.add(y)
  }
  // 놓을 수 있으면 만나는 글자 수, 없으면 -1
  const test = (w, sx, sy, d) => {
    const L = w.length, ex = d ? sx : sx + L - 1, ey = d ? sy + L - 1 : sy
    if (sx < 0 || sy < 0 || ex >= C || ey >= R) return -1
    if (d ? (sy > 0 && g[(sy - 1) * C + sx]) || (ey < R - 1 && g[(ey + 1) * C + sx]) : (sx > 0 && g[sy * C + sx - 1]) || (ex < C - 1 && g[sy * C + ex + 1])) return -1
    let hit = 0
    for (let i = 0; i < L; i++) {
      const x = d ? sx : sx + i, y = d ? sy + i : sy, c = y * C + x
      if (g[c]) { if (g[c] !== w[i] || own[c] & (d ? 2 : 1)) return -1; hit++ }
      else if (d ? (x > 0 && g[c - 1]) || (x < C - 1 && g[c + 1]) : (y > 0 && g[c - C]) || (y < R - 1 && g[c + C])) return -1
    }
    return hit === L ? -1 : hit
  }
  const first = pool.find(x => x.w.length >= 6 && x.w.length <= C - 2) || pool.find(x => x.w.length <= C); if (!first) return null
  put(first, Math.floor((C - first.w.length) / 2), Math.floor(R / 2) - (Math.random() < .5 ? 1 : 0), 0)
  while (out.length < target) {
    const at = {}; for (let c = 0; c < g.length; c++) if (g[c] && own[c] !== 3) (at[g[c]] ||= []).push(c)
    let top = null
    for (const x of pool) {
      if (used.has(x)) continue
      for (let i = 0; i < x.w.length; i++) for (const c of at[x.w[i]] || []) {
        const d = own[c] === 1 ? 1 : 0, sx = c % C - (d ? 0 : i), sy = ((c / C) | 0) - (d ? i : 0), hit = test(x.w, sx, sy, d)
        if (hit < 1) continue
        const ex = d ? sx : sx + x.w.length - 1, ey = d ? sy + x.w.length - 1 : sy
        const grow = Math.max(0, x0 - sx) + Math.max(0, ex - x1) + 1.3 * (Math.max(0, y0 - sy) + Math.max(0, ey - y1))
        const s = hit * 9 - grow * .8 + x.w.length * .25 + Math.random() * 4
        if (!top || s > top.s) top = {s, x, sx, sy, d}
      }
    }
    if (!top) break
    put(top.x, top.sx, top.sy, top.d)
  }
  return {out, x0, y0, cols: x1 - x0 + 1, rows: y1 - y0 + 1, crosses}
}
export async function makeCross(words, {cols, rows, count = words.length, gold = 0, ms = 1500}) {
  const t = performance.now(); let best = null, bs = -1e9, last = t
  for (let n = 0; n < 400 && (performance.now() - t < ms || !best); n++) {
    const r = attempt(shuffle([...words]), count, cols, rows); if (!r) break
    const s = r.out.length * 100 + r.crosses * 6 - Math.max(r.cols / cols, r.rows / rows) * 25
    if (s > bs) { bs = s; best = r }
    if (performance.now() - last > 60) { await new Promise(r => setTimeout(r)); last = performance.now() } // 화면이 멈추지 않게
  }
  if (!best || best.out.length < 2) throw Error('판을 만들지 못했어요. 낱말을 더 넣어 주세요.')
  const C = best.cols, start = p => (p.sy - best.y0) * C + p.sx - best.x0
  const nums = new Map([...new Set(best.out.map(start))].sort((a, b) => a - b).map((c, i) => [c, i + 1]))
  const list = best.out.map(p => { const a = start(p); return {...p.x, a, b: a + (p.x.w.length - 1) * (p.d ? C : 1), d: p.d, num: nums.get(a)} }).sort((a, b) => a.d - b.d || a.num - b.num)
  shuffle(list.map((_, i) => i)).slice(0, gold).forEach(i => { list[i].gold = true })
  const on = new Set(list.map(x => x.w))
  return {kind: 'cross', cols: C, rows: best.rows, letters: '', words: list, crosses: best.crosses, missed: words.filter(x => !on.has(x.w)).map(x => x.w)}
}
/** 낱말이 차지하는 칸들 */
export const cellsOf = (x, cols) => Array.from({length: x.len ?? x.w.length}, (_, i) => x.a + i * (x.d ? cols : 1))
