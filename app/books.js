// 책 목록(카탈로그). 새 작품은 여기에 한 줄 추가하고, 본문은 books/<id>.js 에 넣어요.
// cefr 는 A1 / A2 / B1 / B2 / C1 중 하나. Supabase 의 books / quiz_questions 에도 같은 id 로 등록해요.
// places: 여권 도장 후보 나라. 첫 번째가 작가 나라(기본값), 나머지는 배경·관련 나라. Supabase books.places 와 같게 맞춰요.
window.BOOKS = [
 {
  "id": "unbearable-lightness",
  "title": "The Unbearable Lightness of Being",
  "titleKo": "참을 수 없는 존재의 가벼움",
  "author": "Milan Kundera",
  "authorKo": "밀란 쿤데라",
  "country": "Czechoslovakia",
  "emoji": "🪶",
  "color": "#7c6bb0",
  "cefr": "B1",
  "lexile": "750L",
  "ar": "4.5",
  "words": 391,
  "places": [
   "Czechoslovakia",
   "Switzerland"
  ]
 },
 {
  "id": "tuesdays-with-morrie",
  "title": "Tuesdays with Morrie",
  "titleKo": "모리와 함께한 화요일",
  "author": "Mitch Albom",
  "authorKo": "미치 앨봄",
  "country": "United States",
  "emoji": "🍂",
  "color": "#c9722f",
  "cefr": "B1",
  "lexile": "830L",
  "ar": "5.5",
  "words": 367,
  "places": [
   "United States"
  ]
 },
 {
  "id": "dr-jekyll-and-mr-hyde",
  "title": "Dr. Jekyll and Mr. Hyde",
  "titleKo": "지킬 박사와 하이드",
  "author": "Robert Louis Stevenson",
  "authorKo": "로버트 루이스 스티븐슨",
  "country": "United Kingdom",
  "emoji": "🧪",
  "color": "#3f7a6b",
  "cefr": "A2",
  "cefrLabel": "A2 - B1",
  "lexile": "640L",
  "ar": "3.8",
  "words": 226,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "journey-to-the-center-of-the-earth",
  "title": "Journey to the Center of the Earth",
  "titleKo": "지구 속 여행",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "🌋",
  "color": "#a8452f",
  "cefr": "B1",
  "lexile": "약 1100L",
  "ar": "약 7.0",
  "words": 316,
  "places": [
   "France",
   "Iceland",
   "Germany",
   "Italy"
  ]
 },
 {
  "id": "night-on-the-galactic-railroad",
  "title": "Night on the Galactic Railroad",
  "titleKo": "은하철도의 밤",
  "author": "Kenji Miyazawa",
  "authorKo": "미야자와 겐지",
  "country": "Japan",
  "emoji": "🚂",
  "color": "#2f3f7a",
  "cefr": "B1",
  "lexile": "약 900L",
  "ar": "약 5.5",
  "words": 340,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-little-prince",
  "title": "The Little Prince",
  "titleKo": "어린 왕자",
  "author": "Antoine de Saint-Exupéry",
  "authorKo": "앙투안 드 생텍쥐페리",
  "country": "France",
  "emoji": "🌹",
  "color": "#c4882b",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 159,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-tortoise-and-the-hare",
  "title": "The Tortoise and the Hare",
  "titleKo": "토끼와 거북",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐢",
  "color": "#5f8a4a",
  "cefr": "A1",
  "lexile": "약 300L",
  "words": 157,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-ant-and-the-grasshopper",
  "title": "The Ant and the Grasshopper",
  "titleKo": "개미와 베짱이",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐜",
  "color": "#8a6d3b",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 159,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-boy-who-cried-wolf",
  "title": "The Boy Who Cried Wolf",
  "titleKo": "양치기 소년",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐺",
  "color": "#5d6b7d",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 162,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-north-wind-and-the-sun",
  "title": "The North Wind and the Sun",
  "titleKo": "북풍과 태양",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "☀️",
  "color": "#c98a2a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 159,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-town-mouse-and-the-country-mouse",
  "title": "The Town Mouse and the Country Mouse",
  "titleKo": "시골 쥐와 도시 쥐",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐭",
  "color": "#9a6a8a",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 166,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-and-the-grapes",
  "title": "The Fox and the Grapes",
  "titleKo": "여우와 신 포도",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🍇",
  "color": "#6a4a8a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 160,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-goose-that-laid-the-golden-eggs",
  "title": "The Goose That Laid the Golden Eggs",
  "titleKo": "황금알을 낳는 거위",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🥚",
  "color": "#b08a24",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 170,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-crow-and-the-pitcher",
  "title": "The Crow and the Pitcher",
  "titleKo": "까마귀와 물병",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐦",
  "color": "#3d4f6b",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 160,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-and-the-stork",
  "title": "The Fox and the Stork",
  "titleKo": "여우와 두루미",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦊",
  "color": "#b5602a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 163,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-lion-and-the-mouse",
  "title": "The Lion and the Mouse",
  "titleKo": "사자와 생쥐",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦁",
  "color": "#a8742f",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 167,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-honest-woodcutter",
  "title": "The Honest Woodcutter",
  "titleKo": "정직한 나무꾼",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🪓",
  "color": "#6b5a3a",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 172,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "belling-the-cat",
  "title": "Belling the Cat",
  "titleKo": "고양이 목에 방울 달기",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🔔",
  "color": "#7a6e9a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 172,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-wolf-and-the-crane",
  "title": "The Wolf and the Crane",
  "titleKo": "늑대와 두루미",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦴",
  "color": "#4f6a7a",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 164,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-frog-and-the-ox",
  "title": "The Frog and the Ox",
  "titleKo": "개구리와 황소",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐸",
  "color": "#4f8a5b",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 152,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-ant-and-the-dove",
  "title": "The Ant and the Dove",
  "titleKo": "개미와 비둘기",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🕊️",
  "color": "#4a7aa0",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 166,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-father-his-son-and-their-donkey",
  "title": "The Father, His Son, and Their Donkey",
  "titleKo": "당나귀를 팔러 간 아버지와 아들",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐴",
  "color": "#8a7a5a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 162,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-donkey-in-the-lions-skin",
  "title": "The Donkey in the Lion’s Skin",
  "titleKo": "사자 가죽을 쓴 당나귀",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🎭",
  "color": "#9a7b3a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 162,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "thumbelina",
  "title": "Thumbelina",
  "titleKo": "엄지 공주",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🌷",
  "color": "#c46a8a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 168,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "the-little-match-girl",
  "title": "The Little Match Girl",
  "titleKo": "성냥팔이 소녀",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🕯️",
  "color": "#6a4058",
  "cefr": "A1",
  "lexile": "약 370L",
  "words": 168,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "the-ugly-duckling",
  "title": "The Ugly Duckling",
  "titleKo": "미운 오리 새끼",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🦢",
  "color": "#5a8aa8",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 161,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "the-gift-of-the-magi",
  "title": "The Gift of the Magi",
  "titleKo": "크리스마스 선물",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🎁",
  "color": "#8a3a4a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 169,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-last-leaf",
  "title": "The Last Leaf",
  "titleKo": "마지막 잎새",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🍃",
  "color": "#6a7a3a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 164,
  "places": [
   "United States"
  ]
 },
 {
  "id": "after-twenty-years",
  "title": "After Twenty Years",
  "titleKo": "20년 후",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🌃",
  "color": "#3d4a6b",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 175,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-cop-and-the-anthem",
  "title": "The Cop and the Anthem",
  "titleKo": "경찰관과 찬송가",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🎵",
  "color": "#5a5a8a",
  "cefr": "A1",
  "lexile": "약 370L",
  "words": 165,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-ransom-of-red-chief",
  "title": "The Ransom of Red Chief",
  "titleKo": "붉은 추장의 몸값",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🏕️",
  "color": "#a85a2a",
  "cefr": "A1",
  "lexile": "약 390L",
  "words": 174,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-necklace",
  "title": "The Necklace",
  "titleKo": "목걸이",
  "author": "Guy de Maupassant",
  "authorKo": "기 드 모파상",
  "country": "France",
  "emoji": "💎",
  "color": "#5a4a8a",
  "cefr": "A1",
  "lexile": "약 390L",
  "words": 166,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-last-lesson",
  "title": "The Last Lesson",
  "titleKo": "마지막 수업",
  "author": "Alphonse Daudet",
  "authorKo": "알퐁스 도데",
  "country": "France",
  "emoji": "📖",
  "color": "#4a6a8a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 164,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-stars",
  "title": "The Stars",
  "titleKo": "별",
  "author": "Alphonse Daudet",
  "authorKo": "알퐁스 도데",
  "country": "France",
  "emoji": "🌌",
  "color": "#2a3a6a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 168,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-happy-prince",
  "title": "The Happy Prince",
  "titleKo": "행복한 왕자",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🏛️",
  "color": "#b08a2a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 170,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-nightingale",
  "title": "The Nightingale",
  "titleKo": "나이팅게일",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🎶",
  "color": "#3a7a6a",
  "cefr": "A1",
  "lexile": "약 370L",
  "words": 167,
  "places": [
   "Denmark",
   "China"
  ]
 },
 {
  "id": "ivan-the-fool",
  "title": "Ivan the Fool",
  "titleKo": "바보 이반",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "🌾",
  "color": "#7a6a3a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 166,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "what-men-live-by",
  "title": "What Men Live By",
  "titleKo": "사람은 무엇으로 사는가",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "👞",
  "color": "#6a4a3a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 180,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "moonlight",
  "title": "Moonlight",
  "titleKo": "달빛",
  "author": "Guy de Maupassant",
  "authorKo": "기 드 모파상",
  "country": "France",
  "emoji": "🌙",
  "color": "#3a4a7a",
  "cefr": "A1",
  "lexile": "약 370L",
  "words": 165,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-great-stone-face",
  "title": "The Great Stone Face",
  "titleKo": "큰 바위 얼굴",
  "author": "Nathaniel Hawthorne",
  "authorKo": "너새니얼 호손",
  "country": "United States",
  "emoji": "🗿",
  "color": "#6a6a5a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 175,
  "places": [
   "United States"
  ]
 },
 {
  "id": "snow-white",
  "title": "Snow White",
  "titleKo": "백설공주",
  "author": "The Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🍎",
  "color": "#a83a3a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 170,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "rapunzel",
  "title": "Rapunzel",
  "titleKo": "라푼젤",
  "author": "The Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🗼",
  "color": "#7a5a9a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 176,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "cinderella",
  "title": "Cinderella",
  "titleKo": "신데렐라",
  "author": "Charles Perrault",
  "authorKo": "샤를 페로",
  "country": "France",
  "emoji": "👠",
  "color": "#4a6aa8",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 164,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-giving-tree",
  "title": "The Giving Tree",
  "titleKo": "아낌없이 주는 나무",
  "author": "Shel Silverstein",
  "authorKo": "셸 실버스타인",
  "country": "United States",
  "emoji": "🌳",
  "color": "#4a8a4a",
  "cefr": "A1",
  "lexile": "약 300L",
  "words": 176,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-dot",
  "title": "The Dot",
  "titleKo": "점",
  "author": "Peter H. Reynolds",
  "authorKo": "피터 H. 레이놀즈",
  "country": "United States",
  "emoji": "🎨",
  "color": "#c4502a",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 167,
  "places": [
   "United States"
  ]
 },
 {
  "id": "ish",
  "title": "Ish",
  "titleKo": "느끼는 대로",
  "author": "Peter H. Reynolds",
  "authorKo": "피터 H. 레이놀즈",
  "country": "United States",
  "emoji": "🖍️",
  "color": "#3a8a9a",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 157,
  "places": [
   "United States"
  ]
 },
 {
  "id": "sky-color",
  "title": "Sky Color",
  "titleKo": "하늘 색깔",
  "author": "Peter H. Reynolds",
  "authorKo": "피터 H. 레이놀즈",
  "country": "United States",
  "emoji": "🌅",
  "color": "#4a7ac0",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 164,
  "places": [
   "United States"
  ]
 },
 {
  "id": "demian",
  "title": "Demian",
  "titleKo": "데미안",
  "author": "Hermann Hesse",
  "authorKo": "헤르만 헤세",
  "country": "Germany",
  "emoji": "🦅",
  "color": "#3a4a5a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 225,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "animal-farm",
  "title": "Animal Farm",
  "titleKo": "동물농장",
  "author": "George Orwell",
  "authorKo": "조지 오웰",
  "country": "United Kingdom",
  "emoji": "🐷",
  "color": "#8a5a5a",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 212,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-adventures-of-tom-sawyer",
  "title": "The Adventures of Tom Sawyer",
  "titleKo": "톰 소여의 모험",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "🛶",
  "color": "#a87a3a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 221,
  "places": [
   "United States"
  ]
 },
 {
  "id": "my-sweet-orange-tree",
  "title": "My Sweet Orange Tree",
  "titleKo": "나의 라임오렌지나무",
  "author": "José Mauro de Vasconcelos",
  "authorKo": "주제 마우루 지 바스콘셀로스",
  "country": "Brazil",
  "emoji": "🍊",
  "color": "#c4782a",
  "cefr": "A2",
  "lexile": "약 560L",
  "words": 213,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "the-catcher-in-the-rye",
  "title": "The Catcher in the Rye",
  "titleKo": "호밀밭의 파수꾼",
  "author": "J. D. Salinger",
  "authorKo": "J. D. 샐린저",
  "country": "United States",
  "emoji": "🧢",
  "color": "#a83a3a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 217,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-old-man-and-the-sea",
  "title": "The Old Man and the Sea",
  "titleKo": "노인과 바다",
  "author": "Ernest Hemingway",
  "authorKo": "어니스트 헤밍웨이",
  "country": "United States",
  "emoji": "🎣",
  "color": "#2a6a8a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 215,
  "places": [
   "United States",
   "Cuba"
  ]
 },
 {
  "id": "alice-in-wonderland",
  "title": "Alice in Wonderland",
  "titleKo": "이상한 나라의 앨리스",
  "author": "Lewis Carroll",
  "authorKo": "루이스 캐럴",
  "country": "United Kingdom",
  "emoji": "🐰",
  "color": "#7a6aaa",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 200,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-sorrows-of-young-werther",
  "title": "The Sorrows of Young Werther",
  "titleKo": "젊은 베르테르의 슬픔",
  "author": "Johann Wolfgang von Goethe",
  "authorKo": "요한 볼프강 폰 괴테",
  "country": "Germany",
  "emoji": "💌",
  "color": "#7a3a5a",
  "cefr": "A2",
  "lexile": "약 640L",
  "words": 196,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "beneath-the-wheel",
  "title": "Beneath the Wheel",
  "titleKo": "수레바퀴 아래서",
  "author": "Hermann Hesse",
  "authorKo": "헤르만 헤세",
  "country": "Germany",
  "emoji": "⚙️",
  "color": "#5a6a7a",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 210,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "jonathan-livingston-seagull",
  "title": "Jonathan Livingston Seagull",
  "titleKo": "갈매기의 꿈",
  "author": "Richard Bach",
  "authorKo": "리처드 바크",
  "country": "United States",
  "emoji": "🌊",
  "color": "#3a8ab0",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 209,
  "places": [
   "United States"
  ]
 },
 {
  "id": "momo",
  "title": "Momo",
  "titleKo": "모모",
  "author": "Michael Ende",
  "authorKo": "미하엘 엔데",
  "country": "Germany",
  "emoji": "⏳",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 210,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "don-quixote",
  "title": "Don Quixote",
  "titleKo": "돈키호테",
  "author": "Miguel de Cervantes",
  "authorKo": "미겔 데 세르반테스",
  "country": "Spain",
  "emoji": "🐎",
  "color": "#a86a2a",
  "cefr": "A2",
  "lexile": "약 640L",
  "words": 193,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "brave-new-world",
  "title": "Brave New World",
  "titleKo": "멋진 신세계",
  "author": "Aldous Huxley",
  "authorKo": "올더스 헉슬리",
  "country": "United Kingdom",
  "emoji": "🏙️",
  "color": "#4a8a8a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 190,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "nineteen-eighty-four",
  "title": "1984",
  "titleKo": "1984",
  "author": "George Orwell",
  "authorKo": "조지 오웰",
  "country": "United Kingdom",
  "emoji": "👁️",
  "color": "#5a5a5a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 190,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-great-gatsby",
  "title": "The Great Gatsby",
  "titleKo": "위대한 개츠비",
  "author": "F. Scott Fitzgerald",
  "authorKo": "F. 스콧 피츠제럴드",
  "country": "United States",
  "emoji": "💚",
  "color": "#2a6a4a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 194,
  "places": [
   "United States"
  ]
 },
 {
  "id": "frankenstein",
  "title": "Frankenstein",
  "titleKo": "프랑켄슈타인",
  "author": "Mary Shelley",
  "authorKo": "메리 셸리",
  "country": "United Kingdom",
  "emoji": "⚡",
  "color": "#4a5a3a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 207,
  "places": [
   "United Kingdom",
   "Switzerland"
  ]
 },
 {
  "id": "anne-of-green-gables",
  "title": "Anne of Green Gables",
  "titleKo": "빨강 머리 앤",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "🌸",
  "color": "#c4602a",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 208,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "romeo-and-juliet",
  "title": "Romeo and Juliet",
  "titleKo": "로미오와 줄리엣",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "💔",
  "color": "#a82a4a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 198,
  "places": [
   "United Kingdom",
   "Italy"
  ]
 },
 {
  "id": "around-the-world-in-eighty-days",
  "title": "Around the World in Eighty Days",
  "titleKo": "80일간의 세계 일주",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "🎈",
  "color": "#3a6aa8",
  "cefr": "A2",
  "lexile": "약 650L",
  "words": 215,
  "places": [
   "France",
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "twenty-thousand-leagues-under-the-seas",
  "title": "Twenty Thousand Leagues Under the Seas",
  "titleKo": "해저 2만 리",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "🐙",
  "color": "#2a4a7a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 196,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-diary-of-a-young-girl",
  "title": "The Diary of a Young Girl",
  "titleKo": "안네의 일기",
  "author": "Anne Frank",
  "authorKo": "안네 프랑크",
  "country": "Netherlands",
  "emoji": "📔",
  "color": "#7a5a3a",
  "cefr": "A2",
  "lexile": "약 640L",
  "words": 198,
  "places": [
   "Netherlands",
   "Germany"
  ]
 },
 {
  "id": "treasure-island",
  "title": "Treasure Island",
  "titleKo": "보물섬",
  "author": "Robert Louis Stevenson",
  "authorKo": "로버트 루이스 스티븐슨",
  "country": "United Kingdom",
  "emoji": "🏴‍☠️",
  "color": "#8a6a2a",
  "cefr": "A2",
  "lexile": "약 640L",
  "words": 203,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "jane-eyre",
  "title": "Jane Eyre",
  "titleKo": "제인 에어",
  "author": "Charlotte Brontë",
  "authorKo": "샬럿 브론테",
  "country": "United Kingdom",
  "emoji": "🏚️",
  "color": "#5a3a4a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 211,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "daddy-long-legs",
  "title": "Daddy-Long-Legs",
  "titleKo": "키다리 아저씨",
  "author": "Jean Webster",
  "authorKo": "진 웹스터",
  "country": "United States",
  "emoji": "✉️",
  "color": "#3a6a8a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 194,
  "places": [
   "United States"
  ]
 },
 {
  "id": "les-miserables",
  "title": "Les Misérables",
  "titleKo": "레 미제라블",
  "author": "Victor Hugo",
  "authorKo": "빅토르 위고",
  "country": "France",
  "emoji": "⛓️",
  "color": "#4a4a6a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 203,
  "places": [
   "France"
  ]
 },
 {
  "id": "gullivers-travels",
  "title": "Gulliver’s Travels",
  "titleKo": "걸리버 여행기",
  "author": "Jonathan Swift",
  "authorKo": "조너선 스위프트",
  "country": "Ireland",
  "emoji": "⛵",
  "color": "#3a7a8a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 196,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-metamorphosis",
  "title": "The Metamorphosis",
  "titleKo": "변신",
  "author": "Franz Kafka",
  "authorKo": "프란츠 카프카",
  "country": "Czechia",
  "emoji": "🚪",
  "color": "#6a5a3a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 212,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "the-alchemist",
  "title": "The Alchemist",
  "titleKo": "연금술사",
  "author": "Paulo Coelho",
  "authorKo": "파울루 코엘류",
  "country": "Brazil",
  "emoji": "🏜️",
  "color": "#c4943a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 202,
  "places": [
   "Brazil",
   "Spain",
   "Egypt"
  ]
 },
 {
  "id": "a-christmas-carol",
  "title": "A Christmas Carol",
  "titleKo": "크리스마스 캐럴",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🎄",
  "color": "#2a6a3a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 205,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "crime-and-punishment",
  "title": "Crime and Punishment",
  "titleKo": "죄와 벌",
  "author": "Fyodor Dostoevsky",
  "authorKo": "표도르 도스토옙스키",
  "country": "Russia",
  "emoji": "⚖️",
  "color": "#6a3a3a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 190,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-stranger",
  "title": "The Stranger",
  "titleKo": "이방인",
  "author": "Albert Camus",
  "authorKo": "알베르 카뮈",
  "country": "France",
  "emoji": "🌞",
  "color": "#c49a3a",
  "cefr": "A2",
  "lexile": "약 650L",
  "words": 195,
  "places": [
   "France",
   "Algeria"
  ]
 },
 {
  "id": "the-merchant-of-venice",
  "title": "The Merchant of Venice",
  "titleKo": "베니스의 상인",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "🪙",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 193,
  "places": [
   "United Kingdom",
   "Italy"
  ]
 },
 {
  "id": "hamlet",
  "title": "Hamlet",
  "titleKo": "햄릿",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "💀",
  "color": "#3a3a5a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 196,
  "places": [
   "United Kingdom",
   "Denmark"
  ]
 },
 {
  "id": "to-kill-a-mockingbird",
  "title": "To Kill a Mockingbird",
  "titleKo": "앵무새 죽이기",
  "author": "Harper Lee",
  "authorKo": "하퍼 리",
  "country": "United States",
  "emoji": "🕊️",
  "color": "#6a7a4a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 194,
  "places": [
   "United States"
  ]
 },
 {
  "id": "lord-of-the-flies",
  "title": "Lord of the Flies",
  "titleKo": "파리대왕",
  "author": "William Golding",
  "authorKo": "윌리엄 골딩",
  "country": "United Kingdom",
  "emoji": "🐚",
  "color": "#5a7a3a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 201,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "peter-pan",
  "title": "Peter Pan",
  "titleKo": "피터 팬",
  "author": "J. M. Barrie",
  "authorKo": "J. M. 배리",
  "country": "United Kingdom",
  "emoji": "🧚",
  "color": "#3a8a5a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 197,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "wuthering-heights",
  "title": "Wuthering Heights",
  "titleKo": "폭풍의 언덕",
  "author": "Emily Brontë",
  "authorKo": "에밀리 브론테",
  "country": "United Kingdom",
  "emoji": "🌫️",
  "color": "#4a4a5a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 182,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-jungle-book",
  "title": "The Jungle Book",
  "titleKo": "정글북",
  "author": "Rudyard Kipling",
  "authorKo": "러디어드 키플링",
  "country": "United Kingdom",
  "emoji": "🐻",
  "color": "#4a7a3a",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 204,
  "places": [
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "gone-with-the-wind",
  "title": "Gone with the Wind",
  "titleKo": "바람과 함께 사라지다",
  "author": "Margaret Mitchell",
  "authorKo": "마거릿 미첼",
  "country": "United States",
  "emoji": "🌪️",
  "color": "#a84a2a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 196,
  "places": [
   "United States"
  ]
 },
 {
  "id": "charlie-and-the-chocolate-factory",
  "title": "Charlie and the Chocolate Factory",
  "titleKo": "찰리와 초콜릿 공장",
  "author": "Roald Dahl",
  "authorKo": "로알드 달",
  "country": "United Kingdom",
  "emoji": "🍫",
  "color": "#6a3a2a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 203,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "a-tale-of-two-cities",
  "title": "A Tale of Two Cities",
  "titleKo": "두 도시 이야기",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🗡️",
  "color": "#7a3a3a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 198,
  "places": [
   "United Kingdom",
   "France"
  ]
 },
 {
  "id": "pride-and-prejudice",
  "title": "Pride and Prejudice",
  "titleKo": "오만과 편견",
  "author": "Jane Austen",
  "authorKo": "제인 오스틴",
  "country": "United Kingdom",
  "emoji": "💃",
  "color": "#8a5a7a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 204,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-wonderful-wizard-of-oz",
  "title": "The Wonderful Wizard of Oz",
  "titleKo": "오즈의 마법사",
  "author": "L. Frank Baum",
  "authorKo": "L. 프랭크 바움",
  "country": "United States",
  "emoji": "🌈",
  "color": "#4a8a3a",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 220,
  "places": [
   "United States"
  ]
 },
 {
  "id": "waiting-for-godot",
  "title": "Waiting for Godot",
  "titleKo": "고도를 기다리며",
  "author": "Samuel Beckett",
  "authorKo": "사뮈엘 베케트",
  "country": "Ireland",
  "emoji": "🎩",
  "color": "#6a6a6a",
  "cefr": "A2",
  "lexile": "약 650L",
  "words": 199,
  "places": [
   "Ireland",
   "France"
  ]
 },
 {
  "id": "the-grapes-of-wrath",
  "title": "The Grapes of Wrath",
  "titleKo": "분노의 포도",
  "author": "John Steinbeck",
  "authorKo": "존 스타인벡",
  "country": "United States",
  "emoji": "🚚",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 209,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-hunchback-of-notre-dame",
  "title": "The Hunchback of Notre-Dame",
  "titleKo": "노트르담의 꼽추",
  "author": "Victor Hugo",
  "authorKo": "빅토르 위고",
  "country": "France",
  "emoji": "⛪",
  "color": "#5a5a7a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 184,
  "places": [
   "France"
  ]
 },
 {
  "id": "a-midsummer-nights-dream",
  "title": "A Midsummer Night’s Dream",
  "titleKo": "한여름 밤의 꿈",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "🌿",
  "color": "#4a8a6a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 212,
  "places": [
   "United Kingdom",
   "Greece"
  ]
 },
 {
  "id": "sense-and-sensibility",
  "title": "Sense and Sensibility",
  "titleKo": "이성과 감성",
  "author": "Jane Austen",
  "authorKo": "제인 오스틴",
  "country": "United Kingdom",
  "emoji": "☕",
  "color": "#7a6a8a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 195,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "robinson-crusoe",
  "title": "Robinson Crusoe",
  "titleKo": "로빈슨 크루소",
  "author": "Daniel Defoe",
  "authorKo": "대니얼 디포",
  "country": "United Kingdom",
  "emoji": "🏝️",
  "color": "#6a8a4a",
  "cefr": "A2",
  "lexile": "약 660L",
  "words": 191,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-count-of-monte-cristo",
  "title": "The Count of Monte Cristo",
  "titleKo": "몬테크리스토 백작",
  "author": "Alexandre Dumas",
  "authorKo": "알렉상드르 뒤마",
  "country": "France",
  "emoji": "🗝️",
  "color": "#3a4a6a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 216,
  "places": [
   "France"
  ]
 },
 {
  "id": "great-expectations",
  "title": "Great Expectations",
  "titleKo": "위대한 유산",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🎩",
  "color": "#6a5a4a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 207,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-scarlet-letter",
  "title": "The Scarlet Letter",
  "titleKo": "주홍 글씨",
  "author": "Nathaniel Hawthorne",
  "authorKo": "너새니얼 호손",
  "country": "United States",
  "emoji": "🅰️",
  "color": "#a33a3a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 201,
  "places": [
   "United States"
  ]
 },
 {
  "id": "moby-dick",
  "title": "Moby Dick",
  "titleKo": "모비 딕",
  "author": "Herman Melville",
  "authorKo": "허먼 멜빌",
  "country": "United States",
  "emoji": "🐋",
  "color": "#2a5a7a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 203,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-bfg",
  "title": "The BFG",
  "titleKo": "내 친구 꼬마 거인",
  "author": "Roald Dahl",
  "authorKo": "로알드 달",
  "country": "United Kingdom",
  "emoji": "👂",
  "color": "#5a7a9a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 199,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "who-moved-my-cheese",
  "title": "Who Moved My Cheese?",
  "titleKo": "누가 내 치즈를 옮겼을까?",
  "author": "Spencer Johnson",
  "authorKo": "스펜서 존슨",
  "country": "United States",
  "emoji": "🧀",
  "color": "#c9a227",
  "cefr": "A2",
  "lexile": "약 650L",
  "words": 210,
  "places": [
   "United States"
  ]
 },
 {
  "id": "macbeth",
  "title": "Macbeth",
  "titleKo": "맥베스",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "🗡️",
  "color": "#4a2a2a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 203,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "king-lear",
  "title": "King Lear",
  "titleKo": "리어 왕",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "👑",
  "color": "#5a4a6a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 211,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "othello",
  "title": "Othello",
  "titleKo": "오셀로",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "Italy",
  "emoji": "🧣",
  "color": "#3a3a5a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 193,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "the-taming-of-the-shrew",
  "title": "The Taming of the Shrew",
  "titleKo": "말괄량이 길들이기",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "Italy",
  "emoji": "🎭",
  "color": "#a35a3a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 215,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "the-iliad",
  "title": "The Iliad",
  "titleKo": "일리아스",
  "author": "Homer",
  "authorKo": "호메로스",
  "country": "Greece",
  "emoji": "🛡️",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 214,
  "places": [
   "Greece",
   "Turkey"
  ]
 },
 {
  "id": "the-odyssey",
  "title": "The Odyssey",
  "titleKo": "오디세이아",
  "author": "Homer",
  "authorKo": "호메로스",
  "country": "Greece",
  "emoji": "⛵",
  "color": "#2a6a8a",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 226,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "dead-poets-society",
  "title": "Dead Poets Society",
  "titleKo": "죽은 시인의 사회",
  "author": "N. H. Kleinbaum",
  "authorKo": "N. H. 클라인바움",
  "country": "United States",
  "emoji": "📜",
  "color": "#4a5a3a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 228,
  "places": [
   "United States"
  ]
 },
 {
  "id": "zorba-the-greek",
  "title": "Zorba the Greek",
  "titleKo": "그리스인 조르바",
  "author": "Nikos Kazantzakis",
  "authorKo": "니코스 카잔차키스",
  "country": "Greece",
  "emoji": "💃",
  "color": "#3a7aa3",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 227,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-plague",
  "title": "The Plague",
  "titleKo": "페스트",
  "author": "Albert Camus",
  "authorKo": "알베르 카뮈",
  "country": "France",
  "emoji": "🐀",
  "color": "#6a6a5a",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 228,
  "places": [
   "France",
   "Algeria"
  ]
 },
 {
  "id": "siddhartha",
  "title": "Siddhartha",
  "titleKo": "싯다르타",
  "author": "Hermann Hesse",
  "authorKo": "헤르만 헤세",
  "country": "Germany",
  "emoji": "🪷",
  "color": "#c98a3a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 214,
  "places": [
   "Germany",
   "India"
  ]
 },
 {
  "id": "the-adventures-of-huckleberry-finn",
  "title": "The Adventures of Huckleberry Finn",
  "titleKo": "허클베리 핀의 모험",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "🛶",
  "color": "#7a5a3a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 232,
  "places": [
   "United States"
  ]
 },
 {
  "id": "oliver-twist",
  "title": "Oliver Twist",
  "titleKo": "올리버 트위스트",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🥣",
  "color": "#6a5a5a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 227,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "a-dog-of-flanders",
  "title": "A Dog of Flanders",
  "titleKo": "플랜더스의 개",
  "author": "Ouida",
  "authorKo": "위다",
  "country": "United Kingdom",
  "emoji": "🐕",
  "color": "#7a8a5a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 241,
  "places": [
   "United Kingdom",
   "Belgium"
  ]
 },
 {
  "id": "dracula",
  "title": "Dracula",
  "titleKo": "드라큘라",
  "author": "Bram Stoker",
  "authorKo": "브램 스토커",
  "country": "Ireland",
  "emoji": "🦇",
  "color": "#3a1a2a",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 223,
  "places": [
   "Ireland",
   "Romania",
   "United Kingdom"
  ]
 },
 {
  "id": "the-secret-garden",
  "title": "The Secret Garden",
  "titleKo": "비밀의 화원",
  "author": "Frances Hodgson Burnett",
  "authorKo": "프랜시스 호지슨 버넷",
  "country": "United Kingdom",
  "emoji": "🌹",
  "color": "#5a8a4a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 216,
  "places": [
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "a-little-princess",
  "title": "A Little Princess",
  "titleKo": "소공녀",
  "author": "Frances Hodgson Burnett",
  "authorKo": "프랜시스 호지슨 버넷",
  "country": "United Kingdom",
  "emoji": "👸",
  "color": "#a37aa3",
  "cefr": "A2",
  "lexile": "약 670L",
  "words": 236,
  "places": [
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "heidi",
  "title": "Heidi",
  "titleKo": "하이디",
  "author": "Johanna Spyri",
  "authorKo": "요하나 슈피리",
  "country": "Switzerland",
  "emoji": "🏔️",
  "color": "#4a8a9a",
  "cefr": "A2",
  "lexile": "약 660L",
  "words": 222,
  "places": [
   "Switzerland",
   "Germany"
  ]
 },
 {
  "id": "the-brothers-karamazov",
  "title": "The Brothers Karamazov",
  "titleKo": "카라마조프가의 형제들",
  "author": "Fyodor Dostoevsky",
  "authorKo": "표도르 도스토옙스키",
  "country": "Russia",
  "emoji": "⛪",
  "color": "#5a3a3a",
  "cefr": "A2",
  "lexile": "약 730L",
  "words": 225,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "faust",
  "title": "Faust",
  "titleKo": "파우스트",
  "author": "Johann Wolfgang von Goethe",
  "authorKo": "요한 볼프강 폰 괴테",
  "country": "Germany",
  "emoji": "📕",
  "color": "#6a2a2a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 230,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "narcissus-and-goldmund",
  "title": "Narcissus and Goldmund",
  "titleKo": "지와 사랑",
  "author": "Hermann Hesse",
  "authorKo": "헤르만 헤세",
  "country": "Germany",
  "emoji": "🗿",
  "color": "#8a7a4a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 223,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-hobbit",
  "title": "The Hobbit",
  "titleKo": "호빗",
  "author": "J. R. R. Tolkien",
  "authorKo": "J. R. R. 톨킨",
  "country": "United Kingdom",
  "emoji": "🐉",
  "color": "#6a7a3a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 234,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-lord-of-the-rings",
  "title": "The Lord of the Rings",
  "titleKo": "반지의 제왕",
  "author": "J. R. R. Tolkien",
  "authorKo": "J. R. R. 톨킨",
  "country": "United Kingdom",
  "emoji": "💍",
  "color": "#8a6a2a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 242,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "little-women",
  "title": "Little Women",
  "titleKo": "작은 아씨들",
  "author": "Louisa May Alcott",
  "authorKo": "루이자 메이 올콧",
  "country": "United States",
  "emoji": "📝",
  "color": "#a35a6a",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 235,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-legend-of-sleepy-hollow",
  "title": "The Legend of Sleepy Hollow",
  "titleKo": "슬리피 할로우의 전설",
  "author": "Washington Irving",
  "authorKo": "워싱턴 어빙",
  "country": "United States",
  "emoji": "🎃",
  "color": "#a35a1a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 232,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-phantom-of-the-opera",
  "title": "The Phantom of the Opera",
  "titleKo": "오페라의 유령",
  "author": "Gaston Leroux",
  "authorKo": "가스통 르루",
  "country": "France",
  "emoji": "🎭",
  "color": "#2a2a3a",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 246,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-hound-of-the-baskervilles",
  "title": "The Hound of the Baskervilles",
  "titleKo": "바스커빌가의 개",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코넌 도일",
  "country": "United Kingdom",
  "emoji": "🐾",
  "color": "#3a4a3a",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 236,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "tuesdays-with-morrie-a2",
  "title": "Tuesdays with Morrie",
  "titleKo": "모리와 함께한 화요일",
  "author": "Mitch Albom",
  "authorKo": "미치 앨봄",
  "country": "United States",
  "emoji": "🍂",
  "color": "#c9722f",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 230,
  "places": [
   "United States"
  ]
 },
 {
  "id": "unbearable-lightness-a2",
  "title": "The Unbearable Lightness of Being",
  "titleKo": "참을 수 없는 존재의 가벼움",
  "author": "Milan Kundera",
  "authorKo": "밀란 쿤데라",
  "country": "Czechia",
  "emoji": "🪶",
  "color": "#7c6bb0",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 234,
  "places": [
   "Czechia",
   "Switzerland"
  ]
 },
 {
  "id": "the-vegetarian",
  "title": "The Vegetarian",
  "titleKo": "채식주의자",
  "author": "Han Kang",
  "authorKo": "한강",
  "country": "South Korea",
  "emoji": "🌳",
  "color": "#4f7a52",
  "cefr": "B2",
  "lexile": "약 950L",
  "words": 373,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "human-acts",
  "title": "Human Acts",
  "titleKo": "소년이 온다",
  "author": "Han Kang",
  "authorKo": "한강",
  "country": "South Korea",
  "emoji": "🕯️",
  "color": "#5a4f7a",
  "cefr": "B2",
  "lexile": "약 980L",
  "words": 379,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "heungbu-and-nolbu",
  "title": "Heungbu and Nolbu",
  "titleKo": "흥부와 놀부",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐦",
  "color": "#8a6a2a",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 145,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-old-man-with-a-lump",
  "title": "The Old Man with a Lump",
  "titleKo": "혹부리 영감",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "👴",
  "color": "#7a5a8a",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 152,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-goblins-magic-club",
  "title": "The Goblins’ Magic Club",
  "titleKo": "도깨비 방망이",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🏏",
  "color": "#3a6a8a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 156,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-three-year-hill",
  "title": "The Three-Year Hill",
  "titleKo": "삼년 고개",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "⛰️",
  "color": "#6a8a5a",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 153,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-tiger-and-the-dried-persimmon",
  "title": "The Tiger and the Dried Persimmon",
  "titleKo": "호랑이와 곶감",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐯",
  "color": "#c9721a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 158,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-red-bean-porridge-grandma",
  "title": "The Red Bean Porridge Grandma and the Tiger",
  "titleKo": "팥죽 할머니와 호랑이",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🥣",
  "color": "#8a3a3a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 153,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "kongjwi-and-patjwi",
  "title": "Kongjwi and Patjwi",
  "titleKo": "콩쥐 팥쥐",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "👡",
  "color": "#a35a7a",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 160,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-story-of-shim-cheong",
  "title": "The Story of Shim Cheong",
  "titleKo": "효녀 심청",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🪷",
  "color": "#c95a7a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 169,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-good-brothers",
  "title": "The Good Brothers",
  "titleKo": "의좋은 형제",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🌾",
  "color": "#b58a2a",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 140,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-sun-and-the-moon",
  "title": "The Brother and Sister Who Became the Sun and the Moon",
  "titleKo": "해와 달이 된 오누이",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🌙",
  "color": "#2a3a6a",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 155,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-rabbits-liver",
  "title": "The Rabbit’s Liver",
  "titleKo": "별주부전(토끼와 자라)",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐇",
  "color": "#3a8a8a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 148,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-snail-bride",
  "title": "The Snail Bride",
  "titleKo": "우렁각시",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐌",
  "color": "#5a8a7a",
  "cefr": "A1",
  "lexile": "약 340L",
  "words": 160,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-water-of-youth",
  "title": "The Water of Youth",
  "titleKo": "젊어지는 샘물",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "💧",
  "color": "#3a7aa3",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 147,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "why-the-sea-is-salty",
  "title": "Why the Sea Is Salty",
  "titleKo": "바닷물이 짠 이유",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🧂",
  "color": "#4a6a9a",
  "cefr": "A1",
  "lexile": "약 330L",
  "words": 145,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "gyeonu-and-jiknyeo",
  "title": "Gyeonu and Jiknyeo",
  "titleKo": "견우와 직녀",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🌌",
  "color": "#3a2a6a",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 168,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-grateful-magpie",
  "title": "The Grateful Magpie",
  "titleKo": "은혜 갚은 까치",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🔔",
  "color": "#2a5a5a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 165,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-green-frog",
  "title": "The Green Frog",
  "titleKo": "청개구리 이야기",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐸",
  "color": "#4a8a3a",
  "cefr": "A1",
  "lexile": "약 310L",
  "words": 152,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-grateful-toad",
  "title": "The Grateful Toad",
  "titleKo": "은혜 갚은 두꺼비",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🍚",
  "color": "#7a6a3a",
  "cefr": "A1",
  "lexile": "약 350L",
  "words": 151,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-snow-queen",
  "title": "The Snow Queen",
  "titleKo": "눈의 여왕",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "❄️",
  "color": "#5a8ac0",
  "cefr": "A2",
  "lexile": "약 560L",
  "words": 218,
  "places": [
   "Denmark",
   "Finland"
  ]
 },
 {
  "id": "the-adventures-of-pinocchio",
  "title": "The Adventures of Pinocchio",
  "titleKo": "피노키오의 모험",
  "author": "Carlo Collodi",
  "authorKo": "카를로 콜로디",
  "country": "Italy",
  "emoji": "🤥",
  "color": "#b0603a",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 213,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "the-little-mermaid",
  "title": "The Little Mermaid",
  "titleKo": "인어공주",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🧜‍♀️",
  "color": "#3a8aa0",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 158,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "the-emperors-new-clothes",
  "title": "The Emperor’s New Clothes",
  "titleKo": "벌거벗은 임금님",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "👑",
  "color": "#b08a3a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 158,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "hansel-and-gretel",
  "title": "Hansel and Gretel",
  "titleKo": "헨젤과 그레텔",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🍬",
  "color": "#a0623a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 176,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-town-musicians-of-bremen",
  "title": "The Town Musicians of Bremen",
  "titleKo": "브레멘 음악대",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🎺",
  "color": "#6a8a3a",
  "cefr": "A1",
  "lexile": "약 390L",
  "words": 178,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-twelve-labors-of-heracles",
  "title": "The Twelve Labors of Heracles",
  "titleKo": "헤라클레스의 12가지 과업",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🦁",
  "color": "#a0702a",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 226,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-trojan-horse",
  "title": "The Trojan Horse",
  "titleKo": "트로이 목마",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🐴",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 640L",
  "words": 225,
  "places": [
   "Greece",
   "Turkey"
  ]
 },
 {
  "id": "jason-and-the-golden-fleece",
  "title": "Jason and the Golden Fleece",
  "titleKo": "이아손과 황금 양털",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🐏",
  "color": "#b08a2a",
  "cefr": "A2",
  "lexile": "약 630L",
  "words": 219,
  "places": [
   "Greece",
   "Georgia"
  ]
 },
 {
  "id": "pandoras-box",
  "title": "Pandora’s Box",
  "titleKo": "판도라의 상자",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "📦",
  "color": "#8a5a9a",
  "cefr": "A1",
  "lexile": "약 410L",
  "words": 148,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "king-midas",
  "title": "King Midas and the Golden Touch",
  "titleKo": "미다스 왕의 황금 손",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🪙",
  "color": "#c09a2a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 164,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "daedalus-and-icarus",
  "title": "Daedalus and Icarus",
  "titleKo": "이카로스의 날개",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🪶",
  "color": "#d08a3a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 157,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "prometheus-and-the-fire",
  "title": "Prometheus and the Fire",
  "titleKo": "프로메테우스의 불",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🔥",
  "color": "#c0502a",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 161,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "narcissus-and-echo",
  "title": "Narcissus and Echo",
  "titleKo": "나르키소스와 에코",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🌼",
  "color": "#4a8a7a",
  "cefr": "A1",
  "lexile": "약 410L",
  "words": 177,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "arachne-and-athena",
  "title": "Arachne and Athena",
  "titleKo": "아라크네와 아테나",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🕷️",
  "color": "#6a5a8a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 149,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "orpheus-and-eurydice",
  "title": "Orpheus and Eurydice",
  "titleKo": "오르페우스와 에우리디케",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🎵",
  "color": "#4a5a9a",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 160,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "persephone-and-the-seasons",
  "title": "Persephone and the Seasons",
  "titleKo": "페르세포네와 사계절",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🌸",
  "color": "#9a5a7a",
  "cefr": "A1",
  "lexile": "약 440L",
  "words": 164,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "theseus-and-the-minotaur",
  "title": "Theseus and the Minotaur",
  "titleKo": "테세우스와 미노타우로스",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🐂",
  "color": "#8a4a3a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 160,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "perseus-and-medusa",
  "title": "Perseus and Medusa",
  "titleKo": "페르세우스와 메두사",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🛡️",
  "color": "#3a6a5a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 171,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "pygmalion-myth",
  "title": "Pygmalion",
  "titleKo": "피그말리온",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🗿",
  "color": "#a07a6a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 165,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "phaethon-and-the-sun-chariot",
  "title": "Phaethon and the Sun Chariot",
  "titleKo": "파에톤과 태양 마차",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "☀️",
  "color": "#d0702a",
  "cefr": "A1",
  "lexile": "약 440L",
  "words": 168,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "anansi-and-the-pot-of-wisdom",
  "title": "Anansi and the Pot of Wisdom",
  "titleKo": "아난시와 지혜의 항아리",
  "author": "Ghanaian Folktale",
  "authorKo": "가나 민담",
  "country": "Ghana",
  "emoji": "🕷️",
  "color": "#a0602a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 169,
  "places": [
   "Ghana"
  ]
 },
 {
  "id": "why-the-sky-is-far-away",
  "title": "Why the Sky Is Far Away",
  "titleKo": "하늘은 왜 멀어졌을까",
  "author": "Nigerian Folktale",
  "authorKo": "나이지리아 민담",
  "country": "Nigeria",
  "emoji": "☁️",
  "color": "#4a7ab0",
  "cefr": "A1",
  "lexile": "약 390L",
  "words": 172,
  "places": [
   "Nigeria"
  ]
 },
 {
  "id": "why-mosquitoes-buzz",
  "title": "Why Mosquitoes Buzz in People’s Ears",
  "titleKo": "모기는 왜 귓가에서 윙윙거릴까",
  "author": "West African Folktale",
  "authorKo": "서아프리카 민담",
  "country": "Nigeria",
  "emoji": "🦟",
  "color": "#5a7a3a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 173,
  "places": [
   "Nigeria"
  ]
 },
 {
  "id": "isis-and-osiris",
  "title": "Isis and Osiris",
  "titleKo": "이시스와 오시리스",
  "author": "Egyptian Myth",
  "authorKo": "이집트 신화",
  "country": "Egypt",
  "emoji": "🏺",
  "color": "#c09a3a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 168,
  "places": [
   "Egypt"
  ]
 },
 {
  "id": "the-lions-whisker",
  "title": "The Lion’s Whisker",
  "titleKo": "사자의 수염",
  "author": "Ethiopian Folktale",
  "authorKo": "에티오피아 민담",
  "country": "Ethiopia",
  "emoji": "🦁",
  "color": "#b07a2a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 178,
  "places": [
   "Ethiopia"
  ]
 },
 {
  "id": "tiddalik-the-frog",
  "title": "Tiddalik the Frog",
  "titleKo": "개구리 티달릭",
  "author": "Aboriginal Australian Story",
  "authorKo": "오스트레일리아 원주민 이야기",
  "country": "Australia",
  "emoji": "🐸",
  "color": "#3a8a6a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 175,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "the-rainbow-serpent",
  "title": "The Rainbow Serpent",
  "titleKo": "무지개 뱀",
  "author": "Aboriginal Australian Story",
  "authorKo": "오스트레일리아 원주민 이야기",
  "country": "Australia",
  "emoji": "🌈",
  "color": "#7a5ab0",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 177,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "maui-and-the-sun",
  "title": "Maui and the Sun",
  "titleKo": "마우이와 태양",
  "author": "Māori Myth",
  "authorKo": "마오리 신화",
  "country": "New Zealand",
  "emoji": "🌞",
  "color": "#d0802a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 177,
  "places": [
   "New Zealand"
  ]
 },
 {
  "id": "popocatepetl-and-iztaccihuatl",
  "title": "Popocatépetl and Iztaccíhuatl",
  "titleKo": "포포카테페틀과 이스타시와틀",
  "author": "Aztec Legend",
  "authorKo": "아스테카 전설",
  "country": "Mexico",
  "emoji": "🌋",
  "color": "#8a4a5a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 179,
  "places": [
   "Mexico"
  ]
 },
 {
  "id": "manco-capac-the-first-inca",
  "title": "Manco Cápac, the First Inca",
  "titleKo": "잉카의 첫 왕 망코 카팍",
  "author": "Inca Legend",
  "authorKo": "잉카 전설",
  "country": "Peru",
  "emoji": "🏔️",
  "color": "#b0702a",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 178,
  "places": [
   "Peru"
  ]
 },
 {
  "id": "ali-baba-and-the-forty-thieves",
  "title": "Ali Baba and the Forty Thieves",
  "titleKo": "알리바바와 40인의 도둑",
  "author": "One Thousand and One Nights",
  "authorKo": "아라비안나이트",
  "country": "Iraq",
  "emoji": "🏺",
  "color": "#9a6a2a",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 177,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "aladdin-and-the-magic-lamp",
  "title": "Aladdin and the Magic Lamp",
  "titleKo": "알라딘과 요술 램프",
  "author": "One Thousand and One Nights",
  "authorKo": "아라비안나이트",
  "country": "Iraq",
  "emoji": "🪔",
  "color": "#5a4a9a",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 179,
  "places": [
   "Iraq",
   "China"
  ]
 },
 {
  "id": "suho-and-the-white-horse",
  "title": "Suho and the White Horse",
  "titleKo": "수호의 하얀 말",
  "author": "Mongolian Folktale",
  "authorKo": "몽골 민담",
  "country": "Mongolia",
  "emoji": "🐎",
  "color": "#6a8ab0",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 178,
  "places": [
   "Mongolia"
  ]
 },
 {
  "id": "the-legend-of-the-returned-sword",
  "title": "The Legend of the Returned Sword",
  "titleKo": "환검 호수의 거북 전설",
  "author": "Vietnamese Legend",
  "authorKo": "베트남 전설",
  "country": "Vietnam",
  "emoji": "🐢",
  "color": "#3a7a6a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 179,
  "places": [
   "Vietnam"
  ]
 },
 {
  "id": "the-legend-of-the-pineapple",
  "title": "The Legend of the Pineapple",
  "titleKo": "파인애플 전설",
  "author": "Filipino Legend",
  "authorKo": "필리핀 전설",
  "country": "Philippines",
  "emoji": "🍍",
  "color": "#b0a02a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 177,
  "places": [
   "Philippines"
  ]
 },
 {
  "id": "the-boy-who-harnessed-the-wind",
  "title": "The Boy Who Harnessed the Wind",
  "titleKo": "바람을 길들인 풍차 소년",
  "author": "William Kamkwamba",
  "authorKo": "윌리엄 캄쾀바",
  "country": "Malawi",
  "emoji": "🌬️",
  "color": "#4a8aa0",
  "cefr": "A2",
  "lexile": "약 690L",
  "words": 230,
  "places": [
   "Malawi"
  ]
 },
 {
  "id": "things-fall-apart",
  "title": "Things Fall Apart",
  "titleKo": "모든 것이 산산이 무너지다",
  "author": "Chinua Achebe",
  "authorKo": "치누아 아체베",
  "country": "Nigeria",
  "emoji": "🥁",
  "color": "#8a5a2a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 222,
  "places": [
   "Nigeria"
  ]
 },
 {
  "id": "long-walk-to-freedom",
  "title": "Long Walk to Freedom",
  "titleKo": "자유를 향한 머나먼 길",
  "author": "Nelson Mandela",
  "authorKo": "넬슨 만델라",
  "country": "South Africa",
  "emoji": "✊",
  "color": "#3a6a3a",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 215,
  "places": [
   "South Africa"
  ]
 },
 {
  "id": "the-whale-rider",
  "title": "The Whale Rider",
  "titleKo": "웨일 라이더",
  "author": "Witi Ihimaera",
  "authorKo": "위티 이히마에라",
  "country": "New Zealand",
  "emoji": "🐋",
  "color": "#2a6a8a",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 249,
  "places": [
   "New Zealand"
  ]
 },
 {
  "id": "storm-boy",
  "title": "Storm Boy",
  "titleKo": "스톰 보이",
  "author": "Colin Thiele",
  "authorKo": "콜린 실레",
  "country": "Australia",
  "emoji": "🐦",
  "color": "#4a7a9a",
  "cefr": "A2",
  "lexile": "약 660L",
  "words": 239,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "the-handsomest-drowned-man",
  "title": "The Handsomest Drowned Man in the World",
  "titleKo": "세상에서 가장 잘생긴 익사체",
  "author": "Gabriel García Márquez",
  "authorKo": "가브리엘 가르시아 마르케스",
  "country": "Colombia",
  "emoji": "🌊",
  "color": "#3a5a8a",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 242,
  "places": [
   "Colombia"
  ]
 },
 {
  "id": "the-voyages-of-sinbad",
  "title": "The Voyages of Sinbad the Sailor",
  "titleKo": "신드바드의 모험",
  "author": "One Thousand and One Nights",
  "authorKo": "아라비안나이트",
  "country": "Iraq",
  "emoji": "⛵",
  "color": "#2a5a7a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 242,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "the-giver",
  "title": "The Giver",
  "titleKo": "기억 전달자",
  "author": "Lois Lowry",
  "authorKo": "로이스 로리",
  "country": "United States",
  "emoji": "🍎",
  "color": "#5a6a7a",
  "cefr": "B1",
  "lexile": "약 760L",
  "words": 273,
  "places": [
   "United States"
  ]
 },
 {
  "id": "holes",
  "title": "Holes",
  "titleKo": "구덩이",
  "author": "Louis Sachar",
  "authorKo": "루이스 새커",
  "country": "United States",
  "emoji": "🕳️",
  "color": "#b08a4a",
  "cefr": "B1",
  "lexile": "약 660L",
  "words": 289,
  "places": [
   "United States"
  ]
 },
 {
  "id": "wonder",
  "title": "Wonder",
  "titleKo": "원더",
  "author": "R.J. Palacio",
  "authorKo": "R. J. 팔라시오",
  "country": "United States",
  "emoji": "🚀",
  "color": "#4a7ab0",
  "cefr": "B1",
  "lexile": "약 790L",
  "words": 286,
  "places": [
   "United States"
  ]
 },
 {
  "id": "flipped",
  "title": "Flipped",
  "titleKo": "플립",
  "author": "Wendelin Van Draanen",
  "authorKo": "웬들린 밴 드라닌",
  "country": "United States",
  "emoji": "🌳",
  "color": "#6a9a4a",
  "cefr": "B1",
  "lexile": "약 720L",
  "words": 289,
  "places": [
   "United States"
  ]
 },
 {
  "id": "number-the-stars",
  "title": "Number the Stars",
  "titleKo": "별을 헤아리며",
  "author": "Lois Lowry",
  "authorKo": "로이스 로리",
  "country": "Denmark",
  "emoji": "⭐",
  "color": "#3a5a8a",
  "cefr": "B1",
  "lexile": "약 670L",
  "words": 306,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "bridge-to-terabithia",
  "title": "Bridge to Terabithia",
  "titleKo": "비밀의 숲 테라비시아",
  "author": "Katherine Paterson",
  "authorKo": "캐서린 패터슨",
  "country": "United States",
  "emoji": "🌉",
  "color": "#4a7a5a",
  "cefr": "B1",
  "lexile": "약 810L",
  "words": 311,
  "places": [
   "United States"
  ]
 },
 {
  "id": "stargirl",
  "title": "Stargirl",
  "titleKo": "스타걸",
  "author": "Jerry Spinelli",
  "authorKo": "제리 스피넬리",
  "country": "United States",
  "emoji": "🌟",
  "color": "#c07a3a",
  "cefr": "B1",
  "lexile": "약 590L",
  "words": 283,
  "places": [
   "United States"
  ]
 },
 {
  "id": "my-side-of-the-mountain",
  "title": "My Side of the Mountain",
  "titleKo": "나의 산에서",
  "author": "Jean Craighead George",
  "authorKo": "진 크레이그헤드 조지",
  "country": "United States",
  "emoji": "🦅",
  "color": "#5a7a3a",
  "cefr": "B1",
  "lexile": "약 810L",
  "words": 301,
  "places": [
   "United States"
  ]
 },
 {
  "id": "a-wrinkle-in-time",
  "title": "A Wrinkle in Time",
  "titleKo": "시간의 주름",
  "author": "Madeleine L’Engle",
  "authorKo": "매들렌 렝글",
  "country": "United States",
  "emoji": "🌀",
  "color": "#4a3a8a",
  "cefr": "B1",
  "lexile": "약 740L",
  "words": 292,
  "places": [
   "United States"
  ]
 },
 {
  "id": "flowers-for-algernon",
  "title": "Flowers for Algernon",
  "titleKo": "앨저넌에게 꽃을",
  "author": "Daniel Keyes",
  "authorKo": "대니얼 키스",
  "country": "United States",
  "emoji": "🐭",
  "color": "#7a8a9a",
  "cefr": "B1",
  "lexile": "약 910L",
  "words": 292,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-miracles-of-the-namiya-general-store",
  "title": "The Miracles of the Namiya General Store",
  "titleKo": "나미야 잡화점의 기적",
  "author": "Keigo Higashino",
  "authorKo": "히가시노 게이고",
  "country": "Japan",
  "emoji": "✉️",
  "color": "#8a6a4a",
  "cefr": "B1",
  "lexile": "약 760L",
  "words": 295,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-call-of-the-wild",
  "title": "The Call of the Wild",
  "titleKo": "야성의 부름",
  "author": "Jack London",
  "authorKo": "잭 런던",
  "country": "United States",
  "emoji": "🐺",
  "color": "#6a7a8a",
  "cefr": "B1",
  "lexile": "약 1120L",
  "words": 310,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "white-fang",
  "title": "White Fang",
  "titleKo": "화이트 팽",
  "author": "Jack London",
  "authorKo": "잭 런던",
  "country": "United States",
  "emoji": "🐺",
  "color": "#8a9aaa",
  "cefr": "B1",
  "lexile": "약 970L",
  "words": 297,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "black-beauty",
  "title": "Black Beauty",
  "titleKo": "블랙 뷰티",
  "author": "Anna Sewell",
  "authorKo": "애나 슈얼",
  "country": "United Kingdom",
  "emoji": "🐎",
  "color": "#3a3a4a",
  "cefr": "B1",
  "lexile": "약 1010L",
  "words": 318,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-pearl",
  "title": "The Pearl",
  "titleKo": "진주",
  "author": "John Steinbeck",
  "authorKo": "존 스타인벡",
  "country": "United States",
  "emoji": "🦪",
  "color": "#4a8a9a",
  "cefr": "B1",
  "lexile": "약 680L",
  "words": 308,
  "places": [
   "United States",
   "Mexico"
  ]
 },
 {
  "id": "the-prince-and-the-pauper",
  "title": "The Prince and the Pauper",
  "titleKo": "왕자와 거지",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "👑",
  "color": "#8a5a3a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 317,
  "places": [
   "United States",
   "United Kingdom"
  ]
 },
 {
  "id": "little-lord-fauntleroy",
  "title": "Little Lord Fauntleroy",
  "titleKo": "소공자",
  "author": "Frances Hodgson Burnett",
  "authorKo": "프랜시스 호지슨 버넷",
  "country": "United Kingdom",
  "emoji": "🎩",
  "color": "#6a4a7a",
  "cefr": "B1",
  "lexile": "약 990L",
  "words": 293,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "sounder",
  "title": "Sounder",
  "titleKo": "사운더",
  "author": "William H. Armstrong",
  "authorKo": "윌리엄 H. 암스트롱",
  "country": "United States",
  "emoji": "🐕",
  "color": "#7a5a3a",
  "cefr": "B1",
  "lexile": "약 900L",
  "words": 307,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-time-machine",
  "title": "The Time Machine",
  "titleKo": "타임머신",
  "author": "H. G. Wells",
  "authorKo": "H. G. 웰스",
  "country": "United Kingdom",
  "emoji": "⏳",
  "color": "#6a5a3a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 288,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-war-of-the-worlds",
  "title": "The War of the Worlds",
  "titleKo": "우주 전쟁",
  "author": "H. G. Wells",
  "authorKo": "H. G. 웰스",
  "country": "United Kingdom",
  "emoji": "👽",
  "color": "#7a3a2a",
  "cefr": "B1",
  "lexile": "약 1060L",
  "words": 300,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "fahrenheit-451",
  "title": "Fahrenheit 451",
  "titleKo": "화씨 451",
  "author": "Ray Bradbury",
  "authorKo": "레이 브래드버리",
  "country": "United States",
  "emoji": "🔥",
  "color": "#a04a2a",
  "cefr": "B1",
  "lexile": "약 890L",
  "words": 315,
  "places": [
   "United States"
  ]
 },
 {
  "id": "i-robot",
  "title": "I, Robot",
  "titleKo": "아이, 로봇",
  "author": "Isaac Asimov",
  "authorKo": "아이작 아시모프",
  "country": "United States",
  "emoji": "🤖",
  "color": "#4a6a8a",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 315,
  "places": [
   "United States"
  ]
 },
 {
  "id": "planet-of-the-apes",
  "title": "Planet of the Apes",
  "titleKo": "혹성 탈출",
  "author": "Pierre Boulle",
  "authorKo": "피에르 불",
  "country": "France",
  "emoji": "🦍",
  "color": "#6a5a4a",
  "cefr": "B1",
  "lexile": "약 980L",
  "words": 318,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-lion-the-witch-and-the-wardrobe",
  "title": "The Lion, the Witch and the Wardrobe",
  "titleKo": "사자와 마녀와 옷장",
  "author": "C. S. Lewis",
  "authorKo": "C. S. 루이스",
  "country": "United Kingdom",
  "emoji": "🦁",
  "color": "#7a6a2a",
  "cefr": "B1",
  "lexile": "약 940L",
  "words": 334,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-neverending-story",
  "title": "The Neverending Story",
  "titleKo": "끝없는 이야기",
  "author": "Michael Ende",
  "authorKo": "미하엘 엔데",
  "country": "Germany",
  "emoji": "📖",
  "color": "#8a3a4a",
  "cefr": "B1",
  "lexile": "약 1010L",
  "words": 312,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "howls-moving-castle",
  "title": "Howl’s Moving Castle",
  "titleKo": "하울의 움직이는 성",
  "author": "Diana Wynne Jones",
  "authorKo": "다이애나 윈 존스",
  "country": "United Kingdom",
  "emoji": "🏰",
  "color": "#5a6a9a",
  "cefr": "B1",
  "lexile": "약 800L",
  "words": 314,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "a-wizard-of-earthsea",
  "title": "A Wizard of Earthsea",
  "titleKo": "어스시의 마법사",
  "author": "Ursula K. Le Guin",
  "authorKo": "어슐러 K. 르 귄",
  "country": "United States",
  "emoji": "🧙",
  "color": "#3a5a6a",
  "cefr": "B1",
  "lexile": "약 1150L",
  "words": 326,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-phantom-tollbooth",
  "title": "The Phantom Tollbooth",
  "titleKo": "팬텀 톨부스",
  "author": "Norton Juster",
  "authorKo": "노턴 저스터",
  "country": "United States",
  "emoji": "🚗",
  "color": "#3a7a8a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 323,
  "places": [
   "United States"
  ]
 },
 {
  "id": "through-the-looking-glass",
  "title": "Through the Looking-Glass",
  "titleKo": "거울 나라의 앨리스",
  "author": "Lewis Carroll",
  "authorKo": "루이스 캐럴",
  "country": "United Kingdom",
  "emoji": "♟️",
  "color": "#8a4a6a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 305,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "harry-potter-and-the-philosophers-stone",
  "title": "Harry Potter and the Philosopher’s Stone",
  "titleKo": "해리 포터와 마법사의 돌",
  "author": "J. K. Rowling",
  "authorKo": "J. K. 롤링",
  "country": "United Kingdom",
  "emoji": "⚡",
  "color": "#7a2a2a",
  "cefr": "B1",
  "lexile": "약 880L",
  "words": 301,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "cyrano-de-bergerac",
  "title": "Cyrano de Bergerac",
  "titleKo": "시라노",
  "author": "Edmond Rostand",
  "authorKo": "에드몽 로스탕",
  "country": "France",
  "emoji": "🎭",
  "color": "#6a3a5a",
  "cefr": "B1",
  "lexile": "약 900L",
  "words": 334,
  "places": [
   "France"
  ]
 },
 {
  "id": "pygmalion-shaw",
  "title": "Pygmalion (Shaw)",
  "titleKo": "피그말리온(버나드 쇼)",
  "author": "George Bernard Shaw",
  "authorKo": "조지 버나드 쇼",
  "country": "Ireland",
  "emoji": "🌹",
  "color": "#7a4a5a",
  "cefr": "B1",
  "lexile": "약 880L",
  "words": 323,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "a-dolls-house",
  "title": "A Doll’s House",
  "titleKo": "인형의 집",
  "author": "Henrik Ibsen",
  "authorKo": "헨리크 입센",
  "country": "Norway",
  "emoji": "🏠",
  "color": "#9a6a4a",
  "cefr": "B1",
  "lexile": "약 870L",
  "words": 324,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "antigone",
  "title": "Antigone",
  "titleKo": "안티고네",
  "author": "Sophocles",
  "authorKo": "소포클레스",
  "country": "Greece",
  "emoji": "🏛️",
  "color": "#8a7a5a",
  "cefr": "B1",
  "lexile": "약 900L",
  "words": 316,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-speckled-band",
  "title": "The Adventure of the Speckled Band",
  "titleKo": "셜록 홈즈: 얼룩 끈",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코난 도일",
  "country": "United Kingdom",
  "emoji": "🐍",
  "color": "#4a5a3a",
  "cefr": "B1",
  "lexile": "약 960L",
  "words": 338,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "a-scandal-in-bohemia",
  "title": "A Scandal in Bohemia",
  "titleKo": "셜록 홈즈: 보헤미아 스캔들",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코난 도일",
  "country": "United Kingdom",
  "emoji": "📷",
  "color": "#5a4a6a",
  "cefr": "B1",
  "lexile": "약 940L",
  "words": 334,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "arsene-lupin-gentleman-thief",
  "title": "Arsène Lupin, Gentleman-Thief",
  "titleKo": "괴도 신사 아르센 뤼팽",
  "author": "Maurice Leblanc",
  "authorKo": "모리스 르블랑",
  "country": "France",
  "emoji": "🎩",
  "color": "#2a2a4a",
  "cefr": "B1",
  "lexile": "약 950L",
  "words": 327,
  "places": [
   "France"
  ]
 },
 {
  "id": "murder-on-the-orient-express",
  "title": "Murder on the Orient Express",
  "titleKo": "오리엔트 특급 살인",
  "author": "Agatha Christie",
  "authorKo": "애거사 크리스티",
  "country": "United Kingdom",
  "emoji": "🚂",
  "color": "#5a3a2a",
  "cefr": "B1",
  "lexile": "약 640L",
  "words": 304,
  "places": [
   "United Kingdom",
   "Turkey"
  ]
 },
 {
  "id": "the-velveteen-rabbit",
  "title": "The Velveteen Rabbit",
  "titleKo": "헝겊 토끼의 눈물",
  "author": "Margery Williams",
  "authorKo": "마저리 윌리엄스",
  "country": "United Kingdom",
  "emoji": "🐰",
  "color": "#a08a7a",
  "cefr": "A1",
  "lexile": "약 820L",
  "words": 169,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-rainbow-fish",
  "title": "The Rainbow Fish",
  "titleKo": "무지개 물고기",
  "author": "Marcus Pfister",
  "authorKo": "마르쿠스 피스터",
  "country": "Switzerland",
  "emoji": "🐠",
  "color": "#3a7ab0",
  "cefr": "A1",
  "lexile": "약 410L",
  "words": 177,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "little-red-riding-hood",
  "title": "Little Red Riding Hood",
  "titleKo": "빨간 모자",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🧺",
  "color": "#b03a3a",
  "cefr": "A2",
  "lexile": "약 380L",
  "words": 192,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "jack-and-the-beanstalk",
  "title": "Jack and the Beanstalk",
  "titleKo": "잭과 콩나무",
  "author": "English Fairy Tale",
  "authorKo": "영국 전래동화",
  "country": "United Kingdom",
  "emoji": "🌱",
  "color": "#4a8a3a",
  "cefr": "A2",
  "lexile": "약 400L",
  "words": 200,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-three-little-pigs",
  "title": "The Three Little Pigs",
  "titleKo": "아기 돼지 삼형제",
  "author": "English Fairy Tale",
  "authorKo": "영국 전래동화",
  "country": "United Kingdom",
  "emoji": "🐷",
  "color": "#c07a8a",
  "cefr": "A2",
  "lexile": "약 360L",
  "words": 206,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "sleeping-beauty",
  "title": "Sleeping Beauty",
  "titleKo": "잠자는 숲속의 공주",
  "author": "Charles Perrault",
  "authorKo": "샤를 페로",
  "country": "France",
  "emoji": "🌹",
  "color": "#9a5a8a",
  "cefr": "A2",
  "lexile": "약 410L",
  "words": 221,
  "places": [
   "France"
  ]
 },
 {
  "id": "beauty-and-the-beast",
  "title": "Beauty and the Beast",
  "titleKo": "미녀와 야수",
  "author": "Jeanne-Marie Leprince de Beaumont",
  "authorKo": "잔마리 르프랭스 드 보몽",
  "country": "France",
  "emoji": "🥀",
  "color": "#8a3a5a",
  "cefr": "A2",
  "lexile": "약 420L",
  "words": 222,
  "places": [
   "France"
  ]
 },
 {
  "id": "puss-in-boots",
  "title": "Puss in Boots",
  "titleKo": "장화 신은 고양이",
  "author": "Charles Perrault",
  "authorKo": "샤를 페로",
  "country": "France",
  "emoji": "🐈",
  "color": "#a07a3a",
  "cefr": "A2",
  "lexile": "약 430L",
  "words": 222,
  "places": [
   "France"
  ]
 },
 {
  "id": "goldilocks-and-the-three-bears",
  "title": "Goldilocks and the Three Bears",
  "titleKo": "골디락스와 곰 세 마리",
  "author": "Robert Southey",
  "authorKo": "로버트 사우디",
  "country": "United Kingdom",
  "emoji": "🐻",
  "color": "#b0803a",
  "cefr": "A2",
  "lexile": "약 350L",
  "words": 214,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-nutcracker",
  "title": "The Nutcracker",
  "titleKo": "호두까기 인형",
  "author": "E. T. A. Hoffmann",
  "authorKo": "E. T. A. 호프만",
  "country": "Germany",
  "emoji": "🎄",
  "color": "#7a2a3a",
  "cefr": "A2",
  "lexile": "약 450L",
  "words": 209,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-tale-of-peter-rabbit",
  "title": "The Tale of Peter Rabbit",
  "titleKo": "피터 래빗 이야기",
  "author": "Beatrix Potter",
  "authorKo": "베아트릭스 포터",
  "country": "United Kingdom",
  "emoji": "🐇",
  "color": "#5a7a9a",
  "cefr": "A2",
  "lexile": "약 450L",
  "words": 205,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "winnie-the-pooh",
  "title": "Winnie-the-Pooh",
  "titleKo": "곰돌이 푸",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🍯",
  "color": "#c09a3a",
  "cefr": "A2",
  "lexile": "약 520L",
  "words": 225,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-gruffalo",
  "title": "The Gruffalo",
  "titleKo": "그루팔로",
  "author": "Julia Donaldson",
  "authorKo": "줄리아 도널드슨",
  "country": "United Kingdom",
  "emoji": "🐭",
  "color": "#6a5a3a",
  "cefr": "A2",
  "lexile": "약 350L",
  "words": 212,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-polar-express",
  "title": "The Polar Express",
  "titleKo": "폴라 익스프레스",
  "author": "Chris Van Allsburg",
  "authorKo": "크리스 반 알스버그",
  "country": "United States",
  "emoji": "🚂",
  "color": "#3a4a7a",
  "cefr": "A2",
  "lexile": "약 520L",
  "words": 196,
  "places": [
   "United States"
  ]
 },
 {
  "id": "jumanji",
  "title": "Jumanji",
  "titleKo": "쥬만지",
  "author": "Chris Van Allsburg",
  "authorKo": "크리스 반 알스버그",
  "country": "United States",
  "emoji": "🎲",
  "color": "#4a6a3a",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 196,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-dog-and-his-reflection",
  "title": "The Dog and His Reflection",
  "titleKo": "욕심 많은 개",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐕",
  "color": "#8a6a4a",
  "cefr": "A1",
  "lexile": "약 360L",
  "words": 148,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-lion-and-the-three-bulls",
  "title": "The Lion and the Three Bulls",
  "titleKo": "사자와 황소 세 마리",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐂",
  "color": "#7a5a3a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 161,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-and-the-goat",
  "title": "The Fox and the Goat",
  "titleKo": "여우와 염소",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐐",
  "color": "#8a7a4a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 174,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-hares-and-the-frogs",
  "title": "The Hares and the Frogs",
  "titleKo": "겁쟁이 토끼들",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐸",
  "color": "#5a8a5a",
  "cefr": "A1",
  "lexile": "약 390L",
  "words": 163,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-monkey-and-the-cat",
  "title": "The Monkey and the Cat",
  "titleKo": "원숭이와 고양이",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐒",
  "color": "#9a6a3a",
  "cefr": "A1",
  "lexile": "약 410L",
  "words": 172,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-stag-at-the-pool",
  "title": "The Stag at the Pool",
  "titleKo": "사슴과 사자",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦌",
  "color": "#7a6a4a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 178,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-crab-and-his-mother",
  "title": "The Crab and His Mother",
  "titleKo": "게와 엄마 게",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦀",
  "color": "#c05a3a",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 160,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-bat-and-the-weasels",
  "title": "The Bat and the Weasels",
  "titleKo": "박쥐와 족제비",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦇",
  "color": "#4a3a5a",
  "cefr": "A1",
  "lexile": "약 400L",
  "words": 179,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-peacock-and-the-crane",
  "title": "The Peacock and the Crane",
  "titleKo": "공작과 두루미",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦚",
  "color": "#2a6a6a",
  "cefr": "A1",
  "lexile": "약 410L",
  "words": 164,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-and-the-woodcutter",
  "title": "The Fox and the Woodcutter",
  "titleKo": "여우와 나무꾼",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦊",
  "color": "#b0602a",
  "cefr": "A1",
  "lexile": "약 410L",
  "words": 165,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-trees-and-the-axe",
  "title": "The Trees and the Axe",
  "titleKo": "나무와 도끼",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🪓",
  "color": "#5a6a3a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 172,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-bee-and-jupiter",
  "title": "The Bee and Jupiter",
  "titleKo": "꿀벌과 제우스",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐝",
  "color": "#c0a02a",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 177,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-lion-in-love",
  "title": "The Lion in Love",
  "titleKo": "사랑에 빠진 사자",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦁",
  "color": "#b08a3a",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 177,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-very-hungry-caterpillar",
  "title": "The Very Hungry Caterpillar",
  "titleKo": "배고픈 애벌레",
  "author": "Eric Carle",
  "authorKo": "에릭 칼",
  "country": "United States",
  "emoji": "🐛",
  "color": "#4f8a3c",
  "cefr": "A0",
  "lexile": "약 460L",
  "words": 106,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-little-red-hen",
  "title": "The Little Red Hen",
  "titleKo": "빨간 암탉",
  "author": "English Folktale",
  "authorKo": "영국 민담",
  "country": "United Kingdom",
  "emoji": "🐔",
  "color": "#b5452f",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 109,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-gingerbread-man",
  "title": "The Gingerbread Man",
  "titleKo": "진저브레드맨",
  "author": "American Folktale",
  "authorKo": "미국 민담",
  "country": "United States",
  "emoji": "🍪",
  "color": "#a8642c",
  "cefr": "A0",
  "lexile": "약 450L",
  "words": 106,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-enormous-turnip",
  "title": "The Enormous Turnip",
  "titleKo": "커다란 순무",
  "author": "Russian Folktale",
  "authorKo": "러시아 민담",
  "country": "Russia",
  "emoji": "🥬",
  "color": "#7a4f8f",
  "cefr": "A0",
  "lexile": "약 350L",
  "words": 100,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "henny-penny",
  "title": "Henny Penny",
  "titleKo": "하늘이 무너진대요",
  "author": "English Folktale",
  "authorKo": "영국 민담",
  "country": "United Kingdom",
  "emoji": "🌰",
  "color": "#c08a2e",
  "cefr": "A0",
  "lexile": "약 420L",
  "words": 98,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "three-billy-goats-gruff",
  "title": "Three Billy Goats Gruff",
  "titleKo": "염소 삼형제",
  "author": "Norwegian Folktale",
  "authorKo": "노르웨이 민담",
  "country": "Norway",
  "emoji": "🐐",
  "color": "#5b7d3a",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 98,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "where-the-wild-things-are",
  "title": "Where the Wild Things Are",
  "titleKo": "괴물들이 사는 나라",
  "author": "Maurice Sendak",
  "authorKo": "모리스 샌닥",
  "country": "United States",
  "emoji": "👑",
  "color": "#3f6e6a",
  "cefr": "A0",
  "lexile": "약 740L",
  "words": 99,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-elves-and-the-shoemaker",
  "title": "The Elves and the Shoemaker",
  "titleKo": "요정과 구두장이",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "👞",
  "color": "#6b4a8a",
  "cefr": "A0",
  "lexile": "약 500L",
  "words": 106,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "stone-soup",
  "title": "Stone Soup",
  "titleKo": "돌멩이 수프",
  "author": "French Folktale",
  "authorKo": "프랑스 민담",
  "country": "France",
  "emoji": "🍲",
  "color": "#8a5a2b",
  "cefr": "A0",
  "lexile": "약 450L",
  "words": 103,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-mitten",
  "title": "The Mitten",
  "titleKo": "털장갑",
  "author": "Ukrainian Folktale",
  "authorKo": "우크라이나 민담",
  "country": "Ukraine",
  "emoji": "🧤",
  "color": "#3a6ea5",
  "cefr": "A0",
  "lexile": "약 500L",
  "words": 95,
  "places": [
   "Ukraine"
  ]
 },
 {
  "id": "cloudy-with-a-chance-of-meatballs",
  "title": "Cloudy with a Chance of Meatballs",
  "titleKo": "하늘에서 음식이 내린다면",
  "author": "Judi Barrett",
  "authorKo": "주디 바레트",
  "country": "United States",
  "emoji": "🍝",
  "color": "#c0602a",
  "cefr": "A1",
  "lexile": "약 730L",
  "words": 130,
  "places": [
   "United States"
  ]
 },
 {
  "id": "strega-nona",
  "title": "Strega Nona",
  "titleKo": "마법 냄비 할머니 스트레가 노나",
  "author": "Tomie dePaola",
  "authorKo": "토미 드 파올라",
  "country": "United States",
  "emoji": "🍜",
  "color": "#7a5a9a",
  "cefr": "A1",
  "lexile": "약 640L",
  "words": 148,
  "places": [
   "United States",
   "Italy"
  ]
 },
 {
  "id": "hope-for-the-flowers",
  "title": "Hope for the Flowers",
  "titleKo": "꽃들에게 희망을",
  "author": "Trina Paulus",
  "authorKo": "트리나 폴러스",
  "country": "United States",
  "emoji": "🦋",
  "color": "#d29a2a",
  "cefr": "A1",
  "lexile": "약 560L",
  "words": 134,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-selfish-giant",
  "title": "The Selfish Giant",
  "titleKo": "거인의 정원",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🌸",
  "color": "#5a8a6a",
  "cefr": "A1",
  "lexile": "약 650L",
  "words": 171,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-three-questions",
  "title": "The Three Questions",
  "titleKo": "세 가지 질문",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "❓",
  "color": "#4a6a8a",
  "cefr": "A1",
  "lexile": "약 620L",
  "words": 150,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-spiders-thread",
  "title": "The Spider’s Thread",
  "titleKo": "거미줄",
  "author": "Ryunosuke Akutagawa",
  "authorKo": "아쿠타가와 류노스케",
  "country": "Japan",
  "emoji": "🕸️",
  "color": "#5a5a7a",
  "cefr": "A1",
  "lexile": "약 600L",
  "words": 136,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "charlottes-web",
  "title": "Charlotte’s Web",
  "titleKo": "샬롯의 거미줄",
  "author": "E. B. White",
  "authorKo": "E. B. 화이트",
  "country": "United States",
  "emoji": "🕷️",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 680L",
  "words": 184,
  "places": [
   "United States"
  ]
 },
 {
  "id": "stuart-little",
  "title": "Stuart Little",
  "titleKo": "스튜어트 리틀",
  "author": "E. B. White",
  "authorKo": "E. B. 화이트",
  "country": "United States",
  "emoji": "🐭",
  "color": "#5a7a9a",
  "cefr": "A2",
  "lexile": "약 920L",
  "words": 187,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-trumpet-of-the-swan",
  "title": "The Trumpet of the Swan",
  "titleKo": "트럼펫 부는 백조",
  "author": "E. B. White",
  "authorKo": "E. B. 화이트",
  "country": "United States",
  "emoji": "🎺",
  "color": "#3a7a8a",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 180,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "pippi-longstocking",
  "title": "Pippi Longstocking",
  "titleKo": "말괄량이 삐삐",
  "author": "Astrid Lindgren",
  "authorKo": "아스트리드 린드그렌",
  "country": "Sweden",
  "emoji": "🧦",
  "color": "#c0502a",
  "cefr": "A2",
  "lexile": "약 870L",
  "words": 183,
  "places": [
   "Sweden"
  ]
 },
 {
  "id": "mary-poppins",
  "title": "Mary Poppins",
  "titleKo": "메리 포핀스",
  "author": "P. L. Travers",
  "authorKo": "P. L. 트래버스",
  "country": "United Kingdom",
  "emoji": "☂️",
  "color": "#2f4f7a",
  "cefr": "A2",
  "lexile": "약 760L",
  "words": 183,
  "places": [
   "United Kingdom",
   "Australia"
  ]
 },
 {
  "id": "a-bear-called-paddington",
  "title": "A Bear Called Paddington",
  "titleKo": "내 이름은 패딩턴",
  "author": "Michael Bond",
  "authorKo": "마이클 본드",
  "country": "United Kingdom",
  "emoji": "🧸",
  "color": "#2a5a8a",
  "cefr": "A2",
  "lexile": "약 1000L",
  "words": 181,
  "places": [
   "United Kingdom",
   "Peru"
  ]
 },
 {
  "id": "matilda",
  "title": "Matilda",
  "titleKo": "마틸다",
  "author": "Roald Dahl",
  "authorKo": "로알드 달",
  "country": "United Kingdom",
  "emoji": "📚",
  "color": "#8a3a5a",
  "cefr": "A2",
  "lexile": "약 840L",
  "words": 185,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-witches",
  "title": "The Witches",
  "titleKo": "마녀를 잡아라",
  "author": "Roald Dahl",
  "authorKo": "로알드 달",
  "country": "United Kingdom",
  "emoji": "🧙‍♀️",
  "color": "#4a3a6a",
  "cefr": "A2",
  "lexile": "약 740L",
  "words": 195,
  "places": [
   "United Kingdom",
   "Norway"
  ]
 },
 {
  "id": "james-and-the-giant-peach",
  "title": "James and the Giant Peach",
  "titleKo": "제임스와 슈퍼 복숭아",
  "author": "Roald Dahl",
  "authorKo": "로알드 달",
  "country": "United Kingdom",
  "emoji": "🍑",
  "color": "#d0703a",
  "cefr": "A2",
  "lexile": "약 870L",
  "words": 196,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "the-wind-in-the-willows",
  "title": "The Wind in the Willows",
  "titleKo": "버드나무에 부는 바람",
  "author": "Kenneth Grahame",
  "authorKo": "케네스 그레이엄",
  "country": "United Kingdom",
  "emoji": "🐸",
  "color": "#4a7a4a",
  "cefr": "A2",
  "lexile": "약 1140L",
  "words": 187,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "bambi",
  "title": "Bambi, a Life in the Woods",
  "titleKo": "밤비",
  "author": "Felix Salten",
  "authorKo": "펠릭스 잘텐",
  "country": "Austria",
  "emoji": "🦌",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 870L",
  "words": 191,
  "places": [
   "Austria"
  ]
 },
 {
  "id": "pollyanna",
  "title": "Pollyanna",
  "titleKo": "폴리애나",
  "author": "Eleanor H. Porter",
  "authorKo": "엘리너 H. 포터",
  "country": "United States",
  "emoji": "😊",
  "color": "#c08a3a",
  "cefr": "A2",
  "lexile": "약 1050L",
  "words": 183,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-railway-children",
  "title": "The Railway Children",
  "titleKo": "철도의 아이들",
  "author": "Edith Nesbit",
  "authorKo": "이디스 네스빗",
  "country": "United Kingdom",
  "emoji": "🚂",
  "color": "#7a3a2a",
  "cefr": "A2",
  "lexile": "약 1000L",
  "words": 188,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "diary-of-a-wimpy-kid",
  "title": "Diary of a Wimpy Kid",
  "titleKo": "윔피 키드",
  "author": "Jeff Kinney",
  "authorKo": "제프 키니",
  "country": "United States",
  "emoji": "📓",
  "color": "#3a6a3a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 188,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-nightingale-and-the-rose",
  "title": "The Nightingale and the Rose",
  "titleKo": "나이팅게일과 장미",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🌹",
  "color": "#9a2a3a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 207,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-devoted-friend",
  "title": "The Devoted Friend",
  "titleKo": "헌신적인 친구",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🛒",
  "color": "#6a7a3a",
  "cefr": "A2",
  "lexile": "약 980L",
  "words": 197,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-remarkable-rocket",
  "title": "The Remarkable Rocket",
  "titleKo": "잘난 척하는 로켓 폭죽",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🎆",
  "color": "#3a3a7a",
  "cefr": "A2",
  "lexile": "약 1000L",
  "words": 191,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "how-much-land-does-a-man-need",
  "title": "How Much Land Does a Man Need?",
  "titleKo": "사람에게는 얼마만큼의 땅이 필요한가",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "🌾",
  "color": "#8a7a2a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 187,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-chameleon",
  "title": "The Chameleon",
  "titleKo": "카멜레온",
  "author": "Anton Chekhov",
  "authorKo": "안톤 체호프",
  "country": "Russia",
  "emoji": "🦎",
  "color": "#3a7a5a",
  "cefr": "A2",
  "lexile": "약 850L",
  "words": 181,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "vanka",
  "title": "Vanka",
  "titleKo": "반카",
  "author": "Anton Chekhov",
  "authorKo": "안톤 체호프",
  "country": "Russia",
  "emoji": "✉️",
  "color": "#4a5a7a",
  "cefr": "A2",
  "lexile": "약 880L",
  "words": 180,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-lottery-ticket",
  "title": "The Lottery Ticket",
  "titleKo": "복권",
  "author": "Anton Chekhov",
  "authorKo": "안톤 체호프",
  "country": "Russia",
  "emoji": "🎟️",
  "color": "#7a5a2a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 199,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-death-of-a-government-clerk",
  "title": "The Death of a Government Clerk",
  "titleKo": "관리의 죽음",
  "author": "Anton Chekhov",
  "authorKo": "안톤 체호프",
  "country": "Russia",
  "emoji": "🤧",
  "color": "#5a4a6a",
  "cefr": "A2",
  "lexile": "약 880L",
  "words": 183,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-piece-of-string",
  "title": "The Piece of String",
  "titleKo": "끈 한 오라기",
  "author": "Guy de Maupassant",
  "authorKo": "기 드 모파상",
  "country": "France",
  "emoji": "🧵",
  "color": "#6a5a3a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 200,
  "places": [
   "France"
  ]
 },
 {
  "id": "master-cornilles-secret",
  "title": "Master Cornille’s Secret",
  "titleKo": "코르니유 영감의 비밀",
  "author": "Alphonse Daudet",
  "authorKo": "알퐁스 도데",
  "country": "France",
  "emoji": "🌬️",
  "color": "#7a6a4a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 184,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-man-with-the-golden-brain",
  "title": "The Man with the Golden Brain",
  "titleKo": "황금 뇌를 가진 사나이",
  "author": "Alphonse Daudet",
  "authorKo": "알퐁스 도데",
  "country": "France",
  "emoji": "🧠",
  "color": "#a8842a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 216,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-open-window",
  "title": "The Open Window",
  "titleKo": "열린 창문",
  "author": "Saki",
  "authorKo": "사키",
  "country": "United Kingdom",
  "emoji": "🪟",
  "color": "#4a6a5a",
  "cefr": "A2",
  "lexile": "약 990L",
  "words": 199,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "all-summer-in-a-day",
  "title": "All Summer in a Day",
  "titleKo": "하루뿐인 여름",
  "author": "Ray Bradbury",
  "authorKo": "레이 브래드버리",
  "country": "United States",
  "emoji": "☀️",
  "color": "#c08a2a",
  "cefr": "A2",
  "lexile": "약 800L",
  "words": 181,
  "places": [
   "United States"
  ]
 },
 {
  "id": "there-will-come-soft-rains",
  "title": "There Will Come Soft Rains",
  "titleKo": "부드러운 비가 내리리",
  "author": "Ray Bradbury",
  "authorKo": "레이 브래드버리",
  "country": "United States",
  "emoji": "🏠",
  "color": "#4a4a5a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 184,
  "places": [
   "United States"
  ]
 },
 {
  "id": "thank-you-mam",
  "title": "Thank You, M’am",
  "titleKo": "고마워요, 아주머니",
  "author": "Langston Hughes",
  "authorKo": "랭스턴 휴스",
  "country": "United States",
  "emoji": "👟",
  "color": "#6a3a5a",
  "cefr": "A2",
  "lexile": "약 660L",
  "words": 190,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-secret-life-of-walter-mitty",
  "title": "The Secret Life of Walter Mitty",
  "titleKo": "월터 미티의 은밀한 생활",
  "author": "James Thurber",
  "authorKo": "제임스 서버",
  "country": "United States",
  "emoji": "💭",
  "color": "#3a5a7a",
  "cefr": "A2",
  "lexile": "약 1000L",
  "words": 193,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-bet",
  "title": "The Bet",
  "titleKo": "내기",
  "author": "Anton Chekhov",
  "authorKo": "안톤 체호프",
  "country": "Russia",
  "emoji": "📖",
  "color": "#5a4a3a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 262,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-gold-bug",
  "title": "The Gold-Bug",
  "titleKo": "황금 벌레",
  "author": "Edgar Allan Poe",
  "authorKo": "에드거 앨런 포",
  "country": "United States",
  "emoji": "🪲",
  "color": "#a8842a",
  "cefr": "B1",
  "lexile": "약 1060L",
  "words": 251,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-purloined-letter",
  "title": "The Purloined Letter",
  "titleKo": "도둑맞은 편지",
  "author": "Edgar Allan Poe",
  "authorKo": "에드거 앨런 포",
  "country": "United States",
  "emoji": "✉️",
  "color": "#3a4a6a",
  "cefr": "B1",
  "lexile": "약 1150L",
  "words": 250,
  "places": [
   "United States",
   "France"
  ]
 },
 {
  "id": "the-last-question",
  "title": "The Last Question",
  "titleKo": "마지막 질문",
  "author": "Isaac Asimov",
  "authorKo": "아이작 아시모프",
  "country": "United States",
  "emoji": "🌌",
  "color": "#1f2a5a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 254,
  "places": [
   "United States",
   "Russia"
  ]
 },
 {
  "id": "harrison-bergeron",
  "title": "Harrison Bergeron",
  "titleKo": "해리슨 버저론",
  "author": "Kurt Vonnegut",
  "authorKo": "커트 보니것",
  "country": "United States",
  "emoji": "⚖️",
  "color": "#5a3a3a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 255,
  "places": [
   "United States"
  ]
 },
 {
  "id": "everyday-use",
  "title": "Everyday Use",
  "titleKo": "일상의 쓰임",
  "author": "Alice Walker",
  "authorKo": "앨리스 워커",
  "country": "United States",
  "emoji": "🧵",
  "color": "#8a4a2a",
  "cefr": "B1",
  "lexile": "약 900L",
  "words": 263,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-lesson",
  "title": "The Lesson",
  "titleKo": "수업",
  "author": "Toni Cade Bambara",
  "authorKo": "토니 케이드 뱀바라",
  "country": "United States",
  "emoji": "⛵",
  "color": "#3a6a8a",
  "cefr": "B1",
  "lexile": "약 870L",
  "words": 260,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-curious-case-of-benjamin-button",
  "title": "The Curious Case of Benjamin Button",
  "titleKo": "벤자민 버튼의 시간은 거꾸로 간다",
  "author": "F. Scott Fitzgerald",
  "authorKo": "F. 스콧 피츠제럴드",
  "country": "United States",
  "emoji": "⏳",
  "color": "#5a6a7a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 254,
  "places": [
   "United States"
  ]
 },
 {
  "id": "to-build-a-fire",
  "title": "To Build a Fire",
  "titleKo": "불을 지피다",
  "author": "Jack London",
  "authorKo": "잭 런던",
  "country": "United States",
  "emoji": "🔥",
  "color": "#3a5a7a",
  "cefr": "B1",
  "lexile": "약 970L",
  "words": 265,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "a-piece-of-steak",
  "title": "A Piece of Steak",
  "titleKo": "스테이크 한 조각",
  "author": "Jack London",
  "authorKo": "잭 런던",
  "country": "United States",
  "emoji": "🥩",
  "color": "#8a3a3a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 257,
  "places": [
   "United States",
   "Australia"
  ]
 },
 {
  "id": "my-old-home",
  "title": "My Old Home",
  "titleKo": "고향",
  "author": "Lu Xun",
  "authorKo": "루쉰",
  "country": "China",
  "emoji": "🏡",
  "color": "#6a5a4a",
  "cefr": "B1",
  "lexile": "약 950L",
  "words": 255,
  "places": [
   "China"
  ]
 },
 {
  "id": "a-lucky-day",
  "title": "A Lucky Day",
  "titleKo": "운수 좋은 날",
  "author": "Hyun Jin-geon",
  "authorKo": "현진건",
  "country": "South Korea",
  "emoji": "🌧️",
  "color": "#4a5a6a",
  "cefr": "B1",
  "lexile": "약 900L",
  "words": 255,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-very-old-man-with-enormous-wings",
  "title": "A Very Old Man with Enormous Wings",
  "titleKo": "거대한 날개를 가진 아주 늙은 남자",
  "author": "Gabriel García Márquez",
  "authorKo": "가브리엘 가르시아 마르케스",
  "country": "Colombia",
  "emoji": "🪽",
  "color": "#6a7a5a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 257,
  "places": [
   "Colombia"
  ]
 },
 {
  "id": "the-paper-menagerie",
  "title": "The Paper Menagerie",
  "titleKo": "종이 동물원",
  "author": "Ken Liu",
  "authorKo": "켄 리우",
  "country": "United States",
  "emoji": "🐅",
  "color": "#b05a2a",
  "cefr": "B1",
  "lexile": "약 950L",
  "words": 261,
  "places": [
   "United States",
   "China"
  ]
 },
 {
  "id": "the-invisible-collection",
  "title": "The Invisible Collection",
  "titleKo": "보이지 않는 소장품",
  "author": "Stefan Zweig",
  "authorKo": "슈테판 츠바이크",
  "country": "Austria",
  "emoji": "🖼️",
  "color": "#5a4a6a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 253,
  "places": [
   "Austria",
   "Germany"
  ]
 },
 {
  "id": "the-overcoat",
  "title": "The Overcoat",
  "titleKo": "외투",
  "author": "Nikolai Gogol",
  "authorKo": "니콜라이 고골",
  "country": "Russia",
  "emoji": "🧥",
  "color": "#4a4a5a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 254,
  "places": [
   "Russia",
   "Ukraine"
  ]
 },
 {
  "id": "the-country-of-the-blind",
  "title": "The Country of the Blind",
  "titleKo": "눈먼 자들의 나라",
  "author": "H. G. Wells",
  "authorKo": "H. G. 웰스",
  "country": "United Kingdom",
  "emoji": "🏔️",
  "color": "#3a5a4a",
  "cefr": "B1",
  "lexile": "약 1100L",
  "words": 256,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-door-in-the-wall",
  "title": "The Door in the Wall",
  "titleKo": "벽 속의 문",
  "author": "H. G. Wells",
  "authorKo": "H. G. 웰스",
  "country": "United Kingdom",
  "emoji": "🚪",
  "color": "#2f6a4a",
  "cefr": "B1",
  "lexile": "약 1100L",
  "words": 258,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "rip-van-winkle",
  "title": "Rip Van Winkle",
  "titleKo": "립 밴 윙클",
  "author": "Washington Irving",
  "authorKo": "워싱턴 어빙",
  "country": "United States",
  "emoji": "😴",
  "color": "#6a5a3a",
  "cefr": "A2",
  "lexile": "약 1000L",
  "words": 200,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-nose",
  "title": "The Nose",
  "titleKo": "코",
  "author": "Ryunosuke Akutagawa",
  "authorKo": "아쿠타가와 류노스케",
  "country": "Japan",
  "emoji": "👃",
  "color": "#8a5a4a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 215,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-grasshopper-and-the-bell-cricket",
  "title": "The Grasshopper and the Bell Cricket",
  "titleKo": "메뚜기와 방울벌레",
  "author": "Yasunari Kawabata",
  "authorKo": "가와바타 야스나리",
  "country": "Japan",
  "emoji": "🏮",
  "color": "#a8642c",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 206,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-camellias",
  "title": "The Camellias",
  "titleKo": "동백꽃",
  "author": "Kim Yu-jeong",
  "authorKo": "김유정",
  "country": "South Korea",
  "emoji": "🌼",
  "color": "#c8962a",
  "cefr": "A2",
  "lexile": "약 850L",
  "words": 225,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "breaking-the-pig",
  "title": "Breaking the Pig",
  "titleKo": "돼지 저금통 깨기",
  "author": "Etgar Keret",
  "authorKo": "에트가르 케레트",
  "country": "Israel",
  "emoji": "🐷",
  "color": "#c06a7a",
  "cefr": "A2",
  "lexile": "약 800L",
  "words": 230,
  "places": [
   "Israel"
  ]
 },
 {
  "id": "the-luncheon",
  "title": "The Luncheon",
  "titleKo": "점심",
  "author": "W. Somerset Maugham",
  "authorKo": "서머싯 몸",
  "country": "United Kingdom",
  "emoji": "🍽️",
  "color": "#7a4a3a",
  "cefr": "A2",
  "lexile": "약 1000L",
  "words": 233,
  "places": [
   "United Kingdom",
   "France"
  ]
 },
 {
  "id": "the-ant-and-the-grasshopper-maugham",
  "title": "The Ant and the Grasshopper (Maugham)",
  "titleKo": "개미와 베짱이 (서머싯 몸)",
  "author": "W. Somerset Maugham",
  "authorKo": "서머싯 몸",
  "country": "United Kingdom",
  "emoji": "🦗",
  "color": "#5a7a3a",
  "cefr": "A2",
  "lexile": "약 1050L",
  "words": 213,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-monkey-and-the-crocodile",
  "title": "The Monkey and the Crocodile",
  "titleKo": "원숭이와 악어",
  "author": "Panchatantra",
  "authorKo": "판차탄트라",
  "country": "India",
  "emoji": "🐊",
  "color": "#4a7a3a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 135,
  "places": [
   "India"
  ]
 },
 {
  "id": "the-lion-and-the-clever-rabbit",
  "title": "The Lion and the Clever Rabbit",
  "titleKo": "사자와 꾀 많은 토끼",
  "author": "Panchatantra",
  "authorKo": "판차탄트라",
  "country": "India",
  "emoji": "🐇",
  "color": "#a8842a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 140,
  "places": [
   "India"
  ]
 },
 {
  "id": "the-tortoise-and-the-geese",
  "title": "The Tortoise and the Geese",
  "titleKo": "거북과 기러기",
  "author": "Panchatantra",
  "authorKo": "판차탄트라",
  "country": "India",
  "emoji": "🐢",
  "color": "#3a7a6a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 132,
  "places": [
   "India"
  ]
 },
 {
  "id": "the-epic-of-gilgamesh",
  "title": "The Epic of Gilgamesh",
  "titleKo": "길가메시 서사시",
  "author": "Ancient Mesopotamia",
  "authorKo": "고대 메소포타미아",
  "country": "Iraq",
  "emoji": "🏛️",
  "color": "#8a6a3a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 226,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "the-ramayana",
  "title": "The Ramayana",
  "titleKo": "라마야나",
  "author": "Valmiki",
  "authorKo": "발미키",
  "country": "India",
  "emoji": "🏹",
  "color": "#c0602a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 207,
  "places": [
   "India",
   "Sri Lanka"
  ]
 },
 {
  "id": "rostam-and-the-seven-trials",
  "title": "Rostam and the Seven Trials",
  "titleKo": "로스탐의 일곱 가지 시련 (샤나메)",
  "author": "Ferdowsi",
  "authorKo": "페르도우시",
  "country": "Iran",
  "emoji": "🐎",
  "color": "#9a3a2a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 210,
  "places": [
   "Iran"
  ]
 },
 {
  "id": "journey-to-the-west",
  "title": "Journey to the West",
  "titleKo": "서유기",
  "author": "Wu Cheng’en",
  "authorKo": "오승은",
  "country": "China",
  "emoji": "🐒",
  "color": "#c08a2a",
  "cefr": "A2",
  "lexile": "약 900L",
  "words": 212,
  "places": [
   "China",
   "India"
  ]
 },
 {
  "id": "romance-of-the-three-kingdoms",
  "title": "Romance of the Three Kingdoms",
  "titleKo": "삼국지: 도원결의와 삼고초려",
  "author": "Luo Guanzhong",
  "authorKo": "나관중",
  "country": "China",
  "emoji": "🍑",
  "color": "#8a2a3a",
  "cefr": "A2",
  "lexile": "약 950L",
  "words": 225,
  "places": [
   "China"
  ]
 },
 {
  "id": "the-boy-in-the-striped-pyjamas",
  "title": "The Boy in the Striped Pyjamas",
  "titleKo": "줄무늬 파자마를 입은 소년",
  "author": "John Boyne",
  "authorKo": "존 보인",
  "country": "Ireland",
  "emoji": "🧒",
  "color": "#4a5a6a",
  "cefr": "B1",
  "lexile": "약 1080L",
  "words": 252,
  "places": [
   "Ireland",
   "Germany",
   "Poland"
  ]
 },
 {
  "id": "the-book-thief",
  "title": "The Book Thief",
  "titleKo": "책도둑",
  "author": "Markus Zusak",
  "authorKo": "마커스 주삭",
  "country": "Australia",
  "emoji": "📕",
  "color": "#5a3a2a",
  "cefr": "B1",
  "lexile": "약 730L",
  "words": 250,
  "places": [
   "Australia",
   "Germany"
  ]
 },
 {
  "id": "all-quiet-on-the-western-front",
  "title": "All Quiet on the Western Front",
  "titleKo": "서부 전선 이상 없다",
  "author": "Erich Maria Remarque",
  "authorKo": "에리히 마리아 레마르크",
  "country": "Germany",
  "emoji": "🪖",
  "color": "#5a5a3a",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 257,
  "places": [
   "Germany",
   "France"
  ]
 },
 {
  "id": "uncle-toms-cabin",
  "title": "Uncle Tom’s Cabin",
  "titleKo": "톰 아저씨의 오두막",
  "author": "Harriet Beecher Stowe",
  "authorKo": "해리엇 비처 스토",
  "country": "United States",
  "emoji": "🛖",
  "color": "#6a4a2a",
  "cefr": "B1",
  "lexile": "약 1070L",
  "words": 251,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "persepolis",
  "title": "Persepolis",
  "titleKo": "페르세폴리스",
  "author": "Marjane Satrapi",
  "authorKo": "마르잔 사트라피",
  "country": "Iran",
  "emoji": "🧕",
  "color": "#2a2a2a",
  "cefr": "B1",
  "lexile": "약 380L",
  "words": 250,
  "places": [
   "Iran",
   "Austria"
  ]
 },
 {
  "id": "the-good-earth",
  "title": "The Good Earth",
  "titleKo": "대지",
  "author": "Pearl S. Buck",
  "authorKo": "펄 S. 벅",
  "country": "United States",
  "emoji": "🌾",
  "color": "#7a6a3a",
  "cefr": "B1",
  "lexile": "약 1030L",
  "words": 252,
  "places": [
   "United States",
   "China"
  ]
 },
 {
  "id": "the-monkeys-paw",
  "title": "The Monkey’s Paw",
  "titleKo": "원숭이 손",
  "author": "W. W. Jacobs",
  "authorKo": "W. W. 제이콥스",
  "country": "United Kingdom",
  "emoji": "🐾",
  "color": "#4a3a2a",
  "cefr": "A2",
  "lexile": "약 870L",
  "words": 195,
  "places": [
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "of-mice-and-men",
  "title": "Of Mice and Men",
  "titleKo": "생쥐와 인간",
  "author": "John Steinbeck",
  "authorKo": "존 스타인벡",
  "country": "United States",
  "emoji": "🐇",
  "color": "#7a6a4a",
  "cefr": "B1",
  "lexile": "약 630L",
  "words": 256,
  "places": [
   "United States"
  ]
 },
 {
  "id": "and-then-there-were-none",
  "title": "And Then There Were None",
  "titleKo": "그리고 아무도 없었다",
  "author": "Agatha Christie",
  "authorKo": "애거사 크리스티",
  "country": "United Kingdom",
  "emoji": "🏝️",
  "color": "#2a3a4a",
  "cefr": "B1",
  "lexile": "약 510L",
  "words": 252,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-murder-of-roger-ackroyd",
  "title": "The Murder of Roger Ackroyd",
  "titleKo": "애크로이드 살인 사건",
  "author": "Agatha Christie",
  "authorKo": "애거사 크리스티",
  "country": "United Kingdom",
  "emoji": "🕵️",
  "color": "#4a3a3a",
  "cefr": "B1",
  "lexile": "약 870L",
  "words": 250,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "rebecca",
  "title": "Rebecca",
  "titleKo": "레베카",
  "author": "Daphne du Maurier",
  "authorKo": "대프니 듀 모리에",
  "country": "United Kingdom",
  "emoji": "🏰",
  "color": "#3a2a3a",
  "cefr": "B1",
  "lexile": "약 880L",
  "words": 255,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-tell-tale-heart",
  "title": "The Tell-Tale Heart",
  "titleKo": "고자질하는 심장",
  "author": "Edgar Allan Poe",
  "authorKo": "에드거 앨런 포",
  "country": "United States",
  "emoji": "🫀",
  "color": "#5a1a1a",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 266,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-lottery",
  "title": "The Lottery",
  "titleKo": "제비뽑기",
  "author": "Shirley Jackson",
  "authorKo": "셜리 잭슨",
  "country": "United States",
  "emoji": "📦",
  "color": "#4a4a3a",
  "cefr": "B1",
  "lexile": "약 1010L",
  "words": 251,
  "places": [
   "United States"
  ]
 },
 {
  "id": "lamb-to-the-slaughter",
  "title": "Lamb to the Slaughter",
  "titleKo": "도살장으로 가는 어린 양",
  "author": "Roald Dahl",
  "authorKo": "로알드 달",
  "country": "United Kingdom",
  "emoji": "🍖",
  "color": "#6a3a3a",
  "cefr": "B1",
  "lexile": "약 810L",
  "words": 251,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-most-dangerous-game",
  "title": "The Most Dangerous Game",
  "titleKo": "가장 위험한 게임",
  "author": "Richard Connell",
  "authorKo": "리처드 코넬",
  "country": "United States",
  "emoji": "🏹",
  "color": "#3a5a3a",
  "cefr": "B1",
  "lexile": "약 1080L",
  "words": 251,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-ones-who-walk-away-from-omelas",
  "title": "The Ones Who Walk Away from Omelas",
  "titleKo": "오멜라스를 떠나는 사람들",
  "author": "Ursula K. Le Guin",
  "authorKo": "어슐러 K. 르 귄",
  "country": "United States",
  "emoji": "🚶",
  "color": "#5a6a8a",
  "cefr": "B1",
  "lexile": "약 1100L",
  "words": 252,
  "places": [
   "United States"
  ]
 },
 {
  "id": "sophies-world",
  "title": "Sophie’s World",
  "titleKo": "소피의 세계",
  "author": "Jostein Gaarder",
  "authorKo": "요슈타인 가아더",
  "country": "Norway",
  "emoji": "🤔",
  "color": "#3a6a8a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 252,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "a-monster-calls",
  "title": "A Monster Calls",
  "titleKo": "몬스터 콜",
  "author": "Patrick Ness",
  "authorKo": "패트릭 네스",
  "country": "United Kingdom",
  "emoji": "🌳",
  "color": "#2a4a3a",
  "cefr": "B1",
  "lexile": "약 730L",
  "words": 250,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "life-of-pi",
  "title": "Life of Pi",
  "titleKo": "파이 이야기",
  "author": "Yann Martel",
  "authorKo": "얀 마텔",
  "country": "Canada",
  "emoji": "🐅",
  "color": "#2a6a8a",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 256,
  "places": [
   "Canada",
   "India",
   "Mexico"
  ]
 },
 {
  "id": "the-picture-of-dorian-gray",
  "title": "The Picture of Dorian Gray",
  "titleKo": "도리언 그레이의 초상",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🖼️",
  "color": "#4a2a4a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 264,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-death-of-ivan-ilyich",
  "title": "The Death of Ivan Ilyich",
  "titleKo": "이반 일리치의 죽음",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "🕯️",
  "color": "#4a4a4a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 261,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "strait-is-the-gate",
  "title": "Strait Is the Gate",
  "titleKo": "좁은 문",
  "author": "André Gide",
  "authorKo": "앙드레 지드",
  "country": "France",
  "emoji": "🚪",
  "color": "#5a6a5a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 252,
  "places": [
   "France"
  ]
 },
 {
  "id": "araby",
  "title": "Araby",
  "titleKo": "애러비",
  "author": "James Joyce",
  "authorKo": "제임스 조이스",
  "country": "Ireland",
  "emoji": "🏮",
  "color": "#3a4a5a",
  "cefr": "B1",
  "lexile": "약 1000L",
  "words": 257,
  "places": [
   "Ireland"
  ]
 },
 {
  "id": "chess-story",
  "title": "Chess Story",
  "titleKo": "체스 이야기",
  "author": "Stefan Zweig",
  "authorKo": "슈테판 츠바이크",
  "country": "Austria",
  "emoji": "♟️",
  "color": "#2a2a3a",
  "cefr": "B1",
  "lexile": "약 1100L",
  "words": 258,
  "places": [
   "Austria",
   "Argentina"
  ]
 },
 {
  "id": "young-goodman-brown",
  "title": "Young Goodman Brown",
  "titleKo": "젊은 굿맨 브라운",
  "author": "Nathaniel Hawthorne",
  "authorKo": "너새니얼 호손",
  "country": "United States",
  "emoji": "🌲",
  "color": "#2a3a2a",
  "cefr": "B1",
  "lexile": "약 1050L",
  "words": 261,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-fall-of-the-house-of-usher",
  "title": "The Fall of the House of Usher",
  "titleKo": "어셔가의 몰락",
  "author": "Edgar Allan Poe",
  "authorKo": "에드거 앨런 포",
  "country": "United States",
  "emoji": "🏚️",
  "color": "#2a2a2a",
  "cefr": "B1",
  "lexile": "약 1180L",
  "words": 263,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-little-prince-b2",
  "title": "The Little Prince (B2)",
  "titleKo": "어린 왕자 (B2)",
  "author": "Antoine de Saint-Exupéry",
  "authorKo": "앙투안 드 생텍쥐페리",
  "country": "France",
  "emoji": "🌹",
  "color": "#c4882b",
  "cefr": "B2",
  "lexile": "약 1000L",
  "words": 358,
  "places": [
   "France"
  ]
 },
 {
  "id": "animal-farm-b2",
  "title": "Animal Farm (B2)",
  "titleKo": "동물농장 (B2)",
  "author": "George Orwell",
  "authorKo": "조지 오웰",
  "country": "United Kingdom",
  "emoji": "🐖",
  "color": "#8a4a3a",
  "cefr": "B2",
  "lexile": "약 1170L",
  "words": 354,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-old-man-and-the-sea-b2",
  "title": "The Old Man and the Sea (B2)",
  "titleKo": "노인과 바다 (B2)",
  "author": "Ernest Hemingway",
  "authorKo": "어니스트 헤밍웨이",
  "country": "United States",
  "emoji": "🎣",
  "color": "#2a6a8a",
  "cefr": "B2",
  "lexile": "약 940L",
  "words": 358,
  "places": [
   "United States",
   "Cuba"
  ]
 },
 {
  "id": "demian-b2",
  "title": "Demian (B2)",
  "titleKo": "데미안 (B2)",
  "author": "Hermann Hesse",
  "authorKo": "헤르만 헤세",
  "country": "Germany",
  "emoji": "🥚",
  "color": "#3a4a6a",
  "cefr": "B2",
  "lexile": "약 1050L",
  "words": 355,
  "places": [
   "Germany",
   "Switzerland"
  ]
 },
 {
  "id": "the-great-gatsby-b2",
  "title": "The Great Gatsby (B2)",
  "titleKo": "위대한 개츠비 (B2)",
  "author": "F. Scott Fitzgerald",
  "authorKo": "F. 스콧 피츠제럴드",
  "country": "United States",
  "emoji": "💚",
  "color": "#2a5a4a",
  "cefr": "B2",
  "lexile": "약 1070L",
  "words": 354,
  "places": [
   "United States"
  ]
 },
 {
  "id": "alice-in-wonderland-b2",
  "title": "Alice’s Adventures in Wonderland (B2)",
  "titleKo": "이상한 나라의 앨리스 (B2)",
  "author": "Lewis Carroll",
  "authorKo": "루이스 캐럴",
  "country": "United Kingdom",
  "emoji": "🐇",
  "color": "#5a7ab0",
  "cefr": "B2",
  "lexile": "약 1090L",
  "words": 353,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "dr-jekyll-and-mr-hyde-b2",
  "title": "Dr Jekyll and Mr Hyde (B2)",
  "titleKo": "지킬 박사와 하이드 (B2)",
  "author": "Robert Louis Stevenson",
  "authorKo": "로버트 루이스 스티븐슨",
  "country": "United Kingdom",
  "emoji": "🧪",
  "color": "#3f5a4b",
  "cefr": "B2",
  "lexile": "약 1120L",
  "words": 356,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "a-christmas-carol-b2",
  "title": "A Christmas Carol (B2)",
  "titleKo": "크리스마스 캐럴 (B2)",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🎄",
  "color": "#7a2a2a",
  "cefr": "B2",
  "lexile": "약 1080L",
  "words": 359,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "nineteen-eighty-four-b2",
  "title": "Nineteen Eighty-Four (B2)",
  "titleKo": "1984 (B2)",
  "author": "George Orwell",
  "authorKo": "조지 오웰",
  "country": "United Kingdom",
  "emoji": "👁️",
  "color": "#3a3a3a",
  "cefr": "B2",
  "lexile": "약 1090L",
  "words": 358,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "frankenstein-b2",
  "title": "Frankenstein (B2)",
  "titleKo": "프랑켄슈타인 (B2)",
  "author": "Mary Shelley",
  "authorKo": "메리 셸리",
  "country": "United Kingdom",
  "emoji": "⚡",
  "color": "#3a4a3a",
  "cefr": "B2",
  "lexile": "약 1170L",
  "words": 353,
  "places": [
   "United Kingdom",
   "Switzerland"
  ]
 },
 {
  "id": "les-miserables-b2",
  "title": "Les Misérables (B2)",
  "titleKo": "레 미제라블 (B2)",
  "author": "Victor Hugo",
  "authorKo": "빅토르 위고",
  "country": "France",
  "emoji": "🕯️",
  "color": "#4a3a5a",
  "cefr": "B2",
  "lexile": "약 1150L",
  "words": 370,
  "places": [
   "France"
  ]
 },
 {
  "id": "jane-eyre-b2",
  "title": "Jane Eyre (B2)",
  "titleKo": "제인 에어 (B2)",
  "author": "Charlotte Brontë",
  "authorKo": "샬럿 브론테",
  "country": "United Kingdom",
  "emoji": "🕊️",
  "color": "#5a4a6a",
  "cefr": "B2",
  "lexile": "약 1110L",
  "words": 368,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "to-kill-a-mockingbird-b2",
  "title": "To Kill a Mockingbird (B2)",
  "titleKo": "앵무새 죽이기 (B2)",
  "author": "Harper Lee",
  "authorKo": "하퍼 리",
  "country": "United States",
  "emoji": "🐦",
  "color": "#6a5a3a",
  "cefr": "B2",
  "lexile": "약 1040L",
  "words": 373,
  "places": [
   "United States"
  ]
 },
 {
  "id": "pride-and-prejudice-b2",
  "title": "Pride and Prejudice (B2)",
  "titleKo": "오만과 편견 (B2)",
  "author": "Jane Austen",
  "authorKo": "제인 오스틴",
  "country": "United Kingdom",
  "emoji": "💌",
  "color": "#8a5a6a",
  "cefr": "B2",
  "lexile": "약 1100L",
  "words": 357,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-metamorphosis-b2",
  "title": "The Metamorphosis (B2)",
  "titleKo": "변신 (B2)",
  "author": "Franz Kafka",
  "authorKo": "프란츠 카프카",
  "country": "Czechia",
  "emoji": "🪲",
  "color": "#4a4a3a",
  "cefr": "B2",
  "lexile": "약 1060L",
  "words": 370,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "great-expectations-b2",
  "title": "Great Expectations (B2)",
  "titleKo": "위대한 유산 (B2)",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🎩",
  "color": "#4a5a6a",
  "cefr": "B2",
  "lexile": "약 1120L",
  "words": 384,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "wuthering-heights-b2",
  "title": "Wuthering Heights (B2)",
  "titleKo": "폭풍의 언덕 (B2)",
  "author": "Emily Brontë",
  "authorKo": "에밀리 브론테",
  "country": "United Kingdom",
  "emoji": "🌫️",
  "color": "#4a5058",
  "cefr": "B2",
  "lexile": "약 1100L",
  "words": 359,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "oliver-twist-b2",
  "title": "Oliver Twist (B2)",
  "titleKo": "올리버 트위스트 (B2)",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🥣",
  "color": "#6a5a4a",
  "cefr": "B2",
  "lexile": "약 1080L",
  "words": 380,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-count-of-monte-cristo-b2",
  "title": "The Count of Monte Cristo (B2)",
  "titleKo": "몬테크리스토 백작 (B2)",
  "author": "Alexandre Dumas",
  "authorKo": "알렉상드르 뒤마",
  "country": "France",
  "emoji": "🗝️",
  "color": "#3a4a6a",
  "cefr": "B2",
  "lexile": "약 1110L",
  "words": 385,
  "places": [
   "France"
  ]
 },
 {
  "id": "hamlet-b2",
  "title": "Hamlet (B2)",
  "titleKo": "햄릿 (B2)",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "💀",
  "color": "#3a3a4a",
  "cefr": "B2",
  "lexile": "약 1120L",
  "words": 384,
  "places": [
   "United Kingdom",
   "Denmark"
  ]
 },
 {
  "id": "biscuit",
  "title": "Biscuit",
  "titleKo": "비스킷",
  "author": "Alyssa Satin Capucilli",
  "authorKo": "앨리사 사틴 카푸칠리",
  "country": "United States",
  "emoji": "🐶",
  "color": "#d9a441",
  "cefr": "A0",
  "lexile": "약 150L",
  "words": 72,
  "places": [
   "United States"
  ]
 },
 {
  "id": "biscuit-finds-a-friend",
  "title": "Biscuit Finds a Friend",
  "titleKo": "비스킷, 친구를 찾았어요",
  "author": "Alyssa Satin Capucilli",
  "authorKo": "앨리사 사틴 카푸칠리",
  "country": "United States",
  "emoji": "🦆",
  "color": "#e0b34a",
  "cefr": "A0",
  "lexile": "약 190L",
  "words": 82,
  "places": [
   "United States"
  ]
 },
 {
  "id": "bathtime-for-biscuit",
  "title": "Bathtime for Biscuit",
  "titleKo": "비스킷, 목욕할 시간이야",
  "author": "Alyssa Satin Capucilli",
  "authorKo": "앨리사 사틴 카푸칠리",
  "country": "United States",
  "emoji": "🛁",
  "color": "#5ba4cf",
  "cefr": "A0",
  "lexile": "약 170L",
  "words": 82,
  "places": [
   "United States"
  ]
 },
 {
  "id": "eat-your-peas-louise",
  "title": "Eat Your Peas, Louise!",
  "titleKo": "완두콩 먹어, 루이스!",
  "author": "Pegeen Snow",
  "authorKo": "피전 스노",
  "country": "United States",
  "emoji": "🫛",
  "color": "#6aa84f",
  "cefr": "A0",
  "lexile": "약 150L",
  "words": 90,
  "places": [
   "United States"
  ]
 },
 {
  "id": "danny-and-the-dinosaur",
  "title": "Danny and the Dinosaur",
  "titleKo": "대니와 공룡",
  "author": "Syd Hoff",
  "authorKo": "시드 호프",
  "country": "United States",
  "emoji": "🦕",
  "color": "#5f9e6e",
  "cefr": "A1",
  "lexile": "약 250L",
  "words": 153,
  "places": [
   "United States"
  ]
 },
 {
  "id": "little-bear",
  "title": "Little Bear",
  "titleKo": "꼬마 곰",
  "author": "Else Holmelund Minarik",
  "authorKo": "엘세 홀메룬 미나릭",
  "country": "United States",
  "emoji": "🐻",
  "color": "#8b6b4a",
  "cefr": "A1",
  "lexile": "약 370L",
  "words": 157,
  "places": [
   "United States"
  ]
 },
 {
  "id": "father-bear-comes-home",
  "title": "Father Bear Comes Home",
  "titleKo": "아빠 곰이 돌아왔어요",
  "author": "Else Holmelund Minarik",
  "authorKo": "엘세 홀메룬 미나릭",
  "country": "United States",
  "emoji": "🎣",
  "color": "#6b5a3e",
  "cefr": "A1",
  "lexile": "약 320L",
  "words": 120,
  "places": [
   "United States"
  ]
 },
 {
  "id": "amelia-bedelia",
  "title": "Amelia Bedelia",
  "titleKo": "아멜리아 베델리아",
  "author": "Peggy Parish",
  "authorKo": "페기 패리시",
  "country": "United States",
  "emoji": "🥧",
  "color": "#c0504d",
  "cefr": "A1",
  "lexile": "약 140L",
  "words": 153,
  "places": [
   "United States"
  ]
 },
 {
  "id": "fancy-nancy-and-the-boy-from-paris",
  "title": "Fancy Nancy and the Boy from Paris",
  "titleKo": "팬시 낸시와 파리에서 온 소년",
  "author": "Jane O'Connor",
  "authorKo": "제인 오코너",
  "country": "United States",
  "emoji": "🗼",
  "color": "#c27ba0",
  "cefr": "A1",
  "lexile": "약 380L",
  "words": 140,
  "places": [
   "United States"
  ]
 },
 {
  "id": "ruby-bridges-through-my-eyes",
  "title": "Through My Eyes: Ruby Bridges",
  "titleKo": "루비 브리지스: 내 눈으로 본 이야기",
  "author": "Ruby Bridges",
  "authorKo": "루비 브리지스",
  "country": "United States",
  "emoji": "🎒",
  "color": "#4a6fa5",
  "cefr": "A1",
  "lexile": "약 860L",
  "words": 140,
  "places": [
   "United States"
  ]
 },
 {
  "id": "pete-at-the-beach",
  "title": "Pete the Cat: Pete at the Beach",
  "titleKo": "피트 더 캣: 바닷가에 간 피트",
  "author": "James Dean",
  "authorKo": "제임스 딘",
  "country": "United States",
  "emoji": "🏄",
  "color": "#3d7ab8",
  "cefr": "A0",
  "lexile": "약 200L",
  "words": 96,
  "places": [
   "United States"
  ]
 },
 {
  "id": "mia-and-the-too-big-tutu",
  "title": "Mia and the Too Big Tutu",
  "titleKo": "미아와 너무 큰 발레 치마",
  "author": "Robin Farley",
  "authorKo": "로빈 팔리",
  "country": "United States",
  "emoji": "🩰",
  "color": "#e48fb0",
  "cefr": "A0",
  "lexile": "약 240L",
  "words": 87,
  "places": [
   "United States"
  ]
 },
 {
  "id": "splat-the-cat-sings-flat",
  "title": "Splat the Cat Sings Flat",
  "titleKo": "스플랫, 노래 부르기는 어려워",
  "author": "Chris Strathearn",
  "authorKo": "크리스 스트래선",
  "country": "United States",
  "emoji": "🎤",
  "color": "#4a4a6a",
  "cefr": "A0",
  "lexile": "약 430L",
  "words": 87,
  "places": [
   "United States"
  ]
 },
 {
  "id": "biscuit-goes-to-school",
  "title": "Biscuit Goes to School",
  "titleKo": "비스킷, 학교에 가요",
  "author": "Alyssa Satin Capucilli",
  "authorKo": "앨리사 사틴 카푸칠리",
  "country": "United States",
  "emoji": "🏫",
  "color": "#e3b04b",
  "cefr": "A0",
  "lexile": "약 170L",
  "words": 74,
  "places": [
   "United States"
  ]
 },
 {
  "id": "messy-bessey",
  "title": "Messy Bessey",
  "titleKo": "엉망진창 베시",
  "author": "Patricia and Fredrick McKissack",
  "authorKo": "퍼트리샤·프레드릭 매키색",
  "country": "United States",
  "emoji": "🧹",
  "color": "#c9822f",
  "cefr": "A0",
  "lexile": "약 200L",
  "words": 76,
  "places": [
   "United States"
  ]
 },
 {
  "id": "amelia-bedelia-makes-a-friend",
  "title": "Amelia Bedelia Makes a Friend",
  "titleKo": "아멜리아 베델리아, 친구를 사귀어요",
  "author": "Herman Parish",
  "authorKo": "허먼 패리시",
  "country": "United States",
  "emoji": "🏡",
  "color": "#c0504d",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 81,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-steadfast-tin-soldier",
  "title": "The Steadfast Tin Soldier",
  "titleKo": "꿋꿋한 주석 병정",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "💂",
  "color": "#b03a3a",
  "cefr": "A1",
  "lexile": "약 680L",
  "words": 159,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "urashima-taro",
  "title": "Urashima Taro",
  "titleKo": "우라시마 타로",
  "author": "Japanese Folktale",
  "authorKo": "일본 옛이야기",
  "country": "Japan",
  "emoji": "🐢",
  "color": "#2e7d8c",
  "cefr": "A1",
  "lexile": "약 560L",
  "words": 146,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-pied-piper-of-hamelin",
  "title": "The Pied Piper of Hamelin",
  "titleKo": "하멜른의 피리 부는 사나이",
  "author": "German Legend",
  "authorKo": "독일 전설",
  "country": "Germany",
  "emoji": "🪈",
  "color": "#8a5a2b",
  "cefr": "A1",
  "lexile": "약 620L",
  "words": 153,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-canterville-ghost",
  "title": "The Canterville Ghost",
  "titleKo": "캔터빌의 유령",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "United Kingdom",
  "emoji": "👻",
  "color": "#5b5f7a",
  "cefr": "A2",
  "lexile": "약 1040L",
  "words": 194,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "exam-practice-1",
  "title": "Exam Practice 1: Everyday Life",
  "titleKo": "수능 유형 맛보기 1: 일상생활",
  "author": "MY Reading Passport",
  "authorKo": "MY 리딩 패스포트",
  "country": "South Korea",
  "emoji": "📝",
  "color": "#3b6ea5",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 188,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "exam-practice-2",
  "title": "Exam Practice 2: Science and Society",
  "titleKo": "수능 유형 맛보기 2: 과학과 사회",
  "author": "MY Reading Passport",
  "authorKo": "MY 리딩 패스포트",
  "country": "South Korea",
  "emoji": "📝",
  "color": "#2f5d50",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 281,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-red-headed-league",
  "title": "The Red-Headed League",
  "titleKo": "빨간 머리 연맹",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코넌 도일",
  "country": "United Kingdom",
  "emoji": "🔍",
  "color": "#a0452c",
  "cefr": "B1",
  "lexile": "약 1070L",
  "words": 265,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "momotaro-the-peach-boy",
  "title": "Momotaro, the Peach Boy",
  "titleKo": "모모타로",
  "author": "Japanese Folktale",
  "authorKo": "일본 민담",
  "country": "Japan",
  "emoji": "🍑",
  "color": "#ffb6c1",
  "cefr": "A0",
  "lexile": "약 450L",
  "words": 91,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-golden-goose",
  "title": "The Golden Goose",
  "titleKo": "황금 거위",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🪿",
  "color": "#ffd700",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 89,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-princess-and-the-pea",
  "title": "The Princess and the Pea",
  "titleKo": "공주와 완두콩",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🫛",
  "color": "#8fbc8f",
  "cefr": "A0",
  "lexile": "약 300L",
  "words": 87,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "rumpelstiltskin",
  "title": "Rumpelstiltskin",
  "titleKo": "룸펠슈틸츠헨",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🧵",
  "color": "#d2b48c",
  "cefr": "A1",
  "lexile": "약 520L",
  "words": 132,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-brave-little-tailor",
  "title": "The Brave Little Tailor",
  "titleKo": "용감한 꼬마 재봉사",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "✂️",
  "color": "#b0c4de",
  "cefr": "A1",
  "lexile": "약 550L",
  "words": 131,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-frog-prince",
  "title": "The Frog Prince",
  "titleKo": "개구리 왕자",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🐸",
  "color": "#3cb371",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 142,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-magic-paintbrush",
  "title": "The Magic Paintbrush",
  "titleKo": "마술 붓",
  "author": "Chinese Folktale",
  "authorKo": "중국 민담",
  "country": "China",
  "emoji": "🖌️",
  "color": "#e23d28",
  "cefr": "A1",
  "lexile": "약 600L",
  "words": 139,
  "places": [
   "China"
  ]
 },
 {
  "id": "the-twelve-dancing-princesses",
  "title": "The Twelve Dancing Princesses",
  "titleKo": "춤추는 열두 공주",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🩰",
  "color": "#dda0dd",
  "cefr": "A1",
  "lexile": "약 580L",
  "words": 124,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "kidnapped",
  "title": "Kidnapped",
  "titleKo": "납치",
  "author": "Robert Louis Stevenson",
  "authorKo": "로버트 루이스 스티븐슨",
  "country": "United Kingdom",
  "emoji": "⛵",
  "color": "#708090",
  "cefr": "A2",
  "lexile": "약 800L",
  "words": 193,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-swiss-family-robinson",
  "title": "The Swiss Family Robinson",
  "titleKo": "스위스 가족 로빈슨",
  "author": "Johann David Wyss",
  "authorKo": "요한 다비드 비스",
  "country": "Switzerland",
  "emoji": "🌴",
  "color": "#228b22",
  "cefr": "A2",
  "lexile": "약 850L",
  "words": 195,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "the-tale-of-the-bamboo-cutter",
  "title": "The Tale of the Bamboo Cutter",
  "titleKo": "대나무꾼 이야기 (카구야 공주)",
  "author": "Japanese Folktale",
  "authorKo": "일본 민담",
  "country": "Japan",
  "emoji": "🎋",
  "color": "#98fb98",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 195,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-three-musketeers",
  "title": "The Three Musketeers",
  "titleKo": "삼총사",
  "author": "Alexandre Dumas",
  "authorKo": "알렉상드르 뒤마",
  "country": "France",
  "emoji": "⚔️",
  "color": "#4169e1",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 193,
  "places": [
   "France",
   "United Kingdom"
  ]
 },
 {
  "id": "the-prisoner-of-zenda",
  "title": "The Prisoner of Zenda",
  "titleKo": "젠다성의 포로",
  "author": "Anthony Hope",
  "authorKo": "앤서니 호프",
  "country": "United Kingdom",
  "emoji": "🏰",
  "color": "#800000",
  "cefr": "B1",
  "lexile": "약 900L",
  "words": 297,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-scarlet-pimpernel",
  "title": "The Scarlet Pimpernel",
  "titleKo": "스칼렛 핌퍼넬",
  "author": "Baroness Orczy",
  "authorKo": "오르치 남작부인",
  "country": "France",
  "emoji": "🌺",
  "color": "#ff2400",
  "cefr": "B1",
  "lexile": "약 950L",
  "words": 277,
  "places": [
   "France",
   "United Kingdom"
  ]
 },
 {
  "id": "emma",
  "title": "Emma",
  "titleKo": "에마",
  "author": "Jane Austen",
  "authorKo": "제인 오스틴",
  "country": "United Kingdom",
  "emoji": "☕",
  "color": "#ffb6c1",
  "cefr": "B2",
  "lexile": "약 1050L",
  "words": 455,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-fisherman-and-his-wife",
  "title": "The Fisherman and His Wife",
  "titleKo": "어부와 아내",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🐟",
  "color": "#2f6f8f",
  "cefr": "A1",
  "lexile": "약 640L",
  "words": 174,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-blind-men-and-the-elephant",
  "title": "The Blind Men and the Elephant",
  "titleKo": "시각장애인들과 코끼리",
  "author": "Indian Parable",
  "authorKo": "인도 우화",
  "country": "India",
  "emoji": "🐘",
  "color": "#4a6fa5",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 98,
  "places": [
   "India"
  ]
 },
 {
  "id": "the-tale-of-squirrel-nutkin",
  "title": "The Tale of Squirrel Nutkin",
  "titleKo": "다람쥐 넛킨 이야기",
  "author": "Beatrix Potter",
  "authorKo": "베아트릭스 포터",
  "country": "United Kingdom",
  "emoji": "🐿️",
  "color": "#d98a4c",
  "cefr": "A0",
  "lexile": "약 550L",
  "words": 105,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "nasreddin-hodja-tales",
  "title": "Nasreddin Hodja Tales",
  "titleKo": "나스레딘 호자 이야기",
  "author": "Turkish Folktale",
  "authorKo": "튀르키예 민담",
  "country": "Turkey",
  "emoji": "👳",
  "color": "#d4af37",
  "cefr": "A1",
  "lexile": "약 600L",
  "words": 151,
  "places": [
   "Turkey"
  ]
 },
 {
  "id": "the-restaurant-of-many-orders",
  "title": "The Restaurant of Many Orders",
  "titleKo": "주문 많은 음식점",
  "author": "Kenji Miyazawa",
  "authorKo": "미야자와 겐지",
  "country": "Japan",
  "emoji": "🍽️",
  "color": "#8b0000",
  "cefr": "A1",
  "lexile": "약 650L",
  "words": 166,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-weaver-girl-and-the-cowherd",
  "title": "The Weaver Girl and the Cowherd",
  "titleKo": "직녀와 견우",
  "author": "Chinese Folktale",
  "authorKo": "중국 민담",
  "country": "China",
  "emoji": "🌌",
  "color": "#191970",
  "cefr": "A1",
  "lexile": "약 600L",
  "words": 165,
  "places": [
   "China"
  ]
 },
 {
  "id": "wangaris-trees-of-peace",
  "title": "Wangari's Trees of Peace",
  "titleKo": "왕가리의 평화의 나무",
  "author": "Jeanette Winter",
  "authorKo": "자넷 윈터",
  "country": "Kenya",
  "emoji": "🌳",
  "color": "#228b22",
  "cefr": "A1",
  "lexile": "약 550L",
  "words": 122,
  "places": [
   "Kenya"
  ]
 },
 {
  "id": "from-the-apennines-to-the-andes",
  "title": "From the Apennines to the Andes",
  "titleKo": "엄마 찾아 삼만리",
  "author": "Edmondo De Amicis",
  "authorKo": "에드몬도 데 아미치스",
  "country": "Italy",
  "emoji": "🚢",
  "color": "#005b96",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 182,
  "places": [
   "Italy",
   "Argentina"
  ]
 },
 {
  "id": "hans-brinker",
  "title": "Hans Brinker, or The Silver Skates",
  "titleKo": "한스 브링커 (은스케이트)",
  "author": "Mary Mapes Dodge",
  "authorKo": "메리 메이프스 다지",
  "country": "Netherlands",
  "emoji": "⛸️",
  "color": "#c0c0c0",
  "cefr": "A2",
  "lexile": "약 780L",
  "words": 189,
  "places": [
   "Netherlands"
  ]
 },
 {
  "id": "sundiata-lion-king-of-mali",
  "title": "Sundiata, Lion King of Mali",
  "titleKo": "말리의 사자왕 순디아타",
  "author": "West African Epic",
  "authorKo": "서아프리카 서사시",
  "country": "Mali",
  "emoji": "🦁",
  "color": "#e2a76f",
  "cefr": "A2",
  "lexile": "약 700L",
  "words": 198,
  "places": [
   "Mali"
  ]
 },
 {
  "id": "the-wonderful-adventures-of-nils",
  "title": "The Wonderful Adventures of Nils",
  "titleKo": "닐스의 모험",
  "author": "Selma Lagerlöf",
  "authorKo": "셀마 라게를뢰프",
  "country": "Sweden",
  "emoji": "🪿",
  "color": "#add8e6",
  "cefr": "A2",
  "lexile": "약 820L",
  "words": 191,
  "places": [
   "Sweden"
  ]
 },
 {
  "id": "kong-yiji",
  "title": "Kong Yiji",
  "titleKo": "공을기",
  "author": "Lu Xun",
  "authorKo": "루쉰",
  "country": "China",
  "emoji": "🍷",
  "color": "#8b0000",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 293,
  "places": [
   "China"
  ]
 },
 {
  "id": "lazarillo-de-tormes",
  "title": "Lazarillo de Tormes",
  "titleKo": "라사리요 데 토르메스",
  "author": "Anonymous (Spanish)",
  "authorKo": "작자 미상 (스페인)",
  "country": "Spain",
  "emoji": "🥖",
  "color": "#c19a6b",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 251,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "the-drovers-wife",
  "title": "The Drover's Wife",
  "titleKo": "양치기 아내",
  "author": "Henry Lawson",
  "authorKo": "헨리 로슨",
  "country": "Australia",
  "emoji": "🐍",
  "color": "#cd853f",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 265,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "the-feather-pillow",
  "title": "The Feather Pillow",
  "titleKo": "깃털 베개",
  "author": "Horacio Quiroga",
  "authorKo": "오라시오 키로가",
  "country": "Uruguay",
  "emoji": "🪶",
  "color": "#f5f5dc",
  "cefr": "B1",
  "lexile": "약 880L",
  "words": 269,
  "places": [
   "Uruguay"
  ]
 },
 {
  "id": "the-lighthouse-keeper",
  "title": "The Lighthouse Keeper",
  "titleKo": "등대지기",
  "author": "Henryk Sienkiewicz",
  "authorKo": "헨리크 시엔키에비치",
  "country": "Poland",
  "emoji": "🗼",
  "color": "#4682b4",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 257,
  "places": [
   "Poland",
   "Panama"
  ]
 },
 {
  "id": "the-paul-street-boys",
  "title": "The Paul Street Boys",
  "titleKo": "파울 거리의 소년들",
  "author": "Ferenc Molnár",
  "authorKo": "페렌츠 몰나르",
  "country": "Hungary",
  "emoji": "👦",
  "color": "#8b4513",
  "cefr": "B1",
  "lexile": "약 800L",
  "words": 252,
  "places": [
   "Hungary"
  ]
 },
 {
  "id": "i-am-a-cat",
  "title": "I Am a Cat",
  "titleKo": "나는 고양이로소이다",
  "author": "Natsume Sōseki",
  "authorKo": "나쓰메 소세키",
  "country": "Japan",
  "emoji": "🐈",
  "color": "#f4a460",
  "cefr": "B2",
  "lexile": "약 900L",
  "words": 351,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "r-u-r",
  "title": "R.U.R.",
  "titleKo": "R.U.R. (로섬의 만능 로봇)",
  "author": "Karel Čapek",
  "authorKo": "카렐 차페크",
  "country": "Czechia",
  "emoji": "🤖",
  "color": "#708090",
  "cefr": "B2",
  "lexile": "약 880L",
  "words": 353,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "the-prophet",
  "title": "The Prophet",
  "titleKo": "예언자",
  "author": "Kahlil Gibran",
  "authorKo": "칼릴 지브란",
  "country": "Lebanon",
  "emoji": "⛵",
  "color": "#dda0dd",
  "cefr": "B2",
  "lexile": "약 950L",
  "words": 352,
  "places": [
   "Lebanon"
  ]
 },
 {
  "id": "kabuliwala",
  "title": "Kabuliwala",
  "titleKo": "카불리왈라",
  "author": "Rabindranath Tagore",
  "authorKo": "라빈드라나트 타고르",
  "country": "India",
  "emoji": "🍇",
  "color": "#d2b48c",
  "cefr": "A2",
  "lexile": "약 760L",
  "words": 208,
  "places": [
   "India"
  ]
 },
 {
  "id": "little-half-chick",
  "title": "Little Half-Chick",
  "titleKo": "반쪽 병아리",
  "author": "Spanish Folktale",
  "authorKo": "스페인 민담",
  "country": "Spain",
  "emoji": "🐥",
  "color": "#ffb6c1",
  "cefr": "A0",
  "lexile": "약 450L",
  "words": 104,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "the-monkey-and-the-turtle",
  "title": "The Monkey and the Turtle",
  "titleKo": "원숭이와 거북이",
  "author": "Filipino Folktale",
  "authorKo": "필리핀 민담",
  "country": "Philippines",
  "emoji": "🐒",
  "color": "#228b22",
  "cefr": "A0",
  "lexile": "약 420L",
  "words": 93,
  "places": [
   "Philippines"
  ]
 },
 {
  "id": "anansi-and-the-sky-gods-stories",
  "title": "Anansi and the Sky God's Stories",
  "titleKo": "아난시와 하늘 신의 이야기",
  "author": "Ghanaian Folktale",
  "authorKo": "가나 민담",
  "country": "Ghana",
  "emoji": "🕷️",
  "color": "#8b008b",
  "cefr": "A1",
  "lexile": "약 640L",
  "words": 167,
  "places": [
   "Ghana"
  ]
 },
 {
  "id": "malin-kundang",
  "title": "Malin Kundang",
  "titleKo": "말린 쿤당",
  "author": "Indonesian Folktale",
  "authorKo": "인도네시아 민담",
  "country": "Indonesia",
  "emoji": "⛵",
  "color": "#a0522d",
  "cefr": "A1",
  "lexile": "약 650L",
  "words": 165,
  "places": [
   "Indonesia"
  ]
 },
 {
  "id": "the-legend-of-lake-toba",
  "title": "The Legend of Lake Toba",
  "titleKo": "토바 호수의 전설",
  "author": "Indonesian Folktale",
  "authorKo": "인도네시아 민담",
  "country": "Indonesia",
  "emoji": "🐟",
  "color": "#00ced1",
  "cefr": "A1",
  "lexile": "약 620L",
  "words": 168,
  "places": [
   "Indonesia"
  ]
 },
 {
  "id": "the-legend-of-mayon-volcano",
  "title": "The Legend of Mayon Volcano",
  "titleKo": "마욘 화산의 전설",
  "author": "Filipino Folktale",
  "authorKo": "필리핀 민담",
  "country": "Philippines",
  "emoji": "🌋",
  "color": "#8b0000",
  "cefr": "A1",
  "lexile": "약 680L",
  "words": 177,
  "places": [
   "Philippines"
  ]
 },
 {
  "id": "mansa-musa-of-mali",
  "title": "Mansa Musa of Mali",
  "titleKo": "말리의 만사 무사",
  "author": "World History",
  "authorKo": "세계사",
  "country": "Mali",
  "emoji": "👑",
  "color": "#ffd700",
  "cefr": "A2",
  "lexile": "약 810L",
  "words": 191,
  "places": [
   "Mali",
   "Egypt"
  ]
 },
 {
  "id": "quetzalcoatl",
  "title": "Quetzalcoatl",
  "titleKo": "케찰코아틀",
  "author": "Aztec Myth",
  "authorKo": "아즈텍 신화",
  "country": "Mexico",
  "emoji": "🐍",
  "color": "#3cb371",
  "cefr": "A2",
  "lexile": "약 720L",
  "words": 200,
  "places": [
   "Mexico"
  ]
 },
 {
  "id": "sampo-the-magic-mill",
  "title": "Sampo, the Magic Mill (Kalevala)",
  "titleKo": "마법의 맷돌, 삼포 (칼레발라)",
  "author": "Finnish Epic",
  "authorKo": "핀란드 서사시",
  "country": "Finland",
  "emoji": "❄️",
  "color": "#add8e6",
  "cefr": "A2",
  "lexile": "약 780L",
  "words": 196,
  "places": [
   "Finland"
  ]
 },
 {
  "id": "tam-and-cam",
  "title": "Tam and Cam",
  "titleKo": "떰과 깜",
  "author": "Vietnamese Folktale",
  "authorKo": "베트남 민담",
  "country": "Vietnam",
  "emoji": "👠",
  "color": "#fffacd",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 248,
  "places": [
   "Vietnam"
  ]
 },
 {
  "id": "the-popol-vuh-the-hero-twins",
  "title": "The Popol Vuh: The Hero Twins",
  "titleKo": "포폴 부: 영웅 쌍둥이",
  "author": "Maya Epic",
  "authorKo": "마야 서사시",
  "country": "Guatemala",
  "emoji": "🌽",
  "color": "#e2a76f",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 196,
  "places": [
   "Guatemala"
  ]
 },
 {
  "id": "botchan",
  "title": "Botchan",
  "titleKo": "도련님",
  "author": "Natsume Sōseki",
  "authorKo": "나쓰메 소세키",
  "country": "Japan",
  "emoji": "🏫",
  "color": "#4682b4",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 263,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "iracema",
  "title": "Iracema",
  "titleKo": "이라세마",
  "author": "José de Alencar",
  "authorKo": "조제 지 알렝카르",
  "country": "Brazil",
  "emoji": "🌴",
  "color": "#2e8b57",
  "cefr": "B1",
  "lexile": "약 870L",
  "words": 257,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "memories-of-my-childhood",
  "title": "Memories of My Childhood",
  "titleKo": "내 어린 시절의 추억",
  "author": "Ion Creangă",
  "authorKo": "이온 크레앙가",
  "country": "Romania",
  "emoji": "🍒",
  "color": "#e9967a",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 257,
  "places": [
   "Romania"
  ]
 },
 {
  "id": "the-alienist",
  "title": "The Alienist",
  "titleKo": "정신과 의사",
  "author": "Machado de Assis",
  "authorKo": "마샤두 지 아시스",
  "country": "Brazil",
  "emoji": "🧠",
  "color": "#483d8b",
  "cefr": "B1",
  "lexile": "약 890L",
  "words": 264,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "the-madman",
  "title": "The Madman",
  "titleKo": "광인",
  "author": "Kahlil Gibran",
  "authorKo": "칼릴 지브란",
  "country": "Lebanon",
  "emoji": "🎭",
  "color": "#800080",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 273,
  "places": [
   "Lebanon"
  ]
 },
 {
  "id": "the-painted-skin",
  "title": "The Painted Skin",
  "titleKo": "화피",
  "author": "Pu Songling",
  "authorKo": "포송령",
  "country": "China",
  "emoji": "👹",
  "color": "#8b0000",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 257,
  "places": [
   "China"
  ]
 },
 {
  "id": "martin-fierro",
  "title": "Martín Fierro",
  "titleKo": "마르틴 피에로",
  "author": "José Hernández",
  "authorKo": "호세 에르난데스",
  "country": "Argentina",
  "emoji": "🎸",
  "color": "#8b4513",
  "cefr": "B2",
  "lexile": "약 900L",
  "words": 350,
  "places": [
   "Argentina"
  ]
 },
 {
  "id": "mhudi",
  "title": "Mhudi",
  "titleKo": "무디",
  "author": "Sol Plaatje",
  "authorKo": "솔 플라제",
  "country": "South Africa",
  "emoji": "🦁",
  "color": "#cd5c5c",
  "cefr": "B2",
  "lexile": "약 950L",
  "words": 350,
  "places": [
   "South Africa"
  ]
 },
 {
  "id": "under-the-yoke",
  "title": "Under the Yoke",
  "titleKo": "멍에 아래서",
  "author": "Ivan Vazov",
  "authorKo": "이반 바조프",
  "country": "Bulgaria",
  "emoji": "⚔️",
  "color": "#800000",
  "cefr": "B2",
  "lexile": "약 920L",
  "words": 352,
  "places": [
   "Bulgaria"
  ]
 },
 {
  "id": "the-runaway-pancake",
  "title": "The Runaway Pancake",
  "titleKo": "도망친 팬케이크",
  "author": "Norwegian Folktale",
  "authorKo": "노르웨이 민담",
  "country": "Norway",
  "emoji": "🥞",
  "color": "#f4a460",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 107,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "why-the-sun-and-moon-live-in-the-sky",
  "title": "Why the Sun and Moon Live in the Sky",
  "titleKo": "해와 달이 하늘에 사는 이유",
  "author": "Nigerian Folktale",
  "authorKo": "나이지리아 민담",
  "country": "Nigeria",
  "emoji": "🌞",
  "color": "#87ceeb",
  "cefr": "A0",
  "lexile": "약 480L",
  "words": 86,
  "places": [
   "Nigeria"
  ]
 },
 {
  "id": "thanh-giong",
  "title": "Thanh Giong, the Heavenly Boy",
  "titleKo": "하늘이 보낸 소년, 탄 종",
  "author": "Vietnamese Folktale",
  "authorKo": "베트남 민담",
  "country": "Vietnam",
  "emoji": "🐎",
  "color": "#ff4500",
  "cefr": "A1",
  "lexile": "약 670L",
  "words": 154,
  "places": [
   "Vietnam"
  ]
 },
 {
  "id": "the-legend-of-el-dorado",
  "title": "The Legend of El Dorado",
  "titleKo": "엘도라도의 전설",
  "author": "Muisca Legend",
  "authorKo": "무이스카 전설",
  "country": "Colombia",
  "emoji": "🪙",
  "color": "#ffd700",
  "cefr": "A1",
  "lexile": "약 650L",
  "words": 163,
  "places": [
   "Colombia"
  ]
 },
 {
  "id": "the-wawel-dragon",
  "title": "The Wawel Dragon",
  "titleKo": "바벨의 용",
  "author": "Polish Legend",
  "authorKo": "폴란드 전설",
  "country": "Poland",
  "emoji": "🐉",
  "color": "#8b0000",
  "cefr": "A1",
  "lexile": "약 630L",
  "words": 156,
  "places": [
   "Poland"
  ]
 },
 {
  "id": "the-wonder-stag",
  "title": "The Wonder Stag",
  "titleKo": "신비한 사슴",
  "author": "Hungarian Legend",
  "authorKo": "헝가리 전설",
  "country": "Hungary",
  "emoji": "🦌",
  "color": "#556b2f",
  "cefr": "A1",
  "lexile": "약 610L",
  "words": 156,
  "places": [
   "Hungary"
  ]
 },
 {
  "id": "east-of-the-sun-and-west-of-the-moon",
  "title": "East of the Sun and West of the Moon",
  "titleKo": "해의 동쪽, 달의 서쪽",
  "author": "Norwegian Folktale",
  "authorKo": "노르웨이 민담",
  "country": "Norway",
  "emoji": "🐻",
  "color": "#add8e6",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 210,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "pan-twardowski",
  "title": "Pan Twardowski",
  "titleKo": "판 트바르도프스키",
  "author": "Polish Legend",
  "authorKo": "폴란드 전설",
  "country": "Poland",
  "emoji": "🌙",
  "color": "#4b0082",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 206,
  "places": [
   "Poland"
  ]
 },
 {
  "id": "sangkuriang",
  "title": "Sangkuriang",
  "titleKo": "상쿠리앙",
  "author": "Indonesian Folktale",
  "authorKo": "인도네시아 민담",
  "country": "Indonesia",
  "emoji": "🛶",
  "color": "#8b4513",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 211,
  "places": [
   "Indonesia"
  ]
 },
 {
  "id": "william-tell",
  "title": "William Tell",
  "titleKo": "빌헬름 텔",
  "author": "Friedrich Schiller",
  "authorKo": "프리드리히 실러",
  "country": "Switzerland",
  "emoji": "🏹",
  "color": "#2e8b57",
  "cefr": "A2",
  "lexile": "약 780L",
  "words": 248,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "zal-and-the-simurgh",
  "title": "Zal and the Simurgh",
  "titleKo": "잘과 시무르그",
  "author": "Ferdowsi",
  "authorKo": "페르도우시",
  "country": "Iran",
  "emoji": "🪶",
  "color": "#dda0dd",
  "cefr": "A2",
  "lexile": "약 750L",
  "words": 210,
  "places": [
   "Iran"
  ]
 },
 {
  "id": "childhood",
  "title": "Childhood",
  "titleKo": "유년 시절",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "🧸",
  "color": "#deb887",
  "cefr": "B1",
  "lexile": "약 870L",
  "words": 266,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "hoichi-the-earless",
  "title": "Hoichi the Earless",
  "titleKo": "귀 없는 호이치",
  "author": "Lafcadio Hearn",
  "authorKo": "라프카디오 헌",
  "country": "Japan",
  "emoji": "🪕",
  "color": "#4682b4",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 287,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "rashomon",
  "title": "Rashomon",
  "titleKo": "라쇼몽",
  "author": "Ryūnosuke Akutagawa",
  "authorKo": "아쿠타가와 류노스케",
  "country": "Japan",
  "emoji": "⛩️",
  "color": "#696969",
  "cefr": "B1",
  "lexile": "약 880L",
  "words": 267,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-fortune-teller",
  "title": "The Fortune Teller",
  "titleKo": "점쟁이",
  "author": "Machado de Assis",
  "authorKo": "마샤두 지 아시스",
  "country": "Brazil",
  "emoji": "🔮",
  "color": "#9370db",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 275,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "the-importance-of-being-earnest",
  "title": "The Importance of Being Earnest",
  "titleKo": "진지함의 중요성",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "United Kingdom",
  "emoji": "🎩",
  "color": "#ff69b4",
  "cefr": "B1",
  "lexile": "약 920L",
  "words": 288,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-queen-of-spades",
  "title": "The Queen of Spades",
  "titleKo": "스페이드의 여왕",
  "author": "Alexander Pushkin",
  "authorKo": "알렉산드르 푸시킨",
  "country": "Russia",
  "emoji": "🃏",
  "color": "#800000",
  "cefr": "B1",
  "lexile": "약 890L",
  "words": 307,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "eclipse-of-the-crescent-moon",
  "title": "Eclipse of the Crescent Moon",
  "titleKo": "초승달의 일식",
  "author": "Géza Gárdonyi",
  "authorKo": "게자 가르도니",
  "country": "Hungary",
  "emoji": "🏰",
  "color": "#b22222",
  "cefr": "B2",
  "lexile": "약 930L",
  "words": 350,
  "places": [
   "Hungary"
  ]
 },
 {
  "id": "maria",
  "title": "María",
  "titleKo": "마리아",
  "author": "Jorge Isaacs",
  "authorKo": "호르헤 이삭스",
  "country": "Colombia",
  "emoji": "🥀",
  "color": "#ffb6c1",
  "cefr": "B2",
  "lexile": "약 910L",
  "words": 355,
  "places": [
   "Colombia"
  ]
 },
 {
  "id": "the-story-of-an-african-farm",
  "title": "The Story of an African Farm",
  "titleKo": "아프리카 농장 이야기",
  "author": "Olive Schreiner",
  "authorKo": "올리브 슈라이너",
  "country": "South Africa",
  "emoji": "🏜️",
  "color": "#d2b48c",
  "cefr": "B2",
  "lexile": "약 940L",
  "words": 350,
  "places": [
   "South Africa"
  ]
 },
 {
  "id": "issun-boshi-the-one-inch-boy",
  "title": "Issun-boshi, the One-Inch Boy",
  "titleKo": "일촌법사 (1인치 소년)",
  "author": "Japanese Folktale",
  "authorKo": "일본 민담",
  "country": "Japan",
  "emoji": "🗡️",
  "color": "#4682b4",
  "cefr": "A0",
  "lexile": "약 420L",
  "words": 106,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-magic-porridge-pot",
  "title": "The Magic Porridge Pot",
  "titleKo": "마법의 죽 냄비",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🍲",
  "color": "#d2b48c",
  "cefr": "A0",
  "lexile": "약 430L",
  "words": 93,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "son-tinh-and-thuy-tinh",
  "title": "Son Tinh and Thuy Tinh",
  "titleKo": "선띤과 투이띤",
  "author": "Vietnamese Folktale",
  "authorKo": "베트남 민담",
  "country": "Vietnam",
  "emoji": "🌊",
  "color": "#4682b4",
  "cefr": "A1",
  "lexile": "약 650L",
  "words": 148,
  "places": [
   "Vietnam"
  ]
 },
 {
  "id": "the-blue-jackal",
  "title": "The Blue Jackal",
  "titleKo": "푸른 자칼",
  "author": "Panchatantra",
  "authorKo": "판차탄트라",
  "country": "India",
  "emoji": "🦊",
  "color": "#4169e1",
  "cefr": "A1",
  "lexile": "약 670L",
  "words": 167,
  "places": [
   "India"
  ]
 },
 {
  "id": "the-fisherman-and-the-jinni",
  "title": "The Fisherman and the Jinni",
  "titleKo": "어부와 지니",
  "author": "One Thousand and One Nights",
  "authorKo": "천일야화",
  "country": "Iraq",
  "emoji": "🏺",
  "color": "#cd853f",
  "cefr": "A1",
  "lexile": "약 710L",
  "words": 146,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "the-monkey-king-jataka",
  "title": "The Monkey King (Jataka)",
  "titleKo": "원숭이 왕 (본생경)",
  "author": "Jataka Tales",
  "authorKo": "자타카 이야기",
  "country": "India",
  "emoji": "🐒",
  "color": "#2e8b57",
  "cefr": "A1",
  "lexile": "약 690L",
  "words": 142,
  "places": [
   "India"
  ]
 },
 {
  "id": "first-love",
  "title": "First Love",
  "titleKo": "첫사랑",
  "author": "Ivan Turgenev",
  "authorKo": "이반 투르게네프",
  "country": "Russia",
  "emoji": "🌸",
  "color": "#ffb6c1",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 261,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "michael-strogoff",
  "title": "Michel Strogoff",
  "titleKo": "미하일 스트로고프",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "🏇",
  "color": "#b22222",
  "cefr": "B1",
  "lexile": "약 890L",
  "words": 270,
  "places": [
   "France",
   "Russia"
  ]
 },
 {
  "id": "peter-schlemihl",
  "title": "Peter Schlemihl",
  "titleKo": "피터 슐레밀의 기이한 이야기",
  "author": "Adelbert von Chamisso",
  "authorKo": "아델베르트 폰 샤미소",
  "country": "Germany",
  "emoji": "👤",
  "color": "#708090",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 274,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-captains-daughter",
  "title": "The Captain's Daughter",
  "titleKo": "대위의 딸",
  "author": "Alexander Pushkin",
  "authorKo": "알렉산드르 푸시킨",
  "country": "Russia",
  "emoji": "❄️",
  "color": "#4682b4",
  "cefr": "B1",
  "lexile": "약 880L",
  "words": 287,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-mysterious-island",
  "title": "The Mysterious Island",
  "titleKo": "신비의 섬",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "🏝️",
  "color": "#20b2aa",
  "cefr": "B1",
  "lexile": "약 890L",
  "words": 250,
  "places": [
   "France",
   "United States"
  ]
 },
 {
  "id": "when-buckwheat-flowers-bloom",
  "title": "When Buckwheat Flowers Bloom",
  "titleKo": "메밀꽃 필 무렵",
  "author": "Yi Hyo-seok",
  "authorKo": "이효석",
  "country": "South Korea",
  "emoji": "🌼",
  "color": "#f5f5dc",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 276,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "dom-casmurro",
  "title": "Dom Casmurro",
  "titleKo": "돔 카스무루",
  "author": "Machado de Assis",
  "authorKo": "마샤두 지 아시스",
  "country": "Brazil",
  "emoji": "📓",
  "color": "#808080",
  "cefr": "B2",
  "lexile": "약 960L",
  "words": 350,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "noli-me-tangere",
  "title": "Noli Me Tángere",
  "titleKo": "놀리 메 탕헤레",
  "author": "José Rizal",
  "authorKo": "호세 리살",
  "country": "Philippines",
  "emoji": "📜",
  "color": "#8b4513",
  "cefr": "B2",
  "lexile": "약 950L",
  "words": 368,
  "places": [
   "Philippines"
  ]
 },
 {
  "id": "the-interesting-narrative-of-olaudah-equiano",
  "title": "The Interesting Narrative of Olaudah Equiano",
  "titleKo": "올라우다 에퀴아노의 흥미로운 이야기",
  "author": "Olaudah Equiano",
  "authorKo": "올라우다 에퀴아노",
  "country": "Nigeria",
  "emoji": "📖",
  "color": "#a0522d",
  "cefr": "B2",
  "lexile": "약 1050L",
  "words": 350,
  "places": [
   "Nigeria",
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "bartek-the-victor",
  "title": "Bartek the Victor",
  "titleKo": "승리자 바르테크",
  "author": "Henryk Sienkiewicz",
  "authorKo": "헨리크 시엔키에비치",
  "country": "Poland",
  "emoji": "🎖️",
  "color": "#b22222",
  "cefr": "A2",
  "lexile": "약 760L",
  "words": 211,
  "places": [
   "Poland"
  ]
 },
 {
  "id": "dashenka-or-the-life-of-a-puppy",
  "title": "Dashenka, or the Life of a Puppy",
  "titleKo": "다센카 (강아지의 삶)",
  "author": "Karel Čapek",
  "authorKo": "카렐 차페크",
  "country": "Czechia",
  "emoji": "🐶",
  "color": "#fffacd",
  "cefr": "A2",
  "lexile": "약 710L",
  "words": 233,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "kalila-and-dimna",
  "title": "Kalila and Dimna",
  "titleKo": "칼릴라와 딤나",
  "author": "Arabic Fables",
  "authorKo": "아랍 우화",
  "country": "Iraq",
  "emoji": "🦊",
  "color": "#cd853f",
  "cefr": "A2",
  "lexile": "약 790L",
  "words": 240,
  "places": [
   "Iraq",
   "India"
  ]
 },
 {
  "id": "mulan",
  "title": "Mulan",
  "titleKo": "뮬란",
  "author": "Chinese Legend",
  "authorKo": "중국 전설",
  "country": "China",
  "emoji": "⚔️",
  "color": "#8b0000",
  "cefr": "A2",
  "lexile": "약 780L",
  "words": 237,
  "places": [
   "China"
  ]
 },
 {
  "id": "old-czech-legends",
  "title": "Old Czech Legends",
  "titleKo": "체코의 옛 전설",
  "author": "Alois Jirásek",
  "authorKo": "알로이스 이라세크",
  "country": "Czechia",
  "emoji": "🏰",
  "color": "#4682b4",
  "cefr": "A2",
  "lexile": "약 780L",
  "words": 243,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "the-dog-in-the-manger",
  "title": "The Dog in the Manger",
  "titleKo": "여물통 속의 개",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐕",
  "color": "#b08d57",
  "cefr": "A0",
  "lexile": "약 250L",
  "words": 102,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-hare-with-many-friends",
  "title": "The Hare with Many Friends",
  "titleKo": "친구가 많은 토끼",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐰",
  "color": "#7a9e7e",
  "cefr": "A0",
  "lexile": "약 250L",
  "words": 99,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "baucis-and-philemon",
  "title": "Baucis and Philemon",
  "titleKo": "바우키스와 필레몬",
  "author": "Ovid",
  "authorKo": "오비디우스",
  "country": "Italy",
  "emoji": "🌳",
  "color": "#6b8f5e",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 176,
  "places": [
   "Italy",
   "Turkey"
  ]
 },
 {
  "id": "kuafu-chases-the-sun",
  "title": "Kuafu Chases the Sun",
  "titleKo": "태양을 쫓은 과보",
  "author": "Chinese Myth",
  "authorKo": "중국 신화",
  "country": "China",
  "emoji": "☀️",
  "color": "#d9822b",
  "cefr": "A1",
  "lexile": "약 420L",
  "words": 135,
  "places": [
   "China"
  ]
 },
 {
  "id": "pangu-creates-the-world",
  "title": "Pangu Creates the World",
  "titleKo": "세상을 만든 반고",
  "author": "Chinese Myth",
  "authorKo": "중국 신화",
  "country": "China",
  "emoji": "🥚",
  "color": "#3f6c8c",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 143,
  "places": [
   "China"
  ]
 },
 {
  "id": "pyramus-and-thisbe",
  "title": "Pyramus and Thisbe",
  "titleKo": "피라모스와 티스베",
  "author": "Ovid",
  "authorKo": "오비디우스",
  "country": "Italy",
  "emoji": "🌹",
  "color": "#8e3b46",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 159,
  "places": [
   "Italy",
   "Iraq"
  ]
 },
 {
  "id": "savitri-and-satyavan",
  "title": "Savitri and Satyavan",
  "titleKo": "사비트리와 사티아반",
  "author": "Mahabharata",
  "authorKo": "마하바라타",
  "country": "India",
  "emoji": "🌺",
  "color": "#e67e22",
  "cefr": "A2",
  "lexile": "약 630L",
  "words": 195,
  "places": [
   "India"
  ]
 },
 {
  "id": "scheherazade-and-the-sultan",
  "title": "Scheherazade and the Sultan",
  "titleKo": "세헤라자데와 술탄",
  "author": "One Thousand and One Nights",
  "authorKo": "천일야화",
  "country": "Iraq",
  "emoji": "🧞",
  "color": "#8e44ad",
  "cefr": "A2",
  "lexile": "약 650L",
  "words": 202,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "the-blue-bird",
  "title": "The Blue Bird",
  "titleKo": "파랑새",
  "author": "Maurice Maeterlinck",
  "authorKo": "모리스 마테를링크",
  "country": "Belgium",
  "emoji": "🐦",
  "color": "#4a90e2",
  "cefr": "A2",
  "lexile": "약 500L",
  "words": 221,
  "places": [
   "Belgium"
  ]
 },
 {
  "id": "the-golem-of-prague",
  "title": "The Golem of Prague",
  "titleKo": "프라하의 골렘",
  "author": "Czech Legend",
  "authorKo": "체코 전설",
  "country": "Czechia",
  "emoji": "🗿",
  "color": "#7f8c8d",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 191,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "the-night-before-christmas",
  "title": "The Night Before Christmas",
  "titleKo": "크리스마스 전야",
  "author": "Nikolai Gogol",
  "authorKo": "니콜라이 고골",
  "country": "Ukraine",
  "emoji": "🌙",
  "color": "#1b2a47",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 192,
  "places": [
   "Ukraine"
  ]
 },
 {
  "id": "a-country-doctor",
  "title": "A Country Doctor",
  "titleKo": "시골 의사",
  "author": "Franz Kafka",
  "authorKo": "프란츠 카프카",
  "country": "Czechia",
  "emoji": "🩺",
  "color": "#2c3e50",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 269,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "arms-and-the-man",
  "title": "Arms and the Man",
  "titleKo": "무기와 인간",
  "author": "George Bernard Shaw",
  "authorKo": "조지 버나드 쇼",
  "country": "Ireland",
  "emoji": "🍫",
  "color": "#9b59b6",
  "cefr": "B1",
  "lexile": "약 870L",
  "words": 298,
  "places": [
   "Ireland",
   "Bulgaria"
  ]
 },
 {
  "id": "boys-and-girls",
  "title": "Boys and Girls",
  "titleKo": "소년과 소녀",
  "author": "Alice Munro",
  "authorKo": "앨리스 먼로",
  "country": "Canada",
  "emoji": "🦊",
  "color": "#c0392b",
  "cefr": "B1",
  "lexile": "약 750L",
  "words": 289,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "eveline",
  "title": "Eveline",
  "titleKo": "에블린",
  "author": "James Joyce",
  "authorKo": "제임스 조이스",
  "country": "Ireland",
  "emoji": "🚢",
  "color": "#34495e",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 292,
  "places": [
   "Ireland"
  ]
 },
 {
  "id": "rinconete-and-cortadillo",
  "title": "Rinconete and Cortadillo",
  "titleKo": "린코네테와 코르타디요",
  "author": "Miguel de Cervantes",
  "authorKo": "미겔 데 세르반테스",
  "country": "Spain",
  "emoji": "🃏",
  "color": "#e67e22",
  "cefr": "B1",
  "lexile": "약 800L",
  "words": 273,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "synnove-solbakken",
  "title": "Synnøve Solbakken",
  "titleKo": "시뇌베 솔바켄",
  "author": "Bjørnstjerne Bjørnson",
  "authorKo": "비에른스티에르네 비에른손",
  "country": "Norway",
  "emoji": "☀️",
  "color": "#f1c40f",
  "cefr": "B1",
  "lexile": "약 780L",
  "words": 270,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "kappa",
  "title": "Kappa",
  "titleKo": "갓파",
  "author": "Ryūnosuke Akutagawa",
  "authorKo": "아쿠타가와 류노스케",
  "country": "Japan",
  "emoji": "🐸",
  "color": "#27ae60",
  "cefr": "B2",
  "lexile": "약 920L",
  "words": 382,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "quo-vadis",
  "title": "Quo Vadis",
  "titleKo": "쿼바디스",
  "author": "Henryk Sienkiewicz",
  "authorKo": "헨릭 시엔키에비치",
  "country": "Poland",
  "emoji": "🏛️",
  "color": "#c0392b",
  "cefr": "B2",
  "lexile": "약 900L",
  "words": 403,
  "places": [
   "Poland",
   "Italy"
  ]
 },
 {
  "id": "ten-nights-of-dream",
  "title": "Ten Nights of Dream",
  "titleKo": "몽십야",
  "author": "Natsume Sōseki",
  "authorKo": "나쓰메 소세키",
  "country": "Japan",
  "emoji": "💭",
  "color": "#34495e",
  "cefr": "B2",
  "lexile": "약 880L",
  "words": 374,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "apollo-and-daphne",
  "title": "Apollo and Daphne",
  "titleKo": "아폴론과 다프네",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🌿",
  "color": "#4f9463",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 128,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "atalantas-race",
  "title": "Atalanta’s Race",
  "titleKo": "아탈란테의 달리기",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🍎",
  "color": "#c98b2b",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 127,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "baba-yaga-and-the-kind-girl",
  "title": "Baba Yaga and the Kind Girl",
  "titleKo": "바바 야가와 착한 소녀",
  "author": "Slavic Folktale",
  "authorKo": "슬라브 민담",
  "country": "Russia",
  "emoji": "🛖",
  "color": "#6b4f7d",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 137,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "bellerophon-and-pegasus",
  "title": "Bellerophon and Pegasus",
  "titleKo": "벨레로폰과 페가수스",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🐴",
  "color": "#5b76b5",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 121,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "how-the-robin-got-its-red-chest",
  "title": "How the Robin Got Its Red Chest",
  "titleKo": "울새의 붉은 가슴",
  "author": "Native American Legend",
  "authorKo": "아메리카 원주민 전설",
  "country": "United States",
  "emoji": "🐦",
  "color": "#b5483a",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 99,
  "places": [
   "United States"
  ]
 },
 {
  "id": "jumong-the-archer-king",
  "title": "Jumong, the Archer King",
  "titleKo": "활 잘 쏘는 주몽",
  "author": "Korean Myth",
  "authorKo": "한국 신화",
  "country": "South Korea",
  "emoji": "🏹",
  "color": "#3f6f8f",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 128,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "ondal-and-princess-pyeonggang",
  "title": "Ondal and Princess Pyeonggang",
  "titleKo": "바보 온달과 평강공주",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🏹",
  "color": "#a8556b",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 125,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "sisyphus-and-the-rock",
  "title": "Sisyphus and the Rock",
  "titleKo": "시시포스와 바위",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🪨",
  "color": "#70757f",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 128,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-boy-and-the-nuts",
  "title": "The Boy and the Nuts",
  "titleKo": "견과류 병에 손을 넣은 소년",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🌰",
  "color": "#9b6a3a",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 86,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-bundle-of-sticks",
  "title": "The Bundle of Sticks",
  "titleKo": "막대기 한 묶음",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🪵",
  "color": "#9a6b43",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 96,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-crane-wife",
  "title": "The Crane Wife",
  "titleKo": "두루미 아내",
  "author": "Japanese Folktale",
  "authorKo": "일본 민담",
  "country": "Japan",
  "emoji": "🕊️",
  "color": "#7a8fb0",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 150,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-farmer-and-the-snake",
  "title": "The Farmer and the Snake",
  "titleKo": "농부와 뱀",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐍",
  "color": "#5f8a4a",
  "cefr": "A1",
  "lexile": "약 440L",
  "words": 124,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fisherman-and-the-little-fish",
  "title": "The Fisherman and the Little Fish",
  "titleKo": "어부와 작은 물고기",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐟",
  "color": "#3f86b5",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 87,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-and-the-crow",
  "title": "The Fox and the Crow",
  "titleKo": "여우와 까마귀",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🧀",
  "color": "#c79a2b",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 85,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-gnat-and-the-bull",
  "title": "The Gnat and the Bull",
  "titleKo": "각다귀와 황소",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐂",
  "color": "#8a6248",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 88,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-great-race-of-the-zodiac",
  "title": "The Great Race of the Zodiac",
  "titleKo": "십이지 동물의 큰 달리기",
  "author": "Chinese Folktale",
  "authorKo": "중국 민담",
  "country": "China",
  "emoji": "🐀",
  "color": "#b03a3a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 134,
  "places": [
   "China"
  ]
 },
 {
  "id": "the-milkmaid-and-her-pail",
  "title": "The Milkmaid and Her Pail",
  "titleKo": "우유 짜는 아가씨와 양동이",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🥛",
  "color": "#6fa8c9",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 86,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-oak-and-the-reeds",
  "title": "The Oak and the Reeds",
  "titleKo": "참나무와 갈대",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🌾",
  "color": "#6f9a4c",
  "cefr": "A0",
  "lexile": "약 420L",
  "words": 83,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-salmon-of-knowledge",
  "title": "The Salmon of Knowledge",
  "titleKo": "지혜의 연어",
  "author": "Celtic Legend",
  "authorKo": "켈트 전설",
  "country": "Ireland",
  "emoji": "🐠",
  "color": "#c96f5a",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 129,
  "places": [
   "Ireland"
  ]
 },
 {
  "id": "the-sick-lion",
  "title": "The Sick Lion",
  "titleKo": "병든 사자",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦁",
  "color": "#b9822f",
  "cefr": "A1",
  "lexile": "약 440L",
  "words": 125,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-story-of-dangun",
  "title": "The Story of Dangun",
  "titleKo": "단군 신화",
  "author": "Korean Myth",
  "authorKo": "한국 신화",
  "country": "South Korea",
  "emoji": "🐻",
  "color": "#8a5a3c",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 124,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-stubborn-ongojip",
  "title": "The Stubborn Ongojip",
  "titleKo": "고집 센 옹고집",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "👥",
  "color": "#8b6f47",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 123,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-two-goats",
  "title": "The Two Goats",
  "titleKo": "두 마리 염소",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐐",
  "color": "#7d8b6a",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 87,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-wolf-in-sheeps-clothing",
  "title": "The Wolf in Sheep’s Clothing",
  "titleKo": "양의 탈을 쓴 늑대",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐑",
  "color": "#8a8f99",
  "cefr": "A1",
  "lexile": "약 430L",
  "words": 124,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-woodcutter-and-the-fairy",
  "title": "The Woodcutter and the Fairy",
  "titleKo": "선녀와 나무꾼",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🦌",
  "color": "#7a9e7e",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 141,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "thor-and-the-stolen-hammer",
  "title": "Thor and the Stolen Hammer",
  "titleKo": "토르의 망치",
  "author": "Norse Myth",
  "authorKo": "북유럽 신화",
  "country": "Iceland",
  "emoji": "🔨",
  "color": "#4a5f8f",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 128,
  "places": [
   "Iceland"
  ]
 },
 {
  "id": "yeonorang-and-seonyeo",
  "title": "Yeonorang and Seonyeo",
  "titleKo": "연오랑과 세오녀",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🌞",
  "color": "#d08a3a",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 144,
  "places": [
   "South Korea",
   "Japan"
  ]
 },
 {
  "id": "the-tale-of-benjamin-bunny",
  "title": "The Tale of Benjamin Bunny",
  "titleKo": "벤저민 버니 이야기",
  "author": "Beatrix Potter",
  "authorKo": "베아트릭스 포터",
  "country": "United Kingdom",
  "emoji": "🐰",
  "color": "#6b8e4e",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 90,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-tale-of-jemima-puddle-duck",
  "title": "The Tale of Jemima Puddle-Duck",
  "titleKo": "제미마 퍼들덕 이야기",
  "author": "Beatrix Potter",
  "authorKo": "베아트릭스 포터",
  "country": "United Kingdom",
  "emoji": "🦆",
  "color": "#5b8fa8",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 97,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "gon-the-little-fox",
  "title": "Gon, the Little Fox",
  "titleKo": "아기 여우 곤",
  "author": "Nankichi Niimi",
  "authorKo": "니이미 난키치",
  "country": "Japan",
  "emoji": "🦊",
  "color": "#c86d3b",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 153,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-little-fir-tree",
  "title": "The Little Fir Tree",
  "titleKo": "작은 전나무",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🌲",
  "color": "#2e6f40",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 167,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "the-snow-maiden",
  "title": "The Snow Maiden",
  "titleKo": "눈 아가씨",
  "author": "Russian Folktale",
  "authorKo": "러시아 민담",
  "country": "Russia",
  "emoji": "❄️",
  "color": "#4f86b5",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 159,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "king-sejong-and-hangeul",
  "title": "King Sejong and Hangeul",
  "titleKo": "세종대왕과 한글",
  "author": "History",
  "authorKo": "한국 역사",
  "country": "South Korea",
  "emoji": "📜",
  "color": "#8b6338",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 209,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "rebecca-of-sunnybrook-farm",
  "title": "Rebecca of Sunnybrook Farm",
  "titleKo": "서니브룩 농장의 레베카",
  "author": "Kate Douglas Wiggin",
  "authorKo": "케이트 더글러스 위긴",
  "country": "United States",
  "emoji": "🌻",
  "color": "#d48c3b",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 215,
  "places": [
   "United States"
  ]
 },
 {
  "id": "rikki-tikki-tavi",
  "title": "Rikki-Tikki-Tavi",
  "titleKo": "리키티키타비",
  "author": "Rudyard Kipling",
  "authorKo": "러디어드 키플링",
  "country": "United Kingdom",
  "emoji": "🐍",
  "color": "#587a48",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 204,
  "places": [
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "run-melos",
  "title": "Run, Melos!",
  "titleKo": "달려라 메로스",
  "author": "Osamu Dazai",
  "authorKo": "다자이 오사무",
  "country": "Japan",
  "emoji": "🏃",
  "color": "#bb5b3d",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 213,
  "places": [
   "Japan",
   "Italy"
  ]
 },
 {
  "id": "the-tale-of-chunhyang",
  "title": "The Tale of Chunhyang",
  "titleKo": "춘향전",
  "author": "Korean Classic",
  "authorKo": "한국 고전",
  "country": "South Korea",
  "emoji": "🌸",
  "color": "#a65372",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 209,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-tale-of-hong-gildong",
  "title": "The Tale of Hong Gildong",
  "titleKo": "홍길동전",
  "author": "Heo Gyun",
  "authorKo": "허균",
  "country": "South Korea",
  "emoji": "🏹",
  "color": "#4a6fa5",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 209,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-retrieved-reformation",
  "title": "A Retrieved Reformation",
  "titleKo": "되찾은 삶",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🔐",
  "color": "#6c5c8d",
  "cefr": "B1",
  "lexile": "약 800L",
  "words": 298,
  "places": [
   "United States"
  ]
 },
 {
  "id": "frederick-douglass",
  "title": "Narrative of the Life of Frederick Douglass",
  "titleKo": "프레더릭 더글러스의 삶 이야기",
  "author": "Frederick Douglass",
  "authorKo": "프레더릭 더글러스",
  "country": "United States",
  "emoji": "📖",
  "color": "#805f44",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 274,
  "places": [
   "United States"
  ]
 },
 {
  "id": "spring-spring",
  "title": "Spring, Spring",
  "titleKo": "봄·봄",
  "author": "Kim Yu-jeong",
  "authorKo": "김유정",
  "country": "South Korea",
  "emoji": "🌱",
  "color": "#64814f",
  "cefr": "B1",
  "lexile": "약 760L",
  "words": 267,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-blue-carbuncle",
  "title": "The Blue Carbuncle",
  "titleKo": "푸른 카벙클",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코넌 도일",
  "country": "United Kingdom",
  "emoji": "💎",
  "color": "#356f9c",
  "cefr": "B1",
  "lexile": "약 790L",
  "words": 290,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-invisible-man",
  "title": "The Invisible Man",
  "titleKo": "투명 인간",
  "author": "H. G. Wells",
  "authorKo": "H. G. 웰스",
  "country": "United Kingdom",
  "emoji": "👓",
  "color": "#4a6fa5",
  "cefr": "B1",
  "lexile": "약 790L",
  "words": 278,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "a-hunger-artist",
  "title": "A Hunger Artist",
  "titleKo": "단식 예술가",
  "author": "Franz Kafka",
  "authorKo": "프란츠 카프카",
  "country": "Czechia",
  "emoji": "🎪",
  "color": "#575b70",
  "cefr": "B2",
  "lexile": "약 970L",
  "words": 382,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "dream-of-the-red-chamber",
  "title": "Dream of the Red Chamber",
  "titleKo": "홍루몽",
  "author": "Cao Xueqin",
  "authorKo": "조설근",
  "country": "China",
  "emoji": "🌸",
  "color": "#a25c68",
  "cefr": "B2",
  "lexile": "약 1010L",
  "words": 391,
  "places": [
   "China"
  ]
 },
 {
  "id": "oedipus-the-king",
  "title": "Oedipus the King",
  "titleKo": "오이디푸스 왕",
  "author": "Sophocles",
  "authorKo": "소포클레스",
  "country": "Greece",
  "emoji": "🏛️",
  "color": "#76629b",
  "cefr": "B2",
  "lexile": "약 990L",
  "words": 385,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "silas-marner",
  "title": "Silas Marner",
  "titleKo": "사일러스 마너",
  "author": "George Eliot",
  "authorKo": "조지 엘리엇",
  "country": "United Kingdom",
  "emoji": "🧵",
  "color": "#56776b",
  "cefr": "B2",
  "lexile": "약 940L",
  "words": 384,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "our-family-camping-day",
  "title": "Our Family Camping Day",
  "titleKo": "우리 가족 캠핑 날",
  "author": "Rainbow Tales",
  "authorKo": "무지개 이야기",
  "country": "South Korea",
  "emoji": "⛺",
  "color": "#3f8f5a",
  "cefr": "A1",
  "lexile": "약 440L",
  "words": 158,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "strange-true",
  "title": "Strange? True!",
  "titleKo": "이상하다고? 진짜야!",
  "author": "Rainbow Tales",
  "authorKo": "무지개 이야기",
  "country": "South Korea",
  "emoji": "🦒",
  "color": "#c98a2b",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 175,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-visit-from-st-nicholas",
  "title": "A Visit from St. Nicholas",
  "titleKo": "성 니콜라스의 방문",
  "author": "Clement Clarke Moore",
  "authorKo": "클레멘트 클라크 무어",
  "country": "United States",
  "emoji": "🛷",
  "color": "#863E4C",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 91,
  "places": [
   "United States"
  ]
 },
 {
  "id": "caps-for-sale",
  "title": "Caps for Sale",
  "titleKo": "모자 사세요!",
  "author": "Esphyr Slobodkina",
  "authorKo": "에스퍼 슬로보드키나",
  "country": "United States",
  "emoji": "🐒",
  "color": "#85512E",
  "cefr": "A0",
  "lexile": "약 370L",
  "words": 91,
  "places": [
   "United States"
  ]
 },
 {
  "id": "corduroy",
  "title": "Corduroy",
  "titleKo": "꼬마 곰 코듀로이",
  "author": "Don Freeman",
  "authorKo": "돈 프리먼",
  "country": "United States",
  "emoji": "🧸",
  "color": "#356451",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 105,
  "places": [
   "United States"
  ]
 },
 {
  "id": "curious-george",
  "title": "Curious George",
  "titleKo": "호기심 많은 조지",
  "author": "H. A. Rey and Margret Rey",
  "authorKo": "H. A. 레이, 마거릿 레이",
  "country": "United States",
  "emoji": "🎈",
  "color": "#346482",
  "cefr": "A0",
  "lexile": "약 405L",
  "words": 99,
  "places": [
   "United States"
  ]
 },
 {
  "id": "hercules-and-the-wagon-driver",
  "title": "Hercules and the Wagon Driver",
  "titleKo": "헤라클레스와 마부",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🛞",
  "color": "#705541",
  "cefr": "A0",
  "lexile": "약 405L",
  "words": 83,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "how-the-camel-got-his-hump",
  "title": "How the Camel Got His Hump",
  "titleKo": "낙타 등에 혹이 생긴 이유",
  "author": "Rudyard Kipling",
  "authorKo": "러디어드 키플링",
  "country": "United Kingdom",
  "emoji": "🐪",
  "color": "#81542B",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 97,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-astronomer-and-the-well",
  "title": "The Astronomer and the Well",
  "titleKo": "우물에 빠진 천문학자",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🌠",
  "color": "#404e79",
  "cefr": "A0",
  "lexile": "약 385L",
  "words": 84,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-dog-the-rooster-and-the-fox",
  "title": "The Dog, the Rooster, and the Fox",
  "titleKo": "개와 수탉과 여우",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐕",
  "color": "#775139",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 87,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-and-the-cat",
  "title": "The Fox and the Cat",
  "titleKo": "여우와 고양이",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦊",
  "color": "#93482f",
  "cefr": "A0",
  "lexile": "약 370L",
  "words": 81,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-little-engine-that-could",
  "title": "The Little Engine That Could",
  "titleKo": "넌 할 수 있어, 꼬마 기관차",
  "author": "Watty Piper",
  "authorKo": "와티 파이퍼",
  "country": "United States",
  "emoji": "🚂",
  "color": "#345B87",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 95,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-rooster-and-the-jewel",
  "title": "The Rooster and the Jewel",
  "titleKo": "수탉과 보석",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐓",
  "color": "#805029",
  "cefr": "A0",
  "lexile": "약 395L",
  "words": 81,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-tale-of-tom-kitten",
  "title": "The Tale of Tom Kitten",
  "titleKo": "톰 키튼 이야기",
  "author": "Beatrix Potter",
  "authorKo": "베아트릭스 포터",
  "country": "United Kingdom",
  "emoji": "🐈",
  "color": "#675280",
  "cefr": "A0",
  "lexile": "약 420L",
  "words": 99,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-tiger-who-came-to-tea",
  "title": "The Tiger Who Came to Tea",
  "titleKo": "간식을 먹으러 온 호랑이",
  "author": "Judith Kerr",
  "authorKo": "주디스 커",
  "country": "United Kingdom",
  "emoji": "🐅",
  "color": "#914D31",
  "cefr": "A0",
  "lexile": "약 365L",
  "words": 97,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-travelers-and-the-plane-tree",
  "title": "The Travelers and the Plane Tree",
  "titleKo": "나그네들과 플라타너스",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🌳",
  "color": "#386550",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 82,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-vain-jackdaw",
  "title": "The Vain Jackdaw",
  "titleKo": "깃털을 빌린 까마귀",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🪶",
  "color": "#42626c",
  "cefr": "A0",
  "lexile": "약 420L",
  "words": 83,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "androcles-and-the-lion",
  "title": "Androcles and the Lion",
  "titleKo": "안드로클레스와 사자",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦁",
  "color": "#80512E",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 137,
  "places": [
   "Greece",
   "Italy"
  ]
 },
 {
  "id": "dick-whittington-and-his-cat",
  "title": "Dick Whittington and His Cat",
  "titleKo": "딕 휘팅턴과 고양이",
  "author": "English Folktale",
  "authorKo": "영국 민담",
  "country": "United Kingdom",
  "emoji": "🐈",
  "color": "#465680",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 156,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "finn-mccool-and-the-giants-causeway",
  "title": "Finn McCool and the Giant’s Causeway",
  "titleKo": "핀 매쿨과 거인의 둑길",
  "author": "Irish Legend",
  "authorKo": "아일랜드 전설",
  "country": "Ireland",
  "emoji": "🪨",
  "color": "#406462",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 146,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "greyfriars-bobby",
  "title": "Greyfriars Bobby",
  "titleKo": "충견 그레이프라이어스 바비",
  "author": "Scottish Legend",
  "authorKo": "스코틀랜드 전설",
  "country": "United Kingdom",
  "emoji": "🐕",
  "color": "#65547B",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 145,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "john-henry",
  "title": "John Henry",
  "titleKo": "존 헨리",
  "author": "American Folktale",
  "authorKo": "미국 민담",
  "country": "United States",
  "emoji": "🔨",
  "color": "#704C40",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 149,
  "places": [
   "United States"
  ]
 },
 {
  "id": "johnny-appleseed",
  "title": "Johnny Appleseed",
  "titleKo": "조니 애플시드",
  "author": "American Legend",
  "authorKo": "미국 전설",
  "country": "United States",
  "emoji": "🍎",
  "color": "#854538",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 139,
  "places": [
   "United States"
  ]
 },
 {
  "id": "madeline",
  "title": "Madeline",
  "titleKo": "씩씩한 마들린느",
  "author": "Ludwig Bemelmans",
  "authorKo": "루드비히 베멀먼즈",
  "country": "United States",
  "emoji": "🌷",
  "color": "#815065",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 146,
  "places": [
   "United States",
   "France"
  ]
 },
 {
  "id": "make-way-for-ducklings",
  "title": "Make Way for Ducklings",
  "titleKo": "아기 오리들한테 길을 비켜 주세요",
  "author": "Robert McCloskey",
  "authorKo": "로버트 매클로스키",
  "country": "United States",
  "emoji": "🦆",
  "color": "#346754",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 144,
  "places": [
   "United States"
  ]
 },
 {
  "id": "paul-bunyan-and-babe-the-blue-ox",
  "title": "Paul Bunyan and Babe the Blue Ox",
  "titleKo": "폴 버니언과 푸른 황소 베이브",
  "author": "American Folktale",
  "authorKo": "미국 민담",
  "country": "United States",
  "emoji": "🐂",
  "color": "#375E80",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 157,
  "places": [
   "United States"
  ]
 },
 {
  "id": "robin-hood-and-the-golden-arrow",
  "title": "Robin Hood and the Golden Arrow",
  "titleKo": "로빈 후드와 황금 화살",
  "author": "English Legend",
  "authorKo": "영국 전설",
  "country": "United Kingdom",
  "emoji": "🏹",
  "color": "#30634E",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 150,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-donkey-and-the-load-of-salt",
  "title": "The Donkey and the Load of Salt",
  "titleKo": "소금을 진 당나귀",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🧂",
  "color": "#386579",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 141,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-elephants-child",
  "title": "The Elephant’s Child",
  "titleKo": "코끼리 코가 길어진 이유",
  "author": "Rudyard Kipling",
  "authorKo": "러디어드 키플링",
  "country": "United Kingdom",
  "emoji": "🐘",
  "color": "#46637A",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 163,
  "places": [
   "United Kingdom",
   "South Africa"
  ]
 },
 {
  "id": "the-farmer-and-his-sons",
  "title": "The Farmer and His Sons",
  "titleKo": "농부와 세 아들",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🍇",
  "color": "#644D77",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 137,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-fox-without-a-tail",
  "title": "The Fox Without a Tail",
  "titleKo": "꼬리 잘린 여우",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦊",
  "color": "#924A35",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 140,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-frogs-who-wanted-a-king",
  "title": "The Frogs Who Wanted a King",
  "titleKo": "임금님을 원한 개구리들",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐸",
  "color": "#356247",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 136,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-horse-and-the-loaded-donkey",
  "title": "The Horse and the Loaded Donkey",
  "titleKo": "말과 짐 진 당나귀",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐴",
  "color": "#655044",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 137,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-miser-and-his-gold",
  "title": "The Miser and His Gold",
  "titleKo": "구두쇠와 금덩이",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🪙",
  "color": "#785921",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 140,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-paper-bag-princess",
  "title": "The Paper Bag Princess",
  "titleKo": "종이 봉지 공주",
  "author": "Robert Munsch",
  "authorKo": "로버트 먼치",
  "country": "Canada",
  "emoji": "🐉",
  "color": "#694879",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 147,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "the-story-of-ferdinand",
  "title": "The Story of Ferdinand",
  "titleKo": "꽃을 좋아하는 소 페르디난드",
  "author": "Munro Leaf",
  "authorKo": "먼로 리프",
  "country": "United States",
  "emoji": "🐂",
  "color": "#806037",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 149,
  "places": [
   "United States",
   "Spain"
  ]
 },
 {
  "id": "the-sword-in-the-stone",
  "title": "The Sword in the Stone",
  "titleKo": "바위에 꽂힌 칼",
  "author": "Arthurian Legend",
  "authorKo": "아서왕 전설",
  "country": "United Kingdom",
  "emoji": "⚔️",
  "color": "#435879",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 165,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-tailor-of-gloucester",
  "title": "The Tailor of Gloucester",
  "titleKo": "글로스터의 재봉사",
  "author": "Beatrix Potter",
  "authorKo": "베아트릭스 포터",
  "country": "United Kingdom",
  "emoji": "🧵",
  "color": "#8B4050",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 170,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-travelers-and-the-bear",
  "title": "The Travelers and the Bear",
  "titleKo": "곰을 만난 두 친구",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐻",
  "color": "#615443",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 141,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-wolf-and-the-house-dog",
  "title": "The Wolf and the House Dog",
  "titleKo": "늑대와 집개",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐺",
  "color": "#465976",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 140,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-reluctant-dragon",
  "title": "The Reluctant Dragon",
  "titleKo": "싸우기 싫은 용",
  "author": "Kenneth Grahame",
  "authorKo": "케네스 그레이엄",
  "country": "United Kingdom",
  "emoji": "🐉",
  "color": "#386660",
  "cefr": "A2",
  "lexile": "약 595L",
  "words": 217,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-story-of-doctor-dolittle",
  "title": "The Story of Doctor Dolittle",
  "titleKo": "둘리틀 박사 이야기",
  "author": "Hugh Lofting",
  "authorKo": "휴 로프팅",
  "country": "United Kingdom",
  "emoji": "🦜",
  "color": "#31686a",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 211,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "eeyore-loses-his-tail",
  "title": "Eeyore Loses His Tail",
  "titleKo": "꼬리를 잃어버린 이요르",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🫏",
  "color": "#595C81",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 101,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "mary-and-the-secret-key",
  "title": "Mary and the Secret Key",
  "titleKo": "메리와 비밀 화원의 열쇠",
  "author": "Frances Hodgson Burnett",
  "authorKo": "프랜시스 호지슨 버넷",
  "country": "United Kingdom",
  "emoji": "🔑",
  "color": "#396B50",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 104,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "oliver-asks-for-more",
  "title": "Oliver Asks for More",
  "titleKo": "한 그릇 더 달라고 한 올리버",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🥣",
  "color": "#495D72",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 107,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "peter-pans-lost-shadow",
  "title": "Peter Pan’s Lost Shadow",
  "titleKo": "그림자를 잃어버린 피터 팬",
  "author": "J. M. Barrie",
  "authorKo": "J. M. 배리",
  "country": "United Kingdom",
  "emoji": "🪡",
  "color": "#34685D",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 101,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "pinocchios-long-nose",
  "title": "Pinocchio’s Long Nose",
  "titleKo": "길어진 피노키오의 코",
  "author": "Carlo Collodi",
  "authorKo": "카를로 콜로디",
  "country": "Italy",
  "emoji": "🪵",
  "color": "#86503F",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 101,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "pooh-and-piglet-follow-the-tracks",
  "title": "Pooh and Piglet Follow the Tracks",
  "titleKo": "발자국을 따라간 푸와 피글렛",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🐾",
  "color": "#416581",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 100,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "pooh-and-the-bees",
  "title": "Pooh and the Bees",
  "titleKo": "푸와 벌꿀 나무",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🐝",
  "color": "#86601F",
  "cefr": "A0",
  "lexile": "약 390L",
  "words": 98,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "pooh-gets-stuck",
  "title": "Pooh Gets Stuck",
  "titleKo": "토끼 굴에 끼인 푸",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🍯",
  "color": "#855338",
  "cefr": "A0",
  "lexile": "약 370L",
  "words": 97,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-secret-of-the-wizard-of-oz",
  "title": "The Secret of the Wizard of Oz",
  "titleKo": "오즈의 마법사의 비밀",
  "author": "L. Frank Baum",
  "authorKo": "L. 프랭크 바움",
  "country": "United States",
  "emoji": "🎈",
  "color": "#4D547D",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 110,
  "places": [
   "United States"
  ]
 },
 {
  "id": "a-mad-tea-party",
  "title": "A Mad Tea Party",
  "titleKo": "앨리스와 이상한 다과회",
  "author": "Lewis Carroll",
  "authorKo": "루이스 캐럴",
  "country": "United Kingdom",
  "emoji": "🫖",
  "color": "#665384",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 169,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "alice-and-humpty-dumpty",
  "title": "Alice and Humpty Dumpty",
  "titleKo": "앨리스와 험프티 덤프티",
  "author": "Lewis Carroll",
  "authorKo": "루이스 캐럴",
  "country": "United Kingdom",
  "emoji": "🥚",
  "color": "#535D89",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 154,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "anne-breaks-her-slate",
  "title": "Anne Breaks Her Slate",
  "titleKo": "석판을 깨뜨린 앤",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "📝",
  "color": "#81505B",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 154,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "annes-green-hair",
  "title": "Anne’s Green Hair",
  "titleKo": "초록 머리가 된 앤",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "🪞",
  "color": "#376856",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 165,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "annes-strange-cake",
  "title": "Anne’s Strange Cake",
  "titleKo": "앤의 이상한 케이크",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "🍰",
  "color": "#895367",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 158,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "black-beauty-and-the-broken-bridge",
  "title": "Black Beauty and the Broken Bridge",
  "titleKo": "블랙 뷰티와 끊어진 다리",
  "author": "Anna Sewell",
  "authorKo": "애나 슈얼",
  "country": "United Kingdom",
  "emoji": "🐎",
  "color": "#405A72",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 160,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "don-quixote-and-the-windmills",
  "title": "Don Quixote and the Windmills",
  "titleKo": "풍차와 싸운 돈키호테",
  "author": "Miguel de Cervantes",
  "authorKo": "미겔 데 세르반테스",
  "country": "Spain",
  "emoji": "🐴",
  "color": "#865337",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 149,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "eeyores-birthday",
  "title": "Eeyore’s Birthday",
  "titleKo": "이요르의 생일",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🎈",
  "color": "#426780",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 155,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "gulliver-in-the-land-of-giants",
  "title": "Gulliver in the Land of Giants",
  "titleKo": "거인 나라에 간 걸리버",
  "author": "Jonathan Swift",
  "authorKo": "조너선 스위프트",
  "country": "Ireland",
  "emoji": "⛵",
  "color": "#316773",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 164,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "heidi-and-the-white-rolls",
  "title": "Heidi and the White Rolls",
  "titleKo": "하이디와 하얀 빵",
  "author": "Johanna Spyri",
  "authorKo": "요하나 슈피리",
  "country": "Switzerland",
  "emoji": "🧺",
  "color": "#486B51",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 156,
  "places": [
   "Switzerland",
   "Germany"
  ]
 },
 {
  "id": "pinocchio-in-the-land-of-toys",
  "title": "Pinocchio in the Land of Toys",
  "titleKo": "장난감 나라에 간 피노키오",
  "author": "Carlo Collodi",
  "authorKo": "카를로 콜로디",
  "country": "Italy",
  "emoji": "🫏",
  "color": "#806035",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 161,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "the-march-sisters-christmas",
  "title": "The March Sisters’ Christmas",
  "titleKo": "네 자매의 크리스마스 아침",
  "author": "Louisa May Alcott",
  "authorKo": "루이자 메이 올콧",
  "country": "United States",
  "emoji": "🎁",
  "color": "#386552",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 160,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-queens-croquet-game",
  "title": "The Queen’s Croquet Game",
  "titleKo": "하트 여왕의 크로케 경기",
  "author": "Lewis Carroll",
  "authorKo": "루이스 캐럴",
  "country": "United Kingdom",
  "emoji": "🦩",
  "color": "#8B3E52",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 165,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "tom-sawyer-and-the-fence",
  "title": "Tom Sawyer and the Fence",
  "titleKo": "톰 소여의 울타리 칠하기",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "🖌️",
  "color": "#52694A",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 160,
  "places": [
   "United States"
  ]
 },
 {
  "id": "odysseus-and-the-cyclops",
  "title": "Odysseus and the Cyclops",
  "titleKo": "오디세우스와 외눈박이 거인",
  "author": "Homer",
  "authorKo": "호메로스",
  "country": "Greece",
  "emoji": "🐏",
  "color": "#345975",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 213,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "robinson-crusoe-and-the-footprint",
  "title": "Robinson Crusoe and the Footprint",
  "titleKo": "로빈슨 크루소와 발자국",
  "author": "Daniel Defoe",
  "authorKo": "대니얼 디포",
  "country": "United Kingdom",
  "emoji": "👣",
  "color": "#35676A",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 219,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-bishops-candlesticks",
  "title": "The Bishop’s Candlesticks",
  "titleKo": "주교의 은촛대",
  "author": "Victor Hugo",
  "authorKo": "빅토르 위고",
  "country": "France",
  "emoji": "🕯️",
  "color": "#795342",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 212,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-monkey-king-steals-the-peaches",
  "title": "The Monkey King Steals the Peaches",
  "titleKo": "천상의 복숭아를 훔친 손오공",
  "author": "Wu Cheng’en",
  "authorKo": "오승은",
  "country": "China",
  "emoji": "🍑",
  "color": "#864D57",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 228,
  "places": [
   "China"
  ]
 },
 {
  "id": "toads-great-escape",
  "title": "Toad’s Great Escape",
  "titleKo": "두꺼비 토드의 감옥 탈출",
  "author": "Kenneth Grahame",
  "authorKo": "케네스 그레이엄",
  "country": "United Kingdom",
  "emoji": "🚂",
  "color": "#386452",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 216,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "tom-and-becky-in-the-cave",
  "title": "Tom and Becky in the Cave",
  "titleKo": "동굴에 갇힌 톰과 베키",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "🕯️",
  "color": "#405579",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 234,
  "places": [
   "United States"
  ]
 },
 {
  "id": "zhuge-liang-borrows-arrows",
  "title": "Zhuge Liang Borrows Arrows",
  "titleKo": "제갈량의 화살 빌리기",
  "author": "Luo Guanzhong",
  "authorKo": "나관중",
  "country": "China",
  "emoji": "🏹",
  "color": "#485D78",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 233,
  "places": [
   "China"
  ]
 },
 {
  "id": "dorothy-meets-the-scarecrow",
  "title": "Dorothy Meets the Scarecrow",
  "titleKo": "허수아비를 만난 도로시",
  "author": "L. Frank Baum",
  "authorKo": "L. 프랭크 바움",
  "country": "United States",
  "emoji": "🌽",
  "color": "#536731",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 99,
  "places": [
   "United States"
  ]
 },
 {
  "id": "pooh-invents-a-game-on-the-bridge",
  "title": "Pooh Invents a Game on the Bridge",
  "titleKo": "푸의 나뭇가지 놀이",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🌉",
  "color": "#366761",
  "cefr": "A0",
  "lexile": "약 405L",
  "words": 108,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-children-learn-to-fly",
  "title": "The Children Learn to Fly",
  "titleKo": "하늘을 나는 아이들",
  "author": "J. M. Barrie",
  "authorKo": "J. M. 배리",
  "country": "United Kingdom",
  "emoji": "✨",
  "color": "#485486",
  "cefr": "A0",
  "lexile": "약 375L",
  "words": 101,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-cowardly-lion",
  "title": "The Cowardly Lion",
  "titleKo": "겁쟁이 사자",
  "author": "L. Frank Baum",
  "authorKo": "L. 프랭크 바움",
  "country": "United States",
  "emoji": "🦁",
  "color": "#865032",
  "cefr": "A0",
  "lexile": "약 395L",
  "words": 104,
  "places": [
   "United States"
  ]
 },
 {
  "id": "tigger-comes-for-breakfast",
  "title": "Tigger Comes for Breakfast",
  "titleKo": "아침을 먹으러 온 티거",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🐯",
  "color": "#88522F",
  "cefr": "A0",
  "lexile": "약 380L",
  "words": 97,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "anne-at-the-train-station",
  "title": "Anne at the Train Station",
  "titleKo": "기차역에서 기다리는 앤",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "🚂",
  "color": "#376353",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 151,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "annes-puffed-sleeves",
  "title": "Anne’s Puffed Sleeves",
  "titleKo": "소매가 봉긋한 앤의 원피스",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "👗",
  "color": "#764866",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 150,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "claras-first-steps",
  "title": "Clara’s First Steps",
  "titleKo": "클라라의 첫걸음",
  "author": "Johanna Spyri",
  "authorKo": "요하나 슈피리",
  "country": "Switzerland",
  "emoji": "🌼",
  "color": "#4B6441",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 150,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "heidi-meets-her-grandfather",
  "title": "Heidi Meets Her Grandfather",
  "titleKo": "할아버지를 만난 하이디",
  "author": "Johanna Spyri",
  "authorKo": "요하나 슈피리",
  "country": "Switzerland",
  "emoji": "🏔️",
  "color": "#416350",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 162,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "jo-sells-her-hair",
  "title": "Jo Sells Her Hair",
  "titleKo": "머리카락을 판 조",
  "author": "Louisa May Alcott",
  "authorKo": "루이자 메이 올콧",
  "country": "United States",
  "emoji": "✂️",
  "color": "#794751",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 143,
  "places": [
   "United States"
  ]
 },
 {
  "id": "peter-pan-and-captain-hook",
  "title": "Peter Pan and Captain Hook",
  "titleKo": "피터 팬과 후크 선장",
  "author": "J. M. Barrie",
  "authorKo": "J. M. 배리",
  "country": "United Kingdom",
  "emoji": "🏴‍☠️",
  "color": "#345675",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 158,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "piglet-meets-a-heffalump",
  "title": "Piglet Meets a Heffalump",
  "titleKo": "피글렛과 헤팔럼프 함정",
  "author": "A. A. Milne",
  "authorKo": "A. A. 밀른",
  "country": "United Kingdom",
  "emoji": "🍯",
  "color": "#885323",
  "cefr": "A1",
  "lexile": "약 460L",
  "words": 151,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "pinocchio-inside-the-giant-shark",
  "title": "Pinocchio Inside the Giant Shark",
  "titleKo": "거대한 상어 배 속의 피노키오",
  "author": "Carlo Collodi",
  "authorKo": "카를로 콜로디",
  "country": "Italy",
  "emoji": "🦈",
  "color": "#236574",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 161,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "sara-and-the-hungry-girl",
  "title": "Sara and the Hungry Girl",
  "titleKo": "빵을 나눠 준 세라",
  "author": "Frances Hodgson Burnett",
  "authorKo": "프랜시스 호지슨 버넷",
  "country": "United Kingdom",
  "emoji": "🥯",
  "color": "#895439",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 168,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "scrooges-christmas-morning",
  "title": "Scrooge’s Christmas Morning",
  "titleKo": "스크루지의 크리스마스 아침",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "🎄",
  "color": "#386449",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 170,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-glad-game",
  "title": "The Glad Game",
  "titleKo": "폴리애나의 기쁨 놀이",
  "author": "Eleanor H. Porter",
  "authorKo": "엘리너 H. 포터",
  "country": "United States",
  "emoji": "🪟",
  "color": "#795376",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 171,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-song-of-the-sirens",
  "title": "The Song of the Sirens",
  "titleKo": "세이렌의 노래",
  "author": "Homer",
  "authorKo": "호메로스",
  "country": "Greece",
  "emoji": "⛵",
  "color": "#365D81",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 162,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "amy-falls-through-the-ice",
  "title": "Amy Falls Through the Ice",
  "titleKo": "얼음에 빠진 에이미",
  "author": "Louisa May Alcott",
  "authorKo": "루이자 메이 올콧",
  "country": "United States",
  "emoji": "⛸️",
  "color": "#42667F",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 242,
  "places": [
   "United States"
  ]
 },
 {
  "id": "anne-saves-minnie-may",
  "title": "Anne Saves Minnie May",
  "titleKo": "미니 메이를 살린 앤",
  "author": "Lucy Maud Montgomery",
  "authorKo": "루시 모드 몽고메리",
  "country": "Canada",
  "emoji": "❄️",
  "color": "#38665C",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 226,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "cosette-and-the-water-bucket",
  "title": "Cosette and the Water Bucket",
  "titleKo": "코제트와 무거운 물통",
  "author": "Victor Hugo",
  "authorKo": "빅토르 위고",
  "country": "France",
  "emoji": "🪣",
  "color": "#63577C",
  "cefr": "A2",
  "lexile": "약 585L",
  "words": 230,
  "places": [
   "France"
  ]
 },
 {
  "id": "sancho-panza-rules-an-island",
  "title": "Sancho Panza Rules an Island",
  "titleKo": "섬을 다스린 산초",
  "author": "Miguel de Cervantes",
  "authorKo": "미겔 데 세르반테스",
  "country": "Spain",
  "emoji": "🪙",
  "color": "#795536",
  "cefr": "A2",
  "lexile": "약 615L",
  "words": 230,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "the-attack-of-the-giant-squid",
  "title": "The Attack of the Giant Squid",
  "titleKo": "대왕오징어와의 싸움",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "🦑",
  "color": "#245F68",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 243,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-empty-city",
  "title": "The Empty City",
  "titleKo": "빈 성에서 거문고를 탄 제갈량",
  "author": "Luo Guanzhong",
  "authorKo": "나관중",
  "country": "China",
  "emoji": "🎶",
  "color": "#385A74",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 231,
  "places": [
   "China"
  ]
 },
 {
  "id": "the-oath-in-the-peach-garden",
  "title": "The Oath in the Peach Garden",
  "titleKo": "복숭아밭의 약속(도원결의)",
  "author": "Luo Guanzhong",
  "authorKo": "나관중",
  "country": "China",
  "emoji": "🌸",
  "color": "#87465F",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 235,
  "places": [
   "China"
  ]
 },
 {
  "id": "three-visits-to-the-cottage",
  "title": "Three Visits to the Cottage",
  "titleKo": "세 번 찾아간 초가집(삼고초려)",
  "author": "Luo Guanzhong",
  "authorKo": "나관중",
  "country": "China",
  "emoji": "🏡",
  "color": "#426450",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 238,
  "places": [
   "China"
  ]
 },
 {
  "id": "tom-sawyers-own-funeral",
  "title": "Tom Sawyer’s Own Funeral",
  "titleKo": "자기 장례식에 나타난 톰 소여",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "🔔",
  "color": "#515E80",
  "cefr": "A2",
  "lexile": "약 605L",
  "words": 223,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-lark-and-her-young-ones",
  "title": "The Lark and Her Young Ones",
  "titleKo": "종달새와 새끼들",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🐦",
  "color": "#536C39",
  "cefr": "A0",
  "lexile": "약 410L",
  "words": 97,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-lions-share",
  "title": "The Lion’s Share",
  "titleKo": "사자의 몫",
  "author": "Aesop",
  "authorKo": "이솝",
  "country": "Greece",
  "emoji": "🦁",
  "color": "#88502C",
  "cefr": "A0",
  "lexile": "약 400L",
  "words": 98,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "ariadne-and-the-thread",
  "title": "Ariadne and the Thread",
  "titleKo": "아리아드네의 실",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🧶",
  "color": "#814964",
  "cefr": "A1",
  "lexile": "약 470L",
  "words": 175,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "park-hyeokgeose-founder-of-silla",
  "title": "Park Hyeokgeose, Founder of Silla",
  "titleKo": "신라의 시조 박혁거세",
  "author": "Korean Myth",
  "authorKo": "한국 신화",
  "country": "South Korea",
  "emoji": "🥚",
  "color": "#605184",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 176,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-daughter-in-law-who-passed-wind",
  "title": "The Daughter-in-Law Who Passed Wind",
  "titleKo": "방귀쟁이 며느리",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🍐",
  "color": "#74612D",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 161,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-foolish-old-man-who-moved-the-mountains",
  "title": "The Foolish Old Man Who Moved the Mountains",
  "titleKo": "우공이산",
  "author": "Chinese Folktale",
  "authorKo": "중국 민담",
  "country": "China",
  "emoji": "⛰️",
  "color": "#38645E",
  "cefr": "A1",
  "lexile": "약 500L",
  "words": 176,
  "places": [
   "China"
  ]
 },
 {
  "id": "the-gordian-knot",
  "title": "The Gordian Knot",
  "titleKo": "고르디우스의 매듭",
  "author": "Greek Legend",
  "authorKo": "그리스 전설",
  "country": "Greece",
  "emoji": "🪢",
  "color": "#705336",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 175,
  "places": [
   "Greece",
   "Turkey"
  ]
 },
 {
  "id": "the-rabbits-judgment",
  "title": "The Rabbit’s Judgment",
  "titleKo": "토끼의 재판",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐇",
  "color": "#356553",
  "cefr": "A1",
  "lexile": "약 450L",
  "words": 159,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-wolf-and-the-seven-little-goats",
  "title": "The Wolf and the Seven Little Goats",
  "titleKo": "늑대와 일곱 마리 아기 염소",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🐐",
  "color": "#405D74",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 165,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "tom-thumb",
  "title": "Tom Thumb",
  "titleKo": "엄지 동자",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "👍",
  "color": "#795039",
  "cefr": "A1",
  "lexile": "약 490L",
  "words": 174,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "why-cats-and-dogs-are-enemies",
  "title": "Why Cats and Dogs Are Enemies",
  "titleKo": "개와 고양이는 왜 원수가 되었을까",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🐈",
  "color": "#365F76",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 178,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "admiral-yi-sun-sin",
  "title": "Admiral Yi Sun-sin",
  "titleKo": "이순신 장군",
  "author": "History",
  "authorKo": "한국 역사",
  "country": "South Korea",
  "emoji": "⚓",
  "color": "#285570",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 235,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "cupid-and-psyche",
  "title": "Cupid and Psyche",
  "titleKo": "큐피드와 프시케",
  "author": "Apuleius",
  "authorKo": "아풀레이우스",
  "country": "Italy",
  "emoji": "🏹",
  "color": "#80465F",
  "cefr": "A2",
  "lexile": "약 615L",
  "words": 241,
  "places": [
   "Italy",
   "Greece"
  ]
 },
 {
  "id": "five-children-and-it",
  "title": "Five Children and It",
  "titleKo": "다섯 아이들과 모래 요정",
  "author": "Edith Nesbit",
  "authorKo": "이디스 네스빗",
  "country": "United Kingdom",
  "emoji": "🪽",
  "color": "#765332",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 215,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "gauche-the-cellist",
  "title": "Gauche the Cellist",
  "titleKo": "첼로 켜는 고슈",
  "author": "Kenji Miyazawa",
  "authorKo": "미야자와 겐지",
  "country": "Japan",
  "emoji": "🎻",
  "color": "#694F79",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 242,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "kashtanka",
  "title": "Kashtanka",
  "titleKo": "카시탄카",
  "author": "Anton Chekhov",
  "authorKo": "안톤 체호프",
  "country": "Russia",
  "emoji": "🐕",
  "color": "#89492E",
  "cefr": "A2",
  "lexile": "약 570L",
  "words": 207,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "lian-po-and-lin-xiangru",
  "title": "Lian Po and Lin Xiangru",
  "titleKo": "염파와 인상여",
  "author": "Sima Qian",
  "authorKo": "사마천",
  "country": "China",
  "emoji": "🐅",
  "color": "#306558",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 235,
  "places": [
   "China"
  ]
 },
 {
  "id": "peach-blossom-spring",
  "title": "Peach Blossom Spring",
  "titleKo": "도화원기",
  "author": "Tao Yuanming",
  "authorKo": "도연명",
  "country": "China",
  "emoji": "🌸",
  "color": "#904F66",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 226,
  "places": [
   "China"
  ]
 },
 {
  "id": "queen-seondeok",
  "title": "Queen Seondeok",
  "titleKo": "선덕여왕",
  "author": "History",
  "authorKo": "한국 역사",
  "country": "South Korea",
  "emoji": "🔭",
  "color": "#40527C",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 206,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "seodong-and-princess-seonhwa",
  "title": "Seodong and Princess Seonhwa",
  "titleKo": "서동과 선화공주",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "👑",
  "color": "#775032",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 220,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "snow-white-and-rose-red",
  "title": "Snow-White and Rose-Red",
  "titleKo": "흰눈이와 빨간 장미",
  "author": "Brothers Grimm",
  "authorKo": "그림 형제",
  "country": "Germany",
  "emoji": "🐻",
  "color": "#78415C",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 229,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "the-boy-who-drew-cats",
  "title": "The Boy Who Drew Cats",
  "titleKo": "고양이를 그린 소년",
  "author": "Lafcadio Hearn",
  "authorKo": "라프카디오 헌",
  "country": "Japan",
  "emoji": "🐈",
  "color": "#38566B",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 235,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-celebrated-jumping-frog-of-calaveras-county",
  "title": "The Celebrated Jumping Frog of Calaveras County",
  "titleKo": "캘러베러스 군의 유명한 뜀뛰기 개구리",
  "author": "Mark Twain",
  "authorKo": "마크 트웨인",
  "country": "United States",
  "emoji": "🐸",
  "color": "#356447",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 212,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-judgment-of-paris",
  "title": "The Judgment of Paris",
  "titleKo": "파리스의 심판",
  "author": "Greek Myth",
  "authorKo": "그리스 로마 신화",
  "country": "Greece",
  "emoji": "🍎",
  "color": "#874634",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 206,
  "places": [
   "Greece",
   "Turkey"
  ]
 },
 {
  "id": "the-king-of-the-golden-river",
  "title": "The King of the Golden River",
  "titleKo": "황금강의 임금님",
  "author": "John Ruskin",
  "authorKo": "존 러스킨",
  "country": "United Kingdom",
  "emoji": "🏞️",
  "color": "#30665B",
  "cefr": "A2",
  "lexile": "약 615L",
  "words": 225,
  "places": [
   "United Kingdom",
   "Austria"
  ]
 },
 {
  "id": "the-mandarin-oranges",
  "title": "The Mandarin Oranges",
  "titleKo": "귤",
  "author": "Ryunosuke Akutagawa",
  "authorKo": "아쿠타가와 류노스케",
  "country": "Japan",
  "emoji": "🍊",
  "color": "#955027",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 229,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-star-child",
  "title": "The Star-Child",
  "titleKo": "별아이",
  "author": "Oscar Wilde",
  "authorKo": "오스카 와일드",
  "country": "Ireland",
  "emoji": "🌟",
  "color": "#474D83",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 237,
  "places": [
   "Ireland",
   "United Kingdom"
  ]
 },
 {
  "id": "the-story-of-the-yangban",
  "title": "The Story of the Yangban",
  "titleKo": "양반전",
  "author": "Park Ji-won",
  "authorKo": "박지원",
  "country": "South Korea",
  "emoji": "📜",
  "color": "#426657",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 238,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-wild-swans",
  "title": "The Wild Swans",
  "titleKo": "백조 왕자",
  "author": "Hans Christian Andersen",
  "authorKo": "한스 크리스티안 안데르센",
  "country": "Denmark",
  "emoji": "🦢",
  "color": "#38647A",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 217,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "beowulf",
  "title": "Beowulf",
  "titleKo": "베오울프",
  "author": "Anonymous (Old English)",
  "authorKo": "작자 미상 (고대 영어)",
  "country": "United Kingdom",
  "emoji": "⚔️",
  "color": "#405873",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 270,
  "places": [
   "United Kingdom",
   "Denmark",
   "Sweden"
  ]
 },
 {
  "id": "dr-heideggers-experiment",
  "title": "Dr. Heidegger’s Experiment",
  "titleKo": "하이데거 박사의 실험",
  "author": "Nathaniel Hawthorne",
  "authorKo": "너새니얼 호손",
  "country": "United States",
  "emoji": "🥀",
  "color": "#804056",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 273,
  "places": [
   "United States"
  ]
 },
 {
  "id": "silver-blaze",
  "title": "Silver Blaze",
  "titleKo": "실버 블레이즈",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코넌 도일",
  "country": "United Kingdom",
  "emoji": "🐎",
  "color": "#534877",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 270,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-green-door",
  "title": "The Green Door",
  "titleKo": "초록색 문",
  "author": "O. Henry",
  "authorKo": "오 헨리",
  "country": "United States",
  "emoji": "🚪",
  "color": "#226456",
  "cefr": "B1",
  "lexile": "약 810L",
  "words": 292,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-lost-world",
  "title": "The Lost World",
  "titleKo": "잃어버린 세계",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코넌 도일",
  "country": "United Kingdom",
  "emoji": "🦕",
  "color": "#286052",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 265,
  "places": [
   "United Kingdom",
   "Brazil"
  ]
 },
 {
  "id": "the-tale-of-heo-saeng",
  "title": "The Tale of Heo Saeng",
  "titleKo": "허생전",
  "author": "Park Ji-won",
  "authorKo": "박지원",
  "country": "South Korea",
  "emoji": "🌾",
  "color": "#466340",
  "cefr": "B1",
  "lexile": "약 865L",
  "words": 301,
  "places": [
   "South Korea",
   "Japan"
  ]
 },
 {
  "id": "up-from-slavery",
  "title": "Up from Slavery",
  "titleKo": "노예에서 자유로",
  "author": "Booker T. Washington",
  "authorKo": "부커 T. 워싱턴",
  "country": "United States",
  "emoji": "📚",
  "color": "#77502F",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 277,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-butterfly-lovers",
  "title": "The Butterfly Lovers",
  "titleKo": "양산백과 축영대",
  "author": "Chinese Legend",
  "authorKo": "중국 전설",
  "country": "China",
  "emoji": "🦋",
  "color": "#73537C",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 238,
  "places": [
   "China"
  ]
 },
 {
  "id": "a-dream-of-nine-clouds",
  "title": "A Dream of Nine Clouds",
  "titleKo": "구운몽",
  "author": "Kim Man-jung",
  "authorKo": "김만중",
  "country": "South Korea",
  "emoji": "☁️",
  "color": "#505985",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 300,
  "places": [
   "South Korea",
   "China"
  ]
 },
 {
  "id": "the-sign-of-the-four",
  "title": "The Sign of the Four",
  "titleKo": "네 사람의 서명",
  "author": "Arthur Conan Doyle",
  "authorKo": "아서 코넌 도일",
  "country": "United Kingdom",
  "emoji": "🔎",
  "color": "#305D65",
  "cefr": "B1",
  "lexile": "약 875L",
  "words": 301,
  "places": [
   "United Kingdom",
   "India"
  ]
 },
 {
  "id": "the-story-of-an-hour",
  "title": "The Story of an Hour",
  "titleKo": "한 시간 이야기",
  "author": "Kate Chopin",
  "authorKo": "케이트 쇼팽",
  "country": "United States",
  "emoji": "🪟",
  "color": "#456477",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 298,
  "places": [
   "United States"
  ]
 },
 {
  "id": "swan-lake",
  "title": "Swan Lake",
  "titleKo": "백조의 호수",
  "author": "Pyotr Ilyich Tchaikovsky",
  "authorKo": "표트르 일리치 차이콥스키",
  "country": "Russia",
  "emoji": "🦢",
  "color": "#365780",
  "cefr": "A1",
  "lexile": "약 480L",
  "words": 161,
  "places": [
   "Russia",
   "Germany"
  ]
 },
 {
  "id": "janghwa-and-hongryeon",
  "title": "The Tale of Janghwa and Hongryeon",
  "titleKo": "장화홍련전",
  "author": "Korean Classic",
  "authorKo": "한국 고전",
  "country": "South Korea",
  "emoji": "🪷",
  "color": "#744464",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 233,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "king-arthur",
  "title": "King Arthur and the Knights of the Round Table",
  "titleKo": "아서 왕과 원탁의 기사",
  "author": "Arthurian Legend",
  "authorKo": "아서왕 전설",
  "country": "United Kingdom",
  "emoji": "⚔️",
  "color": "#514979",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 207,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "lobo-the-king-of-currumpaw",
  "title": "Lobo, the King of Currumpaw",
  "titleKo": "시턴 동물기: 늑대 왕 로보",
  "author": "Ernest Thompson Seton",
  "authorKo": "어니스트 톰프슨 시턴",
  "country": "Canada",
  "emoji": "🐺",
  "color": "#465C51",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 221,
  "places": [
   "Canada",
   "United States"
  ]
 },
 {
  "id": "the-nine-tailed-fox",
  "title": "The Nine-Tailed Fox",
  "titleKo": "구미호(여우 누이)",
  "author": "Korean Folktale",
  "authorKo": "한국 전래동화",
  "country": "South Korea",
  "emoji": "🦊",
  "color": "#86442F",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 232,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-shower",
  "title": "The Shower",
  "titleKo": "소나기",
  "author": "Hwang Sun-won",
  "authorKo": "황순원",
  "country": "South Korea",
  "emoji": "🌧️",
  "color": "#416863",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 221,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-tempest",
  "title": "The Tempest",
  "titleKo": "템페스트",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "🌊",
  "color": "#245B69",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 227,
  "places": [
   "United Kingdom",
   "Italy"
  ]
 },
 {
  "id": "twelfth-night",
  "title": "Twelfth Night",
  "titleKo": "십이야",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "🎭",
  "color": "#804661",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 208,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "two-years-vacation",
  "title": "Two Years’ Vacation",
  "titleKo": "15소년 표류기",
  "author": "Jules Verne",
  "authorKo": "쥘 베른",
  "country": "France",
  "emoji": "⛵",
  "color": "#23617B",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 227,
  "places": [
   "France",
   "New Zealand"
  ]
 },
 {
  "id": "water-margin",
  "title": "Water Margin",
  "titleKo": "수호지",
  "author": "Shi Nai’an",
  "authorKo": "시내암",
  "country": "China",
  "emoji": "🐅",
  "color": "#765031",
  "cefr": "A2",
  "lexile": "약 620L",
  "words": 212,
  "places": [
   "China"
  ]
 },
 {
  "id": "almond",
  "title": "Almond",
  "titleKo": "아몬드",
  "author": "Sohn Won-pyung",
  "authorKo": "손원평",
  "country": "South Korea",
  "emoji": "🌰",
  "color": "#805039",
  "cefr": "B1",
  "lexile": "약 800L",
  "words": 281,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "julius-caesar",
  "title": "Julius Caesar",
  "titleKo": "줄리어스 시저",
  "author": "William Shakespeare",
  "authorKo": "윌리엄 셰익스피어",
  "country": "United Kingdom",
  "emoji": "🏛️",
  "color": "#614963",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 280,
  "places": [
   "United Kingdom",
   "Italy"
  ]
 },
 {
  "id": "the-black-cat",
  "title": "The Black Cat",
  "titleKo": "검은 고양이",
  "author": "Edgar Allan Poe",
  "authorKo": "에드거 앨런 포",
  "country": "United States",
  "emoji": "🐈‍⬛",
  "color": "#34485C",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 300,
  "places": [
   "United States"
  ]
 },
 {
  "id": "david-copperfield",
  "title": "David Copperfield",
  "titleKo": "데이비드 코퍼필드",
  "author": "Charles Dickens",
  "authorKo": "찰스 디킨스",
  "country": "United Kingdom",
  "emoji": "📚",
  "color": "#405C55",
  "cefr": "B2",
  "lexile": "약 980L",
  "words": 368,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "war-and-peace",
  "title": "War and Peace",
  "titleKo": "전쟁과 평화",
  "author": "Leo Tolstoy",
  "authorKo": "레프 톨스토이",
  "country": "Russia",
  "emoji": "🕊️",
  "color": "#425F70",
  "cefr": "B2",
  "lexile": "약 1010L",
  "words": 368,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "a-successful-life",
  "title": "A Successful Life",
  "titleKo": "성공한 인생",
  "author": "Kim Dong-sik",
  "authorKo": "김동식",
  "country": "South Korea",
  "emoji": "📅",
  "color": "#465982",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 218,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-week-without-yonggi",
  "title": "A Week Without Yonggi",
  "titleKo": "용기 없는 일주일",
  "author": "Jeong Eun-suk",
  "authorKo": "정은숙",
  "country": "South Korea",
  "emoji": "🔎",
  "color": "#395673",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 207,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "and-then-pumpkin-man-appeared",
  "title": "And Then Pumpkin Man Appeared",
  "titleKo": "그리고 펌킨맨이 나타났다",
  "author": "Yu So-jeong",
  "authorKo": "유소정",
  "country": "South Korea",
  "emoji": "🎃",
  "color": "#87482E",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 229,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "erasing-you-from-the-world",
  "title": "Black Box: Erasing You from the World",
  "titleKo": "블랙박스: 세상에서 너를 지우려면",
  "author": "Hwang Ji-young",
  "authorKo": "황지영",
  "country": "South Korea",
  "emoji": "🍂",
  "color": "#805044",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 212,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "hooked-on-poems",
  "title": "Somehow Hooked on Poems",
  "titleKo": "어쩌다 시에 꽂혀서는",
  "author": "Jeong Yeon-cheol",
  "authorKo": "정연철",
  "country": "South Korea",
  "emoji": "📖",
  "color": "#42665D",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 223,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "hulhul",
  "title": "Hulhul",
  "titleKo": "훌훌",
  "author": "Moon Kyung-min",
  "authorKo": "문경민",
  "country": "South Korea",
  "emoji": "🪶",
  "color": "#386560",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 206,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "i-see-lies",
  "title": "I See Lies, but I Love Honest You",
  "titleKo": "거짓말이 보이는 나는, 솔직한 너에게 사랑을 했다",
  "author": "Mina Sakurai",
  "authorKo": "사쿠라이 미나",
  "country": "Japan",
  "emoji": "🐈",
  "color": "#346361",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 208,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "i-will-cross-the-world-to-you",
  "title": "I Will Cross the World to You",
  "titleKo": "세계를 건너 너에게 갈게",
  "author": "Lee Kkoch-nim",
  "authorKo": "이꽃님",
  "country": "South Korea",
  "emoji": "✉️",
  "color": "#525888",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 220,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "nana-of-the-red-roof",
  "title": "Nana of the Red Roof",
  "titleKo": "빨간 지붕의 나나",
  "author": "Seon Ja-eun",
  "authorKo": "선자은",
  "country": "South Korea",
  "emoji": "🏠",
  "color": "#904743",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 210,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "nana",
  "title": "Nana",
  "titleKo": "나나",
  "author": "Lee Hee-young",
  "authorKo": "이희영",
  "country": "South Korea",
  "emoji": "🪞",
  "color": "#525584",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 211,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "sunrye-house",
  "title": "Sunrye House",
  "titleKo": "순례 주택",
  "author": "Yu Eun-sil",
  "authorKo": "유은실",
  "country": "South Korea",
  "emoji": "🏘️",
  "color": "#376555",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 219,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-boy-who-swallowed-sound",
  "title": "The Boy Who Swallowed Sound",
  "titleKo": "소리를 삼킨 소년",
  "author": "Bu Yeon-jeong",
  "authorKo": "부연정",
  "country": "South Korea",
  "emoji": "🌌",
  "color": "#304868",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 208,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-dallergut-dream-department-store",
  "title": "The DallerGut Dream Department Store",
  "titleKo": "달러구트 꿈 백화점",
  "author": "Lee Mi-ye",
  "authorKo": "이미예",
  "country": "South Korea",
  "emoji": "🌙",
  "color": "#514779",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 210,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-gumiho-restaurant",
  "title": "The Gumiho Restaurant",
  "titleKo": "구미호 식당",
  "author": "Park Hyun-sook",
  "authorKo": "박현숙",
  "country": "South Korea",
  "emoji": "🦊",
  "color": "#89502E",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 210,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-lake",
  "title": "The Lake",
  "titleKo": "호수의 일",
  "author": "Lee Hyun",
  "authorKo": "이현",
  "country": "South Korea",
  "emoji": "🍂",
  "color": "#406581",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 216,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-last-event",
  "title": "The Last Event",
  "titleKo": "마지막 이벤트",
  "author": "Yu Eun-sil",
  "authorKo": "유은실",
  "country": "South Korea",
  "emoji": "📦",
  "color": "#72516A",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 207,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-long-long-night",
  "title": "The Long, Long Night",
  "titleKo": "긴긴밤",
  "author": "Luli",
  "authorKo": "루리",
  "country": "South Korea",
  "emoji": "🦏",
  "color": "#365979",
  "cefr": "A2",
  "lexile": "약 580L",
  "words": 213,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-looks-rental-shop",
  "title": "The Looks Rental Shop",
  "titleKo": "외모 대여점",
  "author": "Hirochika Ishikawa",
  "authorKo": "이시카와 히로치카",
  "country": "Japan",
  "emoji": "🦊",
  "color": "#804F42",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 227,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "the-second-chance-convenience-store",
  "title": "The Second Chance Convenience Store",
  "titleKo": "불편한 편의점",
  "author": "Kim Ho-yeon",
  "authorKo": "김호연",
  "country": "South Korea",
  "emoji": "🏪",
  "color": "#326763",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 214,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "wandeuk",
  "title": "Wandeuk",
  "titleKo": "완득이",
  "author": "Kim Ryeo-ryeong",
  "authorKo": "김려령",
  "country": "South Korea",
  "emoji": "🥊",
  "color": "#804937",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 209,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "welcome-to-the-hyunam-dong-bookshop",
  "title": "Welcome to the Hyunam-dong Bookshop",
  "titleKo": "어서 오세요, 휴남동 서점입니다",
  "author": "Hwang Bo-reum",
  "authorKo": "황보름",
  "country": "South Korea",
  "emoji": "☕",
  "color": "#765342",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 207,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "you-wont-remember",
  "title": "You Won’t Remember",
  "titleKo": "너는 기억 못하겠지만",
  "author": "Fujimaru",
  "authorKo": "후지마루",
  "country": "Japan",
  "emoji": "🌙",
  "color": "#575284",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 214,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "youre-a-wheel-lily-too",
  "title": "You’re a Wheel Lily, Too",
  "titleKo": "너도 하늘말나리야",
  "author": "Lee Geum-yi",
  "authorKo": "이금이",
  "country": "South Korea",
  "emoji": "🌺",
  "color": "#805047",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 217,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "yuwon",
  "title": "Yuwon",
  "titleKo": "유원",
  "author": "Baek On-yu",
  "authorKo": "백온유",
  "country": "South Korea",
  "emoji": "🌿",
  "color": "#446653",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 213,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "paint",
  "title": "Paint",
  "titleKo": "페인트",
  "author": "Lee Hee-young",
  "authorKo": "이희영",
  "country": "South Korea",
  "emoji": "💬",
  "color": "#386176",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 258,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-kid-i-want-to-kill",
  "title": "The Kid I Want to Kill",
  "titleKo": "죽이고 싶은 아이",
  "author": "Lee Kkoch-nim",
  "authorKo": "이꽃님",
  "country": "South Korea",
  "emoji": "🎙️",
  "color": "#465575",
  "cefr": "B1",
  "lexile": "약 830L",
  "words": 255,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-picture-bride",
  "title": "The Picture Bride",
  "titleKo": "알로하, 나의 엄마들",
  "author": "Lee Geum-yi",
  "authorKo": "이금이",
  "country": "South Korea",
  "emoji": "🌊",
  "color": "#286568",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 262,
  "places": [
   "South Korea",
   "United States"
  ]
 },
 {
  "id": "to-every-you-ive-loved-before",
  "title": "To Every You I’ve Loved Before",
  "titleKo": "내가 사랑했던 모든 너에게",
  "author": "Yomoji Otono",
  "authorKo": "오토노 요모지",
  "country": "Japan",
  "emoji": "🌌",
  "color": "#454575",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 260,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "because-of-winn-dixie",
  "title": "Because of Winn-Dixie",
  "titleKo": "내 친구 윈딕시",
  "author": "Kate DiCamillo",
  "authorKo": "케이트 디카밀로",
  "country": "United States",
  "emoji": "🐶",
  "color": "#49694C",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 236,
  "places": [
   "United States"
  ]
 },
 {
  "id": "cherry-shrimp",
  "title": "Cherry Shrimp: This Post Is Private",
  "titleKo": "체리새우: 비밀글입니다",
  "author": "Hwang Young-mi",
  "authorKo": "황영미",
  "country": "South Korea",
  "emoji": "🦐",
  "color": "#8B4958",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 232,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "how-to-steal-a-dog",
  "title": "How to Steal a Dog",
  "titleKo": "개를 훔치는 완벽한 방법",
  "author": "Barbara O’Connor",
  "authorKo": "바바라 오코너",
  "country": "United States",
  "emoji": "🐕",
  "color": "#825334",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 232,
  "places": [
   "United States"
  ]
 },
 {
  "id": "mixed-up-files",
  "title": "From the Mixed-Up Files of Mrs. Basil E. Frankweiler",
  "titleKo": "클로디아의 비밀",
  "author": "E. L. Konigsburg",
  "authorKo": "E. L. 코닉스버그",
  "country": "United States",
  "emoji": "⛲",
  "color": "#675178",
  "cefr": "A2",
  "lexile": "약 610L",
  "words": 245,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-bicycle-thief",
  "title": "The Bicycle Thief",
  "titleKo": "자전거 도둑",
  "author": "Park Wan-suh",
  "authorKo": "박완서",
  "country": "South Korea",
  "emoji": "🚲",
  "color": "#41636D",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 245,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-hen-who-dreamed-she-could-fly",
  "title": "The Hen Who Dreamed She Could Fly",
  "titleKo": "마당을 나온 암탉",
  "author": "Hwang Sun-mi",
  "authorKo": "황선미",
  "country": "South Korea",
  "emoji": "🐣",
  "color": "#446948",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 227,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "totto-chan",
  "title": "Totto-chan: The Little Girl at the Window",
  "titleKo": "창가의 토토",
  "author": "Tetsuko Kuroyanagi",
  "authorKo": "구로야나기 테쓰코",
  "country": "Japan",
  "emoji": "🚃",
  "color": "#34645C",
  "cefr": "A2",
  "lexile": "약 590L",
  "words": 237,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "wanini-the-blue-lion",
  "title": "Wanini, the Blue Lion",
  "titleKo": "푸른 사자 와니니",
  "author": "Lee Hyun",
  "authorKo": "이현",
  "country": "South Korea",
  "emoji": "🦁",
  "color": "#80532E",
  "cefr": "A2",
  "lexile": "약 600L",
  "words": 230,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-thousand-blues",
  "title": "A Thousand Blues",
  "titleKo": "천 개의 파랑",
  "author": "Cheon Seon-ran",
  "authorKo": "천선란",
  "country": "South Korea",
  "emoji": "🐎",
  "color": "#345E86",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 291,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "i-am-malala",
  "title": "I Am Malala",
  "titleKo": "나는 말랄라",
  "author": "Malala Yousafzai",
  "authorKo": "말랄라 유사프자이",
  "country": "Pakistan",
  "emoji": "📚",
  "color": "#326B63",
  "cefr": "B1",
  "lexile": "약 820L",
  "words": 285,
  "places": [
   "Pakistan"
  ]
 },
 {
  "id": "our-twisted-hero",
  "title": "Our Twisted Hero",
  "titleKo": "우리들의 일그러진 영웅",
  "author": "Yi Mun-yol",
  "authorKo": "이문열",
  "country": "South Korea",
  "emoji": "🏫",
  "color": "#475878",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 279,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-lightning-thief",
  "title": "Percy Jackson and the Lightning Thief",
  "titleKo": "퍼시 잭슨과 번개 도둑",
  "author": "Rick Riordan",
  "authorKo": "릭 라이어던",
  "country": "United States",
  "emoji": "⚡",
  "color": "#354D78",
  "cefr": "B1",
  "lexile": "약 840L",
  "words": 301,
  "places": [
   "United States"
  ]
 },
 {
  "id": "tuck-everlasting",
  "title": "Tuck Everlasting",
  "titleKo": "트리갭의 샘물",
  "author": "Natalie Babbitt",
  "authorKo": "나탈리 배비트",
  "country": "United States",
  "emoji": "🐸",
  "color": "#396350",
  "cefr": "B1",
  "lexile": "약 850L",
  "words": 310,
  "places": [
   "United States"
  ]
 }
];
