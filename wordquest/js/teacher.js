import * as api from './api.js'
import {today,day} from './score.js'
import {games} from './questions.js'
import {$,esc,root,logo,btn,modal,fmt,toast,bookName} from './ui.js'
import {manage} from './upload.js'
const setOf=a=>[...new Set(a)]
const sum=(a,k)=>a.reduce((n,x)=>n+Number(x[k]||0),0)
const pct=(n,d)=>d?Math.round(100*n/d):0
const rate=a=>pct(sum(a,'correct'),a.length)
const hints=a=>pct(a.filter(x=>x.hints).length,a.length)
const active=a=>setOf(a.map(x=>x.email)).length
const ago=d=>today(Date.now()-day*d)
const seq=n=>Array.from({length:n},(_,i)=>i)
const time=t=>t?new Date(t).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}):'기록 없음'
const duration=s=>s>=3600?Math.floor(s/3600)+'시간 '+Math.floor(s%3600/60)+'분':Math.floor(s/60)+'분 '+s%60+'초'
let words,byId,range,filters,records,sort='xp',dir=-1,revision=0
const select=(key,title,values)=>`<label>${title}<select name="${key}"><option value="">전체</option>${values.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>`
function days(){
 const n=1+Math.round((Date.parse(range.to)-Date.parse(range.from))/day)
 return seq(n).map(i=>today(Date.parse(range.from)+day*i))
}
function chart(title,labels,values,suffix='',color='#6750dc'){
 const maximum=suffix==='%'?100:Math.max(1,...values)
 const step=400/values.length
 return `<article><h3>${title}</h3><svg class="chart" role="img" aria-label="${esc(title)}" viewBox="0 0 400 165">
 ${[30,80,130].map(y=>`<path d="M0 ${y}H400" stroke="#e7e6f3"/>`).join('')}
 ${values.map((v,i)=>{
 const x=step*(i+.5),h=106*v/maximum,l=esc(labels[i])
 return `<g><title>${l} · ${v}${suffix}</title><rect x="${x-step*.33}" y="${130-h}" width="${step*.66}" height="${h}" rx="${Math.min(5,step/5)}" fill="${color}"/>
 ${i%Math.ceil(values.length/10)===0?`<text x="${x}" y="${123-h}">${v}${suffix}</text><text x="${x}" y="151">${l}</text>`:''}</g>`
 }).join('')}</svg></article>`
}
function heat(a){
 const cells=seq(7).map(()=>seq(24).map(()=>0))
 for(const row of a){
   const d=new Date(row.at+9*3600000)
   cells[(d.getUTCDay()+6)%7][d.getUTCHours()]++
 }
 const max=Math.max(1,...cells.flat())
 return `<article><h3>요일·시간대별 학습량</h3><div class="heat"><span></span>${seq(24).map(i=>`<small>${i%4===0?i:''}</small>`).join('')}${cells.map((row,i)=>`<span>${'월화수목금토일'[i]}</span>`+row.map((n,j)=>`<i title="${'월화수목금토일'[i]} ${j}시 · ${n}문제" style="opacity:${.08+.92*n/max}"></i>`).join('')).join('')}</div></article>`
}
function tierBars(a){return chart('게임 티어별 정답률',seq(6).map(i=>'T'+(i+1)),seq(6).map(i=>rate(a.filter(x=>x.tier===i+1))),'%','#7355db')}
function overview(a,s,students){
 const dates=days(),perDay=new Map(dates.map(d=>[d,[]]))
 for(const row of a)perDay.get(today(row.at))?.push(row)
 const groups=[...perDay.values()]
 const classes=setOf(students.map(x=>x.grade+'-'+x.classNo)).sort()
 const classMap=new Map(students.map(x=>[x.email,x.grade+'-'+x.classNo]))
 const items=[['오늘 참여',active(a.filter(x=>today(x.at)===today()))+'명'],['최근 7일 참여',active(a.filter(x=>today(x.at)>=ago(6)))+'명'],['평균 정답률',rate(a)+'%'],['문제당 힌트',(sum(a,'hints')/(a.length||1)).toFixed(2)+'회'],['총 학습 시간',duration(sum(a,'seconds'))],['스테이지 클리어',s.filter(x=>x.stars&&x.mode==='stage').length+'회']]
 return `<div class="metrics">${items.map(([t,v])=>`<article><small>${t}</small><strong>${v}</strong></article>`).join('')}</div>
 <div class="charts">${chart('일별 참여 학생 수',dates.map(d=>d.slice(5).replace('-','/')),groups.map(active),'','#5679e6')}
 ${tierBars(a)}${chart('단어 레벨별 정답률',seq(6).map(i=>'Lv. '+(i+1)),seq(6).map(i=>rate(a.filter(x=>byId.get(x.wordId).lv===i+1))),'%','#0eaa9e')}
 ${chart('힌트 사용 문항 비율',dates.map(d=>d.slice(5).replace('-','/')),groups.map(hints),'%','#eb8c35')}
 ${chart('학년·반별 정답률',classes,classes.map(c=>rate(a.filter(x=>classMap.get(x.email)===c))),'%','#8861dc')}
 ${heat(a)}</div>`
}
function student(u,a,s){
 const attempts=a.filter(x=>x.email===u.email),sessions=s.filter(x=>x.email===u.email)
 const activeDays=new Set(attempts.map(x=>today(x.at)))
 let streak=0
 const offset=activeDays.has(today())?0:1
 while(activeDays.has(ago(streak+offset)))streak++
 const last=attempts.reduce((n,x)=>Math.max(n,x.at),0)
 return {...u,attempts,streak,last,xp:sum(sessions,'score'),accuracy:rate(attempts),hint:hints(attempts),stages:setOf(sessions.filter(x=>x.stars&&x.mode==='stage').map(x=>x.stage)).length}
}
const fields=[['name','학생'],['grade','학년'],['classNo','반'],['studentNo','번호'],['xp','XP'],['stages','통과 단계'],['accuracy','정답률'],['hint','힌트율'],['last','마지막 학습'],['streak','연속일']]
function studentRows(){
 const query=$('#find').value.trim()
 const list=records.filter(x=>[x.name,x.grade+'-'+x.classNo+'-'+x.studentNo].some(v=>v.includes(query)))
 list.sort((a,b)=>dir*(sort==='name'?a.name.localeCompare(b.name,'ko'):a[sort]-b[sort]))
 $('#students').innerHTML=`<thead><tr>${fields.map(([k,t])=>`<th><button data-sort="${k}">${t} ${k===sort?(dir<0?'↓':'↑'):'↕'}</button></th>`).join('')}</tr></thead><tbody>${list.map(u=>`<tr data-student="${records.indexOf(u)}">${fields.map(([k])=>`<td>${k==='name'?`<button>${esc(u.name)}</button>`:k==='last'?time(u.last):u[k]+(['accuracy','hint'].includes(k)?'%':'')}</td>`).join('')}</tr>`).join('')}</tbody>`
}
function detail(u){
 const a=u.attempts,miss=new Map()
 for(const x of a)if(!x.correct)miss.set(x.wordId,(miss.get(x.wordId)||0)+1)
 const top=[...miss].sort((x,y)=>y[1]-x[1]).slice(0,6)
 modal(esc(u.name)+' · '+u.grade+'학년 '+u.classNo+'반',`<p>${a.length}문제 · 정답률 ${u.accuracy}% · ${fmt(u.xp)} XP</p>
 <h3>자주 틀린 단어</h3><p>${top.map(([id,n])=>esc(byId.get(id).word)+' ('+n+'회)').join(', ')||'기록 없음'}</p>
 ${tierBars(a)}<h3>학습 달력</h3><div class="calendar">${days().map(d=>`<span class="${a.some(x=>today(x.at)===d)?'studied':''}">${d.slice(5)}</span>`).join('')}</div>`)
}
function wordTable(){
 const search=$('#findWord').value.toLowerCase().trim()
 $('#analysis').innerHTML=`<thead><tr><th>단어</th><th>단원</th><th>오답률</th><th>오답 / 전체</th><th>게임별 오답 횟수</th><th>문장 완성 원형 오류율</th></tr></thead><tbody>${wordRows.filter(x=>byId.get(x.wordId).word.toLowerCase().includes(search)).map(x=>{
 const w=byId.get(x.wordId)
 return `<tr><td><strong>${esc(w.word)}</strong><br><small>${esc(w.ko)}</small></td><td>${esc(bookName(words,w.bookId))} · ${esc(w.lesson)}</td><td>${pct(x.wrong,x.count)}%</td><td>${x.wrong} / ${x.count}</td><td>${Object.entries(x.byGame).map(([g,n])=>games[g][0]+' '+n).join(' · ')||'—'}</td><td>${x.writes?pct(x.errors,x.writes)+'% ('+x.errors+'/'+x.writes+')':'—'}</td></tr>`
 }).join('')}</tbody>`
}
let wordRows
async function update(){
 const id=++revision
 const {from,to,...params}=Object.fromEntries(new FormData($('#filters')))
 if(!from||!to||to<from||Date.parse(to)-Date.parse(from)>365*day)return toast('기간을 순서대로 1년 이내로 지정하세요.')
 range={from,to};filters=params
 const [{attempts:a,sessions:s,students},ws]=await Promise.all([api.teacher.stats(range,filters),api.teacher.wordStats(range,filters)])
 if(id!==revision||!$('#report'))return
 wordRows=ws
 records=students.map(u=>student(u,a,s))
 const tags=(list,reason)=>list.map(u=>`<button class="tag" data-student="${records.indexOf(u)}">${esc(u.name)} · ${reason(u)}</button>`).join('')||'<p>해당 학생 없음</p>'
 $('#report').innerHTML=overview(a,s,students)+`<div class="alerts">
 <article><h3>관심 학생</h3>${tags(records.filter(u=>!u.last||today(u.last)<=ago(3)||u.hint>=60),u=>!u.last?'기록 없음':today(u.last)<=ago(3)?'3일 이상 미학습':'힌트 '+u.hint+'%')}</article>
 <article><h3>칭찬할 학생</h3>${tags(records.filter(u=>u.attempts.length>=10&&(u.accuracy>=85||u.streak>=5)),u=>u.streak>=5?u.streak+'일 연속':'정답률 '+u.accuracy+'%')}</article></div>
 <article><div class="row"><h2>학생별 학습 기록</h2><input id="find" placeholder="이름 또는 학년-반-번호 검색"></div>
 <div class="scroll"><table id="students"></table></div></article>
 <article><div class="row"><h2>단어 분석 · 오답률순</h2><input id="findWord" placeholder="영어 단어 검색"></div>
 <div class="scroll"><table id="analysis"></table></div></article>`
 studentRows();wordTable()
 $('#find').oninput=studentRows;$('#findWord').oninput=wordTable
}
export async function dashboard(){
 words=await api.loadWords()
 if(location.hash!=='#/teacher')return
 byId=new Map(words.map(w=>[w.id,w]))
 const roster=await api.teacher.students()
 const values=(data,k)=>setOf(data.map(x=>x[k])).sort((a,b)=>a-b).map(v=>[v,v])
 root.innerHTML=`<div class="dash"><header>${logo}<b>MY Word Quest</b><div class="grow"></div><a href="#/">학생 화면</a>${btn('csv','CSV 내보내기','purple')}</header>
 <h1>학습 대시보드</h1>
 <form id="filters">${select('grade','학년',values(roster,'grade'))}${select('classNo','반',values(roster,'classNo'))}
 <label>시작일<input type="date" name="from" value="${ago(13)}"></label><label>종료일<input type="date" name="to" value="${today()}"></label>
 ${select('bookId','단어장',values(words,'bookId').map(([v])=>[v,bookName(words,v)]))}${select('lesson','단원',values(words,'lesson'))}${select('game','게임 유형',games.map(([t],i)=>[i,t]))}</form>
 <p>모든 지표는 선택한 범위의 기록 기준입니다. XP와 단계는 해당 문제가 포함된 판 전체를 집계합니다.</p>
 <section id="report"></section><article id="manage"></article></div>`
 $('#filters').onchange=update
 $('#filters').onsubmit=e=>e.preventDefault()
 $('#report').onclick=e=>{
  const r=e.target.closest('[data-student]'),k=e.target.closest('[data-sort]')?.dataset.sort
  if(r)detail(records[+r.dataset.student])
  if(k){dir=sort===k?-dir:-1;sort=k;studentRows()}
 }
 $('[data-do="csv"]').onclick=async()=>{
   const data=await api.teacher.exportCsv(range,filters)
   const url=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}))
   const link=document.createElement('a')
   link.href=url;link.download='Word-Quest-'+today()+'.csv';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 manage(words,dashboard)
 await update()
}
