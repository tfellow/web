export const $=s=>document.querySelector(s)
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const get=(k,d)=>JSON.parse(localStorage.getItem('wq_'+k)??'null')??d
export const set=(k,v)=>localStorage.setItem('wq_'+k,JSON.stringify(v))
export const root=$('#app')
// 단어장 이름 (Claude): 단어에 bookTitle 이 있으면 그것을, 없으면 id 를 보여 줘요
export const bookName=(words,id)=>words.find(w=>w.bookId===id)?.bookTitle||id
// 같은 단어·뜻이 여러 단어장에 있으면 한 번만 (고난도 ⊂ 고난도 P)
export const uniqWords=list=>{const seen=new Set();return list.filter(w=>{const k=w.word.toLowerCase()+'|'+w.ko;if(seen.has(k))return false;seen.add(k);return true})}
const paths={
 home:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',
 map:'M2 5l7-2 6 3 7-2v15l-7 2-6-3-7 2z M9 3v15M15 6v15',
 trophy:'M6 3h12v5q0 8-6 8T6 8zM6 5H2q0 8 6 8m10-8h4q0 8-6 8M12 16v5m-5 0h10',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 gear:'M9 5l1-3h4l1 3 2 1 3-.5 2 4-2 2v2l2 2-2 4-3-.5-2 1-1 2h-4l-1-2-2-1-3 .5-2-4 2-2v-2l-2-2 2-4 3 .5zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M6 6l12 12M6 18 18 6',
 tick:'M4 12l5 5 11-11',play:'M6 3v18l14-9z',
 redo:'M4 11a8 8 0 1 1 2 7M3 5v7h7',
 book:'M2 4q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2zM12 6v15',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 hint:'M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8zM10 21h4',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z',
 target:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 9-9m-4 1v3h3',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M9 15l2 2 4-4'
}
export const icon=(name,size=22)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${['star','bolt','play','heart'].includes(name)?'currentColor':'none'}"><path d="${paths[name]}"/></svg>`
export const btn=(action,html,cls='',attr='')=>`<button class="${cls}" data-do="${esc(action)}" ${attr}>${html}</button>`
export const round=(action,i,title)=>btn(action,icon(i),'round',`aria-label="${title}" title="${title}"`)
export const bar=(v,max)=>`<div class="bar"><i style="width:${Math.min(100,v*100/max)}%"></i></div>`
export const starRow=n=>`<span class="stars" aria-label="별 ${n}개">${[1,2,3].map(i=>`<i class="${i<=n?'lit':''}">${icon('star')}</i>`).join('')}</span>`
export const logo=`<a class="brand" href="#/"><img width="36" height="36" src="../assets/myeverse/logo.svg" alt="">MYeVerse</a>`
export const settings=get('settings',{mute:false,vibrate:true,light:false,rate:.9})
export function modal(title,html){
 const el=$('#modal')
 el.innerHTML=`<div class="row"><h2>${title}</h2>${round('close','close','닫기')}</div>${html}`
 el.showModal()
}
let timeout
export function toast(msg){
 const el=$('#notice')
 el.textContent=msg
 el.classList.add('show')
 clearTimeout(timeout)
 timeout=setTimeout(()=>el.classList.remove('show'),2200)
}
let ctx
export function tone(ok){
 if(settings.vibrate&&navigator.vibrate)navigator.vibrate(ok?24:[36,50,36])
 if(settings.mute||!window.AudioContext)return
 ctx??=new AudioContext()
 ctx.resume().catch(()=>{})
 ;(ok?[523,659,784]:[277,220]).forEach((freq,i)=>{
   const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+.09*i
   osc.frequency.value=freq
   gain.gain.setValueAtTime(.085,t)
   gain.gain.exponentialRampToValueAtTime(.001,t+.24)
   osc.connect(gain).connect(ctx.destination)
   osc.start(t);osc.stop(t+.25)
 })
}
export function speak(text,force=false){
 if(settings.mute&&!force)return
 if(!window.speechSynthesis)return toast('이 기기에서 영어 음성을 사용할 수 없어요.')
 speechSynthesis.cancel()
 const a=new SpeechSynthesisUtterance(text)
 a.lang='en-US';a.rate=+settings.rate
 a.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('영어 음성을 확인해 주세요.')}
 speechSynthesis.speak(a)
}
export function sentence(w,parts){
 return parts?esc(parts[0])+'<mark>'+esc(parts[1])+'</mark>'+esc(parts[2]):esc(w.ex)
}
export const modes={quick:'퀵 퀘스트',stage:'스테이지',focus:'집중 연습',challenge:'도전 모드',survival:'서바이벌',boss:'보스전',daily:'오늘의 도전',review:'복습 퀘스트',quiz:'오늘의 문제'}
export const fmt=n=>Number(n).toLocaleString('ko-KR')
export const scene=(type,letter='W')=>`<div class="scene ${type}" data-scene="${type}" aria-hidden="true"><div class="planet"><i></i></div><div class="tile a">${letter}</div><div class="tile b">Q</div><div class="tile c">A</div><span class="spark">✦</span><span class="spark two">✦</span></div>`
