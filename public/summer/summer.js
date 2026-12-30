'use strict';
const $=id=>document.getElementById(id);
const shapes={
pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.65"/>',
search:'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
down:'<path d="m6 9 6 6 6-6"/>',
save:'<path d="M5 5q0-2 2-2h10q2 0 2 2v16l-7-4.6L5 21Z"/>',
address:'<rect x="5" y="3" width="16" height="18" rx="3"/><path d="M3 7h4m-4 5h4m-4 5h4m3 0c0-4 7-4 7 0"/><circle cx="13.5" cy="9.5" r="2.3"/>',
close:'<path d="m6 6 12 12M6 18 18 6"/>',
museum:'<path d="M2 8l10-5 10 5v1H2zm3 4v6m5-6v6m4-6v6m5-6v6M2 21h20"/>',
spark:'<path d="m10 4 2.3 6.5L19 13l-6.7 2.5L10 22l-2.5-6.5L1 13l6.5-2.5ZM18 2v6m-3-3h6"/>',
robot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M10 3h4M8.5 12v1m7-1v1M10 16.5h4M1 12v3m22-3v3"/>',
shapes:'<circle cx="6.5" cy="6.5" r="4"/><path d="m17 2 5 9H12zm-3 12h7v7h-7zM4 14l6 6m0-6-6 6"/>',
ball:'<circle cx="12" cy="12" r="9.3"/><path d="m12 8 4 3-1.5 4.5h-5L8 11zM12 8V3m4 8 5-2m-6.5 6.5 3 4m-8-4-3 4M8 11 3 9"/>',
heart:'<path d="M12 21 4 13C-2 6 6 0 12 7c6-7 14-1 8 6Z"/><path d="M6 12h3l2-3 2 6 2-3h3"/>',
run:'<circle cx="15" cy="4.5" r="2"/><path d="m4 11 4-4 5 2 3 4 5-2M13 9l-3 6 6 1 1 6m-8-6-3 4H2"/>',
leaves:'<path d="M11 20Q-1 18 3 5q12 2 9 13-2-12 10-16 2 14-10 15v5M6 11l5 8m6-10-5 8"/>',
book:'<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
waves:'<path d="M2 13q3-3 6 0t6 0 7 0M2 18q3-3 6 0t6 0 7 0M6 11l5-5-5-3"/><circle cx="17" cy="7" r="2.5"/>',
kite:'<path d="M15 2 5 8l8 9 9-9zM5 8h17M15 2l-2 15q0 5-4 4t-5-2"/>',
racket:'<path d="M9 4q5-4 10 1t1 10l-7 3-7-7zm0 11-6 6"/><circle cx="19" cy="20" r="2"/>',
mountain:'<path d="m1 20 8-16 6 12 3-7 5 11ZM6 11l3 1 2-2"/>',
music:'<path d="M8 17V5l12-2v12M8 9l12-2"/><circle cx="5" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
tent:'<path d="m3 20 12-18M21 20 9 2M2 20h20M9 20l3-6 3 6"/>',
wechat:'<path d="M9 17H7l-4 2 1-4a7 7 0 0 1 5-12q6 0 8 5M6 9h.1m4-1h.1"/><path d="M16 9c8 0 8 7 5 9l1 3-4-1C8 22 7 9 16 9ZM14 14h.1m4 0h.1"/>'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+(shapes[n]||shapes.kite)+'</svg>';
const E=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const segments={
 play:[['multi','多日活动'],['day','日间活动'],['ten','含 10 岁'],['team','同伴合作'],['stem','数学与科学'],['arts','艺术人文'],['sport','运动游戏'],['skip','排除已列英语课'],['dates','2027 已公布']],
 care:[['pair','一对一陪伴记录'],['family','亲子同场'],['sport','运动体验'],['age','明确覆盖 13 岁'],['wechat','有微信入口']],
 exchange:[['am','美国渠道'],['sport','体育交流'],['stem','科技研学'],['email','有邮箱']]
};
const notes={play:'多日活动更容易再见到伙伴。往期日期仅供参考。',care:'请区分助教、志愿者与专职个训。2027 暑期名额待确认。',exchange:'请先核对年龄、学段、组团资格及本地集合方式。'};
const localKey='summer27.saved.v1';
let saved=new Set(),persistent=true;
try {saved=new Set(JSON.parse(localStorage.getItem(localKey)||'[]').filter(id=>camps.some(c=>c.id===id)))} catch {persistent=false}
let section='play',filters=new Set(),fav=false,bookFilter='any',bookQuery='',timer=0;
const hasWX=x=>x.wx||x.qr||x.official||x.mini;
const contactData=x=>[
 x.wx&&[x.wxLabel||'工作微信',x.wx,'copy'],
 x.official&&['微信公众号',x.official,'copy'],
 x.otherOfficial&&['另一公众号',x.otherOfficial,'copy'],
 x.mini&&['微信小程序',x.mini,'copy'],
 x.qr&&[x.qrLabel||'工作微信二维码',x.qrHint||'打开原文 · 找“报名方式”',links[x.qr]],
 x.email&&[x.mailLabel||'电子邮箱',x.email,'mailto:'+x.email],
 ...(x.phones||[]).map(([t,n])=>[t,n,'tel:'+(n.startsWith('+')?n:'+86'+n.replace(/^0/,'')).replaceAll('-','')])
].filter(Boolean);
function feature(x,f){
 if(f==='skip')return !x.tags.includes('language');
 if(f==='wechat')return !!hasWX(x);
 if(f==='email')return !!x.email;
 if(f==='am')return ['caya','hx','north','jball'].includes(x.id);
 return x.tags.includes(f);
}
function inCity(x,v){
 return !v||(v==='广州黄埔'?x.city==='广州'&&x.area==='黄埔区':x.city===v);
}
function matches(x,q){
 const text=[...([x.name,x.city,x.kind,x.brief].map(v=>window.tlToolText?.(v,'en')||'')),x.name,x.area,x.city,x.kind,x.state,x.season,x.org,x.place,x.brief,x.detail,x.age,x.tip,x.language,x.time,...contactData(x).flat(),...x.tags.map(k=>({stem:'数学 科学 科技 STEM',sport:'体育 运动',team:'组队 同伴',arts:'艺术',multi:'多日 营',ten:'10岁 10 岁',returning:'再次见面 伙伴'})[k]||'')].join(' ').toLowerCase();
 return q.toLowerCase().replaceAll('艾莎','爱莎').replaceAll('皮克球','匹克球').split(/\s+/).every(k=>text.includes(k));
}
function notify(s){
 clearTimeout(timer);$('feedback').textContent='';$('toast').textContent='';
 let target=$('modal').open?$('feedback'):$('toast');
 target.textContent=s;timer=setTimeout(()=>target.textContent='',2400)
}
function mark(x){
 const y=saved.has(x.id);
 return '<button class="save" aria-pressed="'+y+'" data-save="'+x.id+'" aria-label="'+(y?'取消收藏':'收藏')+E(x.name)+'">'+icon('save')+'</button>';
}
function tag(x){
 let which=x.tags.includes('dates')?'good':/旧址|受限|封闭|优先|门槛|岁起|代表团/.test(x.state)||x.language?'warn':'';
 return '<span class="state '+which+'">'+E(x.season)+'</span>';
}
function card(x){
 return '<article class="'+x.color+'"><div class="row"><div class="badges"><span class="symbol">'+icon(x.icon)+'</span><span>'+E(x.city)+' · '+E(x.kind)+'</span></div>'+mark(x)+'</div><h2><button data-id="'+x.id+'">'+E(x.name)+'</button></h2><div class="seasonline">'+tag(x)+'</div><p>'+E(x.brief)+'</p><div class="foot"><span class="caution">'+E(x.state)+'</span><span>'+(hasWX(x)?icon('wechat')+'微信与详情':x.email?'联系与详情':'查看详情')+'</span></div></article>';
}
function render(){
 let q=$('q').value.trim(),city=$('city').value,full=fav||!!q,active=!!(city||q||filters.size||fav);
 document.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',!full&&section===b.dataset.group));
 $('filters').hidden=full;
 $('filters').innerHTML=segments[section].map(([v,t])=>'<button data-filter="'+v+'" aria-pressed="'+filters.has(v)+'">'+t+'</button>').join('');
 $('saved').setAttribute('aria-pressed',fav);
 $('count').textContent=saved.size;
 const rows=camps.filter(x=>(full||x.group===section)&&(!fav||saved.has(x.id))&&(!q||matches(x,q))&&inCity(x,city)&&(full||[...filters].every(f=>feature(x,f))));
 $('results').textContent=(fav?'我的收藏':q?'全站搜索':'共')+' '+rows.length+' 项';
 $('note').textContent=fav?(persistent?'此浏览器中的收藏，点击书签可取消。':'收藏仅在当前页面有效。'):q?'正在搜索三个分类。':filters.has('skip')?'已隐藏列有英语课的项目，其余仍须确认。':filters.has('multi')?'多日活动含往期系列课，固定同组需向主办方确认。':filters.has('ten')?'年龄按已公布范围筛选，另核年级与 2027 年要求。':notes[section];
 $('cards').innerHTML=rows.length?rows.map(card).join(''):'<div class="empty"><strong>'+(fav&&!saved.size?'还没有收藏，点击项目右上角的书签即可保存。':'没有同时符合这些条件的项目。')+'</strong><p><button class="line" data-clear>回到全部项目</button></p></div>';
 $('reset').hidden=!active;
}
function clearAll(){fav=false;filters.clear();$('q').value='';$('city').value='';render()}
function show(title,html){
 $('paneltitle').textContent=title;$('detail').innerHTML=html;$('feedback').textContent='';
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;$('close').focus({preventScroll:true})
}
const openLink=(url,label)=>'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+E(label)+'</a>';
function contactRow([t,v,href]){
 let copy=href==='copy'||href.startsWith('mailto:')||href.startsWith('tel:');
 let inner=href==='copy'?E(v):href.startsWith('https:')?openLink(href,v):'<a href="'+E(href)+'">'+E(v)+'</a>';
 return '<div class="contact"><div class="what"><span>'+E(t)+'</span>'+inner+'</div>'+(copy?'<button class="copy" aria-label="复制'+E(v)+'" data-copy="'+E(v)+'">复制</button>':'')+'</div>'
}
function drawDirectory(){
 let filter=r=>bookFilter==='any'||(bookFilter==='wechat'?!r[2].startsWith('tel:')&&!r[2].startsWith('mailto:'):r[2].startsWith(bookFilter));
 const shown=camps.filter(x=>matches(x,bookQuery)).map(x=>[x,contactData(x).filter(filter)]).filter(([,a])=>a.length);
 $('listing').innerHTML=shown.length?shown.map(([x,rs])=>'<section class="record"><button class="nameLink" data-id="'+x.id+'" data-back="1">'+E(x.name)+'</button> '+tag(x)+rs.map(contactRow).join('')+'</section>').join(''):'<p>没有找到匹配的联系方式。可以试试机构简称。</p>';
 document.querySelectorAll('[data-book]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.book===bookFilter))
}
function directory(){
 show('活动通讯录','<p class="sub">只列有公开联络方式的项目。未注明微信同号的手机仅作电话使用。</p><label class="search">'+icon('search')+'<input type="search" aria-label="搜索通讯录" placeholder="搜索机构、手机号或邮箱" id="addrq" value="'+E(bookQuery)+'"></label><div class="tabs">'+[['any','全部'],['wechat','微信入口'],['mailto:','邮箱'],['tel:','电话']].map(([v,l])=>'<button class="copy" data-book="'+v+'">'+l+'</button>').join('')+'</div><div id="listing"></div>');
 $('addrq').oninput=()=>{bookQuery=$('addrq').value.trim();drawDirectory()};drawDirectory()
}
// Preserve the original citation as text when its PDF no longer resolves.
// Only link to the verified publisher, including in print and comparison views.
function sourceLink([key,label,archive]){
 const url=links[key];
 if(!archive)return openLink(url,label);
 return '<span lang="zh-CN" data-source-text>'+E(label)+'</span>'+
  '<span class="act-source-note"><span>'+E(archive.notice)+'</span>'+
  '<code>'+E(new URL(archive.path,url).href)+'</code>'+openLink(url,archive.publisher)+'</span>';
}
function detail(x,back=false){
 let fields=[['说明',x.state],['主办',x.org],['时间',x.time],['地点',x.place],['年龄',x.age]];
 fields[0][0]='机构';
 if(x.language)fields.push(['英语',x.language]);
 let contacts=contactData(x);
 show(x.name,(back?'<button id="backbook">返回通讯录</button>':'')+'<div class="row">'+tag(x)+mark(x)+'</div><dl class="facts">'+fields.map(([k,v])=>'<dt>'+k+'</dt><dd>'+E(v)+'</dd>').join('')+'</dl><p>'+E(x.detail)+'</p><p class="hint">'+E(x.tip)+'</p><h3>联系与报名</h3>'+(contacts.length?contacts.map(contactRow).join(''):'<p>暂未核到项目直联方式，请通过下方主办方原文查询。</p>')+'<h3>查看出处</h3><ul class="sources">'+x.sources.map(source=>'<li>'+sourceLink(source)+'</li>').join('')+'</ul><div class="actions"><button id="prepare" class="primary">生成咨询消息</button><button class="line" data-directory>查看通讯录</button><button class="line" data-copy="https://tianliao.me/summer/#'+E(x.id)+'">复制项目链接</button></div>');
 $('prepare').onclick=()=>inquiry(x,back);
 if(back)$('backbook').onclick=directory;
}
const common=[
 ['海外家庭可以个人报名、用护照登记、在当地集合吗？','Can overseas families apply directly, register with a passport and join locally?'],
 ['可以提供 2027 年日期、费用、报名入口和工作微信吗？','Could you share the 2027 dates, fees, application link and official WeChat contact?']
];
const support=[
 ['是否有固定老师一对一带领？志愿者和老师分别提供哪些支持？','Can one staff member stay with a participant throughout? What support comes from staff and from volunteers?'],
 ['家长能否陪同试一次约 30 分钟的活动？能否提前看流程、安静休息或提前离开？','Could a parent attend a 30-minute trial? Can we see a visual schedule, use a quiet break area and leave early?'],
 ['没有当地户籍、学籍或本地残疾证，可以短期自费参加吗？','Could a visitor attend on a short-term self-pay basis without local residency, school registration or a local disability certificate?']
];
const play=[
 ['可以只报下午或单周走读，不上英语课吗？能否选数学、科学或团队活动？','Can we attend afternoons only or one week without accommodation or language lessons? Are maths, science or team projects available instead?'],
 ['会和当地同龄孩子组成固定小组吗？每天有多少时间一起玩、合作完成任务？','Would participants work in stable groups with local peers? How much time is available for games and shared projects?']
];
function inquiry(x,back){
 const short=[
  ['活动能否提前预约？可以和其他同龄孩子结伴完成任务吗？','Can we book ahead and join other children of a similar age for shared activities?'],
  ['家长是否需要全程在场？集合地点和活动时段怎么安排？','Does a parent need to stay? What are the meeting point and hours?']
 ];
 const exchange=[
  ['是否有适合短期回国孩子的低龄组或亲子组？能否从美国个人申请？','Are there groups for younger participants or families? Can we apply directly from the United States?'],
  ['是否必须通过推荐机构组团？能否在中国集合？','Is a nominating organization required? May families join the group in China?']
 ];
 const qs=[...(x.group==='care'?support:x.group==='exchange'?exchange:['seed','baiyun','clay','tianxin','librarylab','hptech','math','makers','nanchang'].includes(x.id)?short:play),...common];
 const target='';
 const lead=x.enAsk||(x.id==='embassy'?'Is there a day option at ISA Science City in Guangzhou without English lessons?':(x.group==='care'?'Do you offer a short, supported activity for visiting teens?':'Do you offer a programme that visiting children can join for a short stay?'));
 show('咨询消息','<button id="return">返回项目详情</button><p>'+E(x.name)+' · '+E(x.season)+'</p><div class="actions"><label class="select"><select id="ages" aria-label="咨询年龄"><option value="4">4 岁</option><option value="5">5 岁</option><option value="6">6 岁</option><option value="7">7 岁</option><option value="8">8 岁</option><option value="9">9 岁</option><option value="10">10 岁</option><option value="11">11 岁</option><option value="12">12 岁</option><option value="13">13 岁</option><option value="14">14 岁</option><option value="15">15 岁</option><option value="16">16 岁</option><option value="17">17 岁</option><option value="18">18 岁</option><option value="">不写年龄</option></select>'+ '<span></span><span>'+icon('down')+'</span></label><label class="select"><select id="lang" aria-label="语言"><option value="zh">中文</option><option value="en">English</option></select><span></span><span>'+icon('down')+'</span></label></div><fieldset><legend>选择要问的内容</legend>'+qs.map(([ch],i)=>'<label class="check"><input type="checkbox" value="'+i+'" '+(((i===0&&!['hands','yaohua','gzsummer','seed'].includes(x.id))||(i===1&&x.id!=='yaohua')||i===qs.length-1)?'checked':'')+'>'+E(ch)+'</label>').join('')+'</fieldset><textarea rows="8" aria-label="可编辑的咨询消息" id="letter"></textarea><p class="sub">勾选或切换选项会重新生成文本。这里只复制，不会自动发送。</p><div class="actions"><button id="clip" class="primary">复制消息</button></div>');
 $('return').onclick=()=>detail(x,back);$('ages').value=target;
 if(document.documentElement.lang==='en')$('lang').value='en';
 const update=()=>{
 let age=$('ages').value,en=$('lang').value==='en',sel=Array.from($('detail').querySelectorAll('input:checked')).map(c=>qs[Number(c.value)][+en]);
 let hello=en?'Hello, we are planning a visit to China in summer 2027'+(age?' with a '+age+'-year-old':'')+'. '+lead:'您好！想咨询 2027 年暑期的「'+x.name+'」。'+(age?'孩子届时 '+age+' 岁。':'')+x.ask;
 if(!en&&x.id==='embassy'&&sel[0]===play[0][0])sel.shift();

 $('letter').value=hello+'\n\n'+sel.map((s,i)=>i+1+'. '+s).join('\n')+'\n\n'+(en?'Thank you!':'谢谢！')
 };
 $('detail').querySelectorAll('select, input').forEach(b=>b.onchange=update);update();$('clip').onclick=()=>copyText($('letter').value)
}
async function copyText(value){
 try{await navigator.clipboard.writeText(value);notify('已复制')}catch{
 let field=document.createElement('textarea');field.value=value;field.readOnly=true;field.setAttribute('aria-label','请手动复制');$('detail').append(field);field.focus();field.select();
 let copied=false;try{copied=document.execCommand('copy')}catch{}
 if(copied)field.remove();notify(copied?'已复制':'已选中文字，请长按复制')
 }
}
document.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el)return;
 let d=el.dataset;
 if(d.group){section=d.group;clearAll()}
 if(d.filter){filters.has(d.filter)?filters.delete(d.filter):filters.add(d.filter);render();document.querySelector('[data-filter="'+d.filter+'"]').focus({preventScroll:true})}
 if(d.id)detail(camps.find(c=>c.id===d.id),!!d.back);
 if(d.save){
  const id=d.save; saved.has(id)?saved.delete(id):saved.add(id);
  try{localStorage.setItem(localKey,JSON.stringify([...saved]))}catch{persistent=false}
  render();
  const node=$('detail').querySelector('[data-save]');if(node)node.outerHTML=mark(camps.find(x=>x.id===id));
  let next=($('modal').open?$('detail'):$('cards')).querySelector('[data-save="'+id+'"]');if(next)next.focus({preventScroll:true});
  notify((saved.has(id)?'已收藏':'已取消收藏')+(persistent?'':' · 仅当前页面有效'))
 }
 if(d.copy)copyText(d.copy);
 if(d.book){bookFilter=d.book;drawDirectory()}
 if(el.id==='contacts'||d.directory!==undefined){bookFilter='any';bookQuery='';directory()}
 if(d.clear!==undefined||el.id==='reset')clearAll();
});
$('saved').onclick=()=>{fav=!fav;filters.clear();$('city').value='';$('q').value='';render()};
$('q').oninput=()=>{filters.clear();render()};
$('city').onchange=render;
$('close').onclick=()=>$('modal').close();
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').close()});
render();
document.documentElement.classList.add('ready');
function openByHash(){
 const shortcut={'#days':['play',['multi','ten','day','skip']],'#together':['play',['multi','ten']],'#support':['care',[]],'#exchange':['exchange',[]]}[location.hash];
 if(shortcut){
  section=shortcut[0];fav=false;$('q').value='';$('city').value='';
  filters=new Set(shortcut[1]);render();
  history.replaceState(null,'',location.pathname+location.search);
  return
 }
 const deep=camps.find(x=>location.hash==='#'+x.id);
 if(deep){section=deep.group;clearAll();detail(deep)}
}
window.addEventListener('hashchange',openByHash);
$('modal').addEventListener('close',()=>{
 if(camps.some(x=>location.hash==='#'+x.id))history.replaceState(null,'',location.pathname+location.search)
});
openByHash();

$('share').onclick=()=>show('分享到微信','<div class="sharebody"><p>微信内可点右上角「···」转发给朋友，或长按保存下方图片。</p><div class="actions"><button class="primary" data-copy="https://tianliao.me/summer/">复制首页链接</button><a href="share.png" target="_blank" rel="noopener">打开分享原图</a></div><img src="share.png" alt="一起过暑假，长按识别二维码打开指南"><small>https://tianliao.me/summer/</small></div>');
