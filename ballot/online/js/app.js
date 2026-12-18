import * as api from './api.js'
import {roster,membersOK,check,runoff} from './engine.js'
import {avatar,icon} from './art.js'
import {el,div,row,p,h,bold,img,btn,go,tag,panel,input,field,checkbox,pin,select,edit,header,screen,link,confirmDo,save,modal,error,local,online,schoolApp,page,title,english,main,name,$} from './ui.js'
import {drawNumbers,speeches,live,broadcast,celebrate,lot,paper,deposit} from './stage.js'
import {records,awards,codes} from './print.js'
import {LIVE} from './live.js'
const {teacher:T,student:S,booth:B}=api
const student=!local&&page==='index',kiosk=page==='booth'||page==='teacher'&&location.search.includes('booth=')
const service=student?S:T
const params=new URLSearchParams(location.search)
let state,view='home',active,refreshing=false
const keyName=online?'ballot.online.key':'vote.key'
const entries=online?{card:'개인 코드 카드',booth:'한 기기 투표소'}:{school:'학교 Google 계정',card:'개인 코드 카드',both:'학교 계정 또는 카드',booth:'한 기기 투표소'}
const statuses={draft:'준비 중',open:'투표 중',closed:'개표 대기',counted:'개표 완료',void:'무효'}
const label=m=>m.number+'번 '+m.name
const back=()=>btn('돌아가기',home,'plain','back')
const logout=()=>btn(local?'잠그기':'나가기',async()=>{await service.logout();location.replace(location.pathname)},'plain','lock')
function cover(...content){
 screen('home',header(student?link('선생님','teacher.html'):local?link('학생 입구','online/index.html'):link('학생 입구','index.html')),div('welcome',div('cover',div('photo',img('card','coverImg')),div('caption','My Class Diary  ✦  01')),div('entry',div('eyebrow',icon('star'),english),el('h1','',title),...content)))
}
const practice='지금은 연습용이에요. 같은 브라우저의 다른 탭에서만 함께 투표할 수 있어요.'
function openOnline(action,id){
 if(id)sessionStorage.setItem('ballot.online.resume',id)
 location.assign('online/teacher.html?'+action)
}
function mode(kind,title,subtitle,hint,action,run){
 const label=el('strong','',title)
 label.id=kind
 const button=btn([icon(kind),el('span','',label,el('span','',subtitle),el('small','',hint)),el('span','modeAction',action,icon('arrow'))],run,'mode '+kind)
 button.setAttribute('aria-label',action)
 button.setAttribute('aria-describedby',kind)
 return button
}
async function boxHome(elections){
 const file=Object.assign(input('','','file'),{accept:'.json'}),restorePin=pin()
 const saved=div('stack')
 function list(remote){
  const items=[...elections].reverse().map(x=>({ ...x,local:true })).concat([...remote].reverse())
  if(items.length)saved.replaceChildren(h('내 선거 · '+items.length),div('saved',items.map(x=>{
   const b=btn([tag(x.local?'한 대':'각자 기기'),bold(x.title),icon('lock')],()=>x.local?login(x.adminCode,x.title):openOnline('resume',x.adminCode),x.local?'savedItem':'savedItem remote')
   b.setAttribute('aria-label',x.title)
   return b
  })))
 }
 list([])
 cover(
  mode('tablet','기기 한 대로 투표해요','인터넷·로그인 없이','한 대를 돌아가며 쓸 때 좋아요.','새 선거 만들기',create),
  mode('devices','각자 기기로 투표해요','코드 카드, 인터넷 필요','각자 폰이나 태블릿을 쓸 때 좋아요.','코드 카드로 만들기',()=>openOnline('new')),
  !LIVE&&div('practice',bold('각자 기기 · 연습용'),'지금은 같은 브라우저의 여러 탭에서만 연결돼요.'),
  saved,row(btn('관리 코드로 입장',()=>openOnline('login')),btn('백업 파일 불러오기',()=>modal('백업 불러오기',[file,field('새 관리 PIN',restorePin)],'불러오기',async()=>{
   check(file.files[0],'백업 파일을 골라 주세요.')
   let data
   try{data=JSON.parse(await file.files[0].text())}catch{check(false,'JSON 파일을 확인해 주세요.')}
   await T.restore(data,restorePin.value);await dashboard()
  }))),
  p('한 대로 만든 선거는 이 기기에만 남아요. 브라우저 자료를 지우기 전에 백업해 주세요.'))
 // Keep offline creation and backup available even if the online API fails.
 try{
  const {teacher}=await import('../online/js/api.js')
  list(await teacher.myElections())
 }catch{
  saved.append(p('각자 기기 선거 목록을 불러오지 못했어요.'),btn('다시 시도',home))
 }
}
async function home(){
 view='home';state=null
 if(student)return enter()
 const elections=await T.myElections()
 if(local)return boxHome(elections)
 const list=div('saved',elections.reverse().map(x=>btn([icon('lock'),x.title],()=>login(x.adminCode,x.title),'savedItem')))
 cover(p(online?'각자 기기 · 선생님 입구':'우리 반의 소중한 한 표를 준비해요.'),online&&!LIVE&&div('practice',practice),go('새 선거 만들기',create,'plus'),
  elections.length?h('내 선거 · '+elections.length):null,list,
  row(btn('관리 코드로 입장',()=>login()),schoolApp&&!LIVE&&btn('관리자 Google 로그인 · 모의',()=>mockAdmin(elections))),
  online?link('두 가지 투표 방식 보기','../index.html'):link('한 기기용 독립 투표소','../ballot/index.html'))
}
function mockAdmin(elections){
 if(!elections.length)return modal('관리자 모의 로그인',[p('이 기기에 만든 선거가 없어요. 새 선거를 먼저 만들어 주세요.')])
 modal('관리자 모의 로그인',[p('연습 화면에서는 관리 비밀번호로 본인을 확인해요.'),...elections.map(e=>btn(e.title,b=>{b.closest('dialog').close();login(e.adminCode,e.title)}))])
}
function login(id='',t=''){
 const code=input('관리 코드',id),password=local?pin():input('비밀번호','','password')
 modal(t||'다시 들어가기',[!local&&field('관리 코드',code),field(local?'관리 PIN':'비밀번호',password)],'들어가기',async()=>{
  await T.login(code.value.trim().toUpperCase(),password.value);await dashboard()
 })
}
function parseMembers(value){
 return roster(value).map(({number,name,email})=>schoolApp?{number,name,email}:{number,name})
}
function create(){
 const t=input('예) 1학기 1학년 3반 임원 선거'),pw=local?pin():input('8자 이상','','password'),again=local?pin():input('한 번 더','','password')
 const key=input('개설 코드',local?'':localStorage.getItem(keyName)||''),names=el('textarea')
 names.placeholder='1 김하늘'+(schoolApp?'  sky@example.com':'')+'\n2 이봄\n3 정하나'
 const method=select(entries),bp=pin(false)
 let members
 function step(n,caption,...items){
  screen('',header(),div('wizard',panel(row(tag(n+' / 3'),btn('취소',home,'plain')),h(caption),...items)))
 }
 function one(){
  const secret=local?'관리 PIN':'관리 비밀번호'
  step(1,'새 선거 만들기',field('선거 이름',t),field(secret,pw),field(secret+' 확인',again),!local&&field('개설 코드 · 이 기기에 기억해요',key),
   go('명단 입력',()=>{
    check(t.value.trim()&&pw.value===again.value&&(local?/^\d{4,6}$/.test(pw.value):pw.value.length>=8&&key.value.trim()),'이름과 입력한 두 비밀번호, 자리 수를 확인해 주세요.')
    two()
   }))
 }
 function two(){
  step(2,'우리 반 명단',p('3~45명 · 줄바꿈, 쉼표, 탭으로 구분해요. 번호와 이름'+(schoolApp?' 뒤에 이메일도':'')+'를 쓸 수 있어요.'),names,
  row(btn('이전',one),go('명단 확인',()=>{
   members=parseMembers(names.value);membersOK(members,schoolApp);three()
  })))
 }
 function three(){
  const duplicate=members.filter(m=>members.some(x=>x!==m&&x.name===m.name))
  const pf=field('투표소 PIN',bp)
  method.onchange=()=>pf.hidden=method.value!=='booth';method.onchange()
  step(3,'명단 확인 · '+members.length+'명',duplicate.length?p('같은 이름은 번호로 구분해요. '+duplicate.map(label).join(', ')):null,div('names',members.map(m=>tag(label(m)))),
  local?p('관리 PIN으로 한 장씩 열어요. 잊지 않게 적어 두세요.'):field('입장 방식',method),!local&&pf,
  row(btn('이전',two),go('선거 만들기',async()=>{
   const {adminCode}=await T.create({title:t.value.trim(),password:pw.value,createKey:key.value,boothPin:bp.value,members,settings:{entry:local?'booth':method.value,reveal:'all',candidateEdit:false,speechSec:120}})
   if(!local)localStorage.setItem(keyName,key.value)
   await dashboard()
   if(!local)modal('관리 코드',[div('code',adminCode),p('비밀번호와 함께 꼭 적어 두세요.'),row(btn('복사',async b=>{await navigator.clipboard.writeText(adminCode);b.textContent='복사했어요'}),btn('저장',()=>save('관리코드.txt',t.value+' · '+adminCode)))])
  })))
 }
 one()
}
function enter(){
 const hash=new URLSearchParams(location.hash.slice(1))
 history.replaceState(null,'',location.pathname)
 const ec=input('선거 코드',hash.get('e')||''),pc=input('개인 코드',hash.get('c')||'','password')
 const school=schoolApp&&go(LIVE?'학교 Google 계정으로 들어가기':'학교 Google 로그인 · 모의',async()=>{
  const res=await S.enterSchool(ec.value.trim().toUpperCase())
  if(!res?.needClaim)return dashboard()
  const roster=select(Object.fromEntries(res.roster.map(m=>[m.id,label(m)])))
  modal('내 이름 확인',[field('내 번호와 이름',roster)],'승인 요청',async()=>{
   await S.claim(roster.value);modal('선생님 확인을 기다려요',[p('승인되면 같은 이메일로 다시 들어와 주세요.')])
  })
 },'lock')
 const card=btn('코드로 들어가기',async()=>{
  const e=ec.value.trim().toUpperCase(),c=pc.value.trim().toUpperCase()
  const x=await S.check(e,c)
  confirmDo('내 이름이 맞아요',x.title+' · '+x.name,async()=>{await S.enter(e,c);pc.value='';ec.value='';await dashboard()})
 },online?'go':'','vote')
 cover(p('우리 반을 위한 한 표, 비밀은 지켜져요.'),field('선거 코드',ec),school,schoolApp&&div('divider','또는 코드 카드로'),field('개인 코드',pc),card,online&&!LIVE&&div('practice',practice))
 if(pc.value&&ec.value)card.click()
}
async function boothLock(){
 view='lock'
 const id=params.get('booth'),e=params.get('e'),pwd=pin()
 if(!local)await T.lockBooth?.()
 screen('centerScene',panel(img(),tag('투표소 잠금'),h('다음 차례를 기다려요'),p('선생님이 한 장씩 열어 주세요.'),field(local?'관리 PIN':'투표소 PIN',pwd),
 go('다음 사람',async()=>{
  const value=pwd.value;pwd.value=''
  try{
   if(local)await T.login(e,value)
   await T.boothNext(id,value)
   if(local)await T.lockBooth()
   const r=await B.ballot(id)
   paper(r,choice=>vote(r,choice))
  }catch(err){if(local)await T.logout();throw err}
 },'lock'),btn('관리 화면으로',()=>location.replace(local?'index.html':'teacher.html'),'plain')))
}
async function vote(r,choice){
 try{await (kiosk?B:S).vote(r.id,choice)}
 catch(e){
  if(e.code!=='offline')throw e
  document.querySelectorAll('dialog').forEach(d=>d.close())
  return verifyVote(r)
 }
 await complete()
}
async function verifyVote(r){
 screen('centerScene',panel(h('투표가 들어갔는지 확인 중'),btn('다시 확인',()=>verifyVote(r))))
 try{
  if(kiosk){
   const ballot=await B.ballot(r.id)
   paper(ballot,x=>vote(r,x))
  }else if((await S.state()).rounds.find(x=>x.id===r.id)?.iVoted)await complete()
  else await dashboard()
 }catch(e){
  if(kiosk&&e.code==='wrong_phase')return boothLock()
  error(e,()=>verifyVote(r))
 }
}
async function complete(){
 const more=state?.rounds.some(x=>x.status==='draft')
 view='done'
 if(kiosk)await T.logout()
 else await S.logout()
 state=null
 await deposit(()=>{
  screen('centerScene',div('center',img('crown'),h('투표 완료! 비밀은 지켜져요'),p(more?'다음 투표가 열리면 다시 들어와 주세요.':kiosk?'선생님께 기기를 돌려주세요.':'5초 뒤 처음으로 돌아가요.')))
  setTimeout(()=>location.replace(location.pathname+location.search),kiosk?1800:5000)
 })
}
function studentHome(){
 const {me,election:e,rounds}=state
 const r=rounds.find(x=>x.status==='open'),candidate=rounds.flatMap(x=>x.candidates).find(c=>c.id===me.myCandidateId)
 const ready=rounds.filter(r=>r.status==='draft'||r.status==='open')
 const waiting=rounds.some(x=>x.status==='closed')?'개표를 기다려 주세요':
  rounds.some(x=>x.result)?(ready.length?'다음 투표를 준비하고 있어요':'개표 결과를 확인해 보세요'):'곧 선거가 시작돼요'
 screen('',header(logout()),div('wizard',panel(tag(label(me)),h(e.title),
  !e.finished&&div('center',img(),h(r?r.iVoted?'이미 투표했어요':r.position+' 투표가 열렸어요':waiting),
  r&&!r.iVoted&&go('투표하러 가기',()=>{view='paper';paper(r,c=>vote(r,c),dashboard)},'vote')),
  ready.map(x=>btn(x.position+' · 후보 공약 보기',()=>{view='show';speeches(x,120,dashboard,true)},'','book')),
  e.settings.candidateEdit&&candidate&&btn('내 후보 카드 꾸미기',()=>edit(candidate,async c=>{
   await S.saveCandidate(c);modal('선생님 확인을 기다려요',[p('승인되면 친구들에게 보여요.')])
  }))),
  rounds.filter(x=>x.result).map(x=>panel(h(x.position+' 결과'),resultBlock(x),x.result.winners.length>0&&go('축하 카드',()=>{view='show';celebrate(x,dashboard)},'star')))))
}
function resultBlock(r){
 const a=r.result
 return div('results',r.candidates.filter(c=>a.winners.includes(c.id)).map(c=>row(avatar(c),h('당선 · '+c.name))),!a.winners.length&&p('이 투표에서는 당선자가 정해지지 않았어요. 결선 투표나 추첨 결과를 확인해 주세요.'),
 state.election.settings.reveal==='all'&&a.counts&&div('names',Object.entries(a.counts).map(([id,n])=>tag(name(r,id)+' '+n+'표'))))
}

