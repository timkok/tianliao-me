'use strict';
(() => {
  const {id, node, tell} = Kit;
  const TS = TextStudio;
  const input = id('source'), out = id('output'), message = id('message');
  const history = TS.createHistory();
  const PRESET_KEY = 'tl-text-studio-presets';
  const SAMPLE = '你好，世界！Hello, world.\n\n\n这是第二段。  Extra   spaces.\n\n重复行\n重复行\nPrice: 12\nPrice: 3\n';
  const OP_NAME = {
    tw: '简体转繁体（台湾）', cn: '繁体转简体', all: '一键整理', empty: '去多余空行', join: '合并 PDF 断行', trim: '去首尾空格',
    half: '全角转半角', full: '半角转全角', collapse: '压缩连续空格', blank: '删除空行', merge: '合并换行', edges: '去掉全文首尾空白',
    dedupe: '删除重复行', punctEn: '中文标点转英文', punctZh: '英文标点转中文', strip: '去掉不可见字符',
    nfc: '规范化 NFC', nfd: '规范化 NFD', nfkc: '规范化 NFKC', nfkd: '规范化 NFKD',
    upper: '全部大写', lower: '全部小写', title: '标题大小写', sentence: '句首大写', camel: '小驼峰', snake: '下划线', kebab: '连字符',
    sortAz: '按字母升序', sortZa: '按字母降序', sort19: '按数字升序', sort91: '按数字降序',
    jsonPretty: 'JSON 格式化', jsonMin: 'JSON 压缩', csvJson: 'CSV 转 JSON', jsonCsv: 'JSON 转 CSV', csvTsv: 'CSV 转 TSV', tsvCsv: 'TSV 转 CSV',
    urlEnc: 'URL 编码', urlDec: 'URL 解码', b64Enc: 'Base64 编码', b64Dec: 'Base64 解码', htmlEnc: 'HTML 实体编码', htmlDec: 'HTML 实体解码'
  };
  const STEP_LABELS = Object.entries(OP_NAME).filter(([op]) => op !== 'tw' && op !== 'cn').concat([
    ['keep', '只保留指定字符'], ['drop', '删除指定字符'], ['splitJoin', '按分隔符拆分并连接'], ['transpose', '行列对调'],
    ['affix', '添加前缀和后缀'], ['number', '自动编号'], ['replace', '查找并替换']
  ]);
  const DIRECT = {
    trim: TS.trim, empty: TS.empty, join: TS.join, all: TS.clean, half: TS.half, full: TS.full,
    collapse: TS.collapseSpaces, blank: TS.removeEmptyLines, merge: TS.mergeBreaks, edges: TS.trimEdges, dedupe: TS.dedupeLines,
    punctEn: TS.punctuationToEn, punctZh: TS.punctuationToZh, strip: TS.stripInvisible,
    nfc: s => s.normalize('NFC'), nfd: s => s.normalize('NFD'), nfkc: s => s.normalize('NFKC'), nfkd: s => s.normalize('NFKD'),
    upper: s => TS.convertCase(s, 'upper'), lower: s => TS.convertCase(s, 'lower'), title: s => TS.convertCase(s, 'title'),
    sentence: s => TS.convertCase(s, 'sentence'), camel: s => TS.convertCase(s, 'camel'), snake: s => TS.convertCase(s, 'snake'), kebab: s => TS.convertCase(s, 'kebab'),
    sortAz: s => TS.sortLines(s, false, false), sortZa: s => TS.sortLines(s, false, true),
    sort19: s => TS.sortLines(s, true, false), sort91: s => TS.sortLines(s, true, true)
  };
  const RESULT_OP = {
    jsonPretty: TS.formatJson, jsonMin: TS.minifyJson, csvJson: s => TS.csvToJson(s, ','), jsonCsv: TS.jsonToCsv,
    csvTsv: TS.csvToTsv, tsvCsv: TS.tsvToCsv, urlEnc: TS.urlEncode, urlDec: TS.urlDecode,
    b64Enc: TS.base64Encode, b64Dec: TS.base64Decode, htmlEnc: s => ({ok: true, text: TS.htmlEncode(s)}), htmlDec: s => ({ok: true, text: TS.htmlDecode(s)})
  };
  let version = 0, loading, steps = [], editTimer, flowTimer, lastDiff = null;
  const converters = {};

  function activeTab() {
    return document.querySelector('.ts-tabs [aria-selected="true"]')?.id || 'tabClean';
  }
  function paintCounts(el, s) {
    const counts = TS.legacyCounts(s);
    el.replaceChildren(...[['汉字', counts.han], ['英文单词', counts.words], ['总字符', counts.chars]].map(([label, n]) => {
      const span = node('span', label + ' ');
      span.append(node('strong', n.toLocaleString('zh-CN')));
      return span;
    }));
  }
  function fillFreq(list, items) {
    list.replaceChildren();
    for (const [word, count] of items) {
      const li = document.createElement('li');
      li.textContent = word + ' ' + count.toLocaleString('zh-CN');
      list.append(li);
    }
  }
  function paintStats() {
    const gate = TS.assessText(out.value);
    const grid = id('statGrid');
    if (!gate.ok) {
      grid.replaceChildren(node('p', gate.error, 'hint'));
      id('reading').textContent = '';
      return;
    }
    const data = TS.statistics(out.value);
    const rows = [
      ['汉字', data.han], ['中文字符', data.chinese], ['英文字母', data.letters], ['英文单词', data.words],
      ['段落', data.paragraphs], ['行', data.lines], ['含空格字符', data.chars], ['不含空格字符', data.charsNoSpace],
      ['UTF-8 字节', data.bytes]
    ];
    grid.replaceChildren(...rows.map(([label, value]) => {
      const item = node('div', null, 'ts-metric');
      item.append(node('b', Number(value).toLocaleString('zh-CN')), node('small', label));
      return item;
    }));
    id('reading').textContent = data.reading;
    fillFreq(id('freqEn'), data.englishTop);
    fillFreq(id('freqHan'), data.hanziTop);
    fillFreq(id('freqRun'), data.runTop);
    const empty = !data.englishTop.length && !data.hanziTop.length && !data.runTop.length;
    id('freqEmpty').hidden = !empty;
  }
  function refresh() {
    paintCounts(id('originalCounts'), input.value);
    paintCounts(id('resultCounts'), out.value);
    paintStats();
    id('copy').disabled = !out.value;
    id('undo').disabled = !history.canUndo();
    id('redo').disabled = !history.canRedo();
    previewFlow();
  }
  function reset() {
    version++;
    out.value = input.value;
    history.reset(input.value);
    tell(message, '');
    refresh();
  }
  function commit(next, note) {
    version++;
    history.change(next);
    out.value = next;
    refresh();
    if (note) tell(message, note);
  }
  function requireText() {
    if (out.value) return true;
    tell(message, '请先输入原文。', true);
    input.focus();
    return false;
  }
  function guard() {
    const gate = TS.assessText(out.value);
    if (!gate.ok) { tell(message, gate.error, true); return false; }
    return true;
  }

  async function chinese(op, value) {
    if (!window.OpenCC) {
      if (!loading) loading = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = '/text/vendor/opencc-1.4.2.js';
        s.onload = resolve;
        s.onerror = () => { s.remove(); loading = null; reject(new Error('Dictionary unavailable')); };
        document.head.append(s);
      });
      await loading;
    }
    if (!converters[op]) converters[op] = window.OpenCC.Converter(op === 'tw' ? {from: 'cn', to: 'twp'} : {from: 'twp', to: 'cn'});
    return converters[op](value);
  }

  input.addEventListener('input', reset);
  out.addEventListener('input', () => {
    refresh();
    clearTimeout(editTimer);
    const before = history.current();
    editTimer = setTimeout(() => { if (out.value !== before) history.change(out.value); refresh(); }, 400);
  });
  id('restore').addEventListener('click', reset);
  id('restoreFlow').addEventListener('click', reset);
  id('clear').addEventListener('click', () => { input.value = ''; reset(); input.focus(); });
  id('sample').addEventListener('click', () => { input.value = SAMPLE; reset(); input.focus(); });
  id('undo').addEventListener('click', () => {
    const value = history.undo();
    if (value == null) { tell(message, '没有可撤销的操作。', true); return; }
    out.value = value;
    refresh();
    tell(message, '已撤销。');
  });
  id('redo').addEventListener('click', () => {
    const value = history.redo();
    if (value == null) { tell(message, '没有可重做的操作。', true); return; }
    out.value = value;
    refresh();
    tell(message, '已重做。');
  });
  id('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.value); tell(message, '已复制整理结果。'); }
    catch { out.focus(); out.select(); tell(message, '浏览器无法自动复制，已选中结果，请手动复制。', true); }
  });

  for (const button of document.querySelectorAll('[data-op]')) button.addEventListener('click', async () => {
    const op = button.dataset.op;
    if (!requireText() || !guard()) return;
    const current = ++version;
    const name = OP_NAME[op] || button.textContent;
    try {
      if (DIRECT[op]) commit(DIRECT[op](out.value), name + '已完成。');
      else if (RESULT_OP[op]) {
        const result = RESULT_OP[op](out.value);
        if (!result.ok) { tell(message, result.error, true); return; }
        commit(result.text, name + '已完成。');
      } else {
        tell(message, '正在读取本站词典…');
        const result = await chinese(op, out.value);
        if (current !== version) return;
        commit(result, name + '已完成。');
      }
    } catch {
      if (current === version) tell(message, '词典加载或转换失败，原文未改动。请重试。', true);
    }
  });

  id('applyChars').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    const chars = id('charSet').value;
    if (!chars) { tell(message, '请填写要处理的字符。', true); id('charSet').focus(); return; }
    const mode = id('charMode').value === 'drop' ? 'drop' : 'keep';
    commit(TS.filterChars(out.value, chars, mode, mode === 'keep' && id('keepBreaks').checked), '字符筛选已完成。');
  });
  id('applySplit').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    const result = TS.splitJoin(out.value, id('splitFrom').value, id('splitTo').value);
    if (!result.ok) { tell(message, result.error, true); return; }
    commit(result.text, '拆分并连接已完成。');
  });
  id('applyTranspose').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    commit(TS.transpose(out.value, id('tableDelim').value), '行列对调已完成。');
  });
  id('applyAffix').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    commit(TS.affixLines(out.value, id('prefixText').value, id('suffixText').value), '添加前后缀已完成。');
  });
  id('applyNumber').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    commit(TS.numberLines(out.value, Number(id('numberStart').value) || 1), '自动编号已完成。');
  });

  function pressed(el) { return el.getAttribute('aria-pressed') === 'true'; }
  for (const el of [id('caseMode'), id('regexMode')]) el.addEventListener('click', () => el.setAttribute('aria-pressed', String(!pressed(el))));
  function findOptions() { return {regex: pressed(id('regexMode')), caseSensitive: pressed(id('caseMode'))}; }
  function showMatches(result) {
    const preview = id('findPreview');
    preview.replaceChildren();
    if (!result.ok) { id('matchCount').textContent = ''; tell(message, result.error, true); return; }
    const shown = result.ranges.slice(0, 200);
    const max = Math.min(out.value.length, 20000);
    let cursor = 0;
    for (const [start, end] of shown) {
      if (start >= max) break;
      if (start > cursor) preview.append(out.value.slice(cursor, Math.min(start, max)));
      const mark = document.createElement('mark');
      mark.className = 'ts-hit';
      mark.textContent = out.value.slice(start, Math.min(end, max));
      preview.append(mark);
      cursor = end;
    }
    if (cursor < max) preview.append(out.value.slice(cursor, max));
    const count = result.ranges.length;
    id('matchCount').textContent = count > shown.length ? '找到 ' + count + ' 处，仅高亮前 ' + shown.length + ' 处。' : '找到 ' + count + ' 处。';
    tell(message, '');
  }
  id('runFind').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    showMatches(TS.findMatches(out.value, id('findText').value, findOptions()));
  });
  id('previewReplace').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    const result = TS.applyReplace(out.value, id('findText').value, id('replaceText').value, findOptions());
    if (!result.ok) { tell(message, result.error, true); return; }
    id('replacePreview').textContent = result.text.slice(0, 20000);
    id('matchCount').textContent = '预览：将替换 ' + result.count + ' 处。';
    tell(message, '预览已更新，尚未写入结果。');
  });
  id('applyReplace').addEventListener('click', () => {
    if (!requireText() || !guard()) return;
    const result = TS.applyReplace(out.value, id('findText').value, id('replaceText').value, findOptions());
    if (!result.ok) { tell(message, result.error, true); return; }
    id('replacePreview').textContent = '';
    commit(result.text, '替换已完成，共 ' + result.count + ' 处。');
  });

  function renderDiff(result) {
    const body = id('diffBody');
    body.replaceChildren();
    if (!result || !result.ok) return;
    const en = document.documentElement.lang === 'en';
    const names = en
      ? {same: 'Unchanged line', add: 'Added line', del: 'Deleted line', mod: 'Changed line'}
      : {same: '未改的行', add: '新增的行', del: '删除的行', mod: '修改的行'};
    const limit = result.rows.slice(0, 800);
    for (const row of limit) {
      const line = document.createElement('div');
      line.className = 'ts-row';
      line.setAttribute('aria-label', names[row.type] || names.mod);
      const left = node('div', null, 'ts-cell');
      const right = node('div', null, 'ts-cell');
      const fill = (cell, parts, fallback, kind) => {
        if (parts) {
          for (const part of parts) {
            const span = document.createElement('span');
            span.className = part.k === 'same' ? '' : part.k === 'del' ? 'ts-del' : part.k === 'add' ? 'ts-add' : 'ts-chg';
            span.textContent = part.t;
            cell.append(span);
          }
        } else cell.textContent = fallback || '';
        if (kind) cell.classList.add(kind);
      };
      if (row.type === 'del') fill(left, null, row.left, 'ts-del');
      else if (row.type === 'add') fill(right, null, row.right, 'ts-add');
      else if (row.type === 'mod') { fill(left, row.leftParts, row.left, 'ts-chg'); fill(right, row.rightParts, row.right, 'ts-chg'); }
      else { fill(left, null, row.left); fill(right, null, row.right); }
      line.append(left, right);
      body.append(line);
    }
    const stats = result.stats;
    id('diffStats').textContent = '新增 ' + stats.added + ' 行，删除 ' + stats.deleted + ' 行，修改 ' + stats.modified + ' 行，未改 ' + stats.same + ' 行。' + (result.rows.length > limit.length ? '仅显示前 800 行。' : '');
  }
  id('runDiff').addEventListener('click', () => {
    const gate = TS.assessText(input.value + id('diffInput').value);
    if (!gate.ok) { tell(message, gate.error, true); return; }
    const result = TS.diffText(input.value, id('diffInput').value, {
      ignoreWhitespace: id('ignoreSpace').checked,
      ignoreCase: id('ignoreCase').checked,
      granularity: id('diffGrain').value
    });
    if (!result.ok) { tell(message, result.error, true); id('diffStats').textContent = ''; id('diffBody').replaceChildren(); return; }
    lastDiff = result;
    renderDiff(result);
    tell(message, '差异比较已完成。');
  });
  document.addEventListener('tl:language', () => { if (lastDiff) renderDiff(lastDiff); });

  function field(label, value, assign) {
    const box = document.createElement('input');
    box.value = value || '';
    box.autocomplete = 'off';
    box.spellcheck = false;
    box.setAttribute('aria-label', label);
    box.placeholder = label;
    box.addEventListener('input', () => assign(box.value));
    return box;
  }
  function checkField(label, checked, assign) {
    const wrap = document.createElement('label');
    wrap.className = 'ts-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = checked;
    box.addEventListener('change', () => assign(box.checked));
    wrap.append(box, document.createTextNode(label));
    return wrap;
  }
  function renderSteps() {
    const list = id('flowSteps');
    list.replaceChildren();
    steps.forEach((step, index) => {
      const li = document.createElement('li');
      const select = document.createElement('select');
      select.setAttribute('aria-label', '步骤 ' + (index + 1));
      for (const [value, label] of STEP_LABELS) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        option.selected = value === step.op;
        select.append(option);
      }
      select.addEventListener('change', () => { steps[index] = {op: select.value}; renderSteps(); });
      const params = node('div', null, 'ts-params');
      const set = (key, label) => params.append(field(label, step[key], value => { steps[index][key] = value; previewFlow(); }));
      if (step.op === 'keep' || step.op === 'drop') set('chars', '字符');
      if (step.op === 'keep') params.append(checkField('保留换行', step.keepBreaks !== false, value => { steps[index].keepBreaks = value; previewFlow(); }));
      if (step.op === 'splitJoin') { set('from', '原分隔符'); set('to', '新分隔符'); }
      if (step.op === 'transpose') set('delim', '列分隔符');
      if (step.op === 'affix') { set('prefix', '前缀'); set('suffix', '后缀'); }
      if (step.op === 'number') set('start', '起始编号');
      if (step.op === 'replace') {
        set('find', '查找'); set('replace', '替换为');
        params.append(checkField('正则', !!step.regex, value => { steps[index].regex = value; previewFlow(); }));
        params.append(checkField('区分大小写', !!step.caseSensitive, value => { steps[index].caseSensitive = value; previewFlow(); }));
      }
      const up = node('button', '上移');
      const down = node('button', '下移');
      const remove = node('button', '移除');
      up.type = down.type = remove.type = 'button';
      up.addEventListener('click', () => { steps = TS.moveStep(steps, index, -1); renderSteps(); });
      down.addEventListener('click', () => { steps = TS.moveStep(steps, index, 1); renderSteps(); });
      remove.addEventListener('click', () => { steps.splice(index, 1); renderSteps(); });
      li.append(select, params, up, down, remove);
      list.append(li);
    });
    previewFlow();
  }
  function previewFlow(force) {
    clearTimeout(flowTimer);
    if (!force && activeTab() !== 'tabFlow') return;
    flowTimer = setTimeout(() => {
      if (!steps.length) { id('flowPreview').textContent = ''; id('flowNote').textContent = '添加步骤后在这里预览。'; return; }
      const result = TS.applySteps(input.value, steps);
      if (!result.ok) { id('flowPreview').textContent = ''; id('flowNote').textContent = '第 ' + (result.index + 1) + ' 步：' + result.error; return; }
      id('flowPreview').textContent = result.text.slice(0, 20000);
      id('flowNote').textContent = '预览已更新。';
    }, 40);
  }
  id('tabFlow').addEventListener('click', () => setTimeout(() => previewFlow(true), 0));
  id('addStep').addEventListener('click', () => { steps.push({op: 'trim'}); renderSteps(); });
  id('applyFlow').addEventListener('click', () => {
    if (!steps.length) { tell(message, '请先添加步骤。', true); return; }
    if (!guard() && out.value) return;
    const result = TS.applySteps(input.value, steps);
    if (!result.ok) { tell(message, '第 ' + (result.index + 1) + ' 步：' + result.error, true); return; }
    commit(result.text, '工作流已应用到结果（' + steps.length + ' 步）。');
  });

  function readPresets() {
    try {
      const raw = localStorage.getItem(PRESET_KEY);
      if (!raw) return [];
      const parsed = TS.normalizePresets(raw);
      return parsed.ok ? parsed.presets : [];
    } catch { return []; }
  }
  function writePresets(presets) {
    const forbidden = input.value.length >= 80 ? input.value : '';
    const saved = TS.serializePresets(presets, forbidden);
    if (!saved.ok) { tell(message, saved.error, true); return false; }
    try { localStorage.setItem(PRESET_KEY, saved.text); }
    catch { tell(message, '这台设备无法保存预设。', true); return false; }
    return true;
  }
  function renderPresets() {
    const presets = readPresets();
    const list = id('presetList');
    list.replaceChildren();
    id('presetEmpty').hidden = presets.length > 0;
    presets.forEach((preset, index) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.dataset.userContent = '';
      name.textContent = preset.name;
      const load = node('button', '载入');
      const remove = node('button', '移除');
      load.type = remove.type = 'button';
      load.addEventListener('click', () => { steps = preset.steps.map(step => Object.assign({}, step)); renderSteps(); id('tabFlow').click(); tell(message, '已载入预设。'); });
      remove.addEventListener('click', () => {
        const next = readPresets().filter((_, i) => i !== index);
        try {
          if (!next.length) localStorage.removeItem(PRESET_KEY);
          else if (!writePresets(next)) return;
        } catch { tell(message, '这台设备无法保存预设。', true); return; }
        renderPresets();
        tell(message, '已删除预设。');
      });
      li.append(name, load, remove);
      list.append(li);
    });
  }
  id('savePreset').addEventListener('click', () => {
    const name = id('presetName').value.trim();
    if (!name) { tell(message, '请填写预设名称。', true); id('presetName').focus(); return; }
    if (!steps.length) { tell(message, '请先添加步骤。', true); return; }
    const presets = readPresets().filter(preset => preset.name !== name);
    presets.push({name, steps});
    if (!writePresets(presets)) return;
    renderPresets();
    tell(message, '已保存预设。');
  });
  id('exportPresets').addEventListener('click', () => {
    const saved = TS.serializePresets(readPresets());
    if (!saved.ok) { tell(message, saved.error, true); return; }
    downloadText('text-studio-presets.json', 'application/json', saved.text, false);
    tell(message, '已导出 ' + saved.presets.length + ' 个预设。');
  });
  id('importPresets').addEventListener('change', () => {
    const file = id('importPresets').files && id('importPresets').files[0];
    id('importPresets').value = '';
    if (!file) return;
    if (file.size > TS.LIMITS.presetFile) { tell(message, '预设文件过大。', true); return; }
    const reader = new FileReader();
    reader.onerror = () => tell(message, '无法读取这个文件。', true);
    reader.onload = () => {
      const parsed = TS.normalizePresets(String(reader.result || ''));
      if (!parsed.ok) { tell(message, parsed.error, true); return; }
      const merged = readPresets().concat(parsed.presets).slice(0, 40);
      if (!writePresets(merged)) return;
      renderPresets();
      tell(message, '已导入 ' + parsed.presets.length + ' 个预设。');
    };
    reader.readAsText(file);
  });

  function downloadText(name, type, text) {
    const blob = new Blob([text], {type: type + ';charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  id('download').addEventListener('click', () => {
    if (!out.value) { tell(message, '请先输入原文。', true); return; }
    const kind = id('downloadAs').value;
    let text = out.value, name = 'text-studio.txt', type = 'text/plain';
    if (kind === 'csv') { text = TS.protectCsv(text, ','); name = 'text-studio.csv'; type = 'text/csv'; }
    else if (kind === 'tsv') { text = TS.protectCsv(text, '\t'); name = 'text-studio.tsv'; type = 'text/tab-separated-values'; }
    else if (kind === 'json') { name = 'text-studio.json'; type = 'application/json'; }
    downloadText(name, type, text);
    tell(message, '已开始下载。');
  });

  function loadFile(file) {
    if (!file) return;
    const verdict = TS.assessFile(file.size, file.name || '');
    if (!verdict.ok) { tell(message, verdict.error, true); return; }
    const reader = new FileReader();
    reader.onerror = () => tell(message, '无法读取这个文件。', true);
    reader.onload = () => {
      let text = String(reader.result || '');
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      input.value = text;
      reset();
      tell(message, verdict.warn || ('已读取 ' + (file.name || '文件') + '（' + file.size + ' 字节）。'));
    };
    reader.readAsText(file);
  }
  id('file').addEventListener('change', () => { const file = id('file').files && id('file').files[0]; id('file').value = ''; loadFile(file); });
  for (const zone of [id('drop'), input]) {
    zone.addEventListener('dragover', event => { event.preventDefault(); id('drop').classList.add('ts-drag'); });
    zone.addEventListener('dragleave', () => id('drop').classList.remove('ts-drag'));
    zone.addEventListener('drop', event => {
      event.preventDefault();
      id('drop').classList.remove('ts-drag');
      loadFile(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]);
    });
  }

  document.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey) return;
    const meta = event.metaKey || event.ctrlKey;
    if (!meta) return;
    const key = event.key.toLowerCase();
    const fieldFocused = event.target.closest('textarea,input,select');
    if (key === 'enter') {
      event.preventDefault();
      const tab = activeTab();
      if (tab === 'tabFind') id('runFind').click();
      else if (tab === 'tabDiff') id('runDiff').click();
      else if (tab === 'tabFlow') id('applyFlow').click();
      else tell(message, '请点选一个操作。');
    } else if ((key === 'z' || key === 'y') && !fieldFocused) {
      event.preventDefault();
      if (key === 'y' || event.shiftKey) id('redo').click();
      else id('undo').click();
    } else if (key === 'c' && event.shiftKey) {
      event.preventDefault();
      id('copy').click();
    }
  });

  renderPresets();
  reset();
})();
