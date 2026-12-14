import {app,login,logout,button,on,logo,brand,connect,each,$,esc} from './ui/shared.js'
import {settings,defaults} from './ui/settings.js'
import {start,resume} from './ui/host.js'
import * as audio from './audio/engine.js'
const me=await login(true)
export async function page(name='library',id){
 audio.play(null);document.body.classList.remove('playing')
 const tabs={library:'라이브러리',reports:'보고서',homework:'과제'}
 app.innerHTML=`<div class="dashboard"><header><a href="teacher.html">${logo}</a><nav class="row">${Object.entries(tabs).map(([k,v])=>`<button class="${name===k?'active':''}" data-tab="${k}">${v}</button>`).join('')}${button('settings','설정')}</nav><div class="row">${brand}${connect()}<b>${esc(me.name)}</b>${button('logout','로그아웃','flat')}</div></header><section id="panel"></section></div>`
 each('[data-tab]',b=>page(b.dataset.tab));on('#settings',()=>settings(defaults()));on('#logout',logout)
 const panel=$('#panel')
 const mod=await import('./ui/'+name+'.js')
 if(panel.isConnected)mod.render(panel,id,{page,start})
}
if(me&&!await resume(page))await page()