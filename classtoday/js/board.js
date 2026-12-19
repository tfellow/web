import { board, calendar, MOCK } from './api.js'
import { add, diff, label, current, minutes, scene } from './engine.js'
import {
  h,
  box,
  row,
  txt,
  small,
  title,
  btn,
  icon,
  main,
  clockBar,
  art,
  enter,
  theme,
  today,
  time,
  now,
  weather,
  english,
  status,
  subject,
  dish,
  kinds,
  link,
  toast,
} from './ui.js'
const modes = {
  morning: '아침',
  lesson: '수업',
  break: '쉬는 시간',
  lunch: '점심',
  close: '종례',
  all: '전체 보기',
  rest: '쉬는 날',
}
const poses = { morning: 0, lesson: 1, break: 5, lunch: 2, close: 3, all: 0, rest: 4 }
let id,
  data,
  next,
  upcoming = [],
  air = {},
  line = [],
  manual = '',
  pinned = false,
  expires = 0,
  paused = false,
  size = 0,
  page = 0,
  key = '',
  pageAt = 0,
  lock,
  offline = false
const bar = box('controls'),
  stage = box('stage'),
  clock = h('time', ''),
  pager = txt(''),
  banner = box('banner'),
  top = box('boardTop')
const frame = box('frame', banner, top, stage, bar)
let sheets = []
function select(k) {
  manual = k
  pinned = false
  expires = Date.now() + 600000
  page = 0
  render(true)
}
function control(name, k, action, active = false) {
  const b = btn('', action, active ? 'active' : '', k)
  b.title = name
  b.setAttribute('aria-label', name)
  return b
}
function controls(mode) {
  const buttons = Object.keys(modes)
    .filter((k) => k !== 'rest')
    .map((k) => btn(modes[k], () => select(k), manual === k ? 'active' : mode === k ? 'current' : ''))
  bar.replaceChildren(
    clock,
    ...buttons,
    btn('자동', () => select(''), !manual ? 'active' : ''),
    control(
      '장면 고정',
      'pin',
      () => {
        if (!manual) manual = mode
        pinned = !pinned
        expires = Date.now() + 600000
        render(true)
      },
      pinned,
    ),
    pager,
    control(
      paused ? '계속 넘기기' : '넘김 멈춤',
      paused ? 'play' : 'pause',
      () => {
        paused = !paused
        controls(mode)
      },
      paused,
    ),
    btn('가' + (size + 1), () => {
      size = (size + 1) % 3
      render(true)
    }),
    control('밝기 전환', 'moon', () => document.body.classList.toggle('dark')),
    control('전체 화면', 'full', async () =>
      document.fullscreenElement ? document.exitFullscreen() : frame.requestFullscreen(),
    ),
  )
}
function turn(delta = 1) {
  const total = Math.max(1, ...sheets.map((a) => a.length))
  page = (page + delta + total) % total
  pageAt = Date.now()
  sheets.forEach((a) => a.forEach((el, i) => (el.hidden = i !== page % a.length)))
  pager.textContent = page + 1 + '/' + total
}
function paper(name, k, items, cls = '') {
  const wrap = box('paper ' + cls, title(name, k)),
    pages = []
  stage._pending.push(() => {
    const well = box('well')
    wrap.append(well)
    let p
    function fresh() {
      if (p) p.hidden = true
      p = box('sheet')
      pages.push(p)
      well.append(p)
    }
    fresh()
    for (const item of items.length ? items : ['지금은 새 소식이 없어요.']) {
      const el = item instanceof Node ? item : box('entry', item)
      p.append(el)
      if (p.scrollHeight > p.clientHeight + 1 && p.children.length > 1) {
        fresh()
        p.append(el)
      }
      if (p.scrollHeight > p.clientHeight + 1) {
        let text = el.textContent
        el.remove()
        while (text) {
          const part = box('entry')
          p.append(part)
          let lo = 1,
            hi = text.length
          while (lo < hi) {
            const m = Math.ceil((lo + hi) / 2)
            part.textContent = text.slice(0, m)
            if (p.scrollHeight > p.clientHeight + 1) hi = m - 1
            else lo = m
          }
          part.textContent = text.slice(0, lo)
          text = text.slice(lo)
          if (text) fresh()
        }
      }
    }
    sheets.push(pages)
  })
  return wrap
}
const postItem = (p) =>
  box(
    'entry',
    txt(p.important ? '중요' : p.subject || kinds[p.kind], 'tag ' + (p.important ? 'exam' : p.kind)),
    h(
      'b',
      '',
      (p.important && p.subject ? p.subject + ' · ' : '') + p.title + (p.body ? ' — ' + p.body : ''),
    ),
    p.important && small('확인 ' + p.confirmCount + '/' + p.memberCount),
  )
