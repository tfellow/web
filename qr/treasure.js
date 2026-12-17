const encoder=new TextEncoder(), decoder=new TextDecoder('utf8',{fatal:true})
const base='https://tfellow.github.io/web/qr/view.html#'
const bytes=s=>encoder.encode(s)
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const join=(...parts)=>new Uint8Array(parts.flatMap(a=>Array.from(a)))
const to64=a=>btoa(String.fromCharCode(...a)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const from64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
export const normal=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'').replace(/[.!?,。…~]+$/u,'')
const answers=s=>[...new Set(s.split(/[,，]/).map(normal).filter(Boolean))]
async function transform(data,compress){
 const stream=new Blob([data]).stream().pipeThrough(compress?new CompressionStream('deflate-raw'):new DecompressionStream('deflate-raw'))
 const reader=stream.getReader()
 let out=new Uint8Array()
 while(true){
   const {done,value}=await reader.read()
   if(done)return out
   if(out.length+value.length>4096){await reader.cancel();throw Error()}
   out=join(out,value)
 }
}
async function passwordKey(answer,salt){
 const seed=await crypto.subtle.importKey('raw',bytes(normal(answer)),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:120000,salt},seed,
  {name:'AES-GCM',length:128},false,['encrypt','decrypt'])
}
const crypt=async(key,iv,plain)=>new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain))
const open=(key,iv,cipher)=>crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher)
const contentKey=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])

// One fresh salt per card. Distinct derived keys wrap a random content key for aliases.
export async function cardURL({number=0,title='',text,answer='',next=''}){
 const choices=answers(answer)
 if(!text?.trim()||[...text].length>120||[...next].length>60||[...title].length>40||title.includes('\0')||number>255)
   throw Error('제목은 40자, 글은 120자, 열리는 글은 60자 안으로 써 주세요.')
 if(choices.length>5||answer.trim()&&!choices.length||!choices.length&&next.trim())throw Error('정답을 1~5개 넣어 주세요.')
 let body=bytes(title+'\0'+text), flag=0, secret=[]
 try{
   const smaller=await transform(body,true)
   if(smaller.length<body.length){body=smaller;flag=128}
 }catch{/* uncompressed format */}
 if(choices.length){
   if(!globalThis.crypto?.subtle)throw Error('안전한 연결에서 정답을 잠글 수 있어요.')
   const iv=random(12),keys=await Promise.all(choices.map(a=>passwordKey(a,iv)))
   let key=keys[0]
   secret.push(iv)
   if(keys.length>1){
     const raw=random(16)
     key=await contentKey(raw)
     for(const k of keys)secret.push(await crypt(k,iv,raw))
   }
   secret.push(await crypt(key,iv,bytes(next)))
 }
 const url=base+to64(join([flag+choices.length,number,body.length>>8,body.length&255],body,...secret))
 if(url.length>482)throw Error('QR이 너무 촘촘해요. 글이나 정답 수를 줄여 주세요.')
 return url
}
export async function unpack(hash){
 const s=hash.replace(/^#/,'')
 if(!/^[A-Za-z0-9_-]{6,590}$/.test(s))throw Error()
 const data=from64(s),[flag,number,h,l]=data,count=flag&127,end=4+h*256+l
 const rest=data.subarray(end)
 if(count>5||end>data.length||(count?rest.length<28+(count>1?32*count:0):rest.length!==0))throw Error()
 let body=data.slice(4,end)
 if(flag&128)body=await transform(body,false)
 const value=decoder.decode(body),i=value.indexOf('\0'),title=value.slice(0,i),text=value.slice(i+1)
 if(i<0||i>80||!text.trim()||text.length>240)throw Error()
 async function unlock(answer){
   const iv=rest.slice(0,12),k=await passwordKey(answer,iv)
   let key=k,offset=12
   if(count>1){
     key=null
     for(let i=0;i<count;i++,offset+=32){
       if(!key)try{key=await contentKey(await open(k,iv,rest.slice(offset,offset+32)))}catch{}
     }
     if(!key)throw Error()
   }
   return decoder.decode(await open(key,iv,rest.slice(offset)))
 }
 return {title,text,number,unlock:count?unlock:null}
}
export const example=[
 ['A quiet place','I have many books, but I never read. Where am I?','library','책장 옆에서 파란 봉투를 찾아요.'],
 ['Two hands','I have two hands but no fingers. I tell you the time. What am I?','clock','시계 아래를 살펴봐요.'],
 ['Yesterday','We play soccer today. We ___ soccer yesterday.','played','교실 문 옆으로 가요.'],
 ['One more','One child, two ___. What word goes in the blank?','children','칠판 오른쪽에서 마지막 문제를 찾아요.'],
 ['A secret word','Read the first letters of these words. Sun, Tree, Apple, Rain.','star','별을 찾았어요! 모둠 친구들과 별 모양을 만들어 봐요.']
].map(([title,text,answer,next])=>({title,text,answer,next}))
