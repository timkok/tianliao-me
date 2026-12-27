'use strict';
const root=document.querySelector('[data-kind]');
const kind=root.dataset.kind;
const data={
  energy:{title:'家庭用电账本',caption:'填入本月的电量、天数和费率，比较两个方案。每月固定费用只计一次。',fields:[['本期天数','天',30],['全月用电','kWh',680],['其中用于充电','kWh',180],['方案 A 综合费率','美元 / kWh',.195],['方案 B 综合费率','美元 / kWh',.172],['方案 A 固定费','美元',8],['方案 B 固定费','美元',19]],formula:'月电费等于当月用电量乘以每度综合费率，再加固定费。充电用电包含在总量中。阶梯、分时费率及税费需要先折算。'},
  benefits:{title:'两个福利方案怎么选',caption:'用一年的保费、公司补贴和预计自付额比较两个假设方案，拖动滑块观察费用差。',fields:[['A 每月保费','美元',265],['B 每月保费','美元',195],['A 年度补贴','美元',500],['B 年度补贴','美元',900],['A 预计年度自付','美元',1100],['B 预计年度自付','美元',2450],['自付情景','%',100,'range']],formula:'年度净支出等于每月个人保费乘以 12，减去可用的年度补贴，再加预计自付额乘以情景比例。这里仅演示算法，未纳入网络、免赔额及税务差异。'},
  swim:{title:'泳池配速实验室',caption:'预填数字为示例数据。用三个数字把目标成绩拆成每一趟的计划。距离和池长可同用码或米。',fields:[['目标距离','码或米',100],['泳池长度','同一单位',25],['目标用时','秒',96],['前半程用时占比','%',48,'range']],formula:'按距离将比赛分成两半，先把总时间按设定比例分给前后半程，再在每段内均分。实际成绩受起跳、转身和体力分配影响。'},
  sales:{title:'商业情景比较',caption:'把规模、覆盖比例和单位收入拆开，比较基准情景与变化后的年收入。',fields:[['目标人群','人',50000],['基准覆盖比例','%',60,'range'],['比较覆盖比例','%',72,'range'],['采用比例','%',20,'range'],['年度单位收入','美元',3000],['比较方案额外折让','%',8,'range']],formula:'收入等于目标人数、覆盖比例、采用比例和单位净收入之积。比较方案另扣一项折让。所有数据均为演示值，两个比例采用相同人群口径。'}
};
const spec=data[kind];
document.title=spec.title+' · 廖天 | Tian Liao';
const bar=(l,n,m,p=0)=>'<div class="bp"><div>'+l+'<b>'+cash(n)+'</b></div><meter aria-label="'+l+'" min="0" max="'+m+'" value="'+Math.max(0,n)+'" class="t'+p+'"></meter></div>';
const num=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2});
const cash=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const clock=t=>Math.floor(Math.round(t*100)/6000)+':'+(Math.round(t*100)%6000/100).toFixed(2).padStart(5,'0');
const intro=kind==='sales'?'<a href="/work/" class="brand"><img src="../logo.svg" alt="Tian Liao">Tian Liao · Work &amp; Research</a><section><span class="hint">互动工具 · 示例数据</span><h1>'+spec.title+'</h1><p>'+spec.caption+'</p><p>个人观点，仅基于公开资料，不代表雇主。所有数值均为假设。</p></section>':'<p class="hint">'+spec.caption+' 下方为示例数据。</p>';
root.innerHTML=intro+'<div class="tool"><form><div class="row"><h2>调整参数</h2><button type="reset">重置示例</button></div>'+spec.fields.map(([name,unit,d,mode],i)=>'<label>'+name+'<span>'+unit+'</span><input aria-label="'+name+'" value="'+d+'" type="'+(mode||'number')+'" min="'+(kind==='swim'?(mode?35:0.01):kind==='energy'&&!i?1:0)+'" max="'+(mode?(kind==='swim'?65:kind==='benefits'?200:100):100000000)+'" step="'+(mode?1:'any')+'" required>'+(mode?'<output></output>':'')+'</label>').join('')+'</form><article aria-live="polite"></article></div><details open><summary>计算方法与限制</summary><p>'+spec.formula+'</p></details><p class="small">计算在当前页面完成。刷新即可清空输入，分享网址只会打开初始示例。</p>';
const get=s=>root.querySelector(s),f=get('form'),out=get('article');
function draw(){
 const vals=Array.from(root.querySelectorAll('input')).map(input=>{if(input.type==='range') input.nextElementSibling.value=input.value+'%';return input.valueAsNumber});
 if(!f.checkValidity()||!vals.every(Number.isFinite)){out.textContent='请在范围内填完所有项目。';return}
 let [a,b,c,d,e,g,k]=vals;
 if(kind==='swim'){
  const n=a/b;
  if(!Number.isInteger(n)||n>100){out.textContent='请用泳池长度的整数倍作为目标距离，最多 100 趟。';return}
  const interim=i=>c*(Math.min(i/n*2,1)*d+Math.max(0,i/n*2-1)*(100-d))/100;
  out.innerHTML='<small>平均每趟</small><strong>'+num(c/n)+' 秒</strong><p>前半程 '+clock(c*d/100)+'，后半程 '+clock(c*(100-d)/100)+'</p><table><thead><tr><th>距离</th><th>本趟</th><th>累计</th></tr></thead><tbody>'+Array.from({length:n},(_,j)=>'<tr><td>'+num((j+1)*b)+'</td><td>'+clock(interim(j+1)-interim(j))+'</td><td>'+clock(interim(j+1))+'</td></tr>').join('')+'</tbody></table>';return
 }
 let x,y,note;
 if(kind==='energy'){
  if(c>b){out.textContent='充电电量需小于或等于总用电量。';return}
  x=b*d+g;y=b*e+k;note='日均用电 '+num(b/a)+' kWh。按 A 费率计，充电对应电费为 '+cash(c*d)+'。'
 }else if(kind==='benefits'){
  x=a*12-c+e*k/100;y=b*12-d+g*k/100;note='自付支出按预计值的 '+k+'% 计。'
 }else{
  x=a*b*d*e/10000;y=a*c*d*e*(100-g)/1000000;note='两个情景下的预计使用人数分别为 '+num(a*b*d/10000)+' 和 '+num(a*c*d/10000)+'。'
 }
 const revenue=kind==='sales';
 const tied=Math.abs(x-y)<.005;
 const verdict=revenue
   ?(tied?'两个情景的年度收入相同。':x>y?'情景 A 的年度收入更高。':'情景 B 的年度收入更高。')
   :(tied?'两个方案相当。':(x>y?'方案 A':'方案 B')+' 金额更高。');
 const metric=kind==='energy'?'月度电费':revenue?'年度收入':'年度净支出';
 out.innerHTML='<small>'+metric+'相差</small><strong>'+cash(Math.abs(x-y))+'</strong><p>'+verdict+'</p>'+
   bar(revenue?'情景 A':'方案 A',x,Math.max(1,x,y))+bar(revenue?'情景 B':'方案 B',y,Math.max(1,x,y),1)+'<p>'+note+'</p>'
}
f.oninput=draw;f.onreset=()=>requestAnimationFrame(draw);f.onsubmit=e=>e.preventDefault();draw()
