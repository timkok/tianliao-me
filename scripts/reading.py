"""Accessible comparisons and on-page navigation for existing published material."""
from html import escape as h
from centers import notes

# These explanations describe the two measures from each note. Keep the numbers
# and the units in the note's source tuple, shared with the home-page data marks.
CONTEXT = {
    'D22': [
        ('Latest reports only. The target reached the top three in {} of the 20 fixed searches.',
         '只检索最新报告，20 次固定查询有 {} 次让目标进入前三名。'),
        ('Search all versions, using the highest term frequency for each project. The target reached the top three in {} of 20 searches.',
         '按每个项目所有版本中的最高词频排序，20 次固定查询有 {} 次让目标进入前三名。')],
    'D07': [
        ('After the first review, agreement with the reference judgments rose by {} percentage points.',
         '复核者一核查后，单项判断与参考结果的一致率提高了 {} 个百分点。'),
        ('After the second independent review, agreement rose by {} percentage points from the same baseline.',
         '复核者二独立核查后，一致率相对同一基线提高了 {} 个百分点。')],
    'D12': [
        ('The four kinds of activity appeared on {}% of diary days. Each diary has the same unit, one day.',
         '四类事务出现在 {}% 的日记中。这项指标按日记天数统计。'),
        ('Days with at least one hour of these activities accounted for {}% of the time spent on them.',
         '这类事务用时至少一小时的日子，占这些事务总用时的 {}%。')],
    'D09': [
        ('The combined count for the two incident categories rose by {}% before adjusting for ridership.',
         '不考虑乘次变化，两类案件的合计件数上升了 {}%。'),
        ('The rate per ride fell by {}% over the same period. Counts and rates answer different questions.',
         '在同一个时间窗口内，每乘次发生率下降了 {}%。总件数和发生率回答的问题不同。')],
    'D20': [
        ('In the same-city simulation, Michigan’s net present value is ${} higher than NJIT’s.',
         '同城模拟中，密歇根相对 NJIT 的净现值高出 {} 美元。'),
        ('In the San Francisco and New York simulation, Michigan’s net present value is ${} lower than NJIT’s.',
         '旧金山与纽约的模拟情景下，密歇根相对 NJIT 的净现值低 {} 美元。')]
}


def comparison(key):
    q, story, a, b, left, right, limit, unit, warning, source = notes[key]
    signed = min(left, right) < 0
    origin = 250 if signed else 0
    rows = []
    for j, (label, value) in enumerate(((a, left), (b, right))):
        assert limit > 0 and abs(value) <= limit
        number = f'{abs(value):,}'
        en, zh = (h(t.format(number)) for t in CONTEXT[key][j])
        if not j:
            first = zh
        sign = ('−' if value < 0 else '+') if signed else ''
        zh_value = sign + number + unit
        en_value = sign + {'次':number+' / '+str(limit), ' 个百分点':number+' pp',
                           '%':number+'%', ' 美元':'$'+number}[unit]
        width = (500-origin)*abs(value)/limit
        x = origin-width if value < 0 else origin
        rows.append(f'''<button type="button" aria-pressed="{str(j == 0).lower()}" data-figure="{value}"
            data-explain-en="{en}" data-explain-zh="{zh}" disabled>
            <span class="figure-label">{h(label)}</span>
            <b data-source-text data-value-en="{en_value}" data-value-zh="{zh_value}">{zh_value}</b>
            <svg viewBox="0 0 500 14" preserveAspectRatio="none" aria-hidden="true">
             <rect width="500" height="14" rx="3"/>
             <rect x="{x:.2f}" y="0" width="{width:.2f}" height="14" rx="3"/>
             <path d="M250 0V14" opacity="{int(signed)}"/>
            </svg></button>''')
    return f'''<section class="ed-viz" id="evidence" aria-labelledby="figure-heading">
    <h2 id="figure-heading">{h(q)}</h2><p>{h(story)}</p>
    <div role="group" aria-label="切换比较口径">{''.join(rows)}</div>
    <output data-source-text aria-live="polite">{first}</output>
    <p>{h(warning)}</p><small>数据来源为{h(source)}。原方法与限制见下文。</small></section>'''


def outline(doc, fragment):
    """Call after citation insertion so shortcuts never point to an absent source."""
    article = doc.select_one('main.read')
    if not article:
        return
    headings = article.select(':scope > h2')
    compare = article.select_one('#evidence')
    sources = article.select_one('.tl-sources #tl-ref')
    more = article.select_one('.v-also h2')
    if len(headings) < 3 and not compare and not sources:
        return
    links = []
    for index, heading in enumerate(headings, start=1):
        if not heading.get('id'):
            heading['id'] = f'note-part-{index}'
        text = heading.get_text(' ', strip=True)
        if text:
            links.append(f'<a href="#{h(heading["id"])}">{h(text)}</a>')
    menu = ('<details><summary>本页目录</summary><div>'+''.join(links)+'</div></details>') if links else ''
    if compare:
        menu += '<a href="#evidence">比较数据</a>'
    if sources:
        menu += '<a href="#tl-ref">来源</a>'
    if more:
        more['id'] = more.get('id', 'further-reading')
        menu += f'<a href="#{h(more["id"])}">延伸阅读</a>'
    start = compare or (headings[0] if headings else sources.parent)
    start.insert_before(fragment(f'<nav class="tl-outline" aria-label="文章导航">{menu}</nav>'))
