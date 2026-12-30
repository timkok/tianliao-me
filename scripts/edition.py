from storage import file_key
import reading
from centers import *
import contact,pages
def archived_sources(doc,camps,fragment):
 # The historical text-only list contains the original citation. Use the same
 # notice and issuer as the interactive catalog without rewriting that archive.
 from urllib.parse import urljoin,urlsplit
 for camp in camps:
  for key,label,*rest in camp['sources']:
   if not rest:continue
   info=rest[0]
   item=doc.find('details',id=camp['id'])
   source=item.find('a',string=label)
   previous=source['href']
   assert urlsplit(previous).path==info['path'] and previous.startswith('https://')
   site=urljoin(previous,'/')
   source.parent.insert_after(fragment(f"""
   <div class="act-source-note"><span>{h(info['notice'])}</span>
   <code>{h(previous)}</code>
   <a class="inline" href="{h(site)}" rel="noopener noreferrer">{h(info['publisher'])}</a></div>"""))
   source.unwrap()

def atlas(camps):
 places=[('佛山','daguan','挑一件器物，能用一句话向同伴介绍它吗？', 113.13148,23.02677),('南昌','nanchang','找两件用途相似的东西，材料为什么不同？',115.85306,28.68396),('景德镇','clay','从一块泥到一只碗，哪一步决定了形状？',117.20789,29.2947)]
 m='';listings=''
 for city,ident,prompt,lon,lat in places:
  x,y=round((lon-112.13)*64),round((30.45-lat)*48)
  k=next(a for a in camps if a['id']==ident)
  m+=f'<a href="#{ident}" aria-label="看{city}的活动" data-place="{ident}"><circle cx="{x}" cy="{y}" r="17"/><circle cx="{x}" cy="{y}" r="6"/><text x="{x+19 if x<300 else x-89}" y="{y+6}">{city}</text></a>'
  listings+=f'''<article id="{ident}" tabindex="-1"><small>{city} · {'2027 日期已公布' if k['scheduleStatus']=='announced' else '往届参考'}</small><h2>{h(k['name'])}</h2>
  <p>{h(k['brief'])}</p><p class="ed-question">{prompt}</p><div class="v-tabs"><a href="/summer/#{ident}">活动与原始出处</a><a href="/summer/?city={quote(city)}&amp;view=map">同城活动地图</a></div></article>'''
 return f'''<section class="ed-field"><div>家庭与生活</div><h1>城市与博物馆探索</h1><p>从地图选一座城，带着一个问题逛博物馆。每个地点都附有原活动线索，出发前请向场馆核实当期开放时间。</p></section>
 <div class="ed-city"><figure><svg viewBox="0 0 410 416" aria-label="佛山、南昌和景德镇三城位置示意图">
 <defs><pattern id="lines" width="64" height="48" x="-8" y="21" patternUnits="userSpaceOnUse"><path d="M0 48V0H64" stroke="#599a92" stroke-opacity=".46" fill="none"/></pattern></defs>
 <rect width="410" height="416" rx="8" fill="url(#lines)"/>
 <path d="M30 49V23L24 33M30 23l6 10" stroke="currentColor" fill="none" stroke-width="2"/><text x="19" y="73">北</text>
 <path d="M0 286 Q125 256 167 293 T410 289 M0 299Q125 268 167 305T410 301M0 312Q125 280 167 317T410 313" stroke="#64a9a1" stroke-opacity=".45" fill="none"/>
 {m}</svg><figcaption>仅标城市中心，未获取你的位置。经纬度来自 <a href="https://www.geonames.org/" rel="noreferrer">GeoNames</a>，按图幅投影。<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。曲线为装饰。</figcaption><a class="v-link" href="/summer/?view=map">打开全部活动地图</a></figure><div>{listings}</div></div>
 <section class="v-summer"><div><div class="v-label">美国 · 往期路线</div><h2>两条河怎样汇成第三条？</h2><p>沿匹兹堡的三河漫步，从市集的屋顶看起，走进玻璃温室，最后在河岸读懂城市的地形。</p><a class="v-link" href="/pittsburgh/">三河周末和场馆官网</a></div>
 <svg class="ed-river" viewBox="0 0 450 245" role="img" aria-label="Allegheny 与 Monongahela 汇入 Ohio 的示意图，不按比例"><path d="M470 50Q337 9 227 131T-10 130M227 131Q301 208 466 207" stroke="#328b9c" stroke-width="25" fill="none"/><circle cx="227" cy="131" r="6" fill="#fdde9c"/><g fill="currentColor"><text x="21" y="118">Ohio</text><text x="277" y="25">Allegheny</text><text x="258" y="233">Monongahela</text><text x="246" y="131">Point</text></g></svg></section>
 <p class="v-note">资料来自本站公开暑期指南与 2026 年匹兹堡回顾。原指南核对日期为 2026-12-13。河流图仅表示汇流关系，不能用于导航。</p>'''
