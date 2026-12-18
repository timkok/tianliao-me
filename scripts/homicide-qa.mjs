import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync} from 'node:fs';

const browser=await chromium.launch();
const page=await browser.newPage({reducedMotion:'reduce'});
const origin=new URL(process.env.TL_BASE||'http://127.0.0.1:5173').origin;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const path='/research/homicide/';
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
page.setDefaultTimeout(4500);
mkdirSync('qa-preview',{recursive:true});
try{
 for(const lang of ['en','zh']){
  for(const entry of ['/','/research/']){
   await page.goto(origin+entry+'?lang='+lang);
   const link=page.locator('.study-card');
   assert.equal(await link.getAttribute('href'),path);
   assert.match(await link.innerText(),lang==='zh'?/凶杀案/:/Denominator/);
  }
  await page.goto(origin+path+'?lang='+lang);
  assert.match(await page.innerText('#study h1'),lang==='zh'?/凶杀案/:/Denominator/);
  for(const width of [320,375,768,1440]){
   await page.setViewportSize({width,height:900});
   await page.screenshot({path:'qa-preview/study-'+lang+width+'.png',fullPage:true});
   if(width===375||width===1440)await page.screenshot({path:'qa-preview/homicide-'+lang+'-'+width+'.png',fullPage:true});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+width);
  }
  await page.locator('#flow [data-i="0"]').press('Enter');
  assert.match(await page.innerText('#hint'),/高亮|Highlighting/);
  await page.click('#reset');
  for(const [i,total] of [[0,'26,152'],[1,'1,506']]){
   await page.locator('#regional button').nth(i).click();
   assert.ok((await page.innerText('#stats')).includes(total));
   for(const year of ['0','2021','2022','2023','2024','2025']){
    await page.selectOption('#year',year);
    assert.ok((await page.innerText('#summaryTable')).includes(year==='0'?'2021–2025':year));
    for(const rel of ['-1','0','1','2']){
     await page.selectOption('#rel',rel);
     for(const button of await page.locator('#modes button').all()){
      await button.click();
      assert.equal(await page.locator('#matrix button').count(),25);
      assert.doesNotMatch(await page.innerText('#matrix'),/NaN|Infinity/);
     }
    }
   }
  }
  await page.click('[data-key="03"]');
  const pending=page.waitForEvent('download');
  await page.click('#csv');
  const csv=readFileSync(await (await pending).path(),'utf8');
  assert.equal(csv.trim().split('\n').length,31);
  await page.locator('#repeat').press('End');
  assert.match(await page.innerText('#simulation'),/83.47%/);
  await page.click('[data-lang-toggle]');
  assert.equal(await page.inputValue('#year'),'2025');
  assert.match(await page.innerText('#study h1'),lang==='en'?/凶杀案/:/Denominator/);
  await page.click('[data-dark]');
  await page.screenshot({path:'qa-preview/theme-'+lang+'.png',fullPage:true});
  await page.click('[data-dark]');
 }
 await page.goto(origin+path+'?region=us&year=2022&relation=other&metric=count&suspect=white&victim=black&lang=en');
 assert.equal(await page.locator('#regional button.on').textContent(),'United States');
 assert.equal(await page.inputValue('#year'),'2022');
 assert.equal(await page.inputValue('#rel'),'0');
 assert.equal(await page.locator('#modes button[aria-pressed=true]').textContent(),'Count');
 assert.equal(await page.locator('#matrix button.active').getAttribute('data-key'),'10');
 assert.match(await page.innerText('#calc'),/White suspects · Black Victim/);
 assert.equal(new URL(await page.locator('link[rel=canonical]').getAttribute('href')).search,'');
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
   writeText:async value=>{window.__copied=value}
  }});
 });
 await page.locator('#copy-analysis').focus();
 await page.keyboard.press('Enter');
 await page.waitForFunction(()=>document.querySelector('#share-status').textContent.includes('copied'));
 assert.equal(new URL(await page.evaluate(()=>window.__copied)).searchParams.get('region'),'us');
 assert.equal(new URL(await page.evaluate(()=>window.__copied)).searchParams.get('year'),'2022');
 assert.equal(new URL(await page.evaluate(()=>window.__copied)).searchParams.get('relation'),'other');
 assert.equal(new URL(await page.evaluate(()=>window.__copied)).searchParams.get('metric'),'count');
 assert.equal(new URL(await page.evaluate(()=>window.__copied)).searchParams.get('suspect'),'white');
 assert.equal(new URL(await page.evaluate(()=>window.__copied)).searchParams.get('victim'),'black');

 await page.locator('#regional button').nth(1).click();
 await page.selectOption('#year','2024');
 await page.selectOption('#rel','1');
 await page.locator('#modes button').nth(1).click();
 await page.locator('#matrix button[data-key="03"]').click();
 const query=()=>new URL(page.url()).searchParams;
 assert.equal(query().get('region'),'nyc');
 assert.equal(query().get('year'),'2024');
 assert.equal(query().get('relation'),'stranger');
 assert.equal(query().get('metric'),'ratio');
 assert.equal(query().get('suspect'),'black');
 assert.equal(query().get('victim'),'asian');
 assert.equal(query().get('lang'),'en');
 assert.equal(await page.locator('#matrix button.active').getAttribute('data-key'),'03');
 assert.match(await page.innerText('#calc'),/Black suspects · Asian Victim/);
 assert.match(await page.innerText('#context'),/2024/);

 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.locator('.analysis-actions button').evaluateAll(buttons=>buttons.every(button=>button.getBoundingClientRect().height>=44)));
 await page.locator('#copy-analysis').click();
 await page.waitForFunction(()=>document.querySelector('#share-status').textContent.includes('copied'));
 assert.equal(await page.evaluate(()=>window.__copied),page.url());

 await page.evaluate(()=>{
  Object.defineProperty(navigator,'share',{configurable:true,value:async value=>{window.__shared=value}});
 });
 await page.locator('#share-analysis').click();
 await page.waitForFunction(()=>Boolean(window.__shared));
 assert.equal(await page.evaluate(()=>window.__shared.url),page.url());
 await page.evaluate(()=>delete navigator.share);
 await page.locator('#share-analysis').click();
 await page.waitForFunction(()=>document.querySelector('#share-status').textContent.includes('copied'));
 assert.equal(await page.evaluate(()=>window.__copied),page.url());

 await page.locator('[data-lang-toggle]').click();
 await page.waitForFunction(()=>document.documentElement.lang==='zh-CN');
 assert.equal(query().get('lang'),'zh');
 await page.reload();
 assert.equal(await page.locator('#regional button.on').textContent(),'纽约市');
 assert.equal(await page.inputValue('#year'),'2024');
 assert.equal(await page.inputValue('#rel'),'1');
 assert.equal(await page.locator('#modes button[aria-pressed=true]').textContent(),'行占比');
 assert.equal(await page.locator('#matrix button.active').getAttribute('data-key'),'03');

 await page.locator('#modes button').nth(2).click();
 assert.equal(query().get('metric'),'multiple');
 await page.goBack();
 await page.waitForFunction(()=>new URL(location.href).searchParams.get('metric')==='ratio');
 assert.equal(await page.locator('#modes button[aria-pressed=true]').textContent(),'行占比');
 await page.goBack();
 await page.waitForFunction(()=>document.documentElement.lang==='en');
 assert.equal(new URL(page.url()).searchParams.get('lang'),'en');
 await page.goForward();
 await page.waitForFunction(()=>document.documentElement.lang==='zh-CN');
 assert.equal(await page.locator('#matrix button.active').getAttribute('data-key'),'03');

 await page.evaluate(()=>localStorage.clear());
 await page.goto(origin+path+'?region=bad&year=3000&relation=wrong&metric=oops&suspect=unknown&victim=bad&lang=invalid');
 await page.waitForFunction(()=>new URL(location.href).searchParams.get('region')==='us');
 assert.equal(new URL(page.url()).searchParams.get('year'),'all');
 assert.equal(new URL(page.url()).searchParams.get('relation'),'all');
 assert.equal(new URL(page.url()).searchParams.get('metric'),'multiple');
 assert.equal(new URL(page.url()).searchParams.get('suspect'),'black');
 assert.equal(new URL(page.url()).searchParams.get('victim'),'asian');
 assert.equal(new URL(page.url()).searchParams.get('lang'),'en');
 await page.locator('#regional button').nth(1).click();
 await page.selectOption('#year','2023');
 await page.goBack();
 await page.waitForFunction(()=>new URL(location.href).searchParams.get('year')==='all');
 assert.equal(await page.locator('#regional button.on').textContent(),'New York City');
 await page.goForward();
 await page.waitForFunction(()=>new URL(location.href).searchParams.get('year')==='2023');

 await page.locator('#reset').click();
 assert.equal(new URL(page.url()).searchParams.get('region'),'us');
 assert.equal(new URL(page.url()).searchParams.get('year'),'all');
 assert.equal(new URL(page.url()).searchParams.get('relation'),'all');
 assert.equal(new URL(page.url()).searchParams.get('metric'),'multiple');
 assert.equal(new URL(page.url()).searchParams.get('suspect'),'black');
 assert.equal(new URL(page.url()).searchParams.get('victim'),'asian');
 assert.equal(await page.locator('#matrix button.active').getAttribute('data-key'),'03');

 for(const f of ['data.js','study.py','cover.png','app.js','style.css']){
  const res=await page.request.get(origin+path+f);
  assert.equal(res.status(),200);
  assert.deepEqual(await res.body(),readFileSync('rendered'+path+f));
 }
 const stateAsset=await page.request.get(origin+'/research/state.js');
 assert.equal(stateAsset.status(),200);
 assert.deepEqual(await stateAsset.body(),readFileSync('rendered/research/state.js'));
 assert.deepEqual(errors,[]);
 console.log('Study layouts, language, 288 filter states, share links, cell restore, history, CSV and resources passed');
}finally{console.log(errors.slice(0,4));await browser.close()}
