import * as api from './api.js?v=5'
import {Voice, shutter, knock, sol} from './voice.js?v=5'
import {STORIES, strip} from './stories.js?v=5'
import {ready as cloudReady} from './drive.js?v=5'

export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)]
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c])
export const LV = {a: ['쉬운 영어', 'A2'], b: ['풍부한 영어', 'B1']}
const main = $('#main'), stage = $('#stage'), bar = $('#rbar')
let ID, S, D, save, run, voice = new Voice(), alive = 0, busy      // ID·S 지금 이야기, D 그 이야기의 장면, save 그 이야기에서 읽던 자리
voice.fail = () => toast('소리를 가져오지 못했어요. 글로 계속 읽을 수 있어요.')
const saves = {}, texts = {}, img = n => S.url(n), total = () => Object.keys(S.ends).length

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
const items = () => { const l = []; for (const t of [...run.trail.map(t => t.s), run.s]) { const it = D.scenes[t].item; if (it) for (const k of it.split(' ')) if (!l.includes(k)) l.push(k) } return l }

/* ---------- 주머니 ---------- */
export const endStrip = e => { const v = Object.values(D.scenes).find(s => s.end?.id === e); return strip(v.end.strip.map(S.one), esc(v.t)) }

/* ---------- 원작 견주기 (문학 작품 이야기에만) ---------- */
const novel = e => e.oe ? `<section class="novel"><h2>${S.book.end === e.id ? '작가가 쓴 결말이에요' : '원작과 견주어 보기'}</h2><p class="en">${esc(e.oe)}</p><p class="koT">${esc(e.ok)}</p><p class="src">원작 ${esc(S.book.t)}, ${esc(S.book.en)} (${S.book.y})</p></section>` : ''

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
function shelf() {
  document.body.className = 'home shelf'; delete document.documentElement.dataset.story; stage.innerHTML = bar.innerHTML = ''; voice.stop(); alive++
  const u = api.user()
  main.innerHTML = `<section class="books"><div class="books-h"><h1>어떤 이야기를 읽을까요?</h1><p class="ko">내가 고른 말이 결말을 바꿔요.<br>이야기마다 결말은 여섯 가지예요.</p>${u ? '' : `<div id="gbtn"></div><p class="why">${esc(api.deniedReason())}</p>`}</div>
   ${[['', x => !x.book], ['문학 작품 속으로', x => x.book]].map(([h, f]) => { const L = Object.values(STORIES).filter(f); return L.length ? `${h ? `<div class="books-h shelf2"><h2>${h}</h2><p class="ko">작가가 쓴 결말도, 작가가 쓰지 않은 결말도 있어요.<br>내가 찾은 결말을 원작과 견주어 보세요.</p></div>` : ''}<div class="posters n${L.length}">${L.map(x => { const s = saves[x.id], n = s?.ends.length || 0, all = Object.keys(x.ends).length, on = s?.run && !s.run.done && s.run.trail.length
    return `<a class="poster" href="#/${x.id}" style="background-image:url(${x.url('cover')})"><span class="poster-t"><b>${esc(x.t)}</b><i>${esc(x.k)}</i></span><span class="poster-b"><i>${esc(x.tag)}</i>${u ? `<span class="got" role="img" aria-label="찾은 결말 ${n}개, 모두 ${all}개">${Array.from({length: all}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><em>${on ? '읽던 자리가 있어요' : n === all ? '모든 결말을 찾았어요' : n ? `결말 ${n}개를 찾았어요` : '아직 읽지 않았어요'}</em>` : ''}</span></a>` }).join('')}</div>` : '' }).join('')}</section>${foot(u)}`
  wire(u)
}
const foot = u => u ? `<footer class="foot"><a href="guide.html">사용 방법</a>${u.isAdmin ? '<a href="#/teacher">교사 화면</a>' : ''}<button data-go="out">로그아웃</button></footer>` : `<footer class="foot"><a href="guide.html">사용 방법</a><a href="../privacy.html">개인정보처리방침</a></footer>`
function wire(u) {
  if (!u) api.loginButton($('#gbtn'), async m => { if (m) await boot(); else route() })
  const o = $('[data-go=out]'); if (o) o.onclick = async () => { await api.logout(); for (const k in saves) delete saves[k]; save = run = null; location.hash = '#/'; shelf() }
}
function home() {
  document.body.className = 'home'; stage.innerHTML = bar.innerHTML = ''; voice.stop(); alive++
  const u = api.user(), got = save?.ends || [], going = save?.run && save.run.trail.length, E = Object.keys(S.ends)
  main.innerHTML = `<section class="hero" style="background-image:url(${img('cover')})"><canvas id="snow" aria-hidden="true"></canvas>
   <div class="hero-t"><h1>${esc(S.t)}</h1><p class="ko">${esc(S.k)}</p>${S.book ? `<p class="from">원작 ${esc(S.book.t)}<br>${esc(S.book.by)}, ${S.book.y}</p>` : ''}</div>
   <div class="hero-b">${!u ? `<p class="lead">${S.lead}</p><div id="gbtn"></div><p class="why">${esc(api.deniedReason())}</p>`
    : `<div class="lv" role="radiogroup" aria-label="영어 수준">${Object.entries(LV).map(([k, [t, c]]) => `<button role="radio" aria-checked="${(save.lv || 'a') === k}" data-lv="${k}"><b>${t}</b><span>${c}</span></button>`).join('')}</div>
      ${going ? `<button class="go" data-go="on">이어서 읽기 <small>${esc(D.scenes[save.run.s].t)}</small></button><button class="ghost" data-go="new">처음부터 새로</button>` : `<button class="go" data-go="new">${got.length === E.length ? '처음부터 다시 읽기' : got.length ? '다른 결말 찾으러 가기' : '이야기 시작하기'}</button>`}`}
    <a class="other" href="#/">다른 이야기 고르기</a></div></section>
  ${u ? `<section class="wall"><h2>${S.wall} <span>${got.length} / ${E.length}</span></h2><p>${S.wallP}</p>
   <div class="line">${E.map((e, i) => `<button class="hang" style="--r:${[-3, 2, -1.5, 3, -2, 1.5][i % 6]}deg" data-end="${e}" aria-label="${got.includes(e) ? esc(S.ends[e]) : '아직 못 찾은 결말'}">${got.includes(e) ? endStrip(e) : strip([0, 0, 0, 0].map(() => '<i class="f empty"></i>'), '?')}</button>`).join('')}</div></section>` : ''}${foot(u)}`
  sky($('#snow'), S.sky); wire(u)
  $$('[data-lv]').forEach(b => b.onclick = () => { save.lv = b.dataset.lv; if (save.run) save.run.lv = save.lv; store(); $$('[data-lv]').forEach(x => x.setAttribute('aria-checked', x === b)) })
  $$('[data-go=on],[data-go=new]').forEach(b => b.onclick = () => { if (b.dataset.go === 'new') { save.run = blank(save.lv || 'a'); store() } location.hash = '#/read' })
  $$('[data-end]').forEach(b => b.onclick = () => {
    const e = b.dataset.end, v = Object.values(D.scenes).find(s => s.end?.id === e)
    got.includes(e) ? modal(`<div class="two">${endStrip(e)}<div><h2>${esc(v.t)}</h2><p class="koT">${esc(v.k)}</p><p class="en">${esc(v.end.e)}</p><p class="koT">${esc(v.end.k)}</p></div></div>${novel(v.end)}`)
      : modal(`<h2>아직 못 찾은 결말</h2><p class="en">${esc(v.end.he)}</p><p class="koT">${esc(v.end.hk)}</p>`)
  })
}
function sky(c, kind) {
  if (!c || matchMedia('(prefers-reduced-motion:reduce)').matches) return
  const x = c.getContext('2d'); let P = [], W, H
  const size = () => { W = c.width = c.clientWidth; H = c.height = c.clientHeight; P = kind === 'rain' ? Array.from({length: Math.min(110, W / 9)}, () => ({x: Math.random() * W, y: Math.random() * H, r: 9 + Math.random() * 16, v: 9 + Math.random() * 7})) : Array.from({length: Math.min(70, W / 14)}, () => ({x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 2, v: .25 + Math.random() * .6, p: Math.random() * 7})) }
  size(); addEventListener('resize', size)
  const f = t => { if (!c.isConnected) return removeEventListener('resize', size); x.clearRect(0, 0, W, H); x.fillStyle = 'rgba(255,248,232,.75)'
    if (kind === 'rain') { x.strokeStyle = 'rgba(200,222,226,.3)'; x.beginPath(); for (const p of P) { p.y += p.v; p.x -= p.v * .12; if (p.y > H) { p.y = -20; p.x = Math.random() * W * 1.1 } x.moveTo(p.x, p.y); x.lineTo(p.x - p.r * .12, p.y + p.r) } x.stroke(); return requestAnimationFrame(f) }
    if (kind === 'bubble') { x.strokeStyle = 'rgba(214,245,240,.55)'; x.lineWidth = 1; for (const p of P) { p.y -= p.v * (1 + p.r * .5); p.x += Math.sin(t / 700 + p.p) * .35; if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W } x.beginPath(); x.arc(p.x, p.y, p.r * 1.9, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(p.x - p.r * .6, p.y - p.r * .6, p.r * .4, 0, 7); x.fill() } return requestAnimationFrame(f) }
    if (kind === 'seed') { x.strokeStyle = 'rgba(255,253,240,.6)'; x.lineWidth = .8; for (const p of P) { p.x += p.v * 1.1; p.y += Math.sin(t / 1100 + p.p) * .35 - .06; if (p.x > W + 8) { p.x = -8; p.y = Math.random() * H } if (p.y < -8) p.y = H; x.beginPath(); for (let a = -2; a < 3; a++) { x.moveTo(p.x, p.y); x.lineTo(p.x + Math.sin(a * .5) * p.r * 2.6, p.y - Math.cos(a * .5) * p.r * 2.6) } x.moveTo(p.x, p.y); x.lineTo(p.x, p.y + p.r * 2.4); x.stroke() } return requestAnimationFrame(f) }
    if (kind === 'ember') { for (const p of P) { p.y -= p.v * 1.5; p.x += Math.sin(t / 900 + p.p) * .5; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W } x.fillStyle = `rgba(255,${150 + p.r * 30 | 0},80,${Math.min(.85, p.y / H + .1)})`; x.beginPath(); x.arc(p.x, p.y, p.r * .8, 0, 7); x.fill() } return requestAnimationFrame(f) }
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
const face = ([n, i]) => i == null ? `<i class="face none" aria-hidden="true">${n[0]}</i>` : `<i class="face" aria-hidden="true" style="background-image:url(${img('faces')});background-size:${S.faces * 100}% 100%;background-position:${i * 100 / (S.faces - 1)}% 0"></i>`
function lineHtml(x, prev, chat) {
  const t = glossed(text(x), scene().g), ko = `<span class="k" ${koOn() ? '' : 'hidden'}>${esc(x.k)}</span>`, who = S.who[x.w]
  const tools = `<button class="kb" aria-label="한국어 뜻 보기">가</button>`
  if (x.w === 'X' || x.w === 'P') return `<div class="l plate ${x.w === 'P' ? 'pur' : ''}" data-i="${x.i}"><p>${t}</p>${ko}${tools}</div>`
  if (x.w === 'A' && !who) return `<div class="l tannoy" data-i="${x.i}"><p>${t}</p>${ko}${tools}</div>`
  if (['me', 'b', 'v', 'q'].includes(x.w)) return `<div class="l msg ${x.w === 'me' ? 'mine' : ''}" data-i="${x.i}">${x.w !== 'me' && prev !== x.w ? `<b>${who[0]}</b>` : ''}<p>${t}</p>${ko}${tools}</div>`
  if (who) return `<div class="l say ${prev === x.w ? 'same' : ''}" data-i="${x.i}">${face(who)}<div><b>${who[0]}</b><p>${t}</p>${ko}</div>${tools}</div>`
  return `<div class="l nar" data-i="${x.i}"><p>${t}</p>${ko}${tools}</div>`
}
function paintBar() {
  const at = S.at(scene().w, !!scene().end, run.trail.map(t => D.scenes[t.s].w))
  bar.innerHTML = `<button data-b="home" aria-label="첫 화면으로">←</button><ol aria-label="이야기 속 시간">${S.steps.map((d, k) => `<li class="${k === at ? 'on' : k < at ? 'past' : ''}">${d}</li>`).join('')}</ol>
   <button data-b="play" aria-pressed="false" title="소리로 듣기">▶ 듣기</button><button data-b="ko" aria-pressed="${koOn()}" title="한국어 뜻 함께 보기">가</button><button data-b="lv" title="영어 수준 바꾸기">${LV[run.lv][1]}</button><button data-b="bag" title="주머니">주머니<sup>${items().length || ''}</sup></button>`
  bar.onclick = e => { const b = e.target.closest('[data-b]')?.dataset.b; if (b) BAR[b]() }
}
const BAR = {
  home() { location.hash = '#/' + ID },
  ko() { api.pref.set('ko', !koOn()); $('[data-b=ko]').setAttribute('aria-pressed', koOn()); $$('.k').forEach(k => k.hidden = !koOn()) },
  lv() { run.lv = save.lv = run.lv === 'a' ? 'b' : 'a'; store(); toast(`${LV[run.lv][0]} (${LV[run.lv][1]})로 바꿨어요`); const n = $$('.l').length; read(n) },
  play() { const on = !voice.on; api.pref.set('auto', on); on ? startVoice() : stopVoice() },
  bag() {
    const l = items()
    modal(l.length ? `<h2>주머니</h2><div class="bag">${l.map(k => `<section class="it-${k}"><h3>${S.items[k][0]} <small>${S.items[k][1]}</small></h3><p class="en">${S.items[k][3]}</p>${S.items[k][2]()}</section>`).join('')}</div>` : '<h2>주머니</h2><p>아직 비어 있어요. 이야기에서 얻은 물건이 여기에 들어와요.</p>', 'wide')
  }
}
function read(keep = 0) {
  if (!save.run) return location.hash = '#/' + ID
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
  if (S.fx?.test(L[i].a) && !quiet && loud()) knock()
  if (!quiet) { e.classList.add('in'); see(e) }
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
const see = e => { const r = e.getBoundingClientRect(), low = innerHeight - 150; if (r.bottom > low) scrollBy({top: r.bottom - low, behavior: calm ? 'auto' : 'smooth'}) }
function after(L = shown()) {
  const box = $('#after'), v = scene()
  if (run.n < L.length) { box.innerHTML = `<button class="next">다음 <span aria-hidden="true">↓</span></button>`; $('.next').onclick = next; return }
  const view = v.view ? `<div class="view">${S.items[v.view][2]()}</div>` : ''
  if (v.end) { box.innerHTML = view + `<button class="go wide" id="fin">결말 사진 보기</button>`; $('#fin').onclick = finish; return }
  const O = opts(), solo = O.length === 1
  box.innerHTML = view + (solo ? '' : `<h2 class="ask">${O.some(o => o.no) ? '알맞은 것을 골라요' : S.ask}</h2>`) +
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
  if (/^\(Knock/.test(o.e) && loud()) knock()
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
  if (!au || au.g && !cloudReady()) return toast('이 장면은 아직 소리가 없어요.')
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
  main.innerHTML = `<article class="page fin"><div class="reveal">${endStrip(e.id)}<div><p class="kick">${S.book ? S.book.end === e.id ? '작가가 쓴 결말' : '내가 찾아낸 결말' : first ? '새로운 결말을 찾았어요' : '결말'} · ${save.ends.length} / ${total()}</p><h1>${esc(v.t)}</h1><p class="koT">${esc(v.k)}</p><p class="en">${esc(e.e)}</p><p class="koT">${esc(e.k)}</p></div></div>
   ${novel(e)}
   <section id="quiz"></section>
   <section id="note"><h2>One Message</h2><p>${S.note[0]}</p><textarea maxlength="500" rows="3" placeholder="${S.note[1]}" aria-label="영어로 한마디">${esc(run.note || '')}</textarea><button class="ghost" id="send">${run.note ? '다시 보내기' : '보내기'}</button></section>
   <section id="words"></section>
   <section><h2>다른 길로 가 보기</h2><p>돌아가고 싶은 순간을 누르면, 그때부터 다시 고를 수 있어요.</p><ol class="trail">${picks.map(t => { const s = D.scenes[t.s], i = run.trail.indexOf(t); return `<li><button data-back="${i}"><small>${esc(s.w.split(' · ')[0])} · ${esc(s.t)}</small><b>${esc(s.opts[t.to].e)}</b><span class="st" data-st="${t.s}.${t.i}"></span></button></li>` }).join('')}</ol></section>
   <div class="row"><button class="go" id="again">처음부터 다시 읽기</button><button class="ghost" id="wall">${S.wall} 보기</button><a class="ghost" href="#/">다른 이야기 고르기</a></div></article>`
  scrollTo(0, 0)
  $$('.reveal .f').forEach((f, i) => { f.style.animationDelay = .5 + i * .8 + 's' }); if (!calm && loud()) [0, 1, 2, 3].forEach(i => setTimeout(() => my === alive && shutter(.35), 500 + i * 800))
  quiz(); wordList()
  $('#send').onclick = async () => { const t = $('#note textarea').value.trim(); if (!t) return toast('한 문장이라도 써 보세요.'); run.note = t; store(); toast(await api.updateRun(run.id, {note: t}) ? '보냈어요.' : '인터넷이 연결되면 보낼게요.') }
  $$('[data-back]').forEach(b => b.onclick = () => { const i = +b.dataset.back, t = run.trail[i]; save.run = {...blank(run.lv), s: t.s, fl: t.fl, trail: run.trail.slice(0, i)}; store(); location.hash = '#/read'; read() })
  $('#again').onclick = () => { save.run = blank(run.lv); store(); read() }
  $('#wall').onclick = () => location.hash = '#/' + ID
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
/** 이야기 하나를 펴요 (글은 처음 펼 때만 내려받아요) */
export async function open(id) {
  const d = texts[id] ||= await api.story(id)
  ID = id; S = STORIES[id]; D = d; document.documentElement.dataset.story = id; api.pref.set('story', id)
  save = api.user() ? saves[id] : null; if (save?.run && !D.scenes[save.run.s]) save.run = null
  return {S, D}
}
async function route() {
  const h = location.hash.slice(2), u = api.user()
  try {
    if (STORIES[h]) { await open(h); return home() }
    const now = STORIES[api.pref.get('story', '')] ? api.pref.get('story', '') : Object.keys(STORIES)[0]
    if (h === 'read' && u) { await open(now); if (!save.run) return location.hash = '#/' + ID; run = save.run; return run.done ? endPage(false) : read() }
    if (h === 'teacher' && u?.isAdmin) { await open(now); alive++; voice.stop(); document.body.className = 'teach'; stage.innerHTML = bar.innerHTML = ''; const m = await import('./teacher.js?v=5'); return await m.teacher(main) }
    shelf()
  } catch (e) { fail(e) }
}
async function boot() {
  try {
    if (api.user() === null) await api.restore()
    if (api.user()) {
      await Promise.all(Object.keys(STORIES).map(async id => { saves[id] = {ends: [], read: [], solved: [], ...await api.loadSave(id)} }))
      const lv = Object.values(saves).find(s => s.lv)?.lv; if (lv) for (const s of Object.values(saves)) s.lv ||= lv
    }
    await route()
  } catch (e) { fail(e) }
}
document.addEventListener('click', e => { if (e.target.closest('[data-snd]')) sol() })
addEventListener('hashchange', () => route())
boot()
