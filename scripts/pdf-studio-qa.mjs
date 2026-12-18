// Synthetic documents only. Capture requests after the local scripts have loaded.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mkdirSync} from 'node:fs';

export async function studioChecks({page,visit,toggle,run}) {
 await run('PDF Studio • local processing, page edits, raster output and layout',async()=>{
  await visit('/pdf/?lang=en');
  const $=s=>page.locator(s).first(),click=s=>$(s).click();
  const requests=[];
  const watch=r=>{if(/^https?:/.test(r.url()))requests.push(new URL(r.url()).pathname)};
  page.on('request',watch);
  const path=(process.env.TL_QA||'qa-preview')+'/core';
  mkdirSync(path,{recursive:true});
  try {
   await click('#merge-tab');
   await click('#demo');
   await $('#merge .sheet').waitFor();
   await $('#merge-tab').press('ArrowRight');
   assert.equal(await $('#split-tab').getAttribute('aria-selected'),'true');
   await click('#edit-tab');
   for(const width of [1440,768,375,320]){
    await page.setViewportSize({width,height:940});
    for(let i=0;i<2;i++){
     const lang=await page.locator('html').getAttribute('lang');
     await page.evaluate(()=>window.scrollTo(0,0));
     await page.screenshot({path:path+'/pdf-'+width+'-'+lang+'.png',fullPage:true});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
     await toggle();
     await click('[data-dark]');
    }
   }
   await page.setViewportSize({width:1440,height:960});
   await $('.sheet').dragTo(page.locator('.sheet').nth(1));
   await click('[aria-label="Rotate 1"]');
   await click('[aria-label="Duplicate 1"]');
   await click('[aria-label="Delete 1"]');
   await click('[aria-label="Undo"]');
   assert.equal(await page.locator('.sheet').count(),5);
   await click('[aria-label="Redo"]');
   const pdf=async()=>{
    await click('#merge .generate');
    await $('#merge .result a').waitFor();
    const [file]=await Promise.all([page.waitForEvent('download'),click('#merge .result a')]);
    const bytes=await readFile(await file.path());
    await page.evaluate(async data=>{
     const b=new Uint8Array(data);
     if(b[0]===37){
      const doc=await PDFLib.PDFDocument.load(b);
      if(doc.getPageCount()!==4)throw Error('page count');
      const p=doc.getPage(0);
      if((p.getRotation().angle%180?p.getHeight():p.getWidth())!==500)throw Error('rotated geometry');
     }else if(b[0]!==80){
      const img=await createImageBitmap(new Blob([b]));
      if(img.width!==500||img.height!==384)throw Error('image dimensions');
      img.close();
     }
    },Array.from(bytes));
    return file.suggestedFilename();
   };
   assert.match(await pdf(),/\.pdf$/);
   await click('#split-tab');
   await $('#chunk').fill('2');
   assert.match(await pdf(),/\.zip$/);
   await click('#export-tab');
   await $('.editor-grid input').fill('1');
   await $('#dpi').selectOption('72');
   for(const format of ['PNG','JPG']){
    await $('#format').selectOption(format);
    assert.ok((await pdf()).endsWith('.'+format.toLowerCase()));
   }
   await $('.editor-grid input').fill('1,3');
   assert.match(await pdf(),/\.zip$/);
   await click('#compress-tab');
   await $('.editor-grid input').fill('');
   for(const quality of ['72','110','150']){
    await $('#quality').selectOption(quality);
    await pdf();
    assert.match(await $('.delta').textContent(),/%/);
   }
   await click('#reset-all');
   assert.equal(await page.locator('.sheet').count(),0);
   assert.deepEqual(requests,[]);
  } finally {page.off('request',watch)}
 });
}
