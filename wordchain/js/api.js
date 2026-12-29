/* MY Word Chain — 실제 서버 연결 (Claude, 2026-12-28). 모의 서버(api.mock.js)와 같은 내보내기.
 * 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인(GIS → signInWithIdToken)·같은 교사(is_admin). 표와 규칙은 supabase_wc.sql.
 * 실시간: 서버가 비공개 채널 wc:<게임 id> 로 상태를 보내요. 알림이 끊겨도 몇 초마다 스스로 물어봐서 게임이 멈추지 않아요.
 * 시각: 서버 시각(ms)을 이 기기 시각으로 바꿔서 화면에 넘겨요 (기기 시계가 틀려도 타이머가 맞게).
 */
export const isMock = false
const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF' // 공개 키
const SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js'
const GSI_JS = 'https://accounts.google.com/gsi/client'

const loaded = {}
const script = src => loaded[src] ||= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = src; s.async = true
  s.onload = ok; s.onerror = () => { delete loaded[src]; no(Error('프로그램을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')) }
  document.head.append(s)
})
let sb
async function client() {
  if (sb) return sb
  if (!window.supabase) await script(SB_JS)
  return sb ||= window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}
const MSG = [
  [/WC_DENIED|permission|row-level/i, '이 계정으로는 할 수 없어요. 다시 로그인해 주세요.'], [/WC_NO_GAME/, '열린 방을 찾지 못했어요. 번호를 확인해 주세요.'], [/WC_KICKED/, '이 방에는 다시 들어갈 수 없어요. 선생님께 말씀드리세요.'],
  [/WC_FULL/, '방이 가득 찼어요.'], [/WC_WORD/, '사전에 없는 낱말이에요. 철자를 확인해 주세요.'], [/WC_NO_WORDS/, '낱말 사전이 비어 있어요.'], [/WC_CHAIN|WC_FAST|WC_BAD/, '기록을 저장하지 못했어요.'],
  [/Failed to fetch|NetworkError|network|timeout/i, '인터넷 연결이 끊겼어요. 다시 연결하고 있어요.']]
const nice = e => { const m = String(e?.message || e || ''); return MSG.find(([re]) => re.test(m))?.[1] || '잠시 문제가 생겼어요. 다시 시도해 주세요.' }
async function rpc(fn, args) {
  const r = await (await client()).rpc(fn, args)
  if (r.error) { console.warn(fn, r.error); throw Object.assign(Error(nice(r.error)), {code: String(r.error.message || '').match(/WC_\w+/)?.[0] || 'net'}) }
  return r.data
}

/* ---------- 연결 상태 ---------- */
const conn = new Set(); let net = navigator.onLine ? 'online' : 'offline'
function setNet(s) { if (s !== net) { net = s; conn.forEach(cb => { try { cb(s) } catch (e) { console.warn(e) } }) } }
addEventListener('online', () => setNet('connecting')); addEventListener('offline', () => setNet('offline'))
export async function onConnection(cb) { conn.add(cb); cb(net); return () => conn.delete(cb) }

