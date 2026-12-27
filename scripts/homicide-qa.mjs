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
  for(const width of [320,375,768,1280]){
   await page.setViewportSize({width,height:900});
   await page.goto(origin+path+'?lang='+lang);
   const m=await page.evaluate(()=>{
    const box=e=>e.getBoundingClientRect(),pan=document.querySelector('.pan'),hint=document.querySelector('.swipe');
    const links=[...document.querySelectorAll('#study nav a')].map(box),cell=box(pan.querySelector('.active')),view=box(pan);
    return {heights:links.map(r=>r.height),gaps:links.slice(1).map((r,i)=>r.top===links[i].top?r.left-links[i].right:99),
     hint:hint.checkVisibility()&&hint.textContent,overflows:pan.scrollWidth>pan.clientWidth,
     above:box(hint).bottom<=view.top,shown:cell.left>=view.left&&cell.right<=view.right};
   });
   assert.equal(m.overflows,width<=375,lang+width);
   assert.equal(Boolean(m.hint),m.overflows,'swipe hint only when the matrix scrolls '+lang+width);
   assert.ok(m.shown,'selected matrix cell in view '+lang+width);
   if(m.hint){assert.match(m.hint,lang==='zh'?/左右滑动/:/Swipe/);assert.ok(m.above)}
   if(width<=768){
    assert.ok(m.heights.every(h=>h>=44),'section link height '+lang+width);
    assert.ok(m.gaps.every(g=>g>=8),'section link spacing '+lang+width+m.gaps);
   }
  }
  // Resizing a selected flow must not cause a ResizeObserver error or lose focus.
  const flowReady=()=>page.waitForFunction(()=>{
   const flow=document.querySelector('#flow');
   return flow.querySelector('svg')?.viewBox.baseVal.width===(flow.clientWidth<480?flow.clientWidth:600);
  });
  await page.setViewportSize({width:320,height:640});
  await flowReady();
  const first=page.locator('#flow [data-i="0"]');
  await first.click();
  for(const width of [375,320,1440,375]){
   await page.setViewportSize({width,height:812});
   await flowReady();
   assert.equal(await page.locator('#flow [data-i="0"][aria-pressed=true]:focus').count(),1);
  }
  await first.press('Space');
  assert.equal(await first.getAttribute('aria-pressed'),'false');
  // Measure the painted SVG hit rectangles, not the bounding box of each group.
  for(const width of [320,375,390]){
   await page.setViewportSize({width,height:844});
   if(width===375)await page.click('[data-dark]');
   for(const [region,year] of [[0,'2021'],[1,'2025']]){
    await page.locator('#places button').nth(region).click();
    await page.selectOption('#year',year);
    const marks=await page.locator('#flow').evaluate(async flow=>{
     flow.scrollIntoView({block:'center',behavior:'instant'});
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     return [...flow.querySelectorAll('[data-i]')].map(g=>{
      const {top,bottom,left,right,width,height}=g.querySelector('rect[fill=transparent]').getBoundingClientRect();
      const hit=[left+1,right-1].every(x=>[top+1,bottom-1].every(y=>g.contains(document.elementFromPoint(x,y))));
      const size=Math.min(...[...g.querySelectorAll('text')].map(t=>parseFloat(getComputedStyle(t).fontSize)*t.getScreenCTM().a));
      return {top,bottom,width,height,hit,size};
     });
    });
    assert.ok(marks.length&&marks.every((m,i)=>m.hit&&m.size>=12&&m.width>=24&&m.height>=24&&(!i||marks[i-1].bottom<=m.top)),JSON.stringify(marks));
    const last=page.locator('#flow [data-i]').last();
    await last.click();
    assert.equal(await last.getAttribute('aria-pressed'),'true');
    assert.equal(await page.inputValue('#year'),year);
    await last.press('Space');
    assert.equal(await last.getAttribute('aria-pressed'),'false');
   }
   if(width===375)await page.click('[data-dark]');
  }
  await page.setViewportSize({width:1280,height:900});
  await page.locator('#places button').first().click();
  await page.selectOption('#year','0');
  const namesMatch=async selector=>assert.ok(await page.locator(selector).evaluateAll(nodes=>
   nodes.length>0&&nodes.every(n=>n.getAttribute('aria-label')?.includes(n.textContent.trim()))
  ),'Visible data must be part of the accessible name: '+selector);
  await namesMatch('#flow [data-i]');
  await namesMatch('#matrix [data-key]');
  await page.locator('#flow [data-i="0"]').press('Enter');
  assert.equal(await page.locator('#flow [data-i="0"][aria-pressed=true]:focus').count(),1);
  await namesMatch('#flow [data-i]');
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
  await namesMatch('#matrix [data-key]');
  assert.equal(await page.locator('#matrix [data-key="03"][aria-pressed=true]:focus').count(),1);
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
