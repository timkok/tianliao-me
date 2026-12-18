'use strict';
(() => {
  const { id, node, tell } = Kit;
  const Core = window.TextStudioCore;
  const input = id('source');
  const out = id('output');
  const message = id('message');
  const RULES_KEY = 'tl-text-studio-rules-v1';
  const MAX_FILE_BYTES = 10 * 1024 * 1024;
  const WARN_FILE_BYTES = 2 * 1024 * 1024;
  const MAX_HISTORY = 50;
  const MAX_HISTORY_CHARS = 2000000;

  let loading = null;
  let version = 0;
  let original = '';
  let committed = '';
  let undoStack = [];
  let redoStack = [];
  let manualTimer = null;
  let workflow = [];
  let savedRules = [];
  let previewTimer = null;
  let previewSequence = 0;
  let findPreviewKey = '';
  const converters = {};

  const operationLabels = {
    tw: '简体转繁体（台湾）', cn: '繁体转简体', all: '一键整理',
    collapseSpaces: '删除多余空格', empty: '去多余空行',
    removeEmptyLines: '删除全部空行', join: '合并 PDF 断行',
    mergeLines: '合并全部换行', trim: '去首尾空格',
    trimOverall: '去除全文首尾空白', dedupeLines: '删除重复行',
    half: '全角转半角', full: '半角转全角',
    punctuationEn: '中文标点转英文', punctuationZh: '英文标点转中文',
    normalizeUnicode: 'Unicode 标准化', removeInvisible: '清理不可见字符',
    keepChars: '只保留指定字符', removeChars: '删除指定字符',
    upper: '全部大写', lower: '全部小写', title: 'Title Case',
    sentence: 'Sentence case', camel: 'camelCase', snake: 'snake_case',
    kebab: 'kebab-case', sortLines: '行排序（升序）',
    sortLinesDesc: '行排序（降序）', sortCharacters: '逐行字符排序',
    delimiterConvert: '替换分隔符', linesToDelimiter: '多行合并为一行',
    delimiterToLines: '一行拆为多行', transpose: '行列转置',
    prefixSuffix: '批量添加前缀及后缀', numberLines: '自动编号',
    removeNumbering: '删除行首编号', replaceAll: '查找并全部替换',
    jsonFormat: 'JSON 格式化', jsonMinify: 'JSON 压缩',
    csvToJson: 'CSV 转 JSON', jsonToCsv: 'JSON 转 CSV',
    csvToTsv: 'CSV 转 TSV', tsvToCsv: 'TSV 转 CSV',
    urlEncode: 'URL 编码', urlDecode: 'URL 解码',
    base64Encode: 'Base64 编码', base64Decode: 'Base64 解码',
    htmlEncode: 'HTML 实体编码', htmlDecode: 'HTML 实体解码'
  };

  const formatNumber = value => Number(value).toLocaleString('zh-CN');
  const checked = elementId => id(elementId).checked;
  const valueOf = elementId => id(elementId).value;

  function captureParams(op) {
    switch (op) {
      case 'dedupeLines':
        return { ignoreCase: checked('dedupeIgnoreCase'), trimCompare: checked('dedupeTrim') };
      case 'normalizeUnicode':
        return { form: valueOf('unicodeForm') };
      case 'keepChars':
      case 'removeChars':
        return { chars: valueOf('charSet'), preserveBreaks: checked('preserveBreaks') };
      case 'delimiterConvert':
        return { from: valueOf('delimiterFrom'), to: valueOf('delimiterTo') };
      case 'linesToDelimiter':
      case 'delimiterToLines':
        return { delimiter: valueOf('lineDelimiter') };
      case 'transpose':
        return { delimiter: valueOf('transposeDelimiter') };
      case 'prefixSuffix':
        return { prefix: valueOf('linePrefix'), suffix: valueOf('lineSuffix') };
      case 'numberLines':
        return { start: Number(valueOf('numberStart')) || 1, style: valueOf('numberStyle') };
      case 'replaceAll':
        return {
          query: valueOf('findQuery'), replacement: valueOf('replaceText'),
          regex: checked('findRegex'), caseSensitive: checked('findCase'),
          wholeWord: checked('findWhole'), multiline: checked('findMultiline')
        };
      case 'jsonFormat':
        return { indent: valueOf('jsonIndent') };
      case 'csvToJson':
        return { header: checked('csvHeader'), inferTypes: checked('csvInfer') };
      case 'jsonToCsv':
      case 'csvToTsv':
      case 'tsvToCsv':
        return { formulaGuard: checked('formulaGuard') };
      case 'urlEncode':
      case 'urlDecode':
        return { mode: valueOf('urlMode') };
      case 'htmlEncode':
        return { nonAscii: checked('htmlNonAscii') };
      default:
        return {};
    }
  }

  async function chinese(op, value) {
    if (!window.OpenCC) {
      if (!loading) {
        loading = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = '/text/vendor/opencc-1.4.2.js';
          script.onload = resolve;
          script.onerror = () => {
            script.remove();
            loading = null;
            reject(new Error('Dictionary unavailable'));
          };
          document.head.append(script);
        });
      }
      await loading;
    }
    if (!converters[op]) {
      converters[op] = window.OpenCC.Converter(op === 'tw' ? { from: 'cn', to: 'twp' } : { from: 'twp', to: 'cn' });
    }
    return converters[op](value);
  }

  async function runOperation(op, text, params) {
    if (op === 'tw' || op === 'cn') return chinese(op, text);
    return Core.applyOperation(op, text, params || {});
  }

  function renderCounts(element, text) {
    const result = Core.stats(text);
    const items = [
      ['汉字', result.han],
      ['英文单词', result.englishWords],
      ['总字符', result.characters],
      ['行数', result.lines],
      ['UTF-8 字节', result.utf8Bytes]
    ];
    element.replaceChildren(...items.map(([label, count]) => {
      const span = node('span', label + ' ');
      span.append(node('strong', formatNumber(count)));
      return span;
    }));
  }

  function readingLabel(seconds) {
    if (!seconds) return '0 秒';
    if (seconds < 60) return '约 ' + seconds + ' 秒';
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return rest ? '约 ' + minutes + ' 分 ' + rest + ' 秒' : '约 ' + minutes + ' 分钟';
  }

  function renderStats() {
    const result = Core.stats(out.value);
    const cards = [
      ['总字符', formatNumber(result.characters)],
      ['字素簇', formatNumber(result.graphemes)],
      ['不含空白字符', formatNumber(result.charactersNoWhitespace)],
      ['汉字', formatNumber(result.han)],
      ['英文单词', formatNumber(result.englishWords)],
      ['段落', formatNumber(result.paragraphs)],
      ['行数', formatNumber(result.lines)],
      ['非空行', formatNumber(result.nonEmptyLines)],
      ['句子', formatNumber(result.sentences)],
      ['UTF-8 字节', formatNumber(result.utf8Bytes)],
      ['预计阅读时间', readingLabel(result.readingSeconds)],
      ['UTF-16 单元', formatNumber(result.utf16Units)]
    ];
    id('statsGrid').replaceChildren(...cards.map(([label, value]) => {
      const card = node('div', null, 'stat-card');
      card.append(node('span', label), node('strong', value));
      return card;
    }));

    const sample = out.value.length > 500000 ? out.value.slice(0, 500000) : out.value;
    const words = Core.frequency(sample, 20);
    id('frequencyList').replaceChildren(...words.map(item => {
      const li = node('li');
      const token = node('b', item.token);
      token.setAttribute('data-user-content', '');
      li.append(token, node('span', formatNumber(item.count) + ' 次'));
      return li;
    }));
    id('frequencyEmpty').hidden = words.length > 0;
    if (out.value.length > 500000 && words.length) {
      id('frequencyEmpty').hidden = false;
      id('frequencyEmpty').textContent = '文本较长，高频词按前 500,000 个字符统计。';
    } else if (!words.length) {
      id('frequencyEmpty').textContent = '输入文字后显示高频词。';
    }
  }

  function refresh() {
    renderCounts(id('originalCounts'), input.value);
    renderCounts(id('resultCounts'), out.value);
    renderStats();
    id('copy').disabled = !out.value;
    id('download').disabled = !out.value;
    id('undo').disabled = !undoStack.length;
    id('redo').disabled = !redoStack.length;
    scheduleWorkflowPreview();
  }

  function trimHistory() {
    while (undoStack.length > MAX_HISTORY) undoStack.shift();
    let total = undoStack.reduce((sum, item) => sum + item.length, 0);
    while (undoStack.length > 1 && total > MAX_HISTORY_CHARS) {
      total -= undoStack.shift().length;
    }
  }

  function pushHistory(previous) {
    if (previous === out.value && undoStack.length) return;
    undoStack.push(previous);
    redoStack = [];
    trimHistory();
  }

  function finalizeManual() {
    if (manualTimer) {
      clearTimeout(manualTimer);
      manualTimer = null;
    }
    committed = out.value;
  }

  function commitOutput(value, successMessage) {
    finalizeManual();
    if (value !== out.value) {
      pushHistory(committed);
      out.value = value;
      committed = value;
      version++;
    }
    refresh();
    if (successMessage) tell(message, successMessage);
  }

  function resetFromSource() {
    version++;
    if (manualTimer) clearTimeout(manualTimer);
    manualTimer = null;
    original = input.value;
    out.value = input.value;
    committed = out.value;
    undoStack = [];
    redoStack = [];
    findPreviewKey = '';
    refresh();
  }

  async function applyOperation(op) {
    if (!out.value) {
      tell(message, '请先输入原文。', true);
      input.focus();
      return;
    }
    finalizeManual();
    const current = ++version;
    const before = out.value;
    try {
      if ((op === 'tw' || op === 'cn') && !window.OpenCC) tell(message, '正在读取本站词典…');
      const result = await runOperation(op, before, captureParams(op));
      if (current !== version) return;
      if (result === before) {
        refresh();
        tell(message, operationLabels[op] + '已完成，结果无变化。');
        return;
      }
      pushHistory(before);
      out.value = result;
      committed = result;
      refresh();
      tell(message, operationLabels[op] + '已完成。');
    } catch (error) {
      if (current !== version) return;
      refresh();
      tell(message, op === 'tw' || op === 'cn'
        ? '词典加载或转换失败，原文未改动。请重试。'
        : error.message, true);
    }
  }

  function undo() {
    if (!undoStack.length) return;
    if (manualTimer) clearTimeout(manualTimer);
    manualTimer = null;
    redoStack.push(out.value);
    out.value = undoStack.pop();
    committed = out.value;
    version++;
    refresh();
    tell(message, '已撤销。');
  }

  function redo() {
    if (!redoStack.length) return;
    if (manualTimer) clearTimeout(manualTimer);
    manualTimer = null;
    undoStack.push(out.value);
    trimHistory();
    out.value = redoStack.pop();
    committed = out.value;
    version++;
    refresh();
    tell(message, '已重做。');
  }

  function downloadText(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadResult() {
    if (!out.value) {
      tell(message, '没有可下载的结果。', true);
      return;
    }
    const format = valueOf('downloadFormat');
    const mime = {
      txt: 'text/plain;charset=utf-8',
      csv: 'text/csv;charset=utf-8',
      json: 'application/json;charset=utf-8',
      tsv: 'text/tab-separated-values;charset=utf-8'
    }[format];
    let name = valueOf('downloadName').trim() || 'text-studio-result';
    name = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-').replace(/\.(txt|csv|json|tsv)$/i, '');
    downloadText(name + '.' + format, out.value, mime);
    tell(message, '结果已开始下载。');
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  function readFileText(file) {
    if (typeof file.text === 'function') return file.text();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('文件读取失败。'));
      reader.readAsText(file, 'utf-8');
    });
  }

  async function loadFile(file) {
    if (!file) return;
    const extension = (file.name.split('.').pop() || '').toLowerCase();
    if (!['txt', 'csv', 'json', 'tsv'].includes(extension)) {
      tell(message, '只支持 TXT、CSV、JSON、TSV 文件。', true);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      tell(message, '文件超过 10 MB，已拒绝载入以保护浏览器内存。', true);
      return;
    }
    try {
      const text = await readFileText(file);
      input.value = text;
      id('fileName').textContent = file.name + ' · ' + formatBytes(file.size);
      const format = ['csv', 'json', 'tsv'].includes(extension) ? extension : 'txt';
      id('downloadFormat').value = format;
      id('downloadName').value = file.name.replace(/\.[^.]+$/, '') + '-result';
      resetFromSource();
      tell(message, file.size > WARN_FILE_BYTES
        ? '大文件已载入。部分操作可能较慢，差异和正则有单独上限。'
        : '文件已载入，只在浏览器本地处理。');
    } catch (error) {
      tell(message, error.message || '文件读取失败。', true);
    }
  }

  function findParams() {
    return captureParams('replaceAll');
  }

  function renderFindPreview() {
    const params = findParams();
    if (!out.value) throw new Error('请先输入原文。');
    const found = Core.findMatches(out.value, params.query, params);
    const replaced = Core.replaceAll(out.value, params.query, params.replacement, params);
    const preview = id('findPreview');
    const limit = 100000;
    const shown = out.value.slice(0, limit);
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of found.matches) {
      if (match.index >= limit) break;
      if (match.index > cursor) {
        const span = node('span', shown.slice(cursor, Math.min(match.index, limit)));
        span.setAttribute('data-user-content', '');
        fragment.append(span);
      }
      const mark = node('mark', shown.slice(match.index, Math.min(match.index + match.length, limit)));
      mark.setAttribute('data-user-content', '');
      fragment.append(mark);
      cursor = match.index + match.length;
      if (cursor >= limit) break;
    }
    if (cursor < shown.length) {
      const span = node('span', shown.slice(cursor));
      span.setAttribute('data-user-content', '');
      fragment.append(span);
    }
    if (out.value.length > limit) fragment.append(node('div', '预览只显示前 100,000 个字符。'));
    const replacement = node('div', null, 'replacement');
    replacement.append(node('strong', '替换后预览'));
    const replacementText = node('div', replaced.text.slice(0, limit));
    replacementText.setAttribute('data-user-content', '');
    replacement.append(replacementText);
    if (replaced.text.length > limit) replacement.append(node('div', '替换预览只显示前 100,000 个字符。'));
    fragment.append(replacement);
    preview.replaceChildren(fragment);
    id('findCount').textContent = found.truncated
      ? '找到至少 ' + formatNumber(found.count) + ' 处匹配，预览已截断。'
      : '找到 ' + formatNumber(found.count) + ' 处匹配。';
    findPreviewKey = JSON.stringify([out.value, params]);
    return { found, replaced };
  }

  function renderDiff() {
    try {
      const result = Core.diffText(input.value, out.value, {
        ignoreWhitespace: checked('diffIgnoreWhitespace'),
        ignoreCase: checked('diffIgnoreCase')
      });
      const wordMode = valueOf('diffGranularity') === 'word';
      const view = id('diffView');
      const rows = result.rows.slice(0, 1000);
      view.replaceChildren(...rows.map(row => {
        const line = node('div', null, 'diff-row ' + row.type);
        const makeCell = (text, lineNumber, tokens) => {
          const cell = node('div', null, 'diff-cell');
          cell.append(node('span', lineNumber == null ? '' : String(lineNumber), 'line-no'));
          const content = node('span');
          if (wordMode && tokens) {
            for (const token of tokens) {
              const span = node('span', token.text,
                token.type === 'delete' ? 'token-delete' : token.type === 'insert' ? 'token-insert' : '');
              span.setAttribute('data-user-content', '');
              content.append(span);
            }
          } else {
            content.textContent = text;
            content.setAttribute('data-user-content', '');
          }
          cell.append(content);
          return cell;
        };
        line.append(
          makeCell(row.left, row.leftLine, row.leftTokens),
          makeCell(row.right, row.rightLine, row.rightTokens)
        );
        return line;
      }));
      if (!rows.length) view.append(node('p', '两边都没有内容。'));
      if (result.rows.length > rows.length) {
        view.append(node('p', '差异行较多，只显示前 1,000 行；统计仍按全部行计算。'));
      }
      const s = result.summary;
      id('diffStats').textContent =
        '新增 ' + formatNumber(s.added) + ' 行，删除 ' + formatNumber(s.deleted) +
        ' 行，修改 ' + formatNumber(s.modified) + ' 行，未变化 ' + formatNumber(s.equal) + ' 行。';
      tell(message, '差异比较已完成。');
    } catch (error) {
      id('diffStats').textContent = '';
      tell(message, error.message, true);
    }
  }

  function paramsSummary(params) {
    const entries = Object.entries(params || {}).filter(([, value]) => value !== '' && value !== false);
    if (!entries.length) return '';
    return entries.map(([key, value]) => key + '=' + String(value)).join(' · ');
  }

  function renderWorkflow() {
    const list = id('workflowList');
    list.replaceChildren(...workflow.map((step, index) => {
      const li = node('li');
      li.append(node('span', operationLabels[step.op] || step.op, 'step-name'));
      const summary = node('span', paramsSummary(step.params), 'step-params');
      summary.setAttribute('data-user-content', '');
      li.append(summary);
      const actions = node('span', null, 'step-actions');
      const makeButton = (label, action, disabled) => {
        const button = node('button', label);
        button.type = 'button';
        button.disabled = disabled;
        button.setAttribute('aria-label', label + '：' + (operationLabels[step.op] || step.op));
        button.onclick = () => {
          if (action === 'up' && index > 0) [workflow[index - 1], workflow[index]] = [workflow[index], workflow[index - 1]];
          if (action === 'down' && index < workflow.length - 1) [workflow[index + 1], workflow[index]] = [workflow[index], workflow[index + 1]];
          if (action === 'remove') workflow.splice(index, 1);
          renderWorkflow();
          scheduleWorkflowPreview();
        };
        return button;
      };
      actions.append(
        makeButton('上移', 'up', index === 0),
        makeButton('下移', 'down', index === workflow.length - 1),
        makeButton('删除', 'remove', false)
      );
      li.append(actions);
      return li;
    }));
    id('workflowEmpty').hidden = workflow.length > 0;
    id('workflowApply').disabled = !workflow.length;
  }

  async function computeWorkflow(text) {
    let result = text;
    for (const step of workflow) result = await runOperation(step.op, result, step.params);
    return result;
  }

  function scheduleWorkflowPreview() {
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(async () => {
      const sequence = ++previewSequence;
      const preview = id('workflowPreview');
      if (!workflow.length) {
        if (preview.dataset.previewError) { preview.placeholder = '工作流预览会出现在这里'; delete preview.dataset.previewError; }
        preview.value = out.value;
        return;
      }
      if (out.value.length > 500000) {
        preview.value = '';
        preview.dataset.previewError = '1';
        preview.placeholder = '文本超过 500,000 个字符，已暂停实时预览；仍可点击应用工作流。';
        return;
      }
      try {
        const result = await computeWorkflow(out.value);
        if (sequence === previewSequence) {
          if (preview.dataset.previewError) { preview.placeholder = '工作流预览会出现在这里'; delete preview.dataset.previewError; }
          preview.value = result;
        }
      } catch (error) {
        if (sequence === previewSequence) {
          preview.value = '';
          preview.dataset.previewError = '1';
          preview.placeholder = error.message;
        }
      }
    }, 180);
  }

  async function applyWorkflow() {
    if (!workflow.length) {
      tell(message, '请先添加工作流步骤。', true);
      return;
    }
    if (!out.value) {
      tell(message, '请先输入原文。', true);
      input.focus();
      return;
    }
    finalizeManual();
    const current = ++version;
    const before = out.value;
    try {
      const result = await computeWorkflow(before);
      if (current !== version) return;
      if (result === before) {
        refresh();
        tell(message, '工作流已应用，结果无变化。');
        return;
      }
      pushHistory(before);
      out.value = result;
      committed = result;
      refresh();
      tell(message, '工作流已应用，共 ' + workflow.length + ' 步。');
    } catch (error) {
      if (current === version) tell(message, error.message, true);
    }
  }

  function loadSavedRules() {
    try {
      const raw = localStorage.getItem(RULES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      savedRules = Array.isArray(parsed)
        ? parsed.map(rule => Core.sanitizeWorkflow(rule)).filter(rule => rule.name)
        : [];
    } catch {
      savedRules = [];
    }
    renderSavedRules();
  }

  function renderSavedRules() {
    const select = id('savedRules');
    select.replaceChildren(...savedRules.map((rule, index) => {
      const option = node('option', rule.name);
      option.setAttribute('data-user-content', '');
      option.value = String(index);
      return option;
    }));
    if (!savedRules.length) {
      const option = node('option', '暂无已保存规则');
      option.value = '';
      select.append(option);
    }
    id('ruleLoad').disabled = !savedRules.length;
    id('ruleDelete').disabled = !savedRules.length;
  }

  function persistRules() {
    localStorage.setItem(RULES_KEY, JSON.stringify(savedRules));
  }

  function saveRule() {
    if (!workflow.length) {
      tell(message, '请先添加工作流步骤，再保存规则。', true);
      return;
    }
    const name = valueOf('ruleName').trim() || '规则 ' + (savedRules.length + 1);
    try {
      const rule = Core.sanitizeWorkflow({ name, steps: workflow });
      const existing = savedRules.findIndex(item => item.name === name);
      if (existing >= 0) savedRules[existing] = rule;
      else savedRules.push(rule);
      persistRules();
      renderSavedRules();
      id('savedRules').value = String(savedRules.findIndex(item => item.name === name));
      tell(message, '规则已保存在当前浏览器。');
    } catch {
      tell(message, '本机存储不可用，规则未能保存；仍可导出规则文件。', true);
    }
  }

  function selectedRule() {
    const index = Number(valueOf('savedRules'));
    return Number.isInteger(index) ? savedRules[index] : null;
  }

  function exportRule() {
    if (!workflow.length) {
      tell(message, '请先添加工作流步骤，再导出规则。', true);
      return;
    }
    const name = valueOf('ruleName').trim() || 'text-studio-rule';
    const rule = Core.sanitizeWorkflow({ name, steps: workflow });
    const filename = name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-') + '.json';
    downloadText(filename, JSON.stringify(rule, null, 2), 'application/json;charset=utf-8');
    tell(message, '规则文件已开始下载。');
  }

  async function importRule(file) {
    if (!file) return;
    if (file.size > 256 * 1024) {
      tell(message, '规则文件超过 256 KB，已拒绝导入。', true);
      return;
    }
    try {
      const rule = Core.sanitizeWorkflow(JSON.parse(await readFileText(file)));
      workflow = rule.steps;
      id('ruleName').value = rule.name;
      renderWorkflow();
      scheduleWorkflowPreview();
      tell(message, '规则已导入，共 ' + workflow.length + ' 步。');
    } catch (error) {
      tell(message, '规则导入失败：' + error.message, true);
    }
  }

  input.addEventListener('input', () => {
    id('fileName').textContent = '';
    resetFromSource();
    tell(message, '');
  });
  out.addEventListener('input', () => {
    version++;
    if (!manualTimer) {
      pushHistory(committed);
      manualTimer = setTimeout(() => {
        manualTimer = null;
        committed = out.value;
        refresh();
      }, 700);
    }
    refresh();
  });
  id('clear').onclick = () => {
    input.value = '';
    id('fileName').textContent = '';
    resetFromSource();
    tell(message, '');
    input.focus();
  };
  id('restore').onclick = () => commitOutput(input.value, '已还原为原文。');
  id('undo').onclick = undo;
  id('redo').onclick = redo;
  id('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(out.value);
      tell(message, '已复制整理结果。');
    } catch {
      out.focus();
      out.select();
      tell(message, '浏览器无法自动复制，已选中结果，请手动复制。', true);
    }
  };
  id('download').onclick = downloadResult;
  id('chooseFile').onclick = () => id('fileInput').click();
  id('fileInput').addEventListener('change', event => {
    loadFile(event.target.files && event.target.files[0]);
    event.target.value = '';
  });

  const sourcePanel = id('sourcePanel');
  for (const eventName of ['dragenter', 'dragover']) {
    sourcePanel.addEventListener(eventName, event => {
      event.preventDefault();
      sourcePanel.classList.add('dragging');
    });
  }
  for (const eventName of ['dragleave', 'drop']) {
    sourcePanel.addEventListener(eventName, event => {
      event.preventDefault();
      sourcePanel.classList.remove('dragging');
    });
  }
  sourcePanel.addEventListener('drop', event => {
    const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
    loadFile(file);
  });

  for (const button of document.querySelectorAll('[data-op]')) {
    button.onclick = () => applyOperation(button.dataset.op);
  }

  id('jsonValidateBtn').onclick = () => {
    if (!out.value) {
      tell(message, '请先输入原文。', true);
      return;
    }
    try {
      const summary = Core.jsonSummary(out.value);
      const typeLabels = { array: '数组', object: '对象', string: '字符串', number: '数字', boolean: '布尔值', null: 'null' };
      tell(message, summary.items == null
        ? 'JSON 有效，顶层类型为' + typeLabels[summary.type] + '。'
        : 'JSON 有效，顶层类型为' + typeLabels[summary.type] + '，共 ' + formatNumber(summary.items) + ' 项。');
    } catch (error) {
      tell(message, error.message, true);
    }
  };

  id('findPreviewBtn').onclick = () => {
    try {
      renderFindPreview();
      tell(message, '已生成查找高亮和替换预览，结果尚未修改。');
    } catch (error) {
      id('findCount').textContent = '';
      tell(message, error.message, true);
    }
  };
  id('replaceBtn').onclick = () => {
    try {
      const key = JSON.stringify([out.value, findParams()]);
      if (key !== findPreviewKey) {
        renderFindPreview();
        tell(message, '请先查看高亮和替换预览，确认后再次点击全部替换。');
        return;
      }
      const result = Core.replaceAll(out.value, findParams().query, findParams().replacement, findParams());
      commitOutput(result.text, '已完成全部替换，共 ' + formatNumber(result.count) + ' 处。');
      findPreviewKey = '';
    } catch (error) {
      tell(message, error.message, true);
    }
  };
  for (const elementId of ['findQuery', 'replaceText', 'findRegex', 'findCase', 'findWhole', 'findMultiline']) {
    id(elementId).addEventListener('input', () => { findPreviewKey = ''; });
    id(elementId).addEventListener('change', () => { findPreviewKey = ''; });
  }

  id('diffBtn').onclick = renderDiff;

  const workflowSelect = id('workflowOp');
  workflowSelect.replaceChildren(...Core.WORKFLOW_OPS.map(op => {
    const option = node('option', operationLabels[op] || op);
    option.value = op;
    return option;
  }));
  id('workflowAdd').onclick = () => {
    if (workflow.length >= 50) {
      tell(message, '一条工作流最多包含 50 个步骤。', true);
      return;
    }
    const op = workflowSelect.value;
    workflow.push({ op, params: captureParams(op) });
    renderWorkflow();
    scheduleWorkflowPreview();
    tell(message, '已添加步骤：' + (operationLabels[op] || op) + '。');
  };
  id('workflowClear').onclick = () => {
    workflow = [];
    renderWorkflow();
    scheduleWorkflowPreview();
    tell(message, '工作流步骤已清空。');
  };
  id('workflowApply').onclick = applyWorkflow;
  id('workflowRestore').onclick = () => commitOutput(original, '已恢复原始文本。');
  id('ruleSave').onclick = saveRule;
  id('ruleExport').onclick = exportRule;
  id('ruleImportBtn').onclick = () => id('ruleImport').click();
  id('ruleImport').addEventListener('change', event => {
    importRule(event.target.files && event.target.files[0]);
    event.target.value = '';
  });
  id('ruleLoad').onclick = () => {
    const rule = selectedRule();
    if (!rule) return;
    workflow = rule.steps.map(step => ({ op: step.op, params: { ...step.params } }));
    id('ruleName').value = rule.name;
    renderWorkflow();
    scheduleWorkflowPreview();
    tell(message, '规则已载入，共 ' + workflow.length + ' 步。');
  };
  id('ruleDelete').onclick = () => {
    const rule = selectedRule();
    if (!rule) return;
    savedRules = savedRules.filter(item => item !== rule);
    try {
      persistRules();
      renderSavedRules();
      tell(message, '规则已删除。');
    } catch {
      tell(message, '本机存储不可用，规则未能删除。', true);
    }
  };

  document.addEventListener('keydown', event => {
    const modifier = event.ctrlKey || event.metaKey;
    if (!modifier) return;
    const key = event.key.toLowerCase();
    const target = event.target;
    const editingField = target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || (target.tagName === 'TEXTAREA' && target !== out));
    if (key === 's') {
      event.preventDefault();
      downloadResult();
    } else if (key === 'enter') {
      event.preventDefault();
      applyWorkflow();
    } else if (!editingField && key === 'z' && event.shiftKey) {
      event.preventDefault();
      redo();
    } else if (!editingField && key === 'z') {
      event.preventDefault();
      undo();
    } else if (!editingField && key === 'y') {
      event.preventDefault();
      redo();
    }
  });

  loadSavedRules();
  renderWorkflow();
  resetFromSource();
})();