/* ---------- 로그인 ---------- */
let me = null, denied = '', extra = {add: [], block: []}, offset = 0 // offset = 서버 시각 − 이 기기 시각
async function clock(fn, args) { // 오가는 시간이 짧은 답일수록 시각이 정확해요. 느린 답은 버리고, 오래된 값일수록 조금 느린 답도 받아들여요
  const t = Date.now(), d = await rpc(fn, args), trip = Date.now() - t
  if (d?.now && trip <= clock.trip + (Date.now() - clock.at) * .003) { offset = Number(d.now) - Math.round(t + trip / 2); clock.trip = trip; clock.at = Date.now() }
  return d
}
clock.trip = 1e9; clock.at = 0
async function loadMe() {
  const s = (await (await client()).auth.getSession()).data?.session
  if (!s) return me = null
  const d = await clock('wc_me')
  if (!d.can) { denied = `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email || s.user.email}`; await sb.auth.signOut({scope: 'local'}).catch(() => {}); return me = null }
  denied = ''; extra = d.extra || extra
  return me = {uid: s.user.id, nick: d.nick || '학생', av: d.av || null, isTeacher: d.admin === true, name: d.name || (d.admin ? '선생님' : '학생')}
}
export async function init() { return {user: await loadMe()} }
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.wc-login')?.remove()
    const box = document.createElement('div'); box.className = 'wc-login'
    box.innerHTML = `<style>
      .wc-login{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:rgba(8,5,30,.76)}
      .wc-login>div{width:min(370px,100%);box-sizing:border-box;padding:28px 22px 22px;border-radius:24px;background:#241a55;color:#fff;text-align:center;font:16px/1.6 Pretendard,"Malgun Gothic",sans-serif;border:2px solid #ffd76a;box-shadow:0 24px 70px #000a;word-break:keep-all}
      .wc-login h2{margin:0 0 6px;font-size:23px}.wc-login p{margin:0 0 14px;color:#dcd5ff}.wc-login .err{color:#ffc2c2;font-weight:700}.wc-login .err:empty{display:none}
      .wc-login .gsi{min-height:44px;display:flex;justify-content:center;color-scheme:light}
      .wc-login button.x{margin-top:16px;min-height:44px;padding:0 24px;border:1px solid #fff6;border-radius:999px;background:none;color:#fff;font:inherit;cursor:pointer}</style>
      <div role="dialog" aria-modal="true" aria-label="로그인"><h2>기차표 확인</h2><p>학교 구글 계정(@smy.ms.kr)으로 로그인해 주세요.</p><p class="err" role="alert"></p><div class="gsi"></div><button type="button" class="x">닫기</button></div>`
    const err = m => { box.querySelector('.err').textContent = m || '' }
    const done = () => { removeEventListener('keydown', esc); box.remove(); resolve(me) }, esc = e => { if (e.key === 'Escape') done() }
    addEventListener('keydown', esc); box.querySelector('.x').onclick = done; err(denied); document.body.append(box)
    ;(async () => {
      if (!window.google?.accounts?.id) await script(GSI_JS)
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          const r = await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential}); if (r.error) throw r.error
          if (await loadMe()) done(); else err(denied)
        } catch (e) { console.warn(e); err('로그인하지 못했어요. 다시 시도해 주세요.') }
      }})
      google.accounts.id.renderButton(box.querySelector('.gsi'), {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })().catch(e => err(e.message))
  })
}
export async function signOut() { await (await client()).auth.signOut({scope: 'local'}).catch(() => {}); me = null }
export async function dictExtra() { return structuredClone(extra) }

