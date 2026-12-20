import {call} from './api.js'
import {e,box,row,h,p,btn,ib,ask,popup,toast,show,input,select,choose,label,icon,until,failure,main,date} from './ui.js'
import {themeOf,sticker,paper,clean} from './art.js'
import {friends} from './editor.js'
import {reader,ceremony} from './reader.js'
import {printPapers,offline} from './save.js'
import {qr} from './qr.js'
const api=(fn,p)=>call('teacher.'+fn,p)
const student=m=>m.role==='student'
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast('복사했어요.')}catch{const field=e('textarea');field.value=text;popup('선택해서 복사해 주세요',field);field.select()}
}
export function settings({home,user,data,reload}){
 const edit=!!data,r=data?.room||{},room=r.id,old=data?.members.filter(student)||[]
 const title=input('제목',r.title||''),teacherName=input('선생님 이름',data?.members.find(m=>m.role==='teacher').name||'담임 선생님')
 title.maxLength=40;teacherName.maxLength=20
 const due=input('마감',r.due?new Date(+new Date(r.due)+32400000).toISOString().slice(0,16):'','datetime-local')
 // 달력에서 날짜를 고르면 지금 시각이 함께 들어가서 만들자마자 닫힐 수 있다. 남은 시간을 바로 알려 준다.
 const first=due.value,dueHint=box('hint'),noDue=btn('마감 비우기',()=>{due.value='';dueLeft()})
 const dueLeft=()=>{
 const ms=due.value?new Date(due.value+'+09:00')-Date.now():null,m=Math.ceil(ms/60000)
 noDue.hidden=ms===null
 dueHint.textContent=ms===null?"비워 두면 선생님이 '쓰기 마감'을 누를 때까지 쓸 수 있어요.":ms<=0?'이미 지난 시간이에요. 학생이 편지를 쓸 수 없어요.':'마감까지 '+(m<60?m+'분':m<2880?Math.floor(m/60)+'시간':Math.floor(m/1440)+'일')+' 남았어요.'
 return ms
 }
 due.oninput=dueLeft;dueLeft()
 const grade=input('학년',2,'number'),klass=input('반',1,'number')
 const paste=e('textarea'),preview=box('roster'),error=box('hint'),checks={},theme=btn('',()=>choose(t,v=>{t=v;draw()}))
 let t=themeOf(r.theme),members=[]
 const draw=()=>theme.replaceChildren(sticker(t.pet,36),t.name,' · 테마 고르기')
 draw()
 label(paste,'명단 붙여넣기');paste.rows=5;paste.placeholder='번호 이름 이메일을 한 줄에 한 명씩 붙여 넣어요.'
 function parse(){
 error.textContent='';members=[];const issues=[]
 for(const [index,line] of paste.value.split(/\r?\n/).entries()){
 if(!line.trim()||index===0&&/이메일|e-?mail/i.test(line)&&!line.includes('@'))continue
 const cols=line.trim().split(/[\s,;]+/),email=cols.find(x=>x.includes('@'))?.toLowerCase(),num=cols.find(x=>/^\d{1,3}$/.test(x)),name=cols.filter(x=>!x.includes('@')&&x!==num).join(' ')
 const fail=msg=>issues.push(index+1+'행 '+msg)
 if(!email||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||!name||name.length>20||!+num)fail('번호, 이름(20자 이내), 이메일을 확인해 주세요.')
 else if(members.some(x=>x.email===email||x.number===+num))fail('번호 또는 이메일이 겹쳐요.')
 else members.push({number:+num,email,name})
 }
 members.sort((a,b)=>a.number-b.number)
 if(members.length<2||members.length>60)issues.push('학생은 2명부터 60명까지 넣어요.')
 preview.replaceChildren(h('명단 미리 보기 · '+members.length+'명'),...members.map(m=>row(e('b','',m.number+' '+m.name),e('small','',m.email))))
 error.textContent=issues.join(' ');return !issues.length
 }
 function fill(list){paste.value=list.map(m=>[m.number,m.name,m.email].join('\t')).join('\n');parse()}
 if(edit)fill(old)
 paste.oninput=parse
 const load=btn('학교 명단 불러오기',async()=>{
 const list=await api('roster',{grade:grade.value,klass:klass.value})
 if(!list.length)return toast('명단이 없어요. 학년과 반을 확인하거나 직접 붙여 넣어 주세요.')
 if(paste.value&&!await ask('입력한 명단을 바꿀까요?',p('불러온 명단으로 바꿔요.')))return
 fill(list)
 })
 const options=Object.entries({showNames:'쓴 사람 이름 보이기',toTeacher:'선생님께도 쓰기',toClass:'우리 반에게 쓰기'}).map(([k,v])=>{
 const el=checks[k]=input(v,'','checkbox');el.checked=r[k]??true;return e('label','row',el,v)
 })
 const field=(x,v)=>e('label','field',x,v)
 const base=box('panel stack',field('제목',title),field('선생님 이름',teacherName),field('마감 · 선택 사항 (한국 시간)',due),row(dueHint,noDue),theme,...options)
 const roster=box('panel stack',h('학생 명단'),box('grade',grade,'학년',klass,'반',load),field('번호 · 이름 · 이메일 순서는 자유예요.',paste),error,preview)
 async function save(){
 if(!title.value.trim()){title.focus();return toast('제목을 써 주세요.')}
 if(!parse()){paste.focus();return}
 const ms=dueLeft()
 if(ms!==null&&ms<=0&&(!edit||due.value!==first)){due.focus();return toast('마감이 이미 지난 시간이에요. 날짜와 시간을 다시 골라 주세요.')}
 if(ms>0&&ms<3600000&&due.value!==first&&!await ask('마감까지 1시간이 안 남았어요',p(date(new Date(due.value+'+09:00').toISOString(),true)+'에 편지 쓰기가 닫혀요. 이대로 할까요?'),'이대로 저장'))return
 const opts={room,title:title.value,teacherName:teacherName.value,due:due.value?new Date(due.value+'+09:00').toISOString():null,theme:t.id,...Object.fromEntries(Object.entries(checks).map(([k,v])=>[k,v.checked]))}
 if(!edit)return manage(await api('create',{...opts,members}),home,user)
 const changed=members.length!==old.length||members.some(m=>!old.some(x=>x.email===m.email&&x.number===m.number&&x.name===m.name))
 if(changed){
 const fresh=await api('room',{room})
 const removed=fresh.members.filter(m=>student(m)&&!members.some(x=>x.email===m.email))
 const lost=fresh.notes.filter(n=>removed.some(x=>x.id===n.to||x.id===n.from))
 if(removed.length&&!await ask('명단에서 빠지는 학생이 있어요',p(removed.map(x=>x.name).join(', ')+' 학생의 주고받은 글 '+lost.length+'개가 영구히 지워져요.'),'명단 변경'))return
 await api('members',{room,members})
 }
 await api('save',opts);await reload();toast('설정을 저장했어요.')
 }
 const remove=btn('롤링페이퍼 삭제',async()=>{
 if(await ask('롤링페이퍼를 지울까요?',p(r.title+'의 편지와 명단이 모두 지워져요.'),'삭제로 이동')&&await ask('마지막 확인',p('다시 가져올 수 없어요.'),'영구 삭제')){await api('remove',{room});await home()}
 },'danger')
 show(box('between',btn('돌아가기',reload||home,'','back'),h(edit?'설정':'새 롤링페이퍼')),box('formgrid',base,roster),box('savebar',edit&&remove,btn(edit?'설정 저장':'만들기',save,'primary')))
}
export function hints(n,counts){
 const a=[],v=n.body.replace(/\s/g,'').toLowerCase()
 if(/시발|씨발|ㅅㅂ|꺼져|바보|병신|멍청|싫어|죽어|ㅂㅅ|새끼|존나|개같|못생|찐따|닥쳐/.test(v))a.push('거친 말')
 if(/몸무게|뚱|돼지|다이어트|살빼|살쪘|키작|외모|얼굴|몸매|마른|가슴/.test(v))a.push('외모·몸 이야기')
 if(/0\d{1,2}\D?\d{3,4}\D?\d{4}/.test(v))a.push('전화번호')
 if(/@[a-z0-9_.]+|인스타|카톡|아이디|틱톡|instagram/.test(v))a.push('연락처·SNS')
 if(v.length<6)a.push('짧은 글')
 if(counts.get(n.from+v)>1)a.push('같은 글')
 if(clean(n.style).lines.length)a.push('손그림')
 return a
}
function review({data,people,reload,state}){
 const all=data.notes.filter(n=>student(people.get(n.from))&&people.get(n.to).role!=='teacher')
 const writers=data.members.filter(student),receivers=data.members.filter(m=>m.role!=='teacher')
 const counts=new Map()
 for(const n of all){const k=n.from+n.body.replace(/\s/g,'').toLowerCase();counts.set(k,(counts.get(k)||0)+1)}
 const tags=new Map(all.map(n=>[n,hints(n,counts)]))
 const labels=['기다리는 글','살펴볼 글','확인한 글','돌려보낸 글']
 const root=box('queue'),room=data.room.id
 let visible=[],picked=new Set(),busy=false
 const desk=box(''),filters=row()
 function change(k,i){state[k]=i;state.page=0;picked.clear();draw()}
 function filter(k,list,title){return select(title,[title,...list.map(x=>x.name)],i=>change(k,i),state[k])}
 filters.append(select('확인 상태',labels,i=>change('filter',i),state.filter),filter('from',writers,'쓴 사람 전체'),filter('to',receivers,'받는 사람 전체'))
 async function submit(notes,to,reason='',undo=false){
 if(!notes.length||busy)return
 busy=true;root.inert=true
 try{
 let skipped=0
 const send=async (arr,order,reason)=>{skipped+=await api('review',{room,state:order,reason,notes:arr.map(({id,at})=>({id,at}))})}
 if(undo){
 const batches=Map.groupBy(notes,n=>JSON.stringify([n.state,n.reason]))
 for(const [k,batch] of batches)await send(batch,...JSON.parse(k))
 }else await send(notes,to,reason)
 state.undo=undo||skipped?[]:notes
 await reload('확인하기')
 toast(skipped?'학생이 수정한 글 '+skipped+'개는 그대로 두었어요. 다시 읽어 주세요.':undo?'되돌렸어요.':to==='ok'?'확인했어요.':'돌려보냈어요.')
 }finally{busy=false;root.inert=false}
 }
 function approve(notes){return submit(notes,'ok')}
 function sendBack(notes){
 if(!notes.length)return
 const text=e('textarea');label(text,'돌려보내는 이유');text.maxLength=100;text.placeholder='어떻게 고치면 좋을지 알려 주세요.'
 const d=popup('돌려보내기',row(...['다정한 말로 바꿔 주세요.','둘만의 추억을 넣어 볼까요?','개인 정보는 빼 주세요.','그림을 고쳐 주세요.'].map(x=>btn(x,()=>text.value=x))),text,btn('이유와 함께 보내기',async()=>{if(!text.value.trim())return toast('친구가 알 수 있게 이유를 적어 주세요.');d.close();await submit(notes,'back',text.value)},'primary'))
 }
 const per=12
 function draw(){
 const filtered=all.filter(n=>(state.filter===1?n.state==='wait'&&tags.get(n).length:n.state===['wait','','ok','back'][state.filter])&&(!state.from||n.from===writers[state.from-1]?.id)&&(!state.to||n.to===receivers[state.to-1]?.id))
 state.page=Math.min(state.page,Math.max(0,Math.ceil(filtered.length/per)-1))
 visible=filtered.slice(state.page*per,(state.page+1)*per)
 const grid=box('reviewGrid')
 for(const n of visible){
 const who=people.get(n.from).name+' → '+people.get(n.to).name,check=input(who,'','checkbox')
 check.checked=picked.has(n);check.onchange=()=>check.checked?picked.add(n):picked.delete(n)
 const tile=box('reviewcard',e('label','row',check,e('b','',who)),box('hint',tags.get(n).join(' · ')),paper({...n,from:data.room.showNames?people.get(n.from).name:null},themeOf(data.room.theme),2),n.reason&&p(n.reason),row(btn('확인',()=>approve([n]),'primary','check'),btn('돌려보내기',()=>sendBack([n])),btn('원문',()=>popup(who,e('p','original',n.body)))))
 grid.append(tile)
 }
 const pager=row(filtered.length+'개 · '+(state.page+1)+'쪽',state.page>0&&btn('이전',()=>changePage(-1)),(state.page+1)*per<filtered.length&&btn('다음',()=>changePage(1)))
 function changePage(d){state.page+=d;picked.clear();draw();root.scrollIntoView()}
 const controls=row(btn('선택 확인',()=>approve([...picked])),btn('선택 돌려보내기',()=>sendBack([...picked])),btn('보이는 글 모두 확인',()=>approve(visible),'soft'),state.from>0&&btn('이 학생 글 모두 확인',async()=>{
 const batch=all.filter(n=>n.from===writers[state.from-1].id&&n.state==='wait')
 if(await ask('기다리는 글을 모두 확인할까요?',p(writers[state.from-1].name+' 학생이 쓴 대기 글 '+batch.length+'개를 모두 읽었는지 확인해 주세요. 다른 쪽의 글도 포함돼요.')))await approve(batch)
 }),state.undo.length>0&&btn('되돌리기',()=>submit(state.undo,null,'',true)))
 desk.replaceChildren(controls,box('between',pager,e('small','','첫 글 확인 A · 돌려보내기 R · 되돌리기 Z')),visible.length?grid:box('empty',sticker(7,78),p('여기에 해당하는 글이 없어요.')))
 }
 document.addEventListener('keydown',function shortcuts(ev){
 if(!root.isConnected)return document.removeEventListener('keydown',shortcuts)
 if(document.querySelector('dialog[open]')||busy||ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||ev.target.matches('select,textarea,input'))return
 const key=ev.key.toLowerCase()
 if(key==='a')approve(visible.slice(0,1)).catch(failure)
 if(key==='r')sendBack(visible.slice(0,1))
 if(key==='z')submit(state.undo,null,'',true).catch(failure)
 })
 root.append(filters,desk);draw();return root
}

