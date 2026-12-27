/* MY Word Dice — WebAudio 촉감 효과음 (작고 부드러운 나무·종소리, 끄기 지원) */

const STORAGE_KEY = 'worddice_sound_muted';
let ctx = null;

export function isMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted) {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {}
}

export function toggleMute() {
  const next = !isMuted();
  setMuted(next);
  if (!next) playStep(2);
  return next;
}

function getCtx() {
  if (isMuted()) return null;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    try { ctx = new AC(); } catch { return null; }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq, dur, type = 'triangle', vol = 0.08, delay = 0) {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

const SCALE = [330, 370, 415, 494, 554, 659, 740, 831];

/** 글자를 이을 때 (단계가 올라갈수록 음이 높아짐) */
export function playStep(stepIndex = 0) {
  const f = SCALE[Math.min(stepIndex, SCALE.length - 1)];
  tone(f, 0.08, 'sine', 0.065);
}

/** 한 칸 뒤로 갈 때 */
export function playBack() {
  tone(280, 0.07, 'sine', 0.05);
}

/** 일반 사전 단어 정답 */
export function playOk() {
  tone(523.25, 0.11, 'triangle', 0.08, 0);
  tone(659.25, 0.16, 'triangle', 0.08, 0.065);
}

/** 단어장 단어 정답 (2배 점수 + 반짝 화음) */
export function playVocab() {
  tone(523.25, 0.12, 'triangle', 0.085, 0);
  tone(659.25, 0.12, 'triangle', 0.085, 0.06);
  tone(783.99, 0.18, 'triangle', 0.09, 0.12);
  tone(1046.5, 0.24, 'sine', 0.07, 0.18);
}

/** 이미 찾은 단어 */
export function playDup() {
  tone(340, 0.09, 'sine', 0.055, 0);
  tone(310, 0.1, 'sine', 0.05, 0.07);
}

/** 사전에 없는 단어 */
export function playMiss() {
  tone(210, 0.12, 'triangle', 0.065, 0);
  tone(175, 0.14, 'triangle', 0.055, 0.07);
}

/** 주사위 굴리기 (부드러운 나무 탁탁 소리) */
export function playRoll() {
  const freqs = [240, 310, 270, 360, 295];
  freqs.forEach((f, i) => {
    tone(f, 0.045, 'triangle', 0.045, i * 0.038);
  });
}

/** 남은 시간 10초 이하 똑딱 */
export function playTick() {
  tone(880, 0.04, 'sine', 0.035);
}

/** 판 완료 축하음 */
export function playFinish() {
  tone(523.25, 0.14, 'triangle', 0.08, 0);
  tone(659.25, 0.14, 'triangle', 0.08, 0.09);
  tone(783.99, 0.16, 'triangle', 0.08, 0.18);
  tone(1046.5, 0.34, 'triangle', 0.09, 0.27);
}
