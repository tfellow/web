window.SX_UNITS = window.SX_UNITS || [];
window.SX_UNITS.push(
  {
    id: "2-5", stage: 2, title: "수식어", en: "Modifiers", level: "중1", icon: "🔍",
    goal: "문장에 자세한 내용을 더하는 수식어를 찾고, 무엇을 꾸미는지 말할 수 있어요.",
    cards: [
      {
        title: "수식어는 자세한 내용을 더해요",
        desc: [
          "문장의 뼈대가 기차라면 수식어는 기차에 붙이는 안내판 같아요.",
          "‘미나는 웃었어요’에 ‘점심 식사 후에’를 더하면 언제 웃었는지 알 수 있어요.",
          "안내판을 떼어도 기차가 달리듯, after lunch를 빼도 Mina smiled.라는 문장이 남아요."
        ],
        ex: [{ en: "Mina smiled after lunch.", ko: "미나는 점심 식사 후에 웃었어요.", mark: [[2, 3, "수식어"]] }],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["smiled", "동사"], ["after lunch.", "수식어"]] }
      },
      {
        title: "‘어떤 것?’에 답하는 수식어",
        desc: [
          "‘파란 연’에서 ‘파란’은 어떤 연인지 알려 주지요.",
          "영어에서는 blue처럼 명사 앞 한 낱말이 꾸며 줄 수도 있고, under the chair처럼 명사 뒤 여러 낱말이 함께 꾸며 줄 수도 있어요.",
          "이렇게 명사를 꾸미는 일을 형용사적 수식이라고 해요."
        ],
        ex: [
          { en: "A blue kite flew.", ko: "파란 연이 날았어요.", mark: [[1, 1, "수식어"]] },
          { en: "The cat under the chair slept.", ko: "의자 아래에 있는 고양이가 잤어요.", mark: [[2, 4, "수식어"]] }
        ],
        diagram: {
          type: "table", head: ["꾸며 주는 말", "꾸밈을 받는 명사", "알려 주는 내용"],
          rows: [["blue", "kite", "어떤 색 연인지"], ["under the chair", "cat", "어디에 있는 고양이인지"]]
        }
      },
      {
        title: "‘언제, 어디서, 어떻게?’에 답하는 수식어",
        desc: [
          "‘지수는 수업 시간에 조용히 말했어요’에서 ‘조용히’는 어떻게 말했는지 알려 줘요.",
          "‘수업 시간에’도 말한 상황을 알려 주는 덩어리예요.",
          "이처럼 행동의 때나 장소, 방법을 더해 주는 일을 부사적 수식이라고 해요."
        ],
        ex: [{ en: "Jisu spoke softly in class.", ko: "지수는 수업 시간에 조용히 말했어요.", mark: [[2, 2, "수식어"], [3, 4, "수식어"]] }],
        diagram: { type: "blocks", parts: [["Jisu", "주어"], ["spoke", "동사"], ["softly", "수식어"], ["in class.", "수식어"]] }
      },
      {
        title: "목적어와 수식어를 가르는 질문",
        desc: [
          "Tom read a book after dinner.에서 ‘무엇을 읽었나요?’에 답하는 a book은 목적어예요.",
          "‘언제 읽었나요?’에 답하는 after dinner는 수식어예요.",
          "Emma ate an apple.에서 an apple을 빼도 Emma ate.가 돼요. 원래 문장에서 an apple은 먹은 것이므로 목적어예요."
        ],
        ex: [
          { en: "Tom read a book after dinner.", ko: "톰은 저녁 식사 후에 책을 한 권 읽었어요.", mark: [[2, 3, "목적어"], [4, 5, "수식어"]] },
          { en: "Emma ate an apple.", ko: "엠마는 사과 한 개를 먹었어요.", mark: [[2, 3, "목적어"]] }
        ],
        diagram: { type: "blocks", parts: [["Tom", "주어"], ["read", "동사"], ["a book", "목적어"], ["after dinner.", "수식어"]] }
      }
    ],
    practice: [
      {
        t: "tag", k: "밑줄 친 곳에 목적어와 수식어 꼬리표를 붙여요.",
        s: "Mina opened the box quietly.", ask: [[2, 3, "목적어"], [4, 4, "수식어"]],
        opts: ["주어", "동사", "목적어", "수식어"],
        ex: "the box는 미나가 연 것이에요. quietly는 상자를 어떻게 열었는지 알려 줘요."
      },
      {
        t: "span", k: "rabbit이 어떤 토끼인지 알려 주는 덩어리의 처음과 끝을 눌러요.",
        s: "The rabbit with brown ears slept.", a: [2, 4],
        ex: "with brown ears가 한 덩어리예요. 갈색 귀를 가진 토끼라고 알려 줘요."
      },
      {
        t: "sort", k: "동작의 대상과 동작에 자세한 내용을 더해 주는 말을 나눠요.",
        bins: ["목적어", "수식어"],
        items: [
          ["Tom kicked <u>the ball</u>.", "목적어"],
          ["Emma sang <u>after lunch</u>.", "수식어"],
          ["Jisu found <u>a key</u>.", "목적어"],
          ["Mina walked <u>slowly</u>.", "수식어"],
          ["Tom drew <u>a tree</u>.", "목적어"],
          ["Emma smiled <u>in class</u>.", "수식어"]
        ],
        ex: "찬 것, 찾은 것, 그린 것은 목적어예요. 노래한 때, 걸은 방법, 웃은 상황을 더한 말은 수식어예요."
      },
      {
        t: "mc", k: "밑줄 친 말이 꾸며 주는 낱말을 골라요.",
        q: "The <u>green</u> bag fell.", o: ["bag", "green", "fell", "The"],
        ex: "green은 가방의 색을 알려 줘요. 가방을 뜻하는 bag을 꾸며 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Tom ate an egg.에서 an egg를 빼도 Tom ate.가 되니까 an egg는 수식어예요.", a: false,
        ex: "an egg는 ‘무엇을 먹었나요?’에 답해요. 원래 문장에서 먹은 것이므로 목적어예요."
      },
      {
        t: "span", k: "엠마가 언제 설거지를 했는지 알려 주는 덩어리의 처음과 끝을 눌러요.",
        s: "Emma washed the cups after breakfast.", a: [4, 5],
        ex: "after breakfast가 ‘아침 식사 후에’라는 뜻이에요. 컵을 씻은 때를 알려 줘요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "밑줄 친 덩어리가 알려 주는 내용을 골라요.",
        q: "Jisu drew a star <u>at noon</u>.", o: ["때", "장소", "방법", "이유"],
        ex: "at noon은 ‘정오에’라는 뜻이에요. 지수가 별을 그린 때를 알려 줘요."
      },
      {
        t: "mc", k: "밑줄 친 덩어리가 꾸며 주는 낱말을 골라요.",
        q: "The boy <u>with a red cap</u> waved.", o: ["boy", "with", "cap", "waved"],
        ex: "with a red cap은 빨간 모자를 쓴 소년이라고 알려 줘요. 소년을 뜻하는 boy를 꾸며 줘요."
      },
      {
        t: "tag", k: "동작의 대상에는 목적어, 동작의 방법을 더하는 말에는 수식어를 붙여요.",
        s: "Tom closed the door gently.", ask: [[2, 3, "목적어"], [4, 4, "수식어"]],
        opts: ["주어", "동사", "목적어", "수식어"],
        ex: "the door는 톰이 닫은 것이에요. gently는 톰이 문을 어떻게 닫았는지 알려 줘요."
      },
      {
        t: "tag", k: "밑줄 친 덩어리가 맡은 역할에 맞춰 꼬리표를 붙여요.",
        s: "The child at the window smiled.", ask: [[2, 4, "수식어"], [5, 5, "동사"]],
        opts: ["주어", "동사", "목적어", "수식어"],
        ex: "at the window는 어떤 아이인지 알려 주는 수식어예요. smiled는 그 아이가 한 행동을 나타내는 동사예요."
      },
      {
        t: "tag", k: "누가 찾았는지, 어떻게 찾았는지, 무엇을 찾았는지 각각 꼬리표를 붙여요.",
        s: "Jisu quickly found a coin.", ask: [[0, 0, "주어"], [1, 1, "수식어"], [3, 4, "목적어"]],
        opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "찾은 사람은 Jisu이고 찾은 것은 a coin이에요. quickly는 빠르게 찾았다는 정보를 더해요."
      },
      {
        t: "span", k: "톰이 숙제를 한 때를 알려 주는 덩어리의 처음과 끝을 눌러요.",
        s: "Tom did his homework after dinner.", a: [4, 5],
        ex: "after dinner가 ‘저녁 식사 후에’라는 뜻이에요. 이 덩어리 전체가 숙제를 한 때를 알려 줘요."
      },
      {
        t: "span", k: "어떤 열쇠들이 떨어졌는지 알려 주는 수식어 덩어리의 처음과 끝을 눌러요.",
        s: "The keys on the desk fell.", a: [2, 4],
        ex: "on the desk는 책상 위에 있는 열쇠들이라고 알려 줘요. on부터 desk까지 함께 keys를 꾸며 줘요."
      },
      {
        t: "sort", k: "밑줄 친 부분을 주어, 목적어, 수식어로 나눠요.",
        bins: ["주어", "목적어", "수식어"],
        items: [
          ["<u>The baby</u> laughed.", "주어"],
          ["Mina washed <u>the cups</u>.", "목적어"],
          ["Jisu read <u>after lunch</u>.", "수식어"],
          ["<u>The dog</u> barked.", "주어"],
          ["Emma wore <u>a blue coat</u>.", "목적어"],
          ["Tom knocked <u>twice</u>.", "수식어"]
        ],
        ex: "아기와 개는 행동한 쪽이고, 컵과 파란 코트는 동작의 대상이에요. after lunch와 twice는 때와 횟수를 더해 줘요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 영어 문장을 만들어요.",
        ko: "작은 개가 짖었어요.", a: "The little dog barked.",
        ex: "little을 dog 앞에 놓으면 어떤 개인지 알 수 있어요. 주어 덩어리 The little dog 뒤에 동사 barked가 와요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The big dog ran.에서 big은 개가 어떻게 달렸는지 알려 줘요.", a: false,
        ex: "big은 개의 크기를 알려 주므로 dog를 꾸며 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Tom smiled at noon.에서 at noon을 빼도 누가 웃었는지 알 수 있어요.", a: true,
        ex: "at noon을 빼면 Tom smiled.가 남아요. 웃은 사람인 Tom은 문장에 그대로 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Mina is happy today.에서 happy와 today는 둘 다 수식어예요.", a: false,
        ex: "happy는 미나의 상태를 설명하는 보어예요. today는 그 상태가 언제인지 덧붙이는 수식어예요."
      }
    ]
  },
  {
    id: "2-6", stage: 2, title: "문장의 형식 1·2·3", en: "Sentence Patterns 1–3", level: "중2", icon: "🚃",
    goal: "수식어를 걷어 내고 문장의 뼈대를 1·2·3형식으로 구별할 수 있어요.",
    cards: [
      {
        title: "기차 칸의 순서가 문장의 형식이에요",
        desc: [
          "문장 뼈대를 기차 칸처럼 줄 세우면 어떤 역할이 어떤 순서로 나오는지 보여요.",
          "주어는 S, 동사는 V, 목적어는 O, 보어는 C로 줄여 써요. 장면을 자세히 알려 주는 수식어는 M으로 적어요.",
          "형식을 고를 때는 M을 잠깐 걷어 내고 뼈대에 남은 칸을 봐요."
        ],
        ex: [{ en: "Tom laughed after lunch.", ko: "톰은 점심 식사 후에 웃었어요.", mark: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "수식어"]] }],
        diagram: {
          type: "table", head: ["형식", "뼈대", "칸의 순서"],
          rows: [["1형식", "SV", "주어 → 동사"], ["2형식", "SVC", "주어 → 동사 → 보어"], ["3형식", "SVO", "주어 → 동사 → 목적어"]]
        }
      },
      {
        title: "1형식은 SV",
        desc: [
          "‘새가 노래했어요’처럼 누가 어떤 행동을 했는지만으로 문장이 완성될 때가 있어요.",
          "A little bird가 주어 한 칸, sang이 동사 한 칸이에요.",
          "this morning은 언제 노래했는지 알려 줘요. 이 칸을 빼고 보면 SV예요."
        ],
        ex: [{ en: "A little bird sang this morning.", ko: "작은 새 한 마리가 오늘 아침에 노래했어요.", mark: [[0, 2, "주어"], [3, 3, "동사"], [4, 5, "수식어"]] }],
        diagram: { type: "blocks", parts: [["A little bird", "주어"], ["sang", "동사"], ["this morning.", "수식어"]] }
      },
      {
        title: "2형식은 SVC",
        desc: [
          "The soup smells good.에서 good은 수프 냄새가 어떤지 말해 줘요.",
          "이렇게 주어의 상태나 정체를 설명하는 칸이 보어예요.",
          "보어 자리에는 good처럼 상태를 말하는 표현도, a doctor처럼 어떤 사람인지 알려 주는 덩어리도 와요."
        ],
        ex: [
          { en: "The soup smells good.", ko: "수프에서 좋은 냄새가 나요.", mark: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]] },
          { en: "Jisu became a doctor.", ko: "지수는 의사가 되었어요.", mark: [[2, 3, "보어"]] }
        ],
        diagram: { type: "blocks", parts: [["The soup", "주어"], ["smells", "동사"], ["good.", "보어"]] }
      },
      {
        title: "3형식은 SVO",
        desc: [
          "‘엠마가 창문을 열었어요’에서 ‘무엇을 열었나요?’라고 물으면 ‘창문을’이라고 답할 수 있어요.",
          "영어에서도 opened 뒤의 the window가 열린 대상을 알려 주는 목적어예요.",
          "주어, 동사, 목적어 순서로 세 칸이 이어지면 SVO예요."
        ],
        ex: [{ en: "Emma opened the window.", ko: "엠마가 창문을 열었어요.", mark: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"]] }],
        diagram: { type: "blocks", parts: [["Emma", "주어"], ["opened", "동사"], ["the window.", "목적어"]] }
      },
      {
        title: "같은 동사라도 뒤 칸의 역할을 봐요",
        desc: [
          "Tom grew taller.에서 taller는 톰이 어떻게 달라졌는지 설명해요. 보어가 있는 2형식이에요.",
          "Tom grew tomatoes.에서 tomatoes는 톰이 기른 대상이에요. 목적어가 있는 3형식이에요.",
          "동사 뒤를 보고 ‘주어 설명인가요?’, ‘무엇을 했는지 알려 주나요?’라고 물어봐요."
        ],
        ex: [
          { en: "Tom grew taller.", ko: "톰은 키가 더 커졌어요.", mark: [[2, 2, "보어"]] },
          { en: "Tom grew tomatoes.", ko: "톰은 토마토를 길렀어요.", mark: [[2, 2, "목적어"]] }
        ],
        diagram: {
          type: "table", head: ["문장", "동사 뒤 칸이 하는 일", "형식"],
          rows: [["Tom grew taller.", "taller가 톰을 설명해요.", "SVC"], ["Tom grew tomatoes.", "tomatoes가 기른 대상을 알려 줘요.", "SVO"]]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "주어와 동사에 꼬리표를 붙이고, 때를 덧붙인 수식어도 표시해요.",
        s: "The baby cried last night.", ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 4, "수식어"]],
        opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "The baby와 cried가 주어와 동사예요. 때를 더해 주는 last night을 빼면 SV가 남아요."
      },
      {
        t: "span", k: "누가 열쇠를 떨어뜨렸는지 알려 주는 주어 덩어리 전체를 골라요.",
        s: "The girl with a blue bag dropped her keys.", a: [0, 5],
        ex: "핵심 낱말은 girl이고 with a blue bag이 어떤 소녀인지 설명해요. The부터 bag까지가 주어 한 칸이에요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 동작의 대상, 주어의 설명, 덧붙인 정보로 나눠요.",
        bins: ["목적어", "보어", "수식어"],
        items: [
          ["Emma bought <u>a hat</u>.", "목적어"],
          ["Tom looks <u>tired</u>.", "보어"],
          ["Mina laughed <u>loudly</u>.", "수식어"],
          ["Jisu likes <u>tennis</u>.", "목적어"],
          ["The sky became <u>dark</u>.", "보어"],
          ["The dog slept <u>after lunch</u>.", "수식어"]
        ],
        ex: "산 것과 좋아하는 것은 목적어예요. tired와 dark는 주어를 설명하고, loudly와 after lunch는 동작의 방법과 때를 더해요."
      },
      {
        t: "mc", k: "주어와 동사 뒤에 보어가 오는 문장을 골라요.",
        q: "어느 문장의 뼈대가 SVC인가요?",
        o: ["Tom is kind.", "Mina ran fast.", "Emma likes cats.", "Jisu opened the door."],
        ex: "Tom is kind.에서 kind는 톰이 어떤 사람인지 알려 주는 보어예요. 뼈대는 주어, 동사, 보어 순서예요."
      },
      {
        t: "order", k: "주어, 동사, 보어 순서로 문장을 만들어요.",
        ko: "미나는 의사가 되었어요.", a: "Mina became a doctor.",
        ex: "Mina가 주어, became가 동사예요. a doctor는 미나가 어떤 사람이 되었는지 설명하는 보어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Jisu reads comic books.에서 comic books는 두 낱말이니까 목적어도 두 칸이에요.", a: false,
        ex: "comic books 전체가 ‘무엇을 읽나요?’에 답해요. 두 낱말이 함께 목적어 한 칸을 이루어요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "뼈대가 1형식인 문장을 골라요.",
        q: "어느 문장이 SV인가요?",
        o: ["Tom smiled.", "Mina seems happy.", "Jisu likes apples.", "Emma reads books."],
        ex: "Tom smiled.는 주어 Tom과 동사 smiled로 이루어져요. 그래서 SV, 곧 1형식이에요."
      },
      {
        t: "mc", k: "다음 문장에 맞는 설명을 골라요.",
        q: "The bread smells fresh.",
        o: ["fresh가 보어예요.", "fresh가 목적어예요.", "fresh가 수식어예요.", "The bread가 목적어예요."],
        ex: "fresh는 빵 냄새가 어떤지 설명하는 보어예요. 주어, 동사, 보어 순서이므로 2형식이에요."
      },
      {
        t: "mc", k: "뼈대가 3형식인 문장을 골라요.",
        q: "어느 문장이 SVO인가요?",
        o: ["Tom likes tea.", "Emma runs fast.", "Mina feels cold.", "The baby cried."],
        ex: "tea가 ‘무엇을 좋아하나요?’에 답하는 목적어예요. Tom likes tea.의 뼈대는 SVO예요."
      },
      {
        t: "tag", k: "문장의 세 칸에 역할 꼬리표를 붙여요.",
        s: "The milk smells sour.", ask: [[0, 1, "주어"], [2, 2, "동사"], [3, 3, "보어"]],
        opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "The milk가 주어, smells가 동사예요. sour는 우유 냄새가 어떤지 말해 주는 보어예요."
      },
      {
        t: "tag", k: "뼈대 세 칸과 때를 덧붙인 칸에 각각 꼬리표를 붙여요.",
        s: "Emma watered the flowers this morning.", ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 3, "목적어"], [4, 5, "수식어"]],
        opts: ["주어", "동사", "목적어", "보어", "수식어"],
        ex: "Emma가 동작을 했고 watered는 물을 준 동작이에요. the flowers는 물을 준 대상이고 this morning은 때를 알려 줘요."
      },
      {
        t: "span", k: "누가 웃었는지 알려 주는 주어 덩어리 전체의 처음과 끝을 눌러요.",
        s: "The new student in our class smiled.", a: [0, 5],
        ex: "student가 주어 덩어리의 중심이고 in our class는 어떤 학생인지 알려 줘요. The부터 class까지가 주어 한 칸이에요."
      },
      {
        t: "span", k: "개가 쫓아간 대상을 나타내는 목적어 전체의 처음과 끝을 눌러요.",
        s: "A small brown dog chased the ball.", a: [5, 6],
        ex: "the ball이 ‘무엇을 쫓아갔나요?’에 답해요. the와 ball이 함께 목적어 한 칸을 이루어요."
      },
      {
        t: "sort", k: "밑줄 친 덩어리를 주어, 목적어, 보어로 나눠요.",
        bins: ["주어", "목적어", "보어"],
        items: [
          ["<u>Two birds</u> sang.", "주어"],
          ["Mina found <u>a ring</u>.", "목적어"],
          ["Jisu became <u>a singer</u>.", "보어"],
          ["<u>The bus</u> stopped.", "주어"],
          ["Emma drank <u>water</u>.", "목적어"],
          ["Tom looks <u>sleepy</u>.", "보어"]
        ],
        ex: "Two birds와 The bus는 동작을 한 쪽이고, a ring과 water는 동작의 대상이에요. a singer와 sleepy는 각각 주어가 어떤 사람인지, 어떤 상태인지 설명해요."
      },
      {
        t: "order", k: "주어, 동사, 보어 순서로 문장을 만들어요.",
        ko: "수프가 맛있어요.", a: "The soup tastes good.",
        ex: "The soup가 주어, tastes가 동사예요. good은 수프의 맛을 설명하는 보어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Jisu sleeps well.에서 well은 지수가 어떤 상태인지 설명하는 보어예요.", a: false,
        ex: "well은 지수가 어떻게 자는지 알려 주는 수식어예요. 뼈대는 Jisu sleeps.처럼 SV예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Tom likes red apples.에서 red apples는 목적어 한 칸이에요.", a: true,
        ex: "red apples 전체가 톰이 좋아하는 대상이에요. 낱말이 두 개여도 목적어 자리는 한 칸이에요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Mina became a singer.와 Emma bought a guitar.는 낱말 수가 같으니 같은 형식이에요.", a: false,
        ex: "a singer는 미나를 설명하는 보어여서 첫 문장은 SVC예요. a guitar는 엠마가 산 것이어서 둘째 문장은 SVO예요."
      }
    ]
  },
  {
    id: "2-7", stage: 2, title: "문장의 형식 4·5", en: "Sentence Patterns 4–5", level: "중2", icon: "🎁",
    goal: "동사 뒤 두 칸이 받는 쪽과 받는 물건인지, 대상과 그 대상의 설명인지 구별할 수 있어요.",
    cards: [
      {
        title: "4형식에는 목적어가 두 칸 있어요",
        desc: [
          "선물 택배의 받는 사람과 상자 안의 선물을 떠올려 봐요.",
          "‘누구에게?’에 답하는 Tom은 간접목적어이고, ‘무엇을?’에 답하는 a book은 직접목적어예요.",
          "주어와 동사 다음에 목적어가 두 칸 이어지는 4형식을 SVOO라고 적어요."
        ],
        ex: [{ en: "Mina gave Tom a book.", ko: "미나는 톰에게 책 한 권을 주었어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] }],
        diagram: { type: "blocks", parts: [["Mina", "주어"], ["gave", "동사"], ["Tom", "간접목적어"], ["a book.", "직접목적어"]] }
      },
      {
        title: "4형식의 두 칸에 차례로 질문해요",
        desc: [
          "우리말로 ‘지수에게 사진을 보여 줬어요’라고 말하면 받는 쪽에 ‘에게’, 보여 준 것에 ‘을’을 붙여요.",
          "이 영어 문장에서는 showed 바로 뒤에 누구에게 보여 줬는지가 먼저 와요.",
          "그 뒤의 a photo는 보여 준 것이에요. 두 낱말이 한 칸을 이루어요."
        ],
        ex: [{ en: "Emma showed Jisu a photo.", ko: "엠마는 지수에게 사진 한 장을 보여 줬어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] }],
        diagram: {
          type: "table", head: ["동사 뒤 순서", "물어볼 말", "이 문장의 답"],
          rows: [["첫째 칸", "누구에게 보여 줬나요?", "Jisu"], ["둘째 칸", "무엇을 보여 줬나요?", "a photo"]]
        }
      },
      {
        title: "5형식의 마지막 칸은 목적어를 설명해요",
        desc: [
          "The news made Mina happy.에서 기분이 좋아진 사람은 미나예요.",
          "Mina는 동작의 영향을 받은 목적어이고 happy는 미나의 상태를 설명해요.",
          "이렇게 목적어를 설명하는 보어를 목적격보어라고 해요. 이 순서를 SVOC라고 적어요."
        ],
        ex: [{ en: "The news made Mina happy.", ko: "그 소식에 미나는 기분이 좋아졌어요.", mark: [[3, 3, "목적어"], [4, 4, "목적격보어"]] }],
        diagram: { type: "blocks", parts: [["The news", "주어"], ["made", "동사"], ["Mina", "목적어"], ["happy.", "목적격보어"]] }
      },
      {
        title: "이름도 목적격보어가 될 수 있어요",
        desc: [
          "‘우리는 그 개를 맥스라고 불러요’에서 ‘맥스’는 개의 이름이에요.",
          "영어에서도 the dog는 부르는 대상이고 Max는 그 대상의 이름표예요.",
          "앞에서 배운 2형식의 보어는 주어를 설명해요. 5형식의 목적격보어는 목적어를 설명해요."
        ],
        ex: [{ en: "We call the dog Max.", ko: "우리는 그 개를 맥스라고 불러요.", mark: [[2, 3, "목적어"], [4, 4, "목적격보어"]] }],
        diagram: { type: "blocks", parts: [["We", "주어"], ["call", "동사"], ["the dog", "목적어"], ["Max.", "목적격보어"]] }
      },
      {
        title: "4형식과 5형식은 마지막 칸을 살펴요",
        desc: [
          "Emma made Tom a sandwich.에서 샌드위치는 톰에게 주려고 만든 것이에요. 4형식이에요.",
          "Emma made Tom happy.에서 happy는 톰이 어떤 상태가 되었는지 말해 줘요. 5형식이에요.",
          "마지막 칸을 보고 ‘주거나 보여 준 것이 있나요?’, ‘앞 대상의 이름이나 상태를 설명하나요?’라고 물어봐요."
        ],
        ex: [
          { en: "Emma made Tom a sandwich.", ko: "엠마는 톰에게 샌드위치를 만들어 줬어요.", mark: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]] },
          { en: "Emma made Tom happy.", ko: "엠마 덕분에 톰은 기분이 좋아졌어요.", mark: [[2, 2, "목적어"], [3, 3, "목적격보어"]] }
        ],
        diagram: {
          type: "table", head: ["동사 뒤 두 칸", "두 칸의 관계", "형식"],
          rows: [["Tom / a sandwich", "톰을 위해 만든 샌드위치예요.", "SVOO"], ["Tom / happy", "톰의 기분이 좋아졌어요.", "SVOC"]]
        }
      }
    ],
    practice: [
      {
        t: "tag", k: "받는 사람과 받는 물건에 역할 꼬리표를 붙여요.",
        s: "Tom gave Mina a pencil.", ask: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]],
        opts: ["주어", "간접목적어", "직접목적어", "목적격보어"],
        ex: "Mina는 연필을 받은 사람이어서 간접목적어예요. a pencil은 톰이 준 것이어서 직접목적어예요."
      },
      {
        t: "span", k: "엠마가 보낸 것을 나타내는 직접목적어 전체의 처음과 끝을 눌러요.",
        s: "Emma sent Jisu a short letter.", a: [3, 5],
        ex: "a short letter가 엠마가 보낸 것이에요. a부터 letter까지가 직접목적어 한 칸이에요."
      },
      {
        t: "sort", k: "밑줄 친 말을 받는 쪽, 전하는 것, 목적어의 설명으로 나눠요.",
        bins: ["간접목적어", "직접목적어", "목적격보어"],
        items: [
          ["Mina sent <u>Tom</u> a postcard.", "간접목적어"],
          ["Jisu showed Emma <u>the map</u>.", "직접목적어"],
          ["The game made us <u>tired</u>.", "목적격보어"],
          ["Emma gave <u>the child</u> a sticker.", "간접목적어"],
          ["Tom sent Jisu <u>a message</u>.", "직접목적어"],
          ["We named the cat <u>Luna</u>.", "목적격보어"]
        ],
        ex: "Tom과 the child는 받는 쪽이고, the map과 a message는 전하는 것이에요. tired는 목적어의 상태, Luna는 목적어의 이름을 알려 줘요."
      },
      {
        t: "mc", k: "동사 뒤의 마지막 칸이 목적어를 설명하는 문장을 골라요.",
        q: "어느 문장이 5형식인가요?",
        o: ["We call him Ben.", "Mina gave Tom a pen.", "Jisu sent Emma a note.", "Emma showed Tom a photo."],
        ex: "Ben은 목적어 him의 이름을 알려 줘요. 마지막 칸이 목적어를 설명하므로 5형식이에요."
      },
      {
        t: "order", k: "준 사람, 준 동작, 받은 사람, 받은 물건 순서로 문장을 만들어요.",
        ko: "미나는 톰에게 책 두 권을 주었어요.", a: "Mina gave Tom two books.",
        ex: "Mina gave 다음에 받은 사람 Tom과 받은 물건 two books가 차례로 와요. 뼈대는 SVOO예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Mina made Tom a cake.에서 Tom이 케이크가 되었다는 뜻이에요.", a: false,
        ex: "미나가 톰에게 케이크를 만들어 줬다는 뜻이에요. Tom은 받을 사람, a cake는 만든 것이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "동사 뒤에 받는 쪽과 받는 물건이 차례로 오는 문장을 골라요.",
        q: "어느 문장이 4형식인가요?",
        o: ["We gave him a pen.", "The story made Jisu sad.", "They named the baby Emma.", "The news made Mina happy."],
        ex: "We gave him a pen.에서 him은 받은 사람이고 a pen은 받은 물건이에요. 두 목적어가 이어지는 4형식이에요."
      },
      {
        t: "mc", k: "두 번째 문장에서 미나의 상태를 설명하는 말을 골라요.",
        q: "Tom made Mina a card. / Tom made Mina angry.",
        o: ["angry", "a card", "made Mina", "Tom made"],
        ex: "angry는 미나가 화가 난 상태를 말해 줘요. 두 번째 문장에서 Mina를 설명하는 목적격보어예요."
      },
      {
        t: "tag", k: "누구에게 보여 줬는지와 무엇을 보여 줬는지에 각각 꼬리표를 붙여요.",
        s: "Mina showed Emma a photo.", ask: [[2, 2, "간접목적어"], [3, 4, "직접목적어"]],
        opts: ["주어", "간접목적어", "직접목적어", "목적격보어"],
        ex: "사진을 본 쪽인 Emma가 간접목적어예요. 보여 준 것인 a photo가 직접목적어예요."
      },
      {
        t: "tag", k: "젖은 대상과 그 상태를 말하는 부분에 각각 꼬리표를 붙여요.",
        s: "The rain made Tom's shoes wet.", ask: [[3, 4, "목적어"], [5, 5, "목적격보어"]],
        opts: ["주어", "목적어", "수식어", "목적격보어"],
        ex: "비에 젖은 대상인 Tom's shoes가 목적어예요. wet은 신발이 어떤 상태가 되었는지 설명하는 목적격보어예요."
      },
      {
        t: "tag", k: "이 문장의 뼈대 네 칸에 각각 꼬리표를 붙여요.",
        s: "We named the little dog Max.", ask: [[0, 0, "주어"], [1, 1, "동사"], [2, 4, "목적어"], [5, 5, "목적격보어"]],
        opts: ["주어", "동사", "목적어", "목적격보어", "간접목적어", "수식어"],
        ex: "We가 주어, named가 동사, the little dog가 이름을 붙인 대상인 목적어예요. Max는 그 개의 이름을 알려 주는 목적격보어예요."
      },
      {
        t: "span", k: "쿠키를 받은 사람을 나타내는 간접목적어 전체의 처음과 끝을 눌러요.",
        s: "Mina gave her little brother a cookie.", a: [2, 4],
        ex: "her little brother가 쿠키를 받은 사람이에요. her부터 brother까지가 간접목적어 한 칸이에요."
      },
      {
        t: "span", k: "누가 슬퍼졌는지 알려 주는 목적어 전체의 처음과 끝을 눌러요.",
        s: "The story made the children in our class sad.", a: [3, 7],
        ex: "슬퍼진 사람은 우리 반 아이들이에요. the children in our class 전체가 목적어이고 sad는 목적어의 상태를 설명해요."
      },
      {
        t: "sort", k: "밑줄 친 칸이 무슨 역할을 하는지 보고 나눠요.",
        bins: ["간접목적어", "직접목적어", "목적격보어"],
        items: [
          ["Tom gave <u>Mina</u> a flower.", "간접목적어"],
          ["Emma sent Jisu <u>a picture</u>.", "직접목적어"],
          ["The joke made Tom <u>happy</u>.", "목적격보어"],
          ["Mina showed <u>Emma</u> the painting.", "간접목적어"],
          ["Jisu gave Tom <u>an eraser</u>.", "직접목적어"],
          ["They named the rabbit <u>Snowball</u>.", "목적격보어"]
        ],
        ex: "Mina와 Emma는 받거나 본 쪽이고, a picture와 an eraser는 보냈거나 준 것이에요. happy와 Snowball은 목적어의 상태와 이름을 알려 줘요."
      },
      {
        t: "order", k: "우리말 뜻에 맞게 5형식 문장을 만들어요.",
        ko: "그 노래를 듣고 미나는 기분이 좋아졌어요.", a: "The song made Mina happy.",
        ex: "The song과 made 뒤에 목적어 Mina를 놓아요. happy는 미나의 상태를 설명하므로 마지막 칸에 와요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "Jisu sent Tom a message.에서 a message는 직접목적어예요.", a: true,
        ex: "a message가 지수가 보낸 것이에요. 메시지를 받은 Tom은 간접목적어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "We call the puppy Coco.에서 Coco는 We의 이름이에요.", a: false,
        ex: "Coco는 부르는 대상인 the puppy의 이름이에요. 그래서 Coco는 목적격보어예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "The game made Emma happy.에서 happy는 엠마의 상태를 설명하는 목적격보어예요.", a: true,
        ex: "happy는 목적어 Emma가 어떤 기분이 되었는지 알려 줘요. 목적어를 설명하는 happy의 역할은 목적격보어예요."
      }
    ]
  },
  {
    id: "3-1", stage: 3, title: "구와 절: 주어+동사가 있나?", en: "Phrases and Clauses", level: "중2", icon: "📦",
    goal: "낱말 덩어리 안에서 주어와 동사 한 쌍을 찾아 구와 절을 구별할 수 있어요.",
    cards: [
      {
        title: "덩어리 안에서 주어와 동사를 찾아요",
        desc: [
          "낱말 덩어리에 상자를 씌우고 그 안만 들여다본다고 생각해 봐요.",
          "‘공연 후에’처럼 상자 안에 주어와 동사 한 쌍이 없으면 구예요.",
          "‘공연이 끝난 뒤에’처럼 주어와 동사 한 쌍이 들어 있으면 절이에요."
        ],
        ex: [
          { en: "We walked home after the concert.", ko: "우리는 공연 후에 걸어서 집에 갔어요.", mark: [[3, 5, "부사구"]] },
          { en: "We walked home after the concert ended.", ko: "우리는 공연이 끝난 뒤에 걸어서 집에 갔어요.", mark: [[3, 6, "부사절"]] }
        ],
        diagram: {
          type: "table", head: ["덩어리", "안쪽의 주어와 동사", "구 또는 절"],
          rows: [["after the concert", "주어와 동사 한 쌍이 없어요.", "구"], ["after the concert ended", "the concert + ended", "절"]]
        }
      },
      {
        title: "낱말이 여러 개여도 구일 수 있어요",
        desc: [
          "near the school gate는 네 낱말이 함께 ‘학교 정문 근처에서’라는 뜻을 만들어요.",
          "덩어리 바깥쪽에는 We와 met가 있어요. near부터 gate까지의 상자 안에는 따로 주어와 동사 한 쌍이 없어요.",
          "이 덩어리는 어디서 만났는지 더해 주는 구여서 부사구라고 해요."
        ],
        ex: [{ en: "We met near the school gate.", ko: "우리는 학교 정문 근처에서 만났어요.", mark: [[2, 5, "부사구"]] }],
        diagram: { type: "blocks", parts: [["We", "주어"], ["met", "동사"], ["near the school gate.", "수식어"]] }
      },
      {
        title: "절 안에는 주어와 동사의 짝이 있어요",
        desc: [
          "‘엠마가 규칙을 설명하는 동안’에는 설명한 사람과 설명한 동작이 함께 들어 있어요.",
          "영어 덩어리 안에서도 Emma가 주어이고 explained가 동사예요.",
          "while은 앞뒤를 이어 주고, while부터 the rules까지가 언제 메모했는지 알려 주는 부사절이에요."
        ],
        ex: [{ en: "I took notes while Emma explained the rules.", ko: "엠마가 규칙을 설명하는 동안 나는 메모했어요.", mark: [[3, 7, "부사절"]] }],
        diagram: { type: "nest", s: "I took notes [while Emma explained the rules].", label: "부사절", role: "수식어" }
      },
      {
        title: "바깥 짝과 안쪽 짝을 나눠 봐요",
        desc: [
          "상자 속에 작은 상자가 들었듯 한 문장에 주어와 동사의 짝이 둘 이상 들어갈 수 있어요.",
          "Tom closed the window.가 중심 내용을 전하는 주절이에요. 이 부분만 말해도 뜻이 통해요.",
          "because로 시작한 작은 상자에는 the room과 was가 함께 있고, 톰이 창문을 닫은 이유를 알려 줘요."
        ],
        ex: [{ en: "Tom closed the window because the room was cold.", ko: "방이 추워서 톰은 창문을 닫았어요.", mark: [[0, 3, "주절"], [4, 8, "부사절"]] }],
        diagram: {
          type: "table", head: ["살펴보는 덩어리", "그 안의 주어 + 동사", "전하는 내용"],
          rows: [["Tom closed the window", "Tom + closed", "톰이 한 행동"], ["because the room was cold", "the room + was", "그 행동을 한 이유"]]
        }
      },
      {
        title: "구와 절이 같은 일을 할 때도 있어요",
        desc: [
          "‘아침 식사 후에’와 ‘우리가 아침을 다 먹은 후에’는 모두 언제 밖에 나갔는지 알려 줘요.",
          "after breakfast에는 주어와 동사 한 쌍이 없어요. after we finished breakfast에는 we와 finished가 함께 있어요.",
          "구인지 절인지 가를 때는 덩어리 안을 보고, 문장 속 역할을 찾을 때는 덩어리가 무슨 일을 하는지 봐요."
        ],
        ex: [
          { en: "We went outside after breakfast.", ko: "우리는 아침 식사 후에 밖에 나갔어요.", mark: [[3, 4, "부사구"]] },
          { en: "We went outside after we finished breakfast.", ko: "우리는 아침을 다 먹은 후에 밖에 나갔어요.", mark: [[3, 6, "부사절"]] }
        ]
      }
    ],
    practice: [
      {
        t: "tag", k: "while로 시작하는 덩어리 안에서 주어와 동사에 꼬리표를 붙여요.",
        s: "I took notes while Jisu spoke.", ask: [[4, 4, "주어"], [5, 5, "동사"]],
        opts: ["주어", "동사", "목적어", "수식어"],
        ex: "while Jisu spoke 안에서 말한 사람은 Jisu이고 말한 동작은 spoke예요. 두 낱말이 주어와 동사 한 쌍을 이루어요."
      },
      {
        t: "span", k: "‘영화가 끝났을 때’에 해당하는 절 전체의 처음과 끝을 눌러요.",
        s: "We went home when the movie ended.", a: [3, 6],
        ex: "the movie와 ended가 덩어리 안의 주어와 동사예요. 때를 알려 주는 절 전체는 when the movie ended예요."
      },
      {
        t: "sort", k: "밑줄 안에 주어와 동사 한 쌍이 있는지 살펴 부사구와 부사절로 나눠요.",
        bins: ["부사구", "부사절"],
        items: [
          ["We left <u>after lunch</u>.", "부사구"],
          ["We left <u>after the show ended</u>.", "부사절"],
          ["Mina stretched <u>before the race</u>.", "부사구"],
          ["Mina waved <u>before the bus left</u>.", "부사절"],
          ["Tom slept <u>during the movie</u>.", "부사구"],
          ["Tom waited <u>while Jisu packed</u>.", "부사절"]
        ],
        ex: "after lunch, before the race, during the movie 안에는 주어와 동사 한 쌍이 없어요. 나머지 세 덩어리에는 각각 the show와 ended, the bus와 left, Jisu와 packed의 짝이 있어요."
      },
      {
        t: "mc", k: "while로 시작하는 절 안의 주어와 동사 짝을 골라요.",
        q: "Emma picked up a book while Tom waited by the door.",
        o: ["Tom + waited", "Emma + picked up", "Emma + waited", "the door + waited"],
        ex: "while Tom waited by the door에서 기다린 사람은 Tom이고, 기다렸다는 동사는 waited예요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "after the long math lesson은 낱말이 다섯 개니까 절이에요.", a: false,
        ex: "after the long math lesson 안에는 주어와 동사 한 쌍이 없어요. 길이가 길어도 이 덩어리는 구예요."
      },
      {
        t: "tag", k: "중심 내용을 전하는 주절과 때를 더하는 부사절에 꼬리표를 붙여요.",
        s: "We ate lunch after the game ended.", ask: [[0, 2, "주절"], [3, 6, "부사절"]],
        opts: ["주절", "부사구", "부사절"],
        ex: "We ate lunch가 중심 내용을 전하는 주절이에요. after the game ended는 the game과 ended를 포함하고 때를 더해 주므로 부사절이에요."
      }
    ],
    quiz: [
      {
        t: "mc", k: "주어와 동사 한 쌍이 들어 있는 덩어리를 골라요.",
        q: "각 덩어리 안의 낱말만 살펴봐요.",
        o: ["when it rains", "after the soccer game", "during the long break", "near the school library"],
        ex: "when it rains에는 주어 it과 동사 rains가 있어요. 다른 덩어리에는 주어와 동사 한 쌍이 없어요."
      },
      {
        t: "mc", k: "because로 시작하는 덩어리 안의 주어를 골라요.",
        q: "The children laughed because the dog barked.",
        o: ["the dog", "the children", "because the dog", "the dog barked"],
        ex: "안쪽 동사 barked와 짝을 이루는 주어는 짖은 동물인 the dog예요. the children은 바깥 주어예요."
      },
      {
        t: "tag", k: "while로 시작하는 덩어리 안에서 주어와 동사에 꼬리표를 붙여요.",
        s: "Emma read a book while the soup cooled.", ask: [[5, 6, "주어"], [7, 7, "동사"]],
        opts: ["주어", "동사", "보어", "수식어"],
        ex: "안쪽 덩어리에서는 수프가 식었어요. the soup가 주어이고 cooled가 동사예요."
      },
      {
        t: "tag", k: "밑줄 친 두 덩어리에 알맞은 꼬리표를 붙여요.",
        s: "Mina smiled after the music stopped.", ask: [[0, 1, "주절"], [2, 5, "부사절"]],
        opts: ["주절", "부사구", "부사절"],
        ex: "Mina smiled는 중심 내용을 전하는 주절이에요. after the music stopped는 자체에 주어와 동사가 있고, 미나가 웃은 때를 더해 줘요."
      },
      {
        t: "tag", k: "밑줄 친 두 덩어리에 알맞은 꼬리표를 붙여요.",
        s: "Before breakfast, Jisu checked his bag.", ask: [[0, 1, "부사구"], [2, 5, "주절"]],
        opts: ["주절", "부사구", "부사절"],
        ex: "Before breakfast는 때를 알려 주고 그 안에 주어와 동사 한 쌍이 없어서 부사구예요. Jisu checked his bag은 중심 내용을 전하는 주절이에요."
      },
      {
        t: "span", k: "톰이 안에 머문 이유를 알려 주는 절 전체의 처음과 끝을 눌러요.",
        s: "Tom stayed inside because the streets were icy.", a: [3, 7],
        ex: "because부터 icy까지가 ‘길이 얼어 있어서’라는 이유를 말해 줘요. 안쪽 주어는 the streets이고 동사는 were예요."
      },
      {
        t: "span", k: "우리가 언제 게임을 시작했는지 알려 주는 절 전체의 처음과 끝을 눌러요.",
        s: "When Emma arrived, we started the game.", a: [0, 2],
        ex: "When Emma arrived가 엠마가 도착한 때를 말해 줘요. When부터 arrived까지가 한 덩어리예요."
      },
      {
        t: "span", k: "지수가 어디에 앉았는지 알려 주는 구 전체의 처음과 끝을 눌러요.",
        s: "Jisu sat near the front door.", a: [2, 5],
        ex: "near the front door가 앉은 장소를 알려 줘요. 이 덩어리 안에는 주어와 동사 한 쌍이 없어서 구예요."
      },
      {
        t: "sort", k: "밑줄 안의 주어와 동사 짝을 살펴 부사구와 부사절로 나눠요.",
        bins: ["부사구", "부사절"],
        items: [
          ["Emma smiled <u>after the lesson</u>.", "부사구"],
          ["Emma smiled <u>after the bell rang</u>.", "부사절"],
          ["Jisu packed his bag <u>before dinner</u>.", "부사구"],
          ["Jisu called Mina <u>before the movie started</u>.", "부사절"],
          ["Tom sat <u>near the back door</u>.", "부사구"],
          ["Tom stayed home <u>because he felt sick</u>.", "부사절"]
        ],
        ex: "after the lesson, before dinner, near the back door에는 주어와 동사 한 쌍이 없어요. 나머지 셋에는 각각 the bell과 rang, the movie와 started, he와 felt의 짝이 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "after lunch와 after we ate lunch는 둘 다 문장에 때를 더해 줄 수 있어요.", a: true,
        ex: "after lunch는 구이고 after we ate lunch는 we와 ate를 담은 절이에요. 둘 다 ‘언제?’에 답할 수 있어요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "while Mina washed the dishes에서 while이 주어예요.", a: false,
        ex: "설거지한 사람인 Mina가 주어이고 washed가 동사예요. while은 ‘~하는 동안’이라는 뜻으로 절을 이어 줘요."
      },
      {
        t: "ox", k: "설명이 맞으면 O, 틀리면 X를 골라요.",
        q: "before the long bus ride는 여러 낱말로 이루어진 구예요.", a: true,
        ex: "before the long bus ride는 ‘버스를 오래 타기 전에’라는 뜻을 함께 만들어요. 그 안에는 주어와 동사 한 쌍이 없어요."
      }
    ]
  }
);
