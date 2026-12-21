import {boot,el,stack,box,h,para,btn,link,call,field,select,modal,states,picture,empty,say,themes,walls,fail} from './ui.js?v=2'
import {check} from './poem.js?v=2'
import {hall} from './hall.js?v=2'
import {pages,png} from './output.js?v=3'
import {encode} from './qr.js?v=2'
const status={open:'시 받는 중',closed:'감상만',hidden:'숨김'}
const label=(t,x)=>el('label','',t,x)
const tick=(checked=false)=>Object.assign(el('input'),{type:'checkbox',checked})
const who=p=>[p.nick,p.name,p.number].filter(Boolean).join(' · ')
function copy(text){return navigator.clipboard.writeText(text).then(()=>say('복사했어요.'))}
function qr(){
 let url=new URL('./',location.href).href,m=encode(url),c=el('canvas'),g=c.getContext('2d')
 c.width=c.height=(m.length+8)*12;g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black'
 m.forEach((r,y)=>r.forEach((v,x)=>{if(v)g.fillRect(48+x*12,48+y*12,12,12)}))
 modal(h('학생 링크'),c,h(url),btn('링크 복사',()=>copy(url)))
}
// 어느 화면에서든 같은 전시회의 다른 화면과 설정으로 간다
const routes=[['review','확인하기'],['list','참여 현황'],['hall','전시관 보기'],['board','전자칠판 전시'],['print','인쇄·시집'],['edit','⚙ 설정']]
const tabs=(id,now)=>el('div','row tabs',link('← 목록','#','button'),...routes.map(([r,t])=>link(t,'#'+r+'/'+id,r===now?'primary':'button')))
const settings=s=>[s.classes.length?s.classes.join(', ')+'반':'모든 학생',{any:'낱말 시·음절 시',word:'낱말 시',syllable:'음절 시'}[s.form],'한 사람 '+s.max+'편까지',s.review?'확인 뒤 전시':'바로 전시',s.due?'마감 '+new Date(s.due).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}):'마감 없음'].join(' · ')
async function edit(s={classes:[],review:true,max:3}){
 let classes=await call('teacher.classes'),checks=classes.map(c=>tick(s.classes.includes(c.id))),all=tick(!s.classes.length)
 all.onchange=()=>checks.forEach(x=>x.checked=false)
 checks.forEach(x=>x.onchange=()=>all.checked=!checks.some(y=>y.checked))
 let title=field('전시회 이름',s.title,40),topic=field('주제',s.topic,300,'area'),forms=['any','word','syllable'],form=select('시 종류',['자유 선택','낱말 시','음절 시'],Math.max(0,forms.indexOf(s.form))),max=field('최대 편수',s.max,2,'number'),review=tick(s.review),theme=select('벽',walls,Math.max(0,themes.indexOf(s.theme)))
 max.min=1;max.max=10
 let date=new Date(s.due),due=field('마감',s.due?new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,16):'',30,'datetime-local')
 return el('section','paper stack',s.id&&tabs(s.id,'edit'),h(s.id?'전시회 설정':'전시회 만들기'),label('전시회 이름',title),box(...['겨울의 색','소중한 친구','나의 하루','비 오는 창가','가족의 식탁','꿈꾸는 밤'].map(t=>btn(t,()=>topic.value=t))),label('주제',topic),para('누가 낼 수 있나요? 반을 고르면 그 반만 낼 수 있고, 안 낸 학생도 볼 수 있어요.'),box(label('모든 학생',all),...classes.map((c,i)=>label(c.id,checks[i]))),box(label('시 종류',form),label('한 사람 최대 편수',max),label('마감',due),label('확인 뒤 전시',review),label('벽',theme)),btn('저장',async()=>{
 if(!max.checkValidity()||!max.value)return say('1~10편으로 정해 주세요.')
 await call(s.id?'teacher.save':'teacher.create',{show:s.id,title:title.value,topic:topic.value,form:forms[form.value],classes:classes.filter((c,i)=>checks[i].checked).map(c=>c.id),max:+max.value,review:review.checked,theme:themes[theme.value],due:due.value?new Date(due.value).toISOString():null})
 location.hash=''
 },'primary'))
}
function item(s){
 let go=(t,r,cls)=>link(t,'#'+r+'/'+s.id,cls||'button')
 return el('section','paper stack manage',box(el('b','',status[s.state]),h(s.title),go('확인하기 · '+s.waiting,'review','primary')),s.drafting>0&&el('p','notice','쓰는 중 '+s.drafting+'편 · 학생이 전시회에 내기를 누르면 볼 수 있어요.'),para(s.topic),el('p','notice',settings(s)),box(go('참여 현황','list'),go('전시관 보기','hall'),go('전자칠판 전시','board'),go('인쇄·시집','print'),go('⚙ 설정 (반·마감)','edit')),box(...Object.keys(status).filter(k=>k!==s.state).map(state=>btn({open:'열기',closed:'마감하기',hidden:'숨기기'}[state],async()=>{await call('teacher.state',{show:s.id,state});location.reload()})),btn('삭제',async()=>{if(confirm('전시회를 삭제할까요? 작품은 초안으로 돌아가요.')){await call('teacher.remove',{show:s.id});location.reload()}})))
}
function hints(p,{students,poems}){
 let t=[p.title,...p.lines,p.note].join(' '),list=[]
 if(/씨발|시발|병신|꺼져|바보|fuck|shit|bitch|idiot|stupid/i.test(t))list.push('상처가 될 표현')
 if(/(?:\d[ .-]*){9,}/.test(t))list.push('전화번호')
 if(/@\w|인스타|instagram|카톡|tiktok/i.test(t))list.push('SNS 아이디')
 if(students.some(x=>x.name&&t.includes(x.name)))list.push('학생 이름')
 if(poems.some(x=>x.id!==p.id&&x.lines.join(' ').toLowerCase()===p.lines.join(' ').toLowerCase()))list.push('다른 작품과 같은 다섯 줄')
 return list.length?'살펴봐요 · '+list.join(', '):''
}
function queue(data){
 let show=data.show.id,root=stack(),undo=[],selected=new Set(),busy=false,filter=data.poems.length&&!data.poems.some(p=>p.state==='wait')?1:0
 root.classList.add('queue')
 const reason=field('돌려보내는 이유', '',200)
 async function review(list,state,why=reason.value){
 if(list.length&&state==="back"&&!why.trim()&&!confirm("이유 없이 돌려보낼까요?"))return false
 if(!list.length)return say('작품을 골라 주세요.')
 if(busy)return
 busy=true
 try{
 let skipped=0
 const send=(group,state,reason)=>call('teacher.review',{show,state,reason,poems:group.map(({id,at})=>({id,at}))})
 if(state)skipped=await send(list,state,why)
 else for(let p of list)skipped+=await send([p],p.state,p.reason)
 undo=skipped||!state?[]:list
 data=await call('teacher.show',{show});selected.clear();reason.value='';draw()
 say(skipped?skipped+'편이 바뀌어 건너뛰고 다시 불러왔어요.':'반영했어요.')
 }finally{busy=false}
 }
 function draw(){
 let poems=data.poems.filter(p=>!filter?p.state==='wait':true)
 const bulk=state=>review([...selected],state)
 let approve=btn('선택 전시 (A)',()=>bulk('ok')),back=btn('선택 돌려보내기 (R)',()=>bulk('back')),reverse=btn('실행 취소 (Z)',()=>review(undo))
 window.onkeydown=e=>{if(!e.target.matches('input,textarea,select')&&!e.ctrlKey&&!e.metaKey)({a:approve,r:back,z:reverse})[e.key.toLowerCase()]?.click()}
 root.replaceChildren(box(h(data.show.title),select('대상',['확인할 시','모든 시'],filter,i=>{filter=i;selected.clear();draw()}),btn('전체 선택',()=>{selected=new Set(poems);draw()}),approve,back,reverse),box(...['이름과 연락처를 지워 주세요.','표현을 조금 더 다정하게 바꿔 볼까요?','다섯 줄을 다시 읽어 봐요.'].map(t=>btn(t,()=>reason.value=t)),reason),para("위 이유는 선택 돌려보내기에 함께 쓰여요."))
 if(!poems.length)root.append(empty('확인할 시가 없어요.'))
 if(data.drafts?.length)root.append(el('p','notice','아직 쓰는 중 · '+data.drafts.map(who).join(', ')+' — 저장만 한 시는 여기에 안 보여요. 학생이 내 시집에서 전시회에 내기를 눌러야 해요.'))
 for(let p of poems){
 let x=tick(selected.has(p)),comment=field('선생님 한마디',p.comment,200)
 x.onchange=()=>x.checked?selected.add(p):selected.delete(p)
 root.append(el('section','paper split',picture(p,p.nick),stack(label(who(p)+' · '+states[p.state],x),para(p.note),el('b','',hints(p,data)),para(p.lines.map((l,j)=>check(p,j).text).join(' · ')),box(btn('전시하기',()=>review([p],'ok'),'primary'),btn('돌려보내기',()=>{
 let why=field('이유','',200),d=modal(h('돌려보내는 이유'),why,btn('보내기',async()=>{if(await review([p],'back',why.value)!==false)d.close()}))
 }),btn('PNG',()=>png(p))),comment,btn('한마디 저장',async()=>{await call('teacher.comment',{show,poem:p.id,comment:comment.value});p.comment=comment.value;say('학생에게만 보여요.')}))))
 }
 }
 draw();return root
}
boot(true,async(route,id)=>{
 if(!route)return stack(box(h('전시회 목록'),link('만들기','#new','primary'),btn('학생 링크와 QR',qr)),...(await call('teacher.shows')).map(item))
 if(route==='new')return edit()
 if(route==='hall'||route==='board')return hall(id,route==='board')
 let data=await call('teacher.show',{show:id}),{show,students,poems}=data
 if(route==='edit')return edit(show)
 if(route==='review')return stack(tabs(id,route),queue(data))
 if(route==='list'){
 const drafts=data.drafts||[]
 let people=students.length?students:[...new Map([...poems,...drafts].map(p=>[p.email,p])).values()]
 let lines=people.map(s=>[s,poems.filter(p=>p.email===s.email).map(p=>states[p.state]).join(' · ')||(drafts.some(p=>p.email===s.email)?'쓰는 중 (아직 안 냄)':'미제출')])
 return stack(tabs(id,route),h(show.title),para(students.length?'저장만 하고 내지 않은 학생은 쓰는 중으로 표시해요.':'모든 학생이 낼 수 있는 전시회라서 쓰기 시작한 학생만 보여요. 설정에서 반을 고르면 미제출 학생도 보여요.'),box(btn('이름 복사',()=>copy(people.map(p=>p.name).join('\n'))),btn('미제출 이름 복사',()=>copy(lines.filter(x=>x[1]==='미제출'||x[1].startsWith('쓰는 중')).map(x=>x[0].name).join('\n')))),...lines.map(([p,t])=>el('section','entry',who(p),el('b','',t))))
 }
 let list=poems.filter(p=>p.state==='ok')
 if(!list.length)return stack(tabs(id,route),empty('전시한 시부터 인쇄할 수 있어요.'))
 let out=stack(),mode=select('배치',['A4 한 편','두 편','네 편','시집'],0,update),names=select('이름 표시',['닉네임','학번 이름','이름 없음'],0,update)
 function update(){out.replaceChildren(pages(list,show.title,+mode.value,+names.value))}
 update()
 return stack(tabs(id,route),box(mode,names,btn('인쇄',()=>window.print(),'primary')),out)
})
