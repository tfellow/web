import {rules,fresh,timeLeft} from '../game/arcade.js'
import {standings,arcadeReport} from '../game/arcade-report.js'
import {mountBoard,art} from './arcade-board.js'
import {arcade,host,isMock,getSet} from '../api.js'
import {shuffle,colors,modes,types,okTime} from '../data.js'
import {round} from '../game/round.js'
import {track} from '../game/modes/rocket.js'
import {correctText,publicQuestion} from '../game/judge.js'
import {buildReport,answerLabel} from '../game/report.js'
import {asQuiz,opened,seen} from '../game/hint.js'
import * as audio from '../audio/engine.js'
import {face} from './face.js'
import {nickBox,app,$,$$,on,each,button as btn,esc,fmt,toast,pop,fit,connect,sim,timer,tick,tiles,picture,logo,count,clueBox,showClues,secs,whoBox,whoText,whoPick,onWho} from './shared.js'
import {defaults,settings,persist} from './settings.js'
import {levels} from '../game/rally.js'
import {size as isleSize,lights} from '../game/island.js'
import {rallyHost} from './rally-host.js'
import {qr} from './qr.js'
import {podium} from './podium.js'
let g,page,off,clock,nextTimer,busy=false,lobbyTimer,queue=Promise.resolve()
const isGame=()=>!!rules[g.mode]
let redraw,teamTimer,rally,newcomer=false
const isle=()=>g.mode==='arcade-island'
const teamList=()=>g.teams.map(t=>({...t,members:g.players.filter(p=>p.team===t.id).map(p=>p.uid)}))
const save=()=>sessionStorage.setItem('qb_host',JSON.stringify(g))
// 순위에는 선생님이 고른 이름(학번·실명·닉네임)이 나와요. 대기실과 학생 기기로 보내는 이름은 늘 닉네임이에요. (팀에는 email 이 없어요)
const nick=p=>esc(p.email?p.nickname||'학생':p.name)
const name=p=>p.email?esc(whoText(p,g.settings)):esc(p.name)
const named=()=>onWho(g.settings,()=>g.players,()=>{persist(g.settings);save()})
const teamOf=p=>g.teams.find(t=>t.id===p.team)
const broadcast=msg=>host.broadcast(g.gameId,msg)
const visible=()=>g.teams.length?g.teams:g.mode==='survival'?g.players.filter(p=>p.hearts):g.players
const top=n=>visible().slice(0,n).map(p=>({name:nick(p),avatar:p.avatar,score:Math.round(p.score),rank:p.rank}))
const clear=()=>{clearInterval(clock);clearTimeout(nextTimer);clearTimeout(lobbyTimer);clearTimeout(teamTimer);teamTimer=null;rally?.stop();rally=null}
const last=()=>g.i+1>=g.questions.length||g.winner!=null
async function guard(fn){
 if(busy)return
 busy=true
 try{await fn()}finally{busy=false}
}
export async function start(id,navigate=page){
 page=navigate
 const set=await getSet(id)
 if(!set?.questions.length)return toast('먼저 문항을 추가하세요.')
 const s=defaults(),limits=new Set(set.questions.map(q=>q.timeLimit))
 const options=(list,current)=>list.map(n=>`<option ${n===current?'selected':''}>${n}</option>`).join('')
 const d=pop(`<h2>${esc(set.title)} · ${set.questions.length}문항</h2>
 <header><h3>실시간 퀴즈 · 선생님이 한 문제씩 진행</h3><div>문항당 시간 ${secs('limit',limits.size===1?[...limits][0]:'','placeholder="세트대로"')} 초　팀 수 <select id="teams">${options([2,3,4,5,6],s.teamCount)}</select></div></header>
 <div class="modegrid liveModes"><button data-mode="classic"><span>⚡</span>클래식<p>정확하고 빠르게 개인 점수를 모아요.</p></button>
 <button data-mode="team"><span>🤝</span>팀 대결<p>팀원 평균 점수로 겨뤄요.</p></button></div>
 <h3>게임 모드 · 학생이 각자 풀어요</h3>
 <div class="modegrid games">${Object.keys(rules).map(k=>`<button class="${k}" data-mode="${k}">${art(k)}<h3>${modes[k]}</h3><p>${rules[k]}</p></button>`).join('')}</div>
 <div id="gameOptions" hidden>시간 <select id="minutes">${options([3,5,7,10,15,20],7)}</select> 분　
 <span id="towerCount">팀 수 <select id="towerTeams">${options([2,3,4,5,6],s.teamCount)}</select></span>
 <span id="isleCount">방식 <select id="isleTeams"><option value="0">개인전</option>${[2,3,4,5,6].map(n=>`<option value="${n}">팀 대결 · ${n}팀</option>`).join('')}</select></span>
 <label title="가끔 사이렌이 울리고 모두가 함께 하는 짧은 미션이 나와요">⚡ 깜짝 미션 <select id="rallyLevel">${Object.entries(levels).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
 ${btn('createGame','대기실 열기 →','primary')}</div>`,'wide choose')
 each('[data-mode]',b=>{
   const mode=b.dataset.mode
   if(!rules[mode]){ // 여기서 고친 시간은 이번 게임에만 써요 (비우면 세트에 정한 시간)
     const v=$('#limit').value
     if($('#limit').validity.badInput||v&&!okTime(v))return toast('시간은 5~300초로 적어 주세요.')
     return guard(()=>create(mode,v?set.questions.map(q=>({...q,timeLimit:+v})):set.questions))
   }
   const qs=set.questions.filter(q=>q.type!=='poll').map(asQuiz)
   if(!qs.length)return toast('게임에 쓸 문제가 없어요')
   $$('.modegrid button').forEach(el=>el.classList.toggle('selected',el===b))
   $('#gameOptions').hidden=false;$('#towerCount').hidden=mode!=='arcade-tower';$('#isleCount').hidden=mode!=='arcade-island'
   $('#rallyLevel').value=mode==='arcade-island'?'normal':'off'
   on('#createGame',()=>guard(()=>create(mode,qs)))
 })
 async function create(mode,questions){
   if(mode!=='arcade-island')s.teamCount=+(mode==='arcade-tower'?$('#towerTeams'):$('#teams')).value
   const size=mode==='arcade-island'?+$('#isleTeams').value:mode==='team'||mode==='arcade-tower'?s.teamCount:0
   const teams=Array.from({length:size},(_,id)=>({id,name:['보라별','파도','체리','햇살','숲속','은하'][id],avatar:['🦄','🐳','🦊','🐥','🐸','🐧'][id],color:colors[id],score:0}))
   if(rules[mode]){s.minutes=+$('#minutes').value;s.late=false;s.rally=$('#rallyLevel').value}
   const room=rules[mode]?await arcade.create({setId:id,game:mode,minutes:s.minutes,settings:s,questions}):await host.create({setId:id,mode,settings:s,questions})
   g={...room,mode,settings:s,questions,title:set.title,setId:id,teams,players:[],rope:0,phase:'lobby',i:-1,answers:{}}
   d.close();await attach()
 }
}
export async function resume(navigate){
 page=navigate
 const active=await host.resume(),snapshot=JSON.parse(sessionStorage.getItem('qb_host')||'null')
 if(!active||snapshot?.gameId!==active.gameId)return false
 g=snapshot
 if(isGame()&&active.state?.type==='arcade-play'){g.phase='playing';g.endsAt=active.state.endsAt}
 if(active.players){
   const seen=new Set(active.players.map(p=>p.email))
   g.players=g.players.filter(p=>g.phase!=='lobby'||seen.has(p.email))
 }
 if(active.state?.type==='paused'&&active.state.qIndex===g.i&&g.phase==='question'){
   g.phase='paused';g.left=Math.max(0,active.state.endsAt-active.state.pausedAt)
 }
 if(active.state?.type==='question'&&active.state.qIndex===g.i&&['question','discuss','countdown','paused'].includes(g.phase)){
   g.phase='question';g.endsAt=active.state.endsAt
 }
 await attach();return true
}
// 방향키·프리젠터(→ ↓ PageDown 스페이스 Enter)로 게임 시작·다음·건너뛰기·게임 마치기 버튼 누르기.
// 문제가 나온 뒤 2초 동안은 건너뛰지 않고(앞 화면에서 겹쳐 누른 것 막기), 시상식은 1~3위가 다 올라온 뒤(5초)부터 마칠 수 있어요.
let keysOn=false,podiumAt=0,questionAt=0
function keys(){
 if(keysOn)return;keysOn=true
 addEventListener('keydown',e=>{
   if(!g||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
   if(!['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key))return
   const big=document.querySelector('dialog.bigqr[open]')
   if(big){e.preventDefault();big.close();return}
   if(document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea'))return
   const b=$('#next')||$('#go')||$('#end')||$('#skip');if(!b)return
   if(b.id==='end'&&Date.now()-podiumAt<5000||b.id==='skip'&&Date.now()-questionAt<2000)return
   e.preventDefault();b.click()
 })
}
async function attach(){
 keys();document.body.classList.add('playing');audio.configure(g.settings);save()
 off=await (isGame()?arcade:host).subscribe(g.gameId,{onJoin(p){
   let row=g.players.find(v=>v.email===p.email)
   if(row){Object.assign(row,p);save();return}
   const smallest=g.teams.slice().sort((a,b)=>size(a)-size(b))[0]
   rally?.join(p)
   g.players.push({...p,...(isGame()?{progress:fresh()}:{}),team:smallest?.id,score:0,streak:0,maxStreak:0,hearts:g.mode==='survival'?3:undefined,perQuestion:Array(Math.max(0,g.i+(g.phase==='reveal'||g.phase==='leaderboard'?1:0))).fill(null)})
   audio.sound('join');save()
   if(g.phase==='lobby')lobbyUpdate(g.players.at(-1));else{updateCount();if(g.phase==='playing')newcomer=true;if(smallest)host.sendTo(g.gameId,p.email,{type:'assignment',team:smallest})}
 },onLeave(email){
   if(g.phase==='lobby'){g.players=g.players.filter(p=>p.email!==email);lobbyUpdate();save()}
 },onProgress({email,progress}){
   const p=g.players.find(p=>p.email===email)
   if(!p||g.phase!=='playing')return
   p.progress={...fresh(),...progress};save();redraw?.(p);rally?.progress(p)
   if(g.teams.length&&!teamTimer)teamTimer=setTimeout(syncHeights,isle()?2500:1000)
 },onAnswer(a){
   if(g.i!==a.qIndex||g.answers[a.email]||!['question','paused'].includes(g.phase))return
   g.answers[a.email]=a;save();updateCount()
 }})
 if(g.phase==='lobby')lobby()
 else if(g.phase==='playing')playGame()
 else if(g.phase==='timeup')timeUp()
 else if(g.phase==='countdown')countdown(false)
 else if(g.phase==='discuss')open()
 else if(['question','paused'].includes(g.phase))questionScreen()
 else if(g.phase==='reveal')reveal(false)
 else if(g.phase==='leaderboard')board()
 else awards()
}
function size(t){return g.players.filter(p=>p.team===t.id).length}
function frame(title,html,actions=''){
 const s=g.settings
 app.innerHTML=`<div class="host"><header><div class="row">${logo}<span class="tag">${modes[g.mode]}</span></div><strong class="hostTitle">${title}</strong>
 <div class="row">${connect()}${btn('music',s.music?'♫ 음악 켬':'♫ 음악 끔')}<input aria-label="음량" type="range" id="volume" value="${s.volume}">${btn('fx',s.sfx?'효과음 켬':'효과음 끔')}${btn('stop','종료')}</div></header>
 <section class="scene">${html}</section><footer><b title="${esc(g.title)}">${esc(g.title)}</b><div class="row">${actions}</div></footer></div>`
 on('#music',e=>{s.music=!s.music;e.target.textContent=s.music?'♫ 음악 켬':'♫ 음악 끔';persist(s);save()})
 on('#fx',e=>{s.sfx=!s.sfx;e.target.textContent=s.sfx?'효과음 켬':'효과음 끔';persist(s);save()})
 on('#volume',e=>{s.volume=+e.target.value;persist(s);save()},'input')
 on('#stop',()=>{if(confirm('지금 게임을 종료할까요?'))guard(()=>end())})
 fit()
}
function lobbyUpdate(newPlayer){
 if(!$('#names'))return
 paintNames(newPlayer);clearTimeout(lobbyTimer);lobbyTimer=setTimeout(syncLobby,95)
}
function syncLobby(){
 if(g.phase!=='lobby')return
 const msg={...(isGame()?{type:'arcade-lobby',game:g.mode,minutes:g.settings.minutes}:{type:'lobby'}),players:g.players.map(({uid,nickname,avatar,team})=>({uid,nickname,avatar,team})),teams:g.teams,settings:g.settings}
 queue=queue.catch(()=>{}).then(()=>broadcast(msg));return queue
}
function lobby(){
 audio.play('lobby')
 const url=new URL('index.html',new URL(g.joinUrl,location.href))
 url.searchParams.set('pin',g.pin)
 g.joinUrl=url.href
 frame(isGame()?g.settings.minutes+'분 · '+rules[g.mode]:'대기실',`<div class="lobby"><aside class="card join"><button id="qrBig" type="button" aria-label="QR 크게 보기">${qr(g.joinUrl)}</button>
 <div class="row"><b>PIN ${g.pin}</b>${btn('copy','링크 복사')}</div></aside>
 <div class="card entrants"><header><h2>참여 학생 <em id="counter"></em></h2>${g.teams.length?'<div class="row">'+btn('shuffle','자동 섞기')+btn('sort','반·번호순')+'</div>':'<p>이름을 누르면 내보낼 수 있어요.</p>'}</header><div id="names"></div></div></div>`,
 `${isMock?'<input type="number" aria-label="가짜 학생 수" id="amount" min="1" max="35" value="12">'+btn('fake','가짜 학생 입장')+'<label><input id="bots" type="checkbox" '+(g.settings.bots?'checked':'')+'> 자동 답하기</label>':''}${whoPick(g.settings)}${isGame()?'':btn('prefs','게임 설정')}${btn('go','게임 시작 →','primary big')}`)
 on('#copy',async()=>{try{await navigator.clipboard.writeText(g.joinUrl);toast('참여 링크를 복사했어요.')}catch{prompt('참여 링크',g.joinUrl)}})
 on('#qrBig',bigQr)
 on('#fake',()=>sim({action:'join',n:+$('#amount').value}));on('#bots',e=>{g.settings.bots=e.target.checked;save()})
 on('#prefs',()=>settings(g.settings,()=>{save();lobby()}))
 function arrange(list){list.forEach((p,i)=>p.team=i%g.teams.length);save();lobbyUpdate()}
 on('#shuffle',()=>arrange(shuffle(g.players)))
 on('#sort',()=>arrange(g.players.slice().sort((a,b)=>a.grade-b.grade||a.classNum-b.classNum||a.studentNum-b.studentNum)))
 on('#go',()=>guard(async()=>{
   if(!g.players.length)return toast('먼저 학생이 참여해야 해요.')
   if(g.teams.some(t=>!size(t)))return toast('각 팀에 한 명 이상 참여해야 해요.')
   clearTimeout(lobbyTimer);await syncLobby()
   if(isGame()){g.playedAt=new Date().toISOString();countdown();return}
   if(g.settings.random)g.questions=shuffle(g.questions)
   if(g.settings.mix)g.questions.forEach(q=>{if(['quiz','hint','poll'].includes(q.type))q.options=shuffle(q.options)})
   g.playedAt=new Date().toISOString();countdown()
 }))
 named();paintNames();syncLobby()
}
// QR을 화면 가득 — 참여 인원은 옆에서 계속 바뀌어요. 아무 데나 누르거나 방향키·프리젠터로 닫아요.
function bigQr(){
 const d=pop(`${qr(g.joinUrl)}<div><p>참여 학생</p><h1 id="qrCount">${g.players.length}명</h1><p>PIN <b>${g.pin}</b></p><small>화면을 누르면 닫혀요</small></div>`,'bigqr')
 d.addEventListener('click',()=>d.close())
}
function paintNames(newPlayer){
 $('#counter').textContent=g.players.length+'명'
 if($('#qrCount'))$('#qrCount').textContent=g.players.length+'명'
 const badges=list=>list.map(p=>`<button draggable="true" class="${p===newPlayer?'arrived':''}" data-p="${g.players.indexOf(p)}"><span>${face(p.avatar)}</span> ${nickBox(p.nickname)}</button>`).join('')
 const el=$('#names')
 el.className=g.teams.length?'groups':'badges'
 el.dataset.teams=g.teams.length
 el.classList.toggle('packed',g.players.length>30)
 el.innerHTML=g.teams.length?g.teams.map(t=>`<article style="--team:${t.color}" data-team="${t.id}"><button data-edit="${t.id}">${t.avatar} ${esc(t.name)} · ${size(t)}명 ✎</button><div class="badges">${badges(g.players.filter(p=>p.team===t.id))}</div></article>`).join(''):badges(g.players)||'<p>학생이 참여하면 여기에 나타나요.</p>'
 each('[data-p]',b=>{const p=g.players[b.dataset.p];if(confirm(nick(p)+' 학생을 내보낼까요?'))host.kick(g.gameId,p.email)})
 each('[data-p]',(b,i,e)=>e.dataTransfer.setData('text/plain',b.dataset.p),'dragstart')
 each('[data-team]',(b,i,e)=>e.preventDefault(),'dragover')
 each('[data-team]',(b,i,e)=>{e.preventDefault();const p=g.players[e.dataTransfer.getData('text/plain')];if(p){p.team=i;save();lobbyUpdate()}},'drop')
 each('[data-edit]',(_,i)=>{
   const t=g.teams[i],d=pop(`<h2>팀 설정</h2><div class="stack"><label>팀 이름<input id="tname" maxlength="10" value="${esc(t.name)}"></label><label>색<input type="color" id="tcolor" value="${t.color}"></label><label>마스코트<select id="ticon">${[...new Set([t.avatar,'🐳','🦊','🐸','🐥','🦄','🐧','🐼','🦉'])].map(a=>'<option>'+a+'</option>').join('')}</select></label>${btn('teamSave','저장','primary')}</div>`)
   on('#teamSave',()=>{t.name=$('#tname').value.trim()||t.name;t.color=$('#tcolor').value;t.avatar=$('#ticon').value;d.close();save();lobbyUpdate()})
 })
}
function info(){const q=g.questions[g.i];return `${g.i+1} / ${g.questions.length}　${types[q.type]} ${q.points==='double'?' · 2배':q.points==='none'?' · 점수 없음':''}`}
function countdown(advance=true){
 clear();audio.play(null)
 if(!isGame()&&advance){g.i++;g.answers={};const q=g.questions[g.i];g.public=publicQuestion(q,q.items&&shuffle(q.items))}
 g.phase='countdown';save()
 if(!isGame())broadcast({type:'countdown',qIndex:g.i,total:g.questions.length})
 const title=isGame()?modes[g.mode]:info()
 frame(title,'<div class="ready"><h1>'+title+'</h1><strong id="digit"></strong></div>')
 let n=3
 const step=()=>{
   if(n===0){clearInterval(clock);if(isGame())guard(beginGame);else open();return}
   $('#digit').innerHTML='<span>'+n--+'</span>';audio.sound('tick')
 }
 step();clock=setInterval(step,1000)
}
async function open(){
 const q={...g.public}
 if(!g.settings.show){q.text='';q.image=null;if(q.clues)q.clues=q.clues.map(()=>'')}
 if(g.settings.mixEach)q.mixEach=true
 await host.startQuestion(g.gameId,g.i,q,q.timeLimit)
 g.phase='question';g.endsAt=Date.now()+q.timeLimit*1000;questionAt=Date.now();save();questionScreen()
}
function questionFrame(label,actions){
 const q=g.public
 const content=q.options?tiles(q):q.items?q.items.map((v,i)=>`<div class="tile c${i}"><b>${i+1}</b><span>${esc(v)}</span></div>`).join(''):`<h1>${q.slider? q.slider.min+' ━━━━━ '+q.slider.max:'정답을 입력하세요'}</h1>`
 frame(info(),`<section class="hostQ ${q.clues?'hintQ':''}"><header>${timer()}${q.clues?clueBox(q):`<div class="fit">${esc(q.text)}</div>`}${picture(q)}<h2 id="answered">${label}</h2></header><div class="tiles ${!q.options&&!q.items?'single':''}">${content}</div></section>`,actions)
}
function updateCount(){
 const el=$('#answered')
 if(!el||g.phase!=='question')return
 const n=Object.keys(g.answers).length,all=n===g.players.length&&n>0
 el.classList.toggle('complete',all)
 el.innerHTML=`<em>${n} / ${g.players.length}</em><br>${all?'모두 답했어요!':'답변 완료'}`
 if(all)el.dataset.completed=Date.now()
 else delete el.dataset.completed
}
function questionScreen(){
 clear()
 const paused=g.phase==='paused'
 audio.play(paused?null:'q'+g.i%3)
 questionFrame(paused?'일시정지':'',btn('pause',paused?'계속하기':'일시정지')+btn('skip','건너뛰기','accent big'))
 updateCount()
 on('#pause',()=>guard(async()=>{
   if(paused){
     await broadcast({type:'resumed'});g.endsAt=Date.now()+g.left;g.phase='question'
   }else{
     await broadcast({type:'paused'});g.left=Math.max(0,g.endsAt-Date.now());g.phase='paused'
   }
   save();questionScreen()
 }))
 on('#skip',()=>guard(()=>reveal()))
 const q=g.questions[g.i]
 const clues=left=>q.clues&&showClues(q,opened(q,q.timeLimit*1000-left))
 if(clues(paused?g.left:g.endsAt-Date.now()))fit()
 if(paused){tick($('#timer'),g.left,q.timeLimit);return}
 if(isMock&&g.settings.bots)sim({action:'answer',q,i:g.i})
 clock=setInterval(()=>{
   const left=g.endsAt-Date.now()
   if(clues(left)){audio.sound('join');fit()}
   audio.tension(tick($('#timer'),left,q.timeLimit)<=5)
   const completed=$('#answered').dataset.completed
   if(left<=-1000||g.settings.early&&completed&&Date.now()-completed>=650)guard(()=>reveal())
 },100)
}
async function reveal(calculate=true){
 clear();audio.play(null);audio.sound('gong')
 const q=g.questions[g.i]
 if(calculate){
   await broadcast({type:'reveal',qIndex:g.i})
   Object.assign(g,round(g));g.phase='reveal';save()
 }
 const counts=new Map()
 for(const p of g.players){
   const key=q.options?p.answer:answerLabel(q,p.answer)
   counts.set(key,(counts.get(key)||0)+1)
 }
 const bars=q.options?q.options.map((o,i)=>[o.text,counts.get(i)||0,o.correct]):
   [...counts].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([label,n])=>[label,n,g.players.find(p=>answerLabel(q,p.answer)===label)?.correct])
 const peak=Math.max(1,...bars.map(([,n])=>n))
 const next=g.winner!=null?'승리 팀 보기':g.settings.board?'순위 보기':last()?'시상식':'다음 문제'
 // 힌트 퀴즈: 힌트 몇 개에서 맞혔는지 함께 보여 줘요
 const found=q.clues?q.clues.map((_,i)=>[i+1,g.players.filter(p=>p.correct&&seen(q,p.ms)===i+1).length]).filter(([,n])=>n).map(([k,n])=>`힌트 ${k}개 만에 ${n}명`).join(' · '):''
 frame(info(),`<div class="reveal"><h1 class="fit">${q.type==='poll'?'설문 결과':'정답 · '+esc(correctText(q))}</h1>
 <div class="bars">${bars.map(([label,n,correct],i)=>{
   const state=q.type==='poll'?'':correct?'correct':'wrong'
   return `<div class="c${i} ${state}">
     <div class="column"><div class="bar${n?'':' empty'}" style="--h:${100*n/peak}%;--min:${n?6:0}vh"><b>${n}명</b></div></div>
     <div class="tile ${state}"><span>${esc(label)}</span>${state==='correct'?'<strong aria-label="정답">✓</strong>':''}</div>
   </div>`
 }).join('')}</div>
 <h2 class="fit">${found?`<b class="found">🔎 ${found}</b><br>`:''}${esc(q.explanation)||esc(q.text)}</h2></div>`,btn('next',next+' →','primary big'))
 await Promise.all(g.players.map((p,i)=>host.sendTo(g.gameId,p.email,{
   type:'result',qIndex:g.i,correct:p.correct,points:p.points,total:p.score,rank:p.rank,streak:p.streak,hearts:p.hearts,correctText:correctText(q),
   correctCount:p.perQuestion.filter(r=>r?.correct).length,gap:i?Math.max(0,g.players[i-1].score-p.score):0,
   team:teamOf(p),teamRank:teamOf(p)?.rank,contribution:p.points/(teamOf(p)?.size||1)
 })))
 advance(()=>g.settings.board||g.winner!=null?board():proceed())
}
function advance(fn){
 const go=()=>guard(async()=>{clear();await fn()})
 on('#next',go)
 if(g.settings.auto)nextTimer=setTimeout(go,g.settings.seconds*1000)
}
function proceed(){if(last())return awards();countdown()}
async function board(){
 clear();g.phase='leaderboard';save();audio.play('leaderboard');audio.sound('roll')
 await broadcast({type:'leaderboard',top:top(10)})
 const rows=visible()
 const heading={rocket:'로켓 레이스',survival:'생존자 '+rows.length+'명'+(rows[0]?.rescued?' · 전원 하트 보호!':''),tug:g.winner!=null?'승리! '+esc(rows[0].name):'줄다리기',team:'팀 순위',classic:'현재 순위'}
 let html=`<div class="ranks">${rows.slice(0,g.teams.length?6:5).map((p,i)=>{
   const diff=(p.prevRank||p.rank)-p.rank
   const move=diff>0?'up':diff<0?'down':''
   return `<div class="card rank" style="--steps:${Math.max(-5,Math.min(diff,5))}">
     <em>${p.rank}</em><small class="${move}">${diff?(diff>0?'▲ ':'▼ ')+Math.abs(diff):'–'}</small>
     <span class="avatar">${face(p.avatar)}</span>${p.email?`<b>${whoBox(p,g.settings,0)}</b>`:`<b class="fit">${name(p)}</b>`}
     <span class="streak">${p.streak>=2?'🔥 '+p.streak:''}</span>
     <strong>+${fmt(p.points)}</strong><b>${fmt(p.score)}점</b>
   </div>`
 }).join('')}</div>`
 if(g.mode==='rocket'){
   const target=last()?rows[0]?.score:g.questions.reduce((v,q)=>v+(q.type==='poll'||q.points==='none'?0:q.points==='double'?2500:1500),0)
   html=`<div class="lanes">${track(rows,Math.max(target,rows[0]?.score||0)).map(p=>`<div class="row flight" style="--from:${Math.max(-9,Math.min(9,(p.prevRank||p.rank)-p.rank))*112}%"><b>${p.rank}. ${name(p)}</b><div class="lane"><i style="--x:${p.position}%;--old:${p.before}%">🚀</i></div><em>${fmt(p.score)}</em></div>`).join('')}</div>`
 }else if(g.mode==='tug'){
   html=`<section class="tug"><header>${g.teams.slice().sort((a,b)=>a.id-b.id).map(t=>`<div><strong>${t.avatar}</strong><h2>${esc(t.name)}</h2></div>`).join('')}</header><div class="rope"><i style="--x:${50+g.rope/2}%;--old:${50+g.oldRope/2}%"></i></div><h2>${g.rope===0?'팽팽해요':esc(rows[0].name)+' '+Math.abs(Math.round(g.rope))+'% 우세'}</h2></section>`
 }else if(g.mode==='survival')html=`<div class="hearts">${g.players.map(p=>`<div class="card ${!p.hearts?'muted':''}">${face(p.avatar)} ${name(p)}<br>${p.hearts?'❤️'.repeat(p.hearts):'관전'}</div>`).join('')}</div>`
 frame(info(),`<div class="board"><h1>${heading[g.mode]}</h1>${html}</div>`,(g.teams.length?'':whoPick(g.settings))+btn('next',last()?'시상식 →':'다음 문제 →','primary big'))
 named();advance(proceed)
}
async function beginGame(){
 try{
   g.map=isle()?{...isleSize(g.players.length),seed:Math.floor(Math.random()*9000)+1,round:0,plus:0}:null
   Object.assign(g,await arcade.start(g.gameId,{minutes:g.settings.minutes,teams:teamList(),map:g.map}))
   g.phase='playing';save();playGame()
 }catch(e){g.phase='lobby';save();lobby();toast(e.message)}
}
function syncHeights(){
 teamTimer=null
 if(g.phase!=='playing')return
 if(isle()){ // 단체전: 칸마다 지금 주인 팀 (학생 화면의 작은 판에 색으로 나와요)
   const owners=lights(g.players,g.map).map(l=>l?.team??null)
   // sides: 늦게 온 학생도 상대 팀 그림을 알게. (teams 로 보내면 서버에 저장된 팀원 명단을 덮어써요)
   return broadcast({type:'arcade-time',sides:g.teams.map(({id,name,avatar,color})=>({id,name,avatar,color})),owners,floors:Object.fromEntries(g.teams.map(t=>[t.id,owners.filter(o=>o===t.id).length]))})
 }
 const {teams}=standings(g.players,g.teams)
 // 진행 시각 변경과 독립적인 팀 상태 알림
 const floors=Object.fromEntries(teams.map(t=>[t.id,t.score]))
 return broadcast({type:'arcade-time',floors})
}
function playGame(){
 clear();audio.play(g.mode);newcomer=false
 redraw=mountBoard(g,name)
 const s=g.settings
 on('#music',e=>{s.music=!s.music;e.target.textContent=s.music?'♫ 음악 켬':'♫ 음악 끔';persist(s);save()})
 on('#volume',e=>{s.volume=+e.target.value;persist(s);save()},'input')
 on('#extend',()=>guard(async()=>{
   const {endsAt}=await arcade.extend(g.gameId,60)
   g.endsAt=endsAt;save();tickGame()
 }))
 on('#who',()=>{pop('<h2>이름 표시</h2>'+whoPick(s));named()})
 on('#finishNow',()=>{if(confirm('지금 게임을 끝내고 순위를 집계할까요?'))guard(stopGame)})
 rally=rallyHost({g,save,reshuffle:()=>redraw?.shuffle?.()})
 if(g.teams.length)syncHeights()
 if(isMock&&s.bots)sim({action:'arcade'})
 function tickGame(){
   const left=g.endsAt-Date.now(),el=$('#remaining')
   if(!el)return
   const text=timeLeft(g.endsAt)
   if(el.textContent!==text)el.textContent=text
   el.classList.toggle('urgent',left<=30000);audio.tension(left<=30000)
   if(left<=0)return guard(stopGame)
   if(newcomer&&!rally?.busy)return playGame() // 늦게 온 학생의 자리를 만들려고 판을 다시 그려요
   rally?.tick()
 }
 clock=setInterval(tickGame,200);tickGame()
}
async function stopGame(){
 rally?.stop()
 const {players,log}=await arcade.stop(g.gameId)
 clear();redraw=null;audio.play(null);audio.sound('gong')
 const results=new Map(players.map(p=>[p.email,p]))
 const rows=g.players.map(p=>{
   const row=results.get(p.email)
   return {...p,progress:{...fresh(),...(row?.progress||p.progress)}}
 })
 Object.assign(g,standings(rows,g.teams,g.map))
 g.report=arcadeReport(g,log);g.phase='timeup';save();keep();timeUp()
}
function timeUp(){
 frame(modes[g.mode],'<div class="ready"><h1>시간 끝!</h1><h2>'+g.players.length+'명 · 총 '+fmt(g.players.reduce((n,p)=>n+p.progress.correct+p.progress.wrong,0))+'문제 도전</h2></div>',btn('next','순위 보기 →','primary big'))
 $('#stop').remove()
 on('#next',()=>guard(awards))
}
async function awards(){
 clear();g.phase='podium';save();podiumAt=Date.now()
 if(!isGame())keep()
 if(isGame())await Promise.all(g.players.map(p=>host.sendTo(g.gameId,p.email,{
   type:'result',rank:p.rank,teamRank:teamOf(p)?.rank,total:p.score,correctCount:p.progress.correct
 })))
 await broadcast({type:'podium',top10:top(10)})
 podium({g,rows:visible(),frame,name,named,finish:()=>guard(()=>end())})
 if(isGame())$('#stop').remove()
}
const finalReport=()=>{
 const completed=Math.max(0,g.i+(['reveal','leaderboard','podium'].includes(g.phase)?1:0))
 return g.report||buildReport({...g,playedAt:g.playedAt||new Date().toISOString(),questions:g.questions.slice(0,completed)})
}
// 시상식 뒤 '게임 마치기'를 누르지 않고 창을 닫아도 보고서가 남게 미리 저장해요
async function keep(){
 try{await host.saveReport(g.gameId,finalReport())}
 catch(e){console.warn(e);toast('보고서를 아직 저장하지 못했어요. 끝나면 게임 마치기를 눌러 주세요.')}
}
async function end(){
 clear();audio.play(null)
 const report=finalReport()
 await broadcast({type:'end'})
 await host.finish(g.gameId,report);off?.();sessionStorage.removeItem('qb_host')
 if(!report.questions.length)return page()
 frame('게임 종료',`<div class="ready stack"><h1>함께해 주셔서 고마워요!</h1><h2>${g.players.length}명 참여 · 평균 정답률 ${Math.round(report.avgAccuracy)}%</h2><div class="row">${btn('report','보고서 보기','primary big')}${btn('again','같은 퀴즈 다시','accent big')}${btn('library','라이브러리로','big')}</div></div>`)
 $('#stop').remove()
 on('#report',()=>page('reports',g.gameId));on('#again',()=>start(g.setId));on('#library',()=>page())
}