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
