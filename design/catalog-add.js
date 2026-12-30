const fields=['typeV','topicV','languageV','stateV','fieldV'];
const recent=()=>window.tlHistory?.visited()||[];
const byValue=x=>(!$('fieldV').value||x.field===$('fieldV').value)&&(!$('typeV').value||x.kind===$('typeV').value)&&(!$('topicV').value||x.topic===$('topicV').value)&&(!$('languageV').value||x.language===$('languageV').value||x.language==='bilingual')&&(!$('stateV').value||x.status===$('stateV').value);
function address(id){
 const u=new URL('/catalog/',location.origin),p=u.searchParams;
 const locale=new URL(location.href).searchParams.get('lang');
 if(locale==='zh'||locale==='en')p.set('lang',locale);
 if(mode!=='home')p.set('mode',mode);
 if(q)p.set('q',q);
 if(filter)p.set('facet',filter);
 fields.forEach(k=>{if($(k).value)p.set(k.slice(0,-1),$(k).value)});
 if(order)p.set('sort',order);
 if(page)p.set('page',page+1);
 if(id)p.set('item',id);
 return u.href
}
function sync(id){
 try{
  // Keep unrelated parameters and real in-page anchors local, out of share links.
  const target=new URL(address(id)),current=new URL(location.href);
  const own=['lang','mode','q','facet','sort','page','item',...fields.map(k=>k.slice(0,-1))];
  const extra=current.search.slice(1).split('&').filter(x=>x&&!own.includes(decodeURIComponent(x.split('=')[0])));
  target.search=[target.search.slice(1),...extra].filter(Boolean).join('&');
  if(current.hash&&document.getElementById(current.hash.slice(1)))target.hash=current.hash;
  history.replaceState(null,'',target)
 }catch{}
}
function restore(){
 const p=new URLSearchParams(location.search);
 let hash='';try{hash=decodeURIComponent(location.hash.slice(1))}catch{}
 // A skip link or project fragment must not erase an active category.
 const isMode=v=>menu.some(a=>a[0]===v)||Object.hasOwn(topics,v);
 const m=isMode(hash)?hash:p.get('mode');
 mode=isMode(m)?m:'home';
 q=$('query').value=(p.get('q')||'').slice(0,120);filter=p.get('facet')||'';
 for(const k of fields){
  const value=p.get(k.slice(0,-1));
  $(k).value=Array.from($(k).options).some(o=>o.value===value)?value:'';
 }
 order=['new','abc'].includes(p.get('sort'))?p.get('sort'):'';
 page=Math.max(0,Math.min(items.length,parseInt(p.get('page'),10)-1||0));
 render();const id=DB.has(hash)?hash:p.get('item');if(DB.has(id))openPanel(id)
}
const compact=matchMedia('(max-width: 765px)');
$('catalog-filters').open=!compact.matches;
matchMedia('(max-width: 1010px)').addEventListener?.('change',()=>toggleMenu(false));
function updateFields(){
 const active=$('active-fields');
 active.replaceChildren();
 // A field is always removable, even when the compact panel is closed.
 for(const key of ['mode',...fields]){
  const category=key==='mode';
  if(category?mode==='home':!$(key).value)continue;
  const remove=document.createElement('button');
  remove.type='button';
  const text=category?label(mode):$(key).selectedOptions[0].text;
  const title=document.createElement('span');
  title.textContent=text;
  const action=document.createElement('span');
  action.className='sr';action.textContent='移除此筛选';
  remove.append(title,action);
  remove.insertAdjacentHTML('beforeend',ico('close'));
  remove.addEventListener('click',()=>{
   if(category)mode='home';else $(key).value='';
   page=0;filter='';render();
   (active.firstElementChild||$('catalog-filters').querySelector('summary')).focus();
  });
  active.append(remove);
 }
}
fields.forEach(k=>{$(k).onchange=()=>{filter='';page=0;render()}});
$('resetV').onclick=()=>changeMode('home');
$('forgetV').onclick=()=>{window.tlHistory.clear();render();message('已清除最近访问')};
document.addEventListener('click',ev=>{
 const a=ev.target.closest('.item a');if(a){const i=a.closest('.item')?.querySelector('[data-star]')?.dataset.star;if(i)window.tlHistory.remember(i)}
});
addEventListener('pageshow',ev=>{if(ev.persisted){try{stars=new Set(JSON.parse(localStorage.getItem('tl-public-favorites-v1')||'[]'))}catch{}render()}});

