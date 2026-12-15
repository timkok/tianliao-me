/* From a full build, run node scripts/roadbook-dom.cjs rendered. Synthetic dates and DOM only. */
const fs=require('fs'), vm=require('vm'), {JSDOM}=require('jsdom'), assert=require('node:assert/strict');
const pageSource=process.argv[2]||'rendered';
const tpl=fs.readFileSync(pageSource+'/southbound/index.html','utf-8');
const wait=()=>new Promise(r=>setTimeout(r,25));
async function open(hash='',lang='en',cached=null){
 const dom=new JSDOM(tpl,{url:'https://example.invalid/southbound/?lang='+lang+hash,runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document; const key='tl-southbound-26-v1';
 if(cached)w.localStorage.setItem(key,JSON.stringify(cached));
 const q=s=>d.querySelector(s), click=async s=>{let b=q(s);assert(b,s);b.click();await wait()}, action=k=>click('[data-act="'+k+'"]');
 const files=[],errors=[];
 w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});
 w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
 w.TextEncoder=TextEncoder;
 w.addEventListener('error',e=>errors.push(e.message));
 w.Blob=Blob;w.URL.createObjectURL=blob=>{files.push(blob);return 'blob:https://example.invalid/test'};w.URL.revokeObjectURL=()=>{};
 w.HTMLAnchorElement.prototype.click=function(){if(!this.download)w.HTMLElement.prototype.click.call(this)};
 w.print=()=>w.dispatchEvent(new w.Event('beforeprint'));
 // Skip rasterization in jsdom. The browser suite checks the actual illustrations.
 q('#trip-css').href='data:text/css;base64,LyoqLw==';
 for(let t of d.scripts){
  const p=new URL(t.src).pathname;
  const f=pageSource+p;
  vm.runInContext(fs.readFileSync(f,'utf-8'),dom.getInternalVMContext(),{filename:p})
 }
 const date=async (v,sel='#modal [data-depart]')=>{let el=q(sel);el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}));await wait()};
 await wait();return {w, d, q, action, date, click, files,errors, state:()=>JSON.parse(w.localStorage.getItem(key)||'null'),close:()=>w.close()};
}
const redactedDate='2036-02-28';
const results=[];
(async()=>{

 const guide=fs.readFileSync(pageSource+'/southbound/trip.js','utf8');
 assert.doesNotMatch(guide,/creditcards\.|resycredit|americanexpress\.|\.chase\.com|季度额度|定向优惠|查下半年余额/i);
 for(const n of [8,9]){
  const t=await open('#stay','en');
  try{
   const verify=(expected,award,rate)=>{
    assert.equal(t.q('.digits').textContent.trim().split(' ')[0],expected.toLocaleString('en-US'));
    assert.equal(t.q('[data-act="calc:award"]').getAttribute('aria-checked'),String(award));
    assert.equal(t.q('[data-act="calc:rate"]').getAttribute('aria-checked'),String(rate));
    assert.equal(t.q('.hstay:nth-of-type(2) h4').textContent.includes('Hyatt House'),rate);
   };
   if(n===9)await t.action('length:9');
   const total=n===8?63500:75500;
   verify(total,false,false);
   assert.doesNotMatch(t.q('.calc').textContent+t.q('.perkgrid').textContent,/\p{Script=Han}/u);
   await t.action('calc:award');verify(total-20000,true,false);
   await t.action('calc:rate');verify(total,true,true);
   await t.click('[data-lang-toggle]');verify(total,true,true);
   assert.match(t.q('.calc').textContent,/试算（示例）/);
   const saved=await open('#stay','en',{...t.state(),stars:['d0'],tasks:['0-1']});
   try{
    assert.equal(saved.q('.calc [aria-checked=true]')!==null,true);
    assert.equal(saved.d.querySelectorAll('.calc [aria-checked=true]').length,2);
    await saved.action('calc:award');
    assert.deepEqual(saved.state().stars,['d0']);assert.deepEqual(saved.state().tasks,['0-1']);
   }finally{saved.close()}
   await t.action('calc:award');verify(total+20000,false,true);
   await t.action('calc:rate');verify(total,false,false);
   assert.deepEqual(t.errors,[]);
  }finally{t.close()}
 }
 for(let lang of ['en','zh'])for(let n of [8,9,'combined']){
  const combo=n==='combined',N=combo?9:n;
  const sel=combo?'.wday summary span':'.carddate',btn=combo?'wexport':'export',ical=combo?'wcal':'ics',off=combo?'woff':'offline',pdf=combo?'wprint':'print';
  let {w,d,q,action,date,click,files,errors,state,close}=await open(combo?'#compare':'',lang);
  try{
   if(n===9)await action("length:9");
   if(!combo)await action('star:d0');
   else{await action('wv:coastLate:1');await action('wv:coastPalace:1');q('.wday').open=true}
   const write=async key=>{await action(btn);await action(key);return files.pop().text()};
   const offline=async()=>{const html=await write(off);let encoded=html.match(/data:text\/javascript;charset=utf-8;base64,([\w/+]+=*)/)[1];const data=Buffer.from(encoded,'base64').toString('utf8');const prefs=JSON.parse(data.slice(data.lastIndexOf('})(')+3,-2));return prefs};
   assert.equal(q('#content [data-depart]')?.value??'','');
   const openDialog=async()=>{const el=q('[data-act="'+btn+'"]');el.focus();await action(btn);if(lang==='en')assert.doesNotMatch(q('#modal').textContent,/[\p{Script=Han}]/u)};
   await openDialog();await action(ical);assert.equal(files.length,0);assert.equal(d.activeElement,q('#modal [data-depart]'));
   await date(redactedDate);await action('close');assert.match(q(sel).textContent,/02\.28/);
   assert.equal(d.activeElement?.dataset?.act,btn);
   if(combo)assert(q('.wday').open);
   await click('[data-lang-toggle]');assert.match(q(sel).textContent,/02\.28/);await click('[data-lang-toggle]');
   assert.equal(state().depart,redactedDate);
   if(!combo)assert(state().stars.includes('d0'));
   const ics=await write(ical);
   assert(ics.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
   const unfolded=ics.replace(/\r\n /g,'');
   assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,N);
   for(let i=0;i<N;i++){
    let day=new Date(Date.parse(redactedDate)+i*86400000).toISOString().slice(0,10).replaceAll('-','');
    assert(unfolded.includes((combo?'DTSTART;VALUE=DATE:':'DTSTART:')+day));
   }
   if(combo){assert.match(unfolded,/Edenton/);let csv=await write('wcsv');assert.equal(csv.trim().split('\r\n').length,82);assert.match(csv,/2036-02-29/)}
   const a=await offline();assert.equal(a.depart,redactedDate);assert.equal(a.openWeave,combo);
   if(combo)assert(a.coastLate&&a.coastPalace);
   await openDialog();await date('');await action('close');assert(!q(sel).textContent.includes('02.28'));assert.equal(state().depart,'');
   assert(!d.documentElement.outerHTML.includes(redactedDate));
   const b=await offline();assert.equal(b.depart,'');
   if(combo)assert.doesNotMatch(await write('wcsv'),/2036/);
   await action(btn);await action(pdf);assert.equal(d.querySelectorAll('#paper article').length,combo?3:N);
   assert.doesNotMatch(q('#paper').textContent,/2036|02\.28/);w.dispatchEvent(new w.Event('afterprint'));assert.equal(q('#paper').textContent,'');
   assert.deepEqual(errors,[]);
   results.push({lang,n,events:N,printedArticles:combo?3:N,privacy:'cleared',csv:combo?81:null,leapDay:true,offlineDecoded:true});
  } finally {close()}
 }
 console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e.message.substring(0,180),e.stack.split('\n').filter(l=>l.includes('matrix.cjs')));process.exitCode=1})
