/* 진짜 서버 연결 (Claude, 2026-12-19) — Edge Function classtoday. 권한과 공개 범위는 모두 서버가 정한다. */
import * as login from './auth.js'
export const MOCK = false
export class ApiError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}
const local = ['localhost', '127.0.0.1'].includes(location.hostname)
const URL_ = local && window.CT_API ? window.CT_API : login.SB_URL + '/functions/v1/classtoday'
const offline = () => new ApiError('offline', '인터넷 연결을 확인하고 다시 해 주세요.')
// 같은 순간의 호출은 한 번에 보낸다
let queue = null
function call(ns, fn, args) {
  return new Promise((ok, no) => {
    if (!queue) {
      queue = []
      setTimeout(() => {
        const q = queue
        queue = null
        for (let i = 0; i < q.length; i += 20) send(q.slice(i, i + 20))
      })
    }
    queue.push({ ns, fn, args, ok, no })
  })
}
async function send(list) {
  try {
    let jwt
    try {
      jwt = local && window.CT_JWT ? window.CT_JWT() : await login.token()
    } catch {
      throw offline()
    }
    if (!jwt) throw new ApiError('auth', '다시 로그인해 주세요.')
    let out
    try {
      const r = await fetch(URL_, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: login.SB_KEY },
        body: JSON.stringify({ jwt, calls: list.map(({ ns, fn, args }) => ({ ns, fn, args })) }),
        signal: AbortSignal.timeout(30000),
      })
      out = await r.json()
    } catch {
      throw offline()
    }
    if (out.error || !out.results)
      throw out.error ? new ApiError(out.error.code, out.error.message) : offline()
    list.forEach((c, i) => {
      const r = out.results[i]
      r?.error ? c.no(new ApiError(r.error.code, r.error.message)) : c.ok(r?.result ?? null)
    })
  } catch (e) {
    for (const c of list) c.no(e)
  }
}
const remote = (ns) =>
  new Proxy({}, { get: (_, fn) => (typeof fn === 'string' && fn !== 'then' ? (...args) => call(ns, fn, args) : undefined) })
export const student = remote('student'),
  board = remote('board'),
  calendar = remote('calendar'),
  admin = remote('admin')
// 같은 컴퓨터의 다른 탭(칠판)이 바로 새로 읽게 신호를 남긴다
const base = remote('teacher')
const READ = /^(classes|members|schoolRoster|day|posts|confirms|submits|phrases|praises|morning|record|classMood)$/
export const teacher = new Proxy({}, {
  get: (_, fn) => async (...args) => {
    const r = await base[fn](...args)
    if (!READ.test(fn)) {
      try {
        localStorage.setItem('myct.ping', Date.now())
      } catch {}
    }
    return r
  },
})
export const auth = {
  async me() {
    if (!(local && window.CT_JWT)) {
      let t
      try {
        t = await login.token()
      } catch {
        throw offline()
      }
      if (!t) return null
    }
    try {
      return await call('auth', 'me', [])
    } catch (e) {
      if (e.code === 'auth') return null
      throw e
    }
  },
  async signIn(slot) {
    const say = (s) => {
      const p = document.createElement('p')
      p.textContent = s
      slot.replaceChildren(p)
    }
    const draw = () => login.button(slot, () => say('로그인하지 못했어요. 새로 고침하고 다시 해 주세요.'))
    await draw().catch(() => say('로그인 버튼을 불러오지 못했어요. 인터넷 연결을 확인하고 새로 고침해 주세요.'))
  },
  signOut: login.signOut,
}
