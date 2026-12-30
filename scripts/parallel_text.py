"""Page-local English readings. Never substitute a translation for a changed source passage."""
import json
from functools import lru_cache
from pathlib import Path

from bs4 import Comment


@lru_cache(maxsize=1)
def translations():
    source = Path(__file__).resolve().parents[1] / 'design' / 'reading-en.json'
    return json.loads(source.read_text(encoding='utf-8'))


def normalize_sections(doc):
    """Repair an imported heading which split a sentence. Preserve the second section anchor."""
    if doc.body.get('data-record') != 'D08':
        return
    header = doc.select_one('main.read > h2:nth-of-type(2)')
    if not header or header.get_text(strip=True) != '次均返回':
        return
    check = header.find_previous_sibling()
    result = header.find_next_sibling()
    if not check or not result:
        return
    overview = check.find_previous_sibling()
    # Match the complete imported fragment, never an author's later edit.
    if (header.find(True) or not overview
            or any(p.name != 'p' or p.find(True) for p in (overview, check, result))):
        return
    if (overview.get_text(), check.get_text(), result.get_text()) != (
        '22 条真实队列记录，22 次子进程异常退出22 次未提交 WAL 写入后强制退出，重连时队列表摘要均与原始快照一致。',
        '每次重连检查 run 表排序后的 SHA256 与 SQLite 完整性。22',
        'ok，未观察到部分状态写入。每次在同机使用同一快照，数据不是独立失效率样本。'
    ):
        return
    overview.string = '22 条真实队列记录，22 次子进程异常退出。在未提交的 WAL 写入后强制退出，重连时队列表摘要均与原始快照一致。'
    check.string = check.get_text()[:-2]
    header.string = '重连检查'
    result.string = '22 次均返回 ' + result.get_text()


def add(doc, record):
    """Only the reviewed passages on this page travel to the browser. No translation service."""
    main = doc.select_one('main.read')
    if not main:
        return
    # The Chinese inquiry is meant to be used verbatim. Its English counterpart already follows it.
    if doc.body.get('data-record') and any(h.get_text(strip=True) == 'English inquiry' for h in main.select('h2')):
        for heading in main.select('h2'):
            if heading.get_text(strip=True) in ('中文咨询', 'English inquiry'):
                sample = heading.find_next_sibling('p')
                if sample:
                    sample['lang'] = 'en' if heading.get_text(strip=True) == 'English inquiry' else 'zh-CN'
                    sample['data-source-text'] = ''
    glossary = translations()
    parallel = 0
    for node in list(main.find_all(string=True)):
        if isinstance(node, Comment) or node.parent.name not in ('h2', 'p', 'aside', 'a'):
            continue
        source = str(node)
        match = ' '.join(source.split())
        if match not in glossary:
            continue
        # Match text nodes, preserving links, DOI access, pending-source labels and exact whitespace.
        pair = doc.new_tag('span', attrs={'class':'tl-passage', 'data-source-text':''})
        for lang, text in (('zh-CN', source.strip()), ('en', glossary[match])):
            passage = doc.new_tag('span', lang=lang)
            passage.string = text
            pair.append(passage)
        start = source[:len(source)-len(source.lstrip())]
        end = source[len(source.rstrip()):]
        node.replace_with(start, pair, end)
        parallel += 1
    if not parallel:
        return
    summary = main.select_one('.tl-summary')
    if summary and summary.span and summary.span.get_text(strip=True) in (
        'Some notes and source material are in Chinese.', 'Full source text follows in Chinese.'
    ):
        summary.span.decompose()
    if summary:
        # English now has the full reviewed text. Remove the obsolete language
        # notice only here, without rewriting the original catalog description.
        notice = ' Research brief in Chinese.'
        for text in summary.find_all(string=True, recursive=False):
            if text.rstrip().endswith(notice):
                text.replace_with(text.rstrip().removesuffix(notice))
        # Charts were inserted immediately after the lead, ahead of the summary.
        # Put the summary and switch in the same place as other bilingual notes.
        outline = main.select_one(':scope > .tl-outline')
        chart = main.select_one(':scope > #evidence')
        if (outline and chart and summary.find_previous_sibling() is chart
                and chart.find_previous_sibling() is outline):
            outline.insert_before(summary.extract())
    # In several imports the English title already appears as the lead and the entire abstract.
    # Only hide an exact repetition in English. Leave the original metadata and Chinese view alone.
    if record:
        title = record['title_en'].strip().casefold()
        lead = main.select_one('p.lede')
        for block in (lead, summary):
            if not block:
                continue
            text = block.get_text(strip=True)
            if text == record['description_zh']:
                text = record['description_en']
            if text.strip().casefold() == title or (text.startswith(('Reading guide · ', 'Methods and scope · ',
                    'Open research question · ')) and text.partition(' · ')[2].casefold() == title):
                block['class'].append('tl-repeated-title')
    # A native control works without downloading another script or storing reading preferences.
    switch = doc.new_tag('label', attrs={'class':'tl-parallel', 'lang':'en', 'data-source-text':''})
    switch.append(doc.new_tag('input', type='checkbox', autocomplete='off'))
    switch.append('Show Chinese alongside English')
    (summary or main.select_one('.lede') or main.h1).insert_after(switch)
