import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';

// Built pages may order attributes differently, so read each attribute on its own.
const nav=html=>[...html.match(/<nav[^>]*\bid="tl-nav"[^>]*>(.*?)<\/nav>/s)[1].matchAll(/<a\b([^>]*)>/g)].map(([,a])=>[a.match(/\bhref="([^"]+)"/)[1],/\baria-current="page"/.test(a)]);

test('every page lists Tools between Research and Family in the main navigation',()=>{
 for(const page of ['index.html','work/index.html','family/index.html','about/index.html']){
  assert.deepEqual(nav(read('rendered/'+page,'utf8')).map(([href])=>href),['/work/','/research/','/tools/','/family/','/about/','/members/'],page);
 }
});
test('tool pages mark Tools as the current section',()=>{
 for(const page of ['tools','pdf','photo','text','live','time']){
  const current=nav(read(`rendered/${page}/index.html`,'utf8')).filter(([,on])=>on).map(([href])=>href);
  assert.deepEqual(current,['/tools/'],page);
 }
});
test('the home page has a third entry card for Tools with decorative art',()=>{
 const home=read('rendered/index.html','utf8');
 const card=home.match(/<a class="v-gate tools"[^>]*href="\/tools\/"[^>]*>(.*?)<\/a>/s);
 assert.ok(card,'tools card links to /tools/');
 assert.match(card[1],/<img[^>]*alt=""[^>]*src="\/tools\.svg"|<img[^>]*src="\/tools\.svg"[^>]*alt=""/);
 assert.match(card[1],/<strong\b[^>]*>Tools<\/strong>/);
 assert.match(card[1],/class="ed-go">Open tools</);
 const css=read('rendered/v3/edition.css','utf8');
 assert.match(css,/\.v-gate\.tools\{grid-column:1\/-1;/,'the tools card spans the full row under Work and Family');
});
