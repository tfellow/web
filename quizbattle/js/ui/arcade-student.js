import {arcade,player} from '../api.js'
import {modes,types} from '../data.js'
import {deck,rules,timeLeft} from '../game/arcade.js'
import {app,$,on,button,esc,fmt,connect,toast,confetti,fit} from './shared.js'
import {art,blocks,scenery} from './arcade-art.js'
import {face} from './face.js'
import {ask} from './question.js'
import {sound} from '../audio/engine.js'

export function arcadeStudent({game,me,avatar,personal,home}){
 const {gameId:id,mode}=game,rocket=mode==='arcade-rocket',tower=mode==='arcade-tower'
 const unit=rocket?'연료':tower?'블록':'금화',key='qb_deck:'+id+':'+me.email
 let phase='lobby',clock,next,team,endsAt,progress,cards,bank,minutes,rank,floors={},current
 const prize=()=>rocket?progress.fuel:tower?progress.blocks:progress.gold
 const teamInfo=()=>team?team.avatar+' '+esc(team.name):'팀 배정 중'
 function close(){
   phase='closed';clearInterval(clock);clearTimeout(next)
 }
 function stage(content){
   app.innerHTML=`<div class="arcadeStage ${mode}">${scenery(mode)}<header><b>${modes[mode]}</b>${connect()}</header>
     <section>${content}</section><footer>${face(avatar)} ${esc(me.nickname)}<span>${esc(game.title)}</span></footer></div>`
   if(team)app.firstChild.style.setProperty('--team',team.color)
 }
 function lobby(){
   stage(`<div class="preview">${art(mode,avatar)}</div><h1>${modes[mode]}</h1>
     <p>${minutes?minutes+'분 · ':''}${rules[mode]}</p><h2>${face(avatar)} ${esc(me.nickname)}</h2>
     ${tower?`<b class="myTeam">${teamInfo()}</b>`:''}<p>곧 시작해요</p>${button('exit','대기실 나가기')}`)
   on('#exit',async()=>{await player.leave(id);home()})
 }
 function timeUp(){
   if(['closed','podium','timeup'].includes(phase))return
   clearInterval(clock);clearTimeout(next);phase='timeup';sound('gong')
   stage('<div class="preview">'+art(mode,avatar)+'</div><h1>시간 끝!</h1><p>시상식을 기다려요</p>')
 }
 function finish(end){
   if(end){sessionStorage.removeItem('qb_pin');sessionStorage.removeItem(key)}
   const celebrate=phase!=='podium'&&(rank?.teamRank||rank?.rank)<=3
   close();phase='podium'
   stage(`<div class="portrait">${celebrate?'🏆':face(avatar)}</div><h2>${end?'게임 종료':'시상식'}</h2>
   ${rank?`<h1>${tower?'우리 팀 '+rank.teamRank+'위':rank.rank+'위'}</h1>
   <h2>${tower?'개인 '+rank.rank+'위 · ':''}${fmt(rank.total)}점</h2><p>정답 ${rank.correctCount}개</p>`:'<h1>수고했어요!</h1>'}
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
 }
 async function start(){
   if(phase!=='lobby')return
   phase='loading'
   stage('<h2>게임 준비 중…</h2>')
   try{
     const [questions,mine]=await Promise.all([arcade.questions(id),arcade.mine(id)])
     if(phase!=='loading')return
     progress=mine.progress;endsAt=Math.max(endsAt||0,mine.endsAt||0)
     if(mine.team!=null)team=typeof mine.team==='object'?mine.team:team||{id:mine.team,avatar:'',name:'우리 팀'}
     if(!questions.length)throw Error('게임에 쓸 문제가 없어요')
     bank=new Map(questions.map(q=>[q.id,q]))
     const cached=JSON.parse(sessionStorage.getItem(key)||'null')
     cards=deck([...bank.keys()],cached?.state)
     current=cached?.current
     if(current!=null&&cached.count<progress.correct+progress.wrong){
       if(!progress.last.correct)cards.retry(current)
       current=null
     }
     phase='play';clock=setInterval(tick,200);show()
   }catch(e){
     if(phase!=='loading')throw e
     phase='lobby';stage('<h2>'+esc(e.message)+'</h2>'+button('retry','다시 연결'))
     on('#retry',start)
   }
 }
 function save(){
   sessionStorage.setItem(key,JSON.stringify({state:cards.state,current,count:progress.correct+progress.wrong}))
 }
 function showFloors(){
   const el=$('.level')
   if(!el)return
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
   current??=cards.next();save()
   const q=bank.get(current),view=personal({...q,mixEach:true,points:'standard'},q.id+'|'+cards.state.index)
   const started=Date.now()
   ask(view.q,'',async a=>{
     if(phase!=='play')return
     const form=$('.answering')
     form.inert=true;form.setAttribute('aria-busy','true')
     let r
     try{r=await arcade.answer(id,q.id,view.back(a),Date.now()-started)}
     catch(e){form.inert=false;form.removeAttribute('aria-busy');toast(e.message);return}
     if(phase!=='play')return
     if(r.late||endsAt<=Date.now())return timeUp()
     progress=r.progress
     if(!r.correct)cards.retry(q.id)
     current=null;save();status()
     sound(r.correct?'right':'wrong')
     const effect=document.createElement('section')
     effect.className='payoff'
     effect.setAttribute('role','status')
     if(r.correct){
       const big=rocket?r.reward.boost:tower?r.reward.blocks===2:r.reward.chest!=='small'
       const label=rocket?(big?'부스터!':'연료 충전'):tower?(big?'더블 블록!':'블록 추가'):({small:'보물 상자',big:'대형 상자!',legend:'전설 상자!'})[r.reward.chest]
       const amount=r.reward.fuel??r.reward.gold??r.reward.blocks
       effect.innerHTML=`<div class="payout ${rocket?big?'boost':'liftOff':tower?'drop':'loot'}">${art(mode,avatar,4)}<b>${label}</b><strong>+${amount}</strong></div>`
       if(rocket)$('.cockpit').classList.add(big?'boost':'liftOff')
       else $('.cockpit').classList.add(tower?'drop':'loot')
     }else{
       effect.classList.add('incorrect')
       effect.innerHTML=`<div><b>정답</b><h2>${esc(r.correctText)}</h2><p>${esc(r.explanation)}</p></div>`
     }
     form.append(effect)
     next=setTimeout(show,r.correct?700:1600)
   },true)
   const form=$('.answering')
   form.classList.add('mission',mode)
   if(team)form.style.setProperty('--team',team.color)
   $('header',form).innerHTML=`<div>${connect()} ${modes[mode]}</div><strong id="remaining"></strong><div class="myPrize"></div>`
   const target=rocket||tower?3:5
   $('header',form).insertAdjacentHTML('afterend',`${scenery(mode)}<section class="cockpit">
     ${art(mode,avatar,floors[team?.id]||1)}
     <div class="combo">
       ${tower?`<b class="level"></b><small>${teamInfo()}</small>`:rocket?'<div class="fuelBar"><i></i></div>':`<strong>${progress.streak>=target?'금화 2배!':'보물 상자'}</strong>`}
       <b>${progress.streak}연속 · ${progress.streak>=target?(rocket?'부스터':tower?'블록 2배':'금화 2배'):target+'연속부터 '+(rocket?'부스터':'2배')}</b>
     </div></section><div class="missionLabel">${types[q.type]} · ${progress.correct+progress.wrong+1}번째 도전</div>`)
   status();tick();fit()
   const img=$('img',form)
   if(img)img.onload=()=>fit(form)
 }
 function receive(m){
   if(phase==='closed')return
   if(m.team)team=m.team
   if(m.teams)team=m.teams.find(t=>t.members?.includes(me.uid)||t.id===m.players?.find(p=>p.uid===me.uid)?.team)??team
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
   case 'arcade-end':timeUp();break
   case 'result':rank=m;break
   case 'podium':finish(false);break
   case 'end':finish(true);break
   case 'kicked':home();toast('대기실에서 나왔어요.');break
   }
 }
 return {receive,close}
}
