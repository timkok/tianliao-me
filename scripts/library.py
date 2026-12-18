"""Public lookup table for /library/. Personal favorites and history never leave the browser."""
import json

FIELDS = ('id','category','status','title_en','title_zh','description_en','description_zh','reader','thumbnail','read_minutes','field')

def href(r):
 # Same rule as the research tiles: external projects open their reviewed public reader page.
 return r['reader'] if r['url'].startswith('https:') else r['url']

def records(R):
 rows = []
 for r in R.values():
  assert r['visibility'] == 'PUBLIC', r['id']
  item = {k: r.get(k) for k in FIELDS}
  item['href'] = href(r)
  assert item['href'].startswith('/') and not item['href'].startswith(('/members', '//')), r['id']
  rows.append(item)
 return rows

def build(out, R):
 target = out/'library'/'records.js'
 target.parent.mkdir(parents=True, exist_ok=True)
 target.write_text('window.tlLibraryIndex=' + json.dumps(records(R), ensure_ascii=False, separators=(',',':')) + ';')
