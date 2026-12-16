"""Export local metadata, reader and image evidence after http-audit.mjs and dom-qa.cjs."""
from pathlib import Path
import os,json,csv,re,sys,collections
from bs4 import BeautifulSoup as Soup
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
import seo

root=Path("rendered")
dest=Path(os.environ.get("TL_QA","qa-preview"));dom=dest/'e2e' if (dest/'e2e/language.csv').exists() else dest
before=Path(sys.argv[1]) if len(sys.argv)>1 else None
site="https://tianliao.me"
rows=json.loads((root/'collection.json').read_text())
responses=json.loads((dest/'local-headers.json').read_text())
allow=seo.approved(rows)
paths={urlsplit(e.text).path for e in ET.parse(root/'sitemap.xml').findall('.//{*}loc')}
assert paths==allow
robots=(root/'robots.txt').read_text()
assert robots=='User-agent: *\nDisallow: /members/\n\nSitemap: https://tianliao.me/sitemap.xml\n'
by_slug={x['reader']:x for x in rows if x.get('slug')}
digits=[x['id'] for x in rows if re.search(r'\d',x['id'])]
codes=re.compile(r'(?<![A-Za-z0-9_-])(?:'+ '|'.join(re.escape(i) for i in digits)+r'|P\d\d)(?![A-Za-z0-9_-])')
def write(name,head,data):
 with (dest/name).open('w',encoding='utf-8-sig',newline='') as f:
  c=csv.writer(f);c.writerow(head);c.writerows(data)
def readcsv(name):
 with (dom/name).open(encoding='utf-8-sig') as f:return list(csv.reader(f))
def tree(folder,p):
 f=folder/p[1:]/'index.html'
 return Soup(f.read_text(),'html.parser') if f.is_file() else None
def meta(d,selector):
 t=d.select_one(selector)
 return t['content'] if t else ''
def roles(d):
 return [(i.name,i.get('src')or i.get('id') or ' '.join(i.get('class',[])),i.get('alt',i.get('aria-label','')))for i in d.select('img,svg,canvas')]
def imgkey(i):
 return tuple(i[:2])
def counts(paths):
 c=collections.Counter()
 for f in paths:
  for i in Soup(f.read_text(),'html.parser').select('img'):
   c['img']+=1;c['missing']+=not i.has_attr('alt');c['empty']+=not bool(i.get('alt','').strip());c['decorative']+=i.get('aria-hidden')=='true'
 return dict(c)
data=[];base={};vis=[];contact=[];cards=[];aliases={};tally=collections.Counter()
for p,r in sorted(responses.items()):
 d=tree(root,p)
 if before:
  prior=tree(before,p)
  tab=collections.defaultdict(collections.deque)
  for v in roles(prior):tab[imgkey(v)].append(v[-1])
  base[p]=tab
 allowed=p in allow
 rmeta=meta(d,'meta[name=robots]');g=meta(d,'meta[name=googlebot]');og=meta(d,'meta[property="og:url"]')
 can=d.select_one('link[rel=canonical]')['href'];x=r['headers'].get('x-robots-tag','')
 expected='' if allowed else seo.DENY
 csp=meta(d,'meta[http-equiv="Content-Security-Policy"]')
 csp_ok=all(s in csp for s in ["default-src 'none'","script-src 'self'","style-src 'self'","img-src 'self'","base-uri 'none'","form-action 'none'","connect-src '"+("self" if p=='/live/' else "none")+"'"])
 ok=(can==og==site+p and (p in paths)==allowed and g==rmeta==x.replace(' ','')==expected and r['status']==200 and csp_ok)
 assert ok,p
 label='核心页' if p in seo.LANDINGS else '英文阅读页' if p in by_slug else '家庭或工具' if p.startswith(('/family/','/summer/','/southbound/','/pittsburgh/','/life/','/swim/','/tools/','/energy/','/benefits/')) else '其他公开页'
 note='明确许可' if allowed else '暂未批准收录' if p.startswith(('/methods/','/work/','/research/','/read/')) else '默认不收录'
 data.append([site+p,label,'允许' if allowed else '不收录',r['status'],can,rmeta or '默认',g or '默认',x or '未设置',og,'是' if p in paths else '否','允许读取页面元信息','是',note,'内存 HTTP/1.1','未实测',csp])
 text=' '.join(d.stripped_strings)+' '+' '.join(str(t.get(k,''))for t in d.find_all(True) for k in ['aria-label','alt','title','content','placeholder'])
 hits=codes.findall(re.sub(r'https?://[^\s]+','',text))
 vis.append([p,len(hits),' '.join(set(hits)),'静态正文、标题、元数据、无障碍属性'])
 group=d.select_one('.tl-contact')
 assert len(d.select('#tl-nav a'))==6
 assert bool(group)==any(json.loads(Path('contact.json').read_text()).values())
 contact.append([p,group.get_text(' ',strip=True) if group else '',group.a['href'] if group else '',' | '.join(a.get_text(strip=True) for a in d.select('#tl-nav a'))])
 for t in d.select('.tl-data'):
  cards.append([p,' '.join(t.get('class',[])),t.get_text(' ',strip=True)])
