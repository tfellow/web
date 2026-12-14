import {$,esc,num,pct,bar,date,duration,example,icon,toast,show} from './ui.js'
import {stages,advice,atCeiling} from './score.js'
import {rapid} from './engine.js'

function growth(rows){
  if(rows.length<2)return ''
  const data=[...rows].sort((a,b)=>a.finishedAt.localeCompare(b.finishedAt))
  const high=Math.max(...data.map(r=>r.size),50)
  const points=data.map((r,i)=>[48+248*i/(data.length-1),94-64*r.size/high])
  const delta=data.at(-1).size-data.at(-2).size
  return `<section class="glass card"><h2>어휘량 변화</h2><p>최근 두 결과의 차이 <strong>${delta>0?'+':''}${delta.toLocaleString()}단어</strong></p>
    <svg class="growth" viewBox="0 0 344 128" role="img" aria-label="날짜별 어휘량 변화">
    <path d="M24 98H320M24 64H320M24 30H320" stroke="#ffffff24"/>
    <polyline points="${points.join(' ')}" stroke="#a8a2ff" stroke-width="3" fill="none"/>
    ${points.map(([x,y],i)=>`<g><title>${date(data[i].finishedAt)} · ${num(data[i].size)}단어</title><circle cx="${x}" cy="${y}" r="4" fill="#ffdf96"/>
    ${data.length<=5||!i||i===data.length-1?`<text x="${x}" y="${y-10}">${num(data[i].size)}</text><text x="${x}" y="119">${new Date(data[i].finishedAt).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}</text>`:''}</g>`).join('')}
    </svg></section>`
}
export function result(r,bank,history,back,name){
  const words=new Map(bank.words.map(x=>[x.id,x]))
  const word=a=>words.get(a.id.slice(0,-2))
  const missed=r.answers.filter(a=>!a.ok&&word(a))
  const range=Math.max(r.size-r.sizeLo,r.sizeHi-r.size)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const bandCount=k=>r.answers.filter(a=>word(a)?.band===k).length
  show(`<a class="back" id="back" href="#/">← ${back?'결과 목록':'처음으로'}</a>
    <section class="glass celebration">
      <div class="sparkles" aria-hidden="true">${Array.from({length:24},(_,i)=>'<i style="left:'+((i*37)%100)+'%;top:'+((i*17)%90)+'%;animation-delay:-'+(i%7)/3+'s">✦</i>').join('')}</div>
      <div class="medal">${icon('star')}</div><h1>${back?esc(r.name)+' 님의 결과':'끝까지 해냈어요!'}</h1>
      <p>나의 추정 어휘량</p>
      <div class="size">약 <b id="count">${num(r.size)}</b> 단어</div>
      <p>±${range.toLocaleString()}단어 · 예상 범위 ${num(r.sizeLo)}~${num(r.sizeHi)}</p>
      ${atCeiling(r)&&r.size<10000?'<p><strong>10,000+ 가능</strong> · 최고 난이도까지 모두 맞혀 실제 어휘량이 측정 범위를 넘을 수 있어요.</p>':''}
      <div class="tag">CEFR ${r.cefr} · ${r.cefrSub}</div>
      <p>${date(r.finishedAt)} · ${r.nItems}문항 · ${duration(r.secs)}</p>
    </section>
    ${r.rapid?'<p class="caution">너무 빠른 응답 '+r.rapid+'개는 추정에서 제외했어요. '+(r.rapid>3?'이번 결과는 참고용으로만 봐 주세요.':'')+'</p>':''}
    ${!back?'<div class="savecard"><label><input id="mask" type="checkbox" checked>이름 일부 가리기</label><button id="download">결과 카드 저장</button></div>':''}
    <section class="glass card"><h2>교육과정별 어휘</h2><p>${advice(r.cur)}</p>
      ${Object.entries(stages).map(([k,title])=>'<div class="meter"><span>'+title+'</span>'+bar(r.cur[k])+'<b>'+pct(r.cur[k])+'</b></div>').join('')}
      <small>기본 어휘 중 알고 있을 것으로 예상되는 비율이에요.</small>
    </section>
    <section class="glass card"><h2>빈도별 예상 정답률</h2><p>1K는 자주 쓰는 첫 1,000단어예요. 숫자가 커질수록 덜 자주 쓰는 단어예요.</p>
      ${r.bands.map((v,i)=>'<div class="meter bands"><b>'+(i+1)+'K</b>'+bar(v)+'<b>'+pct(v)+'</b><small>'+bandCount(i+1)+'문항</small></div>').join('')}
      <small>직접 풀지 않은 구간도 전체 응답을 바탕으로 추정해요.</small>
    </section>
    ${growth(history)}
    <section class="glass card"><h2>다시 볼 단어 · ${missed.length}개</h2>
      ${missed.length?'':'<p>모든 문제를 맞혔어요!</p>'}
      ${missed.map(a=>{
        const x=word(a)
        return '<div class="review"><div><b lang="en">'+x.w+'</b> '+esc(x.ko)+(a.idk?' <small>모르겠어요</small>':'')+'<p lang="en">'+example(x)+'</p></div><button data-word="'+x.w+'" aria-label="'+x.w+' 발음 듣기">'+icon('audio')+'</button></div>'
      }).join('')}
      <a class="primary" href="/web/wordquest/">MY Word Quest에서 연습하기 ${icon('arrow')}</a>
    </section>
    ${back?'<section class="glass card"><h2>문항별 응답</h2>'+r.answers.map((a,i)=>{
      const x=word(a),t=a.id.slice(-1)
      return '<div class="review"><div>'+ (i+1)+'. <b>'+esc(x?.w)+'</b> · '+(t==='m'?'뜻':'빈칸')+' · '+(a.ms/1000).toFixed(1)+'초 '+(rapid(a)?' · 추정 제외':'')+'<p>선택 '+(a.idk?'모르겠어요':esc(x?.[t]?.o[a.pick]??'중지된 문항'))+' / 정답 '+esc(t==='m'?x?.ko:x?.w)+'</p></div><strong>'+(a.ok?'정답':'오답')+'</strong></div>'
    }).join('')+'</section><button onclick="window.print()">인쇄</button>':''}
    <p class="note">어휘량과 CEFR 단계는 어휘 응답으로 추정한 참고 지표예요. 듣기·말하기 등 전체 영어 실력을 나타내지는 않아요.</p>`,'result')
  if(back)$('#back').onclick=e=>{e.preventDefault();back()}
  else $('#download').onclick=()=>saveCard(r,name,$('#mask').checked)
  document.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{
    if(!window.speechSynthesis)return toast('이 기기에서는 발음을 지원하지 않아요.')
    speechSynthesis.cancel()
    const speech=new SpeechSynthesisUtterance(b.dataset.word)
    speech.lang='en-US'
    speech.rate=.9
    speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('기기의 영어 음성 설정을 확인해 주세요.')}
    speechSynthesis.speak(speech)
  })
  if(!reduced){
    const node=$('#count'),start=performance.now()
    requestAnimationFrame(function step(now){
      const f=Math.max(0,Math.min(1,(now-start)/1100))
      node.textContent=num(Math.round(r.size*(1-(1-f)**3)))
      if(f<1&&node.isConnected)requestAnimationFrame(step)
    })
  }
}

