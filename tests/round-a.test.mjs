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
test('homepage entry cards lead to research, family and tools with complete localized copy',()=>{
 const home=read('rendered/index.html','utf8');
 const cards=[...home.matchAll(/<a\b([^>]*\bclass="v-gate[^"]*"[^>]*)>(.*?)<\/a>/gs)].map(([,a,body])=>({
  href:a.match(/\bhref="([^"]+)"/)?.[1],
  en:body.match(/<strong[^>]*\bdata-l10n-en="([^"]+)"/)?.[1],
  zh:body.match(/<strong[^>]*\bdata-l10n-zh="([^"]+)"/)?.[1],
  descriptionEN:body.match(/<p[^>]*\bdata-l10n-en="([^"]+)"/)?.[1],
  descriptionZH:body.match(/<p[^>]*\bdata-l10n-zh="([^"]+)"/)?.[1],
  actionEN:body.match(/class="ed-go"[^>]*data-l10n-en="([^"]+)"/)?.[1],
  actionZH:body.match(/class="ed-go"[^>]*data-l10n-zh="([^"]+)"/)?.[1]}));
 assert.deepEqual(cards,[
  {href:'/research/',en:'Research Center',zh:'研究中心',descriptionEN:'Completed research, case studies and field notes.',descriptionZH:'已完成的研究、案例与方法笔记。',actionEN:'Explore research',actionZH:'浏览研究'},
  {href:'/family/',en:'Family &amp; Life',zh:'家庭与生活',descriptionEN:'Family trips, swim tools and seasonal guides.',descriptionZH:'家庭出游、游泳工具与时令指南。',actionEN:'Explore family',actionZH:'浏览家庭生活'},
  {href:'/tools/',en:'Tools',zh:'工具箱',descriptionEN:'Private, browser-based tools for everyday tasks.',descriptionZH:'在浏览器本地处理日常事务的实用工具。',actionEN:'Open tools',actionZH:'打开工具箱'}]);
 assert.match(home,/class="v3-motto"[^>]*data-l10n-en="Making better decisions with data and AI\."[^>]*data-l10n-zh="用数据理解世界，用 AI 改善生活。"/);
 assert.doesNotMatch(home,/href="\/portal\.css/,'the generated homepage must not load the legacy portal stylesheet');
 assert.match(home,/href="\/v3\/home\.css"/);
});
test('homepage featured research excludes in-progress and archived records',()=>{
 const home=read('rendered/index.html','utf8');
 const section=home.match(/<div class="v-columns ed-columns">\s*<section>(.*?)<\/section>\s*<section class="v-family"/s)?.[1];
 assert.ok(section,'featured research section exists');
 const ids=[...section.matchAll(/class="ed-item" data-record="([^"]+)"/g)].map(([,id])=>id);
 const records=JSON.parse(read('rendered/collection.json','utf8'));
 assert.ok(ids.length>0);
 for(const id of ids){
  const record=records.find(row=>row.id===id);
  assert.ok(record,`missing research record ${id}`);
  assert.ok(!['In Progress','Archived'].includes(record.status),`${id} is not complete`);
 }
});
