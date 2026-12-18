/* Synthetic events in jsdom. Run browser-qa.mjs for real drag, keyboard and visual evidence. */
const {open,wait,csv,file}=require('./dom-qa.cjs'),assert=require('node:assert/strict');
const cases=[];
async function onPage(url,name,fn,deny=false){
 const obj=await open(url,deny),{one,d,w,errors}=obj;
 const input=(selector,value)=>{const t=one(selector);t.value=value;t.dispatchEvent(new w.Event('input',{bubbles:true}))};
 try{
  await fn({...obj,input});await wait();assert.deepEqual(errors,[]);
  console.log('PASS',url,name);cases.push([url,name,'PASS','jsdom'])
 }catch(err){console.error('FAIL',url,name,err.message,errors);process.exitCode=1;cases.push([url,name,'FAIL',err.message])}
 finally{w.close()}
}
(async()=>{
 const outputs=[];
 await onPage('/work/?lang=en','Six assisted totals, live labels, language and history state',async({w,d,one,toggle,input})=>{
  assert.equal(one('#v-total').textContent,'+0 min · 50 min total. 10 min saved.');
  assert.equal(one('#v-total').getAttribute('aria-atomic'),'true');
  for(let t of [0,9,10,11,15,30]){
   input('#v-min',t);await wait();const en=one('#v-total').textContent;
   toggle();await wait();const zh=one('#v-total').textContent;
   assert.equal(one('#v-min').value,''+t);assert.equal(zh.includes('没有节省时间。'),t>=10);
   assert.equal(en.includes('No time saved.'),t>=10);
   toggle();await wait();assert.equal(one('#v-total').textContent,en);
   outputs.push([t,50+t,10-t,en,zh])
  }
  assert.equal(w.localStorage.getItem('tl-lang'),'en')
 });
 csv('work-slider.csv',['t','total','net minutes saved','English','中文'],outputs);
 await onPage('/?lang=zh','Price sensitivity and no break-even boundary',async({one,input,toggle})=>{
  const titles={45:['What happens when you cut the price by 10%?','价格降低 10% 会怎样？'],50:['What happens when the price stays at $50?','价格保持 50 美元会怎样？'],55:['What happens when you raise the price by 10%?','价格提高 10% 会怎样？'],30:['What happens when the price only covers unit cost?','价格只够覆盖单件成本会怎样？'],29:['What happens when the price falls below cost?','价格低于成本会怎样？']};
  for(const [p,n] of [[45,67],[50,50],[55,40],[30,null],[29,null]]){
   input('#v-slider',p);await wait();if(n)assert.equal(one('#v-count').textContent,''+n);
   assert.equal(one('.v-experiment h2').textContent,titles[p][one('html').lang==='en'?0:1],'model title follows the price');
   toggle();await wait();assert.equal(one('#v-slider').value,''+p);
   if(!n)assert.match(one('#v-answer').textContent,/No break-even|无法达到盈亏平衡|无法实现盈亏平衡|无法盈亏平衡/)
  }
  one('#v-reset').click();assert.equal(one('#v-slider').value,'45')
 });
 await onPage('/work/?lang=zh','Storage disabled, accessible menu and search',async({one,w,d,toggle,input})=>{
  one('[data-menu]').click();assert.equal(d.activeElement,one('#tl-nav a'));
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(d.activeElement,one('[data-menu]'));
  w.eval(file('v2/index.js'));one('[data-search]').click();input('.tl-search input','D07');await wait();
  const link=one('[data-hits] a');
  assert.equal(link.pathname,'/read/when-is-ai-good-enough/');
  assert.match(link.textContent,/公开数据/);toggle();await wait();
  assert.equal(one('.tl-search input').value,'D07');
  assert.match(one('[data-hits] a').textContent,/Public data/);
  assert.doesNotMatch(one('[data-hits]').textContent,/D07/);
  input('.tl-search input','zzzzfictional999');await wait();
  assert.match(one('[data-hits]').textContent,/No matching/);
 },true);
 await onPage('/catalog/?q=D07&lang=en','Catalog, saved items, detail panel, recent visits',async({w,one,toggle,input})=>{
  const star='[data-star="D07"]';
  one(star).click();await wait();assert.ok(JSON.parse(w.localStorage.getItem('tl-public-favorites-v1')).includes('D07'));
  toggle();await wait();assert.equal(one('#query').value,'D07');assert.equal(one(star).getAttribute('aria-pressed'),'true');
  one('[data-open="D07"]').click();await wait();
  assert.ok(w.tlHistory.visited().includes('D07'));assert.doesNotMatch(one('#sheet').textContent,/\bD07\b/);
  assert.ok(one('#sheet a[href="/read/when-is-ai-good-enough/"]'));assert.ok(one('#sheet .tl-data'));
 });
 await onPage('/summer/?lang=en&city=佛山&view=map&probe=a%2Bb%20c#main','Summer filters, URL state and share privacy',async({one,w,toggle})=>{
  assert.equal(one('#city').value,'佛山');assert.equal(one('[data-view=map]').getAttribute('aria-pressed'),'true');
  toggle();await wait();assert.equal(one('#city').value,'佛山');assert.equal(w.location.hash,'#main');
  const shared=w.eval('stateURL(true)');
  assert.ok(!shared.includes('probe=')&&shared.includes('view=map')&&shared.includes('lang=zh'))
 });
 await onPage('/swim/?lang=en','Split demo, invalid value, clear, language',async({one,toggle,input})=>{
  one('#laps-demo').click();await wait();assert.match(one('#laps-answer').textContent,/96.00/);
  const value=one('#laps').value;toggle();await wait();assert.equal(one('#laps').value,value);
  input('#laps','-7 abc');assert.match(one('#laps-answer').textContent,/正数/);
  one('#laps-reset').click();assert.equal(one('#laps-answer').textContent,'')
 });
 await onPage('/southbound/?lang=zh','Duration, favorites and undated export dialog',async({one,w,toggle})=>{
  one('[data-act="length:9"]').click();await wait();one('[data-act="star:d0"]').click();await wait();
  assert.ok(one('[data-act="star:d0"]').classList.contains('chosen'));toggle();await wait();
  assert.ok(one('[data-act="star:d0"]').classList.contains('chosen'));
  one('[data-act=export]').click();await wait();assert.equal(one('[data-depart]').value,'');
 });
 await onPage('/read/when-is-ai-good-enough/?lang=en#evidence','Data chart and stable reader history',async({w,one,toggle})=>{
  assert.ok(w.tlHistory.visited().includes('D07'));one('[data-figure="11.18"]').click();await wait();
  assert.match(one('.ed-viz output').textContent,/11.18/);toggle();await wait();assert.equal(w.location.hash,'#evidence');assert.match(one('.ed-viz output').textContent,/11.18/)
 });
 await onPage('/portfolio/?price=45&lang=en#work','Full calculator, invalid and empty input',async({one,toggle,input})=>{
  assert.equal(one('[data-volume]').textContent,'67 units');
  input('[data-n0]','');assert.equal(one('[data-volume]').textContent,'Check inputs');
  toggle();assert.equal(one('[data-n0]').value,'');input('[data-n0]','1000');assert.match(one('[data-volume]').textContent,/^67/)
 });
 for(const lang of ['en','zh'])await onPage('/family/?lang='+lang,'A ?lang= link is saved for the next page',async({w,d})=>{
  assert.equal(w.localStorage.getItem('tl-lang'),lang);
  assert.equal(d.documentElement.lang,lang==='en'?'en':'zh-CN')
 });
 await onPage('/family/?lang=en','A ?lang= link with storage disabled still renders',async({d})=>{
  assert.equal(d.documentElement.lang,'en')
 },true);
 await onPage('/?lang=en','Full family sentence, approved profile and denominator counts',async({one,toggle})=>{
  assert.equal(one('.v-gate.green p').textContent,'Summer activities, family trips and everyday tools.');
  assert.equal(one('.v-me p').textContent,require('../approved-profile.json').en);
  assert.match(one('.tl-cases').textContent,/50 returned surveys, 34 said yes, 6 said no and 10 skipped/);
  toggle();await wait();assert.match(one('.tl-cases').textContent,/50 份问卷/);
  assert.doesNotMatch(one('.tl-cases').textContent,/受邀者/);
 });
 await onPage('/benefits/?lang=en','Benefit labels, cost redraw, invalid state and reset',async({one,all,input,toggle})=>{
  assert.equal(one('input[type=range]').getAttribute('aria-label'),'Out-of-pocket spending');
  assert.equal(all('.tool input').length,7);
  assert.doesNotMatch(one('.tool').textContent,/\p{Script=Han}/u);
  input('input[type=range]','125');await wait();
  assert.match(one('.tool article').textContent,/125% of the estimate/);
  toggle();await wait();assert.match(one('.tool article').textContent,/125% 计/);
  toggle();input('.tool input[type=number]','');await wait();
  assert.match(one('.tool article').textContent,/Fill in every field/);
  one('.tool button[type=reset]').click();await new Promise(ok=>setTimeout(ok,42));
  assert.equal(one('.tool input[type=range]').value,'100');
 });
 await onPage('/live/?lang=en','ECB basis, change currency and redraw chart, Fahrenheit and invalid amount',async({one,input,toggle})=>{
  assert.match(one('#cnySource').textContent,/European Central Bank/);
  assert.doesNotMatch(one('#weatherBody').textContent,/\p{Script=Han}/u);
  input('#fromAmount','123.45');one('#pair [data-code=EUR]').click();input('#cursor','1');one('#fahrenheit').click();await wait();
  assert.match(one('#plot').getAttribute('aria-label'),/USD to EUR over 90 days/);
  assert.match(one('#cursor').getAttribute('aria-valuetext'),/rate date/);
  assert.match(one('#inverse').textContent,/1 EUR = .+ USD/);
  assert.match(one('#weatherBody').textContent,/°F/);
  toggle();await wait();assert.equal(one('#fromAmount').value,'123.45');
  assert.match(one('#plot').getAttribute('aria-label'),/美元兑欧元/);
  toggle();input('#fromAmount','-10');await wait();assert.match(one('#amountHint').textContent,/Enter an amount/);
 });
 await onPage('/time/?lang=en','DST transitions, repeated hours, lunar birthdays and literal nickname',async({one,w,input,toggle})=>{
  assert.match(one('#dst').textContent,/Daylight saving time/);
  input('#planDate','2027-03-14');input('#when','02:30');await wait();
  assert.match(one('#dayLabel').textContent,/23 hours/);assert.match(one('#moment').textContent,/skip this time/);
  input('#planDate','2027-11-07');input('#when','01:30');await wait();
  assert.match(one('#dayLabel').textContent,/25 hours/);assert.equal(one('#foldBox').hidden,false);
  const first=one('#moment').textContent;
  one('#fold').value='1';one('#fold').dispatchEvent(new w.Event('change'));await wait();
  assert.notEqual(one('#moment').textContent,first);
  assert.doesNotMatch(one('#moment').textContent+one('#overlap').textContent,/\p{Script=Han}/u);
  one('#month').value='1';one('#day').value='5';one('#nickname').value='地图';one('#store').click();await wait();
  assert.match(one('#people h3').textContent,/地图 · Month 1, Day 5/);
  toggle();await wait();assert.match(one('#people h3').textContent,/地图 · 正月初五/);
  assert.equal(one('#fold').value,'1');one('#clear').click();
 });
 await onPage('/work/sample-size/?lang=zh','Sample-size chart, units, absolute, relative, means and validation',async({one,input,toggle})=>{
  const desc=()=>one('#chartBox svg').getAttribute('aria-label');
  assert.match(desc(),/5 个百分点.*2,184/);assert.match(one('#point').textContent,/5 个百分点.*2,184/);
  input('#scale','rel');await wait();assert.match(desc(),/相对变化/);
  one('#meanTab').click();await wait();assert.match(desc(),/均值差/);
  one('#mde').click();await wait();assert.match(one('#results').textContent,/最小可检测效应/);
  input('#sd','0');await wait();assert.match(one('#results').textContent,/大于零的标准差/);
  toggle();await wait();assert.equal(one('#sd').value,'0');assert.match(one('#results').textContent,/positive standard deviation/);
 });
 await onPage('/summer/?lang=en','Summer lists in three groups, comparison, exports, empty-state and alt text',async({one,w,toggle,input})=>{
  w.TextEncoder=TextEncoder;
  assert.match(one('img[src="river.svg"]').alt,/Guangzhou skyline/);
  for(const group of ['care','exchange','play']){
   one('[data-group='+group+']').click();await wait();
   for(const selector of ['#cards','#groups','#filters','.act-options','#results','#note']){
    assert.doesNotMatch(one(selector).textContent,/\p{Script=Han}/u,selector)
   }
  }
  one('[data-filter=dates]').click();await wait();
  assert.match(one('#results').textContent,/2/);
  const rows=w.eval('exportRows()');assert.equal(rows.length,2);
  assert.match(w.eval('csvData(exportRows())'),/Activity","City"/);
  assert.match(w.eval('calendarFile(exportRows())'),/SUMMARY:SoccerRangers/);
  one('#cards [data-compare]').click();await wait();assert.match(one('.act-views').textContent,/Compare 1\/4/);
  toggle();await wait();
  assert.match(one('img[src="river.svg"]').alt,/广州塔与珠江/);
  assert.match(w.eval('csvData(exportRows())'),/项目","城市"/);
  toggle();input('#q','No-matching-activity-000');await wait();assert.match(one('#cards').textContent,/No activities match/);
  input('#q','Pottery');await wait();assert.match(one('#cards').textContent,/Jingdezhen/);
 });
 await onPage('/summer/list/?lang=en','47 translated summaries and scoped Chinese sources',async({d,all,one,toggle})=>{
  const rows=all('main details');
  assert.equal(rows.length,47);
  assert.ok(rows.every(el=>el.querySelector('[data-source-text][lang="zh-CN"]')));
  assert.doesNotMatch(all('main summary').map(e=>e.textContent).join(' '),/\p{Script=Han}/u);
  const note=one('[data-source-text]'),original=note.textContent;
  rows[0].open=true;toggle();await wait();assert.equal(note.textContent,original);assert.equal(rows[0].open,true)
 });
 await onPage('/energy/?lang=en','Energy calculation and validation preserve charges',async({input,toggle,one})=>{
  const sel='.tool label:nth-of-type(3) input';
  input(sel,900);await wait();assert.match(one('.tool article').textContent,/cannot exceed/);
  input(sel,125);await wait();assert.match(one('.tool article').textContent,/Daily average/);
  toggle();await wait();assert.equal(one(sel).value,'125')
 });
 await onPage('/pittsburgh/?lang=en','English document title and bilingual river labels',async({d,toggle})=>{
  assert.match(d.title,/Pittsburgh/);assert.doesNotMatch(d.title,/匹兹堡/);
  toggle();await wait();assert.match(d.title,/匹兹堡/)
 });
 await onPage('/research/?lang=en','Research discovery: bilingual search, combined filters, sorting, URL state and empty state',async({w,d,one,all,toggle,input})=>{
  const shown=()=>all('#rc-list>li:not([hidden])');
  const outlines=()=>all('#rc-list-pending>li:not([hidden])');
  const ids=()=>shown().map(li=>li.dataset.id);
  const select=(id,v)=>{const s=one('#'+id);s.value=v;s.dispatchEvent(new w.Event('change',{bubbles:true}))};
  const params=()=>Object.fromEntries(new w.URLSearchParams(w.location.search));
  const total=all('#rc-list>li,#rc-list-pending>li').length,fold=one('#rc-pending');
  assert.equal(one('[data-rc-form]').hidden,false);
  const ready=ids(),waiting=outlines().length;
  assert.ok(ready.length>20&&waiting>20&&ready.length+waiting===total);
  assert.ok(shown().every(li=>['published','note','tool'].includes(li.dataset.status)),'completed research in the main list');
  assert.ok(outlines().every(li=>li.dataset.status==='progress'));
  assert.equal(fold.open,false,'outlines stay folded by default');
  assert.deepEqual(shown().map(li=>+li.dataset.rank),[...shown().map(li=>+li.dataset.rank)].sort((a,b)=>a-b));
  assert.equal(one('#rc-count').textContent,ready.length+' completed · '+waiting+' in progress · '+total+' in the Research Center');
  assert.equal(one('#rc-pending-label').textContent,waiting+' more projects in progress','summary follows the page language');
  assert.equal(one('#rc-clear').hidden,true);
  // English and Chinese queries reach titles, summaries, keywords and field names.
  input('#rc-q','denominator');await wait();
  assert.ok(ids().includes('homicide')&&ids().includes('denominators'));
  assert.equal(params().q,'denominator');assert.equal(w.location.hash,'#find');
  input('#rc-q','分母');await wait();
  assert.ok(ids().includes('homicide')&&ids().includes('D01')&&shown().every(li=>li._text.includes('分母')),'Chinese title or keyword');
  input('#rc-q','医药与医疗政策');await wait();
  assert.ok(shown().length>0&&[...shown(),...outlines()].every(li=>li.dataset.field==='healthcare'),'Chinese field name');
  input('#rc-q','Artificial Intelligence');await wait();
  assert.ok(shown().length>0&&[...shown(),...outlines()].every(li=>li.dataset.field==='ai'),'English field name');
  input('#rc-q','  REVIEW   time ');await wait();
  for(const li of shown())assert.ok(li._text.includes(' review')&&li._text.includes(' time'),'every word must match '+li.dataset.id);
  input('#rc-q','ai');await wait();
  assert.ok(shown().length>0&&shown().every(li=>/(^|\s)ai/.test(li._text)),'Latin terms match from the start of a word');
  // Combined filters: every visible row satisfies every condition.
  input('#rc-q','');select('rc-field','ai');select('rc-type','research');select('rc-language','zh');await wait();
  assert.equal(shown().length,13);assert.equal(outlines().length,3);
  assert.ok([...shown(),...outlines()].every(li=>li.dataset.field==='ai'&&li.dataset.type==='research'&&li.dataset.language==='zh'));
  assert.deepEqual(params(),{lang:'en',field:'ai',type:'research',language:'zh'});
  assert.equal(one('#rc-clear').hidden,false);assert.match(one('#rc-toggle').textContent,/3 active$/);
  select('rc-status','published');await wait();
  assert.equal(shown().length,8);assert.equal(fold.hidden,true,'a completed status hides outlines');
  assert.equal(one('#rc-count').textContent,'8 projects shown · '+total+' in the Research Center');
  select('rc-status','progress');await wait();
  assert.equal(shown().length,0);assert.equal(outlines().length,3);assert.equal(fold.open,true);assert.equal(one('#rc-empty').hidden,true);
  assert.equal(one('#rc-count').textContent,'3 in progress · '+total+' in the Research Center');
  select('rc-status','');select('rc-language','');select('rc-type','');await wait();
  assert.equal(shown().length+outlines().length,all('#rc-list>li[data-field="ai"],#rc-list-pending>li[data-field="ai"]').length);
  // Sorting follows the page language and puts unknown revision dates last.
  select('rc-sort','title');await wait();
  const titles=shown().map(li=>li.dataset.title_en);
  assert.deepEqual(titles,[...titles].sort(new Intl.Collator('en',{sensitivity:'base',numeric:true}).compare));
  select('rc-sort','updated');await wait();
  const dates=shown().map(li=>li.dataset.revised);
  assert.deepEqual(dates,[...dates].sort().reverse());assert.equal(one('#rc-hint').hidden,false);
  assert.deepEqual([...d.querySelectorAll('#rc-list>li')].slice(0,shown().length).map(li=>li.dataset.id),ids(),'DOM order equals visual order');
  // Language toggle keeps the state and localizes the controls.
  toggle();await wait();
  assert.equal(one('label[for=rc-q]').textContent,'搜索研究');assert.equal(one('#rc-sort').selectedOptions[0].textContent,'最近更新');
  assert.match(one('#rc-count').textContent,/^已完成 \d+ 个 · 进行中 \d+ 个 · 研究中心共 \d+ 个$/);
  assert.equal(one('#rc-field').selectedOptions[0].textContent,'人工智能与技术');
  assert.match(one('#rc-pending-label').textContent,/^另有 \d+ 个课题进行中$/);
  select('rc-sort','title');await wait();
  const zh=shown().map(li=>li.dataset.title_zh);
  assert.deepEqual(zh,[...zh].sort(new Intl.Collator('zh-Hans-CN-u-co-pinyin',{numeric:true}).compare));
  toggle();await wait();assert.equal(one('label[for=rc-q]').textContent,'Search research');
  // Empty state with recovery.
  input('#rc-q','zzzz-no-such-study-000');await wait();
  assert.equal(shown().length+outlines().length,0);assert.equal(one('#rc-empty').hidden,false);assert.equal(one('#rc-list').hidden,true);assert.equal(fold.hidden,true);
  assert.match(one('#rc-count').textContent,/^0 completed · 0 in progress · /);
  assert.equal(one('[data-rc-library]').getAttribute('href'),'/catalog/?q=zzzz-no-such-study-000');
  assert.equal(one('[data-rc-everything]').hidden,true,'already searching every status');
  one('[data-rc-reset]').click();await wait();
  assert.deepEqual(ids(),ready);assert.equal(outlines().length,waiting);assert.equal(one('#rc-empty').hidden,true);assert.equal(d.activeElement,one('#rc-q'));
  assert.deepEqual(params(),{lang:'en'});
  select('rc-status','tool');input('#rc-q','denominator');await wait();
  assert.equal(shown().length,0);assert.equal(one('#rc-empty').hidden,false);assert.equal(one('[data-rc-everything]').hidden,false);
  one('[data-rc-everything]').click();await wait();
  assert.equal(one('#rc-status').value,'');assert.equal(one('#rc-q').value,'denominator');assert.ok(ids().includes('homicide'));
  one('#rc-clear').click();await wait();assert.deepEqual(ids(),ready);assert.equal(one('#rc-q').value,'');
 });
 await onPage('/research/?lang=en&q=%E5%8C%BB%E4%BF%9D&field=healthcare&status=progress&type=bogus&language=fr&sort=title#find','Research discovery restores a shared link and ignores invalid values',async({one,all})=>{
  assert.equal(one('#rc-q').value,'医保');assert.equal(one('#rc-field').value,'healthcare');
  assert.equal(one('#rc-status').value,'progress');assert.equal(one('#rc-type').value,'');assert.equal(one('#rc-language').value,'');
  assert.equal(one('#rc-sort').value,'title');
  const rows=all('#rc-list-pending>li:not([hidden])');
  assert.ok(rows.length>0&&rows.every(li=>li.dataset.field==='healthcare'&&li.dataset.status==='progress'&&li._text.includes('医保')));
  assert.equal(all('#rc-list>li:not([hidden])').length,0);assert.equal(one('#rc-pending').open,true);
 });
 csv('interactions.csv',['path','test','result','method / error'],cases);
})().catch(e=>{console.error(e);process.exitCode=1});
