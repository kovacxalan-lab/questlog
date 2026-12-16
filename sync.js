export function connect(key, apply, editing=()=>false){
 const label=document.querySelector('#sync')
 const stateKey=key+'-cloud'
 let state=JSON.parse(localStorage.getItem(stateKey))||{revision:0,dirty:!!localStorage.getItem(key)}
 let busy=false, conflict=null
 const persist=()=>localStorage.setItem(stateKey,JSON.stringify(state))
 function status(text){
  label.textContent=text
  label.toggleAttribute('data-warning',text.includes('retry')||text.includes('Choose'))
  const message=document.querySelector('#syncMessage')
  if(message)message.textContent=text
 }
 function accept(remote){
  state={revision:remote.revision,dirty:false}
  if(remote.data){
   localStorage.setItem(key,JSON.stringify(remote.data))
   apply(remote.data)
  }
  persist()
 }
 async function sync(){
  if(busy||conflict)return
  busy=true
  try{
   if(!navigator.onLine)throw Error()
   const response=await fetch('/api/progress',{cache:'no-store'})
   if(!response.ok)throw Error()
   const remote=await response.json()
   if(!Number.isSafeInteger(remote.revision)||remote.revision<0)throw Error()
   // A previous fetch can finish after a different tab has already saved.
   if(remote.revision<state.revision)return
   if(!state.dirty&&remote.revision!==state.revision&&editing()){
    status('Update waiting')
    return
   }
   if(state.dirty){
    const payload=localStorage.getItem(key)
    if(remote.revision!==state.revision){
     if(JSON.stringify(remote.data)===payload){
      state={revision:remote.revision,dirty:false}
      persist()
     }
     else{conflict=remote;status('Choose a save');return}
    }else{
     status('Saving…')
     const res=await fetch('/api/progress',{method:'PUT',headers:{'Content-Type':'application/json','X-Questlog':'1'},body:JSON.stringify({revision:state.revision,data:JSON.parse(payload)})})
     if(res.status===409){queueMicrotask(sync);return}
     if(!res.ok)throw Error()
     const saved=await res.json()
     if(!Number.isSafeInteger(saved.revision))throw Error()
     if(saved.revision<state.revision)return
     state.revision=saved.revision
     state.dirty=localStorage.getItem(key)!==payload
     persist()
     if(state.dirty){queueMicrotask(sync);return}
    }
   }else if(remote.revision!==state.revision)accept(remote)
   status(remote.revision||state.revision?'Synced':'Cloud ready')
  }catch{status('Local only · retry')}
  finally{busy=false}
 }
 label.onclick=()=>{
  if(!conflict)return sync()
  const remote=conflict
  if(confirm('Two devices changed your progress. Use the cloud save instead of the changes on this device?')){
   localStorage.setItem(key+'-backup',localStorage.getItem(key))
   accept(remote)
  }else if(confirm('Replace the cloud save with this device’s changes?')){
   localStorage.setItem(key+'-backup',JSON.stringify(remote.data))
   state.revision=remote.revision
   persist()
  }else return
  conflict=null
  sync()
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 document.querySelector('dialog')?.addEventListener('close',()=>{if(label.textContent==='Update waiting')sync()})
 window.addEventListener('online',sync)
 window.addEventListener('focus',sync)
 window.addEventListener('storage',e=>{if(e.key===stateKey&&e.newValue)state=JSON.parse(e.newValue)})
 setInterval(()=>{if(!document.hidden)sync()},30000)
 sync()
 return ()=>{state.dirty=true;persist();sync()}
}
