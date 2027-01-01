import {whoBox,app,$,esc,button,fmt,connect} from './shared.js'
import {modes} from '../data.js'
import {face} from './face.js'
import {standings} from '../game/arcade-report.js'
import {art,ship,chest,blocks,scenery} from './arcade-art.js'
import {mountIsland} from './island-board.js'
export {art}

export function mountBoard(g,name){
 const game=g.mode,rocket=game==='arcade-rocket',tower=game==='arcade-tower',island=game==='arcade-island'
 const n=g.players.length,rows=rocket?Math.ceil(n/12):Math.ceil(n/7)
 const cols=rocket?Math.max(6,Math.ceil(n/rows)):Math.min(7,Math.max(4,Math.ceil(n/rows)))
 const metric=rocket?'fuel':tower?'blocks':island?'star':'gold',unit=rocket?'연료':tower?'블록':island?'별':'금화'
 const teamPlay=g.teams.length>0
 const s=g.settings
 app.innerHTML=`<div class="arena ${game}">${scenery(game)}
 <header><div class="row">${art(game)}<h1>${modes[game]}</h1>${connect()}${button('lively','🏮 '+n+' / '+n,'lively')}</div>
 <strong id="remaining"></strong><div class="row">
 ${button('music',s.music?'♫ 음악 켬':'♫ 음악 끔')}<input type="range" id="volume" aria-label="음량" value="${s.volume}">
 ${button('rallyNow','⚡ 지금 미션')}${button('who','이름 표시')}${button('extend','+1분')}${button('finishNow','지금 끝내기')}</div></header>
 <div class="field" style="--cols:${cols};--rows:${rows}"></div>
 <aside><h2>${teamPlay?'개인 ':''}Top ${teamPlay?5:10}<small>${unit}</small></h2><div id="leaders"></div></aside>
 <div id="announcer" role="status"></div></div>`
 const field=$('.field'),notices=[],toast=$('#announcer')
 function announce(){
   if(!toast.isConnected||!notices.length)return
   toast.innerHTML=notices[0]
   setTimeout(()=>{notices.shift();toast.innerHTML='';announce()},1000)
 }
 if(rocket){
   field.innerHTML=Array.from({length:rows},(_,r)=>`<section class="orbit">${g.players.slice(r*cols,(r+1)*cols).map(p=>
     `<div class="route"><div class="pilot">${ship(p.avatar)}<b>${whoBox(p,s,2)}</b></div></div>`).join('')}</section>`).join('')
 }else if(tower){
   field.innerHTML=g.teams.map(t=>`<section class="site" style="--team:${t.color}">
     <div class="build"><div class="brickwork"></div><div class="roof"><strong></strong><b>${t.avatar} ${name(t)}</b></div></div>
     <div class="island"></div><div class="crew">${g.players.filter(p=>p.team===t.id).map(p=>`<span title="${name(p)}">${face(p.avatar)}</span>`).join('')}</div></section>`).join('')
 }else if(!island){
   field.innerHTML=g.players.map(p=>`<div class="vault">${chest}<b>${face(p.avatar)} ${whoBox(p,s,2)}</b><strong></strong></div>`).join('')
 }
 const isle=island&&mountIsland(field,g,p=>whoBox(p,s,1))
 const nodes=[...field.querySelectorAll(rocket?'.pilot':tower?'.site':'.vault')]
 const ids=new Map(g.players.map((p,i)=>[p.email,i]))
 let sortTimer
 function placeVaults(){
   sortTimer=null
   const {players}=standings(g.players,[])
   for(const p of players){
     const el=nodes[ids.get(p.email)]
     if(el)el.style.transform='translate('+((p.rank-1)%cols)*100+'%,'+Math.floor((p.rank-1)/cols)*100+'%)'
   }
 }
 function draw(changed){
   const {players,teams}=standings(g.players,g.teams,g.map)
   if(!tower&&!rocket&&!island&&!sortTimer){
     if(!changed)placeVaults()
     else sortTimer=setTimeout(placeVaults,1100)
   }
   const max=Math.max(12,players[0]?.progress.fuel||0)
   $('#leaders').innerHTML=players.slice(0,teamPlay?5:10).map((p,i)=>
     `<div><em>${i+1}</em><span>${face(p.avatar)}</span><b>${whoBox(p,s)}</b><strong>${fmt(p.progress[metric])}</strong></div>`).join('')
   if(island)return isle.draw(changed)
   if(tower){
     const peak=Math.max(10,teams[0].floors)
     for(const t of teams){
       const el=nodes[g.teams.findIndex(a=>a.id===t.id)]
       el.classList.toggle('first',t.rank===1&&!!t.floors)
       $('strong',el).textContent=fmt(t.floors)+'층'
       const building=$('.brickwork',el),h=Math.max(0,Math.round(t.floors*Math.min(3,68/peak)))
       building.style.height=h+'%'
       const count=Math.min(22,Math.max(0,t.score))
       if(building.childElementCount!==count)building.innerHTML=blocks(count)
       if(changed?.team===t.id&&changed.progress.last.correct)flash(el,'drop')
     }
     return
   }
   for(const p of players){
     const el=nodes[ids.get(p.email)],{last,fuel,gold}=p.progress
     if(!el)continue // 방금 들어온 학생: 곧 판을 다시 그려요
     el.classList.toggle('first',p.rank<=3&&p.score>0)
     if(rocket){
       el.style.bottom='calc((100% - var(--craft)) * '+fuel/max+')'
       if(changed?.email===p.email&&last?.reward?.boost)flash(el,'boost')
     }else{
       $('strong',el).textContent=fmt(gold)
       if(changed?.email===p.email&&last?.reward?.chest){ // 깜짝 미션 선물에는 상자가 없어요
         const {chest,gold}=last.reward
         flash(el,chest==='small'?'loot':'rare')
         if(chest!=='small'){
           notices.push('🎉 '+name(p)+' '+(chest==='legend'?'전설':'대형')+' 상자 '+gold+'!')
           if(notices.length===1)announce()
         }
       }
     }
   }
 }
 draw()
 draw.shuffle=()=>isle&&isle.shuffle()
 return draw
}
function flash(el,cls){
 el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)
 setTimeout(()=>el.classList.remove(cls),1000)
}
