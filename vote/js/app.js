/* MY Class Vote — 화면 (Claude, 2026-12-19 간단하게 바꿈. 그림·투표용지·개표 방송은 Codex)
 * 선생님: 투표할 학생 이메일과 후보를 적고, 투표를 시작하고, 누가 투표했는지 본다.
 * 학생: 학교 Google 로그인만 하면 바로 투표용지가 나온다. 한 사람이 한 번만 투표한다(서버가 확인).
 */
import {teacher as T,student as S,loggedIn,email,signIn,signOut} from './api.js'
import {check,runoff} from './engine.js'
import {avatar,icon} from './art.js'
import {el,div,row,p,h,bold,img,btn,go,tag,panel,input,field,checkbox,select,edit,header,screen,link,confirmDo,save,modal,error,page,title,english,main,name,poster,$} from './ui.js'
import {posters,drawNumbers,live,broadcast,celebrate,lot,paper,deposit} from './stage.js'
import {records,awards} from './print.js'
import {qr} from './qr.js'

const DOMAIN='smy.ms.kr'
const OPEN='vote.open'                                  // 새로 고쳐도 보던 선거로 돌아오게
const isStudent=page==='index'
let state,view='',active,filter='all',refreshing=false
const statuses={draft:'준비 중',open:'투표 중',closed:'개표 대기',counted:'개표 완료',void:'무효'}

function cover(nav,...content){
 view='cover'
 screen('home',header(nav),div('welcome',div('cover',div('photo',img('card','coverImg')),div('caption','My Class Diary  ✦  01')),div('entry',div('eyebrow',icon('star'),english),el('h1','',title),...content)))
}
async function switchAccount(){await signOut();await login()}
async function login(){
 await signIn(...(isStudent?[]:['선생님 계정으로 들어가요','관리자로 등록된 Google 계정을 골라 주세요.']))
 await start()
}
const account=mail=>div('account',icon('lock'),bold(mail),btn('다른 계정으로',switchAccount,'plain'))

/* ───────── 학생 ───────── */
function studentCover(){
 cover(link('선생님','teacher.html'),p('우리 반을 위한 한 표, 비밀은 지켜져요.'),p('학교 계정으로 로그인하면 바로 투표할 수 있어요.'),go('학교 Google 계정으로 투표하기',login,'vote'))
}
const todo=()=>state.elections.flatMap(e=>e.rounds.filter(r=>r.status==='open'&&!r.iVoted).map(r=>({e,r})))
async function studentPage(){
 state=await S.state()
 const next=todo()[0]
 if(next)ballot(next.e,next.r)
 else statusPage()
}
function ballot(e,r){
 view='paper'
 const cards=r.candidates.filter(c=>c.slogan||c.pledges.length)
 paper(r,choice=>vote(e,r,choice),div('stack',row(tag('비밀 투표'),tag(e.title)),account(state.email)),
  cards.length>0&&btn('후보 공약 보기',()=>modal('후보 공약',cards.map(c=>poster(c))).classList.add('editor'),'plain','book'))
}
async function vote(e,r,choice){
 try{await S.vote(e.id,r.id,choice)}
 catch(err){
  if(err.code==='offline'){
   // 표가 들어간 뒤에 연결이 끊겼을 수도 있으니 서버에 물어본다
   const now=await S.state()
   if(!now.elections.find(x=>x.id===e.id)?.rounds.find(x=>x.id===r.id)?.iVoted){err.message='표가 들어가지 않았어요. 한 번 더 눌러 주세요.';err.code='retry';throw err}
  }else{
   document.querySelectorAll('dialog').forEach(d=>d.close())
   await studentPage();error(err);return
  }
 }
 view='done'
 await deposit(studentPage)
}
function statusPage(){
 view='wait'
 const list=state.elections
 const voted=list.some(e=>e.rounds.some(r=>r.iVoted&&r.status==='open'))
 if(!list.length)return screen('centerScene',panel(img(),h('투표 명단에 없는 계정이에요'),account(state.email),p('다른 계정으로 로그인했는지 확인해 주세요.\n내 학교 계정이 맞으면 이 화면을 선생님께 보여 주세요.')))
 const waiting=list.some(e=>!e.finished&&e.rounds.some(r=>r.status==='draft'))
 screen('',header(),div('wizard',panel(div('center',img(voted?'crown':'kong'),h(voted?'투표 완료! 비밀은 지켜져요':waiting?'곧 투표가 시작돼요':'지금 열린 투표가 없어요'),
   waiting&&p(voted?'다음 투표가 시작되면 이 화면에 투표용지가 나와요.':'선생님이 시작하면 이 화면에 투표용지가 나와요.')),account(state.email)),
  list.map(e=>panel(h(e.title),div('roundList',e.rounds.map(r=>div('roundItem',row(bold(r.position),tag(r.status==='draft'?'준비 중':r.iVoted?'투표했어요':r.status==='open'?'투표 중':'투표 안 함')),
   r.result?resultBlock(r):r.status==='closed'&&p('개표를 기다리고 있어요.'),
   r.result?.winners.length>0&&btn('축하 카드 보기',()=>{view='show';celebrate(r,studentPage)},'','star'))))))))
}

