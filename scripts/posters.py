"""Two fixed public destinations only. Never encode session or filter state."""
from PIL import Image,ImageDraw,ImageFont
import qrcode,math,os
from pathlib import Path

def generate(out):
 for name in ['tools','summer']:
  summer=name=='summer'
  navy='#14274A'; teal='#146C62' if summer else '#304FBD'
  paper='#FAFAF6'; body='#354865'; hair='#CCD8DB'
  pic=Image.new('RGB',(1080,1680),paper);d=ImageDraw.Draw(pic)
  def label(x,y,t,size,color=navy,bold=False):
   path=os.getenv('TL_FONT','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc')
   if bold and Path(path.replace('Regular','Bold')).is_file():path=path.replace('Regular','Bold')
   face=ImageFont.truetype(path,size,index=int(os.getenv('TL_FONT_INDEX','2')))
   assert x+face.getlength(t)<1060,t
   d.text((x,y),t,font=face,fill=color,anchor='lt')
  label(78,80,'TIANLIAO.ME',30,teal,True)
  label(730 if summer else 750,80,'SUMMER  /  2027' if summer else 'EVERYDAY  KIT',28,teal)
  d.line((80,151,1000,151),hair,2)
  label(72,212,'暑期活动指南' if summer else '日常工具箱',104,navy,True)
  label(80,361,'从一座城市开始，安排一个暑假。' if summer else '把几件常做的小事，放在一处。',42,teal)
  if summer:
   d.ellipse((750,461,884,595),'#EDAA69')
   for i,c in enumerate(['#D3E8DE','#95CBB8','#509F8D','#247262']):
    coords=[(x,round(568+47*i-47*math.cos(x/116+1.8*i)-18*math.sin(x/54-.6*i)-12*math.cos(x/42)))for x in range(-4,1088,3)]
    d.polygon(coords+[(1080,755),(0,755)],c)
   d.rectangle((0,689,1080,756),'#BFDFD8')
   d.polygon([(327,676),(405,542),(405,674)],'#FFFEF7')
   d.polygon([(415,586),(415,673),(469,671)],'#F1C783')
   d.polygon([(309,687),(483,684),(451,707),(335,707)],navy)
   for x,y,w in [(210,721,90),(430,734,140),(846,716,120),(740,731,55)]:d.line((x,y,x+w,y),'#FCFEFA',4)
  else:
   for j in range(3):
    x=78+317*j;y=474
    d.rounded_rectangle((x,y,x+284,y+239),radius=26,fill=['#E5EAFB','#D9EFE9','#F7E9D6'][j])
    cx=x+142;cy=y+120
    c=[teal,'#176659',navy][j]
    if j==0:
     d.rounded_rectangle((cx-72,cy-51,cx+39,cy+79),12,outline=c,width=6)
     d.rounded_rectangle((cx-43,cy-80,cx+71,cy+48),12,'white',outline=c,width=6)
     for dy,w in [(-41,58),(-16,58),(9,33)]:d.line((cx-17,cy+dy,cx-17+w,cy+dy),c,6)
    if j==1:
     d.rounded_rectangle((cx-87,cy-66,cx+87,cy+66),15,'#FBFEF8',outline=c,width=6)
     d.ellipse((cx+21,cy-40,cx+46,cy-15),'#DB9347')
     d.line([(cx-82,cy+42),(cx-33,cy-8),(cx+8,cy+36),(cx+40,cy+5),(cx+83,cy+44)],c,7)
    if j==2:
     d.ellipse((cx-76,cy-76,cx+76,cy+76),'#FFFEF7',outline=c,width=7)
     d.line([(cx,cy-48),(cx,cy),(cx+43,cy+26)],c,8)
     d.ellipse((cx-10,cy-10,cx+10,cy+10),'#CA722D')
  entries=[('按城市和日期筛选','区分已公布的活动与往届参考'),('在地图和日历之间切换','先看地点，再找合适的时间'),('对比活动，收藏备选','分享筛选链接，报名请查官方通知')] if summer else [('处理 PDF 和照片','合并文件、排版证件照、压缩图片'),('查两地时间与天气','安排跨时区通话，查看参考汇率'),('整理文字和换算日期','繁简转换、清理空行、公历与农历换算')]
  for i,(title,line) in enumerate(entries):
   y=815+147*i
   label(80,y+4,'0'+str(i+1),32,teal,True);label(187,y,title,43,navy,True)
   label(187,y+67,line,33,body);d.line((80,y+122,1000,y+122),hair,2)
  url='https://tianliao.me/'+name+'/'
  qr=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q,box_size=8,border=4)
  qr.add_data(url);qr.make(fit=True);im=qr.make_image(fill_color='#0B203B',back_color='white').convert('RGB')
  assert im.width<340
  d.rectangle((0,1288,1080,1680),navy)
  pic.paste(im,(1004-im.width,1484-im.height//2))
  label(80,1380,'长按识别二维码',54,'#FFFFFF',True)
  label(80,1477,'打开活动指南' if summer else '打开工具箱',36,'#E6EDF9')
  label(80,1565,url[8:],31,'#BBD2E8')
  pic.quantize(colors=196,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(out/name/'poster.png',optimize=True)

