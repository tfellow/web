window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "1-1", stage: 1, title: "품사란? 낱말의 8가지 종류", en: "Parts of Speech", level: "중1", icon: "🏷️",
    goal: "낱말이 문장에서 어떤 뜻을 더하는지 보고 품사 이름표를 붙일 수 있어요.",
    cards: [
      {
        title: "낱말에 이름표를 붙여요",
        desc: [
          "품사는 낱말이 어떤 종류인지 알려 주는 이름표예요.",
          "한국어에서 ‘미나’와 ‘돕다’가 다른 종류의 말이듯, 영어에서도 사람 이름 Mina와 행동을 나타내는 helps는 다른 이름표를 달아요.",
          "아래 두 문장에서 Mina는 나오는 자리가 바뀌어도 사람 이름이어서 명사예요."
        ],
        ex: [
          { en: "Mina helps Tom.", ko: "미나가 톰을 도와요.", mark: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "명사"]] },
          { en: "Tom helps Mina.", ko: "톰이 미나를 도와요.", mark: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "명사"]] }
        ],
        diagram: { type: "pos", words: [["Mina", "명사"], ["helps", "동사"], ["Tom", "명사"]] }
      },
      {
        title: "이름, 이름 대신, 하는 일",
        desc: [
          "명사는 ‘엠마’, ‘책’처럼 사람이나 사물 등에 붙인 이름이에요.",
          "대명사는 ‘그녀’처럼 이름을 다시 부르지 않아도 누구인지 가리킬 수 있는 말이에요.",
          "동사는 ‘읽어요’처럼 무엇을 하는지 알려 주고, 때로는 어떤 상태인지도 알려 줘요."
        ],
        ex: [
          { en: "Emma reads books.", ko: "엠마는 책을 읽어요.", mark: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "명사"]] },
          { en: "She reads books.", ko: "그녀는 책을 읽어요.", mark: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "명사"]] }
        ],
        diagram: { type: "pos", words: [["She", "대명사"], ["reads", "동사"], ["books", "명사"]] }
      },
      {
        title: "어떤 강아지? 어떻게 걸어요?",
        desc: [
          "형용사는 ‘조용한 강아지’의 ‘조용한’처럼 사람이나 물건이 어떤지 알려 줘요.",
          "부사는 ‘천천히 걸어요’의 ‘천천히’처럼 행동이 어떻게 이루어지는지 알려 줄 수 있어요.",
          "무엇을 더 자세히 보여 주는지, 강아지와 걷는 모습 중에서 찾아봐요."
        ],
        ex: [{ en: "A quiet dog walks slowly.", ko: "조용한 강아지 한 마리가 천천히 걸어요.", mark: [[1, 1, "형용사"], [4, 4, "부사"]] }],
        diagram: { type: "table", head: ["낱말", "더 자세히 알려 주는 것", "품사"], rows: [["quiet", "강아지가 어떤지", "형용사"], ["slowly", "어떻게 걷는지", "부사"]] }
      },
      {
        title: "위치를 알려 주거나 두 말을 이어 줘요",
        desc: [
          "전치사는 a chair 같은 이름 덩어리 앞에 와서 장소나 시간 같은 정보를 더해 줘요.",
          "한국어 ‘의자 위에’의 ‘위에’는 이름 뒤에 오지만, 영어 on a chair의 on은 이름 덩어리 앞에 와요.",
          "접속사는 ‘그리고’처럼 낱말이나 문장을 이어 주는 다리예요."
        ],
        ex: [
          { en: "Tom sits on a chair.", ko: "톰은 의자에 앉아요.", mark: [[2, 2, "전치사"]] },
          { en: "Mina sings and Jisu dances.", ko: "미나는 노래하고 지수는 춤춰요.", mark: [[2, 2, "접속사"]] }
        ],
        diagram: { type: "pos", words: [["on", "전치사"], ["and", "접속사"]] }
      },
      {
        title: "‘와!’ 하는 말과 이름 앞의 작은 말",
        desc: [
          "감탄사는 ‘와!’처럼 놀람이나 기쁨을 짧게 터뜨리는 말이에요.",
          "a, an, the는 이름이 들어 있는 덩어리 앞에 붙는 작은 말로, 관사라고 불러요.",
          "앞에서 본 일곱 종류에 감탄사를 더해 전통적인 8품사로 배워요.",
          "8품사로 나누면 a, an, the는 명사를 꾸며 주니까 형용사에 들어가요. 이 앱에서는 찾기 쉽게 ‘관사’ 이름표를 따로 달아요."
        ],
        tip: "시험에서 ‘the의 품사’를 8품사로 물으면 형용사라고 답해요. 관사는 형용사 가족 안의 작은 모둠이에요.",
        ex: [{ en: "Wow, the cake is pretty!", ko: "와, 그 케이크가 예뻐요!", mark: [[0, 0, "감탄사"], [1, 1, "관사"], [2, 2, "명사"], [4, 4, "형용사"]] }],
        diagram: { type: "pos", words: [["Wow", "감탄사"], ["the", "관사"], ["cake", "명사"], ["pretty", "형용사"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "She likes apples.",
        ask: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "명사"]], opts: ["명사", "대명사", "동사", "형용사"],
        ex: "She는 사람을 가리키고, likes는 ‘좋아해요’라는 뜻을 나타내요. apples는 과일의 이름이에요."
      },
      {
        t: "sort", k: "밑줄 친 말이 어떤 종류인지 알맞은 상자에 넣어요.", bins: ["명사", "형용사", "부사"],
        items: [["the <u>cat</u> sleeps", "명사"], ["a <u>red</u> hat", "형용사"], ["speaks <u>softly</u>", "부사"], ["the <u>pencil</u> is here", "명사"], ["a <u>small</u> box", "형용사"], ["walks <u>slowly</u>", "부사"]],
        ex: "cat과 pencil은 이름, red와 small은 물건의 모습을 알려 주는 말이에요. softly와 slowly는 행동을 어떻게 하는지 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Wow, the bird is under the chair!",
        ask: [[0, 0, "감탄사"], [1, 1, "관사"], [4, 4, "전치사"]], opts: ["전치사", "접속사", "관사", "감탄사"],
        ex: "Wow는 놀람을 나타내고, the는 bird 앞에 붙는 관사예요. under는 the chair 앞에서 ‘의자 아래에’라는 위치를 만들어 줘요."
      },
      {
        t: "mc", k: "밑줄 친 말의 품사를 골라요.", q: "Tom likes milk, <u>but</u> Emma likes tea.",
        o: ["접속사", "전치사", "대명사", "감탄사"],
        ex: "but은 ‘하지만’이라는 뜻으로 톰이 좋아하는 것과 엠마가 좋아하는 것을 한 문장으로 이어 줘요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 알맞은 품사 상자에 넣어요.", bins: ["전치사", "접속사"],
        items: [["<u>under</u> the bed", "전치사"], ["bread <u>and</u> cheese", "접속사"], ["<u>with</u> a friend", "전치사"], ["tea <u>or</u> milk", "접속사"], ["<u>on</u> the table", "전치사"], ["It is small <u>but</u> strong.", "접속사"]],
        ex: "under, with, on은 이름 덩어리 앞에 와서 뜻을 더해요. and, or, but은 낱말이나 덩어리를 이어 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘Mina helps Tom.’과 ‘Tom helps Mina.’에서 Mina는 두 문장 모두 명사예요.", a: true,
        ex: "미나가 돕는 문장에서도 도움을 받는 문장에서도 Mina는 사람 이름이어서 명사예요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 말의 품사를 골라요.", q: "Emma opens the <u>door</u>.", o: ["명사", "동사", "대명사", "형용사"],
        ex: "door는 ‘문’이라는 사물의 이름이에요."
      },
      {
        t: "mc", k: "밑줄 친 말의 품사를 골라요.", q: "Jisu <u>laughs</u>.", o: ["동사", "명사", "형용사", "감탄사"],
        ex: "laughs는 지수가 무엇을 하는지 알려 주는 ‘웃어요’라는 말이에요."
      },
      {
        t: "mc", k: "밑줄 친 말의 품사를 골라요.", q: "Mina closes the door <u>quietly</u>.", o: ["부사", "동사", "형용사", "전치사"],
        ex: "quietly는 ‘조용히’라는 뜻으로 문을 어떻게 닫는지 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 말의 품사를 골라요.", q: "The ball is <u>behind</u> the box.", o: ["전치사", "접속사", "대명사", "형용사"],
        ex: "behind는 the box 앞에서 공이 ‘상자 뒤에’ 있다는 위치를 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 말의 품사를 골라요.", q: "<u>Oh</u>, I see the moon!", o: ["감탄사", "대명사", "접속사", "전치사"],
        ex: "Oh는 달을 보고 ‘아!’ 하고 짧게 내뱉는 감탄사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "He carries a heavy bag.",
        ask: [[0, 0, "대명사"], [2, 2, "관사"], [3, 3, "형용사"]], opts: ["관사", "명사", "대명사", "형용사"],
        ex: "He는 사람을 가리키고, a는 이름 덩어리 앞에 붙는 관사예요. heavy는 가방이 무겁다고 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Emma smiles and Tom waves.",
        ask: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "접속사"], [4, 4, "동사"]], opts: ["명사", "동사", "접속사", "부사"],
        ex: "Emma는 이름이고, smiles와 waves는 두 사람이 하는 일이에요. and가 두 이야기를 이어 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "A hungry rabbit eats quickly.",
        ask: [[1, 1, "형용사"], [2, 2, "명사"], [4, 4, "부사"]], opts: ["형용사", "명사", "부사", "동사"],
        ex: "hungry는 토끼가 배고프다고 알려 주고, rabbit은 동물 이름이에요. quickly는 먹는 속도를 알려 줘요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 알맞은 품사 상자에 넣어요.", bins: ["명사", "대명사", "동사"],
        items: [["<u>They</u> are here.", "대명사"], ["a <u>flower</u> grows", "명사"], ["Jisu <u>writes</u> a note.", "동사"], ["the <u>window</u> is open", "명사"], ["<u>We</u> like soup.", "대명사"], ["Emma <u>draws</u> a cat.", "동사"]],
        ex: "flower와 window는 이름이고, They와 We는 사람들을 가리켜요. writes와 draws는 하는 일을 나타내요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 알맞은 품사 상자에 넣어요.", bins: ["전치사", "접속사", "관사"],
        items: [["<u>the</u> apple", "관사"], ["<u>beside</u> the sofa", "전치사"], ["Mina <u>and</u> Jisu", "접속사"], ["<u>in</u> the bag", "전치사"], ["<u>an</u> egg", "관사"], ["hot <u>or</u> cold", "접속사"]],
        ex: "the와 an은 이름 앞에 붙는 관사예요. beside와 in은 위치를 더하고, and와 or는 말을 이어 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘A red bus stops.’에서 red는 버스가 어떻게 멈추는지 알려 주는 부사예요.", a: false,
        ex: "red는 버스의 색을 알려 주는 형용사예요. ‘어떤 버스?’라고 물으면 ‘빨간 버스’라고 답할 수 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘A cup is on the desk.’에서 a와 the에는 모두 관사 이름표를 붙여요.", a: true,
        ex: "컵 앞의 a와 책상 앞의 the는 둘 다 이름 앞에 붙는 관사예요."
      }
    ]
  },
  {
    id: "1-2", stage: 1, title: "명사", en: "Nouns", level: "중1", icon: "📦",
    goal: "명사를 찾고, 하나씩 셀 수 있는 명사와 양으로 나타내는 명사, 고유명사를 구별할 수 있어요.",
    cards: [
      {
        title: "명사는 이름이 담긴 상자예요",
        desc: [
          "지난 단원에서 책이나 사람의 이름에 명사 이름표를 붙였어요.",
          "명사 상자에는 ‘연필’ 같은 물건, ‘공원’ 같은 장소, ‘친절’처럼 손에 잡히지 않는 생각의 이름도 들어가요.",
          "영어 문장에서도 이름을 나타내는 말을 하나씩 찾아봐요."
        ],
        ex: [
          { en: "The dog needs water.", ko: "그 강아지는 물이 필요해요.", mark: [[1, 1, "명사"], [3, 3, "명사"]] },
          { en: "Kindness matters.", ko: "친절은 중요해요.", mark: [[0, 0, "명사"]] }
        ],
        diagram: { type: "pos", words: [["pencil", "명사"], ["park", "명사"], ["kindness", "명사"]] }
      },
      {
        title: "사과는 한 개, 두 개 셀 수 있어요",
        desc: [
          "사과나 책은 ‘한 개, 두 개’처럼 하나씩 셀 수 있어요.",
          "이렇게 하나씩 세는 이름을 ‘셀 수 있는 명사’라고 해요.",
          "영어에서 하나를 말할 때 a book이나 an apple이라고 할 수 있어요.",
          "둘 이상을 말할 때는 books, apples처럼 많은 명사에 -s가 붙어요."
        ],
        ex: [
          { en: "I have an apple.", ko: "저는 사과 한 개가 있어요.", mark: [[3, 3, "명사"]] },
          { en: "I have two apples.", ko: "저는 사과 두 개가 있어요.", mark: [[3, 3, "명사"]] }
        ],
        diagram: { type: "table", head: ["하나", "둘"], rows: [["a book", "two books"], ["an apple", "two apples"]] }
      },
      {
        title: "물과 우유는 양으로 말해요",
        desc: [
          "한 병의 물을 컵에 따르면 담는 곳이 달라져도 물이에요.",
          "영어에서는 water, milk, rice를 한 덩어리의 양으로 말할 때 명사에 a나 -s를 붙이지 않아요.",
          "이때 water, milk, rice를 ‘셀 수 없는 명사’라고 불러요.",
          "얼마인지 정하지 않고 ‘물이 좀’이라고 하고 싶으면 some water라고 해요."
        ],
        ex: [
          { en: "I need some water.", ko: "저는 물이 좀 필요해요.", mark: [[3, 3, "명사"]] },
          { en: "We eat rice every day.", ko: "우리는 매일 밥을 먹어요.", mark: [[2, 2, "명사"]] }
        ],
        diagram: { type: "table", head: ["하나씩 세기", "양으로 말하기"], rows: [["two apples", "some water"], ["three eggs", "some rice"]] }
      },
      {
        title: "물건을 담은 그릇은 셀 수 있어요",
        desc: [
          "한국어로 ‘물 두 잔’이라고 할 때 세는 것은 물을 담은 잔의 수예요.",
          "영어에서는 ‘두 잔’을 먼저 말해서 two cups of water라고 해요.",
          "한 잔이면 a cup, 두 잔이면 two cups로 바뀌고 뒤의 water는 그대로예요."
        ],
        ex: [
          { en: "I need two cups of water.", ko: "저는 물 두 잔이 필요해요.", mark: [[3, 3, "명사"], [5, 5, "명사"]] },
          { en: "He has a bowl of rice.", ko: "그에게 밥 한 그릇이 있어요.", mark: [[3, 3, "명사"], [5, 5, "명사"]] }
        ],
        diagram: { type: "table", head: ["담는 그릇", "그 안에 있는 것", "영어로 말하기"], rows: [["잔 두 개", "물", "two cups of water"], ["그릇 한 개", "밥", "a bowl of rice"]] }
      },
      {
        title: "Mina와 Seoul은 하나를 콕 집어요",
        desc: [
          "‘도시’는 여러 곳을 두루 부르는 이름이고, ‘서울’은 한 도시를 콕 집어 부르는 이름이에요.",
          "사람 이름 Mina와 도시 이름 Seoul처럼 특정 대상을 가리키는 이름을 고유명사라고 해요.",
          "고유명사는 문장 가운데에서도 대문자로 시작해요."
        ],
        ex: [
          { en: "I met Mina in Seoul.", ko: "저는 서울에서 미나를 만났어요.", mark: [[2, 2, "명사"], [4, 4, "명사"]] },
          { en: "Birds can fly.", ko: "새는 날 수 있어요.", mark: [[0, 0, "명사"]] }
        ],
        diagram: { type: "table", head: ["두루 부르는 이름", "콕 집어 부르는 이름"], rows: [["girl", "Mina"], ["city", "Seoul"]] },
        tip: "Birds는 문장 첫 낱말이라 대문자로 시작해요. 여러 새를 두루 가리켜서 고유명사는 아니에요."
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Jisu drinks milk.",
        ask: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "명사"]], opts: ["명사", "동사", "대명사"],
        ex: "Jisu는 한 사람의 이름이고 milk는 우유라는 것의 이름이어서 둘 다 명사예요. drinks는 지수가 하는 일을 알려 줘요."
      },
      {
        t: "sort", k: "밑줄 친 이름을 찾아 명사 상자에 넣고, 하는 일을 나타내는 말은 동사 상자에 넣어요.", bins: ["명사", "동사"],
        items: [["We need <u>water</u>.", "명사"], ["Jisu <u>drinks</u> water.", "동사"], ["We see <u>Emma</u>.", "명사"], ["Mina <u>visits</u> Seoul.", "동사"], ["<u>Apples</u> are tasty.", "명사"], ["A bird <u>flies</u>.", "동사"]],
        ex: "water, Emma, Apples처럼 양으로 표현하는 것, 사람, 셀 수 있는 물건의 이름이 모두 명사예요. drinks, visits, flies는 하는 일을 알려 줘요."
      },
      {
        t: "mc", k: "‘사과 두 개’라는 뜻이 되도록 골라요.", q: "I see two ___.",
        o: ["apples", "an apple", "one apple", "some apples"],
        ex: "two 뒤에는 사과가 둘이라는 뜻에 맞춰 -s가 붙은 apples가 와요."
      },
      {
        t: "mc", k: "밑줄 친 네 낱말 중 도시 이름을 골라요.", q: "<u>Emily</u> reads a <u>story</u> about <u>Seoul</u> in the <u>garden</u>.",
        o: ["Seoul", "Emily", "story", "garden"],
        ex: "Seoul은 한 도시를 콕 집어 부르는 고유명사예요. Emily는 사람의 이름이에요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "저는 연필 두 자루가 있어요.", a: "I have two pencils.",
        ex: "‘저는 가지고 있어요’인 I have 뒤에 ‘연필 두 자루’인 two pencils를 놓아요. two 뒤에는 pencils처럼 여러 개를 나타내는 모양이 와요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘I need two bottles of water.’에서 two로 세는 것은 병이에요.", a: true,
        ex: "two bottles는 ‘병 두 개’라는 뜻이고, of water는 그 두 병에 물이 담겼다는 말을 더해요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "우유의 양을 가리키는 ‘우유가 좀’이라는 뜻이 되게 골라요.", q: "I need ___.",
        o: ["some milk", "some water", "a milk carton", "a bottle of juice"],
        ex: "영어로 우유가 좀 필요하다고 할 때는 양을 나타내는 some을 붙여 some milk라고 해요."
      },
      {
        t: "mc", k: "빈칸에 넣어 ‘책 세 권’이라는 뜻을 완성해요.", q: "He has three ___.",
        o: ["books", "a book", "one book", "the books"],
        ex: "책이 세 권이므로 three 뒤에 book에 -s를 붙인 books를 써요."
      },
      {
        t: "mc", k: "‘따뜻한 밥이 담긴 작은 그릇 두 개’에서 어떤 음식이 담겼는지 알려 주는 낱말을 골라요.",
        q: "two <u>small</u> <u>bowls</u> of <u>warm</u> <u>rice</u>", o: ["rice", "bowls", "small", "warm"],
        ex: "bowls는 그릇이고, 그 안에 담긴 밥은 rice예요."
      },
      {
        t: "mc", k: "밑줄 친 말 중 한 사람을 콕 집어 부르는 이름을 골라요.", q: "The <u>teacher</u> gives <u>Tom</u> a <u>pencil</u> and a <u>notebook</u>.",
        o: ["Tom", "teacher", "pencil", "notebook"],
        ex: "Tom은 한 사람의 이름이라 고유명사예요. teacher는 여러 선생님을 두루 부를 수 있는 말이에요."
      },
      {
        t: "mc", k: "‘책 한 권’이라는 뜻이 되게 골라요.", q: "I have ___.",
        o: ["a book", "two books", "some books", "three books"],
        ex: "‘책 한 권’은 a book이에요. 두 권 이상이면 books라고 해요."
      },
      {
        t: "mc", k: "밑줄 친 낱말들 중 하나씩 개수를 세어 ‘두 개’라고 말할 수 있는 명사를 골라요.",
        q: "I need <u>water</u>, <u>rice</u>, <u>milk</u>, and <u>cups</u>.", o: ["cups", "water", "rice", "milk"],
        ex: "cups는 잔이라서 two cups처럼 하나씩 셀 수 있어요. 이 문장의 water, rice, milk는 재료의 양을 말해요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Emma brings apples and bread.",
        ask: [[0, 0, "명사"], [1, 1, "동사"], [2, 2, "명사"], [4, 4, "명사"]], opts: ["명사", "대명사", "동사", "접속사"],
        ex: "사람 이름 Emma, 사과를 가리키는 apples, 빵을 가리키는 bread는 모두 명사예요. brings는 ‘가져와요’라는 동사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "The bus stops in Seoul.",
        ask: [[1, 1, "명사"], [2, 2, "동사"], [4, 4, "명사"]], opts: ["명사", "대명사", "동사", "관사"],
        ex: "bus는 여러 버스를 두루 부르는 이름이고 Seoul은 한 도시를 콕 집는 이름이에요. stops는 버스가 하는 일을 나타내요."
      },
      {
        t: "sort", k: "밑줄 친 이름은 명사, 모습을 설명하는 말은 형용사 상자에 넣어요.", bins: ["명사", "형용사"],
        items: [["cold <u>milk</u>", "명사"], ["a <u>new</u> cup", "형용사"], ["in <u>Seoul</u>", "명사"], ["a <u>small</u> egg", "형용사"], ["two <u>plates</u>", "명사"], ["<u>warm</u> bread", "형용사"]],
        ex: "milk, Seoul, plates는 이름을 나타내요. new, small, warm은 그 이름이 가리키는 물건이 어떤지 알려 줘요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "저는 쌀이 좀 필요해요.", a: "I need some rice.",
        ex: "I need 뒤에 필요한 것을 놓아요. 쌀의 양을 나타내는 ‘쌀이 좀’은 some rice예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘Dogs need water.’에서 Dogs는 대문자로 시작하므로 고유명사예요.", a: false,
        ex: "Dogs의 첫 글자는 문장 맨 앞이라 대문자예요. 여러 강아지를 두루 부르는 말이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘two cups of milk’에서 잔이 두 개여서 cups에 -s가 붙어요.", a: true,
        ex: "two가 세는 대상은 잔이에요. 우유는 잔에 담긴 양을 가리켜서 milk로 써요."
      }
    ]
  },
  {
    id: "1-3", stage: 1, title: "대명사", en: "Pronouns", level: "중1", icon: "👋",
    goal: "사람을 가리키거나 누구의 것인지 나타내거나 물건을 콕 집는 대명사를 골라 쓸 수 있어요.",
    cards: [
      {
        title: "이름 대신 가리켜요",
        desc: [
          "지난 단원에서는 사람과 사물에 붙인 이름을 명사라고 했어요.",
          "대명사는 이름을 되풀이하는 대신 ‘그녀’나 ‘그것’처럼 대상을 가리켜 줘요.",
          "I는 말하는 사람, you는 듣는 사람을 가리켜요."
        ],
        ex: [
          { en: "Emma has a kite.", ko: "엠마는 연을 가지고 있어요.", mark: [[0, 0, "명사"], [3, 3, "명사"]] },
          { en: "She flies it.", ko: "그녀는 그 연을 날려요.", mark: [[0, 0, "대명사"], [2, 2, "대명사"]] }
        ],
        diagram: { type: "table", head: ["먼저 나온 이름", "대신 쓴 말"], rows: [["Emma", "She"], ["a kite", "it"]] }
      },
      {
        title: "‘내가’와 ‘나를’이 영어에서는 달라요",
        desc: [
          "I, you, he, she, we, they처럼 말하는 사람이나 듣는 사람, 이야기의 대상을 가리키는 말을 인칭대명사라고 해요.",
          "한국어는 ‘그가’와 ‘그를’처럼 뒤에 붙는 ‘가’, ‘를’이 달라져요.",
          "영어에서는 내가 보는 쪽이면 I, 누군가 나를 보면 ‘나를’에 해당하는 말로 me를 써요."
        ],
        ex: [
          { en: "I see him.", ko: "저는 그를 봐요.", mark: [[0, 0, "대명사"], [2, 2, "대명사"]] },
          { en: "He sees me.", ko: "그는 저를 봐요.", mark: [[0, 0, "대명사"], [2, 2, "대명사"]] }
        ],
        diagram: { type: "table", head: ["보는 쪽에 있을 때", "보이는 쪽에 있을 때"], rows: [["I (내가)", "me (나를)"], ["he (그가)", "him (그를)"], ["she (그녀가)", "her (그녀를)"], ["we (우리가)", "us (우리를)"], ["they (그들이)", "them (그들을)"]] },
        tip: "you와 it은 두 자리에 모두 그대로 쓸 수 있어요."
      },
      {
        title: "mine은 ‘내 것’이에요",
        desc: [
          "가방 이야기를 하는 중에는 한국어로 ‘내 가방’ 대신 ‘내 것’이라고 해도 알아들어요.",
          "영어에서 mine은 ‘내 것’, yours는 ‘네 것’이에요.",
          "이렇게 누구의 것인지 한 낱말로 말하는 대명사를 소유대명사라고 해요."
        ],
        ex: [
          { en: "The blue bag is mine.", ko: "파란 가방은 제 것이에요.", mark: [[4, 4, "대명사"]] },
          { en: "The red bag is yours.", ko: "빨간 가방은 네 것이에요.", mark: [[4, 4, "대명사"]] }
        ],
        diagram: { type: "table", head: ["누구의 것?", "영어로"], rows: [["내 것", "mine"], ["네 것", "yours"], ["그녀의 것", "hers"], ["우리 것", "ours"], ["그 사람들 것", "theirs"]] }
      },
      {
        title: "이것은 this, 저것은 that",
        desc: [
          "손가락으로 물건을 가리키듯이 말로 물건을 콕 집을 수 있어요.",
          "말하는 사람 가까이에 있는 것 하나를 ‘이것’이라고 할 때는 this를 써요.",
          "멀리 있는 것 하나를 ‘저것’이라고 할 때는 that을 써요."
        ],
        ex: [
          { en: "This is a pen.", ko: "이것은 펜이에요.", mark: [[0, 0, "대명사"]] },
          { en: "That is a bird.", ko: "저것은 새예요.", mark: [[0, 0, "대명사"]] }
        ],
        diagram: { type: "pos", words: [["This", "대명사"], ["That", "대명사"]] }
      },
      {
        title: "여러 개를 가리킬 때도 골라요",
        desc: [
          "가까운 물건 여러 개는 these, 먼 물건 여러 개는 those로 가리켜요.",
          "고르기 전에 ‘가까워요, 멀어요?’와 ‘하나예요, 여러 개예요?’를 차례로 물어봐요.",
          "아래 예문처럼 this, that, these, those가 혼자서 대상을 가리킬 때 지시대명사라고 해요."
        ],
        ex: [
          { en: "These are shoes.", ko: "이것들은 신발이에요.", mark: [[0, 0, "대명사"]] },
          { en: "Those are clouds.", ko: "저것들은 구름이에요.", mark: [[0, 0, "대명사"]] }
        ],
        diagram: { type: "table", head: ["말하는 사람과의 거리", "하나", "여러 개"], rows: [["가까이", "this", "these"], ["멀리", "that", "those"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "She sees Tom.",
        ask: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "명사"]], opts: ["대명사", "동사", "명사"],
        ex: "She는 사람을 가리키는 대명사이고, Tom은 사람 이름이라 명사예요. sees는 무엇을 하는지 알려 줘요."
      },
      {
        t: "sort", k: "밑줄 친 이름은 명사, 이름을 대신하거나 가리키는 말은 대명사 상자에 넣어요.", bins: ["명사", "대명사"],
        items: [["<u>Tom</u> sees Emma.", "명사"], ["<u>He</u> sees Emma.", "대명사"], ["I see a <u>bird</u>.", "명사"], ["I see <u>it</u>.", "대명사"], ["<u>These</u> are pens.", "대명사"], ["The <u>bag</u> is mine.", "명사"]],
        ex: "Tom, bird, bag은 이름이에요. He와 it은 이름 대신 대상을 가리키고 These는 가까운 여러 대상을 콕 집어요."
      },
      {
        t: "mc", k: "‘저는 그를 봐요’가 되도록 ‘그를’에 해당하는 말을 골라요.", q: "I see ___.",
        o: ["him", "her", "they", "she"],
        ex: "I가 보는 사람이고, ‘그를’에 해당하는 him은 see 뒤에 와요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "The red ball is mine.",
        ask: [[1, 1, "형용사"], [2, 2, "명사"], [4, 4, "대명사"]], opts: ["명사", "대명사", "형용사", "동사"],
        ex: "red는 공의 색을 알려 주고 ball은 물건의 이름이에요. mine은 ‘내 것’이라는 뜻으로 혼자 쓰이는 대명사예요."
      },
      {
        t: "mc", k: "말하는 사람 가까이에 있는 사과 하나를 ‘이것’이라고 가리켜요. 빈칸에 들어갈 말을 골라요.",
        q: "___ is an apple.", o: ["This", "That", "These", "Those"],
        ex: "가까이에 있고 사과가 하나이므로 This를 써요. These는 가까운 것이 여러 개일 때 써요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "톰이 나를 봐요.", a: "Tom sees me.",
        ex: "보는 사람인 Tom을 먼저 쓰고, sees 뒤에 ‘나를’에 해당하는 me를 놓아요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "말하는 사람과 친구들이 함께 앉아요. ‘우리는’에 해당하는 말을 골라요.", q: "___ sit together.",
        o: ["We", "You", "They", "Them"],
        ex: "말하는 사람을 포함한 여러 사람을 ‘우리’라고 할 때, 이 문장 맨 앞에는 We가 와요."
      },
      {
        t: "mc", k: "‘엠마가 나를 도와줘요’가 되도록 빈칸을 채워요.", q: "Emma helps ___.",
        o: ["me", "he", "she", "they"],
        ex: "도움을 받는 사람이 말하는 사람 자신이므로 helps 뒤에 ‘나를’이라는 뜻의 me를 써요."
      },
      {
        t: "mc", k: "모자가 말하는 사람의 여동생 것이라고 알려 주려고 해요. 빈칸에 들어갈 말을 골라요.",
        q: "The hat is ___.", o: ["hers", "mine", "yours", "theirs"],
        ex: "hers는 ‘그녀의 것’이에요. 모자가 누구의 것인지 한 낱말로 알려 줘요."
      },
      {
        t: "mc", k: "멀리 있는 배 한 척을 ‘저것’이라고 가리켜요. 빈칸에 들어갈 말을 골라요.", q: "___ is a boat.",
        o: ["That", "This", "Those", "These"],
        ex: "말하는 사람과 거리가 있고 배가 한 척이므로 That이 알맞아요."
      },
      {
        t: "mc", k: "밑줄 친 말의 뜻을 골라요.", q: "The keys are <u>ours</u>.",
        o: ["우리 것", "너희 것", "그녀의 것", "그 사람들 것"],
        ex: "ours는 ‘우리 것’이라는 뜻이에요. 이 문장에서는 열쇠가 우리 것이라고 알려 줘요."
      },
      {
        t: "mc", k: "두 번째 문장의 밑줄 친 말이 가리키는 것을 골라요.",
        q: "I have a bike. Jisu rides <u>it</u>.", o: ["자전거", "말하는 사람", "타는 사람", "타는 행동"],
        ex: "it은 앞에서 말한 a bike를 다시 가리켜요. 지수가 타는 것은 자전거예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Those are stars.",
        ask: [[0, 0, "대명사"], [2, 2, "명사"]], opts: ["명사", "대명사", "형용사"],
        ex: "Those는 멀리 있는 여러 대상을 가리키는 대명사예요. stars는 별의 이름이라 명사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "The tickets are theirs.",
        ask: [[0, 0, "관사"], [1, 1, "명사"], [3, 3, "대명사"]], opts: ["명사", "동사", "관사", "대명사"],
        ex: "The는 관사이고, tickets는 표라는 이름이에요. theirs는 ‘그 사람들 것’을 한 낱말로 가리키는 대명사예요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 명사 상자나 대명사 상자에 넣어요.", bins: ["명사", "대명사"],
        items: [["<u>We</u> see the sun.", "대명사"], ["We see the <u>sun</u>.", "명사"], ["This is <u>yours</u>.", "대명사"], ["<u>Mina</u> sees us.", "명사"], ["Mina sees <u>us</u>.", "대명사"], ["Those are <u>cups</u>.", "명사"]],
        ex: "sun, Mina, cups는 대상의 이름이에요. We와 us는 사람들을 가리키고, yours는 ‘네 것’을 뜻하는 대명사예요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "이것들은 제 것이에요.", a: "These are mine.",
        ex: "가까운 것 여러 개를 These로 가리켜요. ‘내 것’인 mine을 are 뒤에 붙여 누구의 것인지 알려 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "멀리 있는 의자 여러 개를 ‘저것들’이라고 가리킬 때 those를 쓸 수 있어요.", a: true,
        ex: "말하는 사람과 거리가 있고 여러 개일 때 those로 가리켜요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘Mina sees them.’에서 them은 보는 쪽인 미나를 가리켜요.", a: false,
        ex: "보는 쪽은 Mina예요. them은 미나가 보는 상대를 가리켜요."
      }
    ]
  },
  {
    id: "1-4", stage: 1, title: "동사", en: "Verbs", level: "중1", icon: "🏃",
    goal: "동사를 찾고, be동사와 일반동사, can과 will이 뜻을 어떻게 만드는지 구별할 수 있어요.",
    cards: [
      {
        title: "동사는 문장에 움직임이나 상태를 담아요",
        desc: [
          "대명사 단원에서 She처럼 사람을 가리키는 말을 봤어요.",
          "그 사람이 무엇을 하거나 어떤 상태인지 알려 주는 말은 동사예요.",
          "한국어 ‘노래해요’는 하는 일을 알려 주고, ‘저는 여기 있어요’의 ‘있어요’는 어디에 있는지 알려 줘요."
        ],
        ex: [
          { en: "She sings.", ko: "그녀는 노래해요.", mark: [[1, 1, "동사"]] },
          { en: "I am here.", ko: "저는 여기 있어요.", mark: [[1, 1, "동사"]] }
        ],
        diagram: { type: "pos", words: [["She", "대명사"], ["sings", "동사"]] }
      },
      {
        title: "be동사는 ‘어떤 상태예요?’에 답해요",
        desc: [
          "am, is, are는 be동사의 현재 모양이에요.",
          "‘피곤해요’나 ‘학교에 있어요’처럼 어떤 상태이거나 어디에 있는지를 말할 때 쓸 수 있어요.",
          "같은 뜻을 말해도 I 뒤에는 am, she 뒤에는 is, we 뒤에는 are를 골라요."
        ],
        ex: [
          { en: "I am tired.", ko: "저는 피곤해요.", mark: [[1, 1, "동사"]] },
          { en: "The books are on the desk.", ko: "책들이 책상 위에 있어요.", mark: [[2, 2, "동사"]] }
        ],
        diagram: { type: "table", head: ["누구나 무엇에 대해 말해요?", "be동사", "짧은 예"], rows: [["I", "am", "I am tired."], ["he, she, it, 한 사람·사물", "is", "She is tired."], ["you, we, they, 여러 사람·사물", "are", "We are tired."]] }
      },
      {
        title: "일반동사는 하는 일이나 마음을 전해요",
        desc: [
          "walk처럼 행동을 나타내는 말과 like처럼 마음을 나타내는 말은 일반동사예요.",
          "평소에 하는 일을 말할 때 I나 they 뒤에는 walk를 써요.",
          "같은 일을 he, she, it이나 Mina를 앞에 두고 말할 때는 walks처럼 많은 일반동사에 -s가 붙어요."
        ],
        ex: [
          { en: "I walk to school.", ko: "저는 학교까지 걸어가요.", mark: [[1, 1, "동사"]] },
          { en: "Mina likes music.", ko: "미나는 음악을 좋아해요.", mark: [[1, 1, "동사"]] }
        ],
        diagram: { type: "table", head: ["앞에 오는 말", "평소에 하는 일"], rows: [["I, you, we, they", "walk / like"], ["he, she, it, Mina", "walks / likes"]] }
      },
      {
        title: "can과 will은 뒤의 동사를 도와요",
        desc: [
          "조동사는 뒤에 오는 동사에 뜻을 더해 주는 도우미예요.",
          "can을 쓰면 ‘할 수 있어요’, will을 쓰면 ‘할 거예요’라는 뜻을 더할 수 있어요.",
          "한국어는 ‘헤엄칠 수 있어요’처럼 동작을 먼저 말하지만, 영어는 can을 동작 낱말 앞에 놓아서 can swim이라고 해요."
        ],
        ex: [
          { en: "I can swim.", ko: "저는 헤엄칠 수 있어요.", mark: [[1, 1, "동사"], [2, 2, "동사"]] },
          { en: "I will swim tomorrow.", ko: "저는 내일 헤엄칠 거예요.", mark: [[1, 1, "동사"], [2, 2, "동사"]] }
        ],
        diagram: { type: "table", head: ["도우미", "하는 일", "더해진 뜻"], rows: [["can", "swim", "헤엄칠 수 있어요"], ["will", "swim", "헤엄칠 거예요"]] }
      },
      {
        title: "조동사 뒤에는 동사의 기본 모양을 써요",
        desc: [
          "동사를 사전에서 찾아볼 때의 모양을 여기서는 기본 모양이라고 해요.",
          "평소에 톰이 달린다고 말할 때는 Tom runs라고 해요.",
          "can이나 will이 앞에서 도와주면 동사는 -s를 떼고 기본 모양인 run으로 돌아가요."
        ],
        ex: [
          { en: "Tom runs every day.", ko: "톰은 매일 달려요.", mark: [[1, 1, "동사"]] },
          { en: "Tom can run.", ko: "톰은 달릴 수 있어요.", mark: [[1, 1, "동사"], [2, 2, "동사"]] },
          { en: "Tom will run tomorrow.", ko: "톰은 내일 달릴 거예요.", mark: [[1, 1, "동사"], [2, 2, "동사"]] }
        ],
        diagram: { type: "table", head: ["평소에 해요", "할 수 있어요", "할 거예요"], rows: [["Tom runs.", "Tom can run.", "Tom will run."]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "We are happy.",
        ask: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "형용사"]], opts: ["대명사", "동사", "명사", "형용사"],
        ex: "We는 ‘우리’를 가리키고, are는 우리의 상태를 말할 때 쓰는 be동사예요. happy는 우리가 어떤 상태인지 설명해요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 알맞은 품사 상자에 넣어요.", bins: ["동사", "대명사", "명사"],
        items: [["She <u>dances</u>.", "동사"], ["<u>We</u> are here.", "대명사"], ["The <u>bus</u> is here.", "명사"], ["I <u>am</u> hungry.", "동사"], ["The <u>boys</u> swim.", "명사"], ["<u>They</u> swim.", "대명사"]],
        ex: "dances는 행동을 말하는 일반동사이고 am은 상태를 말할 때 쓰는 be동사예요. We와 They는 사람을 가리키고 bus와 boys는 이름을 나타내요."
      },
      {
        t: "mc", k: "‘그녀는 수영할 수 있어요’가 되도록 골라요.", q: "She ___ swim.", o: ["can", "will", "are", "does"],
        ex: "can을 swim 앞에 넣으면 ‘수영할 수 있어요’라는 뜻이 돼요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Tom likes music and he plays soccer.",
        ask: [[1, 1, "동사"], [2, 2, "명사"], [4, 4, "대명사"], [5, 5, "동사"]], opts: ["동사", "명사", "대명사", "접속사"],
        ex: "likes는 톰의 마음을, plays는 톰이 하는 일을 나타내는 일반동사예요. music은 이름이고 he는 톰을 다시 가리켜요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "저는 사과를 먹을 수 있어요.", a: "I can eat apples.",
        ex: "can을 ‘먹어요’에 해당하는 eat 앞에 놓으면 ‘먹을 수 있어요’가 돼요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘She can jump.’에서 she 뒤에 can이 오면 jump에는 -s를 붙여야 해요.", a: false,
        ex: "can 바로 뒤에는 동사의 기본 모양을 써요. 그래서 이 문장은 can jump라고 해요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "‘저는 배고파요’가 되도록 빈칸에 들어갈 말을 골라요.", q: "I ___ hungry.",
        o: ["am", "is", "are", "be"], ex: "I가 앞에 오고 배고픈 상태를 말하므로 be동사의 am이 알맞아요."
      },
      {
        t: "mc", k: "‘엠마는 오늘 집에 있어요’가 되도록 빈칸에 들어갈 말을 골라요.", q: "Emma ___ at home today.",
        o: ["is", "am", "are", "be"], ex: "Emma 한 사람이 어디에 있는지 말할 때는 be동사의 is를 써요."
      },
      {
        t: "mc", k: "‘저는 내일 전화할 거예요’가 되도록 미래를 나타내는 말을 골라요.", q: "I ___ call tomorrow.",
        o: ["will", "does", "going", "will to"], ex: "will을 call 앞에 놓으면 ‘전화할 거예요’라는 뜻이 돼요."
      },
      {
        t: "mc", k: "‘엠마는 노래할 수 있어요’가 되도록 빈칸에 들어갈 말을 골라요.", q: "Emma can ___.",
        o: ["sing", "sings", "to sing", "singing"], ex: "can 뒤에는 동사의 기본 모양인 sing이 와요. Emma 한 사람을 말해도 can 바로 뒤에서는 -s를 붙이지 않아요."
      },
      {
        t: "mc", k: "미나가 요즘 매일 하는 일을 말해요. walk 뒤에 붙일 것을 골라요.", q: "Mina walk___ to school every day.",
        o: ["s", "es", "ed", "ing"], ex: "walk로 한 사람이 평소에 하는 일을 나타낼 때는 -s를 붙여 walks라고 해요."
      },
      {
        t: "mc", k: "밑줄 친 낱말 중 어떤 상태인지 설명할 때 쓰인 be동사를 골라요.",
        q: "I <u>am</u> <u>tired</u>, but I <u>like</u> this <u>game</u>.", o: ["am", "tired", "like", "game"],
        ex: "am이 ‘피곤하다’는 설명을 I에 이어 주는 be동사예요. like는 ‘좋아해요’라는 뜻의 일반동사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "They are ready.",
        ask: [[0, 0, "대명사"], [1, 1, "동사"], [2, 2, "형용사"]], opts: ["형용사", "동사", "대명사", "명사"],
        ex: "They는 여러 사람을 가리키고, are는 be동사예요. ready는 준비된 상태를 알려 주는 형용사예요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "Jisu can open the window.",
        ask: [[0, 0, "명사"], [2, 2, "동사"], [3, 3, "관사"], [4, 4, "명사"]], opts: ["명사", "동사", "관사", "형용사"],
        ex: "open은 ‘열어요’라는 동사라서 지수가 할 수 있는 일을 알려 줘요. Jisu와 window는 이름이고 the는 관사예요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 알맞은 품사 상자에 넣어요.", bins: ["동사", "형용사"],
        items: [["The soup <u>is</u> hot.", "동사"], ["The soup is <u>hot</u>.", "형용사"], ["Tom <u>knows</u> the answer.", "동사"], ["a <u>tall</u> tree", "형용사"], ["Emma <u>paints</u> a house.", "동사"], ["a <u>short</u> story", "형용사"]],
        ex: "is는 상태를 말할 때 쓰는 be동사이고, knows와 paints는 일반동사예요. hot, tall, short는 대상이 어떤지 설명하는 형용사예요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "톰은 미나에게 전화할 거예요.", a: "Tom will call Mina.",
        ex: "전화할 사람인 Tom 뒤에 will call을 놓아요. 전화를 받을 사람인 Mina는 call 뒤에 와요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘I like music.’의 like는 음악을 가리키는 명사예요.", a: false,
        ex: "like는 ‘좋아해요’라는 뜻을 나타내는 일반동사예요. 달리기 같은 행동뿐 아니라 마음도 동사로 말할 수 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘Tom will help Jisu.’에서 will이 ‘도와줄 거예요’라는 뜻을 더해요.", a: true,
        ex: "will이 help 앞에 와서 앞으로 도와줄 거라고 말해 줘요."
      }
    ]
  },
  {
    id: "1-5", stage: 1, title: "형용사", en: "Adjectives", level: "중1", icon: "🎨",
    goal: "명사 앞에서 꾸며 주거나 be동사 뒤에서 대상을 설명하는 형용사를 찾을 수 있어요.",
    cards: [
      {
        title: "‘어떤 가방?’에 답하는 말",
        desc: [
          "명사인 bag만 들으면 머릿속에 가방이 떠올라요.",
          "small이 붙으면 그 가방이 작다고, blue가 붙으면 파랗다고 그림을 더 자세히 그릴 수 있어요.",
          "그렇게 ‘어떤 가방?’에 답을 더해 주는 말이 형용사예요."
        ],
        ex: [
          { en: "I have a small bag.", ko: "저는 작은 가방을 가지고 있어요.", mark: [[3, 3, "형용사"], [4, 4, "명사"]] },
          { en: "I have a blue bag.", ko: "저는 파란 가방을 가지고 있어요.", mark: [[3, 3, "형용사"], [4, 4, "명사"]] }
        ],
        diagram: { type: "pos", words: [["small", "형용사"], ["bag", "명사"]] }
      },
      {
        title: "명사 앞에 설명을 붙여요",
        desc: [
          "한국어에서 ‘작은’이 ‘개구리’ 앞에 오듯이, 영어에서도 small을 frog 앞에 놓아 꾸며 줄 수 있어요.",
          "개구리의 크기와 색을 함께 말할 때는 a small green frog라고 할 수 있어요.",
          "small과 green은 모두 frog가 어떤지 알려 주는 형용사예요."
        ],
        ex: [{ en: "I see a small green frog.", ko: "작은 초록색 개구리가 보여요.", mark: [[3, 3, "형용사"], [4, 4, "형용사"], [5, 5, "명사"]] }],
        diagram: { type: "pos", words: [["small", "형용사"], ["green", "형용사"], ["frog", "명사"]] }
      },
      {
        title: "be동사 뒤에서 어떤 상태인지 설명해요",
        desc: [
          "지난 단원에서 배운 be동사는 앞의 대상에 뒤의 설명을 이어 주는 다리가 될 수 있어요.",
          "‘엠마는 피곤해요’는 영어로 Emma is tired라고 해요.",
          "tired는 is 뒤에서 엠마가 지금 어떤 상태인지 알려 주는 형용사예요."
        ],
        ex: [
          { en: "Emma is tired.", ko: "엠마는 피곤해요.", mark: [[1, 1, "동사"], [2, 2, "형용사"]] },
          { en: "The shoes are dirty.", ko: "그 신발은 더러워요.", mark: [[2, 2, "동사"], [3, 3, "형용사"]] }
        ],
        diagram: { type: "pos", words: [["Emma", "명사"], ["is", "동사"], ["tired", "형용사"]] }
      },
      {
        title: "같은 형용사를 두 자리에 놓아 봐요",
        desc: [
          "‘차가운 국’처럼 국을 바로 꾸미려면 cold를 soup 앞에 놓아요.",
          "‘국이 차가워요’처럼 국의 상태를 문장으로 말하려면 cold를 is 뒤에 놓아요.",
          "두 자리 모두에서 cold는 국이 어떤지 알려 주는 형용사예요."
        ],
        ex: [
          { en: "I eat cold soup.", ko: "저는 차가운 국을 먹어요.", mark: [[2, 2, "형용사"]] },
          { en: "The soup is cold.", ko: "그 국은 차가워요.", mark: [[3, 3, "형용사"]] }
        ],
        diagram: { type: "table", head: ["형용사의 자리", "영어", "한국어"], rows: [["명사 앞", "cold soup", "차가운 국"], ["be동사 뒤", "The soup is cold.", "그 국은 차가워요."]] }
      },
      {
        title: "무엇을 자세히 설명하는지 물어봐요",
        desc: [
          "‘조용한 강아지’와 ‘조용히 걸어요’를 떠올려 봐요.",
          "quiet는 ‘어떤 강아지?’에, quietly는 ‘어떻게 걸어요?’에 답해요.",
          "사람이나 물건이 어떤지 설명하는 quiet에는 형용사 이름표를 달아요."
        ],
        ex: [
          { en: "A quiet dog waits.", ko: "조용한 강아지가 기다려요.", mark: [[1, 1, "형용사"]] },
          { en: "The dog walks quietly.", ko: "그 강아지는 조용히 걸어요.", mark: [[3, 3, "부사"]] }
        ],
        diagram: { type: "table", head: ["무슨 질문에 답해요?", "낱말", "품사"], rows: [["어떤 강아지?", "quiet", "형용사"], ["어떻게 걸어요?", "quietly", "부사"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "The tall tree is beautiful.",
        ask: [[1, 1, "형용사"], [2, 2, "명사"], [3, 3, "동사"], [4, 4, "형용사"]], opts: ["명사", "동사", "형용사", "부사"],
        ex: "tall은 나무의 높이를, beautiful은 나무의 모습이 아름답다는 점을 알려 줘요. tree는 이름이고 is는 be동사예요."
      },
      {
        t: "sort", k: "밑줄 친 낱말을 알맞은 품사 상자에 넣어요.", bins: ["형용사", "명사", "동사"],
        items: [["a <u>round</u> ball", "형용사"], ["a round <u>ball</u>", "명사"], ["The baby <u>smiles</u>.", "동사"], ["Tom is <u>hungry</u>.", "형용사"], ["a red <u>hat</u>", "명사"], ["The dog <u>is</u> wet.", "동사"]],
        ex: "round와 hungry는 대상이 어떤지 알려 주는 형용사예요. ball과 hat은 이름이고, smiles와 is는 동사예요."
      },
      {
        t: "mc", k: "‘이 방은 따뜻해요’가 되도록 빈칸을 채워요.", q: "This room is ___.",
        o: ["warm", "warms", "warmly", "warming up"],
        ex: "warm이 is 뒤에서 방이 어떤 상태인지 알려 줘요. warming up은 방이 따뜻해지는 중이라는 뜻이에요."
      },
      {
        t: "span", k: "개구리의 크기와 색을 알려 주는 두 형용사를 괄호로 쳐요. 첫 낱말과 끝 낱말을 눌러요.",
        s: "A small green frog jumps.", a: [1, 2],
        ex: "small은 개구리의 크기, green은 개구리의 색을 알려 줘요. small부터 green까지가 개구리를 꾸며 줘요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "저는 빨간 모자를 가지고 있어요.", a: "I have a red hat.",
        ex: "I have 뒤에 가진 물건을 놓아요. ‘빨간 모자’는 red가 hat 앞에서 모자의 색을 알려 주는 a red hat이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘The cat is sleepy.’에서 sleepy는 고양이가 하는 일을 나타내는 동사예요.", a: false,
        ex: "sleepy는 is 뒤에서 고양이가 졸린 상태라고 설명해요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 낱말 중 나뭇잎이 어떤 색인지 알려 주는 형용사를 골라요.",
        q: "Mina <u>finds</u> a <u>red</u> <u>leaf</u> <u>outside</u>.", o: ["red", "leaf", "finds", "outside"],
        ex: "red는 leaf 앞에서 나뭇잎의 색이 빨갛다고 알려 줘요."
      },
      {
        t: "mc", k: "‘저는 따뜻한 우유를 좋아해요’가 되도록 빈칸을 채워요.", q: "I like ___ milk.",
        o: ["warm", "warms", "warmly", "warming"],
        ex: "우유가 따뜻하다고 설명하는 형용사 warm을 milk 앞에 놓아요."
      },
      {
        t: "mc", k: "밑줄 친 형용사가 설명하는 대상을 골라요.", q: "A <u>small</u> dog jumps quickly.",
        o: ["dog", "jumps", "quickly", "small"],
        ex: "small은 dog 바로 앞에서 강아지가 작다고 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 낱말 중 be동사 뒤에서 상태를 설명하는 형용사를 골라요.",
        q: "The <u>bread</u> from the <u>bakery</u> is <u>dry</u> <u>today</u>.", o: ["dry", "bread", "today", "bakery"],
        ex: "dry는 is 뒤에서 빵이 말라 있다고 설명해요. today는 언제 그런지 알려 줘요."
      },
      {
        t: "mc", k: "두 예문에 공통으로 나온 형용사를 골라요.", q: "I see a big dog. The dog is big.",
        o: ["big", "dog", "see", "the"],
        ex: "첫 문장의 big은 dog 앞에서, 두 번째 문장의 big은 is 뒤에서 강아지가 크다고 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "A young bird sits on a high branch.",
        ask: [[1, 1, "형용사"], [2, 2, "명사"], [3, 3, "동사"], [6, 6, "형용사"]], opts: ["형용사", "명사", "동사", "부사"],
        ex: "young은 새가 어리다고, high는 가지가 높은 곳에 있다고 설명해요. bird는 새의 이름이고 sits는 새가 하는 일을 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 낱말에 품사 이름표를 붙여요.", s: "The bus is full.",
        ask: [[1, 1, "명사"], [2, 2, "동사"], [3, 3, "형용사"]], opts: ["명사", "동사", "형용사", "부사"],
        ex: "bus는 이름이고, is는 be동사예요. full은 버스가 꽉 찬 상태라고 설명해요."
      },
      {
        t: "sort", k: "밑줄 친 말이 대상이 어떤지 설명하면 형용사, 행동을 어떻게 하는지 설명하면 부사 상자에 넣어요.",
        bins: ["형용사", "부사"],
        items: [["a <u>soft</u> blanket", "형용사"], ["speaks <u>softly</u>", "부사"], ["a <u>slow</u> train", "형용사"], ["walks <u>slowly</u>", "부사"], ["a <u>quick</u> reply", "형용사"], ["replies <u>quickly</u>", "부사"]],
        ex: "soft, slow, quick은 담요와 기차와 대답이 어떤지 설명해요. softly, slowly, quickly는 말하기와 걷기와 대답하기를 어떻게 하는지 설명해요."
      },
      {
        t: "span", k: "코트의 길이와 색을 알려 주는 두 형용사를 괄호로 쳐요. 첫 낱말과 끝 낱말을 눌러요.",
        s: "Emma wears a long black coat.", a: [3, 4],
        ex: "coat 앞의 long과 black이 코트가 길고 검은색이라고 설명해요. long부터 black까지를 골라요."
      },
      {
        t: "span", k: "의자가 ‘낡고 더럽다’는 설명에 해당하는 범위를 괄호로 쳐요. 첫 낱말과 끝 낱말을 눌러요.",
        s: "The chairs are old and dirty.", a: [3, 5],
        ex: "are 뒤의 old and dirty가 의자들의 상태를 알려 줘요. old와 dirty라는 두 형용사를 and가 이어 줘요."
      },
      {
        t: "order", k: "한국어 뜻에 맞게 낱말을 놓아 문장을 만들어요.", ko: "그 물은 차가워요.", a: "The water is cold.",
        ex: "어떤 것이 차가운지 먼저 말해요. The water 뒤에 is cold를 놓아 물의 상태를 설명해요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 눌러요.",
        q: "‘A blue cup is here.’와 ‘The cup is blue.’에서 blue는 두 문장 모두 형용사예요.", a: true,
        ex: "첫 문장에서는 blue가 cup 앞에 있고, 둘째 문장에서는 is 뒤에 있어요. 두 자리에서 모두 컵의 색을 설명해요."
      }
    ]
  }
);
