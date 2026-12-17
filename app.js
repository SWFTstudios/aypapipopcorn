const letters = {
 A:[79,'M0 100L16 0H64L79 100H49L47 83H31L29 100ZM33 62H45L39 21Z'],
 Y:[78,'M0 0H30L39 37L49 0H78L54 65V100H24V65Z'],
 P:[71,'M0 100V1Q19 -1 39 0Q71 1 71 34Q71 70 30 68V100ZM30 21V47Q43 49 43 33Q43 19 30 21Z'],
 I:[30,'M0 0H30V100H0Z'],
 '!':[31,'M0 0H31L28 66H3ZM1 86A14.5 14.5 0 1 0 30 86A14.5 14.5 0 1 0 1 86'],
 O:[76,'M38 -1Q76 -1 76 50T38 101T0 50T38 -1ZM38 21Q30 21 30 50T38 79T46 50T38 21Z'],
 C:[74,'M74 41H45Q46 21 38 21Q29 21 29 50T38 79Q46 79 45 57H74Q76 101 38 101Q0 101 0 50T38 -1Q76 -1 74 41Z'],
 R:[76,'M0 100V0H38Q73 0 73 32Q73 52 57 59L76 100H44L31 65H29V100ZM29 21V45Q44 46 44 33Q44 20 29 21Z'],
 N:[77,'M0 100V0H30L51 49L49 0H77V100H48L26 50L28 100Z'],
 ' ':[11,'']
}
function word(str){
 let x=0
 const paths=[...str].map(c=>{
  const [w,d]=letters[c]
  const path='<path transform="translate('+x+')" d="'+d+'"/>'
  x+=w+4
  return path
 }).join('')
 return '<svg aria-hidden="true" viewBox="-2 -3 '+x+' 106" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-linejoin="round" stroke-width="2">'+paths+'</svg>'
}
document.querySelector('h1').innerHTML=word('AY PAPI!')+word('POPCORN')
document.querySelectorAll('.logo').forEach(a=>a.innerHTML=word('AY PAPI!'))
const flavors=[
 ['Butter & Salt','Salty','Melted butter in every fold, finished with a pinch of sea salt.','#ffca35'],
 ['Caramel Churro','Sweet','A crackly caramel shell rolled in cinnamon sugar. All the best bits of a warm churro.','#ffaebd'],
 ['Chile Limón','Spicy','Bright lime up front. A slow, smoky chile kick that lingers after the crunch.','#b9dd72']
]
// Product media for each card: real packaging renders, the flat label, and a close-up kernel.
const media=[['bag','Three-quarter view of the','bag'],['label','Front label of the','bag'],['kernel','Close-up of a','popcorn kernel']]
document.querySelector('#lineup').innerHTML=flavors.map(([name,taste,desc,color],i)=>
 `<article style="background:${color}"><div class="gallery" role="group" aria-roledescription="carousel" aria-label="${name} product photos"><div class="slides" tabindex="0">`+
 media.map(([file,lead,noun],n)=>`<img src="media/f${i}-${file}.webp" width="900" height="1100" ${n?'loading="lazy" ':''}alt="${lead} ${name} ${noun}" role="group" aria-label="${n+1} of ${media.length}">`).join('')+
 `</div><button class="g-prev" aria-label="Previous image" hidden>‹</button><button class="g-next" aria-label="Next image">›</button><div class="dots">`+
 media.map((_,n)=>`<button aria-label="Show image ${n+1}"${n?'':' aria-current="true"'}></button>`).join('')+
 `</div></div><strong>${taste}</strong><h3>${name}</h3><p>${desc}</p></article>`).join('')
