import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import w from '../worker/index.js';
const get=p=>w.fetch(new Request('https://example.invalid'+p));
test('public routes and stable redirects',async()=>{
 const rows=JSON.parse(read('rendered/collection.json'));
 for (const row of rows){
  assert.equal(row.visibility,'PUBLIC');
  const r=await get('/read/'+row.id+'/?src=test');
  assert.equal(r.status,301);
  assert.equal(r.headers.get('Location'),row.reader+'?src=test');
  assert.equal((await get(row.reader)).status,200)
 }
 for (const p of ['/','/work/','/research/','/about/'])assert.equal((await get(p)).headers.has('x-robots-tag'),false);
 for (const p of ['/family/','/swim/','/summer/','/pittsburgh/'])assert.match((await get(p)).headers.get('x-robots-tag'),/noindex/);
 for (const p of ['/registry.json','/.openai/hosting.json','/worker/index.js','/not-a-real-route/'])assert.equal((await get(p)).status,404);
 assert.equal((await get('/members/')).status,403)
})
