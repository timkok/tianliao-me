from storage import file_key
"""Validate the public build. Add --external to review outbound links."""
import xml.etree.ElementTree as ET
import seo,collections,json,re,sys,subprocess,os,concurrent.futures
from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
from bs4 import BeautifulSoup
os.chdir(Path(__file__).resolve().parents[1])
root=Path('rendered')
rows=json.loads((root/'collection.json').read_text())
origin='https://'+urlsplit(rows[0]['share']).netloc
allow={urlsplit(l.text).path for l in ET.parse(root/'sitemap.xml').findall('.//{*}loc')}
assert allow==seo.approved(rows)
assert all((root/p.strip('/')/'index.html').is_file() for p in allow)
# Exercise indexing as a pure function. Never change the real approval file during tests.
assert seo.resolve(rows, [])==seo.LANDINGS
assert seo.resolve(rows, ['denominators'])==seo.LANDINGS|{'/methods/'}
for invalid in [*([k] for k in seo.HOUSEHOLD),['denominators']*2, ['s0'],['not-a-project'],[{}],None]:
 try:seo.resolve(rows, invalid)
 except ValueError:pass
 else:raise AssertionError(('unreviewed or protected entry accepted', invalid))
example=next(r for r in rows if r['id']=='denominators')
for hidden in [{'visibility':'PRIVATE'},{'visibility':'UNLISTED'},{'topic':'生活'},{'url':'/family/'},{'reader':'/members/'}]:
 assert not seo.eligible(dict(example,**hidden))
home=BeautifulSoup((root/'index.html').read_text(),'html.parser')
assert home.select_one('.v-gate.green p').get_text()=='Summer activities, family trips and everyday tools.'
assert '50 returned surveys' in home.select_one('.tl-cases').get_text()
assert '50 invitees' not in home.get_text()
assert '34 / 50' in (root/'methods/index.html').read_text() and '34 / 40' in (root/'methods/index.html').read_text()
assert '广州塔与珠江两岸的城市天际线' in (root/'summer/index.html').read_text()
problems=[];names=collections.defaultdict(list);refs=collections.defaultdict(set);local=set();anchors=[];ids={}
def check(value,source):
 if not value:return
 u=urlsplit(urljoin(origin+source,value))
 if u.path.startswith('/members/') and u.path!='/members/':problems.append(('private link',source));return
 if u.path=='/members/':return
 if u.netloc!=urlsplit(origin).netloc:
  if u.scheme in ('http','https') and u.hostname!='tianliao.me':refs[u._replace(fragment='').geturl()].add(source)
  return
 rel=unquote(u.path);f=root/rel.lstrip('/')
 if f.is_dir():f=f/'index.html'
 if not f.is_file():problems.append(('missing',source,rel))
 if u.fragment and not (rel in ['/summer/','/catalog/','/'] and u.fragment not in ['main','share','experiment']):
  if rel.endswith('/'):anchors.append((source,rel,unquote(u.fragment)))
 local.add(rel)
moved={'read/'+file_key(x['id'])+'/':x['reader'][1:] for x in rows if x.get('slug')}
def remap(p,pairs):
 for src,dst in pairs.items():
  if p.startswith(src):return dst+p[len(src):]
 return p
for f in Path('public').rglob('*'):
 if f.is_file() and not (root/remap(str(f.relative_to('public')),moved)).is_file() and not (f.parent==Path('public/data') and f.name in ['weather.json','rates.json']):problems.append(('lost',str(f)))
for f in root.rglob('*'):
 if f.is_symlink() or set(f.relative_to(root).parts)&{'members','private','unlisted','worker','server','tests','qa','.git','.env','migrations'}:problems.append(('excluded path',str(f)))