document.querySelectorAll('.gallery').forEach(g=>{
 const slides=g.querySelector('.slides'),dots=[...g.querySelectorAll('.dots button')],prev=g.querySelector('.g-prev'),next=g.querySelector('.g-next')
 const go=n=>slides.scrollTo({left:n*slides.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 const now=()=>Math.round(slides.scrollLeft/slides.clientWidth)
 slides.addEventListener('scroll',()=>{
  const n=now()
  dots.forEach((d,j)=>j===n?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'))
  prev.hidden=n===0;next.hidden=n===dots.length-1
 },{passive:true})
 prev.onclick=()=>go(now()-1);next.onclick=()=>go(now()+1)
 dots.forEach((d,j)=>d.onclick=()=>go(j))
 slides.onkeydown=e=>{
  if(e.key==='ArrowRight'){e.preventDefault();go(Math.min(dots.length-1,now()+1))}
  if(e.key==='ArrowLeft'){e.preventDefault();go(Math.max(0,now()-1))}
 }
})
const dialog=document.querySelector('dialog'), panel=document.querySelector('#body')
function show(title,copy,options){
 panel.innerHTML='<h3 id="question">'+title+'</h3><p>'+copy+'</p>'
 for(const [label,action] of options){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=action
  panel.append(b)
 }
 if(!dialog.open) dialog.showModal()
 panel.querySelector('button').focus()
}
function result(i){
 const [name,,desc]=flavors[i]
 show(name,desc,[['Add this bag',()=>{dialog.close();choose(i);add(i,1)}],['Try again',start],['See all flavors',()=>{dialog.close();location.hash='flavors'}]])
}
function start(){
 show('Pick a snack','What sounds good right now?',[
 ['Cinnamon toast',()=>heat(1)],['Salted chips',()=>heat(0)],['Chips and salsa',()=>heat(2)]
 ])
}
function heat(i){
 show('How about heat?', 'Choose your finish.',[['Bring the spice',()=>result(2)],['Keep it mild',()=>result(i===1?1:0)],['Go back',start]])
}
document.querySelectorAll('.quiz').forEach(b=>b.onclick=start)


const byId=id=>document.getElementById(id)
const basket=byId('basket'),frame=document.querySelector('.frame')
const qty=document.querySelector('.step output')
const storageKey='aypapi.bags.v1'
let chosen=1,amount=1,cart=[0,0,0]
function restore(){
 try{
  const values=JSON.parse(localStorage.getItem(storageKey))
  cart=flavors.map((_,i)=>Number.isSafeInteger(values?.[i])&&values[i]>0?Math.min(999,values[i]):0)
 }catch{}
}
const benefits=document.querySelector('.benefits')
const bites=[
 [
  ['Real butter.','Sea salt.','Butter settles into the folds of the popcorn. Sea salt brings out the sweet corn underneath.'],
  ['Light puff.','Big crunch.','Crisp edges give way to an airy center. Listen for the snap on that first bite.'],
  ['Sweet meets','salty.','Mix in Caramel Churro for a hit of cinnamon sugar between buttery bites.']
 ],
 [
  ['Cinnamon','meets caramel.','The caramel sets into a thin shell that catches every grain of cinnamon sugar.'],
  ['Crackle','then puff.','Bite through the crisp caramel coating to get to the light, fluffy popcorn inside.'],
  ['Sweet meets','heat.','Toss in a handful of Chile Limón. The lime cuts through the caramel and leaves a smoky kick.']
 ],
 [
  ['Lime first.','Then heat.','Lime cuts through the smoky chile. Give it a second and the heat catches up.'],
  ['Light puff.','Bold bite.','The crinkly edges catch the chile seasoning, so even the little pieces pack a punch.'],
  ['Cool the','kick.','Mix in Butter & Salt for a mellow, buttery bite between bursts of chile and lime.']
 ]
]
const selectors=flavors.map(([name,,desc,color],i)=>{
 const b=document.createElement('button')
 b.style.setProperty('--color',color)
 b.setAttribute('aria-label','Show '+name)
 b.title=name
 b.onclick=()=>choose(i)
 document.querySelector('.swatches').append(b)
 return b
})
const menu=byId('mobileLinks'),toggle=byId('openMenu')
const siteHeader=document.querySelector('.site-header')
menu.innerHTML=siteHeader.querySelector('nav').innerHTML
function pinHeader(){
 siteHeader.classList.toggle('scrolled',window.scrollY>24)
}
pinHeader()
addEventListener('scroll',pinHeader,{passive:true})
addEventListener('pageshow',pinHeader)
function menuOpen(open){
 if(open&&!basket.hidden)cartPanel(false)
 menu.hidden=!open
 toggle.textContent=open?'Close':'Menu'
 toggle.setAttribute('aria-expanded',String(open))
}
toggle.onclick=()=>menuOpen(menu.hidden)
document.addEventListener('click',e=>{if(!menu.hidden&&e.target!==toggle)menuOpen(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){menuOpen(false);toggle.focus()}})
let storyFlavor=-1
function display(){

 frame.dataset.variant=chosen
 if(storyFlavor!==chosen){
  storyFlavor=chosen
  const [first,second]=[['Butter','& Salt'],['Caramel','Churro'],['Chile','Limón']][chosen]
  const end=document.createElement('em')
  end.textContent=second
  byId('flavor').replaceChildren(first,' ',end)
  byId('notes').textContent=flavors[chosen][2]
  byId('staticBag').src='media/f'+chosen+'-bag.webp'
  selectors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)))
  frame.style.setProperty('--accent',flavors[chosen][3])
  benefits.style.setProperty('--accent',flavors[chosen][3])
  Array.from(benefits.children).forEach((panel,i)=>{
   const [first,second,copy]=bites[chosen][i]
   panel.querySelector('strong').textContent=[flavors[chosen][0],'The crunch','Mix it up'][i]
   const accent=document.createElement('span')
   accent.textContent=second
   panel.querySelector('h2').replaceChildren(first,' ',accent)
   panel.querySelector('p').textContent=copy
  })
 }
 qty.value=String(amount)
 qty.previousElementSibling.disabled=amount===1
 qty.nextElementSibling.disabled=amount===99
 byId('add').setAttribute('aria-label','Add to cart, '+amount+' × '+flavors[chosen][0])
}
function choose(i){
 chosen=(i+flavors.length)%flavors.length
 amount=1;display()
 dispatchEvent(new Event('flavorchange'))
}
byId('prev').onclick=()=>choose(chosen-1)
byId('next').onclick=()=>choose(chosen+1)
qty.previousElementSibling.onclick=()=>{amount=Math.max(1,amount-1);display()}
qty.nextElementSibling.onclick=()=>{amount=Math.min(99,amount+1);display()}
let swipe
frame.addEventListener('pointerdown',e=>{
 if(!frame.dataset.playable&&e.isPrimary&&!e.target.closest('a,button')&&!document.querySelector('.shop').inert)
  swipe=[e.clientX,e.clientY,e.pointerId]
})
frame.addEventListener('pointercancel',()=>swipe=null)
window.addEventListener('pointerup',e=>{
 if(!swipe||swipe[2]!==e.pointerId)return
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
 swipe=null
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4)choose(chosen+(dx<0?1:-1))
})
frame.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&!document.querySelector('.shop').inert){
  e.preventDefault();choose(chosen+(e.key==='ArrowRight'?1:-1))
 }
})
function refresh(){
 const total=cart.reduce((a,b)=>a+b,0)
 byId('count').textContent=total
 byId('summary').textContent=total?total+(total===1?' bag':' bags'):'Your cart is empty.'
 byId('items').replaceChildren()
 cart.forEach((n,i)=>{
  if(!n)return
  const row=document.createElement('div')
  row.className='line'
  const name=flavors[i][0]
  row.innerHTML=`<span style="--swatch:${flavors[i][3]}">${name}</span><div class="step"><button aria-label="Decrease ${name}" data-d="-1">−</button><output>${n}</output><button aria-label="Increase ${name}" data-d="1" ${n>=999?'disabled':''}>+</button></div><button class="remove" aria-label="Remove ${name}" data-d="0">Remove</button>`
  row.querySelectorAll('button').forEach(b=>b.onclick=()=>{
   const d=Number(b.dataset.d)
   cart[i]=d?n+d:0
   const label=b.getAttribute('aria-label')
   save()
   const replacement=byId('items').querySelector('[aria-label="'+label+'"]')
   ;(replacement&&!replacement.disabled?replacement:byId('more')).focus()
  })
  byId('items').append(row)
 })
}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(cart))}
 catch{basket.querySelector('.note').textContent='Saved for this visit only. Checkout isn’t available yet.'}
 refresh()
}
let noticeTimer
function add(i,n){
 cart[i]=Math.min(999,cart[i]+n)
 save()
 announce('✓  '+n+' × '+flavors[i][0]+' added')
}
function announce(message){
 const note=byId('added')
 note.textContent=message
 note.classList.add('show')
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>note.classList.remove('show'),2400)
}
byId('add').onclick=()=>{add(chosen,amount);amount=1;display()}
function cartPanel(open){
 basket.hidden=!open
 byId('cartOpen').setAttribute('aria-expanded',String(open))
 byId('added').classList.remove('show')
 if(open)byId('closeCart').focus({preventScroll:true})
}
byId('cartOpen').onclick=()=>cartPanel(basket.hidden)
byId('more').onclick=byId('closeCart').onclick=()=>cartPanel(false)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!basket.hidden){cartPanel(false);byId('cartOpen').focus({preventScroll:true})}
})
document.querySelectorAll('#lineup article').forEach((card,i)=>{
 const b=document.createElement('button')
 b.textContent='Add to cart'
 b.setAttribute('aria-label','Add '+flavors[i][0]+' to cart')
 b.onclick=()=>{choose(i);add(i,1)}
 card.append(b)
})
addEventListener('storage',()=>{restore();refresh()})
const recipes=[
 ['Sweet heat',1,2,'Churro con chile','Two scoops of Caramel Churro to one of Chile Limón. Lime brightens the caramel before the chile kicks in.'],
 ['Salted caramel',0,1,'Salted churro','Equal scoops of Butter & Salt and Caramel Churro. Sea salt cuts the sweetness of the cinnamon crunch.'],
 ['Citrus butter',2,0,'Chile lime butter','Two scoops of Chile Limón to one of Butter & Salt. A little butter rounds out the smoky heat.']
]
let mixIndex=0
function mix(i){
 mixIndex=i
 const [,a,b,name,copy]=recipes[i]
 document.querySelectorAll('.recipes button').forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===i)))
 document.querySelectorAll('.mix-visual img').forEach((img,j)=>{
  img.src='media/f'+(j?b:a)+'-bag.webp'
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.4,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:330})
 })
 byId('mix').style.setProperty('--pair',flavors[a][3])
 byId('mix').style.setProperty('--other',flavors[b][3])
 document.querySelector('.recipe h3').textContent=name
 document.querySelector('.recipe p').textContent=copy
 byId('buyPair').setAttribute('aria-label','Add both bags to cart, one '+flavors[a][0]+' and one '+flavors[b][0])
}
recipes.forEach(([label],i)=>{
 const b=document.createElement('button')
 b.textContent=label;b.onclick=()=>mix(i)
 document.querySelector('.recipes').append(b)
})
mix(0)
byId('buyPair').onclick=()=>{
 const [,a,b]=recipes[mixIndex]
 if(cart[a]>=999||cart[b]>=999)return announce('Bag limit reached. Check your cart.')
 cart[a]++;cart[b]++;save()
 announce('✓  '+flavors[a][0]+' + '+flavors[b][0]+' added')
}
// What plays on the living-room TV. Fill these in to light up channels 2 and 3.
// video: a YouTube id (loads only when played) or an mp4 path like 'media/reel.mp4'; poster is optional.
// socials: add a url for each account and the tile appears on channel 3.
const tvChannels={
 video:{youtube:'',mp4:'',poster:''},
 socials:[{name:'Instagram',url:'',handle:''},{name:'TikTok',url:'',handle:''},{name:'YouTube',url:'',handle:''}]
}
// Living-room section: tilt with the pointer, then fly into the TV to reveal About.
{
 const room=document.querySelector('.room'),world=room.querySelector('.world'),tv=world.querySelector('.tv')
 const screen=tv.querySelector('.screen'),remote=tv.querySelector('.remote'),panes=[...tv.querySelectorAll('.pane')],enter=byId('enter'),leave=byId('leave'),quiz=tv.querySelector('.quiz')
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 let W=0,H=0,L=0,T=0,vw=0,vh=0,tx=0,ty=0,rx=0,ry=0,inside=false,frame=0
 const pct=name=>parseFloat(getComputedStyle(world).getPropertyValue(name))/100
 function layout(){
  vw=room.clientWidth;vh=room.clientHeight
  W=Math.max(vw,vh*16/9);H=W*9/16;L=(vw-W)/2;T=(vh-H)/2
  if(vw/vh<1.35)L=Math.min(0,Math.max(vw-W,vw*.5-W*.3))
  Object.assign(world.style,{width:W+'px',height:H+'px',left:L+'px',top:T+'px'})
  paint()
 }
 // Map the flat screen onto the TV's real, angled corners, then square it up as we fly in.
 function quad(){
  const pts=tv.dataset.quad.split(' ').map(p=>p.split(',').map(Number))
  const w=tv.offsetWidth,h=tv.offsetHeight
  if(!w||!h)return ''
  const src=[[0,0],[w,0],[w,h],[0,h]],dst=pts.map(([x,y])=>[x*w,y*h])
  const m=[],v=[]
  src.forEach(([x,y],i)=>{const [u,t]=dst[i];m.push([x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-t*x,-t*y]);v.push(u,t)})
  for(let i=0;i<8;i++){
   let p=i;for(let r=i+1;r<8;r++)if(Math.abs(m[r][i])>Math.abs(m[p][i]))p=r
   ;[m[i],m[p]]=[m[p],m[i]];[v[i],v[p]]=[v[p],v[i]]
   for(let r=0;r<8;r++)if(r!==i){const f=m[r][i]/m[i][i];for(let c=i;c<8;c++)m[r][c]-=f*m[i][c];v[r]-=f*v[i]}
  }
  const [a,b,c,d,e,f,g,k]=v.map((x,i)=>x/m[i][i])
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${k},0,0,1,0,${c},${f},0,1)`
 }
 function paint(){
  frame=0
  screen.style.transform=inside?'none':quad()
  if(inside){
   const x=pct('--tv-x')*W,y=pct('--tv-y')*H,w=pct('--tv-w')*W,h=pct('--tv-h')*H
   const s=Math.min(vw/w,(vh-104)/h)*.96
   const dx=vw/2-L-W/2-s*(x+w/2-W/2),dy=vh/2+18-T-H/2-s*(y+h/2-H/2)
   world.style.transform=`translate3d(${dx}px,${dy}px,0) scale(${s})`
  }else world.style.transform=`translate3d(${tx}px,${ty}px,0) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.06)`
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(paint)}
 room.addEventListener('pointermove',e=>{
  if(inside||calm.matches||e.pointerType==='touch')return
  const r=room.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5
  tx=-nx*vw*.025;ty=-ny*vh*.025;ry=nx*3;rx=-ny*2.4
  room.classList.add('moving');queue()
 })
 function tune(n){
  panes.forEach(p=>p.hidden=p.dataset.ch!==String(n))
  remote.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go===String(n))))
  if(n!==2){const v=tv.querySelector('.player video');if(v)v.pause();const f=tv.querySelector('.player iframe');if(f)build()}
 }
 remote.onclick=e=>{const b=e.target.closest('[data-go]');if(b)tune(b.dataset.go)}
 function build(){
  const box=tv.querySelector('.player'),{youtube,mp4,poster}=tvChannels.video
  if(mp4){box.innerHTML='<video controls playsinline preload="none" '+(poster?'poster="'+poster+'" ':'')+'src="'+mp4+'"></video>'}
  else if(youtube){
   box.innerHTML='<button class="play" aria-label="Play the video">▶ Play</button>'
   box.firstChild.onclick=()=>{box.innerHTML='<iframe title="Ay Papi video" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(youtube)+'?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'}
  }else box.innerHTML='<div class="nosignal" role="img" aria-label="No signal. A new reel is coming soon."><b>NO SIGNAL</b><span>New reel coming soon</span></div>'
 }
 build()
 const live=tvChannels.socials.filter(s=>s.url)
 tv.querySelector('.socials').innerHTML=live.length?live.map(s=>`<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}<small>${s.handle||''}</small></a></li>`).join(''):'<li class="soon">Handles coming soon</li>'
 if(!tvChannels.video.mp4&&!tvChannels.video.youtube){
  remote.children[1].textContent='2 Pairings'
  panes[1].setAttribute('aria-label','Channel 2, Movie pairings')
  panes[1].querySelector('h2').textContent='Movie menu'
  const player=tv.querySelector('.player')
  player.className='movie-menu'
  player.replaceChildren()
  ;['Thriller','Rom-com','Action'].forEach((genre,i)=>{
   const b=document.createElement('button')
   b.textContent=genre+'  ·  '+recipes[i][3]+' ↗'
   b.onclick=()=>{mix(i);go(false);location.hash='mix'}
   player.append(b)
  })
 }
 if(!live.length){
  remote.children[2].textContent='3 Create'
  panes[2].setAttribute('aria-label','Channel 3, Secret flavor')
  panes[2].innerHTML='<h2>Plot twist.</h2><p>You get to name the next bag. What would you put in it?</p><button class="quiz">Create a flavor ↗</button>'
  panes[2].querySelector('button').onclick=()=>{go(false);location.hash='secret'}
 }
 function go(on){
  if(on)room.closest('#about').scrollIntoView({block:'start',behavior:calm.matches?'instant':'smooth'})
  inside=on;enter.inert=on;room.classList.remove('moving');room.classList.toggle('in',on)
  leave.hidden=!on;quiz.inert=remote.inert=!on;if(!on)tune(1)
  if(on)setTimeout(()=>{if(inside)leave.focus({preventScroll:true})},calm.matches?0:1500);else{tx=ty=rx=ry=0;enter.focus({preventScroll:true})}
  paint()
 }
 enter.onclick=()=>go(true);leave.onclick=()=>go(false)
 room.addEventListener('click',e=>{if(!inside&&!e.target.closest('button'))go(true)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inside&&basket.hidden)go(false)})
 new ResizeObserver(layout).observe(room);layout()
}
restore();refresh();display()

// Side rail: highlight the section in view.
{
 const links=[...document.querySelectorAll('.rail a')],targets=new Map()
 const el={top:document.querySelector('.journey')||document.querySelector('#flavors'),flavors:document.querySelector('#flavors'),mix:byId('mix'),secret:document.querySelector('#secret'),about:document.querySelector('#about')}
 const io=new IntersectionObserver(es=>es.forEach(e=>targets.set(e.target,e.intersectionRatio)),{threshold:[0,.25,.5,.75,1]})
 Object.values(el).filter(Boolean).forEach(t=>io.observe(t))
 const mark=()=>{
  const mid=innerHeight/2;let best='top'
  for(const [k,t] of Object.entries(el)){if(!t)continue;const r=t.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)best=k}
  links.forEach(l=>l.dataset.s===best?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'))
  document.querySelector('.rail').classList.toggle('dark',best==='about')
 }
 addEventListener('scroll',()=>requestAnimationFrame(mark),{passive:true});mark()
}

// Secret flavor contest. TODO: set your real handle, hashtag and (optionally) a submit endpoint.
const contest={tag:'#AyPapiSecret',handle:'',endpoint:''}
{
 const form=document.querySelector('.suggest'),box=form.querySelector('.caption'),text=form.querySelector('.cap-text'),note=form.querySelector('.cap-note'),copy=form.querySelector('.copy')
 const live=tvChannels.socials.filter(s=>s.url)
 document.querySelector('.follow .socials').innerHTML=live.length?live.map(s=>`<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}<small>${s.handle||''}</small></a></li>`).join(''):'<li class="soon">Handles coming soon</li>'
 document.querySelector('.follow').hidden=!live.length
 const ideas=[
  ['Mango After Dark','Dried mango, lime zest, smoked chile and sea salt'],
  ['Midnight Churro','Dark chocolate, cinnamon sugar and espresso'],
  ['Maple Miso Crunch','Maple caramel, white miso and toasted sesame'],
  ['Guava Heat','Guava, lime, cayenne and a pinch of salt'],
  ['Hot Honey Pretzel','Honey butter, crushed pretzels and chile flakes']
 ]
 let idea=0,labelTimer
 function changed(){
  box.hidden=true
  clearTimeout(labelTimer)
  labelTimer=setTimeout(()=>dispatchEvent(new Event('recipechange')),140)
 }
 form.addEventListener('input',changed)
 byId('shuffle').onclick=()=>{
  const [name,mix]=ideas[idea++%ideas.length]
  form.elements.namedItem('name').value=name
  form.elements.namedItem('combo').value=mix
  changed()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const f=new FormData(form),name=f.get('name').trim(),combo=f.get('combo').trim(),who=f.get('handle').trim()
  if(!name||!combo){form.elements.namedItem(name?'combo':'name').focus();return}
  text.textContent=`My Ay Papi secret flavor: ${name}. ${combo}${who?' ('+who+')':''}\n${contest.handle?contest.handle+' ':''}${contest.tag}`
  box.hidden=false
  note.textContent='Paste this into your post on Instagram or TikTok to enter.'
  if(contest.endpoint)fetch(contest.endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,combo,handle:who})}).catch(()=>{})
  copy.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})
 }
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(text.textContent);copy.textContent='Copied!'}catch{copy.textContent='Select the text to copy'}setTimeout(()=>copy.textContent='Copy caption',2200)}
}
