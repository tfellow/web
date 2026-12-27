(function(){
"use strict";
window.RTTeacher=function({h,main,$,esc,txt,names,title,prompt,record,shift,active}){
const api=window.RT_API.teacher,dlg=$("dialog"),sources=Object.keys(names);
main.innerHTML=`<h1>교사</h1><nav>${["학생 현황","함께 틀린 문제","설정"].map(t=>`<button class="tab">${t}</button>`).join("")}</nav><section id="panel"></section>`;
const panel=$("#panel"),tabs=[...main.querySelectorAll("nav button")];
let serial=0;
async function load(box,job,draw){
 const id=++serial;
 box.innerHTML='<p role="status">불러오고 있어요…</p>';
 try{const result=await job();if(active()&&id===serial)draw(result)}
 catch(e){if(active()&&id===serial){box.innerHTML=`${esc(e.message)} <button>다시 시도</button>`;box.querySelector("button").onclick=()=>load(box,job,draw)}}
}
function modal(){
 dlg.innerHTML='<button class="close">닫기</button><div id="detail"></div>';
 $(".close").onclick=()=>dlg.close();dlg.onkeydown=null;dlg.showModal();return $("#detail");
}
const option=(v,t)=>`<option value="${esc(v)}">${txt(t)}</option>`;
const today=h.today,monday=shift(today,-((new Date(today).getUTCDay()+6)%7));
const classroom=r=>r.grade+"학년 "+r.class_no+"반";
const unique=a=>[...new Set(a)].sort((a,b)=>String(a).localeCompare(String(b),"ko",{numeric:true}));
function status(){
 panel.innerHTML=`<div class="filters"><select id="cls" aria-label="학급"><option value="">전체 반</option></select><select id="range" aria-label="기간"><option>이번 주</option><option>지난 주</option><option>이번 달</option></select><button id="csv" disabled>CSV 다운로드</button></div><div id="table"></div>`;
 const cls=$("#cls"),range=$("#range"),csv=$("#csv"),box=$("#table");
 const heads=["학번","이름","별명","남은 오답",...sources,"졸업","푼 문제","맞힌 비율","푼 날","마지막"];
 const pad=x=>String(x).padStart(2,"0");
 const values=r=>[String(r.grade)+pad(r.class_no)+pad(r.student_no),r.name,r.nick,Object.values(r.left).reduce((a,b)=>a+b,0),...sources.map(s=>r.left[s]||0),r.graduated,r.n,r.n?100*r.ok/r.n:-1,r.days,r.last||""];
 const display=(v,i)=>i===10?v<0?"–":Math.round(v)+"%":i===12?v?new Date(Date.parse(v)+9*36e5).toISOString().slice(0,16).replace("T"," "):"–":v;
 let col=0,dir=1;
 function draw(rows){
 const selected=cls.value;
 cls.innerHTML=option("","전체 반")+unique(rows.map(classroom)).map(s=>option(s,s)).join("");cls.value=selected;
 (cls.onchange=()=>{
 const data=rows.filter(r=>!cls.value||classroom(r)===cls.value).map(r=>({r,v:values(r)}));
 data.sort((a,b)=>dir*(typeof a.v[col]==="number"?a.v[col]-b.v[col]:String(a.v[col]).localeCompare(String(b.v[col]),"ko",{numeric:true})));
 box.innerHTML=`<small>${data.length}명 · ${sources.map(s=>s+" "+txt(names[s])).join(" / ")}</small><div class="scroll" tabindex="0"><table><thead><tr>${heads.map((s,i)=>`<th aria-sort="${i!==col?'none':dir===1?'ascending':'descending'}"><button>${s}${i===col?dir===1?" ↑":" ↓":""}</button></th>`).join("")}</tr></thead><tbody>${data.map(({v})=>`<tr>${v.map((x,i)=>`<td>${i===1?`<button>${txt(x)}</button>`:txt(display(x,i))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 box.querySelectorAll("th button").forEach((b,i)=>b.onclick=()=>{
 const x=$(".scroll").scrollLeft;dir=i===col?-dir:1;col=i;cls.onchange();$(".scroll").scrollLeft=x;box.querySelectorAll("th button")[i].focus()
 });
 box.querySelectorAll("tbody tr").forEach((tr,i)=>tr.onclick=()=>{
 const r=data[i].r,detail=modal();
 load(detail,()=>api.student(r.email),items=>detail.innerHTML=`<h2>${txt(r.name)}</h2>${items.map(record).join("")||"남은 오답이 없어요"}`)
 });
 csv.disabled=false;csv.onclick=()=>{
 const cell=x=>'"'+String(x??"").replace(/^([=+@-])/,"'$1").replace(/"/g,'""')+'"';
 const content=[heads,...data.map(({v})=>v.map(display))].map(row=>row.map(cell).join(",")).join("\r\n");
 const a=document.createElement("a");a.download="오답현황-"+today+".csv";
 a.href=URL.createObjectURL(new Blob(["\ufeff",content],{type:"text/csv;charset=utf-8"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 };
 })();
 }
 (range.onchange=()=>{
 const dates=[[monday,today],[shift(monday,-7),shift(monday,-1)],[today.slice(0,8)+"01",today]][range.selectedIndex];
 csv.disabled=cls.disabled=true;load(box,()=>api.list(...dates),rows=>{cls.disabled=false;draw(rows)})
 })();
}
function top(){
 load(panel,()=>api.list(today,today),rows=>{
 panel.innerHTML=`<div class="filters"><select id="src" aria-label="앱">${sources.map(s=>option(s,names[s])).join("")}</select><select id="grade" aria-label="학년">${option("","전체 학년")+unique(rows.map(r=>r.grade)).map(g=>option(g,g+"학년")).join("")}</select><select id="room" aria-label="반"></select></div><div id="common"></div>`;
 const grade=$("#grade"),room=$("#room"),src=$("#src"),box=$("#common");
 function question(q){
 return `<small>${title(q)} · ${esc(q.n)}명</small><h3>${q.type==="error"?txt(q.prompt):prompt(q)}</h3>${(q.choices||[]).map(x=>txt(x)).join("　 /　 ")}`
 }
 const answer=q=>`<p><mark>정답</mark> ${txt(q.answer)}</p>${txt(q.explain)}`;
 function present(items){
 let i=0;const detail=modal();
 function show(){
 const q=items[i];detail.innerHTML=`<div class="big">${question(q)}<details><summary>정답 보기</summary>${answer(q)}</details></div><div class="line"><button id="prev" ${i?"":"disabled"}>이전</button>${i+1} / ${items.length}<button id="next" ${i+1<items.length?"":"disabled"}>다음</button></div>`;
 $("#prev").onclick=()=>{i--;show()};$("#next").onclick=()=>{i++;show()};dlg.scrollTop=0;
 }
 dlg.onkeydown=e=>{if(e.key==="ArrowLeft")$("#prev").click();if(e.key==="ArrowRight")$("#next").click()};show()
 }
 src.onchange=room.onchange=()=>load(box,()=>api.top(src.value,+grade.value||null,+room.value||null),items=>{
 box.innerHTML=items.length?'<button class="primary">크게 보기</button>'+items.map(q=>`<section>${question(q)}${answer(q)}</section>`).join(""):"함께 틀린 문제가 없어요";
 if(items.length)box.firstChild.onclick=()=>present(items);
 });
 (grade.onchange=()=>{
 room.innerHTML=option("","전체 반")+unique(rows.filter(r=>!grade.value||+grade.value===r.grade).map(r=>r.class_no)).map(c=>option(c,c+"반")).join("");room.onchange()
 })();
 })
}
function settings(){
 load(panel,()=>api.settings(),s=>{
 panel.innerHTML=[["open","학생에게 열기"],["allow_external","학교 밖 계정 허용"],["daily","하루에 풀 문제 수"]].map(([k,label])=>`<label class="line">${label}${k==="daily"?`<select id="daily">${[5,10,15,20].map(n=>option(n,n)).join("")}</select>`:`<input type="checkbox" id="${k}" ${s[k]===true?"checked":""}>`}</label>`).join("")+'<p role="status"></p>';
 $("#daily").value=s.daily||10;
 panel.querySelectorAll("input,select").forEach(el=>el.onchange=async()=>{
 const k=el.id,v=k==="daily"?+el.value:el.checked,msg=panel.querySelector("p");
 el.disabled=true;msg.textContent="저장하고 있어요…";
 try{await api.saveSetting(k,v);s[k]=v;msg.textContent="저장했어요."}
 catch(e){if(k==="daily")el.value=s.daily||10;else el.checked=!!s[k];msg.textContent=e.message}
 finally{el.disabled=false}
 })
 })
}
tabs.forEach((b,i)=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute("aria-pressed",String(t===b)));[status,top,settings][i]()});
tabs[0].click();
};
})();