for x in rows:
 if x.get('slug'):aliases[x['id']]=x['slug']
assert len(set(aliases.values()))==len(aliases)
write('seo.csv',['URL','页面类型','预期收录','HTTP','canonical','robots meta','googlebot','X-Robots-Tag','og:url','sitemap','robots.txt','符合','说明','测试环境','生产响应','CSP meta'],data)
write('contact-nav.csv',['路径','页脚联系方式','联系入口','主导航'],contact)
write('visible-ids.csv',['路径','疑似编号数','编号','扫描范围'],vis)
write('data-labels.csv',['页面','类别','来源说明'],cards)
write('slugs.csv',['内部ID','旧地址','新地址'],[[k,'/read/'+k+'/','/read/'+v+'/'] for k,v in aliases.items()])
imgs=readcsv('images-dom.csv')[1:];listings=[]
for p,src,typ,origin,default,zh,en,hidden,why,result in imgs:
 key=(typ,'' if src.startswith('inline-') else src)
 original='动态生成' if origin=='JS DOM' else '未提供基线'
 if p in base and origin!='JS DOM':
  original=base[p][key].popleft() if base[p][key] else '无对应元素'
 tally[typ+' '+origin+' '+result]+=1
 if '/v3/brand/' in src:why='父链接已含双语姓名'
 if '/thumbs/' in src or 'entry-art' in src:why='相邻标题已识别项目，避免重复朗读'
 if typ=='svg' and hidden=='true':why='图标由控件命名，或图表数值在相邻文字中给出'
 if typ=='canvas':why='照片取景或下载预览控件'
 listings.append([p,src,typ,origin,original,zh,en,hidden,why,result,'待浏览器复验'])
write('images.csv',['页面','图片路径或元素','图片类型','来源','原始alt或aria（便携基线）','修改后中文模式','修改后英文模式','aria-hidden','处理原因','DOM检查','渲染验证'],listings)
lang=readcsv('language.csv');write('language.csv',lang[0],lang[1:])
raw=counts(Path('public').rglob('*.html'))
stats={'pages':len(data),'records':len(rows),'slug':len(aliases),'indexable':len(allow),'noindex':len(data)-len(allow),'source':raw,'baseline':counts(before.rglob('index.html')) if before else None,'built':counts(root.rglob('index.html')),'dom':tally,'visible_codes':sum(i[1] for i in vis),'static_badges':len(cards),'dom_roundtrip':sum(a[1:3]==['true','true'] for a in lang[1:]),'skipped_dependencies':[a[0] for a in lang[1:]if a[11]]}
print(json.dumps(stats,ensure_ascii=False,indent=2))
(dest/'audit-summary.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
assert stats['visible_codes']==0 and len(imgs)>1 and stats['dom_roundtrip']==len(data)
