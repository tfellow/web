const cacheName='wq_shell_v5'
const files=['./','./index.html','./guide.html','./data/words.json?v=3',
 ...['app','game','teacher'].map(x=>'./css/'+x+'.css'+(x==='teacher'?'?v=1':'?v=2')),
 ...['app','api','inflect','near','level','questions','score','ui','game','teacher','scene','upload'].map(x=>'./js/'+x+'.js'+(x==='app'?'?v=5':''))]
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('wq_shell_')&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||Response.error()))
})