function schedule(d, name) {
  return paper(
    name,
    'clock',
    d.timetable.map((p) =>
      box(
        'entry',
        txt(p.period, 'num'),
        h('b', '', subject(p)),
        p.note && small(p.note),
        txt(d.bell.periods.find((x) => x.n === p.period).start, 'at'),
      ),
    ),
    'schedule',
  )
}
function hero(mode, headline, sub) {
  return box(
    'hero',
    box('greet', h('h1', '', headline), txt(sub)),
    art(poses[mode], data.day.date, air.sky),
  )
}
function render(force = false) {
  if (!data) return
  const { day: d, class: c, posts, birthdays, praise } = data,
    t = time(),
    mode = manual || scene(d, t)
  const urgent = data.urgent?.until > now() ? data.urgent.text : ''
  if (clock.textContent !== t) clock.textContent = t
  const changing = frame.dataset.mode && frame.dataset.mode !== mode
  const minute = mode === 'lesson' || mode === 'break' || mode === 'lunch' ? t : ''
  const signature = JSON.stringify(
    [mode, data, next, upcoming, air, line, minute, urgent, offline],
    function (key, value) {
      return key === 'asOf' && !this.errors?.length ? undefined : value
    },
  )
  if (!force && key === signature) return
  key = signature
  if (frame.dataset.mode !== mode) {
    page = 0
    pageAt = Date.now()
  }
  const old = document.activeElement?.title || document.activeElement?.textContent
  frame.style.setProperty('--scale', [1, 1.12, 1.24][size])
  frame.dataset.mode = mode
  theme(c)
  banner.replaceChildren(icon('urgent'), urgent)
  banner.hidden = !urgent
  top.replaceChildren(
    row(
      Object.assign(h('img', 'mark'), { src: '../assets/myeverse/logo.svg', alt: 'MYeVerse' }),
      h('b', '', c.name),
      txt(label(d.date)),
    ),
    row(
      offline ? '마지막 화면이에요' : '',
      icon(air.sky || 'sun'),
      txt(air.text || '오늘의 날씨'),
      txt(air.air || ''),
    ),
  )
  controls(mode)
  const { list, active, next: following, lunchPreview } = current(d, t)
  const tasks = posts
    .slice()
    .sort((a, b) => +b.important - +a.important)
    .map(postItem)
  const events = d.events.map((e) => box('entry', txt('일정', 'tag'), e.title + ' ' + e.classNote))
  const birthdaysList = birthdays.map((n) => '생일 축하해요, ' + n + '!')
  const praises = praise.map((p) => box('entry', icon('heart'), p.text))
  const meal = d.meal?.dishes.map((x) => box('entry', dish(x))) || ['오늘은 급식이 없어요.']
  const supplies = next.posts.filter((p) => p.kind === 'supply').map(postItem)
  const days = upcoming.filter((x) => x.date > d.date).map((x) =>
    box('entry', txt('D-' + diff(x.date, d.date), 'tag'),
      x.kind ? kinds[x.kind] + ' · ' + x.title : x.title),
  )
  const quote = link('', '../today/', '', 'english')
  quote.append(line[0] || '오늘의 영어 한 줄', small(line[1] || ''))
  const col = (...x) => box('column', ...x)
  sheets = []
  stage._pending = []
  stage.replaceChildren()
  const notes = status(d)
  if (c.motto.length > 20) notes.push(c.motto)
  if (mode === 'morning' || mode === 'all') {
    stage.append(
      col(
        hero(
          mode,
          mode === 'all' ? '우리 반 오늘' : '좋은 아침!',
          c.motto.length > 20 ? '함께 시작해요' : c.motto,
        ),
        paper(mode === 'all' ? '오늘의 알림장' : '오늘 꼭 할 일', 'check', [
          ...notes,
          ...tasks,
          ...events,
          ...birthdaysList,
          ...praises,
          ...(mode === 'all' ? [...meal, ...days] : []),
        ]),
      ),
      schedule(d, '오늘 시간표'),
    )
  } else if (mode === 'close') {
    stage.append(
      col(
        hero(mode, '오늘도 수고했어요', '다음 등교는 ' + label(d.nextSchoolDay)),
        paper('알림장 · 다음 준비물', 'supply', [
          ...notes,
          ...tasks.slice(0, 2),
          ...supplies.slice(0, 1),
          ...days.slice(0, 1),
          ...praises,
          ...tasks.slice(2),
          ...supplies.slice(1),
          ...days.slice(1),
          ...birthdaysList,
        ]),
      ),
      schedule(next.day, label(d.nextSchoolDay) + ' 시간표'),
    )
  } else if (mode === 'rest') {
    stage.append(
      col(
        hero(mode, '오늘은 쉬는 날', d.holidayName),
        box(
          'restDay',
          txt('다음 등교일까지'),
          h('b', '', 'D-' + diff(d.nextSchoolDay, d.date)),
          label(d.nextSchoolDay),
        ),
      ),
      paper('미리 챙겨요', 'supply', [
        ...notes,
        ...tasks,
        ...supplies,
        ...days,
        ...events,
        ...praises,
        ...birthdaysList,
        quote,
      ]),
    )
  } else if (mode === 'lunch') {
    stage.append(
      col(
        hero(mode, '맛있는 점심!', d.bell.lunch.start + ' – ' + d.bell.lunch.end),
        paper('잠시 후', 'clock', [
          following
            ? following.n +
              '교시 · ' +
              following.start +
              ' ' +
              d.timetable.find((p) => p.period === following.n)?.subject
            : '즐거운 오후 보내요.',
          ...tasks,
          quote,
        ]),
      ),
      paper(
        '오늘의 급식' + (d.meal ? ' · ' + d.meal.kcal + ' kcal' : ''),
        'food',
        [...notes, ...meal],
        'menu',
      ),
    )
  } else {
    const lesson = mode === 'lesson',
      p = lesson ? active || following || list.at(-1) : following || list[0]
    const after = lesson ? list.find((x) => x.n > p?.n) : p
    const lookup = (x) => d.timetable.find((y) => y.period === x?.n)
    const end = minutes((lesson ? p?.end : p?.start) || t),
      total = lesson
        ? end - minutes(p?.start || t)
        : end - minutes(list.filter((x) => x.end <= t).at(-1)?.end || t)
    const remaining = Math.max(0, Math.min(total, end - minutes(t)))
    const ring = box('ring', box('dial', h('b', '', remaining + '분'), txt(lesson ? '남았어요' : '수업 시작까지')))
    ring.style.setProperty('--arc', (360 * remaining) / (total || 1) + 'deg')
    const name = p ? lookup(p).subject : ''
    const info = box(
      'focus',
      txt(lesson ? '지금 수업 중' : '쉬는 시간 · 다음 수업'),
      h('h1', '', p ? p.n + '교시 ' + (name.length > 10 ? '' : name) : '수업이 없어요'),
      p && txt(p.start + ' – ' + p.end),
      ring,
    )
    const details = [
      ...(name.length > 10 ? [name] : []),
      after
        ? '다음 ' + after.n + '교시 · ' + lookup(after).subject + ' ' + after.start
        : '다음은 종례예요',
      ...notes,
    ]
    if (!lesson) details.push(quote, ...posts.filter((x) => x.kind === 'supply').map(postItem))
    if (lesson && lunchPreview && d.meal)
      details.push('점심 · ' + d.meal?.dishes.map((x) => x.name).join(', '))
    stage.append(
      info,
      col(art(poses[mode], d.date, air.sky), paper(lesson ? '다음 시간' : '수업 준비', 'book', details)),
    )
  }
  stage._pending.forEach((fn) => fn())
  const prev = pageAt
  turn(0)
  if (!force && prev) pageAt = prev
  if (changing && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' })
  }
  if (bar.contains(document.activeElement) || document.activeElement === document.body)
    Array.from(bar.querySelectorAll('button'))
      .find((x) => (x.title || x.textContent) === old)
      ?.focus({ preventScroll: true })
}
let fetching = false,
  external = 0
