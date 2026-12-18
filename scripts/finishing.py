"""Only public release notes. Each release must append an entry in this file."""
import pages

# Append public entries here in New York date order. See CHANGELOG.md.
entries=[
 ('2026-12-13', '整理项目目录，加入分类、关键词搜索和收藏。', 'catalog-search', 'feature', 'catalog', '目录搜索与收藏', 'Catalog search and bookmarks'),
 ('2026-12-13', '接入游泳配速、家庭用电、福利方案比较和互动模型。', 'models', 'feature', 'tools', '互动模型', 'Interactive models'),
 ('2026-12-13', '首页分为工作与研究、家庭与生活两个入口，保留文字版目录。', 'home-paths', 'ux', 'home', '首页双入口', 'Home sections'),
 ('2026-12-13', '为受限项目启用服务器端访问校验。', 'access', 'privacy', 'site', '访问校验', 'Access checks'),
 ('2026-12-13', '修正受限项目的跳转和返回路径。', 'redirects', 'fix', 'site', '返回路径', 'Return links'),
 ('2026-12-13', '整理作品、方法和来源笔记，加入暑期活动指南。', 'summer', 'content', 'summer', '暑期指南', 'Summer guide'),
 ('2026-12-13', '校订暑期活动条目，同步文字版和可下载指南。', 'summer-list', 'content', 'summer', '活动条目', 'Activity listings'),
 ('2026-12-13', '加入匹兹堡周末回顾及相关旅行入口。', 'pittsburgh', 'content', 'pittsburgh', '匹兹堡回顾', 'Pittsburgh weekend'),
 ('2026-12-13', '加入本地 PDF 工具，支持图片、文档合并和文字打印。', 'pdf', 'feature', 'pdf', '本地文件处理', 'Local PDF tools'),
 ('2026-12-13', '工具箱收录证件照、时间与农历、文字整理和样本量计算。', 'toolkit', 'feature', 'tools', '实用工具', 'Everyday tools'),
 ('2026-12-13', '上线纽约与广州天气、参考汇率及走势图。', 'weather', 'feature', 'live', '天气与汇率', 'Weather and exchange rates'),
 ('2026-12-13', '区分数据源响应异常和数据格式错误，读取失败时保留可用数据。', 'fallback', 'fix', 'live', '数据读取失败处理', 'Data fallback'),
 ('2026-12-13', '补充定时更新结果记录，便于识别刷新失败。', 'refresh', 'architecture', 'live', '刷新结果', 'Refresh status'),
 ('2026-12-13', '完善天气更新诊断，检查数据源跳转。', 'diagnostics', 'architecture', 'live', '天气诊断', 'Weather diagnostics'),
 ('2026-12-13', '合并两地天气请求，逐城校验返回数据。', 'requests', 'performance', 'live', '天气请求', 'Weather requests'),
 ('2026-12-13', '调整天气抓取与保存流程，避免重复更新。', 'dedup', 'performance', 'live', '避免重复刷新', 'Duplicate refreshes'),
 ('2026-12-13', '标明汇率折算来源，更新签证照依据，保留文字整理中的正常换行。', 'references', 'content', 'tools', '工具数据来源', 'Tool references'),
 ('2026-12-14', '统一中英文标识，整理研究中心、个人介绍和目录，支持分享暑期筛选条件。', 'identity', 'ux', 'site', '双语标识与分享', 'Branding and sharing'),
 ('2026-12-14', '研究中心默认展示已有内容，进行中课题可展开查看。调整阅读时间并加入外链检查。', 'studies', 'ux', 'research', '研究浏览', 'Browsing studies'),
 ('2026-12-14', '补充安全响应头和找不到页面时的搜索入口。家庭与工具页增加大字开关，暑期指南和工具箱提供微信海报。', 'headers', 'privacy', 'site', '安全与可读性', 'Security and readability'),
 ('2026-12-14', '家庭页合并中国足球、匹兹堡和中国数据地图的重复入口。阶段简报和研究笔记补列原始来源与待核数字，天气和汇率页减少加载时的布局跳动。', 'sources', 'content', 'family', '家庭入口与资料来源', 'Family links and sources'),
 ('2026-12-14', '在家庭页的亲子旅行和公开目录中加入《一路向南 · 南行手记》。', 'travel', 'content', 'family', '亲子旅行', 'Family travel'),
 ('2026-12-14', '《一路向南 · 南行手记》迁入本站。家庭页、目录和旧分享链接现在都能直达路书。', 'southbound', 'architecture', 'southbound', '路书迁移', 'Southbound migration'),
 ('2026-12-15', '统一中英文导航与联系入口，首页选取三个案例，研究卡片注明数据类型。阅读页使用英文地址，保留旧链接跳转。旅行指南改为通用示例。', 'navigation', 'ux', 'site', '双语导航', 'Bilingual navigation'),
 ('2026-12-15', '统一导航、研究来源标签和英文阅读地址，细化审核时间计算与收录范围。', 'routes', 'architecture', 'site', '阅读地址与收录', 'Reader URLs and indexing'),
 ('2026-12-15', '启用新版「廖天」标志和网站图标，修复 PDF 文件名切换和路书日期清除。', 'wordmark', 'fix', 'site', '标志与工具修复', 'Branding and tool fixes'),
 ('2026-12-15', '首页细节调整：标志放大，导航间距统一并加入悬停和当前页状态，两个入口卡片层级更清楚，手机首屏更紧凑。', 'layout', 'ux', 'home', '首页布局', 'Homepage layout'),
 ('2026-12-16', '带 ?lang= 的链接会记住所选语言，进入工作或家庭栏目后不再切回默认语言。', 'language', 'fix', 'site', '语言偏好', 'Language preference'),
 ('2026-12-16', '导航加入「工具箱」，首页增加第三个入口，直达 PDF、照片、时区和计算器等工具。', 'tools', 'feature', 'home', '工具箱入口', 'Toolbox shortcut'),
 ('2026-12-16', '首页「网站更新」改为自动显示最近五条更新记录，并链接到完整的更新记录。', 'recent', 'feature', 'home', '最近五条更新', 'Five latest updates'),
 ('2026-12-16', '首页工具箱下方加入常用工具链接：两地天气与汇率、PDF、证件照和中美时间。', 'shortcuts', 'ux', 'home', '常用工具', 'Popular tools'),
 ('2026-12-16', '首页三个入口的大标题跟随当前语言；价格模型的标题随滑块变化；页脚不再重复「工具箱」。', 'titles', 'fix', 'home', '标题与页脚', 'Headings and footer'),
 ('2026-12-18', '新增中英文凶杀案研究，比较全美与纽约市的案件数、占比及人口基准。', 'homicide', 'research', 'homicide', '美国与纽约市凶杀案研究', 'U.S. and NYC homicide study'),
 ('2026-12-18', '更新记录支持按月份浏览、双语搜索、筛选和分享，并显示更新条目统计。', 'timeline', 'feature', 'changelog', '更新记录时间轴', 'Changelog timeline'),
]
# Keep the original (date, text) API used by the home page.
changes=[(day,text) for day,text,*_ in entries]

