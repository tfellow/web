/* MYeVerse 공용 · MY Planet 캐릭터 얼굴 (Claude, 2026-12-26)
 * 어느 앱에서나 내 캐릭터의 얼굴(가슴 위)을 가볍게 보여 줘요. 옷 그림 전체(parts2.json, 4.4MB)를 받지 않고
 * planet/face/ 에서 그 캐릭터에 필요한 조각만 받아요 (한 명에 그림 3~8장, 모두 합쳐 100KB 이하).
 *
 * 쓰는 법: <script src="../assets/mv-face.js?v=13" defer></script> 를 넣고
 *   <mv-face look="pl:g0;top=cardigan.6;hat=beret.6"></mv-face>   크기는 글자 크기를 따라가요 (1.3em)
 *   <mv-face nick="상식요정" size="30"></mv-face>   닉네임만 쓰면 서버(pl_looks)에서 그 캐릭터를 찾아 그려요. size 는 px.
 *       캐릭터가 없는 학생은 기본 교복 아바타(BASIC)가 나와요 (2026-12-31 선생님 결정). 선생님 자리에는 teacher 를 붙여요 (교복이 나오지 않아요).
 *       로그인이 없거나 서버에 물어보지 못했으면 닉네임 첫 글자 동그라미가 나와요. quiet 를 붙이면 그때 아무것도 안 나와요.
 *       화면에 이미 보이는 닉네임에만 써요. 학생이 보는 화면에서는 실명·학번 옆에 쓰지 않아요 (닉네임의 주인이 드러나요).
 *       교사 화면의 "닉네임 · 이름 · 학번"(who_label) 글자를 그대로 넣어도 돼요.
 *   mvFace.code({chr, wear})  저장된 캐릭터(pl_avatars 한 줄) → look 글자
 *   mvFace.basic            기본 교복 아바타의 look 글자. 직접 그릴 때는 mvFace.code(줄)||mvFace.basic
 *   mvFace.is(글자)           캐릭터 글자인지 (이모지와 구별할 때)
 * 그림을 새로 만들려면: ★Claude★/MY Planet/2.0 작업/build_faces.py (parts2.json 을 바꿀 때마다 다시 돌리고 V 를 올려요)
 */
(function(){
"use strict";
if(window.mvFace)return;
const V=12,SIZE=240,DOWN=36,BASE=new URL("../planet/face/",document.currentScript.src).href;
const SLOTS=["top","one","tie","outer","neck","face","hat","hair","pin"],ORDER=["one","top","tie","outer","HEAD","neck","face","hat","pin"];
const RE=/^pl:(g[0-9]|b[0-7])((?:;[a-z]{2,6}=[a-z0-9]{2,16}\.\d{1,2}){0,8})$/;
// 기본 아바타: planet/dress.js 의 DEFAULT_LOOK 과 늘 같게 고쳐요
const BASIC="pl:g1;top=winvest.0";
let meta=null;
const getMeta=()=>meta||(meta=fetch(BASE+"meta.json?v="+V).then(r=>{if(!r.ok)throw new Error("face "+r.status);return r.json()}).catch(e=>{meta=null;throw e}));
const imgs={};
const load=n=>imgs[n]||(imgs[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{delete imgs[n];no(new Error("face "+n))};i.src=BASE+n+".webp?v="+V}));
const mk=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
const ctx=v=>v.getContext("2d",{willReadFrequently:true});
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));

