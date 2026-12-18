'use strict';
/*
* Text Studio core.
* Pure, local string operations shared by the page and the regression tests.
* Nothing in this file reads storage, touches the network or evaluates code.
*/
globalThis.TextStudioCore = (() => {
const MAX_REGEX_PATTERN = 500;
const MAX_REGEX_TEXT = 200000;
const MAX_MATCHES = 10000;
const MAX_DIFF_LINES = 2000;
const MAX_DIFF_CELLS = 2000000;
const MAX_WORKFLOW_STEPS = 50;

const WORKFLOW_OPS = [
'all', 'trim', 'trimOverall', 'collapseSpaces', 'empty', 'removeEmptyLines',
'join', 'mergeLines', 'dedupeLines', 'half', 'full', 'punctuationEn',
'punctuationZh', 'normalizeUnicode', 'removeInvisible', 'keepChars',
'removeChars', 'upper', 'lower', 'title', 'sentence', 'camel', 'snake',
'kebab', 'sortLines', 'sortLinesDesc', 'sortCharacters',
'delimiterConvert', 'linesToDelimiter', 'delimiterToLines', 'transpose',
'prefixSuffix', 'numberLines', 'removeNumbering', 'replaceAll',
'jsonFormat', 'jsonMinify', 'csvToJson', 'jsonToCsv', 'csvToTsv',
'tsvToCsv', 'urlEncode', 'urlDecode', 'base64Encode', 'base64Decode',
'htmlEncode', 'htmlDecode'
];

const asText = value => value == null? '': String(value);
const codePoints = text => Array.from(asText(text));
const normalizeNewlines = text => asText(text).replace(/\r\n?/g, '\n');
const splitLines = text => {
const value = normalizeNewlines(text);
if (value === '') return [];
const lines = value.split('\n');
if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
return lines;
};
const countMatches = (text, pattern) => (asText(text).match(pattern) || []).length;

function graphemeCount(text) {
const value = asText(text);
if (typeof Intl!== 'undefined' && Intl.Segmenter) {
let count = 0;
for (const _segment of new Intl.Segmenter(undefined, { granularity: 'grapheme'}).segment(value)) count++;
return count;
}
return codePoints(value).length;
}

function utf8Bytes(text) {
let bytes = 0;
for (const ch of asText(text)) {
const cp = ch.codePointAt(0);
bytes += cp <= 0x7f? 1: cp <= 0x7ff? 2: cp <= 0xffff? 3: 4;
}
return bytes;
}

function englishWords(text) {
return asText(text).match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g) || [];
}

function stats(text) {
const value = asText(text);
const normalized = normalizeNewlines(value);
const han = countMatches(value, /\p{Script=Han}/gu);
const words = englishWords(value).length;
const lines = value === ''? 0: normalized.split('\n').length;
const nonEmptyLines = splitLines(value).filter(line => line.trim()!== '').length;
const paragraphs = normalized.trim() === ''
? 0
: normalized.trim().split(/\n[ \t\u3000]*\n+/).filter(part => part.trim()!== '').length;
const terminalGroups = countMatches(value, /[.!?。！？…]+/g);
const sentences = value.trim() === ''? 0: Math.max(1, terminalGroups);
const readingSeconds = value.trim() === ''
? 0
: Math.max(1, Math.ceil((han / 400 + words / 200) * 60));
return {
characters: codePoints(value).length,
graphemes: graphemeCount(value),
utf16Units: value.length,
charactersNoWhitespace: codePoints(value.replace(/\s/gu, '')).length,
han,
englishWords: words,
numbers: countMatches(value, /[0-9]+(?:[.,][0-9]+)*/g),
lines,
nonEmptyLines,
paragraphs,
sentences,
utf8Bytes: utf8Bytes(value),
readingSeconds
};
}

const STOP_WORDS = new Set([
'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
'will', 'have', 'has', 'had', 'not', 'but', 'you', 'your', 'they', 'them',
'then', 'than', 'into', 'over', 'under', 'about', 'there', 'their', 'what',
'when', 'where', 'which', 'while', 'would', 'could', 'should'
]);

function frequency(text, limit = 20) {
const counts = new Map();
const add = token => counts.set(token, (counts.get(token) || 0) + 1);
for (const word of englishWords(text)) {
const token = word.toLowerCase();
if (token.length > 1 &&!STOP_WORDS.has(token)) add(token);
}
for (const run of asText(text).match(/\p{Script=Han}+/gu) || []) {
const chars = codePoints(run);
if (chars.length === 1) add(chars[0]);
else for (let i = 0; i < chars.length - 1; i++) add(chars[i] + chars[i + 1]);
}
return Array.from(counts, ([token, count]) => ({ token, count}))
.sort((a, b) => b.count - a.count || a.token.localeCompare(b.token, 'zh-Hans-CN'))
.slice(0, Math.max(0, Math.min(100, Number(limit) || 20)));
}

const trimLines = text => normalizeNewlines(text).split('\n').map(line => line.trim()).join('\n');
const compressEmptyLines = text => normalizeNewlines(text)
.replace(/^[ \t\u3000]+$/gm, '')
.replace(/\n{3,}/g, '\n\n')
.replace(/^\n+|\n+$/g, '');
const cleanUp = text => compressEmptyLines(trimLines(text));

const sentenceEnd = /[。！？；：…．.!?;:"'\p{Pe}\p{Pf}]$/u;
const listStart = /^(?:[-–—•‣◦●○▪■◆◇·*+※✓✔☐☑①-⑳]|(?:[0-9０-９一二三四五六七八九十百千零〇两]+|[a-zA-Z])[、)）.．]|[(（][0-9０-９一二三四五六七八九十百千零〇两a-zA-Z]+[)）])/u;
function joinPdfLines(text) {
return cleanUp(text).split('\n').map((line, i, lines) => {
if (!i) return line;
const previous = lines[i - 1];
if (!previous ||!line || sentenceEnd.test(previous) || listStart.test(line)) return '\n' + line;
const space = /[a-zA-Z0-9,%]$/.test(previous) && /^[a-zA-Z0-9(\[]/.test(line);
return space? ' ' + line: line;
}).join('');
}

const halfMarks = {
'。': '.', '、': ',', '“': '"', '”': '"', '‘': "'", '’': "'",
'': ']', '《': '<', '》': '>'
};
const toHalfWidth = text => asText(text)
.replace(/[！-～]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
.replace(/\u3000/g, ' ')
.replace(/[。、"“”‘’《》]/g, ch => halfMarks[ch] || ch);
const toFullWidth = text => asText(text)
.replace(/[!-~]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0xfee0))
.replace(/ /g, '\u3000');

const punctuationToEnglishMap = {
'，': ',', '。': '.', '；': ';', '：': ':', '？': '?', '！': '!',
'、': ',', '“': '"', '”': '"', '‘': "'", '’': "'", '（': '(', '）': ')',
'': ']', '《': '<', '》': '>', '〈': '<', '〉': '>',
'「': '"', '」': '"', '『': "'", '』': "'", '…': '...', '—': '-'
};
function punctuationToEnglish(text) {
return asText(text).replace(/[，。；：？！、"“”‘’（）《》〈〉「」『』…—]/g,
ch => punctuationToEnglishMap[ch] || ch);
}

function punctuationToChinese(text) {
let value = asText(text);
value = value.replace(/"([^"\n]*)"/g, '“$1”').replace(/'([^'\n]*)'/g, '‘$1’');
value = value
.replace(/,/g, (match, offset, whole) => /[0-9]/.test(whole[offset - 1] || '') && /[0-9]/.test(whole[offset + 1] || '')? match: '，')
.replace(/\./g, (match, offset, whole) => /[0-9]/.test(whole[offset - 1] || '') && /[0-9]/.test(whole[offset + 1] || '')? match: '。')
.replace(/;/g, '；').replace(/:/g, '：').replace(/\?/g, '？').replace(/!/g, '！')
.replace(/\(/g, '（').replace(/\)/g, '）')
.replace(/\[/g, '');
return value;
}

function dedupeLines(text, params = {}) {
const seen = new Set();
const result = [];
for (const line of splitLines(text)) {
let key = params.trimCompare? line.trim(): line;
if (params.ignoreCase) key = key.toLowerCase();
if (seen.has(key)) continue;
seen.add(key);
result.push(line);
}
return result.join('\n');
}

function charSetOperation(text, params, keep) {
const chars = asText(params && params.chars);
if (!chars) throw new Error(keep? '请先填写要保留的字符。': '请先填写要删除的字符。');
const set = new Set(codePoints(chars));
const preserveBreaks =!params || params.preserveBreaks!== false;
return codePoints(normalizeNewlines(text)).filter(ch => {
if (preserveBreaks && ch === '\n') return true;
return keep? set.has(ch):!set.has(ch);
}).join('');
}

const titleSmallWords = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'for', 'with', 'at', 'by', 'from', 'as']);
function titleCase(text) {
const value = asText(text).toLowerCase();
return value.replace(/[a-z]+(?:['’\-][a-z]+)*/g, (word, offset, whole) => {
const before = whole.slice(0, offset).trimEnd();
const after = whole.slice(offset + word.length).trimStart();
if (titleSmallWords.has(word) && before && after &&!/[:.!?。！？]$/.test(before)) return word;
return word.charAt(0).toUpperCase() + word.slice(1);
});
}

function sentenceCase(text) {
const value = asText(text).toLowerCase();
return value.replace(/(^\s*[a-z])|([.!?。！？]\s+[a-z])/g, match => match.toUpperCase())
.replace(/\bi\b/g, 'I');
}

function wordParts(text) {
const spaced = asText(text)
.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
return spaced.match(/[A-Za-z0-9]+|\p{Script=Han}+/gu) || [];
}
const capitalize = word => word? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(): word;
const camelCase = text => wordParts(text).map((part, i) =>
/\p{Script=Han}/u.test(part)? part: i === 0? part.toLowerCase(): capitalize(part)).join('');
const snakeCase = text => wordParts(text).map(part => part.toLowerCase()).join('_');
const kebabCase = text => wordParts(text).map(part => part.toLowerCase()).join('-');

function sortLines(text, descending = false) {
const collator = typeof Intl!== 'undefined'
? new Intl.Collator('zh-Hans-CN', { numeric: true, sensitivity: 'base'})
: null;
const compare = collator
? (a, b) => collator.compare(a, b)
: (a, b) => a < b? -1: a > b? 1: 0;
return splitLines(text).sort((a, b) => descending? compare(b, a): compare(a, b)).join('\n');
}

const unescapeDelimiter = value => asText(value)
.replace(/\\t/g, '\t').replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\\\/g, '\\');

function delimiterConvert(text, params = {}) {
const from = unescapeDelimiter(params.from);
const to = unescapeDelimiter(params.to);
if (!from) throw new Error('请先填写原分隔符。');
return asText(text).split(from).join(to);
}

function transpose(text, params = {}) {
const delimiter = unescapeDelimiter(params.delimiter || '\\t');
if (!delimiter || codePoints(delimiter).length!== 1) throw new Error('行列转换的分隔符必须是单个字符。');
const rows = parseDelimited(text, delimiter);
const width = Math.max(0,...rows.map(row => row.length));
const columns = Array.from({ length: width}, (_, i) => rows.map(row => row[i]?? ''));
return serializeDelimited(columns, delimiter, { formulaGuard: false});
}

function prefixSuffix(text, params = {}) {
const prefix = asText(params.prefix);
const suffix = asText(params.suffix);
if (!prefix &&!suffix) throw new Error('请先填写前缀或后缀。');
return splitLines(text).map(line => line === ''? line: prefix + line + suffix).join('\n');
}

function numberLines(text, params = {}) {
let number = Number.isFinite(Number(params.start))? Math.trunc(Number(params.start)): 1;
const style = params.style || 'dot';
return splitLines(text).map(line => {
if (line === '') return line;
const label = style === 'paren'? number + ') '
: style === 'padded'? String(number).padStart(2, '0') + '. '
: style === 'bracket'? '[' + number + '] '
: number + '. ';
number++;
return label + line;
}).join('\n');
}

const escapeRegExp = value => asText(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function assertRegexSafe(pattern, text) {
if (pattern.length > MAX_REGEX_PATTERN) throw new Error('正则表达式太长，最多 500 个字符。');
if (asText(text).length > MAX_REGEX_TEXT) throw new Error('正则查找最多处理 200,000 个字符，请先拆分文本。');
const nestedQuantifier = /\((?:\?[:=!<][^)]*)?[^)]*(?:[+*]|\{\d*,?\d*\})[^)]*\)\s*(?:[+*]|\{\d*,?\d*\})/;
const repeatedBackreference = /\\[1-9]\s*(?:[+*]|\{\d*,?\d*\})/;
if (nestedQuantifier.test(pattern) || repeatedBackreference.test(pattern)) {
throw new Error('该正则包含可能导致长时间回溯的嵌套重复，请简化后重试。');
}
}

function buildSearchRegex(query, params = {}) {
const needle = asText(query);
if (!needle) throw new Error('请先填写查找内容。');
let pattern = params.regex? needle: escapeRegExp(needle);
if (params.wholeWord &&!params.regex) pattern = '(?<![A-Za-z0-9_])' + pattern + '(?![A-Za-z0-9_])';
const flags = 'gu' + (params.caseSensitive? '': 'i') + (params.multiline? 'm': '');
try {
return new RegExp(pattern, flags);
} catch (error) {
throw new Error('正则表达式无效：' + error.message);
}
}

function findMatches(text, query, params = {}) {
const value = asText(text);
if (params.regex) assertRegexSafe(asText(query), value);
const regex = buildSearchRegex(query, params);
const matches = [];
let match;
while ((match = regex.exec(value))!== null) {
matches.push({ index: match.index, length: match[0].length, text: match[0], groups: match.slice(1)});
if (matches.length >= MAX_MATCHES) break;
if (match[0] === '') regex.lastIndex++;
}
return { matches, count: matches.length, truncated: matches.length >= MAX_MATCHES};
}

function replaceAll(text, query, replacement, params = {}) {
const value = asText(text);
if (params.regex) assertRegexSafe(asText(query), value);
const regex = buildSearchRegex(query, params);
let count = 0;
const result = value.replace(regex, (...args) => {
count++;
if (!params.regex) return asText(replacement);
const groups = args.slice(1, -2);
const offset = args[args.length - 2];
const whole = args[args.length - 1];
return asText(replacement).replace(/\$(\$|&|`|'|[1-9][0-9]?)/g, (token, key) => {
if (key === '$') return '$';
if (key === '&') return args[0];
if (key === '`') return whole.slice(0, offset);
if (key === "'") return whole.slice(offset + args[0].length);
const group = groups[Number(key) - 1];
return group == null? '': group;
});
});
return { text: result, count};
}

function diffKey(value, params = {}) {
let key = asText(value);
if (params.ignoreWhitespace) key = key.replace(/\s+/gu, '');
if (params.ignoreCase) key = key.toLowerCase();
return key;
}

function lcsTable(left, right, params) {
const rows = left.length + 1;
const cols = right.length + 1;
const table = Array.from({ length: rows}, () => new Uint32Array(cols));
for (let i = left.length - 1; i >= 0; i--) {
for (let j = right.length - 1; j >= 0; j--) {
table[i][j] = diffKey(left[i], params) === diffKey(right[j], params)
? table[i + 1][j + 1] + 1
: Math.max(table[i + 1][j], table[i][j + 1]);
}
}
return table;
}

function tokenizeForDiff(text) {
return asText(text).match(/\p{Script=Han}|[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|\s+|./gsu) || [];
}

function tokenDiff(left, right, params = {}) {
const a = tokenizeForDiff(left);
const b = tokenizeForDiff(right);
if ((a.length + 1) * (b.length + 1) > 250000) {
return {
left: left? [{ type: 'delete', text: left}]: [],
right: right? [{ type: 'insert', text: right}]: []
};
}
const table = lcsTable(a, b, params);
const leftParts = [];
const rightParts = [];
let i = 0;
let j = 0;
const push = (list, type, text) => {
const last = list[list.length - 1];
if (last && last.type === type) last.text += text;
else list.push({ type, text});
};
while (i < a.length || j < b.length) {
if (i < a.length && j < b.length && diffKey(a[i], params) === diffKey(b[j], params)) {
push(leftParts, 'equal', a[i]);
push(rightParts, 'equal', b[j]);
i++; j++;
} else if (j < b.length && (i >= a.length || table[i][j + 1] >= table[i + 1][j])) {
push(rightParts, 'insert', b[j]);
j++;
} else {
push(leftParts, 'delete', a[i]);
i++;
}
}
return { left: leftParts, right: rightParts};
}

function diffText(leftText, rightText, params = {}) {
const left = splitLines(leftText);
const right = splitLines(rightText);
if (left.length > MAX_DIFF_LINES || right.length > MAX_DIFF_LINES ||
(left.length + 1) * (right.length + 1) > MAX_DIFF_CELLS) {
throw new Error('差异比较最多处理每侧 2,000 行，请先拆分文本。');
}
const table = lcsTable(left, right, params);
const raw = [];
let i = 0;
let j = 0;
while (i < left.length || j < right.length) {
if (i < left.length && j < right.length && diffKey(left[i], params) === diffKey(right[j], params)) {
raw.push({ type: 'equal', left: left[i], right: right[j], leftLine: i + 1, rightLine: j + 1});
i++; j++;
} else if (j < right.length && (i >= left.length || table[i][j + 1] > table[i + 1][j])) {
raw.push({ type: 'insert', left: '', right: right[j], leftLine: null, rightLine: j + 1});
j++;
} else {
raw.push({ type: 'delete', left: left[i], right: '', leftLine: i + 1, rightLine: null});
i++;
}
}
const rows = [];
for (let index = 0; index < raw.length;) {
if (raw[index].type === 'equal') {
rows.push(raw[index++]);
continue;
}
const deleted = [];
const inserted = [];
while (index < raw.length && raw[index].type!== 'equal') {
if (raw[index].type === 'delete') deleted.push(raw[index]);
else inserted.push(raw[index]);
index++;
}
const paired = Math.min(deleted.length, inserted.length);
for (let k = 0; k < paired; k++) {
const tokens = tokenDiff(deleted[k].left, inserted[k].right, params);
rows.push({
type: 'change',
left: deleted[k].left,
right: inserted[k].right,
leftLine: deleted[k].leftLine,
rightLine: inserted[k].rightLine,
leftTokens: tokens.left,
rightTokens: tokens.right
});
}
rows.push(...deleted.slice(paired),...inserted.slice(paired));
}
const summary = { equal: 0, added: 0, deleted: 0, modified: 0};
for (const row of rows) {
if (row.type === 'equal') summary.equal++;
else if (row.type === 'insert') summary.added++;
else if (row.type === 'delete') summary.deleted++;
else summary.modified++;
}
return { rows, summary};
}

function parseDelimited(text, delimiter = ',') {
const value = normalizeNewlines(text).replace(/^\uFEFF/, '');
if (!delimiter || codePoints(delimiter).length!== 1) throw new Error('分隔符必须是单个字符。');
const rows = [];
let row = [];
let field = '';
let quoted = false;
let fieldStarted = false;
let line = 1;
for (let i = 0; i < value.length; i++) {
const ch = value[i];
if (quoted) {
if (ch === '"') {
if (value[i + 1] === '"') {
field += '"';
i++;
} else quoted = false;
} else {
field += ch;
if (ch === '\n') line++;
}
continue;
}
if (ch === '"' &&!fieldStarted && field === '') {
quoted = true;
fieldStarted = true;
} else if (ch === delimiter) {
row.push(field);
field = '';
fieldStarted = false;
} else if (ch === '\n') {
row.push(field);
rows.push(row);
row = [];
field = '';
fieldStarted = false;
line++;
} else {
field += ch;
fieldStarted = true;
}
}
if (quoted) throw new Error('CSV 引号未闭合，问题约在第 ' + line + ' 行。');
if (field!== '' || row.length || fieldStarted) {
row.push(field);
rows.push(row);
}
return rows.filter((item, index) =>!(index === rows.length - 1 && item.length === 1 && item[0] === '' && value.endsWith('\n')));
}

function guardFormulaCell(value) {
const text = asText(value);
return /^[ \t\r]*[=+\-@|%]/.test(text)? "'" + text: text;
}

function serializeDelimited(rows, delimiter = ',', params = {}) {
return rows.map(row => row.map(cell => {
let value = cell == null? '': typeof cell === 'object'? JSON.stringify(cell): String(cell);
if (params.formulaGuard!== false && (delimiter === ',' || delimiter === '\t')) value = guardFormulaCell(value);
if (delimiter === '\t') {
return value.replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\r/g, '\\r').replace(/\n/g, '\\n');
}
return /["\n\r]/.test(value) || value.includes(delimiter) || /^[ \t]|[ \t]$/.test(value)
? '"' + value.replace(/"/g, '""') + '"'
: value;
}).join(delimiter)).join('\n');
}

function inferCell(value) {
if (/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?$/.test(value)) return Number(value);
if (value === 'true') return true;
if (value === 'false') return false;
if (value === 'null') return null;
return value;
}

function csvToJson(text, params = {}) {
const rows = parseDelimited(text, ',');
if (!rows.length) return '[]';
let data;
if (params.header === false) {
data = rows.map(row => row.map(cell => params.inferTypes? inferCell(cell): cell));
} else {
const seen = new Map();
const headers = rows[0].map((header, index) => {
const base = header.trim() || 'column_' + (index + 1);
const count = (seen.get(base) || 0) + 1;
seen.set(base, count);
return count === 1? base: base + '_' + count;
});
data = rows.slice(1).map(row => {
const item = {};
headers.forEach((header, index) => {
const cell = row[index]?? '';
item[header] = params.inferTypes? inferCell(cell): cell;
});
for (let index = headers.length; index < row.length; index++) {
item['_extra_' + (index - headers.length + 1)] = params.inferTypes? inferCell(row[index]): row[index];
}
return item;
});
}
return JSON.stringify(data, null, 2);
}

function parseJson(text) {
try {
return JSON.parse(asText(text));
} catch (error) {
throw new Error('JSON 无效：' + error.message);
}
}

function jsonToCsv(text, params = {}) {
const data = parseJson(text);
if (!Array.isArray(data)) throw new Error('JSON 转 CSV 需要顶层数组。');
if (!data.length) return '';
let rows;
if (data.every(item => Array.isArray(item))) {
rows = data;
} else if (data.every(item => item && typeof item === 'object' &&!Array.isArray(item))) {
const headers = [];
for (const item of data) for (const key of Object.keys(item)) if (!headers.includes(key)) headers.push(key);
rows = [headers,...data.map(item => headers.map(header => item[header]?? ''))];
} else {
rows = [['value'],...data.map(item => [item])];
}
return serializeDelimited(rows, ',', params);
}

function csvToTsv(text, params = {}) {
return serializeDelimited(parseDelimited(text, ','), '\t', params);
}

function tsvToCsv(text, params = {}) {
const rows = splitLines(text).map(line => line.split('\t').map(cell => cell
.replace(/\\t/g, '\t').replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\\\/g, '\\')));
return serializeDelimited(rows, ',', params);
}

function jsonSummary(text) {
const data = parseJson(text);
const type = Array.isArray(data)? 'array': data === null? 'null': typeof data;
return {
valid: true,
type,
items: Array.isArray(data)? data.length: type === 'object'? Object.keys(data).length: null
};
}

function utf8EncodeBytes(text) {
const encoded = encodeURIComponent(asText(text));
const bytes = [];
for (let i = 0; i < encoded.length; i++) {
if (encoded[i] === '%') {
bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
i += 2;
} else bytes.push(encoded.charCodeAt(i));
}
return bytes;
}

function utf8DecodeBytes(bytes) {
const encoded = bytes.map(byte => '%' + byte.toString(16).padStart(2, '0')).join('');
try {
return decodeURIComponent(encoded);
} catch {
throw new Error('内容不是有效的 UTF-8 文本。');
}
}

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function base64Encode(text) {
const bytes = utf8EncodeBytes(text);
let result = '';
for (let i = 0; i < bytes.length; i += 3) {
const a = bytes[i];
const b = bytes[i + 1];
const c = bytes[i + 2];
result += BASE64_ALPHABET[a >> 2];
result += BASE64_ALPHABET[((a & 3) << 4) | ((b || 0) >> 4)];
result += b === undefined? '=': BASE64_ALPHABET[((b & 15) << 2) | ((c || 0) >> 6)];
result += c === undefined? '=': BASE64_ALPHABET[c & 63];
}
return result;
}

function base64Decode(text) {
const value = asText(text).replace(/\s+/g, '');
if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
throw new Error('Base64 内容无效，请检查字符和填充。');
}
const bytes = [];
for (let i = 0; i < value.length; i += 4) {
const chunk = value.slice(i, i + 4);
const values = Array.from(chunk, ch => ch === '='? 0: BASE64_ALPHABET.indexOf(ch));
bytes.push((values[0] << 2) | (values[1] >> 4));
if (chunk[2]!== '=') bytes.push(((values[1] & 15) << 4) | (values[2] >> 2));
if (chunk[3]!== '=') bytes.push(((values[2] & 3) << 6) | values[3]);
}
return utf8DecodeBytes(bytes);
}

const HTML_ENTITIES = {
amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0',
copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–',
laquo: '«', raquo: '»', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”'
};
function htmlEncode(text, params = {}) {
return codePoints(text).map(ch => {
if (ch === '&') return '&amp;';
if (ch === '<') return '&lt;';
if (ch === '>') return '&gt;';
if (ch === '"') return '&quot;';
if (ch === "'") return '&#39;';
if (params.nonAscii && ch.codePointAt(0) > 127) return '&#' + ch.codePointAt(0) + ';';
return ch;
}).join('');
}

function htmlDecode(text) {
return asText(text).replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[A-Za-z][A-Za-z0-9]+);/g, (whole, body) => {
if (body[0] === '#') {
const cp = body[1] === 'x' || body[1] === 'X'
? parseInt(body.slice(2), 16)
: parseInt(body.slice(1), 10);
if (!Number.isInteger(cp) || cp < 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return whole;
return String.fromCodePoint(cp);
}
return Object.hasOwn(HTML_ENTITIES, body)? HTML_ENTITIES[body]: whole;
});
}

function applyOperation(op, text, params = {}) {
const value = asText(text);
switch (op) {
case 'all': return cleanUp(value);
case 'trim': return trimLines(value);
case 'trimOverall': return value.trim();
case 'collapseSpaces': return normalizeNewlines(value)
.replace(/[ \t\u3000]+/g, ' ')
.replace(/ +\n/g, '\n');
case 'empty': return compressEmptyLines(value);
case 'removeEmptyLines': return splitLines(value).filter(line => line.trim()!== '').join('\n');
case 'join': return joinPdfLines(value);
case 'mergeLines': return splitLines(value).map(line => line.trim()).filter(Boolean).join(' ')
.replace(/[ \t\u3000]+/g, ' ');
case 'dedupeLines': return dedupeLines(value, params);
case 'half': return toHalfWidth(value);
case 'full': return toFullWidth(value);
case 'punctuationEn': return punctuationToEnglish(value);
case 'punctuationZh': return punctuationToChinese(value);
case 'normalizeUnicode': {
const form = ['NFC', 'NFD', 'NFKC', 'NFKD'].includes(params.form)? params.form: 'NFC';
return value.normalize(form);
}
case 'removeInvisible': return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u00AD\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '');
case 'keepChars': return charSetOperation(value, params, true);
case 'removeChars': return charSetOperation(value, params, false);
case 'upper': return value.toUpperCase();
case 'lower': return value.toLowerCase();
case 'title': return titleCase(value);
case 'sentence': return sentenceCase(value);
case 'camel': return camelCase(value);
case 'snake': return snakeCase(value);
case 'kebab': return kebabCase(value);
case 'sortLines': return sortLines(value, false);
case 'sortLinesDesc': return sortLines(value, true);
case 'sortCharacters': return splitLines(value)
.map(line => codePoints(line).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN')).join(''))
.join('\n');
case 'delimiterConvert': return delimiterConvert(value, params);
case 'linesToDelimiter': return splitLines(value).join(unescapeDelimiter(params.delimiter || ', '));
case 'delimiterToLines': {
const delimiter = unescapeDelimiter(params.delimiter || ',');
if (!delimiter) throw new Error('请先填写分隔符。');
return value.split(delimiter).map(part => part.trim()).join('\n');
}
case 'transpose': return transpose(value, params);
case 'prefixSuffix': return prefixSuffix(value, params);
case 'numberLines': return numberLines(value, params);
case 'removeNumbering': return splitLines(value)
.map(line => line.replace(/^\s*(?:\[\d+\]|\d+\s*[.)、])\s+/, ''))
.join('\n');
case 'replaceAll': return replaceAll(value, params.query, params.replacement, params).text;
case 'jsonFormat': {
const indent = params.indent === 'tab'? '\t': Number(params.indent) === 4? 4: 2;
return JSON.stringify(parseJson(value), null, indent);
}
case 'jsonMinify': return JSON.stringify(parseJson(value));
case 'csvToJson': return csvToJson(value, params);
case 'jsonToCsv': return jsonToCsv(value, params);
case 'csvToTsv': return csvToTsv(value, params);
case 'tsvToCsv': return tsvToCsv(value, params);
case 'urlEncode': return params.mode === 'full'? encodeURI(value): encodeURIComponent(value);
case 'urlDecode': {
try {
return params.mode === 'full'? decodeURI(value): decodeURIComponent(value);
} catch {
throw new Error('URL 编码无效，请检查百分号转义。');
}
}
case 'base64Encode': return base64Encode(value);
case 'base64Decode': return base64Decode(value);
case 'htmlEncode': return htmlEncode(value, params);
case 'htmlDecode': return htmlDecode(value);
default: throw new Error('未知操作：' + op);
}
}

