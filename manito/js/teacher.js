import {teacher as api,school} from './api.js'
import {roomButtons,signIn,switchAccount} from './school.js'
import {today,plus,weekdays,parseNames,duplicates,draw,schedule} from './engine.js'
import {bank} from './missions.js'
import {cards} from './print.js'
import {openBoard} from './board.js'
import {h,$,main,btn,div,p,row,stack,sub,title,tag,small,go,link,form,field,input,select,area,modal,close,run,mount,header,watch,paper,stamp,owl,eyebrow,empty,meter,mission,icon,toast,wait,fireworks,chime,onExpire,download,dialog,confirmAction} from './ui.js'

let state,page='현황',visible=false,board,filters={},draft
const phases={setup:'준비',open:'진행 중',revealed:'공개 완료',closed:'마침'}
const defaults={moderation:'after',dailyLimit:5,hints:true,guess:false,english:'none'}
const members=()=>state.members.filter(m=>m.active)
const name=id=>state.members.find(m=>m.id===id)?.name||'—'
const count=m=>Array.isArray(m.missionsDone)?m.missionsDone.length:m.missionsDone
const options=()=>members().map(m=>[m.id,m.name])
const guide=()=>link('guide.html#teacher','이용 안내','help')
const password=(key='password',minlength=8)=>input(key,'',{type:'password',minlength,autocomplete:'new-password'})
const narrow=(...x)=>mount(div('narrow stack',...x))
const loginField=value=>school.available&&field('학생 입장 방법',select('login',[['code','개인 코드로'],['both','둘 다'],['school','학교 계정으로만']],value||'code'))
function login(){
 state=null;page='현황';visible=false;filters={};draft=null
 header(guide(),link('index.html','학생 화면','person'))
 narrow(paper(stamp(),eyebrow('MY Manito'),title('선생님 우체국'),p('우리 반 비밀 친구 행사를 열어 보세요.'),
 go('방 만들기',async()=>start(school.available&&!!(await school.user())?.teacher),'mail'),school.available&&btn('학교 계정으로 시작',schoolStart,'','person'),sub('다시 들어가기'),
 form(async d=>{await api.login(d.admin,d.password);await refresh(true)},'관리 화면 열기',field('관리 코드',input('admin')),field('관리 비밀번호',password('password',1)))))
}
async function schoolStart(){
 const user=await school.user()
 const back=btn('처음으로',login,'bare')
 if(!user)return signIn(slot=>narrow(paper(stamp(),title('학교 계정으로 시작'),
   p('선생님 계정으로 로그인하면 개설 코드 없이 방을 만들고 학교 명단을 불러올 수 있어요.'),slot,back)),schoolStart)
 const logout=switchAccount(login)
 if(!user.teacher)return narrow(paper(stamp(),title('선생님 우체국'),
   p('이 계정은 학교 명단을 쓸 수 없어요. 개설 코드로 만들 수 있어요.'),go('방 만들기',()=>start(false),'mail'),logout,back))
 const rooms=await school.myRooms()
 narrow(paper(stamp(),eyebrow('선생님 우체국'),title('내 방'),go('방 만들기',()=>start(true),'mail'),
   rooms.length?roomButtons(rooms,async code=>{await api.enterSchool(code);await refresh(true)}):small('아직 만든 방이 없어요.'),logout,back))
}
async function leave(){state=null;board?.leave();close();await api.logout();login()}
onExpire(leave)
function start(withSchool){
 const startDate=today()
 draft={startDate,endDate:weekdays(startDate,plus(startDate,10),5).at(-1),title:'우리 반 비밀 친구',settings:{...defaults},raw:'',avoid:[],withSchool,students:[]}
 if(!withSchool)draft.createKey=localStorage.getItem('createKey')||''
 basics()
}
function basics(){
 const d=draft
 narrow(eyebrow('방 만들기  1 / 3'),paper(title('행사 준비'),form(({login,...data})=>{
   if(data.password!==data.password2)throw Error('두 비밀번호가 달라요.')
   if(!weekdays(data.startDate,data.endDate,1).length)throw Error('평일이 하루 이상 포함되게 날짜를 정해 주세요.')
   if(login)d.settings.login=login
   Object.assign(d,data);names()
 },'명단 입력으로',field('행사 이름',input('title',d.title,{maxlength:40})),
 div('pair',field('시작일',input('startDate',d.startDate,{type:'date'})),field('끝나는 날',input('endDate',d.endDate,{type:'date'}))),
 field('관리 비밀번호 (8자 이상)',password()),field('비밀번호 확인',password('password2')),
 !d.withSchool&&field('개설 코드 · 이 기기에 기억해요',input('createKey',d.createKey,{type:'password'})),
 loginField(d.settings.login)),btn('취소',d.withSchool?schoolStart:login)))
}
async function importClass(update){
 const classes=await school.classes()
 if(!classes.length)throw Error('불러올 수 있는 반이 없어요.')
 const group=select('group',classes.map(({grade,classNo,count},i)=>[String(i),grade+'학년 '+classNo+'반 · '+count+'명']))
 const list=div('rosterList')
 const selected=new Map(draft.students.map(m=>[m.email,m]))
 const save=go('명단에 채우기',()=>{
   if(selected.size>60)throw Error('최대 60명까지 고를 수 있어요.')
   draft.students=[...selected.values()]
   close();update()
 },'check')
 const count=small(),toggle=btn('모두 선택',()=>{
   const boxes=[...list.querySelectorAll('input')]
   const all=boxes.every(b=>b.checked)
   for(const box of boxes)if(box.checked===all)box.click()
 },'end')
 function report(){
   count.textContent='전체 '+selected.size+'명 선택'
   toggle.textContent=list.querySelector('input:not(:checked)')?'모두 선택':'선택 해제'
 }
 async function load(){
   const {grade,classNo}=classes[group.value]
   const current=group.value
   list.replaceChildren();save.disabled=toggle.disabled=true
   const students=await school.roster(grade,classNo)
   if(current!==group.value)return
   list.replaceChildren(...students.map(m=>{
     const box=h('input',{type:'checkbox',checked:selected.has(m.email),onchange:()=>{
       if(box.checked)selected.set(m.email,{...m,grade,classNo})
       else selected.delete(m.email)
       report()
     }})
     return h('label','row',box,m.no+'번 '+m.name)
   }))
   save.disabled=toggle.disabled=false;report()
 }
 group.onchange=()=>run(load)
 modal('학교 명단 고르기',field('학년과 반',group),row(count,toggle),list,save)
 await load()
}
function studentNames(){
 const groups=new Set(draft.students.map(m=>m.grade+'-'+m.classNo))
 return draft.students.map(m=>(groups.size>1?m.grade+'-'+m.classNo+' ':'')+m.no+'번 '+m.name)
}
function names(){
 const raw=area('raw',draft.raw,{rows:9,placeholder:'1 김하늘\n2 이봄\n3 나별'})
 const imported=div('rosterList')
 function update(){
   raw.required=!draft.students.length
   imported.hidden=!draft.students.length
   imported.replaceChildren(...studentNames().map((name,i)=>row(name,tag('학교 계정 연결됨'),btn('빼기',()=>{
     draft.students.splice(i,1);update()
   },'bare'))))
 }
 update()
 narrow(eyebrow('방 만들기  2 / 3'),paper(title('누가 함께하나요?'),p('3~60명까지 참여해요. 선생님도 함께할 수 있어요.'),
 draft.withSchool&&btn('학교 명단에서 불러오기',()=>importClass(update),'','person'),draft.withSchool&&imported,
 form(({raw})=>{
   const pasted=parseNames(raw),list=[...studentNames(),...pasted]
   if(list.length<3||list.length>60)throw Error('명단에 3~60명을 적어 주세요.')
   if(new Set(list).size!==list.length)throw Error('같은 이름이 있어요. 번호나 별명으로 구분해 주세요.')
   if(list.some(x=>x.length>20))throw Error('이름은 20자까지 적어 주세요.')
   if(JSON.stringify(draft.names)!==JSON.stringify(list))draft.avoid=[]
   if(draft.withSchool)draft.emails=[...draft.students.map(m=>m.email),...pasted.map(()=>null)]
   Object.assign(draft,{raw,names:list});pairs()
 },'명단 확인',field('줄바꿈, 쉼표 또는 탭으로 구분해요.',raw)),btn('이전',()=>{draft.raw=raw.value;basics()})))
}
function avoidEditor(list,avoid,save){
 const opts=list.map(([id,text])=>[String(id),text])
 const get=i=>list.find(([id])=>i===id)?.[1]
 const a=select('first',opts),b=select('second',opts,opts[1][0])
 const value=x=>list[x.selectedIndex][0]
 return stack(sub('피해야 할 짝'),small('두 사람은 어느 방향으로도 짝이 되지 않아요.'),
 div('pair',field('첫 번째 사람',a),field('두 번째 사람',b)),btn('짝 묶기',()=>{
   const x=value(a),y=value(b)
   if(x===y||avoid.some(p=>p.includes(x)&&p.includes(y)))throw Error('서로 다른 두 사람을 새로 골라 주세요.')
   return save([...avoid,[x,y]])
 }),avoid.map(([x,y],i)=>row(get(x)+' ↔ '+get(y),btn('풀기',()=>save(avoid.filter((_,j)=>j!==i)),'end'))))
}
function pairs(){
 const dup=duplicates(draft.names)
 narrow(eyebrow('방 만들기  3 / 3'),paper(title(draft.names.length+'명과 함께해요'),p(draft.names.join(' · ')),
 dup.length>0&&p('이름이 같아요. 번호를 확인해 주세요. '+dup.join(', ')),
 avoidEditor(draft.names.map((n,i)=>[i,n]),draft.avoid,a=>{draft.avoid=a;pairs()}),
 go('방 만들기 완료',async()=>{
   const {raw,password2,students,withSchool,...data}=draft
   const {adminCode}=await api.create({...data,missions:schedule(data.startDate,data.endDate,'none',bank)})
   if(!withSchool)localStorage.setItem('createKey',data.createKey)
   draft=null
   await refresh(true);admin(adminCode)
 },'check'),btn('이전',names)))
}
function admin(code){
 modal('관리 코드를 보관해 주세요',div('code',code),p('비밀번호와 함께 꼭 적어 두세요. 잊으면 되찾을 수 없어요.'),
 row(btn('복사',async()=>{await navigator.clipboard.writeText(code);toast('복사했어요.')}),btn('저장',()=>download('data:text/plain;charset=utf-8,'+encodeURIComponent('MY Manito 관리 코드 '+code),'MY-Manito.txt'),'','save')),
 go('관리 화면으로',close))
}
async function refresh(force=false){
 const s=await api.state()
 if(!force&&JSON.stringify(s)===JSON.stringify(state))return
 state=s
 if(board){board.update();return}
 if(!force&&page==='설정')return
 render()
}
async function change(fn,msg='저장했어요.'){
 await fn();close();await refresh(true);toast(msg)
}
function mask(){
 visible=false
 if(state&&!board)render()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&visible)mask()})
