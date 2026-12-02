// MY Basic Test — 문항 은행 (모든 문항은 이 앱을 위해 새로 쓴 것)
// s = 진단 영역, b = 문항 난이도(로짓, MY Level Test 와 같은 눈금)
//   눈금: 알파벳 단계 ≈ -5.5~-4.5, Pre-A1 ≈ -4.6~-2.0, A1 ≈ -2.0~-1.0 (MY Level Test 의 Pre-A1|A1 경계 -2, A1|A2 경계 -1 과 같아요)
// k = 한국어 지시문, show = 크게 보여 주는 부분, p = 함께 보여 줄 짧은 글(PASSAGES 의 id)
// a = 정답 보기 번호(항상 0). 화면에서 정답 위치가 1~4번에 고르게 가도록 섞어요.
// emo: 보기가 그림(이모지)일 때 true
window.BT_BANK = {
  strands: [
    { id: "alpha", name: "알파벳", ico: "🔤", desc: "대문자·소문자, 알파벳 순서" },
    { id: "phonics", name: "파닉스", ico: "🔊", desc: "글자와 소리 연결, 단어 읽기(해독)" },
    { id: "sight", name: "사이트워드", ico: "👀", desc: "I, the, they 처럼 자주 쓰는 단어" },
    { id: "vocab", name: "기초 어휘", ico: "🖼️", desc: "그림과 단어, 생활 낱말" },
    { id: "read", name: "문장 읽기", ico: "📖", desc: "문장 뜻 이해, 짧은 글 읽기" },
    { id: "gram", name: "기초 문법", ico: "🧩", desc: "be동사, 복수, 시제의 첫걸음" }
  ],
  passages: {
    tom: "Tom is ten. He has a dog.\nThe dog's name is Max.\nMax is brown. He likes to run.",
    mina: "Mina gets up at seven.\nShe eats bread for breakfast.\nThen she goes to school by bus.",
    lib: "LIBRARY RULES\n1. Be quiet.\n2. Do not eat or drink.\n3. Return books in two weeks.",
    jiho: "Yesterday was Sunday. Jiho went to the park with his family. They had lunch there. Then it started to rain, so they went home early.",
    sora: "Sora opened the window. She smiled and put on her sunglasses. \"Let's go to the beach!\" she said."
  },
  items: [
    // ---------------- 1. 알파벳 ----------------
    { id: "a01", s: "alpha", b: -5.8, k: "왼쪽과 똑같은 글자를 고르세요.", show: "R", o: ["R", "P", "B", "K"], big: 1 },
    { id: "a02", s: "alpha", b: -5.5, k: "대문자 A와 짝이 되는 소문자는?", show: "A", o: ["a", "e", "o", "u"], big: 1 },
    { id: "a03", s: "alpha", b: -5.3, k: "빈칸에 들어갈 알파벳은?", show: "A  B  C  _  E", o: ["D", "F", "B", "G"], big: 1 },
    { id: "a04", s: "alpha", b: -5.1, k: "대문자 G와 짝이 되는 소문자는?", show: "G", o: ["g", "q", "j", "p"], big: 1 },
    { id: "a05", s: "alpha", b: -4.9, k: "소문자 b와 짝이 되는 대문자는?", show: "b", o: ["B", "D", "P", "R"], big: 1 },
    { id: "a06", s: "alpha", b: -4.8, k: "빈칸에 들어갈 알파벳은?", show: "k  l  m  _  o", o: ["n", "h", "u", "r"], big: 1 },
    { id: "a07", s: "alpha", b: -4.7, k: "소문자 d와 짝이 되는 대문자는?", show: "d", o: ["D", "B", "Q", "P"], big: 1 },
    { id: "a08", s: "alpha", b: -4.6, k: "대문자와 소문자가 바르게 짝지어진 것은?", o: ["H h", "H n", "H k", "H b"], big: 1 },
    { id: "a09", s: "alpha", b: -4.5, k: "빈칸에 들어갈 알파벳은?", show: "r  s  t  _  v", o: ["u", "w", "n", "y"], big: 1 },
    { id: "a10", s: "alpha", b: -4.4, k: "알파벳 순서대로 바르게 놓인 것은?", o: ["f g h i", "f h g i", "g f h i", "f g i h"], big: 1 },
    { id: "a11", s: "alpha", b: -4.2, k: "q 바로 앞에 오는 알파벳은?", show: "q", o: ["p", "r", "o", "b"], big: 1 },
    { id: "a12", s: "alpha", b: -4.1, k: "단어를 모두 대문자로 바르게 바꾼 것은?", show: "bed", o: ["BED", "DEB", "BEP", "PED"], big: 1 },

    // ---------------- 2. 파닉스 (글자 ↔ 소리) ----------------
    { id: "p01", s: "phonics", b: -4.6, k: "‘ㅂ’ 소리로 시작하는 단어는?", o: ["bag", "dog", "sun", "map"] },
    { id: "p02", s: "phonics", b: -4.4, k: "‘ㅅ’ 소리로 시작하는 단어는?", o: ["sun", "fan", "hat", "cup"] },
    { id: "p03", s: "phonics", b: -4.1, k: "‘캣(고양이)’으로 읽는 단어는?", o: ["cat", "cut", "kit", "cot"] },
    { id: "p04", s: "phonics", b: -3.9, k: "‘맵(지도)’으로 읽는 단어는?", o: ["map", "mop", "nap", "mat"] },
    { id: "p05", s: "phonics", b: -3.8, k: "첫소리가 다른 단어 하나는?", o: ["book", "dog", "desk", "duck"] },
    { id: "p06", s: "phonics", b: -3.7, k: "‘핀’으로 읽는 단어는?", o: ["pin", "pen", "pan", "pun"] },
    { id: "p07", s: "phonics", b: -3.5, k: "‘베드(침대)’로 읽는 단어는?", o: ["bed", "bad", "bid", "bud"] },
    { id: "p08", s: "phonics", b: -3.4, k: "cat과 끝소리가 같은(라임) 단어는?", show: "cat", o: ["hat", "cap", "cut", "can"] },
    { id: "p09", s: "phonics", b: -3.3, k: "‘핫(뜨거운)’으로 읽는 단어는?", o: ["hot", "hat", "hut", "hit"] },
    { id: "p10", s: "phonics", b: -3.2, k: "‘쉽(배)’으로 읽는 단어는?", o: ["ship", "chip", "sip", "shop"] },
    { id: "p11", s: "phonics", b: -3.1, k: "‘칩(감자칩)’으로 읽는 단어는?", o: ["chip", "ship", "tip", "chop"] },
    { id: "p12", s: "phonics", b: -3.0, k: "‘트리(나무)’로 읽는 단어는?", o: ["tree", "three", "try", "true"] },
    { id: "p13", s: "phonics", b: -2.9, k: "‘케이크’로 읽는 단어는?", o: ["cake", "cook", "coke", "kick"] },
    { id: "p14", s: "phonics", b: -2.8, k: "‘카이트(연)’로 읽는 단어는?", o: ["kite", "kit", "cute", "coat"] },
    { id: "p15", s: "phonics", b: -2.7, k: "‘플레이(놀다)’로 읽는 단어는?", o: ["play", "pray", "plan", "pay"] },
    { id: "p16", s: "phonics", b: -2.5, k: "‘스네이크(뱀)’로 읽는 단어는?", o: ["snake", "snack", "sneak", "smoke"] },

    // ---------------- 3. 사이트워드 (자주 쓰는 단어, Dolch·Fry 목록) ----------------
    { id: "s01", s: "sight", b: -4.3, k: "‘나는’에 알맞은 단어는?", o: ["I", "a", "it", "in"] },
    { id: "s02", s: "sight", b: -4.0, k: "‘그는’에 알맞은 단어는?", o: ["he", "she", "we", "me"] },
    { id: "s03", s: "sight", b: -3.8, k: "‘아니요’에 알맞은 단어는?", o: ["no", "on", "not", "now"] },
    { id: "s04", s: "sight", b: -3.6, k: "‘그녀는’에 알맞은 단어는?", o: ["she", "see", "he", "the"] },
    { id: "s05", s: "sight", b: -3.5, k: "‘작은’에 알맞은 단어는?", o: ["little", "like", "look", "live"] },
    { id: "s06", s: "sight", b: -3.4, k: "‘이것’에 알맞은 단어는?", o: ["this", "that", "the", "then"] },
    { id: "s07", s: "sight", b: -3.3, k: "‘그들은’에 알맞은 단어는?", o: ["they", "them", "then", "the"] },
    { id: "s08", s: "sight", b: -3.2, k: "‘어디’에 알맞은 단어는?", o: ["where", "were", "what", "when"] },
    { id: "s09", s: "sight", b: -3.1, k: "‘보았다’에 알맞은 단어는?", o: ["saw", "was", "see", "sat"] },
    { id: "s10", s: "sight", b: -3.0, k: "‘원하다’에 알맞은 단어는?", o: ["want", "went", "what", "wait"] },
    { id: "s11", s: "sight", b: -2.9, k: "‘~와 함께’에 알맞은 단어는?", o: ["with", "which", "will", "wish"] },
    { id: "s12", s: "sight", b: -2.8, k: "‘그들의’에 알맞은 단어는?", o: ["their", "there", "they", "then"] },
    { id: "s13", s: "sight", b: -2.7, k: "‘갔다’에 알맞은 단어는?", o: ["went", "want", "when", "wind"] },
    { id: "s14", s: "sight", b: -2.6, k: "‘왜’에 알맞은 단어는?", o: ["why", "who", "how", "way"] },
    { id: "s15", s: "sight", b: -2.4, k: "‘항상’에 알맞은 단어는?", o: ["always", "also", "away", "around"] },

    // ---------------- 4. 기초 어휘 (그림 ↔ 단어) ----------------
    { id: "v01", s: "vocab", b: -4.4, k: "그림에 알맞은 단어는?", show: "🐶", emoShow: 1, o: ["dog", "cat", "pig", "cow"] },
    { id: "v02", s: "vocab", b: -4.2, k: "그림에 알맞은 단어는?", show: "🍎", emoShow: 1, o: ["apple", "grape", "lemon", "melon"] },
    { id: "v03", s: "vocab", b: -4.0, k: "단어에 알맞은 그림은?", show: "fish", o: ["🐟", "🐦", "🐍", "🐢"], emo: 1 },
    { id: "v04", s: "vocab", b: -3.8, k: "단어의 뜻은?", show: "big", o: ["큰", "작은", "긴", "빠른"] },
    { id: "v05", s: "vocab", b: -3.7, k: "그림에 알맞은 단어는?", show: "☀️", emoShow: 1, o: ["sun", "moon", "star", "rain"] },
    { id: "v06", s: "vocab", b: -3.6, k: "단어에 알맞은 색은?", show: "red", o: ["🔴", "🔵", "🟢", "🟡"], emo: 1 },
    { id: "v07", s: "vocab", b: -3.4, k: "단어에 알맞은 그림은?", show: "eye", o: ["👁️", "👂", "👃", "👄"], emo: 1 },
    { id: "v08", s: "vocab", b: -3.2, k: "그림에 알맞은 단어는?", show: "🚌", emoShow: 1, o: ["bus", "bike", "boat", "train"] },
    { id: "v09", s: "vocab", b: -3.0, k: "그림에 알맞은 단어는?", show: "👟", emoShow: 1, o: ["shoes", "socks", "shirt", "skirt"] },
    { id: "v10", s: "vocab", b: -2.8, k: "그림에 알맞은 단어는?", show: "😢", emoShow: 1, o: ["sad", "happy", "angry", "tired"] },
    { id: "v11", s: "vocab", b: -2.6, k: "단어에 알맞은 숫자는?", show: "fifteen", o: ["15", "50", "5", "51"], big: 1 },
    { id: "v12", s: "vocab", b: -2.5, k: "그림에 알맞은 단어는?", show: "🌧️", emoShow: 1, o: ["rainy", "sunny", "windy", "snowy"] },
    { id: "v13", s: "vocab", b: -2.3, k: "단어의 뜻은?", show: "Wednesday", o: ["수요일", "월요일", "목요일", "화요일"] },
    { id: "v14", s: "vocab", b: -2.1, k: "단어의 뜻은?", show: "February", o: ["2월", "4월", "12월", "11월"] },
    { id: "v15", s: "vocab", b: -2.0, k: "그림에 알맞은 단어는?", show: "🏥", emoShow: 1, o: ["hospital", "hotel", "library", "museum"] },
    { id: "v16", s: "vocab", b: -1.8, k: "단어의 뜻은?", show: "breakfast", o: ["아침 식사", "저녁 식사", "점심 식사", "간식 시간"] },
    { id: "v17", s: "vocab", b: -1.6, k: "그림에 알맞은 단어는?", show: "🥤", emoShow: 1, sub: "목이 말라요!", o: ["thirsty", "hungry", "sleepy", "sick"] },
    { id: "v18", s: "vocab", b: -1.3, k: "단어의 뜻은?", show: "borrow", o: ["빌리다", "돌려주다", "사다", "팔다"] },

    // ---------------- 5. 문장 읽기 ----------------
    { id: "r01", s: "read", b: -3.4, k: "문장의 뜻으로 알맞은 것은?", show: "I like apples.", o: ["나는 사과를 좋아한다.", "나는 사과를 먹는다.", "나는 포도를 좋아한다.", "나는 사과를 싫어한다."] },
    { id: "r02", s: "read", b: -3.2, k: "문장의 뜻으로 알맞은 것은?", show: "This is my dog.", o: ["이것은 나의 개다.", "이것은 너의 개다.", "저것은 나의 고양이다.", "나는 개를 좋아한다."] },
    { id: "r03", s: "read", b: -3.0, k: "문장의 뜻으로 알맞은 것은?", show: "She has a red bag.", o: ["그녀는 빨간 가방이 있다.", "그녀는 파란 가방이 있다.", "그는 빨간 가방이 있다.", "그녀는 빨간 모자가 있다."] },
    { id: "r04", s: "read", b: -2.8, k: "문장의 뜻으로 알맞은 것은?", show: "My sister is tall.", o: ["내 언니는 키가 크다.", "내 언니는 키가 작다.", "내 오빠는 키가 크다.", "내 언니는 나이가 많다."] },
    { id: "r05", s: "read", b: -2.6, k: "Tom은 몇 살인가요?", p: "tom", o: ["10살", "2살", "12살", "3살"] },
    { id: "r06", s: "read", b: -2.5, k: "문장의 뜻으로 알맞은 것은?", show: "It is cold and snowy today.", o: ["오늘은 춥고 눈이 온다.", "오늘은 덥고 맑다.", "어제는 춥고 눈이 왔다.", "오늘은 춥고 비가 온다."] },
    { id: "r07", s: "read", b: -2.4, k: "Max는 무슨 색인가요?", p: "tom", o: ["갈색", "검은색", "흰색", "회색"] },
    { id: "r08", s: "read", b: -2.2, k: "다음 문장의 He가 가리키는 것은?", show: "Max is brown. He likes to run.", p: "tom", o: ["Max(개)", "Tom", "Tom의 아빠", "고양이"] },
    { id: "r09", s: "read", b: -2.3, k: "문장의 뜻으로 알맞은 것은?", show: "We play soccer after school.", o: ["우리는 방과 후에 축구를 한다.", "우리는 수업 전에 축구를 한다.", "우리는 방과 후에 야구를 한다.", "그들은 방과 후에 축구를 본다."] },
    { id: "r10", s: "read", b: -2.1, k: "Mina는 아침으로 무엇을 먹나요?", p: "mina", o: ["빵", "밥", "우유", "사과"] },
    { id: "r11", s: "read", b: -1.9, k: "Mina는 학교에 어떻게 가나요?", p: "mina", o: ["버스로", "걸어서", "자전거로", "지하철로"] },
    { id: "r12", s: "read", b: -1.7, k: "도서관에서 하면 안 되는 일은?", p: "lib", o: ["음식 먹기", "책 빌리기", "조용히 읽기", "책 돌려주기"] },
    { id: "r13", s: "read", b: -1.5, k: "빌린 책은 언제까지 돌려줘야 하나요?", p: "lib", o: ["2주 안에", "2일 안에", "1주 안에", "한 달 안에"] },
    { id: "r14", s: "read", b: -1.4, k: "글을 읽고 알 수 있는 날씨는?", p: "sora", o: ["맑고 화창하다", "비가 오고 있다", "눈이 오고 있다", "바람이 아주 세다"] },
    { id: "r15", s: "read", b: -1.2, k: "이 글의 제목으로 알맞은 것은?", p: "jiho", o: ["지호 가족의 일요일 나들이", "지호의 새로운 학교 친구", "비 오는 날의 학교 생활", "공원에서 지켜야 할 규칙"] },
    { id: "r16", s: "read", b: -1.0, k: "지호네 가족이 일찍 집에 간 까닭은?", p: "jiho", o: ["비가 오기 시작해서", "점심을 다 먹어서", "모두 너무 피곤해서", "공원 문이 닫혀서"] },

    // ---------------- 6. 기초 문법 ----------------
    { id: "g01", s: "gram", b: -3.6, k: "빈칸에 알맞은 말은?", show: "I ___ a student.", o: ["am", "is", "are", "be"] },
    { id: "g02", s: "gram", b: -3.3, k: "빈칸에 알맞은 말은?", show: "They ___ my friends.", o: ["are", "is", "am", "be"] },
    { id: "g03", s: "gram", b: -3.1, k: "빈칸에 알맞은 말은?", show: "I have two ___.", o: ["dogs", "dog", "doges", "a dog"] },
    { id: "g04", s: "gram", b: -2.9, k: "빈칸에 알맞은 말은? (엄마를 소개해요 👩)", show: "___ is my mom.", o: ["She", "He", "It", "We"] },
    { id: "g05", s: "gram", b: -2.8, k: "빈칸에 알맞은 말은?", show: "I eat ___ egg.", o: ["an", "a", "two", "these"] },
    { id: "g06", s: "gram", b: -2.6, k: "빈칸에 알맞은 말은?", show: "I can ___ fast.", o: ["run", "runs", "running", "ran"] },
    { id: "g07", s: "gram", b: -2.5, k: "빈칸에 알맞은 말은?", show: "___ you happy?", o: ["Are", "Is", "Do", "Am"] },
    { id: "g08", s: "gram", b: -2.4, k: "빈칸에 알맞은 말은?", show: "He ___ soccer every day.", o: ["plays", "play", "playing", "to play"] },
    { id: "g09", s: "gram", b: -2.2, k: "빈칸에 알맞은 말은?", show: "Look! The baby ___.", o: ["is sleeping", "sleep", "are sleeping", "to sleep"] },
    { id: "g10", s: "gram", b: -2.1, k: "빈칸에 알맞은 말은?", show: "She ___ like milk.", o: ["doesn't", "don't", "isn't", "aren't"] },
    { id: "g11", s: "gram", b: -2.0, k: "빈칸에 알맞은 말은?", show: "There ___ a book on the desk.", o: ["is", "are", "am", "be"] },
    { id: "g12", s: "gram", b: -1.8, k: "빈칸에 알맞은 말은?", show: "I ___ to the zoo yesterday.", o: ["went", "go", "goes", "going"] },
    { id: "g13", s: "gram", b: -1.7, k: "빈칸에 알맞은 말은?", show: "This bag is Mina's. It is ___ bag.", o: ["her", "she", "his", "hers"] },
    { id: "g14", s: "gram", b: -1.5, k: "빈칸에 알맞은 말은?", show: "Where ___ you live?", o: ["do", "does", "are", "is"] },
    { id: "g15", s: "gram", b: -1.3, k: "빈칸에 알맞은 말은?", show: "My dog is ___ than your dog.", o: ["bigger", "big", "biggest", "more big"] },
    { id: "g16", s: "gram", b: -1.1, k: "빈칸에 알맞은 말은?", show: "Did you ___ breakfast?", o: ["eat", "ate", "eats", "eating"] },
    { id: "g17", s: "gram", b: -0.9, k: "빈칸에 알맞은 말은?", show: "I was tired, ___ I went to bed early.", o: ["so", "but", "or", "because"] }
  ]
};
window.BT_BANK.items.forEach(function (it) { it.a = 0; });