def notes():
 from changelog import render
 return ('更新记录 · 廖天 | Tian Liao',render(entries))

large_pages={'/southbound/','/family/','/family/explore/','/tools/','/sales/','/live/','/time/','/pdf/','/photo/','/text/','/swim/','/energy/','/benefits/','/work/sample-size/','/summer/','/summer/list/','/life/','/lab/','/portfolio/'}

def enhance(s,p,en,fragment):
 if p=='/changelog/':
  s.head.append(fragment('<link rel="stylesheet" href="/v3/changelog.css"><script defer src="/v3/changelog.js"></script>'))
 if p in large_pages:
  s.head.append(fragment('<link rel="stylesheet" href="/v3/large.css"><script defer src="/v3/large.js"></script>'))
  label='Large text' if en else '大字模式'
  s.select_one('.tl-actions').insert(0,fragment(f'<button type="button" data-tl-large aria-pressed="false" title="{label}" aria-label="大字 · {label}"><span lang="zh-CN">大字</span></button>'))
 if p=='/tools/':
  s.select_one('.sharebar>div:last-child').append(fragment('<a class="tl-poster" href="/tools/poster.png" download="工具箱.png">下载微信海报</a>'))


def missing():
 # No path reflection, no indexable 200 route. Reuse the normal site search.
 return f"""<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>页面未找到 · 廖天 | Tian Liao</title>
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<link rel="icon" href="/v3/brand/tl.svg"><link rel="stylesheet" href="/v2/site.css">
<link rel="stylesheet" href="/v3/edition.css"><script defer src="/v2/site.js"></script><script defer src="/v3/contact.js"></script></head>
<body><a class="sr skip" href="#main">跳至内容</a>{pages.navigation('/404/',False,'/members/')}
<main id="main" class="v-page tl-missing"><strong>404</strong><h1>找不到这个页面。</h1><p lang="en">This page could not be found.</p>
<form role="search" data-missing-search><input aria-label="站内搜索" type="search" placeholder="搜索项目、研究或工具" maxlength="120" required><button type="submit">搜索</button></form>
<nav aria-label="常用入口"><a href="/">首页</a><a href="/tools/">工具箱</a><a href="/catalog/">全部目录</a></nav></main>
{pages.foot(False,'/members/')}</body></html>"""

