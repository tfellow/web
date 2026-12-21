import { picture as themedImage } from './looks.js'
import { teacher as api } from './api.js'
import { add, dow, label, week, diff } from './engine.js'
import {
  h, box, row, txt, small, title, btn, input, area, select, field, check, modal, toast, today,
} from './ui.js'
import { levels, picture, moodName } from './checkin.js'

const panel = (...x) => box('panel', ...x)
const advisory = '참고용 · 공식 출결 아님'
const NOTICE = `[아침 체크인 안내]
교실 문을 들어오면 등교 완료 버튼을 누르고, 지금의 기분을 골라 주세요. 기분은 고르지 않아도 괜찮아요.
누른 시각과 고른 기분은 담임과 공동 담임 선생님만 보고, 학교생활을 돕는 데만 써요. 공식 출결이나 성적에 쓰지 않아요. 친구 화면과 전자칠판에는 나오지 않아요.
학년이 끝나는 2월 말에 기록을 지워요. 그 전에도 학생이나 보호자가 요청하면 지워요.`
const yearStart = () => (+today().slice(0, 4) - (today().slice(5, 7) < '03' ? 1 : 0)) + '-03-01'
const short = d => +d.slice(5, 7) + '/' + +d.slice(8)
const button = (name, fn, disabled) => Object.assign(btn(name, fn), { disabled })
const tori = n => themedImage(h('img', 'tori'), n)

// 가릴 때 폼을 없애지 않아 입력 중인 상담 메모가 남아요.
const IDLE = 300000
let touched = Date.now(), timer
const drafts = new Map()   // 쓰던 상담 메모. 달이나 학생을 바꿔도 남고, 창을 닫으면 사라져요.
function touch() {
  touched = Date.now()
  clearTimeout(timer)
  timer = setTimeout(() => {
    const view = document.querySelector('.view:has(.morning)')
    if (view) idleCheck(view)
  }, IDLE)
}
for (const key of ['pointerdown', 'keydown', 'input', 'wheel']) addEventListener(key, touch, true)
export function idleCheck(view) {
  if (view.classList.contains('veiled')) return true
  if (Date.now() - touched < IDLE) return false
  const hidden = [view, ...document.querySelectorAll('dialog[open]')]
  const focus = document.activeElement
  function restore() {
    for (const el of hidden) {
      el.querySelector('.veil')?.remove()
      el.classList.remove('veiled')
    }
    touch()
    focus?.focus()
  }
  for (const el of hidden) {
    el.classList.add('veiled')
    const reopen = btn('다시 보기', restore, 'primary')
    el.append(box('veil', title('잠시 가렸어요', 'moon'), '학생 기록이라 5분 동안 쓰지 않으면 가려요.', reopen))
    reopen.focus()
  }
  return true
}
function arrivalDialog(id, m, d, done) {
  const t = input('time', m.at)
  const send = async (v) => {
    await api.setArrival(id, m.memberId, d, v)
    dialog.close()
    await done()
  }
  const dialog = modal(
    m.number + '번 ' + m.name + ' · 등교 시각',
    small(label(d) + (m.first ? ' · 학생이 누른 시각 ' + m.first : ' · 학생이 누른 기록이 없어요')),
    field('등교 시각', t),
    small('고친 시각에는 ‘선생님이 고침’ 표시가 남고, 학생에게도 보여요.'),
    row(
      btn('저장', () => (t.value ? send(t.value) : toast('시각을 넣어 주세요')), 'primary'),
      m.at && btn('등교 기록 지우기', () => confirm('이날 등교 시각을 지울까요?') && send(''), 'danger'),
    ),
  )
}
const copyNotice = () =>
  btn('안내 문구 복사', async () => {
    await navigator.clipboard.writeText(NOTICE)
    toast('안내 문구를 복사했어요')
  })

