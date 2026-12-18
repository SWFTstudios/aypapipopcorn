import {flick} from './motion.mjs'

// One animation loop per visible view. Pointer samples drive release velocity.
export function floatingBag(canvas,object,render,enabled=()=>true){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let velocity=0,drag=null,visible=false,raf=0,previous=0
 const base=object.position.y
 function tick(now){
  raf=0
  const dt=Math.min(.05,(now-previous)/1000)
  previous=now
  if(!visible||!enabled())return
  if(motion.matches)velocity=0
  if(!drag&&Math.abs(velocity)>.01){
   object.rotation.y+=velocity*dt
   velocity*=Math.exp(-1.85*dt)
  }
  object.position.y=base+(motion.matches?0:.046*Math.sin(now*.00165+base))
  render()
  if(!motion.matches)raf=requestAnimationFrame(tick)
 }
 function start(){if(!raf)raf=requestAnimationFrame(tick)}
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(visible)start()
 }).observe(canvas)
 motion.addEventListener('change',start)
 canvas.addEventListener('pointerdown',e=>{
  velocity=0
  drag=e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,time:e.timeStamp,v:0}:null
  if(drag)canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  object.rotation.y+=dx*.016
  drag.v=flick(drag.v,dx,e.timeStamp-drag.time)
  drag.time=e.timeStamp;drag.x=e.clientX
  if(motion.matches)render()
 })
 function end(e){
  if(drag?.id!==e.pointerId)return
  if(e.type==='pointerup'&&e.timeStamp-drag.time<90&&!motion.matches)velocity=drag.v
  drag=null
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,end)
 return ()=>{velocity=0;start()}
}

// Share one WebGL context across all gallery cards. Keep the original image
// in the scroll track to preserve sizing, accessibility and fallback art.
export function galleries(T,pouch,maps,scene){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setSize(432,528,false)
 const camera=new T.PerspectiveCamera(32,432/528,.1,30)
 camera.position.z=5.85
 const studio=new T.Scene()
 for(const child of scene.children)if(child.isLight)studio.add(child.clone())
 const bag=new T.Group()
 const material=new T.MeshStandardMaterial({map:maps[0],side:T.DoubleSide,roughness:.4,metalness:.09})
 for(const a of [0,Math.PI]){
  const face=new T.Mesh(pouch,material)
  face.rotation.y=a;bag.add(face)
 }
 studio.add(bag)
 document.querySelectorAll('#lineup .slides').forEach((slides,i)=>{
  const image=slides.querySelector('img')
  const canvas=document.createElement('canvas')
  canvas.width=432;canvas.height=528
  canvas.tabIndex=0
  canvas.setAttribute('aria-label','Spin bag with left and right arrows')
  const ctx=canvas.getContext('2d')
  const pose=new T.Group()
  pose.rotation.set(.09,-.31,-.065,'YXZ')
  pose.position.y=.01*i
  const draw=()=>{
   material.map=maps[i]
   bag.rotation.copy(pose.rotation)
   bag.position.copy(pose.position)
   renderer.render(studio,camera)
   ctx.clearRect(0,0,432,528)
   ctx.drawImage(renderer.domElement,0,0)
   image.style.opacity='0'
  }
  canvas.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return
   e.stopPropagation();e.preventDefault()
   pose.rotation.y+=e.key==='ArrowRight'?.32:-.32
   draw()
  }
  slides.prepend(canvas)
  floatingBag(canvas,pose,draw)
  renderer.domElement.addEventListener('webglcontextlost',()=>{
   image.style.opacity='';canvas.remove()
  })
 })
}
