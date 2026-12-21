import {nickBox,button,on,$,esc,fmt,confetti,count,pop} from './shared.js'
import {play,sound} from '../audio/engine.js'
export function podium({g,rows,frame,name,finish}){
 const unit=g.mode==='arcade-tower'?'층':'점'
 const mvp=p=>p.mvp?'MVP · '+esc(p.mvp):''
 const item=p=>`<div class="row"><em>${p.rank}위</em> <b>${p.avatar} ${p.email?nickBox(p.nickname):name(p)}</b><small>${mvp(p)}</small><strong class="end">${fmt(p.score)}${p.email?'점':unit}</strong></div>`
 const block=p=>p?`<div class="step place${p.rank}"><div class="star">${p.rank===1?'👑':''}</div><div class="face">${p.avatar}</div><h2>${name(p)}</h2><div class="plinth"><strong>${p.rank===1?'🏆 ':''}${p.rank}위</strong><b><span>0</span>${unit}</b>${mvp(p)?'<small>'+mvp(p)+'</small>':''}</div></div>`:''
 play(null)
 frame('시상식',`<div class="ceremony"><div class="beams"></div><div class="winners">${[rows[1],rows[0],rows[2]].map(block).join('')}</div>
 <section class="honors">${rows.slice(3,10).map(item).join('')}</section></div>`,
 button('all','전체 순위 보기')+button('end','게임 마치기','primary big'))
 const root=$('.ceremony')
 on('#all',()=>pop('<h2>전체 순위</h2><div class="ranklist">'+rows.map(item).join('')+'</div>'+(g.teams.length?'<h2>개인 순위</h2><div class="ranklist">'+g.players.map(item).join('')+'</div>':''),'ranking'))
 on('#end',finish)
 rows.slice(0,3).reverse().forEach((p,i)=>{
   setTimeout(()=>{if(root.isConnected)sound('roll')},i*1650)
   setTimeout(()=>{
     if(!root.isConnected)return
     const el=$('.place'+p.rank)
     el.classList.add('up');count($('span',el),p.score)
     if(p.rank===1){play('victory');sound('win');confetti()}else sound('right')
   },1000+i*1650)
 })
}