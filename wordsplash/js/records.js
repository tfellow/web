/* MY Word Splash · 지난 게임 (교사, Claude 2026-12-29) */
import {records} from './api.js?v=3'
import {main, div, el, btn, note, scenery, speakBtn} from './ui.js?v=3'
import {brand} from './common.js?v=3'
import {speak} from './sound.js?v=3'
import {KINDS, SHARES, CLUES} from './rules.js?v=3'
const table = (head, rows) => el('table', '', el('tr', '', ...head.map(h => el('th', '', h))), ...rows.map(r => el('tr', '', ...r.map(v => el('td', '', v ?? '')))))
export const wordTable = words => table(['낱말', '', '뜻', '영어 풀이', '찾은 사람'], words.map(x => [el('b', '', x.w), speakBtn(x.w, speak), x.ko, (x.en || '').replaceAll('~', '____'), x.by || '—']))
function csv(name, rows) {
  const cell = v => { const t = String(v ?? ''); return '"' + (/^\s*[=+@-]/.test(t) ? "'" : '') + t.replaceAll('"', '""') + '"' }
  const a = el('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'})); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const day = t => new Date(t).toLocaleString('ko-KR', {month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'})
export async function past(back) {
  scenery('studio'); let list; try { list = await records.list() } catch (e) { note(e.message); return back() }
  main.replaceChildren(div('page narrow', brand(), btn('← 처음으로', back, 'ghost'), div('panel stack', el('h1', '', '지난 게임'), ...list.length ? list.map(g => btn(div('gamerow', el('b', '', `${KINDS[g.kind].icon} ${g.title}`), el('span', 'muted', `${day(g.at)} · ${KINDS[g.kind].name} · ${SHARES[g.share].name}${g.mode === 'team' ? ' · 단체전' : ''} · ${g.count}명 · 낱말 ${g.found}/${g.total}`), el('span', '', g.top.map((p, i) => `${['🥇', '🥈', '🥉'][i]} ${p.nick} ${p.pts}점`).join('   '))), () => one(g, back), 'rowbtn')) : [div('muted', '끝난 게임이 여기에 쌓여요.')])))
}
async function one(g, back) {
  let r; try { r = await records.result(g.gameId, g.no) } catch (e) { return note(e.message) }
  const team = r.mode === 'team', ph = ['순위', '별명', '학번', '이름', ...team ? ['팀'] : [], '점수', '찾은 낱말', '덤', '낱말'], players = r.players.map(p => [p.rank, p.nick, p.no, p.name, ...team ? [r.teamNames?.[p.team] || p.team + 1 + '팀'] : [], p.pts, p.n, p.also, p.words.join(', ')]), hard = [...r.words].sort((a, b) => a.found - b.found), wh = ['낱말', '뜻', '찾은 학생 수', '가장 먼저'], words = hard.map(x => [x.w, x.ko, x.found, x.by || '—'])
  main.replaceChildren(div('page', brand(), div('row wrap noprint', btn('← 목록', () => past(back), 'ghost'), btn('CSV 받기', () => csv('word-splash.csv', [ph, ...players, [], wh, ...words]), 'ghost'), btn('인쇄', () => print(), 'ghost'), btn('지우기', async () => { if (confirm('이 판의 기록을 지울까요? 학생의 기록에서도 사라지고 되돌릴 수 없어요.')) { await records.remove(g.gameId, g.no); past(back) } }, 'ghost')), div('panel', el('h1', '', `${KINDS[r.kind].icon} ${r.title}`), div('muted', `${day(r.at)} · ${KINDS[r.kind].name} ${r.cols}×${r.rows} · ${SHARES[r.share].name} · ${CLUES[r.clue]}`), table(ph, players), el('h2', '', '어려웠던 낱말부터'), table(wh, words))))
}
