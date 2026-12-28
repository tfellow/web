import {h,dialog,toast} from './ui.js'
import {call} from './api.js'
import {LOOKS,SHAPES} from './draw.js'
import {art,row,bar,btn,empty,frames,ways,go,field,check,select,paint,homeLink,full,ordered,styleOf} from './pg-common.js'

const ideas=[
 '떠오르는 영어 낱말을 적고 뜻이 비슷한 낱말끼리 이어요.',
 '이야기 속 인물의 말과 행동에서 마음을 짐작해 봐요.',
 '중심 생각을 뒷받침하는 문장을 찾아 가지에 붙여요.',
 '내 의견을 쓰고 이유와 예시를 하나씩 더해요.',
 '친구의 생각을 읽고 궁금한 점을 영어로 물어봐요.',
 '두 가지의 공통점과 차이점을 찾아요.',
 '우리 모둠이 실천할 수 있는 방법을 구체적으로 써 봐요.',
 '발표 첫 문장과 마지막 문장을 영어로 써 봐요.'
]
export async function lessonForm(host,user,{act,copy,source},draft){
 const classes=await call('teacher.classes')
 const a=act?(await call('teacher.acts')).find(x=>x.id===act):null
 if(act&&!a)return host.replaceChildren(homeLink(),empty('찾을 수 없는 수업이에요.'))
 const editing=a&&!copy
 const existing=editing&&a.maps>0
 const initial=user.maps.find(m=>m.id===source&&!m.dead)
 let nodes=initial?await full(source):a?.starter||[{id:'root',text:''}]
 const topic=h('input',{placeholder:'예) My Weekend',maxLength:60,value:(initial?.title||a?.title||'').slice(0,60),oninput:e=>{if(!e.isComposing){nodes[0].text=topic.value;preview()}}})
 let way=a?.way||'all'
 const power=select('고칠 수 있는 범위',[['own','내 생각만'],['free','모두의 생각']],a?.power||'own')
 topic.addEventListener('compositionend',()=>{nodes[0].text=topic.value;preview()})
 const groups=h('input',{type:'number',min:2,max:12,value:a?.groups||6})
 const seats=h('input',{type:'number',min:0,max:12,value:a?.seats??0})
 const groupOpts=row(field('모둠 수',groups),field('한 모둠 인원 (0은 제한 없음)',seats))
 const choices=h('div.pg-ways')
 for(const [id,name] of Object.entries(ways)){
  const b=h('button.card',{type:'button',disabled:existing&&way!==id,onclick:()=>{
   way=id;power.value=id==='all'?'own':'free';preview()
  }},art(id,68),h('div',h('strong',name),h('div.muted',({all:'반마다 한 장을 이어요.',group:'모둠별로 한 장씩 만들어요.',solo:'한 사람씩 자유롭게 써요.'})[id])))
  choices.append(b)
 }
 const picked=new Set(a?.classes||[])
 const classBar=row()
 function update(){
  for(const [i,b] of [...classBar.children].entries())b.setAttribute('aria-pressed',String(i?picked.has(classes[i-1].id):!picked.size))
  preview()
 }
 for(const id of ['',...classes.map(k=>k.id)])classBar.append(h('button.chip',{onclick:()=>{
  if(!id)picked.clear()
  else if(picked.has(id))picked.delete(id)
  else picked.add(id)
  update()
 }},id||'모든 학생'))
 const guide=h('textarea',{rows:3,maxLength:500,value:a?.guide||'',placeholder:'학생에게 건넬 한마디를 써 주세요.'})
 const keep=check('틀 지키기',a?.keep??true),freeTopic=check('가운데 주제는 학생이 정하기',a?.topic),anon=check('닉네임 숨기기',a?.anon),show=check('친구 지도 함께 보기',a?.show)
 const options=styleOf(initial||a||{})
 const look=select('모습',LOOKS.map(x=>[x.id,x.name]),options.look,preview)
 const shape=select('모양',SHAPES.map(x=>[x.id,x.name]),options.shape,preview)
 const date=a?.due&&new Date(a.due)
 const due=h('input',{type:'datetime-local',value:date&&!copy?new Date(date-date.getTimezoneOffset()*60000).toISOString().slice(0,16):''})
 const sample=h('canvas.pg-thumb',{'aria-label':'수업 지도 미리보기'}),summary=h('div.muted')
 function preview(){
  groupOpts.hidden=way!=='group'
  power.parentElement&&(power.parentElement.hidden=way==='solo')
  ;[...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(way===Object.keys(ways)[i])))
  paint(sample,{nodes:[{...nodes[0],text:nodes[0].text||'가운데 주제'},...nodes.slice(1)],look:look.value,shape:shape.value},760,480)
  summary.textContent=ways[way]+' · '+([...picked].join(', ')||'모든 학생')+(nodes.length>1?' · 생각 '+(nodes.length-1)+'개로 시작':' · 빈 지도로 시작')
 }
 function use(list,l,s,fromDraft=false){
  if(list.length>150)return toast('틀은 가운데 주제를 포함해 150개까지 쓸 수 있어요. 가지를 줄여 주세요.')
  nodes=structuredClone(ordered(list))
  if(!topic.value)topic.value=(nodes[0].text||'').slice(0,60)
  if(!fromDraft)nodes[0].text=topic.value
  if(l)look.value=l
  if(s)shape.value=s
  preview()
 }
 const frameBar=row(btn('틀 고르기',async()=>{const t=await frames();if(t)use(t.nodes,t.look,t.shape)},'gold','grid'),
  btn('빈 지도',()=>use([{id:'root'}])),
  btn('내 지도',()=>dialog('내 지도에서 고르기',close=>{
   const maps=user.maps.filter(m=>!m.dead)
   return maps.length?h('div.pg-stack',maps.map(m=>btn(m.title,async()=>{const list=await full(m.id);close();use(list,m.look,m.shape)}))):empty('내 지도를 먼저 만들어 주세요.')
  })),
  btn('틀 고치기',()=>draft({nodes:structuredClone(nodes),look:look.value,shape:shape.value,onSave:(list,l,s)=>{
   topic.value=(list.find(x=>x.id==='root')?.text||topic.value).slice(0,60)
   use(list,l,s,true)
  }}),'','edit'))
 const details=h('details.pg-details',h('summary','세부 설정 · 안내, 권한, 모습, 마감'),
  field('수업 안내',guide),btn('안내 문구 8개 보기',()=>dialog('안내 문구 고르기',close=>h('div.pg-stack',ideas.map(t=>btn(t,()=>{guide.value=t;close()})))),'plain'),
  groupOpts,field('고칠 수 있는 범위',power),keep,freeTopic,anon,show,row(field('모습',look),field('모양',shape)),field('마감',due))
 const save=btn(editing?'변경 저장':'수업 열기',async()=>{
  if(!topic.value.trim()){topic.focus();return toast('수업 주제를 써 주세요.')}
  for(const el of [groups,seats,due])if(!el.validity.valid){details.open=true;el.reportValidity();return}
  if(nodes.length>150)return toast('생각이 150개를 넘어요. 틀 고치기에서 가지를 줄여 주세요.')
  const args={title:topic.value.trim(),way,classes:[...picked],starter:ordered(nodes),groups:+groups.value,seats:+seats.value,
   guide:guide.value,power:power.value,keep:keep.firstChild.checked,topic:freeTopic.firstChild.checked,
   anon:anon.firstChild.checked,show:show.firstChild.checked,due:due.value?new Date(due.value).toISOString():null,look:look.value,shape:shape.value}
  if(!args.starter[0].text)args.starter[0].text=args.title
  if(editing)await call('teacher.save',{...args,act})
  const id=editing?act:await call('teacher.create',args)
  if(host.isConnected)go('a/'+id)
 },'navy big','next')
 host.replaceChildren(homeLink(),bar(editing?'수업 고치기':copy?'수업 복제':'새 수업'),
  h('div.pg-form',h('section.card',field('1　가운데 주제',topic),h('h3','2　활동 방법'),choices,
   existing&&h('p.muted','이미 시작한 수업은 활동 방법이 고정돼요. 바꾼 틀은 새 지도부터 보여요.'),
   h('h3','3　시작할 틀'),frameBar,h('h3','4　참여할 반'),classBar,details),
   h('aside.card.pg-preview',h('h3','미리보기'),sample,summary,save)))
 update()
}