import * as api from './api.js'
import {games} from './questions.js?v=2'
import {locate} from './inflect.js'
import {level,badges,due,openStage,openWorld,starTotal} from './score.js'
import {bookName,uniqWords,$,esc,get,set,root,icon,btn,round,bar,starRow,logo,settings,modal,toast,speak,sentence,modes,fmt,scene} from './ui.js'
import {play,gameAction,stop} from './game.js?v=2'
import {decorate,dispose} from './scene.js'

let user,words,p,daily,word,review,world=1,scope='class',route='',revision=0
const names=['새벽의 행성','숲의 행성','바다의 행성','불꽃의 행성','얼음 행성','빛의 행성']
const nav=()=>`<nav>${[['','home','홈'],['map','map','지도'],['rank','trophy','순위'],['me','user','내 기록']].map(([url,i,t])=>`<a href="#/${url}" class="${url===route?'active':''}">${icon(i,23)}${t}</a>`).join('')}</nav>`
const head=()=>`<header>${logo}<div class="grow"></div><span class="lv">Lv. ${level(p.xp)}</span>${round('mute',settings.mute?'mute':'sound','소리 전환')}${round('settings','gear','설정')}</header>`
const options=(list)=>list.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')
const played=key=>get('played_'+key,'')===daily.date
function home(){
 const goal=get('goal_'+daily.date,0), memorized=get('memorized','')===daily.date
 const menu=[
 ['go-review','redo','복습 퀘스트',review.length+'단어','mint'],
 ['go-daily','calendar','오늘의 도전',played('daily')?'기록 완료':'반 대결 · 10문제','pink'],
 ['focus','target','집중 연습','단원 선택 · 20문제','blue'],
 ['go-challenge','bolt','도전 모드','목숨 3개 · 50문제','orange'],
 ['go-survival','heart','서바이벌','최고 '+get('best',0)+'문제','red'],
 ['map','map','스테이지 지도','월드 6개 · 보스전','violet']]
 return `<section class="hero"><div><div class="kicker">✦ &nbsp; 단어 퀘스트 &nbsp; ✦</div><h1>MY Word<br><em>Quest</em></h1></div>${scene('hero-art')}</section>
 <div class="homegrid"><div>
 <article class="today card">
 <div class="row"><strong class="today-title">${icon('calendar')} 오늘의 단어</strong><b class="streak"><svg width="19" height="23" viewBox="0 0 20 24"><path fill="#ff6920" d="M9 0Q17 5 16 12L19 9Q23 23 10 24Q-4 22 2 9L6 12Q10 8 9 0"/><path fill="#ffd83d" d="M10 12Q19 22 10 23Q2 22 10 12"/></svg>${p.streak}일 연속</b></div>
 <div class="wordline"><h2>${esc(word.word)}</h2>${round('say','sound','발음 듣기')}</div>
 <strong class="meaning">${esc(word.ko)}</strong>
 <p class="example" lang="en">${sentence(word,locate(word.ex,word.ans))}</p>
 <div class="pair">${btn('memorize',icon('tick',18)+(memorized?'암기 완료':'외웠어요'),'soft',memorized?'disabled':'')}${btn('go-quiz',icon('bolt',17)+(played('quiz')?'문제 완료':'오늘의 문제'),'purple',played('quiz')?'disabled':'')}</div>
 </article>
 <div class="goal row"><b>${goal>=10?'목표 달성 ✓':'오늘 목표'}</b>${bar(goal,10)}<b>${goal>=10?fmt(goal)+'문제':goal+' / 10'}</b></div>
 ${btn('go-quick',icon('play')+'퀵 퀘스트 시작 <small>10문제</small>','gold cta')}
 </div><section class="more"><h2>퀘스트 선택 <span>✦</span></h2><div class="menu">${menu.map(([a,i,t,sub,c])=>btn(a,`<i class="badge ${c}">${icon(i,25)}</i><span>${t}<small>${sub}</small></span>`,'mode')).join('')}</div></section></div>`
}
function mapPage(){
 const total=starTotal(p,world)
 return `<div class="narrow"><div class="row"><h2>스테이지 지도</h2><b class="goldtext">★ ${total} / 18</b></div>
 <div class="worlds">${names.map((n,i)=>btn('world-'+(i+1),openWorld(p,i+1)?i+1:icon('lock',18),world===i+1?'purple':'glass',`aria-label="월드 ${i+1}"`)).join('')}</div>
 <section class="maphero" style="--hue:${(world-1)*48}deg"><div><b>World ${world} · 단어 레벨 ${world}</b><h2>${names[world-1]}</h2></div>${scene('map-art',world)}</section>
 <p>${openWorld(p,world)?'10문제 중 6개를 맞혀 별 1개를 얻으면 다음 단계가 열려요.':'이전 월드 보스전에서 승리하면 열려요.'}</p>
 <div class="path">${Array.from({length:6},(_,i)=>{
  const t=i+1,open=openStage(p,world,t)
  return btn('stage-'+t,`<i class="badge ${['mint','blue','pink','orange','violet','red'][i]}">${open?'T'+t:icon('lock')}</i><span>${games[2*i][0]}<br>${games[2*i+1][0]}</span>${starRow(p.stars[world+'-'+t]||0)}`,'mode',open?'':'disabled')
 }).join('')}</div>
 ${btn('go-boss',icon('trophy')+(p.stars[world+'-boss']?'보스전 다시 도전':'보스전 · 15문제'),'gold cta',openStage(p,world,7)?'':'disabled')}
 <p class="center">보스전에서 11문제를 맞히면 월드 클리어!</p></div>`
}
function profile(){
 return `<div class="narrow"><h2>내 기록</h2><article class="card pad"><div class="row"><h2>${esc(user.name)} · Lv. ${level(p.xp)}</h2><strong>${fmt(p.xp)} XP</strong></div>${bar(p.xp%1000,1000)}<p>다음 레벨까지 ${1000-p.xp%1000} XP</p>
 <div class="row"><b>연속 학습 ${p.streak}일</b><b>★ ${names.reduce((s,_,i)=>s+starTotal(p,i+1),0)}개</b></div></article>
 <h2>배지</h2><div class="badges">${badges(p).map(([title,on])=>`<div class="glass ${on?'won':''}">${icon(on?'trophy':'lock',32)}${title}</div>`).join('')}</div>
 <h2>복습 상자</h2><div class="glass pad">${Array.from({length:6},(_,i)=>`<div class="row"><b>${i}단계 · ${[1,2,4,7,14,30][i]}일 뒤</b>${words.filter(w=>p[w.id]?.box===i).length}개</div>`).join('')}<p>틀린 단어는 0단계로 돌아가요.</p>${btn('go-review','복습 퀘스트 · '+review.length+'개','purple wide')}</div>
 <div class="links"><a href="guide.html">사용 안내</a>${user?.isAdmin?'<a href="#/teacher">교사 화면</a>':''}${btn('logout','로그아웃')}</div></div>`
}
async function rank(){
 const list=await api.leaderboard(scope==='daily'?'class':scope)
 const rows=scope==='daily'?list.filter(x=>x.daily!=null).sort((a,b)=>b.daily-a.daily):list
 return `<div class="narrow"><h2>${scope==='daily'?'오늘의 도전 · 우리 반':'주간 순위'}</h2><div class="row tabs">${['class','grade','all','daily'].map((s,i)=>btn('rank-'+s,['우리 반','학년','전체','오늘'][i],scope===s?'purple':'glass')).join('')}</div><div class="card ranks">${rows.map((u,i)=>`<div class="row ${u.email===user.email?'mine':''}"><b>${i+1}</b> <span>${esc(u.name)}</span><strong>${fmt(scope==='daily'?u.daily:u.score)} XP</strong></div>`).join('')||'오늘 첫 도전자가 되어 보세요!'}</div></div>`
}
async function render(){
 const id=++revision
 stop();dispose();$('#modal').close()
 route=location.hash.slice(2)
 document.body.className=route==='teacher'?'teacher':''
 window.scrollTo(0,0)
 user=await api.getUser()
 if(!user){root.innerHTML=`<div class="narrow center">${logo}${scene('login')}<h1>MY Word Quest</h1><p>단어 퀘스트</p>${btn('login','로그인','gold cta')}</div>`;return}
 if(route==='teacher'){
  if(!user.isAdmin){root.innerHTML=`<div class="narrow center">${logo}<h2>교사 화면</h2><p>교사 계정으로 로그인해야 볼 수 있어요.</p>${btn('logout','다른 계정으로 로그인','gold cta')} <p><a href="#/">학생 화면으로</a></p></div>`;return}
  const {dashboard}=await import('./teacher.js')
  if(id===revision)await dashboard()
  return
 }
 ;[words,p,daily]=await Promise.all([api.loadWords(),api.loadProgress(),api.getDaily()])
 words=words.filter(w=>!get('disabled',[]).includes(w.bookId))
 word=words.find(w=>w.id===daily.wordId)||words[0]
 review=due(p,words)
 const html=route==='map'?mapPage():route==='me'?profile():route==='rank'?await rank():home()
 if(id!==revision)return
 root.innerHTML=`<div class="shell">${head()}${html}${nav()}</div>`
 decorate()
}
function focus(){
 const own=b=>b==='g'+user.grade+'-park' // 내 학년 교과서를 맨 앞에
 const books=[...new Set(words.map(w=>w.bookId))].sort((a,b)=>own(b)-own(a))
 modal('집중 연습',`<label>단어장<select id="book">${options(books.map(b=>[b,bookName(words,b)]))}</select></label><label>단원<select id="lesson"></select></label><label>게임 유형<select id="game">${options(games.map(([ko,en],g)=>[g,`T${1+Math.floor(g/2)} · ${ko} · ${en}`]))}</select></label><p>20문제 · 단어가 부족하면 반복해요.</p>${btn('practice','연습 시작','gold wide')}`)
 const update=()=>$('#lesson').innerHTML=options([['','전체 단원'],...[...new Set(words.filter(w=>w.bookId===$('#book').value).map(w=>w.lesson))].map(n=>[n,n+'단원'])])
 $('#book').onchange=update;update()
}
function config(){
 modal('설정',`${[['mute','음소거'],['vibrate','진동'],['light','가볍게 보기']].map(([k,t])=>`<label class="row">${t}<input type="checkbox" data-pref="${k}" ${settings[k]?'checked':''}></label>`).join('')}<label>발음 속도<select data-pref="rate">${[.65,.8,.9,1,1.2].map(n=>`<option ${settings.rate==n?'selected':''} value="${n}">${n}배</option>`).join('')}</select></label><div class="links"><a href="guide.html">사용 안내</a>${user?.isAdmin?'<a href="#/teacher">교사 화면</a>':''}</div>${btn('close','완료','purple wide')}`)
}
document.addEventListener('change',e=>{
 const key=e.target.dataset.pref
 if(!key)return
 settings[key]=key==='rate'?+e.target.value:e.target.checked
 set('settings',settings)
 if(key==='light'){dispose();decorate()}
 if(key==='mute')syncSound()
})
function syncSound(){
 if(settings.mute)window.speechSynthesis?.cancel()
 const b=$('[data-do="mute"]');if(b)b.innerHTML=icon(settings.mute?'mute':'sound')
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]')
 if(!el)return
 const [a,v]=el.dataset.do.split('-')
 if(a==='close')return $('#modal').close()
 if(a==='mute'){settings.mute=!settings.mute;set('settings',settings);return syncSound()}
 if(a==='settings')return config()
 if(a==='exit')return render()
 if(a==='dailyRank'){scope='daily';location.hash='/rank';return}
 if(a==='map'){if(route==='map')render();else location.hash='/map';return}
 if(a==='login'||a==='logout'){await api[a==='login'?'signIn':'signOut']();location.hash='/';return render()}
 if(a==='say')return speak(word.word,true)
 if(a==='memorize'){set('memorized',daily.date);el.disabled=true;el.innerHTML=icon('tick')+'암기 완료';return}
 if(a==='world'){world=+v;return render()}
 if(a==='rank'){scope=v;return render()}
 if(a==='focus')return focus()
 if(a==='go'||a==='stage'||a==='practice'){
   const mode=a==='go'?v:a==='stage'?'stage':'focus'
   if(mode==='daily'&&played('daily')){scope='daily';location.hash='/rank';return}
   if(mode==='review'&&!review.length)return modal('복습 퀘스트','<p>오늘 복습할 단어를 모두 마쳤어요. 틀린 단어는 다음 날 여기에 나타나요.</p>'+btn('close','확인','purple wide'))
   const pool=mode==='focus'?words.filter(w=>w.bookId===$('#book').value&&(!$('#lesson').value||w.lesson==$('#lesson').value)):
    ['stage','boss'].includes(mode)?uniqWords(words.filter(w=>w.lv===world)):mode==='review'?review:uniqWords(words)
   const game=mode==='focus'?+$('#game').value:null
   $('#modal').close()
   return play({mode,pool,words,world,t:+v,game,p,daily})
 }
 gameAction(a,v,el)
})
window.addEventListener('hashchange',render)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('오프라인 저장을 사용할 수 없어요.'))
render().catch(()=>{root.innerHTML='<p class="center">단어를 불러오지 못했어요. 연결을 확인하고 다시 열어 주세요.</p>'})
