import {$,settings} from './ui.js'
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let cleanup,serial=0
export function dispose(){
 serial++;cleanup?.();cleanup=null
}
motion.addEventListener('change',()=>{dispose();decorate()})
export async function decorate(){
 const host=$('[data-scene]')
 if(!host||host.dataset.scene==='login'||settings.light||motion.matches||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2||navigator.connection?.saveData||!navigator.onLine)return
 const id=++serial
 try{
   const canvas=document.createElement('canvas')
   const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true})
   if(!gl)return
   const T=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js')
   if(id!==serial||!host.isConnected)return
   const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
   const camera=new T.OrthographicCamera(-5,5,4,-4,.1,80)
   camera.position.z=16
   const scene=new T.Scene(),group=new T.Group(),tiles=[]
   scene.add(group,new T.HemisphereLight(0xfffaff,0xb3a5ff,1.85))
   const sun=new T.DirectionalLight(0xfff2dc,2.45)
   sun.position.set(-4,7,5);scene.add(sun)
   const rim=new T.DirectionalLight(0xffa2ee,2.2)
   rim.position.set(3,1,-3);scene.add(rim)
   const mat=color=>new T.MeshStandardMaterial({color,roughness:.28,metalness:.13})
   function mesh(parent,geo,m,x=0,y=0,z=0){
     const obj=new T.Mesh(geo,m)
     obj.position.set(x,y,z);parent.add(obj);return obj
   }
   const gold=mat(0xffb121)
   if(host.classList.contains('reward')){
     const pts=[[0,-2.4],[1.5,-2.4],[1.5,-2.1],[.45,-1.7],[.3,-1],[.55,-.6],[1.15,-.25],[1.65,.55],[1.88,1.85],[1.93,2.1],[1.78,2.1],[1.65,.75],[0,-.4]]
     mesh(group,new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),56),gold)
     for(const sign of [-1,1])mesh(group,new T.TorusGeometry(.9,.16,12,48),gold,sign*1.7,.95).scale.y=1.12
     group.rotation.x=.15
   }else{
     mesh(group,new T.SphereGeometry(2.32,48,32),mat(0x9264ff))
     const ring=mesh(group,new T.TorusGeometry(3.65,.105,12,90),gold)
     ring.rotation.order='ZXY';ring.rotation.z=.42;ring.rotation.x=1.31
     mesh(group,new T.SphereGeometry(.18,20,12),mat(0xc2ec91),2.95,1.82,.2)
   }
   const letters=[...host.querySelectorAll('.tile')]
   for(const [i,el] of letters.entries()){
     const shape=new T.Shape()
     const d=.79,r=.32
     shape.moveTo(-d+r,-d);shape.lineTo(d-r,-d);shape.quadraticCurveTo(d,-d,d,-d+r)
     shape.lineTo(d,d-r);shape.quadraticCurveTo(d,d,d-r,d);shape.lineTo(-d+r,d)
     shape.quadraticCurveTo(-d,d,-d,d-r);shape.lineTo(-d,-d+r);shape.quadraticCurveTo(-d,-d,-d+r,-d)
     const tile=new T.Group()
     scene.add(tile)
     mesh(tile,new T.ExtrudeGeometry(shape,{depth:.38,bevelThickness:.14,bevelSize:.14,bevelSegments:5}),mat([0x3299ff,0xffa317,0xff4eab][i]))
     const face=document.createElement('canvas');face.width=face.height=192
     const c=face.getContext('2d')
     c.font='900 144px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
     c.shadowBlur=4;c.shadowOffsetY=6;c.shadowColor='#22104a66';c.fillText(el.textContent,96,104)
     const tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace
     mesh(tile,new T.PlaneGeometry(1.74,1.74),new T.MeshBasicMaterial({map:tex,transparent:true}),0,0,.535)
     tile.position.set([-3.22,3.04,2.52][i],0,3.1)
     tile.rotation.z=[.29,-.24,-.19][i]
     tile.scale.setScalar(i===2?.66:1)
     tiles.push(tile)
   }
   function resize(){
     const {clientWidth:w,clientHeight:h}=host
     if(!w||!h)return
     camera.top=5*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix()
     renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false)
   }
   host.append(canvas)
   const obs=new ResizeObserver(resize)
   obs.observe(host);resize()
   let frame
   function draw(ms){
     const t=ms*.001
     if(!document.hidden){
       group.rotation.y=.14*Math.sin(t*.7)
       group.position.y=.11*Math.sin(t)
       tiles.forEach((tile,i)=>{
         tile.position.y=[1.5,-1.55,2.32][i]+.19*Math.sin(t*1.4+i*2)
         tile.rotation.y=.25*Math.sin(t+i)+.06
         tile.rotation.x=.18*Math.cos(t*.7+i)
       })
       renderer.render(scene,camera)
     }
     frame=requestAnimationFrame(draw)
   }
   cleanup=()=>{
     cancelAnimationFrame(frame);obs.disconnect()
     host.classList.remove('ready');canvas.remove()
     scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
     renderer.dispose();renderer.forceContextLoss()
   }
   canvas.addEventListener('webglcontextlost',()=>{if(id===serial)dispose()})
   draw(0);host.classList.add('ready')
 }catch{if(id===serial)dispose()}
}
