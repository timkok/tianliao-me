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
mkdirSync(screens,{recursive:true});mkdirSync(out+'/core',{recursive:true});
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
const visit=async p=>{const r=await page.goto(origin+p,{waitUntil:'load'});assert.equal(r.status(),200);await page.evaluate(()=>document.fonts.ready);return r};
async function layout(name,shot=true){
 const data=await page.evaluate(()=>{
  const max=innerWidth,sw=document.documentElement.scrollWidth;
  const controls=[...document.querySelectorAll('.tl-bar :is(button,a),.navinner :is(a,button),.heroActs .btn,.hero [data-depart],.v-gate .v-btn')];
  const blocked=controls.filter(el=>{
   const r=el.getBoundingClientRect();
   if(!r.width||!r.height||!el.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}))return false;
   if(r.right>max+1||r.left< -1)return true;
   const y=r.top+r.height/2;
   if(y<=0||y>=innerHeight||document.querySelector('#tl-nav a:focus'))return false;
   const top=document.elementFromPoint(r.left+r.width/2,y);
   if(top?.closest('.navinner nav')&&!el.closest('.navinner nav')&&getComputedStyle(el).position!=='fixed')return false;
   return !el.contains(top);
  }).map(el=>[el.tagName,el.id,el.getAttribute('class')]);
  return {max,sw,blocked,offenders:[...document.querySelectorAll('body *')].filter(el=>{
   const r=el.getBoundingClientRect();
   return r.width>0&&r.height>0&&(r.right>max+1||r.left< -1)
  }).slice(0,20).map(el=>[el.tagName,el.id,el.getAttribute('class'),el.getBoundingClientRect().right])}
 });
 checks.push([name,data]);
 if(/^(home|work|about|research|southbound)-\d+$/.test(name))await page.screenshot({path:out+'/core/'+name+'.jpg',type:'jpeg',quality:76,animations:'disabled'});
 if(shot)await page.screenshot({path:screens+'/'+name+'.png',animations:'disabled'});
 assert.ok(data.sw<=data.max,JSON.stringify(data));
 if(/^(home|work|research|about|southbound)-[0-9]+(-zh)?$/.test(name))assert.deepEqual(data.blocked,[],name+' blocked header or hero '+JSON.stringify(data.blocked))
}
async function checkBrand(name){
 const ok=await page.locator('.tl-bar .tl-logo').evaluate(a=>{
  const r=a.getBoundingClientRect(),i=[...a.querySelectorAll('img')].find(i=>i.getBoundingClientRect().width);
  const v=i?.getBoundingClientRect()||r;
  const ready=i?i.complete&&i.naturalWidth===462&&v.height>=15&&v.left>=r.left-1&&v.right<=r.right+1:
   getComputedStyle(a).backgroundImage.includes('/brand/tl.svg');
  return ready&&a.getAttribute('aria-label')==='廖天 | Tian Liao'&&a.pathname==='/'&&r.height>=44&&
   r.left>=0&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight&&
   a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
 });
 assert.ok(ok,name+' header mark, link or hit target');
}
async function homeGrid(width,lang){
 const rects=await page.evaluate(()=>{
  const measure=s=>{const {left,right,top,bottom,width,height}=document.querySelector(s).getBoundingClientRect();return {left,right,top,bottom,width,height}};
  return [measure('.v3-hero>div'),measure('.v3-hero picture img')];
 });
 const [copy,art]=rects;
 console.log('HOMECHECK',JSON.stringify([width,lang,...rects]));
 if(width<=760)assert.equal(art.width,0);
 else{
  assert.ok(art.left>=copy.right-1&&art.width>width*.25&&art.right<=width+1,'Desktop image must occupy the right column');
  assert.ok(Math.min(art.bottom,copy.bottom)-Math.max(art.top,copy.top)>.65*Math.min(copy.height,art.height),'Hero image must align with intro');
 }
}
const toggle=()=>page.locator('[data-lang-toggle]').first().click();
try{
 for(const width of [320,375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:width<=430?844:1000});
  for(const p of ['/','/work/','/research/','/about/','/southbound/']){
   const name=(p.split('/')[1]||'home')+'-'+width;
   await run(name,async()=>{
    await visit(p+'?lang=en');await layout(name);await checkBrand(name);
    if(p==='/'){
     const loaded=await page.evaluate(()=>performance.getEntriesByType('resource').map(e=>new URL(e.name).pathname));
     assert.equal(loaded.includes('/v3/ridge.svg'),width>760,'desktop artwork request at '+width);
     assert.ok(loaded.includes('/work.svg'));
     const art=await page.evaluate(()=>{
      const hint=document.querySelector('link[rel=preload][as=image]');
      const image=getComputedStyle(document.querySelector('.v3-hero'),'::after').backgroundImage;
      return {path:new URL(hint.href).pathname,active:matchMedia(hint.media).matches,
       priority:hint.fetchPriority,river:image.includes('/v3/river.svg')};
     });
     assert.deepEqual(art,{path:'/v3/river.svg',active:width<=760,priority:'high',river:width<=760});
     assert.equal(loaded.filter(path=>path===art.path).length,Number(width<=760),'mobile artwork request at '+width);
     await homeGrid(width,'en');
    }
    await toggle();await layout(name+'-zh');await checkBrand(name+'-zh');
    if(p==='/')await homeGrid(width,'zh');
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
 // A ?lang= link must carry to the next page even when nothing was saved before.
 for(const lang of ['zh','en'])for(const section of ['/work/','/family/'])await run('lang link carries '+lang+' '+section,async()=>{
  await visit('/');await page.evaluate(()=>localStorage.removeItem('tl-lang'));
  await visit('/?lang='+lang);
  await Promise.all([page.waitForURL(origin+section),page.locator('main a[href="'+section+'"]').first().click()]);
  assert.equal(await page.evaluate(()=>document.documentElement.lang),lang==='en'?'en':'zh-CN');
 });
 await run('dark and large text',async()=>{
  await visit('/southbound/?lang=en');await page.locator('[data-dark]').click();
  const large=page.locator('[data-tl-large]');await large.click();
  try{
   assert.equal(await large.getAttribute('aria-pressed'),'true');
   await layout('southbound-dark-320');
  }finally{await large.click();await page.locator('[data-dark]').click()}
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
     const q=page.locator('#q');
     assert.equal(await q.getAttribute('placeholder'),'Search activities');
     assert.match(await q.getAttribute('aria-label'),/WeChat/);
     const broken=await page.locator('.act-options .act-do button').evaluateAll(nodes=>{
      const errors=[];
      for(const button of nodes){
       if(button.getBoundingClientRect().height<44||button.scrollWidth>button.clientWidth+1)errors.push('target');
       const tree=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
       for(let t=tree.nextNode();t;t=tree.nextNode())for(const m of t.data.matchAll(/[A-Za-z]{2,}/g)){
        const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);
        if(new Set([...r.getClientRects()].map(x=>Math.round(x.y))).size>1)errors.push(m[0]);
       }
      }
      return [nodes.length,errors]
     });
     assert.equal(broken[0],4);assert.deepEqual(broken[1],[]);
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
     const lines=await page.locator('.kit-title h1').evaluate(el=>{
      const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),counts=new Map();
      for(let t=tree.nextNode();t;t=tree.nextNode())for(let i=0;i<t.length;i++){
       if(!t.data[i].trim())continue;
       const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+1);
       const y=Math.round(r.getBoundingClientRect().top);counts.set(y,(counts.get(y)||0)+1);
      }
      return [...counts.values()];
     });
     assert.ok(lines.length&&Math.min(...lines)>1,'Sample title orphan '+lines);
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
 await run('Homepage search shortcuts, keyboard selection and case-sensitive project IDs',async()=>{
  await visit('/?lang=zh');
  const trigger=page.locator('.tl-find [data-open-library]'),q=page.locator('.tl-search input');
  await trigger.click();
  await q.press('Enter');
  assert.ok(await q.isVisible(),'empty search must not open an unrelated result');
  assert.equal(await page.locator('#tl-index').count(),0,'no index download for shortcuts');
  const tools=page.locator('[data-shortcuts] a');
  assert.deepEqual(await tools.evaluateAll(links=>links.map(a=>a.pathname)),['/live/','/pdf/','/photo/','/time/']);
  await q.press('ArrowDown');
  assert.equal(await page.locator('[data-shortcuts] a:focus').getAttribute('href'),'/live/');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.locator('.tl-search input:focus').count(),1);
  for(const [id,slug] of [['D22','can-search-recover-earlier-findings'],['d22','managing-a-research-collection']]){
   await q.fill(id);
   const first=page.locator('[data-hits] a').first();
   await first.waitFor();
   assert.equal(await first.getAttribute('href'),'/read/'+slug+'/');
   assert.ok(await tools.first().isHidden());
  }
  await q.press('ArrowDown');
  assert.equal(await page.locator('[data-hits] a:focus').getAttribute('data-record'),'d22');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.tl-find [data-open-library]:focus');
  await toggle();
  await page.locator('button[data-open-library]').click();
  await q.fill('');
  assert.equal(await tools.first().innerText(),'Weather and exchange rates');
  await page.keyboard.press('Escape');
  await page.waitForSelector('button[data-open-library]:focus');
 });
 await run('Catalog deep link, visible results, URL filters, keyboard and language',async()=>{
  await page.setViewportSize({width:375,height:844});
  await visit('/catalog/?lang=en&item=d22');
  await page.waitForSelector('#sheet[open] #drawername');
  assert.match(await page.locator('#drawername').innerText(),/Managing a research collection/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#sheet',{state:'hidden'});
  assert.ok(await page.locator('#results .entry').count(),'a cold item link must leave a working catalog behind it');
  await visit('/catalog/?mode=recent&lang=en#main');
  assert.equal(new URL(page.url()).searchParams.get('mode'),'recent');
  assert.equal(await page.locator('#results .entry').first().getAttribute('data-open'),'d22');
  await visit('/catalog/?lang=en');
  assert.ok((await page.locator('#results .entry').first().boundingBox()).y<700,'first mobile result');
  await page.locator('#openmenu').click();
  await page.waitForSelector('#side .navbtn:focus');
  assert.ok(await page.locator('#category-close svg').isVisible());
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#side :focus').count(),1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#openmenu:focus').count(),1);
  await page.keyboard.press('/');
  const query=page.locator('#query');
  assert.ok(await query.evaluate(el=>el===document.activeElement));
  for(const id of ['D22','d22']){
   await query.fill(id);
   assert.equal(await page.locator('#results .entry').first().getAttribute('data-open'),id)
  }
  await page.locator('#results [data-star=d22]').click();
  assert.equal(await page.locator('#results [data-star=d22]:focus').count(),1);
  await page.locator('#catalog-filters summary').click();
  await page.locator('#fieldV').selectOption('ai');
  await page.locator('#catalog-filters summary').click();
  await toggle();
  assert.equal(await query.inputValue(),'d22');
  assert.equal(await page.locator('#fieldV').inputValue(),'ai');
  await page.locator('#active-fields button').click();
  assert.equal(await page.locator('#fieldV').inputValue(),'');
  assert.equal(await page.locator('#results .entry').first().getAttribute('data-open'),'d22');
  await toggle();
  await query.fill('synthetic-missing-99183');
  assert.match(await page.locator('#results').innerText(),/No matches/);
  await layout('catalog-no-results-en-375')
 });
 await run('Catalog focus after saving, removing the opener and direct item links',async()=>{
  await page.setViewportSize({width:375,height:812});
  await visit('/catalog/?lang=zh&q=D22');
  const entry=page.locator('#results .entry[data-open=D22]');
  const star=page.locator('#sheet [data-star=D22]');
  await entry.press('Enter');
  await star.press('Space');
  assert.equal(await star.getAttribute('aria-pressed'),'true');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#results .entry[data-open=D22]:focus');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#results .item:has([data-open=D22]) :focus').count(),1);
  await visit('/catalog/?mode=saved&lang=en&q=D22');
  await entry.press('Enter');
  await star.press('Space');
  await page.locator('#sheet [data-close]').press('Enter');
  await page.waitForSelector('#listname:focus');
  assert.equal(await entry.count(),0);
  await visit('/catalog/?lang=zh&item=D22');
  await page.waitForSelector('#sheet[open]');
  await page.evaluate(()=>{
   document.getElementById('sheet').close();
   document.getElementById('query').focus()
  });
  await page.waitForSelector('#panel:empty',{state:'attached'});
  assert.equal(await page.locator('#query:focus').count(),1)
 });
 await run('Homepage quick links have a visible focus sequence and respect reduced motion',async()=>{
  await page.setViewportSize({width:390,height:844});
  await visit('/?lang=zh');
  const links=page.locator('.tl-find a,.tl-selected a,.v-gates a');
  await links.first().focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('.tl-search[open]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.tl-search[open]',{state:'hidden'});
  for(const link of await links.all()){
   const check=await link.evaluate(el=>{
    const box=el.getBoundingClientRect(),arrow=el.querySelector('.ed-go');
    return el===document.activeElement&&getComputedStyle(el).outlineStyle!=='none'&&box.height>=44&&
      [...el.querySelectorAll('img,svg'),el].every(t=>getComputedStyle(t).transitionDuration==='0s')&&
      (!arrow||getComputedStyle(arrow,'::after').transitionDuration==='0s')
   });
   assert.ok(check,await link.getAttribute('href'));
   await page.keyboard.press('Tab')
  }
  assert.equal(await page.locator('#v-slider:focus').count(),1)
 });
 await run('Featured projects, research topics, bilingual examples and private outbound link',async()=>{
  await page.setViewportSize({width:375,height:844});
  await visit('/?lang=en');
  const featured=page.locator('.tl-selected a');
  assert.equal(await featured.count(),3);
  assert.ok((await featured.first().boundingBox()).y<600,'research visible before the mobile fold');
  await toggle();
  assert.match(await featured.first().innerText(),/检索历史报告/);
  await featured.first().click();
  assert.ok(new URL(page.url()).pathname.startsWith('/read/'));
  await page.waitForSelector('#evidence:target');
  await visit('/work/?lang=en');
  await page.locator('.tl-places a[href="#review-time"]').click();
  await page.waitForSelector('#review-time:target input');
  await visit('/research/?lang=zh');
  const topic=page.locator('.ed-topic h3').first();
  assert.match(await topic.innerText(),/[一-龥]/);
  await toggle();
  assert.match(await topic.innerText(),/Health/);
  await visit('/about/?lang=zh');
  await page.locator('.tl-places a[href="#questions"]').click();
  await page.waitForSelector('#questions:target a');
  await visit('/ai-builder/?lang=en');
  await page.locator('#buttons button').nth(2).click();
  await page.locator('#ai-builder #toggle').click();
  const src=await page.locator('#ai-builder #src').textContent();
  await toggle();
  assert.equal(await page.locator('#ai-builder #heading').textContent(),'提案 C');
  assert.equal(await page.locator('#ai-builder #out').textContent(),src);
  await page.locator('#ai-builder #toggle').click();
  assert.equal(await page.locator('#ai-builder #out').textContent(),'Two agents checked the same claim.\n\nOnly one cited a source.');
  await toggle();
  assert.equal(await page.locator('#ai-builder #heading').textContent(),'Proposal C');
  await visit('/tools/?lang=en&example=synthetic');
  const lab=page.locator('[data-tian-lab]');
  assert.equal(await lab.getAttribute('href'),'https://tianliao.dev/?lang=en#/tools');
  assert.equal(await lab.getAttribute('referrerpolicy'),'no-referrer');
  assert.match(await lab.getAttribute('rel'),/noreferrer/);
  await toggle();
  assert.equal(await lab.getAttribute('href'),'https://tianliao.dev/?lang=zh#/tools')
 });
 await run('Break-even reference, bilingual CSV, invalid and unprofitable scenarios',async()=>{
  await page.setViewportSize({width:375,height:844});
  await visit('/portfolio/?lang=en&price=45#work');
  const field=page.locator('[data-n1]'),price=page.locator('[data-s1]');
  const save=page.locator('[data-save]'),download=page.locator('[data-export]');
  assert.equal(await page.locator('[data-volume]').innerText(),'67 units');
  assert.match(await page.locator('[data-delta]').innerText(),/17 units more/);
  await save.press('Enter');
  assert.ok(await save.isDisabled());
  assert.ok(await price.evaluate(n=>n===document.activeElement));
  await field.fill('50');
  assert.match(await page.locator('[data-delta]').innerText(),/17 units fewer/);
  await toggle();
  assert.equal(await field.inputValue(),'50');
  const pending=page.waitForEvent('download');
  await download.click();
  const file=await pending;
  assert.equal(file.suggestedFilename(),'break-even-scenarios.csv');
  const csv=read(await file.path(),'utf8');
  assert.match(csv,/对照,1000,45,30,15,67,5\r\n/);
  assert.match(csv,/当前,1000,50,30,20,50,0\r\n/);
  assert.equal(csv.trim().split('\n').length,3);
  await field.fill('');
  assert.equal(await field.getAttribute('aria-invalid'),'true');
  assert.ok(await download.isDisabled());
  assert.ok(await page.locator('[data-chart]').isHidden());
  await page.locator('[data-restore]').click();
  assert.equal(await field.inputValue(),'45');
  await field.fill('30');
  assert.equal(await page.locator('[data-chart] circle').count(),0);
  assert.doesNotMatch(await page.locator('[data-table]').innerText(),/NaN|Infinity/);
  await page.locator('[data-reset]').click();
  assert.equal(await field.inputValue(),'50');
  await price.press('ArrowLeft');
  assert.equal(await field.inputValue(),'49');
  assert.equal(new URL(page.url()).searchParams.get('price'),'45');
  await page.reload();
  assert.match(await page.locator('[data-table] tr:nth-child(5) td').first().innerText(),/^50/)
 });
 await run('Signed comparisons, keyboard activation and evidence navigation',async()=>{
  await page.setViewportSize({width:375,height:844});
  await visit('/read/from-actual-risk-to-perceived-risk/?lang=en#evidence');
  const target=page.locator('[data-figure="-7.03"]');
  const bars=await page.locator('.ed-viz svg rect+rect').evaluateAll(nodes=>
   nodes.map(n=>[Number(n.getAttribute('x')),Number(n.getAttribute('width'))]));
  assert.equal(bars.length,2);
  assert.equal(bars[0][0],250);
  assert.ok(Math.abs(bars[1][0]+bars[1][1]-250)<.02);
  await target.press('Enter');
  assert.match(await page.locator('.ed-viz output').innerText(),/7\.03%/);
  await toggle();
  assert.equal(await target.getAttribute('aria-pressed'),'true');
  assert.match(await page.locator('.ed-viz output').innerText(),/7\.03%/);
  await visit('/read/can-search-recover-earlier-findings/?lang=zh');
  await page.locator('.tl-outline summary').click();
  const link=page.locator('.tl-outline details a').first();
  await link.click();
  assert.equal(new URL(page.url()).hash,await link.getAttribute('href'));
  await page.locator('.tl-outline [href="#tl-ref"]').click();
  await page.waitForSelector('#tl-ref:target')
 });
 await run('Safe edges around navigation, dialogs, the model and reader',async()=>{
  // CDP overrides CSS env() values. It does not emulate a particular handset.
  const session=await context.newCDPSession(page);
  const expose=insets=>session.send('Emulation.setSafeAreaInsetsOverride',{insets});
  try{
   for(const [width,height,top,edge,bottom,lang] of [
    [390,844,59,0,34,'zh'],[844,390,0,59,21,'en'],[932,430,0,59,21,'zh']
   ]){
    await page.setViewportSize({width,height});
    await expose({top,right:edge,bottom,left:edge});
    async function inside(...selectors){
     for(const sel of selectors){
      const el=page.locator(sel).first();
      await el.waitFor({state:'visible'});
      const box=await el.boundingBox();
      assert.ok(box.x>=edge-.5&&box.x+box.width<=width-edge+.5&&
        box.y>=top-.5&&box.y+box.height<=height-bottom+.5,width+' '+sel+' '+JSON.stringify(box));
     }
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await visit('/?lang='+lang);
    await inside('.tl-logo','[data-menu]');
    await page.locator('[data-menu]').click();
    await inside('#tl-nav a:first-child','#tl-nav a:last-child');
    await page.keyboard.press('Escape');
    await page.locator('button[data-open-library]').click();
    await inside('.tl-search[open]','.tl-search [data-dismiss]');
    await page.keyboard.press('Escape');
    await visit('/catalog/?item=D22&lang='+lang);
    await inside('#sheet[open]','#sheet [data-close]');
    await page.locator('#sheet [data-close]').click();
    await inside('#openmenu','#share');
    await page.locator('#openmenu').click();
    await inside('#side','#category-close');
    await page.keyboard.press('Escape');
    await visit('/portfolio/?lang='+lang);
    await page.locator('[data-n1]').evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
    await inside('[data-n1]');
    await visit('/read/can-search-recover-earlier-findings/?lang='+lang);
    await inside('h1');
   }
  }finally{
   await expose({top:0,right:0,bottom:0,left:0});
   await session.detach();
  }
 });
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
 await run('Keyboard search, bilingual results, direct QR link and focus restoration',async()=>{
  await visit('/work/?lang=en');
  await page.locator('[data-search]').click();
  const q=page.locator('.tl-search input');
  await q.fill('D07');
  const hit=page.locator('[data-hits] a').first();
  await hit.waitFor();
  assert.equal(await hit.getAttribute('href'),'/read/when-is-ai-good-enough/');
  assert.doesNotMatch(await hit.innerText(),/\bD07\b/);
  assert.match(await hit.innerText(),/Public data/);
  for(let i=0;i<4;i++){
   if(i)await page.locator('[data-search]').click();
   await q.fill(i===1?'':'D07');
   await page.evaluate(()=>{
    window.searchClosed=false;
    document.querySelector('.tl-search').addEventListener('close',()=>{window.searchClosed=true},{once:true});
   });
   if(i===3)await page.locator('[data-dismiss]').click();
   else await page.keyboard.press('Escape');
   await page.waitForSelector('[data-search]:focus');
   await page.keyboard.press('Tab');
   await page.waitForFunction(()=>window.searchClosed===true,null,{timeout:2500});
   assert.equal(await page.locator('[data-search]:focus').count(),0,'Tab must leave search after close '+i);
   assert.equal(await page.locator('[data-dark]:focus').count(),1,'Tab should move to theme '+i);
   await page.keyboard.press('Shift+Tab');
   assert.equal(await page.locator('[data-search]:focus').count(),1,'Reverse focus order '+i);
  }
  await visit('/read/D07/?lang=en');
  const trigger=page.locator('.ed-code');
  await trigger.focus();await page.keyboard.press('Enter');
  const dialog=page.locator('.ed-qr[open]');
  await dialog.waitFor();
  assert.equal(await dialog.locator('a').getAttribute('href'),origin+'/read/when-is-ai-good-enough/');
  assert.ok(await dialog.locator('img').evaluate(async e=>{await e.decode();return e.naturalWidth>100}));
  await page.keyboard.press('Escape');await page.waitForSelector('.ed-code:focus');
  await toggle();await trigger.click();
  assert.match(await dialog.locator('img').getAttribute('alt'),/扫码/);
  await page.keyboard.press('Escape');
 });
 await run('English swim and revenue calculations, form edits and labels',async()=>{
  for(const [path,amt] of [['/swim/','150'],['/sales/','12345']]){
   await visit(path+'?lang=en');
   const field=page.locator('.tool input').first();await field.fill(amt);
   assert.doesNotMatch(await page.locator('.tool').innerText(),/\p{Script=Han}/u);
   await toggle();assert.equal(await field.inputValue(),amt);await toggle();
   assert.doesNotMatch(await page.locator('.tool').innerText(),/\p{Script=Han}/u)
  }
 });
 await moduleChecks({page,visit,layout,run,toggle});
 await page.setViewportSize({width:844,height:390});
 for(const lang of ['en','zh'])for(const path of ['/','/southbound/']){
  const name='landscape-'+(path.split('/')[1]||'home')+'-'+lang;
  await run(name,async()=>{
   await visit(path+'?lang='+lang);await layout(name);await checkBrand(name);
   if(path==='/southbound/'){
    const buttons=page.locator('.navinner nav a');assert.equal(await buttons.count(),6);
    assert.ok(await buttons.evaluateAll(items=>items.every(a=>{
     const r=a.getBoundingClientRect();
     return r.top>=0&&r.bottom<=innerHeight+1&&r.width>=44&&r.height>=44&&
      a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    })));
   }
  });
 }
 await roadChecks({browser,page,visit,layout,run,toggle,out,origin,screens});
 const pages=JSON.parse(read('rendered/v3/map.json'));
 const sitemap=await context.request.get(origin+'/sitemap.xml'),robots=await context.request.get(origin+'/robots.txt');
 const listed=[...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
 const indexed=['/','/research/homicide/','/about/','/research/','/work/','/methods/','/work/review/','/work/source-notes/',
  '/read/revenue-and-cost-definitions/','/read/comparing-time-spent-on-work/'].sort();
 assert.equal(sitemap.status(),200);assert.equal(robots.status(),200);
 assert.deepEqual(listed.sort(),indexed);assert.equal(await robots.text(),read('rendered/robots.txt','utf8'));
 for(const {path:p} of pages)await run('language '+p,async()=>{
  const r=await visit(p+'?lang=en');
  const fields=await page.evaluate(()=>[
   document.querySelector('link[rel=canonical]')?.href,document.querySelector('meta[property="og:url"]')?.content,
   ...['robots','googlebot'].map(name=>document.querySelector('meta[name='+name+']')?.content||'')]);
  const tag=r.headers()['x-robots-tag']||'',expect=indexed.includes(p)?'':'noindex,nofollow,noarchive';
  console.log('CHECKURL',JSON.stringify([p,r.status(),tag,...fields,listed.includes(p)]));
  assert.deepEqual(fields,['https://tianliao.me'+p,'https://tianliao.me'+p,expect,expect]);
  assert.equal(tag.replaceAll(' ',''),expect);
  for(const lang of ['en','zh','en','zh']){
   assert.ok((await page.locator('html').getAttribute('lang')).startsWith(lang));
   assert.deepEqual((await page.locator('#tl-nav a').allTextContents()).map(x=>x.trim()),lang==='en'?['Work','Research','Tools','Family','About','Private']:['工作','研究','工具箱','家庭','关于','私人专区']);
   await toggle()
  }
  await page.reload();assert.equal(await page.locator('html').getAttribute('lang'),'en');
 });
 for(const row of JSON.parse(read('rendered/collection.json')).filter(x=>x.slug)){
  const anchor=['D22','D07'].includes(row.id)?'evidence':'main';
  await run('legacy '+row.id,async()=>{
   const suffix='?lang=en&x=%2B%20%2F&x=two#'+anchor;
   const r=await visit('/read/'+row.id+'/'+suffix);assert.equal(page.url(),origin+row.reader+suffix);
   const src=r.request().redirectedFrom();
   assert.ok(src&&!src.redirectedFrom());const old=await src.response();assert.equal(old.status(),301);
   console.log('CHECK301',JSON.stringify([row.id,'/read/'+row.id+'/'+suffix,old.status(),old.headers().location,page.url().slice(origin.length),r.status()]));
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