def templates(base,R,camps):
 base['/']=('廖天 | Tian Liao',home(R,base['/'][1]))
 base['/about/']=('About · 廖天 | Tian Liao',about()+contact.section())
 work=base['/work/'][1].replace('<a href="/about/">About Tian</a>','<a href="/research/">Research center</a><a href="/about/">About Tian</a>')
 work=work.replace('<h2>Flagship research</h2>','<h2>Flagship research</h2><p class="ed-kicker">Personal analysis of public information and illustrative examples. Views are my own and do not represent my employer.</p>')
 profile=Soup(work,'html.parser')
 profile.select_one('.v-tabs').insert(1,Soup('<a href="/ai-builder/">AI Builder Portfolio</a>','html.parser'))
 sections=[('policy-dates','Policy dates'),('search-history','Report search'),('ai-review','AI verification'),('surveys','Survey design'),('review-time','Review time')]
 for article,(anchor,_) in zip(profile.select('.v-feature article'),sections,strict=True):article['id']=anchor
 links=''.join(f'<a href="#{anchor}">{label}</a>' for anchor,label in sections)
 profile.select_one('.ed-kicker').insert_after(Soup(f'<nav class="tl-places" aria-label="Research examples">{links}</nav>','html.parser'))
 base['/work/']=(base['/work/'][0],str(profile))
 f=base['/family/'][1].replace('<a href="/summer/">浏览全部活动</a>', '''<a href="/summer/?view=calendar">活动日历</a><a href="/summer/?view=map">看地图</a><a href="/summer/">全部活动</a>''')
 f=f.replace('<div class="v-columns family-groups">','''<section class="ed-family"><div><h2>周末去哪儿？</h2><p>先在地图上选一座城市，再选一个想问的问题。在博物馆找一件能讲给别人听的展品。</p><a class="v-link" href="/family/explore/">逛城市与博物馆</a></div><div><h2>后一半游得更快吗？</h2><p>赛前拆分目标时间，赛后输入每趟秒数。看哪一段超出计划，下一次下水就有了练习重点。</p><a class="v-link" href="/swim/#splits">游泳分段分析</a></div></section><div class="v-columns family-groups">''')
 base['/family/']=(base['/family/'][0],f)
 base.update(research(R));base['/family/explore/']=('城市与博物馆探索 · 廖天',atlas(camps))
 return base
def history(x,en=False):
 # Never infer a publication date from an inventory or site check.
 label='Version history' if en else '版本记录'
 items=[v for v in x['history'] if v['note'] not in ('可核对的站内目录基线','V2 将已有页面纳入统一目录')]
 if not items:return ''
 li=''.join('<li><time>'+v['date']+'</time> <span lang="zh-CN">'+h(v['note'])+'</span></li>' for v in items)
 return f'<details class="ed-history"><summary>{label}</summary><ol>{li}</ol></details>'
