import * as api from './api.js?v=1'
import {Voice, shutter} from './voice.js?v=1'

export const ID = 'fourth'
export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c])
export const LV = {a: ['쉬운 영어', 'A2'], b: ['풍부한 영어', 'B1']}
export const ENDS = {platform: 'Platform 3', white: 'The White Wall', ticket: 'Two Tickets', friday: 'First Friday, Always', letter: 'Almost Forty Years', notyet: 'Not Yet'}
const WHO = {S: ['Sora', 'sora'], B: ['Bomi', 'bomi'], H: ['Haru', 'haru'], O: ['Mrs. Oh', 'oh'], M: ['Minu', 'minu'], T: ['Teacher', 0], W: ['Mom', 0], U: ['Sunhee', 0], b: ['Bomi', 'bomi'], v: ["Sunhee's granddaughter", 0]}
const DAYS = [['Fri', /^Friday, 5:(30|4|50)|^Friday, 6:20/], ['Mon', /^Mon/], ['Wed', /^Wed/], ['Thu', /^Thu/], ['Fri', /^Friday|^The next/]]
const img = n => `img/${n}.webp?v=1`
const main = $('#main'), stage = $('#stage'), bar = $('#rbar')
let D, save, run, voice = new Voice(), alive = 0, busy

/* ---------- 이야기 규칙 ---------- */
const ok = (c, fl) => !c || c.split('&').every(t => t[0] === '!' ? !fl.includes(t.slice(1)) : fl.includes(t))
const scene = () => D.scenes[run.s]
const flags = () => [...new Set([...run.fl, ...(scene().set || [])])]
const shown = (s = run.s, fl = flags()) => D.scenes[s].lines.map((x, i) => ({...x, i})).filter(x => ok(x.if, fl))
const opts = () => scene().opts.map((o, i) => ({...o, i})).filter(o => ok(o.if, flags()))
const text = x => run.lv === 'b' && x.b || x.a
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
const blank = lv => ({id: newId(), lv, s: D.start, fl: [], trail: [], words: [], secs: 0, n: 0})
const store = () => api.putSave(ID, save)
const items = () => { const l = []; for (const t of [...run.trail.map(t => t.s), run.s]) { const it = D.scenes[t].item; if (it && !l.includes(it)) l.push(it) } return l }

/* ---------- 주머니 ---------- */
const crop = (n, i) => `<i class="f q${i}" style="background-image:url(${img(n)})"></i>`     // 2×2 그림의 한 칸
const one = n => `<i class="f" style="background-image:url(${img(n)})"></i>`
const strip = (cells, note = '') => `<figure class="strip">${cells.join('')}<figcaption>${note}</figcaption></figure>`
const ITEMS = {
  strip: ["Sora's strip", '소라의 네 컷 사진', () => strip([0, 1, 2, 3].map(i => crop('strip0', i)), 'Sora & Bomi, First Friday'), 'Number four: a train platform, a yellow scarf, a clock and a number.'],
  sign: ['The small sign', '작은 안내판', () => `<div class="plate"><p>1. The first three photos are for today.</p><p>2. The fourth photo is for later. Look at it carefully.</p><p>3. You can come back. But an old picture must pay for a new one.</p></div>`, 'I took a picture of it with my phone.'],
  strip2: ['The second strip', '두 번째로 찍은 사진', () => strip([one('train4')], '6:11'), 'Bomi is on a train. She is crying.'],
  strip87: ["Mrs. Oh's strip", '오 할머니의 사진', () => strip([0, 1, 2, 3].map(i => crop('strip87', i)), '1987. 5. 8.'), 'Two friends. Then one, alone at an airport.'],
  strip_b: ["Bomi's strip", '보미의 네 컷 사진', () => strip([...[0, 1, 2].map(i => crop('strip0', i)), one('bomi4')], 'Bomi & Sora, First Friday'), 'The first three are the same as mine. Number four is not.']
}
export const endStrip = e => { const v = Object.values(D.scenes).find(s => s.end?.id === e); return strip(v.end.strip.map(one), esc(v.t)) }

