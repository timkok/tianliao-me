/* Both examples run locally. The translated commentary never modifies the sample input. */
(() => {
  'use strict';
  const root=document.getElementById('ai-builder');
  const el=id=>root.querySelector('#'+id);
  const names=[...'ABCDE'];
  const original=new Map([...root.querySelectorAll('[data-zh]')].map(node=>[node,node.textContent]));
  const table=root.querySelector('table');
  const tableLabel=table.getAttribute('aria-label');
  let selected=0,joined=true,zh=false;

  function draw(){
    const first=names[(selected+4)%5],last=names[(selected+1)%5];
    el('matrix').innerHTML=names.map((name,i)=>'<tr><th scope="row">'+name+'</th>'+
      names.map((_,j)=>'<td class="'+(i===j?'off':j===selected?'sel':'')+'">'+
        ((j-i+5)%5||'–')+'</td>').join('')+'</tr>').join('');
    el('heading').textContent=(zh?'提案 ':'Proposal ')+names[selected];
    el('order').textContent=zh?
      '评审者 '+first+' 最先读到这份提案，评审者 '+last+' 最后读到。四个阅读顺位各出现一次。':
      'Reviewer '+first+' reads it first. Reviewer '+last+' reads it last. Each position occurs once.';
    [...el('buttons').children].forEach((button,i)=>{
      button.setAttribute('aria-label',(zh?'查看提案 ':'Inspect proposal ')+names[i]);
      button.setAttribute('aria-pressed',i===selected);
    });
  }
  function renderText(){
    const t=el('src').textContent;
    el('out').textContent=joined?t.replace(/([^\n])\n(?=[^\n])/g,'$1 '):t;
    el('toggle').textContent=joined?(zh?'撤销合并':'Undo join'):(zh?'合并行':'Join lines');
    el('out').previousElementSibling.textContent=joined?(zh?'按段落合并':'Joined within paragraphs'):(zh?'已恢复原文':'Original restored');
  }
  function localize(){
    zh=document.documentElement.lang.startsWith('zh');
    root.lang=zh?'zh-CN':'en';
    for(const [node,en] of original)node.textContent=zh?node.dataset.zh:en;
    table.setAttribute('aria-label',zh?'行表示评审者，列表示提案，数字表示阅读顺序。':tableLabel);
    draw();
    renderText();
  }

  names.forEach((name,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name;
    button.addEventListener('click',()=>{selected=i;draw()});
    el('buttons').append(button);
  });
  el('toggle').addEventListener('click',()=>{joined=!joined;renderText()});
  document.addEventListener('tl:language',localize);
  localize();
})();
