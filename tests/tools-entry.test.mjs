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
 assert.match(card[1],/<strong\b[^>]*data-l10n-en="Tools"/);
 assert.match(card[1],/class="ed-go"[^>]*data-l10n-en="Open tools"/);
 const css=read('rendered/v3/home.css','utf8');
 assert.match(css,/\.v-page \.v-gates\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/,'the three homepage entrances share the desktop row');
 assert.match(css,/@media\(max-width:760px\)\{\s*\.v-page \.v-gates\{grid-template-columns:minmax\(0,1fr\)\}/,'the cards stack on narrow screens');
});
