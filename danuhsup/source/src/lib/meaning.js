// 우리말 뜻 비교: 두 단어의 뜻이 같거나 비슷한지 판단해요. 객관식 보기에 같은 뜻이 함께 나오지 않게 하는 데 써요.
//  1) 뜻을 쉼표·쌍반점 등으로 나눈 조각이 같거나 한쪽이 다른 쪽에 들어 있으면 같은 뜻
//  2) 비슷한 말 묶음(data/syn.json)에 함께 있으면 같은 뜻
//  3) 같은 단어가 여러 단어장에 다른 뜻으로 있으면 그 뜻을 모두 합쳐서 비교
//  4) 우리말 뜻은 달라도 영영풀이나 쓰임이 비슷한 짝(data/near.js, 다른 단어 앱과 같은 목록)도 보기에 함께 넣지 않아요
import SYN from '../data/syn.json';
import { near } from '../data/near.js';

const toHead = s => String(s).toLowerCase().replace(/’/g, "'").trim();
const heads = new WeakMap();
export function headOf(w) { if (typeof w !== 'object') return toHead(w); let h = heads.get(w); if (h === undefined) heads.set(w, h = toHead(w.word)); return h; }
// 뜻 글 안에 남은 품사 표시(n. v. a. …)를 지운 화면용 뜻
export const cleanKo = s => String(s || '').replace(/(^|[\s;,])(?:(?:n|v|a|adj|adv|ad|prep|conj|pron)\.\s*)+/g, '$1').replace(/\s+([;,])/g, '$1').replace(/\s+/g, ' ').replace(/^[\s.;,]+|[\s.;,]+$/g, '');
export function senses(ko) {
  return cleanKo(ko).replace(/\([^)]*\)|\[[^\]]*\]|〔[^〕]*〕/g, ' ').split(/[,;/|·]|\d+\.\s/)
    .map(s => s.replace(/[~…]\s*(?:에게서|에게|에서|으로|을|를|와|과|의|이|가|에|로|은|는|하는|한|할)?(?=\s|$)/g, ' ').replace(/[^가-힣a-zA-Z0-9]/g, '')).filter(Boolean);
}

const synOf = new Map();
SYN.forEach((g, i) => g.forEach(w => { if (!synOf.has(w)) synOf.set(w, new Set()); synOf.get(w).add(i); }));
const synShare = (a, b) => { const x = synOf.get(a), y = synOf.get(b); if (!x || !y) return false; for (const i of x) if (y.has(i)) return true; return false; };

// 단어장 전체 색인: of = 단어 → 뜻 조각, by = 뜻 조각 → 그 뜻을 가진 단어들
export function senseIndex(books) {
  const of = new Map(), by = new Map();
  for (const b of books) for (const w of b.words) {
    const h = headOf(w); if (!of.has(h)) of.set(h, new Set());
    for (const s of senses(w.ko)) { of.get(h).add(s); if (!by.has(s)) by.set(s, new Set()); by.get(s).add(h); }
  }
  return { of, by };
}
// 뜻 조각이 똑같거나 비슷한 말 묶음에 함께 있는 다른 단어들 (주관식에서 "다른 답도 맞는가"를 볼 때)
export function peersOf(w, ix) {
  const h = headOf(w), out = new Set();
  for (const s of ix.of.get(h) || []) for (const x of ix.by.get(s)) out.add(x);
  for (const i of synOf.get(h) || []) for (const x of SYN[i]) if (ix.of.has(x)) out.add(x);
  out.delete(h); return out;
}
const alts = h => h.split(/\s*[,/]\s*/);
const cache = new WeakMap();
const own = w => { if (!cache.has(w)) cache.set(w, new Set(senses(w.ko))); return cache.get(w); };
const sensesOf = (w, ix) => (ix && ix.of.get(headOf(w))) || own(w);

export function sameMeaning(a, b, ix) {
  const ha = headOf(a), hb = headOf(b);
  if (ha === hb || synShare(ha, hb) || near(ha, hb) || ((/[,/]/.test(ha) || /[,/]/.test(hb)) && alts(ha).some(x => alts(hb).includes(x)))) return true;
  const A = sensesOf(a, ix), B = sensesOf(b, ix);
  for (const x of A) for (const y of B) if (x === y || (x.length > 1 && y.length > 1 && (x.includes(y) || y.includes(x)))) return true;
  return false;
}
