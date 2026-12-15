// 공통 UI 유틸리티: 이스케이프, 날짜/D-day, 급수 판정, 진도 기록 도우미, 토스트, 이미지 확대 라이트박스

import { ERAS, resolveEra } from './motifs.js?v=1';
import { loadProgress, saveProgress } from './api.js?v=1';

export function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseLocalDate(ymd) {
  const [y, m, d] = String(ymd).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function diffDays(fromYmd, toYmd) {
  const a = parseLocalDate(fromYmd);
  const b = parseLocalDate(toYmd);
  return Math.round((b - a) / 86400000);
}

export function formatKoreanDate(ymd) {
  if (!ymd) return '';
  const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return String(ymd);
  return `${y}.${m}.${d}`;
}

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function formatKoreanDuration(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (min === 0) return `${sec}초`;
  return `${min}분 ${sec}초`;
}

// 급수 판정: 심화 80↑ 1급 · 70↑ 2급 · 60↑ 3급 / 기본 80↑ 4급 · 70↑ 5급 · 60↑ 6급
export function calcGrade(level, score) {
  const s = Number(score) || 0;
  if (level === 'b') {
    if (s >= 80) return { grade: 4, label: '4급', passed: true };
    if (s >= 70) return { grade: 5, label: '5급', passed: true };
    if (s >= 60) return { grade: 6, label: '6급', passed: true };
    return { grade: 0, label: '미달', passed: false };
  }
  if (s >= 80) return { grade: 1, label: '1급', passed: true };
  if (s >= 70) return { grade: 2, label: '2급', passed: true };
  if (s >= 60) return { grade: 3, label: '3급', passed: true };
  return { grade: 0, label: '미달', passed: false };
}

export function gradeLabel(grade) {
  if (!grade || grade <= 0) return '미달';
  return `${grade}급`;
}

export function levelName(level) {
  return level === 'b' ? '기본' : '심화';
}

// '81a' → '제81회 심화'
export function paperName(id) {
  const m = String(id || '').match(/^(\d+)([ab])/);
  return m ? `제${m[1]}회 ${levelName(m[2])}` : '';
}

export function circledNum(n) {
  const map = ['⓪', '①', '②', '③', '④', '⑤'];
  return map[n] || String(n);
}

export function goalCutoff(grade) {
  if (grade === 1 || grade === 4) return 80;
  if (grade === 2 || grade === 5) return 70;
  return 60;
}

// 다음 시험 및 접수 기간 판별 (schedule.json 활용)
export function getNextExamStatus(schedule, nowDate = new Date()) {
  const today = todayStr(nowDate);
  const rounds = schedule?.rounds || [];

  // 현재 접수 기간 중인 회차 우선 확인
  const regActive = rounds.find(r => today >= r.regStart && today <= r.regEnd) || null;
  // 오늘 이후 가장 가까운 시험
  const upcoming = rounds.find(r => r.date >= today) || rounds[rounds.length - 1] || null;
  // 다음 접수 예정 회차
  const nextReg = rounds.find(r => r.regStart > today) || null;

  return {
    today,
    regActive,
    upcoming,
    dDay: upcoming ? diffDays(today, upcoming.date) : null,
    nextReg,
    nextRegDays: nextReg ? diffDays(today, nextReg.regStart) : null,
  };
}

// 오늘 학습 활동 기록 (연속 학습일, 오늘의 미션, 배지 자동 갱신)
export const BADGE_DEFS = [
  { id: 'first_step', name: '첫 발걸음', desc: '첫 학습 활동을 완료했어요', motif: '선사 시대' },
  { id: 'unit_3', name: '단원 탐험가', desc: '핵심 정리 3개 단원을 읽었어요', motif: '삼국·가야' },
  { id: 'unit_12', name: '절반의 성취', desc: '핵심 정리 12개 단원을 읽었어요', motif: '고려' },
  { id: 'unit_24', name: '실록 완독', desc: '24개 단원 핵심 정리를 모두 읽었어요', motif: '조선 전기' },
  { id: 'streak_3', name: '작심삼일 돌파', desc: '3일 연속으로 공부했어요', motif: '통일 신라·발해' },
  { id: 'streak_7', name: '일주일 꾸준함', desc: '7일 연속으로 공부했어요', motif: '조선 후기' },
  { id: 'first_pass', name: '첫 합격 도장', desc: '기출에서 60점 이상 합격 기준을 넘었어요', motif: '고조선과 여러 나라' },
  { id: 'grade_top', name: '1·4급 마스터', desc: '기출에서 80점 이상을 받았어요', motif: '고려' },
  { id: 'wrong_grad', name: '오답 졸업생', desc: '오답 노트 문제를 2회 연속 맞혀 졸업했어요', motif: '개항기' },
  { id: 'memo_20', name: '암기 장인', desc: '외우기 활동을 20회 이상 완료했어요', motif: '일제 강점기' },
];

export async function recordStudyActivity({ memo = 0, unit = 0, quiz = 0, score = null, graduated = false } = {}) {
  const prog = await loadProgress();
  const today = todayStr();

  // 일일 미션 초기화/갱신
  if (prog.daily.date !== today) {
    prog.daily = { date: today, memoDone: 0, unitDone: 0, quizDone: 0 };
  }
  prog.daily.memoDone += memo;
  prog.daily.unitDone += unit;
  prog.daily.quizDone += quiz;

  // 연속 학습일 갱신
  const days = new Set(prog.streak.days || []);
  days.add(today);
  const sortedDays = Array.from(days).sort();
  if (prog.streak.lastDate !== today) {
    if (prog.streak.lastDate && diffDays(prog.streak.lastDate, today) === 1) {
      prog.streak.count = (prog.streak.count || 0) + 1;
    } else if (!prog.streak.lastDate || diffDays(prog.streak.lastDate, today) > 1) {
      prog.streak.count = 1;
    }
    prog.streak.lastDate = today;
    prog.streak.best = Math.max(prog.streak.best || 0, prog.streak.count);
  }
  prog.streak.days = sortedDays.slice(-60);

  // 배지 판정
  const newlyUnlocked = [];
  const unlock = (id) => {
    if (!prog.badges[id]) {
      prog.badges[id] = new Date().toISOString();
      const def = BADGE_DEFS.find(b => b.id === id);
      if (def) newlyUnlocked.push(def);
    }
  };

  unlock('first_step');
  const readCount = Object.values(prog.readUnits || {}).filter(Boolean).length;
  if (readCount >= 3) unlock('unit_3');
  if (readCount >= 12) unlock('unit_12');
  if (readCount >= 24) unlock('unit_24');
  if (prog.streak.count >= 3) unlock('streak_3');
  if (prog.streak.count >= 7) unlock('streak_7');
  if (score !== null && score >= 60) unlock('first_pass');
  if (score !== null && score >= 80) unlock('grade_top');
  if (graduated || Object.values(prog.wrongNotes || {}).some(w => w.graduated)) unlock('wrong_grad');
  const srsTotal = Object.values(prog.srs || {}).reduce((acc, s) => acc + (s.reviews || 0), 0);
  if (srsTotal >= 20 || prog.daily.memoDone >= 20) unlock('memo_20');

  await saveProgress(prog);

  if (newlyUnlocked.length) {
    toast(`새 배지를 얻었어요: ${newlyUnlocked.map(b => b.name).join(', ')}`, 'success');
  }
  return prog;
}

// 시대별 약점 분석 (응시 기록 + 오답 노트 기반)
export function analyzeEraWeakness(attempts = [], wrongNotes = {}, unitsById = {}) {
  const tally = new Map();
  for (const e of ERAS) {
    tally.set(e.name, { era: e, total: 0, correct: 0, wrongCount: 0 });
  }

  for (const att of attempts) {
    for (const ans of (att.answers || [])) {
      if ((!ans.era && !ans.unit) || ans.era === '통합') continue;
      const e = resolveEra(ans.era || ans.unit);
      const row = tally.get(e.name);
      if (!row) continue;
      row.total += 1;
      if (ans.ok) row.correct += 1;
      else row.wrongCount += 1;
    }
  }

  for (const w of Object.values(wrongNotes || {})) {
    if (w.graduated) continue;
    const eraHint = w.era || (w.unit && unitsById[w.unit]?.era);
    if (!eraHint || eraHint === '통합') continue;
    const e = resolveEra(eraHint);
    const row = tally.get(e.name);
    if (row) row.wrongCount += 1;
  }

  const rows = Array.from(tally.values()).map(r => ({
    ...r,
    accuracy: r.total > 0 ? Math.round((r.correct / r.total) * 100) : null,
  }));

  const weak = rows
    .filter(r => r.total > 0 || r.wrongCount > 0)
    .sort((a, b) => {
      const accA = a.accuracy === null ? 50 : a.accuracy;
      const accB = b.accuracy === null ? 50 : b.accuracy;
      if (accA !== accB) return accA - accB;
      return b.wrongCount - a.wrongCount;
    });

  return { rows, weak };
}

// ---------- 로딩 · 빈 상태 · 오류 상태 컴포넌트 ----------

export function renderLoading(message = '자료를 정갈하게 펼치고 있어요…') {
  return `
    <div class="state-box state-loading" role="status" aria-live="polite">
      <div class="ink-spinner" aria-hidden="true"></div>
      <p class="state-title">${esc(message)}</p>
      <div class="skeleton-stack" aria-hidden="true">
        <div class="skeleton-line w-60"></div>
        <div class="skeleton-line w-90"></div>
        <div class="skeleton-line w-75"></div>
      </div>
    </div>`;
}

export function renderEmpty({ title, body, actionLabel, actionHref, actionAttr = '' }) {
  return `
    <div class="state-box state-empty">
      <div class="state-seal" aria-hidden="true">史</div>
      <h3 class="state-title">${esc(title)}</h3>
      <p class="state-body">${esc(body)}</p>
      ${actionLabel ? (
        actionHref
          ? `<a class="btn btn-primary" href="${esc(actionHref)}">${esc(actionLabel)}</a>`
          : `<button type="button" class="btn btn-primary" ${actionAttr}>${esc(actionLabel)}</button>`
      ) : ''}
    </div>`;
}

export function renderError({ title = '잠시 자료를 불러오지 못했어요', body, retryId = 'btn-retry-view' }) {
  return `
    <div class="state-box state-error" role="alert">
      <div class="state-seal is-err" aria-hidden="true">!</div>
      <h3 class="state-title">${esc(title)}</h3>
      <p class="state-body">${esc(body || '잠시 후 다시 시도해 주세요.')}</p>
      <button type="button" class="btn btn-primary" id="${esc(retryId)}">다시 불러오기</button>
    </div>`;
}

// ---------- 토스트 알림 ----------

let toastTimer = null;
export function toast(message, kind = 'info') {
  const el = document.getElementById('toast-region');
  if (!el) return;
  el.textContent = message;
  el.className = `toast show is-${kind}`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 3000);
}

