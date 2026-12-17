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
 const shop=$('.shop')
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
 const title=$('.billboard'),hint=$('.invite'),skip=$('.skip'),exit=$('.outro'),header=$('.frame header')
 const track=$('.track')
 let last=-1,raf=0
 function draw(){
  raf=0
  const t=motion.matches?0:T.MathUtils.clamp(-stage.getBoundingClientRect().top/(stage.offsetHeight-frame.offsetHeight),0,1)
  if(last===t)return
  last=t
  const aspect=camera.aspect
  const start=Math.max(8.54,4.72/aspect)
  const rise=s(t,0,.33),dive=s(t,.27,.515),finish=s(t,.855,.993)
  const angle=lerp(.055,Math.PI/2,rise)
  const opening=s(t,.018,.18)
  const travel=T.MathUtils.clamp((t-.515)/.43,0,1)
  const target=lerp(-.035,1.32,rise)
  const distance=lerp(lerp(start,Math.max(2.85,1.83/aspect),rise),.63,dive)
  const bend=s(t,.43,.54)
  camera.fov=42+39*s(t,.28,.55)
  camera.updateProjectionMatrix()
  camera.position.set(.029*bend*Math.sin(travel*tau),target+distance*Math.sin(angle)-3.83*travel,distance*Math.cos(angle)+.025*bend*Math.sin(travel*tau*2))
  camera.rotation.set(-angle,0,.17*Math.sin(travel*tau)*bend,'XYZ')
  pack.rotation.set(0,-.10*(1-rise),-.083*(1-rise))
  for(const obj of skins)obj.morphTargetInfluences[0]=opening
  lamp.intensity=.065*bend
  floor.visible=t>.135&&t<.33;floor.scale.set(.93,.78*opening,1)
  field.visible=t>.135
  const fill=s(t,.135,.185)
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
   o.visible=t>.15
   o.scale.setScalar((.106+.013*Math.cos(i))*(o.position.y>=-1.10?fill:extend))
   o.rotation.y=i*.8+t*2
  })
  shop.style.opacity=1-s(t,0,.065)
  shop.inert=t>.05
  skip.style.visibility=t<.08?'hidden':'visible'
  title.style.opacity=1-s(t,.01,.135)
  title.style.transform='translate(-50%,'+(-rise*110)+'%) rotate(-4deg) skew(-5deg) scale('+(1+rise)+')'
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
  track.style.transform='scaleX('+t+')'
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
  if(!motion.matches){
   canvas.getAnimations().forEach(a=>a.cancel())
   canvas.animate([{transform:'translateX(7%) rotate(4deg)',opacity:.55},{transform:'none',opacity:1}],{duration:310,easing:'ease-out'})
  }
  last=-1;draw()
 }
 addEventListener('flavorchange',switchPack)
 document.documentElement.classList.add('flying')
 stage.classList.toggle('still',motion.matches)
 resize();switchPack()
 addEventListener('scroll',()=>{if(!raf&&!motion.matches)raf=requestAnimationFrame(draw)},{passive:true})
 new ResizeObserver(resize).observe(frame)
 motion.addEventListener('change',()=>{stage.classList.toggle('still',motion.matches);resize()})
}
