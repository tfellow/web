/* MY Planet · 교사 화면의 "⭐ 별과 상점" (Claude, 2026-12-26)
 * 상점 열기·닫기, 별 주는 앱 고르기, 학생별 별 보기, 선생님 별 주기·취소, 산 것 되돌리기.
 * 모두 supabase_stars.sql 의 관리자 함수로만 해요.
 */
(function(){
"use strict";
const el=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k);return e};
const itemName=i=>{const [a,b,c]=i.split(".");return a==="sky"?PL_SKY.name(b)+" 별자리":a==="hair"?(HAIR[b]||[b])[0]+" 머리":a==="pet"?(PET[b]||[b])[0]:((NM[a]||{})[c]||c)+(a==="boy"?" (남자)":" (여자)")};
const day=d=>`${+d.slice(5,7)}/${+d.slice(8)}`;
const ERR={PL_COLOR_FIRST:"이 옷에 더한 색을 먼저 되돌려 주세요.",PL_BAD:"되돌릴 수 없는 것이에요.",PL_NOT_ADMIN:"선생님 계정만 할 수 있어요."};
window.PL_STARS=async(c,box)=>{
  if(!box.hidden){box.hidden=true;box.replaceChildren();return}
  box.hidden=false;box.replaceChildren(el("p","t-note","별 기록을 불러오고 있어요…"));
  const rpc=async(f,a)=>{const r=await c.rpc(f,a);if(r.error)throw r.error;return r.data};
  let D,cls="",q="",openRow="",turn=0;const picked=new Set();
  try{D=await rpc("pl_star_list")}catch(e){console.warn(e);box.replaceChildren(el("p","t-note","불러오지 못했어요: "+(e.message||e)));return}
  const msg=el("p","t-note st-msg");msg.setAttribute("role","status");
  const say=t=>{msg.textContent=t};
  const run=async(b,f)=>{b.disabled=true;try{await f()}catch(e){console.warn(e);const m=String(e.message||e),k=Object.keys(ERR).find(k=>m.includes(k));say(k?ERR[k]:"하지 못했어요: "+m)}finally{b.disabled=false}};
  const btn=(t,f,k)=>{const b=el("button",k||"",t);b.type="button";b.onclick=()=>run(b,f);return b};
  const list=()=>D.rows.filter(r=>(!cls||r.g+"-"+r.c===cls)&&(!q||[r.nick,r.name,r.no,r.g+"-"+r.c].join(" ").toLowerCase().includes(q)));
  const reload=async()=>{D=await rpc("pl_star_list");draw()};
  // 상점
  const shop=el("div","st-shop");
  function drawShop(){
    shop.replaceChildren(el("p","",el("b","",D.open?"🛍️ 별 상점이 열려 있어요. ":"🔒 별 상점이 닫혀 있어요. "),D.open?"학생은 가진 옷만 저장할 수 있어요.":"지금은 모든 옷이 자유예요. 열면 그때 캐릭터가 입고 있는 옷은 모두 선물로 학생 옷장에 들어가요."),
      btn(D.open?"상점 닫기":"상점 열기",async()=>{
        if(!confirm(D.open?"상점을 닫을까요? 닫혀 있는 동안은 모든 옷이 자유예요. 학생이 산 옷과 별은 그대로 있어요.":"상점을 열까요? 지금 입고 있는 옷은 선물로 옷장에 들어가고, 이제부터 값이 붙은 옷은 별로 사야 해요."))return;
        const open=!D.open,n=await rpc("pl_shop_set",{p_open:open});await reload();say(open?`상점을 열었어요. ${n}명이 입고 있던 옷을 선물로 받았어요.`:"상점을 닫았어요.")},D.open?"":"go"));
  }
  // 별 주는 앱
  const apps=el("details","st-apps",el("summary","","별을 주는 앱"));
  D.apps.forEach(a=>{const i=el("input");i.type="checkbox";i.checked=a.on;i.onchange=()=>run(i,async()=>{try{await rpc("pl_star_app_set",{p_app:a.app,p_on:i.checked});a.on=i.checked;say(`${a.name}: 별을 ${i.checked?"줘요":"주지 않아요. 이미 받은 별은 그대로예요"}.`)}catch(e){i.checked=!i.checked;throw e}});apps.append(el("label","",i,el("span","",el("b","",a.name),el("small","",a.rule))))});
  // 찾기와 선생님 별
  const sel=el("select");sel.setAttribute("aria-label","반");sel.append(new Option("모든 반",""),...[...new Set(D.rows.map(r=>r.g+"-"+r.c))].map(k=>new Option(k.replace("-","학년 ")+"반",k)));sel.onchange=()=>{cls=sel.value;picked.clear();draw()};
  const find=el("input");find.type="search";find.placeholder="닉네임, 이름으로 찾기";find.setAttribute("aria-label","학생 찾기");find.oninput=()=>{q=find.value.trim().toLowerCase();draw()};
  const num=el("select");num.setAttribute("aria-label","별 개수");for(let i=1;i<=10;i++)num.append(new Option("⭐ "+i+"개",i));
  const note=el("input");note.maxLength=40;note.placeholder="까닭 (예: 발표를 잘했어요)";note.setAttribute("aria-label","별을 주는 까닭");
  const give=btn("고른 학생에게 주기",async()=>{const E=[...picked];if(!E.length)return say("먼저 학생을 골라 주세요.");if(!confirm(`${E.length}명에게 별 ${num.value}개씩 줄까요?`))return;
    const r=await rpc("pl_star_give",{p_emails:E,p_n:+num.value,p_note:note.value});picked.clear();note.value="";await reload();say(`${r.given}명에게 별 ${num.value}개씩 줬어요.`+(r.missing.length?` 한 번도 로그인하지 않은 ${r.missing.length}명에게는 주지 못했어요.`:""))},"go");
  const count=btn("별 새로 세기",async()=>{const E=list().filter(r=>r.joined).map(r=>r.email);for(let i=0;i<E.length;i+=30){say(`별을 세는 중이에요… ${Math.min(i+30,E.length)}/${E.length}명`);await rpc("pl_star_count",{p_emails:E.slice(i,i+30)})}await reload();say(`${E.length}명의 별을 새로 셌어요.`)});
  const wrap=el("div","st-wrap");
  async function detail(r,host){
    const t=++turn;host.replaceChildren("불러오는 중…");let o;try{o=await rpc("pl_star_one",{p_email:r.email})}catch(e){host.textContent="불러오지 못했어요: "+(e.message||e);return}if(t!==turn)return;
    if(!o){host.textContent="아직 한 번도 로그인하지 않은 학생이에요.";return}
    const S=el("ul"),W=el("ul");
    o.stars.forEach(s=>{const l=el("li","",el("span","",day(s.day)+" "+s.name),el("b","","+"+s.n));if(s.key)l.append(btn("취소",async()=>{if(!confirm(`‘${s.name}’ 별 ${s.n}개를 취소할까요?`))return;await rpc("pl_star_cancel",{p_email:r.email,p_key:s.key});await reload();say("선생님 별을 취소했어요.")}));S.append(l)});
    [...(o.sky||[]).map(s=>({...s,name:itemName(s.i)+` (별 ${s.n}/${PL_SKY.size(s.i.slice(4))})`})),...o.bgs.map(b=>({...b,name:b.name+" (배경)"})),...o.own.map(i=>({...i,name:itemName(i.i)+(/^(hair|pet)\./.test(i.i)||!COL[i.c]?"":" · "+COL[i.c][0])}))].forEach(i=>{const l=el("li","",el("span","",day(i.day)+" "+i.name),el("b","",i.p?"⭐ "+i.p:i.i.startsWith("sky.")?"공짜":"선물"));
      if(i.p)l.append(btn("되돌리기",async()=>{if(!confirm(`${i.name}: ${i.i.startsWith("sky.")?"켠 별을 모두 끄고":"옷장에서 빼고"} 별 ${i.p}개를 돌려줄까요?`))return;await rpc("pl_refund",{p_email:r.email,p_item:i.i,p_color:i.c||0});await reload();say("되돌렸어요. 별을 돌려줬어요.")}));W.append(l)});
    host.replaceChildren(el("div","",el("h4","",`받은 별 (모두 ${o.total}개)`),S),el("div","",el("h4","","내 옷장"),W.children.length?W:"아직 없어요."));
    r.left=o.left;r.total=o.total;
  }
  function draw(){
    drawShop();const L=list(),T=el("table"),all=el("input");all.type="checkbox";all.checked=L.length>0&&L.every(r=>picked.has(r.email));all.setAttribute("aria-label","보이는 학생 모두 고르기");all.onchange=()=>{L.forEach(r=>all.checked?picked.add(r.email):picked.delete(r.email));draw()};
    T.append(el("tr","",el("th","",all),...["학생","남은 별","모은 별","최근 7일","옷장"].map((h,i)=>el("th",i?"n":"",h))));
    L.forEach(r=>{const i=el("input");i.type="checkbox";i.checked=picked.has(r.email);i.setAttribute("aria-label",r.nick+" 고르기");i.onchange=()=>{i.checked?picked.add(r.email):picked.delete(r.email);give.textContent=label();all.checked=L.every(r=>picked.has(r.email))};
      const b=el("button","st-name",el("b","",r.nick||r.name),el("small","",`${r.name} · ${r.g}-${r.c} ${r.no??""}번`+(r.joined?"":" · 로그인한 적 없음")));b.type="button";b.setAttribute("aria-expanded",openRow===r.email);
      const tr=el("tr","",el("td","",i),el("td","",b),...[r.left,r.total,r.week,r.items].map(n=>el("td","n",String(n))));T.append(tr);
      b.onclick=()=>{openRow=openRow===r.email?"":r.email;draw()};
      if(openRow===r.email){const h=el("div","st-detail"),td=el("td","",h);td.colSpan=6;T.append(el("tr","",td));detail(r,h)}});
    give.textContent=label();wrap.replaceChildren(L.length?T:el("p","t-note","찾는 학생이 없어요."));
  }
  const label=()=>picked.size?`고른 ${picked.size}명에게 주기`:"고른 학생에게 주기";
  box.replaceChildren(shop,apps,el("div","gp-set",sel,find,count),el("div","gp-set st-give",el("b","","선생님 별"),num,note,give),msg,wrap);
  say("별은 학생이 MY Planet이나 MY Daily를 열 때 새로 세요. 지금 바로 보려면 ‘별 새로 세기’를 눌러 주세요.");draw();
};
})();
