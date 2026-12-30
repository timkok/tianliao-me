from storage import file_key
"""Generate the reviewed public tree. Protected material stays in the original server build."""
from bs4 import BeautifulSoup as Soup
import reading,parallel_text
from pathlib import Path
from html import escape as h,unescape
from urllib.parse import urljoin,urlsplit
from datetime import date
from collections import Counter
import re,os,json,sys,shutil,math
import labels,routes,seo,finishing,posters,pages,art,patch,graphics,edition
os.chdir(Path(__file__).resolve().parents[1])
origin='https://tianliao.me'
member='/members/'
out=Path('rendered')
def load(p):return json.loads(Path(p).read_text())
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def fragment(t):return Soup(t,'html.parser')
def path(p):return out/p.strip('/')/'index.html'
def write(p,t):p.parent.mkdir(exist_ok=True,parents=True);p.write_text(t)
if out.exists():shutil.rmtree(out)
shutil.copytree('public',out,ignore=lambda directory,names: {'data'} if Path(directory)==Path('public') else set())
# Preserve the neutral destination of retired links when /about/ becomes a biography.
write(path('/not-listed/'),path('/about/').read_text().replace('https://tianliao.me/about/',origin+'/not-listed/'))
shutil.copytree('design/v2',out/'v2')
shutil.copytree('design/v3',out/'v3')
for p in edition.page_info():
 write(path(p),path('/work/').read_text())

assert not (out/'members').exists()
patch.patch(out);art.surface(out)
import prose,citations
rows=load('registry.json')
refs=citations.records(rows)
aliases=routes.prepare(out,rows)
statuses=['Published','Interactive Tool','Research Note','In Progress','Archived']
R={};urls=set()
for r in rows:
 i=r['id']
 assert re.fullmatch('[A-Za-z0-9_-]+',i) and i not in R,i
 assert r['visibility'] in ['PUBLIC','UNLISTED','PRIVATE']
 if r['visibility']!='PUBLIC':
  raise ValueError('Out of scope. Private and unlisted files and records belong in separate storage.')
 assert r['status'] in statuses and r['category']==r['kind'] and r['verified_date']==r['checked'],i
 for k in ['published_date','updated_date','verified_date']:
  if r[k]:date.fromisoformat(r[k])
 for k in ['name','desc','title_en','title_zh','description_en','description_zh','tags','language','topic','url','thumbnail','source','access']:assert r.get(k),[i,k]
 url=r['url'];assert not url.startswith(('/members','//')) and re.match(r'^(/[^/]|https://)',url) and url not in urls,url
 urls.add(url);R[i]=r
 r['reader']=aliases.get(i,url)
 assert r['reader'].startswith('/') and path(r['reader']).is_file(),(i,r['reader'])
 if url.startswith('/'):assert path(url).exists(),i
 r['share']=origin+r['reader'];r['thumbnail']={'s0':'/v2/summer.jpg','s3':'/v2/model.jpg'}.get(i,'/v3/thumbs/'+file_key(i)+'.svg')
 assert r['field'] in edition.topics and r['history'] and len(set(r['related_projects']))==len(r['related_projects']),i
 for v in r['history']:date.fromisoformat(v['date']);assert v['note']

 body=fragment(path(r['reader']).read_text());text=' '.join((body.main or body.body).stripped_strings).split('分享这一页')[0].split('Share this page')[0]
 if url=='/family/explore/':text=r['description_zh']+' 佛山 景德镇 南昌 匹兹堡'
 r['desc']=routes.reader_copy(r['desc'])
 r['fulltext']=routes.reader_copy(text)
 if r.get('brief'):r['brief']=routes.reader_copy(r['brief'])
 r['label_zh'],r['label_en']=labels.badges(r)
 r['body_count'],r['read_minutes']=prose.measure(body.main,r['reader'],r['status'])
 r['data_page']=url in prose.DATA
