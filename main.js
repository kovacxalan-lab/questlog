import {pets,sprite,owned,shop,trail} from './adventure'
import {connect} from './sync'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource/jersey-10/latin-400.css'
import './style.css'
import {createElement,Map as TrailMap,ListChecks,ChartNoAxesColumn,Gift,Plus,Ellipsis,Check,X,Repeat2,CalendarDays,Settings} from 'lucide'
import {day,date,initial,stats} from './game'
const $=s=>document.querySelector(s)
const icon=i=>createElement(i,{'aria-hidden':'true'}).outerHTML
const img=n=>`<img alt="" src="/${n}.png">`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const dlg=$('dialog'),form=$('form'),key='questlog-v1'
let data=JSON.parse(localStorage.getItem(key))||initial,today=day(),timer
const tabs={Quests:ListChecks,Trail:TrailMap,Progress:ChartNoAxesColumn,Rewards:Gift}
function notify(msg){
 clearTimeout(timer);$('output').textContent=msg
 timer=setTimeout(()=>$('output').textContent='',3100)
}
function save(msg){
 localStorage.setItem(key,JSON.stringify(data));queueSave();dlg.close();render();if(msg)notify(msg)
}
function render(){
 today=day()
 const tab=Object.keys(tabs).find(t=>'#'+t.toLowerCase()===location.hash)||'Quests'
 const {xp,coins,level,streak}=stats(data)
 $('article').className=tab.toLowerCase()
 const complete=data.log[today]||[]
 const quests=data.quests.filter(q=>q.daily||q.day===today)
 const rank=['Novice','Explorer','Pathfinder','Ranger','Trailblazer','Legend'][Math.min(5,level-1)]
 $('nav').innerHTML=Object.entries(tabs).map(([name,i])=>`<a href="#${name.toLowerCase()}" ${name===tab?'aria-current="page"':''}>${icon(i)}${name}</a>`).join('')
 $('aside').innerHTML=`<a href="#progress" title="Day streak" aria-label="${streak} day streak">${img('fire')}${streak}</a><a href="#rewards" title="Coins" aria-label="${coins} coins">${img('coin')}${coins}</a><button aria-label="Game settings" data-do="settings">${icon(Settings)}</button>`
 $('section').innerHTML=`<div>Level ${level}</div><strong>${rank}</strong><div class="bar"><div style="width:${xp%200/2}%"></div></div><b>${xp%200} / 200 XP</b>${sprite(data.pet)}`
 const heading=(title,sub,add)=>`<div class="heading"><div><h1>${title}</h1><small>${sub}</small></div>${add?`<button class="primary" data-do="add">${icon(Plus)}Add ${add}</button>`:''}</div>`
 const more=(i,name)=>`<button data-do="edit" data-i="${i}" aria-label="Edit ${esc(name)}">${icon(Ellipsis)}</button>`
 let html=''
 if(tab==='Quests'){
 html=trail(data,true)+heading('Daily quests',icon(CalendarDays)+date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+' <span>·</span> '+complete.length+'/'+quests.length+' done','quest')
 html+=quests.map(q=>{
 const done=complete.some(c=>c.id===q.id)
 return `<div class="row ${done?'done':''}"><button role="checkbox" aria-checked="${done}" data-do="toggle" data-i="${data.quests.indexOf(q)}"><i>${done?icon(Check):''}</i>${img(q.type)}<div class="name">${esc(q.name)}<small>${q.type} <span>·</span> ${q.daily?icon(Repeat2)+' Daily':'Once'}</small></div><b>+${q.xp} XP</b></button>${more(data.quests.indexOf(q),q.name)}</div>`
 }).join('')||'<p>Add your first quest to start earning XP.</p>'
 }else if(tab==='Trail'){html=trail(data)
 }else if(tab==='Progress'){
 html=heading('Progress',`${xp} total XP · ${streak} day streak`)
 html+='<p>Complete one quest each day to keep your streak. Every 200 XP earns a level.</p><h2>Last seven days</h2>'
 for(let i=0;i>-7;i--){
 const done=data.log[day(i)]||[]
 html+=`<div class="row ${done.length?"":"empty"}"><div class="name">${i?date(i).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):'Today'}<small>${done.map(q=>esc(q.name)).join(' · ')||'No quests completed'}</small></div><b>${done.reduce((a,q)=>a+q.xp,0)} XP</b></div>`
 }
 }else{
 html=heading('Rewards',`${coins} coins available · 10 XP earns 1 coin`,'reward')
 html+=data.rewards.map((r,i)=>`<div class="row">${img('gift')}<div class="name">${esc(r.name)}<small>${r.cost} coins</small></div><button class="primary" data-do="claim" data-i="${i}" ${coins<r.cost?'disabled':''}>${coins<r.cost?(r.cost-coins)+" more":"Redeem"}</button>${more(i,r.name)}</div>`).join('')||'<p>Add a reward to save up for.</p>'
 html+=shop(data,coins)
 if(data.spent.length)html+='<h2>Redeemed</h2>'+data.spent.slice().reverse().map(r=>`<div class="row"><div class="name">${esc(r.name)}<small>${r.day}</small></div>−${r.cost} coins</div>`).join('')
 }
 $('article').innerHTML=html
}
function modal(title,content,submit,fn){
 form.innerHTML=`<div class="heading"><h2 id="modal">${title}</h2><button type="button" aria-label="Close" data-do="close">${icon(X)}</button></div>${content}<button class="primary">${submit}</button>`
 form.onsubmit=e=>{e.preventDefault();fn(new FormData(form))}
 dlg.showModal()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]');if(!button)return
 const action=button.dataset.do,i=Number(button.dataset.i)
 const reward=location.hash==='#rewards',items=reward?data.rewards:data.quests,item=items[i],noun=reward?'reward':'quest'
 const {coins,level}=stats(data)
 if(action==='close')return dlg.close()
 if(day()!==today){dlg.close();render();return}
 if(action==='settings')return modal('Game settings',`<p>Your private cloud save updates across devices. If offline, keep this browser’s data until it syncs. Daily quests reset at local midnight. Finish one to keep your streak.</p><label><input type="checkbox" name="buzz" ${data.buzz?'checked':''}> Vibrate on completion where supported</label>`,'Save settings',f=>{data.buzz=f.has('buzz');save()})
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
 if(stats(data).coins<0){log.splice(index,0,removed);return notify('You already spent these coins. Earn more before undoing.')}
 save('Completion undone')
 }else{
 log.push({...item})
 if(data.buzz)navigator.vibrate?.(20)
 const earned=stats(data).coins-coins
 save((stats(data).level>level?'Level up! ':'')+'+'+item.xp+' XP · +'+earned+(earned===1?' coin':' coins')+' · +1 step')
 }
 document.querySelectorAll('[data-do=toggle]')[data.quests.slice(0,i).filter(q=>q.daily||q.day===today).length]?.focus({preventScroll:true})
 return
 }
 if(action==='claim')return modal('Redeem reward',`<p>Spend ${item.cost} coins on “${esc(item.name)}”? You’ll have ${coins-item.cost} left.</p>`,'Redeem',()=>{data.spent.push({...item,day:today});save('Reward redeemed')})
 const done=!reward&&item&&data.log[today]?.some(q=>q.id===item.id)
 if(done)return modal('Quest complete','<p>Uncheck this quest before editing it. You can also end its daily repeat and keep today’s XP.</p>',item.daily?'Stop repeating':'Close',()=>{item.daily=false;item.day=today;save()})
 const select=(label,k,options,current)=>`<label>${label}<select name="${k}">${options.map(o=>`<option ${o===current?'selected':''}>${o}</option>`).join('')}</select></label>`
 modal((item?'Edit ':'Add ')+noun,`<label>Name<input autofocus required maxlength="90" pattern=".*\\S.*" name="title" value="${esc(item?.name||'')}"></label>`+(reward?`<label>Coin cost<input required type="number" min="1" max="9999" name="cost" value="${item?.cost||10}"></label>`:select('Category','type',['Study','Health','Work','Personal'],item?.type)+select('XP','xp',[10,20,30,50],item?.xp||20)+select('Repeat','repeat',['Daily','Today only'],item?.daily===false?'Today only':'Daily'))+(item?'<button type="button" id="remove">Delete '+noun+'</button>':''),item?'Save changes':'Add '+noun,f=>{
 const name=f.get('title').trim()
 const entry=reward?{name,cost:+f.get('cost')}:{name,id:item?.id??Date.now(),type:f.get('type'),xp:+f.get('xp'),daily:f.get('repeat')==='Daily',day:today}
 if(item)items[i]=entry;else items.push(entry)
 save()
 })
 if(item)$('#remove').onclick=()=>modal('Delete '+noun+'?',`<p>${esc(item.name)}</p>`,'Delete',()=>{items.splice(i,1);save()})
})
window.onhashchange=()=>{dlg.close();render();scrollTo(0,0)}
setInterval(()=>{if(day()!==today){dlg.close();render()}},10000)
window.onstorage=e=>{if(e.key===key){data=JSON.parse(e.newValue)||initial;dlg.close();render()}}
render()
const queueSave=connect(key,next=>{data=next;dlg.close();render()})
