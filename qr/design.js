import {render,esc,themes,dots,eyes,frames,logos,raster,symbol} from './art.js?v=1'
import {download,zip} from './store.js?v=1'
import {inspect} from './reader.js?v=1'
import {$,all,btn,field,tick,pick,onActions,modal,notice,imageOf} from './ui.js?v=1'

async function file(c,size){
 const art=render(c)
 if(size==='svg')return new Blob([art.svg],{type:'image/svg+xml'})
 const canvas=await raster(art,Number(size))
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('그림을 만들지 못했어요.'))))
}
export function saveImages(group){
 const d=modal('그림 저장',pick('size','파일 형식',{512:'PNG · 512px',1024:'PNG · 1024px',2048:'PNG · 2048px',svg:'SVG · 확대용'},1024)+
 '<div class="row end">'+btn('download',group.length===1?'저장':'ZIP으로 저장','save','primary')+'</div>')
 onActions(d,async(a,b)=>{
   if(a!=='download')return
   b.disabled=true
   try{
     const size=$('select',d).value,ext=size==='svg'?'.svg':'.png',files=[],used=new Set()
     for(const [i,c] of group.entries()){
       if(!d.open)return
       const stem=((c.p.no?c.p.no+'번 ':'')+(c.title||'MY QR')).replace(/[\\/:*?"<>|]/g,'_').slice(0,74)
       let name=stem+ext,j=2
       while(used.has(name.toLowerCase()))name=stem+' ('+(j++)+')'+ext
       used.add(name.toLowerCase())
       b.textContent=(i+1)+' / '+group.length
       files.push({name,blob:await file(c,size)})
     }
     if(files.length===1)download(files[0].blob,files[0].name)
     else download(await zip(files),'MY QR.zip')
     d.close()
   }finally{b.disabled=false}
 })
}
export async function copyImage(c){
 try{
   const item=new ClipboardItem({'image/png':file(c,1024)})
   await navigator.clipboard.write([item]);notice('QR 그림을 복사했어요.')
 }catch{notice('그림을 복사할 수 없어요. 저장을 눌러 주세요.')}
}
const presets=themes.map(s=>render({value:'MY QR',style:s,title:''}).svg)
export function design(c,cards,state,commit){
 let s={...c.style},generation=0,timer
 const d=modal('QR 꾸미기',`<div class="studio">
 <div class="preview"><div id="art"></div><div id="result" role="status"></div></div>
 <div class="controls">
 <h3>한 번에 고르는 모양</h3>
 <div class="presets">${themes.map(({name},i)=>btn('preset',presets[i]+'<span>'+name+'</span>','','',`data-i="${i}"`)).join('')}</div>
 <div id="custom"></div>
 ${tick('others','이 모양을 다른 QR에도 쓰기')}
 <div id="targets" hidden>${cards.filter(item=>item!==c).map(item=>tick(item.id,esc(item.title||'제목 없는 QR'),true)).join('')||'다른 QR이 아직 없어요.'}</div>
 ${tick('future','앞으로 이 모양으로 시작하기')}
 </div></div>
 <div class="dialog-foot row end">${btn('reset','처음 모양')}${btn('apply','적용하기','check','primary')}</div>`,'designer')
 function refresh(){
   const art=render(c,s),id=++generation
   $('#art',d).innerHTML=art.svg
   const box=$('#result',d)
   box.textContent='찍힘 검사 중이에요.'
   clearTimeout(timer)
   timer=setTimeout(async()=>{
     const [title,desc]=await inspect(art,s,c.value)
     if(id!==generation||!d.open)return
     const good=title==='잘 찍혀요'
     box.innerHTML=`<strong class="${good?'good':'caution'}">${title}</strong><small>${desc}</small>${good?'':btn('safe','안전하게 고치기','check','outline')}`
   },180)
   for(const b of all('.presets button',d))b.setAttribute('aria-pressed',+b.dataset.i===s.theme)
 }
 function controls(){
   $('#custom',d).innerHTML=`<div class="colors">${['QR 색','바탕색','눈 색'].map((name,i)=>field(['ink','bg','eye'][i],name,s[['ink','bg','eye'][i]],'type="color"')).join('')}</div>
    <div class="pair">${pick('dot','점 모양',dots,s.dot)}${pick('shape','눈 모양',eyes,s.shape)}${pick('frame','테두리',frames,s.frame)}${pick('logo','가운데 그림',logos,s.logo)}</div>
    ${s.logo===2?field('emoji','이모지',s.emoji,'maxlength="12"'):''}
    ${s.logo===4?field('image','이 기기에서 그림 고르기','','type="file" accept="image/jpeg,image/webp,image/png"'):''}
    ${s.frame?field('caption','테두리 문구',s.caption,'maxlength="26" list="phrases"')+'<datalist id="phrases">'+['찍어 보세요!','수업 시작','오늘의 미션','우리 반 소식'].map(t=>'<option value="'+t+'">').join('')+'</datalist>':''}
    ${tick('title','제목 넣기',s.title)}`
   refresh()
 }
 controls()
 d.oninput=async e=>{
   const target=e.target,k=target.name
   if(k==='others'){$('#targets',d).hidden=!target.checked;return}
   if(!target.closest('#custom'))return
   try{
     const old={...s}
     if(k==='image')s.image=(await imageOf(target.files[0],256)).toDataURL('image/webp',.85)
     else s[k]=target.type==='checkbox'?target.checked:target.tagName==='SELECT'?+target.value:target.value
     try{symbol(c.value,s)}catch(err){s=old;controls();throw err}
     if(['logo','frame'].includes(k)){
       controls()
       $('[name='+k+']',d).focus()
     }else refresh()
   }catch(err){notice(err.message)}
 }
 onActions(d,(a,b)=>{
   if(a==='preset'){
     s={...themes[+b.dataset.i],title:s.title,logo:s.logo,emoji:s.emoji,image:s.image}
     controls()
   }
   if(a==='reset'||a==='safe'){s=a==='safe'?{...themes[0],title:s.title}:{...c.style};controls()}
   if(a==='apply'){
     if(s.logo===4&&!s.image)throw Error('가운데 넣을 그림을 골라 주세요.')
     if(s.logo!==4)s.image=''
     const ids=$('[name=others]',d).checked?all('#targets input:checked',d).map(el=>el.name):[]
     const targets=cards.filter(item=>item===c||ids.includes(item.id))
     targets.forEach(item=>symbol(item.value,s))
     targets.forEach(item=>item.style={...s})
     if($('[name=future]',d).checked)state.style={...s}
     commit();d.close()
   }
 })
}
