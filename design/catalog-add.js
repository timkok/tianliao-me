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
 const m=hash||p.get('mode');
 mode=menu.some(a=>a[0]===m)||Object.hasOwn(topics,m)?m:'home';
 q=$('query').value=(p.get('q')||'').slice(0,120);filter=p.get('facet')||'';
 for(let k of fields)$(k).value=p.get(k.slice(0,-1))||'';
 order=['new','abc'].includes(p.get('sort'))?p.get('sort'):'';
 page=Math.max(0,Math.min(items.length,parseInt(p.get('page'),10)-1||0));
 render();const id=DB.has(hash)?hash:p.get('item');if(DB.has(id))openPanel(id)
}
fields.forEach(k=>{$(k).onchange=()=>{filter='';page=0;render()}});
$('resetV').onclick=()=>changeMode('home');
$('forgetV').onclick=()=>{window.tlHistory.clear();render();message('已清除最近访问')};
document.addEventListener('click',ev=>{
 const a=ev.target.closest('.item a');if(a){const i=a.closest('.item')?.querySelector('[data-star]')?.dataset.star;if(i)window.tlHistory.remember(i)}
});
addEventListener('pageshow',ev=>{if(ev.persisted){try{stars=new Set(JSON.parse(localStorage.getItem('tl-public-favorites-v1')||'[]'))}catch{}render()}});