/* ───────── 선생님 ───────── */
async function teacherPage(){
 const id=sessionStorage.getItem(OPEN)
 if(id)try{return await openElection(id)}catch(e){if(e.code!=='not_found')throw e;sessionStorage.removeItem(OPEN)}
 await home()
}
const nav=()=>link('학생 입구','index.html')
function teacherCover(){
 cover(nav(),p('투표할 학생의 이메일과 후보만 적으면 준비가 끝나요.'),go('선생님 계정으로 들어가기',login,'lock'),link('로그인 없이 쓰는 투표소 · MY Ballot Box','../ballot/'))
}
async function home(){
 sessionStorage.removeItem(OPEN);state=null
 const list=await T.list()
 cover(nav(),account(await email()),go('새 선거 만들기',create,'plus'),
  list.length>0&&h('선거 '+list.length+'개'),
  list.length>0&&div('saved',list.map(e=>btn([tag(e.finished?'마침':e.open?'투표 중':'준비'),bold(e.title),el('small','',e.voters+'명')],()=>openElection(e.id),'savedItem'))),
  link('로그인 없이 쓰는 투표소 · MY Ballot Box','../ballot/'))
}
async function openElection(id){
 T.use(id);state=await T.state();sessionStorage.setItem(OPEN,id);active=null;filter='all'
 teacherHome()
}
// 이메일 명단 읽기: 한 줄에 한 명. "이메일", "이름 이메일", "번호 이름 이메일", 엑셀에서 복사한 줄, 이메일만 쉼표로 이은 줄, 아이디만 적은 줄
function parseVoters(value){
 const rows=new Map(),bad=[]
 let same=0
 const add=(mail,who='')=>{mail=mail.toLowerCase();if(rows.has(mail))same++;else rows.set(mail,{email:mail,name:who})}
 for(const line of value.split(/\r?\n/)){
  const parts=line.replace(/[<>()"']/g,' ').split(/[\s,;]+/).filter(Boolean)
  if(!parts.length)continue
  const mails=parts.filter(x=>x.includes('@'))
  if(mails.length>1){mails.forEach(m=>add(m));continue}
  const id=mails[0]||parts.find(x=>/^[a-z0-9._-]{2,}$/i.test(x)&&/[a-z]/i.test(x))||(parts.length===1&&/^\d{4,}$/.test(parts[0])?parts[0]:null)
  if(!id||/^e-?mail$/i.test(id)){if(!/이메일|메일|e-?mail/i.test(line))bad.push(line.trim());continue}
  add(id.includes('@')?id:id+'@'+DOMAIN,parts.filter(x=>x!==id&&!/^\d+[.)번]?$/.test(x)).join(' ').slice(0,24))
 }
 for(const m of [...rows.keys()])if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]+$/.test(m)||!m.endsWith('@'+DOMAIN)){bad.push(m);rows.delete(m)}
 return {rows:[...rows.values()],bad,same}
}
function voterBox(){
 const area=el('textarea'),note=div('note')
 area.placeholder='한 줄에 한 명씩 넣어요\nhaneul@'+DOMAIN+'\n이봄  bom@'+DOMAIN
 area.spellcheck=false;area.autocapitalize='none'
 area.oninput=()=>{
  const {rows,bad,same}=parseVoters(area.value)
  note.replaceChildren(...[rows.length>0&&tag(rows.length+'명'),same>0&&el('span','','겹친 이메일 '+same+'개는 한 번만 넣어요.'),bad.length>0&&el('span','warn','확인해 주세요: '+bad.slice(0,5).join(' / ')+(bad.length>5?' 외 '+(bad.length-5)+'줄':''))].filter(Boolean))
 }
 const read=()=>{
  const {rows,bad}=parseVoters(area.value)
  check(!bad.length,'학교 이메일이 아닌 줄이 있어요: '+bad.slice(0,3).join(' / '))
  check(rows.length,'투표할 학생의 이메일을 넣어 주세요.')
  return rows
 }
 return {node:div('stack',area,note),read,area}
}
const parseNames=v=>v.split(/[\n,]+/).map(s=>s.trim().replace(/^\d+\s*[.)번:]?\s*/,'')).filter(Boolean)
function namesArea(value=''){const a=el('textarea','short');a.placeholder='한 줄에 한 명씩 이름을 적어요';a.value=value;return a}
function create(){
 view='form'
 const t=input('예) 1학년 3반 1학기 임원 선거'),voters=voterBox()
 const parts=['회장','부회장'].map(position=>({position,area:namesArea(),winners:select({1:'한 명 뽑기',2:'두 명 뽑기'},1)}))
 screen('',header(btn('취소',home,'plain')),div('wizard',panel(h('새 선거 만들기'),field('선거 이름',t)),
  panel(h('투표할 학생 이메일'),p('여기에 적은 학생만, 한 사람이 한 번씩 투표할 수 있어요. 이름도 함께 적으면 명단에 이름이 보여요.'),voters.node),
  parts.map(x=>panel(row(h(x.position+' 후보'),x.winners),x.area,x.position==='부회장'&&p('회장 선거가 끝난 뒤에 정하려면 비워 두세요.'))),
  go('선거 만들기',async()=>{
   check(t.value.trim(),'선거 이름을 적어 주세요.')
   const rows=voters.read(),rounds=parts.map(x=>({position:x.position,winners:+x.winners.value,candidates:parseNames(x.area.value).map(name=>({name}))})).filter(r=>r.candidates.length)
   check(rounds.length,'회장이나 부회장 후보를 적어 주세요.')
   const {id}=await T.create({title:t.value.trim(),voters:rows,rounds})
   await openElection(id)
  },'plus')))
}
async function dashboard(){state=await T.state();teacherHome()}
const run=fn=>async()=>{const out=await fn();if(out?.roundId)active=out.roundId;await dashboard()}
const show=fn=>async()=>{view='show';try{await fn()}catch(e){view='dash';throw e}}

