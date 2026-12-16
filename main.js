import {area,travel,magnify,camera,breathe,light,ambience} from './living'
import {places} from './cove'
import {companions,residentXP,bonds,events,claimEvent,claim,weekCount,streakFor,amount,advance,discover} from './game'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/fredoka/index.css'
import './style.css'
import {home,bindIsland,resetEditor,islandAction,status,catalog,visitors,inventory,ico,fruit} from './island'
import {drawing,stock} from './cove'
import {day,date,initial,stats,upgrade,due,done,check,challenge,challenges,finishFocus} from './game'
import {connect} from './sync'
const $=s=>document.querySelector(s)
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='questlog-v1',dlg=$('dialog'),form=$('dialog form')
let data=upgrade(JSON.parse(localStorage.getItem(key))||structuredClone(initial))
let routine="all"
let today=day(),mode,filter=0,offset=0,category=0,inbox=false,timeout,audio
function chime(){
 if(data.mute||!window.AudioContext)return
 try{
  audio??=new AudioContext()
  audio.resume()
  for(const [i,n] of [659,988].entries()){
   const t=audio.currentTime+i*.09,o=audio.createOscillator(),v=audio.createGain()
   o.frequency.value=n;v.gain.setValueAtTime(.055,t);v.gain.exponentialRampToValueAtTime(.0001,t+.35)
   o.connect(v).connect(audio.destination);o.start(t);o.stop(t+.36)
  }
 }catch{}
}
function notify(text){
 clearTimeout(timeout);$('output').textContent=text
 timeout=setTimeout(()=>$('output').textContent='',2250)
}
function persist(){
 localStorage.setItem(key,JSON.stringify(data))
 queueSave()
}
function save(message){
 persist();dlg.close();render()
 if(message)notify(message)
}
function modal(title,content,submit,fn){
 form.innerHTML=`<div class="title"><h2 id="modal">${title}</h2><button type="button" aria-label="Close" data-do="close">${ico('X')}</button></div>${content}<button class="primary">${submit}</button>`
 form.onsubmit=e=>{e.preventDefault();fn(new FormData(form))}
 dlg.showModal()
 dlg.scrollTop=0
}
const button=(a,i,label,body=label)=>`<button type="button" data-do="${a}" data-i="${i}" aria-label="${esc(label)}">${body}</button>`
const close=(target='island')=>`<a href="#${target}" aria-label="Close" class="bubble">${ico('X')}</a>`
const checked=(q,stamp=today)=>done(data,q,stamp)
const skipped=(q,stamp)=>data.skip[stamp]?.includes(q.id)
const habits=stamp=>data.quests.filter(q=>q.daily&&due(q,stamp))
const todayTasks=()=>data.quests.filter(q=>!q.archived&&!q.daily&&q.day===today)
const dateText=n=>date(n).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})
const pct=(n,total)=>total?Math.round(n/total*100):0
function tasks(){
 const list=habits(today),count=list.filter(q=>checked(q)).length
 const award=data.challenges[today]!=null
 const [title,desc]=challenges[challenge(data)]
 const pending=data.quests.filter(q=>!q.daily&&!q.archived&&q.day!==today&&!checked(q,q.day))
 const active=inbox?pending:todayTasks()
 const rows=active.map(q=>{
  const i=data.quests.indexOf(q),yes=checked(q)
  return `<div class="taskline">${inbox?button('bring',i,'Move to today',ico('CalendarDays')):button('toggle',i,(yes?'Undo ':'Complete ')+q.name,yes?ico('Check'):'')}
  <button class="taskname ${yes?'strike':''}" data-do="editTask" data-i="${i}">${esc(q.name)}</button>
  <span>${fruit}${q.xp/10}</span>${button('editTask',i,'Task details',ico('Ellipsis'))}</div>
  ${q.steps?.length?`<div class="steps">${q.steps.map((s,j)=>`<button aria-pressed="${s.done}" ${yes?'disabled':''} data-do="step" data-i="${i}" data-j="${j}">${ico('Check')}${esc(s.name)}</button>`).join('')}</div>`:''}`
 }).join('')
 return `<div class="taskstack dark">
 <div class="panel totals"><div class="head"><h2>Today’s progress</h2>${close()}</div>
 <div class="numbers"><span>Habits<b>${count}/${list.length}</b></span><span>Focus<b>${data.sessions.filter(t=>t.day===today).reduce((a,t)=>a+t.minutes,0)} min</b></span><span>Tasks<b>${todayTasks().filter(q=>checked(q)).length}/${todayTasks().length}</b></span></div></div>
 <div class="panel daily"><div class="head"><small>Daily challenge</small><span>${fruit} 5</span></div><h2>${title}</h2><p>${desc}</p>
 ${award?'<b class="earned">Completed today</b>':'<div class="actions"><button data-do="different">Change</button><button data-do="challenge">Mark complete</button></div>'}</div>
 <div class="panel todo"><div class="head"><h2>${inbox?'Later':'Tasks'}</h2><button data-do="later">${inbox?'Today':'Later · '+pending.length}</button></div>
 ${rows||'<p>'+(inbox?'Add something for another day.':'What do you need to do today?')+'</p>'}
 <form id="quick"><input aria-label="New task" placeholder="+ Add task" maxlength="90" required><button aria-label="Save task">${ico('ArrowUp')}</button></form></div>
 ${data.timer?'<a class="backTimer" href="#focus">Back to timer</a>':''}
 </div>`
}
function habitPage(){
 const stamp=day(offset)
 const past=offset<0
 const log=data.log[stamp]||[]
 const active=habits(stamp)
 const upcoming=data.quests.filter(q=>q.daily&&!q.archived&&!due(q,stamp)&&!checked(q,stamp))
 const rows=(filter===1?log.filter(q=>q.daily!==false):active.filter(q=>!checked(q,stamp)&&!!skipped(q,stamp)===(filter===2))).filter(q=>routine==="all"||data.quests.find(a=>a.id===q.id)?.routine===routine)
 const groups=Object.create(null)
 for(const q of rows)(groups[q.group||data.quests.find(a=>a.id===q.id)?.group||'My habits']??=[]).push(q)
 return `<div class="paper">
 <div class="date"><h1>${dateText(offset)}</h1>${button('prev',0,'Previous day',ico('ChevronLeft'))}<button data-do="next" aria-label="Next day" ${!past?'disabled':''}>${ico('ChevronRight')}</button>${close()}</div>
 <div class="habitBar">${status(data)}${past?'<button data-do="today">Today</button>':'<button class="add" data-do="newHabit" aria-label="Add habit">'+ico('Plus')+' Habit</button>'}</div>
 <div class="routines">${['all','morning','evening'].map(k=>`<button data-do="routine" data-key="${k}" aria-pressed="${routine===k}">${k==='all'?'All day':k==='morning'?'Morning':'Evening'}</button>`).join('')}</div>
 <div class="filters">${['To do','Done','Skipped'].map((l,i)=>`<button data-do="filter" data-i="${i}" aria-pressed="${filter===i}">${l}</button>`).join('')}</div>
 ${Object.entries(groups).map(([name,group])=>`<details open><summary>${esc(name)} · ${group.length}</summary>${group.map(q=>{
 const i=data.quests.findIndex(a=>a.id===q.id),current=data.quests[i]
 const n=q.buddy??current?.buddy??11
 const dots=Array.from({length:7},(_,j)=>`<i class="${checked(q,day(offset+j-6))?'hit':''}"></i>`).join('')
 const tally=Object.values(data.log).filter(a=>a.some(x=>x.id===q.id)).length
 const goal=current?.goal||1,weekly=current?.weekly
 return `<div class="habit" data-index="${i}">
 <div class="habitTop"><small>${fruit} ${q.xp/10} · ${weekly?weekCount(data,q,stamp)+'/'+weekly+' this week':tally+(tally===1?' check-in':' check-ins')}</small>${current?button('history',i,'Habit history',ico('CalendarDays')):''}${i>=0&&!past&&!current?.archived?button('editHabit',i,'Edit habit',ico('Ellipsis')):''}</div>
 <button class="mark" data-do="toggle" data-i="${i}" ${past||i<0||current?.archived?'disabled':''}><span><b>${esc(q.name)}</b><small>${esc(current?.note||'')}</small><span class="dots" aria-label="Last seven days">${dots}</span></span>${drawing(n,current?.type)}</button>
 ${goal>1&&!past&&filter===0?`<div class="counter">${button('minus',i,'Subtract one','−')}<span>${amount(data,q)} / ${goal} ${esc(current.unit)}</span>${button('plus',i,'Add one','+')}</div>`:''}
 ${i>=0&&!past&&!current?.archived?`<div class="rowActions">${filter===0?button('mini',i,'Just 2 min')+button('skip',i,'Skip'):''}${button(filter===2?'skip':'toggle',i,[goal>1?'Finish all':'Check in','Undo','Restore'][filter])}</div>`:''}</div>`
 }).join('')}</details>`).join('')||'<p>'+['Nothing left to check in.','No check-ins recorded.','No skipped habits.'][filter]+'</p>'}
 ${past||filter||!upcoming.length?'':`<details class="upcoming"><summary>Other scheduled habits · ${upcoming.length}</summary>${upcoming.map(q=>button('editHabit',data.quests.indexOf(q),q.name,esc(q.name)+ico('Pencil'))).join('')}</details>`}
 </div>`
}
function showLength(){
 const n=Number($('#length').value)
 document.querySelectorAll('.presets button').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.i)===n))
 $('#estimate').textContent=Number.isInteger(n)&&n>=1&&n<=180?n+' XP · '+Math.max(1,Math.floor(n/5))+' base '+(n<10?'banana':'bananas')+' + a bonus':'Choose 1 to 180 minutes'
}
function focus(){
 const t=data.timer
 return `<div class="focusView">${close()}${t?`
 <button class="focusSound bubble" data-do="sound" aria-label="${data.mute?'Turn sound on':'Mute'}">${ico(data.mute?'VolumeX':'Volume2')}</button>
 <div class="intention">${esc(t.note||'Focus time')}</div>
 <div class="timerState">${t.remaining!=null?'Paused':'Focusing'}</div>
 <div class="clock"  role="timer"></div>
 <div class="timerButtons"><button data-do="cancel">Stop</button><button data-do="pause">${t.remaining!=null?'Resume':'Pause'}</button><button data-do="finish">Finish</button></div>
 <a href="#tasks">Tasks</a>`:
 `<form id="session" class="dark panel"><h2>Focus time</h2>
 <input aria-label="Focus intention" id="note" maxlength="90" placeholder="What are you working on?">
 <div class="presets">${[5,15,25,45].map(n=>button('preset',n,n+' min')).join('')}</div>
 <label>${data.mute?'Sound (muted)':'Sound'}<select id="ambience">${['Rain','Music','Waves','Quiet'].map(k=>`<option ${k===data.soundscape?'selected':''}>${k}</option>`).join('')}</select></label>
 <label>Minutes<input id="length" type="number" value="25" min="1" max="180" required></label>
 <small id="estimate"></small><button class="primary">Start focus</button></form>`}</div>`
}
function atlas(){
 return modal('Island map',`<div class="zoom"><button type="button" data-do="out">− Zoom</button><button type="button" data-do="reset">Center</button><button type="button" data-do="in">+ Zoom</button></div><p>Drag the ocean or pinch to explore. Use the pencil to build on the island you visit.</p>${places.map((name,i)=>`<button type="button" class="dest" data-do="travel" data-i="${i}" ${i>data.lands+1?'disabled':''}>${drawing([0,22,30][i])}${name}<b>${i===area()?'Here':i<=data.lands?'Visit':i===data.lands+1?'Bridge · '+(i*15):'Locked'}</b></button>`).join('')}`,'Back to island',()=>dlg.close())
}
function eventsPage(){
 const guest=companions[3+Math.floor(Date.parse(today+'T00:00:00Z')/86400000)%3]
 return `<div class="paper outings"><div class="head"><h1>Island events</h1>${close()}</div>${status(data)}
 <div class="greeting">${drawing(guest[0])}<div><b>${guest[2]} is visiting</b><small>${guest[3]}</small></div></div>
 ${events(data).map(([id,title,n,t,pay,hint],i)=>`<div class="member"><div><b>${esc(title)}</b><small>${hint}</small>
 ${t>1?`<progress value="${n}" max="${t}"></progress> ${Math.min(n,t)}/${t}`:''}</div><button class="collect" data-do="collect" data-i="${i}" ${id in data.claims||n<t?'disabled':''}>${id in data.claims?'Claimed':fruit+pay+(n>=t?' · Claim':'')}</button></div>`).join('')}
 ${!data.plan||('plan:'+data.plan.id) in data.claims?button('plan',0,'Start a personal challenge'):button('endPlan',0,'End personal challenge')}
 <h2>At the shore</h2><div class="actions">${['fish','swim'].map((kind,i)=>`<button data-do="${kind}" ${kind+':'+today in data.claims?'disabled':''}>${kind+':'+today in data.claims?(i?'Pearl found':'Fish caught'):(i?'Go swimming':'Go fishing')}</button>`).join('')}</div>
 <p>Each activity refreshes at midnight. See your finds in the collection book.</p></div>`
}
function wardrobe(id){
 const xp=residentXP(data,id),wear=data.wear[id]||{}
 const name=esc(data.names?.[id]||stock[id][0])
 const opt=(key,labels)=>`<label>${key==='hat'?'Hat':'Clothing'}<select name="${key}">${labels.map((n,i)=>`<option value="${i}" ${wear[key]===i?'selected':''} ${i*50>xp?'disabled':''}>${n}${i*50>xp?' · '+i*50+' XP':''}</option>`).join('')}</select></label>`
 const shared=bonds(data,id)
 modal(name,`<div class="sample">${drawing(id,null,0,wear)}</div><p>${companions[id-11][3]}</p><small>${xp} XP · Friendship level ${1+Math.floor(shared/3)} · ${shared} shared ${shared===1?'day':'days'}</small>${opt('hat',['Natural','Sun hat','Crown'])}${opt('scarf',['Original','Ocean scarf','Berry scarf'])}<a href="#profile">Collection and names</a>`,'Wear outfit',f=>{data.wear[id]={hat:+f.get('hat'),scarf:+f.get('scarf')};save('Outfit saved')})
 for(const field of form.querySelectorAll('select'))field.onchange=()=>{
  $('.sample').innerHTML=drawing(id,null,0,{hat:+form.elements.hat.value,scarf:+form.elements.scarf.value})
 }
}
function history(q){
 const marks=Array.from({length:35},(_,i)=>{
  const s=day(i-34),yes=checked(q,s)
  const value=amount(data,q,s)
  const label=dateText(i-34)+' · '+(yes?'Done':skipped(q,s)?'Skipped':value?value+' / '+q.goal:due(q,s)?'No check-in':'Not scheduled')
  return `<button type="button" class="${yes?'hit':due(q,s)?'':'off'}" aria-label="${esc(label)}">${date(i-34).getDate()}</button>`
 }).join('')
 modal('Habit history',`<h2>${esc(q.name)}</h2><p>${streakFor(data,q)} ${q.weekly?'week':'day'} streak · ${weekCount(data,q)} this week</p><div class="heat">${marks}</div><small id="dayInfo">Past five weeks · Tap a date for details</small>`,'Close',()=>dlg.close())
 for(const cell of dlg.querySelectorAll('.heat button'))cell.onclick=()=>{
  $('#dayInfo').textContent=cell.getAttribute('aria-label')
 }
}
function count(q,delta,confirmSteps=false){
 const had=checked(q)
 if(!had&&!q.daily&&q.steps?.some(t=>!t.done)&&!confirmSteps){
  return modal('Finish all steps?','<p>Some steps are still open. Mark them complete with this task?</p>','Finish task',()=>count(q,delta,true))
 }
 if(!advance(data,q,delta))return notify('These bananas have already been spent.')
 if(!had&&checked(q)){
  if(!q.daily)q.steps?.forEach(t=>t.done=true)
  const friend=discover(data,q)
  data.lastActivity={at:Date.now(),type:q.type,buddy:q.buddy??11}
  chime();if(data.buzz)navigator.vibrate?.(20)
  const joined=[friend,stats(data).count===3?'Puffin':''].filter(Boolean).join(' and ')
  return save((joined?joined+' joined! ':'')+'+'+q.xp+' XP · +'+q.xp/10+(q.xp===10?' banana':' bananas'))
 }
 save()
}
function endTrip(){
 $('.reel')?.remove();$('.tripExit')?.remove()
 document.body.classList.remove('trip','fish','swim')
}
function seaTrip(kind){
 const swimming=kind==='swim',key=kind+':'+today
 if(key in data.claims)return notify('You already explored here today.')
 location.hash='island'
 travel(0)
 const date=today
 requestAnimationFrame(()=>{
  if(location.hash!=='#island'||$('.reel'))return
  const [,x,y]=inventory(data).find(a=>a[0]===11)
  const exit=document.createElement('button')
  exit.className='tripExit bubble'
  exit.setAttribute('aria-label','Leave shore')
  exit.innerHTML=ico('X')
  exit.onclick=endTrip
  document.body.append(exit)
  const button=document.createElement('button')
  button.className='primary reel'
  button.textContent=swimming?'Diving…':'Waiting for a bite…'
  button.disabled=true
  document.body.append(button)
  document.body.style.setProperty('--shore-x',(swimming?365-x:410-x)+'px')
  document.body.style.setProperty('--shore-y',(swimming?661-y:580-y)+'px')
  document.body.classList.add('trip',kind)
  setTimeout(()=>{
   if(!button.isConnected)return
   button.textContent=swimming?'Pick up pearl':'Reel it in!'
   button.disabled=false
   chime()
   button.focus()
  },1500+Math.random()*1100)
  button.onclick=()=>{
   endTrip()
   const pay=swimming?1:2
   if(date!==day()||!claim(data,key,pay))return
   const catchName=swimming?'Pearl':['Silver sprat','Golden snapper','Moonfish'][Math.floor(Math.random()*3)]
   data.catches??={}
   data.catches[catchName]=(data.catches[catchName]||0)+1
   chime();save(catchName+' · +'+pay+(pay===1?' banana':' bananas'))
  }
 })
}
function activity(a,i){
 if(a==='atlas')return atlas()
 if(['out','in','reset'].includes(a)){dlg.close();return a==='reset'?travel(area()):magnify(a==='out'?-.32:.32)}
 if(a==='travel'){
  if(i<=data.lands){travel(i);dlg.close();return}
  if(i!==data.lands+1||!places[i])return
  const cost=i*15,enough=stats(data).coins>=cost
  return modal('Bridge to '+places[i],'<p>'+(enough?'Spend '+cost+' bananas to open a permanent building area?':'Earn '+(cost-stats(data).coins)+' more bananas for this bridge.')+'</p>',enough?'Build bridge':'Back',()=>{
   if(!enough)return atlas()
   data.spent.push({name:places[i],cost,day:today});data.lands=i;travel(i);save('Bridge built')
  })
 }
 if(a==='endPlan')return modal('End this challenge?','<p>Your habit history and earned bananas will stay.</p>','End challenge',()=>{delete data.plan;save()})
 if(a==='resident')return wardrobe(inventory(data)[i][0])
 if(a==='fish'||a==='swim')return seaTrip(a)
 if(a==='plan')return modal('Personal challenge','<label>Goal<input name="goal" maxlength="48" placeholder="Build a reading routine" required></label><label>Active days<input type="number" name="days" min="2" max="90" value="7" required></label>','Start',f=>{if(!f.get('goal').trim())return;data.plan={name:f.get('goal').trim(),days:+f.get('days'),start:today,id:Date.now()};save()})
 if(a==='collect'||a==='bottle'){
  const pay=claimEvent(data,a==='bottle'?1:i)
  if(pay){chime();save('+'+pay+' bananas')}
  return
 }
 if(a==='building'){
  const id=inventory(data)[i][0]
  if(id===17)return start(25,'Library study')
  if(id===18)return start(5,'Movement break')
  if(id===21)return atlas()
  if(id===20)return seaTrip('fish')
  if(id===19){
   if(!data.log[today]?.length)return notify('Check in once to water the crops.')
   if(!claim(data,'farm:'+today,3))return notify('Come back for tomorrow’s harvest.')
   return save('Harvested 3 bananas')
  }
 }
}
function profile(){
 const w=stats(data)
 const members=[[11,w.xp,0,'XP'],...visitors(data)]
 return `<div class="paper"><div class="head"><h1>My island</h1>${close()}</div>${status(data)}
 <div class="numbers"><span>Check-ins<b>${w.count}</b></span><span>Focus<b>${w.minutes} min</b></span><span>Streak<b>${w.streak} ${w.streak===1?'day':'days'}</b></span></div>
 <a class="eventLink" href="#events">Island events and gifts</a><h2>Collection book</h2>${members.map(([id,n,target,unit])=>{
 const xp=residentXP(data,id)
 const present=n>=target
 return `<div class="member ${present?'':'locked'}"><button data-do="wardrobe" data-i="${id}" aria-label="Outfit and personality" ${present?'':'disabled'}>${drawing(id,null,0,data.wear[id])}</button><div><small>${companions[id-11][1]}</small><b>${esc(data.names?.[id]||stock[id][0])}</b><small>${present?'Level '+(1+Math.floor(xp/200))+' · '+xp+' XP':n+' / '+target+' '+unit+' to join'+(id>13?' or a lucky find':'')}</small></div>${present?button('rename',id,'Rename',ico('Pencil')):''}</div>`
 }).join('')}
 ${data.catches?`<h2>Shore finds</h2>${Object.entries(data.catches).map(([name,n])=>'<p>'+esc(name)+' × '+esc(n)+'</p>').join('')}`:''}
 <h2>Last seven days</h2>${Array.from({length:7},(_,i)=>{
 const entries=(data.log[day(-i)]||[]),sessions=data.sessions.filter(t=>t.day===day(-i))
 return `<details><summary>${dateText(-i)} · ${entries.length} done</summary>${entries.map(q=>'<p>'+esc(q.name)+'</p>').join('')}${sessions.map(t=>'<p>'+esc(t.note||'Focus')+' · '+t.minutes+' min</p>').join('')||''}${!sessions.length&&!entries.length?'<p>No activity.</p>':''}</details>`
 }).join('')}</div>`
}
function start(minutes,note){
 if(data.timer){location.hash='focus';return}
 data.soundscape=$('#ambience')?.value||data.soundscape||'Rain'
 data.timer={minutes,note,sound:data.soundscape,end:Date.now()+minutes*60000}
 save()
 location.hash='focus'
}
function render(){
 const top=$('.taskstack')?.scrollTop||0
 const closed=[...document.querySelectorAll('.paper>details:not([open])>summary')].map(e=>e.textContent.split(' · ')[0])
 const previous=mode
 today=day()
 const route=location.hash.slice(1)
 mode=['events','habits','tasks','profile','focus','edit','shop'].includes(route)?route:route==='quests'?'habits':'island'
 document.body.dataset.mode=mode
 ambience(data.timer,data.mute)
 document.body.classList.toggle('timing',mode==='focus'&&!!data.timer)
 const root=$('#island')
 root.innerHTML=home(data,mode)
 breathe(data,mode)
 root.inert=!['edit','island','tasks'].includes(mode)
 if(mode==='focus'){
  const mango=$('.object11').transform.baseVal[0].matrix
  const svg=$('.cove')
  svg.style.setProperty('--x',mango.e/8+'%')
  svg.style.setProperty('--y',(mango.f-84)/7.2+'%')
 }
 $('main').innerHTML=({events:eventsPage,tasks,habits:habitPage,profile,focus,shop:()=>catalog(data,category)})[mode]?.()||''
 if(previous===mode&&mode==='tasks')$('.taskstack').scrollTop=top
 if(previous===mode&&mode==='habits')for(const el of document.querySelectorAll('.paper>details>summary')){
  if(closed.includes(el.textContent.split(' · ')[0]))el.parentNode.open=false
 }
 if($('#quick'))$('#quick').onsubmit=e=>{
  e.preventDefault()
  const name=$('#quick input').value.trim()
  if(!name)return
  data.quests.push({id:Date.now(),name,day:inbox?'later':today,type:'Personal',daily:false,xp:10})
  save();$('#quick input').focus();$('#quick').scrollIntoView({block:'nearest'})
 }
 if($('#length')){showLength();$('#length').oninput=showLength}
 if($('#session'))$('#session').onsubmit=e=>{e.preventDefault();start(Number($('#length').value),$('#note').value.trim())}
 tick()
}
function tick(){
 if(day()!==today){
  endTrip()
  if(dlg.open||mode==='edit'||$('#quick input')?.value||$('#session')){today=day();offset=0}
  else{offset=0;return render()}
 }
 light(data,mode)
 const t=data.timer
 if(t&&t.remaining==null&&Date.now()>=t.end){
  ambience(null,true)
 }
 if(!t)return
 const seconds=Math.max(0,Math.ceil((t.remaining??(t.end-Date.now()))/1000))
 const time=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
 if($('.focusButton'))$('.focusButton').textContent=!seconds?'Finish':t.remaining!=null?'Resume':time
 const clock=$('.clock')
 if(!clock)return
 if(!seconds){
  $('.timerState').textContent='Session complete'
  if(clock.textContent!=='00:00')chime()
 }
 clock.textContent=time
 $('[data-do=finish]').hidden=seconds>0
 $('[data-do=pause]').hidden=!seconds
 $('[data-do=cancel]').hidden=!seconds
}
function editHabit(item){
 const people=[11,...visitors(data).filter(([,n,t])=>n>=t).map(([id])=>id)]
 const options=(list,v)=>list.map(([id,text])=>`<option value="${id}" ${id===v?'selected':''}>${esc(text)}</option>`).join('')
 modal(item?'Edit habit':'New habit',`
 <label>Name<input name="name" maxlength="90" value="${esc(item?.name)}" required autofocus></label>
 <label>Minimum to count<input name="note" maxlength="100" placeholder="e.g. Read one page" value="${esc(item?.note)}"></label>
 <div class="fields"><label>Daily target<input type="number" name="goal" value="${item?.goal||1}" min="1" max="999" required></label><label>Unit<input name="unit" maxlength="18" value="${esc(item?.unit)}" placeholder="glasses"></label></div>
 <fieldset><legend>Repeat on</legend>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" ${!item?.days?.length||item.days.includes(i)?'checked':''}>${d}</label>`).join('')}</fieldset>
 <label>Weekly target<select name="weekly">${options([[0,'Follow selected days'],...[1,2,3,4,5,6,7].map(n=>[n,n+' days a week'])],item?.weekly||0)}</select></label>
 <details class="advanced"><summary>Routine, rewards and islander</summary>
 <label>Routine<select name="routine">${options([['all','Any time'],['morning','Morning'],['evening','Evening']],item?.routine||routine)}</select></label>
 <label>Group<input name="group" maxlength="35" placeholder="My habits" value="${esc(item?.group)}"></label>
 <label>Difficulty<select name="xp">${options([[10,'Tiny · 1 banana'],[20,'Easy · 2 bananas'],[30,'Medium · 3 bananas'],[50,'Hard · 5 bananas']],item?.xp??20)}</select></label>
 <label>Activity<select name="type">${options(['Study','Health','Work','Personal'].map(name=>[name,name]),item?.type||'Personal')}</select></label>
 <label>Islander<select name="buddy">${options(people.map(id=>[id,data.names?.[id]||stock[id][0]]),item?.buddy??11)}</select></label>
 </details>
 ${item?'<button type="button" id="remove">End habit</button>':''}`,'Save habit',f=>{
  const name=f.get('name').trim(),days=f.getAll('days').map(Number)
  if(!name||!days.length){$('dialog legend').textContent='Enter a name and choose at least one day';$('dialog fieldset').scrollIntoView({block:'center'});return}
  const q=item||{daily:true,id:Date.now(),day:today}
  if(+f.get('weekly')>days.length){$('dialog legend').textContent='Select enough days to meet the weekly target';return}
  Object.assign(q,{name,days,goal:+f.get('goal'),unit:f.get('unit').trim(),routine:f.get('routine'),weekly:+f.get('weekly'),type:f.get('type'),xp:+f.get('xp'),note:f.get('note').trim(),group:f.get('group').trim(),buddy:+f.get('buddy')})
  if(!item)data.quests.push(q)
  if(data.units[today]?.[q.id]>=q.goal&&!checked(q))data.units[today][q.id]=q.goal-1
  routine='all'
  filter=0;save('Habit saved')
 })
 if(item)$('#remove').onclick=()=>modal('End this habit?','<p>Past check-ins stay in your history.</p>','End habit',()=>{item.archived=true;item.ended=today;save()})
}
function editTask(q){
 modal('Task details',`<label>Task<input name="name" maxlength="90" required value="${esc(q.name)}"></label>
 <label>Small steps<textarea name="steps" rows="4" placeholder="One step per line" maxlength="1000">${esc(q.steps?.map(s=>s.name).join('\n'))}</textarea></label>
 <label>When<select name="when" ${checked(q)?'disabled':''}><option value="today">Today</option><option value="later" ${inbox?'selected':''}>Later</option></select></label>
 <button type="button" id="remove">Remove task</button>`,'Save task',f=>{
  if(!f.get('name').trim())return
  q.name=f.get('name').trim()
  const previous=[...(q.steps||[])]
  q.steps=f.get('steps').split('\n').map(s=>s.trim()).filter(Boolean).map(name=>{
   const index=previous.findIndex(t=>t.name===name)
   return {name,done:index>=0&&previous.splice(index,1)[0].done}
  })
  if(!checked(q))q.day=f.get('when')==='later'?'later':today
  if(checked(q))q.steps.forEach(step=>step.done=true)
  save()
 })
 $('#remove').onclick=()=>modal('Remove task?','<p>Completed work stays in your history.</p>','Remove',()=>{q.archived=true;save()})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 const a=b.dataset.do,i=Number(b.dataset.i),q=data.quests[i]
 if(a==='close')return dlg.close()
 if(day()!==today)return tick()
 if(['atlas','out','in','reset','travel','resident','fish','swim','plan','endPlan','collect','bottle','building'].includes(a))return activity(a,i)
 if(a==='routine'){routine=b.dataset.key;return render()}
 if(a==='history')return history(q)
 if(a==='wardrobe')return wardrobe(i)
 if((a==='plus'||a==='minus')&&q&&!offset)return count(q,a==='plus'?1:-1)
 if(['nextZone','duplicate','rotate','buy','profile','rest','move','undo','flip','store','keep','restore','journal','size'].includes(a))return islandAction(a,i,data,modal,save,esc)
 if(a==='settings')return modal('Settings',`
 <label>Lighting<select name="lighting">${['Local time','Day','Night'].map((v,i)=>`<option value="${i}" ${i===(data.lighting==='auto'?0:data.night?2:1)?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Weather<select name="weather">${['Auto','Clear','Rain'].map(v=>`<option value="${v.toLowerCase()}" ${data.weather===v.toLowerCase()?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="inline"><input name="buzz" type="checkbox" ${data.buzz?'checked':''}>Vibrate on check-in</label>
 <label class="inline"><input name="sound" type="checkbox" ${!data.mute?'checked':''}>Sound and focus ambience</label>
 <button type="button" data-do="journal">${ico('NotebookPen')} Campfire journal</button>
 <a href="#profile">Islanders and progress</a>
 <p>Cloud save · <span id="syncMessage">${esc($('#sync').textContent)}</span></p>`,'Save settings',f=>{
  data.weather=f.get('weather');data.lighting=f.get('lighting')==='0'?'auto':'manual';data.night=f.get('lighting')==='2';data.buzz=f.has('buzz');data.mute=!f.has('sound');save()
 })
 if(a==='sound'){
  data.mute=!data.mute
  b.innerHTML=ico(data.mute?'VolumeX':'Volume2')
  b.title=data.mute?'Turn sound on':'Mute'
  b.setAttribute('aria-label',b.title)
  ambience(data.timer,data.mute)
  chime();persist()
  return notify(data.mute?'Sound off':'Sound on')
 }
 if(a==='category'){
  category=i
  const shop=$('.shop')
  const template=document.createElement('template')
  template.innerHTML=catalog(data,i)
  shop.querySelector('.shelf').replaceWith(template.content.querySelector('.shelf'))
  shop.querySelectorAll('[data-do=category]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  b.scrollIntoView({block:'nearest',inline:'center'})
  return
 }
 if(a==='later'){inbox=!inbox;render();return $('.todo').scrollIntoView({block:'nearest'})}
 if(a==='bring'){q.day=today;inbox=false;return save('Moved to today')}
 if(a==='step'&&!checked(q)){
  const step=q.steps[+b.dataset.j]
  step.done=!step.done
  b.setAttribute('aria-pressed',String(step.done))
  return persist()
 }
 if(a==='different'){(data.picks??={})[today]=(challenge(data)+1)%challenges.length;return save()}
 if(a==='challenge'&&data.challenges[today]==null){data.challenges[today]=challenge(data);chime();return save('+5 bananas')}
 if(a==='filter'){filter=i;return render()}
 if(['prev','next','today'].includes(a)){
  offset=a==='today'?0:Math.min(0,offset+(a==='prev'?-1:1))
  filter=offset?1:0;return render()
 }
 if(a==='newHabit'||a==='editHabit')return editHabit(a==='newHabit'?null:q)
 if(a==='editTask')return editTask(q)
 if(a==='rename')return modal('Name your islander',`<label>Name<input name="name" value="${esc(data.names?.[i]||stock[i][0])}" maxlength="24" required></label>`,'Save',f=>{
  (data.names??={})[i]=f.get('name').trim()||stock[i][0];save()
 })
 if(a==='skip'&&q&&!offset&&!checked(q)){
  const skip=data.skip[today]??=[]
  if(skip.includes(q.id))skip.splice(skip.indexOf(q.id),1)
  else skip.push(q.id)
  return save()
 }
 if(a==='toggle'&&q&&!offset&&!q.archived)return count(q,checked(q)?-(q.goal||1):q.goal||1)
 if(a==='mini')return modal('Just two minutes',`<p>${esc(q.note||q.name)}</p><p>${data.timer?'You already have a timer running.':'Start with the smallest part. Check in when you’ve done enough for today.'}</p>`,data.timer?'View timer':'Start two minutes',()=>{dlg.close();if(data.timer)location.hash='focus';else start(2,q.name)})
 if(a==='preset'){$('#length').value=i;showLength();return}
 const t=data.timer
 if(a==='pause'&&t){
  if(t.remaining!=null){t.end=Date.now()+t.remaining;delete t.remaining}
  else if(t.end>Date.now())t.remaining=t.end-Date.now()
  b.textContent=t.remaining!=null?'Resume':'Pause'
  $('.timerState').textContent=t.remaining!=null?'Paused':'Focusing'
  ambience(t,data.mute)
  persist();return tick()
 }
 if(a==='cancel')return modal('Stop focusing?','<p>This unfinished session won’t earn bananas or XP.</p>','Stop session',()=>{delete data.timer;save();location.hash='island'})
 if(a==='finish'&&finishFocus(data)){
  const surprise=1+Math.floor(Math.random()*4)
  data.sessions.at(-1).pay+=surprise
  data.lastActivity={at:Date.now(),type:'Study',buddy:11}
  const w=stats(data)
  chime();save((w.minutes>=25&&w.minutes-t.minutes<25?'Turtle joined! ':'')+'+'+t.minutes+' XP · +'+data.sessions.at(-1).pay+(' bananas · '+surprise+' surprise'))
  location.hash='island'
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open){endTrip();location.hash='island'}})
window.onhashchange=()=>{
 if(location.hash!=='#island'){endTrip();notify('')}
 offset=filter=category=0;inbox=false;routine='all'
 dlg.close();render();$('main').scrollTop=0
}
function applyRemote(next){
 const editing=mode==='edit'
 resetEditor()
 data=upgrade(next);dlg.close();render()
 if(editing)notify('Island updated from another device. Editor refreshed.')
}
window.onstorage=e=>{if(e.key===key)applyRemote(JSON.parse(e.newValue)||structuredClone(initial))}
let swipe
$('main').addEventListener('touchstart',e=>{
 const card=e.target.closest('.habit')
 swipe=card&&e.touches.length===1?{card,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
},{passive:true})
$('main').addEventListener('touchend',e=>{
 if(!swipe||mode!=='habits'||offset||filter)return
 const {x,y,card}=swipe;swipe=null
 const dx=e.changedTouches[0].clientX-x
 if(Math.abs(dx)>76&&Math.abs(e.changedTouches[0].clientY-y)<36){
  e.preventDefault()
  card.querySelector(dx>0?'.mark':'[data-do=skip]')?.click()
 }
},{passive:false})
$('main').addEventListener('touchcancel',()=>{swipe=null})
bindIsland()
camera()
render()
const queueSave=connect(key,applyRemote,()=>dlg.open||mode==='edit'||!!$('#quick input')?.value||!!$('#session')||!!$('.reel'))
setInterval(tick,1000)
