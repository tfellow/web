import {spawn,star,lights} from '../game/island.js'
import {face} from './face.js'
import {starRain} from './island-art.js'

export function mountIsland(field,g,who){
 const {cols,rows}=g.map,n=cols*rows
 const teams=new Map(g.teams.map(t=>[t.id,t]))
 field.classList.add('isleField')
 field.style.setProperty('--cols',cols)
 field.style.setProperty('--rows',rows)
 field.innerHTML=`<div class="isleMeter"></div><div class="shore">
 <div class="grass">${Array.from({length:n},()=>'<div><b></b><i></i></div>').join('')}</div>
 <div class="walkers">${g.players.map(p=>`<div><span>${face(p.avatar)}</span><b>${who(p)}</b></div>`).join('')}</div></div>`
 const meter=field.firstChild,cells=[...field.querySelector('.grass').children]
 const nodes=[...field.querySelector('.walkers').children]
 const people=new Map(g.players.map((p,i)=>[p.uid,nodes[i]]))
 let full=-1 // 섬을 다 밝힌 밤 (한 밤에 한 번만 축하해요)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const bars=(teams.size?g.teams:[null]).map(t=>{
  const bar=document.createElement('div')
  bar.innerHTML=`${t?face(t.avatar):'섬 밝기'} <strong></strong><i></i>`
  if(t)bar.style.setProperty('--lit',t.color)
  meter.append(bar)
  return bar
 })
 function stars(scatter){
  cells.forEach((el,i)=>{
   const label='★'+star(i,g.map)
   if(el.firstChild.textContent!==label)el.firstChild.textContent=label
   if(scatter&&!reduced.matches)el.firstChild.animate([{transform:'translateY(-170%) scale(.4)',opacity:0},{}],{duration:410,delay:i*73%480,fill:'backwards'})
  })
 }
 function rain(){
  if(reduced.matches)return
  field.insertAdjacentHTML('beforeend',starRain())
  const el=field.lastChild
  setTimeout(()=>el.remove(),1000)
 }
 // 별 자리가 바뀌면 새 밤이에요. 개인전은 섬이 다시 어두워져요 (팀 대결의 땅은 그대로)
 function shuffle(){
  stars(true)
  draw()
  if(g.map.plus)rain()
 }
 function draw(changed){
  const lit=lights(g.players,g.map).map(o=>o&&(teams.size||Math.floor(o.t/100000)===g.map.round)?o:null),counts=new Map(),groups=new Map()
  lit.forEach((owner,i)=>{
   const el=cells[i],t=teams.get(owner?.team)
   if(owner)counts.set(owner.team,(counts.get(owner.team)||0)+1)
   const key=owner?String(t?.id??'solo'):''
   if((el.dataset.owner||'')===key)return
   el.dataset.owner=key
   el.classList.toggle('alight',!!owner)
   el.style.setProperty('--lit',t?.color||'#ffcb54')
   el.lastChild.innerHTML=t?face(t.avatar):''
  })
  bars.forEach((bar,i)=>{
   const count=teams.size?counts.get(g.teams[i].id)||0:lit.filter(Boolean).length
   if(!teams.size&&count===n&&full!==g.map.round){
    full=g.map.round
    rain()
   }
   const value=teams.size?count+'칸':count===n?'100% · 모두 밝혔어요! 🎉':Math.floor(count*100/n)+'%'
   const label=bar.querySelector('strong')
   if(label.textContent!==value)label.textContent=value
   const fill=100*count/(teams.size?Math.max(...counts.values(),1):n)+'%'
   if(bar.style.getPropertyValue('--fill')!==fill)bar.style.setProperty('--fill',fill)
  })
  for(const p of g.players){
   const c=p.progress.pos??spawn(p.uid,g.map)
   if(!groups.has(c))groups.set(c,[])
   groups.get(c).push(p)
  }
  for(const [c,list] of groups)list.forEach((p,i)=>{
   const el=people.get(p.uid),k=list.length
   const x=c%cols,y=Math.floor(c/cols),offset=k===1?0:i/(k-1)-.5
   const transform=`translate(${100*x+offset*(x===0||x===cols-1?52:83)}%,${100*y+offset*23}%) scale(${k===1?1:k===2?.76:.6})`
   if(el.dataset.place!==transform){
    el.dataset.place=transform
    el.style.transform=transform
   }
  })
  const reward=changed?.progress.last?.reward
  if(!reduced.matches&&reward?.cells)[...new Set(reward.cells)].forEach((c,i)=>{
   cells[c].animate([{filter:'brightness(1)'},{filter:'brightness(2)',transform:'scale(1.09)'},{filter:'brightness(1)'}],{duration:440,delay:i*48})
  })
 }
 stars(false)
 draw()
 return {draw,shuffle}
}
