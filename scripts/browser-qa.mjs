/* Run only against a locally hosted, sanitized build. Records actual rendering, not snapshots of source. */
import {moduleChecks} from './module-qa.mjs';
import {roadChecks} from './roadbook-qa.mjs';
import {createRequire} from 'node:module';
import {readFileSync as read,writeFileSync as put,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const origin=new URL(process.env.TL_BASE||'http://127.0.0.1:5173').origin;
assert.equal(new URL(origin).hostname,'127.0.0.1');
const out=process.env.TL_QA||'qa-preview',screens=out+'/screenshots',issues=[],checks=[],responses=[];
mkdirSync(screens,{recursive:true});
const browser=await chromium.launch(),context=await browser.newContext({reducedMotion:'reduce',locale:'en-US',deviceScaleFactor:1});
const page=await context.newPage();page.setDefaultTimeout(6000);
const write=()=>put(out+'/browser.json',JSON.stringify({version:browser.version(),checks,issues,responses},null,2));
page.on('console',msg=>{if(msg.type()==='error')issues.push(['console',page.url(),msg.text()])});
page.on('pageerror',e=>issues.push(['exception',page.url(),e.message]));
page.on('response',r=>{if(r.request().isNavigationRequest())responses.push([r.url(),r.status(),r.headers()['x-robots-tag']]);if(r.status()>=400)issues.push(['http',r.url(),r.status()])});
page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')issues.push(['failed',r.url(),r.failure()?.errorText])});
await context.route('**/*',route=>{
 const u=new URL(route.request().url());
 if((u.origin!==origin&&/^https?:$/.test(u.protocol))||u.pathname.startsWith('/members/')){
  issues.push(['blocked',u.origin,u.pathname]);return route.abort()
 }
 return route.continue()
});
async function run(name,f){
 try{await f();checks.push([name,'PASS'])}
 catch(e){issues.push([name,e.message]);checks.push([name,'FAIL'])}finally{write()}
}
const visit=async p=>{const r=await page.goto(origin+p,{waitUntil:'load'});assert.equal(r.status(),200);await page.evaluate(()=>document.fonts.ready)};
async function layout(name,shot=true){
 const data=await page.evaluate(()=>{
  const max=innerWidth,sw=document.documentElement.scrollWidth;
  return {max,sw,offenders:[...document.querySelectorAll('body *')].filter(el=>{
   const r=el.getBoundingClientRect();
   return r.width>0&&r.height>0&&(r.right>max+1||r.left< -1)
  }).slice(0,20).map(el=>[el.tagName,el.id,el.getAttribute('class'),el.getBoundingClientRect().right])}
 });
 checks.push([name,data]);
 if(shot)await page.screenshot({path:screens+'/'+name+'.png',animations:'disabled'});
 assert.ok(data.sw<=data.max,JSON.stringify(data))
}
const toggle=()=>page.locator('[data-lang-toggle]').first().click();
try{
 for(const width of [320,375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:width<=430?844:1000});
  for(const p of ['/','/work/','/research/','/about/','/southbound/']){
   const name=(p.split('/')[1]||'home')+'-'+width;
   await run(name,async()=>{
    await visit(p+'?lang=en');await layout(name);
    await toggle();await layout(name+'-zh');
    if(p==='/southbound/'&&width===320){
     assert.ok(await page.locator('[data-act=export]').isVisible());
     for(const loc of await page.locator('.navinner .tools :is(a,button)').all()){
      const rect=await loc.boundingBox();assert.ok(rect&&rect.x>=0&&rect.x+rect.width<=width+1)
     }
    }
   });
  }
 }
 await page.setViewportSize({width:320,height:820});
 for(const lang of ['zh','en'])await run('navigation '+lang,async()=>{
  await visit('/?lang='+lang);await page.locator('[data-menu]').click();
  assert.equal(await page.locator('#tl-nav a:focus').count(),1);await layout('menu-320-'+lang);
  await page.keyboard.press('Escape');assert.equal(await page.locator('[data-menu]:focus').count(),1);
 });
 await run('dark and large text',async()=>{
  await visit('/southbound/?lang=en');await page.locator('[data-dark]').click();
  const large=page.locator('[data-tl-large]');if(await large.count())await large.click();
  await layout('southbound-dark-320');
 });
 await page.setViewportSize({width:390,height:844});
 await run('review input and live region',async()=>{
  await visit('/work/?lang=en');const el=page.locator('#v-min'),result=page.locator('#v-total');
  assert.equal(await result.textContent(),'+0 min · 50 min total. 10 min saved.');
  assert.equal(await result.getAttribute('aria-live'),'polite');
  await el.scrollIntoViewIfNeeded();await el.focus();await el.press('End');assert.equal(await el.inputValue(),'30');
  await el.press('Home');assert.equal(await el.inputValue(),'0');
  const rect=await el.boundingBox(),y=rect.y+rect.height/2;
  await page.mouse.move(rect.x+8,y);await page.mouse.down();await page.mouse.move(rect.x+rect.width/2,y,{steps:15});await page.mouse.up();
  assert.ok(Math.abs(Number(await el.inputValue())-15)<=1);
  for(const t of [0,9,10,11,15,30]){
   await el.press('Home');for(let i=0;i<t;i++)await el.press('ArrowRight');
   const en=await result.textContent();assert.ok(en.includes((50+t)+' min total.'));
   assert.equal(en.includes('No time saved.'),t>=10);await el.locator('..').screenshot({path:screens+'/review-'+t+'-en.png'});
   await toggle();assert.equal(await el.inputValue(),String(t));
   assert.equal((await result.textContent()).includes('没有节省时间。'),t>=10);
   await el.locator('..').screenshot({path:screens+'/review-'+t+'-zh.png'});await toggle()
  }
 });
 // Verify the translated output itself, including redraws. Nav changes alone are insufficient.
 const cleanEnglish=async selector=>{
  const texts=await page.locator(selector).allTextContents();
  assert.ok(texts.length,selector);
  assert.doesNotMatch(texts.join(' '),/\p{Script=Han}/u);
 };
 for(const width of [320,375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:width<=430?844:1000});
  for(const slug of ['benefits','summer','live','time','work/sample-size']){
   const key=slug.split('/').pop(),lang=key==='sample-size'?'zh':'en';
   const name=key+'-'+lang+'-'+width;
   await run(name,async()=>{
    await visit('/'+slug+'/?lang='+lang);
    if(key==='live')await page.locator('#pair [data-code=EUR]').waitFor();
    await layout(name);
    if(width!==320&&width!==390)return;
    if(key==='benefits'){
     await cleanEnglish('.tool, .tool + details');
     const range=page.locator('.tool input[type=range]');
     await range.focus();await range.press('End');
     assert.match(await page.locator('.tool article').textContent(),/200%/);
     await toggle();assert.equal(await range.inputValue(),'200');await toggle();
     await cleanEnglish('.tool');
    }else if(key==='summer'){
     await cleanEnglish('#groups,#filters,.act-options,#cards,#city');
     for(const group of ['care','exchange','play']){
      await page.locator('[data-group='+group+']').click();
      await cleanEnglish('#cards,#filters,#note,.act-options,#results');
     }
     await page.locator('#city').selectOption('佛山');
     await page.locator('#cards [data-compare]').first().click();
     assert.match(await page.locator('.act-views').textContent(),/Compare 1\/4/);
     await toggle();assert.equal(await page.locator('#city').inputValue(),'佛山');await toggle();
     await cleanEnglish('#cards,#filters,.act-options');
     await page.locator('.act-options').scrollIntoViewIfNeeded();
     await layout('filters-selected-'+width);
    }else if(key==='live'){
     await cleanEnglish('#cnySource,#ratesBody,#weatherBody');
     await page.locator('#fromAmount').fill('123.45');
     await page.locator('#pair [data-code=EUR]').click();
     await page.locator('#fahrenheit').click();
     await page.locator('#cursor').press('Home');
     await cleanEnglish('#inverse,#values,#weatherBody,#picked');
     assert.match(await page.locator('#plot').getAttribute('aria-label'),/EUR/);
     assert.match(await page.locator('#cursor').getAttribute('aria-valuetext'),/rate date/);
     await toggle();assert.equal(await page.locator('#fromAmount').inputValue(),'123.45');await toggle();
    }else if(key==='time'){
     await cleanEnglish('#dst,#dayLabel,#overlap,#moment');
     assert.match(await page.locator('#dst').textContent(),/daylight saving/i);
     await page.locator('#planDate').fill('2027-03-14');await page.locator('#when').fill('02:30');
     assert.match(await page.locator('#dayLabel').textContent(),/23 hours/);
     assert.match(await page.locator('#moment').textContent(),/skip this time/);
     await page.locator('#planDate').fill('2027-11-07');await page.locator('#when').fill('01:30');
     assert.match(await page.locator('#dayLabel').textContent(),/25 hours/);
     assert.ok(await page.locator('#fold').isVisible());
     await cleanEnglish('#hours,#moment,#overlap,#fold');
    }else{
     assert.match(await page.locator('#point').textContent(),/5 个百分点.*2,184/);
     await page.locator('#scale').selectOption('rel');
     assert.match(await page.locator('#point').textContent(),/相对变化/);
     await page.locator('#meanTab').click();
     assert.match(await page.locator('#chartBox svg').getAttribute('aria-label'),/均值差/);
     await page.locator('#chartBox').scrollIntoViewIfNeeded();await layout('chart-zh-'+width);
    }
   });
  }
 }
 await page.setViewportSize({width:390,height:844});
 await run('survey, profile and family gate',async()=>{
  await visit('/?lang=en');
  assert.equal(await page.locator('.v-gate.green p').textContent(),'Summer activities, family trips and everyday tools.');
  const profile=JSON.parse(read('approved-profile.json'));
  assert.equal(await page.locator('.v-me p').textContent(),profile.en);
  await toggle();assert.equal(await page.locator('.v-me p').textContent(),profile.zh);await toggle();
  assert.match(await page.locator('.tl-cases').textContent(),/50 returned surveys/);
  await visit('/methods/?lang=en');
  assert.match(await page.locator('table').textContent(),/34 \/ 50.*68%.*34 \/ 40.*85%/s);
 });
 await moduleChecks({page,visit,layout,run,toggle});
 await roadChecks({browser,page,visit,layout,run,toggle,out,origin,screens});
 const pages=JSON.parse(read('rendered/v3/map.json'));
 for(const {path:p} of pages)await run('language '+p,async()=>{
  await visit(p+'?lang=en');
  for(const lang of ['en','zh','en','zh']){
   assert.ok((await page.locator('html').getAttribute('lang')).startsWith(lang));
   assert.deepEqual((await page.locator('#tl-nav a').allTextContents()).map(x=>x.trim()),lang==='en'?['Work','Research','Family','About','Private']:['工作','研究','家庭','关于','私人专区']);
   await toggle()
  }
  await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'en');
 });
 for(const row of JSON.parse(read('rendered/collection.json')).filter(x=>x.slug)){
  const anchor=['D22','D07'].includes(row.id)?'evidence':'main';
  await run('legacy '+row.id,async()=>{
   const suffix='?lang=en&x=%2B%20%2F#'+anchor;
   await visit('/read/'+row.id+'/'+suffix);assert.equal(page.url(),origin+row.reader+suffix);
   assert.equal(await page.locator('#'+anchor+':target').count(),1);
   if(anchor==='evidence')assert.ok(await page.locator('#evidence').evaluate(e=>e.getBoundingClientRect().top<innerHeight));
  })
 }
 await run('back and state restoration',async()=>{
  await visit('/work/?lang=zh');await visit('/research/?lang=en');await page.goBack();
  assert.match(await page.locator('html').getAttribute('lang'),/^zh/);
 });
}finally{write();await browser.close()}
if(issues.length)process.exitCode=1;
