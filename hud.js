import {rankFor,levelFor,xpPerLevel,emblem,two} from './ranks.js'
import {Flame,Gift,BookOpen,HeartPulse,BriefcaseBusiness,Leaf,ArrowUpRight,ScanLine,Focus,Map,Layers,Play,Dices,Target} from 'lucide'
import {mission,world,canOpen,bosses} from './world.js'
import {day,journey} from './game.js'
import {horizon,terrain} from './horizon.js'
import {insignia,enemy,item} from './art.js'
const icons={fire:Flame,gift:Gift,Study:BookOpen,Health:HeartPulse,Work:BriefcaseBusiness,Personal:Leaf,arrow:ArrowUpRight,focus:Focus,map:Map,play:Play,roll:Dices,target:Target,blade:ScanLine,}
export function glyph(n){
 if(n==='coin')return '<svg class="glyph coin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 1 22 6.5v11L12 23 2 17.5v-11Z"/><path d="m14 7-4 10" stroke-width="4"/></svg>'
 const shapes=(icons[n]||Layers).map(([type,props])=>'<'+type+' '+Object.entries(props).map(([key,v])=>key+'="'+v+'"').join(' ')+'/>').join('')
 return '<svg class="glyph '+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes+'</svg>'
}
export function headerArt(data,xp){
 const wearing=Object.values(data.outfit||{}).filter(x=>x!=null)
 const rank=rankFor(xp), level=levelFor(xp)
 return `<div class="sky" aria-hidden="true"></div>
 <a href="#ranks" class="player" aria-label="View ranks, ${rank.name}, level ${level}, ${xp%xpPerLevel} of ${xpPerLevel} XP">
   <div class="identity">${emblem(rank)}
    <div><div class="level">Level ${two(level)}</div>
     <strong class="${rank.name.length>=9?'longRank':''}">${rank.name}</strong></div>
   </div>
   <div class="bar"><div style="width:${100*(xp%xpPerLevel)/xpPerLevel}%"></div></div>
   <div class="xp"><b>${xp%xpPerLevel} <span>/ ${xpPerLevel} XP</span></b><span>View ranks ${glyph('arrow')}</span></div>
 </a>
 ${wearing.length||data.pet!=null?`<a class="activeKit avatarKit" href="#album" aria-label="Equipped items">${insignia(data.pet)}${wearing.map(item).join('')}</a>`:''}`
}
export function scenery(){
 document.documentElement.style.setProperty('--scene','url("'+horizon+'")')
}
export function bonusId(data){
 const today=day(),log=data.log[today]||[]
 return log.find(q=>q.target!==undefined)?.target??mission(today,data.quests)?.id
}
export function rail(data){
 const j=journey(data),w=world(data,day()),n=canOpen(data,j.laps,day())

 const title=['Sunset Ridge','Moonlit Pass','Dawn Valley'][j.laps%3]
 return `<div class="rail">
 <a href="#trail" class="track">
 <div class="railhead">${glyph('map')} Trail <span>Lap ${String(j.laps+1).padStart(2,'0')}</span>${glyph('arrow')}</div>
 <div class="trackArt">${terrain(Math.floor(j.position/2))}<h2>${title}</h2></div>
 <div class="trackfoot"><span>${j.position} / 12 steps</span><b>${n?n+(n===1?' chest':' chests'):w.rolls+' '+(w.rolls===1?'roll':'rolls')} ${glyph(n?'gift':'roll')}</b></div></a>
 <a href="#focus" class="focusPanel"><div class="railhead">${glyph('focus')}Focus battle ${glyph('arrow')}</div>
 <div class="foe">${enemy(w.kills%3)}<div><h2>${bosses[w.kills%3]}</h2><small>${60-w.damage%60} / 60 HP</small></div></div>
 <span class="focusLink">${glyph('play')}${data.timer?'Resume session':'Start focus'}</span></a>
 </div>`
}
