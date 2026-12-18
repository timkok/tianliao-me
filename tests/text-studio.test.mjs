import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'

const read = file => fs.readFileSync('rendered/' + file, 'utf8')
const Core = vm.runInNewContext(read('text/core.js') + ';TextStudioCore')
const op = (name, text, params) => Core.applyOperation(name, text, params)

test('Text Studio statistics define mixed Chinese, English and emoji counts', () => {
  const result = Core.stats('你好 world 😀\r\n\r\n第二段 test。')
  assert.equal(result.han, 5)
  assert.equal(result.englishWords, 2)
  assert.equal(result.characters, 23)
  assert.equal(result.graphemes, 21)
  assert.equal(result.charactersNoWhitespace, 16)
  assert.equal(result.lines, 3)
  assert.equal(result.nonEmptyLines, 2)
  assert.equal(result.paragraphs, 2)
  assert.equal(result.sentences, 1)
  assert.equal(result.utf8Bytes, 38)
  assert.ok(result.readingSeconds >= 1)
  assert.deepEqual(JSON.parse(JSON.stringify(Core.frequency('数据 数据 data data 数据清洗', 3))), [
    { token: '数据', count: 3 },
    { token: 'data', count: 2 },
    { token: '据清', count: 1 }
  ])
})

test('Text Studio preserves existing cleanup and adds professional cleaning', () => {
  assert.equal(op('all', '  甲  \n\n\n\n 乙 '), '甲\n\n乙')
  assert.equal(op('empty', '甲\n\n\n乙'), '甲\n\n乙')
  assert.equal(op('join', '这是第一行\n继续说明。\nNext line\ncontinues'), '这是第一行继续说明。\nNext line continues')
  assert.equal(op('trim', '  甲  \n 乙 '), '甲\n乙')
  assert.equal(op('half', 'ＡＢＣ　，。'), 'ABC ,.')
  assert.equal(op('full', 'ABC ,.'), 'ＡＢＣ　，．')
  assert.equal(op('collapseSpaces', '甲   乙\t\t丙  \n丁'), '甲 乙 丙\n丁')
  assert.equal(op('removeEmptyLines', '甲\r\n\r\n乙\r丙'), '甲\n乙\n丙')
  assert.equal(op('mergeLines', '甲\n\n乙\n丙'), '甲 乙 丙')
  assert.equal(op('trimOverall', ' \n 甲 \n '), '甲')
  assert.equal(op('dedupeLines', 'A\na\n A \nB', { ignoreCase: true, trimCompare: true }), 'A\nB')
  assert.equal(op('punctuationEn', '你好，世界。'), '你好,世界.')
  assert.equal(op('punctuationZh', '价格 1,000.50, 完成!'), '价格 1,000.50， 完成！')
  assert.equal(op('normalizeUnicode', 'e\u0301', { form: 'NFC' }), 'é')
  assert.equal(op('removeInvisible', '甲\u200b乙\ufeff\u0007丙'), '甲乙丙')
  assert.equal(op('keepChars', 'a1中\nb2', { chars: 'a中2', preserveBreaks: true }), 'a中\n2')
  assert.equal(op('removeChars', 'a1中\nb2', { chars: '12', preserveBreaks: true }), 'a中\nb')
  assert.throws(() => op('keepChars', 'abc', { chars: '' }), /请先填写/)
})

