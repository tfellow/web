(function(){
'use strict';
const W=WV,A=WV_API,$=s=>document.querySelector(s),main=$('main'),dlg=$('dialog');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const en=s=>`<span lang="en">${esc(s)}</span>`;
const paths={
 ship:'<path fill="#fc7053" d="M52 9 23 17l29 7"/><path d="M52 10v70"/><path fill="#fff8d9" d="M46 24Q39 54 9 65l37 3Z"/><path fill="#fff" d="M57 30q22 15 32 39l-32-3Z"/><path fill="#f69153" d="M6 73q36 6 89-2L80 89H23Z"/><path d="M18 82h65"/>',
 isle:'<ellipse cx="50" cy="82" rx="48" ry="9" fill="#ffd783"/><path fill="#64ac78" d="M10 80Q22 55 34 66Q64 38 91 80Z"/><path fill="#fff6df" d="M32 75l6-43h15l7 43Z"/><path fill="#ed6c53" d="M34 61l2-12h19l2 12Zm-4-29 15-14 15 14Z"/><path d="M45 38v6M69 69l4-24"/><path fill="#319879" d="M58 53q3-19 16-12 15-5 17 12l-17-6-7 11 1-11Z"/>',
 otti:'<ellipse cx="50" cy="74" rx="29" ry="24" fill="#aa6441"/><path fill="#ff795a" d="m24 61 27 26 22-27Z"/><g fill="#b8784c"><circle cx="19" cy="32" r="10"/><circle cx="81" cy="32" r="10"/><ellipse cx="50" cy="45" rx="36" ry="29"/><path d="M75 77Q95 47 96 66T77 88"/></g><ellipse cx="50" cy="55" rx="30" ry="18" fill="#ffe4b6"/><path d="M31 43v3m38-3v3M45 52h10l-5 4ZM42 60q4 4 8-3 5 7 9 3"/><path fill="#fdf8e6" d="M25 24Q13 10 39 9Q54-2 72 12L65 23Z"/><path fill="#21758e" d="M25 24q19-9 40-1l-1 5q-24-5-38 2Z"/>',
 buoy:'<path fill="#fa7656" d="M19 83Q20 52 40 46V25a10 10 0 0 1 20 0v21q20 8 21 37Z"/><path fill="#fff" d="M24 64h52l5 13H20Z"/>',
 bottle:'<g transform="rotate(25 50 50)"><path fill="#a3ebde" d="M40 9h20v23q12 4 12 16v36q0 8-44 0V48q0-12 12-16Z"/><path fill="#ffedc0" d="M34 49h32v27H34Z"/><path d="M35 51l15 12 15-12M39 16h22"/></g>',
 pearl:'<path fill="#ffa98d" d="M40 88Q-18 45 14 32 16 9 35 19 50-1 65 19 87 8 86 32 118 46 60 88Z"/><path d="M20 35l24 41m6-53v52m30-40L56 76"/><circle cx="50" cy="65" r="19" fill="#fff6df"/>',
 compass:'<circle cx="50" cy="50" r="42" fill="#efba63"/><circle cx="50" cy="50" r="33" fill="#fffbe4"/><path fill="#ef6956" d="M71 22 60 58 40 42Z"/><path fill="#57b8b0" d="M29 78 60 58 40 42Z"/>',
 map:'<path fill="#ffe6ad" d="M7 26 34 14 65 24 93 13v61L64 86 34 75 7 88Z"/><path d="M34 14v61m31-51v61M16 61Q40 21 50 53T81 36" stroke-dasharray="4 6"/><path stroke="#df6144" d="M74 29l12 12m0-12L74 41"/>',
 chest:'<path fill="#e58d43" d="M7 81V39Q7 19 25 19h50q18 0 18 20v42Z"/><path fill="#ffda78" d="M7 42h86v10H7Zm12-22h8v61h-8Zm54 0h8v61h-8Z"/><rect x="42" y="41" width="16" height="20" fill="#ffda78"/>',
 anchor:'<circle cx="50" cy="18" r="10" fill="#ffb06f"/><path stroke-width="8" d="M50 28v60M29 38h42M12 57q38 57 76 0M10 70l2-14 13 3m63 11V56l-13 3"/>'
};
function art(name,n=72){
 const key=name.split('-')[0],path=paths[key]||paths.compass;
 return `<span class="art ${key}" style="--size:${n}px" aria-hidden="true"><img width="${n}" height="${n}" alt="" src="img/${name}.webp" onerror="this.hidden=true" onload="this.parentNode.classList.add('loaded')"><svg viewBox="0 0 100 100" stroke="#183e53" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" fill="none">${path}</svg></span>`;
}
// 내 MY Planet 캐릭터. 그림까지 다 받은 뒤에만 써요. 아직 만들지 않았으면 기본 교복 아바타, 못 받으면 오티가 나와요.
let look='',lookAt=0;
const later=ms=>new Promise(r=>setTimeout(r,ms)),lookKey=()=>'wv_look_'+st.uid;
async function wearLook(s){
 await customElements.whenDefined('mv-face');
 if(s&&!mvFace.is(s))s='';
 if(s)await mvFace.url(s);
 const changed=s!==look;look=s;return changed;
}
async function askLook(){
 if(!st)return false;
 lookAt=Date.now();await customElements.whenDefined('mv-face');
 const s=st.nick&&(await mvFace.rpc('pl_looks',{p_names:[st.nick]}))[st.nick]||mvFace.basic,changed=await wearLook(s);
 try{localStorage.setItem(lookKey(),look)}catch(e){}
 return changed;
}
// 지난번 모습이 있으면 바로 쓰고 서버에는 뒤에서 물어봐요. 옷을 바꿨으면 홈만 다시 그려요 (문제 푸는 중에는 다음 화면부터)
async function meetLook(){
 look='';let old='';try{old=localStorage.getItem(lookKey())||''}catch(e){}
 const again=()=>askLook().then(c=>{if(c&&!location.hash.slice(2)&&!dlg.open)route()}).catch(()=>{});
 if(old){await Promise.race([wearLook(old).catch(()=>{}),later(900)]);again()}
 else await Promise.race([askLook().catch(()=>{}),later(1200).then(()=>{})]);
}
// 배에 탄 내 캐릭터: 배 그림 위에 캐릭터, 그 위에 뱃전만 한 번 더 얹어요
function boat(n,cls=''){
 return look?`<span class="aboard ${cls}" style="--size:${n}px" aria-hidden="true">${art('ship',n)}<mv-face look="${look}"></mv-face><img class="rim" src="img/ship.webp" alt="" onerror="this.hidden=true"></span>`:art('ship',cls?32:n);
}
// 오티 자리: 내 캐릭터가 있으면 구명 튜브 안에 캐릭터와 그때의 꾸밈
function mate(kind,n){
 if(!look)return art('otti-'+kind,n);
 if(kind==='hello')return boat(n);
 const deco=kind==='cheer'?Array.from({length:8},(_,i)=>`<i class="star" style="--angle:${i*45}deg">✦</i>`).join(''):kind==='care'?'<em>괜찮아요!</em>':kind==='rest'?'<b>z</b><b>z</b><b>z</b>':art('bottle',Math.round(n*.42));
 return `<span class="mate ${kind}" style="--size:${n}px" aria-hidden="true">${kind==='cheer'?deco:''}<span class="ring"><mv-face look="${look}"></mv-face></span>${kind==='cheer'?'':deco}</span>`;
}
const btn=(label,act,v='',cls='',attrs='')=>`<button type="button" class="btn ${cls}" data-act="${act}" data-v="${esc(v)}" ${attrs}>${label}</button>`;
const link=(label,to,cls='')=>`<a class="btn ${cls}" href="#/${to}">${label}</a>`;
const meter=(n,m)=>`<span class="meter"><i style="width:${Math.min(100,100*n/(m||1))}%"></i></span>`;
let toastTimer;
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',3200)}
function modal(title,body){
 dlg.innerHTML=`<div class="row spread"><h2 id="modalTitle">${esc(title)}</h2>${btn('닫기','close')}</div>${body}`;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function show(html,keep=false){
 const y=scrollY,old=document.activeElement;
 main.innerHTML=html;
 main.querySelectorAll('h1').forEach(x=>x.tabIndex=-1);
 if(keep){
  const el=[...main.querySelectorAll('[data-act]')].find(x=>x.dataset.act===old?.dataset.act&&x.dataset.v===old?.dataset.v);
  (el||main).focus({preventScroll:true});scrollTo(0,y);
 }else{main.focus({preventScroll:true});scrollTo(0,0)}
}
function go(path=''){if(location.hash==='#/'+path)route();else location.hash='/'+path}
// 화면 모듈은 이 공통 도구만 공유하고, 화면이 바뀔 때 동작과 타이머를 정리해요.
const UI=window.Voyage={W,A,$,esc,en,art,boat,mate,hasLook:()=>!!look,btn,link,meter,toast,modal,show,go,dlg,main};
let st,actions={},pending,practice,previous=0;
// 주소만으로는 공부할 단어가 정해지지 않으므로 묶음을 한 번만 전달해요.
function bind(obj){Object.assign(actions,obj)}
UI.bind=bind;
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled||b.dataset.busy)return;
 const fn=actions[b.dataset.act];if(!fn)return;
 try{b.dataset.busy='1';await fn(b.dataset.v,b)}catch(err){toast(err.message)}finally{delete b.dataset.busy}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||$('.mvt-ov'))return;
 if(!dlg.open||UI.board)UI.key?.(e);
});
function header(page){
 $('header').hidden=['study','quiz','review','practice'].includes(page);
 $('#admin').hidden=!st?.admin;$('#logout').hidden=!st;
 $('.nav').innerHTML=st?.plan?[['','오늘'],['sea','바다 지도'],['words','단어장'],['plan','계획']].map(([p,n])=>`<a class="${page===p?'on':''}" href="#/${p}">${n}</a>`).join(''):'';
}
$('#logout').onclick=()=>A.signOut();
A.onSync(s=>$('#sync').textContent=s==='offline'?'인터넷이 끊겼어요. 기록은 이 기기에 있고, 이어지면 저장돼요.':s==='saving'&&$('#sync').textContent?'저장하고 있어요…':'');
document.addEventListener('visibilitychange',()=>{
 UI.visibility?.();
 if(!document.hidden&&st?.can&&UI.ready&&Date.now()-lookAt>6e4)askLook().then(c=>{if(c&&!location.hash.slice(2)&&!dlg.open)route()}).catch(()=>{});
 if(!document.hidden&&A.stale())$('#stale').innerHTML='새날이 밝았어요. '+btn('새로고침','reload');
});
addEventListener('pagehide',()=>UI.flush?.());
function welcome(title,body){
 show(`<div class="ocean welcome"><section class="card center">${art('otti-hello',130)}<h1>${title}</h1>${body}</section></div>`);
}
async function boot(){
 UI.ready=false;
 try{await W.load();st=UI.st=await A.home();if(st?.can)await meetLook();UI.ready=true;route()}
 catch(err){show(`<section class="card center"><h1>잠시 닻을 내렸어요</h1><p>${esc(err.message)}</p>${btn('다시 시도','reload','','navy')}</section>`)}
}
function route(){
 if(!UI.ready)return;
 UI.leave?.();W.hush();dlg.close();UI.key=UI.flush=UI.leave=UI.visibility=null;UI.board=false;
 actions={close:()=>dlg.close(),reload:()=>location.reload(),say:id=>W.say(W.word(+id).w),slow:id=>W.say(W.word(+id).w,true)};
 let page=location.hash.slice(2);
 if(!st?.can){
  header('');
  if(st)return welcome('아직 출항 준비 중이에요','<p>선생님이 열어 주시면 만나요.</p>');
  welcome('<span lang="en">MY Word Voyage</span>','<p>오티와 매일 단어를 배우고 나만의 섬을 찾아요.</p><div id="login"></div>');
  const login=$('#login');
  A.loginButton(login,boot,toast);
  if(!A.isMock)setTimeout(()=>{
   if(login.isConnected&&!login.childElementCount)login.innerHTML='로그인 도구가 늦어지고 있어요. '+btn('다시 시도','reload');
  },9000);
  return;
 }
 if(page==='teacher'&&!st.admin)page='';
 if(!st.plan&&page!=='teacher')page='plan';
 const leg=pending;pending=null;
 if(['study','quiz','review'].includes(page)&&leg?.k!==page)page='';
 if(page==='practice'&&!practice?.length)page='words';
 if(!['','teacher','plan','sea','words','study','quiz','review','practice'].includes(page))page='';
 if(location.hash!=='#/'+page)history.replaceState(null,'','#/'+page);
 header(page);main.className=page||'home';
 bind({leg:i=>start(W.today(st).legs[+i]),next:()=>start(W.today(st).next),date:d=>dayDetail(st,d)});
 if(page==='plan')return window.VoyagePlan(UI);
 if(page==='teacher')return window.VoyageTeacher(UI);
 if(page==='words')return words();
 if(page==='sea')return sea();
 if(page){const ids=practice;practice=null;return window.VoyageStudy(UI,leg||{k:page,ids})}
 home();
}
addEventListener('hashchange',route);
function label(l){
 if(!l)return '오늘의 항로로';
 return l.k==='review'?`돌아온 편지 ${l.left.length}통 읽기`:`${l.i+1}묶음 ${l.k==='quiz'?'문제 풀기':'공부하기 · '+(l.left.length||l.ids.length)+'개'}`;
}
function start(l,force=false){
 if(!l)return go();
 const t=W.today(st);
 if(l.k==='quiz'&&!force){
  const card=t.legs.find(x=>x.k==='study'&&x.i===l.i);
  if(!card.done){
   bind({before:()=>start(card),direct:()=>start(l,true)});
   return modal('카드부터 볼까요?',`<p>단어와 예문을 먼저 만나 볼 수 있어요.</p><div class="row">${btn('카드 보기','before','','navy')}${btn('바로 풀기','direct')}</div>`);
  }
 }
 if(l.done&&l.k!=='study'){
  const ids=l.k==='review'?[...st.words.values()].filter(x=>x.last===st.today&&x.first!==st.today&&W.word(x.id)).map(x=>x.id):l.ids;
  if(!ids.length)return toast('이미 마친 항로예요.');
  return practiceWith(ids);
 }
 if(!t.started)A.open(st,t.list);
 pending=l;go(l.k);
}
function practiceWith(ids){practice=ids.slice(0,20);if(practice.length)go('practice')}
Object.assign(UI,{start,label,practiceWith,boot});
const islandNames='등대|야자수|풍차|폭포|온천 화산|벚꽃|옛 성터|천문대|펭귄|버섯 숲|해바라기|산호 아치|책탑|항구 시장|나무집|유리 온실|회전목마|오아시스|구름 종탑|무지개 분수'.split('|');
const isle=i=>'isle-'+String(i%20+1).padStart(2,'0'),name=i=>islandNames[i%20]+' 섬';
Object.assign(UI,{isle,name});

