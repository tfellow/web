import {player,admin,isMock} from './api.js?v=3'
import {faceEl} from './avatar.js'
import {main,div,el,btn,link,pop,scene,query,sky,teamName,rank,sc,place,awards,confetti,audioBtn,put,bolt,note} from './ui.js?v=3'
import {brand,boot,logo,logout,watch,connection} from './common.js?v=3'
import {posRule,reuseRule} from './rules.js?v=3'
import {keyboard} from './keyboard.js?v=3'
import {play} from './play.js?v=3'
import {practice,book,weekly,review} from './solo.js?v=3'
if(location.hash==='#/teacher')location.replace('teacher.html'+location.search)
else boot(false,async(me,dict,demo)=>{
 const dot=connection(),{allowOutside}=isMock?await admin.settings():{allowOutside:true}
 let stop,timer
 // 역 그림은 대기실에서 천천히 미리 받아요. 게임 중에 모두가 한꺼번에 받으면 인터넷이 느려져요
 let loaded=false
 function preload(){
  if(loaded)return
  loaded=true;for(let i=1;i<6;i++)setTimeout(()=>{new Image().src='img/bg'+i+'.webp'},i*2500+Math.random()*2500)
 }
 function home(){
  stop?.();clearInterval(timer);sky(-1)
  const rooms=div('stack'),pin=el('input');pin.inputMode='numeric';pin.maxLength=6;pin.placeholder='PIN 6자리';pin.setAttribute('aria-label','탑승 PIN')
  pin.onkeydown=e=>{if(e.key==='Enter')join(pin.value)}
  const enter=btn('🚂 대결 입장',()=>{if(pin.value)join(pin.value);else pin.focus()},'primary launch')
  const nav=div('wrap',btn('내 낱말 수첩',()=>{clearInterval(timer);book(dict,home)}),btn('이번 주 연습 순위',weekly),link('설명서','guide.html'),audioBtn(),logout())
  const platform=div('platform',faceEl(me,88),div('',me.nick),!me.av?link('MY Planet에서 내 캐릭터를 만들어 보세요','../planet/'):null)
  main.replaceChildren(div('page splash',logo(),div('stack boarding',platform,rooms,div('row join',pin,enter),allowOutside?btn('🤖 볼트와 연습',()=>{clearInterval(timer);practice(me,dict,home)},'practice launch'):div('muted','지금은 연습을 쉬어요.'),nav)))
  let old=''
  async function refresh(){
   const list=await player.openGames()
   if(JSON.stringify(list)===old)return
   old=JSON.stringify(list)
   rooms.replaceChildren(...list.map(g=>btn(g.title+' · '+(g.mode==='team'?'단체전':'개인전')+' · '+g.count+'명  →',()=>join(g.gameId),'primary')))
  }
  refresh();timer=setInterval(()=>{if(!document.hidden)refresh()},6000+Math.random()*2500)
 }
 async function join(pin){
  try{
   const {gameId:id}=await player.join(pin)
   clearInterval(timer);stop?.()
   stop=watch(id,(s,ps)=>view(id,s,ps),()=>{note('대결에서 나왔어요.');home()})
  }catch(e){note(e.message)}
 }
 function view(id,s,ps){
  if(s.status==='play')return play({dict,id,me,connection:dot})
  if(s.status==='end'){
   const mine=s.chain.filter(x=>x.uid===me.uid).map(x=>x.word),long=[...mine].sort((a,b)=>b.length-a.length)[0]
   const titles=awards(s,ps).filter(x=>x[1]===me.uid).map(x=>x[0])
   // 선생님이 '한 번 더'를 누르면 새 방 단추가 여기에 떠요
   const again=div('stack')
   async function look(){
    if(document.hidden)return
    const list=(await player.openGames().catch(()=>[])).filter(g=>g.gameId!==id)
    if(again.childElementCount!==list.length)again.replaceChildren(...list.map(g=>btn('🚂 새 대결 타기 · '+g.title,()=>join(g.gameId),'primary')))
   }
   clearInterval(timer);timer=setInterval(look,5000+Math.random()*2500)
   main.replaceChildren(div('page narrow',brand(),div('panel stack',faceEl(me,92),el('h1','',me.nick+' · '+place(s,ps,me.uid)+'등'),el('h2','score',sc(s,me.uid)[0]+'점 · '+mine.length+'칸'),div('',titles.join('  ')),div('','내 낱말  '+(mine.join(' · ')||'다음에 다시 도전해요!')),long?div('','가장 긴 낱말  '+long):null,place(s,ps,me.uid)<=10&&sc(s,me.uid)[0]>0?link('⭐ 10등 안에 들었어요! MY Planet에서 별을 확인해요','../planet/'):null,again,btn('승강장으로',home)),review(dict,s.chain.map(x=>({w:x.word,by:x.uid===me.uid?'me':'other'})))))
   confetti();return
  }
  sky(0);preload()
  const info=div(''),kb=keyboard(dict,null,true),a=s.settings
  const rules=div('rules',div('','① 끝 글자로 '+a.minLen+'글자 이상 이어요.'),div('','② '+(a.pick==='long'?'가장 긴 낱말':'가장 빠른 낱말')+'이 뽑혀요.'),div('','③ 글자 수만큼 점수를 받아요.'),...[posRule(a.pos)&&(a.pos==='mix'?posRule(a.pos)+'.':posRule(a.pos)+' 쓸 수 있어요!'),reuseRule(a.reuse)&&(a.reuse==='last'?'지난 게임에 나온 낱말은 쓸 수 없어요!':'오늘 나온 낱말은 다시 쓸 수 없어요!')].filter(Boolean).map((x,i)=>div('posLine','④⑤'[i]+' '+x)))
  main.replaceChildren(div('play waiting',div('row',dot,a.title,audioBtn(),btn('나가기',async()=>{await player.leave(id);home()},'small')),div('question',faceEl(me,64),info,rules),kb.root))
  put(kb.message,'기다리며 자유롭게 손을 풀어요!')
  return {update(s,ps){
   const team=ps.find(p=>p.uid===me.uid)?.team
   put(info,me.nick+' · '+(s.teams[team]?teamName(s,team)+' · ':'')+ps.length+'명 탑승')
  },dispose:kb.dispose}
 }
 if(demo&&scene!=='home'){
  if(scene==='book')return book(dict,home,demo.sample)
  if(scene.startsWith('solo'))return practice(me,dict,home,scene)
  const {s,ps,prev}=demo.demo(false)
  return view('demo',s,ps)?.update?.(s,ps,prev)
 }
 home()
 if(query.get('join')&&!demo)join(query.get('join'))
})
