'use strict';
(() => {
  const {id,node,tell}=Kit, input=id('source'), out=id('output'), message=id('message');
  let loading, version=0;
  const converters={};
  async function chinese(op,value){
    if(!window.OpenCC){
      if(!loading)loading=new Promise((resolve,reject)=>{
        const s=document.createElement('script');
        s.src='/text/vendor/opencc-1.4.2.js';
        s.onload=resolve;
        s.onerror=()=>{s.remove();loading=null;reject(new Error('Dictionary unavailable'));};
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
  function update(){
    version++;
    counts(id('resultCounts'),out.value);
    tell(message,'');
    id('copy').disabled=!out.value;
  }
  function reset(){out.value=input.value;counts(id('originalCounts'),input.value);update();}
  input.oninput=reset;out.oninput=update;id('restore').onclick=reset;
  id('clear').onclick=()=>{input.value='';reset();input.focus();};
  id('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(out.value);tell(message,'已复制整理结果。');}
    catch{out.focus();out.select();tell(message,'浏览器无法自动复制，已选中结果，请手动复制。',true);}
  };
  for(const b of document.querySelectorAll('[data-op]'))b.onclick=async()=>{
    const op=b.dataset.op, s=out.value;
    if(!s){tell(message,'请先输入原文。',true);input.focus();return;}
    const current=++version;
    let result;
    try{
      if(ops[op])result=ops[op](s);
      else{tell(message,'正在读取本站词典…');result=await chinese(op,s);}
    }catch{
      if(current===version)tell(message,'词典加载或转换失败，原文未改动。请重试。',true);
      return;
    }
    if(current!==version)return;
    out.value=result;
    update();tell(message,b.textContent+'已完成。');
  };
  reset();
})();
