// 앱 번호 확인: 첫 페이지 카드(data-no)와 사이드 메뉴(assets/my-apps.js)가 같은지, 겹치는 번호가 없는지 봐요.
// 실행: node myeverse/tools/check-numbers.mjs
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const errors = [], apps = new Map(), numbers = new Map(), front = new Map();
const cards = [...read('../index.html').matchAll(/<article class="app-card"([^>]*)>([\s\S]*?)<\/article>/g)];
for (const [, attr, body] of cards) {
  const get = name => attr.match(new RegExp(`data-${name}="([^"]*)"`))?.[1];
  const app = get('app'), no = get('no'), role = get('role');
  if (!no) { if (!/^(passport-)?book-/.test(app)) errors.push(`번호 없음: ${app} (${role})`); continue; }
  if (!body.includes(`번호 </span>${no}</span>`)) errors.push(`카드에 보이는 번호가 달라요: ${app}`);
  if (apps.has(app) && apps.get(app) !== no) errors.push(`학생용·교사용 번호가 달라요: ${app}`);
  if (numbers.has(no) && numbers.get(no) !== app) errors.push(`번호가 겹쳐요: ${no} (${numbers.get(no)}, ${app})`);
  apps.set(app, no); numbers.set(no, app);
  if (role === 'student') front.set(no, body.match(/href="https:\/\/tfellow\.github\.io\/web\/([^"]*)"/)?.[1]);
}
const drawer = new Map([...read('../../assets/my-apps.js').matchAll(/\[(\d+), "([^"]+)", "/g)].map(m => [m[1], m[2]]));
for (const [no, path] of front) if (drawer.get(no) !== path) errors.push(`사이드 메뉴와 달라요: ${no}번 ${path} / ${drawer.get(no)}`);
// 아직 학생에게 열지 않아 첫 페이지에 카드가 없는 앱의 번호. 카드를 넣을 때 여기서 지워요
const reserved = { 8: 'lesson' };
for (const [no, app] of Object.entries(reserved)) { if (numbers.has(no)) errors.push(`맡아 둔 번호를 이미 쓰고 있어요: ${no} (${app}, ${numbers.get(no)})`); else numbers.set(no, app); }
for (const no of drawer.keys()) if (!front.has(no)) errors.push(`첫 페이지에 없는 번호: ${no}`);
for (let ten = 0; ten < 10; ten++) {
  const used = [...numbers.keys()].map(Number).filter(n => Math.floor(n / 10) === ten);
  const next = Array.from({ length: 9 }, (_, i) => ten * 10 + i + 1).find(n => !used.includes(n));
  console.log(`${ten ? ten + '0번대' : '1~9번'}: ${used.length}개, 다음 빈 번호 ${next ?? '없음'}`);
}
console.log(errors.length ? errors.join('\n') : '번호가 모두 맞아요.');
process.exitCode = errors.length ? 1 : 0;
