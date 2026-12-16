import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';

test('the footer lists each section once',()=>{
 for(const page of ['index.html','tools/index.html','family/index.html','about/index.html']){
  const footer=read('rendered/'+page,'utf8').match(/<footer class="tl-end">(.*?)<\/footer>/s)[1];
  const hrefs=[...footer.matchAll(/<a\b[^>]*\bhref="([^"#]+)"/g)].map(m=>m[1]);
  assert.deepEqual(hrefs.filter((h,i)=>hrefs.indexOf(h)!==i),[],page);
  assert.ok(hrefs.includes('/tools/'),page);
 }
});
test('home entry cards carry both titles and render the English one first',()=>{
 const home=read('rendered/index.html','utf8');
 const cards=[...home.matchAll(/<a\b([^>]*\bclass="v-gate[^"]*"[^>]*)>(.*?)<\/a>/gs)].map(([,a,body])=>({
  en:body.match(/<strong[^>]*\bdata-en="([^"]+)"/)?.[1],zh:body.match(/<strong[^>]*\bdata-zh="([^"]+)"/)?.[1],
  strong:body.match(/<strong[^>]*>(.*?)<\/strong>/)[1],label:body.match(/<span lang="zh-CN">.*?<\/svg>\s*(.*?)<\/span>/s)?.[1]}));
 assert.deepEqual(cards,[
  {en:'Work &amp; Research',zh:'工作与研究',strong:'Work &amp; Research',label:'工作与研究'},
  {en:'Family &amp; Life',zh:'家庭与生活',strong:'Family &amp; Life',label:'家庭与生活'},
  {en:'Tools',zh:'工具箱',strong:'Tools',label:'工具箱'}]);
});
