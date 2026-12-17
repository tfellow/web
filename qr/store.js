import {themes} from './art.js?v=1'
import {payload,kinds} from './payload.js?v=1'
const key='my_qr_v1'
export const fresh=()=>({version:1,cards:[],style:{...themes[0]},dark:false})
function check(test){if(!test)throw Error('MY QR에서 내보낸 파일인지 확인해 주세요.')}
function string(value,n=4000){
 check(typeof value==='string'&&value.length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value))
 return value
}
function cleanStyle(s){
 check(s&&typeof s==='object')
 const out={}
 for(const k of ['ink','eye','bg']){
   check(/^#[0-9a-f]{6}$/i.test(string(s[k],7)))
   out[k]=s[k]
 }
 for(const [k,max] of Object.entries({theme:9,dot:3,shape:2,frame:4,logo:4})){
   check(Number.isInteger(s[k])&&s[k]>=0&&s[k]<=max)
   out[k]=s[k]
 }
 out.caption=string(s.caption,60)
 out.emoji=string(s.emoji,24)
 out.image=string(s.image,400000)
 check(!out.image||/^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(out.image))
 check(out.logo!==4||out.image)
 out.title=s.title===true
 return out
}
const fields=['url','text','security','ssid','password','name','org','job','site','email','number','body','subject','answer','next']
export function validate(obj,skip){
 check(obj?.version===1&&Array.isArray(obj.cards)&&obj.cards.length<=3000)
 const seen=new Set()
 const one=c=>{
   check(c&&Object.hasOwn(kinds,c.kind)&&typeof c.kind==='string'&&c.p&&typeof c.p==='object')
   const id=string(c.id,80)
   check(/^[\w-]+$/.test(id)&&!seen.has(id))
   seen.add(id)
   const p={}
   for(const k of fields)if(Object.hasOwn(c.p,k))p[k]=string(c.p[k])
   for(const k of ['hidden','pretty'])p[k]=c.p[k]===true
   if(c.p.no!==undefined){
     check(Number.isInteger(c.p.no)&&c.p.no>0&&c.p.no<=255)
     p.no=c.p.no
   }
   if(c.kind==='wifi')check(['WPA','WEP','nopass'].includes(p.security))
   const value=string(c.value)
   if(c.kind==='text'&&p.pretty){
     check(/^https:\/\/tfellow\.github\.io\/web\/qr\/view\.html#[\w-]{6,590}$/.test(value)&&p.text)
   }else check(payload(c.kind,p)===value)
   const style=cleanStyle(c.style)
   const bytes=new TextEncoder().encode(value).length
   check(bytes<= (style.logo?1273:2331))
   return {id,kind:c.kind,p,style,value,title:string(c.title,120),folder:string(c.folder,80)}
 }
 // Loading keeps every readable card. An imported file must be valid as a whole.
 const cards=skip?obj.cards.flatMap(c=>{try{return [one(c)]}catch{skip();return []}}):obj.cards.map(one)
 return {version:1,cards,style:cleanStyle(obj.style),dark:obj.dark===true}
}
let last=null,blocked=false
export function load(warn){
 try{
   last=localStorage.getItem(key)
   if(last===null)return fresh()
   const keep=()=>{if(!localStorage.getItem(key+'_broken'))localStorage.setItem(key+'_broken',last)}
   try{
     let lost=0
     const found=validate(JSON.parse(last),()=>lost++)
     if(lost){keep();warn('읽을 수 없는 QR '+lost+'개를 빼고 불러왔어요. 원본은 따로 보관했어요.')}
     return found
   }catch{
     keep()
     warn('저장한 목록을 읽을 수 없어 원본을 따로 보관했어요.')
   }
 }catch{blocked=true;warn('이 브라우저에 저장할 수 없어요. 창을 닫기 전에 파일로 내보내 주세요.')}
 return fresh()
}
export function save(state,warn,erase=false){
 try{
   if(blocked)throw Error()
   if(localStorage.getItem(key)!==last){
     warn('다른 탭에서 바뀌었어요. 이 탭의 변경은 저장하지 않았어요. 파일로 내보낸 뒤 새로고침해 주세요.')
     return false
   }
   if(erase){
     localStorage.removeItem(key)
     localStorage.removeItem(key+'_broken')
     last=null
   }else{
     const raw=JSON.stringify(state)
     localStorage.setItem(key,raw)
     last=raw
   }
   return true
 }catch{
   warn('저장 공간이 부족하거나 막혀 있어요. 지금 목록을 파일로 내보내 주세요.')
   return false
 }
}
export function watch(refresh){
 addEventListener('storage',e=>{
   if(e.key===key&&e.newValue!==last)refresh()
 })
}
export function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download=name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function crc32(bytes){
 let v=-1
 for(const b of bytes){
   v^=b
   for(let i=0;i<8;i++)v=v&1?(v>>>1)^0xedb88320:v>>>1
 }
 return ~v>>>0
}
export async function zip(files){
 const data=[],directory=[]
 let offset=0,length=0
 for(const {name,blob} of files){
   const label=new TextEncoder().encode(name),bytes=new Uint8Array(await blob.arrayBuffer())
   const crc=crc32(bytes)
   function header(central){
     const h=new Uint8Array(central?46:30),w=new DataView(h.buffer)
     let p=0
     function short(x){w.setUint16(p,x,true);p+=2}
     function int(x){w.setUint32(p,x,true);p+=4}
     int(central?0x02014b50:0x04034b50)
     if(central)short(20)
     short(20);short(2048);short(0);short(0);short(33)
     int(crc);int(bytes.length);int(bytes.length);short(label.length)
     if(central)w.setUint32(42,offset,true)
     return h
   }
   data.push(header(false),label,bytes)
   directory.push(header(true),label)
   offset+=30+label.length+bytes.length
   length+=46+label.length
 }
 const end=new DataView(new ArrayBuffer(22))
 end.setUint32(0,0x06054b50,true)
 end.setUint16(8,files.length,true);end.setUint16(10,files.length,true)
 end.setUint32(12,length,true);end.setUint32(16,offset,true)
 return new Blob([...data,...directory,end],{type:'application/zip'})
}
