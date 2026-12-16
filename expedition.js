// Orthographic tabletop. Coordinates are in world units, Y is up.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const pi=Math.PI, sin=Math.sin, cos=Math.cos
const ink=0x172132, steel=0x55647a, ivory=0xfff8dd, orange=0xff4a0b, gold=0xffb400, lime=0xbaff0b
const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>n*n*(3-2*n)
const path=[[-1.5,1.5],[-1.5,.5],[-1.5,-.5],[-1.5,-1.5],[-.5,-1.5],[.5,-1.5],[1.5,-1.5],[1.5,-.5],[1.5,.5],[1.5,1.5],[.5,1.5],[-.5,1.5]].map(([x,z])=>new T.Vector3(x*1.52,0,z*1.52))
let renderer,orbit=0
function group(root,x=0,y=0,z=0){
 const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
// Bake stationary model parts together to keep draw calls low on phones.
function bake(root){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),parts=[]
 root.traverse(m=>{
  if(!m.isMesh)return
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld))
  const colors=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  parts.push(geo)
 })
 root.clear()
 const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.65}))
 m.castShadow=m.receiveShadow=true;root.add(m)
}

export function mount(host,state){
 if(!renderer){
  const canvas=document.createElement('canvas'), context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return
  renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
 }
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,80)
 const canvas=renderer.domElement
 const geometries=new Map(),materials=new Map()
 function part(parent,color,x,y,z,shape,key){
  if(!geometries.has(key))geometries.set(key,shape())
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.54}))
  const m=new T.Mesh(geometries.get(key),materials.get(color))
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m
 }
 function box(p,c,x,y,z,w,h,d,r=0){
  if(r)return part(p,c,x,y,z,()=>new RoundedBoxGeometry(w,h,d,2,r),[w,h,d,r].join())
  const m=part(p,c,x,y,z,()=>new T.BoxGeometry(),'box');m.scale.set(w,h,d);return m
 }
 function tube(p,c,x,y,z,r,h,top=r,sides=16){
  const m=part(p,c,x,y,z,()=>new T.CylinderGeometry(top/r,1,1,sides),'c'+[top/r,sides]);m.scale.set(r,h,r);return m
 }
 function ball(p,c,x,y,z,w,h=w,d=w){
  const m=part(p,c,x,y,z,()=>new T.SphereGeometry(1,24,16),'sphere');m.scale.set(w,h,d);return m
 }
 const light=new T.DirectionalLight(0xffefd6,2.4)
 light.position.set(-5,9,4);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:25})
 light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.018;light.shadow.bias=-.0003
 const rim=new T.DirectionalLight([0xff985b,0x68dcff,0xffd883][state.laps%3],2.2)
 rim.position.set(1,3,-6)
 scene.add(light,rim,new T.HemisphereLight(0xe4eeff,0x909bc3,1.6))
 const island=group(scene)
 let seed=95
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const rock=[0x243147,0x35415a,0x414d64,0x536076]
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
  const h=1+rand()*2.9
  const stone=part(island,rock[Math.floor(rand()*4)],x*.79,-.56-h*.51,z*.79,()=>new T.DodecahedronGeometry(1,0),'basalt')
  stone.scale.set(.82,h*.51,.85);stone.rotation.set(.16*rand(),rand()*4,.23*rand())
 }
 box(island,ink,0,-.52,0,6.22,.55,6.22,.22)
 box(island,steel,0,-.36,0,6.24,.09,6.24,.04)
 for(let i=0;i<4;i++){
  const edge=group(island);edge.rotation.y=i*pi/2
  for(let n=-2;n<=2;n++){
   box(edge,ink,n*1.19,-.48,3.11,1.06,.38,.16,.04)
   box(edge,n%2?orange:ivory,n*1.19,-.45,3.2,.56,.056,.02)
  }
  for(let n=0;n<3;n++)box(edge,orange,2.5+n*.12,-.79,3,.065,.66,.08)
 }
 const tops=[],coins=[]
 path.forEach(({x,z},i)=>{
  box(island,steel,x,-.22,z,1.46,.32,1.46,.09)
  const tile=box(scene,ivory,x,-.08,z,1.44,.2,1.44,.075)
  tile.material=tile.material.clone();tops.push(tile)
  const mark=group(island,x,.027,z)
  mark.rotation.y=-Math.floor(i/3)*pi/2
  if(i%3){
   for(const side of [-1,1])box(mark,steel,side*.16,0,0,.45,.012,.12).rotation.y=-side*.65
   for(const side of [-1,1])box(mark,ink,side*.59,0,0,.034,.013,.33)
  }else{
   for(let j=0;j<4;j++){
    const brace=group(mark);brace.rotation.y=j*pi/2
    box(brace,ink,0,0,.57,.72,.01,.055)
   }
   if(i){
    const coin=group(scene,x,.55,z)
    tube(coin,0xff9500,0,0,0,.4,.14,.4,32).rotation.x=pi/2
    for(const sign of [-1,1]){
     tube(coin,0xffe053,0,0,sign*.08,.33,.045,.33,6).rotation.x=pi/2
     box(coin,0xa65006,0,0,sign*.11,.1,.4,.03).rotation.z=-.42
    }
    coins.push({coin,i});bake(coin)
   }else{
    for(let n=0;n<8;n++)box(mark,n%2?ink:ivory,(n-3.5)*.136,.01,.45,.136,.02,.16)
   }
  }
 })
 // Relay station, outcrops and surrounding firs.
 tube(island,0x48615a,0,-.09,0,1.71,.32,1.54,10)
 for(let i=0;i<21;i++){
  const a=i*2*pi/21,x=sin(a)*1.31,z=cos(a)*1.31,h=.17+rand()*.28
  tube(island,rock[i%4],x,.06,z,.27,h,.16,5)
  if(i%3&&i!==1){
   const s=.45+rand()*.59
   tube(island,0x103538,x,.23+s*.25,z,.25*s,s*.69,.03,7)
   tube(island,0x247462,x,.23+s*.52,z,.2*s,s*.71,.01,7)
  }
 }
 tube(island,ink,0,.22,0,1.12,.34,1,12)
 tube(island,ivory,0,.45,0,1,.19,1,12)
 tube(island,ink,0,.66,0,.89,.34,.89,12)
 for(let i=0;i<12;i++){
  const panel=group(island);panel.rotation.y=(i+.5)*pi/6
  box(panel,i%3?0x48cbec:orange,0,.66,.87,.35,.15,.035)
 }
 tube(island,ivory,0,.89,0,1.05,.17,.97,12)
 tube(island,orange,0,1.1,0,.64,.34,.42,8)
 tube(island,ink,0,1.34,0,.34,.23)
 const dish=group(island,0,1.54,0)
 dish.rotation.set(.38,0,.66)
 tube(dish,steel,0,.08,0,.32,.28,.94,24)
 tube(dish,ivory,0,.26,0,.97,.14,.99,24)
 tube(dish,ink,0,.34,0,.87,.04,.87,24)
 tube(dish,0x60dcfe,0,.37,0,.66,.03,.66,24)
 tube(dish,steel,0,.39,0,.57,.02,.57,24)
 for(let j=0;j<3;j++){
  const strut=group(dish);strut.rotation.y=2*pi*j/3
  tube(strut,ivory,.37,.71,0,.033,1.05).rotation.z=.77
 }
 tube(dish,orange,0,1.07,0,.13,.29)
 const mast=group(island,.79,0,-.69)
 for(let j=0;j<6;j++)tube(mast,j%2?ivory:orange,0,.39+j*.35,0,.13-j*.015,.35,.115-j*.015,6)
 tube(mast,ink,0,2.44,0,.025,.5);ball(mast,orange,0,2.7,0,.07)
 for(let j=0;j<2;j++)box(mast,ivory,.13,1.75+j*.35,.05,.22,.11,.08)
 bake(island)
 // Pressure suit, articulated boots and optional companion.
 const token=group(scene),body=group(token)
 box(body,orange,0,.49,-.25,.56,.58,.29,.09)
 box(body,ivory,0,.47,0,.51,.51,.42,.13)
 box(body,orange,0,.66,.01,.59,.14,.5,.06)
 box(body,ink,0,.5,.22,.28,.14,.05,.02)
 box(body,lime,0,.5,.25,.16,.045,.02)
 ball(body,lime,0,1,0,.53,.49,.5)
 ball(body,ink,0,1,.17,.505,.391,.43)
 for(const s of [-1,1]){
  tube(body,ivory,s*.51,1.01,0,.18,.1).rotation.z=pi/2
  tube(body,steel,s*.57,1.01,0,.109,.04).rotation.z=pi/2
  box(body,ivory,s*.33,.5,0,.19,.33,.28,.08).rotation.z=s*.3
  ball(body,ink,s*.38,.33,.02,.115)
  box(body,0x8afffb,s*.134,.99,.59,.069,.17,.037,.018)
 }
 box(body,ivory,-.2,1.23,.47,.16,.04,.03).rotation.z=.23
 bake(body)
 const boots=[-1,1].map(s=>box(token,ink,s*.165,.15,.025,.25,.25,.38,.075))
 if(state.pet!=null){
  const pet=group(token,.59,.48,-.1),c=[orange,lime,0x906aff,gold][state.pet]
  ball(pet,c,0,0,0,.26,.23,.23)
  for(const s of [-1,1]){
   tube(pet,c,s*.16,.21,0,.098,.23,0,5).rotation.z=-s*.35
   ball(pet,ink,s*.09,.03,.217,.032,.049,.025)
  }
  ball(pet,ivory,0,-.07,.2,.1,.067,.06);bake(pet)
 }
 const dice=group(scene)
 box(dice,ivory,0,0,0,1.45,1.45,1.45,.16)
 const dots=[[],[[0,0]],[[-1,1],[1,-1]],[[-1,1],[0,0],[1,-1]],[[-1,1],[-1,-1],[1,-1],[1,1]]]
 dots.push([...dots[4],[0,0]],[...dots[4],[-1,0],[1,0]])
 // Each face normal points toward the viewer at the end of its roll.
 const turns=[null,[0,0],[0,pi/2],[pi/2,0],[-pi/2,0],[0,-pi/2],[0,pi]]
 for(let n=1;n<=6;n++){
  const face=group(dice);face.rotation.set(...turns[n],0)
  for(const [x,y] of dots[n])tube(face,n===1?orange:ink,x*.39,y*.39,.726,.117,.018,.117,20).rotation.x=pi/2
 }
 bake(dice);dice.visible=false
 const sparks=Array.from({length:22},(_,i)=>box(scene,[gold,lime,ivory,orange][i%4],0,0,0,.09,.19,.055))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let drag,frame,last=0,flight=null,width,height,stopped=false
 const hud=host.querySelector('.payout')
 function resize(){
  width=host.clientWidth;height=host.clientHeight
  renderer.setPixelRatio(Math.min(2,Math.max(1.25,devicePixelRatio)))
  renderer.setSize(width,height,false)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(host)
 canvas.onpointerdown=e=>{drag=[e.clientX,orbit];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag)orbit=drag[1]+(e.clientX-drag[0])*4/width}
 canvas.onlostpointercapture=()=>drag=null
 function draw(now){
  if(stopped)return
  frame=requestAnimationFrame(draw)
  if(!flight&&!drag&&now-last<(reduced?500:58))return
  last=now
  const time=reduced?0:now*.001
  const elapsed=flight?(now-flight.start)/1000:0
  const n=flight?.n||0
  const step=Math.min(n,Math.max(0,(elapsed-.88)/.265))
  const landing=.88+n*.265,after=elapsed-landing
  // Turn once per corner, holding the courier on the near side of the dish.
  const k=state.position+step
  const corner=Math.floor(k/3)
  const yaw=.45+orbit-(corner+smooth(clamp((k%3-1)/2)))*pi/2
  const f=step%1,idx=(state.position+Math.floor(step))%12
  const focus=flight?smooth(clamp((elapsed-.56)/.44))*smooth(clamp(1-after/.64)):0
  token.position.copy(path[idx]).lerp(path[(idx+1)%12],smooth(f))
  token.position.y=.045+2.55*f*(1-f)
  token.rotation.y=yaw+.27*sin(time*1.5)+.28*sin(2*pi*f)
  body.position.y=.028*sin(3*time)
  boots.forEach((b,j)=>b.position.z=.025+.17*sin(pi*f)*(j?1:-1))
  const span=Math.max(9.25,8.35*width/height)*(1-focus*.29)
  const h=span*height/width
  Object.assign(camera,{left:-span/2,right:span/2,top:h/2,bottom:-h/2})
  camera.updateProjectionMatrix()
  const target=token.position.clone().multiplyScalar(focus*.66)
  target.y=.46+focus*.13
  camera.position.set(13*sin(yaw),10.7+focus*2,13*cos(yaw)).add(target)
  camera.lookAt(target);camera.updateMatrixWorld()
  tops.forEach((t,i)=>{
   t.material.color.set(i===idx?lime:i%3===0?gold:i<idx?0x8298ae:ivory)
   t.position.y=i===idx?-.103:-.08
  })
  for(const {coin,i} of coins){
   coin.visible=i>idx;coin.rotation.y=yaw+.65*sin(time*2+i)
   coin.position.y=.57+.08*sin(time*3+i)
  }
  dice.visible=!!flight&&elapsed<.95
  if(dice.visible){
   const u=clamp(elapsed/.59),v=1-(1-u)**2
   const bounce=u<.68?1.38*4*u*(.68-u)/.68**2:.29*4*(u-.68)*(1-u)/.32**2
   dice.position.set((1-u)*-2.2,bounce-.43,5.5).applyQuaternion(camera.quaternion)

   dice.position.add(target)
   dice.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(.25+4*pi*(1-v),-.26+2*pi*(1-v),.12)))
   dice.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(...turns[n],0)).invert())
   dice.scale.setScalar(1.38*smooth(clamp((.95-elapsed)/.17)))
  }
  const u=clamp(after/.78)
  sparks.forEach((p,i)=>{
   p.visible=!!flight&&u>0&&u<1
   if(!p.visible)return
   const a=i*2.4,r=(1+i%4*.43)*u
   p.position.copy(token.position).add(new T.Vector3(r*sin(a),.8+(6+i%3)*u-7*u*u,r*cos(a)))
   p.rotation.set(8*u,i+u*5,12*u);p.scale.set(.082,.18,.045).multiplyScalar(1-u*u)
  })
  if(flight){
   const point=token.position.clone();point.y+=2.1;point.project(camera)
   hud.style.left=clamp(.5+point.x/2)*62+19+'%'
   hud.style.top=Math.max(9,50-50*point.y)+'%'
   if(after>=0&&!hud.textContent){
    hud.textContent=flight.label
    if(state.buzz)navigator.vibrate?.(26)
   }
  }
  renderer.render(scene,camera)
  if(flight&&after>.87){const done=flight.done;flight=null;done()}
 }
 host.prepend(canvas);resize();draw(performance.now()+50)
 host.classList.add('rendered')
 return {
  play(n,label,done){
   if(reduced)return done()
   flight={n,label,done,start:performance.now()}
  },
  dispose(){
   stopped=true;cancelAnimationFrame(frame);observer.disconnect()
   canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null
   scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
   geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())
   light.shadow.dispose();renderer.renderLists.dispose()
  }
 }
}
