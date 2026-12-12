import * as api from './api.js'
import {games,tier,seeded,shuffle,nextQuestion,build,eligible,check,supportsForms} from './questions.js'
import {normalize,locate} from './inflect.js'
import {score,stars,perfect,level,badges,hint,removeTwo,today} from './score.js'
import {$,root,esc,round,icon,btn,bar,starRow,toast,speak,tone,modal,settings,sentence,modes,fmt,scene,get,set} from './ui.js'
import {decorate,dispose} from './scene.js'

let s,timer,advance
const labels=['알맞은 뜻은 무엇일까요?','영어 카드와 뜻을 차례로 골라요','뜻에 맞는 단어를 골라요','듣고 뜻을 골라요','숨어 있는 단어를 직선으로 이어요','설명에 맞는 단어를 골라요','문장에 들어갈 표현을 골라요','글자를 이어 단어를 만들어요','영어로 써 보세요','듣고 영어로 써 보세요','설명에 맞는 단어를 써 보세요','문장에 맞는 형태로 써 보세요']
const sizes={quick:10,stage:10,focus:20,challenge:50,survival:Infinity,boss:15,daily:10,quiz:1}
export function stop(){
 clearInterval(timer);clearTimeout(advance);window.speechSynthesis?.cancel();s=null
}
export function play(config){
 stop()
 const {mode,pool,game,daily}=config
 if(!pool.length||game!==null&&!pool.some(w=>eligible(w,game)))return modal('문제 준비','<p>이 범위에 해당하는 단어가 없어요. 다른 단원이나 게임을 선택해 주세요.</p>'+btn('focus','다시 선택','purple wide'))
 dispose()
 const r=['quiz','daily'].includes(mode)?seeded(daily.questionSeed+mode):Math.random
 s={...config,config,r,id:Date.now()+'-'+Math.random().toString(36).slice(2),used:new Set(),rows:[],combo:0,points:0,lives:['challenge','survival'].includes(mode)?3:null,total:sizes[mode]??pool.length,start:Date.now(),date:daily.date}
 if(mode==='review')s.pool=pool.slice()
 next()
}
function generate(){
 const {mode,pool,r,used,words,p,t,game}=s,i=s.rows.length
 if(mode==='review'){
   const w=pool[i],g=p[w.id].box===0?0:p[w.id].box*2+Math.floor(r()*2)
   return build(w,eligible(w,g)?g:g===4?5:g===7?8:g===11?10:0,words,r,false)
 }
 const g=mode==='focus'?game:mode==='stage'?2*(t-1)+i%2:
  mode==='challenge'?Math.floor(i*6/50)*2+Math.floor(r()*2):
  mode==='quick'?[0,2,3,1,4,5,0,2,6,8][i]:
  mode==='quiz'?Math.floor(r()*4):Math.floor(r()*12)
 if(g===11&&(mode==='focus'&&i===4||mode==='stage'&&i===3)){
   const forms=pool.filter(supportsForms)
   if(forms.length)return nextQuestion(forms,words,g,r,used)
 }
 const allowForms=!['stage','focus'].includes(mode)&&i%3===2
 return nextQuestion(pool,words,g,r,used,allowForms)||nextQuestion(pool,words,g===4?5:g===7?6:g===11?10:0,r,used,false)||nextQuestion(pool,words,0,r,used)
}
function next(){
 if(!s)return
 if(s.rows.length===s.total||s.lives===0)return finish()
 const q=generate()
 Object.assign(s,{q,h:0,path:[],phase:'play',retry:false,started:Date.now(),picked:null})
 if(q.g===1){
   const pairs=[q.w]
   for(const w of [...shuffle(s.pool,s.r),...s.words]){
     if(!pairs.some(v=>v.word===w.word||v.ko===w.ko))pairs.push(w)
     if(pairs.length===4)break
   }
   s.left=shuffle(pairs,s.r)
   q.options=shuffle(pairs.map(w=>w.ko),s.r)
 }
 s.limit=Math.min(q.g===1?15:Infinity,s.mode==='survival'?Math.max(5,25-Math.floor(s.rows.length/2)):['quick','boss'].includes(s.mode)?18:Infinity)
 draw()
 if([3,9].includes(q.g))speak(q.w.word)
 if(isFinite(s.limit)){
   const tick=()=>{
    const left=s.limit-(Date.now()-s.started)/1000
    if($('#clock')){$('#clock').textContent=Math.max(0,Math.ceil(left))+'초';$('#clock').classList.toggle('low',left<5)}
    if(left<=0)answer('',true)
   }
   timer=setInterval(tick,150);tick()
 }
}
function top(){
 const {q,mode,total,rows,lives,points}=s
 return `<div class="row top">${round('quit','close','그만하기')}<div class="grow"><b>${modes[mode]}</b><small>${games[q.g][1]} · ×${games[q.g][2]}</small></div>${round('mute',settings.mute?'mute':'sound','소리 전환')}<b class="goldtext">${fmt(points)} XP</b></div>
 <div class="row progress"><b>${rows.length+1}${isFinite(total)?' / '+total:''}</b>${bar(rows.length+1,isFinite(total)?total:rows.length+1)}${lives?`<span class="hearts">${icon('heart',18)} ${lives}</span>`:''}<b id="clock"></b></div>`
}
function prompt(){
 const {q}=s,{w,g}=q
 if(g===1)return ''
 if(g===3||g===9)return btn('listen',icon('sound',40)+'<span>다시 듣기</span>','listen')
 if(q.parts)return `<div class="gap" lang="en">${esc(q.parts[0])}<span>　　　</span>${esc(q.parts[2])}</div><small>${esc(w.exKo)}</small>`
 return `<div class="${g===5||g===10?'definition':'question'}">${esc(g===0?w.word:g===5||g===10?w.en:w.ko)}</div>`
}
function controls(){
 const {q}=s
 if(q.options){
   const buttons=q.options.map((o,i)=>btn('option-'+i,`<i>${'ABCD'[i]}</i><span>${esc(o)}</span>`,'option')).join('')
   if(q.g===1)return `<div class="match"><div>${s.left.map((w,i)=>btn('left-'+i,esc(w.word),'option')).join('')}</div><div>${buttons}</div></div>`
   return `<div class="options">${buttons}</div>`
 }
 if(q.cells){
   const wheel=q.g===7,n=q.cells.length
   return `<div class="row trail"><b id="trail">···</b>${round('clear','redo','다시 잇기')}</div>
   <div class="board ${wheel?'wheel':'search'}"><svg class="lines" aria-hidden="true"></svg>${q.cells.map((c,i)=>{
    const angle=Math.PI*2*i/n
    return btn('cell-'+i,c,'cell',wheel?`style="left:${50+40*Math.sin(angle)}%;top:${50-40*Math.cos(angle)}%"`:'')
   }).join('')}${wheel?'<div class="hub">✦</div>':''}</div>${btn('submit','정답 확인','purple wide')}`
 }
 return `<form id="write"><input autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="영어 정답" placeholder="영어로 입력" lang="en" required maxlength="100">${btn('enter','정답 확인','purple wide','type="submit"')}</form>`
}
function draw(){
 const {q}=s
 root.innerHTML=`<section class="game narrow g${q.g}">${top()}
 <div class="row game-label"><b>T${tier(q.g)} · ${games[q.g][0]}</b>${s.combo>1?`<b class="goldtext">${s.combo} 콤보</b>`:''}</div>
 <div class="card quiz"><h3>${q.formPick?'문장에 맞는 형태를 골라요':labels[q.g]}</h3>${prompt()}</div>
 <div id="clue" aria-live="polite"></div>${controls()}
 <div class="row tools">${btn('hint',icon('hint')+'힌트 0/3','glass')}${btn('skip','모르겠어요 '+icon('next',16))}</div></section>`
 window.scrollTo(0,0)
 if(q.cells)bindBoard()
 if($('#write'))$('#write').onsubmit=e=>{e.preventDefault();answer($('#write input').value)}
}
function bindBoard(){
 const el=$('.board')
 let active=false,moved=false
 const at=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell')
 el.onpointerdown=e=>{
   if(!e.isPrimary||!at(e))return
   active=true;moved=false
   el.setPointerCapture(e.pointerId)
   selectCell(+at(e).dataset.do.slice(5))
 }
 el.onpointermove=e=>{
   if(!active||!at(e)||s.phase!=='play')return
   const i=+at(e).dataset.do.slice(5)
   if(s.path.at(-1)!==i){moved=true;selectCell(i,true)}
 }
 el.onpointerup=()=>{
   if(active&&moved&&s.path.length>1&&s.phase==='play'&&(s.q.g===4||s.path.length===s.q.cells.length))submitPath()
   active=false
 }
 el.onpointercancel=()=>{active=false}
 el.onkeydown=e=>{
   if(['Enter',' '].includes(e.key)&&e.target.classList.contains('cell')){e.preventDefault();selectCell(+e.target.dataset.do.slice(5))}
 }
}
function selectCell(i,drag=false){
 const p=s.path
 if(p.includes(i)){
   if(i===p.at(-2))p.pop()
   else if(!drag)p.splice(p.indexOf(i))
 }else if(s.q.g===4&&p.length){
   const first=p[0],dx=i%6-first%6,dy=Math.floor(i/6)-Math.floor(first/6)
   if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return
   s.path=Array.from({length:Math.max(Math.abs(dx),Math.abs(dy))+1},(_,j)=>first+j*(Math.sign(dx)+6*Math.sign(dy)))
 }else p.push(i)
 showPath()
}
function letters(){return s.path.map(i=>s.q.cells[i]).join('')}
function showPath(){
 const cells=[...document.querySelectorAll('.cell')]
 cells.forEach((el,i)=>el.classList.toggle('chosen',s.path.includes(i)))
 const coords=s.path.map(i=>{const c=cells[i];return c.offsetLeft+(s.q.g===4?c.offsetWidth/2:0)+','+(c.offsetTop+(s.q.g===4?c.offsetHeight/2:0))})
 $('.lines').innerHTML=`<polyline points="${coords.join(' ')}" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="${s.q.g===4?'#ffca47':'#b18aff'}" stroke-width="${s.q.g===4?38:13}"/>`
 $('#trail').textContent=letters()||'···'
}
function submitPath(){
 if(!s.path.length)return toast('글자를 먼저 이어 주세요.')
 const value=letters()
 answer(s.q.g===4&&check(s.q,[...value].reverse().join(''))?s.q.answer:value)
}
function chooseLeft(i){
 if(s.h)return
 s.picked=i
 s.q.w=s.left[i];s.q.answer=s.q.w.ko
 document.querySelectorAll('[data-do^="left-"]').forEach((el,k)=>el.classList.toggle('selected',k===i))
}
function useHint(){
 const {q}=s
 if(s.h>=3)return
 if(q.g===1&&s.picked===null)chooseLeft(s.left.indexOf(q.w))
 const n=++s.h
 const b=$('[data-do="hint"]')
 b.innerHTML=icon('hint')+`힌트 ${n}/3`
 b.disabled=n>=3
 if(n===2&&q.options){
   const wrong=removeTwo(q)
   q.options.forEach((o,i)=>{if(wrong.includes(o))$('[data-do="option-'+i+'"]').disabled=true})
 }
 if(n===3&&q.options)speak(q.w.word)
 $('#clue').textContent=hint(q,n)
 if(q.path&&n>=1)$('[data-do="cell-'+q.path[0]+'"]').classList.add('start')
}
async function answer(value,timeout=false){
 if(!s||s.phase!=='play')return
 if($('#modal').open)$('#modal').close()
 const {q}=s,w=q.w,correct=check(q,value)
 if(!correct&&q.g===11&&!q.formPick&&!s.retry&&normalize(value)===normalize(w.word)){
   s.retry=true
   if(!s.h)useHint()
   $('#clue').textContent='단어는 맞았어요! 문장에 맞는 형태로 바꿔 보세요.'
   $('#write input').select();return
 }
 s.phase='saving';clearInterval(timer)
 const at=Date.now(),seconds=Math.max(0,(at-s.started)/1000)
 s.combo=correct&&!s.h?s.combo+1:0
 if(!correct&&s.lives)s.lives--
 const points=score(q.g,correct,s.h,seconds,s.combo)
 s.points+=points
 const a={session:s.id,wordId:w.id,game:q.g,tier:tier(q.g),at,correct,hints:s.h,seconds:Math.round(seconds),points,baseError:s.retry,formPick:!!q.formPick,mode:s.mode}
 s.rows.push(a)
 set('goal_'+s.date,get('goal_'+s.date,0)+1)
 tone(correct)
 const current=s
 await api.saveAttempt(a)
 if(s!==current)return
 s.phase='feedback'
 if(correct){
   $('.game').classList.add('right')
   toast(`정답! +${points} XP${s.combo>=3?' · '+s.combo+' 콤보':''}`)
   advance=setTimeout(next,650)
 }else{
   root.innerHTML=`<div class="game narrow feedback"><h2>${timeout?'시간이 다 됐어요':'한 번 더 기억해요'}</h2>
    <article class="card pad"><small>정답</small><div class="wordline"><h2>${esc(q.parts?q.answer:w.word)}</h2>${round('listen','sound','발음 듣기')}</div>
    <strong>${esc(w.ko)}</strong>${value?`<p>내 답 · ${esc(value)}</p>`:''}<hr>
    <p class="example">${sentence(w,locate(w.ex,w.ans))}</p><p>${esc(w.exKo)}</p><p class="dim">내일 복습 퀘스트에 다시 나와요.</p></article>
    ${btn('next',s.rows.length===s.total||s.lives===0?'결과 보기':'다음 문제','gold cta')}</div>`
   window.scrollTo(0,0)
 }
}
async function finish(){
 const {mode,world,t,rows}=s
 s.phase='done'
 const n=rows.filter(a=>a.correct).length,h=rows.reduce((sum,a)=>sum+a.hints,0)
 const stage=mode==='stage'?world+'-'+t:mode==='boss'?world+'-boss':null
 const earned=mode==='boss'?+(n>=11):stars(n,h)
 const bonus=perfect(rows.length,n,h)+(mode==='quiz'&&n?50:0)
 const total=s.points+bonus,at=Date.now(),seconds=Math.round((at-s.start)/1000)
 const current=s
 await api.saveSession({id:s.id,at,date:s.date,mode,stage,score:total,correct:n,total:rows.length,hints:h,seconds,stars:stage?earned:0})
 if(s!==current)return
 if(['daily','quiz'].includes(mode))set('played_'+mode,s.date)
 if(mode==='survival')set('best',Math.max(n,get('best',0)))
 const progress=await api.loadProgress()
 if(s!==current)return
 const unlocked=badges(progress).filter(([,on],i)=>on&&!badges(s.p)[i][1])
 s.config.p=progress
 const win=mode==='boss'&&earned
 root.innerHTML=`<section class="result narrow center">${scene('reward','★')}<h2>${win?'월드 클리어!':mode==='boss'?'보스전 재도전':modes[mode]+' 완료!'}</h2>
 ${mode==='stage'?starRow(earned):''}
 <h1>+${fmt(total)} XP</h1>${bonus?`<b class="goldtext">${mode==='quiz'?'오늘의 문제':'퍼펙트'} 보너스 +${bonus} XP 포함</b>`:''}
 <article class="card pad"><div class="row"><b>정답<br>${n} / ${rows.length}</b><b>힌트<br>${h}회</b><b>시간<br>${seconds}초</b></div><p>Lv. ${level(progress.xp)} · ${fmt(progress.xp)} XP</p>${bar(progress.xp%1000,1000)}
 ${unlocked.map(([name])=>`<p>새 배지 · ${name}</p>`).join('')}
 ${mode==='survival'?`<p>최고 기록 · ${get('best',0)}문제</p>`:''}
 ${rows.some(a=>!a.correct)?`<details><summary>틀린 단어 다시 보기</summary>${rows.filter(a=>!a.correct).map(a=>{const w=s.words.find(v=>v.id===a.wordId);return `<p>${esc(w.word)} · ${esc(w.ko)}</p>`}).join('')}</details>`:''}</article>
 ${btn(mode==='daily'?'dailyRank':stage?'map':'exit',mode==='daily'?'오늘의 반 순위':stage?'지도로 돌아가기':'홈으로','gold cta')}
 ${!['daily','quiz','review'].includes(mode)?btn('again','한 번 더','glass wide'):''}</section>`
 window.scrollTo(0,0);decorate()
}
export function gameAction(action,v){
 if(!s)return
 if(action==='listen')return speak(s.q.answer&&s.q.parts?s.q.answer:s.q.w.word,true)
 if(action==='again'&&s.phase==='done')return play(s.config)
 if(action==='next'&&s.phase==='feedback'){s.phase='next';next();return}
 if(s.phase!=='play')return
 switch(action){
  case 'quit':return modal('여기서 그만할까요?',`<p>푼 문제의 복습 기록은 남아요. XP는 한 판을 완료해야 받아요.</p><div class="pair">${btn('exit','그만하기','soft')}${btn('close','계속하기','purple')}</div>`)
  case 'left':return chooseLeft(+v)
  case 'option':
   if(s.q.g===1&&s.picked===null)return toast('영어 카드를 먼저 골라 주세요.')
   return answer(s.q.options[+v])
  case 'clear':s.path=[];return showPath()
  case 'submit':return submitPath()
  case 'hint':return useHint()
  case 'skip':return answer('')
 }
}