# Short English abstracts of the original method notes. Keep the underlying evidence intact.
METHOD_ABSTRACTS={
 'D01':'Fix the observation window and identify the controlling group before aggregating. Compare the result with the earlier ownership structure.',
 'D02':'Record revenue per unit, variable costs and one-time adjustments separately. Convert revenue and cost to the same unit before testing sensitivity.',
 'D03':'Distinguish regulatory clearance, first availability and first reported sale. Trace each date to a record and leave unknown months blank.',
 'D04':'Keep separate dates for announcement, entry into force and first application. They can fall in different years.',
 'D05':'Compare the same tasks and time reading, execution, review and rework separately. Report the number of tasks that passed final review alongside median completion time.',
 'D13':'Use separate identifiers for organizations, locations and people. Keep effective dates so a move or an additional office does not duplicate a service record.',
 'D14':'Start from a common baseline and compare cumulative spending and milestones for the same projects. Identify projects still under observation separately.',
 'D15':'Separate up-front payments, contingent amounts and the contract ceiling. Count contingent cash flows only when actual payments are documented.',
 'D16':'Keep effective dates for each code, description and unit. Use the version in effect at the event date and flag ambiguous matches.',
 'comparisons':'Hide model names and compare source records, units, years and missing values before attributing errors to a model.'
}
ORIGINAL_NOTES={'s0','s6','s12','s15','s17','s18','s19','s29','atlas','guide','aP08','p0','p1','p2','p3'}
def add(s,p,R,x,en,origin,quick):
 def html(v):return Soup(v,'html.parser')
 def css(k):s.head.append(html(f'<link rel="stylesheet" href="/v3/{k}.css">'))
 def js(k):s.head.append(html(f'<script defer src="/v3/{k}.js"></script>'))
 css('edition')
 if p in {'/','/research/','/about/','/work/','/tools/'}:css('fieldnotes')
 if p=='/tools/':
  s.select_one('.shelf').insert_after(html('''<aside class="tl-lab-link">
   <a href="https://tianliao.dev/?lang=zh#/tools" rel="noreferrer noopener nofollow" referrerpolicy="no-referrer" data-tian-lab><span>在 Tian AI Lab 试用更多工具</span> <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 16 16 4M5 4h11v11"/></svg></a>
   <p>外部网站 · 仅打开公开目录，不传送本站的输入或文件。</p></aside>'''))
 if p=='/':
  # Media queries on speculative preloads must be evaluated after the viewport declaration.
  # Mirror the small-screen .v3-hero::after background in fieldnotes.css.
  s.select_one('meta[http-equiv="Content-Security-Policy"]').insert_after(
   s.new_tag('link',attrs={'rel':'preload','as':'image','href':'/v3/river.svg','media':'(max-width:760px)','fetchpriority':'high'}))
  s.select_one('.v-gate img')['fetchpriority']='high'
 if contact.settings.get('email'):js('contact')
 if p=='/southbound/':js('locale-roadbook')
 if p=='/summer/list/':
  js('locale-summer')
  s.select_one('main h1').insert_after(html('<p class="list-language">活动名称与摘要可切换语言。展开后，主办方资料、地点、报名条件与来源保留中文原文。</p>'))
  for row in s.select('main details'):
   for note in row.select('p')[1:]:
    note['lang']='zh-CN'
    note['data-source-text']=''
 if p in ('/benefits/','/summer/','/live/','/time/','/work/sample-size/'):
  js('locale-'+p.strip('/').split('/')[-1])
 js('ui')
 for t in s.select('link[rel=icon]'):t['href']='/v3/brand/tl.svg'
 s.head.append(html('<link rel="apple-touch-icon" href="/v3/brand/tl-180.png">'))
 if p=='/catalog/':
  fields='<label>研究方向<select id="fieldV"><option value="">全部方向</option>'+''.join(f'<option value="{k}">{v[1]}</option>'for k,v in topics.items())+'</select></label>'
  s.select_one('.v-filters>div').insert_before(html(fields))
  css('catalog')
  s.select_one('kbd').string='/'
  s.select_one('#query')['aria-keyshortcuts']='/'
  s.select_one('#query')['placeholder']='搜索项目'
  s.select_one('#query')['aria-label']='搜索标题、编号或正文'
  s.select_one('#openmenu')['aria-controls']='side'
  s.select_one('#openmenu')['aria-label']='浏览目录分类'
  s.select_one('#side').insert(0,html('<button type="button" id="category-close" aria-label="关闭目录分类">'+pages.icon('close')+'</button>'))
  s.select_one('#listname')['tabindex']='-1'
  s.select_one('#sum')['role']='status'
  s.select_one('#sum')['aria-atomic']='true'
  settings=html('<details id="catalog-filters"><summary>筛选项目</summary></details>').details
  s.select_one('.v-filters').insert_before(settings)
  for selector in ['.v-filters','.v-local','.explain']:
   settings.append(s.select_one(selector).extract())
  settings.insert_after(html('<div id="active-fields"></div>'))
  s.select_one('.work').append(html(pages.foot(en,'/members/')))
 if p=='/swim/':
  js('splits')
  s.select_one('.kit').append(html('''<section id="splits" class="ed-splits"><h2>分段成绩分析</h2><p>按顺序填入每趟实际秒数，用空格、逗号或换行分隔。上方的距离、池长和目标成绩会同步到这里。请勿输入姓名，刷新后清空。</p>
  <label for="laps">每趟用时（秒）</label><textarea id="laps" rows="2" autocomplete="off" placeholder="例如 22.5 23.5 24.2 25.8"></textarea><button id="laps-demo" type="button">试用示例数据</button><button id="laps-reset" type="button">清除</button><div role="status" id="laps-answer"></div></section>'''))
 if p.startswith('/read/') and x:
  css('reading')
  for t in s.select('h1,h2,.lede,.read li a'):
   if t.string:t.string=re.sub(r'^(?:[DHRP]\d{2}|aP\d{2})\s*(?:[·/]\s*|\s+)','',str(t.string))
  s.h1.string=x['title_zh']
  lead=s.select_one('.lede')
  if x['id'] in METHOD_ABSTRACTS or x['id'] in ORIGINAL_NOTES:
   abstract=METHOD_ABSTRACTS.get(x['id'],x['description_en'])
   (lead or s.h1).insert_after(html('<p class="tl-summary" lang="en">'+h(abstract)+' <span>Some notes and source material are in Chinese.</span></p>'))
  elif lead and x['access']=='阶段简报':
   lead.insert_after(html('<p class="tl-summary" lang="en">'+h(x['description_en'])+' <span>Full source text follows in Chinese.</span></p>'))
  s.title.string=x['title_zh']+' · 廖天 | Tian Liao'
  if s.select_one('meta[property="og:title"]'):s.select_one('meta[property="og:title"]')['content']=s.title.get_text()
  if x['id'] in notes:(s.select_one('.lede') or s.h1).insert_after(html(reading.comparison(x['id'])))
  timing='<p class="ed-when">内容更新 '+x['updated_date']+'</p>' if x['updated_date'] else ''
  if timing or history(x):s.select_one('#share').insert_before(html(timing+history(x)))
  if x['field']=='healthcare' and '不代表雇主' not in s.get_text():s.h1.insert_after(html('<p class="disclosure">个人观点，仅依据公开资料，不代表雇主。</p>'))
 if p=='/work/projects/':
  for t in s.select('main a[href^="https://"]'):
   y=next((y for y in R.values()if y['url']==t['href']),None)
   if y:t['target']='_blank';t['rel']='noopener noreferrer'
 if p=='/portfolio/':
  s.select_one('.model-title').append(html('<p class="ed-kicker">Illustrative example · Personal work. Views are my own and do not represent my employer.</p>'))
 if p=='/sales/' and '不代表雇主' not in s.get_text():s.main.insert_after(html('<p class="ed-log">个人演示，使用虚构参数，不代表雇主。</p>'))
 if p not in ['/','/catalog/'] and not s.select_one('.trail'):
  links=[('/','Home' if en else '首页')]
  if p.startswith('/research/') and p!='/research/':links.append(('/research/','Research'))
  elif p.startswith('/read/') and x:
   k=x['field'];links.extend([('/research/','研究中心'),('/research/'+k+'/',topics[k][1])])
  elif p.startswith('/family/') and p!='/family/' or p.startswith('/summer/') or p in ['/pittsburgh/','/southbound/','/life/']:links.append(('/family/','家庭与生活'))
  elif p=='/lab/':links.append(('/research/','Research'))
  elif p.startswith('/work/') and p!='/work/' or p in ['/methods/','/portfolio/']:links.append(('/work/','Work'))
  elif p=='/catalog/all/':links.append(('/catalog/','目录'))
  label=h((s.title.get_text().split(' · ')[0])[:64])
  if p=='/research/homicide/':label='The Denominator Matters'
  if p=='/portfolio/':label='Break-even model'
  crumb=''.join(f'<a href="{a}">{l}</a><span aria-hidden="true">/</span>'for a,l in links)
  (s.select_one('.tl-search') or s.select_one('.tl-bar')).insert_after(html('<nav class="ed-crumb" aria-label="'+('Breadcrumb' if en else '页面位置')+'">'+crumb+'<span aria-current="page">'+label+'</span></nav>'))
 if p not in ['/','/catalog/','/summer/'] and not s.select_one('.v-also') and x and not p.startswith('/read/'):
  recs=''.join('<a href="'+R[i]['reader']+'">'+h(R[i]['title_en' if en else 'title_zh'])+'</a>' for i in x['related_projects'][:3])
  s.select_one('.tl-end').insert_before(html('<aside class="ed-more"><strong>'+('Related projects' if en else '相关项目')+'</strong>'+recs+'</aside>'))
 if x and history(x,en) and not p.startswith('/read/') and p not in ['/pittsburgh/','/summer/']:
  s.select_one('.tl-end').insert_before(html('<div class="ed-log">'+history(x,en)+'</div>'))
 if p not in ['/summer/','/catalog/']:
  a=s.select_one('.sharebar>div:last-child')
  if a:
   for old in a.select('a[href$="share.png"]'):old.decompose()
  else:
   s.select_one('.tl-end').insert_before(html('<div class="ed-share"></div>'))
   a=s.select_one('.ed-share')
   if p!='/pittsburgh/':a.append(html('<button type="button" data-ed-copy>'+('Copy page link' if en else '复制本页链接')+'</button>'))
  if p=='/pittsburgh/':a.append(html('<a href="/catalog/">全站搜索</a>'))
  a.append(html('<a class="ed-code" href="'+p+'qr.png">'+('QR code' if en else '微信二维码')+'</a>'))
 for a in s.select('a[href^="https://github.com/"],a[href^="https://timkok.github.io/"]'):
  a['target']='_blank';a['rel']='noopener noreferrer'
 if p.startswith('/research/') or p in ['/family/explore/','/changelog/']:
  for t in s.select('meta[name=description],meta[property="og:description"]'):t['content']=page_info()[p][2]
  for t in s.select('link[rel=canonical],meta[property="og:url"]'):t['href' if t.has_attr('href') else 'content']=origin+p


