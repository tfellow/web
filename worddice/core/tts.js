/* MY Word Dice — 영어 발음 재생 (Web Speech API, en-US, 목소리 목록 비어도 동작) */

let pickedVoice = null;

function pickVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
  if (!voices || voices.length === 0) return null;
  pickedVoice =
    voices.find(v => /^en[-_]US$/i.test(v.lang) && /google|samantha|aria|jenny|natural/i.test(v.name)) ||
    voices.find(v => /^en[-_]US$/i.test(v.lang)) ||
    voices.find(v => /^en/i.test(v.lang)) ||
    null;
  return pickedVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.addEventListener) {
  window.speechSynthesis.addEventListener('voiceschanged', pickVoice);
}

export function speakWord(text, rate = 0.94) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const clean = String(text || '').trim();
  if (!clean) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'en-US';
    u.rate = rate;
    const v = pickedVoice || pickVoice();
    if (v) u.voice = v; // 목소리 목록이 비어 있어도 lang='en-US'로 바로 재생해요
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}
