import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {audit,request} from '../scripts/http-audit.mjs';
test('Three variants per stable key, single-hop redirects, preserved queries and index policy',async()=>{
 const r=await audit();
 assert.equal(r.redirects,3*(r.articles+r.legacy));
 assert.equal(r.destinations,r.redirects);
});
test('Contact placeholders and homepage cases',async()=>{
 const c=JSON.parse(read('contact.json'));
 const doc=(await request('/')).body.toString();
 assert.match(doc,/href="\/about\/#contact"/);
 assert.equal(doc.match(/class="tl-case"/g)?.length,3);
 const about=(await request('/about/')).body.toString();
 assert.match(about,/id="contact"/);
 if(!c.linkedin&&!c.email){
  assert.equal(about.match(/<small>Pending<\/small>/g)?.length,4);
  assert.doesNotMatch(about,/href="(?:mailto:|https:\/\/(?:www\.)?linkedin\.com\/in\/)/i)
 }
});
test('Work review outputs always include the assisted total and the 60 minute boundary',async()=>{
 const src=read('rendered/v2/site.js','utf8');
 const calc=runInNewContext(src.slice(0,src.indexOf('(() => {'))+'\ntlReviewText');
 for(let i=0;i<=30;i++){
  const en=calc(i,'en'),zh=calc(i,'zh-CN');
  assert.ok(en.startsWith('+'+i+' min · '+(50+i)+' min total. '));
  assert.ok(zh.includes('共 '+(50+i)+' 分钟。'));
  assert.equal(en.includes('No time saved.'),i>=10);
  assert.equal(zh.includes('没有节省时间。'),i>=10);
  if(i<10)assert.ok(en.endsWith((10-i)+' min saved.'));
  if(i>10)assert.ok(en.endsWith((i-10)+' min longer than manual.'));
 }
 const page=(await request('/work/')).body.toString();
 assert.ok(page.includes(calc(0,'en')));
 assert.match(page,/<output[^>]*aria-atomic="true"[^>]*aria-live="polite"[^>]*id="v-total"/)
});
test('Research search index and catalog retain data provenance without visible project codes',()=>{
 const records=JSON.parse(read('rendered/collection.json'));
 const ctx={window:{}};runInNewContext(read('rendered/v2/index.js','utf8'),ctx);
 for(const x of records){
  if(x.kind==='研究'||x.status==='Research Note'){
   assert.match(x.label_en,/^(Illustrative data|Public data)/);
   assert.match(x.label_zh,/^(示例数据|公开数据)/);
   const hit=ctx.window.tlIndex.find(h=>h[4]===x.id);
   assert.equal(hit[5],x.label_en);assert.equal(hit[6],x.label_zh);
  }
  for(const k of ['name','title_en','title_zh','description_en','description_zh','desc','fulltext','brief'])assert.doesNotMatch(x[k]||'',/\b(?:D|[am]?P|H|R)\d{2}\b/,x.id+' '+k)
 }
});
test('Home header and entry cards keep a current-page state, reduced motion and room for four 44px controls on phones',()=>{
 const css=read('rendered/v3/edition.css','utf8');
 const at=css.indexOf('/* Home polish');
 assert.ok(at>0,'home polish block is built into edition.css');
 const block=css.slice(at);
 assert.match(block,/#tl-nav a\[aria-current\]\{color:var\(--indigo\);font-weight:650\}/);
 assert.match(block,/@media\(max-width:970px\)\{[^@]*#tl-nav a\[aria-current\]\{background:/,'the open phone menu marks the current page');
 assert.match(block,/@media\(prefers-reduced-motion:reduce\)\{\.v-page \.v-gate,\.v-page \.v-gate:hover,\.v-page \.v-gate:hover img\{transform:none\}/);
 // Phone header: logo width is capped at 100vw minus this reserve, which must hold four 44px buttons, the 24px row margin and the 4px gap.
 const reserve=+block.match(/\.tl-bar \.tl-row \.tl-logo img\{width:min\(167px,calc\(100vw - (\d+)px\)\)\}/)[1];
 assert.ok(reserve>=4*44+24+4,'reserve '+reserve);
 assert.match(block,/html:lang\(zh\) \.v-page \.v-gate p\{word-break:keep-all;[^}]*text-wrap:pretty\}/,'Chinese card subtitles break at punctuation, not inside a word');
 const home=read('rendered/index.html','utf8');
 assert.match(home,/class="v-gate" href="\/research\/"/,'the primary work entrance leads to completed research');
 assert.match(home,/class="v-gate green" href="\/family\/"/,'the family entrance remains available');
 assert.match(home,/href="\/work\/"/,'professional work remains reachable from the main navigation');
});
