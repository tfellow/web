// 첫 페이지 앱 카드의 자료 수를 세어 myeverse/stats.json 에 저장해요.
//   node myeverse/tools/count-content.mjs             오늘 기록을 만들거나 고쳐요
//   node myeverse/tools/count-content.mjs --backfill  git 기록으로 지난 14일의 파일 자료 수를 채워요
// 숫자가 바뀐 날만 기록해요. 지문·문제 내용은 저장하지 않아요.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'myeverse/stats.json');
const KEEP_DAYS = 60;
const SB_URL = 'https://jkxdhyvnrvsiokbbbjtu.supabase.co';
const SB_KEY = 'sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF';   // 공개용 키

const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
const reader = ref => file => ref ? git('show', `${ref}:${file}`) : fs.readFileSync(path.join(ROOT, file), 'utf8');
function run(code, name) {
  const w = {}; w.window = w;
  vm.createContext(w);
  vm.runInContext(code, w);
  return vm.runInContext(name, w);
}
const sum = (list, f) => list.reduce((n, x) => n + f(x), 0);

// 앱마다 따로 세요. 하나가 실패해도 나머지는 남겨요.
const COUNTERS = {
  'reading-passport': r => ({ books: run(r('app/books.js'), 'BOOKS').length }),
  'knowledge-passport': r => ({ texts: run(r('reading2/app/books.js'), 'BOOKS').length }),
  'reading-metro': r => {
    const open = run(r('metro/catalog.js'), 'METRO').lines.filter(l => l.status === 'open');
    return { lines: open.length, stations: sum(open, l => l.stations.length), questions: sum(open, l => sum(l.stations, s => s.quizCount || 0)) };
  },
  'vocab-test': r => ({ items: JSON.parse(r('vocab/data/bank.json')).words.length * 2 }),
  'grammar-test': r => ({ items: run(r('grammar2/data/test_bank.js'), 'MG2_BANK').length }),
  'korean-vocab-test': r => ({ items: run(`${r('korvocab/bank.js')}\n${r('korvocab/items.js')}`, 'pool').length }),
  // 2·3학년 교과서 단어장 (1학년과 Word Master 는 서버에서 세요). 뜻이 여러 줄인 단어는 한 번만
  'word-forest': r => ({ words: sum([2, 3], g => new Set(JSON.parse(r(`danuhsup/source/src/data/g${g}-park.json`)).map(w => `${w.l}-${w.n}`)).size) }),
  // 뜻이 여러 줄인 단어는 한 번만 세요 (같은 단원·번호)
  'word-arcade': r => ({ words: sum([1, 2, 3], g => new Set(JSON.parse(r(`wordarcade/data/g${g}.json`)).words.map(w => `${w.l}-${w.n}`)).size) }),
  'voyage': r => ({ words: JSON.parse(r('voyage/data/words.json')).words.length }),
  'word-quest': r => ({ words: JSON.parse(r('wordquest/data/words.json')).filter(w => w.id.split(':').length === 3).length }),
  'sentence-gym': r => {
    // sentence/core.js 의 SG.load 와 같은 기준 (제목·두 단어 이하 문장은 빼요)
    const skip = new Set(['제목', '부제', '소제목', '날짜']);
    let n = sum(Object.values(run(r('sentence/data/grammar.js'), 'SG_GRAMMAR')), u => u.s.length);
    for (const g of [1, 2]) for (let u = 1; u <= 8; u++) {
      const d = run(`var L; function lessonLoaded(g, u, x) { L = x; }\n${r(`textbook/data/${g}-${u}.js`)}`, 'L');
      n += (d.sentences || []).filter(s => !skip.has(s.tag) && s.en.trim().split(/\s+/).length >= 3).length + (d.context || []).length;
    }
    return { sentences: n };
  },
  'computer-exam': r => ({ units: JSON.parse(r('computerexam/data/units.json')).length, questions: JSON.parse(r('computerexam/data/questions.json')).length }),
  'history-exam': r => { const n = JSON.parse(r('historyexam/data/stats.json')).papers.length; return { papers: n, questions: n * 50 }; },
  'history': r => ({ rooms: sum(run(r('history/catalog.js'), 'MUSEUM').halls, h => h.rooms.filter(x => x.open).length) }),
  'quiz-show': r => {
    const m = r('quizshow/index.html').match(/const WORKS_DATA = (\[.*\]);?\s*$/m);
    const works = JSON.parse(m[1]);
    return { works: works.length, questions: sum(works, w => w.questions.length) };
  },
  'quiz-queens': r => ({ questions: run(r('quiz/questions.js'), 'DEFAULT_QUESTIONS').length }),
  'basic-steps': r => {
    // 연습·퀴즈 문항 + 2단계 낱말로 만드는 문항(낱말마다 1개로 셈)
    const units = run(r('steps/content.js'), 'BL_CONTENT').stages.filter(s => s.ready).flatMap(s => s.units);
    return { units: units.length, questions: sum(units, u => (u.practice || []).length + (u.quiz || []).length + (u.sent || []).length + (u.words || []).length) };
  },
  'xray': r => {
    // 단원별 연습 + 퀴즈 풀 문항 (units-1.js … units-8.js)
    const w = {}; w.window = w;
    const ctx = vm.createContext(w);
    for (let i = 1; i <= 8; i++) { try { vm.runInContext(r(`xray/units-${i}.js`), ctx); } catch (e) { /* 아직 없는 파일 */ } }
    const units = w.SX_UNITS || [];
    return { units: units.length, questions: sum(units, u => (u.practice || []).length + (u.quiz || []).length) };
  }
,
  'grammar2': r => {
    // 단원 목록(data/index.js) + 단원별 기본·응용·도전 문제 (data/u/단원ID.json)
    const units = run(r('grammar2/data/index.js'), 'MG2_UNITS');
    return { units: units.length, questions: sum(units, u => { const q = JSON.parse(r(`grammar2/data/u/${u.id}.json`)).questions || {}; return sum(Object.values(q), a => a.length); }) };
  },
  'pattern': r => {
    // 문장 틀 + 의사소통 표현 (data/index.js), 하나마다 배열·빈칸·한→영·조건 영작 4문항
    const idx = run(r('pattern/data/index.js'), 'PW_INDEX');
    return { frames: idx.frames.length, expressions: idx.comm.length, questions: (idx.frames.length + idx.comm.length) * 4 };
  },
  'listening': r => {
    // 직접 만든 듣기 문항 (긴 담화는 물음 두 개로 셈). 기출은 넣지 않아요
    const items = ['m1', 'm2', 'm3', 'h1', 'h2', 'h3'].flatMap(lv => JSON.parse(r(`listening/data/${lv}.json`)));
    return { questions: sum(items, i => i.qs ? i.qs.length : 1) };
  },
  'story': r => {
    // 이야기 파일마다 결말 장면을 세요 (새 이야기를 넣으면 목록에 더해요)
    const D = ['fourth', 'thief', 'jo', 'necklace', 'mermaid', 'anne', 'phantom', 'pride', 'daddy', 'garden', 'eyre'].map(id => JSON.parse(r(`story/data/${id}.json`)));
    return { stories: D.length, endings: sum(D, d => Object.values(d.scenes).filter(x => x.end).length) };
  },
  'puzzle-lab': r => {
    // 문제는 그때그때 만들어요. 퍼즐 종류(index.html의 types/*.js) + 영어 낱말 퍼즐 단어장(data/words.js)
    const types = (r('puzzle/index.html').match(/src="types\/[a-z_]+\.js/g) || []).length;
    const bank = run('var PZ = {}; ' + ['quiz', 'wit', 'wordbank'].map(f => r('puzzle/data/' + f + '.js')).join(';'), 'PZ.bank');
    const items = Object.values(bank).reduce((n, list) => n + list.length, 0);
    return { types, words: run('var PZ = {}; ' + r('puzzle/data/words.js'), 'PZ.words').length, items };
  }
};

function countFiles(ref) {
  const out = {};
  for (const [app, f] of Object.entries(COUNTERS)) {
    try { out[app] = f(reader(ref)); }
    catch (e) { if (!ref) console.warn(`세지 못함: ${app} — ${e.message}`); }
  }
  return out;
}
async function countDb() {
  try {
    const res = await fetch(`${SB_URL}/rest/v1/rpc/mv_content_counts`, {
      method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(20000)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) { console.warn(`DB 자료 수를 받지 못함 (이전 숫자를 써요): ${e.message}`); return {}; }
}
function merge(base, files, db) {
  const out = {};
  for (const app of new Set([...Object.keys(base), ...Object.keys(files), ...Object.keys(db)])) {
    const v = { ...base[app], ...files[app] };
    for (const [k, n] of Object.entries(db[app] || {})) {
      if (!Number.isInteger(n)) continue;
      v[k] = n;
    }
    out[app] = v;
  }
  return out;
}

const kst = t => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
const now = Date.now(), today = kst(now);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const stats = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { history: [] };
let history = stats.history;

if (process.argv.includes('--backfill')) {
  const old = [];
  for (let d = 14; d >= 1; d--) {
    const day = kst(now - d * 864e5);
    if (history.some(h => h.date <= day)) continue;
    const ref = git('rev-list', '-1', `--before=${day}T23:59:59+09:00`, 'HEAD').trim();
    if (!ref) continue;
    const apps = countFiles(ref);
    if (!old.length || !same(old.at(-1).apps, apps)) old.push({ date: day, apps });
  }
  history = [...old, ...history];
}

const last = history.filter(h => h.date !== today).at(-1);
const apps = merge(history.at(-1)?.apps || {}, countFiles(), await countDb());
if (last && same(last.apps, apps)) history = history.filter(h => h.date !== today);
else history = [...history.filter(h => h.date !== today), { date: today, apps }];

// 오래된 기록 정리: 기준일 직전 값 하나는 남겨요
const cut = kst(now - KEEP_DAYS * 864e5);
const before = history.filter(h => h.date < cut);
history = [...before.slice(-1), ...history.filter(h => h.date >= cut)];

const text = '{"history":[\n' + history.map(h => JSON.stringify(h)).join(',\n') + '\n]}\n';
if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text) { fs.writeFileSync(OUT, text); console.log('stats.json 저장'); }
else console.log('바뀐 숫자 없음');
