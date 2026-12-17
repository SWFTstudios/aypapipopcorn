export function fly({T,pouch,gold,small,big,corn,rand}){
 const $=s=>document.querySelector(s)
 const stage=$('.journey'),frame=$('.frame'),canvas=$('#flight')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 if(motion.matches)return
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
  open.setZ(i,(.59+.016*Math.sin(x*19+y*5)+.012*Math.cos(23*y+x*3))*radius)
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
 const sky=[[-.87,.13,.105],[-.55,-.13,.041],[-.69,-.61,.093],[-.39,-.49,.025],[.76,.04,.059],[.49,-.43,.034],[.94,-.6,.145],[.58,-.77,.04],[-.97,-.85,.053],[.94,.43,.032],[-.61,-.37,.022],[.47,.02,.027]].map(([x,y,k],i)=>{
  const o=new T.Mesh(i%2?small:big,surface)
  camera.add(o)
  return {o,x,y,k}
 })
 const field=new T.InstancedMesh(small,surface,320)
 const item=new T.Object3D()
 const kernels=[]
 // Stagger the layers so the camera follows a clear, curved channel.
 for(let j=0;j<20;j++){
  const y=1.22-j*.132
  for(let i=0;i<15;i++){
   const phi=tau*(i+rand()*.7)/15+j*.63
   const size=.098+rand()*.042
   const r=(i%3===0?.51:.698)+rand()*.06
   kernels.push({x:r*.91*Math.cos(phi),y:y+.07*rand(),z:r*.5*Math.sin(phi),size,phi,twist:rand()*tau})
   field.setColorAt(kernels.length-1,new T.Color().setScalar(.72+.28*rand()))
  }
 }
 field.count=kernels.length;field.frustumCulled=false;pack.add(field)
 const close=[]
 for(let i=0;i<14;i++){
  const a=2.4*i
  const o=new T.Mesh(big,surface)
  o.rotation.set(a,i*.8,i*2)
  o.position.set(.228*Math.cos(a),1.22-i*.18,.232*Math.sin(a))
  o.scale.setScalar(.099+rand()*.038)
  pack.add(o);close.push(o)
 }
 const title=$('.billboard'),hint=$('.invite'),skip=$('.skip'),exit=$('.outro'),header=$('.frame header')
 const track=$('.track')
 let last=-1,raf=0
 function draw(){
  raf=0
  const t=T.MathUtils.clamp(-stage.getBoundingClientRect().top/(stage.offsetHeight-frame.offsetHeight),0,1)
  if(last===t)return
  last=t
  const aspect=camera.aspect
  const start=Math.max(6.55,3.99/aspect)
  const rise=s(t,0,.33),dive=s(t,.27,.515),finish=s(t,.855,.993)
  const angle=lerp(.055,Math.PI/2,rise)
  const opening=s(t,.035,.24)
  const travel=T.MathUtils.clamp((t-.515)/.43,0,1)
  const target=lerp(.49,1.32,rise)
  const distance=lerp(lerp(start,Math.max(2.53,1.75/aspect),rise),.63,dive)
  const bend=s(t,.43,.54)
  camera.fov=42+39*s(t,.28,.55)
  camera.updateProjectionMatrix()
  camera.position.set(.029*bend*Math.sin(travel*tau),target+distance*Math.sin(angle)-3.73*travel,distance*Math.cos(angle)+.025*bend*Math.sin(travel*tau*2))
  camera.rotation.set(-angle,0,.17*Math.sin(travel*tau)*bend,'XYZ')
  pack.rotation.set(0,-.18*(1-rise),-.135*(1-rise))
  for(const obj of skins)obj.morphTargetInfluences[0]=opening
  lamp.intensity=.065*bend
  const burst=s(t,0,.22)
  sky.forEach(({o,x,y,k},i)=>{
   const d=3.4-i%3*.48
   const h=d*Math.tan(camera.fov*Math.PI/360)
   o.position.set(x*h*aspect*(1+burst*2.7),y*h*(1+burst*2),-d)
   o.scale.setScalar(h*k*2*Math.min(1,aspect*1.27)*(1+burst))
   o.rotation.set(i*1.7+t*6,i+t*9,i*3-t*8)
   o.visible=burst<1
  })
  field.visible=t>.04
  const fill=s(t,.12,.242)
  kernels.forEach(({x,y,z,size,phi,twist},i)=>{
   item.position.set(x,y,z*opening)
   item.rotation.set(phi+t*.42,twist+t,phi+twist)
   item.scale.set(size,size*.92,size*1.09).multiplyScalar(fill)
   item.updateMatrix()
   field.setMatrixAt(i,item.matrix)
  })
  field.instanceMatrix.needsUpdate=true
  close.forEach((o,i)=>{o.visible=t>.16;o.scale.setScalar((.106+.013*Math.cos(i))*s(t,.16,.245));o.rotation.y=i*.8+t*2})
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
 document.documentElement.classList.add('flying')
 resize()
 addEventListener('scroll',()=>{if(!raf&&!motion.matches)raf=requestAnimationFrame(draw)},{passive:true})
 new ResizeObserver(()=>{if(!motion.matches)resize()}).observe(frame)
 motion.addEventListener('change',()=>document.documentElement.classList.toggle('flying',!motion.matches))
}
