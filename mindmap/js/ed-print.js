import {best,render} from './draw.js'
export function smallPrint(nodes,opts){
  return 17*(opts.paper==='a3'?best(nodes,opts,1120,730):best(nodes,opts,780,500)).zoom<7
}
export async function printMaps(maps,{paper='a4',names}={}){
  await document.fonts.ready
  const frame=document.createElement('iframe')
  frame.style.cssText='position:fixed;left:-200vw;top:0;width:100vw;height:100vh;border:none'
  document.body.append(frame)
  const doc=frame.contentDocument,win=frame.contentWindow
  const style=doc.createElement('style')
  style.textContent='@page{size:'+(paper==='a3'?'A3':'A4')+' landscape;margin:9mm} body{margin:0;font:12pt sans-serif}section{height:98vh;display:flex;flex-direction:column;break-inside:avoid}section+section{break-before:page}header{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:2mm}img{width:100%;flex:1;min-height:0;object-fit:contain}'
  doc.head.append(style)
  const canvas=document.createElement('canvas')
  for(const m of maps){
    const page=doc.createElement('section'),header=doc.createElement('header'),img=doc.createElement('img')
    header.textContent=[m.title,m.sub].filter(Boolean).join('   ·   ')
    page.append(header,img);doc.body.append(page)
    // 토너를 아끼려고 흰 바탕에 찍는다. 바탕이 어두운 칠판·밤하늘은 깔끔 모습으로 (Claude)
    const s=best(m.nodes,{look:['chalk','space'].includes(m.look)?'clean':m.look,shape:m.shape,names:m.names||names},3104,1914)
    s.p={...s.p,bg:'#ffffff'}
    render(canvas,s,3200,2010,48,4)
    img.src=canvas.toDataURL()
    await img.decode()
  }
  win.onafterprint=()=>setTimeout(()=>frame.remove(),500)
  win.print()
  return frame
}
