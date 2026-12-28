/* MY Word Dice — 공통 UI 유틸 (안전한 이스케이프, SVG 아이콘, 토스트, 인쇄용 학습지) */
import { coordLabel, faceDisplay, formatEnClue, rotateIndex } from './engine.js';
import { speakWord } from './tts.js';

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isLocalhost() {
  if (typeof location === 'undefined') return false;
  return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
}

// 기존 기록 형식을 유지하고, 인쇄하거나 정답을 연 판만 기기에 따로 기억한다.
export function answerHistory(key) {
  const memory = new Set();
  function load() {
    try {
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(list)) return list;
    } catch {}
    return [];
  }
  const id = board => board.grid.join('.');
  return {
    has(board) { return memory.has(id(board)) || load().includes(id(board)); },
    mark(board) {
      const grid = id(board);
      memory.add(grid);
      const recent = [grid, ...load().filter(x => x !== grid)].slice(0, 500);
      try { localStorage.setItem(key, JSON.stringify(recent)); } catch {}
    },
    clear() {
      memory.clear();
      localStorage.removeItem(key);
    },
  };
}

export function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

let toastTimer = null;
export function showToast(msg, duration = 2400) {
  const box = document.getElementById('toast');
  if (!box) return;
  box.textContent = msg;
  box.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('hidden'), duration);
}

/** 직접 그린 인라인 SVG 아이콘 (이모지 대신 깔끔한 선화) */
export const ICONS = {
  dice: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/></svg>`,
  clock: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  compass: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>`,
  leaf: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21c3-4 6-7 13-13C19 5 14 4 9 7c-4 2.5-5 8-3 14Z"/><path d="M6 21l6-6"/></svg>`,
  sun: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>`,
  users: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/></svg>`,
  soundOn: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`,
  soundOff: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
  rotate: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
  check: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  close: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  star: `<svg class="ic ic-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z"/></svg>`,
  starEmpty: `<svg class="ic ic-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9L12 2.5z"/></svg>`,
  bulb: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2.1h5c0-.9.3-1.6 1-2.1A6 6 0 0 0 12 3Z"/></svg>`,
  print: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  link: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.4 4.5"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 1 0 7.07 7.07l1.4-1.4"/></svg>`,
  path: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="5" r="2.5"/><path d="M7 17.5C11 14 10 9 16.5 6.5"/></svg>`,
  speaker: `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>`,
};

export function starsHtml(count, max = 3) {
  let html = '';
  for (let i = 0; i < max; i++) {
    html += `<span class="star-unit ${i < count ? 'lit' : 'dim'}">${i < count ? ICONS.star : ICONS.starEmpty}</span>`;
  }
  return `<span class="stars-row" aria-label="별 ${count}개">${html}</span>`;
}

export function formatEnClueHtml(en) {
  if (!en) return '';
  return esc(formatEnClue(en)).replace(/____/g, '<span class="clue-blank">____</span>');
}

export function renderClueBlock(item, clueType = 'both', big = true) {
  const ko = item.ko ? esc(item.ko) : '';
  const enHtml = item.en ? formatEnClueHtml(item.en) : '';
  const cls = big ? 'clue-box big' : 'clue-box';
  if (clueType === 'ko') {
    return `<div class="${cls}"><p class="clue-ko">${ko || enHtml || '뜻 정보 없음'}</p></div>`;
  }
  if (clueType === 'en') {
    return `<div class="${cls}"><p class="clue-en">${enHtml || ko || '영영풀이 없음'}</p></div>`;
  }
  return `<div class="${cls}">
    ${enHtml ? `<p class="clue-en">${enHtml}</p>` : ''}
    ${ko ? `<p class="clue-ko">${ko}</p>` : ''}
  </div>`;
}

/** 홈 히어로용 자체 제작 SVG 주사위 장식 (이모지 대신 깔끔한 선화) */
export const HERO_DICE_SVG = `<svg class="hero-dice-emblem" viewBox="0 0 92 34" fill="none" aria-hidden="true">
  <path d="M22 17 L46 14 L70 18" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 3" opacity="0.55"/>
  <rect x="4" y="4" width="24" height="24" rx="6" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
  <text x="16" y="21" text-anchor="middle" fill="currentColor" font-size="13" font-weight="800">W</text>
  <rect x="34" y="2" width="24" height="24" rx="6" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8"/>
  <text x="46" y="19" text-anchor="middle" fill="currentColor" font-size="13" font-weight="800">O</text>
  <rect x="64" y="6" width="24" height="24" rx="6" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="1.8"/>
  <text x="76" y="23" text-anchor="middle" fill="currentColor" font-size="13" font-weight="800">R</text>
</svg>`;

/** 🔊 발음 단추 위임 이벤트 1회 바인딩 */
let ttsBound = false;
export function bindGlobalTts() {
  if (ttsBound || typeof document === 'undefined') return;
  ttsBound = true;
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-speak]');
    if (!btn) return;
    e.stopPropagation();
    const word = btn.getAttribute('data-speak');
    if (word) speakWord(word);
  });
}

