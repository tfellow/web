import {homework,listSets,listRoster,getSet} from '../api.js'
import {classKey,shuffle} from '../data.js'
import {publicQuestion,correctText,judge} from '../game/judge.js'
import {answerLabel} from '../game/report.js'
import {app,esc,on,each,$,$$,pop,toast,button as b,options,fmt} from './shared.js'
import {worth} from '../game/hint.js'
import {ask} from './question.js'
import {sound} from '../audio/engine.js'
const due=h=>h.dueAt?new Date(h.dueAt).toLocaleString('ko-KR'):'기한 없음'
export async function render(panel,id,nav){
 const [list,sets,roster]=await Promise.all([homework.list(),listSets(),listRoster()])
 const classes=[...new Set(roster.map(classKey))],names=Object.fromEntries(sets.map(s=>[s.id,s.title]))
 const refresh=()=>render(panel,null,nav)
 panel.innerHTML=`<header class="toolbar"><div><h1>혼자 풀기 과제</h1><p>반별로 퀴즈를 보내고 제출 결과를 확인하세요.</p></div>${b('assign','＋ 과제 만들기','primary big')}</header>
 <div class="stack">${list.map(h=>`<div class="card spread"><div><p>${h.open?'공개':'닫힘'} · ${esc(h.classKeys.join(', '))}</p><h2>${esc(h.title)}</h2><p>${esc(names[h.setId]||'삭제된 퀴즈')} · ${due(h)}</p></div><div class="row"><button class="results accent">제출 현황</button><button class="modify">편집</button><button class="delete danger">삭제</button></div></div>`).join('')||'<div class="card">아직 배정한 과제가 없어요.</div>'}</div>`
 function form(h={}){
   const localDate=h.dueAt?new Date(+new Date(h.dueAt)-new Date(h.dueAt).getTimezoneOffset()*60000).toISOString().slice(0,16):''
   const d=pop(`<h2>과제 설정</h2><div class="stack"><label>퀴즈<select id="hwset" ${h.id?'disabled':''}>${options(names,h.setId)}</select></label>
   <label>과제 제목<input id="hwtitle" placeholder="비우면 퀴즈 제목 사용" value="${esc(h.title)}"></label>
   <div class="wrap">${classes.map(k=>`<label><input type="checkbox" class="target" value="${k}" ${h.classKeys?.includes(k)?'checked':''}> ${k}반</label>`).join('')}</div>
   <label>마감 (선택)<input type="datetime-local" id="due" value="${localDate}"></label><label><input type="checkbox" id="visible" ${h.open===false?'':'checked'}> 학생에게 공개</label>
   ${b('save','저장','primary big')}</div>`)
   on('#save',async()=>{
     const classKeys=$$('.target:checked').map(el=>el.value),setId=$('#hwset').value,time=$('#due').value
     if(!classKeys.length||!setId)return toast('퀴즈와 대상 반을 선택하세요.')
     await homework.save({id:h.id,setId,title:$('#hwtitle').value.trim()||names[setId],classKeys,dueAt:time?new Date(time).toISOString():null,open:$('#visible').checked})
     d.close();refresh()
   })
 }
 on('#assign',()=>form());each('.modify',(_,i)=>form(list[i]))
 each('.delete',async(_,i)=>{if(confirm('과제와 제출 기록을 삭제할까요?')){await homework.remove(list[i].id);refresh()}})
 each('.results',async(_,i)=>{
   const results=await homework.results(list[i].id)
   pop(`<h2>${esc(list[i].title)} · ${results.filter(r=>r.submitted).length} / ${results.length}명 제출</h2>
   <table><thead><tr><th>반</th><th>번호</th><th>닉네임</th><th>이름</th><th>상태</th><th>첫 점수</th><th>최고 점수</th><th>횟수</th></tr></thead>
   <tbody>${results.map(p=>`<tr><td>${classKey(p)}</td><td>${p.studentNum}</td><td>${esc(p.nickname||'–')}</td><td>${esc(p.name)}</td><td>${p.submitted?'제출':'미제출'}</td><td>${p.first??'–'}</td><td>${p.best??'–'}</td><td>${p.count}</td></tr>`).join('')}</tbody></table>`,'wide')
 })
}
export async function studentWork(home){
 const list=await homework.mine()
 if(!$('#area'))return
 $('#area').innerHTML=list.map(h=>`<section class="card stack"><h2>${esc(h.title)}</h2><p>${due(h)}</p><button class="solve primary">혼자 풀기</button></section>`).join('')||'<p class="card">지금 열린 과제가 없어요.</p>'
 each('.solve',async(_,i)=>{
   const h=list[i],set=await getSet(h.setId)
   if(!set)return toast('선생님께 퀴즈를 확인해 달라고 해 주세요.')
   run(h,set.questions,home)
 })
}
function run(h,questions,home,practice=false){
 let i=0
 const perQuestion=[],missed=[]
 function next(){
   const q=questions[i]
   ask(publicQuestion(q,q.items&&shuffle(q.items)),(practice?'오답 ':'과제 ')+(i+1)+' / '+questions.length,async (answer,clues)=>{
     const correct=judge(q,answer),points=correct&&q.points!=='none'?(q.clues?worth(q,clues):1000)*(q.points==='double'?2:1):0
     perQuestion.push({answer,correct,points})
     if(correct===false)missed.push(q)
     sound(correct==null?'submit':correct?'right':'wrong')
     app.innerHTML=`<section class="stage ${correct==null?'':correct?'yes':'no'}"><header>${esc(h.title)}</header>
     <section><h1>${correct==null?'응답 완료':correct?'정답이에요!':'다시 기억해요'}</h1><h2>${esc(q.text)}</h2>${q.clues&&correct?`<p>힌트 ${clues}개 보고 맞혔어요 · +${fmt(points)}점</p>`:''}<p>내 답 · ${esc(answerLabel(q,answer))}</p>
     ${correct==null?'':'<h2>정답 · '+esc(correctText(q))+'</h2>'}<p>${esc(q.explanation)}</p>
     ${b('next',i===questions.length-1?'결과 보기':'다음 문제','primary big')}</section><footer>${i+1} / ${questions.length}</footer></section>`
     on('#next',async e=>{
       if(i+1<questions.length){i++;next();return}
       e.target.disabled=true
       const result={correct:perQuestion.filter(r=>r.correct).length,total:questions.filter(q=>q.type!=='poll').length,score:perQuestion.reduce((s,r)=>s+r.points,0),perQuestion}
       try{if(!practice)await homework.submit(h.id,result)}catch(err){e.target.disabled=false;toast(err.message);return}
       app.innerHTML=`<section class="home card stack center"><h1>${practice?'복습 완료':'제출 완료'}</h1><h2>${result.correct} / ${result.total}개 정답 · ${fmt(result.score)}점</h2>
       ${missed.length?b('retry','틀린 문제 다시 풀기','primary big'):''}${b('home','처음으로')}</section>`
       on('#home',home);on('#retry',()=>run(h,missed,home,true))
     })
   },true)
 }
 next()
}