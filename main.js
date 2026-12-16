import {rankOverview,rankLink,rankFor} from './ranks.js'
import {training,world,roll,finishFocus,completion,canOpen,tiers,buildings,built,relics,gear} from './world.js'
import {pixel,item as itemArt} from './art.js'
import {page,dice,activity} from './screens.js'
import {pets,sprite,owned,shop,trail} from './adventure'
import {connect} from './sync'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/anton/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import {scenery,glyph,bonusId} from './hud.js'
import './style.css'
import '@fontsource-variable/fredoka/index.css'
import './tide.css'
import {home,bindIsland,more,catalog,focusPage,islandAction,resetEditor} from './island'
import {portrait} from './cove'
import {createElement,House,Map as TrailMap,ListChecks,ChartNoAxesColumn,Gift,Plus,Ellipsis,Check,X,Settings} from 'lucide'
import {journey,day,date,initial,stats} from './game'
const $=s=>document.querySelector(s)
const icon=i=>createElement(i,{'aria-hidden':'true'}).outerHTML
scenery()
bindIsland()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const dlg=$('dialog'),form=$('dialog form'),key='questlog-v1'
let data=JSON.parse(localStorage.getItem(key))||initial,today=day(),timer
let preview, ranksBack='Progress',filter='All'
const tabs={Quests:ListChecks,Trail:TrailMap,Village:House,Progress:ChartNoAxesColumn,Rewards:Gift}
function notify(msg){
 clearTimeout(timer);$('output').textContent=msg
 timer=setTimeout(()=>$('output').textContent='',3100)
}
function save(msg){
 localStorage.setItem(key,JSON.stringify(data));queueSave();dlg.close();render();if(msg)notify(msg)
}
let table,playing=false,version=0
function render(){
 const view=++version
 table?.dispose()
 table=null
 playing=false
 today=day()
 const mode=location.hash.slice(1)||'island'
 const scene=['edit','island','focus'].includes(mode)
 const special=['more','shop','tasks','focus'].includes(mode)
 document.body.dataset.mode=mode
 document.body.classList.toggle('onMap',scene)
 $('#island').innerHTML=home(data,mode)
 $('#island').inert=!scene||mode==='focus'
 const screen=['Village','Album','Season'].find(n=>'#'+n.toLowerCase()===location.hash)
 const viewingRanks=location.hash==='#ranks'
 const tab=viewingRanks?'Progress':screen?'Village':Object.keys(tabs).find(t=>'#'+t.toLowerCase()===location.hash)||'Quests'
 const {xp,coins,level,streak}=stats(data)
 $('article').className=viewingRanks?'ranks':special?mode:tab.toLowerCase()
 const complete=data.log[today]||[]
 const quests=data.quests.filter(q=>mode==='tasks'?!q.daily&&q.day===today:q.daily||q.day===today)
 const checked=q=>complete.some(c=>c.id===q.id)
 const count=quests.filter(checked).length
 $('nav').innerHTML=Object.entries(tabs).map(([name,i])=>`<a href="#${name.toLowerCase()}" ${name===tab&&!['shop','more'].includes(mode)?'aria-current="page"':''}>${icon(i)}${name==='Quests'?'Habits':name}</a>`).join('')
 $('aside').innerHTML=`<a href="#progress" title="Day streak" aria-label="${streak} day streak">${glyph('fire')}${streak}</a><a href="#rewards" title="Coins" aria-label="${coins} coins">${glyph('coin')}${coins}</a><button aria-label="Game settings" data-do="settings">${icon(Settings)}</button>`
 $('section').innerHTML=mode==='quests'?`<a href="#ranks" class="player">${portrait}<b>Level ${level} · ${rankFor(xp).name}</b><span>${xp%200} / 200 XP</span></a>`:''
 const heading=(title,sub,add)=>`<div class="heading"><div><h1>${title}</h1><small>${sub}</small></div>${add?`<button class="primary" data-do="add">${icon(Plus)}Add ${add}</button>`:''}</div>`
 const editButton=(i,name)=>`<button data-do="edit" data-i="${i}" aria-label="Edit ${esc(name)}">${icon(Ellipsis)}</button>`
 let html=''
 if(mode==='more')html=more(data)
 else if(mode==='shop')html=catalog(data)
 else if(mode==='focus')html=focusPage(data,esc)
 else if(scene)html=''
 else if(viewingRanks){html=rankOverview(xp,preview,ranksBack)}else if(tab==='Quests'){
 const target=bonusId(data)
 const one=mode==='tasks'
 const bonus=data.quests.find(q=>q.id===target)
 const awarded=complete.some(c=>c.id===target&&c.target===target)
 html='<div class="worklist">'+heading(one?'Tasks':'Habits',date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})+' · '+count+' of '+quests.length+' done',one?'task':'habit')
 if(one){
  if(data.timer)html+='<a class="textLink" href="#focus">Back to focus '+glyph('arrow')+'</a>'
  if(bonus)html+=`<div class="dailyBonus">${glyph('target')}<div><b>Daily bonus · ${awarded?'Earned 2 coins':'+2 coins'}</b><small>${esc(bonus.name)}</small></div>${awarded?icon(Check):`<button data-do="toggle" data-i="${data.quests.indexOf(bonus)}">Done</button>`}</div>`
  html+='<form id="quickTask"><input aria-label="New task" placeholder="Add a task for today" maxlength="90" required><button type="submit" class="primary" aria-label="Save task">'+icon(Plus)+'</button></form>'
 }
 html+='<div class="filters">'+['All','To do','Done'].map(f=>`<button data-do="filter" aria-pressed="${filter===f}">${f}</button>`).join('')+'</div>'
 const list=quests.filter(q=>filter==='All'||checked(q)===(filter==='Done'))
 html+=list.map(q=>{
 const done=complete.some(c=>c.id===q.id)
 return `<div class="row task ${done?'done':''}"><button role="checkbox" aria-checked="${done}" data-do="toggle" data-i="${data.quests.indexOf(q)}"><i>${done?icon(Check):''}</i><div class="type ${q.type}">${glyph(q.type)}</div><div class="name"><span class="questTitle">${esc(q.name)}</span><small>${glyph(q.type)}${q.type} <span>·</span> ${q.daily?'Daily':'Once'}${target===q.id?'<em title="Daily mission">'+glyph('target')+' +2 coins</em>':''}</small></div><b>+${q.xp} XP</b></button>${editButton(data.quests.indexOf(q),q.name)}</div>`
 }).join('')||'<p>'+(filter==='Done'?'No check-ins yet today.':filter==='To do'&&quests.length?'All done for today.':one?'Add a one-time task for today. It will also appear in Habits.':'Add a habit to get started.')+'</p>'
 html+='</div>'
 if(!one)html+='<a class="textLink" href="#tasks">Today’s one-time tasks '+glyph('arrow')+'</a>'
 else html+='<a class="textLink" href="#quests">View all habits '+glyph('arrow')+'</a>'
 }else if(tab==='Trail'){html=trail(data,false,dice(data))
 }else if(tab==='Village'){html=page(data,screen)
 }else if(tab==='Progress'){
 html=heading('Progress',`${xp} total XP · ${streak} day streak`)
 const sessions=data.sessions||[],minutes=world(data,today).minutes
 html+=rankLink(xp)+'<h2>Focus time</h2><p>'+minutes+' min total · '+(sessions.length?Math.round(minutes/sessions.length):0)+' min average</p>'+sessions.slice(-3).reverse().map(t=>'<small>'+esc(t.day)+' · '+t.minutes+' min '+esc(t.note||'')+'</small>').join('')+'<h2>Last seven days</h2>'+activity(data)+'<p>Complete one quest each day to keep your streak.</p>'
 for(let i=0;i>-7;i--){
 const done=data.log[day(i)]||[]
 html+=`<div class="row ${done.length?"":"empty"}"><div class="name">${i?date(i).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'Today'}<small>${done.map(q=>esc(q.name)).join(' · ')||'No quests completed'}</small></div><b>${done.reduce((a,q)=>a+q.xp,0)} XP</b></div>`
 }
 }else{
 html=heading('Rewards',`${coins} coins available · 10 XP earns 1 coin`,'reward')
 html+=data.rewards.map((r,i)=>`<div class="row">${glyph('gift')}<div class="name">${esc(r.name)}<small>${r.cost} coins</small></div><button class="primary" data-do="claim" data-i="${i}" ${coins<r.cost?'disabled':''}>${coins<r.cost?(r.cost-coins)+" more":"Redeem"}</button>${editButton(i,r.name)}</div>`).join('')||'<p>Add a reward to save up for.</p>'
 html+=shop(data,coins)
 if(data.spent.length)html+='<h2>Redeemed</h2>'+data.spent.slice().reverse().map(r=>`<div class="row"><div class="name">${esc(r.name)}<small>${r.day}</small></div>−${r.cost} coins</div>`).join('')
 }
 $('article').innerHTML=html;tick()
 if($('#quickTask'))$('#quickTask').onsubmit=e=>{
  e.preventDefault()
  const name=e.currentTarget.querySelector('input').value.trim()
  if(!name)return
  data.quests.push({id:Date.now(),name,day:day(),type:'Personal',daily:false,xp:10})
  filter='All';save()
  $('#quickTask input')?.focus()
 }
 $('article').parentElement.hidden=scene&&mode!=='focus'
 $('header').hidden=scene
 if(tab==='Trail'){
  const host=$('.tabletop')
  import('./expedition.js').then(({mount})=>{
   if(view===version)table=mount(host,{...journey(data),pet:data.pet,buzz:data.buzz})
  }).catch(()=>{ /* The HTML trail stays playable without WebGL. */ })
 }
}
function tick(){
 const clock=$('.clock')
 if(!clock||!data.timer)return
 const seconds=Math.max(0,Math.ceil((data.timer.remaining??(data.timer.end-Date.now()))/1000))
 clock.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
 $('[data-do=finish]').disabled=seconds>0
 $('[data-do=finish]').hidden=seconds>0
 $('[data-do=pause]').hidden=!seconds
 $('[data-do=cancel]').hidden=!seconds
}
setInterval(tick,1000)
function modal(title,content,submit,fn){
 form.innerHTML=`<div class="heading"><h2 id="modal">${title}</h2><button type="button" aria-label="Close" data-do="close">${icon(X)}</button></div>${content}<button class="primary">${submit}</button>`
 form.onsubmit=e=>{e.preventDefault();fn(new FormData(form))}
 dlg.showModal()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]');if(!button)return
 const action=button.dataset.do,i=Number(button.dataset.i)
 const reward=location.hash==='#rewards',items=reward?data.rewards:data.quests,item=items[i],noun=reward?'reward':location.hash==='#tasks'?'task':'habit'
 const {coins,level}=stats(data)
 if(action==='preview'){
  if(preview===i)return
  preview=i
  $('article').innerHTML=rankOverview(stats(data).xp,i,ranksBack)
  document.querySelector('.ladder [aria-pressed=true]').focus({preventScroll:true})
  return
 }
 if(action==='close')return dlg.close()
 if(day()!==today){dlg.close();render();return}
 if(['buy','profile','rest','move','undo','flip','store','keep','restore','journal'].includes(action))return islandAction(action,i,data,modal,save,esc)
 if(action==='filter'){filter=button.textContent;return render()}
 if(action==='settings')return modal('Game settings',`<p id="syncMessage">${esc($('#sync').textContent)}</p><p>Your private cloud save updates across devices. If offline, keep this browser’s data until it syncs. Finish the daily mission marked with a yellow target to earn two extra coins. Daily habits reset at local midnight. Finish one to keep your streak.</p><label><input type="checkbox" name="buzz" ${data.buzz?'checked':''}> Vibrate on completion where supported</label>`,'Save settings',f=>{data.buzz=f.has('buzz');save()})
 if(playing)return
 if(action==='roll'||action==='practice'){
  const practice=action==='practice'
  const start=journey(data)
  const n=practice?1+Math.floor(Math.random()*6):roll(data,today)
  if(!n)return
  const gain=stats(data).coins-coins
  const lap=journey(data).laps>start.laps
  const msg=(practice?'Practice · ':'')+'Rolled '+n+(gain?' · +'+gain+' coins':'')+(lap?' · +1 chest':'')
  // Commit before animating so navigation or closing the app never loses a roll.
  if(!practice){localStorage.setItem(key,JSON.stringify(data));queueSave()}
  const finish=()=>{render();notify(msg)}
  if(!table)return finish()
  playing=true
  document.querySelectorAll('.console button').forEach(b=>b.disabled=true)
  button.textContent=practice?'Practicing…':'Rolling…'
  table.play(n,practice?'Practice · '+n:gain?'+'+gain+' coins'+(lap?' + chest':''):'+'+n+(n===1?' step':' steps'),finish)
  return
 }
 if(action==='open'){
  const w=world(data,today)
  if(canOpen(data,journey(data).laps,today)<1)return
  data.chests=w.chests+1
  const id=w.chests,prize=id%2?relics[(id-1)/2]:gear[id/2]
  save()
  return modal(prize||'Treasure chest',(prize?(id%2?pixel('Gem',(id-1)/2):itemArt(id/2)):pixel('Chest'))+'<p>+4 coins'+(prize?' · Added to your album':'')+'</p><a class="textLink" href="#album">View album ›</a>','Continue',()=>dlg.close())
 }
 if(action==='equip'){
  if(world(data,today).unlocked<=2*i)return
  const outfit=data.outfit??={}
  outfit[i%3]=outfit[i%3]===i?null:i
  return save('Outfit updated')
 }
 if(action==='train'){
  const cost=tiers[training(data)]
  if(!cost||coins<cost)return
  return modal('Focus training','<p>Spend '+cost+' coins for 1 more damage on every finished session?</p>','Train',()=>{
   data.spent.push({training:true,cost,day:today,name:'Focus training'})
   save('Focus damage increased')
  })
 }
 if(action==='build'){
  const stage=built(data,i),cost=tiers[stage],name=buildings[i]
  if(!cost||coins<cost)return
  return modal(name+' · Level '+(stage+1),pixel(['House','Tower','Mill'][i])+'<p>Spend '+cost+' coins? You’ll have '+(coins-cost)+' left.</p>',stage?'Upgrade':'Build',()=>{
   data.spent.push({building:i,cost,day:today,name:name+' · Level '+(stage+1)})
   save(name+' reached level '+(stage+1))
  })
 }
 if(action==='start'&&!data.timer&&[5,15,25].includes(i)){
  data.timer={minutes:i,end:Date.now()+i*60000,note:$('#intention')?.value.trim()||''}
  return save('Focus session started')
 }
 if(action==='pause'&&data.timer){
  if(data.timer.remaining!=null){
   data.timer.end=Date.now()+data.timer.remaining
   delete data.timer.remaining
  }else if(data.timer.end>Date.now())data.timer.remaining=data.timer.end-Date.now()
  return save()
 }
 if(action==='cancel')return modal('End this session?','<p>Unfinished sessions give no damage or coins. Your previous progress stays safe.</p>','End session',()=>{delete data.timer;save()})
 if(action==='finish'){
  const before=world(data,today)
  if(!finishFocus(data,today))return
  const after=world(data,today)
  return save((before.minutes<25&&after.minutes>=25?'Turtle joined your island! ':'')+(after.kills>before.kills?'Boss defeated · +1 chest':(after.damage-before.damage)+' damage')+' · +'+(after.extras-before.extras)+' coins')
 }
 if(action==='pet'){
  const [name,kind,cost]=pets[i]
  if(owned(data,i)){data.pet=data.pet===i?null:i;return save()}
  if(coins<cost)return
  return modal('Unlock '+name+'?',sprite(i)+'<p>Spend '+cost+' coins to bring this '+kind.toLowerCase()+' on your trail? You’ll have '+(coins-cost)+' left.</p>','Unlock and equip',()=>{
   data.spent.push({name,cost,day:today,pet:i});data.pet=i;save(name+' joined your trail')
  })
 }
 if(action==='toggle'){
 const log=data.log[today]??=[]
 const index=log.findIndex(q=>q.id===item.id)
 if(index>=0){
 const [removed]=log.splice(index,1)
 if(world(data,today).rolls<0||canOpen(data,journey(data).laps,today)<0){log.splice(index,0,removed);return notify('This quest already paid for a roll or chest.')}
 if(stats(data).coins<0){log.splice(index,0,removed);return notify('You already spent these coins. Earn more before undoing.')}
 save('Completion undone')
 }else{
 log.push(completion(data,item,today))
 if(data.buzz)navigator.vibrate?.(20)
 const earned=stats(data).coins-coins
 const after=stats(data)
 const promotion=after.level>level?(rankFor(after.xp)!==rankFor(after.xp-item.xp)?rankFor(after.xp).name+' unlocked! ':'Level '+after.level+'! '):''
 save((world(data,today).count===3?'Puffin joined your island! ':'')+promotion+'+'+item.xp+' XP · +'+earned+(earned===1?' coin':' coins')+' · +1 roll')
 }
 document.querySelector('[data-do=toggle][data-i="'+i+'"]')?.focus({preventScroll:true})
 return
 }
 if(action==='claim')return modal('Redeem reward',`<p>Spend ${item.cost} coins on “${esc(item.name)}”? You’ll have ${coins-item.cost} left.</p>`,'Redeem',()=>{data.spent.push({...item,day:today});save('Reward redeemed')})
 const done=!reward&&item&&data.log[today]?.some(q=>q.id===item.id)
 if(done)return modal('Quest complete','<p>Uncheck this quest before editing it. You can also end its daily repeat and keep today’s XP.</p>',item.daily?'Stop repeating':'Close',()=>{item.daily=false;item.day=today;save()})
 const select=(label,k,options,current)=>`<label>${label}<select name="${k}">${options.map(o=>`<option ${o===current?'selected':''}>${o}</option>`).join('')}</select></label>`
 modal((item?'Edit ':'Add ')+noun,`<label>Name<input autofocus required maxlength="90" pattern=".*\\S.*" name="title" value="${esc(item?.name||'')}"></label>`+(reward?`<label>Coin cost<input required type="number" min="1" max="9999" name="cost" value="${item?.cost||10}"></label>`:select('Category','type',['Study','Health','Work','Personal'],item?.type)+select('XP','xp',[10,20,30,50],item?.xp||20)+(noun==='task'?'':select('Repeat','repeat',['Daily','Today only'],item?.daily===false?'Today only':'Daily')))+(item?'<button type="button" id="remove">Delete '+noun+'</button>':''),item?'Save changes':'Add '+noun,f=>{
 const name=f.get('title').trim()
 if(!name)return
 filter='All'
 const entry=reward?{name,cost:+f.get('cost')}:{name,id:item?.id??Date.now(),type:f.get('type'),xp:+f.get('xp'),daily:f.get('repeat')==='Daily',day:today}
 if(item)items[i]=entry;else items.push(entry)
 save()
 })
 if(item)$('#remove').onclick=()=>modal('Delete '+noun+'?',`<p>${esc(item.name)}</p>`,'Delete',()=>{items.splice(i,1);save()})
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&location.hash&&location.hash!=='#island')location.hash='island'})
window.onhashchange=e=>{
 preview=undefined;filter='All'
 if(!location.hash||location.hash==='#island'||!['#edit','#shop','#island'].includes(new URL(e.oldURL).hash))notify('')
 if(location.hash==='#ranks')ranksBack=new URL(e.oldURL).hash==='#progress'?'Progress':new URL(e.oldURL).hash==='#quests'?'Quests':'Island'
 dlg.close()
 render()
 scrollTo(0,0)
}
setInterval(()=>{if(day()!==today){dlg.close();render()}},10000)
function applyRemote(next){
 const editing=location.hash==='#edit'
 resetEditor()
 data=next;dlg.close();render()
 if(editing)notify('Island updated from another device. Editor refreshed.')
}
window.onstorage=e=>{if(e.key===key)applyRemote(JSON.parse(e.newValue)||initial)}
render()
const queueSave=connect(key,applyRemote)
