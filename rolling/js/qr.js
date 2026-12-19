// QR Model 2, byte mode, version 5-L, fixed mask 0, one RS block.
export function matrix(text){
 const bytes=new TextEncoder().encode(text)
 if(bytes.length>106)throw Error('주소가 길어요. 링크를 복사해 주세요.')
 const bits=[]
 const put=(v,n)=>{while(n--)bits.push(v>>n&1)}
 put(4,4);put(bytes.length,8);bytes.forEach(x=>put(x,8));put(0,4)
 const data=[]
 while(bits.length)data.push(bits.splice(0,8).reduce((a,b)=>a*2+b,0))
 for(let i=0;data.length<108;i++)data.push(i++%2?17:236)
 function mul(a,b){
 let r=0
 while(b){if(b&1)r^=a;b>>=1;a=(a<<1)^(a&128?285:0)}
 return r
 }
 let gen=[1],x=1
 for(let i=0;i<26;i++){
 gen=[...gen,0].map((v,j)=>v^mul(gen[j-1]||0,x));x=mul(x,2)
 }
 const ecc=Array(26).fill(0)
 for(const v of data){const f=v^ecc.shift();ecc.push(0);for(let i=0;i<26;i++)ecc[i]^=mul(gen[i+1],f)}
 data.concat(ecc).forEach(v=>put(v,8))
 const n=37,m=Array.from({length:n},()=>Array(n).fill(null))
 for(let i=0;i<n;i++)m[6][i]=m[i][6]=1-i%2
 for(const [a,b] of [[3,3],[33,3],[3,33],[30,30]]){
 const align=a===30,r=align?2:4
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
 const d=Math.max(Math.abs(x),Math.abs(y))
 if(m[y+b]?.[x+a]!==undefined)m[y+b][x+a]=+(align?d!==1:d!==2&&d!==4)
 }}
 for(let i=0;i<15;i++){
 const v=0x77c4>>i&1
 if(i<8)m[i<6?i:i+1][8]=v;else m[8][i===8?7:14-i]=v
 if(i<8)m[8][36-i]=v;else m[22+i][8]=v
 }
 m[29][8]=1
 let up=true
 for(let i=36;i>0;i-=2){
 if(i===6)i--
 for(let j=0;j<n;j++)for(const x of [i,i-1]){
 const y=up?36-j:j
 if(m[y][x]===null)m[y][x]=(bits.shift()||0)^+((x+y)%2===0)
 }
 up=!up
 }
 return m
}
export function qr(text){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=canvas.height=540;c.fillStyle='white';c.fillRect(0,0,540,540);c.fillStyle='black'
 matrix(text).forEach((line,y)=>line.forEach((v,x)=>v&&c.fillRect((x+4)*12,(y+4)*12,12,12)))
 return canvas
}
