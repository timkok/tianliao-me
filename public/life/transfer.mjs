import {app,validate} from './validation.mjs'
export function makeCSV(db){
 const data=app==='lab'?[['Project','Program','Run','Claim','Assumptions','Location','Review'],...db.projects.flatMap(p=>p.runs.map(r=>[p.name,p.program,r[0],r[1],r[2],r[4],p.reviews[0]?.state||'Not verified']))]:
 [['Item','Benefit','Card alias','Expected USD','Posted USD','Pending USD','Bill'],...db.entries.map(e=>[e.name,db.pools[e.pool].name,db.pools[e.pool].card,(e.amount/100).toFixed(2),(e.paid/100).toFixed(2),((e.amount-e.paid)/100).toFixed(2),db.bills[e.sub]?.name||''])]
 return '\ufeff'+data.map(row=>row.map(x=>{const t=String(x);return '"'+(/^[\s\u0000-\u001f]*[=+@-]/.test(t)?"'":"")+t.replaceAll('"','""')+'"'}).join(',')).join('\r\n')
}
export function download(name,content){
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:name.endsWith('.csv')?'text/csv;charset=utf-8':'application/json'}))
 link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function digest(data){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data))))).map(b=>b.toString(16).padStart(2,'0')).join('')}
export async function backup(db){const records=structuredClone(db);return JSON.stringify({site:app,mode:'sample',format:1,date:new Date().toISOString(),records,hash:await digest(records)})}
export async function restore(text){
 const doc=JSON.parse(text)
 if(doc.site!==app||doc.format!==1||doc.mode!=='sample'||!validate(doc.records)||doc.hash!==await digest(doc.records)||new TextEncoder().encode(JSON.stringify(doc.records)).length>1360000)throw Error('bad file')
 return doc.records
}
