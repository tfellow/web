/* 전시장 (Claude, 2026-12-25) — 걸어 보기 · 옆으로 흐르기 · 두 줄로 흐르기 · 한 장씩 보기.
   작품은 언제나 화면 안에 맞춰 걸고 스크롤바를 만들지 않는다. 보기 설정은 게시판(hallOpt)에 저장된다. */
import { verse, ratio as shapeOf } from './poem.js?v=9'
const OPT = {
  view: ['walk', 'flow', 'two', 'one'],
  speed: ['slow', 'mid', 'fast'],
  sec: [5, 10, 20, 3],
  frame: ['free', 'same'],
  bar: ['title', 'none', 'all'],
  poem: [false, true], // 시화전: 붙이기를 누르면 시화가 먼저 나온다 (전시장에서는 쓰지 않고 지키기만 한다)
}
const SWAY = ['none', 'soft', 'more'] // 흔들림은 전시장(0~3)마다 따로 기억한다
for (const i of [0, 1, 2, 3]) OPT['sway' + i] = SWAY
const FIRST = { speed: 'mid', sway2: 'soft', sway3: 'soft' }
const LABEL = [
  ['view', '보기 방식', ['걸어 보기', '옆으로 흐르기', '두 줄로 흐르기', '한 장씩 보기']],
  ['speed', '흐르는 빠르기', ['천천히', '보통', '빠르게']],
  ['sec', '자동으로 넘기는 시간', ['5초', '10초', '20초', '3초']],
  ['frame', '액자 크기', ['작품에 맞게', '모두 같게']],
  ...[0, 1, 2, 3].map((i) => ['sway' + i, '작품 흔들림', ['없음', '살짝', '크게']]),
  ['bar', '전체 화면일 때', ['제목만', '작품만', '제목과 메뉴']],
]
export const clean = (o) => Object.fromEntries(Object.entries(OPT).map(([k, v]) => [k, v.includes(o?.[k]) ? o[k] : FIRST[k] ?? v[0]]))
const flows = (o) => o.view === 'flow' || o.view === 'two'
const mid = (lo, x, hi) => Math.max(lo, Math.min(hi, x))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/* 보기 설정 단추들. 고를 때마다 set(이름, 값)을 부른다. where()는 지금 고른 전시장 번호 */
export function optionPanel({ el, btn }, opt, set, where) {
  const box = el('div', 'hl-opts')
  const draw = () =>
    box.replaceChildren(
      ...LABEL.filter(([k]) => (k === 'speed' ? flows(opt) : k === 'sec' ? opt.view === 'one' : k.startsWith('sway') ? k === 'sway' + where() : k !== 'frame' || opt.view !== 'one')).map(([k, name, items]) => {
        const group = el('div', 'seg')
        group.role = 'group'
        group.ariaLabel = name
        items.forEach((t, i) => {
          const b = btn(t, () => { opt[k] = OPT[k][i]; set(k, opt[k]); draw(); box.querySelector(`[data-k="${k}${i}"]`)?.focus() }, opt[k] === OPT[k][i] ? 'on' : '')
          b.dataset.k = k + i
          b.ariaPressed = opt[k] === OPT[k][i]
          group.append(b)
        })
        return el('div', 'hl-opt', el('b', '', name), group)
      }),
    )
  draw()
  box.redraw = draw
  return box
}

