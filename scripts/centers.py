"""Editorial rendering with all counts from registry.json."""
from html import escape as h
from urllib.parse import quote
from bs4 import BeautifulSoup as Soup
import re
topics={
 'healthcare':('Healthcare & Pharmaceutical Intelligence','医药与医疗政策','Which date determines when a policy applies?','Read the document, identify who it covers and separate publication from first use.','policy D04 D01'),
 'ai':('Artificial Intelligence & Technology','人工智能与技术','When does AI save work after review?','Measure the time spent finding evidence, checking outputs and recovering earlier findings.','D07 D22 D06'),
 'decisions':('Decision Science & Behavioral Economics','决策科学与行为经济学','What changes when the denominator changes?','Look at the population behind a percentage, then test what changes when someone is excluded.','denominators D09 D12'),
 'health':('Health, Science & Longevity','健康、科学与长寿','What would count as evidence of a longer healthy life?','These questions outline possible comparisons. No final findings are available.','aP07 aP09 aP01'),
 'society':('Society, Geography & Economics','社会、地理与经济','How much does a place change the comparison?','Explore regional measures and check which geographic definitions hold across years.','g61 atlas D19'),
 'learning':('Education, Family & Human Development','教育、家庭与成长','What does a degree return in different cities?','Compare choices about learning, the cost of living and how families spend their time.','D20 D10 p3')}
notes={
 'D22':('只搜最新报告，会漏掉多少旧项目？','相同的 20 个问题，纳入历史版本后多找回了 6 个前三名目标。试着切换检索范围。','只查本轮正文','检索历史版本',13,19,20,'次','按正文词频排名，目标预先已知。后加的缩写提示未计入。','原站阶段简报的 20 个固定查询'),
 'D07':('复核把一致率提高了多少？','两人分别核查同一批 24 份报告中的 161 项判断。切换复核者，比较与参考判断的一致率增幅。','复核者一','复核者二',8.07,11.18,12,' 个百分点','横轴为 0 到 12 个百分点。两人检查同一批样本，两次增幅不能相加。','原站阶段简报中的两轮复核'),
 'D12':('家庭事务集中在哪些日子？','记录了这类事务的日子里，约三成花了一小时以上，却占据大部分时间。','有此类活动的日记占比','长耗时日占总时长',23.17,77.4,100,'%','第一项按日记数量，第二项按总时长。两项分母不同，不能相加。','原站对 2024 与 2025 年时间日记的分析'),
 'D09':('案件增加时，每乘次发生率也会上升吗？','同一组湾区资料，两类案件合计件数上升，按乘次计算的比率却下降。','两类案件总数变化','每乘次发生率变化',6.42,-7.03,10,'%','图以零为基线，向左代表减少。案件类别和时间范围都影响结果。','原站所列湾区客流与警情月报'),
 'D20':('换一座城市，两个选项的排序会变吗？','比较密歇根与 NJIT 的计算机科学情景。切换居住地假设，观察净现值差额。','同城','旧金山与纽约',6222,-12409,15000,' 美元','中档消费篮子，假设工资不随城市改变。没有观测毕业生实际去向。','原站基于 BEA 地区价格指数的模拟')}
def tag(p):return p.strip('/').replace('/','-') or 'home'
study_card = '<a class="study-card" href="/research/homicide/"><img width="144" height="84" src="/research/homicide/cover.png" alt="" aria-hidden="true"><span><small>FBI · NYPD · Census / 2021–2025</small><strong>The Denominator Matters</strong><span>Explore U.S. and NYC homicide data by count, share and population.</span></span></a>'

def page_info():
 return {'/research/homicide/':('The Denominator Matters: Understanding U.S. Homicide Data Beyond the Headlines','凶杀案中的分母：当分母改变，结论会变吗？','Explore 2021–2025 U.S. and NYC homicide records by year, relationship and population baseline. 美国与纽约市凶杀案交互研究。'),'/changelog/':('Changelog','更新记录','网站更新记录 · Site changes'),'/research/':('Research Intelligence Center','研究中心','knowledge library topics 研究主题'),**{'/research/'+k+'/':(v[0],v[1],v[2]) for k,v in topics.items()},'/family/explore/':('City walks and museums','城市与博物馆探索','亲子旅行 城市地图 博物馆')}
