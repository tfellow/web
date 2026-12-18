import {ApiError,check,membersOK,random,shuffle,count,choices,runoff,lottery,moderate} from './engine.js'
const uid=()=>crypto.randomUUID(), token=(n=8)=>Array.from({length:n},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[random(32)]).join('')
const date=(days=0)=>new Date(Date.now()+32400000+days*86400000).toISOString().slice(0,10)
const phase=ok=>check(ok,'지금은 할 수 없어요. 진행 단계를 확인해 주세요.','wrong_phase')
const find=(list,id)=>{const x=list.find(x=>x.id===id);check(x,'찾을 수 없어요.','not_found');return x}
const enc=new TextEncoder()
async function derive(pin,salt){
 const raw=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode(salt),iterations:150000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function digest(pin,salt){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(salt+pin)))).join('.')
}
// Fixed-width strings prevent the size of a storage event identifying a
// short choice (yes/no/abstain). Only the decrypted in-memory lists are used.
function serialize(db){
 return JSON.stringify(db,(k,v)=>k==='boxes'?Object.fromEntries(Object.entries(v).map(([id,box])=>[id,box.map(c=>c.padEnd(36))])):v)
}
function deserialize(text){
 return JSON.parse(text,(k,v)=>k==='boxes'?Object.fromEntries(Object.entries(v).map(([id,box])=>[id,box.map(c=>c.trimEnd())])):v)
}
async function seal(db,key){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const bytes=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(serialize(db))))
 return {title:db.election?.title,iv:[...iv],data:btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''))}
}
async function unseal(item,key){
 try{
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(item.iv)},key,Uint8Array.from(atob(item.data),c=>c.charCodeAt(0)))
  return deserialize(new TextDecoder().decode(raw))
 }catch{check(false,'관리 PIN을 다시 확인해 주세요.','bad_password')}
}
function settings(s,local,online){
 if(online)check(['card','booth'].includes(s.entry))
 check(['school','card','both','booth'].includes(s.entry)&&['all','winner'].includes(s.reveal)&&[60,120,180].includes(s.speechSec))
 return {entry:local?'booth':s.entry,reveal:s.reveal,candidateEdit:!local&&!!s.candidateEdit,speechSec:s.speechSec}
}
function design({slogan='',pledges=[],avatar={},color=0}){
 check(typeof slogan==='string'&&slogan.length<=30&&Array.isArray(pledges)&&pledges.length<=3&&pledges.every(p=>typeof p==='string'&&p.length<=60))
 moderate([slogan,...pledges])
 const clean={}
 for(const k of ['skin','hair','dye','bang','face','item','back','shape'])clean[k]=Number.isInteger(avatar[k])?avatar[k]:0
 return {slogan,pledges,avatar:clean,color:Number.isInteger(color)?color:0}
}
function member({number,name,email},existing,online){
 let code
 do{code=token()}while(existing.some(m=>m.code===code))
 const m={id:uid(),number,name:name.trim(),code}
 if(!online)m.email=email?.trim().toLowerCase()||undefined
 return m
}
function displayName(d,m){
 return d.members.some(x=>x.id!==m.id&&x.name===m.name)?m.name+' ('+m.number+'번)':m.name
}
function validateRound(r){
 check(r.position?.trim()&&[1,2].includes(r.winners)&&r.candidates.length>=r.winners,'직책과 당선 인원에 맞게 후보를 골라 주세요.')
 check(!r.rules.majority||r.winners===1,'과반 규칙은 한 명을 뽑을 때 쓸 수 있어요.')
 check(new Set(r.candidates.map(c=>c.memberId)).size===r.candidates.length,'후보가 겹쳐요.')
}
function add(d,{position,winners,rules,candidateMemberIds},source=[]){
 const candidates=candidateMemberIds.map((id,i)=>{
  const m=find(d.members,id),old=source.find(c=>c.memberId===id)
  return {id:uid(),memberId:id,number:i+1,name:displayName(d,m),approved:true,...design(old||{avatar:{hair:i,dye:i,item:i+1,back:i},color:i})}
 })
 const r={id:uid(),position,winners,rules:{majority:!!rules.majority,abstain:!!rules.abstain},order:d.rounds.length+1,candidates,status:'draft',voters:d.members.length,voted:0,votedIds:[],boothOpen:0,result:null}
 validateRound(r)
 d.rounds.push(r)
 d.boxes[r.id]=[]
 return {roundId:r.id}
}
function publicRound(r){
 const {id,order,position,status,winners}=r
 return {id,order,position,status,winners,candidates:r.candidates.filter(c=>c.approved),kind:r.candidates.length===1?'approve':'choose',abstain:r.rules.abstain}
}
function cast(d,r,choice,memberId){
 phase(r.status==='open'&&!d.election.finished)
 check(!memberId||!r.votedIds.includes(memberId),'이미 투표했어요.','already_voted')
 check(r.voted<r.voters,'모두 투표했어요.','full')
 check(typeof choice==='string'&&choices(r).includes(choice))
 if(memberId){
  phase(r.entry!=='booth')
  r.votedIds.push(memberId)
  r.votedIds.sort()
 }else{
  phase(r.entry==='booth'&&r.boothOpen===1)
  r.boothOpen=0
  delete d.ticket
 }
 d.boxes[r.id]=shuffle([...d.boxes[r.id],choice])
 r.voted++
}
export function makeStore(local,deviceKey,online=false,snapshots=localStorage){
 const prefix=local?'box.':online?'ballot.online.':'vote.', key=prefix+'db'
 let admin,studentSession,permit,claim
 const session=()=>local?admin:JSON.parse(sessionStorage.getItem(prefix+'admin')||'null')
 const setAdmin=v=>{if(local)admin=v;else sessionStorage.setItem(prefix+'admin',JSON.stringify(v))}
 const setStudent=v=>{studentSession=v;sessionStorage.setItem(prefix+'student',JSON.stringify(v))}
 const who=()=>studentSession||JSON.parse(sessionStorage.getItem(prefix+'student')||'null')
 // Serialize read, validation and commit together, including across tabs.
 const tx=fn=>navigator.locks.request(key,async()=>{
  try{
   const raw=await snapshots.getItem(key)
   const secret=local?null:await deviceKey()
   const all=!raw?{}:local?JSON.parse(raw):await unseal(JSON.parse(raw),secret)
   let dirty=false
   if(!local)for(const [k,d] of Object.entries(all))if(d.election.deleteOn&&d.election.deleteOn<=date()){
    delete all[k];dirty=true
   }
   const result=await fn(all,()=>{dirty=true})
   if(dirty)await snapshots.setItem(key,JSON.stringify(local?all:await seal(all,secret)))
   return structuredClone(result)
  }catch(e){
   if(e instanceof ApiError)throw e
   throw new ApiError('offline','저장소를 열지 못했어요. 여유 공간과 브라우저 설정을 확인해 주세요.')
  }
 })
 const access=(role,write,fn)=>tx(async(all,save)=>{
  const s=role==='admin'?session():role==='student'?who():role==='issuer'?session()||(!local&&JSON.parse(sessionStorage.getItem(prefix+'issuer')||'null')):permit
  check(s&&Object.hasOwn(all,s.id),'다시 들어와 주세요.','expired')
  const d=local?await unseal(all[s.id],s.key):all[s.id]
  if((role==='admin'||role==='issuer')&&!local)check(d.secret===s.secret,'다시 로그인해 주세요.','expired')
  if(role==='booth')phase(d.ticket===s.ticket&&!!s.ticket)
  if(role==='student'){
   if(online)check(!s.email&&!!s.code)
   const m=find(d.members,s.memberId)
   check(s.email?m.email===s.email:m.code===s.code,'다시 들어와 주세요.','expired')
   phase((s.email?['school','both']:['card','both']).includes(d.election.settings.entry))
  }
  if(write)phase(!d.election.finished)
  const result=await fn(d,s)
  if(write){all[s.id]=local?await seal(d,s.key):d;save()}
  return result
 })
 const read=f=>access('admin',false,f),update=f=>access('admin',true,f)
 const round=(id,status,fn)=>update(d=>{const r=find(d.rounds,id);phase(r.status===status);return fn(d,r)})
 function locate(all,code,methods){
  const pair=Object.entries(all).find(([,d])=>d.election.code===code)
  check(pair,'선거 코드를 확인해 주세요.','bad_code')
  phase(methods.includes(pair[1].election.settings.entry))
  return pair
 }
 const byCard=(ec,code,login)=>tx(all=>{
  const [id,d]=locate(all,ec,['both','card'])
  const m=d.members.find(m=>m.code===code)
  check(m,'개인 코드를 확인해 주세요.','bad_code')
  if(login)setStudent({id,memberId:m.id,code})
  else return {name:m.name,title:d.election.title}
 })
 const create=({title,password,createKey,boothPin,members,settings:opts},backup)=>tx(async(all,save)=>{
  check(title?.trim()&&(local?/^\d{4,6}$/.test(password):password?.length>=8),local?'제목과 관리 PIN 4~6자리를 확인해 주세요.':'제목과 비밀번호 8자 이상을 확인해 주세요.')
  if(!local)check(createKey?.trim(),'개설 코드를 입력해 주세요.','bad_key')
  const pref=settings({entry:online?'card':'school',reveal:'all',candidateEdit:false,speechSec:120,...opts},local,online)
  if(!local&&pref.entry==='booth')check(/^\d{4}$/.test(boothPin),'투표소 PIN 4자리를 입력해 주세요.')
  const id=token(),code=token(6)
  check(!Object.hasOwn(all,id)&&(local||!Object.values(all).some(x=>x.election.code===code)))
  const d={election:{title,adminCode:id,code,settings:pref,finished:false,deleteOn:null},members:[],rounds:[],boxes:{},...(!online&&{pendingClaims:[]}),pendingEdits:[],secret:uid()}
  for(const m of members)d.members.push(member(m,d.members,online))
  membersOK(d.members,!online)
  if(backup){
   check(backup.format==='MY Ballot Box 1'&&Array.isArray(backup.rounds))
   for(const item of backup.rounds){
    check(['counted','void','draft'].includes(item.status)&&typeof item.position==='string'&&(!item.date||/^\d{4}-\d\d-\d\d$/.test(item.date)))
    const ids=item.candidates.map(c=>d.members[c.member].id)
    add(d,{...item,candidateMemberIds:ids},item.candidates.map((c,i)=>({...c,memberId:ids[i]})))
    const r=d.rounds.at(-1)
    if(item.status==='draft')continue
    r.status=item.status;r.voters=item.voters;r.voted=item.voted;r.runoff=!!item.runoff;r.date=item.date
    check(Number.isInteger(r.voted)&&r.voted>=0&&r.voted<=r.voters&&r.voters<=45)
    if(r.status==='void'){r.voidReason=item.voidReason;continue}
    const vs=choices(r).flatMap((k,i)=>{
     const n=item.totals[i];check(Number.isInteger(n)&&n>=0&&n<=45)
     return Array(n).fill(k)
    })
    check(vs.length===r.voted)
    r.result=count(r,vs)
    if(item.seed!=null)resolveTie(r,item.seed)
    r.resolved=!!item.resolved
    d.boxes[r.id]=shuffle(vs)
   }
   d.election.finished=!!backup.finished
  }
  let s={id}
  if(local){s.key=await derive(password,id);all[id]=await seal(d,s.key)}
  else{
   d.password=await digest(password,id);d.pin=boothPin?await digest(boothPin,id):null
   all[id]=d;s.secret=d.secret
  }
  save();setAdmin(s)
  return {adminCode:id}
 })
 function resolveTie(r,seed){
  const a=r.result
  phase(a.tie&&Number.isInteger(seed)&&!r.resolved)
  a.winners.push(...lottery(a.tie,r.winners-a.winners.length,seed))
  a.lotterySeed=seed;a.method='lottery';a.tie=null
 }
 const teacher={
  create:data=>create(data),
  login:(id,password)=>tx(async all=>{
   check(Object.hasOwn(all,id),'관리 코드를 확인해 주세요.','not_found')
   const k=prefix+'fail.'+id,fail=JSON.parse(localStorage.getItem(k)||'{}')
   if(fail.until>Date.now())throw Object.assign(new ApiError('locked','잠시 뒤 다시 시도해 주세요.'),{retryAt:fail.until})
   try{
    if(local){const key=await derive(password,id);await unseal(all[id],key);setAdmin({id,key})}
    else{check(all[id].password===await digest(password,id),'비밀번호를 확인해 주세요.','bad_password');setAdmin({id,secret:all[id].secret})}
    localStorage.removeItem(k)
   }catch(e){
    const n=(fail.n||0)+1
    localStorage.setItem(k,JSON.stringify({n,until:n%5?0:Date.now()+30000}));throw e
   }
  }),
  logout:async()=>{setAdmin(null);permit=null},
  hasSession:async()=>!!session(),
  myElections:()=>tx(all=>Object.entries(all).map(([adminCode,d])=>({adminCode,title:local?d.title:d.election.title}))),
  state:()=>read(({election,members,rounds,pendingEdits,pendingClaims})=>({election:{...election,today:date()},members,rounds,pendingEdits,...(!online&&{pendingClaims})})),
  updateElection:p=>update(async d=>{
   const e=d.election
   if(p.title!=null){check(p.title.trim());e.title=p.title}
   if(p.settings){
    const next=settings({...e.settings,...p.settings},local,online)
    if(next.entry!==e.settings.entry||next.reveal!==e.settings.reveal)phase(!d.rounds.some(r=>['open','closed'].includes(r.status)))
    e.settings=next
   }
   if(p.boothPin){check(/^\d{4}$/.test(p.boothPin));d.pin=await digest(p.boothPin,e.adminCode)}
   check(local||e.settings.entry!=='booth'||d.pin,'투표소 PIN을 정해 주세요.')
  }),
  addMembers:rows=>update(d=>{
   phase(!d.rounds.some(r=>r.status==='open'))
   for(const m of rows)d.members.push(member(m,d.members,online))
   membersOK(d.members,!online)
   for(const r of d.rounds)if(r.status==='draft')r.voters=d.members.length
  }),
  editMember:(id,p)=>update(d=>{
   phase(!d.rounds.some(r=>r.status==='open'))
   const m=find(d.members,id)
   for(const k of online?['number','name']:['number','name','email'])if(k in p)m[k]=k==='email'?p[k]?.trim().toLowerCase()||undefined:p[k]
   membersOK(d.members,!online)
   for(const r of d.rounds)if(r.status==='draft')for(const c of r.candidates)c.name=displayName(d,find(d.members,c.memberId))
  }),
  removeMember:id=>update(d=>{
   phase(d.rounds.every(r=>r.status==='draft'&&!r.candidates.some(c=>c.memberId===id)))
   d.members=d.members.filter(m=>m.id!==id);membersOK(d.members,!online)
   d.rounds.forEach(r=>r.voters=d.members.length)
  }),
  newCode:id=>update(d=>{const m=find(d.members,id);return {code:m.code=member(m,d.members,online).code}}),
  addRound:p=>update(d=>add(d,p)),
  updateRound:(id,p)=>round(id,'draft',(d,r)=>{
   for(const k of ['position','winners','rules'])if(p[k]!=null)r[k]=p[k]
   if(p.candidates){
    const old=r.candidates
    r.candidates=p.candidates.map((x,i)=>{
     if(!x.id){
      const m=find(d.members,x.memberId)
      return {id:uid(),memberId:m.id,name:displayName(d,m),number:i+1,approved:true,...design({avatar:{hair:i,dye:i,item:i+1,back:i},color:i})}
     }
     const c=find(old,x.id)
     return {...c,...design({...c,...x}),number:i+1}
    })
    d.pendingEdits=d.pendingEdits.filter(p=>!old.some(c=>c.id===p.candidateId)||r.candidates.some(c=>c.id===p.candidateId))
   }
   validateRound(r)
  }),
  copyLosers:(from,to)=>round(to,'draft',(d,r)=>{
   const prev=find(d.rounds,from);phase(prev.status==='counted'&&!prev.result.tie)
   const win=prev.candidates.filter(c=>prev.result.winners.includes(c.id)).map(c=>c.memberId)
   r.candidates=r.candidates.filter(c=>!win.includes(c.memberId))
   for(const c of prev.candidates)if(!win.includes(c.memberId)&&!r.candidates.some(x=>x.memberId===c.memberId))r.candidates.push({...c,id:uid()})
   r.candidates.forEach((c,i)=>c.number=i+1);validateRound(r)
  }),
  approveEdit:(id,ok)=>update(d=>{
   const p=d.pendingEdits.find(p=>p.candidateId===id);check(p)
   if(ok)Object.assign(find(d.rounds.filter(r=>r.status==='draft').flatMap(r=>r.candidates),id),design(p.draft))
   d.pendingEdits=d.pendingEdits.filter(p=>p.candidateId!==id)
  }),
  approveClaim:(id,ok)=>update(d=>{
   const p=d.pendingClaims.find(p=>p.memberId===id);check(p)
   if(ok){const m=find(d.members,id);phase(!m.email);m.email=p.email;membersOK(d.members,!online)}
   d.pendingClaims=d.pendingClaims.filter(x=>x.memberId!==id)
  }),
  openRound:id=>round(id,'draft',(d,r)=>{
   phase(!d.rounds.some(x=>['open','closed'].includes(x.status)))
   if(r.position.includes('부회장')){
    const won=d.rounds.filter(x=>x.position.includes('회장')&&!x.position.includes('부회장')&&x.result)
     .flatMap(x=>x.candidates.filter(c=>x.result.winners.includes(c.id)).map(c=>c.memberId))
    check(!r.candidates.some(c=>won.includes(c.memberId)),'규칙 수정에서 회장 당선자를 빼 주세요.')
   }
   validateRound(r);r.status='open';r.entry=d.election.settings.entry;r.voters=d.members.length
   d.pendingEdits=d.pendingEdits.filter(p=>!r.candidates.some(c=>c.id===p.candidateId))
  }),
  closeRound:id=>round(id,'open',(d,r)=>{r.status='closed';r.boothOpen=0;delete d.ticket}),
  boothNext:(id,pin)=>access('issuer',true,async(d,s)=>{
   const r=find(d.rounds,id)
   phase(r.entry==='booth'&&r.status==='open')
   check(r.voted<r.voters,'모두 투표했어요.','full')
   check(local?await unseal(JSON.parse(localStorage.getItem(key))[s.id],await derive(pin,s.id)):d.pin===await digest(pin,s.id),'PIN을 확인해 주세요.','bad_password')
   // Reopening after reload replaces the unused ticket. Only one ticket is valid.
   r.boothOpen=1;d.ticket=uid();permit={...s,ticket:d.ticket}
  }),
  ballots:id=>read(d=>{const r=find(d.rounds,id);phase(['closed','counted'].includes(r.status));return shuffle(d.boxes[id])}),
  finishCount:id=>round(id,'closed',(d,r)=>{
   r.status='counted';r.date=date()
   return r.result=count(r,d.boxes[id])
  }),
  makeRunoff:id=>round(id,'counted',(d,r)=>{
   const ids=runoff(r);phase(ids.length&&!r.resolved)
   const out=add(d,{position:r.position+' 결선',winners:r.winners-r.result.winners.length,rules:{...r.rules,majority:false},candidateMemberIds:ids.map(i=>find(r.candidates,i).memberId)},r.candidates)
   r.resolved=true;d.rounds.at(-1).runoff=true;return out
  }),
  lottery:id=>round(id,'counted',(d,r)=>{resolveTie(r,random(4294967296));return r.result}),
  voidRound:(id,reason)=>update(d=>{
   const r=find(d.rounds,id);phase(['open','closed','counted'].includes(r.status)&&!r.resolved)
   check(reason?.trim(),'무효 사유를 적어 주세요.')
   if(r.status==='open')delete d.ticket
   r.status='void';r.voidReason=reason;r.result=null;r.boothOpen=0
   return add(d,{...r,candidateMemberIds:r.candidates.map(c=>c.memberId)},r.candidates)
  }),
  finish:()=>update(d=>{
   phase(d.rounds.some(r=>r.status==='counted')&&d.rounds.every(r=>['counted','void'].includes(r.status)&&(!r.result?.tie||r.resolved)))
   d.election.finished=true;if(!local)d.election.deleteOn=date(30)
  }),
  deleteElection:title=>tx(async(all,save)=>{
   const s=session();check(s&&all[s.id])
   const d=local?await unseal(all[s.id],s.key):all[s.id]
   check((local||s.secret===d.secret)&&d.election.title===title,'선거 이름을 정확히 써 주세요.')
   delete all[s.id];save();setAdmin(null)
  })
 }
 if(!local)teacher.lockBooth=async()=>{
  if(session())sessionStorage.setItem(prefix+'issuer',JSON.stringify(session()))
  setAdmin(null)
 }
 if(local){
  teacher.lockBooth=async()=>{setAdmin(null)}
  teacher.backup=()=>read(d=>{
   phase(!d.rounds.some(r=>['open','closed'].includes(r.status)))
   return {format:'MY Ballot Box 1',title:d.election.title,settings:d.election.settings,finished:d.election.finished,
    members:d.members.map(({number,name})=>({number,name})),
    rounds:d.rounds.map(r=>({position:r.position,winners:r.winners,rules:r.rules,status:r.status,voters:r.voters,voted:r.voted,voidReason:r.voidReason,date:r.date,runoff:r.runoff,resolved:r.resolved,seed:r.result?.lotterySeed,
     candidates:r.candidates.map(c=>({...design(c),member:d.members.findIndex(m=>m.id===c.memberId)})),
     totals:r.result?choices(r).map(k=>r.result.counts[k]):undefined}))}
  })
  teacher.restore=async(data,password)=>create({...data,password},data)
 }
 const booth={
  ballot:id=>access('booth',false,d=>{const r=find(d.rounds,id);phase(r.status==='open'&&r.boothOpen);return publicRound(r)}),
  vote:(id,choice)=>access('booth',true,d=>cast(d,find(d.rounds,id),choice))
 }
 const student={
  check:(e,c)=>byCard(e,c,false),enter:(e,c)=>byCard(e,c,true),
  enterSchool:(ec,email=prompt('모의 Google 로그인 · 내 이메일을 입력해 주세요.')?.trim().toLowerCase())=>tx(all=>{
   check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),'이메일을 확인해 주세요.')
   const [id,d]=locate(all,ec,['school','both'])
   const m=d.members.find(m=>m.email===email)
   if(m){setStudent({id,memberId:m.id,email});claim=null;return}
   claim={id,email}
   return {needClaim:true,roster:d.members.filter(m=>!m.email).map(({id,name,number})=>({id,name,number}))}
  }),
  claim:memberId=>tx((all,save)=>{
   check(claim);const {id,email}=claim,d=all[id]
   check(!find(d.members,memberId).email&&!d.pendingClaims.some(x=>x.memberId===memberId||x.email===email),'이미 확인 중이에요.')
   d.pendingClaims.push({memberId,email});save()
  }),
  logout:async()=>{setStudent(null);claim=null},
  hasSession:async()=>!!who(),
  state:()=>access('student',false,(d,s)=>{
   const {title,settings,finished}=d.election,{id,name,number}=find(d.members,s.memberId)
   const c=d.rounds.filter(r=>r.status==='draft').flatMap(r=>r.candidates).find(c=>c.memberId===id)
   return {election:{title,settings,finished,today:date()},me:{id,name,number,isCandidate:!!c,myCandidateId:c?.id||null},
    rounds:d.rounds.filter(r=>!finished||r.status==='counted').map(r=>({...publicRound(r),iVoted:r.votedIds.includes(id),
     result:r.status!=='counted'?null:settings.reveal==='winner'?{winners:r.result.winners}:r.result}))}
  }),
  vote:(id,choice)=>access('student',true,(d,s)=>cast(d,find(d.rounds,id),choice,s.memberId)),
  saveCandidate:p=>access('student',true,(d,s)=>{
   phase(d.election.settings.candidateEdit)
   const c=d.rounds.filter(r=>r.status==='draft').flatMap(r=>r.candidates).find(c=>c.memberId===s.memberId&&(!p.id||p.id===c.id))
   check(c)
   d.pendingEdits=d.pendingEdits.filter(x=>x.candidateId!==c.id)
   d.pendingEdits.push({candidateId:c.id,draft:design(p)})
  })
 }
 if(online){
  const unavailable=async()=>{throw new ApiError('bad_input','코드 카드로 들어와 주세요.')}
  student.enterSchool=student.claim=teacher.approveClaim=unavailable
 }
 return {teacher,student,booth}
}
