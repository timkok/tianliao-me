from storage import file_key
from pathlib import Path
from math import exp,sin,cos
def surface(out):
 from brand import icons
 icons(out)
 # The same saddle is traced in both directions, like a family of contour maps.
 svg=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 610 350" fill="none">
 <defs><linearGradient id="mesh" x1="0" x2="1" y1=".1" y2=".4">
 <stop stop-color="#4a83fd" stop-opacity=".06"/><stop offset=".22" stop-color="#688cf3"/><stop offset=".51" stop-color="#244bef"/><stop offset=".68" stop-color="#263ddd"/><stop offset=".9" stop-color="#21a8ad"/><stop offset="1" stop-color="#07b9a6" stop-opacity=".1"/></linearGradient>
 <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r=".94" fill="#859dd1" opacity=".48"/></pattern>
 <radialGradient id="fade"><stop offset=".58" stop-color="white"/><stop offset="1"/></radialGradient>
 <mask id="edge"><ellipse cx="310" cy="171" rx="307" ry="179" fill="url(#fade)"/></mask>
 </defs><rect width="610" height="350" fill="url(#dots)" mask="url(#edge)"/>''']
 def point(x,t):
  X=12+x*512+76*t
  Y=190+89*t-136*exp(-((x-.615+.23*t)/.172)**2-((t-.18)/.67)**2)-53*exp(-((x-.875)/.18)**2-((t-.85)/.45)**2)-34*cos(7*x+1.9*t-.32)+31*sin(9*x-4.3*t)
  return (X,Y)
 # Approximate each decorative contour with a few smooth cubic segments. Short,
 # integer coordinates keep the mesh light without changing the sampled surface.
 def path(f,n):
  def xy(x,y):return f'{round(x)} {round(y)}'
  start=f(0)
  segments=['M'+xy(*start)+'C']
  def control(t,side):
   return xy(*(p+side*(b-a)/(6*n*.0001) for p,a,b in zip(f(t),f(t-.0001),f(t+.0001))))
  for i in range(n):
   segments.extend([control(i/n,1),control((i+1)/n,-1),xy(*f((i+1)/n))])
  return ' '.join(segments)
 svg.append('<g mask="url(#edge)" stroke="url(#mesh)" stroke-width="1.15">')
 for i in range(40):
  t=i/39
  svg.append('<path opacity="%.2f" d="%s"/>'%(.86-t*.41,path(lambda x:point(x,t),10)))
 svg.append('</g><g mask="url(#edge)" stroke="#3c7aca" stroke-width=".6" opacity=".33">')
 for i in range(42):svg.append('<path d="'+path(lambda t:point(i/41,t),5)+'"/>')
 svg.append('</g>')
 for x,t,c in [(.242,.61,'#4167ed'),(.56,.20,'#2947e6'),(.82,.79,'#008e85')]:
  a,b=point(x,t)
  svg.append(f'<path d="M{a} 30V309M{a-58} {b}h116" stroke="{c}" stroke-dasharray="2 4" opacity=".65"/><circle cx="{a}" cy="{b}" r="14" fill="{c}" opacity=".12"/><circle cx="{a}" cy="{b}" r="5.7" fill="{c}" stroke="white" stroke-width="2.5"/>')
 svg.append('</svg>');(out/'v2/surface.svg').write_text(''.join(svg))

def sharepic(out,x):
 from PIL import Image, ImageDraw,ImageFont
 import qrcode,os
 from textwrap import wrap
 from math import sin,cos
 dest=out/'v2/og';dest.mkdir(exist_ok=True)
 dark='#152443';color='#12685a' if x['featured']=='family' else '#304dc2'
 im=Image.new('RGB',(1200,630),'#f6f8fc');draw=ImageDraw.Draw(im)
 def face(sz):return ImageFont.truetype(os.getenv('TL_FONT','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),sz,index=int(os.getenv('TL_FONT_INDEX','2')))
 logo=Image.open(out/'v3/brand/share-mark.png').convert('RGBA')
 logo.thumbnail((132,70),Image.Resampling.LANCZOS)
 im.paste(logo,(64,35),logo)
 draw.text((228,41),'Tian Liao   /   '+x['topic'],font=face(31),fill=color)
 txt=x['title_en'] if x['language']=='en' else x['title_zh']
 size=56
 while size>=28:
  font=face(size);lines=['']
  import re
  for part in re.findall(r'[A-Za-z0-9./-]+|.',txt):
   if font.getlength(lines[-1]+part)>704:lines.append('')
   lines[-1]+=part.lstrip() if not lines[-1] else part
  if len(lines)<=4 and all(font.getlength(x)<=704 for x in lines):break
  size-=2
 for n,s in enumerate(lines[:4]):draw.text((72,135+75*n),s,font=font,fill=dark)
 draw.text((72,478),x['status']+'    ·    tianliao.me',font=face(30),fill=color)
 for i in range(28):
  draw.line([(v,590+i*2+int((15+i*.9)*sin(v/112+i/21))) for v in range(1200)],fill=color,width=1)
 code=qrcode.QRCode(box_size=7,border=4);code.add_data(x['share']);code.make(fit=True)
 qr=code.make_image(fill_color=dark,back_color='white').convert('RGB')
 im.paste(qr,(1122-qr.width,300-qr.height//2));im.quantize(colors=128,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(dest/(file_key(x['id'])+'.png'),optimize=True)
