// 깜짝 미션 진행 (교사 화면). 언제 무엇을 할지는 game/rally.js, 칠판 그림은 rally-board.js
import {arcade,host,isMock} from '../api.js'
import {uid,shuffle} from '../data.js'
import {kinds,NOTICE,RESULT,CHOOSE,PERFORM,plan,nextKind,hardest,claim,draw,poses,orders} from '../game/rally.js'
import {correctText,publicQuestion} from '../game/judge.js'
import {$,on,esc,pop,toast,sim,button} from './shared.js'
import {face} from './face.js'
import * as audio from '../audio/engine.js'
import {mountRally} from './rally-board.js'

const REST=60000            // 이만큼 아무 답이 없으면 '쉬는 중'으로 세요
const NEED={truth:35,board:40,recall:40,pick:75} // 남은 시간이 이보다 짧으면 시작하지 않아요 (초)
export function rallyHost({g,save,reshuffle}){
 const arena=$('.arena'),scene=mountRally(arena),seen=new Map(g.players.map(p=>[p.uid,Date.now()])),timers=new Set()
 let r=null,closed=false,starsAt=Date.now()+120000,opening=false
 const level=()=>g.settings.rally||'off'
 g.startedAt??=Date.now();g.rallyTimes??={};g.rallyUsed??=[];g.rallyCount??=0
 g.rallyPlan??=plan(g.settings.minutes,level()).map(s=>g.startedAt+s*1000)
 const after=(ms,fn)=>{const t=setTimeout(()=>{timers.delete(t);if(!closed)Promise.resolve(fn()).catch(fail)},ms);timers.add(t);return t}
 const stopTimers=()=>{timers.forEach(clearTimeout);timers.clear()}
 const cast=msg=>host.broadcast(g.gameId,{type:'arcade-rally',...msg})
 const left=()=>(g.endsAt-Date.now())/1000
 // 미션이 잘못되면 조용히 접고 게임은 계속해요
 function fail(e){console.warn(e);if(!closed){toast('미션을 이어 가지 못했어요. 게임은 계속돼요.');finish()}}
 function show(step,more={}){Object.assign(r,more,{step});scene.show(r);if(step==='perform')on('#next',()=>finish())}

 async function fire(now=false){
   if(r||opening||closed)return
   const kind=isMock&&window.__kind||[nextKind(g),nextKind(g),nextKind(g)].find(k=>NEED[k]<=left())
   if(!kind)return now&&toast('남은 시간이 짧아서 미션을 할 수 없어요.')
   opening=true
   try{
     const misses=await arcade.misses(g.gameId).catch(()=>({}))
     const q=hardest(g.questions,kind==='truth'?{}:misses,g.rallyUsed)
     g.rallyUsed.push(q.id);if(g.rallyUsed.length>=g.questions.length)g.rallyUsed=[q.id]
     const k=kinds[kind],id=uid(),extra=kind==='truth'?{...claim(q,g.questions),pose:shuffle(poses)[0]}:{}
     const t=await arcade.rally(g.gameId,{id,kind,qid:q.id,truth:extra.truth??null,pose:extra.pose??null,picks:null,order:null,sec:NOTICE+k.sec})
     if(closed)return
     r={id,kind,...k,q:publicQuestion(q,q.items&&shuffle(q.items)),...extra, // 칠판에는 정답 표시와 정답 순서가 없는 문제만
       startsAt:t.startedAt+NOTICE*1000,endsAt:t.endsAt,total:g.players.length,joined:0,hits:0,answer:q.items?q.items.join(' '):correctText(q), // 소리 내어 읽기 좋게
       pool:g.players.map(({uid,nickname,avatar,team})=>({uid,nickname,avatar,team})),answers:new Map(),picks:[]}
     g.rallyCount++;g.rallyOpen=id;save()
     await cast({step:'notice',id,kind,qid:q.id,pose:r.pose,startedAt:t.startedAt,endsAt:t.endsAt})
     audio.sound('siren');show('notice')
     after(Math.max(0,r.startsAt-Date.now()),()=>{audio.play('rally');show('go');sim({action:'rally',id,sec:k.sec})
       r.closing=after(Math.max(0,r.endsAt-Date.now()+700),close)})
   }catch(e){r=null;fail(e)}finally{opening=false}
 }
 // 접수 끝
 async function close(){
   if(!r||r.step!=='go')return
   r.rate=Math.round(100*r.hits/(r.joined||1));r.rich=r.kind!=='recall'&&r.joined>=r.total/2&&r.rate>=70
   if(r.kind!=='pick'){audio.play(null);audio.sound('gong');show('result');after(RESULT*1000,finish);return}
   const here=g.players.filter(p=>r.answers.has(p.uid))           // 답한 학생 가운데서 (없으면 모두)
   const chosen=draw(here.length?here:g.players,g.teams,g.rallyTimes)
   for(const p of chosen)g.rallyTimes[p.uid]=(g.rallyTimes[p.uid]||0)+1
   r.picks=chosen.map(({uid,nickname,avatar,team})=>({uid,nickname,avatar,team}));r.order=shuffle(orders)[0];save()
   audio.play(null);audio.sound('roll');show('roulette')
   await arcade.rally(g.gameId,{picks:r.picks.map(p=>p.uid),order:r.order})
   after(3600,async()=>{
     audio.sound('pick');show('role',{endsAt:Date.now()+CHOOSE*1000})
     await cast({step:'picked',id:r.id,kind:r.kind,picks:r.picks,endsAt:r.endsAt})
     sim({action:'role',id:r.id,uids:r.picks.map(p=>p.uid)})
     r.roles=new Map();after(CHOOSE*1000,perform)
   })
 }
 async function perform(){
   if(!r||r.step!=='role')return
   stopTimers();audio.sound('win');show('perform',{endsAt:Date.now()+PERFORM*1000})
   after(PERFORM*1000,finish)
   await cast({step:'perform',id:r.id,kind:r.kind,picks:r.picks,order:r.order,answer:r.answer})
 }
 async function finish(){
   if(!r)return
   const done=r;r=null;g.rallyOpen=null;stopTimers();scene.close()
   if(closed)return
   audio.play(g.mode)
   const msg={step:'done',id:done.id,kind:done.kind,answer:done.answer,rate:done.rate,rich:!!done.rich}
   // 별 자리를 못 바꿔도 학생 화면은 꼭 풀어 줘요
   try{await stars(done.rich?1:0,msg)}catch(e){console.warn(e);await cast({...msg,rich:false}).catch(()=>{})}
 }
 // 별 자리 바꾸기 (반딧불 섬). 미션이 끝날 때마다, 미션을 끄면 2분마다
 async function stars(plus,msg={step:'stars'}){
   starsAt=Date.now()+120000
   const round=(g.map?.round||0)+1
   await arcade.rally(g.gameId,{id:null,kind:null,picks:null,round,plus})
   if(g.map)Object.assign(g.map,{round,plus})
   save();await cast({...msg,round,plus});if(!closed)reshuffle?.()
 }
 function tick(){
   if(closed)return
   const now=Date.now()
   if(!r&&!opening){
     if(g.rallyPlan.length&&now>=g.rallyPlan[0]){g.rallyPlan.shift();save();fire().catch(fail)}
     else if(g.map&&now>=starsAt&&!(g.rallyPlan[0]-now<60000))stars(0).catch(e=>console.warn(e))
   }
   lively()
 }
 function progress(p){
   seen.set(p.uid,Date.now())
   if(!r)return
   const {rally,last,role}=p.progress
   if(rally===r.id&&!r.answers.has(p.uid)&&r.step==='go'){
     r.answers.set(p.uid,!!(last?.rally&&last.correct));r.joined=r.answers.size;r.hits=[...r.answers.values()].filter(Boolean).length
     audio.sound('lamp');scene.count(r.joined,r.total)
     if(r.joined>=r.total){clearTimeout(r.closing);timers.delete(r.closing);r.closing=after(900,close)} // 모두 답했으면 바로
   }
   if(r.step==='role'&&role?.id===r.id&&r.roles){
     r.roles.set(p.uid,role.role)
     if(role.role==='open'||r.roles.size>=r.picks.length)after(500,perform)
   }
 }
 const resting=()=>g.players.filter(p=>Date.now()-(seen.get(p.uid)??Date.now())>REST)
 function lively(){
   const el=$('#lively');if(!el)return
   const n=g.players.length-resting().length,text=`🏮 ${n} / ${g.players.length}`
   if(el.textContent!==text)el.textContent=text
   el.classList.toggle('all',n===g.players.length)
 }
 // 쉬는 학생에게 응원 보내기. 이름은 선생님이 누를 때만 보여요.
 function cheer(){
   const list=resting()
   const d=pop(`<h2>지금 함께 움직이는 학생</h2><p><b>${g.players.length-list.length}명</b>이 1분 안에 문제를 풀었어요. ${list.length?`<b>${list.length}명</b>은 잠시 멈춰 있어요.`:'모두 열심히 하고 있어요!'}</p>
   ${list.length?`<div class="row">${button('cheerAll','💌 멈춘 친구들에게 응원 보내기','primary big')}${button('cheerWho','닉네임 보기')}</div><p id="cheerNames" hidden>${list.map(p=>face(p.avatar)+' '+esc(p.nickname)).join(' · ')}</p><p>학생 기기에만 "천천히 해도 괜찮아요"라는 말과 도움 단추가 나와요.</p>`:''}`,'cheer')
   on('#cheerAll',async()=>{d.close();await host.whisper(g.gameId,list.map(p=>p.email),{type:'nudge'});toast(list.length+'명에게 응원을 보냈어요.')})
   on('#cheerWho',()=>{$('#cheerNames').hidden=!$('#cheerNames').hidden})
 }
 on('#rallyNow',()=>fire(true).catch(fail));on('#lively',cheer)
 if(g.rallyOpen){const id=g.rallyOpen;g.rallyOpen=null;stars(0,{step:'done',id}).catch(()=>{})} // 미션 중에 새로고침했으면 접어요
 return {tick,progress,join:p=>seen.set(p.uid,Date.now()),get busy(){return !!r},stop(){closed=true;stopTimers();scene.close()}}
}
