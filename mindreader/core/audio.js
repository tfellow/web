/**
 * MY Mind Reader — WebAudio Sound Effects & SpeechSynthesis (en-US)
 */

const MUTE_KEY = 'mindreader_sound_muted';
let ctx = null;

export function isMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}

export function setMuted(val) {
  try { localStorage.setItem(MUTE_KEY, val ? '1' : '0'); } catch {}
}

export function toggleMuted() {
  const next = !isMuted();
  setMuted(next);
  return next;
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') {
    try { ctx.resume(); } catch {}
  }
  return ctx;
}

function tone(freq, startOffset, duration, gainPeak = 0.06, type = 'sine') {
  if (isMuted()) return;
  const ac = getCtx();
  if (!ac) return;
  try {
    const t0 = ac.currentTime + startOffset;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  } catch {}
}

export function playTap() {
  tone(520, 0, 0.07, 0.045, 'triangle');
}

export function playConfident() {
  tone(523.25, 0, 0.11, 0.05, 'triangle');
  tone(659.25, 0.09, 0.16, 0.055, 'triangle');
}

export function playSuccess() {
  tone(523.25, 0, 0.12, 0.055, 'triangle');
  tone(659.25, 0.10, 0.12, 0.055, 'triangle');
  tone(783.99, 0.20, 0.22, 0.06, 'sine');
}

export function playOops() {
  tone(330, 0, 0.12, 0.045, 'sine');
  tone(261.63, 0.11, 0.18, 0.045, 'sine');
}

/**
 * Speak English text using en-US Web Speech API.
 * Works even when speechSynthesis.getVoices() is initially empty.
 */
export function speak(text, { rate = 0.94 } = {}) {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'en-US';
    u.rate = rate;
    const voices = synth.getVoices ? synth.getVoices() : [];
    if (voices && voices.length) {
      const enUs = voices.find(v => /^en[-_]US/i.test(v.lang))
        || voices.find(v => /^en/i.test(v.lang));
      if (enUs) u.voice = enUs;
    }
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeak() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}
