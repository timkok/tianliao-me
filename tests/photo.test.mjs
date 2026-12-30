import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInContext } from 'node:vm';
import { JSDOM } from 'jsdom';

const file = name => readFileSync('rendered/' + name, 'utf8');
async function open(t) {
  const dom = new JSDOM(file('photo/index.html'), {
    url: 'https://preview.invalid/photo/?lang=en', runScripts: 'outside-only'
  });
  const { window: w } = dom;
  t.after(() => w.close());
  const d = w.document;
  // These tests cover DOM state. Real canvas and JPEG downloads are tested in browser QA.
  const noop = () => {};
  w.HTMLCanvasElement.prototype.getContext = () => ({
    clearRect: noop, fillRect: noop, beginPath: noop, ellipse: noop, fill: noop,
    save: noop, restore: noop, moveTo: noop, lineTo: noop, stroke: noop, setLineDash: noop
  });
  for (const script of ['utility.js', 'photo/page.js', 'v3/lexicon.js', 'v3/language.js']) {
    runInContext(file(script), dom.getInternalVMContext(), { filename: script });
  }
  await new Promise(resolve => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const id = key => d.getElementById(key);
  const change = (key, value, type = 'change') => {
    id(key).value = value;
    id(key).dispatchEvent(new w.Event(type, { bubbles: true }));
  };
  return { d, w, id, change, toggle: () => d.querySelector('[data-lang-toggle]').click() };
}

test('Photo dimensions, framing and print counts follow language without resetting settings', async t => {
  const { id, change, toggle } = await open(t);
  for (const [key, size, count, detail] of [
    ['us', '600 × 600 px', 6, /online renewal/],
    ['visa', '600 × 600 px', 6, /20∶1/],
    ['cn', '354 × 472 px', 9, /vertical lines/],
    ['pass', '390 × 567 px', 9, /Toronto/],
    ['custom', '600 × 800 px', 4, /300 ppi/]
  ]) {
    change('spec', key);
    const labels = () => ['physical', 'fileRule', 'heads', 'caution', 'sheetNote'].map(k => id(k).textContent);
    const en = labels();
    assert.doesNotMatch(en.join(' '), /\p{Script=Han}/u);
    assert.equal(id('size').textContent, size);
    assert.match(en[3], detail);
    assert.ok(en[4].startsWith(count + ' copies'));
    toggle();
    assert.match(id('physical').textContent, /冲印尺寸/);
    assert.ok(id('sheetNote').textContent.includes(count + ' 张'));
    toggle();
    assert.equal(id('spec').value, key);
    assert.deepEqual(labels(), en);
  }
  change('cw', '1810', 'input');
  assert.match(id('sheetNote').textContent, /Reduce the dimensions/);
  change('cw', '1', 'input');
  assert.equal(id('cw').getAttribute('aria-invalid'), 'true');
  assert.match(id('result').textContent, /whole numbers/);
  toggle();
  assert.match(id('result').textContent, /整数/);
  assert.equal(id('cw').value, '1');
  change('cw', '730', 'input');
  toggle();
  assert.equal(id('size').textContent, '730 × 800 px');
  assert.ok(!id('cw').hasAttribute('aria-invalid'));
  assert.equal(id('result').textContent, '');
});

test('Batch validation, keyboard focus and literal file names survive language changes', async t => {
  const { d, w, id, change, toggle } = await open(t);
  id('cropTab').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight' }));
  assert.equal(d.activeElement, id('batchTab'));
  id('run').click();
  assert.equal(d.activeElement, id('add'));
  assert.match(id('batchStatus').textContent, /Add at least one/);
  const name = '地图 · $&.png';
  Object.defineProperty(id('many'), 'files', { value: [new w.File(['test'], name)] });
  id('many').dispatchEvent(new w.Event('change'));
  change('mode', 'bytes');
  change('target', '1', 'input');
  id('run').click();
  assert.equal(d.activeElement, id('target'));
  assert.match(id('batchStatus').textContent, /2–20000 KB/);
  assert.equal(id('target').getAttribute('aria-invalid'), 'true');
  toggle();
  assert.match(id('unit').textContent, /小于/);
  assert.match(id('batchStatus').textContent, /整数/);
  toggle();
  assert.match(id('unit').textContent, /under/);
  assert.equal(id('list').querySelector('strong').textContent, name);
  assert.equal(id('target').value, '1');
  id('removeAll').click();
  assert.equal(id('list').childElementCount, 0);
  assert.equal(id('batchStatus').textContent, '');
});
