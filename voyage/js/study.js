(function(){
'use strict';
const speaker='<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"><path d="M3 9h4l5-5v16l-5-5H3Z M16 9q3 3 0 6m3-9q6 6 0 12"/></svg>';
function example(U,w,blank=false){
 const e=U.esc,g=w.gap;
 return `<div class="example"><div lang="en">${g?e(g.pre)+'<mark>'+(blank?'　　　':e(g.form))+'</mark>'+e(g.post):blank?'':e(w.ex)}</div>${!blank||g?'<small>'+e(w.exKo)+'</small>':''}</div>`;
}
window.wordFace=function(U,w,hidden=false){
 const {W,esc,en,btn,st}=U;
 return `<div class="face"><span class="pill">${esc(W.posKo(w))}</span><h1 lang="en" class="${w.w.length>13?'long':''}">${esc(w.w)}</h1>
 <div class="row middle">${btn(speaker+' 발음','say',w.id)}${btn('느리게','slow',w.id)}</div>
 ${hidden?btn('뜻을 떠올려 봐요　↻','flip','','cover'):`<div class="reverse"><h2>${esc(w.ko)}</h2>${example(U,w)}${st.plan.card.def&&w.en?'<p>'+en(w.en)+'</p>':''}
 <small>${w.cats.map(c=>esc(W.topics.find(t=>t.id===c)?.ko)).filter(Boolean).join(' · ')}</small></div>`}</div>`;
};
window.VoyageStudy=function(U,leg){
 const {W,A,st,$,esc,en,art,boat,mate,btn,link,meter,toast,bind,show,go,start,label}=U,p=st.plan;
 const isCard=leg.k==='study',free=leg.k==='practice',rev=leg.k==='review';
 let ids=(isCard?leg.done?leg.ids:leg.left:free?leg.ids:leg.left).slice(),index=0,hidden=p.card.hide;
 const before=W.sea(st),wasDone=st.day?.done,grew=[];
 let s,q,checking=false,locked=false,timer,chosen=[],typing='',continuation,batch=[],seconds=0,begin=null,elapsed=0;
 const title=free?'자유 연습':rev?'돌아온 편지':(leg.i+1)+'묶음 '+(isCard?'카드':'문제');
 function top(n,m,t=title){
  return `<div class="playtop"><b>${t}</b><span class="wake">${meter(n,m)}<span style="left:${100*n/m}%">${rev?art('bottle',32):boat(50,'tiny')}</span></span><b>${n} / ${m}</b>${link('닫기','', 'sm')}</div>`;
 }
 // 세션에서 채점이 끝난 항목만 저장해요. 정답을 다시 묻는 동안 중복 저장하지 않아요.
 function flush(){
  if(batch.length){A.save(st,batch,seconds);batch=[];seconds=0}
 }
 // 탭이 보였던 구간을 더한 뒤 답할 때 한 문제당 60초로 제한해요.
 function pause(){
  if(begin!=null)elapsed+=performance.now()-begin;begin=null;
 }
 U.flush=flush;U.visibility=()=>{if(document.hidden){pause();flush()}else if(q&&!locked&&!checking)begin=performance.now()};
 U.leave=()=>{clearTimeout(timer);flush()};
 function keyboard(e){
  if(e.code==='Space'&&e.target.tagName!=='INPUT'){e.preventDefault();W.say((q?.word||W.word(ids[index]))?.w);return}
  if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){
   e.preventDefault();$('[data-primary]')?.click();
  }
 }
 function card(revealing=false){
  q=null;checking=false;locked=false;
  if(!ids.length)return result();
  const w=W.word(ids[index]);
  if(!hidden&&!st.words.has(w.id))W.markSeen(st,[w.id]);
  show(`${top(index+1,ids.length)}<div class="dots">${ids.map((_,i)=>`<i class="${i<=index?'passed':''}"></i>`).join('')}</div>
  <section class="card flash">${window.wordFace(U,w,hidden)}</section>
  <div class="row playactions">${btn('←','prev','','','aria-label="이전 카드" '+(!index?'disabled':''))}
  ${st.words.has(w.id)?'':btn('이미 알아요','know')}
  ${btn(hidden?'뜻 보기':index===ids.length-1?'짝 맞추기 →':'다음 →',hidden?'flip':'advance','','navy big','data-primary')}</div>`);
  if(p.card.auto&&!revealing)W.say(w.w);
  U.key=e=>{
   if(e.key==='ArrowLeft'&&index)move(-1);
   else if(e.key==='ArrowRight')hidden?flip():move(1);else keyboard(e);
  };
 }
 function move(n){index+=n;hidden=p.card.hide;if(index>=ids.length)pairs(0);else card()}
 function flip(){hidden=false;card(true)}
 function replace(){
  const more=W.more(st,1);
  if(more.length&&st.day.words.length<150)A.open(st,more);else more.length=0;
  A.save(st,[{id:ids[index],k:'known'}]);
  ids.splice(index,1,...more);hidden=p.card.hide;
  if(index>=ids.length)return ids.length?pairs(0):result();
  card();
 }
 bind({prev:()=>move(-1),flip,advance:()=>move(1),know:()=>{checking=true;question(W.knowCheck(ids[index],p,st))}});
 function pairs(offset){
  U.key=null;q=null;
  const list=ids.slice(offset,offset+6);
  if(!list.length){
   const t=W.today(st),next=t.legs.find(l=>l.k==='quiz'&&!l.done&&l.ids.some(i=>ids.includes(i)))||t.next;
   bind({launch:()=>{
    const fresh=ids.filter(i=>!st.words.has(i));
    if(!fresh.length)return start(next);
    start({k:'quiz',left:fresh,ids:fresh,i:leg.i},true);
   }});
   show(`<div class="card center">${mate('cheer',155)}<h1>카드를 다 봤어요!</h1>${btn(ids.some(i=>!st.words.has(i))?'문제 풀러 가기 →':label(next),'launch','','big navy')}<p>${link('오늘의 항로','')}</p></div>`);return;
  }
  const sets=W.pairs(list,st.today+offset),open={en:list.slice(),ko:list.slice()};let last,count=0;
  const column=k=>`<div>${sets[k].map(w=>btn(k==='en'?en(w.text):esc(w.text),'match',w.id,'pair',`data-side="${k}"`)).join('')}</div>`;
  show(`${top(offset,ids.length,'짝 맞추기')}<h1>단어와 뜻을 이어요</h1><div class="pairs">${column('en')}${column('ko')}</div>${btn('건너뛰기','skipPairs')}`);
  bind({skipPairs:()=>{clearTimeout(timer);pairs(ids.length)},match:(v,b)=>{
   if(!last||last.dataset.side===b.dataset.side){last?.classList.remove('on');last=b;b.classList.add('on');return}
   const a=last;last=null;a.classList.remove('on');
   const one={[a.dataset.side]:+a.dataset.v,[b.dataset.side]:+v};
   if(W.pairOk(list,open.en,open.ko,one.en,one.ko)){
    for(const k of ['en','ko'])open[k]=open[k].filter(i=>i!==one[k]);
    for(const x of [a,b]){x.disabled=true;x.classList.add('right');x.prepend('✓ ')}
    if(++count===list.length)timer=setTimeout(()=>pairs(offset+6),450);
   }else{b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),450);toast('다른 짝을 찾아봐요.')}
  }});
 }
 const prompts={mean:'알맞은 뜻을 골라요',listen:'듣고 뜻을 골라요',word:'알맞은 영어를 골라요',def:'풀이에 맞는 단어를 골라요',cloze:'빈칸에 들어갈 말을 골라요',spell:'영어로 완성해요'};
 function question(next){
  if(!next)return result();
  q=next;locked=false;chosen=[];typing='';continuation=null;
  const w=q.word,k=q.type,ko=k==='mean'||k==='listen';
  const prompt={mean:en(w.w),listen:btn(speaker+' 다시 듣기','say',w.id,'big navy')+btn('소리가 안 들려요','reveal','','sm'),word:esc(w.ko),def:en(w.en),cloze:'',spell:esc(w.ko)}[k];
  show(`${checking?top(index+1,ids.length,'아는 단어 확인'):top(s.n,s.total)}
  <div class="question center"><small class="taskLabel">${free?'연습은 기록에 남지 않아요 · ':''}${prompts[k]}${q.input==='tile'?'<span class="keyhint"> · 키보드로 써도 돼요</span>':''}</small>
  <section class="card ask"><h1 class="${k==='def'||String(ko?w.w:w.ko).length>13?'long':''}">${prompt}</h1>${k==='cloze'||k==='spell'?example(U,w,true):''}</section>
  <div id="answer">${q.options?`<div class="options">${q.options.map((o,i)=>btn(`<small>${i+1}</small><span>${ko?esc(o.text):en(o.text)}</span>`,'answer',o.id,'opt')).join('')}</div>`:spelling()}</div>
  <div id="feedback" role="status" aria-live="polite"></div></div>`);
  if(k==='listen'||(k==='mean'&&p.card.auto))W.say(w.w);
  const typed=$('#typed');
  if(typed){
   typed.focus();
   typed.oninput=()=>{typed.value=typed.value.replace(/[^a-z]/gi,'')};
  }
  elapsed=0;begin=document.hidden?null:performance.now();
  U.key=e=>{
   if(locked){if(e.key==='Enter'&&continuation){e.preventDefault();proceed()}return}
   const input=$('#typed');
   if(input&&document.activeElement===input&&/^Key[A-Z]$/.test(e.code)){
    e.preventDefault();input.setRangeText(e.code.slice(-1).toLowerCase(),input.selectionStart,input.selectionEnd,'end');return;
   }
   if(q.input==='tile'){
    const c=/^[a-z]$/i.test(e.key)?e.key.toLowerCase():/^Key[A-Z]$/.test(e.code)?e.code.slice(-1).toLowerCase():'';
    if(c||e.key==='Backspace'||e.code==='Space'&&q.mode==='part'){
     e.preventDefault();
     if(document.activeElement?.matches('button,a'))document.activeElement.blur();   // 남아 있던 단추 대신 Enter 가 확인이 되게
     if(!c)e.key==='Backspace'?erase():typing&&put(typing);else if(!e.repeat)write(c);
     tiles();return;
    }
   }
   if(q.options&&/^[1-4]$/.test(e.key)){e.preventDefault();answer(q.options[+e.key-1].id);return}
   keyboard(e);
  };
 }
 function spelling(){
  return `${q.input==='type'?'<input id="typed" aria-label="영어 답" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">':`<div id="slots" lang="en"></div><div class="bank">${q.tiles.map((t,i)=>btn(en(t),'tile',i,'tile')).join('')}</div>`}
  <div class="row middle spelltools">${btn('첫 글자 힌트','hint','','sm')}${btn('지우기','erase','','sm')}${btn('확인','submit','','navy','data-primary')}</div>`;
 }
 // 글자 맞추기를 키보드로 쓰기. 숙어는 낱말을 다 쓰면 그 조각이 올라가고, 쓰는 중인 글자는 typing 에 있어요.
 const plain=t=>t.toLowerCase().replace(/[^a-z]/g,'');
 function put(word){
  const i=q.tiles.findIndex((t,i)=>!chosen.includes(i)&&plain(t)===word);
  if(i<0)return false;
  chosen.push(i);typing='';return true;
 }
 function write(c){
  const left=q.tiles.filter((_,i)=>!chosen.includes(i)).map(plain),starts=x=>left.some(t=>t.startsWith(x));
  if(!starts(typing+c)){
   if(!typing||!left.includes(typing)||!starts(c))return toast(q.mode==='part'?'그렇게 시작하는 낱말은 남아 있지 않아요.':'그 글자는 남아 있지 않아요.');
   put(typing);   // a 다음에 lot 처럼 띄어 쓰지 않고 이어 썼을 때
  }
  typing+=c;
  if(left.includes(typing)&&!left.some(t=>t!==typing&&t.startsWith(typing)))put(typing);
 }
 function erase(){if(typing)typing=typing.slice(0,-1);else chosen.pop()}
 function settle(){if(typing&&!put(typing))typing=''}
 function tiles(){
  $('#slots').innerHTML=chosen.map((i,j)=>btn(en(q.tiles[i]),'remove',j,'tile')).join('')+(typing?`<span class="tile typing">${en(typing)}</span>`:'');
  document.querySelectorAll('[data-act=tile]').forEach((b,i)=>b.disabled=chosen.includes(i));
 }
 function proceed(){const fn=continuation;continuation=null;fn?.()}
 bind({
  reveal:(_,b)=>{b.outerHTML=en(q.word.w)},answer,
  tile:i=>{settle();if(!chosen.includes(+i))chosen.push(+i);tiles()},remove:j=>{settle();chosen.splice(j,1);tiles()},
  erase:()=>{if($('#typed')){$('#typed').value='';$('#typed').focus()}else{erase();tiles()}},
  hint:(_,b)=>{b.innerHTML='첫 글자 '+en(q.word.w[0]);b.disabled=true;$('#typed')?.focus()},
  submit:()=>{if(typing){if(!put(typing))return toast('쓰던 낱말을 끝까지 써요.');tiles()}const v=$('#typed')?.value??chosen.map(i=>q.tiles[i]).join(q.mode==='part'?' ':'');if(!v.trim())return toast('먼저 답을 완성해요.');answer(v)},proceed
 });
 function answer(given){
  if(locked)return;locked=true;pause();
  const r=checking?{ok:W.check(q,given)}:s.answer(given),w=q.word;
  if(!checking&&!free)seconds+=Math.min(60,elapsed/1000);
  if(r.item){
   if(rev&&r.ok&&st.words.get(w.id).step<5)grew.push([w.id,st.words.get(w.id).step+1]);
   batch.push(r.item);if(batch.length>=3)flush();
  }
  if(p.card.auto)W.say(w.w);
  const box=$('#feedback');
  if(r.ok){
   document.querySelectorAll('#answer button,#answer input').forEach(b=>{
    b.disabled=true;if(b.classList.contains('opt')&&+b.dataset.v===w.id)b.classList.add('right');
   });
   box.className='right';
   box.innerHTML=`<div class="splash">${Array.from({length:12},(_,i)=>`<i style="--angle:${i*30}deg"></i>`).join('')}</div>${r.item?art('pearl-'+(rev?Math.min(5,st.words.get(w.id).step+(batch.length?1:0)):1),48):''} ✓ ${checking?'이미 알고 있네요!':s.streak%3===0?s.streak+'번 연속 정답!':'맞았어요!'}`;
   timer=setTimeout(()=>checking?replace():question(s.next()),710);
  }else{
   $('#answer').hidden=true;$('.ask').hidden=true;$('.taskLabel').textContent='정답을 확인해요';
   box.className='wrong';
   box.innerHTML=`${mate('care',64)}<br><b>↻ ${checking?'한 번 더 배워 두면 좋겠어요':'잠시 뒤에 다시 만나요'}</b><h2>${en(w.w)} · ${esc(w.ko)}</h2>${example(U,w)}<div class="row middle">${btn(speaker+' 발음','say',w.id)}${btn('다음 →','proceed','','big navy')}</div>`;
   continuation=()=>checking?flip():question(s.next());$('[data-act=proceed]').focus();
  }
 }
 function result(){
  flush();U.key=null;q=null;
  const m=W.sea(st),newIsland=m.islands>before.islands,complete=!wasDone&&st.day?.done,t=W.today(st);
  const wrong=s?.wrong||[],first=ids.filter(id=>!wrong.includes(id));
  const list=arr=>arr.map(id=>btn(en(W.word(id).w)+' · '+esc(W.word(id).ko),'say',id,'sm')).join('');
  show(`<div class="finish center">
  ${newIsland||complete?`<div class="ocean discovery">${newIsland?'<div class="sparkles" aria-hidden="true">'+Array.from({length:12},(_,i)=>`<i style="--angle:${30*i}deg;--delay:${1.1+.12*(i%4)}s">✦</i>`).join('')+'</div>':''}<div class="arrival">${art(U.isle(newIsland?m.islands-1:m.islands),235)}</div><div class="landing">${boat(135)}</div><div class="banner"><small>${newIsland?'새 섬 발견! · '+m.islands+'번째':'오늘의 목표 달성!'}</small><h1>${newIsland?U.name(m.islands-1):'오늘도 멋진 항해였어요!'}</h1></div></div>`:mate('cheer',132)}
  <section class="card"><h2>${free?'연습을 마쳤어요':rev?'편지를 다 읽었어요':isCard?'아는 단어를 확인했어요!':'한 묶음을 마쳤어요!'}</h2>
  ${s?`<p>${+s.asked}문제 중 ${s.right}번 정답 · 한 번에 맞힌 단어 ${first.length}개</p>`:''}
  ${grew.length?`<div class="row middle">${grew.map(([id,n])=>`<span>${art('pearl-'+n,52)}${en(W.word(id).w)} ${W.stepKo(n)}</span>`).join('')}</div>`:''}
  <div class="row middle">${free?link('단어장으로','words','navy big'):t.next?btn(label(t.next)+' →','next','','navy big'):link(newIsland?'새 섬 보러 가기':'오늘의 항로로',newIsland?'sea':'','navy big')}${t.next||newIsland||free?link('홈',''):''}</div>
  ${wrong.length?'<h3>다시 볼 단어</h3>'+list(wrong):''}
  ${first.length?'<details><summary>한 번에 맞힌 단어</summary>'+list(first)+'</details>':''}</section></div>`);
 }
 if(isCard)card();else{s=W.session(free?'free':rev?'rev':'new',ids,p,st);question(s.q)}
};
})();
