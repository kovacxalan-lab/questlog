// Fixed silhouettes keep the distant mountains steady as the board rotates.
export function ridge(lap){
 let seed=5
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const colors=[
 ['#ab435c','#ff9555','#ffe49a','#fff3b1','#b35245','#743b46','#412939'],
 ['#121b54','#5e64d6','#61efe9','#edfbff','#535eae','#333679','#202346'],
 ['#466da3','#ffaca6','#ffe9b7','#fff8e9','#ac7888','#674d71','#40344f']
 ][lap%3]
 let art=''
 for(let i=0;i<3;i++){
  const base=220+i*66
  let d='M-10 900'
  for(let x=-10;x<1030;x+=10){
   const y=base+Math.sin(x*.027+i*5)*32+Math.cos(x*.006+3)*-60+rand()*22
   d+=' L'+x+' '+y
   if(i===2){
    const h=12+rand()*39
    d+=' l-5 -3 4 -'+h+' 6 '+h
   }
  }
  art+='<path fill="'+colors[4+i]+'" d="'+d+' V900Z"/>'
 }
 return `<svg class="ridge" viewBox="0 0 1000 900" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset=".16" stop-color="${colors[1]}"/><stop offset=".34" stop-color="${colors[2]}"/></linearGradient>
 <linearGradient id="valley" x2="0" y2="1"><stop offset=".3" stop-color="#131522" stop-opacity="0"/><stop offset="1" stop-color="#0c0d10"/></linearGradient></defs>
 <path fill="url(#sunset)" d="M0 0H1000V900H0Z"/><circle fill="${colors[3]}" cx="718" cy="199" r="127"/>
 <path fill="${colors[2]}" opacity=".57" d="M0 82L350 104H0ZM1000 124L692 158H1000ZM370 153L570 145L610 153Z"/>
 ${art}<path fill="url(#valley)" d="M0 0H1000V900H0Z"/></svg>`
}
