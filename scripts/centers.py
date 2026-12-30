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
study_card = '<a class="study-card study-link" href="/research/homicide/"><img width="144" height="84" src="/research/homicide/cover.png" alt="" aria-hidden="true"><span><small>FBI · NYPD · Census / 2021–2025</small><strong>The Denominator Matters</strong><span>Explore U.S. and NYC homicide data by count, share and population.</span></span></a>'

footprint_link = '''<a class="study-link" href="/footprint/">
 <svg aria-hidden="true" viewBox="0 0 144 84" fill="none">
  <rect width="144" height="84" rx="6" fill="#154857"/>
  <path d="M5 61Q34 43 31 18T87 13T139 53" stroke="#67aeaf" stroke-width="1.6" stroke-dasharray="4 6"/>
  <g fill="#f4cb97" transform="translate(36 26) rotate(-15 14 26)">
   <path d="M6 35C5 23-2 21 1 9S19-3 23 8S18 24 19 34Z M6 39h13v6Q19 51 12 51T6 45Z"/>
  </g>
  <g fill="#a9e1d6" transform="translate(76 8) rotate(16 14 26)">
   <path d="M20 35C21 23 28 21 25 9S7-3 3 8S8 24 7 34Z M7 39h13v6Q20 51 13 51T7 45Z"/>
  </g>
 </svg><span><small>Personal data / 2013–2026</small><strong>Thirteen Years of Footprints</strong><span>Follow changes in places and daily steps over time.</span></span></a>'''

def page_info():
 return {'/research/homicide/':('The Denominator Matters: Understanding U.S. Homicide Data Beyond the Headlines','凶杀案中的分母：当分母改变，结论会变吗？','Explore 2021–2025 U.S. and NYC homicide records by year, relationship and population baseline. 美国与纽约市凶杀案交互研究。'),'/changelog/':('Changelog','更新记录','网站更新记录 · Site changes'),'/research/':('Research Intelligence Center','研究中心','knowledge library topics 研究主题'),**{'/research/'+k+'/':(v[0],v[1],v[2]) for k,v in topics.items()},'/family/explore/':('City walks and museums','城市与博物馆探索','亲子旅行 城市地图 博物馆')}
def tile(r,en=True):
 title=h(r['title_en' if en else 'title_zh']); sub=h(r['description_en' if en else 'description_zh'])
 if en and ' · '+title in sub:sub=h(r['title_zh'])
 return f'''<a class="ed-item" data-record="{r['id']}" href="{h(r['reader'] if r['url'].startswith('https:') else r['url'])}"><img width="96" height="64" src="{r['thumbnail']}" loading="lazy" alt=""><span><small>{h(r['status'] if en else r['access'])}{(' · '+str(r['read_minutes'])+(' min' if en else ' 分钟')) if r.get('read_minutes') else ''}</small><strong>{title}</strong><span>{sub}</span></span></a>'''
def selected_work():
 """Small data marks repeat the adjacent example, each link goes straight to its controls."""
 def panel(kind,href,art,label,title,summary):
  return f"""<a class="sample-{kind}" href="{href}">
  <svg viewBox="0 0 92 76" aria-hidden="true">{art}</svg>
  <span><small>{h(label)}</small><strong>{h(title)}</strong><span>{h(summary)}</span></span>
  <svg class="sample-next" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 12H21M14 5l7 7-7 7"/></svg></a>"""
 # D22 counts are shared with the interactive figure in the note.
 current,historical,total=notes['D22'][4:7]
 hits=''.join(f'<circle cx="{10+8*(i%10)}" cy="{13+12*(i//10)+36*j}" r="3.3" fill="currentColor" opacity="{1 if i<count else .18}"/>' for j,count in enumerate([current,historical]) for i in range(total))
 matrix=''.join(f'<rect x="{14+13*i}" y="{7+13*j}" rx="2" width="10" height="10" fill="currentColor" opacity="{.12 if i==j else 1 if i==0 else .58}"/>' for i in range(5) for j in range(5))
 prices='<path d="M8 66h76" stroke="currentColor" stroke-width="1.5"/><rect x="20" y="22.5" width="20" height="37.5" rx="2" fill="currentColor" opacity=".55"/><rect x="51" y="9.75" width="20" height="50.25" rx="2" fill="currentColor"/>'
 return ('<section class="tl-selected" aria-labelledby="selected-work"><h2 id="selected-work">Selected work</h2><div>'+
  panel('search','/read/D22/#evidence',hits,'Research Note','Searching past reports','Adding older reports raised top-three hits from 13 to 19 in 20 searches.')+
  panel('review','/ai-builder/',matrix,'AI Builder Portfolio','Peer review for AI','Inspect the order of 20 reviews across five AI proposals.')+
  panel('pricing','#experiment',prices,'Interactive model','The price of a discount','50 or 67 units to break even? Try changing the price.')+
  '</div></section>')

