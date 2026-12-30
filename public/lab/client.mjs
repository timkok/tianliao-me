import {demoStore} from '../demo-store.mjs'
import {stage,applyBatch,demoBatch,readFiles} from './indexer.mjs'
import {app,validate} from './validation.mjs'
import {translate,localLabel} from './language.mjs?v=2'
import {makeCSV,download,backup,restore} from './transfer.mjs'
const isLab=app==='lab'
const artPaths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 compare:'M4 20V9m5 11V4m6 16V12m5 8V7',
 book:'M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2zM4 19a2 2 0 0 1 2-2h14M8 3v14',
 prompt:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4v-6V6a2 2 0 0 1 1-2zM7 10h10M7 14h6',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 check:'M4 12l5 5L20 6',card:'M2 6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 9h20M6 15h4',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
 cycle:'M3 10a9 9 0 0 1 16-4l2 3M16 9h5V4 M21 14a9 9 0 0 1-16 4l-2-3 M8 15H3v5',
 cal:'M4 5h16v16H4zM4 10h16M8 3v5m8-5v5M8 15h3M15 15h1',
 page:'M5 3h9l5 5v13H5z M14 3v6h5M9 13h6M9 17h5',
 home:'M2 11l10-8 10 8M5 9v12h14V9M10 21v-8h4v8',
 wallet:'M3 7l13-4v4M3 7h17v13H3zM20 11h-6v5h6',
}
const icon=k=>'<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="'+artPaths[k]+'"/></svg>'
const navIcons=isLab?['grid','compare','book','prompt','folder']:['home','wallet','cycle','cal','book','card']
const logo='<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="currentColor"/><path fill="var(--paper)" d="M5 8H27L23 12H16V20L12 24V12H5Z M19 14L23 11V21H28L24 25H19Z"/></svg>'
export async function start(){
const root=document.getElementById("tianv11"+app)
if(!root||root.dataset.ready)return
root.dataset.ready="1"
root.innerHTML='<aside class="rail"><div class="logo">'+logo+(isLab?'Decision Lab':'Life OS')+'</div><small>'+(isLab?'RESEARCH':'PERSONAL')+'</small><nav aria-label="工作区"></nav><div class="person"><span class="avatar">TL</span><div><b>Tian Liao</b><small>浏览器示例</small></div></div></aside><div class="workspace"><header><div class="tiny">'+icon('grid')+'<b>仅供演示</b> 请勿录入真实资料</div><div class="flex"><span role="status" data-save>读取中…</span><button type="button" data-do="lang" aria-label="EN · Switch to English">EN</button></div></header><div role="alert" hidden></div><div data-body class="flow"><p>正在读取示例…</p></div><footer hidden><div class="bar"><span>改动只保存在此浏览器。可导出备份或重置示例。</span><div class="flex"><button data-do="export">备份 JSON</button><button data-do="csv">导出 CSV</button><button data-do="restore">恢复备份</button><button data-do="reset">重置示例</button></div></div><input type="file" data-restore hidden accept="application/json,.json"></footer></div>'

const $=s=>root.querySelector(s),body=$('[data-body]'),nv=$('nav'),esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))
// Never run free text, source material or saved notes through the UI dictionary.
const literal=value=>'<span data-raw>'+esc(value)+'</span>'
// Keep the buttons mounted so Enter, Space and the next Tab stay in the same group.
function tabs(names){
 if(!nv.childElementCount)nv.innerHTML=names.map((name,i)=>
  '<button data-do="tab" data-index="'+i+'">'+icon(navIcons[i])+'<span></span></button>').join('')
 names.forEach((name,i)=>{
  const button=nv.children[i],label=button.querySelector('span'),text=labelFor(name)
  if(label.textContent!==text)label.textContent=text
  button.classList.toggle('chosen',p===i)
  button.setAttribute('aria-pressed',String(p===i))
 })
}
const button=(label,action,i=0,primary=false)=>'<button type="button" data-do="'+action+'" data-index="'+i+'" class="'+(primary?'go':'')+'">'+label+'</button>'
const metric=(caption,value)=>'<article class="metric">'+icon(({'研究项目':'folder','独立运行':'compare','尚未裁决':'clock','保守可用':'wallet','待报销':'clock','订阅本期净额':'cycle'})[caption]||'page')+'<small>'+esc(caption)+'</small><div class="num">'+esc(value)+'</div></article>'
const tday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
const input=(name,label,val='',kind='text',required=true)=>'<label>'+esc(label)+'<input name="'+name+'" type="'+kind+'" value="'+esc(val)+'" '+(required?'required':'')+(kind==='number'?' min="0" max="9999999" step=".01"':' maxlength="500"')+'></label>'
const journal=(subject='')=>'<article class="flow"><h2>记录决定</h2><form data-kind="decision" class="flow">'+input('subject','问题',subject)+input('choice','备选与当前选择')+input('reason','判断依据和未知因素')+'<div class="duo">'+input('expected','预期结果')+input('review','复盘日期',tday(),'date')+'</div><button class="go">保存决定</button></form></article>'+db.decisions.map((d,i)=>'<article class="flow journalcard"><div class="bar"><h2 data-raw>'+esc(d.subject)+'</h2><span class="pill">'+(d.history.length?'已复盘':d.review<=tday()?'待复盘':esc(d.review))+'</span></div><b data-raw>'+esc(d.choice)+'</b><p data-raw>'+esc(d.reason)+'</p><p>预期 · '+literal(d.expected)+'</p><details><summary>当时的依据</summary><pre>'+esc(d.evidence)+'</pre></details>'+button('导出摘要','summary',i)+d.history.map(h=>'<div class="banner" data-raw>'+esc(h.date)+' · '+esc(h.outcome)+'<p>'+esc(h.cause||"")+" "+esc(h.next)+'</p></div>').join('')+'<details><summary>记录复盘</summary><form class="flow" data-kind="review" data-index="'+i+'">'+input('outcome','实际结果与差距')+input('cause','原因与改进','', 'text',false)+input('next','下次行动')+'<button class="go">保存复盘</button></form></details></article>').join('')
function common(kind,values,index){
 if(kind==='decision'){db.decisions.unshift({...values,created:new Date().toISOString(),evidence:context(),history:[]});return true}
 if(kind==='review'){db.decisions[index].history.push({...values,date:tday(),stamp:new Date().toISOString()});return true}
 return false
}