export async function morning(c, arg, { go, owner }) {
  if (!c.checkin) return intro(c, owner, go)
  if (!arg?.open) return panel(
    box('cover', tori(5), title('아침 체크인'),
      h('b', '', '지금 화면이 전자칠판이나 TV에 나오고 있지 않은지 확인해 주세요'),
      small('담임과 공동 담임만 볼 수 있어요. 5분 동안 쓰지 않으면 다시 가려요.'),
      btn('기록 열기', () => { touch(); return go({ open: true }) }, 'primary'), small(advisory)),
  )
  const tab = arg.tab || '오늘'
  const change = x => go({ open: true, date: arg.date, tab: x === '오늘' ? undefined : x })
  const tabs = ['오늘', '학생 기록', '반 흐름'].map(x =>
    btn(x, () => change(x), tab === x ? 'active' : ''))
  const content = tab === '오늘' ? await daily(c, arg, go, owner)
    : tab === '학생 기록' ? await record(c, arg, go, owner) : await classFlow(c.id, arg, go)
  return box('stack morning', box('between noPrint', box('amTabs', tabs), small(advisory)), content)
}

async function daily(c, arg, go, owner) {
  const id = c.id, d = arg.date || today()
  const { list, schoolDay } = await api.morning(id, d)
  const again = () => go({ open: true, date: d })
  const move = date => go({ open: true, date })
  const open = m => go({ open: true, tab: '학생 기록', mid: m.memberId, date: d })
  const arrival = m => arrivalDialog(id, m, d, again)
  const date = Object.assign(input('date', d), { min: yearStart(), max: today() })
  date.setAttribute('aria-label', '날짜 고르기')
  date.onchange = () => date.value && date.validity.valid ? move(date.value) : date.reportValidity()
  function group(name, people, hint, act, key) {
    return box('amGroup', title(name, key), small(hint),
      people.length ? row(people.map(m => btn(m.number + '번 ' + m.name, () => act(m)))) : small('없어요'))
  }
  return box('stack daily',
    box('between', box('dateNav',
      button('전날', () => move(add(d, -1)), d <= yearStart()), date,
      button('다음 날', () => move(add(d, 1)), d >= today())),
      d === today() ? btn('새로고침', again) : btn('오늘로', () => move(today()))),
    box('amGroups',
      schoolDay ? group(d === today() ? '아직 등교 전' : '등교 기록 없음', list.filter(m => !m.at),
        '이름을 누르면 등교 시각을 넣을 수 있어요.', arrival, 'clock') : box('amGroup', '쉬는 날이에요.'),
      group('며칠째 흐린 날씨', list.filter(m => m.low),
        '최근 세 번 모두 비나 천둥번개예요. 진단이 아닌, 안부를 살필 신호예요.', open, 'cloud')),
    box('roll', list.map(m => {
      const time = btn(m.at || '–', () => arrival(m), 'time')
      time.setAttribute('aria-label', m.name + ' 등교 시각 ' + (m.at || '넣기'))
      if (m.fixed) time.append(small('고침'))
      const mood = m.mood && moodName(m.mood) + ' ' + m.mood
      const art = mood ? picture(m.mood, mood) : box('')
      art.title = mood || ''
      return box('rollRow', btn(m.number + '번 ' + m.name, () => open(m), 'who'), time, art)
    })),
    owner &&
      h(
        'details',
        'options',
        h('summary', '', '아침 체크인 설정'),
        box(
          'stack',
          small('끄면 학생 화면에서 바로 사라져요. 쌓인 기록은 학년 말까지 남고, 다시 켜면 이어져요.'),
          row(
            copyNotice(),
            btn(
              '아침 체크인 끄기',
              async () => {
                if (!confirm('아침 체크인을 끌까요? 학생 화면에서 바로 사라져요.')) return
                await api.setCheckin(id, false)
                await go()
              },
              'danger',
            ),
          ),
        ),
      ),
  )
}
function intro(c, owner, go) {
  const told = check('학생과 보호자에게 안내하고 필요한 동의를 받았어요'),
    on = btn(
      '아침 체크인 켜기',
      async () => {
        await api.setCheckin(c.id, true)
        toast('학생 화면에 아침 카드가 생겼어요')
        await go()
      },
      'primary',
    )
  on.disabled = true
  told.i.onchange = () => (on.disabled = !told.i.checked)
  return panel(
    box('between', title('아침 체크인', 'sun'), small(advisory)),
    box('sampleSky', levels.map(k => picture(k, moodName(k)))),
    '학생이 교실 문을 들어오며 등교 완료를 누르면 시각이 남아요. 지금의 기분도 다섯 가지 마음 날씨 중에서 고를 수 있어요.',
    h(
      'ul',
      'plain',
      [
        '담임과 공동 담임만 봐요. 친구 화면과 전자칠판에는 아무것도 나오지 않아요.',
        '버튼은 교실 밖에서도 누를 수 있어요. 공식 출결로 쓰지 말고, 실제와 다르면 시각을 고쳐 주세요.',
        '기록은 학년이 끝나는 2월 말까지 보관하고 자동으로 지워요.',
        '만 14세 미만 학생이 있으면 켜기 전에 보호자께 안내하고 필요한 동의를 받아 주세요.',
      ].map((s) => h('li', '', s)),
    ),
    h('details', 'options', h('summary', '', '안내 문구 보기'), box('preview rich', NOTICE)),
    owner ? [told.el, row(on, copyNotice())] : small('담임 선생님이 켤 수 있어요.'),
  )
}

