import {floatingBag,galleries} from "./spin.mjs"
import {fly} from './flight.mjs'
import * as T from './three.module.js'
const canvas=document.querySelector('.studio canvas')
const choices=[],controls=[]
const lite=!!(navigator.connection?.saveData||/(^|-)(2g|3g)$/.test(navigator.connection?.effectiveType||'')||navigator.deviceMemory<=4||matchMedia('(max-width:700px)').matches)
async function init(){
 const models=await (await fetch('snack.json')).json()
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,30)
 camera.position.z=6.25
 const pivot=new T.Group()
 scene.add(pivot,new T.HemisphereLight(0xfff9ed,0xffd5b0,1.52))
 function light(color,power,x,y,z){
  const l=new T.DirectionalLight(color,power)
  l.position.set(x,y,z)
  scene.add(l)
 }
 light(0xfff9eb,2.14,-4,6,4)
 light(0xffebba,2.6,3,4,-4)
 light(0xfffaff,.56,4,1,3)
 function geometry(name){
  const {p,i,u,c}=models[name],g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3))
  g.setIndex(i.flat())
  if(u)g.setAttribute('uv',new T.Float32BufferAttribute(u.flat(),2))
  if(c)g.setAttribute('color',new T.Uint8BufferAttribute(c.flat(),3,true))
  g.computeVertexNormals()
  g.rotateX(-Math.PI/2)
  return g
 }
 const image=new Image()
 image.src='papi.svg'
 await image.decode()
 function texture(bag,variant=0,label='SECRET FLAVOR'){
  const el=document.createElement('canvas'),w=el.width=bag?1536:4096,h=el.height=bag?2048:1400
  // Draw smaller artwork on phones, low-memory devices and Data Saver so the hero appears sooner.
  const q=lite?.5:1
  el.width=w*q;el.height=h*q
  const ctx=el.getContext('2d')
  ctx.scale(q,q)
  ctx.fillStyle=bag?['#ffb715','#ff90ac','#88cd38','#2a1646'][variant]:'#fff4cf'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#e22913'
  if(!bag){
   for(let j=0;j<20;j++)ctx.fillRect(w*(j+.25)/20,0,w/40,h)
  }else{
   for(let j=0;j<30;j++){
    ctx.beginPath()
    ctx.moveTo(w/2,h*.56)
    ctx.arc(w/2,h*.56,1600,j*.20944,j*.20944+.098)
    ctx.fillStyle=['#ffce3c','#ffc3ce','#c3ee63','#3a2262'][variant];ctx.fill()
   }
   ctx.fillStyle='#d82c16'
   ctx.fillRect(0,0,w,110);ctx.fillRect(0,h-110,w,110)
  }
  function lettering(str,y,width,height,color){
   let total=0
   for(const ch of str)total+=letters[ch][0]+4
   ctx.save();ctx.translate(-width/2,y);ctx.scale(width/total,height/100)
   ctx.fillStyle=color
   for(const ch of str){
    const [dx,d]=letters[ch]
    if(d)ctx.fill(new Path2D(d),'evenodd')
    ctx.translate(dx+4,0)
   }
   ctx.restore()
  }
  for(const center of bag?[w/2]:[w*.5,0,w]){
   ctx.save();ctx.translate(center,h*.47);ctx.rotate(-.078)
   if(!bag){
    ctx.beginPath();ctx.ellipse(0,0,588,494,0,0,Math.PI*2)
    ctx.fillStyle='#fff6d7';ctx.fill();ctx.lineWidth=20;ctx.strokeStyle='#231810';ctx.stroke()
   }
   lettering('AY PAPI!',bag?-650:-247,bag?1170:928,bag?316:255,'#d72b16')
   lettering('POPCORN',bag?-313:28,bag?1150:860,bag?234:180,variant===3?'#fff6d7':'#221610')
   if(bag){
    if(variant===3){
     ctx.beginPath();ctx.arc(0,255,330,0,Math.PI*2);ctx.fillStyle='#ffc52a';ctx.fill();ctx.lineWidth=18;ctx.strokeStyle='#231813';ctx.stroke()
     ctx.fillStyle='#231813';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 520px Arial Black,Impact,Arial'
     ctx.fillText('?',0,275);ctx.textBaseline='alphabetic'
    }else ctx.drawImage(image,-390,-67,780,679)
    ctx.fillStyle='#231813';ctx.fillRect(-564,609,1128,162)
    ctx.fillStyle='#fff6db';ctx.textAlign='center';ctx.font='900 105px Arial'
    ctx.fillText((variant===3?label:flavors[variant][0].toUpperCase()),0,725,1050)
   }
   ctx.restore()
  }
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 function mesh(parent,geo,options){
  const obj=new T.Mesh(geo,new T.MeshStandardMaterial(options))
  parent.add(obj);return obj
 }
 const tub=new T.Group(),bag=new T.Group(),pop=new T.Group()
 const paper={color:0xffedc5,roughness:.6}
 const bucket=mesh(tub,geometry('Tub'),{color:0xfff4cf,roughness:.52,side:T.DoubleSide})
 for(const [height,radius] of [[.82,1.09],[-1.18,.85]]){
  const lip=mesh(tub,new T.TorusGeometry(radius,.033,12,100),paper)
  lip.rotation.x=Math.PI/2;lip.position.y=height
  const lid=mesh(tub,new T.CircleGeometry(radius,100),{color:height>0?0x985025:0xffebbd,side:T.DoubleSide})
  lid.rotation.x=Math.PI/2;lid.position.y=height>0?.77:height
 }
 const pouch=geometry('Pouch'),maps=flavors.map((_,i)=>texture(true,i)),gold=maps[0],mystery=texture(true,3)
 for(const direction of [0,Math.PI])mesh(bag,pouch,{map:mystery,side:T.DoubleSide,roughness:.31,metalness:.14}).rotation.y=direction
 let previous=mystery
 function labelBag(){
  const label=document.querySelector('.suggest input[name="name"]').value.trim().toUpperCase().slice(0,40)
  const map=label?texture(true,3,label):mystery
  bag.children.forEach(m=>m.material.map=map)
  if(previous!==mystery)previous.dispose()
  previous=map
  render()
 }
 addEventListener('recipechange',labelBag)
 const dust=document.createElement('canvas');dust.width=dust.height=512
 const dc=dust.getContext('2d'),noise=dc.createImageData(512,512)
 let seed=407
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<noise.data.length;i+=4){
  noise.data[i]=noise.data[i+1]=noise.data[i+2]=255*rand();noise.data[i+3]=255
 }
 dc.putImageData(noise,0,0)
 const grain=new T.CanvasTexture(dust)
 const corn={vertexColors:true,roughness:.76}
 const big=geometry('Pop')
 const pos=big.attributes.position
 big.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:pos.count},(_,j)=>[.5+pos.getX(j)*.35,.5+pos.getY(j)*.35]).flat(),2))
 mesh(pop,big,{...corn,bumpMap:grain,bumpScale:.018}).scale.setScalar(1.21)
 const small=geometry('Small')
 const pile=new T.InstancedMesh(small,new T.MeshStandardMaterial(corn),94)
 tub.add(pile)
 const item=new T.Object3D()
 let n=0
 for(const [count,r,y] of [[22,.916,.89],[16,.64,.93],[10,.39,.92],[4,.14,.96],[17,.72,1.10],[12,.46,1.17],[6,.21,1.23],[1,0,1.32]]){
  for(let j=0;j<count;j++){
   const a=j*Math.PI*2/count+y*17
   item.position.set(r*Math.cos(a),y+.095*rand(),r*Math.sin(a))
   item.rotation.set(rand()*6,rand()*6,rand()*6)
   item.scale.set(.17+.064*rand(),.165+.05*rand(),.18+.045*rand())
   item.updateMatrix()
   pile.setMatrixAt(n,item.matrix)
   pile.setColorAt(n++,new T.Color().setScalar((.82+rand()*.17)*(y<1&&r<.8?.6:1)))
  }
 }
 pile.count=n
 const objects=[tub,pop,bag]
 pivot.add(...objects)
 let active=0
 function render(){renderer.render(scene,camera)}
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas.parentElement
  if(!w||!h)return
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render()
 }
 function select(i){
  active=i
  objects.forEach((obj,j)=>{obj.visible=i===j;choices[j]?.setAttribute('aria-pressed',String(i===j))})
  pivot.rotation.set([.23,.35,.08][i],[.01,-.72,-.25][i],[-.12,0,.09][i],'YXZ')
  pivot.position.y=i===0?-.09:0
  camera.zoom=1;camera.updateProjectionMatrix();render()
 }
 function zoom(factor){camera.zoom=T.MathUtils.clamp(camera.zoom*factor,.75,3.4);camera.updateProjectionMatrix();render()}
 function spin(x,y){pivot.rotation.y+=x;pivot.rotation.x=T.MathUtils.clamp(pivot.rotation.x+y,-1.46,1.46);render()}
 const touches=new Map()
 const distance=()=>{const [a,b]=touches.values();return a.distanceTo(b)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))}
 canvas.onpointermove=e=>{
  const last=touches.get(e.pointerId)
  if(!last)return
  const next=new T.Vector2(e.clientX,e.clientY)
  const old=touches.size===2?distance():0
  touches.set(e.pointerId,next)
  if(old)zoom(distance()/old)
  else spin(0,(next.y-last.y)*.011)
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>touches.delete(e.pointerId)
 canvas.onkeydown=e=>{
  const actions={ArrowRight:()=>spin(.2,0),ArrowLeft:()=>spin(-.2,0),ArrowUp:()=>spin(0,-.2),ArrowDown:()=>spin(0,.2),'+':()=>zoom(1.2),'=':()=>zoom(1.2),'-':()=>zoom(1/1.2),Home:()=>select(active)}
  if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
 }
 canvas.ondblclick=()=>zoom(camera.zoom>1?1/camera.zoom:2)
 resize();select(2);labelBag()
 new ResizeObserver(resize).observe(canvas.parentElement);requestAnimationFrame(()=>fly({T,pouch,gold,small,big,corn,rand,maps}))
 document.querySelector('.studio img').hidden=true
 canvas.hidden=false
 const resetSpin=floatingBag(canvas,pivot,render)
 canvas.addEventListener("keydown",e=>{if(e.key==="Home")resetSpin()})
 try{galleries(T,pouch,maps,scene)}catch(error){console.warn("Using static gallery",error)}
}
init().catch(e=>console.warn('3D preview unavailable',e))
