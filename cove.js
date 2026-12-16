// Tidepool Cove. Each drawing uses its ground contact as the local origin.
const ink='#442f2c',cream='#fff6d8',wood='#a35937'
const shape=(d,c='none',s=ink,w=4)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const oval=(x,y,a,b,c,s='none',w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const g=(x,y,s,art,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${art}</g>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const shade=(r)=>oval(0,0,r,r*.25,'#61341a35')
const grass=shape('M-16 0q1-12-9-21 17 2 21 15Q-8-28 1-35q9 9 6 24 7-11 20-10Q15-9 16 0','#65af4a','#315940',3)
const daisy=repeat(5,i=>g(0,0,1,oval(0,-7,5,7,cream),72*i))+oval(0,0,5,5,'#ffb323')
const shell=shape('M-10 4Q-23-8-11-9Q-6-20 1-12Q12-16 12-6Q22 1 7 6L1 10Z','#ffb18e','#b4614a',2)+shape('M-10-8L0 5 0-11M11-5L4 5','none','#cb7057',2)
const pebble=shape('M-23 0Q-26-10-9-21L7-20Q26-9 21 1Q9 11-23 0Z','#8a8480',ink,3)+shape('M-18-8L-8-18 6-17 12-10-5-6Z','#d4c2a8','none')
const leaf=shape('M-1 0Q30-59 92-41L77-34 105-36Q135-26 148 12Q118-4 95 3L91-11 86 5 59 7 51-6 48 10Q20 13-1 0Z','#5cb84c','#254732',4)+shape('M6-4Q58-48 141 5Q112-6 96 1L92-12 85 3 60 5 51-8 47 8Q25 12 6-4','#228457','none')+shape('M16-15Q40-35 77-34','none','#bddd55',6)
const palm=shade(64)+shape('M-23-3Q21-88-22-195L3-201Q52-110 21-1Q1 13-23-3Z',wood)+shape('M-18-5Q22-89-17-190L-5-185Q31-79 0 1Z','#ecad58','none')+shape('M-11-34Q6-23 25-35M-6-68Q11-58 30-68M-6-104Q15-94 27-107M-10-137Q7-126 22-140M-18-169Q-2-159 10-169')+
 g(-12,-183,1,[[-1,-1,50],[1,1,-45],[-1,1,-8],[1,1,1],[1,1,38],[-1,1,35]].map(([x,y,a],i)=>g(0,0,(i<2?.83:1),`<g transform="scale(${x} 1) rotate(${a})">${leaf}</g>`)).join(''))+
 oval(-5,-162,17,18,'#8e4c2b',ink)+oval(20,-158,14,16,'#ae6534',ink)+oval(-11,-167,5,4,'#e39747')+g(-20,3,.94,grass)+g(22,4,.78,grass)
const capyHead=oval(-35,-62,14,16,'#8d5031',ink,5)+oval(35,-62,14,16,'#8d5031',ink,5)+shape('M-49-25Q-50-74-7-74Q43-79 50-34Q61 2 37 10Q-4 22-40 9Q-58 3-49-25Z','#ce8346',ink,5)+shape('M-45-24Q-47-57-17-67L2-69Q-30-63-45-24','#f5b561','none')+
 oval(7,-10,31,20,'#955131')+oval(7,-15,28,16,'#ab623c')+
 [-1,1].map(s=>oval(4+32*s,-29,4.7,6,ink)+oval(5+32*s,-31,1.5,1.6,cream)+oval(3+36*s,-16,7,4,'#f19568')).join('')+
 shape('M1-21Q7-25 14-21Q15-17 8-15Q1-16 1-21Z',ink,ink,2)+shape('M8-14V-8Q3-3-3-8M8-8Q14-3 19-9','none',ink,3.8)+
 oval(-6,-85,18,16,'#ff921e',ink,4)+oval(-12,-91,5,3,'#ffcd53')+shape('M-5-101Q2-120 19-111Q12-97-5-101Z','#7abd46',ink,3)
const capy=shade(69)+shape('M-60-8Q-79-46-50-85Q-35-100 16-92Q64-79 51-23Q43 8-5 5Q-44 10-60-8Z','#ae632e',ink,5)+oval(-2,-32,41,33,'#f7b867')+[-1,1].map(s=>oval(36*s,-6,16,13,'#9b532f',ink,5)+g(s*44,-40,1,oval(0,0,11,18,'#bf7238',ink,4),s*28)).join('')+shape('M-47-70Q-5-53 45-74L34-50 6-36-40-54Z','#f25137')+g(0,-76,1.13,capyHead)
const tent=shade(132)+shape('M-127-10L-49-142L50-163L137-39L45 2Z','#d98139')+shape('M-49-142L50-163Q79-106 137-39L45 2Q-22-65-49-142Z','#ffad31')+shape('M-35-136L-15-139Q16-75 63-14L48-8Z','#ffdf7b','none')+shape('M40-155L51-157Q77-107 128-40L114-38Z','#ffdc7f','none')+shape('M-127-10Q-73-76-49-142Q-16-67 45 2Z','#fff2c6')+shape('M-101-9Q-59-38-48-112Q-27-49 14-2Z','#703c30')+shape('M-80-9Q-64-35-47-107Q-50-44-11-4Z','#392833','none')+shape('M-60-154L-45-131M-36-157L-52-130','none',ink,7)+shape('M-49-144L-154-7M52-161L158-40','none',ink,2)+shape('M-156-17L-152 1M154-49L161-35','none',wood,7)+shape('M30-104L67-116L86-87L47-73Z','#815132')+shape('M32-103L69-113M50-107L65-81','none',cream,4)
const fire=shade(57)+repeat(9,i=>g(Math.cos(i*.7)*42,Math.sin(i*.7)*13,.56,pebble))+[-1,1].map(s=>g(0,-12,1,shape('M-35-7H35V8H-35Z',wood)+oval(35,0,5,8,'#eed294',ink,2),s*19)).join('')+
 '<g class="flame">'+shape('M-7-16Q-42-25-24-62Q-18-46-13-48Q-18-76 6-94Q2-72 18-56L26-70Q45-18-7-16Z','#ff572e')+shape('M-6-18Q-22-25-12-44L-6-39Q1-47 4-64Q28-26-6-18Z','#ffe049','none')+oval(-18,-87,4,7,'#ff7c37')+oval(18,-109,4,6,'#ffdb4f')+'</g>'
const lamp=shade(32)+shape('M-8 0V-115H52V-104H5V0Z',wood)+shape('M42-104V-84M23-45H61L56-76H28Z','#ffd552')+shape('M21-76L40-93 62-76Z','#f45139')+oval(41,-61,7,11,cream)
const bush=shade(44)+repeat(5,i=>g((i-2)*14,0,.92,grass,(i-2)*16))+g(-17,-20,1,daisy)+g(12,-29,1.2,daisy)+g(24,-11,.7,daisy)
const stool=shade(53)+shape('M-43-46H43L40 0Q0 15-41 0Z',wood)+shape('M-35-4V-37M-20 3V-18M15 4V-26M31-1V-36')+oval(0,-45,43,17,'#fac982',ink)+oval(0,-45,27,9,'none',wood,3)
const duck=shade(38)+shape('M-38-33Q-35 7 3 2Q42 2 29-34Q40-66 10-66Q-11-66-12-32Z','#ffdc4c')+oval(-15,-18,14,8,'#ee962f')+oval(19,-45,4,5,ink)+shape('M29-42Q56-40 31-31Z','#ff7a28')
const flag=shade(26)+shape('M0 0V-129','none',wood,8)+shape('M1-125L77-101L1-76Z','#ff6343')+g(26,-101,1,daisy)+oval(0,-132,7,7,'#ffcf39',ink)
const pond=oval(0,-10,86,39,'#3ea6b1','#b99b63',9)+oval(0,-6,81,32,'#68e0db')+oval(-29,-4,25,11,'#57af50','#246741',3)+g(-29,-9,1,daisy)+g(60,12,.8,pebble)+g(75,-8,.9,grass)
const cat=shade(42)+shape('M18-9Q60-3 45-41','none',ink,16)+shape('M18-9Q60-3 45-41','none','#ef984b',9)+oval(0,-23,27,29,'#eb9343',ink)+shape('M-33-46L-30-91L-10-76H12L31-91L35-49Q32-25 0-28Q-33-26-33-46Z','#ffa54d')+oval(0,-45,19,12,cream)+oval(-17,-56,4,5,ink)+oval(17,-56,4,5,ink)+shape('M-4-48L0-44L4-48M0-44V-40',ink,ink,3)
const puffin=shade(39)+oval(-12,-2,15,7,'#f98b35',ink)+oval(13,-2,15,7,'#f98b35',ink)+oval(0,-38,30,36,'#34445a',ink)+oval(6,-32,23,28,cream)+oval(-1,-72,32,31,'#34445a',ink)+oval(6,-70,25,24,cream)+oval(2,-77,4,5,ink)+shape('M17-78Q42-83 50-58L18-59Z','#fe7941')+shape('M-16-48Q-39-54-37-15Q-12-19-16-48Z','#44516c')
const turtle=shade(59)+[-1,1].map(s=>oval(s*27,-2,15,9,'#7cbc62',ink)).join('')+oval(0,-23,47,26,'#d7ad58',ink)+shape('M-47-21Q-47-62-4-62Q36-63 45-23Q19-10-47-21Z','#4a985d')+shape('M-24-54L-4-34L16-57M-4-34L-8-19','none','#245438',4)+oval(43,-30,24,22,'#95cd5e',ink)+oval(47,-33,4,5,ink)+shape('M54-23Q58-20 64-24','none',ink,3)
export const stock=[
 ['Coconut palm',4,palm,320,350],['Canvas tent',12,tent,334,220],['Campfire',5,fire,135,150],['Flower patch',2,bush,122,85],['Lantern',5,lamp,132,165],['Tree stump',3,stool,118,92],['Duckling',8,duck,109,96],['Camp flag',6,flag,174,176],['Lily pond',10,pond,194,120],['Ginger cat',15,cat,126,126],['Pebbles',1,pebble,64,52],['Mango',0,capy,170,235],['Puffin',0,puffin,128,141],['Turtle',0,turtle,152,100]
]
export const starter=()=>[[0,252,348,1],[1,528,387,.86],[11,329,490,1],[2,474,506,.96],[3,186,427,.85],[3,643,425,.79],[10,588,502,1]]
const props={
 Study:shape('M-51-53L0-44L49-53L46-9L0-1L-48-9Z','#387bc7')+shape('M-46-56Q-23-61 0-48Q25-61 46-56V-17Q19-19 0-9Q-19-19-46-17Z',cream)+shape('M0-48V-9M9-38L32-43M9-28L32-33M-9-38L-32-43','none',ink,3),
 Work:shape('M-47-51H47L41-8H-41Z','#90b7ce')+shape('M-50-8H51V0H-50Z','#527995')+oval(0,-29,7,7,cream),
 Health:shape('M-66-36H66','none',ink,13)+[-1,1].map(s=>g(53*s,-36,1,shape('M-8-20H8V20H-8Z','#586b89')+oval(0,0,4,5,cream))).join(''),
 Personal:shape('M-18-32H19L15-1H-14Z','#df8040')+g(0,-35,.72,bush)
}
export const variants={0:['Tropical','Autumn'],1:['Honey','Ocean','Rose'],3:['Daisy','Pink'],4:['Sunset','Ocean'],7:['Coral','Ocean','Mint'],9:['Ginger','Silver']}
function paint(id,art,variant){
 if(!variant)return art
 const pairs={0:[['#5cb84c','#df8b38'],['#228457','#b94d2f'],['#bddd55','#ffd866']],1:[['#ffad31',variant===1?'#52bfe3':'#ef85a4'],['#ffdf7b',cream],['#ffdc7f',cream]],3:[[cream,'#ffb4be']],4:[['#f45139','#32a8c0']],7:[['#ff6343',variant===1?'#59a9fa':'#39c892']],9:[['#ffa54d','#a0abb8'],['#eb9343','#737e90'],['#ef984b','#818993']]}
 return (pairs[id]||[]).reduce((s,[from,to])=>s.replaceAll(from,to),art)
}
export function drawing(i,type,variant){
 const [,,art,w,h]=stock[i]
 return `<svg viewBox="${-w/2} ${-h+23} ${w} ${h}" aria-hidden="true">${paint(i,art,variant)}${i===11?props[type]||"":""}</svg>`
}
export const portrait=`<svg viewBox="-61 -118 122 141" aria-hidden="true">${capyHead}</svg>`
const beach='M119 358Q134 309 236 300Q325 244 409 270Q489 251 554 304Q668 307 694 377Q768 425 705 487Q710 536 598 550Q553 607 452 588Q343 636 255 577Q137 578 126 518Q44 495 92 430Q56 387 119 358Z'
const transform=(n)=>'translate(400 438) scale('+n+') translate(-400 -438)'
const land=repeat(4,i=>`<g transform="${transform([1.197,1.115,1.069,1.038][i])}">${shape(beach,['#92fff340','#72eddca1','#fffdeb','#dc9959'][i],'none')}</g>`)+shape(beach,'#ffe398','#f2bd66',6)+
 shape('M158 375Q197 321 287 318Q334 275 431 299Q532 277 607 342Q669 355 654 395Q695 430 629 448Q603 491 533 465Q482 486 444 455Q394 488 328 463Q260 500 235 459Q131 463 159 418Q122 406 158 375Z','#a7d95f','#efd37b',9)+
 shape('M116 468Q176 502 252 489Q218 515 119 481M566 461Q642 453 663 413Q692 434 641 461Z','#fff1b1','none')+
 repeat(76,i=>{
  const a=i*2.4,r=.78+.17*Math.sin(i*539)
  return oval(400+Math.cos(a)*312*r,437+Math.sin(a)*163*r,2+i%5,1+i%3,'#aa71244a')
 })+g(208,520,.87,shell,-18)+g(548,547,.83,shell,33)+g(370,570,1.15,shape('M0-23L6-8 23-8 11 4 14 18 0 11-15 18-10 4-23-7-7-8Z','#ff8154','#ca5538',3),21)+g(138,426,.72,pebble)+g(154,438,.45,pebble)+g(595,473,.6,grass)+g(269,457,.45,grass)+g(393,395,.66,grass)+g(556,486,.56,daisy)+g(235,472,.74,daisy)
export function sea(){
 return `<div class="sea" aria-hidden="true"><svg class="ripples"><defs>
 <pattern id="grid" width="82" height="44" patternUnits="userSpaceOnUse"><path d="M0 22L41 0L82 22L41 44Z" fill="none" stroke="#062e5b" stroke-opacity=".16" stroke-width="1"/></pattern>
 <pattern id="surf" width="450" height="270" patternUnits="userSpaceOnUse">${repeat(24,i=>{
 const x=i*149%440,y=i*i*57%260
 return g(x,y,.4+i%6*.13,i%7?shape('M0 0q7 4 15 0t16 0','none','#cbffff',2.8):shape('M0-8Q0 0 7 0Q0 0 0 8Q0 0-7 0Q0 0 0-8','#fcffde','none'))
 })}</pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><rect width="100%" height="100%" opacity=".32" fill="url(#surf)"/></svg></div>`
}
export function map(items,editing=false,selected=-1){
 return `<svg class="cove" viewBox="0 0 800 720" aria-label="Mango’s island" stroke-linecap="round" stroke-linejoin="round">
 <defs><radialGradient id="warm"><stop stop-color="#fff68a" stop-opacity=".85"/><stop offset="1" stop-color="#ffac32" stop-opacity="0"/></radialGradient></defs>
 <g class="ground">${land}</g>
 ${items.map(([id,x,y,s,flip,stored,tint],i)=>({id,x,y,s,flip,stored,tint,i})).sort((a,b)=>a.y-b.y).map(({id,x,y,s,flip,stored,tint,i})=>{
 if(stored)return ''
 const [name,,art,w,h]=stock[id]
 const action=editing?'move':id===11?'profile':id===2?'journal':id===1?'rest':''
 return `<g transform="translate(${x} ${y})" ${action?`role="button" aria-label="${editing?'Move '+name:id===2?'Campfire journal':id===1?'Focus in tent':'Mango’s progress'}" tabindex="0" data-do="${action}" data-i="${i}"`:''} class="prop object${id} ${i===selected?'picked':''}">
 ${i===selected?oval(0,0,62,18,'#fffd96','#fff',6):''}
 ${[2,4].includes(id)?'<circle class="warm" r="152" cy="-35" fill="url(#warm)" pointer-events="none"/>':''}
 <g transform="scale(${flip?-s:s} ${s})">${paint(id,art,tint)}</g>
 ${action?'<rect x="'+(-w*s*.28)+'" y="'+(-h*s*.71)+'" width="'+(w*s*.56)+'" height="'+(h*s*.71)+'" fill="transparent"/>':''}</g>`
 }).join('')}
 </svg>`
}
