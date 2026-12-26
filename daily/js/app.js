(() => {
'use strict';
const paths = {
 recap:'M4 10a8 8 0 1 1 1 6M4 4v6h6M12 8v5l3 2',
 today:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 record:'M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20 M8 15l3 3 5-5',
 reward:'M2 8H22V12H2Z M4 12V21H20V12 M12 21V8C1 8 6-3 12 8C18-3 23 8 12 8',
 star:'M12 2L15 8.5 22 9.5 17 15 18.3 22 12 18.6 5.7 22 7 15 2 9.5 9 8.5Z',
 check:'M5 12l5 5L20 6', close:'M5 5L19 19M19 5L5 19', arrow:'M5 12H19M13 6L19 12L13 18',
 warm:'M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
 read:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 practice:'M4 16L17 3L21 7L8 20L3 21Z M14 6L18 10M13 21H21'
}
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" class="${esc(key)}"><path d="${esc(paths[key])}"/></svg>`
const art = (name,fallback='') => `<span class="art" aria-hidden="true">${fallback}<img src="img/${name}.webp" alt="" onload="this.parentElement.classList.add('loaded')" onerror="this.remove()"></span>`

const api=window.MD_API, plan=window.MD_PLAN
const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const en=v=>`<span lang="en">${esc(v)}</span>`
const say=t=>$('#updates').textContent=t
let home,row,s,page,month,loaded,parts,teacher,receipt,changing,busy=false,pending=false
const missing=new Set()
const dayName=d=>'일월화수목금토'[plan.weekday(d)]
const dateLabel=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일`
const chosen=r=>r.picked||r.plan.read[0].key
const book=()=>row.plan.read.find(b=>b.key===row.picked)||row.plan.read[0]
const goal=()=>home.items.find(i=>i.id===home.goal)
const remaining=()=>row.steps.filter(k=>!row.done[k])
const waiting=k=>row.opened[k]&&!row.done[k]
const title=k=>({recap:home.last?.day===plan.addDay(home.today,-1)?'어제 복습':'지난번 복습',warm:'깨우기',read:'읽기',practice:'다지기'})[k]

function report(err,retry,label){
 if(!page)main.innerHTML='<section class="study gate"><h1>오늘의 공부를 불러오지 못했어요.</h1></section>'
 const box=modal.open?$('#problem'):$('#notice')
 box.innerHTML=`${esc(err?.message||err||'다시 시도해 주세요.')} <button class="option">${label}</button>`
 box.querySelector('button').onclick=retry
 box.querySelector('button').focus()
}
async function run(fn,label='다시 저장',retry){
 if(busy)return
 busy=true
 const focus=document.activeElement
 const controls=[...document.querySelectorAll('.bar button:enabled,main :enabled,nav button:enabled,dialog :enabled')]
 controls.forEach(el=>el.disabled=true)
 $('#notice').replaceChildren()
 $('#problem')?.replaceChildren()
 document.body.setAttribute('aria-busy','true')
 try{await fn()}
 catch(e){report(e,retry||(()=>run(fn,label)),label)}
 finally{
  controls.forEach(el=>el.disabled=false)
  document.body.removeAttribute('aria-busy')
  if(document.activeElement===document.body&&focus?.isConnected)focus.focus({preventScroll:true})
  busy=false
  if(pending){pending=false;refresh()}
  if(home?.admin&&home.can&&(location.hash==='#/teacher')!==(page==='teacher')&&!busy)run(route,'다시 시도')
 }
}
modal.oncancel=e=>{if(busy)e.preventDefault()}
function show(name,html){
 modal.innerHTML=`<div class="row"><h2 tabindex="-1" id="dialogTitle">${esc(name)}</h2><button data-close aria-label="닫기">${icon('close')}</button></div>${html}<div role="alert" id="problem"></div>`
 if(!modal.open)modal.showModal()
 $('#dialogTitle').setAttribute('aria-describedby',[...modal.querySelectorAll('p,h3,.feedback>b')].map((el,i)=>el.id='detail'+i).join(' '))
 $('#dialogTitle').focus()
 modal.scrollTop=0
 draw()
}
function scene(id=home.equip,night=false){
 const name=id?'bg_'+encodeURIComponent(id):night?'hero_done':'hero_day'
 return `<div class="scene ${night&&!id?'night':''}">${art(esc(name),id?'':'<i></i>')}<canvas class="person" role="img" aria-label="내 캐릭터"></canvas></div>`
}
function draw(){
 document.querySelectorAll('canvas.person:not([data-drawn])').forEach(async canvas=>{
  canvas.dataset.drawn='1'
  try{
   parts ||= loadParts('../planet/parts2.json?v=11')
   await parts
   if(!canvas.isConnected)return
   const avatar=cleanLook(home.avatar||DEFAULT_LOOK)
   render(avatar.chr,canvas,avatar.wear,1)
  }catch{
   parts=null
   if(canvas.isConnected){
    const retry=document.createElement('button')
    retry.textContent='캐릭터 다시 불러오기'
    retry.className='reload'
    retry.onclick=()=>{retry.remove();delete canvas.dataset.drawn;draw()}
    canvas.after(retry)
   }
  }
 })
}
function sync(){
 s=row.plan.s
 const n=row.steps.length-remaining().length
 if(n){
  const entry={day:row.day,n,of:row.steps.length,read:row.done.read?chosen(row):null,practice:row.done.practice?row.plan.practice.app:null}
  home.days=home.days.filter(d=>d.day!==row.day).concat(entry)
 }
 home.row=row
}
// 공부하는 사이에 자정이 지나면 서버에 오늘 줄이 없어요 → 새 날로 다시 열어요
async function newDay(){
 modal.close()
 row=null
 await boot()
 $('#notice').textContent='날짜가 바뀌어서 새날의 공부를 열었어요.'
}
function accept(result){
 if(!result?.row)return newDay()
 row=result.row
 home.stars=result.stars
 sync()
 if(page==='today'||page==='record'||page==='reward')paint(page==='today'&&!modal.open)
 say(`${message()} 별 ${home.stars}개`)
}
function message(){
 const left=remaining()
 if(!left.length)return '오늘의 공부를 마쳤어요!'
 if(left.length===row.steps.length)return '하나만 해도 출석이에요.'
 return `출석 완료! 이제 ${plan.total(left,s)}분만 남았어요.`
}
function calendar(first,count){
 const days=new Map(home.days.map(d=>[d.day,d]))
 const cells=Array((plan.weekday(first)+6)%7).fill('<td></td>')
 for(let i=0;i<count;i++){
  const d=plan.addDay(first,i),today=d===home.today,day=+d.slice(8),entry=days.get(d)
  const marked=entry?.n>0,light=marked&&entry.n<entry.of
  cells.push(`<td ${today?'aria-current="date"':''}><div class="day ${today?'now':''} ${light?'light':''} ${today&&marked&&!light&&count===7?'press':''}">${day}<span class="sr">일 ${marked?light?'일부 완료':'모두 완료':d>home.today?'예정':'미출석'}</span>${marked?art('stamp_'+((day-1)%8+1),icon('check')):''}</div></td>`)
 }
 while(cells.length%7)cells.push('<td></td>')
 let rows=''
 while(cells.length)rows+='<tr>'+cells.splice(0,7).join('')+'</tr>'
 return `<table class="calendar" aria-label="${count===7?'이번 주':+first.slice(5,7)+'월'} 출석"><thead><tr>${[...'월화수목금토일'].map(d=>`<th scope="col"><small>${d}</small></th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`
}
function reading(t){
 return `<span class="kind">${esc(t.kind)}</span><span>${esc(t.emoji)} <b lang="en">${esc(t.title)}</b><small>${esc(t.titleKo)} · ${esc(t.words)}단어</small></span>`
}
function practice(){
 const p=row.plan.practice,writing=p.app==='writing'
 return `<small>${dayName(row.day)}요일 · ${esc(p.kind)}</small><p class="pattern">${en(p.name)} · ${p.app==='pattern'?en(p.title):writing&&row.level==='C1'?'읽은 글에 대한 내 생각을 영어로 5문장 써요.':esc(p.title)}</p>${p.sub?`<p class="meaning">${esc(p.sub)}</p>`:''}${writing?`<p>주제 · ${en(book().title)} ${esc(book().titleKo)}</p>`:''}`
}
function info(k){
 if(k==='practice')return practice()
 if(k==='recap'){
  const prev=plan.find(chosen(home.last))
  return `<p>${title(k).split(' ')[0]} ${home.last.done.read?'읽은':'고른'} 글 · ${en(prev?.title)} ${esc(prev?.titleKo)}</p>${title(k)==='지난번 복습'?'<p>마지막으로 공부한 날의 내용이에요.</p>':''}`
 }
 if(k==='warm')return `<p>오늘의 단어 ${esc(s.daily)}개 · 내 수준 단어 ${esc(s.mine)}개</p>${row.again?.length?`<p>한 번 더 볼 단어 ${row.again.length}개</p>`:''}`
 if(row.done.read)return `<div class="reading">${reading(book())}</div>`
 return `<p>${row.done.warm?'책과 글 중 하나를 골라요.':'미리 골라 두면 깨우기 다음에 바로 읽어요.'}</p>${row.plan.read.map((t,i)=>`<button class="pick" data-choice="${i}" aria-pressed="${book()===t}">${reading(t)}${icon('check')}</button>`).join('')}${row.level==='C1'?`<p>${en('C1')} 학생은 ${en('B2')} 글을 읽고 내 생각을 영어로 써요.</p>`:''}`
}
function task(k,i){
 const active=k===remaining()[0],done=row.done[k],name=title(k)
 const picture=k==='recap'?'<span class="art">'+icon('recap')+'</span>':art('card_'+esc(k),icon(k))
 return `<li class="${active?'active':done?'finished':''}">
 <span class="dot">${done?icon('check'):i+1}</span>
 <div class="item"><div class="row"><h3>${name}</h3><small>${plan.minutes(k,s)}분</small>${done?`<small>완료</small><button class="review" data-task="${esc(k)}" aria-label="${name} 다시 보기">다시 보기</button>`:picture}</div>
 ${remaining().length?info(k):''}
 ${done?'':`<button class="${active?'primary':'quiet'}" data-task="${esc(k)}">${name} ${waiting(k)?'계속하기':'시작'}${icon('arrow')}</button>`}
 ${waiting(k)?waitButtons(k):''}</div></li>`
}
function today(){
 const done=!remaining().length,a=plan.attendance(home.days,home.today),g=goal()
 const week=`<div class="week"><div class="row"><h2>이번 주 출석</h2><b>${a.week} / 5일</b></div>${calendar(a.monday,7)}<small>주 5일이 목표예요. 이틀은 쉬어도 돼요. 연한 도장은 일부만 마친 날이에요.</small></div>`
 const hint=g?`${esc(g.name)}${g.price>home.stars?'까지 별 '+(g.price-home.stars)+'개 남았어요.':' 받을 수 있어요!'}`:'모은 별로 받을 것 고르기'
 const [label,lv]=plan.LV_NAME[row.level]||['수준',row.level]
 return `<section><p>${dateLabel(home.today)} ${dayName(home.today)}요일</p><h1>${esc(home.nick||'친구')}님, ${done?'오늘도 해냈어요!':'반가워요!'}</h1>${scene(home.equip,done)}
 ${home.avatar?'':'<a class="quiet" href="../planet/"><span lang="en">MY Planet</span>에서 내 캐릭터 꾸미기</a>'}${done?week:''}</section>
 <section class="study">${done?`<div class="earned">${icon('star')}</div><h2>${message()}</h2><p>이제 별이 ${esc(home.stars)}개예요.</p>`:
 `<div class="row"><h2>오늘의 공부</h2><span class="badge">${label} ${en(lv)}</span></div><p>총 ${plan.total(row.steps,s)}분 · ${message()}</p>${!home.last&&s.review?'<p>복습은 내일부터 나와요.</p>':''}`}
 ${[0,6].includes(plan.weekday(home.today))?'<p>주말이에요. 쉬어도 연속 출석은 이어져요.</p>':''}
 <button class="quiet" data-go="reward">${hint}</button><ol>${row.steps.map(task).join('')}</ol>
 ${done?`<button class="primary" data-go="record">내 기록 보기 ${icon('arrow')}</button>`:''}${trial()}</section>${done?'':week}`
}
let actions=[]
function button(label,fn,style='primary'){
 return `<button class="${style}" data-action="${actions.push(fn)-1}">${label}</button>`
}
const position=(label,i,n)=>`<p>${label} · ${i+1} / ${n}</p>`
const meaning=w=>`<p><span class="badge">${esc(w.pos)}</span> <b>${esc(w.ko)}</b></p><p>${en(w.def)}</p>`
async function sheet(k){
 actions=[]
 const name=title(k),heading=`${name} · ${plan.minutes(k,s)}분`
 const again=new Set()
 const end=row.done[k]?'<button class="primary" data-close>닫기</button>':button(name+' 완료',()=>run(async()=>{
  const result=k==='recap'?await api.done(k,[...again].map(({en,pos,ko,def})=>({en,pos,ko,def}))):await api.done(k)
  modal.close()
  await accept(result)
 }))
 if(k==='practice'||k==='read'){
  const app=k==='practice'?row.plan.practice.name:book().key.startsWith('R:')?'MY Reading Passport':'MY Knowledge Passport'
  const body=k==='practice'?practice():`<p>선택한 ${esc(book().kind)}을 ${en(app)}에서 열어요.</p><div class="reading">${reading(book())}</div><p>읽고 퀴즈까지 풀면 저절로 완료돼요.</p>`
  return show(heading,body+(row.done[k]?end:button(en(app)+' 열기',()=>launch(k))))
 }
 if(k==='recap'){
  const words=await plan.wordsOf(chosen(home.last),home.last.level,s.repeat),count=words.length
  async function question(){
   const q=s.question?await api.recapQ():null
   if(!q)return show(heading,'<p>복습을 마쳤어요.</p>'+end)
   const prompt=`<p>${en(plan.find(q.key)?.title)} · 글 내용 질문</p>${q.wrong===true?'<p>지난번에 헷갈린 문제예요.</p>':''}<h3>${en(q.question)}</h3>`
   show(heading,prompt+q.choices.map(c=>button(en(c),()=>run(async()=>{
    const result=await api.recapA(q.key,q.no,c)
    show(heading,prompt+`<div class="feedback" role="status"><b>${result.ok?'맞았어요!':'괜찮아요. 함께 확인해 봐요.'}</b><p>정답 · ${en(result.answer)}</p></div>`+end)
   }),'option')).join(''))
  }
  function card(i,reveal=false){
   if(i===words.length)return run(question,'다시 시도')
   const w=words[i],second=i>=count
   const prompt=(second?position('한 번 더 볼 단어',i-count,words.length-count):position('복습할 단어',i,count))+`<h3 class="word">${en(w.en)}</h3>`
   if(!reveal)return show(heading,prompt+button('뜻 보기',()=>card(i,true)))
   show(heading,prompt+meaning(w)+button('기억나요',()=>card(i+1))+button('다시 볼래요',()=>{
    again.add(w)
    if(!second)words.push(w)
    card(i+1)
   },'quiet back'))
  }
  return count?card(0):question()
 }
 const daily=await plan.dailyWords(row.day,s.daily)
 const mine=await plan.wordsOf(chosen(row),row.level,s.mine)
 const repeat=row.again||[],cards=[]
 function add(list,label,note){
  list.forEach((w,i)=>cards.push(position(label,i,list.length)+`<h3 class="word">${en(w.en)}</h3>${meaning(w)}${w.ex?`<p>${en(w.ex)}<br>${esc(w.ex_ko)}</p>`:''}<small>${note}</small>`))
 }
 add(daily,'오늘의 단어',en('MY Today'))
 add(repeat,'한 번 더 볼 단어','복습에서 다시 보기로 한 단어예요.')
 add(mine,'내 수준 단어','오늘 읽을 글에 나오는 단어예요.')
 const pool=[...new Map([...mine,...daily,...repeat].map(w=>[w.en,w])).values()]
 const checks=pool.slice(0,3)
 const options=pool.length<2?pool.concat(await plan.wordsOf(chosen(row),row.level,5)):pool
 function check(i){
  const w=checks[i],others=options.filter(v=>v.ko!==w.ko),other=others[Math.floor(Math.random()*others.length)]
  const prompt=position('뜻 고르기',i,checks.length)+`<h3 class="word">${en(w.en)}</h3>`
  const answers=[w,other].filter(Boolean)
  if(Math.random()<.5)answers.reverse()
  show(heading,prompt+answers.map(v=>button(esc(v.ko),()=>{
   show(heading,prompt+`<div class="feedback" role="status"><b>${w===v?'맞았어요!':'괜찮아요. 함께 확인해 봐요.'}</b>${meaning(w)}</div>`+(i+1===checks.length?end:button('다음',()=>check(i+1))))
  },'option')).join(''))
 }
 function browse(i){
  const next=i+1<cards.length?button('다음',()=>browse(i+1)):button('다음 · 뜻 고르기',()=>check(0))
  show(heading,cards[i]+'<div class="pager">'+(i?button('이전',()=>browse(i-1),'option'):'')+next+'</div>')
 }
 if(cards.length)browse(0)
 else show(heading,'<p>오늘은 살펴볼 단어가 없어요.</p>'+end)
}
function waitButtons(k){
 return `<button class="option" data-check="${esc(k)}">다 했어요, 확인하기</button>${missing.has(k)?`<p role="status">아직 기록을 찾지 못했어요. ${k==='read'?'퀴즈를':'연습을'} 끝까지 했는지 봐 주세요.</p><button class="quiet" data-self="${esc(k)}">했는데 표시가 안 돼요</button>`:''}`
}
// 홈 화면에 설치한 앱으로 열었는지. 설치한 앱에서는 새 탭이 앱 밖(브라우저)에서 열려서, 같은 창에서 열고 뒤로 돌아와요
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
function launch(k){
 const target=k==='read'?book():row.plan.practice
 let url
 try{
  url=new URL(target.url,location.href)
  if(k==='practice'&&target.app==='writing')url.searchParams.set('topic',(row.level==='C1'?'My thoughts on ':'About ')+book().title)
 }
 catch{return report('연결 주소를 확인해 주세요.',()=>modal.close(),'닫기')}
 if(url.origin!==location.origin||!/^https?:$/.test(url.protocol))return report('연결 주소를 확인해 주세요.',()=>modal.close(),'닫기')
 const same=installed(),tab=same?null:window.open('about:blank','_blank')
 if(!same&&!tab)return report('팝업을 허용한 뒤 다시 열어 주세요.',()=>launch(k),'다시 시도')
 if(tab)tab.opener=null
 run(async()=>{
  try{
   if(k==='read'&&!row.picked){const picked=await api.pick(target.key);if(!picked){tab?.close();return newDay()}row=picked}
   await api.open(k)
   row.opened[k]=true
   missing.delete(k)
   if(tab)tab.location.replace(url.href)
   modal.close()
   paint(false)
   $('[data-check="'+k+'"]')?.focus()
   if(same)location.assign(url.href)
  }catch(e){tab?.close();throw e}
 },'다시 시도',()=>launch(k))
}
async function check(){
 const result=await api.check()
 if(!result?.row)return newDay()
 for(const k of ['read','practice'])if(result.row.opened[k]&&!result.row.done[k])missing.add(k)
 accept(result)
}
function refresh(){
 if(!home?.can)return
 if(busy){pending=true;return}
 if(performance.now()-loaded>1800000||(!row&&page==='first'))return run(()=>boot(true),'다시 시도')
 if(row&&['read','practice'].some(waiting))run(check,'다시 시도')
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
function record(){
 const {week,lastWeek,weeks}=plan.attendance(home.days,home.today)
 const first=month+'-01',count=+plan.addDay(plan.addDay(first,31).slice(0,7)+'-01',-1).slice(8)
 const reads=home.days.filter(d=>d.day.startsWith(month)&&d.read).sort((a,b)=>b.day.localeCompare(a.day))
 return `<section><h1>내 기록</h1><div class="row"><button data-month="-1">이전 달</button><h2 class="month-title">${+month.slice(0,4)}년 ${+month.slice(5)}월</h2><button data-month="1">다음 달</button></div>${calendar(first,count)}<p>연한 도장은 일부만 마친 날이에요.</p></section>
 <section class="study stats"><h2>이번 주 출석</h2><strong>${week} / 5일</strong>
 ${weeks>=2?`<p>${weeks}주째 이어 가고 있어요</p>`:''}
 ${week&&lastWeek?`<p>지난주 이맘때${week===lastWeek?'와 똑같이 '+week+'일':'보다 '+Math.abs(week-lastWeek)+'일 '+(week>lastWeek?'더':'덜')} 출석했어요.</p>`:''}
 <p>일주일에 이틀은 쉬어도 연속 출석이 이어져요.</p><hr><h3>${month===home.today.slice(0,7)?'이번 달':+month.slice(5)+'월'} 읽은 책과 글</h3><strong>${reads.length}편</strong>
 ${reads.map(d=>{const b=plan.find(d.read);return `<p>${dateLabel(d.day)} · ${en(b?.title||d.read)} ${esc(b?.titleKo)}</p>`}).join('')}</section>`
}
function reward(){
 const g=goal(),owned=home.items.filter(i=>home.owned.includes(i.id))
 const footer=`${owned.length?`<hr><h2>받은 배경</h2>${owned.map(i=>`<div class="row"><b>${esc(i.name)}</b><button class="quiet" data-use="${home.items.indexOf(i)}" ${home.equip===i.id?'disabled':''}>${home.equip===i.id?'사용 중':'쓰기'}</button></div>`).join('')}${home.equip?'<button class="quiet" data-use="-1">처음 배경으로</button>':''}`:''}<hr><p><a href="../planet/"><span lang="en">MY Planet</span> 별 상점</a>과 같은 별을 써요. 독서 여권, 단어숲 같은 다른 앱에서 공부해도 별이 모여요.</p><button class="quiet" data-go="today">오늘 공부하러 가기</button>`
 if(!receipt&&(!g||changing)){
  return `<section class="catalog"><h1>갖고 싶은 배경을 골라요</h1><p>고른 배경을 목표로 별을 모아요.</p>
  <div class="products">${home.items.map((item,i)=>`<button class="product" data-item="${i}" ${owned.includes(item)?'disabled':'aria-haspopup="dialog"'}><span class="scene">${art(esc('bg_'+encodeURIComponent(item.id)))}</span>${esc(item.name)}<span class="price">${owned.includes(item)?'받았어요':icon('star')+' 별 '+esc(item.price)+'개'}</span></button>`).join('')}</div>
  ${changing?'<button class="quiet" data-go="reward">기존 목표로 돌아가기</button>':''}${footer}</section>`
 }
 const item=receipt||g,left=item.price-home.stars
 return `<section><h1>${esc(item.name)}${receipt?' 받았어요!':''}</h1>${scene(item.id)}</section>
 <section class="study stats">${receipt?'<button class="primary" data-go="reward">다음 목표 고르기</button>':`
 <div class="row"><h2>내 목표</h2>${art('gift',icon('reward'))}</div>
 <strong>별 ${esc(home.stars)} / ${esc(item.price)}개</strong>
 <progress aria-label="별 모으기" value="${Math.min(home.stars,item.price)}" max="${esc(item.price)}"></progress>
 ${left>0?`<p>별 ${left}개를 더 모으면 받을 수 있어요.</p><p>매일 ${row.steps.length}가지를 하면 약 ${Math.ceil(left/row.steps.length)}일 걸려요.</p>`:`<button class="primary" data-buy>별 ${esc(item.price)}개로 받기</button>`}
 <button class="quiet" data-change>목표 바꾸기</button><small>목표를 바꿔도 모은 별은 그대로예요.</small>`}${footer}</section>`
}
function preview(item){
 actions=[]
 show(item.name,scene(item.id)+`<div class="price">${icon('star')} 별 ${esc(item.price)}개</div>`+button('이걸로 정하기',()=>run(async()=>{
  await api.setMe(item.id,home.equip)
  home.goal=item.id
  modal.close()
  changing=false
  paint()
 }))+'<button class="quiet back" data-close>다른 것 보기</button>')
}
// 선생님 계정에만: 레벨 테스트 없이 수준별 학생 화면을 봐요 (선생님의 오늘 기록만 새로 시작)
function trial(){
 if(!home.admin)return ''
 return `<hr><label class="setting"><b>선생님용 수준 고르기</b><select id="trial">${row?'':'<option value="">골라 주세요</option>'}${plan.LV.map(l=>`<option value="${l}" ${row?.level===l?'selected':''}>${esc(plan.LV_NAME[l].join(' '))}</option>`).join('')}</select></label><small>고르면 선생님의 오늘 공부가 그 수준으로 처음부터 다시 시작돼요. 학생에게는 보이지 않아요.</small>`
}
function first(){
 const defaults=plan.settings(home.settings),four=defaults.review&&(defaults.repeat||defaults.question)
 const n=four?'네':'세'
 return `<section><h1>${en('MY Daily')}에 오신 걸 환영해요!</h1>${scene()}</section><section class="study"><h2>하루 ${plan.total(four?['recap','warm','read','practice']:['warm','read','practice'],defaults)}분, ${n} 가지 공부</h2><p>레벨에 맞는 활동을 매일 ${n} 가지씩 골라 드려요.</p><p>약 13분 걸려요. 틀려도 괜찮아요. 나에게 맞는 공부를 찾는 테스트예요.</p><p>이전 결과가 있으면 이 화면은 저절로 건너뛰어요.</p><a class="primary" href="../level/">레벨 테스트 시작</a><small>테스트를 마치면 여기로 돌아와요.</small>${trial()}</section>`
}
function paint(focus=true){
 const student=['today','record','reward'].includes(page)
 $('#stars').hidden=$('nav').hidden=!student
 $('#admin').hidden=!home?.admin||page==='teacher'
 $('#logout').hidden=!home
 if(student){
  $('#stars').setAttribute('aria-label',`별 ${home.stars}개, 내 보상 보기`)
  $('#stars').innerHTML=icon('star')+' 별 '+esc(home.stars)+'개'
  $('nav').innerHTML=['오늘','기록','보상'].map((t,i)=>{
   const key=['today','record','reward'][i]
   return `<button data-go="${key}" ${key===page?'aria-current="page"':''}>${icon(key)}${t}</button>`
  }).join('')
 }
 main.className=page+(row&&!remaining().length?' complete':'')
 if(page==='teacher')return teacher.mount()
 if(page==='login'||page==='closed'){
  main.innerHTML=`<section class="study gate"><img width="76" height="76" src="../assets/myeverse/logo.svg" alt=""><h1>${en('MY Daily')} · 매일 17분 나에게 맞는 영어</h1>${home?'<p>아직 준비 중이에요. 우리 반이 열리면 여기서 만나요.</p>':'<div id="login"></div>'}</section>`
  if(!home){
   const login=$('#login')
   api.loginButton(login,()=>run(boot,'다시 시도'),e=>report(e,()=>run(boot),'다시 시도'))
   setTimeout(()=>{
    if(login.isConnected&&!login.childElementCount)report('로그인 도구를 불러오지 못했어요.',()=>location.reload(),'다시 시도')
   },12000)
  }
 }else main.innerHTML=({today,record,reward,first})[page]()
 draw()
 const h=$('main h1')
 h.tabIndex=-1
 if(focus){h.focus({preventScroll:true});scrollTo(0,0)}
}
async function route(){
 modal.close()
 changing=false
 receipt=null
 page=!home?'login':!home.can?'closed':home.admin&&location.hash==='#/teacher'?'teacher':row?'today':'first'
 if(page==='teacher')teacher=window.MD_TEACHER({api:api.teacher,plan,main,esc,run,say,today:home.today})
 await paint()
}
async function boot(refreshing=false){
 const data=await api.home()
 let next=data?.level?data.row:null
 if(data?.can&&data.level){
  await plan.load('1')
  if(!next)next=await api.start(data.level,plan.build(data))
 }
 const same=refreshing&&row&&next&&row.day===next.day&&home.email===data.email&&home.admin===data.admin
 home=data
 row=next
 loaded=performance.now()
 if(row)sync()
 if(!same){
  missing.clear()
  month=home?.today?.slice(0,7)
  await route()
 }else if(page!=='teacher')paint(false)
 if(refreshing&&row&&['read','practice'].some(waiting))await check()
}
window.addEventListener('hashchange',()=>{if(home?.admin)run(route,'다시 시도')})
$('#logout').onclick=()=>run(()=>api.signOut(),'다시 시도')
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||busy||!b.closest('main,dialog,nav,.bar'))return
 const d=b.dataset
 if('close' in d)return modal.close()
 if(page==='teacher')return teacher.click(b)
 if(!row)return
 if(d.go){
  changing=false
  receipt=null
  page=d.go
  month=home.today.slice(0,7)
  return paint()
 }
 if(d.action!==undefined)return actions[d.action]()
 if(d.task)return run(()=>sheet(d.task),'다시 시도')
 if(d.choice!==undefined)return run(async()=>{
  const t=row.plan.read[d.choice]
  const picked=await api.pick(t.key)
  if(!picked)return newDay()
  row=picked
  sync()
  paint(false)
  $('[data-choice="'+d.choice+'"]').focus({preventScroll:true})
  say(t.titleKo+' 선택')
 })
 if(d.check)return run(check,'다시 시도')
 if(d.self)return run(async()=>{await accept(await api.self(d.self))})
 if(d.month){
  month=plan.addDay(month+'-01',+d.month===1?31:-1).slice(0,7)
  paint(false)
  $('[data-month="'+d.month+'"]').focus()
  say($('.month-title').textContent)
 }
 if(d.item!==undefined)preview(home.items[d.item])
 if('change' in d){changing=true;paint()}
 if('buy' in d)return run(async()=>{
  const g=goal(),result=await api.buy(g.id)
  home.stars=result.stars
  home.equip=result.equip
  home.owned.push(g.id)
  home.goal=null
  receipt=g
  paint()
 })
 if(d.use!==undefined)return run(async()=>{
  const id=home.items[d.use]?.id||null
  await api.setMe(home.goal,id)
  home.equip=id
  paint()
  say('배경을 바꿨어요.')
 })
})
main.addEventListener('change',e=>{
 const el=e.target
 if(page==='teacher')return teacher.change(el)
 if(el.id!=='trial'||!el.value)return
 const level=el.value
 run(async()=>{
  try{await api.preview(level)}
  catch(error){el.value=row?.level||'';throw error}
  row=null
  await boot()
  say(plan.LV_NAME[level].join(' ')+' 화면이에요.')
 },'다시 시도')
})
run(boot,'다시 시도')
})()
