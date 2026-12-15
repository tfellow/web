// 영어 단어의 변화형 (복수, 3인칭 단수, 과거, 과거분사, -ing, 비교급·최상급)
// 영어 어휘 챌린지의 문장 빈칸 문제에서 정답 형태를 정확히 찾고, 오답 보기도 같은 형태로 만들 때 써요.

const IRR = `be was been|become became become|begin began begun|bend bent bent|bet bet bet|bind bound bound|bite bit bitten|bleed bled bled|blow blew blown|break broke broken|breed bred bred|bring brought brought|broadcast broadcast broadcast|build built built|burst burst burst|buy bought bought|cast cast cast|catch caught caught|choose chose chosen|cling clung clung|come came come|cost cost cost|creep crept crept|cut cut cut|deal dealt dealt|dig dug dug|do did done|draw drew drawn|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|flee fled fled|fling flung flung|fly flew flown|forbid forbade forbidden|foresee foresaw foreseen|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got gotten|give gave given|go went gone|grind ground ground|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|kneel knelt knelt|know knew known|lay laid laid|lead led led|leave left left|lend lent lent|let let let|light lit lit|lose lost lost|make made made|mean meant meant|meet met met|mislead misled misled|mistake mistook mistaken|misunderstand misunderstood misunderstood|overcome overcame overcome|overhear overheard overheard|oversee oversaw overseen|oversleep overslept overslept|overtake overtook overtaken|pay paid paid|put put put|quit quit quit|read read read|rebuild rebuilt rebuilt|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|shake shook shaken|shed shed shed|shine shone shone|shoot shot shot|show showed shown|shrink shrank shrunk|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|speak spoke spoken|spend spent spent|spin spun spun|spit spat spat|split split split|spread spread spread|spring sprang sprung|stand stood stood|steal stole stolen|stick stuck stuck|sting stung stung|stride strode stridden|strike struck struck|strive strove striven|swear swore sworn|sweep swept swept|swim swam swum|swing swung swung|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|thrust thrust thrust|undergo underwent undergone|understand understood understood|undertake undertook undertaken|undo undid undone|upset upset upset|wake woke woken|wear wore worn|weave wove woven|weep wept wept|win won won|wind wound wound|withdraw withdrew withdrawn|withstand withstood withstood|write wrote written`;
const VERB = new Map(IRR.split('|').map(x => { const [b, p, pp] = x.split(' '); return [b, [p, pp]]; }));
const PLURAL = { child: 'children', man: 'men', woman: 'women', tooth: 'teeth', foot: 'feet', mouse: 'mice', goose: 'geese', person: 'people', leaf: 'leaves', life: 'lives', knife: 'knives', wife: 'wives', wolf: 'wolves', half: 'halves', shelf: 'shelves', thief: 'thieves', loaf: 'loaves', self: 'selves', calf: 'calves', scarf: 'scarves', hero: 'heroes', potato: 'potatoes', tomato: 'tomatoes', echo: 'echoes', ox: 'oxen', sheep: 'sheep', deer: 'deer', fish: 'fish', species: 'species', crisis: 'crises', basis: 'bases', phenomenon: 'phenomena' };
// 복수로 쓰면 어색한 명사: 복수형 보기가 필요할 때 오답으로 쓰지 않아요
const UNCOUNT = new Set('advice air anger baggage bread butter cash clothing courage dust electricity equipment evidence flour fun furniture garbage gold grass gravity hair happiness harm health heat help homework honey housework humor hunger information jewelry justice knowledge laughter leisure litter luck luggage mail meat milk money mud music news oil oxygen paper patience peace poverty progress rain research rice safety salt sand scenery shopping silver smoke snow soap soil stuff sugar sunlight sunshine tea tennis thirst traffic trash travel trust truth violence warmth water wealth weather wildlife wisdom work youth'.split(' '));
const DOUBLE = new Set('admit begin commit compel control equip expel forget occur omit patrol permit prefer propel refer regret submit transfer upset'.split(' '));

