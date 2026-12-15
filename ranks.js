// Display and scoring use the same cumulative thresholds, including old saves.
export const xpPerLevel = 200
export const levelFor = xp => 1 + Math.floor(xp / xpPerLevel)
export const ranks = [
  ['Novice',      '#c1ff26', '#638a05'],
  ['Explorer',    '#3ce8d1', '#077679'],
  ['Pathfinder',  '#65baff', '#2454d7'],
  ['Ranger',      '#c49aff', '#7230cd'],
  ['Trailblazer', '#ff8050', '#cc2e0c'],
  ['Legend',      '#ffda53', '#cf7311']
].map(([name, light, shadow], i) => ({name, light, shadow, level:i+1, xp:i*xpPerLevel}))
export const rankFor = xp => ranks[Math.min(levelFor(xp), ranks.length)-1]
export const number = n => n.toLocaleString('en-US')
export const two = n => String(n).padStart(2,'0')

// Left and right facets share a silhouette, with a different cut for each tier.
const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
const mirror=shape=>shape+`<g transform="translate(128 0) scale(-1 1)">${shape}</g>`
const ink='#0b1017', dark='#212a32', silver='#939fab', platinum='#dfe6ec', white='#faffff'
function cut(d,lit,shade){
 return path(d,lit)+`<path transform="translate(128 0) scale(-1 1)" d="${d}" fill="${shade}"/>`
}
function jewel(cx,cy,w,h,top,base){
 return `<g transform="translate(${cx} ${cy}) scale(${w/10} ${h/10})">`+
  path('M0-10 10 0 0 10-10 0Z',base)+path('M0-10 10 0H-10Z',top)+
  path('M0-10V0H-10Z',white)+path('M0 10V0H-10Z',top)+'</g>'
}
export function emblem(rank){
 const {level,light:a,shadow:b}=rank
 const wings = cut('M4 35 38 44 45 64 15 52Z',platinum,silver)+
   cut('M15 57 42 67 48 82 24 72Z',a,b)+
   cut('M24 77 48 86 55 102 34 90Z',silver,platinum)
 let body
 switch(level){
  case 1:
   body=cut('M64 9 111 33 104 79 64 118Z',silver,platinum)+
     path('M64 17 102 37 96 76 64 107 32 76 26 37Z',ink)+
     cut('M64 21 97 40 95 56 64 39Z',b,a)+
     cut('M64 43 90 60 86 75 64 62Z',a,b)+
     cut('M64 102 87 81 64 91Z',silver,platinum)+jewel(64,78,10,10,a,b)
   break
  case 2:
   body=path('M64 5 113 35 113 89 64 123 15 89 15 35Z',ink)+
     cut('M64 5 113 35V55L101 47V40L64 17Z',silver,white)+
     cut('M64 123 113 89V67L101 76V83L64 111Z',platinum,silver)+
     cut('M64 24 96 76 64 60Z',a,b)+cut('M64 66 86 81 64 103Z',b,a)+
     mirror(path('M6 48 30 58 21 70Z',a))
   break
  case 3:
   body=mirror(path('M9 35 38 26 32 43 10 52ZM9 93 38 102 32 85 10 76Z',silver))+
     cut('M64 22 96 33 107 64 96 95 64 106Z',platinum,silver)+
     path('M64 30 89 39 99 64 89 89 64 98 39 89 29 64 39 39Z',ink)+
     cut('M64 4 78 49 122 64 78 79 64 124Z',b,a)+
     cut('M64 4 70 58 122 64 72 69 64 124Z',a,b)+
     path('M64 42 86 64 64 86 42 64Z',ink)+jewel(64,64,13,13,a,b)
   break
  case 4:
   body=wings+cut('M64 6 94 25 86 78 64 117Z',platinum,silver)+
     path('M64 15 86 29 79 75 64 101 49 75 42 29Z',ink)+
     cut('M64 19 82 31 79 47 64 38Z',b,a)+
     mirror(path('M50 49 61 54V64L51 58Z',white))+
     jewel(64,78,8,16,a,b)+mirror(path('M2 23 30 29 34 39 12 32Z',a))
   break
  case 5:
   body=cut('M64 121 113 91 104 60 120 18 86 42 64 8Z',silver,platinum)+
     path('M64 111 104 87 94 58 106 39 77 56 64 22 51 56 22 39 34 58 24 87Z',ink)+
     cut('M64 1 77 32 64 55Z',a,b)+
     cut('M64 110 98 85 89 59 122 5 73 56 83 77 64 88Z',b,a)+
     cut('M64 110 98 85 89 59 122 5 81 59 91 82Z',a,b)+jewel(64,67,13,18,a,b)
   break
  default:
   body=wings+mirror(path('M1 15 33 29 36 39 8 29Z',a))+
     cut('M64 119 95 83 99 21 78 37 64 8Z',a,b)+
     path('M64 109 88 80 91 39 76 49 64 24 52 49 37 39 40 80Z',ink)+
     cut('M64 8 78 37 99 21 94 46 78 57 64 36Z',b,a)+
     cut('M64 39 72 59 90 64 72 72 64 100Z',white,a)+
     jewel(64,65,10,13,b,ink)+jewel(64,13,8,12,a,b)+
     mirror(path('M39 98 54 110 57 121 42 108Z',a))
 }
 return `<svg viewBox="0 0 128 128" class="emblem" aria-hidden="true">${body}</svg>`
}

