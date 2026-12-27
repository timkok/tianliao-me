import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInContext } from 'node:vm';
import { JSDOM } from 'jsdom';

const file = name => readFileSync('rendered/' + name, 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));

async function open(t, name, scripts) {
  const dom = new JSDOM(file(name + '/index.html'), {
    url: 'https://preview.invalid/' + name + '/?lang=en', runScripts: 'outside-only'
  });
  const { window: w } = dom;
  t.after(() => w.close());
  const d = w.document;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const path of [...scripts, 'v3/lexicon.js', 'v3/language.js']) {
    runInContext(file(path), dom.getInternalVMContext(), { filename: path });
  }
  await new Promise(resolve => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
  const id = key => d.getElementById(key);
  const set = (key, value) => {
    id(key).value = value;
    id(key).dispatchEvent(new w.Event('input', { bubbles: true }));
  };
  const act = key => d.querySelector('[data-op="' + key + '"]').click();
  return { w, d, id, set, act, toggle: () => d.querySelector('[data-lang-toggle]').click() };
}

test('Text feedback follows the edited field and switches language without changing the draft', async t => {
  const { w, d, id, set, act, toggle } = await open(t, 'text', ['utility.js', 'text/page.js']);
  act('join');
  assert.equal(d.activeElement, id('source'));
  assert.equal(id('source').previousElementSibling, id('feedback'));
  assert.match(id('message').textContent, /Enter the original/);
  const draft = 'A line\nwraps here';
  set('source', draft);
  act('join');
  assert.equal(id('output').value, 'A line wraps here');
  assert.equal(id('output').previousElementSibling, id('feedback'));
  assert.equal(id('message').textContent, 'Joined PDF line breaks.');
  toggle();
  assert.match(id('message').textContent, /合并 PDF 断行/);
  assert.equal(id('source').value, draft);
  assert.equal(id('output').value, 'A line wraps here');
  toggle();
  id('copy').click();
  await tick();
  assert.match(id('message').textContent, /manually/);
  assert.equal(id('output').selectionEnd, id('output').value.length);
  let finish;
  Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: () => new Promise(r => { finish = r; }) } });
  id('copy').click();
  set('source', 'New draft');
  finish();
  await tick();
  assert.equal(id('message').textContent, '');
  assert.equal(id('output').value, 'New draft');
});

test('Dictionary failure offers a local retry and a late response cannot replace a new edit', async t => {
  const { w, d, id, set, act, toggle } = await open(t, 'text', ['utility.js', 'text/page.js']);
  const dictionary = () => d.querySelector('script[src="/text/vendor/opencc-1.4.2.js"]');
  set('source', '软件');
  assert.equal(dictionary(), null);
  act('tw');
  assert.match(id('message').textContent, /Loading the dictionary/);
  dictionary().onerror();
  await tick();
  assert.equal(d.activeElement, id('retry'));
  assert.equal(id('retry').hidden, false);
  assert.equal(id('output').value, '软件');
  toggle();
  assert.equal(id('retry').textContent, '重试');
  toggle();
  id('retry').click();
  assert.ok(dictionary());
  set('output', 'Changed during loading');
  w.OpenCC = { Converter: () => () => '軟體' };
  dictionary().onload();
  await tick();
  assert.equal(id('output').value, 'Changed during loading');
  assert.equal(id('source').value, '软件');
  assert.equal(id('feedback').hidden, true);
  id('restore').click();
  act('tw');
  await tick();
  assert.equal(id('output').value, '軟體');
  assert.match(id('message').textContent, /Traditional Chinese/);
});

test('The short leap-month choice keeps its full explanation and stable option value', async t => {
  const { id, toggle } = await open(t, 'time', ['v3/locale-time.js']);
  const option = id('leap');
  option.value = 'fallback';
  assert.equal(option.selectedOptions[0].textContent, 'Regular if no leap');
  assert.match(id(option.getAttribute('aria-describedby')).textContent, /regular month as a fallback/);
  toggle();
  assert.equal(option.value, 'fallback');
  assert.equal(option.selectedOptions[0].textContent, '无闰月时用普通月');
  toggle();
  assert.equal(option.value, 'fallback');
});

test('Weather preference reset and blocked storage both translate in an English view', async t => {
  const { id, toggle } = await open(t, 'live', ['v3/locale-live.js']);
  for (const [source, expected] of [
    ['已清除偏好，恢复为摄氏度。', /Celsius/],
    ['当前浏览器未允许保存或清除偏好，本页仍可切换温度单位。', /blocked/]
  ]) {
    id('prefHint').textContent = source;
    await tick();
    assert.match(id('prefHint').textContent, expected);
    toggle();
    assert.equal(id('prefHint').textContent, source);
    toggle();
    assert.match(id('prefHint').textContent, expected);
  }
});