/* ---------- 창 ---------- */
export function modal(html, cls = '') {
  const d = document.createElement('dialog'); d.className = 'sheet ' + cls
  d.innerHTML = `<button class="x" aria-label="닫기">×</button>${html}`
  document.body.append(d); d.showModal()
  d.onclick = e => { if (e.target === d || e.target.closest('.x')) d.close() }
  d.onclose = () => d.remove()
  return d
}
export function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3200) }
const fail = e => { console.error(e); main.innerHTML = `<section class="plain"><h2>문제가 생겼어요</h2><p>${esc(e.message || e)}</p><button class="go" onclick="location.reload()">다시 시도</button></section>` }

/* ---------- 첫 화면 ---------- */
function home() {
  document.body.className = 'home'; stage.innerHTML = bar.innerHTML = ''; voice.stop()
  const u = api.user(), got = save?.ends || [], going = save?.run && save.run.trail.length
  main.innerHTML = `<section class="hero"><canvas id="snow" aria-hidden="true"></canvas>
   <div class="hero-t"><h1>The Fourth Photo</h1><p class="ko">네 번째 사진</p></div>
   <div class="hero-b">${!u ? `<p class="lead">세 장은 오늘을 위해, 한 장은 나중을 위해.<br>내가 고른 말이 결말을 바꿔요.</p><div id="gbtn"></div><p class="why">${esc(api.deniedReason())}</p>`
    : `<div class="lv" role="radiogroup" aria-label="영어 수준">${Object.entries(LV).map(([k, [t, c]]) => `<button role="radio" aria-checked="${(save.lv || 'a') === k}" data-lv="${k}"><b>${t}</b><span>${c}</span></button>`).join('')}</div>
      ${going ? `<button class="go" data-go="on">이어서 읽기 <small>${esc(D.scenes[save.run.s].t)}</small></button><button class="ghost" data-go="new">처음부터 새로</button>` : `<button class="go" data-go="new">${got.length === 6 ? '처음부터 다시 읽기' : got.length ? '다른 결말 찾으러 가기' : '이야기 시작하기'}</button>`}`}</div></section>
  ${u ? `<section class="wall"><h2>소라의 벽 <span>${got.length} / 6</span></h2><p>결말을 하나 찾을 때마다 하얀 사진이 채워져요.</p>
   <div class="line">${Object.keys(ENDS).map((e, i) => `<button class="hang" style="--r:${[-3, 2, -1.5, 3, -2, 1.5][i]}deg" data-end="${e}" aria-label="${got.includes(e) ? ENDS[e] : '아직 못 찾은 결말'}">${got.includes(e) ? endStrip(e) : strip([0, 0, 0, 0].map(() => '<i class="f empty"></i>'), '?')}</button>`).join('')}</div></section>
   <footer class="foot"><a href="guide.html">사용 방법</a>${u.isAdmin ? '<a href="#/teacher">교사 화면</a>' : ''}<button data-go="out">로그아웃</button></footer>` : `<footer class="foot"><a href="guide.html">사용 방법</a><a href="../privacy.html">개인정보처리방침</a></footer>`}`
  snow($('#snow'))
  if (!u) api.loginButton($('#gbtn'), async m => { if (m) await boot(); else home() })
  $$('[data-lv]').forEach(b => b.onclick = () => { save.lv = b.dataset.lv; if (save.run) save.run.lv = save.lv; store(); $$('[data-lv]').forEach(x => x.setAttribute('aria-checked', x === b)) })
  $$('[data-go]').forEach(b => b.onclick = async () => {
    const g = b.dataset.go
    if (g === 'out') { await api.logout(); save = null; return home() }
    if (g === 'new') { save.run = blank(save.lv || 'a'); store() }
    location.hash = '#/read'
  })
  $$('[data-end]').forEach(b => b.onclick = () => {
    const e = b.dataset.end, v = Object.values(D.scenes).find(s => s.end?.id === e)
    got.includes(e) ? modal(`<div class="two">${endStrip(e)}<div><h2>${esc(v.t)}</h2><p class="koT">${esc(v.k)}</p><p class="en">${esc(v.end.e)}</p><p class="koT">${esc(v.end.k)}</p></div></div>`)
      : modal(`<h2>아직 못 찾은 결말</h2><p class="en">${esc(v.end.he)}</p><p class="koT">${esc(v.end.hk)}</p>`)
  })
}
function snow(c) {
  if (!c || matchMedia('(prefers-reduced-motion:reduce)').matches) return
  const x = c.getContext('2d'); let P = [], W, H
  const size = () => { W = c.width = c.clientWidth; H = c.height = c.clientHeight; P = Array.from({length: Math.min(70, W / 14)}, () => ({x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 2, v: .25 + Math.random() * .6, p: Math.random() * 7})) }
  size(); addEventListener('resize', size)
  const f = t => { if (!c.isConnected) return removeEventListener('resize', size); x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,248,232,.75)'
    for (const p of P) { p.y += p.v; p.x += Math.sin(t / 1400 + p.p) * .25; if (p.y > H) { p.y = -4; p.x = Math.random() * W } x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill() } requestAnimationFrame(f) }
  requestAnimationFrame(f)
}

