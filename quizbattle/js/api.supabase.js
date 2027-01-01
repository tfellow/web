/* MY Quiz Battle — 실제 서버 연결 (Claude, 2026-12-15)
 * api.mock.js와 똑같은 내보내기. 다른 MYeVerse 앱과 같은 Supabase 프로젝트·같은 Google 로그인(GIS → signInWithIdToken)·
 * 같은 교사(is_admin)·같은 명단(roster). 표와 RPC는 supabase_qb.sql.
 * 실시간: 교사 → 학생 = 비공개 Broadcast 채널 qb:<게임 id> (+ 서버에 마지막 화면 저장), 학생 → 교사 = qb_players·qb_answers 변경 알림.
 * 시각: 서버 시각(ms)을 이 기기 시각으로 바꿔서 화면에 넘겨요 (기기 시계가 틀려도 타이머가 맞게).
 */
export const isMock = false

const GOOGLE_CLIENT_ID = '359186883636-p0v5hfmvii2b91a4d9cccn5099bbsl0c.apps.googleusercontent.com'
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co'
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF'
const SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js'
const GSI_JS = 'https://accounts.google.com/gsi/client'

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
const low = s => String(s || '').trim().toLowerCase()
const loaded = {}
function script(src) {
  return loaded[src] ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src; s.async = true
    s.onload = ok; s.onerror = () => { delete loaded[src]; no(Error('프로그램을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')) }
    document.head.append(s)
  })
}
let sb
async function client() {
  if (sb) return sb
  if (!window.supabase) await script(SB_JS)
  return sb ||= window.supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true}})
}
const ok = r => { if (r.error) throw Error(nice(r.error)); return r.data }
function nice(e) {
  const m = String(e?.message || e || '')
  if (/QB_DENIED|permission|row-level/i.test(m)) return '교사 계정으로 로그인해 주세요.'
  if (/QB_NO_GAME/.test(m)) return '게임이 종료되었어요.'
  if (/Failed to fetch|NetworkError|network/i.test(m)) return '연결이 끊겼어요. 다시 연결 중…'
  return m
}
async function rpc(fn, args) { return ok(await (await client()).rpc(fn, args)) }
async function allRows(make) {
  const out = []
  for (let from = 0; ; from += 1000) {
    const d = ok(await make().range(from, from + 999)); out.push(...d)
    if (d.length < 1000) return out
  }
}

/* ---------- 연결 상태 ---------- */
const conn = new Set(); let netState = navigator.onLine ? 'online' : 'offline'
function setNet(s) { if (s === netState) return; netState = s; conn.forEach(cb => { try { cb(s) } catch {} }) }
addEventListener('online', () => setNet('connecting'))
addEventListener('offline', () => setNet('offline'))
export async function onConnection(cb) { conn.add(cb); cb(netState); return () => conn.delete(cb) }
function watch(ch, onBack) {
  let was = false
  ch.subscribe(st => {
    if (st === 'SUBSCRIBED') { setNet('online'); if (was) onBack?.(); was = true }
    else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') setNet(navigator.onLine ? 'connecting' : 'offline')
  })
  return ch
}

