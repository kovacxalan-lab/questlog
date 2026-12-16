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
import {stats,day,upgrade,done,check,due,finishFocus} from './game.js'
const fresh=()=>upgrade(structuredClone(initial))
test('old balance converted exactly once including unspent bonuses',()=>{
 const d=fresh();delete d.carry
 d.log['2026-03-16']=d.quests.slice(0,3)
 d.rolls=[6,4];d.chests=1
 d.sessions=[{minutes:25,combo:2,power:0}]
 d.spent=[{cost:4}]
 // Ten earned, three daily, sixteen for the lap, four chest, ten focus, four spent.
 assert.equal(stats(upgrade(d)).coins,39)
 const carry=d.carry
 check(d,d.quests[0],'2026-03-17')
 assert.equal(stats(upgrade(d)).coins,42)
 assert.equal(d.carry,carry)
})
test('repeat rules, skipping, reversible check-ins and spending',()=>{
 const d=fresh(),q=d.quests[0]
 q.days=[1,3]
 assert(due(q,'2026-03-16'))
 assert(!due(q,'2026-03-17'))
 d.skip['2026-03-16']=[q.id]
 assert(check(d,q,'2026-03-16'))
 assert.deepEqual(d.skip['2026-03-16'],[])
 assert(done(d,q,'2026-03-16'))
 d.spent.push({cost:3})
 assert(!check(d,q,'2026-03-16'))
 d.spent=[]
 assert(check(d,q,'2026-03-16'))
 assert.equal(stats(d).coins,0)
})
test('focus XP, daily bonus and pause survive reload without duplicate payments',()=>{
 const d=fresh()
 d.timer={minutes:25,note:'Read',end:500,remaining:50}
 assert(!finishFocus(d,600))
 delete d.timer.remaining
 assert(finishFocus(d,600))
 assert(!finishFocus(d,650))
 d.challenges[day()]=0
 const copy=upgrade(JSON.parse(JSON.stringify(d)))
 assert.equal(stats(copy).coins,10)
 assert.equal(stats(copy).xp,25)
 assert.equal(copy.sessions[0].note,'Read')
})

import {advance,amount,weekCount,streakFor,discover,claimEvent} from './game.js'
test('daily gifts survive sync and cannot be claimed twice',()=>{
 const d=upgrade(structuredClone(initial))
 const balance=stats(d).coins
 assert.equal(claimEvent(d,0),3)
 const copy=upgrade(JSON.parse(JSON.stringify(d)))
 assert.equal(claimEvent(copy,0),0)
 assert.equal(claimEvent(copy,1),0)
 assert.equal(stats(copy).coins,balance+3)
})
test('partial progress, weekly target, undo and discovery use the same check-in',()=>{
 const d=upgrade(structuredClone(initial)),q=d.quests[0]
 Object.assign(q,{goal:2,weekly:1})
 advance(d,q,1)
 assert.equal(amount(d,q),1)
 assert.equal(stats(d).count,0)
 advance(d,q,1)
 assert.equal(weekCount(d,q),1)
 assert.equal(streakFor(d,q),1)
 assert.equal(discover(d,q,()=>0),'Luna')
 assert.equal(d.found[16],day())
 advance(d,q,-1)
 assert.equal(amount(d,q),1)
 assert.equal(stats(d).coins,0)
 advance(d,q,1)
 assert.equal(discover(d,q,()=>.1),undefined)
 assert.equal(stats(d).count,1)
})

import {events,bonds} from './game.js'
test('a later routine change does not rewrite a completed request',()=>{
 const d=fresh(),q=d.quests[0]
 d.found[14]=day()
 q.routine='morning'
 check(d,q)
 q.routine='evening'
 const i=events(d).findIndex(([key])=>key.startsWith('friend:14:'))
 assert.equal(claimEvent(d,i),2)
 assert.equal(claimEvent(d,i),0)
})
test('rescheduling a completed habit still permits undo, without making it due again',()=>{
 const d=fresh(),q=d.quests[0]
 advance(d,q,1)
 q.days=[(new Date().getDay()+1)%7]
 assert(advance(d,q,-1))
 assert(!advance(d,q,1))
 assert.equal(stats(d).count,0)
})
test('a shared day is counted once for each friend including older saves',()=>{
 const d=fresh()
 d.log[day()]=[{id:1,xp:10},{id:2,xp:10,buddy:12},{id:3,xp:10,buddy:12}]
 assert.equal(bonds(d,11),1)
 assert.equal(bonds(d,12),1)
 assert.equal(bonds(d,13),0)
})
test('ending a habit retains previous scheduled dates',()=>{
 const q={daily:true,archived:true,ended:'2026-03-17'}
 assert(due(q,'2026-03-16'))
 assert(!due(q,'2026-03-17'))
})
