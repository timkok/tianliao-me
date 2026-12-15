// Compact, labeled contact sheets for human review. Keep the unscaled PNGs as primary evidence.
import {chromium} from 'playwright';
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
const out=process.env.TL_QA||'qa-preview';
const root=out+'/screenshots';
const widths=[320,375,390,430,768,1024,1440,1920];
mkdirSync(out+'/review',{recursive:true});
const browser=await chromium.launch();
const page=await browser.newPage();
async function sheet(name,items,cols,w){
 const src=items.filter(s=>existsSync(root+'/'+s+'.png'));
 if(!src.length)return;
 await page.setViewportSize({width:cols*(w+8),height:10});
 let html='<style>body{margin:0;background:#d8dde5;display:grid;grid-template-columns:repeat('+cols+',1fr)}figure{margin:4px}img{width:100%;display:block}figcaption{font:600 14px sans-serif;color:#1b2434;padding:4px 0}</style>';
 for(const key of src){
  const data=readFileSync(root+'/'+key+'.png').toString('base64');
  html+='<figure><figcaption>'+key+'</figcaption><img src="data:image/png;base64,'+data+'"></figure>';
 }
 await page.setContent(html);
 const jpg=await page.screenshot({fullPage:true,type:'jpeg',quality:74,path:out+'/review/'+name+'.jpg'});
 // An inline preview of public pages only. Chunked for clients with line-length limits.
 const text=jpg.toString('base64');
 for(let i=0;i<text.length;i+=6000)console.log('SHEET',name,i,text.slice(i,i+6000));
}
try{
 for(const p of ['home','work','about','research','southbound']){
  await sheet(p+'-mobile',widths.slice(0,4).map(n=>p+'-'+n),4,260);
  await sheet(p+'-wide',widths.slice(4).map(n=>p+'-'+n),2,550);
 }
 await sheet('landscape',['landscape-home-en','landscape-home-zh','landscape-southbound-en','landscape-southbound-zh'],2,530);
 await sheet('mobile-zh',['home','work','research','about','southbound'].map(p=>p+'-320-zh'),5,235);
 await sheet('options',['menu-320-en','menu-320-zh','southbound-dark-320','road-large-en-320','road-dark-zh-320','road-light-en-320'],3,286);
 await sheet('modules',['lab-compare-390','life-example-390','pdf-merged-390','photo-export-390','energy-390','summer-list-390','pittsburgh-390','review-touch-390'],4,260);
 await sheet('additional',['photo-en-390','road-dark-large-en-320','filters-selected-320','filters-selected-390'],4,266);
 await sheet('tools',['benefits-en-320','summer-en-320','time-en-320','live-en-320','sample-size-zh-320','chart-zh-320'],3,270);
}finally{await browser.close()}
