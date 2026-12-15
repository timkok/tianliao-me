// Keep existing directory, enquiry, and bookmark semantics.
let view='list', current=[], comparison=new Set(), sharedIds=null;
const viewNames={list:'活动列表',calendar:'日历',map:'地图',compare:'对比'};
const reference=x=>x.scheduleStatus!=='announced';
const statusOf=x=>reference(x)?'往届参考 · 2027 报名待公布':'2027 日期已公布 · 报名及名额待核实';
const sourceRow=x=>'<span class="act-state">'+statusOf(x)+'</span><span>资料核对至 2026-12-13</span>'+x.sources.map(([k,t])=>openLink(links[k],t)).join(' ');
const options=document.createElement('section');options.className='act-options';
options.innerHTML='<div class="act-views" aria-label="查看方式" role="group">'+Object.entries(viewNames).map(([key,title])=>'<button data-view="'+key+'">'+title+'</button>').join('')+'</div><div class="act-do"><button id="shareView">分享当前筛选</button><button id="printView">打印 / 存为 PDF</button></div><p id="act-tip">收藏只保存在这台设备上。分享时可预览网址。打印时在目标打印机中选择「另存为 PDF」。</p>';
$('cards').before(options);
$('q').maxLength=100;
function selected(ids){return [...new Set((ids||'').split(',').filter(i=>camps.some(x=>x.id===i)))].slice(0,4)}
function stateURL(share=false){
 const u=new URL(location.pathname,location.origin),p=u.searchParams;
 const locale=new URL(location.href).searchParams.get('lang');
 if(locale==='zh'||locale==='en')p.set('lang',locale);
 if(section!=='play')p.set('group',section);
 if(fav)p.set('saved','1');
 if(sharedIds)p.set('ids',Array.from(sharedIds).join(','));
 if($('q').value.trim())p.set('q',$('q').value.trim());
 if($('city').value)p.set('city',$('city').value);
 if(filters.size)p.set('f',Array.from(filters).join(','));
 if(view!=='list')p.set('view',view);
 if(comparison.size&&(!share||view==='compare'))p.set('compare',[...comparison].join(','));
 if(!share){
  const extra=location.search.slice(1).split('&').filter(s=>s&&!['lang','group','saved','ids','q','city','f','view','compare'].includes(decodeURIComponent(s.split('=')[0])));
  u.search=[p.toString(),...extra].filter(Boolean).join('&')
 }
 return u.href
}
function restoreState(){
 const p=new URLSearchParams(location.search);
 section=Object.hasOwn(segments,p.get('group'))?p.get('group'):'play';
 fav=p.get('saved')==='1';comparison=new Set(selected(p.get('compare')));
 sharedIds=p.has('ids')?new Set((p.get('ids')||'').split(',').filter(i=>camps.some(x=>x.id===i))):null;
 $('q').value=(p.get('q')||'').slice(0,100);$('city').value=p.get('city')||'';if(!$('city').value)$('city').value='';
 filters=new Set((p.get('f')||'').split(',').filter(k=>segments[section].some(a=>a[0]===k)));
 view=Object.hasOwn(viewNames,p.get('view'))?p.get('view'):'list'
}
function shareSelection(){
 const u=stateURL(true);
 show('分享当前筛选','<div class="sharebody"><p>'+(fav?'网址只包含「收藏」视图。每台设备显示自己的收藏，不会分享收藏清单。':view==='compare'?'链接包含本次对比的活动。':'扫码或复制链接，打开后保留本次筛选。')+($('q').value?' 网址包含搜索词，请先确认无个人信息。':'')+'</p><div id="act-qr"></div><small>'+E(u)+'</small><div class="actions"><button class="primary" data-copy="'+E(u)+'">复制筛选链接</button><a href="share.png" target="_blank" rel="noopener">打开指南首页二维码</a><a href="/summer/poster.png" download="暑期活动指南.png">下载微信海报（未筛选）</a></div></div>');
 window.tlQR($('act-qr'),u)
}
function compareButton(x){
 const checked=comparison.has(x.id);
 return '<button class="act-check" aria-pressed="'+checked+'" data-compare="'+x.id+'" aria-label="'+(checked?'移除对比 ':'加入对比 ')+E(x.name)+'">'+(checked?'已选 · 移除':'＋ 加入对比')+'</button>'
}
const titleButton=x=>'<button class="act-title" data-id="'+x.id+'">'+E(x.name)+'</button>';
function comparisonView(){
 const list=[...comparison].map(i=>camps.find(x=>x.id===i));
 return '<div class="act-panel"><h2>活动对比</h2><p>从列表中选择 2–4 项，可跨分类比较。更改筛选不会删除已选项目。</p><button data-view="list">返回列表选活动</button>'+
 (list.length?'<div class="act-grid">'+list.map(x=>'<div>'+titleButton(x)+compareButton(x)+'<dl>'+[['日期',x.time],['年龄',x.age],['地点',x.place],['活动与费用',x.detail],['报名前确认',x.tip]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+E(v||'未公布')+'</dd>').join('')+'</dl>'+sourceRow(x)+'</div>').join('')+'</div>':'')+'</div>'
}
// Only the dates explicitly stored in the public listings are mapped.
const eventDates={embassy:[['20270711','20270809']],rangers:[['20270712','20270713'],['20270719','20270720'],['20270726','20270727'],['20270802','20270803']]};
function calendarView(rows){
 const a=rows.find(x=>x.id==='embassy'&&!reference(x)),b=rows.find(x=>x.id==='rangers'&&!reference(x));
 const dates=(m,d)=>{const day=String(20270000+100*m+d);return [a,b].map((x,i)=>x&&eventDates[x.id].some(([lo,hi])=>lo<=day&&day<hi)?String(i+1):'').filter(Boolean)};
 const month=m=>'<div><h3>2027 年 '+m+' 月</h3><div class="act-month">'+[...'一二三四五六日'].map(x=>'<b>'+x+'</b>').join('')+'<span></span>'.repeat((new Date(2027,m-1,1).getDay()+6)%7)+Array.from({length:31},(_,j)=>{
 const d=j+1,v=dates(m,d);
 return '<span class="'+(v.length?'on':'')+'">'+d+'<small>'+v.join('·')+'</small></span>'
 }).join('')+'</div></div>';
 return '<div class="act-panel"><h2>暑期日历</h2><p>只标有明确日期的活动。日期下的小号数字对应下列项目，周营仅标开营日。</p>'+
 [a,b].map((x,i)=>x?'<p>'+(i+1)+' · '+titleButton(x)+' '+E(x.time)+'</p>':'').join('')+
 (a||b?'<div class="act-cal">'+month(7)+month(8)+'</div>':'<p>当前筛选没有已核实的 2027 日程。</p>')+
 '<p>还有 '+rows.filter(x=>x!==a&&x!==b).length+' 项缺少可排入日历的日期。往届日期不会自动顺延。</p></div>'
}
function mapView(rows){
 // GeoNames cities15000 · city-level points only. Labels offset for dense Pearl River area.
 const cities={'广州':[23.11667,113.25,61,278],'深圳':[22.54554,114.0683,242,382],'佛山':[23.02677,113.13148,54,325],'长沙':[28.19874,112.97087,57,144],'南昌':[28.68396,115.85306,218,122],'景德镇':[29.2947,117.20789,285,83],'惠州':[23.11147,114.41523,211,293],'中山':[22.52306,113.37912,57,383],'九江':[29.70475,116.00206,181,31]};
 const list=Object.entries(cities).map(([c,v])=>[c,v,rows.filter(x=>x.city===c)]).filter(a=>a[2].length);
 const points=list.map(([c,[lat,lon,a,b],matches])=>{
  let x=88+(lon-113)*40,y=64+(29.7-lat)*40;
  return '<path d="M'+x+' '+y+'L'+a+' '+b+'"/><circle cx="'+x+'" cy="'+y+'" r="4"/><rect x="'+(a-35)+'" y="'+(b-12)+'" width="70" height="24" rx="6"/><text x="'+a+'" y="'+(b+5)+'">'+c+' '+matches.length+'</text>'
 }).join('');
 return '<div class="act-panel"><h2>城市分布</h2><p>按城市标示筛选结果，北上东右。点位为城市参考中心，不代表营地。未定位 '+rows.filter(x=>!cities[x.city]).length+' 项。</p><div class="act-geo">'+
 (list.length?'<svg role="img" aria-label="城市分布图，右侧或下方列出对应城市及活动" viewBox="0 0 340 410"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke-opacity=".2"/></pattern></defs><rect width="340" height="410" fill="url(#grid)"/>'+points+'</svg>':'')+
 '<div>'+list.map(([c,v,x])=>'<details><summary>'+c+' · '+x.length+' 项</summary><button type="button" data-city-choice="'+c+'">只看'+c+'</button>'+x.map(titleButton).join('')+'</details>').join('')+'<p>城市坐标取自 <a href="https://www.geonames.org/" rel="noreferrer">GeoNames</a>（<a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a>），已投影及调整文字位置。未获取您的位置。</p></div></div></div>'
}
function outputView(rows){
 current=rows;
 document.querySelectorAll('.act-views [data-view]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.view===view));if(b.dataset.view==='compare')b.textContent='对比 '+comparison.size+'/4'});
 if(view==='compare')$('cards').innerHTML=comparisonView();
 else if(view==='calendar')$('cards').innerHTML=calendarView(rows);
 else if(view==='map')$('cards').innerHTML=mapView(rows);
 if(view!=='list')$('results').textContent=view==='compare'?'已选 '+comparison.size+' 项':'筛选结果 '+rows.length+' 项';
 const printRows=view==='compare'?[...comparison].map(i=>camps.find(x=>x.id===i)):rows;
 $('act-print').innerHTML='<h1>一起过暑假 · 2027</h1><p>共 '+printRows.length+' 项 · 资料核对至 2026-12-13 · 报名以当期简章为准</p>'+printRows.map(x=>'<section><h2>'+E(x.name)+'</h2><p>'+E(x.time)+' · '+E(x.place)+' · '+E(x.age)+'</p><p>'+E(x.detail)+'</p>'+sourceRow(x)+'</section>').join('');
 try{history.replaceState(null,'',stateURL()+location.hash)}catch{}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.cityChoice){$('city').value=b.dataset.cityChoice;view='list';render();return}
 if(b.dataset.view){view=b.dataset.view;render();if(view==='list')options.scrollIntoView({block:'nearest'})}
 if(b.dataset.compare){
  const id=b.dataset.compare;
  if(comparison.has(id))comparison.delete(id);
  else if(comparison.size<4)comparison.add(id);else return notify('最多对比 4 项，请先移除一项');
  render();document.querySelector('[data-compare="'+id+'"]')?.focus({preventScroll:true})
 }
});
$('shareView').onclick=shareSelection;$('printView').onclick=()=>window.print();
addEventListener('popstate',()=>{restoreState();render();openByHash()});
restoreState();
