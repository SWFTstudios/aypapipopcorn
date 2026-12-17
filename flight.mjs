import {createPlay} from './play.mjs'
export function fly({T,pouch,gold,small,big,corn,rand,maps}){
 const $=s=>document.querySelector(s)
 const stage=$('.journey'),frame=$('.frame'),canvas=$('#flight')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const camera=new T.PerspectiveCamera(42,1,.018,25)
 const world=new T.Scene(),pack=new T.Group()
 const {smoothstep:s,lerp}=T.MathUtils
 const tau=Math.PI*2
 world.add(camera,pack,new T.HemisphereLight(0xfff8eb,0xffd2a0,1.55))
 for(const [color,intensity,x,y,z] of [[0xfff5dc,2.36,-4,6,5],[0xffdc83,2.8,4,2,-4],[0xffffff,.57,5,0,2]]){
  const light=new T.DirectionalLight(color,intensity)
  light.position.set(x,y,z)
  world.add(light)
 }
 const lamp=new T.PointLight(0xffe2ac,.24,1.6)
 camera.add(lamp)
 // Open the crimped seams by blending toward a second pouch shape.
 const shell=pouch.clone(),open=shell.attributes.position.clone()
 for(let i=0;i<open.count;i++){
  const x=open.getX(i),y=open.getY(i),z=open.getZ(i)
  const u=shell.attributes.uv.getX(i)*2-1
  const radius=Math.sqrt(Math.max(0,1-u*u))
  open.setZ(i,(.84+.016*Math.sin(x*19+y*5)+.012*Math.cos(23*y+x*3))*radius)
 }
 shell.morphAttributes.position=[open]
 const skins=[]
 for(const rotation of [0,Math.PI]){
  for(const mat of [new T.MeshStandardMaterial({map:gold,metalness:.1,roughness:.38}),new T.MeshStandardMaterial({color:0xb29166,side:T.BackSide,metalness:.34,roughness:.43})]){
   const sheet=new T.Mesh(shell,mat)
   sheet.rotation.y=rotation;pack.add(sheet);skins.push(sheet)
  }
 }
 const surface=new T.MeshStandardMaterial({...corn,color:0xfffcef})
 const shop=$('.shop'),doodles=$('.doodles')
 const field=new T.InstancedMesh(small,surface,850)
 const item=new T.Object3D()
 const kernels=[]
 // Confine each ring to the elliptical pouch. The center parts only near the lens.
 for(let j=0;j<29;j++){
  const y=1.096-j*.16
  for(let i=0;i<28;i++){
   const band=i<16?0:i<25?1:2
   const phi=tau*(i+rand()*.56)/[16,9,3][band]+j*2.32
   const size=.118+rand()*.036
   const r=[.714,.414,.121][band]+rand()*.04
   kernels.push({x:r*.92*Math.cos(phi),y:y+.026*rand(),z:r*.81*Math.sin(phi),size,phi,twist:rand()*tau,band})
   field.setColorAt(kernels.length-1,new T.Color().setScalar(.67+.32*rand()))
  }
 }
 field.count=kernels.length;field.frustumCulled=false;pack.add(field)
 const close=[]
 for(let i=0;i<18;i++){
  const a=2.4*i
  const o=new T.Mesh(big,surface)
  o.rotation.set(a,i*.8,i*2)
  o.position.set(.243*Math.cos(a),1.086-i*.165,.245*Math.sin(a))
  pack.add(o);close.push(o)
 }
 const floor=new T.Mesh(new T.CircleGeometry(1,72),new T.MeshBasicMaterial({color:0xb97928,side:T.DoubleSide}))
 floor.rotation.x=-Math.PI/2
 floor.position.y=-1.24
 floor.scale.y=.84
 pack.add(floor)
 const play=createPlay({T,world,camera,renderer,skins,floor,small,corn,rand,maps,frame,motion,pack})
 const title=$('.billboard'),hint=$('.invite'),skip=$('.skip'),exit=$('.outro'),header=$('.frame header')
 const track=$('.track'),story=$('.benefits'),panels=Array.from(story.children)
 const home=story.parentNode,afterStory=story.nextSibling
 function layoutStory(){
  stage.classList.toggle('still',motion.matches)
  if(motion.matches)home.insertBefore(story,afterStory)
  else frame.insertBefore(story,skip)
 }
 // Spend the extra scroll distance inside the bag, keeping the approach
 // and exit at their original speeds. All cues reverse on upward scroll.
 function cameraTime(progress){
  const extra=1.35,from=.45,to=.88
  const distance=progress*(4.1+extra)
  const portion=T.MathUtils.clamp((distance-4.1*from)/(4.1*(to-from)+extra),0,1)
  return (distance-extra*portion)/4.1
 }
 function showBenefits(t){
  const focus=s(t,.435,.49)*(1-s(t,.846,.892))
  canvas.style.filter=focus?'blur('+(Math.min(12,frame.clientWidth*.017)*focus).toFixed(2)+'px)':'none'
  canvas.style.transform=focus?'scale('+(1+focus*.065)+')':'none'
  story.style.setProperty('--shade',focus)
  panels.forEach((panel,i)=>{
   const start=.457+i*.14
   // Neighbors travel together, so stopping between beats never leaves an empty screen.
   const enter=i?s(t,start-.032,start+.032):s(t,start,start+.03)
   const leave=i===2?s(t,start+.109,start+.14):s(t,start+.108,start+.172)
   const lift=1-enter-leave
   const edge=(i===0&&lift>0)||(i===2&&lift<0)
   panel.style.setProperty('--show',edge?enter-leave:1-s(Math.abs(lift),.36,.95))
   panel.style.setProperty('--lift',(lift*(edge?14:65))+'svh')
   panel.style.setProperty('--zoom',1-Math.abs(lift)*.24)
  })
 }
 let last=-1,raf=0,shown=-1,before=0
 // Phone scrolling reports position in uneven bursts. Glide toward the scroll position so the camera moves steadily.
 function draw(now=performance.now()){
  raf=0
  const goal=motion.matches?0:T.MathUtils.clamp(-stage.getBoundingClientRect().top/(stage.offsetHeight-frame.offsetHeight),0,1)
  const gap=Math.min(.1,(now-before)/1000||.016)
  before=now
  if(shown<0||motion.matches||Math.abs(goal-shown)>.2)shown=goal
  else shown+=(goal-shown)*(1-Math.exp(-gap*14))
  if(Math.abs(goal-shown)<.00015)shown=goal
  else raf=requestAnimationFrame(draw)
  const progress=shown
  const t=cameraTime(progress)
  if(last===t)return
  last=t
  const aspect=camera.aspect
  const wide=matchMedia('(min-width:900px) and (min-aspect-ratio:11/10) and (min-height:540px)').matches
  const start=wide?Math.max(6.64,8.4/aspect):Math.max(10.45,4.76/aspect)
  const framing=1-s(t,0,.205)
  const w=frame.clientWidth,h=frame.clientHeight
  camera.setViewOffset(w,h,-w*(wide?.205:0)*framing,-h*(wide?.04:.014)*framing,w,h)
  const rise=s(t,0,.33),dive=s(t,.27,.515),finish=s(t,.855,.993)
  const angle=lerp(.245,Math.PI/2,rise)
  const opening=1
  pack.visible=t>=.115
  const travel=T.MathUtils.clamp((t-.515)/.43,0,1)
  const target=lerp(.004,1.32,rise)
  const distance=lerp(lerp(start,Math.max(2.85,1.83/aspect),rise),.63,dive)
  const bend=s(t,.43,.54)
  camera.fov=42+39*s(t,.28,.55)
  camera.updateProjectionMatrix()
  camera.position.set(.029*bend*Math.sin(travel*tau),target+distance*Math.sin(angle)-3.83*travel,distance*Math.cos(angle)+.025*bend*Math.sin(travel*tau*2))
  camera.rotation.set(-angle,0,.17*Math.sin(travel*tau)*bend,'XYZ')
  pack.rotation.set(0,-.10*(1-rise),-.04*(1-rise)-.044*framing)
  for(const obj of skins)obj.morphTargetInfluences[0]=opening
  lamp.intensity=.065*bend
  floor.visible=t<.33;floor.scale.set(.93,.78*opening,1)
  field.visible=pack.visible
  const fill=s(t,.115,.175)
  const extend=s(t,.303,.33)
  kernels.forEach(({x,y,z,size,phi,twist,band},i)=>{
   const pass=s(y-camera.position.y,-.64,-.22)
   const shift=band===2?.19*pass:0
   item.position.set(x+shift*Math.cos(phi),y,z+shift*Math.sin(phi))
   item.rotation.set(phi+t*.42,twist+t,phi+twist)
   const inside=y>=-1.1?fill:extend
   item.scale.set(size,size*.92,size*1.02).multiplyScalar(inside)
   item.updateMatrix()
   field.setMatrixAt(i,item.matrix)
  })
  field.instanceMatrix.needsUpdate=true
  close.forEach((o,i)=>{
   o.visible=pack.visible
   o.scale.setScalar((.106+.013*Math.cos(i))*(o.position.y>=-1.10?fill:extend))
   o.rotation.y=i*.8+t*2
  })
  shop.style.opacity=1-s(t,0,.065)
  if(doodles)doodles.style.opacity=1-s(t,0,.09)
  shop.inert=t>.05
  skip.style.visibility=t<.08?'hidden':'visible'
  title.style.opacity=1-s(t,.01,.135)
  title.style.transform='scale('+(1+rise)+')'
  hint.style.opacity=1-s(t,0,.055)
  header.style.opacity=1-s(t,.07,.2)
  header.inert=t>.18
  skip.style.opacity=1-s(t,.79,.91)
  skip.inert=t>.88
  skip.style.textShadow=t>.23?'0 1px 5px #311':'none'
  canvas.style.opacity=1-finish
  exit.style.opacity=s(t,.884,.98)
  exit.inert=t<.94
  exit.style.transform='scale('+(.63+.37*finish)+')'
  track.style.transform='scaleX('+progress+')'
  showBenefits(t)
  play(t)
  renderer.render(world,camera)
 }
 function resize(){
  const w=frame.clientWidth,h=frame.clientHeight
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(2400000/(w*h))))
  renderer.setSize(w,h,false)
  camera.aspect=w/h
  last=-1;draw()
 }
 function switchPack(){
  for(const skin of skins)if(skin.material.map)skin.material.map=maps[chosen]
  surface.color.set([0xfffcef,0xed9d52,0xffdb86][chosen])
  last=-1;draw()
 }
 addEventListener('flavorchange',switchPack)
 document.documentElement.classList.add('flying')
 layoutStory()
 resize();switchPack()
 addEventListener('scroll',()=>{if(!raf&&!motion.matches){before=performance.now();raf=requestAnimationFrame(draw)}},{passive:true})
 new ResizeObserver(resize).observe(frame)
 motion.addEventListener('change',()=>{layoutStory();resize()})
}
