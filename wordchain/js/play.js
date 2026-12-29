import {main,div,el,put,tiles,posTag,time,eventText,rank,sc,place,teamName,station,names,sky,confetti,bolt,audioBtn,subscribeClock,scene,READY} from './ui.js?v=3'
import {faceEl} from './avatar.js'
import {keyboard} from './keyboard.js?v=3'
import {player} from './api.js?v=3'
import {sound} from './sound.js?v=3'
// 한 판은 세 때로 나뉘어요. open: 새 낱말 내기 → echo: 누가 1등을 한 뒤 옛 낱말로 +1점 기회 → ready: 새 낱말을 보고 준비(자판 잠금)
// 어느 때든 위에 보이는 낱말과 아래 자판의 첫 글자는 같은 판의 것이에요 (2026-12-29 전에는 echo 때 서로 달랐어요)
export function play({dict,id,me,solo,connection}){
 const clock=div('clock'),points=div('score'),stop=div('station'),told=el('span'),tag=el('span'),banner=div('ribbon',tag,told),task=div('task'),hint=div('clue'),bar=div('bar'),pause=div('veil','잠시 쉬어요'),win=div('mywin')
 const top=div('row hud',connection,clock,points,solo?.button,audioBtn())
 let state,people,active,shown,entry='',got=-1,previous,hold=false,armed
 const kb=keyboard(dict,async w=>{
  const round=active.round
  let res=solo?solo.submit(w):await player.submit(id,round,w)
  // 이 기기가 서버보다 조금 먼저 열렸으면 '아직'이라는 답이 와요. 잠깐 뒤 한 번 더 보내요
  if(!solo&&res.r==='closed'&&!state.paused&&state.round===round){await new Promise(r=>setTimeout(r,250));res=await player.submit(id,round,w)}
  if(res.r==='also'){got=round;if(active.round!==round)put(kb.message,'함께 탔어요! +1 · '+w)}
  if(res.r==='entered'&&active.round===round)entry=w
  return res
 })
 const root=div('play',top,stop,div('meter',bar),div('question',banner,task,hint),kb.root,pause,win)
 win.hidden=true;document.body.classList.add('calm')
 main.replaceChildren(root)
 function arm(q,from){
  const k=q.round+'/'+q.word
  if(armed===k)return
  armed=k;active=q;entry=''
  kb.reset({...q,minLen:q.settings.minLen,used:solo?.used||new Set(q.chain.map(x=>dict.base(x.word)))},from)
 }
 function show(s,q,phase){
  const x=s.last,p=people.find(p=>p.uid===x.uid),title=tiles(q.word,q.letter),meaning=dict.ko(q.word)
  const sense=()=>div(meaning.length>20?'meaning longText':'meaning',meaning)
  const who=phase==='open'?null:div('row winner',p?faceEl(p,44):bolt('happy'),p?.nick||({start:'첫 낱말',undo:'취소했어요. 다시!'}[x.kind]||'볼트 차장'),phase==='echo'?el('b','',x.word):'',x.pts?' +'+x.pts:'')
  task.replaceChildren(...[who,title,sense()].filter(Boolean))
  if(phase==='ready'&&x.kind==='win'&&me.uid===x.uid){
   win.replaceChildren(div('big','★ 내가 1등!'),faceEl(me,120),tiles(s.word,s.letter),sense(),div('big','+'+x.pts+'점'))
   confetti();sound('win')
  }
  arm(q,title.querySelector('.gold'))
 }
 function draw(){
  const s=state;if(!s)return
  const now=s.paused?hold:scene?s.preview:Date.now(),x=s.last,a=s.settings,celebrate=now<s.openAt
  const locked=!solo&&got===(celebrate?x.round:s.round)
  const chance=celebrate&&now<s.openAt-READY&&x.kind==='win'&&x.uid!==me.uid&&a.pick==='fast'&&previous?.round===x.round&&!locked&&!(previous.rests[me.uid]>=previous.round)
  const phase=chance?'echo':celebrate?'ready':'open',q=chance?previous:s,L=q.letter.toUpperCase()
  if(tag.dataset.pos!==(q.pos||'')){tag.dataset.pos=q.pos||'';tag.replaceChildren(...q.pos?[posTag(q.pos)]:[])}
  const key=[s.round,s.word,phase].join('/')
  if(key!==shown){shown=key;show(s,q,phase)}
  const mine=phase==='ready'&&x.kind==='win'&&x.uid===me.uid&&now<s.openAt-READY
  if(win.hidden===mine)win.hidden=!mine
  const resting=s.rests[me.uid]>=s.round&&phase!=='echo'
  const off=s.paused||resting||phase==='ready'||locked||!!solo?.waiting
  if(kb.root.inert!==off)kb.root.inert=off
  const left=Math.max(1,Math.ceil((s.openAt-now)/1000))
  kb.go(resting?'이번 판은 쉬어요':phase==='ready'?'곧 출발!  '+left:locked?'함께 탔어요!':phase==='echo'?'+1점 도전!  ↵':'출발!  ↵',phase==='echo')
  pause.hidden=!s.paused
  put(clock,solo?'♥'.repeat(solo.hearts)+' '+Math.ceil(Math.max(0,s.closeAt-now)/1000)+'초':time(s.endAt?s.endAt-now:null))
  const remaining=(s.closeAt-now)/(s.closeAt-s.openAt)
  bar.style.transform='scaleX('+Math.max(0,Math.min(1,remaining))+')'
  root.classList.toggle('urgent',remaining<.21&&!celebrate)
  put(told,phase==='echo'?'아직 +1점 기회!  '+Math.ceil((s.openAt-READY-now)/1000)+'초':phase==='ready'?(locked?'함께 탔어요! +1  ·  ':'')+'다음 판까지 '+left+'초':[eventText(s),a.pick==='long'?'가장 긴 낱말 · '+Math.ceil(Math.max(0,s.closeAt-now)/1000)+'초':'',L+'로 시작 · '+a.minLen+'자 이상'].filter(Boolean).join('  '))
  const clue=resting?'이번 판은 쉬어요 · 다음 낱말을 떠올려 보세요':phase==='echo'?L+'로 시작하는 다른 낱말을 내요':phase==='ready'?'다음 글자는 '+L+'! 낱말을 떠올려요':locked?'다음 낱말을 준비해요':entry?entry+' · '+entry.length+'자 접수! 더 길게 도전해요':s.hint?s.hint.mask+'  '+s.hint.ko:solo?.say||''
  hint.classList.toggle('longText',clue.length>22);put(hint,clue)
 }
 const disposeTimer=subscribeClock(draw)
 return {update(s,ps,prev){
  if(!state||s.round!==state.round)previous=state||prev
  if(state?.round===s.round&&state?.word===s.word&&s.openAt!==state.openAt&&!state.paused)shown=null
  if(s.paused&&!state?.paused)hold=s.pausedAt||Date.now()
  state=s;people=ps
  const i=station(s.cars,solo?5:8),t=ps.find(p=>p.uid===me.uid)?.team
  sky(i);put(stop,'✦ '+names[i]+'  ·  '+s.cars+'칸')
  put(points,s.teams[t]?teamName(s,t)+' '+s.teams[t].score+'점':sc(s,me.uid)[0]+'점 '+(solo?'':'· '+place(s,ps,me.uid)+'등'))
  draw()
 },dispose(){disposeTimer();kb.dispose();document.body.classList.remove('calm')}}
}
