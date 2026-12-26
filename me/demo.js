// 체험 모드(가상 학생). me.js 의 DEMO_ENABLED 가 true 일 때만 불러와요. ?demo=1&kind=full|few|fresh|late|login
const now = Date.now(), h = 3600e3, KST = 9 * h, kd = ms => new Date(ms + KST).toISOString().slice(0, 10);
const days = Object.fromEntries([0, 1, 2, 4, 5, 7, 8, 9, 12, 14, 15, 16, 19, 22, 23, 26, 29].map((d, i) => [kd(now - d * 24 * h), 1 + i % 5]));
const FULL = { name: "김하늘", grade: 1, cls: 3, no: 7, days,
  apps: { daily: { days: 4, full: 3, stars: 11, last: now - 1 * h }, today: { n: 6, avg: 83, q: 18, last: now - 26 * h }, planet: { chr: "반묶음 웨이브", last: now - 20 * h }, mtf: { n: 1, type: "ENFP", last: now - 300 * h },
    passport: { tries: 14, medals: 9, gold: 3, last: now - 5 * h }, knowledge: { tries: 5, medals: 4, gold: 1, last: now - 70 * h }, metro: { stations: 4, tries: 6, avg: 88, perfect: 2, summary: 3, last: now - 49 * h }, story: { n: 3, ends: 2, acc: 90, last: now - 28 * h },
    grammar: { xp: 1820, stamps: 7, streak: 4, last: now - 26 * h }, xray: { passed: 3, place: 2, tries: 5, avg: 82, wrong: 4, last: now - 120 * h }, quiz: { xp: 2400, level: 5, answered: 210, acc: 81, last: now - 50 * h },
    brainup: { pts: 1186, n: 142, acc: 78, days: 9, en: 31, enN: 40, d10: 4, tiers: 14, queen: 1, last: now - 3 * h }, vocab: { xp: 640, streak: 6, learned: 280, tests: 5, avg: 88, last: now - 2 * h }, warcade: { n: 21, q: 310, avg: 86, xp: 930, last: now - 30 * h },
    cloze: { n: 3, avg: 79, perfect: 1, last: now - 72 * h }, writing: { n: 4, avg: 84, cefr: "A2", last: now - 98 * h }, speaking: { n: 12, avg: 84, lines: 9, last: now - 4 * h }, level: { n: 1, cefr: "A2", sub: "상", lex: 640, ar: 3.9, vsize: 2300, last: now - 50 * h }, gtest: { n: 1, label: "2층", score: "480G · B1", s: 22, items: 30, last: now - 190 * h },
    qbattle: { live: 6, hw: 2, acc: 75, top3: 1, top10: 4, best: 2, last: now - 30 * h }, kahoot: { live: 9, hw: 0, acc: 71, top3: 0, top10: 5, best: 4, last: now - 900 * h }, c123: { e: 12, m: 1 } },
  week: { passport: 3, grammar: 42, brainup: 35, vocab: 2, speaking: 6, daily: 3, warcade: 5, story: 1 },
  next: [{ label: "독서 여권 메달 5권", have: 4, need: 5, give: 1, app: "passport" }, { label: "문법 스탬프 3개", have: 1, need: 3, give: 1, app: "grammar" }, { label: "Quiz Battle 3등 안", have: 0, need: 1, give: 1, app: "qbattle" }, { label: "단어숲 90점 3회", have: 2, need: 3, give: 1, app: "vocab" }, { label: "지식 여권 메달 5편", have: 1, need: 5, give: 1, app: "knowledge" }],
  rewards: [{ t: now - 30 * h, label: "독서 여권 금메달", n: 1 }, { t: now - 100 * h, label: "독서 여권 메달 5권", n: 1 }, { t: now - 220 * h, label: "문법 스탬프 3개", n: 1 }],
  recent: [["daily", 1, "오늘의 공부", "☀️ 5/5 ⭐"], ["vocab", 2, "중1 교과서 3과", "18/20"], ["brainup", 3, "오늘의 10문제", "🧠 8/10 · +16점"], ["speaking", 4, "Lesson 3 대화 1", "🎤 84점"], ["passport", 5, "The Happy Prince", "🥇 10/10"], ["grammar", 26, "현재진행형", "🏷️ 스탬프"], ["story", 28, "The Song Thief", "📸 3/3 ⭐"], ["qbattle", 30, "Lesson 3 Review", "80% · 2/24등"], ["warcade", 31, "Word Rain", "🕹️ 88%"], ["level", 50, "레벨 테스트", "🧭 A2 상 · 640L"]].map(([a, t, title, v]) => ({ a, t: now - t * h, title, v })) };
export function run({ show, starTile, showLook, showLogin }) {
  const q = new URLSearchParams(location.search), kind = q.get("kind") || "full";
  if (kind === "login") return showLogin();
  document.getElementById("out").classList.remove("hidden");
  if (kind === "fresh") show({ fresh: true }, "s", 0);
  else if (kind === "few") show({ name: "이봄", apps: { passport: FULL.apps.passport, vocab: FULL.apps.vocab }, week: { passport: 1 }, recent: FULL.recent.slice(1, 5) }, "s", now - h);
  else show(FULL, "s", kind === "late" ? now - 8 * 24 * h : now - h);
  if (kind === "full") starTile({ open: false, total: 48, stars: 48 });
  if (!q.has("nolook")) showLook("s", false, kind === "fresh" ? null : { chr: q.get("chr") || "g4", wear: { top: ["cardigan", 6], bottom: ["pleats", 0], socks: ["crew", 3], shoes: ["loafers", 5] } });
}