def tile(r,en=True):
 title=h(r['title_en' if en else 'title_zh']); sub=h(r['description_en' if en else 'description_zh'])
 if en and ' · '+title in sub:sub=h(r['title_zh'])
 return f'''<a class="ed-item" data-record="{r['id']}" href="{h(r['reader'] if r['url'].startswith('https:') else r['url'])}"><img width="96" height="64" src="{r['thumbnail']}" loading="lazy" alt=""><span><small>{h(r['status'] if en else r['access'])}{(' · '+str(r['read_minutes'])+(' min' if en else ' 分钟')) if r.get('read_minutes') else ''}</small><strong>{title}</strong><span>{sub}</span></span></a>'''
def home(R,m):
 def picks(k):return ''.join(tile(x,k=='research') for x in sorted(R.values(),key=lambda r:r.get('display_order',90)) if x['featured']==k)
 root=Soup(m,'html.parser')
 def html(t):return Soup(t,'html.parser')
 root.select_one('.v-intro').replace_with(html('''<section class="v3-hero">
 <div><h1><span lang="zh-CN">廖天</span> Tian Liao</h1>
 <p lang="zh-CN">用数据理解世界，用 AI 改善生活。</p>
 <p class="v3-motto">Making better decisions with <em>data and AI.</em></p>
 <p class="v3-intro">I explore how data, science and artificial intelligence can improve the decisions we make at work and in everyday life.</p></div>
 <picture><source media="(max-width:760px)" srcset="/work.svg"><img src="/v3/ridge.svg" width="720" height="376" fetchpriority="high" alt=""></picture></section>'''))
 for el,label in zip(root.select('.v-gate'),['Explore work','走进家庭','Open tools']):
  el.append(html('<span class="ed-go">'+label+'</span>'))
 root.select_one('.v-gate:not(.green) p').string='Market access, AI and decision models'
 root.select_one('.v-quick').decompose()
 root.select_one('.v-plot').insert(0,html('<output id="v3-delta" for="v-slider">34% more sales required</output>'))
 root.select_one('.v-columns').replace_with(html(f'''<div class="v-columns ed-columns">
 <section><div class="v-label">Research</div><h2>Featured research</h2><div class="v-picks">{study_card}{picks('research')}</div><a class="v-link" href="/research/">Research Intelligence Center</a></section>
 <section class="v-family" lang="zh-CN"><div class="v-label">Family &amp; Life</div><h2>家庭精选</h2><div class="v-picks">{picks('family')}</div><a class="v-link" href="/family/">浏览家庭与生活</a></section></div>'''))
 directory=root.select_one('.v-directory')
 directory.h2.string='Selected cases'
 cases=[('D22','Finding earlier research','Ranking reports by their highest term frequency across versions brought the target into the top three for 19 of 20 searches, up from 13 with the latest version alone.'),
        ('denominators','Reading a survey','Of 50 returned surveys, 34 said yes, 6 said no and 10 skipped the question. That’s 68% of all 50 surveys or 85% of the 40 that answered this question.'),
        ('s3','The price of a discount','Dividing fixed costs by the contribution per sale shows why a price cut from $50 to $45 raises break-even volume from 50 to 67 units.')]
 cards=''.join(f'<a class="tl-case" data-case data-record="{key}" href="{R[key]["url"]}"><strong>{h(title)}</strong><p>{h(summary)}</p></a>' for key,title,summary in cases)
 directory.select_one('.v-stats').replace_with(html('<div class="tl-cases">'+cards+'</div>'))
 root.select_one('.v-me').append(html('<a class="tl-connect" href="/about/#contact">Contact / LinkedIn</a>'))
 directory.select_one('div').append(html('<button type="button" data-open-library>Search all projects <kbd>Ctrl / ⌘ K</kbd></button>'))
 directory.append(directory.select_one('div').extract())
 directory.h3.name='h2'
 root.select_one('.v-me p').string=approved_profile()['en']
 return str(root)