const run=fn=>async()=>{const out=await fn();if(out?.roundId)active=out.roundId;await dashboard()}
const show=fn=>async()=>{view='show';try{await fn()}catch(e){view='dash';throw e}}
function settings(){
 const {title,settings:s}=state.election
 const t=input('',title),entry=select(entries,s.entry),reveal=select({all:'모든 득표수',winner:'당선자만'},s.reveal),bp=pin(false),speech=select({60:'1분',120:'2분',180:'3분'},s.speechSec)
 const edit=checkbox('후보가 직접 꾸미기 · 승인 후 공개',s.candidateEdit)
 modal('선거 설정',[field('선거 이름',t),!local&&field('입장 방식',entry),!local&&field('투표소 PIN · 바꿀 때만',bp),field('결과 공개 범위',reveal),field('발표 시간',speech),!local&&edit],'설정 저장',run(()=>T.updateElection({title:t.value.trim(),boothPin:bp.value||undefined,settings:{entry:entry.value,reveal:reveal.value,speechSec:+speech.value,candidateEdit:edit.box.checked}})))
}
function manageMembers(){
 const {election:e,members,rounds}=state
 const names=el('textarea');names.placeholder='번호 이름'
 const d=modal('명단 · '+members.length+'명',[
  !local&&btn('코드 카드 전체 인쇄',show(async()=>{d.close();await codes(e,members,dashboard)})),
  div('memberList',members.map(m=>row(bold(label(m)),btn('수정',()=>{
   const n=input('',m.number,'number'),a=input('',m.name),mail=input('',m.email)
   modal('명단 수정',[field('번호',n),field('이름',a),schoolApp&&field('이메일',mail)],'수정 저장',run(async()=>{await T.editMember(m.id,{number:+n.value,name:a.value,...(schoolApp&&{email:mail.value})});d.close()}))
  }),!local&&btn('한 장 인쇄',show(async()=>{d.close();await codes(e,[m],dashboard)})),!local&&btn('새 코드',()=>confirmDo('코드 재발급','이전 코드는 더 이상 쓸 수 없어요. 낸 표는 유지돼요.',async()=>{
   const {code}=await T.newCode(m.id);modal('새 개인 코드',[h(code)]);await dashboard()
  })),rounds.every(r=>r.status==='draft')&&btn('삭제',()=>confirmDo('명단에서 빼기',label(m),run(async()=>{await T.removeMember(m.id);d.close()})),'danger')))),
  field('새 학생 추가',names)],'명단 추가',run(()=>T.addMembers(parseMembers(names.value))))
}
function roundEditor(r){
 const {members,rounds}=state
 const pos=input('직책',r?.position||(rounds.length?'부회장':'회장')),w=select({1:'한 명',2:'두 명'},r?.winners)
 const majority=checkbox('과반 득표가 필요해요',r?.rules.majority),abstain=checkbox('기권 칸을 둬요',r?.rules.abstain??true)
 const choices=members.map(m=>checkbox(label(m),!!r?.candidates.some(c=>c.memberId===m.id)))
 const prev=rounds.filter(x=>x.status==='counted'&&x.position.includes('회장')&&!x.position.includes('부회장'))
 const won=new Set(prev.flatMap(x=>x.candidates.filter(c=>x.result.winners.includes(c.id)).map(c=>c.memberId)))
 const losers=new Set(prev.flatMap(x=>x.candidates.filter(c=>!won.has(c.memberId)).map(c=>c.memberId)))
 let copied=false
 const fill=btn('회장 선거 미당선 후보 불러오기',b=>{
  choices.forEach((x,i)=>x.box.checked=losers.has(members[i].id));copied=true;pos.value='부회장';b.textContent='불러왔어요 · 명단을 확인해 주세요'
 })
 const all=div('pick',choices)
 modal(r?'라운드 수정':'라운드 만들기',[row(btn('회장',()=>pos.value='회장'),btn('부회장',()=>pos.value='부회장')),field('직책 · 직접 쓸 수 있어요',pos),field('당선 인원 · 투표는 한 사람 한 표',w),row(majority,abstain),
  p('후보를 골라 주세요. 한 명이면 자동으로 찬반 투표가 돼요.'),!r&&losers.size>0&&fill,all],r?'규칙 저장':'후보 등록',run(async()=>{
   const data={position:pos.value.trim(),winners:+w.value,rules:{majority:majority.box.checked,abstain:abstain.box.checked}}
   const candidateMemberIds=members.filter((m,i)=>choices[i].box.checked).map(m=>m.id)
   check(!pos.value.includes('부회장')||!candidateMemberIds.some(id=>won.has(id)),'회장 당선자는 부회장 후보에서 빼 주세요.')
   if(r){
    const kept=r.candidates.filter(c=>candidateMemberIds.includes(c.memberId))
    const added=candidateMemberIds.filter(id=>!kept.some(c=>c.memberId===id)).map(memberId=>({memberId}))
    return T.updateRound(r.id,{...data,candidates:[...kept,...added].map((c,i)=>({...c,number:i+1}))})
   }
   const out=await T.addRound({...data,candidateMemberIds})
   if(copied){
    const newer=await T.state(),target=newer.rounds.find(x=>x.id===out.roundId)
    const candidates=target.candidates.map(c=>{
     const old=prev.flatMap(x=>x.candidates).find(x=>x.memberId===c.memberId)
     return old?{...old,id:c.id,number:c.number}:c
    })
    await T.updateRound(out.roundId,{candidates})
   }
   return out
  }))
}
function candidateTools(r){
 const candidates=r.candidates
 const saveOrder=cs=>T.updateRound(r.id,{candidates:cs.map((c,i)=>({...c,number:i+1}))})
 return div('stack',row(btn('규칙 수정',()=>roundEditor(r)),btn('기호 추첨',show(()=>drawNumbers(r,dashboard)),'','star'),
 btn('소견 발표',show(()=>speeches(r,state.election.settings.speechSec,dashboard)),'','play')),
 div('cards',candidates.map((c,i)=>{
  const no=select(Object.fromEntries(candidates.map((_,j)=>[j+1,'기호 '+(j+1)])),i+1)
  no.setAttribute('aria-label',c.name+' 기호')
  no.onchange=async()=>{
   const arr=candidates.slice();arr.splice(i,1);arr.splice(+no.value-1,0,c)
   try{await saveOrder(arr);await dashboard()}catch(e){error(e)}
  }
  return div('mini',avatar(c),bold(c.name),no,btn('카드 꾸미기',()=>edit(c,edited=>run(()=>saveOrder(candidates.map(v=>v.id===c.id?edited:v)))())))
 })),
 go('투표 열기',()=>confirmDo('투표 시작','시작하면 후보와 규칙을 고칠 수 없어요. 모두 확인했나요?',run(()=>T.openRound(r.id))),'vote'))
}
function roundPane(r){
 const {election:e,members}=state,a=r.result
 const isBooth=(r.entry||e.settings.entry)==='booth'
 const open=r.status==='open',closed=r.status==='closed',counted=r.status==='counted'
 const unresolved=counted&&!r.resolved&&runoff(r).length>0
 const waiting=members.filter(m=>!r.votedIds.includes(m.id))
 return panel(row(tag(statuses[r.status]),h(r.position),tag(r.candidates.length===1?'찬반 투표':r.winners+'명 · '+(r.rules.majority?'과반':'최다 득표'))),
 r.status==='draft'&&candidateTools(r),
 open&&div('stack',h(r.voted+' / '+r.voters+'명 참여'),row(go('투표 중 칠판',()=>{view='live';live(r,dashboard)},'play'),
 isBooth&&go('투표소 잠그기',()=>location.replace((local?'booth.html':'teacher.html')+'?booth='+encodeURIComponent(r.id)+'&e='+encodeURIComponent(e.adminCode)),'lock'),
 btn('투표 마감',()=>confirmDo('마감하기',r.voted===r.voters?'모두 투표했어요. 마감할까요?':'아직 '+(r.voters-r.voted)+'명이 투표하지 않았어요. 마감할까요?',run(()=>T.closeRound(r.id))))),
 isBooth?p('선생님이 명단을 따로 확인하며 한 사람에게 한 장씩 열어 주세요.'):el('details','',el('summary','','아직 투표하지 않은 친구들'),p(waiting.map(m=>m.name).join(' · ')||'모두 투표했어요.'))),
 (closed||counted)&&row(go('개표 방송',show(()=>broadcast(r,e.settings.reveal==='winner',dashboard)),'play'),tag(e.settings.reveal==='all'?'전체 공개':'당선자만 공개')),
 counted&&resultBlock(r),
 unresolved&&!e.finished&&row(go(a.tie?'동점자 결선 만들기':'상위 2명 결선 만들기',run(()=>T.makeRunoff(r.id)),'plus'),a.tie&&btn('동점자 추첨',()=>confirmDo('추첨 시작','한 번만 뽑고 결과를 기록해요.',show(()=>lot(r,dashboard))))),
 counted&&row(a.winners.length>0&&btn('당선 장면',show(()=>celebrate(r,dashboard)),'','star'),a.winners.length>0&&btn('당선증 인쇄',()=>awards(r,e.today,showBack)),!unresolved&&!r.resolved&&a.winners.length<r.candidates.length&&btn('멋진 도전 카드',()=>awards(r,e.today,showBack,true))),
 r.status==='void'&&p('무효 사유 · '+r.voidReason),
 !e.finished&&!r.resolved&&(open||closed||counted)&&btn('라운드 무효 · 다시 투표',()=>{
  const reason=input('기록지에 남겨요')
  modal('무효로 하고 다시 투표',[field('사유',reason)],'무효 처리',run(()=>T.voidRound(r.id,reason.value)))
 },'plain danger'))
}
function showBack(){return dashboard()}
function teacherHome(){
 const {election:e,rounds,pendingEdits,pendingClaims=[],members}=state
 const current=rounds.find(x=>x.id===active)||rounds.find(r=>['open','closed'].includes(r.status))||rounds.at(-1)
 active=current?.id
 screen('',header(logout()),div('workspace',div('heading',div('',tag(e.finished?'선거 완료':'선생님 다이어리'),h(e.title)),!local&&div('codeLabel','학생 선거 코드',bold(e.code))),
 row(btn('명단 '+members.length+'명'+(local?'':' · 코드 카드'),manageMembers),!e.finished&&btn('설정',settings),!e.finished&&go('라운드 만들기',()=>roundEditor(),'plus')),
 schoolApp&&pendingClaims.map(x=>panel(h('계정 확인 · '+members.find(m=>m.id===x.memberId)?.name),p(x.email),row(...[true,false].map(ok=>btn(ok?'승인':'거절',run(()=>T.approveClaim(x.memberId,ok))))))),
 pendingEdits.map(x=>{
  const c=rounds.flatMap(r=>r.candidates).find(c=>c.id===x.candidateId)
  return panel(h('카드 확인 · '+c?.name),div('review',avatar(x.draft)),p(x.draft.slogan),x.draft.pledges.map(t=>p(t)),row(...[true,false].map(ok=>btn(ok?'승인':'거절',run(()=>T.approveEdit(x.candidateId,ok))))))
 }),
 current?div('notebook',div('tabs',rounds.map(r=>btn(r.order+' · '+r.position,()=>{active=r.id;teacherHome()},active===r.id?'active':''))),roundPane(current)):
 panel(div('empty',img(),div('',h('첫 라운드를 만들어요'),p('회장과 부회장을 한 자리씩 준비해요.\n후보를 고른 뒤 카드도 꾸며 보세요.')))),
 el('details','records',el('summary','',online?'기록 · 선거 관리':'기록 · 백업 · 선거 관리'),row(btn('결과 기록지 인쇄',show(()=>records(state,dashboard))),btn('CSV 저장',()=>records(state,dashboard,true)),
 local&&btn('백업 파일 저장',async()=>save('우리반선거.json',JSON.stringify(await T.backup()),'application/json')),
 !e.finished&&btn('선거 마치기',()=>confirmDo('선거 마치기',local?'이제 수정할 수 없어요. 백업도 챙겨 주세요.':'30일 뒤 자동 삭제돼요. 그 전에 기록지를 저장해 주세요.',run(()=>T.finish()))),
 btn('선거 지우기',()=>{const t=input(e.title);modal('되돌릴 수 없어요',[field('선거 이름을 그대로 입력해 주세요',t)],'완전히 지우기',async()=>{await T.deleteElection(t.value);await home()})},'danger')),
 p(local?'투표와 개표를 마친 뒤 백업할 수 있어요. 브라우저 자료를 지우면 선거도 사라져요.':e.deleteOn?e.deleteOn+' 자동 삭제 예정':'선거를 마치면 30일 뒤에 자동 삭제돼요.'))))
}

