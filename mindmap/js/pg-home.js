import {h,dialog,toast,confirm} from './ui.js'
import {call,signInButton} from './api.js'
import {art,row,bar,btn,link,empty,frames,teacher,ways,states,go,enter,canvas,previews,report,homeLink,poll,valid,composing} from './pg-common.js'

const picture=()=>h('picture',h('source',{media:'(max-width: 620px)',srcset:'assets/pg-phone.webp'}),h('img',{src:'assets/pg-desk.webp',alt:''}))
export function entrance(host){
 const slot=h('div.pg-login')
 host.replaceChildren(h('section.hero.pg-hero.pg-entrance',h('div.pg-intro',art('welcome',116),h('h1','MY Mind Map'),h('p','Google 계정으로 들어와 생각 지도를 펼쳐 봐요.'),slot),picture()))
 const retry=()=>slot.replaceChildren(btn('Google 로그인 다시 시도',login,'navy'))
 function login(){
  slot.textContent=''
  signInButton(slot,retry).catch(retry)
 }
 login()
}
function fromText(value){
 const nodes=[],stack=[]
 let main=0
 for(const line of value.replaceAll('\t','  ').split(/\r?\n/)){
  if(!line.trim())continue
  const depth=line.search(/\S/),text=line.trim().replace(/^[-*•] +/,'')
  if(text.length>120)throw Object.assign(new Error('한 줄을 120자 이내로 줄여 주세요.'),{code:'size'})
  while(stack.length>1&&stack.at(-1).depth>=depth)stack.pop()
  const parent=stack.at(-1)?.id,id=parent?'item'+nodes.length:'root'
  nodes.push({id,text,parent,pos:nodes.length,...(parent==='root'?{side:main%2?-1:1,color:main++%10+1}:{})})
  stack.push({depth,id})
 }
 return nodes
}
function quick(){
 let template
 const input=h('textarea',{rows:1,placeholder:'가운데 주제를 써 보세요','aria-label':'가운데 주제',onkeydown:e=>enter(e,start),oninput:()=>{if(!composing)input.rows=Math.min(5,input.value.split('\n').length)}})
 const start=btn('시작',async()=>{
  if(!input.value.trim()){input.focus();return toast('가운데 주제를 써 주세요.')}
  const nodes=fromText(input.value)
  if(template&&nodes.length===1)nodes.push(...template.nodes.slice(1))
  else if(nodes.length>1&&!await confirm('글로 지도 만들기','들여쓰기에 맞춰 생각 '+nodes.length+'개를 이어요. 선택한 틀은 쓰지 않아요.','만들기'))return
  const id=await call('map.new',{nodes,look:template?.look,shape:template?.shape})
  if(input.isConnected)go('m/'+id)
 },'navy','next')
 const clear=btn('선택 취소',()=>{template=null;pick.lastChild.textContent='틀 고르기';clear.hidden=true},'plain')
 clear.hidden=true
 const pick=btn('틀 고르기',async()=>{
  const t=await frames()
  if(!t)return
  if(!input.value||input.value===template?.nodes[0].text)input.value=t.nodes[0].text
  template=t;pick.lastChild.textContent=t.en;clear.hidden=false;input.focus();input.select()
 },'gold','grid')
 return h('div.pg-quick',h('div.pg-entry',input,start),row(pick,clear,h('span.muted','여러 줄을 붙여 넣어도 돼요.')))
}
function personal(host,user,refresh){
 const live=user.maps.filter(m=>!m.dead&&valid(m.id)),dead=user.maps.filter(m=>m.dead&&valid(m.id))
 const change=async(m,on)=>{await call('map.trash',{map:m.id,on});await refresh()}
 const bin=()=>dialog('휴지통',close=>h('div.pg-stack',dead.length?dead.map(m=>row(h('strong.grow',m.title),
  btn('되살리기',async()=>{await change(m,false);close()}),
  btn('완전히 지우기',async()=>{
   if(await confirm('완전히 지울까요?',m.title+' 지도는 다시 살릴 수 없어요.','완전히 지우기',{danger:true})){
    await call('map.erase',{map:m.id});close();await refresh()
   }
  },'plain'))):empty('휴지통이 비었어요.')))
 const menu=m=>dialog(m.title,close=>h('div.pg-stack',
  btn('열기',()=>{close();go('m/'+m.id)},'navy'),
  btn('복제',async()=>{const id=await call('map.copy',{map:m.id});close();go('m/'+id)}),
  teacher&&btn('이 지도로 수업 열기',()=>{close();go('new/'+m.id)}),
  btn('휴지통으로 보내기',async()=>{await change(m,true);close()},'','bin')))
 const slots=[],grid=h('div.pg-grid')
 for(const m of live){
  const c=canvas(m);slots.push(c)
  const more=btn('더보기',()=>menu(m),'pg-more','more')
  more.setAttribute('aria-label',m.title+' 더보기')
  grid.append(h('article.card.pg-map',h('a',{href:'#/m/'+m.id},c,h('strong',m.title),m.comment&&h('span.pill.gold','선생님 한마디가 있어요')),more))
 }
 const search=h('input',{type:'search',placeholder:'지도 찾기','aria-label':'지도 찾기',oninput:e=>{
  if(e.isComposing)return
  ;[...grid.children].forEach((el,i)=>el.hidden=!live[i].title.toLowerCase().includes(search.value.trim().toLowerCase()))
 }})
 host.append(bar('내 지도',btn('휴지통 '+dead.length,bin,'plain','bin')),teacher?quick():'',
  teacher?'':h('div.muted','내 지도는 나와 선생님만 볼 수 있어요.'),live.length>8?search:'',live.length?grid:empty('새 지도에 첫 생각을 담아 봐요.'))
 previews(live,slots).catch(report)
}
function studentCard(a){
 const open=a.state==='open',mine=a.my?.mine
 return h('article.card.pg-lesson'+(open?'':'.pg-closed'),
  row(open&&art(a.way,56),h('span.pill',ways[a.way]),!open&&h('span.pill.gold','끝남'),a.due&&h('span.muted',new Date(a.due).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'})+' 마감')),
  h('h3',a.title),open&&h('div.pg-guide',a.guide),
  row(h('span.muted',a.my?.done?'완성했어요':mine?'내 생각 '+mine+'개':'아직 시작 전'),a.my?.comment&&h('span.pill.gold','선생님 한마디가 있어요')),
  row(link(open?(a.way==='group'&&!a.my?'모둠 고르기':'지도 열기'):'보기','#/a/'+a.id,open?'navy':'','next'),
   a.show&&link('친구 지도 보기','#/a/'+a.id+'/all','plain'),
   open&&a.way==='group'&&a.my&&!mine&&link('모둠 바꾸기','#/a/'+a.id+'/seat','plain')))
}
function teacherCard(a,refresh,c){
 const menu=()=>dialog(a.title,close=>h('div.pg-stack',
  ...Object.keys(states).filter(s=>s!==a.state).map(state=>btn(({open:'수업 열기',closed:'수업 닫기',hidden:'숨기기'})[state],async()=>{
   await call('teacher.state',{act:a.id,state});close();await refresh()
  })),
  btn('수업 고치기',()=>{close();go('a/'+a.id+'/edit')}),
  btn('복제',()=>{close();go('new/copy/'+a.id)}),
  btn('수업 삭제',async()=>{
   if(await confirm('수업을 삭제할까요?','이 수업의 모든 지도도 함께 지워져요. 되돌릴 수 없어요.','수업과 지도 삭제',{danger:true})){
    await call('teacher.remove',{act:a.id});close();await refresh()
   }
  },'red')))
 return h('article.card.pg-record',c,h('div.grow',row(h('span.pill'+(a.state==='open'?'.ok':'.gold'),states[a.state]),h('span.muted',[ways[a.way],a.classes.join(', ')||'모든 학생'].join(' · '))),
  h('h3',a.title),h('span.muted','지도 '+a.maps+'장 · 완성 '+a.done+'장 · 생각 '+a.thoughts+'개')),
  row(link('수업 화면','#/a/'+a.id,'navy'),btn('관리',menu,'','more')))
}
export function home(host,user,acts,refresh){
 const wrap=h('div')
 host.replaceChildren(wrap)
 wrap.append(h('section.hero.pg-hero',h('div.pg-intro',
  row(art('welcome',62),h('h1',teacher?'수업 준비실':'새 지도')),
  teacher?row(link('새 수업','#/new','navy big','plus'),link('학생들이 만든 지도','#/students','','user')):quick()),picture()))
 if(teacher){
  acts.sort((a,b)=>Number(b.state==='open')-Number(a.state==='open'))
  const slots=acts.map(a=>canvas({...a,nodes:a.starter}))
  wrap.append(bar('수업 목록'),h('div.pg-stack',acts.length?acts.map((a,i)=>teacherCard(a,refresh,slots[i])):empty('첫 수업을 열어 보세요.')))
  const begun=acts.map((a,i)=>[a,slots[i]]).filter(([a])=>valid(a.cover)) // 가장 최근에 쓴 지도를 표지로
  previews(begun.map(([a])=>({id:a.cover,look:a.look,shape:a.shape})),begun.map(x=>x[1])).catch(report)
 }
 else{
  const open=user.acts.filter(a=>a.state==='open'),closed=user.acts.filter(a=>a.state==='closed')
  wrap.append(bar('수업 지도',user.teacher&&link('선생님 화면','teacher.html')),open.length?h('div.pg-grid',open.map(studentCard)):empty('지금 열린 수업이 없어요.'))
  if(closed.length)wrap.append(h('details.pg-past',h('summary','끝난 수업 '+closed.length+'개'),h('div.pg-stack',closed.map(studentCard))))
 }
 personal(wrap,user,refresh)
}
export async function join(host,user,act,seat){
 const a=user.acts.find(a=>a.id===act)
 if(!a)return host.replaceChildren(homeLink(),empty('이 반에 열리지 않았거나 숨겨진 수업이에요. 선생님께 링크를 확인해 주세요.'))
 if(a.state==='closed'&&!a.my)return host.replaceChildren(homeLink(),empty('끝난 수업이라 새로 시작할 수 없어요.'))
 async function open(grp){
  const id=await call('map.open',{act,grp})
  if(id&&host.isConnected)location.replace('#/m/'+id)
  return id
 }
 if((!seat||a.way!=='group'||a.state!=='open'||a.my?.mine)&&await open())return
 const grid=h('div.pg-grid')
 host.replaceChildren(homeLink(),bar('어느 모둠이에요?',art('think')),h('p',a.title+' · 생각을 쓰기 전에는 모둠을 바꿀 수 있어요.'),grid)
 let last
 async function load(){
  const {groups,act:info}=await call('act.groups',{act})
  if(JSON.stringify(groups)===last)return
  last=JSON.stringify(groups)
  grid.replaceChildren(...groups.map(({grp,nicks})=>{
   const mine=a.my?.grp===grp,left=info.seats-nicks.length
   const b=btn(mine?'내 모둠 열기':info.seats&&left<=0?'자리가 다 찼어요':'여기 앉기',()=>open(grp),'navy')
   b.disabled=!!info.seats&&left<=0&&!mine
   return h('article.card.pg-lesson',row(h('h3',grp+'모둠'),h('span.pill',info.seats?Math.max(0,left)+'자리 남음':'인원 제한 없음')),h('div.grow',nicks.join(' · ')||'아직 아무도 없어요.'),b)
  }))
 }
 await load();poll(host,load,3500)
}