function sanitizeWorkflow(input) {
const source = Array.isArray(input)? { steps: input}: input;
if (!source || typeof source!== 'object' ||!Array.isArray(source.steps)) {
throw new Error('规则文件格式无效：缺少 steps 数组。');
}
if (source.steps.length > MAX_WORKFLOW_STEPS) throw new Error('一条工作流最多包含 50 个步骤。');
const steps = source.steps.map((step, index) => {
if (!step || typeof step!== 'object' ||!WORKFLOW_OPS.includes(step.op)) {
throw new Error('规则第 ' + (index + 1) + ' 步的操作不受支持。');
}
const params = {};
if (step.params!= null) {
if (typeof step.params!== 'object' || Array.isArray(step.params)) {
throw new Error('规则第 ' + (index + 1) + ' 步的参数格式无效。');
}
for (const [key, value] of Object.entries(step.params)) {
if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(key)) continue;
if (typeof value === 'string') params[key] = value.slice(0, 2000);
else if (typeof value === 'number' && Number.isFinite(value)) params[key] = value;
else if (typeof value === 'boolean') params[key] = value;
}
}
return { op: step.op, params};
});
return {
version: 1,
name: typeof source.name === 'string'? source.name.slice(0, 80): '',
steps
};
}

return {
WORKFLOW_OPS,
stats,
frequency,
splitLines,
normalizeNewlines,
applyOperation,
findMatches,
replaceAll,
diffText,
parseDelimited,
serializeDelimited,
guardFormulaCell,
jsonSummary,
sanitizeWorkflow,
escapeRegExp
};
})();
