// QR Model 2, version 8-L, byte mode. Two blocks of 97 data + 24 parity bytes.
function mul(a,b){
 let result=0
 while(b){
  if(b&1)result^=a
  a=(a<<1)^((a&128)?0x11d:0)
  b>>=1
 }
 return result
}
function parity(data){
 let poly=[1],root=1
 for(let i=0;i<24;i++){
  const next=[...poly,0]
  poly.forEach((x,j)=>next[j+1]^=mul(x,root))
  poly=next;root=mul(root,2)
 }
 const p=Array(24).fill(0)
 for(const d of data){
  const f=d^p.shift();p.push(0)
  for(let j=0;j<24;j++)p[j]^=mul(poly[j+1],f)
 }
 return p
}
function codewords(text){
 const bytes=new TextEncoder().encode(text)
 if(bytes.length>192)return null
 const data=[64|(bytes.length>>4)]
 let last=bytes.length
 for(const b of bytes){data.push(((last&15)<<4)|(b>>4));last=b}
 data.push((last&15)<<4)
 for(let k=0;data.length<194;k++)data.push(k%2?17:236)
 const a=data.slice(0,97),b=data.slice(97),words=[]
 a.push(...parity(a));b.push(...parity(b))
 for(let i=0;i<a.length;i++)words.push(a[i],b[i])
 return words
}
export function matrix(text){
 const words=codewords(text)
 if(!words)return null
 const n=49,m=Array.from({length:n},()=>Array(n).fill(null))
 function target(x,y,finder){
  const radius=finder?4:2
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
   const d=Math.max(Math.abs(i),Math.abs(j))
   if(m[y+i]?.[x+j]===null)m[y+i][x+j]=finder?d!==2&&d!==4:d!==1
  }
 }
 target(3,3,true);target(45,3,true);target(3,45,true)
 for(const x of [6,24,42])for(const y of [6,24,42])if(m[y][x]===null)target(x,y,false)
 for(let i=8;i<41;i++)if(m[6][i]===null)m[6][i]=m[i][6]=i%2===0
 // Fixed version bits for 8, format L with mask 0.
 for(let i=0;i<18;i++){
  const x=n-11+i%3,y=Math.floor(i/3)
  m[y][x]=m[x][y]=!!((0x85bc>>i)&1)
 }
 for(let i=0;i<15;i++){
  const bit=!!((0x77c4>>i)&1)
  if(i<8)m[8][48-i]=bit
  else m[49-15+i][8]=bit
  if(i<8)m[i<6?i:i+1][8]=bit
  else m[8][i===8?7:14-i]=bit
 }
 m[41][8]=true
 let pos=0,up=true
 for(let col=n-1;col>0;col-=2){
  if(col===6)col--
  for(let i=0;i<n;i++){
   const y=up?n-1-i:i
   for(const x of [col,col-1])if(m[y][x]===null){
    const bit=(words[pos>>3]>>(7-pos%8))&1
    m[y][x]=!!(bit^((x+y)%2===0));pos++
   }
  }
  up=!up
 }
 return m
}
export function qrCanvas(text){
 const m=matrix(text)
 if(!m)return '아래 주소나 PIN으로 들어와요'
 const c=document.createElement('canvas');c.width=c.height=342
 c.setAttribute('aria-label','입장 QR')
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,342,342);ctx.fillStyle='black'
 m.forEach((row,y)=>row.forEach((on,x)=>{if(on)ctx.fillRect((x+4)*6,(y+4)*6,6,6)}))
 return c
}
