/* Personal library store. Favorites, reading history and reading progress stay in this browser.
   Nothing here sends data anywhere. Keeps the formats of tl-public-favorites-v1 and tl-v2-recent. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else if (root && root.document) api.boot(root);
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const KEYS = Object.freeze({favorites: 'tl-public-favorites-v1', recent: 'tl-v2-recent', meta: 'tl-library-v1'});
  const FORMAT = 'tianliao-library-favorites';
  const LIMITS = Object.freeze({visits: 60, recent: 18, progress: 120, favorites: 1000, importBytes: 200000});
  const FORBIDDEN = new Set(['__proto__', 'prototype', 'constructor']);
  const EARLIEST = Date.UTC(2020, 0, 1);
  // Stable public record IDs. Case matters: D22 and d22 are different records.
  const validId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(id) && !FORBIDDEN.has(id);
  const privatePath = p => /^\/(?:members|private|unlisted)(?:\/|$)/i.test(String(p || ''));

  // A storage that never throws. Falls back to memory when the browser blocks or fills localStorage.
  function safeStorage(getter) {
    const memory = new Map();
    let backing = null, persistent = false;
    try {
      backing = getter();
      const probe = '__tl_probe__';
      backing.setItem(probe, '1');backing.removeItem(probe);
      persistent = true;
    } catch { backing = null; }
    return {
      get persistent() { return persistent; },
      get(key) {
        if (persistent) { try { return backing.getItem(key); } catch { persistent = false; } }
        return memory.has(key) ? memory.get(key) : null;
      },
      set(key, value) {
        memory.set(key, value);
        if (!persistent) return false;
        try { backing.setItem(key, value); return true; } catch { persistent = false; return false; }
      },
      remove(key) {
        memory.delete(key);
        if (persistent) { try { backing.removeItem(key); } catch { persistent = false; } }
      }
    };
  }

  function parse(text, fallback) {
    if (typeof text !== 'string' || !text) return fallback;
    try { return JSON.parse(text); } catch { return fallback; }
  }
  const time = v => {
    const n = typeof v === 'number' ? v : typeof v === 'string' ? Date.parse(v) : NaN;
    return Number.isFinite(n) ? n : NaN;
  };

  function createStore(storage, clock) {
    const now = () => Math.round(clock ? clock() : Date.now());
    const plausible = t => Number.isFinite(t) && t >= EARLIEST && t <= now() + 864e5;

    function readIds(key, limit) {
      const raw = parse(storage.get(key), []);
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      for (const id of raw) if (validId(id) && !seen.has(id)) seen.add(id);
      return [...seen].slice(0, limit);
    }
    function readMeta() {
      const raw = parse(storage.get(KEYS.meta), null);
      const meta = {fresh: !raw || typeof raw !== 'object' || Array.isArray(raw), saved: new Map(), visits: [], progress: new Map()};
      if (meta.fresh) return meta;
      if (raw.saved && typeof raw.saved === 'object')
        for (const [id, t] of Object.entries(raw.saved)) if (validId(id) && Number.isFinite(t) && t >= 0) meta.saved.set(id, t);
      if (Array.isArray(raw.visits)) {
        const seen = new Set();
        for (const v of raw.visits) {
          if (!Array.isArray(v) || !validId(v[0]) || !plausible(v[1]) || seen.has(v[0])) continue;
          seen.add(v[0]);meta.visits.push([v[0], v[1]]);
        }
      }
      if (raw.progress && typeof raw.progress === 'object')
        for (const [id, v] of Object.entries(raw.progress))
          if (validId(id) && v && Number.isFinite(v.p) && v.p >= 0 && v.p <= 1 && plausible(v.t)) meta.progress.set(id, {p: v.p, t: v.t});
      return meta;
    }
    function writeMeta(meta) {
      const visits = meta.visits.slice().sort((a, b) => b[1] - a[1]).slice(0, LIMITS.visits);
      const progress = [...meta.progress].sort((a, b) => b[1].t - a[1].t).slice(0, LIMITS.progress);
      const out = {v: 1, saved: Object.fromEntries(meta.saved), visits, progress: Object.fromEntries(progress)};
      return storage.set(KEYS.meta, JSON.stringify(out));
    }
    // The catalog adds stars without timestamps. Date new ones; legacy stars keep an unknown time.
    function reconcile() {
      const ids = readIds(KEYS.favorites, LIMITS.favorites), meta = readMeta();
      let changed = meta.fresh;
      for (const id of ids) if (!meta.saved.has(id)) { meta.saved.set(id, meta.fresh ? 0 : now()); changed = true; }
      for (const id of [...meta.saved.keys()]) if (!ids.includes(id)) { meta.saved.delete(id); changed = true; }
      if (changed) writeMeta(meta);
      return {ids, meta};
    }

    function favorites() {
      const {ids, meta} = reconcile();
      return ids.map((id, order) => ({id, savedAt: meta.saved.get(id) || null, order}))
        .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0) || b.order - a.order);
    }
    const isSaved = id => readIds(KEYS.favorites, LIMITS.favorites).includes(id);
    function save(id, at) {
      if (!validId(id)) return false;
      const {ids, meta} = reconcile();
      if (!ids.includes(id)) ids.push(id);
      meta.saved.set(id, plausible(at) ? at : (meta.saved.get(id) || now()));
      const ok = storage.set(KEYS.favorites, JSON.stringify(ids.slice(0, LIMITS.favorites)));
      writeMeta(meta);
      return ok;
    }
    function unsave(id) {
      const {ids, meta} = reconcile();
      meta.saved.delete(id);
      const ok = storage.set(KEYS.favorites, JSON.stringify(ids.filter(x => x !== id)));
      writeMeta(meta);
      return ok;
    }
    const toggle = id => isSaved(id) ? (unsave(id), false) : (save(id), true);

    // History: timestamped visits merged with the legacy list that the catalog and search still read.
    function history() {
      const {meta} = reconcile();
      const rows = meta.visits.slice().sort((a, b) => b[1] - a[1]).map(([id, t]) => ({id, visitedAt: t}));
      for (const id of readIds(KEYS.recent, LIMITS.recent)) if (!rows.some(r => r.id === id)) rows.push({id, visitedAt: null});
      return rows;
    }
    function visit(id, path) {
      if (!validId(id) || privatePath(path)) return false;
      const {meta} = reconcile();
      meta.visits = [[id, now()], ...meta.visits.filter(v => v[0] !== id)];
      writeMeta(meta);
      return storage.set(KEYS.recent, JSON.stringify([id, ...readIds(KEYS.recent, LIMITS.recent).filter(x => x !== id)].slice(0, LIMITS.recent)));
    }
    function forget(id) {
      const {meta} = reconcile();
      meta.visits = meta.visits.filter(v => v[0] !== id);
      writeMeta(meta);
      storage.set(KEYS.recent, JSON.stringify(readIds(KEYS.recent, LIMITS.recent).filter(x => x !== id)));
    }
    function clearHistory() {
      const {meta} = reconcile();
      meta.visits = [];writeMeta(meta);
      storage.set(KEYS.recent, '[]');
    }

    // Progress is a scroll ratio from 0 to 1, saved for long public reading pages only.
    function progress(id) { const v = reconcile().meta.progress.get(id); return v ? {p: v.p, updatedAt: v.t} : null; }
    function allProgress() {
      return [...reconcile().meta.progress].map(([id, v]) => ({id, p: v.p, updatedAt: v.t})).sort((a, b) => b.updatedAt - a.updatedAt);
    }
    function setProgress(id, ratio, path) {
      if (!validId(id) || privatePath(path) || !Number.isFinite(ratio)) return false;
      let p = Math.min(1, Math.max(0, ratio));
      if (p < 0.02) return false;
      if (p >= 0.98) p = 1;
      const {meta} = reconcile();
      meta.progress.set(id, {p: Math.round(p * 1000) / 1000, t: now()});
      return writeMeta(meta);
    }
    function resetProgress(id) {
      const {meta} = reconcile();
      if (id === undefined) meta.progress.clear(); else meta.progress.delete(id);
      writeMeta(meta);
    }

    function exportFavorites(lookup) {
      const known = typeof lookup === 'function' ? lookup : () => true;
      return {
        format: FORMAT, version: 1, exportedAt: new Date(now()).toISOString(),
        note: 'Saved only in this browser. Contains public project IDs only.',
        favorites: favorites().filter(f => known(f.id)).map(f => ({id: f.id, savedAt: f.savedAt ? new Date(f.savedAt).toISOString() : null}))
      };
    }
    // Accepts this export format or a plain array of IDs (the catalog's own format).
    function readImport(text, known) {
      const result = {ok: false, error: '', entries: [], invalid: 0, unknown: 0};
      if (typeof text !== 'string' || !text.trim()) { result.error = 'empty'; return result; }
      if (text.length > LIMITS.importBytes) { result.error = 'size'; return result; }
      let data;
      try { data = JSON.parse(text); } catch { result.error = 'json'; return result; }
      let list = null;
      if (Array.isArray(data)) list = data;
      else if (data && typeof data === 'object' && data.format === FORMAT && Number.isInteger(data.version)) {
        if (data.version > 1) { result.error = 'version'; return result; }
        list = data.favorites;
      }
      if (!Array.isArray(list)) { result.error = 'format'; return result; }
      if (list.length > LIMITS.favorites) { result.error = 'count'; return result; }
      const seen = new Set();
      for (const item of list) {
        const id = typeof item === 'string' ? item : item && typeof item === 'object' && !Array.isArray(item) ? item.id : undefined;
        if (!validId(id)) { result.invalid++; continue; }
        if (typeof known === 'function' && !known(id)) { result.unknown++; continue; }
        if (seen.has(id)) continue;
        seen.add(id);
        const at = item && typeof item === 'object' ? time(item.savedAt) : NaN;
        result.entries.push({id, savedAt: plausible(at) ? at : null});
      }
      result.ok = true;
      return result;
    }
    function importFavorites(text, known) {
      const parsed = readImport(text, known);
      const report = {ok: parsed.ok, error: parsed.error, added: 0, duplicates: 0, invalid: parsed.invalid, unknown: parsed.unknown};
      if (!parsed.ok) return report;
      const {ids, meta} = reconcile();
      const room = LIMITS.favorites - ids.length;
      for (const {id, savedAt} of parsed.entries) {
        if (ids.includes(id)) {
          report.duplicates++;
          if (savedAt && !meta.saved.get(id)) meta.saved.set(id, savedAt);
          continue;
        }
        if (report.added >= room) { report.invalid++; continue; }
        ids.push(id);meta.saved.set(id, savedAt || now());report.added++;
      }
      // Earlier saves keep their place when sorting by time.
      storage.set(KEYS.favorites, JSON.stringify(ids));
      writeMeta(meta);
      report.persistent = storage.persistent;
      return report;
    }

    return {
      get persistent() { return storage.persistent; },
      favorites, isSaved, save, unsave, toggle,
      history, visit, forget, clearHistory,
      progress, allProgress, setProgress, resetProgress,
      exportFavorites, readImport, importFavorites
    };
  }

  // Page integration: record public record visits, keep the legacy history in step, track reading position.
  function boot(win) {
    const doc = win.document;
    const storage = safeStorage(() => win.localStorage);
    const store = createStore(storage);
    const path = () => win.location.pathname;
    const own = () => doc.body && doc.body.dataset.record;
    const api = Object.assign(Object.create(null), store, {validId, keys: KEYS, format: FORMAT, limits: LIMITS, createStore, safeStorage});
    win.tlLibrary = api;

    // The catalog and site search call window.tlHistory; keep both lists in step.
    const legacy = win.tlHistory;
    if (legacy && typeof legacy === 'object') {
      const remember = legacy.remember, clear = legacy.clear;
      win.tlHistory = Object.assign({}, legacy, {
        remember(id) { if (typeof remember === 'function') remember(id); store.visit(id, path()); },
        clear() { if (typeof clear === 'function') clear(); store.clearHistory(); }
      });
    }
    if (privatePath(path())) return;
    // Settle legacy stars first, so a star added on this page gets its own date.
    store.favorites();
    if (validId(own())) store.visit(own(), path());
    doc.addEventListener('click', e => {
      const t = e.target && e.target.closest ? e.target : null;
      const a = t && t.closest('a[data-record]');
      if (a && validId(a.dataset.record)) store.visit(a.dataset.record, path());
      // Catalog stars write the favorites list directly; date them right after.
      if (t && t.closest('[data-star]')) win.setTimeout(() => store.favorites(), 0);
    });

    const id = own();
    if (!validId(id)) return;
    const scroller = () => doc.scrollingElement || doc.documentElement;
    const room = () => scroller().scrollHeight - win.innerHeight;
    const long = () => path().startsWith('/read/') || room() > win.innerHeight * 1.5;
    let timer = 0, moved = false;
    const record = () => {
      timer = 0;
      if (!moved || !long() || room() <= 0) return;
      store.setProgress(id, scroller().scrollTop / room(), path());
    };
    win.addEventListener('scroll', () => { moved = true; if (!timer) timer = win.setTimeout(record, 400); }, {passive: true});
    win.addEventListener('pagehide', record);
    doc.addEventListener('visibilitychange', () => { if (doc.visibilityState === 'hidden') record(); });
    // /library/ links here with #tl-resume to continue reading.
    if (win.location.hash === '#tl-resume') {
      const resume = () => {
        const saved = store.progress(id);
        win.history.replaceState(win.history.state, '', path() + win.location.search);
        if (!saved) return;
        // rAF pauses in background tabs; the timer is a fallback. Scrolling twice to the same place is harmless.
        const go = () => { if (room() > 0) win.scrollTo(0, Math.round(saved.p * room())); };
        win.requestAnimationFrame(go);win.setTimeout(go, 150);
      };
      if (doc.readyState === 'complete') resume(); else win.addEventListener('load', resume, {once: true});
    }
  }

  return {KEYS, FORMAT, LIMITS, validId, privatePath, safeStorage, createStore, boot};
});
