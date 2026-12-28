/* MY Planet · 🌌 별자리 (Claude, 2026-12-26)
 * 모은 별로 별자리의 별을 하나씩 켜요. 다 켜면 그림과 짧은 영어 이야기가 열리고, 내 행성의 하늘에도 떠요.
 * 별 위치·이야기·낱말: sky-data.js (CONS), 그림: sky/<id>.webp, 켜기 규칙: supabase_stars.sql 의 pl_light.
 * app.js 가 PL_SKY.grid(상자, S, {ask, light, show, pic, photo}), PL_SKY.stage(그림판, 너비, 높이, 별자리 id 들, 다시 그리기),
 *   PL_SKY.photo(그림판, 사진 너비, 별자리 id, 별자리 그림) 를 불러요. photo = 📸 완성한 별자리와 함께 찍는 사진의 하늘, all = 완성한 별자리를 모두 넣은 하늘. S.show = 하늘에 띄우기로 고른 별자리(6개까지, 서버의 pl_sky).
 */
(function(){
"use strict";
const W=280,H=210,P=36,D=Math.PI/180;
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e};
// 하늘의 둥근 면을 평면으로 펴요 (별자리 가운데를 기준으로 한 입체 투영). 하늘을 올려다볼 때처럼 동쪽이 왼쪽이에요
function flat(st){
  const v=st.map(([r,d])=>{const a=r*15*D,b=d*D;return[Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)]});
  const m=[0,1,2].map(i=>v.reduce((s,x)=>s+x[i],0)),l=Math.hypot(...m),a0=Math.atan2(m[1],m[0]),d0=Math.asin(m[2]/l);
  const p=st.map(([r,d])=>{const a=r*15*D-a0,b=d*D,k=2/(1+Math.sin(d0)*Math.sin(b)+Math.cos(d0)*Math.cos(b)*Math.cos(a));return[-k*Math.cos(b)*Math.sin(a),-k*(Math.cos(d0)*Math.sin(b)-Math.sin(d0)*Math.cos(b)*Math.cos(a))]});
  const x=p.map(q=>q[0]),y=p.map(q=>q[1]),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y),s=Math.min((W-2*P)/(x1-x0),(H-2*P)/(y1-y0));
  return p.map(q=>[W/2+(q[0]-(x0+x1)/2)*s,H/2+(q[1]-(y0+y1)/2)*s]);
}
CONS.forEach(c=>{c.p=flat(c.st)});
const by=id=>CONS.find(c=>c.id===id),rad=m=>Math.max(2.4,5.6-m*.85),lit=(S,c)=>Math.min(S.lit[c.id]||0,c.st.length),full=(S,c)=>lit(S,c)===c.st.length;
// 별자리 그림. n = 켠 별 수, next = 다음에 켤 별을 동그라미로 알려 줘요
function svg(c,n,next){
  const f=x=>x.toFixed(1),done=n===c.st.length;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${done?`<image class="s-art" x="${c.art[0]}" y="${c.art[1]}" width="${c.art[2]}" height="${c.art[3]}" href="sky/${c.id}.webp"/>`:''}`+
    c.ln.map(([a,b])=>`<line${Math.max(a,b)<n?' class="on"':''} x1="${f(c.p[a][0])}" y1="${f(c.p[a][1])}" x2="${f(c.p[b][0])}" y2="${f(c.p[b][1])}"/>`).join('')+
    c.p.map((q,i)=>{const r=rad(c.st[i][2]),x=f(q[0]),y=f(q[1]);return (i<n?`<circle class="s-glow" cx="${x}" cy="${y}" r="${f(r*3.4)}"/>`:next&&i===n?`<circle class="s-next" cx="${x}" cy="${y}" r="${f(r+7)}"/>`:'')+`<circle class="s-dot${i<n?' on':''}" cx="${x}" cy="${y}" r="${f(r)}"/>`}).join('')+'</svg>';
}
const GLOW='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="skyGlow"><stop offset="0" stop-color="#ffe89a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd35c" stop-opacity=".45"/><stop offset="1" stop-color="#ffd35c" stop-opacity="0"/></radialGradient></defs></svg>';
function grid(box,S,o){
  box.innerHTML=GLOW;const can=S.open||S.admin,L=CONS.filter(c=>full(S,c)).length;
  box.append(el('p','s-lead',(can?'별자리를 눌러 별을 하나씩 켜 보세요. 별 하나에 ⭐ 1개예요. 다 켜면 영어 이야기가 열려요.':'별 상점이 열리면 모은 별로 하나씩 켤 수 있어요. 다 켜면 영어 이야기가 열려요.')+` 지금까지 ${L}개를 완성했어요.`));if(o.show&&S.show&&S.sky.length)box.append(picker(S,o));
  [['⭐ 유명한 별자리',0],['🎂 생일 별자리',1]].forEach(([t,d])=>{
    const G=CONS.filter(c=>!!c.day===!!d),g=el('div','s-grid');box.append(el('h2','',t+' ',el('small','',`${G.filter(c=>full(S,c)).length} / ${G.length}`)),g);
    G.forEach(c=>{const n=lit(S,c),b=el('button','s-card'+(full(S,c)?' done':''));b.type='button';b.dataset.con=c.id;b.innerHTML=svg(c,n);const en=el('i','',c.en);en.lang='en';
      b.append(el('b','',c.ko),en);if(c.day)b.append(el('span','',c.day.replace('~',' ~ ')));b.append(el('em','',full(S,c)?'✨ 완성':`⭐ ${n} / ${c.st.length}`));b.onclick=()=>open(c,S,o);g.append(b)});
  });
}
// 별자리 하나를 크게: 별 켜기, 이야기
function open(c,S,o){
  const body=el('div','s-one'),pic=el('div','s-pic'),msg=el('p','s-msg'),act=el('div','act'),story=el('div','s-story');msg.setAttribute('role','status');body.append(pic,msg,act,story);let busy=false,ko=false;
  const btn=(t,f,k)=>{const b=el('button',k||'',t);b.type='button';b.onclick=f;return b};
  function paint(fresh){
    const n=lit(S,c),N=c.st.length,done=n===N,can=S.open||S.admin;pic.innerHTML=GLOW+svg(c,n,can);pic.classList.toggle('done',done);pic.classList.toggle('fresh',!!fresh&&done);
    msg.textContent=done?(fresh?'✨ 별자리를 완성했어요! 내 행성의 하늘에도 떴어요.':'✨ 완성한 별자리예요.'):`켠 별 ${n} / ${N}`+(can?` · 남은 별 ⭐ ${S.stars}`:'');
    act.replaceChildren();
    if(!done){
      const lack=!S.admin&&S.stars<1,b=btn(!can?'별 상점이 열리면 켤 수 있어요':lack?'별이 모자라요. 공부하고 다시 와요':S.admin?'다음 별 켜기 (선생님은 공짜)':'⭐ 1개로 다음 별 켜기',light,'snap');b.disabled=!can||lack;act.append(b);
    }else if(o.photo)act.append(btn('📸 이 별자리와 사진 찍기',()=>o.photo(c.id),'snap'));
    story.replaceChildren();if(done||S.admin)tell(done);
  }
  async function light(){
    if(busy)return;busy=true;const b=act.firstChild,n=lit(S,c)+1;b.disabled=true;b.textContent='켜는 중이에요…';
    try{S=await o.light(c.id,n);paint(true);const x=act.querySelector('button');
      // 다 켰으면 완성 그림이 보이게 맨 위로 올려요
      if(x&&!full(S,c))x.focus();else{msg.tabIndex=-1;msg.focus({preventScroll:true});body.parentNode.scrollTop=0}}
    catch(e){console.warn(e);const m=e.message||'';if(e.S)S=e.S;paint();msg.textContent=/PL_STARS/.test(m)?'별이 모자라요.':/CLOSED/.test(m)?'지금은 상점이 닫혀 있어요.':'켜지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.';const x=act.querySelector('button:not(:disabled)');if(x)x.focus()}
    finally{busy=false}
  }
  function tell(done){
    const h=el('h3','',c.en);h.lang='en';story.append(h);if(!done)story.append(el('p','s-note','학생에게는 별을 모두 켠 뒤에 이야기가 보여요.'));
    const t=el('div','s-text');c.story.forEach(([e,k])=>{const a=el('p','',e);a.lang='en';t.append(a);if(ko)t.append(el('p','ko',k))});
    const bar=el('div','act'),k=btn(ko?'한국어 숨기기':'한국어로 보기',()=>{ko=!ko;story.replaceChildren();tell(done);story.querySelector('[data-ko]').focus()});k.dataset.ko=1;
    if(window.speechSynthesis&&window.SpeechSynthesisUtterance){const s=btn('🔊 듣기',()=>{const y=speechSynthesis;if(y.speaking){y.cancel();return}const u=new SpeechSynthesisUtterance(c.story.map(x=>x[0]).join(' '));u.lang='en-US';u.rate=.9;const v=y.getVoices().find(v=>/^en[-_]US/i.test(v.lang));if(v)u.voice=v;u.onstart=()=>{s.textContent='⏹ 멈추기'};u.onend=u.onerror=()=>{s.textContent='🔊 듣기'};y.speak(u)});bar.append(s)}
    bar.append(k);const w=el('ul','s-words');c.words.forEach(([e,m])=>{const b=el('b','',e);b.lang='en';w.append(el('li','',b,' '+m))});story.append(t,bar,w);
  }
  paint();o.ask(`🌌 ${c.ko}`,body,[['닫기']],`[data-con="${c.id}"]`);
}
// 별자리 하나를 (X, Y) 에 z 배로 그려요. 작게 그려도 선과 별이 보이게 가장 가는 굵기를 정해 두어요
function mini(x,c,m,X,Y,z){
  x.save();x.translate(X,Y);x.scale(z,z);if(m&&m.complete&&m.naturalWidth){x.globalAlpha=.6;x.drawImage(m,...c.art)}
  x.globalAlpha=.9;x.strokeStyle='#ffdf7e';x.lineWidth=Math.max(2.4,1/z);x.beginPath();c.ln.forEach(([a,b])=>{x.moveTo(...c.p[a]);x.lineTo(...c.p[b])});x.stroke();
  x.globalAlpha=1;x.fillStyle='#fff2bf';c.p.forEach((q,j)=>{x.beginPath();x.arc(q[0],q[1],Math.max(rad(c.st[j][2])*1.25,1.5/z),0,7);x.fill()});x.restore();
}
// 내 행성의 하늘: 고른 별자리를 캐릭터 왼쪽과 오른쪽에 번갈아 띄워요 (한쪽에 3개까지). 하늘의 넓이에 맞춰 크기를 정해요
const img={},MAX=6;
function stage(x,w,h,ids,again){
  const L=ids.slice(0,MAX).map(by).filter(Boolean),side=Math.max(w/2-h*.13-6,w*.31),top=w<340?64:52,g=h*.51,bot=h-g+Math.max(g/742,w/1276)*60; // 땅 그림(bg/ground.webp)의 집 지붕 언저리까지
  [0,1].forEach(R=>{const G=L.filter((_,i)=>i%2===R),n=G.length;if(!n)return;let B=null;
    for(const cols of [1,2]){const rows=Math.ceil(n/cols),ph=(bot-top)/rows,bw=Math.min(side/(cols>1?1.85:1),ph*W/H,170);if(!B||bw>B.bw*1.05)B={cols,rows,ph,bw}}
    const {cols,rows,ph,bw}=B,bh=bw*H/W;
    G.forEach((c,i)=>{const r=Math.floor(i/cols),k=i%cols,free=side-bw,t=cols>1?k:rows>1?(r%2?.85:.1):.25,X=6+free*t,Y=top+(ph-bh)*(rows>1?r/(rows-1):R?.75:.3)+r*ph+(cols>1&&k?ph*.12:0);
      let m=img[c.id];if(!m){m=img[c.id]=new Image;m.onload=again;m.src=`sky/${c.id}.webp`}
      mini(x,c,m,R?w-X-bw:X,Y,bw/W)})});
}
// 하늘에 띄울 별자리 고르기: 완성한 별자리 단추를 누르면 뜨고, 다시 누르면 내려와요
function picker(S,o){
  const d=el('div','s-show'),h=el('h2','','🌌 내 하늘에 띄울 별자리 '),num=el('small'),msg=el('p','s-tip'),box=el('div','s-chips');h.append(num);msg.setAttribute('role','status');d.append(h,msg,box);
  const base=o.pic?'지금은 행성 배경을 쓰고 있어서 별자리가 안 보여요. 🛍️ 별 상점의 🌄 배경에서 "처음 배경"을 고르면 보여요.':`누르면 하늘에 뜨고, 다시 누르면 내려와요. ${MAX}개까지 띄울 수 있어요.`;
  const B=S.sky.map(id=>{const b=el('button');b.type='button';b.dataset.show=id;b.onclick=()=>{const on=S.show.includes(id);
      if(!on&&S.show.length>=MAX){msg.textContent=`${MAX}개를 모두 골랐어요. 하나를 눌러 내린 다음 골라 주세요.`;return}
      const want=on?S.show.filter(x=>x!==id):[...S.show,id];o.show(S.sky.filter(x=>want.includes(x)));paint()};box.append(b);return b});
  function paint(){num.textContent=`${S.show.length} / ${Math.min(MAX,S.sky.length)}`;msg.textContent=base;B.forEach(b=>{const on=S.show.includes(b.dataset.show);b.className=on?'on':'';b.setAttribute('aria-pressed',on);b.textContent=(on?'✓ ':'')+by(b.dataset.show).ko})}
  paint();return d;
}
// 사진 속 하늘: 완성한 별자리 하나를 영어 이름과 함께 그려요. 이름과 캐릭터 머리(head) 사이의 한가운데에 놓아요
function photo(x,w,id,m,head){
  const c=by(id),z=w*.42/W,Y=112+(head-112-H*z)/2;x.save();x.textAlign='center';x.fillStyle='#fff2bf';x.shadowColor='#ffd35c99';x.shadowBlur=16;
  x.font='bold 50px "Playfair Display",Georgia,serif';x.fillText(c.en,w/2,68);x.shadowBlur=0;x.font='600 22px Pretendard,sans-serif';x.fillStyle='#e6deff';x.fillText(c.ko,w/2,100);
  x.translate((w-W*z)/2,Y);x.scale(z,z);x.globalAlpha=.72;x.drawImage(m,...c.art);x.globalAlpha=1;
  x.strokeStyle='#ffdf7e';x.lineWidth=1.7;x.lineCap='round';x.shadowColor='#ffd35c';x.shadowBlur=10;x.beginPath();c.ln.forEach(([a,b])=>{x.moveTo(...c.p[a]);x.lineTo(...c.p[b])});x.stroke();x.shadowBlur=0;
  c.p.forEach((q,j)=>{const r=rad(c.st[j][2]),g=x.createRadialGradient(...q,0,...q,r*3.6);g.addColorStop(0,'#ffe89af2');g.addColorStop(.35,'#ffd35c73');g.addColorStop(1,'#ffd35c00');
    x.fillStyle=g;x.beginPath();x.arc(...q,r*3.6,0,7);x.fill();x.fillStyle='#fffbe6';x.beginPath();x.arc(...q,r,0,7);x.fill()});x.restore();
}
// 사진 속 하늘: 완성한 별자리를 모두. 가장 크게 그릴 수 있는 줄 수를 골라요
function all(x,w,ids,pic){
  const L=ids.map(by).filter(Boolean),n=L.length,T=112,A=338,F=w-56;let B={bw:0};
  for(let cols=1;cols<=7;cols++){const rows=Math.ceil(n/cols),bw=Math.min(F/cols,A/rows*(rows>1?1.06:1)*W/H,330);if(bw>B.bw)B={cols,rows,bw}}
  x.save();x.textAlign='center';x.fillStyle='#fff2bf';x.shadowColor='#ffd35c99';x.shadowBlur=16;x.font='bold 46px "Playfair Display",Georgia,serif';x.fillText('My Constellations',w/2,64);
  x.shadowBlur=0;x.font='600 22px Pretendard,sans-serif';x.fillStyle='#e6deff';x.fillText(`내 별자리 ${n}개`,w/2,97);x.restore();
  const {cols,rows,bw}=B,ph=A/rows,bh=bw*H/W,pw=F/cols;L.forEach((c,i)=>{const r=Math.floor(i/cols),m=r===rows-1?n-r*cols:cols;mini(x,c,pic(c.id),w/2-m*pw/2+(i%cols)*pw+(pw-bw)/2,T+r*ph+(ph-bh)/2,bw/W)});
}
window.PL_SKY={grid,stage,photo,all,name:id=>{const c=by(id);return c?c.ko:id},size:id=>{const c=by(id);return c?c.st.length:0}};
})();
