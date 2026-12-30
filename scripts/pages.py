from html import escape as h
import contact
from urllib.parse import quote
from collections import Counter
icons={
'search':'M20.5 20.5 16 16 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
'moon':'M20 14a9 9 0 0 1-10-11A9.25 9.25 0 1 0 20 14Z',
'sun':'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
'menu':'M3 6h18M3 12h18M3 18h18',
'lock':'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
'analysis':'M3 3v18h18M7 16l4-6 4 3 6-9M7 20v-1M11 20v-5M15 20v-3M19 20v-8',
'home':'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
'sliders':'M3 6h4m4 0h10M3 12h12m4 0h2M3 18h6m4 0h8M7 4h4v4H7zM15 10h4v4h-4zM9 16h4v4H9z',
'reset':'M4 10a8 8 0 1 1 1.5 7M4 4v6h6',
'book':'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1ZM12 6v15',
'photo':'M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M16 8a1.5 1.5 0 1 0 .01 0Z',
'calendar':'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 14h1m4 0h1m-6 3h1',
'globe':'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
'close':'M5 5l14 14M5 19 19 5',
'tools':'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6',
'share':'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
def icon(i):return f'<svg class="vi i-{i}" viewBox="0 0 24 24" stroke-width="1.7" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{icons[i]}"/></svg>'
def primary(en,member,active=''):
 names=('Work','Research','Tools','Family','About','Private') if en else ('工作','研究','工具箱','家庭','关于','私人专区')
 urls=('/work/','/research/','/tools/','/family/','/about/',member)
 return ''.join('<a href="'+url+'"'+(' aria-current="page"' if active==url else '')+'>'+label+'</a>' for url,label in zip(urls,names))
popular_tools=(
 ('/live/','Weather and exchange rates','globe'),
 ('/pdf/','PDF tools','book'),
 ('/photo/','Photo sizing','photo'),
 ('/time/','Time zones','calendar'),
)
def tool_links(with_icons=False):
 return ''.join(f'<a href="{path}">{icon(symbol) if with_icons else ""}{name}</a>' for path,name,symbol in popular_tools)

def navigation(p,en,member):
 active='/research/' if p.startswith(('/research/','/read/','/lab/')) else '/family/' if p.startswith(('/family/','/summer/','/swim/','/southbound/','/pittsburgh/','/life/')) else '/work/' if p.startswith(('/work/','/portfolio/','/methods/')) else '/tools/' if p.startswith(('/tools/','/pdf/','/photo/','/text/','/live/','/time/','/energy/','/benefits/')) else p
 links=primary(en,member,active)
 search='Search projects' if en else '全站搜索'
 return f'''<div class="tl-bar"><div class="tl-row"><a class="tl-logo" href="/" aria-label="廖天 | Tian Liao"><img class="brand-paper" src="/v3/brand/bilingual.svg" alt="廖天 | Tian Liao" width="174" height="34"><img class="brand-night" src="/v3/brand/bilingual-inverse.svg" alt="廖天 | Tian Liao" width="174" height="34"></a>
 <nav id="tl-nav" aria-label="{'Main' if en else '主导航'}">{links}</nav>
 <div class="tl-actions"><button type="button" data-lang-toggle aria-label="{'中文 · 切换到中文' if en else 'EN · Switch to English'}">{'中文' if en else 'EN'}</button><button data-search aria-label="{search}" aria-keyshortcuts="Control+k Meta+k /" title="{search} (Ctrl / ⌘ K)">{icon('search')}</button><button data-dark aria-label="{'Dark mode' if en else '深色模式'}" aria-pressed="false">{icon('moon')}{icon('sun')}</button>
 <button data-menu aria-label="{'Menu' if en else '菜单'}" aria-controls="tl-nav" aria-expanded="false">{icon('menu')}{icon('close')}</button></div></div></div>
 <script defer src="/v3/lexicon.js"></script><script defer src="/v3/language.js"></script><dialog class="tl-search" aria-labelledby="tl-st"><div><b id="tl-st">{search}</b><button data-dismiss aria-label="{'Close' if en else '关闭'}">{icon('close')}</button></div><label>{icon('search')}<input type="search" maxlength="120" autofocus aria-label="{search}" placeholder="{'Search notes, tools and projects' if en else '搜索笔记、工具和活动'}"></label>
 <div data-shortcuts><strong>Popular tools</strong><div>{tool_links(with_icons=True)}</div></div>
 <div data-hits></div><span role="status" class="tl-search-status"></span>
 <a data-library href="/catalog/">{'All projects and filters' if en else '全部项目与筛选'}</a></dialog>'''
disclosure='<aside class="v-note">These are my personal views, based only on public information. They do not represent my employer. Examples use illustrative data.</aside>'
def foot(en,member):
 return f'''<footer class="tl-end"><a href="/">廖天 · Tian Liao</a><nav>{primary(en,member)}</nav><nav class="tl-utilities"><a href="/catalog/">{'Library' if en else '全部目录'}</a><a href="/changelog/">{'Changelog' if en else '更新记录'}</a></nav>{contact.footer(en)}</footer>'''
def updates(n=5):
 # The newest site changes, in English; language.js switches them to Chinese.
 import json,finishing
 from pathlib import Path
 english={zh:en for en,zh in json.loads(Path('design/translations.json').read_text())}
 items=[]
 for day,text in list(reversed(finishing.changes))[:n]:
  if text not in english:raise ValueError(('Changelog entry needs an English translation',text))
  items.append(f'<li><time datetime="{day}">{day}</time><span>{h(english[text])}</span></li>')
 return '<ol class="tl-updates">'+''.join(items)+'</ol><a href="/changelog/" class="v-link">All updates</a>'
def pages(R):
 def link(i,english=True):
  r=R[i];lang='en' if english else 'zh';u=h(r['url'])+('?lang=en' if i=='s2' and english else '')
  return f'''<a href="{u}" class="v-row" data-record="{i}"><span><strong>{h(r['title_'+lang])}</strong><small>{h(r['description_'+lang])}</small></span><span class="v-kind">{h(r["status"] if english else r['access'])}</span></a>'''
 groups=Counter(r['category'] for r in R.values())
 stats=''.join(f'<a href="/catalog/#{quote(k)}"><strong>{n}</strong> {k}</a>' for k,n in groups.items())
 latest=updates()
 def picks(k):return ''.join(link(x['id'],k=='research') for x in sorted(R.values(),key=lambda a:a.get('display_order',100)) if x['featured']==k)
 cards=f'''<div class="v-gates">
 <a href="/work/" class="v-gate"><img src="/work.svg" alt="" width="600" height="210"><span lang="zh-CN">{icon('analysis')} 工作与研究</span><strong data-en="Work &amp; Research" data-zh="工作与研究">Work &amp; Research</strong><p>Models, case studies and field notes</p></a>
 <a href="/family/" class="v-gate green"><img src="/family.svg" alt="" width="600" height="210"><span lang="zh-CN">{icon('home')} 家庭与生活</span><strong data-en="Family &amp; Life" data-zh="家庭与生活">Family &amp; Life</strong><p>Summer activities, family trips and everyday tools.</p></a>
 <a href="/tools/" class="v-gate tools"><img src="/tools.svg" alt="" width="600" height="210" loading="lazy"><span lang="zh-CN">{icon('tools')} 工具箱</span><strong data-en="Tools" data-zh="工具箱">Tools</strong><p>PDF, photos, time zones and calculators. Everything runs in your browser.</p></a><p class="tl-quicktools"><span>Popular tools</span>{tool_links()}</p></div>'''
 model=f'''<section class="v-experiment" id="experiment"><div class="v-flex"><div class="v-label">{icon('sliders')} Interactive model</div><span>Illustrative Example</span></div>
 <div class="v-exp-grid"><div><h2>What happens when you cut the price by 10%?</h2>
 <p>Fixed cost is $1,000. Each unit costs $30 to make and sells for $50. Try a different price.</p>
 <div class="v-price"><label for="v-slider">New unit price</label><output id="v-dollar" for="v-slider">$45</output></div>
 <input type="range" min="20" max="80" step="1" value="45" id="v-slider"><div class="v-flex"><span>$20</span><button id="v-reset">{icon('reset')} Reset</button><span>$80</span></div></div>
 <div class="v-plot"><h3>Break-even volume <span>· units</span></h3>
 <div class="v-bars" aria-live="polite"><label>Before <small>$50</small></label><svg viewBox="0 0 340 34" preserveAspectRatio="none" aria-hidden="true"><rect width="254" height="34" rx="3"/></svg><b>50</b>
 <label>After <small id="v-after">$45</small></label><svg viewBox="0 0 340 34" preserveAspectRatio="none" aria-hidden="true"><rect width="340" height="34" rx="3"/></svg><b id="v-count">67</b></div>
 <p id="v-answer" role="status">You need 17 more sales to cover the same fixed cost.</p><a class="v-link" id="v-full" href="/portfolio/?price=45#work">Explore full model</a></div></div></section>'''
 home=f'''<section class="v-intro"><div><h1>Making better decisions<br>with <em>data and AI.</em></h1><p lang="zh-CN">用数据理解世界，用 AI 改善生活。</p>
 <p>I work at the intersection of pharmaceutical market access, decision science and applied AI. Here I share the models I build, the questions I explore, and the tools my family uses.</p></div>
 <img src="/v2/surface.svg" width="610" height="350" alt=""></section>{cards}
 <div class="v-quick"><a href="#experiment">{icon('analysis')} Break-even model</a><a href="/summer/">{icon('calendar')} 一起过暑假 · 2027</a><a href="/live/">{icon('globe')} 两地天气与汇率</a><a href="/catalog/">{icon('book')} 全部目录</a></div>
 {model}
 <div class="v-columns"><section><div class="v-label">Work &amp; Research</div><h2>Flagship research</h2><div class="v-picks">{picks('research')}</div><a class="v-link" href="/work/">Explore the research</a></section>
 <section class="v-family" lang="zh-CN"><div class="v-label">Family &amp; Life</div><h2>家庭精选</h2><div class="v-picks">{picks('family')}</div><a class="v-link" href="/family/">浏览家庭与生活</a></section></div>
 <section class="v-directory"><div><h2>Explore all projects</h2><div class="v-stats">{stats}</div><a href="/catalog/" class="v-link">Search the library · 全部目录</a></div><div><h3>Site updates</h3>{latest}</div></section>
 <section class="v-me"><h2>About Tian</h2><p>I started in environmental consulting. Now I build models for decisions in pharmaceutical commercial analytics. At home, I put the same habit of comparing options to work on summer plans and swim splits.</p><a class="v-link" href="/about/">More about me</a></section>'''
 def lead(k,title,desc,art='work'):
  return f'<section class="v-lead"><div><div class="v-label">{k}</div><h1>{title}</h1><p>{desc}</p></div><img src="/{art}.svg" width="600" height="210" alt=""></section>'
 work=lead('Work &amp; Research','From evidence to decisions','I study U.S. pharmaceutical market access and payer analytics. These examples show how dates, denominators and the cost of review can change a decision.')+'''
 <div class="v-tabs"><a href="/portfolio/#work">Try the break-even model</a><a href="/work/projects/">Browse projects and code</a><a href="/about/">About Tian</a></div>
 <section class="v-feature"><h2>Flagship research</h2>
 <article><div><div class="v-label">Market access · Field note</div><h3>When does a policy change take effect?</h3><p>A payer announcement can precede the period it covers. I compare the document number, publication date and service window in public CMS records before assigning a change to a period.</p><a class="v-link" href="/work/source-notes/">Read the policy guide and sources</a></div>
 <div class="v-figure"><b>Three dates to check</b><ol><li>Publication <span>Which version?</span></li><li>Effective date <span>Final or proposed?</span></li><li>Application <span>Which service period?</span></li></ol><small>Reading framework · Historical documents do not establish current coverage.</small></div></article>
 <article><div><div class="v-label">AI research intelligence · Research note</div><h3>Can search recover earlier findings?</h3><p>For 20 fixed queries, I compared word counts in the latest report with the highest count across all versions of each project. Searching the archive recovered six more intended projects in the top three. Open the matching version and check its date before relying on it.</p><a class="v-link" href="/read/D22/">Read the experiment and limitations · 中文</a></div>
 <div class="v-figure"><b>Target project in the top three</b><label>Current report · 13 of 20<meter value="13" max="20"></meter></label><label>All versions · 19 of 20<meter value="19" max="20"></meter></label><small>The targets were known in advance. An abbreviation accounted for the miss. The later alias fix is excluded from these results.</small></div></article>
 <article><div><div class="v-label">Applied AI · Research note</div><h3>When is AI good enough?</h3><p>Two reviewers checked the same 161 judgments across 24 reports. Each round brought five more complete reports into agreement with the reference. Finding evidence took about 86–89% of review time. That makes source retrieval a candidate for testing before changing final review.</p><a class="v-link" href="/read/D07/">Read the study and evidence limits · 中文</a></div>
 <div class="v-figure"><b>Gain in agreement per judgment</b><label>Reviewer 1 · 8.07 percentage points<meter value="8.07" max="12"></meter></label><label>Reviewer 2 · 11.18 percentage points<meter value="11.18" max="12"></meter></label><small>Scale from 0 to 12 percentage points. Both reviewers used the same reports. Timings are available only by stage.</small></div></article>
 <article><div><div class="v-label">Research methodology · Illustrative example</div><h3>One sample, two different rates</h3><p>Of 50 returned surveys, 34 said yes, 6 said no and 10 skipped the question. Which denominator belongs in the headline?</p><a class="v-link" href="/methods/">See the counts and uncertainty bounds</a></div>
 <div class="v-figure"><b>Who counts in the denominator?</b><label>All 50 returned surveys · 68%<meter value="68" max="100"></meter></label><label>40 who answered · 85%<meter value="85" max="100"></meter></label><small>The 17-point gap comes entirely from excluding missing answers.</small></div></article>
 <article><div><div class="v-label">Applied AI · Illustrative example</div><h3>How long can review take?</h3><p>A faster draft still needs checking. Add the extra minutes of review and see when the apparent saving disappears. This example holds the quality standard fixed.</p><a class="v-link" href="/work/review/">Inspect the time log and assumptions</a></div>
 <div class="v-figure"><label for="v-min">Additional review time</label><input id="v-min" type="range" min="0" max="30" value="0"><output id="v-total" for="v-min" aria-live="polite" aria-atomic="true">+0 min · 50 min total. 10 min saved.</output><small>Manual work totals 60 minutes. The assisted example starts at 50. One task cannot establish general productivity.</small></div></article></section>'''
 work+='''<section class="v-summer example-run"><div><div class="v-label">Interactive case · Illustrative example</div><h2>How much volume makes up for a price cut?</h2><p>Cutting the unit price from $50 to $45 reduces the contribution per sale from $20 to $15. At $1,000 in fixed costs, the threshold rises from 50 to 67 units. The model assumes a constant cost per unit.</p><a class="v-link" href="/portfolio/?price=45#work">Change the assumptions</a></div><a href="/portfolio/?price=45#work"><img src="/v2/model.jpg" alt="Open the model with the $45 price and 67-unit threshold" loading="lazy" width="1348" height="926"></a></section>'''
 work+='<div class="v-columns"><section><h2>Models &amp; data visualization</h2>'+''.join(link(i) for i in ['s3','s27','g61','s2'])+'</section><section><h2>Predictive analytics</h2>'+link('c52')+link('c14')+'<h3>Research in progress</h3>'+link('air')+link('adil')+'</section></div>'+disclosure
 about=lead('About','Tian Liao','I’ve spent about 13 years in analytics, moving from environmental consulting into pharmaceutical commercial analytics.','work')+'''
 <section class="v-profile"><h2>Selected experience</h2><div><ol class="v-line">
 <li><strong>Environmental science &amp; consulting</strong><p>My path into analytics began in environmental consulting.</p></li>
 <li><strong>Data science</strong><p>One question that stayed with me is how to explain a prediction. My co-authored <a href="/read/c14/">SHAP project</a> looks at how features contribute to a classification.</p></li>
 <li><strong>Pharmaceutical analytics</strong><p>I moved into commercial analytics, where assumptions about cost, volume and adoption can change which option makes sense.</p></li>
 <li><strong>Market access</strong><p>My current interests include U.S. payer policy and how to interpret the evidence behind a change.</p></li>
 <li><strong>Applied AI &amp; decision intelligence</strong><p>I use small experiments to ask what changes when an AI-assisted draft goes through verification and revision.</p></li>
 <li><strong>Education &amp; continuous learning</strong><p>I learn by working through examples, from <a href="/read/c13/">continual learning on Rotated MNIST</a> to <a href="/methods/">survey methods</a>.</p></li></ol></div></section>
 <section class="v-profile"><h2>Professional interests</h2><p>Market access, payer analytics, commercial decision science and data visualization.</p></section>
 <section class="v-profile"><h2>Research interests</h2><p>How reliable is a forecast when we use only the data available at the time? How much review does AI-assisted research need? Explore the <a href="/read/R02/">backtesting outline</a> and <a href="/work/review/">review-time example</a>.</p></section>
 <section class="v-profile"><h2>Personal interests</h2><p>Swimming, walking through cities and planning family trips. I share the tools we use in <a href="/family/">家庭与生活</a>.</p></section>'''+disclosure
 family=lead('Family &amp; Life','家庭与生活','暑假选什么活动，出门看什么，游一趟要多久？把家里常用的指南和工具放在一起。','family')
 family+=f'''<section id="travel-guide" aria-labelledby="travel-heading">
  <div><h2 id="travel-heading">家庭旅行</h2><p>{icon('lock')}<span>打开后请输入家庭访问码。</span></p></div>
  <a href="https://journey-shelf-h7n5.tian-liao-4133.chatgpt.site/#guide" rel="noreferrer noopener nofollow">{icon('book')}<span><strong>互动路书</strong><small>查每天的路线和地图</small></span></a>
  <a href="https://journey-shelf-h7n5.tian-liao-4133.chatgpt.site/#album" rel="noreferrer noopener nofollow">{icon('photo')}<span><strong>大字相册</strong><small>看照片，读景点故事</small></span></a>
 </section>'''
 family+='''<section class="v-summer"><div><div class="v-label">暑期活动</div><h2>一起过暑假 · 2027</h2><p>先看已经公布日期的活动，再按城市、兴趣和年龄比较。往届资料单独标明。</p><div class="v-tabs"><a href="/summer/?f=dates">2027 已公布</a><a href="/summer/">浏览全部活动</a></div></div><a href="/summer/"><img loading="lazy" src="/v2/summer.jpg" width="1024" height="790" alt="打开暑期指南，按地点和活动类型筛选"></a></section>'''
 family+='<div class="v-columns family-groups">'
 pairs={
  'football':('中国足球','按赛季和球场比较主场上座人数，也可以打开联赛示例看排名。',[('g32','中国足球看台'),('g29','中国足球联赛（示例）')]),
  'weekend':('匹兹堡三河周末','沿三河看城市，带着三道双语观察题逛场馆，再对照周末行程。',[('s17','三河周末导览'),('travel','匹兹堡行程对照')]),
  'china':('中国数据地图','旅行前选两个省份，和孩子一起看同一年的总量与人均值，比较排序有什么变化。',[('g61','中国数据地图'),('atlas','中国数据地图阅读指南')])
 }
 def family_row(i):
  if i not in pairs:return link(i,False)
  name,intro,items=pairs[i]
  targets=''.join(f'<a href="{h(R[k]["url"])}" data-record="{k}">{label}</a>' for k,label in items)
  return f'<div class="v-row tl-pair"><div><strong>{name}</strong><small>{intro}</small><div class="tl-pair-links">{targets}</div></div></div>'
 for name,ids in [('教育与学习',['p1','p3','c51']),('体育运动',['s19','football']),('亲子旅行',['s30','weekend']),('城市探索',['china']),('家里的小工具',['s28','s29','s23','s24','s25','s26']),('家庭计划与账本',['s1','s16','s22'])]:
  family+='<section'+(' id="tools"' if name=='家里的小工具' else '')+'><h2>'+name+'</h2>'+''.join(family_row(i) for i in ids)+'</section>'
 family+='</div><div class="v-tabs"><a href="/summer/list/">暑期指南 · 文字版</a><a href="/summer/guide.pdf">下载暑期指南 PDF</a></div><p class="v-note">示例工具只在当前浏览器使用，请勿输入真实的财务、健康或儿童资料。活动日期及报名要求请以主办方当期简章为准。</p>'
 return {'/':('Tian Liao · Work & Research | 家庭与生活',home),'/about/':('About Tian Liao',about),'/work/':('Work & Research · Tian Liao',work),'/family/':('家庭与生活 · Tian Liao',family)}
