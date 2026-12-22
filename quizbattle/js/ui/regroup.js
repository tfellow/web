// 라이브러리의 "합치기·나누기" 창: 세트를 하나 고르면 나누기, 둘 이상 고르면 합치기
import * as api from '../api.js'
import {shuffle} from '../data.js'
import {bySize,byCount,split,merge,partTitle} from '../regroup.js'
import {$,$$,button as b,on,esc,pop,toast} from './shared.js'
export function regroup(list,refresh,first){
 const pick=first?[first]:[]
 const d=pop(`<h2>세트 합치기 · 나누기</h2><p>하나를 고르면 <b>나누기</b>, 둘 이상 고르면 <b>합치기</b>예요. 고른 순서대로 합쳐요.</p>
 <div class="regroup"><div class="pickSets">${list.map((s,i)=>`<label class="row"><input type="checkbox" data-set="${i}" ${s===first?'checked':''}> <span class="grow">${esc(s.title)}</span><em></em><small>${s.questionCount}문항</small></label>`).join('')}</div>
 <div class="stack" id="plan"></div></div>`,'wide')
 const boxes=[...d.querySelectorAll('[data-set]')]
 boxes.forEach((el,i)=>el.onchange=()=>{
   if(el.checked)pick.push(list[i]);else pick.splice(pick.indexOf(list[i]),1)
   plan()
 })
 const shared=`<label class="row"><input type="checkbox" id="mixUp"> 문제 순서 섞기</label><label class="row"><input type="checkbox" id="dropOld"> 원래 세트 지우기</label>`
 function plan(){
   boxes.forEach((el,i)=>el.closest('label').querySelector('em').textContent=pick.length>1&&el.checked?pick.indexOf(list[i])+1:'')
   if(!pick.length)$('#plan').innerHTML='<p>왼쪽에서 세트를 골라 주세요.</p>'
   else if(pick.length===1)splitPlan(pick[0])
   else mergePlan()
 }
 function mergePlan(){
   const old=$('#mergeTitle')
   const title=old?.dataset.typed?old.value:pick[0].title+' 외 '+(pick.length-1)+'세트'
   const keep=['unique','mixUp','dropOld'].map(id=>$('#'+id)?.checked)
   $('#plan').innerHTML=`<h3>${pick.length}세트 → 1세트 · 모두 ${pick.reduce((n,s)=>n+s.questionCount,0)}문항</h3>
   <label>새 세트 제목<input id="mergeTitle" maxlength="80" value="${esc(title)}"></label>
   <label class="row"><input type="checkbox" id="unique" ${keep[0]===false?'':'checked'}> 똑같은 문제는 한 번만 넣기</label>${shared}${b('run','합치기','primary big')}`
   if(old?.dataset.typed)$('#mergeTitle').dataset.typed=1
   $('#mixUp').checked=!!keep[1];$('#dropOld').checked=!!keep[2]
   on('#mergeTitle',e=>e.target.dataset.typed=1,'input')
   on('#run',()=>work(async()=>{
     const name=$('#mergeTitle').value.trim()
     if(!name)throw Error('새 세트 제목을 적어 주세요.')
     const sets=await load(pick)
     const {questions,skipped}=merge(sets.map(s=>s.questions),$('#unique').checked)
     return {made:[{...info(sets[0]),title:name,questions:$('#mixUp').checked?shuffle(questions):questions}],
       done:questions.length+'문항짜리 세트로 합쳤어요.'+(skipped?' 똑같은 문제 '+skipped+'개는 뺐어요.':'')}
   }))
 }
 function splitPlan(s){
   const n=s.questionCount
   if(n<2)return $('#plan').innerHTML='<p>문항이 2개 이상이어야 나눌 수 있어요.</p>'
   $('#plan').innerHTML=`<h3>1세트 (${n}문항) 나누기</h3>
   <label class="row"><input type="radio" name="how" value="size" checked> 한 세트에 <input id="size" class="secs" type="number" inputmode="numeric" min="1" max="${n-1}" value="${n>5?5:Math.ceil(n/2)}"> 문항씩</label>
   <label class="row"><input type="radio" name="how" value="count"> 골고루 <input id="count" class="secs" type="number" inputmode="numeric" min="2" max="${n}" value="2"> 세트로</label>
   <p id="preview" class="card" role="status"></p>${shared}${b('run','나누기','primary big')}`
   const sizes=()=>{
     const size=$('[name=how]:checked').value==='size',v=+$(size?'#size':'#count').value
     if(!Number.isInteger(v)||(size?v<1||v>=n:v<2||v>n))return null
     return size?bySize(n,v):byCount(n,v)
   }
   const show=()=>{
     const a=sizes()
     $('#preview').innerHTML=a?`<b>${a.length}세트</b> · ${a.join(' · ')}문항<br>${esc(partTitle(s.title,0))} ~ ${esc(partTitle(s.title,a.length-1))}`:'숫자를 확인해 주세요.'
     $('#run').disabled=!a
   }
   $$('[name=how]').forEach(el=>el.onchange=show)
   for(const [id,how] of [['size','size'],['count','count']])on('#'+id,()=>{$('[name=how][value='+how+']').checked=true;show()},'input')
   show()
   on('#run',()=>work(async()=>{
     const a=sizes(),[set]=await load([s])
     if(!a||set.questions.length!==n)throw Error('세트가 바뀌었어요. 창을 닫고 다시 해 주세요.')
     const parts=split($('#mixUp').checked?shuffle(set.questions):set.questions,a)
     return {made:parts.map((questions,i)=>({...info(set),title:partTitle(s.title,i),questions})),done:a.length+'세트로 나눴어요.'}
   }))
 }
 const info=s=>({categoryId:s.categoryId??null,color:s.color,description:s.description||''})
 async function load(sets){
   const full=await Promise.all(sets.map(s=>api.getSet(s.id)))
   if(full.some(s=>!s))throw Error('지워진 세트가 있어요. 화면을 새로고침해 주세요.')
   return full
 }
 // 새 세트를 모두 저장한 다음에만 원래 세트를 지워요. 저장하다 실패하면 만들던 세트를 치워요.
 async function work(build){
   const drop=$('#dropOld').checked,old=pick.slice()
   if(drop&&!confirm('원래 세트 '+old.length+'개를 지울까요? 지운 세트는 되돌릴 수 없어요. 보고서는 그대로 남아요.'))return
   const el=$('#run'),label=el.textContent,saved=[]
   el.disabled=true;el.textContent='저장하는 중…';boxes.forEach(x=>x.disabled=true)
   try{
     const {made,done}=await build()
     for(const s of made.reverse())saved.push(await api.saveSet(s))   // 뒤에서부터 저장하면 (1)이 목록 맨 앞에 와요
     let note=''
     if(drop){
       try{
         const used=new Set((await api.homework.list()).map(h=>h.setId)),free=old.filter(s=>!used.has(s.id))
         for(const s of free)await api.deleteSet(s.id)
         if(free.length<old.length)note=' 과제에 쓰는 세트 '+(old.length-free.length)+'개는 남겨 뒀어요.'
       }catch(e){console.warn(e);note=' 원래 세트는 다 지우지 못했어요.'}
     }
     d.close();await refresh();toast(done+note)
   }catch(e){
     console.warn(e)
     await Promise.allSettled(saved.map(s=>api.deleteSet(s.id)))
     el.disabled=false;el.textContent=label;boxes.forEach(x=>x.disabled=false)
     toast(e.message||'저장하지 못했어요. 다시 눌러 주세요.')
   }
 }
 plan()
}
