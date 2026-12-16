import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
test('robots.txt names the public source and keeps the members area out', () => {
 const lines = read('rendered/robots.txt', 'utf8').split('\n');
 assert.equal(lines[0], '# Source: https://github.com/timkok/tianliao-me');
 assert.ok(lines.includes('User-agent: *'));
 assert.ok(lines.includes('Disallow: /members/'));
 assert.ok(lines.includes('Sitemap: https://tianliao.me/sitemap.xml'));
});
