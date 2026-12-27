/* 소리: 장면마다 mp3 하나, 줄마다 [시작, 끝] 초. 사진기 소리는 브라우저가 만들어요 */
import {sound} from './drive.js?v=5'
export class Voice {
  a = new Audio(); on = false; token = 0
  open(id, s, au, lv) {
    this.stop(); this.on = true
    if (au.g) return this.cloud(au.g[lv === 'a' ? 0 : 1])
    this.id = null; const src = `audio/${id}/${lv}/${s}.mp3?v=${au.v}`
    if (!this.a.src.endsWith(src)) this.a.src = src
  }
  /** 드라이브에 있는 소리: 먼저 받아서 틀어요. 못 받으면 fail() */
  async cloud(id) {
    if (this.id === id) return
    const a = this.a, my = this.token; this.id = null; a.removeAttribute('src'); a.load()
    try { const u = await sound(id); if (my === this.token) { a.src = u; this.id = id } } catch (e) { console.warn(e); if (my === this.token) { this.end?.(false); this.fail?.() } }
  }
  stop() { this.token++; this.on = false; this.a.pause(); this.end?.(false); this.end = null }
  /** 한 조각을 틀고, 끝까지 나오면 true */
  line([t0, t1]) {
    const a = this.a, my = this.token
    return new Promise(res => {
      let tm; const done = v => { clearInterval(tm); this.end = null; res(v) }
      this.end = done
      const go = () => {
        if (my !== this.token) return
        if (Math.abs(a.currentTime - t0) > .25) a.currentTime = t0          // 이어지는 줄이면 끊지 않고 그대로
        a.play().catch(() => done(false))
        const start = Date.now()
        tm = setInterval(() => { if (a.currentTime >= t1 || a.ended) done(true); else if (a.error || (Date.now() - start > 9000 && a.currentTime < t0 + .05)) done(false) }, 40)
      }
      a.readyState >= 1 ? go() : a.addEventListener('loadedmetadata', go, {once: true}); a.onerror = () => done(false)
    })
  }
  async option(id, s, au, lv, i) {
    if (!au?.o?.[i]) return
    this.open(id, s, au, lv)
    await Promise.race([this.line(au[lv === 'a' ? 'o' : 'p'][i]), new Promise(r => setTimeout(r, 9000))]); this.stop()
  }
}
let ac
export function shutter(vol = .5) {
  try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume()
    for (const [t, d, f] of [[0, .035, 3200], [.075, .05, 1900]]) {
      const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3
      const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = vol
      s.connect(q).connect(g).connect(ac.destination); s.start(ac.currentTime + t)
    }
  } catch {}
}
const ctx = () => { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return ac }
/** 똑, 똑, 똑 */
export function knock(vol = .7) {
  try {
    const c = ctx()
    for (const i of [0, 1, 2]) {
      const t = c.currentTime + .05 + i * .42, o = c.createOscillator(), g = c.createGain()
      o.type = 'triangle'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(85, t + .07)
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .13); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .15)
    }
  } catch {}
}
/** 솔(G4)을 세 번 */
export function sol(vol = .3) {
  try {
    const c = ctx()
    for (const i of [0, 1, 2]) for (const [k, a] of [[1, 1], [2, .42], [3, .18], [4, .08]]) {
      const t = c.currentTime + .05 + i * .72, o = c.createOscillator(), g = c.createGain()
      o.frequency.value = 392 * k; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + 1.5 / k ** .5)
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 1.6)
    }
  } catch {}
}
