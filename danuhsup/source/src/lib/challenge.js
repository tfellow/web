// 영어 어휘 챌린지 문제 생성기 (교사 화면에서 한 번 만들어 서버에 저장 → 모든 학생이 같은 문제를 풀어요)
import { shuffle } from './util.js';
import { formsOf, inflectLike } from './inflect.js';
import { cleanKo, headOf, peersOf, sameMeaning, senseIndex } from './meaning.js';

export const CH_TYPES = {
  m_kw: { group: 'm', name: '뜻 → 영어 단어', ask: '이 뜻의 영어 단어는?', desc: '우리말 뜻을 보고 영어 단어 고르기' },
  m_wk: { group: 'm', name: '영어 단어 → 뜻', ask: '알맞은 뜻을 고르세요', desc: '영어 단어를 보고 우리말 뜻 고르기' },
  m_dk: { group: 'm', name: '영영풀이 → 우리말 뜻', ask: '영영풀이에 맞는 우리말 뜻은?', desc: '영어 풀이를 읽고 우리말 뜻 고르기' },
  m_dw: { group: 'm', name: '영영풀이 → 영어 단어', ask: '영영풀이에 맞는 영어 단어는?', desc: '영어 풀이를 읽고 영어 단어 고르기' },
  m_cz: { group: 'm', name: '문장 빈칸', ask: '빈칸에 들어갈 말은?', desc: '보기도 문장에 맞는 형태(복수, 과거 등)로 나와요' },
  s_kw: { group: 's', name: '뜻 → 영어 단어 쓰기', ask: '이 뜻의 영어 단어를 쓰세요', desc: '우리말 뜻을 보고 영어로 쓰기' },
  s_dw: { group: 's', name: '영영풀이 → 영어 단어 쓰기', ask: '영영풀이에 맞는 영어 단어를 쓰세요', desc: '영어 풀이를 읽고 영어로 쓰기' },
  s_cz: { group: 's', name: '문장 빈칸 쓰기', ask: '빈칸에 들어갈 말을 문장에 맞는 형태로 쓰세요', desc: '복수, 과거 등 문장에 맞는 형태만 정답' },
};

