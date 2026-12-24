/* 소리: 장면마다 mp3 하나, 줄마다 [시작, 끝] 초. 사진기 소리는 브라우저가 만들어요 */
export class Voice {
  a = new Audio(); on = false; token = 0
  open(id, s, au, lv) {
    this.stop(); this.on = true; const src = `audio/${id}/${lv}/${s}.mp3?v=${au.v}`
    if (!this.a.src.endsWith(src)) this.a.src = src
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
