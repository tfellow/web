import {e,box,row,h,p,btn,ib,ask,popup,toast,storage,show,label,icon,rustle,failure} from './ui.js'
import {clean,paint,paper,sticker,stickerNames,stickerGroups,papers,badges,pens,inks,fontFor,listFonts,fontNames,clamp,hearts} from './art.js'
import {call} from './api.js'
export const key=(ctx,f)=>'draft:'+ctx.email+':'+ctx.room.id+':'+f.id
export function friends(ctx){
 const {list,room,teacher}=ctx
 const done=list.filter(f=>f.note&&f.note.state!=='back').length
 const result=box(''),bar=box('garland',list.map((_,i)=>i<done?sticker([25,26,24][i%3],21):e('i')))
 result.append(box('progress',box('between',h(teacher?'선생님 한마디':'내가 쓴 편지'),e('strong','',list.length+'명 중 '+done+'명에게 썼어요')),bar,done===list.length&&row(sticker(11),'모두에게 마음을 전했어요!')))
 const grid=box('friends')
 for(const f of list){
 const n=f.note,back=n?.state==='back',draft=storage.read(key(ctx,f)),special=f.role!=='student'
 const card=btn([row(special?sticker(f.role==='class'?2:0,38):e('small','num',String(f.number).padStart(2,'0')),e('strong','',special?f.role==='class'?'우리 반에게':f.name+'께':f.name)),
 e('span','status',icon(back?'write':n?'check':'write'),back?'다시 써요':draft?'이어서 쓰기':n?'썼어요':'쓰기'),
 back&&p('선생님이 조금 고쳐 달라고 하셨어요. '+(n.reason||'')),n?.thanks?row(sticker(25,24),hearts[n.thanks]):null],()=>edit(ctx,f),'friend '+(back?'returned':special?'special':n?'done':''))
 grid.append(card)
 }
 result.append(grid);return result
}
export function sent(ctx){
 const list=ctx.list.filter(f=>f.note||storage.read(key(ctx,f)))
 const wall=box('wall')
 for(const f of list){
 const n=f.note,draft=storage.read(key(ctx,f))
 wall.append(box('sheet',h(f.name+'에게'),n&&paper(n,ctx.theme),n?.thanks?row(sticker(25,32),hearts[n.thanks]):null,draft&&box('',p('기기에 남은 임시 글'),paper(draft,ctx.theme))))
 }
 return box('',h('내가 쓴 편지'),list.length?wall:p('아직 쓴 편지가 없어요.'))
}
// 처음 편지지: 쓰는 사람과 받는 사람의 번호를 함께 써서, 한 사람이 받는 편지도 한 사람이 쓰는 편지도 골고루 다르게 한다.
function starter(w,r,theme){
 const k=w*5+r*7
 return {p:(theme.p+k)%24,font:(w+r*3)%8,ink:(w+r)%6,items:[[k%2?theme.m:(w+r*5)%12,868,841,51,10],[60+k%8,530,67,78,(k%3-1)*6]]}
}
const prompts=[['고마웠던 일','어려울 때 친구가 어떻게 도와줬나요?'],['함께한 추억','둘이 가장 크게 웃었던 순간은 언제인가요?'],['멋진 점','친구를 보며 나도 배우고 싶었던 점은 뭔가요?'],['내년 응원','친구가 내년에 꼭 해 봤으면 하는 일은 뭔가요?']]
const bytes=s=>new TextEncoder().encode(JSON.stringify(s).replace(/[:,]/g,'$& ')).length
function edit(ctx,f){
 const {room,theme,teacher,list}=ctx,k=key(ctx,f),base=f.note,draft=storage.read(k)
 const s=clean((draft||base)?.style||starter(ctx.number||0,f.number||0,theme),f.id,theme)
 const n={body:(draft||base)?.body||'',style:s,from:teacher||room.showNames?ctx.name:null,teacher:!!teacher}
 const canvas=e('canvas'),preview=box('preview',canvas),area=e('textarea'),counter=e('small'),tray=box('tray'),tabs=box('row tabs'),tools=box('tools',tabs,tray)
 const warning=box('hint'),heading=f.role==='class'?'우리 반에게':f.name+(f.role==='teacher'?'께':'에게')
 let selected=-1,mode=0,cat=0,color=1,width=4,composing=false,busy=false,drag=null,remaining=e('small'),saved=e('small')
 area.placeholder='함께한 순간을 떠올리며 한마디를 써 보세요.';area.rows=4;label(area,'편지 내용');area.value=n.body
 const redraw=()=>{
 paint(canvas,n,theme,selected)
 remaining.textContent='손그림 약 '+Math.max(0,Math.floor((5400-bytes(s))/4))+'점 더 그릴 수 있어요'
 }
 function update(persist=true){
 if(composing)return
 n.body=area.value
 if(persist){saved.textContent=storage.set(k,{style:s,body:n.body})?'기기에 임시 저장했어요':'임시 저장 공간이 부족해요'}
 counter.textContent=Array.from(n.body).length+' / 200자 · '+n.body.split('\n').length+' / 10줄'
 warning.textContent=n.body.trim()&&list.filter(x=>x!==f&&x.note?.body===n.body.trim()).length>=2?'이 친구와 나만 아는 추억 한 줄을 더해 보면 어때요?':''
 redraw()
 }
 area.addEventListener('compositionstart',()=>{composing=true})
 area.addEventListener('compositionend',()=>{composing=false;update()})
 area.oninput=()=>update()
 area.onfocus=()=>setTimeout(()=>area.scrollIntoView({block:'nearest'}),250)
 function controls(){
 tabs.replaceChildren(...['편지지','글씨','스티커','손그림','멋진 점'].map((x,i)=>btn(x,()=>{mode=i;selected=-1;redraw();controls();if(innerWidth<760)preview.scrollIntoView({block:'start'})},i===mode?'active':'')))
 tray.replaceChildren()
 preview.classList.toggle('interactive',mode===2||mode===3)
 const pick=(key,i)=>{s[key]=i;update();controls()}
 const swatches=(arr,v,fn)=>row(...arr.map((col,i)=>{
 const b=label(btn(i===v?icon('check'):'',()=>fn(i),'swatch'),['초코','장미','보라','남색','숲','밤색','분홍','귤','민트','파랑'][i]);b.style.background=col;return b}))
 if(!mode){
 const grid=box('papergrid')
 papers.forEach((title,i)=>grid.append(btn([paint(e('canvas'),{body:'고마워 ♡',style:{p:i,items:[]}},theme,-1,1),title],()=>pick('p',i),s.p===i?'chosen':'')))
 tray.append(grid)
 }
 if(mode===1){
 listFonts()
 tray.append(row(...['작게','보통','크게'].map((x,i)=>btn(x,()=>pick('size',i),s.size===i?'active':''))),swatches(inks,s.ink,i=>pick('ink',i)),box('fontgrid',fontNames.map((x,i)=>{
 const b=btn(x,()=>pick('font',i),s.font===i?'chosen':'');b.style.fontFamily=fontFor(i);return b})))
 }
 if(mode===2){
 const a=s.items[selected]
 const transform=(i,d)=>{a[i]=clamp(a[i]+d,i===3?22:-180,i===3?125:180);update()}
 tray.append(row(e('small','',s.items.length+' / 8'),a?[
 label(btn('−',()=>transform(3,-8)),'축소'),label(btn('+',()=>transform(3,8)),'확대'),label(btn('↶',()=>transform(4,-15)),'왼쪽 회전'),label(btn('↷',()=>transform(4,15)),'오른쪽 회전'),
 btn('빼기',()=>{s.items.splice(selected,1);selected=-1;update();controls()})]:'붙인 스티커를 눌러 옮겨요.'))
 const chosen=row(...s.items.map(([id],j)=>label(btn(sticker(id,38),()=>{selected=j;redraw();controls();canvas.focus()},'mini '+(selected===j?'chosen':'')),'붙인 '+stickerNames[id])))
 tray.append(chosen,row(...stickerGroups.map((x,i)=>btn(x,()=>{cat=i;controls()},i===cat?'active':''))),box('stickers',stickerNames.slice(cat*12,cat*12+12).map((name,i)=>{
 const id=cat*12+i
 return label(btn(sticker(id),()=>{
 if(s.items.length===8)return toast('여덟 개까지 붙일 수 있어요.')
 selected=s.items.push([id,220+s.items.length%4*180,70+Math.floor(s.items.length/4)*805,id>=60?95:58,0])-1;update();controls();rustle()
 },'mini'),name)
 })))
 }
 if(mode===3)tray.append(p('왼쪽 또는 위의 편지지에 직접 그려요.'),swatches(pens,color,i=>{color=i;controls()}),row(...[2,4,8].map((v,i)=>btn(['얇게','보통','굵게'][i],()=>{width=v;controls()},width===v?'active':''))),row(btn('한 획 취소',()=>{s.lines.pop();update()}),btn('그림 지우기',async()=>{if(await ask('손그림을 지울까요?',p('스티커와 글은 남아요.'))){s.lines=[];update()}})),remaining)
 if(mode===4)tray.append(p('친구에게 어울리는 배지를 두 개까지 골라요.'),row(...badges.map((x,i)=>btn([sticker(24+i%12,25),x],()=>{
 if(s.badges.includes(i))s.badges.splice(s.badges.indexOf(i),1)
 else if(s.badges.length<2)s.badges.push(i);else return toast('두 개까지 고를 수 있어요.')
 update();controls()
 },s.badges.includes(i)?'active':''))))
 }
 canvas.tabIndex=0
 canvas.onkeydown=ev=>{
 const a=s.items[selected]
 if(!a||!ev.key.startsWith('Arrow'))return
 ev.preventDefault()
 const i=['ArrowUp','ArrowDown'].includes(ev.key)?2:1
 a[i]=clamp(a[i]+(['ArrowLeft','ArrowUp'].includes(ev.key)?-20:20),0,1000);update()
 }
 function point(ev){
 const r=canvas.getBoundingClientRect()
 return [clamp((ev.clientX-r.left)*1000/r.width,0,1000),clamp((ev.clientY-r.top)*1000/r.height,0,1000)]
 }
 function stroke(x,y){
 if(bytes(s)>5380){toast('손그림 공간이 찼어요. 한 획을 지워 보세요.');return}
 const a=s.lines.at(-1)
 const code=v=>v.toString(36).padStart(2,'0')
 if(!a[2]||Math.hypot(x-drag.x,y-drag.y)>7){
 a[2]+=code(x)+code(y);drag.x=x;drag.y=y;update()
 }
 }
 canvas.onpointerdown=ev=>{
 if(drag||mode<2||mode>3)return
 const [x,y]=point(ev)
 if(mode===2){
 selected=s.items.findLastIndex(([,X,Y,z])=>Math.hypot((X-x)*.34,(Y<=75?Y*.258:Y>=830?canvas.height/2-(1000-Y)*.258:Y*canvas.height/2000)-y*canvas.height/2000)<Math.max(24,z*.62))
 controls();redraw();if(selected<0)return
 drag={i:ev.pointerId,x:s.items[selected][1]-x,y:s.items[selected][2]-y}
 }else{
 if(bytes(s)>5350||s.lines.length>=160)return toast('손그림 공간이 찼어요. 한 획을 지워 보세요.')
 drag={i:ev.pointerId};s.lines.push([color,width,'']);stroke(x,y)
 }
 canvas.setPointerCapture(ev.pointerId)
 }
 canvas.onpointermove=ev=>{
 if(drag?.i!==ev.pointerId)return
 const [x,y]=point(ev)
 if(mode===3)stroke(x,y)
 else if(s.items[selected]){s.items[selected][1]=clamp(x+drag.x,0,1000);s.items[selected][2]=clamp(y+drag.y,0,1000);update()}
 }
 canvas.onlostpointercapture=()=>drag=null
 function random(){
 const r=m=>Math.floor(Math.random()*m)
 s.p=r(24);s.font=r(9);s.ink=r(6);s.items=[[60+s.p%8,510,56,97,-5],[r(12),864,851,60,10],[24+r(6),225,68,33,-9]]
 selected=-1;controls();update();rustle()
 }

 async function save(next,erase=false){
 if(busy||composing)return
 if(!erase&&(!area.value.trim()||[...area.value.trim()].length>200||area.value.trim().split('\n').length>10))return toast('한 글자 이상, 200자와 열 줄 안으로 써 주세요.')
 if(erase&&!await ask('이 편지를 지울까요?',p('기기에 남은 임시 글도 지워져요.'),'지우기'))return
 busy=true;wrap.inert=true
 const data={room:room.id,to:f.id,body:area.value,style:s},role=teacher?'teacher.':'student.'
 try{
 const check=await call(role+'room',{room:room.id})
 if(!teacher&&check.room.state!=='write'){await ctx.back();toast('쓰기가 끝났어요. 쓰던 글은 이 기기에 남겨 뒀어요.');return}
 const current=teacher?check.notes.find(x=>x.from===ctx.self&&x.to===f.id):check.friends.find(x=>x.id===f.id)?.note
 if((current?.body!==base?.body||JSON.stringify(current?.style)!==JSON.stringify(base?.style))&&!await ask('다른 곳에서 편지가 바뀌었어요',p('현재 저장된 글은 “'+(current?.body||'빈 편지')+'”예요. 이 화면의 내용으로 바꿀까요?'),'바꾸기'))return
 const res=await call(role+(erase?'erase':'write'),data)
 f.note=erase?null:res
 const local=storage.read(k)
 if(!local||erase||local.body===area.value&&JSON.stringify(local.style)===JSON.stringify(s))storage.set(k,null)
 rustle()
 const i=list.indexOf(f),other=list.slice(i+1).concat(list.slice(0,i)).find(x=>!x.note||x.note.state==='back')
 if(next&&other)edit(ctx,other)
 else{
 await ctx.back()
 if(!other&&!erase)popup('마음을 다 전했어요!',box('center',sticker(11,120),p('한 사람씩 떠올리며 써 준 마음, 정말 고마워요.')))
 }
 toast(erase?'편지를 지웠어요.':'저장했어요!')
 }catch(err){if(err.code==='RP409'){await ctx.back();toast('쓰기가 끝났어요. 쓰던 글은 이 기기에 남겨 뒀어요.')}else failure(err)}
 finally{busy=false;wrap.inert=false}
 }
 const hint=box('hint')
 const writing=box('writing',box('between',h(heading),btn('글감 도움',()=>{
 const body=p(prompts[0][1]);popup('어떤 마음을 전할까요?',row(...prompts.map(([x,y])=>btn(x,()=>body.textContent=y))),body)
 })),hint,area,box('between',saved,counter),warning)
 if(base?.state==='back')hint.textContent='선생님이 조금 고쳐 달라고 하셨어요. '+base.reason
 else if(base?.state==='ok'&&!teacher&&f.role!=='teacher')hint.textContent='고치면 선생님이 한 번 더 확인해요.'
 else if(!teacher)hint.textContent=(f.role==='class'?'공개하면 반 친구들이 함께 읽어요. ':'')+(room.showNames?'내 이름이 함께 보여요.':'받는 사람에게 내 이름은 보이지 않아요.')
 const wrap=box('editor',box('between',btn('목록',ctx.back,'','back'),btn([sticker(28,26),'자동 꾸미기'],random,'soft')),box('workspace',box('left',writing,preview),tools),box('savebar',base&&btn('삭제',()=>save(false,true),'danger'),btn('저장',()=>save(false)),btn('저장하고 다음 친구',()=>save(true),'primary')))
 show(wrap);controls();update(false)
 if(draft)saved.textContent='임시 글을 불러왔어요.'
}