function saveCard(r,name,mask){
  const canvas=document.createElement('canvas')
  canvas.width=1080
  canvas.height=1200
  const ctx=canvas.getContext('2d')
  const bg=ctx.createLinearGradient(0,0,1080,1200)
  bg.addColorStop(0,'#121a3a')
  bg.addColorStop(1,'#513681')
  ctx.fillStyle=bg
  ctx.fillRect(0,0,1080,1200)
  ctx.textAlign='center'
  function line(label,y,size,color='#f7f5ff'){
    ctx.fillStyle=color
    ctx.font='bold '+size+'px system-ui, sans-serif'
    ctx.fillText(label,540,y,940)
  }
  const gold='#ffdb92'
  line('MYeVerse',94,36)
  line('✦   MY Vocab Test   ✦',222,62,gold)
  const student=mask?Array.from(name||'').map((c,i)=>i===0&&name.length>1?c:'*').join(''):name
  line(student+' 님   ·   '+date(r.finishedAt),304,32)
  line(atCeiling(r)&&r.size<10000?'추정 어휘량 · 10,000+ 가능':'추정 어휘량',455,40)
  line(num(r.size)+' 단어',600,112,gold)
  line('예상 범위 '+num(r.sizeLo)+' ~ '+num(r.sizeHi)+' 단어',678,36)
  line('CEFR  '+r.cefr+' · '+r.cefrSub,790,56)
  Object.entries(stages).forEach(([key,label],i)=>line(label+'   '+pct(r.cur[key]),910+i*62,36))
  line(r.rapid?'빠른 응답 '+r.rapid+'개 제외 · 참고용 추정치':'어휘 응답만으로 추정한 참고 단계입니다.',1140,28)
  const link=document.createElement('a')
  link.href=canvas.toDataURL('image/png')
  link.download='MY Vocab Test.png'
  link.click()
}