/* ---------- 로그인 ---------- */
let me = null, denied = '', offset = 0          // offset = 서버 시각 − 이 기기 시각
const toLocal = ms => ms == null ? ms : ms - offset
function localTimes(m) {
  if (!m || typeof m !== 'object') return m
  const x = {...m}
  for (const k of ['startedAt', 'endsAt', 'pausedAt']) if (typeof x[k] === 'number') x[k] = toLocal(x[k])
  return x
}
async function loadMe() {
  const c = await client()
  const s = (await c.auth.getSession()).data?.session
  if (!s) return me = null
  const t = Date.now(), d = await rpc('qb_me'); offset = Number(d.now) - Math.round((t + Date.now()) / 2)
  if (!d.can) {
    denied = `학교 계정(@smy.ms.kr)으로 로그인해 주세요. 지금 계정: ${d.email || s.user.email}`
    await c.auth.signOut({scope: 'local'}).catch(() => {})
    return me = null
  }
  denied = ''
  const meta = s.user.user_metadata || {}
  return me = {uid: s.user.id, email: low(d.email || s.user.email), nickname: d.nickname || '학생', name: d.name || meta.full_name || meta.name || (d.admin ? '선생님' : '학생'),
    grade: d.grade ?? null, classNum: d.class_no ?? null, studentNum: d.student_no ?? null, isTeacher: d.admin === true}
}
export async function init() { try { return {user: await loadMe()} } catch (e) { console.warn(e); return {user: null} } }
export function signIn() {
  return new Promise(resolve => {
    document.querySelector('.qb-login')?.remove()
    const box = document.createElement('div')
    box.className = 'qb-login'
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(10,6,30,.72);padding:16px'
    box.innerHTML = `<div role="dialog" aria-modal="true" aria-label="로그인" style="background:#1d1540;color:#fff;border-radius:20px;padding:24px;max-width:360px;width:100%;text-align:center;box-shadow:0 20px 60px #0008;font-family:inherit">
      <h2 style="margin:0 0 8px">로그인</h2><p style="margin:0 0 14px;opacity:.85;word-break:keep-all">학교 구글 계정(@smy.ms.kr)으로 로그인하세요.</p>
      <p class="qb-err" style="color:#ffb4b4;margin:0 0 12px;word-break:keep-all"></p>
      <div class="qb-gsi" style="display:flex;justify-content:center;min-height:44px"></div>
      <button type="button" style="margin-top:16px;background:none;border:1px solid #fff5;color:#fff;border-radius:999px;padding:8px 20px;font:inherit">닫기</button></div>`
    box.querySelector('.qb-err').textContent = denied
    document.body.append(box)
    const done = () => { box.remove(); resolve(me) }
    box.querySelector('button').onclick = done
    ;(async () => {
      try { if (!window.google?.accounts?.id) await script(GSI_JS) } catch (e) { box.querySelector('.qb-gsi').textContent = e.message; return }
      google.accounts.id.initialize({client_id: GOOGLE_CLIENT_ID, callback: async res => {
        try {
          ok(await (await client()).auth.signInWithIdToken({provider: 'google', token: res.credential}))
          await loadMe()
          if (!me) { box.querySelector('.qb-err').textContent = denied; return }
        } catch (e) { box.querySelector('.qb-err').textContent = '로그인하지 못했어요. ' + nice(e); return }
        done()
      }})
      google.accounts.id.renderButton(box.querySelector('.qb-gsi'), {theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ko', shape: 'pill'})
    })()
  })
}
export async function signOut() { await (await client()).auth.signOut({scope: 'local'}).catch(() => {}); me = null }

/* ---------- 명단 ---------- */
let rosterCache
export async function listRoster() {
  if (rosterCache) return structuredClone(rosterCache)
  const c = await client()
  const rows = await allRows(() => c.from('roster').select('email,name,grade,class_no,student_no').order('grade').order('class_no').order('student_no'))
  const nicks = new Map((await allRows(() => c.from('profiles').select('email,nickname').order('email'))).map(p => [low(p.email), p.nickname]))
  rosterCache = rows.filter(r => r.email).map(r => ({email: low(r.email), nickname: nicks.get(low(r.email)) || '', name: r.name || r.email, grade: r.grade, classNum: r.class_no, studentNum: r.student_no}))
  return structuredClone(rosterCache)
}

/* ---------- 퀴즈 라이브러리 ---------- */
export async function listCategories() {
  const c = await client()
  return ok(await c.from('qb_categories').select('id,name,color,ord').order('ord')).map(r => ({id: r.id, name: r.name, color: r.color, order: r.ord}))
}
export async function saveCategory(cat) {
  const item = {...cat, id: cat.id || uid()}
  ok(await (await client()).from('qb_categories').upsert({id: item.id, name: item.name, color: item.color ?? null, ord: item.order ?? 0, updated_at: new Date().toISOString()}))
  return item
}
export async function deleteCategory(id) {
  const c = await client()
  ok(await c.from('qb_sets').update({category_id: null}).eq('category_id', id))
  ok(await c.from('qb_categories').delete().eq('id', id))
}
const setRow = r => ({...(r.meta || r.data || {}), ...(r.data ? {questions: r.data.questions || []} : {}), id: r.id, title: r.title, categoryId: r.category_id ?? null,
  playCount: r.play_count || 0, lastPlayedAt: r.last_played_at, updatedAt: r.updated_at})
export async function listSets() {
  const c = await client()
  return (await allRows(() => c.from('qb_sets').select('id,title,category_id,meta,q_count,play_count,last_played_at,updated_at').order('updated_at', {ascending: false})))
    .map(r => ({...setRow(r), questionCount: r.q_count}))
}
let hwCache = []
export async function getSet(id) {
  if (me && !me.isTeacher) {                              // 학생: 과제에 담긴 문항으로
    const h = hwCache.find(h => h.setId === id) || (await homework.mine()).find(h => h.setId === id)
    return h ? {id, title: h.title, questions: h.questions} : null
  }
  const r = ok(await (await client()).from('qb_sets').select('id,title,category_id,data,play_count,last_played_at,updated_at').eq('id', id).maybeSingle())
  return r && setRow(r)
}
export async function saveSet(set) {
  const id = set.id || uid(), now = new Date().toISOString()
  const {playCount, lastPlayedAt, questionCount, updatedAt, ...data} = set
  const row = {id, title: set.title || '', category_id: set.categoryId ?? null, data: {...data, id}, updated_at: now}
  const r = ok(await (await client()).from('qb_sets').upsert(row).select('id,title,category_id,data,play_count,last_played_at,updated_at').single())
  return setRow(r)
}
export async function deleteSet(id) { ok(await (await client()).from('qb_sets').delete().eq('id', id)) }
export async function duplicateSet(id) {
  const s = await getSet(id)
  return saveSet({...s, id: null, title: s.title + ' 복사본'})
}
export async function uploadImage(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height))
  const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k)
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); img.close()
  const blob = await new Promise(r => cv.toBlob(r, 'image/webp', .8))
  const c = await client(), path = `${new Date().toISOString().slice(0, 7)}/${uid()}.webp`
  ok(await c.storage.from('qb-images').upload(path, blob, {contentType: 'image/webp', cacheControl: '31536000'}))
  return c.storage.from('qb-images').getPublicUrl(path).data.publicUrl
}

