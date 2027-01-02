/* 낱말 고르기: 단어장(wordgames/books)과 선생님이 붙여 넣은 낱말 (Claude, 2026-12-29) */
import {fits} from './rules.js?v=3'
import {oneSense} from '../../wordgames/sense.js?v=1'
const base = new URL('../../wordgames/books/', import.meta.url), cache = {}
const file = n => cache[n] ||= fetch(new URL(encodeURIComponent(n) + '.json?v=2', base)).then(r => { if (!r.ok) throw Error('단어장을 불러오지 못했어요.'); return r.json() }).catch(e => { delete cache[n]; throw e })
export const books = () => file('index')
export async function bookWords(id, lessons) {
  const l = await file(id), on = new Set(lessons || [])
  return oneSense(l).filter(x => fits(x.w) && (!on.size || on.has(x.lesson))).map(({w, ko, en, ex}) => ({w, ko, en, ex}))
}
/** 붙여 넣은 글 → 낱말. 한 줄에 하나: "castle 성", "castle = 성", 엑셀에서 붙이면 탭. 셋째 칸은 영어 풀이 */
export function parse(text) {
  const words = [], bad = [], seen = new Set()
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue
    const m = line.match(/^(?:\d+[.)]\s*)?([A-Za-z][A-Za-z'’-]*)(\s*[\t=:,|/–—]\s*|\s+-\s+|\s+|$)(.*)$/)
    const phrase = m && /^ +$/.test(m[2]) && /^[A-Za-z]/.test(m[3]) // "ice cream 아이스크림"처럼 두 낱말로 된 말
    const w = phrase ? '' : m?.[1].toLowerCase() || '', rest = (m?.[3] || '').split(/\t|\s*\|\s*/), ko = (rest[0] || '').trim().slice(0, 60), en = (rest[1] || '').trim().slice(0, 140)
    if (!fits(w) || seen.has(w)) { bad.push(line.slice(0, 40)); continue }
    seen.add(w); words.push({w, ko, en, ex: ''})
  }
  return {words, bad}
}
export function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const norm = s => (s || '').trim().toLowerCase()
/** 한 판에 함께 넣으면 헷갈리는 짝: 한쪽이 다른 쪽에 들어 있거나(cat/cattle, 거꾸로도), 뜻이 똑같거나 */
export function clash(a, b) {
  const r = [...b.w].reverse().join('')
  return a.w.includes(b.w) || b.w.includes(a.w) || a.w.includes(r) || r.includes(a.w) || ['ko', 'en'].some(k => norm(a[k]) && norm(a[k]) === norm(b[k]))
}
/** 서로 헷갈리지 않는 낱말을 n개까지 */
export function pick(pool, n, maxLen = 14, avoid = new Set()) {
  const out = [], list = shuffle([...pool])
  list.sort((a, b) => avoid.has(a.w) - avoid.has(b.w)) // 방금 쓴 낱말은 뒤로
  for (const x of list) { if (out.length >= n) break; if (x.w.length <= maxLen && !out.some(y => clash(x, y))) out.push(x) }
  return out
}
