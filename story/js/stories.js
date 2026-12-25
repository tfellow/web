/* 이야기마다 다른 것: 제목, 결말, 등장인물, 시간 줄, 주머니, 화면에 쓰는 말. 이야기 글은 data/<id>.json 에 있어요 */
const V = '?v=1'
export const strip = (cells, note = '') => `<figure class="strip">${cells.join('')}<figcaption>${note}</figcaption></figure>`
const pics = dir => { const url = n => `img/${dir}${n}.webp${V}`; return {url, crop: (n, i) => `<i class="f q${i}" style="background-image:url(${url(n)})"></i>`, one: n => `<i class="f" style="background-image:url(${url(n)})"></i>`} }
const A = pics(''), B = pics('thief/')

/* 악보와 쪽지 (둘째 줄 음표 = 솔) */
const LINES = [0, 1, 2, 3, 4].map(i => `<path d="M4 ${18 + i * 10}H296"/>`).join('')
const CLEF = '<path class="clef" d="M27 61c-9 1-13-6-9-12 4-7 14-6 15 1 1 6-5 10-10 7m4 4c-14 1-20-11-12-21 5-7 15-12 17-22 1-7-5-10-8-3-3 8 2 26 5 42 2 11-9 14-12 8"/>'
const staff = notes => `<svg class="staff" viewBox="0 0 300 78" aria-hidden="true"><g class="ln">${LINES}</g>${CLEF}${notes.map(([x, y]) => `<g><ellipse cx="${x}" cy="${y}" rx="7.4" ry="5.2" transform="rotate(-18 ${x} ${y})"/><path d="M${x + 6.6} ${y - 2}V${y - 32}"/></g>`).join('')}</svg>`
const tune = (seed, n = 8) => Array.from({length: n}, (_, i) => [64 + i * 29, 58 - ((seed * (i + 3) * 7 + i * i) % 8) * 5])
const sheet = (no, words, purple) => `<div class="sheetm"><small>Page ${no}</small>${words.map((w, i) => `${staff(tune(no * 3 + i))}<p>${w}</p>`).join('')}${purple.map((w, i) => `${words.length ? '' : staff(tune(5 + i))}<p class="pp">${w}</p>`).join('')}</div>`
const SOL = '<button class="ghost snd" data-snd="sol">♪ 이 음 들어 보기</button>'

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
  }
}
