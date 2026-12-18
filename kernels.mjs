// Fixed-step position-based sphere contacts. Coordinates are relative to the
// moving pouch until a kernel clears its lip, then it flies in world space.
export const dt=1/90
export function createBatch(random=Math.random){
 const pieces=[]
 for(let i=0;i<153;i++){
  const j=i%13,a=i*2.4,d=Math.sqrt((j+.45)/13)
  pieces.push({x:.7*d*Math.cos(a),z:.58*d*Math.sin(a),y:-1+Math.floor(i/13)*.31,
   vx:0,vy:0,vz:0,r:.18+.018*random(),angle:random()*6,spin:0,phase:'in'})
 }
 return {pieces,random,queue:0}
}
export function refill(batch,height){
 batch.queue=batch.pieces.length
 batch.pieces.forEach((p,i)=>{
  const r=batch.random
  Object.assign(p,{phase:'waiting',delay:i*.021,x:.38*Math.cos(i*2.4),z:.32*Math.sin(i*2.4),
   y:height+.45,vx:(r()-.5)*.45,vz:0,vy:-2,spin:r()*9})
 })
}
export function toss(batch,side,scatter=false){
 const r=batch.random
 const inside=batch.pieces.filter(p=>p.phase==='in'&&p.y<2.25).sort((a,b)=>b.y-a.y)
 for(const [i,p] of inside.slice(0,scatter?32:16).entries()){
  p.phase='launch'
  p.vy=Math.sqrt(2*16*Math.max(0,1.36-p.y))+3+r()*2
  p.vx=(scatter?(r()<.5?-1:1):side)*(1+r()*2);p.vz=r()*1.2;p.spin=(r()-.5)*20
 }
}
export function advance(batch,tilt=0,ax=0,ay=0,dx=0,dy=0,gravity=0){
 const c=Math.cos(tilt-gravity),s=Math.sin(tilt-gravity)
 const rx=Math.cos(tilt),ry=Math.sin(tilt)
 const list=[]
 for(const p of batch.pieces){
  if(p.phase==='gone')continue
  if(p.phase==='waiting'){
   p.delay-=dt
   if(p.delay>0)continue
   p.phase='in';batch.queue--
  }
  p.angle+=p.spin*dt
  if(p.phase==='out'){
   p.vx+=16*Math.sin(gravity)*dt;p.vy-=16*Math.cos(gravity)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
   if(Math.abs(p.y)>9||Math.abs(p.x)>12||p.z>10)p.phase='gone'
   continue
  }
  p.ox=p.x;p.oy=p.y;p.oz=p.z
  p.vx+=(-16*s-ax*c-ay*s)*dt
  p.vy+=(-16*c+ax*s-ay*c)*dt
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
  if(p.phase==='launch'&&p.y>1.41){
   p.vx=Math.sign(p.vx||1)*(2.5+batch.random()*2.8)
   p.vz=1.7+batch.random()*1.6
   p.vy=3+batch.random()*2.7
  }
  if((p.phase==='launch'&&p.y>1.41)||(p.y>1.32&&(c<-.08||Math.hypot(p.x/.95,p.z/.82)>1))){
   p.phase='out'
   const x=p.x,vx=p.vx
   p.x=rx*x-ry*p.y;p.y=ry*x+rx*p.y
   p.vx=rx*vx-ry*p.vy+dx;p.vy=ry*vx+rx*p.vy+dy
   continue
  }
  if(p.phase==='launch'){
   p.x=Math.max(-.65,Math.min(.65,p.x));p.z=Math.max(-.5,Math.min(.5,p.z))
  }else list.push(p)
 }
 for(let pass=0;pass<4;pass++){
  for(let i=0;i<list.length;i++){
   const a=list[i]
   for(let j=0;j<i;j++){
    const b=list[j],y=a.y-b.y,r=a.r+b.r
    if(Math.abs(y)>r)continue
    const x=a.x-b.x,z=a.z-b.z,d2=x*x+y*y+z*z
    if(d2>=r*r||d2<1e-10)continue
    const f=.5*(r/Math.sqrt(d2)-1)
    a.x+=x*f;a.y+=y*f;a.z+=z*f;b.x-=x*f;b.y-=y*f;b.z-=z*f
   }
  }
  for(const p of list){
   p.y=Math.max(p.y,-1.22+p.r)
   if(p.y<1.34){
    const d=Math.hypot(p.x/(.92-p.r),p.z/(.81-p.r))
    if(d>1){p.x/=d;p.z/=d}
   }
  }
 }
 for(const p of list){
  p.vx=Math.max(-3,Math.min(3,(p.x-p.ox)/dt*.81));p.vz=Math.max(-3,Math.min(3,(p.z-p.oz)/dt*.81))
  p.vy=Math.max(-9,Math.min(c<0?10:1.4,(p.y-p.oy)/dt*.99))
  p.spin=.8*p.spin+.2*(p.vx-p.vz)/p.r
 }
}
