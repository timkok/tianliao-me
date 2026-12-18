"""Explicit public search policy. Visibility alone never grants indexing."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET

LANDINGS = {'/', '/work/', '/research/','/research/homicide/', '/about/'}
DENY = 'noindex,nofollow,noarchive'

# Keep household studies out even when they qualify as public research.
HOUSEHOLD = frozenset({'fin','energy','travel','D11','D12','D17'})
FAMILY_ROUTES = ('/family/','/summer/','/swim/','/pittsburgh/','/southbound/',
                 '/energy/','/benefits/','/life/','/members/')

def candidate(r):
    return (r['visibility'] == 'PUBLIC' and r['status'] in ('Published','Research Note')
            and (r['kind'] == '研究' or r['status'] == 'Research Note')
            and r['reader'].startswith(('/read/','/work/','/methods/')))

def eligible(r):
    return (candidate(r) and r['topic'] != '生活' and r['id'] not in HOUSEHOLD
            and not r['url'].startswith(FAMILY_ROUTES))

def resolve(rows, ids):
    allowed = {r['id']:r['reader'] for r in rows if eligible(r)}
    if (not isinstance(ids, list) or any(not isinstance(i,str) or i not in allowed for i in ids)
            or len(set(ids)) != len(ids)):
        raise ValueError('Expected unique IDs of reviewed public, non-family research details')
    return LANDINGS.union(allowed[i] for i in ids)

def approved(rows):
    return resolve(rows, json.loads(Path('search-approvals.json').read_text()))

def emit(root, rows, origin):
    pages = approved(rows)
    tree = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for url in sorted(pages):
        ET.SubElement(ET.SubElement(tree, 'url'), 'loc').text = origin + url
    ET.indent(tree)
    ET.ElementTree(tree).write(root/'sitemap.xml', encoding='utf-8', xml_declaration=True)
    (root/'robots.txt').write_text('# Source: https://github.com/timkok/tianliao-me\nUser-agent: *\nDisallow: /members/\n\nSitemap: '+origin+'/sitemap.xml\n')
    return pages

def apply(doc, p, allowed, origin):
    for tag in doc.select('meta[name="robots"],meta[name="googlebot"],link[rel="canonical"],meta[property="og:url"]'):
        tag.decompose()
    if p not in allowed:
        for name in ('robots', 'googlebot'):
            doc.head.append(doc.new_tag('meta', attrs={'name': name, 'content': DENY}))
    doc.head.append(doc.new_tag('link', rel='canonical', href=origin+p))
    doc.head.append(doc.new_tag('meta', attrs={'property':'og:url', 'content':origin+p}))
