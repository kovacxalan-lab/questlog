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
 assert.equal(stats(data).coins,42)
 list.push(q)
 assert.equal(stats(data).coins,55)
 assert.equal(journey(data).laps,1)
 assert.match(trail(data),/Moonlit Pass/)
 data.spent.push({pet:0,cost:8})
 assert.equal(owned(data,0),true)
 assert.match(shop(data,47),/Equip/)
 assert.equal(stats(data).coins,47)
 const week={...initial,log:Object.fromEntries([1,2,3,4].map(n=>['2026-06-0'+n,[q]]))}
 assert.equal(journey(week).bonus,10)
})
