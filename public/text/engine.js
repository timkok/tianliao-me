'use strict';
/* Local text operations. No network, no eval, no storage. */
(function (root) {
  const LIMITS = {
    warnBytes: 512 * 1024,
    maxBytes: 2 * 1024 * 1024,
    maxChars: 1500000,
    diffCells: 2000000,
    wordCells: 20000,
    regexPattern: 400,
    presetFile: 256 * 1024,
    presetField: 2000,
    historySteps: 40,
    historyChars: 2000000
  };

  const trim = s => s.split('\n').map(line => line.trim()).join('\n');
  const empty = s => s.replace(/^[ \t\u3000]+$/gm, '').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
  const clean = s => empty(trim(s));
  const sentenceEnd = /[。！？；：…．.!?;:"'\p{Pe}\p{Pf}]$/u;
  const listStart = /^(?:[-–—•‣◦●○▪■◆◇·*+※✓✔☐☑①-⑳]|(?:[0-9０-９一二三四五六七八九十百千零〇两]+|[a-zA-Z])[、)）.．]|[(（][0-9０-９一二三四五六七八九十百千零〇两a-zA-Z]+[)）])/u;
  function join(s) {
    return clean(s).split('\n').map((line, i, lines) => {
      if (!i) return line;
      const previous = lines[i - 1];
      if (!previous || !line || sentenceEnd.test(previous) || listStart.test(line)) return '\n' + line;
      const space = /[a-zA-Z0-9,%]$/.test(previous) && /^[a-zA-Z0-9(\[]/.test(line);
      return space ? ' ' + line : line;
    }).join('');
  }
  const marks = {'。': '.', '、': ',', '“': '"', '”': '"', '‘': "'", '’': "'", '【': '[', '】': ']', '《': '<', '》': '>'};
  const half = s => s.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, ' ').replace(/[。、“”‘’【】《》]/g, c => marks[c]);
  const full = s => s.replace(/[!-~]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).replace(/ /g, '\u3000');

  function splitLines(s) {
    if (s === '') return [];
    return s.split(/\r\n|\r|\n/);
  }
  function codePoints(s) {
    let n = 0;
    for (const _ of s) n++;
    return n;
  }
  function isHan(ch) { return /\p{Script=Han}/u.test(ch); }
  function isCjkPunct(ch) {
    const c = ch.codePointAt(0);
    if (c >= 0x3000 && c <= 0x303F) return true;
    if (c >= 0xFF01 && c <= 0xFF0F) return true;
    if (c >= 0xFF1A && c <= 0xFF20) return true;
    if (c >= 0xFF3B && c <= 0xFF40) return true;
    if (c >= 0xFF5B && c <= 0xFF65) return true;
    if (c >= 0x2018 && c <= 0x201F) return true;
    return false;
  }
  function isChineseChar(ch) { return isHan(ch) || isCjkPunct(ch); }
  function isSpace(ch) { return /\p{White_Space}/u.test(ch); }
  function topEntries(map, limit) {
    return [...map.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, limit);
  }
  function legacyCounts(s) {
    const han = (s.match(/\p{Script=Han}/gu) || []).length;
    const words = (s.match(/[a-z]+(?:['’\-][a-z]+)*/gi) || []).length;
    return {han, words, chars: codePoints(s)};
  }
  function statistics(s) {
    const legacy = legacyCounts(s);
    let chinese = 0, letters = 0, chars = 0, nospace = 0;
    const hanFreq = new Map();
    for (const ch of s) {
      chars++;
      if (!isSpace(ch)) nospace++;
      if (isHan(ch)) hanFreq.set(ch, (hanFreq.get(ch) || 0) + 1);
      if (isChineseChar(ch)) chinese++;
      else if (/[A-Za-z]/.test(ch)) letters++;
    }
    const enFreq = new Map();
    for (const m of s.matchAll(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g)) {
      const k = m[0].toLowerCase();
      enFreq.set(k, (enFreq.get(k) || 0) + 1);
    }
    const runs = new Map();
    for (const m of s.matchAll(/\p{Script=Han}{2,30}/gu)) runs.set(m[0], (runs.get(m[0]) || 0) + 1);
    const lines = splitLines(s);
    let paragraphs = 0, open = false;
    for (const line of lines) {
      if (line.trim() === '') open = false;
      else if (!open) { paragraphs++; open = true; }
    }
    const minutes = legacy.chars ? legacy.han / 400 + legacy.words / 220 : 0;
    return {
      han: legacy.han,
      chinese,
      letters,
      words: legacy.words,
      paragraphs,
      lines: lines.length,
      chars,
      charsNoSpace: nospace,
      bytes: new TextEncoder().encode(s).length,
      minutes,
      reading: readingLabel(minutes, legacy.chars),
      englishTop: topEntries(enFreq, 12),
      hanziTop: topEntries(hanFreq, 12),
      runTop: topEntries(runs, 12)
    };
  }
  function readingLabel(minutes, chars) {
    if (!chars) return '0 分钟';
    if (minutes < 1) return '不到 1 分钟';
    return '约 ' + Math.max(1, Math.round(minutes)) + ' 分钟';
  }

  function collapseSpaces(s) { return s.replace(/[ \t\u3000]{2,}/g, ' '); }
  function removeEmptyLines(s) { return splitLines(s).filter(line => line.trim() !== '').join('\n'); }
  function mergeBreaks(s) {
    let out = '';
    for (const raw of splitLines(s)) {
      const line = raw.trim();
      if (!line) continue;
      if (!out) { out = line; continue; }
      const space = /[A-Za-z0-9]$/.test(out) && /^[A-Za-z0-9]/.test(line);
      out += (space ? ' ' : '') + line;
    }
    return out;
  }
  function trimEdges(s) { return s.trim(); }
  function dedupeLines(s) {
    const seen = new Set(), out = [];
    for (const line of splitLines(s)) {
      if (seen.has(line)) continue;
      seen.add(line);
      out.push(line);
    }
    return out.join('\n');
  }
  const punctEnMap = {'，': ',', '。': '.', '！': '!', '？': '?', '；': ';', '：': ':', '、': ',', '（': '(', '）': ')', '【': '[', '】': ']', '《': '<', '》': '>', '「': '"', '」': '"', '『': "'", '』': "'", '“': '"', '”': '"', '‘': "'", '’': "'", '—': '-', '～': '~', '…': '...', '·': '.'};
  function punctuationToEn(s) {
    let out = '';
    for (const ch of s) out += Object.hasOwn(punctEnMap, ch) ? punctEnMap[ch] : ch;
    return out;
  }
  const punctZhMap = {',': '，', '.': '。', '!': '！', '?': '？', ';': '；', ':': '：', '(': '（', ')': '）', '[': '【', ']': '】', '<': '《', '>': '》'};
  function punctuationToZh(s) {
    let out = '', dq = false, sq = false;
    for (const ch of s) {
      if (ch === '"') { out += dq ? '”' : '“'; dq = !dq; }
      else if (ch === "'") { out += sq ? '’' : '‘'; sq = !sq; }
      else out += punctZhMap[ch] || ch;
    }
    return out;
  }
  const FORMS = ['NFC', 'NFD', 'NFKC', 'NFKD'];
  function normalizeUnicode(s, form) {
    if (!FORMS.includes(form)) return {ok: false, error: '不支持这种 Unicode 规范化形式。'};
    return {ok: true, text: s.normalize(form)};
  }
  function isInvisible(ch) {
    if (ch === '\n' || ch === '\r' || ch === '\t') return false;
    if (/\p{Cf}/u.test(ch) || /\p{Cc}/u.test(ch)) return true;
    const cp = ch.codePointAt(0);
    return (cp >= 0xFE00 && cp <= 0xFE0F) || (cp >= 0xE0100 && cp <= 0xE01EF);
  }
  function stripInvisible(s) {
    let out = '';
    for (const ch of s) if (!isInvisible(ch)) out += ch;
    return out;
  }
  function filterChars(s, chars, mode, keepBreaks) {
    const set = new Set(chars || '');
    let out = '';
    for (const ch of s) {
      if (keepBreaks && (ch === '\n' || ch === '\r')) { out += ch; continue; }
      const has = set.has(ch);
      if (mode === 'keep' ? has : !has) out += ch;
    }
    return out;
  }

  function capWord(w) { return w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w; }
  function caseTokens(line) {
    const expanded = line.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    return [...expanded.matchAll(/\p{Script=Han}+|[A-Za-z0-9]+/gu)].map(m => m[0]);
  }
  function reshapeLine(line, mode) {
    const tokens = caseTokens(line);
    const latin = tokens.filter(t => /[A-Za-z0-9]/.test(t));
    if (!latin.length) return line;
    if (mode === 'camel') {
      let seen = false;
      return tokens.map(t => {
        if (!/[A-Za-z0-9]/.test(t)) return t;
        const next = seen ? capWord(t) : t.toLowerCase();
        seen = true;
        return next;
      }).join('');
    }
    const sep = mode === 'snake' ? '_' : '-';
    return tokens.map(t => /[A-Za-z0-9]/.test(t) ? t.toLowerCase() : t).join(sep);
  }
  function convertCase(s, mode) {
    if (mode === 'upper') return s.toUpperCase();
    if (mode === 'lower') return s.toLowerCase();
    if (mode === 'title') return s.replace(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g, capWord);
    if (mode === 'sentence') {
      let cap = true, out = '';
      for (const ch of s) {
        if (/[A-Za-z]/.test(ch)) { out += cap ? ch.toUpperCase() : ch.toLowerCase(); cap = false; }
        else { out += ch; if (/[.!?。！？]/.test(ch)) cap = true; }
      }
      return out;
    }
    if (mode === 'camel' || mode === 'snake' || mode === 'kebab') {
      return splitLines(s).map(line => reshapeLine(line, mode)).join('\n');
    }
    return s;
  }
  function numericKey(line) {
    const m = line.match(/-?\d+(?:\.\d+)?/);
    return m ? Number(m[0]) : null;
  }
  function sortLines(s, numeric, desc) {
    const ended = /(?:\r\n|\r|\n)$/.test(s);
    const body = splitLines(s);
    if (ended && body.length && body[body.length - 1] === '') body.pop();
    const rows = body.map((line, i) => ({line, i}));
    rows.sort((a, b) => {
      if (numeric) {
        const na = numericKey(a.line), nb = numericKey(b.line);
        if (na == null && nb == null) return a.i - b.i;
        if (na == null) return 1;
        if (nb == null) return -1;
        if (na !== nb) return desc ? nb - na : na - nb;
        return a.i - b.i;
      }
      const c = a.line.localeCompare(b.line, 'zh-CN', {numeric: true, sensitivity: 'variant'});
      return c ? (desc ? -c : c) : a.i - b.i;
    });
    let out = rows.map(x => x.line).join('\n');
    if (ended) out += '\n';
    return out;
  }
  function resolveDelim(token) {
    if (token == null) return '';
    if (token === '\\n' || token === 'nl') return '\n';
    if (token === '\\t' || token === 'tab') return '\t';
    return String(token);
  }
  function splitJoin(s, from, to) {
    const left = resolveDelim(from);
    if (!left) return {ok: false, error: '请填写要拆开的分隔符。'};
    return {ok: true, text: s.split(left).join(resolveDelim(to))};
  }
  function transpose(s, delim) {
    const chosen = delim ? resolveDelim(delim) : (s.includes('\t') ? '\t' : s.includes(',') ? ',' : null);
    const lines = splitLines(s);
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    const rows = lines.map(line => chosen ? line.split(chosen) : line.trim().split(/\s+/).filter(Boolean));
    const width = rows.reduce((n, r) => Math.max(n, r.length), 0);
    const outDelim = chosen || '\t';
    const cols = [];
    for (let c = 0; c < width; c++) cols.push(rows.map(r => r[c] ?? '').join(outDelim));
    return cols.join('\n');
  }
  function affixLines(s, prefix, suffix) {
    const pre = prefix || '', post = suffix || '';
    return splitLines(s).map(line => line.trim() ? pre + line + post : line).join('\n');
  }
  function numberLines(s, start) {
    let n = Number.isFinite(start) ? start : 1;
    return splitLines(s).map(line => line.trim() ? (n++) + '. ' + line : line).join('\n');
  }

  function regexRisk(source) {
    if (typeof source !== 'string' || !source) return {ok: false, error: '请输入查找内容。'};
    if (source.length > LIMITS.regexPattern) return {ok: false, error: '正则表达式过长。'};
    const slow = '这个正则可能过慢，已停止执行。请简化表达式。';
    const bad = '正则表达式无效。';
    let i = 0;
    const s = source;
    function parseClass() {
      i++;
      if (s[i] === '^') i++;
      if (s[i] === ']') i++;
      while (i < s.length) {
        if (s[i] === '\\') { if (i + 1 >= s.length) return {ok: false, error: bad}; i += 2; continue; }
        if (s[i] === ']') { i++; return {ok: true, quant: false}; }
        i++;
      }
      return {ok: false, error: bad};
    }
    function parseAtom() {
      if (i >= s.length) return {ok: false, error: bad};
      const c = s[i];
      if (c === '*' || c === '+' || c === '?' || c === '{' || c === ')' || c === '|') return {ok: false, error: bad};
      if (c === '\\') {
        if (i + 1 >= s.length) return {ok: false, error: bad};
        const n = s[i + 1];
        if ((n === 'p' || n === 'P') && s[i + 2] === '{') {
          i += 3;
          while (i < s.length && s[i] !== '}') i++;
          if (s[i] !== '}') return {ok: false, error: bad};
          i++;
          return {ok: true, quant: false};
        }
        i += 2;
        if (/[1-9]/.test(n)) return {ok: true, quant: false, backref: true};
        return {ok: true, quant: false, ch: n === 'd' || n === 'w' || n === 's' ? '*' : null};
      }
      if (c === '[') return parseClass();
      if (c === '.') { i++; return {ok: true, quant: false, ch: '*'}; }
      if (c === '(') return parseGroup();
      i++;
      return {ok: true, quant: false, ch: c};
    }
    function parseQuant(atom) {
      if (!atom.ok || i >= s.length) return atom;
      const c = s[i];
      let counted = false;
      if (c === '*' || c === '+' || c === '?') { counted = c !== '?'; i++; }
      else if (c === '{') {
        const m = /^\{(\d+)(,(\d+)?)?\}/.exec(s.slice(i));
        if (!m) return atom;
        i += m[0].length;
        const min = Number(m[1]);
        const max = m[2] == null ? min : (m[3] == null ? Infinity : Number(m[3]));
        counted = !(Number.isFinite(max) && max <= 1 && min <= 1);
      } else return atom;
      if (s[i] === '?' || s[i] === '+') i++;
      if ((atom.quant || atom.backref) && (counted || c === '?' || c === '*' || c === '+' || c === '{')) return {ok: false, error: slow};
      if (counted && atom.alts && altOverlap(atom.alts)) return {ok: false, error: slow};
      return {ok: true, quant: atom.quant || counted, backref: atom.backref, ch: atom.ch};
    }
    function altOverlap(alts) {
      if (!alts || alts.length < 2) return false;
      const keys = alts.map(a => a && a.ch || '*');
      if (keys.includes('*') || keys.includes(null)) return true;
      return new Set(keys).size !== keys.length;
    }
    function parseGroup() {
      i++;
      if (s[i] === '?') {
        i++;
        const k = s[i];
        if (k === ':') i++;
        else if (k === '=' || k === '!') i++;
        else if (k === '<') {
          i++;
          if (s[i] === '=' || s[i] === '!') i++;
          else {
            while (i < s.length && s[i] !== '>') i++;
            if (s[i] !== '>') return {ok: false, error: bad};
            i++;
          }
        } else return {ok: false, error: bad};
      }
      const inner = parseAlt();
      if (!inner.ok) return inner;
      if (s[i] !== ')') return {ok: false, error: bad};
      i++;
      return {ok: true, quant: inner.quant, backref: inner.backref, alts: inner.alts, ch: inner.ch};
    }
    function parseSeq() {
      let quant = false, backref = false, first = null, ch = null, seen = false;
      while (i < s.length && s[i] !== ')' && s[i] !== '|') {
        const atom = parseQuant(parseAtom());
        if (!atom.ok) return atom;
        if (!seen) { first = atom; ch = atom.ch || null; seen = true; }
        quant = quant || atom.quant;
        backref = backref || atom.backref;
      }
      return {ok: true, quant, backref, ch, first};
    }
    function parseAlt() {
      const alts = [];
      let quant = false, backref = false;
      while (true) {
        const part = parseSeq();
        if (!part.ok) return part;
        quant = quant || part.quant;
        backref = backref || part.backref;
        alts.push({ch: part.ch});
        if (s[i] === '|') { i++; continue; }
        break;
      }
      return {ok: true, quant, backref, alts: alts.length > 1 ? alts : null, ch: alts.length === 1 ? alts[0].ch : '*'};
    }
    const tree = parseAlt();
    if (!tree.ok) return tree;
    if (i !== s.length) return {ok: false, error: bad};
    return {ok: true};
  }
  function compileRegex(pattern, caseSensitive) {
    if (typeof pattern !== 'string' || !pattern) return {ok: false, error: '请输入查找内容。'};
    let flags = caseSensitive ? 'gu' : 'giu';
    let re;
    try { re = new RegExp(pattern, flags); }
    catch {
      try { re = new RegExp(pattern, caseSensitive ? 'g' : 'gi'); }
      catch { return {ok: false, error: '正则表达式无效。'}; }
    }
    const risk = regexRisk(pattern);
    if (!risk.ok) return risk;
    return {ok: true, re};
  }
  function findPlain(text, query, caseSensitive) {
    if (!query) return {ok: false, error: '请输入查找内容。'};
    const ranges = [];
    if (caseSensitive) {
      let i = 0;
      while (ranges.length < 100000) {
        const at = text.indexOf(query, i);
        if (at < 0) break;
        ranges.push([at, at + query.length]);
        i = at + Math.max(query.length, 1);
      }
      return {ok: true, ranges, capped: ranges.length >= 100000};
    }
    const hay = text.toLowerCase();
    const needle = query.toLowerCase();
    if (hay.length !== text.length || needle.length !== query.length) {
      const chars = [...text];
      const q = [...query].map(ch => ch.toLowerCase()).join('');
      const joined = chars.map(ch => ch.toLowerCase()).join('');
      if ([...joined].length !== chars.length) return {ok: false, error: '这个大小写转换会改变字符长度，请改为区分大小写。'};
      let i = 0;
      while (ranges.length < 100000) {
        const at = joined.indexOf(q, i);
        if (at < 0) break;
        ranges.push([at, at + [...q].length]);
        i = at + Math.max([...q].length, 1);
      }
      return {ok: true, ranges, capped: ranges.length >= 100000, folded: true};
    }
    let i = 0;
    while (ranges.length < 100000) {
      const at = hay.indexOf(needle, i);
      if (at < 0) break;
      ranges.push([at, at + needle.length]);
      i = at + Math.max(needle.length, 1);
    }
    return {ok: true, ranges, capped: ranges.length >= 100000};
  }
  function execRegex(re, text) {
    const flags = re.flags.includes('g') ? re.flags : re.flags + 'g';
    const copy = new RegExp(re.source, flags);
    const ranges = [];
    let guard = 0;
    while (guard < 100000) {
      const m = copy.exec(text);
      if (!m) break;
      if (m[0] === '') {
        copy.lastIndex++;
        if (copy.lastIndex > text.length) break;
        continue;
      }
      ranges.push([m.index, m.index + m[0].length]);
      guard++;
    }
    return {ok: true, ranges, capped: guard >= 100000};
  }
  function findMatches(text, query, opts) {
    const options = opts || {};
    if (codePoints(text) > LIMITS.maxChars) return {ok: false, error: '文本过长，已停止查找。'};
    if (options.regex) {
      const compiled = compileRegex(query, !!options.caseSensitive);
      if (!compiled.ok) return compiled;
      return execRegex(compiled.re, text);
    }
    return findPlain(text, query, !!options.caseSensitive);
  }
  function applyRanges(text, ranges, replacement) {
    let out = '', cursor = 0;
    for (const [a, b] of ranges) {
      if (a < cursor) continue;
      out += text.slice(cursor, a) + replacement;
      cursor = b;
    }
    return out + text.slice(cursor);
  }
  function applyReplace(text, query, replacement, opts) {
    const options = opts || {};
    const found = findMatches(text, query, options);
    if (!found.ok) return found;
    const rep = replacement == null ? '' : String(replacement);
    if (!options.regex) return {ok: true, text: applyRanges(text, found.ranges, rep), count: found.ranges.length, capped: found.capped};
    try {
      const compiled = compileRegex(query, !!options.caseSensitive);
      if (!compiled.ok) return compiled;
      const flags = compiled.re.flags.includes('g') ? compiled.re.flags : compiled.re.flags + 'g';
      const re = new RegExp(compiled.re.source, flags);
      return {ok: true, text: text.replace(re, rep), count: found.ranges.length, capped: found.capped};
    } catch {
      return {ok: false, error: '替换失败。请检查替换内容。'};
    }
  }

  function affixBounds(a, b) {
    let s = 0;
    while (s < a.length && s < b.length && a[s] === b[s]) s++;
    let aEnd = a.length, bEnd = b.length;
    while (aEnd > s && bEnd > s && a[aEnd - 1] === b[bEnd - 1]) { aEnd--; bEnd--; }
    return {s, aEnd, bEnd};
  }
  function lcsOps(aNorm, bNorm, aRaw, bRaw) {
    const n = aNorm.length, m = bNorm.length;
    const W = m + 1;
    const dp = new Uint32Array((n + 1) * W);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i * W + j] = aNorm[i] === bNorm[j] ? dp[(i + 1) * W + j + 1] + 1 : Math.max(dp[(i + 1) * W + j], dp[i * W + j + 1]);
      }
    }
    const ops = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (aNorm[i] === bNorm[j]) { ops.push({type: 'same', left: aRaw[i], right: bRaw[j]}); i++; j++; }
      else if (dp[(i + 1) * W + j] >= dp[i * W + j + 1]) { ops.push({type: 'del', left: aRaw[i]}); i++; }
      else { ops.push({type: 'add', right: bRaw[j]}); j++; }
    }
    while (i < n) ops.push({type: 'del', left: aRaw[i++]});
    while (j < m) ops.push({type: 'add', right: bRaw[j++]});
    return ops;
  }
  function lineDiff(aRaw, bRaw, aNorm, bNorm) {
    const box = affixBounds(aNorm, bNorm);
    const midN = aNorm.slice(box.s, box.aEnd);
    const midM = bNorm.slice(box.s, box.bEnd);
    if (midN.length * midM.length > LIMITS.diffCells) return {ok: false, error: '差异区域过长，已停止比较，以免占用过多内存。'};
    const mid = lcsOps(midN, midM, aRaw.slice(box.s, box.aEnd), bRaw.slice(box.s, box.bEnd));
    const head = [];
    for (let i = 0; i < box.s; i++) head.push({type: 'same', left: aRaw[i], right: bRaw[i]});
    const tail = [];
    for (let i = 0; i < aRaw.length - box.aEnd; i++) tail.push({type: 'same', left: aRaw[box.aEnd + i], right: bRaw[box.bEnd + i]});
    return {ok: true, ops: head.concat(mid, tail)};
  }
  function coalesce(ops) {
    const rows = [];
    for (let i = 0; i < ops.length;) {
      if (ops[i].type !== 'del') { rows.push(ops[i]); i++; continue; }
      let j = i;
      while (j < ops.length && ops[j].type === 'del') j++;
      let k = j;
      while (k < ops.length && ops[k].type === 'add') k++;
      const dels = ops.slice(i, j), adds = ops.slice(j, k);
      const n = Math.min(dels.length, adds.length);
      for (let t = 0; t < n; t++) rows.push({type: 'mod', left: dels[t].left, right: adds[t].right});
      for (let t = n; t < dels.length; t++) rows.push(dels[t]);
      for (let t = n; t < adds.length; t++) rows.push(adds[t]);
      i = k;
    }
    return rows;
  }
  function tokensOf(line, grain) {
    if (grain === 'char') return [...line];
    return line.match(/\p{Script=Han}|[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|\s+|[^\s]/gu) || [];
  }
  function innerDiff(left, right, grain) {
    if (grain === 'line') return {leftParts: [{t: left, k: 'chg'}], rightParts: [{t: right, k: 'chg'}]};
    const lt = tokensOf(left, grain), rt = tokensOf(right, grain);
    if (lt.length * rt.length > LIMITS.wordCells) return {leftParts: [{t: left, k: 'chg'}], rightParts: [{t: right, k: 'chg'}]};
    const ops = lcsOps(lt, rt, lt, rt);
    const leftParts = [], rightParts = [];
    for (const op of ops) {
      if (op.type === 'same') { leftParts.push({t: op.left, k: 'same'}); rightParts.push({t: op.right, k: 'same'}); }
      else if (op.type === 'del') leftParts.push({t: op.left, k: 'del'});
      else rightParts.push({t: op.right, k: 'add'});
    }
    return {leftParts, rightParts};
  }
  function diffText(a, b, opts) {
    const options = opts || {};
    const grain = options.granularity === 'char' || options.granularity === 'line' ? options.granularity : 'word';
    const norm = line => {
      let t = line;
      if (options.ignoreWhitespace) t = t.replace(/\s+/g, ' ').trim();
      if (options.ignoreCase) t = t.toLowerCase();
      return t;
    };
    const aRaw = splitLines(a), bRaw = splitLines(b);
    const aligned = lineDiff(aRaw, bRaw, aRaw.map(norm), bRaw.map(norm));
    if (!aligned.ok) return aligned;
    const rows = coalesce(aligned.ops).map(row => {
      if (row.type !== 'mod') return row;
      return Object.assign({type: 'mod', left: row.left, right: row.right}, innerDiff(row.left, row.right, grain));
    });
    const stats = {same: 0, added: 0, deleted: 0, modified: 0};
    for (const row of rows) {
      if (row.type === 'same') stats.same++;
      else if (row.type === 'add') stats.added++;
      else if (row.type === 'del') stats.deleted++;
      else stats.modified++;
    }
    return {ok: true, rows, stats, granularity: grain};
  }

  function jsonError(error) {
    const message = String(error && error.message || '');
    const pos = message.match(/position\s+(\d+)/i);
    if (pos) return 'JSON 无效，位置 ' + pos[1] + '。';
    return 'JSON 无效，无法解析。';
  }
  function formatJson(s) {
    try { return {ok: true, text: JSON.stringify(JSON.parse(s), null, 2)}; }
    catch (error) { return {ok: false, error: jsonError(error)}; }
  }
  function minifyJson(s) {
    try { return {ok: true, text: JSON.stringify(JSON.parse(s))}; }
    catch (error) { return {ok: false, error: jsonError(error)}; }
  }
  function parseDelimited(text, delim) {
    const rows = [];
    let row = [], field = '', q = false;
    const s = String(text).replace(/^\uFEFF/, '');
    for (let i = 0; i < s.length;) {
      const c = s[i];
      if (q) {
        if (c === '"') {
          if (s[i + 1] === '"') { field += '"'; i += 2; continue; }
          q = false; i++; continue;
        }
        field += c; i++; continue;
      }
      if (c === '"') { q = true; i++; continue; }
      if (c === delim) { row.push(field); field = ''; i++; continue; }
      if (c === '\n' || c === '\r') {
        if (c === '\r' && s[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = ''; i++; continue;
      }
      field += c; i++;
    }
    if (q) return {ok: false, error: 'CSV 引号未闭合。'};
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return {ok: true, rows};
  }
  function guardFormula(value) {
    const v = String(value);
    return /^[\t\r ]*[=+\-@]/.test(v) ? "'" + v : v;
  }
  function stringifyDelimited(rows, delim, guard) {
    return rows.map(row => row.map(cell => {
      let v = guard ? guardFormula(cell) : String(cell);
      if (v.includes('"') || v.includes('\n') || v.includes('\r') || v.includes(delim)) return '"' + v.replace(/"/g, '""') + '"';
      return v;
    }).join(delim)).join('\n');
  }
  function usefulRows(rows) {
    if (rows.length && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === '') return rows.slice(0, -1);
    return rows;
  }
  function csvToJson(text, delim) {
    const parsed = parseDelimited(text, delim || ',');
    if (!parsed.ok) return parsed;
    const rows = usefulRows(parsed.rows);
    if (!rows.length) return {ok: true, text: '[]'};
    const headers = rows[0].map((h, i) => h || ('列' + (i + 1)));
    if (new Set(headers).size !== headers.length) return {ok: true, text: JSON.stringify(rows, null, 2)};
    const body = rows.slice(1).map(r => {
      const o = {};
      headers.forEach((h, i) => { o[h] = r[i] ?? ''; });
      return o;
    });
    return {ok: true, text: JSON.stringify(body, null, 2)};
  }
  function cellText(value) {
    if (value == null) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }
  function jsonToCsv(text) {
    let value;
    try { value = JSON.parse(text); }
    catch (error) { return {ok: false, error: jsonError(error)}; }
    let rows;
    if (Array.isArray(value) && value.every(r => Array.isArray(r))) rows = value.map(r => r.map(cellText));
    else if (Array.isArray(value) && value.every(r => r && typeof r === 'object' && !Array.isArray(r))) {
      const keys = [];
      for (const r of value) for (const k of Object.keys(r)) if (!keys.includes(k)) keys.push(k);
      rows = [keys, ...value.map(r => keys.map(k => cellText(r[k])))];
    } else return {ok: false, error: 'JSON 需要是对象数组或二维数组。'};
    return {ok: true, text: stringifyDelimited(rows, ',', true)};
  }
  function convertDelim(text, from, to) {
    const parsed = parseDelimited(text, from);
    if (!parsed.ok) return parsed;
    return {ok: true, text: stringifyDelimited(usefulRows(parsed.rows), to, true)};
  }
  function csvToTsv(text) { return convertDelim(text, ',', '\t'); }
  function tsvToCsv(text) { return convertDelim(text, '\t', ','); }
  function protectCsv(text, delim) {
    const parsed = parseDelimited(text, delim || ',');
    if (!parsed.ok) {
      const d = delim || ',';
      const lines = splitLines(text).map(line => {
        if (!line.includes(d) && /^[\t ]*[=+\-@]/.test(line)) return "'" + line;
        return line;
      });
      return lines.join('\n');
    }
    return stringifyDelimited(usefulRows(parsed.rows), delim || ',', true);
  }
  function urlEncode(s) { return {ok: true, text: encodeURIComponent(s)}; }
  function urlDecode(s) {
    try { return {ok: true, text: decodeURIComponent(s)}; }
    catch { return {ok: false, error: 'URL 编码无效，无法解码。'}; }
  }
  function base64Encode(s) {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return {ok: true, text: btoa(bin)};
  }
  function base64Decode(s) {
    const compact = String(s).replace(/\s+/g, '');
    if (!compact) return {ok: true, text: ''};
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(compact) || compact.length % 4 === 1) return {ok: false, error: 'Base64 无效，无法解码。'};
    try {
      const bin = atob(compact);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return {ok: true, text: new TextDecoder('utf-8', {fatal: true}).decode(bytes)};
    } catch {
      return {ok: false, error: 'Base64 不是有效的 UTF-8 文本。'};
    }
  }
  const HTML_ENCODE = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
  const HTML_NAMED = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00A0', hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', copy: '©'};
  function htmlEncode(s) { return s.replace(/[&<>"']/g, c => HTML_ENCODE[c]); }
  function htmlDecode(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g, (all, body) => {
      if (body[0] !== '#') {
        const key = body.toLowerCase();
        return Object.hasOwn(HTML_NAMED, key) ? HTML_NAMED[key] : all;
      }
      const cp = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!Number.isInteger(cp) || cp < 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return all;
      return String.fromCodePoint(cp);
    });
  }

  function assessFile(bytes, name) {
    const ext = String(name || '').split('.').pop().toLowerCase();
    const known = ['txt', 'csv', 'json', 'tsv', 'text'];
    if (name && name.includes('.') && !known.includes(ext)) return {ok: false, error: '只支持 TXT、CSV、JSON 和 TSV 文件。'};
    if (bytes > LIMITS.maxBytes) return {ok: false, error: '文件超过 2 MB，已取消读取，以免占用过多内存。'};
    if (bytes > LIMITS.warnBytes) return {ok: true, warn: '文件较大，处理时请留意浏览器是否变慢。'};
    return {ok: true};
  }
  function assessText(s) {
    if (codePoints(s) > LIMITS.maxChars) return {ok: false, error: '文本过长，已停止这次处理。'};
    return {ok: true};
  }

  const STEP = {
    trim, empty, join, all: clean, half, full,
    collapse: collapseSpaces, blank: removeEmptyLines, merge: mergeBreaks, edges: trimEdges, dedupe: dedupeLines,
    punctEn: punctuationToEn, punctZh: punctuationToZh,
    nfc: s => s.normalize('NFC'), nfd: s => s.normalize('NFD'), nfkc: s => s.normalize('NFKC'), nfkd: s => s.normalize('NFKD'),
    strip: stripInvisible,
    keep: (s, p) => filterChars(s, p.chars || '', 'keep', p.keepBreaks !== false),
    drop: (s, p) => filterChars(s, p.chars || '', 'drop', false),
    upper: s => convertCase(s, 'upper'), lower: s => convertCase(s, 'lower'), title: s => convertCase(s, 'title'),
    sentence: s => convertCase(s, 'sentence'), camel: s => convertCase(s, 'camel'), snake: s => convertCase(s, 'snake'), kebab: s => convertCase(s, 'kebab'),
    sortAz: s => sortLines(s, false, false), sortZa: s => sortLines(s, false, true),
    sort19: s => sortLines(s, true, false), sort91: s => sortLines(s, true, true),
    splitJoin: (s, p) => {
      const r = splitJoin(s, p.from, p.to);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    transpose: (s, p) => transpose(s, p.delim || ''),
    affix: (s, p) => affixLines(s, p.prefix || '', p.suffix || ''),
    number: (s, p) => numberLines(s, Number(p.start) || 1),
    replace: (s, p) => {
      const r = applyReplace(s, p.find || '', p.replace || '', {regex: !!p.regex, caseSensitive: !!p.caseSensitive});
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    jsonPretty: s => {
      const r = formatJson(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    jsonMin: s => {
      const r = minifyJson(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    csvJson: s => {
      const r = csvToJson(s, ',');
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    jsonCsv: s => {
      const r = jsonToCsv(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    csvTsv: s => {
      const r = csvToTsv(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    tsvCsv: s => {
      const r = tsvToCsv(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    urlEnc: s => urlEncode(s).text,
    urlDec: s => {
      const r = urlDecode(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    b64Enc: s => base64Encode(s).text,
    b64Dec: s => {
      const r = base64Decode(s);
      if (!r.ok) { const e = new Error(r.error); e.studio = r.error; throw e; }
      return r.text;
    },
    htmlEnc: htmlEncode,
    htmlDec: htmlDecode
  };
  function applySteps(text, steps) {
    if (codePoints(text) > LIMITS.maxChars) return {ok: false, error: '文本过长，已停止这次处理。', index: 0};
    let current = text;
    const list = Array.isArray(steps) ? steps : [];
    for (let index = 0; index < list.length; index++) {
      const step = list[index] || {};
      const fn = STEP[step.op];
      if (!fn) return {ok: false, error: '不认识的步骤。', index};
      try { current = fn(current, step); }
      catch (error) { return {ok: false, error: error.studio || '这一步没有完成。', index}; }
    }
    return {ok: true, text: current};
  }
  function moveStep(steps, index, dir) {
    const next = (steps || []).slice();
    const j = index + dir;
    if (index < 0 || j < 0 || index >= next.length || j >= next.length) return next;
    const [item] = next.splice(index, 1);
    next.splice(j, 0, item);
    return next;
  }
  function createHistory() {
    const undo = [], redo = [];
    let current = '';
    function trimUndo() {
      while (undo.length > LIMITS.historySteps) undo.shift();
      let total = undo.reduce((n, item) => n + item.length, 0);
      while (undo.length > 1 && total > LIMITS.historyChars) total -= undo.shift().length;
    }
    return {
      current: () => current,
      reset(v) { current = String(v ?? ''); undo.length = 0; redo.length = 0; },
      change(v) {
        const next = String(v ?? '');
        if (next === current) return false;
        undo.push(current);
        trimUndo();
        current = next;
        redo.length = 0;
        return true;
      },
      undo() { if (!undo.length) return null; redo.push(current); current = undo.pop(); return current; },
      redo() { if (!redo.length) return null; undo.push(current); current = redo.pop(); return current; },
      canUndo: () => undo.length > 0,
      canRedo: () => redo.length > 0
    };
  }
  const PARAM_KEYS = ['find', 'replace', 'from', 'to', 'prefix', 'suffix', 'chars', 'delim', 'form'];
  function cleanStep(step) {
    if (!step || typeof step !== 'object' || typeof step.op !== 'string' || !Object.hasOwn(STEP, step.op)) return null;
    const out = {op: step.op};
    for (const key of PARAM_KEYS) {
      if (typeof step[key] === 'string') out[key] = step[key].slice(0, LIMITS.presetField);
    }
    if (typeof step.regex === 'boolean') out.regex = step.regex;
    if (typeof step.caseSensitive === 'boolean') out.caseSensitive = step.caseSensitive;
    if (typeof step.keepBreaks === 'boolean') out.keepBreaks = step.keepBreaks;
    if (step.start != null && Number.isFinite(Number(step.start))) out.start = Math.max(0, Math.min(100000, Math.trunc(Number(step.start))));
    return out;
  }
  function normalizePresets(input) {
    let data = input;
    if (typeof data === 'string') {
      if (data.length > LIMITS.presetFile) return {ok: false, error: '预设文件过大。'};
      try { data = JSON.parse(data); }
      catch { return {ok: false, error: '预设不是有效的 JSON。'}; }
    }
    const list = Array.isArray(data) ? data : data && Array.isArray(data.presets) ? data.presets : null;
    if (!list) return {ok: false, error: '预设格式无效。'};
    if (list.length > 40) return {ok: false, error: '预设数量过多。'};
    const presets = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const name = String(item.name || '').trim().slice(0, 60);
      const steps = Array.isArray(item.steps) ? item.steps.map(cleanStep).filter(Boolean) : [];
      if (!name || !steps.length || steps.length > 40) continue;
      presets.push({name, steps});
    }
    if (!presets.length) return {ok: false, error: '没有可导入的预设。'};
    return {ok: true, presets};
  }
  function serializePresets(presets, forbidden) {
    const normalized = normalizePresets(presets);
    if (!normalized.ok) return normalized;
    const text = JSON.stringify({version: 1, presets: normalized.presets});
    if (typeof forbidden === 'string' && forbidden.length >= 80 && text.includes(forbidden)) return {ok: false, error: '预设里不能保存整段原文。'};
    return {ok: true, text, presets: normalized.presets};
  }

  root.TextStudio = {
    LIMITS, trim, empty, clean, join, half, full, legacyCounts, statistics, readingLabel, splitLines,
    collapseSpaces, removeEmptyLines, mergeBreaks, trimEdges, dedupeLines, punctuationToEn, punctuationToZh,
    normalizeUnicode, stripInvisible, filterChars, convertCase, sortLines, splitJoin, transpose, affixLines, numberLines,
    regexRisk, findMatches, applyReplace, diffText, formatJson, minifyJson, parseDelimited, stringifyDelimited,
    guardFormula, csvToJson, jsonToCsv, csvToTsv, tsvToCsv, protectCsv, urlEncode, urlDecode, base64Encode, base64Decode,
    htmlEncode, htmlDecode, assessFile, assessText, applySteps, moveStep, createHistory, serializePresets, normalizePresets,
    STEP_OPS: Object.keys(STEP)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