def home(R,m):
 from pages import icon
 def picks(k):return ''.join(tile(x,k=='research') for x in sorted(R.values(),key=lambda r:r.get('display_order',90)) if x['featured']==k)
 root=Soup(m,'html.parser')
 def html(t):return Soup(t,'html.parser')
 root.select_one('.v-intro').replace_with(html('''<section class="v3-hero">
 <div><h1><span lang="zh-CN">廖天</span> Tian Liao</h1>
 <p lang="zh-CN">用数据理解世界，用 AI 改善生活。</p>
 <p class="v3-motto">Making better decisions with <em>data and AI.</em></p>
 <p class="v3-intro">Pharmaceutical analytics · Decision science · Applied AI</p></div>
 <picture><source media="(max-width:760px)" srcset="/work.svg"><img src="/v3/ridge.svg" width="720" height="376" fetchpriority="high" alt=""></picture></section>'''))
 root.select_one('.v3-hero>div').append(html(f'''<div class="tl-find">
 <a href="/catalog/" data-open-library aria-haspopup="dialog">{icon('search')}<span>Search this site</span><kbd aria-hidden="true">Ctrl / ⌘ K</kbd></a>
 <a href="/catalog/"><span>All projects</span><span aria-hidden="true">→</span></a></div>'''))
 root.select_one('.v3-hero').insert_after(html(selected_work()))
 for el,label in zip(root.select('.v-gate'),['Explore work','走进家庭','Open tools']):
  el.append(html('<span class="ed-go">'+label+'</span>'))
 root.select_one('.v-gate:not(.green) p').string='Market access, AI and decision models'
 root.select_one('.v-quick').decompose()
 root.select_one('.v-plot').insert(0,html('<output id="v3-delta" for="v-slider">34% more sales required</output>'))
 root.select_one('.v-columns').replace_with(html(f'''<div class="v-columns ed-columns">
 <section><div class="v-label">Research</div><h2>Featured research</h2><div class="v-picks">{study_card}{footprint_link}{picks('research')}</div><a class="v-link" href="/research/">Research Intelligence Center</a></section>
 <section class="v-family" lang="zh-CN"><div class="v-label">Family &amp; Life</div><h2>家庭精选</h2><div class="v-picks">{picks('family')}</div><a class="v-link" href="/family/">浏览家庭与生活</a></section></div>'''))
 directory=root.select_one('.v-directory')
 directory.insert_before(html('<section data-source-text lang="zh-CN"><div class="v-label" lang="en">Letters to the Future</div><h2><a class="v-link" href="/future/">写给未来</a></h2><a class="v-row" href="/future/2026-12-21/">2026.12.21　历史发生的时候，只是一个普通的星期一</a></section>'))
 directory.h2.string='Case notes'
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
 intro='''<section class="ed-research"><div><div class="v-label">Research · 研究中心</div><h1>Research Intelligence Center</h1><p>Start with a research note, a worked example or a reading guide. Follow the evidence back to the original question.</p><div class="v-tabs"><a href="#themes">Browse by topic</a><a href="/catalog/?type=研究">Browse the library</a><a href="/lab/">Decision Lab</a><a href="/work/">Professional work</a></div></div></section>'''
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
   parts.append(f'<a class="ed-topic" href="{url}">{head}<div><h3 data-en="{h(name)}" data-zh="{h(cn)}">{name}</h3><p>{q}</p><span>{len(live)} available</span></div></a>')
  else:
   preparing.append(f'<a class="ed-topic ed-prep" href="{url}">{head}<div><h3 data-en="{h(name)}" data-zh="{h(cn)}">{name}</h3><span>筹备中</span></div></a>')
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
 guides='<section class="tl-comparisons"><h2>Explore a comparison</h2><div>'+''.join(
  f'<a href="/read/{key}/#evidence"><strong>{title}</strong><span>{summary}</span></a>' for key,title,summary in [
   ('D22','Searching past reports','Latest report or all versions?'),
   ('D07','Reviewing AI outputs','How much did agreement improve?'),
   ('D09','Transit safety','Do counts and rates move together?')])+'</div></section>'
 themes='<section id="themes"><h2>Research themes</h2><div class="ed-themes">'+''.join(parts+preparing)+'</div></section>'
 features='<div class="tl-studies">'+study_card+footprint_link+'</div>'
 out['/research/']=('Research Intelligence Center · Tian Liao',intro+features+guides+themes+drafts(queued)+archives(past)+notice())
 return out
