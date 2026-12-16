import {zones,places,stock} from './cove'
import {day,market} from './game'
const $=s=>document.querySelector(s)
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
let zoom=1,panX=0,panY=0,zone=0,frame,context,voices=[],soundKey='',timer
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const area=()=>zone
export function travel(i){
 zone=i;zoom=1;panX=panY=0
 project()
}
export function magnify(step){
 zoom=clamp(zoom+step,.52,2.4);project()
}
export function project(){
 const svg=$('.cove')
 if(!svg||!['edit','island','tasks'].includes(document.body.dataset.mode))return
 const scale=svg.clientWidth/800
 panX=clamp(panX,-380*zoom,380*zoom)
 panY=clamp(panY,-250*zoom,250*zoom)
 svg.style.transformOrigin='50% 56%'
 svg.style.transform='translate('+((panX+(400-zones[zone][0])*zoom)*scale)+'px,'+(panY*scale)+'px) scale('+zoom+')'
 const name=$('[data-do=atlas] span')
 if(name)name.textContent=places[zone]
}
export function camera(){
 const root=$('#island'),touches=new Map()
 let p,blocked=false
 const distance=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 root.addEventListener('pointerdown',e=>{
  if(document.body.dataset.mode!=='island'||!e.target.closest('.sea,.cove'))return
  blocked=false
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===2){blocked=true;p={dist:distance()||1,z:zoom}}
  else p={x:e.clientX,y:e.clientY,a:panX,b:panY}
 })
 root.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId)||!p)return
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(touches.size===2&&p.dist)zoom=clamp(p.z*distance()/p.dist,.52,2.4)
  else if(touches.size===1&&p.x!=null){
   const dx=e.clientX-p.x,dy=e.clientY-p.y
   if(Math.hypot(dx,dy)<6)return
   panX=p.a+dx*800/$('.cove').clientWidth
   panY=p.b+dy*800/$('.cove').clientWidth
  }else return
  blocked=true;root.setPointerCapture(e.pointerId);project()
 })
 const end=e=>{if(touches.delete(e.pointerId)){
  const [last]=touches.values()
  p=last?{...last,a:panX,b:panY}:null
 }}
 window.addEventListener('pointerup',end)
 window.addEventListener('pointercancel',end)
 root.addEventListener('click',e=>{if(blocked&&e.detail){blocked=false;e.stopPropagation()}},true)
 root.addEventListener('wheel',e=>{if(document.body.dataset.mode==='island'){e.preventDefault();magnify(-Math.sign(e.deltaY)*.12)}},{passive:false})
 window.addEventListener('resize',project)
}
export function light(d,mode){
 const h=new Date().getHours()
 const night=d.lighting==='auto'?(h<6||h>=19):d.night
 const rain=d.weather==='rain'||(d.weather!=='clear'&&((Math.floor(Date.now()/10800000)+market())%5===1))
 document.body.classList.toggle('night',!!night||mode==='focus')
 document.body.classList.toggle('golden',!night&&[6,7,17,18].includes(h))
 document.body.classList.toggle('wet',mode==='focus'?d.timer?.sound==='Rain':rain)
}
export function breathe(d,mode){
 cancelAnimationFrame(frame)
 light(d,mode)
 if(zone>d.lands)travel(0)
 project()
 if(!['island','focus'].includes(mode)||reduced.matches)return
 const svg=$('.cove')
 const actors=[...svg.querySelectorAll('.actor')].map(el=>{
  const id=+el.dataset.id
  const p=el.closest('.prop').transform.baseVal[0].matrix
  return {el,id,x:p.e,y:p.f}
 })
 const begin=performance.now()
 let last=0
 function animate(ms){
  if(!svg.isConnected)return
  frame=requestAnimationFrame(animate)
  if(ms-last<45||document.hidden)return
  last=ms
  const t=(ms-begin)/1000
  actors.forEach(({el,id,x,y},i)=>{
   const focus=mode==='focus'&&id===11
   const age=(t+i*6)%34
   const moving=age>3&&age<9||age>19&&age<25
   const progress=clamp(Math.min((age-3)/6,(25-age)/6),0,1)
   const spot=zones.find(([cx])=>Math.abs(cx-x)<370)||zones[0]
   const partner=actors.find(a=>a.id!==id&&Math.abs(a.x-x)<239&&Math.abs(a.y-y)<130)
   const dest=partner?(x+partner.x)/2+(x<partner.x?-78:78):x+(x<spot[0]?46:-46)
   const scale=el.parentNode.transform.baseVal[0].matrix.a
   const distance=(dest-x)*(.5-.5*Math.cos(Math.PI*progress))/scale
   const sleep=!focus&&age>26
   const hop=moving?Math.abs(Math.sin(age*5))*8:0
   const meet=partner&&age>10&&age<13
   el.classList.toggle('asleep',sleep)
   el.classList.toggle('munch',!focus&&age>14&&age<18)
   el.classList.toggle('friends',!!meet&&!focus)
   if(focus){
    const u=d.timer?clamp(t/1.35,0,1):1
    el.setAttribute('transform','translate('+(-84*(1-u)**2)+' '+(-Math.abs(Math.sin(u*4*Math.PI))*8*(1-u))+') scale(1 '+(1+.012*Math.sin(3*t))+')')
   }else el.setAttribute('transform','translate('+distance+' '+((435-y)*progress*.4-hop)+') rotate('+(sleep?9:moving?Math.sin(age*5)*4:0)+') scale(1 '+((sleep ? .87:1)+.016*Math.sin(3*t+i))+')')
  })
 }
 frame=requestAnimationFrame(animate)
}
export function ambience(t,muted){
 const key=muted||!t||t.remaining!=null||Date.now()>=t.end?'':t.sound
 if(key===soundKey){if(key&&context?.state==='suspended')context.resume();return}
 clearInterval(timer)
 for(const v of voices){try{v.stop()}catch{}}
 voices=[];soundKey=key
 if(!key||key==='Quiet'||!window.AudioContext)return
 try{
  context??=new AudioContext()
  const c=context
  c.resume()
  if(key!=='Music'){
   const buffer=c.createBuffer(1,c.sampleRate*4,c.sampleRate)
   const a=buffer.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),lfo=c.createOscillator(),depth=c.createGain()
   src.buffer=buffer;src.loop=true
   filter.frequency.value=key==='Rain'?2900:550
   gain.gain.value=key==='Rain' ? .066:.135
   lfo.frequency.value=.13;depth.gain.value=key==='Rain' ? .009:.09
   lfo.connect(depth).connect(gain.gain);lfo.start()
   src.connect(filter).connect(gain).connect(c.destination);src.start();voices.push(src,lfo)
  }
  if(key==='Music'){
   let n=0
   const note=()=>{
    if(t.end<=Date.now())return ambience(null,true)
    const osc=c.createOscillator(),gain=c.createGain(),at=c.currentTime
    osc.frequency.value=[261.63,392,329.63,493.88,440,329.63,293.66,392][n++%8]
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.026,at+.18);gain.gain.exponentialRampToValueAtTime(.0001,at+3)
    osc.connect(gain).connect(c.destination);osc.start();osc.stop(at+3)
    voices.push(osc);osc.onended=()=>{voices=voices.filter(v=>v!==osc)}
   }
   note();timer=setInterval(note,1350)
  }
 }catch{}
}
export const schedule=()=>[...Array(3)].map((_,i)=>17+(market()*3+i)%26)
export const sceneIcons=(d,mode)=>mode==='island'?`<div class="explore"><button data-do="atlas" aria-label="Island map"><span>${places[zone]}</span><b>⌄</b></button></div>`:''
