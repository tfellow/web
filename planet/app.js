/* MY Planet 2.0 · 캐릭터 꾸미기 화면 (Claude)
 * auth.js 가 로그인 뒤에 window.PL.start({ email, name, api }) 를 불러요.
 * api.load() → { chr: "g0"~"b7", wear } 또는 null (1.0 동물 캐릭터면 처음 모습으로 바꿔요),  api.save({ chr, wear }) → 서버 pl_avatars 에 저장.
 * 바꾸면 1초 뒤 저절로 저장해요. 저장이 안 되면 다시 저장 버튼이 나와요.
 */
let who='g0',tab='top',wear={},sex='girl';
(function(){
"use strict";
const $=i=>document.getElementById(i);
let api=null,timer=0,dirty=false,saving=false;
function btn(p,label,on,f){const b=document.createElement('button');b.type='button';if(label)b.append(label);b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on);b.onclick=f;p.append(b);return b}
function status(t,err,retry){const s=$('saved');s.textContent=t;s.classList.toggle('err',!!err);if(retry){const b=document.createElement('button');b.type='button';b.textContent='다시 저장';b.onclick=save;s.append(b)}}
async function save(){
  if(!api)return;clearTimeout(timer);
  if(saving){timer=setTimeout(save,600);return}
  saving=true;dirty=false;status('저장하는 중…');
  try{await api.save({chr:who,wear});
    const t=new Date();status(`저장했어요 ✓ ${t.getHours()}:${String(t.getMinutes()).padStart(2,'0')}`)}
  catch(e){console.warn(e);dirty=true;status('저장하지 못했어요. 인터넷을 확인해 주세요.',true,true)}
  finally{saving=false}
}
// 바꿀 때마다 부르는 함수: 화면을 다시 그리고 1초 뒤 저장해요
function change(){dirty=true;draw();clearTimeout(timer);timer=setTimeout(save,1000);status('바꾼 내용을 곧 저장해요')}
const g=()=>CH[who].g;
// 얼굴 고르기 단추에 쓸 작은 그림 (머리 쪽만)
const faces={};
function face(c,hk){const key=c+'/'+(hk||'');if(faces[key])return faces[key];const s=.3,v=render(c,null,hk?{hair:[hk,0]}:{},s),w=P.char[CH[c].g].w*s,t=mk(Math.round(w),Math.round(v.height*.27));t.getContext('2d').drawImage(v,-PAD*s,0);return faces[key]=t}
function draw(){
  render(who,$('big'));
  $('sex').replaceChildren();
  [['girl','👧 여자'],['boy','👦 남자']].forEach(([k,n])=>btn($('sex'),n,k===sex,()=>{sex=k;draw()}));
  $('who').replaceChildren();
  for(const c in CH)if(CH[c].g===sex)btn($('who'),CH[c].n,c===who,()=>{if(who!==c){if(CH[c].g!==g())wear=fitWear(c,wear);who=c;change()}}).prepend(face(c,wear.hair&&wear.hair[0]));
  $('tabs').replaceChildren();
  TAB.forEach(([k,n])=>{if(itemsOf(g(),k).length)btn($('tabs'),n,k===tab,()=>{tab=k;draw()})});
  if(!itemsOf(g(),tab).length)tab='top';
  $('items').replaceChildren();$('cols').replaceChildren();
  const cur=wear[tab];
  btn($('items'),tab==='hair'?'원래 색':tab==='pet'?'없음':'안 입기',!cur,()=>{if(cur){delete wear[tab];change()}}).classList.add('none');
  itemsOf(g(),tab).forEach(k=>{
    const c=cur&&cur[0]===k?cur[1]:(DEF[k]??0);
    const one=tab==='pet'||tab==='hair';
    btn($('items'),tab==='hair'?HAIR[k][0]:tab==='pet'?PET[k][0]:NM[g()][k]||k,cur&&cur[0]===k,()=>{if(!cur||cur[0]!==k){puton(tab,[k,one?0:cur&&!fixed(g(),cur[0])?cur[1]:c]);change()}}).prepend(copy(tab==='hair'?face(who,k):look(g(),tab,k,c)))});
  if(tab==='hair'){$('ch').textContent=cur?`머리 색: ${HAIR[cur[0]][0]}`:'머리 색: 원래 색';$('cols').innerHTML='<p>머리카락 색만 바뀌어요. ‘원래 색’을 누르면 처음 색으로 돌아가요.</p>';return}
  if(tab==='pet'){$('ch').textContent=cur?`애완동물: ${PET[cur[0]][0]}`:'애완동물';$('cols').innerHTML='<p>애완동물은 오른발 옆에 앉아 있어요. 색은 바꿀 수 없어요.</p>';return}
  if(cur&&fixed(g(),cur[0])){$('ch').textContent=NM[g()][cur[0]];$('cols').innerHTML='<p>교복은 색이 정해져 있어요. 양말과 신발, 다른 소품으로 꾸며 보세요.</p>';return}
  $('ch').textContent=cur?`${NM[g()][cur[0]]} 색깔: ${COL[cur[1]][0]}`:'색깔';
  if(cur)COL.forEach(([n,h],i)=>{const b=btn($('cols'),'',i===cur[1],()=>{if(cur[1]!==i){cur[1]=i;change()}});b.style.background=h;b.setAttribute('aria-label',n);b.title=n});
  else $('cols').innerHTML='<p>먼저 위에서 하나를 골라 주세요.</p>';
}
// 📸 사진 찍기: 배경을 골라 내 캐릭터 사진을 PNG로 저장해요 (이 기기에만 저장, 서버에는 안 올려요)
const BGS=[['🪐 우주 행성',(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#211a66');g.addColorStop(1,'#7b6bd6');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#fff';for(let i=0;i<60;i++){const a=Math.sin(i*91.7)*.5+.5,b=Math.sin(i*37.3)*.5+.5;x.globalAlpha=.4+.6*Math.abs(Math.sin(i*13));x.beginPath();x.arc(a*W,b*H*.6,1+2*Math.abs(Math.sin(i*7)),0,7);x.fill()}x.globalAlpha=1;
    const p=x.createRadialGradient(W/2,H*.72,10,W/2,H*1.4,W*1.1);p.addColorStop(0,'#c9eeae');p.addColorStop(1,'#7cc47a');x.fillStyle=p;x.beginPath();x.arc(W/2,H*1.55,W*1.12,0,7);x.fill()}],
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
const bgImg={},SHOT_MSG='배경을 고르고 저장하세요. 사진은 이 기기에만 저장돼요.';
// 배경을 그려요. 그림이 아직 안 왔으면 연한 색을 깔고, 다 오면 다시 찍어요
function backdrop(x,W,H){
  const b=BGS[bg][1],save=$('shotSave'),share=$('shotShare');save.disabled=share.disabled=false;
  if(typeof b==='function')return b(x,W,H);
  const im=bgImg[b];if(im&&im.complete&&im.naturalWidth)return x.drawImage(im,0,0,W,H);
  x.fillStyle='#d9d3f2';x.fillRect(0,0,W,H);save.disabled=share.disabled=true;$('shotMsg').textContent='배경을 불러오고 있어요…';
  if(im)return;const now=()=>BGS[bg][1]===b&&!$('photo').hidden,i=bgImg[b]=new Image;
  i.onload=()=>{if(now()){$('shotMsg').textContent=SHOT_MSG;shot()}};
  i.onerror=()=>{delete bgImg[b];if(now())$('shotMsg').textContent='배경을 불러오지 못했어요. 인터넷을 확인하고 다시 골라 주세요.'};
  i.src='bg/'+b+'.webp';
}
let bg=0;
function shot(){
  const W=720,H=960,v=$('shot');v.width=W;v.height=H;const x=v.getContext('2d');backdrop(x,W,H);
  const c=render(who,null,wear,1),z=Math.min(860/c.height,(W-20)/c.width),w=c.width*z,h=c.height*z;
  x.save();x.shadowColor='#0004';x.shadowBlur=14;x.shadowOffsetY=6;x.drawImage(c,(W-w)/2,H-h-34,w,h);x.restore();
  const t=new Date(),d=`${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}`;
  x.font='bold 24px Pretendard,sans-serif';x.textAlign='left';x.fillStyle='#fff';x.shadowColor='#0007';x.shadowBlur=6;x.fillText('🪐 MY Planet  ·  '+d,22,H-18);x.shadowBlur=0;
}
function openPhoto(){
  const top=$('bgs').scrollTop;$('bgs').replaceChildren();BGS.forEach(([n],i)=>btn($('bgs'),n,i===bg,()=>{bg=i;openPhoto()}));
  $('bgs').scrollTop=top;$('shotMsg').textContent=SHOT_MSG;const first=$('photo').hidden;$('photo').hidden=false;shot();if(first)($('shotSave').disabled?$('shotClose'):$('shotSave')).focus();
}
function fileName(){const t=new Date(),p=n=>String(n).padStart(2,'0');return `MY-Planet-${t.getFullYear()}${p(t.getMonth()+1)}${p(t.getDate())}-${p(t.getHours())}${p(t.getMinutes())}.png`}
function photoWire(){
  const close=()=>{$('photo').hidden=true;$('snap').focus()};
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
  $('snap').onclick=openPhoto;
  $('rand').onclick=()=>{const r=n=>Math.floor(Math.random()*n),G=g(),pick=k=>{const l=itemsOf(G,k);if(l.length)puton(k,[l[r(l.length)],r(COL.length)])};
    const pet=wear.pet,hair=wear.hair;wear={};if(r(5)<1&&itemsOf(G,'one').length)pick('one');else{pick('top');pick('bottom')}if(r(10)<7)pick('socks');pick('shoes');if(pet)wear.pet=pet;if(hair)wear.hair=hair;
    if(!wear.one&&r(3)<1)pick('outer');if(wear.outer&&r(2))pick('tie');if(r(5)<2)pick('hat');if(r(10)<3)pick('face');if(r(5)<1)pick('neck');change()};
  // 저장하기 전에 창을 닫으면 알려 줘요
  window.addEventListener('beforeunload',e=>{if(dirty||saving){e.preventDefault();e.returnValue=''}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
}
let parts=null;
window.PL={
  // 교사 화면도 그림이 필요해서 따로 불러요
  ready:()=>parts||(parts=loadParts("parts2.json?v=8")),
  async start(o){
    api=o.api;$('loading').hidden=false;
    try{await window.PL.ready()}catch(e){console.warn(e);$('loading').textContent='그림을 불러오지 못했어요. 새로고침해 주세요.';return}
    let saved=null;try{saved=await api.load()}catch(e){console.warn(e)}
    const l=cleanLook(saved);
    who=l.chr;wear=l.wear;sex=CH[who].g;
    $('loading').hidden=true;$('app').hidden=false;wire();draw();
    status(saved&&CH[saved.chr]?'저장된 캐릭터를 불러왔어요':saved?'MY Planet 2.0이에요! 새 캐릭터를 골라 꾸며 보세요':'처음이에요! 마음에 드는 친구를 골라 꾸며 보세요');
    window.ready=1;
  }
};
})();
