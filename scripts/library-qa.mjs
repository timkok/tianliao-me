/* Browser checks for /library/ against the local loopback preview. Personal data is synthetic and stays in the test browser. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';

const origin = new URL(process.env.TL_BASE || 'http://127.0.0.1:5173').origin;
assert.equal(new URL(origin).hostname, '127.0.0.1');
const out = (process.env.TL_QA || 'qa-preview') + '/library';
mkdirSync(out, {recursive: true});
const index = JSON.parse(readFileSync('rendered/library/records.js', 'utf8').replace(/^window\.tlLibraryIndex=/, '').replace(/;$/, ''));
const R = id => index.find(r => r.id === id);
const KEYS = {favorites: 'tl-public-favorites-v1', recent: 'tl-v2-recent', meta: 'tl-library-v1', theme: 'tl-v2-theme', lang: 'tl-lang'};
const browser = await chromium.launch();
const errors = [], checks = [], requests = [];

async function session(options = {}) {
  const context = await browser.newContext({reducedMotion: 'reduce', locale: 'zh-CN', acceptDownloads: true, deviceScaleFactor: 1, ...options});
  await context.route('**/*', route => {
    const u = new URL(route.request().url());
    requests.push([route.request().method(), u.origin, u.pathname]);
    if (u.origin !== origin || u.pathname.startsWith('/members/')) return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(['exception', page.url(), e.message]));
  page.on('console', m => { if (m.type() === 'error') errors.push(['console', page.url(), m.text()]); });
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('/members/')) errors.push(['http', r.url(), r.status()]); });
  return {context, page};
}
async function run(name, f) {
  try { await f(); checks.push([name, 'PASS']); }
  catch (e) { checks.push([name, 'FAIL', e.message]); }
}
const go = async (page, path) => { const r = await page.goto(origin + path, {waitUntil: 'load'}); assert.equal(r.status(), 200, path); await page.evaluate(() => document.fonts.ready); };
async function seed(page, data) {
  await go(page, '/changelog/');
  await page.evaluate(([data, keys]) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(data)) localStorage.setItem(keys[k] || k, typeof v === 'string' ? v : JSON.stringify(v));
  }, [data, KEYS]);
}
const store = (page, key) => page.evaluate(k => localStorage.getItem(k), KEYS[key] || key);
const savedIds = async page => page.locator('#lib-saved-list > li').evaluateAll(els => els.map(e => e.dataset.id));
const sampleTime = Date.UTC(2026, 11, 17, 15, 30);
const sample = {
  favorites: ['D07', 's2', 'H10', 'c13', 's0', 'gone-from-public'],
  recent: ['D22', 'd22', 'D07'],
  meta: {v: 1, saved: {D07: sampleTime, s2: sampleTime + 6e5, H10: sampleTime + 12e5, c13: sampleTime + 18e5, s0: 0},
    visits: [['D22', sampleTime + 36e5], ['d22', sampleTime + 30e5], ['D07', sampleTime + 24e5]],
    progress: {D07: {p: 0.42, t: sampleTime + 24e5}, H10: {p: 1, t: sampleTime + 20e5}}}
};

