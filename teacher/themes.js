// MY Teacher Hub · 화면 테마 (겉모습만 바꿔요. 색은 hub.css 의 [data-theme])
// 고른 테마는 이 기기(브라우저)에만 기억해요: localStorage hub.theme. 학생 앱의 테마(mv_design)와는 따로예요.
// 그림: art/<id>.webp (홈), art/<id>-s.webp (고르는 창). 제미나이로 그린 그림이에요 (2026-12-26).
const F = "https://fonts.googleapis.com/css2?display=swap&family=";
export const THEMES = [
  { id: "universe", name: "유니버스", note: "보랏빛 유리 행성", bar: "#221a4a" },
  { id: "honcheonui", name: "혼천의", note: "남색 밤과 황동", bar: "#12202f", font: F + "Noto+Serif+KR:wght@700" },
  { id: "celadon", name: "청자", note: "비색 유약과 학", bar: "#1d4a40", font: F + "Gowun+Batang:wght@700" },
  { id: "indigo", name: "쪽빛 모시", note: "바람에 날리는 쪽 물", bar: "#ffffff", font: F + "Gowun+Dodum" },
  { id: "plum", name: "매화 자수", note: "연분홍 비단", bar: "#4a1f38", font: F + "Gowun+Batang:wght@700" },
  { id: "najeon", name: "나전칠기", note: "검은 옻칠과 자개 (어두운 화면)", bar: "#0a090d", font: F + "Noto+Serif+KR:wght@700" },
];
const root = document.documentElement;
const find = id => THEMES.find(t => t.id === id) || THEMES[0];
export function applyTheme(id, keep) {
  const t = find(id);
  root.dataset.theme = t.id;
  document.querySelector('meta[name="theme-color"]').content = t.bar;
  if (t.font && !document.querySelector(`link[data-font="${t.id}"]`)) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = t.font; l.dataset.font = t.id; document.head.append(l);
  }
  const now = document.getElementById("themeNow"); if (now) now.textContent = t.name;
  if (keep) try { localStorage.setItem("hub.theme", JSON.stringify(t.id)); } catch {}
}
export function openThemes() {
  const box = document.getElementById("themeBox");
  box.innerHTML = `<div class="box-h"><h2 id="themeT">화면 테마</h2><button type="button" class="ico" data-close aria-label="닫기"><svg aria-hidden="true"><use href="#i-x"/></svg></button></div>
    <p class="note">누르면 바로 바뀌어요. 이 기기에서만 바뀌고, 학생 화면은 그대로예요.</p>
    <div class="themes">${THEMES.map(t => `<button type="button" class="theme" data-pick="${t.id}" data-theme="${t.id}" aria-pressed="${root.dataset.theme === t.id}"><img src="art/${t.id}-s.webp" alt="" width="420" height="280"><span><b>${t.name}</b><small>${t.note}</small></span></button>`).join("")}</div>`;
  box.onclick = e => {
    const b = e.target.closest("[data-pick]"); if (!b) return;
    applyTheme(b.dataset.pick, true);
    box.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed", x === b));
  };
  if (!box.open) box.showModal();
}
applyTheme(root.dataset.theme);