/** 인쇄용 A4 2쪽 학습지 HTML 생성 (1쪽 문제지, 2쪽 정답지) */
export function buildPrintSheetHtml({ title, subtitle, board, clueType = 'both', mode = 'mission', rotTurns = 0 }) {
  const size = board.size;
  const colHeaders = Array.from({ length: size }, (_, i) => String.fromCharCode(65 + i));
  const gridCells = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      gridCells.push(`<div class="pr-cell"><span class="pr-coord">${colHeaders[c]}${r + 1}</span><b>${esc(faceDisplay(board.grid[rotateIndex(size, r * size + c, -rotTurns)]))}</b></div>`);
    }
  }

  const targetVocab = (mode === 'mission' && board.missionWords.length > 0)
    ? board.missionWords
    : board.vocabWords.slice(0, 10);

  const textLength = targetVocab.reduce((n, v) => n + (v.ko || '').length + (v.en || '').length, 0);
  const clueItemsHtml = targetVocab.map((v, i) => {
    const blanks = `${v.w[0].toUpperCase()} ${'_ '.repeat(Math.max(0, v.w.length - 1)).trim()} (${v.w.length}글자)`;
    const en = v.en ? formatEnClue(v.en) : '';
    const text = clueType === 'ko'
      ? (v.ko || en)
      : clueType === 'en'
        ? (en || v.ko)
        : `${en ? en + ' / ' : ''}${v.ko || ''}`;
    return `<li><span class="pr-num">${i + 1}.</span> <span class="pr-clue">${esc(text)}</span> <span class="pr-blank">${esc(blanks)}</span></li>`;
  }).join('');

  const answerRows = targetVocab.map((v, i) => {
    const p = board.allWords.get(v.w) || [];
    const coords = p.map(idx => coordLabel(size, rotateIndex(size, idx, rotTurns))).join(' → ');
    return `<tr>
      <td>${i + 1}</td>
      <td><b>${esc(v.w)}</b>${v.pos ? ` <small>${esc(v.pos)}</small>` : ''}</td>
      <td>${esc(v.ko || '')}</td>
      <td>${esc(formatEnClue(v.en || ''))}</td>
      <td class="pr-path">${esc(coords)}</td>
    </tr>`;
  }).join('');

  const bonusWords = Array.from(board.allWords.keys())
    .filter(w => !board.vocabMap.has(w))
    .sort((a, b) => b.length - a.length || a.localeCompare(b))
    .slice(0, 36);

  return `
  <section class="print-sheet" aria-hidden="true" data-density="${textLength > 1300 ? 2 : textLength > 600 ? 1 : 0}">
    <div class="pr-page">
      <div class="pr-head">
        <div>
          <h2>MY Word Dice · 글자판 낱말 찾기</h2>
          <p>${esc(title)}${subtitle ? ` · ${esc(subtitle)}` : ''} (${size}×${size})</p>
        </div>
        <div class="pr-student">
          <span>학년 _____ 반 _____ 번호 _____ 이름 _______________</span>
        </div>
      </div>
      <p class="pr-rule">규칙: 가로·세로·대각선으로 붙어 있는 글자를 이어 3글자 이상 영어 단어를 찾아요. 한 칸은 한 단어에 한 번만 써요. (Qu는 한 칸)</p>
      <div class="pr-grid pr-grid-${size}">${gridCells.join('')}</div>
      ${targetVocab.length > 0 ? `
      <div class="pr-sec">
        <h3>숨은 단어장 단어 찾기 (${targetVocab.length}개)</h3>
        <ol class="pr-clues">${clueItemsHtml}</ol>
      </div>` : ''}
      <div class="pr-sec">
        <h3>내가 찾은 단어 적기</h3>
        <div class="pr-lines">${'<div></div>'.repeat(12)}</div>
      </div>
      <div class="pr-foot">MYeVerse · MY Word Dice</div>
    </div>
    <div class="pr-page pr-answer">
      <div class="pr-head">
        <div>
          <h2>MY Word Dice · 정답지</h2>
          <p>${esc(title)} (${size}×${size} · 전체 가능 단어 ${board.allWords.size}개)</p>
        </div>
      </div>
      ${targetVocab.length > 0 ? `
      <div class="pr-sec">
        <h3>단어장 단어 정답</h3>
        <table class="pr-table">
          <thead><tr><th>#</th><th>단어</th><th>뜻</th><th>영영풀이</th><th>판 위치</th></tr></thead>
          <tbody>${answerRows}</tbody>
        </table>
      </div>` : ''}
      ${bonusWords.length > 0 ? `
      <div class="pr-sec">
        <h3>함께 찾을 수 있는 사전 단어 예시 (긴 단어 순)</h3>
        <p class="pr-bonus">${bonusWords.map(w => esc(w)).join(', ')}</p>
      </div>` : ''}
      <div class="pr-foot">MYeVerse · MY Word Dice 정답지</div>
    </div>
  </section>`;
}