// ---------- 이미지 확대 라이트박스 (버튼 확대 + 두 손가락 핀치 확대 + 드래그 이동) ----------

let lbState = { scale: 1, x: 0, y: 0, pointers: new Map(), startDist: 0, startScale: 1, panStart: null, prevFocus: null };

export function initLightbox() {
  const modal = document.getElementById('img-lightbox');
  if (!modal || modal.dataset.bound) return;
  modal.dataset.bound = '1';

  const stage = modal.querySelector('.lb-stage');
  const img = modal.querySelector('.lb-img');
  const label = modal.querySelector('.lb-zoom-label');

  const applyTransform = () => {
    lbState.scale = Math.max(1, Math.min(4, lbState.scale));
    if (lbState.scale <= 1.01) {
      lbState.scale = 1;
      lbState.x = 0;
      lbState.y = 0;
    }
    img.style.transform = `translate3d(${lbState.x}px, ${lbState.y}px, 0) scale(${lbState.scale})`;
    label.textContent = `${Math.round(lbState.scale * 100)}%`;
  };

  modal.querySelector('[data-lb="in"]').addEventListener('click', () => {
    lbState.scale = Math.min(4, +(lbState.scale + 0.5).toFixed(2));
    applyTransform();
  });
  modal.querySelector('[data-lb="out"]').addEventListener('click', () => {
    lbState.scale = Math.max(1, +(lbState.scale - 0.5).toFixed(2));
    applyTransform();
  });
  modal.querySelector('[data-lb="reset"]').addEventListener('click', () => {
    lbState.scale = 1;
    lbState.x = 0;
    lbState.y = 0;
    applyTransform();
  });
  modal.querySelector('[data-lb="close"]').addEventListener('click', closeLightbox);

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === stage) closeLightbox();
  });

  // 마우스 휠 확대/축소
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    lbState.scale = Math.max(1, Math.min(4, +(lbState.scale + delta).toFixed(2)));
    applyTransform();
  }, { passive: false });

  // 두 손가락 핀치 확대 및 한 손가락 드래그 (Pointer Events)
  const getDist = (p1, p2) => Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    stage.setPointerCapture?.(e.pointerId);
    lbState.pointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    if (lbState.pointers.size === 2) {
      const [a, b] = Array.from(lbState.pointers.values());
      lbState.startDist = getDist(a, b) || 1;
      lbState.startScale = lbState.scale;
      lbState.panStart = null;
    } else if (lbState.pointers.size === 1 && lbState.scale > 1) {
      lbState.panStart = { x: e.clientX - lbState.x, y: e.clientY - lbState.y };
    }
  });

  stage.addEventListener('pointermove', (e) => {
    if (!lbState.pointers.has(e.pointerId)) return;
    lbState.pointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    if (lbState.pointers.size === 2) {
      const [a, b] = Array.from(lbState.pointers.values());
      const dist = getDist(a, b);
      lbState.scale = lbState.startScale * (dist / (lbState.startDist || 1));
      applyTransform();
    } else if (lbState.pointers.size === 1 && lbState.panStart && lbState.scale > 1) {
      lbState.x = e.clientX - lbState.panStart.x;
      lbState.y = e.clientY - lbState.panStart.y;
      applyTransform();
    }
  });

  const endPointer = (e) => {
    lbState.pointers.delete(e.pointerId);
    if (lbState.pointers.size < 2) lbState.startDist = 0;
    if (lbState.pointers.size === 0) lbState.panStart = null;
  };
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  // 더블 클릭/탭으로 빠른 확대/복귀
  img.addEventListener('dblclick', () => {
    lbState.scale = lbState.scale > 1.2 ? 1 : 2;
    if (lbState.scale === 1) { lbState.x = 0; lbState.y = 0; }
    applyTransform();
  });

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === '+' || e.key === '=') { lbState.scale = Math.min(4, lbState.scale + 0.5); applyTransform(); }
    if (e.key === '-') { lbState.scale = Math.max(1, lbState.scale - 0.5); applyTransform(); }
    if (e.key === '0') { lbState.scale = 1; lbState.x = 0; lbState.y = 0; applyTransform(); }
  });
}

