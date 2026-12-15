// 화면 표시 설정(테마·글자 크기) 전용 모듈
// 데이터 접근은 오직 js/api.js 만 담당합니다.

const KEY_THEME = 'khx_ui_theme';
const KEY_FONT = 'khx_ui_font';

export function getTheme() {
  try {
    const saved = localStorage.getItem(KEY_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch { /* ignore */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(KEY_THEME, next); } catch { /* ignore */ }
  return next;
}

export function getFontScale() {
  try {
    const saved = localStorage.getItem(KEY_FONT);
    if (saved === 'large' || saved === 'normal') return saved;
  } catch { /* ignore */ }
  return 'normal';
}

export function setFontScale(scale) {
  const next = scale === 'large' ? 'large' : 'normal';
  document.documentElement.dataset.font = next;
  try { localStorage.setItem(KEY_FONT, next); } catch { /* ignore */ }
  return next;
}

export function initPrefs() {
  setTheme(getTheme());
  setFontScale(getFontScale());
}