stable={'/read/'+x['id'] for x in rows}
for f in root.rglob('index.html'):
 path='/'+str(f.relative_to(root))[:-10]
 s=BeautifulSoup(f.read_text(),'html.parser')
 viewports=s.select('meta[name=viewport]')
 assert len(viewports)==1,path
 settings=set(re.sub(r'\s+','',viewports[0]['content'].lower()).split(','))
 assert {'width=device-width','initial-scale=1'}<=settings and 'viewport-fit=cover' not in settings,path
 for attr,key in [('name','description'),('property','og:title'),('property','og:description')]:
  tags=s.find_all('meta',attrs={attr:key})
  assert len(tags)==1 and tags[0].parent is s.head and tags[0].get('content','').strip(),(path,key)
 if path in ('/life/','/lab/','/sales/','/portfolio/'):
  assert s.head.select_one('meta[property="og:title"]')['content']==s.title.string,path
  assert s.head.select_one('meta[property="og:description"]')['content']==s.head.select_one('meta[name=description]')['content'],path
 brand='廖天 | Tian Liao'
 assert s.title.text.count('Tian Liao')==1 and (s.title.text==brand if path=='/' else s.title.text.endswith(' · '+brand)),path
 if path.startswith('/read/'):
  for t in s.select('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'):
   assert not re.search(r'\b(?:D|[am]?P|H|R)\d{2}\b',t['content']),path
  assert not any(t in s.get_text() for t in ['内容更新日期未注明','可核对的站内目录基线','目录与网页的修订日期单独记录']),path
  assert len(s.select('main .disclosure'))<=1,path
 if path.startswith('/research/'):
  assert not s.select('details.ed-fold[open]'),path
  for t in s.select('.ed-item'):
   item=next(x for x in rows if x['id']==t['data-record'])
   assert (item['status']=='In Progress')==bool(t.find_parent('details',class_='ed-pending')),path
   assert (item['status']=='Archived')==bool(t.find_parent('details',class_='ed-archived')),path
 for e in s.select("img"):
  assert e.has_attr('alt') and bool(e['alt'].strip()) != (e.get('aria-hidden')=='true'),(path,e)
 assert not s.select('svg:not([aria-hidden=true]):not([aria-label]),canvas:not([aria-label])'),path
 assert s.select_one('meta[property="og:url"]')['content']==origin+path,path
 assert [t['content'] for t in s.select('meta[name=googlebot]')]==([] if path in allow else [seo.DENY]),path
 assert len(s.select('.tl-contact .tl-channels'))==1,path
 assert [a['href'] for a in s.select('#tl-nav a')]==['/work/','/research/','/tools/','/family/','/about/','/members/'],path
 if path in ('/','/work/','/research/') or path.startswith('/research/'):
  for a in s.select('.tl-case,.ed-item'):
   record=next(x for x in rows if x['id']==a.get('data-record'))
   if record['label_en'] or a.has_attr('data-case') or path.startswith('/research/'):
    assert a.select_one('.tl-data'),(path,a.get('data-record'))
 for a in s.select('a[href^="/read/"]'):
  assert a['href'].split('?')[0].split('#')[0].rstrip('/') not in stable,path
 ids[path]={n['id'] for n in s.select('[id]')}
 old=Path('public')/remap(str(f.relative_to(root)),{v:k for k,v in moved.items()})
 prior=BeautifulSoup(old.read_text() if old.exists() else '', 'html.parser')
 assert s.select_one('.tl-logo[href="/"]') and s.select_one('.tl-end') and s.select_one('#tl-nav a[href="/research/"]'),path
 for a in prior.select('[id]'):
  if a['id'] not in ids[path] and a.name in ['section','h1','h2','h3','article','details','main']:problems.append(('lost anchor',path,a['id']))
 assert s.select_one('link[rel=canonical]')['href']==origin+path,path
 if path in allow:
  assert not s.select_one('meta[name=robots]'),path
  assert s.select_one('meta[name="twitter:card"]')['content']=='summary_large_image',path
  for key in ('title','description','image','image:alt'):
   og=s.select_one(f'meta[property="og:{key}"]')['content']
   assert og and [tag['content'] for tag in s.select(f'meta[name="twitter:{key}"]')]==[og],path
 else:assert set(s.select_one('[name=robots]')['content'].split(','))>={'noindex','nofollow','noarchive'},path
 assert s.select_one('[name=referrer]')['content']=='no-referrer',path
 assert s.select_one('[name=viewport]'),path
 csp=s.select_one('meta[http-equiv="Content-Security-Policy"]')['content']
 assert 'unsafe-' not in csp and not s.select('[style]') and not s.select('script:not([src])'),path
 assert ("connect-src 'self'" in csp)==(path=='/live/'),path
 for t in s.select('a[href],img[src],link[href],script[src],source[src],meta[property="og:image"]'):
  val=t.get('href') or t.get('src') or t.get('content')
  if t.name in ['img','script','source'] and urlsplit(val).netloc:problems.append(('external resource',path))
  check(val,path)
for ref,path,frag in anchors:
 if frag not in ids.get(path,set()):problems.append(('fragment',ref,path,frag))
for r in rows:
 assert r['visibility']=='PUBLIC'
 if r['body_count']<=300 or r['status'] in ('In Progress','Interactive Tool'):assert r['read_minutes'] is None,r['id']
 else:assert r['read_minutes']>0,r['id']
 names[r['name']].append(r['id'])
 for key in ['url','thumbnail','reader','share']:check(r[key],'/collection.json')
for f in [root/'v2/index.js',root/'collection.json',root/'links.json',root/'v2/updates.json',root/'v3/changes.json',root/'v3/map.json']:
 assert not re.search('/(members|private|unlisted)/',f.read_text()),str(f)
for f in (root/'summer/catalog.js',root/'summer/summer.js'):
 for url in re.findall(r'https://[a-z0-9.-]+/[^\s"\'<>\\\x60]*',f.read_text()):
  if 'w3.org' not in url and 'tianliao.me' not in url:check(url,'/'+str(f.relative_to(root)))
print('Pages',len(ids),'records',len(rows),'local targets',len(local),'external',len(refs),'anchors',len(anchors))
print('Review identical titles (distinct URLs)',[v for v in names.values() if len(v)>1])
print('Issues',len(problems),problems[:15])
# The worker only accepts URLs present in this public build.
Path('external-map.json').write_text(json.dumps({u:sorted(refs[u]) for u in sorted(refs)},ensure_ascii=False,indent=1))
if '--external' in sys.argv:
 def status(u):
  def one():
   q=subprocess.run(['curl','-sS','--proto','=https,http','--max-time','14','-o',os.devnull,'-w','%{http_code}',u],capture_output=True,text=True)
   return q.stdout if not q.returncode else '000'
  code=one()
  return {'url':u,'code':code,'repeat':one() if code in ('404','410') else None,'from':sorted(refs[u])}
 with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:items=list(pool.map(status,sorted(refs)))
 flagged=[x for x in items if not x['code'].startswith('2')]
 print('External references needing review',len(flagged))
 Path('external-check.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
 if '--strict' in sys.argv and flagged:problems.append('external')
if problems:raise SystemExit(1)
