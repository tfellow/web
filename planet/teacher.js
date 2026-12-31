/* MY Planet · 교사 화면 #/teacher (Claude)
 * 학생들이 저장한 캐릭터를 한눈에 봐요. 이름 표시는 서버 who_label (닉네임 · 이름 · 학번).
 * 반 단체 사진: pl_class_looks 로 받은 캐릭터를 이 컴퓨터에서 한 장으로 그려요. 아직 안 만든 학생은 명단(roster)에서 찾아 기본 교복으로 함께 넣어요 (끌 수 있어요).
 * "다른 계정 허용"은 pl_config.allow_outside (처음에는 꺼짐).
 */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const chrName=c=>CH[c]?(CH[c].g==="girl"?"여자 · ":"남자 · ")+CH[c].n:"";
const when=t=>{const d=new Date(t);return isNaN(d)?"":`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`};
/* ---------- 반 단체 사진 ---------- */
// 그림은 이 컴퓨터에서만 만들어요. 실명은 넣지 않고, 닉네임은 켰을 때만 넣어요.
const GBG=[["school","🌸 학교 앞"],["planet","🪐 행성 들판"],["stage","🎭 강당 무대"],["autumn","🍁 가을 공원"]],GW=1800,GH=1200;
const loadBg=k=>GBG.imgs[k]||(GBG.imgs[k]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{delete GBG.imgs[k];no(new Error("배경을 불러오지 못했어요."))};i.src="bg/g-"+k+".webp?v=1"}));
GBG.imgs={};
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
// people: [{chr,wear,nick,me}] 맨 앞줄 가운데가 선생님이에요
function drawClass(v,bg,people,title,names){
  v.width=GW;v.height=GH;const x=v.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(bg,0,0,GW,GH);
  const me=people.find(p=>p.me),L=people.filter(p=>!p.me),n=people.length,R=n<=8?1:n<=20?2:3,H=[0,800,660,580][R],up=[0,0,190,165][R],base=GH-46;
  // 뒷줄이 한두 명 더 많게 나눠요 (front = 맨 앞줄)
  const rows=[];let left=L.length;
  for(let r=R;r>0;r--){let k=Math.round((left+(me?1:0))/r);if(r===1)k=left;else k=Math.min(left,Math.ceil(k));rows.push(L.slice(L.length-left,L.length-left+k));left-=k}
  if(me){const f=rows[R-1];f.splice(Math.floor(f.length/2),0,me)}
  rows.forEach((row,r)=>{
    const foot=base-(R-1-r)*up,room=GW-150,gap=Math.min(H*(R===1?.36:.31),room/Math.max(row.length,1)),x0=GW/2-gap*(row.length-1)/2;
    const spot=row.map((p,i)=>({p,cx:x0+gap*i}));
    spot.forEach(({p,cx})=>{x.fillStyle="#2b1f4a2e";x.beginPath();x.ellipse(cx,foot-H*.012,H*.12,H*.02,0,0,7);x.fill();
      const C=P.char[CH[p.chr].g],c=render(p.chr,null,p.wear,1),z=H/C.h;x.drawImage(c,cx-(PAD+C.cx)*z,foot-c.height*z,c.width*z,c.height*z);c.width=c.height=0});
    if(names)spot.forEach(({p,cx})=>{const t=p.nick;if(!t)return;let s=24;x.font=`bold ${s}px Pretendard,"Malgun Gothic",sans-serif`;let w=x.measureText(t).width;const max=gap-22;if(w>max){s=Math.max(13,s*max/w);x.font=`bold ${s}px Pretendard,"Malgun Gothic",sans-serif`;w=Math.min(max,x.measureText(t).width)}
      const y=foot-H*.79;x.fillStyle="#ffffffec";rr(x,cx-w/2-9,y-s*.75,w+18,s*1.5,s*.75);x.fill();x.fillStyle="#2f2a52";x.textAlign="center";x.textBaseline="middle";x.fillText(t,cx,y+1,max)});
  });
  x.textBaseline="alphabetic";x.shadowColor="#0008";x.shadowBlur=10;x.fillStyle="#fff";
  if(title){x.textAlign="center";let s=66;x.font=`800 ${s}px Pretendard,"Malgun Gothic",sans-serif`;const w=x.measureText(title).width;if(w>GW-160){s*=(GW-160)/w;x.font=`800 ${s}px Pretendard,"Malgun Gothic",sans-serif`}x.fillText(title,GW/2,90)}
  const t=new Date();x.textAlign="right";x.font='bold 22px Pretendard,"Malgun Gothic",sans-serif';x.fillText(`🪐 MY Planet  ·  ${t.getFullYear()}.${t.getMonth()+1}.${t.getDate()}`,GW-26,GH-16);x.shadowBlur=0;
}
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
async function classPhoto(c,box){
  if(!box.hidden){box.hidden=true;box.replaceChildren();return}
  box.hidden=false;box.innerHTML='<p class="t-note">반 캐릭터를 모으고 있어요…</p>';
  let rows,mine=null;
  try{await window.PL.ready();const r=await c.rpc("pl_class_looks");if(r.error)throw r.error;rows=(r.data||[]).filter(r=>CH[r.chr]).map(r=>({...r,...cleanLook(r)}));
    const ro=await c.from("roster").select("grade,class_no,student_no").range(0,4999),key=s=>[s.g,s.c,s.n].join("|"),have=new Set(rows.map(key));if(ro.error)console.warn(ro.error);
    rows=rows.concat((ro.data||[]).filter(s=>s.grade&&s.class_no).map(s=>({g:s.grade,c:s.class_no,n:s.student_no,nick:"",plain:true,...cleanLook(null)})).filter(s=>!have.has(key(s)))).sort((a,b)=>a.g-b.g||a.c-b.c||a.n-b.n);
    const u=(await c.auth.getSession()).data.session?.user,m=u&&await c.from("pl_avatars").select("chr,wear").eq("user_id",u.id).maybeSingle();if(m?.data&&CH[m.data.chr])mine={...cleanLook(m.data),me:true,nick:"선생님"}}
  catch(e){console.warn(e);box.innerHTML=`<p class="t-note">불러오지 못했어요: ${esc(e.message||e)}</p>`;return}
  const by=new Map();rows.forEach(r=>{const k=r.g+"-"+r.c;by.set(k,[...(by.get(k)||[]),r])});
  if(!by.size){box.innerHTML='<p class="t-note">명단에 학생이 없어요.</p>';return}
  box.innerHTML=`<div class="gp-set"><label>반 <select id="gpc">${[...by].map(([k,l])=>`<option value="${k}">${k.replace("-","학년 ")}반 (${l.length}명)</option>`).join("")}</select></label>
    <label>배경 <select id="gpb">${GBG.map(([k,n])=>`<option value="${k}">${n}</option>`).join("")}</select></label>
    <label>제목 <input id="gpt" maxlength="30"></label>
    ${mine?'<label class="opt"><input type="checkbox" id="gpm" checked> 선생님도 함께</label>':""}
    <label class="opt"><input type="checkbox" id="gpa" checked> 아직 안 만든 학생도 기본 교복으로</label>
    <label class="opt"><input type="checkbox" id="gpn"> 닉네임 넣기</label>
    <button type="button" id="gpx">자리 섞기</button><button type="button" id="gps" class="go">사진 저장</button></div>
    <p class="t-note" id="gpi" role="status"></p><canvas id="gpv" role="img"></canvas>`;
  const $=id=>box.querySelector("#"+id);let order=[],turn=0;
  const pick=()=>{const [g,k]=$("gpc").value.split("-");$("gpt").value=`${g}학년 ${k}반`;who()};
  const who=()=>{order=by.get($("gpc").value).filter(r=>$("gpa").checked||!r.plain);draw()};
  async function draw(){
    const t=++turn;$("gps").disabled=true;
    try{const bg=await loadBg($("gpb").value);await document.fonts?.ready;if(t!==turn||!box.isConnected||box.hidden)return;
      const L=order.slice(0,36);if(mine&&$("gpm").checked)L.push(mine);
      drawClass($("gpv"),bg,L,$("gpt").value.trim(),$("gpn").checked);$("gpv").setAttribute("aria-label",`${$("gpt").value} 단체 사진, ${L.length}명`);
      $("gpi").textContent=`캐릭터를 만든 학생 ${order.filter(r=>!r.plain).length}명${$("gpa").checked?`, 기본 교복을 입은 학생 ${order.filter(r=>r.plain).length}명이에요.`:"이에요. 아직 안 만든 학생은 사진에 없어요."} 실명은 넣지 않아요.`+(order.length>36?" 한 장에는 36명까지 나와요.":"")+(mine?"":" 선생님 캐릭터도 만들어 저장하면 함께 찍을 수 있어요.");$("gps").disabled=false}
    catch(e){console.warn(e);if(t===turn)$("gpi").textContent=e.message}
  }
  $("gpc").onchange=pick;$("gpa").onchange=who;$("gpb").onchange=$("gpn").onchange=$("gpt").onchange=draw;if(mine)$("gpm").onchange=draw;
  $("gpx").onclick=()=>{order=mix(order);draw()};
  $("gps").onclick=()=>$("gpv").toBlob(b=>{const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=`MY-Planet-${$("gpc").value}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},"image/png");
  pick();
}
window.PL_TEACHER={async render(c){
  const T=document.getElementById("teacher");
  T.innerHTML=`<div class="t-top"><div><h2>🪐 MY Planet · 학생 캐릭터</h2><p class="t-note">학생이 저장한 캐릭터예요. 다른 앱의 순위표와 게시판에서는 닉네임 옆에 얼굴만 나와요.</p></div>
    <div class="t-go"><button type="button" class="who-teacher" id="stgo">⭐ 별과 상점</button><button type="button" class="who-teacher" id="gpgo">📸 반 단체 사진</button><a class="who-teacher" href="#/">내 캐릭터 꾸미기</a></div></div>
    <section class="gp" id="st" aria-label="별과 상점" hidden></section>
    <section class="gp" id="gp" aria-label="반 단체 사진" hidden></section>
    <div class="t-top"><input type="search" id="tq" placeholder="이름, 닉네임, 학번, 캐릭터로 찾기" aria-label="찾기">
    <label class="opt"><input type="checkbox" id="tout"> 학교 계정이 아닌 학생도 들어오게 하기</label></div>
    <p class="t-note" id="tn">불러오는 중…</p><div class="grid" id="tg"></div>`;
  document.getElementById("gpgo").onclick=()=>classPhoto(c,document.getElementById("gp"));
  document.getElementById("stgo").onclick=()=>window.PL_STARS(c,document.getElementById("st"));
  const out=document.getElementById("tout");
  try{const r=await c.from("pl_config").select("allow_outside").eq("id",1).maybeSingle();out.checked=!!(r.data&&r.data.allow_outside)}catch(e){console.warn(e)}
  out.onchange=async()=>{const r=await c.from("pl_config").update({allow_outside:out.checked}).eq("id",1);if(r.error){alert("바꾸지 못했어요: "+r.error.message);out.checked=!out.checked}};
  let rows=[];
  try{await window.PL.ready();const r=await c.rpc("pl_teacher_list");if(r.error)throw r.error;rows=r.data||[]}
  catch(e){console.warn(e);document.getElementById("tn").textContent="불러오지 못했어요: "+(e.message||e);return}
  const show=()=>{
    const q=document.getElementById("tq").value.trim().toLowerCase(),g=document.getElementById("tg");g.replaceChildren();
    const L=rows.filter(r=>!q||(r.label+" "+r.email+" "+chrName(r.chr)).toLowerCase().includes(q));
    document.getElementById("tn").textContent=`저장한 학생 ${rows.length}명${q?` · 찾은 학생 ${L.length}명`:""}`;
    L.forEach(r=>{const old=!CH[r.chr],l=cleanLook(r),d=document.createElement("div");d.className="card";const v=render(l.chr,null,l.wear,.26);v.setAttribute("role","img");v.setAttribute("aria-label",CH[l.chr].n);
      d.append(v);d.insertAdjacentHTML("beforeend",`<b>${esc(r.label)}</b><span>${old?"1.0 캐릭터 (아직 2.0으로 안 바꿈)":esc(chrName(r.chr))} · ${when(r.updated_at)}</span>`);g.append(d)});
  };
  document.getElementById("tq").oninput=show;show();
}};
})();
