import {area,project,travel,schedule,sceneIcons} from './living.js'
import {zones,places} from './cove.js'
import {unlocks,market} from './game.js'
import {map,sea,stock,starter,drawing,variants} from './cove'
import {day,stats} from './game'
import {createElement,Gift,Compass,Copy,RotateCw,Settings,ShoppingCart,Pencil,Undo2,FlipHorizontal,Archive,Flame,Volume2,VolumeX,Plus,X,ChevronDown,ChevronLeft,ChevronRight,Check,Ellipsis,Trash2,ArrowUp,Pause,Play,Expand,NotebookPen,Timer,ListChecks,Search,CalendarDays,SkipForward,Sun,Moon} from 'lucide'
const icons={Gift,Compass,Copy,RotateCw,Settings,ShoppingCart,Pencil,Undo2,FlipHorizontal,Archive,Flame,Volume2,VolumeX,Plus,X,ChevronDown,ChevronLeft,ChevronRight,Check,Ellipsis,Trash2,ArrowUp,Pause,Play,Expand,NotebookPen,Timer,ListChecks,Search,CalendarDays,SkipForward,Sun,Moon}
export const ico=i=>createElement(typeof i==='string'?icons[i]:i,{'aria-hidden':'true','stroke-width':2.35}).outerHTML
const round=(i,name,action)=>`<button class="bubble" title="${name}" aria-label="${name}" data-do="${action}">${ico(i)}</button>`
const link=(i,name,href)=>`<a class="bubble" aria-label="${name}" title="${name}" href="#${href}">${ico(i)}</a>`
export const fruit='<svg class="fruit" viewBox="0 0 32 32" aria-hidden="true"><path d="M22 4l4 2-1 5Q25 30 4 26L2 22Q20 21 22 4" fill="#ffcc25" stroke="#734116" stroke-width="2"/><path d="M7 23Q20 22 23 10" stroke="#fff195" stroke-width="3" fill="none"/><path d="M21 5l1-4 5 2-2 4M2 21l3 2-1 4-3-2" fill="#6c3e1f"/></svg>'
export const visitors=unlocks
export function inventory(d){
 const items=structuredClone(d.cove||starter()),guests=visitors(d)
 for(const [id,n,target,,x,y] of guests){
  if(n>=target&&!items.some(a=>a[0]===id))items.push([id,x,y,.9])
 }
 return items.filter(a=>a[0]<12||a[0]>16||guests.some(([id,n,t])=>a[0]===id&&n>=t))
}
let config={},draft,selected=-1,history=[],drag
export function resetEditor(){draft=null;selected=-1;drag=null;history=[]}
const remember=()=>{history.push(structuredClone(draft));if(history.length>40)history.shift()}
const priceFor=id=>Math.max(1,stock[id][1]-(schedule().includes(id)?2:0))
const fees=()=>draft.filter(a=>a[8]).reduce((sum,a)=>sum+priceFor(a[0]),0)
const world=()=>map(draft,true,selected,config)
export function status(d){
 const {level,streak,coins,xp}=stats(d)
 return `<a href="#profile" class="meter" aria-label="Profile, level ${level}, ${streak} day streak, ${coins} bananas">
 <span>${drawing(11)}<b>Lv ${level}<progress max="200" value="${xp%200}"></progress></b></span>
 <span>${ico(Flame)}${streak}</span><span>${fruit}${coins.toLocaleString('en-US')}</span></a>`
}
export function home(data,mode){
 const editing=mode==='edit'
 if(editing&&!draft){travel(area());draft=inventory(data);selected=-1;history=[]}
 if(!editing)resetEditor()
 config={activity:Date.now()-data.lastActivity?.at<60000?data.lastActivity:null,lands:data.lands,wear:data.wear,focus:mode==='focus'&&!!data.timer,shine:data.log[day()]?.length&&!('shore:'+day() in data.claims),balance:stats(data).coins}
 const items=mode==='focus'?starter():inventory(data)
 if(mode==='focus'){
  config.lands=0;config.shine=false;config.activity=null
  items.find(a=>a[0]===11)[1]=395
  items.find(a=>a[0]===2)[1]=575
 }
 const scene=editing?world():map(items,false,-1,config)
 if(editing)return editor(scene)
 return sea()+scene+sceneIcons(data,mode)+`<div class="top">${status(data)}
 <a href="#tasks" class="quick">${ico(ListChecks)}${data.quests.some(q=>!q.daily&&!q.archived&&q.day===day())?'Tasks':'Add tasks'}${ico(ChevronDown)}</a></div>
 <div class="side">${round(Settings,'Settings','settings')}${round(data.mute?VolumeX:Volume2,data.mute?'Turn sound on':'Mute sound','sound')}</div>
 <a href="#events" class="presents" aria-label="Island events">${ico(Gift)}${('gift:'+day()) in data.claims?'':'<i></i>'}</a>
 <div class="dock">${link(Pencil,'Edit island','edit')}
 <div><a class="checkin" href="#habits">${ico(Check)}Check-in</a>
 <a class="focusButton" href="#focus">${data.timer?(data.timer.remaining!=null?'Resume':data.timer.end<=Date.now()?'Finish':'Timer'):'Focus'}</a></div>
 ${link(ShoppingCart,'Island shop','shop')}</div>`
}
function editor(scene){
 const picked=draft?.[selected]
 return sea()+scene+`<div class="editTop"><a href="#island">Cancel</a><b>Edit island</b><button data-do="keep">Done${fees()?' · '+fees():''}</button></div>
 ${config.lands?`<button class="editZone" data-do="nextZone">${places[area()]} · Switch</button>`:''}
 <div class="toolbox"><b>${picked?stock[picked[0]][0]+' · Tap a spot or drag':'Tap or drag an item to move it'}</b><div>
 <button data-do="undo" ${history.length?'':'disabled'}>${ico(Undo2)}Undo</button>
 <button data-do="size" ${picked?'':'disabled'}>${ico(Expand)}Size</button>
 <button data-do="flip" ${picked?'':'disabled'}>${ico(FlipHorizontal)}Flip</button>
 <button data-do="rotate" ${picked?'':'disabled'}>${ico(RotateCw)}Turn</button>
 <button data-do="duplicate" ${!picked||!stock[picked[0]][1]?'disabled':''}>${ico(Copy)}Copy</button>
 <button data-do="store" ${!picked||picked[0]===11?'disabled':''}>${ico(Archive)}${picked?.[8]?'Remove':'Store'}</button>
 </div></div>`
}
export const categories=['All','Plants','Camp','Animals','Storage','Buildings','Weekly']
export function catalog(data,category){
 const {coins}=stats(data)
 const stored=inventory(data).map(([id,,,,,away,tint],i)=>away?`<button data-do="restore" data-i="${i}">${drawing(id,null,tint)}${stock[id][0]}<b>Place</b></button>`:'').join('')
 const group=[1,2,2,1,2,2,3,2,1,3,1]
 const plants=[22,27,29,32,37]
 const weekly=schedule()
 const choices=stock.map(([name,cost],i)=>{
  const cat=group[i]??(i<=20?5:plants.includes(i)?1:2)
  if(!cost||(category===6?!weekly.includes(i):category&&cat!==category))return ''
  const price=priceFor(i)
  return `<button data-do="buy" data-i="${i}">${drawing(i)}${name}<b class="${weekly.includes(i)?'sale':''}">${fruit}${price}${weekly.includes(i)?' · Sale':''}</b></button>`
 }).join('')
 return `<div class="panel dark shop"><div class="head"><span>${fruit} ${coins}</span><h2>Shop</h2>${link(X,'Close','island')}</div>
 <div class="categories">${categories.map((name,i)=>`<button data-do="category" aria-pressed="${category===i}" data-i="${i}">${name}</button>`).join('')}</div>
 <div class="shelf">${category===4?stored||'<p>Use the pencil on your island to store decorations here.</p>':choices}</div></div>`
}
// Pick the least crowded spot, keeping purchased objects in reach even on small screens.
function place(data,id,index,tint=0){
 const items=inventory(data)
 const choices=[[595,457],[231,475],[403,360],[416,525],[147,409],[534,465],[309,395],[398,449],[278,523],[629,400]]
 const distance=([x,y])=>Math.min(...items.filter(a=>!a[5]).map(a=>Math.hypot(x-a[1],y-a[2])))
 for(const a of choices)a[0]+=zones[area()][0]-400
 const [x,y]=choices.sort((a,b)=>distance(b)-distance(a))[0]
 if(index!=null){
  items[index][5]=false;items[index][1]=x;items[index][2]=y
 }else items.push([id,x,y,(id===0||id===1) ? .7 : 1,false,false,tint])
 travel(area())
 data.cove=items
}
function refresh(){document.querySelector('#island').innerHTML=editor(world());project()}
function position(e){
 const svg=document.querySelector('.cove')
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 return [p.x,p.y]
}
function move(x,y){
 const item=draft[selected]
 const cx=zones[area()][0]
 const u=Math.round((x-cx)/72+(y-435)/36),v=Math.round((x-cx)/72-(y-435)/36)
 const a=(u+v)*36/265,b=(u-v)*18/125,f=Math.max(1,Math.hypot(a,b))
 item[1]=Math.round(cx+a/f*265);item[2]=Math.round(435+b/f*125)
}
export function bindIsland(){
 const root=document.querySelector('#island')
 root.onpointerdown=e=>{
  if(!draft||!e.target.closest('.cove')||!e.isPrimary)return
  const obj=e.target.closest('.prop')
  if(!obj&&selected===-1)return
  const [x,y]=position(e)
  if(obj){
   selected=Number(obj.dataset.i)
   if(Math.abs(draft[selected][1]-zones[area()][0])>400){selected=-1;return}
  }
  const item=draft[selected]
  drag={id:e.pointerId,x,y,dx:obj?item[1]-x:0,dy:obj?item[2]-y:0,blank:!obj}
  root.setPointerCapture(e.pointerId)
 }
 root.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const [x,y]=position(e)
  if(!drag.changed&&Math.hypot(x-drag.x,y-drag.y)<8)return
  if(!drag.changed)remember()
  drag.changed=true
  move(x+drag.dx,y+drag.dy)
  const el=root.querySelector('.prop[data-i="'+selected+'"]')
  el.setAttribute('transform','translate('+draft[selected][1]+' '+draft[selected][2]+')')
  el.classList.add('picked')
 }
 root.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(drag.blank&&!drag.changed){remember();move(...position(e))}
  drag=null;refresh()
 }
 root.onpointercancel=()=>{
  if(drag?.changed)draft=history.pop()
  if(drag)refresh()
  drag=null
 }
 root.onkeydown=e=>{
  const obj=e.target.closest('.prop')
  if(!obj)return
  if(e.key==='Enter'||e.key===' '){e.preventDefault();obj.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
  if(!draft||!e.key.startsWith('Arrow'))return
  e.preventDefault();selected=Number(obj.dataset.i);remember()
  const [,x,y]=draft[selected]
  move(x+({ArrowLeft:-72,ArrowRight:72}[e.key]||0),y+({ArrowUp:-36,ArrowDown:36}[e.key]||0))
  refresh();root.querySelector('.picked').focus()
 }
}
export function islandAction(action,i,data,modal,save,esc){
 const visit=where=>{location.hash=where}
 if(action==='profile')return visit('profile')
 if(action==='rest')return visit('focus')
 if(action==='journal'){
  const stamp=day(),notes=data.journal||{}
  return modal('Campfire journal',`<label>Today’s entry<textarea name="entry" rows="5" maxlength="1200" placeholder="What went well today?">${esc(notes[stamp]||'')}</textarea></label>`+Object.keys(notes).sort().reverse().filter(d=>d!==stamp).map(d=>'<details><summary>'+esc(d)+'</summary><p>'+esc(notes[d])+'</p></details>').join(''),'Save entry',f=>{
   const note=f.get('entry').trim()
   if(note)notes[stamp]=note
   else delete notes[stamp]
   data.journal=notes;save('Journal updated')
  })
 }
 if(action==='buy'){
  const [name]=stock[i],{coins}=stats(data)
  const cost=priceFor(i)
  const use={17:'Start a 25-minute study session.',18:'Start a five-minute movement break.',19:'Harvest three bananas after a daily check-in.',20:'Go fishing for the daily catch.',21:'Open your island map.'}[i]
  const options=variants[i]&&coins>=cost?`<label>Style<select name="tint">${variants[i].map((v,n)=>'<option value="'+n+'">'+v+'</option>').join('')}</select></label>`:''
  modal(name,`<div class="sample">${drawing(i)}</div>${use?'<p>'+use+'</p>':''}${options}<p>${coins>=cost?'Spend '+cost+' bananas? You’ll have '+(coins-cost)+' left.':'Earn '+(cost-coins)+' more bananas to add this to your island.'}</p>`,coins>=cost?'Buy and place':'Back to shop',f=>{
   if(stats(data).coins<cost)return document.querySelector('dialog').close()
   data.spent.push({name,cost,day:day(),decoration:i})
   place(data,i,undefined,Number(f.get('tint')));save(name+' added');visit('island')
  })
  const style=document.querySelector('[name=tint]')
  if(style)style.onchange=()=>document.querySelector('.sample').innerHTML=drawing(i,null,Number(style.value))
  return
 }
 if(action==='restore'){place(data,inventory(data)[i][0],i);save('Placed on island');visit('island');return}
 if(!draft)return
 if(action==='move'){
  selected=i
  const n=zones.findIndex(([cx])=>Math.abs(draft[i][1]-cx)<400)
  if(n>=0&&n!==area())travel(n)
 }
 if(action==='nextZone'){travel((area()+1)%(data.lands+1));selected=-1}
 if(action==='keep'){
  const commit=()=>{
   for(const a of draft)if(a[8]){
    const [name]=stock[a[0]],cost=priceFor(a[0])
    data.spent.push({name,cost,day:day(),decoration:a[0]});a.length=8
   }
   data.cove=draft;save('Island saved');visit('island')
  }
  return fees()?modal('Save copies?','<p>Spend '+fees()+' bananas for your copies?</p>','Save island',commit):commit()
 }
 if(action==='rotate'&&selected!==-1){
  remember()
  const a=draft[selected]
  a[7]=({0:12,12:-12,'-12':0})[a[7]||0]
 }
 if(action==='duplicate'&&selected!==-1){
  const copy=[...draft[selected]],price=stock[copy[0]][1]?priceFor(copy[0]):0
  if(!price)return
  if(fees()+price>stats(data).coins)return modal('More bananas needed','<p>A copy costs '+price+' bananas.</p>','Close',()=>document.querySelector('dialog').close())
  remember();copy[8]=true;draft.push(copy);selected=draft.length-1;move(copy[1]+72,copy[2]+36)
 }
 if(action==='size'&&selected!==-1){
  remember()
  const a=draft[selected]
  a[3]=a[3]>=1.2 ? .65:Math.min(1.25,a[3]+.25)
 }
 if(action==='undo'&&history.length){draft=history.pop();selected=-1}
 if(action==='store'&&selected!==-1&&draft[selected][0]!==11){
  remember()
  if(draft[selected][8])draft.splice(selected,1)
  else draft[selected][5]=true
  selected=-1
 }
 if(action==='flip'&&selected!==-1){remember();draft[selected][4]=!draft[selected][4]}
 refresh()
}
