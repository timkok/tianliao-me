const textHash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(x=>x.toString(16).padStart(2,'0')).join('')
export function demoBatch(variant=false){
 return ['A','B'].flatMap((run,i)=>[
 {path:'Demo/'+run+'/RUN_MANIFEST.json',text:JSON.stringify({RUN_ID:run,MODEL_DECLARED:i?'Claude':'OpenAI',MODEL_OBSERVED:'Unknown',REASONING_EFFORT_OBSERVED:'Unknown',status:'Not verified'})},
 {path:'Demo/'+run+'/README.md',text:i?'# 52%\n52 / 100，分母为全部参保人。\n示例，附录 B。':'# 68%\n34 / 50，分母为可评估样本。\n示例，表 A。'+(variant?'\n修订说明：原表未说明观察期。':'')}
 ])
}
export async function readFiles(files,run){
 const selected=[...files]
 if(!selected.length||selected.length>64)throw Error('请选择 1 至 64 份示例文件。')
 if(selected.reduce((n,f)=>n+f.size,0)>500000)throw Error('这一批文件超过 500 KB。请缩小范围。')
 const rows=[]
 for(const f of selected){
 const path=f.webkitRelativePath||f.name
 if(!/\.(csv|json|md|txt)$/i.test(path)){rows.push({path,error:'不解析此格式'});continue}
 if(f.size>125000){rows.push({path,error:'单文件超过 125 KB'});continue}
 try{rows.push({path,text:new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer()),run})}
 catch{rows.push({path,error:'UTF-8 读取失败'})}
 }
 return rows
}
function parseMeta(f){
 if(!/\.json$/i.test(f.path))return {}
 const x=JSON.parse(f.text)
 return x&&typeof x==='object'&&!Array.isArray(x)?x:{}
}
export async function stage(projects,name,program,rows){
 const target=projects.find(p=>p.name===name&&p.program===program)
 const seen=[...(target?.files||[])],groups=new Map(),out=[]
 const root=f=>f.path.includes('/')?f.path.slice(0,f.path.lastIndexOf('/')):''
 for(const row of rows){
 if(!row.error&&/RUN_MANIFEST.*\.json$/i.test(row.path)){
 try{const data=parseMeta(row);if(data.RUN_ID||data.run_id)groups.set(root(row),data)}catch{}
 }}
 for(const f of rows){
  if(f.error){out.push({path:f.path,op:'skip',why:f.error});continue}
  try{
   if(!f.text?.trim()){out.push({path:f.path,op:'skip',why:'空文件'});continue}
   const meta=groups.get(root(f))||parseMeta(f)
   if(/\.json$/i.test(f.path))parseMeta(f)
   const run=String(meta.RUN_ID||meta.run_id||f.run||root(f).split('/').at(-1)||'manual').slice(0,120)
   const hash=await textHash(f.text),matches=seen.filter(g=>g.run===run&&g.path===f.path)
   if(matches.some(g=>g.hash===hash)){out.push({...f,run,op:'duplicate',why:'同一运行、路径和内容'});continue}
   const model=String(meta.MODEL_DECLARED||meta.model||'Unknown').slice(0,120)
   const status=String(meta.status||'Not verified').slice(0,80)
   const record={run,path:f.path,model,status,text:f.text,hash,version:matches.length+1,stamp:new Date().toISOString()}
   out.push({...record,op:matches.length?'update':'add'});seen.push(record)
  }catch{out.push({path:f.path,op:'failure',why:'JSON 无法解析'})}
 }
 return {name,program,rows:out}
}
export function applyBatch(projects,batch){
 const {program,name,rows}=batch,changes=rows.filter(f=>['add','update'].includes(f.op))
 if(!changes.length)return -1
 let x=projects.find(p=>p.name===name&&p.program===program)
 if(!x){x={name,program,question:name,runs:[],files:[],reviews:[]};projects.unshift(x)}
 x.files??=[]
 for(const f of changes){
 if(x.files.some(old=>old.path===f.path&&old.run===f.run&&old.hash===f.hash))continue
 const {op,...stored}=f
 x.files.push(stored)
 if(!x.runs.some(r=>r[5]===f.run)){
  const main=changes.find(g=>g.run===f.run&&/\.(md|txt)$/i.test(g.path))||f
  const claim=main.text.match(/^#\s+([^\n]{1,100})/m)?.[1]||'Not verified'
  x.runs.push([f.model+' · '+f.run,claim,'Not verified',main.text.slice(0,1500),main.path+' · v'+main.version,f.run])
 }
 }
 x.lastImport=new Date().toISOString()
 return projects.indexOf(x)
}
