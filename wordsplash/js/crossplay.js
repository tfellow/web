/* 크로스워드 · 학생 화면 (Claude, 2026-12-29). 내가 쓰는 글자는 연필(pencil), 푼 낱말은 물감 */
import {div, el, btn, put, colorOf, pop} from './ui.js?v=3'
import {makeGrid} from './grid.js?v=3'
import {cellsOf} from './makecross.js?v=3'
import {clueList} from './play.js?v=3'
import {sound} from './sound.js?v=3'
const HAN = 'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ', QWE = 'qwertyuiopasdfghjklzxcvbnm' // 한글 자판이어도 같은 자리의 영어 글자로
export function crossPlay(P, stage) {
  const {R} = P, b = R.b, grid = makeGrid(b, {upper: P.upper()}), port = div('port', grid.root), cells = b.items.map(x => cellsOf(x, b.cols)), solid = new Map(), pencil = new Map(), hinted = new Map(), shown = new Set()
  P.colorOf = uid => colorOf(P.R.s, P.who(uid) || {})
  let sel = null, at = 0, busy = 0, stale = false, judge = 0
  const no = el('b', 'cno'), clue = div('ctext'), dirs = b.items.length ? ['가로 →', '세로 ↓'] : [], bar = div('cluebar', btn('‹', () => step(-1), 'nav'), div('cwrap', no, clue), btn('›', () => step(1), 'nav')), keys = div('keys')
  bar.querySelectorAll('.nav').forEach((e, i) => e.setAttribute('aria-label', ['앞 낱말', '다음 낱말'][i]))
  const list = clueList(P, {groups: [0, 1].map(d => [dirs[d], b.items.filter(x => x.d === d)]), onPick: x => { choose(x.i); sheet?.close() }}); let sheet
  const all = btn('풀이 모두 보기', () => { sheet = pop(list.box); sheet.classList.add('sheet'); sheet.addEventListener('close', () => { side.prepend(list.box); sheet = null }) }, 'small ghost allclues'), side = div('side', list.box, bar, keys)
  stage.className = 'stage cross'; stage.replaceChildren(port, side); bar.append(all)
  for (const row of ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']) {
    const r = div('keyrow'); keys.append(r)
    for (const k of [...row, ...row[0] === 'z' ? ['⌫'] : []]) { const e = btn(k === '⌫' ? k : k.toUpperCase(), () => {}, k === '⌫' ? 'key erase' : 'key'); if (k === '⌫') e.setAttribute('aria-label', '지우기'); e.onpointerdown = ev => { ev.preventDefault(); type(k === '⌫' ? 'Backspace' : k) }; e.onclick = ev => { if (!ev.detail) type(k === '⌫' ? 'Backspace' : k) }; r.append(e) }
  }
  function down(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return
    const i = HAN.indexOf(e.key), k = /^Key[A-Z]$/.test(e.code) ? e.code.at(-1).toLowerCase() : /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : i >= 0 ? QWE[i] : ['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) ? e.key : ''
    if (!k) return
    e.preventDefault(); if (k === 'Tab' || k === 'Enter') return step(e.shiftKey ? -1 : 1); if (k.startsWith('Arrow')) return arrow(k); type(k)
  }
  addEventListener('keydown', down)
  const free = c => !solid.has(c) && !hinted.has(c), letter = c => solid.get(c) || hinted.get(c) || pencil.get(c) || '', solved = i => ['mine', 'found'].includes(P.status(i))
  function choose(i, cell) {
    stale = false; clearTimeout(judge); sel = i; const cs = cells[i]; at = cell != null ? cs.indexOf(cell) : Math.max(0, cs.findIndex(c => !letter(c))); if (cell == null && !free(cs[at])) at = Math.max(0, cs.findIndex(free)); paint(true)
  }
  function arrow(k) { if (sel == null) return; const c = cells[sel][at], n = c + {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -b.cols, ArrowDown: b.cols}[k]; if (!grid.cell[n] || (Math.abs(n - c) === 1 && ((n / b.cols) | 0) !== ((c / b.cols) | 0))) return; const o = grid.own.get(n), same = o.find(([i]) => i === sel), d = /Up|Down/.test(k) ? 1 : 0; choose((same || o.find(([i]) => b.items[i].d === d) || o[0])[0], n) }
  function step(d) { const o = b.items.filter(x => !solved(x.i)); if (!o.length) return; const k = o.findIndex(x => x.i === sel); choose(o[(k < 0 ? 0 : k + d + o.length) % o.length].i) }
  grid.root.onclick = e => {
    const c = e.target.closest('.cell')?.dataset.c; if (c == null) return
    const o = grid.own.get(+c), here = sel != null && cells[sel][at] === +c; let k = o.findIndex(([i]) => i === sel); k = here || k < 0 ? (k + 1) % o.length : k
    if (o.length > 1 && !here && k >= 0 && solved(o[k][0]) && !solved(o[1 - k][0])) k = 1 - k
    choose(o[k][0], +c); sound('tap')
  }
  function type(k) {
    if (!P.open() || sel == null || solved(sel) || busy) return
    const cs = cells[sel]; clearTimeout(judge)
    // 틀린 뒤 바로 다시 쓰면 처음부터 새로. 칸을 골라서 누르면 그 글자만 고쳐요
    if (stale && k !== 'Backspace') cs.filter(free).forEach(c => pencil.delete(c)); stale = false
    if (k === 'Backspace') { if (!pencil.has(cs[at]) || !free(cs[at])) { let n = at - 1; while (n >= 0 && !free(cs[n])) n--; if (n >= 0) at = n } pencil.delete(cs[at]); return paint() }
    sound('tap'); if (!free(cs[at])) { const n = cs.findIndex((c, j) => j >= at && free(c)); if (n < 0) return; at = n }
    const c = cs[at]; pencil.set(c, k); let n = at + 1; while (n < cs.length && !free(cs[n])) n++; if (n < cs.length) at = n; paint(); check(c)
  }
  // 글자 하나를 쓸 때마다, 그 칸을 지나는 낱말이 다 찼는지 봐요
  function check(c) {
    for (const [i] of grid.own.get(c)) {
      if (solved(i)) continue
      const x = b.items[i], w = cells[i].map(letter).join(''); if (w.length < x.len) continue
      if (P.match(x, w)) { P.claim(x, w, null, null, () => { show(x, w, P.myColor(), true); next(i) }, () => { shown.delete(i); hide(i); update() }); continue }
      if (i !== sel) continue
      if (c === cells[i].filter(free).at(-1)) wrong(i); else judge = setTimeout(() => { if (sel === i && !solved(i)) wrong(i) }, 1500)
    }
  }
  function wrong(i) {
    sound('wrong'); grid.shake(); grid.mark(cells[i].filter(free), 'bad'); P.tell('철자를 다시 살펴봐요.', 'bad', 1800); at = Math.max(0, cells[i].findIndex(free)); busy = 1; stale = true
    setTimeout(() => { busy = 0; grid.mark([], 'bad'); paint() }, 650)
  }
  function show(x, w, color, splash, person) { shown.add(x.i); grid.fill({...x, len: x.len}, w, color, {splash, person}); cells[x.i].forEach((c, k) => { solid.set(c, w[k]); pencil.delete(c) }) }
  function hide(i) { cells[i].forEach(c => { if (![...shown].some(j => cells[j].includes(c))) { solid.delete(c); const e = grid.cell[c]; e.classList.remove('on'); e.querySelector('b').textContent = '' } }) }
  /** 방금 푼 낱말과 만나는, 글자가 가장 많이 채워진 낱말로 */
  function next(i) { const o = b.items.filter(x => x.i !== i && !solved(x.i)); if (!o.length) return; const near = o.filter(x => cells[x.i].some(c => cells[i].includes(c))), v = x => cells[x.i].filter(letter).length / x.len, l = (near.length ? near : o).sort((p, q) => v(q) - v(p)); setTimeout(() => { if (sel === i) choose(l[0].i) }, 480) }
  function paint(scroll) {
    for (const [c, e] of grid.cell.entries()) if (e && !e.classList.contains('on')) { const t = letter(+c), k = e.querySelector('b'); put(k, t); e.classList.toggle('pencil', pencil.has(+c)); e.classList.toggle('hinted', hinted.has(+c) && !solid.has(+c)) }
    if (sel == null) return
    const x = b.items[sel], cs = cells[sel]; grid.mark(cs, 'sel'); grid.mark(solved(sel) ? [] : [cs[at]], 'cur')
    put(no, x.num + (x.d ? ' ↓' : ' →')); const f = P.findOf(sel); clue.replaceChildren(solved(sel) ? el('b', '', x.w || f?.w || '') : '', ' ' + (x.clue || ''), el('small', '', ` (${x.len}글자)`), x.gold ? ' ⭐' : ''); clue.classList.toggle('long', (x.clue || '').length > 46)
    side.querySelectorAll('.clue.now').forEach(e => e.classList.remove('now')); const row = list.row(sel); row?.classList.add('now')
    if (scroll) { const m = grid.cell[cs[Math.floor(cs.length / 2)]]; port.scrollTo({left: m.offsetLeft - port.clientWidth / 2, top: m.offsetTop - port.clientHeight / 2, behavior: 'smooth'}); if (!sheet) row?.scrollIntoView({block: 'nearest'}) }
  }
  const ro = new ResizeObserver(() => { const s = Math.min((port.clientWidth - 8) / b.cols, (port.clientHeight - 8) / b.rows), z = Math.max(s, Math.min(31, innerWidth / 11)); grid.fit(z * b.cols, z * b.rows, 62) }); ro.observe(port)
  function update() {
    const R = P.R, now = P.now()
    for (const x of b.items) {
      const f = P.findOf(x.i), st = P.status(x.i)
      if (f && !shown.has(x.i) && (st === 'mine' || st === 'found')) { show(x, f.w, st === 'mine' ? P.myColor() : P.colorOf(f.uid), st === 'found' && now - f.at < 15000, P.who(f.uid)); if (x.i === sel && st === 'found') next(x.i) }
      const h = R.hints?.items?.[x.i]; if (h) [...h].forEach((t, k) => { if (t !== '.') { const c = cells[x.i][k]; if (!hinted.has(c)) { hinted.set(c, t); pencil.delete(c) } } })
    }
    list.update(); if (sel == null) { const f = b.items.find(x => !solved(x.i)); if (f) choose(f.i) } else paint()
  }
  update()
  return {grid, update, heat: list.heat, label: x => `${x.num}번 ${x.d ? '세로' : '가로'}`, idle: () => '풀이를 읽고 영어로 써요!', dispose() { ro.disconnect(); clearTimeout(judge); removeEventListener('keydown', down); sheet?.close() }}
}