let english=false,busy=0
const msg=(s,en)=>english?en:s
const labelFor=value=>english?localLabel(value):value
function warn(s=''){const box=$('[role=alert]');box.hidden=!s;box.textContent=s}
function status(s){$('[data-save]').textContent=s}
const store=demoStore('public-demo-v1-'+app,validate)
function storageNotice(){
 const reason=store.problem
 if(!reason){
  status(store.hasRecord?msg('已保存到本机','Saved on device'):msg('示例数据','Sample data'))
  return
 }
 status(msg('仅本页','This tab only'))
 if(reason==='changed')warn(msg('本机记录已更改或被清除。请先导出本页改动，再刷新。','The saved copy changed or was cleared. Export your edits before reloading.'))
 else if(reason==='unreadable')warn(msg('本机记录格式异常，原件已保留。本页改动请导出备份。','The saved copy could not be verified and is unchanged. Export edits from this tab.'))
 else if(reason==='tabOnly')warn(msg('备份只在本页打开，本机原件已保留。离开前请导出改动。','Backup open in this tab only. The saved copy is unchanged. Export edits before leaving.'))
 else if(reason==='invalid')warn(msg('记录未通过校验，未保存。','Invalid record. Changes were not saved.'))
 else warn(msg('无法使用本机存储，离开前请导出备份。','Local storage unavailable. Export a backup before leaving.'))
}
function save(){
 if(store.write(db))warn()
 storageNotice()
}
function paint(jump=false){
 nv.setAttribute('aria-label',msg('工作区','Workspace'))
 render()
 const due=db.decisions.filter(d=>!d.history.length&&d.review<=tday()).length
 if(!p&&due)body.insertAdjacentHTML('afterbegin','<div class="banner bar"><b>'+due+' 项决定待复盘</b>'+button('查看复盘','tab',isLab?2:4)+'</div>')
 const j=body.querySelector('form[data-kind="decision"]')
 if(j){
  const input=document.createElement('input');input.placeholder='搜索决定和复盘';input.type='search';input.setAttribute('aria-label',labelFor('搜索决定和复盘'));input.oninput=()=>body.querySelectorAll('.journalcard').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(input.value.toLowerCase()))
  if(db.decisions.length)j.closest('article').after(input)
 }
 $('footer').hidden=false
 if(english)translate(root)
 if(jump)window.scrollTo({top:0})
}
async function listen(){
 db=store.read()||db
 storageNotice()
 root.addEventListener('click',async e=>{
  const el=e.target.closest('[data-do]');if(!el)return
  const what=el.dataset.do,i=Number(el.dataset.index),prev=JSON.stringify(db)
  if(what==='tab'&&nv.contains(el)&&p===i)return
  if(!store.problem)warn()
  if(what==='lang'){
   english=!english;document.documentElement.lang=english?'en':'zh-CN'
   el.textContent=english?'中文':'EN'
   el.setAttribute('aria-label',english?'中文 · 切换到中文':'EN · Switch to English')
   root.querySelector('.tiny').innerHTML=icon('grid')+(english?'<b>Demo</b> Sample data only':'<b>仅供演示</b> 请勿录入真实资料')
   root.querySelector('.person small').textContent=english?'Browser demo':'浏览器示例'
   storageNotice()
   $('footer .bar>span').textContent=msg('改动只保存在此浏览器。可导出备份或重置示例。','Changes stay in this browser. Export a copy or reset the sample.')
   ;['备份 JSON','导出 CSV','恢复备份','重置示例'].forEach((s,i)=>root.querySelectorAll('footer button')[i].textContent=s)
  }
  else if(what==='tab'){p=i;selection=Math.max(0,selection)}
  else if(what==='reset'){
    if(!confirm(msg('重置将覆盖本站的示例改动。确定继续？','Replace changes with the initial demo?')))return
    db=initial();p=0;selection=0;clearContext()
  }
  else if(what==='export'){download(app+'-demo-'+tday()+'.json',await backup(db));return}
  else if(what==='csv'){download(app+'-'+tday()+'.csv',makeCSV(db));return}
  else if(what==='restore'){$('[data-restore]').click();return}
  else if(what==='summary'){
    const d=db.decisions[i],brief=[d.subject,d.choice,d.expected,d.review].join('\n')
    if(confirm(brief+'\n\n'+msg('只导出以上摘要？','Export this summary only?'))) download('decision-summary.json',JSON.stringify({subject:d.subject,choice:d.choice,expected:d.expected,review:d.review}))
    return
  }
  else if(action(what,i)===false)return
  if(prev!==JSON.stringify(db))save()
  paint(['tab','compare','decide','benefitDecision','openProject','reset','addTask'].includes(what))
 })
 root.addEventListener('submit',async e=>{
  e.preventDefault()
  const form=e.target,kind=form.dataset.kind,index=Number(form.dataset.index),v=Object.fromEntries(new FormData(form))
  if(kind==='staging')return
  for(const [key,t] of Object.entries(v))if(typeof t==='string')v[key]=t.trim()
  if(Object.values(v).some(t=>typeof t==='string'&&/\d{12,}/.test(t.replace(/[ -]/g,''))&&!/^\d{4}-\d\d-\d\d/.test(t))){warn(msg('请勿输入卡号、证件号或敏感资料。','Please omit account numbers and personal IDs.'));return}
  if(!store.problem)warn()
  const prev=JSON.stringify(db)
  if(!common(kind,v,index))submit(kind,v,index)
  if(!validate(db)){db=JSON.parse(prev);warn(msg('格式有误，未保存。','Invalid data. Nothing saved.'));return}
  if(prev!==JSON.stringify(db))save()
  paint()
  if(kind==='decision')body.querySelector('.journalcard')?.scrollIntoView({block:'center'})
 })
 $('[data-restore]').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return
  try{
   if(file.size>1500000)throw Error('size')
   const data=await restore(await file.text())
   const question=store.problem?
    msg('备份校验通过。仅在本页打开？本机原件会保留。','Valid backup. Open in this tab only and keep the saved copy?'):
    msg('备份校验通过。替换本站示例数据？','Valid backup. Replace this workspace?')
   if(!confirm(question))return
   db=data;p=0;selection=0;clearContext()
   if(store.problem){store.keepSavedCopy();storageNotice()}
   else save()
   paint(true)
  }catch{warn(msg('备份已损坏、过大或来自其他站点。现有记录未改动。','Invalid, oversized or incompatible backup. Nothing was changed.'))}
 }
 window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=true}})
 paint()
}
let p=0,selection=0


