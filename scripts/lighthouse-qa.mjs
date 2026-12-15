/* Run in the complete source checkout with Lighthouse installed. Each phase is intentionally distinct. */
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const phase=process.argv[2];
if(!['baseline','preview','released'].includes(phase))throw Error('Choose baseline, preview or released.');
const base=phase==='preview'?'http://127.0.0.1:5173':'https://tianliao.me';
const out=(process.env.TL_QA||'qa-preview')+'/lighthouse/'+phase;
if(existsSync(out))throw Error('Evidence already exists. Use a new TL_QA directory.');
mkdirSync(out,{recursive:true});
let summary={};
for(const p of ['/','/work/','/research/','/about/']){
 const name=p.split('/')[1]||'home',scores=[];
 for(let i=1;i<=3;i++){
  const dest=out+'/'+name+'-'+i+'.json';
  const rc=spawnSync(process.env.LIGHTHOUSE_BIN||'lighthouse',[base+p,'--output=json','--output-path='+dest,'--chrome-flags=--headless','--quiet'],{timeout:120000,encoding:'utf8'});
  if(rc.status!==0){console.log('Lighthouse unavailable',p,i,rc.status,String(rc.error||rc.stderr).slice(-300));writeFileSync(dest+'.log',String(rc.error||rc.stderr));process.exitCode=1;continue}
  const report=JSON.parse(readFileSync(dest));if(report.runtimeError||new URL(report.finalDisplayedUrl||report.finalUrl).pathname!==p){process.exitCode=1;continue}
  if(i===1){
   const audits=['accessibility','best-practices','seo'].flatMap(k=>report.categories[k].auditRefs)
    .filter(a=>a.weight>0&&report.audits[a.id]?.score===0).map(a=>report.audits[a.id]);
   console.log('AUDITS',phase,p,JSON.stringify(audits.map(a=>[a.id,a.details?.items?.slice(0,4).map(i=>i.node?.selector||i.selector)])));
  }
  const vector=['performance','accessibility','best-practices','seo'].map(k=>report.categories[k].score);
  if(vector.every(Number.isFinite))scores.push(vector.map(s=>Math.round(100*s)))
 }
 const median=scores.length===3?scores[0].map((_,i)=>scores.map(r=>r[i]).sort((a,b)=>a-b)[1]):null;
 summary[p]={scores,median};
 console.log('RESULT',phase,p,JSON.stringify(summary[p]));
 if(!median||(phase!=='baseline'&&(median[0]<90||median[1]<95||median[2]<95)))process.exitCode=1;
 writeFileSync(out+'/summary.json',JSON.stringify(summary,null,2))
}
