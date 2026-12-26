// A Walk Across Seven Bridges 본문. 목록 정보는 ../books.js 에 있어요.
window.BOOK_CONTENT = window.BOOK_CONTENT || {};
window.BOOK_CONTENT["seven-bridges"] = {
 "story": [
  {
   "en": "In the 1700s, the people of Königsberg had a favorite Sunday puzzle. A river divided their city into four pieces of land, and seven bridges joined them. Could anyone take a walk that crossed every bridge exactly once? People tried again and again. They always missed one bridge or had to cross another one twice. But was the walk truly impossible, or had nobody been clever enough yet?",
   "ko": "1700년대에 쾨니히스베르크 사람들에게는 일요일마다 즐기는 수수께끼가 있었어요. 강이 도시를 네 구역으로 나누었고, 일곱 개의 다리가 그 구역들을 이었어요. 모든 다리를 꼭 한 번씩만 건너며 산책할 수 있을까요? 사람들은 거듭 시도했어요. 하지만 늘 다리 하나를 빠뜨리거나 어떤 다리를 두 번 건너야 했어요. 그런 산책은 정말 불가능할까요, 아니면 아직 그만큼 똑똑한 사람이 없었을 뿐일까요?"
  },
  {
   "en": "In 1736, the Swiss mathematician Leonhard Euler gave the answer without walking a single step. His great idea was to throw information away. The size of the islands did not matter. Neither did the length of the bridges or the beauty of the view. The only important question was what was connected to what. Today we would draw each piece of land as a dot and each bridge as a line. Suddenly a busy city becomes a small, simple picture.",
   "ko": "1736년, 스위스의 수학자 레온하르트 오일러는 한 걸음도 걷지 않고 답을 내놓았어요. 그의 훌륭한 생각은 필요 없는 정보를 버리는 것이었어요. 섬의 크기는 중요하지 않았어요. 다리의 길이나 경치의 아름다움도 마찬가지였어요. 중요한 것은 오직 무엇이 무엇과 이어져 있는가였어요. 오늘날이라면 구역마다 점을 찍고 다리마다 선을 그을 거예요. 그러면 복잡한 도시가 금세 작고 단순한 그림이 돼요."
  },
  {
   "en": "Next, he thought about what happens at each dot. During a walk, every time you enter a piece of land by one bridge, you must leave it by another. So bridges are used in pairs, and a place in the middle of the walk needs an even number of them. Only the place where you start and the place where you finish can have an odd number. In other words, no more than two places may be odd.",
   "ko": "그다음 그는 점마다 어떤 일이 일어나는지 생각했어요. 산책하는 동안 다리 하나로 어떤 구역에 들어가면 다른 다리로 나와야 해요. 그러니 다리는 둘씩 짝을 지어 쓰이고, 산책 도중에 지나는 구역에는 다리가 짝수 개 있어야 해요. 출발하는 곳과 도착하는 곳에만 다리가 홀수 개 있을 수 있어요. 다시 말해 홀수인 곳은 둘을 넘을 수 없어요."
  },
  {
   "en": "Now count the bridges in Königsberg. One piece of land had five, and the other three had three each. All four numbers were odd, so the walk was impossible. It did not matter how clever or how patient the walker was. Euler had not simply failed to find a path; he had proved that no path existed.",
   "ko": "이제 쾨니히스베르크의 다리를 세어 보세요. 한 구역에는 다섯 개, 나머지 세 구역에는 세 개씩 있었어요. 네 수가 모두 홀수이니 그런 산책은 불가능했어요. 걷는 사람이 얼마나 똑똑하고 끈기 있는지는 상관이 없었어요. 오일러는 길을 찾지 못한 것이 아니라 그런 길이 없다는 것을 증명한 거예요."
  },
  {
   "en": "The city is now called Kaliningrad and belongs to Russia, and not all of the old bridges remain. However, Euler’s way of thinking has spread everywhere. It grew into a field called graph theory, which studies dots and the lines between them. Those dots can be computers on the internet, stops on a subway map, or friends in a social network. Delivery companies use similar ideas to plan their routes. So the next time a problem looks too complicated, try Euler’s trick. Ask which details really matter, and draw only those.",
   "ko": "그 도시는 지금 칼리닌그라드라고 불리며 러시아 땅이고, 옛 다리가 모두 남아 있지는 않아요. 하지만 오일러의 사고방식은 곳곳으로 퍼졌어요. 점과 점을 잇는 선을 연구하는 그래프 이론이라는 분야로 자랐거든요. 그 점은 인터넷에 연결된 컴퓨터일 수도, 지하철 노선도의 역일 수도, 소셜 네트워크의 친구일 수도 있어요. 배달 회사도 비슷한 생각으로 경로를 짜요. 그러니 다음에 어떤 문제가 너무 복잡해 보이면 오일러의 방법을 써 보세요. 어떤 것이 정말 중요한지 묻고, 그것만 그려 보는 거예요."
  }
 ],
 "analysis": [
  {
   "label": "Topic (글감)",
   "en": "The puzzle of the seven bridges and Euler’s answer",
   "ko": "일곱 다리 수수께끼와 오일러의 답"
  },
  {
   "label": "Main Idea (요지)",
   "en": "Euler solved a city puzzle by keeping only the connections, and his idea grew into graph theory.",
   "ko": "오일러는 연결 관계만 남겨 수수께끼를 풀었고 그 생각은 그래프 이론으로 발전했다."
  },
  {
   "label": "Purpose (글의 목적)",
   "en": "To show how leaving out details can solve a hard problem.",
   "ko": "세부를 덜어 내면 어려운 문제를 풀 수 있다는 것을 보여 준다."
  }
 ],
 "facts": [
  {
   "name": "Königsberg (쾨니히스베르크)",
   "en": "Its four pieces of land were joined by seven bridges.",
   "ko": "네 구역이 일곱 개의 다리로 이어져 있었다."
  },
  {
   "name": "Leonhard Euler (레온하르트 오일러)",
   "en": "He proved in 1736 that the walk was impossible.",
   "ko": "1736년에 그런 산책이 불가능하다는 것을 증명했다."
  },
  {
   "name": "Odd and Even (홀수와 짝수)",
   "en": "No more than two places may have an odd number of bridges.",
   "ko": "다리가 홀수 개인 곳이 둘을 넘으면 안 된다."
  },
  {
   "name": "Graph Theory (그래프 이론)",
   "en": "It studies dots and the lines that connect them.",
   "ko": "점과 점을 잇는 선을 연구하는 분야다."
  }
 ],
 "vocab": [
  {
   "level": "C1 - Advanced",
   "items": [
    [
     "Mathematician",
     "n.",
     "수학자",
     "A person who studies numbers and shapes."
    ],
    [
     "Theory",
     "n.",
     "이론",
     "A set of ideas that explains something."
    ]
   ]
  },
  {
   "level": "B2 - Upper Intermediate",
   "items": [
    [
     "Complicated",
     "adj.",
     "복잡한",
     "Having many parts and hard to understand."
    ],
    [
     "Prove",
     "v.",
     "증명하다",
     "To show that something is certainly true."
    ],
    [
     "Network",
     "n.",
     "망, 네트워크",
     "A group of things or people that are connected."
    ],
    [
     "Route",
     "n.",
     "경로",
     "The way from one place to another."
    ],
    [
     "Exist",
     "v.",
     "존재하다",
     "To be real."
    ]
   ]
  },
  {
   "level": "B1 - Intermediate",
   "items": [
    [
     "Divide",
     "v.",
     "나누다",
     "To separate into parts."
    ],
    [
     "Puzzle",
     "n.",
     "수수께끼, 퍼즐",
     "A question or game that is hard to solve."
    ],
    [
     "Odd",
     "adj.",
     "홀수의",
     "Like 1, 3, 5, or 7."
    ],
    [
     "Even",
     "adj.",
     "짝수의",
     "Like 2, 4, 6, or 8."
    ],
    [
     "Detail",
     "n.",
     "세부 사항",
     "A small piece of information."
    ]
   ]
  }
 ],
 "didYouKnow": {
  "en": "Euler kept working even after he lost his sight. He did long calculations in his head and told his helpers what to write.",
  "ko": "오일러는 시력을 잃은 뒤에도 연구를 계속했어요. 긴 계산을 머릿속으로 한 다음 받아 적게 했어요."
 }
};
