import {h,dialog,toast,copy,confirm} from './ui.js'
import {call} from './api.js'
import {printMaps} from './draw.js'
import {encode} from './qr.js'
import {row,bar,btn,link,empty,teacher,ways,states,go,check,select,canvas,previews,comment,homeLink,full,styleOf,poll,valid,paint} from './pg-common.js'

const who=(person,names)=>names&&person?.name?[person.number,person.name].filter(Boolean).join(' '):person?.nick||'친구'
const label=(m,names=false)=>[m.klass,m.grp?m.grp+'모둠':m.who?who(m.who,names):'우리 반',names&&m.team?.map(p=>who(p,true)).join(', ')].filter(Boolean).join(' · ')
const classSelect=(ids,update)=>select('반',[['','모든 반'],...ids.map(id=>[id,id])],'',update)
export async function students(host){
 const filter=classSelect((await call('teacher.classes')).map(c=>c.id),load)
 const grid=h('div.pg-grid'),names=check('이름 보기',false,load)
 host.replaceChildren(homeLink(),bar('학생들이 만든 지도',filter,names),grid)
 let seq=0
 async function load(){
  const stamp=++seq
  const maps=(await call('teacher.personal',{klass:filter.value||undefined})).filter(m=>valid(m.id))
  if(stamp!==seq)return
  const slots=maps.map(m=>canvas(m))
  grid.replaceChildren(...maps.map((m,i)=>h('article.card.pg-stack',
   h('a',{href:'#/m/'+m.id},slots[i],h('strong',m.title)),who(m.who,names.firstChild.checked),btn(m.comment?'한마디 고치기':'한마디',()=>comment(m,load)))))
  if(!maps.length)grid.append(empty('아직 만든 지도가 없어요.'))
  await previews(maps,slots)
 }
 await load()
}
function share(id,title){
 const url=new URL('./#/a/'+id,location.href).href
 const matrix=encode(url),scale=12,size=(matrix.length+8)*scale
 const c=h('canvas.pg-qr',{width:size,height:size,'aria-label':'학생용 수업 QR'})
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,size,size);ctx.fillStyle='black'
 matrix.forEach((line,y)=>line.forEach((dark,x)=>{if(dark)ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale)}))
 return dialog('학생 링크·QR',()=>h('div.pg-center',h('h1',title),c,h('p',url),btn('링크 복사',async b=>{await copy(url);b.textContent='복사했어요'},'navy')),{wide:true})
}
function present(list,index){
 list=[...list]
 let timer,advance,box
 function stop(){clearInterval(timer);timer=null;advance.textContent='자동 넘김'}
 function keys(e){
  if(e.key==='ArrowRight')move(1)
  if(e.key==='ArrowLeft')move(-1)
 }
 function move(step){
  index=(index+step+list.length)%list.length
  const m=list[index],c=h('canvas.pg-slide',{'aria-label':m.title})
  paint(c,m,1800,1080)
  box.replaceChildren(h('h2',label(m)+'　'+(index+1)+' / '+list.length),c)
 }
 return dialog('갤러리 발표',()=>{
  box=h('div')
  advance=btn('자동 넘김',()=>{
   if(timer)return stop()
   timer=setInterval(()=>move(1),8000);advance.textContent='멈추기'
  })
  move(0);document.addEventListener('keydown',keys)
  return h('div.pg-center',box,row(btn('이전',()=>move(-1),'','back'),advance,btn('다음',()=>move(1),'','next')))
 },{wide:true,onclose:()=>{stop();document.removeEventListener('keydown',keys)}})
}
async function merge(a,maps){
 const nodes=[{id:'root',text:a.title}],branches=[]
 let serial=0,trimmed=false
 const next=()=>'part'+(++serial)
 for(const [i,m] of maps.slice(0,599).entries()){
  const list=await full(m.id),id=next()
  const name=m.grp?m.klass+' '+m.grp+'모둠':who(m.who)
  nodes.push({id,parent:'root',pos:i,side:i%2?-1:1,color:i%10+1,text:name,note:[list[0].text,list[0].note].filter(Boolean).join('\n').slice(0,600)})
  branches.push({list:list.slice(1),ids:new Map([['root',id]])})
 }
 // 한 모둠씩 돌아가며 같은 깊이의 생각부터 담는다.
 for(let i=0;branches.some(b=>b.list.length>i);i++){
  for(const {list,ids} of branches){
   const n=list[i]
   if(!n)continue
   if(nodes.length>=600){trimmed=true;break}
   const id=next()
   ids.set(n.id,id)
   nodes.push({...n,id,parent:ids.get(n.parent),link:n.link?ids.get(n.link):undefined})
  }
  if(trimmed)break
 }
 if((trimmed||maps.length>599)&&!await confirm('생각이 600개를 넘어요','각 지도에서 순서대로 600개까지만 담아요. 원래 지도는 그대로 남아요.','모으기'))return
 go('m/'+await call('map.new',{nodes,...styleOf(a)}))
}
function print(list){
 const names=check('이름과 번호 넣기'),paper=select('종이 크기',[['a4','A4'],['a3','A3']],'a4')
 return dialog('지도 인쇄',close=>h('div.pg-stack',list.length+'장을 한 쪽에 한 장씩 인쇄해요.',names,paper,btn('인쇄하기',async()=>{
  const pages=[],include=names.firstChild.checked
  for(const m of list){
   const page={title:m.title,sub:label(m,include),nodes:m.nodes,...styleOf(m)}
   if(include){
    const r=await call('sync',{map:m.id,ops:[],since:0})
    page.nodes=r.nodes
    page.names=new Map(r.people.filter(p=>!p.teacher).map(p=>[p.n,who(p,true)]))
   }
   pages.push(page)
  }
  close()
  await printMaps(pages,{paper:paper.value,names:false})
 },'navy')))
}
async function participation(a,klass,names,refresh,only=false){
 const people=(await call('teacher.students',{act:a.id})).filter(p=>!klass||p.klass===klass)
 const missing=people.filter(p=>!p.thoughts)
 const text=p=>p.klass+' · '+who(p,names)
 return dialog(only?'아직 시작 전':'참여 현황',close=>h('div.pg-stack',
  !a.classes.length&&h('p','모든 학생 수업은 들어온 학생만 보여요.'),
  row('아직 시작 전 '+missing.length+'명',btn('목록 복사',async b=>{await copy(missing.map(text).join('\n'));b.textContent='복사했어요'})),
  a.way==='group'&&h('p','자리를 바꿔도 이미 쓴 생각은 원래 모둠에 남아요.'),
  ...(only?missing:people).map(p=>{
   const seat=select(who(p,names)+' 모둠',Array.from({length:a.groups+1},(_,i)=>[i,i?i+'모둠':'자리 없음']),p.grp)
   return row(h('span.grow',text(p)),h('span.pill',p.thoughts?'참여했어요':'아직 시작 전'),a.way==='group'&&seat,a.way==='group'&&btn('자리 바꾸기',async()=>{
    await call('teacher.seat',{act:a.id,email:p.email,grp:+seat.value});close();await refresh();toast('모둠 자리를 바꿨어요.')
   }))
  })),{wide:true})
}
export async function wall(host,id){
 const data=new Map(),cards=new Map()
 let a,maps=[],shown=[],version=0,signature='',actionKey=''
 const grid=h('div.pg-grid'),actions=row(),status=row(),heading=h('h1'),tools=h('div.pg-state-tools')
 const classes=teacher?(await call('teacher.classes')).map(k=>k.id):[]
 const names=check('이름 보기',false,()=>render(true))
 const sort=select('정렬',[['number','번호순'],['recent','최근순'],['missing','아직 시작 전']],'number',async()=>{
  if(sort.value==='missing'){sort.value='number';await participation(a,filter.value,names.firstChild.checked,load,true)}
  render()
 })
 let large=false
 try{large=localStorage.mmWall==='big'}catch{}
 const size=select('그림 크기',[['','작은 그림'],['big','큰 그림']],large?'big':'',()=>{
  large=size.value==='big'
  try{localStorage.mmWall=size.value}catch{}
  cards.clear();render(true)
 })
 let filter
 async function update(p){await call('teacher.state',{act:id,...p});await load()}
 function board(){
  if(a.way==='solo'&&!shown.length)return toast('학생이 지도를 시작하면 열 수 있어요.')
  const options=a.classes.length?a.classes:classes
  const klass=select('전자칠판 반',(options.length?options:['']).map(k=>[k,k||'모든 학생']),filter.value||options[0])
  const grp=select('전자칠판 모둠',Array.from({length:a.groups},(_,i)=>[i+1,i+1+'모둠']),1)
  return dialog('전자칠판으로 열기',close=>h('div.pg-stack',
   a.way!=='solo'&&row(klass,a.way==='group'&&grp,btn('선택한 지도 열기',async()=>{
    const map=await call('map.open',{act:id,klass:klass.value,grp:+grp.value})
    close();go('m/'+map+'/board')
   },'navy')),
   ...shown.map(m=>btn(label(m)+' · '+m.title,()=>{close();go('m/'+m.id+'/board')}))))
 }
 function render(force=false){
  shown=maps.filter(m=>!teacher||!filter.value||m.klass===filter.value)
  if(sort.value==='recent')shown.sort((x,y)=>Date.parse(y.at)-Date.parse(x.at))
  const locked=maps.length&&maps.every(m=>m.lock)
  const key=JSON.stringify([a.title,a.state,a.show,locked,a.way,shown.map(m=>[m.id,m.rev,m.team,m.who])])
  if(!force&&signature===key)return
  signature=key
  heading.textContent=a.title
  status.replaceChildren(h('span.pill',ways[a.way]),h('span.pill.gold',states[a.state]),teacher?'지도 '+shown.length+'장':'친구 지도 함께 보기')
  const real=teacher&&names.firstChild.checked
  const nextKey=JSON.stringify([a.state,a.show,locked,a.way,real])
  if(teacher&&nextKey!==actionKey)tools.replaceChildren(
   link('수업 고치기','#/a/'+id+'/edit','plain','edit'),
   btn(a.state==='open'?'수업 닫기':'수업 열기',()=>update({state:a.state==='open'?'closed':'open'}),'plain'))
  if(teacher&&nextKey!==actionKey)actions.replaceChildren(
   btn(locked?'다시 쓰기':'모두 잠깐 멈추기',()=>maps.length?update({lock:!locked}):toast('학생이 시작하면 멈출 수 있어요.')),
   btn('친구 지도 함께 보기 '+(a.show?'켜짐':'꺼짐'),()=>update({show:!a.show}),a.show?'gold':''),
   btn('참여 현황',()=>participation(a,filter.value,real,load),'','user'),
   btn('갤러리 발표',()=>shown.length?present(shown,0):toast('발표할 지도가 없어요.')),
   btn('인쇄',()=>shown.length?print([...shown]):toast('인쇄할 지도가 없어요.'),'','print'),
   ...(a.way==='all'?[]:[btn('한 장으로 모으기',()=>shown.length?merge(a,[...shown]):toast('모을 지도가 없어요.'),'','map')]))
  actionKey=nextKey
  const view=large?[1200,750,560]:[]
  grid.classList.toggle('pg-large',large)
  const elements=shown.map(m=>{
   const title=label(m,real)
   const cached=cards.get(m.id)
   if(cached?.rev===m.rev&&cached.title===title)return cached.el
   const c=cached?.rev===m.rev?cached.c:canvas(m,...view)
   const open=teacher?link('열기','#/m/'+m.id):btn('크게 보기',()=>present([...shown],shown.findIndex(x=>x.id===m.id)))
   const el=h('article.card.pg-stack',row(h('strong.grow',title),m.done&&h('span.pill.ok','완성'),m.lock&&h('span.pill.gold','멈춤')),
    h('button.pg-image',{'aria-label':m.title,onclick:()=>teacher?go('m/'+m.id):open.click()},c),h('strong',m.title),
    row(open,teacher&&btn(m.comment?'한마디 고치기':'한마디',()=>comment(m,load),'plain')))
   cards.set(m.id,{el,c,rev:m.rev,title})
   return el
  })
  if(teacher&&a.way==='all')for(const klass of a.classes.length?a.classes:classes){
   if((!filter.value||filter.value===klass)&&!shown.some(m=>m.klass===klass))elements.push(h('article.card.pg-stack',h('strong',klass+' · 아직 시작 전'),canvas({...a,nodes:a.starter},...view),btn('반 지도 열기',async()=>go('m/'+await call('map.open',{act:id,klass})))))
  }
  if(!elements.length)elements.push(empty('아직 펼친 지도가 없어요.'))
  const keep=new Set(elements)
  for(const el of [...grid.children])if(!keep.has(el))el.remove()
  elements.forEach((el,i)=>{if(grid.children[i]!==el)grid.insertBefore(el,grid.children[i]||null)})
 }
 async function load(){
  const stamp=++version
  const r=await call('act.maps',{act:id,have:Object.fromEntries([...data].map(([k,v])=>[k,v.rev]))})
  if(stamp!==version||!host.isConnected)return
  a=r.act
  maps=r.maps.filter(m=>valid(m.id)).map(m=>{
   const item={...m,nodes:m.nodes||data.get(m.id)?.nodes}
   data.set(m.id,item);return item
  })
  if(!filter){
   actions.classList.add('pg-actions')
   filter=classSelect(a.classes.length?a.classes:classes,()=>render())
   host.replaceChildren(homeLink(),h('section.card.pg-stack',status,heading,
    teacher&&row(btn('전자칠판으로 열기',board,'navy big','board'),btn('학생 링크·QR',()=>share(id,a.title),'gold big','qr'),tools),
    teacher&&actions),teacher?bar('함께 보기',filter,sort,size,names):'',grid)
  }
  render()
 }
 await load()
 poll(host,load,teacher?4000:8000)
}