test('Text Studio format conversion, sorting, delimiters and numbering', () => {
  assert.equal(op('upper', 'aBc 中'), 'ABC 中')
  assert.equal(op('lower', 'AbC 中'), 'abc 中')
  assert.equal(op('title', 'the quick brown fox and the data'), 'The Quick Brown Fox and the Data')
  assert.equal(op('sentence', 'hello world. i am ready!'), 'Hello world. I am ready!')
  assert.equal(op('camel', 'hello_world-data science'), 'helloWorldDataScience')
  assert.equal(op('snake', 'helloWorld data-science'), 'hello_world_data_science')
  assert.equal(op('kebab', 'helloWorld data_science'), 'hello-world-data-science')
  assert.equal(op('sortLines', 'item10\nitem2\nitem1'), 'item1\nitem2\nitem10')
  assert.equal(op('sortLinesDesc', 'b\na\nc'), 'c\nb\na')
  assert.equal(op('sortCharacters', 'cba\n321'), 'abc\n123')
  assert.equal(op('delimiterConvert', 'a,b,c', { from: ',', to: '; ' }), 'a; b; c')
  assert.equal(op('linesToDelimiter', '甲\n乙', { delimiter: '、' }), '甲、乙')
  assert.equal(op('delimiterToLines', '甲、乙、丙', { delimiter: '、' }), '甲\n乙\n丙')
  assert.equal(op('transpose', 'a\tb\n1\t2', { delimiter: '\\t' }), 'a\t1\nb\t2')
  assert.equal(op('prefixSuffix', '甲\n\n乙', { prefix: '- ', suffix: ';' }), '- 甲;\n\n- 乙;')
  assert.equal(op('numberLines', '甲\n\n乙', { start: 3, style: 'padded' }), '03. 甲\n\n04. 乙')
  assert.equal(op('removeNumbering', '1. 甲\n[2] 乙'), '甲\n乙')
})

test('Text Studio find, regex safety and replacement preview data', () => {
  assert.equal(Core.findMatches('Data data DATA', 'data', {}).count, 3)
  assert.equal(Core.findMatches('Data data DATA', 'data', { caseSensitive: true }).count, 1)
  assert.equal(Core.findMatches('cat scatter cat', 'cat', { wholeWord: true }).count, 2)
  const found = Core.findMatches('a1 b22', '([a-z])([0-9]+)', { regex: true })
  assert.equal(found.count, 2)
  assert.deepEqual([...found.matches[1].groups], ['b', '22'])
  assert.deepEqual(JSON.parse(JSON.stringify(Core.replaceAll('a1 b22', '([a-z])([0-9]+)', '$2$1', { regex: true }))), {
    text: '1a 22b',
    count: 2
  })
  assert.equal(Core.findMatches('甲\n乙', '^乙', { regex: true, multiline: true }).count, 1)
  assert.throws(() => Core.findMatches('abc', '(', { regex: true }), /正则表达式无效/)
  assert.throws(() => Core.findMatches('aaaaaaaaaaaaaaaa', '(a+)+$', { regex: true }), /嵌套重复/)
  assert.throws(() => Core.findMatches('abc', 'a'.repeat(501), { regex: true }), /太长/)
})

test('Text Studio line and word diff with ignore options', () => {
  const diff = Core.diffText('甲\nsame line\nold value', '甲\nsame line\nnew value\n新增')
  assert.deepEqual(JSON.parse(JSON.stringify(diff.summary)), { equal: 2, added: 1, deleted: 0, modified: 1 })
  const changed = diff.rows.find(row => row.type === 'change')
  assert.ok(changed.leftTokens.some(token => token.type === 'delete' && token.text.includes('old')))
  assert.ok(changed.rightTokens.some(token => token.type === 'insert' && token.text.includes('new')))
  const ignored = Core.diffText('Hello   World', 'hello world', {
    ignoreWhitespace: true,
    ignoreCase: true
  })
  assert.deepEqual(JSON.parse(JSON.stringify(ignored.summary)), { equal: 1, added: 0, deleted: 0, modified: 0 })
  assert.throws(() => Core.diffText('x\n'.repeat(2001), 'x'), /2,000 行/)
})

test('Text Studio JSON, CSV and TSV handle quotes, embedded breaks and formula guard', () => {
  assert.equal(op('jsonFormat', '{"b":1,"a":"中文"}', { indent: '2' }), '{\n  "b": 1,\n  "a": "中文"\n}')
  assert.equal(op('jsonMinify', '{ "a": [1, 2] }'), '{"a":[1,2]}')
  assert.deepEqual(JSON.parse(JSON.stringify(Core.jsonSummary('[{"a":1}]'))), { valid: true, type: 'array', items: 1 })
  assert.throws(() => op('jsonFormat', '{bad'), /JSON 无效/)

  const csv = 'name,note,count\r\n"甲","第一行\n第二行, 含逗号",2\r\n"乙","say ""hi""",3'
  assert.deepEqual(JSON.parse(op('csvToJson', csv, { header: true, inferTypes: true })), [
    { name: '甲', note: '第一行\n第二行, 含逗号', count: 2 },
    { name: '乙', note: 'say "hi"', count: 3 }
  ])
  assert.throws(() => op('csvToJson', 'a\n"unclosed'), /引号未闭合/)
  assert.equal(
    op('jsonToCsv', '[{"name":"甲","formula":"=2+2","note":"a,b"}]', { formulaGuard: true }),
    'name,formula,note\n甲,\'=2+2,"a,b"'
  )
  const tsv = op('csvToTsv', 'a,b\n"x\ty","line1\nline2"', { formulaGuard: true })
  assert.equal(tsv, 'a\tb\nx\\ty\tline1\\nline2')
  assert.equal(op('tsvToCsv', tsv, { formulaGuard: true }), 'a,b\nx\ty,"line1\nline2"')
  assert.equal(Core.guardFormulaCell('@SUM(A1:A2)'), "'@SUM(A1:A2)")
})