/* ---------- 라이브 게임: 채널 ---------- */
const chans = {}
async function chan(id, onBack) {
  if (chans[id]) return chans[id]
  const c = await client()
  const s = (await c.auth.getSession()).data?.session
  if (s) await c.realtime.setAuth(s.access_token)
  const ch = c.channel('qb:' + id, {config: {private: true, broadcast: {self: false, ack: true}}})
  chans[id] = {ch, listeners: new Set(), ready: null}
  ch.on('broadcast', {event: 'm'}, ({payload}) => chans[id]?.listeners.forEach(f => f(payload)))
  chans[id].ready = new Promise(res => { watch(ch, () => onBack?.()); const t = setInterval(() => { if (ch.state === 'joined') { clearInterval(t); res() } }, 50); setTimeout(() => { clearInterval(t); res() }, 8000) })
  return chans[id]
}
async function drop(id) { const x = chans[id]; delete chans[id]; if (x) await (await client()).removeChannel(x.ch).catch(() => {}) }
async function send(id, payload) {
  const x = await chan(id); await x.ready
  const r = await x.ch.send({type: 'broadcast', event: 'm', payload})
  if (r !== 'ok') console.warn('보내기 실패', r)
}

/* ---------- 라이브 게임: 교사 ---------- */
// 학생 화면으로 보내는 것에는 실명·이메일을 넣지 않아요. 누구 것인지는 uid(뜻 없는 계정 번호)로 구분해요.
const uids = {}, keyOf = email => uids[low(email)] || low(email)
const toPlayer = r => (uids[low(r.email)] = r.user_id, {uid: r.user_id, email: low(r.email), nickname: r.nickname || '학생', name: r.name, grade: r.grade, classNum: r.class_no, studentNum: r.student_no, avatar: r.avatar})
const pending = {}                                      // sendTo 묶어 보내기 (한 번에 30명 결과)
function flushPrivate(id) {
  const map = pending[id]; delete pending[id]
  if (!map) return
  rpc('qb_set_private', {p_game: id, p_map: map}).catch(e => console.warn(e))
  send(id, {to: Object.fromEntries(Object.entries(map).map(([email, m]) => [keyOf(email), m]))}).catch(e => console.warn(e))
}
export const host = {
  async create({setId, mode, settings, questions}) {
    const c = await client(); if (!me) await loadMe()
    ok(await c.from('qb_games').update({status: 'ended', ended_at: new Date().toISOString()}).eq('host_email', me.email).eq('status', 'open'))
    const title = ok(await c.from('qb_sets').select('title').eq('id', setId).maybeSingle())?.title || '퀴즈'
    for (let i = 0; i < 6; i++) {
      const id = uid(), pin = String(Math.floor(Math.random() * 900000) + 100000)
      const joinUrl = new URL('index.html?pin=' + pin, location.href).href
      const r = await c.from('qb_games').insert({id, pin, host_email: me.email, host_name: me.name, set_id: setId, title, mode, settings: settings || {}, questions: questions || [], join_url: joinUrl})
      if (!r.error) return {gameId: id, pin, joinUrl}
      if (r.error.code !== '23505') throw Error(nice(r.error))
    }
    throw Error('PIN을 만들지 못했어요. 다시 눌러 주세요.')
  },
  async subscribe(id, {onJoin, onLeave, onAnswer} = {}) {
    const c = await client(), seen = new Set()
    const ans = a => { const k = a.q_index + ':' + a.email; if (seen.has(k)) return; seen.add(k); onAnswer?.({email: low(a.email), qIndex: a.q_index, answer: a.answer, elapsedMs: a.elapsed_ms}) }
    const pg = c.channel('qb-host-' + id + '-' + uid())
      .on('postgres_changes', {event: 'INSERT', schema: 'public', table: 'qb_players', filter: 'game_id=eq.' + id}, ({new: p}) => onJoin?.(toPlayer(p)))
      .on('postgres_changes', {event: 'UPDATE', schema: 'public', table: 'qb_players', filter: 'game_id=eq.' + id}, ({new: p, old: o}) => {
        if (p.kicked || p.left_at) onLeave?.(low(p.email))
        else if (o?.left_at || o?.avatar !== p.avatar) onJoin?.(toPlayer(p))
      })
      .on('postgres_changes', {event: 'INSERT', schema: 'public', table: 'qb_answers', filter: 'game_id=eq.' + id}, ({new: a}) => ans(a))
    const replay = async () => {
      ok(await c.from('qb_players').select('*').eq('game_id', id).eq('kicked', false).is('left_at', null)).forEach(p => onJoin?.(toPlayer(p)))
      ok(await c.from('qb_answers').select('*').eq('game_id', id).order('created_at')).forEach(ans)
    }
    watch(pg, () => replay().catch(e => console.warn(e)))
    await chan(id)
    for (let i = 0; i < 100 && pg.state !== 'joined'; i++) await new Promise(r => setTimeout(r, 50))   // 알림이 켜진 뒤에 지난 기록을 읽어야 빠지는 게 없어요
    await replay()
    return () => { c.removeChannel(pg).catch(() => {}); drop(id) }
  },
  async startQuestion(id, qIndex, q, timeLimitSec) {
    const t = await rpc('qb_start_question', {p_game: id, p_q: qIndex, p_limit_sec: timeLimitSec})
    const msg = await rpc('qb_set_state', {p_game: id, p_msg: {type: 'question', qIndex, q, startedAt: t.startedAt, endsAt: t.endsAt}})
    await send(id, {msg})
  },
  async broadcast(id, msg) {
    if (msg.type === 'arcade-rally') {                      // 깜짝 미션: 시작할 내용은 qb_rally 가 저장해요. 시각은 서버 시각으로 바꿔서
      const m = {...msg}
      for (const k of ['startedAt', 'endsAt']) if (typeof m[k] === 'number') m[k] += offset
      return send(id, {msg: m})
    }
    if (msg.type === 'arcade-time' && msg.endsAt == null) return send(id, {msg})   // 탑 높이 알림은 저장 없이 바로 보내요 (자주 와요)
    const saved = await rpc('qb_set_state', {p_game: id, p_msg: msg})
    await send(id, {msg: saved})
  },
  async sendTo(id, email, msg) {
    (pending[id] ||= {})[low(email)] = msg
    clearTimeout(pending['t' + id]); pending['t' + id] = setTimeout(() => flushPrivate(id), 120)
  },
  // 저장하지 않고 몇 명에게만 바로 (응원 보내기)
  async whisper(id, emails, msg) { await send(id, {to: Object.fromEntries(emails.map(e => [keyOf(e), msg]))}) },
  async kick(id, email) {
    ok(await (await client()).from('qb_players').update({kicked: true}).eq('game_id', id).eq('email', low(email)))
    await send(id, {to: {[keyOf(email)]: {type: 'kicked'}}})
  },
  // 시상식이 열릴 때 보고서만 먼저 저장 (방은 그대로)
  async saveReport(id, report) {
    if (!report.questions.length) return
    ok(await (await client()).from('qb_reports').upsert({game_id: id, set_id: report.setId, title: report.title, mode: report.mode, played_at: report.playedAt,
      player_count: report.players.length, avg_accuracy: Number.isFinite(report.avgAccuracy) ? report.avgAccuracy : null, class_keys: report.classKeys || [], report}))
  },
  async finish(id, report) {
    flushPrivate(id)
    await rpc('qb_finish', {p_game: id, p_report: report})
    await send(id, {msg: {type: 'end'}}).catch(() => {})
    await drop(id)
  },
  async resume() {
    const c = await client(); if (!me) await loadMe(); if (!me?.isTeacher) return null
    const g = ok(await c.from('qb_games').select('*').eq('host_email', me.email).eq('status', 'open')
      .gt('created_at', new Date(Date.now() - 8 * 3600e3).toISOString()).order('created_at', {ascending: false}).limit(1).maybeSingle())
    if (!g) return null
    const players = ok(await c.from('qb_players').select('*').eq('game_id', g.id).eq('kicked', false).is('left_at', null)).map(toPlayer)
    return {gameId: g.id, pin: g.pin, joinUrl: g.join_url, setId: g.set_id, mode: g.mode, settings: g.settings, title: g.title, hostName: g.host_name,
      players, state: g.state?.type === 'lobby' && !g.state.players ? null : localTimes(g.state)}
  }
}

