import {journey} from './game.js'

export const pets=[
 ['Pip','Woodland fox',8,'k.........k/kok.....kok/kook...kook/koookkkoook/koooooooook/koKoooooKok/kwwwwkwwwwk/.kwwwwwwwk./..kkwwwkk../..kokwkok../..kkk.kkk..'],
 ['Fern','Moss sprite',18,'.....ggg.../....gtg..../.....k...../..kkkkkkk../.kgtttttgk./kgtttttttgk/ktKtttttKtk/kttrtttrttk/kggtttttggk/.kkgggggkk./...kk.kk...'],
 ['Nori','Moon cat',32,'.kk.....kk./.klk...klk./.kllkkkllk./.kpppppppk./kppppyypppk/kpKpppppKpk/kppprrrpppk/.kppwwwppk./..kpwwwpk.k/..kpwwwpkkp/..kkk.kkk..'],
 ['Sol','Sun dragon',55,'..y.....y../..oy...yo../..kkkkkkk../.koyyyyook./.kyKyyyKyk./.kyyroorryk/k.koyyyok.k/kokoyyyokok/kykkwwwkkyk/.kkowwwokk./..kkk.kkk..']
]
const ink={k:'#251942',K:'#251942',o:'#ff984a',y:'#ffdc62',p:'#8254dc',l:'#bd95ff',g:'#36af7d',t:'#83e7a9',r:'#f14860',w:'#fff4dc'}
export function sprite(index){
 const pet=pets[index]
 if(!pet)return ''
 return `<svg class="pet" role="img" aria-label="${pet[0]}" viewBox="0 0 11 11" shape-rendering="crispEdges">${pet[3].split('/').map((line,y)=>[...line].map((c,x)=>ink[c]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${ink[c]}"/>`:'').join('')).join('')}</svg>`
}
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
 const img=name=>`<img alt="" src="/${name}.png">`
 const title=['Sunset Ridge','Moonlit Pass','Dawn Valley'][laps%3]
 if(compact)return `<a href="#trail" class="trailLink">${img('gift')}<div>${title} · ${position}/12<small>${hint}</small></div><b>View trail ›</b></a>`
 const tiles=[1,2,3,4,8,12,16,15,14,13,9,5]
 const goal=(name,count,n,coins)=>`<div class="row"><div class="name">${name}<small>${Math.min(n,count)} of ${n} · ${count>=n?'Bonus earned':'In progress'}</small></div><b>+${coins} coins</b></div>`
 return `<div class="heading"><div><h1>${title}</h1><small>Lap ${laps+1} · ${steps} total steps · ${bonus} bonus coins earned</small></div></div>
 <div class="board theme${laps%3}">${tiles.map((slot,i)=>`<div class="tile ${i===position?'here':i<position?'passed':''}" style="grid-area:${1+Math.floor((slot-1)/4)}/${1+(slot-1)%4}" aria-label="Step ${i}${i===position?', you are here':''}">${i===position?(sprite(data.pet)||img('blade')):i%3===0?img(i?'coin':'gift'):i<position?'✓':i}<small>${i===position?'You':i%3===0?i?'+2':'+10':''}</small></div>`).join('')}
 <div class="middle"><strong>${position}/12</strong>${hint}</div></div>
 ${controls}<p>Each quest moves you one space and earns a roll. Roll for 1–6 extra spaces with equal odds. Cross checkpoints to collect bonuses. Earn 2 coins at each coin tile and 10 and a chest per lap. Your position carries over each day.</p>
 <a href="#quests" class="primary">Go to quests</a>
 <h2>Bonus goals</h2>${goal('Finish 3 quests today',today,3,3)}${goal('Finish quests on 4 days this week',days,4,8)}
 <p>Bonuses pay automatically. A new week starts Monday.</p>`
}
