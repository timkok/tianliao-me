(()=>{const root=document.getElementById("tianv11portfolio");
const $=k=>root.querySelector('[data-'+k+']')
const plot=$('chart'),count=$('volume'),inputs=$('controls'),ans=$('answer')
function proj(u,v){const z=164*Math.exp(-(((u-.37)/.32)**2+((v-.67)/.33)**2))+63*Math.sin(5.8*u+4*v+.3)-42*Math.cos(5*v-2*u)
 return [(263+u*263-v*243).toFixed(1),(202+u*116+v*91-z).toFixed(1)].join(',')}
let art=''
for(let i=0;i<=66;i++){
 const points=Array.from({length:80},(_,j)=>proj(i/66,j/79)).join(' ')
 art+='<polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="1.55"/>'
}
const [px,py]=proj(.41,.72).split(',')
$('surface').innerHTML=art+'<path d="M45 '+py+'H'+px+'V320" fill="none" stroke="var(--amber)" stroke-dasharray="5 4" stroke-width="2"/><circle cx="'+px+'" cy="'+py+'" r="9" fill="var(--amber)" stroke="var(--paper)" stroke-width="3"/>'
const fields=[['Fixed cost',1000,1,10000],['Unit revenue',50,0,200],['Unit variable cost',30,0,200]]
inputs.innerHTML=fields.map(([title,v,lo,hi],i)=>'<label>'+title+'<input data-n'+i+' type="number" min="'+lo+'" max="'+hi+'" value="'+v+'" required><input data-s'+i+' type="range" aria-label="'+title+' slider" min="'+lo+'" max="'+hi+'" value="'+v+'"></label>').join('')
function draw(){
 const ns=fields.map((_,i)=>$('n'+i)),[f,p,u]=ns.map(x=>Number(x.value)),v=model(f,p,u)
 if(!v||ns.some(x=>!x.validity.valid)){count.textContent='Check inputs';plot.innerHTML='';plot.setAttribute('aria-label','Check inputs');ans.textContent='Use whole dollars. Fixed cost must be $1–10,000 and unit values $0–200.';return}
 const q=v.count,maxX=q?Math.ceil(q*1.7/10)*10:100,maxY=Math.max(p*maxX,u*maxX+f)*1.07
 const w=Math.max(265,plot.clientWidth||490),h=240,x=t=>61+(w-81)*t/maxX,y=t=>195-166*t/maxY
 const line=(a,b,c,d,stroke='var(--rule)',n=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+stroke+'" stroke-width="'+n+'"/>'
 const label=(x,y,t,anchor='end')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="currentColor" font-size="12">'+t+'</text>'
 let image=''
 for(let i=0;i<=4;i++){
 const a=Math.round(i*maxY/4)
 image+=line(61,y(a),w-20,y(a))+label(55,y(a)+3,'$'+Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(a))
 }
 const ticks=w<400?2:5
 for(let i=0;i<=ticks;i++)image+=label(x(maxX*i/ticks),212,maxX*i/ticks,i===ticks?'end':'middle')
 image+=label(w/2,235,'Units sold','middle')+label(6,13,'USD','start')
 image+=line(61,195,w-20,y(p*maxX),'var(--main)',3)+line(61,y(f),w-20,y(f+maxX*u),'var(--amber)',3)
 if(q){const t=f/v.contribution;image+=line(x(t),y(t*p),x(t),195,'var(--soft)')+'<circle cx="'+x(t)+'" cy="'+y(t*p)+'" r="6" fill="currentColor" stroke="var(--paper)" stroke-width="2"/>'}
 plot.setAttribute('viewBox','0 0 '+w+' '+h)
 plot.setAttribute('aria-label',q?'Break even at '+q+' whole units.':'Revenue never meets cost.')
 plot.innerHTML=image
 count.textContent=q?q.toLocaleString('en-US')+(q===1?' unit':' units'):'No break-even'
 ans.textContent=q?'Each sale contributes $'+v.contribution+' toward $'+f+' in fixed costs. At '+q+' units, operating profit is $'+(q*v.contribution-f)+'.':p===u?'Each sale covers only variable cost. Fixed cost remains unpaid.':'Each sale adds $'+(u-p)+' to the loss.'
}
fields.forEach((_,i)=>['n','s'].forEach(k=>$ (k+i).oninput=e=>{if(e.target.validity.valid)$((k==='n'?'s':'n')+i).value=e.target.value;draw()}))
$('reset').onclick=()=>{fields.forEach((c,i)=>$('n'+i).value=$('s'+i).value=c[1]);draw()}
root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>root.querySelector('[data-part="'+b.dataset.jump+'"]').scrollIntoView({block:'start'}))
draw()
if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(inputs)
})()
