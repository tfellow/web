/* MY Word Splash · 교사 화면 (Claude, 2026-12-29) */
import {host, admin, watchRoom} from './api.js?v=2'
import {main, div, el, btn, link, pop, put, note, display, labels, ranked, place, sc, colorOf, teamName, teamColor, body, fireworks, audioBtn, pico, scenery, motion} from './ui.js?v=2'
import {faceEl, warmBody} from './avatar.js?v=2'
import {boot, brand, logout, connection, about, rulesOf} from './common.js?v=2'
import {setup, saved, save, build, asBoard, remember} from './setup.js?v=2'
import {board, ranking} from './board.js?v=2'
import {makeGrid} from './grid.js?v=2'
import {qrCanvas} from './qr.js?v=2'
import {bigQR, here} from './bigqr.js?v=2'
import {sound, music} from './sound.js?v=2'
import {past, wordTable} from './records.js?v=2'
import {KINDS} from './rules.js?v=2'
boot(true, async () => { warmBody(); const r = await host.resume().catch(() => null); if (r) enter(r); else home() })
let stop = null, view = null, key = '', room = null, info = null, setting = null
const clear = () => { view?.dispose?.(); view = null; key = ''; setting?.dispose(); setting = null }
async function options() {
  const checks = div('stack', el('b', '', '전자칠판에 보이는 이름')), now = labels()
  for (const [k, t] of Object.entries({nick: '별명', no: '학번', name: '실명'})) { const c = el('input'); c.type = 'checkbox'; c.checked = now.includes(k); c.onchange = () => { const l = [...checks.querySelectorAll('input')].filter(x => x.checked).map(x => x.dataset.k); localStorage.setItem('ws.labels', JSON.stringify(l.length ? l : ['nick'])); view?.redraw?.() }; c.dataset.k = k; checks.append(el('label', 'check', c, t)) }
  const out = el('input'); out.type = 'checkbox'; out.disabled = true; pop(el('h2', '', '설정'), div('stack', checks, el('label', 'check', out, '학교 밖 구글 계정도 들어오게 하기 (보통은 꺼 두세요)')))
  try { out.checked = await admin.allowOutside(); out.disabled = false; out.onchange = () => admin.setAllowOutside(out.checked).catch(e => { out.checked = !out.checked; note(e.message) }) } catch (e) { note(e.message) }
}
async function home() {
  stop?.(); stop = null; clear(); room = info = null; scenery('studio'); music('off')
  setting = await setup({goText: '방 열기 →', side: div('row wrap', btn('지난 게임', () => { clear(); past(home) }, 'small ghost'), btn('설정', options, 'small ghost'), link('학생 화면', 'index.html', 'small ghost'), link('설명서', 'guide.html', 'small ghost'), logout()),
    async go(b) { try { const r = await host.create(b.title); await host.board(r.gameId, b); remember(b.words.map(x => x.w)); enter(r) } catch (e) { note(e.message) } }})
  main.replaceChildren(div('studio', div('shead', brand(), el('h1', '', '어떤 판을 칠해 볼까요?')), setting.root))
}
async function enter(r) {
  clear(); info = r
  stop = await watchRoom(r.gameId, {onChange: x => { room = x; show() }, onFind: f => view?.find?.(f), onAlso: m => view?.also?.(m), onDone: d => view?.done?.(d), onGone: home})
}
function show() {
  if (setting) return // 다음 게임을 고르는 중
  const s = room.s, k = s.status + (s.status === 'lobby' ? '' : s.no); document.body.dataset.kind = s.kind || ''
  if (k !== key) { view?.dispose?.(); key = k; view = s.status === 'play' ? board(info) : s.status === 'end' ? result() : s.status === 'final' ? finale() : lobby() }
  view.update?.(room)
}
const lastWords = () => room?.b?.open ? room.b.items.map(({w, ko, en, ex}) => ({w, ko, en, ex})) : null
/** 방 안에서 다음 게임 고르기 */
async function change() {
  const words = lastWords(); view?.dispose?.(); view = null; key = ''; scenery('studio')
  const back = () => { setting?.dispose(); setting = null; show() }
  setting = await setup({last: words, blind: true, goText: '이 판으로 하기 →', side: btn('← 돌아가기', back, 'ghost'), async go(b) { try { await host.board(info.gameId, b); remember(b.words.map(x => x.w)); back() } catch (e) { note(e.message) } }})
  main.replaceChildren(div('studio', div('shead', brand(), el('h1', '', '다음 판을 골라요')), setting.root))
}
/** 버튼 한 번으로 다음 판: 같은 낱말로 다른 게임, 또는 새 낱말로 한 번 더 */
async function quick(e, {kind, same}) {
  const a = {...saved(), kind}, words = lastWords(); e.target.disabled = true
  try {
    let b; if (same) b = await build(a, words, true)
    else { const {bookWords, parse} = await import('./words.js?v=2'); const pool = a.src === 'text' ? parse(a.text).words : a.src === 'book' ? await bookWords(a.book, a.lessons) : words; b = await build(a, pool, a.src === 'last') }
    b.title = room.s.title; save({...a, title: room.s.title}); await host.board(info.gameId, b); remember(b.words.map(x => x.w))
  } catch (err) { note(err.message) } finally { e.target.disabled = false }
}
function lobby() {
  scenery('lobby'); music('lobby'); const id = info.gameId
  let big; const qr = btn('', () => { big = bigQR(info, here(room.ps).length) }, 'qr'), list = div('people'), total = el('h2'), game = div('nextgame'), chips = div('chips'), rules = el('ol', 'rules'), shuffle = btn('🔀 팀 섞기', () => host.shuffleTeams(id), 'small ghost'), start = btn('시작!', async () => { start.disabled = true; try { await host.start(id) } finally { start.disabled = false } }, 'primary huge')
  qr.append(qrCanvas(info.joinUrl), el('small', '', '🔍 누르면 커져요')); qr.setAttribute('aria-label', 'QR코드 크게 보기')
  main.replaceChildren(div('lobby', div('panel door', div('muted', '카메라로 찍거나 PIN을 넣어요'), qr, div('pin', info.pin), div('url', info.joinUrl.replace(/^https?:\/\//, '').replace(/\?.*/, '')), start, div('row wrap', audioBtn('music'), audioBtn(), btn('설정', options, 'small ghost'), btn('방 닫기', () => { if (confirm('방을 닫을까요?')) host.close(id) }, 'small ghost'))), div('hall', div('panel gamecard', pico('idle'), div('', game, chips, rules), btn('게임 바꾸기', change, 'ghost')), div('panel crowd', div('row between', total, shuffle), list))))
  const nodes = new Map()
  return {redraw() { nodes.clear(); this.update(room) }, update({s, ps}) {
    const l = here(ps); big?.set(l.length); put(total, s.title + ' · ' + l.length + '명'); shuffle.hidden = !s.teams.length; start.disabled = !s.no
    put(game, s.kind ? (s.no > 1 ? s.no + '번째 게임 · ' : '') + KINDS[s.kind].icon + ' ' + KINDS[s.kind].name : '게임을 골라 주세요'); chips.replaceChildren(...about(s).slice(1).map(t => el('span', 'chip', t)), s.cols ? el('span', 'chip', s.cols + '×' + s.rows + '칸') : ''); rules.replaceChildren(...s.kind ? rulesOf(s).map(t => el('li', '', t)) : [])
    const groups = s.teams.length ? s.teams.map((t, i) => { const g = div('tgroup', el('h3', '', teamName(s, i))); g.style.setProperty('--c', teamColor(i)); return g }) : [div('tgroup solo')]
    list.className = 'people' + (s.teams.length ? ' teams' : '')
    for (const p of l) {
      let b = nodes.get(p.uid); const fresh = !b
      if (!b || b.name !== display(p)) { b = btn('', () => { const q = room.ps.find(x => x.uid === p.uid), d = pop(el('h2', '', display(q)), q.name ? secret(q) : '', div('stack', ...room.s.teams.map((t, i) => btn(teamName(room.s, i) + ' 팀으로', () => { host.setTeam(id, p.uid, i); d.close() })), btn('내보내기', () => { host.kick(id, p.uid); d.close() }, 'ghost'))) }, 'person'); b.append(faceEl(p, s.teams.length ? 40 : 54), el('span', '', display(p))); b.name = display(p); nodes.set(p.uid, b); if (fresh && motion()) { b.animate([{transform: 'scale(.2)'}, {transform: 'scale(1.15)'}, {transform: 'none'}], 380); sound('tap') } }
      b.style.setProperty('--c', colorOf(s, p)); groups[s.teams.length ? p.team ?? 0 : 0].append(b)
    }
    list.replaceChildren(...groups)
  }, dispose() { big?.close(); music('off') }}
}
/** 이 화면은 전자칠판에 떠 있어서, 학번과 이름은 선생님이 눌러야 보여요 */
function secret(q) { const b = btn('학번과 이름 보기', () => b.replaceWith(div('muted', q.no + ' ' + q.name)), 'small ghost'); return b }
function podium(s, ps, all, team) {
  const list = team ? s.teams.map((t, i) => ({...t, i, v: all ? t.total : t.pts})).sort((a, b) => b.v - a.v) : ranked(s, ps, all), top = ranked(s, ps, all), blocks = div('blocks')
  for (const i of [1, 0, 2]) {
    const x = list[i]; if (!x) continue
    const p = team ? top.find(p => p.team === x.i) : x, b = div('block p' + i, p ? body(p, 100) : '', div('stand', el('i', '', (team ? 1 + list.filter(y => y.v > x.v).length : place(s, ps, x.uid, all)) + '등'), el('b', '', team ? teamName(s, x.i) : display(p)), el('span', '', (team ? x.v : sc(s, x.uid)[all ? 3 : 0]) + '점'))); b.style.setProperty('--c', team ? teamColor(x.i) : colorOf(s, x)); b.style.animationDelay = [1.1, .5, 0][i] + 's'; blocks.append(b)
  }
  return blocks
}
/** 판이 끝난 뒤: 다 드러난 판과 시상대, 다음 할 일 */
function result() {
  scenery('final'); let drawn = '', grid, ro
  const field = div('rfield'), side = div('rside'), bar = div('ractions'); main.replaceChildren(div('result', field, side, bar)); fireworks(true); sound('award')
  const draw = () => {
    const {s, ps, b} = room, other = s.kind === 'search' ? 'cross' : 'search', act = ps.filter(p => sc(s, p.uid)[0] > 0 || p.online !== false), found = new Map([...room.finds.values()].reverse().map(f => [f.i, f]))
    side.replaceChildren(div('row between', el('h1', '', `${s.no}번째 게임 결과`), connection()), podium(s, act, false, s.teams.length > 0), (() => { const r = div('ranks small'); ranking(r, {...s, teams: []}, act, {max: 40}); return r })())
    if (b?.open) {
      const missed = b.items.filter(x => !found.has(x.i)); grid = makeGrid(b); field.replaceChildren(grid.root, div('rnote', missed.length ? `아무도 못 찾은 낱말 ${missed.length}개는 회색이에요: ${missed.slice(0, 8).map(x => x.w).join(', ')}${missed.length > 8 ? '…' : ''}` : '🎉 모든 낱말을 찾았어요!'))
      for (const x of b.items) { const f = found.get(x.i), c = !f ? '#8d88a8' : s.share === 'all' ? colorOf(s, ps.find(p => p.uid === f.uid) || {}) : '#ffb800'; b.kind === 'search' ? grid.stroke(x.i, x.a, x.b, c, {gold: x.gold}) : grid.fill(x, x.w, c) }
      ro?.disconnect(); ro = new ResizeObserver(() => grid.fit(field.clientWidth - 24, field.clientHeight - 64, 90)); ro.observe(field)
    }
    bar.replaceChildren(btn(`같은 낱말로 ${KINDS[other].icon} ${KINDS[other].name}`, e => quick(e, {kind: other, same: true}), 'primary big'), btn('새 낱말로 한 번 더', e => quick(e, {kind: s.kind, same: false})), btn('설정 바꾸기', change), btn('낱말 보기', () => { const d = pop(el('h2', '', '이번 판의 낱말'), btn('인쇄', () => print(), 'small ghost'), wordTable(b.items.map(x => ({...x, by: ps.find(p => p.uid === found.get(x.i)?.uid)?.nick})))); d.classList.add('wide', 'printable') }), btn('🏆 총점 시상식', () => host.final(info.gameId)))
  }
  return {redraw: draw, update({s, ps, b}) { const k = [b?.open, ps.length, JSON.stringify(s.scores)].join(); if (k !== drawn) { drawn = k; draw() } }, dispose() { ro?.disconnect() }}
}
function finale() {
  scenery('final'); music('off'); let team = room.s.teams.length > 0, drawn = false
  const draw = () => {
    const {s, ps} = room, act = ps.filter(p => sc(s, p.uid)[3] > 0 || p.online !== false), rest = team ? [] : ranked(s, act, true).slice(3, 10)
    main.replaceChildren(div('ceremony', el('h1', '', team ? '🏆 팀 시상식' : '🏆 오늘의 총점 시상식'), div('muted', `게임 ${s.no}판의 점수를 모두 더했어요`), podium(s, act, true, team), div('chips', ...rest.map(p => el('span', 'chip', `${place(s, act, p.uid, true)}등 ${display(p)} ${sc(s, p.uid)[3]}점`))), div('row wrap center', team ? btn('개인 시상으로 →', () => { team = false; draw() }, 'primary big') : s.teams.length ? btn('팀 시상 다시 보기', () => { team = true; draw() }) : '', btn('게임 더 하기', change), btn('지난 게임 기록', () => { const id = info.gameId; if (confirm('방을 닫고 기록을 볼까요?')) host.close(id).then(() => { stop?.(); stop = null; clear(); past(home) }) }), btn('방 닫기', () => host.close(info.gameId)))))
    fireworks(true); sound('award')
  }
  return {redraw: draw, update() { if (!drawn) { drawn = true; draw() } }}
}
