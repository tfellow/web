/* 학교 Google 계정 로그인 — 다른 MYeVerse 앱과 같은 Supabase 세션을 함께 쓴다 (Claude, 2026-12-18) */
import {ApiError} from './engine.js'

const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_STORE = 'sb-jkxdhyvnrvsiokbbbjtu-auth-token'

const scripts = {}
const load = src => scripts[src] ??= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = src; s.async = true
  s.onload = ok; s.onerror = () => { delete scripts[src]; no(new ApiError('offline', '로그인 화면을 불러오지 못했어요. 다시 해 주세요.')) }
  document.head.append(s)
})
let sb
async function client() {
  if (sb) return sb
  await load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js')
  return sb ??= window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}

// 로그인 흔적이 없으면 supabase-js도 부르지 않는다
export async function token() {
  if (!sb) { try { if (!localStorage.getItem(SB_STORE)) return null } catch { return null } }
  try { return (await (await client()).auth.getSession()).data.session?.access_token || null } catch { return null }
}

// 지금 로그인한 이메일(화면 표시용 — 진짜 확인은 서버가 한다)
export async function email() {
  if (!await token()) return null
  return (await sb.auth.getSession()).data.session?.user?.email?.toLowerCase() || null
}

// Google 버튼이 든 창을 띄우고, 로그인이 끝나면 돌아온다
export function signIn(heading = '학교 Google 계정으로 들어가요', hint = '학교에서 받은 계정을 골라 주세요.') {
  return new Promise((resolve, reject) => {
    const d = document.createElement('dialog')
    d.className = 'signin'
    const h = document.createElement('h2'); h.textContent = heading
    const p = document.createElement('p'); p.textContent = hint
    const slot = document.createElement('div'); slot.style.cssText = 'min-height:44px;display:flex;justify-content:center;margin:16px 0'
    const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'plain'; cancel.textContent = '취소'
    d.append(h, p, slot, cancel)
    document.body.append(d)
    let done = false
    const finish = (err) => { if (done) return; done = true; d.close(); d.remove(); err ? reject(err) : resolve() }
    cancel.onclick = () => finish(new ApiError('expired', '로그인을 취소했어요.'))
    d.addEventListener('cancel', e => { e.preventDefault(); finish(new ApiError('expired', '로그인을 취소했어요.')) })
    d.showModal()
    Promise.all([client(), load('https://accounts.google.com/gsi/client')]).then(([c]) => {
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        const r = await c.auth.signInWithIdToken({provider: 'google', token: res.credential}).catch(error => ({error}))
        finish(r.error ? new ApiError('offline', '로그인하지 못했어요. 다시 해 주세요.') : null)
      }})
      google.accounts.id.renderButton(slot, {theme: 'outline', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill', width: 260})
    }).catch(e => finish(e))
  })
}

export async function signOut() { if (await token()) await sb.auth.signOut({scope: 'local'}).catch(() => {}) }
