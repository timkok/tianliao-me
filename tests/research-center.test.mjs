import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const page=read('rendered/research/index.html','utf8');
const records=new Map(JSON.parse(read('rendered/collection.json','utf8')).map(r=>[r.id,r]));
const unescape=v=>v.replace(/&(amp|quot|lt|gt|#x27|#39);/g,(_,e)=>({amp:'&',quot:'"',lt:'<',gt:'>','#x27':"'",'#39':"'"})[e]);
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].slice(1).map(([,k,v])=>[k,unescape(v??'')]));
const section=page.match(/<section [^>]*class="rc-find"[\s\S]*?<\/section>/)?.[0]||'';
const tags=(name,where=section)=>[...where.matchAll(new RegExp('<'+name+'\\b[^>]*>','g'))].map(m=>attrs(m[0]));
const rows=[...section.matchAll(/(<li [^>]*class="rc-row"[^>]*>)([\s\S]*?)<\/li>/g)].map(([,open,body])=>{
 const a=attrs(open),data=Object.fromEntries(Object.entries(a).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5),v]));
 return {...data,hidden:'hidden' in a,href:body.match(/href="([^"]+)"/)?.[1]};
});

test('the Research Center keeps its themes and featured study and adds one discovery section',()=>{
 assert.equal((page.match(/class="rc-find"/g)||[]).length,1);assert.ok(section);
 assert.equal((page.match(/class="ed-topic(?: ed-prep)?"/g)||[]).length,6,'six research themes stay');
 assert.ok(tags('a',page).some(a=>a.class==='study-card'&&a.href==='/research/homicide/'),'featured study stays');
 assert.ok(page.indexOf('class="ed-themes"')<page.indexOf('class="rc-find"'),'themes come before discovery');
 assert.match(page,/<a href="#find">Search research<\/a>/);
 assert.ok(tags('link',page).some(l=>l.rel==='stylesheet'&&l.href==='/v3/research.css'));
 assert.ok(tags('script',page).some(t=>t.src==='/v3/research.js'&&'defer' in t));
 for(const other of ['work','about','catalog','read/when-is-ai-good-enough'])
  assert.doesNotMatch(read('rendered/'+other+'/index.html','utf8'),/\/v3\/research\.(?:js|css)/,other);
});

test('discovery lists only public records the center already showed, completed work by default',()=>{
 assert.ok(rows.length>20);
 const ids=rows.map(r=>r.id);
 assert.equal(new Set(ids).size,ids.length,'no duplicates');
 for(const r of rows){
  if(r.id==='homicide'){assert.equal(r.href,'/research/homicide/');continue}
  const x=records.get(r.id);
  assert.ok(x,'unknown record '+r.id);
  assert.equal(x.visibility,'PUBLIC');
  assert.ok(['研究','文档','代码'].includes(x.kind)||x.featured==='research'||x.field,'center scope '+r.id);
  assert.equal(r.href,x.reader,'reader link '+r.id);
  assert.ok(existsSync('rendered'+x.reader+'index.html'),r.id);
  assert.equal(r.field,x.field);assert.equal(r.language,x.language);
  assert.ok(r.text.includes(x.title_zh.toLowerCase())&&r.text.includes(x.title_en.toLowerCase()),'bilingual search text '+r.id);
 }
 const ready=new Set(['published','note','tool']);
 assert.ok(rows.every(r=>!r.hidden),'nothing is hidden before the script runs');
 const ranks=rows.map(r=>+r.rank);
 assert.deepEqual(ranks,[...ranks].sort((a,b)=>a-b),'server order is the recommended order');
 const firstPending=rows.findIndex(r=>!ready.has(r.status));
 assert.ok(firstPending>0&&rows.slice(firstPending).every(r=>r.status==='progress'),'completed research first');
 // Outlines stay inside the one collapsed pending fold, which replaces the old separate fold.
 const fold=section.match(/<details [^>]*id="rc-pending"[^>]*>[\s\S]*?<\/details>/)?.[0]||'';
 const folded=[...fold.matchAll(/data-id="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(folded,rows.filter(r=>r.status==='progress').map(r=>r.id));
 assert.ok(/class="[^"]*ed-pending/.test(fold)&&!/<details[^>]* open/.test(fold));
 assert.equal((page.match(/class="ed-fold ed-pending/g)||[]).length,1,'a single pending fold');
 assert.match(fold,new RegExp('另有 '+folded.length+' 个课题进行中'));
});

test('revision dates come only from recorded updates, never from site checks or inventory baselines',()=>{
 for(const r of rows.filter(r=>r.id!=='homicide')){
  const x=records.get(r.id);
  const listed=x.history.filter(v=>!['可核对的站内目录基线','V2 将已有页面纳入统一目录'].includes(v.note)).map(v=>v.date).sort().at(-1)||'';
  assert.equal(r.revised,x.updated_date||listed,r.id);
 }
});

test('every control is labelled, the count is a live region and no option is unused',()=>{
 const labels=new Set(tags('label').map(l=>l.for));
 for(const id of ['rc-q','rc-field','rc-type','rc-status','rc-language','rc-sort'])assert.ok(labels.has(id),id);
 const count=tags('p').find(p=>p.id==='rc-count');
 assert.deepEqual([count.role,count['aria-live'],count['aria-atomic']],['status','polite','true']);
 const form=tags('form')[0];
 assert.ok(form.role==='search'&&'hidden' in form&&'data-source-text' in form,'controls wait for the script');
 const used={field:new Set(rows.map(r=>r.field)),type:new Set(rows.map(r=>r.type)),language:new Set(rows.map(r=>r.language)),status:new Set(rows.map(r=>r.status))};
 for(const k of ['field','type','language','status']){
  const values=tags('option',section.match(new RegExp('<select [^>]*id="rc-'+k+'"[\\s\\S]*?</select>'))[0]).map(o=>o.value).filter(v=>v&&v!=='all');
  for(const v of values)assert.ok(used[k].has(v),k+' option '+v+' has projects');
 }
});

test('script and styles stay within the page policy and translate every label',()=>{
 const css=read('rendered/v3/research.css','utf8'),js=read('rendered/v3/research.js','utf8');
 assert.doesNotMatch(css,/url\(/,'no images outside img-src self');
 assert.doesNotMatch(js,/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|eval)\b/);
 const words=runInNewContext('('+js.match(/const words = (\{[\s\S]*?\n {2}\});/)[1]+')');
 assert.deepEqual(Object.keys(words.en).sort(),Object.keys(words.zh).sort());
 for(const [,key] of section.matchAll(/data-rc-t="([^"]+)"/g))assert.equal(typeof words.zh[key],'string',key);
 assert.equal(words.en.count(4,2,9,true),'4 completed · 2 in progress · 9 in the Research Center');
 assert.equal(words.en.count(1,null,9,false),'1 project shown · 9 in the Research Center');
 assert.equal(words.zh.count(null,3,9,false),'进行中 3 个 · 研究中心共 9 个');
});