def alt_text(s,R,en,page):
 from urllib.parse import urljoin
 # Decorative brand variants are already named by the parent link.
 for el in s.select('img'):
  url=urljoin(page,el['src'].split('?')[0])
  if url.startswith(('/v3/thumbs/','/v3/brand/')) or url in ['/research/homicide/cover.png','/work.svg','/family.svg','/tools.svg','/v3/ridge.svg','/v2/surface.svg']:
   el['alt']=''
   el['aria-hidden']='true'
   continue
  labels={
   '/v2/model.jpg':('At $45 per unit, 67 sales cover fixed costs','单价为 45 美元时，售出 67 件即可覆盖固定成本'),
   '/v2/summer.jpg':('Summer activity filters by city and program type','按城市和活动类型筛选暑期活动'),
   '/tools/share.png':('Scan to open the toolkit','微信扫一扫打开工具箱'),
   '/summer/river.svg':('Canton Tower and the Guangzhou skyline along the Pearl River','广州塔与珠江两岸的城市天际线'),
   '/pdf/photos.svg':('Photos arranged on a PDF page','照片转成 PDF 的页面示意'),
   '/pdf/pages.svg':('PDF pages in merge order','合并多个 PDF 的页面顺序')}
  if url not in labels:raise ValueError(('Image needs review',url))
  el['alt']=labels[url][0 if en else 1]
  el.attrs.pop('aria-hidden',None)
 for svg in s.select('svg[aria-label="桥梁装饰"]'):
  del svg['aria-label']
  svg['aria-hidden']='true'
 for svg in s.select('svg[data-chart]'):
  svg['aria-label']='Revenue and total cost meet at 50 units'
 for svg in s.select('svg[aria-label]'):svg['role']='img'
