/* MY Puzzle Lab 묶음 파일 만들기:  node puzzle/build.js        (묶기만 확인: node puzzle/build.js --check)
 * 파일 68개를 따로 받으면 느린 인터넷에서 오래 걸려서 dist/ 의 3개로 묶어요.
 * puzzle/ 의 js·css 를 고치거나 types/ 에 퍼즐을 추가하면 반드시 다시 실행하고 dist/ 와 index.html 도 함께 커밋하세요.
 * dist/ 파일은 손으로 고치지 않아요. ?v= 번호는 내용에 맞춰 자동으로 바뀌어요.
 */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const DIR = __dirname, check = process.argv.includes("--check");
const read = f => fs.readFileSync(path.join(DIR, f), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const types = fs.readdirSync(path.join(DIR, "types")).filter(f => f.endsWith(".js")).sort().map(f => "types/" + f);
const OUT = {
  "dist/puzzle.css": ["style.css", "types/zone-number-logic.css", "types/zone-figure.css", "types/zone-word.css", "types/zone-quiz-wit.css", "types/zone-more.css", "types/zone-eye.css", "escape.css", "battle.css"],
  "dist/data.js": ["data/words.js", "data/quiz.js", "data/wordbank.js", "data/wit.js"],
  "dist/puzzle.js": ["core.js", "eye-art.js", ...types, "ui.js", "app.js", "escape.js", "battle.js", "teacher.js", "auth.js"]
};
let html = read("index.html"), stale = [];
for (const [out, files] of Object.entries(OUT)) {
  const sep = out.endsWith(".js") ? "\n;\n" : "\n";
  const text = "/* build.js 가 만든 파일이에요. 손으로 고치지 마세요. */\n" + files.map(f => `/* ==== ${f} ==== */\n` + read(f)).join(sep) + "\n";
  const v = crypto.createHash("sha256").update(text).digest("hex").slice(0, 8);
  const p = path.join(DIR, out), re = new RegExp(out.replace(/[.]/g, "\\.") + "(\\?v=\\w+)?");
  if (!re.test(html)) throw new Error("index.html 에 " + out + " 가 없어요");
  const next = html.replace(re, out + "?v=" + v);
  if (next !== html || !fs.existsSync(p) || read(out) !== text) stale.push(out);
  html = next;
  if (!check) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
  console.log(out, files.length + "개", Math.round(Buffer.byteLength(text) / 1024) + "KB", v);
}
if (!check) fs.writeFileSync(path.join(DIR, "index.html"), html);
else if (stale.length) { console.error("다시 묶어야 해요: node puzzle/build.js →", stale.join(", ")); process.exit(1); }
