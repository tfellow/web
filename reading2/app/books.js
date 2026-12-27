// 글 목록(카탈로그). tools/build.py 가 만들어요. 본문은 books/<id>.js 에 있어요.
// cefr 는 A0(Pre-A1) / A1 / A2 / B1 / B2 / C1 중 하나. Supabase 의 r2_books / r2_quiz_questions 에도 같은 id 로 등록해요.
// places: 여권 도장 후보 나라. 첫 번째가 글의 대표 나라(기본값). Supabase r2_books.places 와 같게 맞춰요.
window.BOOKS = [
 {
  "id": "a-bird-on-one-leg",
  "title": "A Bird on One Leg",
  "titleKo": "한 다리로 서 있는 새",
  "emoji": "🦩",
  "color": "#B34B6B",
  "cefr": "A0",
  "words": 86,
  "places": []
 },
 {
  "id": "days-of-the-week",
  "title": "The Seven Days of the Week",
  "titleKo": "일주일의 일곱 요일",
  "country": "United Kingdom",
  "emoji": "📅",
  "color": "#3f6fa8",
  "cefr": "A0",
  "words": 78,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "how-many-outfits",
  "title": "How Many Outfits?",
  "titleKo": "옷을 몇 가지로 입을 수 있을까?",
  "emoji": "👕",
  "color": "#56395C",
  "cefr": "A0",
  "words": 85,
  "places": []
 },
 {
  "id": "many-jobs",
  "title": "Many Jobs",
  "titleKo": "여러 가지 직업",
  "emoji": "👩‍🚒",
  "color": "#a3431f",
  "cefr": "A0",
  "words": 80,
  "places": []
 },
 {
  "id": "read-it-backward",
  "title": "Read It Backward!",
  "titleKo": "거꾸로 읽어 봐요!",
  "emoji": "🔤",
  "color": "#414675",
  "cefr": "A0",
  "words": 81,
  "places": []
 },
 {
  "id": "sand-in-a-glass",
  "title": "Sand in a Glass",
  "titleKo": "유리병 속의 모래",
  "emoji": "⏳",
  "color": "#644B30",
  "cefr": "A0",
  "words": 77,
  "places": []
 },
 {
  "id": "secret-of-a-die",
  "title": "The Secret of a Die",
  "titleKo": "주사위에 숨은 비밀",
  "emoji": "🎲",
  "color": "#7A2E3A",
  "cefr": "A0",
  "words": 85,
  "places": []
 },
 {
  "id": "swimming-pigs-in-the-sea",
  "title": "Swimming Pigs in the Sea",
  "titleKo": "바다에서 헤엄치는 돼지들",
  "country": "Bahamas",
  "emoji": "🐷",
  "color": "#1F6F8B",
  "cefr": "A0",
  "words": 85,
  "places": [
   "Bahamas"
  ]
 },
 {
  "id": "two-socks-one-pair",
  "title": "Two Socks, One Pair",
  "titleKo": "양말 두 짝이 한 켤레",
  "emoji": "🧦",
  "color": "#3B4A7A",
  "cefr": "A0",
  "words": 83,
  "places": []
 },
 {
  "id": "a-koala-is-not-a-bear",
  "title": "A Koala Is Not a Bear",
  "titleKo": "코알라는 곰이 아니에요",
  "country": "Australia",
  "emoji": "🐨",
  "color": "#305746",
  "cefr": "A0",
  "words": 90,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "about-insects",
  "title": "About Insects",
  "titleKo": "곤충에 대해",
  "emoji": "🐞",
  "color": "#8a3a2a",
  "cefr": "A0",
  "words": 71,
  "places": []
 },
 {
  "id": "animals-and-their-babies",
  "title": "Animals and Their Babies",
  "titleKo": "동물과 아기",
  "country": "Australia",
  "emoji": "🐣",
  "color": "#2f8a6b",
  "cefr": "A0",
  "words": 77,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "animals-of-the-night",
  "title": "Animals of the Night",
  "titleKo": "밤에 활동하는 동물들",
  "emoji": "🦉",
  "color": "#253456",
  "cefr": "A0",
  "words": 79,
  "places": []
 },
 {
  "id": "animals-of-the-savanna",
  "title": "Animals of the Savanna",
  "titleKo": "사바나의 동물들",
  "country": "Kenya",
  "emoji": "🦁",
  "color": "#8B4513",
  "cefr": "A0",
  "words": 79,
  "places": [
   "Kenya"
  ]
 },
 {
  "id": "big-ears-in-the-desert",
  "title": "Big Ears in the Desert",
  "titleKo": "사막여우의 큰 귀",
  "country": "Algeria",
  "emoji": "🦊",
  "color": "#8B5A2B",
  "cefr": "A0",
  "words": 89,
  "places": [
   "Algeria"
  ]
 },
 {
  "id": "butterflies",
  "title": "Butterflies",
  "titleKo": "나비",
  "emoji": "🦋",
  "color": "#7a3a6a",
  "cefr": "A0",
  "words": 81,
  "places": []
 },
 {
  "id": "cactuses",
  "title": "Cactuses",
  "titleKo": "선인장",
  "emoji": "🌵",
  "color": "#5a6a2a",
  "cefr": "A0",
  "words": 86,
  "places": []
 },
 {
  "id": "color-mixing",
  "title": "Color Mixing",
  "titleKo": "색 섞기",
  "emoji": "🎨",
  "color": "#6a3a6a",
  "cefr": "A0",
  "words": 84,
  "places": []
 },
 {
  "id": "gravity",
  "title": "Gravity",
  "titleKo": "중력",
  "emoji": "🍎",
  "color": "#7a2a2a",
  "cefr": "A0",
  "words": 80,
  "places": []
 },
 {
  "id": "healthy-teeth",
  "title": "Healthy Teeth",
  "titleKo": "건강한 치아",
  "emoji": "🦷",
  "color": "#2a6a7a",
  "cefr": "A0",
  "words": 94,
  "places": []
 },
 {
  "id": "jungle",
  "title": "Jungle",
  "titleKo": "정글",
  "emoji": "🐒",
  "color": "#2f6b3a",
  "cefr": "A0",
  "words": 69,
  "places": []
 },
 {
  "id": "little-bumps-when-i-am-cold",
  "title": "Little Bumps When I Am Cold",
  "titleKo": "추우면 피부에 작은 돌기가 돋아요",
  "emoji": "🥶",
  "color": "#28566A",
  "cefr": "A0",
  "words": 84,
  "places": []
 },
 {
  "id": "my-nails-grow",
  "title": "My Nails Grow",
  "titleKo": "내 손톱이 자라요",
  "emoji": "💅",
  "color": "#8A3F5B",
  "cefr": "A0",
  "words": 86,
  "places": []
 },
 {
  "id": "rainbows",
  "title": "Rainbows",
  "titleKo": "무지개",
  "emoji": "🌈",
  "color": "#2a5a8a",
  "cefr": "A0",
  "words": 89,
  "places": []
 },
 {
  "id": "ring-tailed-lemurs",
  "title": "Ring-Tailed Lemurs",
  "titleKo": "줄무늬 꼬리를 가진 여우원숭이",
  "country": "Madagascar",
  "emoji": "🐒",
  "color": "#365243",
  "cefr": "A0",
  "words": 80,
  "places": [
   "Madagascar"
  ]
 },
 {
  "id": "sea-star-has-no-head",
  "title": "A Sea Star Has No Head",
  "titleKo": "불가사리에는 머리가 없어요",
  "emoji": "⭐",
  "color": "#A0522D",
  "cefr": "A0",
  "words": 90,
  "places": []
 },
 {
  "id": "shadows",
  "title": "Shadows",
  "titleKo": "그림자",
  "emoji": "☀️",
  "color": "#263B59",
  "cefr": "A0",
  "words": 79,
  "places": []
 },
 {
  "id": "slow-sloths",
  "title": "Slow, Slow Sloths",
  "titleKo": "느릿느릿 나무늘보",
  "country": "Costa Rica",
  "emoji": "🦥",
  "color": "#3F5A36",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Costa Rica"
  ]
 },
 {
  "id": "some-kinds-of-dinosaurs",
  "title": "Some Kinds of Dinosaurs",
  "titleKo": "공룡의 몇 가지 종류",
  "emoji": "🦖",
  "color": "#4a6a2a",
  "cefr": "A0",
  "words": 73,
  "places": []
 },
 {
  "id": "the-water-cycle-a0",
  "title": "The Water Cycle",
  "titleKo": "물의 순환",
  "emoji": "💧",
  "color": "#1f5f8b",
  "cefr": "A0",
  "words": 71,
  "places": []
 },
 {
  "id": "trees-and-us",
  "title": "Trees and Us",
  "titleKo": "나무와 우리",
  "emoji": "🌳",
  "color": "#24543D",
  "cefr": "A0",
  "words": 82,
  "places": []
 },
 {
  "id": "uyuni-salt-mirror",
  "title": "A Giant Mirror Made of Salt",
  "titleKo": "소금으로 만든 거대한 하늘 거울",
  "country": "Bolivia",
  "emoji": "🪞",
  "color": "#245071",
  "cefr": "A0",
  "words": 76,
  "places": [
   "Bolivia"
  ]
 },
 {
  "id": "wash-your-hands",
  "title": "Wash Your Hands!",
  "titleKo": "손을 씻어요!",
  "emoji": "🧼",
  "color": "#2f7a5b",
  "cefr": "A0",
  "words": 90,
  "places": []
 },
 {
  "id": "weather",
  "title": "Weather",
  "titleKo": "날씨",
  "country": "South Korea",
  "emoji": "☀️",
  "color": "#2a5a8a",
  "cefr": "A0",
  "words": 79,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "whales",
  "title": "Whales",
  "titleKo": "고래",
  "emoji": "🐳",
  "color": "#1f4f7a",
  "cefr": "A0",
  "words": 84,
  "places": []
 },
 {
  "id": "winter-sleepers",
  "title": "Winter Sleepers",
  "titleKo": "겨울잠을 자는 동물들",
  "emoji": "🦔",
  "color": "#5A4636",
  "cefr": "A0",
  "words": 77,
  "places": []
 },
 {
  "id": "your-body",
  "title": "Your Body",
  "titleKo": "여러분의 몸",
  "emoji": "🧍",
  "color": "#8a2a3a",
  "cefr": "A0",
  "words": 89,
  "places": []
 },
 {
  "id": "astronauts",
  "title": "Astronauts",
  "titleKo": "우주비행사",
  "emoji": "🚀",
  "color": "#1B2A4A",
  "cefr": "A0",
  "words": 84,
  "places": []
 },
 {
  "id": "comet-star-with-a-tail",
  "title": "A Star with a Tail?",
  "titleKo": "꼬리가 달린 별일까?",
  "emoji": "☄️",
  "color": "#2B3A67",
  "cefr": "A0",
  "words": 90,
  "places": []
 },
 {
  "id": "red-planet-with-two-moons",
  "title": "A Red Planet with Two Moons",
  "titleKo": "달이 두 개인 붉은 행성",
  "emoji": "🔴",
  "color": "#8E3A20",
  "cefr": "A0",
  "words": 88,
  "places": []
 },
 {
  "id": "saturn-and-its-icy-rings",
  "title": "Saturn and Its Icy Rings",
  "titleKo": "토성과 얼음 고리",
  "emoji": "🪐",
  "color": "#493D69",
  "cefr": "A0",
  "words": 81,
  "places": []
 },
 {
  "id": "spoon-in-space",
  "title": "A Spoon in Space",
  "titleKo": "우주에서 쓰는 숟가락",
  "emoji": "🥄",
  "color": "#1F3A5F",
  "cefr": "A0",
  "words": 81,
  "places": []
 },
 {
  "id": "the-moon",
  "title": "The Moon",
  "titleKo": "달",
  "emoji": "🌙",
  "color": "#2c3470",
  "cefr": "A0",
  "words": 89,
  "places": []
 },
 {
  "id": "what-can-you-see-in-the-sky",
  "title": "What Can You See in the Sky?",
  "titleKo": "하늘에서 무엇을 볼 수 있을까요?",
  "emoji": "🌤️",
  "color": "#2c3470",
  "cefr": "A0",
  "words": 74,
  "places": []
 },
 {
  "id": "american-indians",
  "title": "American Indians",
  "titleKo": "아메리카 원주민",
  "country": "United States",
  "emoji": "🪶",
  "color": "#7a4a2a",
  "cefr": "A0",
  "words": 83,
  "places": [
   "United States"
  ]
 },
 {
  "id": "shoes-made-of-wood",
  "title": "Shoes Made of Wood",
  "titleKo": "나무로 만든 신발",
  "country": "Netherlands",
  "emoji": "👞",
  "color": "#A2591C",
  "cefr": "A0",
  "words": 86,
  "places": [
   "Netherlands"
  ]
 },
 {
  "id": "the-pyramids-of-egypt",
  "title": "The Pyramids of Egypt",
  "titleKo": "이집트의 피라미드",
  "country": "Egypt",
  "emoji": "🔺",
  "color": "#9a6a2f",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Egypt"
  ]
 },
 {
  "id": "christmas-day",
  "title": "Christmas Day",
  "titleKo": "크리스마스",
  "country": "United Kingdom",
  "emoji": "🎄",
  "color": "#b8432f",
  "cefr": "A0",
  "words": 79,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "floating-lights-on-the-river",
  "title": "Floating Lights on the River",
  "titleKo": "강물에 띄우는 태국의 등불",
  "country": "Thailand",
  "emoji": "🪷",
  "color": "#4B3B78",
  "cefr": "A0",
  "words": 82,
  "places": [
   "Thailand"
  ]
 },
 {
  "id": "giant-snow-art-in-sapporo",
  "title": "Giant Snow Art in Sapporo",
  "titleKo": "삿포로의 거대한 눈 조각 축제",
  "country": "Japan",
  "emoji": "⛄",
  "color": "#2F5D8A",
  "cefr": "A0",
  "words": 85,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "green-st-patricks-day",
  "title": "A Green St. Patrick's Day",
  "titleKo": "온 세상이 초록빛, 성 패트릭의 날",
  "country": "Ireland",
  "emoji": "☘️",
  "color": "#1F6F4A",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Ireland",
   "United States"
  ]
 },
 {
  "id": "holidays",
  "title": "Holidays",
  "titleKo": "명절과 기념일",
  "country": "South Korea",
  "emoji": "🎉",
  "color": "#a3334a",
  "cefr": "A0",
  "words": 78,
  "places": [
   "South Korea",
   "United States"
  ]
 },
 {
  "id": "midsummer-in-sweden",
  "title": "Midsummer: Flowers and Dancing in Sweden",
  "titleKo": "가장 긴 낮을 축하하는 스웨덴의 하지 축제",
  "country": "Sweden",
  "emoji": "🌼",
  "color": "#28526C",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Sweden"
  ]
 },
 {
  "id": "bread-called-life-in-egypt",
  "title": "Bread Called Life in Egypt",
  "titleKo": "이집트에서 '생명'이라 불리는 빵",
  "country": "Egypt",
  "emoji": "🫓",
  "color": "#705128",
  "cefr": "A0",
  "words": 79,
  "places": [
   "Egypt"
  ]
 },
 {
  "id": "breakfast-around-the-world",
  "title": "Breakfast Around the World",
  "titleKo": "세계의 아침 식사",
  "country": "Japan",
  "emoji": "🍚",
  "color": "#245247",
  "cefr": "A0",
  "words": 80,
  "places": [
   "Japan",
   "Mexico",
   "South Korea"
  ]
 },
 {
  "id": "bungeoppang-fish-shaped-snack",
  "title": "Bungeoppang: A Warm Fish-Shaped Snack",
  "titleKo": "겨울에 먹는 물고기 모양 붕어빵",
  "country": "South Korea",
  "emoji": "🐟",
  "color": "#8A4B1F",
  "cefr": "A0",
  "words": 88,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "cinnamon-from-tree-bark",
  "title": "Cinnamon: Sweet Spice from Tree Bark",
  "titleKo": "나무껍질로 만드는 향신료 계피",
  "country": "Sri Lanka",
  "emoji": "🌲",
  "color": "#71432F",
  "cefr": "A0",
  "words": 80,
  "places": [
   "Sri Lanka"
  ]
 },
 {
  "id": "flour",
  "title": "Flour",
  "titleKo": "밀가루",
  "emoji": "🌾",
  "color": "#8a6a1a",
  "cefr": "A0",
  "words": 85,
  "places": []
 },
 {
  "id": "fruit-with-seeds-on-the-outside",
  "title": "A Fruit with Seeds on the Outside?",
  "titleKo": "씨가 겉에 붙은 과일일까?",
  "emoji": "🍓",
  "color": "#81394D",
  "cefr": "A0",
  "words": 76,
  "places": []
 },
 {
  "id": "lunch-box-from-japan",
  "title": "A Lunch Box from Japan",
  "titleKo": "일본의 도시락, 벤토",
  "country": "Japan",
  "emoji": "🍱",
  "color": "#9A3B26",
  "cefr": "A0",
  "words": 89,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "pizza",
  "title": "Pizza from Italy",
  "titleKo": "이탈리아에서 온 피자",
  "country": "Italy",
  "emoji": "🍕",
  "color": "#c9722f",
  "cefr": "A0",
  "words": 83,
  "places": [
   "Italy",
   "United States"
  ]
 },
 {
  "id": "popcorn-pop",
  "title": "Pop! Goes the Corn",
  "titleKo": "펑! 팝콘은 어떻게 터질까요?",
  "emoji": "🍿",
  "color": "#714121",
  "cefr": "A0",
  "words": 79,
  "places": []
 },
 {
  "id": "tofu-from-beans",
  "title": "Tofu: Soft White Blocks from Beans",
  "titleKo": "콩으로 만드는 부드러운 두부",
  "country": "China",
  "emoji": "🫘",
  "color": "#385947",
  "cefr": "A0",
  "words": 89,
  "places": [
   "China"
  ]
 },
 {
  "id": "how-a-paper-clip-holds-on",
  "title": "How a Paper Clip Holds On",
  "titleKo": "클립은 어떻게 종이를 붙잡을까?",
  "emoji": "📎",
  "color": "#4A5F78",
  "cefr": "A0",
  "words": 88,
  "places": []
 },
 {
  "id": "open-and-close-a-zipper",
  "title": "Open and Close a Zipper",
  "titleKo": "지퍼를 올리고 내려요",
  "emoji": "🤐",
  "color": "#3D4A73",
  "cefr": "A0",
  "words": 84,
  "places": []
 },
 {
  "id": "railroads",
  "title": "Railroads",
  "titleKo": "철도",
  "country": "United Kingdom",
  "emoji": "🚂",
  "color": "#3a4a5a",
  "cefr": "A0",
  "words": 92,
  "places": [
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "robots",
  "title": "Robots",
  "titleKo": "로봇",
  "emoji": "🤖",
  "color": "#214A63",
  "cefr": "A0",
  "words": 85,
  "places": []
 },
 {
  "id": "technology",
  "title": "Technology",
  "titleKo": "기술",
  "emoji": "💻",
  "color": "#2a3a5a",
  "cefr": "A0",
  "words": 85,
  "places": []
 },
 {
  "id": "the-pencil",
  "title": "The Pencil",
  "titleKo": "연필",
  "country": "United Kingdom",
  "emoji": "✏️",
  "color": "#6b5aa8",
  "cefr": "A0",
  "words": 77,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "the-wheel",
  "title": "The Wheel",
  "titleKo": "바퀴",
  "emoji": "🛞",
  "color": "#5a4a3a",
  "cefr": "A0",
  "words": 84,
  "places": []
 },
 {
  "id": "abebe-bikila-barefoot-champion",
  "title": "Abebe Bikila: The Barefoot Champion",
  "titleKo": "맨발로 금메달을 딴 아베베 비킬라",
  "country": "Ethiopia",
  "emoji": "🏃",
  "color": "#25483D",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Ethiopia",
   "Italy"
  ]
 },
 {
  "id": "astrid-lindgren-and-pippi",
  "title": "Astrid Lindgren and Pippi Longstocking",
  "titleKo": "삐삐 이야기를 만든 아스트리드 린드그렌",
  "country": "Sweden",
  "emoji": "👧",
  "color": "#B5492E",
  "cefr": "A0",
  "words": 90,
  "places": [
   "Sweden"
  ]
 },
 {
  "id": "beatrix-potter-and-her-rabbits",
  "title": "Beatrix Potter and Her Rabbits",
  "titleKo": "베아트릭스 포터: 토끼를 그리고 자연을 지킨 작가",
  "country": "United Kingdom",
  "emoji": "🐰",
  "color": "#5B6E3A",
  "cefr": "A0",
  "words": 84,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "christopher-columbus",
  "title": "Christopher Columbus",
  "titleKo": "크리스토퍼 콜럼버스",
  "country": "Italy",
  "emoji": "⛵",
  "color": "#2a4a6a",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Italy",
   "Spain"
  ]
 },
 {
  "id": "george-washington",
  "title": "George Washington",
  "titleKo": "조지 워싱턴",
  "country": "United States",
  "emoji": "🎩",
  "color": "#3a3a4a",
  "cefr": "A0",
  "words": 91,
  "places": [
   "United States",
   "United Kingdom"
  ]
 },
 {
  "id": "king-sejong-and-hangeul",
  "title": "King Sejong and Hangeul",
  "titleKo": "세종대왕과 한글",
  "country": "South Korea",
  "emoji": "👑",
  "color": "#a8842f",
  "cefr": "A0",
  "words": 81,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "pele-king-of-football",
  "title": "Pelé, King of Football",
  "titleKo": "펠레: 양말 공으로 연습한 세계 축구왕",
  "country": "Brazil",
  "emoji": "⚽",
  "color": "#1E6B3C",
  "cefr": "A0",
  "words": 86,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "bojagi-square-cloths",
  "title": "Bojagi: Square Cloths That Wrap Anything",
  "titleKo": "무엇이든 감싸는 네모난 천, 보자기",
  "country": "South Korea",
  "emoji": "🎁",
  "color": "#A33B5B",
  "cefr": "A0",
  "words": 89,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "bright-houses-in-greenland",
  "title": "Bright Houses in Greenland",
  "titleKo": "눈 덮인 그린란드의 알록달록한 집들",
  "country": "Greenland",
  "emoji": "🏘️",
  "color": "#8C2F39",
  "cefr": "A0",
  "words": 91,
  "places": [
   "Greenland"
  ]
 },
 {
  "id": "dances-around-the-world",
  "title": "Dances Around the World",
  "titleKo": "세계 여러 나라의 춤",
  "country": "Spain",
  "emoji": "💃",
  "color": "#8B1E3F",
  "cefr": "A0",
  "words": 85,
  "places": [
   "Spain",
   "Argentina",
   "South Korea"
  ]
 },
 {
  "id": "dol-hareubang",
  "title": "Jeju's Stone Grandfathers",
  "titleKo": "돌하르방: 제주의 돌 할아버지",
  "country": "South Korea",
  "emoji": "🗿",
  "color": "#3E4448",
  "cefr": "A0",
  "words": 86,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "dolls-inside-a-doll",
  "title": "Dolls Inside a Doll",
  "titleKo": "인형 속의 인형, 마트료시카",
  "country": "Russia",
  "emoji": "🪆",
  "color": "#703B50",
  "cefr": "A0",
  "words": 79,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "dubai",
  "title": "Dubai",
  "titleKo": "두바이",
  "country": "United Arab Emirates",
  "emoji": "🏙️",
  "color": "#8a6a2a",
  "cefr": "A0",
  "words": 88,
  "places": [
   "United Arab Emirates"
  ]
 },
 {
  "id": "hello-around-the-world",
  "title": "Hello Around the World",
  "titleKo": "세계의 인사말",
  "country": "France",
  "emoji": "👋",
  "color": "#2f8a8a",
  "cefr": "A0",
  "words": 70,
  "places": [
   "France",
   "Spain",
   "Japan",
   "China",
   "South Korea"
  ]
 },
 {
  "id": "houses-painted-like-lace",
  "title": "Houses Painted Like Lace",
  "titleKo": "레이스 무늬를 그린 집들",
  "country": "Slovakia",
  "emoji": "🏠",
  "color": "#523B36",
  "cefr": "A0",
  "words": 84,
  "places": [
   "Slovakia"
  ]
 },
 {
  "id": "igloos-warm-houses-of-snow",
  "title": "Igloos: Warm Houses Made of Snow",
  "titleKo": "눈으로 짓는 따뜻한 집, 이글루",
  "country": "Canada",
  "emoji": "❄️",
  "color": "#28516A",
  "cefr": "A0",
  "words": 86,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "kinds-of-paintings",
  "title": "Kinds of Paintings",
  "titleKo": "그림의 종류",
  "emoji": "🖼️",
  "color": "#3a5a7a",
  "cefr": "A0",
  "words": 95,
  "places": []
 },
 {
  "id": "korean-subway",
  "title": "Korea's Clean, Fast Subways",
  "titleKo": "한국의 깨끗하고 빠른 지하철",
  "country": "South Korea",
  "emoji": "🚇",
  "color": "#24566B",
  "cefr": "A0",
  "words": 83,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "music-of-cuba",
  "title": "Music of Cuba",
  "titleKo": "쿠바의 음악",
  "country": "Cuba",
  "emoji": "🎵",
  "color": "#174D48",
  "cefr": "A0",
  "words": 75,
  "places": [
   "Cuba"
  ]
 },
 {
  "id": "musical-instruments",
  "title": "Musical Instruments",
  "titleKo": "악기",
  "country": "South Korea",
  "emoji": "🥁",
  "color": "#7a3a2a",
  "cefr": "A0",
  "words": 93,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "town-built-on-water",
  "title": "A Town Built on Water",
  "titleKo": "물 위에 세운 마을",
  "country": "Brunei",
  "emoji": "🛶",
  "color": "#8A4F2A",
  "cefr": "A0",
  "words": 81,
  "places": [
   "Brunei"
  ]
 },
 {
  "id": "tulips-and-windmills",
  "title": "Tulips and Windmills",
  "titleKo": "튤립과 풍차",
  "country": "Netherlands",
  "emoji": "🌷",
  "color": "#215B47",
  "cefr": "A0",
  "words": 78,
  "places": [
   "Netherlands"
  ]
 },
 {
  "id": "underwater-post-office",
  "title": "An Underwater Post Office",
  "titleKo": "바닷속에 있는 우체국",
  "country": "Vanuatu",
  "emoji": "📮",
  "color": "#0F5C7A",
  "cefr": "A0",
  "words": 91,
  "places": [
   "Vanuatu"
  ]
 },
 {
  "id": "a-book-has-an-address",
  "title": "A Book Has an Address",
  "titleKo": "도서관 책에도 주소가 있어요",
  "emoji": "📚",
  "color": "#3B5E3A",
  "cefr": "A0",
  "words": 88,
  "places": []
 },
 {
  "id": "lost-and-found-box",
  "title": "The Lost and Found Box",
  "titleKo": "잃어버린 물건을 찾는 상자",
  "emoji": "📦",
  "color": "#4A5D23",
  "cefr": "A0",
  "words": 90,
  "places": []
 },
 {
  "id": "recycling",
  "title": "Let's Recycle!",
  "titleKo": "분리배출을 해요!",
  "emoji": "♻️",
  "color": "#4f8a3c",
  "cefr": "A0",
  "words": 71,
  "places": []
 },
 {
  "id": "school-lunch-korea",
  "title": "School Lunch in Korea",
  "titleKo": "한국의 학교 급식",
  "country": "South Korea",
  "emoji": "🍱",
  "color": "#67402F",
  "cefr": "A0",
  "words": 77,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "draw-a-house-without-lifting",
  "title": "Can You Draw a House Without Lifting Your Pencil?",
  "titleKo": "연필을 떼지 않고 집을 그릴 수 있을까?",
  "emoji": "✏️",
  "color": "#7A3B1E",
  "cefr": "A1",
  "words": 130,
  "places": []
 },
 {
  "id": "fold-it-again",
  "title": "Fold It Again! How Paper Doubles",
  "titleKo": "접고 또 접으면 몇 겹이 될까?",
  "emoji": "📄",
  "color": "#284F68",
  "cefr": "A1",
  "words": 123,
  "places": []
 },
 {
  "id": "how-heavy-is-a-diamond",
  "title": "How Heavy Is a Diamond?",
  "titleKo": "다이아몬드는 얼마나 무거울까?",
  "emoji": "💎",
  "color": "#1e3a5f",
  "cefr": "A1",
  "words": 131,
  "places": []
 },
 {
  "id": "inside-a-passport",
  "title": "What Is Inside a Passport?",
  "titleKo": "여권 안에는 무엇이 있을까?",
  "emoji": "🛂",
  "color": "#213F65",
  "cefr": "A1",
  "words": 111,
  "places": []
 },
 {
  "id": "kingdom-in-the-sky",
  "title": "The Kingdom in the Sky",
  "titleKo": "하늘 위의 나라",
  "country": "Lesotho",
  "emoji": "⛰️",
  "color": "#354668",
  "cefr": "A1",
  "words": 123,
  "places": [
   "Lesotho"
  ]
 },
 {
  "id": "one-cake-two-friends",
  "title": "One Cake, Two Friends",
  "titleKo": "케이크 하나를 공평하게 나누려면?",
  "emoji": "🎂",
  "color": "#A8456B",
  "cefr": "A1",
  "words": 124,
  "places": []
 },
 {
  "id": "strange-jobs",
  "title": "Strange Jobs",
  "titleKo": "특이한 직업",
  "emoji": "🧑‍🔧",
  "color": "#5a4a3a",
  "cefr": "A1",
  "words": 127,
  "places": []
 },
 {
  "id": "the-seven-continents",
  "title": "The Seven Continents",
  "titleKo": "일곱 대륙",
  "country": "South Korea",
  "emoji": "🗺️",
  "color": "#3f6fa8",
  "cefr": "A1",
  "words": 110,
  "places": [
   "South Korea",
   "Egypt",
   "Brazil",
   "Australia"
  ]
 },
 {
  "id": "what-a-feeling-looks-like",
  "title": "What Does a Feeling Look Like?",
  "titleKo": "감정은 얼굴에 어떻게 나타날까?",
  "emoji": "😊",
  "color": "#763F42",
  "cefr": "A1",
  "words": 118,
  "places": []
 },
 {
  "id": "why-are-there-ten-bowling-pins",
  "title": "Why Are There Ten Bowling Pins?",
  "titleKo": "볼링핀 열 개로 만든 삼각형",
  "emoji": "🎳",
  "color": "#2B3E50",
  "cefr": "A1",
  "words": 126,
  "places": []
 },
 {
  "id": "why-do-cats-have-whiskers",
  "title": "Why Do Cats Have Whiskers?",
  "titleKo": "고양이 수염은 어디에 쓸까?",
  "emoji": "🐱",
  "color": "#3D314A",
  "cefr": "A1",
  "words": 123,
  "places": []
 },
 {
  "id": "why-is-my-shoe-size-240",
  "title": "Why Is My Shoe Size 240?",
  "titleKo": "내 신발은 왜 240일까?",
  "country": "South Korea",
  "emoji": "👟",
  "color": "#1F6F78",
  "cefr": "A1",
  "words": 132,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-world-of-colors",
  "title": "A World of Colors",
  "titleKo": "색깔의 세계",
  "country": "South Korea",
  "emoji": "🎨",
  "color": "#6a3a6a",
  "cefr": "A1",
  "words": 124,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "bright-pink-lake",
  "title": "A Bright Pink Lake",
  "titleKo": "분홍빛으로 빛나는 호수",
  "country": "Senegal",
  "emoji": "🌸",
  "color": "#B23A6B",
  "cefr": "A1",
  "words": 112,
  "places": [
   "Senegal"
  ]
 },
 {
  "id": "earthquakes-and-volcanoes",
  "title": "Earthquakes and Volcanoes",
  "titleKo": "지진과 화산",
  "country": "South Korea",
  "emoji": "🌋",
  "color": "#8a3b2a",
  "cefr": "A1",
  "words": 126,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "elephants-sri-lanka",
  "title": "Elephants of Sri Lanka",
  "titleKo": "스리랑카의 코끼리",
  "country": "Sri Lanka",
  "emoji": "🐘",
  "color": "#285447",
  "cefr": "A1",
  "words": 118,
  "places": [
   "Sri Lanka"
  ]
 },
 {
  "id": "endangered-animals",
  "title": "Endangered Animals",
  "titleKo": "멸종 위기 동물",
  "country": "South Korea",
  "emoji": "🐯",
  "color": "#a3531f",
  "cefr": "A1",
  "words": 132,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "falling-rain",
  "title": "Falling Rain",
  "titleKo": "떨어지는 비",
  "country": "South Korea",
  "emoji": "🌧️",
  "color": "#1f5f8b",
  "cefr": "A1",
  "words": 131,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "fireflies",
  "title": "Fireflies",
  "titleKo": "반딧불이",
  "emoji": "✨",
  "color": "#234437",
  "cefr": "A1",
  "words": 119,
  "places": []
 },
 {
  "id": "giant-blue-hole-in-the-sea",
  "title": "The Giant Blue Hole in the Sea",
  "titleKo": "바다 한가운데의 거대한 구멍",
  "country": "Belize",
  "emoji": "🔵",
  "color": "#124B61",
  "cefr": "A1",
  "words": 125,
  "places": [
   "Belize"
  ]
 },
 {
  "id": "giant-tortoises-of-the-galapagos",
  "title": "Giant Tortoises of the Galápagos",
  "titleKo": "갈라파고스 제도의 코끼리거북",
  "country": "Ecuador",
  "emoji": "🐢",
  "color": "#4C5B2A",
  "cefr": "A1",
  "words": 123,
  "places": [
   "Ecuador"
  ]
 },
 {
  "id": "gold-stones-from-the-sea",
  "title": "Gold Stones from the Sea",
  "titleKo": "바다에서 밀려오는 황금빛 돌",
  "country": "Lithuania",
  "emoji": "🟠",
  "color": "#8C5A12",
  "cefr": "A1",
  "words": 117,
  "places": [
   "Lithuania"
  ]
 },
 {
  "id": "how-heavy-is-your-head",
  "title": "How Heavy Is Your Head?",
  "titleKo": "내 머리는 얼마나 무거울까?",
  "emoji": "🎳",
  "color": "#3B4F7D",
  "cefr": "A1",
  "words": 132,
  "places": []
 },
 {
  "id": "how-much-can-an-ant-carry",
  "title": "How Much Can an Ant Carry?",
  "titleKo": "개미는 얼마나 많이 옮길 수 있을까요?",
  "emoji": "🐜",
  "color": "#6a4a2a",
  "cefr": "A1",
  "words": 128,
  "places": []
 },
 {
  "id": "how-plants-grow",
  "title": "How Plants Grow",
  "titleKo": "식물은 어떻게 자랄까",
  "emoji": "🌱",
  "color": "#2f8a6b",
  "cefr": "A1",
  "words": 106,
  "places": []
 },
 {
  "id": "iceland-fire-and-ice",
  "title": "Iceland: Land of Fire and Ice",
  "titleKo": "아이슬란드: 불과 얼음의 땅",
  "country": "Iceland",
  "emoji": "🌋",
  "color": "#243B63",
  "cefr": "A1",
  "words": 111,
  "places": [
   "Iceland"
  ]
 },
 {
  "id": "kilimanjaro-snow-near-the-equator",
  "title": "Kilimanjaro: Snow Near the Equator",
  "titleKo": "킬리만자로: 적도 근처의 눈 덮인 산",
  "country": "Tanzania",
  "emoji": "🏔️",
  "color": "#4F4A7A",
  "cefr": "A1",
  "words": 112,
  "places": [
   "Tanzania"
  ]
 },
 {
  "id": "lightning-and-thunder",
  "title": "Lightning and Thunder",
  "titleKo": "번개와 천둥",
  "emoji": "⚡",
  "color": "#2a3a6a",
  "cefr": "A1",
  "words": 130,
  "places": []
 },
 {
  "id": "magnets",
  "title": "Magnets",
  "titleKo": "자석",
  "emoji": "🧲",
  "color": "#7a2a2a",
  "cefr": "A1",
  "words": 129,
  "places": []
 },
 {
  "id": "octopuses",
  "title": "Amazing Octopuses",
  "titleKo": "놀라운 문어",
  "emoji": "🐙",
  "color": "#1B4F72",
  "cefr": "A1",
  "words": 121,
  "places": []
 },
 {
  "id": "plants-in-the-desert",
  "title": "Plants in the Desert",
  "titleKo": "사막의 식물",
  "emoji": "🌵",
  "color": "#5a6a2a",
  "cefr": "A1",
  "words": 134,
  "places": []
 },
 {
  "id": "small-fish-and-its-stinging-home",
  "title": "A Small Fish and Its Stinging Home",
  "titleKo": "따가운 집에 사는 작은 물고기",
  "emoji": "🐠",
  "color": "#C25A1A",
  "cefr": "A1",
  "words": 120,
  "places": []
 },
 {
  "id": "the-amazon-rainforest",
  "title": "The Amazon Rainforest",
  "titleKo": "아마존 열대 우림",
  "country": "Brazil",
  "emoji": "🌴",
  "color": "#2f6b3a",
  "cefr": "A1",
  "words": 129,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "the-biggest-and-smallest-dinosaurs",
  "title": "The Biggest and Smallest Dinosaurs",
  "titleKo": "가장 큰 공룡과 가장 작은 공룡",
  "country": "Argentina",
  "emoji": "🦕",
  "color": "#4a6a2a",
  "cefr": "A1",
  "words": 132,
  "places": [
   "Argentina",
   "South Korea"
  ]
 },
 {
  "id": "the-five-senses",
  "title": "The Five Senses",
  "titleKo": "다섯 가지 감각",
  "emoji": "👃",
  "color": "#6a3a5a",
  "cefr": "A1",
  "words": 130,
  "places": []
 },
 {
  "id": "the-hottest-and-coldest-weather",
  "title": "The Hottest and Coldest Weather",
  "titleKo": "가장 더운 날씨와 가장 추운 날씨",
  "country": "United States",
  "emoji": "🌡️",
  "color": "#9a4a1f",
  "cefr": "A1",
  "words": 131,
  "places": [
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "the-hungry-blue-whale",
  "title": "The Hungry Blue Whale",
  "titleKo": "배고픈 대왕고래",
  "emoji": "🐋",
  "color": "#1f4f7a",
  "cefr": "A1",
  "words": 133,
  "places": []
 },
 {
  "id": "the-life-cycle-of-a-frog",
  "title": "The Life Cycle of a Frog",
  "titleKo": "개구리의 한살이",
  "country": "South Korea",
  "emoji": "🐸",
  "color": "#3a6a2a",
  "cefr": "A1",
  "words": 133,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-world-of-penguins",
  "title": "The World of Penguins",
  "titleKo": "펭귄의 세계",
  "emoji": "🐧",
  "color": "#2a3a5a",
  "cefr": "A1",
  "words": 128,
  "places": []
 },
 {
  "id": "upside-down-thermometer",
  "title": "The Upside-Down Thermometer",
  "titleKo": "거꾸로 된 온도계: 섭씨 이야기",
  "country": "Sweden",
  "emoji": "🌡️",
  "color": "#1F5A7A",
  "cefr": "A1",
  "words": 130,
  "places": [
   "Sweden"
  ]
 },
 {
  "id": "venus-flytrap",
  "title": "The Plant That Eats Insects",
  "titleKo": "벌레를 먹는 식물, 파리지옥",
  "country": "United States",
  "emoji": "🪴",
  "color": "#6B2F3A",
  "cefr": "A1",
  "words": 121,
  "places": [
   "United States"
  ]
 },
 {
  "id": "why-cats-say-no-to-candy",
  "title": "Why Cats Say No to Candy",
  "titleKo": "고양이가 단맛을 못 느끼는 까닭",
  "emoji": "🍬",
  "color": "#5B3F7A",
  "cefr": "A1",
  "words": 132,
  "places": []
 },
 {
  "id": "why-do-i-have-a-belly-button",
  "title": "Why Do I Have a Belly Button?",
  "titleKo": "배꼽은 왜 있을까?",
  "emoji": "👶",
  "color": "#653D50",
  "cefr": "A1",
  "words": 120,
  "places": []
 },
 {
  "id": "why-do-we-have-seasons",
  "title": "Why Do We Have Seasons?",
  "titleKo": "왜 계절이 있을까요?",
  "country": "South Korea",
  "emoji": "🌏",
  "color": "#2f6b3a",
  "cefr": "A1",
  "words": 129,
  "places": [
   "South Korea",
   "Australia"
  ]
 },
 {
  "id": "why-is-the-sea-salty",
  "title": "Why Is the Sea Salty?",
  "titleKo": "바닷물은 왜 짤까?",
  "emoji": "🌊",
  "color": "#1D5C7A",
  "cefr": "A1",
  "words": 121,
  "places": []
 },
 {
  "id": "why-pine-cones-open-and-close",
  "title": "Why Do Pine Cones Open and Close?",
  "titleKo": "솔방울이 열리고 닫히는 이유",
  "emoji": "🌰",
  "color": "#305340",
  "cefr": "A1",
  "words": 117,
  "places": []
 },
 {
  "id": "why-we-sneeze",
  "title": "Achoo! Why Do We Sneeze?",
  "titleKo": "에취! 재채기는 왜 할까?",
  "emoji": "🤧",
  "color": "#305849",
  "cefr": "A1",
  "words": 112,
  "places": []
 },
 {
  "id": "yawning",
  "title": "Yawning",
  "titleKo": "하품",
  "emoji": "🥱",
  "color": "#4a3a7a",
  "cefr": "A1",
  "words": 116,
  "places": []
 },
 {
  "id": "golden-record-in-space",
  "title": "A Golden Record in Space",
  "titleKo": "우주로 떠난 황금색 음반",
  "country": "United States",
  "emoji": "📀",
  "color": "#6B5313",
  "cefr": "A1",
  "words": 115,
  "places": [
   "United States"
  ]
 },
 {
  "id": "solar-eclipse",
  "title": "When the Day Turns Dark",
  "titleKo": "낮이 어두워지는 날, 일식",
  "emoji": "🌑",
  "color": "#2E2F4F",
  "cefr": "A1",
  "words": 119,
  "places": []
 },
 {
  "id": "spaceship-you-can-wear",
  "title": "A Spaceship You Can Wear",
  "titleKo": "입을 수 있는 작은 우주선, 우주복",
  "emoji": "👩‍🚀",
  "color": "#303E64",
  "cefr": "A1",
  "words": 117,
  "places": []
 },
 {
  "id": "star-that-helps-you-find-north",
  "title": "The Star That Helps You Find North",
  "titleKo": "북쪽을 알려 주는 별",
  "emoji": "⭐",
  "color": "#1F2E55",
  "cefr": "A1",
  "words": 130,
  "places": []
 },
 {
  "id": "the-sun-is-a-star",
  "title": "The Sun Is a Star",
  "titleKo": "태양은 별이에요",
  "emoji": "☀️",
  "color": "#2c3470",
  "cefr": "A1",
  "words": 124,
  "places": []
 },
 {
  "id": "what-is-the-solar-system",
  "title": "What Is the Solar System?",
  "titleKo": "태양계란 무엇일까요?",
  "emoji": "🪐",
  "color": "#2c3470",
  "cefr": "A1",
  "words": 131,
  "places": []
 },
 {
  "id": "why-does-the-moon-seem-to-change",
  "title": "Why Does the Moon Seem to Change?",
  "titleKo": "달은 왜 모양이 바뀌는 것처럼 보일까요?",
  "country": "South Korea",
  "emoji": "🌙",
  "color": "#2a2f5e",
  "cefr": "A1",
  "words": 127,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "basketball-and-the-peach-baskets",
  "title": "Basketball and the Peach Baskets",
  "titleKo": "복숭아 바구니로 시작된 농구 이야기",
  "country": "United States",
  "emoji": "🏀",
  "color": "#A14A1A",
  "cefr": "A1",
  "words": 129,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "cheomseongdae",
  "title": "Cheomseongdae",
  "titleKo": "첨성대",
  "country": "South Korea",
  "emoji": "🔭",
  "color": "#5a4a2a",
  "cefr": "A1",
  "words": 134,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "letters-on-thin-pieces-of-wood",
  "title": "Letters on Thin Pieces of Wood",
  "titleKo": "얇은 나뭇조각에 쓴 편지",
  "country": "United Kingdom",
  "emoji": "💌",
  "color": "#5D4A2B",
  "cefr": "A1",
  "words": 123,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "mummies",
  "title": "Mummies",
  "titleKo": "미라",
  "country": "Egypt",
  "emoji": "⚱️",
  "color": "#8a6a1a",
  "cefr": "A1",
  "words": 124,
  "places": [
   "Egypt"
  ]
 },
 {
  "id": "the-great-wall-of-china",
  "title": "The Great Wall of China",
  "titleKo": "중국의 만리장성",
  "country": "China",
  "emoji": "🧱",
  "color": "#9a6a2f",
  "cefr": "A1",
  "words": 120,
  "places": [
   "China"
  ]
 },
 {
  "id": "the-leaning-tower-of-pisa",
  "title": "The Leaning Tower of Pisa",
  "titleKo": "피사의 사탑",
  "country": "Italy",
  "emoji": "🗼",
  "color": "#6a5a3a",
  "cefr": "A1",
  "words": 135,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "the-origin-of-numbers",
  "title": "The Origin of Numbers",
  "titleKo": "숫자의 기원",
  "country": "India",
  "emoji": "🔢",
  "color": "#5a3a2a",
  "cefr": "A1",
  "words": 130,
  "places": [
   "India"
  ]
 },
 {
  "id": "childrens-day-korea",
  "title": "Children's Day in Korea",
  "titleKo": "한국의 어린이날",
  "country": "South Korea",
  "emoji": "🎈",
  "color": "#215657",
  "cefr": "A1",
  "words": 117,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "columbus-day",
  "title": "Columbus Day",
  "titleKo": "콜럼버스의 날",
  "country": "Spain",
  "emoji": "⛵",
  "color": "#2a4a6a",
  "cefr": "A1",
  "words": 131,
  "places": [
   "Spain",
   "United States"
  ]
 },
 {
  "id": "fish-on-your-back-april-fools",
  "title": "A Fish on Your Back: April Fools' Day",
  "titleKo": "등에 붙은 물고기, 만우절",
  "country": "France",
  "emoji": "🐟",
  "color": "#2A5C8A",
  "cefr": "A1",
  "words": 118,
  "places": [
   "France"
  ]
 },
 {
  "id": "halloween",
  "title": "Halloween",
  "titleKo": "핼러윈",
  "country": "Ireland",
  "emoji": "🎃",
  "color": "#c25a1c",
  "cefr": "A1",
  "words": 128,
  "places": [
   "Ireland",
   "United States",
   "United Kingdom"
  ]
 },
 {
  "id": "happy-new-year",
  "title": "Happy New Year!",
  "titleKo": "새해 복 많이 받으세요!",
  "country": "Spain",
  "emoji": "🎆",
  "color": "#2a2a5a",
  "cefr": "A1",
  "words": 119,
  "places": [
   "Spain",
   "South Korea"
  ]
 },
 {
  "id": "hit-the-pinata",
  "title": "Hit the Piñata for Treats!",
  "titleKo": "눈을 가리고 깨뜨리는 멕시코 피냐타",
  "country": "Mexico",
  "emoji": "🪅",
  "color": "#B0306A",
  "cefr": "A1",
  "words": 131,
  "places": [
   "Mexico"
  ]
 },
 {
  "id": "naadam-festival-of-three-games",
  "title": "Naadam: Mongolia’s Festival of Three Games",
  "titleKo": "몽골의 세 가지 경기 축제 나담",
  "country": "Mongolia",
  "emoji": "🏹",
  "color": "#344D72",
  "cefr": "A1",
  "words": 112,
  "places": [
   "Mongolia"
  ]
 },
 {
  "id": "presidents-day",
  "title": "Presidents' Day",
  "titleKo": "대통령의 날",
  "country": "United States",
  "emoji": "🎩",
  "color": "#3a3a4a",
  "cefr": "A1",
  "words": 127,
  "places": [
   "United States"
  ]
 },
 {
  "id": "thanksgiving-a1",
  "title": "Thanksgiving",
  "titleKo": "추수 감사절",
  "country": "United States",
  "emoji": "🦃",
  "color": "#8a4a1f",
  "cefr": "A1",
  "words": 130,
  "places": [
   "United States",
   "United Kingdom",
   "Canada",
   "South Korea"
  ]
 },
 {
  "id": "valentines-day",
  "title": "Valentine's Day",
  "titleKo": "밸런타인데이",
  "country": "United States",
  "emoji": "💝",
  "color": "#a3334a",
  "cefr": "A1",
  "words": 122,
  "places": [
   "United States",
   "South Korea",
   "Japan"
  ]
 },
 {
  "id": "bubble-gum",
  "title": "Bubble Gum",
  "titleKo": "풍선껌",
  "country": "United States",
  "emoji": "🫧",
  "color": "#a3336a",
  "cefr": "A1",
  "words": 133,
  "places": [
   "United States"
  ]
 },
 {
  "id": "colombia-coffee",
  "title": "Coffee from Colombia",
  "titleKo": "콜롬비아에서 온 커피",
  "country": "Colombia",
  "emoji": "☕",
  "color": "#5C3A21",
  "cefr": "A1",
  "words": 121,
  "places": [
   "Colombia"
  ]
 },
 {
  "id": "flatbread-baked-on-an-oven-wall",
  "title": "Flatbread Baked on an Oven Wall",
  "titleKo": "화덕 벽에 붙여 굽는 빵",
  "country": "Armenia",
  "emoji": "🫓",
  "color": "#72432F",
  "cefr": "A1",
  "words": 119,
  "places": [
   "Armenia"
  ]
 },
 {
  "id": "kimchi",
  "title": "The Story of Kimchi",
  "titleKo": "김치 이야기",
  "country": "South Korea",
  "emoji": "🥬",
  "color": "#c9722f",
  "cefr": "A1",
  "words": 113,
  "places": [
   "South Korea",
   "Mexico"
  ]
 },
 {
  "id": "lovo-cooking-under-the-ground",
  "title": "Lovo: Cooking Under the Ground",
  "titleKo": "로보: 땅속에서 음식을 익히는 피지의 요리법",
  "country": "Fiji",
  "emoji": "🔥",
  "color": "#7A4A22",
  "cefr": "A1",
  "words": 121,
  "places": [
   "Fiji"
  ]
 },
 {
  "id": "maple-syrup-from-trees",
  "title": "How Maple Syrup Comes from Trees",
  "titleKo": "메이플 시럽은 어떻게 나무에서 나올까요?",
  "country": "Canada",
  "emoji": "🍁",
  "color": "#9A3D1A",
  "cefr": "A1",
  "words": 131,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "no-rabbits-in-bunny-chow",
  "title": "No Rabbits in Bunny Chow",
  "titleKo": "토끼가 안 들어간 빵 카레, 버니 차우",
  "country": "South Africa",
  "emoji": "🍛",
  "color": "#8A3B12",
  "cefr": "A1",
  "words": 130,
  "places": [
   "South Africa"
  ]
 },
 {
  "id": "pho-a-bowl-of-vietnam",
  "title": "Pho: A Bowl of Vietnam",
  "titleKo": "포: 한 그릇에 담긴 베트남",
  "country": "Vietnam",
  "emoji": "🍜",
  "color": "#8B4513",
  "cefr": "A1",
  "words": 115,
  "places": [
   "Vietnam"
  ]
 },
 {
  "id": "stretchy-ice-cream",
  "title": "Stretchy Ice Cream",
  "titleKo": "쭉쭉 늘어나는 아이스크림",
  "country": "Turkey",
  "emoji": "🍨",
  "color": "#A33B5C",
  "cefr": "A1",
  "words": 132,
  "places": [
   "Turkey"
  ]
 },
 {
  "id": "swiss-cheese-holes",
  "title": "Why Does Swiss Cheese Have Holes?",
  "titleKo": "스위스 치즈에 구멍이 뚫린 까닭",
  "country": "Switzerland",
  "emoji": "🧀",
  "color": "#704622",
  "cefr": "A1",
  "words": 118,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "the-story-of-ice-cream",
  "title": "The Story of Ice Cream",
  "titleKo": "아이스크림 이야기",
  "country": "China",
  "emoji": "🍦",
  "color": "#a3435a",
  "cefr": "A1",
  "words": 127,
  "places": [
   "China",
   "United States"
  ]
 },
 {
  "id": "ball-inside-a-pen",
  "title": "The Ball Inside a Pen",
  "titleKo": "펜 끝에 숨은 작은 공",
  "emoji": "🖊️",
  "color": "#2C4C8C",
  "cefr": "A1",
  "words": 129,
  "places": []
 },
 {
  "id": "cool-cellphones",
  "title": "Cool Cellphones",
  "titleKo": "멋진 휴대폰",
  "country": "United States",
  "emoji": "📱",
  "color": "#2a3a5a",
  "cefr": "A1",
  "words": 114,
  "places": [
   "United States"
  ]
 },
 {
  "id": "early-traffic-lights",
  "title": "Early Traffic Lights",
  "titleKo": "초기의 신호등",
  "country": "United Kingdom",
  "emoji": "🚦",
  "color": "#3a5a3a",
  "cefr": "A1",
  "words": 128,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "how-an-umbrella-opens",
  "title": "How Does an Umbrella Open So Wide?",
  "titleKo": "우산은 어떻게 활짝 펼쳐질까?",
  "emoji": "☂️",
  "color": "#2F4B7C",
  "cefr": "A1",
  "words": 124,
  "places": []
 },
 {
  "id": "how-transportation-has-changed",
  "title": "How Transportation Has Changed",
  "titleKo": "교통수단은 어떻게 바뀌었을까요?",
  "country": "Germany",
  "emoji": "🚂",
  "color": "#3a4a5a",
  "cefr": "A1",
  "words": 126,
  "places": [
   "Germany",
   "United States"
  ]
 },
 {
  "id": "snowy-ride-and-the-windshield-wiper",
  "title": "A Snowy Ride and the Windshield Wiper",
  "titleKo": "눈 오는 날 탄생한 자동차 와이퍼",
  "country": "United States",
  "emoji": "🌨️",
  "color": "#3F5F86",
  "cefr": "A1",
  "words": 132,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-bicycle",
  "title": "The First Bicycle",
  "titleKo": "최초의 자전거",
  "country": "Germany",
  "emoji": "🚲",
  "color": "#6b5aa8",
  "cefr": "A1",
  "words": 120,
  "places": [
   "Germany",
   "France",
   "United Kingdom"
  ]
 },
 {
  "id": "haydn-surprise",
  "title": "Haydn's Surprise Symphony",
  "titleKo": "하이든의 놀람 교향곡",
  "country": "Austria",
  "emoji": "🎵",
  "color": "#34456D",
  "cefr": "A1",
  "words": 111,
  "places": [
   "Austria",
   "United Kingdom"
  ]
 },
 {
  "id": "helen-keller",
  "title": "Helen Keller",
  "titleKo": "헬렌 켈러",
  "country": "United States",
  "emoji": "🤲",
  "color": "#a8842f",
  "cefr": "A1",
  "words": 119,
  "places": [
   "United States"
  ]
 },
 {
  "id": "hokusai-who-loved-waves",
  "title": "Hokusai: The Artist Who Loved Waves",
  "titleKo": "파도를 그린 화가 호쿠사이",
  "country": "Japan",
  "emoji": "🌊",
  "color": "#204568",
  "cefr": "A1",
  "words": 113,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "jane-goodall",
  "title": "Jane Goodall and the Chimpanzees",
  "titleKo": "제인 구달과 침팬지들",
  "country": "United Kingdom",
  "emoji": "🐵",
  "color": "#24543C",
  "cefr": "A1",
  "words": 120,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "jang-yeong-sil",
  "title": "Jang Yeong-sil, the Inventor",
  "titleKo": "발명가 장영실",
  "country": "South Korea",
  "emoji": "⏳",
  "color": "#24465C",
  "cefr": "A1",
  "words": 112,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "junko-tabei-on-top-of-the-world",
  "title": "Junko Tabei on Top of the World",
  "titleKo": "다베이 준코: 에베레스트 정상에 처음 선 여성",
  "country": "Japan",
  "emoji": "🧗",
  "color": "#34567A",
  "cefr": "A1",
  "words": 130,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "maria-montessori-classrooms",
  "title": "Maria Montessori: Classrooms Made for Kids",
  "titleKo": "어린이 눈높이 교실을 만든 몬테소리",
  "country": "Italy",
  "emoji": "🧸",
  "color": "#285451",
  "cefr": "A1",
  "words": 115,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "martin-luther-king-jr-a1",
  "title": "Martin Luther King, Jr.",
  "titleKo": "마틴 루서 킹 주니어",
  "country": "United States",
  "emoji": "✊",
  "color": "#5a2a4a",
  "cefr": "A1",
  "words": 125,
  "places": [
   "United States"
  ]
 },
 {
  "id": "mary-anning-fossil-hunter",
  "title": "Mary Anning, Fossil Hunter",
  "titleKo": "메리 애닝: 바닷가 절벽에서 화석을 찾은 소녀",
  "country": "United Kingdom",
  "emoji": "🦕",
  "color": "#6B4E31",
  "cefr": "A1",
  "words": 131,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "matisse-scissors",
  "title": "Matisse: Painting with Scissors",
  "titleKo": "마티스: 가위로 그림 그리기",
  "country": "France",
  "emoji": "✂️",
  "color": "#254C73",
  "cefr": "A1",
  "words": 113,
  "places": [
   "France"
  ]
 },
 {
  "id": "snowflake-man",
  "title": "The Snowflake Man",
  "titleKo": "눈송이 사진가 윌슨 벤틀리",
  "country": "United States",
  "emoji": "❄️",
  "color": "#344A67",
  "cefr": "A1",
  "words": 115,
  "places": [
   "United States"
  ]
 },
 {
  "id": "wilma-rudolph-from-brace-to-gold",
  "title": "Wilma Rudolph: From Leg Brace to Gold",
  "titleKo": "보조기를 벗고 금메달을 딴 윌마 루돌프",
  "country": "United States",
  "emoji": "🥇",
  "color": "#593450",
  "cefr": "A1",
  "words": 116,
  "places": [
   "United States"
  ]
 },
 {
  "id": "arirang-song-of-the-heart",
  "title": "Arirang: Korea's Song of the Heart",
  "titleKo": "아리랑: 한국인의 마음을 담은 노래",
  "country": "South Korea",
  "emoji": "🎵",
  "color": "#8A3B4C",
  "cefr": "A1",
  "words": 112,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "cherry-blossoms-in-japan",
  "title": "Cherry Blossoms in Japan",
  "titleKo": "일본의 벚꽃",
  "country": "Japan",
  "emoji": "🌸",
  "color": "#c25a8a",
  "cefr": "A1",
  "words": 116,
  "places": [
   "Japan",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "curling-chess-on-ice",
  "title": "Curling: Chess on Ice",
  "titleKo": "컬링: 얼음 위의 체스",
  "country": "United Kingdom",
  "emoji": "🥌",
  "color": "#1D5B79",
  "cefr": "A1",
  "words": 119,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "does-a-dog-say-woof-or-meong",
  "title": "Does a Dog Say Woof or Meong?",
  "titleKo": "강아지는 우프 할까, 멍멍 할까?",
  "country": "South Korea",
  "emoji": "🐶",
  "color": "#4A3528",
  "cefr": "A1",
  "words": 126,
  "places": [
   "South Korea",
   "United Kingdom"
  ]
 },
 {
  "id": "goryeo-celadon",
  "title": "Goryeo Celadon: Pottery the Color of Jade",
  "titleKo": "고려청자: 비취빛을 담은 도자기",
  "country": "South Korea",
  "emoji": "🏺",
  "color": "#3E7368",
  "cefr": "A1",
  "words": 125,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "hanbok",
  "title": "Hanbok: Korean Traditional Clothes",
  "titleKo": "한복, 한국의 전통 옷",
  "country": "South Korea",
  "emoji": "👘",
  "color": "#71345F",
  "cefr": "A1",
  "words": 113,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "hanok-koreas-traditional-house",
  "title": "Hanok: Korea's Traditional House",
  "titleKo": "한옥: 한국의 전통 집",
  "country": "South Korea",
  "emoji": "🏠",
  "color": "#6a4a2a",
  "cefr": "A1",
  "words": 120,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "hansel-and-gretel-opera",
  "title": "Hansel and Gretel: A Fairy-Tale Opera",
  "titleKo": "헨젤과 그레텔: 동화 오페라",
  "country": "Germany",
  "emoji": "🎭",
  "color": "#56347A",
  "cefr": "A1",
  "words": 116,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "jeju-stone-walls-with-tiny-holes",
  "title": "Jeju’s Stone Walls with Tiny Holes",
  "titleKo": "바람이 지나가는 제주의 돌담",
  "country": "South Korea",
  "emoji": "🪨",
  "color": "#3F4A54",
  "cefr": "A1",
  "words": 114,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "kente-cloth",
  "title": "Kente Cloth of Ghana",
  "titleKo": "가나의 켄테 천",
  "country": "Ghana",
  "emoji": "🧵",
  "color": "#71361E",
  "cefr": "A1",
  "words": 115,
  "places": [
   "Ghana"
  ]
 },
 {
  "id": "kintsugi-fixing-bowls-with-gold",
  "title": "Kintsugi: Fixing Bowls with Gold",
  "titleKo": "깨진 그릇을 금으로 잇는 킨쓰기",
  "country": "Japan",
  "emoji": "🥣",
  "color": "#3A3A3A",
  "cefr": "A1",
  "words": 124,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "korean-webtoons",
  "title": "Korean Webtoons: Comics Made for Your Phone",
  "titleKo": "한국 웹툰: 스마트폰에 맞춘 세로 만화",
  "country": "South Korea",
  "emoji": "📱",
  "color": "#2C7A57",
  "cefr": "A1",
  "words": 118,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "kyoto",
  "title": "Kyoto",
  "titleKo": "교토",
  "country": "Japan",
  "emoji": "⛩️",
  "color": "#a3333a",
  "cefr": "A1",
  "words": 124,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "living-on-floating-reed-islands",
  "title": "Living on Floating Reed Islands",
  "titleKo": "갈대로 만든 페루의 떠다니는 섬",
  "country": "Peru",
  "emoji": "🌾",
  "color": "#7C6A1E",
  "cefr": "A1",
  "words": 121,
  "places": [
   "Peru"
  ]
 },
 {
  "id": "nepal-flag",
  "title": "Nepal's Two-Triangle Flag",
  "titleKo": "네팔의 특별한 두 삼각형 국기",
  "country": "Nepal",
  "emoji": "🇳🇵",
  "color": "#752F43",
  "cefr": "A1",
  "words": 112,
  "places": [
   "Nepal"
  ]
 },
 {
  "id": "olympic-sports",
  "title": "Olympic Sports",
  "titleKo": "올림픽 종목",
  "country": "Greece",
  "emoji": "🏅",
  "color": "#7a5a1a",
  "cefr": "A1",
  "words": 129,
  "places": [
   "Greece",
   "South Korea"
  ]
 },
 {
  "id": "one-geun-of-meat",
  "title": "How Heavy Is One Geun?",
  "titleKo": "한 근은 얼마나 무거울까? 한국의 옛 단위",
  "country": "South Korea",
  "emoji": "⚖️",
  "color": "#7A4A1F",
  "cefr": "A1",
  "words": 132,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "painted-beehives-of-slovenia",
  "title": "Painted Beehives of Slovenia",
  "titleKo": "슬로베니아의 그림 그린 벌통",
  "country": "Slovenia",
  "emoji": "🐝",
  "color": "#B07A12",
  "cefr": "A1",
  "words": 129,
  "places": [
   "Slovenia"
  ]
 },
 {
  "id": "realistic-and-abstract-art",
  "title": "Realistic and Abstract Art",
  "titleKo": "사실적인 미술과 추상 미술",
  "country": "South Korea",
  "emoji": "🖼️",
  "color": "#3a5a7a",
  "cefr": "A1",
  "words": 128,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "seoul",
  "title": "Seoul",
  "titleKo": "서울",
  "country": "South Korea",
  "emoji": "🏯",
  "color": "#3a4a6a",
  "cefr": "A1",
  "words": 125,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "sepak-takraw-volleyball-with-feet",
  "title": "Sepak Takraw: Volleyball with Your Feet",
  "titleKo": "발로 하는 배구, 세팍타크로",
  "country": "Malaysia",
  "emoji": "🦶",
  "color": "#713E2D",
  "cefr": "A1",
  "words": 123,
  "places": [
   "Malaysia",
   "Thailand"
  ]
 },
 {
  "id": "smiling-tigers-in-korean-folk-art",
  "title": "Smiling Tigers in Korean Folk Art",
  "titleKo": "민화 속 웃고 있는 호랑이",
  "country": "South Korea",
  "emoji": "🐯",
  "color": "#C1571B",
  "cefr": "A1",
  "words": 112,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "taegeukgi-the-korean-flag",
  "title": "Taegeukgi: The Korean Flag",
  "titleKo": "태극기: 대한민국의 국기",
  "country": "South Korea",
  "emoji": "☯️",
  "color": "#2a3a6a",
  "cefr": "A1",
  "words": 115,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "talking-drums",
  "title": "Talking Drums of Nigeria",
  "titleKo": "나이지리아의 말하는 북",
  "country": "Nigeria",
  "emoji": "🥁",
  "color": "#194D3D",
  "cefr": "A1",
  "words": 117,
  "places": [
   "Nigeria"
  ]
 },
 {
  "id": "tangram-seven-pieces",
  "title": "Seven Pieces, Many Pictures",
  "titleKo": "일곱 조각으로 만드는 수많은 그림",
  "country": "China",
  "emoji": "🧩",
  "color": "#7A3B2E",
  "cefr": "A1",
  "words": 126,
  "places": [
   "China"
  ]
 },
 {
  "id": "tepees",
  "title": "Tepees",
  "titleKo": "티피",
  "country": "United States",
  "emoji": "⛺",
  "color": "#7a4a2a",
  "cefr": "A1",
  "words": 127,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-nutcracker",
  "title": "The Nutcracker",
  "titleKo": "호두까기 인형",
  "country": "Russia",
  "emoji": "🩰",
  "color": "#532A49",
  "cefr": "A1",
  "words": 115,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "the-orchestra",
  "title": "The Orchestra",
  "titleKo": "오케스트라",
  "emoji": "🎻",
  "color": "#7a3a2a",
  "cefr": "A1",
  "words": 118,
  "places": []
 },
 {
  "id": "the-world-cup",
  "title": "The World Cup",
  "titleKo": "월드컵",
  "country": "Uruguay",
  "emoji": "⚽",
  "color": "#2a5a3a",
  "cefr": "A1",
  "words": 128,
  "places": [
   "Uruguay",
   "Brazil",
   "South Korea",
   "Japan"
  ]
 },
 {
  "id": "unlucky-numbers",
  "title": "Unlucky Numbers",
  "titleKo": "불길한 숫자",
  "country": "South Korea",
  "emoji": "🔢",
  "color": "#4a4a6a",
  "cefr": "A1",
  "words": 126,
  "places": [
   "South Korea",
   "China",
   "Japan"
  ]
 },
 {
  "id": "what-are-myths",
  "title": "What Are Myths?",
  "titleKo": "신화란 무엇일까요?",
  "country": "Greece",
  "emoji": "📜",
  "color": "#3a4a8a",
  "cefr": "A1",
  "words": 131,
  "places": [
   "Greece",
   "South Korea"
  ]
 },
 {
  "id": "yutnori-four-sticks",
  "title": "Yutnori: Four Sticks and a Board",
  "titleKo": "네 개의 막대로 즐기는 윷놀이",
  "country": "South Korea",
  "emoji": "🎲",
  "color": "#7A2E3A",
  "cefr": "A1",
  "words": 125,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "a-healthy-plate",
  "title": "A Healthy Plate",
  "titleKo": "건강한 한 접시",
  "emoji": "🥗",
  "color": "#4f8a3c",
  "cefr": "A1",
  "words": 117,
  "places": []
 },
 {
  "id": "floating-boat-schools",
  "title": "Floating Boat Schools",
  "titleKo": "방글라데시의 물 위를 달리는 배 학교",
  "country": "Bangladesh",
  "emoji": "🚤",
  "color": "#1B6A6F",
  "cefr": "A1",
  "words": 117,
  "places": [
   "Bangladesh"
  ]
 },
 {
  "id": "giant-cone-first-school-day",
  "title": "A Giant Cone for Your First School Day",
  "titleKo": "독일 초등학생의 입학 선물 고깔",
  "country": "Germany",
  "emoji": "🎒",
  "color": "#23574F",
  "cefr": "A1",
  "words": 123,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "protecting-the-earth",
  "title": "Protecting the Earth",
  "titleKo": "지구 지키기",
  "emoji": "🌍",
  "color": "#2f7a5b",
  "cefr": "A1",
  "words": 126,
  "places": []
 },
 {
  "id": "sports-day-in-japan",
  "title": "Sports Day in Japan",
  "titleKo": "일본 학교의 운동회",
  "country": "Japan",
  "emoji": "🎽",
  "color": "#B8322E",
  "cefr": "A1",
  "words": 114,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "three-money-jars",
  "title": "My Three Money Jars",
  "titleKo": "나의 용돈 저금통 세 개",
  "emoji": "🏺",
  "color": "#2C6E63",
  "cefr": "A1",
  "words": 130,
  "places": []
 },
 {
  "id": "does-a-period-sound-angry",
  "title": "Does a Period Sound Angry?",
  "titleKo": "마침표를 찍으면 화난 것처럼 보일까?",
  "country": "United States",
  "emoji": "💬",
  "color": "#34506B",
  "cefr": "A2",
  "words": 160,
  "places": [
   "United States"
  ]
 },
 {
  "id": "guess-my-number-in-seven-questions",
  "title": "Guess My Number in Seven Questions",
  "titleKo": "질문 일곱 번으로 내 숫자를 맞혀 봐",
  "emoji": "🤔",
  "color": "#2B5B6E",
  "cefr": "A2",
  "words": 162,
  "places": []
 },
 {
  "id": "how-time-zones-work",
  "title": "Why Is It Night in New York?",
  "titleKo": "왜 뉴욕은 지금 밤일까? 시간대 이야기",
  "country": "United Kingdom",
  "emoji": "🕰️",
  "color": "#3f6fa8",
  "cefr": "A2",
  "words": 166,
  "places": [
   "United Kingdom",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "manhole-covers",
  "title": "Why Are Manhole Covers Round?",
  "titleKo": "맨홀 뚜껑은 왜 둥글까?",
  "emoji": "🕳️",
  "color": "#4A4A4A",
  "cefr": "A2",
  "words": 160,
  "places": []
 },
 {
  "id": "nine-numbers-one-magic-square",
  "title": "Nine Numbers, One Magic Square",
  "titleKo": "아홉 숫자로 만드는 마방진",
  "country": "China",
  "emoji": "🔢",
  "color": "#7A2E2E",
  "cefr": "A2",
  "words": 167,
  "places": [
   "China"
  ]
 },
 {
  "id": "number-in-every-circle",
  "title": "The Number Hiding in Every Circle",
  "titleKo": "모든 원에 숨어 있는 숫자",
  "emoji": "⭕",
  "color": "#3B4A8F",
  "cefr": "A2",
  "words": 158,
  "places": []
 },
 {
  "id": "one-sided-loop",
  "title": "A Paper Loop with Only One Side",
  "titleKo": "한쪽 면밖에 없는 종이 고리",
  "country": "Germany",
  "emoji": "➰",
  "color": "#264E49",
  "cefr": "A2",
  "words": 165,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "other-price-of-a-movie-ticket",
  "title": "The Other Price of a Movie Ticket",
  "titleKo": "영화표에 적히지 않은 또 하나의 값",
  "emoji": "🎟️",
  "color": "#7B3B52",
  "cefr": "A2",
  "words": 166,
  "places": []
 },
 {
  "id": "paper-that-keeps-its-shape",
  "title": "The Paper That Keeps Its Shape",
  "titleKo": "반으로 잘라도 모양이 같은 종이",
  "country": "Germany",
  "emoji": "📄",
  "color": "#304D74",
  "cefr": "A2",
  "words": 161,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "sahara-desert",
  "title": "Life in the Sahara",
  "titleKo": "사하라 사막의 삶",
  "country": "Algeria",
  "emoji": "🏜️",
  "color": "#78451F",
  "cefr": "A2",
  "words": 159,
  "places": [
   "Algeria"
  ]
 },
 {
  "id": "spotlight-effect",
  "title": "Is Everyone Looking at Me?",
  "titleKo": "모두 나만 쳐다보는 것 같을 때",
  "country": "United States",
  "emoji": "🔦",
  "color": "#4B3A6B",
  "cefr": "A2",
  "words": 155,
  "places": [
   "United States"
  ]
 },
 {
  "id": "who-pays-for-the-streetlight",
  "title": "Who Pays for the Streetlight?",
  "titleKo": "가로등은 누가 돈을 낼까?",
  "country": "South Korea",
  "emoji": "💡",
  "color": "#4A4A1F",
  "cefr": "A2",
  "words": 158,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "why-9900-won",
  "title": "Why Is It 9,900 Won?",
  "titleKo": "왜 하필 9,900원일까?",
  "country": "South Korea",
  "emoji": "🏷️",
  "color": "#60471F",
  "cefr": "A2",
  "words": 167,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "why-do-we-use-money",
  "title": "Why Do We Use Money?",
  "titleKo": "우리는 왜 돈을 쓸까요?",
  "country": "China",
  "emoji": "🪙",
  "color": "#8a6a1a",
  "cefr": "A2",
  "words": 152,
  "places": [
   "China",
   "South Korea"
  ]
 },
 {
  "id": "animal-defense",
  "title": "Animal Defense",
  "titleKo": "동물의 방어법",
  "emoji": "🦔",
  "color": "#6a4a2a",
  "cefr": "A2",
  "words": 150,
  "places": []
 },
 {
  "id": "botos-in-the-amazon-river",
  "title": "Botos in the Amazon River",
  "titleKo": "아마존강의 보토",
  "country": "Brazil",
  "emoji": "🐬",
  "color": "#a3435a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "brain-freeze",
  "title": "Brain Freeze!",
  "titleKo": "아이스크림을 먹으면 왜 머리가 띵할까?",
  "emoji": "🍦",
  "color": "#2B6C8F",
  "cefr": "A2",
  "words": 153,
  "places": []
 },
 {
  "id": "building-a-volcano",
  "title": "Building a Volcano",
  "titleKo": "화산 만들기",
  "country": "South Korea",
  "emoji": "🌋",
  "color": "#8a3b2a",
  "cefr": "A2",
  "words": 168,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "coral-reefs-in-danger",
  "title": "Coral Reefs in Danger",
  "titleKo": "위험에 처한 산호초",
  "country": "Australia",
  "emoji": "🪸",
  "color": "#1f5f8b",
  "cefr": "A2",
  "words": 150,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "disappearing-honeybees",
  "title": "Disappearing Honeybees",
  "titleKo": "사라지는 꿀벌",
  "country": "South Korea",
  "emoji": "🐝",
  "color": "#8a6a1a",
  "cefr": "A2",
  "words": 161,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "dogs-and-chocolate",
  "title": "Why Dogs Can't Eat Chocolate",
  "titleKo": "개는 왜 초콜릿을 먹으면 안 될까?",
  "emoji": "🐶",
  "color": "#593D35",
  "cefr": "A2",
  "words": 157,
  "places": []
 },
 {
  "id": "dry-eyes-at-a-screen",
  "title": "Why Do Our Eyes Feel Dry at a Screen?",
  "titleKo": "화면을 보면 왜 눈이 뻑뻑할까?",
  "emoji": "👁️",
  "color": "#24556A",
  "cefr": "A2",
  "words": 163,
  "places": []
 },
 {
  "id": "emperor-penguins",
  "title": "Emperor Penguins",
  "titleKo": "황제펭귄",
  "country": "South Korea",
  "emoji": "🐧",
  "color": "#2a3a5a",
  "cefr": "A2",
  "words": 161,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "fish-that-builds-sand-circles",
  "title": "A Fish That Builds Sand Circles",
  "titleKo": "모래 위에 원을 그리는 물고기",
  "country": "Japan",
  "emoji": "🐡",
  "color": "#1F5F8B",
  "cefr": "A2",
  "words": 150,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "garden-under-the-sea",
  "title": "Planting a Garden Under the Sea",
  "titleKo": "바닷속에 정원을 심는 사람들",
  "country": "Australia",
  "emoji": "🪸",
  "color": "#0E6B66",
  "cefr": "A2",
  "words": 168,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "gliding-dinosaur",
  "title": "Gliding Dinosaur",
  "titleKo": "활공하는 공룡",
  "country": "China",
  "emoji": "🦖",
  "color": "#4a6a2a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "China"
  ]
 },
 {
  "id": "hiccups",
  "title": "Hiccups",
  "titleKo": "딸꾹질",
  "emoji": "😮",
  "color": "#6a3a7a",
  "cefr": "A2",
  "words": 159,
  "places": []
 },
 {
  "id": "honeycomb-six-sides",
  "title": "Why Are Honeycomb Cells Six-Sided?",
  "titleKo": "벌집의 방은 왜 육각형일까?",
  "emoji": "🐝",
  "color": "#8A5A12",
  "cefr": "A2",
  "words": 165,
  "places": []
 },
 {
  "id": "how-a-carrot-grows-two-legs",
  "title": "How a Carrot Grows Two Legs",
  "titleKo": "당근에 다리가 두 개 생기는 이유",
  "emoji": "🥕",
  "color": "#B3541E",
  "cefr": "A2",
  "words": 160,
  "places": []
 },
 {
  "id": "how-dolphins-sleep",
  "title": "How Dolphins Sleep",
  "titleKo": "돌고래는 어떻게 잘까요?",
  "emoji": "💤",
  "color": "#1f4f7a",
  "cefr": "A2",
  "words": 159,
  "places": []
 },
 {
  "id": "how-plants-make-food-photosynthesis",
  "title": "How Plants Make Food: Photosynthesis",
  "titleKo": "식물은 어떻게 양분을 만들까요: 광합성",
  "emoji": "🌿",
  "color": "#2f6b3a",
  "cefr": "A2",
  "words": 158,
  "places": []
 },
 {
  "id": "left-handedness",
  "title": "Left-Handedness",
  "titleKo": "왼손잡이",
  "emoji": "✋",
  "color": "#4a4a7a",
  "cefr": "A2",
  "words": 170,
  "places": []
 },
 {
  "id": "lets-save-manatees",
  "title": "Let's Save Manatees!",
  "titleKo": "매너티를 구해요!",
  "country": "United States",
  "emoji": "🦭",
  "color": "#2a5a7a",
  "cefr": "A2",
  "words": 161,
  "places": [
   "United States"
  ]
 },
 {
  "id": "my-recorded-voice",
  "title": "Why Does My Recorded Voice Sound Strange?",
  "titleKo": "녹음한 내 목소리는 왜 낯설까?",
  "emoji": "🎙️",
  "color": "#6A2C5A",
  "cefr": "A2",
  "words": 154,
  "places": []
 },
 {
  "id": "preparing-for-a-hurricane",
  "title": "Preparing for a Hurricane",
  "titleKo": "허리케인에 대비하기",
  "country": "South Korea",
  "emoji": "🌀",
  "color": "#2a4a6a",
  "cefr": "A2",
  "words": 165,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "shy-trees-of-malaysia",
  "title": "The Shy Trees of Malaysia",
  "titleKo": "서로 닿지 않는 말레이시아의 나무",
  "country": "Malaysia",
  "emoji": "🌳",
  "color": "#2E5E3E",
  "cefr": "A2",
  "words": 158,
  "places": [
   "Malaysia"
  ]
 },
 {
  "id": "simple-machines",
  "title": "Simple Machines",
  "titleKo": "단순 기계",
  "emoji": "⚙️",
  "color": "#5a5a4a",
  "cefr": "A2",
  "words": 161,
  "places": []
 },
 {
  "id": "talking-birds",
  "title": "Talking Birds",
  "titleKo": "말하는 새",
  "emoji": "🦜",
  "color": "#2f7a5b",
  "cefr": "A2",
  "words": 160,
  "places": []
 },
 {
  "id": "the-water-cycle",
  "title": "The Water Cycle",
  "titleKo": "물의 순환",
  "emoji": "💧",
  "color": "#2f8a6b",
  "cefr": "A2",
  "words": 154,
  "places": []
 },
 {
  "id": "tiny-water-bears",
  "title": "Tiny Water Bears",
  "titleKo": "작지만 강한 곰벌레",
  "emoji": "🐻",
  "color": "#3F6B4F",
  "cefr": "A2",
  "words": 161,
  "places": []
 },
 {
  "id": "understanding-the-heart",
  "title": "Understanding the Heart",
  "titleKo": "심장 이해하기",
  "emoji": "❤️",
  "color": "#a3333a",
  "cefr": "A2",
  "words": 159,
  "places": []
 },
 {
  "id": "water-pollution",
  "title": "Water Pollution",
  "titleKo": "수질 오염",
  "emoji": "🚱",
  "color": "#1f5f8b",
  "cefr": "A2",
  "words": 159,
  "places": []
 },
 {
  "id": "what-is-global-warming",
  "title": "What Is Global Warming?",
  "titleKo": "지구 온난화란 무엇일까요?",
  "emoji": "🌡️",
  "color": "#9a4a1f",
  "cefr": "A2",
  "words": 153,
  "places": []
 },
 {
  "id": "what-is-metamorphosis",
  "title": "What Is Metamorphosis?",
  "titleKo": "탈바꿈이란 무엇일까요?",
  "emoji": "🐛",
  "color": "#4a6a2a",
  "cefr": "A2",
  "words": 158,
  "places": []
 },
 {
  "id": "where-desert-dunes-meet-the-ocean",
  "title": "Where Desert Dunes Meet the Ocean",
  "titleKo": "사막의 모래 언덕이 바다와 만나는 나미비아",
  "country": "Namibia",
  "emoji": "🪲",
  "color": "#A8541E",
  "cefr": "A2",
  "words": 162,
  "places": [
   "Namibia"
  ]
 },
 {
  "id": "why-do-we-dream",
  "title": "Why Do We Dream?",
  "titleKo": "우리는 왜 꿈을 꿀까?",
  "emoji": "💤",
  "color": "#3A2F6B",
  "cefr": "A2",
  "words": 161,
  "places": []
 },
 {
  "id": "why-ears-pop-on-a-plane",
  "title": "Why Do My Ears Pop on a Plane?",
  "titleKo": "비행기에서 귀가 왜 먹먹할까?",
  "emoji": "✈️",
  "color": "#3A6690",
  "cefr": "A2",
  "words": 165,
  "places": []
 },
 {
  "id": "why-fingers-wrinkle-in-water",
  "title": "Why Do Fingers Wrinkle in Water?",
  "titleKo": "물속에서 손가락은 왜 쪼글쪼글해질까?",
  "emoji": "🖐️",
  "color": "#8A5A3A",
  "cefr": "A2",
  "words": 158,
  "places": []
 },
 {
  "id": "why-is-it-86-degrees",
  "title": "Why Is It 86 Degrees at the Beach?",
  "titleKo": "해변이 86도라고? 화씨 이야기",
  "country": "United States",
  "emoji": "🏖️",
  "color": "#8A3B1E",
  "cefr": "A2",
  "words": 167,
  "places": [
   "United States",
   "Poland"
  ]
 },
 {
  "id": "why-is-the-sky-blue-a2",
  "title": "Why Is the Sky Blue?",
  "titleKo": "하늘은 왜 파랄까요?",
  "emoji": "🌤️",
  "color": "#2a5a8a",
  "cefr": "A2",
  "words": 168,
  "places": []
 },
 {
  "id": "why-waiting-feels-so-long",
  "title": "Why Does Waiting Feel So Long?",
  "titleKo": "기다릴 때는 왜 시간이 더디게 갈까?",
  "emoji": "⌛",
  "color": "#5B4A72",
  "cefr": "A2",
  "words": 171,
  "places": []
 },
 {
  "id": "how-far-is-a-year-of-light",
  "title": "How Far Is a Year of Light?",
  "titleKo": "빛이 일 년 동안 가는 거리는?",
  "emoji": "🌟",
  "color": "#1C2F5C",
  "cefr": "A2",
  "words": 170,
  "places": []
 },
 {
  "id": "korea-goes-to-the-moon-danuri",
  "title": "Korea Goes to the Moon: Danuri",
  "titleKo": "한국, 달에 가다: 다누리",
  "country": "South Korea",
  "emoji": "🌕",
  "color": "#2a2f5e",
  "cefr": "A2",
  "words": 156,
  "places": [
   "South Korea",
   "United States"
  ]
 },
 {
  "id": "life-on-the-space-station",
  "title": "Life on the Space Station",
  "titleKo": "우주 정거장에서의 생활",
  "country": "United States",
  "emoji": "🛰️",
  "color": "#2c3470",
  "cefr": "A2",
  "words": 159,
  "places": [
   "United States",
   "Russia",
   "South Korea"
  ]
 },
 {
  "id": "moon-that-sprays-water",
  "title": "The Moon That Sprays Water",
  "titleKo": "물을 뿜어내는 위성",
  "emoji": "🪐",
  "color": "#274060",
  "cefr": "A2",
  "words": 152,
  "places": []
 },
 {
  "id": "northern-lights",
  "title": "Dancing Lights in the Sky",
  "titleKo": "하늘에서 춤추는 빛, 오로라",
  "country": "Norway",
  "emoji": "🌌",
  "color": "#1F5A54",
  "cefr": "A2",
  "words": 161,
  "places": [
   "Norway",
   "Iceland"
  ]
 },
 {
  "id": "our-solar-system",
  "title": "Our Solar System",
  "titleKo": "우리 태양계",
  "emoji": "🪐",
  "color": "#2c3470",
  "cefr": "A2",
  "words": 170,
  "places": []
 },
 {
  "id": "spacecraft-that-touched-an-asteroid",
  "title": "The Spacecraft That Touched an Asteroid",
  "titleKo": "소행성에 살짝 닿은 탐사선",
  "country": "Japan",
  "emoji": "🛰️",
  "color": "#2F2F4F",
  "cefr": "A2",
  "words": 159,
  "places": [
   "Japan",
   "Australia"
  ]
 },
 {
  "id": "the-eye-of-jupiter",
  "title": "The 'Eye' of Jupiter",
  "titleKo": "목성의 '눈'",
  "emoji": "🪐",
  "color": "#8a4a2a",
  "cefr": "A2",
  "words": 166,
  "places": []
 },
 {
  "id": "the-first-man-on-the-moon",
  "title": "The First Man on the Moon",
  "titleKo": "달에 간 최초의 사람",
  "country": "United States",
  "emoji": "🌕",
  "color": "#2c3470",
  "cefr": "A2",
  "words": 156,
  "places": [
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "admiral-yi-sun-sin-and-the-turtle-ship",
  "title": "Admiral Yi Sun-sin and the Turtle Ship",
  "titleKo": "이순신 장군과 거북선",
  "country": "South Korea",
  "emoji": "🐢",
  "color": "#7a2a2a",
  "cefr": "A2",
  "words": 149,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "ancient-rome",
  "title": "Ancient Rome",
  "titleKo": "고대 로마",
  "country": "Italy",
  "emoji": "🏛️",
  "color": "#7a2a2a",
  "cefr": "A2",
  "words": 161,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "angkor-wat-temple-in-the-jungle",
  "title": "Angkor Wat: The Stone Temple in the Jungle",
  "titleKo": "앙코르와트: 정글 속 거대한 석조 사원",
  "country": "Cambodia",
  "emoji": "🛕",
  "color": "#5C6B2E",
  "cefr": "A2",
  "words": 167,
  "places": [
   "Cambodia"
  ]
 },
 {
  "id": "baekje-incense-burner",
  "title": "The Baekje Incense Burner",
  "titleKo": "진흙 속에서 깨어난 백제금동대향로",
  "country": "South Korea",
  "emoji": "🐉",
  "color": "#7A5A14",
  "cefr": "A2",
  "words": 164,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "bangudae-whales-on-a-cliff",
  "title": "Bangudae Petroglyphs: Whales Carved on a Cliff",
  "titleKo": "반구대 암각화: 바위에 새긴 선사 시대 고래",
  "country": "South Korea",
  "emoji": "🐋",
  "color": "#4F5F6F",
  "cefr": "A2",
  "words": 160,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "caesars-code",
  "title": "Julius Caesar's Secret Code",
  "titleKo": "카이사르의 비밀 편지",
  "country": "Italy",
  "emoji": "🔐",
  "color": "#633B32",
  "cefr": "A2",
  "words": 164,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "clay-soldiers-underground",
  "title": "Eight Thousand Clay Soldiers Underground",
  "titleKo": "땅속에 숨어 있던 8천 명의 흙 병사",
  "country": "China",
  "emoji": "🏺",
  "color": "#694033",
  "cefr": "A2",
  "words": 165,
  "places": [
   "China"
  ]
 },
 {
  "id": "croatia-and-the-necktie",
  "title": "How Croatia Gave Us the Necktie",
  "titleKo": "크로아티아가 세상에 넥타이를 선물한 이야기",
  "country": "Croatia",
  "emoji": "👔",
  "color": "#8C1F2F",
  "cefr": "A2",
  "words": 156,
  "places": [
   "Croatia"
  ]
 },
 {
  "id": "early-travelers-to-america",
  "title": "Early Travelers to America",
  "titleKo": "아메리카에 온 초기 여행자들",
  "country": "Canada",
  "emoji": "🛶",
  "color": "#2a4a6a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "Canada",
   "Spain"
  ]
 },
 {
  "id": "easter-island",
  "title": "Easter Island",
  "titleKo": "이스터섬",
  "country": "Chile",
  "emoji": "🗿",
  "color": "#5a5a4a",
  "cefr": "A2",
  "words": 166,
  "places": [
   "Chile"
  ]
 },
 {
  "id": "four-teenagers-and-lascaux-cave",
  "title": "Four Teenagers and the Lascaux Cave Paintings",
  "titleKo": "10대들이 발견한 라스코 동굴 벽화",
  "country": "France",
  "emoji": "🐂",
  "color": "#60422F",
  "cefr": "A2",
  "words": 159,
  "places": [
   "France"
  ]
 },
 {
  "id": "hwaseong-fortress",
  "title": "Hwaseong Fortress: Built with Pulleys and Plans",
  "titleKo": "수원 화성: 거중기와 기록으로 지은 성곽",
  "country": "South Korea",
  "emoji": "🏯",
  "color": "#5E4A7A",
  "cefr": "A2",
  "words": 172,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "machu-picchu",
  "title": "Machu Picchu",
  "titleKo": "마추픽추",
  "country": "Peru",
  "emoji": "⛰️",
  "color": "#3a5a3a",
  "cefr": "A2",
  "words": 170,
  "places": [
   "Peru"
  ]
 },
 {
  "id": "measured-by-thumbs-and-feet",
  "title": "Measured by Thumbs and Feet",
  "titleKo": "엄지와 발로 재던 시절: 야드파운드법의 유래",
  "country": "United Kingdom",
  "emoji": "👣",
  "color": "#5B4A8A",
  "cefr": "A2",
  "words": 166,
  "places": [
   "United Kingdom",
   "Italy",
   "United States"
  ]
 },
 {
  "id": "panama-canal",
  "title": "The Panama Canal",
  "titleKo": "파나마 운하",
  "country": "Panama",
  "emoji": "🚢",
  "color": "#164B63",
  "cefr": "A2",
  "words": 161,
  "places": [
   "Panama"
  ]
 },
 {
  "id": "petra-rose-red-city",
  "title": "Petra: The Rose-Red City Carved in Rock",
  "titleKo": "페트라: 바위를 깎아 만든 장밋빛 도시",
  "country": "Jordan",
  "emoji": "🏜️",
  "color": "#A34A3C",
  "cefr": "A2",
  "words": 162,
  "places": [
   "Jordan"
  ]
 },
 {
  "id": "the-ancient-olympics",
  "title": "The Ancient Olympics",
  "titleKo": "고대 올림픽",
  "country": "Greece",
  "emoji": "🏃",
  "color": "#7a5a1a",
  "cefr": "A2",
  "words": 158,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "the-beginning-of-the-alphabet",
  "title": "The Beginning of the Alphabet",
  "titleKo": "알파벳의 시작",
  "country": "Egypt",
  "emoji": "🔤",
  "color": "#5a3a2a",
  "cefr": "A2",
  "words": 161,
  "places": [
   "Egypt",
   "Greece"
  ]
 },
 {
  "id": "the-california-gold-rush",
  "title": "The California Gold Rush",
  "titleKo": "캘리포니아 골드러시",
  "country": "United States",
  "emoji": "⛏️",
  "color": "#8a6a1a",
  "cefr": "A2",
  "words": 159,
  "places": [
   "United States",
   "China"
  ]
 },
 {
  "id": "the-gift-of-the-nile",
  "title": "The Gift of the Nile",
  "titleKo": "나일강의 선물",
  "country": "Egypt",
  "emoji": "🏺",
  "color": "#8a6a1a",
  "cefr": "A2",
  "words": 165,
  "places": [
   "Egypt",
   "Greece"
  ]
 },
 {
  "id": "the-titanic",
  "title": "The Titanic",
  "titleKo": "타이태닉호",
  "country": "United Kingdom",
  "emoji": "🚢",
  "color": "#9a6a2f",
  "cefr": "A2",
  "words": 146,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "why-is-a-marathon-42-195",
  "title": "Why Is a Marathon 42.195 Kilometers?",
  "titleKo": "마라톤은 왜 딱 42.195킬로미터일까?",
  "country": "United Kingdom",
  "emoji": "🏃",
  "color": "#7A3B1E",
  "cefr": "A2",
  "words": 165,
  "places": [
   "United Kingdom",
   "Greece"
  ]
 },
 {
  "id": "why-ships-count-knots",
  "title": "Why Do Ships Count Knots?",
  "titleKo": "배의 속도는 왜 매듭으로 잴까?",
  "emoji": "🪢",
  "color": "#1D4568",
  "cefr": "A2",
  "words": 166,
  "places": []
 },
 {
  "id": "boxing-day",
  "title": "Boxing Day",
  "titleKo": "박싱 데이",
  "country": "United Kingdom",
  "emoji": "🎁",
  "color": "#3a5a3a",
  "cefr": "A2",
  "words": 158,
  "places": [
   "United Kingdom",
   "Canada",
   "Australia",
   "New Zealand"
  ]
 },
 {
  "id": "dragon-boat-festival",
  "title": "The Dragon Boat Festival",
  "titleKo": "단오절: 용선 경주와 대나무 잎 찹쌀밥",
  "country": "China",
  "emoji": "🐲",
  "color": "#1E6B52",
  "cefr": "A2",
  "words": 168,
  "places": [
   "China"
  ]
 },
 {
  "id": "fifteen-thousand-voices",
  "title": "Fifteen Thousand Voices on One Stage",
  "titleKo": "1만 5천 명이 함께 부르는 노래",
  "country": "Latvia",
  "emoji": "🎤",
  "color": "#63304A",
  "cefr": "A2",
  "words": 156,
  "places": [
   "Latvia"
  ]
 },
 {
  "id": "la-tomatina",
  "title": "La Tomatina",
  "titleKo": "라 토마티나",
  "country": "Spain",
  "emoji": "🍅",
  "color": "#a3332a",
  "cefr": "A2",
  "words": 162,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "new-years-eve-in-times-square",
  "title": "New Year's Eve in Times Square",
  "titleKo": "타임스스퀘어의 새해 전야",
  "country": "United States",
  "emoji": "🎆",
  "color": "#2a2a5a",
  "cefr": "A2",
  "words": 152,
  "places": [
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "thanksgiving",
  "title": "Thanksgiving Day",
  "titleKo": "추수감사절",
  "country": "United States",
  "emoji": "🦃",
  "color": "#a8572f",
  "cefr": "A2",
  "words": 161,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "a-day-for-stuffed-tortillas",
  "title": "A National Day for Stuffed Tortillas",
  "titleKo": "속 채운 토르티야를 기념하는 날",
  "country": "El Salvador",
  "emoji": "🌽",
  "color": "#9A6A10",
  "cefr": "A2",
  "words": 149,
  "places": [
   "El Salvador"
  ]
 },
 {
  "id": "how-instant-noodles-changed-meals",
  "title": "How Instant Noodles Changed Quick Meals",
  "titleKo": "인스턴트 라면이 세상의 한 끼를 바꾼 이야기",
  "country": "Japan",
  "emoji": "🍜",
  "color": "#8A4B16",
  "cefr": "A2",
  "words": 170,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "is-your-wasabi-really-wasabi",
  "title": "Is Your Wasabi Really Wasabi?",
  "titleKo": "우리가 먹는 와사비의 비밀",
  "country": "Japan",
  "emoji": "🍣",
  "color": "#4F7A28",
  "cefr": "A2",
  "words": 163,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "kimchi-food-and-sharing",
  "title": "Kimchi: Food and Sharing",
  "titleKo": "김치: 음식과 나눔",
  "country": "South Korea",
  "emoji": "🥬",
  "color": "#A83232",
  "cefr": "A2",
  "words": 155,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "surprising-home-of-fortune-cookies",
  "title": "The Surprising Home of Fortune Cookies",
  "titleKo": "포춘 쿠키의 뜻밖의 고향",
  "country": "Japan",
  "emoji": "🥠",
  "color": "#A05A00",
  "cefr": "A2",
  "words": 152,
  "places": [
   "Japan",
   "United States"
  ]
 },
 {
  "id": "the-croissant",
  "title": "The Croissant",
  "titleKo": "크루아상",
  "country": "France",
  "emoji": "🥐",
  "color": "#a3631f",
  "cefr": "A2",
  "words": 155,
  "places": [
   "France",
   "Austria",
   "South Korea"
  ]
 },
 {
  "id": "the-history-of-pizza",
  "title": "The History of Pizza",
  "titleKo": "피자의 역사",
  "country": "Italy",
  "emoji": "🍕",
  "color": "#c9722f",
  "cefr": "A2",
  "words": 150,
  "places": [
   "Italy",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "the-secret-of-dark-chocolate",
  "title": "The Secret of Dark Chocolate",
  "titleKo": "다크 초콜릿의 비밀",
  "emoji": "🍫",
  "color": "#5a3a22",
  "cefr": "A2",
  "words": 156,
  "places": []
 },
 {
  "id": "the-story-of-chocolate",
  "title": "The Story of Chocolate",
  "titleKo": "초콜릿 이야기",
  "country": "Mexico",
  "emoji": "🍫",
  "color": "#7a4a2a",
  "cefr": "A2",
  "words": 163,
  "places": [
   "Mexico",
   "Spain",
   "Switzerland"
  ]
 },
 {
  "id": "when-lobster-was-everyday-food",
  "title": "When Lobster Was Everyday Food",
  "titleKo": "바닷가재가 값싼 음식이던 시절",
  "country": "United States",
  "emoji": "🦞",
  "color": "#9C2B1F",
  "cefr": "A2",
  "words": 157,
  "places": [
   "United States",
   "Canada"
  ]
 },
 {
  "id": "why-chili-peppers-trick-your-tongue",
  "title": "Why Chili Peppers Trick Your Tongue",
  "titleKo": "고추는 왜 혀를 뜨겁게 속일까요?",
  "country": "Mexico",
  "emoji": "🌶️",
  "color": "#A32A1C",
  "cefr": "A2",
  "words": 172,
  "places": [
   "Mexico"
  ]
 },
 {
  "id": "four-great-inventions-of-ancient-china",
  "title": "Four Great Inventions of Ancient China",
  "titleKo": "고대 중국의 4대 발명품",
  "country": "China",
  "emoji": "🧭",
  "color": "#8a3b2a",
  "cefr": "A2",
  "words": 154,
  "places": [
   "China",
   "South Korea"
  ]
 },
 {
  "id": "how-joseon-kept-ice-frozen",
  "title": "How Joseon Kept Ice Frozen in Summer",
  "titleKo": "여름까지 얼음을 보관한 석빙고",
  "country": "South Korea",
  "emoji": "🧊",
  "color": "#3E6B73",
  "cefr": "A2",
  "words": 148,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "money-you-can-wash-by-mistake",
  "title": "Money You Can Wash by Mistake",
  "titleKo": "물에 젖지 않는 플라스틱 지폐",
  "country": "Australia",
  "emoji": "💵",
  "color": "#2E6B4F",
  "cefr": "A2",
  "words": 160,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "music-made-from-oil-drums",
  "title": "Music Made from Oil Drums",
  "titleKo": "오일 드럼으로 만든 악기",
  "country": "Trinidad and Tobago",
  "emoji": "🥁",
  "color": "#145350",
  "cefr": "A2",
  "words": 154,
  "places": [
   "Trinidad and Tobago"
  ]
 },
 {
  "id": "named-after-a-viking-king",
  "title": "Named After a Viking King",
  "titleKo": "바이킹 왕의 이름을 딴 블루투스",
  "country": "Denmark",
  "emoji": "📶",
  "color": "#1F4E9E",
  "cefr": "A2",
  "words": 162,
  "places": [
   "Denmark",
   "Norway"
  ]
 },
 {
  "id": "qr-code-three-squares",
  "title": "Why Does a QR Code Have Three Big Squares?",
  "titleKo": "QR 코드에는 왜 큰 네모가 세 개 있을까?",
  "country": "Japan",
  "emoji": "🔳",
  "color": "#2F2F3A",
  "cefr": "A2",
  "words": 167,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "shinkansen",
  "title": "Shinkansen",
  "titleKo": "신칸센",
  "country": "Japan",
  "emoji": "🚅",
  "color": "#3a4a5a",
  "cefr": "A2",
  "words": 168,
  "places": [
   "Japan",
   "South Korea"
  ]
 },
 {
  "id": "sticky-notes",
  "title": "The Story of Sticky Notes",
  "titleKo": "붙였다 떼는 메모지 이야기",
  "country": "United States",
  "emoji": "📝",
  "color": "#614319",
  "cefr": "A2",
  "words": 157,
  "places": [
   "United States"
  ]
 },
 {
  "id": "text-messaging",
  "title": "Text Messaging",
  "titleKo": "문자 메시지",
  "country": "United Kingdom",
  "emoji": "💬",
  "color": "#2a4a6a",
  "cefr": "A2",
  "words": 159,
  "places": [
   "United Kingdom",
   "Japan"
  ]
 },
 {
  "id": "the-telephone",
  "title": "\"Come Here, Watson!\" The First Telephone",
  "titleKo": "“왓슨, 이리 와요!” 최초의 전화",
  "country": "United States",
  "emoji": "☎️",
  "color": "#6b5aa8",
  "cefr": "A2",
  "words": 166,
  "places": [
   "United States",
   "United Kingdom",
   "Canada"
  ]
 },
 {
  "id": "the-wright-brothers",
  "title": "The Wright Brothers",
  "titleKo": "라이트 형제",
  "country": "United States",
  "emoji": "✈️",
  "color": "#2a4a7a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "United States"
  ]
 },
 {
  "id": "theremin-music-in-thin-air",
  "title": "The Theremin: Music Played in Thin Air",
  "titleKo": "손대지 않고 연주하는 악기 테레민",
  "country": "Russia",
  "emoji": "🎶",
  "color": "#4C3A73",
  "cefr": "A2",
  "words": 165,
  "places": [
   "Russia",
   "United States"
  ]
 },
 {
  "id": "why-keyboards-start-with-qwerty",
  "title": "Why Does a Keyboard Start with QWERTY?",
  "titleKo": "키보드는 왜 QWERTY로 시작할까?",
  "country": "United States",
  "emoji": "⌨️",
  "color": "#3B4A5A",
  "cefr": "A2",
  "words": 162,
  "places": [
   "United States"
  ]
 },
 {
  "id": "why-shield-kites-have-a-hole",
  "title": "Why Korean Shield Kites Have a Hole",
  "titleKo": "방패연 가운데에 구멍이 있는 까닭",
  "country": "South Korea",
  "emoji": "🪁",
  "color": "#2B5C8A",
  "cefr": "A2",
  "words": 150,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "why-the-microwave-plate-turns",
  "title": "Why Does the Plate in a Microwave Turn?",
  "titleKo": "전자레인지 안의 접시는 왜 돌까?",
  "emoji": "🍲",
  "color": "#6A3F2A",
  "cefr": "A2",
  "words": 163,
  "places": []
 },
 {
  "id": "yellow-blocks-on-the-sidewalk",
  "title": "Yellow Blocks on the Sidewalk",
  "titleKo": "길 위의 노란 점자블록",
  "country": "Japan",
  "emoji": "🟡",
  "color": "#8A6D00",
  "cefr": "A2",
  "words": 167,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "amelia-earhart",
  "title": "Amelia Earhart: Pilot",
  "titleKo": "아멜리아 에어하트: 비행기 조종사",
  "country": "United States",
  "emoji": "✈️",
  "color": "#204563",
  "cefr": "A2",
  "words": 156,
  "places": [
   "United States"
  ]
 },
 {
  "id": "americas-first-female-doctor",
  "title": "America's First Female Doctor",
  "titleKo": "미국 최초의 여성 의사",
  "country": "United States",
  "emoji": "🩺",
  "color": "#3a5a6a",
  "cefr": "A2",
  "words": 152,
  "places": [
   "United States",
   "United Kingdom"
  ]
 },
 {
  "id": "archimedes-crown",
  "title": "Archimedes and the Crown",
  "titleKo": "아르키메데스와 왕관",
  "country": "Greece",
  "emoji": "👑",
  "color": "#503574",
  "cefr": "A2",
  "words": 164,
  "places": [
   "Greece",
   "Italy"
  ]
 },
 {
  "id": "florence-nightingale",
  "title": "Florence Nightingale",
  "titleKo": "플로렌스 나이팅게일",
  "country": "United Kingdom",
  "emoji": "🏮",
  "color": "#6a3a5a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "United Kingdom",
   "Italy"
  ]
 },
 {
  "id": "gaudi-learning-from-nature",
  "title": "Antoni Gaudí: Learning from Nature",
  "titleKo": "안토니 가우디: 자연에서 영감을 얻은 건축가",
  "country": "Spain",
  "emoji": "⛪",
  "color": "#8A5A1C",
  "cefr": "A2",
  "words": 163,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "jackie-robinson",
  "title": "Jackie Robinson",
  "titleKo": "재키 로빈슨",
  "country": "United States",
  "emoji": "⚾",
  "color": "#2a3a6a",
  "cefr": "A2",
  "words": 153,
  "places": [
   "United States"
  ]
 },
 {
  "id": "jacques-cousteau-deep-sea",
  "title": "Jacques Cousteau: Exploring the Deep Sea",
  "titleKo": "바닷속을 세상에 알린 자크 쿠스토",
  "country": "France",
  "emoji": "🤿",
  "color": "#134960",
  "cefr": "A2",
  "words": 157,
  "places": [
   "France"
  ]
 },
 {
  "id": "kim-hong-do",
  "title": "Kim Hong-do: Painter of Everyday Life",
  "titleKo": "김홍도: 일상을 그린 화가",
  "country": "South Korea",
  "emoji": "🎨",
  "color": "#354C3E",
  "cefr": "A2",
  "words": 163,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "kim-man-deok",
  "title": "Kim Man-deok: The Merchant Who Saved Jeju",
  "titleKo": "김만덕: 전 재산으로 제주를 구한 여성 상인",
  "country": "South Korea",
  "emoji": "🌾",
  "color": "#6A3D4F",
  "cefr": "A2",
  "words": 170,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "louis-braille",
  "title": "Louis Braille",
  "titleKo": "루이 브라유",
  "country": "France",
  "emoji": "👆",
  "color": "#3a4a6a",
  "cefr": "A2",
  "words": 160,
  "places": [
   "France",
   "South Korea"
  ]
 },
 {
  "id": "marie-curie",
  "title": "Marie Curie",
  "titleKo": "마리 퀴리",
  "country": "Poland",
  "emoji": "⚗️",
  "color": "#a8842f",
  "cefr": "A2",
  "words": 151,
  "places": [
   "Poland",
   "France"
  ]
 },
 {
  "id": "mozart-and-beethoven",
  "title": "Mozart and Beethoven",
  "titleKo": "모차르트와 베토벤",
  "country": "Austria",
  "emoji": "🎹",
  "color": "#3a3a4a",
  "cefr": "A2",
  "words": 163,
  "places": [
   "Austria",
   "Germany"
  ]
 },
 {
  "id": "nellie-bly-around-the-world",
  "title": "Nellie Bly: Around the World in 72 Days",
  "titleKo": "72일 만에 세계를 돈 넬리 블라이",
  "country": "United States",
  "emoji": "🧳",
  "color": "#403D6A",
  "cefr": "A2",
  "words": 155,
  "places": [
   "United States"
  ]
 },
 {
  "id": "picasso",
  "title": "Picasso",
  "titleKo": "피카소",
  "country": "Spain",
  "emoji": "🎨",
  "color": "#6a3a6a",
  "cefr": "A2",
  "words": 158,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "shin-saimdang",
  "title": "Shin Saimdang: Artist of Joseon",
  "titleKo": "신사임당: 조선의 예술가",
  "country": "South Korea",
  "emoji": "🎨",
  "color": "#2E4A3E",
  "cefr": "A2",
  "words": 161,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "terry-fox-across-canada",
  "title": "One Step at a Time Across Canada",
  "titleKo": "의족으로 캐나다를 달린 테리 폭스",
  "country": "Canada",
  "emoji": "🍁",
  "color": "#733847",
  "cefr": "A2",
  "words": 158,
  "places": [
   "Canada"
  ]
 },
 {
  "id": "van-gogh-starry-night",
  "title": "Van Gogh and The Starry Night",
  "titleKo": "반 고흐와 별이 빛나는 밤",
  "country": "Netherlands",
  "emoji": "🌌",
  "color": "#243467",
  "cefr": "A2",
  "words": 162,
  "places": [
   "Netherlands",
   "France"
  ]
 },
 {
  "id": "wang-zhenyi-explaining-eclipses",
  "title": "Wang Zhenyi: Explaining Eclipses at Home",
  "titleKo": "등불과 거울로 월식을 밝힌 왕전이",
  "country": "China",
  "emoji": "🌘",
  "color": "#3B2F6B",
  "cefr": "A2",
  "words": 170,
  "places": [
   "China"
  ]
 },
 {
  "id": "wangari-maathai",
  "title": "Wangari Maathai: The Woman Who Planted Trees",
  "titleKo": "왕가리 마타이: 나무를 심은 여성",
  "country": "Kenya",
  "emoji": "🌳",
  "color": "#24573B",
  "cefr": "A2",
  "words": 158,
  "places": [
   "Kenya"
  ]
 },
 {
  "id": "william-kamkwamba",
  "title": "William Kamkwamba and the Windmill",
  "titleKo": "윌리엄 캄쾀바와 풍차",
  "country": "Malawi",
  "emoji": "💡",
  "color": "#234B5B",
  "cefr": "A2",
  "words": 154,
  "places": [
   "Malawi"
  ]
 },
 {
  "id": "yu-gwan-sun",
  "title": "Yu Gwan-sun: A Voice for Independence",
  "titleKo": "유관순: 독립을 외친 목소리",
  "country": "South Korea",
  "emoji": "📣",
  "color": "#244365",
  "cefr": "A2",
  "words": 153,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "arctic-town-with-no-cats",
  "title": "The Arctic Town with No Cats",
  "titleKo": "고양이를 키울 수 없는 북극 마을",
  "country": "Norway",
  "emoji": "🐈",
  "color": "#3C5A73",
  "cefr": "A2",
  "words": 160,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "before-the-whistle-the-haka",
  "title": "Before the Whistle: The Haka",
  "titleKo": "경기 전 추는 뉴질랜드의 하카",
  "country": "New Zealand",
  "emoji": "🏉",
  "color": "#203F3D",
  "cefr": "A2",
  "words": 166,
  "places": [
   "New Zealand"
  ]
 },
 {
  "id": "bridge-made-of-living-roots",
  "title": "A Bridge Made of Living Roots",
  "titleKo": "살아 있는 뿌리로 만든 다리",
  "country": "India",
  "emoji": "🌉",
  "color": "#3E5A2A",
  "cefr": "A2",
  "words": 156,
  "places": [
   "India"
  ]
 },
 {
  "id": "chunhyangga",
  "title": "Chunhyangga: A Pansori Love Story",
  "titleKo": "춘향가: 판소리로 듣는 사랑 이야기",
  "country": "South Korea",
  "emoji": "🥁",
  "color": "#65374C",
  "cefr": "A2",
  "words": 154,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "clean-up-saturday-in-rwanda",
  "title": "Clean-Up Saturday in Rwanda",
  "titleKo": "르완다의 다 함께 청소하는 토요일",
  "country": "Rwanda",
  "emoji": "🧹",
  "color": "#2F6E5B",
  "cefr": "A2",
  "words": 149,
  "places": [
   "Rwanda"
  ]
 },
 {
  "id": "cloth-hammered-from-tree-bark",
  "title": "Cloth Hammered from Tree Bark",
  "titleKo": "나무껍질을 두드려 만든 천",
  "country": "Uganda",
  "emoji": "🌳",
  "color": "#8B4A24",
  "cefr": "A2",
  "words": 149,
  "places": [
   "Uganda"
  ]
 },
 {
  "id": "dragons-east-and-west",
  "title": "Dragons: East and West",
  "titleKo": "동양과 서양의 용",
  "country": "China",
  "emoji": "🐉",
  "color": "#7a2a2a",
  "cefr": "A2",
  "words": 165,
  "places": [
   "China",
   "South Korea",
   "Japan"
  ]
 },
 {
  "id": "is-emoji-an-english-word",
  "title": "Is Emoji an English Word?",
  "titleKo": "이모지는 영어에서 온 말일까?",
  "country": "Japan",
  "emoji": "😀",
  "color": "#7A5A12",
  "cefr": "A2",
  "words": 165,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "kabaddi-tag-in-one-breath",
  "title": "Kabaddi: Tag in One Breath",
  "titleKo": "한 번의 숨으로 달리는 카바디",
  "country": "India",
  "emoji": "🤼",
  "color": "#235543",
  "cefr": "A2",
  "words": 156,
  "places": [
   "India"
  ]
 },
 {
  "id": "kimjang-making-kimchi-together",
  "title": "Kimjang: Making Kimchi Together",
  "titleKo": "김장: 함께 김치 담그기",
  "country": "South Korea",
  "emoji": "🥬",
  "color": "#a3332a",
  "cefr": "A2",
  "words": 152,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "loki-the-trickster",
  "title": "Loki the Trickster",
  "titleKo": "장난꾸러기 신 로키",
  "country": "Norway",
  "emoji": "🦊",
  "color": "#4a3a5a",
  "cefr": "A2",
  "words": 157,
  "places": [
   "Norway",
   "Sweden",
   "Denmark"
  ]
 },
 {
  "id": "lucky-charms",
  "title": "Lucky Charms",
  "titleKo": "행운의 부적",
  "country": "Ireland",
  "emoji": "🍀",
  "color": "#2a6a3a",
  "cefr": "A2",
  "words": 163,
  "places": [
   "Ireland",
   "Japan",
   "Turkey",
   "South Korea"
  ]
 },
 {
  "id": "masks-that-change-their-face",
  "title": "Wooden Masks That Change Their Face",
  "titleKo": "고개에 따라 표정이 바뀌는 하회탈",
  "country": "South Korea",
  "emoji": "🎭",
  "color": "#6B3A1E",
  "cefr": "A2",
  "words": 163,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "prometheus-brings-fire",
  "title": "Prometheus Brings Fire",
  "titleKo": "불을 가져온 프로메테우스",
  "country": "Greece",
  "emoji": "🔥",
  "color": "#a3431f",
  "cefr": "A2",
  "words": 157,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "reggae-put-jamaica-on-the-map",
  "title": "How Reggae Music Put Jamaica on the Map",
  "titleKo": "레게 음악이 자메이카를 세계에 알린 이야기",
  "country": "Jamaica",
  "emoji": "🎶",
  "color": "#2D6B2F",
  "cefr": "A2",
  "words": 157,
  "places": [
   "Jamaica"
  ]
 },
 {
  "id": "rice-terraces-philippines",
  "title": "The Rice Terraces of the Philippines",
  "titleKo": "필리핀의 계단식 논",
  "country": "Philippines",
  "emoji": "🌾",
  "color": "#245335",
  "cefr": "A2",
  "words": 148,
  "places": [
   "Philippines"
  ]
 },
 {
  "id": "rose-valley",
  "title": "The Rose Valley of Bulgaria",
  "titleKo": "불가리아의 장미 계곡",
  "country": "Bulgaria",
  "emoji": "🌹",
  "color": "#8B234D",
  "cefr": "A2",
  "words": 162,
  "places": [
   "Bulgaria"
  ]
 },
 {
  "id": "round-home-built-without-nails",
  "title": "A Round Home Built Without Nails",
  "titleKo": "못 없이 짓는 둥근 집",
  "country": "Kyrgyzstan",
  "emoji": "⛺",
  "color": "#7A3B2E",
  "cefr": "A2",
  "words": 158,
  "places": [
   "Kyrgyzstan"
  ]
 },
 {
  "id": "taekwondo-belts-and-uniforms",
  "title": "Taekwondo Belts and Uniforms",
  "titleKo": "태권도 띠와 도복",
  "country": "South Korea",
  "emoji": "🥋",
  "color": "#3a3a3a",
  "cefr": "A2",
  "words": 168,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-changgo",
  "title": "The Changgo",
  "titleKo": "장구",
  "country": "South Korea",
  "emoji": "🥁",
  "color": "#8a3a2a",
  "cefr": "A2",
  "words": 166,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-eiffel-tower",
  "title": "The Eiffel Tower",
  "titleKo": "에펠탑",
  "country": "France",
  "emoji": "🗼",
  "color": "#5a4a3a",
  "cefr": "A2",
  "words": 162,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-korean-tea-ceremony",
  "title": "The Korean Tea Ceremony",
  "titleKo": "한국의 다도",
  "country": "South Korea",
  "emoji": "🍵",
  "color": "#4a6a3a",
  "cefr": "A2",
  "words": 163,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "the-magic-flute",
  "title": "The Magic Flute",
  "titleKo": "마술피리",
  "country": "Austria",
  "emoji": "🎶",
  "color": "#354064",
  "cefr": "A2",
  "words": 154,
  "places": [
   "Austria"
  ]
 },
 {
  "id": "the-mona-lisa",
  "title": "The Mona Lisa",
  "titleKo": "모나리자",
  "country": "Italy",
  "emoji": "🖼️",
  "color": "#6a4a2a",
  "cefr": "A2",
  "words": 167,
  "places": [
   "Italy",
   "France"
  ]
 },
 {
  "id": "the-olympic-games",
  "title": "The Olympic Games",
  "titleKo": "올림픽 이야기",
  "country": "Greece",
  "emoji": "🏅",
  "color": "#2f8a8a",
  "cefr": "A2",
  "words": 165,
  "places": [
   "Greece",
   "France",
   "South Korea"
  ]
 },
 {
  "id": "the-paralympic-games",
  "title": "The Paralympic Games",
  "titleKo": "패럴림픽",
  "country": "United Kingdom",
  "emoji": "♿",
  "color": "#2a5a7a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "United Kingdom",
   "Italy",
   "South Korea"
  ]
 },
 {
  "id": "the-pueblo",
  "title": "The Pueblo",
  "titleKo": "푸에블로",
  "country": "United States",
  "emoji": "🏜️",
  "color": "#8a5a2a",
  "cefr": "A2",
  "words": 159,
  "places": [
   "United States",
   "Mexico",
   "Spain"
  ]
 },
 {
  "id": "the-taj-mahal",
  "title": "The Taj Mahal",
  "titleKo": "타지마할",
  "country": "India",
  "emoji": "🕌",
  "color": "#7a6a5a",
  "cefr": "A2",
  "words": 164,
  "places": [
   "India"
  ]
 },
 {
  "id": "the-vegetable-orchestra",
  "title": "The Vegetable Orchestra",
  "titleKo": "채소 오케스트라",
  "country": "Austria",
  "emoji": "🥕",
  "color": "#a3531f",
  "cefr": "A2",
  "words": 152,
  "places": [
   "Austria"
  ]
 },
 {
  "id": "upside-down-question-mark",
  "title": "Why Is That Question Mark Upside Down?",
  "titleKo": "물음표가 왜 거꾸로 서 있을까?",
  "country": "Spain",
  "emoji": "❓",
  "color": "#8A3A1E",
  "cefr": "A2",
  "words": 151,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "what-is-pickleball",
  "title": "What Is Pickleball?",
  "titleKo": "피클볼은 어떤 운동일까?",
  "country": "United States",
  "emoji": "🏓",
  "color": "#3C6E47",
  "cefr": "A2",
  "words": 171,
  "places": [
   "United States"
  ]
 },
 {
  "id": "when-seashells-were-dice",
  "title": "When Seashells Were Dice",
  "titleKo": "조개껍데기가 주사위였을 때",
  "country": "India",
  "emoji": "🐚",
  "color": "#8C5A2B",
  "cefr": "A2",
  "words": 157,
  "places": [
   "India"
  ]
 },
 {
  "id": "where-trevi-fountain-coins-go",
  "title": "Where Do Trevi Fountain’s Coins Go?",
  "titleKo": "트레비 분수에 던진 동전의 행방",
  "country": "Italy",
  "emoji": "⛲",
  "color": "#2A6F85",
  "cefr": "A2",
  "words": 163,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "worry-dolls",
  "title": "Worry Dolls of Guatemala",
  "titleKo": "과테말라의 걱정 인형",
  "country": "Guatemala",
  "emoji": "🪆",
  "color": "#7A1F4B",
  "cefr": "A2",
  "words": 155,
  "places": [
   "Guatemala"
  ]
 },
 {
  "id": "animal-doctors",
  "title": "Animal Doctors",
  "titleKo": "동물 의사",
  "country": "South Korea",
  "emoji": "🐾",
  "color": "#2a6a5a",
  "cefr": "A2",
  "words": 164,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "how-a-boy-added-1-to-100",
  "title": "How a Boy Added 1 to 100 in Seconds",
  "titleKo": "1부터 100까지 순식간에 더한 소년 가우스",
  "country": "Germany",
  "emoji": "🧮",
  "color": "#5A4320",
  "cefr": "A2",
  "words": 161,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "saving-energy-at-home",
  "title": "Be an Energy Hero",
  "titleKo": "에너지 지킴이가 되어요",
  "emoji": "💡",
  "color": "#4f8a3c",
  "cefr": "A2",
  "words": 156,
  "places": []
 },
 {
  "id": "starting-a-habit",
  "title": "Why Is Starting a Habit So Hard?",
  "titleKo": "새 습관 만들기는 왜 어려울까?",
  "emoji": "🔁",
  "color": "#7A5C1E",
  "cefr": "A2",
  "words": 159,
  "places": []
 },
 {
  "id": "staying-safe-online",
  "title": "Staying Safe Online",
  "titleKo": "온라인에서 안전하게 지내기",
  "emoji": "🔒",
  "color": "#2a4a5a",
  "cefr": "A2",
  "words": 156,
  "places": []
 },
 {
  "id": "the-garbage-problem",
  "title": "The Garbage Problem",
  "titleKo": "쓰레기 문제",
  "country": "South Korea",
  "emoji": "🗑️",
  "color": "#4a5a3a",
  "cefr": "A2",
  "words": 155,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "antarctica",
  "title": "Antarctica",
  "titleKo": "남극 대륙",
  "country": "South Korea",
  "emoji": "🧊",
  "color": "#2a5a7a",
  "cefr": "B1",
  "words": 242,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "can-you-name-your-baby-anything",
  "title": "Can You Name Your Baby Anything in Denmark?",
  "titleKo": "아기 이름을 법으로 정하는 덴마크",
  "country": "Denmark",
  "emoji": "🍼",
  "color": "#8A2F3C",
  "cefr": "B1",
  "words": 266,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "chessboard-with-two-missing-corners",
  "title": "The Chessboard with Two Missing Corners",
  "titleKo": "두 귀퉁이가 사라진 체스판",
  "emoji": "♟️",
  "color": "#3A3A3A",
  "cefr": "B1",
  "words": 257,
  "places": []
 },
 {
  "id": "cost-of-a-free-trial",
  "title": "The Cost of a Free Trial",
  "titleKo": "무료 체험에 숨어 있는 비용",
  "emoji": "🎁",
  "color": "#1F5C7A",
  "cefr": "B1",
  "words": 232,
  "places": []
 },
 {
  "id": "country-where-you-ride-for-free",
  "title": "The Country Where You Ride for Free",
  "titleKo": "버스도 기차도 공짜로 타는 나라",
  "country": "Luxembourg",
  "emoji": "🚋",
  "color": "#1C5C8C",
  "cefr": "B1",
  "words": 251,
  "places": [
   "Luxembourg"
  ]
 },
 {
  "id": "driving-on-the-left",
  "title": "Why Do Some Countries Drive on the Left?",
  "titleKo": "왜 어떤 나라는 왼쪽으로 달릴까?",
  "country": "United Kingdom",
  "emoji": "🚗",
  "color": "#3f6fa8",
  "cefr": "B1",
  "words": 263,
  "places": [
   "United Kingdom",
   "Japan",
   "France",
   "United States"
  ]
 },
 {
  "id": "how-can-a-bank-pay-you-to-save",
  "title": "How Can a Bank Pay You to Save?",
  "titleKo": "은행은 왜 저축한 사람에게 돈을 줄까?",
  "emoji": "🏦",
  "color": "#2F5D3A",
  "cefr": "B1",
  "words": 272,
  "places": []
 },
 {
  "id": "movie-or-an-ad",
  "title": "Is It a Movie or an Ad?",
  "titleKo": "영화일까, 광고일까?",
  "emoji": "🥤",
  "color": "#7B2D3E",
  "cefr": "B1",
  "words": 231,
  "places": []
 },
 {
  "id": "same-birthday-classroom",
  "title": "Two Birthdays in One Classroom",
  "titleKo": "우리 반에 생일이 같은 친구가 있을까?",
  "emoji": "🎂",
  "color": "#493960",
  "cefr": "B1",
  "words": 242,
  "places": []
 },
 {
  "id": "should-you-switch-doors",
  "title": "Should You Switch Doors?",
  "titleKo": "선택한 문을 바꾸는 게 좋을까?",
  "country": "United States",
  "emoji": "🚪",
  "color": "#493B69",
  "cefr": "B1",
  "words": 254,
  "places": [
   "United States"
  ]
 },
 {
  "id": "stand-still-or-walk-escalator",
  "title": "Stand Still or Walk? The Escalator Question",
  "titleKo": "에스컬레이터, 서서 갈까 걸어갈까?",
  "country": "United Kingdom",
  "emoji": "🚇",
  "color": "#7A3E12",
  "cefr": "B1",
  "words": 242,
  "places": [
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "the-k-that-nobody-hears",
  "title": "The K That Nobody Hears",
  "titleKo": "아무도 듣지 못하는 K",
  "country": "United Kingdom",
  "emoji": "🤫",
  "color": "#4B3B6B",
  "cefr": "B1",
  "words": 223,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-loch-ness-monster",
  "title": "The Loch Ness Monster",
  "titleKo": "네스호의 괴물",
  "country": "United Kingdom",
  "emoji": "🦕",
  "color": "#2a5a4a",
  "cefr": "B1",
  "words": 253,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "who-pays-broken-phone",
  "title": "Who Pays for a Broken Phone?",
  "titleKo": "휴대폰이 깨지면 누가 돈을 낼까?",
  "emoji": "📱",
  "color": "#2D4F6C",
  "cefr": "B1",
  "words": 230,
  "places": []
 },
 {
  "id": "why-swiss-guinea-pigs-need-company",
  "title": "Why Swiss Guinea Pigs Need Company",
  "titleKo": "스위스의 기니피그에게 친구가 필요한 이유",
  "country": "Switzerland",
  "emoji": "🐹",
  "color": "#8A4F2A",
  "cefr": "B1",
  "words": 228,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "absolute-zero-kelvin",
  "title": "Absolute Zero: The Coldest Number",
  "titleKo": "절대 영도: 가장 차가운 온도와 절대 온도 이야기",
  "country": "United Kingdom",
  "emoji": "🥶",
  "color": "#23406E",
  "cefr": "B1",
  "words": 247,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "alexander-fleming-and-penicillin",
  "title": "Alexander Fleming and Penicillin",
  "titleKo": "알렉산더 플레밍과 페니실린",
  "country": "United Kingdom",
  "emoji": "💊",
  "color": "#2a6a5a",
  "cefr": "B1",
  "words": 227,
  "places": [
   "United Kingdom",
   "United States"
  ]
 },
 {
  "id": "butterfly-bluff",
  "title": "Butterfly Bluff",
  "titleKo": "나비의 속임수",
  "emoji": "🦋",
  "color": "#7a3a6a",
  "cefr": "B1",
  "words": 236,
  "places": []
 },
 {
  "id": "change-your-answer",
  "title": "Would You Change Your Answer?",
  "titleKo": "친구들 때문에 답을 바꿀까?",
  "country": "United States",
  "emoji": "🤔",
  "color": "#5A3A6E",
  "cefr": "B1",
  "words": 244,
  "places": [
   "United States"
  ]
 },
 {
  "id": "color-and-mood",
  "title": "Color and Mood",
  "titleKo": "색깔과 기분",
  "country": "South Korea",
  "emoji": "🎨",
  "color": "#5a3a7a",
  "cefr": "B1",
  "words": 249,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "cpr-with-a-beat",
  "title": "Save a Life with a Beat",
  "titleKo": "노래 박자로 생명을 구해요",
  "emoji": "❤️",
  "color": "#7A2E3A",
  "cefr": "B1",
  "words": 261,
  "places": []
 },
 {
  "id": "dodo-birds",
  "title": "Dodo Birds",
  "titleKo": "도도새",
  "emoji": "🦤",
  "color": "#6a5a3a",
  "cefr": "B1",
  "words": 243,
  "places": []
 },
 {
  "id": "earworms",
  "title": "Why Songs Get Stuck in Your Head",
  "titleKo": "노래는 왜 머릿속에서 맴돌까요?",
  "emoji": "🎶",
  "color": "#2c3e50",
  "cefr": "B1",
  "words": 230,
  "places": []
 },
 {
  "id": "el-ni-o",
  "title": "El Niño",
  "titleKo": "엘니뇨",
  "country": "Peru",
  "emoji": "🌡️",
  "color": "#8a4a1f",
  "cefr": "B1",
  "words": 221,
  "places": [
   "Peru",
   "Spain",
   "Australia",
   "Indonesia"
  ]
 },
 {
  "id": "groundwater",
  "title": "Groundwater",
  "titleKo": "지하수",
  "emoji": "💧",
  "color": "#1f5f8b",
  "cefr": "B1",
  "words": 234,
  "places": []
 },
 {
  "id": "how-bats-see-with-sound",
  "title": "How Bats See with Sound",
  "titleKo": "박쥐는 소리로 어떻게 볼까요",
  "emoji": "🦇",
  "color": "#3a3a5a",
  "cefr": "B1",
  "words": 231,
  "places": []
 },
 {
  "id": "how-memory-works",
  "title": "How Memory Works",
  "titleKo": "기억은 어떻게 작동할까요?",
  "emoji": "🧠",
  "color": "#25457A",
  "cefr": "B1",
  "words": 222,
  "places": []
 },
 {
  "id": "how-tsunamis-are-made",
  "title": "How Tsunamis Are Made",
  "titleKo": "쓰나미는 어떻게 만들어질까요?",
  "country": "Japan",
  "emoji": "🌊",
  "color": "#1f4f7a",
  "cefr": "B1",
  "words": 229,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "how-volcanoes-work",
  "title": "How Volcanoes Work",
  "titleKo": "화산의 원리",
  "country": "South Korea",
  "emoji": "🌋",
  "color": "#B71C1C",
  "cefr": "B1",
  "words": 207,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "jellyfish-grows-young-again",
  "title": "The Jellyfish That Grows Young Again",
  "titleKo": "다시 어려지는 해파리",
  "emoji": "🪼",
  "color": "#5B3A7E",
  "cefr": "B1",
  "words": 223,
  "places": []
 },
 {
  "id": "koko-the-gorilla",
  "title": "Koko the Gorilla",
  "titleKo": "고릴라 코코",
  "emoji": "🦍",
  "color": "#4a4a3a",
  "cefr": "B1",
  "words": 226,
  "places": []
 },
 {
  "id": "microplastics",
  "title": "Microplastics",
  "titleKo": "미세 플라스틱",
  "country": "South Korea",
  "emoji": "🧴",
  "color": "#1f4f7a",
  "cefr": "B1",
  "words": 240,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "muscles-in-our-body",
  "title": "Muscles in Our Body",
  "titleKo": "우리 몸의 근육",
  "emoji": "💪",
  "color": "#8a2a3a",
  "cefr": "B1",
  "words": 235,
  "places": []
 },
 {
  "id": "mystery-of-the-sliding-stones",
  "title": "The Mystery of the Sliding Stones",
  "titleKo": "사막 위를 저절로 움직이는 돌의 비밀",
  "country": "United States",
  "emoji": "🪨",
  "color": "#62432F",
  "cefr": "B1",
  "words": 252,
  "places": [
   "United States"
  ]
 },
 {
  "id": "onggi-clay-jars-that-breathe",
  "title": "Onggi: Clay Jars That Breathe",
  "titleKo": "숨 쉬는 한국의 전통 옹기",
  "country": "South Korea",
  "emoji": "🏺",
  "color": "#6B3E26",
  "cefr": "B1",
  "words": 229,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "our-internal-clock",
  "title": "Our Internal Clock",
  "titleKo": "우리 몸속의 시계",
  "emoji": "⏰",
  "color": "#3a3a6a",
  "cefr": "B1",
  "words": 243,
  "places": []
 },
 {
  "id": "peanut-looks-like-danger",
  "title": "When a Peanut Looks Like a Danger",
  "titleKo": "땅콩을 위험하다고 착각하는 몸",
  "emoji": "🥜",
  "color": "#694533",
  "cefr": "B1",
  "words": 243,
  "places": []
 },
 {
  "id": "pimples-true-or-false",
  "title": "Pimples: True or False?",
  "titleKo": "여드름, 진짜일까 거짓일까?",
  "emoji": "🔍",
  "color": "#8B3A62",
  "cefr": "B1",
  "words": 223,
  "places": []
 },
 {
  "id": "rainforests",
  "title": "Rainforests",
  "titleKo": "열대우림",
  "emoji": "🌴",
  "color": "#2f6b3a",
  "cefr": "B1",
  "words": 237,
  "places": []
 },
 {
  "id": "river-that-flows-into-a-desert",
  "title": "The River That Flows into a Desert",
  "titleKo": "바다 대신 사막으로 흐르는 강",
  "country": "Botswana",
  "emoji": "🐘",
  "color": "#2E6B4F",
  "cefr": "B1",
  "words": 225,
  "places": [
   "Botswana"
  ]
 },
 {
  "id": "sound-goes-up-ten-decibels",
  "title": "What Happens When Sound Goes Up Ten Decibels?",
  "titleKo": "소리가 10데시벨 커지면?",
  "emoji": "🔊",
  "color": "#304875",
  "cefr": "B1",
  "words": 247,
  "places": []
 },
 {
  "id": "teenagers-sleep",
  "title": "Why Do Teenagers Need More Sleep?",
  "titleKo": "청소년은 왜 잠을 더 많이 자야 할까요?",
  "emoji": "😴",
  "color": "#2C3E50",
  "cefr": "B1",
  "words": 254,
  "places": []
 },
 {
  "id": "the-marshmallow-test",
  "title": "The Marshmallow Test",
  "titleKo": "마시멜로 실험",
  "emoji": "🍡",
  "color": "#7a3a5a",
  "cefr": "B1",
  "words": 230,
  "places": []
 },
 {
  "id": "the-speed-of-sound",
  "title": "The Speed of Sound",
  "titleKo": "소리의 속도",
  "emoji": "🔊",
  "color": "#2a4a7a",
  "cefr": "B1",
  "words": 248,
  "places": []
 },
 {
  "id": "volcanoes-that-bubble-cold-mud",
  "title": "Volcanoes That Bubble Cold Mud",
  "titleKo": "차가운 진흙이 보글거리는 화산",
  "country": "Azerbaijan",
  "emoji": "🌋",
  "color": "#294E60",
  "cefr": "B1",
  "words": 247,
  "places": [
   "Azerbaijan"
  ]
 },
 {
  "id": "whale-and-dolphin-communication",
  "title": "Whale and Dolphin Communication",
  "titleKo": "고래와 돌고래의 의사소통",
  "emoji": "🐬",
  "color": "#1f5a7a",
  "cefr": "B1",
  "words": 242,
  "places": []
 },
 {
  "id": "what-we-can-learn-from-fossils",
  "title": "What We Can Learn from Fossils",
  "titleKo": "화석에서 배울 수 있는 것",
  "country": "South Korea",
  "emoji": "🦴",
  "color": "#6b5233",
  "cefr": "B1",
  "words": 238,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "where-did-the-stars-go",
  "title": "Where Did the Stars Go?",
  "titleKo": "별은 모두 어디로 갔을까?",
  "emoji": "✨",
  "color": "#1C2B4A",
  "cefr": "B1",
  "words": 231,
  "places": []
 },
 {
  "id": "who-names-the-typhoons",
  "title": "Who Names the Typhoons?",
  "titleKo": "태풍 이름은 누가 지을까?",
  "country": "South Korea",
  "emoji": "🌀",
  "color": "#23626B",
  "cefr": "B1",
  "words": 228,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "why-is-my-mug-worth-more",
  "title": "Why Is My Mug Worth More to Me?",
  "titleKo": "내 컵은 왜 더 비싸게 느껴질까?",
  "country": "United States",
  "emoji": "☕",
  "color": "#5C3D2E",
  "cefr": "B1",
  "words": 272,
  "places": [
   "United States"
  ]
 },
 {
  "id": "why-is-the-sky-blue",
  "title": "Why Is the Sky Blue?",
  "titleKo": "하늘은 왜 파랄까?",
  "country": "United Kingdom",
  "emoji": "🌤️",
  "color": "#2f8a6b",
  "cefr": "B1",
  "words": 232,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "why-we-get-dizzy-after-spinning",
  "title": "Why Do We Get Dizzy After Spinning?",
  "titleKo": "빙글빙글 돌고 나면 왜 어지러울까?",
  "emoji": "💫",
  "color": "#1E5F5B",
  "cefr": "B1",
  "words": 267,
  "places": []
 },
 {
  "id": "why-we-laugh",
  "title": "Why Do We Laugh?",
  "titleKo": "우리는 왜 웃을까요?",
  "emoji": "😄",
  "color": "#27536B",
  "cefr": "B1",
  "words": 229,
  "places": []
 },
 {
  "id": "your-amazing-brain",
  "title": "Your Amazing Brain",
  "titleKo": "놀라운 우리의 뇌",
  "emoji": "🧠",
  "color": "#8a2a4a",
  "cefr": "B1",
  "words": 223,
  "places": []
 },
 {
  "id": "body-changes-in-space",
  "title": "Body Changes in Space",
  "titleKo": "우주에서의 몸의 변화",
  "emoji": "🧑‍🚀",
  "color": "#2c3470",
  "cefr": "B1",
  "words": 230,
  "places": []
 },
 {
  "id": "helicopter-in-the-thin-air-of-mars",
  "title": "A Helicopter in the Thin Air of Mars",
  "titleKo": "화성의 희박한 공기 속을 난 헬리콥터",
  "country": "United States",
  "emoji": "🚁",
  "color": "#8C3B1F",
  "cefr": "B1",
  "words": 260,
  "places": [
   "United States"
  ]
 },
 {
  "id": "telescope-on-the-moon",
  "title": "Telescope on the Moon",
  "titleKo": "달 위의 망원경",
  "emoji": "🔭",
  "color": "#2a2f5e",
  "cefr": "B1",
  "words": 226,
  "places": []
 },
 {
  "id": "the-first-moon-landing",
  "title": "One Giant Leap: The First Moon Landing",
  "titleKo": "위대한 도약: 최초의 달 착륙",
  "country": "United States",
  "emoji": "🧑‍🚀",
  "color": "#2c3470",
  "cefr": "B1",
  "words": 217,
  "places": [
   "United States",
   "Russia"
  ]
 },
 {
  "id": "why-pluto-lost-its-planet-badge",
  "title": "Why Pluto Lost Its Planet Badge",
  "titleKo": "명왕성이 행성 지위를 잃은 이유",
  "emoji": "🌑",
  "color": "#483966",
  "cefr": "B1",
  "words": 251,
  "places": []
 },
 {
  "id": "art-contests-at-the-olympics",
  "title": "Art Contests at the Olympics",
  "titleKo": "올림픽의 예술 경기",
  "country": "Greece",
  "emoji": "🏅",
  "color": "#7a5a1a",
  "cefr": "B1",
  "words": 232,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "beard-and-window-tax",
  "title": "A Tax on Beards and Windows",
  "titleKo": "수염과 창문에 매긴 세금",
  "country": "Russia",
  "emoji": "🧔",
  "color": "#5B4030",
  "cefr": "B1",
  "words": 258,
  "places": [
   "Russia",
   "United Kingdom"
  ]
 },
 {
  "id": "diary-that-saw-a-great-fire",
  "title": "The Diary That Saw a Great Fire",
  "titleKo": "런던 대화재를 지켜본 일기장",
  "country": "United Kingdom",
  "emoji": "🔥",
  "color": "#7A3420",
  "cefr": "B1",
  "words": 266,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "eiffel-tower",
  "title": "The Eiffel Tower",
  "titleKo": "에펠탑",
  "country": "France",
  "emoji": "🗼",
  "color": "#3E2723",
  "cefr": "B1",
  "words": 199,
  "places": [
   "France",
   "South Korea"
  ]
 },
 {
  "id": "from-dinner-table-to-olympics",
  "title": "From Dinner Table to Olympics: Table Tennis",
  "titleKo": "식탁에서 올림픽까지, 탁구의 역사",
  "country": "United Kingdom",
  "emoji": "🏓",
  "color": "#20514B",
  "cefr": "B1",
  "words": 245,
  "places": [
   "United Kingdom",
   "China"
  ]
 },
 {
  "id": "how-an-indian-game-became-chess",
  "title": "How an Ancient Indian Game Became Chess",
  "titleKo": "고대 인도 놀이에서 시작된 체스",
  "country": "India",
  "emoji": "♞",
  "color": "#5A3A22",
  "cefr": "B1",
  "words": 254,
  "places": [
   "India",
   "Iran"
  ]
 },
 {
  "id": "jikji-the-oldest-metal-type-book",
  "title": "Jikji: The Oldest Metal Type Book",
  "titleKo": "직지: 가장 오래된 금속 활자본",
  "country": "South Korea",
  "emoji": "📜",
  "color": "#6a4a2a",
  "cefr": "B1",
  "words": 227,
  "places": [
   "South Korea",
   "France",
   "Germany"
  ]
 },
 {
  "id": "phoenicians",
  "title": "The Phoenicians: Sailors of the Mediterranean",
  "titleKo": "페니키아인: 지중해의 뱃사람들",
  "country": "Lebanon",
  "emoji": "⛵",
  "color": "#17445C",
  "cefr": "B1",
  "words": 232,
  "places": [
   "Lebanon"
  ]
 },
 {
  "id": "prague-clock",
  "title": "Prague's Astronomical Clock",
  "titleKo": "프라하의 천문시계",
  "country": "Czechia",
  "emoji": "🕰️",
  "color": "#263B54",
  "cefr": "B1",
  "words": 229,
  "places": [
   "Czechia"
  ]
 },
 {
  "id": "ruler-made-from-the-earth",
  "title": "A Ruler Made from the Earth",
  "titleKo": "지구로 만든 자: 미터법의 유래",
  "country": "France",
  "emoji": "📏",
  "color": "#2F5D3A",
  "cefr": "B1",
  "words": 248,
  "places": [
   "France",
   "Spain"
  ]
 },
 {
  "id": "stonehenge",
  "title": "Stonehenge",
  "titleKo": "스톤헨지",
  "country": "United Kingdom",
  "emoji": "🪨",
  "color": "#5a5a4a",
  "cefr": "B1",
  "words": 236,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-age-of-exploration",
  "title": "The Age of Exploration",
  "titleKo": "탐험의 시대",
  "country": "Portugal",
  "emoji": "⛵",
  "color": "#2a4a6a",
  "cefr": "B1",
  "words": 235,
  "places": [
   "Portugal",
   "Spain",
   "India",
   "South Korea"
  ]
 },
 {
  "id": "the-boy-king",
  "title": "The Boy King",
  "titleKo": "소년 왕",
  "country": "Egypt",
  "emoji": "👑",
  "color": "#8a6a1a",
  "cefr": "B1",
  "words": 220,
  "places": [
   "Egypt",
   "United Kingdom"
  ]
 },
 {
  "id": "the-civil-rights-movement",
  "title": "The Civil Rights Movement",
  "titleKo": "민권 운동",
  "country": "United States",
  "emoji": "✊",
  "color": "#5a2a4a",
  "cefr": "B1",
  "words": 234,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-founding-of-rome",
  "title": "The Founding of Rome",
  "titleKo": "로마의 건국",
  "country": "Italy",
  "emoji": "🐺",
  "color": "#7a2a2a",
  "cefr": "B1",
  "words": 242,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "the-lost-colony-of-roanoke",
  "title": "The Lost Colony of Roanoke",
  "titleKo": "사라진 로어노크 식민지",
  "country": "United States",
  "emoji": "🏝️",
  "color": "#4a3a2a",
  "cefr": "B1",
  "words": 243,
  "places": [
   "United States",
   "United Kingdom"
  ]
 },
 {
  "id": "the-silk-road",
  "title": "The Silk Road",
  "titleKo": "실크로드",
  "country": "China",
  "emoji": "🐫",
  "color": "#9a6a2f",
  "cefr": "B1",
  "words": 233,
  "places": [
   "China",
   "Iran",
   "Turkey",
   "Italy"
  ]
 },
 {
  "id": "the-worst-jobs-in-history",
  "title": "The Worst Jobs in History",
  "titleKo": "역사상 최악의 직업",
  "country": "United Kingdom",
  "emoji": "🧹",
  "color": "#5a4a3a",
  "cefr": "B1",
  "words": 218,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "why-an-hour-has-60-minutes",
  "title": "Why Does an Hour Have 60 Minutes?",
  "titleKo": "한 시간은 왜 60분일까?",
  "country": "Iraq",
  "emoji": "🕐",
  "color": "#3E4A6B",
  "cefr": "B1",
  "words": 223,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "chuseok-korean-harvest-festival",
  "title": "Chuseok: Korea's Harvest Festival",
  "titleKo": "추석: 한국의 수확 명절",
  "country": "South Korea",
  "emoji": "🌕",
  "color": "#1A237E",
  "cefr": "B1",
  "words": 209,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "diwali",
  "title": "Diwali",
  "titleKo": "디왈리",
  "country": "India",
  "emoji": "🪔",
  "color": "#8a5a1a",
  "cefr": "B1",
  "words": 232,
  "places": [
   "India"
  ]
 },
 {
  "id": "guy-fawkes-night",
  "title": "Remember, Remember the Fifth of November",
  "titleKo": "11월 5일을 기억하라: 가이 포크스의 밤",
  "country": "United Kingdom",
  "emoji": "🎆",
  "color": "#7a2f5a",
  "cefr": "B1",
  "words": 239,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "holi",
  "title": "Holi",
  "titleKo": "홀리 축제",
  "country": "India",
  "emoji": "🎨",
  "color": "#a3335a",
  "cefr": "B1",
  "words": 218,
  "places": [
   "India"
  ]
 },
 {
  "id": "las-fallas",
  "title": "Las Fallas",
  "titleKo": "라스 파야스",
  "country": "Spain",
  "emoji": "🔥",
  "color": "#a3431f",
  "cefr": "B1",
  "words": 253,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "new-years-food-around-the-world",
  "title": "New Year's Food Around the World",
  "titleKo": "세계의 새해 음식",
  "country": "South Korea",
  "emoji": "🍇",
  "color": "#6a2a4a",
  "cefr": "B1",
  "words": 224,
  "places": [
   "South Korea",
   "Spain",
   "Japan",
   "China",
   "Greece"
  ]
 },
 {
  "id": "nowruz-new-year-in-spring",
  "title": "Nowruz: New Year in Spring",
  "titleKo": "노루즈: 춘분의 정확한 순간에 맞이하는 새해",
  "country": "Iran",
  "emoji": "🌱",
  "color": "#2F7A4A",
  "cefr": "B1",
  "words": 222,
  "places": [
   "Iran"
  ]
 },
 {
  "id": "ramadan-waiting-for-sunset",
  "title": "Ramadan: Waiting for Sunset",
  "titleKo": "라마단, 해가 지기를 기다리는 한 달",
  "country": "Egypt",
  "emoji": "🌙",
  "color": "#1F4E5F",
  "cefr": "B1",
  "words": 225,
  "places": [
   "Egypt"
  ]
 },
 {
  "id": "boy-who-unlocked-vanilla",
  "title": "The Boy Who Unlocked Vanilla for the World",
  "titleKo": "바닐라의 비밀을 푼 열두 살 소년",
  "country": "Mexico",
  "emoji": "🍦",
  "color": "#6A5A1E",
  "cefr": "B1",
  "words": 239,
  "places": [
   "Mexico",
   "France"
  ]
 },
 {
  "id": "can-gum-make-you-smarter",
  "title": "Can Gum Make You Smarter?",
  "titleKo": "껌을 씹으면 더 똑똑해질까요?",
  "country": "Denmark",
  "emoji": "🍬",
  "color": "#7a3a5a",
  "cefr": "B1",
  "words": 234,
  "places": [
   "Denmark",
   "United States"
  ]
 },
 {
  "id": "coffeehouses-in-history",
  "title": "Coffeehouses in History",
  "titleKo": "역사 속의 커피하우스",
  "country": "Ethiopia",
  "emoji": "☕",
  "color": "#5a3a22",
  "cefr": "B1",
  "words": 226,
  "places": [
   "Ethiopia",
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "love-apples",
  "title": "Love Apples",
  "titleKo": "사랑의 사과",
  "country": "Mexico",
  "emoji": "🍅",
  "color": "#a33a2a",
  "cefr": "B1",
  "words": 229,
  "places": [
   "Mexico",
   "Spain",
   "France",
   "Italy",
   "South Korea"
  ]
 },
 {
  "id": "the-potato-journey",
  "title": "The Potato's Long Journey",
  "titleKo": "감자의 긴 여행",
  "country": "Peru",
  "emoji": "🥔",
  "color": "#a8722f",
  "cefr": "B1",
  "words": 259,
  "places": [
   "Peru",
   "Spain",
   "Ireland",
   "Germany"
  ]
 },
 {
  "id": "when-a-pineapple-was-a-treasure",
  "title": "When a Pineapple Was a Treasure",
  "titleKo": "파인애플이 보물처럼 비쌌던 시절",
  "country": "United Kingdom",
  "emoji": "🍍",
  "color": "#68461F",
  "cefr": "B1",
  "words": 256,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "aflaj-of-oman",
  "title": "Aflaj: Oman's Ancient Gravity Water Channels",
  "titleKo": "아플라즈: 중력으로 물을 나르는 오만의 고대 수로",
  "country": "Oman",
  "emoji": "💧",
  "color": "#2E6A6A",
  "cefr": "B1",
  "words": 250,
  "places": [
   "Oman"
  ]
 },
 {
  "id": "catching-drinking-water-from-fog",
  "title": "Catching Drinking Water from Fog",
  "titleKo": "사막의 안개로 식수를 모으는 그물",
  "country": "Chile",
  "emoji": "🌫️",
  "color": "#2C5F78",
  "cefr": "B1",
  "words": 264,
  "places": [
   "Chile",
   "Peru"
  ]
 },
 {
  "id": "design-for-everyone-universal-design",
  "title": "Design for Everyone: Universal Design",
  "titleKo": "모두를 위한 디자인: 유니버설 디자인",
  "country": "United States",
  "emoji": "🚪",
  "color": "#2a5a6a",
  "cefr": "B1",
  "words": 237,
  "places": [
   "United States",
   "Japan",
   "South Korea"
  ]
 },
 {
  "id": "dishwasher-built-to-save-fine-plates",
  "title": "The Dishwasher Built to Save Fine Plates",
  "titleKo": "귀한 접시를 지키려고 만든 식기세척기",
  "country": "United States",
  "emoji": "🍽️",
  "color": "#35506B",
  "cefr": "B1",
  "words": 272,
  "places": [
   "United States"
  ]
 },
 {
  "id": "edisons-invention-factory",
  "title": "Edison's Invention Factory",
  "titleKo": "에디슨의 발명 공장",
  "country": "United States",
  "emoji": "💡",
  "color": "#6a5a1a",
  "cefr": "B1",
  "words": 235,
  "places": [
   "United States"
  ]
 },
 {
  "id": "high-speed-trains",
  "title": "High-Speed Trains",
  "titleKo": "고속 열차",
  "country": "Japan",
  "emoji": "🚄",
  "color": "#2a4a6a",
  "cefr": "B1",
  "words": 245,
  "places": [
   "Japan",
   "France",
   "China",
   "South Korea"
  ]
 },
 {
  "id": "how-at-sign-found-email",
  "title": "How @ Found a Home in Email",
  "titleKo": "골뱅이 기호는 어떻게 이메일에 들어갔을까?",
  "country": "United States",
  "emoji": "📧",
  "color": "#1F4F7A",
  "cefr": "B1",
  "words": 245,
  "places": [
   "United States"
  ]
 },
 {
  "id": "how-headphones-make-noise-disappear",
  "title": "How Headphones Make Noise Disappear",
  "titleKo": "헤드폰은 어떻게 소음을 줄일까?",
  "emoji": "🎧",
  "color": "#3D4270",
  "cefr": "B1",
  "words": 261,
  "places": []
 },
 {
  "id": "natures-best-ideas",
  "title": "Nature's Best Ideas",
  "titleKo": "자연에서 빌려 온 발명",
  "country": "Switzerland",
  "emoji": "🌿",
  "color": "#4B6B2A",
  "cefr": "B1",
  "words": 237,
  "places": [
   "Switzerland"
  ]
 },
 {
  "id": "rubiks-cube",
  "title": "The Story of the Rubik's Cube",
  "titleKo": "루빅스 큐브 이야기",
  "country": "Hungary",
  "emoji": "🧩",
  "color": "#23456A",
  "cefr": "B1",
  "words": 229,
  "places": [
   "Hungary"
  ]
 },
 {
  "id": "taipei-101",
  "title": "Taipei 101",
  "titleKo": "타이베이 101",
  "country": "Taiwan",
  "emoji": "🏙️",
  "color": "#3a4a5a",
  "cefr": "B1",
  "words": 230,
  "places": [
   "Taiwan"
  ]
 },
 {
  "id": "the-printing-press",
  "title": "The Printing Press",
  "titleKo": "인쇄기, 세상을 바꾸다",
  "country": "Germany",
  "emoji": "📰",
  "color": "#6b5aa8",
  "cefr": "B1",
  "words": 242,
  "places": [
   "Germany",
   "South Korea",
   "China"
  ]
 },
 {
  "id": "tiny-crystals-that-keep-time",
  "title": "The Tiny Crystals That Keep Your Watch on Time",
  "titleKo": "손목시계 속 작은 수정의 비밀",
  "country": "Japan",
  "emoji": "⌚",
  "color": "#4A4A2E",
  "cefr": "B1",
  "words": 254,
  "places": [
   "Japan"
  ]
 },
 {
  "id": "abraham-lincoln",
  "title": "Abraham Lincoln",
  "titleKo": "에이브러햄 링컨",
  "country": "United States",
  "emoji": "🎩",
  "color": "#3a3a4a",
  "cefr": "B1",
  "words": 252,
  "places": [
   "United States"
  ]
 },
 {
  "id": "ada-lovelace",
  "title": "Ada Lovelace and the Idea of Programming",
  "titleKo": "에이다 러브레이스와 프로그래밍의 발상",
  "country": "United Kingdom",
  "emoji": "💻",
  "color": "#2E3A59",
  "cefr": "B1",
  "words": 261,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "charles-darwin",
  "title": "Charles Darwin",
  "titleKo": "찰스 다윈",
  "country": "United Kingdom",
  "emoji": "🐢",
  "color": "#4a6a2a",
  "cefr": "B1",
  "words": 218,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "clara-schumann",
  "title": "Clara Schumann: A Life at the Piano",
  "titleKo": "클라라 슈만: 피아노와 함께한 삶",
  "country": "Germany",
  "emoji": "🎹",
  "color": "#43305E",
  "cefr": "B1",
  "words": 226,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "hedy-lamarr-wireless-pioneer",
  "title": "Hedy Lamarr: Movie Star and Wireless Pioneer",
  "titleKo": "헤디 라마르: 영화배우이자 무선 통신의 선구자",
  "country": "Austria",
  "emoji": "📡",
  "color": "#5A2E63",
  "cefr": "B1",
  "words": 264,
  "places": [
   "Austria",
   "United States"
  ]
 },
 {
  "id": "heo-jun",
  "title": "Heo Jun and the Dongui Bogam",
  "titleKo": "허준과 동의보감",
  "country": "South Korea",
  "emoji": "📖",
  "color": "#23443F",
  "cefr": "B1",
  "words": 234,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "how-chopins-heart-came-home",
  "title": "How Chopin’s Heart Came Home to Warsaw",
  "titleKo": "바르샤바로 돌아온 쇼팽의 심장",
  "country": "Poland",
  "emoji": "🎹",
  "color": "#3B3F5C",
  "cefr": "B1",
  "words": 222,
  "places": [
   "Poland",
   "France"
  ]
 },
 {
  "id": "ibn-battuta-29-years-on-the-road",
  "title": "Ibn Battuta: Twenty-Nine Years on the Road",
  "titleKo": "29년 동안 세계를 누빈 이븐 바투타",
  "country": "Morocco",
  "emoji": "🐪",
  "color": "#71452E",
  "cefr": "B1",
  "words": 241,
  "places": [
   "Morocco"
  ]
 },
 {
  "id": "inge-lehmann-core-inside-the-core",
  "title": "Inge Lehmann: The Core Inside the Core",
  "titleKo": "지구 속의 또 다른 핵을 찾은 잉게 레만",
  "country": "Denmark",
  "emoji": "🌐",
  "color": "#7B2D3B",
  "cefr": "B1",
  "words": 223,
  "places": [
   "Denmark"
  ]
 },
 {
  "id": "isaac-newton",
  "title": "Isaac Newton",
  "titleKo": "아이작 뉴턴",
  "country": "United Kingdom",
  "emoji": "🍎",
  "color": "#7a2a2a",
  "cefr": "B1",
  "words": 233,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "katherine-johnson",
  "title": "Hidden Figures: Katherine Johnson",
  "titleKo": "히든 피겨스: 캐서린 존슨",
  "country": "United States",
  "emoji": "🚀",
  "color": "#243B65",
  "cefr": "B1",
  "words": 223,
  "places": [
   "United States"
  ]
 },
 {
  "id": "mae-jemison",
  "title": "Mae Jemison: Doctor and Astronaut",
  "titleKo": "메이 제미슨, 의사이자 우주비행사",
  "country": "United States",
  "emoji": "🚀",
  "color": "#243B64",
  "cefr": "B1",
  "words": 240,
  "places": [
   "United States"
  ]
 },
 {
  "id": "malala-yousafzai",
  "title": "Malala Yousafzai",
  "titleKo": "말랄라 유사프자이",
  "country": "Pakistan",
  "emoji": "📚",
  "color": "#7a2a5a",
  "cefr": "B1",
  "words": 217,
  "places": [
   "Pakistan",
   "United Kingdom"
  ]
 },
 {
  "id": "marie-curie-b1",
  "title": "Marie Curie",
  "titleKo": "마리 퀴리",
  "country": "Poland",
  "emoji": "⚗️",
  "color": "#4a3a7a",
  "cefr": "B1",
  "words": 238,
  "places": [
   "Poland",
   "France"
  ]
 },
 {
  "id": "martin-luther-king-jr",
  "title": "Martin Luther King Jr.: \"I Have a Dream\"",
  "titleKo": "마틴 루서 킹 주니어: “나에게는 꿈이 있습니다”",
  "country": "United States",
  "emoji": "✊",
  "color": "#a8842f",
  "cefr": "B1",
  "words": 226,
  "places": [
   "United States"
  ]
 },
 {
  "id": "michelangelo-sistine",
  "title": "Michelangelo and the Sistine Ceiling",
  "titleKo": "미켈란젤로와 시스티나 성당의 천장",
  "country": "Italy",
  "emoji": "🎨",
  "color": "#514075",
  "cefr": "B1",
  "words": 225,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "nam-june-paik",
  "title": "Nam June Paik: Painting with TVs",
  "titleKo": "백남준: 텔레비전으로 그림을 그린 예술가",
  "country": "South Korea",
  "emoji": "📺",
  "color": "#6B2737",
  "cefr": "B1",
  "words": 223,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "picture-made-of-dots",
  "title": "A Picture Made of Thousands of Dots",
  "titleKo": "수천 개의 점으로 그린 그림",
  "country": "France",
  "emoji": "🖼️",
  "color": "#4A6A2A",
  "cefr": "B1",
  "words": 252,
  "places": [
   "France"
  ]
 },
 {
  "id": "pocahontas",
  "title": "Pocahontas",
  "titleKo": "포카혼타스",
  "country": "United States",
  "emoji": "🪶",
  "color": "#7a4a2a",
  "cefr": "B1",
  "words": 236,
  "places": [
   "United States",
   "United Kingdom"
  ]
 },
 {
  "id": "seok-ju-myeong-butterfly-detective",
  "title": "Seok Ju-myeong: The Butterfly Detective",
  "titleKo": "나비 75만 마리를 살핀 석주명",
  "country": "South Korea",
  "emoji": "🦋",
  "color": "#4B5AA0",
  "cefr": "B1",
  "words": 226,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "stephen-hawking",
  "title": "Stephen Hawking",
  "titleKo": "스티븐 호킹",
  "country": "United Kingdom",
  "emoji": "🌌",
  "color": "#2a2f5e",
  "cefr": "B1",
  "words": 223,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "temple-grandin",
  "title": "Temple Grandin and the Animals",
  "titleKo": "템플 그랜딘과 동물들",
  "country": "United States",
  "emoji": "🐄",
  "color": "#24564A",
  "cefr": "B1",
  "words": 235,
  "places": [
   "United States"
  ]
 },
 {
  "id": "woman-who-drew-the-ocean-floor",
  "title": "The Woman Who Drew the Ocean Floor",
  "titleKo": "바다 밑 지도를 그린 여성",
  "country": "United States",
  "emoji": "🗺️",
  "color": "#1F4F6E",
  "cefr": "B1",
  "words": 257,
  "places": [
   "United States"
  ]
 },
 {
  "id": "bhutan-and-gross-national-happiness",
  "title": "Bhutan and Gross National Happiness",
  "titleKo": "부탄과 국민총행복",
  "country": "Bhutan",
  "emoji": "🏔️",
  "color": "#2a5a4a",
  "cefr": "B1",
  "words": 243,
  "places": [
   "Bhutan"
  ]
 },
 {
  "id": "british-vs-american-english",
  "title": "British vs. American English",
  "titleKo": "영국 영어와 미국 영어",
  "country": "United Kingdom",
  "emoji": "🇬🇧",
  "color": "#2a3a6a",
  "cefr": "B1",
  "words": 220,
  "places": [
   "United Kingdom",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "color-pits-of-fez",
  "title": "The Color Pits of Fez",
  "titleKo": "페스의 알록달록한 가죽 염색장",
  "country": "Morocco",
  "emoji": "🎨",
  "color": "#9B4A1B",
  "cefr": "B1",
  "words": 252,
  "places": [
   "Morocco"
  ]
 },
 {
  "id": "day-of-the-dead",
  "title": "Mexico's Day of the Dead",
  "titleKo": "멕시코의 ‘죽은 자들의 날’",
  "country": "Mexico",
  "emoji": "💀",
  "color": "#2f8a8a",
  "cefr": "B1",
  "words": 246,
  "places": [
   "Mexico"
  ]
 },
 {
  "id": "el-sistema",
  "title": "El Sistema",
  "titleKo": "엘 시스테마",
  "country": "Venezuela",
  "emoji": "🎻",
  "color": "#7a3a2a",
  "cefr": "B1",
  "words": 233,
  "places": [
   "Venezuela",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "football-with-a-bell-inside",
  "title": "Football with a Bell Inside the Ball",
  "titleKo": "공 안에서 소리가 나는 축구",
  "country": "Brazil",
  "emoji": "⚽",
  "color": "#2C5F2D",
  "cefr": "B1",
  "words": 226,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "gamelan-tuned-as-one-family",
  "title": "Gamelan: An Orchestra Tuned as One Family",
  "titleKo": "한 가족처럼 조율하는 가믈란 오케스트라",
  "country": "Indonesia",
  "emoji": "🔔",
  "color": "#7A4A12",
  "cefr": "B1",
  "words": 223,
  "places": [
   "Indonesia"
  ]
 },
 {
  "id": "haenyeo",
  "title": "Haenyeo: Women of the Sea",
  "titleKo": "해녀: 바다의 여인들",
  "country": "South Korea",
  "emoji": "🌊",
  "color": "#14505A",
  "cefr": "B1",
  "words": 240,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "hangul-and-the-fashion-world",
  "title": "Hangul and the Fashion World",
  "titleKo": "한글과 패션 세계",
  "country": "South Korea",
  "emoji": "👗",
  "color": "#6a2a4a",
  "cefr": "B1",
  "words": 252,
  "places": [
   "South Korea",
   "China"
  ]
 },
 {
  "id": "junk-art-and-urban-mining",
  "title": "Junk Art and Urban Mining",
  "titleKo": "정크 아트와 도시 광산",
  "country": "United States",
  "emoji": "♻️",
  "color": "#3a6a3a",
  "cefr": "B1",
  "words": 244,
  "places": [
   "United States",
   "Japan"
  ]
 },
 {
  "id": "land-of-800-languages",
  "title": "The Land of 800 Languages",
  "titleKo": "800개가 넘는 언어의 나라, 파푸아뉴기니",
  "country": "Papua New Guinea",
  "emoji": "🗣️",
  "color": "#7B3F1D",
  "cefr": "B1",
  "words": 251,
  "places": [
   "Papua New Guinea"
  ]
 },
 {
  "id": "monet-and-impressionism",
  "title": "Monet and Impressionism",
  "titleKo": "모네와 인상주의",
  "country": "France",
  "emoji": "🖼️",
  "color": "#3a5a7a",
  "cefr": "B1",
  "words": 231,
  "places": [
   "France"
  ]
 },
 {
  "id": "odin",
  "title": "Odin",
  "titleKo": "오딘",
  "country": "Norway",
  "emoji": "🪓",
  "color": "#3a4a5a",
  "cefr": "B1",
  "words": 240,
  "places": [
   "Norway",
   "Sweden",
   "Denmark"
  ]
 },
 {
  "id": "sails-from-one-sphere",
  "title": "Sails from One Sphere: The Sydney Opera House",
  "titleKo": "공 하나에서 나온 지붕, 시드니 오페라 하우스",
  "country": "Australia",
  "emoji": "🎭",
  "color": "#2B5C7A",
  "cefr": "B1",
  "words": 226,
  "places": [
   "Australia"
  ]
 },
 {
  "id": "same-gods-different-names",
  "title": "Same Gods, Different Names",
  "titleKo": "같은 신, 다른 이름",
  "country": "Greece",
  "emoji": "⚡",
  "color": "#3a4a8a",
  "cefr": "B1",
  "words": 230,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "sauna-finland",
  "title": "Sauna: The Heart of Finland",
  "titleKo": "사우나, 핀란드 문화의 중심",
  "country": "Finland",
  "emoji": "🧖",
  "color": "#2C3E50",
  "cefr": "B1",
  "words": 260,
  "places": [
   "Finland"
  ]
 },
 {
  "id": "sign-languages-around-the-world",
  "title": "Sign Languages Around the World",
  "titleKo": "세계의 수어",
  "country": "United States",
  "emoji": "🤟",
  "color": "#4a3a7a",
  "cefr": "B1",
  "words": 223,
  "places": [
   "United States",
   "United Kingdom",
   "France",
   "South Korea"
  ]
 },
 {
  "id": "superstitions-in-various-cultures",
  "title": "Superstitions in Various Cultures",
  "titleKo": "여러 문화의 미신",
  "country": "South Korea",
  "emoji": "🍀",
  "color": "#2a6a3a",
  "cefr": "B1",
  "words": 230,
  "places": [
   "South Korea",
   "Japan",
   "Italy"
  ]
 },
 {
  "id": "talking-across-valleys-with-a-whistle",
  "title": "Talking Across Valleys with a Whistle",
  "titleKo": "휘파람으로 대화하는 스페인의 언어",
  "country": "Spain",
  "emoji": "😗",
  "color": "#384E38",
  "cefr": "B1",
  "words": 243,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "the-barber-of-seville",
  "title": "The Barber of Seville",
  "titleKo": "세비야의 이발사",
  "country": "Spain",
  "emoji": "💈",
  "color": "#224C54",
  "cefr": "B1",
  "words": 249,
  "places": [
   "Spain",
   "Italy"
  ]
 },
 {
  "id": "the-tour-de-france",
  "title": "The Tour de France",
  "titleKo": "투르 드 프랑스",
  "country": "France",
  "emoji": "🚴",
  "color": "#a3431f",
  "cefr": "B1",
  "words": 228,
  "places": [
   "France"
  ]
 },
 {
  "id": "the-voice-of-the-mona-lisa",
  "title": "The Voice of the Mona Lisa",
  "titleKo": "모나리자의 목소리",
  "country": "Italy",
  "emoji": "🖌️",
  "color": "#6a4a3a",
  "cefr": "B1",
  "words": 238,
  "places": [
   "Italy",
   "Japan"
  ]
 },
 {
  "id": "climate-change",
  "title": "Our Warming Planet",
  "titleKo": "점점 더워지는 지구",
  "emoji": "🌡️",
  "color": "#4f8a3c",
  "cefr": "B1",
  "words": 267,
  "places": []
 },
 {
  "id": "country-with-two-official-languages",
  "title": "A Country That Speaks Two Official Languages",
  "titleKo": "원주민어를 공용어로 쓰는 나라",
  "country": "Paraguay",
  "emoji": "🗣️",
  "color": "#245647",
  "cefr": "B1",
  "words": 234,
  "places": [
   "Paraguay"
  ]
 },
 {
  "id": "smartphone-addiction",
  "title": "Smartphone Addiction",
  "titleKo": "스마트폰 중독",
  "country": "South Korea",
  "emoji": "📱",
  "color": "#2a3a5a",
  "cefr": "B1",
  "words": 245,
  "places": [
   "South Korea",
   "France"
  ]
 },
 {
  "id": "stop-cyberbullying",
  "title": "Stop Cyberbullying",
  "titleKo": "사이버 폭력을 멈춰요",
  "country": "South Korea",
  "emoji": "🛡️",
  "color": "#5a2a4a",
  "cefr": "B1",
  "words": 237,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "when-everyone-leaves-the-lights-on",
  "title": "When Everyone Leaves the Lights On",
  "titleKo": "다들 교실 불을 끄지 않는다면?",
  "emoji": "💡",
  "color": "#54471C",
  "cefr": "B1",
  "words": 243,
  "places": []
 },
 {
  "id": "why-do-we-vote",
  "title": "Why Do We Vote?",
  "titleKo": "우리는 왜 투표할까요?",
  "country": "Greece",
  "emoji": "🗳️",
  "color": "#5a2a4a",
  "cefr": "B1",
  "words": 231,
  "places": [
   "Greece",
   "South Korea",
   "Australia"
  ]
 },
 {
  "id": "bad-movie-sunk-cost",
  "title": "Why We Keep Watching a Bad Movie",
  "titleKo": "재미없는 영화를 끝까지 보는 이유",
  "emoji": "🎬",
  "color": "#5A2A3C",
  "cefr": "B2",
  "words": 374,
  "places": []
 },
 {
  "id": "crop-circles",
  "title": "Crop Circles",
  "titleKo": "미스터리 서클",
  "country": "United Kingdom",
  "emoji": "🌾",
  "color": "#6a6a2a",
  "cefr": "B2",
  "words": 379,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "figure-skating-scoring",
  "title": "Figure Skating Scoring",
  "titleKo": "피겨 스케이팅 채점",
  "country": "South Korea",
  "emoji": "⛸️",
  "color": "#2a5a7a",
  "cefr": "B2",
  "words": 367,
  "places": [
   "South Korea",
   "United States",
   "Canada"
  ]
 },
 {
  "id": "full-hotel-with-room-for-everyone",
  "title": "A Full Hotel with Room for Everyone",
  "titleKo": "빈방이 없는데 손님을 더 받는 호텔",
  "country": "Germany",
  "emoji": "🏨",
  "color": "#4B2E63",
  "cefr": "B2",
  "words": 387,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "how-one-new-jacket-makes-everything-old",
  "title": "How One New Jacket Makes Everything Look Old",
  "titleKo": "새 물건 하나가 소비를 부르는 디드로 효과",
  "country": "France",
  "emoji": "🧥",
  "color": "#7A2E3A",
  "cefr": "B2",
  "words": 378,
  "places": [
   "France"
  ]
 },
 {
  "id": "should-the-internet-ever-forget",
  "title": "Should the Internet Ever Forget?",
  "titleKo": "인터넷에서 잊힐 권리와 알 권리",
  "emoji": "🔍",
  "color": "#2F4F4F",
  "cefr": "B2",
  "words": 364,
  "places": []
 },
 {
  "id": "snack-getting-smaller",
  "title": "Why Is My Snack Getting Smaller?",
  "titleKo": "과자는 왜 점점 작아질까?",
  "emoji": "🍪",
  "color": "#414773",
  "cefr": "B2",
  "words": 383,
  "places": []
 },
 {
  "id": "the-story-of-the-calendar",
  "title": "The Missing Ten Days: The Story of Our Calendar",
  "titleKo": "사라진 열흘: 달력 이야기",
  "country": "Italy",
  "emoji": "🗓️",
  "color": "#3f6fa8",
  "cefr": "B2",
  "words": 398,
  "places": [
   "Italy",
   "Egypt",
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "who-looks-after-a-shared-sea",
  "title": "Who Looks After a Shared Sea?",
  "titleKo": "모두의 바다는 누가 돌볼까?",
  "country": "Turkey",
  "emoji": "🎣",
  "color": "#17506B",
  "cefr": "B2",
  "words": 406,
  "places": [
   "Turkey"
  ]
 },
 {
  "id": "diseases-and-the-immune-system",
  "title": "Diseases and the Immune System",
  "titleKo": "질병과 면역 체계",
  "emoji": "🛡️",
  "color": "#8a2a4a",
  "cefr": "B2",
  "words": 377,
  "places": []
 },
 {
  "id": "dna-the-code-of-life",
  "title": "DNA: The Code of Life",
  "titleKo": "DNA: 생명의 암호",
  "country": "United Kingdom",
  "emoji": "🧬",
  "color": "#2a4a6a",
  "cefr": "B2",
  "words": 377,
  "places": [
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "do-animals-dream",
  "title": "Do Animals Dream?",
  "titleKo": "동물도 꿈을 꿀까요?",
  "country": "France",
  "emoji": "💤",
  "color": "#4a3a7a",
  "cefr": "B2",
  "words": 388,
  "places": [
   "France"
  ]
 },
 {
  "id": "forest-that-covers-a-country",
  "title": "The Forest That Covers a Country",
  "titleKo": "국토 대부분이 열대우림인 나라",
  "country": "Suriname",
  "emoji": "🌿",
  "color": "#1F5D3A",
  "cefr": "B2",
  "words": 352,
  "places": [
   "Suriname"
  ]
 },
 {
  "id": "fresh-water-a-growing-crisis",
  "title": "Fresh Water: A Growing Crisis",
  "titleKo": "민물: 커져 가는 위기",
  "country": "South Africa",
  "emoji": "💧",
  "color": "#1f5f8b",
  "cefr": "B2",
  "words": 361,
  "places": [
   "South Africa",
   "South Korea"
  ]
 },
 {
  "id": "getbol-living-tidal-flats",
  "title": "Getbol: Korea's Living Tidal Flats",
  "titleKo": "한국의 갯벌: 생명을 품은 자연의 거대한 필터",
  "country": "South Korea",
  "emoji": "🦀",
  "color": "#4F5B50",
  "cefr": "B2",
  "words": 394,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "going-carbon-neutral",
  "title": "Going Carbon Neutral",
  "titleKo": "탄소 중립을 향해",
  "country": "South Korea",
  "emoji": "🌍",
  "color": "#2f7a5b",
  "cefr": "B2",
  "words": 374,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "heat-islands",
  "title": "Heat Islands",
  "titleKo": "열섬",
  "emoji": "🏙️",
  "color": "#9a4a1f",
  "cefr": "B2",
  "words": 365,
  "places": []
 },
 {
  "id": "how-vaccines-work",
  "title": "Training the Body's Army: How Vaccines Work",
  "titleKo": "몸의 군대를 훈련하다: 백신의 원리",
  "country": "United Kingdom",
  "emoji": "💉",
  "color": "#2f8a6b",
  "cefr": "B2",
  "words": 382,
  "places": [
   "United Kingdom",
   "France"
  ]
 },
 {
  "id": "minute-that-lasted-61-seconds",
  "title": "The Minute That Lasted 61 Seconds",
  "titleKo": "61초 동안 이어진 1분",
  "emoji": "⏱️",
  "color": "#1F3A5F",
  "cefr": "B2",
  "words": 363,
  "places": []
 },
 {
  "id": "newtons-laws-of-motion",
  "title": "Newton's Laws of Motion",
  "titleKo": "뉴턴의 운동 법칙",
  "country": "United Kingdom",
  "emoji": "🚀",
  "color": "#2a4a7a",
  "cefr": "B2",
  "words": 372,
  "places": [
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "oceans-daily-elevator",
  "title": "The Ocean's Daily Elevator",
  "titleKo": "매일 오르내리는 바다의 생물들",
  "emoji": "🌊",
  "color": "#133B5C",
  "cefr": "B2",
  "words": 370,
  "places": []
 },
 {
  "id": "replanting-the-worlds-forests",
  "title": "Replanting the World's Forests",
  "titleKo": "세계의 숲 되살리기",
  "country": "China",
  "emoji": "🌳",
  "color": "#2f6b3a",
  "cefr": "B2",
  "words": 376,
  "places": [
   "China",
   "South Korea"
  ]
 },
 {
  "id": "survival-of-the-fittest",
  "title": "Survival of the Fittest",
  "titleKo": "적자생존",
  "country": "United Kingdom",
  "emoji": "🦎",
  "color": "#4a6a2a",
  "cefr": "B2",
  "words": 374,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "the-placebo-effect",
  "title": "The Placebo Effect",
  "titleKo": "플라세보 효과",
  "emoji": "💊",
  "color": "#5a3a7a",
  "cefr": "B2",
  "words": 373,
  "places": []
 },
 {
  "id": "the-power-of-instinct",
  "title": "The Power of Instinct",
  "titleKo": "본능의 힘",
  "emoji": "🐾",
  "color": "#6a4a2a",
  "cefr": "B2",
  "words": 385,
  "places": []
 },
 {
  "id": "the-power-of-music",
  "title": "The Power of Music",
  "titleKo": "음악의 힘",
  "country": "South Korea",
  "emoji": "🎵",
  "color": "#6a2a6a",
  "cefr": "B2",
  "words": 379,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "vision-and-color",
  "title": "Vision and Color",
  "titleKo": "시각과 색",
  "emoji": "👁️",
  "color": "#3a5a8a",
  "cefr": "B2",
  "words": 382,
  "places": []
 },
 {
  "id": "when-a-number-changes-your-guess",
  "title": "When a Number Changes Your Guess",
  "titleKo": "먼저 본 숫자가 내 추측을 바꾼다면?",
  "emoji": "🎡",
  "color": "#6A3D7C",
  "cefr": "B2",
  "words": 404,
  "places": []
 },
 {
  "id": "where-the-worlds-apples-began",
  "title": "Where the World's Apples Began",
  "titleKo": "카자흐스탄: 전 세계 사과의 고향인 야생 숲",
  "country": "Kazakhstan",
  "emoji": "🍎",
  "color": "#8C2F2F",
  "cefr": "B2",
  "words": 382,
  "places": [
   "Kazakhstan"
  ]
 },
 {
  "id": "why-you-cannot-tickle-yourself",
  "title": "Why Can’t You Tickle Yourself Easily?",
  "titleKo": "스스로 간지럼을 태우기 어려운 이유",
  "emoji": "🪶",
  "color": "#8A4B2A",
  "cefr": "B2",
  "words": 404,
  "places": []
 },
 {
  "id": "yellow-dust-storms",
  "title": "Yellow Dust Storms",
  "titleKo": "황사",
  "country": "South Korea",
  "emoji": "🌪️",
  "color": "#8a6a1f",
  "cefr": "B2",
  "words": 390,
  "places": [
   "South Korea",
   "Mongolia",
   "China",
   "Japan"
  ]
 },
 {
  "id": "black-holes",
  "title": "Black Holes: Where Light Cannot Escape",
  "titleKo": "블랙홀: 빛도 빠져나올 수 없는 곳",
  "emoji": "🕳️",
  "color": "#1c1f4a",
  "cefr": "B2",
  "words": 379,
  "places": []
 },
 {
  "id": "how-gps-finds-you",
  "title": "How GPS Finds You Without Seeing You",
  "titleKo": "GPS는 나를 보지 않고 어떻게 위치를 찾을까?",
  "country": "United States",
  "emoji": "📍",
  "color": "#234A7D",
  "cefr": "B2",
  "words": 393,
  "places": [
   "United States"
  ]
 },
 {
  "id": "james-webb-telescope",
  "title": "The James Webb Space Telescope",
  "titleKo": "제임스 웹 우주 망원경",
  "country": "United States",
  "emoji": "🔭",
  "color": "#24345B",
  "cefr": "B2",
  "words": 372,
  "places": [
   "United States"
  ]
 },
 {
  "id": "mars-rovers",
  "title": "Rovers on Mars",
  "titleKo": "화성 탐사 로버",
  "country": "United States",
  "emoji": "🤖",
  "color": "#873C2B",
  "cefr": "B2",
  "words": 399,
  "places": [
   "United States"
  ]
 },
 {
  "id": "space-colonies",
  "title": "Space Colonies",
  "titleKo": "우주 식민지",
  "emoji": "🪐",
  "color": "#2c3470",
  "cefr": "B2",
  "words": 361,
  "places": []
 },
 {
  "id": "space-junk",
  "title": "Space Junk: Trouble Above Earth",
  "titleKo": "우주 쓰레기: 지구 위의 골칫거리",
  "emoji": "🛰️",
  "color": "#24365C",
  "cefr": "B2",
  "words": 370,
  "places": []
 },
 {
  "id": "spacecraft-changed-an-asteroid",
  "title": "How a Spacecraft Changed an Asteroid’s Orbit",
  "titleKo": "탐사선이 소행성의 궤도를 바꾼 방법",
  "country": "United States",
  "emoji": "☄️",
  "color": "#19465B",
  "cefr": "B2",
  "words": 377,
  "places": [
   "United States"
  ]
 },
 {
  "id": "spacecraft-lost-by-a-unit-mistake",
  "title": "The Spacecraft Lost to a Unit Mistake",
  "titleKo": "단위 실수로 잃어버린 우주선",
  "country": "United States",
  "emoji": "🛰️",
  "color": "#7A2E2E",
  "cefr": "B2",
  "words": 383,
  "places": [
   "United States"
  ]
 },
 {
  "id": "conquistadors",
  "title": "Conquistadors",
  "titleKo": "콘키스타도르",
  "country": "Spain",
  "emoji": "⚔️",
  "color": "#6a3a1a",
  "cefr": "B2",
  "words": 366,
  "places": [
   "Spain",
   "Mexico",
   "Peru"
  ]
 },
 {
  "id": "daedongyeojido-fold-out-map",
  "title": "Daedongyeojido: A Fold-Out Map of Joseon",
  "titleKo": "접어 들고 다니던 대동여지도",
  "country": "South Korea",
  "emoji": "🗺️",
  "color": "#5B4636",
  "cefr": "B2",
  "words": 367,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "derinkuyu-underground-city",
  "title": "Derinkuyu Underground City",
  "titleKo": "데린쿠유 지하 도시",
  "country": "Turkey",
  "emoji": "🕳️",
  "color": "#5a4a3a",
  "cefr": "B2",
  "words": 363,
  "places": [
   "Turkey"
  ]
 },
 {
  "id": "egypts-golden-age",
  "title": "Egypt's Golden Age",
  "titleKo": "이집트의 황금기",
  "country": "Egypt",
  "emoji": "🏺",
  "color": "#8a6a1a",
  "cefr": "B2",
  "words": 380,
  "places": [
   "Egypt"
  ]
 },
 {
  "id": "fighting-for-womens-rights",
  "title": "Fighting for Women's Rights",
  "titleKo": "여성의 권리를 위한 투쟁",
  "country": "United Kingdom",
  "emoji": "✊",
  "color": "#7a2a5a",
  "cefr": "B2",
  "words": 369,
  "places": [
   "United Kingdom",
   "New Zealand",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "how-gravity-brought-rivers-into-rome",
  "title": "How Gravity Brought Rivers into Rome",
  "titleKo": "중력만으로 로마에 물을 끌어온 수도교",
  "country": "Italy",
  "emoji": "🏛️",
  "color": "#8A5A2B",
  "cefr": "B2",
  "words": 387,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "library-that-breathes-haeinsa",
  "title": "A Library That Breathes: Haeinsa’s Wooden Blocks",
  "titleKo": "숨 쉬는 나무 도서관, 해인사 장경판전",
  "country": "South Korea",
  "emoji": "🏯",
  "color": "#4B3621",
  "cefr": "B2",
  "words": 357,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "mansa-musa",
  "title": "Mansa Musa and the Golden Empire of Mali",
  "titleKo": "만사 무사와 황금의 말리 제국",
  "country": "Mali",
  "emoji": "👑",
  "color": "#62421F",
  "cefr": "B2",
  "words": 371,
  "places": [
   "Mali"
  ]
 },
 {
  "id": "map-that-pointed-to-a-pump",
  "title": "The Map That Pointed to a Water Pump",
  "titleKo": "우물 펌프를 가리킨 지도",
  "country": "United Kingdom",
  "emoji": "🗺️",
  "color": "#37474F",
  "cefr": "B2",
  "words": 365,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "mesopotamia-writing",
  "title": "How Writing Began in Mesopotamia",
  "titleKo": "메소포타미아에서 문자는 어떻게 시작되었을까?",
  "country": "Iraq",
  "emoji": "📝",
  "color": "#5B3A29",
  "cefr": "B2",
  "words": 389,
  "places": [
   "Iraq"
  ]
 },
 {
  "id": "pompeii",
  "title": "Pompeii",
  "titleKo": "폼페이",
  "country": "Italy",
  "emoji": "🌋",
  "color": "#8a3b2a",
  "cefr": "B2",
  "words": 378,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "records-kings-could-not-easily-read",
  "title": "The Records Kings Could Not Easily Read",
  "titleKo": "조선왕조실록: 왕도 함부로 볼 수 없던 기록",
  "country": "South Korea",
  "emoji": "📜",
  "color": "#5B3E1F",
  "cefr": "B2",
  "words": 387,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "roman-citizenship",
  "title": "Roman Citizenship",
  "titleKo": "로마 시민권",
  "country": "Italy",
  "emoji": "🏛️",
  "color": "#7a2a2a",
  "cefr": "B2",
  "words": 368,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "rosetta-stone",
  "title": "The Rosetta Stone",
  "titleKo": "로제타석",
  "country": "Egypt",
  "emoji": "🪨",
  "color": "#35454C",
  "cefr": "B2",
  "words": 386,
  "places": [
   "Egypt",
   "France",
   "United Kingdom"
  ]
 },
 {
  "id": "saving-the-last-supper",
  "title": "Saving The Last Supper",
  "titleKo": "「최후의 만찬」 구하기",
  "country": "Italy",
  "emoji": "🖌️",
  "color": "#6a4a3a",
  "cefr": "B2",
  "words": 359,
  "places": [
   "Italy"
  ]
 },
 {
  "id": "seven-bridges",
  "title": "A Walk Across Seven Bridges",
  "titleKo": "일곱 다리를 한 번씩만 건널 수 있을까?",
  "country": "Russia",
  "emoji": "🌉",
  "color": "#2B4C7E",
  "cefr": "B2",
  "words": 376,
  "places": [
   "Russia"
  ]
 },
 {
  "id": "stone-walls-built-without-mortar",
  "title": "Stone Walls Built Without Mortar",
  "titleKo": "접착제 없이 쌓은 거대한 돌벽",
  "country": "Zimbabwe",
  "emoji": "🏰",
  "color": "#514565",
  "cefr": "B2",
  "words": 380,
  "places": [
   "Zimbabwe"
  ]
 },
 {
  "id": "the-battle-of-gettysburg",
  "title": "The Battle of Gettysburg",
  "titleKo": "게티즈버그 전투",
  "country": "United States",
  "emoji": "🎖️",
  "color": "#3a3a5a",
  "cefr": "B2",
  "words": 371,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-fall-of-the-berlin-wall",
  "title": "The Night the Berlin Wall Fell",
  "titleKo": "베를린 장벽이 무너진 밤",
  "country": "Germany",
  "emoji": "🧱",
  "color": "#7a6a5a",
  "cefr": "B2",
  "words": 358,
  "places": [
   "Germany",
   "Russia",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "the-industrial-revolution",
  "title": "The Industrial Revolution",
  "titleKo": "산업 혁명",
  "country": "United Kingdom",
  "emoji": "🏭",
  "color": "#4a3a2a",
  "cefr": "B2",
  "words": 368,
  "places": [
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "the-plight-of-the-bison",
  "title": "The Plight of the Bison",
  "titleKo": "위기에 처한 들소",
  "country": "United States",
  "emoji": "🦬",
  "color": "#6b4423",
  "cefr": "B2",
  "words": 355,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-true-story-of-dracula",
  "title": "The True Story of Dracula",
  "titleKo": "드라큘라의 진짜 이야기",
  "country": "Romania",
  "emoji": "🧛",
  "color": "#4a1a2a",
  "cefr": "B2",
  "words": 362,
  "places": [
   "Romania"
  ]
 },
 {
  "id": "the-united-nations",
  "title": "The United Nations",
  "titleKo": "국제 연합",
  "country": "United States",
  "emoji": "🕊️",
  "color": "#1f5f8b",
  "cefr": "B2",
  "words": 374,
  "places": [
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "why-the-parthenon-has-no-straight-lines",
  "title": "Why the Parthenon Has Almost No Straight Lines",
  "titleKo": "직선이 거의 없는 파르테논 신전",
  "country": "Greece",
  "emoji": "🏛️",
  "color": "#5A4B3C",
  "cefr": "B2",
  "words": 374,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "lunar-new-year-asia",
  "title": "Lunar New Year Across Asia",
  "titleKo": "아시아의 음력 설",
  "country": "South Korea",
  "emoji": "🏮",
  "color": "#8B2332",
  "cefr": "B2",
  "words": 394,
  "places": [
   "South Korea",
   "China",
   "Vietnam"
  ]
 },
 {
  "id": "pysanky",
  "title": "Pysanky: The Painted Eggs of Ukraine",
  "titleKo": "피산키, 우크라이나의 채색 달걀",
  "country": "Ukraine",
  "emoji": "🥚",
  "color": "#24466B",
  "cefr": "B2",
  "words": 385,
  "places": [
   "Ukraine"
  ]
 },
 {
  "id": "remembrance-day",
  "title": "Red Poppies: Remembrance Day",
  "titleKo": "붉은 양귀비: 영령 기념일",
  "country": "United Kingdom",
  "emoji": "🌺",
  "color": "#a8322f",
  "cefr": "B2",
  "words": 365,
  "places": [
   "United Kingdom",
   "Canada",
   "Belgium",
   "Australia"
  ]
 },
 {
  "id": "columbian-exchange",
  "title": "The Columbian Exchange",
  "titleKo": "콜럼버스 교환",
  "country": "Spain",
  "emoji": "🌍",
  "color": "#24534B",
  "cefr": "B2",
  "words": 377,
  "places": [
   "Spain"
  ]
 },
 {
  "id": "fermentation",
  "title": "Fermentation: Tiny Life, Big Flavor",
  "titleKo": "발효: 작은 생명이 만드는 깊은 맛",
  "country": "South Korea",
  "emoji": "🫙",
  "color": "#23544A",
  "cefr": "B2",
  "words": 381,
  "places": [
   "South Korea"
  ]
 },
 {
  "id": "food-waste",
  "title": "Food Waste: From Farm to Bin",
  "titleKo": "음식물 쓰레기: 농장에서 쓰레기통까지",
  "emoji": "🥕",
  "color": "#245342",
  "cefr": "B2",
  "words": 393,
  "places": []
 },
 {
  "id": "tea-from-china-to-the-world",
  "title": "A Leaf That Changed the World: The Story of Tea",
  "titleKo": "세상을 바꾼 잎: 차 이야기",
  "country": "China",
  "emoji": "🍵",
  "color": "#c9722f",
  "cefr": "B2",
  "words": 406,
  "places": [
   "China",
   "United Kingdom",
   "India",
   "Japan"
  ]
 },
 {
  "id": "why-supermarket-bananas-look-the-same",
  "title": "Why Do Most Supermarket Bananas Look the Same?",
  "titleKo": "마트의 바나나는 왜 다 비슷할까?",
  "emoji": "🍌",
  "color": "#7A6A12",
  "cefr": "B2",
  "words": 369,
  "places": []
 },
 {
  "id": "artificial-intelligence",
  "title": "Artificial Intelligence",
  "titleKo": "인공 지능",
  "country": "South Korea",
  "emoji": "🤖",
  "color": "#2a3a5a",
  "cefr": "B2",
  "words": 367,
  "places": [
   "South Korea",
   "United States"
  ]
 },
 {
  "id": "chocolate-may-power-cars",
  "title": "Chocolate May Power Cars",
  "titleKo": "초콜릿이 자동차를 움직일 수도 있어요",
  "country": "United Kingdom",
  "emoji": "🍫",
  "color": "#5a3a22",
  "cefr": "B2",
  "words": 383,
  "places": [
   "United Kingdom",
   "Brazil"
  ]
 },
 {
  "id": "estonia-moved-online",
  "title": "Estonia: The Country That Moved Online",
  "titleKo": "에스토니아: 행정의 거의 모든 것을 온라인으로 옮긴 나라",
  "country": "Estonia",
  "emoji": "💻",
  "color": "#1C4E80",
  "cefr": "B2",
  "words": 362,
  "places": [
   "Estonia"
  ]
 },
 {
  "id": "frozen-vault-saving-crops",
  "title": "The Frozen Vault Saving the World’s Crops",
  "titleKo": "인류의 씨앗을 지키는 북극의 금고",
  "country": "Norway",
  "emoji": "🌾",
  "color": "#27506B",
  "cefr": "B2",
  "words": 376,
  "places": [
   "Norway"
  ]
 },
 {
  "id": "ship-that-lays-the-internet",
  "title": "The Ship That Lays the Internet on the Ocean Floor",
  "titleKo": "바다 밑에 인터넷을 까는 배",
  "emoji": "🚢",
  "color": "#0F4C5C",
  "cefr": "B2",
  "words": 409,
  "places": []
 },
 {
  "id": "the-internet",
  "title": "A Web Around the World: The Story of the Internet",
  "titleKo": "세계를 잇는 그물: 인터넷 이야기",
  "country": "United States",
  "emoji": "🌐",
  "color": "#6b5aa8",
  "cefr": "B2",
  "words": 380,
  "places": [
   "United States",
   "Switzerland",
   "United Kingdom",
   "South Korea"
  ]
 },
 {
  "id": "the-rotating-skyscraper",
  "title": "The Rotating Skyscraper",
  "titleKo": "회전하는 고층 빌딩",
  "country": "Brazil",
  "emoji": "🏢",
  "color": "#3a4a5a",
  "cefr": "B2",
  "words": 370,
  "places": [
   "Brazil"
  ]
 },
 {
  "id": "the-war-of-currents",
  "title": "The War of Currents",
  "titleKo": "전류 전쟁",
  "country": "United States",
  "emoji": "⚡",
  "color": "#6a5a1a",
  "cefr": "B2",
  "words": 364,
  "places": [
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "video-algorithms",
  "title": "How Do Algorithms Choose Your Videos?",
  "titleKo": "알고리즘은 내가 볼 영상을 어떻게 고를까요?",
  "emoji": "📱",
  "color": "#1E3A5F",
  "cefr": "B2",
  "words": 383,
  "places": []
 },
 {
  "id": "anne-sullivan",
  "title": "Anne Sullivan: The Teacher Behind Helen Keller",
  "titleKo": "앤 설리번, 헬렌 켈러의 스승",
  "country": "United States",
  "emoji": "📚",
  "color": "#29465B",
  "cefr": "B2",
  "words": 359,
  "places": [
   "United States"
  ]
 },
 {
  "id": "carver-who-saved-southern-soil",
  "title": "The Scientist Who Saved Southern Soil",
  "titleKo": "땅콩으로 황폐한 땅을 되살린 과학자",
  "country": "United States",
  "emoji": "🥜",
  "color": "#5B4A1F",
  "cefr": "B2",
  "words": 352,
  "places": [
   "United States"
  ]
 },
 {
  "id": "ernest-shackleton",
  "title": "Ernest Shackleton",
  "titleKo": "어니스트 섀클턴",
  "country": "United Kingdom",
  "emoji": "🧭",
  "color": "#2a4a6a",
  "cefr": "B2",
  "words": 382,
  "places": [
   "United Kingdom"
  ]
 },
 {
  "id": "frida-kahlo",
  "title": "Frida Kahlo: Painting Through Pain",
  "titleKo": "프리다 칼로: 고통 속에서 그림을 그리다",
  "country": "Mexico",
  "emoji": "🎨",
  "color": "#6B2946",
  "cefr": "B2",
  "words": 390,
  "places": [
   "Mexico"
  ]
 },
 {
  "id": "grace-hopper-teaching-computers",
  "title": "Grace Hopper: Teaching Computers to Read English",
  "titleKo": "컴퓨터에 영어를 가르친 그레이스 호퍼",
  "country": "United States",
  "emoji": "💻",
  "color": "#1E4F6E",
  "cefr": "B2",
  "words": 356,
  "places": [
   "United States"
  ]
 },
 {
  "id": "maria-sibylla-merian",
  "title": "Maria Sibylla Merian: Painting Butterflies in the Rainforest",
  "titleKo": "마리아 지빌라 메리안: 열대우림에서 곤충을 그린 과학자",
  "country": "Germany",
  "emoji": "🦋",
  "color": "#6A4B1F",
  "cefr": "B2",
  "words": 362,
  "places": [
   "Germany"
  ]
 },
 {
  "id": "maryam-mirzakhani-giant-shapes",
  "title": "Maryam Mirzakhani: Drawing Giant Shapes to Solve Math",
  "titleKo": "큰 도형을 그리며 수학을 푼 미르자하니",
  "country": "Iran",
  "emoji": "📐",
  "color": "#5A3E85",
  "cefr": "B2",
  "words": 351,
  "places": [
   "Iran",
   "United States"
  ]
 },
 {
  "id": "nelson-mandela",
  "title": "Nelson Mandela: The Long Walk to Freedom",
  "titleKo": "넬슨 만델라: 자유를 향한 긴 여정",
  "country": "South Africa",
  "emoji": "✊",
  "color": "#a8842f",
  "cefr": "B2",
  "words": 395,
  "places": [
   "South Africa"
  ]
 },
 {
  "id": "sequoyah-gave-cherokee-a-script",
  "title": "The Man Who Gave Cherokee Its Own Script",
  "titleKo": "체로키 말에 글자를 만들어 준 사람",
  "country": "United States",
  "emoji": "✍️",
  "color": "#7C3A2D",
  "cefr": "B2",
  "words": 354,
  "places": [
   "United States"
  ]
 },
 {
  "id": "aida-opera",
  "title": "Aida: Love and War in Egypt",
  "titleKo": "아이다: 이집트의 사랑과 전쟁",
  "country": "Egypt",
  "emoji": "🎭",
  "color": "#56325F",
  "cefr": "B2",
  "words": 375,
  "places": [
   "Egypt",
   "Italy"
  ]
 },
 {
  "id": "english-a-world-language",
  "title": "How English Became a World Language",
  "titleKo": "영어는 어떻게 세계의 언어가 되었을까",
  "country": "United Kingdom",
  "emoji": "🗣️",
  "color": "#2f8a8a",
  "cefr": "B2",
  "words": 376,
  "places": [
   "United Kingdom",
   "United States",
   "India",
   "South Korea"
  ]
 },
 {
  "id": "from-baroque-to-pop-art",
  "title": "From Baroque to Pop Art",
  "titleKo": "바로크에서 팝 아트까지",
  "country": "France",
  "emoji": "🖼️",
  "color": "#7a3a5a",
  "cefr": "B2",
  "words": 375,
  "places": [
   "France",
   "United Kingdom",
   "United States",
   "South Korea"
  ]
 },
 {
  "id": "georgian-singing",
  "title": "Three Voices: Singing in Georgia",
  "titleKo": "세 목소리: 조지아의 노래",
  "country": "Georgia",
  "emoji": "🎶",
  "color": "#344563",
  "cefr": "B2",
  "words": 384,
  "places": [
   "Georgia"
  ]
 },
 {
  "id": "greek-myths-in-english-words",
  "title": "Greek Myths in English Words",
  "titleKo": "영어 단어 속 그리스 신화",
  "country": "Greece",
  "emoji": "📜",
  "color": "#3a4a8a",
  "cefr": "B2",
  "words": 380,
  "places": [
   "Greece"
  ]
 },
 {
  "id": "hanji-and-ikebana",
  "title": "Hanji and Ikebana",
  "titleKo": "한지와 이케바나",
  "country": "South Korea",
  "emoji": "🌸",
  "color": "#8a3a4a",
  "cefr": "B2",
  "words": 382,
  "places": [
   "South Korea",
   "Japan"
  ]
 },
 {
  "id": "language-change",
  "title": "Language Change",
  "titleKo": "언어의 변화",
  "country": "United Kingdom",
  "emoji": "🗣️",
  "color": "#4a5a2a",
  "cefr": "B2",
  "words": 376,
  "places": [
   "United Kingdom",
   "France",
   "South Korea"
  ]
 },
 {
  "id": "native-american-art",
  "title": "Native American Art",
  "titleKo": "아메리카 원주민의 예술",
  "country": "United States",
  "emoji": "🎨",
  "color": "#8a4a2a",
  "cefr": "B2",
  "words": 362,
  "places": [
   "United States"
  ]
 },
 {
  "id": "the-indigenous-peoples-games",
  "title": "The Indigenous People's Games",
  "titleKo": "세계 원주민 경기 대회",
  "country": "Brazil",
  "emoji": "🏹",
  "color": "#7a4a2a",
  "cefr": "B2",
  "words": 372,
  "places": [
   "Brazil",
   "Canada"
  ]
 },
 {
  "id": "the-korean-wave-hallyu",
  "title": "The Korean Wave: Hallyu",
  "titleKo": "한류",
  "country": "South Korea",
  "emoji": "🎤",
  "color": "#7a2a5a",
  "cefr": "B2",
  "words": 366,
  "places": [
   "South Korea",
   "China",
   "Japan",
   "United States"
  ]
 },
 {
  "id": "ultimate-without-referees",
  "title": "Ultimate: Big Matches Without Referees",
  "titleKo": "심판 없이 치르는 얼티밋 프리스비",
  "country": "United States",
  "emoji": "🥏",
  "color": "#2C6E49",
  "cefr": "B2",
  "words": 356,
  "places": [
   "United States"
  ]
 },
 {
  "id": "checking-fake-news",
  "title": "Is It True? How to Spot Fake News",
  "titleKo": "정말일까? 가짜 뉴스 가려내기",
  "emoji": "📰",
  "color": "#4f8a3c",
  "cefr": "B2",
  "words": 399,
  "places": []
 },
 {
  "id": "copy-paste-whose-words",
  "title": "Copy, Paste, and Whose Words Are They?",
  "titleKo": "표절은 왜 문제가 될까?",
  "emoji": "📋",
  "color": "#3F4C6B",
  "cefr": "B2",
  "words": 360,
  "places": []
 },
 {
  "id": "fast-fashion",
  "title": "Fast Fashion: The True Cost of a T-shirt",
  "titleKo": "패스트 패션: 티셔츠 한 장의 진짜 대가",
  "emoji": "👕",
  "color": "#2E4053",
  "cefr": "B2",
  "words": 381,
  "places": []
 }
];
