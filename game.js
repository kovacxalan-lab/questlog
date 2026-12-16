export function date(offset=0){
 const d=new Date();d.setDate(d.getDate()+offset);return d
}
export const day=(offset=0)=>date(offset).toLocaleDateString('sv-SE')
const ordinal=d=>Math.floor(Date.parse(d+'T00:00:00Z')/86400000)
export const initial={
 quests:[
 ['Review 30 flashcards','Study',30],
 ['Go for a 20-minute walk','Health',20],
 ['Complete a deep work session','Work',50],
 ['Read 10 pages','Personal',20],
 ['Plan tomorrow’s priorities','Work',10]
 ].map(([name,type,xp],id)=>({name,type,xp,id,daily:true})),
 rewards:[],log:{},spent:[],carry:0
}

// Freeze bonuses from pre-island saves once. Future entries never use these rules.
function oldBonus(d){
 const weeks={},months={}
 let n=0,value=4*(d.chests||0)
 for(const [stamp,list] of Object.entries(d.log)){
  if(!list.length)continue
  n+=list.length
  value+=(list.length>=3?3:0)+(list.some(q=>q.target===q.id)?2:0)
  const k=Math.floor((ordinal(stamp)+3)/7),month=stamp.slice(0,7)
  months[month]=(months[month]||0)+list.length
  const w=weeks[k]??=[0,0,0]
  w[0]+=list.length;w[1]+=list.reduce((a,b)=>a+b.xp,0);w[2]++
 }
 for(const [k,w] of Object.entries(weeks)){
  if(w[2]>=4)value+=8
  if(w[k%3]>=[12,300,5][k%3])value+=12
 }
 for(const m of Object.values(months))value+=[5,15,30,50,80].filter(t=>t<=m).length*5
 const steps=n+(d.rolls||[]).reduce((a,b)=>a+b,0)
 const sessions=d.sessions||[]
 return value+Math.floor(steps/12)*16+Math.floor(steps%12/3)*2+Math.floor(sessions.reduce((a,b)=>a+b.minutes+(b.power||0),0)/60)*12+sessions.reduce((a,b)=>a+b.minutes/5*b.combo,0)
}
export function upgrade(d){
 if(d.carry==null)d.carry=oldBonus(d)
 d.sessions??=[];d.skip??={};d.challenges??={};d.journal??={};d.lighting??=d.night?"manual":"auto";d.claims??={};d.units??={};d.found??={};d.wear??={};d.lands??=0
 return d
}
export function stats(d){
 const all=Object.values(d.log).flat()
 const habitXP=all.reduce((a,q)=>a+q.xp,0)
 const minutes=d.sessions.reduce((a,t)=>a+t.minutes,0)
 const xp=habitXP+d.sessions.reduce((a,t)=>a+(t.xp||0),0)
 const coins=Object.values(d.claims||{}).reduce((a,b)=>a+b,0)+d.carry+habitXP/10+d.sessions.reduce((a,t)=>a+(t.pay||0),0)+Object.keys(d.challenges).length*5-d.spent.reduce((a,s)=>a+s.cost,0)
 let streak=0
 for(let i=d.log[day()]?.length?0:-1;d.log[day(i)]?.length;i--)streak++
 return {xp,minutes,level:1+Math.floor(xp/200),count:all.length,coins,streak}
}
export const done=(d,q,stamp=day())=>d.log[stamp]?.some(a=>a.id===q.id)||false
export function due(q,stamp){
 if(q.archived&&(!q.ended||stamp>=q.ended))return false
 if(!q.daily)return q.day===stamp
 if(q.day&&stamp<q.day)return false
 if(q.days?.length)return q.days.includes(new Date(stamp+'T12:00:00').getDay())
 return !q.interval||!q.day||(ordinal(stamp)-ordinal(q.day))%q.interval===0
}
export function check(d,q,stamp=day()){
 const list=d.log[stamp]??=[]
 const index=list.findIndex(a=>a.id===q.id)
 if(index>=0){
  if(stats(d).coins<list[index].xp/10)return false
  list.splice(index,1)
 }else{
  if(!due(q,stamp))return false
  list.push({id:q.id,name:q.name,xp:q.xp,daily:q.daily,buddy:q.buddy??11,routine:q.routine||'all'})
  d.skip[stamp]=(d.skip[stamp]||[]).filter(id=>id!==q.id)
 }
 return true
}
export const challenges=[
 ['Clear your head','Take a ten-minute walk without your phone.'],
 ['Make a little space','Clear one surface before you stop for the day.'],
 ['Read a little','Read five pages of a book you’ve been putting off.'],
 ['Recharge','Have a glass of water and stretch for two minutes.'],
 ['Get a head start','Write down the first three things you’ll do tomorrow.'],
 ['Reconnect','Send a thoughtful note to someone you miss.'],
 ['Go offline','Spend fifteen minutes away from screens.']
]
export const challenge=d=>d.challenges[day()]??d.picks?.[day()]??ordinal(day())%challenges.length
export function finishFocus(d,now=Date.now()){
 const t=d.timer
 if(!t||t.remaining!=null||now<t.end)return false
 d.sessions.push({minutes:t.minutes,note:t.note||'',day:day(),xp:t.minutes,pay:Math.max(1,Math.floor(t.minutes/5))})
 delete d.timer
 return true
}

