/* MY Planet 2.0 · 캐릭터 꾸미기 화면 (Claude)
 * auth.js 가 로그인 뒤에 window.PL.start({ email, name, api }) 를 불러요.
 * api.load() → { chr: "g0"~"b7", wear } 또는 null (1.0 동물 캐릭터면 처음 모습으로 바꿔요),  api.save({ chr, wear }) → 서버 pl_avatars 에 저장.
 * 별과 상점: api.home() 이 별·값·내 옷장을 줘요. 상점이 열리면 가진 옷만 저장되고, 안 산 옷은 '입어 보기'예요.
 * 바꾸면 1초 뒤 저절로 저장해요. 저장이 안 되면 다시 저장 버튼이 나와요.
 */
let who='g0',tab='top',wear={},sex='girl';
(function(){
"use strict";
const $=i=>document.getElementById(i);
let api=null,timer=0,dirty=false,saving=false;
// S = 서버가 준 별과 옷장 (없으면 예전처럼 모두 자유), mode = shop|mine|sky(별자리, sky.js), base = 마지막으로 저장할 수 있었던 모습, tryBg = 미리 보는 배경
let S=null,mode='shop',base=null,tryBg=null,got=0;
const clone=o=>JSON.parse(JSON.stringify(o)),shop=()=>!!S&&(S.open||S.admin),locked=()=>!!S&&S.open&&!S.admin,plain=t=>t==='hair'||t==='pet';
const id=(G,t,k)=>(plain(t)?t:G+'.'+t)+'.'+k,price=(G,t,k)=>S.items[id(G,t,k)];
// 가진 색 번호들. 기본 옷(값 0)은 모든 색. 한 번 사면 모든 색이 공짜인 것(S.any: 슬리퍼)은 서버가 S.own 에 14가지 색을 모두 넣어 줘요
const mine=(G,t,k)=>price(G,t,k)===0||S.admin?COL.map((_,i)=>i):S.own[id(G,t,k)]||[];
const has=(G,t,k,c)=>!locked()||(plain(t)||fixed(G,k)?mine(G,t,k).length>0:mine(G,t,k).includes(c));
const label=(G,t,k)=>t==='hair'?HAIR[k][0]+' 머리':t==='pet'?PET[k][0]:NM[G][k]||k;
// 입어 보는 중인(아직 안 산) 것과 값. 이미 가진 옷의 다른 색은 별 1개
const trying=()=>{if(!locked())return [];const G=CH[who].g,L=Object.entries(wear).filter(([t,[k,c]])=>!has(G,t,k,c)).map(([t,[k,c]])=>({t,i:id(G,t,k),c,n:label(G,t,k)+(plain(t)||fixed(G,k)?'':` (${COL[c][0]})`),p:mine(G,t,k).length?1:price(G,t,k),more:mine(G,t,k).length>0}));
  const b=tryBg&&S.bgs.find(b=>b.id===tryBg);if(b)L.push({t:'bg',i:'bg.'+b.id,c:0,n:b.name,p:b.price});return L};
const drop=()=>{if(locked()){const G=CH[who].g;for(const t in wear)if(!has(G,t,...wear[t]))delete wear[t]}};
// 넥타이를 고를 때 깃 있는 윗옷이 없으면, 가진 셔츠를 함께 입혀요
const withShirt=()=>{const G=CH[who].g;if(wear.top||!P.item[G].dshirt)return;for(const k of COLLAR){const o=locked()?mine(G,'top',k):[DEF[k]??3];if(o.length){wear.top=[k,o.includes(DEF[k])?DEF[k]:o[0]];return}}};
function btn(p,label,on,f){const b=document.createElement('button');b.type='button';if(label)b.append(label);b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on);b.onclick=f;p.append(b);return b}
function status(t,err,retry){const s=$('saved');s.textContent=t;s.classList.toggle('err',!!err);if(retry){const b=document.createElement('button');b.type='button';b.textContent='다시 저장';b.onclick=typeof retry==='function'?retry:save;s.append(b)}}
async function save(){
  if(!api)return;clearTimeout(timer);
  if(saving){timer=setTimeout(save,600);return}
  saving=true;dirty=false;status('저장하는 중…');
  try{await api.save(base);
    const t=new Date();status(`저장했어요 ✓ ${t.getHours()}:${String(t.getMinutes()).padStart(2,'0')}`)}
  catch(e){console.warn(e);dirty=true;if(/PL_NOT_OWNED/.test(e.message||'')){dirty=false;await reload();drop();base=clone({chr:who,wear});draw();return status('상점이 열렸어요. 내 옷장에 있는 옷만 저장할 수 있어요.',true)}
    status('저장하지 못했어요. 인터넷을 확인해 주세요.',true,true)}
  finally{saving=false}
}
// 바꿀 때마다 부르는 함수: 화면을 다시 그리고 1초 뒤 저장해요
function change(){
  if(trying().some(x=>x.t!=='bg')){draw();return status('입어 보는 중')}
  base=clone({chr:who,wear});dirty=true;draw();clearTimeout(timer);timer=setTimeout(save,1000);status('바꾼 내용을 곧 저장해요')}
// 안 산 것을 벗고 마지막으로 저장한 모습으로 돌아가요
function takeOff(){tryBg=null;wear=CH[base.chr].g===CH[who].g?clone(base.wear):fitWear(who,clone(base.wear));drop();change()}
async function reload(){try{await flush();S=await api.home();got=Date.now()}catch(e){console.warn(e)}}
// 알림 창: 제목, 내용(글 또는 요소), 단추 [[이름, 할 일, 강조]]
let back=null;
function ask(t,body,btns,ret){back=back||ret||document.activeElement;$('askTitle').textContent=t;$('askBody').replaceChildren(body);$('askBtns').replaceChildren();
  btns.forEach(([n,f,m])=>{const b=btn($('askBtns'),n,false,()=>{closeAsk();f&&f()});b.removeAttribute('aria-pressed');if(m)b.className='snap'});$('ask').hidden=false;$('askBtns').lastChild.focus()}
function closeAsk(){$('ask').hidden=true;window.speechSynthesis&&speechSynthesis.cancel();if(typeof back==='string')back=document.querySelector(back);if(back&&back.isConnected)back.focus();back=null}
// 별자리의 별 켜기. 실패하면 새로 읽은 별 상태를 오류에 붙여 줘요
async function light(c,n){try{await flush();S=await api.light(c,n);got=Date.now();draw();return S}catch(e){await reload();draw();e.S=S;throw e}}
// 하늘에 띄울 별자리: 화면은 바로 바꾸고, 0.7초 뒤에 마지막으로 고른 것만 저장해요. 다른 일(별 켜기, 사기, 새로 읽기) 전에는 먼저 저장해요
let skyT=0,skyQ=Promise.resolve();
const flush=()=>skyT?saveSky():skyQ;
function showSky(l){S.show=l;stage();clearTimeout(skyT);skyT=setTimeout(saveSky,700);status('바꾼 내용을 곧 저장해요')}
function saveSky(){clearTimeout(skyT);skyT=0;const l=S.show;status('저장하는 중…');
  return skyQ=skyQ.then(()=>api.sky(l)).then(()=>{if(!skyT)status('하늘을 저장했어요 ✓')},e=>{console.warn(e);status('저장하지 못했어요. 인터넷을 확인해 주세요.',true,saveSky)})}
const para=t=>{const p=document.createElement('p');p.textContent=t;return p};
async function buy(L,sum){
  status('사는 중이에요…');
  try{await flush();S=await api.buy(L.map(x=>({i:x.i,c:x.c})),sum);got=Date.now();const b=L.find(x=>x.t==='bg');if(b){tryBg=null;await setBg(b.i.slice(3))}change();status('내 옷장에 넣었어요 ✓ 곧 저장해요')}
  catch(e){console.warn(e);const m=e.message||'';await reload();draw();
    ask('사지 못했어요',para(/PL_STARS/.test(m)?'별이 모자라요.':/PL_PRICE/.test(m)?'값이 바뀌었어요. 다시 확인해 주세요.':/PL_OWNED/.test(m)?'이미 내 옷장에 있어요.':/CLOSED/.test(m)?'지금은 상점이 닫혀 있어요.':'인터넷을 확인하고 다시 해 주세요. 별은 그대로예요.'),[['확인']])}
}
async function setBg(b){try{await api.bg(b);S.bg=b}catch(e){console.warn(e);status('배경을 바꾸지 못했어요. 인터넷을 확인해 주세요.',true)}draw()}
// 밤하늘에는 지금까지 모은 별이 모두 보여요 (쓴 별도 그대로)
let skyKey='';
function stage(){
  const b=tryBg||S&&S.bg,st=$('stage');st.classList.toggle('pic',!!b);st.style.backgroundImage=b?`url("../daily/img/bg_${b}.webp")`:'';
  $('purse').hidden=!S;if(S){$('purse').textContent='⭐ '+S.stars;$('purse').setAttribute('aria-label',`남은 별 ${S.stars}개, 별 기록 보기`)}
  const v=$('sky'),w=st.clientWidth,h=st.clientHeight,sk=S&&(S.show||S.sky)||[],d=Math.min(devicePixelRatio||1,3),k=[w,h,d,S&&S.total,b,sk].join();if(k===skyKey||!w)return;skyKey=k;v.width=w*d;v.height=h*d;if(!S||b)return;
  const x=v.getContext('2d'),r=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};x.scale(d,d);x.fillStyle='#fff';
  for(let i=0;i<Math.min(S.total,600);i++){x.globalAlpha=.45+.55*r(i*3+2);x.fillStyle=i%7?'#fff':'#ffe08a';x.beginPath();x.arc(r(i*3)*w,r(i*3+1)*h*.6,.9+1.5*r(i*5+7),0,7);x.fill()}
  x.globalAlpha=1;PL_SKY.stage(x,w,h,sk,()=>{skyKey='';stage()});
}
function starBook(){
  const d=document.createElement('div');d.className='book';const li=(a,b,c)=>{const r=document.createElement('li'),s=document.createElement('span'),t=document.createElement('b');s.textContent=a;t.textContent=b;r.append(s,t);c.append(r)};
  d.append(para(`남은 별 ${S.stars}개 · 지금까지 모은 별 ${S.total}개`),para(`오늘 공부로 받은 별 ${S.today}개 (하루에 ${S.cap}개까지)`));
  const h=(t,l)=>{const e=document.createElement('h3');e.textContent=t;const u=document.createElement('ul');d.append(e,u);l(u)};
  if(S.recent.length)h('최근에 받은 별',u=>S.recent.forEach(r=>li(`${+r.day.slice(5,7)}/${+r.day.slice(8)} ${r.name}`,'+'+r.n,u)));
  h('별을 받는 방법',u=>{S.rules.forEach(r=>li(r.name,r.rule,u));li('꾸준함 보너스','한 주에 3일 공부하면 3개',u)});
  ask('⭐ 내 별',d,[['닫기']]);
}
function cart(){
  const c=$('cart'),T=trying(),sum=T.reduce((a,x)=>a+x.p,0);c.hidden=!locked();c.classList.toggle('on',!!T.length);c.replaceChildren();if(!locked())return;
  if(!T.length)return c.append(para(mode==='mine'?'한 번 산 것은 계속 내 옷장에 있어요. 언제 갈아입어도 별이 들지 않아요.':'마음에 드는 것을 눌러 먼저 입어 보세요. 입어 보기는 공짜예요.'));
  const u=document.createElement('ul');T.forEach(x=>{const l=document.createElement('li');l.textContent=`${x.n} ⭐ ${x.p}${x.more?' · 색 더하기':''}`;u.append(l)});
  const t=document.createElement('b');t.textContent=T.every(x=>x.t==='bg')?'미리 보는 중':'입어 보는 중 (사면 저장돼요)';const r=document.createElement('div');r.className='row';c.append(t,u,r);
  const lack=sum-S.stars,b=btn(r,lack>0?`별 ${lack}개를 더 모으면 살 수 있어요`:`⭐ ${sum}개로 사기`,false,()=>ask(`별 ${sum}개로 살까요?`,para(`${T.map(x=>x.n).join(', ')}. 사고 나면 별이 ${S.stars-sum}개 남아요. 산 것은 계속 내 옷장에 있어요.`),[['더 생각할래요'],['살래요',()=>buy(T,sum),1]]));
  b.className='buy';b.disabled=lack>0;b.removeAttribute('aria-pressed');btn(r,'원래대로',false,takeOff).removeAttribute('aria-pressed');
}
const g=()=>CH[who].g,FREE='지금은 모든 캐릭터와 옷을 자유롭게 고를 수 있어요. 기본 옷(반팔 티·반바지) 위에 입혀요. 바꾸면 저절로 저장돼요.';
// 얼굴 고르기 단추에 쓸 작은 그림 (머리 쪽만)
const faces={};
function face(c,hk){const key=c+'/'+(hk||'');if(faces[key])return faces[key];const s=.3,v=render(c,null,hk?{hair:[hk,0]}:{},s),w=P.char[CH[c].g].w*s,t=mk(Math.round(w),Math.round(P.char[CH[c].g].h*s*.27));t.getContext('2d').drawImage(v,-PAD*s,-TOP*s);return faces[key]=t}
// 색깔 칸은 고른 옷이 있는 줄 바로 아래에 열려요 (목록이 길어도 색을 바로 바꿀 수 있게)
let tapped=null;
function place(){
  const L=$('items'),C=$('color');L.after(C);const on=L.querySelector('button.on:not(.none)');
  if(on){let e=on;while(e.nextElementSibling&&e.nextElementSibling.offsetTop===on.offsetTop)e=e.nextElementSibling;e.after(C)}
  if(tapped===null)return;const y=tapped;tapped=null;if(!on)return;
  // 누른 옷이 화면에서 움직이지 않게 하고, 색깔 칸이 아래로 가려지면 보일 만큼만 올려요
  window.scrollBy(0,on.getBoundingClientRect().top-y);
  const low=innerHeight-(($('cart').classList.contains('on')&&!$('cart').hidden)?$('cart').offsetHeight+16:8),d=C.getBoundingClientRect().bottom-low;if(d>0)window.scrollBy(0,d);
}
function draw(){$('items').after($('color'));paint();place()}
function paint(){
  render(who,$('big'));stage();const on=shop();
  const sky=!!(S&&S.lit);if(mode==='sky'&&!sky||mode==='mine'&&!on)mode='shop';
  $('mode').hidden=!on&&!sky;$('mode').replaceChildren();[...(on?[['shop','🛍️ 별 상점'],['mine','🧺 내 옷장']]:[['shop','👕 꾸미기']]),...(sky?[['sky','🌌 별자리']]:[])].forEach(([k,n])=>btn($('mode'),n,k===mode,()=>{if(mode===k)return;mode=k;if(k==='mine'&&trying().length)takeOff();else draw()}));
  document.body.classList.toggle('skymode',mode==='sky');$('closet').hidden=mode==='sky';$('cons').hidden=mode!=='sky';if(mode==='sky')PL_SKY.grid($('cons'),S,{ask,light,show:showSky,pic:!!(tryBg||S.bg),photo:c=>{closeAsk();openPhoto('🌌 '+PL_SKY.name(c),`[data-con="${c}"]`)}});
  $('freeMsg').textContent=!S?FREE:S.admin?'선생님 계정은 모든 옷을 바로 입을 수 있어요. 학생에게는 값이 붙은 옷이 상점에서 산 뒤에 저장돼요.'+(S.open?'':' 상점은 아직 닫혀 있어요.'):S.open?'가진 옷은 바꾸면 저절로 저장돼요. 기본 옷(반팔 티·반바지) 위에 입혀요.':FREE+' 모은 별은 별 상점이 열리면 쓸 수 있어요.';
  $('sex').replaceChildren();
  [['girl','👧 여자'],['boy','👦 남자']].forEach(([k,n])=>btn($('sex'),n,k===sex,()=>{sex=k;draw()}));
  $('who').replaceChildren();
  for(const c in CH)if(CH[c].g===sex)btn($('who'),CH[c].n,c===who,()=>{if(who!==c){if(CH[c].g!==g()){wear=fitWear(c,wear);who=c;drop()}who=c;change()}}).prepend(face(c,wear.hair&&wear.hair[0]));
  $('tabs').replaceChildren();
  TAB.forEach(([k,n])=>{if(itemsOf(g(),k).length)btn($('tabs'),n,k===tab,()=>{tab=k;draw()})});
  if(on)btn($('tabs'),'🌄 배경',tab==='bg',()=>{tab='bg';draw()});else if(tab==='bg')tab='top';
  cart();if(tab==='bg')return drawBg();
  if(!itemsOf(g(),tab).length)tab='top';
  $('items').replaceChildren();$('cols').replaceChildren();
  const cur=wear[tab];
  btn($('items'),tab==='hair'?'원래 색':tab==='pet'?'없음':'안 입기',!cur,()=>{if(cur){delete wear[tab];change()}}).classList.add('none');
  // 상점에 아직 값이 없는 새 옷은 숨기고, 내 옷장에서는 가진 것만 보여요
  const list=itemsOf(g(),tab).filter(k=>!on||price(g(),tab,k)!==undefined&&(mode==='shop'||mine(g(),tab,k).length));
  list.forEach(k=>{
    const one=tab==='pet'||tab==='hair',own=on?mine(g(),tab,k):[];let c=cur&&cur[0]===k?cur[1]:(DEF[k]??0);if(locked()&&!one&&!(cur&&cur[0]===k)&&own.length&&!own.includes(c))c=own[0];
    btn($('items'),tab==='hair'?HAIR[k][0]:tab==='pet'?PET[k][0]:NM[g()][k]||k,cur&&cur[0]===k,e=>{tapped=e.currentTarget.getBoundingClientRect().top;if(!cur||cur[0]!==k){puton(tab,[k,one?0:!locked()&&cur&&!fixed(g(),cur[0])?cur[1]:c]);if(tab==='tie')withShirt();change()}else place()}).prepend(copy(tab==='hair'?face(who,k):look(g(),tab,k,c)));
    if(on){const p=price(g(),tab,k),h=S.own[id(g(),tab,k)],s=document.createElement('span');s.className='tag'+(p&&!h?'':' have');s.textContent=!p?'기본':h?'내 옷장':'⭐ '+p;$('items').lastChild.append(s)}});
  if(on&&!list.length){const p=para('아직 없어요. 별 상점에서 골라 보세요.');p.className='note';$('items').append(p)}
  if(tab==='hair'){$('ch').textContent=cur?`머리 색: ${HAIR[cur[0]][0]}`:'머리 색: 원래 색';$('cols').innerHTML='<p>머리카락 색만 바뀌어요. ‘원래 색’을 누르면 처음 색으로 돌아가요.</p>';return}
  if(tab==='pet'){$('ch').textContent=cur?`애완동물: ${PET[cur[0]][0]}`:'애완동물';$('cols').innerHTML='<p>애완동물은 오른발 옆에 앉아 있어요. 색은 바꿀 수 없어요.</p>';return}
  if(cur&&fixed(g(),cur[0])){$('ch').textContent=NM[g()][cur[0]];$('cols').innerHTML='<p>색이 정해져 있어요. 다른 소품의 색을 바꿔서 어울리게 꾸며 보세요.</p>';return}
  $('ch').textContent=cur?`${NM[g()][cur[0]]} 색깔: ${COL[cur[1]][0]}`:'색깔';
  const ownC=cur&&locked()?mine(g(),tab,cur[0]):null;
  if(cur){COL.forEach(([n,h],i)=>{if(ownC&&mode==='mine'&&!ownC.includes(i))return;const b=btn($('cols'),'',i===cur[1],()=>{if(cur[1]!==i){cur[1]=i;change()}});b.style.background=h;b.setAttribute('aria-label',n+(ownC&&ownC.includes(i)?' (가진 색)':''));b.title=n;if(ownC&&ownC.length<COL.length&&ownC.includes(i))b.classList.add('mine')});
    if(ownC&&!ownC.length&&(S.any||[]).includes(id(g(),tab,cur[0])))$('cols').append(para('한 번 사면 모든 색을 별 없이 바꿀 수 있어요.'));
    if(ownC&&mode==='mine'&&ownC.length<COL.length)$('cols').append(para('다른 색은 별 상점에서 ⭐ 1개로 더할 수 있어요.'))}
  else $('cols').innerHTML='<p>먼저 위에서 하나를 골라 주세요.</p>';
}
// 행성 배경 (MY Daily 와 같은 배경). 눌러서 미리 보고, 가진 배경은 바로 써요
function drawBg(){
  $('items').replaceChildren();$('cols').replaceChildren();$('ch').textContent='행성 배경';const now=tryBg||S.bg,free=b=>S.admin||S.bgown.includes(b);
  btn($('items'),'처음 배경',!now,()=>{tryBg=null;setBg(null)}).classList.add('none');
  S.bgs.filter(b=>mode==='shop'||free(b.id)).forEach(b=>{const e=btn($('items'),b.name,now===b.id,()=>{if(free(b.id)){tryBg=null;setBg(b.id)}else if(S.open){tryBg=b.id;draw()}}),i=new Image;i.src=`../daily/img/bg_${b.id}.webp`;i.alt='';e.prepend(i);
    const s=document.createElement('span');s.className='tag'+(S.bgown.includes(b.id)?' have':'');s.textContent=S.bgown.includes(b.id)?'내 옷장':'⭐ '+b.price;e.append(s)});
  $('cols').append(para('배경은 MY Daily에서도 함께 써요.'));
}
// 📸 사진 찍기: 배경을 골라 내 캐릭터 사진을 PNG로 저장해요 (이 기기에만 저장, 서버에는 안 올려요)
// 배경 = [이름, 그리는 함수 또는 bg/ 그림 이름, 먼저 불러올 그림들, 캐릭터 크기]
const GROUND='bg/ground.webp',pics={};
const night=(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b1557');g.addColorStop(1,'#7b6bd6');x.fillStyle=g;x.fillRect(0,0,W,H);
  const r=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)};for(let i=0;i<120;i++){const a=r(i*3+1),b=r(i*3+2);x.fillStyle=i%7?'#fff':'#ffe08a';x.globalAlpha=.35+.6*Math.abs(Math.sin(i*13));x.beginPath();x.arc(a*W,b*H*.68,.9+1.7*Math.abs(Math.sin(i*7)),0,7);x.fill()}x.globalAlpha=1};
