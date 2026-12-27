/* 이야기마다 다른 것: 제목, 결말, 등장인물, 시간 줄, 주머니, 화면에 쓰는 말. 이야기 글은 data/<id>.json 에 있어요 */
const V = '?v=1'
export const strip = (cells, note = '') => `<figure class="strip">${cells.join('')}<figcaption>${note}</figcaption></figure>`
const pics = dir => { const url = n => `img/${dir}${n}.webp${V}`; return {url, crop: (n, i) => `<i class="f q${i}" style="background-image:url(${url(n)})"></i>`, one: n => `<i class="f" style="background-image:url(${url(n)})"></i>`} }
const A = pics(''), B = pics('thief/'), C = pics('jo/'), D = pics('necklace/'), E = pics('mermaid/'), F = pics('anne/'), G = pics('phantom/'), H = pics('pride/'), I = pics('daddy/'), J = pics('garden/'), K = pics('eyre/')

/* 악보와 쪽지 (둘째 줄 음표 = 솔) */
const LINES = [0, 1, 2, 3, 4].map(i => `<path d="M4 ${18 + i * 10}H296"/>`).join('')
const CLEF = '<path class="clef" d="M27 61c-9 1-13-6-9-12 4-7 14-6 15 1 1 6-5 10-10 7m4 4c-14 1-20-11-12-21 5-7 15-12 17-22 1-7-5-10-8-3-3 8 2 26 5 42 2 11-9 14-12 8"/>'
const staff = notes => `<svg class="staff" viewBox="0 0 300 78" aria-hidden="true"><g class="ln">${LINES}</g>${CLEF}${notes.map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="7.4" ry="5.2" transform="rotate(-18 ${x} ${y})"/><path d="M${x + 6.6} ${y - 2}V${y - 32}"/></g>`).join('')}</svg>`
const tune = (seed, n = 8) => Array.from({length: n}, (_, i) => [64 + i * 29, 58 - ((seed * (i + 3) * 7 + i * i) % 8) * 5])
const sheet = (no, words, purple) => `<div class="sheetm"><small>Page ${no}</small>${words.map((w, i) => `${staff(tune(no * 3 + i))}<p>${w}</p>`).join('')}${purple.map((w, i) => `${words.length ? '' : staff(tune(5 + i))}<p class="pp">${w}</p>`).join('')}</div>`
const SOL = '<button class="ghost snd" data-snd="sol">♪ 이 음 들어 보기</button>'

/* 조의 상자: 타다 남은 종이, 머리카락, 빨간 리본 모자, 조개껍데기 */
const BURN = '<linearGradient id="burn" x1="0" x2="1"><stop offset="0" stop-color="#f4e6c4"/><stop offset=".72" stop-color="#e2c48d"/><stop offset=".9" stop-color="#7a4a22"/><stop offset="1" stop-color="#1d120b"/></linearGradient>'
const scrap = (d, x, y, lines) => `<svg class="scrap" viewBox="0 0 360 150" role="img" aria-label="${lines.join(' ')}"><defs>${BURN}</defs>${d}${lines.map((l, i) => `<text x="${x}" y="${y + i * 34}">${l}</text>`).join('')}</svg>`
const CORNER = '<path fill="url(#burn)" d="M22 30L214 24l18 9-8 12 15 10-9 15 13 12-14 13 6 12-20 9-187 6z"/>'

/* 마틸드의 거울 앞: 하얗게 김이 서린 유리 목걸이, 빈 상자 */
const BEADS = Array.from({length: 13}, (_, i) => { const a = Math.PI * (.08 + .84 * i / 12); return [180 - Math.cos(a) * 128, 18 + Math.sin(a) * 92] })
const NECK = `<svg class="scrap" viewBox="0 0 360 150" role="img" aria-label="necklace"><defs><radialGradient id="foggy" cx=".4" cy=".35"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e4e1ec"/><stop offset="1" stop-color="#b9b2c9"/></radialGradient></defs><path d="M${BEADS.map(b => b.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#c9a65a" stroke-width="2"/>${BEADS.map(([x, y], i) => { const r = 8 + 5 * Math.sin(Math.PI * i / 12); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#foggy)" stroke="#c9a65a" stroke-width="1.6"/>` }).join('')}<path d="M180 124l9 12-9 11-9-11z" fill="url(#foggy)" stroke="#c9a65a" stroke-width="1.6"/></svg>`
const BOX = '<svg class="scrap" viewBox="0 0 360 170" role="img" aria-label="empty black box"><path fill="#1d1620" d="M70 72L96 14h168l26 58z"/><path fill="#5a2f45" d="M84 68l20-46h152l20 46z"/><path fill="#c9a65a" opacity=".85" d="M150 40h60v3h-60zm12 8h36v2h-36z"/><path fill="#1d1620" d="M62 74h236v66a8 8 0 0 1-8 8H70a8 8 0 0 1-8-8z"/><path fill="#6b3a54" d="M78 86h204v46H78z"/><path fill="none" stroke="#8a5570" stroke-width="7" stroke-linecap="round" d="M104 94c10 40 142 40 152 0"/></svg>'

/* 앤의 기차표 상자: 검은 레이스에 걸린 자수정 브로치 */
const LACE = `<svg class="scrap" viewBox="0 0 360 150" role="img" aria-label="brooch in black lace"><rect x="10" y="8" width="340" height="134" rx="6" fill="#1c1a22"/><g fill="none" stroke="#5d566c" stroke-width="1.6">${Array.from({length: 24}, (_, i) => { const x = 32 + (i % 8) * 42 + (i > 7 && i < 16 ? 21 : 0), y = 34 + (i / 8 | 0) * 40; return x > 340 ? '' : `<circle cx="${x}" cy="${y}" r="15"/><path d="M${x} ${y - 15}v30M${x - 15} ${y}h30"/>` }).join('')}</g><ellipse cx="180" cy="75" rx="45" ry="35" fill="#c9a65a"/>${Array.from({length: 14}, (_, i) => { const a = i * Math.PI / 7; return `<circle cx="${(180 + Math.cos(a) * 37).toFixed(1)}" cy="${(75 + Math.sin(a) * 28).toFixed(1)}" r="6" fill="#8a5bc0" stroke="#e6cf97"/>` }).join('')}<ellipse cx="180" cy="75" rx="25" ry="17" fill="#f1e7d2"/><path fill="none" stroke="#7a4a22" stroke-width="3" d="M164 78c6-12 14 8 20-3s9 2 13-5"/></svg>`

