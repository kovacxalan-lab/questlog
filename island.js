import {map,portrait,sea,stock,starter,drawing} from './cove'
import {day,stats} from './game'
import {world} from './world'
import {rankFor,xpPerLevel} from './ranks'
import {createElement,Settings,ShoppingBasket,Pencil,Timer,ListChecks,ChartNoAxesColumn,Gift,Map,House,Backpack,Trophy,Undo2,FlipHorizontal,Archive,Menu,ChevronRight,NotebookPen,Plus,Flame,CircleDollarSign} from 'lucide'
const ico=i=>createElement(i,{'aria-hidden':'true','stroke-width':2.5}).outerHTML
const round=(i,name,action)=>`<button class="bubble" title="${name}" aria-label="${name}" data-do="${action}">${ico(i)}</button>`
const link=(i,name,href)=>`<a class="bubble" aria-label="${name}" title="${name}" href="#${href}">${ico(i)}</a>`
const coin=()=>ico(CircleDollarSign)
export function visitors(d){
 const w=world(d,day())
 return [[12,w.count,3,'check-ins',231,481],[13,w.minutes,25,'focus minutes',547,528]]
}
export function inventory(d){
 const items=structuredClone(d.cove||starter()),guests=visitors(d)
 for(const [id,n,target,,x,y] of guests){
  if(n>=target&&!items.some(a=>a[0]===id))items.push([id,x,y,.9])
 }
 return items.filter(a=>a[0]<12||guests.some(([id,n,t])=>a[0]===id&&n>=t))
}
const choices=[
 ['Trail','Roll your dice',Map],['Village','Upgrade buildings',House],['Album','Gear and companions',Backpack],['Season','Weekly challenge',Trophy],['Progress','Streaks and XP',ChartNoAxesColumn],['Rewards','Spend your coins',Gift]
]
let draft,selected=-1,history=[],drag
export function resetEditor(){draft=null;selected=-1;drag=null;history=[]}
const remember=()=>history.push(structuredClone(draft))
export function home(data,mode){
 const editing=mode==='edit',focus=mode==='focus'
 if(editing&&!draft){draft=inventory(data);selected=-1;history=[]}
 if(!editing){draft=null;drag=null}
 const scene=map(editing?draft:inventory(data),editing,editing?selected:-1)
 if(editing)return editor(scene)
 if(focus)return sea()+scene
 const {xp,level,streak,coins}=stats(data)
 const complete=data.log[day()]||[]
 const active=data.quests.filter(q=>q.daily||q.day===day())
 const done=active.filter(q=>complete.some(c=>c.id===q.id)).length
 const tasks=active.filter(q=>!q.daily&&!complete.some(c=>c.id===q.id))
 const bar=`<div class="gamebar">
 <a class="badgeLevel" href="#ranks" aria-label="View ranks, level ${level}, ${rankFor(xp).name}"><div>${portrait}</div><span>Lv. ${level}<progress max="${xpPerLevel}" value="${xp%xpPerLevel}"></progress></span></a>
 <a class="resources" href="#progress" aria-label="${streak} day streak">${ico(Flame)}${streak}</a>
 <a class="resources wallet" href="#shop" aria-label="${coins} coins">${coin()}${coins}</a>
 ${round(Settings,'Settings','settings')}</div>`
 const dock=`<div class="dock">
 <div>${link(Menu,'More','more')}${link(Pencil,'Edit island','edit')}</div>
 <div><a class="bigButton" href="#quests">${ico(ListChecks)}Habits <span>${done}/${active.length}</span></a>
 <a class="bigButton cool" href="#focus">${ico(Timer)}${data.timer?'Resume':'Focus'}</a></div>
 <div>${round(NotebookPen,'Journal','journal')}${link(ShoppingBasket,'Island shop','shop')}</div>
 </div>`
 return `${sea()}${scene}${bar}<a class="quick" href="#tasks">${ico(Plus)}Tasks${tasks.length?' · '+tasks.length:''}</a>${dock}`
}
function editor(scene){
 const picked=draft?.[selected]
 return sea()+scene+`<div class="editTop"><a href="#island">Cancel</a><b>Edit island</b><button data-do="keep">Done</button></div>
 <div class="toolbox"><b>${picked?stock[picked[0]][0]+' · Tap a spot or drag':'Tap or drag an item to move it'}</b><div>
 <button data-do="undo" ${history.length?'':'disabled'}>${ico(Undo2)}Undo</button>
 <button data-do="flip" ${picked?'':'disabled'}>${ico(FlipHorizontal)}Flip</button>
 <button data-do="store" ${!picked||picked[0]===11?'disabled':''}>${ico(Archive)}Store</button>
 </div></div>`
}
export function catalog(data){
 const {coins}=stats(data)
 const stored=inventory(data).map(([id,,,,,away],i)=>away?`<button data-do="restore" data-i="${i}">${drawing(id)}${stock[id][0]}<b>Place</b></button>`:'').join('')
 return `<div class="heading"><h1>Island shop</h1><b class="cash">${coin()}${coins}</b></div>
 <p>Earn coins from habits and focus time. Tap an item to see it up close.</p>
 ${stored?'<h2>In storage</h2><div class="shelf">'+stored+'</div>':''}
 <div class="visitors">${visitors(data).map(([id,n,t,label])=>`<div>${drawing(id)}<span>${stock[id][0]}<small>${n>=t?'Joined your island':n+' / '+t+' '+label}</small></span></div>`).join('')}</div>
 <div class="shelf">${stock.slice(0,11).map(([name,cost],i)=>`<button data-do="buy" data-i="${i}">${drawing(i)}${name}<b class="cash">${coin()}${cost}</b></button>`).join('')}</div>
 <a class="textLink" href="#rewards">Personal rewards and companions ${ico(ChevronRight)}</a>`
}
export function more(data){
 const w=world(data,day())
 return '<h1>More to explore</h1><div class="destinations">'+choices.map(([name,desc,icon])=>`<a href="#${name.toLowerCase()}">${ico(icon)}<div>${name}<small>${name==='Trail'?w.rolls+' rolls available':desc}</small></div>${ico(ChevronRight)}</a>`).join('')+'</div><a class="textLink" href="#ranks">All ranks '+ico(ChevronRight)+'</a>'
}
export function focusPage(data,esc){
 const w=world(data,day()),t=data.timer
 return `<a class="bubble dismiss" href="#island" aria-label="Return to island">×</a>
 <div class="session">${t?`<h1>${esc(t.note||'Focus time')}</h1><div role="timer" class="clock"></div>
 <div class="actions"><button data-do="cancel">End early</button><button class="primary" data-do="pause">${t.remaining!=null?'Resume':'Pause'}</button>
 <button class="primary" data-do="finish">Finish session</button></div>`:
 `<h1>Focus time</h1><label for="intention">What will you work on?</label><input id="intention" maxlength="80" placeholder="e.g. Review cardiology notes">
 <div class="actions">${[5,15,25].map(n=>`<button class="primary" data-do="start" data-i="${n}">${n} min</button>`).join('')}</div>`}
 ${t?'<a class="textLink" href="#tasks">View today’s tasks</a>':''}
 <small>${w.nextCombo}× coins · 1 coin per 5 min · ${w.minutes} min logged</small>
 <small>${60-w.damage%60} damage to go for 12 coins and a chest</small></div>`
}
// Pick the least crowded spot, keeping purchased objects in reach even on small screens.
function place(data,id,index){
 const items=inventory(data)
 if(index!=null){
  items[index][5]=false
  data.cove=items
  return
 }
 const choices=[[595,457],[231,475],[403,360],[416,525],[147,409],[534,465],[309,395],[398,449],[278,523],[629,400]]
 const distance=([x,y])=>Math.min(...items.filter(a=>!a[5]).map(a=>Math.hypot(x-a[1],y-a[2])))
 const [x,y]=choices.sort((a,b)=>distance(b)-distance(a))[0]
 items[items.length]=[id,x,y,(id===0||id===1) ? .7 : 1]
 data.cove=items
}
function refresh(){document.querySelector('#island').innerHTML=editor(map(draft,true,selected))}
function position(e){
 const svg=document.querySelector('.cove')
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 return [p.x,p.y]
}
function move(x,y){
 const item=draft[selected]
 const a=(x-400)/265,b=(y-435)/125,f=Math.max(1,Math.hypot(a,b))
 item[1]=Math.round(400+a/f*265);item[2]=Math.round(435+b/f*125)
}
export function bindIsland(){
 const root=document.querySelector('#island')
 root.onpointerdown=e=>{
  if(!draft||!e.target.closest('.cove')||!e.isPrimary)return
  const obj=e.target.closest('.prop')
  if(!obj&&selected===-1)return
  const [x,y]=position(e)
  if(obj)selected=Number(obj.dataset.i)
  const item=draft[selected]
  drag={id:e.pointerId,x,y,dx:obj?item[1]-x:0,dy:obj?item[2]-y:0,blank:!obj}
  root.setPointerCapture(e.pointerId)
 }
 root.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const [x,y]=position(e)
  if(!drag.changed&&Math.hypot(x-drag.x,y-drag.y)<6)return
  if(!drag.changed)remember()
  drag.changed=true
  move(x+drag.dx,y+drag.dy)
  root.querySelector('.cove').outerHTML=map(draft,true,selected)
 }
 root.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(drag.blank&&!drag.changed){remember();move(...position(e))}
  drag=null;refresh()
 }
 root.onpointercancel=()=>{drag=null}
 root.onkeydown=e=>{
  const obj=e.target.closest('.prop')
  if(!obj)return
  if(e.key==='Enter'||e.key===' '){e.preventDefault();obj.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
  if(!draft||!e.key.startsWith('Arrow'))return
  e.preventDefault();selected=Number(obj.dataset.i);remember()
  const [,x,y]=draft[selected]
  move(x+({ArrowLeft:-10,ArrowRight:10}[e.key]||0),y+({ArrowUp:-10,ArrowDown:10}[e.key]||0))
  refresh();root.querySelector('.picked').focus()
 }
}
export function islandAction(action,i,data,modal,save,esc){
 const visit=where=>{location.hash=where}
 if(action==='profile')return visit('progress')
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
  const [name,cost]=stock[i],{coins}=stats(data)
  return modal(name,`<div class="sample">${drawing(i)}</div><p>${coins>=cost?'Spend '+cost+' coins? You’ll have '+(coins-cost)+' left.':'Earn '+(cost-coins)+' more coins to add this to your island.'}</p>`,coins>=cost?'Buy and place':'Back to shop',()=>{
   if(stats(data).coins<cost)return document.querySelector('dialog').close()
   data.spent.push({name,cost,day:day(),decoration:i})
   place(data,i);save(name+' added');visit('island')
  })
 }
 if(action==='restore'){place(data,inventory(data)[i][0],i);save('Placed on island');visit('island');return}
 if(!draft)return
 if(action==='move')selected=i
 if(action==='keep'){data.cove=draft;save('Island saved');visit('island');return}
 if(action==='undo'&&history.length){draft=history.pop();selected=-1}
 if(action==='store'&&selected!==-1&&draft[selected][0]!==11){remember();draft[selected][5]=true;selected=-1}
 if(action==='flip'&&selected!==-1){remember();draft[selected][4]=!draft[selected][4]}
 refresh()
}
