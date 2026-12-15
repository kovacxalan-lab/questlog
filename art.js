// Original hard-surface silhouettes. One common lighting model for every unlock.
const colors=['#c1ff16','#8cbdff','#f684fe','#ff552e','#4de3c0','#ffc051']
const frame=(name,body,v=0)=>`<svg class="object ${name}" viewBox="0 0 100 100" aria-hidden="true" style="--metal:${colors[v%6]}">${body}</svg>`
const plate=(d,c='currentColor')=>`<path fill="${c}" d="${d}"/>`
const stroke=(d,c='currentColor',w=1.5)=>`<path stroke="${c}" stroke-width="${w}" fill="none" d="${d}"/>`
const disc=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const black='#090c0d',shadow='#495052',grey='#919998',lit='#e8eee8'
const armor=(face,shade,trim='')=>plate(face,lit)+plate(shade,shadow)+plate(trim)
export function enemy(n){
 const body=repeat(2,k=>`<g transform="translate(${k*100} 0) scale(${k?-1:1} 1)">`+
  plate(['M47 35 15 9 23 35 3 19 14 57 43 75Z','M43 32 21 3 15 38 3 44 14 68 39 85Z','M36 22 4 25 6 54 16 70 40 77Z'][n])+
  plate('M42 43 13 22 19 43 12 40 19 61 46 86Z',black)+
  stroke('M22 17 26 37 32 42M18 45 21 55 27 60',lit,1)+
  armor('M50 12 28 24 24 47 28 65 40 70 43 87 50 91Z','M50 22 38 30 33 51 24 49 29 66 40 70 43 87 50 91Z','M26 41 35 48 30 29Z')+
  plate('M50 27 35 36 31 50 36 61 42 65 46 86 50 87Z',black)+
  plate('M33 51 47 56 48 60 39 58Z')+plate('M46 66 48 64 48 74Z',lit)+
  stroke('M27 67 21 78 21 91M32 70 26 80 27 86',grey)+
  '</g>')
 return frame('Beast',body+plate('M40 23 50 13 60 23 50 47Z',black)+disc(50,27,6,'currentColor')+disc(50,27,3,lit),[3,5,2][n])
}
function building(n){
 const head=[
 armor('M9 49 30 24H72L95 45 72 56 12 58Z','M74 25 95 45 73 58H56Z','M11 45 32 22H72L52 45Z')+stroke('M24 39H50M29 34H54M34 29H59',black,2)+plate('M6 48H93V54H6Z',black),
 armor('M28 42A23 23 0 0 1 74 42H82V48H21V42Z','M51 19Q76 22 75 43H60Z','M45 3H47V42H45ZM64 9H66V45H64Z')+disc(46,8,2,lit)+plate('M25 42H78V46H25Z',black),
 plate('M50 14H55V69H50Z',lit)+repeat(3,i=>`<g transform="rotate(${i*120} 52 26)">${plate('M52 26 58 16 99 17 61 23Z')}</g>`)+disc(52,26,6,lit)+disc(52,26,3,black)
 ][n]
 return frame('structure',plate('M3 83 21 73 72 70 97 81 96 87 68 96 27 95 3 89Z',grey)+plate('M4 83 33 90H70L96 81V87L68 96H27L3 89Z',black)+
 armor('M14 79V53L34 44H70L87 52V80L68 86H36Z','M62 46 87 53V80L62 86Z','M18 62H62V68H18Z')+
 plate('M22 78V56H55V80Z M65 57 83 60V72L65 69Z',black)+plate('M36 82V66H50V82Z',grey)+
 repeat(4,i=>plate(`M${25+i*8} 59h5v4h-5z`))+
 stroke('M70 58V69M74 59V69M78 60V70',grey)+head,[0,1,5][n])
}
export function equipment(n){
 return frame(['Crown','Cape','Staff'][n%3],[
 armor('M9 32 50 16 91 32 78 66 50 81 22 66Z','M50 17 90 32 77 66 50 80Z','M9 32 50 42 91 32 72 54H31Z')+plate('M13 38 50 46 87 38 71 60 50 53 29 60Z',black)+stroke('M33 49 49 51 67 49','currentColor',3),
 armor('M25 13 50 24 74 13 92 76 52 91 9 77Z','M25 17 36 29 27 74 49 88 43 29 74 13 64 70 88 75 52 91 9 77Z','M19 54 29 12 50 20 74 12 82 48 72 39 66 21 50 29 34 21Z')+stroke('M35 32 49 39 65 32',black,4),
 armor('M12 85 61 31 67 37 18 92Z','M15 88 67 32 69 37 17 92Z','M40 39 65 9 92 9 92 33 63 58 61 49 80 27 70 21 51 43Z')+plate('M45 44 59 59 53 64 40 50Z',lit)+disc(68,31,6,'currentColor')
 ][n%3],n)
}
export const item=equipment
export function pixel(name,v=0){
 if(name==='Beast')return enemy(v)
 if(name==='Gem'&&v===2)return frame(name,disc(50,50,40,grey)+disc(44,44,35,'currentColor')+disc(38,40,23,lit)+stroke('M8 70 93 27',black,4),v)
 if(name==='Gem'&&v===1)return frame(name,plate('M15 88 22 32 85 12 67 72Z')+plate('M17 87 85 12 67 72Z',grey)+stroke('M24 67 59 32M39 59H62',black,4),v)
 if(name==='Gem'&&v===3)return frame(name,plate('M10 28 30 10 50 32 70 10 90 28 88 58 51 92 10 58Z')+plate('M50 32 70 10 88 58 51 92Z',shadow)+plate('M20 31 30 20 40 31 22 50Z',lit),v)
 if(name==='Gem'&&v===4)return frame(name,armor('M50 4 82 48 50 94 18 48Z','M50 4 82 48 50 94Z','M50 18 72 48 50 82 25 48Z')+plate('M50 18 50 83 25 48Z',black),v)
 if(name==='Gem'&&v===5)return frame(name,disc(50,50,40,grey)+disc(50,50,35,black)+plate('M83 13 59 59 17 87 35 40Z')+plate('M83 13 59 59 35 40Z',lit)+disc(50,50,6,black),v)
 if(name==='Gem')return frame(name,repeat(6,i=>`<g transform="rotate(${60*i} 50 50)">${plate('M50 4 69 25 50 46Z',i%2?'currentColor':lit)+plate('M50 4 50 44 36 26Z',i%2?shadow:grey)}</g>`),v)
 if(name==='Die')return frame(name,armor('M9 22 58 8 91 25 89 77 44 93 9 72Z','M44 40 91 25 89 77 44 93Z','M9 22 58 8 91 25 44 40Z')+disc(50,23,6,black)+disc(21,39,5,black)+disc(33,69,5,black)+disc(57,52,5,lit)+disc(68,61,5,lit)+disc(79,70,5,lit))
 if(name==='Chest')return frame(name,armor('M5 32 19 18H81L95 32V74L84 82H16L5 74Z','M5 39H95V75L84 82H16L5 74Z','M8 24H92V39H8ZM12 51H26V76H12ZM74 51H88V76H74Z')+plate('M4 42H96V49H4ZM32 30H68V64H32Z',black)+stroke('M41 43H59M41 49H59',lit,3))
 return building(['House','Tower','Mill'].indexOf(name))
}
export function hero(data){
 const slots=data.outfit||{}
 return '<div class="avatar">'+[1,-1,0,2].map(n=>n<0?frame('Hero',armor('M26 48 16 60 12 96H88L84 60 74 48Z','M46 69 19 56 13 96H87L80 60 56 71Z','M24 89V62H30V89ZM70 89V62H76V89Z')+disc(50,32,25,lit)+plate('M22 21H78L72 45 50 50 28 44Z',black)+plate('M27 30H66V34H27Z')):slots[n]!=null?item(slots[n]):'').join('')+'</div>'
}
// Companion insignia, also used as board markers
export function insignia(i){
 if(![0,1,2,3].includes(i))return ''
 const outer=['M6 8 38 23 50 18 62 23 94 8 79 48 91 54 50 91 9 54 21 48Z','M50 5 64 28 92 21 81 48 96 71 63 71 50 95 37 71 4 71 19 48 8 21 36 28Z','M10 10 34 30H66L90 10V63L70 85H30L10 63Z','M4 6 36 27 50 8 64 27 96 6 86 42 98 57 70 65 50 96 30 65 2 57 14 42Z'][i]
 return frame('pet',plate(outer)+plate('M50 33 82 30 69 64 50 78 31 64 18 30Z',black)+plate('M26 43 44 49 43 56 33 54ZM74 43 56 49 57 56 67 54Z',lit)+plate('M44 64H56L50 71Z'),[5,0,2,3][i])
}

export function orbit(theme){
 const rings=repeat(27,i=>`<ellipse cx="70" cy="70" rx="66" ry="${12+i/3}" transform="rotate(${i*(4+theme)+theme*36} 70 70)"/>`)
 return `<svg class="orbit" style="color:${colors[[3,1,0][theme]]}" aria-hidden="true" viewBox="0 0 140 140" stroke="currentColor" fill="none" stroke-width=".92">${rings}</svg>`
}
