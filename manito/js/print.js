import {qr} from './qr.js'
import {school} from './api.js'
import {h,div,sub,small,modal,select,field,go} from './ui.js'
export function cards({room,members},one){
 const size=select('size',[['8','한 장에 8명'],['10','한 장에 10명']])
 const container=div('sheets')
 function build(){
  container.replaceChildren()
  const n=Number(size.value)
  let page
  members.filter(m=>m.active&&(!one||m.id===one)).forEach((m,i)=>{
    if(i%n===0){page=div('sheet n'+n);container.append(page)}
    const schoolOnly=school.available&&room.settings.login==='school'
    const showCode=!schoolOnly||!m.school
    const hash='#r='+encodeURIComponent(room.roomCode)+(showCode?'&c='+encodeURIComponent(m.code):'')
    const url=new URL('index.html'+hash,location.href)
    const svg=qr(url.href)||qr(new URL('./'+hash,url).href)
    page.append(div('pass',div('fold',sub(m.name),small('MY Manito · 점선을 따라 접어요')),
     div('secret',svg&&h('img',{alt:'참여 QR',src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}),
      div('',div('','방 코드　',h('b','',room.roomCode)),showCode&&div('','개인 코드 ',h('b','',m.code)),
      small(schoolOnly?'학교 계정으로 로그인해요.':svg?'QR 또는 두 코드로 들어가서 비밀번호 4자리를 정해요.':'두 코드로 들어가서 비밀번호 4자리를 정해요.')))))
  })
 }
 size.onchange=build;build()
 modal('초대 카드 인쇄',field('A4 세로 · 배율 100% · 머리글과 바닥글 끄기',size),
  go('인쇄',async()=>{
    document.body.append(container)
    try{await Promise.all([...container.querySelectorAll('img')].map(x=>x.decode()));window.print()}
    finally{container.remove()}
  },'print'))
}
