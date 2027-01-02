(function(){
'use strict';
window.VoyagePlan=function(U,teacher){
 const {W,A,st,$,esc,en,art,btn,show,bind,toast,meter,go,link}=U;
 const base=teacher?teacher.plan:st.plan;
 const hasProgress=st.day&&(st.day.new_n||st.day.known_n||st.day.rev_n);
 let p=structuredClone(W.fill(base)),step=1,mode='',grade=teacher?.grade||st.grade||1,book,round,known=[],preview=0,query='',limit=50;
 const clamp=()=>p.n=Math.min(st.max,Math.max(st.min,Math.round(p.n)||st.min));
 clamp();
 const routes=[
 ['vt','compass','어휘 레벨로',st.vt?'내 검사 결과로 시작해요':'검사 결과로 단계를 찾아요'],
 ['self','map','내가 정하기','10단계 미리 보기 · 1분 확인'],
 ['book','chest','학년과 단어장','교과서와 단어장에서 골라요'],
 ['topic','isle-02','주제로','좋아하는 주제를 모아요'],
 ['mine','bottle','직접 담기','찾아서 만드는 나만의 단어장']
 ];
 const info=()=>W.estimate(p,teacher?{...st,words:new Map()}:st);
 // 같은 단어가 뜻을 나눠 두 번 나오면 뜻도 함께 보여 줘요
 const name=(i,ids)=>{const w=W.word(i);return en(w.w)+(ids.some(j=>j!==i&&W.word(j).w===w.w)?` <small>${esc(w.ko.split(',')[0])}</small>`:'')};
 const pick=(text,act,v,on)=>btn(text,act,v,on?'on':'',`aria-pressed="${!!on}"`);
 function draw(keep=false){
  const title=step===2?'하루 몇 개씩 만날까요?':step===3?'어떻게 공부할까요?':mode?routes.find(r=>r[0]===mode)?.[2]||'1분 확인':teacher?'추천 항로 만들기':base?'계획 바꾸기':'선장님, 어디로 떠날까요?';
  const body=step===2?amount():step===3?methods():mode?choose():menu();
  show(`<div class="planner"><div class="steps">${['항로','하루 분량','공부 방법'].map((s,i)=>`<span class="${step===i+1?'current':''}">${i+1}　${s}</span>`).join('')}</div>
  <div class="row spread heading"><h1>${title}</h1>${step===1&&!mode&&U.hasLook()?`<span class="mini">${U.boat(66)}</span>`:''}${step>1||mode?btn('← 이전','back'):teacher?btn('취소','cancel'):base?link('닫기',''):''}</div>
  ${body}${step===1&&mode&&mode!=='quick'&&(mode!=='vt'||st.vt)?`<div class="foot row spread"><b>${info().stage?`${info().stage.lv}단계 단어 ${info().stage.left}개부터`:`선택한 단어 ${info().total}개`}</b>${btn('하루 분량 고르기 →','step',2,'navy')}</div>`:''}</div>`,keep);
  if($('#find')){$('#find').oninput=e=>{query=e.target.value;results()};results()}
  if($('#count'))$('#count').oninput=e=>{
   const v=+e.target.value;if(!Number.isInteger(v)||v<st.min||v>st.max)return;
   p.n=v;$('#forecast').innerHTML=forecast();document.querySelectorAll('[data-act=n]').forEach(b=>{b.classList.toggle('on',+b.dataset.v===v);b.setAttribute('aria-pressed',String(+b.dataset.v===v))});
  };
  if($('#settings'))$('#settings').onchange=e=>{
   const el=e.target,[group,k]=el.name.split('.'),v=el.type==='checkbox'?el.checked:el.value;
   (k?p[group]:p)[k||group]=['set','rev'].includes(group)?+v:v;
   $('#overview').innerHTML=overview();
  };
 }
 function menu(){
  return `${!st.open?'<p>지금은 선생님만 볼 수 있어요.</p>':''}
  ${base?`<section class="card"><h2>${esc(W.srcKo(p))} · 하루 ${p.n}개</h2><p>배운 단어 기록은 그대로 남아요.${!teacher&&hasProgress?' 오늘 풀기 시작한 목록은 그대로예요. 새 항로는 내일부터 시작해요.':''}</p><div class="row">${btn('하루 분량 바꾸기','step',2)}${btn('공부 방법 바꾸기','step',3)}</div></section>`:''}
  ${!teacher&&st.rec?.plan?btn(`${U.mate('cheer',70)}<span>선생님 추천 · ${esc(W.srcKo(st.rec.plan))}<small>${esc(st.rec.note)}</small></span>→`,'recommend','','route rec'):''}
  <div class="chart"><div class="intro center">${U.mate('hello',174)}<h2>${U.hasLook()?'내 캐릭터와':'오티와'} 함께 출항해요!</h2><p>첫 항로를 골라요.<br>나중에 바꿔도 괜찮아요.</p></div>
  <div class="routes">${routes.map(([id,img,t,s])=>btn(`${art(img,64)}<span>${t}<small>${s}</small></span><b>→</b>`,'mode',id,'route')).join('')}</div></div>`;
 }
 function select(m){
  mode=m;preview=0;round=null;limit=50;
  if(m==='quick'){round=W.quick(grade);known=[]}
  if(m==='vt'&&!st.vt)return draw();
  const t=['vt','self','quick'].includes(m)?'level':m;
  if(t!==p.src.t){p.src={level:{t,lv:3},book:{t,books:[]},mine:{t,ids:[]},topic:{t,cats:[],lv:[1,10]}}[t];p.skip=[];p.order=t==='book'?'book':'easy'}
  if(m==='vt'&&p.src.by!=='vt')p.src.lv=W.recommend(st.vt).lv;
  if(t==='level')p.src.by=m;
  if(m==='book'){
   const b=W.books.find(x=>x.id===p.src.books[0]?.id);
   if(b)grade=b.grade;book=b||W.books.find(x=>x.grade===grade);
  }
  draw();
 }
 function choose(){
  const s=p.src;
  if(mode==='quick')return `<section class="card center"><p>${round.round}번째 · 뜻을 아는 단어만 눌러요.</p><div class="twocol">${round.words.map(w=>pick(en(w.w),'known',w.id,known.includes(w.id))).join('')}</div>${btn(known.length?'선택 완료 · '+known.length+'개':'모두 처음 봐요','check','','navy big')}</section>`;
  if(mode==='vt'&&!st.vt)return `<div class="card center">${art('compass',120)}<p>${en('MY Vocab Test')}에서 내 어휘 레벨을 재고 오면 딱 맞는 단계를 골라 줘요.</p><div class="row middle"><a class="btn navy" href="../vocab/" target="_blank" rel="noopener">어휘 레벨 재기 ↗</a>${btn('대신 1분 확인하기','mode','quick')}${btn('결과 불러오기','reload')}</div></div>`;
  if(s.t==='level'){
   const r=mode==='vt'?W.recommend(st.vt):null,L=W.levels[s.lv-1];
   return `<section class="card">${r?`<p>어휘 크기 ${(+st.vt.size).toLocaleString()}개 · ${en(st.vt.cefr)} ${esc(st.vt.sub)}</p><h2>${r.lv}단계부터 추천해요</h2><small>단계마다 뜻을 알 것 같은 단어 (예상)</small>`:`<div class="row spread"><p>${round?.lv?round.lv+'단계부터 추천해요. ':''}모르는 단어가 절반쯤이면 딱 좋아요.</p>${btn('잘 모르겠어요 → 1분 확인','mode','quick','sm')}</div>`}
   <div class="levels">${W.levels.map(l=>pick(`<b>${l.n}단계 · ${esc(l.name)}</b><small>${en(l.cefr)} · ${l.ids.length}개</small>${r?meter(r.know[l.n-1],1)+Math.round(r.know[l.n-1]*100)+'%'+(r.lv===l.n?' ★ 추천':''):''}`,'lv',l.n,l.n===s.lv)).join('')}</div>
   <div class="row spread">${btn('←','prevLv',-1,'','aria-label="앞 단계"')}<b>${+s.lv}단계부터 시작</b>${btn('→','prevLv',1,'','aria-label="뒤 단계"')}</div>
   <div class="samples">${W.shuffle(L.ids,preview).slice(0,6).map(i=>en(W.word(i).w)).join('')}</div>${btn('다른 단어 보기','preview')}</section>`;
  }
  if(s.t==='book'){
   const ls=s.books.find(x=>x.id===book?.id)?.ls||[],ids=W.planIds({...p,skip:[],phr:true});
   return `<section class="card"><div class="tabs">${[1,2,3,0].map(g=>pick(g?g+'학년':'교육과정','grade',g,g===grade)).join('')}</div>
   <div class="row">${W.books.map((b,i)=>b.grade===grade?pick(esc(b.title)+(s.books.some(x=>x.id===b.id)?' ✓':''),'book',i,b===book):'').join('')}</div>
   ${book?`<h3>단원 고르기 · 여러 책을 함께 골라도 돼요</h3><div class="row">${pick('전체','all','',ls.length===book.lessons.length)}${book.lessons.map((l,i)=>pick(esc(l.n+book.unit),'lesson',i,ls.includes(l.n))).join('')}</div>`:''}
   <h3>${esc(W.srcKo(p))}</h3><p>아는 단어는 눌러서 빼요. 다시 누르면 돌아와요.</p>
   <div class="row">${ids.slice(0,limit).map(i=>pick(name(i,ids),'skip',i,!p.skip.includes(i))).join('')}</div>${ids.length>limit?btn('50개 더 보기','extra'):''}</section>`;
  }
  if(s.t==='topic')return `<div class="card"><div class="row spread"><b>단계 범위</b>${[0,1].map(j=>`<label>${j?'끝':'시작'} <select aria-label="${j?'끝':'시작'} 단계" onchange="window.Voyage.range(${j},+this.value)">${W.levels.map(l=>`<option value="${l.n}" ${s.lv[j]===l.n?'selected':''}>${l.n}단계</option>`).join('')}</select></label>`).join('')}</div><h3>주제는 여러 개 골라도 돼요.</h3><div class="topics">${W.topics.map((t,i)=>pick(`${esc(t.ko)} <small>${+t.n}개</small>`,'topic',i,s.cats.includes(t.id))).join('')}</div></div>`;
  return `<section class="card"><label>영어나 한국어로 찾아요 <input id="find" type="search" value="${esc(query)}"></label><div id="matches" class="row"></div><h3>담은 단어 ${s.ids.length}개 · 최소 5개</h3><div class="row">${s.ids.filter(W.word).map(id=>btn(en(W.word(id).w)+' ×','mine',id)).join('')}</div></section>`;
 }
 function results(){
  const found=W.find(query);$('#matches').innerHTML=found.map(w=>pick(en(w.w)+' '+esc(w.ko),'mine',w.id,p.src.ids.includes(w.id))).join('')||(query?'찾은 단어가 없어요.':'');
 }
 const arrive=d=>esc(d.slice(0,4))+'년 '+W.dayKo(d)+'에 도착';
 function forecast(){
  const e=info();
  return `<div class="voyageStrip"><div style="left:${5+60*(p.n-st.min)/Math.max(1,st.max-st.min)}%">${U.boat(84)}</div>${art('isle-01',102)}</div><h2>하루 약 ${e.min}분</h2><p>${e.stage?`${e.stage.lv}단계 ${e.stage.left}개 · ${arrive(e.stage.end)}<br><small>다 배우면 ${e.stage.lv<10?'다음 단계로 저절로 이어져요':'모든 단계를 마쳐요'}</small>`:e.left?`${e.left}개 남음 · ${arrive(e.end)}`:'모두 배웠어요'}</p>${p.n>=30?`<p>복습도 하루 ${e.rev}개쯤 생겨요.</p>`:''}`;
 }
 function amount(){
  return `<section class="card center"><div class="row middle">${W.presets.filter(n=>n>=st.min&&n<=st.max).map(n=>pick(n+'개','n',n,n===p.n)).join('')}<label>직접 <input type="number" id="count" min="${+st.min}" max="${+st.max}" value="${p.n}" required>개</label></div>
  <div id="forecast" aria-live="polite">${forecast()}</div><h3>공부하는 요일</h3><div class="week">${[...'월화수목금토일'].map((d,i)=>pick(d,'day',i+1,p.days.includes(i+1))).join('')}</div><div class="row middle">${btn('매일','days',7)}${btn('평일','days',5)}</div></section><div class="center">${btn('공부 방법 고르기 →','step',3,'big navy')}</div>`;
 }
 function overview(){return `<h2>${esc(W.srcKo(p))}</h2><p>${W.daysKo(p.days)} · 하루 ${p.n}개 · 약 ${info().min}분</p><span class="pill">${p.set?'한 묶음 '+(+p.set)+'개':'한꺼번에'} · 복습은 ${p.revFirst?'먼저':'나중에'} · 하루 복습 최대 ${+p.rev}개</span>`}
 function methods(){
  const val=key=>key.split('.').reduce((obj,k)=>obj[k],p);
  const check=(k,t)=>`<label><input type="checkbox" name="${k}" ${val(k)?'checked':''}>${t}</label>`;
  const select=(k,t,opts)=>`<label>${t} <select name="${k}">${Object.entries(opts).map(([v,l])=>`<option value="${v}" ${String(val(k))===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
  return `<section class="card hero center">${U.boat(116)}<div id="overview">${overview()}</div></section>
  <details class="card" id="settings"><summary>공부 방법 자세히 바꾸기</summary><h3>단어와 복습</h3><p class="muted">한 묶음을 카드로 익힌 다음 바로 문제를 풀어요.</p><div class="row">
  ${select('order','순서',{easy:'쉬운 것부터',...(['book','mine'].includes(p.src.t)?{book:p.src.t==='mine'?'담은 순서':'책 순서'}:{}),mix:'섞어서'})}
  ${select('set','한 묶음',{5:'5개씩',10:'10개씩',0:'한꺼번에'})}
  ${p.src.t!=='mine'?check('phr','숙어도 함께'):''}${check('revFirst','복습 먼저')}
  ${select('rev','하루 복습 최대',{20:'20개',40:'40개',60:'60개',100:'100개'})}</div>
  <h3>문제 종류</h3><div class="row">${check('q.listen','듣기')}${check('q.cloze','예문 빈칸')}${check('q.def','영영풀이')}${select('q.spell','철자',{tile:'글자 맞추기',type:'직접 쓰기',off:'안 함'})}</div>
  <h3>단어 카드</h3><div class="row">${check('card.auto','발음 자동 재생')}${check('card.hide','뜻 가리고 떠올리기')}${check('card.def','영영풀이 보기')}</div></details>
  <div class="center">${base&&!teacher?`<p>배운 단어 기록은 그대로 남아요.${hasProgress?' 오늘 목록은 그대로 두고 새 단어는 내일부터 바뀌어요.':''}</p>`:''}${btn(teacher?'추천에 담기':base?'계획 저장하기':'이대로 출항!','savePlan','','navy big')}</div>`;
 }
 function toggle(a,v){if(a.includes(v))a.splice(a.indexOf(v),1);else a.push(v)}
 function lessons(i){
  const a=p.src.books;let b=a.find(x=>x.id===book.id);
  if(!b){b={id:book.id,ls:[]};a.push(b)}
  if(i==null)b.ls=b.ls.length===book.lessons.length?[]:book.lessons.map(l=>l.n);
  else toggle(b.ls,book.lessons[i].n);
  p.src.books=a.filter(x=>x.ls.length);draw(true);
 }
 function valid(){
  if(p.src.t==='mine'&&p.src.ids.length<5){toast('단어를 5개 이상 담아 주세요.');return false}
  if(!info().total){toast('배울 단어를 골라 주세요. 숙어 설정도 확인해요.');return false}
  return true;
 }
 U.range=(j,v)=>{const l=p.src.lv;l[j]=v;if(l[0]>l[1])l[1-j]=v;draw(true)};
 bind({
  mode:select,cancel:()=>teacher.cancel(),back:()=>{if(step>1)step--;else mode='';draw()},
  step:v=>{if($('#count')&&!$('#count').reportValidity())return;if(!valid())return;step=+v;draw()},
  recommend:()=>{p=structuredClone(W.fill(st.rec.plan));clamp();mode='';step=3;draw()},
  lv:v=>{p.src.lv=+v;preview=0;draw(true)},prevLv:v=>{p.src.lv=Math.max(1,Math.min(10,p.src.lv+(+v)));draw(true)},preview:()=>{preview++;draw(true)},
  known:v=>{toggle(known,+v);draw(true)},check:()=>{round.answer(known.length);known=[];if(round.lv){mode='self';p.src.lv=round.lv}draw()},
  grade:v=>{grade=+v;book=W.books.find(b=>b.grade===grade);draw(true)},book:i=>{book=W.books[i];draw(true)},
  all:()=>lessons(),lesson:lessons,skip:i=>{toggle(p.skip,+i);draw(true)},extra:()=>{limit+=50;draw(true)},
  topic:i=>{toggle(p.src.cats,W.topics[i].id);draw(true)},mine:i=>{toggle(p.src.ids,+i);draw(true)},
  n:v=>{p.n=+v;draw(true)},days:v=>{p.days=[1,2,3,4,5,6,7].slice(0,+v);draw(true)},
  day:v=>{if(p.days.length===1&&p.days.includes(+v))return toast('하루 이상 골라 주세요.');toggle(p.days,+v);draw(true)},
  async savePlan(_,b){
   if(!valid())return;
   if(teacher)return teacher.save(p);
   b.disabled=true;b.textContent='저장하고 있어요…';
   try{await A.savePlan(p);history.replaceState(null,'','#/');await U.boot()}catch(e){draw();throw e}
  }
 });
 draw();
};
})();
