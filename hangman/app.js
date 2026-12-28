import * as api from './js/api.js'
import {disconnect,init,view,btn,on,esc,options,$,toast,error} from './core/ui.js'
import {day} from './core/engine.js'
import {sky} from './core/sky.js'
let user,books,config
const enabled=id=>!config.offBooks.includes(id)
const bookSelect=(list,id)=>`<select id="book" aria-label="단어장">${options(list.map(b=>[b.id,b.title]),id)}</select>`
function lessons(list,chosen=[]){
 const update=()=>$('#lesson').innerHTML=options([['','전체 단원'],...(list.find(b=>b.id===$('#book').value)?.lessons||[]).map(l=>[l.n,l.n+'단원'])],chosen[0])
 update();on('book',()=>{chosen=[];update()},'change')
}
const selected=()=>$('#lesson').value?[+$('#lesson').value]:[]
async function start(){
 user=await api.getUser()
 if(!user)return signedOut()
 ;[books,config]=await Promise.all([api.loadBooks(),api.getSettings()])
 const list=books.filter(b=>user.isAdmin||enabled(b.id))
 const task=config.assign&&enabled(config.assign.bookId)?config.assign:null
 await init({
 key:'member:'+user.email,
 nav:(user.isAdmin?'<a href="#/teacher">교사 화면</a>':'')+btn('exit','로그아웃'),
 bindNav(){on('exit',async()=>{await api.signOut();signedOut()})},
 route:async p=>{if(p==='teacher'&&user.isAdmin){await teacherPage();return true}},
 assignment:task?`<div class="banner"><div><b>선생님이 낸 과제</b> · ${esc(task.title)} ${esc(task.until)}</div>${btn('assign','과제 시작','primary')}</div>`:'',
 notice:list.length?'':'<p>열린 단어장이 없어요. 선생님께 알려 주세요.</p>',
 source:list.length?`<div class="row">${bookSelect(list)}<select aria-label="단원" id="lesson"></select></div>`:'<p>열린 단어장이 없어요. 선생님께 알려 주세요.</p>',
 bind(){if(list.length)lessons(list)},
 allowed:g=>user.isAdmin||g.words.every(x=>enabled(x.id.split(':')[0])),
 async pool(assigned){
 const bookId=assigned?task.bookId:$('#book')?.value,ls=assigned?task.lessons:$('#lesson')?selected():[]
 if(!bookId)return {pool:[]}
 return {bookId,lessons:ls,pool:(await api.loadWords(bookId)).filter(x=>!ls.length||ls.includes(x.lesson))}
 },
 saved:user.isAdmin?'교사 연습은 기록에 남지 않아요.':'기록을 저장했어요.',
 sessions:()=>user.isAdmin?[]:api.mySessions(),
 save:s=>user.isAdmin?Promise.resolve():api.saveSession(s),
 async records(){
 const [sessions,m,rank]=await Promise.all([api.mySessions(),api.myWords(),user.isAdmin?null:api.leaderboard()])
 const wrong=(await Promise.all(list.map(b=>api.loadWords(b.id)))).flat().filter(x=>m[x.id]?.last==='miss')
 for(const [id,t] of Object.entries(m))if(id.startsWith('direct:')&&t.last==='miss')wrong.push({id,w:t.w,ko:'',en:''})
 return {sessions,wrong,rank}
 }
 })
}
function signedOut(){
 disconnect()
 $('main').onchange=null
 $('main').innerHTML=`<header><a href="#/" class="brand"><img src="assets/myeverse/logo.svg" width="30" alt="MYeVerse"> <b class="brand-title">MY Hangman</b></a><nav><a target="_blank" href="guide.html">놀이 방법</a></nav></header>
 <section class="home card"><div class="landscape">${sky()}</div><div class="hero"><small>MY Hangman</small><h1>낱말 구조대</h1><p>열기구가 물에 닿기 전에<br>단어를 맞혀 고양이 나비를 구해요!</p>${btn('enter','로그인','primary')}<p>학교 구글 계정으로 로그인해 주세요.</p></div></section>`
 on('enter',async()=>{await api.signIn();await start()})
}
start().catch(error)
async function teacherPage(){
 const task=config.assign
 view(`<h1>교사 화면</h1><section class="card pad"><div class="row filters">
 <label>시작일 <input type="date" id="from" value="${day(Date.now()-6*86400000)}"></label>
 <label>종료일 <input type="date" id="to" value="${day()}"></label>
 <select id="grade" aria-label="학년"></select><select id="group" aria-label="반"></select>${btn('csv','CSV 저장')}</div>
 <div class="row filters"><label><input type="checkbox" id="absent"> 아직 안 한 학생만 보기</label><span id="metrics"></span></div>
 <div id="report">기록을 불러오고 있어요…</div></section>
 <section class="card pad"><h2>과제 내기</h2><p>${task?'현재 과제 · '+esc(task.title)+' · '+esc(books.find(b=>b.id===task.bookId)?.title)+(task.lessons.length?' '+task.lessons.join(', ')+'단원':' 전체 단원')+(task.until?' · '+esc(task.until)+'까지':''):'등록된 과제가 없어요.'}</p><div class="row filters">${bookSelect(books,task?.bookId)}<select id="lesson" aria-label="단원"></select>
 <input id="title" aria-label="과제 이름" maxlength="50" placeholder="과제 이름" value="${esc(task?.title)}"><label>마감일 <input type="date" id="until" value="${esc(task?.until)}"></label></div>
 <div class="row">${btn('give','과제 내기','primary')}${btn('clear','과제 해제')}</div>
 <h2 class="booksTitle">학생에게 보일 단어장</h2><div class="checks">${books.map(b=>`<label><input type="checkbox" value="${esc(b.id)}" ${enabled(b.id)?'checked':''}> ${esc(b.title)}</label>`).join('')}</div>${btn('apply','단어장 설정 저장')}</section>`)
 lessons(books,task?.lessons)
 async function patch(p){
 await api.saveSettings(p);Object.assign(config,p);toast('설정을 저장했어요.')
 if(location.hash==='#/teacher')await start()
 }
 on('give',()=>{
 const bookId=$('#book').value
 if($('#until').value&&$('#until').value<day())return toast('마감일은 오늘 이후로 골라 주세요.')
 if(!enabled(bookId))return toast('먼저 이 단어장을 켜 주세요.')
 return patch({assign:{bookId,title:$('#title').value.trim()||'오늘의 구조 임무',lessons:selected(),until:$('#until').value}})
 })
 on('clear',()=>patch({assign:null}))
 on('apply',()=>{
 const offBooks=[...document.querySelectorAll('.checks input:not(:checked)')].map(el=>el.value)
 if(task&&offBooks.includes(task.bookId))return toast('과제에 쓰는 단어장이에요. 먼저 과제를 해제해 주세요.')
 return patch({offBooks})
 })
 let data,rows,miss,token=0
 const report=$('#report')
 async function load(){
 const seq=++token
 data=null
 $('#csv').disabled=true
 $('#metrics').textContent=''
 report.textContent='기록을 불러오고 있어요…'
 const from=$('#from').value,to=$('#to').value
 if(from&&to&&from>to){report.textContent='종료일은 시작일과 같거나 더 늦어야 해요.';return}
 let d
 try{
 // 모의 API는 UTC 날짜로 잘라 조회하므로 한국 시간 첫날의 전날도 요청해요.
 d=await api.teacher.stats({from:from?day(Date.parse(from)-86400000):'',to})
 d.sessions=d.sessions.filter(t=>{
 const date=day(Date.parse(t.at))
 return (!from||date>=from)&&(!to||date<=to)
 })
 }
 catch{
 if(report.isConnected&&seq===token){
 report.innerHTML='기록을 불러오지 못했어요.'+btn('reloadReport','다시 불러오기')
 on('reloadReport',load)
 }
 return
 }
 if(!report.isConnected||seq!==token)return
 data=d
 for(const [k,f,label] of [['grade','grade','학년'],['group','classNo','반']]){
 const sel=$('#'+k)
 sel.innerHTML=options([['','전체 '+label],...[...new Set(d.students.map(s=>s[f]))].sort((a,b)=>a-b).map(v=>[v,v+label])],sel.value)
 }
 render();$('#csv').disabled=false
 }
 function render(){
 if(!data)return
 const counts=new Map()
 let total=0,played=0,answers=0,correct=0
 rows=[['학년','반','번호','이름','판 수','정답률','마지막 날']]
 for(const s of data.students){
 if($('#grade').value&&s.grade!=$('#grade').value||$('#group').value&&s.classNo!=$('#group').value)continue
 const plays=data.sessions.filter(t=>t.email===s.email)
 let n=0,ok=0,last=''
 for(const t of plays){
 n+=t.total;ok+=t.ok;if(t.at>last)last=t.at
 for(const i of t.items)if(!i.ok)counts.set(i.w,(counts.get(i.w)||0)+1)
 }
 total++;answers+=n;correct+=ok
 if(plays.length){played++;if($('#absent').checked)continue}
 rows.push([s.grade,s.classNo,s.studentNo,s.name,plays.length,n?Math.round(ok/n*100)+'%':'—',last?day(Date.parse(last)):'—'])
 }
 $('#metrics').textContent='참여 '+played+' / '+total+'명 · 미참여 '+(total-played)+'명 · 전체 정답률 '+(answers?Math.round(correct*100/answers)+'%':'—')
 rows.push(...rows.splice(1).sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]))
 miss=[...counts].sort((a,b)=>b[1]-a[1])
 report.innerHTML=`<div><h3>학생별 기록 · ${rows.length-1}명</h3><div class="table" tabindex="0"><table>${rows.map((row,i)=>(i&&!row[4]?'<tr class="inactive">':'<tr>')+row.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+x+'</th>').join('')+'</tr>').join('')}</table></div></div>
 <div><h3>많이 틀린 단어 · ${miss.length}개</h3><p>선택한 학년·반 전체 기준이에요.</p><div class="mistakes" tabindex="0"><ol>${miss.map(([w,n])=>`<li>${esc(w)} · ${n}회</li>`).join('')||'오답이 없어요.'}</ol></div></div>`
 }
 for(const k of ['from','to'])on(k,load,'change')
 for(const k of ['grade','group','absent'])on(k,render,'change')
 on('csv',()=>{
 const csv=[['기간',$('#from').value,$('#to').value,'학년',$('#grade').value||'전체','반',$('#group').value||'전체'],[$('#metrics').textContent,$('#absent').checked?'미참여 학생만':'전체 학생'],...rows,[],['단어','학년·반 전체 오답 수'],...miss].map(row=>row.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));link.download='낱말구조대-'+day()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 })
 await load()
}
