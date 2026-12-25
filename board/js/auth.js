/* 학교 Google 계정 로그인 — 다른 MYeVerse 앱과 같은 Supabase 세션을 함께 쓴다 (Claude, 2026-12-25). 고치지 않는다. */
export const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
export const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const STORE = 'sb-jkxdhyvnrvsiokbbbjtu-auth-token'
const scripts = {}
const load = (src) =>
  (scripts[src] ??= new Promise((ok, no) => {
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.onload = ok
    s.onerror = () => {
      delete scripts[src]
      s.remove()
      no(new Error('load'))
    }
    document.head.append(s)
  }))
let sb
async function client() {
  if (sb) return sb
  await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js')
  return (sb ??= window.supabase.createClient(SB_URL, SB_KEY, {
    auth: { persistSession: true, autoRefreshToken: true },
  }))
}
// 로그인 흔적이 없으면 null. 인터넷이 끊겨 로그인 도구를 못 부르면 오류를 낸다(로그아웃으로 착각하지 않게).
export async function token() {
  let saved = null
  try {
    saved = localStorage.getItem(STORE)
  } catch {}
  if (!sb && !saved) return null
  const c = await client()
  const { data, error } = await c.auth.getSession()
  if (!data.session && error && !/refresh token|session/i.test(error.message || '')) throw error
  return data.session?.access_token || null
}
export async function button(slot, onError) {
  const [c] = await Promise.all([client(), load('https://accounts.google.com/gsi/client')])
  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: async (res) => {
      const r = await c.auth
        .signInWithIdToken({ provider: 'google', token: res.credential })
        .catch((error) => ({ error }))
      if (r.error) onError()
      else location.reload()
    },
  })
  google.accounts.id.renderButton(slot, {
    theme: 'outline', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill', width: 260,
  })
}
export async function signOut() {
  if (await token().catch(() => null)) await sb.auth.signOut({ scope: 'local' }).catch(() => {})
  try {
    localStorage.removeItem(STORE)
  } catch {}
}
