window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "1-6", stage: 1, title: "부사", en: "Adverbs", level: "중1", icon: "🔍",
    goal: "부사를 찾고, 어떤 말에 뜻을 더하는지 설명할 수 있어요.",
    cards: [
      {
        title: "동작에 ‘어떻게?’를 더해요",
        desc: [
          "‘미나가 걸어요’에 ‘천천히’를 넣으면 걷는 모습이 더 잘 그려져요.",
          "영어에서도 walks(걸어요)에 slowly(천천히)를 붙여 같은 뜻을 만들어요.",
          "이렇게 동작이 어떤 모습인지 알려 주는 낱말이 부사예요."
        ],
        ex: [{ en: "Mina walks slowly.", ko: "미나는 천천히 걸어요.", mark: [[2, 2, "부사"]] }],
        diagram: { type: "pos", words: [["Mina", "명사"], ["walks", "동사"], ["slowly.", "부사"]] }
      },
      {
        title: "형용사의 뜻을 더 강하게 만들어요",
        desc: [
          "hot은 수프가 어떤 상태인지 알려 주는 형용사예요.",
          "very를 hot 앞에 놓으면 ‘뜨거워요’가 ‘아주 뜨거워요’로 바뀌어요.",
          "부사 very가 형용사 hot의 세기를 한 칸 올려 줘요."
        ],
        ex: [{ en: "The soup is very hot.", ko: "수프가 아주 뜨거워요.", mark: [[3, 3, "부사"], [4, 4, "형용사"]] }],
        diagram: { type: "pos", words: [["very", "부사"], ["hot", "형용사"]] }
      },
      {
        title: "부사가 다른 부사의 뜻도 더해요",
        desc: [
          "softly는 ‘작은 소리로’라는 뜻으로, Emma가 어떻게 말하는지 알려 줘요.",
          "quite softly는 ‘꽤 작은 소리로’예요. quite가 softly의 정도를 알려 줘요.",
          "한국어에서 ‘조용히’ 앞에 ‘꽤’를 붙이는 것과 비슷해요."
        ],
        ex: [{ en: "Emma speaks quite softly.", ko: "엠마는 꽤 작은 소리로 말해요.", mark: [[2, 2, "부사"], [3, 3, "부사"]] }],
        diagram: {
          type: "table", head: ["표현", "꾸밈을 받는 말", "뜻"],
          rows: [["very hot", "hot (형용사)", "아주 뜨거운"], ["quite softly", "softly (부사)", "꽤 작은 소리로"]]
        }
      },
      {
        title: "문장 전체에 한마디를 더해요",
        desc: [
          "‘다행히, 우리가 열쇠를 찾았어요’의 ‘다행히’는 열쇠를 찾은 일 전체에 대한 말이에요.",
          "영어의 luckily도 문장 전체에 ‘다행히’라는 말풍선을 붙여 줘요.",
          "maybe는 문장 전체에 ‘아마’라는 뜻을 더해요."
        ],
        ex: [
          { en: "Luckily, we found the key.", ko: "다행히 우리가 열쇠를 찾았어요.", mark: [[0, 0, "부사"]] },
          { en: "Maybe it is in the bag.", ko: "아마 그건 가방 안에 있을 거예요.", mark: [[0, 0, "부사"]] }
        ]
      },
      {
        title: "-ly가 보여도 하는 일을 살펴요",
        desc: [
          "slowly처럼 -ly로 끝나는 부사를 자주 만나요.",
          "friendly는 ‘친절한’이라는 뜻이에요. Jisu is friendly.에서 지수가 어떤 사람인지 설명하는 형용사예요.",
          "warmly는 ‘따뜻하게’라는 뜻이에요. Jisu smiles warmly.에서 어떻게 미소 짓는지 알려 주는 부사예요."
        ],
        ex: [
          { en: "Jisu is friendly.", ko: "지수는 친절해요.", mark: [[2, 2, "형용사"]] },
          { en: "Jisu smiles warmly.", ko: "지수는 따뜻하게 미소 지어요.", mark: [[2, 2, "부사"]] }
        ],
        diagram: { type: "pos", words: [["friendly", "형용사"], ["warmly", "부사"]] },
        tip: "낱말 끝만 보고 고르기 전에 그 말이 무엇을 설명하는지 찾아봐요."
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 말에 품사 꼬리표를 붙여요.", s: "Mina sings softly.",
        ask: [[1, 1, "동사"], [2, 2, "부사"]], opts: ["동사", "부사", "형용사", "명사"],
        ex: "sings는 ‘노래해요’라는 동작을 나타내요. softly는 어떻게 노래하는지 알려 줘요."
      },
      {
        t: "sort", k: "밑줄 친 말을 부사 상자와 형용사 상자에 넣어요.", bins: ["부사", "형용사"],
        items: [
          ["Tom walks <u>slowly</u>.", "부사"], ["The girl is <u>friendly</u>.", "형용사"],
          ["<u>Luckily</u>, the rain stopped.", "부사"], ["The room is <u>quiet</u>.", "형용사"],
          ["The tea is <u>too</u> hot.", "부사"], ["It is a <u>short</u> story.", "형용사"]
        ],
        ex: "slowly는 걷는 모습, luckily는 일 전체, too는 뜨거운 정도에 뜻을 더해요. friendly, quiet, short는 각각 사람, 방, 이야기의 특징을 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 부사가 직접 꾸미는 낱말을 골라요.", q: "The water is <u>too</u> cold.",
        o: ["cold", "water", "is cold", "the water"],
        ex: "too cold는 ‘너무 차가운’이라는 뜻이에요. too는 cold의 정도를 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 세 낱말에 품사 꼬리표를 붙여요.", s: "The bus moves very slowly.",
        ask: [[2, 2, "동사"], [3, 3, "부사"], [4, 4, "부사"]], opts: ["동사", "명사", "부사", "형용사"],
        ex: "moves는 버스가 움직인다는 동작을 나타내고 slowly는 움직이는 모습을 알려 줘요. very는 slowly의 정도를 더해요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "-ly로 끝나는 낱말은 모두 부사예요.", a: false,
        ex: "Emma is friendly.의 friendly는 엠마가 어떤 사람인지 설명하는 형용사예요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "그녀는 아주 친절해요.", a: "She is very kind.",
        ex: "She is 뒤에 어떤 사람인지 설명하는 kind를 놓아요. very를 kind 바로 앞에 놓으면 ‘아주 친절해요’가 돼요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 부사가 직접 꾸미는 낱말을 골라요.", q: "My brother smiles <u>happily</u>.",
        o: ["smiles", "brother", "My brother", "My brother smiles"],
        ex: "happily는 ‘즐겁게’라는 뜻으로, 어떤 모습으로 미소 짓는지 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 부사가 직접 꾸미는 낱말을 골라요.", q: "I ran <u>really</u> fast.",
        o: ["fast", "I ran", "ran fast", "I ran fast"],
        ex: "fast는 여기서 ‘빠르게’라는 뜻이에요. really를 붙이면 ‘정말 빠르게’가 돼요."
      },
      {
        t: "mc", k: "밑줄 친 부사의 뜻을 골라요.", q: "<u>Luckily</u>, the bus stopped.",
        o: ["운 좋게", "아주 빨리", "아주 천천히", "조금 늦게"],
        ex: "Luckily는 버스가 멈춘 일이 다행스러웠다는 말이에요."
      },
      {
        t: "tag", k: "밑줄 친 두 낱말에 품사 꼬리표를 붙여요.", s: "The cake smells really good.",
        ask: [[3, 3, "부사"], [4, 4, "형용사"]], opts: ["동사", "부사", "형용사", "명사"],
        ex: "good은 케이크의 냄새가 좋다는 뜻을 더해요. really는 good을 ‘정말 좋은’으로 꾸며요."
      },
      {
        t: "tag", k: "밑줄 친 두 낱말에 품사 꼬리표를 붙여요.", s: "Maybe she is busy.",
        ask: [[0, 0, "부사"], [3, 3, "형용사"]], opts: ["형용사", "부사", "동사", "대명사"],
        ex: "Maybe는 ‘아마’라는 뜻을 문장 전체에 더해요. busy는 그 사람이 바쁘다고 설명해요."
      },
      {
        t: "tag", k: "밑줄 친 두 낱말에 품사 꼬리표를 붙여요.", s: "Tom answered quickly.",
        ask: [[1, 1, "동사"], [2, 2, "부사"]], opts: ["명사", "동사", "형용사", "부사"],
        ex: "answered는 ‘대답했어요’라는 동작이에요. quickly는 ‘빨리’라는 뜻으로 그 동작을 꾸며요."
      },
      {
        t: "sort", k: "밑줄 친 말을 부사 상자와 형용사 상자에 넣어요.", bins: ["형용사", "부사"],
        items: [
          ["a <u>bright</u> room", "형용사"], ["<u>Maybe</u> they are at home.", "부사"],
          ["<u>very</u> sweet", "부사"], ["It is a <u>friendly</u> dog.", "형용사"],
          ["We walked <u>quickly</u>.", "부사"], ["The dog looks <u>small</u>.", "형용사"]
        ],
        ex: "bright, friendly, small은 방이나 개의 특징을 알려 줘요. Maybe, very, quickly는 각각 문장 전체, 형용사, 동사를 꾸며요."
      },
      {
        t: "tag", k: "밑줄 친 두 낱말에 품사 꼬리표를 붙여요.", s: "Emma reads quite slowly.",
        ask: [[2, 2, "부사"], [3, 3, "부사"]], opts: ["명사", "동사", "부사", "형용사"],
        ex: "slowly는 ‘천천히’ 읽는다는 뜻이에요. quite는 ‘꽤’라는 뜻으로 slowly를 꾸며요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "It is very dark.에서 very는 dark가 나타내는 어두운 정도를 알려 줘요.", a: true,
        ex: "dark는 ‘어두운’이라는 형용사예요. 앞에 very를 붙이면 ‘아주 어두운’이라는 뜻이 돼요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "A friendly cat sat here.에서 friendly는 어떻게 앉았는지 알려 주는 부사예요.", a: false,
        ex: "friendly는 cat 앞에서 어떤 고양이인지 알려 주는 형용사예요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "저 책은 너무 무거워요.", a: "That book is too heavy.",
        ex: "heavy는 책의 상태를 알려 줘요. too를 바로 앞에 놓아서 ‘너무 무거운’이라는 뜻을 만들어요."
      },
      {
        t: "sort", k: "밑줄 친 말의 품사에 맞는 상자를 골라요.", bins: ["동사", "형용사", "부사"],
        items: [
          ["Birds <u>sing</u>.", "동사"], ["Tom speaks <u>softly</u>.", "부사"],
          ["a <u>clean</u> cup", "형용사"], ["She <u>opened</u> the window.", "동사"],
          ["The apple is <u>sweet</u>.", "형용사"], ["It is <u>really</u> cold.", "부사"]
        ],
        ex: "sing과 opened는 동작, clean과 sweet는 사물의 특징을 나타내요. softly는 말하는 모습, really는 추운 정도를 더해요."
      }
    ]
  },
  {
    id: "1-7", stage: 1, title: "전치사", en: "Prepositions", level: "중1", icon: "📍",
    goal: "전치사를 찾고 뒤에 오는 명사와 함께 한 덩어리로 읽을 수 있어요.",
    cards: [
      {
        title: "작은 말이 위치를 알려 줘요",
        desc: [
          "공이 어디 있는지 말할 때 상자를 기준점으로 삼아 봐요.",
          "상자 안이면 in the box, 상자 위에 닿아 있으면 on the box, 상자 아래면 under the box예요.",
          "in, on, under처럼 기준이 되는 말 앞에 놓여 두 대상의 관계를 알려 주는 낱말이 전치사예요."
        ],
        ex: [{ en: "The ball is under the box.", ko: "공은 상자 아래에 있어요.", mark: [[3, 3, "전치사"]] }],
        diagram: {
          type: "table", head: ["전치사", "덩어리", "장소"],
          rows: [["in", "in the box", "상자 안에"], ["on", "on the box", "상자 위에"], ["under", "under the box", "상자 아래에"]]
        }
      },
      {
        title: "전치사와 명사를 한 칸에 넣어요",
        desc: [
          "on은 뒤의 the small desk와 함께 ‘작은 책상 위에’라는 장소를 알려 줘요.",
          "on에서 출발해서 기준이 되는 명사 desk까지 한 덩어리로 읽어요.",
          "the와 small도 desk와 함께 그 기차 칸에 들어가요."
        ],
        ex: [{ en: "The key is on the small desk.", ko: "열쇠는 작은 책상 위에 있어요.", mark: [[3, 3, "전치사"], [6, 6, "명사"]] }],
        diagram: { type: "pos", words: [["on", "전치사"], ["the", "관사"], ["small", "형용사"], ["desk", "명사"]] }
      },
      {
        title: "때를 알려 주는 전치사도 있어요",
        desc: [
          "at noon은 ‘정오에’, after lunch는 ‘점심 식사 후에’라는 뜻이에요.",
          "장소 덩어리가 ‘어디에?’에 답한다면 이 덩어리들은 ‘언제?’에 답해요."
        ],
        ex: [
          { en: "We met at noon.", ko: "우리는 정오에 만났어요.", mark: [[2, 2, "전치사"]] },
          { en: "We walked after lunch.", ko: "우리는 점심을 먹고 나서 걸었어요.", mark: [[2, 2, "전치사"]] }
        ],
        diagram: {
          type: "table", head: ["질문", "영어 덩어리", "한국어 뜻"],
          rows: [["어디에서?", "at school", "학교에서"], ["언제?", "at noon", "정오에"], ["언제?", "after lunch", "점심 식사 후에"]]
        }
      },
      {
        title: "어디로 가는지, 누구와 함께인지",
        desc: [
          "to the park는 ‘공원으로’라는 뜻으로, 어디로 가는지 알려 줘요.",
          "with Jisu는 ‘지수와 함께’라는 뜻으로, 누구와 함께인지 알려 줘요.",
          "명사 대신 us 같은 대명사도 올 수 있어요. with us는 ‘우리와 함께’예요."
        ],
        ex: [
          { en: "Tom ran to the park.", ko: "톰은 공원으로 뛰어갔어요.", mark: [[2, 2, "전치사"]] },
          { en: "Jisu walked with us.", ko: "지수는 우리와 함께 걸었어요.", mark: [[2, 2, "전치사"], [3, 3, "대명사"]] }
        ],
        diagram: { type: "pos", words: [["with", "전치사"], ["us", "대명사"]] }
      },
      {
        title: "영어는 전치사부터 읽어요",
        desc: [
          "한국어에서는 ‘친구와’처럼 ‘와’가 친구 뒤에 와요.",
          "영어에서는 with a friend처럼 with가 친구를 뜻하는 말 앞에 와요.",
          "전치사가 보이면 뒤에 나오는 기준점까지 함께 읽어요."
        ],
        ex: [{ en: "I went with a friend.", ko: "나는 친구 한 명과 함께 갔어요.", mark: [[2, 2, "전치사"], [4, 4, "명사"]] }]
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "The ball rolled under the sofa.",
        ask: [[2, 2, "동사"], [3, 3, "전치사"], [5, 5, "명사"]], opts: ["동사", "전치사", "명사", "형용사"],
        ex: "rolled는 공이 굴렀다는 동작을 나타내요. under는 기준이 되는 명사 sofa와 함께 공이 어디로 굴렀는지 알려 줘요."
      },
      {
        t: "span", k: "‘책상 위에’ 덩어리의 첫 낱말과 끝 낱말을 눌러요.", s: "Mina put her book on the desk.", a: [4, 6],
        ex: "on부터 desk까지가 ‘책상 위에’예요. the도 desk와 같은 덩어리에 들어가요."
      },
      {
        t: "sort", k: "밑줄 친 말을 전치사 상자와 명사 상자에 넣어요.", bins: ["전치사", "명사"],
        items: [
          ["<u>in</u> the bag", "전치사"], ["under the <u>bed</u>", "명사"],
          ["<u>at</u> noon", "전치사"], ["after <u>lunch</u>", "명사"],
          ["<u>to</u> the shop", "전치사"], ["with <u>Mina</u>", "명사"]
        ],
        ex: "in, at, to는 뒤에 기준이 되는 말을 데려오는 전치사예요. bed와 lunch는 사물과 식사의 이름이고 Mina는 사람의 이름이에요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리에서 전치사를 골라요.", q: "We waited <u>at the bus stop</u>.",
        o: ["at", "the", "bus", "stop"],
        ex: "at the bus stop은 ‘버스 정류장에서’라는 뜻이에요. 장소를 이어 주는 전치사 at이 덩어리 맨 앞에 있어요."
      },
      {
        t: "span", k: "‘경기가 끝난 뒤에’ 덩어리의 첫 낱말과 끝 낱말을 눌러요.", s: "We ate lunch after the game.", a: [3, 5],
        ex: "after에 the game을 붙이면 ‘경기가 끝난 뒤에’라는 시간 덩어리가 돼요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "with me에서 전치사 with 뒤에 대명사 me가 왔어요.", a: true,
        ex: "with me는 ‘나와 함께’예요. 기준이 되는 자리에 me 같은 대명사도 올 수 있어요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 낱말의 품사를 골라요.", q: "We live <u>in</u> Seoul.",
        o: ["전치사", "접속사", "감탄사", "대명사"],
        ex: "in은 장소를 나타내는 전치사예요. Seoul과 함께 ‘서울에’라는 덩어리를 만들어요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리의 뜻을 골라요.", q: "We ran <u>to the gate</u>.",
        o: ["문까지", "문 아래에서", "문 바로 위에서", "문 뒤에 숨어서"],
        ex: "여기서 to는 어디까지 움직였는지 알려 줘요. the gate를 붙이면 ‘문까지’라는 뜻이 돼요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 답하는 질문을 골라요.", q: "We eat <u>at noon</u>.",
        o: ["언제?", "어디로?", "어떻게?", "무엇을?"],
        ex: "at noon은 ‘정오에’라는 뜻으로 우리가 언제 먹는지 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Emma sat beside the window.",
        ask: [[2, 2, "전치사"], [4, 4, "명사"]], opts: ["명사", "동사", "전치사", "형용사"],
        ex: "beside는 ‘~ 옆에’라는 뜻의 전치사예요. 어디 옆인지 알려 주는 명사가 window예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Tom came with her.",
        ask: [[2, 2, "전치사"], [3, 3, "대명사"]], opts: ["대명사", "전치사", "접속사", "감탄사"],
        ex: "with는 ‘~와 함께’라는 전치사예요. 이 문장에서 her는 톰과 함께 온 사람을 가리켜요."
      },
      {
        t: "span", k: "‘초록 상자 안에’ 덩어리의 첫 낱말과 끝 낱말을 눌러요.", s: "The socks are in the green box.", a: [3, 6],
        ex: "전치사 in에서 명사 box까지 함께 읽어요. the와 green도 box 앞에서 한 덩어리에 들어가요."
      },
      {
        t: "span", k: "‘아침 식사 전에’ 덩어리의 첫 낱말과 끝 낱말을 눌러요.", s: "I drink water before breakfast.", a: [3, 4],
        ex: "before(전에)에 breakfast(아침 식사)를 붙이면 ‘언제?’에 답하는 덩어리가 돼요."
      },
      {
        t: "span", k: "‘문 옆에’ 덩어리의 첫 낱말과 끝 낱말을 눌러요.", s: "Emma left her bag by the door after lunch.", a: [4, 6],
        ex: "by the door가 가방을 놓은 장소를 알려 줘요. after lunch는 그 일을 한 때를 나타내는 별도의 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 말의 품사에 맞는 상자를 골라요.", bins: ["전치사", "명사", "대명사"],
        items: [
          ["<u>under</u> the tree", "전치사"], ["at the <u>park</u>", "명사"],
          ["with <u>them</u>", "대명사"], ["<u>after</u> school", "전치사"],
          ["on the <u>wall</u>", "명사"], ["for <u>us</u>", "대명사"]
        ],
        ex: "under와 after는 전치사이고 park와 wall은 장소와 물건의 이름이에요. them과 us는 이름 대신 사람들을 가리켜요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "Jisu came with Tom.에서 with Tom은 지수가 누구와 함께 왔는지 알려 줘요.", a: true,
        ex: "with는 ‘~와 함께’예요. Tom과 묶어서 ‘톰과 함께’라고 읽어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "behind the tall tree에서 전치사는 tree예요.", a: false,
        ex: "behind가 ‘~ 뒤에’라는 전치사예요. tree는 기준이 되는 나무를 뜻하는 명사예요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "미나는 그 공원 근처에 살아요.", a: "Mina lives near the park.",
        ex: "영어에서는 ‘~ 근처에’를 뜻하는 near를 기준이 되는 말 the park 앞에 놓아요."
      }
    ]
  },
  {
    id: "1-8", stage: 1, title: "접속사", en: "Conjunctions", level: "중1", icon: "🔗",
    goal: "낱말이나 문장을 잇는 말을 찾고, 두 부분이 어떻게 이어지는지 말할 수 있어요.",
    cards: [
      {
        title: "and는 두 부분을 이어 줘요",
        desc: [
          "접속사는 두 기차 칸 사이를 이어 주는 연결 고리예요.",
          "bread and milk에서는 and가 두 낱말을 이어 ‘빵과 우유’라는 뜻을 만들어요.",
          "‘미나는 노래하고, 톰은 춤춰요’처럼 각각 누가 무엇을 하는지 말하는 두 부분도 이어 줘요."
        ],
        ex: [
          { en: "I bought bread and milk.", ko: "나는 빵과 우유를 샀어요.", mark: [[3, 3, "접속사"]] },
          { en: "Mina sings, and Tom dances.", ko: "미나는 노래하고, 톰은 춤춰요.", mark: [[2, 2, "접속사"]] }
        ],
        diagram: { type: "pos", words: [["bread", "명사"], ["and", "접속사"], ["milk", "명사"]] }
      },
      {
        title: "but은 ‘하지만’, or는 ‘또는’이에요",
        desc: [
          "가방이 낡았지만 아직 튼튼할 수 있어요. but으로 이처럼 서로 대비되는 두 모습을 이어요.",
          "차와 우유 중 하나를 고를 때는 tea or milk라고 해요.",
          "and는 둘을 함께 말할 때, or는 이렇게 선택지를 보여 줄 때 써요."
        ],
        ex: [
          { en: "The bag is old but strong.", ko: "그 가방은 낡았지만 튼튼해요.", mark: [[4, 4, "접속사"]] },
          { en: "Would you like tea or milk?", ko: "차를 드실래요, 우유를 드실래요?", mark: [[4, 4, "접속사"]] }
        ],
        diagram: {
          type: "table", head: ["영어 표현", "잇는 말", "이어지는 뜻"],
          rows: [["tea and milk", "and", "차와 우유 둘 다"], ["old but strong", "but", "낡았지만 튼튼한"], ["tea or milk", "or", "차 또는 우유"]]
        }
      },
      {
        title: "so는 ‘그래서’예요",
        desc: [
          "날씨가 추웠어요. 그래서 창문을 닫았어요. 뒤에 한 일이 앞 상황에서 나온 결과예요.",
          "영어로 두 말을 이을 때 결과 앞에 so를 놓아요.",
          "so 양쪽을 읽고 ‘무슨 일이 있어서, 그다음에 어떻게 했지?’ 하고 생각해 봐요."
        ],
        ex: [{ en: "It was cold, so I closed the window.", ko: "날씨가 추웠어요. 그래서 나는 창문을 닫았어요." }],
        diagram: {
          type: "table", head: ["먼저 있었던 일", "잇는 말", "결과"],
          rows: [["It was cold,", "so (그래서)", "I closed the window."]]
        }
      },
      {
        title: "when은 때, because는 이유를 알려 줘요",
        desc: [
          "when I got home은 ‘내가 집에 왔을 때’예요. 뒤의 내용이 ‘언제?’라는 질문에 답해요.",
          "because I was tired는 ‘내가 피곤했기 때문에’예요. 뒤의 내용이 ‘왜?’라는 질문에 답해요.",
          "when이나 because부터 뒤의 작은 이야기까지 함께 읽어요."
        ],
        ex: [
          { en: "I called Tom when I got home.", ko: "나는 집에 왔을 때 톰에게 전화했어요." },
          { en: "I sat down because I was tired.", ko: "나는 피곤해서 앉았어요." }
        ],
        diagram: {
          type: "table", head: ["질문", "영어 덩어리", "뜻"],
          rows: [["언제?", "when I got home", "내가 집에 왔을 때"], ["왜?", "because I was tired", "내가 피곤했기 때문에"]]
        }
      },
      {
        title: "if는 ‘만약 ~라면’이에요",
        desc: [
          "‘비가 오면 집에 있을 거예요’에서 ‘비가 오면’은 집에 있을 조건이에요.",
          "영어에서는 ‘만약’의 뜻으로 if를 써요. if it rains는 ‘만약 비가 오면’이에요.",
          "if로 시작하는 덩어리가 문장 맨 앞에 올 때는 보통 쉼표로 다음 부분과 나눠요."
        ],
        ex: [{ en: "If it rains, we will stay home.", ko: "만약 비가 오면 우리는 집에 있을 거예요." }]
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Mina and Jisu sing.",
        ask: [[0, 0, "명사"], [1, 1, "접속사"], [2, 2, "명사"], [3, 3, "동사"]], opts: ["동사", "명사", "형용사", "접속사"],
        ex: "Mina와 Jisu는 사람 이름이라 명사예요. and는 두 이름을 잇는 접속사이고 sing은 두 사람이 하는 동작을 나타내요."
      },
      {
        t: "sort", k: "밑줄 친 말을 알맞은 품사 상자에 넣어요.", bins: ["접속사", "명사", "동사"],
        items: [
          ["tea <u>or</u> milk", "접속사"], ["bread and <u>butter</u>", "명사"],
          ["I <u>sing</u> and dance.", "동사"], ["small <u>but</u> loud", "접속사"],
          ["a pen or a <u>pencil</u>", "명사"], ["Cut and <u>wash</u> the carrots.", "동사"]
        ],
        ex: "or와 but은 앞뒤 말을 이어요. butter와 pencil은 사물의 이름이고 sing과 wash는 동작을 나타내요."
      },
      {
        t: "mc", k: "두 가지 중 하나를 고르라는 뜻이 되도록 빈칸을 채워요.", q: "You can have juice ___ water.",
        o: ["or", "and", "but", "because"],
        ex: "or가 들어가면 ‘주스 또는 물을 마셔도 돼요’라는 뜻이에요. and는 둘 다 마셔도 된다는 뜻이에요."
      },
      {
        t: "span", k: "because부터 ‘왜?’에 답하는 덩어리의 끝까지 골라요.", s: "We stopped because it was dark.", a: [2, 5],
        ex: "because it was dark가 ‘어두웠기 때문에’라는 뜻으로 우리가 멈춘 이유를 알려 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "It was late, so we went home.에서 집에 간 것이 앞 상황의 결과예요.", a: true,
        ex: "so가 ‘그래서’라는 뜻이라 뒤에 결과가 와요. 시간이 늦어서 우리는 집에 갔어요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "컵을 씻고 나서 말려요.", a: "Wash and dry the cups.",
        ex: "먼저 하는 동작 wash(씻어요)와 이어서 하는 동작 dry(말려요)를 and로 이어요. 두 동작 모두 the cups에 해요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "한국어 뜻에 맞게 빈칸을 채워요.", q: "I have a pen ___ a pencil. (펜과 연필이 둘 다 있어요.)",
        o: ["and", "but", "when", "because"],
        ex: "and는 두 낱말을 ‘~와 ~’로 이어요. a pen과 a pencil을 모두 가지고 있다는 뜻이에요."
      },
      {
        t: "mc", k: "‘하지만’이라는 뜻을 넣어 두 사람의 취향을 대비해요.", q: "I like dogs, ___ Tom likes cats.",
        o: ["but", "and", "when", "because"],
        ex: "but이 ‘하지만’이라는 뜻으로 두 취향의 차이를 보여 줘요. 나는 개를 좋아하지만 톰은 고양이를 좋아해요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 것을 골라요.", q: "I will stay home <u>if it rains</u>.",
        o: ["조건", "시간대", "일의 결과", "이미 일어난 일"],
        ex: "‘만약 비가 오면’이라는 뜻이에요. 어떤 경우에 집에 있을지 조건을 알려 줘요."
      },
      {
        t: "mc", k: "so 뒤에 나온 내용이 앞일과 어떻게 이어지는지 골라요.", q: "It was hot, so <u>we opened the windows</u>.",
        o: ["결과예요.", "조건이에요.", "때를 말해요.", "앞일의 이유예요."],
        ex: "더웠어요. 그래서 창문을 열었어요. 창문을 연 일이 앞 상황의 결과예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Emma likes apples but hates pears.",
        ask: [[1, 1, "동사"], [3, 3, "접속사"], [4, 4, "동사"]], opts: ["명사", "접속사", "부사", "동사"],
        ex: "likes와 hates는 좋아하는 마음과 싫어하는 마음을 나타내는 동사예요. but이 서로 다른 두 마음을 이어 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "We can walk or take the bus.",
        ask: [[2, 2, "동사"], [3, 3, "접속사"], [4, 4, "동사"]], opts: ["접속사", "형용사", "동사", "명사"],
        ex: "walk는 걷는 동작, take는 여기서 버스를 타는 동작을 나타내요. or는 두 가지 방법을 선택지로 이어 줘요."
      },
      {
        t: "span", k: "when부터 ‘언제?’에 답하는 덩어리의 끝까지 골라요.", s: "I called Mina when I got home.", a: [3, 6],
        ex: "when I got home이 ‘내가 집에 왔을 때’라는 뜻으로 전화한 때를 알려 줘요."
      },
      {
        t: "span", k: "if로 시작하는 조건 덩어리의 첫 낱말과 끝 낱말을 눌러요.", s: "If the bus is late, we can walk.", a: [0, 4],
        ex: "‘만약 버스가 늦으면’에 해당하는 말은 If the bus is late예요. we can walk는 그럴 때 우리가 할 수 있는 일이에요."
      },
      {
        t: "sort", k: "밑줄 친 말을 알맞은 품사 상자에 넣어요.", bins: ["접속사", "형용사", "부사"],
        items: [
          ["Mina <u>and</u> Tom", "접속사"], ["The room is <u>warm</u>.", "형용사"],
          ["She smiled <u>happily</u>.", "부사"], ["a small <u>but</u> strong dog", "접속사"],
          ["a <u>new</u> hat", "형용사"], ["The soup is <u>very</u> hot.", "부사"]
        ],
        ex: "and와 but은 앞뒤 말을 잇고 warm과 new는 특징을 설명해요. happily는 웃는 모습, very는 뜨거운 정도를 알려 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "Mina stayed home because she was sick.에서 because 뒤에는 미나가 집에 있었던 이유가 나와요.", a: true,
        ex: "because she was sick은 ‘미나가 아팠기 때문에’예요. 왜 집에 있었는지 알려 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "You can sit here or there.에서 or는 두 곳에 다 앉으라는 뜻이에요.", a: false,
        ex: "here or there는 ‘여기 또는 저기’예요. or는 앉을 곳을 둘 중에 고를 수 있게 해 줘요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "사과를 자르고 나서 그 사과를 먹어요.", a: "Cut the apple and eat it.",
        ex: "먼저 사과를 자르는 말 Cut the apple을 써요. and로 이어서 다음 동작 eat it을 붙여요."
      }
    ]
  },
  {
    id: "1-9", stage: 1, title: "관사와 감탄사", en: "Articles & Interjections", level: "중1", icon: "💬",
    goal: "a·an·the가 하는 일을 알고, 놀라거나 아플 때 쓰는 감탄사를 찾을 수 있어요.",
    cards: [
      {
        title: "a와 an은 ‘한 개’를 소개해요",
        desc: [
          "새 한 마리나 사과 한 개처럼 하나씩 셀 수 있는 것을 생각해 봐요.",
          "어느 것인지 아직 콕 집지 않고 하나를 말할 때 영어에서는 그 명사 앞에 a나 an을 써요.",
          "a bird는 ‘새 한 마리’, an apple은 ‘사과 한 개’예요. 이렇게 명사 앞에 붙는 a, an, the를 관사라고 해요."
        ],
        tip: "8품사로 나눌 때 관사는 따로 품사가 되지 않고 형용사에 들어가요. 명사 앞에서 명사를 꾸미기 때문이에요.",
        ex: [
          { en: "I saw a bird.", ko: "나는 새 한 마리를 봤어요.", mark: [[2, 2, "관사"], [3, 3, "명사"]] },
          { en: "I want an apple.", ko: "나는 사과 한 개를 원해요.", mark: [[2, 2, "관사"], [3, 3, "명사"]] }
        ],
        diagram: { type: "pos", words: [["a", "관사"], ["bird", "명사"], ["an", "관사"], ["apple", "명사"]] }
      },
      {
        title: "a와 an은 다음 낱말의 첫소리로 골라요",
        desc: [
          "a와 an을 고를 때는 바로 뒤 낱말을 소리 내어 읽어 봐요.",
          "dog처럼 자음 소리로 시작하면 a, egg처럼 모음 소리로 시작하면 an이에요.",
          "hour는 h 소리가 나지 않아서 an hour예요. uniform은 ‘유’의 첫 자음 소리로 시작해서 a uniform이에요."
        ],
        ex: [
          { en: "We waited an hour.", ko: "우리는 한 시간 기다렸어요.", mark: [[2, 2, "관사"]] },
          { en: "She wears a uniform.", ko: "그녀는 교복을 입어요.", mark: [[2, 2, "관사"]] }
        ],
        diagram: {
          type: "table", head: ["첫소리", "관사", "예"],
          rows: [["자음 소리", "a", "a dog, a uniform"], ["모음 소리", "an", "an egg, an hour"]]
        },
        tip: "red apple 앞에서는 red의 첫소리를 들어요. 그래서 a red apple이에요."
      },
      {
        title: "the는 서로 아는 것을 콕 집어요",
        desc: [
          "한국어에서 처음에는 ‘고양이 한 마리’, 같은 고양이를 다시 말할 때는 ‘그 고양이’라고 할 수 있어요.",
          "영어로 고양이 한 마리를 처음 소개할 때 a cat이라고 해요. 듣는 사람이 어느 고양이인지 알게 되면 the cat으로 가리켜요.",
          "같이 보고 있는 문처럼 말하기 전부터 서로 어느 것인지 알아도 the를 써요."
        ],
        ex: [
          { en: "I saw a cat. The cat was wet.", ko: "나는 고양이 한 마리를 봤어요. 그 고양이는 젖어 있었어요.", mark: [[2, 2, "관사"], [4, 4, "관사"]] },
          { en: "Close the door, please.", ko: "그 문을 닫아 주세요.", mark: [[1, 1, "관사"]] }
        ],
        diagram: {
          type: "table", head: ["언제?", "영어 표현", "뜻"],
          rows: [["한 마리를 소개할 때", "a cat", "고양이 한 마리"], ["같은 고양이를 다시 가리킬 때", "the cat", "그 고양이"]]
        }
      },
      {
        title: "감탄사는 마음이 튀어나온 한마디예요",
        desc: [
          "멋진 그림을 보고 ‘와!’ 하는 것처럼 영어에도 느낌을 바로 나타내는 짧은 말이 있어요.",
          "이런 낱말을 감탄사라고 해요. 감탄할 때는 Wow!, 아플 때는 Ouch!라고 할 수 있어요.",
          "뒤에 문장을 이어 말할 때는 Wow,처럼 쉼표로 잠깐 쉬어 갈 수 있어요."
        ],
        ex: [
          { en: "Wow, that is beautiful!", ko: "와, 저거 정말 예뻐요!", mark: [[0, 0, "감탄사"]] },
          { en: "Ouch! My knee hurts.", ko: "아야! 무릎이 아파요.", mark: [[0, 0, "감탄사"]] }
        ],
        diagram: {
          type: "table", head: ["영어", "한국어로는", "어떤 순간?"],
          rows: [["Wow!", "와!", "멋진 것을 봤을 때"], ["Ouch!", "아야!", "아플 때"], ["Oh!", "아!", "갑자기 깨달았을 때"]]
        }
      },
      {
        title: "한 문장에 두 이름표가 보여요",
        desc: [
          "Wow는 열쇠를 찾아서 놀랍거나 기쁜 느낌을 바로 들려줘요. 감탄사예요.",
          "a는 key와 한 칸에 타서 ‘열쇠 하나’라는 뜻을 만들어요. 관사예요.",
          "소리 내어 읽으며 느낌을 나타내는 말과 사물 이름 앞에 붙는 말을 찾아봐요."
        ],
        ex: [{ en: "Wow, you found a key!", ko: "와, 네가 열쇠 하나를 찾았구나!", mark: [[0, 0, "감탄사"], [3, 3, "관사"]] }],
        diagram: { type: "pos", words: [["Wow,", "감탄사"], ["you", "대명사"], ["found", "동사"], ["a", "관사"], ["key!", "명사"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 세 낱말에 품사 꼬리표를 붙여요.", s: "Wow, I see an owl!",
        ask: [[0, 0, "감탄사"], [3, 3, "관사"], [4, 4, "명사"]], opts: ["명사", "동사", "감탄사", "관사"],
        ex: "Wow는 놀라움을 나타내요. an은 명사 owl 앞에 붙어서 ‘올빼미 한 마리’라는 뜻을 만들어요."
      },
      {
        t: "sort", k: "밑줄 친 말을 관사 상자와 감탄사 상자에 넣어요.", bins: ["관사", "감탄사"],
        items: [
          ["<u>An</u> egg fell.", "관사"], ["<u>Ouch</u>! My hand hurts.", "감탄사"],
          ["It is <u>a</u> spoon.", "관사"], ["<u>Wow</u>, that is tall!", "감탄사"],
          ["Open <u>the</u> box.", "관사"], ["<u>Oh</u>, I forgot my bag!", "감탄사"]
        ],
        ex: "an, a, the는 명사 앞에 붙는 관사예요. Ouch, Wow, Oh는 아픔이나 놀라움, 깨달음 같은 느낌을 드러내요."
      },
      {
        t: "mc", k: "관사가 바로 뒤 낱말의 첫소리와 어울리는 표현을 골라요.", q: "a 또는 an이 알맞게 쓰인 표현은 무엇인가요?",
        o: ["a hat", "a egg", "an bike", "a orange"],
        ex: "hat은 자음 소리로 시작해서 a hat이에요. egg와 orange는 모음 소리로 시작하고 bike는 자음 소리로 시작해요."
      },
      {
        t: "tag", k: "밑줄 친 세 낱말에 품사 꼬리표를 붙여요.", s: "Oh, the door is open.",
        ask: [[0, 0, "감탄사"], [1, 1, "관사"], [2, 2, "명사"]], opts: ["형용사", "명사", "관사", "감탄사"],
        ex: "Oh는 문이 열려 있다는 걸 깨달은 느낌을 나타내요. the는 명사 door 앞에서 어느 문인지 콕 집는 관사예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "hour는 자음 글자 h로 시작하므로 a hour가 맞아요.", a: false,
        ex: "hour를 읽을 때 h 소리가 나지 않아요. 모음 소리로 시작하므로 an hour라고 해요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "나는 사과 한 개를 먹었어요.", a: "I ate an apple.",
        ex: "I ate 뒤에 먹은 것을 놓아요. apple은 모음 소리로 시작해서 an을 앞에 붙여요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "관사가 바로 뒤 낱말의 첫소리와 어울리는 표현을 골라요.", q: "a 또는 an이 알맞게 쓰인 표현은 무엇인가요?",
        o: ["an egg", "an banana", "a orange", "a umbrella"],
        ex: "egg는 모음 소리로 시작해서 an egg예요. banana 앞에는 a, orange와 umbrella 앞에는 an이 와요."
      },
      {
        t: "mc", k: "a나 an이 알맞게 쓰인 표현을 골라요.", q: "글자가 아니라 첫소리를 듣는다고 생각해 봐요.",
        o: ["an hour", "a apple", "an pencil", "an uniform"],
        ex: "hour는 h 소리 없이 모음 소리로 시작해서 an hour예요. uniform은 ‘유’의 첫 자음 소리로 시작해서 a uniform이에요."
      },
      {
        t: "mc", k: "밑줄 친 말이 무엇을 가리키는지 골라요.", q: "I found a key. <u>The key</u> was old.",
        o: ["앞의 열쇠", "다른 열쇠 하나", "열쇠 여러 개", "열쇠를 찾은 사람"],
        ex: "a key로 열쇠 하나를 처음 소개했어요. 바로 뒤의 The key는 먼저 말한 그 열쇠를 가리켜요."
      },
      {
        t: "mc", k: "상황에 어울리는 감탄사를 골라요.", q: "책상에 손가락을 찧어서 아파요. 어떤 한마디가 어울릴까요?",
        o: ["Ouch!", "Great!", "Hello!", "Hooray!"],
        ex: "Ouch!는 아플 때 하는 ‘아야!’라는 뜻이에요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Wow, Emma made a kite!",
        ask: [[0, 0, "감탄사"], [2, 2, "동사"], [3, 3, "관사"]], opts: ["동사", "관사", "명사", "감탄사"],
        ex: "Wow는 놀라움을 표현하고 made는 만들었다는 동작을 나타내요. a는 kite 앞에 붙는 관사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Ouch, I hit my foot on the chair!",
        ask: [[0, 0, "감탄사"], [6, 6, "관사"], [7, 7, "명사"]], opts: ["관사", "부사", "감탄사", "명사"],
        ex: "Ouch는 아픔을 나타내는 감탄사예요. the는 관사이고 chair는 의자를 뜻하는 명사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Tom has an old bike.",
        ask: [[2, 2, "관사"], [3, 3, "형용사"], [4, 4, "명사"]], opts: ["동사", "명사", "관사", "형용사"],
        ex: "old는 명사 bike를 꾸미는 형용사예요. 관사를 고를 때는 바로 뒤의 old가 모음 소리로 시작하므로 an을 써요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "The apple fell into a basket.",
        ask: [[0, 0, "관사"], [1, 1, "명사"], [4, 4, "관사"]], opts: ["명사", "동사", "형용사", "관사"],
        ex: "The와 a는 각각 apple과 basket 앞에 붙은 관사예요. apple은 사과라는 이름을 나타내는 명사예요."
      },
      {
        t: "sort", k: "밑줄 친 말을 알맞은 품사 상자에 넣어요.", bins: ["감탄사", "관사", "명사"],
        items: [
          ["<u>Oh</u>, I forgot my lunch!", "감탄사"], ["<u>an</u> orange", "관사"],
          ["a <u>pencil</u>", "명사"], ["<u>Wow</u>, that is a big fish!", "감탄사"],
          ["I closed <u>the</u> window.", "관사"], ["the <u>moon</u>", "명사"]
        ],
        ex: "Oh와 Wow는 느낌을 나타내요. an과 the는 명사 앞에 붙고 pencil과 moon은 사물의 이름이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "영어를 8품사로 나누면 a, an, the는 형용사에 들어가요.", a: true,
        ex: "관사는 명사 앞에서 명사를 꾸미기 때문에 8품사로는 형용사에 들어가요. 이 앱에서는 찾기 쉽게 ‘관사’ 이름표를 따로 붙여요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "Wow, the cake is so big!에서 Wow는 cake 앞에 붙는 관사예요.", a: false,
        ex: "Wow는 큰 케이크를 보고 놀란 느낌을 나타내는 감탄사예요. cake 앞에 붙은 관사는 the예요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "그녀는 빨간 열쇠 하나를 찾았어요.", a: "She found a red key.",
        ex: "찾은 물건 red key(빨간 열쇠)를 found 뒤에 놓아요. 관사 바로 뒤의 red가 자음 소리로 시작하므로 a를 써요."
      }
    ]
  },
  {
    id: "1-10", stage: 1, title: "한 낱말, 여러 품사", en: "One Word, Many Parts of Speech", level: "중2", icon: "🎭",
    goal: "철자가 같은 낱말도 문장 속 뜻과 자리를 보고 알맞은 품사를 찾을 수 있어요.",
    cards: [
      {
        title: "light는 이름, 특징, 동작을 나타내요",
        desc: [
          "light가 전등의 이름으로 쓰이면 명사 이름표를 달아요.",
          "가방이 가볍다고 설명하는 light는 형용사예요.",
          "초에 불을 붙이는 동작을 말하는 light는 동사예요. 같은 철자라도 문장 속에 들어가 봐야 어떤 이름표가 맞는지 알아요."
        ],
        ex: [
          { en: "Turn on the light.", ko: "전등을 켜요.", mark: [[3, 3, "명사"]] },
          { en: "This bag is light.", ko: "이 가방은 가벼워요.", mark: [[3, 3, "형용사"]] },
          { en: "We light candles at night.", ko: "우리는 밤에 초에 불을 붙여요.", mark: [[1, 1, "동사"]] }
        ],
        diagram: {
          type: "table", head: ["문장 속 표현", "light의 뜻", "품사"],
          rows: [["the light", "전등", "명사"], ["is light", "가벼운", "형용사"], ["light candles", "불을 붙이다", "동사"]]
        }
      },
      {
        title: "play는 동작도, 연극도 나타내요",
        desc: [
          "play soccer에서는 play가 ‘하다’라는 동작이에요. 그래서 동사예요.",
          "watch a play에서는 play가 우리가 보는 ‘연극’이라는 이름이에요. 그래서 명사예요.",
          "바로 앞에 붙은 a는 이름을 말하는 자리라는 단서가 돼요."
        ],
        ex: [
          { en: "Tom can play soccer.", ko: "톰은 축구를 할 수 있어요.", mark: [[2, 2, "동사"]] },
          { en: "We watched a play.", ko: "우리는 연극 한 편을 봤어요.", mark: [[3, 3, "명사"]] }
        ],
        diagram: {
          type: "table", head: ["영어 표현", "play의 뜻", "품사"],
          rows: [["play soccer", "축구를 하다", "동사"], ["a play", "연극 한 편", "명사"]]
        }
      },
      {
        title: "fast와 well은 무엇을 설명할까요?",
        desc: [
          "a fast runner는 ‘빠른 달리기 선수’예요. fast가 사람의 특징을 말하니까 형용사예요.",
          "run fast는 ‘빠르게 달리다’예요. fast가 달리는 모습을 알려 주니까 부사예요.",
          "well도 play well에서는 ‘잘’이라는 부사예요. He is well again.에서는 몸이 다시 건강한 상태라는 뜻의 형용사예요."
        ],
        ex: [
          { en: "Mina is a fast runner.", ko: "미나는 발이 빠른 달리기 선수예요.", mark: [[3, 3, "형용사"]] },
          { en: "Mina can run fast.", ko: "미나는 빨리 달릴 수 있어요.", mark: [[3, 3, "부사"]] },
          { en: "Emma plays the piano well.", ko: "엠마는 피아노를 잘 쳐요.", mark: [[4, 4, "부사"]] },
          { en: "He is well again.", ko: "그는 다시 건강해졌어요.", mark: [[2, 2, "형용사"]] }
        ],
        diagram: {
          type: "table", head: ["영어 표현", "어떤 뜻을 더할까요?", "품사"],
          rows: [["a fast runner", "어떤 선수? 빠른", "형용사"], ["run fast", "어떻게 달려요? 빠르게", "부사"], ["play well", "어떻게 쳐요? 잘", "부사"], ["is well", "어떤 상태? 건강한", "형용사"]]
        }
      },
      {
        title: "that은 가리키기도 하고 이어 주기도 해요",
        desc: [
          "That is my bag.에서 That은 내 가방을 손가락으로 가리키듯 ‘저것’을 나타내는 대명사예요.",
          "I know that Emma is here.에서는 that이 ‘엠마가 여기 있다’는 내용을 know 뒤에 이어 줘요.",
          "두 번째 that은 접속사로 쓰여요. 한국어로 ‘엠마가 여기 있다는 걸 알아요’와 비슷해요."
        ],
        ex: [
          { en: "That is my bag.", ko: "저것은 내 가방이에요.", mark: [[0, 0, "대명사"]] },
          { en: "I know that Emma is here.", ko: "나는 엠마가 여기에 있다는 걸 알아요.", mark: [[2, 2, "접속사"]] }
        ]
      },
      {
        title: "like 앞뒤를 읽고 이름표를 골라요",
        desc: [
          "I like fish.에서는 ‘좋아해요’라는 마음을 말하니까 like는 동사예요.",
          "She swims like a fish.에서는 like a fish가 ‘물고기처럼’이라는 덩어리예요. 비교 기준인 a fish 앞의 like는 전치사예요.",
          "익숙한 낱말도 앞뒤를 한 칸씩 더 읽고, 그 자리에서 어떤 뜻으로 쓰였는지 확인해요."
        ],
        ex: [
          { en: "I like fish.", ko: "나는 생선을 좋아해요.", mark: [[1, 1, "동사"]] },
          { en: "She swims like a fish.", ko: "그녀는 물고기처럼 헤엄쳐요.", mark: [[2, 2, "전치사"]] }
        ],
        diagram: {
          type: "table", head: ["문장 속 표현", "like의 뜻", "품사"],
          rows: [["I like fish.", "좋아하다", "동사"], ["like a fish", "~처럼", "전치사"]]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "This box is light.",
        ask: [[1, 1, "명사"], [3, 3, "형용사"]], opts: ["명사", "동사", "형용사", "부사"],
        ex: "box는 상자라는 이름이고 light는 상자가 가볍다고 설명해요. light는 이 문장에서 형용사예요."
      },
      {
        t: "sort", k: "앞뒤를 읽고 밑줄 친 말을 알맞은 품사 상자에 넣어요.", bins: ["명사", "동사", "형용사"],
        items: [
          ["Turn off the <u>light</u>.", "명사"], ["I <u>play</u> tennis.", "동사"],
          ["It is a <u>light</u> jacket.", "형용사"], ["We saw a <u>play</u>.", "명사"],
          ["They <u>light</u> the candles.", "동사"], ["It is a <u>fast</u> horse.", "형용사"]
        ],
        ex: "전등과 연극을 뜻할 때는 명사이고, 운동을 하거나 불을 붙이는 동작을 말할 때는 동사예요. 재킷이나 말의 특징을 설명할 때는 형용사예요."
      },
      {
        t: "mc", k: "이 문장에서 밑줄 친 낱말의 품사를 골라요.", q: "The children <u>play</u> outside.",
        o: ["동사", "명사", "부사", "형용사"],
        ex: "play는 아이들이 밖에서 무엇을 하는지 말해요. 여기서는 ‘놀다’라는 동작을 나타내요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "The train moves fast.",
        ask: [[1, 1, "명사"], [2, 2, "동사"], [3, 3, "부사"]], opts: ["명사", "동사", "형용사", "부사"],
        ex: "train은 기차의 이름, moves는 움직이는 동작을 나타내요. fast는 기차가 어떻게 움직이는지 알려 주는 부사예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "I know that you are busy.에서 that은 ‘저것’을 가리켜요.", a: false,
        ex: "이 문장에서 that은 ‘네가 바쁘다’는 내용을 know 뒤에 이어 줘요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "그 가방은 아주 가벼워요.", a: "The bag is very light.",
        ex: "가방의 상태를 말하는 형용사 light 앞에 very를 놓아요. very light는 ‘아주 가벼운’이라는 뜻이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "이 문장에서 밑줄 친 낱말의 품사를 골라요.", q: "I <u>like</u> cats.",
        o: ["동사", "명사", "형용사", "전치사"],
        ex: "이 문장에서 like는 ‘좋아하다’라는 뜻이에요. 내가 고양이를 좋아한다는 마음을 나타내는 동사예요."
      },
      {
        t: "mc", k: "이 문장에서 밑줄 친 낱말의 품사를 골라요.", q: "My brother runs <u>like</u> a rabbit.",
        o: ["전치사", "접속사", "감탄사", "대명사"],
        ex: "like는 a rabbit 앞에서 ‘~처럼’이라는 뜻의 전치사로 쓰였어요. like a rabbit은 ‘토끼처럼’이에요."
      },
      {
        t: "mc", k: "밑줄 친 말 뒤에 오는 내용이 무엇을 알려 주는지 골라요.", q: "I think <u>that</u> the shop is open.",
        o: ["내가 생각한 내용", "내가 방문하고 싶은 장소", "가게가 문을 여는 시간", "가게에 갈 수 있는 조건"],
        ex: "that 뒤에 ‘가게가 열려 있다’는 내용이 나와요. 내가 무엇을 생각하는지 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "Mina can play the piano well.",
        ask: [[2, 2, "동사"], [4, 4, "명사"], [5, 5, "부사"]], opts: ["동사", "명사", "형용사", "부사"],
        ex: "play는 피아노를 친다는 동작, piano는 악기의 이름이에요. well은 피아노를 ‘잘’ 친다고 알려 주는 부사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "The play was funny.",
        ask: [[1, 1, "명사"], [3, 3, "형용사"]], opts: ["명사", "형용사", "동사", "부사"],
        ex: "play는 여기서 연극을 가리키는 명사예요. funny는 그 연극이 재미있었다고 설명하는 형용사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "This is a fast train.",
        ask: [[3, 3, "형용사"], [4, 4, "명사"]], opts: ["명사", "부사", "형용사", "동사"],
        ex: "train은 기차를 가리켜요. fast는 어떤 기차인지 알려 주므로 여기서는 형용사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 꼬리표를 붙여요.", s: "We need a light.",
        ask: [[1, 1, "동사"], [3, 3, "명사"]], opts: ["명사", "동사", "형용사", "부사"],
        ex: "need는 ‘필요해요’라는 뜻의 동사예요. a light는 필요한 물건인 전등을 가리켜요."
      },
      {
        t: "sort", k: "앞뒤를 읽고 밑줄 친 말을 알맞은 품사 상자에 넣어요.", bins: ["명사", "동사", "형용사", "부사"],
        items: [
          ["The <u>light</u> is on.", "명사"], ["They <u>play</u> soccer.", "동사"],
          ["It is a <u>light</u> coat.", "형용사"], ["She plays <u>well</u>.", "부사"],
          ["It was a short <u>play</u>.", "명사"], ["Can you <u>light</u> the candle?", "동사"],
          ["It is a <u>fast</u> bike.", "형용사"], ["Mina can swim <u>fast</u>.", "부사"]
        ],
        ex: "전등과 연극은 이름, 축구하기와 불 붙이기는 동작을 나타내요. 옷이나 자전거의 특징을 말하면 형용사, 무언가를 잘하거나 빠르게 하는 모습을 더하면 부사예요."
      },
      {
        t: "sort", k: "문장 속 like를 동사 상자와 전치사 상자에 넣어요.", bins: ["동사", "전치사"],
        items: [
          ["Cats <u>like</u> warm places.", "동사"], ["She dances <u>like</u> her mom.", "전치사"],
          ["Do you <u>like</u> this book?", "동사"], ["It tastes <u>like</u> honey.", "전치사"],
          ["We <u>like</u> music.", "동사"], ["He swims <u>like</u> a fish.", "전치사"]
        ],
        ex: "장소나 책, 음악을 좋아한다고 할 때 like는 동사예요. 춤, 맛, 수영하는 모습을 다른 것과 비교해 ‘~처럼’이라고 할 때는 전치사예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "This chair is light.와 A light came on.에서 light의 품사가 같아요.", a: false,
        ex: "첫 문장에서 light는 의자가 가볍다고 설명하는 형용사예요. 둘째 문장에서는 전등을 가리키는 명사예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.", q: "The dog is well again.의 well은 개가 다시 건강하다는 뜻을 더해요.", a: true,
        ex: "여기서 well은 개의 몸 상태를 설명해요. 다시 건강해졌다는 뜻이에요."
      },
      {
        t: "order", k: "낱말을 알맞은 순서로 눌러 문장을 만들어요.", ko: "저것은 작은 전등 하나예요.", a: "That is a small light.",
        ex: "That is 뒤에 무엇인지 말해 줘요. a small light에서 small은 명사 light를 꾸며요."
      }
    ]
  }
);
