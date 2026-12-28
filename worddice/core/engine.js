/* MY Word Dice — 순수 게임 엔진 (DOM 의존 없음, 로그인·독립 버전 공통)
 * - 씨앗(seed) 기반 결정적 난수 + 한국 시간(KST) 오늘의 판 씨앗
 * - 단어장 우선 심기 + 영어 빈도 주사위 채우기 + 욕설 길 차단 + 트라이(Trie) 풀이기
 * - 4×4 / 5×5, Qu 한 면, 점수·별점, 충돌 단어 필터, 내 단어 파서 및 공유 링크 코덱
 */

export const MAX_CUSTOM_WORDS = 60;
export const MAX_SHARE_HASH_LEN = 8000;

/** 4×4용 자체 설계 주사위 16개 (영어 빈도 + 충분한 모음, 6면씩) */
export const DICE_4X4 = [
  ['e', 'a', 'r', 's', 't', 'n'],
  ['e', 'i', 'o', 'l', 'd', 'r'],
  ['a', 'e', 'i', 'n', 's', 't'],
  ['o', 'u', 'e', 'r', 'l', 'm'],
  ['a', 'o', 'i', 'c', 'p', 't'],
  ['e', 'a', 'h', 'n', 'd', 's'],
  ['i', 'e', 'u', 'g', 'b', 'r'],
  ['a', 'e', 'o', 'w', 'f', 'l'],
  ['e', 'i', 's', 'c', 'm', 'p'],
  ['a', 'o', 'r', 't', 'h', 'y'],
  ['e', 'u', 'n', 'd', 'k', 'v'],
  ['i', 'a', 'l', 's', 'p', 'b'],
  ['o', 'e', 't', 'r', 'g', 'c'],
  ['a', 'e', 'n', 'm', 'h', 'f'],
  ['i', 'o', 'd', 'w', 'y', 'qu'],
  ['e', 'a', 's', 'r', 'j', 'x'],
];

/** 5×5용 자체 설계 주사위 25개 (영어 빈도 + 충분한 모음, 6면씩) */
export const DICE_5X5 = [
  ...DICE_4X4,
  ['e', 'a', 'o', 'n', 'r', 's'],
  ['i', 'e', 't', 'l', 'd', 'c'],
  ['a', 'u', 'h', 'm', 'p', 'r'],
  ['o', 'e', 'i', 's', 't', 'n'],
  ['a', 'e', 'b', 'g', 'l', 'f'],
  ['i', 'o', 'r', 'd', 'w', 'y'],
  ['e', 'a', 'c', 'm', 'n', 't'],
  ['u', 'e', 'o', 'p', 'v', 'k'],
  ['a', 'i', 's', 'r', 'h', 'z'],
];

/** 욕설 차단 시 안전하게 대체할 고빈도 글자 */
const SAFE_SWAP_FACES = ['e', 't', 'a', 'o', 'i', 'n', 'r', 'l', 'm', 'p', 'd', 'b'];

/** 사전 단어 밀도 보강용 고빈도 연결 글자 */
const BOOST_LETTERS = ['e', 's', 'a', 'r', 't', 'i', 'n', 'o', 'd', 'l'];

/** 글자별 영어 단어 연결 친화도 (0..25: a..z, 26: qu) */
const FACE_FRIENDLY = new Int8Array([
  2, 0, 1, 1, 2, 0, 0, 1, 2, -2, -2, 1, 1,
  2, 2, 1, -2, 2, 2, 2, 1, -2, 0, -2, 0, -2, -2,
]);

/** 인코딩된 3~5글자 차단 목록 (역순 + 시저 +1) */
const _OBF_BLOCK = [
  'ttb', 'nvd', 'hbg', 'ldg', 'lvg', 'dvg', 'qbg', 'fpi', 'lll', 'tzl',
  'hjo', 'yft', 'uju', 'qpx', 'yyy', 'lje', 'lpl',
  'tvob', 'ftsb', 'idjc', 'cppc', 'iduc', 'ujmd', 'ldpd', 'oppd', 'qbsd', 'tnvd',
  'uovd', 'onbe', 'ldje', 'flze', 'hhbg', 'thbg', 'ldvg', 'lpph', 'tfpi', 'aajk',
  'fljl', 'iufn', 'gmjn', 'jabo', 'bhjo', 'hhjo', 'fevo', 'ttjq', 'ospq', 'fqbs',
  'ubit', 'ujit', 'uvmt', 'djqt', 'vgut', 'upiu', 'tuju', 'esvu', 'ubxu', 'lobx',
  'idujc', 'sfopc', 'tcppc', 'lojid', 'tldpd', 'tuovd', 'tldje', 'pemje', 'tldvg', 'zospi',
  'tfevo', 'tjofq', 'pospq', 'ldjsq', 'zttvq', 'efqbs', 'tfqbs', 'ofnft', 'tujit', 'loblt',
  'tuvmt', 'nsfqt', 'zuuju', 'bwmvw', 'fspix',
];

function decodeObf(s) {
  let out = '';
  for (let i = s.length - 1; i >= 0; i--) {
    const c = s.charCodeAt(i) - 97;
    out += String.fromCharCode(97 + ((c + 25) % 26));
  }
  return out;
}

let _cachedBlockedSet = null;
let _cachedBlockedTrie = null;

export function getBlockedSet() {
  if (!_cachedBlockedSet) {
    _cachedBlockedSet = new Set(_OBF_BLOCK.map(decodeObf));
  }
  return _cachedBlockedSet;
}

export function getBlockedTrie() {
  if (!_cachedBlockedTrie) {
    _cachedBlockedTrie = buildTrie(Array.from(getBlockedSet()));
  }
  return _cachedBlockedTrie;
}

/** 문자열에 차단 단어가 부분 문자열로 포함되는지 확인 (트라이 기반 무할당 탐색) */
export function containsBlockedWord(word) {
  const w = typeof word === 'string' ? word.toLowerCase() : String(word || '').toLowerCase();
  const len = w.length;
  if (len < 3) return false;
  const { children, wordId } = getBlockedTrie();
  for (let i = 0; i <= len - 3; i++) {
    let node = 0;
    const maxJ = len < i + 5 ? len : i + 5;
    for (let j = i; j < maxJ; j++) {
      const c = w.charCodeAt(j) - 97;
      if (c < 0 || c >= 26) break;
      node = children[node * 26 + c];
      if (node === 0) break;
      if (wordId[node] !== -1) return true;
    }
  }
  return false;
}

/* ==================== 씨앗 난수 & KST 날짜 ==================== */

export function hashSeed(seed) {
  const str = String(seed ?? 'worddice');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 0x9e3779b9;
}

