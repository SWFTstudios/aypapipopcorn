// A short, responsive animated title sequence. All coordinates are in street space.
;(()=>{
 const film=document.getElementById('balcony'), screen=film.querySelector('svg'), audio=film.querySelector('.sound'), pause=film.querySelector('.pause-film')
 const tv=document.getElementById('tvFilm'),room=tv.closest('.room')
 const tvPause=document.getElementById('tvPause'),tvSound=document.getElementById('tvSound')
 const punch=film.querySelector('.punch')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const ink='#20122e', butter='#fff3ce', sun='#ffbc49', rose='#fe6274'
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const path=(d,c=ink,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>'
 const dot=(x,y,r,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const box=(x,y,w,h,c=ink,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 const line=(d,c=ink,w=3)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"')
 const use=(id,x,y,s=1,a=0)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')"/>'
 const group=(transform,content,id='')=>'<g transform="'+transform+'" '+(id?'id="'+id+'"':'')+'>'+content+'</g>'
 const grad=(id,colors)=>'<linearGradient id="'+id+'" x2="0%" y2="100%">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const logo=(name,x,y,w,c)=>group('translate('+x+' '+y+')',word(name).replace('<svg ','<svg color="'+c+'" width="'+w+'" height="'+(w*(name==='POPCORN'?.198:.22))+'" '))
 const corn=path('M-7 2C-16-4-7-12-2-9C2-18 13-11 10-4C20 3 10 11 5 8C2 17-9 12-7 2Z','#ffcb55','stroke="#792539" stroke-width="1"')+path('M-7 1Q-14-7-1-8Q9-16 9-4Q14 3 8 4L4 1Q-3 8-7 1',butter)+path('M-3 3Q1 7 4 1L2 9Z','#be5122')
 const sparkle=path('M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11',butter)
 const pot=many(9,i=>group('rotate('+(i*21-84)+') scale('+(i%2?.8:1)+')',path('M0 5Q-23-24-1-60Q13-41 0 5',i%2?'#124149':'#257063')+line('M0 0L-3-39','#69ab73',1.6)))+path('M-26-7H26L19 27H-18Z','#bf433b')+box(-30,-10,60,9,'#f88744',2)
 const pane=box(-54,0,108,159,'#4d2140',52)+box(-54,72,108,98,'#4d2140')+box(-46,9,92,145,'url(#apLight)',46)+box(-46,68,92,94,'#ffad60')+line('M0 8V166M-46 65H46M-46 112H46','#58233f',6)+box(-67,165,134,9,'#f58058')+box(-67,174,134,10,'#70243d')
 function house(x,y,w,col,trim){
  return group('translate('+x+' '+y+')',box(-w/2,0,w,925,col)+box(-w/2,7,w,18,'#361537')+box(-w/2-8,-12,w+16,20,trim)+
   many(3,r=>many(3,i=>group('translate('+((i-1)*w/3)+' '+(54+r*243)+')',use('apPane',0,0,.72)+(i===r?'':box(-40,-1,80,120,'#241437a8',6))+box(-50,142,100,6,trim)))) )
 }
 const defs='<defs>'+grad('apSky',['#34205a','#a33872','#ff915e'])+grad('apLight',['#fffabc','#ffc260','#ef6042'])+grad('apWall',['#dd5341','#a42740','#411731'])+grad('apShade',['#75123b','#331233'])+grad('apDusk',['#29133400','#210d28'])+
 '<pattern id="apBricks" width="92" height="37" patternUnits="userSpaceOnUse">'+box(3,3,42,13,'#3d0c341f',2)+box(38,20,45,12,'#ffb36a12',2)+'</pattern>'+
 '<g id="apPane">'+pane+'</g><g id="apPop">'+corn+'</g><g id="apSpark">'+sparkle+'</g><g id="apPot">'+pot+'</g></defs>'
 const backdrop=box(-1500,-300,3000,1400,'url(#apSky)')+
 many(78,i=>use('apSpark',i*613%2451-1225,i*83%373,.14+i%5*.1))+
 dot(409,105,48,'#ffeca4')+dot(427,93,41,'#603064')+
 many(16,i=>box(-1300+i*167,260+i*59%173,174,720,'#4b2045'))+
 house(-810,121,423,'#354064','#89627a')+house(872,184,495,'#432051','#c75761')+
 house(-448,212,407,'#742452','#dc5863')+house(479,266,451,'#1e4956','#64a18c')+
 box(-287,49,574,900,'url(#apWall)')+box(-287,49,574,900,'url(#apBricks)')+
 box(-287,54,574,43,'#63203d')+box(-304,32,608,32,'#9e3040')+box(-307,32,614,9,'#ff9961')+
 many(28,i=>box(-278+i*20,63,12,19,'#ce4640'))+
 box(-296,82,592,7,'#fc9163')+
 [-1,1].map(d=>group('scale('+d+' 1)',box(255,90,24,838,'#e8583d')+box(249,90,7,838,'#ff9e58')+
 use('apPane',203,160,.68)+use('apPane',207,513,.56)+
 line('M265 106Q623 390 1090 31',ink,4)+many(21,i=>{let t=(i+1)/22,x=265+716*t+109*t*t,y=106+568*t-643*t*t;return box(x-3,y-2,6,13)+dot(x,y+15,15,'#ffae4144')+dot(x,y+15,6,'#ffefa3')})
 )).join('')+
 box(-298,466,596,28,'#672039')+box(-303,456,606,15,'#ea6549')+
 box(-132,517,264,360,'#562146',87)+box(-112,540,224,350,'#24183a',83)+
 box(-1500,640,3000,460,'url(#apDusk)')
 const frame=path('M-156 385V226A156 130 0 0 1 156 226V385Z','#80233b')+
 path('M-143 375V224A143 118 0 0 1 143 224V375Z','url(#apLight)','stroke="#ffab58" stroke-width="6"')+
 box(-16,94,32,27,'#ffad61',2)+
 line('M-139 227H139M-78 123L0 227L78 123M0 110V227','#d56938',4)+
 many(13,i=>use('apSpark',(i*71)%256-128,211+i*29%105,.3+i%4*.13))
 const railing=box(-172,339,344,12,ink,6)+box(-171,339,342,3,'#ff9454',1)+
 many(15,i=>box(-163+23*i,349,5,68))+
 many(7,i=>line('M'+(-160+46*i)+' 382q22-50 45 0q-22 49-45 0',ink,3))+
 box(-176,414,352,10)+box(-184,423,368,10,'#f48a52')+box(-179,433,358,15,'#9f2a3d')+box(-162,448,324,8,'#631835')
 // The balcony. A hand tosses one kernel in a short arc toward her mouth.
 const pack=path('M-50-55Q-39-8-48 60L49 60Q42 10 50-55Z','#ff94ad','stroke="#421627" stroke-width="2"')+
 many(23,i=>{const a=i*Math.PI*2/23,edge=t=>[Math.cos(t)*44,Math.sin(t)*52];return path('M0 8L'+edge(a)+'L'+edge(a+.127)+'Z','#ffc4bb')})+
 box(-51,-56,102,6,'#e8361c')+box(-49,54,99,6,'#e8361c')+
 logo('AY PAPI!',-41,-42,82,'#c71819')+logo('POPCORN',-41,-23,82,'#281429')+
 use('apPop',-4,9,1.34,-28)+use('apPop',14,19,.73,15)+use('apPop',-21,23,.68,55)+
 box(-40,33,80,13,'#341523',1)+'<text y="42.5" text-anchor="middle" fill="#fff8ca" font-family="Arial,sans-serif" font-weight="900" font-size="8">CARAMEL CHURRO</text>'
 const curls=dot(0,-4,62)+many(19,i=>{let t=i*6.283/19;return dot(Math.sin(t)*57,Math.cos(t)*45-8,14+(i*17)%12)})+
 many(6,i=>line('M'+(-60+i*18)+' '+(-43-(i===2||i===3?19:9))+'q-1-11 13-9','#56304b',4))
 const face=curls+dot(0,-64,30)+dot(-16,-67,18)+dot(19,-61,18)+
 path('M-38-40Q-6-62 35-40Q0-53-38-23Z','#f4423b')+
 dot(40,14,9,'#bf5135')+dot(-40,14,9,'#bf5135')+
 path('M-39-10Q-27-11-15-34Q-11-15 37-12Q39 42 0 46Q-38 41-39-10Z','#cb5f38')+
 path('M-38-10Q-25-12-15-32Q-10-16 33-12Q33 26 8 41Q-34 39-38-10Z','#ef8c53')+
 [-1,1].map(d=>group('scale('+d+' 1)',line('M10-4Q20-11 29-6',ink,3)+
 line('M9 6Q17 14 26 5L30 4M25 7L30 8',ink,2.7)+dot(24,17,6,'#ec6350')+dot(14,16,1,'#9c4236')+dot(18,14,.9,'#9c4236')+
 line('M40 19a8 14 0 1 0 1 0','#ffd854',3)+dot(40,18,3,'#fff999'))).join('')+
 line('M-1 6L-5 17L1 17','#ad3b2a',1.8)+
 '<g id="apSmile">'+path('M-16 23Q-4 26 0 23Q9 26 16 22Q1 46-16 23','#a61731')+path('M-14 24Q0 29 14 23Q0 35-14 24',butter)+'</g>'+
 '<g id="apBite">'+dot(0,26,10,'#ac2036')+dot(0,26,7)+path('M-6 29Q0 24 6 29Q0 36-6 29',rose)+'</g>'
 const woman=path('M-110 357Q-115 267-78 262L-39 249V225H-8V249L40 260Q57 264 72 346Z','#b74937')+
 path('M-109 356Q-115 273-80 263L-47 254Q-20 284 6 251Q80 251 80 349Z','#f64030')+
 path('M-84 270Q-72 284-58 265Q-40 295-20 276Q-6 295 15 267L33 308H-79Z','#ff803d')+
 group('translate(-22 210)',face,'apFace')+
 '<g id="apSnack">'+group('translate(40 303) rotate(9)',many(15,i=>use('apPop',-37+i%5*18,-55-Math.sin(i%5*.8)*12+(i%3)*6,.72+(i%5)*.06,i*51))+pack)+
 path('M104 347Q132 300 104 289L80 284Q72 285 78 291L92 298L70 294Q62 296 70 301L87 308L68 304Q60 308 69 312L88 319Q74 315 74 322L91 333L91 346Z','#ee8652','stroke="#ad402f" stroke-width="1.4"')+'</g>'+
 '<g id="apHand">'+path('M-105 347L-109 286Q-119 273-111 253L-98 236Q-90 233-92 242L-100 257L-87 245Q-80 244-82 251L-95 265Q-93 271-84 265L-77 258Q-70 257-72 264L-87 285L-73 347Z','#eb8050','stroke="#ac402e" stroke-width="2"')+
 line('M-107 294L-86 290','#ffcc52',6)+line('M-106 301L-84 296','#ffeb92',3)+'</g>'+
 '<g id="apBitePop">'+use('apPop',0,0,.78)+'</g>'
 const drapes=[1,-1].map((s,i)=>group('scale('+s+' 1)','<g id="apCurtain'+i+'">'+
 path('M-144 339V223Q-143 116 5 109L5 339Z','url(#apShade)')+
 path('M-130 339V211Q-105 124-6 115Q-75 169-74 339Z','#a62242')+
 path('M-50 339Q-48 177-9 128L-23 339Z','#b63246')+
 line('M1 112V338',sun,3)+'</g>')).join('')
 // Two onlookers share a glance before turning up to the window.
 function neighbor(i){
  const skin=i?'#ffae76':'#aa492d',lit=i?'#ffce8a':'#de7538'
  const coat=i?'#c82b4f':'#11616a'
  const hair=i?dot(-64,-86,55)+dot(-99,-73,29)+dot(-45,-83,48)+line('M-79-119Q-46-135-37-110','#65324f',7)+path('M-98-27Q-121-82-5-71Q80-75 52-15L-21 9L-48 84Q-111 22-98-27')+line('M-100-58Q-70-90-28-69',sun,10):
   path('M-87 17L-97-76L38-60L-12 29L-54 58Z')+path('M-97-23Q-123-116-5-110Q41-106 53-49L120-37Q135-29 93-26L-93-12Z','#ed6437')+path('M-38-105Q9-100 14-50L53-49Q38-110-38-105','#ffb444')+line('M-93-21L53-48L116-34',ink,6)+dot(-29,-111,7,sun)
  const profile=path('M-63-58L35-54Q55-39 50-2L75 24Q83 33 52 34L47 62Q45 81 3 73L-5 129L-83 116L-47 32Z',skin,'stroke="'+ink+'" stroke-width="5"')+path('M15-55Q54-40 47 1L72 26L50 30L45 58Q34 76 3 67L-21 44Q17 31 15-55Z',lit)
  const head=profile+hair+dot(-37,15,18,skin)+line('M-44 17Q-42 3-31 16',ink,4)+
  (i?line('M-38 30a14 19 0 1 0 1 0',sun,6)+path('M17 49L50 40L60 48L43 55Z','#b42031'):path('M3 52Q25 22 52 35L67 50Q51 41 38 48Q19 59 3 52'))+
  dot(31,4,15,butter)+'<g id="apEye'+i+'">'+dot(38,4,8)+dot(40,0,2,butter)+'</g>'+
  (i?line('M10 4a22 22 0 1 0 44 0a22 22 0 1 0-44 0L-29 9',ink,5):line('M29 59L44 56',ink,3))+
  '<g id="apBrow'+i+'">'+line('M15-20Q24-31 46-23',ink,6)+'</g>'
  return '<g id="apNeighbor'+i+'">'+path('M-190 358Q-220 125-85 90L-16 85Q82 89 69 358Z',coat)+
  '<g id="apHead'+i+'">'+head+'</g>'+path('M-105 115L-76 72L-6 108L12 83L51 149L14 136L-8 171Z',i?'#ff8269':'#3b9e94')+
  line('M-184 174Q-163 118-104 110L-79 74',sun,6)+line('M-13 171V297',ink,5)+
  '<g id="apMark'+i+'"><text x="65" y="-78" transform="rotate(12)" fill="'+sun+'" font-family="Georgia,serif" font-weight="bold" font-size="100">'+(i?'!':'?')+'</text></g></g>'
 }
 const shout=path('M-272 43L-212 8L-271-70L-144-48L-174-97L-49-66L-2-162L15-67L145-96L133-50L254-83L224-14L279 32L168 54L184 101L59 78L-34 106L-94 68L-227 93L-205 46Z','#ed3020','stroke="#fff5ce" stroke-width="6" stroke-linejoin="round"')+logo('AY PAPI!',-187,-39,383,butter)
 const whisper=box(-123,-36,246,72,butter,36)+path('M68 32L113 57L95 27Z',butter)+'<text x="0" y="12" text-anchor="middle" fill="#2c1334" font-family="Georgia,serif" font-size="39" font-weight="bold" font-style="italic">Lucky her…</text>'
 const world='<g id="apStreet">'+backdrop+frame+'<g id="apReveal">'+woman+'</g>'+'<clipPath id="apWindow"><path d="M-143 339V224A143 118 0 0 1 143 224V339Z"/></clipPath><g clip-path="url(#apWindow)">'+drapes+'</g>'+use('apPot',-144,309,1.14)+use('apPot',145,314,.93)+railing+'</g>'
 screen.innerHTML=defs+world+neighbor(0)+neighbor(1)+'<g id="apShout">'+shout+'</g><g id="apWhisper">'+whisper+'</g>'+many(26,i=>'<g id="apFly'+i+'">'+use('apPop',0,0)+'</g>')
 const el=id=>document.getElementById('ap'+id)
 const move=(id,x,y,s=1,a=0)=>el(id).setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+s+')')
 const unit=x=>Math.min(1,Math.max(0,x))
 const ease=x=>{x=unit(x);return x*x*(3-2*x)}
 const pop=x=>{x=unit(x)-1;return 1+2.70158*x*x*x+1.70158*x*x}
 let wide=0
 function layout(){
  wide=film.open?Math.max(368,film.clientWidth*900/Math.max(1,film.clientHeight)):1600
  screen.setAttribute('viewBox',[-wide/2,0,wide,900].join(' '))
 }
 const duration=9310
 function draw(ms){
  const t=(ms-Math.min(660,Math.max(0,(ms-2440)*.425)))/1000, rise=ease((t-3.12)/1.18), zoom=1+(Math.max(1.95,Math.min(wide/323,3.02))-1)*rise+.042*unit(t/8)
  const focus=450-209*rise
  move('Street',0,450-focus*zoom,zoom)
  el('Reveal').style.opacity=ease((t-3.48)/.19)
  const quip=pop((t-2.62)/.22)*(1-ease((t-3.39)/.22))
  move('Whisper',Math.min(wide*.065,119),wide<740?542:510,Math.min(1.15,wide/445)*quip,4)
  const people=Math.min(wide/595,1.24)
  for(let i=0;i<2;i++){
   const d=i?-1:1,q=t-i*.18,glance=ease((q-1.04)/.28)-ease((q-1.82)/.38),look=ease((q-1.82)/.47),lift=pop((q-.98)/.34)
   el('Neighbor'+i).setAttribute('transform','translate('+(-d*(Math.min(wide*.32,340)+rise*wide*.2))+' '+(842-167*people+rise*490)+') scale('+(people*d)+' '+people+')')
   move('Head'+i,look*14,5*Math.sin(t*3+i)-14*lift,1,5*glance-39*look)
   move('Eye'+i,glance*2-4*look,-7*look)
   move('Brow'+i,0,-lift*11)
   move('Mark'+i,0,-8*lift,lift*(1-ease((q-2.5)/.32)))
   move('Curtain'+i,-121*ease((t-3.52)/.88),0)
  }
  const yell=pop((t-.83)/.36)*(1-ease((t-2.4)/.25))
  move('Shout',0,500,Math.min(wide/634,1.19)*yell,-7+Math.sin(t*17)*yell*1.1)
  const toss=unit((t-4.56)/.73),chew=unit((t-5.29)/.62),bite=ease((t-5.03)/.14)-ease((t-5.32)/.095)
  const flick=ease((t-4.29)/.31)-ease((t-4.64)/.51)
  el('Hand').setAttribute('transform','rotate('+(flick*14)+' -90 336) translate(0 '+(-13*flick)+')')
  move('BitePop',-86+64*toss+22*flick*(1-toss),234-12*flick+2*toss-4*toss*(1-toss)*63,.97*(1-ease((t-5.2)/.12)),toss*240)
  move('Face',-22,210+Math.sin(chew*Math.PI*4)*2,1,-6*Math.sin(Math.PI*toss)+4*ease((t-5.45)/.6))
  el('Bite').style.opacity=bite;el('Smile').style.opacity=1-bite
  move('Snack',0,12-15*pop((t-5.31)/.53))
  punch.style.opacity=ease((t-5.4)/.27)
  punch.firstElementChild.style.transform='translateY('+(40*(1-pop((t-5.4)/.47)))+'px) rotate(-4deg)'
  const exit=ease((t-8.06)/.59)
  if(film.open)film.style.opacity=1-exit
  ;(film.open?film:tv).style.setProperty('--elapsed',ms/duration)
  if(t<7.2&&!ms)for(let i=0;i<26;i++)move('Fly'+i,0,0,0)
  if(t<7.2)return
  for(let i=0;i<26;i++){
   const a=i*2.4, u=unit((t-7.22-(i%5)*.074)/.88),r=u*(.63+i%4*.1)
   const x=40*zoom*(1-u)+Math.cos(a)*r*wide
   const y=450+(246-focus)*zoom+Math.sin(a)*r*920-490*u*(1-u)
   move('Fly'+i,x,y,u*(4+i%6)*Math.min(1,wide/780),a*90+332*u)
  }
 }
 // Sound is opt-in. Use a device voice for the call and short filtered noise for the crunch.
 let ac,voice,muted=true
 function effect(hz,delay,crunch=false){
  if(!ac||muted)return
  const now=ac.currentTime+delay,g=ac.createGain()
  let src
  if(crunch){
   const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.06),ac.sampleRate),data=buf.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   src=ac.createBufferSource();src.buffer=buf
  }else{
   src=ac.createOscillator();src.frequency.setValueAtTime(hz,now);src.frequency.exponentialRampToValueAtTime(hz*2.35,now+.064)
  }
  g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(crunch?.095:.075,now+.004);g.gain.exponentialRampToValueAtTime(.0001,now+.1)
  src.connect(g);g.connect(ac.destination);src.start(now);src.stop(now+.105)
 }
 function call(){
  if(muted||!('speechSynthesis' in window))return
  try{
   voice=new SpeechSynthesisUtterance('¡Ayyy, papi!')
   voice.lang='es-MX';voice.rate=.91;voice.pitch=1.29
   const spanish=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('es'))
   const pick=spanish.find(v=>/Paulina|Monica|Mónica|Sabina|Helena|Lucia|Marisol|Dalia|Paloma|Elvira|female/i.test(v.name))||spanish[0]
   if(pick){voice.voice=pick;voice.lang=pick.lang}
   speechSynthesis.speak(voice)
  }catch{}
 }
 function silence(){
  if(voice){speechSynthesis.cancel();voice=null}
  if(ac){ac.close().catch(()=>{});ac=null}
 }
 function sound(on){
  muted=!on
  const audio=film.open?film.querySelector('.sound'):tvSound
  audio.textContent=on?'Sound on':'Sound off'
  audio.setAttribute('aria-pressed',String(on))
  if(!on){silence();return}
  try{ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});effect(240,0)}catch{}
  if('speechSynthesis' in window)speechSynthesis.getVoices()
 }
 const cues=[[820,call],[1810,()=>effect(340,0)],[2030,()=>effect(510,0)],[5210,()=>effect(530,0)],[5950,()=>{for(let i=0;i<8;i++)effect(0,i*.038,true)}],[6340,()=>[392,494,587,784].forEach((hz,i)=>effect(hz,i*.09))],[7910,()=>{for(let i=0;i<11;i++)effect(200+i*46,i*.06)}]]
 // The dialog and both photographed TVs share one SVG and one playback clock.
 let raf=0,stamp=0,elapsed=0,paused=true,returnTo
 let visible=false,tuned=true,previewed=false,ended=false
 function stop(){
  cancelAnimationFrame(raf)
  paused=true
  if(voice){speechSynthesis.cancel();voice=null}
  ac?.suspend().catch(()=>{})
  if(film.open)pause.textContent='Play'
  else tvPause.textContent='Play'
 }
 function play(){
  if(!film.open&&!tuned)return
  cancelAnimationFrame(raf)
  if(ended){elapsed=0;ended=false;draw(0)}
  paused=false
  ;(film.open?pause:tvPause).textContent='Pause'
  ac?.resume().catch(()=>{})
  stamp=performance.now();raf=requestAnimationFrame(tick)
 }
 function restart(){
  stop();elapsed=0;ended=false;draw(0);play()
 }
 function tick(now){
  if(paused)return
  const before=elapsed
  elapsed+=Math.max(0,Math.min(130,now-stamp));stamp=now
  if(elapsed>=duration){
   if(film.open){end();return}
   stop();ended=true
   draw(0);draw(7680);tv.style.setProperty('--elapsed',1)
   return
  }
  draw(elapsed)
  for(const [at,f] of cues)if(at>before&&at<=elapsed)try{f()}catch{}
  raf=requestAnimationFrame(tick)
 }
 function preview(){
  if(!visible||film.open||!tuned||previewed||document.hidden||reduced.matches)return
  previewed=true;restart()
 }
 function mountTV(){
  tv.append(screen,punch)
  layout();sound(false);elapsed=0;ended=true;paused=true
  draw(0);draw(7600);tvPause.textContent='Play'
  tv.style.setProperty('--elapsed',0)
  preview()
 }
 function end(){
  if(!film.open)return
  stop();silence()
  film.close();document.documentElement.classList.remove('at-movies')
  mountTV()
  if(returnTo?.getClientRects().length)returnTo.focus({preventScroll:true})
 }
 function begin(trigger){
  if(film.open)return
  stop();silence();returnTo=trigger
  film.querySelector('.film-controls').before(screen,punch)
  film.showModal();document.documentElement.classList.add('at-movies')
  layout();sound(false);restart()
  try{sessionStorage.setItem('aypapi.balcony.1','seen')}catch{}
 }
 audio.onclick=tvSound.onclick=()=>{
  sound(muted)
  if(!muted&&(elapsed>=820||ended))restart()
 }
 pause.onclick=tvPause.onclick=()=>paused?play():stop()
 document.getElementById('tvReplay').onclick=restart
 film.querySelector('.skip-film').onclick=end
 film.oncancel=e=>{e.preventDefault();end()}
 room.addEventListener('tune',e=>{
  tuned=e.detail.channel==='film'
  if(film.open)return
  stop();sound(false)
  if(tuned&&e.detail.inside){previewed=true;restart()}
  else if(tuned)mountTV()
 })
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.3
  if(film.open)return
  if(!visible){stop();sound(false)}
  else preview()
 },{threshold:[0,.3]}).observe(room)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else preview()})
 window.addEventListener('resize',()=>{if(film.open){layout();draw(elapsed)}})
 window.addEventListener('hashchange',end)
 reduced.addEventListener('change',()=>{if(reduced.matches){stop();end()}})
 for(const b of document.querySelectorAll('.replay-film'))b.addEventListener('click',()=>begin(b.closest('#mobileLinks')?document.getElementById('openMenu'):b))
 mountTV()
 let seen=false
 try{seen=!!sessionStorage.getItem('aypapi.balcony.1')}catch{}
 if(!location.hash&&!reduced.matches&&scrollY<4&&(!seen||new URLSearchParams(location.search).get('intro')==='1'))begin()
})()