try {
  await run('legacy favorites and history stay compatible', async () => {
    const {context, page} = await session();
    await seed(page, {favorites: ['D07', 'H10', 'gone-from-public'], recent: ['s2']});
    await go(page, '/library/');
    assert.deepEqual(await savedIds(page), ['H10', 'D07']);
    assert.match(await page.innerText('#lib-panel'), /早期收藏，时间未记录/);
    assert.match(await page.innerText('#lib-panel'), /1 项收藏不在当前公开目录中/);
    assert.deepEqual(JSON.parse(await store(page, 'favorites')), ['D07', 'H10', 'gone-from-public'], 'stored list unchanged');
    await page.click('#lib-tab-history');
    assert.match(await page.innerText('#lib-panel'), /早期记录，时间未记录/);
    await context.close();
  });

  await run('add, remove, undo and catalog stars', async () => {
    const {context, page} = await session();
    await seed(page, {});
    await go(page, '/library/');
    assert.match(await page.innerText('#lib-panel'), /还没有收藏/);
    await page.fill('#lib-add', 'Decision');
    const hit = page.locator('.lib-hits [data-act="star"][data-id="s2"]');
    await hit.click();
    assert.equal(await hit.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator(':focus').getAttribute('data-id'), 's2', 'focus stays on the star');
    assert.deepEqual(await savedIds(page), ['s2']);
    assert.deepEqual(JSON.parse(await store(page, 'favorites')), ['s2']);
    await page.locator('#lib-saved-list [data-act="star"][data-id="s2"]').click();
    assert.match(await page.innerText('#lib-status'), /已取消收藏/);
    assert.deepEqual(JSON.parse(await store(page, 'favorites')), []);
    await page.click('#lib-status [data-act="undo"]');
    assert.deepEqual(await savedIds(page), ['s2']);
    // A star from the existing catalog appears first, with its save time.
    await go(page, '/catalog/');
    await page.locator('#results [data-star]').first().click();
    const starred = JSON.parse(await store(page, 'favorites')).at(-1);
    await page.waitForFunction(id => (JSON.parse(localStorage.getItem('tl-library-v1')).saved[id] || 0) > 0, starred);
    await go(page, '/library/');
    assert.equal((await savedIds(page))[0], starred);
    assert.match(await page.locator('#lib-saved-list > li').first().innerText(), /收藏于/);
    await context.close();
  });

  await run('search, type filter and time sort', async () => {
    const {context, page} = await session();
    await seed(page, sample);
    await go(page, '/library/');
    assert.deepEqual(await savedIds(page), ['c13', 'H10', 's2', 'D07', 's0']);
    await page.selectOption('#lib-sort', 'oldest');
    assert.deepEqual(await savedIds(page), ['s0', 'D07', 's2', 'H10', 'c13']);
    await page.selectOption('#lib-sort', 'newest');
    await page.selectOption('#lib-type', '网站');
    assert.deepEqual(await savedIds(page), ['s2', 's0']);
    assert.match(await page.innerText('#lib-count'), /显示 2 项，共 5 项/);
    await page.selectOption('#lib-type', '');
    await page.fill('#lib-q', R('D07').title_zh.slice(0, 4));
    assert.deepEqual(await savedIds(page), ['D07']);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'lib-q', 'typing keeps focus');
    await page.fill('#lib-q', 'zzzz-no-match');
    assert.match(await page.innerText('#lib-panel'), /没有匹配的收藏/);
    await context.close();
  });

  await run('reading history records, deduplicates, deletes and clears', async () => {
    const {context, page} = await session();
    await seed(page, {});
    for (const id of ['D07', 'H10', 'D07', 'D22']) await go(page, R(id).href);
    await go(page, '/changelog/');
    await go(page, '/library/#history');
    const order = await page.locator('#lib-history-list > li').evaluateAll(els => els.map(e => e.dataset.id));
    assert.deepEqual(order, ['D22', 'D07', 'H10']);
    assert.equal((await page.locator('#lib-history-list time').count()), 3);
    assert.deepEqual(JSON.parse(await store(page, 'recent')).slice(0, 3), ['D22', 'D07', 'H10'], 'catalog list in step');
    await page.locator('#lib-history-list [data-act="forget"]').first().click();
    assert.deepEqual(await page.locator('#lib-history-list > li').evaluateAll(els => els.map(e => e.dataset.id)), ['D07', 'H10']);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.act), 'forget', 'focus stays in the list');
    await page.click('[data-act="clear"]');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.act), 'clear-yes');
    await page.click('[data-act="cancel"]');
    assert.equal(await page.locator('#lib-history-list > li').count(), 2);
    await page.click('[data-act="clear"]');
    await page.click('[data-act="clear-yes"]');
    assert.match(await page.innerText('#lib-panel'), /还没有阅读历史/);
    assert.equal(await store(page, 'recent'), '[]');
    await context.close();
  });

  await run('reading progress saves and restores the position', async () => {
    const {context, page} = await session({viewport: {width: 1280, height: 800}});
    await seed(page, {});
    await go(page, R('D07').href);
    await page.evaluate(() => scrollTo(0, (document.scrollingElement.scrollHeight - innerHeight) * 0.5));
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('tl-library-v1') || '{}').progress?.D07);
    await go(page, '/library/#progress');
    const value = Number(await page.locator('#lib-progress-list progress').first().getAttribute('value'));
    assert.ok(Math.abs(value - 50) <= 2, 'progress ' + value);
    await page.click('#lib-progress-list a.lib-btn.primary');
    await page.waitForURL(u => u.pathname === R('D07').href && !u.hash);
    await page.waitForFunction(() => scrollY > 0);
    const ratio = await page.evaluate(() => scrollY / (document.scrollingElement.scrollHeight - innerHeight));
    assert.ok(Math.abs(ratio - 0.5) < 0.03, 'restored ratio ' + ratio);
    await go(page, '/library/#progress');
    await page.locator('#lib-progress-list [data-act="reset"]').click();
    assert.match(await page.innerText('#lib-panel'), /还没有阅读进度/);
    await context.close();
  });

  await run('JSON export, import, merge and invalid files', async () => {
    const {context, page} = await session();
    await seed(page, sample);
    await go(page, '/library/#data');
    const pending = page.waitForEvent('download');
    await page.click('[data-act="export"]');
    const download = await pending;
    assert.match(download.suggestedFilename(), /^tianliao-library-\d{4}-\d{2}-\d{2}\.json$/);
    const text = readFileSync(await download.path(), 'utf8');
    const data = JSON.parse(text);
    assert.equal(data.format, 'tianliao-library-favorites');
    assert.deepEqual(data.favorites.map(f => f.id), ['c13', 'H10', 's2', 'D07', 's0'], 'non-public ID left out');
    assert.doesNotMatch(text, /visits|progress|D22/, 'no history or progress exported');
    await page.evaluate(() => localStorage.setItem('tl-public-favorites-v1', '["H10","D01"]'));
    await page.reload();
    // Each import replies with a new status message; wait for it rather than reading too early.
    const choose = async (name, body) => {
      const before = await page.innerText('#lib-status');
      await page.setInputFiles('#lib-file', {name, mimeType: name.endsWith('.json') ? 'application/json' : 'text/plain', buffer: Buffer.from(body)});
      await page.waitForFunction(old => document.querySelector('#lib-status').innerText !== old, before);
      return page.innerText('#lib-status');
    };
    assert.match(await choose('library.json', text), /新增 4 项，跳过重复 1 项/);
    assert.deepEqual(JSON.parse(await store(page, 'favorites')), ['H10', 'D01', 'c13', 's2', 'D07', 's0']);
    assert.match(await choose('again.json', text), /新增 0 项，跳过重复 5 项/);
    assert.match(await choose('bad.json', '{"format":'), /不是有效的 JSON/);
    assert.match(await choose('notes.txt', 'hello'), /请选择 \.json 文件/);
    assert.match(await choose('big.json', '[' + '"D01",'.repeat(40000) + '"D02"]'), /超过 200 KB/);
    assert.match(await choose('other.json', '{"favorites":["D07"]}'), /格式不符/);
    assert.match(await choose('evil.json', JSON.stringify(['__proto__', '<img src=x onerror=alert(1)>', '/members/a', 'H11'])), /新增 1 项.*忽略无效或非公开条目 3 项/);
    assert.equal(await page.locator('#library img[src="x"]').count(), 0);
    assert.equal(await page.evaluate(() => ({}).polluted), undefined);
    await context.close();
  });

  await run('keyboard tabs and accessible names', async () => {
    const {context, page} = await session();
    await seed(page, sample);
    await go(page, '/library/');
    await page.focus('#lib-tab-favorites');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'lib-tab-history');
    assert.equal(await page.getAttribute('#lib-tab-history', 'aria-selected'), 'true');
    await page.keyboard.press('End');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'lib-tab-data');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'lib-tab-favorites');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Home');
    assert.equal(await page.getAttribute('#lib-tab-favorites', 'tabindex'), '0');
    assert.equal(await page.locator('[role=tab][tabindex="0"]').count(), 1);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'lib-q');
    const unnamed = await page.locator('#library button, #library a, #library input, #library select').evaluateAll(els => els.filter(e => {
      const name = (e.getAttribute('aria-label') || e.textContent || (e.labels && [...e.labels].map(l => l.textContent).join(' ')) || '').trim();
      return !name;
    }).length);
    assert.equal(unnamed, 0);
    const star = page.locator('#lib-saved-list [data-act="star"]').first();
    assert.match(await star.getAttribute('aria-label'), /^取消收藏 /);
    await star.focus();await page.keyboard.press('Enter');
    assert.match(await page.innerText('#lib-status'), /已取消收藏/);
    await context.close();
  });

  await run('works when localStorage is blocked', async () => {
    const {context, page} = await session();
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {get() { throw new DOMException('blocked', 'SecurityError'); }});
    });
    await go(page, '/library/');
    assert.match(await page.innerText('.lib-warn'), /没有开放本地存储/);
    await page.fill('#lib-add', 'Decision');
    await page.locator('.lib-hits [data-act="star"][data-id="s2"]').click();
    assert.deepEqual(await savedIds(page), ['s2']);
    await go(page, R('D07').href);
    await page.evaluate(() => scrollTo(0, 600));
    await go(page, '/catalog/');
    await context.close();
  });

  await run('privacy: no uploads, no private pages, library not indexed', async () => {
    const {context, page} = await session();
    await seed(page, {});
    const before = requests.length;
    await go(page, '/library/');
    await page.fill('#lib-add', 'D0');
    await page.locator('.lib-hits [data-act="star"]').first().click();
    const mine = requests.slice(before);
    assert.ok(mine.every(([method, o, p]) => method === 'GET' && o === origin && !p.startsWith('/members/')), JSON.stringify(mine));
    assert.equal(await page.evaluate(() => window.tlLibrary.visit('D07', '/members/report/')), false);
    assert.equal(await page.evaluate(() => window.tlLibrary.setProgress('D07', 0.5, '/members/report/')), false);
    const robots = await page.evaluate(() => [...document.querySelectorAll('meta[name=robots],meta[name=googlebot]')].map(m => m.content));
    assert.deepEqual(robots, ['noindex,nofollow,noarchive', 'noindex,nofollow,noarchive']);
    const head = await context.request.get(origin + '/library/');
    assert.equal(head.headers()['x-robots-tag'].replaceAll(' ', ''), 'noindex,nofollow,noarchive');
    assert.doesNotMatch(await (await context.request.get(origin + '/sitemap.xml')).text(), /library/);
    const member = await context.request.get(origin + '/members/');
    assert.equal(member.status(), 403);
    await go(page, '/changelog/');
    assert.deepEqual(JSON.parse(await store(page, 'meta')).visits, [], 'pages without a public record are not recorded');
    await context.close();
  });

  await run('language switch and dark mode', async () => {
    const {context, page} = await session();
    await seed(page, sample);
    await go(page, '/library/?lang=zh');
    assert.equal(await page.innerText('#library h1'), '我的收藏');
    await page.click('[data-lang-toggle]');
    assert.equal(await page.innerText('#library h1'), 'My Library');
    assert.equal(await page.title(), 'My Library · 廖天 | Tian Liao');
    assert.match(await page.innerText('#lib-tab-history'), /History/);
    assert.equal(await page.locator('#lib-saved-list > li').first().locator('.lib-title').innerText(), R('c13').title_en);
    assert.match(await page.innerText('.ed-crumb'), /My Library/);
    await page.click('[data-lang-toggle]');
    assert.equal(await page.innerText('#library h1'), '我的收藏');
    const light = await page.locator('.lib-card').first().evaluate(e => getComputedStyle(e).backgroundColor);
    await page.click('[data-dark]');
    assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
    const dark = await page.locator('.lib-card').first().evaluate(e => getComputedStyle(e).backgroundColor);
    assert.notEqual(light, dark);
    const star = await page.locator('.lib-star.on').first().evaluate(e => getComputedStyle(e).backgroundColor);
    assert.equal(star, 'rgb(58, 42, 16)', 'saved star keeps its own dark colour');
    await context.close();
  });

  for (const width of [320, 375, 768, 1440]) for (const lang of ['zh', 'en']) for (const theme of ['light', 'dark'])
    await run('layout ' + width + ' ' + lang + ' ' + theme, async () => {
      const {context, page} = await session({viewport: {width, height: width < 768 ? 800 : 900}, isMobile: width < 768, hasTouch: width < 768});
      await seed(page, {...sample, theme, lang});
      await go(page, '/library/?lang=' + lang);
      for (const panel of ['favorites', 'history', 'progress', 'data']) {
        await page.click('#lib-tab-' + panel);
        assert.equal(await page.getAttribute('html', 'data-theme'), theme);
        const layout = await page.evaluate(() => {
          const max = document.documentElement.clientWidth;
          const wide = [...document.querySelectorAll('#main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > max + 1 || r.left < -1); }).map(e => e.className || e.tagName);
          const small = [...document.querySelectorAll('#library :is(button,a.lib-btn,select,input[type=search]), #lib-status button')].filter(e => e.getBoundingClientRect().height && e.getBoundingClientRect().height < 36).map(e => e.textContent);
          return {overflow: document.documentElement.scrollWidth - innerWidth, wide: wide.slice(0, 5), small};
        });
        assert.ok(layout.overflow <= 0, JSON.stringify(layout));
        assert.deepEqual(layout.wide, []);
        assert.deepEqual(layout.small, []);
        if (panel === 'favorites' || width === 375 || width === 1440)
          await page.screenshot({path: out + '/library-' + panel + '-' + lang + '-' + theme + '-' + width + '.png', fullPage: true});
      }
      await context.close();
    });
} finally {
  await browser.close();
  writeFileSync(out + '/library-qa.json', JSON.stringify({checks, errors}, null, 1));
  for (const c of checks) console.log(c[1], c[0], c[2] || '');
}
const failed = checks.filter(c => c[1] !== 'PASS');
if (errors.length) console.log('Browser errors', errors.slice(0, 6));
console.log('Library browser checks', checks.length - failed.length + '/' + checks.length, 'passed;', errors.length, 'browser errors');
if (failed.length || errors.length) process.exitCode = 1;
