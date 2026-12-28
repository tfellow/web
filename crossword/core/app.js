const source=await import(new URL('source.js',document.baseURI))
import {generate,grade,targets,isPractice} from './engine.js'
import {$,main,btn,esc,get,put,tell,day,temporary,illustration} from './ui.js'
let g,profile,scope,sound=get('sound',true),ctx,shot=['localhost','127.0.0.1'].includes(location.hostname)&&['play','result'].find(v=>v===new URLSearchParams(location.search).get('shot'))
const lane=window.frameElement?.dataset.lane
let preview=false,busy=false,showKo=false,largeKeys=get('largeKeys',true),lastTyped
const read=(k,d)=>get(scope+k,d),write=(k,v)=>put(scope+k,v)
const sizes=['미니','보통','큰 판'],clues={en:'영영풀이',ko:'한국어 뜻',both:'둘 다'}
const label=t=>t.num+(t.d===1?' 가로':' 세로')
const en=t=>(t.en||'').replaceAll('~','____')
const clue=(t,type=g.clue)=>esc(type==='ko'||!t.en?t.ko:en(t))
const done=t=>t.keys.every(k=>g.input[k])
function chime(step=0){
 if(!sound||!window.AudioContext)return
 try{
 ctx??=new AudioContext()
 ctx.resume()
 const osc=ctx.createOscillator(),vol=ctx.createGain()
 osc.frequency.value=580+Math.min(step,5)*90;vol.gain.value=.045;vol.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.25)
 osc.connect(vol).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.26)
 }catch{sound=false;tell('효과음을 재생할 수 없어 소리를 껐어요.')}
}
function popup(html){
 $('dialog').innerHTML=html+btn('close','닫기')
 $('dialog').showModal()
}
function go(path){
 $('dialog').close()
 if(location.hash==='#/'+path)route()
 else location.hash='/'+path
}
function nav(play=false){
 if(lane){
 $('header a')?.replaceWith(Object.assign(document.createElement('strong'),{textContent:lane+'번'}))
 $('nav').innerHTML=play?btn('list','힌트 목록')+btn('sound',sound?'효과음 끄기':'효과음 켜기'):'채점 완료'
 return
 }
 $('nav').innerHTML=play?btn('list','힌트 목록')+btn('menu','더 보기'):
 '<a href="#/records">내 기록</a>'+profile.links+'<a href="guide.html" target="_blank">설명서</a>'
}
const group=(name,items,initial)=>'<div class="group">'+Object.entries(items).map(([v,s])=>`<label><input type="radio" name="${name}" value="${v}" ${v==initial?'checked':''}><span>${s}</span></label>`).join('')+'</div>'
function streak(){
 let d=read('days',[]),now=Date.now(),n=0
 if(!d.includes(day(now)))now-=86400000
 while(d.includes(day(now-n*86400000)))n++
 return n
}
function home(){
 const old=read('game'),pending=read('pending',[])
 const today=read('days',[]).includes(day())
 main.innerHTML=profile.task()+ (pending.length?btn('save','저장하지 못했어요 · 다시 저장 ('+pending.length+')'):'')+
 `<section class="front">
 <div class="edition"><b>MYeVerse　 /　 영어 낱말 신문</b><time>${day().replaceAll('-',' . ')}</time></div>
 <div class="lead"><div><h1>MY Crossword</h1>
 <p>한 단어를 풀면, 다음 단어의 힌트가 돼요.</p>
 <small>오늘의 미니　·　하루 한 판　 /　 ${streak()}일 연속 성공</small>
 <div class="row">${old?btn('resume','이어서 풀기　'+old.entries.filter(t=>t.keys.every(k=>old.input[k])).length+' / '+old.entries.length+' →','jump'):''}
 ${btn('daily',today?'오늘 완료 ✓　다시 풀기':old?'오늘의 미니':'오늘의 미니 풀기 →',old?'':'jump')}</div></div>${illustration()}</div></section>
 <details class="pick"><summary>새 퍼즐 고르기 <small>단어 범위 · 크기 · 힌트 · 인쇄</small></summary>
 <div class="settings"><div><h3>단어 범위</h3>${profile.selector()}</div>
 <div><h3>크기</h3>${group('level',{1:'미니 6개',2:'보통 10개',3:'큰 판 15개'},1)}</div>
 <div><h3>힌트</h3>${group('clue',clues,'both')}</div></div>
 <div class="row">${btn('start','퍼즐 시작 →','primary grow')+btn('print','인쇄')}</div></details>
 <div class="rail">${profile.extra+btn('pair','둘이서 풀기 · 전자칠판')+(read('pair1')||read('pair2')?btn('continuePair','둘이서 이어 풀기 →'):'')+btn('wrong','오답 다시 풀기 ↗')+btn('sound',sound?'효과음 켜짐':'효과음 꺼짐')}</div>`
 profile.bind()
}
const selected=name=>$('input[name='+name+']:checked')?.value
async function start(mode='play',config,print=false){
 const level=mode==='daily'?1:+(config?.level||selected('level')||1),type=config?.clue||selected('clue')||'en'
 const path=location.hash
 const data=config||await profile.pool(mode)
 if(path!==location.hash)return
 if(!data)return
 if(data.pool.length<2&&mode!=='review')return tell('단어가 두 개 이상 필요해요. 범위를 넓혀 주세요.')
 const {pool,bookId,lessons=[],priority=[]}=data
 const seed=mode==='daily'?day():data.seed??Date.now()
 const board=generate(pool,level,seed,priority)
 if(!board||board.entries.length<2&&mode!=='review')return tell('공통 글자가 있고 뜻이 다른 단어를 더 넣거나 범위를 넓혀 주세요.')
 const remaining=mode==='review'?pool.filter(t=>!board.entries.some(u=>u.id===t.id)):[]
 if(remaining.length)tell('이어지는 오답 '+board.entries.length+'개부터 풀어요. 나머지는 채점 후 이어서 풀 수 있어요.')
 const next={...board,remaining:remaining.concat(data.carry||[]),mode,seed,bookId,lessons,level,clue:type,started:Date.now(),input:{},marks:{},help:{},miss:{},cost:0,hints:0,i:0,k:board.entries[0].keys[0]}
 if(print)return paper(next)
 if(mode==='pair'){
 if((read('pair1')||read('pair2'))&&!confirm('둘이서 풀던 판을 새로 만들까요?'))return
 for(const n of [1,2]){write('pair'+n,next);write('final'+n,null)}
 if([1,2].some(n=>temporary(scope+'pair'+n)))return tell('둘이서 풀려면 기기 저장 공간이 필요해요.')
 return go('pair')
 }
 if(!shot){
 // 이번 주(월요일부터, 한국 시간) 기록만 봐요. 기록을 못 불러와도 놀이는 시작해요.
 const monday=(()=>{const t=Date.now()+32400000,d=Math.floor(t/864e5);return (d-(d+3)%7)*864e5-32400000})()
 const records=mode==='review'?[]:(await Promise.resolve().then(()=>profile.records()).catch(()=>[])).filter(t=>!(Date.parse(t.at)<monday))
 if(path!==location.hash)return
 const last=read('result')
 if(isPractice(next,[...records,...read('pending',[]),...(last&&!(last.started<monday)?[last]:[])])||
    mode==='daily'&&read('days',[]).includes(seed))next.mode='retry'
 }
 if(!shot&&read('game')&&!confirm('하던 판 대신 새 판을 시작할까요?'))return
 g=next;showKo=false
 if(mode!=='review'&&board.entries.length<targets[level-1]*.9)tell('이어지는 단어가 적어서 '+board.entries.length+'개로 시작해요.')
 if(shot){
 preview=true
 for(const t of g.entries.slice(0,shot==='result'?undefined:2))for(const k of t.keys)g.input[k]=g.cells[k].c
 const result=shot==='result';shot=null
 const params=new URLSearchParams(location.search);params.delete('shot')
 history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)
 if(result){for(const t of g.entries.slice(0,2))delete g.input[t.keys[0]];return finish()}
 focusWord(2%g.entries.length)
 }else preview=false
 if(!preview)write('game',g)
 go('play')
}
// 다른 탭에서 끝냈거나 새로 시작한 판을 이전 창이 덮어쓰지 않게 해요.
const gameKey=()=>lane?'pair'+lane:'game'
function currentGame(){
 if(preview)return true
 const active=read(gameKey())
 if(active&&active.started===g.started&&active.seed===g.seed){
 if(active.mode==='retry')g.mode='retry'
 return true
 }
 tell('다른 창에서 판이 바뀌었어요. 새로고침해 주세요.')
 return false
}
function persist(){if(!preview&&currentGame())write(gameKey(),g)}
function grid(b,answer=false,live=false){
 let html=''
 for(let k=0;k<b.width*b.height;k++){
 const cell=b.cells[k]
 if(!cell){html+='<i></i>';continue}
 const char=answer?cell.c:live?b.input[k]||'':''
 html+=`<div ${live?'role="button" data-do="cell:'+k+'" aria-label="'+cell.ids.map(i=>label(b.entries[i])).join(', ')+' '+(char||'빈칸')+'"':''} class="tile ${live&&b.entries[b.i].keys.includes(k)?'lit':''} ${live&&k===b.k?'cursor':''} ${live&&b.marks[k]?'bad':''}"><small>${cell.num||''}</small>${char.toUpperCase()}</div>`
 }
 return `<div class="grid" style="--w:${b.width};--h:${b.height}">${html}</div>`
}
const practice=()=>!lane&&isPractice(g)
function play(){
 lastTyped=null;tail='';picked=false;nav(true);main.className='playing'
 main.innerHTML=`<div class="left"><div id="hint" aria-live="polite"></div><div id="board"></div></div><div class="right"><div id="index"></div>
 <div class="tools">${btn('help','도움')+btn('prev','← 이전')+btn('next','다음 →')+btn('finish','채점','primary')}</div>
 <div class="keyboard ${largeKeys?'large':''}">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM⌫'].map(row=>'<div>'+[...row].map(k=>btn('key:'+k,k)).join('')+'</div>').join('')}</div></div>`
 paint()
}
function list(){
 return g.entries.map((t,i)=>btn('word:'+i,'<b>'+label(t)+'</b> '+(correct(i)?'✓ ':done(t)?'<span aria-label="입력 완료">●</span> ':'')+clue(t),i===g.i?'active':'')).join('')
}
function paint(store=true){
 let t=g.entries[g.i]
 if($('#hint').dataset.word!=g.i)$('#hint').scrollTop=0
 $('#hint').dataset.word=g.i
 $('#hint').innerHTML='<b>'+(practice()?'연습 · ':'')+label(t)+' · '+t.w.length+'칸</b> '+(g.clue==='both'&&t.en?btn('ko',showKo?'뜻 닫기':'뜻 보기'):'')+'<div>'+clue(t)+(showKo?' · '+esc(t.ko):'')+'</div>'
 const hint=$('#hint')
 hint.classList.remove('compact')
 if(hint.scrollHeight>hint.clientHeight)hint.classList.add('compact')
 if(hint.scrollHeight>hint.clientHeight)hint.querySelector('b').innerHTML=btn('full',label(t)+' · '+t.w.length+'칸 · 펼치기')
 const board=$('#board .grid')
 if(!board)$('#board').innerHTML=grid(g,false,true)
 else for(const [k,c] of Object.entries(g.cells)){
 const tile=board.children[k],char=(g.input[k]||'').toUpperCase()
 tile.classList.toggle('lit',t.keys.includes(+k));tile.classList.toggle('cursor',g.k===+k);tile.classList.toggle('bad',!!g.marks[k])
 if(tile.lastChild.nodeType===3)tile.lastChild.data=char;else if(char)tile.append(char)
 tile.setAttribute('aria-label',c.ids.map(i=>label(g.entries[i])).join(', ')+' '+(char||'빈칸')+(g.marks[k]?' 틀림':''))
 }
 const progress=(g.chain||0)+':'+g.entries.map((t,i)=>correct(i)?'✓':done(t)).join()+':'+g.i+':'+g.cost
 if($('#index').dataset.progress!==progress){
 $('#index').dataset.progress=progress
 $('#index').innerHTML='<h3>채운 단어　'+g.entries.filter(done).length+' / '+g.entries.length+(g.cost?'　·　도움 −'+g.cost+'점':'')+(g.chain>1?'　★ '+g.chain+'개 연속':'')+'</h3><div>'+list()+'</div>'
 const active=$('#index .active')
 if(active){
 const box=active.parentElement
 if(active.offsetTop<box.scrollTop||active.offsetTop+active.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=active.offsetTop
 }
 }
 if(store)persist()
}
window.addEventListener?.('resize',()=>{if(main.className==='playing')paint(false)})
function focusWord(i,k){
 lastTyped=null;tail='';picked=k!=null;g.i=i;g.k=k??g.entries[i].keys[0];showKo=false
}
function move(delta,skip=false){
 const n=g.entries.length
 for(let j=1;j<=n;j++){
 const i=(g.i+delta*j+n)%n
 if(!skip||!done(g.entries[i]))return focusWord(i)
 }
 tell('다 채웠어요! 채점을 눌러 결과를 확인해요.')
}
function cell(k,toggle=false){
 const ids=g.cells[k].ids
 focusWord(ids.includes(g.i)?(toggle?ids.find(i=>i!==g.i)??g.i:g.i):ids[0],k)
}
const correct=i=>!g.miss[i]&&g.entries[i].keys.every(k=>g.input[k]===g.cells[k].c)
function feedback(affected){
 const won=affected.filter(i=>correct(i))
 const wrong=affected.some(i=>done(g.entries[i])&&!correct(i))
 if(wrong)g.chain=0
 if(!won.length)return
 g.awarded??={}
 for(const i of won){
 if(!g.awarded[i])g.chain=(g.chain||0)+1
 g.awarded[i]=true
 const board=$('#board .grid')
 if(board&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 g.entries[i].keys.forEach((k,j)=>board.children[k].animate([
 {transform:'translateY(0)'},{background:'var(--sun)',transform:'translateY(-5%)'},{transform:'translateY(0)'}
 ],{delay:j*16,duration:295}))
 }
 g.best=Math.max(g.best||0,g.chain||0)
 chime(g.chain)
 const complete=g.entries.every(done)
 tell('✓ '+won.map(i=>g.entries[i].w.toUpperCase()).join(' + ')+(g.chain>1?'　'+g.chain+'개 연속!':' 정답!')+(complete?'　채점해 볼까요?':''),complete?2400:1250)
}
// 교차 단어로 이미 채워진 칸: 단어를 처음부터 끝까지 쳐도, 그 칸을 건너뛰고 쳐도 제자리에 들어가게 해요.
// tail 은 마지막 빈칸을 채워 단어가 완성된 뒤에도 이어서 치는 나머지 글자예요(다음 단어로 새지 않게).
let tail='',tailAt=0,picked=false
const locked=k=>!!g.input[k]&&g.cells[k].ids.some(correct)
function key(c){
 let {keys}=g.entries[g.i],p=keys.indexOf(g.k)
 const ch=c.toLowerCase()
 if(tail&&ch===tail[0]&&Date.now()-tailAt<1500){tail=tail.slice(1);tailAt=Date.now();return}
 tail=''
 if(c==='⌫'){
 const own=!!lastTyped||picked&&!!g.input[g.k]
 if(lastTyped)focusWord(...lastTyped)
 else if(!g.input[g.k]||locked(g.k)&&!picked){
 let q=p-1
 while(q>=0&&locked(keys[q]))q--
 if(q>=0)g.k=keys[q]
 else{move(-1);g.k=g.entries[g.i].keys.at(-1)}
 }
 lastTyped=null;picked=true
 if(own||!locked(g.k)){delete g.input[g.k];delete g.marks[g.k]}
 }else{
 if(g.input[g.k]&&(!picked||locked(g.k))&&!g.marks[g.k]){
 if(ch===g.input[g.k]&&p<keys.length-1){g.k=keys[p+1];picked=false;lastTyped=null;return paint()}
 const free=keys.slice(p+1).concat(keys.slice(0,p)).find(k=>!g.input[k])
 if(free!=null&&ch!==g.input[g.k]){g.k=free;p=keys.indexOf(free)}
 else if(locked(g.k)){if(ch!==g.input[g.k])tell('이미 맞힌 단어예요.');return}
 }
 const entered=[g.i,g.k], affected=g.cells[g.k].ids.filter(i=>!correct(i))
 if(affected.length<g.cells[g.k].ids.length&&c.toLowerCase()!==g.cells[g.k].c)g.chain=0
 g.input[g.k]=c.toLowerCase();delete g.marks[g.k]
 const full=keys.every(k=>g.input[k]),next=p<keys.length-1?keys[p+1]:keys.find(k=>!g.input[k])
 if(!full)g.k=next
 else{
 const rest=keys.slice(p+1).map(k=>g.input[k]).join('')
 move(1,true);tail=rest;tailAt=Date.now()
 }
 picked=false
 lastTyped=entered
 feedback(affected)
 }
 paint()
}
function aid(n){
 lastTyped=null;tail=''
 const keys=n%2?g.entries[g.i].keys:[g.k]
 if(n<2&&!keys.some(k=>g.input[k]))return tell('먼저 글자를 써 주세요.')
 if(n>=2)g.chain=0
 g.cost+=[1,2,4,8][n];g.hints++;g.help[g.i]=Math.max(g.help[g.i]||0,n<2?1:2)
 for(const k of keys){
 if(n>=2){g.input[k]=g.cells[k].c;delete g.marks[k];g.miss[g.i]=true}
 else if(g.input[k]&&g.input[k]!==g.cells[k].c){g.chain=0;g.marks[k]=true;g.miss[g.i]=true}
 }
 if(n>=2&&!done(g.entries[g.i]))focusWord(g.i)
 else if(n>=2&&g.entries.some(t=>!done(t)))move(1,true)
 tell(n>=2?'정답을 열었어요.':keys.some(k=>g.marks[k])?'빗금 친 글자를 고쳐 보세요.':'쓴 글자가 모두 맞아요!')
 paint()
}
let saving=false
async function save(){
 if(saving)return tell('기록을 저장하고 있어요.')
 saving=true
 const status=$('[data-do=save]')
 if(status){status.disabled=true;status.textContent='기록 저장 중…'}
 const owner=profile,key=scope+'pending'
 try{
 while(get(key,[]).length){
 const row=get(key,[])[0]
 await owner.save(row)
 put(key,get(key,[]).filter(s=>s.id!==row.id))
 if(get(key,[]).some(s=>s.id===row.id))throw Error()
 }
 }catch{
 if(status){status.disabled=false;status.textContent='저장하지 못했어요 · 다시 저장'}
 tell('저장하지 못했어요. 다시 저장해 주세요.');return
 }
 finally{saving=false}
 if(profile!==owner)return
 document.querySelectorAll('[data-do="save"]').forEach(b=>b.remove());tell('기록을 저장했어요.')
}
function finish(){
 if(!preview&&(main.className!=='playing'||!currentGame()))return
 if(!preview&&!lane&&practice())g.mode='retry'
 if(lane){write('final'+lane,g);write('pair'+lane,null);chime(3);return result()}
 let {items,total,ok,stars,score}=grade(g)
 let s={items,total,ok,score,id:crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>((Math.random()*16& (c==='x'?15:3))|(c==='x'?0:8)).toString(16)),mode:g.mode,bookId:g.bookId,lessons:g.lessons,level:g.level,clue:g.clue,hints:g.hints,sec:Math.round((Date.now()-g.started)/1000),extra:{seed:g.seed,stars,cost:g.cost,cross:g.cross}}
 if(!preview){
 write('result',g);write('game',null)
 if((g.mode==='daily'||g.mode==='retry'&&typeof g.seed==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(g.seed))&&ok===total)write('days',[...new Set([...read('days',[]),g.seed])])
 write('pending',[...read('pending',[]),s])
 }
 history.replaceState(null,'','#/result');result()
 if(!preview){chime(3);save()}
}
function result(){
 tell('')
 main.className='';nav()
 const {items,total,ok,score,stars}=grade(g)
 main.innerHTML=`<section class="daily final"><h2>${g.mode==='retry'?'연습 · ':''}${ok===total?'모두 맞혔어요!':ok?'한 판 완성! 다시 볼 단어가 '+(total-ok)+'개예요.':'풀이와 정답을 함께 읽어 봐요.'}</h2><small>${g.best>1?'최고 '+g.best+'개 연속　 /　':''}${sizes[g.level-1]}　 /　 ${ok}개 정답 · 전체 ${total}개　 /　 도움 −${g.cost}점</small><h1><span>${score}점</span> <span class="stars" aria-label="별 3개 중 ${stars}개">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</span></h1>
 ${lane?'함께 점수를 비교해 보세요.':btn('home','새 퍼즐')+(g.remaining?.length?btn('remaining','남은 오답 '+g.remaining.length+'개 이어 풀기'):'')+(ok<total?btn('retry','오답만 다시 풀기'):'')+btn('printResult','인쇄')+(read('pending',[]).length?btn('save','다시 저장'):'')}</section>
 <div class="studybar"><h2>단어 정리</h2>${ok<total?btn('filter','오답만 보기 · '+(total-ok)):''}${btn('cover','답 가리기')}</div>
 <section id="study">${g.entries.map((t,i)=>({t,i})).sort((a,b)=>Number(items[a.i].ok)-Number(items[b.i].ok)).map(({t,i})=>{
 const right=items[i].ok
 const compare=t.keys.map((k,j)=>g.input[k]===t.w[j]?t.w[j]:'<mark>'+esc(g.input[k]||'_')+'</mark>').join('')
 return `<article class="${right?'rightWord':'missed'}"><div><small>${label(t)} · ${right?'✓ 정답':g.miss[i]?'↻ 도움을 받은 단어':'↻ 다시 풀어요'}</small>
 ${btn('uncover:'+i,'정답 보기 · '+t.w.length+'자','uncover')}
 <div class="solution"><h2>${t.w} ${btn('say:'+i,'<span aria-label="'+t.w+' 발음 듣기">🔊</span>')}</h2>
 ${!right&&compare!==t.w?'<div>내 답　<code>'+compare+'</code></div>':''}
 ${t.en?'<strong>'+esc(t.ko)+'</strong>':''}</div></div>
 <div><b lang="en">${clue(t,'en')}</b>${t.ex?'<p class="solution">'+esc(t.ex)+'<br><small>'+esc(t.exKo)+'</small></p>':''}</div></article>`
 }).join('')}</section>`
 scrollTo(0,0)
}
function paper(b,open=true){
 const section=(d,answer)=>b.entries.filter(t=>t.d===d).map(t=>'<div><b>'+t.num+'　</b>'+(answer?t.w+' · '+esc(t.ko):clue(t,b.clue)+(b.clue==='both'&&t.en?' · '+esc(t.ko):'')+' ('+t.w.length+')')+'</div>').join('')
 $('#print').innerHTML=[false,true].map(answer=>`<section><h2>MY Crossword <span>${answer?'교사용 정답':'___학년 ___반 ___번　이름 ______________'}</span></h2>
 <p>${sizes[b.level-1]}　·　${b.entries.length}단어　 /　${answer?'가로와 세로의 철자를 확인해요.':'괄호 안은 글자 수예요. 한 칸에 한 글자씩 써요.'}</p>
 ${grid(b,answer)}<div class="printlist">${[1,512].map(d=>'<section><strong>'+(d===1?'→ 가로':'↓ 세로')+'</strong>'+section(d,answer)+'</section>').join('')}</div></section>`).join('')
 const root=$('#print')
 root.classList.add('measure')
 for(const sheet of root.children){
 const list=sheet.querySelector('.printlist')
 for(let size=11;sheet.offsetHeight>1000&&size>8;){
 size-=.25
 list.style.fontSize=size+'pt'
 if(size<10)sheet.style.setProperty('--boardSize',(135-(10-size)*14)+'mm')
 }
 if(sheet.offsetHeight>1000){
 list.classList.add('balanced')
 for(let size=9;size>=7;size-=.25){
 list.style.fontSize=size+'pt'
 if(sheet.offsetHeight<=1000)break
 }
 }
 }
 root.classList.remove('measure')
 if(open)window.print()
}
// 브라우저의 인쇄 단축키도 현재 판을 사용해요.
function preparePrint(){
 if(main.className==='playing'&&!lane&&!preview&&g.mode!=='retry'){
 g.mode='retry';paint()
 tell('정답지가 함께 열려 이 판은 연습으로 기록돼요.')
 }
}
window.addEventListener?.('beforeprint',()=>{
 if(main.className==='playing'||$('.final')){
 preparePrint()
 paper(g,false)
 }
})

async function action(id,arg){
 const i=Number(arg)
 if(id!=='ko')$('dialog').close()
 switch(id){
 case 'refresh':return location.reload()
 case 'close':return
 case 'home':return go('')
 case 'resume':preview=false;g=read('game');return g?go('play'):home()
 case 'start':return start()
 case 'pair':return start('pair')
 case 'continuePair':return [1,2].some(n=>temporary(scope+'pair'+n))?tell('기기 저장 공간을 확인해 주세요.'):go('pair')
 case 'print':return start('play',null,true)
 case 'daily':return start('daily')
 case 'wrong':{
 const path=location.hash
 const data=await profile.wrong()
 const misses=new Set(data.priority)
 for(const row of read('pending',[]))for(const item of row.items){if(item.ok)misses.delete(item.id);else misses.add(item.id)}
 data.priority=[...misses].filter(id=>data.pool.some(t=>t.id===id))
 if(path!==location.hash)return
 if(!data?.priority.length)return tell('다시 풀 단어가 없어요.')
 return retry(data)
 }
 case 'remaining':return retry({pool:g.remaining,priority:g.remaining.map(t=>t.id),bookId:g.bookId,lessons:g.lessons,clue:g.clue})
 case 'retry':return retry({pool:g.entries,priority:grade(g).items.filter(t=>!t.ok).map(t=>t.id),carry:g.remaining,bookId:g.bookId,lessons:g.lessons,clue:g.clue})
 case 'save':return save()
 case 'printResult':
 preparePrint()
 return paper(g)
 case 'cover':{
 const hidden=$('#study').classList.toggle('covered')
 for(const a of document.querySelectorAll('#study article'))a.classList.remove('revealed')
 $('[data-do=cover]').textContent=hidden?'답 모두 보기':'답 가리기'
 return
 }
 case 'filter':{
 const filtered=$('#study').classList.toggle('onlyMiss')
 $('[data-do=filter]').textContent=filtered?'전체 보기':'오답만 보기'
 return
 }
 case 'uncover':return $('[data-do="uncover:'+i+'"]').closest('article').classList.add('revealed')
 case 'say':{
 if(!window.speechSynthesis)return tell('이 기기에서 발음을 지원하지 않아요.')
 const u=new SpeechSynthesisUtterance(g.entries[i].w);u.lang='en-US';u.rate=.88
 u.onerror=()=>tell('기기의 영어 음성 설정을 확인해 주세요.')
 speechSynthesis.cancel();speechSynthesis.speak(u);return
 }
 case 'sound':sound=!sound;put('sound',sound);if(sound)chime();if(lane)$('[data-do=sound]').textContent=sound?'효과음 끄기':'효과음 켜기';else if(main.className!=='playing')$('[data-do=sound]').textContent=sound?'효과음 켜짐':'효과음 꺼짐';else tell(sound?'효과음을 켰어요.':'효과음을 껐어요.');return
 case 'largeKeys':
 largeKeys=!largeKeys;put('largeKeys',largeKeys);$('.keyboard').classList.toggle('large',largeKeys);return
 case 'zoom':{
 const t=g.entries[g.i]
 return popup('<h2>'+label(t)+' · 칸 선택</h2><p>'+clue(t)+'</p><div class="zoom">'+t.keys.map((k,j)=>btn('pos:'+k,'<small>'+(j+1)+'</small> '+(g.input[k]?.toUpperCase()||'＿'),g.k===k?'active':'')).join('')+'</div>')
 }
 case 'pos':focusWord(g.i,i);break
 case 'menu':return popup('<h2>퍼즐 도구</h2>'+btn('zoom','큰 칸으로 선택')+(window.innerWidth<476?btn('largeKeys',largeKeys?'세 줄 자판':'큰 자판'):'')+btn('sound',sound?'효과음 끄기':'효과음 켜기')+btn('printResult',practice()?'인쇄':'인쇄 (연습 전환)')+btn('home',temporary(scope+'game')?'처음으로':'저장하고 나가기'))
 case 'list':return popup('<h2>힌트 목록</h2><div class="list">'+list()+'</div>')
 case 'help':return popup('<h2>도움 받기</h2><p>확인할 때 틀린 글자가 있거나 정답을 열면 그 단어는 오답으로 기록돼요.</p>'+['글자 확인 −1','단어 확인 −2','글자 열기 −4','단어 열기 −8'].map((x,j)=>btn('aid:'+j,x)).join(''))
 case 'finish':return popup('<h2>채점할까요?</h2><p>'+(g.entries.every(done)?'모든 단어를 채웠어요!':'아직 '+g.entries.filter(t=>!done(t)).length+'개를 덜 채웠어요.')+' 채점하면 판이 끝나요.</p>'+btn('submit','결과 보기','primary'))
 case 'submit':return finish()
 case 'aid':return aid(i)
 case 'word':focusWord(i);break
 case 'cell':cell(i,g.k===i);break
 case 'full':return popup('<h2>'+label(g.entries[g.i])+'</h2><p class="full">'+clue(g.entries[g.i])+(showKo?'<br>'+esc(g.entries[g.i].ko):'')+'</p>')
 case 'ko':showKo=!showKo;$('#hint').scrollTop=0;break
 case 'prev':move(-1);break
 case 'next':move(1);break
 case 'key':return key(arg)
 default:return profile.action(id,start,go)
 }
 paint()
}
function retry(data){
 let pool=data.pool.filter(t=>data.priority.includes(t.id))
 const level=pool.length<=6?1:pool.length<=10?2:3
 if(pool.length===1)tell('이번에는 한 단어에 집중해 봐요.')
 return start('review',{...data,pool,level})
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-do]')
 if(!button||busy||button.isConnected===false)return
 if(button.closest?.('dialog')&&!$('dialog').open)return
 busy=true
 try{await action(...button.dataset.do.split(':'))}catch(error){console.error(error);tell('처리하지 못했어요. 연결과 입력 내용을 확인해 주세요.')}finally{busy=false}
})
document.addEventListener('keydown',e=>{
 if(main.className!=='playing'||$('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return
 let code=e.code
 if(!code||code==='Unidentified'){
 const jamo='ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡㅃㅉㄸㄲㅆㅒㅖ'
 const key=e.key&&e.key.length===1?'QWERTYUIOPASDFGHJKLZXCVBNMQWERTOP'[jamo.indexOf(e.key)]||e.key:e.key
 code=/^[a-z]$/i.test(key||'')?'Key'+key.toUpperCase():key||''
 }
 if(/^Key[A-Z]$/.test(code)||code==='Backspace')key(code==='Backspace'?'⌫':code.slice(-1))
 else if(code==='Tab')move(e.shiftKey?-1:1)
 else if(code==='Space')cell(g.k,true)
 else if(code.startsWith('Arrow')){
 let d=/Up|Down/.test(code)?512:1
 let k=g.k+(/Up|Left/.test(code)?-1:1)*(d===1?1:g.width)
 if(g.cells[k]&&(d!==1||Math.floor(k/g.width)===Math.floor(g.k/g.width)))focusWord(g.cells[k].ids.find(i=>g.entries[i].d===d)??g.cells[k].ids[0],k)
 }else return
 e.preventDefault()
 if(!code.startsWith('Key')&&code!=='Backspace')paint()
})
async function route(){
 $('dialog').close();main.className='';$('#print').innerHTML='';scrollTo(0,0)
 nav()
 const path=location.hash.slice(2)
 if(path!=='play'&&path!=='pair')tell('')
 if(['play','result'].includes(shot)){
 const data=await profile.pool('daily')
 if(data)return start('play',{...data,seed:20261227,level:2,clue:'both'})
 shot=null
 }
 if(path==='play'&&(preview||read('game'))){if(!preview)g=read('game');showKo=false;return play()}
 if(path==='result'&&(preview||read('result'))){if(!preview)g=read('result');return result()}
 preview=false
 if(path==='pair'&&(read('pair1')||read('final1'))){
 main.className='pair'
 $('nav').innerHTML=btn('home','처음으로')
 main.innerHTML=[1,2].map(n=>'<iframe title="'+n+'번 퍼즐" data-lane="'+n+'" data-owner="'+esc(scope)+'" src="index.html#/lane"></iframe>').join('')
 return
 }
 if(path==='records'){
 main.innerHTML='기록을 불러오고 있어요…'
 const rows=await profile.records()
 if(location.hash!=='#/records')return
 main.innerHTML='<h2>내 기록 · 연속 '+streak()+'일</h2>'+btn('wrong','틀린 단어로 풀기')+btn('home','처음으로')+(rows.length?rows.map(s=>'<article><b>'+day(Date.parse(s.at))+'　'+(s.mode==='retry'?'연습 · ':'')+sizes[s.level-1]+'</b><span>'+s.ok+' / '+s.total+'개　'+s.score+'점　'+s.sec+'초</span></article>').join(''):'<p>첫 퍼즐에 도전해 보세요.</p>')
 return
 }
 if(await profile.route(path)||location.hash.slice(2)!==path)return
 if(path)history.replaceState(null,'','#/')
 home()
}
async function boot(){
 try{
 if(lane&&location.hash==='#/lane'){
 document.body.dataset.lane=lane
 scope=window.frameElement.dataset.owner
 g=read('pair'+lane)
 if(g)return play()
 g=read('final'+lane)
 return result()
 }
 profile=await source.init(boot)
 if(!profile)return
 scope=':'+profile.user+':'
 window.onhashchange=()=>route().catch(()=>{main.innerHTML='<p>화면을 불러오지 못했어요.</p>'+btn('home','처음으로')+btn('refresh','다시 시도')})
 await route()
 }catch(e){console.error(e);main.innerHTML='<p>자료를 불러오지 못했어요.</p><button class="btn" data-do="refresh">다시 불러오기</button>'}
}
boot()
