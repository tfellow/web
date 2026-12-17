import {encode} from './qr-engine.js?v=1'
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
export const dots=['네모','둥근 네모','동그라미','이어진 물방울']
export const eyes=['네모','둥근 네모','꽃잎']
export const frames=['없음','얇은 틀','말풍선','이름표','포스터']
export const logos=['없음','MYeVerse','이모지','첫 글자','그림 올리기']
export const themes=[
 ['기본 검정','#101018','#101018','#ffffff',0,0,0,''],
 ['칠판','#164c40','#103b34','#f8fff9',1,0,4,'오늘의 수업'],
 ['벚꽃','#752444','#aa345f','#fff6fa',2,2,2,'찍어 보세요!'],
 ['바다','#103e79','#006789','#f1fcff',3,1,4,'함께 떠나요'],
 ['숲','#163c33','#246641','#f7fff3',1,2,3,'함께 자라요'],
 ['보라','#35216f','#5644cb','#fcfaff',3,1,2,'여기를 찰칵!'],
 ['노을','#712a34','#af4125','#fff9ed',2,1,4,'오늘의 기록'],
 ['크라프트','#422e23','#69412d','#fff6e4',1,0,3,'열어 보세요'],
 ['공책','#172d58','#285198','#f9fcff',0,1,1,'수업 노트'],
 ['시험지','#121b2a','#24334b','#ffffff',0,0,1,'문제를 풀어 봐요']
].map(([name,ink,eye,bg,dot,shape,frame,caption],theme)=>({name,theme,ink,eye,bg,dot,shape,frame,caption,title:false,logo:0,emoji:'🌱',image:''}))
const logoData='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA4MCA4MCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJNWWVWZXJzZSI+CiAgPHJlY3Qgd2lkdGg9IjgwIiBoZWlnaHQ9IjgwIiByeD0iMjMiIGZpbGw9IiM1NjQ0Y2IiLz4KICA8ZyB0cmFuc2Zvcm09InJvdGF0ZSgtMTggNDAgNDIpIj4KICAgIDxwYXRoIGQ9Ik00IDQyIEEzNiAxMSAwIDAgMSA3NiA0MiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZDhkMGZmIiBzdHJva2Utd2lkdGg9IjIuNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBvcGFjaXR5PSIuNzUiLz4KICA8L2c+CiAgPGNpcmNsZSBjeD0iNDAiIGN5PSI0MiIgcj0iMjEiIGZpbGw9IiM3YjZhZTYiIHN0cm9rZT0iI2Q4ZDBmZiIgc3Ryb2tlLXdpZHRoPSIxLjYiLz4KICA8cGF0aCBkPSJNMjggNDkuNSBWMzQuNSBMMzMgNDIgTDM4IDM0LjUgVjQ5LjUgTTQyIDM0LjUgTDQ3IDQyIEw1MiAzNC41IE00NyA0MiBWNDkuNSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjQuNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+CiAgPGcgdHJhbnNmb3JtPSJyb3RhdGUoLTE4IDQwIDQyKSI+CiAgICA8cGF0aCBkPSJNNCA0MiBBMzYgMTEgMCAwIDAgNzYgNDIiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDwvZz4KICA8Y2lyY2xlIGN4PSIxOS43IiBjeT0iNTcuMiIgcj0iNi4zIiBmaWxsPSIjYzJlYzkxIi8+CiAgPHBhdGggZD0iTS05NyA0NlEtNjAgMzAgLTI2IDkuNVE4IC0xMSAzNCAtMzVRNzMgLTcyIDk4IC0xMjAuNVExMjMgLTE2OSAxMjMgLTIyNVExMjMgLTI0MiAxMTkgLTI0OFExMTUgLTI1NCAxMDcgLTI1NFE4NiAtMjU0IDYxIC0yMzEuNVEzNiAtMjA5IDEyIC0xNzEuNVEtMTIgLTEzNCAtMzEuNSAtODYuNVEtNTEgLTM5IC02MyAxMS41US03NSA2MiAtNzUgMTEwUS03NSAxNjcgLTUyLjUgMTg3US0zMCAyMDcgNiAyMDdRMjkgMjA3IDY5IDE5MC41UTEwOSAxNzQgMTQ4IDEzMUwxNjQgMTM5UTE0MyAxNzIgMTA4IDIwM1E3MyAyMzQgMjYgMjUzLjVRLTIxIDI3MyAtNzggMjczUS0xMjQgMjczIC0xNjEuNSAyNTdRLTE5OSAyNDEgLTIyMSAyMDkuNVEtMjQzIDE3OCAtMjQzIDEzMlEtMjQzIDc2IC0yMjUgMTlRLTIwNyAtMzggLTE3NCAtOTAuNVEtMTQxIC0xNDMgLTk0LjUgLTE4NFEtNDggLTIyNSA4IC0yNDlRNjQgLTI3MyAxMjkgLTI3M1ExNzcgLTI3MyAyMTAgLTI1Mi41UTI0MyAtMjMyIDI0MyAtMTg5UTI0MyAtMTUxIDIyMiAtMTE3LjVRMjAxIC04NCAxNjUuNSAtNTZRMTMwIC0yOCA4NS41IC02UTQxIDE2IC02IDMyUS01MyA0OCAtOTggNTdMLTk3IDQ2WiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTkuNiA1Ny4zKSBzY2FsZSguMDEwOCkiIGZpbGw9IiMzYjJmOWUiLz4KICA8cGF0aCBkPSJNNjMgOCBMNjQuNiAxMy40IEw3MCAxNSBMNjQuNiAxNi42IEw2MyAyMiBMNjEuNCAxNi42IEw1NiAxNSBMNjEuNCAxMy40IFoiIGZpbGw9IiNmZmYiLz4KPC9zdmc+Cg=='
const cache=new Map()
export function symbol(value,style){
 const key=(style.logo?'H':'M')+value
 if(!cache.has(key)){
   if(cache.size>80)cache.delete(cache.keys().next().value)
   cache.set(key,encode(value,{level:style.logo?'H':'M'}))
 }
 return cache.get(key)
}
export function resetCache(){cache.clear()}
function badgeSpot(n,centers){
 // Fit both the white backing and the artwork between alignment patterns.
 for(let w=Math.floor(n*.18);w>=3;w--){
   const a=(n-w)/2
   for(let d=0;d<=n*.18;d+=.5){
     for(const [x,y] of [[a,a+d],[a,a-d],[a+d,a],[a-d,a]]){
       if(x<9||y<9||x+w>n-8||y+w>n-8)continue
       if(!centers.some(i=>i+3>x&&i-2<x+w&&centers.some(j=>j+3>y&&j-2<y+w)))return {x,y,w}
     }
   }
 }
}
function badge(n,centers,s,title){
 const spot=badgeSpot(n,centers)
 if(!spot||!s.logo||s.logo===4&&!s.image)return ''
 const {x,y,w}=spot
 let content
 if(s.logo===1||s.logo===4){
   content='<image x="6" y="6" width="88" height="88" href="'+(s.logo===1?logoData:esc(s.image))+'"/>'
 }else content='<text x="50" y="76" text-anchor="middle" font-size="72" font-weight="900" fill="'+s.eye+'">'+esc(s.logo===2?[...s.emoji].slice(0,4).join(''):[...title.trim()][0]||'Q')+'</text>'
 return `<g transform="translate(${x} ${y}) scale(${w/100})"><rect width="100" height="100" rx="20" fill="#fff"/>${content}</g>`
}
function finder(x,y,s){
 let out=''
 for(const k of [0,1,2]){
   const w=7-2*k,r=s.shape===1?[1.7,1,.7][k]:s.shape===2?[2.6,1.75,1][k]:0
   const fill=k===1?s.bg:s.eye
   out+=s.shape===2?`<path transform="translate(${x+k} ${y+k})" fill="${fill}" d="M0 0H${w-r}q${r} 0 ${r} ${r}V${w}H${r}Q0 ${w} 0 ${w-r}Z"/>`:
    `<rect x="${x+k}" y="${y+k}" width="${w}" height="${w}" rx="${r}" fill="${fill}"/>`
 }
 return out
}
function modules({matrix:m,centers},s,title){
 const n=m.length
 let path='',fixed=''
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   if(!m[y][x]||(x<7&&y<7)||(x>=n-7&&y<7)||(y>=n-7&&x<7))continue
   const p='M'+x+' '+y
   if(x===6||y===6||centers.some(i=>Math.abs(i-x)<3)&&centers.some(j=>Math.abs(j-y)<3)){
     fixed+=p+'h1v1h-1z'
   }else if(!s.dot)path+=p+'h1v1h-1z'
   else if(s.dot===2)path+=p+'m0 .5a.5 .5 0 1 0 1 0a.5 .5 0 1 0-1 0z'
   else if(s.dot===1)path+=p+'m.24 0h.52q.24 0 .24 .24v.52q0 .24-.24 .24h-.52Q'+x+' '+(y+1)+' '+x+' '+(y+.76)+'v-.52q0-.24 .24-.24z'
   else{
     const up=m[y-1]?.[x],dn=m[y+1]?.[x],l=m[y][x-1],r=m[y][x+1]
     path+=p+'m.5 0'+(up||r?'h.5v.5':'q.5 0 .5 .5')+(r||dn?'v.5h-.5':'q0 .5-.5 .5')+(dn||l?'h-.5v-.5':'q-.5 0-.5-.5')+(l||up?'v-.5h.5':'q0-.5 .5-.5')+'z'
   }
 }
 return `<rect width="${n}" height="${n}" fill="${s.bg}"/><g fill="${s.ink}"><path d="${fixed}" shape-rendering="crispEdges"/><path d="${path}" ${!s.dot?'shape-rendering="crispEdges"':''}/></g>`+
 finder(0,0,s)+finder(n-7,0,s)+finder(0,n-7,s)+badge(n,centers,s,title)
}
const accents=['#ececf3','#ffdc79','#ffc4d6','#8fe9ff','#baeb9c','#d8d0ff','#ffca84','#e6c393','#b1d5fe','#e3e6ee']
function ornament(i,x,y){
 let path=[
  '<circle r="14"/>',
  '<path d="M-40 26L18-32L32-18L-26 40ZM-35-29h25v6h-25zm50 52h26v7H15z"/>',
  Array.from({length:5},(_,j)=>'<ellipse cy="-23" rx="17" ry="24" transform="rotate('+72*j+')"/>').join('')+'<circle r="10" fill="#fff4bb"/>',
  '<path d="M-58-10q16-20 36 0t36 0t36 0m-108 24q16-20 36 0t36 0t36 0" stroke="currentColor" stroke-width="10" fill="none"/>',
  '<path d="M0-46L-31 0H-18L-42 32H-5V45H6V32H42L18 0H31Z"/>',
  '<path d="M0-50Q5-6 44 0Q6 6 0 50Q-6 6-44 0Q-6-6 0-50M36-45l5 10 10 5-10 4-5 11-4-11-10-4 10-5z"/>',
  '<path d="M-40 8a40 40 0 0 1 80 0ZM-44 16h88v7h-88ZM-30 31h60v6h-60Z"/>',
  '<path d="M-33-26h66v52h-66z" transform="rotate(-12)" stroke="currentColor" stroke-width="7" stroke-dasharray="7 5" fill="none"/>',
  '<path d="M-32-22h64M-32 0h64M-32 22h64" stroke="currentColor" stroke-width="8"/>',
  '<path d="M-35-4l24 27 48-55" stroke="currentColor" stroke-width="11" fill="none"/>'
 ][i]
 return `<g transform="translate(${x} ${y})" color="${accents[i]}" fill="${accents[i]}">${path}</g>`
}
function label(text,y,color,max=70,width=780){
 const chars=[...text],trimmed=chars.length>26?chars.slice(0,25).join('')+'…':text
 const units=[...trimmed].reduce((a,c)=>a+(/[\x00-\x7f]/.test(c)?.68:1),0)
 return `<text x="500" y="${y}" text-anchor="middle" font-family="sans-serif" font-size="${Math.min(max,width/units)}" font-weight="bold" fill="${color}">${esc(trimmed)}</text>`
}
export function render(card,s=card.style){
 const qr=symbol(card.value,s),n=qr.matrix.length,f=s.frame
 const pad=f?38:0,size=1000-pad*2,top=s.title&&card.title?124:0
 const tail=f&&s.caption?168:0,h=1000+top+tail,unit=size/(n+8)
 const x=pad+4*unit,y=top+x
 let frame='',col=s.eye,light=contrast(col,'#ffffff')>3?'white':'#181627'
 if(f){
   frame=`<rect width="1000" height="${h}" rx="${f===1?16:60}" fill="${f===4?col:'#fff'}"/>`
   if(f!==4)frame+=`<rect x="9" y="9" width="982" height="${h-18}" rx="${f===1?14:52}" fill="none" stroke="${col}" stroke-width="14" ${s.theme===7?'stroke-dasharray="18 9"':''}/>`
   if(s.theme===8)for(let i=0;i<12;i++)frame+=`<rect x="6" y="${65+i*76+top}" width="30" height="12" rx="5" fill="${col}"/>`
   if(tail){
     const t=top+1000
     if(f===2)frame+=`<path fill="${col}" d="M40 ${t+8}h407l53-36 53 36h407v66q0 55-55 55H95q-55 0-55-55Z"/>`
     if(f===3)frame+=`<rect x="55" y="${t-4}" width="890" height="136" rx="68" fill="${col}"/>`
     if(f===1)frame+=`<path d="M42 ${t}H958" stroke="${col}" stroke-width="6" stroke-dasharray="16 10"/>`
     frame+=ornament(s.theme,142,t+71)+ornament(s.theme,858,t+71)+label(s.caption,t+95,f===1?col:light,70,595)
   }
 }
 if(top)frame+=label(card.title,top*.79,f===4?light:col,66)
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${h}" viewBox="0 0 1000 ${h}"><rect width="1000" height="${h}" fill="white"/>${frame}<rect x="${pad}" y="${top+pad}" width="${size}" height="${size}" rx="${f?30:0}" fill="white"/><g transform="translate(${x} ${y}) scale(${unit})">${modules(qr,s,card.title||card.value)}</g></svg>`
 return {svg,h,n,unit,x,y}
}
export function contrast(a,b){
 function lum(c){
   const [r,g,b]=c.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
   return .2126*r+.7152*g+.0722*b
 }
 const l=lum(a)+.05,r=lum(b)+.05
 return Math.max(l/r,r/l)
}
export async function raster(art,width){
 const img=new Image(),canvas=document.createElement('canvas')
 const url=URL.createObjectURL(new Blob([art.svg],{type:'image/svg+xml'}))
 try{
   img.src=url
   await img.decode()
   canvas.width=width
   canvas.height=Math.round(width*art.h/1000)
   canvas.getContext('2d').drawImage(img,0,0,width,canvas.height)
   return canvas
 }finally{URL.revokeObjectURL(url)}
}
