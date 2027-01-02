import {day,deck,begin,slots,mask,act,helpOptions,score,practice,replayOfActive} from './engine.js'
import {sky} from './sky.js'
export const $=q=>document.querySelector(q), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const options=(pairs,selected)=>pairs.map(([k,v])=>`<option value="${esc(k)}" ${k==selected?'selected':''}>${esc(v)}</option>`).join('')
export const btn=(id,label,cls='')=>`<button id="${id}" class="btn ${cls}">${label}</button>`
export const on=(id,fn,event='click')=>{const el=$('#'+id);if(el)el['on'+event]=async e=>{try{await fn(e)}catch(err){console.error(err);toast(err.message)}}}
let timer
export function toast(t){clearTimeout(timer);$('aside').textContent=t;timer=setTimeout(()=>$('aside').textContent='',3200)}
const main=$('main'), modes={mission:'구조 임무',streak:'연속 도전',retry:'다시 구하기 · 연습',class:'교실 모드',daily:'오늘의 퍼즐'}
// A second tap can land on a different control after the board redraws.
let lastTap
main.addEventListener?.('click',e=>{
 const button=e.target.closest('.board button')
 if(!button||!e.detail)return
 const id=button.id||button.dataset.c,prev=lastTap
 if(prev&&prev.id!==id&&e.timeStamp-prev.time<350&&Math.hypot(e.clientX-prev.x,e.clientY-prev.y)<10){
  e.preventDefault();e.stopPropagation();return
 }
 lastTap={id,time:e.timeStamp,x:e.clientX,y:e.clientY}
},true)
const clues={en:'영영풀이',ko:'한국어 뜻',both:'둘 다',list:'힌트 없이'}
let a,g,key,sound=true,ctx,whole=null,saving=false,serial=0,settings={mode:'mission',level:2,clue:'en'}
const previewMode=new URLSearchParams(location.search).get('shot')
const shot=['localhost','127.0.0.1'].includes(location.hostname)&&['play','result'].includes(previewMode)&&previewMode
function read(k){try{return JSON.parse(localStorage.getItem(key+k)||'null')}catch{return null}}
function store(k,v){try{if(!shot)v==null?localStorage.removeItem(key+k):localStorage.setItem(key+k,JSON.stringify(v));return true}catch{toast('기기 저장 공간을 확인해 주세요.')}}
function ping(good,combo=1,win=false){
 if(!sound||!window.AudioContext)return
 ctx??=new AudioContext()
 const o=ctx.createOscillator(),v=ctx.createGain()
 o.connect(v).connect(ctx.destination);o.frequency.value=good?540+Math.min(combo,6)*65:240
 if(win)o.frequency.exponentialRampToValueAtTime(1260,ctx.currentTime+.15)
 v.gain.value=.045;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);o.start();o.stop(ctx.currentTime+.18)
}
export function view(body,play=false,keepScroll=false){
 main.onchange=null
 main.className=play?'game':''
 main.innerHTML=`<header><a href="#/" class="brand"><img src="assets/myeverse/logo.svg" width="30" alt="MYeVerse"> <b class="brand-title">MY Hangman</b></a>
 <nav>${play?`<a href="#/">잠시 나가기</a>`:`${a.nav}<a href="#/records">내 기록</a><a target="_blank" href="guide.html">놀이 방법</a>`}
 ${btn('audio',sound?'소리 켬':'소리 끔')}</nav></header>${body}`
 on('audio',()=>{sound=!sound;store('sound',sound);$('#audio').textContent=sound?'소리 켬':'소리 끔';if(sound)ping(true)})
 a.bindNav?.()
 if(!keepScroll)window.scrollTo(0,0)
}
const radio=(name,items,val)=>`<div class="choices">${Object.entries(items).map(([k,v])=>`<label><input type="radio" name="${name}" value="${k}" ${k==val?'checked':''}><span>${v}</span></label>`).join('')}</div>`
function home(){
 view(`${a.assignment||''}${g?`<div id="resume" class="banner">${g.done?'지난 판의 저장 상태를 확인해 주세요.':labelFor(g)+' · '+g.rounds.length+'번째 단어'} <a class="btn primary" href="#/${g.done?'result':'play'}">${g.done?'결과 보기':'이어서 구조하기'}</a></div>`:''}
 <section class="home card" id="harbor">
 <svg class="pennants" aria-hidden="true" viewBox="0 0 210 90" fill="none" stroke="var(--navy)" stroke-width="2.5" stroke-linejoin="round">
 <path d="M-5 40Q96 68 204 -8"/><path fill="var(--coral)" d="M5 43l10 32 19-27zM121 35l25 22 2-33z"/>
 <path fill="var(--gold)" d="M44 48l16 30 14-31zM158 19l27 17-4-31z"/>
 <path fill="var(--card)" d="M83 45l21 26 8-33z"/></svg>
 <div class="landscape">${sky()}</div>
 <div class="hero"><small>MY Hangman</small><h1>낱말 구조대</h1>
 <p>열기구가 물에 닿기 전에<br>단어를 맞혀 고양이 나비를 구해요!</p>
 <div id="course"></div>${a.notice||''}${btn('start','바로 구조하기 →','primary')}
 <div class="row">${btn('daily','오늘의 퍼즐','accent')}${btn('choose','범위·놀이 고르기')}</div></div></section>
 <section id="setup" class="setup card" hidden><h2>출동 준비</h2>${a.source}
 <h3>놀이 선택</h3>${radio('mode',{mission:'구조 임무',streak:'연속 도전',class:'교실 모드'},settings.mode)}
 <p id="how"></p><div id="secret" hidden><label>직접 출제 <input id="pw" type="password" autocomplete="off" spellcheck="false" placeholder="비워 두면 무작위로 뽑아요"></label></div>
 <h3>시작 힌트</h3>${radio('clue',clues,settings.clue)}
 <h3>난이도</h3>${radio('level',{1:'쉬움',2:'보통',3:'어려움'},settings.level)}
 <p id="difficulty"></p><div class="row">${btn('launch','구조 시작 →','primary grow')}${btn('puzzle','오늘의 퍼즐','accent')}${btn('closeSetup','접기')}</div></section>
 <footer>${day()} · 오늘의 퍼즐은 같은 범위를 고르면 누구나 같은 순서로 풀어요.</footer>`)
 a.bind()
 function change(){
  for(const k of ['mode','clue','level'])settings[k]=$('input[name='+k+']:checked').value
  settings.level=+settings.level
  $('#how').textContent={mission:'최대 8개 단어를 맞혀요. 남은 기회만큼 점수를 받아요.',streak:'첫 실패까지 몇 번 연속으로 구할 수 있을까요?',class:'두 팀이 번갈아 맞혀요. 새로 연 칸마다 1점이에요.'}[settings.mode]
  $('#secret').hidden=settings.mode!=='class'
  $('#difficulty').textContent=['','기회 7번 · 첫 칸과 끝 칸을 열어 둬요.','기회 7번 · 도움은 종류별로 한 번씩 써요.','기회 5번 · 도움은 하나만 골라요.'][settings.level]
  $('#daily').hidden=$('#puzzle').hidden=settings.mode==='class'
  const range=$('#own')?.checked?'내 단어':['book','lesson','topic','cefr'].map(id=>$('#'+id)?.selectedOptions?.[0]?.textContent).filter(Boolean).join(' · ')
  $('#course').textContent=[range,clues[settings.clue],['','쉬움','보통','어려움'][settings.level]].filter(Boolean).join(' · ')
  $('#start').textContent=settings.mode==='mission'?'바로 구조하기 →':modes[settings.mode]+' 시작 →'
 }
 main.onchange=change;change()
 if(a.notice)$('#start').disabled=$('#daily').disabled=true
 function expand(open){
  $('#setup').hidden=!open;$('#harbor').hidden=open
  if(!open)$('#pw').value=''
  $(open?'#book, #topic, .choices input':'#choose')?.focus?.()
 }
 on('choose',()=>expand(true));on('closeSetup',()=>expand(false))
 if(a.configure?.())expand(true)
 on('launch',()=>launch(settings.mode))
 on('puzzle',()=>launch('daily'))
 on('start',()=>launch(settings.mode))
 on('daily',()=>launch('daily'))
 on('assign',()=>launch('mission',null,true))
}
let loading=false,training=false
const labelFor=game=>modes[game.mode]+(training&&game.mode!=='retry'?' · 연습':'')
async function checkPractice(game){
 if(practice(game,[]))return true
 if(shot)return false
 try{return practice(game,await a.sessions())}catch{return false} // 지난 기록을 못 불러와도 시작해요
}
export async function launch(mode='mission',source,assigned=false){
 if(loading)return
 if(mode==='retry'&&g?.done&&!a.allowed(g))return toast('이 단어장은 지금 사용할 수 없어요.')
 if(g?.done&&saving)return toast('기록을 저장하고 있어요. 잠시만 기다려 주세요.')
 if(g?.done&&!g.saved){go('result');return toast('먼저 지난 결과를 다시 저장해 주세요.')}
 if(g&&!g.saved&&!shot&&!confirm('하던 판을 지우고 새로 시작할까요?'))return
 const choices={...settings},request=serial,button=$(assigned?'#assign':mode==='daily'?($('#setup')?.hidden?'#daily':'#puzzle'):$('#now')?'#now':mode==='retry'?'#retry':$('#setup')?.hidden?'#start':'#launch')
 const label=button?.textContent
 loading=true
 if(button){button.disabled=true;button.textContent='준비 중…'}
 try{
 const secret=mode==='class'?$('#pw')?.value.trim().toLowerCase():''
 if(secret&&!/^[a-z]{3,12}$/.test(secret))return toast('영어 한 단어를 3~12자로 넣어 주세요.')
 const data=secret?{pool:[{w:secret,id:'direct:'+secret,ko:'',en:''}],bookId:'direct'}:source||await a.pool(assigned)
 if(request!==serial)return
 const seed=mode==='daily'?day():shot?'sky42':data.seed??String(Date.now())
 const words=deck(data.pool,seed,['streak','retry'].includes(mode)?Infinity:8)
 if(!words.length)return toast('선택한 범위에 단어가 없어요. 범위를 바꿔 주세요.')
 const game={...choices,mode,seed,clue:secret?'list':choices.clue,words,bookId:data.bookId,lessons:data.lessons||[],rounds:[],start:Date.now(),id:uuid()}
 // An answer card is visible before the final result is saved.
 const discarded=replayOfActive(game,g)
 const repeat=discarded||await checkPractice(game)
 if(request!==serial)return
 // Retry uses the same round rules as mission and daily, including on reload.
 if(discarded&&['mission','daily'].includes(mode))game.mode='retry'
 g=game;training=repeat
 addRound()
 if(shot==='play'&&mode==='mission'){for(const c of new Set(words[0].w)){act(current(),'guess',c);break}for(const c of 'qzxjk')if(!words[0].w.includes(c)){act(current(),'guess',c);break}}
 if(shot==='result'&&mode!=='retry'){
  while(true){
   let r=current()
   if(g.rounds.length%3)act(r,'whole',r.x.w)
   else for(const c of 'abcdefghijklmnopqrstuvwxyz')if(!r.x.w.includes(c))act(r,'guess',c)
   if(g.rounds.length===words.length)break
   addRound()
  }
  finish();return
 }
 store('active',g);go('play')
 }finally{loading=false;if(button){button.disabled=false;button.textContent=label}}
}
function uuid(){
 const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128
 return [...b].map((v,i)=>([4,6,8,10].includes(i)?'-':'')+v.toString(16).padStart(2,'0')).join('')
}
function go(s){if(location.hash==='#/'+s)route();else location.hash='/'+s}
const current=()=>g.rounds.at(-1)
function addRound(){
 let i=g.rounds.length,r=begin(g.words[i],g.level,g.seed+i)
 if(i)r.turn=current().turn
 g.rounds.push(r)
}
const last=()=>g.rounds.length===g.words.length||g.mode==='streak'&&current().status==='lose'
function next(){
 if(g.done||current().status==='play')return
 if(last())return finish()
 addRound();store('active',g);play()
}
const totals=()=>[0,1].map(i=>g.rounds.reduce((s,r)=>s+r.teams[i],0))
const teamText=()=>`하늘 ${totals()[0]} : ${totals()[1]} 바다`
function wordCard(x,i,review=false){
 const r=g.rounds[i]
 const practice=review&&(x.ko||x.en)?`<div class="recall"><b>${esc(mask(x,'ko'))}</b><p lang="en">${esc(mask(x,'en'))}</p><p class="blanks">${'_ '.repeat(x.w.length)}</p>${btn('show'+i,'정답 확인')}</div>`:''
 const gap=review&&r.status==='lose'?[...x.w].map((c,j)=>slots(r)[j]==='_'?'<mark>'+esc(c)+'</mark>':esc(c)).join(''):esc(x.w)
 return `${practice}<div class="word"><h2><span lang="en">${gap}</span> <button class="btn speak" data-i="${i}" aria-label="${esc(x.w)} 발음 듣기">🔊</button></h2><b>${esc(x.pos)} ${esc(x.ko)}</b><p lang="en">${esc(x.en?.replaceAll('~','____'))}</p>${x.ex?`<blockquote>${esc(x.ex)}<br>${esc(x.exKo)}</blockquote>`:''}</div>`
}
function bindSpeech(){
 document.querySelectorAll('.speak').forEach(b=>b.onclick=()=>{
 if(!window.speechSynthesis)return toast('이 브라우저에서 발음을 지원하지 않아요.')
 const u=new SpeechSynthesisUtterance(g.rounds[b.dataset.i].x.w)
 u.lang='en-US';u.rate=.9;u.onerror=e=>{if(e.error!=='interrupted')toast('발음 기능을 확인해 주세요.')}
 speechSynthesis.cancel();speechSynthesis.speak(u)
 })
}
function revealed(r,c){
 return r.level===1&&r.x.w.includes(c)&&![...r.x.w].some((v,i)=>v===c&&slots(r)[i]==='_')
}
function keyboard(r){
 return `<div class="keys">${['qwertyuiop','asdfghjkl','zxcvbnm'].map(row=>`<div>${[...row].map(c=>{
 const mark=whole!==null?'':r.removed.includes(c)?'−':(r.used.includes(c)||revealed(r,c))?(r.x.w.includes(c)?'✓':'×'):''
 return `<button data-c="${c}" class="btn ${mark==='✓'?'good':mark?'bad':''}" ${mark?'disabled':''}>${c.toUpperCase()}<sup>${mark}</sup></button>`
 }).join('')}</div>`).join('')}</div>`
}
function play(before,keepScroll=false){
 const r=current(),x=r.x,school=g.mode==='class',end=r.status!=='play',won=r.status==='win',n=g.rounds.length
 const clue=(g.clue==='list'?[]:g.clue==='both'?['ko','en']:[x[g.clue]?g.clue:'ko']).filter(f=>x[f])
 const pos={n:'명사',v:'동사',adj:'형용사',adv:'부사',prep:'전치사',conj:'접속사',pron:'대명사',det:'한정사','n./ v':'명사·동사'}[x.pos?.replace(/\.$/,'')]||x.pos||'단어'
 let streak=0
 if(won)for(let i=n-1;i>=0&&g.rounds[i].status==='win';i--)streak++
 const letters=whole===null?slots(r):whole.padEnd(x.w.length,'_')
 view(`<section class="board ${school?'classroom':''}"><div class="stats"><strong>${labelFor(g)} · ${n}/${g.words.length}</strong>
 <b>${school?teamText():training?'0점':g.mode==='streak'?g.rounds.filter(t=>t.status==='win').length+'회 성공':score(g.rounds)+'점'}</b><b>기회 ${r.left}/${r.max}</b></div>
 <div class="stage ${end?'ended':''}"><div class="scene">${sky(r)}</div><div class="panel card">
 ${end?`<strong class="${won?'good':'bad'}">${won?'✓ 나비를 구했어요!'+(streak>1?' · '+streak+'번 연속 구조!':''):'풍덩! 오리 튜브에 탔어요.'}</strong>${wordCard(x,n-1)}${btn('next',last()?'단어 정리 보기 →':'다음 →','primary')}`:
 `<div class="meta">${school?(r.turn?'바다':'하늘')+' 팀 차례 · ':''}${clue.length?'<b class="tag">'+clue.map(f=>clues[f]).join(' + ')+'</b> ':''}${esc(pos)} · ${x.w.length}글자</div>
 <div class="hint" tabindex="0">${clue.map(f=>'<span lang="'+f+'">'+esc(mask(x,f)).replaceAll('____','<u>____</u>')+'</span>').join('')||'힌트 없이 도전해요.'}
 ${r.helps.includes('example')?'<div>'+esc(mask(x,'ex'))+'</div>':''}</div>
 <div class="slots" aria-label="단어 빈칸">${[...letters].map((c,i)=>'<span'+(before?.[i]==='_'&&c!=='_'?' class="opened"':'')+'>'+(c==='_'?'':c.toUpperCase())+'</span>').join('')}</div>
 <div class="feedback" aria-live="polite">${whole!==null?'단어 전체를 입력해요.':(r.combo>1&&!school?'<b class="combo">'+r.combo+'연속!</b> ':'')+(esc(r.last)||'자판에서 글자를 골라요.')}</div>`}
 </div></div>${end?'':`<div class="actions">${whole===null?helpOptions(r).map(k=>btn(k,{letter:'한 글자 열기',erase:'3개 지우기',example:'예문 보기'}[k])).join('')+btn('whole','단어 맞히기','accent'):btn('cancel','취소')+btn('back','한 칸 삭제')+btn('submit','정답 확인','primary')}</div>${keyboard(r)}`}</section>`,true,!end&&(keepScroll||!!before))
 bindSpeech();on('next',next)
 for(const k of helpOptions(r))on(k,()=>action(k))
 on('whole',()=>{whole=g.draft='';store('active',g);play(null,true)});on('cancel',()=>type('Escape'))
 on('back',()=>type('Backspace'));on('submit',()=>type('Enter'))
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>type(b.dataset.c))
}
function action(k,v){
 const r=current(),before=r.left,old=slots(r)
 if(r.status!=='play'||g.done)return
 if(!act(r,k,v))return toast('이미 시도한 단어예요.')
 whole=null;delete g.draft;store('active',g);play(old)
 if(k==='example')$('.hint div')?.scrollIntoView?.({block:'nearest'})
 try{ping(before===r.left,r.combo,r.status==='win')}catch{sound=false}
 if(r.status==='win')$('.word')?.classList.add('pop')
}
function type(c){
 if(current().status!=='play'){if(c==='Enter')next();return}
 if(whole!==null){
 if(c==='Enter')return whole.length===current().x.w.length?action('whole',whole):toast(current().x.w.length+'글자를 입력해 주세요.')
 if(c==='Backspace')whole=whole.slice(0,-1)
 else if(c==='Escape')whole=null
 else if(c.length===1&&whole.length<current().x.w.length)whole+=c
 g.draft=whole;store('active',g);play(null,true)
 }else if(c.length===1&&!revealed(current(),c)&&!(current().used+current().removed).includes(c))action('guess',c)
}
window.addEventListener('keydown',e=>{
 if(!$('.board')||!g||g.done||e.ctrlKey||e.altKey||e.metaKey)return
 const code=e.code||''
 let c=code||e.key||''
 if(/^Key[A-Z]$/.test(code))c=code[3].toLowerCase()
 else if(code==='NumpadEnter')c='Enter'
 else if(/^[a-z]$/i.test(e.key||''))c=e.key.toLowerCase()
 if(c==='Enter'&&e.target?.matches?.('button,a'))return
 if(/^[a-z]$/.test(c)||['Backspace','Enter','Escape'].includes(c)){e.preventDefault();if(!e.repeat)type(c)}
})
function finish(){
 const {id,mode,bookId,lessons,level,clue,seed,rounds}=g
 const items=rounds.map(r=>({id:r.x.id,w:r.x.w,ok:r.status==='win',hint:Math.min(2,r.helps.length)}))
 const ok=items.filter(i=>i.ok).length
 g.done={id,mode,bookId,lessons,level,clue,items,ok,total:items.length,sec:Math.round((Date.now()-g.start)/1000),score:mode==='streak'?ok:mode==='class'?totals().reduce((a,b)=>a+b):score(rounds),hints:rounds.reduce((n,r)=>n+r.helps.length,0),extra:{seed,teams:mode==='class'?totals():null,left:rounds.map(r=>r.left),helps:rounds.map(r=>r.helps)}}
 if(training){g.done.mode='retry';g.done.score=0}
 if(store('pending',g))store('active',null)
 go('result')
}
async function save(){
 if(saving||g.saved)return
 saving=true
 const target=g,owner=key
 try{
 if(!shot){
  const adapter=a
  let past=[]
  if(target.done.mode!=='retry')try{past=await adapter.sessions()}catch{} // 못 불러와도 저장은 해요
  if(target.done.mode!=='retry'&&practice(target,past,target.done.items)){
   target.done.mode='retry';target.done.score=0
   if(owner===key&&read('pending')?.id===target.id)store('pending',target)
   if(g===target){
    training=true
    if($('#save'))result()
   }
  }
  await adapter.save(target.done,target.rounds.map(r=>r.x))
 }
 target.saved=true
 if(owner===key&&read('active')?.id===target.id)store('active',null)
 if(owner===key&&read('pending')?.id===target.id)store('pending',null)
 if(g===target&&$('#resume')){g=null;$('#resume').remove()}
 }catch{target.failed=true;if(owner===key)store('pending',target)}
 finally{saving=false;if(g===target&&$('#save'))status()}
}
function status(){
 $('#save').innerHTML=g.saved?(shot?'미리 보기':a.saved):saving?'저장하고 있어요…':'저장하지 못했어요. '+btn('again','다시 저장')
 on('again',()=>{save();status()})
}
function result(){
 const s=g.done,bad=g.rounds.filter(r=>r.status==='lose').map(r=>r.x)
 view(`<section class="summary card"><div class="finishArt">${sky({status:s.ok?'win':'lose'})}</div><div><small>${labelFor(g)} ${s.ok===s.total?'· 전원 구조!':'완료'}</small><h1>${s.total}개 중 ${s.ok}개 성공${s.ok?'!':''}</h1><h2>${g.mode==='class'?teamText()+(training?' · 기록 0점':''):s.score+'점'} · 도움 ${s.hints}회</h2>
 <div id="save" role="status"></div><div class="row">${bad.length?btn('retry','틀린 단어만 다시 하기','primary'):''}<a class="btn" href="#/">처음으로</a></div></div></section>
 <div class="studyHead"><h2>단어 정리</h2>${bad.length?btn('missed','오답만 보기 · '+bad.length):''}${g.rounds.some(r=>r.x.ko||r.x.en)?btn('cover','단어 가리기'):''}</div>
 <p>${bad.length?'다시 연습할 단어부터 모았어요. 노란색 밑줄은 못 연 글자예요.':'모두 구했어요!'} ${g.rounds.some(r=>r.x.ko||r.x.en)?'풀이를 보고 단어를 떠올려 보세요.':'발음을 듣고 따라 읽어 보세요.'}</p>
 <div class="reviews" id="cards">${g.rounds.map((r,i)=>({r,i})).sort((a,b)=>a.r.status.localeCompare(b.r.status)).map(({r,i})=>`<article id="item${i}" class="card"><b class="${r.status==='win'?'good':'bad'}">${r.status==='win'?'✓ 성공':'× 다시 연습'} · 남은 기회 ${r.left}</b>${wordCard(r.x,i,true)}</article>`).join('')}</div>`)
 on('missed',()=>{
  const only=$('#cards').classList.toggle('only')
  $('#missed').textContent=only?'전체 보기':'오답만 보기 · '+bad.length
 })
 on('cover',()=>{
  const hide=$('#cards').classList.toggle('covered')
  $('#cover').textContent=hide?'모두 펼치기':'단어 가리기'
  document.querySelectorAll('.revealed').forEach(el=>el.classList.remove('revealed'))
 })
 g.rounds.forEach((r,i)=>on('show'+i,()=>$('#item'+i).classList.add('revealed')))
 bindSpeech();on('retry',()=>launch('retry',{pool:bad,bookId:g.bookId,lessons:g.lessons}))
 if(!g.saved&&!g.failed)save()
 status()
}
async function route(){
 main.onchange=null;whole=null
 const path=location.hash.slice(2),id=++serial
 if(g?.saved&&path!=='result')g=null
 if(g?.done&&path==='play'){
  window.history?.replaceState(null,'','#/result')
  return result()
 }
 if(path==='play'&&g&&!g.done){whole=g.draft??null;return play()}
 if(path==='result'&&g?.done)return result()
 if(path==='result'||path==='play')window.history?.replaceState(null,'','#/')
 if(path==='records'){
 view('<p>기록을 불러오고 있어요…</p>')
 const {sessions,wrong,rank}=await a.records()
 if(id!==serial)return
 view(`<section class="card pad"><h2>내 기록</h2>${wrong.length?btn('review','틀린 단어 다시 구하기 · '+wrong.length,'primary'):'다시 구할 단어가 없어요.'}
 ${sessions.length?sessions.map(s=>`<p>${day(Date.parse(s.at))} · ${modes[s.mode]||'구조'} · ${s.ok}/${s.total} 성공 · ${s.score}점</p>`).join(''):'<p>첫 구조에 도전해 보세요!</p>'}
 ${rank?'<h2>주간 순위</h2>'+rank.map(t=>`<p>${t.rank}위 · ${esc(t.nick)} ${t.me?'(나)':''} · ${t.score}점</p>`).join(''):''}<a class="btn" href="#/">처음으로</a></section>`)
 on('review',()=>launch('retry',{pool:wrong,bookId:'review'}));return
 }
 if(await a.route?.(path)||id!==serial)return
 home()
}
export function disconnect(){
 serial++;window.onhashchange=null;g=null;key=null
}
export async function init(adapter){
 serial++
 settings={mode:'mission',level:2,clue:'en'}
 a=adapter;key='hangman:'+a.key+':';sound=read('sound')??true
 g=shot?null:read('pending')||read('active')
 if(g&&(!Array.isArray(g.words)||!g.words.every(x=>/^[a-z]{3,12}$/.test(x.w))||!g.rounds?.every(r=>/^[a-z]{3,12}$/.test(r.x?.w))||!g.rounds?.length||!modes[g.mode]||!g.done&&!a.allowed(g)))g=null
 if(g?.draft!=null&&!/^[a-z]{0,12}$/.test(g.draft))delete g.draft
 const request=serial
 const repeat=g&&(g.done?g.done.mode==='retry'||practice(g,[]):await checkPractice(g))
 if(request!==serial)return
 training=!!repeat
 if(g?.done&&training){g.done.mode='retry';g.done.score=0}
 if(g)settings={mode:['class','streak'].includes(g.mode)?g.mode:'mission',level:g.level,clue:g.clue}
 window.onhashchange=()=>route().catch(error)
 if(shot){home();return launch('mission')}
 if(g&&(!location.hash||g.done&&location.hash==='#/play')&&!shot)return go(g.done?'result':'play')
 await route()
}
export function error(e){console.error(e);main.innerHTML='<p>자료를 불러오지 못했어요. 연결을 확인해 주세요.</p>'+btn('reload','다시 열기');on('reload',()=>location.reload())}

