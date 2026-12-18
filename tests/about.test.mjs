import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {JSDOM} from 'jsdom';

const html=read('rendered/about/index.html','utf8');
const doc=new JSDOM(html).window.document;
const main=doc.querySelector('main');

test('About 2.0 keeps its sections, anchors and contact placeholders',()=>{
 for(const id of ['practice','map','work','principles','contact'])assert.ok(doc.getElementById(id),id);
 const jumps=[...doc.querySelectorAll('.ab-jump a')].map(a=>a.getAttribute('href'));
 assert.deepEqual(jumps,['#practice','#map','#work','#principles','#contact']);
 assert.equal(doc.querySelectorAll('.ab-cap').length,5);
 assert.equal(doc.querySelectorAll('.ab-rules li').length,5);
 assert.match(doc.querySelector('.ab-motto').textContent,/用数据理解世界，用 AI 改善生活。/);
 // The disclaimer stays, and no private contact channel is added.
 assert.match(main.textContent,/personal views and do not represent my employer/);
 assert.doesNotMatch(html,/href="(?:mailto:|tel:)/i);
});

test('the research map links each theme in both layouts and the theme list',()=>{
 const themes=['healthcare','ai','decisions','health','society','learning'];
 for(const sel of ['.ab-wide .ab-node','.ab-narrow .ab-node','.ab-themes a']){
  assert.deepEqual([...doc.querySelectorAll(sel)].map(a=>a.getAttribute('href')),themes.map(t=>'/research/'+t+'/'),sel);
 }
 for(const a of doc.querySelectorAll('.ab-node'))assert.ok(a.getAttribute('aria-label'),'node needs an accessible name');
 // Edges follow curated cross-references in registry.json, not the build's similarity padding.
 const rows=JSON.parse(read('registry.json','utf8')),by=new Map(rows.map(r=>[r.id,r])),pairs=new Set();
 for(const r of rows)if(r.visibility==='PUBLIC')for(const o of r.related_projects||[]){
  const x=by.get(o);if(x&&x.visibility==='PUBLIC'&&x.field!==r.field)pairs.add([r.field,x.field].sort().join('|'));
 }
 const drawn=[...doc.querySelectorAll('.ab-wide .ab-edge')].map(e=>[...e.classList].filter(c=>c.startsWith('e-')).map(c=>c.slice(2)).sort().join('|'));
 assert.deepEqual(drawn.sort(),[...pairs].sort());
});

test('selected work is drawn from registry records that exist on this site',()=>{
 const registry=new Map(JSON.parse(read('registry.json','utf8')).map(r=>[r.id,r]));
 const tiles=[...doc.querySelectorAll('.ab-work .ed-item')];
 assert.ok(tiles.length>=4);
 for(const t of tiles){
  const r=registry.get(t.dataset.record);
  assert.ok(r&&r.visibility==='PUBLIC',t.dataset.record);
  assert.ok(t.getAttribute('href').startsWith('/'),'internal link '+t.getAttribute('href'));
 }
});

test('the page respects the CSP: no inline styles or scripts',()=>{
 assert.equal(main.querySelectorAll('[style],script').length,0);
 for(const el of main.querySelectorAll('*'))for(const a of el.getAttributeNames())assert.ok(!/^on/.test(a),a);
});

test('every new English string on About has a Chinese translation',()=>{
 const {pairs}=runInNewContext(read('rendered/v3/lexicon.js','utf8')+';window.tlLanguages',{window:{}});
 const known=new Set(pairs.map(([en])=>en.trim().replace(/\s+/g,' ')));
 const missing=[];
 // Shared tile labels (status, read time, data type) and the brand name are translated by language.js rules, not pairs.
 const skip='[data-source-text],[lang="zh-CN"],h1,.ab-pillars li:nth-child(3),.study-card small,.ed-item small,.tl-data,.v-label';
 for(const scope of doc.querySelectorAll('.ab-section,.ab-hero')){
  const walker=doc.createTreeWalker(scope,4);
  for(let n=walker.nextNode();n;n=walker.nextNode()){
   const t=n.textContent.trim().replace(/\s+/g,' ');
   if(!t||n.parentElement.closest(skip)||/^\d+ available$/.test(t)||!/[A-Za-z]/.test(t))continue;
   if(!known.has(t))missing.push(t);
  }
 }
 // Section labels are short words also used elsewhere; check them separately.
 for(const el of doc.querySelectorAll('.ab-section .v-label'))if(!known.has(el.textContent.trim()))missing.push(el.textContent.trim());
 assert.deepEqual(missing,[]);
});