function initial(){return {projects:[
 {name:'市场准入 · 覆盖率预测',program:'Pharma Intelligence',question:'两个覆盖率可以直接比较吗？',runs:[['OpenAI','68%','可评估人群','34 个符合条件的样本中，按 50 个可评估样本作分母，34 / 50 = 68%。','样例 A · 表 2'],['Claude','52%','所有参保人','52 个符合条件的样本中，按全部 100 个样本作分母，52 / 100 = 52%。','样例 B · 附录 1']],reviews:[]},
 {name:'药品组合 · 收入情景',program:'Pharma Intelligence',question:'两种净收入预测的假设差在哪里？',runs:[['Claude','$12M','折让 4%','基数 $12.5M，按 4% 折让。','情景 A · §3'],['Gemini','$10M','折让 20%','基数 $12.5M，按 20% 折让。','情景 B · §2']],reviews:[]},
 {name:'AI 研究成本与完成率',program:'Decision Science',question:'交付量不同，哪些项目还需要复查？',runs:[['Gemini','84%','25 个任务','21 项有回执，4 项未核实。','清单 A · 第 5 行'],['OpenAI','88%','25 个任务','22 项有回执，3 项未核实。','清单 B · 第 8 行']],reviews:[]},
 {name:'商业决策 · 需求敏感性',program:'Decision Science',question:'采用哪一档转化假设？',runs:[['OpenAI','4,800','转化率 8%','样本基数 60,000，转化率 8%。','模型 A · B2'],['Claude','4,200','转化率 7%','样本基数 60,000，转化率 7%。','模型 B · C2']],reviews:[]}],decisions:[],prompts:[]}}
