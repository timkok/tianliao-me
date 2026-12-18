import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';

const base = new URL('/changelog/',process.env.TL_BASE || 'http://127.0.0.1:5173');
assert.equal(base.hostname,'127.0.0.1');
const out = (process.env.TL_QA||'qa-preview')+'/screenshots';
mkdirSync(out,{recursive:true});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  const count = () => page.locator('#archive article').count();
  for (const width of [320,375,768,1440]) {
    await page.setViewportSize({width,height:width<700?1100:1120});
    for (const lang of ['zh','en']) {
      await page.goto(base+'?lang='+lang);
      assert.equal(await page.textContent('#updates h1'),lang==='en'?'Changelog':'更新记录');
      for (const mode of ['light','dark']) {
        if (await page.evaluate(()=>document.documentElement.dataset.theme==='dark') !== (mode==='dark'))
          await page.click('[data-dark]');
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme==='dark'),mode==='dark');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        await page.screenshot({path:`${out}/Changelog-${width}-${lang}-${mode}.png`});
        if (width<700) {
          for (const button of await page.locator('#updates .cl-switch').all()) await button.click();
          assert.ok(await page.isVisible('#kind') && await page.isVisible('#distribution'));
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
          for (const button of await page.locator('#updates .cl-switch').all()) await button.click();
        }
      }
    }
  }
  const total = await count();
  assert.equal(await page.locator('#updates progress').evaluateAll(nodes=>nodes.reduce((s,n)=>s+n.value,0)),total);
  assert.equal(await page.locator('#updates .latest').count(),1);
  await page.locator('#archive summary').first().press('Enter');
  assert.equal(await page.locator('article').first().isVisible(),false);
  await page.selectOption('#jump','2026-12');
  assert.ok(await page.isVisible('#month-2026-12 article'));
  await page.selectOption('#kind','research');
  assert.ok(await count()>0);
  assert.equal(await count(),await page.locator('article .research').count());
  await page.selectOption('#module','homicide');
  await page.fill('#from','2026-12-18');
  await page.fill('#to','2026-12-18');
  for (const q of ['纽约市','HOMICIDE','人口基准','2026-12-18']) {
    await page.fill('#q',q);
    assert.ok(await page.isVisible('#update-homicide'));
  }
  await page.click('[data-lang-toggle]');
  assert.equal(await page.inputValue('#kind'),'research');
  await page.click('#share-results');
  const copy = ()=>page.evaluate(()=>navigator.clipboard.readText());
  const link = new URL(await copy());
  assert.equal(link.searchParams.get('module'),'homicide');
  assert.equal(link.searchParams.get('lang'),'zh');
  await page.goto(link.href);
  await page.reload();
  assert.equal(await page.inputValue('#q'),'2026-12-18');
  await page.click('#update-homicide button');
  const single = new URL(await copy());
  assert.equal(single.hash,'#update-homicide');
  assert.ok(!single.searchParams.has('q'));
  await page.click('#clear');
  assert.equal(await count(),total);
  await page.goBack();
  assert.equal(await page.inputValue('#module'),'homicide');
  await page.goForward();
  assert.equal(await count(),total);
  await page.fill('#q','<img src=x onerror=alert(1)>');
  assert.equal(await count(),0);
  assert.match(await page.textContent('#archive'),/没有匹配/);
  await page.goto(base+'?from=bad&kind=unknown&module=%FF');
  assert.equal(await count(),total);
  await page.fill('#from','2026-12-19');
  await page.fill('#to','2026-12-18');
  assert.equal(await count(),0);
  await page.goto(single.href);
  assert.ok(await page.isVisible('article:target'));
  assert.deepEqual(errors,[]);
  console.log('Changelog passed: 16 layouts, keyboard, filters, share, history, invalid inputs');
} finally {
  await browser.close();
}
