(function(){
"use strict";
const $=s=>document.querySelector(s), main=$("main"), api=window.RT_API;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const txt=v=>String(v??"").split(/([A-Za-z][A-Za-z0-9 .,?!'’_-]*)/).map((s,i)=>i%2?`<span lang="en">${esc(s)}</span>`:esc(s)).join("");
const names={R:"Reading Passport",K:"Knowledge Passport",G:"MY Grammar",B:"MY Brain Up"}, labels={R:"책 퀴즈",K:"글 퀴즈",G:"문법",B:"상식"};
const title=q=>txt(q.src==="B"?({kor:"국어",eng:"영어",math:"수학",sci:"과학",soc:"사회",art:"예체능",it:"정보",eco:"경제"})[q.title]||q.title:q.title);
const prompt=q=>txt(q.type==="error"?q.prompt.replace(/[\[\]]/g,""):q.prompt);
const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
const date=d=>esc(+d.slice(5,7))+"월 "+esc(+d.slice(8,10))+"일";
const ready=h=>Object.values(h.srcs).reduce((s,x)=>s+x.ready,0);
const colors=["#4989ea","#ff998b","#ffc449","#54bcaa","#799ff6","#f58bb3"];
function art(file,svg,alt="",style=""){
 return `<span class="art ${file.split('_')[0]}" style="${style}" aria-hidden="${!alt}" ${alt?'role="img" aria-label="'+alt+'"':""}>${svg}<img alt="" src="img/${file}.webp" onload="this.previousElementSibling.style.visibility='hidden';this.hidden=false" onerror="this.remove()" hidden></span>`;
}
function paper(n,i=0,style=""){
 const shape=n===2?`<path fill="${colors[i%6]}" d="M3 27L75 7 48 55 33 39 20 48 21 34Z"/><path fill="#fff" opacity=".62" d="M3 27L75 7 21 34Z"/><path fill="#335483" d="M21 34L75 7 33 39 20 48Z"/><path fill="#fff" d="M21 34L75 7 28 37 20 48Z"/>`:n?`<path d="M18 4H62V56H18Z"/><path fill="#bbdafa" d="M18 4L62 39H18Z"/>`:`<path d="M12 29L22 9 43 4 61 14 68 37 47 55 21 48Z"/><path fill="#d1e6fc" d="M22 9L32 35 61 14 44 19 43 4 32 35 47 55 68 37 51 33 61 14M12 29L32 35 21 48Z"/>`;
 return art(n===2?"plane_"+(i%6+1):"sheet_"+n,`<svg viewBox="0 0 80 60" fill="white" stroke="#254d85" stroke-width="1.7" stroke-linejoin="round">${shape}</svg>`,["구겨진 종이","접힌 종이","종이비행기"][n],style);
}
function scene(num){
 const svg=`<svg viewBox="0 0 480 320" fill="#fff" stroke="#365e89" stroke-width="2" stroke-linejoin="round">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#94d6ff"/><stop offset="1" stop-color="#effbff"/></linearGradient></defs>
 <rect x="12" y="9" width="456" height="250" fill="url(#sky)"/>
 <path stroke="none" d="M15 129Q38 102 68 117C79 70 139 81 146 116Q170 107 188 132H15M295 158Q310 133 342 141C354 100 412 102 425 134Q450 128 464 158Z"/>
 <path fill="#a9dace" stroke="none" d="M12 218Q102 137 223 209Q368 150 468 194V248H12"/>
 <path fill="#76bdaa" stroke="none" d="M12 205Q38 175 74 207Q101 170 130 205Q175 179 220 226Q284 190 319 214Q355 178 387 201Q412 167 469 195V247H12"/>
 <path fill="none" stroke-dasharray="6 6" d="M92 204C158 137 259 228 278 156C289 108 213 142 263 164Q318 182 378 87"/>
 <path fill="#fffcf4" fill-rule="evenodd" d="M8 6H472V250H8ZM23 19V235H457V19Z"/>
 <path fill="#eefaff" fill-opacity=".75" fill-rule="evenodd" d="M7 6L81 44V213L7 251ZM17 24V231L70 205V51ZM473 6L417 44V213L473 251ZM462 24V231L428 205V51Z"/>
 <path d="M7 108L81 117M417 117L473 108M2 249H478V261H2Z"/>
 <path fill="#ffe4b5" d="M3 261H477L480 315H0Z"/>
 <path stroke="#e7b780" d="M3 282H370M66 303H477M22 272H166"/>
 <path fill="#aec8e3" d="M134 303L182 256H341L383 304Z"/>
 <path d="M139 296L181 252Q227 245 256 258Q293 243 342 252L376 296Q303 289 256 303Q211 291 139 296Z M256 258V303"/>
 <path stroke="#aac9e7" d="M185 265H235M178 274H235M170 284H235M276 266H337M276 276H344M276 286H352"/>
 <path fill="#ffcb45" d="M289 292L339 258 344 264 295 298 282 299Z"/>
 <path fill="#ffb195" d="M40 226H109L101 275H49Z"/><path fill="#64b398" d="M75 226Q26 226 24 181Q64 180 75 226Q47 156 76 144Q100 174 75 226Q86 176 130 181Q120 218 75 226Z"/>
 <path fill="#ffce5a" d="M389 211L381 166 386 154 391 165 400 211Z"/><path fill="#ff9682" d="M404 215L417 172 425 174 414 215Z"/><path fill="#8fcaff" d="M371 205H435L427 280H379Z"/><path d="M386 224L421 221V249L386 252Z"/>
 </svg>`;
 const pos=[[51,24,17],[22,41,12],[67,44,10],[30,9,10],[42,49,8],[73,10,9],[36,30,7],[18,23,7],[58,7,6],[53,54,6],[29,56,6],[69,29,6]];
 return `<figure><div class="scene">${art("hero",svg)}${pos.slice(0,num).map(([x,y,w],i)=>paper(2,i,`left:${x}%;top:${y}%;width:${w}%;transform:rotate(${i%2?11:-8}deg)`)).join("")}</div><figcaption>날려 보낸 문제 <mark>${esc(num)}개</mark></figcaption></figure>`;
}
const others={wordforest:["Word Forest","danuhsup/","단어숲"],wordarcade:["Word Arcade","wordarcade/"],sentence:["Sentence Gym","sentence/#/review"],steps:["Basic Steps","steps/"],boost:["Basic Boost","boost/#/note"],xray:["Sentence X-ray","xray/#/note"]};
function home(h){
 const n=ready(h),d=h.today;
 const icons=["M3 6Q9 4 16 8Q23 4 29 6V26Q22 24 16 28Q9 24 3 26ZM16 8V28","M9 20C-5 1 37 1 23 20L20 23H12ZM12 27H20M15 30H17","M5 26L7 19 22 4 28 10 13 25ZM18 8L24 14M6 29H27","M16 2L20 12 30 16 20 20 16 30 12 20 2 16 12 12Z"];
 const rows=Object.keys(names).map((s,i)=>{
 const x=h.srcs[s];
 return !x?.n?"":`<div class="source"><svg viewBox="0 0 32 32" width="34" stroke="#18487e" stroke-width="2" stroke-linejoin="round" fill="${['#a8d6ff','#ffde74','#ffa999','#9ee2c8'][i]}"><path d="${icons[i]}"/></svg><div><b lang="en">${names[s]}</b> <small>${labels[s]}</small></div><span>전체 ${esc(x.n)}개</span>${x.ready?`<a href="#/play/${s}">${esc(x.ready)}문제 풀기 ›</a>`:"<small>복습 대기</small>"}</div>`
 }).join("");
 const links=Object.entries(others).filter(([k])=>h.others[k]>0).map(([k,[name,path,ko]])=>`<a href="../${path}"><span lang="en">${name}</span> ${ko||""} ${esc(h.others[k])}개 ↗</a>`).join("");
 main.innerHTML=`${h.admin&&!h.open?'<small>지금은 선생님만 볼 수 있어요 <a href="#/teacher">교사 설정</a></small>':""}
 <section class="intro"><div><b class="stamp">${date(d)} ${["일","월","화","수","목","금","토"][new Date(d).getUTCDay()]}요일</b>
 ${n?`<h1>오늘 다시 풀 문제<br><mark>${esc(n)}개</mark>가 있어요</h1><a class="primary" href="#/play">오늘의 다시 풀기 ${esc(Math.min(h.daily,n))}문제 <span aria-hidden="true">→</span></a>`:h.next?`<h1>오늘 풀 문제는 다 풀었어요</h1>${date(h.next)}에 다시 만나요.`:"<h1>모아 둔 오답이 없어요</h1>앱에서 퀴즈를 풀면 다음 날 여기에 모여요."}</div>${scene(h.graduated)}</section>
 ${rows?`<section><div class="line"><h2>앱별로 풀기</h2><a class="tab" href="#/list">오답 전체 보기 ›</a></div>${rows}</section>`:""}
 <section><div class="line"><h2>최근 14일</h2><small>문제를 푼 날은 파란색으로 칠해요</small></div><div class="days">${Array.from({length:14},(_,i)=>{
 const day=shift(d,i-13),count=h.days.find(x=>x.day===day)?.n||0;
 return `<span class="${count?'blue':''}" title="${date(day)} · ${esc(count)}문제" aria-label="${date(day)} ${esc(count)}문제">${+day.slice(-2)}</span>`}).join("")}</div></section>
 ${links?`<section><h2>다른 앱의 오답노트</h2>이 앱들은 자기 오답노트에서 다시 풀어요.<div class="links">${links}</div></section>`:""}`;
}

function record(q){
 return `<article>${paper(q.step)}<div><small>${title(q)} · 푼 횟수 ${esc(q.tries)}회</small><div>${prompt(q)}</div>${q.answer!=null?"정답 · "+txt(q.answer):""}</div></article>`;
}
function list(items,h){
 main.innerHTML=`<div class="line"><h1>모아 둔 오답</h1><select aria-label="앱 선택"><option value="">전체 앱</option>${Object.keys(names).map(s=>`<option value="${s}" lang="en">${names[s]}</option>`).join("")}</select></div><div id="records"></div>`;
 const filter=$("main select");
 (filter.onchange=()=>{
 let prev="";
 $("#records").innerHTML=items.filter(q=>!filter.value||q.src===filter.value).sort((a,b)=>a.due.localeCompare(b.due)).map(q=>{
 const group=q.due<=h.today?"오늘 풀 수 있어요":date(q.due);
 const heading=prev===group?"":"<h2>"+group+"</h2>";prev=group;
 return heading+record(q)
 }).join("")||"모아 둔 오답이 없어요";
 })();
}
const back='<a href="#/">처음으로</a>';
let keys=null,version=0;
function focus(el){el.focus({preventScroll:true});el.scrollIntoView({block:"nearest"})}
document.addEventListener("keydown",e=>{if(!e.isComposing&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey)keys?.(e)});
function play(items,active){
 let index=0,fold=0,fly=0,wrong=[];
 function show(){
 keys=null;
 if(!active())return;
 const q=items[index];
 if(!q){
 main.innerHTML=`<section class="result">${paper(2)}<h1>${items.length?`<mark>${fold+fly}문제</mark>를 맞혔어요`:"지금 풀 문제가 없어요"}</h1>접은 종이 ${fold}개 · 날려 보낸 비행기 ${fly}개<div class="links">${back}<span id="more" role="status">남은 문제를 확인하고 있어요…</span></div></section>${wrong.length?"<h2>내일 다시 만나요</h2>"+wrong.map(record).join(""):""}`;
 window.scrollTo(0,0);main.focus();
 const more=$("#more");
 async function check(){
 try{const h=await api.home();more.innerHTML=h?.can&&ready(h)?'<a class="primary" href="#/play">더 풀기</a>':"";
 if(more.firstChild)more.firstChild.onclick=e=>{if(location.hash==="#/play"){e.preventDefault();route()}}
 }catch{more.innerHTML="<button>다시 시도</button>";more.firstChild.onclick=check}
 }
 check();return;
 }
 const type=q.type, words=type==="ox"?["O","X"]:type==="error"?[]:q.choices||[];
 let given="",picked=[],busy=false;
 const task=type==="error"?"틀린 부분을 눌러 보세요":type==="order"?"단어를 순서대로 눌러 보세요":prompt(q);
 let controls="";
 if(type==="error"){
 controls=q.prompt.split(/\[([^\]]+)\]/g).map((s,i)=>i%2?`<button data-i="${words.push(s)-1}">${txt(s)}</button>`:txt(s)).join("");
 }else if(type==="blank"||type==="sa"){
 controls='<input aria-label="답" placeholder="답을 입력해요" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false">';
 }else{
 if(type==="order")controls=`<p>${prompt(q)}</p><div id="sentence"></div><button id="reset">다시</button>`;
 controls+=`<div class="options">${words.map((s,i)=>`<button data-i="${i}">${type==="mc"?`<b>${i+1}</b>`:""}<span>${txt(s)}</span></button>`).join("")}</div>`;
 }
 main.innerHTML=`<div class="quiz"><div class="line"><b lang="en">${names[q.src]}</b><strong>${index+1} / ${items.length}</strong></div>
 <progress max="${items.length}" value="${index+1}"></progress>
 <div class="meta">${paper(q.step)} <span>${title(q)}</span> ${q.step?'<mark>두 번째 확인</mark>':""}</div>
 <h1 tabindex="-1">${task}</h1>${q.ko?`<details><summary>우리말 도움</summary>${txt(q.ko)}</details>`:""}
 <div class="${esc(type)}" id="controls">${controls}</div>
 <div class="actions">${["sa","blank"].includes(type)?'<button id="skip">잘 모르겠어요</button>':""}<button id="confirm" class="primary" disabled>확인</button></div>
 <div id="feedback" role="status" tabindex="-1"></div></div>`;
 window.scrollTo(0,0);$(".quiz h1").focus({preventScroll:true});
 const confirm=$("#confirm"),input=$("#controls input"),choices=[...main.querySelectorAll("[data-i]")],fb=$("#feedback");
 function update(){
 if(type==="order"){
 given=picked.map(i=>words[i]).join(" ");
 $("#sentence").innerHTML=picked.map(i=>`<button>${txt(words[i])}</button>`).join("");
 [...$("#sentence").children].forEach((b,j)=>b.onclick=()=>{picked.splice(j,1);update()});
 choices.forEach((b,i)=>b.disabled=picked.includes(i));
 }
 confirm.disabled=!given.trim()||(type==="order"&&picked.length!==words.length);
 }
 if(input){input.oninput=()=>{given=input.value;update()};$("#skip").onclick=()=>send("")}
 if(type==="order")$("#reset").onclick=()=>{picked=[];update()};
 choices.forEach((b,i)=>b.onclick=()=>{
 if(type==="order")picked.push(i);
 else{given=words[i];choices.forEach(c=>c.setAttribute("aria-pressed",String(c===b)))}
 update();
 });
 confirm.onclick=()=>send(given);
 keys=e=>{
 if(e.target.closest("a,summary,header,#skip,#reset,#sentence"))return;
 if(!input&&/^[1-4]$/.test(e.key)){e.preventDefault();choices[e.key-1]?.click()}
 if(e.key==="Enter"&&(!confirm.disabled||!e.target.matches("button"))){e.preventDefault();confirm.click()}
 };
 async function send(value){
 if(busy)return;
 busy=true;keys=null;
 main.querySelectorAll("button,input").forEach(b=>b.disabled=true);
 fb.textContent="답을 보내고 있어요…";
 let body="";
 try{
 const r=await api.answer(q.key,value);
 if(!active())return;
 if(!r.ok)wrong.push({...q,tries:q.tries+1,step:0});else if(r.step===2)fly++;else fold++;
 const ref=esc(encodeURIComponent(q.ref));
 body=`<div class="${r.ok?'good':'again'}"><strong>${r.ok?r.step===2?"졸업! 종이비행기로 날려 보냈어요.":"맞았어요! 3일 뒤에 한 번 더 만나요.":"↻ 괜찮아요. 내일 다시 만나요."}</strong>
 ${r.answer!=null?`<div>정답 · ${txt(r.answer)}</div>`:""}
 ${r.explain!=null?`<div>${txt(r.explain)}</div>`:""}
 ${r.reread?`${r.answer==null?"정답은 다시 읽고 찾아봐요":""} <a target="_blank" rel="noopener" href="../${q.src==="K"?"reading2/":""}app/#/book/${ref}">이야기 다시 읽기 ↗</a>`:""}
 ${q.src==="G"?`<a target="_blank" rel="noopener" href="../grammar/#/topic/${ref}">개념 다시 보기 ↗</a>`:""}</div>`;
 // 고른 답과 정답을 보기에도 표시해요 (정답을 알려 주지 않는 문제는 고른 답만)
 if(["mc","ox","error"].includes(type))choices.forEach((b,i)=>{
 if(words[i]===r.answer)b.classList.add("is-right");else if(words[i]===value)b.classList.add("is-wrong");
 });
 if(r.ok)$(".meta .art").outerHTML=`<span class="${r.step===2?'flight':'fold'}">${paper(r.step)}</span>`;
 }catch(e){
 if(!active())return;
 body=esc(e.message);
 if(!["RT_TODAY","RT_GONE"].includes(e.code)){
 busy=false;fb.innerHTML=body+' <button>다시 보내기</button>';fb.querySelector("button").onclick=()=>send(value);focus(fb.querySelector("button"));return;
 }
 }
 $(".actions").hidden=true;
 fb.innerHTML=body+'<button class="primary">다음 →</button>';
 const next=fb.querySelector("button");next.onclick=()=>{index++;show()};
 keys=e=>{if(e.key==="Enter"&&!e.target.closest("a,summary,header")){e.preventDefault();next.click()}};
 focus(fb);
 }
 }
 show();
}
async function route(){
 const id=++version,active=()=>id===version;
 keys=null;$("dialog").close();window.scrollTo(0,0);
 main.innerHTML='<p role="status">오답노트를 펼치고 있어요…</p>';
 const path=location.hash.slice(2);
 const fail=e=>{if(active()){main.innerHTML=`<p role="alert">${esc(e.message)}</p><button>다시 시도</button> ${back}`;$("main button").onclick=route}};
 try{
 const h=await api.home();if(!active())return;
 $("#admin").hidden=!h?.admin;$("#logout").hidden=!h;$("#logout").onclick=()=>api.signOut();
 if(!h){
 main.innerHTML='<section class="login"><img src="../assets/myeverse/logo.svg" width="76" alt="MYeVerse"><h1 lang="en">MY Second Try</h1><p>틀린 문제를 모아 다시 풀어요</p><div id="google"></div><p role="alert"></p></section>';
 api.loginButton($("#google"),route,m=>{$(".login [role=alert]").textContent=m});return
 }
 if(!h.can){main.innerHTML="<h2>아직 준비 중이에요. 열리면 여기서 만나요.</h2>";return}
 if(/^play(\/[RKGB])?$/.test(path)){
 const qs=await api.play(path.split("/")[1]);if(active())play(qs,active);return;
 }
 if(path==="list"){const items=await api.list();if(!active())return;list(items,h)}
 else if(path==="teacher"&&h.admin)window.RTTeacher({h,main,$,esc,txt,names,title,prompt,record,shift,active});
 else home(h);
 main.focus({preventScroll:true});$("#updates").textContent=main.querySelector("h1")?.innerText||"";
 }catch(e){fail(e)}
}
window.addEventListener("hashchange",route);route();
})();
