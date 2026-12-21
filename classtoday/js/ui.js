import { looks, selected, choose, classLook, pic, picture, theme } from './looks.js'
import * as api from './api.js'
import { add, diff, seoul, dust, label } from './engine.js'
export const main = document.querySelector('main')
export const now = () => (api.MOCK ? api.now() : seoul(Date.now())),
  today = () => now().slice(0, 10),
  time = () => now().slice(11, 16)
export const kinds = {
  notice: '알림',
  homework: '과제',
  supply: '준비물',
  exam: '수행평가·시험',
  submit: '제출물',
}
export const paths = {
  decorate: 'M9 3l2.3 6.7L18 12l-6.7 2.3L9 21l-2.3-6.7L1 12l5.7-2.3ZM19 2v6M16 5h6M19 16v6M16 19h6',
  notice: 'M4 10V7l14-4v16L4 15v-5ZM6 16l2 5h4l-2-4M21 9v4',
  homework: 'M5 4h14v17H5zM9 9h6M9 13h4M8 2v4M16 2v4',
  supply: 'M4 21V10a8 8 0 0 1 16 0v11ZM8 21v-7h8v7M10 8h4',
  exam: 'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',
  submit: 'M4 13v7h16v-7M12 16V3M7 8l5-5 5 5',
  check: 'M4 12l5 5L20 6',
  plus: 'M4 12h16M12 4v16',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 15h1M14 15h1',
  board: 'M2 4h20v14H2zM12 18v3M7 21h10',
  pin: 'M8 3h8l-1 7 4 5H5l4-5zM12 15v7',
  full: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  moon: 'M20 16A9 9 0 0 1 9 4a9 9 0 1 0 11 12Z',
  pause: 'M8 5v14M16 5v14',
  play: 'M6 4v16l13-8Z',
  rain: 'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 12 1 4 4 0 0 1 0 8H6M8 18l-1 3M13 18l-1 3M18 18l-1 3',
  snow: 'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3-1-1-4M18 19l-1-4 3-1M4 14l3 1-1 4M18 5l-1 4 3 1',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
  urgent: 'M12 3L2 21h20ZM12 10v4M12 17v.2',
  heart: 'M12 21L3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z',
  settings: 'M3 7h6m4 0h8M3 17h11m4 0h3M9 4v6h4V4zM14 14v6h4v-6z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  close: 'M5 5l14 14M19 5L5 19',
  send: 'M2 11l19-8-7 19-4-8zM10 14L21 3',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  cloud: 'M7 19a5 5 0 0 1 0-10 6.5 6.5 0 0 1 12 2 4 4 0 0 1-1 8Z',
  food: 'M2 10h20q-1 10-10 10T2 10M8 3v3M13 2v4M18 3v3',
}
export function icon(k) {
  if (!paths[k]) return ''
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    p = document.createElementNS(s.namespaceURI, 'path')
  s.setAttribute('viewBox', '0 0 24 24')
  s.setAttribute('aria-hidden', 'true')
  p.setAttribute('d', paths[k])
  s.append(p)
  return s
}
export function h(tag, cls, ...children) {
  const el = document.createElement(tag)
  el.className = cls
  for (const x of children.flat(Infinity))
    if (x != null && x !== false) {
      if (x instanceof Node) el.append(x)
      else {
        const t = document.createTextNode('')
        t.textContent = String(x)
        el.append(t)
      }
    }
  return el
}
export const box = (cls, ...x) => h('div', cls, ...x),
  row = (...x) => box('row', ...x),
  txt = (s, cl = '') => h('span', cl, s),
  small = (s) => h('small', '', s),
  title = (s, k) => h('h2', '', icon(k), s)