/* 크리스틴의 분장실 서랍: 금반지, 붉은 깃털 */
const RING = '<svg class="scrap" viewBox="0 0 360 150" role="img" aria-label="plain gold ring"><defs><linearGradient id="gold" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#d9ab45"/><stop offset="1" stop-color="#8a5f16"/></linearGradient></defs><ellipse cx="180" cy="126" rx="74" ry="9" fill="#231619" opacity=".18"/><ellipse cx="180" cy="74" rx="62" ry="46" fill="none" stroke="url(#gold)" stroke-width="15"/><path fill="none" stroke="#fffbe6" stroke-width="3" stroke-linecap="round" d="M128 56c8-14 24-24 42-27"/></svg>'
const FEATHER = '<svg viewBox="0 -26 276 170" width="250" role="img" aria-label="붉은 깃털" style="display:block;margin:0 auto"><g fill="none" stroke-linecap="round"><g stroke-width="6.5"><path stroke="#a3141f" d="M71 115Q76 121 86 121M76 113Q84 121 97 121M82 111Q90 120 105 120M88 109Q97 118 112 118M93 107Q103 116 120 116M99 105Q108 113 123 112M104 102Q116 113 134 112M110 100Q122 111 141 109M115 98Q128 108 148 107M120 95Q133 106 154 104M125 93Q137 102 155 100M131 90Q145 101 167 98M136 87Q150 99 173 95M140 85Q155 96 178 92M145 82Q161 93 184 89M150 79Q163 89 182 85M155 77Q171 87 194 83M159 74Q175 84 199 79M164 71Q180 81 203 76M168 68Q185 78 208 73M173 65Q186 73 205 68M177 62Q193 72 216 66M181 59Q198 68 220 62M185 56Q201 65 223 58M190 53Q205 62 226 55M194 50Q207 57 224 51M197 47Q213 55 232 48M201 44Q216 51 235 44M205 41Q219 48 237 41M209 38Q222 44 240 37M212 34Q223 39 237 34M216 31Q228 37 244 31M219 28Q231 33 245 27M223 25Q233 30 246 24M226 22Q236 26 247 21"/><path stroke="#c2202c" d="M71 115Q72 105 82 97M76 113Q78 100 91 89M82 111Q83 96 98 85M88 109Q89 93 104 80M93 107Q94 90 110 75M99 105Q100 89 114 76M104 102Q105 83 122 67M110 100Q110 80 128 62M115 98Q115 77 134 58M120 95Q120 73 139 54M125 93Q125 74 141 57M131 90Q129 67 149 46M136 87Q134 64 154 43M140 85Q139 61 158 39M145 82Q143 58 163 35M150 79Q148 59 164 40M155 77Q152 52 171 28M159 74Q156 49 175 25M164 71Q160 46 179 22M168 68Q165 44 183 19M173 65Q169 45 184 25M177 62Q173 38 190 14M181 59Q177 36 193 11M185 56Q181 33 197 9M190 53Q185 31 200 7M194 50Q189 32 202 12M197 47Q192 26 206 3M201 44Q196 23 209 1M205 41Q200 21 212 -0M209 38Q203 19 215 -2M212 34Q208 20 217 3M216 31Q211 15 221 -4M219 28Q214 13 224 -4M223 25Q218 11 226 -5M226 22Q222 9 229 -5"/></g><g stroke="#e8606a" stroke-width="1" opacity=".7"><path d="M71 115Q72 105 82 97M82 111Q83 96 98 85M93 107Q94 90 110 75M104 102Q105 83 122 67M115 98Q115 77 134 58M125 93Q125 74 141 57M136 87Q134 64 154 43M145 82Q143 58 163 35M155 77Q152 52 171 28M164 71Q160 46 179 22M173 65Q169 45 184 25M181 59Q177 36 193 11M190 53Q185 31 200 7M197 47Q192 26 206 3M205 41Q200 21 212 -0M212 34Q208 20 217 3M219 28Q214 13 224 -4M226 22Q222 9 229 -5"/><path d="M71 115Q76 121 86 121M88 109Q97 118 112 118M104 102Q116 113 134 112M120 95Q133 106 154 104M136 87Q150 99 173 95M150 79Q163 89 182 85M164 71Q180 81 203 76M177 62Q193 72 216 66M190 53Q205 62 226 55M201 44Q216 51 235 44M212 34Q223 39 237 34M223 25Q233 30 246 24"/></g><path stroke="#5f0a12" stroke-width="2.4" d="M18 128C110 112 180 66 226 22"/></g></svg>'

