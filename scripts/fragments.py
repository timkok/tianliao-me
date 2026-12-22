"""One JSON file per change in changes/, so parallel PRs never edit the same line. Format: changes/README.md."""
from datetime import date
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]

def load(folder=root/'changes',legacy=root/'design/translations.json'):
 """Return (dated Chinese notes, every translation pair), or stop the build with the file at fault."""
 notes,pairs=[],[tuple(x) for x in json.loads(Path(legacy).read_text())]
 for f in sorted(Path(folder).glob('*.json')):
  def need(ok,why):
   if not ok:raise ValueError(f'changes/{f.name}: {why}')
  try:x=json.loads(f.read_text())
  except ValueError as e:need(False,f'invalid JSON ({e})')
  text=lambda v:isinstance(v,str) and bool(v.strip())
  need(isinstance(x,dict) and set(x)<={'date','zh','en','translations'},'use only date, zh, en and translations')
  need(all(text(x.get(k)) for k in ('date','zh','en')),'date, zh and en are required')
  need(re.fullmatch(r'\d{4}-\d\d-\d\d-[a-z0-9-]+',f.stem) and f.name.startswith(x['date']+'-'),'name the file <date>-<topic>.json with the same date')
  try:date.fromisoformat(x['date'])
  except ValueError:need(False,'date is not a real day')
  need(not re.search('[\u4e00-\u9fff]',x['en']),'en must be English')
  extra=x.get('translations',[])
  need(isinstance(extra,list) and all(isinstance(p,list) and len(p)==2 and all(map(text,p)) for p in extra),'translations must be [English, Chinese] pairs')
  for pair in [(x['en'],x['zh']),*map(tuple,extra)]:
   if pair in pairs:continue
   clash=next((p for p in pairs if p[0]==pair[0] or p[1]==pair[1]),None)
   need(not clash,f'{pair} conflicts with the existing translation {clash}')
   pairs.append(pair)
  notes.append((x['date'],x['zh']))
 return notes,pairs

notes,translations=load()
