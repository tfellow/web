import {reports,listSets,listRoster} from '../api.js'
import {mean,pct,classKey,modes} from '../data.js'
import {download} from '../sheets.js'
import {esc,date,fmt,on,each,button as b,options,$,pop} from './shared.js'
const seconds=ms=>(ms/1000).toFixed(1)+'초'
const percent=v=>v==null?'설문':Math.round(v)+'%'
const bar=n=>`<b>${percent(n)}</b><span class="meter"><i style="width:${n||0}%"></i></span>`
const table=(labels,rows,attr=()=>'',cls='')=>`<table class="${cls}"><thead><tr>${labels.map(v=>'<th>'+v+'</th>').join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr ${attr(i)}>${r.map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('')}</tbody></table>`
const pairs=q=>Object.entries(q.choiceCounts).map(([v,n])=>v+' '+n+'명').join(' · ')
const graded=r=>r.questions.filter(q=>q.type!=='poll').length
const acc=(p,r)=>r.mode.startsWith('arcade-')?pct(p.correct,p.answered):graded(r)?pct(p.correct,graded(r)):null
const stats=data=>`<div class="stats">${Object.entries(data).map(([k,v])=>`<div class="card"><p>${k}</p><strong>${v}</strong></div>`).join('')}</div>`
export async function render(panel,id,{page}){
 const [sets,roster,all]=await Promise.all([listSets(),listRoster(),reports.list({})])
 const rosterByEmail=new Map(roster.map(p=>[p.email,p]))
 const nick=p=>rosterByEmail.get(p.email)?.nickname||p.nickname||'–'
 const mvp=(t,ps)=>{const p=ps.find(p=>p.nickname&&p.nickname===t.mvp);return p?p.nickname+' ('+p.name+')':t.mvp}
 const studentClass=p=>p.classNum!=null?classKey(p):rosterByEmail.has(p.email)?classKey(rosterByEmail.get(p.email)):'–'
 const setNames=Object.fromEntries([...all.map(r=>[r.setId,r.title]),...sets.map(s=>[s.id,s.title])])
 const classes=Object.fromEntries([...new Set([...roster.map(classKey),...all.flatMap(r=>r.classKeys)])].map(k=>[k,k+'반']))
 if(id)return detail(await reports.get(id))
 panel.innerHTML=`<header class="toolbar"><h1>게임 보고서</h1>${b('compare','반별 결과 비교','accent')}</header>
 <form class="filter row"><select id="class">${options({'':'전체 반',...classes})}</select><select id="set">${options({'':'전체 퀴즈',...setNames})}</select>
 <input type="date" id="from">~<input type="date" id="to"><button class="primary">조회</button></form><div id="results"></div>`
 function show(rows){
   $('#results').innerHTML=rows.length?table(['날짜','퀴즈','모드','반','인원','평균 정답률',''],rows.map(r=>[date(r.playedAt),esc(r.title),modes[r.mode],esc(r.classKeys.join(', ')),r.playerCount+'명',bar(r.avgAccuracy),'<button class="remove danger">삭제</button>']),i=>'data-id="'+i+'"'):'<p class="card">해당하는 기록이 없어요.</p>'
   each('[data-id]',(_,i)=>detailById(rows[i].gameId))
   each('.remove',async(_,i,e)=>{e.stopPropagation();if(confirm('이 보고서를 삭제할까요?')){await reports.remove(rows[i].gameId);page('reports')}})
 }
 const detailById=async id=>detail(await reports.get(id))
 show(all)
 on('.filter',async e=>{
   e.preventDefault()
   const from=$('#from').value,to=$('#to').value
   show(await reports.list({setId:$('#set').value,classKey:$('#class').value,from:from?new Date(from+'T00:00:00').toISOString():null,to:to?new Date(to+'T23:59:59.999').toISOString():null}))
 },'submit')
 on('#compare',()=>compare($('#set').value||all[0]?.setId))
 async function compare(setId){
   const list=await Promise.all(all.filter(r=>r.setId===setId).map(r=>reports.get(r.gameId)))
   const groups=new Map()
   for(const r of list)for(const p of r.players){
     const k=studentClass(p)
     if(!groups.has(k))groups.set(k,[])
     groups.get(k).push({id:r.gameId,a:acc(p,r),ms:p.avgMs})
   }
   pop(`<h2>반별 결과 비교</h2><h3>${esc(setNames[setId])}</h3>${table(['반','게임 수','누적 인원','평균 정답률','응답 시간'],[...groups].map(([k,v])=>[k,new Set(v.map(x=>x.id)).size,v.length,bar(Math.round(mean(v.map(x=>x.a).filter(a=>a!=null)))),v.some(x=>x.ms!=null)?seconds(mean(v.map(x=>x.ms).filter(ms=>ms!=null))):'–']))}`,'wide')
 }
 function gameDetail(r){
   const qs=r.questions,ps=r.players
   const total=qs.reduce((n,q)=>n+q.attempts,0)
   const summary={'참여 인원':ps.length+'명','전체 시도':fmt(total)+'회','평균 정답률':percent(r.avgAccuracy),'최고 연속':Math.max(0,...ps.map(p=>p.best))+'개'}
   const ph=['순위','닉네임','이름','반','번호','푼 문제','정답','오답','정답률','최대 연속','점수',...(ps.some(p=>p.gap!=null)?[...(r.missions?['미션 참여','미션 정답']:[]),'도움','가장 긴 공백']:[])]
   const qh=['번호','문제','정답','시도 수','정답률']
   const student=p=>[p.rank,nick(p),p.name,studentClass(p),rosterByEmail.get(p.email)?.studentNum??'–',p.answered,p.correct,p.wrong,p.answered?percent(acc(p,r)):'–',p.best,p.score,...(ph.length>11?[...(r.missions?[p.joined+' / '+r.missions,p.hit]:[]),p.helps+'번',p.gap+'초']:[])]
   const question=(q,i)=>[i+1,q.text,q.correctText,q.attempts,q.attempts?percent(q.accuracy):'–']
   const th=['순위','팀',r.mode==='arcade-island'?'밝힌 칸':'층수','MVP','팀원']
   const teams=r.teams?.map(t=>[t.rank,t.name,t.score,mvp(t,ps),ps.filter(p=>p.team===t.id).map(p=>p.name).join(', ')])||[]
   panel.innerHTML=`<section class="report"><header class="toolbar"><div>${b('back','← 보고서 목록','flat')}<h1>${esc(r.title)}</h1>
   <p>${date(r.playedAt)} · ${modes[r.mode]} · ${esc(r.classKeys.join(', '))}</p></div>
   <div class="row">${b('compareOne','반 비교')}${b('excel','엑셀 내보내기','primary big')}</div></header>
   ${stats(summary)}
   ${teams.length?'<h2>팀 결과</h2>'+table(th,teams.map(row=>row.map(esc))):''}
   ${ps.some(p=>p.gap!=null)?'<p>가장 긴 공백은 답과 답 사이에 가장 오래 쉰 시간이에요. 1분이 넘으면 어려운 문제에서 막혔을 수도 있어요.</p>':''}
   <h2>문항별 결과</h2><p>같은 문제를 다시 풀면 시도 수에 포함돼요.</p>
   ${table(qh,qs.map((q,i)=>{const row=question(q,i).map(esc);if(q.attempts)row[4]=bar(q.accuracy);return row}))}
   <header><h2>학생별 결과</h2><select id="order">${options({rank:'순위순',name:'이름순',answered:'푼 문제순',correct:'정답 수순',accuracy:'정답률순',best:'최대 연속순',score:'점수순'})}</select></header>
   <div id="people"></div></section>`
   window.scrollTo(0,0)
   function sort(){
     const key=$('#order').value
     const list=ps.slice().sort((a,b)=>key==='name'?a.name.localeCompare(b.name):key==='accuracy'?acc(b,r)-acc(a,r):key==='rank'?a.rank-b.rank:b[key]-a[key])
     $('#people').innerHTML=table(ph,list.map(p=>{const row=student(p).map(esc);if(p.answered)row[8]=bar(acc(p,r));return row}),i=>'data-person="'+i+'"')
   }
   sort();on('#order',sort,'change')
   on('#back',()=>page('reports'));on('#compareOne',()=>compare(r.setId))
   on('#excel',()=>download(r.title+' 보고서',{요약:[['퀴즈','모드','날짜','반',...Object.keys(summary)],[r.title,modes[r.mode],date(r.playedAt),r.classKeys.join(', '),...Object.values(summary)]],학생별:[ph,...ps.map(student)],문항별:[qh,...qs.map(question)],...(teams.length?{팀별:[th,...teams]}:{})}))
 }
 function detail(r){
   if(r.mode.startsWith('arcade-'))return gameDetail(r)
   const qs=r.questions,ps=r.players
   const summary={'참여 인원':ps.length+'명','평균 정답률':percent(r.avgAccuracy),'평균 응답 시간':seconds(mean(ps.flatMap(p=>p.perQuestion.filter(a=>a?.answer!=null).map(a=>a.ms)))),'끝까지 참여':pct(ps.filter(p=>p.perQuestion.at(-1)?.answer!=null).length,ps.length)+'%'}
   const hard=qs.map((q,i)=>({...q,i})).filter(q=>q.accuracy!=null).sort((a,b)=>a.accuracy-b.accuracy).slice(0,3)
   const need=ps.filter(p=>graded(r)&&acc(p,r)<50||qs.length-p.answered>=Math.ceil(qs.length*.3))
   const ph=['순위','닉네임','이름','반','번호','점수','정답 수','응답 수','평균 시간','최대 연속']
   const qh=['번호','문제','정답','정답률','선택 수','평균 시간']
   const student=p=>[p.rank,nick(p),p.name,classKey(p),p.studentNum,p.score,p.correct,p.answered,seconds(p.avgMs),p.maxStreak]
   const question=(q,i)=>[i+1,q.text,q.correctText,percent(q.accuracy),pairs(q),seconds(q.avgMs)]
   panel.innerHTML=`<section class="report"><header class="toolbar"><div>${b('back','← 보고서 목록','flat')}<h1>${esc(r.title)}</h1><p>${date(r.playedAt)} · ${modes[r.mode]} · ${r.classKeys.join(', ')}</p></div><div class="row">${b('compareOne','반 비교')}${b('excel','엑셀 내보내기','primary big')}</div></header>
   ${stats(summary)}
   <div class="insights"><div class="card"><h2>어려웠던 문제</h2>${hard.map(q=>`<div class="spread"><div>${q.i+1}. ${esc(q.text)}<p>${q.wrong?'많이 고른 오답 · '+esc(q.wrong[0])+' ('+q.wrong[1]+'명)':'오답 선택 없음'}</p></div><em>${q.accuracy}%</em></div>`).join('')||'채점 문항 없음'}</div>
   <div class="card"><h2>도움이 필요한 학생</h2><p>정답률 50% 미만 또는 미응답 30% 이상</p><div class="wrap">${need.map(p=>`<button data-help="${ps.indexOf(p)}">${esc(p.name)} (${esc(nick(p))}) · ${percent(acc(p,r))} · 미응답 ${qs.length-p.answered}</button>`).join('')||'해당 학생이 없어요.'}</div></div></div>
   <h2>문항별 결과</h2>${table(qh,qs.map((q,i)=>{const cells=question(q,i).map(esc);cells[3]=bar(q.accuracy);return cells}))}
   <header><h2>학생별 결과</h2><select id="order">${options({rank:'순위순',name:'이름순',score:'점수순',correct:'정답 수순',avgMs:'빠른 순',maxStreak:'최대 연속순'})}</select></header><p>학생을 선택하면 답안과 회차별 추이를 볼 수 있어요.</p><div id="people"></div>
   ${r.teams?.length?'<h2>팀 결과</h2>'+table(['순위','팀','점수','MVP','팀원'],r.teams.map((t,i)=>[t.rank||i+1,esc(t.name),fmt(t.score),esc(mvp(t,ps)),ps.filter(p=>p.team===t.id).map(p=>esc(p.name)).join(', ')])):''}</section>`
   window.scrollTo(0,0)
   function sort(){
     const k=$('#order').value,list=ps.slice().sort((a,b)=>k==='name'?a.name.localeCompare(b.name):(['rank','avgMs'].includes(k)?1:-1)*(a[k]-b[k]))
     $('#people').innerHTML=table(ph,list.map(p=>student(p).map(esc)),i=>'data-person="'+i+'"')
     each('[data-person]',(_,i)=>person(list[i]))
   }
   async function person(p){
     const d=pop(`<h2>${esc(p.name)} (${esc(nick(p))}) · ${classKey(p)} · ${p.studentNum}번</h2><h3>회차별 정답률</h3><div class="trend">불러오는 중…</div>${table(['문항','결과','답안','시간','점수'],qs.map((q,i)=>{
       const a=p.perQuestion[i]
       return [esc(q.text),a?.answer==null?'미응답':a.correct==null?'설문':a.correct?'O':'X',esc(a?.label??a?.answer??'–'),a?.ms!=null?seconds(a.ms):'–',a?.points||0]
     }))}`,'wide')
     const history=await Promise.all(all.filter(v=>v.classKeys.includes(classKey(p))).reverse().map(v=>reports.get(v.gameId)))
     $('.trend',d).innerHTML=history.map(h=>{
       const row=h.players.find(v=>v.email===p.email);if(!row)return ''
       const a=acc(row,h)
       return `<div title="${esc(h.title)}">${percent(a)}<i style="height:${a+2}px"></i><small>${date(h.playedAt)}</small></div>`
     }).join('')
   }
   sort();on('#order',sort,'change');each('[data-help]',b=>person(ps[b.dataset.help]))
   on('#back',()=>page('reports'));on('#compareOne',()=>compare(r.setId))
   on('#excel',()=>download(r.title+' 보고서',{요약:[['퀴즈','모드','날짜','반',...Object.keys(summary)],[r.title,modes[r.mode],date(r.playedAt),r.classKeys.join(', '),...Object.values(summary)]],학생별:[ph,...ps.map(student)],문항별:[qh,...qs.map(question)]}))
 }
}