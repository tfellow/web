import {solo,records} from './api.js?v=3'
import {faceEl} from './avatar.js'
import {nextLetter,POS} from './rules.js?v=3'
import {main,div,el,btn,put,pop,bolt,choose,confetti,sky} from './ui.js?v=3'
import {brand} from './common.js?v=3'
import {play} from './play.js?v=3'
import {speak,sound} from './sound.js?v=3'
const levels=['쉬움','보통','어려움']
export function review(dict,words){
 const list=div('review')
 for(const {w,by,n} of words)list.append(btn(div('wordRow',el('strong','',w),div('',dict.ko(w)||'사전에서 뜻을 찾아봐요'),div('score',n?n+'회':by==='me'?'내 낱말':''),'🔊'),()=>speak(w,true),by==='me'?'mine':''))
 return div('stack',el('h2','','낱말 복습 · 눌러서 들어요'),list)
}
export function practice(me,dict,home,scene){
 let pos=''
 if(scene)return start(1)
 // 품사를 골라 연습하기
 const kinds=div('wrap kinds',...[['','모든 품사'],...Object.entries(POS).map(([k,p])=>[k,p.name])].map(([k,t])=>{
  const b=btn(t,()=>{pos=k;for(const x of kinds.children)x.setAttribute('aria-pressed',x===b)},'small');b.setAttribute('aria-pressed',!k);return b
 }))
 main.replaceChildren(div('page narrow',brand(),div('panel stack',bolt('happy'),el('h1','','볼트와 연습'),div('rules','볼트와 번갈아 기차를 이어요. 시간이 다 되면 하트가 하나 줄어요. 하트 3개와 힌트 3번으로 내 낱말 60개에 도전해요!'),kinds,...levels.map((t,i)=>btn(t+' · '+[15,11,8][i]+'초'+(i===2?' · 까다로운 끝 글자':''),()=>start(i+1),i===0?'primary':'')),btn('돌아가기',home))))
 function start(level){
  const link=w=>pos?dict.letter(w,pos,used):nextLetter(w)
  const words=[],used=new Set(),begin=Date.now(),limit=[0,15,11,8][level]*1000
  let hints=3,score=0,mine=0,opened=begin,state,timeout,done=false
  const hint=btn('힌트 3',()=>{
   if(!hints||soloState.waiting||state.hint)return
   const w=dict.pick(state.letter,{used,maxLevel:1,pos})
   if(w){state.hint={mask:w[0]+' _'.repeat(w.length-1),ko:dict.ko(w)};put(hint,'힌트 '+--hints);hint.disabled=!hints;render()}
  },'small')
  const leave=btn('종료',()=>{if(confirm('연습을 마치고 기록을 볼까요?'))finish()},'small')
  const robot=bolt('idle'),soloState={button:hint,used,hearts:3,say:'Ready?  ·  0 / 60',submit(w){
   if(done||Date.now()>=state.closeAt)return {r:'late'}
   mine++;score+=w.length;add(w,'me')
   sound('win');confetti();clearTimeout(timeout)
   if(mine===60)finish()
   else{
    soloState.waiting=true;soloState.say=choose(['Nice one!','Great job!','Hmm, tricky!'])+'  '+w+(dict.ko(w)?' · '+dict.ko(w):'')
    state.hint=null;robot.replaceChildren(bolt('happy'));render()
    timeout=setTimeout(()=>turn(link(w)),1100)
   }
   return {r:'win'}
  }}
  const ui=play({me,dict,solo:soloState,connection:leave})
  document.querySelector('.station').before(robot);robot.classList.add('soloRobot')
  function add(w,by){words.push({w,by,ms:Date.now()-opened});used.add(dict.base(w))}
  function render(){ui.update(state,[me])}
  function turn(letter,miss=false){
   const w=scene?'planet':dict.pick(letter,{used,pos,maxLevel:level,test:level===3?w=>/[ykhgw]$/.test(w):w=>dict.level(w)===level})||pos&&dict.pick(letter,{used,pos,maxLevel:level})||dict.pick(choose([...'abct']),{used,pos})
   if(!w)return finish()
   add(w,'bolt');opened=Date.now()
   soloState.waiting=false;soloState.say=(miss?'Time’s up!':'Your turn!')+'  ·  '+mine+' / 60'
   robot.replaceChildren(bolt(miss?'wow':'think'))
   state={round:words.length,cars:words.length,letter:link(w),pos,word:w,last:{kind:'bolt'},preview:opened,openAt:opened,closeAt:opened+limit,settings:{minLen:3,pick:'fast'},teams:[],scores:{[me.uid]:[score,mine,0]},rests:{}}
   render()
   if(!scene)timeout=setTimeout(()=>{sound('wrong');if(--soloState.hearts)turn(link(w),true);else finish()},limit)
  }
  async function finish(){
   if(done)return
   done=true;clearTimeout(timeout);ui.dispose()
   let result=scene?{score:23,best:39}:null,lost=''
   if(!result)try{result=await solo.save({level,pos,words,ms:Date.now()-begin})}catch(e){lost='인터넷 연결이 끊겨 이번 기록은 저장하지 못했어요.';result={score,best:score}}
   sound('award');confetti()
   main.replaceChildren(div('page narrow',brand(),div('panel stack',bolt('happy'),el('h1','',mine===60?'은하 완주!':'연습을 마쳤어요'),el('h2','score',result.score+'점 · 최고 '+result.best+'점'),lost?div('muted',lost):result.isBest?'★ 새 기록이에요!':null,div('wrap',btn('다시 하기',()=>start(level),'primary'),btn('승강장으로',home))),review(dict,words)))
  }
  turn(choose([...'stbca']))
  if(scene==='soloend'){for(const w of ['tiger','rabbit','train','night'])add(w,'me');finish()}
 }
}
export async function weekly(){
 const rows=await solo.rank()
 pop(el('h2','','이번 주 연습 순위'),div('stack',...rows.map(p=>div('row',p.rank+'등',faceEl(p,38),p.nick+(p.me?' (나)':''),p.score+'점')),!rows.length?'첫 기록에 도전해 보세요!':null))
}
export async function book(dict,home,sample){
 const {games,solo:runs,words}=sample||await records.mine()
 sky(2)
 const grid=div('alphabet'),list=div(''),history=div('stack')
 function show(c=''){list.replaceChildren(review(dict,words.filter(x=>x.w.startsWith(c))))}
 for(const c of 'abcdefghijklmnopqrstuvwxyz'){
  const n=words.filter(x=>x.w.startsWith(c)).length
  const b=btn(c.toUpperCase(),()=>show(c),n?'collected':'');b.disabled=!n;grid.append(b)
 }
 show()
 for(const r of [...games,...runs].sort((a,b)=>b.at-a.at)){
  const label=new Date(r.at).toLocaleDateString('ko')+' · '+(r.title||levels[r.level-1]+' 연습'+(POS[r.pos]?' ('+POS[r.pos].name+')':''))+' · '+r.score+'점'+(r.rank?' · '+r.rank+'/'+r.of+'등':'')
  history.append(btn(label,()=>pop(review(dict,(r.words||[]).map(w=>({w}))))))
 }
 main.replaceChildren(div('page narrow',brand(),btn('← 승강장으로',home),div('panel stack',el('h1','','내 낱말 수첩'),div('','모은 낱말 '+words.length+'개 · 글자를 눌러 찾아요'),grid,btn('모두 보기',()=>show()),words.length?list:'첫 낱말을 모아 보세요!'),el('h2','','지난 대결과 연습'),history))
}
