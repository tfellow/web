(()=>{
'use strict'
window.MD_TEACHER=({api,plan,main,esc,run,say,today})=>{
 const $=s=>main.querySelector(s)
 const monday=plan.attendance([],today).monday,last=plan.addDay(monday,-7),first=today.slice(0,7)+'-01'
 const next=plan.addDay(first,31).slice(0,7)+'-01'
 const ranges=[[monday,7,'이번 주'],[last,7,'지난 주'],[first,+plan.addDay(next,-1).slice(8),'이번 달']]
 const group=r=>r.grade+'-'+r.class_no
 const pad=v=>String(v).padStart(2,'0')
 const number=r=>String(r.grade)+pad(r.class_no)+pad(r.student_no)
 const options=(pairs,selected)=>pairs.map(([v,label])=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(label)}</option>`).join('')
 const limits={daily:3,mine:8,repeat:5}
 let people,classes,settings,selected,range=0,absent=false,scope='all',draft,tab='status',csv
 async function mount(){
  main.innerHTML='<section class="wide"><div class="row"><h1>교사</h1><a href="#/">학생 화면으로</a></div><div class="row tabs"><button data-tab="status">현황</button><button data-tab="settings">설정</button></div><div id="panel" role="region" aria-label="교사 메뉴 내용">불러오고 있어요…</div></section>'
  $('h1').tabIndex=-1
  $('h1').focus()
  people=await api.list(last<first?last:first,plan.addDay(monday,6))
  classes=[...new Set(people.map(group))].sort((a,b)=>a.localeCompare(b,'ko',{numeric:true}))
  selected=classes[0]
  switchTab()
 }
 function switchTab(){
  main.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab))
  if(tab==='status')status()
  else configuration()
 }
 function status(){
  const [start,len]=ranges[range],dates=Array.from({length:len},(_,i)=>plan.addDay(start,i))
  const list=people.filter(r=>group(r)===selected)
  const present=r=>r.days.some(d=>d.day===today&&d.n>0)
  const avg=list.reduce((n,r)=>n+r.days.filter(d=>d.day>=monday&&d.day<=today&&d.n>0).length,0)/(list.length||1)
  const labels=['학번','이름','별명','수준',...dates.map(d=>d.slice(5)+' ('+'일월화수목금토'[plan.weekday(d)]+')'),'출석 일수']
  csv=[labels]
  const body=list.map((r,i)=>{
   if(absent&&present(r))return ''
   const days=dates.map(d=>r.days.find(x=>x.day===d&&x.n>0))
   const cells=days.map(d=>d?`${d.n}/${d.of}${d.self>0?' 직접 표시':''}`:'')
   const count=days.filter(Boolean).length
   const fixed=r.level_from==='teacher'
   const level=fixed?r.level+' (고정)':r.level||'테스트 전'
   csv.push([number(r),r.name,r.nick,level,...cells,count])
   const choices=[['','테스트 결과 따르기'+(fixed?'':' · '+level)],...plan.LV.map(l=>[l,l+' 고정'])]
   return `<tr><td>${esc(number(r))}</td><th scope="row">${esc(r.name)}</th><td>${esc(r.nick)}</td>
   <td><select data-level="${i}" aria-label="${esc(r.name)} 수준">${options(choices,fixed?r.level:'')}</select></td>
   ${days.map((d,j)=>`<td class="${d?d.n===d.of?'full':'partial':''}">${esc(cells[j])||'–'}</td>`).join('')}<td>${count}일</td></tr>`
  }).join('')
  $('#panel').innerHTML=`<div class="row filters"><label>반 <select id="class">${options(classes.map(c=>[c,c]),selected)}</select></label>
  <label>기간 <select id="range">${options(ranges.map((r,i)=>[i,r[2]]),range)}</select></label>
  <button class="option" data-filter aria-pressed="${absent}">아직 안 한 학생만 보기</button><button class="option" data-csv><span lang="en">CSV</span> 다운로드</button></div>
  <div class="row summary"><b>오늘 한 학생 수 ${list.filter(present).length} / ${list.length}명</b><b>이번 주 평균 출석 ${avg.toFixed(1)}일</b></div>
  ${absent?'<p>오늘 아직 공부하지 않은 학생이에요.</p>':''}
  <div class="scroll" tabindex="0" role="region" aria-label="학생별 출석"><table><thead><tr>${labels.map(l=>`<th scope="col">${esc(l)}</th>`).join('')}</tr></thead>
  <tbody>${body}</tbody></table></div>${body?'':'<p>표시할 학생이 없어요.</p>'}<p role="status" id="saved"></p>`
 }
 function download(){
  const cell=v=>{
   const t=String(v??'')
   return '"'+(/^[\s]*[=+@-]/.test(t)?"'":'')+t.replaceAll('"','""')+'"'
  }
  const blob=new Blob(['\uFEFF',csv.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download='MY-Daily-'+(selected||'all')+'-'+ranges[range][0]+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 function field(k,label){
  const toggle=!limits[k]
  const pair=[-1,1].map((dir,i)=>{
   const text=toggle?(i?'끄기':'켜기'):(i?'＋':'−')
   return `<button data-adjust="${k}" data-dir="${dir}" aria-label="${label} ${toggle?text:i?'늘리기':'줄이기'}" ${toggle?`aria-pressed="${draft[k]===!i}"`:''}>${text}</button>`
  })
  return `<div class="setting"><b>${label}</b><div>${pair.join(toggle?'':`<output id="${k}" aria-label="${label}" aria-live="polite">${esc(draft[k])}개</output>`)}</div></div>`
 }
 function configuration(){
  const a=settings.audience||{mode:'off',classes:[]}
  $('#panel').innerHTML=`<div class="catalog study"><h2>누구에게 열까요</h2>
  <label class="setting">공개 범위<select id="mode">${options([['off','교사만'],['classes','고른 반만'],['all','우리 학교 학생 모두']],a.mode)}</select></label>
  <div id="classes">${classes.map(c=>`<label><input type="checkbox" value="${esc(c)}" ${a.classes?.includes(c)?'checked':''}>${esc(c)}</label>`).join('')}</div>
  <label id="external"><input type="checkbox" ${settings.allow_external?'checked':''}>학교 밖 계정 허용</label>
  <button class="primary" data-access>공개 범위 저장</button><p id="accessSaved" role="status"></p>
  <hr><h2>공부 분량</h2><p>반 설정이 학년보다, 학년 설정이 전체보다 먼저 적용돼요.</p>
  <label class="setting"><b>적용할 반</b><select id="scope">${options([['all','전체'],...['1','2','3'].map(g=>[g,g+'학년']),...classes.map(c=>[c,c])],scope)}</select></label>
  <div id="fields"></div><p id="saved" role="status"></p></div>`
  audience()
  fields()
 }
 function audience(){
  $('#classes').hidden=$('#mode').value!=='classes'
  $('#external').hidden=$('#mode').value!=='all'
  $('#accessSaved').textContent=''
 }
 function fields(){
  const p=settings.plan||{}
  draft=plan.settings({...p.all,...p[scope.split('-')[0]],...p[scope]})
  $('#fields').innerHTML=`${field('daily','오늘의 단어 수')}${field('mine','내 수준 단어 수')}
  <p id="limit" role="status"></p><hr>${field('review','어제 복습')}
  <div id="details">${field('repeat','복습할 단어 수')}${field('question','글 내용 질문')}</div>
  <p class="feedback" id="estimate" role="status"></p><button class="primary" data-save>저장</button>
  ${scope==='all'?'':'<button class="quiet" data-reset>전체 설정과 같게</button>'}`
  estimate()
 }
 function estimate(){
  $('#saved').textContent=''
  $('#details').hidden=!draft.review
  const steps=['warm','read','practice']
  if(draft.review&&(draft.repeat||draft.question))steps.push('recap')
  $('#estimate').textContent=`이렇게 하면 하루 약 ${plan.total(steps,draft)}분이에요.`
 }
 function adjust(b){
  const k=b.dataset.adjust,dir=+b.dataset.dir
  $('#limit').textContent=''
  if(limits[k]){
   if(k!=='repeat'&&dir<0&&draft[k]&&draft.daily+draft.mine===1){
    $('#limit').textContent='오늘의 단어와 내 수준 단어를 합쳐 최소 1개는 있어야 해요.'
    return
   }
   draft[k]=Math.min(limits[k],Math.max(0,draft[k]+dir))
   $('#'+k).textContent=draft[k]+'개'
  }else{
   draft[k]=dir<0
   for(const el of b.parentNode.children)el.setAttribute('aria-pressed',el===b)
  }
  estimate()
 }
 function click(b){
  const d=b.dataset
  if(d.tab)return run(async()=>{
   if(d.tab==='settings')settings=await api.settings()
   tab=d.tab
   switchTab()
  },'다시 시도')
  if('filter' in d){absent=!absent;status();$('[data-filter]').focus()}
  if('csv' in d)download()
  if(d.adjust)adjust(b)
  if('access' in d)return run(async()=>{
   const mode=$('#mode').value
   const a={mode,classes:[...main.querySelectorAll('#classes input:checked')].map(el=>el.value)}
   const external=mode==='all'&&$('#external input').checked
   if(!external)await api.saveSetting('allow_external',false)
   await api.saveSetting('audience',a)
   if(external)await api.saveSetting('allow_external',true)
   $('#external input').checked=external
   $('#accessSaved').textContent='저장했어요.'
  })
  if('save' in d||'reset' in d)return run(async()=>{
   const p={...settings.plan}
   if('reset' in d)delete p[scope]
   else p[scope]={...draft}
   await api.saveSetting('plan',p)
   settings.plan=p
   fields()
   $('[data-save]').focus({preventScroll:true})
   $('#saved').textContent='저장했어요. 오늘 공부를 아직 시작하지 않은 학생부터 적용돼요.'
  })
 }
 function change(el){
  if(el.dataset.level!==undefined){
   const r=people.filter(r=>group(r)===selected)[el.dataset.level],value=el.value
   return run(async()=>{
    try{await api.setLevel(r.email,value||null)}
    catch(error){
     el.value=r.level_from==='teacher'?r.level:''
     throw error
    }
    if(value){r.level=value;r.level_from='teacher'}
    else people=await api.list(last<first?last:first,plan.addDay(monday,6))
    const x=$('.scroll').scrollLeft
    status()
    $('.scroll').scrollLeft=x
    $('[data-level="'+el.dataset.level+'"]')?.focus({preventScroll:true})
    $('#saved').textContent='저장했어요.'
   })
  }
  if(el.id==='class'||el.id==='range'){
   if(el.id==='class')selected=el.value
   else range=+el.value
   status()
   $('#'+el.id).focus()
  }
  if(el.id==='scope'){scope=el.value;fields()}
  if(el.id==='mode'||el.type==='checkbox')audience()
 }
 return {mount,click,change}
}
})()