const examples=initial().projects
const reviewStates=['口径不同','证据不足','支持','反驳','待核实']
const reviewLabel=value=>reviewStates.includes(value)?labelFor(value):value
const sampleImport='覆盖率 · 导入演示'
function isSampleImport(project){
 return project.name===sampleImport&&project.program==='Sandbox'&&
  demoBatch().every(row=>project.files?.some(file=>file.path===row.path&&file.text===row.text))
}
// Imported runs and manually written lookalikes must retain their original wording.
function exampleFor(project){
 return examples.find(seed=>seed.name===project.name&&seed.program===project.program&&seed.question===project.question&&
  seed.runs.every((run,i)=>JSON.stringify(run)===JSON.stringify(project.runs[i])))
}
const display=(project,key)=>english&&(exampleFor(project)||isSampleImport(project))?localLabel(project[key]):project[key]
let db=initial()
function context(){const r=db.projects[selection];return [r.name,...r.runs.map(a=>a.join(' · ')),...(r.files||[]).map(f=>f.path+' v'+f.version+' · '+f.hash),...r.reviews.map(x=>x.state+' · '+x.why)].join('\n')}
function action(what,i){
 if(what==='compare'){selection=i;p=1;leftRun=0;rightRun=1}
 if(what==='decide')p=2
 if(what==='addProject'){const d=$('[data-new]');d.open=true;d.scrollIntoView({block:'center'});d.querySelector('input').focus();return false}
 if(what==='discard')batch=null

 if(what==='try'){stage(db.projects,sampleImport,'Sandbox',demoBatch(i)).then(report=>{batch={...report,sample:true};paint()});return false}
 if(what==='commit'&&batch){
 const next=structuredClone(db)
 const target=applyBatch(next.projects,batch)
 if(new TextEncoder().encode(JSON.stringify(next)).length>1300000){warn(msg('超出 1.3 MB 演示空间，本次未导入。','Over the 1.3 MB limit. Nothing was imported.'));return false}
 if(target>=0){db=next;selection=target;leftRun=0;rightRun=1;p=1;batch=null;window.scrollTo({top:0})}
 }
}
function submit(k,v){
 if(k==='reviewClaim')db.projects[selection].reviews.unshift({...v,stamp:new Date().toISOString(),pair:[leftRun,rightRun],sources:db.projects[selection].runs.map(x=>x[4])})
 if(k==='project'){db.projects.unshift({name:v.name,program:v.program,question:v.question,runs:[manual(v)],reviews:[]});selection=0;leftRun=0;rightRun=1;p=1}
 if(k==='run')db.projects[selection].runs.push(manual(v))
 if(k==='prompt')db.prompts.unshift({...v,date:tday()})
}
const runForm=()=>'<div class="duo">'+input('model','模型或运行名称')+input('claim','结论或数字')+input('basis','假设、单位和分母')+input('location','出处和位置')+'</div>'+input('evidence','原文或摘录')+methods()
// Changing a project rebuilds the two reports. Preserve the active selector,
// but do not move focus if a change was dispatched from somewhere else.
function refreshChoice(field,selector){
 const focused=document.activeElement===field
 paint()
 if(focused)$(selector)?.focus()
}
function render(){
 tabs(['研究总览','模型对比','决策日志','提示词','资料导入'])
 const proj=db.projects[selection]
 if(p===0){
 body.innerHTML='<div class="lead"><div><h1>研究总览</h1><p>选择一个项目，核对结论和证据。</p></div><div class="flex">'+button('导入资料','tab',4)+button('新建项目','addProject',0,true)+'</div></div><div class="trio compact">'+metric('研究项目',db.projects.length)+metric('独立运行',db.projects.reduce((s,r)=>s+r.runs.length,0))+metric('尚未裁决',db.projects.filter(x=>!x.reviews.length).length)+'</div><h2 class="list-title">最近研究</h2><article><div class="filters flex"><input data-query type="search" placeholder="搜索项目、模型、结论" aria-label="搜索研究">'+opts('全部计划','program',db.projects.map(x=>x.program))+opts('全部状态','state',db.projects.map(x=>x.reviews[0]?.state||'待核实'))+opts('全部模型','model',db.projects.flatMap(x=>x.runs.map(r=>r[0])))+'</div>'+db.projects.map((x,i)=>'<div data-result="'+i+'"><div class="bar row"><div class="doc">'+icon('page')+'</div><div class="grow"><h3 data-raw>'+esc(display(x,'name'))+'</h3><small>'+literal(x.program)+' · '+x.runs.length+' 次运行</small></div><span class="pill '+(x.reviews.length?'':'amber')+'">'+literal(reviewLabel(x.reviews[0]?.state||'待核实'))+'</span>'+button('比较','compare',i)+'</div></div>').join('')+'<p data-nothing hidden>没有符合条件的项目。</p></article><article><details data-new><summary>新增示例项目</summary><form data-kind="project" class="flow">'+input('name','项目名称')+input('program','研究计划')+input('question','决策问题')+runForm()+'<button class="go">保存第一份报告</button></form></details></article><p>示例为合成数据。平台名称仅演示比较方式，不能作为实际模型评测。</p>'
 filters()
 }
 if(p===1){
 body.innerHTML='<label>研究项目<select data-proj>'+db.projects.map((x,i)=>'<option data-raw '+(i===selection?'selected':'')+' value="'+i+'">'+esc(display(x,'name'))+'</option>').join('')+'</select></label><div class="banner"><h2 data-raw>'+esc(display(proj,'question'))+'</h2><p>'+(new Set(proj.runs.map(x=>x[2])).size>1?'存在口径或假设差异，请先对齐。':'仍需核对来源与统计期间。')+'</p></div>'+compareCards(proj)+'<article><details><summary>添加独立运行</summary><form class="flow" data-kind="run">'+runForm()+'<button class="go">添加运行</button></form></details></article><article class="flow"><h2>证据核查</h2><form data-kind="reviewClaim" class="flow"><label>判断<select name="state">'+reviewStates.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'+input('why','审核理由与还缺的证据')+input('missing','如何解决分歧','','text',false)+'<div class="flex"><button class="go">保存裁决</button>'+button('记录决定','decide')+'</div></form>'+proj.reviews.map(x=>'<div class="row"><span class="pill">'+literal(reviewLabel(x.state))+'</span> '+literal(x.why)+'<p data-raw>'+esc(x.missing)+'</p><small>'+esc(x.stamp)+'</small></div>').join('')+'</article>'
 body.insertAdjacentHTML('beforeend',artifact(proj))
 $('[data-proj]').onchange=e=>{selection=Number(e.target.value);leftRun=0;rightRun=1;refreshChoice(e.target,'[data-proj]')}
 root.querySelectorAll('[data-side]').forEach(s=>s.onchange=()=>{
 const index=Number(s.value)
 if(s.dataset.side==='0'){if(rightRun===index)rightRun=leftRun;leftRun=index}else{if(leftRun===index)leftRun=rightRun;rightRun=index}
 refreshChoice(s,s.dataset.side==='0'?'[data-side="0"]':'[data-side="1"]')
 })
 }
 if(p===4)importView()
 if(p===2)body.innerHTML='<div class="lead"><h1>记录与复盘</h1></div><div class="banner">当前依据 · '+literal(display(proj,'name'))+'</div>'+journal(display(proj,'question'))
 if(p===3)body.innerHTML='<div class="lead"><h1>提示词</h1></div><article><form class="flow" data-kind="prompt">'+input('heading','提示词名称')+'<label>新版本<textarea name="text" required rows="4" maxlength="4000"></textarea></label><button class="go">保存版本</button></form></article>'+db.prompts.map((x,i)=>'<article><h2 data-raw>'+esc(x.heading)+' · v'+db.prompts.slice(i).filter(y=>y.heading===x.heading).length+'</h2><small>'+esc(x.date)+'</small><pre>'+esc(x.text)+'</pre></article>').join('')
}
let batch=null,focused=false
function clearContext(){batch=null;focused=false}
function importView(){
 const report=batch?'<article class="flow"><div class="bar"><h2 data-raw>'+esc(batch.sample?labelFor(batch.name):batch.name)+'</h2><span class="pill" data-raw>'+esc(batch.program)+'</span></div><div class="flex">'+Object.entries(english?{add:'New',update:'Updated',duplicate:'Duplicates',skip:'Skipped',failure:'Failed'}:{add:'新增',update:'更新',duplicate:'重复',skip:'跳过',failure:'失败'}).map(([t,z])=>'<span class="pill">'+z+' '+batch.rows.filter(r=>r.op===t).length+'</span>').join('')+'</div>'+batch.rows.map(r=>'<div class="row"><b data-raw>'+esc(r.path)+'</b><small data-raw>'+esc([r.run,r.op,labelFor(r.why)||'v'+r.version].filter(Boolean).join(' · '))+'</small></div>').join('')+(batch.rows.some(r=>['update','add'].includes(r.op))?button('确认导入','commit',0,true):'<p>没有待写入的变更。</p>')+button('取消','discard')+'</article>':''
 body.innerHTML='<div class="lead"><div><h1>资料导入</h1><p>只保存确认后的快照，未开启持续同步。</p></div></div><article class="flow"><h2>演示文件夹</h2><p>两次独立运行各含一份清单和一份报告。可反复预览，验证重复识别及修订留档。</p><div class="flex">'+button('导入示例','try',0,true)+button('预览修订版','try',1)+'</div></article>'+report+
 '<article class="flow"><h2>本地文件</h2><p>支持 UTF-8 的 CSV、JSON、Markdown 和 TXT。每批至多 64 份、合计 500 KB。可选择电脑上已同步的示例文件夹。</p><form data-kind="staging" class="flow"><div class="duo">'+input('name','项目名称',msg('演示导入','Sample import'))+input('program','研究计划','Sandbox')+input('run','备用运行名称（可选）','','text',false)+'</div><label><input type="checkbox" required name="demo">我选择的是不含隐私或工作资料的示例文件</label><div class="duo"><label>选择文件<input type="file" name="files" multiple accept=".md,.csv,.json,.txt"></label><label>选择文件夹<input type="file" name="folder" webkitdirectory multiple></label></div><button class="go">预览导入</button></form></article>'
 const form=$('[data-kind=staging]')
 form.onsubmit=async e=>{
  e.preventDefault();const data=new FormData(form)
  try{
   const list=[...form.elements.namedItem('files').files,...form.elements.namedItem('folder').files]
   const name=data.get('name').trim(),program=data.get('program').trim()
   if(!name||!program)throw Error('需填写名称和计划。')
   const rows=await readFiles(list,data.get('run').trim())
   batch=await stage(db.projects,name,program,rows)
   paint(true)
  }catch(e){warn(labelFor(e.message))}
 }
}
function artifact(x){
 if(!x.files?.length)return ''
 return '<article class="flow"><h2>查看原文件</h2><small>'+msg('手动快照','Manual snapshot')+' · '+esc(x.lastImport)+' · '+msg('未持续同步','Continuous sync off')+'</small>'+x.files.map(f=>'<details><summary data-raw>'+esc(f.run)+' · '+esc(f.path)+' · v'+esc(f.version)+'</summary><small>SHA-256 · '+esc(f.hash)+'</small><small data-raw>'+esc(f.stamp)+' · '+esc(f.status)+'</small><pre data-raw>'+esc(f.text)+'</pre></details>').join('')+'</article>'
}
function methods(){
 return '<details><summary>方法与运行记录</summary><div class="duo">'+input('method','研究方法','','text',false)+input('cutoff','证据截止日','','date',false)+input('effort','声明的推理强度','','text',false)+input('cost','记录成本 USD','','number',false)+input('runtime','耗时（分钟）','','number',false)+input('version','任务版本','','text',false)+input('sourceDate','来源日期','','date',false)+input('level','交付依据','','text',false)+'</div></details>'
}
function manual(v){return [v.model,v.claim,v.basis,v.evidence,v.location,crypto.randomUUID(),v.method||'Unknown',v.cutoff||'Unknown',v.effort||'Unknown',v.cost||'Unknown',v.runtime||'Unknown',v.version||'Unknown',v.sourceDate||'Unknown',v.level||'Not verified']}
function runDetails(r){return '<div class="row">'+['方法','证据截止日','推理强度（声明）','成本 USD','分钟','任务版本','来源日期','交付依据'].map((t,i)=>'<p>'+labelFor(t)+' · '+literal(r[i+6]||'Unknown')+'</p>').join('')+'<small>平台观测模型 · Unknown</small></div>'}
const opts=(label,key,values)=>'<select aria-label="'+labelFor(label)+'" data-filter="'+key+'"><option value="">'+label+'</option>'+[...new Set(values)].map(x=>'<option data-raw value="'+esc(x)+'">'+esc(key==='state'?reviewLabel(x):x)+'</option>').join('')+'</select>'
function filters(){
 const list=db.projects,search=$('[data-query]'),panels=[...root.querySelectorAll('[data-filter]')]
 if(english)search.placeholder='Projects, models, claims'
 search.setAttribute('aria-label',msg('搜索研究','Search projects, models and claims'))
 const summary=document.createElement('p')
 summary.setAttribute('role','status')
 summary.dataset.raw=''
 summary.hidden=true
 search.parentElement.after(summary)
 function filter(){
 if(!search.isConnected)return
 const query=search.value.trim().toLowerCase()
 const [plan,state,model]=panels.map(x=>x.value)
 let count=0
 root.querySelectorAll('[data-result]').forEach(el=>{
 const item=list[Number(el.dataset.result)]
 const example=query&&exampleFor(item)
 const match=!query||JSON.stringify(item).toLowerCase().includes(query)||
  (example&&[example.name,example.question,...example.runs.flat()].some(value=>localLabel(value).toLowerCase().includes(query)))
 el.hidden=!!((plan&&item.program!==plan)||(state&&(item.reviews[0]?.state||'待核实')!==state)||(model&&!item.runs.some(r=>r[0]===model))||!match)
 if(!el.hidden)count++
 })
 $('[data-nothing]').hidden=count>0
 // Native controls can truncate a user-defined name. Echo active choices in wrapping text.
 const active=panels.filter(el=>el.value).map(el=>el.selectedOptions[0].textContent)
 summary.hidden=!query&&!active.length
 summary.textContent=summary.hidden?'':[msg(count+' 个项目',count+(count===1?' project':' projects')),...active].join(' · ')
 }
 search.oninput=filter;panels.forEach(x=>x.onchange=filter)
 // The language switch restores search first, then each native select, in the same task.
 queueMicrotask(filter)
}
function compareCards(proj){
 const indexes=(proj.runs.length<=2?proj.runs.map((_,i)=>i):[leftRun,rightRun])
 return '<div class="duo">'+indexes.map((index,side)=>{
 const r=proj.runs[index]||proj.runs[0]
 const sample=english&&exampleFor(proj)?.runs[index]
 const field=i=>esc(sample?localLabel(r[i]):r[i])
 return '<article class="flow">'+(proj.runs.length>2?'<select data-side="'+side+'" aria-label="'+msg('选择运行','Choose a run')+'">'+proj.runs.map((opt,n)=>'<option data-raw value="'+n+'" '+(n===index?'selected':'')+'>'+esc(opt[0])+' · Run '+(n+1)+'</option>').join('')+'</select>':'<div class="bar"><h3 data-raw>'+esc(r[0])+'</h3><span class="pill">Run '+(index+1)+'</span></div>')+'<div class="num" data-raw>'+esc(r[1])+'</div><p data-raw>'+field(2)+'</p><details><summary>核对原文</summary><b data-raw>'+field(4)+'</b><pre data-raw>'+field(3)+'</pre>'+runDetails(r)+'</details></article>'
 }).join('')+'</div>'
}
let leftRun=0,rightRun=1

await listen()
if(new URLSearchParams(location.search).get('lang')==='en'){
 root.querySelector('[data-do="lang"]').click()
}
}

start();