const land=(x,W,H,z)=>{const m=pics[GROUND],w=m.naturalWidth*z,h=m.naturalHeight*z;x.drawImage(m,(W-w)/2,H-h,w,h)};
const BGS=[['🪐 우주 행성',(x,W,H)=>{night(x,W,H);land(x,W,H,.65)},[GROUND]],
  ['🌅 노을',(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5b4b9a');g.addColorStop(.45,'#ff9a8b');g.addColorStop(.8,'#ffd6a5');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#fff3c4';x.beginPath();x.arc(W*.75,H*.42,70,0,7);x.fill();x.fillStyle='#8a6fa8';x.beginPath();x.ellipse(W*.2,H*.9,W*.7,H*.16,0,0,7);x.fill();x.fillStyle='#6f5a93';x.beginPath();x.ellipse(W*.9,H*.95,W*.6,H*.15,0,0,7);x.fill()}],
  ['☀️ 맑은 하늘',(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7fbaf5');g.addColorStop(.75,'#dff1ff');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#ffffffdd';[[.2,.15,1],[.75,.25,.8],[.45,.08,.6]].forEach(([a,b,z])=>{[[0,0,46],[40,-14,38],[78,4,40],[36,14,40]].forEach(([dx,dy,r])=>{x.beginPath();x.arc(a*W+dx*z,b*H+dy*z,r*z,0,7);x.fill()})});
    x.fillStyle='#9fd683';x.fillRect(0,H*.86,W,H);x.fillStyle='#86c46c';for(let i=0;i<W;i+=18){x.beginPath();x.moveTo(i,H*.87);x.lineTo(i+6,H*.84);x.lineTo(i+12,H*.87);x.fill()}}],
  ['🌸 벚꽃',(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffd9e6');g.addColorStop(1,'#fff5f8');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#e9c9a8';x.beginPath();x.ellipse(W/2,H*.98,W*.8,H*.13,0,0,7);x.fill();
    for(let i=0;i<70;i++){const a=Math.sin(i*53.1)*.5+.5,b=Math.sin(i*19.7)*.5+.5;x.fillStyle=i%3?'#f7a8c4':'#fbc6d8';x.save();x.translate(a*W,b*H*.9);x.rotate(i);x.beginPath();x.ellipse(0,0,8,5,0,0,7);x.fill();x.restore()}}],
  ['🏫 교실',(x,W,H)=>{x.fillStyle='#f4ead7';x.fillRect(0,0,W,H);x.fillStyle='#b78b5e';x.fillRect(W*.08,H*.1,W*.84,H*.42);x.fillStyle='#2f5d4b';x.fillRect(W*.1,H*.115,W*.8,H*.39);
    x.fillStyle='#e9f2ea';x.textAlign='left';x.font='bold 34px "Playfair Display",Georgia,serif';x.fillText('Hello!',W*.14,H*.22);x.font='22px Pretendard,sans-serif';x.fillText('Nice to',W*.14,H*.29);x.fillText('meet you.',W*.14,H*.33);
    x.fillStyle='#c99a6b';x.fillRect(0,H*.8,W,H);x.strokeStyle='#b0835a';x.lineWidth=2;for(let i=0;i<W;i+=60){x.beginPath();x.moveTo(i,H*.8);x.lineTo(i-40,H);x.stroke()}}],
  // 그림 배경: 고를 때 bg/ 폴더에서 불러와요
  ['🏡 한옥 마당','hanok'],['🏯 궁궐','palace'],['💃 무도회장','ballroom'],['🏆 시상식 무대','stage'],['🏖️ 바닷가','beach'],['⛄ 눈 내리는 마을','snow'],
  ['🍁 단풍길','autumn'],['📚 도서관','library'],['🎠 놀이공원','funpark'],['🕰️ 런던','london'],['🗼 파리','paris'],['🗽 뉴욕','newyork']];
// 완성한 별자리마다 배경이 하나씩 생겨요. 별자리가 잘 보이게 캐릭터를 조금 작게 그려요
const ONE=570; // 별자리 하나와 찍을 때의 캐릭터 키
const bgs=()=>[...(S&&S.sky&&S.sky.length>1?[['🌌 내 별자리 모두',(x,W,H)=>{night(x,W,H);PL_SKY.all(x,W,S.sky,c=>pics[`sky/${c}.webp`]);land(x,W,H,.57)},[...S.sky.map(c=>`sky/${c}.webp`),GROUND],500]]:[]),...(S&&S.sky||[]).map(c=>['🌌 '+PL_SKY.name(c),(x,W,H)=>{night(x,W,H);PL_SKY.photo(x,W,c,pics[`sky/${c}.webp`],H-34-ONE);land(x,W,H,.57)},[`sky/${c}.webp`,GROUND],ONE]),...BGS];
let bg=BGS[0][0],from='#snap';
const cur=()=>bgs().find(B=>B[0]===bg)||BGS[0],needs=B=>typeof B[1]==='string'?[`bg/${B[1]}.webp`]:B[2]||[];
const shotMsg=()=>{$('shotMsg').textContent=(trying().some(x=>x.t!=='bg')?'아직 안 산 옷은 사진에 나오지 않아요. ':'')+'배경을 고르고 저장하세요. 사진은 이 기기에만 저장돼요.'};
// 배경을 그려요. 그림이 아직 안 왔으면 연한 색을 깔고, 다 오면 다시 찍어요
const here=u=>!!(pics[u]&&pics[u].complete&&pics[u].naturalWidth);
function backdrop(x,W,H,B){
  const b=B[1],L=needs(B),wait=L.filter(u=>!here(u));$('shotSave').disabled=$('shotShare').disabled=wait.length>0;
  if(!wait.length)return typeof b==='string'?x.drawImage(pics[L[0]],0,0,W,H):b(x,W,H);
  x.fillStyle='#d9d3f2';x.fillRect(0,0,W,H);$('shotMsg').textContent='배경을 불러오고 있어요…';
  wait.forEach(u=>{if(pics[u])return;const now=()=>!$('photo').hidden&&needs(cur()).includes(u),i=pics[u]=new Image;
    i.onload=()=>{if(now()&&needs(cur()).every(here)){shotMsg();shot()}};
    i.onerror=()=>{delete pics[u];if(now())$('shotMsg').textContent='배경을 불러오지 못했어요. 인터넷을 확인하고 다시 골라 주세요.'};
    i.src=u});
}
function shot(){
  const W=720,H=960,v=$('shot'),B=cur();v.width=W;v.height=H;const x=v.getContext('2d');backdrop(x,W,H,B);
  const l=trying().length?base:{chr:who,wear},c=render(l.chr,null,l.wear,1),z=Math.min((B[3]||898)/c.height,(W-20)/c.width),w=c.width*z,h=c.height*z;
  x.save();x.shadowColor='#0004';x.shadowBlur=14;x.shadowOffsetY=6;x.imageSmoothingQuality='high';x.drawImage(c,(W-w)/2,H-h-34,w,h);x.restore();
  const t=new Date(),d=`${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}`;
  x.font='bold 24px Pretendard,sans-serif';x.textAlign='left';x.fillStyle='#fff';x.shadowColor='#000c';x.shadowBlur=9;for(let i=0;i<2;i++)x.fillText('🪐 MY Planet  ·  '+d,22,H-18);x.shadowBlur=0;
}
// pick = 처음부터 고를 배경 이름, ret = 닫으면 돌아갈 단추
function openPhoto(pick,ret){
  if(typeof pick==='string')bg=pick;const first=$('photo').hidden,L=bgs(),top=first?0:$('bgs').scrollTop;if(!L.some(B=>B[0]===bg))bg=BGS[0][0];if(first)from=ret||'#snap';
  $('bgs').replaceChildren();if(S&&S.lit&&!(S.sky||[]).length)$('bgs').append(para('🌌 별자리를 완성하면 별자리와 함께 찍을 수 있어요.'));
  L.forEach(([n])=>btn($('bgs'),n,n===bg,()=>openPhoto(n)));$('photo').hidden=false;$('bgs').scrollTop=top;shotMsg();shot();
  if(first)($('shotSave').disabled?$('shotClose'):$('shotSave')).focus();else{const b=$('bgs').querySelector('.on');if(b)b.focus({preventScroll:true})}
}
function fileName(){const t=new Date(),p=n=>String(n).padStart(2,'0');return `MY-Planet-${t.getFullYear()}${p(t.getMonth()+1)}${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}.png`}
function photoWire(){
  const close=()=>{$('photo').hidden=true;const b=document.querySelector(from);if(b)b.focus()};
  $('shotClose').onclick=close;
  $('photo').addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  $('photo').addEventListener('click',e=>{if(e.target.id==='photo')close()});
  $('shotSave').onclick=()=>$('shot').toBlob(b=>{const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=fileName();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);$('shotMsg').textContent='저장했어요! 갤러리나 다운로드 폴더에서 찾아보세요.'},'image/png');
  // 휴대폰·태블릿에서는 공유하기(카톡 등으로 보내기, 갤러리에 저장)도 돼요
  const test=new File([new Blob()],'a.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[test]})){$('shotShare').hidden=false;
    $('shotShare').onclick=()=>$('shot').toBlob(b=>{navigator.share({files:[new File([b],fileName(),{type:'image/png'})],title:'MY Planet'}).catch(()=>{})},'image/png')}
}
// 같은 그림을 여러 단추에 쓰려면 복사해야 해요
function copy(v){const o=mk(v.width,v.height);o.getContext('2d').drawImage(v,0,0);return o}
function wire(){
  photoWire();
  $('off').onclick=()=>{const p=wear.pet,h=wear.hair;wear={};if(p)wear.pet=p;if(h)wear.hair=h;change()};
  $('snap').onclick=()=>openPhoto();
  $('rand').onclick=()=>{const r=n=>Math.floor(Math.random()*n),G=g(),pick=k=>{const l=itemsOf(G,k).filter(i=>!locked()||mine(G,k,i).length);if(!l.length)return;const i=l[r(l.length)],o=locked()?mine(G,k,i):null;puton(k,[i,o?o[r(o.length)]:r(COL.length)])};
    const pet=wear.pet,hair=wear.hair;wear={};if(r(5)<1&&itemsOf(G,'one').length)pick('one');else{pick('top');pick('bottom')}if(r(10)<7)pick('socks');pick('shoes');if(pet)wear.pet=pet;if(hair)wear.hair=hair;
    if(!wear.one&&r(3)<1)pick('outer');if(wear.outer&&wear.top&&COLLAR.includes(wear.top[0])&&r(2))pick('tie');if(r(5)<2)pick('hat');if(r(10)<3)pick('face');if(r(5)<1)pick('neck');if(r(6)<1)pick('pin');change()};
  // 저장하기 전에 창을 닫으면 알려 줘요
  window.addEventListener('beforeunload',e=>{if(dirty||saving||skyT){e.preventDefault();e.returnValue=''}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&skyT)saveSky();if(document.hidden&&dirty)save();
    // 다른 앱에서 공부하고 돌아오면 별을 새로 세요
    else if(!document.hidden&&S&&!saving&&Date.now()-got>30000&&!$('app').hidden)reload().then(draw)});
  $('purse').onclick=starBook;window.addEventListener('resize',()=>{stage();place()});
  $('ask').addEventListener('click',e=>{if(e.target.id==='ask')closeAsk()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('ask').hidden)closeAsk()});
}
let parts=null;
window.PL={
  // 교사 화면도 그림이 필요해서 따로 불러요
  ready:()=>parts||(parts=loadParts("parts2.json?v=17")),
  async start(o){
    api=o.api;$('loading').hidden=false;
    try{await window.PL.ready()}catch(e){console.warn(e);$('loading').textContent='그림을 불러오지 못했어요. 새로고침해 주세요.';return}
    let saved=null;await Promise.all([api.load().then(r=>saved=r).catch(e=>console.warn(e)),api.home?reload():0]);
    const l=cleanLook(saved);
    who=l.chr;wear=l.wear;sex=CH[who].g;drop();base=clone({chr:who,wear});
    $('loading').hidden=true;$('app').hidden=false;wire();draw();
    status(saved&&CH[saved.chr]?'저장된 캐릭터를 불러왔어요':saved?'MY Planet 2.0이에요! 새 캐릭터를 골라 꾸며 보세요':'처음이에요! 골라서 꾸며 보세요');
    window.ready=1;
  }
};
})();
