import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {JSDOM} from 'jsdom';

const html = readFileSync('rendered/changelog/index.html','utf8');
const script = readFileSync('design/v3/changelog.js','utf8');
test('all original notes survive in descending date and insertion order',()=>{
  const doc = new JSDOM(html).window.document;
  const notes = [...doc.querySelectorAll('#updates li span')];
  const pairs = notes.map(n=>[n.closest('section').querySelector('time').dateTime,n.textContent]);
  assert.deepEqual(pairs.map(p=>p[0]),pairs.map(p=>p[0]).sort().reverse());
  assert.equal(new Set(notes.map(n=>n.id)).size,notes.length);
  assert.ok(notes.every(n=>n.dataset.translation && n.dataset.en && n.dataset.zh));
  // Date + original text, UTF-8 JSON, main 0261de4. Preserve this prefix on future additions.
  assert.equal(createHash('sha256').update(JSON.stringify(pairs.reverse().slice(0,33))).digest('hex'),
    'c55ee80fc27a14907ed80a9dd5ad9d32f47c23a97f2805f525df1ef89f056e51');
});

test('year/month boundaries and inclusive New York rolling windows',()=>{
  const {window:w} = new JSDOM(html,{runScripts:'outside-only',url:'https://example.test/changelog/'});
  const doc = w.document;
  const sample = doc.querySelector('#updates li span');
  const dates = ['2027-01-02','2027-01-01','2026-12-03','2026-12-02','2026-10-04','2026-10-03'];
  doc.querySelector('#updates').replaceChildren(...dates.map((day,i)=>{
    const section = doc.createElement('section');
    section.innerHTML = `<time datetime="${day}"></time>`;
    const item = sample.cloneNode(true);
    item.id='update-'+i;
    section.append(item);
    return section;
  }));
  w.Date = class extends Date { constructor(...args){super(...(args.length?args:['2027-01-02T03:00:00Z']))} };
  w.eval(script);
  doc.dispatchEvent(new w.Event('tl:language'));
  assert.deepEqual([...doc.querySelectorAll('#archive details')].map(n=>n.id),
    ['year-2027','month-2027-01','year-2026','month-2026-12','month-2026-10']);
  assert.deepEqual([...doc.querySelectorAll('#updates dd')].map(n=>n.textContent),['6','2','4']);
  w.close();
});