export async function manage(id,home,user,tab='진행 상황',state={filter:0,from:0,to:0,page:0,undo:[]}){
 const data=await api('room',{room:id}),{room:r,members,notes}=data
 const people=new Map(members.map(m=>[m.id,m])),kids=members.filter(student)
 const boss=members.find(x=>x.role==='teacher'),group=members.find(x=>x.role==='class')
 const theme=themeOf(r.theme),waiting=notes.filter(n=>n.state==='wait')
 const reload=(next=tab)=>manage(id,home,user,typeof next==='string'?next:tab,state)
 const written=m=>notes.filter(n=>n.from===m.id&&n.state!=='back'&&(r.toClass||n.to!==group.id)&&(r.toTeacher||n.to!==boss.id))
 const got=m=>notes.filter(n=>n.to===m.id&&n.state==='ok').map(n=>({...n,teacher:n.from===boss.id,from:r.showNames||n.from===boss.id?people.get(n.from).name:null})).sort((a,b)=>b.teacher-a.teacher)
 const total=kids.length-1+Number(r.toTeacher)+Number(r.toClass),stats=kids.map(m=>({m,w:written(m).length,g:got(m),all:notes.filter(n=>n.to===m.id&&n.state!=='back').length}))
 const mean=stats.reduce((a,x)=>a+x.all,0)/(stats.length||1),short=stats.filter(x=>x.all<mean*.75)
 const few=stats.filter(s=>s.g.length<Math.max(3,Math.ceil(kids.length*.45)))
 const listNames=arr=>arr.map(s=>s.m.name).join(', ')||'없어요'
 async function change(to){
 const content=to==='open'?box('stack',p('확인 대기 '+waiting.length+'개와 돌려보낸 글은 공개되지 않아요.'),p('편지가 적은 학생 · '+listNames(few)),p('선생님 편지가 없는 학생 · '+listNames(stats.filter(x=>!x.g.some(n=>n.teacher)))),p(r.showNames?'쓴 사람 이름도 공개해요.':'학생의 이름은 가려요.')):p(r.state==='open'?'이미 읽거나 저장한 편지는 회수할 수 없어요. 공개를 멈출까요?':to==='write'?'학생이 편지를 다시 고칠 수 있어요.':'학생은 더 이상 편지를 고칠 수 없어요.')
 if(!await ask(to==='open'?'공개 전 마지막 확인':'단계를 바꿀까요?',content,{open:'공개하기',closed:'쓰기 마감',write:'다시 쓰기'}[to]))return
 await api('state',{room:id,state:to});await reload(to==='closed'?'확인하기':'진행 상황')
 }
 function progress(){
 const unfinished=stats.filter(x=>x.w<total)
 const grid=box('stats')
 for(const {m,w,g,all} of stats)grid.append(box('stat',e('b','',m.number+' '+m.name),row(e('span','','쓴 글 '+w+' / '+total),e('span','','받은 글 '+all+(all>g.length?' · 확인 '+g.length:''))),e('progress','')))
 grid.querySelectorAll('progress').forEach((el,i)=>{el.max=total;el.value=stats[i].w})
 return box('',box('panel',box('between',h('진행 상황 · 선생님만 볼 수 있어요'),btn('미완료 이름 복사',()=>copy(listNames(unfinished)))),p('아직 시작 전 · '+listNames(stats.filter(x=>!x.w))),p('다른 친구보다 받은 글이 적어요 · '+listNames(short)),p('아직 확인하지 않은 편지도 함께 세었어요. 마음이 더 필요한 학생에게 한마디를 써 주세요.')),grid)
 }
 const teacherCtx={teacher:true,list:[...kids,...(r.toClass?[group]:[])].map(m=>({...m,note:notes.find(n=>n.from===boss.id&&n.to===m.id)})),room:r,theme,name:boss.name,email:user.email,self:boss.id,back:()=>reload('선생님 한마디')}
 const make=m=>({room:r,name:m.name,notes:got(m),theme:themeOf(m.theme||r.theme||(r.state==='open'?'cloud':'picnic')),back:reload,self:m.id})
 function prints(){
 let selected=kids[0]
 return box('panel stack',h('확인된 편지만 담아요'),select('학생 선택',kids.map(x=>x.number+' '+x.name),i=>selected=kids[i]),row(btn('책으로 보기',()=>reader(make(selected),1),'','guide'),btn('학생 한 명 인쇄',()=>printPapers([make(selected)])),btn('학급 전체 인쇄',()=>printPapers(kids.map(make)),'primary'),btn('오프라인 책 저장',()=>offline(make(selected)),'','save')))
 }
 const tabs=['진행 상황','확인하기','선생님 한마디','받은 글','인쇄·책','설정']
 const steps=['write','closed','open'],url=new URL('./',location.href).href
 const next=r.state==='write'?btn('쓰기 마감',()=>change('closed'),'primary'):r.state==='closed'?btn('공개하기',()=>change('open'),'primary'):btn('전자칠판 공개식',async()=>{
 const fresh=await api('room',{room:id})
 if(fresh.room.state!=='open')return reload()
 const board=fresh.room.toClass?fresh.notes.filter(n=>n.state==='ok'&&n.to===group.id).map(n=>({body:n.body,id:n.id,style:n.style,teacher:n.from===boss.id,from:fresh.room.showNames||n.from===boss.id?fresh.members.find(m=>m.id===n.from)?.name:null})):[]
 ceremony({...fresh.room,theme:fresh.room.theme||'cloud'},board,()=>show(box('empty',sticker(0,110),p('화면 공유를 끈 뒤 돌아가세요.'),btn('선생님 화면으로',reload))))
 },'primary')
 const toolbar=box('between toolbar',btn('편지함',home,'','back'),row(btn('학생 링크 복사',()=>copy(url)),btn('칠판용 QR',()=>{
 const d=popup('우리 반 롤링페이퍼',box('center qr',qr(url),h(url)));d.className='wide'
 }),btn('새로고침',reload)))
 const hero=box('panel between teacherHero',row(sticker(theme.pet,74),box('',h(r.title),row(...steps.map((k,i)=>e('span',r.state===k?'current':'',i+1+' '+['쓰기','확인','공개'][i]))))),row(r.state!=='write'&&btn('다시 쓰기',()=>change('write')),r.state==='open'&&btn('공개 멈추기',()=>change('closed')),next))
 const late=r.state==='closed'&&r.due&&new Date(r.due)<=Date.now()?box('panel late',p('마감 시간('+date(r.due,true)+')이 지나 편지 쓰기가 닫혔어요. 학생이 더 써야 하면 다시 쓰기를 눌러 주세요. 마감은 저절로 비워져요.')):''
 const menu=box('row menu',tabs.map(x=>btn(x+(x==='확인하기'?' '+waiting.length:''),()=>x==='설정'?settings({home,user,data,reload:()=>reload('진행 상황')}):x==='받은 글'?reader(make(boss)):reload(x),x===tab?'active':'')))
 show(toolbar,hero,late,menu,tab===tabs[1]?review({data,people,reload,state}):tab===tabs[2]?friends(teacherCtx):tab===tabs[4]?prints():progress(),r.state==='open'?until(r):'')
 if(tab==='확인하기')main.querySelector('.queue').scrollIntoView({block:'start'})
}
