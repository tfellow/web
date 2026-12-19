import {e,box,row,h,p,btn,ib,img,family,popup,toast,show,choose,paintTheme,storage,until,reduced,rustle,label,icon} from './ui.js'
import {paper,paint,clean,badges,hearts,sticker,themeOf} from './art.js'
import {call} from './api.js'
import {keep,saveCard} from './save.js'
export function ribbon(notes){
 const ids=new Set(notes.filter(n=>!n.teacher).flatMap(n=>clean(n.style).badges))
 return ids.size?row(...[...ids].map(i=>e('span','badge',sticker(24+i%12,27),badges[i]))):null
}
function floaters(t){
 return box('floaters',Array.from({length:14},(_,i)=>{
 const fl=sticker([t.m,t.pet,37,28][i%4],38+i%3*14)
 fl.style.cssText+=';left:'+(i<7?i*3:76+(i-7)*3)+'%;animation-delay:-'+i*.58+'s;animation-duration:'+(4+t.i%5+i%3)+'s'
 return fl
 }))
}
export function opening(ctx,done){
 const {room,theme:t,name}=ctx
 let ended=false
 function finish(){if(ended)return;ended=true;storage.set('opened:'+room.id+ctx.self,true);done()}
 const mail=btn([img(t.url),box('flap'),sticker(t.pet,106)],()=>{
 if(root.classList.contains('unseal'))return
 rustle();root.classList.add('unseal')
 for(let i=0;i<7;i++){
 const tile=paper(ctx.notes[i]||{body:'♡',id:i},t,1)
 tile.style.cssText='--dx:'+(i-3)*14+'vw;--deg:'+(i-3)*(8+t.i%7)+'deg;--lag:'+i*.08+'s'
 mail.append(tile)
 }
 setTimeout(finish,reduced()?50:2100)
 },'envelope')
 label(mail,'편지 봉투 열기')
 const root=box('opening world',floaters(t),box('openingText',p(room.title),e('h1','',name+'에게 도착한 마음')),mail,btn('눌러서 열어 보기',()=>mail.click(),'primary'),btn('건너뛰기',finish,'skip'))
 root.dataset.flavor=String(Math.floor(t.i/4));paintTheme(root,t);show(root)
}
export function reader(ctx,mode=0){
 const {room,back}=ctx
 let t=ctx.theme,board=false,index=0
 const top=box('toolbar'),cover=box('cover'),nav=box('viewbar'),body=box('reading'),meta=box('center')
 const root=box('reader world',top,cover,nav,body,meta)
 if(ctx.student)root.dataset.inbox=room.id
 const notes=()=>board?ctx.board:ctx.notes
 const name=()=>board?'우리 반':ctx.name
 function thanks(n,b){
 const d=popup('어떤 마음을 보낼까요?',row(...hearts.map((v,i)=>btn([i?sticker(25,24):null,i?v:'마음 취소'],async()=>{
 await call('student.thank',{room:room.id,note:n.id,thanks:i});n.thanks=i;b.lastChild.textContent=hearts[i];rustle();d.close()
 },n.thanks===i?'active':''))))
 }
 function card(n){
 const actual=paper(n,t)
 const more=btn('글만 읽기',()=>popup('편지 내용',e('p','original',n.body),p(n.from||'친구')))
 const save=ib('save','편지 한 장 저장',()=>saveCard(n,t,name()))
 const b=btn([icon('heart'),e('span','',hearts[n.thanks]||hearts[0])],()=>thanks(n,b),'soft')
 return box('note'+(n.teacher?' teacherNote':''),actual,row(ctx.student&&!board?b:null,more,save))
 }
 const mq=matchMedia('(min-width: 760px)')
 function step(){return mode===1&&mq.matches?2:1}
 function move(dir){
 const i=index+dir*step()
 if(i<0||i>=notes().length)return
 index=i;rustle();render(dir);if(mode===1)nav.scrollIntoView();else root.scrollTop=0
 }
 function render(dir=0){
 root.classList.toggle('solo',mode===2)
 nav.replaceChildren(...['벽','책','하나씩','두루마리'].map((v,i)=>btn(v,()=>{mode=i;index=0;render();if(i!==2)nav.scrollIntoView({block:'start'})},mode===i?'active':'',['wall','guide','one','scroll'][i])))
 body.replaceChildren()
 const arr=notes()
 if(!arr.length){body.append(box('empty',family(),p('곧 선생님이 확인해서 알려 줄게요.')));return}
 if(mode===0||mode===3){
 const wall=box(mode?'roll':'wall',arr.map(card))
 body.append(wall)
 if(mode===3){
 wall.prepend(box('rod'),h(name()+'에게'));wall.append(box('rod bottom'))
 const obs=new IntersectionObserver(entries=>{for(const x of entries)if(x.isIntersecting){x.target.classList.add('rolled');obs.unobserve(x.target)}})
 wall.querySelectorAll('.note').forEach(x=>obs.observe(x))
 }
 }else{
 index-=index%step()
 const prev=ib('back','이전 편지',()=>move(-1)),next=ib('next','다음 편지',()=>move(1))
 prev.disabled=index===0;next.disabled=index+step()>=arr.length
 const pages=box(mode===1?'book':'single',arr.slice(index,index+step()).map(n=>box('page',card(n))))
 if(step()===2&&pages.children.length===1)pages.append(box('page endpage',img(t.url),sticker(t.pet,108),p('오래오래 간직해요')))
 if(dir)(dir<0?pages.firstElementChild:pages.lastElementChild).classList.add(dir>0?'turn':'reverse')
 let start
 pages.ontouchstart=ev=>{start=ev.touches[0]}
 pages.ontouchend=ev=>{const dx=ev.changedTouches[0].clientX-start.clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(ev.changedTouches[0].clientY-start.clientY))move(dx>0?-1:1)}
 body.append(box('paging',prev,mode===2?btn('하나씩 보기 닫기',()=>{mode=0;render();nav.scrollIntoView()},'','close'):row(icon('guide'),'옆으로 넘겨요'),next),pages)
 }
 }
 function draw(){
 paintTheme(root,t)
 top.replaceChildren(ib('back','돌아가기',back),ctx.student?btn('테마',()=>choose(t,async v=>{
 await call('student.theme',{room:room.id,theme:v.id});t=ctx.theme=v;draw()
 })):btn('테마',()=>choose(t,v=>{t=ctx.theme=v;draw()})),btn('다시 열기',()=>opening(ctx,()=>reader(ctx,mode))),btn('간직하기',()=>keep({name:name(),room,theme:t,notes:notes()}),'primary','save'))
 const tabs=row()
 if(ctx.board)tabs.append(...['내 롤링페이퍼','우리 반에게'].map((x,i)=>btn(x,()=>{board=!!i;index=0;draw()},+board===i?'active':'')))
 if(ctx.sent)tabs.append(btn('내가 쓴 편지',ctx.sent))
 const marks=ribbon(notes())
 cover.replaceChildren(img(t.url,'','coverart'),box('coverinfo',row(sticker(t.pet,58),e('strong','',t.name)),e('h1','',name()+'의 롤링페이퍼'),room.title===name()+'의 롤링페이퍼'?null:p(room.title),tabs,marks?e('details','',e('summary','',board?'우리 반의 멋진 점':'친구들이 고른 나의 멋진 점'),marks):null))
 meta.replaceChildren(until(room));render()
 }
 const keys=ev=>{
 if(!root.isConnected){document.removeEventListener('keydown',keys);return}
 if(document.querySelector('dialog[open]')||![1,2].includes(mode))return
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft')move(ev.key==='ArrowRight'?1:-1)
 if(ev.key==='Escape'&&mode===2){mode=0;render();nav.scrollIntoView()}
 }
 document.addEventListener('keydown',keys)
 mq.addEventListener('change',function resize(){if(!root.isConnected)mq.removeEventListener('change',resize);else if(mode===1)render()})
 show(root);draw()
}
export function ceremony(room,notes,back){
 const t=themeOf(room.theme),stage=box('stage'),curtain=box('curtain',box(''),box('')),root=box('ceremony world',floaters(t),curtain,stage)
 paintTheme(root,t)
 let timer,i=-3,paused=false
 function stop(){clearTimeout(timer);if(document.fullscreenElement)document.exitFullscreen();back()}
 function advance(){
 clearTimeout(timer)
 if(!root.isConnected)return
 stage.replaceChildren()
 if(i<0){stage.append(e('h1','',room.title),box('count',-i));rustle()}
 else{
 root.classList.add('reveal')
 if(i<notes.length)stage.append(h('우리 반에게'),paper(notes[i],t),ribbon([notes[i]])||'')
 else{
 const marks=ribbon(notes)
 stage.append(family(),e('h1','','이제 내 롤링페이퍼를 열어 보세요'),marks?box('classmarks',h('우리 반의 멋진 점'),marks):'',btn('다시 보기',()=>{i=-3;root.classList.remove('reveal');advance()}));return
 }}
 const wait=i++<0?1100:6500
 if(!paused)timer=setTimeout(advance,wait)
 }
 root.append(box('ceremonytools',btn('전체 화면',()=>root.requestFullscreen?.()),btn('멈춤',ev=>{paused=!paused;ev.currentTarget.textContent=paused?'계속':'멈춤';if(paused)clearTimeout(timer);else advance()}),btn('다음',advance),btn('마치기',()=>{i=notes.length;advance()}),btn('나가기',stop)))
 show(root);root.requestFullscreen?.().catch(()=>{});advance()
}