def about():
 path=[
 ('Environmental science','In environmental consulting, I learned to ask what a measurement captures and what it leaves out.','/methods/','How a denominator changes an answer'),
 ('Public affairs','My interest in public affairs centers on how a published policy becomes a practical decision.','/read/D04/','Three dates in a policy'),
 ('Data science','It matters to me that someone can question a prediction. In a co-authored project, I used SHAP to examine how features contribute to a classification.','/read/c14/','Explaining a classifier'),
 ('Pharmaceutical analytics','I moved into commercial analytics. A useful model lets another person change an assumption and follow the consequences.','/portfolio/','Try the pricing model'),
 ('Market access','I work on questions of U.S. pharmaceutical market access and payer analytics. I start with the policy wording, the population and the relevant dates.','/work/source-notes/','Reading public policy documents'),
 ('Artificial intelligence','An AI draft creates another job for a reader. I study how much verification takes and which errors remain.','/read/D07/','Evidence and review time'),
 ('Decision intelligence','My goal is to make it easy to see what would change a decision. I use comparisons at work and in the small choices of family life.','/lab/?lang=en','Open Decision Lab')]
 q=[('When is AI good enough?', '/read/D07/'),('What makes a good decision when the outcome is uncertain?','/lab/?lang=en'),('What happens when we optimize the wrong KPI?','/read/aP09/'),('How should we measure the value of innovation?','/read/H14/'),('Can AI reduce the cognitive burden of everyday life?','/read/D12/'),('Which past findings do we lose by searching only the latest report?','/read/D22/')]
 return '''<div class="tl-bio"><section class="ed-about"><div class="v-label">About me · 关于我</div><h1>Tian Liao <span lang="zh-CN">廖天</span></h1>
 <p>For about 13 years I’ve worked in analytics. My questions have moved from the environment to health policy and AI. I still start by asking where a number came from.</p></section>
 <nav class="tl-places" aria-label="On this page"><a href="#path">Career path</a><a href="#learning">Learning</a><a href="#interests">Personal interests</a><a href="#questions">Questions I’m exploring</a><a href="#contact">Contact</a></nav></div>
 <div id="path" class="ed-story"><section><h2>How my questions changed</h2><p>A path through my work and interests.</p><a class="v-link" href="/work/">Professional work</a><a class="v-link" href="/ai-builder/">AI Builder Portfolio</a></section><ol class="v-line">'''+''.join(f'<li><strong>{k}</strong><p>{s}</p><a href="{u}">{n}</a></li>'for k,s,u,n in path)+'''</ol></div>
 <div class="ed-story" id="learning"><h2>Education &amp; continuous learning</h2><p>Environmental science gave me a starting point. I keep learning by building small tests, from <a href="/read/c13/">continual learning with rotated digits</a> to <a href="/work/sample-size/">statistical power</a>. I share the questions that remain open alongside the methods I use.</p></div>
 <div class="ed-story" id="interests"><h2>Life away from work</h2><p>As a father I’m drawn to questions we can explore together. Which rivers meet at the point in Pittsburgh? What does a steady pace feel like after the first turn? Some of our favorite activities have grown into the <a href="/family/" lang="zh-CN">家庭与生活</a> guides.</p></div>
 <section class="ed-story" id="questions"><h2>Questions I’m exploring</h2><div>'''+''.join(f'<a class="v-row" href="{u}">{s}</a>'for s,u in q)+'</div></section>'+notice()