export function createRng(seed) {
  let a = typeof seed === 'number' ? (seed >>> 0) || 1 : hashSeed(seed);
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** 한국 시간(UTC+9) 기준 YYYY-MM-DD 반환 */
export function todayKstDate(now = new Date()) {
  const kstMs = now.getTime() + 9 * 3600 * 1000;
  const d = new Date(kstMs);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function kstDate(at) {
  const date = new Date(at);
  return at && Number.isFinite(date.getTime()) ? todayKstDate(date) : '';
}

// UTC 날짜 단위로 조회하는 API에서도 한국 자정부터 빠짐없이 가져온다.
export function statsRange({ from, to }) {
  return { from: from ? new Date(from + 'T00:00:00+09:00').toISOString().slice(0, 10) : '', to };
}

export function inKstRange(at, { from, to }) {
  const day = kstDate(at);
  return Boolean(day && (!from || day >= from) && (!to || day <= to));
}

export function sessionCredit(result, practice) {
  return practice ? { mode: 'retry', score: 0 } : { mode: result.mode, score: result.score };
}

export function dailySeed(scopeKey = 'default', size = 4, dateStr = todayKstDate()) {
  return `daily:${dateStr}:${size}:${scopeKey}`;
}

/* ==================== 글자 / Qu 처리 & 격자 인접 ==================== */

/** 단어를 주사위 면 토큰 배열로 변환 ('qu'는 한 면, 단독 'q'는 불가 -> null) */
export function wordToFaces(word) {
  const w = String(word || '').toLowerCase();
  if (!/^[a-z]{3,16}$/.test(w)) return null;
  const faces = [];
  for (let i = 0; i < w.length; i++) {
    if (w[i] === 'q') {
      if (w[i + 1] === 'u') {
        faces.push('qu');
        i++;
      } else {
        return null;
      }
    } else {
      faces.push(w[i]);
    }
  }
  return faces;
}

export function faceDisplay(face) {
  if (!face) return '';
  return face === 'qu' ? 'Qu' : face.toUpperCase();
}

export function faceToCode(face) {
  return face === 'qu' ? 26 : face.charCodeAt(0) - 97;
}

const _adjCache = new Map();

export function getNeighbors(size) {
  if (_adjCache.has(size)) return _adjCache.get(size);
  const adj = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const list = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            list.push(nr * size + nc);
          }
        }
      }
      adj.push(list);
    }
  }
  _adjCache.set(size, adj);
  return adj;
}

export function areAdjacent(size, a, b) {
  if (a === b || a < 0 || b < 0 || a >= size * size || b >= size * size) return false;
  const ra = Math.floor(a / size), ca = a % size;
  const rb = Math.floor(b / size), cb = b % size;
  return Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1;
}

export function isValidPath(grid, size, path) {
  if (!Array.isArray(path) || path.length === 0) return false;
  const seen = new Set();
  for (let i = 0; i < path.length; i++) {
    const idx = path[i];
    if (!Number.isInteger(idx) || idx < 0 || idx >= size * size) return false;
    if (seen.has(idx)) return false;
    seen.add(idx);
    if (i > 0 && !areAdjacent(size, path[i - 1], idx)) return false;
  }
  return true;
}

export function pathToWord(grid, path) {
  let out = '';
  for (let i = 0; i < path.length; i++) out += grid[path[i]];
  return out;
}

/** 90도 시계 방향 회전 시 원래 인덱스 -> 새 화면 인덱스 매핑 */
export function rotateIndex(size, idx, turns = 0) {
  const t = ((turns % 4) + 4) % 4;
  let r = Math.floor(idx / size), c = idx % size;
  for (let i = 0; i < t; i++) {
    const nr = c;
    const nc = size - 1 - r;
    r = nr;
    c = nc;
  }
  return r * size + c;
}

export function coordLabel(size, idx) {
  const r = Math.floor(idx / size);
  const c = idx % size;
  return `${String.fromCharCode(65 + c)}${r + 1}`;
}

/* ==================== 고속 트라이(Flat Int32Array Trie) ==================== */

export function buildTrie(words, excludeBlocked = false) {
  const blocked = excludeBlocked ? getBlockedSet() : null;
  let cap = Math.max(1024, Math.min(200000, words.length * 4));
  let children = new Int32Array(cap * 26);
  let wordId = new Int32Array(cap);
  wordId.fill(-1);
  let nodeCount = 1;
  const wordList = [];

  function grow() {
    const nextCap = cap * 2;
    const nextChildren = new Int32Array(nextCap * 26);
    nextChildren.set(children);
    const nextWordId = new Int32Array(nextCap);
    nextWordId.fill(-1);
    nextWordId.set(wordId);
    children = nextChildren;
    wordId = nextWordId;
    cap = nextCap;
  }

  for (let i = 0; i < words.length; i++) {
    const raw = words[i];
    const w = typeof raw === 'string' ? raw.toLowerCase() : String(raw?.w || '').toLowerCase();
    if (w.length < 3 || !/^[a-z]+$/.test(w)) continue;
    if (blocked && blocked.has(w)) continue;
    let node = 0;
    for (let j = 0; j < w.length; j++) {
      const ch = w.charCodeAt(j) - 97;
      const offset = node * 26 + ch;
      let next = children[offset];
      if (next === 0) {
        if (nodeCount >= cap) grow();
        next = nodeCount++;
        children[offset] = next;
      }
      node = next;
    }
    if (wordId[node] === -1) {
      wordId[node] = wordList.length;
      wordList.push(w);
    }
  }

  return {
    children: children.subarray(0, nodeCount * 26),
    wordId: wordId.subarray(0, nodeCount),
    words: wordList,
    nodeCount,
  };
}

/** 트라이 기반 고속 판 풀이기: Map<word, path[]> 반환 */
export function solveBoard(grid, size, trie) {
  const adj = getNeighbors(size);
  const { children, wordId, words } = trie;
  const total = size * size;
  const codes = new Uint8Array(total);
  for (let i = 0; i < total; i++) codes[i] = faceToCode(grid[i]);

  const found = new Uint8Array(words.length);
  const results = new Map();
  const stack = new Int32Array(total);

  function dfs(cell, node, depth, mask) {
    const code = codes[cell];
    let next;
    if (code === 26) {
      const qNode = children[node * 26 + 16];
      if (qNode === 0) return;
      next = children[qNode * 26 + 20];
    } else {
      next = children[node * 26 + code];
    }
    if (next === 0) return;

    stack[depth] = cell;
    const wid = wordId[next];
    if (wid !== -1 && found[wid] === 0) {
      found[wid] = 1;
      const p = new Array(depth + 1);
      for (let k = 0; k <= depth; k++) p[k] = stack[k];
      results.set(words[wid], p);
    }

    const nextMask = mask | (1 << cell);
    const nbrs = adj[cell];
    for (let i = 0; i < nbrs.length; i++) {
      const nb = nbrs[i];
      if ((nextMask & (1 << nb)) === 0) {
        dfs(nb, next, depth + 1, nextMask);
      }
    }
  }

  for (let i = 0; i < total; i++) {
    dfs(i, 0, 0, 0);
  }
  return results;
}

