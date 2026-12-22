import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { JSDOM } from 'jsdom';

test('family guide has two private destinations without loading trip data', () => {
  const {document} = new JSDOM(read('rendered/family/index.html', 'utf8')).window;
  const entry = document.querySelector('main #travel-guide');
  assert.ok(entry);
  assert.match(entry.querySelector('p').textContent, /家庭访问码/);
  assert.equal(entry.querySelector('input,form,iframe,script,img'), null);
  assert.ok(document.querySelector('a[href="/southbound/"]'));
  const links = [...entry.querySelectorAll('a')];
  assert.deepEqual(links.map(a => a.querySelector('strong').textContent), ['互动路书', '大字相册']);
  const urls = links.map(a => new URL(a.href));
  assert.equal(urls[0].origin, urls[1].origin);
  assert.deepEqual(urls.map(u => u.hash), ['#guide', '#album']);
  assert.ok(urls.every(u => u.pathname === '/'));
  for (const [i, url] of urls.entries()) {
    assert.equal(url.protocol, 'https:');
    assert.equal(url.username + url.password + url.search, '');
    assert.ok(links[i].relList.contains('noreferrer') && links[i].relList.contains('nofollow'));
    assert.ok(!read('rendered/collection.json','utf8').includes(url.hostname));
  }
  const translations = new Map(JSON.parse(read('rendered/v3/lexicon.js','utf8').match(/^window\.tlLanguages=(.*);$/s)[1]).pairs.map(([en,zh]) => [zh,en]));
  for (const label of entry.querySelectorAll('h2,p span,strong,small')) {
    assert.ok(translations.has(label.textContent), label.textContent);
  }
});
