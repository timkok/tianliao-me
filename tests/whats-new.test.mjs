import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';

const text=s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'").trim();

test('the home page lists the five newest changelog entries, newest first, in English',()=>{
 const english=new Map(JSON.parse(read('rendered/v3/lexicon.js','utf8').match(/^window\.tlLanguages=(.*);$/s)[1]).pairs.map(([en,zh])=>[zh,en]));
 const log=read('rendered/changelog/index.html','utf8');
 const expected=[];
 for(const [,day,items] of log.matchAll(/<time datetime="([\d-]+)">[\d-]+<\/time><\/h2><ul>(.*?)<\/ul>/gs))
  for(const [,item] of items.matchAll(/<li>(.*?)<\/li>/gs))expected.push([day,english.get(text(item))]);
 const home=read('rendered/index.html','utf8');
 const list=home.match(/<ol class="tl-updates">(.*?)<\/ol>/s);
 assert.ok(list,'home page has the update list');
 const shown=[...list[1].matchAll(/<li><time datetime="([\d-]+)">[\d-]+<\/time><span>(.*?)<\/span><\/li>/gs)].map(([,day,t])=>[day,text(t)]);
 assert.equal(shown.length,5);
 assert.deepEqual(shown,expected.slice(0,5));
 assert.ok(shown.every(([,t])=>t&&!/[一-鿿]/.test(t)),'entries are English in the page source');
 assert.match(home,/<a class="v-link" href="\/changelog\/">All updates<\/a>/);
});