/** 판 위에 차단 단어(3~5글자 욕설) 길이 하나라도 있으면 첫 경로를 반환, 없으면 null */
export function findFirstBlockedPath(grid, size, blockedTrie = getBlockedTrie()) {
  const adj = getNeighbors(size);
  const { children, wordId } = blockedTrie;
  const total = size * size;
  const codes = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    codes[i] = grid[i] ? faceToCode(grid[i]) : 255;
  }

  const stack = new Int32Array(6);
  let hit = null;

  function dfs(cell, node, depth, mask) {
    if (hit) return;
    const code = codes[cell];
    if (code === 255) return;
    let next;
    if (code === 26) {
      const qNode = children[node * 26 + 16];
      if (qNode === 0) return;
      next = children[qNode * 26 + 20];
    } else {
      next = children[node * 26 + code];
    }
    if (next === 0) return;

    stack[depth] = cell;
    if (wordId[next] !== -1) {
      hit = Array.from(stack.subarray(0, depth + 1));
      return;
    }
    if (depth >= 4) return; // 차단 목록은 최대 5글자

    const nextMask = mask | (1 << cell);
    const nbrs = adj[cell];
    for (let i = 0; i < nbrs.length; i++) {
      const nb = nbrs[i];
      if ((nextMask & (1 << nb)) === 0) {
        dfs(nb, next, depth + 1, nextMask);
        if (hit) return;
      }
    }
  }

  for (let i = 0; i < total && !hit; i++) {
    dfs(i, 0, 0, 0);
  }
  return hit;
}

/** 검증용 느린 기준 풀이기: 단어 목록을 하나씩 백트래킹으로 직접 탐색 (트라이 독립 구현) */
export function solveBoardBrute(grid, size, wordArray) {
  const adj = getNeighbors(size);
  const total = size * size;
  const byFirst = new Map();
  for (let i = 0; i < total; i++) {
    const f = grid[i];
    if (!byFirst.has(f)) byFirst.set(f, []);
    byFirst.get(f).push(i);
  }
  const results = new Map();

  function matchWord(faces) {
    const starts = byFirst.get(faces[0]);
    if (!starts) return null;
    const path = new Array(faces.length);
    const used = new Uint8Array(total);

    function step(cell, pos) {
      path[pos] = cell;
      if (pos === faces.length - 1) return true;
      used[cell] = 1;
      const want = faces[pos + 1];
      const nbrs = adj[cell];
      for (let i = 0; i < nbrs.length; i++) {
        const nb = nbrs[i];
        if (!used[nb] && grid[nb] === want) {
          if (step(nb, pos + 1)) {
            used[cell] = 0;
            return true;
          }
        }
      }
      used[cell] = 0;
      return false;
    }

    for (let i = 0; i < starts.length; i++) {
      if (step(starts[i], 0)) return path.slice();
    }
    return null;
  }

  for (let i = 0; i < wordArray.length; i++) {
    const w = wordArray[i];
    if (w.length < 3 || results.has(w)) continue;
    const faces = wordToFaces(w);
    if (!faces || faces.length > total) continue;
    const p = matchWord(faces);
    if (p) results.set(w, p);
  }
  return results;
}

/** 키보드 입력 접두사에 맞는 유효 경로 찾기 (실시간 하이라이트용) */
export function findPathForTyped(grid, size, typed) {
  const raw = String(typed || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!raw) return [];
  const adj = getNeighbors(size);
  const total = size * size;
  const path = [];
  const used = new Uint8Array(total);

  function dfs(cell, pos) {
    const face = grid[cell];
    let advance = 0;
    if (face === 'qu') {
      if (raw[pos] === 'q' && (pos + 1 === raw.length || raw[pos + 1] === 'u')) {
        advance = pos + 1 === raw.length ? 1 : 2;
      } else {
        return false;
      }
    } else if (raw[pos] === face) {
      advance = 1;
    } else {
      return false;
    }

    path.push(cell);
    const nextPos = pos + advance;
    if (nextPos >= raw.length) return true;

    used[cell] = 1;
    const nbrs = adj[cell];
    for (let i = 0; i < nbrs.length; i++) {
      const nb = nbrs[i];
      if (!used[nb] && dfs(nb, nextPos)) {
        used[cell] = 0;
        return true;
      }
    }
    used[cell] = 0;
    path.pop();
    return false;
  }

  for (let i = 0; i < total; i++) {
    path.length = 0;
    if (dfs(i, 0)) return path.slice();
  }
  return [];
}

/* ==================== 단어장 정제 & 충돌 방지 ==================== */

export function formatEnClue(en) {
  if (!en) return '';
  return String(en).replace(/~/g, '____').trim();
}