/* ---------- 라이브 게임: 학생 ---------- */
const answered = new Set()
export const player = {
  // MY Planet에 저장한 내 캐릭터 { chr, wear } (없으면 null)
  async look() { const r = await (await client()).from('pl_avatars').select('chr,wear').eq('user_id', me.uid).maybeSingle(); if (r.error) throw r.error; return r.data },
  async openGames() { if (!me) await loadMe(); return me ? rpc('qb_open_games') : [] },
  async join(pin, {avatar} = {}) {
    const r = await rpc('qb_join', {p_pin: String(pin).trim(), p_avatar: avatar || null})
    return {...r, state: localTimes(r.state)}
  },
  async subscribe(id, cb) {
    const uid = me?.uid
    const deliver = m => {
      if (!m || typeof m !== 'object') return
      if (m.type === 'question') m = {...m, submitted: answered.has(id + ':' + m.qIndex)}
      cb(localTimes(m))
    }
    const refetch = async () => { try { deliver(await rpc('qb_my_state', {p_game: id})) } catch (e) { console.warn(e) } }
    const x = await chan(id, refetch)
    const f = p => { if (p.msg) deliver(p.msg); else if (p.to && uid && p.to[uid]) deliver(p.to[uid]) }
    x.listeners.add(f)
    await refetch()
    const onVis = () => { if (document.visibilityState === 'visible') refetch() }
    document.addEventListener('visibilitychange', onVis)
    return () => { x.listeners.delete(f); document.removeEventListener('visibilitychange', onVis); drop(id) }
  },
  async answer(id, qIndex, answer) {
    const r = await rpc('qb_answer', {p_game: id, p_q: qIndex, p_answer: answer ?? null})
    if (r.ok || !r.late) answered.add(id + ':' + qIndex)
    return r
  },
  async leave(id) { await rpc('qb_leave', {p_game: id}).catch(() => {}); await drop(id) }
}

