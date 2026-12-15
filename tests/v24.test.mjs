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
test('Skyline logo: header art keeps its drawn ratio, icon sources stay renderable and both themes match',()=>{
 const brand=f=>read('rendered/v3/brand/'+f,'utf8');
 const size=s=>s.match(/<svg[^>]*width="(\d+)" height="(\d+)" viewBox="([^"]+)"/).slice(1);
 const [w,h,view]=size(brand('bilingual.svg'));
 assert.equal(w,'462','browser-qa expects a 462px intrinsic width');
 const [,,vw,vh]=view.split(' ').map(Number);
 assert.ok(Math.abs(vw/vh-w/h)<0.01,'viewBox ratio matches width/height, so the drawing is not squeezed');
 assert.deepEqual(size(brand('bilingual-inverse.svg')),[w,h,view],'dark header art has the same box');
 const css=read('rendered/v3/edition.css','utf8');
 assert.ok(css.includes(`.tl-bar .tl-logo img{width:clamp(145px,14vw,183px);height:auto;aspect-ratio:${w}/${h};`),'header CSS uses the art ratio');
 const home=read('rendered/index.html','utf8');
 const imgs=home.match(/<img[^>]*src="\/v3\/brand\/bilingual(?:-inverse)?\.svg"[^>]*>/g);
 assert.equal(imgs.length,2,'paper and night header art');
 for(const i of imgs)assert.ok(i.includes('width="174"')&&i.includes(`height="${Math.round(174*h/w)}"`),'img attributes reserve the right height: '+i);
 for(const f of ['tl.svg','mark.svg']){
  const s=brand(f);
  assert.doesNotMatch(s,/stroke|transform|<(?:line|polyline|polygon|ellipse|g)\b/,f+' stays within what scripts/brand.py can draw');
 }
 assert.match(brand('liao-tian.svg'),/<g id="liao"/,'hero 廖天 is the calligraphy outline');
});