function normClue(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** 한 판에 함께 들어가면 안 되는 단어(같은 뜻, 같은 영영풀이, 포함 관계) 제거 */
export function filterConflictFreeVocab(words) {
  const out = [];
  const seenW = new Set();
  const seenKo = new Set();
  const seenEn = new Set();

  for (const item of words) {
    if (!item || !item.w) continue;
    const w = String(item.w).toLowerCase().trim();
    if (w.length < 3 || w.length > 12 || !/^[a-z]+$/.test(w)) continue;
    if (seenW.has(w)) continue;
    if (containsBlockedWord(w)) continue;
    if (!wordToFaces(w)) continue;

    const koKey = normClue(item.ko);
    const enKey = normClue(item.en);
    if (koKey && seenKo.has(koKey)) continue;
    if (enKey && seenEn.has(enKey)) continue;

    let subConflict = false;
    for (let i = 0; i < out.length; i++) {
      const ow = out[i].w;
      if (ow.includes(w) || w.includes(ow)) {
        subConflict = true;
        break;
      }
    }
    if (subConflict) continue;

    seenW.add(w);
    if (koKey) seenKo.add(koKey);
    if (enKey) seenEn.add(enKey);
    out.push({ ...item, w });
  }
  return out;
}

function parseCleanEntry(item, w, isPrio) {
  const len = w.length;
  if (len < 3 || len > 12) return null;
  const faces = [];
  const faceCodes = [];
  let friendlySum = 0;
  for (let i = 0; i < len; i++) {
    const c = w.charCodeAt(i) - 97;
    if (c < 0 || c >= 26) return null;
    if (c === 16) {
      if (i + 1 < len && w.charCodeAt(i + 1) === 117) {
        faces.push('qu');
        faceCodes.push(26);
        friendlySum += FACE_FRIENDLY[26];
        i++;
      } else {
        return null;
      }
    } else {
      faces.push(w[i]);
      faceCodes.push(c);
      friendlySum += FACE_FRIENDLY[c];
    }
  }
  if (containsBlockedWord(w)) return null;
  return {
    item: item.w === w ? item : { ...item, w },
    w,
    faces,
    faceCodes,
    friendly: friendlySum / faces.length,
    isPrio,
    koKey: undefined,
    enKey: undefined,
  };
}

function getEntryKeys(entry) {
  if (entry.koKey === undefined) {
    entry.koKey = normClue(entry.item.ko);
    entry.enKey = normClue(entry.item.en);
  }
}

function conflictsWithOne(a, b) {
  getEntryKeys(a);
  getEntryKeys(b);
  if (a.w === b.w) return true;
  if (a.koKey && a.koKey === b.koKey) return true;
  if (a.enKey && a.enKey === b.enKey) return true;
  return a.w.includes(b.w) || b.w.includes(a.w);
}

function conflictsWithAny(entry, list) {
  getEntryKeys(entry);
  const w = entry.w;
  const ko = entry.koKey;
  const en = entry.enKey;
  for (let i = 0; i < list.length; i++) {
    const other = list[i];
    if (other.w === w) return true;
    if (ko && other.koKey === ko) return true;
    if (en && other.enKey === en) return true;
    if (other.w.includes(w) || w.includes(other.w)) return true;
  }
  return false;
}

function countConflictFreeBucketsUpTo(buckets, limit) {
  if (limit <= 0) return 0;
  const picked = [];
  for (let b = 0; b < buckets.length && picked.length < limit; b++) {
    const list = buckets[b];
    for (let i = 0; i < list.length && picked.length < limit; i++) {
      const e = list[i];
      if (!conflictsWithAny(e, picked)) {
        picked.push(e);
      }
    }
  }
  return picked.length;
}

/** 현재 판 글자 빈도(boardFreq) 기준, 후보 단어를 심기 위해 최소한 필요한 빈 칸 수 */
function calcMinNewCells(faceCodes, boardFreq) {
  let need = 0;
  const len = faceCodes.length;
  for (let i = 0; i < len; i++) {
    const code = faceCodes[i];
    const avail = boardFreq[code];
    if (avail === 0) {
      need++;
    } else {
      let prev = 0;
      for (let j = 0; j < i; j++) {
        if (faceCodes[j] === code) prev++;
      }
      if (prev >= avail) need++;
    }
  }
  return need;
}

function makeDrawer(arr, rng) {
  let cursor = 0;
  return {
    next() {
      if (cursor >= arr.length) return null;
      const j = cursor + Math.floor(rng() * (arr.length - cursor));
      const picked = arr[j];
      arr[j] = arr[cursor];
      arr[cursor] = picked;
      cursor++;
      return picked;
    },
  };
}

function extractRoundVocab(allFound, rawByWord, embeddedSet) {
  const vocabOnBoardRaw = [];
  for (const w of allFound.keys()) {
    const meta = rawByWord.get(w);
    if (meta) vocabOnBoardRaw.push(meta);
  }
  vocabOnBoardRaw.sort((a, b) => {
    const ae = embeddedSet.has(a.w) ? 1 : 0;
    const be = embeddedSet.has(b.w) ? 1 : 0;
    if (be !== ae) return be - ae;
    return b.w.length - a.w.length || a.w.localeCompare(b.w);
  });
  return filterConflictFreeVocab(vocabOnBoardRaw);
}

/* ==================== 판 만들기 (단어장 심기 + 주사위 채우기) ==================== */

function tryEmbedWord(grid, locked, size, faces, rng, preferOverlap, isFirstWord = false, maxNewAllowed = 25) {
  const adj = getNeighbors(size);
  const total = size * size;
  const matchStarts = [];
  const innerEmptyStarts = [];
  const emptyStarts = [];

  for (let i = 0; i < total; i++) {
    const cv = grid[i];
    if (cv === faces[0]) {
      matchStarts.push(i);
    } else if (cv === '') {
      if (isFirstWord) {
        const r = Math.floor(i / size);
        const c = i % size;
        if (r > 0 && r < size - 1 && c > 0 && c < size - 1) {
          innerEmptyStarts.push(i);
          continue;
        }
      }
      emptyStarts.push(i);
    }
  }

  if (matchStarts.length > 1) shuffleInPlace(matchStarts, rng);
  if (innerEmptyStarts.length > 1) shuffleInPlace(innerEmptyStarts, rng);
  if (emptyStarts.length > 1) shuffleInPlace(emptyStarts, rng);

  const starts = preferOverlap
    ? [...matchStarts, ...innerEmptyStarts, ...emptyStarts]
    : [...innerEmptyStarts, ...emptyStarts, ...matchStarts];

  if (starts.length === 0) return null;

  const faceLen = faces.length;
  let bestPath = null;
  let bestOverlap = -1;
  let totalExplored = 0;
  const maxTotalExplore = 300;
  const maxPerStart = 36;
  const cur = new Array(faceLen);
  const used = new Uint8Array(total);
  let startExplored = 0;

  function dfs(cell, pos, overlap, newUsed) {
    if (totalExplored >= maxTotalExplore || startExplored >= maxPerStart) return;
    if (isFirstWord && bestPath) return;
    if (newUsed > maxNewAllowed) return;
    if (bestOverlap >= 0 && overlap + (faceLen - 1 - pos) <= bestOverlap) return;

    totalExplored++;
    startExplored++;
    cur[pos] = cell;

    if (pos === faceLen - 1) {
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        bestPath = cur.slice();
      }
      return;
    }

    used[cell] = 1;
    const want = faces[pos + 1];
    const nbrs = adj[cell];
    const matchCands = [];
    const emptyCands = [];
    for (let i = 0; i < nbrs.length; i++) {
      const nb = nbrs[i];
      if (used[nb]) continue;
      const cv = grid[nb];
      if (cv === want) matchCands.push(nb);
      else if (cv === '') emptyCands.push(nb);
    }
    if (matchCands.length > 1) shuffleInPlace(matchCands, rng);
    if (emptyCands.length > 1) shuffleInPlace(emptyCands, rng);

    if (preferOverlap) {
      for (let i = 0; i < matchCands.length; i++) {
        dfs(matchCands[i], pos + 1, overlap + 1, newUsed);
        if (bestOverlap === faceLen) break;
      }
      if (bestOverlap < faceLen && newUsed + 1 <= maxNewAllowed) {
        for (let i = 0; i < emptyCands.length; i++) {
          dfs(emptyCands[i], pos + 1, overlap, newUsed + 1);
          if ((isFirstWord && bestPath) || (bestOverlap >= 3 && totalExplored > 60)) break;
        }
      }
    } else {
      const combined = [...emptyCands, ...matchCands];
      for (let i = 0; i < combined.length; i++) {
        const nb = combined[i];
        const isMatch = grid[nb] === want;
        dfs(nb, pos + 1, overlap + (isMatch ? 1 : 0), newUsed + (isMatch ? 0 : 1));
        if (bestPath) break;
      }
    }

    used[cell] = 0;
  }

  const targetEarlyOverlap = Math.min(3, faceLen - 1);
  for (let i = 0; i < starts.length && totalExplored < maxTotalExplore; i++) {
    const s = starts[i];
    const isMatch = grid[s] === faces[0];
    if (!isMatch && 1 > maxNewAllowed) continue;
    startExplored = 0;
    dfs(s, 0, isMatch ? 1 : 0, isMatch ? 0 : 1);
    if ((isFirstWord && bestPath) || (bestOverlap >= targetEarlyOverlap && bestPath)) break;
  }

  if (!bestPath) return null;

  // 잠금 칸끼리 차단 단어 길을 만들지 않도록 커밋 직전 검사 후 필요 시 되돌림
  const prevGrid = new Array(faceLen);
  const prevLocked = new Uint8Array(faceLen);
  for (let i = 0; i < faceLen; i++) {
    const idx = bestPath[i];
    prevGrid[i] = grid[idx];
    prevLocked[i] = locked[idx];
    grid[idx] = faces[i];
    locked[idx] = 1;
  }

  if (findFirstBlockedPath(grid, size) !== null) {
    for (let i = 0; i < faceLen; i++) {
      const idx = bestPath[i];
      grid[idx] = prevGrid[i];
      locked[idx] = prevLocked[i];
    }
    return null;
  }

  return bestPath;
}

