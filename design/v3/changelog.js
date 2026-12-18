// Enhance the static archive. User input is only ever assigned as text or form values.
(() => {
  const root = document.querySelector('#updates');
  const kinds = {
    feature: ['新增功能','Features'], ux: ['用户体验','Experience'],
    fix: ['错误修复','Fixes'], content: ['内容更新','Content'],
    architecture: ['网站架构','Architecture'], performance: ['性能优化','Performance'],
    privacy: ['安全与隐私','Security & privacy'], research: ['研究专题','Research']
  };
  const modules = {
    home: ['首页','Home','/'], site: ['全站','Site'],
    tools: ['工具箱','Tools','/tools/'], catalog: ['目录','Catalog','/catalog/'],
    summer: ['暑期指南','Summer guide','/summer/'], family: ['家庭','Family','/family/'],
    live: ['天气与汇率','Weather & FX','/live/'], pdf: ['PDF','PDF','/pdf/'],
    pittsburgh: ['匹兹堡','Pittsburgh','/pittsburgh/'],
    southbound: ['南行手记','Southbound','/southbound/'],
    research: ['研究中心','Research','/research/'],
    homicide: ['凶杀案研究','Homicide study','/research/homicide/'],
    changelog: ['更新记录','Changelog','/changelog/']
  };
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const rows = [...root.querySelectorAll('[data-kind]')].map(node => {
    const {kind,module,zh,en,original,translation} = node.dataset;
    const day = node.closest('section').querySelector('time').dateTime;
    const index = normalize([day,zh,en,original,translation,...kinds[kind],...modules[module]].join(' '));
    return {id:node.id,day,kind,module,zh,en,original,translation,index};
  });
  const $ = selector => root.querySelector(selector);
  const group = (items,length) => Map.groupBy(items,row => row.day.slice(0,length));
  const localDate = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'});
  const today = Date.parse(localDate.format(new Date()));
  const recent = days => rows.filter(({day}) => {
    const age = (today - Date.parse(day)) / 86400000;
    return age >= 0 && age < days;
  }).length;
  let t, controls;
  const expanded = new Set();
  const label = pair => t(pair[0],pair[1]);
  const monthName = key => new Date(key+'-01').toLocaleString(t('zh-CN','en-US'),
    {month:'long',year:'numeric',timeZone:'UTC'});
  const options = items => Object.entries(items).map(([key,pair]) =>
    `<option value="${key}">${label(pair)}</option>`).join('');
  const fields = ['q','kind','module','from','to'];
  const closed = new Set();

  function setup() {
    const english = document.documentElement.lang.startsWith('en');
    t = (zh,en) => english ? en : zh;
    const stats = [[t('累计条目','All entries'),rows.length],
      [t('近 30 天','Last 30 days'),recent(30)],[t('近 90 天','Last 90 days'),recent(90)]];
    const counts = Object.entries(kinds).map(([key,pair]) =>
      [label(pair),rows.filter(row => row.kind === key).length]).sort((a,b)=>b[1]-a[1]);
    root.dataset.sourceText = '';
    root.innerHTML = `
      <header class="cl-head">
        <div><small>TIANLIAO.ME &nbsp; / &nbsp; ${t('网站动态','SITE UPDATES')}</small>
        <h1>${t('更新记录','Changelog')}</h1></div>
        <a href="#${rows[0].id}" id="newest">${t('最近更新','Latest')} · ${rows[0].day} ↓</a>
      </header>
      <section class="cl-overview" aria-label="${t('更新统计','Update statistics')}">
        <div><dl>${stats.map(([name,n])=>`<div><dt>${name}</dt><dd>${n}</dd></div>`).join('')}</dl>
        <p>${t('按纽约日期统计更新条目，不代表版本发布或 Git 提交次数。','Entries by New York date. Counts exclude release and Git commit metrics.')}</p></div>
        <button class="cl-switch" aria-expanded="false" aria-controls="distribution">${t('类别分布','Category breakdown')}</button>
        <div class="cl-chart" id="distribution">${counts.map(([name,n])=>`<div><span>${name}</span><progress aria-label="${name}" max="${counts[0][1]}" value="${n}"></progress><b>${n}</b></div>`).join('')}</div>
      </section>
      <div role="search" class="cl-controls">
        <label><span>${t('搜索记录','Search updates')}</span><input type="search" id="q" maxlength="120" placeholder="${t('关键词、日期或模块','Keyword, date or module')}"></label>
        <button class="cl-switch" aria-expanded="false" aria-controls="advanced">${t('类别、模块与日期','Category, module & dates')}</button>
        <div id="advanced">
        <label><span>${t('类别','Category')}</span><select id="kind"><option value="">${t('全部类别','All categories')}</option>${options(kinds)}</select></label>
        <label><span>${t('模块','Module')}</span><select id="module"><option value="">${t('全部模块','All modules')}</option>${options(modules)}</select></label>
        <label><span>${t('开始日期','From')}</span><input type="date" id="from"></label>
        <label><span>${t('结束日期','To')}</span><input type="date" id="to"></label></div>
      </div>
      <div class="cl-tools"><strong role="status"></strong>
        <button id="clear">${t('清除筛选','Clear filters')}</button>
        <button id="share-results">${t('分享筛选结果','Share results')} ↗</button>
        <select aria-label="${t('跳转到月份','Jump to month')}" id="jump"></select>
      </div>
      <div id="archive"></div>
      <div class="cl-feedback" role="status" hidden></div>`;
    controls = Object.fromEntries(fields.map(key=>[key,$('#'+key)]));
    for (const id of expanded) $(`[aria-controls="${id}"]`).setAttribute('aria-expanded','true');
    restore();
  }

  function render() {
    const {q,kind,module,from,to} = controls;
    const words = normalize(q.value).split(/\s+/);
    const matches = rows.filter(row => (!kind.value || row.kind===kind.value)
      && (!module.value || row.module===module.value)
      && (!from.value || row.day>=from.value) && (!to.value || row.day<=to.value)
      && words.every(word=>row.index.includes(word)));
    $('.cl-tools strong').textContent = t(`匹配 ${matches.length} 条`,`${matches.length} of ${rows.length}`);
    const jump = $('#jump');
    jump.replaceChildren(new Option(t('跳转到月份','Jump to month'),''));
    jump.disabled = !matches.length;
    const archive = $('#archive');
    archive.replaceChildren();
    if (!matches.length) {
      archive.textContent = from.value && to.value && from.value>to.value
        ? t('开始日期不能晚于结束日期。','Start date must precede or equal end date.')
        : t('没有匹配记录，请更换关键词或清除筛选。','No matches. Try another keyword or clear filters.');
    }
    for (const [year,items] of group(matches,4)) {
      const block = disclosure(archive,'year-'+year,year,items.length);
      for (const [month,entries] of group(items,7)) {
        jump.add(new Option(monthName(month),month));
        const list = disclosure(block,'month-'+month,monthName(month),entries.length);
        for (const row of entries) {
          const article = document.createElement('article');
          article.id = row.id;
          article.tabIndex = -1;
          const mod = modules[row.module];
          const latest = row===rows[0];
          article.classList.toggle('latest',latest);
          article.innerHTML = `<div class="cl-meta">
            <time datetime="${row.day}">${row.day}</time>
            <span class="tag ${row.kind}">${label(kinds[row.kind])}</span>
            ${latest ? '<b>'+t('最新','Latest')+'</b>' : ''}
            <button data-copy>${t('复制链接','Copy link')}</button></div>
            <h2><a href="#${row.id}"></a></h2><p></p>
            ${mod[2] ? `<a class="cl-go" href="${mod[2]}">${label(mod)} ↗</a>` : label(mod)}`;
          const title = t(row.zh,row.en);
          article.querySelector('h2 a').textContent = title;
          article.querySelector('p').textContent = t(row.original,row.translation);
          article.querySelector('button').setAttribute('aria-label',t('复制链接 · ','Copy link · ')+title);
          list.append(article);
        }
      }
    }
  }

  function disclosure(parent,id,title,count) {
    const node = document.createElement('details');
    node.id = id;
    node.open = !closed.has(id);
    node.innerHTML = `<summary>${title} <small>· ${count}</small></summary>`;
    node.ontoggle = () => {
      if (node.isConnected) node.open ? closed.delete(id) : closed.add(id);
    };
    parent.append(node);
    return node;
  }

  function reveal() {
    const node = document.getElementById(location.hash.slice(1));
    if (!node || !$('#archive').contains(node)) return;
    for (let p=node; p!==root; p=p.parentElement) {
      if (p.tagName==='DETAILS') p.open = true;
    }
    (node.querySelector('summary') || node).focus({preventScroll:true});
    node.scrollIntoView({block:'start'});
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const key of fields) {
      const input = controls[key];
      input.value = (params.get(key)||'').slice(0,key==='q'?120:32);
      if (input.tagName==='SELECT' && !input.value) input.value = '';
      if (input.type==='date' && input.value.length!==10) input.value = '';
    }
    if (fields.slice(1).some(key => controls[key].value)) {
      expanded.add('advanced');
      $('[aria-controls="advanced"]').setAttribute('aria-expanded','true');
    }
    render();
    if (location.hash) reveal();
  }

  function url(hash='',filters=true) {
    const u = new URL(location.pathname,location.origin);
    if (new URLSearchParams(location.search).has('lang')) u.searchParams.set('lang',t('zh','en'));
    if (filters) for (const key of fields) {
      if (controls[key].value) u.searchParams.set(key,controls[key].value);
    }
    u.hash = hash;
    return u;
  }

  let typing = false, timer;
  function update(search=false) {
    const target = url();
    if (target.href!==location.href) history[search && typing?'replaceState':'pushState'](null,'',target);
    typing = search;
    closed.clear();
    render();
  }

  async function share(link) {
    link.searchParams.set('lang',t('zh','en'));
    try {
      await navigator.clipboard.writeText(link.href);
      const box = $('.cl-feedback');
      box.textContent = t('链接已复制','Link copied');
      box.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(()=>box.hidden=true,2200);
    } catch {
      window.prompt(t('请复制链接','Copy this link'),link.href);
    }
  }

  root.addEventListener('input',e=>{
    if (e.target===controls.q && !e.isComposing) update(true);
  });
  root.addEventListener('compositionend',()=>update(true));
  root.addEventListener('focusout',()=>typing=false);
  root.addEventListener('change',e=>{
    if (e.target.id==='jump' && e.target.value) {
      location.hash = 'month-'+e.target.value;
      e.target.value = '';
      reveal();
    } else if (fields.includes(e.target.id) && e.target!==controls.q) update();
  });
  root.addEventListener('click',e=>{
    if (e.target.matches('.cl-switch')) {
      const id = e.target.getAttribute('aria-controls');
      expanded.has(id) ? expanded.delete(id) : expanded.add(id);
      e.target.setAttribute('aria-expanded',String(expanded.has(id)));
    }
    const item = e.target.closest('[data-copy]');
    if (item) share(url(item.closest('article').id,false));
    if (e.target.id==='share-results') share(url());
    if (e.target.id==='clear') {
      for (const input of Object.values(controls)) input.value = '';
      update();
      controls.q.focus();
    }
    if (e.target.id==='newest') {
      e.preventDefault();
      history.pushState(null,'',url(rows[0].id,false));
      restore();
    }
  });
  window.addEventListener('popstate',()=>{typing=false; restore()});
  window.addEventListener('hashchange',reveal);
  document.addEventListener('tl:language',setup);
  document.addEventListener('DOMContentLoaded',()=>{if (!controls) setup()});
})();
