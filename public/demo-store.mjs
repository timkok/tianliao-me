// V1 demo files remain compatible. Keep the last observed value in this tab's
// memory only. A revision number alone cannot detect deletion or replacement.
export function demoStore(key,validate,storage=()=>globalThis.localStorage){
 let snapshot,revision=0,problem=''
 function read(){
  try{snapshot=storage().getItem(key)}
  catch{problem='unavailable';return null}
  if(snapshot===null)return null
  try{
   const state=JSON.parse(snapshot)
   if(!state||!validate(state.records))throw Error('Invalid demo')
   // Valid content with a malformed revision can still be read and exported.
   if(!Number.isSafeInteger(state.revision)||state.revision<0)problem='unreadable'
   else revision=state.revision
   return state.records
  }catch{problem='unreadable';return null}
 }
 function write(records){
  if(snapshot===undefined||(problem&&problem!=='write'))return false
  if(!validate(records)||revision>=Number.MAX_SAFE_INTEGER){problem='invalid';return false}
  try{
   const next=JSON.stringify({revision:revision+1,records})
   const store=storage()
   // Best effort only. Web Storage has no cross-tab compare-and-set.
   if(store.getItem(key)!==snapshot){problem='changed';return false}
   store.setItem(key,next)
   snapshot=next
   revision++
   problem=''
   return true
  }catch{problem='write';return false}
 }
 // Confirmed imports into a blocked tab stay local to the tab, even after
 // space becomes available again. Reload to use the stored copy.
 function keepSavedCopy(){problem='tabOnly'}
 return {read,write,keepSavedCopy,get problem(){return problem},get hasRecord(){return snapshot!=null}}
}
