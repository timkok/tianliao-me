/* Research Center discovery: search, filters, sorting and shareable URL state.
   Runs on the page only. Never sends queries anywhere or stores them on the device. */
(() => {
  'use strict';
  const form = document.querySelector('[data-rc-form]');
  const list = document.getElementById('rc-list');
  if (!form || !list) return;
  const fold = document.getElementById('rc-pending');
  const later = document.getElementById('rc-list-pending');
  const $ = id => document.getElementById(id);
  const html = document.documentElement;
  const words = {
    en: {
      label: 'Search · 检索', title: 'Find research',
      intro: 'Search titles, summaries, keywords and fields in English or Chinese. Completed work is listed first.',
      search: 'Search research', placeholder: 'Try “denominator” or “医保”',
      field: 'Field', 'field-all': 'All fields', type: 'Type', 'type-all': 'All types',
      'type-research': 'Research', 'type-document': 'Document', 'type-code': 'Code',
      status: 'Status', 'status-ready': 'Completed first', 'status-published': 'Published',
      'status-note': 'Research note', 'status-tool': 'Interactive', 'status-progress': 'In progress',
      language: 'Language', 'language-all': 'All languages',
      'language-zh': 'Chinese', 'language-en': 'English', 'language-bilingual': 'Bilingual',
      sort: 'Sort', 'sort-rank': 'Recommended', 'sort-updated': 'Recently updated', 'sort-title': 'Title A–Z',
      clear: 'Clear all filters', hint: 'Projects without a recorded revision date are listed last.',
      'empty-title': 'No research matches',
      'empty-text': 'Try fewer or different words, another field, or include projects that are still in progress.',
      'empty-reset': 'Clear all filters', 'empty-all': 'Include every status', 'empty-library': 'Search the whole library',
      filters: 'Filters and sort', active: n => ' · ' + n + ' active',
      count: (n, p, total, ready) => [n == null ? '' : n + (ready ? ' completed' : (n === 1 ? ' project' : ' projects') + ' shown'),
        p == null ? '' : p + ' in progress', total + ' in the Research Center'].filter(Boolean).join(' · ')
    },
    zh: {
      label: '检索 · Search', title: '查找研究',
      intro: '可用中文或英文搜索标题、摘要、关键词和研究领域。已完成的研究排在前面。',
      search: '搜索研究', placeholder: '例如“分母”或“医保”',
      field: '研究领域', 'field-all': '全部领域', type: '项目类型', 'type-all': '全部类型',
      'type-research': '研究', 'type-document': '文档', 'type-code': '代码',
      status: '研究状态', 'status-ready': '已完成优先', 'status-published': '已发布',
      'status-note': '研究笔记', 'status-tool': '互动研究', 'status-progress': '进行中',
      language: '语言', 'language-all': '全部语言',
      'language-zh': '中文', 'language-en': '英文', 'language-bilingual': '中英双语',
      sort: '排序', 'sort-rank': '推荐顺序', 'sort-updated': '最近更新', 'sort-title': '按标题',
      clear: '清除全部筛选', hint: '没有修订记录日期的项目排在最后。',
      'empty-title': '没有找到匹配的研究',
      'empty-text': '试试更少或不同的关键词、换一个研究领域，或把进行中的课题也包括进来。',
      'empty-reset': '清除全部筛选', 'empty-all': '包括全部状态', 'empty-library': '在全站目录中搜索',
      filters: '筛选与排序', active: n => ' · 已选 ' + n + ' 项',
      count: (n, p, total, ready) => [n == null ? '' : (ready ? '已完成 ' : '显示 ') + n + ' 个',
        p == null ? '' : '进行中 ' + p + ' 个', '研究中心共 ' + total + ' 个'].filter(Boolean).join(' · ')
    }
  };
  const fieldNames = {
    zh: { healthcare: '医药与医疗政策', ai: '人工智能与技术', decisions: '决策科学与行为经济学', health: '健康、科学与长寿', society: '社会、地理与经济', learning: '教育、家庭与成长' }
  };
  const keys = ['q', 'field', 'type', 'status', 'language', 'sort'];
  const control = { q: $('rc-q'), field: $('rc-field'), type: $('rc-type'), status: $('rc-status'), language: $('rc-language'), sort: $('rc-sort') };
  const rows = [...list.children], pending = later ? [...later.children] : [];
  const everyRow = [...rows, ...pending];
  const total = everyRow.length;
  const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[\s·・,，。:：;；/|()（）"“”'‘’?？!！-]+/g, ' ').trim();
  for (const row of everyRow) row._text = ' ' + norm(row.dataset.text + ' ' + row.textContent);
  const allowed = name => name === 'q' ? true : new Set([...control[name].options].map(o => o.value));
  const lang = () => (html.dataset.language || (html.lang.startsWith('zh') ? 'zh' : 'en')) === 'zh' ? 'zh' : 'en';
  const collator = { en: new Intl.Collator('en', { sensitivity: 'base', numeric: true }), zh: new Intl.Collator('zh-Hans-CN-u-co-pinyin', { numeric: true }) };

  function read(search) {
    const p = new URLSearchParams(search), state = {};
    for (const k of keys) {
      let v = (p.get(k) || '').trim();
      if (k === 'q') v = v.slice(0, 120);
      else if (!allowed(k).has(v)) v = '';
      state[k] = v;
    }
    return state;
  }
  function current() {
    const s = {};
    for (const k of keys) s[k] = k === 'q' ? control.q.value.trim().slice(0, 120) : control[k].value;
    return s;
  }
  const active = s => keys.some(k => s[k]);
  function url(s) {
    const u = new URL(location.href);
    for (const k of keys) u.searchParams.delete(k);
    for (const k of keys) if (s[k]) u.searchParams.set(k, s[k]);
    if (active(s)) u.hash = 'find';
    return u.pathname + u.search + u.hash;
  }
  function matches(row, s, terms) {
    const d = row.dataset;
    if (s.field && d.field !== s.field) return false;
    if (s.type && d.type !== s.type) return false;
    if (s.language && d.language !== s.language) return false;
    if (s.status && s.status !== 'progress' && d.status !== s.status) return false;
    // Latin words and numbers match from the start of a word ("ai" finds AI, not "explain").
    // Chinese has no spaces, so a Chinese term may match anywhere.
    return terms.every(t => row._text.includes(/^[\p{Script=Latin}\d]/u.test(t) ? ' ' + t : t));
  }
  function order(s) {
    const L = lang(), rank = r => +r.dataset.rank;
    if (s.sort === 'title') {
      const key = r => L === 'zh' ? r.dataset.title_zh : r.dataset.title_en;
      return (a, b) => collator[L].compare(key(a), key(b)) || rank(a) - rank(b);
    }
    if (s.sort === 'updated') return (a, b) => (b.dataset.revised || '').localeCompare(a.dataset.revised || '') || rank(a) - rank(b);
    return (a, b) => rank(a) - rank(b);
  }
  // Moving rows keeps the reading order equal to the visual order.
  function place(target, all, shown) {
    const visible = new Set(shown), frag = document.createDocumentFragment();
    for (const r of all) r.hidden = !visible.has(r);
    for (const r of [...shown, ...all.filter(r => !visible.has(r))]) frag.append(r);
    target.append(frag);
  }
  function render() {
    const s = current(), terms = norm(s.q).split(' ').filter(Boolean), sort = order(s);
    const shown = s.status === 'progress' ? [] : rows.filter(r => matches(r, s, terms)).sort(sort);
    // In-progress outlines stay in their own collapsed group and are never mixed with finished work.
    const outlines = !s.status || s.status === 'progress' ? pending.filter(r => matches(r, s, terms)).sort(sort) : [];
    place(list, rows, shown);
    if (later) place(later, pending, outlines);
    list.hidden = !shown.length;
    if (fold) {
      fold.hidden = !outlines.length;
      $('rc-pending-label').textContent = '另有 ' + outlines.length + ' 个课题进行中';
      if (outlines.length && (s.status === 'progress' || !shown.length)) fold.open = true;
    }
    $('rc-empty').hidden = !!(shown.length || outlines.length);
    $('rc-everything').hidden = !s.status;
    $('rc-clear').hidden = !active(s);
    $('rc-hint').hidden = s.sort !== 'updated';
    const library = $('rc-library');
    library.href = '/catalog/' + (s.q ? '?q=' + encodeURIComponent(s.q) : '');
    const t = words[lang()], chosen = keys.slice(1).filter(k => s[k]).length;
    $('rc-count').textContent = t.count(s.status === 'progress' ? null : shown.length, fold && !s.status || s.status === 'progress' ? outlines.length : null, total, !s.status);
    $('rc-toggle').textContent = t.filters + (chosen ? t.active(chosen) : '');
    return s;
  }
  function apply(s) {
    for (const k of keys) control[k].value = s[k];
    render();
  }
  let typing = false;
  function commit(push) {
    const s = render(), next = url(s);
    if (next === location.pathname + location.search + location.hash) return;
    history[push ? 'pushState' : 'replaceState']({ tlResearch: s }, '', next);
  }
  function localize() {
    const t = words[lang()];
    for (const el of document.querySelectorAll('[data-rc-t]')) {
      const v = t[el.dataset.rcT];
      if (typeof v === 'string' && el.textContent !== v) el.textContent = v;
    }
    control.q.placeholder = t.placeholder;
    if (lang() === 'zh') for (const o of control.field.options) if (o.value) o.textContent = fieldNames.zh[o.value] || o.textContent;
    if (lang() === 'en') for (const o of control.field.options) if (o.value && o.dataset.en) o.textContent = o.dataset.en;
    render();
  }
  for (const o of control.field.options) o.dataset.en = o.textContent;
  // Name the remaining controls once, so their ids match the click handlers.
  document.querySelector('[data-rc-everything]').id = 'rc-everything';
  document.querySelector('[data-rc-library]').id = 'rc-library';

  form.addEventListener('submit', e => { e.preventDefault(); typing = false; commit(false) });
  control.q.addEventListener('input', () => { commit(!typing); typing = true });
  control.q.addEventListener('blur', () => { typing = false });
  control.q.addEventListener('keydown', e => {
    if (e.key === 'Escape' && control.q.value) { e.preventDefault(); control.q.value = ''; typing = false; commit(true) }
  });
  for (const k of keys.slice(1)) control[k].addEventListener('change', () => { typing = false; commit(true) });
  function reset(status) {
    for (const k of keys) control[k].value = '';
    if (status) control.status.value = status;
    typing = false; commit(true); control.q.focus();
  }
  $('rc-clear').addEventListener('click', () => reset(''));
  document.querySelector('[data-rc-reset]').addEventListener('click', () => reset(''));
  $('rc-everything').addEventListener('click', () => {
    control.status.value = ''; typing = false; commit(true); control.q.focus();
  });
  window.addEventListener('popstate', () => { typing = false; apply(read(location.search)) });
  document.addEventListener('tl:language', localize);

  // Phones start with the filters folded unless a link already set one. Wider screens always show them.
  const toggle = $('rc-toggle');
  function unfold(open) { form.classList.toggle('rc-open', open); toggle.setAttribute('aria-expanded', String(open)) }
  toggle.addEventListener('click', () => unfold(toggle.getAttribute('aria-expanded') !== 'true'));
  const first = read(location.search);
  form.hidden = false;
  unfold(keys.slice(1).some(k => first[k]) || !matchMedia('(max-width:760px)').matches);
  apply(first);
  history.replaceState({ ...(history.state || {}), tlResearch: current() }, '', location.href);
  localize();
})();
