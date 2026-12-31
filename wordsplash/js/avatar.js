/* MY Word Splash · MY Planet 캐릭터 (Claude). 얼굴은 mv-face(가벼움), 온몸은 planet/dress.js + parts2.json(7MB라 전자칠판·시상대에서만) */
const ANIMALS = ['🐭', '🐮', '🐯', '🐰', '🐲', '🐍', '🐴', '🐑', '🐵', '🐔', '🐶', '🐷']
const COLORS = ['#ff8fb1', '#ffb36b', '#ffe066', '#8fe388', '#6bd6ff', '#9db2ff', '#c79bff', '#ff9de2']
const hash = s => [...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
/** 동그란 얼굴. p = {uid, av} (av 없으면 기본 교복 아바타, 얼굴 도구를 못 받았으면 동물 그림) */
export function faceEl(p, size = 48) {
  const look = p && window.mvFace && (window.mvFace.code(p.av) || window.mvFace.basic)
  if (look) { const e = document.createElement('mv-face'); e.setAttribute('look', look); e.setAttribute('size', size); return e }
  const e = document.createElement('span'), h = hash(p?.uid)
  e.className = 'face-animal'; e.textContent = ANIMALS[h % 12]; e.setAttribute('aria-hidden', 'true')
  e.style.cssText = `display:inline-grid;place-items:center;flex:none;width:${size}px;height:${size}px;border-radius:50%;font-size:${Math.round(size * .58)}px;line-height:1;background:${COLORS[(h >>> 4) % 8]}`
  return e
}
let engine
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s) })
/** 전자칠판에서 미리 불러 두면 첫 우승자가 바로 나와요 */
export function warmBody() {
  return engine ||= (async () => {
    await script(new URL('../../planet/dress.js?v=18', import.meta.url).href)
    await window.eval('loadParts')(new URL('../../planet/parts2.json?v=18', import.meta.url).href)
    return window.eval('({render, cleanLook})')
  })().catch(e => { console.warn(e); engine = null; return null })
}
const bodies = new Map()
/** 온몸 그림(canvas, 투명 배경, 가로:세로 약 1:2.2). av 가 없으면 기본 교복 아바타. 못 불러오면 null → 얼굴을 크게 보여 주세요. CSS height 로 크기를 정해요 */
export async function bodyEl(p) {
  if (!p) return null
  const key = JSON.stringify(p.av || null), E = await warmBody(); if (!E) return null
  try {
    if (!bodies.has(key)) { const l = E.cleanLook(p.av); bodies.set(key, E.render(l.chr, null, l.wear, .7)) }
    const src = bodies.get(key), v = document.createElement('canvas'); v.width = src.width; v.height = src.height; v.getContext('2d').drawImage(src, 0, 0)
    v.className = 'body'; v.setAttribute('aria-hidden', 'true'); return v
  } catch (e) { console.warn(e); return null }
}