export function openLightbox(src, alt = '기출문제 확대 보기') {
  initLightbox();
  const modal = document.getElementById('img-lightbox');
  if (!modal) return;
  lbState.prevFocus = document.activeElement;
  lbState.scale = 1;
  lbState.x = 0;
  lbState.y = 0;
  lbState.pointers.clear();

  const img = modal.querySelector('.lb-img');
  const title = modal.querySelector('.lb-caption');
  const label = modal.querySelector('.lb-zoom-label');
  img.src = src;
  img.alt = alt;
  img.style.transform = 'translate3d(0,0,0) scale(1)';
  title.textContent = alt;
  label.textContent = '100%';

  modal.hidden = false;
  document.body.classList.add('modal-open');
  modal.querySelector('[data-lb="close"]').focus();
}

export function closeLightbox() {
  const modal = document.getElementById('img-lightbox');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove('modal-open');
  if (lbState.prevFocus && typeof lbState.prevFocus.focus === 'function') {
    lbState.prevFocus.focus();
  }
}

// 이미지 오류 폴백을 깔끔하게 처리하는 헬퍼
export function bindZoomableImages(root) {
  root.querySelectorAll('[data-zoom-src]').forEach(el => {
    el.addEventListener('click', () => {
      openLightbox(el.dataset.zoomSrc, el.dataset.zoomAlt || '기출문제 크게 보기');
    });
  });
}

// 다음 문제로 가면 문제 첫머리로, 채점하면(세로 화면) 해설로 옮겨 줘요
export function scrollToQuestion() {
  const box = document.querySelector('.q-image-card');
  if (box && innerWidth < 960) window.scrollTo({ top: Math.max(0, box.getBoundingClientRect().top + scrollY - (document.querySelector('.exam-topbar')?.offsetHeight || 0) - 12) });
}
export function showCommentary(el) {
  if (el && innerWidth < 960) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (document.querySelector('.exam-topbar')?.offsetHeight || 0) - 12, behavior: 'smooth' });
}
