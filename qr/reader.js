import {raster,contrast} from './art.js?v=1'
let native,loading
async function detector(){
 if(native===undefined){
   native=null
   try{if((await BarcodeDetector.getSupportedFormats()).includes('qr_code'))native=new BarcodeDetector({formats:['qr_code']})}catch{}
 }
 return native
}
function library(){
 if(window.jsQR)return Promise.resolve(window.jsQR)
 if(!loading)loading=new Promise((resolve,reject)=>{
   const tag=document.createElement('script')
   tag.src='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'
   tag.integrity='sha384-b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx'
   tag.crossOrigin='anonymous'
   const fail=()=>reject(Error('읽기 도구를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'))
   const timeout=setTimeout(fail,8000)
   tag.onload=()=>{clearTimeout(timeout);resolve(window.jsQR)}
   tag.onerror=()=>{clearTimeout(timeout);fail()}
   document.head.append(tag)
 })
 return loading
}
window.addEventListener('online',()=>{loading=null})
export async function scan(canvas){
 const d=await detector()
 if(d)try{
   const hit=(await d.detect(canvas))[0]
   if(hit)return hit.rawValue
   return ''
 }catch{native=null}
 const js=await library(),{width:w,height:h}=canvas
 const pixels=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h)
 return js(pixels.data,w,h)?.data||''
}
export async function inspect(art,s,original){
 const warnings=[]
 if(contrast(s.bg,'#000000')<contrast(s.ink,'#000000')||contrast(s.bg,'#000000')<contrast(s.eye,'#000000'))warnings.push('바탕을 더 밝게 해 주세요.')
 if(Math.min(contrast(s.ink,s.bg),contrast(s.eye,s.bg))<4)warnings.push('색 차이가 작아요.')
 if(art.n>=77)warnings.push('칸이 촘촘해요. 크게 보여 주세요.')
 let result
 try{result=await scan(await raster(art,240))}catch{
   return ['조심','읽기 도구를 쓸 수 없어 색 대비와 가운데 그림 크기만 확인했어요. '+warnings.join(' ')]
 }
 if(result!==original)return ['안 찍힐 수 있어요',warnings.join(' ')||'작게 줄인 QR에서 같은 내용을 읽지 못했어요.']
 return warnings.length?['조심',warnings.join(' ')]:['잘 찍혀요','작은 그림에서도 같은 내용을 읽었어요.']
}