function calendar(s){
 const first=W.plus(s.today,-27-W.dow(s.today));
 return `<section class="card log"><h2>항해 일지 <small>최근 5주</small></h2><div class="calendar">${[...'월화수목금토일'].map(x=>'<small>'+x+'</small>').join('')}${Array.from({length:35},(_,i)=>{
  const d=W.plus(first,i),r=s.days.find(x=>x.day===d);
  return btn(+d.slice(-2),'date',d,[r?.done?'stamp':r?'some':'',s.today===d?'now':'',s.plan&&!s.plan.days.includes(W.dow(d))?'restday':''].join(' '),`aria-label="${esc(d)} ${r?.done?'완료':''}" ${d>s.today?'disabled':''}`);
 }).join('')}</div><p class="muted">도장은 목표를 지킨 날이에요. 날짜를 눌러 기록을 봐요.</p></section>`;
}
function dayDetail(s,d){
 const r=s.days.find(x=>x.day===d);
 modal(W.dayKo(d)+' 항해 일지',r?`<p>${r.done?'목표를 지켰어요!':'항해 기록'} · ${Math.round(r.sec/60)}분</p>새 단어 ${+r.new_n}개 · 알던 단어 ${+r.known_n}개 · 복습 ${+r.rev_n}개 (정답 ${+r.rev_ok}개)`:'<p>이날은 기록이 없어요.</p>');
}
Object.assign(UI,{calendar,dayDetail});
function scene(t,m){
 const night=t.done&&!t.next,rest=t.rest,legs=rest?[]:t.legs;
 const cur=t.next?legs.indexOf(t.next):legs.length;
 const count=Math.max(1,legs.length),x=i=>100*(i+.5)/count,y=i=>50+21*Math.sin(i*1.7);
 const title=rest?'오늘은 쉬는 날':night?'오늘의 항해를 마쳤어요!':t.planDone?'항로 끝에 도착했어요!':'오늘의 항로';
 const position=i=>Math.min(100,Math.max(0,x(Math.min(i,count-1))));
 const path=legs.map((l,i)=>`${i?'L':'M'}${x(i)} ${y(i)}`).join(' ');
 const html=`<section class="ocean ${night?'night':''}">
 <div class="pennant"><small>${W.dayKo(st.today)} · ${esc(st.nick)} 선장님</small><h1>${title}</h1></div>
 <div class="shore ${!rest&&position(cur)>62?'west':''}">${art(isle(m.islands),170)}<small>안개 속 다음 섬</small></div>
 <div class="horizon"><div class="trail" style="min-width:${legs.length*69}px">
 <svg class="course" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${path}" vector-effect="non-scaling-stroke"/></svg>
 ${legs.map((l,i)=>`<button class="stop" data-act="leg" data-v="${i}" style="left:${x(i)}%;top:${y(i)}%" aria-label="${esc(label(l))}">${art(l.done?'buoy-done':l.k==='review'?'bottle':'buoy',43)}<small>${l.k==='review'?'복습 편지':(l.i+1)+(l.k==='study'?' 공부':' 문제')}</small></button>`).join('')}
 <div class="boat" style="--target:${rest?46:position(cur)}%;--from:${position(previous)}%"><div>${rest?mate('rest',look?118:155):boat(155)}</div></div>
 </div></div></section>`;
 previous=Math.max(0,cur);return html;
}
const part=(a,b)=>b?a+'/'+b:a?a+'개':'없음';
function home(){
 const t=W.today(st),m=W.sea(st),tomorrow=[...st.words.values()].filter(x=>x.due===W.plus(st.today,1)).length;
 const more=st.day?W.more(st,Math.min(5,150-st.day.words.length)):[];
 bind({more:()=>{A.open(st,more);start(W.today(st).next)},restrev:()=>{A.open(st,[]);start(W.today(st).next)},sail:()=>{A.open(st,t.list);start(W.today(st).next)}});
 const primary=t.rest?((t.reviews.length?btn('복습만 하기 · '+t.reviews.length+'통','restrev','','navy big'):'')+(t.list.length?btn('그래도 공부하기','sail','','big'):''))
 :t.next?btn(label(t.next)+'　→','next','','big navy'):`${more.length?btn(more.length+'개 더 배우기','more','','navy big'):''}${link('자유 연습','words')}`;
 show(`${!st.open?'<p>지금은 선생님만 볼 수 있어요.</p>':''}
 <div class="deck">${scene(t,m)}
 <div class="command center">${t.planDone?'<h2>계획한 단어를 다 만났어요!</h2><p>새 항로에서도 편지는 계속 돌아와요.</p>'+link('다음 항로 고르기','plan','big navy'):''}
 <div class="row middle">${primary}</div>
 ${t.done&&!t.next?`<p>오늘 새 단어 ${+st.day.new_n}개${t.revDone?`와 편지 ${+t.revDone}통을`:'를'} 마쳤어요.${tomorrow?` 내일은 편지 ${tomorrow}통이 돌아와요.`:''}</p>${st.star&&st.day.done?`<p>별 1개를 모았어요! <a href="../planet/">MY Planet</a>을 열면 들어와요.</p>`:''}`:''}
 <div class="metrics">${[['새 단어',part(+st.day?.new_n||0,t.rest?0:Math.max(0,t.list.length-(+st.day?.known_n||0)))],['복습',part(+t.revDone,+t.revGoal)],['연속',W.streak(st)+'일'],['배운 단어',m.learned+'개']].map(([a,b])=>`<div><small>${a}</small><strong>${b}</strong></div>`).join('')}</div></div></div>
 <div class="columns"><div><a class="card islandlink" href="#/sea">${art('map',110)}<div><small>바다 지도　↗</small><h2>${m.toNext}개 더 배우면 새 섬</h2>${meter(m.inIsland,50)}</div></a>
 <section class="card planlink"><div class="row spread"><h2>나의 항해 계획</h2>${link('바꾸기','plan','sm')}</div><p>${esc(W.srcKo(st.plan))}</p><b>${W.daysKo(st.plan.days)} · 하루 ${+st.plan.n}개</b></section>
 <div class="row tip">${mate('look',92)}<p>복습 편지를 읽을 때마다<br>단어가 자라 진주가 돼요.</p></div></div>${calendar(st)}</div>`);
 const port=$('.horizon'),boat=$('.boat');port.scrollLeft=port.scrollWidth*parseFloat(boat.style.getPropertyValue('--target'))/100-port.clientWidth/2;
}

