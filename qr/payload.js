export const kinds={url:'주소',text:'글',wifi:'와이파이',contact:'연락처',phone:'전화',sms:'문자',email:'이메일'}
export function urlFor(input){
 let s=input.trim().replace(/[\r\n]+/g,'')
 if(!/^https?:\/\//i.test(s)){
   if(!/^(?:[^\s:/?#.]+\.)+[^\s:/?#.]{2,}(?::\d+)?(?:[/?#]|$)|^(?:localhost|(?:\d{1,3}\.){3}\d{1,3}|\[[a-f\d:]+\])(?::\d+)?(?:[/?#]|$)/i.test(s))return ''
   s='https://'+s
 }
 try{
   const u=new URL(s)
   if(!u.hostname||u.username||u.password||/[\\\x00-\x1f]/.test(s)||!/^https?:\/\/[^/]/i.test(s))return ''
   return s.replaceAll(' ','%20')
 }catch{return ''}
}
function needed(s){
 if(!s?.trim())throw Error('빈칸에 내용을 넣어 주세요.')
 return s
}
const vc=s=>s.replace(/[\\,;]/g,'\\$&').replace(/\r\n?|\n/g,'\\n')
const wifi=s=>s.replace(/[\\;,":]/g,'\\$&')
const unquote=s=>s.replace(/\\(.)/g,(_,c)=>c==='n'?'\n':c)
export function payload(kind,p){
 switch(kind){
 case 'url': return needed(urlFor(p.url))
 case 'text': return needed(p.text)
 case 'wifi':{
   const type=p.security||'WPA'
   const pass=type==='nopass'?'':'P:'+wifi(needed(p.password))+';'
   return 'WIFI:T:'+type+';S:'+wifi(needed(p.ssid))+';'+pass+(p.hidden?'H:true;':'')+';'
 }
 case 'contact':{
   const name=vc(needed(p.name))
   const lines=['BEGIN:VCARD','VERSION:3.0','N:'+name+';;;;','FN:'+name]
   for(const [k,key] of Object.entries({org:'ORG',job:'TITLE',number:'TEL',email:'EMAIL',site:'URL'})){
     if(p[k])lines.push(key+':'+vc(k==='site'?needed(urlFor(p.site)):p[k]))
   }
   return [...lines,'END:VCARD'].join('\r\n')
 }
 case 'phone':return 'tel:'+needed(p.number)
 case 'sms':return 'SMSTO:'+needed(p.number)+':'+(p.body||'')
 case 'email':{
   const params=[['subject',p.subject],['body',p.body]].filter(a=>a[1]).map(([k,v])=>k+'='+encodeURIComponent(v))
   return 'mailto:'+encodeURIComponent(needed(p.email)).replaceAll('%40','@').replaceAll('%2B','+')+(params.length?'?'+params.join('&'):'')
 }
 default:throw Error('어떤 QR인지 확인해 주세요.')
 }
}
function entries(s,separator){
 return Object.fromEntries(s.split(separator).map(item=>{
   const i=item.indexOf(':')
   return [item.slice(0,i).split(';')[0].toUpperCase(),unquote(item.slice(i+1))]
 }))
}
export function parse(s){
 if(/^https?:\/\//i.test(s)&&urlFor(s))return ['url',{url:s}]
 if(/^WIFI:/i.test(s)){
   const a=entries(s.slice(5).match(/(?:\\.|[^;\\])+/gs)?.join('\x00')||'','\x00')
   return ['wifi',{ssid:a.S||'',password:a.P||'',security:['WPA','WEP','nopass'].includes(a.T)?a.T:'WPA',hidden:a.H==='true'}]
 }
 if(/^BEGIN:VCARD/i.test(s)){
   const a=entries(s.replace(/\r?\n[ \t]/g,''),/\r?\n/)
   return ['contact',{name:a.FN||a.N?.replaceAll(';',' ').trim()||'',org:a.ORG||'',job:a.TITLE||'',number:a.TEL||'',email:a.EMAIL||'',site:a.URL||''}]
 }
 if(/^tel:/i.test(s))return ['phone',{number:s.slice(4)}]
 const sms=s.match(/^SMSTO:([^:]+):(.*)$/is)
 if(sms)return ['sms',{number:sms[1],body:sms[2]}]
 if(/^mailto:/i.test(s))try{
   const u=new URL(s)
   return ['email',{email:decodeURIComponent(u.pathname),subject:u.searchParams.get('subject')||'',body:u.searchParams.get('body')||''}]
 }catch{}
 return ['text',{text:s}]
}
export function batchRows(input){
 const lines=input.split(/\r\n?|\n/).filter(s=>s.trim()).map(s=>s.split('\t').map(x=>x.trim()))
 const heading=/^(?:제목|이름|주소|링크|웹\s*주소|title|name|url|link)$/i
 const head=lines[0]?.every(s=>!s||heading.test(s))?lines.shift():null
 const firstUrl=head?/주소|링크|url|link/i.test(head[0]):lines.some(([a,b])=>b&&urlFor(a)&&!urlFor(b))
 return lines.map(([a,b])=>{
   const flip=b===undefined||!b&&urlFor(a)||urlFor(a)&&!urlFor(b)||firstUrl&&!urlFor(b)
   const [title='',url='']=flip?[b,a]:[a,b]
   return {title,url:urlFor(url)||url}
 })
}
