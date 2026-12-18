import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read, existsSync} from 'node:fs';

// Load the browser module as a classic script, as pages do, and take its CommonJS export (same realm).
const source = read('design/v3/library-store.js', 'utf8');
function load() {
  const module = {exports: {}};
  new Function('module', source)(module);
  return module.exports;
}
const lib = load();
const K = lib.KEYS;
function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {data, getItem: k => data.has(k) ? data.get(k) : null, setItem: (k, v) => { data.set(k, String(v)); }, removeItem: k => { data.delete(k); }};
}
function fresh(initial, start = Date.UTC(2026, 11, 18, 14)) {
  let clock = start;
  const raw = memoryStorage(initial);
  const store = lib.createStore(lib.safeStorage(() => raw), () => clock);
  return {store, raw, tick: (ms = 60000) => { clock += ms; return clock; }};
}
const ids = s => JSON.parse(s.raw.data.get(K.favorites) || '[]');

test('saving and unsaving favorites keeps the catalog format', () => {
  const s = fresh();
  assert.equal(s.store.isSaved('D07'), false);
  s.store.save('D07');s.tick();s.store.save('s2');s.tick();
  assert.deepEqual(ids(s), ['D07', 's2']);
  assert.deepEqual(s.store.favorites().map(f => f.id), ['s2', 'D07']);
  assert.equal(s.store.toggle('D07'), false);
  assert.deepEqual(ids(s), ['s2']);
  assert.equal(s.store.toggle('D07'), true);
  assert.ok(s.store.favorites()[0].savedAt > s.store.favorites()[1].savedAt);
  s.store.save('s2');
  assert.deepEqual(ids(s), ['s2', 'D07'], 'saving twice never duplicates');
});

test('existing localStorage data stays compatible and is never lost', () => {
  const legacy = {[K.favorites]: JSON.stringify(['D22', 'd22', 'gone-from-public', 'adil']), [K.recent]: JSON.stringify(['H10', 'D07'])};
  const s = fresh(legacy);
  const favs = s.store.favorites();
  assert.deepEqual(favs.map(f => f.id), ['adil', 'gone-from-public', 'd22', 'D22'], 'newest legacy star first');
  assert.ok(favs.every(f => f.savedAt === null), 'legacy stars have no invented time');
  assert.deepEqual(ids(s), ['D22', 'd22', 'gone-from-public', 'adil'], 'catalog list untouched by reading');
  assert.deepEqual(s.store.history().map(v => [v.id, v.visitedAt]), [['H10', null], ['D07', null]]);
  // A star added later by the catalog (direct write) gets the time it was first seen.
  s.raw.setItem(K.favorites, JSON.stringify([...ids(s), 'H00']));
  s.tick();
  const added = s.store.favorites().find(f => f.id === 'H00');
  assert.ok(added.savedAt > 0);
  assert.equal(s.store.favorites()[0].id, 'H00');
  // Case-sensitive IDs remain distinct records.
  s.store.unsave('d22');
  assert.ok(s.store.isSaved('D22') && !s.store.isSaved('d22'));
});

test('reading history deduplicates, reorders and supports delete and clear', () => {
  const s = fresh({[K.recent]: JSON.stringify(['s1'])});
  s.store.visit('D07');s.tick();s.store.visit('s2');s.tick();s.store.visit('D07');
  const h = s.store.history();
  assert.deepEqual(h.map(v => v.id), ['D07', 's2', 's1']);
  assert.ok(h[0].visitedAt > h[1].visitedAt && h[2].visitedAt === null);
  assert.deepEqual(JSON.parse(s.raw.data.get(K.recent)), ['D07', 's2', 's1'], 'legacy list follows the same order');
  for (let i = 0; i < 40; i++) { s.tick(); s.store.visit('X' + i); }
  assert.equal(JSON.parse(s.raw.data.get(K.recent)).length, 18, 'legacy cap kept for the catalog');
  s.store.forget('X39');
  assert.ok(!s.store.history().some(v => v.id === 'X39'));
  assert.ok(!JSON.parse(s.raw.data.get(K.recent)).includes('X39'));
  s.store.clearHistory();
  assert.deepEqual(s.store.history(), []);
  assert.equal(s.raw.data.get(K.recent), '[]');
});

