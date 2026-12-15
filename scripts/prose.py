"""One article metric for the public index, reading cards and editorial audit."""
import math,re
HAN=r'[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]'
LATIN=r"[A-Za-zÀ-ÿ]+(?:['’-][A-Za-zÀ-ÿ]+)*|\d+(?:[.,]\d+)*"
DATA={'/summer/','/summer/list/','/photo/','/time/','/live/','/pittsburgh/','/family/explore/'}
def measure(main,reader,status):
 paras=[]
 if main and (reader.startswith('/read/') or reader in ('/work/source-notes/','/work/review/','/methods/')):
  for p in main.find_all('p',recursive=False):
   classes=set(p.get('class',[]))
   if classes & {'disclosure','dates','eyebrow','v-note','ed-when'}:continue
   t=p.get_text(' ',strip=True)
   if t.startswith('资料截至 '):continue
   if p.find('a') and t==p.a.get_text(' ',strip=True):continue
   if 'lede' in classes and (not re.search(HAN,t) or t.startswith('方法笔记 ·') or t==main.h1.get_text(strip=True)):continue
   if t:paras.append(t)
 text='\n'.join(paras)
 zh=len(re.findall(HAN,text));other=len(re.findall(LATIN,text))
 count=zh+other
 minutes=math.ceil(zh/350+other/220) if count>300 and status not in ('In Progress','Interactive Tool') else None
 return count,minutes

def tidy(s,p,x):
 brand='廖天 | Tian Liao'
 label=re.sub(r'^Tian Liao · |(?: · 廖天)? [·|] Tian Liao$| · 廖天$','',s.title.get_text(strip=True))
 label=re.sub(r' [·|] Tian Liao$','',label)
 if p=='/portfolio/':label='Break-even model'
 s.title.string=(label+' · ' if p!='/' else '')+brand
 for m in s.select('meta[property="og:title"],meta[name="twitter:title"]'):m['content']=s.title.string
 if p.startswith('/read/'):
  if x['read_minutes'] and s.select_one('main .eyebrow'):
   s.select_one('main .eyebrow').append(' · 约 '+str(x['read_minutes'])+' 分钟')
  archived=False
  for t in s.select('main > p'):
   if t.text.startswith('资料截至 '):
    t.string=t.text.split('。')[0]
    archived=True
  for d in s.select('.dates'):
   if not x or x['url'] not in DATA:d.decompose()
  notices=s.select('main .disclosure')
  if notices:
   intro='个人研究提纲，尚无定稿或可引用的结论' if x['status']=='In Progress' else ('以假设情景演示方法' if x.get('data_type')=='example' else '仅依据公开资料与已公布的研究摘要')
   if any(t.name=='aside' for t in notices) or x['field']=='healthcare':
    intro+=('，仅代表个人观点，不代表雇主' if x['status']!='In Progress' else '，不代表雇主')
   if archived:intro='公开文件阅读示例，仅代表个人观点，不代表雇主，实际要求以最新原文为准'
   notices[0].string=intro+'。'
   for d in notices[1:]:d.decompose()
 if p not in DATA:
  for t in s.find_all(string=re.compile('最近核对日期 2026-12-13|Last checked 2026-12-13')):
   t.replace_with(re.sub(r'(?:最近核对日期|Last checked) 2026-12-13(?: · )?','',t))
