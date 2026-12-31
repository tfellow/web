import * as api from './api.js'
import * as audio from './audio/engine.js'
import {avatars} from './data.js'
import {face} from './ui/face.js'
import {app,$,$$,esc,login,logout,logo,brand,connect,on,each,fmt,pop,toast,count,confetti,button,tick,sim,showClues} from './ui/shared.js'
import {opened} from './game/hint.js'
import {ask} from './ui/question.js'
import {arcadeStudent} from './ui/arcade-student.js'
const {player}=api
const me=await login(false)
// MY Planet에서 만든 내 캐릭터로, 없으면 기본 교복 아바타로 참여해요. 동물을 골랐거나 서버에 물어보지 못했으면 동물이에요
// 인터넷이 느려도 2초 넘게 기다리지 않아요
const got=me&&window.mvFace?await Promise.race([Promise.resolve(player.look?.()).then(o=>o||{},()=>null),new Promise(r=>setTimeout(r,2000))]):null
const made=got?window.mvFace.code(got):'',mine=made||(got?window.mvFace.basic:'')
let avatar=(sessionStorage.qb_avatar?.startsWith('pl:')?'':sessionStorage.qb_avatar)||mine||avatars[(me?.studentNum||1)-1]||avatars[0],game,off,team,last,clock,poll,sfx=sessionStorage.qb_fx==='1',current
audio.configure({music:false,sfx})
let joining,asked,session
const pin=new URLSearchParams(location.search).get('pin')||sessionStorage.qb_pin
if(me){history.replaceState({},'',location.pathname);if(pin)await join(pin);else home()}
function home(){
 session?.close();session=null
 clearInterval(clock);clearInterval(poll);off?.();game=team=last=null;sessionStorage.removeItem('qb_pin')
 app.innerHTML=`<section class="home stack"><header>${logo}${connect()}${button('fx',sfx?'🔊':'🔇','flat')}</header>
 <section class="card profile spread"><button id="avatar" aria-label="아바타 바꾸기">${face(avatar)}</button><div class="grow"><h2>${esc(me.nickname)}</h2><p>${esc(me.name)} · ${me.grade}학년 ${me.classNum}반 ${me.studentNum}번</p></div>${button('out','나가기','flat')}</section>
 <nav class="row">${button('live','퀴즈 배틀','grow accent')}${button('hw','과제','grow')}</nav>
 <div id="area" class="stack"><div id="games" class="stack"></div><form class="card stack"><label>게임 PIN<input inputmode="numeric" pattern="[0-9]{6}" placeholder="숫자 6자리" maxlength="6" required></label><button class="primary big">참여하기</button></form></div>
 <footer>${brand}<a href="guide.html">사용 방법 ↗</a>${api.isMock?button('net','연결 테스트','flat'):''}</footer></section>`
 on('#fx',e=>{sfx=!sfx;sessionStorage.qb_fx=+sfx;e.target.textContent=sfx?'🔊':'🔇';audio.configure({sfx});audio.sound('join')})
 on('#net',()=>sim({action:'network'}));on('#out',logout)
 on('#avatar',()=>{
   const list=[...(mine?[mine]:[]),...avatars]
   const d=pop(`<h2>아바타 선택</h2>${made?'':'<a class="planet" href="../planet/">🪐 MY Planet에서 내 캐릭터 만들기</a>'}<div class="avatars">`+list.map(a=>`<button class="${a===mine?'mine':''}">${face(a)}${a===mine?`<b>${made?'내 캐릭터':'기본 교복'}</b>`:''}</button>`).join('')+'</div>')
   each('.avatars button',(b,i)=>{avatar=list[i];if(avatar===mine)sessionStorage.removeItem('qb_avatar');else sessionStorage.qb_avatar=avatar;$('#avatar').innerHTML=face(avatar);d.close()})
 })
 on('#live',home)
 on('#hw',async()=>{
   clearInterval(poll);$('#live').classList.remove('accent');$('#hw').classList.add('accent')
   $('#area').innerHTML=''
   const {studentWork}=await import('./ui/homework.js')
   studentWork(home)
 })
 on('form',e=>{e.preventDefault();join($('input').value)},'submit')
 async function check(){
   const list=await player.openGames()
   if(!$('#games'))return
   $('#games').innerHTML=list.map(g=>`<section class="card stack center"><span class="eyebrow">지금 열린 게임</span><h2>${esc(g.title)}</h2><button class="primary big">참여하기</button></section>`).join('')
   each('#games button',(_,i)=>join(list[i].pin))
 }
 check();poll=setInterval(check,2400)
}
async function join(pin){
 if(joining)return
 joining=true
 try{
   game=await player.join(pin,{avatar});sessionStorage.qb_pin=pin;clearInterval(poll)
   if(game.mode?.startsWith('arcade-'))session=arcadeStudent({game,me,avatar,personal,home})
   receive(game.state)
   off=await player.subscribe(game.gameId,receive)
 }catch(e){home();toast(e.message)}
 finally{joining=false}
}
function stage(html,theme=''){
 app.innerHTML=`<div class="stage ${theme}"><header>${brand}${connect()}</header><section>${html}</section><footer>${face(avatar)} ${esc(me.nickname)} <span>${team?team.avatar+' '+esc(team.name):esc(game.title)}</span></footer></div>`
 if(team&&!theme)$('.stage').style.background=`linear-gradient(transparent,${team.color}70)`
}
function hearts(){return last?.hearts!=null?(last.hearts?'❤️'.repeat(last.hearts):'관전'):''}
function receive(m){
 if(!m)return
 if(session)return session.receive(m)
 if(m.type==='assignment'){team=m.team;return}
 clearInterval(clock);current=m
 if(m.team)team=m.team
 if(m.result)last=m.result
 switch(m.type){
 case 'lobby':{
   const p=m.players?.find(p=>p.uid===me.uid)
   team=m.teams?.find(t=>t.id===p?.team)
   stage(`<div class="portrait">${face(avatar)}</div><h1>${esc(me.nickname)}</h1><h2>${team?team.avatar+' '+esc(team.name):'곧 시작해요'}</h2><p>${esc(game.title)}${team?' · 곧 시작해요':''}</p>${button('exit','대기실 나가기')}`)
   on('#exit',async()=>{await player.leave(game.gameId);home()});break
 }
 case 'countdown':case 'discuss':
   stage(`<div class="portrait">${team?.avatar||face(avatar)}</div><h2>${m.qIndex+1} / ${m.total}</h2><h1>${m.type==='discuss'?'팀과 상의해요':'준비하세요!'}</h1><p>${hearts()}</p>`);break
 case 'question':{
   if(m.submitted){waiting();break}
   const key=game.gameId+':'+m.qIndex
   if(asked!==key||!$('.answering')){
    asked=key
    const view=personal(m.q,m.qIndex)
    ask(view.q,`${m.qIndex+1}번 ${hearts()}`,async answer=>{
     const r=await player.answer(game.gameId,m.qIndex,view.back(answer))
     if(current?.type!=='question'||current.qIndex!==m.qIndex)return
     if(r.late)stage('<h1>시간이 끝났어요</h1>')
     else{audio.sound('submit');waiting()}
    })
   }
   const update=()=>{const el=$('#timer');if(!el)return
     if(m.q.clues)showClues(m.q,opened(m.q,m.q.timeLimit*1000-(m.endsAt-Date.now())))
     if(!tick(el,m.endsAt-Date.now(),m.q.timeLimit)){clearInterval(clock);stage('<h1>채점 중이에요</h1>')}
   }
   clock=setInterval(update,130);update();break
 }
 case 'paused':stage('<h1>잠시 멈췄어요</h1>');break
 case 'reveal':if(last?.qIndex===m.qIndex)result(last);else stage('<h1>결과 확인 중…</h1>');break
 case 'result':last=m;team=m.team||team;result(m);break
 case 'leaderboard':if(last)result(last,true);else stage('<h1>다음 문제를 기다려요</h1>');break
 case 'podium':finish(false);break
 case 'end':finish(true);break
 case 'kicked':home();toast('대기실에서 나왔어요.');break
 }
}
// 옆 친구 화면을 보고 따라 하지 못하게: 학생마다(이름·게임·문제로 정해지는) 다른 순서로 보기를 보여 주고, 답은 원래 번호로 바꿔 보내요.
function personal(q,i){
 const same={q,back:a=>a}
 if(!q.mixEach)return same
 let h=2166136261
 for(const c of me.email+'|'+game.gameId+'|'+i){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 const rnd=()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}
 const mix=list=>{for(let k=list.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[list[k],list[j]]=[list[j],list[k]]}return list}
 if(q.options&&q.type!=='truefalse'){const order=mix(q.options.map((_,k)=>k));return {q:{...q,options:order.map(k=>q.options[k])},back:a=>Number.isInteger(a)?order[a]:a}}
 return same
}
function waiting(){clearInterval(clock);stage(`<div class="portrait">${face(avatar)}</div><h1>답했어요!</h1><h2>다른 친구를 기다려요</h2>`)}
function result(r,silent=false){
 const poll=r.correct===null
 if(!poll&&!silent)audio.sound(r.correct?'right':'wrong')
 stage(`<div class="portrait">${r.correct?'🎉':face(avatar)}</div><h1>${poll?'참여 완료':r.correct?'정답이에요!':'아쉬워요'}</h1>
 ${!r.correct&&!poll?`<h2>정답 · ${esc(r.correctText)}</h2>`:''}
 <h1>+<span id="pts">0</span>점</h1><h2>${r.rank}위 · ${fmt(r.total)}점</h2>
 <p>${r.rank>1?'앞사람과 '+fmt(r.gap)+'점':'현재 선두예요'} ${r.streak>1?'🔥 '+r.streak+'연속':''}</p>
 <b>${hearts()} ${team?'팀 기여 +'+fmt(r.contribution)+'점':''}</b>`,poll?'':r.correct?'yes':'no')
 count($('#pts'),r.points)
}
function finish(end){
 sessionStorage.removeItem('qb_pin')
 const rank=last?.teamRank||last?.rank,win=rank<=3&&last?.hearts!==0
 stage(`<div class="portrait">${win?'🏆':face(avatar)}</div><h2>${end?'게임 종료':'시상식'}</h2>
 <h1>${last?.teamRank?'우리 팀 ':''}${rank?rank+'위':'수고했어요!'}</h1>
 <h2>${fmt(last?.total)}점 · 정답 ${last?.correctCount||0}개</h2>
 <p>${hearts()} ${last?.teamRank?'개인 '+last.rank+'위':''}</p>${button('back','처음으로','primary big')}`)
 if(win){confetti();audio.sound('win')}
 on('#back',home)
}