function scrubProfanity(grid, locked, size, rng, allowLockedFallback = false) {
  const blockedTrie = getBlockedTrie();
  for (let pass = 0; pass < 18; pass++) {
    const hit = findFirstBlockedPath(grid, size, blockedTrie);
    if (!hit) return true;
    const unlocked = hit.filter(idx => !locked[idx]);
    const pool = unlocked.length > 0 ? unlocked : (allowLockedFallback ? hit : []);
    if (pool.length === 0) return false;
    const target = pool[Math.floor(rng() * pool.length)];
    const oldFace = grid[target];
    let replaced = false;
    const offset = Math.floor(rng() * SAFE_SWAP_FACES.length);
    for (let k = 0; k < SAFE_SWAP_FACES.length; k++) {
      const cand = SAFE_SWAP_FACES[(offset + k) % SAFE_SWAP_FACES.length];
      if (cand === oldFace) continue;
      grid[target] = cand;
      const nextHit = findFirstBlockedPath(grid, size, blockedTrie);
      if (!nextHit || !nextHit.includes(target)) {
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      grid[target] = SAFE_SWAP_FACES[(offset + pass) % SAFE_SWAP_FACES.length];
    }
  }
  return findFirstBlockedPath(grid, size, blockedTrie) === null;
}

const dictionarySets = new WeakMap();

/**
 * 결정적 판 생성기
 * @param {object} opts
 * @param {4|5} opts.size
 * @param {string|number} opts.seed
 * @param {Array<object>} opts.vocabWords - 고른 단어장 단어 목록
 * @param {Array<string>} opts.dictWords - 기본 사전 단어 배열
 * @param {object} [opts.combinedTrie] - 미리 만든 트라이(성능 최적화용, 없으면 자동 생성)
 * @param {Array<object>} [opts.priorityWords] - 오답 다시 하기 등 최우선으로 심을 단어
 */
export function generateBoard({
  size = 4,
  seed = 'worddice',
  vocabWords = [],
  dictWords = [],
  combinedTrie = null,
  priorityWords = [],
} = {}) {
  const gridSize = size === 5 ? 5 : 4;
  const totalCells = gridSize * gridSize;
  const diceBank = gridSize === 5 ? DICE_5X5 : DICE_4X4;
  const rng = createRng(`${seed}|s${gridSize}`);
  // 합친 트라이에만 있는 단어는 정답이지만 사전 최소 개수에는 포함하지 않는다.
  if (!dictionarySets.has(dictWords)) dictionarySets.set(dictWords, new Set(dictWords));
  const dictionary = dictionarySets.get(dictWords);
  function countDictionary(found) {
    let n = 0;
    for (const word of found.keys()) if (dictionary.has(word)) n++;
    return n;
  }

  // 1) 단어장 정리 + 맵 및 버킷 구성 (1회 전처리)
  const rawByWord = new Map();
  const prioWork = [];
  const len45Work = [];
  const len6Work = [];
  const len78Work = [];
  const lenOtherWork = [];

  for (let i = 0; i < priorityWords.length; i++) {
    const item = priorityWords[i];
    if (!item || !item.w) continue;
    const w = String(item.w).toLowerCase().trim();
    if (rawByWord.has(w)) continue;
    const entry = parseCleanEntry(item, w, true);
    if (!entry) continue;
    rawByWord.set(w, entry.item);
    prioWork.push(entry);
  }
  for (let i = 0; i < vocabWords.length; i++) {
    const item = vocabWords[i];
    if (!item || !item.w) continue;
    const w = String(item.w).toLowerCase().trim();
    if (rawByWord.has(w)) continue;
    const entry = parseCleanEntry(item, w, false);
    if (!entry) continue;
    rawByWord.set(w, entry.item);
    const len = w.length;
    if (len === 4 || len === 5) len45Work.push(entry);
    else if (len === 6) len6Work.push(entry);
    else if (len === 7 || len === 8) len78Work.push(entry);
    else lenOtherWork.push(entry);
  }

  // 2) 트라이 준비 (사전 + 단어장, 차단 단어 제외)
  const trie = combinedTrie || buildTrie(
    [...dictWords, ...Array.from(rawByWord.keys())],
    true
  );

  // 3) 목표치 계산 (필요 상한까지만 충돌 없는 최대 개수 확인 -> O(1))
  const targetDict = gridSize === 5 ? 80 : 40;
  const baseTargetVocab = gridSize === 5 ? 8 : 5;
  const maxGoal = gridSize === 5 ? 10 : 7;
  const maxPossibleVocab = countConflictFreeBucketsUpTo(
    [prioWork, len45Work, len6Work, len78Work, lenOtherWork],
    maxGoal
  );
  const targetVocab = Math.min(baseTargetVocab, maxPossibleVocab);
  const embedGoal = Math.min(maxGoal, maxPossibleVocab);
  const minFreeForBonus = gridSize === 5 ? 5 : 3;
  const adj = getNeighbors(gridSize);

  let best = null;
  const MAX_ATTEMPTS = 32;
  const HAND_SIZE = gridSize === 5 ? 36 : 24;
  const maxEmbedTries = gridSize === 5 ? 48 : 32;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    let grid = new Array(totalCells).fill('');
    const locked = new Uint8Array(totalCells);
    const boardFreq = new Uint8Array(27);
    let lockedCount = 0;
    let emptyCount = totalCells;

    const prioDrawer = makeDrawer(prioWork, rng);
    const len45Drawer = makeDrawer(len45Work, rng);
    const len6Drawer = makeDrawer(len6Work, rng);
    const len78Drawer = makeDrawer(len78Work, rng);
    const lenOtherDrawer = makeDrawer(lenOtherWork, rng);

    const drawers = (gridSize === 5 && attempt >= 6)
      ? [prioDrawer, len45Drawer, len6Drawer, lenOtherDrawer, len78Drawer]
      : [prioDrawer, len45Drawer, len6Drawer, len78Drawer, lenOtherDrawer];

    let bucketIdx = 0;
    const drawNext = () => {
      while (bucketIdx < drawers.length) {
        const cand = drawers[bucketIdx].next();
        if (cand) return cand;
        bucketIdx++;
      }
      return null;
    };

    const hand = [];
    // 5×5 초반 시도에는 6~8글자 단어도 후보 손패에 섞어 길이 다양성 확보
    if (gridSize === 5 && attempt < 6) {
      for (let k = 0; k < 2; k++) {
        const c6 = len6Drawer.next();
        if (c6) hand.push(c6);
      }
      const c78 = len78Drawer.next();
      if (c78) hand.push(c78);
    }

    const embeddedEntries = [];
    let tryCount = 0;

    while (embeddedEntries.length < embedGoal && tryCount < maxEmbedTries) {
      const needMoreRequired = embeddedEntries.length < targetVocab;
      const maxNewAllowed = needMoreRequired
        ? emptyCount
        : Math.max(0, emptyCount - minFreeForBonus);

      for (let i = hand.length - 1; i >= 0; i--) {
        if (calcMinNewCells(hand[i].faceCodes, boardFreq) > maxNewAllowed) {
          hand.splice(i, 1);
        }
      }

      if (hand.length < 8) {
        let pulls = 0;
        const maxPulls = needMoreRequired ? 240 : 60;
        while (hand.length < HAND_SIZE && pulls < maxPulls) {
          const cand = drawNext();
          if (!cand) break;
          pulls++;
          if (conflictsWithAny(cand, embeddedEntries)) continue;
          if (calcMinNewCells(cand.faceCodes, boardFreq) > maxNewAllowed) continue;
          hand.push(cand);
        }
      }

      if (hand.length === 0) break;

      let bestIdx = 0;
      if (embeddedEntries.length > 0) {
        let bestScore = -1e9;
        for (let i = 0; i < hand.length; i++) {
          const c = hand[i];
          const minNew = calcMinNewCells(c.faceCodes, boardFreq);
          const overlap = c.faceCodes.length - minNew;
          const score = (c.isPrio ? 100 : 0)
            + overlap * 5
            - minNew * 2.2
            + c.friendly * 1.4
            + rng() * 0.4;
          if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
      } else {
        for (let i = 0; i < hand.length; i++) {
          if (hand[i].isPrio) {
            bestIdx = i;
            break;
          }
        }
      }

      const cand = hand[bestIdx];
      hand.splice(bestIdx, 1);
      tryCount++;

      const p = tryEmbedWord(
        grid,
        locked,
        gridSize,
        cand.faces,
        rng,
        true,
        embeddedEntries.length === 0,
        maxNewAllowed
      );

      if (p) {
        getEntryKeys(cand);
        embeddedEntries.push(cand);
        boardFreq.fill(0);
        lockedCount = 0;
        for (let k = 0; k < totalCells; k++) {
          if (locked[k]) {
            lockedCount++;
            boardFreq[faceToCode(grid[k])]++;
          }
        }
        emptyCount = totalCells - lockedCount;

        for (let i = hand.length - 1; i >= 0; i--) {
          if (conflictsWithOne(hand[i], cand)) {
            hand.splice(i, 1);
          }
        }

        if (embeddedEntries.length >= targetVocab && emptyCount <= minFreeForBonus) {
          break;
        }
      }
    }

    const embedded = embeddedEntries.map(e => e.w);
    const embeddedSet = new Set(embedded);

    // 비잠금 칸 목록 (이웃 수 많은 안쪽 칸 우선)
    const unlockedCells = [];
    for (let i = 0; i < totalCells; i++) {
      if (!locked[i]) unlockedCells.push(i);
    }
    if (unlockedCells.length > 1) {
      unlockedCells.sort((a, b) => adj[b].length - adj[a].length || a - b);
    }

    // 남은 칸을 자체 주사위 세트로 채우기
    const diceOrder = shuffleInPlace(diceBank.map((_, i) => i), rng);
    let di = 0;
    for (let i = 0; i < totalCells; i++) {
      if (grid[i] === '') {
        const die = diceBank[diceOrder[di % diceOrder.length]];
        di++;
        grid[i] = die[Math.floor(rng() * die.length)];
      }
    }

    // 욕설 길 검사 & 정화
    const clean = scrubProfanity(grid, locked, gridSize, rng, false);
    if (!clean) continue;

    // 전체 단어 풀이 및 충돌 없는 라운드 단어장 단어 선별
    let allFound = solveBoard(grid, gridSize, trie);
    let roundVocab = extractRoundVocab(allFound, rawByWord, embeddedSet);
    let dictCount = countDictionary(allFound);

    // 단어장 목표는 채웠는데 사전 단어 수가 모자라면 비잠금 칸을 고빈도 연결 글자로 최대 3회 보강
    if (roundVocab.length >= targetVocab && dictCount < targetDict && unlockedCells.length > 0) {
      const lockedFreq = new Uint8Array(27);
      for (let i = 0; i < totalCells; i++) {
        if (locked[i]) lockedFreq[faceToCode(grid[i])]++;
      }
      for (let boost = 0; boost < 3 && dictCount < targetDict; boost++) {
        const candGrid = grid.slice();
        const tier0 = [];
        const tier1 = [];
        const tier2 = [];
        for (let i = 0; i < BOOST_LETTERS.length; i++) {
          const ch = BOOST_LETTERS[i];
          const cnt = lockedFreq[faceToCode(ch)];
          if (cnt === 0) tier0.push(ch);
          else if (cnt === 1) tier1.push(ch);
          else tier2.push(ch);
        }
        if (boost > 0) {
          if (tier0.length > 1) shuffleInPlace(tier0, rng);
          if (tier1.length > 1) shuffleInPlace(tier1, rng);
          if (tier2.length > 1) shuffleInPlace(tier2, rng);
        }
        const pool = [...tier0, ...tier1, ...tier2];
        for (let u = 0; u < unlockedCells.length; u++) {
          const idx = unlockedCells[u];
          candGrid[idx] = u < pool.length
            ? pool[u]
            : BOOST_LETTERS[Math.floor(rng() * BOOST_LETTERS.length)];
        }
        if (!scrubProfanity(candGrid, locked, gridSize, rng, false)) continue;
        const candFound = solveBoard(candGrid, gridSize, trie);
        const candidateCount = countDictionary(candFound);
        if (candidateCount > dictCount) {
          const candVocab = extractRoundVocab(candFound, rawByWord, embeddedSet);
          if (candVocab.length >= targetVocab) {
            grid = candGrid;
            allFound = candFound;
            roundVocab = candVocab;
            dictCount = candidateCount;
          }
        }
      }
    }

    const vocabCount = roundVocab.length;
    const meetsDict = dictCount >= targetDict;
    const meetsVocab = vocabCount >= targetVocab;
    const quality = (meetsVocab ? 10000 : vocabCount * 1000)
      + (meetsDict ? 5000 : dictCount * 50)
      + Math.min(vocabCount, 20) * 100
      + Math.min(dictCount, 250);

    if (!best || quality > best.quality) {
      best = {
        grid,
        size: gridSize,
        seed: String(seed),
        allFound,
        roundVocab,
        embedded,
        dictCount,
        vocabCount,
        quality,
        attempts: attempt + 1,
      };
    }

    if (meetsDict && meetsVocab) break;
  }

  // 극단적 상황 안전장치 (무한 루프 없이 항상 욕설 없는 유효 판 보장)
  if (!best) {
    const grid = diceBank.map(die => die[Math.floor(rng() * die.length)]);
    scrubProfanity(grid, new Uint8Array(totalCells), gridSize, rng, true);
    const allFound = solveBoard(grid, gridSize, trie);
    const vocabOnBoardRaw = [];
    for (const w of allFound.keys()) {
      const meta = rawByWord.get(w);
      if (meta) vocabOnBoardRaw.push(meta);
    }
    const roundVocab = filterConflictFreeVocab(vocabOnBoardRaw);
    best = {
      grid,
      size: gridSize,
      seed: String(seed),
      allFound,
      roundVocab,
      embedded: [],
      dictCount: countDictionary(allFound),
      vocabCount: roundVocab.length,
      quality: 0,
      attempts: MAX_ATTEMPTS,
    };
  }

  // 풀이 임무용 5개 선정 (영영풀이·한국어 뜻이 있고 충돌 없는 단어장 단어 우선)
  const missionCandidates = best.roundVocab.slice().sort((a, b) => {
    const aHasEn = a.en ? 1 : 0;
    const bHasEn = b.en ? 1 : 0;
    if (bHasEn !== aHasEn) return bHasEn - aHasEn;
    const aGoodLen = (a.w.length >= 4 && a.w.length <= 8) ? 1 : 0;
    const bGoodLen = (b.w.length >= 4 && b.w.length <= 8) ? 1 : 0;
    if (bGoodLen !== aGoodLen) return bGoodLen - aGoodLen;
    return a.w.localeCompare(b.w);
  });
  const missionWords = missionCandidates.slice(0, 5);

  const vocabMap = new Map();
  for (const item of best.roundVocab) vocabMap.set(item.w, item);

  return {
    grid: best.grid,
    size: best.size,
    seed: best.seed,
    allWords: best.allFound, // Map<word, path[]>
    vocabWords: best.roundVocab, // 충돌 제거된 이 판의 단어장 단어 배열
    vocabMap, // Map<word, vocabItem>
    missionWords, // 풀이 임무 대상 (최대 5개)
    stats: {
      dictCount: best.dictCount,
      vocabCount: best.vocabCount,
      attempts: best.attempts,
      targetDict,
      targetVocab,
    },
  };
}

/* ==================== 점수 · 판정 · 별점 ==================== */

export function basePoints(word) {
  const len = String(word || '').length;
  if (len < 3) return 0;
  if (len <= 4) return 1;
  if (len === 5) return 2;
  if (len === 6) return 3;
  if (len === 7) return 5;
  return 11;
}

export function wordScore(word, isVocab) {
  const pts = basePoints(word);
  return isVocab ? pts * 2 : pts;
}

/**
 * 단어 제출 판정
 * @returns {{ status: 'ok'|'dup'|'short'|'invalid'|'badpath', word: string, points: number, isVocab: boolean, vocabItem: object|null }}
 */
export function evaluateSubmission(board, path, foundSet) {
  if (!isValidPath(board.grid, board.size, path)) {
    return { status: 'badpath', word: '', points: 0, isVocab: false, vocabItem: null };
  }
  const word = pathToWord(board.grid, path);
  if (word.length < 3) {
    return { status: 'short', word, points: 0, isVocab: false, vocabItem: null };
  }
  if (foundSet.has(word)) {
    return { status: 'dup', word, points: 0, isVocab: board.vocabMap.has(word), vocabItem: board.vocabMap.get(word) || null };
  }
  if (!board.allWords.has(word)) {
    return { status: 'invalid', word, points: 0, isVocab: false, vocabItem: null };
  }
  const vocabItem = board.vocabMap.get(word) || null;
  const isVocab = Boolean(vocabItem);
  return {
    status: 'ok',
    word,
    points: wordScore(word, isVocab),
    isVocab,
    vocabItem,
  };
}

/** 별점 계산 (0~3) */
export function computeStars({ mode, foundCount, totalWords, vocabFound, vocabTotal, missionFound, missionTotal, score }) {
  if (mode === 'mission') {
    if (missionTotal <= 0) return foundCount > 0 ? 1 : 0;
    const ratio = missionFound / missionTotal;
    if (ratio >= 1) return 3;
    if (ratio >= 0.6) return 2;
    if (missionFound >= 1) return 1;
    return 0;
  }
  if (mode === 'relaxed') {
    const ratio = totalWords > 0 ? foundCount / totalWords : 0;
    if (ratio >= 0.35 || (vocabTotal > 0 && vocabFound >= vocabTotal)) return 3;
    if (ratio >= 0.18 || foundCount >= 10) return 2;
    if (foundCount >= 4 || vocabFound >= 1) return 1;
    return 0;
  }
  // 3분 도전, 오늘의 판, 함께하기
  if (score >= 30 || foundCount >= 18) return 3;
  if (score >= 14 || foundCount >= 9) return 2;
  if (score >= 3 || foundCount >= 3) return 1;
  return 0;
}

/** saveSession용 items 생성 (단어장 단어만, 찾음 ok:true / 못 찾음 ok:false, 최대 20개) */
export function buildSessionItems(board, foundSet, hintMap = new Map(), mode = 'timed') {
  const source = mode === 'mission' && board.missionWords.length > 0
    ? [
        ...board.missionWords,
        ...board.vocabWords.filter(v => !board.missionWords.some(m => m.w === v.w)),
      ]
    : board.vocabWords;

  // 찾은 단어장 단어 우선 + 못 찾은 단어장 단어, 총 20개 제한
  const foundVocab = source.filter(v => foundSet.has(v.w));
  const missedVocab = source.filter(v => !foundSet.has(v.w));
  const picked = [...foundVocab, ...missedVocab].slice(0, 20);

  return picked.map(v => ({
    id: v.id || `w:${v.w}`,
    w: v.w,
    ok: foundSet.has(v.w),
    hint: Math.min(2, Math.max(0, Number(hintMap.get(v.w) || 0))),
  }));
}

/* ==================== 독립 버전: 내 단어 파서 & 공유 링크 코덱 ==================== */

export function parseCustomWords(rawText) {
  const lines = String(rawText || '').replace(/\r\n?/g, '\n').split('\n');
  const valid = [];
  const errors = [];
  const seen = new Set();

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    const line = lines[i].trim();
    if (!line) continue;

    // 탭(엑셀 복사) 우선, 없으면 쉼표, 없으면 파이프(|)
    let parts;
    if (line.includes('\t')) {
      parts = line.split('\t').map(s => s.trim());
    } else if (line.includes('|')) {
      parts = line.split('|').map(s => s.trim());
    } else {
      parts = line.split(',').map(s => s.trim());
    }

    const wRaw = (parts[0] || '').toLowerCase();
    const ko = (parts[1] || '').slice(0, 60);
    const en = (parts.slice(2).join(', ') || '').slice(0, 180);

    // 머리글 자동 건너뛰기
    if (lineNo === 1 && /^(word|단어|영단어|english)$/i.test(wRaw)
        && /^(뜻|의미|한국어 뜻|meaning|ko)$/i.test(ko)) continue;

    if (!/^[a-z]{3,12}$/.test(wRaw)) {
      errors.push({ lineNo, raw: line.slice(0, 50), reason: '영어 소문자 3~12글자 한 낱말만 넣을 수 있어요.' });
      continue;
    }
    if (!wordToFaces(wRaw)) {
      errors.push({ lineNo, raw: line.slice(0, 50), reason: 'q 뒤에는 u가 와야 주사위 판에 넣을 수 있어요.' });
      continue;
    }
    if (containsBlockedWord(wRaw)) {
      errors.push({ lineNo, raw: line.slice(0, 50), reason: '수업용으로 쓸 수 없는 철자가 들어 있어요.' });
      continue;
    }
    if (!ko && !en) {
      errors.push({ lineNo, raw: line.slice(0, 50), reason: '뜻이나 영영풀이를 한 가지 이상 적어 주세요.' });
      continue;
    }
    if (seen.has(wRaw)) {
      errors.push({ lineNo, raw: line.slice(0, 50), reason: '이미 넣은 단어예요.' });
      continue;
    }
    if (valid.length >= MAX_CUSTOM_WORDS) {
      errors.push({ lineNo, raw: line.slice(0, 50), reason: `한 번에 최대 ${MAX_CUSTOM_WORDS}개까지 넣을 수 있어요.` });
      continue;
    }

    seen.add(wRaw);
    valid.push({
      id: `c:${wRaw}`,
      w: wRaw,
      pos: '',
      ko: ko || en,
      en: en || '',
      cefr: 'CUSTOM',
      topic: 'custom',
    });
  }

  return { valid, errors };
}

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = typeof btoa === 'function'
    ? btoa(bin)
    : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const norm = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 ? '='.repeat(4 - (norm.length % 4)) : '';
  if (typeof atob === 'function') {
    const bin = atob(norm + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(norm + pad, 'base64'));
}

