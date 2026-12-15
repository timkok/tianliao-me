(()=>{
 const button=document.querySelector('[data-tl-large]');
 if(!button)return;
 const key='tl.large-text';
 const apply=on=>{
  document.documentElement.toggleAttribute('data-tl-big',on);
  button.setAttribute('aria-pressed',String(on))
 };
 function sync(){try{apply(localStorage.getItem(key)==='1')}catch{}}
 button.addEventListener('click',()=>{
  const on=button.getAttribute('aria-pressed')!=='true';
  apply(on);
  try{if(on)localStorage.setItem(key,'1');else localStorage.removeItem(key)}catch{}
 });
 sync();
 window.addEventListener('pageshow',sync);
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)sync()})
})();
