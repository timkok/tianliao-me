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


# Card label, headline, subhead and page description. This table never grants indexing.
LANDING_COPY = {
    '/': ('Portfolio', 'Making better decisions with data and AI.', '医药数据分析 · 决策科学 · 应用 AI',
          'Tian Liao’s research and interactive models in pharmaceutical analytics, decision science and applied AI. 廖天的研究笔记、数据可视化与互动模型。'),
    '/work/': ('Work', 'From evidence to decisions', '政策、数据与 AI 核验',
          'Explore payer policy, AI verification and break-even models through public evidence and worked examples. 从政策日期、问卷分母到定价模型。'),
    '/research/': ('Research', 'Research notes and interactive studies', '研究笔记与交互分析',
          'Compare results, inspect evidence and follow sources across Tian Liao’s research themes. 按主题浏览研究，比较结果并查阅原始来源。'),
    '/about/': ('About', 'From environmental consulting to pharmaceutical analytics', '从环境咨询到医药分析',
          'Follow Tian Liao’s work from environmental consulting to pharmaceutical analytics and AI. 了解廖天的职业路径、学习经历与研究问题。'),
}

def share_meta(doc, p):
    """Keep share metadata in sync with the final branded title and canonical artwork."""
    if p in LANDING_COPY:
        for tag in doc.select('meta[name="description"],meta[property="og:description"]'):
            tag['content'] = LANDING_COPY[p][-1]
    image = doc.select_one('meta[property="og:image"]')['content']
    description = doc.select_one('meta[name="description"]')['content']
    title = doc.title.string
    alt = LANDING_COPY[p][1] if p in LANDING_COPY else title
    fields = {'og:site_name':'廖天 | Tian Liao', 'og:image:alt':alt,
              'og:image:width':'1200', 'og:image:height':'630',
              'twitter:card':'summary_large_image', 'twitter:title':title,
              'twitter:description':description, 'twitter:image':image, 'twitter:image:alt':alt}
    for key, value in fields.items():
        attr = 'name' if key.startswith('twitter:') else 'property'
        for tag in doc.find_all('meta', attrs={attr:key}):
            tag.decompose()
        doc.head.append(doc.new_tag('meta', attrs={attr:key, 'content':value}))