/** 공유 링크 인코딩 (순수 클라이언트, 서버 전송 없음) */
export function encodeSharePayload({ title = '', size = 4, mode = 'mission', clue = 'both', seed = '', words = [] }) {
  const safeWords = words.slice(0, MAX_CUSTOM_WORDS).map(item => [
    String(item.w || '').toLowerCase().slice(0, 12),
    String(item.ko || '').slice(0, 60),
    String(item.en || '').slice(0, 180),
  ]);
  const compact = {
    v: 1,
    t: String(title || '').slice(0, 40),
    s: size === 5 ? 5 : 4,
    m: ['timed', 'mission', 'relaxed', 'team'].includes(mode) ? mode : 'mission',
    c: ['ko', 'en', 'both'].includes(clue) ? clue : 'both',
    d: String(seed || '').slice(0, 32),
    w: safeWords,
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/** 공유 링크 디코딩 (신뢰하지 않고 길이·개수·형식 엄격 검증) */
export function decodeSharePayload(encoded) {
  return readShare(encoded, MAX_SHARE_HASH_LEN);
}

function readShare(encoded, limit) {
  const str = String(encoded || '').trim();
  if (!str || str.length > limit) {
    return { ok: false, error: '링크가 너무 길거나 비어 있어요.' };
  }
  if (!/^[A-Za-z0-9\-_]+$/.test(str)) {
    return { ok: false, error: '올바른 공유 링크 형식이 아니에요.' };
  }
  try {
    const bytes = base64UrlToBytes(str);
    if (bytes.length > limit) {
      return { ok: false, error: '공유 자료 크기가 제한을 넘었어요.' };
    }
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.w) || obj.w.length > MAX_CUSTOM_WORDS) {
      return { ok: false, error: '단어 목록을 읽을 수 없어요.' };
    }
    const rawLines = [];
    for (let i = 0; i < Math.min(obj.w.length, MAX_CUSTOM_WORDS); i++) {
      const row = obj.w[i];
      if (!Array.isArray(row)) continue;
      const w = String(row[0] ?? '').replace(/[\r\n\t]/g, ' ').trim();
      const ko = String(row[1] ?? '').replace(/[\r\n\t]/g, ' ').trim();
      const en = String(row[2] ?? '').replace(/[\r\n\t]/g, ' ').trim();
      rawLines.push([w, ko, en].join('\t'));
    }
    const parsed = parseCustomWords(rawLines.join('\n'));
    if (parsed.valid.length === 0) {
      return { ok: false, error: '사용할 수 있는 유효한 단어가 없어요.' };
    }
    return {
      ok: true,
      data: {
        title: String(obj.t || '공유받은 단어장').replace(/[<>]/g, '').trim().slice(0, 40) || '공유받은 단어장',
        size: obj.s === 5 ? 5 : 4,
        mode: ['timed', 'mission', 'relaxed', 'team'].includes(obj.m) ? obj.m : 'mission',
        clue: ['ko', 'en', 'both'].includes(obj.c) ? obj.c : 'both',
        seed: String(obj.d || '').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 32),
        words: parsed.valid,
      },
    };
  } catch {
    return { ok: false, error: '링크가 손상되어 열 수 없어요.' };
  }
}

