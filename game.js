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
 return {xp,streak,coins:xp/10-data.spent.reduce((s,r)=>s+r.cost,0),level:1+Math.floor(xp/200)}
}
