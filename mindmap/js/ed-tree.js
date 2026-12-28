export function parse(text){
 const result=[],stack=[{indent:-1,children:result}]
 for(const row of text.split(/\r?\n/)){
  if(!row.trim())continue
  const indent=row.match(/^\s*/)[0].replaceAll('\t','  ').length
  while(stack.at(-1).indent>=indent)stack.pop()
  const node={text:row.trim(),children:[]}
  stack.at(-1).children.push(node);stack.push({...node,indent})
 }
 return result
}
export function outline(s,id='root',writing=false){
 const lines=[]
 function visit(i,d,num){
  const n=s.view.get(i)
  if(!n)return
  const prefix='  '.repeat(d)
  lines.push(prefix+(writing&&d===1?num+'. ':'')+[n.emoji,n.text].filter(Boolean).join(' ').replace(/\n/g,' '))
  if(writing&&n.note)lines.push(prefix+'  '+n.note.trim().replace(/([^.!?。])$/,'$1.'))
  s.kids.get(i)?.forEach((x,j)=>visit(x.id,d+1,j+1))
 }
 visit(id,0)
 return lines.join('\n')
}
