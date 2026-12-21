/* MY Planet · 캐릭터 꾸미기 화면 (Claude)
 * auth.js 가 로그인 뒤에 window.PL.start({ email, name, api }) 를 불러요.
 * api.load() → { chr, wear } 또는 null,  api.save({ chr, wear }) → 서버 pl_avatars 에 저장.
 * 바꾸면 1초 뒤 저절로 저장해요. 저장이 안 되면 다시 저장 버튼이 나와요.
 */
let who='rabbit',tab='hat',wear={};
(function(){
"use strict";
const $=i=>document.getElementById(i);
let api=null,timer=0,dirty=false,saving=false;
const UNSAFE='똬리 뱀은 팔다리가 없어서 모자·리본, 안경, 목도리만 할 수 있어요. 다른 친구로 바꾸면 입던 옷이 그대로 있어요.';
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
function draw(){
  render(who,$('big'));$('who').replaceChildren();
  for(const c in CH){const v=mk(1,1);render(c,v,wear,.3);btn($('who'),CH[c].n,c===who,()=>{if(who!==c){who=c;change()}}).prepend(v)}
  const only=CH[who].only;
  $('tabs').replaceChildren();TAB.forEach(([k,n])=>btn($('tabs'),n,k===tab,()=>{tab=k;draw()}).classList.toggle('dim',!!only&&!only.includes(k)));
  $('items').replaceChildren();$('cols').replaceChildren();
  if(only&&!only.includes(tab)){$('items').innerHTML=`<p class="note">${UNSAFE}</p>`;$('ch').textContent='색깔';return}
  if(tab==='uni'){
    const on=u=>wear.top&&wear.top[0]===u[1]&&wear.skirt&&wear.skirt[0]===u[2];
    btn($('items'),'안 입기',!UNI.some(on),()=>{if(UNI.some(on)){delete wear.top;delete wear.skirt;change()}}).classList.add('none');
    UNI.forEach(u=>{const v=mk(400,350),x=v.getContext('2d');x.translate(200,-580);bottom(x,u[2],P.item[u[2]].img,u[1]);const q=P.item[u[1]],[,,sx,sy,dy]=IT[u[1]];x.drawImage(q.img,q.x*sx,q.y+dy,q.w*sx,q.h*sy);
      btn($('items'),u[0],on(u),()=>{puton('skirt',[u[2],0]);puton('top',[u[1],0]);change()}).prepend(v)});
    $('ch').textContent='색깔';$('cols').innerHTML='<p>교복은 정해진 색으로 입어요. 윗옷과 치마 칸에서 다른 옷과 섞어 입을 수도 있어요.</p>';return}
  const cur=wear[tab];
  btn($('items'),'안 입기',!cur,()=>{if(cur){delete wear[tab];change()}}).classList.add('none');
  Object.keys(IT).filter(k=>IT[k][1]===tab).forEach((k,i)=>{
    const c=cur?cur[1]:[0,2,8,5][i%4],v=mk(P.item[k].w,P.item[k].h);v.getContext('2d').drawImage(dye(k,c),0,0);
    btn($('items'),IT[k][0],cur&&cur[0]===k,()=>{if(!cur||cur[0]!==k){puton(tab,[k,c]);change()}}).prepend(v)});
  if(cur&&IT[cur[0]][6]){$('ch').textContent=IT[cur[0]][0];$('cols').innerHTML='<p>교복은 정해진 색으로 입어요.</p>';return}
  $('ch').textContent=cur?`${IT[cur[0]][0]} 색깔: ${COL[cur[1]][0]}`:'색깔';
  if(cur)COL.forEach(([n,h],i)=>{const b=btn($('cols'),'',i===cur[1],()=>{if(cur[1]!==i){cur[1]=i;change()}});b.style.background=h;b.setAttribute('aria-label',n);b.title=n});
  else $('cols').innerHTML='<p>먼저 위에서 하나를 골라 주세요.</p>';
}
function wire(){
  $('off').onclick=()=>{wear={};change()};
  $('rand').onclick=()=>{const r=n=>Math.floor(Math.random()*n),pick=k=>{const l=Object.keys(IT).filter(i=>IT[i][1]===k);wear[k]=[l[r(l.length)],r(COL.length)]};
    wear={};if(r(5)<2)pick('set');else{pick('top');pick(r(2)?'skirt':'pants')}pick('shoes');if(r(4))pick('hat');if(!r(2))pick('face');if(!r(4))pick('neck');
    if(CH[who].only){pick('hat');if(r(3))pick('face');if(r(2))pick('neck')}change()};
  // 저장하기 전에 창을 닫으면 알려 줘요
  window.addEventListener('beforeunload',e=>{if(dirty||saving){e.preventDefault();e.returnValue=''}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
}
let parts=null;
window.PL={
  // 교사 화면도 그림이 필요해서 따로 불러요
  ready:()=>parts||(parts=loadParts('parts.json?v=1')),
  async start(o){
    api=o.api;$('loading').hidden=false;
    try{await window.PL.ready()}catch(e){console.warn(e);$('loading').textContent='그림을 불러오지 못했어요. 새로고침해 주세요.';return}
    let saved=null;try{saved=await api.load()}catch(e){console.warn(e)}
    const l=cleanLook(saved||{chr:'rabbit',wear:{hat:['beret',0],top:['cardigan',2],skirt:['skirt',6],shoes:['strap',0]}});
    who=l.chr;wear=l.wear;
    $('loading').hidden=true;$('app').hidden=false;wire();draw();
    status(saved?'저장된 캐릭터를 불러왔어요':'처음이에요! 마음에 드는 친구를 골라 꾸며 보세요');
    window.ready=1;
  }
};
})();
