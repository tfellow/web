import {esc,fit} from './shared.js'
import {face} from './face.js'
import {lamp,starRain} from './island-art.js'
import {NOTICE,kinds} from '../game/rally.js'
import {sound} from '../audio/engine.js'

const units={fuel:'연료',gold:'금화',blocks:'블록',star:'별',spark:'불꽃'}
const vibrate=()=>navigator.vibrate?.([120,60,120])

export function rallyStudent({me,avatar,personal,ask,bank,missed,answer,role,onState}){
 const layer=document.createElement('section')
 let mission,clock,expiry,opened=false
 function close(){
  clearInterval(clock)
  clearTimeout(expiry)
  layer.remove()
  layer.replaceChildren()
  mission=null
  if(opened)onState(false)
  opened=false
 }
 function full(){
  layer.className='rallyLayer rStage'
  if(!opened){
   opened=true
   onState(true)
  }
 }
 function card(body){
  layer.innerHTML=`<div class="rCard" role="status">${body}</div>`
 }
 function gifts(s){
  const words=[]
  for(const [key,name] of Object.entries(units)){
   const n=(s.result?.reward?.[key]||0)+(s.bonus?.[key]||0)
   if(n)words.push(name+' +'+n)
  }
  return words.length?'<em>🎁 '+words.join(' · ')+'</em>':''
 }
 function reveal(s){
  const r=s.result
  if(r?.late)return card('시간이 끝났어요')
  if(!r)return card(s.busy?'등불을 켜고 있어요':'다음 미션에서 만나요')
  if(s.kind==='pick'||(s.kind!=='recall'&&Date.now()<s.endsAt))return card(lamp+'<b>등불을 켰어요! 🏮</b>')
  card(`<b>${r.correct?'맞았어요!':'다시 기억해 봐요'}</b><strong>정답 · ${esc(r.correctText)}</strong>${gifts(s)}`)
 }
 function play(s){
  full()
  s.step='go'
  const {kind,id,pose,endsAt}=s
  const qid=kind==='recall'?missed():s.qid
  layer.innerHTML=`<div class="rTop"><b>${esc(kinds[kind].name)}</b><b class="rTime"></b></div><div class="rTask"></div>`
  const task=layer.lastChild
  async function send(value){
   if(s!==mission||s.step!=='go'||s.busy||s.result||Date.now()>=endsAt)return
   task.inert=true
   s.busy=true
   try{
    s.result=await answer(id,qid,value)
    if(!s.result.late)sound('lamp')
   }catch{
    task.inert=false
    if(task.isConnected)layer.querySelector('.rTop b').textContent='다시 눌러 주세요'
   }finally{s.busy=false}
   if(s===mission&&(s.step==='ended'||s.step==='go'&&s.result))reveal(s)
  }
  if(kind==='truth'){
   task.innerHTML=`<b>칠판을 봐요 👀</b><div class="rPoses">${pose.map((v,i)=>`<button type="button"><b>${i?'X 아니에요':'O 맞아요'}</b>${esc(v)}</button>`).join('')}</div>`
   task.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>send(i===0))
  }else{
   const q=bank.get(qid)
   if(q){
    const view=personal({...q,mixEach:true},id+'|'+qid)
    const shown=kind==='board'?{...view.q,text:'',image:'',clues:undefined}:view.q
    ask(shown,kind==='board'?'칠판을 봐 주세요':kinds[kind].name,a=>send(view.back(a)),true,task)
    fit(task)
    const img=task.querySelector('img')
    if(img)img.onload=()=>fit(task)
   }else card('다음 미션에서 만나요')
  }
 }
 function notice(s){
  const start=s.startedAt+NOTICE*1000
  if(Date.now()<start){
   layer.className='rallyLayer rNotice'
   layer.innerHTML=`⚡ 깜짝 미션! <strong>${esc(kinds[s.kind].name)}</strong><b class="rTime"></b>`
   sound('siren')
   vibrate()
  }
  function tick(){
   const now=Date.now()
   if(now>=s.endsAt){
    clearInterval(clock)
    full()
    s.step='ended'
    reveal(s)
    return
   }
   if(s.step==='notice'&&now>=start)play(s)
   const time=layer.querySelector('.rTime')
   if(time)time.textContent=Math.ceil(((now<start?start:s.endsAt)-now)/1000)+'초'
  }
  clock=setInterval(tick,150)
  tick()
 }
 function picked(s,chosen){
  if(!chosen)return card(`<strong>${s.picks.map(p=>esc(p.nickname)).join(' · ')}</strong><b>다 같이 읽을 준비!</b>`)
  vibrate()
  sound('pick')
  card(`<span>${face(avatar)}</span><strong>⚡ 번개가 나를 골랐어요!</strong>
  <button class="primary">📣 같이 읽을래요 (선물 2배)</button><button>🎁 정답 열기를 누를래요</button>`)
  const box=layer.firstChild
  box.querySelectorAll('button').forEach((el,i)=>el.onclick=async()=>{
   if(s.roleSent)return
   box.inert=true
   s.roleSent=true
   try{
    const r=await role(s.id,i?'open':'do')
    s.bonus=r?.reward
    if(box.isConnected)card(r?.late?'시간이 끝났어요':'다 같이 읽을 준비!')
   }catch{
    s.roleSent=false
    box.inert=false
    el.textContent='다시 눌러 주세요'
   }
  })
 }
 function receive(m){
  if(!['notice','picked','perform','done'].includes(m.step))return
  if(mission&&mission.id!==m.id){
   if(m.step!=='notice')return
   close()
  }
  if(!mission){
   if(m.step==='done'||m.endsAt+60000<=Date.now())return
   mission={endsAt:Date.now()}
   document.body.append(layer)
  }
  const s=mission
  if(s.step===m.step||s.step==='done'||s.step&&m.step==='notice'||s.step==='perform'&&m.step==='picked')return
  clearInterval(clock)
  clearTimeout(expiry)
  Object.assign(s,m)
  expiry=setTimeout(close,m.step==='done'?1800:Math.max(0,s.endsAt+60000-Date.now()))
  if(m.step==='notice')return notice(s)
  full()
  const chosen=s.picks?.some(p=>(p.uid??p)===me.uid)
  if(m.step==='picked')return picked(s,chosen)
  if(m.step==='perform')return card(`<em>${esc(s.order)}</em><strong>${esc(s.answer)}</strong><b>${chosen?'함께 읽어요':'친구들 다음에 다 같이!'}</b>${gifts(s)}`)
  card(`${s.rich?starRain()+'<b>별비가 내려요!</b>':lamp}${gifts(s)||'다음 미션에서 만나요'}`)
 }
 return {receive,active:()=>!!mission,close}
}
