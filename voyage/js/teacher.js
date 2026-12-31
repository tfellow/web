(function(){
'use strict';
window.VoyageTeacher=function(U){
 const {st,W,A,esc,en,show,bind,$,btn,modal,dlg,toast}=U;
 if(!st.admin)return;
 const T=A.teacher,d=st.today,mon=W.plus(d,1-W.dow(d)),month=d.slice(0,8)+'01';
 let tab=0,g=0,c=0,period=0,range=[mon,d],sort=0,dir=1,rows=[],filtered=[],top=[],settings,recGrade=0,seq=0,student,boardAt=0;
 const grades=['전체','1학년','2학년','3학년'];
 const titles=['학생 현황','많이 틀린 단어','설정'];
 const columns=['학번','이름','별명','계획','지킨 날/공부한 날','새 단어','복습 정답','시간(분)','배운 단어','진주','밀린 복습','마지막 날'];
 const span=i=>i>7?' (지금까지)':i>3?' (기간)':'';
 const pad=n=>String(+n).padStart(2,'0');
 const plan=p=>p?'하루 '+(+p.n)+'개 · '+W.srcKo(p):'계획 없음';
 function values(x){
  return [+x.grade+pad(x.class_no)+pad(x.student_no),x.name,x.nick,plan(x.plan),x.done+' / '+x.days,+x.new_n,x.rev_n?Math.round(100*x.rev_ok/x.rev_n)+'%':'—',Math.round(x.sec/60),+x.learned,+x.pearl,+x.late,x.last?new Date(Date.parse(x.last)+32400000).toISOString().slice(0,10):'—'];
 }
 function select(id,title,opts,n){return `<label>${title} <select id="${id}">${opts.map((o,i)=>`<option value="${i}" ${n===i?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`}
 function filters(){
  return `<div class="row filters">${select('grade','학년',grades,g)}${select('cls','반',['전체',...Array.from({length:12},(_,i)=>i+1+'반')],c)}
  ${select('period','기간',tab?['최근 1주','최근 한 달','전체']:['이번 주','지난주','이번 달','직접'],period)}
  ${!tab&&period===3?`<input aria-label="시작일" id="from" type="date" value="${esc(range[0])}"><input aria-label="마지막 날" id="to" type="date" value="${esc(range[1])}">`:''}
  ${btn('조회','load','','navy')}</div>`;
 }
 function frame(body){
  show(`<h1>교사 항해 일지</h1><div class="tabs">${titles.map((t,i)=>btn(t,'tab',i,i===tab?'on':'')).join('')}</div>
  ${!st.open?'<p>지금은 선생님만 볼 수 있어요.</p>':''}
  <section class="card">${tab!==2?filters():''}<div id="report" aria-live="polite">${body}</div></section>`);
  if(tab===2)return;
  $('#grade').onchange=e=>{g=+e.target.value;load()};
  $('#cls').onchange=e=>{c=+e.target.value;load()};
  $('#period').onchange=e=>{
   period=+e.target.value;if(!tab)range=[[mon,d],[W.plus(mon,-7),W.plus(mon,-1)],[month,d],range][period];load();
  };
 }
 async function load(){
  const n=++seq;
  if($('#from')&&period===3&&!tab){
   range=[$('#from').value,$('#to').value];
   if(!range[0]||!range[1]||range[0]>range[1])return toast('시작일과 마지막 날을 확인해요.');
  }
  frame('기록을 불러오고 있어요…');
  try{
   if(tab===0){const data=await T.list(...range);if(n!==seq)return;rows=data||[];table()}
   if(tab===1){const data=await T.top(g,c,[W.plus(d,-6),W.plus(d,-29),null][period]);if(n!==seq)return;top=data.filter(x=>W.word(x.id));misses()}
   if(tab===2){const data=await T.settings();if(n!==seq)return;settings=data;settings.rec||={};setup()}
  }catch(e){if(n===seq)frame(esc(e.message)+btn('다시 시도','load'))}
 }
 function table(){
  const val=x=>sort===4?x.done:sort===6?x.rev_n?x.rev_ok/x.rev_n:-1:sort===7?x.sec:values(x)[sort];
  filtered=rows.filter(x=>(!g||g===+x.grade)&&(!c||c===+x.class_no)).sort((x,y)=>dir*(typeof val(x)==='number'?val(x)-val(y):String(val(x)).localeCompare(String(val(y)),'ko',{numeric:true})));
  const active=filtered.filter(x=>x.days),avg=active.length?(active.reduce((a,b)=>a+b.new_n,0)/active.length).toFixed(1):0;
  $('#report').innerHTML=`<div class="row spread"><p>전체 ${filtered.length}명 · 계획 ${filtered.filter(x=>x.plan).length}명 · 공부 ${active.length}명 · 공부한 학생 평균 새 단어 ${avg}개</p>${btn('CSV 저장','csv')}</div>
  <div class="scrollTable"><table><thead><tr class="group"><th colspan="4"></th><th colspan="4">고른 기간</th><th colspan="4">지금까지</th></tr><tr>${columns.map((t,i)=>`<th><button data-act="sort" data-v="${i}">${t}${sort===i?dir>0?' ↑':' ↓':''}</button></th>`).join('')}</tr></thead>
  <tbody>${filtered.map((x,i)=>`<tr data-act="student" data-v="${i}">${values(x).map((v,j)=>`<td${j===3?' class="plan" title="'+esc(v)+'"':''}>${j===1?btn(esc(v),'student',i,'sm'):esc(j===11&&v!=='—'?W.dayKo(v):v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 }
 function csv(){
  const quote=v=>{let t=String(v??'');if(/^\s*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'};
  const data=[columns.map((t,i)=>t+span(i)),...filtered.map(values)].map(row=>row.map(quote).join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));a.download='Voyage-'+range.join('_')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }
 async function detail(i){
  const x=filtered[i],n=seq;
  const s=await T.student(x.email);if(n!==seq||!s)return;
  student=s;
  const all=[...s.words.values()].filter(r=>W.word(r.id)&&!r.known).sort((a,b)=>b.bad-a.bad);
  const line=r=>`<p>${en(W.word(r.id).w)} · ${esc(W.word(r.id).ko)} · 오답 ${+r.bad}회</p>`;
  modal(x.name+' · '+x.nick,`<p>${esc(plan(s.plan))}</p>${U.calendar(s)}<div id="dayInfo" role="status"></div><h3>많이 틀린 단어</h3>${all.filter(r=>r.bad>=2).slice(0,10).map(line).join('')||'아직 없어요.'}<details><summary>배운 단어 ${all.length}개</summary>${all.map(line).join('')}</details>`);
 }
 function misses(){
  $('#report').innerHTML=top.length?`<div class="row">${btn('크게 보기','board','','navy')}${btn('시험지 · 정답지 인쇄','paper')}</div>${top.map(x=>{
   const w=W.word(x.id);return `<article class="miss"><h3>${en(w.w)} · ${esc(w.ko)} <small>${+x.students}명이 틀렸어요</small></h3>${en(w.ex)}<br><small>${esc(w.exKo)}</small></article>`;
  }).join('')}`:'아직 기록이 없어요.';
 }
 function board(n){
  boardAt=(n+top.length)%top.length;
  const w=W.word(top[boardAt].id);
  dlg.classList.add('board');U.board=true;
  modal((boardAt+1)+' / '+top.length,`<div class="center"><h1>${en(w.w)}</h1>${btn('뜻 보기','meaning','','big navy')}<p>${en(w.ex)}</p><div class="row middle">${btn('← 이전','boardMove',-1)}${btn('발음','say',w.id)}${btn('다음 →','boardMove',1)}</div></div>`);
  U.key=e=>{if(e.key==='ArrowLeft')board(boardAt-1);if(e.key==='ArrowRight')board(boardAt+1)};
 }
 dlg.onclose=()=>{dlg.classList.remove('board');if(U.board){U.board=false;U.key=null}};
 U.leave=()=>{seq++;dlg.classList.remove('board');dlg.onclose=null};
 function setup(){
  const r=settings.rec[recGrade];
  const check=(key,t)=>`<label><input id="${key}" type="checkbox" ${settings[key]?'checked':''}>${t}</label>`;
  frame(`<h2>항해 설정</h2><div class="row">${check('open','학생에게 열기 (끄면 선생님만 볼 수 있어요)')}${check('allow_external','학교 밖 계정 허용')}</div>
  <div class="row">${['min','max'].map((k,i)=>`<label>하루 새 단어 ${i?'최대':'최소'} <input type="number" id="${k}" min="1" max="150" value="${+settings[k]}" required>개</label>`).join('')}${btn('설정 저장','saveSettings','','navy')}</div>
  <hr><h2>선생님 추천 계획</h2>${select('recGrade','학년',grades,recGrade)}<p>${r?esc(plan(r.plan)):'아직 추천 계획이 없어요.'}</p>
  <p class="muted">① 계획을 만들고 ② 한마디를 쓰고 ③ 추천 저장을 누르면 학생 첫 화면에 보여요.</p>
  <label>한마디 <textarea id="note" placeholder="예: 방학 동안 하루 10개씩 함께해요!">${esc(r?.note)}</textarea></label>
  <div class="row">${btn(r?'계획 수정':'계획 만들기','buildRec')}${r?btn('추천 저장','saveRec','','navy')+btn('추천 지우기','removeRec'):''}</div>`);
  $('#recGrade').onchange=e=>{recGrade=+e.target.value;setup()};
 }
 async function saveRec(remove=false){
  const rec={...(await T.settings()).rec};
  if(remove)delete rec[recGrade];else rec[recGrade]={...settings.rec[recGrade],note:$('#note').value};
  await T.saveSetting('rec',rec);settings.rec=rec;st.rec=rec[st.grade]||rec[0];setup();toast(remove?'추천을 지웠어요.':'추천을 저장했어요.');
 }
 bind({
  tab:v=>{tab=+v;period=0;range=[mon,d];load()},load,csv,student:detail,
  sort:v=>{dir=sort===+v?-dir:1;sort=+v;table()},
  date:v=>{const r=student.days.find(x=>x.day===v);$('#dayInfo').textContent=W.dayKo(v)+(r?' · 새 단어 '+r.new_n+'개 · 복습 '+r.rev_n+'개':' · 기록이 없어요.')},
  board:()=>board(0),boardMove:v=>board(boardAt+(+v)),meaning:(_,b)=>{b.textContent=W.word(top[boardAt].id).ko},
  paper:()=>U.printMenu(top.map(x=>x.id),'많이 틀린 단어'),
  async saveSettings(){
   if(!$('#min').reportValidity()||!$('#max').reportValidity())return;
   const v={min:+$('#min').value,max:+$('#max').value,open:$('#open').checked,allow_external:$('#allow_external').checked};
   if(v.min>v.max)return toast('최소 개수가 최대보다 커요.');
   for(const [k,x] of Object.entries(v))if(x!==settings[k]){await T.saveSetting(k,x);settings[k]=x;st[k]=x}
   setup();toast('설정을 저장했어요.');
  },
  buildRec:()=>{
   const note=$('#note').value,r=settings.rec[recGrade];
   window.VoyagePlan(U,{grade:recGrade,plan:r?.plan,cancel:setup,save:p=>{settings.rec[recGrade]={plan:p,note};setup();toast('한마디를 확인하고 추천 저장을 눌러요.')}});
  },saveRec:()=>saveRec(),removeRec:()=>saveRec(true)
 });
 load();
};
})();
