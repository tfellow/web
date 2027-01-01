import {arcade,player} from '../api.js'
import {modes,types} from '../data.js'
import {deck,rules,timeLeft,fresh} from '../game/arcade.js'
import {app,$,on,button,esc,fmt,connect,toast,confetti,fit} from './shared.js'
import {art,blocks,scenery} from './arcade-art.js'
import {face} from './face.js'
import {ask} from './question.js'
import {movePad} from './island-student.js'
import {rallyStudent} from './rally-student.js'
import {sound} from '../audio/engine.js'

export function arcadeStudent({game,me,avatar,personal,home}){
 const {gameId:id,mode}=game,rocket=mode==='arcade-rocket',tower=mode==='arcade-tower',island=mode==='arcade-island'
 const unit=rocket?'연료':tower?'블록':island?'별':'금화',key='qb_deck:'+id+':'+me.email
 let phase='lobby',clock,next,team,endsAt,progress,cards,bank,minutes,rank,floors={},current
 let map,owners,missed=new Set(),run=0,quick=0,touched=Date.now(),poked=0,helping=false,lastAt=0,rally
 let allTeams=[]
 const teamPlay=()=>tower||island&&!!team
 const prize=()=>rocket?progress.fuel:tower?progress.blocks:island?progress.star:progress.gold
 const teamInfo=()=>team?team.avatar+' '+esc(team.name):'팀 배정 중'
 function close(){
   phase='closed';clearInterval(clock);clearTimeout(next);rally?.close();app.inert=false
   for(const e of touches)removeEventListener(e,touch,true)
 }
 // 30초 동안 손을 안 대면 내 화면에서만 말을 걸어요
 const touches=['pointerdown','keydown','input']
 function touch(){touched=Date.now();poked=0}
 for(const e of touches)addEventListener(e,touch,true)
 // 여러 답이 엇갈려 와도 늦은 것이 새 것을 덮지 않게
 function take(p){if(p&&(p.last?.at||0)>=lastAt){progress={...fresh(),...p,pos:p.pos??progress?.pos};lastAt=p.last?.at||0}}
 function stage(content){
   app.innerHTML=`<div class="arcadeStage ${mode}">${scenery(mode)}<header><b>${modes[mode]}</b>${connect()}</header>
     <section>${content}</section><footer>${face(avatar)} ${esc(me.nickname)}<span>${esc(game.title)}</span></footer></div>`
   if(team)app.firstChild.style.setProperty('--team',team.color)
 }
 function lobby(){
   stage(`<div class="preview">${art(mode,avatar)}</div><h1>${modes[mode]}</h1>
     <p>${minutes?minutes+'분 · ':''}${rules[mode]}</p><h2>${face(avatar)} ${esc(me.nickname)}</h2>
     ${teamPlay()?`<b class="myTeam">${teamInfo()}</b>`:''}<p>곧 시작해요</p>${button('exit','대기실 나가기')}`)
   on('#exit',async()=>{await player.leave(id);home()})
 }
 function timeUp(){
   if(['closed','podium','timeup'].includes(phase))return
   clearInterval(clock);clearTimeout(next);rally?.close();phase='timeup';sound('gong')
   stage('<div class="preview">'+art(mode,avatar)+'</div><h1>시간 끝!</h1><p>시상식을 기다려요</p>')
 }
 function finish(end){
   if(end){sessionStorage.removeItem('qb_pin');sessionStorage.removeItem(key)}
   const celebrate=phase!=='podium'&&(rank?.teamRank||rank?.rank)<=3
   close();phase='podium'
   stage(`<div class="portrait">${celebrate?'🏆':face(avatar)}</div><h2>${end?'게임 종료':'시상식'}</h2>
   ${rank?`<h1>${rank.teamRank?'우리 팀 '+rank.teamRank+'위':rank.rank+'위'}</h1>
   <h2>${rank.teamRank?'개인 '+rank.rank+'위 · ':''}${fmt(rank.total)}점</h2><p>정답 ${rank.correctCount}개</p>`:'<h1>수고했어요!</h1>'}
   ${button('back','처음으로','primary big')}`)
   if(celebrate){confetti();sound('win')}
   on('#back',home)
 }
 function tick(){
   if(endsAt<=Date.now()){timeUp();return}
   const el=$('#remaining')
   if(el){
     const text=timeLeft(endsAt)
     if(el.textContent!==text)el.textContent=text
     el.classList.toggle('urgent',endsAt-Date.now()<=30000)
   }
   // 첫 30초, 그다음부터는 45초마다 (손을 대면 처음부터 다시 세요)
   if(!rally?.active()&&Date.now()-touched>30000+poked*45000)buddy(pokes[poked++%pokes.length])
 }
 async function start(){
   if(phase!=='lobby')return
   phase='loading'
   stage('<h2>게임 준비 중…</h2>')
   try{
     const [questions,mine]=await Promise.all([arcade.questions(id),arcade.mine(id)])
     if(phase!=='loading')return
     progress={...fresh(),...mine.progress};endsAt=Math.max(endsAt||0,mine.endsAt||0)
     if(mine.team!=null)team=typeof mine.team==='object'?mine.team:team||{id:mine.team,avatar:'',name:'우리 팀'}
     if(!questions.length)throw Error('게임에 쓸 문제가 없어요')
     bank=new Map(questions.map(q=>[q.id,q]));map=mine.map||null;lastAt=progress.last?.at||0
     rally??=rallyStudent({me,avatar,personal,ask,bank,missed:()=>{const l=[...missed],a=l.length?l:[...bank.keys()];return a[Math.floor(Math.random()*a.length)]},
       answer:async(rid,qid,value)=>{const r=await arcade.rallyAnswer(id,rid,qid,value);if(r.progress){take(r.progress);if(r.correct)missed.delete(qid);status()}return r},
       role:async(rid,role)=>{const r=await arcade.rallyRole(id,rid,role);if(r.progress){take(r.progress);status()}return r},
       onState(open){app.inert=open;touched=Date.now()}})
     const cached=JSON.parse(sessionStorage.getItem(key)||'null')
     cards=deck([...bank.keys()],cached?.state)
     current=cached?.current
     missed=new Set((cached?.missed||[]).filter(q=>bank.has(q)))
     if(current!=null&&cached.count<progress.correct+progress.wrong){
       if(!progress.last.correct)cards.retry(current)
       current=null
     }
     phase='play';clock=setInterval(tick,200);touched=Date.now();show()
     if(mine.rally?.id&&mine.rally.endsAt>Date.now()&&progress.rally!==mine.rally.id)rally.receive({...mine.rally,step:'notice'})
   }catch(e){
     if(phase!=='loading')throw e
     phase='lobby';stage('<h2>'+esc(e.message)+'</h2>'+button('retry','다시 연결'))
     on('#retry',start)
   }
 }
 function save(){
   sessionStorage.setItem(key,JSON.stringify({state:cards.state,current,missed:[...missed],count:progress.correct+progress.wrong}))
 }
 function showFloors(){
   const el=$('.level')
   if(!el)return
   if(island){el.textContent='우리 팀 '+fmt(floors[team?.id]||0)+'칸';return}
   const h=floors[team?.id]||0,stack=$('.cockpit .brickwork')
   el.textContent='우리 팀 '+fmt(h)+'층'
   const n=Math.min(h,6)
   if(stack.childElementCount!==n)stack.innerHTML=blocks(n)
   stack.style.height=(10+11*n)+'%'
 }
 function status(){
   const el=$('.myPrize')
   if(!el)return
   el.innerHTML=`<strong>${unit} ${fmt(prize())}</strong><b>${fmt(progress.score)}점</b>`
   const meter=$('.fuelBar i')
   if(meter)meter.style.width=100*progress.fuel/(progress.fuel+6)+'%'
   showFloors()
 }
 function show(){
   if(phase!=='play')return
   if(endsAt<=Date.now())return timeUp()
   const again=helping
   current??=cards.next();helping=false;save()
   const q=bank.get(current),view=personal({...q,mixEach:true,points:'standard'},q.id+'|'+cards.state.index+(again?'|again':''))
   const started=Date.now()
   ask(view.q,'',async a=>{
     if(phase!=='play')return
     const form=$('.answering'),ms=Date.now()-started
     form.inert=true;form.setAttribute('aria-busy','true')
     let r
     try{r=await arcade.answer(id,q.id,view.back(a),ms)}
     catch(e){form.inert=false;form.removeAttribute('aria-busy');toast(e.message);return}
     if(phase!=='play')return
     if(r.late||endsAt<=Date.now())return timeUp()
     take(r.progress)
     let wait=700
     if(r.correct){missed.delete(q.id);run=quick=0;current=null}
     else{
       // 두 번 이어서 틀리면 같은 문제를 도움과 함께 바로 다시. 읽지 않고 빠르게 찍으면 기다리는 시간이 길어져요.
       missed.add(q.id);run++;quick=ms<2500?quick+1:0
       wait=quick>=3?7000:quick===2?4000:2200
       if(run===2&&!again)helping=true
       else{if(run>=2)run=0;cards.retry(q.id);current=null}
     }
     save();status()
     sound(r.correct?'right':'wrong')
     const effect=document.createElement('section')
     effect.className='payoff'
     effect.setAttribute('role','status')
     if(r.correct&&island&&map&&progress.moves){form.append(effect);stroll(effect,r.reward);return}
     if(r.correct){
       const big=rocket?r.reward.boost:tower?r.reward.blocks===2:r.reward.chest!=='small'
       const label=rocket?(big?'부스터!':'연료 충전'):tower?(big?'더블 블록!':'블록 추가'):({small:'보물 상자',big:'대형 상자!',legend:'전설 상자!'})[r.reward.chest]
       const amount=r.reward.fuel??r.reward.gold??r.reward.blocks
       effect.innerHTML=`<div class="payout ${rocket?big?'boost':'liftOff':tower?'drop':'loot'}">${art(mode,avatar,4)}<b>${label}</b><strong>+${amount}</strong></div>`
       if(rocket)$('.cockpit').classList.add(big?'boost':'liftOff')
       else $('.cockpit').classList.add(tower?'drop':'loot')
     }else{
       effect.classList.add('incorrect')
       effect.innerHTML=`<div><b>정답</b><h2>${esc(r.correctText)}</h2><p>${esc(r.explanation)}</p>${helping?'<p class="again">💡 도움을 받아 한 번 더!</p>':wait>2200?'<p class="again">🐢 천천히 읽어 봐요</p>':''}<i class="waiting" style="--wait:${wait}ms"></i></div>`
     }
     form.append(effect)
     next=setTimeout(show,wait)
   },true)
   const form=$('.answering')
   form.classList.add('mission',mode)
   if(team)form.style.setProperty('--team',team.color)
   $('header',form).innerHTML=`<div>${connect()} ${modes[mode]}</div><strong id="remaining"></strong><div class="myPrize"></div>`
   const target=rocket||tower||island?3:5
   $('header',form).insertAdjacentHTML('afterend',`${scenery(mode)}<section class="cockpit">
     ${art(mode,avatar,floors[team?.id]||1)}
     <div class="combo">
       ${tower||island&&team?`<b class="level"></b><small>${teamInfo()}</small>`:rocket?'<div class="fuelBar"><i></i></div>':island?`<strong>${progress.spark>0?'🔥 불꽃 '+progress.spark+'개':'등불을 켜요'}</strong>`:`<strong>${progress.streak>=target?'금화 2배!':'보물 상자'}</strong>`}
       <b>${progress.streak}연속 · ${progress.streak>=target?(rocket?'부스터':tower?'블록 2배':island?'두 칸 이동':'금화 2배'):target+'연속부터 '+(rocket?'부스터':island?'두 칸':'2배')}</b>
     </div></section><div class="missionLabel">${types[q.type]} · ${progress.correct+progress.wrong+1}번째 도전</div>`)
   status();tick();fit()
   const img=$('img',form)
   if(img)img.onload=()=>fit(form)
   if(again)giveHelp(q,view)
   // 30초 말 걸기와 선생님 응원에서 쓰는 도움
   helpNow=()=>giveHelp(q,view)
 }
 let helpNow
 // 맞힌 뒤: 옆 칸을 골라 불을 켜요
 function stroll(box,reward){
   box.classList.add('strolling')
   const pad=movePad({progress,map,owners,team,teams:allTeams,avatar,seconds:4,done:async path=>{
     if(phase!=='play')return
     try{const r=await arcade.walk(id,path);if(r.late)return timeUp();take(r.progress);status();sound(path.length>1||r.reward.cells?.length>path.length?'splash':'lamp')}
     catch(e){toast(e.message)}
     if(phase==='play')next=setTimeout(show,350)
   }})
   if(reward?.mend)pad.insertAdjacentHTML('afterbegin','<p class="mend">✨ 다시 도전해서 맞혔어요! 별 +1</p>')
   box.append(pad)
 }
 // 내 캐릭터가 말을 걸어요 (나만 보여요)
 const pokes=['천천히 생각해도 괜찮아요. 도움이 필요하면 눌러요!','같이 한 문제만 풀어 볼까요? 도움을 줄게요!','나 여기서 기다리고 있어요. 한 칸만 더 가요!']
 function buddy(text){
   const form=$('.answering')
   if(!form||$('.payoff',form))return
   $('.buddy')?.remove()
   const can=bank.get(current)?.type!=='truefalse'
   form.insertAdjacentHTML('beforeend',`<aside class="buddy" role="status"><span>${face(avatar)}</span><p>${esc(text)}</p>${can?button('helpMe','💡 도움 받기','accent'):button('helpMe','알겠어요','accent')}</aside>`)
   navigator.vibrate?.(80);sound('join')
   on('#helpMe',()=>{$('.buddy')?.remove();if(can)helpNow?.()})
 }
 async function giveHelp(q,view){
   let h
   try{h=await arcade.help(id,q.id)}catch(e){toast(e.message);return}
   if(phase!=='play'||current!==q.id||h.none)return
   const form=$('.answering'),note=t=>{$('.missionLabel',form).innerHTML='💡 '+esc(t)}
   if(h.drop){
     form.querySelectorAll('[data-answer]').forEach((b,i)=>{if(h.drop.includes(view.back(i))){b.disabled=true;b.classList.add('dropped')}})
     note('보기를 줄였어요. 남은 것 가운데 골라요.')
   }else if(h.len)note(`첫 글자는 ${h.first}, 모두 ${h.len}글자예요.`)
   else if(h.first)note(`맨 앞은 “${h.first}”예요.`)
   else if(h.lo!=null)note(`${h.lo}에서 ${h.hi} 사이예요.`)
 }
 function receive(m){
   if(phase==='closed')return
   if(m.team)team=m.team
   if(m.teams||m.sides)allTeams=m.teams||m.sides
   if(m.teams)team=m.teams.find(t=>t.members?.includes(me.uid)||t.id===m.players?.find(p=>p.uid===me.uid)?.team)??team
   if(m.owners)owners=m.owners
   if(m.floors){floors=m.floors;showFloors()}
   if(m.result)rank=m.result
   switch(m.type){
   case 'lobby':case 'arcade-lobby':case 'assignment':
     minutes=m.minutes||minutes
     if(phase==='lobby')lobby()
     break
   case 'arcade-play':case 'arcade-time':
     if(m.endsAt)endsAt=Math.max(endsAt||0,m.endsAt)
     if(m.type==='arcade-play')start()
     else if(phase==='play')tick()
     break
   case 'arcade-rally':
     if(map&&m.round!=null)map={...map,round:m.round,plus:m.plus||0}
     if(phase==='play'&&m.step!=='stars')rally?.receive(m)
     break
   case 'nudge':if(phase==='play'&&!rally?.active())buddy('선생님이 응원을 보냈어요! 한 문제만 풀어 볼까요?');break
   case 'arcade-end':timeUp();break
   case 'result':rank=m;break
   case 'podium':finish(false);break
   case 'end':finish(true);break
   case 'kicked':home();toast('대기실에서 나왔어요.');break
   }
 }
 return {receive,close}
}
