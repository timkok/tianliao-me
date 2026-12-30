import test from 'node:test'
import assert from 'node:assert/strict'
import dom from '../scripts/dom-qa.cjs'

const route='/time/?lang=en&probe=a%2Bb%20c#main'
const times=page=>page.all('#clocks time').slice(0,2).map(el=>el.textContent)
const boundary=Date.UTC(2026,0,15,15,59,59)
test('A language round trip compares every label and both clock faces at one instant',async()=>{
 const page=await dom.openForRoundTrip(route)
 try{
  const snapshots=[]
  for(let i=0;i<4;i++){
   if(i)page.toggle()
   await dom.wait()
   assert.equal(page.w.Date.now(),boundary)
   assert.deepEqual(times(page),['10:59:59','23:59:59'])
   snapshots.push(dom.capture(page))
  }
  assert.deepEqual(snapshots.map(s=>s.lang),['en','zh','en','zh'])
  assert.equal(snapshots[0].fingerprint,snapshots[2].fingerprint)
  assert.equal(snapshots[1].fingerprint,snapshots[3].fingerprint)
  page.one('#clocks time').textContent='00:00:00'
  assert.notEqual(dom.capture(page).fingerprint,snapshots[3].fingerprint)
  assert.deepEqual(page.errors,[])
 }finally{page.w.close()}
})
test('Ordinary time checks still use the current time and render changes across midnight',async()=>{
 const start=Date.now()
 const page=await dom.open(route)
 try{
  const current=page.w.Date.now()
  assert.ok(current>=start&&current<=Date.now())
  let instant=boundary
  page.w.Date.now=()=>instant
  page.one('#add').click()
  assert.deepEqual(times(page),['10:59:59','23:59:59'])
  const prior=page.one('.clock.bj p').textContent
  instant+=1000
  page.one('#add').click()
  assert.deepEqual(times(page),['11:00:00','00:00:00'])
  assert.notEqual(page.one('.clock.bj p').textContent,prior)
  assert.deepEqual(page.errors,[])
 }finally{page.w.close()}
})
