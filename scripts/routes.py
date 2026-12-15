from storage import file_key
"""Keep reader IDs stable for bookmarks while publishing descriptive canonical URLs."""
from pathlib import Path
import re

def rewrite(text,aliases):
 return re.sub(r'/read/([a-zA-Z0-9_-]+)/',lambda m:aliases.get(m[1],m[0]),text)

def prepare(out,rows):
 aliases={}; ids={r['id'] for r in rows}
 for r in rows:
  i=r['id']; directory=out/'read'/file_key(i)
  if not directory.exists():continue
  slug=r['slug']
  assert re.fullmatch('[a-z0-9]+(-[a-z0-9]+)*',slug) and slug not in ids and not (out/'read'/slug).exists(),slug
  aliases[i]='/read/'+slug+'/'
  directory.rename(out/'read'/slug)
 for r in rows:
  r['url']=rewrite(r['url'],aliases)
  if r['id']=='D22':r['brief']=edit(r['brief'])
 for f in out.rglob('index.html'):
  raw=f.read_text()
  if '/read/' in raw:
   text=rewrite(raw,aliases)
   if f.parent.name==aliases['D22'].split('/')[2]:text=edit(text)
   f.write_text(text.replace(' · R01–R06',''))
 return aliases

def reader_copy(text):
 # Keep original keys for search/favourites, never as reader-facing headings.
 text=re.sub(r'(?m)^D\d{2}\s*/[^\n]*','',text)
 return re.sub(r'(?<![A-Za-z0-9])(?:D|[ma]?P|H|R)\d{2}(?![A-Za-z0-9])[ \t]*(?:·[ \t]*)?', '', text).strip()

def edit(s):
 return s.replace('没有找到 D01','没有找到《集团归属与市场集中度》').replace('仅针对 D01','仅针对这篇笔记').replace('D10 沿用','《AI时代的教育投资回报率》沿用')
