/* MY Word Splash · 규칙 (Claude, 2026-12-29). 점수 규칙은 서버(supabase_ws.sql)와 같아야 해요. 한쪽을 고치면 다른 쪽도 고쳐요. */
export const KINDS = {search: {name: '워드서치', en: 'Word Search', icon: '🔍'}, cross: {name: '크로스워드', en: 'Crossword', icon: '✏️'}}
export const SHARES = {all: {name: '반 전체가 한 판', short: '한 판'}, team: {name: '팀마다 한 판', short: '팀 판'}, me: {name: '각자 한 판', short: '각자'}}
export const CLUES = {en: '영어 낱말', ko: '우리말 뜻', def: '영어 풀이', ex: '예문 빈칸'}
/** 판 크기: [가로로 넓은 판, 정사각 판] · 기본 낱말 수 */
export const SIZES = {
  search: {s: {name: '작은 판', wide: [14, 10], square: [12, 12], n: 12}, m: {name: '보통 판', wide: [20, 14], square: [16, 16], n: 22}, l: {name: '큰 판', wide: [25, 16], square: [20, 20], n: 32}, x: {name: '아주 큰 판', wide: [30, 20], square: [24, 24], n: 45}},
  cross: {s: {name: '작은 판', wide: [15, 11], square: [13, 13], n: 10}, m: {name: '보통 판', wide: [21, 14], square: [17, 17], n: 20}, l: {name: '큰 판', wide: [27, 17], square: [22, 22], n: 30}, x: {name: '아주 큰 판', wide: [32, 20], square: [26, 26], n: 40}}
}
export const ALSO = 2
export const points = (w, gold) => w.length * (gold ? 2 : 1)
export const doneBonus = rank => [0, 10, 7, 5][rank] ?? 3
/** 정답 확인용 해시: 틀린 답은 서버에 보내지 않고 기기에서 바로 알려 줘요 (md5 앞 8자리가 아니라 가벼운 FNV-1a) */
export function hash(salt, i, w) {
  let h = 2166136261
  for (const c of salt + ':' + i + ':' + w) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  return h.toString(36)
}
/** 물감 색: 사람마다 하나. 앞의 여섯은 팀 색 */
export const PAINTS = ['#ff5a7a', '#12b5b0', '#ffb800', '#8a63f0', '#55b62c', '#ff7f2a', '#2f8cf0', '#e254c4', '#00a878', '#c98a00', '#5b6ee8', '#e8453c', '#3aa0b8', '#a84fd0', '#7f9e12', '#f0609e', '#1f7fb5', '#d06a2c', '#6a55c8', '#2e9e5b']
export const TEAM_ICONS = ['♥', '◆', '☀', '♣', '★', '▲']
export const TEAM_NAMES = ['산호', '바다', '해바라기', '라일락', '새싹', '노을']
export const paintOf = (p, team) => PAINTS[(team ? p?.team ?? 0 : p?.color ?? 0) % PAINTS.length]
/** 낱말로 쓸 수 있나 (한 낱말, 소문자 3~14자) */
export const fits = w => /^[a-z]{3,14}$/.test(w)
/** 풀이 글: 정답이 풀이에 그대로 나오면 가려요 */
export function clueOf(x, kind) {
  const hide = t => String(t || '').replaceAll('~', '____').replace(new RegExp('\\b' + x.w + '(?=[a-z]{0,3}\\b)', 'gi'), '____')
  if (kind === 'en') return x.w
  if (kind === 'def' && x.en) return hide(x.en)
  if (kind === 'ex' && x.ex) { const t = hide(x.ex); if (t.includes('____')) return t; if (x.en) return hide(x.en) }
  return x.ko || hide(x.en) || x.w
}