graphics.build(out,R)
def lexicon():
 import centers
 profile=centers.approved_profile()
 pairs=[[profile['en'],profile['zh']]]
 for r in rows:
  for k in ('title','description'):
   a,b=r[k+'_en'],r[k+'_zh']
   if a and b and a!=b and (k=='title' or b!=r['title_zh']):pairs.append([a,b])
 for en,zh,*_ in edition.topics.values():pairs.append([en,zh])
 pairs.extend(load('design/translations.json'))
 pairs.extend([[v,k] for k,v in labels.notes.items()])
 readers={r['id']:{'en':r['title_en'],'zh':r['title_zh']} for r in rows}
 write(out/'v3/lexicon.js','window.tlLanguages='+dump(dict(pairs=pairs,readers=readers))+';')
 return pairs
all_labels=lexicon()
entry_pages={'/','/about/','/work/','/research/'}
entry_scripts={'/v2/index.js'}  # The search index is loaded only on demand.

def entry_labels():
 # One cacheable translation file for the four public entry pages. Keep both
 # sides of a pair whenever either appears in rendered copy, attributes, the
 # local search index or a client script. Preserve full dictionary order.
 def clean(text):return ' '.join(unescape(text).split())
 corpus=' '.join([clean(path(p).read_text()) for p in sorted(entry_pages)]+
                 [clean((out/src.lstrip('/')).read_text()) for src in sorted(entry_scripts)])
 pairs=[pair for pair in all_labels if any(clean(part) in corpus for part in pair)]
 write(out/'v3/entry-labels.js','window.tlLanguages='+dump(dict(pairs=pairs,readers={}))+';')

for i,r in R.items():
 rel=r['related_projects']
 assert all(y in R and y!=i for y in rel),i
 def score(x):
  return 23*(x["field"]==r["field"])+10*(x['topic']==r['topic'])+4*bool(x.get('series') and x.get('series')==r.get('series'))+2*(x['category']==r['category'])+bool(x['featured'])
 for x in sorted(R.values(),key=score,reverse=True):
  if len(rel)>=3:break
  if x['id']!=i and x['id'] not in rel and x['status']!='In Progress':rel.append(x['id'])
 r['related_projects']=rel
 if '--quick' not in sys.argv:art.sharepic(out,r)
extras=[['Research library','全部目录','/catalog/','catalog 项目索引'],['About Tian','关于 Tian','/about/','profile experience education 兴趣'],['Work & Research','工作与研究','/work/','market access 研究'],['Family & Life','家庭与生活','/family/','家庭出游'],['Projects and field notes','专业作品','/work/projects/','code GitHub'],['Text directory','文字版目录','/catalog/all/','清单'],['Summer list','暑期文字版','/summer/list/','camp'],['Tian Liao','首页','/','homepage']]
extras.extend([[a,b,p,other] for p,(a,b,other) in edition.page_info().items() if p not in urls])
extras.append(['Thirteen Years of Footprints','十三年的足迹','/footprint/','personal data location steps map 位置 步数 地图'])
extras.append(['Swim splits','游泳分段成绩分析','/swim/#splits','每趟用时 游泳比赛 split analysis'])
campdata=Path('public/summer/catalog.js').read_text()
camps=json.loads(campdata.split('const camps = ')[1].strip()[:-1])
assert len(set(x['id'] for x in camps))==len(camps)
for c in camps:extras.append([c['name'],c['name'],'/summer/#'+c['id'],c['city']+' '+c['kind']+' '+c['brief']])
idx=[[r['title_en'],r['title_zh'],r['url'],' '.join([i,*r['tags'],r['description_en'],r['description_zh'],r.get('question',''),r.get('brief',''),r['fulltext']]),i,r['label_en'],r['label_zh']] for i,r in sorted(R.items(),key=lambda z:not bool(z[1]['featured']))]
write(out/'v2/index.js','window.tlIndex='+dump(idx+extras)+';')
write(out/'collection.json',dump(list(R.values())))
write(out/'catalog/records.js','window.tlCollection='+dump(list(R.values()))+';')
write(out/'links.json',dump([dict(title=r['name'],kind=r['kind'],url=(origin if r['url'].startswith('/') else '')+r['url'],page=r['share']) for r in R.values()]))
write(out/'v2/updates.json',dump(sorted([{'id':r['id'],'date':r['updated_date'],'title':r['name'],'url':r['url']} for r in R.values() if r['updated_date']],key=lambda x:x['date'],reverse=True)))
discoverable=seo.emit(out,R.values(),origin)
special=edition.templates(pages.pages(R),R,camps)
study='/research/homicide/'
special[study]=(edition.page_info()[study][0]+' · Tian Liao',Path('design/homicide.html').read_text())
special['/changelog/']=finishing.notes()
letters={
 '/future/':('写给未来','future','廖天的随笔，写给多年以后回望今天的人。'),
 '/future/2026-12-21/':('历史发生的时候，只是一个普通的星期一 · 写给未来','future-2026','可是，生活在历史里的人，没有这样的注释。'),
}
for url,(heading,source,description) in letters.items():
 write(path(url),path('/work/').read_text())
 special[url]=(heading+' · 廖天 | Tian Liao',Path('design/'+source+'.html').read_text())