/* 전체 화면에서는 메뉴를 감추고, 마우스를 움직이거나 빈 곳을 누를 때만 잠깐 보여 준다 */
export function quiet({ el, btn, notice }, root, tools, bar, clean) {
  let timer, x = 0, y = 0, fake = false, mouse = false, was = false
  const media = matchMedia('(display-mode: fullscreen)')
  const on = () => fake || !!document.fullscreenElement || media.matches
  const busy = () => (mouse && tools.matches(':hover')) || tools.querySelector(':focus-visible') || document.querySelector('dialog[open]')
  const sleep = () => (busy() ? wake() : root.classList.remove('awake'))
  const wake = () => { root.classList.add('awake'); clearTimeout(timer); timer = setTimeout(sleep, 3000) }
  const button = btn('전체 화면', async () => {
    if (on()) {
      fake = false
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (media.matches) notice('F11 키를 누르면 전체 화면이 끝나요.')
    } else await document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => (fake = true))
    sync()
  })
  function sync() {
    const f = on()
    root.classList.toggle('full', f)
    root.dataset.bar = bar()
    button.textContent = f ? '전체 화면 끝내기' : '전체 화면'
    if (f && !was && bar() !== 'all') { wake(); notice('화면의 빈 곳을 누르거나 마우스를 움직이면 메뉴가 나와요.') }
    was = f
  }
  const listen = (t, n, f) => { t.addEventListener(n, f); clean.push(() => t.removeEventListener(n, f)) }
  listen(document, 'pointermove', (e) => {
    mouse = e.pointerType === 'mouse'
    if (mouse && Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 5) wake()
    x = e.clientX; y = e.clientY
  })
  listen(document, 'pointerdown', (e) => {
    mouse = e.pointerType === 'mouse'
    if (!e.target.closest?.('dialog') && (!e.target.closest?.('.paper') || root.classList.contains('v-one'))) wake()
  })
  listen(document, 'keydown', (e) => e.key === 'Tab' && wake())
  listen(document, 'fullscreenchange', sync)
  listen(media, 'change', sync)
  clean.push(() => { clearTimeout(timer); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) })
  sync()
  return { button, sync, on }
}

