import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {period,balance,bill,shift,multiple,deadlines} from '../rendered/life/ledger.mjs'
const read=file=>readFileSync('rendered/'+file,'utf8')
test('Single shared model, 1,015 threshold and rounding checks',()=>{
 const solve=vm.runInNewContext(read('portfolio/model.js')+';model')
 for(const fixed of [1,97,1000,5093,100000]) for(const cost of [0,30,190,500,750,900,1020]) for(let price=0;price<=1400;price+=50){
   const {contribution,count}=solve(fixed,price,cost)
   assert.equal(contribution,price-cost)
   if(price<=cost)assert.equal(count,null)
   else {assert(price*count>=fixed+cost*count);assert(price*(count-1)<fixed+cost*(count-1))}
 }
 assert.equal(solve(1000,45,30).count,67);assert.equal(solve(1000,30,30).count,null)
 assert.equal(solve(1000,NaN,30),null);assert.equal(solve(0,10,1),null)
 for (const doc of ['index.html','portfolio/index.html'])assert(read(doc).includes('model.js'))
})
test('Household ledger separates pending, paid and overspend at the quarter boundary',()=>{
 const db={pools:[{limit:100,cycle:'季度'}],entries:[{pool:0,sub:0,date:'2026-03-31',amount:50,paid:50},{pool:0,sub:0,date:'2026-04-01',amount:130,paid:80}],bills:[{price:180,next:'2026-05-03'}]}
 assert.deepEqual(balance(db,0,'2026-04-30'),{paid:80,pending:50,available:0,remaining:20,excess:30})
 assert.deepEqual(bill(db,0),{gross:180,paid:130,pending:50,actual:50})
 assert.equal(shift('2024-02-28',1),'2024-02-29');assert.equal(multiple('季度'),4)
 assert.equal(deadlines(db.bills,'2026-05-03').length,1);assert.equal(period('2026-06-30','半年'),'2026-1')
})
test('Photos stay within a 4 × 6 inch 300 ppi sheet',()=>{
 const js=read('photo/page.js')
 const arrange=vm.runInNewContext(js.slice(js.indexOf('function arrange('),js.indexOf('function refresh('))+';arrange')
 for(const [pw,ph,total] of [[600,600,6],[390,567,9],[1300,2000,0],[300,600,12]]){
  const {rows,count}=arrange({pw,ph});assert.equal(count,total)
  assert(rows.reduce((n,x)=>n+(x?pw:ph),0)<=1800)
  assert.equal(rows.reduce((n,x)=>n+Math.floor(1200/(x?ph:pw)),0),total)
 }
})