window.addEventListener('blur',()=>{if(visible)mask()})
function switchPage(x){page=x;mask();scrollTo(0,0)}
function protect(){return btn(visible?'짝 가리기':'짝 보기',()=>{visible=!visible;render()},'','eye')}
function launch(){
 visible=false;render()
 board=openBoard(()=>state,()=>{board=null;if(state)run(()=>refresh(true))})
}
async function drawNow(){
 const ring=draw(members().map(m=>m.id),state.avoid)
 const anim=div('drawing',...[1,2,3,4,5,6].map(i=>icon('mail')))
 modal('비밀 편지를 섞고 있어요',anim)
 chime()
 await wait(1600)
 await change(()=>api.saveDraw(ring),'고리가 완성됐어요!')
}
function dashboard(){
 const {room,messages,thermometer}=state,all=members(),setup=room.phase==='setup'
 const todayMsgs=messages.filter(m=>m.day===room.today&&m.status==='shown')
 const daily=all.every(m=>Array.isArray(m.missionsDone))
 const counts=[['입장',all.filter(m=>m.joined).length+' / '+all.length],[daily?'오늘 미션 완료':'미션 완료 누계',daily?all.filter(m=>m.missionsDone.includes(room.today)).length:all.reduce((a,m)=>a+count(m),0)],['오늘 오간 쪽지',todayMsgs.length],['신고',messages.filter(m=>m.reported).length],['확인 대기',messages.filter(m=>m.status==='waiting').length]]
 const alert=(text,fn)=>stack(h('b','',text),small(all.filter(fn).map(m=>m.name).join(', ')||'없어요.'))
 return stack(paper(row(sub('오늘의 상황'),small(room.today)),div('stats',counts.map(([k,v])=>stack(small(k),h('b','',v)))),meter(thermometer)),
 div('columns',paper(sub(setup?'뽑기 준비':'행사 진행'),setup?stack(p('명단과 피해야 할 짝을 확인해요. 뽑은 뒤에는 다시 섞을 수 없어요.'),
 btn('명단과 피해야 할 짝',()=>switchPage('참가자')),go('뽑기',()=>confirmAction('뽑기 시작','모두 한 고리로 이어요. 이름은 화면에 나오지 않아요.',drawNow),'star')):
 room.phase==='open'?stack(p('전자칠판에서 공개식을 시작할 수 있어요.'),go('전자칠판 열기',launch,'board')):
 room.phase==='revealed'?stack(p('감사 카드를 주고받는 중이에요. 마치면 새 카드를 쓸 수 없어요.'),go('행사 마치기',()=>confirmAction('마치기','감사 카드를 모두 보냈나요?',()=>change(()=>api.close())))):
 p('행사를 마쳤어요. 추억 카드는 방이 지워질 때까지 저장할 수 있어요.')),
 paper(sub('오늘의 미션'),mission(room.missions.find(m=>m.day===room.today)),btn('미션 일정 보기',()=>switchPage('미션 일정')))),
 paper(sub('살펴볼 학생'),alert('아직 안 들어옴',m=>!m.joined),!setup&&alert('이틀 이상 쪽지도 미션도 없음',m=>m.joined&&room.startDate<=plus(room.today,-2)&&(m.lastActive||room.startDate)<=plus(room.today,-2)),
 !setup&&alert('마니또에게 받은 쪽지가 없음',m=>!m.received)))
}
function participant(m){
 const setup=state.room.phase==='setup'
 const reset=(label,msg,fn)=>btn(label,()=>confirmAction(label,msg,()=>change(fn)))
 modal(m.name+' 관리',row('개인 코드',h('b','',m.code)),btn('이 학생만 인쇄',()=>cards(state,m.id),'','print'),
 school.available&&m.school&&unlink(m),
 setup&&form(d=>change(()=>api.renameMember(m.id,d.name)),'이름 고치기',field('이름',input('name',m.name,{maxlength:20}))),
 reset('비밀번호 초기화','다시 들어올 때 새 비밀번호를 정해요.',()=>api.resetPin(m.id)),
 btn('개인 코드 다시 만들기',()=>confirmAction('새 코드 만들기','기존 카드는 사용할 수 없게 돼요.',async()=>{
   const {code}=await api.newCode(m.id);await refresh(true);modal('새 개인 코드',div('code',code),btn('한 장 인쇄',()=>cards(state,m.id)))
 })),
 ['open','setup'].includes(state.room.phase)&&reset('참가자 빼기',setup?'명단에서 뺄까요?':'빠진 사람의 마니또가 빠진 사람의 마니띠를 이어서 챙겨요. 예전 쪽지는 남아요.',()=>api.removeMember(m.id)))
}
function unlink(m){
 return btn('연결 끊기',()=>confirmAction('연결 끊기',m.name+' 님의 학교 계정 연결을 끊을까요? 이 학생에게 새 카드를 인쇄해 주세요.',
   ()=>change(()=>api.unlinkSchool(m.id),'연결을 끊었어요. 새 카드를 인쇄해 주세요.')))
}
function people(){
 const {room,avoid}=state
 const showSchool=school.available&&(room.settings.login!=='code'||members().some(m=>m.school))
 return stack(paper(row(sub('참가자 '+members().length+'명'),protect(),
 room.phase==='setup'&&btn('추가',()=>modal('참가자 추가',form(d=>change(()=>api.addMembers(parseNames(d.raw))),'추가하기',field('새 명단',area('raw'))))),
 room.phase==='open'&&btn('늦은 참가자',()=>modal('늦은 참가자',form(d=>change(()=>api.addLate(d.name,d.after)),'끼워 넣기',field('이름',input('name','',{maxlength:20})),field('새 참가자를 챙길 사람',select('after',options())),small('새 참가자는 이 친구가 원래 챙기던 마니띠를 챙겨요.'))))),
 div('table',h('table','',h('thead','',h('tr','',['이름','입장','마니띠','미션','보냄','받은 쪽지',...(showSchool?['학교 계정']:[]),'관리'].map(x=>h('th','',x)))),
 h('tbody','',members().map(m=>h('tr','',[m.name,m.joined?'완료':'대기',visible?name(m.buddyId):'•••',count(m),m.sent,m.received,
 ...(showSchool?[m.school?row(tag('연결됨'),unlink(m)):'미연결']:[]),btn('관리',()=>participant(m))].map(x=>h('td','',x)))))))),
 room.phase==='setup'&&paper(avoidEditor(options(),avoid,a=>change(()=>api.setAvoid(a)))))
}
function messages(){
 const date=input('date',filters.date,{type:'date',required:false}),who=select('who',[['','전체'],...options()],filters.who),report=select('report',[['','전체'],['yes','신고만'],['wait','확인 대기']],filters.report)
 const list=stack()
 function filter(){
   filters={date:date.value,who:who.value,report:report.value}
   const rows=state.messages.filter(x=>(!date.value||date.value===x.day)&&(!who.value||x.toId===who.value||visible&&x.fromId===who.value)&&(!report.value||(report.value==='yes'?x.reported:x.status==='waiting'))).reverse()
   list.replaceChildren(...rows.map(x=>paper(row(tag({note:'쪽지',reply:'답장',thanks:'감사'}[x.kind]),small(x.day),(visible?name(x.fromId):'•••')+' → '+name(x.toId),tag({shown:'전달',waiting:'확인 대기',hidden:'숨김'}[x.status]),x.reported&&tag('신고'),x.flagged&&tag('주의')),
   p(x.text),x.reported&&x.reason&&small('알린 까닭 · '+x.reason),row(x.status!=='shown'&&go(x.status==='waiting'?'승인':'되살리기',()=>change(()=>api.moderate(x.id,'show'))),
   x.status!=='hidden'&&btn('숨기기',()=>change(()=>api.moderate(x.id,'hide'))),
   x.reported&&btn('신고 확인',()=>change(()=>api.resolveReport(x.id)))))))
   if(!rows.length)list.append(empty('조건에 맞는 쪽지가 없어요.'))
 }
 for(const e of [date,who,report])e.onchange=filter
 filter()
 return stack(paper(row(sub('쪽지함'),protect()),row(field('날짜',date),field(visible?'보낸 사람 또는 받은 사람':'받은 사람',who),field('상태',report)),btn('필터 지우기',()=>{filters={};render()})),list)
}
function missions(){
 const {room}=state
 function edit(x){
  const sel=select('index',[['','직접 쓰기'],...bank.map((m,i)=>[String(i),m.kind+' · '+(m.easy?'쉬움':'보통')+' · '+m.text])])
  sel.required=false
  const text=area('text',x.text,{maxlength:180})
  sel.onchange=()=>text.value=bank[sel.value]?.text||''
  modal(x.day+' 미션',form(d=>{
   const item=bank[d.index]?.text===d.text?bank[d.index]:{text:d.text,kind:'쪽지',en:'',ko:''}
   return change(()=>api.updateRoom({missions:room.missions.map(m=>m.day===x.day?{...item,day:x.day}:m)}))
  },'미션 저장',field('미션 은행',sel),field('미션 내용',text)))
 }
 return stack(paper(row(sub('평일 미션 일정'),btn('영어 설정',()=>switchPage('설정'))),
 room.missions.map(m=>div('schedule',mission(m),['setup','open'].includes(room.phase)&&btn('바꾸기',()=>edit(m),'end','write')))))
}
function settings(){
 const {room}=state,s=room.settings
 const toggle=(k,t)=>field(t,select(k,[['true','켜기'],['false','끄기']],String(s[k])))
 return stack(room.phase!=='closed'&&paper(sub('행사 설정'),form(d=>{
   const settings={moderation:d.moderation,dailyLimit:+d.limit,hints:d.hints==='true',guess:d.guess==='true',english:d.english}
   if(d.login)settings.login=d.login
   const patch={title:d.title,endDate:d.endDate,settings}
   if(d.endDate!==room.endDate||d.english!==s.english){
     patch.missions=schedule(room.startDate,d.endDate,d.english,bank).map(m=>room.phase!=='setup'&&m.day<=room.today?room.missions.find(x=>x.day===m.day)||m:m)
   }
   return change(()=>api.updateRoom(patch))
 },'설정 저장',field('행사 이름',input('title',room.title,{maxlength:40})),field('끝나는 날',input('endDate',room.endDate,{type:'date',min:room.startDate})),
 loginField(s.login),field('쪽지 확인',select('moderation',[['after','바로 전달하고 나중에 확인'],['before','선생님 확인 뒤 전달']],s.moderation)),
 field('하루 쪽지와 답장 합계',select('limit',['3','5','10'],String(s.dailyLimit))),toggle('hints','힌트'),toggle('guess','정체 맞히기'),
 field('영어 미션',select('english',[['none','안 함'],['mix','섞기'],['only','영어만']],s.english)),
 small('날짜나 영어 설정을 바꾸면 남은 일정을 새로 만들어요. 뽑기 전에는 전체 일정이 바뀌어요.'))),
 paper(sub('방 관리'),btn('관리 코드 보기',()=>admin(room.adminCode)),p('끝나는 날 30일 뒤인 '+room.deleteOn+'에 자동 삭제돼요.'),
 btn('방 지우기',()=>modal('방 지우기',p('모든 기록이 사라져요. 행사 이름을 그대로 적어 주세요.'),form(async d=>{await api.deleteRoom(d.title);await leave()},'영구 삭제',field(room.title,input('title')))),'danger')))
}
function render(){
 const {room}=state
 header(guide(),btn('나가기',leave,'bare','exit'))
 const views={'현황':dashboard,'참가자':people,'쪽지함':messages,'미션 일정':missions,'설정':settings}
 mount(div('office stack',row(stack(eyebrow('선생님 우체국'),title(room.title),row(tag(phases[room.phase]),small(room.startDate+' ~ '+room.endDate),'방 코드 '+room.roomCode)),
 div('row end',btn('카드 인쇄',()=>cards(state),'','print'),go('전자칠판',launch,'board'))),
 div('menu',Object.keys(views).map(x=>btn(x,()=>switchPage(x),page===x?'primary':'bare'))),views[page]()))
}
watch(()=>{if(state)return refresh()})
run(async()=>{if(await api.hasSession())await refresh(true);else login()})
