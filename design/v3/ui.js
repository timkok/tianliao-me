(() => {
 'use strict';
 const $=s=>document.querySelector(s), en=()=>document.documentElement.lang==='en';
 const page=location.origin+location.pathname;
 const copy=$('[data-ed-copy]');
 if(copy)copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(page);copy.textContent=en()?'Copied':'已复制'}
  catch{const field=document.createElement('input');field.value=page;field.readOnly=true;field.setAttribute('aria-label',en()?'Page address':'本页地址');copy.after(field);copy.disabled=true;field.focus();field.select()}
 });
 const code=$('.ed-code');
 if(code)code.addEventListener('click',e=>{
  if(!HTMLDialogElement.prototype.showModal||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const dialog=document.createElement('dialog');
  dialog.className='ed-qr';dialog.setAttribute('aria-label',code.textContent);
  const img=document.createElement('img'),label=document.createElement('a'),close=document.createElement('button');
  img.width=280;img.height=280;img.src=code.href;img.alt=en()?'Scan to open this page':'扫码打开本页';
  close.textContent=en()?'Close':'关闭';close.addEventListener('click',()=>dialog.close());
  label.href=page;label.textContent=page;
  dialog.append(img,label,close);document.body.append(dialog);
  dialog.onclose=()=>{
   dialog.remove();
   if(document.activeElement===document.body)code.focus({preventScroll:true});
  };dialog.showModal();close.focus()
 });
 document.querySelectorAll('.ed-viz').forEach(container=>{
  const buttons=container.querySelectorAll('[data-figure]'), bar=container.querySelector('rect+rect'),d=container.dataset;
  function select(btn){
   const n=Number(btn.dataset.figure),half=Number(d.zero),scale=half?250:500,w=scale*Math.abs(n)/Number(d.limit);
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   bar.setAttribute('width',w);
   bar.setAttribute('x',half?(n<0?250-w:250):0);
   container.querySelector('output').textContent=btn.dataset.caption+'　'+n.toLocaleString('en-US')+d.unit;
  }
  buttons.forEach(b=>b.onclick=()=>select(b));select(buttons[0]);
 });
 if($('.ed-city')){
  const update=()=>{document.querySelectorAll('[data-place]').forEach(t=>t.classList.toggle('located',t.getAttribute('href')===location.hash))};update();addEventListener('hashchange',update);
 }
})();

// Mark only confirmed failures on the dynamic catalog and summer lists.
;(()=>{
 const missing=new Set([...document.querySelectorAll('meta[name="tl-missing"]')].map(m=>decodeURIComponent(m.content)))
 if(!missing.size)return
 const mark=a=>{
   if(missing.has(a.href.split('#')[0])&&!a.querySelector('.tl-warning')){
     const t=document.createElement('span')
     t.className='tl-warning';t.lang='zh-CN';t.textContent='链接可能已失效'
     a.append(t)
   }
 }
 const paint=n=>{
   if(n.nodeType!==1)return
   if(n.matches('a[href]'))mark(n)
   n.querySelectorAll('a[href]').forEach(mark)
 }
 paint(document.body)
 new MutationObserver(rows=>rows.forEach(r=>r.addedNodes.forEach(paint))).observe(document.body,{childList:true,subtree:true})
})()
