'use strict';

(() => {
  const byId = id => document.getElementById(id);
  byId('wechat').hidden = !/MicroMessenger/i.test(navigator.userAgent);

  const tabs = Array.from(document.querySelectorAll('[role=tab]'));
  function activate(target) {
    for (const tab of tabs) {
      const active = target === tab;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      byId(tab.getAttribute('aria-controls')).hidden = !active;
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      const index = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1}[event.key];
      if (index === undefined) return;
      event.preventDefault();
      const next = tabs[(index + tabs.length) % tabs.length];
      next.focus();
      activate(next);
    });
  });

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const selected = name => document.querySelector('input[name="' + name + '"]:checked').value;
  const settings = () => ({
    size: selected('size'), orientation: selected('orientation'),
    margin: Number(selected('margin')), limit: Number(selected('limit'))
  });
  const sizeOf = bytes => bytes >= 1048576 ? (bytes / 1048576).toFixed(2) + ' MB'
    : bytes >= 1024 ? (bytes / 1024).toFixed(1) + ' KB' : bytes + ' B';
  function today() {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  function filename(value, fallback) {
    const base = value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/(\.pdf)+$/i,'').trim();
    return base ? base + '.pdf' : fallback;
  }

  const actions = {
    earlier: ['前移', 'm15 6-6 6 6 6'],
    later: ['后移', 'm9 6 6 6-6 6'],
    up: ['前移', 'm6 15 6-6 6 6'],
    down: ['后移', 'm6 9 6 6 6-6'],
    rotate: ['顺时针旋转 90°', 'M20 10a8 8 0 1 0-.8 6M20 4v6h-6'],
    remove: ['删除', 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7']
  };
  function actionButton(key, name, disabled, onClick) {
    const [label, d] = actions[key];
    const button = el('button', key);
    button.title = label;
    button.setAttribute('aria-label', label + ' ' + name);
    button.disabled = disabled;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','icon');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d', d);
    svg.append(path);
    button.append(svg);
    button.addEventListener('click', onClick);
    return button;
  }

  function fileTool(id) {
    const root = byId(id), images = id === 'images';
    const find = selector => root.querySelector(selector);
    const stage = find('.stage'), list = find('.files'), input = find('input[type=file]');
    const name = find('.filename'), status = find('.status'), make = find('.generate');
    const result = find('.result'), link = find('.result a');
    const stamp = today();
    const suggestedName = () => (document.documentElement.lang === 'en'
      ? (images ? 'photos-' : 'merged-') : (images ? '照片合集-' : '合并文件-')) + stamp + '.pdf';
    let defaultName = suggestedName();
    const entries = [];
    let busy = false, output = null;
    name.value = defaultName;

    function message(text, error = false) {
      status.textContent = text;
      status.classList.toggle('error', error);
    }
    function resetResult() {
      if (output) URL.revokeObjectURL(link.href);
      output = null;
      result.hidden = true;
      link.removeAttribute('href');
      make.hidden = false;
      message('');
    }
    function updateResult() {
      if (!output) return;
      link.download = filename(name.value, defaultName);
      const outputName = el('bdi', '', link.download);
      outputName.dataset.userContent = '';
      find('.result p').replaceChildren(outputName, ' · ', output.pages + ' 页', ' · ', sizeOf(output.blob.size));
    }
    document.addEventListener('tl:language', () => {
      const untouched = name.value === defaultName;
      defaultName = suggestedName();
      if (untouched) { name.value = defaultName; updateResult(); }
    });
    name.addEventListener('input', updateResult);
    name.addEventListener('blur', () => { name.value = filename(name.value, defaultName); updateResult(); });
    window.addEventListener('pagehide', event => { if (!event.persisted) resetResult(); });

    function lock(value) {
      busy = value;
      root.setAttribute('aria-busy', String(value));
      for (const control of root.querySelectorAll('button, input')) control.disabled = value;
      if (!value) render();
    }

    function row(item, index, page, opts) {
      const li = el('li'), info = el('div','file-info'), tools = el('div','tools');
      const file = item.file;
      const label = el('strong','',file.name);
      label.dataset.userContent = '';
      label.title = file.name;
      label.dir = 'auto';
      info.append(label);
      if (item.error) {
        info.append(el('p','error',item.error), el('p','',sizeOf(file.size)));
      } else if (images) {
        const box = el('div','preview');
        const preview = PdfEngine.preview(item, opts);
        const { pw, ph } = PdfEngine.layout(item, opts);
        const direction = pw === ph ? '正方形' : pw > ph ? '横向' : '纵向';
        preview.setAttribute('aria-label','第 ' + page + ' 页，' + direction);
        preview.setAttribute('role','img');
        box.append(preview, el('span','page-no',page));
        li.append(box);
        const paper = {a4:'A4',letter:'Letter',photo:'按图片大小'}[opts.size];
        info.append(el('p','',paper + ' · ' + direction));
      } else {
        li.append(el('span','order',page));
        info.append(el('p','',item.pages + ' 页 · ' + sizeOf(file.size)));
      }
      const action = (key, disabled, change) => {
        tools.append(actionButton(key, file.name, disabled, () => {
          resetResult();
          change();
          render();
          const pos = key === 'remove' ? Math.min(index, entries.length - 1) : entries.indexOf(item);
          const here = list.children[pos];
          const target = here?.querySelector('.' + key + ':enabled') ||
            here?.querySelector('button:enabled') || find('.empty .pick-files');
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block:'nearest' });
        }));
      };
      if (!item.error) {
        const move = offset => {
          entries.splice(index, 1);
          entries.splice(index + offset, 0, item);
        };
        action(images ? 'earlier' : 'up', index === 0, () => move(-1));
        action(images ? 'later' : 'down', index === entries.length - 1, () => move(1));
        if (images) action('rotate', false, () => { item.turns = (item.turns + 1) % 4; });
      }
      action('remove', false, () => entries.splice(index, 1));
      li.append(info, tools);
      return li;
    }

    function render() {
      const opts = settings();
      const valid = entries.filter(i => !i.error);
      const count = valid.length, skipped = entries.length - count;
      const hasFiles = entries.length > 0;
      const summary = images ? count + ' 张图片 · ' + count + ' 页'
        : count + ' 个文件 · ' + valid.reduce((n, i) => n + i.pages, 0) + ' 页';
      stage.classList.toggle('filled', hasFiles);
      find('.empty').hidden = hasFiles;
      find('.queue').hidden = !hasFiles;
      find('.queue-head h2').textContent = summary;
      if (images) byId('pixels').textContent = '长边最多 ' + opts.limit + ' px';
      else byId('total').textContent = summary;
      let page = 0;
      list.replaceChildren(...entries.map((item, i) => row(item, i, item.error ? 0 : ++page, opts)));
      make.disabled = !count || busy;
      message(skipped ? '已跳过 ' + skipped + ' 个文件，原因见列表。' : '', !!skipped);
    }

    async function add(files) {
      if (busy) return;
      resetResult();
      lock(true);
      try {
        const batch = typeof files === 'function' ? await files() : files;
        for (const [index, file] of batch.entries()) {
          message('正在读取 ' + (index + 1) + ' / ' + batch.length);
          try {
            entries.push(images ? await PdfEngine.photoInfo(file) : await PdfEngine.pdfInfo(file));
          } catch {
            entries.push({file, error: images ? '图片无法读取，已跳过。请试试 JPG 或 PNG。' : '无法读取这份 PDF，已跳过'});
          }
        }
        lock(false);
      } catch {
        lock(false);
        message('暂时无法读取文件。请减少文件数量后重试。',true);
      }
    }

    for (const button of root.querySelectorAll('.pick-files')) {
      button.addEventListener('click', () => input.click());
    }
    input.addEventListener('change', () => {
      const files = Array.from(input.files);
      input.value = '';
      if (files.length) add(files);
    });
    if (images) {
      byId('samples').addEventListener('click', () => add(PdfEngine.sampleFiles));
      for (const choice of root.querySelectorAll('input[type=radio]')) {
        choice.addEventListener('change', () => { resetResult(); render(); });
      }
    }
    stage.addEventListener('dragover', event => {
      event.preventDefault();
      if (!busy) stage.classList.add('dragging');
    });
    stage.addEventListener('dragleave', event => {
      if (!stage.contains(event.relatedTarget)) stage.classList.remove('dragging');
    });
    stage.addEventListener('drop', event => {
      event.preventDefault();
      stage.classList.remove('dragging');
      const files = Array.from(event.dataTransfer.files);
      if (files.length) add(files);
    });
    find('.clear').addEventListener('click', () => {
      resetResult();
      entries.length = 0;
      render();
      find('.empty .pick-files').focus();
    });

    make.addEventListener('click', async () => {
      if (busy) return;
      resetResult();
      lock(true);
      try {
        output = await PdfEngine.generate(entries, settings(), (i,n) => message('正在处理 ' + i + ' / ' + n));
        lock(false);
        if (!output) return message('没有可生成的页面，请检查文件列表。',true);
        link.href = URL.createObjectURL(output.blob);
        updateResult();
        result.hidden = false;
        make.hidden = true;
        if (!root.hidden) {
          link.focus({ preventScroll: true });
          result.scrollIntoView({ block:'nearest' });
        }
      } catch {
        resetResult();
        lock(false);
        message('生成失败，请减少文件数量或大小后重试。',true);
      }
    });
    render();
  }

  for (const type of ['dragover','drop']) {
    document.addEventListener(type, event => {
      if (Array.from(event.dataTransfer?.types || []).includes('Files')) event.preventDefault();
    });
  }

  const heading = byId('heading'), body = byId('copy-text'), paper = byId('print-sheet');
  const note = byId('print-note');
  function formatText() {
    body.className = paper.className = selected('font');
    paper.querySelector('h1').textContent = heading.value.trim();
    paper.querySelector('div').textContent = body.value;
    note.textContent = '';
  }
  byId('text').addEventListener('input', formatText);
  window.addEventListener('beforeprint', formatText);
  formatText();
  byId('print').addEventListener('click', () => {
    formatText();
    if (!body.value.trim() && !heading.value.trim()) {
      note.textContent = '请先输入标题或正文。';
      body.focus();
      return;
    }
    window.print();
  });

  const support = byId('support');
  if (!window.PDFLib || typeof PdfEngine === 'undefined') {
    support.hidden = false;
    support.textContent = 'PDF 组件未载入。请刷新页面，或使用文字转 PDF。';
    return;
  }
  if (!window.createImageBitmap) {
    support.hidden = false;
    support.textContent = '当前浏览器无法解码图片。请更新浏览器，或使用合并 PDF 和文字转 PDF。';
  }
  fileTool('images');
  fileTool('merge');
})();
