import {h,div,p,row,stack,title,eyebrow,go,btn,owl,meter,mission,fireworks,chime,wait,run} from './ui.js'
import {teacher} from './api.js'

export function openBoard(getState,finish){
 const screen=div('board')
 const backdrop=[...document.querySelectorAll('header,main')]
 backdrop.forEach(e=>e.inert=true)
 document.body.append(screen)
 screen.requestFullscreen?.().catch(()=>{})
 let timer,playing=false,count=0,current='',started=false
 function leave(){
  clearInterval(timer)
  if(document.fullscreenElement===screen)document.exitFullscreen().catch(()=>{})
  document.removeEventListener('fullscreenchange',back)
  backdrop.forEach(e=>e.inert=false)
  screen.remove();finish()
 }
 function back(){if(!document.fullscreenElement&&screen.isConnected)leave()}
 document.addEventListener('fullscreenchange',back)
 const exit=btn('닫기',leave,'bare','close')
 function ceremony(s){
   started=true
   const members=s.members.filter(m=>m.active),ring=[members[0]]
   while(ring.length<members.length)ring.push(members.find(x=>x.id===ring.at(-1).buddyId))
   const n=ring.length
   const progress=h('input',{type:'range',min:0,max:n,value:0,'aria-label':'고리 진행'})
   const label=title('우리 반 비밀 친구'),lead=eyebrow('마니또 → 마니띠')
   const grid=div('ring'),nodes=ring.map(m=>div('node',m.name))
   const line=document.createElementNS('http://www.w3.org/2000/svg','svg')
   grid.append(line,...nodes)
   const play=btn('잠시 멈춤',()=>toggle(!playing))
   progress.oninput=()=>{toggle(false);count=+progress.value;paint()}
   function paint(){
     const done=count===n
     progress.value=count
     grid.classList.toggle('complete',done)
     label.textContent=done?'모든 마음이 이어졌어요!':count?ring[count-1].name+' → '+ring[count].name:ring[0].name+' → ?'
     lead.textContent='마니또 → 마니띠   ·   '+count+' / '+n
     for(const [i,node] of nodes.entries()){
       node.className='node'+(i<=count?' lit':'')+(i===count?' active':'')
       node.textContent=i<=count?ring[i].name:'✦'
     }
     ;[...line.children].forEach((x,i)=>{
       x.classList.toggle('lit',i<count)
       x.classList.toggle('latest',i===count-1&&!done)
     })
     screen.querySelector('.fireworks')?.remove()
     if(done){toggle(false);screen.append(fireworks());chime()}
   }
   function layout(){
    const w=grid.clientWidth,hg=grid.clientHeight
    const round=n<=14&&w>640&&hg>320
    grid.classList.toggle('round',round)
    const cols=Math.max(1,Math.min(n,Math.ceil(Math.sqrt(n*w/hg*.55))))
    const rows=Math.ceil(n/cols)
    grid.style.gridTemplateColumns='repeat('+cols+',1fr)'
    grid.style.gridTemplateRows='repeat('+rows+',1fr)'
    grid.style.fontSize=Math.max(12,Math.min(35,w/cols/6,hg/rows*.38))+'px'
    if(round)grid.style.fontSize=Math.min(34,w/42,hg/17)+'px'
    nodes.forEach((node,i)=>{
      node.removeAttribute('style')
      if(round){
        const angle=2*Math.PI*i/n
        node.style.left=(50+40*Math.sin(angle))+'%'
        node.style.top=(50-41*Math.cos(angle))+'%'
        node.style.width=Math.min(w*.16,hg*3.35/n)+'px'
      }
      const r=Math.floor(i/cols)
      node.style.gridArea=(r+1)+' / '+(r%2?cols-i%cols:i%cols+1)
      node.style.fontSize=Math.min(1,Math.max(.54,6/ring[i].name.length))+'em'
    })
    line.replaceChildren()
    nodes.forEach((a,i)=>{
      const b=nodes[(i+1)%n],path=document.createElementNS(line.namespaceURI,'path')
      const xy=x=>round?[x.offsetLeft,x.offsetTop]:[x.offsetLeft+x.offsetWidth/2,x.offsetTop+x.offsetHeight/2]
      const [x,y]=xy(a),[u,v]=xy(b)
      const loop=i===n-1&&!round
      path.setAttribute('d','M'+x+' '+y+(loop?' V'+(hg-5)+' H5 V'+v:'')+' L'+u+' '+v)
      path.setAttribute('pathLength','1')
      const group=document.createElementNS(line.namespaceURI,'g')
      const arrow=document.createElementNS(line.namespaceURI,'polygon')
      const ax=loop?5:(x+u)/2,ay=(y+v)/2,angle=loop?-90:Math.atan2(v-y,u-x)*180/Math.PI
      arrow.setAttribute('points','-5,-6 5,0 -5,6 -2,0')
      arrow.setAttribute('transform','translate('+ax+' '+ay+') rotate('+angle+')')
      group.append(path,arrow)
      line.append(group)
    })
    paint()
   }
   function toggle(on){
     clearInterval(timer);playing=on
     if(on&&count===n){count=0;paint()}
     play.textContent=playing?'잠시 멈춤':count===n?'다시 보기':'계속 보기'
     if(on)timer=setInterval(()=>{count++;chime([392+count%8*48]);paint()},1250)
   }
   screen.replaceChildren(row(owl(),stack(lead,label),exit),grid,row(play,progress,btn('건너뛰기',()=>{count=n;paint()})))
   const observer=new ResizeObserver(()=>{if(screen.isConnected)layout();else observer.disconnect()})
   observer.observe(grid);layout()
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){count=n;paint()}else toggle(true)
 }
 async function countdown(){
   started=true
   const number=title('3')
   screen.replaceChildren(div('countdown',eyebrow('비밀 친구를 공개해요'),number))
   for(const x of [3,2,1]){
     if(!screen.isConnected)return
     number.textContent=x;chime([784-x*100])
     await wait(1000)
   }
   if(!screen.isConnected)return
   try{await teacher.reveal();ceremony(getState())}
   catch(e){started=false;screen.replaceChildren(stack(p(e.message),go('다시 시도',countdown),exit))}
 }
 function update(){
   if(started||!screen.isConnected)return
   const s=getState(),{room,thermometer}=s
   if(room.phase==='revealed'||room.phase==='closed')return ceremony(s)
   const key=JSON.stringify([room,thermometer])
   if(key===current)return
   current=key
   screen.replaceChildren(row(eyebrow('MY Manito'),exit),
    div('boardmain',owl(),title('우리 반 비밀 우체국'),meter(thermometer),div('today',eyebrow('오늘의 미션'),mission(room.missions.find(x=>x.day===room.today)))),
    row(p('남은 날 '+Math.max(0,(Date.parse(room.endDate)-Date.parse(room.today))/86400000)+'일'),
     room.phase==='open'&&btn('공개식 준비',()=>{
      started=true
      screen.replaceChildren(div('countdown',title('공개식을 시작할까요?'),p('3초 뒤 모두의 기기에서 마니또가 공개돼요. 되돌릴 수 없어요.'),row(go('공개 시작',countdown),exit)))
     },'end','star')))
 }
 update();exit.focus()
 return {update,leave}
}
