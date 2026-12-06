window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "2-8", stage: 2, title: "1형식과 2형식 자세히", en: "Patterns 1 and 2 in Detail", level: "중2", icon: "🚦",
    goal: "장소나 때를 더하는 수식어와 주어의 상태를 알려 주는 보어를 구별할 수 있어요.",
    cards: [
      {
        title: "장소와 때는 기차에 덧붙이는 칸이에요",
        desc: [
          "2-6에서 본 1형식에 ‘어디로?’나 ‘언제?’에 답하는 칸을 붙여 봐요.",
          "‘새들이 날았어요’에 ‘호수 위로’를 더하듯이, Birds flew에 over the lake를 붙이면 어디로 날았는지 알 수 있어요.",
          "이렇게 장소나 때를 더하는 낱말 덩어리를 부사구라고 해요. 문장 기차에서는 수식어 한 칸으로 묶어요."
        ],
        ex: [
          { en: "Birds flew over the lake.", ko: "새들이 호수 위로 날아갔어요.", mark: [[2, 4, "수식어"]] },
          { en: "Go to the library.", ko: "도서관으로 가세요.", mark: [[1, 3, "수식어"]] }
        ],
        diagram: { type: "blocks", parts: [["Birds", "주어"], ["flew", "동사"], ["over the lake.", "수식어"]] },
        tip: "Go로 시작하는 지시에서는 듣는 사람에게 하는 말이라 you를 따로 쓰지 않아요."
      },
      {
        title: "새로 발견한 것을 There is로 소개해요",
        desc: [
          "손가락으로 가리키며 ‘책상 위에 컵이 있어요’라고 알려 주는 장면을 떠올려 봐요.",
          "영어에서는 There is로 시작해 a cup을 소개하고, on the desk로 위치를 덧붙일 수 있어요.",
          "이 예처럼 물건이 하나면 There is, 여러 개면 There are를 써요."
        ],
        ex: [
          { en: "There is a cup on the desk.", ko: "책상 위에 컵이 하나 있어요." },
          { en: "There are two cups on the desk.", ko: "책상 위에 컵이 두 개 있어요." }
        ]
      },
      {
        title: "be와 become은 주어의 상태를 이어 줘요",
        desc: [
          "‘방이 조용해요’와 ‘방이 조용해졌어요’를 비교해 봐요.",
          "is는 지금 방의 상태를, became은 바뀐 뒤 방의 상태를 quiet에 이어 줘요.",
          "quiet은 방이 어떠한지 알려 주는 보어예요. 주어 칸에 붙이는 상태 이름표처럼 생각해 봐요."
        ],
        ex: [
          { en: "The room is quiet.", ko: "방이 조용해요.", mark: [[3, 3, "보어"]] },
          { en: "The room became quiet.", ko: "방이 조용해졌어요.", mark: [[3, 3, "보어"]] }
        ],
        diagram: { type: "blocks", parts: [["The room", "주어"], ["became", "동사"], ["quiet.", "보어"]] }
      },
      {
        title: "감각으로 느낀 상태에는 형용사를 써요",
        desc: [
          "‘수프 맛이 좋아요’를 말할 때 good은 수프의 맛이 어떠한지 알려 줘요.",
          "taste 뒤의 good은 주어를 설명하는 형용사예요. 이 자리에 동작의 방식을 말하는 부사 well을 쓰면 ‘맛이 좋다’는 뜻이 되지 않아요.",
          "look, sound, smell, feel도 이처럼 주어가 어떻게 보이고, 들리고, 냄새나고, 느껴지는지 말할 때 형용사와 이어져요."
        ],
        ex: [
          { en: "The soup tastes good.", ko: "수프 맛이 좋아요.", mark: [[3, 3, "보어"]] },
          { en: "Your idea sounds great.", ko: "네 아이디어가 멋지게 들려요.", mark: [[3, 3, "보어"]] }
        ],
        diagram: { type: "blocks", parts: [["The soup", "주어"], ["tastes", "동사"], ["good.", "보어"]] },
        tip: "look이 ‘보다’라는 동작을 말할 때도 있어요. Mina looked carefully at the map.에서는 carefully가 미나가 지도를 살펴본 방식을 말해요."
      },
      {
        title: "동사 뒤 칸이 답하는 질문을 살펴봐요",
        desc: [
          "동사 뒤를 읽고 ‘언제, 어디서 일어났어요?’에 답하는지, ‘주어가 어떤가요?’에 답하는지 물어 봐요.",
          "‘수업 뒤에’가 움직임의 때를 알려 준다면 수식어예요. ‘부드럽게 느껴져요’에서 부드러운 것은 천이므로 soft가 보어예요."
        ],
        ex: [
          { en: "We waited after class.", ko: "우리는 수업 뒤에 기다렸어요.", mark: [[2, 3, "수식어"]] },
          { en: "The cloth feels soft.", ko: "이 천은 만지면 부드러워요.", mark: [[3, 3, "보어"]] }
        ],
        diagram: {
          type: "table", head: ["형식", "이렇게 쓰는 동사", "이어지는 말의 예"],
          rows: [
            ["1형식", "go, fly, arrive, wait", "go to school / arrive after lunch"],
            ["2형식", "be, become", "is quiet / became cold"],
            ["2형식", "look, sound, smell", "looks tired / sounds fun / smells sweet"],
            ["2형식", "taste, feel", "tastes salty / feels soft"]
          ]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Our dog slept after lunch.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 4, "수식어"]], opts: ["주어", "동사", "보어", "수식어"],
        ex: "잠을 잔 Our dog가 주어이고 slept가 동사예요. after lunch는 개가 언제 잤는지 알려 주는 수식어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "The soup tastes salty.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]], opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "The soup이 주어, tastes가 동사예요. salty는 수프 맛이 어떠한지 알려 주는 보어예요."
      },
      {
        t: "span", k: "아기가 어디서 웃었는지 알려 주는 수식어 전체의 처음과 끝을 눌러요.",
        s: "The baby laughed in the park.", a: [3, 5],
        ex: "‘공원에서’라는 뜻을 담으려면 in부터 park까지 함께 묶어요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["보어", "수식어"],
        items: [
          ["The sky became <u>dark</u>.", "보어"],
          ["The bus arrived <u>after lunch</u>.", "수식어"],
          ["The students waited <u>outside</u>.", "수식어"],
          ["Mina's idea sounds <u>great</u>.", "보어"],
          ["The sand feels <u>warm</u>.", "보어"],
          ["We ran <u>before breakfast</u>.", "수식어"]
        ],
        ex: "dark, great, warm은 주어가 어떠한지 알려 줘요. after lunch, outside, before breakfast는 동작의 때나 장소를 더해요."
      },
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "The children laughed in the yard.", o: ["1형식", "2형식", "3형식", "4형식"],
        ex: "아이들이 웃었다는 핵심은 The children laughed로 완성돼요. in the yard는 장소를 더하는 칸이어서 형식은 1형식이에요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "그 우유는 신맛이 나요.", a: "The milk tastes sour.",
        ex: "맛이 어떤지 말하는 sour는 The milk의 상태를 설명하므로 tastes 뒤에 놓아요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "The classroom became warm.", o: ["2형식", "1형식", "3형식", "5형식"],
        ex: "warm이 교실이 어떤 상태가 됐는지 알려 줘요. 주어를 설명하는 보어가 있으므로 2형식이에요."
      },
      {
        t: "mc", k: "‘그 수건은 만지면 부드러워요’라는 뜻이 되도록 빈칸을 채워요.",
        q: "The towel feels ___.", o: ["soft", "softly", "softness", "soften"],
        ex: "수건의 촉감이 어떤지 형용사 soft로 말해요. softly는 동작의 방식을 나타내는 부사예요."
      },
      {
        t: "mc", k: "‘상자 안에 달걀이 하나 있어요’라는 뜻이 되도록 빈칸을 채워요.",
        q: "There ___ an egg in the box.", o: ["is", "are", "am", "be"],
        ex: "an egg는 달걀 하나예요. 물건 하나가 있다고 지금 알려 줄 때는 There is로 시작해요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "My friends arrived after dinner.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 4, "수식어"]], opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "My friends가 주어이고 arrived가 동사예요. after dinner는 친구들이 언제 도착했는지 알려 줘요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Your plan sounds good.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]], opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "Your plan이 주어이고 sounds가 동사예요. good은 그 계획이 어떻게 들리는지 알려 주는 보어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "The scarf feels soft.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]], opts: ["주어", "동사", "보어", "수식어"],
        ex: "The scarf가 주어, feels가 동사예요. soft는 목도리가 만졌을 때 어떤지 알려 주는 보어예요."
      },
      {
        t: "span", k: "버스가 언제 도착했는지 알려 주는 수식어 전체의 처음과 끝을 눌러요.",
        s: "The bus arrived before noon.", a: [3, 4],
        ex: "before noon을 함께 묶어야 ‘정오 전에’라는 뜻이 돼요."
      },
      {
        t: "span", k: "톰이 어떻게 보이는지 알려 주는 보어 전체의 처음과 끝을 눌러요.",
        s: "Tom looks very tired.", a: [2, 3],
        ex: "tired에 very까지 붙여서 톰이 ‘아주 피곤해’ 보인다고 말해요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["보어", "수식어"],
        items: [
          ["The water feels <u>cold</u>.", "보어"],
          ["Tom smiled <u>after the game</u>.", "수식어"],
          ["The street became <u>busy</u>.", "보어"],
          ["The ducks swam <u>under the bridge</u>.", "수식어"],
          ["Jisu coughed <u>during class</u>.", "수식어"],
          ["The lemons taste <u>sour</u>.", "보어"]
        ],
        ex: "물, 거리, 레몬이 어떤지 알려 주는 말은 보어예요. 동작이 언제 또는 어디서 일어났는지 알려 주는 말은 수식어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The flowers smell nice.에서 nice는 수식어예요.", a: false,
        ex: "nice는 꽃의 냄새가 어떠한지 말해요. 주어인 꽃을 설명하는 보어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The dog barked at night.에서 at night를 빼도 개가 짖었다는 문장이 돼요.", a: true,
        ex: "The dog barked만으로도 개가 짖었다는 뜻이 완성돼요. at night는 그 일을 한 때를 더해요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "엠마는 선생님이 되었어요.", a: "Emma became a teacher.",
        ex: "became 뒤에 a teacher를 놓아 엠마가 무엇이 되었는지 알려 줘요."
      }
    ]
  },
  {
    id: "2-9", stage: 2, title: "3형식과 4형식 바꾸기", en: "Switching Between Patterns 3 and 4", level: "중2", icon: "📮",
    goal: "동사에 맞춰 to, for, of를 고르고 받는 사람의 자리를 바꿀 수 있어요.",
    cards: [
      {
        title: "받는 사람을 뒤에 놓을 때 쓰는 to",
        desc: [
          "2-7에서 배운 4형식에서 ‘무엇을’에 해당하는 칸을 사람보다 먼저 말해 볼까요?",
          "‘엠마에게 사진을 보냈어요’와 ‘사진을 엠마에게 보냈어요’처럼 사진과 엠마의 순서를 바꿔도 받는 사람은 같아요.",
          "give, send, show로 3형식을 만들 때는 사진을 목적어 칸에 놓고, 받는 사람 앞에 화살표처럼 to를 붙여요."
        ],
        ex: [
          { en: "Mina sent Emma a photo.", ko: "미나는 엠마에게 사진을 보냈어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] },
          { en: "Mina sent a photo to Emma.", ko: "미나는 사진을 엠마에게 보냈어요.", mark: [[2, 3, "목적어"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["sent", "동사"], ["Emma", "간접목적어"], ["a photo.", "직접목적어"]] }
      },
      {
        title: "누구 몫인지 알려 주는 for",
        desc: [
          "‘톰에게 샌드위치를 만들어 줬어요’에는 ‘톰 몫으로 만들었어요’라는 뜻이 담겨 있어요.",
          "만들거나 사거나 요리해 주는 일을 make, buy, cook으로 말할 때는 ‘누구를 위해?’라는 메모처럼 for를 써요.",
          "3형식으로 바꾸면 만든 것, 산 것, 요리한 것을 먼저 말하고, for 뒤에 그 사람을 놓아요."
        ],
        ex: [
          { en: "Jisu made Tom a sandwich.", ko: "지수는 톰에게 샌드위치를 만들어 줬어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] },
          { en: "Jisu made a sandwich for Tom.", ko: "지수는 톰을 위해 샌드위치를 만들었어요.", mark: [[2, 3, "목적어"]] }
        ],
        diagram: { type: "blocks", parts: [["Jisu", "주어"], ["made", "동사"], ["Tom", "간접목적어"], ["a sandwich.", "직접목적어"]] }
      },
      {
        title: "질문을 받을 사람 앞에는 of를 쓸 수 있어요",
        desc: [
          "‘미나에게 질문 하나를 했어요’는 ask Mina a question이라고 할 수 있어요.",
          "질문을 먼저 말하면 ask a question of Mina가 돼요. of 뒤에 질문을 받는 상대를 놓아요.",
          "of를 쓰는 표현은 조금 격식을 차린 말이에요. 두 문장에서 누구에게 질문하는지는 같아요."
        ],
        ex: [
          { en: "Emma asked Mina a question.", ko: "엠마는 미나에게 질문을 하나 했어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] },
          { en: "Emma asked a question of Mina.", ko: "엠마는 질문 하나를 미나에게 했어요.", mark: [[2, 3, "목적어"]] }
        ],
        diagram: { type: "blocks", parts: [["Emma", "주어"], ["asked", "동사"], ["Mina", "간접목적어"], ["a question.", "직접목적어"]] }
      },
      {
        title: "explain과 say는 사람 칸을 바로 붙일 수 없어요",
        desc: [
          "한국어로 ‘톰에게 규칙을 설명했어요’라고 해도 영어의 explain 뒤에 곧바로 Tom과 the rule을 이 순서로 놓을 수 없어요.",
          "explain과 say는 ‘누구에게’를 덧붙일 때 to를 써요. 무엇을 설명하거나 말했는지 먼저 놓으면 자연스러워요."
        ],
        ex: [
          { en: "Jisu explained the rule to Tom.", ko: "지수는 그 규칙을 톰에게 설명했어요.", mark: [[2, 3, "목적어"]] },
          { en: "Mina said hello to Emma.", ko: "미나는 엠마에게 인사했어요." }
        ]
      },
      {
        title: "동사를 보고 사람 앞에 붙일 말을 골라요",
        desc: [
          "사람 칸을 뒤로 옮길 때는 동사를 먼저 확인해요. 주거나 보여 주면 to, 만들어 주면 for, 질문을 먼저 말하는 ask 표현에는 of를 쓸 수 있어요.",
          "우리말에서는 ‘~에게’가 여러 상황에 두루 쓰여요. 영어에서는 send a card to Tom, buy a card for Tom처럼 하는 일에 따라 다른 말을 붙여요."
        ],
        ex: [
          { en: "Tom gave me a book.", ko: "톰은 나에게 책을 줬어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] },
          { en: "Tom gave a book to me.", ko: "톰은 책 한 권을 나에게 줬어요.", mark: [[2, 3, "목적어"]] }
        ],
        diagram: {
          type: "table", head: ["동사", "4형식 표현", "3형식 표현"],
          rows: [
            ["give, send, show", "give Tom a book", "give a book to Tom"],
            ["make, buy, cook", "buy Tom a hat", "buy a hat for Tom"],
            ["ask", "ask Tom a question", "ask a question of Tom"],
            ["explain, say", "쓸 수 없어요", "explain the rule to Tom / say hello to Tom"]
          ]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Emma sent her friend a letter.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "간접목적어"], [4, 5, "직접목적어"]],
        opts: ["주어", "동사", "간접목적어", "직접목적어", "보어"],
        ex: "편지를 보낸 Emma가 주어이고 sent가 동사예요. 편지를 받은 her friend는 간접목적어, 보낸 편지 a letter는 직접목적어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Jisu explained the answer.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"]], opts: ["주어", "동사", "목적어", "간접목적어", "보어"],
        ex: "Jisu가 주어이고 explained가 동사예요. 무엇을 설명했는지 알려 주는 the answer가 목적어예요."
      },
      {
        t: "span", k: "누구에게 사진을 보여 줬는지 알려 주는 덩어리의 처음과 끝을 눌러요. to도 포함해요.",
        s: "Jisu showed the picture to Emma.", a: [4, 5],
        ex: "받는 사람 Emma를 뒤에 놓았으므로 to부터 Emma까지가 ‘엠마에게’예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["간접목적어", "직접목적어"],
        items: [
          ["Tom gave <u>Emma</u> a pen.", "간접목적어"],
          ["Jisu sent Mina <u>a card</u>.", "직접목적어"],
          ["Emma showed <u>us</u> a photo.", "간접목적어"],
          ["Dad cooked Mina <u>dinner</u>.", "직접목적어"],
          ["Mom bought <u>Tom</u> a hat.", "간접목적어"],
          ["Mina asked Tom <u>a question</u>.", "직접목적어"]
        ],
        ex: "받는 사람이나 질문을 받는 상대는 간접목적어예요. 건네거나 만들어 준 것, 또는 물어본 질문은 직접목적어예요."
      },
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "Mina cooked Tom dinner.", o: ["4형식", "2형식", "3형식", "5형식"],
        ex: "cooked 뒤의 Tom은 저녁을 받을 사람이고 dinner는 요리한 것이에요. 목적어 두 칸이 이어지는 4형식이에요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "미나는 나에게 지도를 보여 줬어요.", a: "Mina showed me a map.",
        ex: "showed 뒤에 지도를 본 사람 me를 놓고, 보여 준 것 a map을 그다음에 놓아요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "Jisu asked Emma a question.", o: ["4형식", "2형식", "3형식", "5형식"],
        ex: "Emma는 질문을 받는 사람, a question은 지수가 한 질문이에요. 두 목적어가 있으므로 4형식이에요."
      },
      {
        t: "mc", k: "Mina made Tom a bag.과 같은 뜻이 되도록 빈칸을 채워요.",
        q: "Mina made a bag ___ Tom.", o: ["for", "from", "with", "near"],
        ex: "미나는 톰 몫으로 가방을 만들었어요. make 뒤에서 만든 것을 먼저 말하면 그 사람 앞에 for를 써요."
      },
      {
        t: "mc", k: "‘미나가 톰에게 그 규칙을 설명했어요’라는 뜻이 되도록 빈칸을 채워요.",
        q: "Mina explained the rule ___.", o: ["to Tom", "of Tom", "at Tom", "from Tom"],
        ex: "explain 뒤에 설명한 내용인 the rule을 놓고, 설명을 들은 사람 Tom 앞에 to를 써요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Jisu asked him a question.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "간접목적어"], [3, 4, "직접목적어"]],
        opts: ["주어", "동사", "간접목적어", "직접목적어", "보어"],
        ex: "Jisu가 주어, asked가 동사예요. 질문을 받은 him이 간접목적어이고 질문인 a question이 직접목적어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Tom showed us the photos.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "간접목적어"], [3, 4, "직접목적어"]],
        opts: ["주어", "동사", "간접목적어", "직접목적어", "수식어"],
        ex: "Tom이 주어이고 showed가 동사예요. 사진을 본 us는 간접목적어, 보여 준 the photos는 직접목적어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Mina read the letter.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"]], opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "Mina가 주어이고 read가 동사예요. 읽은 것인 the letter가 목적어예요."
      },
      {
        t: "span", k: "저녁을 누구 몫으로 요리했는지 알려 주는 덩어리의 처음과 끝을 눌러요. for도 포함해요.",
        s: "Emma cooked dinner for Tom.", a: [3, 4],
        ex: "‘톰을 위해’는 for Tom이에요. for와 Tom을 함께 묶어요."
      },
      {
        t: "span", k: "누가 질문을 받았는지 알려 주는 덩어리의 처음과 끝을 눌러요. of도 포함해요.",
        s: "Tom asked a question of the teacher.", a: [4, 6],
        ex: "질문을 받는 상대는 the teacher예요. of를 붙인 of the teacher가 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["주어", "간접목적어", "직접목적어"],
        items: [
          ["<u>The teacher</u> gave us new books.", "주어"],
          ["Tom showed Emma <u>his drawing</u>.", "직접목적어"],
          ["Jisu made <u>her brother</u> a sandwich.", "간접목적어"],
          ["<u>Emma</u> bought her dad a scarf.", "주어"],
          ["Mina sent her cousin <u>a postcard</u>.", "직접목적어"],
          ["Tom asked <u>his sister</u> a question.", "간접목적어"]
        ],
        ex: "그 일을 한 사람은 주어예요. 받은 사람은 간접목적어, 주거나 보여 주거나 말한 내용은 직접목적어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "say로 4형식을 만들면 say 뒤에 듣는 사람과 말한 내용을 차례대로 나란히 놓을 수 있어요.", a: false,
        ex: "say 뒤에 두 목적어를 나란히 두는 4형식을 쓸 수 없어요. Mina said hello to Emma.처럼 듣는 사람 앞에 to를 써요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Emma sent Jisu a photo.와 Emma sent a photo to Jisu.에서 사진을 받은 사람은 같아요.", a: true,
        ex: "두 문장 모두 사진을 받은 사람이 Jisu예요. 사람을 뒤에 놓은 문장에서는 이름 앞에 to를 써요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "톰은 그녀에게 모자를 사 줬어요.", a: "Tom bought her a hat.",
        ex: "bought 뒤에 모자를 사 준 상대인 her를 놓고, 산 물건 a hat을 그다음에 놓아요."
      }
    ]
  },
  {
    id: "2-10", stage: 2, title: "5형식과 목적격보어", en: "Pattern 5 and Object Complements", level: "중3", icon: "🧩",
    goal: "5형식의 마지막 칸에서 목적어의 이름이나 상태, 목적어와 이어지는 동작을 찾아요.",
    cards: [
      {
        title: "목적어에 이름이나 상태를 붙여요",
        desc: [
          "2-7에서 본 마지막 칸에 한국어로 ‘~라고’ 또는 ‘~하게’를 붙여 읽어 봐요. 동사에 따라 이 칸이 이름을 붙이거나 상태를 설명해요.",
          "call을 쓰면 ‘우리 토끼를 스노볼이라고 불러요’처럼 이름을 나타내는 명사가 들어가요.",
          "keep 뒤의 open은 문을 계속 어떤 상태로 두는지, find 뒤의 easy는 시험이 어떻다고 느꼈는지 알려 줘요. 두 문장에서는 상태를 말하는 형용사가 목적격보어 칸에 들어가요."
        ],
        ex: [
          { en: "We call our rabbit Snowball.", ko: "우리는 우리 토끼를 스노볼이라고 불러요.", mark: [[4, 4, "목적격보어"]] },
          { en: "We keep the door open.", ko: "우리는 문을 열어 둬요.", mark: [[4, 4, "목적격보어"]] },
          { en: "I found the test easy.", ko: "나는 시험이 쉽다고 느꼈어요.", mark: [[4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["We", "주어"], ["call", "동사"], ["our rabbit", "목적어"], ["Snowball.", "목적격보어"]] }
      },
      {
        title: "want, ask, tell 뒤에서 누가 무엇을 할까요?",
        desc: [
          "‘나는 톰이 우리와 함께하길 바라요’에서 바라는 사람은 나이고, 함께할 사람은 톰이에요.",
          "영어에서는 want 뒤에 그 사람을 놓고, to join us처럼 ‘to + 동사원형’으로 그 사람이 할 일을 이어 줘요. 이 모양을 to부정사라고 해요.",
          "누군가에게 부탁하는 ask나 무엇을 하라고 말하는 tell에서도 그 사람 뒤에 to부정사를 놓아요.",
          "앞 단원에서 to Tom은 받는 사람을 가리켰어요. 이번에는 to join처럼 to 뒤에 동사가 와서 할 일을 알려 줘요."
        ],
        ex: [
          { en: "I want Tom to join us.", ko: "나는 톰이 우리와 함께하길 바라요.", mark: [[3, 5, "목적격보어"]] },
          { en: "I asked Emma to wait.", ko: "나는 엠마에게 기다려 달라고 부탁했어요.", mark: [[3, 4, "목적격보어"]] },
          { en: "Emma told me to sit down.", ko: "엠마는 나에게 앉으라고 했어요.", mark: [[3, 5, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["I", "주어"], ["want", "동사"], ["Tom", "목적어"], ["to join us.", "목적격보어"]] }
      },
      {
        title: "make, have, let은 동사의 기본 모양을 붙여요",
        desc: [
          "‘우리를 웃게 했어요’, ‘나에게 설거지를 시켰어요’, ‘내가 타게 해 줬어요’에는 누군가가 동작을 하게 되는 장면이 담겨 있어요.",
          "이 뜻으로 make, have, let을 쓸 때는 목적어 바로 뒤에 laugh, wash, ride처럼 to를 붙이지 않은 동사원형을 놓아요.",
          "made us laugh에서는 우리가 웃어요. 동작을 하는 사람을 찾으면 마지막 칸이 누구와 이어지는지 보여요."
        ],
        ex: [
          { en: "The joke made us laugh.", ko: "그 농담은 우리를 웃게 했어요.", mark: [[4, 4, "목적격보어"]] },
          { en: "Mom had me wash the dishes.", ko: "엄마는 나에게 설거지를 시켰어요.", mark: [[3, 5, "목적격보어"]] },
          { en: "Dad let me ride his bike.", ko: "아빠는 내가 아빠 자전거를 타게 해 줬어요.", mark: [[3, 5, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["The joke", "주어"], ["made", "동사"], ["us", "목적어"], ["laugh.", "목적격보어"]] }
      },
      {
        title: "보고 들은 동작은 모양을 바꿔 보여 줄 수 있어요",
        desc: [
          "see나 hear 뒤에서 cross나 sing처럼 동사원형을 쓰면 길을 건너는 일이나 노래하는 일을 보거나 들었다고 말할 수 있어요.",
          "crossing처럼 -ing를 쓰면 길을 건너고 있는 장면을 카메라로 찍듯 보여 줘요.",
          "called처럼 과거분사를 쓰는 경우도 있어요. heard my name called에서는 내 이름이 누군가에게 불리는 걸 들은 거예요."
        ],
        ex: [
          { en: "I saw Tom cross the street.", ko: "나는 톰이 길을 건너는 것을 봤어요.", mark: [[3, 5, "목적격보어"]] },
          { en: "I saw Tom crossing the street.", ko: "나는 톰이 길을 건너고 있는 모습을 봤어요.", mark: [[3, 5, "목적격보어"]] },
          { en: "I heard my name called.", ko: "나는 내 이름이 불리는 걸 들었어요.", mark: [[4, 4, "목적격보어"]] }
        ]
      },
      {
        title: "동사와 뜻이 마지막 칸의 모양을 정해요",
        desc: [
          "마지막 칸을 채울 때 동사와 뜻을 함께 확인해요. 같은 make라도 me happy는 내 상태를, me laugh는 내가 하는 동작을 알려 줘요.",
          "‘누가 행복해요?’, ‘누가 웃어요?’를 물어 보면 두 경우 모두 바로 앞 목적어인 me와 이어져요."
        ],
        ex: [
          { en: "Music makes me happy.", ko: "음악은 나를 행복하게 해 줘요.", mark: [[3, 3, "목적격보어"]] },
          { en: "That joke makes me laugh.", ko: "저 농담은 나를 웃게 해요.", mark: [[4, 4, "목적격보어"]] }
        ],
        diagram: {
          type: "table", head: ["동사", "목적격보어 모양", "표현의 예"],
          rows: [
            ["call, make", "이름이나 역할을 나타내는 명사", "call him Max / make her our captain"],
            ["make, keep, find", "상태를 나타내는 형용사", "make her happy / keep it clean / find it easy"],
            ["want, ask, tell", "to + 동사원형", "tell her to wait"],
            ["make, have, let", "동사원형", "let him go"],
            ["see, hear", "동사원형, -ing, 과거분사", "hear him sing / hear him singing / hear my name called"]
          ]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "The story made us sad.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "목적어"], [4, 4, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "The story가 주어이고 made가 동사예요. 목적어 us가 어떤 상태가 됐는지 sad가 알려 줘요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "We made Jisu our captain.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "목적어"], [3, 4, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "We가 주어, made가 동사이고 주장으로 삼은 사람은 목적어 Jisu예요. 지수가 맡게 된 역할인 our captain은 목적격보어예요."
      },
      {
        t: "span", k: "미나가 우리에게 하라고 말한 동작을 to부터 끝까지 묶어요.",
        s: "Mina told us to close the door.", a: [3, 6],
        ex: "우리에게 하라고 한 일은 문을 닫는 일이에요. to close the door를 통째로 묶어요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["목적어", "목적격보어"],
        items: [
          ["We call <u>the puppy</u> Max.", "목적어"],
          ["The song made Jisu <u>happy</u>.", "목적격보어"],
          ["Mina keeps <u>her desk</u> clean.", "목적어"],
          ["Tom found the game <u>easy</u>.", "목적격보어"],
          ["We keep the windows <u>open</u>.", "목적격보어"],
          ["They call <u>the rabbit</u> Snowy.", "목적어"]
        ],
        ex: "동사가 받는 대상은 목적어예요. 그 대상의 이름이나 상태를 알려 주는 말은 목적격보어예요."
      },
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "We keep the kitchen clean.", o: ["5형식", "2형식", "3형식", "4형식"],
        ex: "the kitchen이 목적어이고 clean이 부엌의 상태를 설명해요. 목적어 뒤에 목적격보어가 와서 5형식이에요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "그 농담은 그를 웃게 했어요.", a: "The joke made him laugh.",
        ex: "made 뒤에 웃은 사람인 him을 놓고 동사원형 laugh를 이어 줘요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "The coach made us run.", o: ["5형식", "2형식", "3형식", "4형식"],
        ex: "us가 목적어이고 달리는 사람도 우리예요. run이 목적어가 하는 동작을 알려 주는 목적격보어이므로 5형식이에요."
      },
      {
        t: "mc", k: "‘아빠가 나에게 기다려 달라고 했어요’라는 뜻이 되도록 빈칸을 채워요.",
        q: "Dad asked me ___.", o: ["to wait", "waiting", "to waited", "to waiting"],
        ex: "ask로 부탁할 때는 부탁받은 사람 뒤에 to와 동사원형을 놓아요. 그래서 me 뒤에 to wait가 와요."
      },
      {
        t: "mc", k: "영어 문장과 뜻이 같은 말을 골라요.", q: "I heard my name called.",
        o: ["내 이름이 불리는 걸 들었어요.", "내가 다른 사람의 이름을 불렀어요.", "내가 내 이름을 큰 소리로 불렀어요.", "다른 사람의 이름이 불리는 걸 들었어요."],
        ex: "called는 my name에 어떤 일이 있었는지 알려 줘요. 누군가가 내 이름을 부르는 걸 들었다는 뜻이에요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Mina found the book easy.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"], [4, 4, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "Mina가 주어이고 found가 동사예요. 책이 쉽다고 느꼈으므로 the book이 목적어이고 easy는 그 책의 상태를 말하는 목적격보어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Dad let us play.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "목적어"], [3, 3, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "Dad가 주어이고 let이 동사예요. 목적어 us가 하도록 허락받은 동작인 play가 목적격보어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Emma wants me to sing.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "목적어"], [3, 4, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "Emma가 주어이고 wants가 동사예요. 목적어 me가 무엇을 하길 바라는지 목적격보어 to sing이 알려 줘요."
      },
      {
        t: "span", k: "새가 무엇을 하고 있었는지 보여 주는 -ing 덩어리 전체의 처음과 끝을 눌러요.",
        s: "I saw a bird flying over the trees.", a: [4, 7],
        ex: "본 장면은 새가 나무들 위로 날고 있는 모습이에요. flying부터 trees까지 묶어요."
      },
      {
        t: "span", k: "톰이 나에게 하라고 말한 동작을 to부터 끝까지 묶어요.",
        s: "Tom told me to call him.", a: [3, 5],
        ex: "내가 할 일은 그에게 전화하는 일이에요. to call him이 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["보어", "목적격보어"],
        items: [
          ["The soup tastes <u>good</u>.", "보어"],
          ["The sun made the room <u>warm</u>.", "목적격보어"],
          ["They call the baby <u>Sam</u>.", "목적격보어"],
          ["Tom became <u>angry</u>.", "보어"],
          ["The music sounds <u>loud</u>.", "보어"],
          ["We keep our hands <u>clean</u>.", "목적격보어"]
        ],
        ex: "주어의 상태를 알려 주면 보어예요. 앞에 나온 목적어의 상태나 이름을 알려 주면 목적격보어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I saw Emma running.의 running은 엠마가 달리고 있는 장면을 보여 줘요.", a: true,
        ex: "running은 내가 본 장면을 알려 줘요. 그때 달리고 있었던 사람은 Emma예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "‘~하게 시켰어요’라는 뜻으로 have를 쓰면 have + 사람 + to + 동사원형 순서가 돼요.", a: false,
        ex: "Mom had me wash the dishes.처럼 have로 시킨 일을 말할 때는 사람 뒤에 to 없이 동사원형을 놓아요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "엠마는 내가 엠마의 펜을 쓰게 해 줬어요.", a: "Emma let me use her pen.",
        ex: "let 뒤에 허락받은 사람 me를 놓고, 하도록 허락받은 일 use her pen을 이어 줘요."
      }
    ]
  },
  {
    id: "2-11", stage: 2, title: "형식 구별하기 종합", en: "Reviewing the Five Sentence Patterns", level: "중3", icon: "🔍",
    goal: "같은 동사가 여러 형식에 쓰일 때 뒷칸끼리 어떤 관계인지 보고 형식을 가려요.",
    cards: [
      {
        title: "make 뒤의 두 칸을 이어 봐요",
        desc: [
          "Jisu made breakfast.에서는 무엇을 만들었는지 한 칸으로 말해요. 이것이 3형식이에요.",
          "made her brother breakfast에서 아침을 받을 오빠와 만들어 준 아침은 각각 한 칸씩 써요. ‘오빠 = 아침’이 될 수 없으므로 두 칸 사이에 등호가 들어가지 않는 4형식이에요.",
          "made her brother proud에서는 proud가 오빠의 상태표예요. ‘오빠가 자랑스러워해요’처럼 두 칸을 이어 읽을 수 있으므로 5형식이에요."
        ],
        ex: [
          { en: "Jisu made breakfast.", ko: "지수는 아침을 만들었어요.", mark: [[2, 2, "목적어"]] },
          { en: "Jisu made her brother breakfast.", ko: "지수는 오빠에게 아침을 만들어 줬어요.", mark: [[2, 3, "간접목적어"], [4, 4, "직접목적어"]] },
          { en: "Jisu made her brother proud.", ko: "지수는 오빠가 자랑스러워할 일을 했어요.", mark: [[2, 3, "목적어"], [4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Jisu", "주어"], ["made", "동사"], ["her brother", "간접목적어"], ["breakfast.", "직접목적어"]] }
      },
      {
        title: "get은 변하기도 하고 구해 주기도 해요",
        desc: [
          "got cold에서 추워진 사람은 주어인 톰이에요. cold가 주어의 상태를 설명하므로 2형식이에요.",
          "got Mina a coat에서는 미나가 받을 물건이 코트예요. 미나와 코트가 각각 한 칸에 들어가는 4형식이에요.",
          "got her shoes wet에서는 신발이 젖었어요. wet이 목적어인 신발의 상태를 알려 주는 5형식이에요."
        ],
        ex: [
          { en: "Tom got cold.", ko: "톰은 추워졌어요.", mark: [[2, 2, "보어"]] },
          { en: "Tom got Mina a coat.", ko: "톰은 미나에게 코트를 구해 줬어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] },
          { en: "Mina got her shoes wet.", ko: "미나는 신발을 적셨어요.", mark: [[2, 3, "목적어"], [4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["got", "동사"], ["her shoes", "목적어"], ["wet.", "목적격보어"]] }
      },
      {
        title: "find와 keep 뒤에 대상의 상태가 붙기도 해요",
        desc: [
          "‘방을 찾았어요’에서 찾은 대상은 방이에요. find 뒤에 방 한 칸을 놓으면 3형식이에요.",
          "‘방이 비어 있는 걸 알았어요’에서는 빈 상태가 방에 붙어요. find 뒤의 room과 empty를 ‘방은 비어 있어요’로 이어 보면 5형식이 보여요.",
          "keep도 무엇을 간직했는지 말할 때와 대상을 어떤 상태로 유지했는지 말할 때 달라요. kept the ticket은 3형식, kept the door open은 5형식이에요."
        ],
        ex: [
          { en: "Mina found the room.", ko: "미나는 그 방을 찾았어요.", mark: [[2, 3, "목적어"]] },
          { en: "Mina found the room empty.", ko: "미나는 방이 비어 있다는 걸 알았어요.", mark: [[4, 4, "목적격보어"]] },
          { en: "Tom kept the ticket.", ko: "톰은 표를 간직했어요.", mark: [[2, 3, "목적어"]] },
          { en: "Tom kept the door open.", ko: "톰은 문을 열어 뒀어요.", mark: [[4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["found", "동사"], ["the room", "목적어"], ["empty.", "목적격보어"]] }
      },
      {
        title: "leave 뒤에서 때, 장소, 상태를 비교해요",
        desc: [
          "‘엠마가 일찍 떠났어요’의 early는 떠난 때를 더해요. Emma left만으로 핵심이 완성되므로 1형식이에요.",
          "‘엠마가 방을 나갔어요’에서는 나온 곳인 the room이 동사가 직접 받는 목적어예요. 그래서 3형식이에요.",
          "‘엠마가 문을 열어 두었어요’에서는 open이 남겨 둔 문의 상태를 알려 줘요. ‘문은 열려 있어요’로 이어지는 5형식이에요."
        ],
        ex: [
          { en: "Emma left early.", ko: "엠마는 일찍 떠났어요.", mark: [[2, 2, "수식어"]] },
          { en: "Emma left the room.", ko: "엠마는 그 방을 나갔어요.", mark: [[2, 3, "목적어"]] },
          { en: "Emma left the door open.", ko: "엠마는 문을 열어 둔 채로 갔어요.", mark: [[4, 4, "목적격보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Emma", "주어"], ["left", "동사"], ["early.", "수식어"]] }
      },
      {
        title: "두 칸 사이에 등호를 그려 봐요",
        desc: [
          "동사 뒤의 두 칸이 헷갈리면 ‘누구에게 무엇을?’로 읽어 봐요. 그 뜻이 맞으면 받는 사람과 받는 것이 각각 한 칸씩 있는 4형식이에요.",
          "‘그 개 = 럭키’처럼 이름을 붙이거나 ‘그 문은 열려 있어요’처럼 상태를 붙이면 목적어와 목적격보어가 이어지는 5형식이에요.",
          "‘우리가 웃어요’처럼 마지막 칸이 목적어가 하는 동작을 알려 주는 경우에도 두 칸이 이어져요."
        ],
        ex: [
          { en: "Dad made us lunch.", ko: "아빠는 우리에게 점심을 만들어 줬어요.", mark: [[2, 2, "간접목적어"], [3, 3, "직접목적어"]] },
          { en: "Dad made us laugh.", ko: "아빠는 우리를 웃게 했어요.", mark: [[2, 2, "목적어"], [3, 3, "목적격보어"]] }
        ],
        diagram: {
          type: "table", head: ["동사", "형식에 따라 달라지는 표현의 예"],
          rows: [
            ["make", "3형식 made lunch / 4형식 made Tom lunch / 5형식 made Tom happy"],
            ["get", "2형식 got cold / 3형식 got a coat / 4형식 got Mina a coat / 5형식 got her shoes wet"],
            ["find", "3형식 found the room / 5형식 found the room empty"],
            ["keep", "3형식 kept the ticket / 5형식 kept the door open"],
            ["leave", "1형식 left early / 3형식 left the room / 5형식 left the door open"]
          ]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Jisu made Emma some tea.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 2, "간접목적어"], [3, 4, "직접목적어"]],
        opts: ["주어", "동사", "간접목적어", "직접목적어", "목적격보어"],
        ex: "Jisu가 주어이고 made가 동사예요. 차를 받을 Emma는 간접목적어, 만든 것인 some tea는 직접목적어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "The long walk made Tom tired.",
        ask: [[0, 2, "주어"], [3, 3, "동사"], [4, 4, "목적어"], [5, 5, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "간접목적어", "목적격보어"],
        ex: "The long walk가 주어이고 made가 동사예요. tired가 목적어 Tom의 상태를 알려 주므로 tired는 목적격보어예요."
      },
      {
        t: "span", k: "수프를 어떤 상태로 유지했는지 알려 주는 목적격보어 전체의 처음과 끝을 눌러요.",
        s: "Emma kept the soup very hot.", a: [4, 5],
        ex: "‘아주 뜨겁게’를 나타내는 very hot이 수프의 상태를 설명해요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["보어", "직접목적어", "목적격보어"],
        items: [
          ["The sky got <u>dark</u>.", "보어"],
          ["Mina made Tom <u>a cake</u>.", "직접목적어"],
          ["Tom left the box <u>open</u>.", "목적격보어"],
          ["Jisu got Emma <u>a chair</u>.", "직접목적어"],
          ["The boy looked <u>tired</u>.", "보어"],
          ["The rain made my bag <u>wet</u>.", "목적격보어"]
        ],
        ex: "주어의 상태를 말하면 보어이고, 목적어의 상태를 말하면 목적격보어예요. 받는 사람에게 주는 것은 직접목적어예요."
      },
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "Jisu got me a ticket.", o: ["4형식", "2형식", "3형식", "5형식"],
        ex: "me는 표를 받을 사람, a ticket은 받은 물건이에요. 두 가지 목적어가 있으므로 4형식이에요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "톰은 자기 손을 깨끗하게 유지했어요.", a: "Tom kept his hands clean.",
        ex: "kept 뒤에 대상인 his hands를 놓고 상태를 알려 주는 clean을 이어 줘요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "I left the window open.", o: ["5형식", "1형식", "3형식", "4형식"],
        ex: "목적어 the window 뒤에서 open이 창문의 상태를 말해요. 목적격보어가 있으므로 5형식이에요."
      },
      {
        t: "mc", k: "몇 형식 문장인가요?", q: "The soup got cold.", o: ["2형식", "1형식", "3형식", "5형식"],
        ex: "cold가 주어인 수프의 상태를 알려 줘요. got이 주어와 보어를 이어 주므로 2형식이에요."
      },
      {
        t: "mc", k: "마지막 칸이 목적어의 상태를 설명하는 문장을 골라요.", q: "동사 뒤 두 덩어리를 이어 읽어 봐요.",
        o: ["Tom made me sad.", "Tom made me a hat.", "Tom got me a book.", "Tom bought me a bag."],
        ex: "Tom made me sad.에서는 ‘나는 슬퍼요’처럼 me와 sad가 이어져요. a hat, a book, a bag은 받는 물건이에요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "I found my notebook.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"]], opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "I가 주어, found가 동사예요. 무엇을 찾았는지에 답하는 my notebook이 목적어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Emma left after lunch.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "수식어"]], opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "Emma가 주어, left가 동사예요. after lunch는 엠마가 떠난 때를 알려 주는 수식어예요."
      },
      {
        t: "tag", k: "문장 전체에 성분 꼬리표를 붙여요.", s: "Jisu got her feet wet.",
        ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"], [4, 4, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "수식어"],
        ex: "Jisu가 주어, got이 동사예요. wet은 목적어 her feet에 어떤 변화가 생겼는지 알려 주는 목적격보어예요."
      },
      {
        t: "span", k: "상자가 어떤 상태였는지 알려 주는 목적격보어 전체의 처음과 끝을 눌러요.",
        s: "We found the box too heavy.", a: [4, 5],
        ex: "‘너무 무거워요’에서 ‘너무’까지 포함한 too heavy가 상자의 상태를 알려 줘요."
      },
      {
        t: "span", k: "수프를 받을 사람을 나타내는 덩어리 전체의 처음과 끝을 눌러요.",
        s: "Dad made the kids some soup.", a: [2, 3],
        ex: "아빠가 수프를 만들어 준 상대는 the kids예요. 이 덩어리가 간접목적어예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["목적어", "보어", "목적격보어"],
        items: [
          ["We found <u>the keys</u>.", "목적어"],
          ["The tea got <u>cold</u>.", "보어"],
          ["Mina kept the water <u>warm</u>.", "목적격보어"],
          ["Tom kept <u>his old books</u>.", "목적어"],
          ["Mina got her socks <u>dirty</u>.", "목적격보어"],
          ["Emma got <u>angry</u>.", "보어"]
        ],
        ex: "찾거나 간직한 대상은 목적어예요. cold와 angry는 주어의 상태를, warm과 dirty는 목적어의 상태를 말해요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Mina made Jisu a doll.에서 a doll은 지수에게 만들어 준 물건이에요.", a: true,
        ex: "Jisu는 인형을 받을 사람이고 a doll은 만들어 준 물건이에요. 두 덩어리가 각각 간접목적어, 직접목적어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Tom kept the room clean.에서 clean은 톰의 상태를 설명해요.", a: false,
        ex: "깨끗한 것은 방이에요. clean이 목적어 the room의 상태를 설명하므로 5형식이에요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.", ko: "미나는 새 자전거를 구했어요.", a: "Mina got a new bike.",
        ex: "got 뒤에 미나가 구한 것인 a new bike를 통째로 놓아요."
      }
    ]
  }
);
