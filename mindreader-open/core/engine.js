/**
 * MY Mind Reader — Pure Game & Bayesian Inference Engine (DOM-free)
 * Used by both login and standalone open versions.
 */

export const MAX_QUESTIONS = 25;
export const MAX_GUESSES = 3;

export const ANSWER_OPTIONS = [
  { key: 'yes', value: 1, en: 'Yes', ko: '맞아요', short: 'O' },
  { key: 'prob', value: 0.75, en: 'Probably', ko: '아마도요', short: '△' },
  { key: 'idk', value: 0.5, en: "I Don't Know", ko: '모르겠어요', short: '?' },
  { key: 'prob_not', value: 0.25, en: 'Probably Not', ko: '아마 아니에요', short: '▽' },
  { key: 'no', value: 0, en: 'No', ko: '아니에요', short: 'X' },
];

export const CATEGORY_GROUPS = [
  { id: 'all', ko: '전부', en: 'All Topics', cats: ['animal', 'food', 'object', 'place', 'job', 'character'] },
  { id: 'animal', ko: '동물', en: 'Animals', cats: ['animal'] },
  { id: 'food', ko: '음식', en: 'Food & Drinks', cats: ['food'] },
  { id: 'object', ko: '물건', en: 'Objects', cats: ['object'] },
  { id: 'place_job', ko: '장소와 직업', en: 'Places & Jobs', cats: ['place', 'job'] },
  { id: 'character', ko: '이야기 속 인물', en: 'Story Characters', cats: ['character'] },
];

/* ---------- Deterministic Seeded PRNG ---------- */

