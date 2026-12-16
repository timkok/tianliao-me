import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';

// The release pipeline requires these pages to link to the weather and exchange rate page.
test('home, family, tools and time pages link to /live/',()=>{
 for(const route of ['','family/','tools/','time/'])
  assert.ok(read('rendered/'+route+'index.html','utf8').includes('href="/live/"'),route||'home');
});
test('the home page lists popular tools under the Tools card',()=>{
 const home=read('rendered/index.html','utf8');
 const row=home.match(/<p class="tl-quicktools">(.*?)<\/p>/s);
 assert.ok(row);
 assert.deepEqual([...row[1].matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/live/','/pdf/','/photo/','/time/']);
 assert.ok(home.indexOf('class="v-gate tools"')<home.indexOf('class="tl-quicktools"'));
});
