// Byte-mode QR Code Model 2. Rows below are indexed by version minus one.
const levels = 'LMQH'
const parity = [
 [7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
 [10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26,26,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28],
 [13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30,28,30,30,30,30,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30],
 [17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28,30,24,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30]]
const counts = [
 [1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25],
 [1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49],
 [1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20,23,23,25,27,29,34,34,35,38,40,43,45,48,51,53,56,59,62,65,68],
 [1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25,25,34,30,32,35,37,40,42,45,48,51,54,57,60,63,66,70,74,77,81]]

export function layout(v, level) {
 const l=levels.indexOf(level)
 if(!Number.isInteger(v)||v<1||v>40||l<0||level.length!==1) throw Error('QR 크기와 복원 단계를 확인해 주세요.')
 const k=Math.floor(v/7)+2, centers=[]
 let bits=16*v*v+128*v+64
 if(v>=2){
   bits-=(25*k-10)*k-55
   if(v>=7) bits-=36
   const step=v===32?26:Math.ceil((4*v+4)/(2*k-2))*2
   for(let i=0;i<k-1;i++) centers.unshift(4*v+10-i*step)
   centers.unshift(6)
 }
 const blocks=counts[l][v-1], ecc=parity[l][v-1], total=bits>>3
 const data=total-blocks*ecc
 return {centers,blocks,ecc,total,data,capacity:data-(v<10?2:3)}
}

function mul(a,b){
 let n=0
 while(b){
   if(b&1)n^=a
   a=(a<<1)^((a&128)?285:0)
   b>>=1
 }
 return n
}

function interleave(bytes,{blocks,ecc,data},v){
 const stream=[4]
 if(v>=10) stream.push(bytes.length>>12,(bytes.length>>8)&15)
 stream.push((bytes.length>>4)&15,bytes.length&15)
 for(const b of bytes) stream.push(b>>4,b&15)
 stream.push(0)
 const words=[]
 for(let i=0;i<stream.length;i+=2) words.push(stream[i]*16+stream[i+1])
 for(let pad=236;words.length<data;pad^=253) words.push(pad)
 // Generator polynomial, leading coefficient first.
 let g=[1],a=1
 for(let i=0;i<ecc;i++){
   g.push(0)
   for(let j=g.length-1;j>0;j--) g[j]^=mul(g[j-1],a)
   a=mul(a,2)
 }
 const parts=[],checks=[],out=[]
 let offset=0
 for(let i=0;i<blocks;i++){
   const len=Math.floor((data+i)/blocks)
   const part=words.slice(offset,offset+=len)
   parts.push(part)
   const r=Array(ecc).fill(0)
   for(const b of part){
     const f=b^r.shift()
     r.push(0)
     for(let j=0;j<ecc;j++) r[j]^=mul(f,g[j+1])
   }
   checks.push(r)
 }
 for(const group of [parts,checks]){
   for(let j=0;j<group.at(-1).length;j++)
     for(const row of group) if(j<row.length)out.push(row[j])
 }
 return out
}
const masks=[
 (x,y)=>(x+y)%2, (x,y)=>y%2, x=>x%3, (x,y)=>(x+y)%3,
 (x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2,
 (x,y)=>x*y%2+x*y%3, (x,y)=>(x*y%2+x*y%3)%2, (x,y)=>((x+y)%2+x*y%3)%2
]
function bch(n,poly,degree){
 let r=n<<degree
 for(let i=31-Math.clz32(r);i>=degree;i--) if(r>>i&1) r^=poly<<(i-degree)
 return n<<degree|r
}

function score(m){
 const n=m.length
 let result=0,black=0
 function line(run){
   const lengths=[n]
   let last=0
   for(let i=0,len=0;i<n;i++){
     if(last!==run[i]){last=run[i];lengths.push(0);len=0}
     lengths[lengths.length-1]++
     if(++len>=5) result+=len===5?3:1
   }
   if(last)lengths.push(0)
   lengths[lengths.length-1]+=n
   for(let i=1;i+5<lengths.length;i+=2){
     const d=lengths[i]
     if(lengths[i+1]===d&&lengths[i+2]===3*d&&lengths[i+3]===d&&lengths[i+4]===d){
       const a=lengths[i-1],b=lengths[i+5]
       if(a>=4*d&&b>=d)result+=40
       if(b>=4*d&&a>=d)result+=40
     }
   }
 }
 for(let y=0;y<n;y++){
   line(m[y]);line(m.map(row=>row[y]))
   for(let x=0;x<n;x++){
     const c=m[y][x]
     black+=c
     if(x&&y&&m[y-1][x]===c&&m[y][x-1]===c&&m[y-1][x-1]===c) result+=3
   }
 }
 return result+10*Math.floor(Math.abs(black*20-n*n*10)/(n*n))
}

export function encode(text,{version,level='M',mask,boost=version===undefined}={}){
 const bytes=new TextEncoder().encode(text)
 let v=version??1
 while(!version&&v<40&&layout(v,level).capacity<bytes.length)v++
 if(layout(v,level).capacity<bytes.length)throw Error('내용이 너무 길어요. 글이나 주소를 조금 줄여 주세요.')
 if(boost) for(const l of levels.slice(levels.indexOf(level)+1)) if(layout(v,l).capacity>=bytes.length)level=l
 if(mask!==undefined&&(!Number.isInteger(mask)||mask<0||mask>7))throw Error('마스크 번호를 확인해 주세요.')
 const info=layout(v,level),words=interleave(bytes,info,v),n=17+4*v
 const base=Array.from({length:n},()=>Array(n).fill(-1))
 function square(x,y,r){
   for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
     const d=Math.max(Math.abs(i),Math.abs(j))
     if(base[y+j]?.[x+i]!==undefined)base[y+j][x+i]=+(r===4?d!==2&&d!==4:d!==1)
   }
 }
 square(3,3,4);square(n-4,3,4);square(3,n-4,4)
 for(const x of info.centers)for(const y of info.centers)if(base[y][x]<0)square(x,y,2)
 for(let i=8;i<n-8;i++)if(base[6][i]<0)base[6][i]=base[i][6]=1-i%2
 if(v>=7){
   const bits=bch(v,0x1f25,12)
   for(let i=0;i<18;i++){
     const x=n-11+i%3,y=Math.floor(i/3)
     base[y][x]=base[x][y]=bits>>i&1
   }
 }
 function format(m,id){
   const f=bch(([1,0,3,2][levels.indexOf(level)]<<3)|id,0x537,10)^0x5412
   for(let i=0;i<15;i++){
     const bit=f>>i&1
     if(i<8)m[i<6?i:i+1][8]=m[8][n-i-1]=bit
     else m[8][i===8?7:14-i]=m[n-15+i][8]=bit
   }
   m[n-8][8]=1
 }
 format(base,0)
 let best=Infinity,matrix,chosen
 for(const id of mask===undefined?masks.keys():[mask]){
   const m=base.map(row=>row.slice())
   format(m,id)
   for(let x=n-1,p=0,up=true;x>0;x-=2,up=!up){
     if(x===6)x--
     for(let i=0;i<n;i++){
       const y=up?n-i-1:i
       for(let j=x;j>=x-1;j--)if(m[y][j]<0){
         m[y][j]=(words[p>>3]>>(7-p%8)&1)^+(masks[id](j,y)===0)
         p++
       }
     }
   }
   const s=score(m)
   if(s<best){best=s;matrix=m;chosen=id}
 }
 return {matrix,version:v,level,mask:chosen,centers:info.centers}
}