function code(o){
  if(!o||!/^(g[0-9]|b[0-7])$/.test(o.chr))return "";
  const w=o.wear&&typeof o.wear==="object"?o.wear:{};
  const s="pl:"+o.chr+SLOTS.filter(k=>Array.isArray(w[k])&&/^[a-z0-9]{2,16}$/.test(w[k][0])).map(k=>`;${k}=${w[k][0]}.${Math.max(0,w[k][1]|0)}`).join("");
  return RE.test(s)?s:"pl:"+o.chr;
}
// 글자를 풀고, 없는 옷이나 함께 입을 수 없는 옷은 버려요
function parse(s,M){
  const m=RE.exec(s||"");if(!m)return null;
  const g=m[1][0]==="g"?"girl":"boy",w={};
  for(const p of m[2].split(";").filter(Boolean)){
    const [k,v]=p.split("="),[n,c]=v.split(".");
    if(k==="hair"){if(M.hair[n])w.hair=n;continue}
    const it=M[g].item[n];if(it&&it.s===k&&+c<M.col.length)w[k]=[n,+c];
  }
  // 코트와 할머니 조끼(M.coat)는 한 벌 옷이나 재킷 위에도 입어요
  const coat=w.outer&&(M.coat||[]).includes(w.outer[0]);
  if(w.one)for(const k of M.off.one)if(k!=="outer"||!coat)delete w[k];
  if(w.outer&&!coat&&w.top&&M.jacket.includes(w.top[0]))delete w.top;
  if(w.tie&&w.top&&M.notie.includes(w.top[0]))delete w.tie;
  if(w.hat&&w.pin&&M[g].item[w.pin[0]].t)delete w.pin;   // 새싹 핀은 모자와 함께 쓰지 않아요
  return {g,n:g[0],h:+m[1][1],chr:m[1],w};
}
// 파란색으로 그린 부분만 고른 색으로 (planet/dress.js 의 dye 와 같은 셈)
function dye(im,hex){
  const v=mk(im.width,im.height),x=ctx(v);x.drawImage(im,0,0);
  const d=x.getImageData(0,0,v.width,v.height),a=d.data,t=rgb(hex);
  for(let i=0;i<a.length;i+=4){
    if(!a[i+3])continue;const r=a[i],q=a[i+1],b=a[i+2],m=Math.min(1,Math.max(0,(b-r-10)/60));if(!m)continue;
    const s=(r*.3+q*.5+b*.2)/138,base=Math.min(r,q,b)*.9;
    for(let j=0;j<3;j++){const n=s<=1?t[j]*(.1+.9*s):t[j]+(255-t[j])*Math.min(1,(s-1)*1.1);a[i+j]=n*m+(1-m)*Math.min(a[i+j],base+30)}
  }
  x.putImageData(d,0,0);return v;
}
function hairHead(head,hp,mask,H,hex){
  const v=mk(SIZE,SIZE),x=ctx(v);x.drawImage(head,hp[0],hp[1]);
  const m=mk(SIZE,SIZE),y=ctx(m);y.drawImage(mask,H[0],H[1]);
  const M=y.getImageData(0,0,SIZE,SIZE).data,D=x.getImageData(0,0,SIZE,SIZE),d=D.data,T=rgb(hex);
  for(let i=0;i<d.length;i+=4){const a=M[i]*M[i+3]/65025;if(!a)continue;
    const f=(.3*d[i]+.59*d[i+1]+.11*d[i+2])/H[2];
    for(let j=0;j<3;j++){const t=T[j],o=f<=1?t*f:t+(255-t)*Math.min(1,(f-1)*.32);d[i+j]=d[i+j]*(1-a)+Math.min(255,o)*a}}
  x.putImageData(D,0,0);return v;
}
// 소매가 긴 겉옷을 입었을 때 안쪽 옷과 맨몸이 보여도 되는 곳 (dress.js 의 cover)
function cover(im,it,cx){
  const o=mk(SIZE,SIZE),q=ctx(o),zz=it.z||1;q.drawImage(im,it.x,it.y,im.width/zz,im.height/zz);
  const A=q.getImageData(0,0,SIZE,SIZE).data,on=(x,y)=>A[(y*SIZE+x)*4+3]>230,last=[];
  for(let x=0;x<SIZE;x++){last[x]=-1;for(let y=0;y<SIZE;y++)if(on(x,y))last[x]=y}
  const l=last.findIndex(v=>v>=0),r=SIZE-1-[...last].reverse().findIndex(v=>v>=0);
  const make=ok=>{const m=mk(SIZE,SIZE),z=ctx(m),D=z.createImageData(SIZE,SIZE);for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(on(x,y)||ok(x,y,Math.abs(x-cx)))D.data[(y*SIZE+x)*4+3]=255;z.putImageData(D,0,0);return m};
  return {top:make((x,y,d)=>d<50),body:make((x,y,d)=>d<50||y>last[Math.min(r,Math.max(l,x))])};
}
// 숄 밖으로 나온 어깨를 지울 곳 (dress.js 의 wrap)
function wrap(im,it,cx){
  const z=it.z||1,v=mk(SIZE,SIZE),x=ctx(v);x.drawImage(im,it.x,it.y,im.width/z,im.height/z);
  const A=x.getImageData(0,0,SIZE,SIZE).data,on=(a,y)=>A[(y*SIZE+a)*4+3]>150,m=x.createImageData(SIZE,SIZE);
  for(let y=Math.max(0,Math.floor(it.y)-30);y<SIZE;y++){let l=0,r=SIZE-1;while(l<SIZE&&!on(l,y))l++;while(r>0&&!on(r,y))r--;
    for(let a=0;a<SIZE;a++)if(Math.abs(a-cx)>85&&(a<l+2||a>r-2))m.data[(y*SIZE+a)*4+3]=255}
  x.putImageData(m,0,0);return v;
}
// 모자 위로 나온 머리카락을 지울 곳 (dress.js 의 trim)
function trim(im,it,k){
  const T=80,H=220,z=it.z||1,o=mk(SIZE,H+T),q=ctx(o);q.drawImage(im,it.x,it.y+T,im.width/z,im.height/z);
  const A=q.getImageData(0,0,SIZE,H+T).data,on=(x,y)=>A[(y*SIZE+x)*4+3]>150,f=[];
  for(let x=0;x<SIZE;x++){f[x]=-1;for(let y=0;y<H+T;y++)if(on(x,y)){f[x]=y;break}
    if(k==="witch"&&f[x]>=0){let y=H+T-1;while(!on(x,y))y--;while(y>0&&on(x,y))y--;f[x]=y+1}}
  const l=f.findIndex(v=>v>=0)+3,r=SIZE-4-[...f].reverse().findIndex(v=>v>=0),m=mk(SIZE,SIZE),c=ctx(m),D=c.createImageData(SIZE,SIZE);
  for(let x=0;x<SIZE;x++){const n=(x<l?f[l]+(l-x)*.8:x>r?f[r]+(x-r)*.8:f[x]<0?-T:f[x])+2-T;for(let y=0;y<SIZE&&y<n+1;y++)D.data[(y*SIZE+x)*4+3]=255*Math.min(1,Math.max(0,n-y+.5))}
  c.putImageData(D,0,0);return m;
}
function cut(im,x0,y0,m,z=1){const v=mk(SIZE,SIZE),x=ctx(v);x.drawImage(im,x0,y0,im.width/z,im.height/z);x.globalCompositeOperation="destination-in";x.drawImage(m,0,0);return v}