builder='/ai-builder/'
write(path(builder),path('/work/').read_text())
special[builder]=('AI Builder Portfolio · 廖天 | Tian Liao',Path('design/ai-builder.html').read_text())
footprint='/footprint/'
write(path(footprint),path('/work/').read_text())
special[footprint]=('Thirteen Years of Footprints · 廖天 | Tian Liao',Path('design/footprint.html').read_text())
write(Path('not-found.generated.html'),finishing.missing())
posters.generate(out)
write(out/'v3/changes.json',dump([{'project':r['id'],'versions':r['history']} for r in R.values()]))
write(out/'v3/map.json',dump([{'path':'/'+str(f.relative_to(out))[:-10]} for f in sorted(out.rglob('index.html'))]))
def css(name):return f'<link rel="stylesheet" href="/v2/{name}.css">'
def script(name):return f'<script defer src="/{name}.js"></script>'
def share(p,en):
 return f'''<section id="share" class="sharebar"><div><div><h2>{'Share this page' if en else '分享这一页'}</h2><p>{origin+p}</p></div></div>
 <div><button type="button" class="copy" hidden data-address="{origin+p}">{'Copy link' if en else '复制链接'}</button><a href="{p}share.png">{'QR code' if en else '微信二维码'}</a></div></section>'''
def filters():
 def dropdown(k,name,items):
  return '<label>'+name+'<select id="'+k+'V"><option value="">全部</option>'+''.join('<option value="'+a+'">'+b+'</option>' for a,b in items)+'</select></label>'
 def options(k):return [(v,v) for v in dict.fromkeys(x[k] for x in R.values())]
 return '<div class="v-filters">'+dropdown('type','内容类型',options('kind'))+dropdown('topic','主题',options('topic'))+dropdown('language','语言',[('zh','中文'),('en','English'),('bilingual','双语')])+dropdown('state','完成状态',list(zip(statuses,['已发布','互动工具','研究笔记','进行中','归档'])))+'''<div><button id="resetV">重置</button><button id="shareV">分享筛选</button></div></div><div class="v-local">收藏和最近访问只保存在这台设备上。<button id="forgetV">清除最近访问</button> <a href="/catalog/all/">文字版目录</a></div>'''
