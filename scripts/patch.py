from pathlib import Path
def patch(out):
 f=out/'summer/summer.js';s=f.read_text()
 def sub(a,b):
  nonlocal s
  assert a in s,a
  s=s.replace(a,b)
 sub("function render(){",Path('design/summer-add.js').read_text()+Path('design/summer-exports.js').read_text()+'\nfunction render(){')
 sub("+'</span></div></article>'","+'</span></div><span class=\"act-state\">'+statusOf(x)+'</span>'+compareButton(x)+'</article>'")
 sub("$('reset').hidden=!active;","$('reset').hidden=!active;outputView(rows);")
 sub("function clearAll(){","function clearAll(){view='list';")
 sub("fav=!fav;","view='list';fav=!fav;")
 sub("filters=new Set(shortcut[1]);","view='list';filters=new Set(shortcut[1]);")
 sub('section=deep.group;clearAll();detail(deep)','if(!location.search){section=deep.group;clearAll()}detail(deep)')
 sub("show(x.name,","show(x.name,'<p>'+statusOf(x)+' · 资料核对至 2026-12-13</p>'+")
 sub('data-copy="https://tianliao.me/summer/#','data-copy="\'+E(location.origin)+\'/summer/#')
 s=s[:s.index("$('share').onclick=")]+"$('share').onclick=shareSelection;\n"
 s=s.replace(', sharedIds=null','').replace(" if(sharedIds)p.set('ids',Array.from(sharedIds).join(','));",'')
 s='\n'.join(l for l in s.splitlines() if not l.startswith(' sharedIds='))
 f.write_text(s)
 f=out/'catalog/desk.js';s=f.read_text()
 sub("""<small class="checkday">核对 '+e(x.checked)+'</small>""", """'+(x.data_page?'<small class="checkday">核对 '+e(x.checked)+'</small>':'')+'""")
 # The public catalog requires no visitor credentials.
 start=s.index("fetch('/collection.json'")
 s=s[:start]+"Promise.resolve(window.tlCollection)"+s[s.index(".then(begin)",start):]
 sub("['saved','本机收藏','star']","['saved','本机收藏','star'],['recent','最近访问','book']")
 sub("m==='home'||","m==='home'||m==='recent'&&recent().includes(x.id)||")
 sub("let flag=!!x.url","let flag=!!x.url&&!x.url.startsWith('/read/')&&!x.target")
 sub("e(note)+'</div>","e(note)+'</div><div class=\"v-meta\">'+e(({en:'English',zh:'中文',bilingual:'中英双语'})[x.language])+' · '+e(x.status)+(x.read_minutes?' · 约 '+x.read_minutes+' 分钟':'')+(x.updated_date?' · 内容更新 '+e(x.updated_date):'')+'</div>")
 sub("let base=q?items.filter(x=>matches(x.search,terms)):selection(mode);","let base=selection(mode).filter(x=>byValue(x)&&(!q||matches(x.search,terms)));")
 sub("const pending=found.filter(x=>x.access==='进行中')","const pending=$('stateV').value==='In Progress'||mode==='recent'||mode==='saved'||q?[]:found.filter(x=>x.access==='进行中')")
 sub("found=found.filter(x=>x.access!=='进行中')","found=found.filter(x=>!pending.includes(x))")
 sub("['abc','名称排序']","['new','最近内容更新'],['abc','名称排序']")
 sub("found.sort((a,b)=>order==='abc'","found.sort((a,b)=>order==='new'?(b.updated_date||'').localeCompare(a.updated_date||''):mode==='recent'&&!order?recent().indexOf(a.id)-recent().indexOf(b.id):order==='abc'")
 sub("+(idlist.includes(x.id)?","+(x.featured?1800:0)+(idlist.includes(x.id)?")

 sub("}\nconst now=()=>"," sync($('sheet').open?track.at(-1):null);$('forgetV').hidden=!recent().length;\n}\nconst now=()=>")
 sub("const targetURL=id=>'https://tianliao.me/'+(id?'read/'+encodeURIComponent(id)+'/':'');","const targetURL=id=>id?location.origin+DB.get(id).reader:address();")
 start=s.index("  content='<h2",s.index("if(id==='share')"))
 s=s[:start]+"""  content='<h2 id="drawername">分享当前目录</h2><p class="detaildesc">网址包括搜索词与筛选条件。收藏和最近访问仅在这台设备上显示。</p><div class="ctl">'+copyBtn('','复制筛选链接')+'</div><p class="address">'+e(address())+'</p><div id="vqr"></div>';
"""+s[s.index(' }else if(!x){',start):]
 sub("let link=x.url||x.target,rows=(x.links||[])","let link=x.target||(x.url.startsWith('/read/')?null:x.url),rows=x.related_projects")
 sub("e(x.checked)+' · <a href=\"/read/'+e(x.id)+'/\">打开文字版", "e(x.checked)+' · <a href=\"'+e(x.reader)+'\">打开全文")
 sub("+e(x.checkType)+'核对于 '+e(x.checked)+' · <a", "+(x.data_page?e(x.checkType)+'核对于 '+e(x.checked)+' · ':'')+'<a")
 sub("if(x)history.replaceState(null,'',location.pathname+'?item='+encodeURIComponent(x.id));","if(x){window.tlHistory.remember(x.id);sync(x.id)}if(id==='share')window.tlQR($('vqr'),address());")
 sub("function changeMode(k){mode=k;","function changeMode(k){fields.forEach(k=>$(k).value='');order='';mode=k;")
 s=s[:s.index("function fixHash")]+"function fixHash(){sync()}\n"+s[s.index('let clear;'):]
 sub("if(ev.target.id==='query'){q=", "if(ev.target.id==='query'){if(!q&&mode!=='home'&&mode!=='saved'&&mode!=='recent')mode='home';q=")
 sub("x.name,x.id,x.key","x.name,x.title_en,x.title_zh,x.description_en,x.tags.join(' '),x.id,x.key")
 sub("DB.set(x.id,x)","x.search+=' '+searchKey(x.fulltext);DB.set(x.id,x)")
 sub("quick();render();route();window.addEventListener('hashchange',route)","quick();restore();window.addEventListener('hashchange',restore);window.addEventListener('popstate',restore)")
 sub("let flag=!!x.url&&!x.url.startsWith('/read/')&&!x.target, type=x.access, note=x.desc;", "let flag=!!x.url&&!x.url.startsWith('/read/')&&!x.target, type=x.access, note=x.description_zh===x.title_zh?x.description_en:x.description_zh||x.desc;")
 sub("let title=mark(x)+", """let title='<img alt="" aria-hidden="true" class="entry-art" loading="lazy" width="72" height="48" src="'+e(x.thumbnail)+'">'+""")
 sub("x.source,x.key||x.access","x.source,x.access")

 sub("if(x.disclosure)", """const revisions=x.history.filter(v=>!['可核对的站内目录基线','V2 将已有页面纳入统一目录'].includes(v.note));
  if(revisions.length)content+='<details class="ed-history"><summary>版本记录</summary><ol>'+revisions.map(v=>'<li>'+e(v.date)+' · '+e(v.note)+'</li>').join('')+'</ol></details>';
  if(x.disclosure||x.field==='healthcare')""")

 sub("x.key?'<em>'+x.key+'</em>':ico", "ico")
 sub('''+(x.key?'<span class="mycode">'+e(x.series)+'</span>':'')+''','+')
 sub("let t=raw.trim();if(!t)continue;",r"let t=raw.trim().replace(/^(?:D|aP|H|R)\d{2}\s+(?:·\s*)?(?!\/)/,'');if(!t)continue;")
 sub("e(x.name)+'</b><div class=\"muted\">'", "e(x.name)+'</b>'+dataBadge(x)+'<div class=\"muted\">'")
 sub("e(y.name)+'</b><span class=\"muted\">'", "e(y.name)+'</b>'+dataBadge(y)+'<span class=\"muted\">'")
 sub("e(x.name)+'</h2><p class=\"detaildesc\">'","e(x.name)+'</h2>'+dataBadge(x)+'<p class=\"detaildesc\">'")
 sub("function readText(x){",'''function dataBadge(x){
 if(!x.label_zh)return '';
 const example=x.data_type==='example';
 return '<span class="tl-data '+(example?'example':'public')+'">'+e(x.label_zh)+'</span>';
}
function readText(x){''')
 sub("function begin(rows){",Path('design/catalog-add.js').read_text()+'\nfunction begin(rows){')
 sub("代码页列出 7 个代表项目","代码页列出 '+items.filter(x=>x.kind==='代码').length+' 个代表项目")
 sub("13 份阶段简报与 9 则方法笔记","'+items.filter(x=>x.access==='阶段简报').length+' 份阶段简报与 '+items.filter(x=>x.access==='方法笔记').length+' 则方法笔记")
 sub("if(d.close!==undefined)$('sheet').close();","if(d.close!==undefined){$('sheet').close();sync();}")
 sub("if(b.id==='share')","if(b.id==='share'||b.id==='shareV')")
 sub("!q&&mode!=='home'&&mode!=='saved'&&mode!=='recent'","false")
 sub("if(false)mode='home';","")
 f.write_text(s)