test('Text Studio URL, Base64 and HTML entities preserve Chinese and symbols', () => {
  const text = '中文 & <tag> "quote" 😀'
  assert.equal(op('urlDecode', op('urlEncode', text)), text)
  assert.equal(op('base64Decode', op('base64Encode', text)), text)
  assert.throws(() => op('base64Decode', 'not base64!'), /Base64 内容无效/)
  assert.equal(op('htmlEncode', text), '中文 &amp; &lt;tag&gt; &quot;quote&quot; 😀')
  assert.equal(op('htmlDecode', '&#20013;&#x6587; &amp; &copy;'), '中文 & ©')
  assert.throws(() => op('urlDecode', '%E4%B8'), /URL 编码无效/)
})

test('Text Studio workflow rules are validated and applied in order', () => {
  const rule = Core.sanitizeWorkflow({
    name: '示例',
    steps: [
      { op: 'collapseSpaces', params: {} },
      { op: 'removeEmptyLines', params: {} },
      { op: 'trim', params: {} },
      { op: 'dedupeLines', params: { ignoreCase: true } },
      { op: 'sortLines', params: {} }
    ]
  })
  let result = ' B   item \n\n a item\nb item\nA item'
  for (const step of rule.steps) result = op(step.op, result, step.params)
  assert.equal(result, 'a item\nB item')
  assert.throws(() => Core.sanitizeWorkflow({ steps: [{ op: 'runCode' }] }), /不受支持/)
  assert.throws(() => Core.sanitizeWorkflow({ steps: Array(51).fill({ op: 'trim' }) }), /最多包含 50/)
  const sanitized = Core.sanitizeWorkflow({ steps: [{ op: 'trim', params: { ok: 'x', nested: { bad: true } } }] })
  assert.deepEqual(JSON.parse(JSON.stringify(sanitized.steps[0].params)), { ok: 'x' })
})

