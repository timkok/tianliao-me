"""Verify named public QA captures. Optionally provide a compact downloadable review copy in the run log."""
from pathlib import Path
import base64,hashlib,io,json,os,sys,zipfile
from urllib.parse import urlsplit
phase=sys.argv[1]
assert phase in ['preview','baseline','screens']
root=Path(os.environ['TL_QA'])
buf=io.BytesIO()
with zipfile.ZipFile(buf,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=8) as archive:
 def add(p):
  data=p.read_bytes()
  print('FILECHECK',phase,p.name,len(data),hashlib.sha256(data).hexdigest())
  archive.writestr(p.name,data)
 if phase=='screens':
  from PIL import Image
  for p in (root/'screenshots').glob('*.png'):
   with Image.open(p) as img:img.verify()
  for name in ['home','work','research','about','southbound']:
   for width in [320,375,390,430,768,1024,1440,1920]:
    p=root/'core'/(name+'-'+str(width)+'.jpg')
    with Image.open(p) as img:
     assert img.size==(width,844 if width<=430 else 1000)
     img.verify()
    add(p)
  for width in (390,1440):
   p=root/'core'/f'home-{width}-zh.jpg'
   with Image.open(p) as img:
    assert img.size==(width,844 if width==390 else 1000)
    img.verify()
   add(p)
 else:
  for name in ['home','work','research','about']:
   for i in range(1,4):
    p=root/'lighthouse'/phase/(name+'-'+str(i)+'.json')
    a=json.loads(p.read_text())
    u=urlsplit(a['requestedUrl'])
    assert u.netloc==('127.0.0.1:5173' if phase=='preview' else 'tianliao.me')
    assert not u.query and u.path==('/' if name=='home' else '/'+name+'/')
    assert not a.get('runtimeError') and len(a['categories'])==4
    add(p)
  add(root/'lighthouse'/phase/'summary.json')
if os.environ.get('TL_REVIEW_COPY')=='true':
 # Only the fixed allowlist above. No environment, repository, traces, forms or session data.
 data=buf.getvalue()
 print('PACKCHECK',phase,len(data),hashlib.sha256(data).hexdigest())
 s=base64.b64encode(data).decode('ascii')
 for start in range(0,len(s),6000):print('PACK',phase,start,s[start:start+6000])
