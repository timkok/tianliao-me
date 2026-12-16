function tlReviewText(t,lang) {
 const total=50+t,delta=60-total;
 if(lang.startsWith('zh')){
  return '额外审核 '+t+' 分钟 · 共 '+total+' 分钟。'+(delta>0?'节省 '+delta+' 分钟。':'没有节省时间。'+(delta<0?'比人工多用 '+(-delta)+' 分钟。':''));
 }
 return '+'+t+' min · '+total+' min total. '+(delta>0?delta+' min saved.':'No time saved.'+(delta<0?' '+(-delta)+' min longer than manual.':''));
}
(() => {
 const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
 const en=()=>document.documentElement.lang==='en';
 const root=document.documentElement, theme=$('[data-dark]'), menu=$('[data-menu]'), search=$('.tl-search');
 const get=k=>{try{return localStorage.getItem('tl-v2-'+k)}catch{return null}};
 const set=(k,v)=>{try{localStorage.setItem('tl-v2-'+k,v)}catch{}};
 const dark=state=>{root.dataset.theme=state?'dark':'light';theme?.setAttribute('aria-pressed',String(state))};
 const media=matchMedia('(prefers-color-scheme:dark)');
 dark(get('theme')?get('theme')==='dark':media.matches);
 media.addEventListener?.('change',()=>{if(!get('theme'))dark(media.matches)});
 theme?.addEventListener('click',()=>{dark(root.dataset.theme!=='dark');set('theme',root.dataset.theme)});
 const fold=on=>{menu?.setAttribute('aria-expanded',String(on));$('.tl-bar')?.classList.toggle('unfold',on)};
 menu?.addEventListener('click',()=>{let on=menu.getAttribute('aria-expanded')!=='true';fold(on);if(on)$('#tl-nav a').focus()});
 document.addEventListener('click',e=>{if(!e.target.closest('.tl-bar'))fold(false)});
 document.addEventListener('focusin',e=>{if(!e.target.closest('.tl-bar'))fold(false)});
 function visited(){
  try{return JSON.parse(get('recent')||'[]').filter(i=>typeof i==='string').slice(0,18)}catch{return []}
 }
 const remember=i=>{if(i&&/^[\w-]{1,60}$/.test(i))set('recent',JSON.stringify([i,...visited().filter(x=>x!==i)].slice(0,18)))};
 window.tlHistory={remember,visited,clear:()=>set('recent','[]')};
 remember(document.body.dataset.record);
 document.addEventListener('click',e=>{let a=e.target.closest('a[data-record]');if(a)remember(a.dataset.record)});
 if(search){
  const box=search.querySelector('input'), hits=$('[data-hits]'),link=$('[data-library]');
  const refresh=()=>{
   const q=box.value.trim(),norm=t=>t.toLowerCase().normalize('NFKC').replace(/[\s·_.—-]+/g,''),terms=q.split(/\s+/).map(norm);
   link.href='/catalog/'+(q?'?q='+encodeURIComponent(q):'');
   if(!window.tlIndex)return;
   hits.replaceChildren();
   for(const [title,zh,url,keys,id,labelEN,labelZH] of window.tlIndex.filter(a=>terms.every(t=>norm(a.join(' ')).includes(t))).sort((a,b)=>Number(norm(b[0]+b[1]).includes(norm(q)))-Number(norm(a[0]+a[1]).includes(norm(q)))).slice(0,7)){
    const a=document.createElement('a');a.href=url;a.textContent=en()?title:zh;if(id)a.dataset.record=id;
    if(labelEN){
     const badge=document.createElement('span');badge.className='tl-data';
     badge.textContent=en()?labelEN:labelZH;a.append(badge)
    }
    hits.append(a)
   }
   if(!hits.children.length)hits.textContent=en()?'No matching projects. Try a shorter phrase.':'没有匹配的项目，请换个关键词。';
  }
  document.addEventListener('tl:language',()=>{if(search.open)refresh()});
  let returnTo;
  // The native dialog may already have restored focus when its queued close event fires.
  // Never steal it back after the visitor has continued through the page with Tab.
  const restoreSearchFocus=()=>{
   if(search.open||!returnTo)return;
   const target=returnTo.isConnected&&returnTo.getClientRects().length?returnTo:$('[data-search]');
   returnTo=null;
   const current=document.activeElement;
   if(!current||current===document.body||current===document.documentElement||search.contains(current))target?.focus({preventScroll:true});
  };
  const closeSearch=()=>{search.close();restoreSearchFocus()};
  search.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||e.isComposing||!search.open)return;
   e.preventDefault();e.stopPropagation();closeSearch();
  });
  search.addEventListener('close',restoreSearchFocus);
  const open=e=>{
   if(search.open)return;
   returnTo=e?.currentTarget||document.activeElement;
   if(returnTo===document.body||returnTo===document.documentElement)returnTo=$('[data-search]');
   fold(false);search.showModal();box.focus();
   if(!window.tlIndex&&!$('#tl-index')){
    const sc=document.createElement('script');sc.src='/v2/index.js';sc.id='tl-index';sc.onload=refresh;
    sc.onerror=()=>{hits.textContent=en()?'Open the text directory.':'请打开文字版目录。';link.href='/catalog/all/';sc.remove()};document.head.append(sc)
   }else refresh()
  };
  const missing=$('[data-missing-search]');
  if(missing)missing.onsubmit=e=>{
   e.preventDefault();
   box.value=missing.querySelector('input').value.trim();open()
  };
  $('[data-search]').onclick=open; $('[data-open-library]')?.addEventListener('click',open);
  $('[data-dismiss]').onclick=closeSearch;search.onclick=e=>{if(e.target===search)closeSearch()};
  box.oninput=refresh;box.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)(hits.querySelector('a')||link).click()};
  document.addEventListener('keydown',e=>{
   if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='k'&&!e.isComposing&&!$('dialog[open]')){e.preventDefault();open();return}
   if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){fold(false);menu.focus()}
   if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!$('dialog[open]')&&!e.target.closest('input,textarea,select,[contenteditable]')&&!$('#query')){e.preventDefault();open()}
  })
 }
 if($('#v-slider')){
  const price=$('#v-slider'),before=model(1000,50,30).count;
  const update=()=>{
   const p=Number(price.value),{count,contribution}=model(1000,p,30),gap=count-before;
   $('#v-dollar').textContent=$('#v-after').textContent='$'+p;
   const change=Math.round(Math.abs(p-50)*2),title=$('.v-experiment h2');
   if(title)title.textContent=p<30?'What happens when the price falls below cost?':p===30?'What happens when the price only covers unit cost?':p===50?'What happens when the price stays at $50?':'What happens when you '+(p<50?'cut':'raise')+' the price by '+change+'%?';
   $('#v-count').textContent=count??'None';
   $('#v3-delta').textContent=!count?'No break-even point':gap?Math.round(Math.abs(gap)*100/before)+'% '+(gap>0?'more':'fewer')+' sales required':'Same sales required';
   price.setAttribute('aria-valuetext',en()?'$'+p+' per unit':'每件 '+p+' 美元');
   $$('.v-bars rect').forEach((bar,i)=>bar.setAttribute('width',340*(i?(count||0):before)/Math.max(count||0,before)));
   $('#v-answer').textContent=count?'Each sale contributes $'+contribution+'. '+(gap?'You need '+Math.abs(gap)+(gap>0?' more':' fewer')+' sales to cover the same fixed cost.':'The break-even volume stays the same.'):contribution===0?'No break-even. Each sale covers only variable cost.':'No break-even. Each sale adds $'+(-contribution)+' to the loss.';
   $('#v-full').href='/portfolio/?price='+p+'#work';
  };
  document.addEventListener('tl:language',update);
  price.oninput=update;$('#v-reset').onclick=()=>{price.value=45;update()};update();
 }
 if($('#v-min')){
  const el=$('#v-min');
  const draw=()=>{
   const t=Number(el.value);
   el.setAttribute('aria-valuetext',t+(en()?' min':' 分钟'));
   $('#v-total').textContent=tlReviewText(t,root.lang)
  };
  el.addEventListener('input',draw);
  document.addEventListener('tl:language',draw);
  draw()
 }
 const initial=new URLSearchParams(location.search).get('price');
 if($('[data-n1]')&&initial&&/^(?:[2-7]\d|80)$/.test(initial)){
  const p=$('[data-n1]');p.value=initial;p.dispatchEvent(new Event('input',{bubbles:true}))
 }
 if($('.v-picks')){
  for(const div of $$('.v-picks')){
   const d=document.createElement('details'),s=document.createElement('summary');s.textContent=div.closest('.v-family')?'展开更多家庭项目':'More research';d.append(s,...Array.from(div.children).slice(1));div.append(d);
   let small=matchMedia('(max-width: 680px)');d.open=!small.matches;small.addEventListener?.('change',()=>d.open=!small.matches)
  }
 }
 const share=$('[data-address]');
 if(share){
  share.dataset.address=location.origin+location.pathname;
  const t=share.closest('section')?.querySelector('p');if(t)t.textContent=share.dataset.address
 }
})();