const chevron='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m7 4 6 6-6 6"/></svg>'
export function rankLink(xp){
 const current=rankFor(xp)
 const next=ranks[current.level]
 return `<a href="#ranks" class="rankLink">${emblem(current)}<div><b>${current.name}</b><small>Level ${levelFor(xp)} · ${next?number(next.xp-xp)+' XP to '+next.name:'Highest rank'}</small></div><span>View ranks ${chevron}</span></a>`
}
export function rankOverview(xp,preview,back){
 const current=rankFor(xp)
 const level=levelFor(xp)
 const next=ranks[current.level]
 const selected=ranks[preview]||current
 const need=selected.xp-xp
 const goal=next?number(next.xp-xp)+' XP to '+next.name:'Highest rank'
 const hint=need>0?number(need)+' XP to unlock':selected===current?goal:'Rank achieved'
 const ladder=ranks.map((rank,i)=>{
  const status=rank===current?'Current':rank===next?'Next':rank.xp<xp?'Earned':'Locked'
  return `<li><button data-do="preview" data-i="${i}" aria-pressed="${rank===selected}" ${rank===current?'aria-current="step"':''} style="--tint:${rank.light}">
   ${emblem(rank)}<div><b>${rank.name}</b><small>Level ${rank.level}${rank===ranks.at(-1)?'+':''} · ${number(rank.xp)} XP</small></div>
   <span class="status">${status}</span>${chevron}
  </button></li>`
 }).join('')
 return `<a class="return" href="#${back.toLowerCase()}">${chevron}${back}</a>
  <div class="heading"><h1>Rank overview</h1><span class="total">${number(xp)} total XP</span></div>
  <div class="rankLayout">
   <div class="showcase" aria-live="polite" style="--tint:${selected.light}">
    <div class="orbitArt">${emblem(selected)}</div>
    <strong>${selected.name}</strong><span>${hint}</span>
   </div>
   <ol class="ladder" aria-label="All ranks">${ladder}</ol>
  </div>
  <div class="rankSummary"><div><b>Level ${level} · ${current.name}</b><span>${number(xp%xpPerLevel)} / ${xpPerLevel} XP</span></div>
  <progress max="${xpPerLevel}" value="${xp%xpPerLevel}" aria-label="XP this level"></progress>
  <small>${next?number(next.xp-xp)+' XP to '+next.name+'. Each level takes '+xpPerLevel+' XP.':'Legend is the highest rank. You’ll keep gaining levels every '+xpPerLevel+' XP.'}</small></div>`
}
