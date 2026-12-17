import {student as api,school} from './api.js'
import {roomButtons,signIn,switchAccount} from './school.js'
import {weakPin} from './engine.js'
import {h,$,main,btn,div,p,row,stack,sub,title,tag,small,go,link,form,field,input,select,area,modal,close,run,mount,header,watch,motto,paper,stamp,owl,eyebrow,empty,meter,mission,icon,toast,wait,fireworks,chime,onExpire,download,dialog} from './ui.js'
const profiles={likes:'좋아하는 것',interest:'요즘 관심',cheer:'받으면 힘이 나는 말',avoid:'피하고 싶은 것 / 알레르기'}
const papers=['버터','복숭아','바다','라일락','새싹','장미']
const kinds={note:'쪽지',reply:'답장',thanks:'감사 카드'}
const status={waiting:'확인 대기',hidden:'숨김',shown:'전달 완료'}
function revealedName(name){
 const last=name.charCodeAt(name.length-1)-0xac00
 return name+(last>=0&&last<11172&&last%28?'이었어요!':'였어요!')
}
const guide=()=>link('guide.html','이용 안내','help')
let state,tab='buddy',hidden=false,busy=false,last=Number(sessionStorage.getItem('activeAt'))||Date.now()
// 다음에 올 때 QR 없이 비밀번호만 넣도록 방과 카드만 기억해요 (나가기를 누르면 지워져요)
const remembered=()=>{try{return JSON.parse(localStorage.getItem('my-manito:last')||'null')}catch{return null}}
function remember(x){try{x?localStorage.setItem('my-manito:last',JSON.stringify(x)):localStorage.removeItem('my-manito:last')}catch{}}
const credentials=()=>JSON.parse(sessionStorage.getItem('entry')||'null')
function touch(){
 if(state&&Date.now()-last>=1800000){run(lock);return}
 last=Date.now();sessionStorage.setItem('activeAt',last)
}
for(const type of ['pointerdown','keydown','input','touchmove','wheel'])addEventListener(type,touch,{passive:true})
async function lock(){
 const entry=credentials()
 state=null;close();main.replaceChildren();await api.logout();touch()
 if(entry?.school&&school.available)schoolLock(entry.room)
 else if(entry?.code)await check(entry)
 else login()
}
setInterval(()=>{if(state&&Date.now()-last>=1800000)run(lock)},5000)
function login(){
 sessionStorage.removeItem('entry')
 state=null;tab='buddy';hidden=false
 document.body.className='index arrival'
 header(guide(),link('teacher.html','선생님','person'))
 const before=remembered()
 const fields=form(check,'우체국 들어가기',
   field('방 코드',input('room','',{placeholder:'방 코드를 입력해요',maxlength:20,autocapitalize:'characters'})),
   field('개인 코드',input('code','',{placeholder:'개인 코드를 입력해요',maxlength:20,autocapitalize:'characters'})))
 mount(div('landing',div('welcome',eyebrow('한밤의 비밀 우체국'),title('MY Manito'),p(motto)),
   div('ticket',div('ticketHead',icon('mail'),sub('비밀 친구 만나기'),div('postmark','Secret Post')),before&&btn([h('span','',before.title),' 다시 들어가기'],()=>check(before),'again','mail'),fields,
   school.available&&btn('학교 계정으로 들어가기',()=>schoolLogin(fields.elements.room.value.trim(),fields.elements.code.value.trim()),'bare schoolEntry','person'),
   small('초대 카드의 QR을 찍으면 바로 들어갈 수 있어요.'))))
}
function arrival(label,...children){
 document.body.className='index arrival'
 header(guide())
 mount(div('landing',paper(stamp(),eyebrow('한밤의 비밀 우체국'),title(label),...children,
   btn('처음으로',login,'bare'))))
 scrollTo(0,0)
}
function schoolLock(room){
 arrival('잠시 자리를 비웠어요',p('이 기기를 다른 친구에게 넘길 때는 학교 계정도 로그아웃해요.'),
   go('다시 들어가기',()=>schoolLogin(room),'lock'),switchAccount(login))
}
async function schoolLogin(room='',code='',justSignedIn=false){
 const user=await school.user()
 if(!user)return signIn(slot=>arrival('학교 계정으로 들어가기',
   p('내 학교 계정으로 로그인해요. 숫자 비밀번호는 필요 없어요.'),slot),()=>schoolLogin(room,code,true))
 const logout=switchAccount(()=>schoolLogin(room,code))
 if(!user.school)return arrival('학교 계정이 필요해요',p('로그아웃한 뒤 학교 계정으로 다시 들어와 주세요.'),logout)
 if(room&&code&&!justSignedIn){
   const info=await api.check(room,code)
   if(!info.school&&info.login!=='code')return arrival('카드를 연결해요',
     p(info.name+' 님의 카드를 지금 로그인한 계정에 연결할까요? 함께 쓰는 기기라면 먼저 로그아웃해요.'),
     go('연결하고 들어가기',()=>enterSchool(room,code),'person'),logout)
 }
 if(room)return enterSchool(room,code)
 const rooms=await school.rooms()
 if(rooms.length===1)return enterSchool(rooms[0].roomCode)
 arrival('내 방',rooms.length?roomButtons(rooms,enterSchool):p('아직 연결된 방이 없어요. 초대 카드의 방 코드를 입력해요.'),
   form(d=>enterSchool(d.room),'방 찾기',field(rooms.length?'다른 방 코드':'방 코드',input('room','',{maxlength:20,autocapitalize:'characters'}))),logout)
}
async function enterSchool(room,code){
 const logout=switchAccount(()=>schoolLogin(room))
 try{await api.enterSchool(room,code||undefined)}
 catch(e){
   if(e.code==='need_code')return arrival('카드를 연결해요',p('처음 한 번만 초대 카드의 개인 코드를 입력해요.'),
     form(d=>enterSchool(room,d.code),'연결하고 들어가기',field('개인 코드',input('code','',{maxlength:20,autocapitalize:'characters'}))),
     small('카드에 개인 코드가 없으면 로그아웃하고 내 학교 계정으로 다시 들어와요.'),logout)
   if(e.code==='offline'||e instanceof TypeError||e.name==='NetworkError')throw e
   arrival('입장을 확인해 주세요',p(e.message),btn('다시 시도',()=>schoolLogin(room)),logout)
   return
 }
 sessionStorage.setItem('entry',JSON.stringify({room,school:true}));touch()
 await refresh(true)
}
async function check({room,code}){
 const info=await api.check(room,code)
 if(info.login==='school'){
   if(!school.available)throw Error('지금은 이 방에 들어갈 수 없어요. 선생님께 말씀해 주세요.')
   return schoolLogin(room,code)
 }
 document.body.className='index arrival'
 header(guide())
 const attrs={type:'password',inputmode:'numeric',maxlength:4,pattern:'[0-9]{4}',placeholder:'숫자 4자리',autocomplete:'off'}
 mount(div('landing',paper(stamp(),eyebrow(info.title),title(info.name+' 님, 반가워요!'),
  form(async ({pin,again})=>{
    if(!info.hasPin&&pin!==again)throw Error('두 번호가 달라요.')
    if(!info.hasPin&&weakPin(pin))throw Error('연속되거나 반복되는 숫자는 피해주세요.')
    await api.enter(room,code,pin)
    sessionStorage.setItem('entry',JSON.stringify({room,code}));remember({room,code,title:info.title});touch()
    await refresh(true)
  },'들어가기',field(info.hasPin?'비밀번호':'나만의 비밀번호 정하기',input('pin','',attrs)),
  !info.hasPin&&field('비밀번호 확인',input('again','',attrs)),info.hasPin&&small('잊었다면 선생님께 초기화를 부탁해요.')),
  school.available&&info.login==='both'&&btn('학교 계정으로 들어가기',()=>schoolLogin(room,code),'','person'),
  btn('다른 코드로 들어가기',login,'bare'))))
}
async function exit(){remember(null);await api.logout();close();login()}
async function leave(){
 if(!school.available||state.room.settings.login==='code'||(!credentials()?.school&&!(await school.user())))return exit()
 modal('나가기',btn('이 방에서만 나가기',exit),p('함께 쓰는 태블릿이면 아래 버튼을 눌러요.'),
   go('학교 계정도 로그아웃',async()=>{await school.signOut();await exit()},'exit'))
}
async function accountSettings(){
 const user=await school.user()
 const link=()=>change(()=>api.linkSchool(),'학교 계정을 연결했어요.')
 const content=slot=>modal('설정',state.me.school?tag('학교 계정 연결됨'):
   p('연결하면 다음부터 학교 계정으로도 들어올 수 있어요. 개인 코드만 써도 돼요.'),
   user&&small('현재 로그인한 계정 · '+user.email),
   !state.me.school&&(slot||user?.school&&go('학교 계정 연결하기',link,'person')),
   user&&!user.school&&p('학교 계정으로 다시 로그인해 주세요.'),
   user&&switchAccount(credentials()?.school?exit:accountSettings))
 if(!user&&!state.me.school)return content(btn('학교 계정 연결하기',()=>signIn(content,accountSettings),'','person'))
 content()
}
onExpire(exit)
async function change(action,msg){
 await action();close();await refresh(true);if(msg)toast(msg)
}
function profile(){
 modal('내 소개 카드',small('나의 마니또와 선생님이 봐요. 편한 만큼만 써요.'),
 form(d=>change(()=>api.saveProfile(d),'소개 카드를 저장했어요.'),'소개 저장',Object.entries(profiles).map(([k,l])=>field(l,input(k,state.me.profile[k],{maxlength:80,required:false})))))
}
function hints(){
 modal('내 힌트 남기기',p('내 마니띠에게 보여요. 이름은 쓰지 마세요.'),
 form(d=>change(()=>api.saveHints(Object.values(d).filter(Boolean)),'힌트를 저장했어요.'),'힌트 저장',[0,1,2].map(i=>field('힌트 '+(i+1),input('hint'+i,state.me.hints[i],{required:false,maxlength:60})))))
}
function editMission(m){
 modal('오늘의 미션',mission(m),form(d=>change(()=>api.doMission(m.day,true,d.memo),'미션 완료!'),'완료 체크',field('한 줄 메모 (선택)',input('memo',m.memo,{required:false,maxlength:100}))),
 m.done&&btn('완료 취소',()=>change(()=>api.doMission(m.day,false,m.memo))))
}
function compose(kind){
 const box=kind==='note'?'buddy':'manito',thanks=kind==='thanks'
 const text=area('text','',{maxlength:200,placeholder:'친구에게 마음을 전해요.'})
 const count=small('0 / 200')
 text.oninput=()=>count.textContent=text.value.length+' / 200'
 const options=select('helper',[['','문장 도우미'],...(thanks?['나를 챙겨 줘서 고마워. ','가장 기억에 남는 건 ']:kind==='note'?['오늘도 수고했어! ','네가 잘하는 건 ','내일도 응원할게! ']:['쪽지를 읽고 기뻤어! ','따뜻한 말 고마워. '])],'')
 options.required=false
 options.onchange=()=>{text.value=(text.value+options.value).slice(0,200);options.value='';text.oninput();text.focus()}
 const letter=div('letter paper0',options,text,count)
 const colors=div('colors',papers.map((name,i)=>h('label','paper'+i,h('input',{type:'radio',name:'paper',value:i,checked:i===0,onchange:()=>letter.className='letter paper'+i}),name)))
 modal(kinds[kind]+' 쓰기',p(kind==='note'?'나의 마니띠에게':'나의 마니또에게'),
 small(thanks?'한 번만 보낼 수 있어요.':'오늘 '+state.me.left+'번 더 보낼 수 있어요. 이름은 비밀로 해요.'),
 form(async d=>{
   busy=true
   try{
    await api.send({kind,box,text:d.text,paper:d.paper})
    letter.classList.add('fly');chime();await wait(760)
    close();await refresh(true);toast(state.room.settings.moderation==='before'?'선생님이 확인하면 전달돼요.':'편지를 보냈어요.')
   }finally{busy=false}
 },'보내기',colors,letter))
}
function read(x,incoming){
 modal(kinds[x.kind]+' 열기',div('letter unfold paper'+Number(x.paper),small(x.day),p(x.text)),
 incoming&&x.kind==='note'&&state.room.phase==='open'&&go('답장 쓰기',()=>compose('reply'),'send'),
 incoming&&(x.reported?small('선생님께 알렸어요.'):btn('선생님께 알리기',()=>modal('선생님께 알리기',form(d=>change(()=>api.report(x.id,d.reason),'선생님께 알렸어요.'),'알리기',field('어떤 점이 불편했나요?',area('reason','',{required:false,maxlength:150})))))))
 if(incoming&&!x.read)return api.markRead(x.id).then(()=>refresh(true))
}
function mail(){
 const lists=[state.inbox,state.outbox].map((arr,i)=>arr.filter(x=>x.box===tab).reverse().map(x=>
 btn([icon('mail'),(i?'보낸 ':'받은 ')+kinds[x.kind],small(x.day),i?tag(status[x.status]):!x.read&&tag('새 편지')],()=>read(x,!i),'mail paper'+Number(x.paper))))
 return paper(sub(tab==='buddy'?'보낸 쪽지와 받은 답장':'받은 쪽지와 보낸 답장'),lists.flat().length?lists:empty('아직 편지가 없어요.'))
}
function memory(){
 const list=state.inbox
 const c=h('canvas',{width:1080,height:1350}),ctx=c.getContext('2d')
 const sel=select('memory',list.map((x,i)=>[String(i),x.day+' · '+kinds[x.kind]+' · '+x.text.slice(0,12)]))
 const art=new Image(),face=new Image();art.src='assets/sky.jpg';face.src='assets/face.jpg';art.onload=face.onload=()=>paint()
 function paint(){
  const msg=list[Number(sel.value)]
  ctx.fillStyle='#102347';ctx.fillRect(0,0,1080,1350)
  if(art.naturalWidth){
   ctx.drawImage(art,460,0,752,940,0,0,1080,1350)
   ctx.fillStyle='#05173965';ctx.fillRect(0,0,1080,1350)
  }
  ctx.fillStyle='#ffdb89'
  for(let i=0;i<130;i++){ctx.beginPath();ctx.arc(Math.random()*1080,Math.random()*1350,i%4,0,7);ctx.fill()}
  ctx.fillStyle=['#fff2cd','#ffe0c8','#d9eef4','#ece0fa','#e5f3db','#ffe3e7'][msg.paper]||'#fff5dc'
  ctx.fillRect(70,140,940,1070);ctx.strokeStyle='#b98c56';ctx.lineWidth=3;ctx.strokeRect(90,160,900,1030)
  if(face.naturalWidth){
   ctx.save();ctx.translate(540,153);ctx.beginPath();ctx.arc(0,0,74,0,7);ctx.clip()
   ctx.drawImage(face,-74,-74,148,148)
   ctx.strokeStyle='#b98c56';ctx.lineWidth=8;ctx.stroke();ctx.restore()
  }
  ctx.fillStyle='#9a2f55';ctx.textAlign='center';ctx.font='bold 72px Georgia';ctx.fillText('MY Manito',540,320)
  ctx.font='bold 36px sans-serif';ctx.fillText(state.room.title+'  ·  '+msg.day,540,380,830)
  ctx.font='42px sans-serif';ctx.fillStyle='#192a49'
  const lines=[]
  for(const part of msg.text.replace(/\n{3,}/g,'\n\n').split('\n')){
   let s=''
   for(const ch of part){if(ctx.measureText(s+ch).width>815){lines.push(s);s=''}s+=ch}
   lines.push(s)
  }
  const scale=Math.min(1,580/(lines.length*58))
  ctx.save();ctx.translate(540,740);ctx.scale(1,scale)
  lines.forEach((s,i)=>ctx.fillText(s,0,(i-(lines.length-1)/2)*58));ctx.restore()
  ctx.font='bold 36px sans-serif';ctx.fillText('✦   '+state.me.name+' 님의 비밀 우체국   ✦',540,1120,830)
 }
 sel.onchange=paint;paint()
 modal('추억 카드',field('받은 편지 고르기',sel),c,go('PNG 저장',()=>download(c.toDataURL(),'MY-Manito.png'),'save'))
}
function home(){
 const {room,me,buddy,manito,missions,roster,guessResult}=state,open=room.phase==='open',warm=tab==='buddy'
 const m=missions.find(x=>x.day===room.today)
 const past=missions.filter(x=>x!==m).reverse()
 const action=warm?paper(row(stamp(),stack(small('내가 챙길 친구'),title(hidden?'•••':buddy.name)),btn(hidden?'이름 보기':'가리기',()=>{hidden=!hidden;render()},'end','eye')),
  !hidden&&h('details',{id:'profile'},h('summary','','마니띠의 소개 카드'),Object.entries(profiles).map(([k,t])=>p(h('b','',t+'　'),buddy.profile?.[k]||'아직 비어 있어요.'))),
  open&&go('쪽지 쓰기 · '+me.left+'번 남음',()=>compose('note'),'write'),open&&room.settings.hints&&btn('내 힌트 남기기',hints)):
  paper(row(div('silhouette',icon('person')),stack(small('나를 챙겨 주는 친구'),title(manito.name||'???'))),
   room.settings.hints&&stack(sub('마니또가 남긴 힌트'),manito.hints.length?manito.hints.map(t=>p(t)):small('아직 힌트가 없어요.')),
   open&&room.settings.guess&&btn('정체 맞히기',()=>modal('정체 맞히기',small('공개 전까지 바꿀 수 있어요. 결과는 공개 뒤에 보여요.'),
    form(d=>change(()=>api.guess(d.guess),'추측을 저장했어요.'),'선택 저장',field('나의 마니또는 누구일까요?',select('guess',[['','선택해요'],...roster.map(x=>[x.id,x.name])],me.guessId)))),'primary','person'))
 return stack(!open&&paper(eyebrow(room.phase==='closed'?'행사를 마쳤어요':'마음이 이어졌어요'),sub('나의 마니또는 '+revealedName(manito.name)),
  guessResult!==null&&p(guessResult?'정체를 맞혔어요!':'예상과 다른 친구였어요.'),
  room.phase==='revealed'&&!state.outbox.some(x=>x.kind==='thanks')&&go('감사 카드 쓰기',()=>compose('thanks'),'heart'),
  state.inbox.length?btn('추억 카드 만들기',memory,'','save'):small('받은 편지가 생기면 추억 카드를 만들 수 있어요.')),
 div('tabs',btn('나의 마니띠',()=>{tab='buddy';render()},warm?'chosen':'','heart'),btn('나의 마니또',()=>{tab='manito';render()},!warm?'chosen':'','star')),
 div('columns',stack(action,warm&&paper(sub('오늘의 미션'),mission(m),m&&open&&btn(m.done?'완료했어요 · 수정':'미션 완료하기',()=>editMission(m),'','check'),
 past.length>0&&h('details',{id:'past'},h('summary','','지난 미션'),past.map(x=>stack(mission(x),small(x.done?'완료 '+x.memo:'미완료')))))),mail()),
 meter(state.thermometer))
}
function envelope(){
 const reveal=div('letterInside',eyebrow('나의 마니띠'),title(''))
 const seal=div('seal',icon('heart'))
 const env=btn([div('flap'),reveal,div('pocket'),div('cord'),seal],async()=>{
   if(busy)return
   busy=true
   try{
    await api.openEnvelope();state=await api.state()
    if(!state.buddy){render();return}
    env.disabled=true;env.classList.add('opening')
    const buddyName=reveal.querySelector('h1')
    buddyName.textContent=state.buddy.name
    if(state.buddy.name.length>8)buddyName.style.fontSize='18px'
    chime([392,523]);await wait(950);chime()
    await wait(700);under.replaceChildren(p(motto),go('나의 우체국으로',render,'arrow'))
    under.querySelector('button').focus();under.append(fireworks())
   }finally{busy=false}
 },'envelope')
 env.setAttribute('aria-label','봉투 뜯기')
 let start
 env.onpointercancel=()=>start=null
 env.onpointerdown=e=>{start=e.clientY;env.setPointerCapture(e.pointerId)}
 env.onpointermove=e=>{if(start!=null&&start-e.clientY>36){start=null;env.click()}}
 env.onpointerup=()=>start=null
 const under=stack(small('밀랍 봉인을 누르거나 위로 밀어 올려요.'))
 return div('scene',eyebrow('한밤의 특별 배달'),title('비밀 편지가 도착했어요'),p('주변에 보는 사람이 없는지 확인해요.'),env,under)
}
function render(){
 if(!state)return
 const {room,me}=state
 document.body.className='index '+(tab==='manito'?'cool':'warm')
 const settings=school.available&&room.settings.login==='both'
 header(guide(),settings&&btn('설정',accountSettings,'bare'),btn('나가기',leave,'bare','exit'))
 const top=row(stack(small(room.title),h('b','',me.name)),['setup','open'].includes(room.phase)&&btn('내 소개 카드',profile,'end bare','person'))
 let view
 if(!me.agreed)view=paper(stamp(),title('비밀 친구의 약속'),p('쪽지는 친구에게는 이름이 안 보이지만 선생님은 볼 수 있어요.'),
   ['상처 주는 말은 하지 않아요.','친구의 비밀을 지켜요.','비싼 선물은 하지 않아요.'].map(x=>row(icon('check'),x)),
   go('약속할게요',()=>change(()=>api.agree()),'heart'))
 else if(room.phase==='setup')view=paper(owl(),title('곧 시작해요'),p('나의 마니또에게 보여 줄 소개를 써 봐요.'),go('소개 쓰기',profile,'write'))
 else if(room.phase==='open'&&!me.opened)view=envelope()
 else if(state.ring&&sessionStorage.getItem('shown')!==me.id){
   chime()
   view=div('scene finale',fireworks(),stamp(),eyebrow('나의 마니또는'),title(revealedName(state.manito.name)),
   state.guessResult!==null&&p(state.guessResult?'정체를 맞혔어요!':'예상과 다른 친구였어요.'),go('편지함으로',()=>{sessionStorage.setItem('shown',me.id);tab='manito';render()},'mail'))
 }else view=home()
 mount(div('student stack',me.agreed&&top,view,btn('이 기기에서 나가기',leave,'bare','exit')))
}
async function refresh(force=false){
 const next=await api.state()
 if(!force&&JSON.stringify(state)===JSON.stringify(next))return
 if(next.ring&&!state?.ring&&dialog.open)toast('마니또가 공개됐어요. 창을 닫고 확인해요.')
 state=next;render()
}
watch(async()=>{
 if(state&&!busy){
   if(Date.now()-last>=1800000)return lock()
   await refresh()
 }
})
async function openInvitation(){
 const hash=new URLSearchParams(location.hash.slice(1))
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 const room=hash.get('r'),code=hash.get('c')
 if(!room||(!code&&!school.available))return false
 close();state=null;await api.logout();login()
 if(code)await check({room,code})
 else await schoolLogin(room)
 return true
}
addEventListener('hashchange',()=>run(openInvitation))
run(async()=>{
 if(await openInvitation())return
 if(await api.hasSession()){
   if(Date.now()-last>=1800000)await lock()
   else await refresh(true)
 }else if(school.available&&credentials()?.school&&Date.now()-last>=1800000)schoolLock(credentials().room)
 else login()
})
