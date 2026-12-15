"""Explicit public search policy. Visibility alone never grants indexing."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET

LANDINGS = {'/', '/work/', '/research/', '/about/'}
DENY = 'noindex,nofollow,noarchive'

def approved(rows):
    approved_ids = json.loads(Path('search-approvals.json').read_text())
    eligible = {r['id']: r['reader'] for r in rows
                if r['visibility'] == 'PUBLIC' and r['status'] in ('Published','Research Note')
                and (r['kind'] == '研究' or r['status'] == 'Research Note')
                and r['reader'].startswith(('/read/','/work/','/methods/'))}
    if not isinstance(approved_ids, list) or any(i not in eligible for i in approved_ids):
        raise ValueError('Only explicitly reviewed public research details can be indexed')
    return LANDINGS.union(eligible[i] for i in approved_ids)

def emit(root, rows, origin):
    pages = approved(rows)
    tree = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for url in sorted(pages):
        ET.SubElement(ET.SubElement(tree, 'url'), 'loc').text = origin + url
    ET.indent(tree)
    ET.ElementTree(tree).write(root/'sitemap.xml', encoding='utf-8', xml_declaration=True)
    (root/'robots.txt').write_text('User-agent: *\nDisallow: /members/\n\nSitemap: '+origin+'/sitemap.xml\n')
    return pages

def apply(doc, p, allowed, origin):
    for tag in doc.select('meta[name="robots"],meta[name="googlebot"],link[rel="canonical"],meta[property="og:url"]'):
        tag.decompose()
    if p not in allowed:
        for name in ('robots', 'googlebot'):
            doc.head.append(doc.new_tag('meta', attrs={'name': name, 'content': DENY}))
    doc.head.append(doc.new_tag('link', rel='canonical', href=origin+p))
    doc.head.append(doc.new_tag('meta', attrs={'property':'og:url', 'content':origin+p}))
