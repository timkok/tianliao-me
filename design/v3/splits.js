(() => {
 'use strict';
 const $=s=>document.querySelector(s), root=$('[data-kind=swim]'),box=$('#laps'),out=$('#laps-answer'),f=root.querySelector('form');
 const english=()=>document.documentElement.lang.startsWith('en');
 const prompt=()=>english()?'Check the distance, pool length and target time.':'请先检查目标距离、池长和时间。';
 function analyze(){
  const vals=box.value.trim();
  if(!vals){out.replaceChildren();return}
  const [distance,length,target,split]=Array.from(f.querySelectorAll('input'),n=>n.valueAsNumber);
  const count=distance/length,times=vals.split(/[\s,，、;；]+/).map(v=>/^(?:\d+|\d*\.\d+)$/.test(v)?Number(v):NaN);
  if(!f.checkValidity()||!Number.isInteger(count)||count<1||count>100){out.textContent=prompt();return}
  if(times.some(t=>!Number.isFinite(t)||t<=0||t>86400)){out.textContent=english()?'Enter a positive number of seconds per length, such as 25.2.':'每趟请填正数秒数，例如 25.2。';return}
  if(times.length!==count){out.textContent=english()?'The plan has '+count+' lengths. You entered '+times.length+'.':'上方计划共 '+count+' 趟，已填 '+times.length+' 趟。';return}
  const total=times.reduce((a,b)=>a+b,0), delta=total-target;
  const diff=x=>english()?(Math.abs(x)<.005?'on pace':Math.abs(x).toFixed(2)+' seconds '+(x>0?'slower':'faster')):Math.abs(x)<.005?'相同':(x>0?'慢 ':'快 ')+Math.abs(x).toFixed(2)+' 秒';
  const sum=d=>times.reduce((s,t,i)=>s+Math.min(1,Math.max(0,d-i))*t,0);
  const plan=i=>target*(Math.min(i/count*2,1)*split+Math.max(0,i/count*2-1)*(100-split))/100;
  const half=count%2?'奇数趟缺少中点的实测时间，暂不比较前后半程。':'后半程与前半程相比，'+diff(total-2*sum(count/2))+'。';
  const halfEn=count%2?'There is no measured midpoint for an odd number of lengths.':'The second half was '+diff(total-2*sum(count/2))+' compared with the first.';
  const summary=english()?'<p><strong>Total time '+total.toFixed(2)+' seconds</strong>. Compared with the target, '+diff(delta)+'. '+halfEn+'</p><table><thead><tr><th scope="col" aria-label="Length number">No.</th><th scope="col">Time (s)</th><th scope="col">Compared with plan</th></tr></thead><tbody>':'<p><strong>总用时 '+total.toFixed(2)+' 秒</strong>，与目标相比，'+diff(delta)+'。'+half+'</p><table><thead><tr><th>趟次</th><th>实际（秒）</th><th>与单趟计划相比</th></tr></thead><tbody>';
  out.innerHTML=summary+times.map((x,i)=>'<tr><th scope="row">'+(i+1)+'</th><td>'+x.toFixed(2)+'</td><td>'+diff(x-plan(i+1)+plan(i))+'</td></tr>').join('')+'</tbody></table>'
 }
 document.addEventListener('tl:language',analyze);
 box.oninput=analyze;f.addEventListener('input',analyze);f.addEventListener('reset',()=>setTimeout(analyze,0));
 $('#laps-demo').onclick=()=>{const n=root.querySelectorAll('input'),total=n[0].valueAsNumber/n[1].valueAsNumber;
 if(!f.checkValidity()||!Number.isInteger(total)||total>100){out.textContent=prompt();return}
 box.value=total===4&&+n[2].value===96?'22.5 23.5 24.2 25.8':Array.from({length:total},()=>Math.max(.01,n[2].valueAsNumber/total).toFixed(2)).join(' ');analyze()};
 $('#laps-reset').onclick=()=>{box.value='';analyze();box.focus()}
})();
