'use strict';
(() => {
  const {id,node,tell}=Kit, input=id('source'), out=id('output'), message=id('message');
  const feedback=id('feedback'),retry=id('retry');
  let loading, version=0, notice='', retryOp='';
  // Store only the action key. Never translate the user's text or rebuild
  // either editor when changing language.
  const messages={
    missing:['请先输入原文。','Enter the original text first.'],
    cleared:['请输入整理结果，或点「还原」恢复原文。','Enter some text in the result or choose Restore to start from the original.'],
    loading:['正在读取本站词典…','Loading the dictionary from this site…'],
    failed:['词典加载或转换失败，原文和结果均未改动。请重试。','Could not load the dictionary or convert the text. Your text is unchanged.'],
    copied:['已复制整理结果。','Result copied.'],
    manual:['浏览器无法自动复制，已选中结果，请手动复制。','Automatic copy is unavailable. Copy the selected result manually.'],
    all:['一键整理已完成。','Trimmed each line and removed extra blank lines.'],
    trim:['去首尾空格已完成。','Trimmed each line.'],
    empty:['去多余空行已完成。','Removed extra blank lines.'],
    join:['合并 PDF 断行已完成。','Joined PDF line breaks.'],
    half:['全角转半角已完成。','Converted to half-width characters.'],
    full:['半角转全角已完成。','Converted to full-width characters.'],
    tw:['简体转繁体（台湾）已完成。','Converted to Traditional Chinese (Taiwan).'],
    cn:['繁体转简体已完成。','Converted to Simplified Chinese.']
  };
  function renderNotice(){
    const lang=document.documentElement.lang.startsWith('en')?1:0;
    retry.textContent=lang?'Retry':'重试';
    tell(message,notice?messages[notice][lang]:'',['missing','cleared','failed','manual'].includes(notice));
  }
  document.addEventListener('tl:language',renderNotice);
  function announce(key,{field=out,again='',reveal=true}={}){
    const retrying=document.activeElement===retry;
    notice=key;retryOp=again;
    input.removeAttribute('aria-describedby');out.removeAttribute('aria-describedby');
    field.setAttribute('aria-describedby','message');
    if(field.previousElementSibling!==feedback)field.before(feedback);
    feedback.hidden=false;retry.hidden=!again;renderNotice();
    if(!reveal)return;
    const outside=feedback.getBoundingClientRect().top<70||field.getBoundingClientRect().bottom>innerHeight;
    if(key==='missing'||key==='cleared'||key==='manual')field.focus({preventScroll:true});
    else if(again)retry.focus({preventScroll:true});
    else if(outside||retrying)message.focus({preventScroll:true});
    if(outside)feedback.scrollIntoView({block:'start',behavior:'instant'});
  }
  const converters={};
  async function chinese(op,value){
    if(typeof window.OpenCC?.Converter!=='function'){
      if(!loading)loading=new Promise((resolve,reject)=>{
        const s=document.createElement('script');
        s.src='/text/vendor/opencc-1.4.2.js';
        const fail=()=>{s.remove();loading=null;reject(new Error('Dictionary unavailable'));};
        s.onerror=fail;
        s.onload=()=>typeof window.OpenCC?.Converter==='function'?resolve():fail();
        document.head.append(s);
      });
      await loading;
    }
    if(!converters[op])converters[op]=window.OpenCC.Converter(op==='tw'?{from:'cn',to:'twp'}:{from:'twp',to:'cn'});
    return converters[op](value);
  }
  const trim=s=>s.split('\n').map(line=>line.trim()).join('\n');
  const empty=s=>s.replace(/^[ \t\u3000]+$/gm,'').replace(/\n{3,}/g,'\n\n').replace(/^\n+|\n+$/g,'');
  const clean=s=>empty(trim(s));
  const sentenceEnd=/[。！？；：…．.!?;:"'\p{Pe}\p{Pf}]$/u;
  const listStart=/^(?:[-–—•‣◦●○▪■◆◇·*+※✓✔☐☑①-⑳]|(?:[0-9０-９一二三四五六七八九十百千零〇两]+|[a-zA-Z])[、)）.．]|[(（][0-9０-９一二三四五六七八九十百千零〇两a-zA-Z]+[)）])/u;
  function join(s){
    return clean(s).split('\n').map((line,i,lines)=>{
      if(!i)return line;
      const previous=lines[i-1];
      if(!previous||!line||sentenceEnd.test(previous)||listStart.test(line))return '\n'+line;
      const space=/[a-zA-Z0-9,%]$/.test(previous)&&/^[a-zA-Z0-9(\[]/.test(line);
      return space?' '+line:line;
    }).join('');
  }
  const marks={'。':'.','、':',','“':'"','”':'"','‘':"'",'’':"'",'【':'[','】':']','《':'<','》':'>'};
  const ops={
    trim,empty,join,all:clean,
    half:s=>s.replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/\u3000/g,' ').replace(/[。、“”‘’【】《》]/g,c=>marks[c]),
    full:s=>s.replace(/[!-~]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0)).replace(/ /g,'\u3000')
  };
  function counts(el,s){
    const han=(s.match(/\p{Script=Han}/gu)||[]).length;
    const words=(s.match(/[a-z]+(?:['’\-][a-z]+)*/gi)||[]).length;
    let chars=0;for(const ch of s)chars++;
    el.replaceChildren(...[['汉字',han],['英文单词',words],['总字符',chars]].map(([label,n])=>{
      const span=node('span',label+' ');span.append(node('strong',n.toLocaleString('zh-CN')));return span;
    }));
  }
  function countResult(){
    version++;
    counts(id('resultCounts'),out.value);
    id('copy').disabled=!out.value;
  }
  function update(){
    countResult();
    notice=retryOp='';
    feedback.hidden=true;retry.hidden=true;
    input.removeAttribute('aria-describedby');out.removeAttribute('aria-describedby');
    renderNotice();
  }
  function reset(){out.value=input.value;counts(id('originalCounts'),input.value);update();}
  input.oninput=reset;out.oninput=update;id('restore').onclick=reset;
  id('clear').onclick=()=>{input.value='';reset();input.focus();};
  id('copy').onclick=async()=>{
    const current=version;
    try{
      await navigator.clipboard.writeText(out.value);
      if(current===version)announce('copied');
    }catch{
      if(current!==version)return;
      announce('manual');out.select();
    }
  };
  async function run(op){
    const s=out.value;
    if(!s)return input.value?announce('cleared'):announce('missing',{field:input});
    const current=++version;
    let result;
    const stillHere=()=>[message,retry,document.body].includes(document.activeElement)||
      document.activeElement?.dataset.op===op;
    try{
      if(ops[op])result=ops[op](s);
      else{announce('loading');result=await chinese(op,s);}
    }catch{
      if(current===version)announce('failed',{again:op,reveal:stillHere()});
      return;
    }
    if(current!==version)return;
    out.value=result;
    countResult();announce(op,{reveal:!!ops[op]||stillHere()});
  }
  for(const b of document.querySelectorAll('[data-op]'))b.onclick=()=>run(b.dataset.op);
  retry.onclick=()=>{if(retryOp)run(retryOp)};
  reset();
})();
