"""Public channels. Render only configured public channels."""
from html import escape as h
from pathlib import Path
import json,re
settings=json.loads(Path('contact.json').read_text())
def channels(en,compact=False,config=None):
 c=settings if config is None else config
 link=c.get('linkedin')
 address=c.get('email')
 social=mail=''
 if link:
  if not re.fullmatch(r'https://(?:www\.)?linkedin\.com/in/[-%a-zA-Z0-9_.]+/?',link):raise ValueError('Expected a LinkedIn profile URL')
  social=f'<a href="{h(link)}" rel="noopener noreferrer me">LinkedIn</a>'
 if address:
  if not re.fullmatch(r'[a-zA-Z0-9_+.%-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}',address):raise ValueError('Check the public email address')
  parts='.'.join(str(ord(ch)^37) for ch in reversed(address))
  mail=f'<button type="button" data-reveal="{parts}">'+('Show email' if en else '显示邮箱')+'</button>'
 if not (social or mail):return ''
 return '<div class="tl-channels">'+social+mail+'</div>'
def section():
 content=channels(True)
 if not content:return ''
 return '<section class="ed-story" id="contact"><h2>Contact <span lang="zh-CN">联系</span></h2><div>'+content+'</div></section>'
def footer(en):
 content=channels(en,True)
 if not content:return ''
 return '<div class="tl-contact"><a href="/about/#contact">'+('Contact' if en else '联系')+'</a>'+content+'</div>'
