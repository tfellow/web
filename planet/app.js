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
function face(c){if(faces[c])return faces[c];const v=render(c,null,{},.3),t=mk(v.width,Math.round(v.height*.27));t.getContext('2d').drawImage(v,0,0);return faces[c]=t}
function draw(){
  render(who,$('big'));
  $('sex').replaceChildren();
  [['girl','👧 여자'],['boy','👦 남자']].forEach(([k,n])=>btn($('sex'),n,k===sex,()=>{sex=k;draw()}));
  $('who').replaceChildren();
  for(const c in CH)if(CH[c].g===sex)btn($('who'),CH[c].n,c===who,()=>{if(who!==c){if(CH[c].g!==g())wear=fitWear(c,wear);who=c;change()}}).prepend(face(c));
  $('tabs').replaceChildren();
  TAB.forEach(([k,n])=>{if(itemsOf(g(),k).length)btn($('tabs'),n,k===tab,()=>{tab=k;draw()})});
  if(!itemsOf(g(),tab).length)tab='top';
  $('items').replaceChildren();$('cols').replaceChildren();
  const cur=wear[tab];
  btn($('items'),'안 입기',!cur,()=>{if(cur){delete wear[tab];change()}}).classList.add('none');
  itemsOf(g(),tab).forEach(k=>{
    const c=cur&&cur[0]===k?cur[1]:(DEF[k]??0);
    btn($('items'),NM[g()][k]||k,cur&&cur[0]===k,()=>{if(!cur||cur[0]!==k){puton(tab,[k,cur?cur[1]:c]);change()}}).prepend(copy(dye(g(),k,c)))});
  $('ch').textContent=cur?`${NM[g()][cur[0]]} 색깔: ${COL[cur[1]][0]}`:'색깔';
  if(cur)COL.forEach(([n,h],i)=>{const b=btn($('cols'),'',i===cur[1],()=>{if(cur[1]!==i){cur[1]=i;change()}});b.style.background=h;b.setAttribute('aria-label',n);b.title=n});
  else $('cols').innerHTML='<p>먼저 위에서 하나를 골라 주세요.</p>';
}
// 같은 그림을 여러 단추에 쓰려면 복사해야 해요
function copy(v){const o=mk(v.width,v.height);o.getContext('2d').drawImage(v,0,0);return o}
function wire(){
  $('off').onclick=()=>{wear={};change()};
  $('suit').onclick=()=>{wear=JSON.parse(JSON.stringify(LOOKS.suit[g()]));change()};
  $('uni').onclick=()=>{wear=JSON.parse(JSON.stringify(LOOKS.uni[g()]));change()};
  $('rand').onclick=()=>{const r=n=>Math.floor(Math.random()*n),G=g(),pick=k=>{const l=itemsOf(G,k);if(l.length)wear[k]=[l[r(l.length)],r(COL.length)]};
    wear={};if(r(5)<1&&itemsOf(G,'one').length)pick('one');else{pick('top');pick('bottom')}pick('shoes');
    if(r(3)<1)pick('outer');if(wear.outer&&r(2))pick('tie');if(r(5)<2)pick('hat');if(r(10)<3)pick('face');if(r(5)<1)pick('neck');change()};
  // 저장하기 전에 창을 닫으면 알려 줘요
  window.addEventListener('beforeunload',e=>{if(dirty||saving){e.preventDefault();e.returnValue=''}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
}
let parts=null;
window.PL={
  // 교사 화면도 그림이 필요해서 따로 불러요
  ready:()=>parts||(parts=loadParts('parts2.json?v=1')),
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
