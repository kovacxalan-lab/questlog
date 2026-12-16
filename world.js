export const buildings=['Cottage','Observatory','Windmill']
export const tiers=[6,15,30]
export const gear=['Amber crown','River cape','Star staff','Ruby crown','Moss cape','Sun staff']
export const relics=['Sunstone','Spring leaf','Moon pearl','Flame heart','Sky crystal','Star compass']
export const bosses=['Bramble','Cinder','Nimbus']
export const season=[5,15,30,50,80]
export const events=['Lantern walk','Sky festival','Harvest fair']
const ordinal=s=>Date.parse(s+'T00:00:00Z')/86400000
export const week=s=>Math.floor((ordinal(s)+3)/7)
export function mission(stamp,quests){
 const active=quests.filter(q=>q.daily||q.day===stamp)
 if(!active.length)return null
 return active[ordinal(stamp)%active.length]
}
export function completion(data,q,stamp){
 const target=(data.log[stamp]||[]).find(x=>x.target!==undefined)?.target??mission(stamp,data.quests)?.id
 return {...q,target}
}
export const training=data=>data.spent.filter(x=>x.training).length
export const built=(data,i)=>data.spent.filter(x=>x.building===i).length
export function world(data,stamp){
 const rolls=data.rolls||[],sessions=data.sessions||[]
 const weeks={},months={}
 let count=0,daily=0
 for(const [d,qs] of Object.entries(data.log)){
  count+=qs.length
  if(qs.some(q=>q.target===q.id)) daily++
  const w=week(d),m=d.slice(0,7)
  const record=weeks[w]??={quests:0,xp:0,days:0}
  record.quests+=qs.length
  record.xp+=qs.reduce((s,q)=>s+q.xp,0)
  record.days+=Number(qs.length>0)
  months[m]=(months[m]||0)+qs.length
 }
 const w=week(stamp),theme=w%3
 const eventGoal=i=>[12,300,5][i%3]
 const amount=(i,r)=>[r?.quests,r?.xp,r?.days][i%3]||0
 const wins=Object.entries(weeks).filter(([i,r])=>amount(i,r)>=eventGoal(i)).length
 const seasonWins=Object.values(months).reduce((s,n)=>s+season.filter(t=>n>=t).length,0)
 const minutes=sessions.reduce((s,x)=>s+x.minutes,0)
 const damage=minutes+sessions.reduce((s,x)=>s+(x.power||0),0)
 const kills=Math.floor(damage/60)
 const focusCoins=sessions.reduce((s,x)=>s+x.minutes/5*x.combo,0)+kills*12
 const chests=(data.chests||0)
 const extras=daily*2+wins*12+seasonWins*5+focusCoins+chests*4
 const nextCombo=sessions.at(-1)?.day===stamp?Math.min(3,sessions.at(-1).combo+1):1
 return {count,rolls:count-rolls.length,distance:rolls.reduce((s,n)=>s+n,0),extras,minutes,damage,kills,nextCombo,
 theme,goal:eventGoal(w),amount:amount(w,weeks[w]),month:months[stamp.slice(0,7)]||0,
 chests,unlocked:Math.min(gear.length+relics.length,chests),wins,seasonWins}
}
export function finishFocus(data,stamp,now=Date.now()){
 const timer=data.timer
 if(!timer||timer.remaining!=null||now<timer.end)return false
 const combo=world(data,stamp).nextCombo
 ;(data.sessions??=[]).push({day:stamp,minutes:timer.minutes,power:training(data),combo,...(timer.note?{note:timer.note}:{})})
 delete data.timer
 return true
}
export function roll(data,stamp,rng=Math.random){
 if(world(data,stamp).rolls<1)return 0
 const value=1+Math.floor(rng()*6)
 ;(data.rolls??=[]).push(value)
 return value
}
export function canOpen(data,laps,stamp){
 const {kills,wins,seasonWins,chests}=world(data,stamp)
 return laps+kills+wins+seasonWins-chests
}
