import {el,btn,field} from './ed-ui.js'
const questions=`왜 그럴까요?|Why?
눈·귀·코로 떠올리면?|What do you see, hear, or smell?
반대는 뭘까요?|What is the opposite?
어떤 느낌이 드나요?|How does it feel?
처음에는 어땠나요?|How did it start?
다음에는 무슨 일이 생길까요?|What happens next?
누구와 함께하고 싶나요?|Who would you invite?
가장 궁금한 점은요?|What do you wonder about?
어디에서 볼 수 있나요?|Where can you see it?
언제 생각나나요?|When does it come to mind?
색으로 나타내면요?|What color is it?
예를 하나 들어 볼까요?|Can you give an example?
나와 어떤 점이 닮았나요?|How is it like you?
어떤 점이 다른가요?|What makes it different?
친구라면 뭐라고 할까요?|What would a friend say?
무엇을 바꾸고 싶나요?|What would you change?
한 단어로 표현하면요?|What one word fits?
어떤 소리가 날까요?|What sound does it make?
만져 보면 어떨까요?|How would it feel to touch?
어떤 기억이 떠오르나요?|What memory comes to mind?
무엇이 필요할까요?|What do you need?
작은 부분으로 나눠 볼까요?|What are its parts?
누구에게 도움이 될까요?|Who could it help?
사라지면 어떻게 될까요?|What if it disappeared?
내일은 어떨까요?|What about tomorrow?
어떤 점이 재미있나요?|What is fun about it?
어떤 점이 어렵나요?|What feels hard?
내가 할 수 있는 일은요?|What can you do?
무엇부터 해 볼까요?|What could you try first?
다른 방법도 있을까요?|Is there another way?
어떤 장면이 떠오르나요?|What scene do you imagine?
어떤 모양인가요?|What shape is it?
누구에게 물어볼까요?|Who could you ask?
어떤 말이 어울릴까요?|What words go with it?
어떤 점이 놀라운가요?|What surprises you?
커지면 어떻게 될까요?|What if it grew?
나에게 왜 소중한가요?|Why does it matter to you?
무엇과 이어지나요?|What is it connected to?
어떤 선택을 할 수 있나요?|What choices do you have?
끝은 어떠면 좋을까요?|How would you like it to end?`.split('\n')
export function ask(e){
 const ko=el('h2'),en=el('p','muted')
 let i=Math.floor(Math.random()*questions.length)
 function next(){[ko.textContent,en.textContent]=questions[i++%questions.length].split('|')}
 next()
 e.dialog('질문 카드',el('p','pill gold',e.target().text),ko,en,btn('다른 질문',next,'lamp','gold',true))
}
const groups=[
 ['표정 face','😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😋 😛 🤔 😎 😭 😡 😱 😴'],
 ['마음 heart','❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🩷 💔 💕 💖 💘 💝 💞 💯 👍 👎 👏 🙌 👌 🤝 ✌️ 👋 🙏'],
 ['동물 animal','🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐥 🐧 🐦 🦋 🐬 🐳 🐢 🐝 🦄 🐟'],
 ['자연 nature','🌱 🌿 🌳 🌲 🌵 🍀 🍁 🌷 🌹 🌸 🌻 🌼 🌍 🌙 ☀️ ⭐ 🌈 ☁️ 🌧️ ⚡ ❄️ 🔥 🌊 🌴 🌵'],
 ['음식 food','🍎 🍓 🍇 🍉 🍒 🍋 🍌 🍑 🍊 🥕 🍔 🍟 🍕 🍗 🍙 🍜 🍣 🍰 🍦 🍪 🍫 🥛 ☕ 🧋 🍩'],
 ['놀이 play','⚽ 🏀 ⚾ 🎾 🏐 🏸 🏊 🚴 🏆 🎨 🎭 🎤 🎸 🎹 🎵 🎧 🎬 📷 🎮 🎲 🎁 🎈 🎉 🧩 🎯'],
 ['학교 school','🏫 📚 📖 📝 ✏️ 🖍️ 📌 📎 📏 🎒 📅 🔍 💡 💻 📱 ⏰ 🧪 🔬 🎓 ✂️ 💬 📢 🔑 📦 💰'],
 ['여행 travel','✈️ 🚀 🚲 🚂 🚗 🚌 🚢 🛸 🏠 🏙️ 🏝️ ⛰️ 🏕️ 🗺️ 🧭 🚦 ⛱️ ✅ ❓ ❗ ➡️ ⬆️ ⬇️ 🛑 🚩']
]
const words={'😀':'웃음 행복 smile happy','😊':'미소 smile','😂':'웃음 laugh','😭':'눈물 슬픔 sad','😡':'화 angry','🐶':'강아지 개 dog','🐱':'고양이 cat','🌳':'나무 tree','🌸':'꽃 flower','🌙':'달 moon','☀️':'해 sun','⭐':'별 star','🌈':'무지개 rainbow','🔥':'불 fire','🍎':'사과 apple','🍕':'피자 pizza','⚽':'축구 soccer','🎵':'음악 music','📚':'책 book','💡':'전구 생각 idea','🏠':'집 home','✈️':'비행기 plane','✅':'체크 check','❤️':'사랑 하트 love','🎁':'선물 gift'}
export function emoji(e,id){
 const search=field('이모지 찾기 · 별, star',30),list=el('div','ed-emojis'),tabs=el('div','row')
 let recent=[]
 try{recent=JSON.parse(localStorage.mmFaces||'[]')}catch{}
 const choose=x=>{
  e.dismiss()
  if(x)try{localStorage.mmFaces=JSON.stringify([x,...recent.filter(y=>y!==x)].slice(0,10))}catch{}
  if(!x&&!e.s.view.get(id)?.text)return e.say('생각을 먼저 써 주세요.')
  e.s.set(id,{emoji:x})
 }
 function render(filter=''){
  list.replaceChildren()
  for(const [group,items] of [['최근',recent.join(' ')],...groups]){
   const set=items.split(' ').filter(x=>x&&(group+' '+x+' '+(words[x]||'')).includes(filter))
   if(!set.length)continue
   const head=el('strong','',group.split(' ')[0]);list.append(head)
   for(const x of set)list.append(btn(x,()=>choose(x)))
  }
 }
 for(const [name] of groups)tabs.append(btn(name.split(' ')[0],()=>{search.value='';render(name)}))
 search.oninput=()=>render(search.value.toLowerCase())
 render()
 e.dialog('이모지',search,tabs,list,btn('이모지 빼기',()=>choose('')))
 search.focus()
}