/* ---------- 방 ---------- */
const TIMES = ['openAt', 'hintAt', 'closeAt', 'endAt', 'pausedAt']
function local(s) { if (!s) return s; const x = {...s}; for (const k of TIMES) if (typeof x[k] === 'number') x[k] -= offset; return x }
const live = {} // gameId → 지금 듣고 있는 방
const join = id => new URL('index.html?join=' + id, location.href).href
const doHost = async (id, act, arg) => { const s = await rpc('wc_host', {p_game: id, p_do: act, p_arg: arg || {}}); if (s?.v) live[id]?.state(s); return local(s) }
export const host = {
  async create(settings) { const r = await rpc('wc_create', {p_settings: settings || {}}); return {...r, joinUrl: join(r.pin)} },
  async resume() { const r = await rpc('wc_resume'); return r ? {...r, joinUrl: join(r.pin)} : null },
  start: (id, word) => doHost(id, 'start', word ? {word} : {}), skip: id => doHost(id, 'skip'), undo: id => doHost(id, 'undo'),
  pause: id => doHost(id, 'pause'), unpause: id => doHost(id, 'unpause'), extend: (id, min) => doHost(id, 'extend', {min}), end: id => doHost(id, 'end'),
  close: id => doHost(id, 'close'), shuffleTeams: id => doHost(id, 'shuffle'), setTeam: (id, uid, team) => doHost(id, 'team', {uid, team}), kick: (id, uid) => doHost(id, 'kick', {uid})
}
export const room = {
  async subscribe(id, {onState, onPlayers, onGone, onEcho, onEntry} = {}) {
    const c = await client(); if (!me) await loadMe()
    const token = (await c.auth.getSession()).data?.session?.access_token; if (token) await c.realtime.setAuth(token)
    let v = 0, st = null, people = new Map(), off = false, gone = false, timer = 0, heard = 0, busy = false, up = false, gap = 0
    const chans = [], bye = () => { if (!gone && !off) { gone = true; onGone?.(); stop() } }
    const state = s => { if (off || !s || s.v < v || (s.v === v && st)) return; v = s.v; st = s; heard = Date.now(); onState?.(local(s)); plan() }
    const list = () => onPlayers?.([...people.values()])
    // 전체를 다시 받아요: 처음, 다시 연결됐을 때, 알림이 한동안 없을 때
    const sync = async () => {
      if (off || busy) return; busy = true
      try {
        const d = await clock('wc_room', {p_game: id}); if (off) return
        if (d.gone) return bye()
        const before = JSON.stringify([...people.values()]); people = new Map(d.players.map(p => [p.uid, p])); if (JSON.stringify(d.players) !== before) list()
        heard = Date.now(); state(d.state); if (net !== 'offline') setNet('online')
      } catch (e) { if (e.code === 'net') setNet(navigator.onLine ? 'connecting' : 'offline') } finally { busy = false }
    }
    // 가벼운 확인: 번호(v)와 사람 수만 물어보고, 달라졌을 때만 전체를 받아요. 모든 기기가 전체를 자주 받으면 서버가 느려져요 (2026-12-29)
    const crowd = () => { const l = [...people.values()]; return l.length + '/' + l.filter(p => p.online !== false).length }
    const light = async () => {
      if (off || busy) return; busy = true; let d
      try { d = await clock('wc_ver', {p_game: id}); heard = Date.now(); if (net !== 'offline') setNet('online') } catch (e) { heard = Date.now(); if (e.code === 'net') setNet(navigator.onLine ? 'connecting' : 'offline') } finally { busy = false }
      if (d && !off && (d.v !== v || d.p !== crowd())) sync()
    }
    // 기기마다 다른 때에 물어봐요. 알림이 잘 오면 드물게, 알림 길이 끊겼으면 자주
    const rest = () => { gap = (st?.status === 'play' ? (up ? 6500 : 2200) : (up ? 15000 : 4000)) * (.8 + Math.random() * .7) }
    rest()
    // 시간이 되면 서버에 알려요 (힌트·볼트·끝). 교사 화면이 먼저, 학생 화면은 늦게 대신
    const tick = async () => {
      let wait = 700
      try { const s = await rpc('wc_tick', {p_game: id}); if (s) state(s) } catch (e) { wait = 4000; if (e.code === 'WC_DENIED') await sync() } // 방이 없어졌거나 내보내졌으면 sync 가 알아채요
      if (!off) plan(wait)
    }
    const plan = (min = 0) => {
      clearTimeout(timer); if (off || !st || st.status !== 'play' || st.paused) return
      const now = Date.now() + offset, at = Math.min(...[st.hint ? null : st.hintAt, st.closeAt, st.endAt].filter(Boolean))
      timer = setTimeout(tick, Math.max(min, at - now + (me?.isTeacher ? 30 : 2500 + Math.random() * 4000)))
    }
    const on = (topic, map) => new Promise(res => {
      let was = false; const ch = c.channel(topic, {config: {private: true}})
      for (const [ev, f] of Object.entries(map)) ch.on('broadcast', {event: ev}, m => { heard = Date.now(); f(m.payload) })
      ch.subscribe(s => { up = s === 'SUBSCRIBED'; rest(); if (up) { setNet('online'); if (was) sync(); was = true; res() } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') { if (!off) setNet(navigator.onLine ? 'connecting' : 'offline'); res() } })
      chans.push(ch); setTimeout(res, 5000)
    })
    const player = p => {
      const old = people.get(p.uid); people.set(p.uid, {...old, ...p})
      if (!old && me?.isTeacher) { clearTimeout(player.t); player.t = setTimeout(sync, 1200) } // 이름·학번은 교사만 따로 받아요
      list()
    }
    const jobs = [on('wc:' + id, {state, player, gone: bye,
      teams: m => { for (const [u, t] of Object.entries(m)) if (people.has(u)) people.set(u, {...people.get(u), team: t}); list() },
      kick: m => { if (m.uid === me?.uid && !me.isTeacher) return bye(); people.delete(m.uid); list() }})]
    if (me?.isTeacher && (onEcho || onEntry)) jobs.push(on(`wc:${id}:host`, {echo: m => onEcho?.(m), entry: m => onEntry?.(m)}))
    // 한동안 아무 알림이 없으면 직접 물어봐요
    const poll = setInterval(() => { if (document.visibilityState === 'visible' && st?.status !== 'end' && Date.now() - heard > gap) { rest(); if (st) light(); else sync() } }, 700)
    const back = () => { if (document.visibilityState === 'visible') sync() }
    document.addEventListener('visibilitychange', back); addEventListener('online', back)
    function stop() { off = true; clearInterval(poll); clearTimeout(timer); clearTimeout(player.t); document.removeEventListener('visibilitychange', back); removeEventListener('online', back); chans.forEach(ch => c.removeChannel(ch).catch(() => {})); if (live[id]?.stop === stop) delete live[id] }
    live[id] = {state, sync, stop}
    await Promise.all([sync(), ...jobs])
    return stop
  }
}

/* ---------- 학생 ---------- */
export const player = {
  async openGames() { if (!me) await loadMe(); return me ? rpc('wc_open_games') : [] },
  join: key => rpc('wc_join', {p_key: String(key).trim()}),
  async submit(id, round, word) {
    const r = await rpc('wc_submit', {p_game: id, p_round: round, p_word: word})
    if (r.state) { live[id]?.state(r.state); delete r.state }
    return r
  },
  leave: id => rpc('wc_leave', {p_game: id}).catch(() => {})
}

/* ---------- 혼자 연습 · 기록 · 낱말 관리 ---------- */
const LEVEL = {easy: 1, normal: 2, hard: 3}
export const solo = {
  save: ({level, words, ms, pos}) => rpc('wc_solo_save', {p_level: LEVEL[level] || +level || 2, p_words: words.map(({w, by}) => ({w, by})), p_ms: Math.round(ms || 0), p_pos: pos || null}),
  rank: () => rpc('wc_solo_rank')
}
export const records = {mine: () => rpc('wc_mine'), games: () => rpc('wc_games_list'), game: id => rpc('wc_game', {p_game: id}), remove: id => rpc('wc_remove', {p_game: id})}
export const admin = {
  async settings() { const r = await (await client()).from('wc_settings').select('value').eq('key', 'allow_external').maybeSingle(); if (r.error) throw Error(nice(r.error)); return {allowOutside: r.data?.value === true} },
  async setSettings({allowOutside}) { const r = await (await client()).from('wc_settings').update({value: !!allowOutside}).eq('key', 'allow_external'); if (r.error) throw Error(nice(r.error)) },
  async words() { await loadMe(); return structuredClone(extra) },
  addWord: (w, ko) => rpc('wc_word_set', {p_w: w, p_kind: 'add', p_ko: ko || null}), blockWord: w => rpc('wc_word_set', {p_w: w, p_kind: 'block'}), resetWord: w => rpc('wc_word_set', {p_w: w, p_kind: 'reset'}),
  loadWords: (rows, first) => rpc('wc_words_load', {p_rows: rows, p_first: first}) // 사전을 새로 만들었을 때만 (MY Word Chain/server/사전올리기.md)
}
