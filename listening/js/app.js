import * as api from './api.js?v=1'
import {pic,esc as e} from './art.js?v=1'
import {Player,lines,duration} from './player.js?v=1'
import {teacher,records,stats,bars,pct} from './teacher.js?v=1'

const levels={m1:'중1',m2:'중2',m3:'중3',h1:'고1',h2:'고2',h3:'고3'}
const names=new Map(Object.entries({
 these:'설명 듣고 찾기',pic:'그림 고르기',weather:'날씨',intent:'마지막 말의 의도',meaning:'표현의 뜻',notment:'언급하지 않은 것',time:'시각',day:'날짜와 요일',dream:'장래 희망',job:'직업',relation:'두 사람의 관계',place:'장소',mood:'심정',todo:'할 일',past:'한 일',request:'부탁한 일',suggest:'제안한 것',item:'가져오거나 살 물건',topic:'주제',purpose:'목적',reason:'이유',opinion:'의견',gist:'요지',transport:'교통수단',amount:'금액',mismatch:'일치하지 않는 것',table:'표 보고 고르기',blank:'빈칸 정보',scene:'그림에 맞는 대화',awkward:'어색한 대화',resp:'마지막 말에 대한 응답',situation:'상황에 맞는 말',scenepic:'그림과 다른 것',set2:'긴 담화 두 문항'
}))
const name=t=>e(names.get(t)||t)
const $=id=>document.getElementById(id)
const main=$('main'),player=new Player(),nums='①②③④⑤'
const btn=(id,t,c='')=>`<button id="${id}" class="btn ${c}">${t}</button>`
const link=(url,t,c='')=>`<a class="btn ${c}" href="${e(url)}">${t}</a>`
const section=html=>`<section class="card">${html}</section>`
const path=(mode,key)=>`#/l/${lv}/${mode}${key?'/'+encodeURIComponent(key):''}`
const tile=(url,t,sub,extra='')=>`<a class="set" href="${e(url)}">${extra}<span class="t">${t} <span aria-hidden="true">›</span></span><span class="muted">${sub}</span></a>`
let lv,seq=0,cleanup,keyboard,notice,ctx
const info=api.types().catch(()=>({types:[]}))
const show=html=>{main.innerHTML=html;window.scrollTo(0,0)}
const word=new Audio()
function toast(t){
 $('toast').textContent=t
 $('toast').hidden=false
 clearTimeout(notice)
 notice=setTimeout(()=>$('toast').hidden=true,5000)
}
const audioError=()=>toast('소리가 나지 않아요. 음량과 인터넷 연결을 확인하고 다시 재생해 주세요.')
function leave(){
 seq++
 cleanup?.()
 cleanup=keyboard=null
 player.stop()
 clearInterval(word.tick);word.pause()
}
function save(kind,key,detail,start){
 const email=api.user()?.email
 api.saveResult({kind,key,lv,detail,secs:(Date.now()-start)/1000,total:detail.length,correct:detail.filter(d=>d.ok).length})
 .catch(()=>false).then(ok=>{if(!ok&&api.user()?.email===email)toast('이 기기에 두었다가 다음에 보낼게요')})
}
function home(rows,have){
 const done=new Set()
 let next
 for(const r of rows){
   if(r.kind==='type'&&r.correct>=.8*r.total)done.add(r.key)
   if(r.kind!=='type')next=r.detail.find(d=>!d.ok&&!done.has(d.ty)&&have.has(d.ty))?.ty
   if(next)break
 }
 const corners=[['types','유형 정리','문제마다 어디에 귀 기울일지 알아봐요.','M5 4h14v16H5zM9 9h6M9 14h4'],['patterns','패턴 연습','한 문제씩 듣고 대본과 단서를 확인해요.','M3 17v-5a9 9 0 0118 0v5M3 13h4v7H3zM17 13h4v7h-4z'],['exams','실전 문제','시험처럼 처음부터 끝까지 이어서 들어요.','M12 6a8 8 0 100 16 8 8 0 000-16M12 10v4l3 2M10 2h4'],['pasts','기출 도전','공식 음원을 들으며 기출문제를 풀어요.','M7 3h14v15H7zM3 7v15h14M11 9l2 2 4-4']]
 show(`<div class="tabs levels">${Object.entries(levels).map(([k,t])=>`<button aria-pressed="${k===lv}" class="${k===lv?'on':''}" data-lv="${k}">${t}</button>`).join('')}</div>
 <section class="hero"><div><strong>${levels[lv]} · 다음에 할 것</strong><h2>${next?name(next)+' 유형을 다시 들어 봐요':rows.length?'오늘은 다른 유형도 들어 봐요':'패턴 연습 하나로 시작해 보세요'}</h2>${link(next?path('play',next):path('patterns'),'패턴 연습하기 →','navy')}</div>${wave()}</section>
 <div class="corners">${corners.slice(0,api.user().past?4:3).map(([mode,t,sub,d])=>tile(path(mode),t,sub,`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`)).join('')}</div>`)
 main.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{api.pref.set('lv',b.dataset.lv);route()})
}
function wave(){
 return `<svg class="wave" viewBox="0 0 240 100" aria-hidden="true">${[8,20,35,18,50,76,45,21,34,72,94,63,36,18,41,60,32,14,8].map((h,i)=>`<rect x="${8+i*12}" y="${50-h/2}" width="7" height="${h}" rx="4" fill="var(--${i<10?'navy':'gold'})"/>`).join('')}</svg>`
}
function phrases(pairs=[],id,say){ // say=[판,[[시작,끝],…]] · 소리 파일이 없으면 글자만
 return (pairs||[]).map(([en,ko],n)=>`<div class="phrase">${say?.[1][n]?`<button class="btn speak" data-say="audio/say/${e(id)}.mp3?v=${e(say[0])}" data-t="${say[1][n].join()}">▷ ${e(en)}</button>`:`<b>${e(en)}</b>`}<span>${e(ko)}</span></div>`).join('')
}
function study(t,key){
 show(section(`<h2>${name(key)}</h2>`+(t?`<p>${e(t.ask)}</p><h3>듣기 전에 볼 것</h3><p>${e(t.look)}</p><h3>들으며 할 것</h3><ol>${t.steps.map(x=>`<li>${e(x)}</li>`).join('')}</ol><h3>단서가 나오는 자리</h3><ul>${(t.clues||[]).map(x=>`<li>${e(x)}</li>`).join('')}</ul>
 <h3>자주 나오는 표현</h3>${btn('hide','뜻 가리기')}<div id="words">${phrases(t.phrases,t.id,t.say)}</div><hr><h3>헷갈리기 쉬운 점</h3><p>${e(t.trap)}</p><p><b>기억할 것</b> · ${e(t.tip)}</p>${t.hi&&lv[0]==='h'?`<h3>고등에서는</h3><p>${e(t.hi)}</p>`:''}`:'<p>유형 정리는 준비 중이에요.</p>')+link(path('play',key),'이 유형 연습하기','navy')))
 if(t)$('hide').onclick=()=>$('hide').textContent=$('words').classList.toggle('mask')?'뜻 보기':'뜻 가리기'
}
function unavailable(){
 show(section('<h2>준비 중이에요.</h2><p>문제가 보이지 않으면 인터넷 연결을 확인하고 다시 시도해 주세요.</p>'+btn('retry','다시 시도')+' '+link('#/','단계 고르기')))
 $('retry').onclick=route
}
const drills=async()=>new Set((await api.items(lv).catch(()=>[])).filter(i=>i.set==='p').map(i=>i.ty))
async function route(){
 leave()
 const turn=seq,alive=()=>turn===seq
 const u=api.user()
 $('account').innerHTML=u?link('#/me','내 기록')+(u.isAdmin?link('#/teacher','교사'):'')+btn('out','로그아웃'):''
 if(!u){
   show(`<section class="hero"><div><h2>MY Listening</h2><p>유형별로 영어를 듣고 실전 문제로 실력을 확인해요.</p><p class="err">${e(api.deniedReason())}</p><div id="login"></div></div>${wave()}</section>`)
   return api.loginButton($('login'),()=>{if(alive())route()})
 }
 $('out').onclick=async()=>{leave();show('로그아웃하고 있어요.');await api.logout();location.hash='#/';route()}
 show('불러오는 중…')
 try{
   const [,page,l,mode,raw]=location.hash.split('/')
   const key=decodeURIComponent(raw||'')
   lv=page==='l'&&Object.hasOwn(levels,l)?l:api.pref.get('lv')
   if(!Object.hasOwn(levels,lv))lv='m2'
   api.pref.set('lv',lv)
   const {types,exam}=await info
   if(!alive())return
   types.forEach(t=>names.set(t.id,t.name))
   if(page==='teacher'&&u.isAdmin){
     show('<section class="card" id="desk">불러오는 중…</section>')
     return await teacher($('desk'),name,alive)
   }
   if(page==='me'||page!=='l'){
     const [rows,have]=await Promise.all([api.myResults(),drills()])
     if(!alive())return
     return page==='me'?show(section('<h2>내 기록</h2>'+records(rows,name))):home(rows.filter(r=>r.lv===lv),have)
   }
   if(mode==='type')return study(types.find(t=>t.id===key),key)
   if(u.past&&['past','pasts'].includes(mode)){
     const papers=await api.pastPapers(lv)
     if(!alive())return
     if(!papers.length)return unavailable()
     if(mode==='pasts')return show('<h2>'+levels[lv]+' 기출 도전</h2><div class="sets">'+papers.map(p=>tile(path('past',p.id),e(p.title),'문제지와 답안지')).join('')+'</div>')
     const p=papers.find(p=>p.id===key)
     if(!p)return unavailable()
     const urls=await api.pageUrls(p)
     if(alive())past(p,urls,alive)
     return
   }
   const items=await api.items(lv).catch(()=>[])
   if(!alive())return
   if(['types','patterns'].includes(mode)){
     const rows=(await api.myResults()).filter(r=>r.lv===lv)
     if(!alive())return
     const ids=new Set([...(exam?.[lv]||[]),...items.map(i=>i.ty),...types.filter(t=>t.lvs.includes(lv)).map(t=>t.id)])
     if(!ids.size)return unavailable()
     show(`<h2>${levels[lv]} · ${mode==='types'?'유형 정리':'패턴 연습'}</h2><div class="sets">`+[...ids].map(id=>{
       const freq=types.find(t=>t.id===id)?.freq?.[lv]
       const best=rows.map(r=>stats([r]).find(g=>g.ty===id)).filter(Boolean).map(g=>g.c/g.n)
       const count=items.filter(i=>i.ty===id&&i.set==='p').length
       const no=items.filter(i=>i.ty===id&&i.set==='k1').map(i=>i.no+'번').join(', ')
       return tile(path(mode==='types'?'type':'play',id),name(id),`${mode==='patterns'?(count?count+'문제':'준비 중'):freq?e(freq.no)+(freq.n?' · 최근 10회 시험에 '+Number(freq.n)+'문항':''):e(no)}<br>내 최고 정답률 ${best.length?pct(Math.max(...best),1):'—'}`)
     }).join('')+'</div>')
     return
   }
   if(mode==='play'){
     const list=items.filter(i=>i.set==='p'&&i.ty===key&&!i.noimg)
     if(!list.length)return unavailable()
     for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
     if(list.length>1&&list[0].id===api.pref.get('last'))list.push(list.shift())
     return practice(list,key)
   }
   const sets=[...new Set(items.map(i=>i.set).filter(k=>/^k\d+$/.test(k)))]
   if(mode==='exams'&&sets.length)return show('<h2>'+levels[lv]+' 실전 문제</h2><div class="sets">'+sets.map(k=>tile(path('exam',k),'실전 '+e(k.slice(1))+'회',estimate(items.filter(i=>i.set===k)))).join('')+'</div>')
   if(mode==='exam'&&sets.includes(key))return examRun(items.filter(i=>i.set===key).sort((a,b)=>a.no-b.no),key,await drills())
   unavailable()
 }catch(err){if(alive()){console.error(err);unavailable()}}
}