test('reading progress saves, restores, completes and resets', () => {
  const s = fresh();
  assert.equal(s.store.progress('D07'), null);
  assert.equal(s.store.setProgress('D07', 0.01), false, 'top of page is not saved');
  assert.ok(s.store.setProgress('D07', 0.4567));
  assert.equal(s.store.progress('D07').p, 0.457);
  s.tick();s.store.setProgress('H10', 0.99);
  assert.equal(s.store.progress('H10').p, 1, 'near the end counts as finished');
  assert.deepEqual(s.store.allProgress().map(p => p.id), ['H10', 'D07']);
  // A new store on the same storage restores the position.
  const again = lib.createStore(lib.safeStorage(() => s.raw), () => Date.UTC(2026, 11, 19));
  assert.equal(again.progress('D07').p, 0.457);
  again.resetProgress('D07');
  assert.equal(again.progress('D07'), null);
  again.resetProgress();
  assert.deepEqual(again.allProgress(), []);
  assert.equal(again.setProgress('D07', NaN), false);
  assert.equal(again.setProgress('D07', 7).valueOf(), true);
  assert.equal(again.progress('D07').p, 1, 'ratio clamps to 100%');
});

test('JSON export and import round trip, merge and deduplicate', () => {
  const a = fresh();
  a.store.save('D07');a.tick();a.store.save('s2');a.tick();a.store.save('private-x');
  const known = id => id !== 'private-x';
  const data = a.store.exportFavorites(known);
  assert.equal(data.format, lib.FORMAT);
  assert.equal(data.version, 1);
  assert.deepEqual(data.favorites.map(f => f.id), ['s2', 'D07'], 'only public IDs are exported');
  assert.ok(data.favorites.every(f => typeof f.savedAt === 'string' && !Number.isNaN(Date.parse(f.savedAt))));
  assert.deepEqual(Object.keys(data.favorites[0]).sort(), ['id', 'savedAt'], 'no reading history or progress in the export');

  const b = fresh({[K.favorites]: JSON.stringify(['s2', 'H10'])});
  const report = b.store.importFavorites(JSON.stringify(data), known);
  assert.equal(report.ok, true);
  assert.equal(report.added, 1);
  assert.equal(report.duplicates, 1);
  assert.deepEqual(ids(b), ['s2', 'H10', 'D07']);
  const d07 = b.store.favorites().find(f => f.id === 'D07');
  assert.equal(new Date(d07.savedAt).toISOString(), data.favorites[1].savedAt, 'imported save time kept');
  const twice = b.store.importFavorites(JSON.stringify(data), known);
  assert.equal(twice.added, 0);assert.equal(twice.duplicates, 2);
  // The catalog's own array format is accepted too.
  assert.equal(b.store.importFavorites('["D01","D01","H10"]', known).added, 1);
});

test('invalid and hostile import files are rejected without changes', () => {
  const s = fresh({[K.favorites]: JSON.stringify(['D07'])});
  const known = id => /^(D\d\d|s\d+|H\d\d)$/.test(id);
  const before = s.raw.data.get(K.favorites);
  const cases = {
    '': 'empty', '   ': 'empty', '{not json': 'json', 'null': 'format', '42': 'format', '"D07"': 'format',
    '{"favorites":["D01"]}': 'format', '{"format":"other","version":1,"favorites":[]}': 'format',
    [JSON.stringify({format: lib.FORMAT, version: 2, favorites: []})]: 'version',
    [JSON.stringify({format: lib.FORMAT, version: 1, favorites: {D01: 1}})]: 'format',
    [JSON.stringify(Array.from({length: 1001}, (_, i) => 'D' + i))]: 'count',
    ['[' + '"D01",'.repeat(40000) + '"D02"]']: 'size'
  };
  for (const [text, error] of Object.entries(cases)) {
    const r = s.store.importFavorites(text, known);
    assert.equal(r.ok, false, text.slice(0, 40));
    assert.equal(r.error, error, text.slice(0, 40));
    assert.equal(s.raw.data.get(K.favorites), before);
  }
  const mixed = JSON.stringify({format: lib.FORMAT, version: 1, favorites: [
    '__proto__', 'constructor', {id: '__proto__'}, '<img src=x onerror=alert(1)>', '../members/x', 'D01 ', 'a'.repeat(61), 7, null, [], {id: 'members-only'},
    {id: 'D02', savedAt: '9999-01-01'}, {id: 'H10', savedAt: 'yesterday'}, {id: 's2', savedAt: Date.UTC(2026, 0, 2), extra: '<b>'}]});
  const r = s.store.importFavorites(mixed, known);
  assert.equal(r.ok, true);
  assert.equal(r.added, 3);
  assert.equal(r.invalid + r.unknown, 11);
  assert.deepEqual(ids(s), ['D07', 'D02', 'H10', 's2']);
  assert.equal(Object.getPrototypeOf({}).polluted, undefined);
  const meta = JSON.parse(s.raw.data.get(K.meta));
  assert.equal(meta.saved.s2, Date.UTC(2026, 0, 2));
  assert.ok(meta.saved.D02 < Date.UTC(2027, 0, 1), 'future dates are replaced by the import time');
  assert.equal(Object.keys(meta.saved).includes('__proto__'), false);
  // Corrupt stored values are ignored, not thrown.
  const c = fresh({[K.favorites]: '{"oops"', [K.recent]: '[1,{"a":2},"D07"]', [K.meta]: '{"saved":{"__proto__":5,"D07":"x"},"visits":"nope","progress":{"D07":{"p":4}}}'});
  assert.deepEqual(c.store.favorites(), []);
  assert.deepEqual(c.store.history().map(v => v.id), ['D07']);
  assert.equal(c.store.progress('D07'), null);
});

