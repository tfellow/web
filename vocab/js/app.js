import * as api from './api.js'
import {pool,choose,estimate,finished,rapid,shuffled} from './engine.js'
import {score} from './score.js'
import {$,esc,num,date,bar,example,icon,toast,error,bind,show} from './ui.js'
import {result} from './result.js'

let generation=0,interval
const mock=document.documentElement.dataset.mock
function header(u,testing){
  $('header').innerHTML='<a class="brand" href="/web/myeverse/">MYeVerse</a><a class="appname" href="#/">MY Vocab Test</a>'+
    (mock?'<small class="test">TEST</small>':'')+'<nav>'+
    (testing?'<a href="#/">나중에 이어 풀기</a>':
    '<a href="guide.html">'+icon('book')+' 안내</a>'+
    (u?.isAdmin?'<a href="#/teacher">교사 화면</a>':'')+
    (mock&&u?'<button id="switch">계정 전환</button>':'')+
    (u?'<button id="out">로그아웃</button>':''))+'</nav>'
  bind('#out',async()=>{await api.signOut();home()})
  bind('#switch',login)
}
function home(){if(location.hash==='#/')route();else location.hash='#/'}
async function login(){
  await api.signIn()
  const u=await api.getUser()
  if(u?.isAdmin&&location.hash!=='#/teacher') location.hash='#/teacher'
  else route()
}
async function start(u){
  const admin=u?.isAdmin,student=u&&!admin
  const [allowed,progress,history]=student?await Promise.all([api.canStart(),api.loadProgress(),api.myResults()]):[{},null,[]]
  const can=!student||allowed.ok
  const action=!u?'로그인':admin?'교사 화면 열기':!can?'응시 대기 중':progress?'이어서 풀기':'테스트 시작'
  show(`<section class="glass start">
    <div class="cover">
      <img src="./css/book.svg" alt="">
      <h1 lang="en">MY Vocab Test</h1>
      <h2>어휘 레벨 테스트</h2>
      <div class="facts">${icon('time')} 약 12분 <span></span>${icon('layers')} 25~40문항</div>
    </div>
    <div class="intro">
      <span class="eyebrow">${icon('star')} 시작하기 전에</span>
      <h2>내가 아는 영어 단어는 <br>얼마나 될까요?</h2>
      <p>답에 따라 다음 문제의 난이도가 달라져요. 끝나면 예상 어휘량과 복습할 단어를 볼 수 있어요.</p>
      <ol>
        <li>뜻이나 빈칸에 맞는 답 하나를 고르세요.</li>
        <li>답을 누르면 바로 다음 문제로 넘어가요.</li>
        <li>모르면 찍지 말고 <strong>‘잘 모르겠어요’</strong>를 눌러 주세요.</li>
      </ol>
      ${student?'<div class="account">'+esc(u.name)+' 님 · '+(progress?'지난번에 '+progress.answers.length+'문항을 풀었어요.':can?'준비되면 시작하세요.':allowed.nextAt?new Date(allowed.nextAt).toLocaleString('ko-KR')+'부터 응시할 수 있어요.':'지금은 시험이 닫혀 있어요.')+'</div>':''}
      <button class="primary" id="begin" ${can?'':'disabled'}>${action} ${icon('arrow')}</button>
    </div>
  </section>${history.length?'<section class="past"><h2>'+icon('chart')+' 지난 결과</h2>'+history.map(r=>'<a href="#/result/'+encodeURIComponent(r.id)+'">'+date(r.finishedAt)+'<b>'+num(r.size)+'단어</b>'+r.cefr+icon('arrow')+'</a>').join('')+'</section>':''}`,'home')
  bind('#begin',u?()=>location.hash=admin?'#/teacher':'#/test':login)
}
async function test(u,g){
  if(u.isAdmin||!(await api.canStart()).ok)return home()
  const bank=await api.loadBank(),items=pool(bank)
  const p=await api.loadProgress()??{id:crypto.randomUUID?.()??Date.now().toString(36),startedAt:new Date().toISOString(),grade:u.grade,answers:[],progress:0}
  const answers=p.answers
  let busy=false,startTime
  const save=()=>api.saveProgress(structuredClone(p))
  async function next(){
    if(g!==generation)return
    busy=true
    const n=answers.length,{theta,se}=estimate(answers,p.grade)
    if(finished(n,se)){
      clearInterval(interval)
      document.onkeydown=null
      show('<section class="glass finish">'+icon('star')+'<h2>나의 어휘 지도를 그리고 있어요</h2></section>')
      const r=score(p,bank)
      await Promise.all([api.saveResult(r),new Promise(resolve=>setTimeout(resolve,950))])
      if(g===generation)location.hash='#/result/'+encodeURIComponent(r.id)
      return
    }
    let item=items.find(x=>x.id===p.current)
    if(!item){
      item=choose(items,answers,theta)
      if(!item)throw Error('사용할 수 있는 문항이 부족합니다. 선생님께 알려 주세요.')
      p.current=item.id
      p.order=shuffled()
      p.elapsed=0
    }
    p.progress=Math.max(p.progress,Math.min(97,Math.round(100*n/Math.max(n+1,Math.min(40,Math.max(25,n*(se/.30)**2))))))
    await save()
    if(g!==generation)return
    const x=item.word,m=item.type==='m',opts=x[item.type].o
    show(`<div class="spread"><b>문제 ${String(n+1).padStart(2,'0')}</b><span>약 ${p.progress}% 진행</span></div>${bar(p.progress/100)}
    <section class="glass question">
      <h2>${m?'단어의 뜻을 고르세요.':'빈칸에 알맞은 단어를 고르세요.'}</h2>
      <div lang="en" class="prompt">${m?'<h1>'+x.w+'</h1><p>'+example(x)+'</p>':'<p class="gap">'+esc(x.c.s).replace('____','<span aria-label="빈칸">____</span>')+'</p>'}</div>
      <div class="answers">${p.order.map((v,i)=>'<button data-choice="'+v+'"><span>'+(i+1)+'</span>'+esc(opts[v])+'</button>').join('')}</div>
      <button class="unknown" data-choice="-1">${icon('help')} 잘 모르겠어요 <kbd>0</kbd></button>
    </section>${answers.filter(rapid).length>3?'<p class="caution">천천히 읽어 주세요. 너무 빠른 답은 점수에 반영되지 않아요.</p>':''}`,'exam')
    startTime=performance.now()
    busy=false
    async function respond(pick){
      if(busy||g!==generation)return
      busy=true
      const ms=Math.round(performance.now()-startTime+p.elapsed)
      answers.push({id:item.id,pick,ok:pick===0,idk:pick===-1,ms})
      p.current=null
      try{
        if(finished(answers.length,estimate(answers,p.grade).se))await save()
        await next()
      }catch(e){failure(e)}
    }
    document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>respond(Number(b.dataset.choice)))
    document.onkeydown=e=>{
      if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[0-4]$/.test(e.key)){
        e.preventDefault()
        respond(e.key==='0'?-1:p.order[Number(e.key)-1])
      }
    }
  }
  interval=setInterval(()=>{
    if(!busy){
      const now=performance.now()
      p.elapsed+=now-startTime
      startTime=now
      save().catch(error)
    }
  },30000)
  await next()
}
function failure(e){
  clearInterval(interval)
  document.onkeydown=null
  show('<section class="glass card"><h2>잠시 확인해 주세요</h2><p>'+esc(e.message)+'</p><button id="retry">다시 시도</button> <a href="#/">처음으로</a></section>')
  bind('#retry',route)
}
async function route(){
  const g=++generation
  clearInterval(interval)
  document.onkeydown=null
  window.speechSynthesis?.cancel()
  try{
    const u=await api.getUser()
    const [,path,id]=location.hash.split('/')
    header(u,u&&path==='test')
    if(path==='teacher'&&u?.isAdmin){
      const {dashboard}=await import('./teacher.js')
      return await dashboard()
    }
    if(!u||!['test','result'].includes(path))return await start(u)
    if(path==='test')return await test(u,g)
    const history=await api.myResults(),r=history.find(x=>x.id===decodeURIComponent(id))
    if(!r)return home()
    result(r,await api.loadBank(),history,null,u.name)
  }catch(e){failure(e)}
}
window.addEventListener('hashchange',route)
route()
