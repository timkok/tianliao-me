/* My Library. Reads window.tlLibrary (/v3/library-store.js) and the public record index.
   Personal data stays in this browser: no network requests, no uploads. */
(() => {
  'use strict';
  // The shared store (/v3/library-store.js) loads after this file; start once every deferred script has run.
  let started = false;
  const boot = () => { if (!started && window.tlLibrary) { started = true;start(); } };
  if (window.tlLibrary) boot();
  else if (document.readyState === 'complete') setTimeout(boot, 0);
  else document.addEventListener('DOMContentLoaded', boot, {once: true});

  function start() {
    const root = document.getElementById('library');
    const store = window.tlLibrary;
    const index = new Map((Array.isArray(window.tlLibraryIndex) ? window.tlLibraryIndex : []).map(r => [r.id, r]));
    if (!root || !store) return;
    const known = id => index.has(id);
    const lang = () => document.documentElement.lang.startsWith('en') ? 'en' : 'zh';

    const TEXT = {
      zh: {
        title: '我的收藏', lead: '收藏、阅读历史和阅读进度只保存在这台设备的浏览器里，不会上传。换设备时可以导出收藏夹，再在另一台设备导入。',
        memory: '浏览器没有开放本地存储（例如隐私模式或已禁用 Cookie）。本页改动只在关闭前有效。',
        tabs: ['收藏夹', '阅读历史', '阅读进度', '数据管理'], sections: '我的收藏分区',
        search: '搜索收藏', searchHint: '按名称或简介搜索', type: '项目类型', sort: '排序',
        allTypes: '全部类型', newest: '最近收藏在前', oldest: '最早收藏在前', name: '按名称',
        types: {研究: '研究', 网站: '网站', 文档: '指南', 代码: '代码'},
        shown: (n, all) => n === all ? '共 ' + all + ' 项' : '显示 ' + n + ' 项，共 ' + all + ' 项',
        savedAt: t => '收藏于 ' + t, savedUnknown: '早期收藏，时间未记录',
        visitedAt: t => '访问于 ' + t, visitedUnknown: '早期记录，时间未记录',
        updatedAt: t => '更新于 ' + t,
        save: n => '收藏 ' + n, unsave: n => '取消收藏 ' + n, saveShort: '收藏', unsaveShort: '已收藏',
        remove: n => '删除访问记录 ' + n, removeShort: '删除',
        read: p => '已读 ' + p + '%', done: '已读完', resume: '继续阅读', again: '重新阅读', reset: '重置进度', resetFor: n => '重置阅读进度 ' + n,
        emptySaved: '还没有收藏。打开全部目录，点项目旁的星标；也可以在下方搜索添加。', noMatch: '没有匹配的收藏，请换个关键词或类型。',
        emptyHistory: '还没有阅读历史。打开公开项目后，最近访问会自动出现在这里。',
        emptyProgress: '还没有阅读进度。打开长篇阅读页面并向下滚动，位置会自动保存。',
        browse: '浏览全部目录', hidden: n => n + ' 项收藏不在当前公开目录中，已保留，暂不显示。',
        add: '添加收藏', addHint: '搜索公开项目', addEmpty: '没有找到匹配的公开项目。',
        clear: '清空历史', confirmClear: '确定清空全部阅读历史？', confirmYes: '确定清空', cancel: '取消', cleared: '已清空阅读历史。',
        resetAll: '重置全部进度', confirmReset: '确定重置全部阅读进度？', confirmResetYes: '确定重置', resetDone: '已重置阅读进度。',
        removed: n => '已取消收藏《' + n + '》。', undo: '撤销', added: n => '已收藏《' + n + '》。', forgotten: n => '已删除《' + n + '》的访问记录。',
        exportTitle: '导出收藏夹', exportText: '下载 JSON 文件，只包含公开项目编号和收藏时间。', exportButton: '导出 JSON',
        exported: n => '已导出 ' + n + ' 项收藏。', exportEmpty: '收藏夹为空，没有可导出的内容。',
        importTitle: '导入并合并', importText: '选择之前导出的 JSON 文件。重复项自动跳过，不会覆盖现有收藏。文件不超过 200 KB。', importLabel: '选择 JSON 文件',
        imported: r => '导入完成：新增 ' + r.added + ' 项，跳过重复 ' + r.duplicates + ' 项' + (r.invalid + r.unknown ? '，忽略无效或非公开条目 ' + (r.invalid + r.unknown) + ' 项' : '') + '。',
        importErrors: {empty: '文件是空的。', size: '文件超过 200 KB，未导入。', json: '无法读取：不是有效的 JSON 文件。', format: '格式不符：请选择从本页导出的收藏文件。', version: '文件版本较新，请更新网页后再导入。', count: '条目过多，未导入。', type: '请选择 .json 文件。', read: '无法读取这个文件。'},
        privacyTitle: '隐私说明', privacy: ['数据保存在浏览器的本地存储中，网站服务器看不到。', '只记录公开项目，不记录私人专区或受限页面。', '清除浏览器数据会同时删除这里的记录。共用设备用完后可清空历史。'],
        progressLabel: n => n + ' 的阅读进度'
      },
      en: {
        title: 'My Library', lead: 'Favorites, reading history and reading progress are stored only in this browser and never uploaded. Export your favorites to move them to another device.',
        memory: 'This browser blocks local storage (for example in private mode or with cookies disabled). Changes last only until you close this page.',
        tabs: ['Favorites', 'History', 'Progress', 'Data'], sections: 'Library sections',
        search: 'Search favorites', searchHint: 'Search by title or description', type: 'Project type', sort: 'Sort',
        allTypes: 'All types', newest: 'Newest saved first', oldest: 'Oldest saved first', name: 'By title',
        types: {研究: 'Research', 网站: 'Website', 文档: 'Guide', 代码: 'Code'},
        shown: (n, all) => n === all ? all + (all === 1 ? ' item' : ' items') : n + ' of ' + all + ' items',
        savedAt: t => 'Saved ' + t, savedUnknown: 'Saved earlier, time not recorded',
        visitedAt: t => 'Visited ' + t, visitedUnknown: 'Earlier visit, time not recorded',
        updatedAt: t => 'Updated ' + t,
        save: n => 'Save ' + n, unsave: n => 'Remove from favorites: ' + n, saveShort: 'Save', unsaveShort: 'Saved',
        remove: n => 'Delete visit: ' + n, removeShort: 'Delete',
        read: p => p + '% read', done: 'Finished', resume: 'Continue reading', again: 'Read again', reset: 'Reset', resetFor: n => 'Reset reading progress: ' + n,
        emptySaved: 'No favorites yet. Star projects in the library, or search below to add one.', noMatch: 'No favorites match. Try another word or type.',
        emptyHistory: 'No reading history yet. Public projects you open will appear here.',
        emptyProgress: 'No reading progress yet. Open a long article and scroll; your place is saved automatically.',
        browse: 'Browse all projects', hidden: n => n + (n === 1 ? ' favorite is' : ' favorites are') + ' not in the current public library. Kept, but not shown.',
        add: 'Add favorites', addHint: 'Search public projects', addEmpty: 'No public projects match.',
        clear: 'Clear history', confirmClear: 'Clear your whole reading history?', confirmYes: 'Clear', cancel: 'Cancel', cleared: 'Reading history cleared.',
        resetAll: 'Reset all progress', confirmReset: 'Reset all reading progress?', confirmResetYes: 'Reset', resetDone: 'Reading progress reset.',
        removed: n => 'Removed “' + n + '” from favorites.', undo: 'Undo', added: n => 'Saved “' + n + '”.', forgotten: n => 'Deleted the visit to “' + n + '”.',
        exportTitle: 'Export favorites', exportText: 'Download a JSON file with public project IDs and save times only.', exportButton: 'Export JSON',
        exported: n => 'Exported ' + n + (n === 1 ? ' favorite.' : ' favorites.'), exportEmpty: 'Your favorites list is empty. Nothing to export.',
        importTitle: 'Import and merge', importText: 'Choose a JSON file exported from this page. Duplicates are skipped and existing favorites are kept. Up to 200 KB.', importLabel: 'Choose a JSON file',
        imported: r => 'Import complete: ' + r.added + ' added, ' + r.duplicates + ' duplicates skipped' + (r.invalid + r.unknown ? ', ' + (r.invalid + r.unknown) + ' invalid or non-public entries ignored' : '') + '.',
        importErrors: {empty: 'The file is empty.', size: 'The file is larger than 200 KB and was not imported.', json: 'Could not read the file: it is not valid JSON.', format: 'Unrecognized format. Choose a favorites file exported from this page.', version: 'This file comes from a newer version. Reload the page and try again.', count: 'Too many entries. Nothing was imported.', type: 'Choose a .json file.', read: 'Could not read this file.'},
        privacyTitle: 'Privacy', privacy: ['Data lives in this browser’s local storage. The website server cannot see it.', 'Only public projects are recorded. Private and restricted pages are never tracked.', 'Clearing browser data also deletes these records. On a shared device, clear your history when you finish.'],
        progressLabel: n => 'Reading progress for ' + n
      }
    };
    const t = () => TEXT[lang()];
    const PANELS = ['favorites', 'history', 'progress', 'data'];
    const live = h('div', {class: 'lib-status', role: 'status', 'aria-live': 'polite', id: 'lib-status', 'data-user-content': ''});
    const state = {panel: PANELS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'favorites', q: '', type: '', sort: 'newest', add: '', confirm: '', message: null, focus: null};

    function h(tag, attrs, ...kids) {
      const el = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs || {})) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
        else if (k === 'dataset') Object.assign(el.dataset, v);
        else if (k in el && typeof v !== 'string') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
      for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) el.append(kid.nodeType ? kid : String(kid));
      return el;
    }
    const title = r => r ? (lang() === 'en' ? r.title_en : r.title_zh) || r.title_zh || r.id : '';
    // Some records repeat the title as their description; show nothing rather than a duplicate.
    const blurb = r => { const d = (lang() === 'en' ? r.description_en : r.description_zh) || ''; return d === title(r) ? '' : d; };
    const typeName = r => t().types[r.category] || r.category;
    const when = ms => {
      try { return new Intl.DateTimeFormat(lang() === 'en' ? 'en-US' : 'zh-CN', {dateStyle: 'medium', timeStyle: 'short'}).format(new Date(ms)); }
      catch { return new Date(ms).toISOString().slice(0, 16).replace('T', ' '); }
    };
    const iso = ms => new Date(ms).toISOString();
    const searchKey = s => String(s || '').toLowerCase().normalize('NFKC').replace(/[\s_.·｜/×—-]+/g, '');

    function say(text, undo) { state.message = {text, undo}; }
    function starButton(r, compact) {
      const on = store.isSaved(r.id);
      return h('button', {type: 'button', class: 'lib-star' + (on ? ' on' : ''), 'aria-pressed': String(on), 'aria-label': on ? t().unsave(title(r)) : t().save(title(r)), dataset: {act: 'star', id: r.id}},
        h('span', {'aria-hidden': 'true', class: 'lib-star-icon'}, on ? '★' : '☆'), compact ? null : h('span', {class: 'lib-star-text'}, on ? t().unsaveShort : t().saveShort));
    }
    function card(r, meta, actions) {
      const p = store.progress(r.id);
      return h('li', {class: 'lib-card', dataset: {id: r.id}},
        h('img', {src: r.thumbnail, alt: '', 'aria-hidden': 'true', width: '72', height: '48', loading: 'lazy', class: 'lib-thumb'}),
        h('div', {class: 'lib-body'},
          h('a', {href: r.href, class: 'lib-title'}, title(r)),
          h('p', {class: 'lib-meta'}, h('span', {class: 'lib-type'}, typeName(r)), meta),
          blurb(r) ? h('p', {class: 'lib-desc'}, blurb(r)) : null,
          p ? h('p', {class: 'lib-mini'}, p.p >= 1 ? t().done : t().read(Math.round(p.p * 100))) : null),
        h('div', {class: 'lib-actions'}, actions));
    }
    const time = (ms, text) => h('time', {datetime: iso(ms)}, text(when(ms)));
    const empty = (text, link) => h('div', {class: 'lib-empty', role: 'note'}, h('p', null, text), link ? h('a', {href: '/catalog/', class: 'lib-btn'}, t().browse) : null);
    function confirmBox(key, question, yes) {
      if (state.confirm !== key) return null;
      return h('div', {class: 'lib-confirm', role: 'group', 'aria-label': question},
        h('p', null, question),
        h('button', {type: 'button', class: 'lib-btn danger', dataset: {act: key + '-yes'}}, yes),
        h('button', {type: 'button', class: 'lib-btn', dataset: {act: 'cancel'}}, t().cancel));
    }

    function favoritesPanel() {
      const all = store.favorites(), shown = all.filter(f => known(f.id)), hidden = all.length - shown.length;
      const types = [...new Set([...index.values()].map(r => r.category))];
      const controls = h('div', {class: 'lib-controls'},
        h('label', {class: 'lib-field'}, h('span', null, t().search), h('input', {type: 'search', id: 'lib-q', maxlength: '120', autocomplete: 'off', placeholder: t().searchHint, value: state.q, 'aria-controls': 'lib-fav-results', dataset: {act: 'q'}})),
        h('label', {class: 'lib-field'}, h('span', null, t().type), h('select', {id: 'lib-type', 'aria-controls': 'lib-fav-results', dataset: {act: 'type'}},
          h('option', {value: ''}, t().allTypes), types.map(k => h('option', {value: k, selected: state.type === k}, t().types[k] || k)))),
        h('label', {class: 'lib-field'}, h('span', null, t().sort), h('select', {id: 'lib-sort', 'aria-controls': 'lib-fav-results', dataset: {act: 'sort'}},
          [['newest', t().newest], ['oldest', t().oldest], ['name', t().name]].map(([v, l]) => h('option', {value: v, selected: state.sort === v}, l)))));
      return [shown.length ? controls : null, h('div', {id: 'lib-fav-results'}, favoriteResults(shown)),
        hidden ? h('p', {class: 'lib-note'}, t().hidden(hidden)) : null, addBox()];
    }
    function favoriteResults(shown) {
      const terms = state.q.trim().split(/\s+/).map(searchKey).filter(Boolean);
      let rows = shown.filter(f => {
        const r = index.get(f.id);
        if (state.type && r.category !== state.type) return false;
        const text = searchKey([r.title_zh, r.title_en, r.description_zh, r.description_en, r.id].join(' '));
        return terms.every(x => text.includes(x));
      });
      if (state.sort === 'oldest') rows = rows.slice().reverse();
      if (state.sort === 'name') rows = rows.slice().sort((a, b) => title(index.get(a.id)).localeCompare(title(index.get(b.id)), lang() === 'en' ? 'en' : 'zh-CN'));
      const list = rows.length ? h('ul', {class: 'lib-list', id: 'lib-saved-list'}, rows.map(f => {
        const r = index.get(f.id);
        return card(r, f.savedAt ? time(f.savedAt, t().savedAt) : h('span', null, t().savedUnknown), starButton(r));
      })) : empty(shown.length ? t().noMatch : t().emptySaved, !shown.length);
      return [shown.length ? h('p', {class: 'lib-count', id: 'lib-count'}, t().shown(rows.length, shown.length)) : null, list];
    }
    function addBox() {
      return h('section', {class: 'lib-add', 'aria-labelledby': 'lib-add-h'},
        h('h3', {id: 'lib-add-h'}, t().add),
        h('label', {class: 'lib-field wide'}, h('span', {class: 'lib-sr'}, t().addHint), h('input', {type: 'search', id: 'lib-add', maxlength: '120', autocomplete: 'off', placeholder: t().addHint, value: state.add, 'aria-controls': 'lib-add-results', dataset: {act: 'add'}})),
        h('div', {id: 'lib-add-results'}, addResults()));
    }
    function addResults() {
      const terms = state.add.trim().split(/\s+/).map(searchKey).filter(Boolean);
      const hits = terms.length ? [...index.values()].filter(r => {
        const text = searchKey([r.title_zh, r.title_en, r.description_zh, r.description_en, r.id].join(' '));
        return terms.every(x => text.includes(x));
      }).slice(0, 8) : [];
      return terms.length ? (hits.length ? h('ul', {class: 'lib-hits'}, hits.map(r => h('li', null, h('a', {href: r.href}, title(r)), h('span', {class: 'lib-type'}, typeName(r)), starButton(r, true))))
          : h('p', {class: 'lib-note'}, t().addEmpty)) : null;
    }
    // Update results only, so typing (including IME composition) never loses the input box.
    function refresh(which) {
      const box = root.querySelector(which === 'add' ? '#lib-add-results' : '#lib-fav-results');
      if (!box) return render();
      box.replaceChildren(...[which === 'add' ? addResults() : favoriteResults(store.favorites().filter(f => known(f.id)))].flat().filter(Boolean));
    }
    function historyPanel() {
      const rows = store.history().filter(v => known(v.id));
      if (!rows.length) return [empty(t().emptyHistory, true)];
      return [h('div', {class: 'lib-bar'}, h('p', {class: 'lib-count'}, t().shown(rows.length, rows.length)),
        h('button', {type: 'button', class: 'lib-btn', dataset: {act: 'clear'}}, t().clear)),
      confirmBox('clear', t().confirmClear, t().confirmYes),
      h('ol', {class: 'lib-list', id: 'lib-history-list'}, rows.map(v => {
        const r = index.get(v.id);
        return card(r, v.visitedAt ? time(v.visitedAt, t().visitedAt) : h('span', null, t().visitedUnknown), [starButton(r, true),
          h('button', {type: 'button', class: 'lib-btn quiet', 'aria-label': t().remove(title(r)), dataset: {act: 'forget', id: r.id}}, t().removeShort)]);
      }))];
    }
    function progressPanel() {
      const rows = store.allProgress().filter(v => known(v.id));
      if (!rows.length) return [empty(t().emptyProgress, true)];
      return [h('div', {class: 'lib-bar'}, h('p', {class: 'lib-count'}, t().shown(rows.length, rows.length)),
        h('button', {type: 'button', class: 'lib-btn', dataset: {act: 'resetall'}}, t().resetAll)),
      confirmBox('resetall', t().confirmReset, t().confirmResetYes),
      h('ul', {class: 'lib-list', id: 'lib-progress-list'}, rows.map(v => {
        const r = index.get(v.id), pct = Math.round(v.p * 100);
        return h('li', {class: 'lib-card', dataset: {id: r.id}},
          h('img', {src: r.thumbnail, alt: '', 'aria-hidden': 'true', width: '72', height: '48', loading: 'lazy', class: 'lib-thumb'}),
          h('div', {class: 'lib-body'}, h('a', {href: r.href, class: 'lib-title'}, title(r)),
            h('p', {class: 'lib-meta'}, h('span', {class: 'lib-type'}, typeName(r)), time(v.updatedAt, t().updatedAt)),
            h('div', {class: 'lib-progress'}, h('progress', {max: '100', value: String(pct), 'aria-label': t().progressLabel(title(r))}, pct + '%'),
              h('span', null, v.p >= 1 ? t().done : t().read(pct)))),
          h('div', {class: 'lib-actions'},
            h('a', {class: 'lib-btn primary', href: r.href + (v.p >= 1 ? '' : '#tl-resume')}, v.p >= 1 ? t().again : t().resume),
            h('button', {type: 'button', class: 'lib-btn quiet', 'aria-label': t().resetFor(title(r)), dataset: {act: 'reset', id: r.id}}, t().reset)));
      }))];
    }
    function dataPanel() {
      return [h('section', {class: 'lib-box', 'aria-labelledby': 'lib-exp-h'}, h('h3', {id: 'lib-exp-h'}, t().exportTitle), h('p', null, t().exportText),
        h('button', {type: 'button', class: 'lib-btn primary', dataset: {act: 'export'}}, t().exportButton)),
      h('section', {class: 'lib-box', 'aria-labelledby': 'lib-imp-h'}, h('h3', {id: 'lib-imp-h'}, t().importTitle), h('p', {id: 'lib-imp-d'}, t().importText),
        h('label', {class: 'lib-file'}, h('span', null, t().importLabel), h('input', {type: 'file', id: 'lib-file', accept: '.json,application/json', 'aria-describedby': 'lib-imp-d', dataset: {act: 'import'}}))),
      h('section', {class: 'lib-box', 'aria-labelledby': 'lib-priv-h'}, h('h3', {id: 'lib-priv-h'}, t().privacyTitle), h('ul', {class: 'lib-points'}, t().privacy.map(x => h('li', null, x))))];
    }

    function render() {
      const active = document.activeElement, keep = state.focus || (active && root.contains(active) && active.id ? '#' + active.id : null);
      const caret = active && active.id && typeof active.selectionStart === 'number' ? active.selectionStart : null;
      const counts = [store.favorites().filter(f => known(f.id)).length, store.history().filter(v => known(v.id)).length, store.allProgress().filter(v => known(v.id)).length, null];
      const tabs = h('div', {class: 'lib-tabs', role: 'tablist', 'aria-label': t().sections}, PANELS.map((k, i) =>
        h('button', {type: 'button', role: 'tab', id: 'lib-tab-' + k, 'aria-controls': 'lib-panel', 'aria-selected': String(state.panel === k), tabindex: state.panel === k ? '0' : '-1', dataset: {act: 'tab', panel: k}},
          t().tabs[i], counts[i] === null ? null : h('span', {class: 'lib-badge'}, String(counts[i])))));
      const body = {favorites: favoritesPanel, history: historyPanel, progress: progressPanel, data: dataPanel}[state.panel]();
      const msg = state.message;
      root.replaceChildren(...[
        h('header', {class: 'lib-head'}, h('h1', null, t().title), h('p', null, t().lead)),
        store.persistent ? null : h('p', {class: 'lib-warn', role: 'alert'}, t().memory),
        tabs,
        h('section', {id: 'lib-panel', class: 'lib-panel', role: 'tabpanel', 'aria-labelledby': 'lib-tab-' + state.panel, tabindex: '-1'},
          h('h2', {class: 'lib-sr'}, t().tabs[PANELS.indexOf(state.panel)]), body)].filter(Boolean));
      // One persistent live region, so screen readers announce each change once.
      const said = msg ? msg.text : '';
      if (live.dataset.said !== said || !msg) {
        live.dataset.said = said;
        live.replaceChildren(...(msg ? [h('span', null, msg.text), msg.undo ? h('button', {type: 'button', class: 'lib-btn quiet', dataset: {act: 'undo'}}, t().undo) : ''] : []));
      }
      state.focus = null;
      const target = keep && root.querySelector(keep);
      if (target) {
        target.focus({preventScroll: true});
        if (caret !== null && typeof target.setSelectionRange === 'function' && target.type === 'search') try { target.setSelectionRange(caret, caret); } catch {}
      }
    }

    function download(name, text) {
      const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
      const a = h('a', {href: url, download: name, class: 'lib-sr'});
      document.body.append(a);a.click();a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    // After removing a row, keep keyboard focus on the same position in the list.
    function focusAfter(listId, rowIndex, act) {
      const rows = [...root.querySelectorAll('#' + listId + ' > li')];
      const row = rows[Math.min(rowIndex, rows.length - 1)];
      const btn = row && row.querySelector('[data-act="' + act + '"]');
      if (btn) btn.focus(); else root.querySelector('#lib-panel').focus();
    }

    root.after(live);
    const area = root.parentElement;
    area.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b || !area.contains(b)) return;
      const act = b.dataset.act, id = b.dataset.id, r = id && index.get(id);
      const rowIndex = (() => { const li = b.closest('li'); return li ? [...li.parentElement.children].indexOf(li) : 0; })();
      if (act === 'tab') { state.panel = b.dataset.panel;state.confirm = '';state.message = null;history.replaceState(history.state, '', '#' + state.panel);state.focus = '#lib-tab-' + state.panel;render(); }
      else if (act === 'star' && r) {
        const listed = b.closest('#lib-saved-list');
        if (store.isSaved(id)) { store.unsave(id);say(t().removed(title(r)), {id}); } else { store.save(id);say(t().added(title(r))); }
        if (listed) { render();focusAfter('lib-saved-list', rowIndex, 'star'); }
        else { state.focus = '#' + (b.closest('.lib-hits') ? 'lib-add' : 'lib-panel');render();
          const again = root.querySelector('.lib-hits [data-act="star"][data-id="' + id + '"]');if (again) again.focus(); }
      }
      else if (act === 'undo' && state.message && state.message.undo) { store.save(state.message.undo.id);state.message = null;render(); }
      else if (act === 'forget' && r) { store.forget(id);say(t().forgotten(title(r)));render();focusAfter('lib-history-list', rowIndex, 'forget'); }
      else if (act === 'clear' || act === 'resetall') { state.confirm = act;render();const yes = root.querySelector('[data-act="' + act + '-yes"]');if (yes) yes.focus(); }
      else if (act === 'cancel') { const back = state.confirm;state.confirm = '';render();const btn = root.querySelector('[data-act="' + back + '"]');if (btn) btn.focus(); }
      else if (act === 'clear-yes') { store.clearHistory();state.confirm = '';say(t().cleared);state.focus = '#lib-panel';render(); }
      else if (act === 'resetall-yes') { store.resetProgress();state.confirm = '';say(t().resetDone);state.focus = '#lib-panel';render(); }
      else if (act === 'reset' && r) { store.resetProgress(id);say(t().resetDone);render();focusAfter('lib-progress-list', rowIndex, 'reset'); }
      else if (act === 'export') {
        const data = store.exportFavorites(known);
        if (!data.favorites.length) { say(t().exportEmpty);state.focus = '#lib-panel';render();return; }
        download('tianliao-library-' + data.exportedAt.slice(0, 10) + '.json', JSON.stringify(data, null, 2) + '\n');
        say(t().exported(data.favorites.length));render();
      }
    });
    root.addEventListener('keydown', e => {
      const tab = e.target.closest('[role=tab]');
      if (!tab) return;
      const i = PANELS.indexOf(tab.dataset.panel);
      const next = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: PANELS.length - 1}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const k = PANELS[(next + PANELS.length) % PANELS.length];
      root.querySelector('#lib-tab-' + k).click();
    });
    const typed = e => {
      const act = e.target.dataset.act;
      if (act !== 'q' && act !== 'add') return;
      state[act] = e.target.value.slice(0, 120);
      if (!e.isComposing) refresh(act === 'add' ? 'add' : 'fav');
    };
    root.addEventListener('input', typed);
    root.addEventListener('compositionend', typed);
    root.addEventListener('change', async e => {
      const act = e.target.dataset.act;
      if (act === 'type') { state.type = e.target.value;refresh('fav'); }
      if (act === 'sort') { state.sort = e.target.value;refresh('fav'); }
      if (act === 'import') {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const errors = t().importErrors;
        if (!/\.json$/i.test(file.name) && !/json/.test(file.type)) say(errors.type);
        else if (file.size > store.limits.importBytes) say(errors.size);
        else {
          let text = null;
          try { text = await file.text(); } catch {}
          if (text === null) say(errors.read);
          else {
            const report = store.importFavorites(text, known);
            say(report.ok ? t().imported(report) : errors[report.error] || errors.format);
          }
        }
        state.focus = '#lib-file';render();
      }
    });
    document.addEventListener('tl:language', render);
    window.addEventListener('storage', e => { if (!e.key || Object.values(store.keys).includes(e.key)) render(); });
    window.addEventListener('pageshow', e => { if (e.persisted) render(); });
    window.addEventListener('hashchange', () => { const k = location.hash.slice(1);if (PANELS.includes(k) && k !== state.panel) { state.panel = k;render(); } });
    render();
  }
})();
