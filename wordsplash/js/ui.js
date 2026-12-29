/* MY Word Splash · 화면 공통 부품 (Claude, 2026-12-29) */
import {faceEl, bodyEl} from './avatar.js?v=2'
import {PAINTS, TEAM_ICONS, paintOf} from './rules.js?v=2'
import {toggle, enabled} from './sound.js?v=2'
export const main = document.querySelector('main'), query = new URLSearchParams(location.search)
export const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches
export function el(tag, cls = '', ...kids) {
  const e = document.createElement(tag); if (cls) e.className = cls
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c)))
  return e
}
export const div = (cls, ...kids) => el('div', cls, ...kids)
export function btn(t, f, c = '') { const e = el('button', c, t); e.type = 'button'; e.onclick = f; return e }
export function link(t, url, c = '') { const a = el('a', 'btn ' + c, t); a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a }
export const put = (e, t) => { if (e.textContent !== String(t)) e.textContent = t }
export const time = ms => { if (ms == null) return '∞'; const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
export function audioBtn(type = 'fx') {
  const label = () => ({fx: '효과음', music: '음악', voice: '발음'}[type] + (enabled(type) ? ' 켬' : ' 끔'))
  const b = btn(label(), () => { toggle(type); b.textContent = label() }, 'small ghost'); return b
}
export function pop(...kids) {
  const d = el('dialog', '', btn('✕', () => d.close(), 'close'), ...kids); d.querySelector('.close').setAttribute('aria-label', '닫기')
  d.onclose = () => d.remove(); d.onclick = e => { if (e.target === d) d.close() }; document.body.append(d); d.showModal(); return d
}
export function note(t) { document.querySelector('.toast')?.remove(); const e = div('toast', t); e.role = 'status'; document.body.append(e); setTimeout(() => e.remove(), 2800) }
addEventListener('unhandledrejection', e => note(e.reason?.message || '연결을 확인해 주세요.'))
// 주인공 그림: img/<이름>-idle·think·happy·wow.webp. 바꿀 때는 여기 이름과 splash.css의 첫 화면 그림(title-<이름>.webp, <이름>-idle.webp)을 함께 바꿔요. 처음 캐릭터 'pico'의 그림도 남아 있어요
export const HERO = 'student'
export const pico = (mood = 'idle', cls = '') => { const i = new Image(); i.src = `img/${HERO}-${mood}.webp`; i.alt = ''; i.className = 'pico ' + cls; i.onerror = () => i.remove(); return i }
export const scenery = k => { document.body.dataset.scene = k }

/* ---------- 점수 ---------- */
export const sc = (s, uid) => s.scores[uid] || [0, 0, 0, 0] // [이 판, 찾은 수, 덤, 총점]
const val = (s, uid, all) => { const x = sc(s, uid); return all ? [x[3], 0] : [x[0], x[1]] }
export const ranked = (s, ps, all = false) => [...ps].sort((a, b) => { const x = val(s, a.uid, all), y = val(s, b.uid, all); return y[0] - x[0] || y[1] - x[1] })
export const place = (s, ps, uid, all = false) => { const m = val(s, uid, all); return 1 + ps.filter(p => { const x = val(s, p.uid, all); return x[0] > m[0] || (x[0] === m[0] && x[1] > m[1]) }).length }
export const teamName = (s, i) => TEAM_ICONS[i] + ' ' + (s.teams[i]?.name || (i + 1) + '팀')
export const colorOf = (s, p) => paintOf(p, s.mode === 'team')
export const teamColor = i => PAINTS[i]
/** 연하게 (글자가 잘 보이게 흰색을 섞은 물감) */
export const soft = (c, k = 58) => `color-mix(in srgb, ${c} ${k}%, white)`

/* ---------- 이름 (전자칠판에서 무엇을 보여 줄지는 교사 화면이 정해요) ---------- */
export const labels = () => JSON.parse(localStorage.getItem('ws.labels') || '["nick"]')
export const display = p => (p && labels().map(k => p[k]).filter(Boolean).join(' ')) || p?.nick || '학생'

/* ---------- 꾸미기 ---------- */
export function body(p, size = 112) { const e = div('hero', faceEl(p, size)); bodyEl(p).then(c => { if (c) e.replaceChildren(c) }); return e }
const rnd = (a, b) => a + Math.random() * (b - a)
/** 물감 방울 하나의 SVG 길 (가운데 0,0 · 반지름 약 1) */
export function blob(n = 11, spike = .55) {
  const pts = Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, r = i % 2 ? rnd(.62, .8) : rnd(.85, 1 + spike); return [Math.cos(a) * r, Math.sin(a) * r] })
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], f = p => p.map(v => v.toFixed(3)).join(' ')
  let d = 'M' + f(mid(pts[n - 1], pts[0])); pts.forEach((p, i) => { d += 'Q' + f(p) + ' ' + f(mid(p, pts[(i + 1) % n])) }); return d + 'Z'
}
/** 화면 전체에 물감 폭죽 */
export function fireworks(big = false, colors = PAINTS) {
  if (!motion()) return
  document.querySelector('.burst')?.remove()
  const c = el('canvas', 'burst'), g = c.getContext('2d'), w = c.width = innerWidth, h = c.height = innerHeight; document.body.append(c)
  const dots = Array.from({length: big ? 150 : 46}, () => ({x: w * (big ? Math.random() < .5 ? .12 : .88 : .5), y: h * (big ? .75 : .62), a: rnd(-2.6, -.5), v: rnd(.45, 1.35) * h * (big ? 1.35 : .9), r: rnd(4, big ? 17 : 11), c: colors[Math.floor(Math.random() * colors.length)]}))
  const t0 = performance.now()
  const frame = t => {
    const k = (t - t0) / 1000; g.clearRect(0, 0, w, h); let on = false
    for (const d of dots) { const y = d.y + Math.sin(d.a) * d.v * k + 1.05 * h * k * k, x = d.x + Math.cos(d.a) * d.v * k; if (y < h + 30) on = true; g.fillStyle = d.c; g.beginPath(); g.ellipse(x, y, d.r, d.r * 1.25, 0, 0, 7); g.fill() }
    if (on && k < 3.2) requestAnimationFrame(frame); else c.remove()
  }
  requestAnimationFrame(frame)
}
export function clockwork(f, ms = 120) { const t = setInterval(f, ms); f(); return () => clearInterval(t) }
export function speakBtn(w, speak) { const b = btn('🔊', e => { e.stopPropagation(); speak(w, true) }, 'say'); b.setAttribute('aria-label', w + ' 발음 듣기'); return b }
