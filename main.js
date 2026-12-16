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
function save(message){
 localStorage.setItem(key,JSON.stringify(data));queueSave();dlg.close();render()
 if(message)notify(message)
}
function modal(title,content,submit,fn){
 form.innerHTML=`<div class="title"><h2 id="modal">${title}</h2><button type="button" aria-label="Close" data-do="close">${ico('X')}</button></div>${content}<button class="primary">${submit}</button>`
 form.onsubmit=e=>{e.preventDefault();fn(new FormData(form))}
 dlg.showModal()
}
const button=(a,i,label,body=label)=>`<button data-do="${a}" data-i="${i}" aria-label="${esc(label)}">${body}</button>`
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
  ${q.steps?.length?`<div class="steps">${q.steps.map((s,j)=>`<button aria-pressed="${s.done}" data-do="step" data-i="${i}" data-j="${j}">${ico('Check')}${esc(s.name)}</button>`).join('')}</div>`:''}`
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
 const rows=filter===1?log.filter(q=>q.daily!==false):active.filter(q=>!checked(q,stamp)&&!!skipped(q,stamp)===(filter===2))
 const groups=Object.create(null)
 for(const q of rows)(groups[q.group||data.quests.find(a=>a.id===q.id)?.group||'My habits']??=[]).push(q)
 return `<div class="paper">
 <div class="date"><h1>${dateText(offset)}</h1>${button('prev',0,'Previous day',ico('ChevronLeft'))}<button data-do="next" aria-label="Next day" ${!past?'disabled':''}>${ico('ChevronRight')}</button>${close()}</div>
 ${status(data)}
 <div class="filters">${['To do','Done','Skipped'].map((l,i)=>`<button data-do="filter" data-i="${i}" aria-pressed="${filter===i}">${l}</button>`).join('')}</div>
 ${Object.entries(groups).map(([name,group])=>`<details open><summary>${esc(name)} · ${group.length}</summary>${group.map(q=>{
 const i=data.quests.findIndex(a=>a.id===q.id),current=data.quests[i]
 const n=q.buddy??current?.buddy??11
 const dots=Array.from({length:7},(_,j)=>`<i class="${checked(q,day(offset+j-6))?'hit':''}"></i>`).join('')
 const tally=Object.values(data.log).filter(a=>a.some(x=>x.id===q.id)).length
 return `<div class="habit">
 <div class="habitTop"><small>${fruit} ${q.xp/10} · ${tally} check-ins</small>${i>=0&&!past?button('editHabit',i,'Edit habit',ico('Ellipsis')):''}</div>
 <button class="mark" data-do="toggle" data-i="${i}" ${past||i<0?'disabled':''}><span><b>${esc(q.name)}</b><small>${esc(current?.note||'')}</small><span class="dots" aria-label="Last seven days">${dots}</span></span>${drawing(n,current?.type)}</button>
 ${i>=0&&!past?`<div class="rowActions">${filter===0?button('mini',i,'Just 2 min')+button('skip',i,'Skip'):''}${button(filter===2?'skip':'toggle',i,['Check in','Undo','Restore'][filter])}</div>`:''}</div>`
 }).join('')}</details>`).join('')||'<p>'+['Nothing left to check in.','No check-ins recorded.','No skipped habits.'][filter]+'</p>'}
 ${past?'<button data-do="today">Return to today</button>':'<button class="add" data-do="newHabit" aria-label="Add habit">'+ico('Plus')+'</button>'}</div>`
}
function focus(){
 const t=data.timer
 return `<div class="focusView">${close()}${t?`
 <div class="intention">${esc(t.note||'Focus time')}</div>
 <div class="clock" role="timer"></div>
 <div class="timerButtons"><button data-do="cancel">Stop</button><button data-do="pause">${t.remaining!=null?'Resume':'Pause'}</button><button data-do="finish">Finish</button></div>
 <a href="#tasks">Tasks</a>`:
 `<form id="session" class="dark panel"><h2>Focus time</h2>
 <input aria-label="Focus intention" id="note" maxlength="90" placeholder="What are you working on?">
 <div class="presets">${[5,15,25,45].map(n=>button('preset',n,n+' min')).join('')}</div>
 <label>Minutes<input id="length" type="number" value="25" min="1" max="180" required></label>
 <small>1 XP per minute · 1 banana per 5 min, minimum 1</small><button class="primary">Start focus</button></form>`}</div>`
}
function profile(){
 const w=stats(data)
 const members=[[11,w.xp,0,'XP'],...visitors(data)]
 return `<div class="paper"><div class="head"><h1>My island</h1>${close()}</div>${status(data)}
 <div class="numbers"><span>Check-ins<b>${w.count}</b></span><span>Focus<b>${w.minutes} min</b></span><span>Streak<b>${w.streak} days</b></span></div>
 <h2>Islanders</h2>${members.map(([id,n,target,unit])=>{
 const xp=id===11?w.xp:Object.values(data.log).flat().filter(q=>q.buddy===id).reduce((s,q)=>s+q.xp,0)
 const present=n>=target
 return `<div class="member">${drawing(id)}<div><b>${esc(data.names?.[id]||stock[id][0])}</b><small>${present?'Level '+(1+Math.floor(xp/200))+' · '+xp+' XP':n+' / '+target+' '+unit+' to join'}</small></div>${present?button('rename',id,'Rename',ico('Pencil')):''}</div>`
 }).join('')}
 <h2>Last seven days</h2>${Array.from({length:7},(_,i)=>{
 const entries=(data.log[day(-i)]||[]),sessions=data.sessions.filter(t=>t.day===day(-i))
 return `<details><summary>${dateText(-i)} · ${entries.length} done</summary>${entries.map(q=>'<p>'+esc(q.name)+'</p>').join('')}${sessions.map(t=>'<p>'+esc(t.note||'Focus')+' · '+t.minutes+' min</p>').join('')||''}${!sessions.length&&!entries.length?'<p>No activity.</p>':''}</details>`
 }).join('')}</div>`
}
function start(minutes,note){
 if(data.timer)return
 data.timer={minutes,note,end:Date.now()+minutes*60000}
 save()
 location.hash='focus'
}
function render(){
 today=day()
 const route=location.hash.slice(1)
 mode=['habits','tasks','profile','focus','edit','shop'].includes(route)?route:route==='quests'?'habits':'island'
 document.body.dataset.mode=mode
 document.body.classList.toggle('night',!!data.night||mode==='focus')
 document.body.classList.toggle('timing',mode==='focus'&&!!data.timer)
 const root=$('#island')
 root.innerHTML=home(data,mode)
 root.inert=!['edit','island','tasks'].includes(mode)
 if(mode==='focus'){
  const mango=inventory(data).find(a=>a[0]===11)
  const svg=$('.cove')
  svg.style.setProperty('--x',mango[1]/8+'%')
  svg.style.setProperty('--y',(mango[2]-84)/7.2+'%')
 }
 $('main').innerHTML=({tasks,habits:habitPage,profile,focus,shop:()=>catalog(data,category)})[mode]?.()||''
 if($('#quick'))$('#quick').onsubmit=e=>{
  e.preventDefault()
  const name=$('#quick input').value.trim()
  if(!name)return
  data.quests.push({id:Date.now(),name,day:inbox?'later':today,type:'Personal',daily:false,xp:10})
  save();$('#quick input').focus()
 }
 if($('#session'))$('#session').onsubmit=e=>{e.preventDefault();start(Number($('#length').value),$('#note').value.trim())}
 tick()
}
function tick(){
 if(day()!==today){offset=0;dlg.close();return render()}
 const t=data.timer
 if(!t||!$('.clock'))return
 const seconds=Math.max(0,Math.ceil((t.remaining??(t.end-Date.now()))/1000))
 const clock=$('.clock')
 if(!seconds&&clock.textContent!=='00:00')chime()
 clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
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
 <label>Group<input name="group" maxlength="35" placeholder="My habits" value="${esc(item?.group)}"></label>
 <label>Difficulty<select name="xp">${options([[10,'Tiny · 1 banana'],[20,'Easy · 2 bananas'],[30,'Medium · 3 bananas'],[50,'Hard · 5 bananas']],item?.xp??20)}</select></label>
 <label>Activity<select name="type">${options(['Study','Health','Work','Personal'].map(name=>[name,name]),item?.type||'Personal')}</select></label>
 <label>Islander<select name="buddy">${options(people.map(id=>[id,data.names?.[id]||stock[id][0]]),item?.buddy??11)}</select></label>
 <fieldset><legend>Repeat on</legend>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" ${!item?.days?.length||item.days.includes(i)?'checked':''}>${d}</label>`).join('')}</fieldset>
 ${item?'<button type="button" id="remove">End habit</button>':''}`,'Save habit',f=>{
  const name=f.get('name').trim(),days=f.getAll('days').map(Number)
  if(!name||!days.length){$('dialog legend').textContent='Enter a name and choose at least one day';return}
  const q=item||{daily:true,id:Date.now(),day:today}
  Object.assign(q,{name,days,type:f.get('type'),xp:+f.get('xp'),note:f.get('note').trim(),group:f.get('group').trim(),buddy:+f.get('buddy')})
  if(!item)data.quests.push(q)
  filter=0;save('Habit saved')
 })
 if(item)$('#remove').onclick=()=>modal('End this habit?','<p>Past check-ins stay in your history.</p>','End habit',()=>{item.archived=true;save()})
}
function editTask(q){
 modal('Task details',`<label>Task<input name="name" maxlength="90" required value="${esc(q.name)}"></label>
 <label>Small steps<textarea name="steps" rows="4" placeholder="One step per line" maxlength="1000">${esc(q.steps?.map(s=>s.name).join('\n'))}</textarea></label>
 <label>When<select name="when" ${checked(q)?'disabled':''}><option value="today">Today</option><option value="later" ${inbox?'selected':''}>Later</option></select></label>
 <button type="button" id="remove">Remove task</button>`,'Save task',f=>{
  if(!f.get('name').trim())return
  q.name=f.get('name').trim()
  q.steps=f.get('steps').split('\n').map(s=>s.trim()).filter(Boolean).map(name=>({name,done:q.steps?.some(t=>t.name===name&&t.done)||false}))
  q.day=f.get('when')==='later'?'later':today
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
 if(['buy','profile','rest','move','undo','flip','store','keep','restore','journal','size'].includes(a))return islandAction(a,i,data,modal,save,esc)
 if(a==='settings')return modal('Settings',`
 <label class="inline"><input name="night" type="checkbox" ${data.night?'checked':''}>Evening lighting</label>
 <label class="inline"><input name="buzz" type="checkbox" ${data.buzz?'checked':''}>Vibrate on check-in</label>
 <label class="inline"><input name="sound" type="checkbox" ${!data.mute?'checked':''}>Play reward sounds</label>
 <button type="button" data-do="journal">${ico('NotebookPen')} Campfire journal</button>
 <a href="#profile">Islanders and progress</a>
 <p>Cloud save · <span id="syncMessage">${esc($('#sync').textContent)}</span></p>`,'Save settings',f=>{
  data.night=f.has('night');data.buzz=f.has('buzz');data.mute=!f.has('sound');save()
 })
 if(a==='sound'){data.mute=!data.mute;chime();return save(data.mute?'Sound off':'Sound on')}
 if(a==='category'){category=i;return render()}
 if(a==='later'){inbox=!inbox;return render()}
 if(a==='bring'){q.day=today;return save('Moved to today')}
 if(a==='step'){const step=q.steps[+b.dataset.j];step.done=!step.done;return save()}
 if(a==='different'){(data.picks??={})[today]=(challenge(data)+1)%challenges.length;return save()}
 if(a==='challenge'&&data.challenges[today]==null){data.challenges[today]=challenge(data);chime();return save('+5 bananas')}
 if(a==='filter'){filter=i;return render()}
 if(['prev','next','today'].includes(a)){
  offset=a==='today'?0:Math.min(0,offset+(a==='prev'?-1:1))
  filter=offset?1:0;return render()
 }
 if(a==='newHabit'||a==='editHabit')return editHabit(q)
 if(a==='editTask')return editTask(q)
 if(a==='rename')return modal('Name your islander',`<label>Name<input name="name" value="${esc(data.names?.[i]||stock[i][0])}" maxlength="24" required></label>`,'Save',f=>{
  (data.names??={})[i]=f.get('name').trim()||stock[i][0];save()
 })
 if(a==='skip'&&q&&!offset){
  const skip=data.skip[today]??=[]
  if(skip.includes(q.id))skip.splice(skip.indexOf(q.id),1)
  else skip.push(q.id)
  return save()
 }
 if(a==='toggle'&&q&&!offset){
  const before=stats(data),had=checked(q)
  if(!check(data,q))return notify('These bananas have already been spent.')
  if(had)return save('Check-in undone')
  chime();if(data.buzz)navigator.vibrate?.(20)
  const w=stats(data)
  return save((w.count===3?'Puffin joined! ':w.level>before.level?'Level '+w.level+'! ':'')+'+'+q.xp+' XP · +'+q.xp/10+(q.xp===10?' banana':' bananas'))
 }
 if(a==='mini')return modal('Just two minutes',`<p>${esc(q.note||q.name)}</p><p>${data.timer?'You already have a timer running.':'Start with the smallest part. Check in when you’ve done enough for today.'}</p>`,data.timer?'View timer':'Start two minutes',()=>{dlg.close();if(data.timer)location.hash='focus';else start(2,q.name)})
 if(a==='preset'){$('#length').value=i;return}
 const t=data.timer
 if(a==='pause'&&t){
  if(t.remaining!=null){t.end=Date.now()+t.remaining;delete t.remaining}
  else if(t.end>Date.now())t.remaining=t.end-Date.now()
  return save()
 }
 if(a==='cancel')return modal('Stop focusing?','<p>This unfinished session won’t earn bananas or XP.</p>','Stop session',()=>{delete data.timer;save();location.hash='island'})
 if(a==='finish'&&finishFocus(data)){
  const w=stats(data)
  chime();save((w.minutes>=25&&w.minutes-t.minutes<25?'Turtle joined! ':'')+'+'+t.minutes+' XP · +'+data.sessions.at(-1).pay+(data.sessions.at(-1).pay===1?' banana':' bananas'))
  location.hash='island'
 }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open)location.hash='island'})
window.onhashchange=()=>{
 if(location.hash!=='#island')notify('')
 offset=filter=category=0;inbox=false
 dlg.close();render();$('main').scrollTop=0
}
function applyRemote(next){
 const editing=mode==='edit'
 resetEditor()
 data=upgrade(next);dlg.close();render()
 if(editing)notify('Island updated from another device. Editor refreshed.')
}
window.onstorage=e=>{if(e.key===key)applyRemote(JSON.parse(e.newValue)||structuredClone(initial))}
bindIsland()
render()
const queueSave=connect(key,applyRemote)
setInterval(tick,1000)