def approved_profile():
 from pathlib import Path
 import json
 return json.loads(Path('approved-profile.json').read_text())

def notice():return '<aside class="v-note">I use public information and illustrative examples. These are my personal views and do not represent my employer.</aside>'
def research(R):
 intro='''<section class="ed-research"><div><div class="v-label">Research · 研究中心</div><h1>Research Intelligence Center</h1><p>Start with a research note, a worked example or a reading guide. Follow the evidence back to the original question.</p><div class="v-tabs"><a href="/catalog/?type=研究">Browse the library</a><a href="/lab/">Decision Lab</a><a href="/work/">Professional work</a></div></div><img src="/v2/surface.svg" width="610" height="350" alt=""></section>'''
 parts=[];out={};queued=[];preparing=[];past=[]
 def fold(records,title,kind):
  if not records:return ''
  return f'<details class="ed-fold {kind}"><summary lang="zh-CN">{title}</summary><div>'+''.join(tile(r) for r in records)+'</div></details>'
 def drafts(records):
  return fold(records,'另有 '+str(len(records))+' 个课题进行中','ed-pending')
 def archives(records):
  return fold(records,'归档 · '+str(len(records))+' 项','ed-archived')
 for k,(name,cn,q,desc,focus) in topics.items():
  url='/research/'+k+'/'
  listing=[x for x in R.values() if x['field']==k and (x['kind'] in ('研究','文档','代码') or x['id'] in focus.split())]
  live=[r for r in listing if r['status'] not in ('In Progress','Archived')]
  pending=[r for r in listing if r['status']=='In Progress'];old=[r for r in listing if r['status']=='Archived']
  head=f'<img width="108" height="72" alt="" src="/v3/thumbs/{k}.svg">'
  queued.extend(pending);past.extend(old)
  if live:
   parts.append(f'<a class="ed-topic" href="{url}">{head}<div><small lang="zh-CN">{cn}</small><h2 lang="en">{name}</h2><p>{q}</p><span>{len(live)} available</span></div></a>')
  else:
   preparing.append(f'<a class="ed-topic ed-prep" href="{url}"><div><small lang="zh-CN">筹备中 · {cn}</small><h2 lang="en">{name}</h2></div></a>')
  details=f'<section class="ed-field"><div>{head}<span lang="zh-CN">{cn}</span></div><h1>{name}</h1><h2>{q}</h2><p>{desc}</p></section>'
  featured=[R[i]for i in focus.split() if R[i] in live]
  def group(title,rows,expl=''):
   return (f'<section class="ed-group"><h2>{title}</h2><div>'+('<p>'+expl+'</p>' if expl else '')+''.join(tile(r)for r in rows)+'</div></section>') if rows else ''
  if k=='ai':details+='<div class="v-tabs"><a href="/read/D07/#evidence">Compare the reviewers</a><a href="/read/D22/#evidence">Try historical search</a></div>'
  details+=group('Start here',featured)
  fresh=sorted([r for r in live if r['updated_date'] and r not in featured],key=lambda x:x['updated_date'],reverse=True)
  details+=group('Latest updates',fresh[:3])
  details+=group('More to read',[x for x in live if x not in featured+fresh[:3]])
  if not live:details+='<p class="v-note" lang="zh-CN">筹备中</p>'
  details+=drafts(pending)+archives(old)
  details+=f'<div class="v-tabs"><a href="/catalog/?field={k}">All projects in this field</a><a href="/research/">All six themes</a></div>'
  out[url]=(name+' · Tian Liao',details+notice())
 out['/research/']=('Research Intelligence Center · Tian Liao',intro+study_card+'<div class="ed-themes">'+''.join(parts)+'</div>'+drafts(queued)+archives(past)+''.join(preparing)+notice())
 return out
