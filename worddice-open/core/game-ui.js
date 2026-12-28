/* MY Word Dice — 공통 놀이판 & 결과(단어 정리) 화면 (로그인·독립 버전 100% 동일) */
import {
  areAdjacent,
  basePoints,
  buildSessionItems,
  computeStars,
  coordLabel,
  evaluateSubmission,
  faceDisplay,
  findPathForTyped,
  formatEnClue,
  pathToWord,
  rotateIndex,
} from './engine.js';
import {
  isMuted,
  playBack,
  playDup,
  playFinish,
  playMiss,
  playOk,
  playRoll,
  playStep,
  playTick,
  playVocab,
  toggleMute,
} from './sound.js';
import {
  bindGlobalTts,
  buildPrintSheetHtml,
  esc,
  formatEnClueHtml,
  formatSec,
  ICONS,
  renderClueBlock,
  showToast,
  starsHtml,
} from './ui-common.js';

export const MODE_INFO = {
  timed: { name: '3분 도전', short: '3분 안에 최대한 많이', icon: 'clock', duration: 180 },
  mission: { name: '풀이 임무', short: '풀이를 보고 최대 5개 찾기', icon: 'compass', duration: 0 },
  relaxed: { name: '느긋하게', short: '시간 제한 없이 차근차근', icon: 'leaf', duration: 0 },
  daily: { name: '오늘의 판', short: '같은 설정이면 오늘은 같은 판', icon: 'sun', duration: 180 },
  team: { name: '함께하기', short: '두 팀 30초 교대 (전자칠판)', icon: 'users', duration: 30 },
};

/* ==================== SVG 경로 선 그리기 유틸 (글자를 가리지 않는 테두리-테두리 빛나는 다리) ==================== */

function drawSvgPath(svgEl, gridEl, path, variant = 'active') {
  if (!svgEl || !gridEl) return;
  const w = gridEl.clientWidth;
  const h = gridEl.clientHeight;
  if (!w || !h) return;
  svgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
  if (!path || path.length < 2) {
    svgEl.innerHTML = '';
    return;
  }

  const pts = [];
  for (let i = 0; i < path.length; i++) {
    const cellEl = gridEl.querySelector(`[data-canon="${path[i]}"]`);
    if (!cellEl) continue;
    pts.push({
      x: cellEl.offsetLeft + cellEl.offsetWidth / 2,
      y: cellEl.offsetTop + cellEl.offsetHeight / 2,
      r: Math.min(cellEl.offsetWidth, cellEl.offsetHeight) * 0.37,
    });
  }
  if (pts.length < 2) {
    svgEl.innerHTML = '';
    return;
  }

  const cls = variant === 'hint' ? 'path-line hint' : variant === 'review' ? 'path-line review' : 'path-line active';
  const segsGlow = [];
  const segsMain = [];
  const arrows = [];

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) continue;
    const ux = dx / dist;
    const uy = dy / dist;
    const insetA = Math.min(a.r, dist * 0.36);
    const insetB = Math.min(b.r, dist * 0.36);
    const sx = a.x + ux * insetA;
    const sy = a.y + uy * insetA;
    const ex = b.x - ux * insetB;
    const ey = b.y - uy * insetB;

    const segD = `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    segsGlow.push(`<path class="${cls} glow" d="${segD}"/>`);
    segsMain.push(`<path class="${cls}" d="${segD}"/>`);

    // 칸 사이 틈의 정중앙에 방향 화살촉 배치 (글자를 전혀 가리지 않음)
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    arrows.push(
      `<polygon class="path-arrow ${variant}" points="4.5,0 -3.5,-3.6 -3.5,3.6" transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${angle.toFixed(1)})"/>`
    );
  }

  svgEl.innerHTML = `${segsGlow.join('')}${segsMain.join('')}${arrows.join('')}`;
}

/* ==================== 놀이 화면 마운트 ==================== */

/**
 * @param {HTMLElement} root
 * @param {object} ctx
 *   board, mode, clueType, title, subtitle, initialState, shotPreset,
 *   onPersist(stateSnapshot), onFinish(resultPayload), onExit()
 * @returns {() => void} cleanup 함수
 */
