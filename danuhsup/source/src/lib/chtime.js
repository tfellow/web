// 영어 어휘 챌린지 화면에서 함께 쓰는 시간·이름 표시
const p2 = n => String(n).padStart(2, '0');
export const secText = ms => { const t = Math.floor(Math.max(0, ms || 0) / 100), m = Math.floor(t / 600), s = (t % 600) / 10; return m ? `${m}분 ${s.toFixed(1)}초` : `${s.toFixed(1)}초`; };
export const clock = ms => { const t = Math.floor(Math.max(0, ms || 0) / 100), m = Math.floor(t / 600), s = t % 600; return `${m}:${p2(Math.floor(s / 10))}.${s % 10}`; };
export const when = ts => { const d = new Date(ts); return `${d.getMonth() + 1}/${d.getDate()}(${'일월화수목금토'[d.getDay()]}) ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
export const whenSec = ts => { const d = new Date(ts); return `${d.getMonth() + 1}/${d.getDate()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
export const localInput = d => { d = new Date(d); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; };
export const target = c => `${c.grade}학년 ${c.classes?.length ? [...c.classes].sort((a, b) => a - b).join('·') + '반' : '전체'}`;
export const stateOf = (c, now = Date.now()) => c.status === 'draft' ? 'draft' : now < Date.parse(c.start_at) ? 'soon' : now <= Date.parse(c.end_at) + 3000 ? 'open' : 'ended';
export const STATE = { draft: ['작성 중', ''], soon: ['예정', 'warn'], open: ['진행 중', 'good'], ended: ['종료', ''] };