// 기존 링크도 읽는다. 압축 해제 중에도 크기를 제한한다.
const MAX_UNPACKED_BYTES = 100000;
export async function packShare(options) {
  const plain = encodeSharePayload(options);
  if (typeof CompressionStream === 'undefined') return plain;
  const stream = new Blob([base64UrlToBytes(plain)]).stream().pipeThrough(new CompressionStream('deflate'));
  const packed = 'z.' + bytesToBase64Url(new Uint8Array(await new Response(stream).arrayBuffer()));
  return packed.length < plain.length ? packed : plain;
}

export async function unpackShare(payload) {
  if (!payload.startsWith('z.') || payload.length > MAX_SHARE_HASH_LEN) return decodeSharePayload(payload);
  try {
    const bytes = base64UrlToBytes(payload.slice(2));
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
    const buffer = new Uint8Array(MAX_UNPACKED_BYTES);
    let used = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (used + value.length > buffer.length) {
        await reader.cancel();
        return decodeSharePayload('');
      }
      buffer.set(value, used);
      used += value.length;
    }
    return readShare(bytesToBase64Url(buffer.subarray(0, used)), Math.ceil(MAX_UNPACKED_BYTES * 4 / 3));
  } catch {
    return { ok: false, error: '압축한 링크를 열 수 없어요. 링크와 브라우저 버전을 확인해 주세요.' };
  }
}