/* ---------- 보고서 ---------- */
/* ---------- 게임 모드 (학생 자율: 로켓 레이스·보물 캐기·탑 쌓기·반딧불 섬) ----------
   채점·보상은 서버(qb_arcade_answer)가 해요. 규칙은 js/game/arcade.js(모의 서버)와 같아요. */
export const arcade = {
  async create({setId, game, minutes, settings, questions}) {
    const qs = (questions || []).filter(q => q.type !== 'poll')
    return host.create({setId, mode: game, settings: {...(settings || {}), minutes, late: true}, questions: qs})
  },
  async subscribe(id, {onJoin, onLeave, onProgress} = {}) {
    const c = await client()
    const pg = c.channel('qb-arc-' + id + '-' + uid())
      .on('postgres_changes', {event: 'UPDATE', schema: 'public', table: 'qb_players', filter: 'game_id=eq.' + id}, ({new: p, old: o}) => {
        if (JSON.stringify(p.progress || {}) !== JSON.stringify(o?.progress || {}) && Object.keys(p.progress || {}).length) onProgress?.({email: low(p.email), progress: p.progress})
      })
    const replay = async () => ok(await c.from('qb_players').select('email,progress').eq('game_id', id).eq('kicked', false))
      .forEach(p => { if (Object.keys(p.progress || {}).length) onProgress?.({email: low(p.email), progress: p.progress}) })
    watch(pg, () => replay().catch(e => console.warn(e)))
    const offHost = await host.subscribe(id, {onJoin, onLeave})
    for (let i = 0; i < 100 && pg.state !== 'joined'; i++) await new Promise(r => setTimeout(r, 50))
    await replay()
    return () => { c.removeChannel(pg).catch(() => {}); offHost() }
  },
  async start(id, {minutes, teams, map} = {}) {
    if (map) await rpc('qb_rally', {p_game: id, p_def: {map: {cols: map.cols, rows: map.rows, seed: map.seed}, round: 0, plus: 0}})
    const t = localTimes(await rpc('qb_arcade_start', {p_game: id, p_minutes: minutes}))
    const g = ok(await (await client()).from('qb_games').select('mode').eq('id', id).single())
    await host.broadcast(id, {type: 'arcade-play', game: g.mode, startedAt: t.startedAt + offset, endsAt: t.endsAt + offset, ...(teams ? {teams} : {})})
    return t
  },
  async extend(id, seconds) {
    const r = await rpc('qb_arcade_extend', {p_game: id, p_sec: seconds})
    await host.broadcast(id, {type: 'arcade-time', endsAt: r.endsAt})          // 서버 ms 그대로 (학생 쪽에서 기기 시각으로 바꿔요)
    return localTimes(r)
  },
  async stop(id) {
    await rpc('qb_arcade_stop', {p_game: id})
    await host.broadcast(id, {type: 'arcade-end'})
    const c = await client()
    const players = ok(await c.from('qb_players').select('*').eq('game_id', id).eq('kicked', false))
      .map(p => ({...toPlayer(p), team: p.team?.id ?? p.team ?? null, progress: p.progress || {}}))
    const log = (await allRows(() => c.from('qb_play_log').select('email,qid,correct,ms,at').eq('game_id', id).order('id')))
      .map(r => ({email: low(r.email), qid: r.qid, correct: r.correct, ms: r.ms, at: Date.parse(r.at)}))
    return {players, log}
  },
  async questions(id) { return rpc('qb_arcade_questions', {p_game: id}) },
  async answer(id, qid, answer, ms) {
    return rpc('qb_arcade_answer', {p_game: id, p_qid: String(qid), p_answer: answer ?? null, p_ms: Math.max(0, Math.round(ms || 0))})
  },
  async mine(id) { const r = await rpc('qb_arcade_mine', {p_game: id}); return {...localTimes(r), rally: localTimes(r.rally)} },
  /* 반딧불 섬과 깜짝 미션 (supabase_qb_rally.sql) */
  async rally(id, def) { return localTimes(await rpc('qb_rally', {p_game: id, p_def: def})) },
  async misses(id) {                                        // 문제마다 몇 번 풀고 몇 번 틀렸나
    const c = await client(), out = {}
    for (const r of await allRows(() => c.from('qb_play_log').select('qid,correct').eq('game_id', id).order('id'))) { const m = out[r.qid] ||= {tries: 0, wrong: 0}; m.tries++; if (!r.correct) m.wrong++ }
    return out
  },
  async walk(id, path) { return rpc('qb_isle_walk', {p_game: id, p_path: path}) },
  async help(id, qid) { return rpc('qb_arcade_help', {p_game: id, p_qid: String(qid)}) },
  async rallyAnswer(id, rid, qid, value) { return rpc('qb_rally_answer', {p_game: id, p_id: rid, p_qid: String(qid), p_value: value ?? null}) },
  async rallyRole(id, rid, role) { return rpc('qb_rally_role', {p_game: id, p_id: rid, p_role: role}) },
}