test('falls back to memory when localStorage is unavailable or full', () => {
  const blocked = lib.createStore(lib.safeStorage(() => { throw new Error('SecurityError'); }));
  assert.equal(blocked.persistent, false);
  blocked.save('D07');blocked.visit('s2');blocked.setProgress('D07', 0.5);
  assert.ok(blocked.isSaved('D07'));
  assert.equal(blocked.history()[0].id, 's2');
  assert.equal(blocked.progress('D07').p, 0.5);
  assert.equal(blocked.importFavorites('["H10"]', () => true).persistent, false);

  let full = false;
  const raw = memoryStorage();
  const quota = {getItem: raw.getItem, removeItem: raw.removeItem, setItem: (k, v) => { if (full && k !== '__tl_probe__') throw new Error('QuotaExceededError'); raw.setItem(k, v); }};
  const store = lib.createStore(lib.safeStorage(() => quota));
  assert.equal(store.persistent, true);
  full = true;
  assert.equal(store.save('D07'), false);
  assert.equal(store.persistent, false);
  assert.ok(store.isSaved('D07'), 'still works for this page');
});

test('private and restricted pages are never recorded', () => {
  const s = fresh();
  for (const path of ['/members/', '/members/D07/', '/MEMBERS/x', '/private/a', '/unlisted/b'])
    assert.equal(s.store.visit('D07', path), false, path);
  assert.equal(s.store.setProgress('D07', 0.5, '/members/report/'), false);
  for (const bad of ['', '../x', 'a b', '<x>', 'x'.repeat(61), '__proto__', 5, null, undefined])
    assert.equal(s.store.visit(bad, '/read/x/'), false, String(bad));
  assert.deepEqual(s.store.history(), []);
  assert.equal(s.store.allProgress().length, 0);
  assert.equal(s.store.save('<script>'), false);
});

test('the build ships /library/ privately, outside the sitemap, with public records only', () => {
  assert.ok(existsSync('rendered/library/index.html'), 'run npm run build first');
  const html = read('rendered/library/index.html', 'utf8');
  for (const name of ['robots', 'googlebot'])
    assert.match(html, new RegExp('<meta content="noindex,nofollow,noarchive" name="' + name + '"/>'));
  assert.match(html, /<link href="https:\/\/tianliao\.me\/library\/" rel="canonical"\/>/);
  assert.match(html, /<title>我的收藏 · 廖天 \| Tian Liao<\/title>/);
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, 'no inline scripts');
  assert.doesNotMatch(read('rendered/sitemap.xml', 'utf8'), /library/);
  const map = JSON.parse(read('rendered/v3/map.json', 'utf8')).map(x => x.path);
  assert.ok(map.includes('/library/'));

  const registry = JSON.parse(read('registry.json', 'utf8'));
  const index = JSON.parse(read('rendered/library/records.js', 'utf8').replace(/^window\.tlLibraryIndex=/, '').replace(/;$/, ''));
  const pub = new Set(registry.filter(r => r.visibility === 'PUBLIC').map(r => r.id));
  assert.equal(index.length, pub.size);
  for (const r of index) {
    assert.ok(pub.has(r.id), r.id);
    assert.ok(r.href.startsWith('/') && !/^\/(members|private|unlisted)(\/|$)/i.test(r.href), r.id);
    assert.deepEqual(Object.keys(r).filter(k => /brief|fulltext|history|search/.test(k)), [], 'no page bodies in the lookup');
  }
  assert.ok(index.some(r => r.id === 'D22') && index.some(r => r.id === 'd22'));
});

test('every page loads the shared store; the catalog links to /library/', () => {
  const map = JSON.parse(read('rendered/v3/map.json', 'utf8')).map(x => x.path);
  for (const p of map) assert.match(read('rendered' + p + 'index.html', 'utf8'), /<script defer="" src="\/v3\/library-store\.js"><\/script>/, p);
  const catalog = read('rendered/catalog/index.html', 'utf8');
  assert.match(catalog, /<a href="\/library\/">我的收藏<\/a>/);
  const pairs = new Map(JSON.parse(read('design/translations.json', 'utf8')).map(([en, zh]) => [zh, en]));
  assert.equal(pairs.get('我的收藏'), 'My Library');
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|navigator\.sendBeacon/, 'store never sends data');
  assert.doesNotMatch(read('public/library/library.js', 'utf8'), /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|innerHTML/, 'page never sends data or injects HTML');
});
