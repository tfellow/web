import {teacher} from './api.js'
import {draw} from './engine.js'
import {avatar,box,palette,tally,stamp} from './art.js'
import {el,div,row,h,tag,p,btn,go,screen,delay,img,poster,name,checkbox,select,office,modal} from './ui.js'
let audio,sound=false
function play(notes){
 if(!sound)return
 notes.forEach((frequency,i)=>{
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.135
  o.frequency.value=frequency;gain.gain.setValueAtTime(.09,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.52)
  o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+.54)
 })
}
const audioButton=()=>btn(sound?'소리 끄기':'소리 켜기',b=>{
 sound=!sound
 if(sound){audio??=new AudioContext();audio.resume();play([660,880])}
 b.textContent=sound?'소리 끄기':'소리 켜기'
},'chalk')
function stage(title,exit,...items){
 screen('stage',div('stageTop',h(title),row(audioButton(),btn('돌아가기',exit,'chalk','back'))),...items)
}
export function speeches(r,seconds,exit,student=false){
 let i=0,end,left=seconds,timer
 const view=div('speech'),clock=div('timer'),duration=select({60:'1분',120:'2분',180:'3분'},seconds)
 const start=btn('시작',()=>{if(!left)left=+duration.value;end=end?null:Date.now()+1000*left;update()},'go','play')
 function update(){
  if(end){
   left=Math.max(0,Math.ceil((end-Date.now())/1000))
   if(!left){end=null;play([659,784,988])}
  }
  start.textContent=end?'일시 정지':left?'시작':'다시 시작'
  clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  clock.classList.toggle('soon',left<=30)
 }
 function reset(){end=null;left=+duration.value;update()}
 function show(){
  reset()
  view.replaceChildren(poster(r.candidates[i]),row(btn('이전 후보',()=>{i=(i+r.candidates.length-1)%r.candidates.length;show()},'chalk'),tag((i+1)+' / '+r.candidates.length),btn('다음 후보',()=>{i=(i+1)%r.candidates.length;show()},'chalk','arrow')))
 }
 duration.setAttribute('aria-label','발표 시간');duration.onchange=reset
 stage(r.position+(student?' · 공약 보기':' · 소견 발표'),()=>{clearInterval(timer);return exit()},view,!student&&row(clock,duration,start,btn('초기화',reset,'chalk')))
 show()
 if(!student)timer=setInterval(update,200)
}
export async function drawNumbers(r,exit){
 const candidates=draw(r.candidates)
 await teacher.updateRound(r.id,{candidates})
 const slots=div('capsules')
 stage(r.position+' · 기호 추첨',exit,div('center',tag('오늘의 발표 순서'),h('두근두근, 나의 기호는?'),slots))
 for(const c of candidates){
  if(!slots.isConnected)break
  const ball=div('capsule',div('',avatar(c)),el('strong','',c.number+'번 '+c.name))
  ball.style.background=palette[(c.number-1)%8];slots.append(ball);play([494+c.number*50])
  await delay(650)
 }
}
export function progress(r){
 return div('live',div('box',box(r.voted)),div('',tag('비밀 투표 중'),h(r.position),div('huge',r.voted+' / '+r.voters+'명'),el('progress',''),p('투표율 '+Math.round(r.voted/r.voters*100)+'%')))
}
export function live(r,exit){
 const view=progress(r)
 const meter=view.querySelector('progress');meter.max=r.voters;meter.value=r.voted
 stage('우리 반 투표함',exit,view)
}
export function paper(r,submit,exit){
 let locked=false
 const approve=r.kind==='approve'
 const opts=approve?['yes','no']:r.candidates.map(c=>c.id)
 if(r.abstain)opts.push('abstain')
 const list=div('options')
 for(const id of opts){
  const c=r.candidates.find(c=>c.id===id)
  const place=div('stamp')
  const button=btn([el('b','num',c?c.number:'·'),c&&avatar(c),div('who',el('strong','',c?c.name:name(r,id)),c&&el('small','',c.slogan)),place],()=>{
   if(locked)return
   place.replaceChildren(stamp());button.classList.add('pressed')
   const receipt=div('receipt',c&&avatar(c),el('strong','',name(r,id)),div('stamp',stamp()))
   const dialog=modal(c?'이 후보에게 투표할까요?':'이대로 투표할까요?',[receipt,p('내고 나면 바꿀 수 없어요.'),btn('다시 고르기',()=>dialog.close())],'투표지 넣기',async()=>{
    if(locked)return
    locked=true
    try{await submit(id)}catch(e){locked=false;throw e}
   })
   dialog.className='confirm'
   dialog.addEventListener('close',()=>{place.replaceChildren();button.classList.remove('pressed')})
  },'choice')
  list.append(button)
 }
 const c=r.candidates[0]
 screen('voting',div('sheet',row(tag('비밀 투표'),exit&&btn('돌아가기',exit,'plain','back')),h(r.position+' 투표용지'),p('한 칸만 눌러 도장을 찍어 주세요.'),approve&&row(avatar(c),h(c.name),p(c.slogan)),list,div('tear','한 사람 한 표 · 내 선택은 비밀이에요')))
}
export async function deposit(done){
 document.querySelectorAll('dialog').forEach(d=>d.close())
 screen('centerScene',div('center',h('소중한 한 표를 넣고 있어요'),div('drop',div('fold',stamp()),box(4))))
 await delay(1750)
 done()
}
function confetti(){
 return div('confetti',Array.from({length:70},(_,i)=>{
  const a=el('i')
  a.style.cssText='left:'+Math.random()*98+'%;background:'+palette[i%8]+';animation-delay:'+Math.random()*1.7+'s;animation-duration:'+(2+Math.random()*2)+'s'
  return a
 }))
}
export function celebrate(r,exit){
 const winners=r.candidates.filter(c=>r.result.winners.includes(c.id))
 const heading=r.result.tie&&!r.resolved?'동점이에요':winners.length?'당선을 축하해요!':'모두의 도전에 박수를 보내요!'
 stage(r.position+' · 개표 완료',exit,div('final',winners.length&&confetti()||null,div('ribbon',heading),div('honors',winners.map(c=>div('honor',avatar(c),h(office(r)+' '+c.name),div('seal','당선')))),img('crown'),r.result.method==='lottery'&&p('추첨으로 정해졌어요.'),!winners.length&&p('함께해 준 모든 친구들, 고마워요.')))
 play([523,659,784,1047,988,1047])
}
export async function lot(r,exit){
 const result=await teacher.lottery(r.id)
 document.querySelector('dialog[open]')?.close()
 const names=r.result.tie.map(id=>name(r,id))
 const reel=div('reel')
 stage('행운의 추첨',exit,div('center',img(),reel))
 for(let i=0;i<19&&reel.isConnected;i++){reel.textContent=names[i%names.length];play([440+i*20]);await delay(70+i*10)}
 if(reel.isConnected)celebrate({...r,result},exit)
}
export async function broadcast(r,hidden,exit){
 const votes=await teacher.ballots(r.id)
 let n=0,timer,paused=true,done=false
 const suspense=checkbox('마지막 세 장 천천히',true)
 const speed=select({1500:'천천히',900:'보통',420:'빠르게'},900)
 speed.setAttribute('aria-label','개표 속도')
 const stageBox=div('box',box(votes.length)),slip=div('drawn','준비 완료'),counter=div('counter')
 const grid=div('grid'),cells=new Map()
 const ids=r.candidates.length===1?['yes','no']:r.candidates.map(c=>c.id)
 if(r.rules.abstain)ids.push('abstain')
 ids.push('invalid')
 for(const [i,id] of ids.entries()){
  const c=r.candidates.find(c=>c.id===id)
  const marks=div('marks'),total=el('strong','total','0표')
  const cell=div('cell',c?avatar(c):div('symbol',({yes:'○',no:'×',abstain:'–',invalid:'×'})[id]),div('chalkName',name(r,id)),!hidden&&marks,!hidden&&total)
  cell.style.setProperty('--tone',palette[i%8]);grid.append(cell)
  cells.set(id,{cell,marks,total,n:0})
 }
 const meter=el('progress');meter.max=Math.max(1,votes.length)
 const button=go('개표 시작',()=>{paused=!paused;refresh();if(!paused)step()},'play')
 const skip=btn('끝까지 바로',async()=>{
  clearTimeout(timer);paused=true
  while(n<votes.length)next()
  refresh();await finish()
 },'chalk')
 const end=go('당선 발표',async()=>{
  let result=r.result
  if(r.status==='closed')result=await teacher.finishCount(r.id)
  celebrate({...r,result},exit)
 },'star')
 const controls=row(button,speed,suspense,skip)
 const fill=div('maskedFill')
 const board=div('board',div('desk',counter,slip,stageBox,meter),hidden?div('curtain',fill,div('maskedLabel',img(),h('당선자만 공개해요'),p('한 표씩 소중히 세고 있어요.'))):grid)
 if(ids.length>6)grid.classList.add('dense')
 stage(r.position+' · 개표 방송',()=>{clearTimeout(timer);return exit()},board,controls)
 function refresh(){
  fill.style.height=(100*n/Math.max(votes.length,1))+'%'
  clearTimeout(timer);counter.textContent=n+' / '+votes.length+'장';meter.value=n
  button.textContent=paused?(n?'계속하기':'개표 시작'):'일시 정지'
  stageBox.replaceChildren(box(votes.length-n))
 }
 function next(){
  const id=votes[n++]
  if(hidden)return
  const item=cells.get(id)||cells.get('invalid')
  item.n++;item.total.textContent=item.n+'표'
  const mark=tally((item.n-1)%5+1)
  if(item.n%5===1)item.marks.append(mark)
  else item.marks.lastChild.replaceWith(mark)
  grid.querySelector('.lit')?.classList.remove('lit')
  item.cell.classList.add('lit')
 }
 function finish(){
  if(done)return
  done=true;paused=true;clearTimeout(timer);controls.replaceChildren(tag('모두 세었어요'),end)
  // Count is sealed only when the teacher releases the announcement.
 }
 function step(){
  if(!board.isConnected||paused||done)return
  if(n===votes.length){finish();return}
  const id=votes[n]
  next();refresh();play([660])
  slip.replaceChildren(div('unfold',hidden?'비밀 투표':name(r,id)))
  if(!hidden&&grid.scrollHeight>grid.clientHeight)grid.querySelector('.lit').scrollIntoView({block:'nearest'})
  timer=setTimeout(step,+speed.value*(suspense.box.checked&&votes.length-n<3?1.7:1))
 }
 refresh()
}