test('Text Studio page is local-only and exposes file, history and workflow controls', () => {
  const html = read('text/index.html')
  const page = read('text/page.js')
  const core = read('text/core.js')
  const locale = read('text/locale.js')
  assert.match(html, /connect-src 'none'/)
  assert.match(html, /accept="\.txt,\.csv,\.json,\.tsv/)
  for (const id of ['source', 'output', 'undo', 'redo', 'fileInput', 'workflowList', 'workflowPreview', 'savedRules', 'diffView', 'findPreview']) {
    assert.ok(html.includes('id="' + id + '"'), id)
  }
  for (const opName of ['tw', 'cn', 'all', 'join', 'half', 'full', 'dedupeLines', 'jsonFormat', 'csvToJson']) {
    assert.ok(html.includes('data-op="' + opName + '"'), opName)
  }
  assert.ok(!html.includes('opencc-1.4.2.js'), 'OpenCC remains lazy-loaded')
  assert.ok(page.includes("script.src = '/text/vendor/opencc-1.4.2.js'"))
  for (const source of [page, core, locale]) {
    assert.doesNotMatch(source, /\beval\s*\(|\bnew Function\s*\(|\bfetch\s*\(|sendBeacon|WebSocket|XMLHttpRequest|innerHTML|sessionStorage/)
  }
  assert.equal([...page.matchAll(/localStorage\.(?:getItem|setItem)\(RULES_KEY/g)].length, 2)
  assert.match(page, /addEventListener\('drop'/)
  assert.match(page, /MAX_FILE_BYTES/)
  assert.match(page, /Ctrl|ctrlKey/)
})

test('Text Studio locale covers core labels and dynamic messages', () => {
  const window = {}
  vm.runInNewContext(read('text/locale.js'), { window })
  for (const label of ['专业文本处理与数据清洗', '删除重复行', '查找替换', '差异比较', '批量工作流', 'CSV 转 JSON', '保存常用规则']) {
    const translated = window.tlToolText(label, 'en')
    assert.ok(translated && !/[\u4e00-\u9fff]/.test(translated), label)
  }
  assert.equal(window.tlToolText('找到 12 处匹配。', 'en'), '12 matches found.')
  assert.equal(window.tlToolText('工作流已应用，共 4 步。', 'en'), 'Workflow applied in 4 steps.')
  assert.match(window.tlToolText('新增 1 行，删除 2 行，修改 3 行，未变化 4 行。', 'en'), /1 added/)
})

test('Text Studio handles a large line set within a generous local budget', () => {
  const lines = []
  for (let i = 0; i < 100000; i++) lines.push('item' + (i % 20000) + ' 中文数据')
  const text = lines.join('\n')
  const started = Date.now()
  const deduped = op('dedupeLines', text)
  const sorted = op('sortLines', deduped)
  const result = Core.stats(sorted)
  assert.equal(result.lines, 20000)
  assert.equal(result.han, 80000)
  assert.ok(Date.now() - started < 5000, 'large text operations should stay responsive enough locally')
})

test('Text Studio page interactions cover history, workflow, find, diff and language', async () => {
  const { createRequire } = await import('node:module')
  const require = createRequire(import.meta.url)
  const { open, wait } = require('../scripts/dom-qa.cjs')
  const page = await open('/text/?lang=zh')
  const { w, d, one, errors, toggle } = page
  const setValue = (selector, value) => {
    const element = one(selector)
    element.value = value
    element.dispatchEvent(new w.Event('input', { bubbles: true }))
  }
  try {
    setValue('#source', 'b item\n\na item\nb item')
    assert.equal(one('#output').value, 'b item\n\na item\nb item')
    one('[data-op="dedupeLines"]').click()
    await wait()
    assert.equal(one('#output').value, 'b item\n\na item')
    one('#undo').click()
    assert.equal(one('#output').value, 'b item\n\na item\nb item')
    one('#redo').click()
    assert.equal(one('#output').value, 'b item\n\na item')

    one('#workflowOp').value = 'removeEmptyLines'
    one('#workflowAdd').click()
    one('#workflowOp').value = 'sortLines'
    one('#workflowAdd').click()
    await new Promise(resolve => setTimeout(resolve, 240))
    assert.equal(one('#workflowPreview').value, 'a item\nb item')
    one('#workflowApply').click()
    await wait()
    assert.equal(one('#output').value, 'a item\nb item')

    setValue('#ruleName', '测试规则')
    one('#ruleSave').click()
    const stored = w.localStorage.getItem('tl-text-studio-rules-v1')
    assert.match(stored, /removeEmptyLines/)
    assert.doesNotMatch(stored, /a item|b item/)

    setValue('#findQuery', 'item')
    setValue('#replaceText', '项目')
    one('#findPreviewBtn').click()
    assert.equal(d.querySelectorAll('#findPreview mark').length, 2)
    assert.equal(one('#output').value, 'a item\nb item', 'preview must not modify output')
    one('#replaceBtn').click()
    await wait()
    assert.equal(one('#output').value, 'a 项目\nb 项目')

    one('#diffBtn').click()
    assert.match(one('#diffStats').textContent, /修改/)
    assert.ok(d.querySelectorAll('#diffView .diff-row').length >= 3)

    toggle()
    await wait()
    assert.equal(d.documentElement.lang, 'en')
    assert.match(one('#tab-clean').textContent, /Clean/)
    assert.equal(one('#output').value, 'a 项目\nb 项目', 'language switch must not translate user text')
    toggle()
    await wait()
    assert.equal(d.documentElement.lang, 'zh-CN')
    assert.match(one('#tab-clean').textContent, /清洗/)
    assert.deepEqual(errors, [])
  } finally {
    w.close()
  }
})
