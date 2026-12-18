import {gravity,flick} from './motion.mjs'
import {advance,createBatch,toss,refill} from './kernels.mjs'
import assert from 'node:assert/strict'
assert.equal(gravity(90,0,0),0)
assert(Math.abs(gravity(0,-90,90))<1e-6)
assert(Math.abs(gravity(0,90,270))<1e-6)
assert(Math.abs(gravity(-90,0,0))>3)
assert(flick(0,25,16)>15)
let seed=1
for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI,'shake']){
 const batch=createBatch(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 for(let i=0;i<90;i++)advance(batch,-.04)
 batch.pieces=batch.pieces.filter(p=>p.phase==='in')
 const initial=batch.pieces.length
 if(angle==='shake')toss(batch,1,true)
 const a=angle==='shake'?0:angle
 for(let i=0;i<450;i++)advance(batch,-.084-.28*Math.sin(a),0,0,0,0,a)
 const left=batch.pieces.filter(p=>p.phase==='in').length
 console.log(angle,initial,left,batch.pieces.filter(p=>p.phase==='out').length)
 if(angle===0)assert(left>=initial-4)
 else assert(left<initial-10)
 if(angle===Math.PI){
  assert.equal(left,0)
  refill(batch,4)
  for(let i=0;i<500;i++)advance(batch,-.084)
  assert(batch.pieces.filter(p=>p.phase==='in').length>90)
 }
}
import {deviceControl} from './motion.mjs'
import {floatingBag} from './spin.mjs'
const motion={matches:false,addEventListener(){}}
const listeners={}
globalThis.addEventListener=(name,fn)=>listeners[name]=fn
globalThis.removeEventListener=name=>delete listeners[name]
globalThis.window=globalThis
globalThis.isSecureContext=true
globalThis.screen={orientation:{angle:0}}
Object.defineProperty(navigator,'maxTouchPoints',{value:5})
const button={setAttribute(){}}
globalThis.document={createElement:()=>button}
globalThis.DeviceOrientationEvent=globalThis.DeviceMotionEvent={requestPermission:async()=>'denied'}
let shakes=0
const sensor=deviceControl({motion,tools:{append(){}},active:()=>true,burst:()=>shakes++,reset(){}})
await button.onclick()
assert(!sensor.enabled)
DeviceOrientationEvent.requestPermission=async()=>'granted'
await button.onclick()
listeners.deviceorientation({beta:-90,gamma:0})
assert(Math.abs(sensor.angle)>3)
listeners.devicemotion({acceleration:{x:16,y:0,z:0}})
listeners.devicemotion({acceleration:{x:16,y:0,z:0}})
assert.equal(shakes,1)
await button.onclick()
assert(!listeners.deviceorientation&&!listeners.devicemotion&&!sensor.enabled)
globalThis.matchMedia=()=>motion
globalThis.IntersectionObserver=class{constructor(fn){this.observe=()=>fn([{isIntersecting:true}])}}
let tick
globalThis.requestAnimationFrame=fn=>{tick=fn;return 1}
const object={position:{y:0},rotation:{y:0}}
floatingBag({addEventListener,setPointerCapture(){}},object,()=>{})
const e={isPrimary:true,pointerId:2,button:0,clientX:10,timeStamp:0}
listeners.pointerdown(e)
listeners.pointermove({...e,clientX:42,timeStamp:16})
listeners.pointerup({...e,type:'pointerup',timeStamp:20})
for(let i=1;i<120;i++)tick(i*16)
assert(object.rotation.y>6)
const yaw=object.rotation.y
for(let i=120;i<240;i++)tick(i*16)
assert(object.rotation.y-yaw<.5)
console.log('Permissions, shake cooldown, sensor cleanup and spin decay passed')