function period(arg, go) {
  const now = today(), year = yearStart()
  const presets = { '이번 주': week(now), '이번 달': now.slice(0, 7) + '-01', '이번 학년': year }
  const current = arg.range || '이번 달'
  const from = (presets[current] || arg.from) < year ? year : presets[current] || arg.from
  const to = presets[current] ? now : arg.to
  function custom() {
    const a = input('date', from), b = input('date', to)
    for (const el of [a, b]) Object.assign(el, { min: year, max: now, required: true })
    const dialog = modal('직접 고르기', field('시작일', a), field('종료일', b),
      btn('적용', () => {
        if (!a.reportValidity() || !b.reportValidity()) return
        if (a.value > b.value) return toast('시작일을 확인해 주세요.')
        dialog.close()
        return go({ ...arg, range: '직접 고르기', from: a.value, to: b.value })
      }, 'primary'))
  }
  const controls = box('between noPrint',
    box('periods', [...Object.keys(presets), '직접 고르기'].map(range =>
      btn(range, presets[range] ? () => go({ ...arg, range }) : custom, current === range ? 'active' : ''))),
    small(from + ' ~ ' + to))
  return { controls, dates: { from, to } }
}
function series(from, to, step = 1) {
  const days = []
  for (let d = from; d <= to; d = add(d, step)) days.push(d)
  return days
}
function dayRows(r) {
  const days = new Map(r.days.map(x => [x.date, x]))
  return series(r.from, r.to).map(date => days.get(date) || { date })
}
const average = s => s.avg == null ? '기록이 더 필요해요' : '평균 ' + s.avg
function distribution(s, unit) {
  return box('distribution',
    box('between', h('b', '', average(s)), small('기록 ' + s.count + unit)),
    levels.map(k => {
      const fill = box('fill')
      fill.style.width = (s.by[k] * 100 / (s.count || 1)) + '%'
      return box('freq', picture(k), txt(k + ' ' + moodName(k)), box('track', fill), h('b', '', s.by[k] + unit))
    }))
}
function table(head, rows) {
  return h('table', 'weatherTable',
    h('thead', '', h('tr', '', head.map(s => h('th', '', s)))),
    h('tbody', '', rows.map(cells => h('tr', '', cells.map(s => h('td', '', s))))))
}
function svgNode(tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v)
  return el
}
// 가로축은 빠진 날과 주까지 펼쳐요. 날짜별 선은 이웃한 두 날에 기록이 있을 때만 그려요.
function graph(r, kind, forPrint = false) {
  const daily = kind === '날짜별', weekday = kind === '요일별'
  const stats = daily ? r.mood.weeks : weekday ? r.weekdays : r.weeks
  const keys = weekday ? [1, 2, 3, 4, 5] : series(week(r.from), r.to, 7)
  const groups = keys.map(key => stats.find(s => s.key === key) || { key, count: 0, avg: null })
  const days = daily ? dayRows(r) : []
  const n = daily ? days.length : keys.length
  const x = i => (i + .5) * 100 / n + '%'
  const y = k => 20 + (5 - k) * 40
  const svg = svgNode('svg', { class: 'plot', 'aria-hidden': true })
  function mark(tag, attrs, tip) {
    const el = svgNode(tag, attrs)
    if (tip) {
      const label = svgNode('title', {})
      label.textContent = tip
      el.append(label)
    }
    svg.append(el)
  }
  for (const k of levels) mark('line', { class: 'guideLine', x1: 0, x2: '100%', y1: y(k), y2: y(k) })
  const ticks = box('ticks')
  function tick(i, text) {
    const t = txt(text)
    t.style.left = x(i)
    ticks.append(t)
  }
  let lastTick = -5
  days.forEach((d, i) => {
    const monday = dow(d.date) === 1 && i - lastTick >= 5
    const last = i === n - 1 && i - lastTick >= 5
    if (!i || n <= 4 || monday || last) {
      tick(i, short(d.date))
      lastTick = i
    }
    if (!d.mood) return
    const prev = days[i - 1]?.mood
    if (prev) mark('line', { class: 'join', x1: x(i - 1), x2: x(i), y1: y(prev), y2: y(d.mood) })
    mark('circle', { class: 'point', cx: x(i), cy: y(d.mood), r: 4 }, d.date + ' ' + moodName(d.mood))
  })
  const names = groups.map(g => weekday ? '일월화수목금토'[g.key] : short(g.key))
  groups.forEach((g, i) => {
    if (!daily) tick(i, names[i])
    if (g.avg == null) return
    const tip = names[i] + ' · ' + average(g) + ' · 기록 ' + g.count + (daily ? '일' : '건')
    if (daily) {
      const start = Math.max(0, diff(g.key, r.from)), end = Math.min(n - 1, diff(g.key, r.from) + 6)
      mark('line', { class: 'weekMean', x1: x(start - .25), x2: x(end + .25), y1: y(g.avg), y2: y(g.avg) }, tip)
    } else {
      const prev = groups[i - 1]?.avg
      if (!weekday && prev != null) mark('line', { class: 'join', x1: x(i - 1), x2: x(i), y1: y(prev), y2: y(g.avg) })
      mark('circle', { class: 'point', cx: x(i), cy: y(g.avg), r: 5 }, tip)
    }
  })
  // 평균과 같은 값의 점도 가리지 않도록 점을 맨 위에 두어요.
  for (const dot of svg.querySelectorAll('.point')) svg.append(dot)
  const canvas = box('plotArea', svg, ticks)
  canvas.style.minWidth = (daily && n > 4 ? n * 9 : n * 42) + 'px'
  const viewport = box('plotScroll', canvas)
  viewport.tabIndex = 0
  if (!forPrint) requestAnimationFrame(() => { viewport.scrollLeft = viewport.scrollWidth })
  viewport.setAttribute('aria-label', kind + ' 마음 날씨 그래프')
  const labels = levels.map(k => box('axisLabel', picture(k), txt(moodName(k)), h('b', '', k)))
  const chart = box('chart', box('axis', labels), viewport)
  if (forPrint) return box('graph', h('b', '', r.from + ' ~ ' + r.to), chart)
  const summary = groups.map((s, i) => box('bucket', small(names[i] + (weekday ? '요일' : ' 주')),
    h('b', '', average(s)), small('기록 ' + s.count + (daily ? '일' : '건'))))
  return box('graph',
    box('between', h('h3', '', daily ? '마음 날씨 흐름' : kind + ' 평균'),
      daily && box('legend', txt('● 날짜별 기록'), txt('━ 주간 평균'))),
    chart,
    daily ? h('details', 'noPrint options', h('summary', '', '날짜별 기록과 주간 평균 보기'),
      box('buckets', summary), table(['날짜', '마음 날씨'], days.map(d => [d.date, d.mood ? d.mood + ' ' + moodName(d.mood) : '–'])))
      : box('buckets', summary))
}
// 긴 기간도 인쇄할 때 점이 겹치지 않도록 월요일을 경계로 나눠요.
function recordFlow(r) {
  const flow = box('flowGrid', graph(r, '날짜별'), distribution(r.mood.all, '일'))
  const months = r.mood.months.length > 1 && box('graph months', h('h3', '', '월별 평균'),
    box('buckets', r.mood.months.map(m => box('bucket', small(+m.key.slice(5) + '월'),
      h('b', '', average(m)), small('기록 ' + m.count + '일')))))
  if (diff(r.to, r.from) < 42) return [flow, months]
  flow.classList.add('longPeriod')
  const parts = box('printOnly', h('h3', '', '마음 날씨 흐름 · ● 날짜별 기록  ━ 주간 평균'))
  for (let from = r.from; from <= r.to;) {
    const end = add(week(from), 41)
    const to = end < r.to ? end : r.to
    parts.append(graph({ ...r, from, to }, '날짜별', true))
    from = add(to, 1)
  }
  return [flow, months, parts]
}
async function classFlow(id, arg, go) {
  const { controls, dates } = period(arg, go)
  const r = await api.classMood(id, dates)
  return panel(title('우리 반 마음 날씨', 'cloud'), controls,
    box('flowGrid', graph(r, '주별'), distribution(r.all, '건')), graph(r, '요일별'))
}

