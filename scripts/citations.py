"""Render citations only on the canonical note, outside the measured text."""
from html import escape as esc
from urllib.parse import urlparse
from pathlib import Path
import json,re

def records(rows):
 refs=json.loads(Path('citations.json').read_text())
 assert set(refs)=={r['id'] for r in rows if r['status']=='Research Note' or r['access']=='阶段简报'}
 for k,v in refs.items():
  assert v['sources'] and len({s['url'] for s in v['sources']})==len(v['sources']),k
  for r in v['sources']:
   url=urlparse(r['url'])
   assert url.scheme=='https' and url.hostname and not url.username and not url.password
   assert all(r[s].strip() for s in ['title','publication','year','author','scope'])
   assert not r['doi'] or re.fullmatch(r'10\.\d{4,9}/[^\s<>"]+',r['doi'])
 return refs

def add(s,rec,entry,fragment,en):
 def link(url,label,cl=''):
  return f'<a class="{cl}" href="{esc(url)}" rel="noopener noreferrer">{esc(label)}</a>'
 def item(r):
  doi=r['doi']
  title=link(r['url'],r['title'],'tl-ref-title')
  if doi and r['url']=='https://doi.org/'+doi:
   identifier=' · DOI '+esc(doi)
  else:
   identifier=(' · '+link('https://doi.org/'+doi,'DOI '+doi)) if doi else ''
  return (f'<li>{title}<p>{esc(r["author"])} ({esc(r["year"])}) · {esc(r["publication"])}{identifier}</p>'
          f'<p class="tl-scope">{esc(r["scope"])}</p></li>')
 heading='Sources · <span lang="zh-CN">来源</span>' if en else '来源'
 gap=entry['gap']
 intro=''
 if rec['id'] in ('review','denominators'):
  intro='<p>The numbers in the worked example are illustrative. These sources describe the methods.</p>'
 if rec['access']=='方法笔记':
  intro='<p>以下材料供核对定义和方法，文中示例数据为虚构。</p>'
 pending=f'<p class="tl-gap"><strong>出处待补</strong>　{esc(gap)}</p>' if gap else ''
 block=fragment(f'<section class="tl-sources" aria-labelledby="tl-ref"><h2 id="tl-ref">{heading}</h2>{intro}<ol>'+''.join(item(r) for r in entry['sources'])+f'</ol>{pending}</section>')
 # Keep editorial navigation, sharing and history outside the article.
 tail=next((n for n in s.main.find_all('h2',recursive=False) if n.get_text(strip=True)=='相关内容'),None)
 if not tail:tail=s.select_one('main > .dates,main > .ed-history, main > .v-also,main > #share')
 assert tail and not s.select_one('#tl-ref'),rec['id']
 tail.insert_before(block)

