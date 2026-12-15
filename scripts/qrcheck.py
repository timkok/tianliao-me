from storage import file_key
"""Check rendered share codes against page addresses, including readers."""
from pathlib import Path
from PIL import Image
import zxingcpp,json,sys,os
os.chdir(Path(__file__).resolve().parents[1])
root=Path('rendered')
rows=json.loads((root/'collection.json').read_text())
base=rows[0]['share'].split('/read/')[0]
from urllib.parse import urlsplit
base='https://'+urlsplit(base).netloc
urls={r['id']:r['share'] for r in rows}
urls.update({'page-'+r['id']:base+r['url'] for r in rows if r['url'].startswith('/') and r['reader']!=r['url']})
urls.update({k:base+p for k,p in [('front','/'),('professional','/work/'),('family','/family/'),('biography','/about/')]})
import edition
urls.update({'section-'+edition.tag(p):base+p for p in edition.page_info()})
def verify(f,expected):
 with Image.open(f) as im:
  val=zxingcpp.read_barcode(im,formats=zxingcpp.BarcodeFormat.QRCode)
  assert val and val.text==expected,(str(f),expected,val.text if val else 'unreadable')
for stem,url in urls.items():verify(root/'v2/og'/(file_key(stem)+'.png'),url)
for name in ['summer','tools']:verify(root/name/'share.png',base+'/'+name+'/')
codes=list(root.rglob('qr.png'))
for f in codes:verify(f,base+'/'+str(f.relative_to(root))[:-6])
assert len(codes)==len(list(root.rglob('index.html')))-2
print(len(codes),'page codes decoded')
print(len(urls),'share images and 2 standalone QR codes verified')

for name in ['summer','tools']:
 file=root/name/'poster.png'
 verify(file,base+'/'+name+'/')
 with Image.open(file) as image:
  assert image.width==1080 and image.height>image.width
  assert not image.getexif()
print('Both 1080px posters decoded to the unfiltered destination')