def sitepage(p):
 f=path(p);s=fragment(f.read_text());en=s.html.get('lang')=='en';head=s.head
 if p in special:en=not p.startswith('/family/') and p!='/changelog/' and p not in letters;s.html['lang']='en' if en else 'zh-CN'
 # Public documents are not full-screen canvases. Let the browser fit its safe rectangle.
 viewport=head.select_one('meta[name=viewport]')
 viewport['content']=re.sub(r',\s*viewport-fit=cover\b','',viewport['content'])
 if not s.select_one('meta[name=referrer]'):head.append(fragment('<meta name="referrer" content="no-referrer">'))
 csp=head.select_one('meta[http-equiv="Content-Security-Policy"]');assert csp,p
 if p=='/catalog/':
  head.select_one('script[src*="desk.js"]').insert_before(fragment(script('catalog/records')))
 csp['content']="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src '"+("self" if p=='/live/' else "none")+"'; base-uri 'none'; form-action 'none'"
 if p=='/':head.append(fragment(script('portfolio/model')))
 if p in ['/catalog/','/summer/']:
  first=head.select_one('script')
  first.insert_before(fragment(script('v2/vendor/qr')+script('v2/qr-view')))
 head.append(fragment(script('v2/site')))
 if p=='/catalog/':
  # A deferred script's promise callbacks can run before the next deferred script.
  # Deep links and recent visits need tlHistory even on a cold page load.
  head.append(head.select_one('script[src*="desk.js"]').extract())
 head.append(fragment(css('site')+css('legacy')))
 nav=pages.navigation(p,en,member)
 if p in special:
  title,body=special[p];s.title.string=title
  s.body.clear()
  s.body.append(fragment('<a class="sr skip" href="#main">'+('Skip to content' if en else '跳至内容')+'</a>'+nav+'<main class="v-page" id="main">'+body+share(p,en)+'</main>'+pages.foot(en,member)))
  for m in s.select('meta[property="og:title"]'):m['content']=title
  for m in s.select('meta[property="og:image"]'):m['content']=origin+p+'share.png'
  r=dict(id={'/':'front','/work/':'professional','/family/':'family','/about/':'biography'}.get(p,'section-'+edition.tag(p)),title_en=title.split(' · ')[0] if p!='/' else 'Making better decisions with data and AI.',title_zh=title.split(' · ')[0],featured='family' if not en else False,language='en' if en else 'zh',topic='Work & Research' if en else '家庭与生活',share=origin+p,status='Tian Liao')
  if p in seo.LANDING_COPY:
   r['topic'],r['title_en'],r['status']=seo.LANDING_COPY[p][:3]
  if '--quick' not in sys.argv:
   art.sharepic(out,r);shutil.copy(out/'v2/og'/(r['id']+'.png'),f.parent/'share.png')
 else:
  if s.select_one('header.head'):s.select_one('header.head').decompose()
  if s.select_one('footer.foot'):s.select_one('footer.foot').decompose()
  if p in ['/lab/','/life/']:s.select_one('a.portal').decompose()
  if p=='/portfolio/':
   s.select_one('.profile-contact').decompose()
   s.select_one('header').decompose();s.body['id']='home'
   s.select_one('#tianv11portfolio').name='main'
   s.select_one('.hero').replace_with(fragment("""
   <section class="model-title">
   <h1>Break-even model</h1><p>How much more would a team need to sell to absorb a price cut?</p>
   <nav aria-label="On this page"><a href="#work">Model</a><a href="#scenarios">Compare scenarios</a>
   <a href="#insights">Insights</a><a href="/work/projects/">Projects</a><a href="/about/">About Tian</a></nav>
   </section>"""))
   s.select_one('#work h2').string='Revenue and cost';s.select_one('#about h2').string='About this case';s.select_one('#about p').string='I use a single-period example so the effect of a price change is easy to isolate.'
  if p=='/work/projects/':
   for a in s.select('a'):
    if a.get_text(strip=True)=='About Tian':a['href']='/about/'
  if p=='/catalog/':
   s.body['class']='directory'
   s.select_one('.date').string='共 '+str(len(R))+' 项'
   s.select_one('.listing').insert_before(fragment(filters()))
   s.select_one('#query')['maxlength']='120'
   s.select_one('#side .brand').replace_with(fragment('<a class="brand" href="/catalog/">项目导航</a>'))
   s.select_one('.explain').string='进行中的提纲没有定稿结论。内容更新按实质修改日期排序，未知日期排在后面。核对日期只代表检查过入口或页面。医药内容为个人观点，不代表雇主。'
  if p=='/catalog/all/':
   m=s.main
   for a in list(m.find_all(recursive=False)):
    if a.name in ['ul','h2','details'] or 'jump' in a.get('class',[]):a.decompose()
   kinds=list(dict.fromkeys(r['kind'] for r in R.values()));jump='';lists=''
   for number,k in enumerate(kinds):
    subset=[x for x in R.values() if x['kind']==k]
    jump+=f'<a href="#{number}">{k} {len(subset)}</a>'
    def entries(inprogress):return ''.join(f'<li><a href="{r["reader"]}">{h(r["name"])}</a><br><small>{r["access"]}{(" · 核对 "+r["verified_date"]) if r["data_page"] else ""}</small></li>' for r in subset if (r['status']=='In Progress')==inprogress)
    lists+=f'<h2 id="{number}">{k} · {len(subset)}</h2><ul>{entries(False)}</ul>'
    if entries(True):lists+='<details class="outline-list"><summary>进行中的研究提纲</summary><ul>'+entries(True)+'</ul></details>'
   s.select_one('#share').insert_before(fragment('<div class="jump">'+jump+'</div>'+lists))
  if p=='/summer/':
   head.append(fragment(css('summer')))
   s.select_one('.search input')['maxlength']='100'
   s.body.append(fragment('<div id="act-print"></div>'))
  if p=='/sales/':s.body['class']='v-sales'
  if not s.select_one('.skip') and s.main:
   s.main['id']=s.main.get('id','main')
   s.body.insert(0,fragment('<a href="#'+s.main['id']+'" class="v-skip">'+('Skip to content' if en else '跳至内容')+'</a>'))
  s.body.insert(0,fragment(nav))
  if p=='/portfolio/' or p.startswith('/read/'):
   skip=s.select_one('a.skip[href^="#"],a.v-skip[href^="#"]')
   if skip:s.body.insert(0,skip.extract())
  if p!='/catalog/':s.body.append(fragment(pages.foot(en,member)))
  if p=='/pittsburgh/':s.body['class']='v-trip'
  if p in ['/life/','/lab/','/portfolio/']:s.body['class']='v-app'
  for a in s.select('.sharebar [data-address]'):
   a['data-address']=origin+p
   if s.select_one('.sharebar p'):s.select_one('.sharebar p').string=origin+p
 for a in s.select('a[href="/members/"]'):a['href']=member
 rec=next((x for x in R.values() if p in (x['reader'],x['url'])),None)
 if rec:
  if p.startswith('/read/') and s.h1:
   clean=re.sub(r'^(?:D|R|H|P)\d{2}\s+', '',s.h1.get_text(strip=True))
   if clean!=s.h1.get_text(strip=True):s.h1.string=clean
  if p.startswith('/read/') and rec['status']=='In Progress':
   first=s.select_one('h1')
   if first and '研究提纲' not in s.get_text():first.insert_after(fragment('<p class="v-note">研究提纲 · In Progress</p>'))
  s.body['data-record']=rec['id']
  extras=[R[i] for i in rec['related_projects'] if i not in rec.get('links',[])][:3]
  if extras and (p.startswith('/read/') or p in ['/methods/','/work/review/','/work/source-notes/']):
   s.select_one('#share').insert_before(fragment('<section class="v-also"><h2>'+('Related reading' if en else '延伸阅读')+'</h2>'+''.join('<a href="'+h(x['reader'])+'">'+h(x['title_en' if en else 'title_zh'])+'</a>' for x in extras)+'</section>'))
  if not head.select_one('[property="og:image"]'):head.append(fragment('<meta property="og:image">'))
  head.select_one('[property="og:image"]')['content']=origin+'/v2/og/'+file_key(rec['id'])+'.png'
  if p==rec['url'] and p!=rec['reader'] and '--quick' not in sys.argv:
   own={**rec,'id':'page-'+rec['id'],'share':origin+p}
   art.sharepic(out,own)
   head.select_one('[property="og:image"]')['content']=origin+'/v2/og/'+own['id']+'.png'
 for a in s.select('link[rel=canonical],meta[property="og:url"],meta[property="og:image"]'):
  attr='href' if a.name=='link' else 'content';a[attr]=a[attr].replace('https://tianliao.me',origin)
 for a in s.select('a[href]'):
  if a['href'] in urls:a['data-record']=next(x['id'] for x in R.values() if x['url']==a['href'])
 for tag in s.select('script[src],link[rel=stylesheet]'):
  k='src' if tag.name=='script' else 'href'
  if any(t in tag[k] for t in ['summer.js','desk.js','interface.js','tools.js']):
   tag[k]=tag[k].split('?')[0]+('?v=tl4' if p in ('/catalog/','/portfolio/','/summer/') or 'tools.js' in tag[k] else '?v=tl3')
 if not head.select_one('link[rel=icon]'):head.append(fragment('<link rel="icon" href="/logo.svg">'))
 edition.add(s,p,R,rec,en,origin,'--quick' in sys.argv)
 if p=='/summer/list/':edition.archived_sources(s,camps,fragment)
 # Load translated labels before the summer catalog restores an English search URL.
 if p=='/summer/':
  locale=s.find('script',src='/v3/locale-summer.js')
  s.find('script',src=re.compile(r'(?:^|/)summer\.js')).insert_before(locale.extract())
 if '--quick' not in sys.argv and p not in ['/summer/','/catalog/']:
  import qrcode
  qrcode.make(origin+p).save(f.parent/'qr.png')
 finishing.enhance(s,p,en,fragment)
 labels.add(s,p,R,rec,en)
 edition.alt_text(s,R,en,p)
 if rec and p.startswith('/read/'):
  for tag in s.select('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'):
   tag['content']=routes.reader_copy(tag['content'])
 if p in letters:
  head.append(fragment('<link rel="stylesheet" href="/v3/future.css">'))
  for t in s.select('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'):
   t['content']=letters[p][2]
  for t in s.select('meta[name="twitter:image"]'):
   t['content']=origin+p+'share.png'
 if p==builder:
  head.append(fragment('<link rel="stylesheet" href="/v3/ai-builder.css">'))
  s.body.append(fragment(script('v3/ai-builder')))
  for t in s.select('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'):
   t['content']='Explore peer review for AI agents, a local text editor and interactive projects by Tian Liao.'
  for t in s.select('meta[name="twitter:image"]'):
   t['content']=origin+builder+'share.png'
 if p==footprint:
  head.append(fragment('<link rel="stylesheet" href="/v3/footprint.css">'))
  for t in s.select('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'):
   t['content']='A personal data study of places and steps, 2013–2026. 用十三年的位置和步数，看生活怎样变化。'
  for t in s.select('meta[name="twitter:image"]'):
   t['content']=origin+footprint+'share.png'
 if p==study:
  head.append(fragment(f'<link rel="stylesheet" href="{study}style.css">'))
  for asset in ('data','app'):
   s.body.append(fragment(script('research/homicide/'+asset)))
  for t in s.select('meta[property="og:image"],meta[name="twitter:image"]'):
   t['content']=origin+study+'cover.png'
  for t in s.select('meta[property="og:title"],meta[name="twitter:title"]'):
   t['content']=s.title.string
  import homicide_cover
  homicide_cover.draw(f.parent)
 seo.apply(s,p,discoverable,origin)
 prose.tidy(s,p,rec)
 finishing.tool_metadata(s,p,rec)
 if p in discoverable:seo.share_meta(s,p)
 if rec and rec['id'] in refs and p==rec['reader']:citations.add(s,rec,refs[rec['id']],fragment,en)
 if p.startswith('/read/'):
  parallel_text.normalize_sections(s)
  reading.outline(s,fragment)
  parallel_text.add(s,rec)
 if p in entry_pages:
  assert not s.body.get('data-record'),p
  s.select_one('script[src="/v3/lexicon.js"]')['src']='/v3/entry-labels.js'
  for script_tag in s.select('script[src]'):
   uri=urlsplit(urljoin(p,script_tag['src']))
   assert not uri.netloc and uri.path.startswith('/'),p
   if uri.path!='/v3/entry-labels.js':entry_scripts.add(uri.path)
 f.write_text(routes.rewrite(str(s),aliases))
