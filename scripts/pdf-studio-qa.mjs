// Synthetic documents only. Capture requests after the local scripts have loaded.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mkdirSync} from 'node:fs';

export async function studioChecks({page,visit,toggle,run}) {
 await run('PDF Studio • local processing, page edits, raster output and layout',async()=>{
  await visit('/pdf/?lang=en');
  const $=s=>page.locator(s).first(),click=s=>$(s).click();
  const requests=[];
  const logos=[];
  let resizing=false;
  const watch=r=>{
   if(!/^https?:/.test(r.url()))return;
   // At mobile widths the header switches to the compact local mark.
   // Accept only the static image during layout checks, never during file operations.
   if(resizing && r.url()===new URL('/v3/brand/tl.svg',page.url()).href &&
      r.method()==='GET' && r.resourceType()==='image' && !r.postData()){
    logos.push('tl.svg');
    return;
   }
   requests.push([r.method(),r.resourceType(),new URL(r.url()).pathname]);
  };
  page.on('request',watch);
  const path=(process.env.TL_QA||'qa-preview')+'/core';
  mkdirSync(path,{recursive:true});
  try {
   // Exercise all three photo decoders with generated solid-colour fixtures.
   await page.evaluate(async()=>{
    const c=document.createElement('canvas');
    c.width=100;c.height=60;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#2472cb';ctx.fillRect(0,0,100,60);
    const drop=new DataTransfer();
    for(const ext of ['jpeg','png','webp']){
     const blob=await new Promise(resolve=>c.toBlob(resolve,'image/'+ext));
     drop.items.add(new File([blob],'sample.'+ext,{type:blob.type}));
    }
    document.querySelector('#images .stage').dispatchEvent(new DragEvent('drop',{dataTransfer:drop,cancelable:true}));
   });
   await $('#images .generate:enabled').waitFor();
   assert.equal(await page.locator('#images .files li').count(),3);
   await $('#gap').fill('9');
   await click('#images .rotate');
   await click('#images .later');
   await click('#images .generate');
   await $('#images .result a').waitFor();
   await click('#reset-all');
   await click('#merge-tab');
   await page.evaluate(()=>{
    const transfer=new DataTransfer();
    const block=new Blob([new Uint8Array(1048576)]);
    transfer.items.add(new File(Array(65).fill(block),'large.pdf',{type:'application/pdf'}));
    document.querySelector('#merge .stage').dispatchEvent(new DragEvent('drop',{dataTransfer:transfer,cancelable:true}));
   });
   await $('#merge .status.error').waitFor();
   assert.match(await $('#merge .status').textContent(),/64 MB/);
   await page.evaluate(()=>{
    document.querySelector('#demo').click();
    document.querySelector('#merge .cancel').click();
   });
   await page.waitForFunction(()=>document.querySelector('#merge .status').textContent==='Cancelled');
   await click('#merge-tab');
   await click('#demo');
   await $('#merge .sheet').waitFor();
   await $('#merge-tab').press('ArrowRight');
   assert.equal(await $('#split-tab').getAttribute('aria-selected'),'true');
   await click('#edit-tab');
   assert.deepEqual(requests,[]);
   resizing=true;
   for(const width of [1440,768,375,320]){
    await page.setViewportSize({width,height:940});
    for(let i=0;i<2;i++){
     const lang=await page.locator('html').getAttribute('lang');
     await page.evaluate(()=>window.scrollTo(0,0));
     await page.screenshot({path:path+'/pdf-'+width+'-'+lang+'.png',fullPage:true});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
     const contrast=await page.evaluate(()=>{
      const luminance=rgb=>rgb.match(/[0-9.]+/g).slice(0,3).reduce((sum,c,i)=>{
       const x=Number(c)/255;
       return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
      },0);
      const fg=luminance(getComputedStyle(document.querySelector('#merge .file-info p')).color);
      const bg=luminance(getComputedStyle(document.querySelector('#merge li')).backgroundColor);
      return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
     });
     assert.ok(contrast>=4.5,'File details contrast '+contrast);
     await toggle();
     await click('[data-dark]');
    }
   }
   await page.setViewportSize({width:1440,height:960});
   await page.waitForLoadState('networkidle');
   resizing=false;
   console.log('PDF Studio responsive header images',logos.length);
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
    assert.match(await $('.size-change').textContent(),/%/);
   }
   await click('#reset-all');
   assert.equal(await page.locator('.sheet').count(),0);
   assert.deepEqual(requests,[]);
   console.log('PDF Studio checks passed. HTTP requests during processing:',requests.length);
  } catch(error) {
   console.error('PDF Studio QA',error.message,await $('#merge .status').textContent());
   throw error;
  } finally {page.off('request',watch)}
 });
}