function sea(){
 const m=W.sea(st),records=[...st.words.values()].filter(x=>!x.known).sort((a,b)=>a.first.localeCompare(b.first));
 const points=Array.from({length:m.islands+1},(_,i)=>[50+27*Math.sin(i*1.65),130+215*i]);
 bind({island:v=>{
  const i=+v,a=records.slice(i*50,i*50+50);
  modal((i+1)+' · '+name(i),`<div class="center">${art(isle(i),145)}<p>${a.length?esc(a.at(-1).first.slice(0,4))+'년 '+W.dayKo(a.at(-1).first)+'에 발견 · ':''}단어 50개</p></div>${a.map(x=>W.word(x.id)?btn(en(W.word(x.id).w)+' · '+esc(W.word(x.id).ko),'say',x.id,'sm'):'').join(' ')}`);
 }});
 show(`<h1>나의 바다 지도</h1><p class="muted">새 단어 50개를 배울 때마다 섬을 하나씩 발견해요.</p>
 <section class="card metrics">${[['배운 단어',m.learned+'개'],['진주',m.pearl+'개'],['지킨 날',m.done+'일'],['공부 시간',Math.round(m.sec/60)+'분']].map(([a,b])=>`<div><small>${a}</small><strong>${b}</strong></div>`).join('')}</section>
 <div class="atlas"><section class="card center pearls">${art('chest',100)}<h2>진주 상자</h2><div class="row middle">${m.steps.slice(1).map((n,i)=>`<div>${art('pearl-'+(i+1),54)}<br><small>${W.stepKo(i+1)}</small><br><b>${n}개</b></div>`).join('')}</div><p>복습에서 맞힐 때마다 조개가 자라 진주가 돼요.</p></section>
 <div class="seaMap" style="height:${points.length*215+75}px"><svg width="100%" height="100%" viewBox="0 0 100 ${points.length*215+75}" preserveAspectRatio="none"><polyline points="${points.map(a=>a.join(',')).join(' ')}" vector-effect="non-scaling-stroke"/></svg>
 ${points.map(([x,y],i)=>`<button data-act="island" data-v="${i}" style="left:${x}%;top:${y}px" ${i===m.islands?'disabled':''}>${art(isle(i),158)}<span>${i===m.islands?m.toNext+'개 뒤에 발견':i+1+' · '+name(i)}</span></button>`).join('')}</div></div>`);
}
function printMenu(ids,title){
 modal('A4 인쇄',`<p>${ids.length}개 · ${esc(title)}</p><div class="row">${btn('단어표 · 정답지','printSheet','both') }${btn('영어 → 뜻 쓰기','printSheet','ko')}${btn('뜻 → 영어 쓰기','printSheet','en')}</div>`);
 bind({printSheet:mode=>{
  dlg.close();
  // 열마다 16개씩 묶어 페이지 중간에서 행이 갈라지지 않게 해요.
  const list=ids.map(W.word).filter(Boolean),pages=[];
  for(let i=0;i<list.length;i+=32){
   const table=start=>`<table><thead><tr><th>번호</th><th>영어</th><th>뜻</th></tr></thead><tbody>${list.slice(start,start+16).map((w,j)=>`<tr><td>${start+j+1}</td><td>${mode==='en'?'':en(w.w)}</td><td>${mode==='ko'?'':esc(w.ko)}</td></tr>`).join('')}</tbody></table>`;
   pages.push(`<section><h2>${esc(title)} · ${mode==='both'?'정답지':'단어 시험'}　${pages.length+1}</h2><p>학번 __________________ 이름 __________________</p><div>${table(i)}${i+16<list.length?table(i+16):''}</div></section>`)
  }
  $('#print').innerHTML=pages.join('');window.print();
 }});
}
UI.printMenu=printMenu;
function words(){
 let filter=0,sort=0,hide=false,limit=50,q='',ids=[];
 const filters=['전체','배우는 중','자주 틀리는','진주','알던 단어'];
 show(`<div class="row spread heading"><h1>내 단어장</h1>${link('바다 지도','sea')}</div>
 <section class="card"><div id="filters" class="tabs"></div><div class="row wordtools">
 <input type="search" id="search" placeholder="영어 또는 뜻 검색" aria-label="단어 검색">
 <select id="sort" aria-label="정렬"><option>최근 배운 순</option><option>많이 틀린 순</option><option>알파벳순</option></select>
 ${btn('뜻 가리기','hide') }${btn('인쇄','printWords')}${btn('이 단어들로 연습','practice','','navy')}</div>
 <div id="records"></div></section>`);
 function render(){
  $('#filters').innerHTML=filters.map((t,i)=>btn(t,'filter',i,i===filter?'on':'')).join('');
  const rows=[...st.words.values()].filter(x=>{
   const w=W.word(x.id);return w&&[true,!x.known&&x.step<5,x.bad>=2,!x.known&&x.step>=5,x.known][filter]&&(w.w.toLowerCase().includes(q)||w.ko.includes(q));
  }).sort((a,b)=>sort===1?b.bad-a.bad:sort===2?W.word(a.id).w.localeCompare(W.word(b.id).w):b.first.localeCompare(a.first));
  ids=rows.map(x=>x.id);
  $('#records').innerHTML=`<p class="muted" aria-live="polite">${ids.length}개 · 연습은 위에서부터 최대 20개예요.</p>${rows.slice(0,limit).map(x=>{
   const w=W.word(x.id);
   return `<div class="wordrow"><button data-act="detail" data-v="${+w.id}">${en(w.w)}<small>${x.known?'알던 단어':W.stepKo(x.step)} · ${!x.due?'복습 완료':x.due<=st.today?'오늘 복습':W.dayKo(x.due)+' 복습'}</small></button><button data-act="${hide?'unmask':'detail'}" data-v="${+w.id}">${hide?'뜻 보기':esc(w.ko)}</button>${art('pearl-'+Math.min(5,x.step),42)}${btn('발음','say',w.id,'sm')}</div>`;
  }).join('')}${!ids.length?'<p>해당하는 단어가 없어요.</p>':ids.length>limit?btn('50개 더 보기','moreWords'):''}`;
  for(const key of ['practice','printWords'])$('[data-act='+key+']').disabled=!ids.length;
 }
 $('#search').oninput=e=>{q=e.target.value.trim().toLowerCase();limit=50;render()};
 $('#sort').onchange=e=>{sort=e.target.selectedIndex;limit=50;render()};
 bind({filter:i=>{filter=+i;limit=50;render()},hide:(_,b)=>{hide=!hide;b.textContent=hide?'뜻 보이기':'뜻 가리기';render()},
  detail:i=>modal('단어 카드',window.wordFace(UI,W.word(+i))),unmask:(i,b)=>{b.textContent=W.word(+i).ko;b.dataset.act='detail'},
  moreWords:()=>{limit+=50;render()},practice:()=>practiceWith(ids),printWords:()=>printMenu(ids,'내 단어장')});
 render();
}
boot();
})();
