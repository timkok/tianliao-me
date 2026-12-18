"""Static, readable archive with metadata for client-side exploration."""
import json
import re
from datetime import date
from html import escape
from itertools import groupby
from pathlib import Path


def render(entries):
    english = {zh: en for en, zh in json.loads(Path('design/translations.json').read_text())}
    ids = set()
    parts = ['<div id="updates"><header class="tl-notes-intro"><h1>更新记录</h1>'
             '<p>按纽约日期记录网站的内容与功能变化。</p></header>']
    if entries != sorted(entries, key=lambda row: row[0]):
        raise ValueError('Append updates in chronological order')
    for day, group in groupby(reversed(entries), key=lambda row: row[0]):
        if date.fromisoformat(day).isoformat() != day:
            raise ValueError(day)
        parts.append(f'<section class="tl-release"><h2><time datetime="{day}">{day}</time></h2><ul>')
        for _, text, slug, kind, module, zh, en in group:
            if slug in ids or not re.fullmatch('[a-z0-9-]+', slug):
                raise ValueError(slug)
            ids.add(slug)
            fields = dict(kind=kind, module=module, zh=zh, en=en,
                          original=text, translation=english[text])
            attrs = ' '.join(f'data-{k}="{escape(v)}"' for k, v in fields.items())
            parts.append(f'<li><span id="update-{slug}" {attrs}>{escape(text)}</span></li>')
        parts.append('</ul></section>')
    return ''.join(parts) + '</div>'
