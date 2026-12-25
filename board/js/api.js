/* 서버 연결 (Claude, 2026-12-25) — Supabase 함수 bd_call 하나와 비공개 사진 저장소. 권한과 공개 범위는 모두 서버가 정한다. 고치지 않는다. */
import * as login from './auth.js'
const local = ['localhost', '127.0.0.1'].includes(location.hostname)
const practice = local && !!window.BD_JWT
const BASE = practice ? '' : login.SB_URL
export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code // offline | BD401 로그인 | BD403 권한 | BD409 상태가 바뀜 | BD400 입력 | drive 학교 구글 창 필요 | server
  }
}
const offline = () => new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.')
async function request(path, init = {}, ms = 30000) {
  let jwt
  try {
    jwt = practice ? window.BD_JWT() : await login.token()
  } catch {
    throw offline()
  }
  if (!jwt) throw new ApiError('BD401', '다시 로그인해 주세요.')
  let r, out
  try {
    r = await fetch(BASE + path, { ...init, headers: { apikey: login.SB_KEY, Authorization: 'Bearer ' + jwt, ...init.headers }, signal: AbortSignal.timeout(ms) })
    out = await r.json()
  } catch {
    throw offline()
  }
  if (r.ok) return out
  if (r.status === 401) throw new ApiError('BD401', '다시 로그인해 주세요.')
  throw /^BD\d/.test(out?.code || '') ? new ApiError(out.code, out.message) : new ApiError('server', '잠시 뒤 다시 해 주세요.')
}
const json = (method, body) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
export const call = (fn, p = {}) => request('/rest/v1/rpc/bd_call', json('POST', { p_fn: fn, p }))
// 로그인하지 않았으면 null
export async function me() {
  try {
    const m = await call('me')
    driveUrl = m.drive
    return m
  } catch (e) {
    if (e.code === 'BD401') return null
    throw e
  }
}
export const signInButton = (slot, onError) => login.button(slot, onError)
export const signOut = () => {
  try {
    sessionStorage.removeItem('bd.urls')
  } catch {}
  return practice ? (sessionStorage.removeItem('bd.as'), Promise.resolve()) : login.signOut()
}

/* ---------- 사진: 기기에서 줄이고 위치 정보를 뺀 뒤, 큰 그림(1280)과 작은 그림(480)만 올린다 ---------- */
async function shrink(img, side, q, limit) {
  const k = Math.min(1, side / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k))
  c.height = Math.max(1, Math.round(img.height * k))
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  g.drawImage(img, 0, 0, c.width, c.height)
  for (; ; q -= 0.12) {
    let b = await new Promise((r) => c.toBlob(r, 'image/webp', q))
    if (b?.type !== 'image/webp') b = await new Promise((r) => c.toBlob(r, 'image/jpeg', q))
    if (b && (b.size <= limit || q < 0.3)) return { blob: b, w: c.width, h: c.height }
  }
}
export async function uploadPhoto(board, file, onStep = () => {}) {
  let img
  try {
    img = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new ApiError('BD400', '이 사진은 열 수 없어요. 갤러리에서 JPG나 PNG로 저장한 사진을 골라 주세요.')
  }
  const big = await shrink(img, 1280, 0.8, 330000)
  const small = await shrink(img, 480, 0.74, 60000)
  img.close()
  onStep(0.3)
  const { id } = await call('file.new', { board, kind: 'photo', w: big.w, h: big.h, name: file.name || '사진' })
  const put = (name, b) => request('/storage/v1/object/bd-photos/' + name, { method: 'POST', headers: { 'Content-Type': b.type, 'cache-control': 'max-age=31536000' }, body: b }, 60000)
  await put(id + '_s.webp', small.blob)
  onStep(0.6)
  await put(id + '.webp', big.blob)
  onStep(1)
  return { id, kind: 'photo', ext: 'webp', w: big.w, h: big.h, size: big.blob.size, name: file.name || '사진', preview: URL.createObjectURL(small.blob) }
}
// 사진 주소는 12시간 동안 쓸 수 있다. 같은 주소를 다시 써야 브라우저가 다시 내려받지 않는다
let urls = {}
try {
  urls = JSON.parse(sessionStorage.getItem('bd.urls') || '{}')
} catch {}
export async function photoUrls(ids, big = false, fresh = false) {
  const name = (id) => id + (big ? '.webp' : '_s.webp')
  const need = [...new Set(ids)].map(name).filter((n) => fresh || !(urls[n]?.until > Date.now() + 600000))
  for (let i = 0; i < need.length; i += 100) {
    const got = await request('/storage/v1/object/sign/bd-photos', json('POST', { expiresIn: 43200, paths: need.slice(i, i + 100) }))
    for (const x of got) if (x.signedURL) urls[x.path] = { url: BASE + '/storage/v1' + x.signedURL, until: Date.now() + 43200000 }
  }
  try {
    if (need.length) sessionStorage.setItem('bd.urls', JSON.stringify(urls))
  } catch {}
  return Object.fromEntries(ids.map((id) => [id, urls[name(id)]?.url || null])) // null = 지워졌거나 볼 수 없는 사진
}
// 카드에 붙이지 않기로 한 사진이나 지운 카드의 사진을 저장소에서 치운다. 실패해도 나중에 선생님 화면이 다시 치운다
export async function dropPhotos(ids) {
  if (!ids.length) return
  try {
    await request('/storage/v1/object/bd-photos', json('DELETE', { prefixes: ids.flatMap((id) => [id + '.webp', id + '_s.webp']) }))
    await call('file.gone', { ids })
  } catch {}
}
export const sweep = () => call('teacher.sweep').then(dropPhotos, () => {})

