import {ridge} from './ridge.js'
import {journey} from './game.js'

import {insignia} from './art.js'
import {glyph} from './hud.js'
export const pets=[
 ['Pip','Woodland fox',8],
 ['Fern','Moss sprite',18],
 ['Nori','Moon cat',32],
 ['Sol','Sun dragon',55]
]
export const sprite=insignia
export const owned=(data,i)=>data.spent.some(r=>r.pet===i)
export function shop(data,coins){
 return '<h2>Trail companions</h2><p>Unlock a companion once and bring it along on every lap.</p>'+pets.map(([name,kind,cost],i)=>{
 const have=owned(data,i),active=data.pet===i
 return `<div class="row">${sprite(i)}<div class="name">${name}<small>${kind} · ${have?'Unlocked':cost+' coins'}</small></div><button class="primary" data-do="pet" data-i="${i}" ${!have&&coins<cost?'disabled':''}>${active?'Unequip':have?'Equip':coins>=cost?'Unlock':(cost-coins)+' more'}</button></div>`
 }).join('')
}
export function trail(data,compact=false,controls=""){
 const {laps,position,steps,today,days,bonus}=journey(data)
 const remaining=3-position%3
 const next=position>=9?10:2
 const hint=remaining+' step'+(remaining===1?'':'s')+' to +'+next+' coins'
 const img=glyph
 const title=['Sunset Ridge','Moonlit Pass','Dawn Valley'][laps%3]
 if(compact)return `<a href="#trail" class="trailLink">${img('gift')}<div>${title} · ${position}/12<small>${hint}</small></div><b>View trail ›</b></a>`
 const tiles=[1,2,3,4,8,12,16,15,14,13,9,5]
 const goal=(name,count,n,coins)=>`<div class="row"><div class="name">${name}<small>${Math.min(n,count)} of ${n} · ${count>=n?'Bonus earned':'In progress'}</small></div><b>+${coins} coins</b></div>`
 return `<div class="run">
 <div class="heading"><div><small>Lap ${String(laps+1).padStart(2,'0')}</small><h1>${title}</h1></div><div class="distance"><b>${position} / 12</b><small>steps</small></div></div>
 <div class="tabletop" role="img" aria-label="Trail at step ${position} of 12. ${hint}. Drag sideways to rotate the 3D view.">${ridge(laps)}
 <div class="payout"></div>
 <div class="board theme${laps%3}">${tiles.map((slot,i)=>`<div class="tile ${i===position?'here':i<position?'passed':''}" style="grid-area:${1+Math.floor((slot-1)/4)}/${1+(slot-1)%4}" aria-label="Step ${i}${i===position?', you are here':''}">${i===position?(sprite(data.pet)||img('blade')):i%3===0?img(i?'coin':'gift'):i<position?'✓':i}<small>${i===position?'You':i%3===0?i?'+2':'+10':''}</small></div>`).join('')}
 <div class="middle"><strong>${position}/12</strong>${hint}</div></div>
 </div><div class="trailGoal">${img('coin')}${hint}${position>=9?' and a chest':''}</div>
 </div><div class="console">${controls}<h2>How to play</h2><p>Each quest earns one step and a roll for 1–6 extra steps. Collect 2 coins per checkpoint and 10 coins plus a chest per lap. <span class="orbitHint">Drag the board sideways to look around.</span></p>

 <h2>Bonus goals</h2>${goal('Finish 3 quests today',today,3,3)}${goal('Finish quests on 4 days this week',days,4,8)}
 <p>${steps} total steps · ${bonus} bonus coins earned</p></div>`
}