const vowelGroups = w => (w.replace(/e$/, '').match(/[aeiouy]+/g) || ['']).length;
const cvc = w => DOUBLE.has(w) || (vowelGroups(w) === 1 && /[^aeiou][aeiou][bcdfgklmnprstvz]$/.test(w)) || /^(?:qu|squ)[aeiou][bdgmnpt]$/.test(w);
const addS = w => /(?:s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
const addEd = w => /e$/.test(w) ? w + 'd' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ied' : cvc(w) ? w + w.slice(-1) + 'ed' : w + 'ed';
const addIng = w => /ie$/.test(w) ? w.slice(0, -2) + 'ying' : /[^eoy]e$/.test(w) && w.length > 2 ? w.slice(0, -1) + 'ing' : cvc(w) ? w + w.slice(-1) + 'ing' : w + 'ing';

const plain = w => /^[a-z]+$/i.test(w);
// 동사 한 단어의 형태들. past 와 pp 가 같으면 ed 하나로 봐요.
function verb(b) {
  const ir = VERB.get(b), past = ir ? ir[0] : addEd(b), pp = ir ? ir[1] : past;
  return { base: b, s: b === 'have' ? 'has' : /^(?:do|go|undergo)$/.test(b) ? b + 'es' : addS(b), ing: addIng(b), past, pp };
}
const plural = n => PLURAL[n] || addS(n);
const shortAdj = a => vowelGroups(a) === 1 || /[^aeiou]y$/.test(a) && vowelGroups(a) === 2;
function adj(a) {
  const X = { good: ['better', 'best'], bad: ['worse', 'worst'], far: ['farther', 'farthest'] }[a];
  if (X) return { er: X[0], est: X[1] };
  if (!shortAdj(a) || /(?:ed|ing)$/.test(a)) return null;
  const st = /e$/.test(a) ? a.slice(0, -1) : /[^aeiou]y$/.test(a) ? a.slice(0, -1) + 'i' : cvc(a) ? a + a.slice(-1) : a;
  return { er: st + 'er', est: st + 'est' };
}
const BE = { am: 'am', is: 'is', are: 'are', was: 'was', were: 'were', been: 'been', being: 'being', be: 'be' };

const has = (pos, p) => new RegExp(`(?:^|[^a-z])${p}\\.`).test(pos || '');
export const posKinds = (word, pos) => ({
  v: has(pos, 'v') || (!pos && /\s/.test(word)), n: has(pos, 'n') || (!pos && !/\s/.test(word)), a: has(pos, 'adj') || has(pos, 'a'),
});

/**
 * 한 낱말(구 포함)의 모든 형태: [{ text, kind: 'x'|'v'|'n'|'a', tag }]
 * tag: base, s(동사 3인칭·명사 복수), ing, ed(과거=과거분사), past, pp, er, est, be:is …
 */
export function formsOf(word, pos) {
  const w = word.toLowerCase().replace(/’/g, "'").trim(), parts = w.split(/\s+/), out = [];
  const add = (text, kind, tag) => { if (text && !out.some(o => o.text === text && o.kind === kind && o.tag === tag)) out.push({ text, kind, tag }); };
  const k = posKinds(w, pos), rest = parts.slice(1).join(' '), join = f => rest ? f + ' ' + rest : f;
  if (parts[0] === 'be' && rest) { for (const b of Object.keys(BE)) add(join(b), 'be', 'be:' + b); return out; }
  add(w, k.v ? 'v' : k.n ? 'n' : k.a ? 'a' : 'x', 'base');
  if (k.v && plain(parts[0])) {
    const f = verb(parts[0]);
    add(join(f.s), 'v', 's'); add(join(f.ing), 'v', 'ing');
    if (f.past === f.pp) { if (f.past !== f.base) add(join(f.past), 'v', 'ed'); } else { add(join(f.past), 'v', 'past'); if (f.pp !== f.base) add(join(f.pp), 'v', 'pp'); }
    if (parts[0] === 'get') add(join('got'), 'v', 'pp');
  }
  const last = parts[parts.length - 1];
  if (k.n && plain(last)) { const p = plural(last); if (p !== last) add([...parts.slice(0, -1), p].join(' '), 'n', 's'); }
  if (k.a && parts.length === 1) { const f = adj(w); if (f) { add(f.er, 'a', 'er'); add(f.est, 'a', 'est'); } }
  return out;
}

// 오답 낱말을 정답과 같은 형태로. 만들 수 없거나 어색하면 null
export function inflectLike(word, pos, kind, tag) {
  const w = word.toLowerCase().trim(), last = w.split(/\s+/).pop();
  const fs = formsOf(w, pos);
  if (tag === 'base') return fs.some(f => f.tag === 'base' && f.kind === kind) ? w : null;
  if (kind === 'n' && UNCOUNT.has(last)) return null;
  const hit = fs.find(f => f.kind === kind && f.tag === tag) || (['ed', 'past', 'pp'].includes(tag) ? fs.find(f => f.kind === kind && f.tag === 'ed') : null);
  return hit ? hit.text : null;
}
