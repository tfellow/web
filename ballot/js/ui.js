import {avatar,icon,palette,options} from './art.js'
export const local=document.body.dataset.local==='true',page=document.body.dataset.page
export const online=document.body.dataset.online==='true',schoolApp=!local&&!online
export const title=!schoolApp?'우리 반 투표소':'우리 반 선거',english=!schoolApp?'MY Ballot Box':'MY Class Vote'
export const main=document.querySelector('main'),$=s=>document.querySelector(s)
export const delay=ms=>new Promise(ok=>setTimeout(ok,matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(ms,100):ms))
export function el(tag,cls,...kids){
 const e=document.createElement(tag)
 if(cls)e.className=cls
 for(const k of kids.flat(Infinity))if(k!=null&&k!==false){
  if(k instanceof Node)e.append(k)
  else{const t=document.createTextNode('');t.textContent=String(k);e.append(t)}
 }
 return e
}
export const div=(cls,...kids)=>el('div',cls,...kids),row=(...kids)=>div('row',...kids),panel=(...kids)=>div('panel',...kids),h=(...kids)=>el('h2','',...kids),p=(...kids)=>el('p','',...kids),tag=t=>el('span','tag',t),bold=t=>el('strong','',t)
export const img=(f='kong',cls='cat')=>Object.assign(el('img',cls),{src:'assets/'+f+(f==='card'?'.jpg':'.webp'),alt:f==='card'?'투표함과 고양이 선관위원 콩이':'선관위원 콩이'})
export const link=(label,url,i)=>Object.assign(el('a','link',i&&icon(i),label),{href:url})
export function error(e,retry){
 $('.error')?.remove()
 const bar=div('error',el('span','',e.message||'다시 시도해 주세요.'),retry&&btn('다시 시도',()=>{bar.remove();return retry()}),btn('닫기',()=>bar.remove()))
 bar.setAttribute('role','alert');(document.querySelector('dialog[open]')||document.body).append(bar)
}
export function btn(label,fn,cls='',ic){
 const b=el('button',cls,ic&&icon(ic),label)
 b.type='button'
 b.onclick=async()=>{
  if(b.disabled)return
  b.disabled=true
  try{await fn(b)}catch(e){error(e,e.code==='offline'?()=>b.click():null)}
  finally{b.disabled=false}
 }
 return b
}
export const go=(label,fn,ic='arrow')=>btn(label,fn,'go',ic)
export const input=(placeholder='',value='',type='text')=>Object.assign(el('input'),{type,placeholder,value,autocomplete:'off'})
export const pin=(localPin=local)=>Object.assign(input(localPin?'숫자 4~6자리':'숫자 4자리','','password'),{inputMode:'numeric',maxLength:localPin?6:4,autocomplete:'new-password'})
export const field=(label,control)=>el('label','field',label,control)
export const checkbox=(label,checked=false)=>{
 const box=Object.assign(input('','','checkbox'),{checked})
 return Object.assign(el('label','check',box,label),{box})
}
export function select(items,value){
 const s=el('select')
 for(const [v,t] of Object.entries(items))s.add(new Option(t,v))
 if(value!=null)s.value=value
 return s
}
export const header=(...items)=>el('header','',row(Object.assign(el('img'),{src:(online?'../':'')+'../assets/myeverse/logo.svg',alt:'MYeVerse',width:36}),link(english,online?'../index.html':'index.html')),row(...items,link('사용법',online?'../guide.html#online':'guide.html','book')))
export function screen(cls,...items){
 document.body.className=cls
 main.replaceChildren(...items.filter(Boolean))
 main.focus({preventScroll:true});window.scrollTo(0,0)
}
export function modal(title,items,action,fn){
 const dialog=el('dialog')
 const close=()=>dialog.close()
 const submit=action&&go(action,async()=>{if(await fn()!==false)close()},'tick')
 dialog.append(row(h(title),btn('닫기',close,'plain')), ...items.filter(Boolean),...(submit?[submit]:[]))
 dialog.addEventListener('close',()=>dialog.remove())
 document.body.append(dialog);dialog.showModal()
 return dialog
}
export const confirmDo=(label,msg,fn)=>modal(label,[p(msg)],label,fn)
export function save(file,content,type='text/plain'){
 const url=URL.createObjectURL(new Blob([content],{type}))
 Object.assign(el('a'),{download:file,href:url}).click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}
export const name=(r,id)=>{
 const c=r.candidates.find(c=>c.id===id)
 return c?'기호 '+c.number+' · '+c.name:({yes:'찬성',no:'반대',abstain:'기권'})[id]||'무효'
}
export const office=r=>r.position.replace(/( 결선)+$/,'')
export function poster(c){
 const a=div('poster',div('portrait',avatar(c)),div('bio',tag('기호 '+c.number),el('h2','',c.name),c.slogan&&el('blockquote','',c.slogan),el('ol','',c.pledges.filter(Boolean).map(t=>el('li','',t)))))
 a.style.setProperty('--paper',palette[c.color%8]||palette[0]);return a
}
export function edit(c,submit){
 const copy=structuredClone(c)
 const slogan=Object.assign(input('나를 소개해요',c.slogan),{maxLength:30})
 const pledges=[0,1,2].map(i=>Object.assign(input('공약 '+(i+1),c.pledges[i]),{maxLength:60}))
 const preview=div('preview',avatar(copy)),tabs=row(),choices=row()
 function show(k){
  const opts=k==='color'?['카드 색',...palette]:options[k]
  for(const t of tabs.children)t.classList.toggle('active',t.textContent===opts[0])
  choices.replaceChildren(...opts.slice(1).map((label,i)=>{
   const x=structuredClone(copy)
   if(k==='color')x.color=i;else x.avatar[k]=i
   const b=btn([avatar(x),k==='color'?['벚꽃','보라','민트','버터','피치','하늘','체리','연두'][i]:label],()=>{
    Object.assign(copy,x);preview.replaceChildren(avatar(copy));show(k);choices.children[i].focus({preventScroll:true})
   },(k==='color'?copy.color:copy.avatar[k]||0)===i?'selected':'')
   return b
  }))
 }
 tabs.append(...Object.entries({...options,color:['카드 색']}).map(([k,[t]])=>btn(t,()=>show(k),'plain')))
 show('hair')
 const d=modal(c.name+' · 포토카드',[div('studio',preview,div('',tabs,choices)),field('한 줄 구호 · 30자',slogan),field('공약 · 각 60자',div('stack',pledges))],'카드 저장',()=>submit({...copy,slogan:slogan.value,pledges:pledges.map(x=>x.value.trim()).filter(Boolean)}))
 d.className='editor'
}
