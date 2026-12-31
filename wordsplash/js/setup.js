/* MY Word Splash · 게임 정하기 (교사, Claude 2026-12-29): 게임 → 낱말 → 판 → 규칙. 오른쪽에 판이 바로 보여요 */
import {div, el, btn, put} from './ui.js?v=3'
import {KINDS, SHARES, CLUES, SIZES, TEAM_NAMES, TEAM_ICONS, PAINTS, clueOf} from './rules.js?v=3'
import {books, bookWords, parse, pick, clash} from './words.js?v=3'
import {makeSearch} from './makesearch.js?v=3'
import {makeCross} from './makecross.js?v=3'
import {makeGrid} from './grid.js?v=3'
const defaults = {title: '', kind: 'search', src: 'book', book: '', lessons: [], text: '', size: 'm', shape: 'wide', count: 0, h: true, v: true, d: true, r: false, clueS: 'ko', clueC: 'ko', share: 'all', mode: 'solo', teams: 3, teamNames: TEAM_NAMES, minutes: 5, echo: 8, gold: 3, autoHint: true, first: false}
export const saved = () => { try { return {...defaults, ...JSON.parse(localStorage.getItem('ws.setup') || '{}')} } catch { return {...defaults} } }
export const save = a => localStorage.setItem('ws.setup', JSON.stringify(a))
const usedKey = 'ws.used', used = () => { try { const o = JSON.parse(localStorage.getItem(usedKey) || '{}'); return o.day === new Date().toDateString() ? new Set(o.words) : new Set() } catch { return new Set() } }
export const remember = words => localStorage.setItem(usedKey, JSON.stringify({day: new Date().toDateString(), words: [...new Set([...used(), ...words])].slice(-600)}))
/** 정한 대로 판 만들기. pool = 낱말들, exact = 이 낱말을 그대로 다 쓰기 */
export async function build(a, pool, exact = false) {
  const S = SIZES[a.kind][a.size], [cols, rows] = S[a.shape], n = exact ? pool.length : Math.min(pool.length, a.count || S.n), clue = a.kind === 'search' ? a.clueS : a.clueC
  if (n < 4) throw Error('낱말이 적어요. 네 개보다 많이 골라 주세요.')
  const max = Math.max(cols, rows), gold = Math.min(a.gold, Math.floor(n / 3)); let b
  if (a.kind === 'search') { const only = a.d ? Math.min(cols, rows) : a.h ? cols : rows; b = makeSearch(exact ? pool : pick(pool, n, Math.min(max, only), used()), {cols, rows, dirs: a, gold}) }
  else b = await makeCross(exact ? pool : pick(pool, Math.min(pool.length, n * 3), max, used()), {cols, rows, count: n, gold, ms: 700})
  return {...b, clue, title: a.title, share: a.mode !== 'team' && a.share === 'team' ? 'all' : a.share, mode: a.mode, teams: a.teams, teamNames: a.teamNames, minutes: a.minutes, echo: a.echo, autoHint: a.autoHint, first: a.kind === 'cross' && a.first, words: b.words.map(x => ({...x, clue: clueOf(x, clue)}))}
}
/** 올린 판을 화면용으로 (정답 포함) */
export const asBoard = b => ({kind: b.kind, cols: b.cols, rows: b.rows, letters: b.letters, clue: b.clue, items: b.words.map((x, i) => ({...x, i, len: x.w.length}))})
/** last = 지난 판의 낱말(있으면 '지난 판 낱말'을 고를 수 있어요). blind = 학생이 보는 전자칠판일 수 있어 판을 흐리게 가려 둬요 */
export async function setup({last, go, goText, side, blind = false}) {
  const a = saved(), list = await books(); if (!list.some(b => b.id === a.book)) { a.book = list[0].id; a.lessons = [1] }
  if (a.src === 'last' && !last) a.src = 'book'
  let board = null, job = 0, answers = false
  const form = div('setform'), view = div('preview'), info = div('previnfo'), start = btn(goText, async () => { if (!board) return; start.disabled = true; try { save(a); await go(board, a) } finally { start.disabled = false } }, 'primary big'), again = btn('🎲 다시 섞기', () => make(), 'ghost'), eye = btn('판 보기', () => { view.classList.toggle('blind'); put(eye, view.classList.contains('blind') ? '판 보기' : '판 가리기') }, 'ghost'), ans = btn('정답 보기', () => { answers = !answers; put(ans, answers ? '정답 가리기' : '정답 보기'); draw() }, 'ghost')
  const seg = (key, opts, f) => { const box = div('seg'); for (const [v, t] of Object.entries(opts)) { const val = v === 'true' ? true : v === 'false' ? false : typeof a[key] === 'number' ? +v : v, b = btn(t, () => { a[key] = val; f?.(); show() }, a[key] === val ? 'on' : ''); b.setAttribute('aria-pressed', a[key] === val); box.append(b) } return box }
  const field = (t, help, ...kids) => div('field', div('ft', t, help ? el('small', '', help) : ''), div('fc', ...kids))
  const chips = (keys, f) => div('seg', ...keys.map(([k, t]) => { const b = btn(t, () => { a[k] = !a[k]; f?.(k); show() }, a[k] ? 'on' : ''); b.setAttribute('aria-pressed', a[k]); return b }))
  const group = (n, t, ...kids) => el('section', 'group', el('h3', '', el('i', '', n), t), ...kids)
  const text = el('textarea', 'paste'); text.rows = 6; text.placeholder = 'castle 성\nqueen 여왕\n(엑셀에서 두 칸을 복사해 붙여도 돼요. 셋째 칸은 영어 풀이)'; text.value = a.text; text.oninput = () => { a.text = text.value; clearTimeout(text.t); text.t = setTimeout(() => { showWords(); make() }, 500) }
  const words = div('')
  async function pool() {
    if (a.src === 'last') return {list: last, exact: true}
    if (a.src === 'text') { const p = parse(a.text); return {list: p.words, bad: p.bad} }
    return {list: await bookWords(a.book, a.lessons)}
  }
  function showWords() {
    if (a.src === 'book') {
      const bk = list.find(b => b.id === a.book), sel = el('select'); for (const b of list) { const o = el('option', '', b.title); o.value = b.id; sel.append(o) } sel.value = a.book; sel.onchange = () => { a.book = sel.value; a.lessons = [1]; show() }
      const box = div('lessons', btn('전체', () => { a.lessons = []; show() }, a.lessons.length ? '' : 'on'), ...bk.lessons.map(l => btn(String(l.n), () => { const s = new Set(a.lessons); s.has(l.n) ? s.delete(l.n) : s.add(l.n); a.lessons = [...s].sort((x, y) => x - y); show() }, a.lessons.includes(l.n) ? 'on' : '')))
      words.replaceChildren(field('단어장', '단원은 여러 개를 골라도 돼요', sel), box)
    } else if (a.src === 'text') { const p = parse(a.text); words.replaceChildren(text, div('muted', `낱말 ${p.words.length}개` + (p.bad.length ? ` · 넣지 못한 줄 ${p.bad.length}개: ${p.bad.slice(0, 3).join(', ')} (한 낱말로 된 3~14글자만)` : ''))) } else words.replaceChildren(div('muted', `지난 판 낱말 ${last.length}개를 그대로 써요: ${last.slice(0, 8).map(x => x.w).join(', ')}…`))
  }
  function show() {
    const S = SIZES[a.kind], cross = a.kind === 'cross', y = form.scrollTop
    const count = el('input'); count.type = 'range'; count.min = 6; count.max = 60; count.value = a.count || S[a.size].n; const cn = el('b', '', count.value + '개'); count.oninput = () => { a.count = +count.value; put(cn, a.count + '개'); clearTimeout(count.t); count.t = setTimeout(make, 250) }; count.setAttribute('aria-label', '낱말 수')
    const title = el('input'); title.maxLength = 22; title.value = a.title; title.placeholder = '함께 하는 낱말판'; title.oninput = () => { a.title = title.value; if (board) board.title = a.title }; title.setAttribute('aria-label', '방 이름')
    const names = div('teamnames'); if (a.mode === 'team') for (let i = 0; i < a.teams; i++) { const t = el('input'); t.maxLength = 8; t.value = a.teamNames[i] ?? TEAM_NAMES[i]; t.style.borderColor = PAINTS[i]; t.setAttribute('aria-label', i + 1 + '팀 이름'); t.oninput = () => { a.teamNames = [...a.teamNames]; a.teamNames[i] = t.value; if (board) board.teamNames = a.teamNames }; names.append(el('label', '', TEAM_ICONS[i], t)) }
    showWords()
    form.replaceChildren(
      group(1, '게임', div('kinds', ...Object.entries(KINDS).map(([k, v]) => { const b = btn(div('', el('span', 'ico', v.icon), el('b', '', v.name), el('small', '', v.en)), () => { a.kind = k; a.count = 0; show() }, 'kind ' + k + (a.kind === k ? ' on' : '')); b.setAttribute('aria-pressed', a.kind === k); return b }))),
      group(2, '낱말', seg('src', {book: '단어장', text: '직접 넣기', ...last ? {last: '지난 판 낱말'} : {}}), words, a.src === 'last' ? '' : field('낱말 수', '', count, cn), field(cross ? '풀이' : '찾을 낱말을 보여 주는 방법', '', seg(cross ? 'clueC' : 'clueS', cross ? {ko: CLUES.ko, def: CLUES.def, ex: CLUES.ex} : CLUES))),
      group(3, '판', field('크기', '', seg('size', Object.fromEntries(Object.entries(S).map(([k, v]) => [k, `${v.name} ${v[a.shape].join('×')}`])), () => { a.count = 0 })), field('모양', '전자칠판과 태블릿에는 넓은 판이 커 보여요', seg('shape', {wide: '가로로 넓게', square: '정사각형'})),
        cross ? field('첫 글자', '쉬운 판이 돼요', seg('first', {false: '숨기기', true: '처음부터 보여 주기'})) : field('방향', '쉬움 → ↓ · 보통 대각선까지 · 어려움 거꾸로까지', chips([['h', '→ 가로'], ['v', '↓ 세로'], ['d', '↘ ↗ 대각선'], ['r', '⟲ 거꾸로']], k => { if (!a.h && !a.v && !a.d) a[k === 'r' ? 'h' : k] = true })), field('⭐ 황금 낱말', '점수가 두 배예요', seg('gold', {0: '없음', 3: '3개', 5: '5개'}))),
      group(4, '규칙', field('경기 방식', '', seg('mode', {solo: '개인전', team: '단체전'}, () => { if (a.mode === 'solo' && a.share === 'team') a.share = 'all' })), a.mode === 'team' ? field('팀', '', seg('teams', {2: '2팀', 3: '3팀', 4: '4팀', 5: '5팀', 6: '6팀'}), names) : '',
        field('판 나누기', {all: '먼저 찾은 사람 색으로 칠해요 (땅따먹기)', team: '팀마다 같은 판을 받아 함께 채워요', me: '모두 끝까지 스스로 찾아요'}[a.share], seg('share', {all: SHARES.all.name, ...a.mode === 'team' ? {team: SHARES.team.name} : {}, me: SHARES.me.name})), a.share === 'all' ? field('덤 시간', '친구가 먼저 찾아도 이 안에 찾으면 +2점', seg('echo', {0: '없음', 5: '5초', 8: '8초', 12: '12초'})) : '',
        field('게임 시간', '게임 중에도 늘릴 수 있어요', seg('minutes', {3: '3분', 5: '5분', 7: '7분', 10: '10분', 15: '15분', 0: '제한 없음'})), field('자동 힌트', '시간이 반 남으면 한 번, 끝 무렵에 한 번 더', seg('autoHint', {true: '켜기', false: '끄기'})), field('방 이름', '학생에게 보여요', title)))
    form.scrollTop = y; make()
  }
  async function make() {
    const me = ++job; info.classList.add('busy'); start.disabled = true
    try {
      const {list, exact} = await pool(); if (me !== job) return
      const uniq = exact ? list.filter((x, i) => !list.slice(0, i).some(y => clash(x, y))) : list, b = await build(a, uniq, exact); if (me !== job) return
      board = b; start.disabled = false; const want = a.count || SIZES[a.kind][a.size].n, all = exact || a.src === 'text' && list.length <= want, out = all ? list.map(x => x.w).filter(w => !b.words.some(x => x.w === w)) : []
      put(info, `${b.cols}×${b.rows}칸 · 낱말 ${b.words.length}개` + (out.length ? ` · 자리가 없거나 헷갈려서 뺀 낱말: ${out.slice(0, 5).join(', ')}${out.length > 5 ? ` 외 ${out.length - 5}개` : ''}` : !all && b.words.length < want ? ' · 고른 단원에 쓸 수 있는 낱말이 이만큼이에요' : '')); draw()
    } catch (e) { if (me !== job) return; board = null; view.replaceChildren(div('muted', e.message)); put(info, '') } finally { if (me === job) info.classList.remove('busy') }
  }
  let grid
  function draw() {
    if (!board) return
    const b = asBoard(board); grid = makeGrid(b); view.replaceChildren(grid.root); fit()
    if (answers) b.items.forEach((x, i) => { const c = PAINTS[i % PAINTS.length]; b.kind === 'search' ? grid.stroke(i, x.a, x.b, c, {gold: x.gold}) : grid.fill(x, x.w, c) })
  }
  const fit = () => grid?.fit(view.clientWidth - 12, view.clientHeight - 12, 46), ro = new ResizeObserver(fit); ro.observe(view)
  if (blind) view.classList.add('blind')
  show()
  return {root: div('setup', form, div('setside', view, info, div('row wrap', again, blind ? eye : '', ans), start, side || '')), dispose() { ro.disconnect(); job++ }}
}