async function refresh() {
  if (fetching) return
  fetching = true
  try {
    const d = today(),
      r = await board.day(id, d)
    const [n, cal] = await Promise.allSettled([
      board.day(id, r.day.nextSchoolDay),
      calendar.range(id, add(d, 1), add(d, 30)),
    ])
    data = r
    offline = false
    next = n.value ||
      (next?.day.date === r.day.nextSchoolDay ? next : null) || {
        day: { timetable: [], date: r.day.nextSchoolDay },
        posts: [],
      }
    if (cal.value)
      upcoming = [
        ...cal.value.posts.filter((p) => ['exam', 'homework', 'submit'].includes(p.kind)),
        ...cal.value.events.map((e) => ({ ...e, date: e.start })),
      ]
        .filter((x) => x.date > d)
        .sort((a, b) => a.date.localeCompare(b.date))
    if (
      Date.now() > external ||
      !line.length ||
      frame.dataset.date !== d ||
      frame.dataset.location !== [r.class.lat, r.class.lon].join(',')
    ) {
      external = Date.now() + 1800000
      frame.dataset.date = d
      frame.dataset.location = [r.class.lat, r.class.lon].join(',')
      weather(r.class).then((x) => {
        air = x
        render()
      })
      english(d).then((x) => {
        line = x
        render()
      })
    }
  } catch (e) {
    offline = true
    if (['forbidden', 'auth', 'notfound'].includes(e.code)) {
      location.reload()
      return
    }
    if (!data) toast('연결을 기다려요.')
  } finally {
    fetching = false
  }
  render()
}
async function wake() {
  try {
    if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen')
  } catch {}
}
enter('teacher', async (cid) => {
  id = cid
  main.replaceChildren(frame)
  if (MOCK) {
    const mock = clockBar()
    clock.title = '미리보기 시각'
    clock.tabIndex = 0
    clock.setAttribute('role', 'button')
    clock.onclick = () => (mock.open = !mock.open)
    clock.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') clock.click()
    }
    frame.append(mock)
  }
  await refresh()
  wake()
  setInterval(refresh, 45000)
  setInterval(() => {
    if (data && today() !== data.day.date && !offline) refresh()
    if (manual && !pinned && Date.now() >= expires) select('')
    render()
    if (!paused && Date.now() - pageAt > 12000) turn()
  }, 1000)
  addEventListener('storage', (e) => {
    if (!e.key?.startsWith('meteo')) refresh()
  })
  addEventListener('online', refresh)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      wake()
      refresh()
    }
  })
  addEventListener('resize', () => render(true))
  addEventListener('keydown', (e) => {
    if (
      !data ||
      e.target.matches('input') ||
      !['PageUp', 'PageDown', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)
    )
      return
    e.preventDefault()
    const a = Object.keys(modes),
      i = a.indexOf(manual || scene(data.day, time()))
    select(a[(i + (/Right|PageDown|ArrowDown/.test(e.key) ? 1 : -1) + a.length) % a.length])
  })
})
