// Access is gated by Sites. Keep this single-player deployment owner-only.
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}})
export async function progress(request,db){
 if(request.method==='GET'){
  const row=await db.prepare('SELECT revision, payload FROM progress WHERE id=1').first()
  return json(row?{revision:row.revision,data:JSON.parse(row.payload)}:{revision:0,data:null})
 }
 if(request.method!=='PUT'||request.headers.get('X-Questlog')!=='1'||request.headers.get('Origin')!==new URL(request.url).origin)return json({},403)
 const body=await request.text()
 if(body.length>1000000)return json({},413)
 const {revision,data}=JSON.parse(body)
 if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(data?.quests)||!Array.isArray(data.rewards)||!Array.isArray(data.spent)||!data.log)return json({},400)
 const value=JSON.stringify(data)
 const result=await (revision===0?
 db.prepare('INSERT OR IGNORE INTO progress VALUES (1,1,?)').bind(value):
 db.prepare('UPDATE progress SET revision=revision+1,payload=? WHERE id=1 AND revision=?').bind(value,revision)).run()
 return result.meta.changes?json({revision:revision+1}):json({},409)
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname
 if(path==='/api/progress')return progress(request,env.DB)
 const asset=assets[path==='/'?'/index.html':path]
 if(!Array.isArray(asset))return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':asset[0],'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-cache'}})
}}
