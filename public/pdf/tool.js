'use strict';

(() => {
  const byId = id => document.getElementById(id);
  byId('wechat').hidden = !/MicroMessenger/i.test(navigator.userAgent);

  const tabs = Array.from(document.querySelectorAll('[role=tab]'));
  const word = (zh,en) => document.documentElement.lang === 'en' ? en : zh;
  let mode = 'merge';
  function activate(target) {
    for (const tab of tabs) {
      const active = target === tab;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = byId(tab.getAttribute('aria-controls'));
      panel.hidden = panel.id !== target.getAttribute('aria-controls');
    }
    if (target.getAttribute('aria-controls') === 'merge') {
      mode = target.id.split('-')[0];
      byId('merge').setAttribute('aria-labelledby',target.id);
      byId('merge').dispatchEvent(new Event('operation'));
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
    margin: Math.min(50,Math.max(0,Number(byId('gap').value || selected('margin')))), limit: Number(selected('limit'))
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
    let busy = false, output = null, cancelled = false;
    const cancel = find('.cancel');
    cancel.onclick = () => { cancelled = true; };
    function check(i,n) {
      if (cancelled) throw Error('cancel');
      if (n) message('正在处理 ' + i + ' / ' + n);
    }
    function configure() {
      if (images) return;
      const title = byId(mode+'-tab').textContent;
      byId('operation').textContent = title;
      make.textContent = mode === 'edit' ? word('保存 PDF','Save PDF') : title;
      for (const box of root.querySelectorAll('[data-mode]')) box.hidden = box.dataset.mode !== mode;
    }
    root.addEventListener('operation', () => { resetResult(); configure(); render(); });
    for (const option of root.querySelectorAll('select,#chunk')) option.oninput = resetResult;
    if (!images) byId('demo').onclick = () => add(async () => {
      const pdf = await PDFLib.PDFDocument.create();
      for (let i=1;i<=4;i++) {
        const page = pdf.addPage([360+i*12,500]);
        page.drawRectangle({x:0,y:240,width:420,height:260,color:PDFLib.rgb(.13,.25+i*.09,.66)});
        page.drawText('Studio / 0'+i,{x:32,y:160,size:36});
      }
      return [new File([await pdf.save()],'Studio.pdf',{type:'application/pdf'})];
    });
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
      if (!images) {
        const ext = {'application/zip':'zip','image/png':'png','image/jpeg':'jpg'}[output.blob.type] || 'pdf';
        link.download = link.download.replace(/\.pdf$/i,'.'+ext);
        link.textContent = word('下载 ','Download ')+ext.toUpperCase();
      }
      const outputName = el('bdi', '', link.download);
      outputName.dataset.userContent = '';
      find('.result p').replaceChildren(outputName, ' · ', output.pages + ' 页', ' · ', sizeOf(output.blob.size));
      if (!images && mode === 'compress') {
        const before = entries.reduce((sum,e)=>sum+(e.error?0:e.file.size),0);
        const edited = entries.some(e=>!e.error && (e.range?.trim() || e.order?.some((p,i)=>p.index!==i) || (e.order && e.order.length!==e.pages)));
        const percent = (output.blob.size/before-1)*100;
        if (edited) find('.result p').append(el('span','delta',word('与完整原文件相比，包含选页或编辑的影响。','Compared with entire source files, including page edits or selection.')));
        find('.result p').append(el('span','delta size-change',sizeOf(before)+' → '+sizeOf(output.blob.size)+' ('+(percent>0?'+':'')+percent.toFixed(2)+'%)'));
      }
    }
    document.addEventListener('tl:language', () => {
      configure();
      if (!busy) { render(); updateResult(); }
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
      for (const control of root.querySelectorAll('button, input, select')) control.disabled = value;
      cancel.disabled = false;
      cancel.hidden = !value;
      if (value) cancelled = false;
      for (const tab of tabs) tab.disabled = value;
      byId('reset-all').disabled = value;
      if (value) cancel.focus({preventScroll:true});
      if (!value) render();
    }

    function pageEditor(item) {
      const box = el('div','editor-grid');
      box.dataset.userContent = '';
      const range = el('input');
      range.autocomplete = 'off';
      range.maxLength = 1600;
      range.type = 'text';
      range.placeholder = word('全部页码','All pages');
      range.setAttribute('aria-label', word('页码 ','Pages ')+item.file.name);
      range.value = item.range || '';
      range.oninput = () => { item.range = range.value; resetResult(); };
      box.append(range);
      if (!item.order) {
        box.append(word('预览失败，仍可按页码提取。','Preview unavailable. Extraction still works.'));
        return box;
      }
      function refresh(index=0) {
        resetResult();
        render();
        list.children[entries.indexOf(item)]?.querySelectorAll('.sheet')[index]?.focus();
      }
      function edit(change,index) {
        item.past.push(item.order);
        if (item.past.length>40) item.past.shift();
        item.future = [];
        item.order = item.order.slice();
        change(item.order);
        refresh(index);
      }
      function button(title,text,disabled,action) {
        const b = el('button','text-button',text);
        b.title = title;
        b.setAttribute('aria-label',title);
        b.disabled = disabled;
        b.onclick = action;
        return b;
      }
      const editing = mode === 'edit';
      if (editing) {
        for (const [label,from,to] of [[word('撤销','Undo'),item.past,item.future],[word('重做','Redo'),item.future,item.past]]) {
          box.append(button(label,label,!from.length,()=>{to.push(item.order);item.order=from.pop();refresh();}));
        }
      }
      const grid = el('div','sheets');
      let dragged;
      item.order.forEach((page,i) => {
        const sheet = el('div','sheet');
        sheet.tabIndex = -1;
        const c = el('canvas'),src = page.thumb;
        c.width = page.turns%2 ? src.height : src.width;
        c.height = page.turns%2 ? src.width : src.height;
        const ctx = c.getContext('2d');
        ctx.translate(c.width/2,c.height/2);
        ctx.rotate(page.turns*Math.PI/2);
        ctx.drawImage(src,-src.width/2,-src.height/2);
        sheet.append(c,el('small','', (i+1)+' · '+word('原页 ','Source ')+(page.index+1)));
        if (editing) {
          const move = (from,to) => edit(a=>a.splice(to,0,a.splice(from,1)[0]),to);
          sheet.draggable = true;
          sheet.ondragstart = e => { dragged=i; e.dataTransfer.setData('text/plain',String(i)); };
          sheet.ondragend = () => { dragged=undefined; stage.classList.remove('dragging'); };
          sheet.ondragover = e => { if (dragged!=null) {e.preventDefault();e.stopPropagation();} };
          sheet.ondrop = e => {
            if (dragged==null || busy) return;
            e.preventDefault();e.stopPropagation();
            move(dragged,i);
          };
          const controls = el('div','sheet-actions');
          const last = item.order.length-1;
          for (const [title,glyph,off,fn] of [
            [word('前移','Earlier'),'←',!i,()=>move(i,i-1)],
            [word('后移','Later'),'→',i===last,()=>move(i,i+1)],
            [word('旋转','Rotate'),'↻',false,()=>edit(a=>{a[i]={...page,turns:(page.turns+1)%4};},i)],
            [word('复制','Duplicate'),'⧉',last>=399,()=>edit(a=>a.splice(i+1,0,page),i+1)],
            [word('删除','Delete'),'×',!last,()=>edit(a=>a.splice(i,1),Math.min(i,last-1))]
          ]) controls.append(button(title+' '+(i+1),glyph,off,fn));
          sheet.append(controls);
        }
        grid.append(sheet);
      });
      box.append(grid);
      return box;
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
        info.append(el('p','',sizeOf(file.size)));
        box.append(preview, el('span','page-no',page));
        li.append(box);
        const paper = {a4:'A4',letter:'Letter',photo:'按图片大小'}[opts.size];
        info.append(el('p','',paper + ' · ' + direction));
      } else {
        li.append(el('span','order',page));
        info.append(el('p','',(item.order?.length ?? item.pages) + ' 页 · ' + sizeOf(file.size)));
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
      if (!images && !item.error) li.append(pageEditor(item));
      return li;
    }

    function render() {
      const opts = settings();
      const valid = entries.filter(i => !i.error);
      const count = valid.length, skipped = entries.length - count;
      const hasFiles = entries.length > 0;
      const summary = images ? count + ' 张图片 · ' + count + ' 页'
        : count + ' 个文件 · ' + valid.reduce((n, i) => n + (i.order?.length ?? i.pages), 0) + ' 页';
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
        if (batch.length+entries.length>40 || [...batch,...entries.map(e=>e.file)].reduce((n,f)=>n+f.size,0)>64*1048576) throw Error('memory');
        for (const [index, file] of batch.entries()) {
          check();
          message('正在读取 ' + (index + 1) + ' / ' + batch.length);
          try {
            check();
            const item = images ? await PdfEngine.photoInfo(file) : await PdfEngine.pdfInfo(file);
            if (item.doc) {
              if (item.pages+entries.reduce((n,e)=>n+(e.pages||0),0)>300) throw Error('memory');
              try { item.order = await Studio.inspect(file,check); }
              catch { check(); } // Page copying remains available without rendering.
              item.past = []; item.future = [];
            }
            check();
            entries.push(item);
          } catch (error) {
            if (cancelled || error.message === "memory") throw error;
            entries.push({file, error: images ? '图片无法读取，已跳过。请试试 JPG 或 PNG。' : '无法读取这份 PDF，已跳过'});
          }
        }
        lock(false);
      } catch {
        lock(false);
        message(cancelled ? word('已取消','Cancelled') : word('请检查文件。上限为 40 个文件、64 MB、300 页。','Check files. Limit: 40 files, 64 MB, 300 pages.'),true);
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
      byId('gap').oninput = () => { resetResult(); render(); };
      byId('samples').addEventListener('click', () => add(PdfEngine.sampleFiles));
      for (const choice of root.querySelectorAll('input[type=radio]')) {
        choice.addEventListener('change', () => { if (choice.name === 'margin') byId('gap').value = ''; resetResult(); render(); });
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
        if (images && !byId('gap').checkValidity()) throw Error('gap');
        if (!images && mode==='split' && !byId('chunk').checkValidity()) throw Error('range');
        output = images ? await PdfEngine.generate(entries,settings(),check)
          : await Studio.exportFiles(entries,mode,{
            chunk:Number(byId('chunk').value),dpi:Number(byId('dpi').value),
            format:byId('format').value.toLowerCase(),quality:Number(byId('quality').value)
          },check);
        check();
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
      } catch (error) {
        resetResult();
        lock(false);
        if (cancelled) message(word('已取消','Cancelled'));
        else if (error.message==='range') message(word('请检查页码或拆分页数。','Check page ranges or split size.'),true);
        else if (error.message==='gap') message(word('边距应为 0–50 mm','Use 0–50 mm margins'),true);
        else message(word('无法导出，请减少页数、降低分辨率或检查文件。','Cannot export. Reduce pages or DPI, or check the file.'),true);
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
  byId('reset-all').onclick = () => {
    for (const button of document.querySelectorAll('.workspace .clear')) button.click();
    heading.value = body.value = '';
    formatText();
    for (const field of document.querySelectorAll('.filename,#gap,#chunk')) {
      field.value = '';
      field.dispatchEvent(new Event('blur'));
    }
    byId('reset-all').focus();
  };
  fileTool('images');
  fileTool('merge');
})();
