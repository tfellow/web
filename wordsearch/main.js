import * as api from './js/api.js'
import {boot,home,start,main,$,options,esc,day,fox,brand} from './core/app.js'
document.addEventListener('click',async e=>{if(e.target.id!=='exit')return;e.target.disabled=true;await api.signOut().catch(()=>{});history.replaceState(null,'','#/');location.reload()})
async function load(){
 const me=await api.getUser()
 if(!me){
 $('header').innerHTML=brand+'<nav><a href="guide.html" target="_blank">도움말</a></nav>'
 main.innerHTML=`<section class="cover launch"><div><small>✦　낱말 찾기</small><h1>MY Word Search</h1><p>영어 풀이를 읽고 숨은 단어를 찾아요.<br>학교 구글 계정으로 로그인해 주세요.</p><button class="btn lift" id="enter">로그인</button></div>${fox()}</section>`
 $('#enter').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='로그인하고 있어요…';try{await api.signIn();await load()}catch{b.disabled=false;b.textContent='다시 로그인'}}
 return
 }
 const all=await api.loadBooks(),settings=await api.getSettings(),books=all.filter(x=>me.isAdmin||!settings.offBooks.includes(x.id))
 const a=settings.assign,assigned=a&&books.some(b=>b.id===a.bookId)
 const source=`<div class="row"><label>단어장<select id="book">${options(books.map(b=>[b.id,b.title]))}</select></label><label>단원<select id="lesson"></select></label></div>`
 function lessons(){
 const b=books.find(b=>b.id===$('#book').value)
 $('#lesson').innerHTML='<option value="">전체 단원</option>'+options((b?.lessons||[]).map(x=>[x.n,x.n+'단원 · '+x.count+'개']))
 }
 async function pool(bookId=$('#book').value,ls=$('#lesson').value?[+$('#lesson').value]:[]){
 if(!books.some(x=>x.id===bookId))throw Error('사용 가능한 단어장이 없어요.')
 const words=(await api.loadWords(bookId)).filter(x=>!ls.length||ls.includes(x.lesson))
 return {bookId,lessons:ls,words,title:books.find(b=>b.id===bookId).title+' · '+(ls.length?ls.join(', ')+'단원':'전체 단원')}
 }
 boot({user:me.email,hidden:id=>!books.some(b=>b.id===id),empty:!books.length,source,nav:`<a href="#/rank">주간 순위</a>${me.isAdmin?'<a href="#/teacher">교사</a>':''}<button data-mvtheme>테마</button><button id="exit">로그아웃</button>`,
 assignment:assigned?`<div class="card">선생님이 낸 과제　${esc(a.title)}　${esc(a.until)} <button id="task">과제 시작</button></div>`:'',
 init(){
 if(!books.length){$('.setup').innerHTML='<p>지금은 공개된 단어장이 없어요. 선생님께 알려 주세요.</p>';return false}
 lessons();$('#book').onchange=lessons
 if(assigned)$('#task').onclick=()=>start('',()=>pool(a.bookId,a.lessons||[]))
 },
 quick:()=>pool(books[0].id,[]),pool,history:api.mySessions,save:api.saveSession,review:async s=>(await pool(s.bookId,s.lessons)).words,
 page(r){
 if(r==='rank'){
 main.innerHTML='<h1>주간 순위</h1><section class="card" id="rank">순위를 불러오고 있어요…</section>'
 const el=$('#rank')
 api.leaderboard().then(rows=>el.innerHTML=rows.filter(x=>!x.isAdmin&&!(me.isAdmin&&x.me)).map(x=>`<article>${x.rank}위　${esc(x.nick)} ${x.me?'(나)':''}　<strong>${x.score}점</strong></article>`).join('')||'이번 주에는 아직 기록이 없어요.').catch(()=>el.textContent='순위를 불러오지 못했어요.')
 return true
 }
 if(r==='teacher'&&me.isAdmin){teacher();return true}
 }})
 function teacher(){
 main.innerHTML=`<div class="review"><h1>수업 관리</h1><a class="btn" href="#/paper">학습지 만들기 →</a></div><section class="card"><details><summary>과제 내기와 단어장 관리</summary>${source}
 <div class="row"><label>과제 이름<input id="title" maxlength="60"></label><label>마감일<input id="until" type="date"></label></div>
 <button id="assign" class="btn primary">과제 내기</button> <button id="clear">과제 해제</button>
 <details><summary>학생에게 공개할 단어장 선택</summary>${all.map(b=>`<label><input type="checkbox" value="${b.id}" ${settings.offBooks.includes(b.id)?'':'checked'}>${esc(b.title)}</label>`).join('')}<button id="apply">단어장 저장</button></details></details><div id="current"></div></section>
 <section class="card"><h2>학습 현황</h2><div class="row filters"><label>시작일<input type="date" id="from"></label><label>종료일<input type="date" id="to"></label><label>학년<select id="grade"></select></label><label>반<select id="room"></select></label></div><button id="csv" disabled>CSV 저장</button><div id="stats">통계를 불러오고 있어요…</div></section>`
 lessons();$('#book').onchange=lessons
 $('#current').textContent=a?'현재 과제 · '+a.title+' · '+(a.lessons?.length?a.lessons.join(', ')+'단원':'전체 단원')+' · '+(a.until||'마감일 없음'):'지금은 과제가 없어요.'
 let writing=false
 async function patch(p){
 if(writing)return
 writing=true
 const buttons=['#assign','#clear','#apply'].map($)
 buttons.forEach(b=>b.disabled=true)
 try{await api.saveSettings(p);await load()}catch(e){alert(e.message)}
 finally{writing=false;buttons.forEach(b=>b.disabled=false)}
 }
 $('#assign').onclick=()=>{
 const bookId=$('#book').value
 if(settings.offBooks.includes(bookId))return alert('먼저 단어장을 켜 주세요.')
 patch({assign:{bookId,lessons:$('#lesson').value?[+$('#lesson').value]:[],title:$('#title').value.trim()||$('#book').selectedOptions[0].text,until:$('#until').value}})
 }
 $('#clear').onclick=()=>patch({assign:null})
 $('#apply').onclick=()=>{
 const offBooks=[...main.querySelectorAll('input[type=checkbox]:not(:checked)')].map(x=>x.value)
 if(a&&offBooks.includes(a.bookId))return alert('현재 과제의 단어장이에요. 과제를 먼저 해제해 주세요.')
 patch({offBooks})
 }
 const stats=$('#stats')
 let version=0
 async function render(){
 const v=++version
 $('#csv').disabled=true
 if($('#to').value&&$('#from').value>$('#to').value){stats.textContent='종료일을 시작일과 같거나 늦게 정해 주세요.';return}
 stats.textContent='통계를 불러오고 있어요…'
 const from=$('#from').value,to=$('#to').value
 // The mock API filters ISO dates in UTC. Include the preceding UTC day for KST.
 const since=from?new Date(Date.parse(from+'T00:00:00+09:00')).toISOString().slice(0,10):''
 const dateOf=x=>new Date(Date.parse(x.at)+32400000).toISOString().slice(0,10)
 let data
 try{data=await api.teacher.stats({from:since,to})}
 catch(e){if(v!==version||!stats.isConnected)return;throw e}
 const {students}=data
 const sessions=data.sessions.filter(x=>(!from||dateOf(x)>=from)&&(!to||dateOf(x)<=to))
 if(v!==version||!stats.isConnected)return
 for(const [id,k] of [['#grade','grade'],['#room','classNo']]){
 const el=$(id),old=el.value
 el.innerHTML='<option value="">전체</option>'+options([...new Set(students.map(s=>s[k]))].sort((a,b)=>a-b).map(n=>[n,n]));el.value=old
 }
 const rows=[['학년','반','번호','이름','판 수','정답률','마지막 날']],miss=new Map()
 let plays=0,participants=0,total=0
 for(const s of students.sort((a,b)=>a.grade-b.grade||a.classNo-b.classNo||a.studentNo-b.studentNo)){
 if($('#grade').value&&s.grade!=$('#grade').value||$('#room').value&&s.classNo!=$('#room').value)continue
 const games=sessions.filter(x=>x.email===s.email),items=games.flatMap(x=>x.items)
 plays+=games.length;participants+=Number(games.length>0);total+=items.length
 for(const x of items)if(!x.ok)miss.set(x.w,(miss.get(x.w)||0)+1)
 rows.push([s.grade,s.classNo,s.studentNo,s.name,games.length,items.length?Math.round(items.filter(x=>x.ok).length*100/items.length)+'%':'–',games.map(dateOf).sort().at(-1)||'–'])
 }
 const wrong=[...miss].sort((a,b)=>b[1]-a[1])
 const misses=wrong.reduce((sum,[,n])=>sum+n,0)
 stats.innerHTML=`<p class="summaryLine">참여 ${participants} / ${rows.length-1}명　·　${plays}판　·　정답률 ${total?Math.round(100*(total-misses)/total)+'%':'–'}</p><h3>많이 틀린 단어</h3>${wrong.slice(0,10).map(([w,n],i)=>'<span class="rankWord">'+(i+1)+'. '+esc(w)+' <b>'+n+'회</b></span>').join('　')||'오답이 없어요.'}<h3>학생별 기록</h3><div class="scroll"><table>${rows.map(r=>'<tr>'+r.map(x=>r===rows[0]?'<th>'+esc(x)+'</th>':'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')}</table></div>`
 $('#csv').disabled=false
 $('#csv').onclick=()=>{
 const csv=[...rows,[],['단어','오답 수'],...wrong].map(r=>r.map(x=>'"'+String(x).replace(/^(?:[\t\r\n]|\s*[=+@-])/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));link.download='WordSearch-'+day()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 }
 const refresh=()=>render().catch(()=>stats.textContent='통계를 불러오지 못했어요. 다시 시도해 주세요.')
 $('.filters').onchange=refresh;refresh()
 }
}
load().catch(()=>main.textContent='자료를 읽지 못했어요. 새로 고쳐 주세요.')