// 롱패딩 위의 후드티 모자: 후드 모양만큼만 빼요 (dress.js 의 hoodTop)
function hoodTop(im,ix,iy,n){
  const v=mk(im.width,im.height),q=ctx(v);q.drawImage(im,0,0);const A=q.getImageData(0,0,v.width,v.height).data,o=[];
  for(let x=Math.ceil(n[0][0])+2;x<=n[n.length-1][0]-2;x++){let y=0;while(y<v.height-1&&!(A[(y*v.width+Math.round(x-ix))*4+3]>150))y++;o.push([x,y+iy+2])}
  const m=o.length>>1,pk=l=>l.reduce((a,b)=>b[1]<a[1]?b:a)[0],l=pk(o.slice(0,m)),r=pk(o.slice(m));
  return o.map(([x,y])=>[x,x>l&&x<r?0:y]);
}
async function draw(s){
  const M=await getMeta(),L=parse(s,M);if(!L)throw new Error("face look");
  const C=M[L.g],I=C.item,w=L.w,n=L.n,A={},jobs=[["body",n+"-body"],["head",n+"-head"+L.h]];
  if(w.hair)jobs.push(["hair",n+"-hair"+L.h]);
  for(const k in w)if(k!=="hair"){const it=I[w[k][0]];if(!it.none)jobs.push([k,n+"-"+w[k][0]]);if(it.e)jobs.push([k+"-e",n+"-"+w[k][0]+"-e"]);if(it.h&&w.outer)jobs.push([k+"-h",n+"-"+w[k][0]+"-h"]);if(it.o&&w.tie)jobs.push([k+"-o",n+"-"+w[k][0]+"-o"])}
  await Promise.all(jobs.map(([k,f])=>load(f).then(i=>A[k]=i)));
  const v=mk(SIZE,SIZE),x=ctx(v);x.imageSmoothingQuality="high";
  // 얼굴 크기는 모자와 상관없이 같아요. 모자가 높으면 그림을 아래로 내려서 모자 위가 보이게 해요 (마법사 모자 끝은 살짝 잘려요)
  const ph=w.pin&&I[w.pin[0]].t?M.pin[L.chr][3]+I[w.pin[0]].y-16:0;   // 정수리에 서는 핀의 맨 위 (동그라미 안에 잎이 다 보이게 조금 더 내려요)
  x.setTransform(1,0,0,1,0,w.hat?Math.min(DOWN,-(I[w.hat[0]].up||0)):Math.min(DOWN,Math.max(0,-ph)));
  const ow=w.outer&&M.sleeved.includes(w.outer[0])&&A.outer?cover(A.outer,I[w.outer[0]],C.cx):null;
  if(ow)x.drawImage(cut(A.body,C.body[0],C.body[1],ow.body),0,0);else x.drawImage(A.body,C.body[0],C.body[1]);
  x.globalCompositeOperation="destination-out";
  for(const k in w)if(A[k+"-e"]){const e=I[w[k][0]].e;x.drawImage(A[k+"-e"],e[0],e[1])}
  x.globalCompositeOperation="source-over";
  for(const k of ORDER){
    if(k==="HEAD"){
      if(w.neck&&w.neck[0]==="shawl"&&A.neck){x.globalCompositeOperation="destination-out";x.drawImage(wrap(A.neck,I.shawl,C.cx),0,0);x.globalCompositeOperation="source-over"}
      const p=C.heads[L.h];let i=w.hair?hairHead(A.head,p,A.hair,C.hair[L.h],M.hair[w.hair]):null;
      if(w.hat&&A.hat&&!M.open.includes(w.hat[0])){
        if(!i){i=mk(SIZE,SIZE);ctx(i).drawImage(A.head,p[0],p[1])}
        const y=ctx(i);y.globalCompositeOperation="destination-out";y.drawImage(trim(A.hat,I[w.hat[0]],w.hat[0]),0,0)}
      if(i)x.drawImage(i,0,0);else x.drawImage(A.head,p[0],p[1]);continue}
    if(!w[k]||!A[k])continue;
    const it=I[w[k][0]],i=it.f?A[k]:dye(A[k],M.col[w[k][1]]),z=it.z||1;
    if((k==="top"||k==="one")&&ow)x.drawImage(cut(i,it.x,it.y,ow.top,z),0,0);
    else if(k==="outer"&&A["top-h"]){   // 후드티 모자는 겉옷 밖으로 (dress.js 의 overHood)
      const h=I[w.top[0]],n=h.n,r=n[n.length-1];
      const up=w.outer[0]==="lpad"?hoodTop(A["top-h"],h.h[0],h.h[1],n).reverse():[[r[0],0],[n[0][0],0]];
      x.save();x.beginPath();x.rect(0,0,SIZE,SIZE);n.concat(up).forEach((p,j)=>j?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.clip("evenodd");
      x.drawImage(i,it.x,it.y,i.width/z,i.height/z);x.restore();x.drawImage(dye(A["top-h"],M.col[w.top[1]]),h.h[0],h.h[1])}
    else if(k==="face"){const e=M.eye[L.chr];x.drawImage(i,e[0]+it.x,e[1]+it.y,i.width/z,i.height/z)}
    else if(k==="pin"){const a=M.pin[L.chr],o=it.t?2:0;x.drawImage(i,a[o]+it.x,a[o+1]+it.y,i.width/z,i.height/z)}
    else x.drawImage(i,it.x,it.y,i.width/z,i.height/z);
    if(A[k+"-o"])x.drawImage(dye(A[k+"-o"],M.col[w[k][1]]),it.o[0],it.o[1]);   // 옷에 그려진 넥타이를 덮어요
  }
  return v;
}
// 한 번 그린 얼굴은 기억해 둬요 (순위표가 다시 그려져도 깜박이지 않아요)
const done={},doing={};
const url=s=>done[s]?Promise.resolve(done[s]):doing[s]||(doing[s]=draw(s).then(v=>done[s]=v.toDataURL("image/webp",.9)).finally(()=>delete doing[s]));

// 닉네임 → 얼굴 글자. 한꺼번에 모아서 물어보고, 이 화면을 여는 동안 기억해요
const SB="https://jkxdhyvnrvsiokbbbjtu.supabase.co",KEY="sb_publishable_XVHSc-RymsF_LYq4crnwag_heNOynBF",STORE="sb-jkxdhyvnrvsiokbbbjtu-auth-token"; // 공개 키
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let lib=null;
async function token(){
  // 앱의 로그인을 그대로 써요. 시간이 지난 로그인은 앱이 새로 받을 때까지 조금 기다려요
  for(let i=0;i<6;i++){
    let s=null;try{s=JSON.parse(localStorage.getItem(STORE))}catch(e){}
    if(!s||!s.access_token)return "";
    if(s.expires_at*1000>Date.now()+10000)return s.access_token;
    await wait(500);
  }
  // Supabase 를 쓰지 않는 앱(MY Class)에서는 여기서 새로 받아요
  if(!window.supabase)await (lib||(lib=new Promise((ok,no)=>{const j=document.createElement("script");j.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js";j.onload=ok;j.onerror=()=>{lib=null;no(new Error("supabase"))};document.head.append(j)})));
  const r=await window.supabase.createClient(SB,KEY,{auth:{autoRefreshToken:false,detectSessionInUrl:false}}).auth.getSession();
  return r.data&&r.data.session?r.data.session.access_token:"";
}
async function rpc(fn,args){
  const t=await token();if(!t)throw Object.assign(new Error("login"),{code:"login"});
  const r=await fetch(SB+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+t,"Content-Type":"application/json"},body:JSON.stringify(args||{})});
  if(!r.ok)throw new Error(fn+" "+r.status);return r.json();
}
const known=new Map();let asking=null,queue=new Set();
function lookOf(n){
  if(known.has(n))return Promise.resolve(known.get(n));
  queue.add(n);
  return (asking||(asking=wait(40).then(async()=>{
    const all=[...queue];queue=new Set();asking=null;
    for(let i=0;i<all.length;i+=300){const p=all.slice(i,i+300),m=await window.mvFace.rpc("pl_looks",{p_names:p});p.forEach(k=>known.set(k,m[k]||""))}
  }))).then(()=>known.get(n)||"");
}

const st=document.createElement("style");
st.textContent="mv-face{display:inline-block;position:relative;flex:none;width:1.3em;height:1.3em;vertical-align:-.3em;border-radius:50%;background:#e6e0ff 50% 20%/112% no-repeat;box-shadow:inset 0 0 0 1px #0001}"
  +"mv-face[nick]{vertical-align:middle;margin-right:.4em}mv-face[quiet]:not([on]){display:none}"
  +"mv-face[letter]::before{content:attr(letter);position:absolute;inset:0;display:grid;place-items:center;font:700 calc(var(--mvf,1.3em)*.46)/1 Pretendard,'Malgun Gothic',sans-serif;color:#6355b5}"
  +"@media print{mv-face{print-color-adjust:exact;-webkit-print-color-adjust:exact}mv-face[letter]{display:none}}";
document.head.prepend(st);
customElements.define("mv-face",class extends HTMLElement{
  static get observedAttributes(){return ["look","nick"]}
  connectedCallback(){
    if(!this.hasAttribute("role")&&!this.hasAttribute("aria-hidden"))this.setAttribute("aria-hidden","true");
    const z=+this.getAttribute("size");if(z){this.style.width=this.style.height=z+"px";this.style.setProperty("--mvf",z+"px");if(z>=48)this.style.margin="0"}
    this.show();
  }
  attributeChangedCallback(){if(this.isConnected)this.show()}
  show(){
    const s=this.getAttribute("look")||"",n=(this.getAttribute("nick")||"").trim();
    if(RE.test(s))return this.paint(s,()=>this.getAttribute("look")===s);
    this.style.backgroundImage="";this.removeAttribute("on");
    if(!n)return;
    const same=()=>(this.getAttribute("nick")||"").trim()===n,fail=()=>{if(same()&&!this.hasAttribute("quiet"))this.setAttribute("letter",[...n][0])},none=()=>this.hasAttribute("teacher")?fail():this.paint(BASIC,same);
    if(known.get(n))return this.paint(known.get(n),same);
    if(known.has(n))return none();
    lookOf(n).then(l=>{if(!same())return;if(RE.test(l))this.paint(l,same);else none()}).catch(e=>{if(e.code!=="login")console.warn(e);fail()});
  }
  paint(s,same){
    const put=u=>{if(!same())return;this.removeAttribute("letter");this.setAttribute("on","");this.style.backgroundImage=`url(${u})`};
    if(done[s])return put(done[s]);
    url(s).then(put).catch(e=>console.warn(e));
  }
});
window.mvFace={code,basic:BASIC,url,draw,rpc,is:s=>RE.test(s||""),size:SIZE};
})();
