export const app='life'
const money=x=>Number.isSafeInteger(x)&&x>=0&&x<=999999999
const str=x=>typeof x==='string'
const date=x=>str(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x+'T00:00Z').toISOString().slice(0,10)===x
const list=(arr,fn)=>Array.isArray(arr)&&arr.length<5001&&arr.every(fn)
const words=(x,props)=>props.split(' ').every(p=>str(x[p]))
export function validate(v){
 try {
 if(!v || typeof v!=='object'||!list(v.decisions,x=>words(x,'subject choice reason expected evidence')&&date(x.review)&&list(x.history,y=>words(y,'outcome next')&&date(y.date))))return false
 if(app==='lab')return !!(v.projects.length&&list(v.projects,x=>words(x,'name program question')&&x.runs.length&&list(x.runs,r=>Array.isArray(r)&&r.length>=5&&r.every(str))&&list(x.reviews,r=>words(r,'state why'))&&list(x.files||[],f=>words(f,'path hash run text stamp')&&Number.isSafeInteger(f.version)))&&list(v.prompts,x=>words(x,'heading text')&&date(x.date)))
 return !!(v.bills.length&&v.pools.length&&list(v.pools,x=>words(x,'name card cycle')&&money(x.limit))&&list(v.bills,x=>words(x,'name cycle')&&date(x.next)&&money(x.price))&&
 list(v.entries,x=>str(x.name)&&money(x.amount)&&money(x.paid)&&x.paid<=x.amount&&Number.isInteger(x.pool)&&x.pool>=0&&x.pool<v.pools.length&&Number.isInteger(x.sub)&&x.sub>=-1&&x.sub<v.bills.length)&&
 list(v.tasks,x=>str(x.name)&&date(x.date)&&str(x.time))&&list(v.history,str)&&list(v.cards||[],x=>str(x.name)&&money(x.fee))&&
 v.bills.every((b,i)=>v.entries.filter(e=>e.sub===i).reduce((s,x)=>s+x.amount,0)<=b.price))
 }catch{return false}
}