function calendar(r, month, again, correct) {
  const first = month + '-01', next = add(first, 32).slice(0, 7)
  const days = new Map(r.days.map(d => [d.date, d]))
  const cells = Array.from('월화수목금').map(x => h('b', '', x))
  for (const date of series(week(first), add(next + '-01', -1))) {
    if ([0, 6].includes(dow(date))) continue
    if (date < first) { cells.push(box('')); continue }
    const d = days.get(date) || { date }
    const cell = btn('', () => correct(d), date === today() ? 'current' : '')
    cell.disabled = date > today()
    cell.setAttribute('aria-label', [label(date), d.at, d.fixed && '고침', moodName(d.mood)].filter(Boolean).join(' '))
    cell.append(box('between', txt(+date.slice(8)), d.mood && picture(d.mood, moodName(d.mood))),
      txt((d.at || '') + (d.fixed ? ' 고침' : ''), 'muted'))
    cells.push(cell)
  }
  return panel(box('between',
    title(+month.slice(5) + '월 등교와 마음 날씨', 'calendar'),
    row(button('지난달', () => again({ month: add(first, -1).slice(0, 7) }), first <= yearStart()),
      button('다음 달', () => again({ month: next }), next > today().slice(0, 7)))),
    box('checkMonth', cells), small('날짜를 누르면 등교 시각을 확인하고 고칠 수 있어요.'))
}
async function record(c, arg, go, owner) {
  const people = await api.members(c.id)
  if (!people.length) return panel('먼저 반 설정에서 학생을 등록해 주세요.')
  const mid = arg.mid || people[0].id, id = c.id
  const again = (x = {}) => go({ ...arg, mid, ...x })
  const who = select(people.map(m => [m.id, m.number + '번 ' + m.name]), mid)
  who.setAttribute('aria-label', '학생 고르기')
  who.onchange = () => {
    const next = who.value
    // 새 기록이 올 때까지 현재 기록과 이름을 일치시켜요.
    who.value = mid
    return again({ mid: next })
  }
  const now = today(), year = yearStart()
  const month = arg.month || (arg.date || now).slice(0, 7)
  const { controls, dates } = period({ ...arg, mid }, go)
  const full = api.record(id, mid, { from: year, to: now })
  const [r, all] = await Promise.all([dates.from === year && dates.to === now ? full : api.record(id, mid, dates), full])
  const correct = d => arrivalDialog(id, { ...d, memberId: mid, name: r.name, number: r.number }, d.date, again)
  return box('stack record',
    panel(box('between noPrint', who, controls),
      box('printOnly', title(r.number + '번 ' + r.name + ' · ' + r.from + ' ~ ' + r.to), small(advisory)),
      recordFlow(r),
      small('빈 날은 선을 잇지 않아요. 평균은 기록이 3개 이상일 때만 보여요.')),
    box('recordGrid noPrint', calendar(all, month, again, correct), memos(id, mid, all.memos, now, now, year, again)),
    report(r),
    owner &&
      box('noPrint panel',
        h(
          'details',
          'options',
          h('summary', '', '이 학생의 기록 모두 지우기'),
          box(
            'stack',
            small('등교 시각, 마음 날씨, 상담 메모를 모두 지워요. 학생이나 보호자가 요청할 때 써요. 되돌릴 수 없어요.'),
            btn(
              '모두 지우기',
              async () => {
                const s = prompt('지우려면 학생 이름을 그대로 입력해 주세요. ' + r.name)
                if (s !== r.name) return toast('지우지 않았어요')
                await api.deleteRecords(id, mid)
                toast('기록을 지웠어요')
                await again()
              },
              'danger',
            ),
          ),
        ),
      ),
  )
}
function memos(id, mid, list, picked, now, year, again) {
  const form = (text, d) => {
    const x = area(text, '상담한 내용을 적어요.'),
      date = input('date', d)
    x.maxLength = 2000
    date.min = year
    date.max = now
    x.setAttribute('aria-label', '상담 메모')
    date.setAttribute('aria-label', '메모 날짜')
    return { x, date }
  }
  const fresh = form(drafts.get(mid) || '', picked > now ? now : picked)
  fresh.x.oninput = () => drafts.set(mid, fresh.x.value)
  function edit(m) {
    const f = form(m.text, m.date)
    const dialog = modal(
      '상담 메모 고치기',
      f.date,
      f.x,
      btn(
        '저장',
        async () => {
          await api.saveMemo(id, mid, { id: m.id, updatedAt: m.updatedAt, date: f.date.value, text: f.x.value })
          dialog.close()
          await again()
        },
        'primary',
      ),
    )
  }
  return panel(
    title('상담 메모', 'homework'),
    small('담임과 공동 담임만 봐요. 학생에게는 보이지 않아요.'),
    fresh.x,
    row(
      fresh.date,
      btn(
        '메모 저장',
        async () => {
          if (!fresh.x.value.trim()) return fresh.x.focus()
          await api.saveMemo(id, mid, { date: fresh.date.value, text: fresh.x.value })
          drafts.delete(mid)
          toast('메모를 저장했어요')
          await again()
        },
        'primary',
      ),
    ),
    list.map((m) =>
      box(
        'memo',
        box('between', h('b', '', label(m.date)), small(m.mine ? '내가 씀' : '다른 담임이 씀')),
        txt(m.text, 'rich'),
        row(
          btn('고치기', () => edit(m)),
          btn(
            '지우기',
            async () => {
              if (!confirm('이 메모를 지울까요? 되돌릴 수 없어요.')) return
              await api.deleteMemo(id, m.id)
              await again()
            },
            'danger',
          ),
        ),
      ),
    ),
  )
}

