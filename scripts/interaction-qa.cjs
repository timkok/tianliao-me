/* Synthetic events in jsdom. Run browser-qa.mjs for real drag, keyboard and visual evidence. */
const {open,wait,csv,file}=require('./dom-qa.cjs'),assert=require('node:assert/strict');
const cases=[];
async function onPage(url,name,fn,deny=false){
 const obj=await open(url,deny),{one,d,w,errors}=obj;
 const input=(selector,value)=>{const t=one(selector);t.value=value;t.dispatchEvent(new w.Event('input',{bubbles:true}))};
 try{
  await fn({...obj,input});await wait();assert.deepEqual(errors,[]);
  console.log('PASS',url,name);cases.push([url,name,'PASS','jsdom'])
 }catch(err){console.error('FAIL',url,name,err.message,errors);process.exitCode=1;cases.push([url,name,'FAIL',err.message])}
 finally{w.close()}
}
(async()=>{
 const outputs=[];
 await onPage('/work/?lang=en','Six assisted totals, live labels, language and history state',async({w,d,one,toggle,input})=>{
  assert.equal(one('#v-total').textContent,'+0 min · 50 min total. 10 min saved.');
  assert.equal(one('#v-total').getAttribute('aria-atomic'),'true');
  for(let t of [0,9,10,11,15,30]){
   input('#v-min',t);await wait();const en=one('#v-total').textContent;
   toggle();await wait();const zh=one('#v-total').textContent;
   assert.equal(one('#v-min').value,''+t);assert.equal(zh.includes('没有节省时间。'),t>=10);
   assert.equal(en.includes('No time saved.'),t>=10);
   toggle();await wait();assert.equal(one('#v-total').textContent,en);
   outputs.push([t,50+t,10-t,en,zh])
  }
  assert.equal(w.localStorage.getItem('tl-lang'),'en')
 });
 csv('work-slider.csv',['t','total','net minutes saved','English','中文'],outputs);
 await onPage('/?lang=zh','Price sensitivity and no break-even boundary',async({one,input,toggle})=>{
  for(const [p,n] of [[45,67],[50,50],[55,40],[30,null],[29,null]]){
   input('#v-slider',p);await wait();if(n)assert.equal(one('#v-count').textContent,''+n);
   toggle();await wait();assert.equal(one('#v-slider').value,''+p);
   if(!n)assert.match(one('#v-answer').textContent,/No break-even|无法达到盈亏平衡|无法实现盈亏平衡|无法盈亏平衡/)
  }
  one('#v-reset').click();assert.equal(one('#v-slider').value,'45')
 });
 await onPage('/work/?lang=zh','Storage disabled, accessible menu and search',async({one,w,d,toggle,input})=>{
  one('[data-menu]').click();assert.equal(d.activeElement,one('#tl-nav a'));
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(d.activeElement,one('[data-menu]'));
  w.eval(file('v2/index.js'));one('[data-search]').click();input('.tl-search input','D07');await wait();
  const link=one('[data-hits] a');
  assert.equal(link.pathname,'/read/when-is-ai-good-enough/');
  assert.match(link.textContent,/公开数据/);toggle();await wait();
  assert.equal(one('.tl-search input').value,'D07');
  assert.match(one('[data-hits] a').textContent,/Public data/);
  assert.doesNotMatch(one('[data-hits]').textContent,/D07/);
  input('.tl-search input','zzzzfictional999');await wait();
  assert.match(one('[data-hits]').textContent,/No matching/);
 },true);
 await onPage('/catalog/?q=D07&lang=en','Catalog, saved items, detail panel, recent visits',async({w,one,toggle,input})=>{
  const star='[data-star="D07"]';
  one(star).click();await wait();assert.ok(JSON.parse(w.localStorage.getItem('tl-public-favorites-v1')).includes('D07'));
  toggle();await wait();assert.equal(one('#query').value,'D07');assert.equal(one(star).getAttribute('aria-pressed'),'true');
  one('[data-open="D07"]').click();await wait();
  assert.ok(w.tlHistory.visited().includes('D07'));assert.doesNotMatch(one('#sheet').textContent,/\bD07\b/);
  assert.ok(one('#sheet a[href="/read/when-is-ai-good-enough/"]'));assert.ok(one('#sheet .tl-data'));
 });
 await onPage('/summer/?lang=en&city=佛山&view=map&probe=a%2Bb%20c#main','Summer filters, URL state and share privacy',async({one,w,toggle})=>{
  assert.equal(one('#city').value,'佛山');assert.equal(one('[data-view=map]').getAttribute('aria-pressed'),'true');
  toggle();await wait();assert.equal(one('#city').value,'佛山');assert.equal(w.location.hash,'#main');
  const shared=w.eval('stateURL(true)');
  assert.ok(!shared.includes('probe=')&&shared.includes('view=map')&&shared.includes('lang=zh'))
 });
 await onPage('/swim/?lang=en','Split demo, invalid value, clear, language',async({one,toggle,input})=>{
  one('#laps-demo').click();await wait();assert.match(one('#laps-answer').textContent,/96.00/);
  const value=one('#laps').value;toggle();await wait();assert.equal(one('#laps').value,value);
  input('#laps','-7 abc');assert.match(one('#laps-answer').textContent,/正数/);
  one('#laps-reset').click();assert.equal(one('#laps-answer').textContent,'')
 });
 await onPage('/southbound/?lang=zh','Duration, favorites and undated export dialog',async({one,w,toggle})=>{
  one('[data-act="length:9"]').click();await wait();one('[data-act="star:d0"]').click();await wait();
  assert.ok(one('[data-act="star:d0"]').classList.contains('chosen'));toggle();await wait();
  assert.ok(one('[data-act="star:d0"]').classList.contains('chosen'));
  one('[data-act=export]').click();await wait();assert.equal(one('[data-depart]').value,'');
 });
 await onPage('/read/when-is-ai-good-enough/?lang=en#evidence','Data chart and stable reader history',async({w,one,toggle})=>{
  assert.ok(w.tlHistory.visited().includes('D07'));one('[data-figure="11.18"]').click();await wait();
  assert.match(one('.ed-viz output').textContent,/11.18/);toggle();await wait();assert.equal(w.location.hash,'#evidence');assert.match(one('.ed-viz output').textContent,/11.18/)
 });
 await onPage('/portfolio/?price=45&lang=en#work','Full calculator, invalid and empty input',async({one,toggle,input})=>{
  assert.equal(one('[data-volume]').textContent,'67 units');
  input('[data-n0]','');assert.equal(one('[data-volume]').textContent,'Check inputs');
  toggle();assert.equal(one('[data-n0]').value,'');input('[data-n0]','1000');assert.match(one('[data-volume]').textContent,/^67/)
 });
 csv('interactions.csv',['path','test','result','method / error'],cases);
})().catch(e=>{console.error(e);process.exitCode=1});
