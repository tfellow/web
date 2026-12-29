import {READY,div,el,put,btn,main,art,bolt,tiles,posTag,body,scene,station,names,sky,colors,icons,teamName,time,eventText,rank,sc,place,confetti,audioBtn,subscribeClock,motion} from './ui.js?v=3'
import {host} from './api.js?v=3'
import {faceEl} from './avatar.js'
import {sound,music,speak} from './sound.js?v=3'
import {bigQR,aboard} from './bigqr.js?v=3'
const peopleName=(p,labels)=>labels.map(k=>p?.[k]).filter(Boolean).join(' ')||p?.nick||'볼트'
export const display=(p)=>peopleName(p,JSON.parse(localStorage.getItem('wc.labels')||'["nick"]'))
function carriage(x,ps){
 const p=ps.find(p=>p.uid===x.uid),t=p?.team
 const car=div('car',div('roof',t!=null?icons[t]:'✦',x.pts?' +'+x.pts:''),div('window',p?faceEl(p,48):bolt()),div('plate',x.word),div('wheel'),div('wheel rear'))
 car.style.setProperty('--paint',colors[t??(x.word.charCodeAt(0)%6)])
 car.style.setProperty('--letters',Math.max(6,x.word.length))
 return car
}
function couple(rail,s,ps,previous){
 const cars=rail.querySelector('.cars')
 if(!cars||s.round!==previous+1||s.last.kind==='undo'){
  rail.replaceChildren(train(s.chain,ps))
  return
 }
 if(cars.childElementCount===7){
  cars.children[1].remove()
  if(motion())for(const c of [...cars.children].slice(1)){
   c.animate([{transform:'translateX(13.1em)'},{transform:'translateX(0)'}],{duration:410,easing:'ease-out'})
  }
 }
 cars.append(carriage(s.last,ps))
 if(motion())cars.animate([{transform:'translateX(0)'},{transform:'translateX(-.42em)'},{transform:'translateX(0)'}],{delay:510,duration:240})
}
export function train(chain,ps,full=false){
 const track=div('track'),cars=div('cars'),loco=art('loco',div('engine',div('chimney'),div('cab','★'),div('nose')))
 loco.append(div('steam'),div('steam two'))
 cars.append(loco)
 for(const x of full?chain:chain.slice(-6))cars.append(carriage(x,ps))
 track.append(cars)
 if(full)track.classList.add('full')
 return track
}
function ranking(box,s,ps){
 const sorted=rank(s,ps),list=s.teams.length?s.teams.map((t,i)=>({...t,i})).sort((a,b)=>b.score-a.score):sorted.slice(0,8)
 const old=new Map(Array.from(box.children,e=>[e.dataset.id,e.getBoundingClientRect().top]))
 const rows=list.map((x,i)=>{
  const team=x.i!=null,p=team?sorted.find(p=>p.team===x.i):x
  const row=div('rankRow',div('rankN',x.i!=null?i+1:place(s,ps,x.uid)),team?null:faceEl(p,36),div('who',team?teamName(s,x.i):display(p)),el('strong','',team?x.score:sc(s,p.uid)[0]))
  row.dataset.id=team?'team'+x.i:p.uid
  if(team){
   const bar=div('race');bar.style.width=Math.max(4,x.score/Math.max(1,list[0].score)*100)+'%';bar.style.backgroundColor=colors[x.i]
   row.append(bar,div('mvp',p?(sc(s,p.uid)[0]?'MVP  '+display(p):' '):'빈 팀'))
  }
  return row
 })
 box.replaceChildren(...rows)
 if(motion())for(const e of rows)if(old.has(e.dataset.id))e.animate([{transform:'translateY('+(old.get(e.dataset.id)-e.getBoundingClientRect().top)+'px)'},{transform:'none'}],420)
}
export function board(info,dict){
 const id=info.gameId
 const stop=div('stop'),clock=div('clock'),count=div('score'),mode=div('mode'),center=div('center'),pod=div('rankings'),rail=div('rail'),bubbles=div('bubbles'),veil=div('veil','잠시 쉬어요'),overlay=div('arrival')
 const ring=div('ring'),hint=div('boardHint'),event=div('event')
 let s,ps,shown,prevRound,big,old='',hold,lastBeep,stationTimer,lastRanking
 const pause=btn('Ⅱ 정지',()=>s.paused?host.unpause(id):host.pause(id))
 const skip=btn('새 낱말',()=>host.skip(id)),undo=btn('취소',()=>host.undo(id)),extend=btn('+1분',()=>host.extend(id,1))
 const end=btn('끝내기',()=>{if(confirm('지금 시상식으로 갈까요?'))host.end(id)})
 const fx=audioBtn(),full=btn('⛶ 전체 화면',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
 // 늦게 온 학생도 볼 수 있게 PIN을 늘 보여요. 누르면 QR이 커져요 (게임은 계속돼요)
 const pin=btn(el('span','','PIN '),()=>{big=bigQR(info,aboard(ps||[]).length)},'pinChip');pin.append(info.pin);pin.setAttribute('aria-label','탑승 PIN '+info.pin+', 누르면 QR코드가 커져요')
 const tools=div('tools row',pause,skip,undo,extend,end,fx,audioBtn('music'),audioBtn('voice'),full)
 const root=div('board',div('row boardHead',stop,count,mode,pin,clock),div('field',event,center,hint,bubbles),div('leaders',div('leadTitle','★ 실시간 순위'),pod),rail,veil,overlay,tools)
 main.replaceChildren(root)
 function hot(e){
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
  const b=({Space:pause,KeyN:skip,KeyZ:undo,KeyM:fx,KeyF:full})[e.code]
  if(b){e.preventDefault();b.click()}
 }
 window.addEventListener('keydown',hot)
 function draw(){
  if(!s)return
  const now=s.paused?hold:scene?s.preview:Date.now(),win=now<s.openAt,x=s.last
  const key=[s.round,s.word,win].join('-'),seconds=Math.max(0,Math.ceil((s.closeAt-now)/1000))
  put(clock,'◷ '+time(s.endAt?s.endAt-now:null))
  root.classList.toggle('urgent',!win&&seconds<=4)
  if(!s.paused&&seconds<=4&&seconds!==lastBeep){lastBeep=seconds;sound('tick');music('run',station(s.cars),true)}
  if(key!==shown){
   shown=key;bubbles.replaceChildren();hint.replaceChildren()
   const p=ps.find(p=>p.uid===x.uid)
   const line=tiles(s.word,s.letter),meaning=div(dict.ko(s.word).length>23?'meaning longText':'meaning',dict.ko(s.word))
   if(win){
    const special=x.kind==='start'?'🚂 출발! 첫 낱말이에요':x.kind==='undo'?'취소했어요. 다시 이어요!':s.cars%10===0?'우리 반 기차 '+s.cars+'칸!':!p?'볼트 차장이 이어요!':s.round===2?'첫 낱말 성공!':s.word.length>=8?'긴 낱말의 달인!':s.chain.at(-2)?.uid===p.uid?'연속 1등!':'가장 긴 낱말' 
    put(event,p&&special==='가장 긴 낱말'&&s.settings.pick==='fast'?'⚡ 가장 빨랐어요!':special)
    const badge=div('prize',p?'+'+x.pts+'점':'🚂',x.bonus?el('small','',x.box?' 🎁 +'+x.box:' ✨ +'+x.bonus):null)
    line.classList.add('plain')
    center.replaceChildren(div('victor',p?body(p,132):bolt('happy'),div('champ',p?display(p):({start:'첫 낱말',undo:'다시 한 번!'}[x.kind]||'볼트 차장'),p?div('speed',(x.ms/1000).toFixed(1)+'초'):null),badge),line,meaning)
    center.className='center celebration'
    confetti(true);sound(x.box?'box':'win');speak(s.word)
   }else{
    center.className='center'
    put(event,eventText(s)||('Round '+s.round))
    event.classList.toggle('fest',!!s.event)
    center.replaceChildren(line,meaning,div('prompt row',ring,div('',s.letter.toUpperCase()+'로 시작하는 ',s.pos?posTag(s.pos):'낱말','!',div('min',(s.pos&&!s.word.endsWith(s.letter)?'금색 글자 '+s.letter.toUpperCase()+'로 이어요  ·  ':'')+s.settings.minLen+'글자 이상'))))
    music('run',station(s.cars))
   }
  }
  if(!win){
   put(ring,s.letter.toUpperCase())
   ring.style.setProperty('--pct',Math.max(0,(s.closeAt-now)/(s.closeAt-s.openAt)*100)+'%')
   if(s.hint&&!hint.childElementCount)hint.replaceChildren(bolt('think'),div('',s.hint.mask+'  '+s.hint.ko))
  }
  if(win){
   // 앞의 3초: 옛 글자로 +1점 기회. 마지막 2초: 새 글자 준비 (학생 화면과 같은 때)
   const echo=now<s.openAt-READY&&x.kind==='win'&&s.settings.pick==='fast'&&old&&ps.length>1
   center.querySelector('.tiles')?.classList.toggle('plain',!!echo)
   put(hint,echo?old.toUpperCase()+'로 시작하는 다른 낱말도 아직 +1점!':'다음 글자는 '+s.letter.toUpperCase()+'!')
  }
  put(mode,(s.settings.pick==='long'?'가장 긴 낱말':'가장 빠른 낱말')+'  ·  '+(win?'다음 판 '+Math.ceil((s.openAt-now)/1000):seconds)+'초')
 }
 const clear=subscribeClock(draw)
 return {update(state,players){
  if(state.paused&&!s?.paused)hold=state.pausedAt||Date.now()
  if(s&&state.round===s.round+1)old=s.letter;else if(!s||state.round!==s.round)old=''
  s=state;ps=players;big?.set(aboard(ps).length)
  const i=station(s.cars)
  if(prevRound!==s.round){
   sky(i);put(stop,'✦ 0'+(i+1)+'  '+names[i]);put(count,'🚂 '+s.cars+'칸')
   couple(rail,s,ps,prevRound)
   if(prevRound&&s.round>prevRound)sound('couple')
   if((s.cars%8===0&&s.round!==prevRound||scene==='station')&&s.cars){
    overlay.replaceChildren(div('','Next Station'),div('',names[i]))
    clearTimeout(stationTimer);overlay.hidden=!scene
    if(!scene)stationTimer=setTimeout(()=>{overlay.hidden=false;sound('station');stationTimer=setTimeout(()=>overlay.hidden=true,1700)},2100)
   }else overlay.hidden=true
   prevRound=s.round
  }
  veil.hidden=!s.paused;put(pause,s.paused?'▶ 계속':'Ⅱ 정지')
  undo.disabled=s.cars<2||s.paused;skip.disabled=s.paused;extend.disabled=!s.endAt
  const signature=JSON.stringify([s.scores,s.teams,ps.map(p=>[p.uid,p.team])])
  if(signature!==lastRanking){ranking(pod,s,ps);lastRanking=signature}
  draw()
 },bubble(x){
  const e=div('bubble',faceEl(ps.find(p=>p.uid===x.uid),32),x.word?x.word+' +1':x.len+'자 접수!')
  bubbles.append(e);while(bubbles.childElementCount>1&&(bubbles.childElementCount>3||bubbles.scrollWidth>bubbles.clientWidth+1))bubbles.firstChild.remove()
  if(!scene)setTimeout(()=>e.remove(),1900)
 },dispose(){clear();clearTimeout(stationTimer);big?.close();window.removeEventListener('keydown',hot)}}
}
