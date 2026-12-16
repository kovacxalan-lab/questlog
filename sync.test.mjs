import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {progress} from './worker.js'
import {initial} from './game.js'
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync('drizzle/0000_progress.sql','utf8'))
const DB={prepare(query){
 const stmt=sql.prepare(query)
 return {first:()=>stmt.get(),bind:(...args)=>({run:()=>({meta:stmt.run(...args)})})}
}}
const url='https://example.org/api/progress'
const get=async()=> (await progress(new Request(url),DB)).json()
const put=(revision,data,Origin='https://example.org')=>progress(new Request(url,{method:'PUT',headers:{Origin,'X-Questlog':'1'},body:JSON.stringify({revision,data})}),DB)
test('two devices, conflict, reload and origin checks',async()=>{
 assert.equal((await get()).revision,0)
 assert.equal((await put(0,initial,'https://other.example')).status,403)
 assert.equal((await put(0,initial)).status,200)
 assert.equal((await put(0,initial)).status,409)
 const second=await get()
 second.data.quests.pop()
 assert.equal((await put(1,second.data)).status,200)
 assert.equal((await put(1,initial)).status,409)
 assert.deepEqual(await get(),{revision:2,data:second.data})
})
import {stats,day,journey} from './game.js'
import {shop,trail,owned} from './adventure.js'
test('legacy saves, bonuses, undo, laps and companions',()=>{
 const data=structuredClone(initial)
 const q=data.quests[0]
 const list=data.log[day()]=[q,q,q]
 assert.equal(stats(data).coins,14)
 list.pop()
 assert.equal(stats(data).coins,6)
 list.push(...Array(9).fill(q))
 assert.equal(stats(data).coins-world(data,day()).extras,42)
 list.push(q)
 assert.equal(stats(data).coins-world(data,day()).extras,55)
 assert.equal(journey(data).laps,1)
 assert.match(trail(data),/Moonlit Pass/)
 data.spent.push({pet:0,cost:8})
 assert.equal(owned(data,0),true)
 assert.match(shop(data,47),/Equip/)
 assert.equal(stats(data).coins-world(data,day()).extras,47)
 const week={...initial,log:Object.fromEntries([1,2,3,4].map(n=>['2026-06-0'+n,[q]]))}
 assert.equal(journey(week).bonus,10)
})
import {world,roll,mission,completion,finishFocus,canOpen,built,week} from './world.js'
import {dice,page,daily} from './screens.js'
test('quest rolls, spending, chest unlocks and old saves',()=>{
 const data=structuredClone(initial),stamp=day()
 const target=mission(stamp,data.quests)
 assert.equal(roll(data,stamp),0)
 data.log[stamp]=[completion(data,target,stamp)]
 assert.equal(world(data,stamp).extras,2)
 assert.equal(roll(data,stamp,()=>0),1)
 assert.equal(roll(data,stamp),0)
 for(const q of data.quests)if(q!==target)data.log[stamp].push(completion(data,q,stamp))
 assert.equal(roll(data,stamp,()=>0.999),6)
 assert.equal(journey(data).steps,12)
 assert.equal(world(data,stamp).seasonWins,1)
 assert.equal(canOpen(data,1,stamp),2)
 data.chests=1
 data.spent.push({building:0,cost:6})
 assert.equal(built(data,0),1)
 assert.match(page(data,'Album'),/data-do="equip"/)
 assert.match(page(data,'Village'),/stage1/)
 assert.match(page(data,'Season'),/Tier 5/)
 assert.match(page(data,'Village'),/#focus/)
 assert.match(trail(data,false,dice(data)),/Roll die/)
 assert.match(daily(data,s=>s),/Earned/)
})
test('focus timer, combo cap, boss overkill and reset',()=>{
 const data=structuredClone(initial)
 for(const minutes of [25,25,15,5]){
  data.timer={minutes,end:100}
  assert.equal(finishFocus(data,'2026-03-01',99),false)
  assert.equal(finishFocus(data,'2026-03-01',100),true)
  assert.equal(finishFocus(data,'2026-03-01',101),false)
 }
 const w=world(data,'2026-03-02')
 assert.equal(w.minutes,70)
 assert.equal(w.kills,1)
 assert.equal(w.extras,39)
 assert.equal(w.nextCombo,1)
 assert.deepEqual(data.sessions.map(s=>s.combo),[1,2,3,3])
})
test('Monday event turnover and monthly pass rewards persist',()=>{
 const data=structuredClone(initial)
 assert.equal(week('2026-03-01')+1,week('2026-03-02'))
 for(let n=1;n<=28;n++)data.log['2026-02-'+String(n).padStart(2,'0')]=data.quests
 const w=world(data,'2026-03-02')
 assert.equal(w.month,0)
 assert.equal(w.seasonWins,5)
 assert.equal(w.amount,0)
 assert(w.wins>=3)
 assert.equal(w.extras,w.wins*12+25)
})
test('training affects future sessions only and spending survives reload',()=>{
 const data=structuredClone(initial); data.log[day()]=[data.quests[2],data.quests[0]]
 data.timer={minutes:5,end:0}
 finishFocus(data,day())
 data.spent.push({training:true,cost:6})
 data.timer={minutes:5,end:0}
 finishFocus(data,day())
 const restored=JSON.parse(JSON.stringify(data))
 assert.equal(world(restored,day()).damage,11)
 assert.equal(stats(restored).coins,5)
})
import {ranks,levelFor,rankFor,rankOverview,emblem} from './ranks.js'
test('rank thresholds, distinct emblems, locked previews and levels beyond Legend',()=>{
 assert.deepEqual(ranks.map(r=>r.xp),[0,200,400,600,800,1000])
 assert.equal(new Set(ranks.map(emblem)).size,6)
 for(const [index,rank] of ranks.entries()){
  assert.equal(rankFor(rank.xp),rank)
  assert.equal(levelFor(rank.xp),index+1)
  if(index)assert.equal(rankFor(rank.xp-1),ranks[index-1])
 }
 assert.equal(rankFor(2450).name,'Legend')
 assert.equal(levelFor(2450),13)
 assert.match(rankOverview(175,5,'Progress'),/825 XP to unlock/)
 assert.match(rankOverview(2450,undefined,'Quests'),/Legend is the highest rank/)
})

import {map,starter} from './cove.js'
test('paused focus cannot collect early and keeps its intention',()=>{
 const data={...structuredClone(initial),timer:{minutes:25,note:'Read',end:500,remaining:400}}
 assert.equal(finishFocus(data,day(),900),false)
 delete data.timer.remaining
 assert.equal(finishFocus(data,day(),900),true)
 assert.equal(data.sessions[0].note,'Read')
})
test('island storage and directional placement survive serialization',()=>{
 const items=starter()
 items[0][5]=true
 items[1][4]=true
 const html=map(JSON.parse(JSON.stringify(items)),true)
 assert.doesNotMatch(html,/Move Coconut palm/)
 assert.match(html,/Move Canvas tent/)
 assert.match(html,/scale\(-0.86 0.86\)/)
})
