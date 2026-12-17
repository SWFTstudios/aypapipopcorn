import {createBatch,advance,refill,toss,dt} from './kernels.mjs'
import assert from 'node:assert/strict'
let seed=48
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let run=0;run<5;run++){
 const b=createBatch(rand)
 function step(n,tilt=-.04){
  for(let i=0;i<n;i++)advance(b,tilt)
 }
 step(90)
 for(let i=0;i<10;i++){toss(b,1);step(26)}
 step(180)
 assert(b.pieces.every(p=>p.phase==='gone'))
 refill(b,run%2===0?4.2:3.65)
 step(478)
 let n=0
 while(b.pieces.some(p=>p.phase==='out')&&n<20){step(15);n++}
 console.log('Batch',run,'extra steps',n*15,'mound',b.pieces.filter(p=>p.phase==='in'&&p.y>1.24).length)
 assert(!b.queue&&b.pieces.every(p=>p.phase==='gone'||p.phase==='in'))
 assert(b.pieces.some(p=>p.phase==='in'&&p.y>1.32))
 step(102,2.94);step(180)
 assert(b.pieces.every(p=>p.phase==='gone'))
}
