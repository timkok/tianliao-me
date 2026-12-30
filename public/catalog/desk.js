'use strict';
const $=id=>document.getElementById(id);
const e=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const drawing={
home:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
web:'M3 4h18v16H3z M3 9h18 M7 6.5h.3 M10 6.5h.3',code:'m7 7-5 5 5 5 M17 7l5 5-5 5 M14 3l-4 18',
book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
doc:'M6 3h8l5 5v13H5V3z M13 3v6h6 M8 13h8 M8 17h6',
star:'M12 2l3.1 6.4 7 .95-5.1 5 1.25 7L12 18l-6.25 3.35L7 14.3 1.9 9.35l7-.95z',
lock:'M6 10h12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1 M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0 M16 16l5 5',
globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0 M2 12h20 M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M12 11v6 M12 7h.01',
next:'m9 5 7 7-7 7',down:'m6 9 6 6 6-6',menu:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M19 5 5 19',
folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z M2 10h20',
grid:'M4 4h16v16H4zM4 10h16 M4 15h16 M10 4v16', copy:'M9 9h11v12H9z M5 15H3V3h11v2',
layers:'m2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
leaf:'M20 3C18 8 6 1 5 13a7 7 0 0 0 14 2Q22 9 20 3 M3 22 14 11',
chart:'M3 4v16h18 M7 15l4-5 3 2 6-7',
archive:'M3 4h18v5H3z M5 9v11h14V9 M10 13h4',
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+drawing[k]+'"/></svg>';
document.querySelectorAll('[data-ico]').forEach(x=>x.innerHTML=ico(x.dataset.ico));
const repeat=(num,fn)=>Array.from({length:num},(_,i)=>fn(i)).join('');
function art(i){
 const draw=[
 repeat(5,j=>'<g transform="translate(0 '+(62-j*13)+')"><path d="M24 39 90 8 154 36 154 44 88 76 24 47Z" fill="'+['#4558c9','#5875eb','#7795fe','#91a6fd','#4761dc'][j]+'"/><path d="M24 39 90 8 154 36 88 68Z" fill="'+['#a4c5ff','#91aafc','#b6caff','#e6edff','url(#blue)'][j]+'"/><path d="m24 39 64 29v8L24 47" fill="#2035bd" opacity=".38"/></g>')+'<path d="m54 39 36-17 33 15-36 17z" fill="none" stroke="#fff" stroke-width="1.8"/>',
 repeat(7,j=>'<ellipse cx="92" cy="'+(112-j*10)+'" rx="'+(70-j*6)+'" ry="'+(28-j*2)+'" fill="url(#teal)" stroke="#e5fff9" stroke-width=".9"/>')+'<circle cx="92" cy="38" r="28" fill="url(#mint)"/>',
 repeat(19,j=>'<ellipse cx="91" cy="78" rx="63" ry="'+(26+j*.25)+'" transform="rotate('+(-45+j*9)+' 91 78)" fill="none" stroke="'+(j<8?'#9770f3':'#7147cb')+'" stroke-width="1.55" opacity=".86"/>')+'<circle cx="91" cy="78" r="18" fill="url(#violet)"/>',
 '<circle cx="98" cy="59" r="42" fill="url(#sun)"/><path d="M0 94Q34 54 80 82T177 66V150H0" fill="#ffaf6c"/><path d="M0 99Q45 70 83 93T177 80V150H0" fill="#f38159"/><path d="M0 120Q70 101 105 100T175 91V150H0" fill="#d95648"/><path d="m37 36 6 2 7-6m4 12 4 1 4-4" fill="none" stroke="#ba6451" stroke-width="2.3" stroke-linecap="round"/>'
 ];
 let colors=[['blue','#8abafe','#3844d7'],['teal','#68ddb9','#188c89'],['mint','#edffee','#39c39b'],['violet','#efe3ff','#8053eb'],['sun','#ffce60','#ff7038']][i===0?0:i===1?1:i+1];
 let gradient=([k,a,b])=>'<linearGradient id="'+k+'" x2=".75" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
 return '<svg class="art" viewBox="0 0 170 138" aria-hidden="true"><defs>'+gradient(colors)+(i===1?gradient(['mint','#f2fff7','#33b69b']):'')+'</defs>'+draw[i]+'</svg>'
}
const byKind={网站:'web',研究:'book',文档:'doc',代码:'code'},topics={医药:'医药与准入',工具:'AI 与工具',健康:'健康与科学',生活:'家庭与生活',社会:'社会与数据',游戏:'游戏与互动'};
const menu=[['home','总览','home'],...Object.entries(byKind).map(([k,i])=>[k,({网站:'网站',研究:'研究',文档:'指南',代码:'代码'})[k],i]),['saved','本机收藏','star']];
const tints={'医药':0,'健康':1,'社会':2,'工具':3,'生活':4,'游戏':5};
let items=[],DB=new Map(),mode='home',q='',filter='',order='',page=0,track=[],stars=new Set(),memory=true;
const size=15;try{stars=new Set(JSON.parse(localStorage.getItem('tl-public-favorites-v1')||'[]'))}catch{memory=false}
const searchKey=s=>String(s).toLowerCase().normalize('NFKC').replace(/[\s_.·｜/×—-]+/g,'');
const words=a=>a.trim().split(/\s+/).map(searchKey).filter(Boolean);
const matches=(text,parts)=>parts.every(x=>text.includes(x));
const ext=(u,t,cls='')=>'<a class="'+cls+'" href="'+e(u)+'"'+(u.startsWith('/')?'':' rel="noopener noreferrer" target="_blank"')+'>'+t+'</a>';
const label=id=>topics[id]||menu.find(x=>x[0]===id)?.[1]||'总览';
function selection(m){
 if(m==='recent')return recent().map(id=>DB.get(id)).filter(Boolean);
 if(m==='saved')return items.filter(x=>stars.has(x.id));
 if(m==='home')return items;
 return items.filter(x=>x.kind===m||x.topic===m)
}
const choose=(id,val,opts,lbl)=>'<label class="select"><select id="'+id+'" aria-label="'+lbl+'">'+opts.map(([k,t])=>'<option value="'+e(k)+'" '+(k===val?'selected':'')+'>'+e(t)+'</option>').join('')+'</select><i>'+ico('down')+'</i></label>';
const chip=(s,k,text,n)=>'<button class="chip '+(s===k?'active':'')+'" aria-pressed="'+(s===k)+'" data-chip="'+e(k)+'">'+e(text)+(n==null?'':'<small>'+n+'</small>')+'</button>';
const mark=x=>'<span class="mark m'+tints[x.topic]+'">'+(x.key?'<em>'+x.key+'</em>':ico(x.related?'layers':byKind[x.kind]))+'</span>';
function star(id){let on=stars.has(id);return '<button class="save '+(on?'on':'')+'" data-star="'+id+'" aria-pressed="'+on+'" aria-label="'+(on?'取消收藏':'收藏')+' '+e(DB.get(id).name)+'">'+ico('star')+'</button>'}
function drawMenu(){
 function b([k,s,i]){return '<a class="navbtn '+(mode===k?'on':'')+'" data-mode="'+k+'" '+(mode===k?'aria-current="true" ':'')+'href="#'+encodeURIComponent(k)+'">'+(i?ico(i):'<span class="dot c'+k+'"></span>')+s+'<small>'+selection(k).length+'</small></a>'}
 $('nav').innerHTML=menu.map(b).join('')+'<div class="navsub">按主题浏览</div>'+Object.entries(topics).map(b).join('');
 $('where').textContent=q?'搜索结果':label(mode)
}

const idlist=['D22','D07','policy','s3','D09','g61','s0','s19','s17','s2','p1','s16','g32','s1','s22','s23','s28','s29','s24','s25','s26','s27','v9','duet','intel','s6','s12','s15','s18','p3','guide'];
function quick(){
 $('quick').innerHTML=[['s2','研究工作台','Decision Lab','chart'],['s1','生活管理','Life OS','grid'],['s3','英文作品集','Portfolio','layers'],['s0','暑期活动','Summer 2027','leaf']].map(([id,n,sub,icon],i)=>ext(DB.get(id).url,'<strong>'+n+'</strong><span>'+sub+'</span><i>'+ico(icon)+'</i>'+art(i),'quick q'+i)).join('');
}
function drawRow(x,terms){
 let flag=!!x.url, type=x.access, note=x.desc;
 if(q&&!matches(x.head,terms)){
  let ev=x.news?.find(v=>matches(searchKey(JSON.stringify(v)),terms));
  note=ev?'事件 · '+ev.title:(x.brief?'正文匹配 · ':'')+note;
 }
 let title=mark(x)+'<div><b>'+(x.key?'<span class="mycode">'+e(x.series)+'</span>':'')+e(x.name)+'</b><div class="muted">'+e(note)+'</div><div class="mobilemeta">'+e(x.source)+' · '+e(type)+(x.data_page&&!x.updated_date?' · '+e(x.checked):'')+'</div></div>';
 let entry='<button class="entry" data-open="'+x.id+'">'+title+'</button>';
 let action=flag?ext(x.url,x.kind==='代码'?'打开仓库':'进入网站','action'):'<button class="action" data-open="'+x.id+'">'+(x.related?'浏览课题':x.news?'阅读摘录':x.target?'查看项目':x.brief?'开始阅读':x.access==='进行中'?'查看提纲':'了解项目')+'</button>';
 return '<article class="item">'+entry+'<span class="source">'+e(x.source)+'<small class="checkday">核对 '+e(x.checked)+'</small></span><span class="tag '+(flag?'pub':'')+'">'+(flag?ico('globe'):'')+e(type)+'</span><div class="stamp">'+action+'</div>'+star(x.id)+'</article>'
}
function render(){
 drawMenu();let terms=words(q);let base=q?items.filter(x=>matches(x.search,terms)):selection(mode);
 const dimension=q?'kind':mode==='研究'?'series':mode==='网站'||mode==='文档'?'source':mode==='代码'?'topic':'kind';
 let val=x=>x[dimension]||'专题';let facets=[...new Set(base.map(val))];if(!facets.includes(filter))filter='';
 let found=filter?base.filter(x=>val(x)===filter):[...base];
 let seriesLabel={'Duet':'D 系列','ADIL':'H 系列','AIR':'R 系列','ABMC':'健康寿命','专题':'研究合集'};
 $('facets').innerHTML=facets.length<2?'':chip(filter,'','全部',base.length)+facets.map(t=>chip(filter,t,seriesLabel[t]||t,base.filter(x=>val(x)===t).length)).join('');
 $('facets').hidden=facets.length<2;
 $('listname').textContent=q?'搜索结果':mode==='home'?'全部项目':({网站:'网站目录',研究:'研究目录',代码:'代码仓库',文档:'实用指南'})[mode]||label(mode);
 const pending=found.filter(x=>x.access==='进行中')
 found=found.filter(x=>x.access!=='进行中')
 $('sum').textContent=pending.length?found.length+' 项可读':found.length
 const expanded=$('pending').querySelector('details')?.open;
 $('pending').innerHTML=pending.length?'<details'+(expanded?' open':'')+'><summary>另有 '+pending.length+' 个课题进行中</summary><p>以下仅列研究问题，尚无最终结论。</p>'+pending.map(x=>drawRow(x,terms)).join('')+'</details>':''
 $('pending').hidden=!pending.length

 $('sort').innerHTML=choose('sorting',order,[['','推荐顺序'],['abc','名称排序']],'排序');
 // Exact IDs outrank keywords, even when just one of two records has a series key.
 const score=x=>x.id===q?Infinity:(x.access==='进行中'&&!q?-2500:0)+(x.key&&searchKey(x.key)===searchKey(q)?5000:0)+(q&&matches(x.head,terms)?2500:0)+(idlist.includes(x.id)?1200-idlist.indexOf(x.id):0);
 found.sort((a,b)=>order==='abc'?a.name.localeCompare(b.name,'zh-CN'):score(b)-score(a));
 let n=Math.ceil(found.length/size);page=Math.min(page,Math.max(0,n-1));
 $('results').innerHTML=found.length?'<div class="item th"><span>名称与简介</span><span>来源</span><span>形式</span><span>打开</span><span></span></div>'+found.slice(page*size,page*size+size).map(x=>drawRow(x,terms)).join(''):pending.length?'':'<div class="empty">'+(mode==='saved'&&!q&&!stars.size?'点项目旁的星标，收藏到当前浏览器。':mode==='recent'&&!q&&!recent().length?'阅读过的项目会出现在这里。':'没有匹配项，请换个关键词。')+'<button class="action" data-mode="home">返回总览</button></div>';
 $('pager').innerHTML=n<=1?'':'<button '+(!page?'disabled':'')+' data-page="'+(page-1)+'">上一页</button>'+Array.from({length:n},(_,i)=>i).filter(i=>i===0||i===n-1||Math.abs(page-i)<=(n>=10?0:1)).map((i,j,a)=>(j&&a[j-1]!==i-1?'…':'')+'<button data-page="'+i+'" class="'+(page===i?'active':'')+'">'+(i+1)+'</button>').join('')+'<button '+(page>=n-1?'disabled':'')+' data-page="'+(page+1)+'">下一页</button>';
}
const now=()=>DB.get(track.at(-1));

function readText(x){
 let lines=[],buf='';
 const flush=()=>{if(buf)lines.push('<p>'+e(buf)+'</p>');buf=''};
 for(let raw of x.brief.split('\n')){
  let t=raw.trim();if(!t)continue;
  if(t.match(/^[\u4e00-\u9fff]{2,9}$|^English inquiry$/)){flush();lines.push('<h3>'+e(t)+'</h3>');continue}
  if(t.match(/^D\d+ *\//)){flush();continue}
  if(!lines.length&&!buf&&x.kind==='研究'){lines.push('<h3>'+e(t)+'</h3>');continue}
  if(buf&&/[。！？.]$/.test(buf))flush();
  buf+=(/[a-z]$/i.test(buf)&&/^[a-z]/i.test(t)?' ':'')+t;
 }
 flush();return '<div class="reader">'+lines.join('')+'</div>'
}
const targetURL=id=>'https://tianliao.me/'+(id?'read/'+encodeURIComponent(id)+'/':'');
function copyBtn(id,name){return '<button data-copy="'+e(id)+'" class="action">'+ico('copy')+name+'</button>'}
function eventCards(x,k=''){
 let parts=words(k);
 let result=x.news.filter(z=>matches(searchKey(JSON.stringify(z)),parts));
 $('evs').innerHTML=result.length?result.map((z,j)=>'<details class="event" '+(j===0?'open':'')+'><summary>'+e(z.title)+'</summary><div class="reader"><p>'+e(z.summary)+'</p>'+(z.before?'<h3>此前情况</h3><p>'+e(z.before)+'</p>':'')+(z.note?'<h3>解读与限制</h3><p>'+e(z.note)+'</p>':'')+'<h3>原始出处</h3>'+z.refs.map(([title,u])=>ext(u,e(title),'source')).join('')+'</div></details>').join(''):'<div class="empty">没有匹配记录，试试其他关键词。</div>'
}
let panelOrigin=null;
function openPanel(id,push=false,opener=null){
 if(!push){
  track=[];
  // Store identity, not a node. Saving a record rebuilds every result row.
  panelOrigin=opener?{id,entry:opener.classList.contains('entry')}:null;
 }
 track.push(id);let x=now();
 const top='<div class="rowtop">'+(track.length>1?'<button class="back" data-back>返回上页</button>':e(x?[x.source,x.key||x.access].filter(Boolean).join(' · '):'Tian Liao'))+(x?star(x.id):'<span class="grow"></span>')+'<button class="exit" aria-label="关闭" data-close>'+ico('close')+'</button></div>';
 let content='';
 if(id==='share'){
  content='<h2 id="drawername">分享网站</h2><p class="detaildesc">将网址粘贴到微信，或让朋友扫码打开。无需注册或登录。</p><div class="ctl">'+copyBtn('','复制网址')+ext('/share.png','打开二维码图片','action primary')+'</div><p class="address">https://tianliao.me/</p><img class="sharepic" alt="Tian Liao 网站二维码" src="/share.png"><p class="detaildesc">长按图片即可保存。只想分享一个项目？点开项目名称，复制本页链接。</p>';
 }else if(!x){
  content='<h2 id="drawername">收录说明</h2><div class="reader"><p>这里整理了 Tian Liao 的公开网站、研究、实用指南和代码。手机上点菜单可以按主题查看，电脑上按 / 可直接搜索。</p><h3>阅读研究</h3><p>Duet 系列收录 13 份阶段简报与 9 则方法笔记。「进行中」表示尚无最终结论。药政资料分版本保留，部分事件会重复。请按各页日期理解资料，实际决定前核对原始文件。</p><h3>工具与隐私</h3><p>工作台从示例开始。收藏和本地记录只保存在你当前使用的浏览器。共用设备请避免输入私密信息。</p><h3>站外项目</h3><p>外站和公共代码仓库由各自平台提供。代码页列出 7 个代表项目，合著研究已单独注明。站外服务状态可能变化。</p></div><div class="ctl">'+copyBtn('','复制网址')+'</div>';
 }else{
  let link=x.url||x.target,rows=(x.links||[]).map(i=>DB.get(i)).filter(Boolean);
  content='<h2 id="drawername">'+e(x.name)+'</h2><p class="detaildesc">'+e(x.desc)+'</p><div class="ctl">'+(link?ext(link,x.kind==='代码'?'打开公开仓库':x.target?'打开项目网站':'进入网站','action primary'):'')+copyBtn(x.id,'复制本页链接')+'</div>';
  content+='<div class="pagecheck">'+e(x.checkType)+'核对于 '+e(x.checked)+' · <a href="/read/'+e(x.id)+'/">打开文字版</a></div>';
  if(x.disclosure)content+='<div class="notice">个人观点，仅基于公开资料，不代表雇主。示例使用虚构数据。</div>';
  if(x.access==='进行中')content+='<p class="notice">进行中 · 仅为研究提纲，暂无最终结论。</p>';
  if(x.question)content+='<div class="reader"><h3>'+(x.access==='进行中'?'研究问题':'怎么读')+'</h3><p>'+e(x.question)+'</p></div>';
  if(x.series&&x.brief)content+='<p class="notice">阶段简报 · 保留当期数据和未决问题。结论受样本、方法和时间范围限制。</p>';
  if(x.brief)content+=readText(x);
  if(x.news)content+='<p class="notice">资料截至 '+e(x.sourceDate)+' · '+x.news.length+' 条历史记录。请查看原始出处确认后续变化。</p><div class="bar"><label class="search"><i>'+ico('search')+'</i><input id="eventsQ" type="search" aria-label="筛选事件" placeholder="搜索药名、政策或机构"></label></div><div id="evs"></div>';
  if(x.target)content+='<p class="notice">此项目在外部网站打开。</p>';
  if(rows.length)content+='<h3 class="inside">'+(x.related?'课题目录 · '+rows.length:x.target?'相关项目':x.series?'所属系列':'继续探索')+'</h3>'+rows.map(y=>'<button class="mini" data-open="'+y.id+'">'+mark(y)+'<div><b>'+e(y.name)+'</b><span class="muted">'+e(y.desc)+'</span></div></button>').join('');
 }
 $('panel').innerHTML=top+content;
 if(x?.news){let f=q&&x.news.some(z=>matches(searchKey(JSON.stringify(z)),words(q)))?q:'';$('eventsQ').value=f;eventCards(x,f)}
 if(!$('sheet').open)$('sheet').showModal();
 $('drawername').tabIndex=-1;$('drawername').focus({preventScroll:true});
 $('sheet').scrollTop=0;
 if(x)history.replaceState(null,'',location.pathname+'?item='+encodeURIComponent(x.id));
}
function toggleMenu(open){
 const trigger=$('openmenu'),active=document.body.classList.contains('drawer');
 if(open===active)return;
 document.body.classList.toggle('drawer',open);
 trigger.setAttribute('aria-expanded',String(open));
 $('veil').hidden=!open;
 for(const el of document.querySelectorAll('.tl-bar,.work'))el.inert=open;
 if(open)($('nav').querySelector('.on')||$('category-close')).focus();
 else trigger.focus({preventScroll:true});
}
function changeMode(k){mode=k;filter='';page=0;q='';$('query').value='';toggleMenu(false);render();window.scrollTo(0,0)}
function fixHash(h){history.replaceState(null,'',location.pathname+(h?'#'+encodeURIComponent(h):''))}
function route(){let v='';try{v=decodeURIComponent(location.hash.slice(1))||new URLSearchParams(location.search).get('item')}catch{}if(DB.has(v))openPanel(v);else if(menu.some(x=>x[0]===v)||Object.hasOwn(topics,v))changeMode(v);else changeMode('home')}
let clear;
function message(m){let s=$('toast');s.textContent=m;s.hidden=false;clearTimeout(clear);clear=setTimeout(()=>s.hidden=true,2200)}
document.addEventListener('click',async ev=>{
 let b=ev.target.closest('button,[data-mode],#veil');if(!b){if(ev.target===$('sheet')&&ev.clientX<$('sheet').getBoundingClientRect().left)$('sheet').close();return}
 const d=b.dataset;
 if(b.id==='openmenu')toggleMenu(true);
 if(b.id==='veil'||b.id==='category-close')toggleMenu(false);
 if(b.id==='share')openPanel('share');
 if(b.id==='about'){toggleMenu(false);openPanel('about')}
 if(d.mode){
  if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
  ev.preventDefault();changeMode(d.mode);fixHash(mode);
  $('listname').focus({preventScroll:true})
 }
 if(d.open){openPanel(d.open,$('sheet').open,b);}
 if(d.back!==undefined){track.pop();let id=track.pop();openPanel(id,true);}
 if(d.close!==undefined)$('sheet').close();
 if(d.star){
  const k=d.star;
  stars.has(k)?stars.delete(k):stars.add(k);
  try{localStorage.setItem('tl-public-favorites-v1',JSON.stringify([...stars]))}catch{memory=false}
  render();
  if($('sheet').open)b.outerHTML=star(k);
  else message((stars.has(k)?'已收藏':'已取消收藏')+(memory?'':'，仅当前页面有效'));
  const root=$('sheet').open?$('panel'):$('main');
  (root.querySelector('[data-star="'+k+'"]')||$('listname')).focus({preventScroll:true});
 }
 if(d.chip!==undefined){
  filter=d.chip;page=0;render();
  Array.from($('facets').children).find(el=>el.dataset.chip===filter)?.focus({preventScroll:true});
 }
 if(d.page!==undefined){
  page=Number(d.page);render();$('listname').focus({preventScroll:true});
  $('listname').scrollIntoView({block:'start'});
 }

 if(d.copy!==undefined){
  let target=targetURL(d.copy);
  try{await navigator.clipboard.writeText(target);b.textContent='已复制链接'}catch{
   let input=document.createElement('input');input.className='copytext';input.setAttribute('aria-label','可复制的网站地址');input.value=target;input.readOnly=true;b.after(input);input.focus();input.select();input.setSelectionRange(0,input.value.length);
   let copied=false;try{copied=document.execCommand('copy')}catch{}
   if(copied){input.remove();b.textContent='已复制链接'}else{b.textContent='长按复制网址';b.disabled=true}
  }
 }
});
$('sheet').addEventListener('close',()=>{
 if($('sheet').open)return; // A new panel may already own focus.
 const origin=panelOrigin;
 panelOrigin=null;track=[];fixHash(mode);$('panel').replaceChildren();
 // A deep link has no opener. Respect native restoration and any later focus.
 const current=document.activeElement;
 if(!origin||(current&&current!==document.body&&current!==document.documentElement))return;
 const matching=Array.from($('main').querySelectorAll('[data-open]')).filter(button=>
  button.dataset.open===origin.id&&button.getClientRects().length);
 const button=matching.find(b=>b.classList.contains('entry')===origin.entry);
 (button||matching[0]||$('listname')).focus();
});
document.addEventListener('change',ev=>{if(ev.target.id==='sorting'){order=ev.target.value;page=0;render();$('sorting').focus({preventScroll:true})}});
document.addEventListener('input',ev=>{if(ev.target.id==='query'){q=ev.target.value.trim();filter='';page=0;render();window.scrollTo(0,0)}if(ev.target.id==='eventsQ'){eventCards(now(),ev.target.value)}});
document.addEventListener('keydown',ev=>{
 if(ev.isComposing||ev.defaultPrevented)return;
 if(document.body.classList.contains('drawer')){
  if(ev.key==='Escape'){ev.preventDefault();toggleMenu(false)}
  else if(ev.key==='Tab'){
   const links=$('side').querySelectorAll('a,button');
   const edge=ev.shiftKey?links[0]:links[links.length-1];
   if(ev.target===edge){
    ev.preventDefault();links[ev.shiftKey?links.length-1:0].focus();
   }
  }else if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k')toggleMenu(false);
  return;
 }
 if(ev.key==='/'&&!document.querySelector('dialog[open]')&&!ev.metaKey&&!ev.ctrlKey&&!ev.altKey&&!ev.target.closest('input,textarea,select,[contenteditable]')){
  ev.preventDefault();$('query').focus()
 }
});

function begin(rows){
 items=rows;for(let x of items){x.head=searchKey([x.name,x.id,x.key,x.series,x.kind,x.desc,x.question,topics[x.topic],x.source].join(' '));x.search=x.head+' '+searchKey(x.brief||'')+' '+searchKey(JSON.stringify(x.news||[]));DB.set(x.id,x)}
 quick();render();route();window.addEventListener('hashchange',route)
}
fetch('/collection.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw new Error('目录无法加载');return r.json()}).then(begin).catch(()=>{$('results').innerHTML='<div class="empty">互动目录暂时无法加载。<a class="action more" href="/catalog/all/">查看文字版</a></div>'});