const hangul = s => /[가-힣]/.test(s);
const VARIANT = [['colour', 'color'], ['favourite', 'favorite'], ['flavour', 'flavor'], ['neighbour', 'neighbor'], ['behaviour', 'behavior'], ['honour', 'honor'], ['humour', 'humor'], ['labour', 'labor'], ['harbour', 'harbor'], ['rumour', 'rumor'], ['grey', 'gray'], ['theatre', 'theater'], ['centre', 'center'], ['metre', 'meter'], ['litre', 'liter'], ['organise', 'organize'], ['realise', 'realize'], ['recognise', 'recognize'], ['apologise', 'apologize'], ['traveller', 'traveler'], ['jewellery', 'jewelry'], ['programme', 'program'], ['cheque', 'check'], ['pyjamas', 'pajamas']];
// 쉼표·빗금으로 함께 적힌 낱말(ad, advertisement) 중 그대로 쓸 수 있는 것. be[become], ~ing, one's 같은 틀은 빠져요
const writable = w => w.word.replace(/’/g, "'").split(/\s*[,/]\s*/).map(s => s.trim()).filter(s => /^[A-Za-z](?:[A-Za-z' -]*[A-Za-z])$/.test(s) && !/\bone's\b|\bones?elf\b|\b(?:A|B)\b|\bto v\b|\bsb\b|\bsth\b|\s-|-\s/.test(s));
const withVariants = list => { const out = new Set(list); for (const s of list) for (const [a, b] of VARIANT) { const lo = s.toLowerCase(); if (lo === a) out.add(b); if (lo === b) out.add(a); } return [...out]; };
export const maskOf = s => s[0] + s.slice(1).replace(/[A-Za-z]/g, '_');

const czCache = new WeakMap();
// 예문에서 표제어의 정확한 형태를 찾아 빈칸으로. 한 번만, 온전한 낱말로 나올 때만 문제로 써요.
export function blankOf(w) {
  if (czCache.has(w)) return czCache.get(w);
  let res = null;
  const ex = String(w.ex || '').replace(/’/g, "'");
  if (ex && hangul(w.exKo || '')) for (const alt of writable(w)) {
    const hits = [];
    for (const f of formsOf(alt, w.pos)) {
      const re = new RegExp(`(?<![A-Za-z'-])${f.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z'-])`, 'gi');
      for (const m of ex.matchAll(re)) hits.push({ i: m.index, n: m[0].length, text: m[0], kind: f.kind, tag: f.tag });
    }
    if (!hits.length) continue;
    const spots = new Set(hits.map(h => h.i));
    if (spots.size !== 1) break;                       // 같은 낱말이 문장에 두 번 → 답이 보이므로 제외
    const h = hits[0];
    res = { before: ex.slice(0, h.i), hit: h.text, after: ex.slice(h.i + h.n), kind: h.kind, tag: h.tag, kinds: hits.map(x => [x.kind, x.tag]) };
    break;
  }
  czCache.set(w, res); return res;
}
// 영영풀이에 정답 낱말이 그대로 들어 있으면 답이 보이므로 제외
const leakCache = new WeakMap();
const leaks = w => { if (!leakCache.has(w)) leakCache.set(w, leak(w)); return leakCache.get(w); };
const leak = w => { const d = ' ' + w.en.toLowerCase().replace(/[^a-z' -]/g, ' ') + ' '; return writable(w).some(a => formsOf(a, w.pos).some(f => d.includes(' ' + f.text + ' '))); };

/** 문제를 만드는 도구. books: 고른 단어장, scope: 고른 단원의 단어, all: 모든 단어장(같은 뜻 확인용) */
export function makeBuilder({ scope, books, all, hint = true }) {
  const ix = senseIndex(all), everyone = all.flatMap(b => b.words);
  const scopeSet = new Set(scope.map(w => w.id));
  const pool = [...new Map(books.flatMap(b => b.words).map(w => [w.id, w])).values()].filter(w => hangul(w.ko));
  const same = (a, b) => sameMeaning(a, b, ix);

  // 주관식: 같은 뜻의 다른 단어도 답이 될 수 있으면 출제하지 않아요 (첫 글자·글자 수 힌트로 구별되면 괜찮아요)
  const masksOf = new Map();                          // 단어 → 힌트 모양(a____)들
  for (const w of everyone) { const h = headOf(w); if (!masksOf.has(h)) masksOf.set(h, new Set()); writable(w).forEach(s => masksOf.get(h).add(maskOf(s.toLowerCase()))); }
  const sole = w => {
    const mine = masksOf.get(headOf(w));
    for (const p of peersOf(w, ix)) { if (!hint) return false; for (const m of masksOf.get(p)) if (mine.has(m)) return false; }
    return true;
  };
  const koOk = w => hangul(w.ko) && !w.ko.toLowerCase().includes(headOf(w));
  const OK = {
    m_kw: koOk, m_wk: koOk, m_dk: w => koOk(w) && !!w.en && !leaks(w), m_dw: w => !!w.en && hangul(w.ko) && !leaks(w), m_cz: w => hangul(w.ko) && !!blankOf(w),
    s_kw: w => koOk(w) && writable(w).length > 0 && sole(w), s_dw: w => !!w.en && writable(w).length > 0 && !leaks(w) && sole(w),
    s_cz: w => !!blankOf(w) && sole(w),
  };
  const eligible = {};
  const of = t => eligible[t] || (eligible[t] = scope.filter(OK[t]));

  // 오답 세 개: 정답과도, 서로도 뜻이 겹치지 않게. 품사·길이가 비슷하고 고른 단원에 있는 단어를 먼저 써요
  function wrongs(w, textOf, right) {
    const multi = /\s/.test(headOf(w)), lo = right.toLowerCase();
    const cand = shuffle(pool).filter(x => headOf(x) !== headOf(w))
      .map(x => ({ x, p: (x.pos === w.pos ? 0 : 5) + (/\s/.test(headOf(x)) === multi ? 0 : 4) + (scopeSet.has(x.id) ? 0 : 1) }))
      .sort((a, b) => a.p - b.p);
    const out = [], used = [w], texts = new Set([lo]);
    const tryAll = gap => {
      for (const { x } of cand) {
        if (out.length >= 3) return;
        const t = textOf(x); if (!t || texts.has(t.toLowerCase()) || Math.abs(t.length - right.length) > gap) continue;
        if (used.some(u => same(u, x))) continue;
        texts.add(t.toLowerCase()); used.push(x); out.push(t);
      }
    };
    tryAll(Math.max(4, right.length * .6)); tryAll(99);
    return out.length === 3 ? out : null;
  }

  function make(w, t, id) {
    const q = { id, t, p: {}, opts: null, a: '', w: { word: w.word, ko: cleanKo(w.ko), id: w.id } };
    const ko = cleanKo(w.ko), word = w.word.trim();
    if (t === 'm_kw' || t === 's_kw') q.p = { text: ko, pos: w.pos };
    else if (t === 'm_wk') q.p = { text: word, pos: w.pos };
    else if (/_d[kw]$/.test(t)) q.p = { text: w.en, pos: w.pos };
    const cz = /_cz$/.test(t) ? blankOf(w) : null;
    if (cz) q.p = { before: cz.before, after: cz.after, ko: w.exKo };
    if (t[0] === 's') {
      const acc = cz ? [cz.hit] : writable(w);
      q.acc = withVariants(acc); q.a = acc[0];
      if (hint) q.p.hint = maskOf(acc[0]);
      return q;
    }
    let wr;
    if (t === 'm_wk' || t === 'm_dk') { q.a = ko; wr = wrongs(w, x => koOk(x) ? cleanKo(x.ko) : null, ko); }
    else if (cz) {
      const start = !cz.before.trim(), cap = s => start ? s[0].toUpperCase() + s.slice(1) : s;
      const art = /(?:^|\s)(an?)\s*$/i.exec(cz.before), vowel = s => /^[aeiou]/i.test(s);
      q.a = cz.hit;
      wr = wrongs(w, x => {
        const a = writable(x)[0]; if (!a) return null;
        const f = inflectLike(a, x.pos, cz.kind, cz.tag);
        if (!f || (art && vowel(f) !== vowel(cz.hit))) return null;
        return cap(/^[A-Z]/.test(a) && cz.tag === 'base' ? a : f);
      }, cz.hit);
    } else { q.a = word; wr = wrongs(w, x => /[[\]~]/.test(x.word) && !/[[\]~]/.test(word) ? null : x.word.trim(), word); }
    if (!wr) return null;
    q.opts = shuffle([q.a, ...wr]);
    return q;
  }

  return {
    max: t => new Set(of(t).map(headOf)).size,
    distinct: () => new Set(scope.map(headOf)).size,
    // counts: {유형: 문제 수} → { questions, short: {유형: 모자란 수} }. 한 단어는 한 번만 나와요
    build(counts) {
      const used = new Set(), byType = {}, short = {};
      const types = Object.keys(CH_TYPES).filter(t => counts[t] > 0).sort((a, b) => of(a).length - of(b).length);
      let n = 0;
      for (const t of types) {
        byType[t] = [];
        for (const w of shuffle(of(t))) {
          if (byType[t].length >= counts[t]) break;
          if (used.has(headOf(w))) continue;
          const q = make(w, t, 'q' + (n + 1)); if (!q) continue;
          n++; used.add(headOf(w)); byType[t].push(q);
        }
        if (byType[t].length < counts[t]) short[t] = counts[t] - byType[t].length;
      }
      return { questions: Object.keys(CH_TYPES).flatMap(t => byType[t] || []), short };
    },
    // 한 문제만 다른 단어로 바꾸기
    swap(questions, i) {
      const q = questions[i], used = new Set(questions.map(x => headOf(x.w)));
      for (const w of shuffle(of(q.t))) { if (used.has(headOf(w))) continue; const r = make(w, q.t, q.id); if (r) return r; }
      return null;
    },
  };
}