export function mountGame(root, ctx) {
  bindGlobalTts();

  const {
    board,
    mode = 'timed',
    title = '',
    subtitle = '',
    initialState = null,
    shotPreset = null,
    onPersist = () => {},
    onFinish = () => {},
    onExit = () => {},
  } = ctx;

  let practice = Boolean(ctx.practice);
  const size = board.size;
  const totalCells = size * size;
  const modeMeta = MODE_INFO[mode] || MODE_INFO.timed;

  // 상태 복원 또는 초기화
  const state = {
    clueType: initialState?.clueType || ctx.clueType || 'both',
    rotTurns: initialState?.rotTurns || 0,
    foundList: Array.isArray(initialState?.foundList) ? initialState.foundList.slice() : [],
    score: Number(initialState?.score || 0),
    elapsedSec: Number(initialState?.elapsedSec || 0),
    timeLeft: initialState?.timeLeft != null
      ? Number(initialState.timeLeft)
      : (mode === 'timed' || mode === 'daily' ? 180 : mode === 'team' ? 30 : 0),
    hintLevels: new Map(Object.entries(initialState?.hintLevels || {})),
    hintsUsed: Number(initialState?.hintsUsed || 0),
    // 팀전 상태
    teamTurn: Number(initialState?.teamTurn || 0), // 0..5 (3라운드 × 2팀)
    teamMaxTurns: Number(initialState?.teamMaxTurns || 6),
    teamScores: Array.isArray(initialState?.teamScores) ? initialState.teamScores.slice() : [0, 0],
    teamWaiting: Boolean(initialState?.teamWaiting || false),
    finished: false,
  };

  const foundSet = new Set(state.foundList.map(x => x.word));
  let selectedPath = [];
  let typedBuffer = '';
  let hintPath = [];
  let hintWord = '';
  let hintStartCell = -1;
  let feedback = { kind: 'idle', text: '손가락으로 글자를 잇거나 눌러서 단어를 만들어요.' };
  let isRolling = !initialState && !shotPreset;

  // 스크린샷 프리셋 적용 (localhost 전용, 상위 앱에서 검증 후 전달)
  if (shotPreset) {
    if (Array.isArray(shotPreset.foundWords)) {
      for (const w of shotPreset.foundWords) {
        if (board.allWords.has(w) && !foundSet.has(w)) {
          const isVocab = board.vocabMap.has(w);
          const pts = basePoints(w) * (isVocab ? 2 : 1);
          foundSet.add(w);
          state.foundList.unshift({ word: w, points: pts, isVocab, team: 0 });
          state.score += pts;
        }
      }
    }
    if (Array.isArray(shotPreset.selectedPath)) {
      selectedPath = shotPreset.selectedPath.slice();
    }
    if (typeof shotPreset.timeLeft === 'number') state.timeLeft = shotPreset.timeLeft;
    if (typeof shotPreset.elapsedSec === 'number') state.elapsedSec = shotPreset.elapsedSec;
    if (shotPreset.feedback) feedback = shotPreset.feedback;
  }

  function snapshot() {
    return {
      clueType: state.clueType,
      rotTurns: state.rotTurns,
      foundList: state.foundList,
      score: state.score,
      elapsedSec: state.elapsedSec,
      timeLeft: state.timeLeft,
      hintLevels: Object.fromEntries(state.hintLevels),
      hintsUsed: state.hintsUsed,
      teamTurn: state.teamTurn,
      teamMaxTurns: state.teamMaxTurns,
      teamScores: state.teamScores,
      teamWaiting: state.teamWaiting,
    };
  }

  function missionFoundCount() {
    let n = 0;
    for (const m of board.missionWords) if (foundSet.has(m.w)) n++;
    return n;
  }

  function vocabFoundCount() {
    let n = 0;
    for (const v of board.vocabWords) if (foundSet.has(v.w)) n++;
    return n;
  }

  /* ---------- 화면 뼈대 렌더링 ---------- */
  const isTeam = mode === 'team';
  const isMission = mode === 'mission';
  const hasCountdown = mode === 'timed' || mode === 'daily' || isTeam;

  if (typeof document !== 'undefined') document.body.classList.add('in-play');

  root.innerHTML = `
  <div class="play-shell ${isTeam ? 'is-team' : ''} ${isMission ? 'is-mission' : ''}">
    <div class="play-bar card">
      <div class="play-bar-left">
        <button type="button" class="btn sm" id="btnBackHome" aria-label="첫 화면으로 돌아가기">← <span class="hide-xs">나가기</span></button>
        <div class="play-meta">
          <span class="pill mode-pill">${ICONS[modeMeta.icon] || ''} <span id="modeLabel">${esc(modeMeta.name)}${practice ? ' · 연습' : ''}</span></span>
          <strong class="play-scope">${esc(title)}</strong>
          ${subtitle ? `<span class="muted small play-sub">${esc(subtitle)}</span>` : ''}
        </div>
      </div>
      <div class="play-bar-right">
        <button type="button" class="btn sm" id="btnMute" aria-label="효과음 켜고 끄기"></button>
        <button type="button" class="btn sm hide-xs" id="btnPrintPlay" aria-label="이 판 인쇄하기">${ICONS.print} <span>인쇄</span></button>
        <button type="button" class="btn sm navy" id="btnFinishNow"><span class="hide-xs">판 </span>끝내기</button>
      </div>
    </div>

    ${isTeam ? `<div class="team-banner card" id="teamBanner"></div>` : ''}

    <div class="play-arena">
      <section class="board-col">
        <div class="hud-strip">
          ${hasCountdown ? `
            <div class="hud-box timer-box" id="timerBox">
              <span class="hud-k">${isTeam ? '이번 차례' : '남은 시간'}</span>
              <b class="hud-v" id="timerVal">${formatSec(state.timeLeft)}</b>
            </div>` : `
            <div class="hud-box">
              <span class="hud-k">진행</span>
              <b class="hud-v" id="progressVal">0</b>
            </div>`}
          <div class="hud-box">
            <span class="hud-k" id="scoreLabel">${practice ? "연습 점수" : "점수"}</span>
            <b class="hud-v" id="scoreVal">${state.score}</b>
          </div>
          <div class="hud-box">
            <span class="hud-k">단어장</span>
            <b class="hud-v" id="vocabVal">${vocabFoundCount()}/${board.vocabWords.length}</b>
          </div>
          <div class="hud-box">
            <span class="hud-k">찾은 단어</span>
            <b class="hud-v" id="foundVal">${state.foundList.length}</b>
          </div>
        </div>

        <div class="word-stage" id="wordStage" aria-live="polite">
          <div class="word-preview" id="wordPreview"></div>
          <div class="word-fb" id="wordFb"></div>
        </div>

        <div class="dice-tray-wrap">
          <div class="dice-tray size-${size}" id="diceTray">
            <div class="dice-grid size-${size}" id="diceGrid" role="application" aria-label="${size}곱하기${size} 글자 주사위 판"></div>
            <svg class="path-svg" id="hintSvg" aria-hidden="true"></svg>
            <svg class="path-svg" id="pathSvg" aria-hidden="true"></svg>
          </div>
          ${isTeam ? `<div class="turn-overlay hidden" id="turnOverlay"></div>` : ''}
        </div>

        <div class="board-actions">
          <button type="button" class="btn" id="btnClear" aria-label="선택한 글자 지우기">${ICONS.close} 지우기</button>
          <button type="button" class="btn navy big-submit" id="btnSubmit" aria-label="선택한 단어 확인하기">${ICONS.check} 확인</button>
          <button type="button" class="btn" id="btnRotate" aria-label="글자판 90도 돌리기">${ICONS.rotate} 돌리기</button>
        </div>
      </section>

      <aside class="side-col">
        ${isMission ? `
          <div class="card side-card mission-card">
            <div class="side-head">
              <div>
                <h3>${ICONS.compass} 풀이 임무 <span id="missionCount" class="pill gold">${missionFoundCount()}/${board.missionWords.length}</span></h3>
                <p class="small muted">풀이에 맞는 단어를 주사위 판에서 이어 찾아요.</p>
              </div>
              <div class="clue-switch" role="group" aria-label="힌트 종류 선택">
                <button type="button" class="chip-s ${state.clueType === 'en' ? 'on' : ''}" data-clue="en">영영</button>
                <button type="button" class="chip-s ${state.clueType === 'ko' ? 'on' : ''}" data-clue="ko">한국어</button>
                <button type="button" class="chip-s ${state.clueType === 'both' ? 'on' : ''}" data-clue="both">둘 다</button>
              </div>
            </div>
            <div class="mission-list" id="missionList"></div>
          </div>
        ` : ''}

        <div class="card side-card found-card">
          <div class="side-head">
            <h3>찾은 단어 <span class="pill" id="foundBadge">${state.foundList.length}</span></h3>
            <span class="small muted">단어장 단어 ★ ×2점</span>
          </div>
          ${mode === 'relaxed' ? `<div class="relax-bar-wrap"><div class="bar"><i id="relaxBar" style="width:0%"></i></div><span class="small muted" id="relaxStars"></span></div>` : ''}
          <div class="found-list" id="foundList"></div>
          <p class="side-tip small muted">글자를 이어 손을 떼거나, 하나씩 누른 뒤 확인하세요. PC에서는 자판으로도 바로 칠 수 있어요.</p>
        </div>
      </aside>
    </div>
  </div>
  <div id="playPrintHost">${buildPrintSheetHtml({ title, subtitle, board, clueType: state.clueType, mode, rotTurns: state.rotTurns })}</div>
  `;

  const gridEl = root.querySelector('#diceGrid');
  const pathSvg = root.querySelector('#pathSvg');
  const hintSvg = root.querySelector('#hintSvg');
  const wordPreviewEl = root.querySelector('#wordPreview');
  const wordFbEl = root.querySelector('#wordFb');
  const wordStageEl = root.querySelector('#wordStage');
  const scoreValEl = root.querySelector('#scoreVal');
  const vocabValEl = root.querySelector('#vocabVal');
  const foundValEl = root.querySelector('#foundVal');
  const foundBadgeEl = root.querySelector('#foundBadge');
  const foundListEl = root.querySelector('#foundList');
  const timerValEl = root.querySelector('#timerVal');
  const timerBoxEl = root.querySelector('#timerBox');
  const progressValEl = root.querySelector('#progressVal');
  const missionListEl = root.querySelector('#missionList');
  const missionCountEl = root.querySelector('#missionCount');
  const teamBannerEl = root.querySelector('#teamBanner');
  const turnOverlayEl = root.querySelector('#turnOverlay');
  const btnMute = root.querySelector('#btnMute');
  const btnSubmit = root.querySelector('#btnSubmit');
  const btnClear = root.querySelector('#btnClear');
  const btnRotate = root.querySelector('#btnRotate');

  function updateMuteBtn() {
    const m = isMuted();
    btnMute.innerHTML = `${m ? ICONS.soundOff : ICONS.soundOn} <span class="hide-xs">${m ? '소리 꺼짐' : '소리 켜짐'}</span>`;
    btnMute.setAttribute('aria-pressed', m ? 'true' : 'false');
  }
  updateMuteBtn();

  /* ---------- 주사위 격자 렌더링 ---------- */
  const ORIENT_LETTERS = new Set(['m', 'w', 'n', 'z']);

  function renderDiceGrid(animateRoll = false) {
    const visualToCanon = new Array(totalCells);
    for (let c = 0; c < totalCells; c++) {
      visualToCanon[rotateIndex(size, c, state.rotTurns)] = c;
    }

    gridEl.innerHTML = visualToCanon.map((canonIdx, vIdx) => {
      const face = board.grid[canonIdx];
      const disp = faceDisplay(face);
      const delay = animateRoll ? ` style="--d:${(vIdx * 22)}ms"` : '';
      const orientCls = ORIENT_LETTERS.has(face) ? 'has-bar' : '';
      return `<button type="button" class="die ${animateRoll ? 'rolling' : ''} ${face === 'qu' ? 'is-qu' : ''} ${orientCls}" data-canon="${canonIdx}" data-vis="${vIdx}" aria-label="${disp} 주사위 (${coordLabel(size, vIdx)})"${delay}>
        <span class="die-face">${esc(disp)}</span>
        <span class="die-order" aria-hidden="true"></span>
      </button>`;
    }).join('');

    updateSelectionVisuals();
  }

  function updateSelectionVisuals() {
    const orderMap = new Map();
    selectedPath.forEach((c, i) => orderMap.set(c, i + 1));
    const hintSet = new Set(hintPath);

    gridEl.querySelectorAll('.die').forEach(btn => {
      const c = Number(btn.getAttribute('data-canon'));
      const ord = orderMap.get(c);
      btn.classList.toggle('sel', Boolean(ord));
      btn.classList.toggle('sel-start', ord === 1);
      btn.classList.toggle('sel-last', selectedPath.length > 0 && selectedPath[selectedPath.length - 1] === c);
      btn.classList.toggle('hint-cell', hintSet.has(c));
      btn.classList.toggle('hint-start', hintStartCell === c);
      btn.setAttribute('aria-pressed', ord ? 'true' : 'false');
      const ordEl = btn.querySelector('.die-order');
      if (ordEl) ordEl.textContent = ord ? String(ord) : '';
    });

    drawSvgPath(pathSvg, gridEl, selectedPath, 'active');
    drawSvgPath(hintSvg, gridEl, hintPath, 'hint');
    renderWordStage();
  }

  function renderWordStage() {
    const w = pathToWord(board.grid, selectedPath);
    if (w) {
      const letters = selectedPath.map(c => `<span class="prev-ch">${esc(faceDisplay(board.grid[c]))}</span>`).join('');
      const ptsHint = w.length >= 3 ? `<span class="prev-pts">${basePoints(w)}점+</span>` : '';
      wordPreviewEl.innerHTML = `${letters}${ptsHint}`;
      wordPreviewEl.classList.add('has-word');
    } else {
      wordPreviewEl.innerHTML = `<span class="prev-empty">글자를 이어 단어를 만들어요</span>`;
      wordPreviewEl.classList.remove('has-word');
    }

    const fbIcon = feedback.kind === 'ok' || feedback.kind === 'vocab'
      ? ICONS.check
      : feedback.kind === 'miss'
        ? ICONS.close
        : '';
    const vocabBadge = feedback.kind === 'vocab' ? `<span class="pill gold fb-badge">${ICONS.star} 2배</span>` : '';
    wordFbEl.className = `word-fb fb-${feedback.kind}`;
    wordFbEl.innerHTML = `${fbIcon}${vocabBadge}<span>${esc(feedback.text)}</span>`;
    btnSubmit.disabled = w.length < 3;
    btnClear.disabled = selectedPath.length === 0;
  }

  function pulseStage(cls) {
    wordStageEl.classList.remove('pulse-ok', 'pulse-vocab', 'pulse-miss');
    void wordStageEl.offsetWidth;
    wordStageEl.classList.add(cls);
  }

  /* ---------- HUD · 팀전 · 풀이 임무 · 찾은 단어 렌더링 ---------- */
  function renderHud() {
    scoreValEl.textContent = String(state.score);
    vocabValEl.textContent = `${vocabFoundCount()}/${board.vocabWords.length}`;
    foundValEl.textContent = String(state.foundList.length);
    foundBadgeEl.textContent = String(state.foundList.length);

    if (timerValEl) {
      timerValEl.textContent = formatSec(state.timeLeft);
      timerBoxEl?.classList.toggle('low', state.timeLeft <= 15 && state.timeLeft > 0);
    }
    if (progressValEl) {
      if (isMission) {
        progressValEl.textContent = `${missionFoundCount()}/${board.missionWords.length}`;
      } else {
        const pct = board.allWords.size > 0 ? Math.round((state.foundList.length / board.allWords.size) * 100) : 0;
        progressValEl.textContent = `${pct}%`;
      }
    }

    if (mode === 'relaxed') {
      const pct = board.allWords.size > 0 ? Math.min(100, Math.round((state.foundList.length / board.allWords.size) * 100)) : 0;
      const bar = root.querySelector('#relaxBar');
      if (bar) bar.style.width = `${pct}%`;
      const st = computeStars({
        mode: 'relaxed',
        foundCount: state.foundList.length,
        totalWords: board.allWords.size,
        vocabFound: vocabFoundCount(),
        vocabTotal: board.vocabWords.length,
        score: state.score,
      });
      const starsEl = root.querySelector('#relaxStars');
      if (starsEl) starsEl.innerHTML = `${starsHtml(st)} (${state.foundList.length}/${board.allWords.size}개)`;
    }

    if (isTeam && teamBannerEl) {
      const activeTeam = state.teamTurn % 2;
      const roundNo = Math.floor(state.teamTurn / 2) + 1;
      const maxRounds = Math.ceil(state.teamMaxTurns / 2);
      teamBannerEl.innerHTML = `
        <div class="team-pill team-a ${activeTeam === 0 ? 'on' : ''}">
          <span class="team-mark">▲</span>
          <div><b>A팀</b><small>${activeTeam === 0 ? '지금 차례' : '대기 중'}</small></div>
          <strong class="team-pts">${state.teamScores[0]}점</strong>
        </div>
        <div class="team-mid">
          <span class="pill">${roundNo} / ${maxRounds} 라운드</span>
          <span class="small muted">30초씩 번갈아 찾기</span>
        </div>
        <div class="team-pill team-b ${activeTeam === 1 ? 'on' : ''}">
          <span class="team-mark">●</span>
          <div><b>B팀</b><small>${activeTeam === 1 ? '지금 차례' : '대기 중'}</small></div>
          <strong class="team-pts">${state.teamScores[1]}점</strong>
        </div>`;
    }
  }

  function renderMissionList() {
    if (!isMission || !missionListEl) return;
    if (missionCountEl) missionCountEl.textContent = `${missionFoundCount()}/${board.missionWords.length}`;

    if (board.missionWords.length === 0) {
      missionListEl.innerHTML = `<p class="muted small">이 판에 심을 단어장 단어가 부족해요. 자유롭게 단어를 찾아 보세요!</p>`;
      return;
    }

    missionListEl.innerHTML = board.missionWords.map((item, idx) => {
      const done = foundSet.has(item.w);
      const hLv = state.hintLevels.get(item.w) || 0;
      const showing = hLv >= 2 && hintWord === item.w;
      const maskHtml = hLv >= 1
        ? `<span class="m-mask-letters">${esc(item.w[0].toUpperCase())} ${'_ '.repeat(item.w.length - 1).trim()}</span> <span class="m-len">(${item.w.length}글자)</span>`
        : `<span class="m-len">${item.w.length}글자</span>`;

      if (done) {
        const koBit = item.ko ? `<span class="m-done-ko">${esc(item.ko)}</span>` : '';
        const enBit = item.en && state.clueType !== 'ko'
          ? `<p class="m-done-en">${formatEnClueHtml(item.en)}</p>`
          : '';
        return `
        <div class="m-item done">
          <div class="m-top">
            <span class="m-num">${ICONS.check}</span>
            <strong class="m-word">${esc(item.w)}</strong>
            ${koBit}
            <span class="pill ok">찾음</span>
            <button type="button" class="btn sm tts-btn m-done-tts" data-speak="${esc(item.w)}" aria-label="${esc(item.w)} 발음 듣기">${ICONS.speaker}</button>
          </div>
          ${enBit}
        </div>`;
      }

      return `
      <div class="m-item">
        <div class="m-top">
          <span class="m-num">${idx + 1}</span>
          <span class="m-mask">${maskHtml}</span>
          <button type="button" class="btn sm hint-btn" data-hint-word="${esc(item.w)}" ${showing ? 'disabled' : ''}>
            ${ICONS.bulb} ${hLv === 0 ? '첫 글자' : showing ? '길 표시됨' : '길 보기'}
          </button>
        </div>
        ${renderClueBlock(item, state.clueType, true)}
      </div>`;
    }).join('');
  }

  function renderFoundList() {
    if (state.foundList.length === 0) {
      foundListEl.innerHTML = `<p class="muted small empty-found">아직 찾은 단어가 없어요. 3글자 이상 이어 보세요!</p>`;
      return;
    }
    foundListEl.innerHTML = state.foundList.map(entry => {
      const meta = board.vocabMap.get(entry.word);
      const teamMark = isTeam ? `<span class="team-tag t${entry.team}">${entry.team === 0 ? '▲ A' : '● B'}</span>` : '';
      return `
      <div class="f-item ${entry.isVocab ? 'is-vocab' : ''}">
        <div class="f-main">
          <div class="f-head">
            ${teamMark}
            <strong class="f-word">${esc(entry.word)}</strong>
            ${entry.isVocab ? `<span class="pill gold">${ICONS.star} ×2</span>` : ''}
            <span class="f-pts">+${entry.points}점</span>
          </div>
          ${meta ? `<div class="f-def">${meta.ko ? `<span class="f-ko">${esc(meta.ko)}</span>` : ''}${meta.en ? `<span class="f-en">${formatEnClueHtml(meta.en)}</span>` : ''}</div>` : ''}
        </div>
        <button type="button" class="btn sm tts-btn" data-speak="${esc(entry.word)}" aria-label="${esc(entry.word)} 발음 듣기">${ICONS.speaker}</button>
      </div>`;
    }).join('');
  }

  /* ---------- 단어 제출 처리 ---------- */
  function submitCurrent() {
    if (state.finished || state.teamWaiting) return;
    const res = evaluateSubmission(board, selectedPath, foundSet);
    typedBuffer = '';

    if (res.status === 'short' || res.status === 'badpath') {
      feedback = { kind: 'info', text: '3글자 이상 이어 주세요.' };
      selectedPath = [];
      updateSelectionVisuals();
      return;
    }

    if (res.status === 'dup') {
      playDup();
      feedback = { kind: 'dup', text: `"${res.word}" — 이미 찾은 단어예요.` };
      selectedPath = [];
      pulseStage('pulse-miss');
      updateSelectionVisuals();
      return;
    }

    if (res.status === 'invalid') {
      playMiss();
      feedback = { kind: 'miss', text: `"${res.word}" — 사전에 없는 단어예요.` };
      selectedPath = [];
      pulseStage('pulse-miss');
      updateSelectionVisuals();
      return;
    }

    // 정답!
    foundSet.add(res.word);
    const activeTeam = isTeam ? (state.teamTurn % 2) : 0;
    state.foundList.unshift({
      word: res.word,
      points: res.points,
      isVocab: res.isVocab,
      team: activeTeam,
    });
    state.score += res.points;
    if (isTeam) state.teamScores[activeTeam] += res.points;

    // 힌트 경로와 일치하면 힌트 지우기
    if (hintWord === res.word) {
      hintWord = '';
      hintPath = [];
      hintStartCell = -1;
    }

    if (res.isVocab) {
      playVocab();
      const koBit = res.vocabItem?.ko ? ` (${res.vocabItem.ko})` : '';
      feedback = { kind: 'vocab', text: `단어장 단어 "${res.word}"${koBit} +${res.points}점!` };
      pulseStage('pulse-vocab');
    } else {
      playOk();
      feedback = { kind: 'ok', text: `맞음! "${res.word}" +${res.points}점` };
      pulseStage('pulse-ok');
    }

    selectedPath = [];
    renderHud();
    renderMissionList();
    renderFoundList();
    updateSelectionVisuals();
    onPersist(snapshot());

    // 풀이 임무 완수 체크
    if (isMission && board.missionWords.length > 0 && missionFoundCount() >= board.missionWords.length) {
      showToast(`임무 단어 ${board.missionWords.length}개를 모두 찾았어요!`);
      clearTimeout(finishTimer);
      finishTimer = setTimeout(() => finishGame(), 750);
    }
  }

  /* ---------- 포인터 드래그 + 누르기 겸용 입력 ---------- */
  let isDragging = false;
  let activePointerId = null;
  let dragMoved = false;
  let tapSubmitOnUp = false;

  function findHitDie(clientX, clientY) {
    const dice = gridEl.querySelectorAll('.die');
    for (let i = 0; i < dice.length; i++) {
      const el = dice[i];
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const rad = Math.min(r.width, r.height) * 0.43;
      const dx = clientX - cx;
      const dy = clientY - cy;
      if (dx * dx + dy * dy <= rad * rad) {
        return Number(el.getAttribute('data-canon'));
      }
    }
    return -1;
  }

  function onGridPointerDown(e) {
    if (state.finished || state.teamWaiting || isDragging) return;
    const die = e.target.closest('.die');
    if (!die) return;
    e.preventDefault();
    const canon = Number(die.getAttribute('data-canon'));

    typedBuffer = '';
    isDragging = true;
    activePointerId = e.pointerId;
    dragMoved = false;
    tapSubmitOnUp = false;

    const len = selectedPath.length;
    if (len === 0) {
      selectedPath = [canon];
      playStep(0);
    } else if (selectedPath[len - 1] === canon) {
      // 마지막 글자를 다시 누름 -> 드래그하지 않고 떼면 제출
      tapSubmitOnUp = true;
    } else if (len >= 2 && selectedPath[len - 2] === canon) {
      selectedPath.pop();
      playBack();
    } else if (areAdjacent(size, selectedPath[len - 1], canon) && !selectedPath.includes(canon)) {
      selectedPath.push(canon);
      playStep(selectedPath.length - 1);
    } else {
      selectedPath = [canon];
      playStep(0);
    }
    updateSelectionVisuals();
  }

  function onWindowPointerMove(e) {
    if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    const hit = findHitDie(e.clientX, e.clientY);
    if (hit === -1) return;
    const len = selectedPath.length;
    if (len === 0) return;
    const last = selectedPath[len - 1];
    if (hit === last) return;

    dragMoved = true;
    tapSubmitOnUp = false;
    if (len >= 2 && selectedPath[len - 2] === hit) {
      selectedPath.pop();
      playBack();
      updateSelectionVisuals();
    } else if (areAdjacent(size, last, hit) && !selectedPath.includes(hit)) {
      selectedPath.push(hit);
      playStep(selectedPath.length - 1);
      updateSelectionVisuals();
    }
  }

  function onWindowPointerUp(e) {
    if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    isDragging = false;
    activePointerId = null;

    if (e.type === 'pointercancel') {
      selectedPath = [];
      updateSelectionVisuals();
      return;
    }
    if (dragMoved) {
      if (selectedPath.length >= 2 || pathToWord(board.grid, selectedPath).length >= 3) {
        submitCurrent();
      }
      return;
    }
    if (tapSubmitOnUp) {
      tapSubmitOnUp = false;
      if (pathToWord(board.grid, selectedPath).length >= 3) {
        submitCurrent();
      } else {
        selectedPath = [];
        updateSelectionVisuals();
      }
    }
  }

  /* ---------- PC 키보드 입력 (한글 IME 상태에서도 event.code로 동작) ---------- */
  function onKeyDown(e) {
    if (state.finished || state.teamWaiting) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.querySelector('.mvt-ov')) return;

    const code = e.code || '';
    const m = /^Key([A-Z])$/.exec(code);
    if (m) {
      e.preventDefault();
      const ch = m[1].toLowerCase();
      const nextBuf = typedBuffer + ch;
      const p = findPathForTyped(board.grid, size, nextBuf);
      if (p.length > 0) {
        typedBuffer = nextBuf;
        selectedPath = p;
        playStep(p.length - 1);
        updateSelectionVisuals();
      } else {
        playMiss();
        pulseStage('pulse-miss');
      }
      return;
    }

    if (code === 'Backspace') {
      if (typedBuffer.length > 0) {
        e.preventDefault();
        typedBuffer = typedBuffer.slice(0, -1);
        selectedPath = typedBuffer ? findPathForTyped(board.grid, size, typedBuffer) : [];
        playBack();
        updateSelectionVisuals();
      } else if (selectedPath.length > 0) {
        e.preventDefault();
        selectedPath.pop();
        playBack();
        updateSelectionVisuals();
      }
      return;
    }

    if (code === 'Enter' || code === 'NumpadEnter') {
      if (e.repeat) { e.preventDefault(); return; }
      if (selectedPath.length > 0) {
        e.preventDefault();
        submitCurrent();
      }
      return;
    }

    if (code === 'Escape') {
      if (selectedPath.length > 0) {
        e.preventDefault();
        typedBuffer = '';
        selectedPath = [];
        updateSelectionVisuals();
      }
    }
  }

  /* ---------- 팀전 차례 전환 오버레이 ---------- */
  function showTurnOverlay() {
    if (!turnOverlayEl) return;
    const nextTeam = state.teamTurn % 2;
    const teamName = nextTeam === 0 ? 'A팀 ▲' : 'B팀 ●';
    const roundNo = Math.floor(state.teamTurn / 2) + 1;
    state.teamWaiting = true;
    typedBuffer = '';
    isDragging = false;
    selectedPath = [];
    updateSelectionVisuals();
    turnOverlayEl.classList.remove('hidden');
    turnOverlayEl.innerHTML = `
      <div class="turn-card card">
        <p class="pill gold">${roundNo}라운드</p>
        <h3>이제 <strong>${teamName}</strong> 차례예요!</h3>
        <p class="muted">30초 동안 글자를 이어 단어를 찾아요.</p>
        <button type="button" class="btn navy big" id="btnStartTurn">준비됐어요 · 시작!</button>
      </div>`;
    turnOverlayEl.querySelector('#btnStartTurn')?.addEventListener('click', () => {
      if (!state.teamWaiting || state.finished) return;
      state.teamWaiting = false;
      startClock();
      state.timeLeft = 30;
      turnOverlayEl.classList.add('hidden');
      playRoll();
      renderHud();
      onPersist(snapshot());
    });
  }

  /* ---------- 타이머 루프 ---------- */
  let tickInterval = null;
  let finishTimer = null;
  function startClock() {
    clearInterval(tickInterval);
    tickInterval = setInterval(() => {
      if (state.finished || state.teamWaiting) return;
      state.elapsedSec++;
      if (hasCountdown) {
        state.timeLeft = Math.max(0, state.timeLeft - 1);
        if (state.timeLeft > 0 && state.timeLeft <= 10) playTick();
        renderHud();
        if (state.timeLeft <= 0) {
          if (isTeam && state.teamTurn + 1 < state.teamMaxTurns) {
            state.teamTurn++;
            playFinish();
            renderHud();
            showTurnOverlay();
            onPersist(snapshot());
          } else {
            finishGame();
          }
        }
      }
      if (!state.finished && state.elapsedSec % 5 === 0) onPersist(snapshot());
    }, 1000);
  }

  if (!shotPreset) startClock();

  /* ---------- 판 종료 ---------- */
  function finishGame() {
    if (state.finished) return;
    state.finished = true;
    clearInterval(tickInterval);
    playFinish();

    const items = buildSessionItems(board, foundSet, state.hintLevels, mode);
    const longestWord = state.foundList.reduce((best, cur) => (cur.word.length > best.length ? cur.word : best), '');
    const stars = computeStars({
      mode,
      foundCount: state.foundList.length,
      totalWords: board.allWords.size,
      vocabFound: vocabFoundCount(),
      vocabTotal: board.vocabWords.length,
      missionFound: missionFoundCount(),
      missionTotal: board.missionWords.length,
      score: state.score,
    });

    onFinish({
      practice,
      board,
      mode,
      clueType: state.clueType,
      title,
      subtitle,
      score: state.score,
      stars,
      sec: state.elapsedSec,
      hints: state.hintsUsed,
      foundList: state.foundList.slice(),
      foundSet: new Set(foundSet),
      longestWord,
      items,
      teamScores: isTeam ? state.teamScores.slice() : null,
      extra: {
        size: board.size,
        seed: board.seed,
        totalFound: state.foundList.length,
        vocabFound: vocabFoundCount(),
        vocabTotal: board.vocabWords.length,
        boardWords: board.allWords.size,
        longestWord,
        stars,
        ...(isTeam ? { teamScores: state.teamScores.slice() } : {}),
      },
    });
  }

  /* ---------- 버튼 & 이벤트 바인딩 ---------- */
  gridEl.addEventListener('pointerdown', onGridPointerDown);
  window.addEventListener('pointermove', onWindowPointerMove);
  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerUp);
  window.addEventListener('keydown', onKeyDown);

  const onResize = () => {
    drawSvgPath(pathSvg, gridEl, selectedPath, 'active');
    drawSvgPath(hintSvg, gridEl, hintPath, 'hint');
  };
  window.addEventListener('resize', onResize);

  btnSubmit.addEventListener('click', submitCurrent);
  btnClear.addEventListener('click', () => {
    typedBuffer = '';
    selectedPath = [];
    playBack();
    updateSelectionVisuals();
  });
  btnRotate.addEventListener('click', () => {
    state.rotTurns = (state.rotTurns + 1) % 4;
    playRoll();
    renderDiceGrid(false);
    onPersist(snapshot());
  });
  btnMute.addEventListener('click', () => {
    toggleMute();
    updateMuteBtn();
  });
  function preparePrint() {
    if (state.finished) return;
    practice = true;
    ctx.onPrint?.();
    root.querySelector('#modeLabel').textContent = modeMeta.name + ' · 연습';
    root.querySelector('#scoreLabel').textContent = '연습 점수';
    const host = root.querySelector('#playPrintHost');
    if (host) host.innerHTML = buildPrintSheetHtml({ title, subtitle, board, clueType: state.clueType, mode, rotTurns: state.rotTurns });
  }
  window.addEventListener('beforeprint', preparePrint);
  root.querySelector('#btnPrintPlay')?.addEventListener('click', () => window.print());
  root.querySelector('#btnFinishNow')?.addEventListener('click', () => finishGame());
  root.querySelector('#btnBackHome')?.addEventListener('click', () => {
    if (state.finished) return;
    state.finished = true;
    clearTimeout(finishTimer);
    clearInterval(tickInterval);
    onPersist(snapshot());
    onExit();
  });

  // 힌트 종류 전환 (풀이 임무)
  root.querySelectorAll('[data-clue]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.clueType = btn.getAttribute('data-clue') || 'both';
      root.querySelectorAll('[data-clue]').forEach(b => b.classList.toggle('on', b === btn));
      renderMissionList();
      onPersist(snapshot());
    });
  });

  // 풀이 임무 도움 단추 (1단계: 첫 글자, 2단계: 길 보여 주기)
  missionListEl?.addEventListener('click', e => {
    const btn = e.target.closest('[data-hint-word]');
    if (!btn) return;
    const w = btn.getAttribute('data-hint-word');
    if (!w || foundSet.has(w)) return;
    const cur = state.hintLevels.get(w) || 0;
    const next = Math.min(2, cur + 1);
    state.hintLevels.set(w, next);
    hintWord = w;
    if (next > cur) state.hintsUsed++;
    const p = board.allWords.get(w) || [];
    if (next === 1 && p.length > 0) {
      hintStartCell = p[0];
      hintPath = [];
      showToast(`첫 글자 위치(${coordLabel(size, rotateIndex(size, p[0], state.rotTurns))})를 밝혔어요.`);
    } else if (next >= 2 && p.length > 0) {
      hintStartCell = p[0];
      hintPath = p.slice();
      showToast('글자판에 길을 표시했어요. 따라 이어 보세요!');
    }
    playStep(3);
    renderMissionList();
    updateSelectionVisuals();
    onPersist(snapshot());
  });

  function persistProgress() {
    if (!state.finished && !shotPreset) onPersist(snapshot());
  }
  window.addEventListener('pagehide', persistProgress);
  document.addEventListener('visibilitychange', persistProgress);
  if (!shotPreset && isMission && board.missionWords.length && missionFoundCount() === board.missionWords.length) {
    finishTimer = setTimeout(finishGame, 750);
  }

  // 초기 렌더
  renderDiceGrid(isRolling);
  if (isRolling) {
    playRoll();
    setTimeout(() => {
      gridEl.querySelectorAll('.die.rolling').forEach(d => d.classList.remove('rolling'));
    }, 550);
  }
  renderHud();
  renderMissionList();
  renderFoundList();
  if (isTeam && state.teamWaiting) showTurnOverlay();
  requestAnimationFrame(onResize);

  return function cleanup() {
    persistProgress();
    window.removeEventListener('beforeprint', preparePrint);
    window.removeEventListener('pagehide', persistProgress);
    document.removeEventListener('visibilitychange', persistProgress);
    clearInterval(tickInterval);
    clearTimeout(finishTimer);
    if (typeof document !== 'undefined') document.body.classList.remove('in-play');
    gridEl.removeEventListener('pointerdown', onGridPointerDown);
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerUp);
    window.removeEventListener('pointercancel', onWindowPointerUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
  };
}

