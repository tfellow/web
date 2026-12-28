/* MY Word Chain · 낱말 사전 (Claude). data/dict.json 은 ★Claude★/MY Word Chain/work/build_dict.py 가 만들어요. 손으로 고치지 않아요. */
const V = 1
let loading
export function loadDict() {
  return loading ||= fetch(new URL(`../data/dict.json?v=${V}`, import.meta.url)).then(r => { if (!r.ok) throw Error('사전을 불러오지 못했어요.'); return r.json() }).then(make).catch(e => { loading = null; throw e })
}
function make(j) {
  const base = new Map(), level = new Map(), ko = new Map(Object.entries(j.ko)), names = new Set(j.p), by = {}
  j.w.forEach((line, i) => {
    const f = line.split(','), b = f[0]
    f.forEach(w => base.set(w, b)); level.set(b, +j.lv[i]); (by[b[0]] ||= []).push(b)
  })
  const d = {
    /** 쓸 수 있는 낱말인가 */ has: w => base.has(w),
    /** 기본형 (cats → cat). 같은 기본형은 한 게임에 한 번만 */ base: w => base.get(w) || w,
    /** 한국어 뜻. 없으면 '' (변화형이면 기본형의 뜻) */ ko: w => ko.get(w) || ko.get(base.get(w)) || '',
    /** 1 아주 쉬움 ~ 4 어려움 */ level: w => level.get(base.get(w)) || 4,
    isName: w => names.has(w) && !base.has(w),
    /** 그 글자로 시작하고 아직 안 나온 기본형을 하나 골라요 (뜻이 있는 낱말만). maxLevel 이 낮을수록 쉬운 낱말 */
    pick(letter, {used, maxLevel = 2, min = 3, max = 9, test} = {}) {
      for (let lv = maxLevel; lv <= 4; lv++) {
        const l = (by[letter] || []).filter(w => level.get(w) <= lv && w.length >= min && w.length <= max && ko.has(w) && !used?.has(w) && (!test || test(w)))
        if (l.length) return l[Math.floor(Math.random() * l.length)]
      }
      return (by[letter] || []).find(w => !used?.has(w) && w.length >= min) || null
    },
    /** 서버에서 선생님이 더하거나 뺀 낱말 */
    extend(add = [], block = []) {
      for (const {w, ko: k} of add) { base.set(w, w); level.set(w, 3); if (k) ko.set(w, k); if (!(by[w[0]] ||= []).includes(w)) by[w[0]].push(w) }
      for (const w of block) { base.delete(w); const l = by[w[0]], i = l ? l.indexOf(w) : -1; if (i >= 0) l.splice(i, 1) }
      return d
    },
    size: base.size
  }
  return d
}
