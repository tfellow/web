// How GPS Finds You Without Seeing You 본문. 목록 정보는 ../books.js 에 있어요.
window.BOOK_CONTENT = window.BOOK_CONTENT || {};
window.BOOK_CONTENT["how-gps-finds-you"] = {
 "story": [
  {
   "en": "When a blue dot on your phone follows you down the street, it is easy to imagine a satellite watching from above. In fact, the satellites of the Global Positioning System, or GPS, have no idea where you are. They do not look at you, and your phone sends them nothing. They simply keep announcing two things: where they are and what time it is. Your phone does the rest.",
   "ko": "휴대 전화의 파란 점이 거리를 걷는 나를 따라올 때면 위성이 위에서 지켜본다고 상상하기 쉬워요. 하지만 위성 위치 확인 시스템, 곧 GPS의 위성은 여러분이 어디 있는지 전혀 몰라요. 여러분을 보지도 않고, 여러분의 전화가 위성에 무언가를 보내지도 않아요. 위성은 그저 두 가지, 자기가 어디에 있고 지금이 몇 시인지를 계속 알릴 뿐이에요. 나머지는 휴대 전화가 해요."
  },
  {
   "en": "About thirty of these satellites, run by the United States, circle the Earth at a height of roughly 20,000 kilometers. Their signals travel at the speed of light and reach the ground in less than a tenth of a second. If a signal says it left at a certain moment, and the phone knows when it arrived, the phone can calculate how far the signal traveled. A longer trip means a greater distance.",
   "ko": "미국이 운영하는 이 위성 약 서른 대가 2만 킬로미터쯤 되는 높이에서 지구를 돌아요. 신호는 빛의 속도로 날아와 0.1초도 안 되어 땅에 닿아요. 신호가 언제 떠났는지 알려 주고 전화가 언제 도착했는지 안다면, 전화는 신호가 얼마나 먼 거리를 왔는지 계산할 수 있어요. 오래 걸렸을수록 거리가 먼 거예요."
  },
  {
   "en": "One distance is not enough, though. If you are 21,000 kilometers from one satellite, you could be anywhere on a gigantic ball around it. A second satellite gives another ball, and the two balls meet in a circle. A third cuts that circle at just two points, and only one of them is usually near the ground. Three satellites, then, should be enough to find you.",
   "ko": "하지만 거리 하나로는 부족해요. 한 위성에서 2만 1천 킬로미터 떨어져 있다면, 여러분은 그 위성을 둘러싼 거대한 공 모양의 어디에든 있을 수 있어요. 두 번째 위성이 또 하나의 공을 만들고, 두 공은 원을 이루며 만나요. 세 번째 공은 그 원을 단 두 점에서 자르는데, 대개 그중 하나만 땅 가까이에 있어요. 그렇다면 위성 세 대면 여러분을 찾기에 충분할 거예요."
  },
  {
   "en": "In practice, phones need at least four, and the reason is time. Each satellite carries atomic clocks, but your phone has only a cheap one. If that clock were wrong by a millionth of a second, your position could be wrong by about 300 meters. The solution is elegant. The phone treats its own clock error as one more unknown number, along with the three numbers for its position. With four signals, it can work out all four at once. So GPS also tells your phone the correct time.",
   "ko": "실제로는 적어도 네 대가 필요한데, 그 까닭은 시간이에요. 위성에는 원자시계가 실려 있지만 휴대 전화에는 값싼 시계뿐이에요. 그 시계가 100만분의 1초만 틀려도 위치가 약 300미터나 어긋날 수 있어요. 해결책은 멋져요. 전화는 자기 시계의 오차를, 위치를 나타내는 세 수와 함께 풀어야 할 또 하나의 모르는 수로 다루어요. 신호가 네 개면 네 수를 한꺼번에 알아낼 수 있어요. 그래서 GPS는 휴대 전화에 정확한 시각도 알려 주는 셈이에요."
  },
  {
   "en": "Even Einstein is involved. According to his theories, clocks in orbit run faster than clocks on the ground, by about 38 millionths of a second a day. Engineers correct for this; otherwise, the errors would grow by kilometers every day. Tall buildings and tunnels still cause trouble, since they block or reflect the signals, so phones also use Wi-Fi and cell towers for help. And while satellites cannot see you, the apps on your phone may share your position. That part is not decided in space. It is decided in your settings.",
   "ko": "아인슈타인까지 관련이 있어요. 그의 이론에 따르면 궤도에 있는 시계는 땅의 시계보다 하루에 약 100만분의 38초 빨리 가요. 기술자들은 이것을 바로잡아요. 그러지 않으면 오차가 날마다 몇 킬로미터씩 커질 거예요. 높은 건물과 터널은 신호를 막거나 튕겨 내서 여전히 말썽이에요. 그래서 전화는 와이파이와 기지국의 도움도 받아요. 그리고 위성은 여러분을 볼 수 없지만, 휴대 전화의 앱은 여러분의 위치를 알릴 수도 있어요. 그것은 우주에서 정해지는 일이 아니에요. 여러분의 설정에서 정해져요."
  }
 ],
 "analysis": [
  {
   "label": "Topic (글감)",
   "en": "How GPS works",
   "ko": "GPS의 작동 원리"
  },
  {
   "label": "Main Idea (요지)",
   "en": "A phone finds its own position by timing signals from at least four satellites.",
   "ko": "휴대 전화는 네 대 이상의 위성 신호가 오는 시간을 재어 스스로 위치를 찾는다."
  },
  {
   "label": "Purpose (글의 목적)",
   "en": "To correct a common idea and explain how GPS works",
   "ko": "흔한 오해를 바로잡고 GPS의 원리를 설명하기 위해"
  }
 ],
 "facts": [
  {
   "name": "GPS (위성 위치 확인 시스템)",
   "en": "A system of about thirty satellites run by the United States",
   "ko": "미국이 운영하는 약 서른 대의 위성으로 된 시스템"
  },
  {
   "name": "Signal Time (신호가 오는 시간)",
   "en": "It tells the phone how far away a satellite is.",
   "ko": "위성까지의 거리를 알려 주는 값"
  },
  {
   "name": "The Fourth Satellite (네 번째 위성)",
   "en": "It helps to correct the phone’s clock.",
   "ko": "전화의 시계 오차를 바로잡게 해 주는 위성"
  },
  {
   "name": "Clocks in Orbit (궤도의 시계)",
   "en": "They run a little faster than clocks on Earth.",
   "ko": "땅의 시계보다 조금 빨리 가는 시계"
  }
 ],
 "vocab": [
  {
   "level": "C1 - Advanced",
   "items": [
    [
     "Satellite",
     "n.",
     "인공위성",
     "A machine that moves around the Earth in space."
    ],
    [
     "Orbit",
     "n.",
     "궤도",
     "The path of something around a planet."
    ],
    [
     "Elegant",
     "adj.",
     "멋진, 깔끔한",
     "Simple and very clever."
    ]
   ]
  },
  {
   "level": "B2 - Upper Intermediate",
   "items": [
    [
     "Calculate",
     "v.",
     "계산하다",
     "To find an answer by using numbers."
    ],
    [
     "Signal",
     "n.",
     "신호",
     "Information sent by waves."
    ],
    [
     "Gigantic",
     "adj.",
     "거대한",
     "Extremely large."
    ],
    [
     "Reflect",
     "v.",
     "반사하다",
     "To send light or waves back."
    ],
    [
     "Error",
     "n.",
     "오차, 오류",
     "A difference from the correct value."
    ]
   ]
  },
  {
   "level": "B1 - Intermediate",
   "items": [
    [
     "Announce",
     "v.",
     "알리다",
     "To tell people something officially."
    ],
    [
     "Position",
     "n.",
     "위치",
     "The place where something is."
    ],
    [
     "Circle",
     "n.",
     "원",
     "A round shape."
    ],
    [
     "Block",
     "v.",
     "막다",
     "To stop something from passing."
    ]
   ]
  }
 ],
 "didYouKnow": {
  "en": "GPS is not the only system of its kind. Europe has Galileo, China has BeiDou, and Russia has GLONASS, and many phones listen to several of them at the same time.",
  "ko": "이런 시스템이 GPS만 있는 것은 아니에요. 유럽에는 갈릴레오, 중국에는 베이더우, 러시아에는 글로나스가 있고, 많은 휴대 전화가 여러 시스템의 신호를 함께 받아요."
 }
};
