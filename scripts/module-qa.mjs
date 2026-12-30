/* These flows require real ES modules, canvas, downloads and PDF generation. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
export async function moduleChecks({page,visit,layout,run,toggle}){
 const $=s=>page.locator(s);
 const download=async s=>{
  const pending=page.waitForEvent('download',{timeout:10000});await $(s).first().click();
  const f=await pending;return readFile(await f.path())
 };
 await page.setViewportSize({width:390,height:844});
 await run('Lab sample comparisons, tab persistence and CSV',async()=>{
  await visit('/lab/?lang=en');
  await $('[data-do=compare]').first().click();
  const chosen=$('.rail [data-do=tab][data-index="1"]');
  assert.equal(await chosen.getAttribute('aria-pressed'),'true');
  await toggle();assert.equal(await chosen.getAttribute('aria-pressed'),'true');await toggle();
  assert.ok((await download('[data-do=csv]')).length>40);
  await layout('lab-compare-390')
 });
 await run('Life example, record and undo a fictional reimbursement',async()=>{
  await visit('/life/?lang=en');
  await $('.rail [data-do=tab][data-index="1"]').click();
  const index=await $('[data-do=post]').first().getAttribute('data-index');
  await $('[data-do=post]').first().click();
  const undo=$('[data-do=undo][data-index="'+index+'"]');await undo.waitFor();
  await toggle();await undo.click();await $('[data-do=post][data-index="'+index+'"]').waitFor();
  await toggle();assert.ok((await download('[data-do=csv]')).length>40);
  await layout('life-example-390')
 });
 for(const [path,tab] of [['lab',2],['life',4]])await run(path+' unsaved fields survive two switches',async()=>{
  await visit('/'+path+'/?lang=en');
  await $('.rail [data-do=tab][data-index="'+tab+'"]').click();
  const field=$('form[data-kind=decision] [name=subject]');
  await field.fill('Example · 123');
  for(let i=0;i<2;i++){await toggle();assert.equal(await field.inputValue(),'Example · 123')}
 });
 // Use only the synthetic local workspaces. Keep the prior suite's demo state intact.
 const tab=async i=>{
  const target=$('.rail [data-do=tab][data-index="'+i+'"]');
  // Changing weight on hover can move the last tab to a new row before mousedown.
  const bounds=()=>$('.rail [data-do=tab]').evaluateAll(buttons=>buttons.map(b=>
   [b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight]));
  const before=await bounds();
  await target.click();
  assert.equal(await target.getAttribute('aria-pressed'),'true','Expected demo tab '+i);
  assert.deepEqual(await bounds(),before,'Tabs moved during selection of '+i);
 };
 const fits=async selector=>{
  const measurements=await $(selector).evaluateAll(items=>items.map(el=>{
   const style=getComputedStyle(el),canvas=document.createElement('canvas').getContext('2d');
   const room=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
   const labels=el.options?[...el.options].map(opt=>opt.textContent):[el.placeholder];
   const families=[style.fontFamily];
   if(el.matches('[data-proj]'))families.push('"DejaVu Sans",sans-serif');
   const widths=families.flatMap(family=>{
    canvas.font=[style.fontWeight,style.fontSize,family].join(' ');
    return labels.map(text=>canvas.measureText(text).width);
   });
   return {room,needed:Math.ceil(Math.max(...widths)),
    height:el.getBoundingClientRect().height,font:parseFloat(style.fontSize)};
  }));
  assert.ok(measurements.length&&measurements.every(m=>m.room>=m.needed&&m.height>=44&&m.font>=16),JSON.stringify(measurements));
 };
 for(const width of [320,375])await run('Demo labels, filtering and original text at '+width,async()=>{
  await page.setViewportSize({width,height:812});
  await visit('/lab/?lang=en');
  const keys=['public-demo-v1-lab','public-demo-v1-life'];
  const saved=await page.evaluate(keys=>keys.map(key=>localStorage.getItem(key)),keys);
  try{
   const filters=$('[data-filter]');
   assert.deepEqual(await filters.evaluateAll(items=>items.map(el=>el.getAttribute('aria-label'))),['All programs','All reviews','All models']);
   await fits('.filters select,.filters input');
   assert.doesNotMatch(await $('[data-body]').textContent(),/[\u4e00-\u9fff]/);
   const picks=['Decision Science','待核实','Gemini'];
   for(const [i,item] of picks.entries())await filters.nth(i).selectOption(item);
   for(let i=0;i<2;i++){
    await toggle();
    assert.deepEqual(await filters.evaluateAll(items=>items.map(el=>el.value)),picks);
    assert.equal(await $('[data-result]:visible').count(),1);
    assert.match(await $('[data-body] [role=status]').innerText(),/Decision Science.*Gemini/);
   }
   await $('.filters').evaluate(el=>el.scrollIntoView({block:'center'}));
   await layout('lab-filters-'+width);
   for(const filter of await filters.all())await filter.selectOption('');
   await $('[data-query]').fill('Coverage rates');
   assert.equal(await $('[data-result]:visible').count(),1);
   await $('[data-result]:visible [data-do=compare]').press('Enter');
   await fits('[data-proj]');
   assert.match(await $('main pre').first().textContent(),/34 qualifying/);
   await tab(2);assert.match(await $('[data-body] .banner').first().innerText(),/Current evidence · Coverage rates/);
   await tab(4);assert.doesNotMatch(await $('[data-body]').textContent(),/[\u4e00-\u9fff]/);
   await tab(3);
   const note='餐饮福利';
   await $('[name=heading]').fill('预计 1 · 额度');
   await $('[name=text]').fill(note);
   await $('[data-kind=prompt] button').click();
   await toggle();await toggle();
   assert.equal(await $('[data-body] pre').first().textContent(),note);
   assert.match(await $('[data-body] h2').first().textContent(),/^预计 1 · 额度/);
   const backup=JSON.parse((await download('[data-do=export]')).toString());
   assert.equal(backup.records.prompts[0].text,note);
   assert.equal(backup.records.projects[0].name,'市场准入 · 覆盖率预测');
   await visit('/life/?lang=en');
   assert.match(await $('[data-body]').innerText(),/Spruce · Primary/);
   assert.doesNotMatch(await $('[data-body]').textContent(),/[\u4e00-\u9fff]/);
   await tab(1);
   const pool=$('[data-kind=entry] [name=pool]');
   await $('[data-body] summary').first().click();
   await pool.selectOption('2');
   await toggle();assert.equal(await pool.inputValue(),'2');
   await toggle();assert.equal(await pool.inputValue(),'2');
   assert.equal(await pool.locator('option:checked').innerText(),'Travel credit');
   await tab(4);assert.match(await $('[data-body] .banner').first().innerText(),/^Cloud Notes/);
   await tab(3);
   await $('[data-kind=task] [name=name]').fill(note);
   await $('[data-kind=task] button').click();
   await toggle();await toggle();
   assert.equal(await $('.row h3').filter({hasText:note}).count(),1);
   await visit('/life/?lang=en');await tab(3);
   assert.equal(await $('.row h3').filter({hasText:note}).count(),1);
   await $('[data-kind=task]').evaluate(el=>el.scrollIntoView({block:'center'}));
   await layout('life-labels-'+width);
  }finally{
   await page.evaluate(([keys,saved])=>keys.forEach((key,i)=>saved[i]===null?localStorage.removeItem(key):localStorage.setItem(key,saved[i])),[keys,saved]);
   await page.setViewportSize({width:390,height:844});
  }
 });
 await run('Demo keyboard order and correction of a draft credit',async()=>{
  const tabs=$('.rail [data-do=tab]');
  const focused=el=>el.evaluate(node=>document.activeElement===node);
  await page.setViewportSize({width:375,height:812});
  try{
   for(const app of ['lab','life']){
    await visit('/'+app+'/?lang=en');
    await tabs.nth(2).press('Enter');
    assert.ok(await focused(tabs.nth(2)));
    await page.keyboard.press('Tab');
    assert.ok(await focused(tabs.nth(3)));
    await page.keyboard.press('Space');
    assert.ok(await focused(tabs.nth(3)));
    const draft=$(app==='lab'?'[name=heading]':'[data-kind=task] [name=name]');
    await draft.fill('Draft 1');
    await tabs.nth(3).press('Enter');
    assert.equal(await draft.inputValue(),'Draft 1');
    await tabs.nth(1).press('Enter');
    if(app==='lab'){
     const project=$('[data-proj]');
     await project.focus();await project.selectOption('1');
     assert.ok(await focused(project));
     assert.equal(await project.inputValue(),'1');
    }
   }
   const stored=()=>page.evaluate(()=>localStorage.getItem('public-demo-v1-life'));
   const before=await stored();
   const field=name=>$('[data-kind=entry] [name='+name+']');
   const quick=$('[data-do=quick]');
   await quick.press('Enter');
   assert.ok(await focused(field('name')));
   await field('name').fill('Coffee');
   await quick.press('Space');
   assert.ok(await focused(field('name')));
   assert.equal(await field('name').inputValue(),'Coffee');
   for(const [key,val] of Object.entries({name:'Coffee',spent:'25',amount:'10',paid:'15'}))await field(key).fill(val);
   await $('[data-kind=entry] button').click();
   const error=$('#life-amount-error');
   assert.equal(await field('paid').getAttribute('aria-invalid'),'true');
   assert.equal(await field('paid').getAttribute('aria-describedby'),'life-amount-error');
   assert.ok(await focused(field('paid')));
   assert.match(await error.innerText(),/cannot exceed/);
   await toggle();assert.match(await error.innerText(),/到账不能高于/);
   await toggle();assert.equal(await field('name').inputValue(),'Coffee');
   assert.equal(await field('amount').inputValue(),'10');
   assert.equal(await field('paid').inputValue(),'15');
   await field('paid').fill('6');
   assert.equal(await error.count(),0);
   assert.equal(await stored(),before);
   await tabs.first().press('Enter');
   for(const action of ['post','done']){
    const list=$('[data-do='+action+']');
    const neighbor=await list.nth(1).getAttribute('data-index');
    await list.first().press('Enter');
    assert.ok(await focused(list.first()));
    assert.ok(await list.first().evaluate(node=>{
     const r=node.getBoundingClientRect();
     return r.top>=6&&r.bottom<=innerHeight-6;
    }));
    assert.equal(await list.first().getAttribute('data-index'),neighbor);
    assert.match(await list.first().getAttribute('aria-describedby'),/^life-(entry|task)-/);
   }
  }finally{await page.setViewportSize({width:390,height:844})}
 });
 await run('PDF examples, generated PDF download, re-import and merge',async()=>{
  await visit('/pdf/?lang=en');await $('#samples').click();
  await $('#images .generate:enabled').waitFor();const files=await $('#images .files > *').count();
  assert.ok(files>=1);await toggle();assert.equal(await $('#images .files > *').count(),files);await toggle();
  assert.equal(await $('.ed-crumb').getAttribute('aria-label'),'Breadcrumb');
  assert.equal(await $('#images .queue-head h2').textContent(),'2 images · 2 pages');
  assert.match(await $('#images .files .rotate').first().getAttribute('aria-label'),/^Rotate 90° clockwise /);
  assert.doesNotMatch((await $('#images .file-info p').allTextContents()).join(' '),/\p{Script=Han}/u);
  const custom=$('#images .filename');
  assert.match(await custom.inputValue(),/^photos-/);
  await custom.fill('demo-proof.pdf');await toggle();await toggle();
  assert.equal(await custom.inputValue(),'demo-proof.pdf');
  await $('#images .generate').click();
  const pdf=await download('#images .result a');assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
  // File names can contain dictionary entries, separators and String.replace patterns.
  const literal='地图 · $&.pdf';
  await custom.fill(literal);
  for(const [i,pages] of ['2 pages','2 页','2 pages'].entries()){
   if(i)await toggle();
   assert.equal(await $('#images .result a').getAttribute('download'),literal);
   assert.ok((await $('#images .result p').textContent()).startsWith(literal+' · '+pages+' · '));
  }
  await $('#merge-tab').click();await $('#merge input[type=file]').setInputFiles(['A','B'].map(name=>({name:name+'.pdf',mimeType:'application/pdf',buffer:pdf})));
  await $('#merge .generate:enabled').click();const merged=await download('#merge .result a');
  assert.equal(merged.subarray(0,5).toString(),'%PDF-');
  assert.equal(await $('#merge .queue-head h2').textContent(),'2 files · 4 pages');
  await layout('pdf-merged-390');
  await $('#merge input[type=file]').setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid')});
  await $('#merge .file-info .error').first().waitFor();
  assert.match(await $('#merge .status').textContent(),/Skipped 1 file\./);
  assert.match(await $('#merge .file-info .error').first().textContent(),/Could not read this PDF/);
  await $('#text-tab').click();await $('#print').click();
  assert.equal(await $('#print-note').textContent(),'Enter a title or some text first.');
  await $('#copy-text').fill('Example\nTwo lines');await toggle();
  assert.equal(await $('#copy-text').inputValue(),'Example\nTwo lines')
 });
 await run('Photo crop, zoom, language, JPEG export and clear',async()=>{
  await visit('/photo/?lang=en');
  const src=await page.evaluate(()=>{
   const el=document.createElement('canvas');el.width=850;el.height=900;
   const ctx=el.getContext('2d');
   for(let i=0;i<900;i+=10)for(let j=0;j<850;j+=10){ctx.fillStyle='hsl('+((i+j)%360)+' 64% 68%)';ctx.fillRect(j,i,10,10)}
   return el.toDataURL().split(',')[1]
  });
  await $('#file').setInputFiles({name:'synthetic-color-grid.png',mimeType:'image/png',buffer:Buffer.from(src,'base64')});
  await $('#single:enabled').waitFor();await $('#zoom').press('ArrowRight');
  const zoom=await $('#zoom').inputValue();await toggle();assert.equal(await $('#zoom').inputValue(),zoom);
  await $('#single').click();const jpg=await download('#save');assert.equal(jpg.readUInt16BE(0),0xffd8);
  await layout('photo-export-390');await toggle();await layout('photo-en-390');await $('#clear').click();assert.ok(await $('#single').isDisabled())
 });
 await run('English energy calculation and invalid charge amount',async()=>{
  await visit('/energy/?lang=en');
  assert.doesNotMatch(await $('.tool').innerText(),/\p{Script=Han}/u);
  const charge=$('.tool input').nth(2);await charge.fill('900');
  assert.match(await $('.tool article').innerText(),/cannot exceed/);
  await charge.fill('125');await toggle();assert.equal(await charge.inputValue(),'125');await toggle();
  assert.match(await $('.tool article').innerText(),/Daily average/);await layout('energy-390')
 });
 await run('Pittsburgh English title and summer list disclosure',async()=>{
  await visit('/pittsburgh/?lang=en');assert.match(await page.title(),/Pittsburgh/);
  assert.doesNotMatch(await page.title(),/匹兹堡|三河/);await layout('pittsburgh-390');
  await visit('/summer/list/?lang=en');assert.match(await $('.list-language').innerText(),/original Chinese/);
  assert.equal(await $('main details').count(),47);
  assert.doesNotMatch((await $('main details summary').allTextContents()).join(' '),/\p{Script=Han}/u);
  await $('main details summary').first().click();await toggle();assert.ok(await $('main details').first().evaluate(x=>x.open));
  await toggle();await layout('summer-list-390')
 });
}