/* ---------- 파일: 학교 드라이브 창고(Apps Script)를 보이지 않는 창으로 열어 파일을 건네준다 ---------- */
let driveUrl = ''
let box = null // {win, reply} 준비된 창고
const inside = (w, root) => {
  for (let i = 0; w && i < 6; i++) {
    if (w === root) return true
    if (w === w.parent) return false
    w = w.parent
  }
  return false
}
const trusted = (o) => /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(o) || (practice && o === location.origin)
function waitReady(root, ms) {
  return new Promise((ok, no) => {
    const t = setTimeout(() => (removeEventListener('message', on), no(new ApiError('drive', '학교 구글 계정을 한 번 확인해야 해요.'))), ms)
    function on(e) {
      if (e.data?.bd !== 'ready' || !trusted(e.origin) || !inside(e.source, root)) return
      clearTimeout(t)
      removeEventListener('message', on)
      box = { win: e.source, origin: e.origin, root }
      ok(box)
    }
    addEventListener('message', on)
  })
}
async function openBox() {
  if (box && !box.root.closed) return box
  box = null
  document.getElementById('bd-drive')?.remove()
  const f = document.createElement('iframe')
  f.id = 'bd-drive'
  // hidden(display:none)이면 구글 쪽 코드가 멈춘다. 구석에 2픽셀로 투명하게 둔다 (2026-12-25 실제로 확인)
  f.tabIndex = -1
  f.setAttribute('aria-hidden', 'true')
  f.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;border:0;opacity:0;pointer-events:none'
  f.src = driveUrl
  document.body.append(f)
  return waitReady(f.contentWindow, 15000)
}
// 보이지 않는 창이 막히면(오류 코드 'drive') 버튼을 눌러 새 창으로 연다. 반드시 클릭 안에서 바로 부른다
export function openDriveWindow() {
  const w = window.open(driveUrl, 'bd-drive-window', 'popup,width=460,height=620')
  if (!w) return Promise.reject(new ApiError('drive', '새 창이 막혔어요. 주소창 옆의 알림에서 팝업을 허용해 주세요.'))
  return waitReady(w, 180000)
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let line = Promise.resolve() // 한 사람은 한 번에 하나씩 올린다
export const FILE_LIMIT = 20 * 1024 * 1024
export function uploadFile(board, file, onStep = () => {}) {
  const job = line.then(async () => {
    if (file.size > FILE_LIMIT) throw new ApiError('BD400', '파일은 20MB까지 올릴 수 있어요. 긴 영상은 링크로 붙여 주세요.')
    if (!file.size) throw new ApiError('BD400', '빈 파일이에요. 다시 골라 주세요.')
    const b = await openBox()
    const { id, ticket } = await call('file.new', { board, kind: 'file', name: file.name })
    // 드라이브는 얼마나 올라갔는지 알려 주지 않는다. 재 본 시간(2MB 6초, 20MB 55초)에 맞춰 숫자가 천천히 차오르게 한다
    const start = Date.now(), about = 4000 + (file.size / 1048576) * 2600
    const tick = setInterval(() => onStep(0.1 + 0.85 * (1 - Math.exp((-1.6 * (Date.now() - start)) / about))), 700)
    onStep(0.1)
    try {
    await wait(Math.random() * 1200) // 한 반이 한꺼번에 눌러도 조금씩 어긋나게
    for (let turn = 0; ; turn++) {
      const r = await new Promise((ok) => {
        const key = crypto.randomUUID()
        const t = setTimeout(() => done({ ok: false, late: true }), 180000)
        const on = (e) => e.source === b.win && e.origin === b.origin && e.data?.bd === 'result' && e.data.key === key && done(e.data)
        const done = (x) => (clearTimeout(t), removeEventListener('message', on), ok(x))
        addEventListener('message', on)
        b.win.postMessage({ bd: 'upload', key, ticket, name: file.name, file }, b.origin)
      })
      if (r.ok || (await call('file.state', { id })).ready) break
      const known = /[가-힣]/.test(r.message || '') && !/잠시|동시|너무 많/.test(r.message)
      if (known || r.late || turn >= 4) throw new ApiError('BD400', known ? r.message : '파일을 올리지 못했어요. 잠시 뒤 다시 해 주세요.')
      await wait(1500 * 2 ** turn + Math.random() * 1500)
    }
    } finally {
      clearInterval(tick)
    }
    onStep(1)
    return { id, kind: 'file', ext: file.name.split('.').pop().toLowerCase(), size: file.size, name: file.name }
  })
  line = job.catch(() => {})
  return job
}
export const driveLink = (f) => (/^[A-Za-z0-9_-]{20,100}$/.test(f.drive || '') ? 'https://drive.google.com/file/d/' + f.drive + '/view' : null)

/* ---------- 새 카드 확인: 바뀐 것만 받는다. 조용하면 천천히, 화면을 안 보면 쉰다 ---------- */
export function watch(board, onChange, onError = () => {}) {
  let rev = 0, cards = new Map(), stop = false, quiet = 0, timer, busy = null
  async function tick() {
    clearTimeout(timer)
    if (stop) return
    if (document.hidden && rev) return (timer = setTimeout(tick, 4000))
    try {
      const r = await call('board', { board, since: rev })
      if (stop) return
      if (r.same) quiet++
      else {
        quiet = 0
        const first = !rev, changed = r.cards.filter((c) => !first || c).map((c) => c.id), keep = new Set(r.ids)
        for (const c of r.cards) cards.set(c.id, c)
        const gone = [...cards.keys()].filter((id) => !keep.has(id))
        gone.forEach((id) => cards.delete(id))
        rev = r.rev
        onChange({ board: r.board, own: r.own, cards: [...cards.values()], changed, gone, first })
      }
      onError(null)
    } catch (e) {
      if (stop) return
      quiet += 2
      onError(e)
      if (e.code === 'BD401' || e.code === 'BD403') return
    }
    timer = setTimeout(tick, Math.min(15000, 4000 + quiet * 400) + Math.random() * 800)
  }
  const now = () => (busy ??= tick().finally(() => (busy = null)))
  const back = () => document.hidden || now()
  document.addEventListener('visibilitychange', back)
  now()
  return { now: () => ((quiet = 0), now()), stop: () => ((stop = true), clearTimeout(timer), document.removeEventListener('visibilitychange', back)) }
}
