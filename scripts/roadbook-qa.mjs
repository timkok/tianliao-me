import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';

// Visible geometry, hit testing and state changes on the actual roadbook, including its fixed dock.
export async function roadChecks({browser,page,visit,layout,run,toggle,out,origin,screens}){
 const results=[];
 async function inspect(name,dock,lang){
  const record=await page.evaluate(({dock,lang})=>{
   const $=s=>document.querySelector('#roadbook '+s),box=e=>e.getBoundingClientRect();
   const nav=$('.navinner nav'),hero=$('.hero'),title=$('.hero h1'),saved=$('.favorite');
   const error=[],links=[...nav.querySelectorAll('a')];
   const fail=(cond,msg)=>{if(!cond)error.push(msg)};
   const inside=(a,b)=>a.top>=b.top-1&&a.left>=b.left-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1;
   const viewport={left:0,right:innerWidth,top:0,bottom:innerHeight};
   const geometry=e=>[box(e).x,box(e).y,box(e).width,box(e).height].map(Math.round);
   const hit=e=>{const r=box(e);return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
   const textBox=e=>{const range=document.createRange();range.selectNodeContents(e);return [...range.getClientRects()].filter(r=>r.width>0)};
   const label=dock?'small':'span';
   const target=document.documentElement.hasAttribute('data-tl-big')?52:44;
   const largeEnough=r=>r.width>=target-.01&&r.height>=target-.01;
   // Measure the text against the nearest opaque background. Only flat mobile dark surfaces are covered.
   const contrast=[];
   if(innerWidth<=430&&document.documentElement.dataset.theme==='dark'){
    const rgba=s=>s.match(/[\d.]+/g)?.map(Number)||[];
    const luma=rgb=>rgb.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
     .reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
    const samples=[...links.map(e=>[e.hash,e.querySelector(label)]),
     ['date',$('.hero [data-depart]')],['title',title],['hint',$('.dateline small')],['export',$('.export')]];
    for(const [key,e] of samples){
     const fg=getComputedStyle(e).color;
     let surface=e;
     while(surface&&rgba(getComputedStyle(surface).backgroundColor)[3]===0)surface=surface.parentElement;
     const bg=surface&&getComputedStyle(surface).backgroundColor;
     if(!bg||!/^rgb\(/.test(bg)||!/^rgb\(/.test(fg)){error.push('unmeasured contrast '+key);continue}
     const [lo,hi]=[luma(rgba(fg)),luma(rgba(bg))].sort((a,b)=>a-b);
     const ratio=(hi+.05)/(lo+.05);
     contrast.push([key,fg,bg,+ratio.toFixed(2)]);
     fail(ratio>=4.5,'low contrast '+key);
    }
   }
   fail(links.length===6,'six items');
   fail(nav.querySelectorAll('[aria-current=page]').length===1,'active');
   fail(inside(box(nav),viewport),'navigation outside viewport');
   if(dock)fail(getComputedStyle(nav).position==='fixed'&&Math.abs(box(nav).bottom-innerHeight)<=1,'bottom alignment');
   links.forEach(e=>{
    const text=e.querySelector(label),r=box(e),tag=e.hash;
    fail(inside(r,viewport)&&hit(e)&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),'hit '+tag);
    fail(largeEnough(r),'target '+target+' '+tag);
    fail(box(text).width>0&&inside(box(text),r)&&textBox(text).every(t=>inside(t,r)),'label '+tag);
    if(dock)fail(box(e.querySelector('svg')).height>0&&inside(box(e.querySelector('svg')),r),'icon '+tag);
   });
   if(hero&&title){
    const lines=textBox(title);
    fail(title.textContent.trim()===(lang==='en'?'Southbound':'一路向南')&&lines.length===1&&inside(lines[0],box(hero))
     &&lines[0].left>=box(title).left-1&&lines[0].right<=box(title).right+1,'title split or clipped');
    const parts=['.hand','h1','.tagline','.dateline','.heroActs'].map(s=>hero.querySelector(s));
    parts.forEach((el,i)=>{
     fail(inside(box(el),box(hero))&&inside(box(el),{...viewport,top:-Infinity,bottom:Infinity}),'outside hero '+el.className);
     if(i)fail(box(parts[i-1]).bottom<=box(el).top+1,'overlap '+el.className)
    });
    for(const el of hero.querySelectorAll('.dateline span,.dateline input,.dateline small,.heroActs .btn')){
     fail(inside(box(el),box(hero))&&el.scrollWidth<=el.clientWidth+2,'clipped hero child '+el.tagName);
     if(el.matches('.btn,input'))fail(box(el).height>=43.99,'short action');
    }
   }
   for(const e of [saved,$('.export')])fail(inside(box(e),viewport)&&hit(e)&&largeEnough(box(e)),'toolbar '+e.className);
   const t=saved.querySelector('span');
   if(box(t).width>0)fail(textBox(t).length===1&&inside(box(t),box(saved)),'Saved wrap');
   if(dock)fail(parseFloat(getComputedStyle(document.body).paddingBottom)>=box(nav).height,'footer reserve');
   return {error,contrast,target,nav:geometry(nav),links:links.map(e=>[e.hash,...geometry(e)]),title:geometry(title),hero:geometry(hero),
    actions:geometry($('.heroActs')),saved:geometry(saved),reserve:getComputedStyle(document.body).paddingBottom};
  },{dock,lang});
  results.push({name,...record});writeFileSync(out+'/roadbook.json',JSON.stringify(results,null,2));
  console.log('ROAD',name,JSON.stringify(record));assert.deepEqual(record.error,[],name+' '+record.error.join(' '));
 }
 for(const width of [320,375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:width<500?844:1000});
  for(const lang of ['en','zh'])await run('road '+width+' '+lang,async()=>{
   await visit('/southbound/?lang='+lang);
   const nav=page.locator('#roadbook .navinner nav');
   await inspect('regular-'+lang+'-'+width,width<=860,lang);
   if(width<=860){
    for(const i of [1,2,3,4,5,0]){
     const tab=nav.locator('a').nth(i);const hash=await tab.getAttribute('href');
     await tab.click();
     await page.waitForFunction(h=>location.hash===h&&document.querySelector('#roadbook nav a[aria-current=page]')?.getAttribute('href')===h,hash);
     assert.equal(await nav.locator('a[aria-current]').count(),1);
     assert.equal(await tab.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),true);
     assert.ok(await page.locator('#content').evaluate(el=>el.innerText.length>15));
     const overflow=await page.evaluate(()=>{
      if(document.documentElement.scrollWidth<=innerWidth)return [];
      const bad=[...document.querySelectorAll('#content *')].filter(el=>{
       const r=el.getBoundingClientRect();
       return r.width&&(r.left< -1||r.right>innerWidth+1)&&!el.closest('.datebar,.chips:not(.type)');
      });
      return [document.documentElement.scrollWidth,...bad.slice(0,9).map(el=>[el.tagName,el.className?.baseVal||el.className,Math.round(el.getBoundingClientRect().right)])]
     });
     assert.deepEqual(overflow,[],hash+' overflow '+JSON.stringify(overflow));
    }
   }
   for(const target of await page.locator('#roadbook .heroActs .btn').all()){
    await target.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    assert.ok(await target.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}));
   }
   await page.locator('#roadbook .heroActs [data-act=map]').click();
   assert.ok(await page.locator('#roadbook dialog[open]').isVisible());
   await page.keyboard.press('Escape');
   await page.locator('#roadbook .heroActs a').click();
   await page.waitForFunction(()=>location.hash.startsWith('#day-'));
   await page.goBack();await page.locator('#roadbook .hero h1').waitFor();
  });
 }
 await page.setViewportSize({width:320,height:844});
 for(const [theme,lang,big] of [['light','en',false],['dark','zh',false],['light','en',true],['dark','en',true]]){
  const name='road-'+(big&&theme==='light'?'large':theme)+(big&&theme==='dark'?'-large':'')+'-'+lang+'-320';
  await run(name,async()=>{
   await visit('/southbound/?lang='+lang);
   if((await page.locator('html').getAttribute('data-theme')==='dark')!==(theme==='dark'))await page.locator('[data-dark]').click();
   const b=page.locator('[data-tl-large]');
   if((await b.getAttribute('aria-pressed')==='true')!==big)await b.click();
   await page.evaluate(()=>scrollTo(0,0));
   await layout(name);await inspect(name,true,lang);
   if(big)for(const b of await page.locator('#roadbook .heroActs .btn,#roadbook .export').all())assert.ok((await b.boundingBox()).height>=52);
   const tab=page.locator('.navinner nav a').nth(1);await tab.focus();await page.keyboard.press('Enter');
   await page.waitForFunction(()=>location.hash==='#compare');
  })
 }
 await run('roadbook exports and local-only example',async()=>{
  await visit('/southbound/?lang=zh');
  for(const selector of ['[data-tl-large]','[data-dark]']){
   const b=page.locator(selector);if(await b.getAttribute('aria-pressed')==='true')await b.click();
  }
  const date=page.locator('.hero [data-depart]'),menu=page.locator('[data-act=export]');
  assert.equal(await date.inputValue(),'');
  await menu.click();await page.locator('[data-act=ics]').click();assert.ok(await page.locator('#modal[open]').isVisible());
  assert.equal(await page.locator('#modal [data-depart]:focus').count(),1);
  await page.keyboard.press('Escape');
  await date.fill('2035-05-18');await toggle();assert.equal(await date.inputValue(),'2035-05-18');
  assert.ok(!page.url().includes('2035-05-18'));
  const star=page.locator('#roadbook [data-act^="star:"]').first();
  await star.click();await page.reload();assert.equal(await star.getAttribute('aria-pressed'),'true');
  assert.equal(await date.inputValue(),'2035-05-18');await star.click();
  const get=async action=>{
   await menu.click();const ready=page.waitForEvent('download',{timeout:12000});await page.locator('[data-act='+action+']').click();
   return readFile(await (await ready).path(),'utf8');
  };
  const ics=await get('ics');
  assert.match(ics,/BEGIN:VCALENDAR/);assert.equal(ics.match(/BEGIN:VEVENT/g)?.length,8);assert.match(ics,/20350518/);
  await date.fill('');await date.dispatchEvent('change');await page.reload();assert.equal(await date.inputValue(),'');
  const offline=await get('offline');assert.match(offline,/data:text\/css/);assert.ok(!offline.includes('2035-05-18'));
  await page.evaluate(()=>addEventListener('beforeprint',()=>{window.printedArticles=document.querySelectorAll('#paper article').length},{once:true}));await page.emulateMedia({media:'print'});const pdf=await page.pdf({format:'A4',printBackground:true});
  assert.ok(pdf.length>15000);assert.ok(await page.evaluate(()=>window.printedArticles)>=8);
  await page.emulateMedia({media:'screen'});
  console.log('EXPORTS',JSON.stringify({icsEvents:8,offlineBytes:Buffer.byteLength(offline),pdfBytes:pdf.length}));
 });
 // A dialog date must refresh the guide even if the visitor closes it with Escape.
 // Inspect the offline app's embedded preferences, not just the outer base64 HTML.
 for(const combined of [false,true]){
  await run('roadbook '+(combined?'combined':'original')+' nine-day export and date removal',async()=>{
   await visit('/southbound/?lang=en&qa='+(combined?'combined#compare':'original'));
   const act=name=>page.locator('#roadbook [data-act="'+name+'"]').first();
   if(!combined)await act('length:9').click();
   else {
    await act('wv:coastLate:1').click();
    await act('wv:coastPalace:1').click();
    await page.locator('.wday').first().evaluate(el=>el.open=true);
   }
   const menu=page.locator('#roadbook #header [data-act="'+(combined?'wexport':'export')+'"]');
   const dates=page.locator(combined?'.wday summary span:first-child':'.carddate');
   const dialog=page.locator('#roadbook #modal');
   const edit=async value=>{
    await menu.click();
    await page.waitForFunction(()=>!/\p{Script=Han}/u.test(document.querySelector('#roadbook #modal').textContent));
    await dialog.locator('[data-depart]').fill(value);
    await dialog.locator('[data-depart]').dispatchEvent('change');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('#roadbook #modal').open);
    await page.waitForFunction(()=>document.activeElement?.matches('#roadbook #header [data-act="export"],#roadbook #header [data-act="wexport"]'));
   };
   const download=async key=>{
    await menu.click();
    const ready=page.waitForEvent('download',{timeout:15000});
    await act(key).click();
    return readFile(await (await ready).path(),'utf8');
   };
   const departure='2036-02-28';
   await edit(departure);
   assert.match(await dates.nth(0).textContent(),/02\.28/);
   assert.match(await dates.nth(1).textContent(),/02\.29/);
   if(combined)assert.equal(await page.locator('.wday').first().evaluate(el=>el.open),true);
   await toggle();await toggle();
   const ics=await download(combined?'wcal':'ics');
   assert.equal(ics.match(/BEGIN:VEVENT/g)?.length,9);
   assert.ok(ics.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
   for(let i=0;i<9;i++){
    const ymd=new Date(Date.parse(departure)+86400000*i).toISOString().slice(0,10).replaceAll('-','');
    assert.ok(ics.includes((combined?'DTSTART;VALUE=DATE:':'DTSTART:')+ymd));
   }
   if(combined){
    const csv=await download('wcsv');
    assert.equal(csv.trim().split('\r\n').length,82);
    assert.match(csv,/2036-02-29/);
   }
   await edit('');
   assert.doesNotMatch(await dates.first().textContent(),/02\.28/);
   assert.ok(!page.url().includes(departure));
   const html=await download(combined?'woff':'offline');
   assert.match(html,/<meta name="viewport" content="width=device-width,initial-scale=1">/);
   const encoded=html.match(/data:text\/javascript;charset=utf-8;base64,([\w/+]+=*)/);
   assert.ok(encoded);
   const js=Buffer.from(encoded[1],'base64').toString('utf8');
   assert.ok(!js.includes(departure));
   const opts=JSON.parse(js.slice(js.lastIndexOf('})(')+3,-2));
   assert.equal(opts.depart,'');assert.equal(opts.openWeave,combined);
   if(combined){
    assert.ok(opts.coastPalace&&opts.coastLate);
    assert.doesNotMatch(await download('wcsv'),/2036-02-28/);
   }
   await page.evaluate(()=>addEventListener('beforeprint',()=>{
    const paper=document.querySelector('#paper');
    window.exportPaper=[paper.querySelectorAll('article').length,!/02\.28|2036-02-28/.test(paper.textContent)];
   },{once:true}));
   const pdf=await page.pdf({format:'A4',printBackground:true});
   assert.ok(pdf.length>15000);
   assert.deepEqual(await page.evaluate(()=>window.exportPaper),[combined?3:9,true]);
   if(combined){await act('wv:coastLate:0').click();await act('wv:coastPalace:0').click()}
   else await act('length:8').click();
   console.log('ROAD9',JSON.stringify({combined,icsEvents:9,cleared:true,pdfBytes:pdf.length,offlineBytes:Buffer.byteLength(html)}));
  });
 }

 await run('roadbook optional hotel examples, local choices and translated booking checks',async()=>{
  await visit('/southbound/?lang=en&qa=stay#stay');
  const act=k=>page.locator('#roadbook [data-act="'+k+'"]').first();
  const check=async(total,award,rate)=>{
   assert.equal((await page.locator('#roadbook .digits').textContent()).trim().split(' ')[0],total);
   assert.equal(await act('calc:award').getAttribute('aria-checked'),String(award));
   assert.equal(await act('calc:rate').getAttribute('aria-checked'),String(rate));
   assert.equal((await page.locator('#roadbook .hstay h4').nth(1).textContent()).includes('Hyatt House'),rate);
  };
  await act('length:8').click();
  await check('63,500',false,false);
  await page.waitForFunction(()=>!/\p{Script=Han}/u.test(document.querySelector('#roadbook .calc').textContent));
  await act('calc:award').click();await check('43,500',true,false);
  await act('calc:rate').click();await check('63,500',true,true);
  await toggle();await check('63,500',true,true);
  await page.reload();await check('63,500',true,true);
  await act('calc:award').click();await check('83,500',false,true);
  await act('calc:rate').click();await check('63,500',false,false);
  await toggle();
  await visit('/southbound/?lang=en&qa=todo#todo');
  await page.waitForFunction(()=>[...document.querySelectorAll('#roadbook .checklist label')].length>0&&
    [...document.querySelectorAll('#roadbook .checklist label')].every(el=>!/\p{Script=Han}/u.test(el.textContent)));
 });
 await run('touch navigation and review control',async()=>{
  const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
  try{
   await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin&&!new URL(r.request().url()).pathname.startsWith('/members/')?r.continue():r.abort());
   const touch=await ctx.newPage();touch.setDefaultTimeout(5500);
   await touch.goto(origin+'/southbound/?lang=en');
   for(const i of [1,2,3,4,5,0]){
    const a=touch.locator('.navinner nav a').nth(i);await a.tap();
    await touch.waitForFunction(i=>document.querySelectorAll('.navinner nav a')[i]?.getAttribute('aria-current')==='page',i);
   }
   await touch.goto(origin+'/work/?lang=en');const slider=touch.locator('#v-min');await slider.scrollIntoViewIfNeeded();
   const r=await slider.boundingBox();await touch.touchscreen.tap(r.x+r.width*.7,r.y+r.height/2);
   const value=await slider.inputValue();assert.ok(Number(value)>=18&&Number(value)<=24);
   await touch.locator('[data-lang-toggle]').tap();assert.equal(await slider.inputValue(),value);
   assert.equal(await touch.locator('#v-total').getAttribute('aria-live'),'polite');
   await slider.scrollIntoViewIfNeeded();await touch.screenshot({path:screens+'/review-touch-390.png'});
  }finally{await ctx.close()}
 });
}
