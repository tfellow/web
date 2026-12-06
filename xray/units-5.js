window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "3-2", stage: 3, title: "명사 역할 구", en: "Phrases That Act Like Nouns", level: "중2", icon: "📦",
    goal: "to부정사와 동명사 덩어리가 주어, 목적어, 보어 중 어느 칸에 들어가는지 찾을 수 있어요.",
    cards: [
      {
        title: "명사 한 칸에 낱말 여러 개가 들어가요",
        desc: [
          "문장 기차에는 낱말 여러 개가 함께 타는 칸도 있어요.",
          "‘미나는 음악을 좋아해요’에서 ‘음악을’ 대신 ‘피아노 치는 것을’ 넣어 볼까요?",
          "영어에서도 music이 있던 목적어 칸에 playing the piano가 통째로 들어가요.",
          "이렇게 명사처럼 일하는 덩어리를 명사구라고 해요."
        ],
        ex: [
          { en: "Mina likes music.", ko: "미나는 음악을 좋아해요.", mark: [[2, 2, "목적어"]] },
          { en: "Mina likes playing the piano.", ko: "미나는 피아노 치는 것을 좋아해요.", mark: [[2, 4, "명사구"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["likes", "동사"], ["playing the piano.", "목적어"]] }
      },
      {
        title: "하는 일도 주어가 될 수 있어요",
        desc: [
          "read에 -ing를 붙인 reading이 ‘읽는 것’처럼 명사 일을 하면 동명사라고 해요.",
          "to ask처럼 to 뒤에 동사원형을 붙인 모양은 to부정사이고, 여기서는 ‘청하는 것’이라는 뜻이에요.",
          "‘무엇이 마음을 편하게 해 줘요?’라고 물으면 ‘자기 전에 책을 읽는 것’이라고 답할 수 있어요.",
          "Reading before bed가 통째로 주어 칸에 들어가요."
        ],
        ex: [
          { en: "Reading before bed helps me relax.", ko: "자기 전에 책을 읽으면 마음이 편해져요.", mark: [[0, 2, "주어"]] },
          { en: "To ask for help can be hard.", ko: "도움을 청하는 건 어려울 수 있어요.", mark: [[0, 3, "주어"]] }
        ],
        diagram: { type: "blocks", parts: [["To ask for help", "주어"], ["can be", "동사"], ["hard.", "보어"]] }
      },
      {
        title: "무엇을 즐기고 무엇을 바라나요?",
        desc: [
          "‘지수는 무엇을 즐겨요?’라는 질문에 ‘만화 그리기를’이라고 답할 수 있어요.",
          "영어에서도 drawing cartoons가 즐기는 일을 알려 줘요.",
          "두 낱말이 함께 목적어 칸에 들어가요.",
          "hope 뒤의 to win the race는 톰이 바라는 일을 한 덩어리로 말해 줘요."
        ],
        ex: [
          { en: "Jisu enjoys drawing cartoons.", ko: "지수는 만화 그리기를 즐겨요.", mark: [[2, 3, "목적어"]] },
          { en: "Tom hopes to win the race.", ko: "톰은 경주에서 이기기를 바라요.", mark: [[2, 5, "목적어"]] }
        ],
        tip: "어떤 일을 즐긴다고 할 때 enjoy 뒤에 -ing를 써요. 어떤 일을 하길 바란다고 할 때 hope 뒤에 to + 동사원형을 쓸 수 있어요."
      },
      {
        title: "계획이나 취미가 무엇인지 말해요",
        desc: [
          "‘내 계획은 책 두 권을 읽는 것이에요’에서 ‘책 두 권을 읽는 것’이 계획의 내용을 채워 줘요.",
          "영어에서도 be동사 뒤에 덩어리를 놓아 앞의 주어가 무엇인지 설명할 수 있어요.",
          "이때 덩어리의 역할은 보어예요.",
          "계획을 말할 때는 to read two books, 취미를 말할 때는 making paper flowers처럼 쓸 수 있어요."
        ],
        ex: [
          { en: "My plan is to read two books.", ko: "내 계획은 책 두 권을 읽는 것이에요.", mark: [[3, 6, "보어"]] },
          { en: "Mina's hobby is making paper flowers.", ko: "미나의 취미는 종이꽃 만들기예요.", mark: [[3, 5, "보어"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina's hobby", "주어"], ["is", "동사"], ["making paper flowers.", "보어"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "표시한 덩어리에 문장 속 역할을 붙여요.", s: "Drawing maps takes time.",
        ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "목적어"]], opts: ["주어", "동사", "목적어", "보어"],
        ex: "‘지도 그리는 것’이 주어예요. takes가 동사이고, 무엇이 필요한지를 말하는 time이 목적어예요."
      },
      {
        t: "span", k: "엠마가 하기로 한 일을 나타내는 to부정사 덩어리의 처음과 끝을 눌러요.",
        s: "Emma decided to join the school band.", a: [2, 6],
        ex: "엠마가 하기로 한 일은 ‘학교 밴드에 들어가는 것’이에요. to부터 band까지 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["주어", "목적어", "보어"],
        items: [
          ["<u>Making soup</u> takes time.", "주어"],
          ["Tom wants <u>to learn French</u>.", "목적어"],
          ["Emma's goal is <u>to save money</u>.", "보어"],
          ["<u>Taking photos</u> is fun.", "주어"],
          ["Jisu enjoys <u>reading comics</u>.", "목적어"],
          ["Mina's job is <u>feeding the dogs</u>.", "보어"]
        ],
        ex: "무엇이 어떤지를 말할 때 앞에서 그 대상을 알려 주면 주어예요. 동사가 받는 일은 목적어, 여기서 is 뒤에 목표나 일이 무엇인지 채워 주는 말은 보어예요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리의 역할을 골라요.",
        q: "Mina's goal is <u>to finish the race</u>.", o: ["보어", "주어", "목적어", "수식어"],
        ex: "to finish the race는 미나의 목표가 무엇인지 설명해요. 주어의 내용을 채우는 보어예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "톰은 조종사가 되고 싶어 해요.", a: "Tom wants to be a pilot.",
        ex: "wants 뒤에 to be a pilot을 놓아요. ‘조종사가 되는 것’이 톰이 원하는 일이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Tom enjoys swimming in the pool.에서 문장의 동사는 swimming이에요.", a: false,
        ex: "문장의 동사는 enjoys예요. swimming in the pool은 톰이 즐기는 일이므로 목적어 칸에 들어가요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 덩어리의 역할을 골라요.",
        q: "<u>Seeing old friends</u> makes Emma happy.", o: ["주어", "보어", "목적어", "수식어"],
        ex: "무엇이 엠마를 행복하게 하는지 물어 보세요. ‘오랜 친구들을 만나는 것’이 통째로 주어예요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 내용을 골라요.",
        q: "I finished <u>packing my bag</u>.", o: ["끝낸 일", "일을 끝낸 사람", "일을 끝낸 시간", "일을 끝낸 장소"],
        ex: "‘무엇을 끝냈어요?’에 답하는 말은 packing my bag이에요. ‘가방을 싸는 것’이 목적어 칸에 들어가요."
      },
      {
        t: "mc", k: "빈칸에 들어갈 말을 골라요.",
        q: "Emma hopes ___.", o: ["to call Tom", "calling Tom", "to calling Tom", "to called Tom"],
        ex: "엠마가 하고 싶은 일을 hope 뒤에 이어서 말할 때는 to + 동사원형을 써요. 그래서 to call Tom이 들어가요."
      },
      {
        t: "tag", k: "밑줄 친 두 덩어리에 문장 속 역할을 붙여요.", s: "Jisu's dream is to open a bakery.",
        ask: [[0, 1, "주어"], [3, 6, "보어"]], opts: ["주어", "목적어", "보어", "수식어"],
        ex: "Jisu's dream은 문장에서 이야기하는 대상이에요. to open a bakery는 그 꿈이 무엇인지 알려 주는 보어예요."
      },
      {
        t: "tag", k: "밑줄 친 덩어리에 문장 속 역할을 붙여요.", s: "I enjoy baking bread.",
        ask: [[2, 3, "목적어"]], opts: ["주어", "동사", "목적어", "보어"],
        ex: "‘무엇을 즐겨요?’라고 물으면 ‘빵 굽는 것을’이라고 답할 수 있어요. baking bread가 목적어예요."
      },
      {
        t: "span", k: "주어 칸에 들어가는 덩어리의 처음과 끝을 눌러요.",
        s: "Listening to music helps me focus.", a: [0, 2],
        ex: "집중하는 데 도움이 되는 건 ‘음악을 듣는 것’이에요. Listening부터 music까지 주어예요."
      },
      {
        t: "span", k: "무엇을 할 계획인지 알려 주는 덩어리의 처음과 끝을 눌러요.",
        s: "We plan to visit the new museum.", a: [2, 6],
        ex: "‘새 박물관에 가는 것’이 계획한 일이에요. to visit에 어디를 방문하는지 말해 주는 the new museum까지 들어가요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 문장 속 역할에 맞는 상자에 넣어요.", bins: ["주어", "목적어", "보어"],
        items: [
          ["Emma's hobby is <u>painting pictures</u>.", "보어"],
          ["<u>Learning new words</u> takes practice.", "주어"],
          ["I like <u>to read before bed</u>.", "목적어"],
          ["<u>To learn a new language</u> takes time.", "주어"],
          ["Our plan is <u>to make lunch together</u>.", "보어"],
          ["Mina enjoys <u>solving puzzles</u>.", "목적어"]
        ],
        ex: "무엇에 시간이나 연습이 필요한지 알려 주는 덩어리는 여기서 주어예요. 좋아하거나 즐기는 일을 말하는 덩어리는 목적어, 취미나 계획을 채워 주는 덩어리는 보어예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "엠마의 취미는 우표 모으기예요.", a: "Emma's hobby is collecting stamps.",
        ex: "Emma's hobby가 주어예요. is 뒤에 collecting stamps를 놓으면 취미가 무엇인지 알 수 있어요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "지수는 그 공연을 보기를 바라요.", a: "Jisu hopes to see the show.",
        ex: "hopes 뒤에 to see the show를 놓아요. 이 덩어리가 지수가 바라는 일이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "To climb that hill takes time.에서 To climb that hill 전체가 주어예요.", a: true,
        ex: "무엇이 시간이 걸리는 일인지 물어 보세요. ‘저 언덕을 오르는 것’ 전체가 주어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "My goal is to bake bread.에서 to bake bread는 목적어예요.", a: false,
        ex: "to bake bread는 목표가 무엇인지 채워 줘요. 주어 My goal을 설명하는 보어예요."
      }
    ]
  },
  {
    id: "3-3", stage: 3, title: "형용사 역할 구", en: "Phrases That Act Like Adjectives", level: "중2", icon: "🔎",
    goal: "전치사구, to부정사, 분사 덩어리가 어떤 명사를 꾸미는지 찾을 수 있어요.",
    cards: [
      {
        title: "명사 뒤에 붙는 설명 꼬리표",
        desc: [
          "‘갈색 개’의 ‘갈색’과 ‘탁자 아래에 있는 개’의 ‘탁자 아래에 있는’은 둘 다 어떤 개인지 알려 줘요.",
          "영어에서 brown은 dog 앞에 오고, under the table 같은 설명 덩어리는 여기서 dog 뒤에 와요.",
          "이렇게 형용사처럼 명사를 꾸미는 덩어리를 형용사구라고 해요.",
          "기차 그림에서 설명 꼬리표는 꾸미는 명사와 함께 주어 칸에 타요."
        ],
        ex: [
          { en: "The brown dog is asleep.", ko: "갈색 개가 자고 있어요.", mark: [[1, 1, "형용사"]] },
          { en: "The dog under the table is asleep.", ko: "탁자 아래에 있는 개가 자고 있어요.", mark: [[2, 4, "형용사구"]] }
        ],
        diagram: { type: "blocks", parts: [["The dog under the table", "주어"], ["is", "동사"], ["asleep.", "보어"]] }
      },
      {
        title: "전치사구가 어느 것인지 알려 줘요",
        desc: [
          "by 같은 전치사 뒤에 the window 같은 명사 덩어리가 붙으면 by the window라는 전치사구가 돼요.",
          "‘어느 여자아이요?’라는 질문에 ‘창가에 있는 여자아이요’라고 답할 수 있어요.",
          "영어에서는 by the window를 girl 뒤에 붙여서 설명해요.",
          "on the wall도 photo 뒤에 붙이면 ‘벽에 걸린 사진’이 돼요."
        ],
        ex: [
          { en: "The girl by the window is Emma.", ko: "창가에 있는 여자아이는 엠마예요.", mark: [[2, 4, "형용사구"]] },
          { en: "The photo on the wall shows a beach.", ko: "벽에 걸린 사진에는 해변이 나와요.", mark: [[2, 4, "형용사구"]] }
        ],
        diagram: {
          type: "table",
          head: ["꾸미는 대상", "뒤에 붙는 설명", "합쳐서 읽기"],
          rows: [["the girl", "by the window", "창가에 있는 여자아이"], ["the photo", "on the wall", "벽에 걸린 사진"]]
        }
      },
      {
        title: "to부정사가 무엇에 쓸지 알려 줘요",
        desc: [
          "‘기차에서 읽을 책’에서 ‘기차에서 읽을’은 어떤 책인지 알려 줘요.",
          "영어에서는 book 뒤에 to read on the train을 붙여요.",
          "앞 단원에서 to부정사를 ‘~하는 것’으로 읽었고, 여기서는 ‘~할’로 읽어요.",
          "place 뒤에 to study를 붙이면 ‘공부할 장소’가 돼요."
        ],
        ex: [
          { en: "A book to read on the train would be useful.", ko: "기차에서 읽을 책이 있으면 좋겠어요.", mark: [[2, 6, "형용사구"]] },
          { en: "A quiet place to study would be perfect.", ko: "공부할 조용한 장소가 있으면 딱 좋겠어요.", mark: [[3, 4, "형용사구"]] }
        ]
      },
      {
        title: "분사가 어떤 동작이나 상태인지 알려 줘요",
        desc: [
          "carrying이나 left처럼 모양을 바꾼 동사가 명사를 꾸밀 수 있어요.",
          "carrying 같은 모양을 현재분사, left 같은 모양을 과거분사라고 해요.",
          "boy carrying two bags에서는 소년이 가방 두 개를 들고 있어요.",
          "bike left outside에서는 누군가가 자전거를 밖에 두어서 자전거가 거기에 놓여 있어요."
        ],
        ex: [
          { en: "The boy carrying two bags is Tom.", ko: "가방 두 개를 들고 있는 소년은 톰이에요.", mark: [[2, 4, "형용사구"]] },
          { en: "The bike left outside belongs to Tom.", ko: "밖에 놓인 자전거는 톰의 것이에요.", mark: [[2, 3, "형용사구"]] }
        ],
        diagram: {
          type: "table",
          head: ["꾸미는 대상", "뒤에 붙는 설명", "합쳐서 읽기"],
          rows: [["the boy", "carrying two bags", "가방 두 개를 들고 있는 소년"], ["the bike", "left outside", "밖에 놓인 자전거"]]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 덩어리가 어떤 역할의 구인지 꼬리표를 붙여요.",
        s: "The boy with glasses held a bag filled with books.",
        ask: [[2, 3, "형용사구"], [7, 9, "형용사구"]], opts: ["명사구", "형용사구", "부사구"],
        ex: "with glasses는 boy를 꾸며 ‘안경 쓴 소년’이라는 뜻을 만들어요. filled with books는 bag을 꾸며 ‘책이 가득 찬 가방’이라는 뜻을 만들어요."
      },
      {
        t: "span", k: "cat을 꾸미는 분사 덩어리의 처음과 끝을 눌러요.",
        s: "The cat sleeping on the sofa is Luna.", a: [2, 5],
        ex: "어떤 고양이인지 알려 주는 말은 ‘소파에서 자고 있는’이에요. sleeping부터 sofa까지 cat의 설명 꼬리표예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 역할에 맞는 상자에 넣어요.", bins: ["명사구", "형용사구"],
        items: [
          ["<u>Reading comics</u> helps me relax.", "명사구"],
          ["The boy <u>in a green shirt</u> is Tom.", "형용사구"],
          ["My goal is <u>to cook dinner</u>.", "명사구"],
          ["A pen <u>to write with</u> would be useful.", "형용사구"],
          ["Emma enjoys <u>taking photos</u>.", "명사구"],
          ["The cake <u>made by Emma</u> looks lovely.", "형용사구"]
        ],
        ex: "명사구는 여기서 주어, 목적어, 보어 칸에 들어가요. 형용사구는 앞에 있는 boy, pen, cake가 어떤 것인지 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 꾸며 주는 명사를 골라요.",
        q: "The key <u>beside the notebook</u> opens the cupboard in the hallway.",
        o: ["key", "notebook", "cupboard", "hallway"],
        ex: "‘어느 열쇠요?’에 ‘공책 옆에 있는 열쇠요’라고 답할 수 있어요. beside the notebook이 꾸미는 명사는 key예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "매트 아래에 있는 열쇠는 내 것이에요.", a: "The key under the mat is mine.",
        ex: "under the mat을 key 바로 뒤에 놓아요. The key under the mat 전체가 주어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The bird sitting on the fence is small.에서 sitting on the fence는 bird를 꾸며요.",
        a: true, ex: "‘울타리에 앉아 있는’ 새라는 뜻이에요. sitting부터 fence까지 bird에 대한 설명이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 내용을 골라요.",
        q: "The cups <u>on the top shelf</u> are empty.",
        o: ["컵의 위치", "선반의 높이", "컵을 놓은 때", "컵을 놓은 사람"],
        ex: "on the top shelf는 ‘맨 위 선반에 있는’이라는 뜻이에요. 어느 컵인지 위치를 알려 줘요."
      },
      {
        t: "mc", k: "‘앉을 의자’라는 뜻이 되도록 빈칸을 채워요.",
        q: "A chair ___ would be useful.", o: ["to sit on", "to stand on", "to sleep on", "to lean on"],
        ex: "sit on은 ‘~에 앉다’라는 뜻이에요. chair 뒤에 to sit on을 붙이면 ‘앉을 의자’가 돼요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리에 대한 설명을 골라요.",
        q: "The box <u>painted by Jisu</u> is on the desk.",
        o: ["상자를 꾸며요.", "책상을 꾸며요.", "상자를 칠한 때예요.", "상자를 칠한 곳이에요."],
        ex: "painted by Jisu는 ‘지수가 칠한’이라는 뜻이에요. 바로 앞의 box를 설명해요."
      },
      {
        t: "tag", k: "밑줄 친 덩어리가 어떤 역할의 구인지 꼬리표를 붙여요.",
        s: "A clean towel to dry the dishes with would help.",
        ask: [[3, 7, "형용사구"]], opts: ["명사구", "형용사구", "부사구"],
        ex: "‘어떤 수건이요?’에 ‘그릇의 물기를 닦을 수건이요’라고 답할 수 있어요. to dry the dishes with는 towel을 꾸며요."
      },
      {
        t: "tag", k: "밑줄 친 덩어리와 문장의 동사에 알맞은 꼬리표를 붙여요.",
        s: "The plane made by Mina crossed the room.",
        ask: [[2, 4, "형용사구"], [5, 5, "동사"]], opts: ["동사", "형용사구", "명사구", "부사구"],
        ex: "made by Mina는 ‘미나가 만든’이라는 뜻으로 plane을 꾸며요. 문장의 동사 crossed는 그 비행기가 방을 가로질렀다고 말해 줘요."
      },
      {
        t: "span", k: "shoes를 꾸미는 전치사구의 처음과 끝을 눌러요.",
        s: "The shoes by the door are wet.", a: [2, 4],
        ex: "by the door가 붙어서 ‘문 옆에 있는 신발’이 돼요. by부터 door까지 한 덩어리예요."
      },
      {
        t: "span", k: "friend를 꾸미는 to부정사 덩어리의 처음과 끝을 눌러요.",
        s: "A friend to talk to can make a big difference.", a: [2, 4],
        ex: "‘이야기를 나눌 친구’라는 뜻이에요. talk to가 ‘~와 이야기하다’라는 뜻이라 두 번째 to까지 들어가요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 역할에 맞는 상자에 넣어요.", bins: ["명사구", "형용사구"],
        items: [
          ["The apples <u>in the basket</u> are fresh.", "형용사구"],
          ["<u>Playing chess</u> takes patience.", "명사구"],
          ["The woman <u>holding a red umbrella</u> is my aunt.", "형용사구"],
          ["Tom wants <u>to visit the zoo</u>.", "명사구"],
          ["A knife <u>to cut the bread with</u> would help.", "형용사구"],
          ["Our plan is <u>to build a small shelf</u>.", "명사구"]
        ],
        ex: "앞 명사인 apples, woman, knife를 설명하는 말은 형용사구예요. 주어, 목적어, 보어 칸 하나를 채우는 덩어리는 여기서 명사구예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "헬멧을 쓰고 있는 여자아이는 지수예요.", a: "The girl wearing a helmet is Jisu.",
        ex: "wearing a helmet을 girl 뒤에 붙여요. The girl wearing a helmet이 통째로 주어예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "냉장고 안에 있는 우유는 차가워요.", a: "The milk in the fridge is cold.",
        ex: "in the fridge를 milk 뒤에 붙이면 ‘냉장고 안에 있는 우유’가 돼요. 그 뒤에 is cold가 와서 우유가 차갑다고 말해요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The people waiting outside look cold.에서 waiting outside는 people을 꾸며요.",
        a: true, ex: "‘밖에서 기다리고 있는 사람들’이라는 뜻이에요. waiting outside가 어떤 사람들인지 알려 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Tom enjoys drawing birds.에서 drawing birds는 Tom을 꾸며요.",
        a: false, ex: "‘톰이 무엇을 즐겨요?’에 답하는 말이에요. drawing birds는 여기서 목적어 역할을 해요."
      }
    ]
  },
  {
    id: "3-4", stage: 3, title: "부사 역할 구", en: "Phrases That Act Like Adverbs", level: "중2", icon: "🧭",
    goal: "전치사구와 to부정사가 때, 장소, 목적, 감정의 까닭을 더하는 경우를 알아볼 수 있어요.",
    cards: [
      {
        title: "문장에 때나 장소를 더해요",
        desc: [
          "‘우리는 카드놀이를 했어요’ 앞에 ‘저녁 식사 후에’를 붙이면 언제 놀았는지까지 알 수 있어요.",
          "영어에서도 after로 시작하는 전치사구 after dinner가 카드놀이를 한 때를 알려 줘요.",
          "이렇게 부사처럼 때나 장소를 더하는 덩어리를 부사구라고 해요.",
          "기차 그림의 점선 칸을 빼도 ‘우리는 카드놀이를 했어요’라는 말이 남아요."
        ],
        ex: [
          { en: "We played cards after dinner.", ko: "우리는 저녁 식사 후에 카드놀이를 했어요.", mark: [[3, 4, "부사구"]] },
          { en: "We played cards.", ko: "우리는 카드놀이를 했어요." }
        ],
        diagram: { type: "blocks", parts: [["We", "주어"], ["played", "동사"], ["cards", "목적어"], ["after dinner.", "수식어"]] }
      },
      {
        title: "같은 전치사구도 맡는 일이 달라요",
        desc: [
          "같은 in the garden을 두 문장에 넣어 볼까요?",
          "첫 문장에서는 ‘어떤 꽃이요?’에 ‘정원에 있는 꽃이요’라고 답할 수 있어요.",
          "둘째 문장에서는 ‘어디에서 이야기했어요?’에 ‘정원에서요’라고 답할 수 있어요.",
          "꽃을 꾸밀 때는 형용사, 이야기한 곳을 더할 때는 부사 역할이에요."
        ],
        ex: [
          { en: "The flowers in the garden look lovely.", ko: "정원에 있는 꽃이 예뻐 보여요.", mark: [[2, 4, "형용사구"]] },
          { en: "We talked in the garden.", ko: "우리는 정원에서 이야기했어요.", mark: [[2, 4, "부사구"]] }
        ],
        diagram: {
          type: "table",
          head: ["같은 덩어리", "질문", "역할"],
          rows: [["in the garden", "어떤 꽃이에요?", "형용사구"], ["in the garden", "어디에서 이야기했어요?", "부사구"]]
        }
      },
      {
        title: "무엇을 하려고 그랬는지 말해요",
        desc: [
          "‘버스를 타려고 일찍 나왔어요’에서 ‘버스를 타려고’는 일찍 나온 목적이에요.",
          "영어에서는 to catch the bus처럼 to + 동사원형으로 그 목적을 말할 수 있어요.",
          "목적을 알려 주는 덩어리를 문장 맨 앞에 두면 그 뒤에 쉼표를 써요."
        ],
        ex: [
          { en: "We left early to catch the bus.", ko: "우리는 버스를 타려고 일찍 나왔어요.", mark: [[3, 6, "부사구"]] },
          { en: "To get a better view, we sat near the front.", ko: "더 잘 보려고 우리는 앞쪽에 앉았어요.", mark: [[0, 4, "부사구"]] }
        ],
        diagram: { type: "blocks", parts: [["We", "주어"], ["left", "동사"], ["early", "수식어"], ["to catch the bus.", "수식어"]] }
      },
      {
        title: "어떤 일 때문에 기뻤는지 말해요",
        desc: [
          "‘좋은 소식을 들어서 기뻤어요’에서 ‘좋은 소식을 들어서’는 기쁜 까닭을 알려 줘요.",
          "영어에서 glad처럼 감정을 나타내는 말 뒤에 to부정사가 오면, 그 감정이 생긴 까닭을 더해 주기도 해요.",
          "surprised 뒤의 to see snow in April은 ‘4월에 눈을 봐서’라고 읽어요.",
          "톰이 뭘 보고 놀랐는지 알려 줘요."
        ],
        ex: [
          { en: "Mina was glad to hear the good news.", ko: "미나는 좋은 소식을 들어서 기뻤어요." },
          { en: "Tom was surprised to see snow in April.", ko: "톰은 4월에 눈을 보고 놀랐어요." }
        ],
        tip: "왜 서둘렀는지, 왜 기뻤는지 물어 보세요. 앞에 나온 행동이나 감정을 보면 같은 to 모양도 뜻을 구별할 수 있어요."
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 낱말과 덩어리에 문장 속 역할을 붙여요.", s: "We ate lunch under a tree.",
        ask: [[0, 0, "주어"], [2, 2, "목적어"], [3, 5, "수식어"]],
        opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "We는 밥을 먹은 사람이고, lunch는 무엇을 먹었는지 알려 줘요. under a tree는 어디에서 먹었는지 더하는 수식어예요."
      },
      {
        t: "span", k: "엠마가 무엇을 하려고 우산을 폈는지 알려 주는 덩어리의 처음과 끝을 눌러요.",
        s: "To stay dry, Emma opened her umbrella.", a: [0, 2],
        ex: "엠마는 비에 젖지 않으려고 우산을 폈어요. To부터 dry까지 목적을 알려 줘요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 역할에 맞는 상자에 넣어요.", bins: ["형용사구", "부사구"],
        items: [
          ["Jisu waited <u>by the door</u>.", "부사구"],
          ["The shoes <u>by the door</u> are mine.", "형용사구"],
          ["The chairs <u>under the tree</u> are wet.", "형용사구"],
          ["We rested <u>under the tree</u>.", "부사구"],
          ["Mina sang <u>in the hall</u>.", "부사구"],
          ["The lights <u>in the hall</u> are bright.", "형용사구"]
        ],
        ex: "‘어떤 신발, 의자, 불빛이에요?’에 답하면 명사를 꾸미는 형용사구예요. ‘어디에서 기다렸어요, 쉬었어요, 노래했어요?’에 답하면 부사구예요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 내용을 골라요.",
        q: "Tom was glad <u>to see his dad</u>.",
        o: ["기쁜 이유", "이동한 장소", "기쁨의 크기", "다음에 할 일"],
        ex: "톰은 아빠를 만나서 기뻤어요. to see his dad는 톰이 기뻤던 까닭을 말해 줘요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "톰은 버스 정류장에서 기다렸어요.", a: "Tom waited at the bus stop.",
        ex: "Tom waited 뒤에 at the bus stop을 붙여요. 톰이 기다린 곳을 알 수 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "After school, we played basketball.에서 After school은 어디에서 농구를 했는지 알려 줘요.", a: false,
        ex: "After school은 ‘방과 후에’라는 뜻이에요. 언제 농구를 했는지 알려 줘요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 내용을 골라요.",
        q: "Mina practiced every day <u>to play better</u>.",
        o: ["목적", "연습 장소", "하루 중의 때", "같이 연습한 사람"],
        ex: "미나는 더 잘하고 싶어서 날마다 연습했어요. ‘무엇을 하려고 연습했어요?’라는 질문에 답하는 말이에요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리에 알맞은 꼬리표를 골라요.",
        q: "Emma sang <u>on the stage</u>.", o: ["부사구", "명사구", "형용사구", "부사절"],
        ex: "on the stage는 엠마가 노래한 곳을 말해 줘요. 노래한 행동에 장소를 더하므로 부사 역할을 해요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 내용을 골라요.",
        q: "Jisu took notes <u>during the meeting</u>.", o: ["때", "목적", "장소", "감정의 까닭"],
        ex: "during the meeting은 ‘회의 중에’라는 뜻이에요. 지수가 언제 필기했는지 말해 줘요."
      },
      {
        t: "tag", k: "두 전치사구에 각각 알맞은 역할의 꼬리표를 붙여요.",
        s: "The children in the blue tent sang after dinner.",
        ask: [[2, 5, "형용사구"], [7, 8, "부사구"]], opts: ["명사구", "형용사구", "부사구"],
        ex: "in the blue tent는 어떤 아이들인지 알려 줘요. after dinner는 아이들이 언제 노래했는지 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 두 덩어리가 어떤 역할의 구인지 꼬리표를 붙여요.",
        s: "At noon, Emma rested under a tree.",
        ask: [[0, 1, "부사구"], [4, 6, "부사구"]], opts: ["명사구", "형용사구", "부사구"],
        ex: "At noon은 쉰 때, under a tree는 쉰 곳을 알려 줘요. 둘 다 rested에 설명을 더해요."
      },
      {
        t: "span", k: "지수가 무엇을 하려고 서둘렀는지 알려 주는 덩어리의 처음과 끝을 눌러요.",
        s: "Jisu hurried to catch the train.", a: [2, 5],
        ex: "지수는 기차를 타려고 서둘렀어요. to부터 train까지가 서두른 목적이에요."
      },
      {
        t: "span", k: "톰이 왜 놀랐는지 알려 주는 to부정사 덩어리의 처음과 끝을 눌러요.",
        s: "Tom was surprised to find a frog in his shoe.", a: [3, 9],
        ex: "톰은 자기 신발 속에서 개구리를 발견해서 놀랐어요. to find부터 발견한 곳인 in his shoe까지 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 역할에 맞는 상자에 넣어요.", bins: ["명사구", "형용사구", "부사구"],
        items: [
          ["<u>Making models</u> is fun.", "명사구"],
          ["The clock <u>above the door</u> is broken.", "형용사구"],
          ["<u>On Saturday,</u> Tom baked cookies.", "부사구"],
          ["Mina likes <u>playing the violin</u>.", "명사구"],
          ["The books <u>on the shelf</u> belong to Jisu.", "형용사구"],
          ["Emma played tennis <u>after lunch</u>.", "부사구"]
        ],
        ex: "주어, 목적어 칸을 채우는 말은 여기서 명사구예요. 시계나 책을 설명하는 말은 형용사구, 동작이 일어난 때를 더하는 말은 부사구예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "우리는 시간을 아끼려고 택시를 탔어요.", a: "We took a taxi to save time.",
        ex: "We took a taxi 뒤에 to save time을 놓아요. 택시를 탄 목적을 말하는 덩어리예요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "엠마는 그 말을 듣고 기뻤어요.", a: "Emma was glad to hear that.",
        ex: "was glad 뒤에 to hear that을 붙여요. 그 말을 들어서 기뻤다는 뜻이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Jisu was sad to lose her ticket.에서 to lose her ticket은 지수가 슬펐던 까닭을 알려 줘요.",
        a: true, ex: "지수는 표를 잃어버려서 슬펐어요. sad 뒤의 덩어리가 슬픈 이유를 말해 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The lamp beside the bed is new.에서 beside the bed는 부사 역할을 해요.", a: false,
        ex: "‘어느 전등이에요?’에 ‘침대 옆에 있는 전등이에요’라고 답할 수 있어요. 바로 앞의 lamp를 꾸미는 형용사 역할이에요."
      }
    ]
  },
  {
    id: "4-1", stage: 4, title: "등위절과 종속절", en: "Coordinate and Subordinate Clauses", level: "중2", icon: "🔗",
    goal: "절과 절이 나란히 이어지는지, 한 절이 다른 절에 붙어 일을 하는지 알아볼 수 있어요.",
    cards: [
      {
        title: "문장 속에 주어와 동사가 또 있어요",
        desc: [
          "3층에서 배운 것처럼 한 덩어리 안에 주어와 동사가 짝으로 있는지 살펴봐요.",
          "‘경기가 끝났을 때’를 보면 ‘경기가’가 주어이고, ‘끝났을’이 무슨 일이 있었는지 말해 줘요.",
          "영어에서도 when 뒤에 주어 the game과 동사 ended가 짝을 이뤄요.",
          "when the game ended는 점심을 먹은 때를 알려 주는 작은 상자 같아요."
        ],
        ex: [
          { en: "We ate lunch after the game.", ko: "우리는 경기 후에 점심을 먹었어요.", mark: [[3, 5, "부사구"]] },
          { en: "We ate lunch when the game ended.", ko: "우리는 경기가 끝났을 때 점심을 먹었어요.", mark: [[3, 6, "부사절"]] }
        ],
        diagram: { type: "nest", s: "We ate lunch [when the game ended].", label: "부사절", role: "수식어" }
      },
      {
        title: "나란히 두 절을 잇는 and, but, or",
        desc: [
          "‘미나는 채소를 썰었고, 톰은 설거지를 했어요’처럼 두 가지 일을 나란히 말할 때 and를 쓸 수 있어요.",
          "and 양쪽에 Mina chopped와 Tom washed가 있어서 주어와 동사가 한 쌍씩 보여요.",
          "이렇게 같은 높이에서 이어진 절을 등위절이라고 해요.",
          "but은 서로 어긋나는 내용을 잇고, or는 둘 중 하나를 고르는 상황에 써요."
        ],
        ex: [
          { en: "Mina chopped the vegetables, and Tom washed the dishes.", ko: "미나는 채소를 썰었고 톰은 설거지를 했어요.", mark: [[0, 3, "등위절"], [5, 8, "등위절"]] },
          { en: "Emma wanted to go outside, but it was raining.", ko: "엠마는 밖에 나가고 싶었지만 비가 오고 있었어요.", mark: [[0, 4, "등위절"], [6, 8, "등위절"]] },
          { en: "We can take the bus, or we can walk.", ko: "우리는 버스를 타거나 걸어갈 수 있어요.", mark: [[0, 4, "등위절"], [6, 8, "등위절"]] }
        ],
        diagram: { type: "blocks", parts: [["Mina chopped the vegetables,", "등위절"], ["and", "접속사"], ["Tom washed the dishes.", "등위절"]] }
      },
      {
        title: "when과 because는 때와 이유를 더해요",
        desc: [
          "‘종이 울렸을 때, 우리는 안으로 들어갔어요’에서 ‘우리는 안으로 들어갔어요’가 중심이 되는 절인 주절이에요.",
          "When the bell rang는 들어간 때를 더하고, because it was cold는 안에 있었던 이유를 더해요.",
          "이렇게 다른 절에 붙어 한 가지 일을 맡는 절을 종속절이라고 해요.",
          "이 두 예에서 때나 이유를 더하는 종속절을 빼고 읽으면 주절이 남아요."
        ],
        ex: [
          { en: "When the bell rang, we went inside.", ko: "종이 울렸을 때 우리는 안으로 들어갔어요.", mark: [[0, 3, "부사절"], [4, 6, "주절"]] },
          { en: "We stayed inside because it was cold.", ko: "추웠기 때문에 우리는 안에 있었어요.", mark: [[3, 6, "부사절"]] }
        ],
        diagram: { type: "nest", s: "We stayed inside [because it was cold].", label: "부사절", role: "수식어" }
      },
      {
        title: "that절은 무엇을 아는지 말해 줘요",
        desc: [
          "‘나는 미나가 축구를 좋아한다는 걸 알아요’에서 ‘미나가 축구를 좋아한다는 걸’은 내가 아는 내용이에요.",
          "영어에서는 that Mina likes soccer를 know 뒤에 놓아요.",
          "I know something의 something을 통째로 이 절로 바꾼 셈이에요.",
          "명사처럼 한 칸을 채우는 이 절을 명사절이라고 해요."
        ],
        ex: [
          { en: "I know that Mina likes soccer.", ko: "나는 미나가 축구를 좋아한다는 걸 알아요.", mark: [[2, 5, "명사절"]] },
          { en: "Tom said that he lost his key.", ko: "톰은 열쇠를 잃어버렸다고 말했어요.", mark: [[2, 6, "명사절"]] }
        ],
        diagram: { type: "nest", s: "I know [that Mina likes soccer].", label: "명사절", role: "목적어" }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 절의 역할에 맞게 꼬리표를 붙여요.",
        s: "When the rain stopped, we went outside.",
        ask: [[0, 3, "부사절"]], opts: ["주절", "등위절", "명사절", "부사절"],
        ex: "When the rain stopped는 밖에 나간 때를 말하는 부사절이에요. we went outside는 중심 행동을 말하는 주절이에요."
      },
      {
        t: "span", k: "and 뒤에 나란히 이어진 절의 처음과 끝을 눌러요.",
        s: "Tom fed the cat, and Mina walked the dog.", a: [5, 8],
        ex: "and 뒤에는 Mina라는 주어와 walked라는 동사가 있어요. 미나가 한 일을 말하는 절은 Mina부터 dog까지예요."
      },
      {
        t: "sort", k: "밑줄 친 절을 알맞은 상자에 넣어요.", bins: ["등위절", "명사절", "부사절"],
        items: [
          ["Mina cleaned the room, and <u>Tom washed the dishes</u>.", "등위절"],
          ["Jisu thinks <u>that the test will be easy</u>.", "명사절"],
          ["We went home <u>when the game ended</u>.", "부사절"],
          ["We can eat here, or <u>we can go home</u>.", "등위절"],
          ["Mina laughed <u>because the story was funny</u>.", "부사절"],
          ["I know <u>that Jisu likes music</u>.", "명사절"]
        ],
        ex: "and나 or로 앞 절과 나란히 이어지면 등위절이에요. 여기서 that절은 생각하거나 아는 내용을, when절과 because절은 때나 이유를 더해요."
      },
      {
        t: "mc", k: "‘톰은 밖에서 놀고 싶었지만 비가 오고 있었어요’라는 뜻이 되게 접속사를 골라요.",
        q: "Tom wanted to play outside, ___ it was raining.", o: ["but", "and", "when", "that"],
        ex: "밖에서 놀고 싶다는 마음과 비가 오는 상황을 ‘~했지만’으로 이어요. 영어에서는 이때 but을 써요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 낱말을 놓아요.",
        ko: "나는 미나가 테니스를 친다고 생각해요.", a: "I think that Mina plays tennis.",
        ex: "I think 뒤에 that Mina plays tennis를 놓아요. 미나가 테니스를 친다는 것이 내가 생각하는 내용이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Mina ran, and Jisu walked.에서 and 뒤에는 주어와 동사가 모두 있어요.", a: true,
        ex: "and 뒤의 절에서 Jisu는 주어이고 walked는 동사예요. 앞 절에도 Mina와 ran이 짝을 이뤄요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 접속사가 하는 일을 골라요.",
        q: "Tom watered the plants, <u>and</u> Mina fed the dog.",
        o: ["두 일을 이어요.", "일의 이유를 알려 줘요.", "일이 일어난 때를 말해요.", "둘 중 하나를 고르게 해요."],
        ex: "톰은 식물에 물을 줬고 미나는 개에게 먹이를 줬어요. and가 두 사람이 한 일을 나란히 이어요."
      },
      {
        t: "mc", k: "밑줄 친 절이 알려 주는 내용을 골라요.",
        q: "Emma stayed home <u>because she felt sick</u>.",
        o: ["이유", "일어난 때", "고를 수 있는 두 일", "이루려는 목적"],
        ex: "because she felt sick은 ‘몸이 안 좋았기 때문에’라는 뜻이에요. 엠마가 집에 머문 이유를 설명해요."
      },
      {
        t: "mc", k: "밑줄 친 절이 알려 주는 내용을 골라요.",
        q: "I know <u>that the shop is closed</u>.",
        o: ["아는 내용", "문을 닫은 때", "가게가 문을 닫은 까닭", "가게에 가는 목적"],
        ex: "‘무엇을 알고 있어요?’라고 물으면 ‘가게가 문을 닫았다는 걸요’라고 답해요. that부터 closed까지가 내가 아는 내용이에요."
      },
      {
        t: "tag", k: "밑줄 친 절의 역할에 맞게 꼬리표를 붙여요.",
        s: "Jisu ran to the bus stop, but the bus was gone.",
        ask: [[7, 10, "등위절"]], opts: ["등위절", "명사절", "부사절"],
        ex: "the bus가 주어이고 was가 동사예요. 이 절은 but으로 앞 절과 나란히 이어져요."
      },
      {
        t: "tag", k: "밑줄 친 절의 역할에 맞게 꼬리표를 붙여요.",
        s: "We think that your idea will work.",
        ask: [[2, 6, "명사절"]], opts: ["등위절", "명사절", "부사절"],
        ex: "that your idea will work는 우리가 무엇을 생각하는지 말해요. 문장 안에서 목적어 칸을 채우는 명사절이에요."
      },
      {
        t: "span", k: "창문을 연 이유를 알려 주는 절의 처음과 끝을 눌러요. 접속사도 포함해요.",
        s: "I opened the window because the room was hot.", a: [4, 8],
        ex: "창문을 연 이유는 ‘방이 더웠기 때문에’예요. 이유를 소개하는 because부터 hot까지 골라요."
      },
      {
        t: "span", k: "우리가 집에 간 때를 알려 주는 절의 처음과 끝을 눌러요. 접속사도 포함해요.",
        s: "When the movie ended, we went home.", a: [0, 3],
        ex: "집에 간 때는 ‘영화가 끝났을 때’예요. When과 그 뒤의 the movie ended가 한 덩어리예요."
      },
      {
        t: "sort", k: "밑줄 친 절을 알맞은 상자에 넣어요.", bins: ["등위절", "명사절", "부사절"],
        items: [
          ["Tom can make tea, or <u>Jisu can make coffee</u>.", "등위절"],
          ["We clapped <u>when the song ended</u>.", "부사절"],
          ["Mina said <u>that the cake was ready</u>.", "명사절"],
          ["Tom wanted to swim, but <u>the pool was closed</u>.", "등위절"],
          ["I wore gloves <u>because it was cold</u>.", "부사절"],
          ["Tom thinks <u>that Emma is right</u>.", "명사절"]
        ],
        ex: "or와 but 뒤에서 앞 절과 나란히 이어지는 말은 등위절이에요. 말하거나 생각한 내용을 채우면 여기서는 명사절, 때나 이유를 더하면 부사절이에요."
      },
      {
        t: "order", k: "미나가 한 일을 앞에 놓아서 우리말 뜻에 맞는 문장을 만들어요.",
        ko: "미나가 노래했고 톰은 드럼을 쳤어요.", a: "Mina sang, and Tom played the drums.",
        ex: "Mina sang와 Tom played the drums를 먼저 만들어 보세요. and를 사이에 놓으면 두 일이 나란히 이어져요."
      },
      {
        t: "order", k: "Because로 시작해서 우리말 뜻에 맞는 문장을 만들어요.",
        ko: "추워서 우리는 코트를 입었어요.", a: "Because it was cold, we wore coats.",
        ex: "Because it was cold가 코트를 입은 이유예요. 이 절을 문장 처음에 놓고 쉼표 뒤에 we wore coats를 이어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "When the bell rang, we stood up.에서 When the bell rang에는 주어 the bell과 동사 rang이 있어요.", a: true,
        ex: "‘무엇이 울렸어요?’에 답하는 the bell이 주어예요. ‘울렸어요’를 나타내는 rang이 동사예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Mina was tired, but she kept walking.에서 but은 미나가 피곤했던 까닭을 알려 주는 접속사예요.", a: false,
        ex: "but은 ‘~했지만’이라는 뜻이에요. 피곤하다는 내용과 그래도 계속 걸었다는 내용을 나란히 이어요."
      }
    ]
  }
);
