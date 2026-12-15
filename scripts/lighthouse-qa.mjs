/* Audits run only in a fresh Playwright browser. No user profile or existing debugging port. */
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {createServer} from 'node:net';
import {setTimeout as pause} from 'node:timers/promises';
import {chromium} from 'playwright';
import lighthouse from 'lighthouse';
const phase=process.argv[2];
if(!['baseline','preview','released'].includes(phase))throw Error('Choose baseline, preview or released.');
const base=phase==='preview'?'http://127.0.0.1:5173':'https://tianliao.me';
const out=(process.env.TL_QA||'qa-preview')+'/lighthouse/'+phase;
if(existsSync(out))throw Error('Choose an unused TL_QA output directory.');
mkdirSync(out,{recursive:true});
const save=(file,object)=>writeFileSync(out+'/'+file+'.json',JSON.stringify(object,null,2));
const categories=['performance','accessibility','best-practices','seo'];
const summary={};
// Check the two public discovery files without recording their contents.
if(phase==='baseline')for(const path of ['/robots.txt','/sitemap.xml']){
 try{
  const res=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
  const data=await res.text();
  console.log('DISCOVERY',JSON.stringify({path,status:res.status,type:res.headers.get('content-type'),
   valid:res.ok&&(path.endsWith('.txt')?/^user-agent\s*:/mi.test(data):/<(urlset|sitemapindex)\b/.test(data))}));
 }catch{console.log('DISCOVERY',JSON.stringify({path,status:null}))}
}
const portNumber=()=>new Promise((resolve,reject)=>{
 const server=createServer();
 server.on('error',reject);
 server.listen(0,'127.0.0.1',()=>{const {port}=server.address();server.close(()=>resolve(port))});
});
async function audit(path,i){
 const port=await portNumber();
 const browser=await chromium.launch({channel:'chromium',headless:true,args:[
  '--remote-debugging-address=127.0.0.1','--remote-debugging-port='+port,'--disable-dev-shm-usage'
 ]});
 try{
  let ready=false;
  for(let j=0;j<60;j++){
   try{
    const r=await fetch('http://127.0.0.1:'+port+'/json/version',{signal:AbortSignal.timeout(800)});
    const info=await r.json();
    if(r.ok&&info.Browser?.includes(browser.version())&&info.webSocketDebuggerUrl){ready=true;break}
   }catch{}
   await pause(125)
  }
  if(!ready)throw Error('Isolated Chromium did not expose its debugging endpoint.');
  if(path==='/'&&i===1)console.log('Chromium ready',chromium.executablePath(),browser.version());
  const result=await lighthouse(base+path,{port,hostname:'127.0.0.1',formFactor:'mobile',output:'json',
    logLevel:'error',onlyCategories:categories,disableStorageReset:false,maxWaitForLoad:45000});
  const lhr=result?.lhr;
  if(!lhr)throw Error('No Lighthouse report');
  const name=(path.split('/')[1]||'home')+'-'+i;
  save(name,lhr);
  if(lhr.runtimeError)throw Error(lhr.runtimeError.message);
  const dest=new URL(lhr.finalDisplayedUrl||lhr.finalUrl);
  if(dest.origin!==base||dest.pathname!==path||lhr.configSettings.formFactor!=='mobile')throw Error('Unexpected landing page or emulation');
  const scores=categories.map(c=>lhr.categories[c]?.score);
  if(!scores.every(Number.isFinite)||lhr.audits['http-status-code']?.score!==1)throw Error('Invalid score or bad HTTP status');
  const causes=Object.fromEntries(categories.map(k=>[k,lhr.categories[k].auditRefs.filter(a=>a.weight>0)
    .map(a=>({...lhr.audits[a.id],weight:a.weight})).filter(a=>a.score!=null&&a.score<1)
    .sort((a,b)=>(1-b.score)*b.weight-(1-a.score)*a.weight).slice(0,3)
    .map(a=>[a.id,a.displayValue||a.score,a.details?.items?.slice(0,4).map(i=>i.node?.selector||i.selector).filter(Boolean)])]));
  console.log('AUDIT',phase,path,i,lhr.lighthouseVersion,JSON.stringify(causes));
  return scores.map(s=>Math.round(s*100));
 }finally{await browser.close()}
}
let probe=true;
for(const path of ['/','/work/','/research/','/about/']){
 const scores=[];
 for(let i=1;i<=3;i++){
  try{
   scores.push(await audit(path,i));
   if(probe)console.log('Home probe passed',phase,scores[0]);
   probe=false;
  }catch(err){
   const message=String(err.message).slice(0,650);
   console.error('Measurement failed',phase,path,i,message);
   save((path.split('/')[1]||'home')+'-error-'+i,{path,phase,i,message});
   if(probe)throw Error('Home probe failed. Stopping before the batch.');
   process.exitCode=1;
  }
 }
 const median=scores.length===3?scores[0].map((_,i)=>scores.map(r=>r[i]).sort((a,b)=>a-b)[1]):null;
 summary[path]={scores,median};
 save('summary',summary);
 console.log('RESULT',phase,path,JSON.stringify(summary[path]));
 if(!median||(phase!=='baseline'&&(median[0]<90||median[1]<95||median[2]<95)))process.exitCode=1;
}
