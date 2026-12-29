/* 워드서치 · 학생 화면 (Claude, 2026-12-29). 쭉 긋기 · 두 번 누르기 · 두 손가락으로 옮기기 */
import {div, btn, put, colorOf, note} from './ui.js?v=2'
import {makeGrid} from './grid.js?v=2'
import {line, snap} from './makesearch.js?v=2'
import {clueList} from './play.js?v=2'
import {sound} from './sound.js?v=2'
export function searchPlay(P, stage, tools) {
  const {R} = P, b = R.b, grid = makeGrid(b, {upper: P.upper()}), port = div('port', grid.root)
  P.colorOf = uid => colorOf(P.R.s, P.who(uid) || {})
  const list = clueList(P, {groups: [['', b.items]], onPick: x => { const h = P.R.hints?.items?.[x.i]; if (P.status(x.i) === 'open' && h?.[1] != null) { grid.glow(h[1], false); requestAnimationFrame(() => grid.glow(h[1])) } }})
  stage.className = 'stage search'; stage.replaceChildren(port, list.box)
  // 크기: 작은 화면에서는 키워서 두 손가락으로 옮겨요
  let zoom = 0; const Z = [1, 1.6, 2.3], zb = btn('🔍 크게', () => { zoom = (zoom + 1) % 3; put(zb, ['🔍 크게', '🔍 더 크게', '🔍 처음으로'][zoom]); fit(true) }, 'small ghost zoom')
  tools.prepend(zb)
  function fit(keep) { const cx = (port.scrollLeft + port.clientWidth / 2) / port.scrollWidth, cy = (port.scrollTop + port.clientHeight / 2) / port.scrollHeight; const s = grid.fit((port.clientWidth - 8) * Z[zoom], (port.clientHeight - 8) * Z[zoom], 72 * Z[zoom]); if (keep) { port.scrollLeft = cx * port.scrollWidth - port.clientWidth / 2; port.scrollTop = cy * port.scrollHeight - port.clientHeight / 2 } port.classList.toggle('zoomed', zoom > 0); return s }
  const ro = new ResizeObserver(() => fit()); ro.observe(port)
  requestAnimationFrame(() => { if (fit() < 21 && innerWidth < 760) { zb.click(); P.tell('두 손가락으로 판을 옮길 수 있어요.') } })
  // 긋기
  const pts = new Map(); let a = null, z = null, tapped = null, panning = false
  const cellAt = e => { const [x, y] = grid.at(e.clientX, e.clientY), cx = Math.round(x), cy = Math.round(y); return cx < 0 || cy < 0 || cx >= b.cols || cy >= b.rows ? null : cy * b.cols + cx }
  const clear = () => { a = z = null; edge = null; grid.drag(null) }
  // 키운 판에서 긋다가 가장자리에 닿으면 판이 따라 움직여요
  let edge = null; const roll = setInterval(() => { if (!edge || a == null || !zoom) return; const r = port.getBoundingClientRect(), pull = (v, lo, hi) => v < lo + 26 ? -7 : v > hi - 26 ? 7 : 0, dx = pull(edge.clientX, r.left, r.right), dy = pull(edge.clientY, r.top, r.bottom); if (dx || dy) { port.scrollLeft += dx; port.scrollTop += dy; stretch(edge) } }, 30)
  const stretch = e => { const n = snap(b.cols, b.rows, a, ...grid.at(e.clientX, e.clientY)); if (n !== z) { z = n; grid.drag(a, z, P.myColor()); sound('cell') } }
  port.addEventListener('wheel', e => { if (zoom) { port.scrollLeft += e.shiftKey ? e.deltaY : e.deltaX; port.scrollTop += e.shiftKey ? 0 : e.deltaY; e.preventDefault() } }, {passive: false})
  port.onpointerdown = e => {
    if (e.button) return; e.preventDefault(); pts.set(e.pointerId, [e.clientX, e.clientY]); port.setPointerCapture(e.pointerId)
    if (pts.size > 1) { panning = true; clear(); return }
    if (!P.open()) return
    const c = cellAt(e); if (c == null) return
    a = z = c; grid.drag(a, z, P.myColor()); sound('cell')
  }
  port.onpointermove = e => {
    const old = pts.get(e.pointerId); if (!old) return
    if (panning) { port.scrollLeft -= (e.clientX - old[0]) / pts.size; port.scrollTop -= (e.clientY - old[1]) / pts.size; pts.set(e.pointerId, [e.clientX, e.clientY]); return }
    if (a == null) return
    edge = {clientX: e.clientX, clientY: e.clientY}; stretch(e)
  }
  const up = e => {
    if (!pts.delete(e.pointerId)) return
    if (panning) { if (!pts.size) panning = false; return }
    if (a == null) return
    const from = a, to = z; clear(); if (e.type === 'pointercancel') return
    if (from !== to) { grid.first(tapped = null); return attempt(from, to) }
    // 첫 글자와 끝 글자를 차례로 누르기
    if (tapped == null || tapped === from) { tapped = tapped === from ? null : from; grid.first(tapped); return }
    const s = tapped; grid.first(tapped = null); if (line(b.cols, s, from)) attempt(s, from); else grid.first(tapped = from)
  }
  port.onpointerup = port.onpointercancel = up; port.oncontextmenu = e => e.preventDefault()
  function attempt(from, to) {
    if (!P.open()) return
    const cells = line(b.cols, from, to); if (!cells || cells.length < 3) return
    const w = cells.map(c => b.letters[c]).join(''), r = [...w].reverse().join('')
    for (const x of b.items) for (const [s, p, q] of [[w, from, to], [r, to, from]]) if (P.match(x, s)) {
      const key = 'i' + x.i, st = P.status(x.i)
      return P.claim(x, s, p, q, () => { grid.stroke(key, p, q, P.myColor(), {splash: true, gold: x.gold}); glow(x.i, false) }, () => { grid.erase(key); update() })
    }
    grid.shake(); sound('wrong')
  }
  const glow = (i, on) => { const h = P.R.hints?.items?.[i]; if (h?.[1] != null) grid.glow(h[1], on) }
  function update() {
    const R = P.R, now = P.now()
    for (const x of b.items) {
      const f = P.findOf(x.i), key = 'i' + x.i, st = P.status(x.i)
      if (f && !grid.has(key) && (st === 'mine' || st === 'found')) grid.stroke(key, f.a, f.b, st === 'mine' ? P.myColor() : P.colorOf(f.uid), {splash: now - f.at < 15000 && st === 'found', person: st === 'found' ? P.who(f.uid) : null, gold: x.gold})
      if (R.hints) glow(x.i, st === 'open' || st === 'hot')
    }
    list.update()
  }
  update()
  return {grid, update, heat: list.heat, label: x => b.clue === 'en' ? x.w : `“${x.clue.length > 22 ? x.clue.slice(0, 21) + '…' : x.clue}”`, idle: () => b.clue === 'en' ? '낱말을 찾아 쭉 그어요!' : '풀이에 맞는 낱말을 찾아 쭉 그어요!', dispose() { ro.disconnect(); clearInterval(roll); zb.remove() }}
}