/* 메리의 녹슨 열쇠, 제인의 찢어진 면사포 */
const KEY = '<svg class="scrap" viewBox="0 0 360 150" role="img" aria-label="old rusty key"><defs><linearGradient id="rust" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b98a55"/><stop offset=".5" stop-color="#7d5230"/><stop offset="1" stop-color="#4a2d1b"/></linearGradient></defs><ellipse cx="184" cy="130" rx="126" ry="8" fill="#22301f" opacity=".16"/><g fill="none" stroke="url(#rust)" stroke-width="13"><circle cx="88" cy="74" r="31"/><path d="M119 74.01H292" stroke-linecap="round"/></g><path fill="url(#rust)" d="M250 78h14v34h-14zm26 0h16v26h-6v10h-10zM124 62h9v24h-9zm14 3h6v18h-6z"/><path fill="none" stroke="#e0bd8d" stroke-width="2.5" stroke-linecap="round" d="M66 58c6-10 18-14 30-10M150 70h84"/></svg>'
const VEIL = '<svg class="scrap" viewBox="0 0 360 170" role="img" aria-label="half of a torn white veil"><path fill="#fdfcfa" stroke="#cfc8d2" stroke-width="2" d="M44 26C104 8 178 18 226 30l-9 19 17 12-20 15 15 18-23 13 11 20-19 17c-52-10-104 2-150-14-18-32-18-74-4-104z"/><g fill="none" stroke="#d9d3dc" stroke-width="2"><path d="M70 30c-8 34-8 66 2 96M106 24c-6 36-6 72 2 110M144 24c-4 36-4 72 0 110M182 28c-4 30-4 66-6 104"/></g><g fill="#e9e4ec">'+[[58,120],[84,130],[112,137],[140,138],[168,138],[60,44],[90,37],[124,33],[158,34],[192,38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')+'</g><g stroke="#cfc8d2" stroke-width="1.6" stroke-linecap="round"><path d="M226 30l14 3M234 61l18 2M229 94l16 5M217 127l17 9M214 76l14 0"/></g></svg>'

/* 시간 줄은 뒤로 가지 않아요: 지나온 장면 가운데 가장 늦은 때 */
const ahead = f => (w, end, seen = []) => Math.max(f(w), ...seen.map(f))

export const STORIES = {
  fourth: {
    id: 'fourth', no: 1, t: 'The Fourth Photo', k: '네 번째 사진', url: A.url, one: A.one, sky: 'snow',
    lead: '세 장은 오늘을 위해, 한 장은 나중을 위해.<br>내가 고른 말이 결말을 바꿔요.', tag: '우정과 비밀, 앞날을 찍는 사진 부스',
    ends: {platform: 'Platform 3', white: 'The White Wall', ticket: 'Two Tickets', friday: 'First Friday, Always', letter: 'Almost Forty Years', notyet: 'Not Yet'},
    who: {S: ['Sora', 0], B: ['Bomi', 1], H: ['Haru', 2], O: ['Mrs. Oh', 3], M: ['Minu', 4], T: ['Teacher'], W: ['Mom'], U: ['Sunhee'], b: ['Bomi', 1], v: ["Sunhee's granddaughter"]}, faces: 5,
    steps: ['Fri', 'Mon', 'Wed', 'Thu', 'Fri'],
    at(w, end, seen) {
      if (end && !/^The next/.test(w) || /^Friday/.test(w) && seen.some(x => /^(Mon|Wed)/.test(x))) return 4
      return Math.max(0, [/^Friday, 5:(30|4|50)|^Friday, 6:20/, /^Mon/, /^Wed/, /^Thu/, /^Friday|^The next/].findIndex(r => r.test(w)))
    },
    ask: '소라는 어떻게 할까요?', wall: '소라의 벽', wallP: '결말을 하나 찾을 때마다 하얀 사진이 채워져요.',
    note: ['이 이야기의 보미에게, 또는 소라에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Bomi, ...'],
    items: {
      strip: ["Sora's strip", '소라의 네 컷 사진', () => strip([0, 1, 2, 3].map(i => A.crop('strip0', i)), 'Sora & Bomi, First Friday'), 'Number four: a train platform, a yellow scarf, a clock and a number.'],
      sign: ['The small sign', '작은 안내판', () => `<div class="plate"><p>1. The first three photos are for today.</p><p>2. The fourth photo is for later. Look at it carefully.</p><p>3. You can come back. But an old picture must pay for a new one.</p></div>`, 'I took a picture of it with my phone.'],
      strip2: ['The second strip', '두 번째로 찍은 사진', () => strip([A.one('train4')], '6:11'), 'Bomi is on a train. She is crying.'],
      strip87: ["Mrs. Oh's strip", '오 할머니의 사진', () => strip([0, 1, 2, 3].map(i => A.crop('strip87', i)), '1987. 5. 8.'), 'Two friends. Then one, alone at an airport.'],
      strip_b: ["Bomi's strip", '보미의 네 컷 사진', () => strip([...[0, 1, 2].map(i => A.crop('strip0', i)), A.one('bomi4')], 'Bomi & Sora, First Friday'), 'The first three are the same as mine. Number four is not.']
    },
    talk: [
      ['Bomi kept a secret, and Sora kept one, too. Were they being kind or unkind?', '보미도 소라도 비밀을 숨겼어요. 그것은 친절이었을까요, 아니었을까요?'],
      ['"A message has no voice and no face." When did a message of yours come out wrong?', '"메시지에는 목소리도 얼굴도 없다." 내 메시지가 잘못 전해진 적이 있나요?'],
      ['Would you take one more photo and lose an old one? Why?', '옛 사진 하나를 잃더라도 새 사진을 찍겠어요? 왜 그런가요?'],
      ['What would be in your fourth photo?', '여러분의 네 번째 사진에는 무엇이 있을까요?'],
      ['Which ending is the true ending for you? Give one reason from the story.', '여러분에게 진짜 결말은 무엇인가요? 이야기에서 까닭 하나를 찾아 말해 보세요.']]
  },
  thief: {
    id: 'thief', no: 2, t: 'The Song Thief', k: '노래 도둑', url: B.url, one: B.one, sky: 'rain',
    lead: '축제 전날 밤, 내 노래가 사라졌다.<br>좋은 질문은 문을 열고, 나쁜 질문은 문을 닫아요.', tag: '학교 미스터리, 단서를 모아 범인 찾기',
    ends: {hands: 'Four Hands', curtain: "The Seven O'Clock Ghost", dance: 'Our Five Minutes', night: 'The Night Keys', words: "Somebody Else's Words", closed: 'Case Closed'},
    who: {Y: ['Yuna', 0], D: ['Dani', 1], R: ['Rina', 2], W: ['Woojin', 3], K: ['Mr. Kang', 4], Z: ['Dusty', 5], q: ['Sol', 6]}, faces: 7,
    steps: ['6:00', '7:00', '8:00', 'Fri'],
    at: w => /^Friday/.test(w) ? 3 : /, 8:/.test(w) ? 2 : /, (7:|6:58)/.test(w) ? 1 : 0,
    ask: '유나는 어떻게 할까요?', wall: '유나의 악보 벽', wallP: '결말을 하나 찾을 때마다 하얀 칸이 채워져요.',
    note: ['솔에게, 또는 유나에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Sol, ...'],
    fx: /knocked (on the (door|table|piano) three|back\. One|on the piano\. Three)|^One, two, three|^At the end, Sol knocked|KNOCK|ONE\. TWO/i,
    items: {
      pencil: ['The purple pencil', '보라색 연필', () => '<svg class="pencil" viewBox="0 0 260 40" aria-hidden="true"><path d="M10 10h24v20H10z" fill="#d99aa5"/><path d="M34 10h12v20H34z" fill="#b9b4a6"/><path d="M46 10h150v20H46z" fill="#6f479c"/><path d="M46 10h150v6H46z" fill="#8c63ba"/><path d="M196 10l44 10-44 10z" fill="#ecd2a4"/><path d="M226 17l14 3-14 3z" fill="#4b2a70"/><path d="M12 14q5 3 0 6m5-9q4 4 0 8" stroke="#9d5f6b" fill="none"/></svg>', "Short, and chewed at one end. Yuna's pencils are blue."],
      list: ["Dani's list", '다니의 명단', () => '<div class="plate"><p>RINA. She wanted the last five minutes of the show.</p><p>WOOJIN. He has a microphone in the music room.</p><p>MR. KANG, the night guard. He has every key in the school.</p><p>...and the ghost.</p></div>', 'Three names and a ghost.'],
      rec: ['The recording', '마이크가 들은 것', () => `<div class="plate"><p>5:50 p.m. A second melody under Yuna's song.</p><p>Scratch, scratch. A pencil on paper.</p><p>One note, three times.</p>${SOL}</div>`, 'The last note sounds like a name.'],
      page1: ['Page one', '악보 1쪽', () => sheet(1, ["Seven o'clock, and the rain comes down.", "I'm the only light in a sleeping town."], ['And me.']), 'Two new words in purple pencil.'],
      page2: ['Page two', '악보 2쪽', () => sheet(2, ['Is anybody there?', 'Is anybody there?'], ['Yes.']), 'One new word in purple pencil.'],
      page3: ['Page three', '악보 3쪽', () => sheet(3, ['I sing to the wall, and the wall is near.', 'Does anybody, anybody hear?'], ['I do. Every day.']), 'It was inside Dusty.'],
      page4: ['Page four', '악보 4쪽', () => sheet(4, [], ["I'm here. I'm the chair behind your chair.", "I'm the quiet step upon the stair.", "I can't say much, but I can hear.", 'You asked a question. I am here.']), 'The answer.'],
      note: ['The note', '보라색 쪽지', () => `<div class="sheetm slip"><p class="pp">I'm sorry. I only wanted to answer.</p><p class="pp">I'll bring it back at seven. Please don't be angry.</p>${staff([[150, 48]])}${SOL}</div>`, 'There is no name. There are only five lines and one note.']
    },
    talk: [
      ['"A good question opens a door. A bad question closes it." Find one good question and one bad question in the story.', '"좋은 질문은 문을 열고, 나쁜 질문은 문을 닫아." 이야기에서 좋은 질문과 나쁜 질문을 하나씩 찾아보세요.'],
      ['Sol took the pages. Is she a thief? Give one reason for yes and one for no.', '솔은 악보를 가져갔어요. 솔은 도둑일까요? 그렇다는 까닭과 아니라는 까닭을 하나씩 말해 보세요.'],
      ['How do Sol, Mr. Kang, Rina and Dusty say important things without many words?', '솔, 강 아저씨, 리나, 더스티는 말을 많이 하지 않고도 중요한 것을 어떻게 전하나요?'],
      ['Is there somebody in your class that you have never talked to? What could your first question be?', '우리 반에 아직 말을 걸어 보지 않은 친구가 있나요? 첫 질문으로 무엇이 좋을까요? (이름은 말하지 않아요.)'],
      ['Which ending is the best one for Sol? Is it the best one for Yuna, too?', '솔에게 가장 좋은 결말은 무엇인가요? 유나에게도 가장 좋은 결말일까요?']]
  },
  jo: {
    id: 'jo', no: 3, t: 'Does Genius Burn?', k: '작은 아씨들, 조의 마지막 페이지', url: C.url, one: C.one, sky: 'ember',
    book: {t: '『작은 아씨들』', en: 'Little Women', by: '루이자 메이 올컷', y: '1868~1869년', end: 'umbrella'},
    lead: '빈 페이지 한 장, 편지 이백 통.<br>조의 마지막 페이지를 내가 골라요.', tag: '『작은 아씨들』의 조가 되어 마지막 페이지 고르기',
    ends: {umbrella: 'Under the Umbrella', author: 'Jo March, Author', four: 'Pictures by Amy', matches: 'Two Matches', noname: 'No Name', winter: 'The Long Winter'},
    who: {J: ['Jo', 0], M: ['Meg', 1], B: ['Beth', 2], E: ['Amy', 3], R: ['Marmee', 4], L: ['Laurie', 5], F: ['Professor Bhaer', 6], U: ['Aunt March', 7], V: ['The parrot', 8], K: ['The barber'], D: ['Mr. Dashwood']}, faces: 9,
    steps: ['Fire', 'Telegram', 'New York', 'Summer', 'The Book'],
    at: w => /office|boarding house|little room|Professor's|^Some years later, autumn/.test(w) ? 2 : /^Winter/.test(w) ? 0 : /^(Nov|Dec)/.test(w) ? 1 : /^(June|July|That summer|September)/.test(w) ? 3 : 4,
    ask: '내가 조라면 어떻게 할까요?', wall: '조의 책꽂이', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 올컷이 쓴 결말이에요.',
    note: ['조에게, 또는 에이미나 베스에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Jo, ...'],
    fx: /^Then there was a very quiet knock|Then somebody knocked at the door/,
    items: {
      corner: ['The burned corner', '타다 남은 종이 귀퉁이', () => scrap(CORNER, 40, 76, ['Once there were four']), 'All that is left of my first book.'],
      lock: ['One long lock', '긴 머리 한 타래', () => '<svg class="scrap lockh" viewBox="0 0 360 110" aria-hidden="true"><g fill="none" stroke-linecap="round"><path stroke="#6d3f22" stroke-width="20" d="M34 58C90 14 130 98 190 56s96-34 134-4"/><path stroke="#8d5730" stroke-width="7" d="M34 53C90 9 130 93 190 51s96-34 134-4"/><path stroke="#55301a" stroke-width="4" d="M36 65C92 21 130 105 190 63s96-34 132-4"/></g><path fill="#efe3c8" d="M56 34l17 4-7 38-17-4z"/></svg>', 'Twenty-five dollars bought the rest of it.'],
      cap: ['The black cap', '빨간 리본이 달린 검은 모자', () => '<svg class="scrap" viewBox="0 0 360 170" aria-hidden="true"><path fill="#2a2523" d="M78 108C70 46 128 22 184 24s112 26 102 84c-3 20-30 26-104 26S81 128 78 108z"/><path fill="#3b3431" d="M76 112c34 14 176 15 212 0 6 24-18 34-106 34S70 136 76 112z"/><path fill="#c4281f" d="M182 116c-20-26-56-32-60-14-3 17 34 26 60 14zm0 0c20-26 56-32 60-14 3 17-34 26-60 14z"/><path fill="#9b1c15" d="M176 116l-26 38 14-2 6 12 16-42zm12 0l26 38-14-2-6 12-16-42z"/><ellipse fill="#dd4135" cx="182" cy="114" rx="11" ry="9"/></svg>', 'When the bow is up, I am writing. Beth made it.'],
      volcano: ['The Weekly Volcano', '주간 화산', () => '<div class="plate news"><p><b>THE WEEKLY VOLCANO</b></p><p>The Duke with the Poisoned Glove</p><p>"Christopher Columbus!" cried the duke, and he fell.</p><p>By _____</p></div>', 'There is no name on it.'],
      shell: ['A small white shell', '작고 하얀 조개껍데기', () => '<svg class="scrap" viewBox="0 0 360 150" aria-hidden="true"><path fill="#fffaf0" stroke="#d8c5a4" stroke-width="2.5" d="M180 128C122 122 94 88 104 56c8-24 38-36 76-36s68 12 76 36c10 32-18 66-76 72z"/><path fill="none" stroke="#dccaa9" stroke-width="2.5" d="M180 126V22M172 125L134 30m38 95L108 54m80 71l38-95m-38 95l64-71"/><path fill="#f0e0c3" stroke="#d8c5a4" stroke-width="2" d="M160 126h40l-7 12h-26z"/></svg>', 'Beth put it in my hand. "Write about us."'],
      half: ['Two halves', '이어진 두 조각', () => `<div class="halves">${scrap(CORNER, 40, 76, ['Once there were four'])}${scrap('<path fill="url(#burn)" transform="matrix(-1 0 0 1 372 0)" d="M22 14L324 10l16 14-9 15 14 14-11 16 13 14-12 14 9 18-22 12L22 136z"/>', 62, 58, ['sisters, and not one of them', 'was afraid of the fire.'])}</div>`, 'One piece was in my box. The other was in hers.']
    },
    talk: [
      ['Jo\'s mother is angry nearly every day, but nobody knows it. What do you do with your anger?', '조의 어머니는 거의 날마다 화가 나지만 아무도 몰라요. 여러분은 화가 나면 어떻게 하나요?'],
      ['There are many fires in this story. Which fires hurt somebody, and which fires help somebody?', '이 이야기에는 불이 많이 나와요. 누군가를 다치게 한 불은 무엇이고, 도와준 불은 무엇인가요?'],
      ['Beth and Marmee ask Jo to write about home. Is an ordinary day a good story? Tell one from your own home.', '베스와 마미는 조에게 집 이야기를 쓰라고 해요. 평범한 하루도 좋은 이야기가 될까요? 여러분 집의 이야기를 하나 들려주세요. (말하고 싶은 것만 말해요.)'],
      ['Two hundred readers wanted a wedding. Who should choose the end of a story: the writer or the readers?', '독자 이백 명이 결혼식을 바랐어요. 이야기의 끝은 누가 정해야 할까요? 작가일까요, 독자일까요?'],
      ['Compare your ending with the ending in the novel. Which one is better for Jo? Give one reason.', '내가 찾은 결말과 원작의 결말을 견주어 보세요. 조에게 더 좋은 결말은 무엇인가요? 까닭을 하나 말해 보세요.']]
  },
  necklace: {
    id: 'necklace', no: 4, t: 'I Lost It', k: '목걸이, 말하지 못한 한마디', url: D.url, one: D.one, sky: 'snow',
    book: {t: '『목걸이』', en: 'The Necklace', by: '기 드 모파상', y: '1884년', end: 'ten'},
    lead: '"잃어버렸어." 짧은 한마디의 값은 얼마일까?<br>말할 기회는 한 번이 아니에요.', tag: '『목걸이』의 마틸드가 되어 말할 때를 고르기',
    ends: {ten: 'Ten Years', truth: 'Three Words', roses: 'Ten Francs of Roses', glass: 'Glass for Glass', cab: 'The Man with the Blanket', after: 'After the Last Line'},
    who: {T: ['Mathilde', 0], O: ['My husband', 1], E: ['Jeanne', 2], C: ['The driver', 3], S: ['The jeweler', 4], W: ['A small old lady', 5], G: ['The shopkeeper'], I: ['The police officer']}, faces: 6,
    steps: ['The Card', 'The Ball', 'Lost', 'The Shops', 'Ten Years'],
    at: ahead(w => /year/.test(w) ? 4 : /^February|end of January/.test(w) ? 3 : /^January (19|20)|^That (day|week)/.test(w) ? 2 : /^(January 18|That night)/.test(w) ? 1 : 0),
    ask: '내가 마틸드라면 어떻게 할까요?', wall: '마틸드의 거울', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 모파상이 쓴 결말이에요.',
    note: ['마틸드에게, 또는 남편이나 잔에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Mathilde, ...'],
    items: {
      card: ['The invitation', '초대장', () => '<div class="plate"><p>The Minister invites</p><p><b>Mr. and Mrs. Loisel</b></p><p>to a ball at the palace.</p><p>Monday evening, January 18</p></div>', 'A palace. A real one.'],
      fog: ['White stones', '하얗게 흐려진 보석', () => NECK, 'I breathed on them, and they stayed white for a long time.'],
      reply: ["Jeanne's answer", '잔의 답장', () => '<div class="sheetm slip"><p>Dear Mathilde,</p><p>Don\'t worry! It\'s only an old thing.</p><p>Come and have tea with me.</p><p>Jeanne</p></div>', '"She\'s so polite," I said.'],
      box: ['The black box', '검은 상자', () => BOX, '"I only sold her the box," said the jeweler.']
    },
    talk: [
      ['When was the best time to say "I lost it"? When was the last chance?', '"잃어버렸어"라고 말하기 가장 좋았던 때는 언제였을까요? 마지막 기회는 언제였을까요?'],
      ['Find three signs that the necklace is glass. Why didn\'t Mathilde see them?', '목걸이가 유리라는 단서를 세 가지 찾아보세요. 마틸드는 왜 알아차리지 못했을까요?'],
      ['Is Jeanne wrong, too? Should she tell Mathilde that the necklace is glass?', '잔에게도 잘못이 있을까요? 유리라고 미리 말해 주어야 했을까요?'],
      ['What did Mathilde lose in ten years? What did she get?', '십 년 동안 마틸드가 잃은 것은 무엇이고, 얻은 것은 무엇인가요?'],
      ['The author stops at Jeanne\'s last words. Write the next line. What does Mathilde say?', '작가는 잔의 마지막 말에서 멈춰요. 그다음 한 줄을 써 보세요. 마틸드는 뭐라고 할까요?']]
  },
  mermaid: {
    id: 'mermaid', no: 5, t: 'Nobody Asked My Name', k: '인어공주, 아무도 묻지 않은 이름', url: E.url, one: E.one, sky: 'bubble',
    book: {t: '『인어공주』', en: 'The Little Mermaid', by: '한스 크리스티안 안데르센', y: '1837년', end: 'air'},
    lead: '바다에서 가장 고운 목소리를 가졌어요.<br>그 목소리로 무엇을 할까요?', tag: '『인어공주』가 되어 목소리를 지키거나, 되찾거나',
    ends: {air: 'Daughters of the Air', hello: 'The Voice on the Rock', name: 'Somebody Asked', witch: 'The New Sea Witch', crown: 'The Thank-You Crown', home: 'Three Hundred Years of Evenings'},
    who: {M: ['The little one', 0], G: ['Grandmother', 1], S: ['My oldest sister', 2], Z: ['The sea witch', 3], R: ['The prince', 4], L: ['The girl with the basket', 5], D: ['A daughter of the air'], H: ['A sailor']}, faces: 6,
    steps: ['Fifteen', 'The Palace', 'The Witch', 'On Land', 'Sunrise'],
    at: ahead(w => /^(Before sunrise|Many years|Three hundred|The wedding|Early summer|From that night)|sea and the sky|city by the sea|princess's room/.test(w) ? 4 : /^(One year|That winter|Spring)|The beach$|^Sunrise · The prince/.test(w) ? 3 : /witch's house|The dark water$|^The next day · The bottom/.test(w) ? 2 : /^(Two years|A summer|That summer)|^That night and after/.test(w) ? 1 : 0),
    ask: '내가 인어공주라면 어떻게 할까요?', wall: '막내의 정원', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 안데르센이 쓴 결말이에요.',
    note: ['인어공주에게 하고 싶은 말이나 묻고 싶은 것을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Can I ask you a question? ...'],
    items: {
      ans1: ['One true answer', '마녀의 대답', () => '<div class="plate"><p>"If he marries somebody else, you\'ll become foam.</p><p>On the next morning, <b>when the sun comes up</b>.</p><p>Only then."</p></div>', "It's always night at the witch's house."],
      ans2: ['One true answer', '마녀의 대답', () => '<div class="plate"><p>"A voice belongs to its owner.</p><p>It goes back when somebody <b>really wants to hear it</b>."</p></div>', '"Three hundred girls came here. Nobody ever asked me that."'],
      ans3: ['One true answer', '마녀의 대답', () => '<div class="plate"><p>"I was somebody\'s little one, too.</p><p>Then the old witch was tired, and she went away.</p><p><b>Somebody had to sit in the chair</b>."</p></div>', '"Do you like it?" "Nobody asks me that."'],
      slate: ['Six words', '여섯 낱말', () => '<div class="plate chalk"><p>ship &nbsp; storm &nbsp; sing</p><p>sea &nbsp; you &nbsp; me</p></div>', 'It was a small voice. But it was a voice.']
    },
    talk: [
      ['Count the people who ask the mermaid a real question. Who asks her name?', '인어공주에게 진짜 질문을 하는 사람은 몇 명인가요? 이름을 묻는 사람은 누구인가요?'],
      ['"Beautiful things hurt," says Grandmother. Do you agree? Who made this rule?', '"아름다운 건 아픈 거란다." 할머니의 말에 동의하나요? 이런 규칙은 누가 만들었을까요?'],
      ['The mermaid loved a stone boy first. How is the real prince different from the boy in her mind?', '인어공주는 돌 소년을 먼저 좋아했어요. 진짜 왕자는 마음속 소년과 무엇이 다른가요?'],
      ['The witch says, "I never lie. They just don\'t ask." Is she a bad person?', '마녀는 "난 거짓말은 안 해. 사람들이 묻지 않을 뿐이지"라고 해요. 마녀는 나쁜 사람일까요?'],
      ['Compare your ending with Andersen\'s ending. In which one is she the most free?', '내가 찾은 결말과 안데르센의 결말을 견주어 보세요. 인어공주는 어느 결말에서 가장 자유로운가요?']]
  },
  anne: {
    id: 'anne', no: 6, t: 'They Wanted a Boy', k: '빨간 머리 앤, 그들이 원한 아이', url: F.url, one: F.one, sky: 'snow',
    book: {t: '『빨간 머리 앤』', en: 'Anne of Green Gables', by: '루시 모드 몽고메리', y: '1908년', end: 'bend'},
    lead: '남자아이를 기다리던 집에 내가 왔어요.<br>나는 이 집에 있어도 될까요?', tag: '『빨간 머리 앤』이 되어 내 자리를 찾아가기',
    ends: {bend: 'The Bend in the Road', turns: 'Turn by Turn', porch: 'Well Now', hills: 'The Blue Hills', shawl: 'The Letter in October', eight: 'Eight Listeners'},
    who: {A: ['Anne', 0], C: ['Matthew', 1], M: ['Marilla', 2], L: ['Mrs. Lynde', 5], D: ['Diana', 3], G: ['Gilbert', 4], B: ['Mrs. Blewett', 6], S: ['Mrs. Spencer'], K: ['The doctor']}, faces: 7,
    steps: ['The Station', 'Green Gables', 'The Brooch', 'School', 'Later'],
    at: ahead(w => /^(Four|Five|Ten) years|four years later|a year later|^The end of summer|Blythes|^September · Green|^October/.test(w) ? 4 : /^September|two years later|^(That night|Three in the morning) · Orchard|^The next summer/.test(w) ? 3 : /Marilla's room|^(Monday|Wednesday)|^That afternoon/.test(w) ? 2 : /^June(, evening)? · /.test(w) ? 0 : 1),
    ask: '내가 앤이라면 어떻게 할까요?', wall: '동쪽 방의 창가', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 몽고메리가 쓴 결말이에요.',
    note: ['앤에게, 또는 매슈나 마릴라에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Anne with an E, ...'],
    items: {
      ticket: ['A one-way ticket', '돌아가는 표가 없는 기차표', () => '<div class="plate"><p>To: Bright River</p><p><b>One way</b></p><p>1 child, half price</p></div>', '"We might be some good to her."'],
      candles: ['The candle language', '촛불 신호', () => '<div class="plate"><p><b>2 flashes</b> &nbsp; Are you there?</p><p><b>3 flashes</b> &nbsp; Yes.</p><p><b>5 flashes</b> &nbsp; Come quickly. It\'s important.</p></div>', 'So we made a secret language with candles.'],
      shawlpin: ['The brooch in the lace', '레이스에 걸린 브로치', () => LACE, '"It was here all the time."'],
      gray: ["The doctor's words", '의사 선생님의 당부', () => '<div class="plate"><p>No heavy work, and no bad news.</p><p>If he looks like this again, call me.</p><p><b>Day or night.</b></p></div>', '"It\'s nothing." I knew those words.'],
      list: ['The list in the newspaper', '신문에 실린 명단', () => '<div class="plate news"><b>THE PASS LIST</b><p>1. Anne Shirley</p><p>1. Gilbert Blythe</p></div>', 'He read my name again and again. It had an E.']
    },
    talk: [
      ['Mrs. Blewett wanted a worker, and the Cuthberts wanted a boy. When did somebody want Anne herself?', '블루엣 부인은 일꾼을, 커스버트 남매는 남자아이를 원했어요. 앤이라는 사람을 원한 것은 언제부터일까요?'],
      ['Anne tells stories, and she can tell a lie. What is the difference?', '앤은 이야기를 지어내기도 하고, 거짓말을 하기도 해요. 둘은 무엇이 다를까요?'],
      ['"It\'s nothing," says Matthew. When do you put on a brave face? Who sees behind it?', '매슈는 "별거 아니다"라고 해요. 여러분은 언제 괜찮은 척하나요? 누가 그걸 알아보나요? (말하고 싶은 것만 말해요.)'],
      ['Which one is harder: to say sorry or to accept an apology? Find an example in the story.', '사과하는 것과 사과를 받아 주는 것, 무엇이 더 어려울까요? 이야기에서 예를 찾아보세요.'],
      ['Compare your ending with the ending in the novel. In which one does Anne have a home?', '내가 찾은 결말과 원작의 결말을 견주어 보세요. 앤에게 집이 있는 결말은 어느 것인가요? 집이란 무엇일까요?']]
  },
  phantom: {
    id: 'phantom', no: 7, t: 'He Called It Love', k: '오페라의 유령, 그가 사랑이라고 부른 것', url: G.url, one: G.one, sky: 'ember',
    book: {t: '『오페라의 유령』', en: 'The Phantom of the Opera', by: '가스통 르루', y: '1910년', end: 'tears'},
    lead: '벽 속의 목소리가 노래를 가르쳐 줘요.<br>그런데 규칙이 하나씩 늘어나요.', tag: '『오페라의 유령』의 크리스틴이 되어 대답하기',
    ends: {tears: 'Poor Erik', queen: 'The Queen of the Lake', train: 'The Night Train North', own: 'My Own Teacher', no: 'The Shortest Word', box: 'A Handle on Both Sides'},
    who: {C: ['Christine', 0], V: ['A voice in the wall'], E: ['Erik', 1], R: ['Raoul', 2], M: ['Meg', 3], Y: ['Madame Giry', 4], D: ['The Daroga', 5]}, faces: 6,
    steps: ['The Voice', 'The Lake', 'The Ball', 'The Boxes', 'After'],
    at: (w, end, seen = []) => end ? 4 : ahead(w => /^The next night · The stage|^Eleven at night|^Midnight · The house/.test(w) ? 3 : /masked ball|The roof|Rue de Rivoli/.test(w) ? 2 : /^Another winter|^That night|^Two weeks/.test(w) ? 1 : 0)(w, end, seen),
    ask: '내가 크리스틴이라면 어떻게 할까요?', wall: '분장실의 거울', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 르루가 쓴 결말이에요.',
    note: ['크리스틴에게, 또는 에리크나 메그에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Christine, ...'],
    items: {
      rules: ['Two rules', '두 가지 규칙', () => '<div class="sheetm slip"><p>1. Tell nobody.</p><p>2. See nobody.</p></div>', "My father's angel was never jealous."],
      candy: ['The gentleman in Box Five', '5번 특별석 손님', () => '<div class="plate"><p><b>Box Five</b></p><p>Candy for Madame Giry.</p><p>20,000 francs a month from the managers.</p></div>', '"Christine. Angels don\'t need money."'],
      ring: ['A plain gold ring', '금반지', () => RING, 'Rule number four. It looked like a present.'],
      feather: ['A red feather', '붉은 깃털', () => FEATHER, '"Nobody ever asked me before."'],
      boxes: ['Two small black boxes', '작고 까만 상자 두 개', () => '<div class="plate"><p><b>The scorpion</b> &nbsp; "Yes, Erik."</p><p><b>The grasshopper</b> &nbsp; "No."</p></div>', 'It had two boxes, and only one answer.']
    },
    talk: [
      ['How many rules does Erik make? Which one was the first warning?', '에리크가 만든 규칙은 모두 몇 가지인가요? 어떤 규칙이 첫 번째 경고였을까요?'],
      ['"Angels don\'t say: Don\'t tell your friends." When should you tell somebody a secret?', '메그는 천사라면 "친구에게 말하지 마"라고 하지 않는다고 해요. 비밀을 누군가에게 말해야 하는 때는 언제일까요?'],
      ['People are afraid of Erik\'s face. What is Christine afraid of?', '사람들은 에리크의 얼굴을 무서워해요. 크리스틴이 무서워하는 것은 무엇인가요?'],
      ['Erik had a very hard life. Does that change what is right and wrong?', '에리크는 몹시 힘들게 살아왔어요. 그렇다고 해서 옳고 그름이 달라질까요?'],
      ['"He called it love." Do you? Compare your ending with the ending in the novel.', '그는 그것을 사랑이라고 불렀어요. 여러분도 그렇게 부르겠어요? 내가 찾은 결말과 원작의 결말을 견주어 말해 보세요.']]
  },
  pride: {
    id: 'pride', no: 8, t: "I'm Never Wrong About People", k: '오만과 편견, 나는 사람을 잘못 본 적이 없다', url: H.url, one: H.one, sky: 'seed',
    book: {t: '『오만과 편견』', en: 'Pride and Prejudice', by: '제인 오스틴', y: '1813년', end: 'hill'},
    lead: '나는 첫눈에 사람을 알아봐요. 틀린 적이 없어요.<br>아마도요.', tag: '『오만과 편견』의 엘리자베스가 되어 내 판단을 다시 보기',
    ends: {hill: 'All But Number One', two: 'Fifty-Two Sundays', yes: 'Ten Thousand a Year', collins: 'The Chair by the Window', never: 'Never Wrong', door: 'The Open Door'},
    who: {Z: ['Elizabeth', 0], J: ['Jane', 1], M: ['Mother', 3], F: ['Father', 4], D: ['Mr. Darcy', 5], B: ['Mr. Bingley', 6], W: ['Mr. Wickham', 7], C: ['Mr. Collins', 8], L: ['Charlotte', 9], Y: ['Lydia', 2], G: ['Lady Catherine', 10], H: ['The housekeeper']}, faces: 11,
    steps: ['Longbourn', 'The Ball', 'Kent', 'Pemberley', 'After'],
    at: ahead(w => /years? later|^October/.test(w) ? 4 : /^July|days later|^September · (Longbourn$|Our garden)/.test(w) ? 3 : /^(March|April|The next morning|The same day)/.test(w) ? 2 : /^(November 2|December)/.test(w) ? 1 : 0),
    ask: '내가 엘리자베스라면 어떻게 할까요?', wall: '롱번의 벽난로 위', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 오스틴이 쓴 결말이에요.',
    note: ['엘리자베스에게, 또는 다시 씨에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Elizabeth, ...'],
    items: {
      list1: ['My list', '나의 목록', () => '<div class="sheetm slip"><p><b>Mr. Darcy</b></p><p>1. He\'s proud.</p></div>', 'I heard that one with my own ears.'],
      list2: ['My list, again', '다시 쓴 목록', () => '<div class="sheetm slip"><p><b>He\'s proud.</b><br>I heard it from his own mouth.</p><p><b>He was cruel to Mr. Wickham.</b><br>Who told me? Mr. Wickham.<br>Who else? Nobody.</p></div>', 'I was wrong.']
    },
    talk: [
      ['Look at Elizabeth\'s list. What did she see, and what did she only hear?', '엘리자베스의 목록을 보세요. 직접 본 것은 무엇이고, 듣기만 한 것은 무엇인가요?'],
      ['Mr. Wickham tells a sad story. Why does Elizabeth believe him so quickly?', '위컴 씨가 슬픈 이야기를 들려줘요. 엘리자베스는 왜 그렇게 빨리 믿었을까요?'],
      ['Mr. Collins and Mr. Darcy both ask Elizabeth to marry them. Who listens to her answer?', '콜린스 씨와 다시 씨가 모두 청혼해요. 엘리자베스의 대답을 귀 기울여 듣는 사람은 누구인가요?'],
      ['When did you change your mind about a person? What did you see or hear?', '어떤 사람에 대한 생각이 바뀐 적이 있나요? 무엇을 보거나 듣고 바뀌었나요? (말하고 싶은 것만 말해요.)'],
      ['"I was wrong" is a short sentence. Why is it so difficult? Compare your ending with Austen\'s ending.', '"내가 틀렸다"는 짧은 말인데 왜 이렇게 어려울까요? 내가 찾은 결말과 오스틴의 결말을 견주어 보세요.']]
  },
  daddy: {
    id: 'daddy', no: 9, t: 'You Never Answer', k: '키다리 아저씨, 답장은 오지 않는다', url: I.url, one: I.one, sky: 'snow',
    book: {t: '『키다리 아저씨』', en: 'Daddy-Long-Legs', by: '진 웹스터', y: '1912년', end: 'true'},
    lead: '달마다 편지를 보내요. 답장은 오지 않아요.<br>그 사람은 정말 읽고 있을까요?', tag: '『키다리 아저씨』의 주디가 되어 답장 없는 편지 쓰기',
    ends: {true: "Didn't You Guess?", guess: 'Twelve Letters', paid: 'Paid in Full', yellow: 'No More Blue Wednesdays', polite: "I'm Very Well, Thank You", stamp: 'The Last Stamp'},
    who: {J: ['Judy', 0], V: ['Jervis', 1], S: ['Sallie', 2], U: ['Julia', 3], L: ['Mrs. Lippett', 4], M: ['Mrs. Semple', 5], K: ['The secretary']}, faces: 6,
    steps: ['The Shadow', 'College', 'The Farm', 'Mr. Smith', 'After'],
    at: (w, end, seen = []) => end ? 4 : ahead(w => /^October|^September · Lock|last day of college/.test(w) ? 4 : /one year later|by the lake|third year|basement|^August/.test(w) ? 3 : /^July/.test(w) ? 2 : /^(The first Wed|The same evening)/.test(w) ? 0 : 1)(w, end, seen),
    ask: '내가 주디라면 어떻게 할까요?', wall: '주디의 편지함', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 웹스터가 쓴 결말이에요.',
    note: ['키다리 아저씨에게, 또는 주디에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Daddy-Long-Legs, ...'],
    items: {
      card: ['The card with the roses', '장미와 함께 온 카드', () => '<div class="sheetm slip back"><p>I hope that you will soon be well.</p></div>', 'A funny handwriting. It leans back, like a man in a comfortable chair.'],
      program: ['The graduation program', '졸업식 순서지', () => '<div class="plate news"><p><b>GRADUATION DAY</b></p><p>Wednesday, ten o\'clock</p></div><div class="sheetm slip back"><p>Jervis Pendleton</p><p>New York</p></div>', 'He wrote his address on the back.']
    },
    talk: [
      ['Judy has to write letters, but nobody has to answer. Is that fair? What would you change in the rules?', '주디는 편지를 써야 하지만 아무도 답장할 의무는 없어요. 공평한가요? 규칙을 어떻게 바꾸고 싶나요?'],
      ['Find three signs that show who Daddy-Long-Legs is. When did you guess?', '키다리 아저씨가 누구인지 알려 주는 단서를 세 가지 찾아보세요. 여러분은 언제 알아차렸나요?'],
      ['He knows everything about Judy, and she knows nothing about him. How does that change what he says and does?', '그는 주디를 다 알고, 주디는 그를 전혀 몰라요. 그 사실이 그의 말과 행동을 어떻게 바꾸나요?'],
      ['Is it always good to accept help? When does help become a string?', '도움은 늘 받는 것이 좋을까요? 도움이 사람을 묶는 끈이 되는 때는 언제일까요?'],
      ['Compare your ending with the ending in the novel. In which one is Judy the most free?', '내가 찾은 결말과 원작의 결말을 견주어 보세요. 주디가 가장 자유로운 결말은 어느 것인가요?']]
  },
  garden: {
    id: 'garden', no: 10, t: 'The Key in the Ground', k: '비밀의 화원, 땅속에서 찾은 열쇠', url: J.url, one: J.one, sky: 'seed',
    book: {t: '『비밀의 화원』', en: 'The Secret Garden', by: '프랜시스 호지슨 버넷', y: '1911년', end: 'father'},
    lead: '방이 백 개인 집, 문이 없는 정원.<br>밤마다 누군가 울어요.', tag: '『비밀의 화원』의 메리가 되어 잠긴 문 열기',
    ends: {father: 'In the Garden', earth: 'A Bit of Earth', gate: 'A Hundred Keys', lock: 'Both Sides of the Wall', one: 'One Perfect Corner', wind: "It Wasn't the Wind"},
    who: {M: ['Mary', 0], C: ['Colin', 1], D: ['Dickon', 2], A: ['Martha', 3], K: ['Mrs. Medlock', 4], B: ['Ben', 5], F: ['My uncle', 6]}, faces: 7,
    steps: ['The House', 'The Key', 'The Crying', 'The Garden', 'Later'],
    at: (w, end, seen = []) => end ? 4 : ahead(w => /^September/.test(w) ? 4 : /^(May|Summer|The same afternoon)/.test(w) ? 3 : /^(That same night|Two weeks)/.test(w) ? 2 : /^(March|April|The same morning)/.test(w) ? 1 : 0)(w, end, seen),
    ask: '내가 메리라면 어떻게 할까요?', wall: '메리의 온실', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 버넷이 쓴 결말이에요.',
    note: ['메리에게, 또는 콜린이나 디콘에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Mary, ...'],
    items: {
      key: ['An old key', '낡은 열쇠', () => KEY, 'It had been in the ground for a long time.']
    },
    talk: [
      ['Everybody in the house says, "It\'s the wind." Why do they say it? Who do they want to protect?', '집안사람들은 모두 "바람 소리"라고 해요. 왜 그렇게 말할까요? 누구를 지키려는 걸까요?'],
      ['Mary, Colin and the garden are the same in some ways. What do they have in common?', '메리와 콜린과 정원은 닮은 데가 있어요. 무엇이 닮았나요?'],
      ['Mary is angry with Colin when he screams, and it helps him. Is anger sometimes kind?', '메리는 비명을 지르는 콜린에게 화를 내고, 그것이 콜린을 도와요. 화가 친절이 될 때도 있을까요?'],
      ['Who should know about the garden? Who should have the key?', '정원을 알아야 할 사람은 누구인가요? 열쇠는 누가 가져야 할까요?'],
      ['Compare your ending with the ending in the novel. Where is Mary at the end, and is she happy there?', '내가 찾은 결말과 원작의 결말을 견주어 보세요. 마지막에 메리는 어디에 있나요? 거기서 행복한가요?']]
  },
  eyre: {
    id: 'eyre', no: 11, t: 'I Am No Bird', k: '제인 에어, 나는 새가 아니에요', url: K.url, one: K.one, sky: 'ember',
    book: {t: '『제인 에어』', en: 'Jane Eyre', by: '샬럿 브론테', y: '1847년', end: 'reader'},
    lead: '3층 문 뒤에서 누가 웃고 있어요.<br>아무도 이름을 말해 주지 않아요.', tag: '『제인 에어』가 되어 하고 싶은 말을 하기',
    ends: {reader: 'Reader, I Married Him', bertha: 'Her Name Was Bertha', villa: 'The White House by the Sea', school: 'A Front Door of My Own', india: 'Good Is Not the Same as Kind', adele: 'A Present in the Box'},
    who: {E: ['Jane', 0], R: ['Mr. Rochester', 1], T: ['The woman upstairs', 2], G: ['Grace Poole', 3], Q: ['Adele', 4], S: ['St. John', 5], V: ['Diana', 6], U: ['My aunt'], H: ['Helen'], F: ['Mrs. Fairfax'], L: ['A lawyer'], I: ['The innkeeper']}, faces: 7,
    steps: ['The Red Room', 'Thornfield', 'The Veil', 'The Moor', 'After'],
    at: (w, end, seen = []) => end ? 4 : ahead(w => /^Two days later/.test(w) ? 4 : /^(Three days|Autumn|May|That night · The dark)/.test(w) ? 3 : /^(July|Before sunrise|The next morning|That night · Thornfield)/.test(w) ? 2 : /^(October|January|March|Midsummer)/.test(w) ? 1 : 0)(w, end, seen),
    ask: '내가 제인이라면 어떻게 할까요?', wall: '제인의 창가', wallP: '결말을 하나 찾을 때마다 빈칸이 채워져요. 그중 하나는 작가 브론테가 쓴 결말이에요.',
    note: ['제인에게, 또는 버사나 로체스터에게 하고 싶은 말을 영어로 한두 문장 써 보세요. 선생님만 볼 수 있어요.', 'Dear Jane, ...'],
    items: {
      veil: ['Half of a veil', '찢어진 면사포 반쪽', () => VEIL, "Dreams don't tear things."]
    },
    talk: [
      ['Find all the locked doors in this story. Who is behind each one? Who has the key?', '이 이야기에서 잠긴 문을 모두 찾아보세요. 문마다 뒤에 누가 있고, 열쇠는 누가 가지고 있나요?'],
      ['"I am no bird, and no net can hold me." What are the nets in Jane\'s life?', '"나는 새가 아니에요. 어떤 그물도 나를 가두지 못해요." 제인의 삶에서 그물은 무엇인가요?'],
      ['Everybody talks about the woman upstairs. Nobody talks to her. When does that happen in real life?', '모두 위층 여자에 대해 말하지만, 그 사람에게 말을 거는 사람은 없어요. 실제로는 언제 이런 일이 일어날까요?'],
      ['Jane loves Mr. Rochester, and she leaves. Is she right?', '제인은 로체스터를 사랑하면서도 떠나요. 옳은 선택일까요?'],
      ['Compare your ending with the ending in the novel. In which one does Jane care for herself the most?', '내가 찾은 결말과 원작의 결말을 견주어 보세요. 제인이 자기 자신을 가장 아끼는 결말은 어느 것인가요?']]
  }
}