if '--quick' not in sys.argv:
 import qrcode
 for slug in ['tools','summer']:
  qrcode.make(origin+'/'+slug+'/').save(out/slug/'share.png')
mapping={i:x['reader'] for i,x in R.items() if x['reader']!='/read/'+i+'/'}
portal=out/'portal.js'
write(portal,portal.read_text().replace("location.replace('/read/'+requested+'/');","const aliases="+dump(mapping)+";location.replace(Object.hasOwn(aliases,requested)?aliases[requested]:'/read/'+requested+'/');"))
for f in sorted(out.rglob('index.html')):sitepage('/'+str(f.relative_to(out))[:-10])
entry_labels()
print(len(R),'public records,',len(list(out.rglob('index.html'))),'pages')

# Preserve the legacy palette in light mode and map it to contrast pairs in dark mode.
def pair(m):
 c=m[0];v=c[1:]
 if len(v)==3:v=''.join(s+s for s in v)
 a,b,k=bytes.fromhex(v)
 l=(a*3+b*6+k)/10
 d='#101a2c' if l>=251 else '#1b2a42' if l>232 else '#324765' if l>197 else '#536a87' if l>165 else c if l>137 else '#9ebcff' if k-a>72 else '#9de4cf' if b-a>46 else '#ffcea7' if a-b>64 else '#c3cfe3' if l>67 else '#e5ecfc'
 return 'light-dark('+c+','+d+')'
