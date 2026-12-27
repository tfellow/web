export const $=s=>document.querySelector(s), main=$('main')
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
export const btn=(id,title,c='')=>`<button class="btn ${c}" data-do="${id}">${title}</button>`
export const options=(list,title='')=>(title?'<option value="">'+title+'</option>':'')+list.map(t=>`<option value="${esc(t.id??t)}">${esc(t.title??t)}</option>`).join('')
let timer
export function tell(msg,ms=3400){$('aside').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('aside').textContent='',ms)}
export const day=(ms=Date.now())=>new Date(ms+32400000).toISOString().slice(0,10)
export const prefix=document.documentElement.dataset.app
const fallback=new Map()
export const temporary=k=>fallback.has(k)
export function get(k,d){try{if(fallback.has(k))return JSON.parse(fallback.get(k))??d;return JSON.parse(localStorage.getItem(prefix+k))??d}catch{return d}}
export function put(k,v){try{if(v==null)localStorage.removeItem(prefix+k);else localStorage.setItem(prefix+k,JSON.stringify(v));fallback.delete(k)}catch{fallback.set(k,JSON.stringify(v??null));tell('기기에 저장할 수 없어요. 새로고침하면 기록이 사라질 수 있어요.')}}
export function illustration(){
 const tiles=['  W  ','  I  ','PRINT','  G  ']
 return `<svg class="press" viewBox="0 0 500 330" aria-hidden="true" fill="var(--cream)" stroke="var(--dark)" stroke-linejoin="round" stroke-linecap="round" stroke-width="4">
 <circle cx="284" cy="166" r="148" fill="var(--mint)" stroke="none"/>
 <path d="M50 102q0-23 24-22c3-47 70-48 75 0q29-6 31 22Z M369 248q4-24 26-20c5-39 56-39 60 0q25-4 26 20Z" stroke-width="2"/>
 <path d="M26 162h53m-31 18h64m282-84h68m-50 16h37M84 265h58" stroke="var(--mint)"/>
 <g transform="translate(265 40) rotate(12 90 115)">
 <rect x="6" y="8" width="186" height="231" fill="var(--dark)"/><rect width="186" height="231"/>
 <path d="M14 15h158M14 49h158M14 202h158m-158 10h90m9 0h59" stroke-width="3"/>
 <text x="93" y="40" font-family="Georgia,serif" font-size="24" text-anchor="middle" font-weight="bold" fill="var(--dark)" stroke="none">Daily Mini</text>
 ${tiles.map((line,y)=>[...line].map((c,x)=>c===' '?'':`<g transform="translate(${13+x*32} ${60+y*32})"><rect width="32" height="32" fill="${x===2&&y===2?'var(--sun)':'var(--cream)'}" stroke-width="2"/><text x="16" y="24" text-anchor="middle" font-size="23" font-weight="bold" fill="var(--dark)" stroke="none">${c}</text></g>`).join('')).join('')}</g>
 <g transform="rotate(-12 173 190)">
 <path d="M123 213l-75 3 37 21-19 14 84 3" fill="var(--dark)"/>
 <path d="M106 202c10-86 50-122 108-105 66 18 40 92 60 126-3 83-162 86-168-21Z" fill="var(--forest)"/>
 <path d="M144 248c-8-47 20-63 23-92s48-46 66-14q25-16 25 29l16 52c-2 57-89 75-130 25Z"/>
 <path d="M133 128q17-83 107-37l4 18-97 30Z" fill="var(--sun)"/>
 <path d="M149 130q135-54 127-26l-125 38Z" fill="var(--sun)"/>
 <circle cx="203" cy="159" r="7" fill="var(--dark)"/><circle cx="248" cy="155" r="5" fill="var(--dark)"/>
 <path d="M220 177l18-10 21 12-21 10Z" fill="var(--sun)"/>
 <path d="M185 175h12" stroke="var(--red)" stroke-width="7"/>
 <path d="M176 277l-9 18h-20m82-17-4 17h-19" stroke="var(--sun)" stroke-width="8"/>
 <g transform="rotate(-15 220 230)"><rect x="118" y="217" width="202" height="25" rx="5" fill="var(--sun)"/><path d="M320 217l41 13-41 12Z"/><path d="M346 226l15 4-15 4Z" fill="var(--dark)"/><path d="M150 230h161M140 218v23"/></g>
 <path d="M131 182q-34 23 4 66 41 14 50-16l-26-34" fill="var(--forest)"/>
 </g><path d="M270 12v30m-15-15h30M452 140v24m-12-12h24M71 285v20m-10-10h20" stroke="var(--sun)" stroke-width="6"/></svg>`
}
