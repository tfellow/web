const DAY = 86400000
export const pad = (n) => String(n).padStart(2, '0')
export const seoul = (t) => new Date(+new Date(t) + 9 * 3600000).toISOString().slice(0, -1) + '+09:00'
export const add = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * DAY).toISOString().slice(0, 10)
export const diff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / DAY)
export const dow = (d) => new Date(d + 'T00:00Z').getUTCDay()
export const week = (d) => add(d, -((dow(d) + 6) % 7))
export const label = (d) =>
  Number(d.slice(5, 7)) + '월 ' + Number(d.slice(-2)) + '일 ' + '일월화수목금토'[dow(d)] + '요일'
export const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
export const stamp = (m) => pad(Math.floor(m / 60)) + ':' + pad(m % 60)
export const covers = (e, d) => e.start <= d && e.end >= d
export function holiday(d, events) {
  return events.find((e) => e.off && covers(e, d))?.title || ([0, 6].includes(dow(d)) ? '주말' : '')
}
export function nextSchool(d, events) {
  do {
    d = add(d, 1)
  } while (holiday(d, events))
  return d
}
export function grade(title) {
  const m = title.match(/^\[(전|[123](?:[·,][123])*)학년\]\s*/)
  return {
    grades: !m || m[1] === '전' ? null : m[1].split(/[·,]/).map(Number),
    title: title.slice(m?.[0].length || 0),
  }
}
export function eventOf(e, alias) {
  const part =
    alias &&
    e.description
      ?.split(/[\/\n]/)
      .map((x) => x.trim().split(/\s*[:：]\s*(.*)/))
      .find((x) => x[0] === alias && x[1])
  return {
    ...e,
    ...grade(e.title),
    end: e.allDay && e.source === 'gcal' ? add(e.end, -1) : e.end || e.start,
    classNote: part ? '우리 반 ' + part[1] : '',
  }
}
export function eventsFor(list, alias, g, all = false) {
  const seen = new Set()
  return list
    .map((e) => eventOf(e, alias))
    .filter((e) => e.title !== '토요휴업일' && (all || !e.grades || e.grades.includes(+g)))
    .sort((a, b) => Number(b.source === 'gcal') - Number(a.source === 'gcal'))
    .filter((e) => {
      const k = e.start + e.title
      if (seen.has(k) && e.source === 'neis') return false
      seen.add(k)
      return true
    })
}
export function timetable(bell, base = [], neis = [], changes = []) {
  const subjects = new Map(neis.map(({ period, subject }) => [period, subject]))
  return bell.periods
    .map(({ n }) => {
      const c = changes.find((x) => x.period === n),
        original = (neis.length ? subjects.get(n) : base[n - 1]) || ''
      return {
        period: n,
        original,
        subject: c ? c.subject : original,
        changed: !!c,
        note: c?.note || '',
        source: c ? 'teacher' : neis.length ? 'neis' : 'base',
      }
    })
    .filter((x) => x.subject)
}
export const validEmail = (s) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(s)
export function parseRoster(text) {
  const rows = [], errors = [], numbers = new Set(), emails = new Set()
  text.split(/\r\n?|\n/).forEach((line, index) => {
    if (!line.trim()) return
    const cells = line.trim().split(/[\s,]+/).filter(Boolean)
    if (cells.length && cells.every((s) =>
      /^(번호|학번|이름|성명|이메일|이메일주소|메일|메일주소|주소|no\.?|number|name|e-?mail)$/i.test(s)) &&
      cells.some((s) => /^(이름|성명|name)$/i.test(s))) return
    const ns = cells.filter((s) => /^\d+$/.test(s))
    const mails = cells.filter((s) => s.includes('@'))
    const number = Number(ns[0]), email = mails[0]?.toLowerCase()
    const name = cells.filter((s) => !s.includes('@') && !/^\d+$/.test(s)).join(' ')
    const error = (reason) => errors.push(index + 1 + '번째 줄: ' + reason)
    if (!email) return error('이메일이 없어요')
    if (mails.length !== 1 || !validEmail(email)) return error('이메일 하나를 정확히 써 주세요')
    if (!ns.length) return error('번호가 없어요')
    if (ns.length !== 1 || !Number.isSafeInteger(number) || number < 1)
      return error('번호는 양의 정수 하나만 써 주세요')
    if (!name) return error('이름이 없어요')
    if (numbers.has(number)) return error('번호가 겹쳐요')
    if (emails.has(email)) return error('이메일이 겹쳐요')
    numbers.add(number)
    emails.add(email)
    rows.push({ number, name, email })
  })
  return { rows, errors }
}
// 생일은 월과 일만 받아요: 0101, 01-01, 1/1, 1월 1일 → 01-01
export function monthDay(s) {
  const m = /^(\d{2})(\d{2})$/.exec(s) || /^(\d{1,2})\s*(?:[-/.]|월)\s*(\d{1,2})\s*[일.]?$/.exec(s)
  if (!m) return ''
  const [a, b] = [+m[1], +m[2]]
  return a >= 1 && a <= 12 && b >= 1 && b <= new Date(Date.UTC(2024, a, 0)).getUTCDate()
    ? String(a).padStart(2, '0') + '-' + String(b).padStart(2, '0') : ''
}
// 한 줄에 "무지개 0101". 이름이 같은 학생이 있으면 "3 무지개 0101"처럼 번호도 써요.
export function parseBirthdays(text, people) {
  const rows = [], errors = [], used = new Set()
  text.split(/\r\n?|\n/).forEach((line, index) => {
    line = line.trim()
    if (!line || /^(번호[\s,]*)?(이름|성명)[\s,]*(생일|생년월일|월일)?$/.test(line)) return
    const error = (reason) => errors.push(index + 1 + '번째 줄: ' + reason)
    const m = /^(?:(\d{1,3})[\s,.]+)?(\D*[^\d\s,])[\s,]*(\d.*)$/.exec(line)
    if (!m) return error('이름과 월일 네 자리를 써 주세요 (예: 무지개 0101)')
    const key = (s) => s.replace(/\s+/g, '').normalize('NFC'), birth = monthDay(m[3].trim())
    if (!birth) return error(m[2] + ' · 생일은 월일 네 자리만 써 주세요 (예: 0101)')
    const found = people.filter((p) => key(p.name) === key(m[2]) && (!m[1] || p.number === +m[1]))
    if (!found.length) return error((m[1] ? m[1] + '번 ' : '') + m[2] + ' 학생이 명단에 없어요')
    if (found.length > 1) return error(m[2] + ' 학생이 ' + found.length + '명이에요. 앞에 번호도 써 주세요 (예: ' + found[0].number + ' ' + m[2] + ' 0101)')
    if (used.has(found[0].id)) return error(m[2] + ' 학생이 두 번 나와요')
    used.add(found[0].id)
    rows.push({ person: found[0], birth })
  })
  return { rows, errors }
}
export function current(day, t) {
  const list = day.bell.periods.filter((p) => day.timetable.some((x) => x.period === p.n))
  const active = list.find((p) => t >= p.start && t < p.end),
    next = list.find((p) => t < p.start)
  return {
    list,
    active,
    next,
    lunchPreview: active?.n === 4 && minutes(t) >= (minutes(active.start) + minutes(active.end)) / 2,
  }
}
export function scene(day, t) {
  if (!day.schoolDay) return 'rest'
  const { active, next } = current(day, t),
    l = day.bell.lunch
  if (!day.timetable.length) {
    if (t < l.start) return 'morning'
    if (t < l.end) return 'lunch'
    return t < day.bell.closing ? 'all' : 'close'
  }
  if (active) return 'lesson'
  if (t >= l.start && t < l.end) return 'lunch'
  if (!next) return 'close'
  return next === current(day, t).list[0] ? 'morning' : 'break'
}
export const visible = (posts, now) =>
  posts.filter((p) => !p.deleted && (!p.showFrom || Date.parse(p.showFrom) <= Date.parse(now)))
export const overlaps = (posts, d) => posts.filter((p) => p.kind === 'exam' && p.date === d).length >= 2
export const missing = (members, done) => members.filter((m) => !done.includes(m.id))
export function dust(pm10, pm25) {
  const grade = (v, limits) => limits.filter((n) => v > n).length
  return ['좋음', '보통', '나쁨', '매우 나쁨'][
    Math.max(grade(pm10, [30, 80, 150]), grade(pm25, [15, 35, 75]))
  ]
}