/* ui: app.js의 도구 모음. save(opt)는 선생님일 때만 있다 */
export function openHall(ui, { back, start = {}, save, clean: bye }) {
  const { el, btn, a, card, popup, p, preload } = ui
  const title = el('h1', 'hl-title'), stage = el('div', 'hl-stage'), count = el('span', 'hl-count'), root = el('section', 'hl')
  let B = null, mine = { ...start }, opt = clean(start), cards = [], nodes = new Map(), rows = [], scene = 0, W = 0, H = 0
  let playing = false, view = '', at = 0, frame = 0, last = 0, flow = 0, goal = 0, push = 0, held = null, moved = false, dead = false, auto, lock, pending, saving, order = ''

  /* ---------- 메뉴 ---------- */
  const prev = btn('←', () => step(-1)), next = btn('→', () => step(1)), play = btn('', () => { playing = !playing; if (playing) flow = 0; settle() })
  prev.ariaLabel = prev.title = '이전'
  next.ariaLabel = next.title = '다음'
  const tools = el('div', 'hl-tools', a('게시판으로', back), prev, count, next, play, btn('보기 설정', settings))
  const full = quiet(ui, root, tools, () => opt.bar, bye)
  tools.append(full.button)
  root.append(title, stage, tools)

  function settings() {
    const d = popup('보기 설정', optionPanel(ui, { ...opt }, (k, v) => {
      mine[k] = v
      apply()
      if (!save) return
      clearTimeout(saving)
      saving = setTimeout(() => save({ ...opt }), 500)
    }, () => scene), p(save ? '고른 대로 저장돼요. 학생 화면에도 똑같이 나와요.' : '이 기기에서만 바뀌어요.'))
    d.classList.add('hl-panel')
  }
  function apply() {
    const was = opt
    opt = clean({ ...clean(B?.hallOpt), ...mine })
    if (opt.view !== view) { view = opt.view; playing = !calm && view !== 'one' }
    at = Math.min(at, Math.max(0, cards.length - 1))
    full.sync()
    order = nodes.size && was.view === opt.view && was.frame === opt.frame ? 'ok' : '' // 거는 모양이 그대로면 다시 나타나는 효과 없이
    layout()
    settle()
  }
  function settle() { // 단추 글자, 자동 넘기기, 화면 꺼짐 막기
    const still = opt.view === 'walk' || (opt.view !== 'one' && !cards.length)
    play.hidden = still || (opt.view === 'one' && cards.length < 2)
    play.textContent = playing ? '멈추기' : opt.view === 'one' ? '자동 재생' : '흐르기'
    prev.hidden = next.hidden = opt.view === 'one' ? cards.length < 2 : !rows.some((r) => r.total)
    count.hidden = opt.view !== 'one' || !cards.length
    count.textContent = at + 1 + ' / ' + cards.length
    clearInterval(auto)
    if (opt.view === 'one' && playing) auto = setInterval(() => document.hidden || document.querySelector('dialog[open]') || one(at + 1), opt.sec * 1000)
    awake()
    run()
  }
  function awake() {
    const want = !dead && !document.hidden && (full.on() || (playing && opt.view !== 'walk'))
    if (want && !lock && navigator.wakeLock) navigator.wakeLock.request('screen').then((x) => { lock = x; x.onrelease = () => (lock = null); if (dead) x.release() }).catch(() => {})
    if (!want && lock) lock.release()
  }

  /* ---------- 작품 하나 ---------- */
  function piece(c, big) {
    const x = card(c, big), foot = x.querySelector('footer'), sticker = foot.querySelector('.sticker')
    const poem = x.querySelector('.poem'), pics = [...(poem ? [poem] : []), ...x.querySelectorAll(':scope>.photo')], text = poem ? [] : [...x.querySelectorAll('h3,.body')], chips = [...x.querySelectorAll('.chip,:scope>.badge')]
    const inner = el('div', 'in', pics.length ? el('div', 'pics n' + pics.length, ...pics) : null, text.length ? el('div', 'words', ...text) : null)
    foot.before(inner)
    if (chips.length) inner.after(el('div', 'chips', ...chips))
    if (pics.length === 2) inner.style.setProperty('--cols', c.files.filter((f) => f.kind === 'photo').map((f) => shape(f) + 'fr').join(' '))
    if (c.title.length + c.body.length > 150) x.classList.add('long')
    if (sticker) { sticker.classList.add('seal'); x.append(sticker) }
    x.classList.add(pics.length ? (text.length ? 'both' : 'photo-only') : 'text-only')
    return el('div', 'slot', el('div', 'hang', x))
  }
  // 사진 자리의 가로세로 비율. 두 장이면 높이를 맞춰 나란히 건다
  const shape = (f) => mid(0.45, f.w / f.h || 1, 2.4)
  const ratio = (c) => { if (verse(c)) return shapeOf(c); const f = c.files.filter((f) => f.kind === 'photo'); return f.length < 3 ? mid(0.45, f.reduce((t, x) => t + shape(x), 0) || 1, 3) : 1.25 }
  const has = (c) => ({ poem: !!verse(c), pic: !!verse(c) || c.files.some((f) => f.kind === 'photo'), text: !verse(c) && !!(c.title || c.body), chip: !!c.link || c.files.some((f) => f.kind === 'file'), len: c.title.length + c.body.length + (c.body.split('\n').length - 1) * 12 })
  const sign = (c) => JSON.stringify([c.title, c.body, c.link, c.style, c.nick, c.files.map((f) => f.id)])
  // 글이 액자에 들어갈 때까지 글씨를 맞춘다. 모든 액자를 한꺼번에 재서 빠르다
  function fit(jobs) {
    jobs = jobs.filter((j) => j.x)
    for (const j of jobs) { j.x.classList.remove('cut'); j.k = j.x.closest('.f3,.f4') ? 1.22 : 1 }
    const over = (j) => j.x.scrollHeight > j.x.clientHeight + 2
    const write = (j, v) => (j.x.style.fontSize = (j.now = v) * j.k + 'px')
    jobs.forEach((j) => write(j, j.hi))
    let todo = jobs.filter(over)
    for (let i = 0; i < 6 && todo.length; i++) {
      todo.forEach((j) => { j.a ??= j.lo / j.k; j.b ??= j.hi; write(j, (j.a + j.b) / 2) })
      todo.map(over).forEach((o, n) => { if (o) todo[n].b = todo[n].now; else todo[n].a = todo[n].now })
    }
    todo.forEach((j) => write(j, Math.floor(j.a * j.k) / j.k))
    todo.map(over).forEach((o, n) => todo[n].x.classList.toggle('cut', o))
  }

  /* ---------- 걸어 보기 · 흐르기 ---------- */
  function hang() {
    const n = opt.view === 'two' && cards.length > 3 && H > 400 ? 2 : 1, rope = scene === 2, same = opt.frame === 'same'
    if (rows.length !== n || rows[0].track.parentNode.parentNode !== stage) {
      rows = Array.from({ length: n }, () => { const track = el('div', 'hl-track'); return { track, x: 0, total: 0, slots: [], box: el('div', 'hl-row', track) } })
      stage.replaceChildren(...rows.map((r) => r.box))
      nodes.clear()
      goal = push = 0
    }
    const rh = H / n, top = rope ? (n > 1 ? 50 : 62) : n > 1 ? 14 : 22, label = scene === 0 ? (n > 1 ? 42 : 54) : 0, room = rh - top - label - (n > 1 ? 14 : 22), square = cards.filter(verse).length * 2 > cards.length // 시화가 많으면 똑같은 액자를 정사각형에 가깝게
    const fw = Math.round(Math.min(W * 0.8, n > 1 ? room * 1.35 : room * 0.8, n > 1 ? 560 : 580)), fh = Math.round(Math.min(room, fw * (n > 1 ? 0.95 : same ? (square ? (scene === 0 ? 1.02 : 1.12) : 1.24) : 1.42)))
    const pad = Math.round(mid(11, fw * 0.045, 24))
    root.style.setProperty('--pad', pad + 'px')
    const keep = new Set(cards.map((c) => String(c.id))), jobs = [], fresh = []
    for (const [id, o] of nodes) if (!keep.has(id)) { o.node.remove(); nodes.delete(id) }
    rows.forEach((r) => (r.slots = []))
    cards.forEach((c, i) => {
      const id = String(c.id), s = sign(c), row = rows[i % n], h = has(c)
      let o = nodes.get(id)
      if (o?.sign !== s) {
        o?.node.remove()
        o = { node: piece(c, false), sign: s }
        fresh.push(o.node)
        nodes.set(id, o)
      }
      if (o.node.parentNode !== row.track) row.track.append(o.node)
      row.slots.push(o)
      const paper = o.node.querySelector('.paper'), words = o.node.querySelector('.words'), pics = o.node.querySelector('.pics')
      let w = fw, r = ratio(c)
      if (!same) {
        if (h.pic && n === 1) w = mid(fw * 0.72, (h.text ? fh * 0.6 : fh * 0.8) * r, Math.min(W * 0.84, fw * 1.5))
        else if (!h.pic && h.len < 60) w = fw * 0.82
      }
      const wide = n > 1 && h.pic && h.text, room1 = fh - 2 * pad - (scene === 0 ? 34 : scene === 1 ? 78 : 54) - (h.chip ? 52 : 0), half = Math.min(room1 * r, same ? w * 0.5 : W * (W < 700 ? 0.34 : 0.5))
      if (wide && !same) w = Math.min(W * 0.84, half + (h.len < 60 ? 230 : 300) + 2 * pad + 50)
      // 시화: 그림이 액자를 가득 채운다. 액자 크기를 모두 같게 하면 그림 둘레에 여백을 둔다
      const thin = h.poem && !same, mat = scene === 0 ? 0 : Math.round(pad * 0.6), rim = scene === 0 ? (n > 1 ? 12 : W <= 680 ? 11 : 16) : scene === 1 ? 12 : 0, under = (scene === 0 ? 0 : 52) + (h.chip ? 52 : 0)
      const ph1 = thin ? Math.min(fh - 2 * (mat + rim) - under, Math.min(W * 0.84, fw * mid(0.76, Math.sqrt(r) * 1.02, 1.5)) / r) : 0
      if (thin) w = ph1 * r + 2 * (mat + rim)
      paper.style.padding = thin ? mat + 'px' : ''
      paper.classList.toggle('wide', wide)
      paper.style.width = Math.round(w) + 'px'
      paper.style.height = same || wide ? fh + 'px' : ''
      paper.style.maxHeight = fh + 'px'
      paper.style.minHeight = h.pic || same ? '' : Math.round(fh * (n > 1 ? 0.62 : h.len < 90 ? 0.42 : 0.5)) + 'px'
      if (pics) {
        const ph = h.text ? Math.min(fh * 0.6, room1 - 90) : room1
        pics.style.cssText = thin ? `height:${Math.round(ph1)}px` : wide ? `flex-basis:${Math.round(half)}px` : same ? '' : `height:${Math.round(Math.min(ph, (w - 40) / r))}px`
      }
      if (words) {
        const hi = mid(17, w * (h.pic ? 0.05 : (h.len < 30 ? 0.085 : h.len < 90 ? 0.068 : 0.054) * (same ? 1.25 : 1)), n > 1 ? 36 : 58)
        jobs.push({ x: words, hi, lo: Math.min(hi, n > 1 || W < 700 ? 16 : 18) })
      }
    })
    fit(jobs)
    for (const r of rows) {
      const old = r.total, list = r.slots
      list.forEach((s) => { s.w = s.node.offsetWidth; s.h = s.node.offsetHeight })
      const sum = list.reduce((t, s) => t + s.w, 0), gap0 = mid(26, W * 0.042, 80)
      let gap = gap0, x
      if (opt.view === 'walk' && sum + gap * (list.length + 1) <= W) {
        r.total = 0
        r.x = 0
        x = (W - sum - gap * (list.length - 1)) / 2
      } else {
        gap = Math.max(gap, (W + Math.max(0, ...list.map((s) => s.w)) + 90 - sum) / (list.length || 1))
        r.total = sum + gap * list.length
        x = gap / 2
        if (old) r.x *= r.total / old
      }
      list.forEach((s, i) => {
        s.p = x
        x += s.w + gap
        s.far = null
        const spare = Math.max(0, room - s.h)
        if (rope) string(s, r, i, gap)
        s.node.style.top = Math.round(rope ? top : top + spare * (same || n > 1 ? 0.5 : [0.5, 0.36, 0.62, 0.44][i % 4])) + 'px'
      })
      paint(r)
    }
    if (order) fresh.forEach((x) => x.classList.add('arrive'))
    else if (!calm) rows.forEach((r) => r.slots.forEach((s) => s.p < W && s.node.animate([{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], { duration: 650, delay: (s.p / W) * 420, easing: 'ease-out', fill: 'backwards' })))
  }
  // 빨랫줄: 앞 카드의 집게에서 이 카드의 집게까지 한 토막씩 카드에 달아 함께 움직인다. 맨 오른쪽 카드는 뒤쪽 토막(tail)도 보인다
  function string(s, r, i, gap) {
    const list = r.slots, n = list.length, side = (o) => (o.w + s.w) / 2 + gap
    const from = r.total || i ? side(list[(i + n - 1) % n]) : s.p + s.w / 2 + 40, to = r.total || i < n - 1 ? side(list[(i + 1) % n]) : W - s.p - s.w / 2 + 40
    const dip = (x, w) => `M${x} 6q${w / 2} ${2 * Math.min(9, w * 0.02)} ${w} 0`, wide = Math.ceil(from + to)
    let line = s.node.querySelector('.string')
    if (!line) {
      line = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      line.setAttribute('class', 'string')
      line.setAttribute('aria-hidden', 'true')
      line.innerHTML = '<g><path/><path/><path/></g>'.repeat(2)
      s.node.prepend(line)
    }
    line.setAttribute('viewBox', `0 0 ${wide} 34`)
    line.style.cssText = `width:${wide}px;left:${s.w / 2 - from}px`
    line.querySelectorAll('path').forEach((x, k) => x.setAttribute('d', k < 3 ? dip(0, from) : dip(from, to)))
  }
  function paint(r) {
    if (r.total) r.x = ((r.x % r.total) + r.total) % r.total
    r.track.style.transform = `translate3d(${-r.x}px,0,0)`
    for (const s of r.slots) {
      const far = r.total && s.p - r.x < -s.w - 60 ? 1 : 0
      if (far !== s.far) { s.far = far; s.node.style.left = s.p + far * r.total + 'px' }
    }
    if (scene === 2) r.slots.forEach((s, i) => {
      const next = r.slots[i + 1], tail = next ? next.far !== s.far : !r.total || r.slots[0].far !== s.far + 1
      if (tail !== s.tail) { s.tail = tail; s.node.classList.toggle('tail', tail) }
    })
  }
  const run = () => { if (!frame && !dead) { last = performance.now(); frame = requestAnimationFrame(tick) } }
  function tick(t) {
    frame = 0
    if (dead || opt.view === 'one') return
    const dt = mid(0, (t - last) / 1000, 0.05), going = flows(opt) && playing && !held && rows.some((r) => r.total)
    last = t
    const want = going && !document.querySelector('dialog[open]:not(.hl-panel)') ? { slow: 24, mid: 44, fast: 88 }[opt.speed] * mid(0.75, W / 1400, 1.5) : 0
    flow += (want - flow) * (1 - Math.exp(-dt * 3))
    if (!want && flow < 1) flow = 0
    let d = 0
    if (!held) {
      if (Math.abs(goal) > 0.5) { d = calm ? goal : goal * (1 - Math.exp(-dt * 6)); goal -= d } else goal = 0
      if (Math.abs(push) > 12) { d += push * dt; push *= Math.exp(-dt * 3.4) } else push = 0
    }
    rows.forEach((r, i) => { if (r.total) { r.x += d + (i % 2 ? -flow : flow) * dt; paint(r) } })
    if (going || flow || goal || push) frame = requestAnimationFrame(tick)
  }
  function step(k) {
    if (opt.view === 'one') return one(at + k)
    const r = rows.find((r) => r.total)
    if (!r) return
    const each = r.total / r.slots.length, many = Math.max(1, Math.round(W / each) - 1), now = r.x + goal + W / 2
    const place = (i) => { const n = r.slots.length, s = r.slots[((i % n) + n) % n]; return s.p + s.w / 2 + Math.floor(i / n) * r.total }
    let near = 0, best = Infinity
    for (let i = 0; i < r.slots.length * 2; i++) { const g = Math.abs(place(i) - now); if (g < best) { best = g; near = i } }
    push = 0
    goal += place(near + k * many) - now
    run()
  }

  /* ---------- 한 장씩 ---------- */
  function one(i, keep) {
    if (!cards.length) return stage.querySelectorAll('.slot').forEach((x) => x.remove())
    const dir = i >= at ? 1 : -1
    at = ((i % cards.length) + cards.length) % cards.length
    const c = cards[at], s = c.id + sign(c), old = stage.querySelector('.slot:not(.gone)')
    if (keep && old?.dataset.sign === s) sizeOne(old, c)
    else {
      const node = piece(c, true)
      node.dataset.sign = s
      node.style.setProperty('--dir', dir)
      stage.querySelectorAll('.gone').forEach((x) => x.remove())
      if (old?.classList) { old.style.setProperty('--dir', dir); old.classList.add('gone'); setTimeout(() => old.remove(), calm ? 0 : 700) }
      stage.append(node)
      node.classList.add('come')
      sizeOne(node, c)
      if (cards.length > 1) preload(cards[(at + 1) % cards.length])
    }
    count.textContent = at + 1 + ' / ' + cards.length
  }
  function sizeOne(node, c) {
    const paper = node.querySelector('.paper'), words = node.querySelector('.words'), pics = node.querySelector('.pics'), h = has(c), r = ratio(c), k = mid(0.42, Math.min(W / 1920, H / 900), 1.25)
    const pad = h.poem ? (scene === 0 ? 0 : 14) : Math.round(mid(14, 38 * k, 46)), rim = scene === 0 ? (!h.poem ? 18 : W <= 680 ? 11 : 16) : scene === 1 ? 12 : 0
    if (h.poem) paper.style.padding = pad + 'px'
    else root.style.setProperty('--pad', pad + 'px')
    const top = scene === 2 ? 62 : 18, label = scene === 0 ? 62 : 14, maxW = Math.min(W * (W < 700 ? 0.92 : 0.86), 1560), maxH = H - top - label, edge = 2 * (pad + rim)
    const spare = maxH - edge - (scene === 0 ? 0 : 50) - (h.chip ? 56 : 0), wide = h.pic && h.text && W > H * 1.05 && W > 760
    paper.classList.toggle('wide', wide)
    paper.style.maxHeight = maxH + 'px'
    paper.style.height = ''
    paper.style.minHeight = h.pic || h.len > 90 ? '' : Math.round(maxH * 0.4) + 'px'
    let hi, lo = W > 1000 ? 20 : 16
    if (h.pic) {
      let ww = wide ? mid(260, h.len < 60 ? 420 * k : 640 * k, maxW * 0.46) : 0, gap = wide ? 34 : 0
      let ph = wide || !h.text ? spare : spare * (h.len < 40 ? 0.76 : h.len < 200 ? 0.6 : 0.42)
      let pw = Math.min(ph * r, maxW - edge - gap - ww)
      ph = pw / r
      pics.style.cssText = `width:${Math.round(pw)}px;height:${Math.round(ph)}px`
      if (wide && ph < 300 * k + 60) paper.style.height = Math.min(maxH, 380 * k + edge) + 'px'
      paper.style.width = Math.round(wide ? pw + gap + ww + edge : Math.min(maxW, Math.max(pw, h.text ? Math.min(460, W * 0.8) : 0) + edge)) + 'px'
      hi = Math.max(lo, (h.len < 60 ? 42 : 34) * k)
    } else {
      paper.style.width = Math.round(Math.min(maxW, (h.len < 40 ? 860 : h.len < 200 ? 1060 : h.len < 700 ? 1360 : 1600) * Math.max(k, 0.55))) + 'px'
      hi = Math.max(lo, (h.len < 40 ? 68 : h.len < 120 ? 50 : 38) * k)
    }
    fit([{ x: words, hi, lo: h.len > 700 ? lo - 1 : lo }])
    const spareTop = Math.max(0, H - top - label - node.offsetHeight)
    node.style.top = Math.round(top + (scene === 2 ? 0 : spareTop / 2)) + 'px'
    node.style.left = Math.round((W - node.offsetWidth) / 2) + 'px'
  }

  function layout() {
    if (dead || !root.isConnected) return
    W = stage.clientWidth
    H = stage.clientHeight
    if (!W || !H) return
    const live = root.classList.contains('full'), up = root.classList.contains('awake')
    root.className = `hl scene${scene} v-${opt.view} f-${opt.frame} s-${opt['sway' + scene]}${live ? ' full' : ''}${up ? ' awake' : ''}`
    root.style.backgroundImage = `url(assets/h${scene}s.webp?v=6)`
    if (opt.view === 'one') {
      if (rows.length) { rows = []; nodes.clear(); stage.replaceChildren() }
      if (scene === 2 && !stage.querySelector('.rope')) stage.prepend(el('i', 'rope'))
      one(at, true)
    } else {
      stage.querySelectorAll(':scope>.slot,:scope>.rope').forEach((x) => x.remove())
      hang()
      order = 'ok'
    }
  }

  /* ---------- 손과 글쇠 ---------- */
  stage.onpointerdown = (e) => {
    if (e.button) return
    moved = false
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, t: e.timeStamp, v: 0, live: false }
  }
  stage.onpointermove = (e) => {
    if (!held || held.id !== e.pointerId) return
    if (!held.live) {
      if (Math.abs(e.clientX - held.x) < 7) return
      held.live = moved = true
      goal = push = 0
      if (opt.view !== 'one') { stage.setPointerCapture(e.pointerId); root.classList.add('drag') }
    }
    const d = e.clientX - held.last, dt = Math.max(1, e.timeStamp - held.t)
    if (opt.view === 'one' || !d) return
    held.v = held.v * 0.6 + (-d / dt) * 1000 * 0.4
    held.last = e.clientX
    held.t = e.timeStamp
    rows.forEach((r) => { if (r.total) { r.x -= d; paint(r) } })
  }
  const drop = (e) => {
    if (!held || held.id !== e.pointerId) return
    const h = held
    held = null
    root.classList.remove('drag')
    if (h.live && opt.view === 'one' && e.type === 'pointerup' && Math.abs(e.clientX - h.x) > 50 && Math.abs(e.clientX - h.x) > Math.abs(e.clientY - h.y)) one(at + (e.clientX < h.x ? 1 : -1)), settle()
    else if (h.live && !calm && e.timeStamp - h.t < 90) push = mid(-2600, h.v, 2600)
    setTimeout(() => (moved = false), 30)
    run()
  }
  stage.onpointerup = stage.onpointercancel = drop
  stage.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation() } }, true)
  stage.ondragstart = (e) => e.preventDefault()
  stage.onscroll = () => (stage.scrollLeft = stage.scrollTop = 0)
  stage.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.target.closest('.words.cut') && opt.view === 'one') return
    e.preventDefault()
    if (opt.view === 'one') { if (!pending) { pending = setTimeout(() => (pending = 0), 450); step(Math.sign(e.deltaY || e.deltaX)); settle() } return }
    goal += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    run()
  }, { passive: false })
  stage.addEventListener('focusin', (e) => { // 글쇠로 고른 작품을 화면 가운데로
    if (!e.target.matches(':focus-visible')) return
    for (const r of rows) for (const s of r.slots) if (s.node.contains(e.target) && r.total) { const d = s.p + (s.far ? r.total : 0) + s.w / 2 - W / 2 - r.x; if (Math.abs(d) > W / 2 - s.w / 2 - 20) { goal = d; run() } }
  })
  const listen = (t, n, f) => { t.addEventListener(n, f); bye.push(() => t.removeEventListener(n, f)) }
  listen(window, 'keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.target.closest?.('select,input')) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { step(e.key === 'ArrowRight' ? 1 : -1); if (opt.view === 'one') settle() }
    if (e.key === ' ' && !e.target.closest?.('button,a') && !play.hidden) { e.preventDefault(); play.click() }
  })
  listen(document, 'visibilitychange', () => { awake(); run() })
  listen(document, 'fullscreenchange', awake)
  const size = new ResizeObserver(() => { clearTimeout(size.t); size.t = setTimeout(layout, 60) })
  size.observe(stage)
  document.fonts.ready.then(() => layout())
  const typed = () => layout()
  listen(document.fonts, 'loadingdone', typed)
  bye.push(() => { dead = true; cancelAnimationFrame(frame); clearInterval(auto); clearTimeout(saving); size.disconnect(); lock?.release() })

  let seen = ''
  return {
    root,
    update(board, list, index) { // 새 카드나 바뀐 설정이 들어올 때마다
      const id = cards[at]?.id
      B = board
      cards = list
      scene = index
      title.textContent = B.title
      if (opt.view === 'one' && id) { const n = cards.findIndex((c) => c.id === id); if (n >= 0) at = n }
      const now = JSON.stringify([B.hallOpt, scene])
      if (now !== seen) { if (seen && save) mine = {}; if (JSON.parse(seen || '[]')[1] !== scene) { rows = []; nodes.clear(); stage.replaceChildren() } seen = now; return apply() }
      layout()
      settle()
    },
  }
}
