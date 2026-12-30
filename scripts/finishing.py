"""Only public release notes. Each release must append an entry in this file."""
from html import escape
from pathlib import Path
import pages

# Append in chronological order. Entries with the same date display together.
changes=[
 ('2026-12-13','整理项目目录，加入分类、关键词搜索和收藏。'),
 ('2026-12-13','接入游泳配速、家庭用电、福利方案比较和互动模型。'),
 ('2026-12-13','首页分为工作与研究、家庭与生活两个入口，保留文字版目录。'),
 ('2026-12-13','为受限项目启用服务器端访问校验。'),
 ('2026-12-13','修正受限项目的跳转和返回路径。'),
 ('2026-12-13','整理作品、方法和来源笔记，加入暑期活动指南。'),
 ('2026-12-13','校订暑期活动条目，同步文字版和可下载指南。'),
 ('2026-12-13','加入匹兹堡周末回顾及相关旅行入口。'),
 ('2026-12-13','加入本地 PDF 工具，支持图片、文档合并和文字打印。'),
 ('2026-12-13','工具箱收录证件照、时间与农历、文字整理和样本量计算。'),
 ('2026-12-13','上线纽约与广州天气、参考汇率及走势图。'),
 ('2026-12-13','区分数据源响应异常和数据格式错误，读取失败时保留可用数据。'),
 ('2026-12-13','补充定时更新结果记录，便于识别刷新失败。'),
 ('2026-12-13','完善天气更新诊断，检查数据源跳转。'),
 ('2026-12-13','合并两地天气请求，逐城校验返回数据。'),
 ('2026-12-13','调整天气抓取与保存流程，避免重复更新。'),
 ('2026-12-13','标明汇率折算来源，更新签证照依据，保留文字整理中的正常换行。'),
 ('2026-12-14','统一中英文标识，整理研究中心、个人介绍和目录，支持分享暑期筛选条件。'),
 ('2026-12-14','研究中心默认展示已有内容，进行中课题可展开查看。调整阅读时间并加入外链检查。'),
 ('2026-12-14','补充安全响应头和找不到页面时的搜索入口。家庭与工具页增加大字开关，暑期指南和工具箱提供微信海报。'),
 ('2026-12-14','家庭页合并中国足球、匹兹堡和中国数据地图的重复入口。阶段简报和研究笔记补列原始来源与待核数字，天气和汇率页减少加载时的布局跳动。'),
 ('2026-12-14','在家庭页的亲子旅行和公开目录中加入《一路向南 · 南行手记》。'),
 ('2026-12-14','《一路向南 · 南行手记》迁入本站。家庭页、目录和旧分享链接现在都能直达路书。'),
 ('2026-12-15','统一中英文导航与联系入口，首页选取三个案例，研究卡片注明数据类型。阅读页使用英文地址，保留旧链接跳转。旅行指南改为通用示例。'),
 ('2026-12-15','统一导航、研究来源标签和英文阅读地址，细化审核时间计算与收录范围。'),
 ('2026-12-15','启用新版「廖天」标志和网站图标，修复 PDF 文件名切换和路书日期清除。'),
 ('2026-12-15','首页细节调整：标志放大，导航间距统一并加入悬停和当前页状态，两个入口卡片层级更清楚，手机首屏更紧凑。'),
 ('2026-12-16','带 ?lang= 的链接会记住所选语言，进入工作或家庭栏目后不再切回默认语言。'),
 ('2026-12-16','导航加入「工具箱」，首页增加第三个入口，直达 PDF、照片、时区和计算器等工具。'),
 ('2026-12-16','首页「网站更新」改为自动显示最近五条更新记录，并链接到完整的更新记录。'),
 ('2026-12-16','首页工具箱下方加入常用工具链接：两地天气与汇率、PDF、证件照和中美时间。'),
 ('2026-12-16','首页三个入口的大标题跟随当前语言；价格模型的标题随滑块变化；页脚不再重复「工具箱」。'),
 ('2026-12-18','新增中英文凶杀案研究，比较全美与纽约市的案件数、占比及人口基准。'),
 ('2026-12-20','家庭页新增互动路书和大字相册入口，两者均需家庭访问码。'),
 ('2026-12-20','新增英文 AI Builder Portfolio，展示盲评设计和文本处理演示。'),
 ('2026-12-21','新增随笔专栏《写给未来》，首篇《历史发生的时候，只是一个普通的星期一》。'),
 ('2026-12-21','《写给未来》首篇的「人工智能的回应」增补了两句关于马尔克斯与现实的感想。'),
 ('2026-12-22','《写给未来》首篇新增附录《那一天，世界上发生了什么》，逐项核对两张图的时间和来源。'),
 ('2026-12-22','新增中英文个人数据研究《十三年的足迹》，只公开汇总后的位置和步数。'),
 ('2026-12-22','手机上的凶杀案研究页：页内链接更容易点按，交叉矩阵增加左右滑动提示，并先显示选中的一列。'),
 ('2026-12-26','首页新增搜索和项目目录入口。打开搜索即可使用常用工具，输入关键词后可用上下键选择结果。'),
 ('2026-12-26','目录搜索优先匹配大小写一致的项目编号，修正直接打开详情、最近访问和分类菜单的键盘操作。'),
 ('2026-12-26','首页精选研究、AI 作品与定价模型，工作和研究页面可直接跳到案例，工具箱新增 Tian AI Lab 公开目录。'),
 ('2026-12-26','定价模型可在本机比较情景并导出 CSV。阅读页新增目录、大字与双图对照，研究图表补全读屏说明。'),
 ('2026-12-26','暑期活动指南保留已失效的 PDF 出处，提供发布机构网站入口。'),
 ('2026-12-26','首页、工作、研究和关于页共用精简的本地双语词典，减少首次加载的数据量。'),
 ('2026-12-26','在目录详情中收藏项目，关闭后键盘焦点回到原项目。若项目已移出列表，则回到结果标题。'),
 ('2026-12-26','手机横竖屏下，页边、菜单和目录抽屉为屏幕缺口与手势区留出空间。'),
 ('2026-12-27','59 篇文章可中英文对读，切换选项放在目录与图表之前。英文版补全代码匹配条件，核验通过的项数按原文列出。'),
 ('2026-12-27','首次访问沿用浏览器首选的中文或英文。商业情景会说明哪一项年度收入更高。'),
 ('2026-12-27','手机上更容易点选图表标签，研究筛选、示例项目和农历生日选项也可完整显示。键盘可连续处理待办和报销。再次点击记录报销或填错金额时保留草稿。本机记录发生冲突时，可先导出再刷新。'),
 ('2026-12-27','证件照规格与文字整理提示可切换中英文，词典加载失败可以重试。'),
 ('2026-12-29','手机首页提前加载首屏的滨水插图。'),
]
def notes():
 dates=list(dict.fromkeys(day for day,_ in changes))
 assert dates==sorted(dates)
 body='<header class="tl-notes-intro"><h1>更新记录</h1><p>按纽约日期记录网站的内容与功能变化。</p></header>'
 for day in reversed(dates):
  items=''.join('<li>'+escape(item)+'</li>' for d,item in reversed(changes) if d==day)
  body+=f'<section class="tl-release"><h2><time datetime="{day}">{day}</time></h2><ul>{items}</ul></section>'
 return ('更新记录 · 廖天 | Tian Liao',body)