export function btn(s, fn, cl = '', k) {
  const b = h('button', cl, icon(k), s)
  b.type = 'button'
  if (cl === 'active') b.setAttribute('aria-pressed', 'true')
  b.onclick = async (e) => {
    try {
      await fn(e)
    } catch (err) {
      toast(err.message)
      if (!err.code) throw err
    }
  }
  return b
}
export function link(s, url, k, cl = '') {
  const a = h('a', cl, icon(k), s)
  try {
    const u = new URL(url, location.href)
    if (['http:', 'https:'].includes(u.protocol)) {
      a.href = u.href
      a.rel = 'noopener noreferrer'
    }
  } catch {}
  return a
}
export function rich(s = '') {
  return h(
    'span',
    'rich',
    s.split(/(https?:\/\/[^\s<>"]+)/gi).map((x, i) => (i % 2 ? link(x, x) : x)),
  )
}
export const input = (type, value = '', placeholder = '') =>
  Object.assign(h('input', ''), { type, value, placeholder })
// 오늘에서 얼마나 떨어진 날인지
export const relative = (d) => {
  const n = diff(d, today())
  return { '-1': '어제', 0: '오늘', 1: '내일' }[n] || Math.abs(n) + (n > 0 ? '일 뒤' : '일 전')
}
// 전날 · 날짜 · 다음 날. 빠르게 여러 번 눌러도 누른 만큼 넘어간다.
export function dayMove(d, go) {
  const date = input('date', d)
  date.setAttribute('aria-label', '날짜 고르기')
  const move = (n) => {
    date.value = add(date.value || d, n)
    return go(date.value)
  }
  date.onchange = () => date.value && go(date.value)
  return box(
    'dayMove',
    btn('전날', () => move(-1), '', 'left'),
    date,
    btn('다음 날', () => move(1), '', 'right'),
  )
}
export const area = (value = '', placeholder = '') =>
  Object.assign(h('textarea', ''), { value, placeholder })
export const field = (s, x) => h('label', 'field', s, x)
export const check = (s, on = false) => {
  const i = input('checkbox')
  i.checked = on
  return { i, el: h('label', 'check', i, s) }
}
export function select(options, value) {
  const s = h(
    'select',
    '',
    options.map((x) => {
      const [v, t] = Array.isArray(x) ? x : [x, x]
      return Object.assign(h('option', '', t), { value: v })
    }),
  )
  if (value != null) s.value = value
  return s
}
let timer
export function toast(s, extra) {
  const t = document.querySelector('#toast')
  ;(document.querySelector('dialog[open]') || document.body).append(t)
  t.replaceChildren(s, ...(extra ? [extra] : []))
  clearTimeout(timer)
  timer = setTimeout(() => t.replaceChildren(), extra ? 5000 : 3200)
}
export function modal(s, ...items) {
  const d = h(
    'dialog',
    '',
    box(
      'between',
      title(s),
      btn('닫기', () => d.close(), '', 'close'),
    ),
    items,
  )
  document.body.append(d)
  d.onclose = () => {
    const t = d.querySelector('#toast')
    if (t) document.body.append(t)
    d.remove()
  }
  d.showModal()
  return d
}
export function art(pose = 0, d = today(), weather = '') {
  const season = ['winter', 'spring', 'summer', 'autumn'][Math.floor((+d.slice(5, 7) % 12) / 3)]
  const img = picture(h('img', 'bird'), pose)
  return box('art pose' + pose + ' ' + season + ' ' + weather, box('sky'), img)
}
export function clockBar() {
  if (!api.MOCK) return ''
  const x = input('datetime-local', now().slice(0, 16))
  x.setAttribute('aria-label', '미리보기 시각')
  function change(t) {
    api.setTime(t)
    location.reload()
  }
  return h(
    'details',
    'mock',
    h('summary', '', '시각 체험'),
    row(
      x,
      btn('적용', () => change(x.value)),
      btn('실제 시각', () => change('')),
      ['08:30', '09:10', '09:49', '12:40', '16:00'].map((t) => btn(t, () => change('2026-12-21T' + t))),
    ),
  )
}
export async function enter(role, start) {
  try {
    await boot(role, start)
  } catch (e) {
    const again = () => location.reload()
    main.replaceChildren(
      box('login', art(5), box('loginBody', title('연결하지 못했어요'),
        h('p', '', e?.code ? e.message : '잠시 뒤에 다시 해 주세요.'), btn('다시 하기', again, 'primary'))),
    )
    if (!e?.code) console.error(e)
    if (e?.code === 'offline') setTimeout(again, 20000)
  }
}
async function boot(role, start) {
  const me = await api.auth.me()
  const exit = btn('로그아웃', async () => {
    await api.auth.signOut()
    location.reload()
  })
  if (!me) {
    const slot = box('accounts')
    main.replaceChildren(
      box(
        'login',
        art(),
        box(
          'loginBody',
          small('MY Class Today'),
          h('h1', '', '우리 반 오늘'),
          h(
            'p',
            '',
            api.MOCK
              ? ''
              : '학교 Google 계정으로 시작해요.',
          ),
          slot,
          row(
            link('학생', 'index.html'),
            link('선생님', 'teacher.html'),
            link('사용 안내', 'guide.html'),
          ),
        ),
      ),
    )
    await api.auth.signIn(slot)
    return
  }
  const list = me.classes.filter((c) => c.as === role)
  const id = new URLSearchParams(location.search).get('class')
  const c = list.find((x) => x.id === id) || list[0]
  if (
    !c &&
    !(
      role === 'teacher' &&
      document.body.classList.contains('teacher') &&
      ['admin', 'teacher'].includes(me.role)
    )
  ) {
    main.replaceChildren(
      box(
        'login',
        art(5),
        box(
          'loginBody',
          title(me.role === 'none' ? '선생님께 말씀드려 주세요' : '이 화면을 열 수 없어요'),
          row(link('학생 화면', 'index.html'), link('선생님 화면', 'teacher.html'), exit),
        ),
      ),
    )
    return
  }
  const tools = document.querySelector('#tools')
  const picker = select(
    list.map((x) => [x.id, x.name]),
    c?.id,
  )
  picker.setAttribute('aria-label', '반 선택')
  picker.onchange = () => (location.search = '?class=' + picker.value)
  tools?.append(
    ...(c ? [picker] : []),
    ...(role === 'student' ? [btn('꾸미기', decorate, '', 'decorate')] : []),
    link('안내', role === 'student' && c ? 'guide.html?class=' + c.id : 'guide.html', 'book'),
    btn('계정', () => modal('내 계정', me.name, exit)),
  )
  if (tools && api.MOCK) document.body.append(clockBar())
  await start(c?.id, me)
}
export { theme }
export function lookCards(value, change, follow = false) {
  const options = follow ? [{ id: '', name: '우리 반 테마' }, ...looks] : looks
  const cards = options.map(({ id, name }) => {
    const card = btn('', () => {
      change(id)
      cards.forEach(x => x.setAttribute('aria-pressed', String(x === card)))
    }, 'lookCard')
    const target = id || classLook().id
    const image = Object.assign(h('img', ''), {
      alt: '', src: target === 'tori' ? 'assets/card.jpg' : pic('thumb', target),
    })
    card.append(image, txt(name), icon('check'))
    card.dataset.choice = id
    card.setAttribute('aria-pressed', String(id === value))
    return card
  })
  return box('lookGrid', cards)
}
function decorate() {
  const dialog = modal('내 화면 꾸미기', small('내 화면에서만 바뀌어요.'), lookCards(selected(), choose, true))
  dialog.classList.add('decorator')
  dialog.setAttribute('aria-label', '내 화면 꾸미기')
}
export function status(day) {
  return day.errors.map((k) =>
    small(
      ({ timetable: '시간표', meal: '급식', calendar: '달력', academic: '학사일정' }[k] || k) +
        ' · ' +
        (day.asOf[k] ? day.asOf[k].slice(11, 16) + '에 받은 정보예요' : '잠시 뒤 다시 확인해 주세요'),
    ),
  )
}
export function table(day) {
  return day.timetable.length
    ? box(
        'table',
        day.timetable.map((p) =>
          box(
            'period',
            txt(p.period, 'num'),
            h('strong', '', subject(p)),
            small(p.note),
            txt(day.bell.periods.find((x) => x.n === p.period)?.start, 'muted'),
          ),
        ),
      )
    : small(day.holidayName || '시간표를 기다리고 있어요')
}
export const subject = (p) => (p.changed && p.original ? p.original + ' → ' + p.subject : p.subject)
export const tag = (p) => txt(kinds[p.kind] + (p.subject ? ' · ' + p.subject : ''), 'tag ' + p.kind)
export function post(p, ...actions) {
  return box(
    'post',
    row(tag(p), p.important && txt('중요', 'hot')),
    h('strong', '', rich(p.title)),
    p.body && rich(p.body),
    ...actions,
  )
}
// 급식을 누르면 그날 급식 페이지가 열려요
export const lunch = (d, cl, ...x) => {
  const a = link('', '../lunch/?date=' + d, '', cl)
  a.append(...x)
  return a
}
export const dish = (x) =>
  h('span', 'dish', x.name, x.allergens?.length ? small(' ' + x.allergens.join('·')) : '')
export function event(e) {
  return h(
    'details',
    'event',
    h(
      'summary',
      '',
      txt(e.grades ? e.grades.join('·') + '학년' : '전학년', 'tag'),
      e.title,
      e.classNote && txt(e.classNote, 'hot'),
    ),
    e.start + ' ~ ' + e.end + ' ' + (e.startTime || '') + ' ' + (e.place || ''),
    h('p', '', rich(e.description)),
  )
}
async function json(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(5500) })
  if (!r.ok) throw Error()
  return r.json()
}
export async function english(d) {
  const type = Math.floor(Date.parse(d) / 86400000) % 2 ? 'quote' : 'proverb'
  try {
    const r = await json('../today/data/' + d.slice(5, 7) + '.json'),
      x = r[d.slice(5)][type]
    return [x.en, x.ko_like || x.ko]
  } catch {
    return type === 'quote'
      ? ['Small steps count.', '작은 걸음도 소중해요.']
      : ['Practice makes perfect.', '연습하면 더 잘할 수 있어요.']
  }
}
export async function weather(c) {
  const q = '?latitude=' + Number(c.lat) + '&longitude=' + Number(c.lon) + '&current=',
    k = 'meteo' + q
  let cached = {}
  try {
    cached = JSON.parse(localStorage.getItem(k) || '{}')
  } catch {}
  if (Date.now() - cached.at < 1800000) return cached
  const [a, b] = await Promise.allSettled([
    json('https://api.open-meteo.com/v1/forecast' + q + 'temperature_2m,weather_code'),
    json('https://air-quality-api.open-meteo.com/v1/air-quality' + q + 'pm10,pm2_5'),
  ])
  const v = a.value?.current,
    p = b.value?.current
  if (v && v.temperature_2m != null) {
    const n = v.weather_code,
      snow = (n >= 71 && n <= 77) || [85, 86].includes(n),
      rain = n >= 51 && !snow
    cached.sky = snow ? 'snow' : rain ? 'rain' : ''
    cached.text =
      Math.round(v.temperature_2m) +
      '° ' +
      (snow
        ? '눈 · 미끄럼 조심해요'
        : rain
          ? '비 · 우산 챙겨요'
          : n > 2
            ? '흐림'
            : n
              ? '구름 조금'
              : '맑음')
    cached.w = time()
  }
  if (p) {
    cached.air = '미세먼지 ' + dust(p.pm10, p.pm2_5)
    cached.a = time()
  }
  const old = (t) => (t ? t + '에 받은 정보예요' : '연결을 기다려요')
  if (v && p) cached.at = Date.now()
  try {
    localStorage.setItem(k, JSON.stringify(cached))
  } catch {}
  return {
    ...cached,
    text: (cached.text || '날씨') + (v ? '' : ' · ' + old(cached.w)),
    air: (cached.air || '먼지') + (p ? '' : ' · ' + old(cached.a)),
  }
}
