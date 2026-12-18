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
 for(const f of ['data.js','study.py','cover.png','app.js','style.css']){
  const res=await page.request.get(origin+path+f);
  assert.equal(res.status(),200);
  assert.deepEqual(await res.body(),readFileSync('rendered'+path+f));
 }
 assert.deepEqual(errors,[]);
 console.log('Study layouts, language, charts, 288 filter states, CSV and resources passed');
}finally{console.log(errors.slice(0,4));await browser.close()}
