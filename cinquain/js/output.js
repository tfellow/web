import {el,stack,h,para,clean,fonts,scales,look,rgba} from './ui.js?v=3'
export function pages(poems,title,mode=0,name=0){
 let root=el('div','prints'),count=[1,2,4,1][mode]
 function page(...items){root.append(el('section','sheet n'+count,items))}
 const author=p=>[p.nick,[p.number,p.name].filter(Boolean).join(' '),''][name]
 if(mode===3){
 page(el('h1','',title),para('MY Cinquain'))
 for(let i=0;i<poems.length;i+=15)page(stack(h('차례'),...poems.slice(i,i+15).map((p,j)=>el('div','toc',i+j+1+'. '+(p.title||p.lines[0])+' · '+author(p)))))
 }
 for(let i=0;i<poems.length;i+=count)page(...poems.slice(i,i+count).map((p,j)=>{
 let card=el('article','',h(p.title||p.lines[0]),p.lines.map(l=>el('div','',l)),para(author(p)),mode===3?i+j+1:'')
 card.style.fontFamily='"'+fonts[clean(p).font]+'",serif'
 if(Math.max(...p.lines.map(l=>l.length),p.title.length)>25)card.className='long'
 return card
 }))
 return root
}
export async function png(p){
 let s=clean(p),a=new Image();a.src='assets/a'+s.art+'.webp';await a.decode()
 await Promise.all(['74px "'+fonts[s.font]+'"','bold 54px Lora','44px Lora'].map(f=>document.fonts.load(f).catch(()=>[])))
 let c=el('canvas');c.width=1600;c.height=1600
 let g=c.getContext('2d');g.fillStyle=['#895028','#fff','#ad883c','#f6ecd5','#fff','#fff'][s.frame];g.fillRect(0,0,1600,1600)
 let m=s.frame===5?0:45;g.drawImage(a,m,m,1600-m*2,1600-m*2)
 let k=look(s)
 if(k.alpha){g.save();g.beginPath();g.roundRect(150,300,1300,1000,48);g.clip();g.filter='blur('+s.box*3+'px)';g.drawImage(a,m,m,1600-m*2,1600-m*2);g.filter='none';g.fillStyle=rgba(k.halo,k.alpha);g.fill();g.restore()}
 // 글자 둘레에 그림과 어울리는 테두리 빛을 먼저 그리고 그 위에 글자를 쓴다
 g.lineJoin='round';g.fillStyle=k.fill
 const say=(t,x,y,w,size)=>{g.save();g.shadowColor=k.glow;g.shadowBlur=size*.5;g.strokeStyle=k.halo;g.lineWidth=size*.12;g.strokeText(t,x,y,w);g.restore();g.fillText(t,x,y,w)}
 g.textAlign='center';g.font='bold 54px Lora,Georgia';say(p.title,800,420,1200,54)
 let size=74*scales[s.font];g.font=size+'px "'+fonts[s.font]+'",Georgia';g.textAlign=s.align?'left':'center'
 p.lines.forEach((l,i)=>say(l,s.align?200+(s.align===2?60*i:0):800,575+i*130,s.align===2?960:1200,size))
 g.textAlign='center';g.font='44px Lora,Georgia';say(p.nick,800,1220,1160,44)
 let link=el('a');link.href=c.toDataURL();link.download='My-Cinquain.png';link.click()
}
