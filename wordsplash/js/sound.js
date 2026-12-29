/* MY Word Splash · 소리 (모두 그 자리에서 만들어요. 소리 파일 없음) */
const board = location.pathname.endsWith('teacher.html'), key = board ? 'ws.board.' : 'ws.hand.'
let ctx, noise, mode = 'off', beat = 0, fast = false, timer
export const enabled = k => (localStorage.getItem(key + k) ?? (k === 'music' && !board ? '0' : '1')) !== '0'
export function toggle(k) { localStorage.setItem(key + k, enabled(k) ? '0' : '1'); if (k === 'voice') window.speechSynthesis?.cancel(); if (k === 'music') run() }
function unlock() {
  if (!window.AudioContext) return
  if (!ctx) { ctx = new AudioContext(); noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .4), ctx.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; run() }
  if (ctx.state === 'suspended') ctx.resume()
}
for (const t of ['pointerdown', 'keydown']) addEventListener(t, unlock, {capture: true})
function tone(f, len, vol, type = 'sine', delay = 0, to = 0, cut = 0) {
  if (!ctx || ctx.state !== 'running') return
  const at = ctx.currentTime + delay, g = ctx.createGain(), o = f ? ctx.createOscillator() : ctx.createBufferSource()
  if (f) { o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len) } else o.buffer = noise
  g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol * (board ? 1 : .35), at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + len)
  let end = g; if (cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(cut, at); l.frequency.exponentialRampToValueAtTime(180, at + len); g.connect(l); end = l }
  o.connect(g); end.connect(ctx.destination); o.start(at); o.stop(at + len + .03)
}
const run2 = (l, step = .09, len = .34, vol = .11, type = 'triangle') => l.forEach((f, i) => tone(f, len, vol, type, i * step))
export function sound(n) {
  if (!enabled('fx') || !ctx) return
  if (n === 'tap') return tone(620, .07, .06, 'sine', 0, 880)
  if (n === 'cell') return tone(480 + Math.random() * 90, .045, .04, 'sine', 0, 700)
  if (n === 'wrong') return tone(210, .24, .12, 'triangle', 0, 95)
  if (n === 'tick') return tone(760, .13, .1)
  if (n === 'splash') { tone(0, .34, .34, '', 0, 0, 2600); tone(330, .22, .12, 'sine', .01, 90); tone(520, .12, .06, 'sine', .1, 900); return }
  if (n === 'mine') { sound('splash'); return run2([659, 784, 1047, 1319], .075) }
  if (n === 'gold') { sound('splash'); return run2([784, 988, 1175, 1568, 1976], .07, .4, .12) }
  if (n === 'also') return run2([784, 1047], .08, .26, .09)
  if (n === 'go') return run2([523, 523, 784, 1047], .11, .3, .13, 'square')
  if (n === 'end') return run2([1047, 784, 659, 523], .14, .4)
  if (n === 'done') return run2([523, 659, 784, 1047, 784, 1047, 1319], .085, .4, .12)
  if (n === 'award') return run2([392, 523, 659, 784, 659, 784, 1047, 1568], .1, .5, .12)
}
export function speak(w, force = false) {
  if (!window.speechSynthesis || (!force && !enabled('voice'))) return
  const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u)
}
/** 배경 음악: 'lobby' 느긋하게 · 'play' 통통 · 'off'. rush 면 빨라져요 */
export function music(m, rush = false) { if (m === mode && rush === fast) return; mode = m; fast = rush; run() }
function run() {
  clearTimeout(timer); if (!ctx || !enabled('music') || mode === 'off') return
  const n = beat++ % 32, bar = n >> 3, root = [196, 146.83, 164.81, 220][bar], tune = mode === 'lobby' ? [0, null, 7, null, 12, null, 9, 7] : [12, 7, null, 16, 12, null, 19, 7], t = tune[n % 8]
  if (n % 4 === 0) tone(root / 2, .3, .07, 'triangle'); if (n % 4 === 2) tone(0, .05, .02, '', 0, 0, 6000)
  if (t != null) tone(root * 2 ** (t / 12), .2, .026, mode === 'lobby' ? 'sine' : 'triangle')
  timer = setTimeout(run, fast ? 105 : mode === 'lobby' ? 235 : 160)
}
