import {levelFor} from './ranks.js'
import {world} from './world.js'
export function date(offset=0){
 const d=new Date();d.setDate(d.getDate()+offset);return d
}
export const day=(offset=0)=>date(offset).toLocaleDateString('sv-SE')
export const initial={
 quests:[
 ['Review 30 flashcards','Study',30],
 ['Go for a 20-minute walk','Health',20],
 ['Complete a deep work session','Work',50],
 ['Read 10 pages','Personal',20],
 ['Plan tomorrow’s priorities','Work',10]
 ].map(([name,type,xp],id)=>({name,type,xp,id,daily:true})),
 rewards:[{name:'Take a coffee break',cost:10},{name:'Watch an episode',cost:25},{name:'Go out for dessert',cost:50}],
 log:{},spent:[]
}
export function stats(data){
 let xp=0,streak=0
 for(const q of Object.values(data.log).flat())xp+=q.xp
 for(let i=data.log[day()]?.length?0:-1;data.log[day(i)]?.length;i--)streak++
 return {xp,streak,coins:xp/10+world(data,day()).extras+journey(data).bonus-data.spent.reduce((s,r)=>s+r.cost,0),level:levelFor(xp)}
}

// Derive rewards from the completion log so a repeated tap cannot mint coins.
export function journey(data){
 const weeks={}
 let steps=(data.rolls||[]).reduce((s,n)=>s+n,0),trios=0
 const monday=stamp=>{
  const d=new Date(stamp+'T12:00:00')
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  return d.toLocaleDateString('sv-SE')
 }
 for(const [stamp,list] of Object.entries(data.log)){
  if(!list.length)continue
  steps+=list.length
  if(list.length>=3)trios++
  const week=monday(stamp)
  weeks[week]=(weeks[week]||0)+1
 }
 const laps=Math.floor(steps/12),position=steps%12
 const weekly=Object.values(weeks).filter(days=>days>=4).length
 const bonus=trios*3+weekly*8+laps*16+Math.floor(position/3)*2
 return {steps,laps,position,bonus,days:weeks[monday(day())]||0,today:data.log[day()]?.length||0}
}
