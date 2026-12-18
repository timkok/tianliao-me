/* These flows require real ES modules, canvas, downloads and PDF generation. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
export async function moduleChecks({page,visit,layout,run,toggle}){
 const $=s=>page.locator(s);
 await (await import('./pdf-studio-qa.mjs')).studioChecks({page,visit,toggle,run});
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
