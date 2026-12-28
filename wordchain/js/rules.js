/* MY Word Chain · 끝말잇기 규칙 (Claude). 서버(supabase_wc.sql)와 똑같은 규칙이에요. 한쪽을 고치면 다른 쪽도 고쳐요. */
export const EVENTS = {double: {name: '점수 2배', icon: '✨'}, gold: {name: '황금 글자', icon: '🔑'}, box: {name: '깜짝 상자', icon: '🎁'}}
/** 다음 낱말의 첫 글자. x로 시작하는 낱말은 거의 없어서 x로 끝나면 바로 앞 글자를 써요 (box → o). */
export const nextLetter = w => { const s = w.replace(/x+$/, ''); return (s || w).slice(-1) }
/** 품사. 서버의 wc_bit 와 같은 수 */
export const POS = {n: {name: '명사', en: 'noun', bit: 1}, v: {name: '동사', en: 'verb', bit: 2}, a: {name: '형용사', en: 'adjective', bit: 4}, d: {name: '부사', en: 'adverb', bit: 8}}
/** 방 설정의 품사 이름. 정하지 않았으면 '' */
export const posRule = p => p === 'mix' ? '판마다 품사가 바뀌어요' : POS[p] ? POS[p].name + '만' : ''
/** 잇는 글자의 자리 (타일에서 빛낼 칸). 품사를 정한 판에서는 끝 글자가 아닐 수도 있어서 서버가 정한 글자로 찾아요 */
export const linkIndex = (w, letter) => letter && w.includes(letter) ? w.lastIndexOf(letter) : w.replace(/x+$/, '').length - 1
/** 품사를 정한 판의 첫 글자 (서버의 wc_letter 와 같은 규칙). count(글자) = 그 글자로 시작하는 남은 낱말 수 */
export function posLetter(w, pos, count) {
  let i = w.length, best = '', top = 0
  if (i > 4 && pos === 'd' && w.endsWith('ly')) i -= 2
  while (i--) { const n = count(w[i]); if (n >= 6) return w[i]; if (n > top) { top = n; best = w[i] } }
  return best || nextLetter(w)
}
/** 점수: 글자 수 + 이벤트. box = 상자에서 나온 점수(1~10) */
export function points(word, {event, gold, box} = {}) {
  const base = word.length
  const bonus = event === 'double' ? base : event === 'gold' && word.includes(gold) ? 5 : event === 'box' ? (box || 0) : 0
  return {base, bonus, total: base + bonus}
}
/** 낱말 확인. used = 이미 나온 낱말의 기본형(Set). 맞으면 null, 아니면 까닭 */
export function problem(word, {letter, used, dict, pos, minLen = 3}) {
  if (!/^[a-z]+$/.test(word)) return 'letters'
  if (word[0] !== letter) return 'first'
  if (word.length < minLen) return 'short'
  if (dict.isName(word)) return 'name'
  if (!dict.has(word)) return 'unknown'
  if (pos && !dict.is(word, pos)) return 'pos'
  if (used?.has(dict.base(word))) return 'used'
  return null
}
/** '쓴 낱말' 규칙 이름. 다시 써도 되면 빈 글 */
export const reuseRule = r => ({last: '지난 게임 낱말 안 쓰기', today: '오늘 쓴 낱말 안 쓰기'})[r] || ''
export const WHY = {
  letters: '영어 글자만 쓸 수 있어요.', first: '첫 글자가 달라요.', short: '낱말이 너무 짧아요.', name: '사람·나라·요일 이름은 쓸 수 없어요.',
  pos: '이번 판의 품사가 아니에요.', unknown: '사전에 없는 낱말이에요. 철자를 확인해 보세요.', used: '이미 나온 낱말이에요. (cat과 cats는 같은 낱말로 봐요)',
  late: '간발의 차이로 늦었어요!', rest: '이번 판은 쉬는 차례예요. 다음 낱말을 미리 떠올려 보세요.', closed: '아직 시작하지 않았어요.', again: '이번 판에는 이미 냈어요.', last: '지난 게임에 나온 낱말이에요. 새 낱말을 찾아봐요!', today: '오늘 이미 나온 낱말이에요. 새 낱말을 찾아봐요!', shorter: '아까 낸 낱말보다 길어야 해요.'
}
