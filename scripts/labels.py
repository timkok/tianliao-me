"""Data provenance for research cards and their destinations."""
from urllib.parse import urlsplit
notes={'本站实测汇总':'Published test summary','含情景假设':'Includes assumptions','公开资料推演':'Based on public inputs','拟用，暂无结果':'Planned, no findings','方法参考':'Method guide'}
notes.update({'实测运行时间，人工时薪为假设': 'Measured runtime, assumed hourly pay', '公开工资，辅导时间为估算': 'Published wages, estimated tutoring time', '公开税务示例，家庭现金流为模拟值': 'Published tax example, simulated household cash flow', '公开日记数据，节时比例为假设': 'Published diary data, assumed time savings', '公开租金，家庭预算为模拟值': 'Published rents, simulated household budgets', '公开人口预测，劳动参与率为情景假设': 'Published population projections, assumed participation rates', '公开工资，居住成本和跨城工资为假设': 'Published pay, assumed living costs and pay across cities'})
def is_study(x):
 return x and (x['kind'] in ('研究','代码') or x['status']=='Research Note' or x['access']=='资料摘读' or x['id'] in ('s2','s3','s6','s12','s15','s18','s27','v9','g61','c13','c14','c52','c61'))
def badges(x):
 if not is_study(x):return ('','')
 return tuple(badge_text(x,en) for en in (False,True))
def badge_text(x,en):
 k=x["data_type"]
 assert k in ("public","example")
 text={"public":("公开数据","Public data"),"example":("示例数据","Illustrative data")}[k][int(en)]
 note=x.get("data_note")
 return text+(' · '+(notes[note] if en else note) if note else '')
def label(s,x,en):
 a=s.new_tag('span',attrs={"class":"tl-data "+x['data_type']})
 a.string=badge_text(x,en)
 return a
def add(s,p,rows,rec,en):
 by_url={u:x for x in rows.values() for u in [x['reader'],x['url']]}
 def find(a):
  return rows.get(a.get('data-record')) or by_url.get(urlsplit(a.get("href","")).path)
 for a in s.select('.ed-item, .v-row[data-record], .ed-more a, .v-also a, .tl-case, .v-directory a.v-row'):
  x=find(a)
  if x and (is_study(x) or p.startswith('/research/') or a.has_attr('data-case')):
   block=a.select_one('strong')
   if block:block.insert_after(label(s,x,en))
   else:a.append(label(s,x,en))
 for a in s.select('.v-feature article,.example-run'):
  link=a.select_one('a[href]');slot=a.select_one('.v-label')
  if link and slot and find(link):slot.insert_after(label(s,find(link),en))
 if p in ('/catalog/all/','/work/projects/'):
  for a in s.select('main a[href]'):
   x=find(a)
   if is_study(x) and not a.select_one('.tl-data'):a.insert_after(label(s,x,en))
 for a in s.select('main.read li a[data-record]'):
  x=find(a)
  if is_study(x) and not a.parent.select_one('.tl-data'):a.insert_after(label(s,x,en))
 if is_study(rec) and s.h1 and (p.startswith('/read/') or rec['status']=='Research Note'):s.h1.insert_after(label(s,rec,en))