async function dashboard(){
 state=await service.state()
 view='dash'
 if(student)studentHome();else teacherHome()
}
async function refresh(){
 if(refreshing||document.hidden||!['live','dash'].includes(view)||$('dialog')||document.body.classList.contains('print'))return
 const before=state
 refreshing=true
 try{
  const fresh=await service.state()
  if(state!==before||$('dialog')||!['dash','live'].includes(view)||document.body.classList.contains('print')||JSON.stringify(state)===JSON.stringify(fresh))return
  const top=scrollY,opened=[...document.querySelectorAll('details')].map(d=>d.open)
  state=fresh
  if(view==='live'){
   const r=state.rounds.find(r=>r.id===active)
   if(r?.status==='open')live(r,dashboard)
   else screen('stage',h('투표를 마쳤어요'),btn('돌아가기',dashboard))
  }else{
   if(student)studentHome();else teacherHome()
   document.querySelectorAll('details').forEach((d,i)=>d.open=!!opened[i])
   scrollTo(0,top)
  }
 }catch(e){error(e,refresh)}
 finally{refreshing=false}
}
function boxGuide(remote=location.hash==='#online'){
 const sections=remote?[
  ['선생님 · 만들기','개설 코드는 한 번 입력하면 이 기기에 기억해요.'+(LIVE?'':' 연습할 때는 아무 글자나 넣어도 돼요.')+' 관리 코드와 8자 이상 비밀번호는 학생에게 보여 주지 말고 따로 적어 두세요. 다음에는 내 선거를 누르거나 관리 코드로 입장해요.'],
  ['코드 카드 나눠 주기','번호와 이름을 3~45명 붙여 넣고 개인 코드 카드를 선택해요. 명단에서 카드를 인쇄하고 점선을 접어 한 사람에게 한 장씩 나눠 줘요. 카드를 잃어버리면 새 코드를 발급해 한 장만 인쇄해요. 이미 낸 표는 그대로 남아요.'],
  ['후보 준비','라운드 만들기에서 후보를 골라요. 설정에서 후보가 직접 꾸미기를 켜면 후보가 자기 코드로 들어와 구호와 공약을 쓸 수 있어요. 선생님이 승인한 내용만 공개돼요. 기호 추첨과 소견 발표를 마치고 투표를 열어요.'],
  ['학생 · 입장과 투표','카드의 QR을 읽거나 학생 입구에 선거 코드와 개인 코드를 써요. 내 이름을 확인하고 공약을 살펴봐요. 한 칸에 도장을 찍고 다시 확인한 뒤 투표지를 넣어요. 제출하면 바꿀 수 없고 5초 뒤 처음으로 돌아가요. 다음 투표와 결과 확인도 같은 코드로 해요.'],
  ['기기를 나눠 쓸 때','학생 입구에서 한 사람씩 코드를 넣어도 돼요. 코드 없이 진행하려면 투표 전에 한 기기 투표소를 선택하고 별도 PIN 네 자리를 정해요. 화면 공유를 끄고 투표소를 잠근 뒤 명단을 확인하며 PIN으로 한 장씩 열어 주세요.'],
  ['마감과 기록','투표 중 칠판에는 참여 인원만 나와요. 선생님 화면에서 아직 투표하지 않은 친구들을 확인하고 마감해요. 개표 방송에서 당선 발표로 확정해요. 동점은 결선이나 추첨으로 정해요. 화면 공유를 끄고 기록지와 CSV를 저장해요. 선거를 마치면 30일 뒤 삭제돼요.']
 ]:[
  ['선생님 · 만들기','관리 PIN 4~6자리를 정하고 안전하게 기억해 주세요. 번호와 이름을 3~45명 붙여 넣어요. 같은 기기와 브라우저에서 내 선거를 눌러 다시 열어요.'],
  ['후보 준비','라운드 만들기에서 직책과 인원, 후보를 정해요. 카드 꾸미기와 기호 추첨을 마치고 소견 발표를 열어요. 설정에서 결과 공개 범위를 정해요.'],
  ['투표소 열기','화면 공유를 끄고 투표 열기와 투표소 잠그기를 눌러요. 다른 관리 탭은 닫아요. 선생님이 명단을 따로 체크하며 다음 사람마다 PIN으로 한 장씩 열어요. 중단된 용지는 같은 사람에게 다시 열어 주세요.'],
  ['학생 · 투표','한 칸을 눌러 도장을 찍고 확인해요. 투표지를 넣으면 바꿀 수 없어요. 완료 화면을 보면 기기를 선생님께 돌려주세요.'],
  ['개표와 백업','관리 화면으로 돌아와 PIN을 넣어요. 마감하고 개표 방송에서 개표 시작을 눌러요. 당선 발표로 확정해요. 동점은 결선이나 추첨으로 정해요. 칠판 연결을 끄고 기록지와 CSV, 백업 파일을 저장해요. 명단이 담긴 백업은 비공개로 보관해요. 기기 자료를 지우면 선거도 사라져요.']
 ]
 screen('',header(),div('wizard',panel(h('우리 반 투표소 사용법'),
  p('기기 한 대는 인터넷 없이 관리 PIN으로 한 장씩 열어요. 각자 기기는 인터넷과 개인 코드 카드로 동시에 투표해요. 두 방식 모두 계정이 필요 없어요.'),
  row(btn('기기 한 대',()=>boxGuide(false),remote?'':'go'),btn('각자 기기',()=>boxGuide(true),remote?'go':'')),
  remote&&!LIVE&&div('practice',practice),h(remote?'각자 기기로 투표해요':'기기 한 대로 투표해요'),
  p('후보가 한 명이면 찬반 투표예요. 두 명을 뽑아도 한 표씩 내요. 기권도 과반 기준에 들어가요. 누가 어떤 선택을 했는지는 다시 볼 수 없어요.'),
  sections.map(([k,t],i)=>div('',h((i+1)+'. '+k),p(t))),
  row(link('선거 목록','index.html','back'),remote&&link('선생님 입구','online/teacher.html'),remote&&link('학생 입구','online/index.html')))))
}
function guide(teacher=false){
 if(local)return boxGuide()
 const studentGuide=[
 ['입장','선거 코드를 쓰고 학교 Google 계정으로 들어가요.'+(LIVE?'':' 연습 버전에서는 이메일을 직접 써요.')+' 이름을 골랐다면 선생님 승인 뒤 다시 로그인해요. 카드가 있으면 QR이나 두 코드를 사용해요.'],
 ['공약 보기','후보 공약 보기에서 포스터를 넘겨 봐요. 후보라면 꾸미기 허용 시 내 카드를 저장하고 승인을 기다려요.'],
 ['투표','한 칸을 눌러 도장을 찍고 이름을 확인해요. 넣기 전에는 다시 고를 수 있어요. 제출 뒤 5초가 지나면 자동으로 나가요. 다음 라운드도 같은 코드예요.'],
 ['결과','개표가 끝난 뒤 다시 들어오면 공개된 결과를 볼 수 있어요. 내가 찍은 표는 다시 보여 주지 않아요.']]
 const teacherGuide=[
 ['선거 만들기',local?'기기 하나로 진행해요. 관리 PIN 4~6자리를 정하고 안전하게 기억해 주세요.':(LIVE?'개설 코드는 한 번 입력하면 이 기기에 기억해요.':'모의 버전은 같은 브라우저의 다른 탭에서 시험해요. 개설 코드는 비어 있지 않으면 돼요.')+' 관리 코드와 8자 이상 비밀번호를 따로 적어 두세요.'],
 ['명단과 입장','번호 이름 순으로 3~45명을 붙여 넣어요. '+(local?'PIN을 아는 선생님만 한 장씩 열 수 있어요.':'이메일을 덧붙이거나 학생의 이름 연결 요청을 승인해요. 명단에서 코드 카드를 인쇄해요. 투표소를 고르면 별도 PIN 네 자리를 정해요.')],
 ['라운드','라운드 만들기에서 직책, 인원, 후보를 골라요. 한 후보는 찬반 투표예요. 두 명을 뽑아도 한 표씩 내요. 기권도 과반 기준에 들어가요. 카드 꾸미기와 기호 추첨을 마치고 소견 발표를 열어요.'],
 ['비밀 투표','투표 열기를 누른 뒤 기기를 건넬 때는 반드시 투표소 잠그기를 눌러요. 화면 공유를 끄고 명단을 따로 체크해요. 다음 사람마다 PIN으로 한 장씩 열어요. 중단된 용지는 같은 사람에게 다시 열어 주세요. 관리 화면으로 돌아오려면 다시 로그인해요.'],
 ['개표와 당선','설정에서 공개 범위를 먼저 정해요. 투표를 마감하고 개표 방송에서 개표 시작을 눌러요. 마지막에 당선 발표를 눌러 확정해요. 동점은 결선이나 추첨으로 결정해요. 과반 미달은 2위 동점자까지 결선에 나가요.'],
 ['기록','칠판 연결을 끊고 기록 메뉴에서 전체 집계 기록지와 CSV를 저장해요. '+(local?'개표 후 백업 파일을 저장하고 명단이 담긴 파일은 비공개로 보관해요. 기기 자료를 지우면 선거도 사라져요.':'선거를 마치고 30일 안에 기록을 보관해 주세요.')]]
 screen('',header(),div('wizard',panel(row(img(),h(title+' 사용법')),!local&&row(btn('학생용',()=>guide(false),teacher?'':'go'),btn('선생님용',()=>guide(true),teacher?'go':'')),(teacher?teacherGuide:studentGuide).map(([k,t],i)=>div('',h((i+1)+'. '+k),p(t))),link('시작하기',teacher&&!local?'teacher.html':'index.html','arrow'))))
}
async function init(){
 if(page==='guide')return guide()
 if(kiosk)return boothLock()
 if(online&&student)await T.logout()
 if(student&&location.hash){await S.logout();return enter()}
 if(online&&!student&&['new','login','resume'].some(k=>params.has(k))){
  history.replaceState(null,'',location.pathname)
  await T.logout()
  if(params.has('new'))return create()
  const id=params.has('resume')?sessionStorage.getItem('ballot.online.resume'):''
  sessionStorage.removeItem('ballot.online.resume')
  await home()
  return login(id||'')
 }
 if(await service.hasSession()){
  try{return await dashboard()}catch(e){if(e.code!=='expired')throw e;await service.logout()}
 }
 await home()
}
window.addEventListener('pagehide',()=>{main.replaceChildren();document.querySelectorAll('dialog').forEach(d=>d.remove())})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('storage',refresh)
window.addEventListener('hashchange',()=>{if(student&&location.hash)location.reload()})
document.addEventListener('visibilitychange',refresh)
let tick=0
setInterval(()=>{if(++tick%4===0||view==='live')refresh()},5000)
init().catch(e=>error(e,init))