function settings(){
 const t=input('',state.election.title),reveal=select({all:'모든 득표수',winner:'당선자만'},state.election.reveal)
 modal('선거 설정',[field('선거 이름',t),field('결과를 어디까지 보여 줄까요?',reveal)],'저장',run(()=>T.update({title:t.value.trim(),reveal:reveal.value})))
}
function manageVoters(){
 const {voters,rounds}=state,box=voterBox(),done=new Set(rounds.flatMap(r=>r.votedEmails))
 const d=modal('투표할 학생 · '+voters.length+'명',[
  field('학생 더 넣기',box.node),
  go('명단에 넣기',async()=>{await T.addVoters(box.read());d.close();await dashboard()},'plus'),
  div('memberList',voters.map(v=>row(div('who',bold(v.name||v.email),v.name&&el('small','',v.email)),
   done.has(v.email)?tag('투표함'):btn('빼기',()=>confirmDo('명단에서 빼기',(v.name?v.name+' · ':'')+v.email,async()=>{await T.removeVoter(v.email);d.close();await dashboard()}),'danger'))))])
}
function roundEditor(r){
 const {rounds}=state
 const pos=input('직책',r?.position||(rounds.some(x=>x.position==='회장')?'부회장':'회장')),names=namesArea(r?.candidates.map(c=>c.name).join('\n')||'')
 const w=select({1:'한 명',2:'두 명'},r?.winners||1),majority=checkbox('절반 넘게 받아야 당선',r?.rules.majority),abstain=checkbox('기권 칸 넣기',r?.rules.abstain??true)
 const past=rounds.filter(x=>x.status==='counted'&&x.position.includes('회장')&&!x.position.includes('부회장'))
 const won=new Set(past.flatMap(x=>x.candidates.filter(c=>x.result.winners.includes(c.id)).map(c=>c.name)))
 const lost=[...new Set(past.flatMap(x=>x.candidates.map(c=>c.name)))].filter(n=>!won.has(n))
 modal(r?'후보·규칙 고치기':'투표 추가',[field('무엇을 뽑나요?',pos),field('후보 이름',names),
  lost.length>0&&btn('회장 선거에서 떨어진 후보 불러오기',()=>{names.value=[...new Set([...parseNames(names.value),...lost])].join('\n')}),
  field('뽑는 인원',w),row(majority,abstain),p('후보가 한 명이면 찬성·반대 투표가 돼요.')],r?'저장':'추가',run(()=>{
   // 이름이 같으면 꾸며 둔 카드를 그대로 쓴다
   const known=[...(r?.candidates||[]),...past.flatMap(x=>x.candidates)]
   const data={position:pos.value.trim(),winners:+w.value,rules:{majority:majority.box.checked,abstain:abstain.box.checked},candidates:parseNames(names.value).map(n=>known.find(c=>c.name===n)||{name:n})}
   return r?T.updateRound(r.id,data):T.addRound(data)
  }))
}
function candidateTools(r){
 const cs=r.candidates
 return div('stack',row(btn('후보·규칙 고치기',()=>roundEditor(r)),cs.length>1&&btn('기호 추첨',show(()=>drawNumbers(r,dashboard)),'','star'),btn('후보 소개 띄우기',show(()=>posters(r,dashboard)),'','play'),
   btn('이 투표 지우기',()=>confirmDo('투표 지우기',r.position+' 투표와 후보를 지워요.',run(()=>T.removeRound(r.id))),'plain danger')),
  div('cards',cs.map(c=>div('mini',avatar(c),tag('기호 '+c.number),bold(c.name),btn('카드 꾸미기',()=>edit(c,run2(x=>T.updateRound(r.id,{candidates:cs.map(v=>v.id===c.id?x:v)}))))))),
  go('투표 시작',()=>confirmDo('투표 시작',r.position+' 투표를 시작하면 후보를 고칠 수 없어요.',run(()=>T.openRound(r.id))),'vote'))
}
const run2=fn=>async x=>{await fn(x);await dashboard()}
function resultBlock(r){
 const a=r.result
 return div('results',r.candidates.filter(c=>a.winners.includes(c.id)).map(c=>row(avatar(c),h('당선 · '+c.name))),!a.winners.length&&p('아직 당선자가 정해지지 않았어요.'),
  a.counts&&(isStudent||state.election.reveal==='all')&&div('names',Object.entries(a.counts).map(([id,n])=>tag(name(r,id)+' '+n+'표'))))
}
// 누가 투표했는지 (누구를 뽑았는지는 서버도 이어 볼 수 없음)
function voterTable(r){
 const done=new Set(r.votedEmails),list=state.voters,left=list.filter(v=>!done.has(v.email))
 const rows={all:list,left,done:list.filter(v=>done.has(v.email))}[filter]
 const chip=(k,t)=>{const b=btn(t,()=>{filter=k;box.replaceWith(voterTable(r))},filter===k?'active':'');b.setAttribute('aria-pressed',filter===k);return b}
 const named=list.some(v=>v.name)
 const box=div('voters',row(chip('all','전체 '+list.length),chip('left','아직 '+left.length),chip('done','투표함 '+done.size),
   btn('명단 저장',()=>save('투표명단_'+r.position+'.csv','\ufeff'+[['번호','이름','이메일','투표'],...list.map((v,i)=>[i+1,v.name,v.email,done.has(v.email)?'투표함':'아직'])].map(a=>a.map(x=>'"'+String(x).replace(/^([=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv'),'plain','book')),
  rows.length?div('voterScroll',el('table','',el('thead','',el('tr','',el('th','','번호'),named&&el('th','','이름'),el('th','','아이디(이메일)'),el('th','','투표'))),
   el('tbody','',rows.map(v=>el('tr',done.has(v.email)?'did':'',el('td','',list.indexOf(v)+1),named&&el('td','',v.name),el('td','',v.email),el('td','',done.has(v.email)?'✓ 투표함':'아직')))))):p(filter==='left'?'모두 투표했어요.':'아직 투표한 학생이 없어요.'))
 return box
}
function joinCard(){
 const url=new URL('index.html',location.href).href.replace('index.html',''),code=qr(url)
 const pic=div('qr')
 if(code)pic.append(new DOMParser().parseFromString(code.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').documentElement)
 return div('join',pic,div('',bold('학교 계정으로 로그인하면 바로 투표해요'),p(url.replace('https://',''))))
}
const showLive=r=>{view='live';live(r,dashboard,joinCard())}
function roundPane(r){
 const e=state.election,a=r.result
 const draft=r.status==='draft',open=r.status==='open',closed=r.status==='closed',counted=r.status==='counted'
 const unresolved=counted&&!r.resolved&&runoff(r).length>0
 const redo=()=>{const reason=input('예) 후보 이름을 잘못 적음');modal('무효로 하고 다시 투표',[p('지금까지 낸 표는 버리고 처음부터 다시 투표해요.'),field('까닭',reason)],'무효로 하기',run(()=>T.voidRound(r.id,reason.value)))}
 return panel(row(tag(statuses[r.status]),h(r.position),tag(r.candidates.length===1?'찬반 투표':r.winners+'명 · '+(r.rules.majority?'과반':'최다 득표'))),
  draft&&candidateTools(r),
  open&&div('stack',div('bigCount',r.voted+' / '+r.voters+'명 투표했어요'),row(go('전자칠판에 띄우기',()=>showLive(r),'play'),
   btn('투표 마감',()=>confirmDo('투표 마감',r.voted===r.voters?'모두 투표했어요. 마감할까요?':'아직 '+(r.voters-r.voted)+'명이 투표하지 않았어요. 마감하면 더 투표할 수 없어요.',run(()=>T.closeRound(r.id)))))),
  (closed||counted)&&row(go(counted?'개표 다시 보기':'개표 방송',show(()=>broadcast(r,e.reveal==='winner',dashboard)),'play'),tag(r.voted+' / '+r.voters+'명 투표')),
  counted&&resultBlock(r),
  unresolved&&!e.finished&&row(go(a.tie?'동점자 결선 투표 만들기':'상위 후보 결선 투표 만들기',run(()=>T.makeRunoff(r.id)),'plus'),a.tie&&btn('추첨으로 정하기',()=>confirmDo('추첨하기','한 번만 뽑고 결과를 기록해요.',show(()=>lot(r,dashboard))))),
  counted&&row(a.winners.length>0&&btn('당선 장면',show(()=>celebrate(r,dashboard)),'','star'),a.winners.length>0&&btn('당선증 인쇄',()=>awards(r,e.today,dashboard)),!unresolved&&!r.resolved&&a.winners.length<r.candidates.length&&btn('멋진 도전 카드',()=>awards(r,e.today,dashboard,true))),
  r.status==='void'&&p('무효 까닭 · '+r.voidReason),
  open&&voterTable(r),(closed||counted)&&el('details','',el('summary','','투표한 학생 보기'),voterTable(r)),
  !e.finished&&!r.resolved&&(open||closed||counted)&&btn('무효로 하고 다시 투표',redo,'plain danger'))
}
function teacherHome(){
 view='dash'
 const {election:e,rounds,voters}=state
 const current=rounds.find(x=>x.id===active)||rounds.find(r=>['open','closed'].includes(r.status))||rounds.find(r=>r.status==='draft')||rounds.at(-1)
 active=current?.id
 screen('',header(btn('선거 목록',home,'plain','back')),div('workspace',div('heading',div('',e.finished&&tag('마친 선거'),h(e.title))),
  !e.finished&&row(btn('투표할 학생 '+voters.length+'명',manageVoters),btn('설정',settings),btn('투표 추가',()=>roundEditor(),'','plus')),
  current?div('notebook',div('tabs',rounds.map(r=>btn(r.position+' · '+statuses[r.status],()=>{active=r.id;filter='all';teacherHome()},active===r.id?'active':''))),roundPane(current)):
   panel(div('empty',img(),div('',h('투표가 없어요'),p('"투표 추가"를 눌러 후보를 적어 주세요.')))),
  el('details','records',el('summary','','기록 · 선거 관리'),row(btn('결과 기록지 인쇄',show(()=>records(state,dashboard))),btn('결과 CSV 저장',()=>records(state,dashboard,true)),
   !e.finished&&btn('선거 마치기',()=>confirmDo('선거 마치기','더 이상 고칠 수 없고, 30일 뒤에 자동으로 지워져요. 그 전에 기록을 저장해 주세요.',run(()=>T.finish()))),
   btn('선거 지우기',()=>{const t=input(e.title);modal('되돌릴 수 없어요',[field('선거 이름을 똑같이 적어 주세요',t)],'완전히 지우기',async()=>{await T.deleteElection(t.value.trim());await home()})},'danger')),
   p(e.deleteOn?e.deleteOn+'에 자동으로 지워져요.':'선거를 마치면 30일 뒤에 자동으로 지워져요.'))))
}

/* ───────── 새로 고침 ───────── */
async function refresh(){
 if(refreshing||document.hidden||!['live','dash','wait'].includes(view)||$('dialog')||document.body.classList.contains('print'))return
 const before=state,was=view
 refreshing=true
 try{
  const fresh=await(isStudent?S:T).state()
  if(state!==before||view!==was||$('dialog')||document.body.classList.contains('print')||JSON.stringify(state)===JSON.stringify(fresh))return
  const top=scrollY,inner=$('.voterScroll')?.scrollTop||0,opened=[...document.querySelectorAll('details')].map(d=>d.open)
  state=fresh
  if(view==='wait'){const n=todo()[0];if(n)ballot(n.e,n.r);else statusPage();return}
  if(view==='live'){const r=state.rounds.find(r=>r.id===active);return r?.status==='open'?showLive(r):teacherHome()}
  teacherHome()
  document.querySelectorAll('details').forEach((d,i)=>d.open=!!opened[i])
  if($('.voterScroll'))$('.voterScroll').scrollTop=inner
  scrollTo(0,top)
 }catch(e){if(e.code!=='offline')fail(e)}
 finally{refreshing=false}
}

/* ───────── 설명서 ───────── */
function guide(teacher=location.hash==='#teacher'){
 const steps=teacher?[
  ['선거 만들기','선생님 계정으로 로그인하고 "새 선거 만들기"를 눌러요. 선거 이름, 투표할 학생의 학교 이메일, 회장·부회장 후보 이름을 적어요. 이메일은 한 줄에 한 명씩 넣고, 엑셀이나 구글 시트에서 그대로 복사해 붙여도 돼요.'],
  ['후보 준비','후보 이름과 뽑는 인원은 시작하기 전까지 고칠 수 있어요. 원하면 기호를 추첨하고, 후보 카드에 구호와 공약을 적어 전자칠판에 띄워요. 하지 않아도 투표할 수 있어요.'],
  ['투표 시작','"투표 시작"을 누르면 명단에 있는 학생이 로그인하자마자 투표용지를 받아요. "전자칠판에 띄우기"를 누르면 학생이 들어올 주소와 QR, 투표한 인원이 나와요.'],
  ['누가 투표했는지 보기','투표 화면 아래 표에 학생 아이디(이메일)와 투표 여부가 나와요. "아직"을 누르면 투표하지 않은 학생만 보여요. 비밀 투표라서 누가 누구를 뽑았는지는 선생님도 볼 수 없어요.'],
  ['한 사람 한 표','한 이메일로는 한 번만 투표할 수 있어요. 다른 기기로 다시 들어와도 투표용지가 나오지 않아요. 빠진 학생은 투표 중에도 "투표할 학생"에서 넣을 수 있어요. 이미 투표한 학생은 뺄 수 없어요.'],
  ['개표','"투표 마감"을 누르고 "개표 방송"을 열어요. 마지막에 "당선 발표"를 눌러야 결과가 정해져요. 동점이면 결선 투표나 추첨으로 정해요. 설정에서 득표수를 모두 보여 줄지 당선자만 보여 줄지 고를 수 있어요.'],
  ['마치기','당선증과 결과 기록지를 인쇄하고 "선거 마치기"를 눌러요. 30일 뒤에 자동으로 지워져요.']
 ]:[
  ['로그인','"학교 Google 계정으로 투표하기"를 누르고 내 학교 계정을 골라요. 코드나 비밀번호는 따로 없어요.'],
  ['투표','로그인하면 바로 투표용지가 나와요. 위에 적힌 이메일이 내 것인지 먼저 확인해요. 한 칸을 눌러 도장을 찍고 "투표지 넣기"를 눌러요.'],
  ['한 사람 한 표','넣은 표는 바꿀 수 없고, 한 사람이 한 번만 투표할 수 있어요. 선생님은 내가 투표했는지만 알 수 있고, 누구를 뽑았는지는 볼 수 없어요.'],
  ['기다리기','아직 시작하지 않았으면 화면을 그대로 두세요. 선생님이 시작하면 투표용지가 저절로 나와요.'],
  ['함께 쓰는 기기','투표를 마치면 "다른 계정으로"를 눌러 다음 친구가 자기 계정으로 들어가게 해 주세요.']]
 screen('',header(),div('wizard',panel(row(img(),h(title+' 사용법')),row(btn('학생용',()=>guide(false),teacher?'':'go'),btn('선생님용',()=>guide(true),teacher?'go':'')),steps.map(([k,t],i)=>div('',h((i+1)+'. '+k),p(t))),link('시작하기',teacher?'teacher.html':'index.html','arrow'))))
}

/* ───────── 시작 ───────── */
async function fail(e){
 if(e.code==='expired'){await signOut();return isStudent?studentCover():teacherCover()}
 if(['not_school','not_teacher'].includes(e.code)){
  view='blocked'
  return screen('centerScene',panel(img(),h(e.code==='not_school'?'학교 계정으로 로그인해 주세요':'선생님 계정이 아니에요'),account(await email()),!isStudent&&p('이 앱의 선생님 화면은 관리자로 등록된 계정만 쓸 수 있어요.'),link(isStudent?'선생님 화면으로':'학생 투표 화면으로',isStudent?'teacher.html':'index.html')))
 }
 if(!main.children.length)isStudent?studentCover():teacherCover()
 error(e,e.code==='offline'?start:null)
}
async function start(){
 if(page==='guide')return guide()
 try{
  if(!await loggedIn())return isStudent?studentCover():teacherCover()
  await(isStudent?studentPage():teacherPage())
 }catch(e){await fail(e)}
}
document.addEventListener('visibilitychange',refresh)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
let tick=0
// 학생 대기 화면은 10초, 선생님 화면은 5초마다
setInterval(()=>{if(++tick%2===0||!isStudent)refresh()},5000)
start()
