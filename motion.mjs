// Angular speed in radians/second, independent of the display refresh rate.
export function flick(previous, pixels, ms){
 const sample=pixels*.016*1000/Math.max(8,ms)
 return Math.max(-22,Math.min(22,previous*.28+sample*.72))
}
export function gravity(beta,gamma,orientation){
 const rad=Math.PI/180, a=orientation*rad
 const x=Math.cos(beta*rad)*Math.sin(gamma*rad),y=Math.sin(beta*rad)
 if(Math.hypot(x,y)<.24)return 0
 return Math.atan2(x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a))
}
export function deviceControl({tools,motion,active,burst,reset}){
 const orientation=window.DeviceOrientationEvent,accel=window.DeviceMotionEvent
 const state={angle:0,enabled:false}
 if(!isSecureContext||(!orientation&&!accel)||!navigator.maxTouchPoints)return state
 const button=document.createElement('button')
 button.id='sensors'
 button.type='button'
 tools.append(button)
 let oriented=false,timer,lastShake=-Infinity,previous,seen=false
 function label(message){
  button.hidden=motion.matches
  button.textContent=message||(state.enabled?'Motion on · Turn off':'Tilt & shake')
  button.setAttribute('aria-pressed',String(state.enabled))
 }
 function stop(message){
  clearTimeout(timer)
  removeEventListener('deviceorientation',orient)
  removeEventListener('devicemotion',move)
  state.enabled=false;state.angle=0;previous=null;oriented=false
  reset()
  label(message)
  if(message)timer=setTimeout(()=>label(),3000)
 }
 function orient(e){
  if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return
  seen=true
  oriented=true
  if(active())state.angle=gravity(e.beta,e.gamma,screen.orientation?.angle??window.orientation??0)
 }
 function move(e){
  const a=e.acceleration,g=e.accelerationIncludingGravity
  if(!oriented&&active()&&Number.isFinite(g?.x)&&Number.isFinite(g?.y)){
   const sign=/Android/i.test(navigator.userAgent)?-1:1
   const a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180
   const x=sign*g.x,y=-sign*g.y
   if(Math.hypot(x,y)>2.4)state.angle=Math.atan2(x*Math.cos(a)+y*Math.sin(a),y*Math.cos(a)-x*Math.sin(a))
  }
  const linear=Number.isFinite(a?.x)
  const v=linear?a:g
  if(!Number.isFinite(v?.x))return
  seen=true
  const now=performance.now()
  const force=linear?Math.hypot(v.x,v.y,v.z):previous?Math.hypot(v.x-previous.x,v.y-previous.y,v.z-previous.z):0
  previous={x:v.x,y:v.y,z:v.z}
  if(active()&&force>13&&now-lastShake>420){
   lastShake=now
   burst(v.x>=0?1:-1)
  }
 }
 button.onclick=async()=>{
  if(state.enabled)return stop()
  clearTimeout(timer)
  button.disabled=true
  try{
   const [tilt,shake]=await Promise.all([orientation,accel].map(async api=>{
    try{return !!api&&(!api.requestPermission||await api.requestPermission()==='granted')}catch{return false}
   }))
   if(motion.matches)return stop()
   if(!tilt&&!shake)return stop('Motion blocked')
   seen=false;state.enabled=true
   if(tilt)addEventListener('deviceorientation',orient)
   if(shake)addEventListener('devicemotion',move)
   label()
   timer=setTimeout(()=>{if(!seen)stop('Motion unavailable')},3500)
  }finally{button.disabled=false}
 }
 motion.addEventListener('change',()=>stop())
 label()
 return state
}
