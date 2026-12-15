export function period(date,cycle){
 const m=Number(date.slice(5,7)),year=date.slice(0,4)
 return year+'-'+(cycle==='年度'?1:cycle==='半年'?Math.ceil(m/6):cycle==='季度'?Math.ceil(m/3):m)
}
export function balance(db,i,now){
 const limit=db.pools[i].limit,cycle=db.pools[i].cycle
 const a=db.entries.filter(x=>x.pool===i&&period(x.date||now,cycle)===period(now,cycle))
 const paid=a.reduce((n,x)=>n+x.paid,0),pending=a.reduce((n,x)=>n+x.amount-x.paid,0)
 return {paid,pending,remaining:Math.max(0,limit-paid),available:Math.max(0,limit-paid-pending),excess:Math.max(0,paid+pending-limit)}
}
export function bill(db,i){
 const a=db.entries.filter(e=>e.sub===i),gross=db.bills[i].price,paid=a.reduce((s,e)=>s+e.paid,0)
 return {gross,paid,pending:a.reduce((s,e)=>s+e.amount-e.paid,0),actual:gross-paid}
}
export function shift(date,days){return new Date(Date.parse(date+'T12:00Z')+days*86400000).toISOString().slice(0,10)}
export const multiple=cycle=>({月度:12,季度:4,半年:2,年度:1})[cycle]||1
export const deadlines=(bills,until)=>bills.flatMap((r,i)=>r.archive?[]:['cancel','trial','next','expires'].flatMap(k=>r[k]&&r[k]<=until?[{i,date:r[k],name:r.name,kind:{cancel:'最晚取消',trial:'试用结束',next:'下次续费',expires:'域名到期'}[k]}]:[])).sort((a,b)=>a.date.localeCompare(b.date))

