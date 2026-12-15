// Fixed-seed ridges and survey lines at a 1440 × 320 artboard scale.
const ink='#0b0d0e'
const path=(d,c=ink,props='')=>`<path fill="${c}" d="${d}" ${props}/>`
function stream(seed){
 return n=> ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296*n)
}
function mast(x,y,h,w,r){
 const rect=(a,b,c,d)=>`<rect x="${a}" y="${b}" width="${c}" height="${d}"/>`
 let s=rect(0,0,w,h)+rect(w*.1,-7,w*.48,8)+rect(w*.4,-12,1,13)
 for(let i=0;i<8;i++){
  const t=Math.floor(r(54))
  s+=rect(Math.round(r(w)),-t,1,t)+rect(Math.round(r(w))-4,Math.round(r(h)),Math.round(r(w))+4,Math.ceil(r(17)))
 }
 return `<g transform="translate(${x} ${y})">${s}</g>`
}
function landscape(){
 const r=stream(117)
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" preserveAspectRatio="none"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#baff0d"/><stop offset="1" stop-color="#efff86"/></linearGradient><linearGradient id="fl"><stop offset=".18" stop-color="#0b0d0e"/><stop offset=".52" stop-color="#0b0d0e" stop-opacity="0"/></linearGradient><pattern id="dot" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#192009"/></pattern></defs><rect width="1440" height="320" fill="url(#sk)"/><circle cx="1010" cy="180" r="215" fill="#eeff9b"/><circle cx="1010" cy="180" r="233" stroke="#181c10" stroke-opacity=".48" fill="none"/>'
 // Thin satellite trails and two descending capsules.
 s+='<g stroke="#252900" stroke-width=".8" opacity=".8"><path d="M470 230 936 -20M462 238 944 -20M1410 -20 1211 320M1440 0 1238 320"/></g>'
 for(let i=0;i<46;i++){
 const x=460+r(960),y=r(163)
 s+=path(`M${x.toFixed(1)} ${y.toFixed(1)}l${(r(6)+1).toFixed(1)} -1 -4 2z`,ink,'opacity=".68"')
 }
 for(const [x,y,a] of [[808,78,1],[763,113,.65],[742,91,.38]]){
 s+=`<g transform="translate(${x} ${y}) rotate(-16) scale(${a})" fill="${ink}"><path d="M-21 0 -7-3 -2-7 11-7 15-3 27-1 7 0 2 4H-9L-8 1ZM6-9h9l5 2H7Z"/></g>`
 }
 function ridge(col,y,offset,rough,amp,peak){
 let pts=[],noise=0,strokes=''
 for(let i=0;i<=1440;i+=3){
 noise=noise*.91+(r(2)-1)*rough
 const height=y+amp*(Math.sin(i*.012+offset)*.55+Math.sin(i*.03+offset)*.23+Math.sin(i*.095)*.08)+noise-Math.max(0,1-i/720)*peak-Math.max(0,(i-1140)/300)*120
 const Y=height|0
 pts.push(i+' '+Y)
 if(r(1)>.38){
 const dx=r(70)|0
 strokes+=`M${i} ${Y+3}l${dx} ${dx+10} -${dx+1} -${dx-6}Z`
 }
 }
 return path('M'+pts.join(' ')+'V330H0Z',col)+path(strokes,ink,'opacity=".18"')
 }
 s+=ridge('#9bc632',156,1,3,51,220)+ridge('#698e2c',191,7,5,50,260)
 s+='<g fill="#384722">'+mast(722,121,127,11,r)+mast(714,144,82,6,r)+mast(846,190,84,7,r)+mast(1280,96,164,30,r)+mast(1311,104,144,5,r)+'</g>'
 s+=ridge('#44551e',232,-2,7,45,375)
 s+='<g stroke="#181f16" fill="none" stroke-width="1.25"><path d="M410 -10Q719 348 851 191M445 -10Q710 318 851 191M534 55Q706 266 850 191M1189 196Q1323 216 1432 -22M1186 194Q1341 240 1449 -30"/></g>'
 s+='<g fill="#202c19">'+mast(563,42,235,42,r)+mast(624,108,196,23,r)+mast(657,146,153,9,r)+mast(850,188,120,14,r)+mast(1371,61,195,34,r)+'</g>'
 s+=path("M511 0h38v20l-17 26v95l76 87v32H440V0Z M572 39V12h42v6h-33v27Z M562 91l93 22v6l-93-16Z M1376 93l-94 32v5l100-29Z","#141917")
 s+=ridge('#242d18',257,2,7,41,443)
 s+=ridge('url(#dot)',212,5,4,36,490)
 s+=ridge('#131818',303,3,8,28,612)
 s+=path("M0 0H494V84l26 75 54 37 52 83 152 41H0ZM1354 260l86-120v180H1230Z")
 s+='<g fill="#0b0d0e">'+mast(471,15,224,39,r)+mast(1411,24,189,19,r)+'</g>'
 s+='<rect width="1440" height="320" fill="url(#fl)"/></svg>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)
}
export const horizon=landscape()
export function terrain(stage=0){
 let d=''
 for(let z=0;z<33;z++){
 let p=[]
 for(let i=-5;i<104;i++){
 const x=i*4,v=z/32
 const hill=(a,b,r,w)=>Math.exp(-((x-a)**2/r+(v-b)**2/w))
 const y=40+v*126-73*hill(228,0.42,2900,.054)-48*hill(310,.45,2500,.06)-49*hill(75,.61,3800,.11)
 const wobble=(4*Math.sin(i*.4+v*6)+1.4*Math.cos(i*.9+v*19)+3*Math.sin(i*.16+v*8))*(1-v*.7)
 p.push(x+' '+Math.round(y+wobble))
 }
 d+=path('M'+p.join(' ')+'V170H0Z','#141818',`stroke="currentColor" stroke-width=".84" stroke-opacity="${.5+z*.014}"`)
 }
 return `<svg class="terrain" viewBox="0 0 400 150" preserveAspectRatio="none" aria-hidden="true">${d}<path fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4" d="M20 124 105 93 167 104 231 25 297 64 379 32"/>${[[20,124],[105,93],[167,104],[231,25],[297,64],[379,32]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===stage?6:3}" fill="${i===stage?'#ff602b':'white'}" stroke="#0a0a0a"/>${i===stage?`<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#ff602b"/>`:''}`).join('')}</svg>`
}
