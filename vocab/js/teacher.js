import * as api from './api.js'
import {$,esc,num,pct,bar,date,duration,example,toast,error,bind,show} from './ui.js'
import {stages,levels} from './score.js'
import {result} from './result.js'

const tabs=['결과','분포','문항','설정']
const studentNo=u=>String(u.grade)+String(u.classNo).padStart(2,'0')+String(u.studentNo).padStart(2,'0')
const classroom=u=>u.grade+'-'+u.classNo
const mean=rows=>Math.round(rows.reduce((t,r)=>t+r.size,0)/rows.length)
const uniq=xs=>[...new Set(xs)].sort((a,b)=>String(a).localeCompare(String(b),'ko',{numeric:true}))
const option=(val,text,sel)=>'<option value="'+esc(val)+'" '+(String(sel)===String(val)?'selected':'')+'>'+esc(text)+'</option>'
const empty='<p class="empty">조건에 맞는 기록이 없습니다.</p>'
const warning=r=>r.rapid>3?'주의 · '+r.rapid+'회':r.rapid+'회'
const columns={studentNo:'학번',name:'이름',finishedAt:'응시일',size:'어휘량',cefr:'CEFR',cur:'교육과정',secs:'소요 시간',rapid:'빠른 응답'}
const value=(r,key)=>key==='studentNo'?studentNo(r):key==='cur'?r.cur.mid:r[key]
function download(rows){
  const cells=v=>'"'+String(v).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"'
  const data=[['학번','이름','응시일','어휘량','하한','상한','CEFR','세부',...Object.values(stages),'소요 시간(초)','빠른 응답','모르겠어요'],
    ...rows.map(r=>[studentNo(r),r.name,new Date(r.finishedAt).toLocaleString('ko-KR'),r.size,r.sizeLo,r.sizeHi,r.cefr,r.cefrSub,...Object.keys(stages).map(k=>pct(r.cur[k])),r.secs,r.rapid,r.idk])]
  const url=URL.createObjectURL(new Blob(['\uFEFF'+data.map(row=>row.map(cells).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url
  link.download='MY Vocab Test.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function distribution(rows){
  if(!rows.length)return empty
  const group=fn=>uniq(rows.map(fn)).map(k=>[k,rows.filter(r=>fn(r)===k)])
  const graph=(label,f,text)=>'<div class="graph"><b>'+esc(label)+'</b>'+bar(f)+'<span>'+text+'</span></div>'
  const scores=(title,fn,suffix)=>'<section class="glass card"><h2>'+title+'</h2>'+group(fn).map(([k,rs])=>graph(k+suffix,mean(rs)/10000,num(mean(rs))+'단어 · '+rs.length+'건')).join('')+'</section>'
  return '<div class="graphs">'+scores('반별 평균 어휘량',classroom,'반')+scores('학년 평균 어휘량',r=>r.grade,'학년')+
    '<section class="glass card"><h2>CEFR 분포</h2>'+levels.map(l=>{
      const n=rows.filter(r=>r.cefr===l).length
      return graph(l,n/rows.length,n+'건 · '+pct(n/rows.length))
    }).join('')+'</section></div>'
}
export async function dashboard(){
  if(!(await api.getUser())?.isAdmin)return
  let tab=0,filters={},sort='finishedAt',dir=-1,rows=[],request=0
  let all=(await api.teacher.results({})).filter(u=>!u.isAdmin)
  async function render(){
    request++
    show(`<div class="spread"><h1>교사 대시보드</h1><a href="#/">처음으로</a></div>
      <div class="tabs">${tabs.map((label,i)=>'<button aria-pressed="'+(i===tab)+'" data-tab="'+i+'">'+label+'</button>').join('')}</div>
      <div id="panel"></div>`,'teacher')
    document.querySelectorAll('[data-tab]').forEach(btn=>btn.onclick=()=>{tab=+btn.dataset.tab;render().catch(error)})
    if(tab===2)return items()
    if(tab===3)return settings()
    const selector=(key,label)=>'<label>'+label+'<select name="'+key+'">'+option('','전체',filters[key])+uniq(all.map(r=>r[key])).map(v=>option(v,v+label,filters[key])).join('')+'</select></label>'
    $('#panel').innerHTML=`<form id="filters" class="tools">${selector('grade','학년')}${selector('classNo','반')}
      <label>시작일<input type="date" name="from" value="${filters.from||''}"></label>
      <label>종료일<input type="date" name="to" value="${filters.to||''}"></label>
      <button type="reset">초기화</button><span class="grow"></span>
      ${tab===0?'<button type="button" id="export">CSV 내보내기</button>':''}<button type="button" id="print">인쇄</button></form>
      <div id="report"></div>`
    $('#filters').onchange=()=>{filters=Object.fromEntries(new FormData($('#filters')));refresh().catch(error)}
    $('#filters').onreset=e=>{e.preventDefault();filters={};render().catch(error)}
    bind('#print',()=>window.print())
    bind('#export',()=>download(rows))
    await refresh()
  }
  async function refresh(){
    const id=++request
    const data=await api.teacher.results(filters)
    if(id!==request||!$('#report'))return
    rows=data.filter(r=>!r.isAdmin)
    draw()
  }
  function draw(){
    rows.sort((a,b)=>dir*String(value(a,sort)).localeCompare(String(value(b,sort)),'ko',{numeric:true}))
    const summary='<p class="summary">학생 '+new Set(rows.map(r=>r.email)).size+'명 · 응시 '+rows.length+'건'+(rows.length?' · 전체 응시 평균 '+num(mean(rows))+'단어':'')+'</p>'
    if(tab===1){$('#report').innerHTML=summary+distribution(rows);return}
    $('#report').innerHTML=summary+(rows.length?`<div class="sheet"><table><thead><tr>
      ${Object.entries(columns).map(([k,title])=>'<th><button data-sort="'+k+'">'+title+(k===sort?(dir===1?' ↑':' ↓'):'')+'</button></th>').join('')}
      <th>관리</th></tr></thead><tbody>${rows.map((r,i)=>`<tr data-row="${i}"><td>${studentNo(r)}</td><td><button>${esc(r.name)}</button></td><td>${date(r.finishedAt)}</td><td><b>${num(r.size)}</b></td><td>${r.cefr} · ${r.cefrSub}</td>
      <td><div class="mini">${Object.entries(stages).map(([k,title])=>'<span title="'+title+'">'+title[0]+' '+bar(r.cur[k])+pct(r.cur[k])+'</span>').join('')}</div></td>
      <td>${duration(r.secs)}</td><td class="${r.rapid>3?'warn':''}">${warning(r)}</td><td><button class="del" data-del="${i}" aria-label="${esc(r.name)} ${date(r.finishedAt)} 기록 지우기">지우기</button></td></tr>`).join('')}</tbody></table></div>
      <p class="note">교육과정 막대는 초등 권장, 중·고 공통, 고등 선택 순서입니다. 교육과정 정렬 기준은 중·고 공통입니다.</p>`:empty)
    document.querySelectorAll('[data-sort]').forEach(btn=>btn.onclick=()=>{
      dir=sort===btn.dataset.sort?-dir:1
      sort=btn.dataset.sort
      draw()
    })
    // 응시 기록 1건 지우기: 줄을 눌러 결과를 여는 동작과 겹치지 않게 stopPropagation
    document.querySelectorAll('[data-del]').forEach(btn=>btn.onclick=async e=>{
      e.stopPropagation()
      const r=rows[btn.dataset.del]
      if(!confirm(`${r.name}(${studentNo(r)}) 학생의 ${date(r.finishedAt)} 기록(${num(r.size)}단어)을 지울까요?\n지운 기록은 되돌릴 수 없어요. 가장 최근 기록이면 재응시 대기도 함께 풀려요.`))return
      btn.disabled=true
      try{
        await api.teacher.remove(r.id)
        all=all.filter(x=>x.id!==r.id)
        toast(r.name+' 학생의 기록을 지웠어요.')
        await refresh()
      }catch(err){btn.disabled=false;error(err)}
    })
    document.querySelectorAll('[data-row]').forEach(tr=>tr.onclick=async()=>{
      try{
        const r=rows[tr.dataset.row],bank=await api.loadBank()
        if(bank.words.some(x=>!x.m||!x.c)){
          const archive=await api.teacher.itemStats()
          const byId=new Map(archive.map(s=>[s.word?.id,s.word]))
          bank.words=bank.words.map(x=>byId.get(x.id)??x)
        }
        const y=scrollY
        result(r,bank,all.filter(x=>x.email===r.email),async()=>{await render();scrollTo(0,y)})
      }catch(e){error(e)}
    })
  }
  async function items(){
    const target=$('#panel'),[stats,s]=await Promise.all([api.teacher.itemStats(),api.getSettings()])
    const disabled=new Set(s.disabledItems)
    target.innerHTML=`<div class="tools"><label>단어 검색<input id="search" type="search" placeholder="영어 단어 또는 문항 ID"></label>
      <label>띠<select id="band">${option('','전체')}${Array.from({length:10},(_,i)=>option(i+1,i+1+'K')).join('')}</select></label>
      <label>상태<select id="state"><option value="">전체</option><option value="flag">검토 권장</option><option value="off">중지됨</option></select></label></div>
      <p class="summary">평균 능력치(θ) 기준값 −0.5 이상인 집단의 정답률이 낮으면 검토를 권합니다. 응답 10건 미만은 표본이 적습니다.</p>
      <div id="stats"></div>`
    function update(){
      const q=$('#search').value.toLowerCase().trim(),b=$('#band').value,f=$('#state').value
      const data=stats.filter(x=>(!q||x.id.includes(q)||x.word.w.includes(q))&&(!b||x.word.band===+b)&&(!f||(f==='off'?disabled.has(x.id):x.flag)))
      $('#stats').innerHTML=data.length?`<div class="sheet"><table><thead><tr>${['문항 · 눌러서 보기','유형','노출','정답률','모르겠어요','평균 θ','평균 시간','검토','출제'].map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
        <tbody>${data.map(x=>`<tr><td><button data-detail="${x.id}">${x.id} · ${x.word.w}</button></td><td>${x.type==='m'?'뜻':'빈칸'}</td><td>${x.n}</td>
          <td>${x.n?pct(x.rate):'—'}</td><td>${x.n?pct(x.idkRate):'—'}</td><td>${x.n?x.meanTheta.toFixed(2):'—'}</td><td>${x.n?(x.meanMs/1000).toFixed(1)+'초':'—'}</td>
          <td class="warn">${x.flag?'검토 권장'+(x.n<10?' · 소표본':''):''}</td><td><button data-off="${x.id}">${disabled.has(x.id)?'다시 켜기':'끄기'}</button></td></tr>`).join('')}</tbody></table></div>`:empty
    }
    target.querySelector('.tools').oninput=update
    target.onclick=async e=>{
      const btn=e.target.closest('button')
      if(!btn)return
      if(btn.dataset.detail){
        const x=stats.find(s=>s.id===btn.dataset.detail),t=x.word[x.type]
        const d=document.createElement('dialog')
        d.innerHTML='<form method="dialog"><h2>'+x.word.w+'</h2><p>'+(x.type==='m'?example(x.word):esc(t.s))+'</p><div>'+t.o.map(esc).join(' / ')+'</div><strong>정답 · '+esc(t.o[0])+'</strong><button>닫기</button></form>'
        document.body.append(d)
        d.onclose=()=>d.remove()
        d.showModal()
      }else if(btn.dataset.off){
        const id=btn.dataset.off
        btn.disabled=true
        try{
          const config=await api.getSettings()
          const next=new Set(config.disabledItems)
          if(next.has(id))next.delete(id);else next.add(id)
          await api.saveSettings({...config,disabledItems:[...next]})
          if(next.has(id))disabled.add(id);else disabled.delete(id)
          update()
          toast(id+(next.has(id)?' 출제를 중지했습니다.':' 출제를 재개했습니다.'))
        }catch(e){error(e);btn.disabled=false}
      }
    }
    update()
  }
  async function settings(){
    const el=$('#panel'),s=await api.getSettings()
    const people=[...new Map(all.map(r=>[r.email,r])).values()].sort((a,b)=>studentNo(a).localeCompare(studentNo(b)))
    el.innerHTML=`<div class="graphs"><section class="glass card config"><h2>응시 설정</h2>
      <label><input id="open" type="checkbox" ${s.open?'checked':''}>테스트 열기</label>
      <label>재응시 간격<select id="days">${[0,7,14,30,60,90,120,180].map((n,i)=>option(n,['제한 없음','1주','2주','1달','2달','3달','120일','6달'][i],s.retakeDays)).join('')}</select></label>
      <label><input id="external" type="checkbox" ${s.allowExternal?'checked':''}>학교 밖 계정 허용</label>
      <button id="save" class="primary">설정 저장</button></section>
      <section class="glass card config"><h2>재응시 허용</h2><p>선택한 학생 또는 반이 대기 기간 없이 한 번 더 응시할 수 있어요. 닫힌 시험은 먼저 열어 주세요.</p>
      <select aria-label="학생 또는 반" id="who"><option value="">학생 또는 반 선택</option>
      ${uniq(people.map(classroom)).map(v=>option(v,v+'반 전체')).join('')}
      ${people.map(r=>option(r.email,studentNo(r)+' '+r.name)).join('')}</select>
      <button class="primary" id="unlock">지금 재응시 허용</button></section></div>`
    bind('#save',async()=>{
      await api.saveSettings({...await api.getSettings(),open:$('#open').checked,allowExternal:$('#external').checked,retakeDays:+$('#days').value})
      toast('설정을 저장했습니다.')
    })
    bind('#unlock',async()=>{
      if(!$('#who').value)return toast('대상을 선택해 주세요.')
      await api.teacher.unlock($('#who').value)
      toast($('#who').selectedOptions[0].text+' 재응시를 허용했습니다.')
    })
  }
  await render()
}
