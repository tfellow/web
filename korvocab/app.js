const $=s=>document.querySelector(s);
// 로그인·저장은 account.js(KV), 교사 화면은 teacher.js에 있어요.
const main=$('#main'),dialog=$('dialog');
const kinds=['뜻 고르기','빈칸 채우기','유의어 찾기','올바른 쓰임','개념 이해','어휘 구별','반의어 찾기'];
const prompts=['밑줄 친 말의 뜻으로 가장 알맞은 것은?','빈칸에 들어갈 가장 알맞은 말은?','밑줄 친 말과 뜻이 가장 가까운 것은?','다음 말의 쓰임이 올바른 문장은?','설명에 해당하는 말은?','빈칸에 들어갈 가장 알맞은 말은?','밑줄 친 말과 뜻이 반대인 것은?'];
const stages=['기초 탐색','수준 확인','세부 진단'];
let session=null,report=null,onlyWrong=false,screen='login';
function render(where,content){
 screen=where;
 main.innerHTML=content;
 main.focus({preventScroll:true});
 window.scrollTo(0,0);
}
const line=(key,text,size=19)=>icon(key,size)+text;
const btn=(action,text,style='',extra='')=>`<button class="${style}" data-do="${action}" ${extra}>${text}</button>`;
const back=(action,text)=>btn(action,line('back',text),'textBtn');
const ranges=['초등 기초~심화','중등 입문~발전','중등 심화~고등 기초','고등 기본~수능 기본','수능 심화~학술 어휘'];
const progress=()=>`<div class="plants">${levels.map((name,i)=>btn('band',plant(i)+`<div><small>Lv.${4*i+1}–${4*i+4}</small><strong>${name}</strong></div><span class="range">${ranges[i]}${icon('next',15)}</span>`,'level','data-i="'+i+'" aria-haspopup="dialog"')).join('')}</div>`;
const day=KV.fmt;
function menu(){
 $('nav').innerHTML=btn('help',line('help','도움말',20))+(KV.email?btn('history',line('history','학습 기록',20))+(KV.admin?btn('teacher',line('bars','교사',20)):'')+btn('logout',line('exit','로그아웃',20)):'');
}
// 첫 화면. 로그인 전에는 시작 버튼 자리에 구글 로그인 버튼이 나와요.
function home(message=''){
 session=report=null;
 menu();
 const run=KV.email&&KV.run(),can=KV.canStart(),last=KV.records[0];
 let notice=message?`<p class="notice warn" role="alert">${esc(message)}</p>`:'';
 if(KV.email&&!run&&!can.ok)notice+=`<p class="notice">${can.msg}</p>`;
 if(run)notice+=`<div class="notice row"><span>풀던 검사가 있어요. ${run.list.filter(a=>a.pick!==null).length}문항까지 풀었어요.</span>${btn('restart','처음부터 다시','textBtn')}</div>`;
 if(last)notice+=btn('open',plant(band(last.level))+`<span><small>나의 최근 결과 · ${day(last.date)}</small><strong>${label(last.level)} · ${scale[last.level-1]}</strong></span><b>결과 보기</b>`+icon('next'),'record latest','data-i="0"');
 render('home',$('#hero').innerHTML+notice+`<section class="ladder"><div class="row"><h2>어휘력 20레벨 안내</h2>${btn('criteria',line('info','레벨 산정 기준',17),'textBtn')}</div><p class="guideHint">단계를 누르면 레벨별 설명과 예시 어휘를 볼 수 있어요.</p>${progress()}</section>`);
 $('.meta').innerHTML='<span>'+line('file','총 30문항')+'</span><b></b><span>'+line('time','약 8~10분')+'</span>';
 $('.kicker').insertAdjacentHTML('afterbegin',icon('leaf',17));
 const go=$('.start');
 if(!KV.email){
  go.outerHTML='<div class="loginBox"><div id="gsi" aria-label="구글 로그인"></div><small>학교 구글 계정(@smy.ms.kr)으로 로그인하면 시작해요.</small></div>';
  return KV.loginButton($('#gsi'));
 }
 if(run){go.dataset.do='resume';go.textContent='이어서 풀기'}
 else if(!can.ok){go.disabled=true;go.textContent=can.short;return}
 go.insertAdjacentHTML('beforeend',icon('arrow',23));
}
const criteria=`<p>씨앗부터 숲까지 다섯 단계가 있고, 한 단계마다 네 개의 레벨이 있어요. 총 30문항을 풀면 나에게 맞는 학습 수준을 추정해요.</p>
<div class="rules"><div>1~10번<strong>여러 난이도로 탐색</strong></div><div>11~20번<strong>예상 수준 주변을 확인</strong></div><div>21~30번<strong>인접 레벨을 세밀하게 비교</strong></div></div>
<p>각 묶음에서 다섯 영역을 두 문항씩 풀어요. 정답과 오답이 나온 문항의 난이도를 함께 살펴, 응답 패턴에 가장 잘 맞는 레벨을 골라요.</p>
<p class="muted">예상 범위가 넓으면 여러 레벨이 비슷하게 맞는다는 뜻이에요. 말숲의 자체 추정치이며, 공인 등급이나 실제 학년을 판정하지 않아요.</p>
<details><summary>어휘 출처와 계산 방법 ${icon('next')}</summary>
<p>국립국어원(2023) 「국어 기초 어휘 선정 및 어휘 등급화 연구」의 공개 목록을 가공했어요. 200개 중 150개는 표제어, 5개는 관련어를 확인했어요.</p>
<p>김광해(2003) 『등급별 국어교육용 어휘』의 7등급 구분을 참고했어요. 개별 등급은 서울대 국어교육연구소가 적용 예로 제시한 20개만 반영했고, 그중 19개는 국립국어원 자료와 겹쳐요.</p>
<p>문맥과 보기 난도를 고려한 초안에서 출발해요. 국립국어원 1~5등급은 1·2·4·6·10으로, 김광해 체계의 1~5등급은 1·2·4·8·13으로 대응시켜요. 초안과의 차이에 각각 15%, 20%를 곱해 더한 뒤 반올림해 최대 한 레벨 조정해요. 미확인 등급은 계산에서 빼요.</p>
<p>각 후보 레벨에 같은 가중치로 시작하고, 찍어서 맞힐 확률 25%와 실수 확률 2%를 가정해 응답마다 가중치를 갱신해요. 가운데 80%에 해당하는 구간과 최종 레벨을 포함해 예상 범위를 표시해요. 실제 학생 집단으로 검증하기 전의 모형이에요.</p>
<a href="https://www.korean.go.kr/front/reportData/reportDataView.do?report_seq=1160" target="_blank" rel="noopener noreferrer">국립국어원 공개 목록 · 공공누리 제1유형</a><br>
<a href="https://dl.nanet.go.kr/detail/MONO1200401806" target="_blank" rel="noopener noreferrer">김광해 저서 · 국회도서관</a><br>
<a href="https://www.playsw.or.kr/file/static/6584#page=5" target="_blank" rel="noopener noreferrer">서울대 국어교육연구소(2023) 표 2</a></details>`;
function showBand(i){
 const active=screen==='result'&&report?.answers.length===30?measure(report.answers).level:0;
 const switching=dialog.open;
 const content=`<div class="bandTabs">${levels.map((l,j)=>btn('band',l,'','data-i="'+j+'" aria-pressed="'+(i===j)+'"')).join('')}</div>
 <div class="bandList">${scale.slice(i*4,i*4+4).map((desc,j)=>{
 const n=i*4+j+1;
 const [skill,...words]=levelGuide[n-1];
 return `<div${n===active?' class="currentLevel" aria-current="true"':''}><b>${label(n)}${n===active?' · 내 레벨':''}</b><span>${desc}</span><p>${skill}</p><small>예시　${words.join(' · ')}</small></div>`;
 }).join('')}</div><p class="muted">학교급은 어휘 난이도를 가늠하기 위한 참고예요. 실제 학년이나 수능 성적을 판정하지 않아요.</p>`;
 popup('레벨별 어휘 안내',content);
 if(switching)dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function popup(title,body,actions=btn('close','확인','primary')){
 dialog.innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2>${btn('close',icon('close',23),'round','aria-label="닫기"')}</div>${body}<div class="actions">${actions}</div>`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function historyView(){
 session=report=null;
 render('history',`<section class="narrow">${back('home','처음으로')}<div class="panel"><h1>학습 기록</h1><p class="muted">내 계정에 저장돼서 다른 기기에서도 볼 수 있어요.</p>
 ${KV.records.length?KV.records.map(({level,count,date},i)=>btn('open',plant(band(level))+`<span><strong>${label(level)}</strong><small>${new Date(date).toLocaleString('ko-KR',{year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small></span><b>${count} / 30</b>`+icon('next'),'record','data-i="'+i+'"')).join(''):`<div class="empty">${plant(1)}<h2>아직 학습 기록이 없어요.</h2><p>테스트를 마치면 레벨과 풀이가 저장돼요.</p>${KV.canStart().ok?btn('start','테스트 시작하기'+icon('arrow'),'primary'):''}</div>`}</div></section>`);
}
function makeRound(items){
 return draw(items,KV.records[0]?.answers.map(a=>a.id));
}
function start(retry=false){
 if(!retry&&!KV.canStart().ok)return home();
 const list=retry?report.answers.filter(a=>!correct(a)).map(({id})=>({id,order:shuffle([0,1,2,3]),pick:null})):makeRound([]);
 session={retry,list,pos:0};
 question();
}
function resume(){
 session=KV.run();
 session?question():home();
}
// 문항마다 보고 있던 시간을 더해요. 자리를 비운 시간이 섞이지 않게 한 번에 5분까지만.
let shown=0;
function clock(){
 const a=session.list[session.pos];
 a.ms=(a.ms||0)+Math.min(Date.now()-shown,3e5);shown=Date.now();
}
const keep=()=>{if(!session.retry)KV.keepRun({retry:false,list:session.list,pos:session.pos})};
function sentence(q,show=false){
 return q.before+(q.focus===undefined?'':[1,5].includes(q.type)&&!show?'<span class="blank" aria-label="빈칸">　　　</span>':'<mark>'+q.focus+'</mark>')+(q.after||'');
}
function question(){
 const {list,pos,retry}=session, a=list[pos],q=byId.get(a.id);
 const total=retry?list.length:30, first=retry?pos===0:pos%10===0;
 const next=pos===total-1?(retry?'복습 결과 보기':'결과 보기'):(!retry&&(pos+1)%10===0?'다음 묶음으로':'다음 문제');
 const caption=retry?'오답 다시 풀기':`${Math.floor(pos/10)+1}단계 · ${stages[Math.floor(pos/10)]}`;
 render('quiz',`<section class="narrow"><div class="row status"><b>${caption}</b>${btn('leave',line('close','그만두기',17),'textBtn')}</div>
 <div class="panel question"><div class="row"><span class="pill">${kinds[q.type]}</span><b class="counter">${pos+1} <small>/ ${total}</small></b></div>
 <div class="track"><div style="width:${100*(pos+1)/total}%"></div></div>
 <h1>${prompts[q.type]}</h1>
 <p class="example">${sentence(q)}</p><div class="choices">${a.order.map((c,i)=>btn('choose','<span>'+(i+1)+'</span>'+q.choices[c],'option','aria-pressed="'+(a.pick===c)+'" data-i="'+c+'"')).join('')}</div>
 <div class="row footer">${btn('prev',line('back','이전 문제'),'secondary',first?'disabled':'')}${btn('next',next+icon('arrow'),'primary',a.pick===null?'disabled':'')}</div></div>
 <p class="note">${retry?'복습 결과는 기존 레벨에 영향을 주지 않아요.':'같은 묶음 안에서는 답을 바꿀 수 있어요.'}</p></section>`);
 shown=Date.now();keep();
}
function next(){
 const s=session;
 if(s.list[s.pos].pick===null)return;
 clock();
 if(s.pos<s.list.length-1){s.pos++;return question()}
 if(!s.retry&&s.list.length<30){
   s.list.push(...makeRound(s.list));s.pos++;return question();
 }
 if(s.retry){
  const list=s.list;
  session=null;
  render('review',`<section class="narrow">${back('result','레벨 결과로')}<div class="panel"><h1>복습 완료</h1><p>${list.length}문항 중 <b>${list.filter(correct).length}문항</b>을 맞혔어요.</p>${list.map(explain).join('')}${btn('result','레벨 결과로 돌아가기','primary wide')}</div></section>`);return;
 }
 const answers=s.list.map(({id,pick,ms})=>({id,pick,ms}));
 session=null;
 const rec=KV.finish(answers);
 report={...rec,old:false};onlyWrong=answers.some(a=>!correct(a));result();
}
const advice=[
 '생활 속에서 자주 듣는 낱말부터 시작해 보세요. 오늘 배운 낱말 세 개로 짧은 일기를 써 보세요.',
 '지문에서 낱말의 뜻을 짐작하게 해 준 표현을 찾아 밑줄을 그어 보세요.',
 '교과서의 핵심 어휘를 내 말로 풀어 쓰고, 비슷한 말과 어떻게 다른지 비교해 보세요.',
 '설명문에서 추상적인 개념을 찾아 구체적인 예를 하나씩 붙여 보세요.',
 '서로 다른 분야의 글을 읽으며 같은 낱말이 문맥에 따라 어떻게 달리 쓰이는지 비교해 보세요.'
];
function explain(a,i){
 const q=byId.get(a.id),ok=correct(a);
 const [n,k,related]=reference[q.word]||[];
 const sourceInfo=[n?'국립국어원 '+n+'등급'+(related?' (‘'+related+'’ 기준)':''):'',k?'김광해 체계 적용 예 '+k+'등급':''].filter(Boolean).join(' · ');
 return `<details class="${ok?'good':'miss'}"><summary>${icon(ok?'check':'close',19)}<span>${i+1}. ${q.word}</span><small>${ok?'정답':'오답'}</small>${icon('next',17)}</summary>
 <div class="explain"><small>문항 Lv.${q.difficulty} · ${areas[q.area]} · ${kinds[q.type]}</small><p>${sentence(q,true)}</p>
 ${ok?'':'<p class="mistake">내 답　'+q.choices[a.pick]+'</p>'}<p><b>정답　${q.choices[0]}</b>${q.type===1?' · '+q.meaning:''}</p><p>${q.hint}</p><small>${sourceInfo||"말숲 자체 선정 어휘"}</small></div></details>`;
}
function reviewList(){
 const items=report.answers;
 $('#items').innerHTML=items.map((a,i)=>onlyWrong&&correct(a)?'':explain(a,i)).join('');
 document.querySelectorAll('[data-do="filter"]').forEach(el=>el.setAttribute('aria-pressed',Boolean(+el.dataset.i)===onlyWrong));
}
function areaStats(answers){
 return areas.map((name,i)=>{
 const items=answers.filter(a=>byId.get(a.id).area===i);
 return {name,score:items.filter(correct).length,total:items.length};
 });
}
function profile(answers){
 const {level,count,lo,hi}=measure(answers);
 const stats=areaStats(answers);
 const low=Math.min(...stats.map(s=>s.score));
 const focus=stats.filter(s=>s.score===low).map(s=>s.name);
 return `<div class="scorehead">${plant(band(level))}<div><small>${report?.who?'어휘력 레벨':'나의 어휘력 레벨'}</small>
 <h1>${label(level)}</h1><b>${scale[level-1]} 어휘</b></div></div>
 <div class="levelMeaning"><p>${levelGuide[level-1][0]}</p>${btn('band','레벨별 설명과 예시 보기'+icon('next',16),'textBtn','data-i="'+band(level)+'" aria-haspopup="dialog"')}</div>
 <div class="meter" aria-label="전체 20레벨 중 ${level}레벨">${scale.map((_,i)=>'<i class="'+(i<level?'filled':'')+'"></i>').join('')}</div>
 <div class="row limits"><span>예상 범위 <b>Lv.${lo}${hi===lo?'':'~'+hi}</b></span><span>정답 <b>${count} / 30</b></span></div>
 <div class="row areaTitle"><h2>영역별 결과</h2>${btn('criteria',line('info','산정 기준',17),'textBtn')}</div>
 ${stats.map(s=>`<div class="domain"><strong>${s.name}</strong><div><i style="width:${100*s.score/s.total}%"></i></div><small>${s.score}/${s.total}</small><b>${Math.round(100*s.score/s.total)}%</b></div>`).join('')}
 <p class="muted caution">이번에 푼 문항의 정답률이에요. 학습용 추정치로 실제 학년이나 공인 등급을 뜻하지 않아요.</p>
 <div class="tip"><b>${level===20?'최고 레벨 · 심화 학습':'다음 목표　Lv.'+(level+1)+' · '+scale[level]}</b>
 <p>${count<30&&focus.length<3?focus.join(' · ')+' 영역부터 복습해 보세요. ':''}${advice[band(level)]}</p>
 ${count<30?'<p>복습할 어휘　'+answers.filter(a=>!correct(a)).map(a=>byId.get(a.id).word).slice(0,5).join(', ')+(30-count>5?' 외 '+(25-count)+'개':'')+'</p>':''}</div>`;
}
// report.who가 있으면 교사가 학생 결과를 보는 중이에요.
function result(){
 const {answers,old,who}=report;
 const missed=answers.filter(a=>!correct(a));
 const can=!who&&KV.canStart();
 render('result',`<section class="narrow">${who?back('teacher','교사 화면으로'):old?back('history','학습 기록'):back('home','처음으로')}
 <div class="panel results">${who||old?`<p class="muted resultWho">${who?'<b>'+esc(who)+'</b> · ':''}${day(report.date)}</p>`:''}${profile(answers)}
 ${who?'':`<div class="actions">${can.ok?btn('start','새 테스트',missed.length?'secondary':'primary'):''}${missed.length?btn('retry','오답 다시 풀기'+icon('arrow'),'primary'):''}</div>
 <p class="note" id="saveNote" role="status"></p>${can.ok?'':'<p class="note">'+can.msg+'</p>'}`}</div>
 <div class="panel solutions"><div class="row"><h2>문항별 풀이</h2><div class="tabs">${btn('filter','전체','', 'data-i="0"')}${missed.length?btn('filter','오답 '+missed.length,'','data-i="1"'):''}</div></div><div id="items"></div></div></section>`);
 reviewList();
 if(!who&&!old)saveNote();
}
const saveNote=()=>{const n=$('#saveNote');if(n)n.textContent=KV.note};
function act(a,i){
 if(session&&['home','history','leave'].includes(a)){
  const dest=a==='leave'?(session.retry?'result':'home'):a;
  popup('풀이를 그만둘까요?',session.retry?'<p>복습 중이던 답은 저장되지 않아요.</p>':'<p>풀던 곳까지 이 기기에 남아요. 나중에 이어서 풀 수 있어요.</p>',btn('close','계속 풀기','secondary')+btn('exit','그만두기','primary','data-to="'+dest+'"'));return;
 }
 switch(a){
 case 'start':return start();
 case 'resume':return resume();
 case 'restart':return popup('처음부터 다시 풀까요?','<p>풀던 답은 지워지고 새 문제가 나와요.</p>',btn('close','취소','secondary')+btn('confirmRestart','처음부터 다시','primary'));
 case 'confirmRestart':dialog.close();KV.keepRun(null);return start();
 case 'reload':return location.reload();
 case 'logout':return KV.logout();
 case 'teacher':if(location.hash==='#/teacher')return route();location.hash='#/teacher';return;
 case 'retry':return start(true);
 case 'history':return historyView();
 case 'open':report={...KV.records[i],old:true};onlyWrong=report.answers.some(a=>!correct(a));return result();
 case 'result':return result();
 case 'filter':onlyWrong=!!i;return reviewList();
 case 'home':if(location.hash){location.hash='';return}return home();
 case 'close':return dialog.close();
 case 'help':return popup('이용 방법','<p>시간제한 없이 10문항씩 세 묶음을 풀어요. 각 묶음이 끝나면 지금까지의 답에 맞춰 다음 문제가 정해져요.</p><p>문맥 속 뜻과 빈칸, 유의어와 반의어, 올바른 쓰임, 개념, 헷갈리는 어휘를 살펴봐요. 보기를 누르거나 숫자 키 1~4로 골라요.</p><p>같은 묶음 안에서는 답을 바꿀 수 있어요. 모두 풀고 나면 레벨과 영역별 정답률이 나와요. 낱말을 눌러 해설을 보거나 오답만 다시 풀어 보세요.</p><p>결과는 내 계정에 저장되고 선생님도 볼 수 있어요. 다시 볼 수 있는 날짜는 첫 화면에 나와요.</p><p><a href="guide.html">설명서 전체 보기</a></p>');
 case 'band':return showBand(i);
 case 'criteria':return popup('레벨 산정 기준',criteria);
 case 'prev':if(session.pos>0&&(session.retry||session.pos%10)){clock();session.pos--;question()}return;
 case 'choose':
  session.list[session.pos].pick=i;keep();
  document.querySelectorAll('.option').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.i)===i));
  $('[data-do="next"]').disabled=false;return;
 case 'next':return next();
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 if(el.dataset.do==='exit'){dialog.close();session=null;act(el.dataset.to);return}
 act(el.dataset.do,Number(el.dataset.i));
});
document.addEventListener('keydown',e=>{
 if(!session||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
 if(/^[1-4]$/.test(e.key))document.querySelectorAll('.option')[Number(e.key)-1].click();
});
// 주소 끝이 #/teacher이면 교사 화면
function route(){
 if(!KV.email)return;
 session=null;
 if(dialog.open)dialog.close();
 if(location.hash==='#/teacher'){if(KV.admin)return Teacher.open();location.hash='';return}
 home();
}
window.addEventListener('hashchange',route);
KV.boot();
