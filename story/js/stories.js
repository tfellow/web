/* 이야기마다 다른 것: 제목, 결말, 등장인물, 시간 줄, 주머니, 화면에 쓰는 말. 이야기 글은 data/<id>.json 에 있어요 */
const V = '?v=1'
export const strip = (cells, note = '') => `<figure class="strip">${cells.join('')}<figcaption>${note}</figcaption></figure>`
const pics = dir => { const url = n => `img/${dir}${n}.webp${V}`; return {url, crop: (n, i) => `<i class="f q${i}" style="background-image:url(${url(n)})"></i>`, one: n => `<i class="f" style="background-image:url(${url(n)})"></i>`} }
const A = pics(''), B = pics('thief/'), C = pics('jo/'), D = pics('necklace/'), E = pics('mermaid/')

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
  }
}
