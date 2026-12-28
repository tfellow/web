import {qrCanvas} from './qr.js?v=2'
import {host,admin,isMock} from './api.js?v=2'
import {warmBody,faceEl} from './avatar.js'
import {posRule,reuseRule,POS} from './rules.js?v=2'
import {main,div,el,btn,link,pop,scene,sky,teamName,colors,body,rank,sc,place,awards,confetti,note,audioBtn,put} from './ui.js?v=2'
import {brand,boot,logout,watch} from './common.js?v=2'
import {board,train,display} from './board.js?v=2'
import {sound,music} from './sound.js?v=2'
import {past,manage,results} from './records.js?v=2'
let dict,stop,demo
const defaults={title:'끝말잇기',mode:'solo',teams:3,teamNames:['혜성','달빛','태양','토성','별빛','오로라'],pick:'fast',pos:'all',reuse:'ok',minutes:5,minLen:3,tempo:'normal',events:true,rest:0,startWord:''}
boot(true,async(u,d,m)=>{
 dict=d;demo=m;warmBody()
 if(scene==='records')return past(dict,setup,m.sample)
 if(m&&scene!=='setup')return enter(m.demo(true).info)
 const r=!m&&await host.resume()
 if(r)enter(r);else setup()
})
function setup(){
 stop?.();sky(-1);music('off')
 const a={...defaults,...JSON.parse(localStorage.getItem('wc.setup')||'{}')}
 const form=div('panel form'),side=div('panel stack',el('h2','','🚂 차장실'),btn('낱말 관리',()=>manage(dict)),btn('지난 게임',()=>past(dict,setup)),link('학생 화면 열기',isMock?'index.html?auto=student':'index.html'),link('설명서','guide.html'),logout())
 if(isMock)side.append(div('muted','모의 수업에서는 같은 브라우저의 탭끼리만 연결돼요.'),link('가상 학생 24명','teacher.html?bots=24'))
 function field(key,title,help,opts){
  const control=el(opts?'select':'input')
  if(opts)for(const [v,t] of Object.entries(opts)){const o=el('option','',t);o.value=v;control.append(o)}
  control.value=a[key];control.maxLength=key==='title'?22:15
  control.oninput=()=>{a[key]=typeof defaults[key]==='number'?+control.value:typeof defaults[key]==='boolean'?control.value==='true':control.value}
  form.append(el('label','fieldRow',div('',title,el('small','',help)),control));return control
 }
 field('title','방 이름','학생에게 보여요')
 const mode=field('mode','경기 방식','단체전은 점수를 합쳐요',{solo:'개인전',team:'단체전'})
 const n=field('teams','팀 수','이름도 바꿀 수 있어요',{2:'2팀',3:'3팀',4:'4팀',5:'5팀',6:'6팀'})
 const teams=div('wrap teamNames');form.append(teams)
 function update(){
  teams.hidden=n.parentElement.hidden=a.mode!=='team';teams.replaceChildren()
  for(let i=0;i<a.teams;i++){const input=el('input');input.maxLength=6;input.value=a.teamNames[i];input.oninput=()=>a.teamNames[i]=input.value;teams.append(input)}
 }
 mode.onchange=n.onchange=update;update()
 const pick=field('pick','뽑는 방법','어떤 낱말이 이길까요?',{fast:'가장 빠른 낱말',long:'가장 긴 낱말'})
 field('pos','품사','정한 품사의 낱말만 인정해요',{all:'모든 품사',n:'명사만',v:'동사만',a:'형용사만',d:'부사만',mix:'판마다 바뀌어요'})
 field('reuse','쓴 낱말','함께한 게임만 따져요',{ok:'다시 써도 돼요',last:'지난 게임 낱말 안 쓰기',today:'오늘 쓴 낱말 안 쓰기'})
 field('minutes','게임 시간','게임 중 1분씩 늘릴 수 있어요',{0:'직접 끝내기',3:'3분',5:'5분',7:'7분',10:'10분'})
 const tempo=field('tempo','빠르기','힌트 / 볼트까지 시간',{fast:'빠르게 · 8 / 16초',normal:'보통 · 12 / 24초',slow:'천천히 · 20 / 40초'})
 function tempos(){
  const long=a.pick==='long'
  tempo.parentElement.querySelector('small').textContent=long?'낱말을 모으는 시간':'힌트 / 볼트까지 시간'
  Array.from(tempo.options).forEach((o,i)=>o.textContent=['빠르게','보통','천천히'][i]+' · '+(long?[10,15,20]:['8 / 16','12 / 24','20 / 40'])[i]+'초')
 }
 pick.onchange=tempos;tempos()
 field('minLen','최소 글자','첫 글자도 포함해요',{3:'3글자',4:'4글자',5:'5글자'})
 field('events','이벤트 역','5판마다 보너스가 나와요',{true:'켜기',false:'끄기'})
 field('rest','1등 쉬어가기','다른 친구에게도 기회를 줘요',{0:'쉬지 않기',1:'한 판',2:'두 판'})
 field('startWord','시작 낱말','비워 두면 자동으로 골라요')
 const labels=JSON.parse(localStorage.getItem('wc.labels')||'["nick"]'),checks=div('wrap','전자칠판 이름')
 for(const [k,t] of Object.entries({nick:'닉네임',no:'학번',name:'실명'})){
  const c=el('input');c.type='checkbox';c.checked=labels.includes(k)
  c.onchange=()=>c.checked?labels.push(k):labels.splice(labels.indexOf(k),1)
  checks.append(el('label','',c,t))
 }
 form.append(checks,btn('대기실 열기  →',async e=>{
  a.startWord=a.startWord.trim().toLowerCase();a.title=a.title.trim()||defaults.title
  if(a.startWord&&(!/^[a-z]{3,15}$/.test(a.startWord)||!dict.has(a.startWord)))return note('사전에 있는 3~15글자 영어 낱말을 넣어 주세요.')
  if(a.startWord&&POS[a.pos]&&!dict.is(a.startWord,a.pos))return note('시작 낱말도 '+POS[a.pos].name+'로 넣어 주세요.')
  localStorage.setItem('wc.setup',JSON.stringify(a));localStorage.setItem('wc.labels',JSON.stringify(labels.length?labels:['nick']))
  e.target.disabled=true
  try{const {startWord,...settings}=a;enter(await host.create(settings))}finally{e.target.disabled=false}
 },'primary'))
 main.replaceChildren(div('page',brand(),el('h1','','우주 낱말 기차 출발 설정'),div('columns',form,side)))
}
function enter(info){
 const id=info.gameId
 function create(s,ps){
  if(s.status==='lobby')return lobby(info)
  if(s.status==='play')return board(id,dict)
  return finale(s,ps,id)
 }
 if(demo){
  const {s,ps}=demo.demo(true),v=create(s,ps)
  v?.update?.(s,ps)
  if(scene==='win')v.bubble({uid:'bot3',word:'elephant'})
  if(scene==='long')v.bubble({uid:'bot4',len:8})
 }else stop=watch(id,create,setup)
}
function lobby({gameId:id,pin,joinUrl}){
 music('lobby')
 const qr=btn('',zoom,'qr'),list=div('passengers'),total=el('h2'),shuffle=btn('팀 섞기',()=>host.shuffleTeams(id)),start=btn('출발!',countdown,'primary launch')
 const aside=div('panel stack',div('','탑승 PIN'),div('pin',pin),qr,div('url',joinUrl),start,div('row',audioBtn('music'),btn('방 닫기',()=>host.close(id),'small')))
 main.replaceChildren(div('page wide',brand(),div('lobbyGrid',aside,div('panel',div('row',total,shuffle),list))))
 qr.append(qrCanvas(joinUrl),el('small','','🔍 누르면 커져요'));qr.setAttribute('aria-label','QR코드 크게 보기')
 let counter,cover,big
 // QR을 화면 가득 크게. 아무 데나 누르면 닫혀요
 function zoom(){
  big=pop(div('bigqr',qrCanvas(joinUrl),div('',div('','카메라로 찍고 탑승해요!'),div('pin',pin),div('url',joinUrl))))
  big.classList.add('qrPop');big.onclick=()=>big.close()
 }
 function countdown(){
  start.disabled=true;let n=3;cover=div('veil countdown',n);main.append(cover);sound('tick')
  counter=setInterval(async()=>{
   if(--n){put(cover,n);sound('tick');return}
   clearInterval(counter);sound('whistle')
   try{await host.start(id,JSON.parse(localStorage.getItem('wc.setup')||'{}').startWord||undefined)}finally{cover.remove();start.disabled=false}
  },1000)
 }
 const nodes=new Map()
 return {update(s,ps){
  put(total,s.settings.title+' · '+ps.length+'명 탑승'+[posRule(s.settings.pos),reuseRule(s.settings.reuse)].map(x=>x&&' · '+x).join(''));shuffle.hidden=!s.teams.length
  const groups=s.teams.length?s.teams.map((t,i)=>div('group',div('teamLabel',teamName(s,i)))):[div('group')]
  list.classList.toggle('teams',!!s.teams.length)
  groups.forEach((group,i)=>group.style.setProperty('--team',colors[i]))
  for(const p of ps){
   if(!nodes.has(p.uid))nodes.set(p.uid,btn(div('passenger',faceEl(p,s.teams.length?36:52),display(p)),()=>{
    const d=pop(el('h2','',display(p)),div('stack',...s.teams.map((t,i)=>btn(teamName(s,i)+' 팀으로',()=>{host.setTeam(id,p.uid,i);d.close()})),btn('내보내기',()=>{host.kick(id,p.uid);d.close()})))
   }))
   const b=nodes.get(p.uid);b.classList.toggle('joining',!b.dataset.seen);b.dataset.seen='1';b.style.borderColor=colors[p.team]||'#b4aaf9';groups[p.team||0].append(b)
  }
  list.replaceChildren(...groups)
 },dispose(){clearInterval(counter);cover?.remove();big?.close()}}
}
function finale(s,ps,id){
 sky(4);music('finale')
 const sorted=rank(s,ps),timers=[]
 const later=(fn,t)=>{if(!scene)timers.push(setTimeout(fn,t))}
 function podium(team=false){
  sound('award');confetti(true)
  const winners=team?[...s.teams].map((x,i)=>({...x,i})).sort((a,b)=>b.score-a.score):sorted
  const no=x=>team?1+winners.filter(y=>y.score>x.score).length:place(s,ps,x.uid)
  const blocks=div('blocks')
  for(const i of [1,0,2]){
   const x=winners[i];if(!x)continue
   const p=team?sorted.find(p=>p.team===x.i):x
   const b=div('block place'+i,p?body(p,92):null,div('stand',div('',no(x)+'등'),div('',team?teamName(s,x.i):display(p)),div('',(team?x.score:sc(s,x.uid)[0])+'점')))
   b.style.animationDelay=([2,1,0][i]*.7)+'s';blocks.append(b)
  }
  const more=div('wrap extras',...winners.slice(3,10).map(x=>div('chip',no(x)+'등 '+(team?teamName(s,x.i):display(x))+' '+(team?x.score:sc(s,x.uid)[0])+'점')))
  const prizes=div('wrap',...awards(s,ps).map(([title,uid,value])=>div('award',title,div('',uid?display(ps.find(p=>p.uid===uid))+' · '+value:'—'))))
  const actions=team?btn('개인 시상으로',()=>podium(),'primary'):div('wrap',btn('전체 순위',()=>results(s,ps,dict,false)),btn('오늘의 낱말',()=>results(s,ps,dict,true)),btn('한 번 더',async()=>{stop?.();enter(await host.create(s.settings))},'primary'),btn('방 닫기',()=>host.close(id)))
  main.replaceChildren(div('ceremony',el('h1','',team?'🏆 팀 시상식':'🏆 오늘의 주인공'),blocks,more,team?null:prizes,actions))
  later(()=>music('off'),6500)
 }
 if(scene==='podium')podium()
 else{
  main.replaceChildren(div('finale',div('eyebrow','✦  Grand Finale  ✦'),el('h1','big','우리 반 기차 '+s.cars+'칸!'),btn('시상식으로  →',()=>{timers.forEach(clearTimeout);podium(!!s.teams.length)}),train(s.chain,ps,true)))
  confetti(true);later(()=>podium(!!s.teams.length),10200)
 }
 return {dispose(){timers.forEach(clearTimeout)}}
}