function report(data) {
  const withMemo = check('상담 메모도 넣기')
  const heads = ['날짜', '등교 시각', '고침', '학생이 누른 시각', '마음 날씨(1~5)', '날씨 이름']
  const rows = dayRows(data).map(d => [d.date, d.at, d.fixed ? '고침' : '', d.first, d.mood, moodName(d.mood)])
  const memos = box('printOnly')
  withMemo.i.onchange = () => {
    memos.replaceChildren()
    if (withMemo.i.checked && data.memos.length) {
      memos.append(h('h3', '', '상담 메모'),
        ...data.memos.map(m => box('memo', h('b', '', label(m.date)), txt(m.text, 'rich'))))
    }
  }
  function csv() {
    const cell = s => '"' + String(s ?? '').replace(/^(?=\s*[=+\-@]|[\t\r\n])/, "'").replaceAll('"', '""') + '"'
    const lines = [heads.slice(), ...rows.map(row => row.slice())]
    if (withMemo.i.checked) {
      lines[0].push('상담 메모')
      for (const line of lines.slice(1)) line.push(data.memos.filter(m => m.date === line[0]).map(m => m.text).join('\n'))
    }
    const a = h('a', '')
    a.href = URL.createObjectURL(
      new Blob(['\ufeff' + lines.map((l) => l.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }),
    )
    a.download = data.number + '번_' + data.name + '_' + data.from + '_' + data.to + '.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    toast('개인 기록이 든 파일이에요. 다 쓰면 지워 주세요')
  }

  return box('panel exports',
    box('between noPrint', box('', title('기간 기록', 'homework'), small(data.from + ' ~ ' + data.to)),
      row(withMemo.el, btn('인쇄', () => window.print()), btn('CSV 받기', csv))),
    box('printOnly', table(heads, rows)), memos)
}
