import test from 'node:test'
import assert from 'node:assert/strict'
import {demoStore} from '../public/demo-store.mjs'

const key='synthetic-example'
const valid=v=>v&&typeof v.note==='string'
const create=(revision=1,note='A')=>JSON.stringify({revision,records:{note}})
function disk(text=null){
 const storage={
  text,quota:false,
  getItem(id){assert.equal(id,key);return this.text},
  setItem(id,value){
   assert.equal(id,key)
   if(this.quota)throw Error('Out of space')
   this.text=value
  }
 }
 const open=()=>demoStore(key,valid,()=>storage)
 return {storage,open}
}

test('Both sample apps retain the V1 format and increment the revision after successful saves',()=>{
 const {storage,open}=disk()
 const first=open()
 assert.equal(first.write({note:'Unopened'}),false)
 assert.equal(first.read(),null)
 assert.ok(first.write({note:'A'}))
 assert.equal(storage.text,create())
 const second=open()
 assert.deepEqual(second.read(),{note:'A'})
 assert.ok(second.hasRecord)
 assert.ok(second.write({note:'B'}))
 assert.equal(storage.text,create(2,'B'))
 assert.equal(first.write({note:'C'}),false)
 assert.equal(first.problem,'changed')
 assert.equal(storage.text,create(2,'B'))
})
test('A previously opened tab cannot revive deleted entries or overwrite a replacement at the same revision',()=>{
 for(const after of [null,create(1,'Changed'),'',create(7),'broken']){
  const {storage,open}=disk(create())
  const tab=open()
  tab.read()
  storage.text=after
  assert.equal(tab.write({note:'Lost connection'}),false)
  assert.equal(tab.problem,'changed')
  assert.equal(storage.text,after)
 }
})
test('Unverified storage and malformed revisions remain untouched',()=>{
 for(const original of ['','null','{','{}','{"revision":0,"records":{}}',create(-1),create('1'),create(Number.MAX_SAFE_INTEGER)]){
  const {storage,open}=disk(original)
  const tab=open()
  const local=tab.read()
  if(original===create('1'))assert.deepEqual(local,{note:'A'})
  assert.equal(tab.write({note:'Overwrite'}),false)
  assert.ok(['unreadable','invalid'].includes(tab.problem))
  assert.equal(storage.text,original)
 }
 const blocked=demoStore(key,valid,()=>{throw Error('No storage')})
 assert.equal(blocked.read(),null)
 assert.equal(blocked.write({note:'B'}),false)
 assert.equal(blocked.problem,'unavailable')
})
test('Quota errors allow a safe retry, except when a user opened a tab-only backup',()=>{
 for(const manual of [true,false]){
  const {storage,open}=disk(create(2))
  const tab=open()
  tab.read()
  storage.quota=true
  assert.equal(tab.write({note:'A'}),false)
  assert.equal(tab.problem,'write')
  if(manual)tab.keepSavedCopy()
  storage.quota=false
  assert.equal(tab.write({note:'B'}),!manual)
  assert.equal(storage.text,manual?create(2):create(3,'B'))
  assert.equal(tab.problem,manual?'tabOnly':'')
 }
})