/* ---------- 읽기 ---------- */
const koOn = () => api.pref.get('ko', false), loud = () => api.pref.get('auto', false)      // loud: 듣기를 켜 둔 동안만 소리를 내요
function glossed(t, g) {
  const ks = Object.keys(g).sort((a, b) => b.length - a.length); let h = esc(t)
  if (!ks.length) return h
  const re = new RegExp(`(?<![A-Za-z&])(${ks.map(k => esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![A-Za-z;])`, 'gi'), used = new Set()
  return h.replace(re, m => { const k = ks.find(k => esc(k).toLowerCase() === m.toLowerCase()); if (!k || used.has(k)) return m; used.add(k); return `<button class="w" data-w="${esc(k)}">${m}</button>` })
}
function lineHtml(x, prev, chat) {
  const t = glossed(text(x), scene().g), ko = `<span class="k" ${koOn() ? '' : 'hidden'}>${esc(x.k)}</span>`, who = WHO[x.w]
  const tools = `<button class="kb" aria-label="한국어 뜻 보기">가</button>`
  if (x.w === 'X') return `<div class="l plate" data-i="${x.i}"><p>${t}</p>${ko}${tools}</div>`
  if (x.w === 'A') return `<div class="l tannoy" data-i="${x.i}"><p>${t}</p>${ko}${tools}</div>`
  if (x.w === 'me' || x.w === 'b' || x.w === 'v') return `<div class="l msg ${x.w === 'me' ? 'mine' : ''}" data-i="${x.i}">${x.w !== 'me' && prev !== x.w ? `<b>${who[0]}</b>` : ''}<p>${t}</p>${ko}${tools}</div>`
  if (who) return `<div class="l say ${prev === x.w ? 'same' : ''}" data-i="${x.i}"><i class="face ${who[1] || 'none'}" aria-hidden="true">${who[1] ? '' : who[0][0]}</i><div><b>${who[0]}</b><p>${t}</p>${ko}</div>${tools}</div>`
  return `<div class="l nar" data-i="${x.i}"><p>${t}</p>${ko}${tools}</div>`
}
function paintBar() {
  const w = scene().w, i = Math.max(0, DAYS.findIndex(([, r]) => r.test(w)))
  const at = scene().end && !/^The next/.test(w) ? 4 : /^Friday/.test(w) && run.trail.some(t => /^(Mon|Wed)/.test(D.scenes[t.s].w)) ? 4 : i
  bar.innerHTML = `<button data-b="home" aria-label="첫 화면으로">←</button><ol aria-label="이야기 속 요일">${DAYS.map(([d], k) => `<li class="${k === at ? 'on' : k < at ? 'past' : ''}">${d}</li>`).join('')}</ol>
   <button data-b="play" aria-pressed="false" title="소리로 듣기">▶ 듣기</button><button data-b="ko" aria-pressed="${koOn()}" title="한국어 뜻 함께 보기">가</button><button data-b="lv" title="영어 수준 바꾸기">${LV[run.lv][1]}</button><button data-b="bag" title="주머니">주머니<sup>${items().length || ''}</sup></button>`
  bar.onclick = e => { const b = e.target.closest('[data-b]')?.dataset.b; if (b) BAR[b]() }
}
const BAR = {
  home() { location.hash = '#/' },
  ko() { api.pref.set('ko', !koOn()); $('[data-b=ko]').setAttribute('aria-pressed', koOn()); $$('.k').forEach(k => k.hidden = !koOn()) },
  lv() { run.lv = save.lv = run.lv === 'a' ? 'b' : 'a'; store(); toast(`${LV[run.lv][0]} (${LV[run.lv][1]})로 바꿨어요`); const n = $$('.l').length; read(n) },
  play() { const on = !voice.on; api.pref.set('auto', on); on ? startVoice() : stopVoice() },
  bag() {
    const l = items()
    modal(l.length ? `<h2>주머니</h2><div class="bag">${l.map(k => `<section class="it-${k}"><h3>${ITEMS[k][0]} <small>${ITEMS[k][1]}</small></h3><p class="en">${ITEMS[k][3]}</p>${ITEMS[k][2]()}</section>`).join('')}</div>` : '<h2>주머니</h2><p>아직 비어 있어요. 이야기에서 얻은 물건이 여기에 들어와요.</p>', 'wide')
  }
}
function read(keep = 0) {
  if (!save.run) return location.hash = '#/'
  run = save.run; busy = false; stopVoice(true); alive++
  document.body.className = 'read' + (scene().end ? ' ending' : ''); const v = scene(), L = shown(), old = save.read.includes(run.s)
  const pic = L[0].im || v.img // 줄에 im 이 있으면 그 줄부터 그림이 바뀌어요
  stage.innerHTML = `<div class="blur" style="background-image:url(${img(pic)})"></div><img src="${img(pic)}" alt="" width="1200" height="800" onerror="this.style.visibility='hidden'"><div class="slate"><p>${esc(v.w)}</p><h1>${esc(v.t)}</h1><p class="ko">${esc(v.k)}</p></div>`
  paintBar()
  main.innerHTML = `<article class="page ${v.chat ? 'chat' : ''}"><div id="lines" aria-live="polite"></div><div id="after"></div></article>`
  if (!keep) scrollTo(0, 0)
  run.n = keep || (old ? L.length : 1)
  for (let i = 0; i < run.n; i++) add(L, i, true)
  after(L)
  if (loud() && !keep) { const my = alive; setTimeout(() => my === alive && !voice.on && startVoice(), 700) }
  // 다음 장면 그림을 미리
  for (const o of v.opts) if (o.to) new Image().src = img(D.scenes[o.to].lines[0].im || D.scenes[o.to].img)
  for (const l of L) if (l.im) new Image().src = img(l.im)
}
function add(L, i, quiet) {
  const box = $('#lines'); box.insertAdjacentHTML('beforeend', lineHtml(L[i], L[i - 1]?.w))
  const e = box.lastElementChild
  if (L[i].im) { $('.blur', stage).style.backgroundImage = `url(${img(L[i].im)})`; $('img', stage).src = img(L[i].im) }
  if (/^Click!/.test(L[i].a) && !quiet) { if (loud()) shutter(); stage.classList.remove('flash'); void stage.offsetWidth; stage.classList.add('flash') }
  if (!quiet) { e.classList.add('in'); see(e) }
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const see = e => { const r = e.getBoundingClientRect(), low = innerHeight - 150; if (r.bottom > low) scrollBy({top: r.bottom - low, behavior: calm ? 'auto' : 'smooth'}) }
function after(L = shown()) {
  const box = $('#after'), v = scene()
  if (run.n < L.length) { box.innerHTML = `<button class="next">다음 <span aria-hidden="true">↓</span></button>`; $('.next').onclick = next; return }
  const view = v.view ? `<div class="view">${ITEMS[v.view][2]()}</div>` : ''
  if (v.end) { box.innerHTML = view + `<button class="go wide" id="fin">결말 사진 보기</button>`; $('#fin').onclick = finish; return }
  const O = opts(), solo = O.length === 1
  box.innerHTML = view + (solo ? '' : `<h2 class="ask">${O.some(o => o.no) ? '알맞은 것을 골라요' : '소라는 어떻게 할까요?'}</h2>`) +
    `<div class="opts ${solo ? 'solo' : ''}">${O.map(o => `<button class="opt" data-o="${o.i}"><span>${esc(o.e)}</span><small class="k" ${koOn() ? '' : 'hidden'}>${esc(o.k)}</small></button>`).join('')}</div><p class="fb" role="status"></p>` + (koOn() || solo ? '' : '<button class="hint">선택지 뜻 보기</button>')
  $$('.opt').forEach(b => b.onclick = () => pick(v.opts[b.dataset.o], +b.dataset.o, b))
  const h = $('.hint'); if (h) h.onclick = () => { $$('.opt .k').forEach(k => k.hidden = false); h.remove() }
  if (!save.read.includes(run.s)) { save.read.push(run.s); store() }
}
function next() {
  const L = shown(); if (run.n >= L.length) return
  add(L, run.n++); after(L)
  const e = $('#after'); if (run.n >= L.length) setTimeout(() => { const r = e.getBoundingClientRect(); if (r.top > innerHeight - 260) scrollBy({top: Math.min(r.top - innerHeight * .45, r.bottom - innerHeight + 30), behavior: calm ? 'auto' : 'smooth'}) }, 350)
}
async function pick(o, i, b) {
  if (busy) return
  run.first ??= i
  if (o.no) { b.classList.add('no'); b.disabled = true; $('.fb').innerHTML = `<b>${esc(o.no.e)}</b><br>${esc(o.no.k)}`; see($('.fb')); return }
  busy = true; stopVoice(true); $$('.opt').forEach(x => x.disabled = true); b.classList.add('yes')
  const my = ++alive, t = Date.now()
  if (scene().opts.length > 1 && loud()) await voice.option(ID, run.s, scene().au, run.lv, i)
  await new Promise(r => setTimeout(r, Math.max(0, 450 - (Date.now() - t))))
  if (my !== alive) return
  document.body.classList.add('leave'); await new Promise(r => setTimeout(r, calm ? 0 : 320))
  if (my !== alive) return
  tick(); const fl = [...new Set([...flags(), ...(o.set || [])])]
  run.trail.push({s: run.s, fl: run.fl, i: run.first, to: i}); run.first = null; run.s = o.to; run.fl = fl; run.n = 0; store(); read()
}
/* 읽은 시간: 화면을 보고 있을 때만, 3분 넘게 쉬면 세지 않아요 */
let last = Date.now()
const tick = () => { const n = Date.now(); if (run && !document.hidden) run.secs += Math.min(180, (n - last) / 1000); last = n }
addEventListener('pointerdown', tick); document.addEventListener('visibilitychange', () => last = Date.now())

/* 낱말, 한국어 뜻 */
main.addEventListener('click', e => {
  const w = e.target.closest('.w'), k = e.target.closest('.kb')
  if (k) { const s = $('.k', k.closest('.l')); s.hidden = !s.hidden; return }
  if (!w || !run) return
  const key = w.dataset.w, p = $('#tip'); if (!run.words.includes(key)) { run.words.push(key); store() }
  p.innerHTML = `<b>${esc(key)}</b> ${esc(scene().g[key])}`; p.hidden = false
  const r = w.getBoundingClientRect(); p.style.left = Math.max(10, Math.min(innerWidth - p.offsetWidth - 10, r.left + r.width / 2 - p.offsetWidth / 2)) + 'px'
  p.style.top = (r.top > 90 ? r.top - p.offsetHeight - 8 : r.bottom + 8) + 'px'
})
addEventListener('scroll', () => $('#tip').hidden = true, {passive: true})
document.addEventListener('pointerdown', e => { if (!e.target.closest('.w')) $('#tip').hidden = true })
addEventListener('keydown', e => {
  if (!document.body.classList.contains('read') || $('dialog') || e.target.closest('button,input,textarea,select')) return
  if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') { const n = $('.next'); if (n) { e.preventDefault(); next() } }
})

/* ---------- 듣기: 줄이 소리에 맞춰 나와요 ---------- */
function stopVoice(quiet) { voice.stop(); $$('.l.now').forEach(x => x.classList.remove('now')); const b = $('[data-b=play]'); if (b) { b.textContent = '▶ 듣기'; b.setAttribute('aria-pressed', false) } }
async function startVoice() {
  const L = shown(), au = scene().au, my = alive
  if (!au) return toast('이 장면은 아직 소리가 없어요.')
  const b = $('[data-b=play]'); b.textContent = '■ 멈춤'; b.setAttribute('aria-pressed', true)
  // 화면에 보이는 첫 줄부터 (끝까지 나온 장면은 처음부터)
  let i = run.n < L.length ? Math.max(0, run.n - 1) : 0
  voice.open(ID, run.s, au, run.lv)
  for (; i < L.length; i++) {
    if (my !== alive) return
    if (i >= run.n) { run.n = i; next() }
    const e = $$('.l')[i]; $$('.l.now').forEach(x => x.classList.remove('now')); e.classList.add('now'); see(e)
    if (!await voice.line(au[run.lv][L[i].i])) { if (my === alive) stopVoice(); return }
  }
  stopVoice()
}

/* ---------- 결말 ---------- */
async function finish() {
  tick(); stopVoice(true); const v = scene(), e = v.end, first = !save.ends.includes(e.id)
  if (first) save.ends.push(e.id)
  if (!run.done) {
    run.done = 1
    api.saveRun({id: run.id, story: ID, level: run.lv, ending: e.id, picks: run.trail.filter(t => D.scenes[t.s].opts.length > 1).map(t => [t.s, t.i]), words: run.words.slice(0, 200), secs: Math.round(run.secs)})
      .then(y => y || toast('인터넷이 불안해요. 기록은 이 기기에 두었다가 나중에 보낼게요.'))
  }
  store(); endPage(first)
}
function endPage(first) {
  alive++; document.body.className = 'read ending done'; const v = scene(), e = v.end, my = alive
  const picks = run.trail.filter(t => D.scenes[t.s].opts.length > 1)
  main.innerHTML = `<article class="page fin"><div class="reveal">${endStrip(e.id)}<div><p class="kick">${first ? '새로운 결말을 찾았어요' : '결말'} · ${save.ends.length} / 6</p><h1>${esc(v.t)}</h1><p class="koT">${esc(v.k)}</p><p class="en">${esc(e.e)}</p><p class="koT">${esc(e.k)}</p></div></div>
   <section id="quiz"></section>
   <section id="note"><h2>One Message</h2><p>이 이야기의 보미에게, 또는 소라에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.</p><textarea maxlength="500" rows="3" placeholder="Dear Bomi, ..." aria-label="영어로 한마디">${esc(run.note || '')}</textarea><button class="ghost" id="send">${run.note ? '다시 보내기' : '보내기'}</button></section>
   <section id="words"></section>
   <section><h2>다른 길로 가 보기</h2><p>돌아가고 싶은 순간을 누르면, 그때부터 다시 고를 수 있어요.</p><ol class="trail">${picks.map(t => { const s = D.scenes[t.s], i = run.trail.indexOf(t); return `<li><button data-back="${i}"><small>${esc(s.w.split(' · ')[0])} · ${esc(s.t)}</small><b>${esc(s.opts[t.to].e)}</b><span class="st" data-st="${t.s}.${t.i}"></span></button></li>` }).join('')}</ol></section>
   <div class="row"><button class="go" id="again">처음부터 다시 읽기</button><button class="ghost" id="wall">소라의 벽 보기</button></div></article>`
  scrollTo(0, 0)
  $$('.reveal .f').forEach((f, i) => { f.style.animationDelay = .5 + i * .8 + 's' }); if (!calm && loud()) [0, 1, 2, 3].forEach(i => setTimeout(() => my === alive && shutter(.35), 500 + i * 800))
  quiz(); wordList()
  $('#send').onclick = async () => { const t = $('#note textarea').value.trim(); if (!t) return toast('한 문장이라도 써 보세요.'); run.note = t; store(); toast(await api.updateRun(run.id, {note: t}) ? '보냈어요.' : '인터넷이 연결되면 보낼게요.') }
  $$('[data-back]').forEach(b => b.onclick = () => { const i = +b.dataset.back, t = run.trail[i]; save.run = {...blank(run.lv), s: t.s, fl: t.fl, trail: run.trail.slice(0, i)}; store(); location.hash = '#/read'; read() })
  $('#again').onclick = () => { save.run = blank(run.lv); store(); read() }
  $('#wall').onclick = () => location.hash = '#/'
  api.stats(ID).then(s => { if (my !== alive || (s.people || 0) < 5) return
    $$('[data-st]').forEach(x => { const [sc] = x.dataset.st.split('.'), tot = Object.entries(s.picks).filter(([k]) => k.startsWith(sc + '.')).reduce((n, [, c]) => n + c, 0), c = s.picks[x.dataset.st] || 0; if (tot >= 5) x.textContent = c ? `친구들의 ${Math.round(c * 100 / tot)}%가 처음에 이 길을 골랐어요` : '아직 아무도 고르지 않은 길이에요' }) }).catch(() => {})
}
const rnd = seed => { let h = 0; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 2654435761); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 } }
export const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function quiz() {
  const box = $('#quiz'), r = rnd(run.id)
  if (run.q?.length === 5) { box.innerHTML = `<h2>Story Check</h2><p class="score"><b>${run.q.filter(x => x[1]).length}</b> / 5</p>${run.q.some(x => !x[1]) ? `<h3>다시 볼 문제</h3><ul class="miss">${run.q.filter(x => !x[1]).map(([s]) => { const q = D.scenes[s].q; return `<li><p class="en">${esc(q.q)}</p><p class="en ans">${esc(q.o[0])}</p><p class="koT">${esc(q.k)}</p></li>` }).join('')}</ul>` : '<p>이야기를 아주 꼼꼼하게 읽었어요.</p>'}`; return }
  const seen = [...new Set(run.trail.map(t => t.s))]
  const Q = run.qs ||= [...shuffle(seen, r).sort((a, b) => save.solved.includes(a) - save.solved.includes(b)).slice(0, 4).sort((a, b) => seen.indexOf(a) - seen.indexOf(b)), run.s]
  run.q ||= []
  const show = () => {
    const n = run.q.length, s = Q[n], q = D.scenes[s].q, o = shuffle(q.o, rnd(run.id + s))
    box.innerHTML = `<h2>Story Check <span>${n + 1} / 5</span></h2><p class="en q">${esc(q.q)}</p><div class="opts">${o.map(x => `<button class="opt">${esc(x)}</button>`).join('')}</div><p class="fb" role="status"></p>`
    $$('.opt', box).forEach((b, i) => b.onclick = () => {
      const good = o[i] === q.o[0]; $$('.opt', box).forEach((x, j) => { x.disabled = true; if (o[j] === q.o[0]) x.classList.add('yes') }); if (!good) b.classList.add('no')
      run.q.push([s, good ? 1 : 0]); if (good && !save.solved.includes(s)) save.solved.push(s); store()
      $('.fb', box).innerHTML = `<b>${good ? '맞았어요.' : '아쉬워요.'}</b> ${esc(q.k)}<br><button class="ghost">${run.q.length < 5 ? '다음 문제' : '결과 보기'}</button>`
      $('.fb button', box).onclick = () => { if (run.q.length < 5) show(); else { api.updateRun(run.id, {q_total: 5, q_correct: run.q.filter(x => x[1]).length, q_detail: run.q}); quiz() } }
    })
  }
  show()
}
function wordList() {
  const g = {}; for (const s of [...run.trail.map(t => t.s), run.s]) Object.assign(g, D.scenes[s].g)
  const W = run.words.filter(w => g[w]); $('#words').innerHTML = W.length ? `<h2>눌러 본 말 <span>${W.length}</span></h2><dl>${W.map(w => `<div><dt>${esc(w)}</dt><dd>${esc(g[w])}</dd></div>`).join('')}</dl>` : ''
}

/* ---------- 길 찾기 ---------- */
async function route() {
  const h = location.hash
  if (!api.user()) return home()
  if (h === '#/read') { if (!save.run) return location.hash = '#/'; run = save.run; return run.done ? endPage(false) : read() }
  if (h === '#/teacher' && api.user().isAdmin) { alive++; voice.stop(); document.body.className = 'teach'; stage.innerHTML = bar.innerHTML = ''; const m = await import('./teacher.js?v=1'); return m.teacher(main, D).catch(fail) }
  home()
}
async function boot() {
  try {
    if (!D) D = await api.story(ID)
    if (api.user() === null) await api.restore()
    if (api.user()) { save = {ends: [], read: [], solved: [], ...await api.loadSave(ID)}; if (save.run && !D.scenes[save.run.s]) save.run = null }
    await route()
  } catch (e) { fail(e) }
}
addEventListener('hashchange', () => route())
boot()
