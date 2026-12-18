"""Run python study.py data.js with pandas scipy numpy openpyxl installed.
Place 2021–2025 CDE SHR text in raw/shr-YYYY.txt. Use NYPD supplementary-homicide-report-cyYYYY.xlsx as nYYYY.xlsx.
Census Vintage 2025 files: nc-est2025-sr11h.xlsx as pop.xlsx and cc-est2025-alldata-36.csv as ny.csv.
"""
import openpyxl,pandas as pd,numpy as np
from scipy.stats import binom,hypergeom,binomtest
a=[]
for y in range(2021,2026):
 rows=list(openpyxl.load_workbook(f'n{y}.xlsx',read_only=True,data_only=True).active.iter_rows(max_row=800,max_col=26,values_only=True))
 j=next(i for i,r in enumerate(rows) if 'VICTIM RACE' in r)
 for r in rows[j+1:]:
  if any(r):a.append([y,r[0],r[5],r[9],r[14],r[16],r[17],r[12],r[11],r[3]])
d=pd.DataFrame(a,columns='y id b v o r s age status precinct'.split())
p=pd.read_csv('ny.csv',encoding='latin1')
p['b']=p.COUNTY.map({5:'BRONX',47:'BROOKLYN',61:'MANHATTAN',81:'QUEENS',85:'STATEN ISLAND'})
p=p[p.b.notna() & (p.YEAR>=3)&(p.AGEGRP==0)].copy()
p['y']=p.YEAR+2018
for code in ['NHAA','NHNA','NHBA','NHWA','H']:p[code]=p[code+'_MALE']+p[code+'_FEMALE']
p['api']=p.NHAA+p.NHNA
p['prob']=p.api/p.TOT_POP
g=p.groupby('b')[['TOT_POP','api','NHBA','NHWA','H']].sum();g.loc['NYC']=g.sum()
import json,sys
from collections import Counter,defaultdict
from scipy.stats import fisher_exact
# Category order B W H A I unknown
m=dict(zip(['BLACK','WHITE','BLACK HISPANIC','WHITE HISPANIC','ASIAN / PACIFIC ISLANDER','AMERICAN INDIAN/ALASKAN NATIVE'],[0,1,2,2,3,4]))
def relation(x):
 if pd.isna(x) or not str(x).strip() or x in ('UN','UNKNOWN RELATIONSHIP'):return 2
 if x in ('STRANGER','ST'):return 1
 return 0
ny=[(y,m.get(o,5),m.get(v,5),relation(r),b) for y,o,v,r,b in d[['y','o','v','r','b']].values]
u=[]; audit=Counter()
def code(r,e):return 2 if e=='H' else dict(B=0,W=1,A=3,P=3,I=4)[r]
for y in range(2021,2026):
 for x in open(f'raw/shr-{y}.txt'):
  if x[3:5]=='GM' or x[70]!='A' or x[89:91] in ('80','81') or x[74]!='A':continue
  audit[y,0]+=1
  if x[78] not in 'BWAPI' or x[83] not in 'BWAPI':continue
  audit[y,1]+=1
  if x[79] not in 'HN' or x[84] not in 'HN':continue
  u.append((y,code(x[83],x[84]),code(x[78],x[79]),relation(x[87:89]),x[3:10]))
def pack(a):
 return [[*k,n] for k,n in sorted(Counter(x[:4] for x in a).items())]
def test(a):
 g=defaultdict(list)
 for y,o,v,r,b in a:
  if r==1:g[b].append((o==0,v==3))
 z=[1];k=n=0
 for a in g.values():
  if len(a)<2:continue
  b=sum(i for i,j in a);c=sum(j for i,j in a);k+=a.count((True,True));n+=b
  if b*c:z=np.convolve(z,hypergeom.pmf(np.arange(min(b,c)+1),len(a),c,b))
 return [n,k,round(float(np.arange(len(z))@z),2),round(float(sum(z[k:])),4)]
q=d[d.r=='STRANGER'].copy()
q['api']=q.v.eq('ASIAN / PACIFIC ISLANDER')
q=q.sort_values('api',ascending=False).drop_duplicates(['y','id'])
t=[(y,m[o],m[v],1,(y,b)) for y,o,v,b in q[['y','o','v','b']].values]
years=range(2021,2026)
p['ind']=p.NHIA_MALE+p.NHIA_FEMALE
npop=p.groupby('y')[['TOT_POP','NHBA','NHWA','H','api','ind']].sum().values.tolist()
l=list(openpyxl.load_workbook('pop.xlsx',data_only=True).active.values)
upop=[[l[i][j]+(l[24][j] if i==23 else 0) for i in (4,21,20,32,23,22)] for j in range(3,8)]
inc=d.drop_duplicates(['y','id'])
counts=[[int((inc.y==y).sum()),int(((inc.y==y)&inc.o.isin(m)).sum())] for y in years]
audit=[[audit[y,0],audit[y,1]] for y in years]
byyear=[[sum((inc.y==y)&(inc.o.map(m)==i)) for i in range(5)] for y in years]
out=dict(byyear=byyear,us=pack(u),ny=pack(ny),pop=[upop,npop],checks=[test(u),test(t)],inc=counts,coverage=audit)
print(out['checks'],counts,audit)
for a in (u,ny):
 print(len(a),Counter(x[3] for x in a),Counter(x[1] for x in a))
 for y in years:print(y,Counter(x[3] for x in a if x[0]==y))
 for st in (False,True):
  rows=[]
  for gs in [(0,),(1,2)]:
   vs=[v for _,o,v,r,_ in a if o in gs and (not st or r==1)]
   rows.append([vs.count(3),len(vs)-vs.count(3)])
  print(rows,fisher_exact(rows))
assert (len(u),len(ny),len(inc),len(t))==(26152,2008,1940,200)
assert sum(x[3]==1 for x in u)==3295
assert sum(row[1] for row in counts)==1446
assert sum(x[3]==1 for x in ny)==206
open(sys.argv[1],'w').write('const DATA='+json.dumps(out,separators=(',',':'))+';')
