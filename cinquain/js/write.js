import {user,prefix,el,box,stack,h,para,btn,link,img,owl,field,select,call,clean,picture,speak,arts,frames,fonts,scales,inks,aligns,say,palette,boxes} from './ui.js?v=3'
import {topics,bank,feelings,senses} from './bank.js?v=2'
import {check,makeIng,targets} from './poem.js?v=2'
const patterns=['주인공을 한 단어로 불러 봐요.','어떤 모습인가요? 특징 두 가지를 골라요.','무엇을 하나요? 움직임 세 가지를 그려 봐요.','이것을 보면 어떤 기분이 드나요? 네 낱말로 표현해요.','주인공을 다른 이름으로 불러 봐요.']
const labels=['주인공 이름 · Noun','형용사 2개 · Two Adjectives','-ing 동사 3개 · Three -ing Verbs','느낌 네 낱말 · Four Words','새 이름 · New Noun']
const examples=[['Snow','Soft, white','Dancing, falling, melting','I feel so calm','Blanket'],['Winter','A quiet night','Snow falls upon my roof','I hear the stars above my bed','Sweet dreams']]
export function drafts(){
 return Object.keys(localStorage).filter(k=>k.startsWith(prefix())).map(k=>({...JSON.parse(localStorage[k]),key:k.slice(prefix().length)}))
}
export async function writer(showId,id,key,final){
 const local=drafts().find(d=>d.key===key)
 let base=local?.p||(id&&(await call('poem.mine')).find(p=>p.id===id))
 let show=user.shows.find(s=>s.id===(base?.show||showId))
 let p=base||{form:show?.form==='syllable'?'syllable':'word',show:show?.id,lines:Array(5).fill(''),title:'',note:'',style:{art:3,ink:4,box:0}}
 if(!show)p.show=null
 p.style=clean(p)
 let s=p.style,step=base?0:show&&show.form!=='any'?-1:-2,all=!!base,i=0
 let root=stack(),preview=stack(),tools=stack(),meter=box(),help=stack(),inputs=[],saving=false,stored=local?localStorage[prefix()+key]:null
 key=key||crypto.randomUUID()
 if(final&&base)step=7
 const fits=()=>user.shows.filter(x=>x.state==='open'&&(x.form==='any'||x.form===p.form))
 const sy=()=>p.form==='syllable'
 function saveLocal(){
 if(!root.isConnected)return
 if(localStorage.getItem(prefix()+key)!==stored)key=crypto.randomUUID()
 stored=JSON.stringify({p});localStorage.setItem(prefix()+key,stored)
 }
 function live(){
 preview.replaceChildren(picture(p,user.nick,true))
 if(step<0||step>4)return
 let {a,counts,text,ok}=check(p,i)
 meter.replaceChildren(el('strong',ok?'good':'',(ok?'✓ ':'')+text))
 if(sy())a.forEach((w,j)=>{
 let k=w.toLowerCase()
 function adjust(n){
 if(!/^[a-z’'-]+$/.test(k))return say('영어 낱말의 음절을 조절할 수 있어요.')
 s.beats[k]=Math.min(30,Math.max(1,counts[j]+n));live();saveLocal()
 }
 meter.append(box(w+' '+counts[j],btn('−',()=>adjust(-1)),btn('+',()=>adjust(1))))
 })
 }
 function choose(t){
 s.topic=t;s.art=topics[t][2];p.lines[0]=topics[t][0];saveLocal();go(0)
 }
 function insert(w){
 let x=inputs[i],v=x.value.trim(),str=v?v+(!sy()&&(i===1||i===2)?', ':' ')+w:w[0].toUpperCase()+w.slice(1)
 if(str.length>60)return say('한 줄은 60자까지 쓸 수 있어요.')
 x.value=p.lines[i]=str;live();saveLocal()
 }
 function chips(arr){
 return box(...arr.map(([w,k])=>btn([el('span','',w),el('small','',k.replaceAll('_',' '))],()=>insert(w),'chip')))
 }
 function coaching(){
 let tip=box(owl(2),stack(el('strong','pattern',sy()?targets[i]+'음절 · '+targets[i]+' Syllables':labels[i]),patterns[i]))
 if(sy())tip.lastChild.lastChild.textContent=['주인공을 소개해요.','어떤 모습인가요?','움직임을 떠올려요.','어떤 기분이 드나요?','다른 이름을 붙여요.'][i]+' 소리 내 읽고 ±로 맞춰요.'
 let dict=select('낱말 주제',topics.map(t=>t[0]),s.topic,t=>{s.topic=t;coaching();saveLocal()})
 help.replaceChildren(tip,box(h('낱말 상자'),dict))
 if(i===0)help.append(para('두 낱말짜리 이름도 좋아요.'),btn(topics[s.topic][0],()=>choose(s.topic)),btn('주제 다시 고르기',()=>go(-1)))
 else if(i===3)help.append(chips([['I feel','나는_느껴요'],['You make me','너는_나를…'],['I love','나는_좋아해요'],['My heart','내_마음은'],['so','정말'],['today','오늘'],['here','여기'],['you','너를']]),para('느낌과 감각'),chips([...feelings,...senses]))
 else{
 help.append(chips(bank(s.topic,i)))
 if(i===1)help.append(el('details','',el('summary','','느낌 더 보기'),chips(feelings)))
 if(i===2){
 let x=field('동사 원형 (run)'),out=box()
 x.oninput=()=>{out.replaceChildren();if(/^[a-z]+$/i.test(x.value))out.append(btn(makeIng(x.value),()=>insert(makeIng(x.value))))}
 help.append(para('동사 원형을 넣으면 -ing 모양을 제안해요.'),box(x,out))
 }
 }
 }
 function go(n){
 step=n;tools.replaceChildren();root.replaceChildren(box(h(show?.title||'시 쓰기 방'),show?.topic||'',link('내 시집','#book')))
 if(n===-2){
 root.append(h('어떤 다섯 줄을 쓸까요?'),el('div','split',...['word','syllable'].map((f,j)=>{
 let lines=examples[j]
 return el('section','paper example',h(j?'음절 시':'낱말 시'),lines.map((l,k)=>box(el('b','',j?targets[k]+'음절':labels[k]),el('span','',l))),btn(j?'음절 시 쓰기':'낱말 시 쓰기',()=>{p.form=f;go(-1)},'primary'))
 })))
 }else if(n===-1){
 let x=field('내가 정한 영어 주제',p.lines[0])
 root.append(box(owl(1),h('무엇을 시로 담을까요?'),x,btn('직접 쓰기',()=>{p.lines[0]=x.value;saveLocal();go(0)},'primary')),el('div','topics',topics.map(([w,k,a],t)=>btn([img('a'+a+'s'),el('span','',w),el('small','',k)],()=>choose(t)))))
 x.oninput=()=>{p.lines[0]=x.value;saveLocal()}
 }else{
 root.append(el('div','work',preview,tools))
 const actions=box(btn('이전',()=>go(n-1)),btn('저장만 하기',()=>save(false)),n===7?btn('전시회에 내기',()=>save(true),'primary'):btn(n===4?'제목 쓰기':n===5?'꾸미기':n===6?'마지막 확인':'다음 →',()=>go(n+1),'primary'))
 if(n<5){
 i=n
 let tabs=box(...p.lines.map((_,j)=>btn(j+1+'행',()=>go(j),j===n?'active':'')),btn(all?'한 줄씩':'다섯 줄 보기',()=>{all=!all;go(n)}))
 inputs=p.lines.map((l,j)=>{
 let x=field((j+1)+'행',l);x.lang='en';x.placeholder='예: '+examples[+sy()][j]
 x.oninput=()=>{p.lines[j]=x.value;live();saveLocal()}
 x.onfocus=()=>{if(i!==j){step=i=j;actions.lastChild.textContent=j===4?'제목 쓰기':'다음 →';coaching();live();Array.from(tabs.children).forEach((b,k)=>b.classList.toggle('active',k===j))}
 setTimeout(()=>{if(document.activeElement===x)x.scrollIntoView({block:'center'})},250)}
 x.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)go(j+1)}
 return x
 })
 actions.firstChild.onclick=()=>go(i-1);actions.lastChild.onclick=()=>go(i+1)
 tools.append(tabs,...(all?inputs:[inputs[i]]),actions,meter,help);coaching()
 }else if(n===5){
 let title=field('제목',p.title,40),note=field('시인의 말',p.note,200,'area')
 title.placeholder=p.lines[0]||'제목';title.oninput=()=>{p.title=title.value;saveLocal()}
 note.oninput=()=>{p.note=note.value;saveLocal()}
 tools.append(h('제목'),title,para('비워 두면 첫 줄이 제목이 돼요.'),h('시인의 말'),note,para('우리말이나 영어로 써도, 비워 둬도 좋아요.'),actions)
 }else if(n===6){
 tools.append(box(h('내 작품 꾸미기'),btn('어울리게 꾸미기',()=>{let a=topics[s.topic][2];Object.assign(s,{art:a,font:a%4,ink:4,box:0,frame:(s.frame+1)%6,align:0});saveLocal();go(6)})),actions)
 for(let [k,title,list] of [['art','그림',arts],['frame','액자',frames],['font','글씨',fonts],['ink','글자색',[['그림 색 (추천)',4],['먹색',0],['풀빛',1],['벽돌',2],['남색',3]]],['box','글 상자',boxes],['align','줄 맞춤',aligns]]){
 tools.append(el('strong','',title),box(...list.map((v,j)=>{
 let [t,val]=Array.isArray(v)?v:[v,j]
 let dot=k==='ink'?el('span','dot'):null
 if(dot){let [f,g]=val===4?palette[s.art]:[inks[val],'#fffaf0'];dot.style.background=f;dot.style.boxShadow='0 0 0 3px '+g+',0 0 0 4px #0004'}
 let b=btn(k==='art'?img('a'+j+'s',t):k==='font'?'Aa '+['단정한','튼튼한','타자기','손글씨','동글동글','우아한','흘림체','고전풍'][j]:[dot,t],()=>{s[k]=val;saveLocal();go(6)},s[k]===val?'active':'')
 if(k==='font'){b.style.fontFamily=t;b.style.fontSize=18*scales[j]+'px'}
 return b
 })))
 }
 }else{
 let shows=fits()
 if(!shows.some(x=>x.id===p.show))p.show=shows.length===1?shows[0].id:null
 tools.append(shows.length?el('p','notice','전시회에 내기를 눌러야 선생님이 볼 수 있어요.'):el('p','notice','지금은 이 시를 낼 수 있는 전시회가 없어요. 저장해 두고 나중에 내요.'),h('소리 내어 읽어 볼까요?'),speak(p),para(summary()),...p.lines.map((l,j)=>btn((j+1)+'행 · '+check(p,j).text,()=>go(j))),select('낼 전시회',['전시회 고르기',...shows.map(x=>x.title)],shows.findIndex(x=>x.id===p.show)+1,j=>{p.show=shows[j-1]?.id;saveLocal()}),actions)
 }
 live()
 }
 if(n!==6)window.scrollTo(0,0)
 }
 function summary(){
 return [p.lines.every(l=>l.trim())?'✓ 다섯 줄':'빈 줄을 채워요',p.lines.every((_,j)=>check(p,j).ok)?'✓ 모양':'모양을 살펴봐요',p.lines.every(l=>/^[A-Z]/.test(l))?'✓ 대문자':'첫 글자를 대문자로 해 볼까요?'].join(' · ')
 }
 async function save(submit){
 if(saving)return
 if(submit&&!p.lines.every(l=>l.trim()))return say('빈 줄을 채워 주세요.')
 if(submit&&!p.show)return say('낼 전시회를 골라 주세요.')
 if(submit&&summary()!=='✓ 다섯 줄 · ✓ 모양 · ✓ 대문자'&&!confirm(summary()+' 그래도 이대로 낼까요?'))return
 if(!submit&&['ok','wait'].includes(p.state))return say('내 시집에서 내리거나 마지막 확인에서 다시 내 주세요.')
 saving=true;saveLocal();root.inert=true
 try{
 if(p.id&&(await call('poem.mine')).find(q=>q.id===p.id)?.at!==p.at){
 if(!confirm('다른 창에서 바뀌었어요. 새 작품으로 따로 저장할까요?'))return
 delete p.id
 }
 let q=await call('poem.save',{id:p.id,show:p.show,form:p.form,title:p.title.trim()||p.lines[0].slice(0,40),note:p.note,style:s,lines:p.lines,submit})
 if(localStorage[prefix()+key]===stored)localStorage.removeItem(prefix()+key)
 if(!root.isConnected)return
 if(!submit){
 if(!p.lines.every(l=>l.trim())||!fits().length){location.hash='book';return say('내 시집에 저장했어요. 아직 선생님께 내지 않았어요.')}
 root.className='stack hung';root.replaceChildren(h('저장했어요. 아직 내지 않았어요.'),el('p','notice','전시회에 내기를 눌러야 선생님이 볼 수 있어요.'),picture(q,user.nick),box(link('전시회에 내러 가기','#write//'+q.id+'//send','primary'),link('더 고치기','#write//'+q.id,'button'),link('내 시집','#book','button')))
 return
 }
 root.className='stack hung';root.replaceChildren(h(q.state==='ok'?'전시관에 걸었어요.':'선생님이 확인하면 전시돼요.'),picture(q,user.nick),link('내 시집','#book','primary'))
 }finally{saving=false;root.inert=false}
 }
 go(step);return root
}
