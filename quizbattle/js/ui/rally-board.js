import {esc,fit,picture} from './shared.js'
import {face} from './face.js'
import {lamp,starRain} from './island-art.js'
import {kinds} from '../game/rally.js'
import {shuffle} from '../data.js'

function challenge(r){
 const q=r.q||{}
 if(r.kind==='recall')return `${lamp}<strong>모두 다른 문제를 풀고 있어요</strong>`
 const question=`<div class="rQuestion">${picture(q)}<div class="fit">${esc(q.text)}${r.claim?`<br><em>${esc(r.claim)}</em>`:''}</div></div>`
 if(r.kind==='truth')return question+`<div class="rPoses">${r.pose.map((v,i)=>`<div><b>${i?'X':'O'}</b>${esc(v)}</div>`).join('')}</div>`
 const options=q.options?.map(o=>o.text)??(q.items?shuffle(q.items):q.clues)
 if(q.items&&options.every((v,i)=>v===q.items[i]))options.push(options.shift())
 return question+(options?.length?`<div class="tiles">${options.map((v,i)=>`<div class="tile c${i%4}"><span>${esc(v)}</span></div>`).join('')}</div>`:'')
}

export function mountRally(arena){
 const stage=document.createElement('section')
 let clock,spin
 function close(){
  clearInterval(clock)
  clearInterval(spin)
  stage.remove()
  stage.replaceChildren()
 }
 function count(joined,total){
  const row=stage.querySelector('.rLights')
  if(!row)return
  const strip=row.firstChild
  if(strip.childElementCount!==total)strip.innerHTML=lamp.repeat(total)
  for(let i=0;i<total;i++)strip.children[i].classList.toggle('on',i<joined)
  row.lastChild.textContent=joined+' / '+total
 }
 function show(r){
  close()
  const {step,kind,picks=[],pool=[],joined=0,total=0}=r
  const title=esc(r.icon??kinds[kind]?.icon)+' '+esc(r.name??kinds[kind]?.name)
  const answer=`<strong class="rAnswer fit">${esc(r.answer)}</strong>`
  const lights='<div class="rLights"><div></div><b></b></div>'
  const timer='<b class="rTime"></b>'
  const names=picks.map(p=>`<div><span>${face(p.avatar)}</span><b class="fit">${esc(p.nickname)}</b></div>`).join('')
  const grouped=picks.some(p=>p.team!=null)
  const slots=`<div class="rSlots ${grouped?'byTeam':''}" style="--slots:${Math.max(1,picks.length)}">${names}</div>`
  stage.className='rallyBoard '+(step==='notice'?'rNotice':'rStage')+' r-'+step
  let content
  switch(step){
  case 'notice':
   content=`⚡ 깜짝 미션! <strong>${title}</strong>${timer}`
   break
  case 'go':
   content=`<div class="rTop"><b>${title}</b>${timer}</div><div class="rHow">${esc(r.how??kinds[kind]?.how)}</div>
   <div class="rChallenge">${challenge(r)}</div>${lights}`
   break
  case 'roulette':
   content='⚡ 번개가 누구를 고를까요?'+slots
   break
  case 'role':
   content='⚡ 번개가 골랐어요!'+slots+'<b>같이 읽을까요? 정답을 열까요?</b><div class="rHow">친구들이 고르고 있어요</div>'
   break
  case 'perform':
   content=`<em>${esc(r.order)}</em>${answer}<b>뽑힌 친구들이 먼저, 그다음 다 같이!</b><button id="next" class="primary big">잘했어요 →</button>`
   break
  case 'result':
   // 기억 되살리기는 저마다 문제가 달라서 정답 하나를 보여 주지 않아요
   content=`<em>${kind==='truth'?'정답은 '+(r.truth?'O':'X')+'!':kind==='recall'?'🔥 기억 되살리기':'정답'}</em>${kind==='recall'?'<strong class="rAnswer fit">틀렸던 문제에 다시 도전했어요!</strong>':answer}<b>${joined?`${joined}명 가운데 ${r.hits}명 정답 · ${r.rate}%`:'다음 미션에서 만나요'}</b>${r.rich?'<em>별비가 내려요!</em>'+starRain():''}${lights}`
   break
  default:return
  }
  stage.innerHTML=content
  arena.append(stage)
  count(joined,total)
  const time=stage.querySelector('.rTime')
  if(time){
   const until=step==='notice'?r.startsAt:r.endsAt
   const update=()=>{
    if(!stage.isConnected)return close()
    const left=Math.max(0,Math.ceil((until-Date.now())/1000))
    time.textContent=step==='notice'?Math.min(5,Math.max(1,left)):left+'초'
    if(!left)clearInterval(clock)
   }
   clock=setInterval(update,200)
   update()
  }
  if(step==='roulette'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const box=stage.querySelector('.rSlots'),stop=Date.now()+3500
   const lanes=picks.map(p=>pool.filter(a=>!grouped||a.team===p.team))
   function roll(){
    if(!stage.isConnected)return close()
    if(Date.now()>=stop){
     clearInterval(spin)
     box.innerHTML=names
     fit(stage)
     return
    }
    box.innerHTML=lanes.map(list=>`<div><span>${face(list[Math.floor(Math.random()*list.length)]?.avatar||'⚡')}</span></div>`).join('')
   }
   spin=setInterval(roll,100)
   roll()
  }
  fit(stage)
  const img=stage.querySelector('img')
  if(img)img.onload=()=>fit(stage)
 }
 return {show,count,close}
}