large_pages={'/southbound/','/family/','/family/explore/','/tools/','/sales/','/live/','/time/','/pdf/','/photo/','/text/','/swim/','/energy/','/benefits/','/work/sample-size/','/summer/','/summer/list/','/life/','/lab/','/portfolio/'}

def enhance(s,p,en,fragment):
 # Keep the two local demos in step with their versioned translation modules.
 if p in ('/lab/','/life/'):
  s.head.find('script',src='client.mjs')['src']='client.mjs?v=2'
  if p=='/lab/':
   s.head.find('link',href='style.css')['href']='style.css?v=2'
 if p in large_pages or p.startswith('/read/'):
  s.head.append(fragment('<link rel="stylesheet" href="/v3/large.css"><script defer src="/v3/large.js"></script>'))
  label='Large text' if en else '大字模式'
  s.select_one('.tl-actions').insert(0,fragment(f'<button type="button" data-tl-large aria-pressed="false" title="{label}" aria-label="大字 · {label}"><span lang="zh-CN">大字</span></button>'))
 if p=='/tools/':
  s.select_one('.sharebar>div:last-child').append(fragment('<a class="tl-poster" href="/tools/poster.png" download="工具箱.png">下载微信海报</a>'))


def tool_metadata(doc, path, record):
 """Fill gaps in public tool templates without changing index permissions or the release feed."""
 if path not in ('/life/', '/lab/', '/sales/', '/portfolio/'):
  return
 assert record and record['url']==path and record['visibility']=='PUBLIC',path
 existing=doc.head.find('meta',attrs={'name':'description'})
 lang=doc.html['lang'].split('-')[0]
 summary=existing['content'] if existing else record['description_'+lang]
 for attr,key,value in [('name','description',summary),
                        ('property','og:title',doc.title.string),
                        ('property','og:description',summary)]:
  if not doc.head.find('meta',attrs={attr:key}):
   doc.head.append(doc.new_tag('meta',attrs={attr:key,'content':value}))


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

