/* All translations ship with the public site. Never send page text or form values anywhere. */
(() => {
  'use strict';
  const button=document.querySelector('[data-lang-toggle]');
  if(!button)return;
  const {pairs,readers}=window.tlLanguages;
  const vocab={en:new Map(),zh:new Map()};
  const clean=s=>s.trim().replace(/\s+/g,' ');
  for(const [en,zh] of pairs){
    if(!en||!zh||en===zh)continue;
    vocab.en.set(clean(zh),en);vocab.zh.set(clean(en),zh);
  }
  const html=document.documentElement;
  const navNames={en:['Work','Research','Tools','Family','About','Private'],zh:['工作','研究','工具箱','家庭','关于','私人专区']};
  for(let i=0;i<navNames.en.length;i++){vocab.zh.set(navNames.en[i],navNames.zh[i]);vocab.en.set(navNames.zh[i],navNames.en[i])}
  const originals=new WeakMap(),attrs=new WeakMap();
  const params=new URLSearchParams(location.search);
  let saved=null;
  try{saved=localStorage.getItem('tl-lang')}catch{}
  const valid=s=>s==='en'||s==='zh';
  const preferred=valid(params.get('lang'))?params.get('lang'):valid(saved)?saved:null;
  // The templates have different source languages. A first visit should use the same
  // display language throughout the site, without saving an inferred preference.
  const browserLanguage=[...(navigator.languages||[]),navigator.language]
    .map(tag=>String(tag).toLowerCase().split('-')[0]).find(valid);
  let lang=preferred||browserLanguage||'en';
  let carry=false;
  function remember(){
    try{localStorage.setItem('tl-lang',lang);carry=localStorage.getItem('tl-lang')!==lang}
    catch{carry=true}
  }
  if(valid(params.get('lang'))&&params.get('lang')!==saved)remember();
  // When a browser declines storage, carry only the explicit choice on internal page links.
  // Never copy search terms, fragments, filenames, or data from the current page.
  function carryLanguage(event){
    if(!carry||event.defaultPrevented)return;
    const link=event.target.closest?.('a[href]:not([download])');
    if(!link)return;
    const raw=link.getAttribute('href');
    if(!raw||raw.startsWith('#'))return;
    let next;
    try{next=new URL(raw,location.href)}catch{return}
    if(next.origin!==location.origin||!next.pathname.endsWith('/')||next.pathname.startsWith('/members/')||
       next.searchParams.has('lang')||next.pathname===location.pathname)return;
    const target=next.pathname+(next.search?next.search+'&':'?')+'lang='+lang+next.hash;
    link.setAttribute('href',target);
    setTimeout(()=>{if(link.getAttribute('href')===target)link.setAttribute('href',raw)},0)
  }
  document.addEventListener('click',carryLanguage);
  document.addEventListener('auxclick',carryLanguage);
  const skip='[data-source-text],#v-total,script,style,noscript,textarea,input,pre,code,[contenteditable],.tl-logo,[data-lang-toggle],#tianv11lab,#tianv11life,#print-body,#print-title,#print-sheet,.file-info strong,.file-row b,.file-row strong,[data-user-content],.file-name,.pdf-name,.v3-hero h1,.v3-motto,.v3-hero>div>p[lang],.tl-sources cite,.tl-summary,.ed-topic small[lang],#contact h2,.v-gate>span:first-of-type,.v-gate>strong,.ed-topic h3[data-en],.tl-cases [data-user-content]';
  function translate(text){
    const k=clean(text),v=vocab[lang];
    if(lang==='en'){
      if(location.pathname==='/swim/'){
        if(/^[\d,.]+ 秒$/.test(k))return k.replace(' 秒',' s');
        if(/^前半程 [\d:.]+，后半程 [\d:.]+$/.test(k))return k.replace('前半程','First half').replace('，后半程',' · Second half');
      }
      const people=k.match(/^两个情景下的预计使用人数分别为 ([\d,.]+) 和 ([\d,.]+)。$/);
      if(people)return 'Estimated users in the two scenarios are '+people[1]+' and '+people[2]+'.';
      const energy=k.match(/^日均用电 (.+?) kWh。按 A 费率计，充电对应电费为 (.+?)。$/);
      if(energy)return 'Daily average '+energy[1]+' kWh. Charging costs '+energy[2]+' at plan A rates.';
      if(location.pathname==='/pdf/'){
        // Localize the action only. The rest of its accessible name is a literal file name.
        const action=text.match(/^(前移|后移|顺时针旋转 90°|删除) /);
        if(action)return v.get(action[1])+' '+text.slice(action[0].length);
        const count=k.match(/^(\d+) (张图片|个文件|页)$/);
        if(count)return count[1]+' '+({'张图片':'image','个文件':'file','页':'page'})[count[2]]+(count[1]==='1'?'':'s');
        if(/^长边最多 \d+ px$/.test(k))return k.replace('长边最多','Long edge up to');
        if(/^正在读取 \d+ \/ \d+$/.test(k))return k.replace('正在读取','Reading');
        if(/^正在处理 \d+ \/ \d+$/.test(k))return k.replace('正在处理','Processing');
        const skipped=k.match(/^已跳过 (\d+) 个文件，原因见列表。$/);
        if(skipped)return 'Skipped '+skipped[1]+(skipped[1]==='1'?' file.':' files.')+' See the list for details.';
        const thumb=k.match(/^第 (\d+) 页，(正方形|横向|纵向)$/);
        if(thumb)return 'Page '+thumb[1]+', '+v.get(thumb[2]).toLowerCase();
      }
    }
    const local=window.tlToolText?.(k,lang);
    if(local!=null)return text.replace(text.trim(),()=>local);
    let result=v.get(k);
    if(!result&&lang==='en'&&/^(?:取消收藏|收藏|加入对比|移除对比)\s+/.test(k)){
      const [,action,name]=k.match(/^(\S+)\s+(.+)$/);
      result=({'取消收藏':'Unsave','收藏':'Save','加入对比':'Compare','移除对比':'Remove from comparison'})[action]+' '+(v.get(name)||name)
    }
    if(!result && /^(?:Search the library · 全部目录|Research · 研究中心)$/.test(k))result=lang==='en'?k.split(' · ')[0]:k.split(' · ')[1];
    if(!result&&k.includes(' · '))result=k.split(' · ').map(t=>translate(t)).join(' · ');
    if(!result)result=k;
    if(k==='Research Note')return text.replace(k,lang==='zh'?'研究笔记':'Research Note');
    if(lang==='zh'){
      result=result.replace(/^([\d,]+) units?$/,'$1 件').replace(/^(\d+) available$/,'已发布 $1 项').replace(/(\d+) min$/,'约 $1 分钟')
      .replace(/^What happens when you (cut|raise) the price by (\d+)%\?$/,(_,v,n)=>'价格'+(v==='cut'?'降低':'提高')+' '+n+'% 会怎样？').replace(/^(\d+)% more sales required$/,'销量需增加 $1%').replace(/^(\d+)% fewer sales required$/,'销量可减少 $1%')
      .replace(/^Each sale contributes \$(\d+)\. You need (\d+) (more|fewer) sales to cover the same fixed cost\.$/,(_,m,n,d)=>'每件边际贡献为 '+m+' 美元。要覆盖相同的固定成本，需'+(d==='more'?'多':'少')+'卖 '+n+' 件。')
      .replace(/^Each sale contributes \$(\d+)\. The break-even volume stays the same\.$/,'每件边际贡献为 $1 美元，盈亏平衡销量不变。')
      .replace(/^No break-even\. Each sale adds \$(\d+) to the loss\.$/,'每卖一件多亏 $1 美元，无法达到盈亏平衡。')
      .replace(/^Break even at (\d+) whole units\.$/,'售出 $1 件时，收入覆盖总成本。')
      .replace(/^(\d+) projects$/,'共 $1 项')
      .replace(/^(\d+) more projects in progress$/,'另有 $1 个课题进行中')
      .replace(/^Each sale contributes \$(-?\d+) toward \$(\d+) in fixed costs\. At (\d+) units, operating profit is \$(-?\d+)\.$/,'每件贡献 $1 美元用于覆盖 $2 美元固定成本。售出 $3 件时，营业利润为 $4 美元。');
    }else{
      result=result.replace(/^(\d+) 项可读$/,'$1 available').replace(/^第(\d+)天$/,'Day $1').replace(/^(\d+) 天 (\d+) 晚$/,'$1 days, $2 nights')
      .replace(/^核对 (\d{4}-)/,'Checked $1').replace(/^内容更新 (\d{4}-)/,'Updated $1')
      .replace(/^只查本轮正文 ([\d.]+)次$/,'Latest version only, $1 hits')
      .replace(/^检索历史版本 ([\d.]+)次$/,'Including earlier versions, $1 hits')
      .replace(/^有此类活动的日记占比 ([\d.]+)%$/,'Share of diary days with these activities, $1%')
      .replace(/^长耗时日占总时长 ([\d.]+)%$/,'Share of total time on long days, $1%')
      .replace(/^两类案件总数变化 ([-\d.]+)%$/,'Change in total cases, $1%')
      .replace(/^每乘次发生率变化 ([-\d.]+)%$/,'Change in cases per ride, $1%')
      .replace(/^同城 ([-\d,]+) 美元$/,'Same city, USD $1')
      .replace(/^旧金山与纽约 ([-\d,]+) 美元$/,'San Francisco and New York, USD $1')
      .replace(/^复核者([一二]) ([\d.]+) 个百分点$/,(_,i,v)=>'Reviewer '+(i==='一'?1:2)+' improved agreement by '+v+' percentage points')
      .replace(/^湿度 /,'Humidity ').replace(/^体感 /,'Feels like ').replace(/^降水概率 /,'Chance of rain ').replace(/^风速 /,'Wind ').replace(/^报价日 /,'Rate date ').replace(/^当地 /,'Local time ')
      .replace(/^最近 (\d+) 天$/,'Past $1 days').replace(/^未来 (\d+) 天$/,'Next $1 days')
      .replace(/^更新于 (.+)（纽约时间）$/,'Updated $1 (New York time)').replace(/^上次检查 (.+)（纽约）$/,'Last checked $1 (New York)')
      .replace(/^另有 (\d+) 个课题进行中$/,'$1 more projects in progress').replace(/^共 (\d+) 项$/,'$1 projects').replace(/^最近核对日期 /,'Last checked ').replace(/约 (\d+) 分钟$/,'$1 min');
    }
    return result===k?text:text.replace(text.trim(),result);
  }
  function textNode(n){
    if(!n.data.trim()||!n.parentElement)return;
    // The demos own their record text. Only correct two UI labels left by their internal translator.
    if(lang==='en'&&n.parentElement.closest('#tianv11lab label')&&n.data.trim()==='如何解决分歧'){
      n.data=n.data.replace('如何解决分歧','How to resolve disagreements');return
    }
    if(lang==='en'&&n.parentElement.closest('#tianv11life small')&&n.data.startsWith('出行limit · ')){
      n.data=n.data.replace('出行limit','Travel credit');return
    }
    if(n.parentElement.closest(skip))return;
    const old=originals.get(n);
    const native=(old&&n.data===old.output)?old.native:n.data;
    let output=translate(native);
    // Full labels stay accessible on the link, with concise labels inside the six mobile tabs.
    if(lang==='en'&&n.parentElement.matches('#roadbook .navinner nav :is(span,small)')){
      const nav=n.parentElement.tagName==='SMALL'
        ?{'总览':'Trip','九案':'Plans','路书':'Days','美食':'Food','住宿':'Stay','清单':'List'}
        :{'行程总览':'Overview','九案合看':'Compare','每日路书':'Daily guide','沿途美食':'Food','住宿补给':'Stays','行前清单':'Checklist'};
      output=nav[native]||output;
    }
    if(n.parentElement.matches('[data-tl-large] span'))output=lang==='en'?'A+':'大字';
    if(output!==n.data){
      if(n.parentElement.tagName==='OPTION'&&!n.parentElement.hasAttribute('value'))n.parentElement.value=n.parentElement.value;
      n.data=output;
    }
    originals.set(n,{native,output});
  }
  function localize(el){
    if(el.nodeType===3){textNode(el);return}
    if(el.nodeType!==1||el.closest('[data-user-content],textarea,[contenteditable],script,style'))return;
    const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    for(let n=tree.nextNode();n;n=tree.nextNode())textNode(n);
    const nodes=[el,...el.querySelectorAll('[placeholder],[aria-valuetext],[aria-label],[title],img[alt]')];
    for(const target of nodes){
      if(target.closest('[data-lang-toggle],[data-tl-large],#tianv11lab,#tianv11life,[data-user-content]'))continue;
      let map=attrs.get(target)||{};
      for(const key of ['placeholder','aria-label','aria-valuetext','title','alt']){
        if(!target.hasAttribute(key))continue;
        const now=target.getAttribute(key),last=map[key];
        const native=last&&last.output===now?last.native:now;
        // Keep the full list of searchable fields in the accessible name.
        const output=key==='placeholder'&&target.id==='q'&&native==='搜索全部项目、机构或微信'&&lang==='en'
          ?'Search activities':translate(native);
        if(now!==output)target.setAttribute(key,output);
        map[key]={native,output};
      }
      attrs.set(target,map)
    }
  }
  function syncDemo(){
    let el=document.querySelector('#tianv11lab [data-do=lang],#tianv11life [data-do=lang]');
    if(!el||(el.textContent.trim()==='中文')===(lang==='en'))return;
    // Both demo modules redraw the active tab synchronously. Hold form state in memory
    // for this redraw only. Never write draft text or selected files to storage.
    const root=el.closest('#tianv11lab,#tianv11life');
    const fields=()=>[...root.querySelectorAll('[data-body] :is(input,textarea,select,details)')];
    const before=fields();
    el.click();
    fields().forEach((next,i)=>{
      const old=before[i];
      if(!old||old===next||next.tagName!==old.tagName||next.name!==old.name||next.type!==old.type)return;
      if(next.tagName==='DETAILS')next.open=old.open;
      else if(next.type==='file'){if(old.files?.length)next.files=old.files}
      else if(next.tagName==='SELECT')next.selectedIndex=old.selectedIndex;
      else if(next.type==='checkbox'||next.type==='radio')next.checked=old.checked;
      else if(old.value!==old.defaultValue||next.type==='search'){
        next.value=old.value;
        if(next.type==='search')next.dispatchEvent(new Event('input',{bubbles:true}));
      }
    });
  }
  const observer=new MutationObserver(list=>{
    for(const record of list){
      if(record.type==='characterData')textNode(record.target);
      else if(record.type==='attributes')localize(record.target);
      else for(const node of record.addedNodes)localize(node)
    }
  });
  let title=document.title;
  const roadTitle=()=>title.split(' · ').map(translate).join(' · ');
  document.addEventListener('tl:road-title',e=>{
    if(typeof e.detail==='string'){title=e.detail;document.title=roadTitle()}
  });
  function apply(save){
    observer.disconnect();
    if(save){
      remember();
      const u=new URL(location.href);
      if(u.searchParams.has('lang')||carry){
        u.search=u.searchParams.has('lang')?u.search.replace(/([?&]lang=)[^&]*/g,(_,key)=>key+lang)
          :(u.search?u.search+'&':'?')+'lang='+lang;
        history.replaceState(history.state,'',u)
      }
    }
    syncDemo();
    html.lang=lang==='en'?'en':'zh-CN';
    html.dataset.language=lang;
    button.textContent=lang==='en'?'中文':'EN';
    button.lang=lang==='en'?'zh-CN':'en';
    button.setAttribute('aria-label',lang==='en'?'中文 · 切换到中文':'EN · Switch to English');
    const large=document.querySelector('[data-tl-large]');
    if(large){
      large.querySelector('span').lang=html.lang;
      large.title=lang==='en'?'Large text':'大字模式';
      large.setAttribute('aria-label',lang==='en'?'A+ · Large text':'大字模式');
    }
    document.dispatchEvent(new Event('tl:language'));
    localize(document.body);
    const row=readers[document.body.dataset.record];
    if(row&&location.pathname.startsWith('/read/')){
      const h=document.querySelector('main h1');
      if(h)h.textContent=row[lang];
      document.title=row[lang]+' · 廖天 | Tian Liao';
    }else document.title=roadTitle();
    for(const a of document.querySelectorAll('a[href^="/lab/?lang="],a[href^="/life/?lang="]')){
      const u=new URL(a.href);u.searchParams.set('lang',lang);a.href=u.pathname+u.search+u.hash
    }
    for(const link of document.querySelectorAll('[data-tian-lab]')){
      link.href='https://tianliao.dev/?lang='+lang+'#/tools';
    }
    for(const heading of document.querySelectorAll('.ed-topic h3[data-en]')){
      heading.textContent=heading.dataset[lang];
      heading.lang=html.lang;
    }
    document.querySelectorAll('.v-family').forEach(n=>n.lang=html.lang);
    // Entry cards: the large title uses the page language, the small label the other one.
    for(const title of document.querySelectorAll('.v-gate>strong[data-en]')){
      const label=title.parentElement.querySelector(':scope>span:first-of-type'),other=lang==='en'?'zh':'en';
      title.textContent=title.dataset[lang];title.lang=lang==='en'?'en':'zh-CN';
      if(label){const text=[...label.childNodes].find(n=>n.nodeType===3&&n.data.trim());if(text)text.data=' '+title.dataset[other];label.lang=other==='en'?'en':'zh-CN'}
    }
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['aria-label','aria-valuetext','alt','placeholder','title']});
  }
  button.addEventListener('click',()=>{lang=lang==='en'?'zh':'en';apply(true)});
  window.addEventListener('pageshow',e=>{if(e.persisted)try{const explicit=new URL(location.href).searchParams.get('lang');const v=valid(explicit)?explicit:localStorage.getItem('tl-lang');if(valid(v)&&lang!==v){lang=v;apply(false)}}catch{}});
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',()=>apply(false),{once:true});
  else apply(false);
  window.addEventListener('load',syncDemo,{once:true});
})();
