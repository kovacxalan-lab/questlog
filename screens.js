import {glyph} from './hud.js'
import {day,date,journey,stats} from './game.js'
import {training,world,canOpen,events,buildings,tiers,built,gear,relics,bosses,season,mission} from './world.js'
import {hero,item,pixel,orbit} from './art.js'
import {sprite,pets,owned} from './adventure.js'
const btn=(action,text,i=0,disabled=false)=>`<button class="primary" data-do="${action}" data-i="${i}" ${disabled?'disabled':''}>${text}</button>`
const meter=(n,target)=>`<progress value="${Math.min(n,target)}" max="${target}"></progress>`
const plural=(n,unit)=>n+' '+unit+(n===1?'':'s')
const links=(active)=>'<div class="switch">'+['Village','Album','Focus','Season'].map(t=>`<a href="#${t.toLowerCase()}" ${active===t?'aria-current="page"':''}>${t}</a>`).join('')+'</div>'
export function daily(data,esc){
 const today=day(),log=data.log[today]||[]
 const id=log.find(q=>q.target!==undefined)?.target??mission(today,data.quests)?.id
 const target=data.quests.find(q=>q.id===id)
 const done=log.some(q=>q.id===id&&q.target===id)
 return `<div class="daily"><div>${target?'Daily mission · '+(done?'Earned':'Earn')+' 2 coins<small>'+esc(target.name)+'</small>':'Add a quest for a daily mission'}</div><a href="#focus">${data.timer?'Resume timer':'Start focus'} ›</a></div>`
}
export function dice(data){
 const w=world(data,day()),n=canOpen(data,journey(data).laps,day())
 return `<div class="rollBox">
 <button class="primary" data-do="${w.rolls?'roll':'practice'}">${glyph('roll')}${w.rolls?'Roll die':'Practice roll'}</button>
 <div>${w.rolls?plural(w.rolls,'roll')+' left':'No rolls left'}<small>${w.rolls?(data.rolls?.length?'Last roll · '+plural(data.rolls.at(-1),'step'):'Ready to roll'):'Practice pays no rewards'}</small></div></div>
 ${!w.rolls?'<a class="earnRoll" href="#quests">Finish a quest to earn a roll '+glyph('arrow')+'</a>':''}
 <div class="row">${pixel('Chest')}<div class="name">${plural(n,'chest')}<small>4 coins${w.unlocked<12?' + one collectible':''}</small></div>${btn('open','Open',0,!n)}</div><a class="textLink" href="#album">View collection ›</a>`
}
export function page(data,screen){
 const w=world(data,day()),{coins,level}=stats(data)
 const top=links(screen),power=training(data),price=tiers[power]
 if(screen==='Village'){
 const scene=buildings.map((name,i)=>{
 const n=built(data,i)
 return `<div class="plot stage${n}">${pixel(['House','Tower','Mill'][i])}</div>`
 }).join('')
 return top+`<div class="town">${scene}</div><div class="heading"><div><h1>Willow Vale</h1><small>${coins} coins · ${buildings.reduce((n,_,i)=>n+built(data,i),0)}/9 upgrades</small></div></div>`+buildings.map((name,i)=>{
 const n=built(data,i),cost=tiers[n]
 return `<div class="row">${pixel(['House','Tower','Mill'][i])}<div class="name">${name}<small>${n?'Level '+n:'Empty plot'}${cost?' · '+cost+' coins':''}</small></div>${cost?btn('build',coins<cost?(cost-coins)+' more':n?'Upgrade':'Build',i,coins<cost):'<b>Max level</b>'}</div>`
 }).join('')+'<p>Build with earned coins. Each upgrade grows the village and changes its skyline.</p><a class="textLink" href="#trail">Roll dice and open chests ›</a>'
 }
 if(screen==='Focus'){
 const hp=60-w.damage%60
 return top+`<h1>Focus battle</h1><div class="battle">${pixel('Beast',w.kills%3)}<div><strong>${bosses[w.kills%3]}</strong>${meter(hp,60)}${hp} / 60 HP · ${w.kills} defeated</div></div>
 <p>Each minute deals 1 damage. Training adds ${training(data)} per session. Defeat a boss for 12 coins and a chest. Extra damage carries over.</p>
 ${data.timer?`<div class="clock" role="timer"></div><div class="actions">${btn('finish','Finish session')}<button data-do="cancel">Cancel timer</button></div>`:`<h2>Choose a session</h2><div class="actions">${[5,15,25].map(n=>btn('start',n+' min',n)).join('')}</div>`}
 <p>Next payout · ${w.nextCombo}× coins. Earn 1 coin per 5 minutes. Each finished session today raises the multiplier by one, up to 3×. It resets at midnight.</p><small>${w.minutes} minutes focused overall</small>`
 }
 if(screen==='Season'){
 const goal=['quests','XP','active days'][w.theme]
 const sunday=date((7-date().getDay())%7).toLocaleDateString('en-US',{month:'short',day:'numeric'})
 return top+`<div class="seasonArt">${orbit(w.theme)}<div><h1>${events[w.theme]}</h1><small>Weekly event · ends ${sunday}</small></div></div>
 ${meter(w.amount,w.goal)}<small>${w.amount} / ${w.goal} ${goal} · ${w.amount>=w.goal?'Earned':'Earn'} 12 coins and a chest</small>
 <h2>${date().toLocaleDateString('en-US',{month:'long'})} pass</h2><p>${plural(w.month,'quest')} completed this month. Each tier pays 5 coins and a chest automatically. Unopened chests carry over.</p>
 ${season.map((n,i)=>`<div class="row">${pixel('Chest')}<div class="name">Tier ${i+1}<small>${n} quests</small></div><b>${w.month>=n?'Earned':(n-w.month)+' left'}</b></div>`).join('')}<a class="textLink" href="#trail">Open chests on the trail ›</a>`
 }
 const tile=(art,name,have,action='')=>`<div class="sticker ${have?'':'locked'}">${art}${name}${have?action||'<small>Collected</small>':'<small>Locked</small>'}</div>`
 return top+`<div class="profile">${hero(data)}<div><h1>Level ${level}</h1><small>${w.unlocked+pets.filter((_,i)=>owned(data,i)).length} / 16 collected</small></div></div>
 <div class="row"><div class="name">Focus training<small>+${power} damage per session${price?' · '+price+' coins':''}</small></div>${price?btn('train',coins>=price?'Train':(price-coins)+' more',0,coins<price):'<b>Max level</b>'}</div>
 <p>Open chests for alternating gear and relics, in order. Equip a crown, cape and staff together. Unlock companions in Rewards.</p><a class="textLink" href="#trail">Visit trail ›</a>
 <h2>Equipment</h2><div class="albumGrid">${gear.map((name,i)=>tile(item(i),name,w.unlocked>2*i,btn('equip',data.outfit?.[i%3]===i?'Remove':'Equip',i))).join('')}</div>
 <h2>Relics</h2><div class="albumGrid">${relics.map((name,i)=>tile(pixel('Gem',i),name,w.unlocked>2*i+1)).join('')}</div>
 <h2>Companions</h2><div class="albumGrid">${pets.map(([name],i)=>tile(sprite(i),name,owned(data,i),btn('pet',data.pet===i?'Remove':'Equip',i))).join('')}</div><a class="textLink" href="#rewards">Visit rewards ›</a>`
}

export function activity(data){
 const totals=Array.from({length:7},(_,i)=>(data.log[day(i-6)]||[]).reduce((s,q)=>s+q.xp,0))
 const peak=Math.max(50,...totals)
 return `<div class="weekChart" aria-label="XP earned by day">${totals.map((v,i)=>`<div class="dayBar"><span>${v} XP</span><div style="height:${Math.max(3,Math.floor(82*v/peak))}px"></div>${i===6?'Today':date(i-6).toLocaleDateString('en-US',{weekday:'short'})}</div>`).join('')}</div>`
}
