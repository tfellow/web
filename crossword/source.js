import * as api from './js/api.js'
import {$,main,esc,btn,options,tell,day,illustration} from './core/ui.js'
let books,settings,visible,rows
function selectors(list){
 return '<div class="row books-range"><select id="book" aria-label="단어장">'+options(list)+'</select><select id="lesson" aria-label="단원"></select></div>'
}
function bind(){
 if(!$('#book'))return
 const refresh=()=>$('#lesson').innerHTML=options(books.find(t=>t.id===$('#book').value)?.lessons.map(t=>({id:t.n,title:t.n+'단원 · '+t.count+'개'}))||[],'전체 단원')
 $('#book').onchange=refresh;refresh()
}
const range=()=>({bookId:$('#book').value,lessons:$('#lesson').value?[+$('#lesson').value]:[]})
async function poolFor({bookId,lessons}){
 if(!bookId||!visible.some(t=>t.id===bookId))return tell('사용할 수 있는 단어장이 없어요.')
 const words=await api.loadWords(bookId)
 return {pool:words.filter(t=>!lessons.length||lessons.includes(t.lesson)),bookId,lessons}
}
export async function init(boot){
 const me=await api.getUser()
 if(!me){
 $('nav').innerHTML='<a href="guide.html" target="_blank">설명서</a>';main.innerHTML=`<section class="front"><div class="edition"><b>MYeVerse　 /　 영어 낱말 신문</b><time>${day().replaceAll('-',' . ')}</time></div>
 <div class="lead"><div><h1>MY Crossword</h1><p>한 단어를 풀면, 다음 단어의 힌트가 돼요.</p><small>학교 구글 계정으로 로그인해 주세요.</small><div class="row"><button class="btn jump" id="enter">로그인</button></div></div>${illustration()}</div></section>`
 $('#enter').onclick=async e=>{
 const button=e.currentTarget
 button.disabled=true
 try{await api.signIn();await boot()}catch{button.disabled=false;tell('로그인하지 못했어요. 다시 시도해 주세요.')}
 };return
 }
 ;[books,settings]=await Promise.all([api.loadBooks(),api.getSettings()])
 const update=()=>visible=books.filter(t=>me.isAdmin||!settings.offBooks.includes(t.id))
 update()
 return {user:me.email,links:(me.isAdmin?'<a href="#/teacher">교사</a>':'')+'<button class="btn" data-mvtheme>테마</button>',
 extra:'<a href="#/rank">주간 순위 ↗</a>'+btn('exit','로그아웃'),
 task(){
 const a=settings.assign
 return a&&visible.some(t=>t.id===a.bookId)?'<section class="card"><b>선생님이 낸 과제</b>　'+esc(a.title)+'　'+esc(a.until||'')+' '+btn('assignment','과제 풀기','primary')+'</section>':''
 },
 selector:()=>visible.length?selectors(visible):'<p>열린 단어장이 없어요. 선생님께 알려 주세요.</p>',bind,records:api.mySessions,
 save:s=>me.isAdmin?Promise.resolve():api.saveSession(s),
 pool:mode=>poolFor(mode==='daily'?{bookId:books.find(b=>!settings.offBooks.includes(b.id))?.id,lessons:[]}:visible.length?range():{}),
 async wrong(){
 const misses=await api.myWords()
 const pool=(await Promise.all(visible.map(t=>api.loadWords(t.id)))).flat()
 return {pool,priority:pool.filter(t=>misses[t.id]?.last==='miss').map(t=>t.id),bookId:'review'}
 },
 async route(path){
 if(path==='rank'){
 main.innerHTML='이번 주 순위를 불러오고 있어요…'
 const ranks=await api.leaderboard()
 if(location.hash!=='#/rank')return true
 main.innerHTML='<h2>주간 순위</h2>'+ranks.map(t=>'<article><b>'+t.rank+'위　'+esc(t.nick)+'</b>'+t.score+'점</article>').join('')+btn('home','처음으로')
 return true
 }
 if(path==='teacher'&&me.isAdmin){await teacher();return true}
 return false
 },
 async action(id,start,go){
 if(id==='exit'){await api.signOut();window.onhashchange=null;history.replaceState(null,'','#/');return init(boot)}
 if(id==='assignment'){const path=location.hash,data=await poolFor(settings.assign);if(data&&location.hash===path)return start('assignment',{...data,level:+$('input[name=level]:checked').value,clue:$('input[name=clue]:checked').value})}
 if(!me.isAdmin)return
 if(id==='csv'){
 const csv=rows.map(row=>row.map(s=>'"'+String(s).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));a.download='crossword-'+$('#from').value+'_'+$('#to').value+'_'+($('#grade').value||'전체')+'학년_'+($('#room').value||'전체')+'반.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return
 }
 if(id==='apply'){
 const offBooks=Array.from(document.querySelectorAll('.books input:not(:checked)'),b=>b.value)
 const assign=$('#assign').checked?{...range(),title:$('#title').value.trim()||$('#book').selectedOptions[0].text,until:$('#until').value}:null
 if(assign&&offBooks.includes(assign.bookId))return tell('과제에 사용할 단어장을 켜 주세요.')
 await api.saveSettings({assign,offBooks});settings=await api.getSettings();update();tell('설정을 저장했어요.')
 }
 }}
}
async function teacher(){
 const a=settings.assign
 main.innerHTML=`<h2>학생별 학습 현황</h2><div class="row"><label>시작일 <input type="date" id="from" value="${day(Date.now()-6*86400000)}"></label><label>종료일 <input type="date" id="to" value="${day()}"></label><select id="grade" aria-label="학년"><option value="">전체 학년</option></select><select id="room" aria-label="반"><option value="">전체 반</option></select>${btn('csv','CSV 저장')}</div>
 <div id="summary" role="status"></div><div class="columns"><div id="stats">기록을 모으고 있어요…</div><section class="card"><h3>많이 틀린 단어</h3><ol id="miss"></ol>
 <details class="assign" ${a?'open':''}><summary>과제 내기 · 단어장 설정</summary><label><input type="checkbox" id="assign" ${a?'checked':''}> 과제 표시</label>
 ${selectors(books)}<div class="assignment"><label>과제 제목<input id="title" placeholder="과제 제목" maxlength="80" value="${esc(a?.title)}"></label><label>마감일 <input id="until" type="date" value="${esc(a?.until)}"></label></div>
 <h3>사용할 단어장</h3><div class="books">${books.map(b=>'<label><input type="checkbox" value="'+esc(b.id)+'" '+(settings.offBooks.includes(b.id)?'':'checked')+'>'+esc(b.title)+'</label>').join('')}</div>${btn('apply','과제와 단어장 저장','primary')}</details></section></div>`
 if(a)$('#book').value=a.bookId
 bind();if(a)$('#lesson').value=a.lessons[0]||''
 let version=0
 async function stats(){
 const current=++version
 $('[data-do=csv]').disabled=true
 const from=$('#from').value,to=$('#to').value
 $('#summary').textContent=''
 $('#miss').innerHTML=''
 if(!from||!to||from>to){$('#stats').textContent='시작일과 종료일을 확인해 주세요.';return}
 const panel=$('#stats')
 panel.textContent='기록을 불러오고 있어요…'
 let data
 try{data=await api.teacher.stats({from:day(Date.parse(from)-86400000),to})}catch{
 if(current===version)panel.textContent='기록을 불러오지 못했어요. 기간을 다시 선택해 주세요.'
 return
 }
 if(panel!==$('#stats'))return
 const {students}=data
 // UTC 날짜로 조회하는 서버에서도 한국 첫날 새벽을 포함하고 종료일 다음 날은 제외해요.
 const sessions=data.sessions.filter(t=>{
 const date=day(Date.parse(t.at))
 return date>=from&&date<=to
 })
 if(current!==version||!$('#stats'))return
 for(const [id,key,suffix] of [['grade','grade','학년'],['room','classNo','반']]){
 const el=$('#'+id)
 if(el.options.length===1)el.insertAdjacentHTML('beforeend',options([...new Set(students.map(s=>s[key]))].sort((a,b)=>a-b).map(n=>({id:n,title:n+suffix}))))
 }
 const miss=new Map()
 rows=[['학년','반','번호','이름','판 수','정답률','최근 학습일']]
 let attempts=0,hits=0
 for(const s of students.slice().sort((a,b)=>a.grade-b.grade||a.classNo-b.classNo||a.studentNo-b.studentNo)){
 if($('#grade').value&&s.grade!= $('#grade').value||$('#room').value&&s.classNo!=$('#room').value)continue
 const list=sessions.filter(t=>t.email===s.email),items=list.flatMap(t=>t.items)
 attempts+=items.length;hits+=items.filter(t=>t.ok).length
 for(const t of items)if(!t.ok)miss.set(t.w,(miss.get(t.w)||0)+1)
 rows.push([s.grade,s.classNo,s.studentNo,s.name,list.length,items.length?Math.round(items.filter(t=>t.ok).length/items.length*100)+'%':'–',list.map(t=>day(Date.parse(t.at))).sort().at(-1)||'–'])
 }
 const participants=rows.slice(1).filter(r=>r[4]).length
 $('#summary').textContent='참여 '+participants+' / '+(rows.length-1)+'명　·　미참여 '+(rows.length-1-participants)+'명　·　전체 정답률 '+(attempts?Math.round(hits*100/attempts)+'%':'–')
 $('#stats').innerHTML=rows.length===1?'해당하는 학생이 없어요.':'<table>'+rows.map((row,i)=>'<tr>'+row.map(s=>i?'<td>'+esc(s)+'</td>':'<th scope="col">'+esc(s)+'</th>').join('')+'</tr>').join('')+'</table>'
 $('#miss').innerHTML=[...miss].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([w,n])=>'<li>'+esc(w)+' · '+n+'회</li>').join('')||'오답이 없어요.'
 $('[data-do=csv]').disabled=false
 }
 for(const id of ['from','to','grade','room'])$('#'+id).onchange=stats
 await stats()
}
