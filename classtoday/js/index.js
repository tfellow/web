import { student } from './api.js'
import { label, add, diff, scene } from './engine.js'
import { calendarView } from './calendar.js'
import {
  h,
  icon,
  box,
  row,
  txt,
  small,
  title,
  btn,
  link,
  input,
  field,
  check,
  art,
  main,
  enter,
  theme,
  today,
  time,
  table,
  status,
  tag,
  post,
  dish,
  event,
  weather,
  english,
  toast,
} from './ui.js'
let id,
  tab,
  serial = 0
const packed = new Set()
const nav = h('nav', 'studentNav'),
  content = box('studentContent')
const panel = (...x) => box('panel', ...x)
const get = (d, all = false) => student.day(id, d, { all })
const checked = (s) => h('span', 'tag checked', icon('check'), s)
function confirmAction(p, r) {
  if (!p.important) return
  if (r.mine.confirmed.includes(p.id)) return checked('확인했어요')
  return btn('확인하기', async (e) => {
    const button = e.currentTarget
    button.disabled = true
    try {
      await student.confirm(p.id)
      toast('확인했어요', icon('check'))
      await draw()
    } finally {
      button.disabled = false
    }
  }, 'primary')
}
function packAction(p) {
  const key = p.updatedAt + p.id
  if (packed.has(key)) return checked('챙겼어요')
  return btn('챙기기', () => {
    packed.add(key)
    toast('챙겼어요', icon('check'))
    return draw()
  })
}
function notice(p, r) {
  return post(
    p,
    confirmAction(p, r),
    p.kind === 'supply' && r.day.date >= today() && packAction(p),
    p.kind === 'submit' &&
      txt(r.mine.notSubmitted.includes(p.id) ? '아직 안 냈어요' : '제출했어요', 'muted'),
  )
}
async function history() {
  const query = input('search', '', '내용이나 과목을 검색해요'),
    date = input('date'),
    results = box('stack')
  async function search() {
    const q = query.value.trim(),
      ds = date.value
    if (ds) {
      const r = await get(ds)
      results.replaceChildren(
        title(label(ds)),
        table(r.day),
        ...r.posts
          .filter((p) => [p.title, p.subject, p.body].join(' ').includes(q))
          .map((p) => notice(p, r)),
      )
    } else {
      const list = await student.history(id, { from: '0001-01-01', to: today(), q })
      const dates = [...new Set(list.map((p) => p.date))].sort().reverse()
      results.replaceChildren(
        ...dates.map((d) =>
          box(
            '',
            title(d),
            list.filter((p) => p.date === d).map((p) => post(p)),
          ),
        ),
        ...(!dates.length ? ['찾는 알림이 없어요.'] : []),
      )
    }
  }
  date.onchange = search
  query.onsearch = search
  query.onkeydown = (e) => {
    if (e.key === 'Enter') search()
  }
  await search()
  return panel(
    title('지난 알림', 'clock'),
    row(query, btn('검색', search)),
    field('결석한 날 한 번에 보기', date),
    results,
  )
}
async function draw(i = tab) {
  const v = ++serial,
    d = today(),
    r = await get(d),
    n = r.day.nextSchoolDay
  if (v !== serial) return
  tab = i ?? (time() >= r.day.bell.closing ? 1 : 0)
  const tomorrow = n === add(d, 1) ? '내일' : label(n).split(' ').at(-1)
  theme(r.class)
  nav.replaceChildren(
    ...['오늘', tomorrow, '달력', '지난 알림'].map((s, j) =>
      btn(s, () => draw(j), tab === j ? 'active' : ''),
    ),
  )
  if (tab >= 2) {
    const el = await (tab === 2 ? calendarView(id) : history())
    if (v === serial) content.replaceChildren(el)
    return
  }
  const [next, todo] = await Promise.all([get(n), student.todo(id)])
  if (v !== serial) return
  const chosen = tab ? next : r,
    day = chosen.day,
    pending = new Map()
  for (const x of [todo, r, next]) {
    for (const p of x.posts) {
      const days = diff(p.date, d)
      const deadline = ['homework', 'exam', 'submit'].includes(p.kind)
      if (deadline && x !== todo) continue
      if (p.kind === 'exam' && days > 3) continue
      const confirm = p.important && !x.mine.confirmed.includes(p.id)
      const submit = x.mine.notSubmitted.includes(p.id)
      const pack = p.kind === 'supply' && x === next && !packed.has(p.updatedAt + p.id)
      if (!(confirm || submit || pack || p.kind === 'homework' || p.kind === 'exam')) continue
      const due = days < 0 ? '내는 날이 지났어요' : days ? 'D-' + days : 'D-day'
      const item = box(
        'task',
        tag(p),
        box(
          'stack tight',
          h('b', '', p.title),
          p.body && txt(p.body),
          small([deadline && due, label(p.date), submit && days >= 0 && '아직 안 냈어요']
            .filter(Boolean).join(' · ')),
        ),
        pack && !confirm ? packAction(p) : confirmAction(p, x),
      )
      pending.set(p.id, { days, item })
    }
  }
  const tasks = [...pending.values()]
    .sort((a, b) => Math.abs(a.days) - Math.abs(b.days))
    .map(({ item }) => item)
  const outside = box('row'),
    en = link('오늘의 영어 한 줄', '../today/', 'book', 'english'),
    view = art({ lesson: 1, break: 5, lunch: 2, close: 3, rest: 4 }[scene(r.day, time())] || 0)
  weather(r.class).then((w) => {
    outside.replaceChildren(txt('지금 ' + w.text), txt(w.air))
    if (w.sky) view.classList.add(w.sky)
  })
  english(d).then((x) => en.append(h('b', '', x[0]), small(x[1])))
  const events = box('stack', day.events.map(event)),
    all = check('다른 학년도 보기')
  all.i.onchange = async () =>
    events.replaceChildren(...(await get(day.date, all.i.checked)).day.events.map(event))
  content.replaceChildren(
    box(
      'studentLayout',
      box(
        'stack',
        box(
          'dashboard',
          box(
            'intro',
            box(
              '',
              small(r.class.name + ' · ' + label(r.day.schoolDay ? day.date : today())),
              h('h1', '', !r.day.schoolDay ? '오늘은 쉬는 날' : '지금 챙길 것'),
              !r.day.schoolDay && h('b', '', '다음 등교는 ' + label(n)),
              outside,
            ),
            view,
          ),
          panel(
            !r.day.schoolDay && title('지금 챙길 것', 'check'),
            tasks.length
              ? tasks
              : box('done', title('다 챙겼어요!', 'check'), '가벼운 마음으로 하루를 보내요.'),
          ),
        ),
        panel(
          title(tab ? tomorrow + ' 알림' : '오늘 알림', 'notice'),
          status({ ...day, errors: day.errors.filter((k) => !['meal', 'timetable'].includes(k)) }),
          chosen.posts.length ? chosen.posts.map((p) => notice(p, chosen)) : '새 알림이 없어요.',
          r.praise.map((p) => row(txt('칭찬', 'tag'), p.text)),
        ),
        panel(
          title('학교 일정', 'calendar'),
          all.el,
          events,
          small('달력에서 다른 날짜도 볼 수 있어요.'),
        ),
      ),
      box(
        'stack',
        panel(
          title((tab ? tomorrow : '오늘') + ' 시간표', 'clock'),
          status({ ...day, errors: day.errors.filter((k) => k === 'timetable') }),
          table(day),
        ),
        panel(
          title('급식', 'food'),
          status({ ...day, errors: day.errors.filter((k) => k === 'meal') }),
          day.meal
            ? row(day.meal.dishes.map(dish), small(day.meal.kcal + ' kcal'))
            : '오늘은 급식이 없어요.',
        ),
        panel(en),
        link('홈 화면에 추가하는 방법', 'guide.html#student', 'plus'),
      ),
    ),
  )
}
enter('student', async (cid) => {
  id = cid
  main.append(nav, content)
  await draw()
  let last = today()
  function sync() {
    if (last !== today()) {
      last = today()
      draw(null)
    } else if (tab < 2) draw()
  }
  addEventListener('storage', (e) => {
    if (!e.key?.startsWith('meteo')) sync()
  })
  setInterval(sync, 60000)
})
