// QR Code, byte mode, version 5-L, mask 0
export function qr(url){
 const bytes=new TextEncoder().encode(url)
 if(bytes.length>106)return ''
 const bits=(v,n)=>v.toString(2).padStart(n,'0')
 const stream='0100'+bits(bytes.length,8)+Array.from(bytes,v=>bits(v,8)).join('')+'0000'
 const data=stream.match(/.{8}/g).map(v=>parseInt(v,2))
 for(let i=0;data.length<108;i++)data.push(i%2?17:236)
 function mul(a,b){let v=0;while(b){if(b&1)v^=a;b>>=1;a=a&128?(a<<1)^285:a<<1}return v}
 let poly=[1],x=1
 for(let j=0;j<26;j++){
   poly=[...poly,0].map((v,k)=>v^mul(poly[k-1]||0,x));x=mul(x,2)
 }
 const ecc=Array(26).fill(0)
 for(const b of data){
   const f=b^ecc.shift();ecc.push(0)
   for(let k=0;k<26;k++)ecc[k]^=mul(poly[k+1],f)
 }
 const payload=[...data,...ecc].map(n=>bits(n,8)).join('')
 const n=37,a=Array.from({length:n},()=>Array(n).fill(null))
 function square(cx,cy,r){
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
     const d=Math.max(Math.abs(i),Math.abs(j))
     if(a[cy+i]?.[cx+j]===null)a[cy+i][cx+j]=Number(r===4?d!==4&&d!==2:d!==1)
   }
 }
 square(3,3,4);square(n-4,3,4);square(3,n-4,4);square(n-7,n-7,2)
 for(let i=8;i<n-8;i++)a[i][6]=a[6][i]=1-i%2
 const f=i=>(0x77c4>>i)&1
 for(let i=0;i<15;i++){
   if(i<8)a[i<6?i:i+1][8]=f(i)
   else a[8][i===8?7:14-i]=f(i)
   if(i<8)a[8][n-i-1]=f(i)
   else a[n-15+i][8]=f(i)
 }
 a[n-8][8]=1
 let pos=0,up=true
 for(let right=n-1;right>0;right-=2){
   if(right===6)right--
   for(let i=0;i<n;i++){
     const y=up?n-1-i:i
     for(let j=0;j<2;j++){
       const x=right-j
       if(a[y][x]===null)a[y][x]=Number(payload[pos++]||0)^Number((x+y)%2===0)
     }
   }
   up=!up
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 45 45" shape-rendering="crispEdges" aria-label="참여 QR 코드"><rect x="-4" y="-4" width="45" height="45" fill="white"/><path fill="#170e3c" d="${a.map((row,y)=>row.map((v,x)=>v?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('')}"/></svg>`
}