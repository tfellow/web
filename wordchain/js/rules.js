/* MY Word Chain · 끝말잇기 규칙 (Claude). 서버(supabase_wc.sql)와 똑같은 규칙이에요. 한쪽을 고치면 다른 쪽도 고쳐요. */
export const EVENTS = {double: {name: '점수 2배', icon: '✨'}, gold: {name: '황금 글자', icon: '🔑'}, box: {name: '깜짝 상자', icon: '🎁'}}
/** 다음 낱말의 첫 글자. x로 시작하는 낱말은 거의 없어서 x로 끝나면 바로 앞 글자를 써요 (box → o). */
export const nextLetter = w => { const s = w.replace(/x+$/, ''); return (s || w).slice(-1) }
/** 잇는 글자의 자리 (타일에서 빛낼 칸) */
export const linkIndex = w => w.replace(/x+$/, '').length - 1
/** 점수: 글자 수 + 이벤트. box = 상자에서 나온 점수(1~10) */
export function points(word, {event, gold, box} = {}) {
  const base = word.length
  const bonus = event === 'double' ? base : event === 'gold' && word.includes(gold) ? 5 : event === 'box' ? (box || 0) : 0
  return {base, bonus, total: base + bonus}
}
/** 낱말 확인. used = 이미 나온 낱말의 기본형(Set). 맞으면 null, 아니면 까닭 */
export function problem(word, {letter, used, dict, minLen = 3}) {
  if (!/^[a-z]+$/.test(word)) return 'letters'
  if (word[0] !== letter) return 'first'
  if (word.length < minLen) return 'short'
  if (dict.isName(word)) return 'name'
  if (!dict.has(word)) return 'unknown'
  if (used?.has(dict.base(word))) return 'used'
  return null
}
export const WHY = {
  letters: '영어 글자만 쓸 수 있어요.', first: '첫 글자가 달라요.', short: '낱말이 너무 짧아요.', name: '사람·나라·요일 이름은 쓸 수 없어요.',
  unknown: '사전에 없는 낱말이에요. 철자를 확인해 보세요.', used: '이미 나온 낱말이에요. (cat과 cats는 같은 낱말로 봐요)',
  late: '간발의 차이로 늦었어요!', rest: '이번 판은 쉬는 차례예요. 다음 낱말을 미리 떠올려 보세요.', closed: '아직 시작하지 않았어요.', again: '이번 판에는 이미 냈어요.', shorter: '아까 낸 낱말보다 길어야 해요.'
}
