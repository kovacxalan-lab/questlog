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
 d.sessions??=[];d.skip??={};d.challenges??={};d.journal??={}
 return d
}
export function stats(d){
 const all=Object.values(d.log).flat()
 const habitXP=all.reduce((a,q)=>a+q.xp,0)
 const minutes=d.sessions.reduce((a,t)=>a+t.minutes,0)
 const xp=habitXP+d.sessions.reduce((a,t)=>a+(t.xp||0),0)
 const coins=d.carry+habitXP/10+d.sessions.reduce((a,t)=>a+(t.pay||0),0)+Object.keys(d.challenges).length*5-d.spent.reduce((a,s)=>a+s.cost,0)
 let streak=0
 for(let i=d.log[day()]?.length?0:-1;d.log[day(i)]?.length;i--)streak++
 return {xp,minutes,level:1+Math.floor(xp/200),count:all.length,coins,streak}
}
export const done=(d,q,stamp=day())=>d.log[stamp]?.some(a=>a.id===q.id)||false
export function due(q,stamp){
 if(q.archived)return false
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
  list.push({id:q.id,name:q.name,xp:q.xp,daily:q.daily,buddy:q.buddy??11})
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