const split=list=>list.flatMap(i=>(i.qs||[i]).map((q,j)=>({...i,...q,source:i,id:i.qs?i.id+'-'+(j+1):i.id})))
const estimate=list=>`${split(list).length}문항 · 약 ${Math.ceil(list.reduce((n,i)=>n+1+duration(i)*(i.qs?2:1)+(i.qs?24:12),0)/60)}분`
function material(i){
 const {card,tbl,img,spot}=i
 if(card)return `<div class="poster"><h3>${e(card.title)}</h3>${card.lines.map(l=>`<div>${e(l)}</div>`).join('')}</div>`
 if(tbl)return `<div class="tbl-wrap"><table><caption>${e(tbl.title)}</caption><tr>${tbl.cols.map(c=>`<th>${e(c)}</th>`).join('')}</tr>${tbl.rows.map(r=>'<tr>'+r.map(v=>`<td>${e(v)}</td>`).join('')+'</tr>').join('')}</table></div>`
 if(img)return `<div class="scene"><img src="${e(img)}" alt="문제 그림">${(spot||[]).map(([x,y],j)=>`<b style="left:${+x}%;top:${+y}%">${nums[j]}</b>`).join('')}</div>`
 return ''
}
function question(i,n,pick,graded=false){
 const visual=i.pic||i.em||i.dlg||i.spot
 return `<h2>${n+1}. ${e(i.q)}</h2>${material(i)}<div class="options ${visual?'visual':''}">${i.o.map((o,j)=>{
   const status=graded&&j===i.a?'right':pick===j+1?graded?'wrong':'sel':''
   return `<button class="opt ${status}" data-n="${n}" data-p="${j+1}" aria-pressed="${pick===j+1}" ${graded?'disabled':''}><b>${nums[j]}</b>${i.pic?pic(i.pic[j]):i.em?`<span class="symbol">${e(i.em[j])}</span>`:''}<span class="${i.pic||i.dlg||i.spot?'sr':''}">${e(o)}</span>${status==='right'?'✓ 정답':status==='wrong'?'× 오답':''}</button>`
 }).join('')}</div>`
}
function options(picks,update){
 main.querySelectorAll('.opt:not(:disabled)').forEach(b=>b.onclick=()=>{
   const n=+b.dataset.n
   picks[n]=+b.dataset.p
   for(const el of b.parentNode.children){
     el.classList.toggle('sel',el===b)
     el.setAttribute('aria-pressed',el===b)
   }
   update(n)
 })
}
function resultRow(i,pick,plays){
 return {id:i.id,ty:i.ty,ok:i.a+1===pick,pick:pick||0,plays}
}
function dictation(i){
 const text=(i.clue||[]).flatMap(n=>lines(i.source)[n]?.map(l=>l[1])||[]).join(' ')
 const words=[...text.matchAll(/[a-z]+(?:'[a-z]+)?/gi)].sort((a,b)=>b[0].length-a[0].length)
 const targets=words.slice(0,words.length>=9?3:2).sort((a,b)=>a.index-b.index)
 if(targets.length<2)return ''
 let last=0,html=''
 targets.forEach(({0:w,index},n)=>{
   html+=e(text.slice(last,index))+`<input aria-label="빈칸 ${n+1}" data-word="${e(w)}" autocomplete="off" spellcheck="false">`
   last=index+w.length
 })
 return `<details><summary>받아쓰기</summary><p>${html+e(text.slice(last))}</p><button class="btn check">받아쓰기 확인</button> <output></output></details>`
}
function review(i,n,d){
 const script=lines(i.source).map((pairs,j)=>`<div class="script ${i.clue?.includes(j)?'clue':''}">
 <button class="btn" data-line="${j}" data-index="${n}" aria-label="${j+1}번째 부분 다시 듣기">▶ ${j+1}</button><div>${i.clue?.includes(j)?'<b class="pill">근거</b> ':''}${pairs.map(([who,t])=>`<b>${e(who)}</b> · ${e(t)}`).join('<br>')}<div class="ko">${e(i.ko?.[j])}</div></div></div>`).join('')
 return `<article><h3 class="${d.ok?'s-hi':'s-lo'}">${d.ok?'✓ 맞았어요':'× '+(d.pick?'틀렸어요':'답을 고르지 않았어요')} · 정답 ${nums[i.a]}</h3>
 <p>${e(i.ex)}</p>${i.trap?`<p><b>헷갈린 보기</b> · ${e(i.trap)}</p>`:''}
 <h3>대본 <button class="btn translate">한국어 보기</button></h3>${script}
 <h3>중요한 표현</h3>${phrases(i.voc,i.source?.id||i.id,i.say)}${dictation(i)}</article>`
}
function bindReview(all,rate=()=>1){
 main.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>{
   const i=all[b.dataset.index].source,j=+b.dataset.line
   const [from,to]=i.au?i.t?.[j]||[]:[j,j+1]
   player.load(i)
   player.onTime=()=>{}
   player.onEnd=()=>{}
   player.onError=audioError
   player.play({from,to,rate:rate()})
 })
 main.querySelectorAll('.translate').forEach(b=>b.onclick=()=>b.textContent=b.closest('article').classList.toggle('translated')?'한국어 가리기':'한국어 보기')
 main.querySelectorAll('.check').forEach(b=>b.onclick=()=>{
   b.nextElementSibling.textContent=[...b.parentNode.querySelectorAll('input')].map((el,n)=>`${n+1}번 ${el.value.trim().toLowerCase()===el.dataset.word.toLowerCase()?'✓ 맞아요':'× '+el.dataset.word}`).join(' · ')
 })
}
function practice(list,key){
 const all=split(list),picks=[],detail=[],start=Date.now()
 let pos=0,rate=1
 cleanup=()=>{if(detail.length>=5)save('type',key,detail,start)}
 function draw(){
   const i=all[pos],item=i.source
   let plays=0,checked=false
   api.pref.set('last',item.id)
   player.load(item)
   show(`<p>${name(key)} · ${pos+1} / ${all.length}</p>`+section(`<div class="ctrl">${btn('listen','▶ 재생','navy big')}${btn('again','한 번 더 듣기')}<select id="rate" class="btn" aria-label="재생 속도">${[.8,.9,1,1.2].map(r=>`<option value="${r}" ${rate===r?'selected':''}>${r.toFixed(1)}배</option>`).join('')}</select></div><progress id="prog" value="0" max="1" aria-label="재생 진행"></progress>${question(i,pos,picks[pos])}<div id="answer">${btn('confirm','확인','navy')}</div>`))
   $('rate').onchange=()=>{rate=+$('rate').value;player.audio.playbackRate=rate}
   function listen(){
     player.load(item)
     plays++
     player.onTime=v=>$('prog').value=v
     player.onEnd=()=>$('listen').textContent='▶ 재생'
     player.onError=()=>{player.onEnd();audioError()}
     $('listen').textContent='■ 정지'
     $('prog').value=0
     player.play({rate})
   }
   $('again').onclick=listen
   $('listen').onclick=()=>{if(player.active){player.stop();$('listen').textContent='▶ 재생'}else listen()}
   $('confirm').disabled=true
   options(picks,()=>$('confirm').disabled=false)
   keyboard=k=>k===' '?$('listen').click():main.querySelector(`[data-p="${k}"]`)?.click()
   $('confirm').onclick=()=>{
     if(checked)return
     checked=true
     player.stop()
     $('listen').textContent='▶ 재생'
     const d=resultRow(i,picks[pos],plays)
     detail.push(d)
     main.querySelector('.options').outerHTML=question(i,pos,d.pick,true).split('<div class="options')[1].replace(/^/,'<div class="options')
     const end=detail.length===all.length
     if(end){cleanup=null;save('type',key,detail,start)}
     $('answer').innerHTML=review(i,pos,d)+btn('next',end?'결과 보기':'다음 문항','navy')
     bindReview(all,()=>rate)
     $('answer').scrollIntoView({block:'nearest'})
     $('next').onclick=()=>{
       player.stop()
       keyboard=null
       if(++pos<all.length)return draw()
       const c=detail.filter(d=>d.ok).length
       show(section(`<h2>${name(key)} · ${c}/${detail.length} 정답</h2>`+(c>=.8*detail.length?link(path('exams'),'실전 문제 풀기','navy'):btn('repeat','한 번 더 연습하기','navy'))))
       if($('repeat'))$('repeat').onclick=route
     }
   }
 }
 draw()
}
function score(detail,have){
 const weak=stats([{detail}]).filter(g=>g.c<g.n&&(!have||have.has(g.ty)))
 return section(`<h2>결과 · ${detail.filter(d=>d.ok).length} / ${detail.length} 정답</h2>${weak.length?'<h3>틀린 유형 연습하기</h3>'+weak.map((g,j)=>link(path('play',g.ty),name(g.ty)+' 연습하기',j?'':'navy big')).join(' '):link('#/','첫 화면으로')}<hr>${bars([{detail}],name)}`)
}
function missing(picks){
 const left=picks.flatMap((p,i)=>p?[]:[i+1])
 return left.length?'답을 고르지 않은 번호 · '+left.join(', '):'모든 답을 골랐어요.'
}

function examRun(list,key,have){
 const all=split(list),picks=all.map(()=>0),plays=all.map(()=>0)
 show(section(`<h2>${levels[lv]} 실전 ${e(key.slice(1))}회</h2><p>${estimate(list)}</p><p>이어폰을 연결하고 음량을 확인해 주세요. 번호가 바뀌면 신호음 뒤에 자동으로 재생돼요.</p><p>${lv[0]==='h'?'16~17번은 두 번, 나머지는':'모든 문제는'} 한 번 들어요. 문제마다 답을 고를 시간은 12초예요. 한 번만 잠깐 멈출 수 있어요.</p>${btn('start','실전 시작','navy big')}`))
 $('start').onclick=()=>{
   const start=Date.now()
   let n=0,view=0,paused=false,used=false,phase,remain,total,then=performance.now(),after
   try{ctx||=new AudioContext();ctx.resume()}catch{}
   show(`<div class="sticky"><div class="summary"><b id="now"></b><span id="phase"></span>${btn('pause','잠깐 멈춤')}</div><progress id="prog" max="1" value="0" aria-label="남은 시간"></progress></div><div id="question" class="card"></div><div class="numbers">${all.map((_,j)=>btn('num'+j,String(j+1))).join('')}</div><p id="pending"></p>`)
   function display(j){
     view=j
     $('question').innerHTML=question(all[j],j,picks[j])
     options(picks,mark)
     mark()
   }
   function mark(){
     picks.forEach((p,j)=>{
       const b=$('num'+j)
       b.classList.toggle('navy',view===j)
       b.textContent=(j+1)+(p?' ✓':'')
       b.setAttribute('aria-label',`${j+1}번 ${p?nums[p-1]:'미응답'}`)
     })
     if(phase==='end')$('pending').textContent=missing(picks)
   }
   picks.forEach((_,j)=>$('num'+j).onclick=()=>display(j))
   keyboard=k=>main.querySelector(`[data-p="${k}"]`)?.click()
   function wait(ms,fn,label){
     then=performance.now()
     phase=label
     total=remain=ms
     after=fn
     $('phase').textContent=label
     $('prog').value=1
   }
   const timer=setInterval(()=>{
     if(paused||!after)return
     const now=performance.now()
     remain-=now-then
     then=now
     $('prog').value=Math.max(0,remain/total)
     if(total===12000)$('phase').textContent='답 고르기 · '+Math.ceil(Math.max(0,remain)/1000)+'초'
     if(remain<=0){const fn=after;after=null;fn()}
   },60)
   cleanup=()=>clearInterval(timer)
   $('pause').onclick=()=>{
     paused=!paused
     then=performance.now()
     if(paused){used=true;player.pause();$('pause').textContent='계속하기'}
     else{
       if(player.paused)player.play()
       $('pause').disabled=used
       $('pause').textContent='멈춤 사용 완료'
     }
   }
   function sound(){
     if(!ctx)return
     const o=ctx.createOscillator(),g=ctx.createGain()
     o.frequency.value=740
     g.gain.value=.09
     g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.23)
     o.connect(g).connect(ctx.destination)
     o.start();o.stop(ctx.currentTime+.24)
   }
   function advance(){
     if(n===all.length){
       clearInterval(timer)
       phase='end'
       $('now').textContent='답 확인'
       $('phase').textContent=''
       $('prog').hidden=true
       $('pause').outerHTML=btn('submit','제출','navy')
       mark()
       $('submit').onclick=()=>{
         keyboard=cleanup=null
         const detail=all.map((i,j)=>resultRow(i,picks[j],plays[j]))
         save('mock',key,detail,start)
         show(score(detail,have)+'<h2>문항별 해설</h2>'+all.map((i,j)=>section(`<details><summary>${j+1}번 · ${name(i.ty)} · ${detail[j].ok?'✓ 정답':'× 오답'}</summary>${question(i,j,picks[j],true)}${review(i,j,detail[j])}</details>`)).join(''))
         bindReview(all)
       }
       return
     }
     display(n)
     const item=all[n].source
     const second=item.qs&&all[n-1]?.source===item
     $('now').textContent=(item.qs&&!second?'16~17':n+1)+'번'
     const answer=()=>wait(12000,()=>{n++;advance()},'답 고르기')
     if(second)return answer()
     sound()
     player.load(item)
     player.preload(all[n+(item.qs?2:1)]?.source)
     function listen(){
       phase='듣기'
       $('phase').textContent=item.qs?'듣기 '+(plays[n]+1)+'/2':'듣기'
       $('prog').value=0
       player.onTime=v=>$('prog').value=v
       player.onEnd=()=>{
         plays[n]++
         if(item.qs)plays[n+1]++
         if(item.qs&&plays[n]<2)wait(900,listen,'두 번째 듣기 준비')
         else answer()
       }
       player.onError=()=>{
         audioError()
         $('pause').disabled=true
         $('phase').innerHTML=btn('again','소리 다시 시도')
         $('again').onclick=()=>{paused=false;$('pause').disabled=used;listen()}
       }
       player.play()
     }
     wait(1000,listen,'듣기 준비')
   }
   advance()
 }
}
function external(url,label){
 return /^https?:\/\//i.test(url)?`<a class="btn" target="_blank" rel="noopener noreferrer" href="${e(url)}">${label} ↗</a>`:''
}
function past(p,urls,alive){
 const start=Date.now(),data=p.data,picks=Array.from({length:data.n||data.types.length},()=>0)
 const source=`<p class="muted">${e(data.source)}</p>`
 const questions=picks.map((_,j)=>({id:p.id+'-'+(j+1),ty:data.types[j],o:[...nums],dlg:true,q:''}))
 show(`<h2>${e(p.title)}</h2><p>${urls.length?'EBS 누리집을 새 탭으로 열어 이 회차의 소리를 듣고, 여기에서 답을 골라요.':'평가원 누리집에서 문제지와 듣기 파일을 내려받아 듣고, 여기에서 답을 골라요.'}</p>
 ${urls.length?external(data.audio,'EBS에서 듣기')+' '+btn('zoom','문제지 확대'):external(data.paper,'평가원 누리집 열기')}
 <div class="paper${urls.length?'':' solo'}"><div id="pages">${urls.map((url,j)=>`<img alt="문제지 ${j+1}쪽" src="${e(url)}">`).join('')}</div><div class="sheet">${questions.map((i,j)=>`<div class="sheetrow">${question(i,j,0)}</div>`).join('')}</div></div>
 <p id="pending">${missing(picks)}</p>${btn('submit','제출','navy')}${source}`)
 if($('zoom'))$('zoom').onclick=()=>$('zoom').textContent=$('pages').classList.toggle('zoom')?'원래 크기':'문제지 확대'
 options(picks,()=>$('pending').textContent=missing(picks))
 $('submit').onclick=async()=>{
   const selected=picks.slice()
   main.querySelectorAll('button').forEach(b=>b.disabled=true)
   try{
     const [ans,have]=await Promise.all([api.gradePast(p.id,selected),drills()])
     if(!alive())return
     const detail=questions.map((i,j)=>resultRow({...i,a:ans[j]-1},selected[j],0))
     save('past',p.id,detail,start)
     show(score(detail,have)+section(detail.map((d,j)=>`<p>${j+1}번 ${d.ok?'✓ 정답':'× 오답'} · 내 답 ${nums[d.pick-1]||'—'} · 정답 ${nums[ans[j]-1]}</p>`).join(''))+source)
   }catch{if(alive()){toast('채점하지 못했어요. 연결을 확인하고 다시 제출해 주세요.');main.querySelectorAll('button').forEach(b=>b.disabled=false)}}
 }
}
main.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-say]')
 if(!b)return
 player.stop()
 const [from,to]=b.dataset.t.split(',').map(Number),src=b.dataset.say
 if(!word.src.endsWith(src))word.src=src
 clearInterval(word.tick)
 word.currentTime=from
 word.play().then(()=>word.tick=setInterval(()=>{if(word.currentTime>=to){clearInterval(word.tick);word.pause()}},30)).catch(err=>{if(err.name!=='AbortError')audioError()})
})
addEventListener('keydown',ev=>{
 if(!keyboard||ev.altKey||ev.ctrlKey||ev.metaKey||ev.target.matches('input,select,textarea')||!/^([1-5]| )$/.test(ev.key))return
 if(ev.key===' '&&ev.target.matches('button,a,summary'))return
 ev.preventDefault()
 if(!ev.repeat)keyboard(ev.key)
})
addEventListener('pagehide',leave)
addEventListener('pageshow',ev=>{if(ev.persisted)route()})
api.restore().then(()=>{addEventListener('hashchange',route);route()}).catch(()=>{
 show(section('로그인 정보를 불러오지 못했어요. 연결을 확인해 주세요. '+btn('retry','새로고침')))
 $('retry').onclick=()=>location.reload()
})

