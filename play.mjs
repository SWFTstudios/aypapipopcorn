import {deviceControl,flick} from './motion.mjs'
import {dt,advance,createBatch,toss,refill} from './kernels.mjs'

// One continuous carousel coordinate. Each flavor keeps its own contents
// even while it is offscreen. The scroll camera shares the same scene.
export function createPlay({T,world,camera,renderer,skins,floor,small,corn,rand,maps,frame,motion,pack}){
 const hit=frame.querySelector('#play'),tools=frame.querySelector('.playtools')
 const more=frame.querySelector('#refill'),hint=frame.querySelector('#gesture')
 const {clamp,smoothstep:s}=T.MathUtils
 const seed=createBatch(rand),item=new T.Object3D()
 for(let i=0;i<90;i++)advance(seed,-.04)
 function fresh(){
  return seed.pieces.map(p=>({...p,phase:p.phase==='in'?'in':'gone',vx:0,vy:0,vz:0,spin:0}))
 }
 const capacity=fresh().filter(p=>p.phase==='in').length
 const bags=maps.map((map,i)=>{
  const group=new T.Group(),shell=new T.Group()
  for(const skin of skins){
   const face=skin.clone()
   face.material=skin.material.clone()
   if(face.material.map)face.material.map=map
   face.morphTargetInfluences[0]=1
   shell.add(face)
  }
  const base=floor.clone()
  base.scale.set(.93,.78,1);shell.add(base)
  const material=new T.MeshStandardMaterial({...corn,color:[0xfffcef,0xed9d52,0xffdb86][i]})
  const mesh=new T.InstancedMesh(small,material,seed.pieces.length)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  group.add(mesh,shell);world.add(group)
  return {mesh,shell,group,pieces:fresh(),queue:0,random:rand,yaw:0,velocity:0,gravity:0,tilt:0,spin:0,bounce:0,vy:0,
   tip:0,hold:0,awake:0,empty:false,pouring:0,left:capacity}
 })
 let pos=chosen,goal=chosen,speed=0,t=0,drag=null,raf=0,last=0,carry=0
 const offset=i=>i-pos-3*Math.round((i-pos)/3)
 const stride=()=>camera.position.z*.384*camera.aspect*(camera.view?.offsetX<0?1.43:1)+1.65
 const active=()=>t<.048&&!motion.matches&&!document.hidden
 const sensor=deviceControl({tools,motion,active,burst:side=>shake(bags[chosen],side,true),
  reset:()=>{for(const b of bags)b.gravity=0}})
 function paint(){
  const active=t<.048
  hit.hidden=tools.hidden=!active
  const bag=bags[chosen]
  more.hidden=!bag.empty||bag.hold>0||Math.abs(bag.tilt)>.2
  hint.hidden=!more.hidden||bag.pouring>0
  const cue=bag.left<capacity*.84&&bag.left>0?Math.ceil(100*bag.left/capacity)+'% left · Drag down to pour':'Tap to toss · Flick to spin · Pull to pour'
  if(hint.textContent!==cue)hint.textContent=cue
  const fade=1-s(t,.13,.212),blend=1-s(t,.048,.11)
  bags.forEach((b,i)=>{
   const {mesh,group,shell}=b
   const off=offset(i)
   group.visible=fade>0&&(active?Math.abs(off)<1.09:i===chosen)
   if(!group.visible)return
   shell.visible=t<.115
   const phase=performance.now()*.0016+i*2
   const drift=motion.matches?0:blend
   group.position.set(off*stride()*blend,b.bounce*blend+.039*Math.sin(phase)*drift,0)
   shell.rotation.y=b.yaw*blend+.036*Math.sin(phase*.78)*drift
   group.rotation.copy(pack.rotation)
   group.rotation.z+=(b.tilt+off*.23-.28*Math.sin(b.gravity))*blend+.014*Math.sin(phase)*drift
   group.rotation.y+=off*.37*blend
   const c=Math.cos(group.rotation.z),sn=Math.sin(group.rotation.z)
   let n=0
   for(const p of b.pieces){
    if(p.phase==='gone'||p.phase==='waiting')continue
    if(p.phase==='out')item.position.set(c*p.x+sn*p.y,-sn*p.x+c*p.y,p.z)
    else item.position.set(p.x,p.y-.62*(1-fade),p.z)
    item.rotation.set(p.angle,p.angle*.74+p.r*60,p.angle*.53)
    item.scale.setScalar(p.r*1.11*fade)
    item.updateMatrix()
    mesh.setMatrixAt(n++,item.matrix)
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  })
 }
 function step(){
  let accel=0
  if(drag?.axis!=='x'){
   accel=155*(goal-pos)-21*speed
   speed+=accel*dt
   pos+=speed*dt
   if(Math.abs(goal-pos)<.0005&&Math.abs(speed)<.01){pos=goal;speed=0}
  }
  bags.forEach((b,i)=>{
   if(!motion.matches&&Math.abs(b.velocity)>.01){
    b.yaw+=b.velocity*dt
    b.velocity*=Math.exp(-1.85*dt)
   }else b.velocity=0
   const target=active()&&i===chosen&&!b.pouring&&(!b.empty||b.awake>0)?sensor.angle:0
   const error=Math.atan2(Math.sin(target-b.gravity),Math.cos(target-b.gravity))
   if(Math.abs(error)>.012){
    b.gravity+=error*.085
    b.awake=Math.max(b.awake,1.25)
   }else b.gravity=target
   if(Math.cos(b.gravity)<.1&&b.left&&active())b.awake=Math.max(.3,b.awake)
   if(drag?.axis==='y'&&drag.i===i)b.awake=Math.max(1,b.awake)
   if(b.awake<=0)return
   b.awake-=dt
   b.pouring=Math.max(0,b.pouring-dt)
   if(b.hold>0){
    b.hold-=dt
    if(b.hold<=0)b.tip=0
   }
   b.spin+=((b.tip-b.tilt)*135-b.spin*16)*dt
   b.tilt+=b.spin*dt
   const ay=-155*b.bounce-15*b.vy
   b.vy+=ay*dt;b.bounce+=b.vy*dt
   const ax=b.pouring?0:clamp(-accel*.38,-6,6)
   const tilt=pack.rotation.z+b.tilt+offset(i)*.23-.28*Math.sin(b.gravity)
   advance(b,tilt,ax,clamp(ay,-14,14),0,0,b.gravity)
   b.left=b.pieces.reduce((sum,p)=>sum+Number(p.phase==='in'||p.phase==='launch'),0)
   b.empty=!b.queue&&!b.left
   // The mound can settle before the last spill has fallen below the viewport.
   if(b.awake<=0){
    b.bounce=b.tilt=b.vy=b.spin=0
    if(b.pieces.some(p=>p.phase==='out'||p.phase==='launch'))b.awake=.16
   }
  })
 }
 function tick(now){
  raf=0
  carry+=Math.min(.067,(now-last)/1000);last=now
  while(carry>=dt){step();carry-=dt}
  if(t<.212){paint();renderer.render(world,camera)}
  if(active()||bags.some(b=>b.awake>0||b.velocity)||speed||goal!==pos||drag)raf=requestAnimationFrame(tick)
 }
 function wake(b,seconds=2){
  b.awake=Math.max(b.awake,seconds)
  if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function shake(b,side,scatter=false){
  if(b.pouring||b.empty||b.hold)return
  toss(b,side,scatter)
  if(motion.matches){
   for(const p of b.pieces)if(p.phase==='launch')p.phase='gone'
   b.empty=!b.pieces.some(p=>p.phase==='in')
  }else{b.vy=2.05;b.spin=-side*2.4}
  wake(b)
 }
 more.onclick=()=>{
  const b=bags[chosen]
  if(!b.empty)return
  b.empty=false
  if(motion.matches)b.pieces=fresh()
  else{refill(b,camera.position.z*.4);b.pouring=3.9}
  hit.focus({preventScroll:true})
  wake(b,5.3)
 }
 hit.onclick=e=>{if(e.detail===0)shake(bags[chosen],1)}
 frame.addEventListener('pointerdown',e=>{
  if(drag||hit.hidden||!e.isPrimary||e.button!==0||e.target.closest('a,button:not(#play),.purchase,header'))return
  if(e.target===hit)bags[chosen].velocity=0
  drag={lastX:e.clientX,time:e.timeStamp,v:0,id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,i:chosen,bag:e.target===hit}
  e.target.setPointerCapture(e.pointerId)
 })
 frame.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(!drag.axis&&Math.hypot(x,y)>7)drag.axis=Math.abs(x)>Math.abs(y)?(drag.bag?'spin':'x'):'y'
  const b=bags[drag.i]
  if(drag.axis==='spin'&&!motion.matches){
   const dx=e.clientX-drag.lastX
   b.yaw+=dx*.016
   drag.v=flick(drag.v,dx,e.timeStamp-drag.time)
   drag.time=e.timeStamp;drag.lastX=e.clientX
  }else if(drag.axis==='x'&&!motion.matches){
   const scale=frame.clientHeight/(camera.position.z*.768)
   pos=clamp(drag.start-x/(stride()*scale),goal-1,goal+1)
   speed=0
   wake(b)
  }else if(drag.axis==='y'&&drag.bag&&!b.pouring&&!motion.matches){
   b.hold=0
   b.tip=clamp(y/(frame.clientHeight*.087),-.68,2.92)
   wake(b,3)
  }
 })
 function end(e){
  if(!drag||e.pointerId!==drag.id)return
  const d=drag,b=bags[d.i]
  drag=null
  const x=e.clientX-d.x,y=e.clientY-d.y
  const cancel=e.type!=='pointerup'||hit.hidden||chosen!==d.i
  if(d.axis==='spin'&&!motion.matches){
   if(!cancel&&e.timeStamp-d.time<90)b.velocity=d.v
  }else if(!cancel&&Math.abs(x)>36&&Math.abs(x)>Math.abs(y)){
   b.tip=0
   choose(chosen+(x<0?1:-1))
  }else if(d.bag&&!cancel&&!b.pouring&&y>frame.clientHeight*.13){
   if(motion.matches){
    for(const p of b.pieces)p.phase='gone'
    b.empty=true;b.left=0
   }else{b.tip=2.98;b.hold=1.13}
  }else if(!b.hold){
   b.tip=0
   if(d.bag&&!cancel&&d.axis!=='x')shake(b,d.x>frame.clientWidth/2-(camera.view?.offsetX||0)?1:-1)
  }
  wake(b,3)
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])frame.addEventListener(name,end)
 addEventListener('flavorchange',()=>{
  const delta=((chosen-goal)%3+3)%3
  if(!delta)return
  const direction=delta===1?1:-1
  goal+=direction
  if(motion.matches||t>=.048){pos=goal;speed=0}
  else{
   speed=clamp(speed,-2.5,2.5)
   bags.forEach((b,i)=>{if(i===chosen||Math.abs(offset(i))<.98)wake(b,1.45)})
  }
 })
 document.addEventListener('visibilitychange',()=>{
  sensor.angle=0
  if(active())wake(bags[chosen],0)
 })
 frame.dataset.playable='1'
 return progress=>{
  t=progress
  if(active()&&!raf)wake(bags[chosen],0)
  if(t>=.048){pos=goal;speed=0}
  paint()
 }
}
