window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "5-1", stage: 5, title: "가주어·가목적어 it", en: "Anticipatory It", level: "고1", icon: "🪑",
    goal: "it이 자리를 채운 문장에서 실제 내용을 담은 덩어리를 찾을 수 있어요.",
    cards: [
      {
        title: "긴 주어 대신 앞자리에 앉는 it",
        desc: ["‘낯선 곳에서 침착함을 유지하기는 어려워요’에서는 긴 내용이 먼저 나와요.", "영어에서는 긴 내용을 뒤에 두고 주어 자리에 짧은 it을 앉힐 수 있어요.", "이렇게 앞자리를 채우는 it을 가주어라고 해요."],
        ex: [{ en: "It is hard to stay calm in an unfamiliar place.", ko: "낯선 곳에서 침착함을 유지하기는 어려워요." }],
        diagram: { type: "table", head: ["긴 내용을 앞에", "it을 앞에"], rows: [["To stay calm in an unfamiliar place is hard.", "It is hard to stay calm in an unfamiliar place."]] }
      },
      {
        title: "that 뒤에도 내용이 들어 있어요",
        desc: ["4층에서 배운 that절도 긴 주어가 될 수 있어요.", "‘무엇이 분명해요?’라고 물어 보세요. that부터 끝까지 읽으면 무엇이 분명한지 알 수 있어요."],
        ex: [{ en: "It is clear that our plan needs more work.", ko: "우리 계획을 더 다듬어야 한다는 점은 분명해요.", mark: [[3, 8, "명사절"]] }],
        diagram: { type: "table", head: ["앞에서 알려 줘요", "뒤에서 내용을 밝혀요"], rows: [["It is clear", "that our plan needs more work."]] }
      },
      {
        title: "목적어 자리에도 앉는 it",
        desc: ["동사 뒤에서 목적어 자리를 잠깐 채우는 it은 가목적어라고 해요.", "‘무엇이 더 쉬워졌어요?’라고 물어 보면 뒤에 있는 to travel by bus가 답해 줘요.", "한국어로 옮길 때는 ‘버스로 다니기를 쉽게 해 줘요’처럼 긴 내용을 앞에 놓으면 자연스러워요."],
        ex: [{ en: "The new schedule makes it easier to travel by bus.", ko: "새 시간표 덕분에 버스로 다니기가 더 쉬워져요." }],
        diagram: { type: "table", head: ["누가 무엇을 해요?", "어떤 상태로 만들어요?", "무엇이 그래요?"], rows: [["The new schedule makes", "it easier", "to travel by bus."]] }
      },
      {
        title: "가목적어 it 뒤에 that절이 와요",
        desc: ["make it clear를 만나면 ‘무엇을 분명하게 보여 줬어요?’ 하고 물어 보세요.", "that으로 시작하는 상자를 열면 사실 하나가 들어 있어요. 예문에서는 그 방법이 효과가 있었다는 사실이에요."],
        ex: [{ en: "The results made it clear that the method worked.", ko: "결과를 보니 그 방법이 효과가 있었다는 점이 분명해졌어요.", mark: [[5, 8, "명사절"]] }]
      },
      {
        title: "앞말을 대신하는 it도 있어요",
        desc: ["‘그게 뭐예요?’라는 질문에 앞에서 이미 나온 물건으로 답할 수 있는 it도 있어요.", "아래 첫 예문의 it은 방금 나온 the door를 가리켜요. 둘째 예문에서는 to open the door가 무엇이 쉬운지 알려 줘요."],
        ex: [
          { en: "The door looked heavy, but it was easy to open.", ko: "문이 무거워 보였지만 쉽게 열렸어요." },
          { en: "It was easy to open the door.", ko: "그 문을 열기는 쉬웠어요." }
        ],
        tip: "it과 to가 함께 보이면 it이 앞의 물건을 가리키는지부터 살펴봐요."
      }
    ],
    practice: [
      { t: "span", k: "무엇이 어려운지 담은 to 덩어리에 괄호를 쳐요.", s: "It is difficult to explain the result in one sentence.", a: [3, 9], ex: "to부터 sentence까지가 ‘결과를 한 문장으로 설명하는 것’이에요." },
      { t: "tag", k: "문장 맨 앞의 주어와 그 뒤의 동사에 꼬리표를 붙여요.", s: "The new map makes it easier to find the station.", ask: [[0, 2, "주어"], [3, 3, "동사"]], opts: ["주어", "동사", "목적어", "보어"], ex: "무엇이 쉽게 해 주는지 묻는다면 The new map이 답이에요. 그 주어에 이어지는 동사는 makes예요." },
      { t: "span", k: "무엇이 분명한지 알려 주는 that절에 괄호를 쳐요.", s: "It is clear that the river is getting warmer.", a: [3, 8], ex: "that부터 warmer까지가 ‘강물이 점점 따뜻해지고 있다는 것’이라는 내용이에요." },
      { t: "mc", k: "밑줄 친 it이 가리키는 말을 골라요.", q: "I bought a lantern before the hike because <u>it</u> was on sale.", o: ["등불", "산행", "할인", "구매"], ex: "할인 판매 중이던 물건은 앞에서 나온 a lantern이에요." },
      { t: "sort", k: "밑줄 친 덩어리가 명사절에서 하는 역할을 골라요.", bins: ["주어", "동사"], items: [
        ["It is clear that <u>the door</u> is locked.", "주어"],
        ["It is likely that the lake <u>will freeze</u>.", "동사"],
        ["It is odd that <u>the lights</u> are still on.", "주어"],
        ["It is true that the store <u>closed</u> early.", "동사"],
        ["The report made it clear that <u>the bridge</u> needed repairs.", "주어"],
        ["It is a relief that everybody <u>escaped</u>.", "동사"]
      ], ex: "that 안에서도 주어와 동사를 찾아요. 주어는 누구나 무엇에 관한 말인지 알려 주고, 동사는 그 주어의 동작이나 상태를 말해 줘요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "It is safe to cross here.에서 it이 앞자리를 채우고, to cross here가 무엇이 안전한지 알려 줘요.", a: true, ex: "안전한 행동은 ‘여기서 건너는 것’이에요. 문장 앞의 it이 주어 자리를 먼저 채워요." }
    ],
    quiz: [
      { t: "mc", k: "어렵다고 말하는 행동을 골라요.", q: "It is hard to focus on the task when the room is noisy.", o: ["과제에 집중하기", "시끄러운 방으로 가기", "방을 조용하게 만들기", "시끄러운 이유를 찾기"], ex: "hard 뒤의 to focus on the task가 ‘과제에 집중하기’라는 행동을 알려 줘요." },
      { t: "mc", k: "리뷰 덕분에 쉬워진 일을 골라요.", q: "The reviews made it easier to compare the two cameras.", o: ["카메라 비교하기", "카메라 사용법 배우기", "카메라 후기 정리하기", "카메라 리뷰에 답하기"], ex: "to compare the two cameras가 무엇이 쉬워졌는지 알려 줘요." },
      { t: "mc", k: "밑줄 친 it이 가리키는 말을 골라요.", q: "The lamp beside the desk was bright, so Jisu moved <u>it</u> under a shelf.", o: ["램프", "책상", "선반", "밝기"], ex: "앞의 독립된 절에서 이야기한 물건은 the lamp예요. Jisu는 그 램프를 선반 아래로 옮겼어요." },
      { t: "tag", k: "큰 문장의 맨 앞 주어와 그 주어에 이어지는 동사에 꼬리표를 붙여요.", s: "The detailed instructions made it easy to assemble the shelf.", ask: [[0, 2, "주어"], [3, 3, "동사"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "The detailed instructions가 쉽게 만드는 주체이고 made가 그 동작을 나타내요." },
      { t: "tag", k: "that절 안에서 밑줄 친 두 덩어리에 꼬리표를 붙여요.", s: "It was obvious that the young players needed more time.", ask: [[4, 6, "주어"], [7, 7, "동사"]], opts: ["주어", "동사", "목적어", "보어"], ex: "작은 문장 안에서 시간이 더 필요한 쪽은 the young players이고, 필요한 상태를 나타내는 동사는 needed예요." },
      { t: "span", k: "무엇이 쉬운지 알려 주는 to 덩어리에 괄호를 쳐요.", s: "It is easy to forget the names of minor characters.", a: [3, 9], ex: "to부터 characters까지가 ‘조연들의 이름을 잊는 것’이라는 행동 전체를 말해 줘요." },
      { t: "span", k: "자료에서 확인할 수 있는 사실 전체를 담은 that절에 괄호를 쳐요.", s: "The data made it clear that fewer cars used the bridge.", a: [5, 10], ex: "that부터 bridge까지가 ‘더 적은 수의 차가 다리를 이용했다는 것’이라는 사실이에요." },
      { t: "span", k: "연습 덕분에 가능해진 일을 담은 to 덩어리에 괄호를 쳐요.", s: "Months of practice made it possible to finish the race safely.", a: [6, 10], ex: "가능해진 일은 ‘경주를 안전하게 끝내는 것’이에요. safely까지 함께 묶어요." },
      { t: "sort", k: "밑줄 친 동사가 어느 절에 속하는지 골라요.", bins: ["주절", "명사절"], items: [
        ["It <u>is</u> clear that the weather will change.", "주절"],
        ["It is clear that the weather <u>will change</u>.", "명사절"],
        ["The test <u>made</u> it clear that the device worked.", "주절"],
        ["The test made it clear that the device <u>worked</u>.", "명사절"],
        ["It <u>was</u> surprising that the answer matched the prediction.", "주절"],
        ["It was surprising that the answer <u>matched</u> the prediction.", "명사절"]
      ], ex: "that 이후의 주어와 짝을 이루는 동사는 that절에 속해요. 바깥 주어와 짝을 이루는 동사는 주절에 속해요." },
      { t: "order", k: "It으로 시작해 뜻에 맞는 문장을 만들어요.", ko: "여기서 집중하기는 어려워요.", a: "It is difficult to concentrate here.", ex: "앞에 It is difficult를 놓고, 무엇이 어려운지 to concentrate here로 알려 줘요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "The book was thick, but it was easy to read.에서 it은 앞에 나온 책을 가리켜요.", a: true, ex: "쉽게 읽을 수 있었던 것은 앞에서 말한 the book이에요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "The photos made it clear that the path was flooded.에서 밑줄 친 <u>it</u>은 앞의 the photos를 가리켜요.", a: false, ex: "it은 목적어 자리를 채워요. 사진이 무엇을 보여 주었는지는 that 뒤의 내용이 알려 줘요." }
    ]
  },
  {
    id: "5-2", stage: 5, title: "what과 복합관계사", en: "What, Whoever, and Whatever", level: "고1", icon: "📦",
    goal: "what, whoever, whatever가 이끄는 덩어리의 뜻과 문장 속 역할을 찾을 수 있어요.",
    cards: [
      {
        title: "what 상자에는 ‘것’도 들어 있어요",
        desc: ["She ate what I cooked.에서 ‘뭘 먹었어요?’라고 물으면 what I cooked가 답해 줘요.", "여기서 what은 the thing that처럼 ‘~한 것’이라는 뜻을 담고 있어요. 한국어 ‘내가 요리한 것’의 ‘것’까지 품고 있는 셈이에요."],
        ex: [{ en: "She ate what I cooked.", ko: "그녀는 내가 요리한 것을 먹었어요.", mark: [[2, 4, "명사절"]] }],
        diagram: { type: "nest", s: "She ate [what I cooked].", label: "명사절", role: "목적어" }
      },
      {
        title: "앞에 있는 이름과 what 속의 이름",
        desc: ["4층에서 배운 the note that Mina left에서는 that절이 앞의 the note를 꾸며요.", "what Mina left는 ‘미나가 남긴 것’ 전체를 뜻해요. kept 다음에 그 덩어리를 통째로 넣을 수 있어요."],
        ex: [
          { en: "I kept the note that Mina left.", ko: "나는 미나가 남긴 쪽지를 간직했어요.", mark: [[4, 6, "형용사절"]] },
          { en: "I kept what Mina left.", ko: "나는 미나가 남긴 것을 간직했어요.", mark: [[2, 4, "명사절"]] }
        ],
        diagram: { type: "table", head: ["쪽지라고 이름을 밝혀요", "‘것’까지 한 덩어리에 담아요"], rows: [["the note + that Mina left", "what Mina left"]] }
      },
      {
        title: "whoever는 ‘~하는 사람이라면 누구든’",
        desc: ["whoever에는 ‘사람’과 ‘누구든’이 함께 들어 있어요.", "‘먼저 도착하는 사람이라면 누구든’처럼, 사람 이름을 몰라도 덩어리째 주어 자리에 넣을 수 있어요."],
        ex: [{ en: "Whoever arrives first can choose a seat.", ko: "먼저 도착하는 사람이라면 누구든 자리를 고를 수 있어요.", mark: [[0, 2, "명사절"]] }],
        diagram: { type: "nest", s: "[Whoever arrives first] can choose a seat.", label: "명사절", role: "주어" }
      },
      {
        title: "whatever는 ‘~하는 것은 무엇이든’",
        desc: ["whatever는 여러 물건이나 선택지 중 무엇을 골라도 된다는 뜻을 더해요.", "예문에서 ‘무엇을 가져갈 수 있어요?’라고 물으면 whatever fits in your bag이 답해 줘요."],
        ex: [{ en: "You can take whatever fits in your bag.", ko: "가방에 들어가는 것은 무엇이든 가져가도 돼요.", mark: [[3, 7, "명사절"]] }],
        diagram: { type: "nest", s: "You can take [whatever fits in your bag].", label: "명사절", role: "목적어" }
      },
      {
        title: "‘무슨 일이 일어나도’로 문을 열어요",
        desc: ["Whatever happens, we will stick together.에서 쉼표 앞은 ‘무슨 일이 일어나도’라는 상황이에요.", "그 부분을 떼어 보세요. ‘우리는 함께할 거예요’라는 본말이 그대로 남아요.", "같은 whatever라도 문장 안에서 ‘무엇을?’에 답하는지, ‘어떤 상황에도?’에 답하는지 살펴봐요."],
        ex: [{ en: "Whatever happens, we will stick together.", ko: "무슨 일이 일어나도 우리는 함께할 거예요." }]
      }
    ],
    practice: [
      { t: "span", k: "무엇을 다시 데웠는지 알려 주는 what절에 괄호를 쳐요.", s: "Emma reheated what was left of the soup.", a: [2, 7], ex: "what부터 soup까지가 ‘수프 중 남은 것’이라는 한 덩어리예요." },
      { t: "tag", k: "큰 문장에서 세 덩어리에 꼬리표를 붙여요.", s: "Whoever finishes first can pick the next song.", ask: [[0, 2, "주어"], [3, 4, "동사"], [5, 7, "목적어"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "Whoever finishes first 전체가 노래를 고를 수 있는 사람이에요. can pick은 행동을, the next song은 고를 대상을 알려 줘요." },
      { t: "sort", k: "밑줄 친 명사절이 큰 문장에서 주어인지 목적어인지 골라요.", bins: ["주어", "목적어"], items: [
        ["<u>What you wrote</u> made me smile.", "주어"],
        ["I returned <u>what I borrowed</u>.", "목적어"],
        ["<u>Whoever calls first</u> will get a ticket.", "주어"],
        ["We will support <u>whoever wins the election</u>.", "목적어"],
        ["<u>Whatever falls off the truck</u> may block traffic.", "주어"],
        ["Pack <u>whatever fits in your suitcase</u>.", "목적어"]
      ], ex: "누가 또는 무엇이 동작을 하는지 알려 주면 주어예요. 동작이 향하는 대상을 알려 주면 목적어예요." },
      { t: "mc", k: "‘미나가 남긴 것’을 뜻하는 덩어리가 되도록 빈칸을 채워요.", q: "I kept ___ Mina left.", o: ["what", "that", "which", "whose"], ex: "what Mina left에는 ‘미나가 남긴 것’의 ‘것’까지 들어 있어요. 그 덩어리를 kept 뒤에 바로 놓을 수 있어요." },
      { t: "span", k: "‘여행에 필요한 것은 무엇이든’을 뜻하는 덩어리에 괄호를 쳐요.", s: "You can take whatever you need for the trip.", a: [3, 8], ex: "whatever부터 trip까지 묶으면 ‘여행에 필요한 것은 무엇이든’이라는 뜻이 돼요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "Whoever arrives first can choose a seat.에서 whoever는 이미 이름이 나온 한 사람만 뜻해요.", a: false, ex: "whoever arrives first는 ‘먼저 도착하는 사람이라면 누구든’이라는 뜻이에요." }
    ],
    quiz: [
      { t: "mc", k: "‘지원하는 학생이라면 누구든’이라는 뜻이 되도록 빈칸을 채워요.", q: "___ applies for the school program can attend the first workshop.", o: ["Whoever", "Whatever", "Those who", "Which one"], ex: "whoever applies는 ‘지원하는 사람이라면 누구든’이에요. those who 뒤라면 복수에 맞춰 apply를 써요." },
      { t: "mc", k: "‘필요 없어진 것’을 뜻하는 덩어리가 되도록 빈칸을 채워요.", q: "Mina donated ___ she no longer needed.", o: ["what", "that", "which", "whose"], ex: "what she no longer needed가 ‘미나에게 더는 필요하지 않았던 것’을 나타내요." },
      { t: "mc", k: "밑줄 친 부분의 뜻을 골라요.", q: "<u>Whatever happens</u>, we will keep our promise.", o: ["무슨 일이 일어나도", "무슨 일이 일어났는지", "무슨 일이 일어났기 때문에", "무슨 일이 일어날 때마다"], ex: "whatever happens가 ‘어떤 일이 생기더라도’라는 상황을 말해 줘요." },
      { t: "tag", k: "큰 문장에서 세 덩어리에 꼬리표를 붙여요.", s: "The staff will replace whatever broke during the move.", ask: [[0, 1, "주어"], [2, 3, "동사"], [4, 8, "목적어"]], opts: ["주어", "동사", "목적어", "보어"], ex: "교체하는 쪽은 The staff이고, 무엇을 교체할지는 whatever부터 끝까지가 알려 줘요." },
      { t: "tag", k: "큰 문장의 주어, 동사, 목적어에 꼬리표를 붙여요.", s: "What Jisu said at the meeting surprised the entire team.", ask: [[0, 5, "주어"], [6, 6, "동사"], [7, 9, "목적어"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "팀을 놀라게 한 것은 ‘지수가 회의에서 한 말’ 전체예요. 그 긴 주어 뒤에 surprised와 the entire team이 이어져요." },
      { t: "span", k: "누구를 뽑을 수 있는지 알려 주는 whoever 덩어리에 괄호를 쳐요.", s: "The judges can select whoever earns the highest score.", a: [4, 8], ex: "whoever earns the highest score 전체가 ‘가장 높은 점수를 받는 사람이라면 누구든’을 뜻해요." },
      { t: "span", k: "무엇을 기록했는지 알려 주는 what절에 괄호를 쳐요.", s: "The camera recorded what happened to the equipment.", a: [3, 7], ex: "what부터 equipment까지가 ‘장비에 일어난 일’이라는 내용이에요." },
      { t: "span", k: "‘가게에 남은 것은 무엇이든’에 해당하는 영어 덩어리에 괄호를 쳐요.", s: "Whatever remains in the store will go to a local charity.", a: [0, 4], ex: "Whatever가 여는 덩어리는 in the store까지 이어져요. will go가 큰 문장의 동사예요." },
      { t: "sort", k: "밑줄 친 덩어리 전체가 큰 문장에서 주어인지 목적어인지 골라요.", bins: ["주어", "목적어"], items: [
        ["I returned <u>what Tom lent me</u>.", "목적어"],
        ["I returned <u>the book that Tom lent me</u>.", "목적어"],
        ["<u>What the chef prepared</u> impressed our guests.", "주어"],
        ["<u>The meal that the chef prepared</u> impressed our guests.", "주어"],
        ["<u>Whoever registers first</u> will receive a pass.", "주어"],
        ["We will welcome <u>the student who registers first</u>.", "목적어"]
      ], ex: "what이나 whoever가 이끄는 덩어리도, 명사에 꾸밈말이 붙은 덩어리도 주어나 목적어 자리에 통째로 들어가요. 덩어리가 큰 문장의 동사와 어떤 관계인지 살펴봐요." },
      { t: "order", k: "I로 시작해 뜻에 맞는 문장을 만들어요.", ko: "나는 네가 고른 것을 간직했어요.", a: "I kept what you chose.", ex: "I kept 뒤에 ‘네가 고른 것’인 what you chose를 통째로 붙여요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "We will repair whatever was damaged.에서 whatever was damaged는 무엇을 수리할지 말해 줘요.", a: true, ex: "repair 뒤의 덩어리가 ‘손상된 것은 무엇이든’이라는 수리 대상을 말해 줘요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "<u>Whatever you decide</u>, we will stay friends.에서 밑줄 친 부분은 stay의 목적어예요.", a: false, ex: "밑줄 부분은 ‘네가 무엇을 결정하더라도’라는 상황을 더해요. 보어 friends는 어떤 사이로 지낼지 말해 줘요." }
    ]
  },
  {
    id: "5-3", stage: 5, title: "분사구문", en: "Participle Clauses", level: "고1", icon: "✂️",
    goal: "시간이나 이유를 더하는 부사절을 줄이고, 줄인 부분의 주체를 찾을 수 있어요.",
    cards: [
      {
        title: "두 번 나온 주어를 한 번만 써요",
        desc: ["‘종소리를 들은 미나는 아래층으로 뛰어갔어요’에는 미나가 한 일이 두 가지 들어 있어요.", "영어에서도 두 절의 주어가 같을 때, 앞 부사절의 접속사와 반복되는 주어를 빼고 동사를 -ing 모양으로 바꿀 수 있어요.", "이렇게 줄여서 시간이나 이유를 더하는 덩어리를 분사구문이라고 해요."],
        ex: [
          { en: "When Mina heard the bell, she rushed downstairs.", ko: "종소리를 들었을 때 미나는 아래층으로 뛰어갔어요.", mark: [[0, 4, "부사절"]] },
          { en: "Hearing the bell, Mina rushed downstairs.", ko: "종소리를 듣고 미나는 아래층으로 뛰어갔어요." }
        ],
        diagram: { type: "table", head: ["시간을 알려 주는 부사절", "줄인 덩어리", "같은 사람이 한 다음 행동"], rows: [["When Mina heard the bell,", "Hearing the bell,", "Mina rushed downstairs."]] }
      },
      {
        title: "줄인 부분의 주어를 찾아요",
        desc: ["두 행동에 같은 사람의 이름표를 붙여 보세요. 누가 걷고 누가 다리를 봤는지 물으면 둘 다 Emma예요.", "쉼표 뒤에서 큰 문장의 주어를 찾으면, 쉼표 앞에서 빠진 주어도 알아낼 수 있어요."],
        ex: [{ en: "Walking along the river, Emma noticed an old bridge.", ko: "강을 따라 걷다가 엠마는 오래된 다리 하나를 발견했어요." }],
        diagram: { type: "blocks", parts: [["Walking along the river,", "수식어"], ["Emma", "주어"], ["noticed", "동사"], ["an old bridge.", "목적어"]] },
        tip: "Walking 뒤에 river가 있어도 걸은 쪽은 쉼표 뒤 주어인 Emma예요."
      },
      {
        title: "‘몰라서’와 ‘~하는 동안’도 줄여요",
        desc: ["‘~하지 않아서’를 나타낼 때는 줄인 덩어리의 맨 앞에 not을 놓을 수 있어요.", "‘~하는 동안’이라는 시간 관계를 바로 보여 주고 싶을 때는 while을 남겨도 돼요."],
        ex: [
          { en: "Not knowing the answer, Jisu asked for help.", ko: "답을 몰라서 지수는 도움을 청했어요." },
          { en: "While waiting for the bus, Jisu reviewed her notes.", ko: "버스를 기다리는 동안 지수는 필기한 내용을 복습했어요." }
        ],
        diagram: { type: "table", head: ["부사절", "줄인 덩어리"], rows: [["Because Jisu did not know the answer,", "Not knowing the answer,"], ["While Jisu was waiting for the bus,", "While waiting for the bus,"]] }
      },
      {
        title: "동작을 받았다면 과거분사를 살펴봐요",
        desc: ["방이 연기로 채워진 것처럼 주어가 동작을 받는 부사절도 줄일 수 있어요.", "예문에서 was filled를 줄이면 ‘채워진’이라는 뜻을 가진 filled가 남아요.", "이때도 쉼표 뒤에서 무엇이 채워졌는지 확인해요."],
        ex: [
          { en: "Because it was filled with smoke, the room was hard to enter.", ko: "방이 연기로 가득 차 있었기 때문에 들어가기 어려웠어요.", mark: [[0, 5, "부사절"]] },
          { en: "Filled with smoke, the room was hard to enter.", ko: "연기로 가득 찬 그 방에는 들어가기 어려웠어요." }
        ],
        diagram: { type: "table", head: ["이유를 알려 주는 부사절", "줄인 덩어리", "채워진 대상"], rows: [["Because it was filled with smoke,", "Filled with smoke,", "the room"]] }
      },
      {
        title: "같은 주어인지 마지막으로 확인해요",
        desc: ["‘내가 공원을 가로질러 걷는데 비가 내리기 시작했어요’에는 내가 한 일과 비가 한 일이 들어 있어요.", "이때는 while I was walking을 그대로 쓰면 누가 걸었는지 분명해요.", "Walking으로 시작하고 쉼표 뒤에 the rain을 놓으면, 마치 비가 걷는 것처럼 읽혀요."],
        ex: [{ en: "While I was walking across the park, the rain began to fall.", ko: "내가 공원을 가로질러 걷고 있을 때 비가 내리기 시작했어요.", mark: [[0, 6, "부사절"]] }],
        tip: "줄이기 전에 두 절의 주어에 동그라미를 치고 같은 사람이나 물건인지 확인해요."
      }
    ],
    practice: [
      { t: "span", k: "어떤 행동을 하다가 엠마가 친구를 봤는지, 쉼표까지 괄호를 쳐요.", s: "Crossing the street, Emma spotted an old friend.", a: [0, 2], ex: "Crossing the street가 친구를 봤을 때 엠마가 하던 행동이에요." },
      { t: "tag", k: "쉼표 뒤의 큰 문장에서 주어, 동사, 목적어에 꼬리표를 붙여요.", s: "Hearing a knock, Tom opened the front door.", ask: [[3, 3, "주어"], [4, 4, "동사"], [5, 7, "목적어"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "Tom이 소리를 들은 사람이자 문을 연 사람이에요. opened는 큰 문장의 동사이고 the front door는 연 대상이에요." },
      { t: "mc", k: "‘미나가 부엌에 들어갔을 때’를 줄여 빈칸을 채워요.", q: "___, Mina noticed a strange smell.", o: ["Entering the kitchen", "Entered the kitchen slowly", "Leaving the kitchen early", "To enter the kitchen safely"], ex: "Mina가 직접 부엌에 들어갔어요. 시간을 나타내는 When Mina entered the kitchen에서 반복되는 주어를 빼고 Entering으로 시작해요." },
      { t: "span", k: "‘몸이 좋지 않아서’라는 이유를 담은 덩어리에 쉼표까지 괄호를 쳐요.", s: "Not feeling well, Tom stayed home.", a: [0, 2], ex: "Not feeling well 전체가 Tom이 집에 머문 이유예요. 맨 앞의 Not이 몸이 좋지 않았다는 뜻을 더해요." },
      { t: "sort", k: "밑줄 친 절이 완전한 문장의 중심인지, 시간이나 이유를 더하는지 골라요.", bins: ["주절", "부사절"], items: [
        ["<u>When Mina saw the sign</u>, she stopped.", "부사절"],
        ["When Mina saw the sign, <u>she stopped</u>.", "주절"],
        ["<u>Because the bridge was damaged</u>, the town closed it.", "부사절"],
        ["Because the bridge was damaged, <u>the town closed it</u>.", "주절"],
        ["<u>While Jisu waited for the bus</u>, she read a book.", "부사절"],
        ["While Jisu waited for the bus, <u>she read a book</u>.", "주절"]
      ], ex: "시간이나 이유를 더하는 쪽이 부사절이에요. 부사절을 줄여도 주절은 문장의 중심으로 남아요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "Checking the map, Mina found the trail.에서 지도를 확인한 사람은 Mina예요.", a: true, ex: "쉼표 뒤의 주어 Mina가 지도를 확인하고 길도 찾았어요." }
    ],
    quiz: [
      { t: "mc", k: "‘안개에 덮여 있어서’에 해당하는 말로 빈칸을 채워요.", q: "___, the island was barely visible.", o: ["Covered in fog", "Covering the fog", "Having covered the fog", "To cover the fog"], ex: "섬이 안개를 덮는 상황이라면 Covering을 써요. 여기서는 섬이 안개에 덮였으므로 Covered in fog가 맞아요." },
      { t: "mc", k: "‘무엇을 해야 할지 몰라서’에 해당하는 말로 빈칸을 채워요.", q: "___, Jisu called her teacher.", o: ["Not knowing what to do", "Not knowing who to ask", "Knowing exactly what to do", "While deciding what to do"], ex: "Not knowing은 ‘몰라서’, what to do는 ‘무엇을 해야 할지’라는 뜻이에요." },
      { t: "mc", k: "‘버스를 기다린’ 사람이 누구인지 골라요.", q: "While waiting for the bus, Emma answered a message from Tom.", o: ["엠마", "톰과 엠마", "톰만", "둘 다 아님"], ex: "쉼표 뒤의 주어 Emma가 답장을 보냈어요. 앞에서 생략된 기다리는 사람도 Emma예요." },
      { t: "tag", k: "쉼표 뒤에서 누가 무엇을 했는지 찾아 세 꼬리표를 붙여요.", s: "Feeling cold, Jisu closed the window.", ask: [[2, 2, "주어"], [3, 3, "동사"], [4, 5, "목적어"]], opts: ["주어", "동사", "목적어", "보어"], ex: "추위를 느낀 Jisu가 주어예요. closed가 큰 문장의 동사이고 the window는 닫은 대상이에요." },
      { t: "tag", k: "쉼표 뒤의 큰 문장에서 주어와 동사에 꼬리표를 붙여요.", s: "Surrounded by tall trees, the cabin seemed peaceful.", ask: [[4, 5, "주어"], [6, 6, "동사"]], opts: ["주어", "동사", "목적어", "보어"], ex: "나무에 둘러싸인 것은 the cabin이에요. 그 오두막이 어떻게 보였는지 이어 주는 동사는 seemed예요." },
      { t: "span", k: "발표를 준비하는 동안이라는 뜻을 담은 덩어리에 쉼표까지 괄호를 쳐요.", s: "While preparing for the presentation, Emma practiced in front of a mirror.", a: [0, 4], ex: "While부터 presentation까지가 연습한 때를 알려 줘요." },
      { t: "span", k: "폭풍으로 다리가 파손됐다는 이유를 담은 덩어리에 쉼표까지 괄호를 쳐요.", s: "Damaged by the storm, the bridge remained closed for weeks.", a: [0, 3], ex: "Damaged by the storm은 ‘폭풍으로 파손되어’라는 이유를 담아요. 파손된 것은 쉼표 뒤 주어인 the bridge예요." },
      { t: "span", k: "표지판을 보지 못했다는 이유를 담은 덩어리에 쉼표까지 괄호를 쳐요.", s: "Not seeing the sign, Mina walked past the entrance.", a: [0, 3], ex: "Not seeing the sign이 미나가 입구를 지나친 이유를 알려 줘요." },
      { t: "sort", k: "밑줄 친 절을 통째로 보고, 앞 명사를 꾸미는지 시간이나 이유를 더하는지 골라요.", bins: ["형용사절", "부사절"], items: [
        ["The trail <u>that leads to the lake</u> is steep.", "형용사절"],
        ["<u>When Tom reached the lake</u>, he rested.", "부사절"],
        ["The student <u>who spoke first</u> raised a good point.", "형용사절"],
        ["<u>While Mina waited for the train</u>, she checked the map.", "부사절"],
        ["The window <u>that faces the street</u> is open.", "형용사절"],
        ["<u>Because the room was dark</u>, Jisu turned on the light.", "부사절"]
      ], ex: "앞 명사가 어떤 것인지 알려 주는 절은 형용사절이에요. 행동이 일어난 때나 이유를 더하는 절은 부사절이에요." },
      { t: "order", k: "Hearing으로 시작해 뜻에 맞는 문장을 만들어요.", ko: "경보음을 듣고 모두가 건물에서 나갔어요.", a: "Hearing the alarm, everyone left the building.", ex: "Hearing the alarm으로 먼저 들은 것을 말해요. 쉼표 뒤의 everyone이 경보음을 듣고 건물에서 나갔어요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "While Tom was waiting for the train, the lights went out.에서 앞부분을 While waiting for the train으로 줄여도 기다리던 사람이 톰이라는 뜻이 분명해요.", a: false, ex: "앞에서 Tom을 빼면 쉼표 뒤 주어인 the lights가 기다린 것처럼 읽혀요. 이 문장에서는 앞의 절에 Tom을 밝혀요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "While looking for her keys, Emma found an old photo.에서 While looking for her keys는 사진을 발견한 때를 알려 줘요.", a: true, ex: "while이 남아 있어서 열쇠를 찾던 중에 사진을 발견했다는 시간 관계가 분명해요." }
    ]
  },
  {
    id: "5-4", stage: 5, title: "긴 문장 쪼개기", en: "Breaking Down Long Sentences", level: "고1", icon: "🧩",
    goal: "긴 문장에 괄호를 치고 큰 문장의 주어와 동사를 찾아 핵심을 읽을 수 있어요.",
    cards: [
      {
        title: "주어 속에 작은 문장이 숨어 있어요",
        desc: ["‘우리 모둠이 지난 금요일에 제출한 보고서’에서 중심 낱말은 ‘보고서’예요.", "영어에서는 문장 안에 that절을 넣어 어떤 보고서인지 설명할 수 있어요.", "that절에 괄호를 치면 보고서의 동사 includes가 더 잘 보여요. 긴 주어를 통째로 묶을 때는 괄호 속도 함께 넣어요."],
        ex: [{ en: "The report that our group submitted last Friday includes two recommendations.", ko: "우리 모둠이 지난 금요일에 제출한 보고서에는 권고 사항이 두 가지 들어 있어요.", mark: [[0, 7, "주어"], [8, 8, "동사"]] }],
        diagram: { type: "nest", s: "The report [that our group submitted last Friday] includes two recommendations.", label: "형용사절", role: "수식어" }
      },
      {
        title: "주어 꾸러미에서 중심 명사를 꺼내요",
        desc: ["‘섬의 자세한 지도가 실린 안내서’에서 지도가 여러 장이어도 안내서는 한 권이에요.", "영어에서도 with가 이끄는 꾸밈말을 괄호로 잠깐 묶어 봐요.", "동사 explains와 짝을 이루는 중심 명사는 바로 앞에 보이는 island가 아니라 안내서인 guide예요."],
        ex: [{ en: "The guide with detailed maps of the island explains each route.", ko: "섬의 자세한 지도가 실린 안내서는 각 경로를 설명해요.", mark: [[0, 7, "주어"], [8, 8, "동사"]] }],
        diagram: { type: "blocks", parts: [["The guide with detailed maps of the island", "주어"], ["explains", "동사"], ["each route.", "목적어"]] }
      },
      {
        title: "문장 앞의 상황 설명을 묶어요",
        desc: ["‘비가 많이 온다고 했지만’처럼 문장 앞에서 상황부터 알려 줄 수 있어요.", "although로 시작한 절을 쉼표 앞까지 묶으면, 쉼표 뒤에서 콘서트에 무슨 일이 있었는지 찾기 쉬워요.", "5-3에서 본 Hearing the bell처럼, 줄인 덩어리가 맨 앞에 와도 같은 방식으로 읽어요."],
        ex: [{ en: "Although the forecast predicted heavy rain, the outdoor concert drew a large crowd.", ko: "폭우가 예보됐지만 야외 콘서트에는 많은 사람이 모였어요.", mark: [[0, 5, "부사절"]] }],
        diagram: { type: "nest", s: "[Although the forecast predicted heavy rain], the outdoor concert drew a large crowd.", label: "부사절", role: "수식어" }
      },
      {
        title: "괄호가 두 개면 하나씩 펼쳐요",
        desc: ["앞의 when절은 ‘언제’를, 안쪽의 that절은 ‘어떤 다리’를 설명해요.", "두 설명을 하나씩 묶고 남은 낱말을 이으면 ‘그 다리가 관광객을 끌어들였어요’라는 뼈대가 보여요.", "핵심을 잡았다면 괄호 속 정보도 다시 넣어 뜻을 완성해요."],
        ex: [{ en: "When the festival began, the bridge that connects the islands attracted many visitors.", ko: "축제가 시작되자 섬들을 잇는 다리에 많은 관광객이 찾아왔어요.", mark: [[0, 3, "부사절"], [6, 9, "형용사절"]] }],
        diagram: { type: "table", head: ["때를 더하는 괄호", "다리를 꾸미는 괄호", "남은 뼈대"], rows: [["[When the festival began],", "[that connects the islands]", "the bridge attracted many visitors."]] }
      },
      {
        title: "괄호가 주어 자리를 채울 수도 있어요",
        desc: ["괄호를 쳤다면 그 덩어리가 어떤 자리에 있는지도 살펴봐요.", "whether로 시작한 명사절을 it으로 바꾸면 It remains unclear.가 돼요. ‘무엇이 불분명해요?’에 답하는 명사절 전체가 주어예요.", "‘새 규칙으로 쓰레기가 줄어들지는 아직 불분명해요’처럼 한국어에서도 ‘~할지’ 덩어리가 주어 자리에 올 수 있어요."],
        ex: [{ en: "Whether the new rule will reduce waste remains unclear.", ko: "새 규칙으로 쓰레기가 줄어들지는 아직 불분명해요.", mark: [[0, 6, "주어"], [7, 7, "동사"]] }],
        diagram: { type: "nest", s: "[Whether the new rule will reduce waste] remains unclear.", label: "명사절", role: "주어" }
      }
    ],
    practice: [
      { t: "span", k: "어떤 자원봉사자들인지 알려 주는 형용사절에 괄호를 쳐요.", s: "The volunteers who organized the fundraiser collected enough money for new books.", a: [2, 5], ex: "who organized the fundraiser가 어느 자원봉사자들인지 알려 줘요. collected부터는 큰 문장에서 그들이 한 일을 말해요." },
      { t: "tag", k: "밑줄 친 큰 문장의 세 덩어리에 꼬리표를 붙여요.", s: "The report on recent changes in the climate surprised many readers.", ask: [[0, 7, "주어"], [8, 8, "동사"], [9, 10, "목적어"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "The report부터 climate까지가 어떤 보고서인지 말해 주는 긴 주어예요. surprised는 동사이고 many readers는 놀란 사람들이에요." },
      { t: "mc", k: "큰 문장의 주어에서 중심이 되는 명사를 골라요.", q: "Although the wind was strong, the coach of the younger players led the group across the field.", o: ["coach", "players", "group", "field"], ex: "쉼표 뒤에서 led와 짝을 이루는 주어는 the coach of the younger players예요. 그 덩어리의 중심 명사는 coach예요." },
      { t: "sort", k: "밑줄 친 동사가 큰 문장의 주절에 속하는지, 앞 명사를 꾸미는 형용사절에 속하는지 골라요.", bins: ["주절", "형용사절"], items: [
        ["The guide who greeted us <u>explained</u> the rules.", "주절"],
        ["The guide who <u>greeted</u> us explained the rules.", "형용사절"],
        ["The mural that <u>covers</u> the wall attracts visitors.", "형용사절"],
        ["The mural that covers the wall <u>attracts</u> visitors.", "주절"],
        ["The note that Mina <u>left</u> answered our question.", "형용사절"],
        ["The note that Mina left <u>answered</u> our question.", "주절"]
      ], ex: "who나 that으로 시작하는 꾸밈말에 괄호를 쳐요. 괄호 밖 동사가 주절의 주어와 짝을 이루어요." },
      { t: "span", k: "큰 문장에서 주어 자리를 채우는 명사절에 괄호를 쳐요.", s: "Whether the school will change its schedule remains uncertain.", a: [0, 6], ex: "Whether부터 schedule까지가 ‘학교가 일정을 바꿀지’라는 긴 주어예요. remains는 그 주어의 동사예요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "The path that leads to the lake is steep.에서 큰 문장의 동사는 leads예요.", a: false, ex: "leads는 the path를 꾸미는 that절 안에 있어요. 큰 문장의 주어에 이어지는 동사는 is예요." }
    ],
    quiz: [
      { t: "mc", k: "큰 문장의 주어에서 중심이 되는 명사를 골라요.", q: "Even though the forecast predicted sunshine, the leader of the camp decided to cancel the outdoor activity.", o: ["leader", "forecast", "sunshine", "activity"], ex: "쉼표 뒤에서 결정을 내린 쪽은 the leader of the camp예요. 그 주어에서 중심 낱말은 leader예요." },
      { t: "mc", k: "큰 문장의 주어와 짝을 이루는 동사를 골라요.", q: "When the lights went out, the technician who had checked the cables noticed a loose connection.", o: ["noticed", "went out", "checked", "had checked"], ex: "when절과 who절에 괄호를 치면 ‘기술자가 … 알아차렸다’가 뼈대로 남아요. noticed가 그 동작을 말해 줘요." },
      { t: "mc", k: "큰 문장에서 일어난 일을 골라요.", q: "Because the trail that leads to the summit was icy, the team chose a safer route.", o: ["팀은 다른 길을 골랐어요.", "팀은 얼어 있는 길을 골랐어요.", "팀은 출발하기로 한 결정을 취소했어요.", "팀은 정상에 오른 뒤에 길을 찾았어요."], ex: "쉼표 뒤의 the team chose a safer route가 중심 내용이에요. 앞은 왜 그런 선택을 했는지 알려 줘요." },
      { t: "tag", k: "밑줄 친 큰 문장의 주어와 동사에 꼬리표를 붙여요.", s: "After the crowd left, the student who designed the poster thanked her helpers.", ask: [[4, 9, "주어"], [10, 10, "동사"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "감사 인사를 한 주어는 the student who designed the poster 전체예요. thanked가 그 주어의 동사예요." },
      { t: "tag", k: "밑줄 친 큰 문장의 주어와 동사에 꼬리표를 붙여요.", s: "While the repairs continued, the books on the top shelf remained dry.", ask: [[4, 9, "주어"], [10, 10, "동사"]], opts: ["주어", "동사", "보어", "수식어"], ex: "on the top shelf는 어느 책들인지 알려 줘요. 그 설명을 포함한 긴 주어 다음에 동사 remained가 나와요." },
      { t: "span", k: "물건을 버리는 이유를 보태는 문장 앞 부사절에 쉼표까지 괄호를 쳐요.", s: "Because the device no longer works, the staff will dispose of it safely.", a: [0, 5], ex: "Because부터 works까지가 기기를 버릴 이유를 담아요. 버리는 행동을 할 주어는 쉼표 뒤의 the staff예요." },
      { t: "span", k: "어떤 다리인지 알려 주는 형용사절에 괄호를 쳐요.", s: "The bridge that was built after the flood now carries more traffic than any other bridge in the area.", a: [2, 7], ex: "that was built after the flood가 ‘홍수 뒤에 지어진’ 다리를 가리켜요. now carries부터 그 다리에 관한 본말이 이어져요." },
      { t: "span", k: "라벨에 적힌 설명과 달랐던 것이 무엇인지 알려 주는 긴 주어에 괄호를 쳐요.", s: "What Mina found inside the box differed from what the label described.", a: [0, 5], ex: "What부터 box까지가 ‘미나가 상자에서 발견한 것’이라는 주어예요. 그 내용이 라벨에 적힌 설명과 달랐어요." },
      { t: "sort", k: "밑줄 친 덩어리가 큰 문장에서 맡은 역할을 골라요.", bins: ["주어", "동사", "목적어"], items: [
        ["Because it was late, <u>the team that lost the match</u> left early.", "주어"],
        ["After the guests arrived, the host <u>served</u> the meal.", "동사"],
        ["When the bell rang, Jisu grabbed <u>the bag beside her desk</u>.", "목적어"],
        ["<u>What the survey revealed</u> surprised the organizers.", "주어"],
        ["Although the instructions looked simple, Mina <u>read</u> them twice.", "동사"],
        ["Before the store closed, Tom bought <u>the lamp that Emma had recommended</u>.", "목적어"]
      ], ex: "먼저 문장의 중심 행동을 말하는 동사를 찾아요. 그 행동을 한 쪽은 주어이고, 그 행동이 직접 향한 대상은 목적어예요." },
      { t: "order", k: "The plan으로 시작해 뜻에 맞는 문장을 만들어요.", ko: "미나가 제안한 계획은 효과가 있었어요.", a: "The plan that Mina proposed worked.", ex: "that Mina proposed가 the plan을 꾸며요. 긴 주어가 끝난 뒤에 worked가 이어져요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "Hearing the alarm, the visitors near the exit left quickly.에서 큰 문장의 동사는 left예요.", a: true, ex: "Hearing부터 alarm까지는 앞에서 상황을 알려 줘요. 방문객들이 한 중심 행동을 말하는 동사는 left예요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "Whether the plan will work remains unclear.에서 whether부터 work까지를 빼도 큰 문장의 주어가 남아요.", a: false, ex: "whether부터 work까지가 큰 문장의 주어 전체예요. 그 덩어리를 빼면 remains unclear만 남아요." }
    ]
  },
  {
    id: "5-5", stage: 5, title: "강조와 도치", en: "Emphasis and Inversion", level: "고1", icon: "🔦",
    goal: "강조문에서 초점을 찾고 Never와 So 뒤에 오는 도치 어순을 알아볼 수 있어요.",
    cards: [
      {
        title: "It is ~ that으로 말을 비춰요",
        desc: ["누가 창문을 열었는지 물었을 때 ‘창문을 연 사람은 바로 톰이에요’ 하고 콕 집어 말할 수 있어요.", "영어에서는 It was와 that 사이에 Tom을 넣어 그 사람에게 조명을 비춰요.", "시간이나 장소를 강조할 때도 그 말을 같은 자리에 넣을 수 있어요."],
        ex: [
          { en: "It was Tom that opened the window.", ko: "창문을 연 사람은 바로 톰이었어요." },
          { en: "It was after lunch that Tom opened the window.", ko: "톰이 창문을 연 건 바로 점심을 먹은 뒤였어요." }
        ],
        diagram: { type: "table", head: ["틀의 앞부분", "조명을 받는 말", "이어지는 내용"], rows: [["It was", "Tom", "that opened the window."], ["It was", "after lunch", "that Tom opened the window."]] }
      },
      {
        title: "같은 It과 that, 어디를 읽을까요?",
        desc: ["5-1에서 배운 가주어 문장에서는 that 뒤를 통째로 읽으면 무엇이 놀라운지 알 수 있어요.", "강조문에서는 It was와 that 사이에 있는 말로 ‘누가?’나 ‘언제?’에 답할 수 있어요.", "예문에서 놀라운 사실은 Tom이 먼저 전화했다는 것이고, 먼저 전화한 사람은 바로 Tom이에요."],
        ex: [
          { en: "It was surprising that Tom called first.", ko: "톰이 먼저 전화했다는 점이 놀라웠어요.", mark: [[3, 6, "명사절"]] },
          { en: "It was Tom that called first.", ko: "먼저 전화한 사람은 바로 톰이었어요." }
        ],
        diagram: { type: "table", head: ["문장", "이렇게 물어봐요", "답이 되는 곳"], rows: [["It was surprising that Tom called first.", "무엇이 놀라워요?", "that Tom called first"], ["It was Tom that called first.", "누가 먼저 전화했어요?", "Tom"]] }
      },
      {
        title: "Never가 맨 앞으로 가면 자리도 바뀌어요",
        desc: ["‘이런 건 한 번도 본 적이 없어요’를 강조해서 Never로 시작할 수 있어요.", "이때 동사를 돕는 have가 주어 I 앞으로 나와요. 이렇게 평소와 다른 순서로 놓는 것을 도치라고 해요.", "물음표 없이 끝나며, ‘한 번도 본 적이 없다’는 사실을 강조해요."],
        ex: [
          { en: "I have never seen such a clear sky.", ko: "이렇게 맑은 하늘은 본 적이 없어요." },
          { en: "Never have I seen such a clear sky.", ko: "이렇게 맑은 하늘은 한 번도 본 적이 없어요." }
        ],
        diagram: { type: "table", head: ["평소 어순", "Never를 맨 앞에"], rows: [["I → have → never → seen", "Never → have → I → seen"]] }
      },
      {
        title: "앞에 보낼 말이 없으면 do가 도와줘요",
        desc: ["They never explained the change.에서 explained만으로는 Never 뒤에 나올 조동사가 없어요.", "이럴 때 과거에 맞는 did를 주어 앞으로 보내고 explained는 기본 모양 explain으로 바꿔요.", "한국어의 ‘한 번도’를 앞에 옮길 때는 이런 변화가 없지만 영어에서는 어순까지 확인해요."],
        ex: [{ en: "Never did they explain the change.", ko: "그들은 그 변경 사항을 단 한 번도 설명하지 않았어요." }],
        diagram: { type: "table", head: ["평소 어순", "Never를 맨 앞에"], rows: [["They → never → explained", "Never → did → they → explain"]] }
      },
      {
        title: "So do I는 ‘저도 그래요’",
        desc: ["‘저도 그래요’라고 할 때 앞사람이 한 말을 그대로 반복할 필요는 없어요.", "앞사람이 현재의 습관을 말했으면 So do I.처럼 말해요. 앞에 can이나 am이 있으면 그 말을 가져와 So can I.나 So am I.라고 해요.", "So 뒤에는 도와주는 말이 오고, 내 얘기라면 주어 I가 그다음에 와요."],
        ex: [
          { en: "I enjoy solving puzzles.", ko: "나는 퍼즐 푸는 걸 좋아해요." },
          { en: "So do I.", ko: "저도 그래요." }
        ],
        diagram: { type: "table", head: ["앞사람이 한 말", "나도 그렇다고 답해요"], rows: [["I enjoy solving puzzles.", "So do I."], ["I can solve this puzzle.", "So can I."], ["I am ready.", "So am I."], ["I enjoyed the workshop.", "So did I."]] }
      }
    ],
    practice: [
      { t: "span", k: "‘누가 계획을 바꿨어요?’에 답하는 강조된 말에 괄호를 쳐요.", s: "It was the team leader that changed the plan.", a: [2, 4], ex: "It was와 that 사이에 있는 the team leader가 계획을 바꾼 사람이에요." },
      { t: "tag", k: "도치된 문장에서 밑줄 친 주어와 목적어에 꼬리표를 붙여요.", s: "Never have we faced such a difficult choice.", ask: [[2, 2, "주어"], [4, 7, "목적어"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "have 뒤에 있어도 선택을 마주한 we가 주어예요. such a difficult choice가 마주한 대상이에요." },
      { t: "mc", k: "앞사람에게 ‘저도 할 수 있어요’라고 답하는 말을 골라요.", q: "I can swim across the pool.", o: ["So can I.", "So have I.", "So could I.", "So will I."], ex: "앞말의 can을 가져와 So can I.라고 하면 같은 능력이 있다고 답할 수 있어요." },
      { t: "span", k: "‘톰이 언제 소식을 들었어요?’에 답하는 강조된 말에 괄호를 쳐요.", s: "It was after the meeting that Tom heard the news.", a: [2, 4], ex: "It was와 that 사이의 after the meeting에 ‘회의가 끝난 뒤’라는 시간이 들어 있어요." },
      { t: "sort", k: "도치된 문장에서 밑줄 친 덩어리에 맞는 역할을 골라요.", bins: ["주어", "목적어"], items: [
        ["Never have <u>I</u> seen such a clear sky.", "주어"],
        ["Never have I seen <u>such a clear sky</u>.", "목적어"],
        ["Never did <u>they</u> announce the result.", "주어"],
        ["Never did they announce <u>the result</u>.", "목적어"],
        ["Never will <u>Mina</u> forget that morning.", "주어"],
        ["Never will Mina forget <u>that morning</u>.", "목적어"]
      ], ex: "도치가 되어도 동작을 한 사람이 주어예요. 무엇을 보거나 발표하거나 잊는지 알려 주는 덩어리는 목적어예요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "Never have I heard that song.에서 have가 I 앞에 있으니 상대에게 묻는 질문이에요.", a: false, ex: "Never를 앞에 놓아 have와 I의 순서가 바뀌었어요. 그 노래를 한 번도 들어 본 적이 없다는 진술이에요." }
    ],
    quiz: [
      { t: "mc", k: "‘미나가 톰에게 전화한 건 바로 정오였어요’라는 뜻으로 빈칸을 채워요.", q: "It was ___ that Mina called Tom.", o: ["at noon", "after lunch", "Mina herself", "Tom himself"], ex: "at noon을 It was와 that 사이에 두면 미나가 톰에게 전화한 시각인 ‘정오’를 강조해요." },
      { t: "mc", k: "Never로 시작하는 도치 어순에 맞게 빈칸을 채워요.", q: "Never ___ such a quiet street before.", o: ["have I seen", "I have seen", "did I have seen", "have seen I"], ex: "Never 뒤에는 have가 먼저 오고, 주어 I와 seen이 차례로 이어져요." },
      { t: "mc", k: "앞사람에게 ‘저도 그래요’라고 답하는 말을 골라요.", q: "I learn best by doing.", o: ["So do I.", "So did I.", "So am I.", "So have I."], ex: "앞사람이 현재의 평소 습관을 말했어요. learn에 맞는 do를 써서 So do I.라고 답해요." },
      { t: "tag", k: "Never로 시작한 문장에서 밑줄 친 두 덩어리에 꼬리표를 붙여요.", s: "Never did they explain the sudden change.", ask: [[2, 2, "주어"], [4, 6, "목적어"]], opts: ["주어", "동사", "목적어", "수식어"], ex: "did 뒤의 they가 설명을 하는 쪽이에요. the sudden change가 설명의 대상이에요." },
      { t: "tag", k: "Never로 시작한 문장에서 주어와 목적어에 꼬리표를 붙여요.", s: "Never had the town experienced such severe flooding.", ask: [[2, 3, "주어"], [5, 7, "목적어"]], opts: ["주어", "동사", "목적어", "보어"], ex: "had 뒤의 the town이 주어예요. 그 마을이 겪은 일은 such severe flooding이에요." },
      { t: "span", k: "‘미나가 무엇을 찾았어요?’에 답하는 강조된 말에 괄호를 쳐요.", s: "It was the missing key that Mina found under the bench.", a: [2, 4], ex: "It was와 that 사이의 the missing key에 강조가 놓여요." },
      { t: "span", k: "‘어디서 두 사람이 처음 만났어요?’에 답하는 강조된 말에 괄호를 쳐요.", s: "It was at the station that they first met.", a: [2, 4], ex: "at the station은 처음 만난 장소예요. It was와 that 사이에 넣어 그 장소를 강조해요." },
      { t: "span", k: "무엇이 놀라웠는지 알려 주는 that절에 괄호를 쳐요.", s: "It was surprising that Jisu solved the last problem so quickly.", a: [3, 10], ex: "놀라운 사실은 지수가 마지막 문제를 아주 빨리 풀었다는 것이에요. that부터 quickly까지가 그 내용을 담아요." },
      { t: "sort", k: "어순이 바뀌어도 밑줄 친 덩어리가 맡는 역할을 골라요.", bins: ["주어", "목적어"], items: [
        ["Never has <u>this team</u> lost a home game.", "주어"],
        ["Never has this team lost <u>a home game</u>.", "목적어"],
        ["Never did <u>the editor</u> accept that explanation.", "주어"],
        ["Never did the editor accept <u>that explanation</u>.", "목적어"],
        ["I am ready. So am <u>I</u>.", "주어"],
        ["Never had Jisu heard <u>such an unusual story</u>.", "목적어"]
      ], ex: "도치 문장의 주어는 has, did, am 같은 말 뒤에 올 수 있어요. 목적어는 무엇을 잃거나 받아들이거나 들었는지 알려 줘요." },
      { t: "order", k: "Never를 앞에 놓아 강조하는 문장을 만들어요.", ko: "이렇게 긴장한 적은 한 번도 없어요.", a: "Never have I felt this nervous.", ex: "Never가 맨 앞에 오면 have가 주어 I보다 먼저 와요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "It was Emma that spotted the error.에서 강조하는 말은 Emma예요.", a: true, ex: "It was와 that 사이에 Emma를 넣어 오류를 발견한 사람을 콕 집었어요." },
      { t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.", q: "I enjoyed the workshop.이라는 말에 So do I.라고 하면 ‘나도 그 워크숍이 재미있었어’라는 뜻이에요.", a: false, ex: "enjoyed가 과거이므로 did를 가져와요. So did I.라고 하면 같은 경험을 말할 수 있어요." }
    ]
  }
);
