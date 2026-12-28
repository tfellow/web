import {main,div,el,put,tiles,posTag,time,eventText,rank,sc,place,teamName,station,names,sky,confetti,bolt,audioBtn,subscribeClock,scene} from './ui.js?v=2'
import {faceEl} from './avatar.js'
import {keyboard} from './keyboard.js?v=2'
import {player} from './api.js?v=2'
import {sound} from './sound.js?v=2'
export function play({dict,id,me,solo,connection}){
 const clock=div('clock'),points=div('score'),stop=div('station'),told=el('span'),tag=el('span'),banner=div('ribbon',tag,told),task=div('task'),hint=div('clue'),bar=div('bar'),pause=div('veil','잠시 쉬어요'),win=div('mywin')
 const top=div('row hud',connection,clock,points,solo?.button,audioBtn())
 let state,people,active,shown,entry='',locked=false,previous,hold=false
 const kb=keyboard(dict,async w=>{
  const round=active.round
  const res=solo?solo.submit(w):await player.submit(id,round,w)
  if(res.r==='also'&&active.round===round)locked=true
  if(res.r==='entered'&&active.round===round)entry=w
  return res
 })
 const root=div('play',top,stop,div('meter',bar),div('question',banner,task,hint),kb.root,pause,win)
 main.replaceChildren(root)
 function show(s,celebrate){
  const x=s.last,p=people.find(p=>p.uid===x.uid),mine=me.uid===x.uid
  const title=tiles(s.word,s.letter),meaning=dict.ko(s.word)
  task.replaceChildren(title,div(meaning.length>20?'meaning longText':'meaning',meaning))
  if(celebrate){
   task.replaceChildren(div('row winner',p?faceEl(p,44):bolt('happy'),p?.nick||({start:'첫 낱말',undo:'취소했어요. 다시!'}[x.kind]||'볼트 차장'),x.pts?' +'+x.pts:''),title,div(meaning.length>20?'meaning longText':'meaning',meaning))
   if(mine){
    win.replaceChildren(div('big','★ 내가 1등!'),faceEl(me,120),tiles(s.word,s.letter),div(meaning.length>20?'meaning longText':'meaning',meaning),div('big','+'+x.pts+'점'))
    confetti();sound('win')
   }
   win.hidden=!mine
  }else{
   win.hidden=true;entry='';active=s
   kb.reset({...s,minLen:s.settings.minLen,used:solo?.used||new Set(s.chain.map(x=>dict.base(x.word)))},title.querySelector('.gold'))
  }
 }
 function draw(){
  const s=state;if(!s)return
  const now=s.paused?hold:scene?s.preview:Date.now(),celebrate=now<s.openAt,x=s.last,a=s.settings
  const key=[s.round,s.word,celebrate].join('/')
  const echo=celebrate&&x.kind==='win'&&x.uid!==me.uid&&a.pick==='fast'&&previous?.round===x.round
  const pos=celebrate?echo&&!locked?previous.pos:null:s.pos
  if(tag.dataset.pos!==(pos||'')){tag.dataset.pos=pos||'';tag.replaceChildren(...pos?[posTag(pos)]:[])}
  if(key!==shown){
   shown=key;locked=false;show(s,celebrate)
   if(echo&&!active){active=previous;kb.reset({...active,minLen:a.minLen})}
  }
  const resting=(echo?previous:s).rests[me.uid]>=(echo?previous:s).round
  kb.root.inert=s.paused||resting||(celebrate&&!echo)||locked||!!solo?.waiting
  pause.hidden=!s.paused
  put(clock,solo?'♥'.repeat(solo.hearts)+' '+Math.ceil(Math.max(0,s.closeAt-now)/1000)+'초':time(s.endAt?s.endAt-now:null))
  const remaining=(s.closeAt-now)/(s.closeAt-s.openAt)
  bar.style.transform='scaleX('+Math.max(0,Math.min(1,remaining))+')'
  root.classList.toggle('urgent',remaining<.21&&!celebrate)
  put(told,celebrate?(locked?'함께 탔어요!':echo?'아직 +1점 기회!  '+Math.ceil((s.openAt-now)/1000)+'초':'다음 판까지 '+Math.ceil((s.openAt-now)/1000)+'초'): [eventText(s),a.pick==='long'?'가장 긴 낱말 · '+Math.ceil(Math.max(0,s.closeAt-now)/1000)+'초':'',s.letter.toUpperCase()+'로 시작 · '+a.minLen+'자 이상'].filter(Boolean).join('  '))
  const clue=locked?'다음 낱말을 준비해요':resting?'이번 판은 쉬어요 · 다음 낱말을 떠올려 보세요':echo?'앞 글자 '+previous.letter.toUpperCase()+'로 다른 낱말을 내요':entry?entry+' · '+entry.length+'자 접수! 더 길게 도전해요':s.hint?s.hint.mask+'  '+s.hint.ko:solo?.say||''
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
  if(scene==='also'){locked=true;put(kb.message,'함께 탔어요! +1')}
  if(scene==='late')put(kb.message,'간발의 차이로 늦었어요!')
  if(scene==='long')entry='train'
 },dispose(){disposeTimer();kb.dispose()}}
}