for f in out.rglob('*.css'):
 if f.relative_to(out).parts[0] in ('v2','v3','portfolio','lab','life','pittsburgh'):continue
 raw=f.read_text()
 def fix(m):
  return m[1]+re.sub(r'#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b',pair,re.sub(r'\bwhite\b','#fff',m[2]) if 'background' in m[1] else m[2])
 dark=re.sub(r'((?:^|[;{])\s*(?:--[\w-]+|[\w-]*color|background|border[\w-]*|stroke|fill|outline|box-shadow)\s*:)([^;}]+)',fix,raw)
 if dark!=raw:write(f,raw+'\n@supports (color:light-dark(white,black)){\n'+dark+'\n}')

# Bundle only the live page's render-blocking styles. Keep cascade order and
# original routes (bookmarks and every other page keep their usual files).
live=path('/live/')
doc=Soup(live.read_text(),'html.parser')
parts=doc.select('link[rel=stylesheet]')
css_blocks=[]
for part in parts:
 ref=part['href'].split('?')[0]
 assert ref.startswith('/') and not part.has_attr('media')
 css_part=(out/ref[1:]).read_text()
 assert not re.search(r'url\(\s*["\']?(?![/\s"\'])',css_part)
 css_blocks.append(css_part)
write(out/'live/screen.css','\n'.join(css_blocks))
parts[0]['href']='/live/screen.css'
for part in parts[1:]:part.decompose()
# Start both reads at the first deferred slot, before the search and navigation clients.
bundle=doc.select_one('script[src="/utility.js"]')
main=doc.select_one('script[src="/live/page.js"]')
assert bundle.has_attr('defer') and main.has_attr('defer')
write(out/'live/start.js',(out/'utility.js').read_text()+'\n;\n'+(out/'live/page.js').read_text())
bundle['src']='/live/start.js'
main.decompose()
parts[0].insert_before(bundle.extract())
live.write_text(str(doc))
