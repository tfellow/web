const icons={
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',close:'M6 6l12 12M6 18 18 6',
 undo:'M9 4 3 10l6 6M4 10h10q7 0 7 6t-7 5',redo:'M15 4l6 6-6 6m5-6H10q-7 0-7 6t7 5',
 add:'M12 5v14M5 12h14',minus:'M5 12h14',fit:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 more:'M5 12h.1m6.9 0h.1m6.9 0h.1',edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 child:'M4 4v8q0 4 4 4h12m-5-5 5 5-5 5',peer:'M4 6h16M4 17h16M15 12l5 5-5 5',
 face:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M8 9h.1m7.9 0h.1M8 15q4 5 8 0',
 color:'M12 2C6 2 2 7 2 12s4 10 10 10c4 0-1-7 5-7 8 0 6-13-5-13M7 10h.1M11 6h.1M16 8h.1',
 lamp:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
 export:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
 list:'M4 5h16M9 12h11M9 19h11M4 12h.2M4 19h.2',
 map:'M3 12h8l4-7h6m-10 7 4 7h6M5 10v4',people:'M3 21v-2a6 6 0 0 1 12 0v2M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M17 4q6 4 0 7m0 3q5 1 4 7',
 board:'M3 4h18v13H3zM12 17v4m-5 0h10',trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7',
 note:'M4 3h16v13l-5 5H4zM8 8h8M8 12h6m1 9v-5h5'
}
export function el(tag,cls='',text){
 const a=document.createElement(tag)
 if(cls)a.className=cls
 if(text!=null)a.textContent=text
 return a
}
export function btn(label,fn,icon='',cls='',show=!icon){
 const b=el('button','btn '+cls)
 b.type='button';b.title=label;b.setAttribute('aria-label',label)
 if(icon){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d',icons[icon]);svg.append(path);b.append(svg)
 }
 if(show)b.append(el('span','',label))
 b.onclick=fn
 return b
}
export function field(label,max,multi=false){
 const a=el(multi?'textarea':'input')
 a.placeholder=label;a.setAttribute('aria-label',label);a.maxLength=max
 // oncompositionstart 같은 속성은 브라우저에 없다: 꼭 addEventListener로 (Claude)
 a.addEventListener('compositionstart',()=>a.composing=true)
 a.addEventListener('compositionend',()=>{a.composing=false;a.afterIME?.()})
 a.addEventListener('keyup',ev=>{ // 사파리는 글자를 맺는 엔터만 보내고 끝난다: 한 번만 눌러도 되게 다시 보낸다
  if(ev.key!=='Enter'||!a.late||a.composing)return
  a.late=false
  a.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',shiftKey:ev.shiftKey,bubbles:true,cancelable:true}))
 })
 return a
}
// 한글을 맺는 중의 글쇠인가. 크롬은 맺은 뒤 엔터를 한 번 더 보내므로 그때 받는다
export function ime(a,ev){
 const busy=!!(a.composing||ev.isComposing||ev.keyCode===229)
 if(ev.key==='Enter')a.late=busy
 return busy
}
export function ui(e){
 const toast=el('div','ed-toast card')
 toast.setAttribute('role','status');toast.hidden=true;e.app.append(toast)
 let timer
 e.say=(message,action,fn)=>{
  clearTimeout(timer);toast.hidden=false;toast.replaceChildren(el('span','',message))
  if(action)toast.append(btn(action,()=>{toast.hidden=true;fn()},'','gold'))
  timer=setTimeout(()=>toast.hidden=true,action?6500:3200)
 }
 e.dismiss=()=>e.app.querySelectorAll('dialog').forEach(d=>d.close())
 e.dialog=(title,...items)=>{
  e.dismiss()
  const d=el('dialog','dlg ed-dlg'),top=el('div','dlg-top'),body=el('div','dlg-body')
  d.setAttribute('aria-label',title)
  top.append(el('h2','',title),btn('닫기',()=>d.close(),'close'))
  body.append(...items);d.append(top,body);e.app.append(d)
  d.onclose=()=>d.remove()
  d.onclick=ev=>{if(ev.target===d)d.close()}
  d.showModal()
  return body
 }
 e.menu=(title,list)=>e.dialog(title,...list.filter(Boolean).map(([label,fn])=>btn(label,()=>{e.dismiss();fn()},'','ed-option')))
 e.copy=async text=>{
  try{await navigator.clipboard.writeText(text);e.say('복사했어요.')}
  catch{const a=field('복사할 글',100000,true);a.value=text;e.dialog('글을 선택해서 복사해 주세요',a);a.select()}
 }
 e.error=err=>e.say(err.message||'다시 해 주세요.')
}
