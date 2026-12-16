
export const normalize=s=>String(s??'').trim().replace(/\.+$/,'').trim().toLowerCase()
export function judge(q,a){
 if(q.type==='poll')return null
 if(a==null||a==='')return false
 switch(q.type){
 case 'quiz':case 'hint':case 'truefalse':return Number.isInteger(a)&&!!q.options[a]?.correct
 case 'type':return q.accepted.some(v=>normalize(v)&&normalize(v)===normalize(a))
 case 'puzzle':return Array.isArray(a)&&a.length===q.items.length&&a.every((v,i)=>v===q.items[i])
 case 'slider':return typeof a==='number'&&a>=q.slider.min&&a<=q.slider.max&&Math.abs(a-q.slider.answer)<=q.slider.tolerance+1e-9
 default:return false
 }
}
export const correctAnswer=q=>q.options?q.options.findIndex(o=>o.correct):q.accepted?.[0]??q.items??q.slider?.answer
export const correctText=q=>q.type==='poll'?'설문':q.options?q.options.filter(o=>o.correct).map(o=>o.text).join(' / '):q.items?q.items.join(' → '):q.accepted?q.accepted.join(' / '):String(q.slider.answer)+(q.slider.tolerance?' ± '+q.slider.tolerance:'')
export function publicQuestion(q,order=q.items){
 const {id,type,text,timeLimit,image,points}=q, out={id,type,text,timeLimit,image,points}
 if(q.clues)out.clues=q.clues.slice()
 if(q.options)out.options=q.options.map(({text})=>({text}))
 if(q.items){out.items=order.slice();if(judge(q,out.items))out.items.push(out.items.shift())}
 if(q.slider){const {min,max,step}=q.slider;out.slider={min,max,step}}
 return out
}