# About 2.0. Every claim reuses approved public wording or links to public work on this site.
ABOUT_WORK=('D07','D22','D09','D04','s3')
# Node centres for the wide (640x540) and narrow (360x620) map layouts, plus a two-line short label.
ABOUT_MAP={'healthcare':((150,118),(88,92),'Healthcare','& policy'),'ai':((490,118),(272,92),'AI &','technology'),
 'decisions':((320,262),(180,262),'Decision','science'),'health':((150,406),(88,432),'Health &','longevity'),
 'society':((490,406),(272,432),'Society &','geography'),'learning':((320,470),(180,560),'Education','& family')}
def about_links(R):
 """Curated cross-references between public projects in different themes, read from registry.json.
 The build later pads related_projects with similarity suggestions; those are not counted."""
 import json
 from collections import Counter
 from pathlib import Path
 curated={r['id']:r.get('related_projects') or [] for r in json.loads(Path('registry.json').read_text())}
 c=Counter()
 for r in R.values():
  if r.get('visibility')!='PUBLIC' or r['field'] not in topics:continue
  for o in curated.get(r['id'],[]):
   x=R.get(o)
   if x and x.get('visibility')=='PUBLIC' and x['field'] in topics and x['field']!=r['field']:
    c[tuple(sorted((r['field'],x['field'])))]+=1
 return c
def about_graph(links,top,layout,box,centre):
 edges=''
 for (a,b),n in sorted(links.items()):
  (x1,y1),(x2,y2)=ABOUT_MAP[a][layout],ABOUT_MAP[b][layout]
  # Bow each line sideways, away from the centre, so no line runs through a third theme.
  mx,my=(x1+x2)/2,(y1+y2)/2;dx,dy=x2-x1,y2-y1
  near=any(abs((x-x1)*dy-(y-y1)*dx)/(dx*dx+dy*dy)**.5<70 and 0<(x-x1)*dx+(y-y1)*dy<dx*dx+dy*dy for k,v in ABOUT_MAP.items() if k not in (a,b) for x,y in [v[layout]])
  bow=.38 if near else .16;nx,ny=-dy*bow,dx*bow
  if (mx+nx-centre[0])**2+(my+ny-centre[1])**2<(mx-nx-centre[0])**2+(my-ny-centre[1])**2:nx,ny=-nx,-ny
  cx,cy=mx+nx,my+ny
  edges+=f'<path class="ab-edge e-{a} e-{b}" d="M{x1} {y1}Q{cx:.0f} {cy:.0f} {x2} {y2}" stroke-width="{1.5+5*n/top:.1f}"/>'
 nodes=''
 for k,v in ABOUT_MAP.items():
  (x,y),l1,l2=v[layout],v[2],v[3]
  nodes+=f'<a class="ab-node n-{k}" href="/research/{k}/" aria-label="{h(topics[k][0])}"><circle cx="{x}" cy="{y}" r="58"/><text x="{x}" y="{y-3}">{l1}</text><text x="{x}" y="{y+19}">{l2}</text></a>'
 kind=('ab-wide','ab-narrow')[layout]
 return f'<svg class="{kind}" viewBox="0 0 {box[0]} {box[1]}" role="group" aria-label="Research interest map"><g class="ab-edges" aria-hidden="true">{edges}</g>{nodes}</svg>'
def about_map(R):
 live={k:sum(1 for x in R.values() if x['field']==k and x['status'] not in ('In Progress','Archived') and (x['kind'] in ('研究','文档','代码') or x['id'] in topics[k][4].split())) for k in topics}
 links=about_links(R);top=max(links.values(),default=1)
 rows=''.join(f'<li><a href="/research/{k}/"><strong>{h(topics[k][0])}</strong><span>{h(topics[k][2])}</span><small>{str(live[k])+' available' if live[k] else 'In preparation'}</small></a></li>' for k in ABOUT_MAP)
 # Only one layout is displayed; the other is display:none and leaves the tab order.
 graphs=about_graph(links,top,0,(640,540),(320,290))+about_graph(links,top,1,(360,640),(180,300))
 return f'''<section class="ab-section ab-map" id="map" aria-labelledby="ab-map-h"><div class="ab-head"><div class="v-label">Research map</div><h2 id="ab-map-h">Research interest map</h2>
 <p>Six research themes. A line joins two themes when their projects reference each other. Thicker lines mean more cross-references. Select a theme to open it.</p></div>
 <div class="ab-map-body"><figure>{graphs}<figcaption>Counted from the project registry that also feeds the library.</figcaption></figure><ul class="ab-themes">{rows}</ul></div></section>'''
