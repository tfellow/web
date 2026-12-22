/* MY Planet · 교사 화면 #/teacher (Claude)
 * 학생들이 저장한 캐릭터를 한눈에 봐요. 이름 표시는 서버 who_label (닉네임 · 이름 · 학번).
 * "다른 계정 허용"은 pl_config.allow_outside (처음에는 꺼짐).
 */
(function(){
"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const chrName=c=>CH[c]?(CH[c].g==="girl"?"여자 · ":"남자 · ")+CH[c].n:"";
const when=t=>{const d=new Date(t);return isNaN(d)?"":`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`};
window.PL_TEACHER={async render(c){
  const T=document.getElementById("teacher");
  T.innerHTML=`<div class="t-top"><div><h2>🪐 MY Planet · 학생 캐릭터</h2><p class="t-note">학생이 저장한 캐릭터예요. 학생 화면에는 자기 캐릭터만 보여요.</p></div>
    <a class="who-teacher" href="#/">내 캐릭터 꾸미기</a></div>
    <div class="t-top"><input type="search" id="tq" placeholder="이름, 닉네임, 학번, 캐릭터로 찾기" aria-label="찾기">
    <label class="opt"><input type="checkbox" id="tout"> 학교 계정이 아닌 학생도 들어오게 하기</label></div>
    <p class="t-note" id="tn">불러오는 중…</p><div class="grid" id="tg"></div>`;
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
