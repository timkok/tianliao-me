import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const read=p=>fs.readFileSync('rendered/'+p,'utf8')
const tools=read('tools.js')
function calc(kind,values){
 let out={},form={checkValidity:()=>true};
 const root={dataset:{kind},querySelector:k=>k==='form'?form:out,querySelectorAll:()=>values.map(valueAsNumber=>({valueAsNumber}))}
 vm.runInNewContext(tools,{document:{querySelector:()=>root}})
 return out.innerHTML||out.textContent
}
let n=0;
function check(kind,values,x,y){
 const text=calc(kind,values),cash=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD'})
 const label=kind==='sales'?'情景':'方案'
 const amounts=['<strong>'+cash(Math.abs(x-y))+'</strong>',label+' A<b>'+cash(x)+'</b>',label+' B<b>'+cash(y)+'</b>']
 for(const m of amounts)assert(text.includes(m),kind+' '+JSON.stringify(values)+' '+m+' '+text.slice(0,148))
 if(kind==='sales'){
  const verdict=cash(x)===cash(y)?'两个情景的年度收入相同。':(x>y?'情景 A':'情景 B')+' 的年度收入更高。'
  assert(text.includes('<p>'+verdict+'</p>'),JSON.stringify(values)+' '+verdict)
  assert(text.includes('<small>年度收入相差</small>'))
 }else{
  assert(text.includes(kind==='energy'?'<small>月度电费相差</small>':'<small>年度净支出相差</small>'))
 }
 n++
}
for(const k of [0,25,50,75,100,125,150,175,200])for(const i of [0,20,36,60,100]){
 check('energy',[31,100*k,40*k,.2,.16,0,i],20*k,16*k+i)
 check('benefits',[100,160,300,400,100*i,500,k],900+i*k,1520+5*k)
 check('sales',[10000,25,70,i,1200,k/2],2500*i*12,7000*i*12*(1-k/200))
}
assert.match(calc('energy',[30,12,13,1,1,0,0]),/小于或等于/)
assert.match(calc('swim',[105,25,56,50]),/整数倍/)
assert.match(calc('swim',[2525,25,56,50]),/最多 100/)
let s=0;
for (const i of [1,2,3,4,5,6,8,10,17,100])for(const ratio of [35,48,50,65]){
 const t=calc('swim',[25*i,25,120,ratio])
 assert.equal((t.match(/<tr>/g)||[]).length,i+1);assert.match(t,/2:00.00<\/td><\/tr><\/tbody>/);s++
}
const src=read('live/page.js'),fx=JSON.parse(fs.readFileSync('public/data/rates.json','utf8'));let f=0;
for(const quote of fx.quotes)for(const fromBase of [false,true])for(const raw of ['0','1','1，200.88','1000000000000','-10','1,0','1000000000001','']){
 const input={value:raw},res={};let invalid=false;
 const id=n=>n===(fromBase?'fromAmount':'toAmount')?input:res;
 vm.runInNewContext(src.slice(src.indexOf('function convert()'),src.indexOf("for(const side of ['from'"))+';convert()',{id,data:{rates:fx},quote,fromBase,tell:(a,b,c)=>{invalid=!!c}})
 if(['-10','1,0','1000000000001',''].includes(raw)){
  assert.equal(res.value,'');assert.equal(invalid,!!raw)
 }else{let x=Number(raw.replace('，',''));assert(Math.abs(Number(res.value)-(fromBase?x*fx.rates[quote]:x/fx.rates[quote]))<.0055)}f++
}
const deg=vm.runInNewContext("let unit='F';"+src.slice(src.indexOf('const deg='),src.indexOf(';',src.indexOf('const deg=')))+';deg')
assert.equal(deg(-40),'-40°');assert.equal(deg(0),'32°');assert.equal(deg(100),'212°')
console.log({moneyCases:n,swimCases:s,invalidEnergyAndSwim:3,currencyCases:f,temperatureCases:3,passed:true})
