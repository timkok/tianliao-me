import {demoStore} from '../demo-store.mjs'
import {balance,bill,shift,multiple,deadlines} from './ledger.mjs'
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
root.innerHTML='<aside class="rail"><div class="logo">'+logo+(isLab?'Decision Lab':'Life OS')+'</div><small>'+(isLab?'RESEARCH':'PERSONAL')+'</small><nav aria-label="工作区"></nav><div class="person"><span class="avatar">TL</span><div><b>Tian Liao</b><small>浏览器示例</small></div></div></aside><div class="workspace"><header><div class="tiny">'+icon('grid')+'<b>仅供演示</b> 请勿录入真实资料</div><div class="flex"><span role="status" data-save>读取中…</span><button type="button" data-do="lang" aria-label="Switch language">EN</button></div></header><div role="alert" hidden></div><div data-body class="flow"><p>正在读取示例…</p></div><footer hidden><div class="bar"><span>改动只保存在此浏览器。可导出备份或重置示例。</span><div class="flex"><button data-do="export">备份 JSON</button><button data-do="csv">导出 CSV</button><button data-do="restore">恢复备份</button><button data-do="reset">重置示例</button></div></div><input type="file" data-restore hidden accept="application/json,.json"></footer></div>'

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
 clearIssue()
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
 // Repeated actions need the row name as context for keyboard and screen-reader users.
 for(const step of body.querySelectorAll('[data-do=done],[data-do=post],[data-do=undo]')){
  const row=step.closest('.row'),title=row.querySelector('h3')
  title.id=(step.dataset.do==='done'?'life-task-':'life-entry-')+step.dataset.index
  for(const action of row.querySelectorAll('button[data-do]'))action.setAttribute('aria-describedby',title.id)
 }
 for(const step of body.querySelectorAll('[data-do=range]'))step.setAttribute('aria-pressed',String(Number(step.dataset.index)===interval))
 if(jump)window.scrollTo({top:0})
}
function reveal(field){
 if(!field)return
 field.focus({preventScroll:true})
 // Native focus can leave the lower edge and focus ring outside the viewport.
 const bounds=field.getBoundingClientRect()
 if(field.tagName==='INPUT'||bounds.top<8||bounds.bottom>window.innerHeight-8)
  field.scrollIntoView({block:'center',inline:'nearest'})
}
// Plan the return point before a redraw. The Today list removes completed rows,
// while the detailed view keeps them and offers the inverse action in place.
function returnPoint(what,i,el){
 if(what==='editTask')return '[data-kind=task] [name=name]'
 if(what==='editCard')return '[data-kind=card] [name=name]'
 if(what==='decide'||what==='benefitDecision')return '[data-kind=decision] [name=subject]'
 if(!p&&(what==='post'||what==='done')){
  const rows=[...body.querySelectorAll('[data-do='+what+']')]
  const at=rows.indexOf(el),neighbor=rows[at+1]||rows[at-1]
  if(!neighbor)return what==='post'?'[data-do=quick]':'[data-do=range][aria-pressed=true]'
  i=neighbor.dataset.index
 }else if(what==='post'||what==='undo'){
  what=what==='post'?'undo':'post'
 }else if(!['done','range','snooze','archive'].includes(what))return ''
 return '[data-do='+what+'][data-index="'+i+'"]'
}
async function listen(){
 db=store.read()||db
 storageNotice()
 root.addEventListener('click',async e=>{
  const el=e.target.closest('[data-do]');if(!el)return
  const what=el.dataset.do,i=Number(el.dataset.index),prev=JSON.stringify(db)
  if(what==='tab'&&nv.contains(el)&&p===i)return
  if(what==='quick'){
   // A second activation jumps back to this draft without clearing it.
   if(p!==1){p=1;paint()}
   const form=body.querySelector('[data-kind=entry]')
   form.closest('details').open=true
   reveal(form.elements.namedItem('name'))
   return
  }
  const target=returnPoint(what,i,el)
  if(!store.problem)warn()
  if(what==='lang'){
   english=!english;document.documentElement.lang=english?'en':'zh-CN'
   el.textContent=english?'中文':'EN'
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
  const pending=what==='lang'&&fieldIssue
  paint(['tab','compare','decide','benefitDecision','openProject','reset','addTask'].includes(what))
  if(target)reveal(body.querySelector(target))
  if(pending){
   const form=[...body.querySelectorAll('form')].find(f=>f.dataset.kind===pending.kind&&f.dataset.index===pending.index)
   if(form)showIssue(form,pending.issue,false)
  }
 })
 root.addEventListener('submit',async e=>{
  e.preventDefault()
  const form=e.target,kind=form.dataset.kind,index=Number(form.dataset.index),v=Object.fromEntries(new FormData(form))
  if(kind==='staging'||kind==='drive')return
  for(const [key,t] of Object.entries(v))if(typeof t==='string')v[key]=t.trim()
  if(Object.values(v).some(t=>typeof t==='string'&&/\d{12,}/.test(t.replace(/[ -]/g,''))&&!/^\d{4}-\d\d-\d\d/.test(t))){warn(msg('请勿输入卡号、证件号或敏感资料。','Please omit account numbers and personal IDs.'));return}
  if(!store.problem)warn()
  const prev=JSON.stringify(db)
  clearIssue()
  const issue=common(kind,v,index)?null:submit(kind,v,index)
  if(issue){
   // An invalid amount must not repaint the form or replace any saved record.
   showIssue(form,issue,true)
   return
  }
  if(!validate(db)){db=JSON.parse(prev);warn(msg('格式有误，未保存。','Invalid data. Nothing saved.'));return}
  if(prev!==JSON.stringify(db))save()
  paint()
  if(kind==='entry'||kind==='adjust'){
   const row=kind==='entry'?db.entries.length-1:index
   const verb=db.entries[row].paid===db.entries[row].amount?'undo':'post'
   reveal(body.querySelector('[data-do='+verb+'][data-index="'+row+'"]'))
  }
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


function initial(){return {cards:[{name:'云杉 · 主卡',fee:9000,renew:plus(44),goal:120000,spent:80000,plan:'保留'},{name:'云杉 · 旅行',fee:12000,renew:plus(92),goal:200000,spent:60000,plan:'待决定'}],pools:[{name:'餐饮福利',card:'云杉 · 主卡',cycle:'季度',limit:10000},{name:'数字订阅',card:'云杉 · 主卡',cycle:'月度',limit:2000},{name:'出行额度',card:'云杉 · 旅行',cycle:'年度',limit:20000}],
 entries:[{date:tday(),name:'周末午餐',pool:0,amount:3000,paid:3000,sub:-1},{date:tday(),name:'晚餐抵扣',pool:0,amount:2500,paid:0,sub:-1},{date:tday(),name:'云端笔记',pool:1,amount:1000,paid:0,sub:0},{date:tday(),name:'城际交通',pool:2,amount:8500,paid:8500,sub:-1}],
 bills:[{name:'云端笔记',price:3000,cycle:'月度',next:plus(4),cancel:plus(3)},{name:'家庭影音',price:1600,cycle:'月度',next:plus(7)},{name:'orchard.example',price:1800,cycle:'年度',next:plus(25),expires:plus(28)}],tasks:[{name:'整理本周购物清单',date:tday(),time:'09:30'},{name:'确认周末日程',date:tday(),time:'16:30'},{name:'图书馆还书',date:plus(2),time:'14:00'}],decisions:[],history:[]}}
const plus=n=>new Date(Date.parse(tday()+'T12:00Z')+n*86400000).toISOString().slice(0,10)
const examples=initial()
// Demo rows have stable positions. Do not translate a later entry just because a name matches.
const identity={cards:['name','fee','goal','spent'],pools:['name','card','cycle','limit'],
 entries:['name','pool','amount','sub'],tasks:['name','time'],bills:['name','cycle','price']}
function display(group,i,key='name'){
 const row=db[group][i],seed=examples[group][i]
 const same=k=>k==='amount'&&row.reversed?row.original?.amount===seed[k]:row[k]===seed[k]
 return english&&seed&&identity[group].every(same)?localLabel(row[key]):row[key]
}
let db=initial(),interval=7
const m=n=>'$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}),c=n=>Math.round(Number(n)*100),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
let benefit=-1,editing=-1,cardEdit=-1
function clearContext(){benefit=-1;editing=-1;cardEdit=-1;interval=7}
const value=i=>balance(db,i,tday()),net=i=>bill(db,i)
// Save original evidence verbatim. Only the current, unsaved preview uses display labels.
function context(preview=false){
 const title=(group,i,key='name')=>preview?literal(display(group,i,key)):db[group][i][key]
 const cycle=row=>preview?esc(row.cycle):row.cycle
 if(benefit>=0){const pool=db.pools[benefit],v=value(benefit);return [title('pools',benefit),title('pools',benefit,'card'),cycle(pool),tday(),m(pool.limit)+' 额度',m(v.paid)+' 已到账',m(v.pending)+' 待确认',m(v.available)+' 可用'].join(' · ')}
 const r=db.bills[selection],v=net(selection);return title('bills',selection)+' · '+cycle(r)+' · '+m(v.gross)+' 原价 · '+m(v.paid)+' 到账 · '+m(v.actual)+' 实际净成本 · '+r.next
}
function action(what,i){
 if(what==='post'||what==='undo'){
  const x=db.entries[i],before=x.paid;x.paid=what==='post'?x.amount:0;x.posted=x.paid?tday():''
  db.history.unshift(tday()+' · '+x.name+' · '+m(before)+' / '+m(x.paid))
 }
 if(what==='refund'){
  const x=db.entries[i]
  if(!confirm(msg('撤销这笔消费和抵扣？原始金额会留在更改记录。','Reverse this purchase and credit?')))return false
  db.history.unshift(tday()+' · '+x.name+' · 撤销 · '+m(x.amount)+' / '+m(x.paid))
  x.original={amount:x.amount,paid:x.paid};x.amount=0;x.paid=0;x.reversed=true
 }
 if(what==='decide'){benefit=-1;selection=i;p=4}
 if(what==='benefitDecision'){benefit=i;p=4}
 if(what==='done'){
  const x=db.tasks[i];x.done=!x.done
  if(x.done&&x.repeat&&x.repeat!=='不重复'&&!x.spawned){
   db.tasks.push({...x,date:shift(x.date,x.repeat==='每天'?1:7),done:false});x.spawned=true
  }
 }
 if(what==='snooze')db.tasks[i].date=shift(db.tasks[i].date<tday()?tday():db.tasks[i].date,1)
 if(what==='editTask'){editing=i;p=3}
 if(what==='editCard'){cardEdit=i;p=5}
 if(what==='archive')db.bills[i].archive=!db.bills[i].archive
 if(what==='range')interval=i
}
let fieldIssue=null
function clearIssue(){
 if(!fieldIssue)return
 const {field,message,form}=fieldIssue
 form.removeEventListener('input',clearIssue)
 field.removeAttribute('aria-invalid')
 field.removeAttribute('aria-describedby')
 message.remove()
 fieldIssue=null
}
function showIssue(form,issue,move){
 const field=form.elements.namedItem(issue.field),label=field.closest('label')
 // Retain the label's parent during edits, or the first keystroke would blur the input.
 let wrap=label.parentElement
 if(!wrap.hasAttribute('data-error-slot')){
  wrap=document.createElement('div')
  wrap.setAttribute('data-error-slot','')
  label.replaceWith(wrap)
  wrap.append(label)
 }
 const message=document.createElement('div')
 message.id='life-amount-error'
 message.setAttribute('role','alert')
 message.textContent=labelFor(issue.text)
 wrap.append(message)
 field.setAttribute('aria-invalid','true')
 field.setAttribute('aria-describedby',message.id)
 fieldIssue={field,message,form,kind:form.dataset.kind,index:form.dataset.index,issue}
 form.addEventListener('input',clearIssue)
 if(move){
  field.focus({preventScroll:true})
  wrap.scrollIntoView({block:'center',inline:'nearest'})
 }
}
function submit(kind,v,index){
 if(kind==='entry'){
 const amount=c(v.amount),paid=c(v.paid),sub=Number(v.sub),pool=Number(v.pool)
 if(paid>amount)return {field:'paid',text:'到账不能高于预计抵扣。'}
 if(sub>=0&&sum(db.entries.filter(x=>x.sub===sub),x=>x.amount)+amount>db.bills[sub].price)return {field:'amount',text:'抵扣合计超过订阅原价，未计入。'}
 if(!amount||c(v.spent)<amount)return {field:'amount',text:'消费额不能小于预计抵扣，预计抵扣须大于零。'}
 db.entries.push({name:v.name,amount,paid,sub,pool,date:v.date,spent:c(v.spent),posted:paid?v.posted:''})
 }
 if(kind==='adjust'){
 const e=db.entries[index],amt=c(v.paid)
 if(amt>e.amount)return {field:'paid',text:'到账不能超过预计金额。'}
 db.history.unshift(e.name+' · '+m(e.paid)+' → '+m(amt));e.paid=amt;e.posted=amt?v.posted:""
 }
 if(kind==='pool')db.pools.push({...v,limit:c(v.limit)})
 if(kind==='bill')db.bills.push({...v,price:c(v.price)})
 if(kind==='editBill'){const old=db.bills[index],price=c(v.price);if(sum(db.entries.filter(x=>x.sub===index),x=>x.amount)>price)return {field:'price',text:'抵扣合计超过订阅原价，未更新。'};db.history.unshift(tday()+' · '+old.name+' · '+m(old.price)+' / '+m(price));Object.assign(old,v,{price})}
 if(kind==='task'){if(editing<0)db.tasks.push(v);else Object.assign(db.tasks[editing],v);editing=-1}
 if(kind==='card'){const card={...v,fee:c(v.fee),goal:c(v.goal),spent:c(v.spent)};if(cardEdit<0)db.cards.push(card);else Object.assign(db.cards[cardEdit],card);cardEdit=-1}
}
function pool(x,i){
 const v=value(i),a=Math.min(100,100*v.paid/(x.limit||1)),b=Math.min(100-a,100*v.pending/(x.limit||1))
 return '<article class="flow"><div class="bar"><div><h3 data-raw>'+esc(display('pools',i))+'</h3><small>'+literal(display('pools',i,'card'))+' · '+esc(x.cycle)+(x.end?' · '+esc(x.end):'')+'</small><small>'+(x.rule?literal(x.rule):'按消费日期归属')+'</small></div><span class="pill">可用 '+m(v.available)+'</span></div><svg class="track" aria-hidden="true"><rect height="100%" width="'+a+'%"/><rect height="100%" x="'+a+'%" width="'+b+'%"/></svg><div class="bar"><small>'+m(v.paid)+' 已到账 · '+m(v.pending)+' 待确认</small><small>额度 '+m(x.limit)+'</small></div><p>仅减到账 '+m(v.remaining)+' · 再扣待确认 '+m(v.available)+(v.excess?' · 超额 '+m(v.excess):'')+'</p>'+button('记录决定','benefitDecision',i)+'</article>'
}
function entryRow(e,i){
 if(e.reversed)return '<p class="row">'+literal(display('entries',i))+' · 已撤销</p>'
 const left=e.amount-e.paid
 return '<div class="row"><div class="bar"><div class="grow"><h3 data-raw>'+esc(display('entries',i))+'</h3><small>'+literal(display('pools',e.pool))+' · '+esc(e.date)+' · 预计 '+m(e.amount)+' · 到账 '+m(e.paid)+'</small></div><b>'+m(left)+' 待确认</b>'+button(left?'确认到账':'撤销到账',left?'post':'undo',i,left>0)+'</div><details><summary>调整到账金额</summary><form class="flow" data-kind="adjust" data-index="'+i+'">'+input('paid','累计到账 USD',e.paid/100,'number')+input('posted','到账日期',e.posted||tday(),'date')+'<button>更新</button></form><p class="hint">'+msg('消费','Spent')+' '+m(e.spent??e.amount)+' · '+esc(e.posted||labelFor('未记录到账日'))+'</p>'+button('撤销消费','refund',i)+'</details></div>'
}
const opt=(name,label,options,current)=>'<label>'+label+'<select name="'+name+'">'+options.map(([v,l])=>'<option '+((name==='pool'||name==='sub')&&v>=0?'data-raw ':'')+(v===current?'selected':'')+' value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select></label>'
const cycle=val=>opt('cycle','周期',['月度','季度','半年','年度'].map(k=>[k,k]),val)
function schedule(limit){
 const list=db.tasks.map((r,i)=>({...r,i})).filter(r=>!limit||(!r.done&&r.date<=plus(interval-1))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 return list.map(r=>'<div class="bar row"><div class="grow"><h3 data-raw class="'+(r.done?'completed':'')+'">'+esc(display('tasks',r.i))+'</h3><small>'+esc(r.date)+' · '+esc(r.time||labelFor('全天'))+(r.time&&!r.done&&db.tasks.some((t,n)=>n!==r.i&&t.date===r.date&&t.time===r.time&&!t.done)?' · '+labelFor('同时段冲突'):'')+'</small></div><div class="flex">'+(limit||r.done?'':button('编辑','editTask',r.i)+button('延期一天','snooze',r.i))+button(r.done?'恢复':'完成','done',r.i)+'</div>'+'</div>').join('')||'<p>暂无待办</p>'
}
function render(){
 tabs(['今日','福利与报销','订阅','日程','决策日志','卡片'])
 const pending=sum(db.entries,x=>x.amount-x.paid),available=db.pools.reduce((s,r,i)=>s+value(i).available,0),total=db.bills.reduce((s,r,i)=>s+(r.archive?0:net(i).actual),0)
 const head='<div class="trio compact">'+metric('保守可用',m(available))+metric('待报销',m(pending))+metric('订阅本期净额',m(total))+'</div>'
 const credits=db.entries.map((r,i)=>r.amount>r.paid?entryRow(r,i):'').join('')||'<p>全部已确认。</p>'
 if(!p)body.innerHTML='<div class="art"><time>'+tday()+' · 纽约时间</time>'+mountains()+'<h1>你好，Tian</h1><p>'+db.tasks.filter(x=>!x.done&&x.date<=tday()).length+' 项待办 · '+db.entries.filter(x=>x.amount>x.paid).length+' 笔报销待确认</p></div>'+head+'<article><div class="bar"><h2>待确认报销</h2><div class="flex">'+button('记录报销','quick',0,true)+button('查看全部','tab',1)+'</div></div>'+credits+'</article><article><div class="bar"><h2>日程与续费</h2><div class="flex">'+[1,7,30].map(n=>button(n===1?'今天':n+' 天','range',n,n===interval)).join('')+'</div></div>'+schedule(true)+upcoming()+'</article><h2 class="list-title">剩余额度</h2><div class="duo">'+db.pools.map(pool).join('')+'</div>'
 if(p===1){
 body.innerHTML='<div class="lead"><h1>福利明细</h1>'+button('记录报销','quick',0,true)+'</div>'+head+'<article class="flow"><details><summary>新增报销</summary><form data-kind="entry" class="flow">'+input('name','项目名称')+'<div class="duo">'+opt('pool','福利池',db.pools.map((x,i)=>[i,display('pools',i)]))+opt('sub','同一笔订阅抵扣',[[-1,'无'],...db.bills.map((x,i)=>[i,display('bills',i)])])+input('date','消费日期',tday(),'date')+input('spent','已消费 USD','','number')+input('posted','到账日期',tday(),'date')+input('amount','预计抵扣 USD','','number')+input('paid','实际到账 USD','0','number')+'</div><button class="go">保存报销</button></form></details><details><summary>新增福利</summary><form data-kind="pool" class="flow">'+input('name','名称')+input('card','示例卡别名，不含任何号码')+cycle()+input('limit','额度 USD','','number')+input('end','结束日期','','date',false)+input('rule','资格条件与共享范围','','text',false)+'<button class="go">保存福利</button></form></details></article><div class="duo">'+db.pools.map(pool).join('')+'</div><article><h2>本期报销明细</h2>'+db.entries.map(entryRow).join('')+'<details><summary>更改记录</summary>'+db.history.map(x=>'<p data-raw>'+esc(x)+'</p>').join('')+'</details></article>'
 }
 if(p===2)body.innerHTML='<div class="lead"><h1>订阅与续费</h1></div><div class="banner">本期实际净成本 <b>'+m(total)+'</b> · 只扣已确认抵扣</div><article><details><summary>新增订阅</summary>'+billForm({},-1)+'</details></article>'+db.bills.map((r,i)=>{
 const v=net(i)
 return '<article class="flow"><div class="bar"><div><h2 data-raw>'+esc(display('bills',i))+'</h2><small>'+esc(r.cycle)+' · 下次续费 '+esc(r.next)+'</small></div>'+(r.archive?'<span class="pill">已归档</span>':'<div class="num">'+m(v.actual)+'</div>')+'</div><p>原价 '+m(v.gross)+' · 已抵扣 '+m(v.paid)+' · 待确认 '+m(v.pending)+' · 年化原价 '+m(r.price*multiple(r.cycle))+'</p><div class="flex">'+button('记录决定','decide',i,true)+button(r.archive?'恢复':'归档','archive',i)+'</div><details><summary>编辑</summary>'+billForm(r,i)+'</details></article>'}).join('')
 if(p===3){
 const r=db.tasks[editing]||{}
 body.innerHTML='<div class="lead"><h1>日程与待办</h1></div><article class="flow"><form data-kind="task" class="flow">'+input('name','示例事项',r.name||'')+'<div class="trio">'+input('date','日期',r.date||tday(),'date')+input('time','时间（纽约）',r.time||'','time',false)+opt('repeat','重复',['不重复','每天','每周'].map(t=>[t,t]),r.repeat)+'</div><button class="go">'+(editing<0?'新增':'修改日程')+'</button></form>'+schedule(false)+'</article>'
 }
 if(p===4)body.innerHTML='<div class="lead"><h1>记录与复盘</h1></div><div class="banner">'+context(true)+'</div>'+journal(benefit>=0?display('pools',benefit)+msg(' 如何使用？',' · How to use this benefit?'):display('bills',selection)+msg(' 是否续费？',' · Renew?'))
 if(p===5){
 const r=db.cards[cardEdit]||{}
 body.innerHTML='<div class="lead"><h1>卡片与年费</h1><h2>'+m(sum(db.cards,x=>x.fee))+' / '+msg('年','year')+'</h2></div><div class="duo">'+db.cards.map((x,i)=>'<article class="flow"><div class="bar"><h2 data-raw>'+esc(display('cards',i))+'</h2><span class="pill">'+esc(x.plan)+'</span></div><div class="num">'+m(x.fee)+'</div><p>'+msg('续卡日','Renewal')+' · '+esc(x.renew)+'</p><svg class="track" aria-hidden="true"><rect height="100%" width="'+Math.min(100,(x.goal?x.spent/x.goal:0)*100)+'%"/></svg><small>'+msg('开卡奖励','Welcome offer')+' · '+m(x.spent)+' / '+m(x.goal)+'</small>'+button('编辑','editCard',i)+'</article>').join('')+'</div><article class="flow"><h2>'+(cardEdit<0?'新增卡片':'编辑')+'</h2><form class="flow" data-kind="card"><div class="duo">'+input('name','别名',r.name||'')+input('fee','年费 USD',(r.fee||0)/100,'number')+input('renew','续卡日',r.renew||tday(),'date')+opt('plan','后续方案',['待决定','保留','降级','取消'].map(x=>[x,x]),r.plan)+input('goal','开卡门槛 USD',(r.goal||0)/100,'number')+input('spent','已完成 USD',(r.spent||0)/100,'number')+'</div><button class="go">保存卡片</button></form></article>'
 }
}
function billForm(b,i){
 return '<form data-kind="'+(i<0?'bill':'editBill')+'" data-index="'+i+'" class="flow"><div class="duo">'+input('name','订阅名称',b.name||'')+cycle(b.cycle)+input('price','每期 USD',i<0?'':b.price/100,'number')+input('next','下次扣费日',b.next||tday(),'date')+input('trial','试用结束',b.trial||'','date',false)+input('cancel','最晚取消',b.cancel||'','date',false)+input('expires','域名到期',b.expires||'','date',false)+'</div><button class="go">'+(i<0?'添加':'更新订阅')+'</button></form>'
}
function upcoming(){
 return deadlines(db.bills,plus(interval-1)).map(d=>'<div class="bar row"><div class="grow"><b data-raw>'+esc(display('bills',d.i))+'</b><small>'+esc(d.date)+' · '+esc(d.kind)+' · '+m(db.bills[d.i].price)+'</small></div>'+button('续费决策','decide',d.i)+'</div>').join('')+db.pools.map((pool,i)=>pool.end&&pool.end<=plus(interval-1)?'<div class="bar row"><b>'+literal(display('pools',i))+' · '+esc(pool.end)+' 到期</b>'+button('记录决定','benefitDecision',i)+'</div>':'').join('')+db.cards.map((r,i)=>r.renew<=plus(interval-1)?'<div class="bar row"><b>'+literal(display('cards',i))+' · '+esc(r.renew)+'</b>'+button('卡片','tab',5)+'</div>':'').join('')
}
function mountains(){
 return '<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="217" cy="64" r="39" fill="#ffdb8b"/><path d="M15 149 Q156 64 192 79 T365 36 V152Z" fill="#89bea1"/><path d="M0 148 Q157 85 211 96 T363 58V153H0" fill="#3b896f"/><path d="M45 154 Q170 116 261 105 T370 81V156" fill="#236753"/>'+Array.from({length:11},(_,n)=>'<path d="M14 '+(160-n*3)+'Q103 '+(92-n*5)+' 190 '+(129-n*4)+'T370 '+(104-n*2)+'" fill="none" stroke="#daebc5" stroke-opacity=".45"/>').join('')+'</svg>'
}
await listen()
}

start();
