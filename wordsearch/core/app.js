import {make,snap,mark,result,points} from './engine.js'
export const $=s=>document.querySelector(s), main=$('main'), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const options=a=>a.map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')
export const day=()=>new Date(Date.now()+32400000).toISOString().slice(0,10)
const shot=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).get('shot')
let resetBoard,loading=false,api,g,key,timer,ctx,sound=true,focusIndex=0
const btn=(id,t)=>`<button class="btn" id="${id}">${t}</button>`
export const fox=()=>`<svg class="orbit" viewBox="0 0 420 350" aria-hidden="true">
<defs><path id="spark" d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12" fill="var(--marker)"/></defs>
<ellipse cx="210" cy="180" rx="219" ry="96" transform="rotate(-29 210 180)" fill="none" stroke="var(--sky)" stroke-dasharray="5 9" opacity=".6"/>
<use href="#spark" x="87" y="105"/><use href="#spark" x="270" y="27"/><use href="#spark" x="376" y="244"/><use href="#spark" x="47" y="264"/>
<g transform="translate(350 69) rotate(-24)"><circle r="31" fill="var(--mint)"/><path d="M-30-6C-98 11 98 11 30-6" stroke="var(--sheet)" stroke-width="7" fill="none"/></g>
<path d="M248 302Q386 329 350 166Q340 208 304 217T248 302" fill="var(--orange)"/><path d="M350 166Q356 201 353 228L338 218L331 234L309 215Q342 200 350 166" fill="var(--sheet)"/>
<g transform="rotate(7 200 140)" stroke="var(--pen)" stroke-width="5" stroke-linejoin="round">
<circle cx="198" cy="131" r="106" fill="var(--sky)" stroke="var(--sheet)" stroke-width="10"/>
<path d="M113 104Q129 57 180 47" fill="none" stroke="var(--sheet)" stroke-width="10" stroke-linecap="round"/>
<path d="M121 120L128 61Q150 65 170 91Q195 84 222 91Q245 64 268 62L275 119Q319 203 198 206Q78 205 121 120" fill="var(--orange)"/>
<path d="M113 143Q147 124 197 163Q245 124 283 143Q281 202 198 202Q113 201 113 143" fill="var(--sheet)" stroke="none"/>
<path d="M136 100L139 79L155 96M239 96L258 79L260 101" fill="var(--pink)" stroke="none"/>
<ellipse cx="161" cy="134" rx="5" ry="8"/><ellipse cx="233" cy="134" rx="5" ry="8"/>
<path d="M189 149H205L197 156Z"/><path d="M184 162Q197 176 210 162" fill="none" stroke-linecap="round"/>
</g>
<g transform="translate(71 196) rotate(-6)" stroke="var(--pen)" stroke-width="5">
<rect width="239" height="139" rx="20" fill="var(--sheet)"/>
<path d="M28 69H162" stroke="var(--marker)" stroke-width="37" stroke-linecap="round"/>
<g stroke="none" text-anchor="middle" style="font:bold 27px monospace;letter-spacing:0">
<text x="30 75 120 165 210" y="40">MOUNP</text><text x="30 75 120 165 210" y="79">STARE</text><text x="30 75 120 165 210" y="118">CLWOD</text></g>
<rect x="-15" y="-10" width="43" height="28" rx="14" fill="var(--orange)"/><rect x="211" y="-10" width="43" height="28" rx="14" fill="var(--orange)"/></g></svg>`
export const brand='<a href="#/" class="brand"><img src="assets/myeverse/logo.svg" width="34" alt="MYeVerse"> <b class="brand-title">MY Word Search</b></a>'
export function boot(a){
 api=a;key=document.documentElement.dataset.app+':'+a.user
 sound=localStorage.getItem(key+':sound')!=='off'
 $('header').innerHTML=`${brand}<nav><a href="#/history">내 기록</a>${a.nav}<a href="guide.html" target="_blank">도움말</a></nav>`
 window.onhashchange=route
 if(!a.empty&&(shot==='play'||shot==='result')){
  window.history.replaceState(null,'','#/demo')
  home();start(shot)
 }else route()
}
function resumeGame(){
 try{
 const game=JSON.parse(localStorage.getItem(key))
 if(!game)return null
 const {n,words,board,focus=0}=game
 if(!Number.isInteger(n)||n<8||n>18||!Array.isArray(board)||board.length!==n*n||
    !board.every(c=>typeof c==='string'&&/^[a-z]$/.test(c))||
    !Array.isArray(words)||!words.length||!Number.isInteger(focus)||!words[focus]||
    !Number.isFinite(game.started)||api.hidden?.(game.bookId)||
    !words.every(w=>Array.isArray(w.path)&&w.path.length>=3&&w.path.map(i=>board[i]).join('')===w.w&&Number.isInteger(w.hint)&&w.hint>=0&&w.hint<=3))return null
 return game
 }catch{return null}
}
function route(){
 resetBoard?.();resetBoard=null;loading=false
 clearInterval(timer);scrollTo(0,0)
 const r=location.hash.slice(2)
 $('#print').innerHTML=''
 if(r==='play'&&localStorage.getItem(key)){
  g=resumeGame()
  if(!g){
   localStorage.removeItem(key);return home()
  }
  focusIndex=g.focus??Math.max(0,g.words.findIndex(w=>!w.done));play()
 }
 else if(r==='history')historyPage()
 else if(r==='result'){
  if(!g?.session){try{g=JSON.parse(localStorage.getItem(key+':last'))}catch{g=null}}
  if(g?.session&&g.words?.length&&!api.hidden?.(g.bookId))finish(true)
  else home()
 }
 else if(!api.page(r)){
 home()
 if(r==='paper'&&!api.empty)$('#worksheet').onclick()
 }
}
// 이번 주(월요일부터, 한국 시간)에 이미 한 것과 단어가 똑같은 판과 틀린 단어 복습은 연습: 기록은 남기고 점수는 0점
const monday=()=>{const t=Date.now()+32400000,d=Math.floor(t/864e5);return (d-(d+3)%7)*864e5-32400000}
export const seenAll=(words,rows)=>rows.some(s=>!(Date.parse(s.at)<monday())&&s.items?.length===words.length&&words.every(w=>s.items.some(x=>x.w===w.w)))
const practice=g=>g.practice||g.mode==='retry'
const foundCount=words=>words.filter(w=>w.done&&w.hint!==3).length
export function home(custom=false){
 const resume=resumeGame()
 if(!resume)localStorage.removeItem(key)
 main.innerHTML=`${custom?'':api.assignment}
 ${custom?'<a href="#/">‹ 홈으로</a>':`<section class="cover launch"><div>
 <small>✦　낱말 찾기</small><h1>MY Word Search</h1>
 <p>영어 단서를 읽고 떠오른 단어를<br>별자리처럼 쭉 이어 보세요.</p>
 ${resume?`<a class="btn lift" href="#/play">이어서 풀기 · ${foundCount(resume.words)}/${resume.words.length} →</a>`:''}
 ${api.empty?'':`<button class="btn ${resume?'':'lift'}" id="quick">${resume?'새 판 시작':'바로 시작'} →</button>
 <div class="intro">8 × 8 · 영영풀이 · 최대 6개</div>`}
 </div>${fox()}</section>`}
 <div id="note" role="status"></div>
 ${custom?'':'<div class="shortcuts"><button class="btn" id="daily">✦ 오늘의 퍼즐</button><button class="btn" id="choose" aria-expanded="false" aria-controls="settings">단계와 힌트 고르기 ＋</button><button class="btn" id="worksheet">학습지 인쇄</button></div>'}
 <section id="settings" class="card setup" ${custom||api.empty?'':'hidden'}>${custom?api.custom:api.source}
 <div class="row"><label>단계<select id="level"><option value="1">8 × 8 · 6개 · 가로와 세로</option><option value="2">10 × 10 · 8개 + 대각선</option><option value="3">12 × 12 · 10개 + 거꾸로</option><option value="4">14 × 14 · 12개 · 8방향</option></select></label>
 <label>놀이 방식<select id="mode"><option value="play">보통</option><option value="time">시간 도전 · 3분</option><option value="daily">오늘의 퍼즐</option></select></label></div>
 <fieldset><legend>힌트 방식</legend>${['단어 목록','한국어 뜻','영영풀이','뜻 + 영영풀이'].map((s,i)=>`<label><input type="radio" name="clue" value="${['list','ko','en','both'][i]}" ${i===2?'checked':''}><span>${s}</span></label>`).join('')}</fieldset>
 <p>고른 범위에 단어가 적으면 찾을 단어 수도 줄어들어요.</p>
 <div class="actions"><button id="go" class="btn primary">찾기 시작</button>${btn('paper','인쇄')}${custom?btn('copy','링크 복사'):''}</div>
 </section>`
 if(!custom){
 const reveal=()=>{
 const panel=$('#settings')
 panel.hidden=false;$('#choose').setAttribute('aria-expanded','true')
 $('#choose').textContent='고르기 접기 −'
 panel.scrollIntoView?.({block:'nearest'})
 }
 $('#choose').onclick=()=>{
 if($('#settings').hidden)return reveal()
 $('#settings').hidden=true;$('#choose').setAttribute('aria-expanded','false')
 $('#choose').textContent='단계와 힌트 고르기 ＋'
 }
 $('#worksheet').onclick=()=>{reveal();$('#paper').focus?.();$('#note').textContent='범위와 힌트를 고른 뒤 아래의 인쇄를 눌러 주세요.'}
 if(api.empty)$('.shortcuts').hidden=true
 else{
 $('#quick').onclick=()=>start('quick')
 $('#daily').onclick=()=>start('daily')
 }
 }
 if(api.init(custom)===false)return
 $('#go').onclick=()=>start()
 $('#paper').onclick=()=>start('print')
}
export const config=()=>({level:+$('#level').value,mode:$('#mode').value,clue:$('input:checked[name=clue]').value})
export async function start(action='',preset){
 if(loading)return
 const note=$('#note')
 loading=note
 note.textContent='글자판을 만들고 있어요…'
 try{
 const quick=['daily','quick'].includes(action)
 const c=quick?{mode:action==='daily'?'daily':'play',level:1,clue:'en'}:config()
 const src=await (preset?preset():quick?api.quick():api.pool())
 if(!note.isConnected||loading!==note)return
 if(action!=='print'&&!['play','result'].includes(action)&&localStorage.getItem(key)&&!confirm('진행 중인 판을 지우고 새로 시작할까요?')){note.textContent='';return}
 const seed=action==='play'||action==='result'?77:src.fixedSeed??(c.mode==='daily'?day():src.seed??Date.now())
 const game={...make(src.words,c.level,seed),...c,title:src.title||"낱말 찾기",bookId:src.bookId,lessons:src.lessons||[],started:Date.now()}
 if(action==='print'){note.textContent='문제와 정답을 한 장씩 인쇄해요.';return paper(game)}
 if(!['play','result'].includes(action)){
 const rows=await Promise.resolve().then(()=>api.history()).catch(()=>[])
 if(!note.isConnected||loading!==note)return
 if(seenAll(game.words,rows))game.practice=true
 }
 begin(game,['play','result'].includes(action)?action:'')
 }catch(e){note.textContent=e.message;note.scrollIntoView?.({block:'nearest'})}finally{if(loading===note)loading=false}
}
function begin(game,demo){
 g=game;focusIndex=0
 if(demo){
 g.demo=true;g.best=g.streak=Math.min(demo==='play'?2:g.words.length-1,g.words.length);g.words.slice(0,demo==='play'?2:-1).forEach(w=>w.done=true);focusIndex=Math.max(0,g.words.findIndex(w=>!w.done))
 if(demo==='result')return finish()
 play();return
 }
 persist()
 if(location.hash==='#/play')route();else location.hash='/play'
}
function persist(){if(!g.demo)localStorage.setItem(key,JSON.stringify({...g,focus:focusIndex}))}
const definition=w=>esc(w.en?.replaceAll('~','____'))
function clue(w,c,show=false){
 const answer=show||c==='list'?'<strong>'+esc(w.w.toUpperCase())+'</strong>':'<b aria-label="'+w.w.length+'글자">'+'_ '.repeat(w.w.length).trim()+'</b>'
 const ko=c==='ko'||c==='both'||(c==='en'&&!w.en)
 return answer+(ko?'<span>'+esc(w.ko)+'</span>':'')+((c==='en'||c==='both')&&w.en?'<span lang="en">'+definition(w)+'</span>':'')
}
function board({board,n}){
 return `<div class="grid" aria-label="낱말 글자판" style="--n:${n}">${board.map(c=>`<span>${c.toUpperCase()}</span>`).join('')}<svg viewBox="0 0 ${n} ${n}" aria-label="선택한 글자와 찾은 단어"></svg></div>`
}
function line(n,a,b,i=0){
 return `<line x1="${a%n+.5}" y1="${Math.floor(a/n)+.5}" x2="${b%n+.5}" y2="${Math.floor(b/n)+.5}" class="c${i%5}"/>`
}
const strokes=(game,all=false)=>game.words.map(({done,path:p},i)=>all||done?line(game.n,p[0],p.at(-1),i):'').join('')
function play(){
 clearInterval(timer)
 main.innerHTML=`<div class="toolbar"><a href="#/">‹ 홈</a><strong id="progress"></strong><time></time>${btn('sound',sound?'소리 켬':'소리 끔')}${btn('end','끝내기')}</div>
 <div class="game">${board(g)}<section class="card clues"><div class="tools">${btn('prev','‹')}<b aria-live="polite" id="target"></b>${btn('next','›')}${btn('help','도움')}</div><div id="list"></div></section></div><div id="feedback" role="status">${practice(g)?"연습 · ":""}${g.mode==='time'?"3분 도전 · ":g.mode==='daily'?"오늘의 퍼즐 · ":""}${g.words.length}개를 찾아요. 양 끝을 누르거나 그어 보세요.</div>`
 $('#end').onclick=()=>{if(confirm('여기까지 풀고 단어를 정리할까요?'))finish()}
 $('#sound').onclick=e=>{sound=!sound;localStorage.setItem(key+':sound',sound?'on':'off');e.target.textContent=sound?'소리 켬':'소리 끔'}
 const grid=$('.grid'),svg=$('.grid svg'),words=g.words
 let a=null,pointer=null,second=false
 const list=$('#list')
 function revealActive(){
 const active=$('#list .active')
 if(active.offsetTop<list.scrollTop||active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=active.offsetTop
 }
 function restore(){
 a=pointer=null
 const w=words[focusIndex]
 draw(!w.done&&w.hint?line(g.n,w.path[0],w.path[w.hint-1],4):'')
 }
 function resize(){restore();revealActive()}
 window.addEventListener?.('resize',resize)
 resetBoard=()=>window.removeEventListener?.('resize',resize)
 function draw(temp=''){
 svg.innerHTML=strokes(g)+temp
 }
 function update(i){
 focusIndex=(i+words.length)%words.length
 const w=words[focusIndex]
 $('#progress').textContent=foundCount(words)+' / '+words.length
 $('#target').textContent=(focusIndex+1)+'번 '+(w.done?w.hint===3?'답 공개':'찾았어요':'찾는 중')
 $('#prev').setAttribute('aria-label','이전 힌트')
 $('#next').setAttribute('aria-label','다음 힌트')
 $('#help').textContent=w.done?'발음 듣기':['첫 글자 −25점','방향 −25점','답 보기 −50점'][w.hint]
 $('#list').innerHTML=words.map((x,j)=>`<button class="${j===focusIndex?'active':''} ${x.done?'found':''}" data-pair="${Math.floor(j/2)===Math.floor(focusIndex/2)}" aria-pressed="${j===focusIndex}" data-i="${j}">${x.done?x.hint===3?'답 공개 ':'✓ ':j+1+'. '}${clue(x,g.clue,x.done)}</button>`).join('')
 revealActive();restore();persist()
 }
 $('#list').onclick=e=>{const b=e.target.closest('button');if(b)update(+b.dataset.i)}
 $('#prev').onclick=()=>update(focusIndex-1);$('#next').onclick=()=>update(focusIndex+1)
 function found(w){
 a=null
 const hit=w.hint!==3
 g.streak=hit?(g.streak||0)+1:0
 g.best=Math.max(g.best||0,g.streak)
 const last=words.every(x=>x.done)
 const feedback=$('#feedback')
 feedback.textContent=(hit?(g.streak>1?g.streak+'연속! ':'✓ ')+'+'+points(w.hint)+'점 · ':'답 공개 · ')+w.w+'　'+w.ko
 if(hit){
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 feedback.animate?.([{transform:'translateY(6px)',opacity:.3},{transform:'none',opacity:1}],280)
 w.path.forEach((k,j)=>grid.children[k].animate?.([{transform:'scale(1)'},{transform:'scale(1.26)'},{transform:'scale(1)'}],{duration:240,delay:j*20}))
 }
 if(sound&&ctx){
 const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
 const f=490+Math.min(6,g.streak)*65,d=last ? .41 : .2
 o.connect(v).connect(ctx.destination)
 o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(last?2:1.5),t+d*.55)
 v.gain.setValueAtTime(.042,t);v.gain.exponentialRampToValueAtTime(.001,t+d)
 o.start();o.stop(t+d)
 }
 }
 const i=words[focusIndex].done?words.findIndex(x=>!x.done):focusIndex
 if(i<0){g.finalWord=hit?w.w:'';return finish()}
 update(i)
 }
 let lastHelp=-Infinity
 $('#help').onclick=e=>{
 if(g.session)return
 if(e?.detail>0){
 const now=performance.now()
 if(e.detail>1||now-lastHelp<350)return
 lastHelp=now
 }
 if(expired())return finish()
 const w=words[focusIndex]
 if(w.done)return speak(w.w)
 if(++w.hint===3){w.done=true;return found(w)}
 update(focusIndex)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)svg.lastElementChild.animate([{opacity:.1},{opacity:1}],{duration:240,iterations:2})
 $('#feedback').textContent=w.hint===1?'첫 글자를 표시했어요.':'첫 두 글자를 따라가세요.'
 }
 function cell(e){
 const r=grid.getBoundingClientRect(),k=x=>Math.max(0,Math.min(g.n-1,Math.floor(x*g.n/r.width)))
 return k(e.clientX-r.left)+k(e.clientY-r.top)*g.n
 }
 grid.onpointerdown=e=>{
 if(pointer!==null||e.button>0||e.isPrimary===false||g.session)return
 if(sound&&window.AudioContext){try{ctx??=new AudioContext();ctx.resume()}catch{ctx=null}}
 grid.setPointerCapture(e.pointerId);pointer=e.pointerId
 second=a!==null;a??=cell(e);draw(line(g.n,a,snap(g.n,a,cell(e)),4))
 }
 grid.onpointermove=e=>{if(pointer===e.pointerId)draw(line(g.n,a,snap(g.n,a,cell(e)),4))}
 grid.onpointercancel=grid.onlostpointercapture=e=>{if(e.pointerId===pointer)restore()}
 grid.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 if(expired())return finish()
 pointer=null
 const b=snap(g.n,a,cell(e))
 if(a===b){
 if(second)restore()
 return
 }
 const w=mark(g,a,b);a=null
 if(w)found(w)
 else{g.streak=0;update(focusIndex);$('#feedback').textContent='아직 찾지 않은 단어의 양 끝을 짚어 보세요.'}
 }
 update(focusIndex)
 function expired(){return g.mode==='time'&&Date.now()-g.started>=180000}
 function tick(){
 const t=Math.floor((Date.now()-g.started)/1000),s=g.mode==='time'?180-t:t
 if(expired())return finish()
 $('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 }
 timer=setInterval(tick,500);tick()
}
function speak(w){
 if(!window.speechSynthesis)return alert('이 기기는 음성 읽기를 지원하지 않아요.')
 const u=new SpeechSynthesisUtterance(w);u.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(u)
}
function finish(revisit=false){
 resetBoard?.();resetBoard=null
 clearInterval(timer)
 const {mode,bookId,lessons,clue,level}=g
 if(!revisit){
 if(g.session)return
 const id=crypto.randomUUID?.()??'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
 const r=crypto.getRandomValues(new Uint8Array(1))[0]&15
 return (c==='x'?r:(r&3)|8).toString(16)
 })
 g.session={...result(g),mode,bookId,lessons,clue,level,id,sec:Math.min(mode==='time'?180:Infinity,Math.floor((Date.now()-g.started)/1000))}
 if(practice(g))Object.assign(g.session,{mode:'retry',score:0})
 if(bookId==='custom')g.session.custom=g.words.map(({id,w,ko,en})=>({id,w,ko,en}))
 if(!g.demo){
  localStorage.removeItem(key)
  const {board,...review}=g
  try{localStorage.setItem(key+':last',JSON.stringify(review))}catch{localStorage.removeItem(key+':last')}
  window.history.replaceState(null,'','#/result')
 }
 }
 const s=g.session
 const perfect=s.ok===s.total
 const ordered=g.words.map((w,i)=>({w,i,ok:s.items[i].ok})).sort((a,b)=>Number(a.ok)-Number(b.ok))
 main.innerHTML=`<section class="cover finish"><div><small class="stars" aria-label="별 ${s.extra.stars}개">${'★'.repeat(s.extra.stars)+'☆'.repeat(3-s.extra.stars)}</small>
 <h1>${perfect?'모두 찾았어요!':s.ok+'개 찾았어요'} </h1>
 ${g.finalWord?`<p>마지막 단어 · ${esc(g.finalWord.toUpperCase())}</p>`:''}<b>${practice(g)?'연습':s.score+'점'}</b> · ${s.ok}/${s.total}개 · 도움 ${s.hints}회${g.best>1?' · 최고 '+g.best+'연속':''}
 </div><div><div id="save" role="status"></div><a href="#/">새 판 고르기 →</a></div></section>
 <div class="review"><h2>단어 정리</h2>
 ${perfect?'':btn('again','틀린 단어만 다시 하기')}
 </div><div class="review"><span>풀이를 읽고 단어를 떠올려 보세요.</span>${btn('hide','단어 가리기')}</div>
 <section class="card recap">${ordered.map(({w,i,ok})=>`<article>
 <div class="entry"><b class="${ok?'right':'miss'}">${ok?'✓ 정답':w.hint===3?'답 공개':'못 찾음'}</b>
 <button class="answer" data-answer="${i}">${esc(w.w)}</button>
 <button aria-label="${i+1}번 발음 듣기" data-say="${esc(w.w)}">🔊</button> ${esc(w.ko)}</div>
 ${w.en?`<div lang="en">${definition(w)}</div>`:''}
 ${w.ex?`<div class="example"><div lang="en">${esc(w.ex).replaceAll('~','____')}</div>${w.exKo?`<details><summary>예문 해석</summary>${esc(w.exKo)}</details>`:''}</div>`:''}
 </article>`).join('')}</section>`
 function mask(b,hidden){
 const w=g.words[+b.dataset.answer]
 b.textContent=hidden?'_ '.repeat(w.w.length).trim():w.w
 b.setAttribute('aria-label',hidden?'단어 확인하기':w.w+' 가리기')
 b.closest('article').querySelector('.example')?.toggleAttribute('hidden',hidden)
 }
 const answers=main.querySelectorAll('[data-answer]')
 answers.forEach(b=>b.onclick=()=>mask(b,!b.textContent.startsWith('_')))
 let hidden=false
 $('#hide').onclick=()=>{
 hidden=!hidden
 answers.forEach(b=>mask(b,hidden))
 $('#hide').textContent=hidden?'모두 확인하기':'단어 가리기'
 }
 scrollTo(0,0)
 main.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say))
 if($('#again'))$('#again').onclick=()=>retry(s,g.words)
 if(!g.demo){
 if(!revisit)save(s,$('#save'))
 else if(saving.has(key+':pending:'+s.id))save(s,$('#save'))
 else if(localStorage.getItem(key+':pending:'+s.id))offerSave(s,$('#save'))
 }
}
function offerSave(s,el){
 el.innerHTML='저장하지 못했어요. '+btn('resave','다시 저장')
 el.querySelector('button').onclick=()=>save(s,el)
}
const saving=new Map()
async function save(s,el){
 const k=key+':pending:'+s.id
 el.textContent='저장하고 있어요…'
 if(!saving.has(k)){
 try{localStorage.setItem(k,JSON.stringify(s))}catch{}
 const request=api.save(s).then(()=>localStorage.removeItem(k))
 saving.set(k,request)
 }
 try{await saving.get(k);el.textContent='저장했어요.'}
 catch{offerSave(s,el)}finally{saving.delete(k)}
}
function retry(s,pool){
 if(localStorage.getItem(key)&&!confirm('진행 중인 판을 대신해 복습을 시작할까요?'))return
 try{begin({...make(pool.filter(w=>s.items.some(x=>!x.ok&&x.id===w.id)),s.level,Date.now()),mode:'retry',bookId:s.bookId,lessons:s.lessons,clue:s.clue,started:Date.now()})}catch(e){alert(e.message)}
}
async function historyPage(){
 main.innerHTML='<h1>내 기록</h1><section class="card" id="records">기록을 불러오고 있어요…</section>'
 const box=$('#records')
 let failed=false
 const list=await api.history().catch(()=>{failed=true;return []})
 box.innerHTML=list.map((s,i)=>`<article>${new Date(Date.parse(s.at)+32400000).toISOString().slice(0,10)} · ${s.level}단계　${s.ok}/${s.total}개　<strong>${s.mode==='retry'?'연습':s.score+'점'}</strong> ${s.ok<s.total?btn('r'+i,'오답 다시 하기'):''}</article>`).join('')||(failed?'기록을 불러오지 못했어요. 다시 시도해 주세요.':'아직 기록이 없어요.')
 list.forEach((s,i)=>{const b=box.querySelector('#r'+i);if(b)b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{const pool=await api.review(s);if(box.isConnected)retry(s,pool)}catch(e){alert(e.message)}finally{b.disabled=false}}})
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(key+':pending:'))){
 let s
 try{s=JSON.parse(localStorage.getItem(k))}catch{continue}
 if(!s?.id||!Array.isArray(s.items))continue
 const el=document.createElement('div');box.prepend(el);if(saving.has(k)){save(s,el);continue}el.innerHTML=esc(s.score)+'점 · '+btn('retrySave'+esc(s.id),'다시 저장');el.querySelector('button').onclick=()=>save(s,el)
 }
}
function paper(game){
 $('#print').classList.toggle('dense',game.words.length>8)
 $('#print').innerHTML=[false,true].map(all=>`<section><h2>MY Word Search　${all?'정답':'___학년 ___반 ___번　이름 __________'}</h2>
 <div class="directions">${esc(game.title)} · ${game.words.length}개 · ${['','→ ↓','→ ↓ ↘ ↙','가로·세로·대각선 양방향','가로·세로·대각선 양방향'][game.level]}　${all?'시작 위치는 위에서부터 행, 왼쪽부터 열이에요.':'단어를 찾아 양 끝을 선으로 이으세요.'}</div>${board(game)}<div class="columns">${game.words.map((w,i)=>`<div>${i+1}. ${all?`<strong>${esc(w.w.toUpperCase())}</strong> (${Math.floor(w.path[0]/game.n)+1}행 ${w.path[0]%game.n+1}열) · ${esc(w.ko)}`:clue(w,game.clue)}</div>`).join('')}</div></section>`).join('')
 $('#print section:last-child svg').innerHTML=strokes(game,true)
 // Measure at A4 content width, including actual font wrapping.
 const root=$('#print')
 root.classList.add('measuring')
 try{
 for(const page of root.querySelectorAll('section')){
 const columns=page.querySelector('.columns')
 for(let pt=9;pt>=7&&page.scrollHeight>page.clientHeight;pt-=.5){
 columns.style.fontSize=pt+'pt'
 columns.style.lineHeight='1.16'
 }
 if(page.scrollHeight>page.clientHeight){
 const grid=page.querySelector('.grid')
 const room=grid.offsetHeight-(page.scrollHeight-page.clientHeight)-6
 page.style.setProperty('--size',Math.max(260,room)+'px')
 }
 }
 }finally{root.classList.remove('measuring')}
 window.print()
}