def about_art():
 # Original decorative artwork: scattered observations resolve into one traced path.
 dots=''.join(f'<circle cx="{40+i%10*38}" cy="{40+i//10*42}" r="{3.4 if (i*7)%5==0 else 2.3}"/>' for i in range(60))
 return '''<svg class="ab-art" viewBox="0 0 420 300" aria-hidden="true" focusable="false"><g class="ab-dots">'''+dots+'''</g>
 <path class="ab-trace" d="M40 250C110 236 120 180 176 172S250 120 278 96 352 60 384 46"/>
 <g class="ab-stops"><circle cx="40" cy="250" r="7"/><circle cx="176" cy="172" r="7"/><circle cx="278" cy="96" r="7"/><circle class="ab-goal" cx="384" cy="46" r="11"/></g>
 <circle class="ab-ring" cx="384" cy="46" r="26"/></svg>'''
def about(R=None):
 if R is None:
  import json
  from pathlib import Path
  R={r['id']:r for r in json.loads(Path('registry.json').read_text())}
 path=[
 ('Environmental science','In environmental consulting, I learned to ask what a measurement captures and what it leaves out.','/methods/','How a denominator changes an answer'),
 ('Public affairs','My interest in public affairs centers on how a published policy becomes a practical decision.','/read/D04/','Three dates in a policy'),
 ('Data science','It matters to me that someone can question a prediction. In a co-authored project, I used SHAP to examine how features contribute to a classification.','/read/c14/','Explaining a classifier'),
 ('Pharmaceutical analytics','I moved into commercial analytics. A useful model lets another person change an assumption and follow the consequences.','/portfolio/','Try the pricing model'),
 ('Market access','I work on questions of U.S. pharmaceutical market access and payer analytics. I start with the policy wording, the population and the relevant dates.','/work/source-notes/','Reading public policy documents'),
 ('Artificial intelligence','An AI draft creates another job for a reader. I study how much verification takes and which errors remain.','/read/D07/','Evidence and review time'),
 ('Decision intelligence','My goal is to make it easy to see what would change a decision. I use comparisons at work and in the small choices of family life.','/lab/?lang=en','Open Decision Lab')]
 q=[('When is AI good enough?', '/read/D07/'),('What makes a good decision when the outcome is uncertain?','/lab/?lang=en'),('What happens when we optimize the wrong KPI?','/read/aP09/'),('How should we measure the value of innovation?','/read/H14/'),('Can AI reduce the cognitive burden of everyday life?','/read/D12/'),('Which past findings do we lose by searching only the latest report?','/read/D22/')]
 practice=[
 ('Data analysis','Trace a number to its population, its source and its denominator before comparing it.','/methods/','How a denominator changes an answer','<path d="M7 29V19M14 29V11M21 29V22M28 29V7"/>'),
 ('Applied AI','Measure what AI output costs to verify: finding evidence, checking judgments and recovering earlier findings.','/read/D07/','Evidence and review time','<rect x="7" y="7" width="22" height="22" rx="4"/><path d="M13 18h10M18 13v10"/>'),
 ('Decision science','Build models that let another person change an assumption and follow the consequences.','/portfolio/','Try the pricing model','<path d="M18 30V18L8 8M18 18 28 8"/><circle cx="18" cy="18" r="3"/>'),
 ('Research methods','Plan comparisons with statistical power in mind and keep measured values apart from assumptions.','/work/sample-size/','Plan a sample size','<circle cx="15" cy="15" r="9"/><path d="M22 22l8 8"/>'),
 ('Cross-disciplinary research','Carry questions across environmental science, public policy, pharmaceutical analytics and everyday decisions.','/research/','Research Intelligence Center','<circle cx="11" cy="18" r="6"/><circle cx="25" cy="18" r="6"/>')]
 principles=[
 ('Data sources','Use public information and illustrative examples. Link figures to their sources and note when they were checked.'),
 ('Reproducibility','Keep methods, assumptions and version history visible so a reader can repeat the comparison.'),
 ('Uncertainty','State the limits next to the result. Work in progress is labelled, and an outline is never presented as a finding.'),
 ('Independent thinking','Separate what a source says from how it is read, and test whether a conclusion holds when the denominator changes.'),
 ('AI-assisted research','AI can draft and search. A person checks the evidence against source records and reports how long the checking took.')]
 cards=''.join(f'<li class="ab-cap"><svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">{icon}</svg><h3>{t}</h3><p>{s}</p><a href="{u}">{n}</a></li>' for t,s,u,n,icon in practice)
 work=study_card+''.join(tile(R[i]) for i in ABOUT_WORK if i in R)
 rules=''.join(f'<li><h3>{t}</h3><p>{s}</p></li>' for t,s in principles)
 return ('''<section class="ed-about ab-hero"><div><div class="v-label">About me · 关于我</div><h1>Tian Liao <span lang="zh-CN">廖天</span></h1>
 <p class="ab-motto" lang="zh-CN" data-source-text="">用数据理解世界，用 AI 改善生活。</p>
 <p class="ab-motto-en" lang="en" data-source-text="">Understanding the world with data. Improving everyday life with AI.</p>
 <ul class="ab-pillars"><li>Data</li><li>Research</li><li>AI</li><li>Decision Science</li></ul>
 <p class="ab-intro">For about 13 years I’ve worked in analytics. My questions have moved from the environment to health policy and AI. I still start by asking where a number came from.</p>
 <nav class="ab-jump" aria-label="On this page"><a href="#practice">Areas of practice</a><a href="#map">Research map</a><a href="#work">Selected work</a><a href="#principles">Research principles</a><a href="#contact">Contact</a></nav></div>'''+about_art()+'''</section>
 <section class="ab-section" id="practice" aria-labelledby="ab-practice-h"><div class="ab-head"><div class="v-label">Practice</div><h2 id="ab-practice-h">Areas of practice</h2><p>Each area links to public work you can check.</p></div><ul class="ab-caps">'''+cards+'''</ul></section>
 '''+about_map(R)+'''
 <section class="ab-section" id="work" aria-labelledby="ab-work-h"><div class="ab-head"><div class="v-label">Projects</div><h2 id="ab-work-h">Selected work</h2><p>Previews come from the same project registry as the library, so each project is described in one place.</p></div><div class="ab-work">'''+work+'''</div><a class="v-link" href="/catalog/">Browse the library</a></section>
 <div class="ed-story"><section><h2>How my questions changed</h2><p>A path through my work and interests.</p></section><ol class="v-line">'''+''.join(f'<li><strong>{k}</strong><p>{s}</p><a href="{u}">{n}</a></li>'for k,s,u,n in path)+'''</ol></div>
 <section class="ab-section" id="principles" aria-labelledby="ab-principles-h"><div class="ab-head"><div class="v-label">Method</div><h2 id="ab-principles-h">Research principles</h2><p>How evidence is handled across the projects on this site.</p></div><ol class="ab-rules">'''+rules+'''</ol></section>
 <div class="ed-story"><h2>Education &amp; continuous learning</h2><p>Environmental science gave me a starting point. I keep learning by building small tests, from <a href="/read/c13/">continual learning with rotated digits</a> to <a href="/work/sample-size/">statistical power</a>. I share the questions that remain open alongside the methods I use.</p></div>
 <div class="ed-story"><h2>Life away from work</h2><p>As a father I’m drawn to questions we can explore together. Which rivers meet at the point in Pittsburgh? What does a steady pace feel like after the first turn? Some of our favorite activities have grown into the <a href="/family/" lang="zh-CN">家庭与生活</a> guides.</p></div>
 <section class="ed-story"><h2>Questions I’m exploring</h2><div>'''+''.join(f'<a class="v-row" href="{u}">{s}</a>'for s,u in q)+'</div></section>')

