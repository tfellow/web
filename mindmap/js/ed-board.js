import {call} from './api.js'
import {el,btn} from './ed-ui.js'
import {selectView} from './editor.js'

export function board(e){
 const {app,s}=e,bar=el('div','ed-bottom')
 app.append(bar);bar.hidden=true
 let wake,follow=true,timer,anim,slide=0,sequence=[],duration,progress=0,playing=false,last=0
 const range=el('input');range.type='range';range.min=0;range.max=1000
 range.setAttribute('aria-label','자라는 모습 시간')
 const pause=btn('일시 정지',()=>{
  if(progress>=1)progress=0
  playing=!playing;last=performance.now();controls();tick(last)
 })
 range.oninput=()=>{progress=range.value/1000;last=performance.now();show()}
 const followBtn=btn('따라가기',()=>{follow=true;controls();e.fit(true)},'','gold')
 const lock=btn('잠깐 멈추기',async()=>{
  lock.disabled=true
  try{await call('teacher.map',{map:s.id,lock:!s.map.lock});await s.now()}
  catch(err){e.error(err)}finally{lock.disabled=false}
 })
 const exit=btn('전자칠판 나가기',()=>{
  e.stopBoard();e.board=false;e.authors=false;bar.hidden=true;e.refresh();e.fit()
 },'close')
 const live=btn('함께 쓰기',()=>setMode('')),talk=btn('발표',()=>setMode('talk')),replay=btn('자라는 모습',()=>setMode('replay'))
 const prev=btn('이전',()=>e.step(-1),'back'),next=btn('다음',()=>e.step(1),'next'),count=el('strong')
 const names=btn('누가 썼는지',()=>{e.authors=!e.authors;e.refresh();e.fit()},'people')
 const full=btn('전체 화면',()=>app.requestFullscreen?.().catch(()=>{}),'fit')
 const undo=btn('되돌리기',()=>s.undo(),'undo')
 const mains=()=>s.kids.get('root')||[]
 function controls(){
  live.setAttribute('aria-pressed',!e.mode);talk.setAttribute('aria-pressed',e.mode==='talk');replay.setAttribute('aria-pressed',e.mode==='replay')
  followBtn.hidden=follow
  pause.textContent=playing?'일시 정지':'계속 보기'
  pause.setAttribute('aria-label',pause.textContent)
  bar.replaceChildren(exit,live,talk,replay,...(e.mode==='talk'?[prev,count,next]:e.mode==='replay'?[pause,range]:[followBtn,undo]),...(s.map?.act?[names,...(e.o.teacher&&s.role==='boss'?[lock]:[])]:[]),full)
 }
 function show(){
  range.value=progress*1000
  e.paint();e.fit(e.mode==='talk')
  count.textContent=(slide+1)+' / '+(mains().length+2)
 }
 function tick(now){
  cancelAnimationFrame(anim)
  if(!playing)return
  const old=Math.floor(progress*sequence.length)
  progress=Math.min(1,progress+(now-last)/duration);last=now
  range.value=progress*1000
  if(Math.floor(progress*sequence.length)!==old)show()
  if(progress<1)anim=requestAnimationFrame(tick)
  else{playing=false;controls()}
 }
 e.boardView=()=>{
  const keep=new Set(['root'])
  if(e.mode==='talk'){
   if(slide>mains().length)return s.view
   if(slide)for(const id of s.under(mains()[slide-1].id))keep.add(id)
  }else{
   for(const item of sequence.slice(0,Math.floor(progress*sequence.length))){
    for(let n=s.view.get(item.id);n&&!keep.has(n.id);n=s.view.get(n.parent))keep.add(n.id)
   }
  }
  return selectView(s,keep)
 }
 function setMode(mode){
  clearTimeout(timer);timer=null;cancelAnimationFrame(anim);playing=false
  e.branch=null;e.banner();e.sel='';e.showTools=false;e.mode=mode;follow=true
  e.swipeMode=mode==='talk';slide=0
  if(mode==='replay'){
   sequence=[...s.view.values()].filter(n=>n.parent&&!n.link).sort((a,b)=>a.born-b.born)
   progress=0;duration=Math.min(40000,Math.max(15000,sequence.length*520))
   last=performance.now();playing=true;tick(last)
  }
  controls();e.refresh();show()
 }
 e.step=delta=>{slide=Math.max(0,Math.min(mains().length+1,slide+delta));show()}
 e.manual=()=>{if(e.board&&!e.mode){follow=false;clearTimeout(timer);timer=null;followBtn.hidden=false}}
 e.boardUpdate=()=>{
  if(!e.board||!s.map)return
  lock.textContent=s.map.lock?'다시 쓰기':'잠깐 멈추기';lock.setAttribute('aria-label',lock.textContent)
  undo.disabled=!s.canUndo
  if(!timer&&follow&&!e.mode&&e.changed)timer=setTimeout(()=>{timer=null;if(follow&&!e.inline)e.fit(true)},1250)
 }
 async function awake(){
  if(!e.board||document.hidden||wake||e.closed)return
  try{wake=await navigator.wakeLock?.request('screen');if(!e.board||e.closed)wake?.release();wake?.addEventListener('release',()=>wake=null)}catch{}
 }
 document.addEventListener('visibilitychange',awake,e.events)
 e.enterBoard=()=>{
  if(e.outline)e.toggleView()
  e.board=true;e.authors=false;bar.hidden=false
  if(navigator.userActivation?.isActive)app.requestFullscreen?.().catch(()=>{})
  awake();setMode('')
 }
 e.stopBoard=()=>{
  clearTimeout(timer);timer=null;cancelAnimationFrame(anim);playing=false;e.mode='';e.swipeMode=false
  wake?.release();if(document.fullscreenElement===app)document.exitFullscreen().catch(()=>{})
 }
}