// Rewards have stable calendar keys so a reload or repeated tap cannot pay twice.
export const weekStart=(stamp=day())=>new Date((ordinal(stamp)-(ordinal(stamp)+3)%7)*86400000).toISOString().slice(0,10)
export const weekCount=(d,q,s=day())=>Object.keys(d.log).filter(k=>k>=weekStart(s)&&k<=s&&done(d,q,k)).length
export function amount(d,q,s=day()){
 return done(d,q,s)?q.goal||1:d.units[s]?.[q.id]||0
}
export function advance(d,q,delta){
 const s=day(),units=d.units[s]??={},goal=q.goal||1
 if(q.archived||(!done(d,q,s)&&!due(q,s)))return false
 const next=Math.max(0,Math.min(goal,amount(d,q)+delta))
 if(done(d,q)!==(next===goal)&&!check(d,q))return false
 units[q.id]=next===goal?0:next
 return true
}
export function streakFor(d,q){
 let n=0
 if(q.weekly){
  for(let i=0;i<520;i++){
   const stamp=i===0?day():new Date((ordinal(weekStart())-1-7*(i-1))*86400000).toISOString().slice(0,10)
   if(weekCount(d,q,stamp)>=q.weekly)n++
   else if(i)break
  }
 }else{
  for(let i=0;i<=3650;i++){
   const stamp=day(-i)
   if(q.day&&stamp<q.day)break
   if(!done(d,q,stamp)&&!due(q,stamp))continue
   if(done(d,q,stamp))n++
   else if(i)break
  }
 }
 return n
}
export const companions=[
 [11,'Common','Mango','Loves a warm fire and a quiet book.','Check in once',1,'checks'],
 [12,'Common','Puffin','Collects shiny things along the shore.','Finish two activities',2,'checks'],
 [13,'Rare','Turtle','Knows the best spots to slow down.','Focus for 15 minutes',15,'minutes'],
 [14,'Rare','Pip','A curious fox who loves mornings.','Log a morning routine',1,'morning'],
 [15,'Epic','Bramble','A sleepy bear with a green thumb.','Complete three activities',3,'checks'],
 [16,'Legendary','Luna','A moon rabbit who visits after sunset.','Log an evening routine',1,'evening']
]
export function unlocks(d){
 const w=stats(d)
 return [[12,w.count,3,'check-ins',231,481],[13,w.minutes,25,'focus minutes',547,528],
 ...[14,15,16].map((id,i)=>[id,d.found[id]?1:w.count,[7,20,45][i]*(d.found[id]?0:1)+(d.found[id]?1:0),'check-ins',[571,209,408][i],[422,385,549][i]])]
}
export const present=(d,id)=>id===11||unlocks(d).some(([k,n,t])=>k===id&&n>=t)
export function discover(d,q,random=Math.random){
 const key='seen:'+day()+':'+q.id
 if(!q.daily||key in d.claims)return
 d.claims[key]=0
 const r=random(),id=r<.012?16:r<.055?15:r<.18?14:0
 if(id&&!present(d,id)){d.found[id]=day();return companions[id-11][2]}
}
export function claim(d,key,pay){
 if(key in d.claims)return false
 d.claims[key]=pay
 return true
}
export const season=()=>Math.floor((new Date().getMonth()+1)%12/3)
export const seasons=['Lantern tides','Blossom bay','Sun festival','Harvest moon']
export const market=()=>Math.floor(ordinal(weekStart())/7)
export const challengeDays=(d,start)=>Object.keys(d.log).filter(k=>k>=start&&k<=day()&&d.log[k].some(q=>q.daily)).length
export function events(d){
 const s=day(),month=s.slice(0,7),log=d.log[s]||[]
 const visitor=companions[3+ordinal(s)%3]
 const rows=[
 ['gift:'+s,'Daily gift',1,1,3,'A little something for showing up.'],
 ['shore:'+s,'Washed ashore',log.length,1,2,'Check in, then open the bottle on the beach.'],
 ['guest:'+s,visitor[2]+'’s visit',d.sessions.filter(t=>t.day===s).length,1,4,'Finish a focus session today.'],
 ['season:'+month,seasons[season()],challengeDays(d,month+'-01'),7,18,'Check in on seven days this month.'],
 ['week:'+weekStart(),'Seven-day challenge',challengeDays(d,weekStart()),4,10,'Check in on four days this week.']
 ]
 for(const [id,,name,,mission,n,kind] of companions){
  if(!present(d,id))continue
  const value=kind==='checks'?log.length:kind==='minutes'?d.sessions.filter(t=>t.day===s).reduce((a,t)=>a+t.minutes,0):log.filter(t=>(t.routine??d.quests.find(q=>q.id===t.id)?.routine)===kind).length
  rows.push(['friend:'+id+':'+s,(d.names?.[id]||name)+'’s request',value,n,2,mission+' today.'])
 }
 if(d.plan)rows.push(['plan:'+d.plan.id,d.plan.name,challengeDays(d,d.plan.start),d.plan.days,12,'Complete a habit on this many separate days.'])
 return rows
}
export function claimEvent(d,i){
 const row=events(d)[i]
 return row&&row[2]>=row[3]&&claim(d,row[0],row[4])?row[4]:0
}
export const residentXP=(d,id)=>id===11?stats(d).xp:Object.values(d.log).flat().filter(q=>q.buddy===id).reduce((a,q)=>a+q.xp,0)
export const bonds=(d,id)=>Object.values(d.log).filter(list=>list.some(q=>(q.buddy??11)===id)&&list.some(q=>(q.buddy??11)!==id)).length