export function hashSeed(input) {
  const s = String(input ?? 'mindreader');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function todayKstString(now = new Date()) {
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  return kst.toISOString().slice(0, 10);
}

export function todayKstSeed(tag = 'daily', now = new Date()) {
  return hashSeed(`mindreader:${tag}:${todayKstString(now)}`);
}

export function shuffleSeeded(items, rng) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/* ---------- English Grammar & Summary Formatting ---------- */

export function inferArticle(wordObj) {
  if (typeof wordObj.article === 'string') return wordObj.article;
  const w = String(wordObj.w || '').trim();
  if (!w) return '';
  if (wordObj.pronoun === 'they') return '';
  if (/^[A-Z]/.test(w)) return '';
  const low = w.toLowerCase();
  if (/^(uni|use|eur|one|ufo)/.test(low)) return 'a';
  if (/^(hour|honest|heir)/.test(low)) return 'an';
  return /^[aeiou]/.test(low) ? 'an' : 'a';
}

export function formatWordWithArticle(wordObj) {
  const w = String(wordObj.w || '').trim();
  const art = inferArticle(wordObj);
  return art ? `${art} ${w}` : w;
}

export function formatGuessQuestion(wordObj) {
  if (!wordObj) return 'Is it something else?';
  if (wordObj.pronoun === 'they') {
    return `Are they ${wordObj.w}?`;
  }
  return `Is it ${formatWordWithArticle(wordObj)}?`;
}

export function formatDefinition(enText) {
  if (!enText) return '';
  return String(enText).replace(/~/g, '____');
}

function pluralizeFactSentence(raw) {
  let s = String(raw).trim();
  // Specific predicate noun agreements for plural objects (e.g., glasses, headphones)
  const exactMap = [
    ['It is an animal.', 'They are animals.'],
    ['It is not an animal.', 'They are not animals.'],
    ['It is a food or drink.', 'They are food or drinks.'],
    ['It is not a food or drink.', 'They are not food or drinks.'],
    ['It is an object that people use.', 'They are objects that people use.'],
    ['It is not an everyday object.', 'They are not everyday objects.'],
    ['It is a place people can visit.', 'They are places people can visit.'],
    ['It is not a place.', 'They are not places.'],
    ['It is a job people do for work.', 'They are jobs people do for work.'],
    ['It is not a job.', 'They are not jobs.'],
    ['It is a character from a famous story.', 'They are characters from a famous story.'],
    ['It is not a story character.', 'They are not story characters.'],
    ['It is a living creature or person.', 'They are living creatures or people.'],
    ['It is not a living creature.', 'They are not living creatures.'],
    ['It is a person.', 'They are people.'],
    ['It is not a person.', 'They are not people.'],
    ['It is a vehicle for transportation.', 'They are vehicles for transportation.'],
    ['It is not a vehicle.', 'They are not vehicles.'],
    ['It is a piece of furniture.', 'They are furniture.'],
    ['It is not furniture.', 'They are not furniture.'],
    ['It is a musical instrument.', 'They are musical instruments.'],
    ['It is not a musical instrument.', 'They are not musical instruments.'],
    ['It is not a container.', 'They are not containers.'],
  ];
  for (const [from, to] of exactMap) {
    if (s === from) return to;
  }

  s = s
    .replace(/^It is /, 'They are ')
    .replace(/^It exists /, 'They exist ')
    .replace(/^It uses /, 'They use ')
    .replace(/^It does not /, 'They do not ')
    .replace(/^It can /, 'They can ')
    .replace(/^It cannot /, 'They cannot ')
    .replace(/^It has /, 'They have ')
    .replace(/^It makes /, 'They make ')
    .replace(/^It protects /, 'They protect ')
    .replace(/^It shows /, 'They show ')
    .replace(/^It usually stays /, 'They usually stay ')
    .replace(/^It lives /, 'They live ')
    .replace(/^It eats /, 'They eat ')
    .replace(/^It climbs /, 'They climb ')
    .replace(/^It tastes /, 'They taste ')
    .replace(/^It grows /, 'They grow ')
    .replace(/^Its body is /, 'Their bodies are ')
    .replace(/\bfind it\b/g, 'find them')
    .replace(/\bwear it\b/g, 'wear them')
    .replace(/\bcarry it\b/g, 'carry them')
    .replace(/\bhold it\b/g, 'hold them')
    .replace(/\bkeep it\b/g, 'keep them')
    .replace(/\braise it\b/g, 'raise them')
    .replace(/\beat it\b/g, 'eat them')
    .replace(/\bpeel it\b/g, 'peel them');
  return s;
}

export function formatFactSentence(question, answerVal, wordObj) {
  if (!question) return '';
  const isYes = answerVal >= 0.5;
  let s = isYes ? question.yes : question.no;
  if (!s) return '';

  const pronoun = wordObj?.pronoun || 'it';

  if (pronoun === 'person' && question.id.startsWith('u')) {
    if (question.id === 'u05') return isYes ? 'This is a job.' : 'This is not a job.';
    s = s.replace(/^It /, 'This person ').replace(/\bfind it\b/g, 'find this person');
  } else if (pronoun === 'they') {
    s = pluralizeFactSentence(s);
  } else if (pronoun === 'he' || pronoun === 'she') {
    const subj = pronoun === 'he' ? 'He' : 'She';
    const obj = pronoun === 'he' ? 'him' : 'her';
    const poss = pronoun === 'he' ? 'His' : 'Her';
    s = s
      .replace(/^This character /, `${subj} `)
      .replace(/^This person /, `${subj} `)
      .replace(/^It /, `${subj} `)
      .replace(/^Its /, `${poss} `)
      .replace(/\bfind it\b/g, `find ${obj}`)
      .replace(/\bsee it\b/g, `see ${obj}`);
  }

  // Ensure clean capitalization & single period
  s = s.trim();
  if (s && !/[.!?]$/.test(s)) s += '.';
  return s;
}

export function buildSummaryParagraph(qaLog, wordObj, knowledge) {
  const qMap = new Map((knowledge?.questions || []).map(q => [q.id, q]));
  const sentences = [];
  const seen = new Set();

  // First include an opening identity sentence if not already present
  const catOpening = {
    animal: `${wordObj.pronoun === 'they' ? 'They are' : 'It is'} an animal.`,
    food: `${wordObj.pronoun === 'they' ? 'They are' : 'It is'} a food or drink.`,
    object: `${wordObj.pronoun === 'they' ? 'They are objects' : 'It is an object'} that people use.`,
    place: 'It is a place people can visit.',
    job: 'This is a job.',
    character: `${wordObj.pronoun === 'she' ? 'She' : wordObj.pronoun === 'he' ? 'He' : 'It'} is a character from a famous story.`,
  };
  const opener = catOpening[wordObj?.cat];

  // Prefer affirmative & meaningful negative facts from the Q&A log that match the true word
  for (const entry of qaLog || []) {
    const q = entry.q || qMap.get(entry.qId);
    if (!q) continue;
    // Use ground-truth value when available so summary card teaches true English facts!
    const truth = wordObj?.a?.[q.id];
    if (typeof truth !== 'number') continue;
    const effectiveVal = truth;
    if (effectiveVal === 0.5) continue;
    const sent = formatFactSentence(q, effectiveVal >= 0.75 ? 1 : 0, wordObj);
    if (!sent || seen.has(sent)) continue;
    // Skip uninteresting negative universal category rejections ("It is not a place.") when we already have plenty
    if (/^u0[1-6]$/.test(q.id) && effectiveVal < 0.5) continue;
    seen.add(sent);
    sentences.push({ qId: q.id, text: sent, positive: effectiveVal >= 0.75 });
  }

  // Ensure opener is first if not already included
  if (opener && !seen.has(opener)) {
    sentences.unshift({ qId: 'opener', text: opener, positive: true });
    seen.add(opener);
  }

  // If fewer than 4 sentences (e.g., quick win or custom), supplement from the word's strongest true traits
  if (sentences.length < 5 && wordObj?.a && knowledge?.questions) {
    for (const q of knowledge.questions) {
      if (sentences.length >= 6) break;
      if (!q.for.includes(wordObj.cat)) continue;
      if (/^u0[1-6]$/.test(q.id)) continue;
      const v = wordObj.a[q.id];
      if (v !== 1 && v !== 0) continue;
      const sent = formatFactSentence(q, v, wordObj);
      if (!sent || seen.has(sent)) continue;
      seen.add(sent);
      sentences.push({ qId: q.id, text: sent, positive: v === 1 });
    }
  }

  // Keep concise, natural 4-7 sentences, putting positive facts first after opener
  const head = sentences.slice(0, 1);
  const rest = sentences.slice(1);
  const positives = rest.filter(x => x.positive);
  const negatives = rest.filter(x => !x.positive);
  const ordered = [...head, ...positives.slice(0, 4), ...negatives.slice(0, 2)].slice(0, 6);
  return ordered.map(x => x.text);
}

/* ---------- Bayesian Mind Reader Engine ---------- */

export function answerLikelihood(answerVal, attrVal) {
  // Out-of-category question: strictly neutral
  if (attrVal === undefined || attrVal === null) return 0.5;
  const v = Number(attrVal);
  if (answerVal === 1) return 0.11 + 0.78 * v;         // Yes: 0.89 (v=1) to 0.11 (v=0)
  if (answerVal === 0) return 0.89 - 0.78 * v;         // No:  0.89 (v=0) to 0.11 (v=1)
  if (answerVal === 0.75) return 0.26 + 0.48 * v;      // Probably: 0.74 to 0.26
  if (answerVal === 0.25) return 0.74 - 0.48 * v;      // Probably Not: 0.74 to 0.26
  // I Don't Know (0.5): gentle preference for 0.5 without hurting 0/1
  return 0.90 + 0.10 * (1 - 2 * Math.abs(v - 0.5));
}

export function getCategoryList(groupId) {
  const g = CATEGORY_GROUPS.find(c => c.id === groupId);
  if (g) return g.cats;
  return [groupId];
}

export function createMindReaderSession(knowledge, { categoryGroup = 'all', seed = 1, wordIds = null } = {}) {
  const cats = getCategoryList(categoryGroup);
  let words = knowledge.words.filter(w => cats.includes(w.cat));
  if (Array.isArray(wordIds) && wordIds.length > 0) {
    const allow = new Set(wordIds);
    const sub = words.filter(w => allow.has(w.id));
    if (sub.length > 0) words = sub;
  }

  const n = words.length;
  const logWeights = new Float64Array(n); // uniform prior (log 1 = 0)

  return {
    categoryGroup,
    cats,
    seed: hashSeed(seed),
    stepIndex: 0,
    words,
    questions: knowledge.questions,
    logWeights,
    eliminated: new Set(),
    askedIds: new Set(),
    history: [], // [{ qId, answer, prevLogWeights? }]
    guesses: [], // [{ wordId, accepted: boolean, atQ: number }]
    questionsSinceLastGuess: 0,
    status: 'playing', // 'playing' | 'guessing' | 'won' | 'lost'
    pendingGuess: null,
    finalWord: null,
  };
}

export function computePosteriors(session) {
  const { words, logWeights, eliminated } = session;
  const n = words.length;
  let maxLog = -Infinity;
  for (let i = 0; i < n; i++) {
    if (eliminated.has(words[i].id)) continue;
    if (logWeights[i] > maxLog) maxLog = logWeights[i];
  }
  const probs = new Float64Array(n);
  if (!Number.isFinite(maxLog)) return probs;

  let sum = 0;
  for (let i = 0; i < n; i++) {
    if (eliminated.has(words[i].id)) continue;
    const p = Math.exp(logWeights[i] - maxLog);
    probs[i] = p;
    sum += p;
  }
  if (sum > 0) {
    for (let i = 0; i < n; i++) probs[i] /= sum;
  }
  return probs;
}

export function getTopCandidates(session, k = 5) {
  const probs = computePosteriors(session);
  const list = [];
  for (let i = 0; i < session.words.length; i++) {
    if (session.eliminated.has(session.words[i].id)) continue;
    list.push({ word: session.words[i], prob: probs[i], index: i });
  }
  list.sort((a, b) => b.prob - a.prob);
  return list.slice(0, k);
}

/**
 * Count how many active candidates carry 95% of posterior probability mass
 * so students see the candidate pool realistically narrowing each turn.
 */
export function getPlausibleCandidateCount(session) {
  const activeTotal = session.words.length - session.eliminated.size;
  if (activeTotal <= 1 || session.history.length === 0) return activeTotal;
  const probs = computePosteriors(session);
  const active = [];
  for (let i = 0; i < session.words.length; i++) {
    if (session.eliminated.has(session.words[i].id)) continue;
    active.push(probs[i]);
  }
  active.sort((a, b) => b - a);
  let cum = 0;
  let count = 0;
  for (let i = 0; i < active.length; i++) {
    cum += active[i];
    count += 1;
    if (cum >= 0.95) break;
  }
  return Math.max(1, count);
}

export function getCharacterMood(session) {
  if (session.status === 'won') return 'correct';
  if (session.status === 'lost') return 'wrong';
  if (session.status === 'guessing') return 'confident';
  const top = getTopCandidates(session, 2);
  if (!top.length) return 'confused';
  const p1 = top[0].prob;
  const qCount = session.history.length;
  if (p1 >= 0.45) return 'confident';
  if (qCount >= 10 && p1 < 0.14) return 'confused';
  if (session.guesses.length > 0 && session.questionsSinceLastGuess <= 1) return 'confused';
  return 'thinking';
}

export function getNextQuestion(session) {
  const probs = computePosteriors(session);
  const { words, questions, askedIds, eliminated } = session;

  // Collect active non-negligible candidates for fast EIG
  const active = [];
  let curEntropy = 0;
  const catMass = Object.create(null);
  for (let i = 0; i < words.length; i++) {
    if (eliminated.has(words[i].id)) continue;
    const p = probs[i];
    if (p < 1e-6) continue;
    active.push({ word: words[i], p });
    curEntropy -= p * Math.log2(p);
    catMass[words[i].cat] = (catMass[words[i].cat] || 0) + p;
  }
  if (active.length <= 1) return null;

  const scored = [];
  for (const q of questions) {
    if (askedIds.has(q.id)) continue;

    // Check posterior mass covered by q.for
    let coveredMass = 0;
    for (const c of q.for) coveredMass += catMass[c] || 0;
    if (coveredMass < 0.05) continue;

    // Compute posterior-weighted mean & binary expected information gain
    let pYes = 0;
    let pNo = 0;
    let meanInFor = 0;

    for (let j = 0; j < active.length; j++) {
      const { word, p } = active[j];
      const v = word.a[q.id];
      const ly = answerLikelihood(1, v);
      const ln = 1 - ly; // Exact because L(1|v) + L(0|v) === 1
      pYes += p * ly;
      pNo += p * ln;
      if (v !== undefined) meanInFor += p * v;
    }

    const normMean = coveredMass > 0 ? meanInFor / coveredMass : 0.5;
    // Skip completely obvious questions ("bird?" -> "animal?")
    const obvious = coveredMass > 0.85 && (normMean > 0.975 || normMean < 0.025);

    if (pYes <= 1e-9 || pNo <= 1e-9) continue;

    let hYes = 0;
    let hNo = 0;
    for (let j = 0; j < active.length; j++) {
      const { word, p } = active[j];
      const ly = answerLikelihood(1, word.a[q.id]);
      const ln = 1 - ly;
      const py = (p * ly) / pYes;
      const pn = (p * ln) / pNo;
      if (py > 1e-12) hYes -= py * Math.log2(py);
      if (pn > 1e-12) hNo -= pn * Math.log2(pn);
    }

    const eig = curEntropy - (pYes * hYes + pNo * hNo);
    if (eig <= 1e-5) continue;

    scored.push({ q, eig, coveredMass, obvious });
  }

  if (!scored.length) return null;

  // Prefer non-obvious questions whose `for` covers >= 70% of current posterior mass
  let pool = scored.filter(x => !x.obvious && x.coveredMass >= 0.70);
  if (!pool.length) pool = scored.filter(x => !x.obvious);
  if (!pool.length) pool = scored;

  pool.sort((a, b) => b.eig - a.eig);
  const bestEig = pool[0].eig;
  const topBand = pool.filter(x => x.eig >= bestEig * 0.93).slice(0, 3);

  // Deterministic choice from topBand using session seed + stepIndex
  const rng = mulberry32(session.seed ^ hashSeed(`step:${session.stepIndex}:${session.history.length}`));
  const pick = topBand[Math.floor(rng() * topBand.length)];
  return pick.q;
}

export function shouldGuess(session) {
  if (session.guesses.length >= MAX_GUESSES) return false;
  const top = getTopCandidates(session, 2);
  if (!top.length) return false;

  const qCount = session.history.length;
  const p1 = top[0].prob;
  const p2 = top[1] ? top[1].prob : 0;
  const ratio = p1 / Math.max(p2, 1e-9);
  const guessesUsed = session.guesses.length;

  // Always use remaining guesses at max questions
  if (qCount >= MAX_QUESTIONS) return true;

  // If no useful question remains, guess now
  if (top.length === 1 || !getNextQuestion(session)) return true;

  // After a rejected guess, gather at least 2 more clues unless overwhelmingly sure
  if (guessesUsed > 0 && session.questionsSinceLastGuess < 2 && p1 < 0.88) {
    return false;
  }

  if (qCount >= 6 && p1 >= 0.76 && ratio >= 4.0) return true;
  if (qCount >= 12 && p1 >= 0.64 && ratio >= 2.8) return true;
  if (qCount >= 16 && p1 >= 0.50 && ratio >= 2.0) return true;
  if (qCount >= 18 && guessesUsed === 0 && p1 >= 0.34 && ratio >= 1.5) return true;
  if (qCount >= 22 && guessesUsed < MAX_GUESSES && p1 >= 0.26 && ratio >= 1.35) return true;
  return false;
}

export function submitAnswer(session, qId, answerVal) {
  const prevWeights = new Float64Array(session.logWeights);
  for (let i = 0; i < session.words.length; i++) {
    const w = session.words[i];
    if (session.eliminated.has(w.id)) continue;
    const like = answerLikelihood(answerVal, w.a[qId]);
    session.logWeights[i] += Math.log(Math.max(like, 1e-9));
  }
  session.askedIds.add(qId);
  session.history.push({ qId, answer: answerVal, prevWeights });
  session.stepIndex += 1;
  session.questionsSinceLastGuess += 1;

  if (shouldGuess(session)) {
    const top = getTopCandidates(session, 1);
    if (top.length) {
      session.status = 'guessing';
      session.pendingGuess = top[0].word;
      return { action: 'guess', guess: top[0].word, confidence: top[0].prob };
    }
  }
  if (session.history.length >= MAX_QUESTIONS) {
    session.status = 'lost';
    return { action: 'give_up' };
  }
  return { action: 'ask', nextQuestion: getNextQuestion(session) };
}

export function undoAnswer(session) {
  if (!session.history.length) return false;
  const last = session.history.pop();
  session.logWeights = last.prevWeights;
  session.stepIndex = session.history.length;
  while (session.guesses.at(-1)?.atQ > session.history.length) {
    session.eliminated.delete(session.guesses.pop().wordId);
  }
  session.askedIds.delete(last.qId);
  session.status = 'playing';
  session.pendingGuess = null;
  session.questionsSinceLastGuess = session.history.length - (session.guesses.at(-1)?.atQ || 0);
  return true;
}

export function acceptGuess(session) {
  if (!session.pendingGuess) return null;
  const word = session.pendingGuess;
  session.guesses.push({ wordId: word.id, accepted: true, atQ: session.history.length });
  session.status = 'won';
  session.finalWord = word;
  session.pendingGuess = null;
  return word;
}

export function rejectGuess(session) {
  if (!session.pendingGuess) return { action: 'give_up' };
  const word = session.pendingGuess;
  session.guesses.push({ wordId: word.id, accepted: false, atQ: session.history.length });
  session.eliminated.add(word.id);
  session.pendingGuess = null;
  session.questionsSinceLastGuess = 0;

  if (session.guesses.length >= MAX_GUESSES) {
    session.status = 'lost';
    return { action: 'give_up' };
  }

  // At MAX_QUESTIONS, allow immediate follow-up guess up to MAX_GUESSES
  if (session.history.length >= MAX_QUESTIONS) {
    const top = getTopCandidates(session, 1);
    if (top.length) {
      session.status = 'guessing';
      session.pendingGuess = top[0].word;
      return { action: 'guess', guess: top[0].word, confidence: top[0].prob };
    }
    session.status = 'lost';
    return { action: 'give_up' };
  }

  session.status = 'playing';
  const nextQ = getNextQuestion(session);
  if (!nextQ) {
    const top = getTopCandidates(session, 1);
    if (top.length) {
      session.status = 'guessing';
      session.pendingGuess = top[0].word;
      return { action: 'guess', guess: top[0].word, confidence: top[0].prob };
    }
    session.status = 'lost';
    return { action: 'give_up' };
  }
  return { action: 'ask', nextQuestion: nextQ };
}

export function findAnswerDiffs(session, actualWord) {
  if (!actualWord || !actualWord.a) return [];
  const qMap = new Map(session.questions.map(q => [q.id, q]));
  const diffs = [];
  for (const h of session.history) {
    const q = qMap.get(h.qId);
    if (!q) continue;
    const expected = actualWord.a[h.qId];
    if (expected === undefined) continue;
    const gap = Math.abs(h.answer - expected);
    if (gap >= 0.5) {
      diffs.push({
        q,
        userAnswer: h.answer,
        expected,
        gap,
      });
    }
  }
  diffs.sort((a, b) => b.gap - a.gap);
  return diffs;
}

export function calculateMindReaderScore(session) {
  const qCount = session.history.length;
  const won = session.status === 'won';
  const base = won ? 100 : 60;
  const engagementBonus = Math.min(qCount * 5, 100);
  const score = base + engagementBonus;
  const stars = won ? (qCount <= 16 ? 3 : 2) : 1;
  return { score, stars, qCount };
}

/* ---------- Reverse Mode ("내가 맞힐래") Engine ---------- */

function buildCustomQuestionCards(targetWord) {
  const w = String(targetWord.w || '').trim();
  const clean = w.toLowerCase().replace(/[^a-z]/g, '');
  const first = clean[0] || 'a';
  const last = clean[clean.length - 1] || 'a';
  const len = clean.length;
  const isVowelStart = /^[aeiou]/.test(clean);
  const isAM = first >= 'a' && first <= 'm';
  const hasE = clean.includes('e');
  const hasA = clean.includes('a');
  const hasR = clean.includes('r');
  const hasS = clean.includes('s');
  const pos = String(targetWord.pos || '').toLowerCase().split(/[^a-z]+/);
  const isNoun = pos.includes('n');
  const isVerb = pos.includes('v');
  const isAdj = pos.includes('adj');

  const cards = [];
  if (targetWord.en) {
    cards.push({ id: 'x_en', group: '핵심 힌트', en: 'Can you give me the English definition?', ko: '영영풀이 힌트 보기', val: 1, directText: formatDefinition(targetWord.en), yes: formatDefinition(targetWord.en), no: '' });
  }
  if (targetWord.ko) {
    cards.push({ id: 'x_ko', group: '핵심 힌트', en: 'Can you give me the Korean meaning?', ko: '한국어 뜻 힌트 보기', val: 1, directText: `한국어 뜻: ${targetWord.ko}`, yes: `Korean meaning: ${targetWord.ko}`, no: '' });
  }
  cards.push(
    { id: 'x_first', group: '핵심 힌트', en: 'What is the first letter?', ko: '첫 글자 힌트 보기', val: 1, directText: `It starts with the letter "${first.toUpperCase()}" (${len} letters).`, yes: `It starts with "${first.toUpperCase()}".`, no: '' },
    { id: 'x_last', group: '핵심 힌트', en: 'What is the last letter?', ko: '마지막 글자 힌트 보기', val: 1, directText: `It ends with the letter "${last.toUpperCase()}".`, yes: `It ends with "${last.toUpperCase()}".`, no: '' },
    { id: 'x_len5', group: '글자 길이', en: 'Does the word have 5 or more letters?', ko: '5글자 이상인 단어인가요?', val: len >= 5 ? 1 : 0, yes: 'The word has 5 or more letters.', no: 'The word has fewer than 5 letters.' },
    { id: 'x_len7', group: '글자 길이', en: 'Does the word have 7 or more letters?', ko: '7글자 이상인 긴 단어인가요?', val: len >= 7 ? 1 : 0, yes: 'The word has 7 or more letters.', no: 'The word has fewer than 7 letters.' },
    { id: 'x_am', group: '알파벳 범위', en: 'Does it start with a letter from A to M?', ko: 'A부터 M 사이의 글자로 시작하나요?', val: isAM ? 1 : 0, yes: 'It starts with a letter from A to M.', no: 'It starts with a letter from N to Z.' },
    { id: 'x_vowel', group: '알파벳 범위', en: 'Does it start with a vowel (A, E, I, O, U)?', ko: '모음(A, E, I, O, U)으로 시작하나요?', val: isVowelStart ? 1 : 0, yes: 'It starts with a vowel.', no: 'It starts with a consonant.' },
    { id: 'x_has_e', group: '포함된 글자', en: 'Does it have the letter E?', ko: '글자 E가 들어 있나요?', val: hasE ? 1 : 0, yes: 'It contains the letter E.', no: 'It does not contain the letter E.' },
    { id: 'x_has_a', group: '포함된 글자', en: 'Does it have the letter A?', ko: '글자 A가 들어 있나요?', val: hasA ? 1 : 0, yes: 'It contains the letter A.', no: 'It does not contain the letter A.' },
    { id: 'x_has_r', group: '포함된 글자', en: 'Does it have the letter R?', ko: '글자 R이 들어 있나요?', val: hasR ? 1 : 0, yes: 'It contains the letter R.', no: 'It does not contain the letter R.' },
    { id: 'x_has_s', group: '포함된 글자', en: 'Does it have the letter S?', ko: '글자 S가 들어 있나요?', val: hasS ? 1 : 0, yes: 'It contains the letter S.', no: 'It does not contain the letter S.' },
    { id: 'x_pos_n', group: '품사', en: 'Is it a noun (a person, place, or thing)?', ko: '명사(사람, 장소, 사물)인가요?', val: isNoun ? 1 : 0, yes: 'It is a noun.', no: 'It is not a noun.' },
    { id: 'x_pos_v', group: '품사', en: 'Is it a verb (an action word)?', ko: '동사(움직임이나 행동)인가요?', val: isVerb ? 1 : 0, yes: 'It is a verb.', no: 'It is not a verb.' },
    { id: 'x_pos_adj', group: '품사', en: 'Is it an adjective (a describing word)?', ko: '형용사(상태나 성질)인가요?', val: isAdj ? 1 : 0, yes: 'It is an adjective.', no: 'It is not an adjective.' }
  );
  return targetWord.pos ? cards : cards.filter(q => !q.id.startsWith('x_pos_'));
}

export function createReverseSession(knowledge, { categoryGroup = 'all', difficulty = 'easy', seed = 1, customWords = null, targetWordId = null } = {}) {
  const rng = mulberry32(seed);
  const usingCustom = Array.isArray(customWords) && customWords.length > 0;
  let pool;

  if (usingCustom) {
    const kbByWord = new Map(knowledge.words.map(w => [w.w.toLowerCase(), w]));
    pool = customWords.map((cw, idx) => {
      const match = kbByWord.get(String(cw.w || '').trim().toLowerCase());
      if (match && (cw.id === match.id || cw.ko === match.ko)) {
        return { ...match, id: cw.id || match.id, ko: cw.ko || match.ko, en: cw.en || match.en, ex: cw.ex || match.ex, exKo: cw.exKo || match.exKo };
      }
      return {
        id: cw.id || `custom:${idx}:${cw.w}`,
        w: String(cw.w || '').trim(),
        ko: String(cw.ko || '').trim(),
        en: String(cw.en || '').trim(),
        pos: cw.pos || '',
        ex: cw.ex || '',
        exKo: cw.exKo || '',
        cat: 'custom',
        pronoun: 'it',
        article: inferArticle({ w: cw.w }),
        a: null,
      };
    });
  } else {
    const cats = getCategoryList(categoryGroup);
    pool = knowledge.words.filter(w => cats.includes(w.cat));
  }

  let target;
  if (targetWordId) {
    target = pool.find(w => w.id === targetWordId) || pool[Math.floor(rng() * pool.length)];
  } else {
    target = pool[Math.floor(rng() * pool.length)];
  }

  const isKbTarget = Boolean(target && target.a);
  const allQuestions = isKbTarget
    ? knowledge.questions.filter(q => {
        if (usingCustom) return q.for.includes(target.cat);
        const cats = getCategoryList(categoryGroup);
        return q.for.some(c => cats.includes(c));
      })
    : buildCustomQuestionCards(target);

  return {
    mode: 'reverse',
    categoryGroup,
    difficulty, // 'easy' | 'hard'
    seed: hashSeed(seed),
    usingCustom,
    isKbTarget,
    pool,
    target,
    allQuestions,
    asked: [], // [{ q, answerVal, answerLabel, factSentence }]
    wrongGuesses: [],
    status: 'playing', // 'playing' | 'won' | 'gave_up'
  };
}

export function evaluateReverseAnswer(target, q) {
  if (!target.a) {
    // Custom card
    const v = q.val ?? 0;
    return {
      val: v,
      value: v,
      labelEn: q.directText ? 'Hint' : (v >= 0.75 ? 'Yes' : 'No'),
      labelKo: q.directText ? '힌트' : (v >= 0.75 ? '맞아요' : '아니에요'),
      factSentence: q.directText || (v >= 0.75 ? q.yes : q.no),
    };
  }
  const raw = target.a[q.id];
  if (raw === undefined) {
    return { val: 0, value: 0, labelEn: 'Not applicable', labelKo: '다른 분야예요',
      factSentence: 'This question is for a different category.' };
  }
  const v = raw;
  let labelEn = 'No';
  let labelKo = '아니에요';
  if (v >= 0.9) { labelEn = 'Yes'; labelKo = '맞아요'; }
  else if (v >= 0.65) { labelEn = 'Mostly Yes'; labelKo = '대체로 맞아요'; }
  else if (v >= 0.35) { labelEn = 'Sometimes'; labelKo = '때에 따라 달라요'; }
  else if (v >= 0.15) { labelEn = 'Mostly No'; labelKo = '대체로 아니에요'; }

  const factSentence = v === 0.5
    ? `Sometimes: ${formatFactSentence(q, 1, target)}`
    : formatFactSentence(q, v >= 0.5 ? 1 : 0, target);

  return { val: v, value: v, labelEn, labelKo, factSentence };
}

export function getConsistentCandidates(session) {
  if (!session.isKbTarget) {
    // Filter custom pool using asked custom letter/length/pos cards
    return session.pool.filter(w => {
      if (session.wrongGuesses.includes(w.id)) return false;
      const clean = String(w.w || '').toLowerCase().replace(/[^a-z]/g, '');
      for (const item of session.asked) {
        const id = item.q.id;
        const expected = item.answerVal;
        if (id.startsWith('x_pos_') && w.pos && Number(w.pos.toLowerCase().split(/[^a-z]+/).includes(id.slice(6))) !== expected) return false;
        if (id === 'x_len5' && (clean.length >= 5 ? 1 : 0) !== expected) return false;
        if (id === 'x_len7' && (clean.length >= 7 ? 1 : 0) !== expected) return false;
        if (id === 'x_am' && ((clean[0] >= 'a' && clean[0] <= 'm') ? 1 : 0) !== expected) return false;
        if (id === 'x_vowel' && (/^[aeiou]/.test(clean) ? 1 : 0) !== expected) return false;
        if (id === 'x_has_e' && (clean.includes('e') ? 1 : 0) !== expected) return false;
        if (id === 'x_has_a' && (clean.includes('a') ? 1 : 0) !== expected) return false;
        if (id === 'x_has_r' && (clean.includes('r') ? 1 : 0) !== expected) return false;
        if (id === 'x_has_s' && (clean.includes('s') ? 1 : 0) !== expected) return false;
        if (id === 'x_first' && clean[0] !== String(session.target.w).toLowerCase().replace(/[^a-z]/g, '')[0]) return false;
        if (id === 'x_last' && clean[clean.length - 1] !== String(session.target.w).toLowerCase().replace(/[^a-z]/g, '').slice(-1)) return false;
      }
      return true;
    });
  }

  return session.pool.filter(w => {
    if (session.wrongGuesses.includes(w.id)) return false;
    for (const item of session.asked) {
      const qId = item.q.id;
      const wv = w.a?.[qId];
      if (wv !== session.target.a[qId]) return false;
    }
    return true;
  });
}

export function getQuestionGroup(q) {
  if (!q) return '기본';
  if (q.group) return q.group;
  const id = String(q.id || '');
  if (id.startsWith('u')) return '기본';
  if (id.startsWith('a')) return '동물';
  if (id.startsWith('f')) return '음식';
  if (id.startsWith('o')) return '물건';
  if (id.startsWith('p')) return '장소';
  if (id.startsWith('j')) return '직업';
  if (id.startsWith('c')) return '인물';
  return '기타';
}

export function classifyReverseCards(session) {
  const askedIds = new Set(session.asked.map(x => x.q.id));
  const remaining = getConsistentCandidates(session);
  const remCats = new Set(remaining.map(w => w.cat));

  const usefulScored = [];
  const redundant = [];

  for (const q of session.allQuestions) {
    if (askedIds.has(q.id)) continue;
    if (!session.isKbTarget) {
      usefulScored.push({ q, score: 0 });
      continue;
    }
    // Out-of-category check: if none of remaining candidates belong to q.for, it's unnecessary
    const appliesToSome = q.for.some(c => remCats.has(c));
    if (!appliesToSome) {
      redundant.push({ q, reason: '다른 분야 질문' });
      continue;
    }
    // Check if all remaining candidates agree (redundant!) and measure split balance
    let minV = 1;
    let maxV = 0;
    let sumV = 0;
    let covered = 0;
    for (const w of remaining) {
      const raw = w.a?.[q.id];
      const v = raw === undefined ? 0 : raw;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
      sumV += v;
      if (raw !== undefined) covered += 1;
    }
    if (remaining.length > 1 && maxV - minV < 0.25) {
      redundant.push({ q, reason: '이미 답이 정해진 질문' });
    } else {
      const mean = remaining.length ? sumV / remaining.length : 0.5;
      const coverRatio = remaining.length ? covered / remaining.length : 1;
      const balance = 1 - Math.abs(mean - 0.5) * 2; // 1.0 = perfect 50/50 split
      usefulScored.push({ q, score: balance * 0.65 + coverRatio * 0.35 });
    }
  }

  if (session.isKbTarget) {
    usefulScored.sort((a, b) => b.score - a.score);
  }

  return {
    asked: session.asked,
    useful: usefulScored.map(x => x.q),
    redundant,
    remainingCount: remaining.length,
  };
}

export function askReverseQuestion(session, qId) {
  const q = session.allQuestions.find(x => x.id === qId);
  if (!q) return null;
  if (session.asked.some(x => x.q.id === qId)) return null;
  const res = evaluateReverseAnswer(session.target, q);
  const entry = {
    q,
    answerVal: res.val,
    labelEn: res.labelEn,
    labelKo: res.labelKo,
    factSentence: res.factSentence,
  };
  session.asked.push(entry);
  return entry;
}

export function getReverseChoices(session) {
  // Always include the secret target in the selectable list!
  const consistent = getConsistentCandidates(session);
  const hasTarget = consistent.some(w => w.id === session.target.id);
  const list = hasTarget ? consistent.slice() : [session.target, ...consistent];
  // Sort alphabetically for clean scanning
  list.sort((a, b) => a.w.localeCompare(b.w));
  return list;
}

function normalizeGuessText(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ');
}

export function submitReverseGuess(session, input) {
  const norm = normalizeGuessText(input);
  const targetNorm = normalizeGuessText(session.target.w);
  const isRight = norm === targetNorm || input === session.target.id;
  if (isRight) {
    session.status = 'won';
    return { correct: true, target: session.target, ...calculateReverseScore(session) };
  }
  const matched = session.pool.find(w => w.id === input || normalizeGuessText(w.w) === norm);
  const wrongKey = matched ? matched.id : `raw:${norm || String(input)}`;
  if (!session.wrongGuesses.includes(wrongKey)) {
    session.wrongGuesses.push(wrongKey);
  }
  return { correct: false, guessedWord: matched || { w: input } };
}

export function calculateReverseScore(session) {
  if (session.status !== 'won') return { score: 0, stars: 0 };
  const qUsed = session.asked.length;
  const wrongPenalty = session.wrongGuesses.length * 40;
  const diffBonus = session.difficulty === 'hard' ? 120 : 0;
  const score = Math.max(40, 300 - qUsed * 18 - wrongPenalty + diffBonus);
  const stars = qUsed <= 6 && session.wrongGuesses.length === 0 ? 3
    : qUsed <= 11 && session.wrongGuesses.length <= 1 ? 2 : 1;
  return { score, stars };
}

/* ---------- Word Conflict Filter & Custom Word Parser / Codec ---------- */

export function filterSafeWordSet(words) {
  const out = [];
  const seenKo = new Set();
  const seenEn = new Set();
  for (const item of words || []) {
    const w = String(item.w || '').trim().toLowerCase();
    const ko = String(item.ko || '').trim().toLowerCase();
    const en = String(item.en || '').trim().toLowerCase();
    if (!w) continue;
    if (ko && seenKo.has(ko)) continue;
    if (en && seenEn.has(en)) continue;
    // Prevent one word being a substring of another in the same round
    const hasSub = out.some(prev => {
      const pw = prev.w.toLowerCase();
      return pw === w || pw.includes(w) || w.includes(pw);
    });
    if (hasSub) continue;
    if (ko) seenKo.add(ko);
    if (en) seenEn.add(en);
    out.push(item);
  }
  return out;
}

export const CUSTOM_MAX_WORDS = 60;
export const CUSTOM_MAX_HASH_LEN = 6000;

function sanitizePlain(str, maxLen) {
  return String(str || '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function parseCustomWords(rawText) {
  const lines = String(rawText || '').split(/\r?\n/);
  const valid = [];
  const errors = [];
  const seen = new Set();

  lines.forEach((rawLine, idx) => {
    const lineNum = idx + 1;
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    // Support Tab (Excel paste) or Comma separation
    let parts;
    if (trimmed.includes('\t')) {
      parts = trimmed.split('\t').map(s => s.trim());
    } else {
      const firstComma = trimmed.indexOf(',');
      if (firstComma === -1) {
        parts = [trimmed];
      } else {
        const wPart = trimmed.slice(0, firstComma).trim();
        const rest = trimmed.slice(firstComma + 1);
        const secondComma = rest.indexOf(',');
        if (secondComma === -1) {
          parts = [wPart, rest.trim()];
        } else {
          parts = [wPart, rest.slice(0, secondComma).trim(), rest.slice(secondComma + 1).trim()];
        }
      }
    }

    const rawWord = String(parts[0] || '').trim();
    const w = sanitizePlain(rawWord, 32);
    const ko = sanitizePlain(parts[1] || '', 60);
    const en = sanitizePlain(parts[2] || '', 160);

    if (!rawWord || rawWord.length > 32 || /[<>]/.test(rawWord) || !w || !/^[a-zA-Z][a-zA-Z0-9 '\-]{1,31}$/.test(w)) {
      errors.push({ line: lineNum, raw: trimmed.slice(0, 60), reason: '영어 단어가 올바르지 않아요 (영문자 2~32자).' });
      return;
    }
    if (!ko) {
      errors.push({ line: lineNum, raw: trimmed.slice(0, 60), reason: '한국어 뜻이 빠져 있어요 (단어, 뜻 형식으로 적어 주세요).' });
      return;
    }
    const key = w.toLowerCase();
    if (seen.has(key)) {
      errors.push({ line: lineNum, raw: trimmed.slice(0, 60), reason: '이미 위에 같은 단어가 있어요.' });
      return;
    }
    if (valid.some(prev => filterSafeWordSet([prev, { w, ko, en }]).length < 2)) {
      errors.push({ line: lineNum, raw: trimmed.slice(0, 60), reason: '앞선 단어와 뜻이나 풀이가 같거나 한 단어가 다른 단어에 들어 있어요.' });
      return;
    }
    if (valid.length >= CUSTOM_MAX_WORDS) {
      errors.push({ line: lineNum, raw: trimmed.slice(0, 60), reason: `최대 ${CUSTOM_MAX_WORDS}개까지만 넣을 수 있어요.` });
      return;
    }
    seen.add(key);
    valid.push({
      id: `u:${key.replace(/\s+/g, '_')}`,
      w,
      ko,
      en,
      pos: '',
    });
  });

  return { words: valid, valid, errors };
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = typeof btoa === 'function'
    ? btoa(bin)
    : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  if (typeof atob === 'function') {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

export function encodeCustomWords(words, title = '') {
  const safeTitle = sanitizePlain(title, 40);
  const rows = (words || []).slice(0, CUSTOM_MAX_WORDS).map(item => [
    sanitizePlain(item.w, 32),
    sanitizePlain(item.ko, 60),
    sanitizePlain(item.en || '', 160),
  ]);
  if (!rows.length) {
    return { ok: false, error: '공유할 단어가 없어요.' };
  }
  const payload = JSON.stringify({ t: safeTitle, w: rows });
  const bytes = new TextEncoder().encode(payload);
  const encoded = toBase64Url(bytes);
  if (encoded.length > CUSTOM_MAX_HASH_LEN) {
    return { ok: false, error: '공유 링크가 너무 길어요. 단어 수나 풀이를 조금 줄여 주세요.' };
  }
  return { ok: true, encoded };
}

export function decodeCustomWords(encoded) {
  if (!encoded || typeof encoded !== 'string') return { ok: false, error: '링크 자료가 비어 있어요.' };
  if (encoded.length > CUSTOM_MAX_HASH_LEN) return { ok: false, error: '링크가 허용 길이를 넘었어요.' };
  try {
    const bytes = fromBase64Url(encoded);
    const text = new TextDecoder().decode(bytes);
    const obj = JSON.parse(text);
    if (!obj || !Array.isArray(obj.w)) return { ok: false, error: '올바른 단어 링크가 아니에요.' };
    const title = sanitizePlain(obj.t || '', 40);
    const lines = obj.w.slice(0, CUSTOM_MAX_WORDS).map(r => {
      if (!Array.isArray(r)) return '';
      return [sanitizePlain(r[0], 32), sanitizePlain(r[1], 60), sanitizePlain(r[2] || '', 160)].join('\t');
    }).join('\n');
    const parsed = parseCustomWords(lines);
    if (!parsed.words.length) return { ok: false, error: '유효한 단어가 없어요.' };
    return { ok: true, title, words: parsed.words };
  } catch {
    return { ok: false, error: '링크를 읽지 못했어요. 주소가 잘렸는지 확인해 주세요.' };
  }
}