/* ==================== 결과 & 단어 정리 화면 ==================== */

export function mountResult(root, result, callbacks = {}) {
  bindGlobalTts();
  const {
    onPlayAgain = () => {},
    onRetryMissed = () => {},
    onHome = () => {},
    onRetrySave = null,
    saveState = { status: 'idle', message: '' },
    highlightWord = null,
  } = callbacks;

  const { board, mode, clueType, title, subtitle, score, stars, sec, foundList, foundSet, longestWord, teamScores } = result;
  const size = board.size;

  const missedVocab = board.vocabWords.filter(v => !foundSet.has(v.w));
  const foundVocab = board.vocabWords.filter(v => foundSet.has(v.w));
  const foundRegular = foundList.filter(x => !x.isVocab);
  const missedOther = Array.from(board.allWords.keys())
    .filter(w => !foundSet.has(w) && !board.vocabMap.has(w))
    .sort((a, b) => b.length - a.length || a.localeCompare(b));

  const teamHeadline = teamScores
    ? (teamScores[0] > teamScores[1]
        ? `A팀 ▲ 승리! (${teamScores[0]} : ${teamScores[1]})`
        : teamScores[1] > teamScores[0]
          ? `B팀 ● 승리! (${teamScores[1]} : ${teamScores[0]})`
          : `멋진 무승부! (${teamScores[0]} : ${teamScores[1]})`)
    : '';

  root.innerHTML = `
  <div class="result-shell">
    <div id="saveBanner"></div>

    <section class="card result-hero">
      <div class="result-hero-top">
        <div>
          <span class="pill mode-pill">${esc(MODE_INFO[mode]?.name || '놀이 완료')}${result.practice ? ' · 연습' : ''}</span>
          <h2>${teamHeadline ? esc(teamHeadline) : '수고했어요! 오늘의 단어를 정리해요'}</h2>
          <p class="muted small">${esc(title)}${subtitle ? ` · ${esc(subtitle)}` : ''} · ${size}×${size} 판</p>
        </div>
        <div class="result-stars">${starsHtml(stars)}</div>
      </div>

      <div class="kpis result-kpis">
        <div><span>${result.practice ? '연습 점수 (기록 0점)' : '총 점수'}</span><b>${score}점</b></div>
        <div><span>단어장 단어</span><b>${foundVocab.length} / ${board.vocabWords.length}</b></div>
        <div><span>찾은 전체 단어</span><b>${foundList.length} / ${board.allWords.size}</b></div>
        <div><span>가장 긴 단어</span><b>${longestWord ? esc(longestWord) : '—'}</b></div>
        <div><span>걸린 시간</span><b>${formatSec(sec)}</b></div>
      </div>

      <div class="row-btns">
        ${missedVocab.length > 0 ? `<button type="button" class="btn navy" id="btnRetryMissed">${ICONS.compass} 틀린 단어만 다시 하기 (${missedVocab.length})</button>` : ''}
        <button type="button" class="btn" id="btnPlayAgain">${ICONS.dice} 같은 설정으로 새 판</button>
        <button type="button" class="btn" id="btnPrintResult">${ICONS.print} 인쇄하기</button>
        <button type="button" class="btn" id="btnResultHome">첫 화면으로</button>
      </div>
    </section>

    <div class="result-body">
      <aside class="card review-board-card">
        <div class="side-head">
          <h3>${ICONS.path} 판에서 길 보기</h3>
          <span class="pill" id="previewWordPill">단어를 눌러 보세요</span>
        </div>
        <div class="dice-tray review-tray size-${size}">
          <div class="dice-grid size-${size}" id="reviewGrid"></div>
          <svg class="path-svg" id="reviewSvg" aria-hidden="true"></svg>
        </div>
        <p class="small muted center-t" id="previewCoords">오른쪽 단어를 누르면 주사위 판에서 숨은 길을 보여 줘요.</p>
      </aside>

      <section class="study-col">
        <div class="card study-sec">
          <div class="side-head">
            <h3>못 찾은 단어장 단어 <span class="pill bad">${missedVocab.length}개</span></h3>
            <span class="small muted">발음을 듣고 판에서 길을 확인해요</span>
          </div>
          ${missedVocab.length === 0
            ? `<p class="ok-note">${ICONS.check} 이 판의 단어장 단어를 모두 찾았어요!</p>`
            : `<div class="study-list">${missedVocab.map(v => renderStudyWordRow(v, false, board)).join('')}</div>`}
        </div>

        <div class="card study-sec">
          <div class="side-head">
            <h3>찾은 단어 <span class="pill ok">${foundList.length}개</span></h3>
          </div>
          ${foundVocab.length > 0 ? `
            <p class="small muted sec-sub">단어장 단어 (★ 점수 2배)</p>
            <div class="study-list">${foundVocab.map(v => renderStudyWordRow(v, true, board)).join('')}</div>
          ` : ''}
          ${foundRegular.length > 0 ? `
            <p class="small muted sec-sub">사전 단어 (${foundRegular.length}개)</p>
            <div class="word-chips">${foundRegular.map(x => `
              <button type="button" class="w-chip ok" data-show-path="${esc(x.word)}">
                <b>${esc(x.word)}</b><small>+${x.points}</small>
              </button>`).join('')}</div>
          ` : ''}
          ${foundList.length === 0 ? `<p class="muted small">찾은 단어가 아직 없어요.</p>` : ''}
        </div>

        <div class="card study-sec">
          <details class="other-words">
            <summary>그 밖의 못 찾은 사전 단어 (${missedOther.length}개 펼쳐 보기)</summary>
            <div class="word-chips">${missedOther.slice(0, 120).map(w => `
              <button type="button" class="w-chip" data-show-path="${esc(w)}">${esc(w)}</button>`).join('')}
              ${missedOther.length > 120 ? `<span class="small muted">외 ${missedOther.length - 120}개</span>` : ''}
            </div>
          </details>
        </div>
      </section>
    </div>
  </div>
  ${buildPrintSheetHtml({ title, subtitle, board, clueType, mode })}
  `;

  const saveBannerEl = root.querySelector('#saveBanner');
  function renderSaveBanner(st) {
    if (!saveBannerEl) return;
    if (st.status === 'saving') {
      saveBannerEl.innerHTML = `<div class="card save-bar saving"><span class="save-msg">기록을 저장하는 중이에요…</span></div>`;
    } else if (st.status === 'error') {
      saveBannerEl.innerHTML = `<div class="card save-bar err-bar">
        <span class="save-msg"><strong>저장하지 못했어요.</strong> ${esc(st.message || '잠시 뒤 다시 시도해 주세요.')} (결과는 그대로 남아 있어요)</span>
        <button type="button" class="btn red sm" id="btnRetrySave">다시 저장</button>
      </div>`;
      saveBannerEl.querySelector('#btnRetrySave')?.addEventListener('click', () => onRetrySave && onRetrySave());
    } else if (st.status === 'saved') {
      saveBannerEl.innerHTML = `<div class="card save-bar saved"><span class="save-msg">${ICONS.check} <span>${esc(st.message || '기록을 저장했어요.')}</span></span></div>`;
    } else {
      saveBannerEl.innerHTML = '';
    }
  }
  renderSaveBanner(saveState);

  const reviewGrid = root.querySelector('#reviewGrid');
  const reviewSvg = root.querySelector('#reviewSvg');
  const previewPill = root.querySelector('#previewWordPill');
  const previewCoords = root.querySelector('#previewCoords');
  const REVIEW_ORIENT = new Set(['m', 'w', 'n', 'z']);

  reviewGrid.innerHTML = board.grid.map((face, idx) => `
    <div class="die review-die ${face === 'qu' ? 'is-qu' : ''} ${REVIEW_ORIENT.has(face) ? 'has-bar' : ''}" data-canon="${idx}">
      <span class="die-face">${esc(faceDisplay(face))}</span>
      <span class="die-order" aria-hidden="true"></span>
    </div>`).join('');

  let currentPreviewWord = null;
  function showWordPath(word) {
    const p = board.allWords.get(word);
    if (!p) return;
    currentPreviewWord = word;
    const ordMap = new Map();
    p.forEach((c, i) => ordMap.set(c, i + 1));
    reviewGrid.querySelectorAll('.die').forEach(el => {
      const c = Number(el.getAttribute('data-canon'));
      const ord = ordMap.get(c);
      el.classList.toggle('sel', Boolean(ord));
      el.classList.toggle('sel-start', ord === 1);
      const oEl = el.querySelector('.die-order');
      if (oEl) oEl.textContent = ord ? String(ord) : '';
    });
    drawSvgPath(reviewSvg, reviewGrid, p, 'review');
    previewPill.textContent = word.toUpperCase();
    previewCoords.textContent = `위치: ${p.map(idx => coordLabel(size, idx)).join(' → ')}`;

    root.querySelectorAll('[data-show-path]').forEach(el => {
      el.classList.toggle('active-path', el.getAttribute('data-show-path') === word);
    });
  }

  const onRootClick = e => {
    const btn = e.target.closest('[data-show-path]');
    if (!btn) return;
    const w = btn.getAttribute('data-show-path');
    if (w) {
      showWordPath(w);
      const rect = reviewGrid.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        reviewGrid.scrollIntoView({ block: 'center' });
      }
    }
  };
  root.addEventListener('click', onRootClick);

  const onResize = () => {
    if (currentPreviewWord) showWordPath(currentPreviewWord);
  };
  window.addEventListener('resize', onResize);

  root.querySelector('#btnPlayAgain')?.addEventListener('click', () => onPlayAgain());
  root.querySelector('#btnRetryMissed')?.addEventListener('click', () => onRetryMissed(missedVocab));
  root.querySelector('#btnPrintResult')?.addEventListener('click', () => window.print());
  root.querySelector('#btnResultHome')?.addEventListener('click', () => onHome());

  const initialWord = highlightWord || (missedVocab[0]?.w) || (foundVocab[0]?.w) || (foundList[0]?.word);
  if (initialWord) {
    requestAnimationFrame(() => showWordPath(initialWord));
  }

  return {
    updateSaveState: renderSaveBanner,
    cleanup() {
      root.removeEventListener('click', onRootClick);
      window.removeEventListener('resize', onResize);
    },
  };
}

