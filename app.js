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
 ['Butter & Salt','Salty','Melted butter and a pinch of sea salt. The classic movie night combo.','#ffca35'],
 ['Caramel Churro','Sweet','A caramel shell dusted with cinnamon sugar for an extra crackly bite.','#ffaebd'],
 ['Chile Limón','Spicy','Tangy lime up front with a slow, smoky chile kick.','#b9dd72']
]
document.querySelector('#lineup').innerHTML=flavors.map(([name,taste,desc,color],i)=>
 `<article style="background:${color}"><div class="art"><img src="papi.svg" loading="lazy" alt="" style="filter:hue-rotate(${[0,320,75][i]}deg)"></div><strong>${taste}</strong><h3>${name}</h3><p>${desc}</p></article>`).join('')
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
 show(name,desc,[['Try again',start],['See all flavors',()=>{dialog.close();location.hash='flavors'}]])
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
document.querySelector('.billboard').innerHTML=word('AY PAPI!')
