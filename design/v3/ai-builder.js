(() => {
'use strict';
const el=id=>document.querySelector('#ai-builder #'+id), names=[...'ABCDE'];
function draw(k){
el('matrix').innerHTML=names.map((n,i)=>'<tr><th scope=row>'+n+'</th>'+names.map((_,j)=>'<td class="'+(i==j?'off':j==k?'sel':'')+'">'+((j-i+5)%5||'–')+'</td>').join('')+'</tr>').join('');
el('heading').textContent='Proposal '+names[k];
el('order').textContent='Reviewer '+names[(k+4)%5]+' reads it first. Reviewer '+names[(k+1)%5]+' reads it last. Each position occurs once.';
[...el('buttons').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k))}
names.forEach((n,i)=>{let b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>draw(i);b.setAttribute('aria-label','Inspect proposal '+n);el('buttons').append(b)});draw(0);
let joined=true;function render(){let t=el('src').textContent;el('out').textContent=joined?t.replace(/([^\n])\n(?=[^\n])/g,'$1 '):t;el('toggle').textContent=joined?'Undo join':'Join lines';el('out').previousElementSibling.textContent=joined?'Joined within paragraphs':'Original restored'}el('toggle').onclick=()=>{joined=!joined;render()};render()
})();