function renderStudyWordRow(v, isFound, board) {
  const enHtml = v.en ? formatEnClueHtml(v.en) : '';
  const pts = basePoints(v.w) * 2;
  return `
  <article class="study-row ${isFound ? 'found' : 'missed'}">
    <div class="study-top">
      <div class="study-word-wrap">
        <strong class="study-word">${esc(v.w)}</strong>
        ${v.pos ? `<span class="pos-tag">${esc(v.pos)}</span>` : ''}
        ${isFound ? `<span class="pill gold">${ICONS.star} +${pts}점</span>` : `<span class="pill bad">못 찾음</span>`}
      </div>
      <div class="study-btns">
        <button type="button" class="btn sm tts-btn" data-speak="${esc(v.w)}" aria-label="${esc(v.w)} 발음 듣기">${ICONS.speaker} 듣기</button>
        <button type="button" class="btn sm" data-show-path="${esc(v.w)}" aria-label="${esc(v.w)} 판에서 길 보기">${ICONS.path} 길 보기</button>
      </div>
    </div>
    ${v.ko ? `<p class="study-ko">${esc(v.ko)}</p>` : ''}
    ${enHtml ? `<p class="study-en">${enHtml}</p>` : ''}
    ${v.ex ? `<p class="study-ex"><span>${esc(v.ex)}</span>${v.exKo ? `<br><small class="muted">${esc(v.exKo)}</small>` : ''}</p>` : ''}
  </article>`;
}
