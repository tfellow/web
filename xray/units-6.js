window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "4-2", stage: 4, title: "명사절", en: "Noun Clauses", level: "중3", icon: "📦",
    goal: "that, whether/if, 의문사로 시작하는 명사절을 찾아 문장에서 맡은 자리를 말할 수 있어요.",
    cards: [
      {
        title: "문장 한 토막이 명사 자리에 들어가요",
        desc: [
          "4-1에서 본 종속절 안에도 주어와 동사가 들어 있어요.",
          "그 절을 통째로 상자에 넣어 명사처럼 쓰면 명사절이에요.",
          "한국어의 ‘미나가 음악을 좋아한다는 걸 알아요’처럼, 영어에서도 아는 내용을 한 덩어리로 말해요."
        ],
        ex: [{ en: "I know that Mina likes music.", ko: "나는 미나가 음악을 좋아한다는 걸 알아요.", mark: [[2, 5, "명사절"]] }],
        diagram: { type: "nest", s: "I know [that Mina likes music].", label: "명사절", role: "목적어" }
      },
      {
        title: "that절이 들어가는 세 자리",
        desc: [
          "내용을 담는 that절은 문장에서 세 가지 자리에 들어갈 수 있어요.",
          "문장 앞에서 ‘무엇이 우리를 놀라게 했지?’에 답하면 주어예요.",
          "‘무엇을 생각하지?’에 답하면 목적어예요.",
          "be동사 뒤에서 ‘어떤 문제라는 거지?’에 답해 내용을 채우면 보어예요."
        ],
        ex: [{ en: "That the bus was late surprised us.", ko: "버스가 늦었다는 사실이 우리를 놀라게 했어요.", mark: [[0, 4, "명사절"]] }],
        diagram: {
          type: "table",
          head: ["문장", "대괄호 속 절의 역할"],
          rows: [
            ["[That the bus was late] surprised us.", "주어"],
            ["I think [that the bus was late].", "목적어"],
            ["The problem was [that the bus was late].", "보어"]
          ]
        }
      },
      {
        title: "whether와 if는 ‘~인지 아닌지’",
        desc: [
          "‘도서관이 열려 있나요?’에는 ‘네’나 ‘아니요’로 답할 수 있어요.",
          "그 질문을 ‘도서관이 열려 있는지 모르겠어요’처럼 문장 속에 넣을 때 whether나 if를 써요.",
          "이 자리의 if는 궁금한 내용인 ‘~인지’를 뜻해요. ‘~라면’을 뜻하는 if는 4-5에서 다시 만나요."
        ],
        ex: [
          { en: "I don't know whether the library is open.", ko: "도서관이 열려 있는지 모르겠어요.", mark: [[3, 7, "명사절"]] },
          { en: "I don't know if the library is open.", ko: "도서관이 열려 있는지 모르겠어요.", mark: [[3, 7, "명사절"]] }
        ],
        diagram: { type: "nest", s: "I don't know [whether the library is open].", label: "명사절", role: "목적어" }
      },
      {
        title: "의문사도 질문을 문장 속에 넣어요",
        desc: [
          "‘어디에 사는지’처럼 구체적인 답을 알고 싶을 때는 where 같은 의문사를 써요.",
          "where는 ‘어디에’, when은 ‘언제’, why는 ‘왜’, how는 ‘어떻게’를 물어요.",
          "‘어디에 사는지 알아요’에서 where Mina lives 전체가 아는 내용이에요."
        ],
        ex: [
          { en: "I know where Mina lives.", ko: "나는 미나가 어디에 사는지 알아요.", mark: [[2, 4, "명사절"]] },
          { en: "I know why Mina left.", ko: "나는 미나가 왜 떠났는지 알아요.", mark: [[2, 4, "명사절"]] }
        ],
        diagram: { type: "nest", s: "I know [where Mina lives].", label: "명사절", role: "목적어" }
      },
      {
        title: "문장 속 질문은 주어부터 놓아요",
        desc: [
          "혼자 묻는 질문에서는 Where is Tom?처럼 is가 Tom보다 먼저 나와요.",
          "질문을 명사절로 넣으면 여기서는 where 다음에 주어 Tom, 그다음에 동사 is를 놓아요.",
          "문장 전체가 질문이면 끝에 물음표를 붙여요. 그 안의 where Tom is는 같은 순서를 지켜요."
        ],
        ex: [{ en: "Do you know where Tom is?", ko: "톰이 어디에 있는지 알아요?", mark: [[3, 5, "명사절"]] }],
        diagram: {
          type: "table",
          head: ["쓰임", "예문"],
          rows: [["직접 물어요", "Where is Tom?"], ["다른 문장 안에 넣어요", "Do you know [where Tom is]?"]]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "문장 전체에서 밑줄 친 세 덩어리가 맡은 역할을 붙여요.",
        s: "Mina knows that Tom is kind.", ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 5, "목적어"]],
        opts: ["주어", "동사", "목적어", "보어"],
        ex: "아는 사람은 미나이므로 Mina가 주어이고, knows는 동사예요. 미나가 ‘무엇을’ 아는지 담은 that Tom is kind는 목적어예요."
      },
      {
        t: "span", k: "whether로 시작하는 명사절의 첫 낱말과 끝 낱말을 눌러요.",
        s: "I wonder whether this seat is free.", a: [2, 6],
        ex: "궁금한 내용은 ‘이 자리가 비어 있는지’예요. whether부터 free까지 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 명사절이 바깥 문장에서 맡은 자리에 넣어요.",
        bins: ["주어", "목적어", "보어"],
        items: [
          ["<u>That nobody called</u> surprised Tom.", "주어"],
          ["I know <u>where Mina lives</u>.", "목적어"],
          ["The problem is <u>that we are late</u>.", "보어"],
          ["<u>That she won</u> made us happy.", "주어"],
          ["Emma asked <u>if we were ready</u>.", "목적어"],
          ["The question is <u>whether we have time</u>.", "보어"]
        ],
        ex: "무엇이 그랬는지를 말하면 주어, 무엇을 알고 묻는지 말하면 목적어예요. be동사 뒤에서 문제나 질문의 내용을 채워 주는 덩어리는 보어예요."
      },
      {
        t: "span", k: "‘어디에 두었는지’를 뜻하는 명사절의 양 끝을 눌러요.",
        s: "I remember where I left my bag.", a: [2, 6],
        ex: "기억하는 내용은 ‘내가 가방을 어디에 두었는지’예요. 의문사 where부터 bag까지가 명사절이에요."
      },
      {
        t: "mc", k: "밑줄 친 명사절의 뜻을 골라요.",
        q: "I wonder <u>whether she is home</u>.",
        o: ["집에 있는지", "집에 있는 이유", "집에 있을 때", "집에 있는 사람"],
        ex: "whether는 ‘~인지 아닌지’를 뜻해요. 이 문장에서는 집에 있는지 궁금하다는 뜻이에요."
      },
      {
        t: "ox", k: "밑줄 친 말에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Do you know <u>where the park is</u>?에서 밑줄은 ‘공원이 어디에 있는지’라는 뜻이에요.", a: true,
        ex: "where the park is가 ‘무엇을 아는지’를 알려 줘요. 절 안에서는 the park가 먼저, is가 그 뒤에 와요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 명사절이 문장 전체에서 맡은 역할을 골라요.",
        q: "<u>That Tom passed the test</u> surprised us.",
        o: ["주어", "목적어", "보어", "수식어"],
        ex: "‘무엇이 우리를 놀라게 했지?’에 ‘톰이 시험에 합격했다는 사실’이라고 답할 수 있어요. 그래서 that절이 주어예요."
      },
      {
        t: "mc", k: "‘톰이 어디에 있는지 알아요’가 되도록 빈칸에 들어갈 말을 골라요.",
        q: "I know ___.",
        o: ["where Tom is", "where is Tom", "where Tom are", "where does Tom is"],
        ex: "문장 속 질문은 여기서 where, 주어 Tom, 동사 is 순서예요."
      },
      {
        t: "mc", k: "밑줄 친 명사절의 뜻을 골라요.",
        q: "I don't know <u>if the bus will come</u>.",
        o: ["버스가 올지", "버스가 올 때", "버스가 오는 이유", "버스가 오는 곳"],
        ex: "이 문장에서 if는 ‘~인지’를 뜻해요. 버스가 올지 안 올지 모른다는 말이에요."
      },
      {
        t: "mc", k: "밑줄 친 명사절이 알려 주는 내용을 골라요.",
        q: "The problem is <u>that we missed the bus</u>.",
        o: ["문제의 내용", "버스를 놓친 이유", "문제가 생긴 시각", "문제를 해결할 방법"],
        ex: "The problem 뒤에 is가 오고, that절이 어떤 문제인지 채워 줘요. 문제는 우리가 버스를 놓쳤다는 거예요."
      },
      {
        t: "tag", k: "문장 전체에서 밑줄 친 세 덩어리가 맡은 역할을 붙여요.",
        s: "The truth is that I lost the key.", ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 7, "보어"]],
        opts: ["주어", "동사", "목적어", "보어"],
        ex: "The truth가 주어이고 is가 동사예요. that절은 진실의 내용을 설명하는 보어예요."
      },
      {
        t: "tag", k: "밑줄 친 명사절이 문장 전체에서 맡은 역할을 붙여요.",
        s: "Jisu explained why she left early.", ask: [[2, 5, "목적어"]],
        opts: ["주어", "목적어", "보어"],
        ex: "‘지수가 무엇을 설명했지?’에 ‘자기가 왜 일찍 떠났는지’라고 답할 수 있어요. 그 내용이 explained의 목적어예요."
      },
      {
        t: "span", k: "문장 전체의 주어 역할을 하는 명사절의 양 끝을 눌러요.",
        s: "That the dog came back made Emma happy.", a: [0, 4],
        ex: "엠마를 기쁘게 한 것은 ‘그 개가 돌아왔다는 사실’이에요. 그 말은 That부터 back까지예요."
      },
      {
        t: "span", k: "‘표가 필요한지’를 뜻하는 명사절의 양 끝을 눌러요.",
        s: "Tom asked if we needed a ticket.", a: [2, 6],
        ex: "톰이 물어본 내용은 if we needed a ticket 전체예요. if는 ‘~인지’를 뜻해요."
      },
      {
        t: "sort", k: "밑줄 친 명사절을 문장 전체에서 맡은 자리에 넣어요.",
        bins: ["주어", "목적어", "보어"],
        items: [
          ["The good news is <u>that the park is open</u>.", "보어"],
          ["<u>That we won the game</u> surprised everyone.", "주어"],
          ["I remember <u>when the shop closes</u>.", "목적어"],
          ["Jisu checked <u>whether the door was locked</u>.", "목적어"],
          ["The question is <u>where we should meet</u>.", "보어"],
          ["<u>That the keys were gone</u> worried Mina.", "주어"]
        ],
        ex: "surprised나 worried 앞에서 무엇이 그런 일을 일으켰는지 말하면 주어예요. remember나 checked가 받는 내용은 목적어이고, 이 예들에서 is 뒤에 내용을 채워 주는 절은 보어예요."
      },
      {
        t: "order", k: "‘~인지’를 뜻하는 절을 넣어 문장을 만들어요.",
        ko: "나는 그 친구가 체스를 좋아하는지 궁금해요.",
        a: "I wonder whether she likes chess.",
        ex: "I wonder 뒤에 궁금한 내용을 넣어요. whether 뒤의 작은 문장은 she likes chess예요."
      },
      {
        t: "ox", k: "문장 속 질문의 낱말 순서에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I know <u>where Jisu is</u>.의 밑줄을 where is Jisu로 바꿔도 같은 뜻의 올바른 문장이 돼요.", a: false,
        ex: "where is Jisu는 직접 물을 때의 순서예요. I know 뒤에서는 where Jisu is로 써요."
      },
      {
        t: "ox", k: "밑줄 친 부분을 it으로 바꾸는 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I know <u>that he is safe</u>.의 밑줄을 it으로 바꿔도 문장이 돼요.", a: true,
        ex: "that he is safe가 차지하던 목적어 자리에 it을 넣으면 I know it.이 돼요. 아는 내용이 명사처럼 한 자리를 차지해요."
      }
    ]
  },
  {
    id: "4-3", stage: 4, title: "형용사절 ① 관계대명사", en: "Adjective Clauses ① Relative Pronouns", level: "중2", icon: "🏷️",
    goal: "who, which, that으로 이어진 형용사절이 어느 명사를 꾸미는지 찾을 수 있어요.",
    cards: [
      {
        title: "명사 뒤에 붙는 긴 이름표",
        desc: [
          "명사절이 명사 자리에 들어간 것처럼, 형용사절은 형용사처럼 명사를 꾸며요.",
          "한국어로는 ‘책을 읽고 있는 소녀’처럼 설명이 소녀 앞에 와요.",
          "영어에서는 the girl 뒤에 who is reading이 붙어서 어느 소녀인지 알려 줘요."
        ],
        ex: [{ en: "The girl who is reading is Mina.", ko: "책을 읽고 있는 소녀는 미나예요.", mark: [[2, 4, "형용사절"]] }],
        diagram: { type: "nest", s: "The girl [who is reading] is Mina.", label: "형용사절", role: "수식어" }
      },
      {
        title: "사람을 설명할 때 쓰는 who",
        desc: [
          "학교 영어에서는 앞 명사에 절을 이어 주는 who, which, that을 관계대명사로 배워요.",
          "who는 사람을 가리키는 말 뒤에 붙을 수 있어요.",
          "The boy found my bag.에서 가방을 찾은 사람은 the boy예요. 그 내용을 이름표로 붙이면 the boy who found my bag이 돼요."
        ],
        ex: [{ en: "The boy who found my bag is Tom.", ko: "내 가방을 찾아 준 소년은 톰이에요.", mark: [[2, 5, "형용사절"]] }],
        diagram: { type: "nest", s: "The boy [who found my bag] is Tom.", label: "형용사절", role: "수식어" }
      },
      {
        title: "사물을 설명할 때 쓰는 which",
        desc: [
          "which는 사물이나 동물을 가리키는 말 뒤에서 설명을 이을 수 있어요.",
          "the phone 뒤에 which is on the desk를 붙이면 ‘책상 위에 있는 휴대 전화’가 돼요.",
          "영어를 읽다가 which를 만나면 바로 앞에서 어떤 말을 꾸미는지 찾아봐요."
        ],
        ex: [{ en: "The phone which is on the desk is mine.", ko: "책상 위에 있는 휴대 전화는 내 거예요.", mark: [[2, 6, "형용사절"]] }],
        diagram: { type: "nest", s: "The phone [which is on the desk] is mine.", label: "형용사절", role: "수식어" }
      },
      {
        title: "사람과 사물에 모두 붙을 수 있는 that",
        desc: [
          "쉼표 없이 ‘어떤 사람이나 사물인지’를 알려 주는 절에서 that을 쓸 수도 있어요.",
          "a girl that plays chess는 ‘체스를 두는 소녀’, a bag that opens easily는 ‘쉽게 열리는 가방’이에요.",
          "같은 that으로 어느 사람인지, 어느 물건인지 설명할 수 있어요."
        ],
        ex: [{ en: "I need a bag that opens easily.", ko: "나는 쉽게 열리는 가방이 필요해요.", mark: [[4, 6, "형용사절"]] }],
        diagram: {
          type: "table",
          head: ["앞 명사", "붙인 설명", "뜻"],
          rows: [["a girl", "that plays chess", "체스를 두는 소녀"], ["a bag", "that opens easily", "쉽게 열리는 가방"]]
        }
      },
      {
        title: "작은 칸에서 비어 있는 자리를 찾아요",
        desc: [
          "the book that fell에서 작은 절 속 동작의 주체는 책이에요. 책이 떨어졌다는 뜻이에요.",
          "the book that I bought에는 주어 I가 있어요. 내가 산 것은 바로 앞의 책이에요.",
          "앞 명사가 작은 절 안에서 무엇을 하는지 찾아보면 다음 단원의 생략도 이해하기 쉬워요."
        ],
        ex: [{ en: "This is the book that I bought.", ko: "이것은 내가 산 책이에요.", mark: [[4, 6, "형용사절"]] }],
        diagram: { type: "nest", s: "This is the book [that I bought].", label: "형용사절", role: "수식어" }
      }
    ],
    practice: [
      {
        t: "span", k: "어느 소년인지 알려 주는 형용사절의 양 끝을 눌러요.",
        s: "The boy who is wearing a blue hat is Tom.", a: [2, 7],
        ex: "소년에 관한 설명은 ‘파란 모자를 쓰고 있는’이에요. who부터 hat까지 넣어요."
      },
      {
        t: "tag", k: "밑줄 친 절의 이름을 붙여요.",
        s: "I like the song which you played.", ask: [[4, 6, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "which you played가 the song 뒤에 붙어 ‘네가 틀어 준 노래’라는 뜻을 만들어요."
      },
      {
        t: "mc", k: "밑줄 친 절이 꾸미는 말을 골라요.",
        q: "Mina saw a dog <u>that ran across the street</u>.",
        o: ["a dog", "the street", "Mina saw", "across the street"],
        ex: "길을 가로질러 달린 것은 개예요. that부터 시작한 절이 바로 앞의 a dog를 꾸며요."
      },
      {
        t: "sort", k: "밑줄이 문장에서 하는 일을 보고 명사절, 형용사절, 형용사구로 나눠요.",
        bins: ["명사절", "형용사절", "형용사구"],
        items: [
          ["I know <u>that the door is open</u>.", "명사절"],
          ["The book <u>on the desk</u> is mine.", "형용사구"],
          ["The girl <u>who sings in the school band</u> is Jisu.", "형용사절"],
          ["Tom found a bag <u>which looks like mine</u>.", "형용사절"],
          ["I wonder <u>where Emma lives</u>.", "명사절"],
          ["The boy <u>in a red hat</u> is Tom.", "형용사구"]
        ],
        ex: "아는 내용이나 궁금한 내용을 담은 절은 명사절이에요. 명사를 꾸미는 덩어리는 작은 주어·동사가 있는지에 따라 여기서는 형용사절과 형용사구로 나뉘어요."
      },
      {
        t: "span", k: "카메라에 대한 형용사절의 양 끝을 눌러요.",
        s: "The camera that Emma bought yesterday was broken.", a: [2, 5],
        ex: "that Emma bought yesterday 전체가 카메라를 설명해요. 그 뒤의 was broken은 바깥 문장에서 카메라가 고장 났다는 말이에요."
      },
      {
        t: "ox", k: "밑줄 친 절에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The bike <u>that has a red seat</u> is mine.에서 밑줄은 어느 자전거인지 알려 줘요.", a: true,
        ex: "that has a red seat가 the bike를 설명해요. ‘빨간 안장이 달린 자전거’라는 뜻이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "‘나를 도와준 소년’이 되도록 빈칸에 들어갈 말을 골라요.",
        q: "The boy ___ helped me is Tom.",
        o: ["who", "which", "where", "what"],
        ex: "앞 말 the boy가 사람이고 그 사람이 나를 도왔어요. who helped me를 붙여 그 소년을 설명해요."
      },
      {
        t: "mc", k: "‘창문을 깨뜨린 공’이 되도록 빈칸에 들어갈 말을 골라요.",
        q: "I found the ball ___ broke the window.",
        o: ["which", "whose", "whether", "because"],
        ex: "창문을 깨뜨린 것은 the ball이에요. 이 문장에서는 which가 공에 설명을 이어 줘요."
      },
      {
        t: "mc", k: "두 빈칸에 공통으로 들어가 앞 명사를 설명하는 말을 골라요.",
        q: "I met a student ___ likes chess. / I took a bus ___ goes to the station.",
        o: ["that", "which", "when", "where"],
        ex: "앞 명사가 사람인 a student일 때도, 사물인 a bus일 때도 that으로 설명을 이어 줄 수 있어요."
      },
      {
        t: "mc", k: "밑줄 친 절이 꾸미는 말을 골라요.",
        q: "I found the key <u>that opens the back door</u>.",
        o: ["the key", "the back door", "found the key", "opens the back door"],
        ex: "뒷문을 여는 것은 열쇠예요. that opens the back door는 바로 앞의 the key를 꾸며요."
      },
      {
        t: "tag", k: "밑줄 친 절의 이름을 붙여요.",
        s: "The woman who teaches music is Emma.", ask: [[2, 4, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "who teaches music은 the woman 뒤에서 어느 사람인지 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 절의 이름을 붙여요.",
        s: "Mina knows that the store closes at six.", ask: [[2, 7, "명사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "‘가게가 여섯 시에 문을 닫는다는 것’은 미나가 아는 내용이에요. that절 전체가 knows의 목적어인 명사절이에요."
      },
      {
        t: "span", k: "the woman을 꾸미는 형용사절의 양 끝을 눌러요.",
        s: "The woman who lives next door has two cats.", a: [2, 5],
        ex: "‘옆집에 사는’이라는 설명은 who lives next door예요. has부터는 그 사람이 고양이 두 마리를 키운다는 바깥 문장이에요."
      },
      {
        t: "span", k: "the picture를 꾸미는 형용사절의 양 끝을 눌러요.",
        s: "This is the picture which Mina took at school.", a: [4, 8],
        ex: "which부터 school까지 ‘미나가 학교에서 찍은’을 한꺼번에 담아요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리가 문장에서 하는 일을 보고 알맞은 상자에 넣어요.",
        bins: ["명사절", "형용사절", "형용사구"],
        items: [
          ["The cat <u>that sleeps by the fire</u> is mine.", "형용사절"],
          ["The cat <u>under the chair</u> is mine.", "형용사구"],
          ["I think <u>that the cat is hungry</u>.", "명사절"],
          ["Mina likes the bag <u>which I gave her</u>.", "형용사절"],
          ["Mina likes the bag <u>with the star</u>.", "형용사구"],
          ["I know <u>why Mina likes the bag</u>.", "명사절"]
        ],
        ex: "고양이나 가방을 꾸미는 말에 작은 문장이 들어 있으면 여기서는 형용사절이고, under the chair처럼 작은 문장이 없으면 형용사구예요. 생각하거나 아는 내용을 맡으면 명사절이에요."
      },
      {
        t: "order", k: "who로 소녀를 꾸미는 절을 넣어 문장을 만들어요.",
        ko: "나는 체스를 두는 소녀를 한 명 알아요.",
        a: "I know a girl who plays chess.",
        ex: "a girl을 먼저 놓고 ‘체스를 두는’이라는 설명 who plays chess를 바로 뒤에 붙여요."
      },
      {
        t: "ox", k: "밑줄 친 절이 꾸미는 말에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Jisu found the box <u>which was under the bed</u>.에서 밑줄은 Jisu를 꾸며요.", a: false,
        ex: "침대 아래에 있던 것은 상자예요. 밑줄 친 절은 바로 앞의 the box를 꾸며요."
      },
      {
        t: "ox", k: "that에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I know a boy <u>that plays the drums</u>.처럼 사람 뒤에도 that으로 시작하는 형용사절을 쓸 수 있어요.", a: true,
        ex: "that plays the drums가 a boy를 꾸며 ‘드럼을 치는 소년’이라는 뜻을 만들어요."
      }
    ]
  },
  {
    id: "4-4", stage: 4, title: "형용사절 ② whose·관계부사·생략", en: "Adjective Clauses ② Whose, Relative Adverbs, and Omission", level: "중3", icon: "🔗",
    goal: "whose, where, when, why로 이어지거나 목적격 관계대명사가 생략된 형용사절을 찾을 수 있어요.",
    cards: [
      {
        title: "whose는 ‘그 사람의’",
        desc: [
          "지난 단원에서 형용사절은 바로 앞 명사에 붙는 이름표였어요.",
          "사람과 그 사람의 물건을 이어 줄 때 whose를 쓸 수 있어요.",
          "whose bike가 ‘그의 자전거’를 뜻하므로 the boy whose bike is blue는 ‘자전거가 파란 소년’이에요."
        ],
        ex: [{ en: "The boy whose bike is blue is Tom.", ko: "자전거가 파란 소년은 톰이에요.", mark: [[2, 5, "형용사절"]] }],
        diagram: { type: "nest", s: "The boy [whose bike is blue] is Tom.", label: "형용사절", role: "수식어" }
      },
      {
        title: "장소는 where, 때는 when",
        desc: [
          "장소를 나타내는 명사 뒤에서는 where가 ‘그곳에서’를 담아 설명을 이을 수 있어요.",
          "때를 나타내는 명사 뒤에서는 when이 ‘그때’를 담아 설명을 이을 수 있어요.",
          "이렇게 앞 명사에 장소나 때를 이어 주는 where, when을 관계부사라고 해요."
        ],
        ex: [
          { en: "This is the park where we play soccer.", ko: "여기는 우리가 축구를 하는 공원이에요.", mark: [[4, 7, "형용사절"]] },
          { en: "I remember the day when we met.", ko: "우리가 만난 날을 기억해요.", mark: [[4, 6, "형용사절"]] }
        ],
        diagram: {
          type: "table",
          head: ["앞 명사", "붙인 설명", "합쳐서 읽어요"],
          rows: [["the park", "where we play soccer", "우리가 축구하는 공원"], ["the day", "when we met", "우리가 만난 날"]]
        }
      },
      {
        title: "the reason 뒤에 붙는 why",
        desc: [
          "why도 앞 명사 the reason에 설명을 이어 주는 관계부사예요.",
          "한국어의 ‘톰이 떠난 이유’에서 ‘톰이 떠난’이 이유를 꾸미지요.",
          "영어에서는 the reason을 먼저 놓고 why Tom left를 뒤에 붙여요."
        ],
        ex: [{ en: "I found the reason why Tom left.", ko: "톰이 떠난 이유를 알아냈어요.", mark: [[4, 6, "형용사절"]] }],
        diagram: { type: "nest", s: "I found the reason [why Tom left].", label: "형용사절", role: "수식어" }
      },
      {
        title: "목적어를 잇는 말은 뺄 수 있어요",
        desc: [
          "the book that I borrowed에서 내가 빌린 것은 the book이에요. 그 책이 작은 절에서 ‘무엇을 빌렸지?’에 답해요.",
          "여기서 that은 목적어 자리와 앞 명사를 이어 주어서 목적격 관계대명사라고 해요.",
          "쉼표 없이 앞 명사를 꾸미는 이런 절에서는 목적격 관계대명사를 생략할 수 있어요. the book I borrowed라고 해도 같은 뜻이에요.",
          "the book that fell에서는 떨어진 주체가 the book이에요. 이렇게 주어 자리를 잇는 that은 그대로 두어요."
        ],
        ex: [
          { en: "The book I borrowed is funny.", ko: "내가 빌린 책은 재미있어요.", mark: [[2, 3, "형용사절"]] },
          { en: "The book that fell is mine.", ko: "떨어진 책은 내 거예요.", mark: [[2, 3, "형용사절"]] }
        ],
        diagram: {
          type: "table",
          head: ["앞 명사가 작은 절에서 하는 일", "예", "that을 빼면"],
          rows: [["빌린 물건이에요", "the book that I borrowed", "the book I borrowed"], ["떨어진 물건이에요", "the book that fell", "that이 필요해요"]]
        }
      },
      {
        title: "‘어디에서?’와 ‘무엇을?’을 물어 봐요",
        desc: [
          "아래 예문을 둘 다 보면 the park 뒤에 설명이 붙어요.",
          "where we played soccer에서 공원은 우리가 축구를 한 장소예요. ‘어디에서?’라고 물어 봐요.",
          "we visited에서는 공원이 우리가 방문한 곳이에요. ‘무엇을 방문했지?’에 답하는 자리를 잇던 that을 뺀 형태예요."
        ],
        ex: [
          { en: "The park where we played soccer is small.", ko: "우리가 축구를 한 공원은 작아요.", mark: [[2, 5, "형용사절"]] },
          { en: "The park we visited is small.", ko: "우리가 방문한 공원은 작아요.", mark: [[2, 3, "형용사절"]] }
        ],
        diagram: { type: "nest", s: "The park [we visited] is small.", label: "형용사절", role: "수식어" }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 절에 알맞은 이름을 붙여요.",
        s: "I met a girl whose sister sings in a band.", ask: [[4, 9, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "whose sister는 ‘그 소녀의 언니나 여동생’이라는 뜻이에요. whose부터 band까지가 a girl을 꾸며요."
      },
      {
        t: "span", k: "the shop을 꾸미는 형용사절의 양 끝을 눌러요.",
        s: "The shop where we bought these shoes is closed.", a: [2, 6],
        ex: "‘우리가 이 신발을 산’이라는 설명은 where we bought these shoes예요. is closed는 가게가 문을 닫았다는 바깥 문장의 말이에요."
      },
      {
        t: "mc", k: "밑줄 친 형용사절의 뜻을 골라요.",
        q: "The girl <u>whose dog is small</u> is Emma.",
        o: ["개가 작은", "작은 개를 보는", "개가 작은 이유", "작은 개가 있는 곳"],
        ex: "whose dog는 ‘그 소녀의 개’라는 뜻이에요. 그 개가 작다고 말하며 소녀를 설명해요."
      },
      {
        t: "sort", k: "밑줄이 앞 명사를 꾸미는지, 문장 속에 내용을 담는지 살펴보고 분류해요.",
        bins: ["형용사절", "명사절"],
        items: [
          ["I remember the day <u>when we met</u>.", "형용사절"],
          ["I know <u>when we met</u>.", "명사절"],
          ["That is the cafe <u>where Emma works</u>.", "형용사절"],
          ["I know <u>where Emma works</u>.", "명사절"],
          ["I know the reason <u>why Tom left</u>.", "형용사절"],
          ["I know <u>why Tom left</u>.", "명사절"]
        ],
        ex: "the day, the cafe, the reason을 설명하는 절은 형용사절이에요. know 바로 뒤에서 ‘무엇을 아는지’를 담은 절은 명사절이에요."
      },
      {
        t: "span", k: "연결 말이 생략된 형용사절의 첫 낱말과 끝 낱말을 눌러요.",
        s: "The jacket I bought yesterday is warm.", a: [2, 4],
        ex: "I bought yesterday는 ‘내가 어제 산’이라는 뜻으로 재킷을 꾸며요. 재킷이 작은 절에서 ‘무엇을 샀지?’에 답해서 연결 말을 뺄 수 있어요."
      },
      {
        t: "ox", k: "that을 빼도 같은 뜻의 올바른 문장이 되는지 판단해요.",
        q: "The book <u>that I borrowed</u> is funny.에서 that을 생략할 수 있어요.", a: true,
        ex: "I가 작은 절의 주어이고 the book은 내가 빌린 물건이에요. 여기서는 목적어 자리를 잇는 that을 뺄 수 있어요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "‘어머니가 선생님인 소녀’가 되도록 빈칸에 들어갈 말을 골라요.",
        q: "The girl ___ mother is a teacher is Mina.",
        o: ["whose", "which", "where", "whether"],
        ex: "whose mother는 ‘그 소녀의 어머니’예요. whose가 소녀와 어머니의 관계를 이어 줘요."
      },
      {
        t: "mc", k: "‘우리가 축구를 한 공원’이 되도록 빈칸에 들어갈 말을 골라요.",
        q: "The park ___ we played soccer is near my house.",
        o: ["where", "which", "whose", "whether"],
        ex: "we played soccer에는 주어, 동사, 목적어가 있어요. 앞의 공원은 축구를 한 장소이므로 where로 이어 줘요."
      },
      {
        t: "mc", k: "‘우리가 만난 날’이 되도록 빈칸에 들어갈 말을 골라요.",
        q: "The day ___ we met was rainy.",
        o: ["when", "where", "whose", "whether"],
        ex: "the day는 우리가 만난 때를 가리켜요. 여기에 when we met을 붙여요."
      },
      {
        t: "mc", k: "‘내가 전화한 이유’가 되도록 빈칸에 들어갈 말을 골라요.",
        q: "The reason ___ I called was simple.",
        o: ["why", "where", "when", "whose"],
        ex: "the reason에 전화한 까닭을 이어 주려면 why를 써요."
      },
      {
        t: "tag", k: "밑줄 친 덩어리에 알맞은 이름을 붙여요.",
        s: "The soup Mina made smells good.", ask: [[2, 3, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "Mina made가 the soup을 꾸며 ‘미나가 만든 수프’가 돼요. made의 목적어 자리를 잇는 관계대명사가 생략되었어요."
      },
      {
        t: "tag", k: "장소 명사 뒤의 밑줄 친 절에 알맞은 이름을 붙여요.",
        s: "This is the room where we practice.", ask: [[4, 6, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "where we practice는 the room 뒤에서 ‘우리가 연습하는 방’이라는 뜻을 만들어요."
      },
      {
        t: "span", k: "whose로 시작해 소년을 설명하는 절의 양 끝을 눌러요.",
        s: "The boy whose brother plays tennis is my friend.", a: [2, 5],
        ex: "whose brother plays tennis 전체가 소년을 설명해요. ‘형이나 남동생이 테니스를 치는 소년’이라는 뜻이에요."
      },
      {
        t: "span", k: "연결 말이 빠진 형용사절의 양 끝을 눌러요.",
        s: "The letter Emma sent arrived today.", a: [2, 3],
        ex: "엠마가 보낸 것은 편지예요. Emma sent가 바로 앞 the letter를 꾸며요."
      },
      {
        t: "sort", k: "밑줄 친 절이 명사를 꾸미면 형용사절, 아는 내용 같은 것을 담으면 명사절 상자에 넣어요.",
        bins: ["형용사절", "명사절"],
        items: [
          ["I know <u>when school starts</u>.", "명사절"],
          ["The shoes <u>Jisu bought</u> are blue.", "형용사절"],
          ["I remember <u>why we stopped</u>.", "명사절"],
          ["I like the school <u>where Mina teaches</u>.", "형용사절"],
          ["Mina told me <u>where she teaches</u>.", "명사절"],
          ["The girl <u>whose dad is a pilot</u> is Jisu.", "형용사절"]
        ],
        ex: "shoes, school, girl에 밑줄 친 설명이 붙어 있으면 형용사절이에요. 아는 내용, 기억하는 내용, 말해 준 내용을 담은 절은 명사절이에요."
      },
      {
        t: "order", k: "관계대명사를 생략해 문장을 만들어요.",
        ko: "내가 빌린 자전거가 고장 났어요.",
        a: "The bike I borrowed broke.",
        ex: "I borrowed를 The bike 뒤에 붙여 ‘내가 빌린 자전거’를 만들어요. 문장 전체의 동사 broke는 그 뒤에 와요."
      },
      {
        t: "ox", k: "that을 빼도 같은 뜻의 올바른 문장이 되는지 판단해요.",
        q: "The cat <u>that sleeps on the sofa</u> is mine.에서 that을 생략할 수 있어요.", a: false,
        ex: "잠을 자는 것은 고양이예요. 이렇게 작은 절의 주어 자리를 잇는 that은 필요해요."
      },
      {
        t: "ox", k: "밑줄 친 절이 꾸미는 말에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I know the reason <u>why Jisu called</u>.에서 밑줄은 the reason을 꾸며요.", a: true,
        ex: "why Jisu called는 ‘지수가 전화한’이라는 설명을 the reason 뒤에 붙여 줘요."
      }
    ]
  },
  {
    id: "4-5", stage: 4, title: "부사절", en: "Adverb Clauses", level: "중2", icon: "⏱️",
    goal: "부사절을 찾아 바깥 문장에 때, 이유, 조건, 뜻밖의 상황, 목적 중 무엇을 더하는지 말할 수 있어요.",
    cards: [
      {
        title: "문장에 상황을 더하는 작은 칸",
        desc: [
          "3층의 부사구처럼 부사절도 일이 언제, 왜, 어떤 조건에서 일어나는지 알려 줘요.",
          "부사절 안에는 자기 주어와 동사가 있어요. 작은 상황 설명 카드가 큰 문장에 붙는 셈이에요.",
          "부사절을 떼고 읽어 보세요. 예문에서 우리는 집에 있었다는 주된 이야기가 남아요."
        ],
        ex: [{ en: "We stayed home because it was raining.", ko: "비가 와서 우리는 집에 있었어요.", mark: [[3, 6, "부사절"]] }],
        diagram: { type: "nest", s: "We stayed home [because it was raining].", label: "부사절", role: "수식어" }
      },
      {
        title: "when은 ‘~할 때’, while은 ‘~하는 동안’",
        desc: [
          "when은 ‘언제 그랬지?’에 답해 줘요. 종이 울렸을 때처럼 어떤 일이 일어난 때를 짚을 수 있어요.",
          "while은 한 일이 이어지는 동안 다른 일이 함께 일어났다는 걸 보여 줘요.",
          "이 예들처럼 부사절을 문장 앞에 놓을 때는 두 덩어리 사이에 쉼표를 써요."
        ],
        ex: [
          { en: "When the bell rang, we left.", ko: "종이 울렸을 때 우리는 나갔어요.", mark: [[0, 3, "부사절"]] },
          { en: "While Dad was cooking, I set the table.", ko: "아빠가 요리하는 동안 나는 식탁을 차렸어요.", mark: [[0, 3, "부사절"]] }
        ],
        diagram: { type: "nest", s: "[While Dad was cooking], I set the table.", label: "부사절", role: "수식어" }
      },
      {
        title: "because는 이유, if는 조건을 더해요",
        desc: [
          "because가 이끄는 절은 한국어의 ‘~해서’처럼 그 일이 일어난 까닭을 알려 줘요.",
          "if가 이끄는 조건절은 ‘~라면’처럼 어떤 경우에 그 일이 일어날지를 알려 줘요.",
          "가령 ‘아파서 쉬었어요’와 ‘아프면 쉬어요’는 앞부분이 각각 이유와 조건을 더해요."
        ],
        ex: [
          { en: "I rested because I felt sick.", ko: "몸이 안 좋아서 쉬었어요.", mark: [[2, 5, "부사절"]] },
          { en: "If you feel sick, you can rest.", ko: "몸이 안 좋으면 쉬어도 돼요.", mark: [[0, 3, "부사절"]] }
        ],
        diagram: {
          type: "table",
          head: ["부사절의 시작", "무엇을 알려 주나요?", "예"],
          rows: [["because", "왜 그랬나요?", "because I felt sick"], ["if", "어떤 경우인가요?", "if you feel sick"]]
        }
      },
      {
        title: "although는 ‘~인데도’",
        desc: [
          "비가 오면 보통 산책하기 어려울 것 같아요. 그런데 실제로 산책을 갈 수도 있지요.",
          "although가 이끄는 절은 이처럼 예상과 어긋나는 상황을 ‘~인데도’라고 덧붙여요.",
          "앞의 비 이야기와 뒤의 산책 이야기를 함께 읽어 봐요."
        ],
        ex: [{ en: "Although it was raining, we went for a walk.", ko: "비가 오는데도 우리는 산책하러 갔어요.", mark: [[0, 3, "부사절"]] }],
        diagram: { type: "nest", s: "[Although it was raining], we went for a walk.", label: "부사절", role: "수식어" }
      },
      {
        title: "so that은 ‘~할 수 있도록’",
        desc: [
          "이번 예문에서는 so that이 ‘무엇을 하려고 그랬지?’에 답하는 목적의 표지판이에요.",
          "미나가 천천히 말한 목적은 모두가 내용을 이해할 수 있게 하는 거예요.",
          "이때 소리 내 읽어 보면 so that부터 끝까지 ‘~할 수 있도록’이라는 덩어리로 연결돼요."
        ],
        ex: [{ en: "Mina spoke slowly so that everyone could understand.", ko: "모두가 이해할 수 있도록 미나는 천천히 말했어요.", mark: [[3, 7, "부사절"]] }],
        diagram: { type: "nest", s: "Mina spoke slowly [so that everyone could understand].", label: "부사절", role: "수식어" }
      }
    ],
    practice: [
      {
        t: "tag", k: "주된 이야기를 하는 절과 때를 더하는 절에 이름을 붙여요.",
        s: "When school ends, Mina walks home.", ask: [[0, 2, "부사절"], [3, 5, "주절"]],
        opts: ["주절", "명사절", "부사절"],
        ex: "‘미나가 걸어서 집에 가요’가 주된 이야기예요. when으로 시작하는 부사절은 그 일이 일어나는 때를 알려 줘요."
      },
      {
        t: "span", k: "톰이 왜 안에 있었는지 이유를 알려 주는 절의 양 끝을 눌러요.",
        s: "Tom stayed inside because he felt sick.", a: [3, 6],
        ex: "이유는 ‘톰의 몸이 안 좋았기 때문에’예요. because부터 sick까지를 눌러요."
      },
      {
        t: "sort", k: "밑줄에 작은 주어와 동사가 함께 있으면 부사절, 여기서 그 둘이 없으면 부사구로 분류해요.",
        bins: ["부사절", "부사구"],
        items: [
          ["We waited <u>at the bus stop</u>.", "부사구"],
          ["We left <u>when the bell rang</u>.", "부사절"],
          ["Emma stayed inside <u>because of the rain</u>.", "부사구"],
          ["You can rest <u>if you feel tired</u>.", "부사절"],
          ["Mina went to the store <u>for some milk</u>.", "부사구"],
          ["Tom studied <u>while I cooked</u>.", "부사절"]
        ],
        ex: "밑줄 친 말은 모두 상황을 더해요. the bell rang, you feel, I cooked처럼 안에 자기 주어와 동사가 있으면 부사절이에요."
      },
      {
        t: "mc", k: "‘내가 요리하는 동안’이라는 뜻이 되도록 빈칸에 들어갈 말을 골라요.",
        q: "Tom studied ___ I was cooking.",
        o: ["while", "because", "although", "so that"],
        ex: "내가 요리하는 동안 톰이 공부했다고, 두 일이 이어진 시간을 말하려면 while을 써요."
      },
      {
        t: "span", k: "‘피곤했는데도’라는 뜻을 더하는 부사절의 양 끝을 눌러요.",
        s: "Although Emma was tired, she finished her work.", a: [0, 3],
        ex: "Although Emma was tired가 피곤했다는 상황을 더해요. 피곤했는데도 엠마는 일을 끝냈어요."
      },
      {
        t: "ox", k: "밑줄 친 부사절에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "<u>If you need help</u>, call me.의 밑줄은 ‘도움이 필요하면’이라는 조건을 더해요.", a: true,
        ex: "if절이 ‘어떤 경우에 전화하지?’에 답해요. 도움이 필요한 경우에 전화하라는 말이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 부사절이 더하는 내용을 골라요.",
        q: "You can use my phone <u>if you need it</u>.",
        o: ["조건", "이유", "목적", "일이 일어난 때"],
        ex: "‘휴대 전화가 필요하면’이라는 조건에서 쓸 수 있다고 말해요."
      },
      {
        t: "mc", k: "밑줄 친 부사절을 어떻게 옮기면 자연스러운지 골라요.",
        q: "Mina took a taxi <u>because she was late</u>.",
        o: ["늦어서", "늦었는데도", "늦지 않도록", "늦었는지"],
        ex: "because는 ‘왜 택시를 탔지?’에 답을 이어요. 미나는 늦어서 택시를 탔어요."
      },
      {
        t: "mc", k: "밑줄 친 부사절을 어떻게 옮기면 자연스러운지 골라요.",
        q: "<u>Although it was cold</u>, we played outside.",
        o: ["추웠는데도", "밖이 추웠기 때문에", "밖이 추워지기 전에", "밖이 추워질 경우에"],
        ex: "추우면 밖에서 놀기 어려울 것 같지만 실제로 밖에서 놀았어요. Although는 이 예상과 다른 상황을 이어요."
      },
      {
        t: "mc", k: "밑줄 친 절이 알려 주는 내용을 골라요.",
        q: "I left a note <u>so that Tom could find me</u>.",
        o: ["쪽지를 남긴 목적", "톰이 나를 찾은 시각", "톰이 쪽지를 쓴 이유", "쪽지를 찾을 수 있는 장소"],
        ex: "‘톰이 나를 찾을 수 있도록’ 쪽지를 남겼어요. so that절에 쪽지를 남긴 목적이 들어 있어요."
      },
      {
        t: "tag", k: "주된 이야기를 하는 절과 함께 일어난 때를 더하는 절에 이름을 붙여요.",
        s: "While I read a book, Mina drew a picture.", ask: [[0, 4, "부사절"], [5, 8, "주절"]],
        opts: ["주절", "명사절", "형용사절", "부사절"],
        ex: "미나가 그림을 그렸다는 말이 주절이에요. while이 이끄는 절은 내가 책을 읽는 동안 그림을 그렸다고 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 절에 알맞은 이름을 붙여요.",
        s: "Jisu turned on the light so that we could see.", ask: [[5, 9, "부사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "밑줄을 빼도 지수가 불을 켰다는 문장이 남아요. so that절은 우리가 볼 수 있게 하려는 목적을 더해요."
      },
      {
        t: "span", k: "‘시험이 끝나면’에 해당하는 절의 양 끝을 눌러요.",
        s: "We can talk when the test ends.", a: [3, 6],
        ex: "when the test ends가 우리가 이야기할 수 있는 때를 알려 줘요."
      },
      {
        t: "span", k: "우리가 자전거를 탈 수 있는 조건을 알려 주는 절의 양 끝을 눌러요.",
        s: "If the weather is nice, we can ride our bikes.", a: [0, 4],
        ex: "‘날씨가 좋으면’이라는 조건은 If the weather is nice 전체예요. 그 뒤에는 우리가 할 수 있는 일이 나와요."
      },
      {
        t: "sort", k: "밑줄에 작은 주어와 동사가 있는지 살펴보고 부사절과 부사구를 나눠요.",
        bins: ["부사절", "부사구"],
        items: [
          ["Mina called me <u>after lunch</u>.", "부사구"],
          ["Mina called me <u>when lunch ended</u>.", "부사절"],
          ["Jisu ran <u>before breakfast</u>.", "부사구"],
          ["Jisu wrote it down <u>so that she could remember it</u>.", "부사절"],
          ["We got wet <u>although we had an umbrella</u>.", "부사절"],
          ["We waited <u>under the tree</u>.", "부사구"]
        ],
        ex: "lunch ended, she could remember, we had처럼 안에 자기 주어와 동사가 있는 밑줄은 부사절이에요. 나머지 밑줄은 장소나 때를 더하는 부사구예요."
      },
      {
        t: "order", k: "‘우리는 떠났어요’를 먼저 놓고, 그 이유를 잇는 문장을 만들어요.",
        ko: "추워서 우리는 떠났어요.",
        a: "We left because it was cold.",
        ex: "We left 뒤에 ‘추웠기 때문에’라는 부사절 because it was cold를 붙여요."
      },
      {
        t: "ox", k: "밑줄 친 부사절이 더하는 뜻에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I listened to music <u>while I cleaned my room</u>.에서 밑줄은 음악을 들은 이유를 알려 줘요.", a: false,
        ex: "while절은 음악을 들은 때를 알려 줘요. 방을 청소하는 동안 음악도 들었다는 말이에요."
      },
      {
        t: "ox", k: "밑줄을 빼도 완성된 문장이 남으면 O, 그렇지 않으면 X를 골라요.",
        q: "We walked home <u>although it was dark</u>.에서 밑줄을 빼도 ‘우리는 걸어서 집에 갔다’는 문장이 남아요.", a: true,
        ex: "We walked home.만으로 누가 무엇을 했는지 알 수 있어요. although절은 그때 어두웠다는 상황을 더해요."
      }
    ]
  },
  {
    id: "4-6", stage: 4, title: "절 구별하기", en: "Telling Clauses Apart", level: "중3", icon: "🔍",
    goal: "that과 when이 보이는 자리를 살펴보고 세 가지 시험으로 명사절, 형용사절, 부사절을 구별할 수 있어요.",
    cards: [
      {
        title: "that의 세 얼굴",
        desc: [
          "That is my bike.에서 That은 ‘저것’이라는 대명사예요.",
          "I know that you are ready.에서는 that이 ‘네가 준비됐다는 것’이라는 명사절의 문을 열어요.",
          "the bike that I borrowed에서는 that이 자전거에 설명을 이어 형용사절을 만들어요."
        ],
        ex: [
          { en: "That is my bike.", ko: "저건 내 자전거예요.", mark: [[0, 0, "대명사"]] },
          { en: "I know that you are ready.", ko: "네가 준비됐다는 걸 알아요.", mark: [[2, 5, "명사절"]] },
          { en: "This is the bike that I borrowed.", ko: "이건 내가 빌린 자전거예요.", mark: [[4, 6, "형용사절"]] }
        ],
        diagram: {
          type: "table",
          head: ["that이 보이는 자리", "이 예에서 하는 일"],
          rows: [
            ["That is my bike.", "저것을 가리켜요."],
            ["I know [that you are ready].", "아는 내용이 시작돼요."],
            ["This is the bike [that I borrowed].", "자전거에 설명이 붙어요."]
          ]
        }
      },
      {
        title: "that절 앞을 한 칸 살펴봐요",
        desc: [
          "I know that the store closes at six.에서 know 다음 덩어리가 아는 내용을 통째로 담아요. I know it.이라고 바꿔 말할 수 있어요.",
          "I know a store that closes at six.에서 that절은 a store 뒤에 붙어요.",
          "이때 아는 것은 ‘가게’이고, that절은 어느 가게인지 설명하는 이름표예요."
        ],
        ex: [
          { en: "I know that the store closes at six.", ko: "그 가게가 여섯 시에 문을 닫는다는 걸 알아요.", mark: [[2, 7, "명사절"]] },
          { en: "I know a store that closes at six.", ko: "여섯 시에 문을 닫는 가게를 한 곳 알아요.", mark: [[4, 7, "형용사절"]] }
        ],
        diagram: { type: "nest", s: "I know a store [that closes at six].", label: "형용사절", role: "수식어" }
      },
      {
        title: "when도 자리에 따라 일이 달라져요",
        desc: [
          "‘언제 떠나는지’가 아는 내용이면, when절이 명사처럼 목적어 자리에 들어가요.",
          "‘우리가 떠난 날’에서 when절은 바로 앞의 the day를 꾸며요.",
          "‘버스가 출발할 때 전화할게요’에서는 when절을 빼도 전화하겠다는 말이 남아요. when절은 때를 더해요."
        ],
        ex: [
          { en: "I know when the bus leaves.", ko: "버스가 언제 출발하는지 알아요.", mark: [[2, 5, "명사절"]] },
          { en: "I remember the day when we left.", ko: "우리가 떠난 날을 기억해요.", mark: [[4, 6, "형용사절"]] },
          { en: "I'll call you when the bus leaves.", ko: "버스가 출발할 때 전화할게요.", mark: [[3, 6, "부사절"]] }
        ],
        diagram: {
          type: "table",
          head: ["문장", "when절의 이름"],
          rows: [
            ["I know [when the bus leaves].", "명사절"],
            ["I remember the day [when we left].", "형용사절"],
            ["I'll call you [when the bus leaves].", "부사절"]
          ]
        }
      },
      {
        title: "세 가지 시험으로 역할을 찾아요",
        desc: [
          "명사 자리 시험을 해요. 아는 내용을 it이나 something 같은 명사 역할의 말로 바꿔 봐요.",
          "앞 명사 시험을 해요. 절이 명사 바로 뒤에서 ‘어느 사람? 어떤 물건?’에 답하는지 확인해요.",
          "빼기 시험을 해요. 절을 빼도 기본 문장이 남고, 절이 때나 이유 같은 상황을 더하면 부사절이에요.",
          "빼기 시험은 ‘무슨 설명을 더하는가?’와 함께 써요. 가방을 꾸미는 절도 빼고 읽을 수 있기 때문이에요."
        ],
        ex: [{ en: "Mina likes the bag that I made.", ko: "미나는 내가 만든 가방을 좋아해요.", mark: [[4, 6, "형용사절"]] }],
        diagram: {
          type: "table",
          head: ["시험", "해 보는 말", "찾는 절"],
          rows: [
            ["명사 자리", "I know [when the game starts]. → I know it.", "명사절"],
            ["앞 명사", "the bag [that I made] → 어느 가방인가요?", "형용사절"],
            ["빼기와 상황", "We left [because it was late]. → We left.", "부사절"]
          ]
        }
      },
      {
        title: "새 예문에서 역할 시험을 해 봐요",
        desc: [
          "if를 만나면 ‘~인지’라는 궁금한 내용인지, ‘~라면’이라는 조건인지 살펴봐요.",
          "첫 예문에서는 도서관이 열려 있는지가 모르는 내용이에요.",
          "둘째 예문에서는 도서관이 열려 있으면 거기서 공부하겠다고 말해요. 도서관이 열려 있는지가 조건이에요."
        ],
        ex: [
          { en: "I don't know if the library is open.", ko: "도서관이 열려 있는지 모르겠어요.", mark: [[3, 7, "명사절"]] },
          { en: "If the library is open, I'll study there.", ko: "도서관이 열려 있으면 거기서 공부할 거예요.", mark: [[0, 4, "부사절"]] }
        ],
        diagram: { type: "nest", s: "[If the library is open], I'll study there.", label: "부사절", role: "수식어" }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 that절에 알맞은 이름을 붙여요.",
        s: "I know a shop that sells school bags.", ask: [[4, 7, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "‘책가방을 파는’이라는 설명이 바로 앞 a shop에 붙어요. 어느 가게인지 알려 주므로 형용사절이에요."
      },
      {
        t: "span", k: "점심을 만든 때를 더하는 부사절의 양 끝을 눌러요.",
        s: "When we got home, we made lunch.", a: [0, 3],
        ex: "We made lunch.가 기본 문장이에요. When we got home이 점심을 만든 때를 더해요."
      },
      {
        t: "sort", k: "밑줄의 역할을 보고 세 가지 절로 분류해요.",
        bins: ["명사절", "형용사절", "부사절"],
        items: [
          ["I don't know <u>when the game starts</u>.", "명사절"],
          ["I saw the house <u>that Mina likes</u>.", "형용사절"],
          ["<u>When the game ends</u>, we will go home.", "부사절"],
          ["I think <u>that the game starts at three</u>.", "명사절"],
          ["I remember the day <u>when the school opened</u>.", "형용사절"],
          ["<u>If I finish early</u>, I will help you.", "부사절"]
        ],
        ex: "생각하거나 아는 내용이면 명사절, house나 day를 꾸미면 형용사절이에요. 때나 조건을 보태면 부사절이에요."
      },
      {
        t: "mc", k: "‘저것’을 가리키는 밑줄 친 한 낱말의 품사를 골라요.",
        q: "<u>That</u> is my bike.",
        o: ["대명사", "접속사", "형용사", "감탄사"],
        ex: "That이 ‘저것’을 가리키고 혼자 주어 자리에 들어갔어요. 여기서 That의 종류는 대명사예요."
      },
      {
        t: "span", k: "엠마가 말한 내용을 담은 명사절의 양 끝을 눌러요.",
        s: "Emma said that she liked the movie.", a: [2, 6],
        ex: "Emma said it.이라고 하면 it이 엠마가 말한 내용 자리를 차지해요. 원래 문장에서는 that she liked the movie 전체가 그 자리에 있어요."
      },
      {
        t: "ox", k: "밑줄 친 절에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "I remember the day <u>when we first met</u>.에서 밑줄은 the day를 꾸미는 형용사절이에요.", a: true,
        ex: "기억하는 것은 ‘그날’이에요. when we first met은 ‘우리가 처음 만난’이라는 설명을 붙여 줘요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 덩어리를 it으로 바꿔 본 뒤, 원래 덩어리의 이름을 골라요.",
        q: "I know <u>that Mina lost the key</u>.",
        o: ["명사절", "형용사절", "부사절", "등위절"],
        ex: "I know it.에서 it이 들어가는 자리는 아는 내용을 담는 목적어 자리예요. 그 자리를 절이 차지해서 명사절이에요."
      },
      {
        t: "mc", k: "밑줄을 빼고 남은 문장을 읽어 본 뒤, 밑줄 친 절의 이름을 골라요.",
        q: "Tom was reading <u>when I got home</u>.",
        o: ["부사절", "형용사절", "명사절", "등위절"],
        ex: "Tom was reading.만으로 문장이 되고, when절은 톰이 책을 읽고 있던 때를 더해요."
      },
      {
        t: "mc", k: "밑줄 친 that절이 바로 앞에서 꾸미는 말을 골라요.",
        q: "Mina needs a bag <u>that can hold her books</u>.",
        o: ["a bag", "her books", "Mina needs", "needs a bag"],
        ex: "책을 담을 수 있는 것은 가방이에요. that절이 어느 가방이 필요한지 설명해요."
      },
      {
        t: "mc", k: "‘내가 먼저 도착하면’이라는 조건을 더하는 문장을 골라요.",
        q: "if가 문장에서 하는 일을 살펴봐요.",
        o: [
          "If I get there first, I'll call you.",
          "I don't know if I'll get there first.",
          "Check if I can get there before you.",
          "Can you tell me if I'll get there first?"
        ],
        ex: "If I get there first는 ‘어떤 경우에 전화할 건가요?’에 답해요. 나머지 문장에서는 if가 ‘~인지’라는 궁금한 내용을 이어요."
      },
      {
        t: "tag", k: "이유를 더하는 절과 아는 내용을 담은 절에 이름을 붙여요.",
        s: "Because the bus was late, I knew that we would miss the start.",
        ask: [[0, 4, "부사절"], [7, 12, "명사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "because절은 그렇게 생각한 이유를 더해요. that절 전체는 시작을 놓칠 거라는, 내가 알게 된 내용이에요."
      },
      {
        t: "tag", k: "밑줄 친 when절에 알맞은 이름을 붙여요.",
        s: "Emma remembers the summer when she learned to swim.", ask: [[4, 8, "형용사절"]],
        opts: ["명사절", "형용사절", "부사절"],
        ex: "when she learned to swim은 the summer에 붙어서 어느 여름인지 알려 줘요."
      },
      {
        t: "span", k: "I know가 받는 내용을 전부 담은 명사절의 양 끝을 눌러요.",
        s: "I know that the girl who won is Mina.", a: [2, 8],
        ex: "아는 내용은 ‘우승한 소녀가 미나라는 것’ 전체예요. who won은 그 안에서 the girl만 꾸며요."
      },
      {
        t: "span", k: "the photo에 설명을 붙이는 형용사절의 양 끝을 눌러요.",
        s: "Mina kept the photo that we took.", a: [4, 6],
        ex: "‘우리가 찍은’은 that we took이에요. 미나가 간직한 사진이 어느 사진인지 알려 줘요."
      },
      {
        t: "sort", k: "밑줄 친 절이 문장에서 맡은 일을 보고 분류해요.",
        bins: ["명사절", "형용사절", "부사절"],
        items: [
          ["Mina said <u>that she was tired</u>.", "명사절"],
          ["We left <u>when the movie ended</u>.", "부사절"],
          ["This is the movie <u>that we watched</u>.", "형용사절"],
          ["Jisu asked <u>when the movie ended</u>.", "명사절"],
          ["I remember the day <u>when we watched the movie</u>.", "형용사절"],
          ["We waited <u>because the movie was still on</u>.", "부사절"]
        ],
        ex: "말하거나 묻는 내용은 명사절, 영화나 날을 꾸미는 설명은 형용사절이에요. 떠난 때나 기다린 이유는 부사절로 더해요."
      },
      {
        t: "order", k: "‘~라고’를 뜻하는 that절을 I think 뒤에 넣어 문장을 만들어요.",
        ko: "나는 그 친구 말이 맞다고 생각해요.",
        a: "I think that she is right.",
        ex: "생각하는 내용은 ‘그 친구 말이 맞다’예요. that she is right 전체가 think 뒤에 와요."
      },
      {
        t: "ox", k: "밑줄 친 that에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "<u>That</u> is my bag.에서 That은 명사절을 시작하는 말이에요.", a: false,
        ex: "여기서 That은 ‘저것’이라는 대명사예요. That 하나가 문장의 주어예요."
      },
      {
        t: "ox", k: "밑줄 친 when절에 대한 설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "<u>When practice ends</u>, we can go home.에서 밑줄은 집에 갈 수 있는 때를 더하는 부사절이에요.", a: true,
        ex: "밑줄을 빼면 We can go home.이 남아요. 연습이 끝날 때 집에 갈 수 있다는 상황을 더해요."
      }
    ]
  }
);
