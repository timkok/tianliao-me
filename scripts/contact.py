"""Public channels. Empty fields deliberately produce labelled, non-actionable text."""
from html import escape as h
from pathlib import Path
import json,re
settings=json.loads(Path('contact.json').read_text())
def channels(en,compact=False,config=None):
 c=settings if config is None else config
 link=c.get('linkedin')
 address=c.get('email')
 if link:
  if not re.fullmatch(r'https://(?:www\.)?linkedin\.com/in/[-%a-zA-Z0-9_.]+/?',link):raise ValueError('Expected a LinkedIn profile URL')
  social=f'<a href="{h(link)}" rel="noopener noreferrer me">LinkedIn</a>'
 else:social='<span>LinkedIn <small>'+('Pending' if en else '待提供')+'</small></span>'
 label='Email' if en else '邮箱'
 if address:
  if not re.fullmatch(r'[a-zA-Z0-9_+.%-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}',address):raise ValueError('Check the public email address')
  parts='.'.join(str(ord(ch)^37) for ch in reversed(address))
  mail=f'<button type="button" data-reveal="{parts}">'+('Show email' if en else '显示邮箱')+'</button>'
 else:mail=f'<span>{label} <small>'+('Pending' if en else '待提供')+'</small></span>'
 return '<div class="tl-channels">'+social+mail+'</div>'
def section():
 return '<section class="ed-story" id="contact"><h2>Contact <span lang="zh-CN">联系</span></h2><div>'+channels(True)+'</div></section>'
def footer(en):
 return '<div class="tl-contact"><a href="/about/#contact">'+('Contact' if en else '联系')+'</a>'+channels(en,True)+'</div>'
