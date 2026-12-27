/* Offline DOM tests. Not a rendering engine, screen reader or real browser. */
const {JSDOM,VirtualConsole}=require('jsdom');
const assert=require('node:assert/strict');
const {readFileSync:read,writeFileSync:put,mkdirSync}=require('node:fs');
const path=require('node:path'),{createHash}=require('node:crypto');
const origin='https://preview.invalid',out=process.env.TL_QA||'qa-preview';
mkdirSync(out,{recursive:true});
const file=p=>read('rendered/'+p.replace(/^\//,''),'utf8');
const pages=JSON.parse(file('v3/map.json')).map(x=>x.path);
const rows=JSON.parse(file('collection.json'));
const wait=()=>new Promise(ok=>setTimeout(ok,4));
const format=c=>'"'+String(c??'').replace(/"/g,'""').replaceAll('\n',' ')+'"';
function csv(name,h,body){put(out+'/'+name,'\ufeff'+[h,...body].map(row=>row.map(format).join(',')).join('\n')+'\n')}
async function open(url,deny=false,{fullDictionary=false,clockAt}={}){
 const errors=[],skipped=[],vc=new VirtualConsole();
 vc.on('jsdomError',e=>{if(!/CSS stylesheet/.test(e.message))errors.push(e.message)});
 const dom=new JSDOM(file(url.split(/[?#]/)[0]+'index.html'),{url:origin+url,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;
 if(clockAt!==undefined)w.Date.now=()=>clockAt;
 const d=w.document;
 w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});
 w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'))};
 if(deny)Object.defineProperty(w,'localStorage',{get(){throw new w.DOMException('unavailable','SecurityError')}});
 w.fetch=async p=>{
  const u=new URL(p,origin);
  if(u.origin!==origin||!/^\/data\/(rates|weather)\.json$/.test(u.pathname))throw Error('No external requests');
  return new Response(read('public'+u.pathname));
 };
 w.addEventListener('error',e=>errors.push(e.message));
 // Classic body scripts run before deferred head scripts. ES modules need a browser.
 for(const t of [...d.scripts].sort((a,b)=>Number(a.defer)-Number(b.defer))){
  const src=new URL(t.src).pathname;
  const p=fullDictionary&&src==='/v3/entry-labels.js'?'/v3/lexicon.js':src;
  if(t.type==='module'||p==='/photo/page.js'&&!w.CanvasRenderingContext2D){skipped.push(p);continue}
  if(/\/(pdf-lib|opencc)[^/]*\.js$/.test(p)){skipped.push(p);continue}
  try{require('node:vm').runInContext(file(p),dom.getInternalVMContext(),{filename:p})}catch(e){errors.push(p+' '+e.message)}
 }
 await wait();
 return {w,d,errors,skipped,one:s=>d.querySelector(s),all:s=>Array.from(d.querySelectorAll(s)),toggle:()=>d.querySelector('[data-lang-toggle]').click()}
}
const hash=t=>createHash('sha256').update(t).digest('hex');
function capture(o){
 const {w,d,one,all}=o;
 let nodes=[];
 const it=d.createTreeWalker(d.body,4);
 for(let n=it.nextNode();n;n=it.nextNode()){
  if(n.parentElement.closest('style,script,code,pre,noscript,textarea,[contenteditable],[data-user-content]'))continue;
  const t=n.data.trim().replace(/\s+/g,' ');
  if(t)nodes.push(t)
 }
 const attrs=all('[placeholder],[aria-label],img[alt],[title]').map(e=>['placeholder','aria-label','alt','title'].map(k=>e.getAttribute(k)||'').join('~'));
 return {title:d.title,lang:d.documentElement.lang.slice(0,2),nav:all('#tl-nav a').map(t=>t.textContent.trim()).join('|'),
  nodes,attrs,images:all('img,svg,canvas').map((e,i)=>[e.localName,e.getAttribute('src')||e.id||e.getAttribute('class')||'inline-'+i,e.getAttribute('alt')??e.getAttribute('aria-label')??'',e.getAttribute('aria-hidden')||'']),
  fingerprint:hash([d.title,...nodes,...attrs].join('\n'))};
}
function testNav(s){
 return s.nav===(s.lang==='zh'?'工作|研究|工具箱|家庭|关于|私人专区':'Work|Research|Tools|Family|About|Private')
}
// Compare both languages at the same instant. Live clocks can tick between captures.
// Leave the default open() path and the actual /time/ tool on the real clock.
function openForRoundTrip(url){
 const clockAt=new URL(url,origin).pathname==='/time/'?Date.UTC(2026,0,15,15,59,59):undefined;
 return open(url,false,{clockAt});
}
async function check(){
 let log=[],images=[],untranslated={},miss={},bad=0;
 const chosen=process.argv.slice(2);
 for(const url of (chosen.length?chosen:pages)){
  const o=await openForRoundTrip(url+'?lang=en&probe=a%2Bb%20c#main');
  const {one,d,w,errors,skipped,toggle}=o;
  const snaps=[];
  for(let i=0;i<4;i++){
   if(i)toggle();await wait();snaps.push(capture(o))
  }
  const [a,b,c,e]=snaps;
  const en=a.lang==='en'&&c.lang==='en'&&a.fingerprint===c.fingerprint;
  const zh=b.lang==='zh'&&e.lang==='zh'&&b.fingerprint===e.fingerprint;
  const nav=snaps.every(testNav),query=w.location.href.endsWith('lang=zh&probe=a%2Bb%20c#main');
  const foreign=a.nodes.filter(x=>/[\u4e00-\u9fff]/.test(x)&&!['廖天','中文','廖天 | Tian Liao','研究','工作','关于','家庭'].includes(x));
  const other=b.nodes.filter(x=>/[a-z]{3,} [a-z]{3,}/i.test(x)&&!x.includes('Tian Liao'));
  untranslated[url]={en:[...new Set(foreign)],zh:[...new Set(other)]};
  for(let t of foreign)miss[t]=(miss[t]||0)+1;
  const errorsOnly=Array.from(new Set(errors)).join(' | ');
  const pass=en&&zh&&nav&&query&&!errorsOnly;
  if(!pass){bad++;if(bad<=5)console.log('Check',url,en,zh,nav,query,errorsOnly.slice(0,200),a.nav,b.nav,a.nodes.filter(x=>!c.nodes.includes(x)).slice(0,4),b.nodes.filter(x=>!e.nodes.includes(x)).slice(0,4))}
  log.push([url,zh,en,nav,query,a.title,b.title,foreign.length,other.length,a.attrs.length,errorsOnly,skipped.join(' '),pass?'一致':'复核','未实测','待核实']);
  const original=new JSDOM(file(url+'index.html')).window;
  const orig=[...original.document.querySelectorAll('img,svg,canvas')];
  const lookup=new Map();
  for(let el of orig){
   const k=el.localName+'|'+(el.getAttribute('src')||el.id||el.getAttribute('class')||'');
   if(!lookup.has(k))lookup.set(k,[]);
   lookup.get(k).push(el)
  }
  a.images.forEach(([kind,src,alt,hidden],i)=>{
   let key=kind+'|'+(src.startsWith('inline-')?'':src);
   let el=lookup.get(key)?.shift();
   const z=b.images[i]?.[2]||'';
   let verdict=hidden==='true'&&!alt&&!z?'装饰':hidden!=='true'&&alt&&z?'有说明':'待复核';
   images.push([url,src,kind,el?'构建 HTML':'JS DOM',el?.getAttribute('alt')??el?.getAttribute('aria-label')??'',z,alt,hidden,verdict==='装饰'?'旁有文字或父控件已命名':'图示、数据或交互说明',verdict])
  });
  original.close();w.close();
 }
 csv('language.csv',['路径','中文→English→中文','English→中文→English','五项导航','编码参数与锚点未变','英文标题','中文标题','英文模式汉字节点候选','中文模式英文短语候选','检查属性节点数','DOM异常','未执行依赖','离线DOM往返','真实浏览器','自然度与全文'],log);
 csv('images-dom.csv',['页面','图片路径或元素','类型','来源','默认说明','中文模式说明','英文模式说明','aria-hidden','处理原因','DOM检查'],images);
 put(out+'/language-review.json',JSON.stringify(untranslated,null,1));
 put(out+'/frequent.json',JSON.stringify(Object.entries(miss).sort((a,b)=>b[1]-a[1]),null,1));
 console.log('jsdom',require('jsdom/package.json').version,'pages',log.length,'roundtrip/navigation/URL/error checks failing',bad,'images incl svg/canvas',images.length);
 console.log('issues',[...new Set(log.map(r=>r[10]))].slice(0,10));
 if(bad)process.exitCode=1
}
if(require.main===module)check().catch(e=>{console.error(e);process.exitCode=1});
module.exports={open,openForRoundTrip,wait,capture,csv,rows,file,pages};
