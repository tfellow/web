export const $=s=>document.querySelector(s)
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const num=n=>n.toLocaleString('ko-KR')+(n>=10000?'+':'')
export const pct=n=>Math.round(n*100)+'%'
export const date=s=>new Date(s).toLocaleDateString('ko-KR')
export const duration=s=>Math.floor(s/60)+'분 '+s%60+'초'
export const bar=n=>'<span class="track"><i style="width:'+pct(n)+'"></i></span>'
export const example=x=>x.m||x.reviewExample?esc(x.m?.ex??x.reviewExample).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'):esc(x.c?.s.replace('____',x.w))
const paths={
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2',
 layers:'m2 8 10-5 10 5-10 5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 arrow:'M4 12h16m-7-7 7 7-7 7',
 audio:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 chart:'M4 20v-6m7 6V9m7 11V4',
 star:'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2Z',
 check:'M4 12l5 5L20 6', help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01'
}
export const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
let timer
export function toast(message){
  $('#status').textContent=message
  clearTimeout(timer)
  timer=setTimeout(()=>$('#status').textContent='',4000)
}
export function error(e){toast(e.message||'잠시 후 다시 시도해 주세요.')}
export function bind(sel,fn){
  const el=$(sel)
  if(el) el.onclick=async e=>{
    el.disabled=true
    try{await fn(e)}catch(e){error(e)}finally{el.disabled=false}
  }
}
export function show(html,cls=''){
  const app=$('#app')
  app.className=cls
  app.innerHTML=html
  app.focus({preventScroll:true})
  window.scrollTo(0,0)
}