export const reports = {
  async list({setId, classKey, from, to} = {}) {
    const c = await client()
    const rows = await allRows(() => {
      let q = c.from('qb_reports').select('game_id,set_id,title,mode,played_at,player_count,avg_accuracy,class_keys').order('played_at', {ascending: false})
      if (setId) q = q.eq('set_id', setId)
      if (classKey) q = q.contains('class_keys', [classKey])
      if (from) q = q.gte('played_at', new Date(from).toISOString())
      if (to) q = q.lte('played_at', new Date(to).toISOString())
      return q
    })
    return rows.map(r => ({gameId: r.game_id, setId: r.set_id, title: r.title, mode: r.mode, playedAt: r.played_at, playerCount: r.player_count,
      avgAccuracy: r.avg_accuracy == null ? null : Number(r.avg_accuracy), classKeys: r.class_keys || []}))
  },
  async get(id) { return ok(await (await client()).from('qb_reports').select('report').eq('game_id', id).maybeSingle())?.report || null },
  async remove(id) { ok(await (await client()).from('qb_reports').delete().eq('game_id', id)) }
}

/* ---------- 과제 ---------- */
const hwOut = r => ({id: r.id, setId: r.set_id, title: r.title, classKeys: r.class_keys || [], dueAt: r.due_at, open: r.open})
export const homework = {
  async list() { return ok(await (await client()).from('qb_homework').select('id,set_id,title,class_keys,due_at,open').order('created_at', {ascending: false})).map(hwOut) },
  async save(h) {
    const c = await client(), id = h.id || uid()
    const set = await getSet(h.setId)
    ok(await c.from('qb_homework').upsert({id, set_id: h.setId, title: h.title || set?.title || '', class_keys: h.classKeys || [], due_at: h.dueAt || null,
      open: h.open !== false, questions: set?.questions || [], updated_at: new Date().toISOString()}))
    return {...h, id}
  },
  async remove(id) { ok(await (await client()).from('qb_homework').delete().eq('id', id)) },
  async mine() { if (!me) await loadMe(); hwCache = me ? await rpc('qb_hw_mine') : []; return hwCache.map(({questions, ...h}) => h) },
  async submit(id, result) { await rpc('qb_hw_submit', {p_hw: id, p_result: result}) },
  async results(id) {
    const c = await client()
    const h = ok(await c.from('qb_homework').select('class_keys').eq('id', id).single())
    const [roster, at] = await Promise.all([listRoster(),
      allRows(() => c.from('qb_hw_attempts').select('email,score,correct,total,result,created_at').eq('hw_id', id).order('created_at'))])
    const keys = h.class_keys || []
    return roster.filter(p => !keys.length || keys.includes(p.grade + '-' + p.classNum)).map(p => {
      const a = at.filter(r => low(r.email) === p.email).map(r => ({...r.result, score: r.score, correct: r.correct, total: r.total, at: r.created_at}))
      return {...p, submitted: !!a.length, first: a[0]?.score, best: a.length ? Math.max(...a.map(r => r.score)) : null, count: a.length, attempts: a}
    })
  }
}
