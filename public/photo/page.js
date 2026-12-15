'use strict';
(() => {
  const {id,node,tell}=Kit, box=id('crop'), ctx=box.getContext('2d');
  const inch=300, mm=inch/25.4, px=v=>Math.round(v*mm);
  const kb=n=>(n/1000).toFixed(1)+' KB';
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  const specs={
    us:[600,600,600,600,0,0,.13,.73,'白色或近白色背景。头高约占 50%–69%。','纸质申请专用。网上续照须按官网要求上传原始照片。'],
    visa:[600,600,600,600,54000,240000,.13,.73,'白色或近白色背景。头高占 50%–69%。','眼睛距底边 56%–69%。按 24 位原图估算压缩比，避免超过 20∶1。'],
    cn:[354,472,px(33),px(48),40960,120000,.085,.725,'白底或近白底。脸宽 191–219 px，眼睛距底边至少 256 px。纸照头高约占 58%–69%。','浅色竖边线标出纸照裁切范围。电子照较宽，冲印时从左右等量裁去。'],
    pass:[px(33),px(48),px(33),px(48),30720,80000,.085,.725,'纯白背景。头高约占 58%–69%，顶部留 3–5 mm，头宽 15–22 mm。','像素按 300 ppi 换算，文件大小参考驻多伦多总领馆。']
  };
  let image=null, zoom=1, dx=0, dy=0, drag=null, config, busy=false, ticket=0;
  const status=id('result'), link=id('save');
  const valid=el=>el.checkValidity()&&Number.isInteger(el.valueAsNumber);
  function params(){
    const key=id('spec').value;
    let data=specs[key];
    if(key==='custom'){
      if(!['cw','ch','cap'].every(k=>valid(id(k))))return null;
      const w=+id('cw').value,h=+id('ch').value;
      data=[w,h,w,h,0,+id('cap').value*1000,.13,.73,'辅助线仅供构图参考。','自定义像素按 300 ppi 折算冲印尺寸。'];
    }
    const [w,h,pw,ph,lo,hi,top,chin,head,info]=data;
    return {key,w,h,pw,ph,lo,hi,top,chin,head,info};
  }
  function clearResult(){
    if(link.hasAttribute('href')) URL.revokeObjectURL(link.href);
    link.removeAttribute('href'); id('ready').hidden=true; tell(status,'');
    id('proof').width=1;
  }
  function arrange(s){
    // Try all combinations of upright and rotated rows on the 1200 x 1800 sheet.
    let best={count:0,rows:[]};
    for(let n=0;n<=Math.floor(1800/s.ph);n++){
      const m=Math.floor((1800-n*s.ph)/s.pw),a=Math.floor(1200/s.pw),b=Math.floor(1200/s.ph);
      const count=n*a+m*b;
      if(count<=best.count)continue;
      best={count,rows:[...Array(a?n:0).fill(false),...Array(b?m:0).fill(true)]};
    }
    // For square photos no rotation is needed.
    if(s.pw===s.ph)best.rows.fill(false);
    return best;
  }
  function refresh(){
    clearResult(); config=params();
    const s=config, print=s&&arrange(s);
    id('custom').hidden=id('spec').value!=='custom';
    id('single').disabled=!s||!image||busy;
    id('sheet').disabled=!print?.count||!image||busy;
    id('zoom').disabled=!image||busy;
    if(!s){
      id('size').textContent='请检查尺寸';
      for(const k of ['physical','fileRule','heads','caution','sheetNote'])id(k).textContent='';
      ctx.clearRect(0,0,box.width,box.height);
      tell(status,'宽高须为 20–4000 px，容量须为 5–20000 KB 的整数。',true);return;
    }
    id('size').textContent=s.w+' × '+s.h+' px';
    id('physical').textContent='冲印尺寸 · '+(['cn','pass'].includes(s.key)?'33 × 48 mm':s.key==='custom'?(s.w/mm).toFixed(1)+' × '+(s.h/mm).toFixed(1)+' mm':'2 × 2 英寸');
    id('fileRule').textContent={us:'纸质照片无电子容量限制',visa:'JPG · 不超过 240 KB',cn:'JPG · 40–120 KB',pass:'JPG · 30–80 KB',custom:'JPG · 不超过 '+s.hi/1000+' KB'}[s.key];
    id('heads').textContent=s.head;id('caution').textContent=s.info;
    id('sheetNote').textContent=print.count?'4×6 英寸可排 '+print.count+' 张，带裁切线。请按原尺寸冲印。':'当前尺寸超过 4×6 英寸，请调整宽高。';
    const scale=800/Math.max(s.w,s.h);
    box.width=Math.max(1,Math.round(s.w*scale));box.height=Math.max(1,Math.round(s.h*scale));
    draw();
  }
  function paint(c,w,h){
    c.fillStyle='#fff';c.fillRect(0,0,w,h);if(!image)return;
    const scale=Math.max(w/image.width,h/image.height)*zoom, iw=image.width*scale,ih=image.height*scale;
    const mx=Math.max(0,(iw/w-1)/2),my=Math.max(0,(ih/h-1)/2);
    dx=clamp(dx,-mx,mx);dy=clamp(dy,-my,my);
    c.imageSmoothingQuality='high';
    c.drawImage(image,(w-iw)/2+w*dx,(h-ih)/2+h*dy,iw,ih);
  }
  function draw(){
    if(!config)return;
    clearResult();
    const {width:w,height:h}=box,s=config;
    paint(ctx,w,h);
    if(!image){
      ctx.fillStyle='#e6efff';ctx.fillRect(0,0,w,h);
      const middle=(s.top+s.chin)*h/2,r=(s.chin-s.top)*h/2;
      ctx.fillStyle='#a3bce9';ctx.beginPath();ctx.ellipse(w/2,middle,.735*r,r,0,0,Math.PI*2);ctx.fill();
      ctx.beginPath();ctx.ellipse(w/2,h*1.075,r*1.66,h*.29,0,0,Math.PI*2);ctx.fill();
    }
    id('zoomLabel').textContent=Math.round(zoom*100)+'%';
    if(id('guide').getAttribute('aria-pressed')==='false')return;
    function guide(x0,y0,x1,y1,col){
      ctx.save();ctx.beginPath();ctx.moveTo(x0*w,y0*h);ctx.lineTo(x1*w,y1*h);
      ctx.lineWidth=5;ctx.strokeStyle='#ffffffae';ctx.stroke();ctx.setLineDash([14,9]);
      ctx.lineWidth=3;ctx.strokeStyle=col;ctx.stroke();ctx.restore();
    }
    for(const y of [s.top,s.chin])guide(0,y,1,y,'#2352be');
    guide(.5,0,.5,1,'#047965');
    if(s.key==='cn'){
      const pad=(1-33/48*s.h/s.w)/2;
      for(const x of [pad,1-pad])guide(x,0,x,1,'#ac7e3f');
    }
  }
  function reset(){dx=dy=0;zoom=1;id('zoom').value=100;refresh()}
  id('spec').onchange=reset;
  for(const k of ['cw','ch','cap'])id(k).oninput=reset;
  id('zoom').oninput=()=>{zoom=id('zoom').valueAsNumber/100;draw()};
  id('reset').onclick=reset;
  id('guide').onclick=()=>{const b=id('guide');b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));draw()};
  box.onpointerdown=e=>{
    if(!image||busy||!config||drag)return;
    const r=box.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:r.width,h:r.height,dx,dy};box.setPointerCapture(e.pointerId);
  };
  box.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id||busy)return;
    dx=drag.dx+(e.clientX-drag.x)/drag.w;dy=drag.dy+(e.clientY-drag.y)/drag.h;draw();
  };
  box.onlostpointercapture=()=>{drag=null};
  box.onkeydown=e=>{
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!step||!image||busy)return;
    e.preventDefault();dx+=step[0]*.01;dy+=step[1]*.01;draw();
  };
  const readError='无法读取图片。请另存为 JPG 后重试。';
  async function decode(f){
    if(!/^(image\/(jpeg|png|webp|heic|heif))?$/i.test(f.type)||(!f.type&&!/\.(png|jpe?g|webp|hei[cf])$/i.test(f.name)))throw Error(readError);
    try{return await createImageBitmap(f,{imageOrientation:'from-image'})}
    catch(e){if(e instanceof TypeError)return createImageBitmap(f);throw e}
  }
  id('pick').onclick=()=>id('file').click();
  function clear(){
    ticket++;image?.close();image=null;id('file').value='';tell(id('read'),'');drag=null;reset();
  }
  id('clear').onclick=clear;
  id('file').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    clear();const current=ticket;
    try{
      const decoded=await decode(file);
      if(current!==ticket){decoded.close();return}
      image=decoded;reset();
      tell(id('read'),file.name+' · '+image.width+' × '+image.height+' px，可拖动照片调整位置。');
    }catch{if(current===ticket)tell(id('read'),readError,true)}
  };

  const jpg=(c,q)=>new Promise((resolve,reject)=>c.toBlob(blob=>blob&&blob.type==='image/jpeg'?resolve(blob):reject(Error('JPG 编码失败，请减小尺寸。')),'image/jpeg',q));
  function canvas(w,h){const c=node('canvas');c.width=w;c.height=h;return c}
  async function bestJpg(c,max){
    if(!max)return jpg(c,.96);
    let lo=.12,hi=1;
    let best=await jpg(c,hi);if(best.size<=max)return best;
    best=null;
    for(let i=0;i<7;i++){
      const q=(lo+hi)/2,b=await jpg(c,q);
      if(b.size<=max){best=b;lo=q}else hi=q;
    }
    return best;
  }
  async function printDensity(blob){
    // Write just the JFIF print density, never copy camera metadata.
    const bytes=new Uint8Array(await blob.arrayBuffer());
    if(bytes[2]===255&&bytes[3]===224&&String.fromCharCode(...bytes.slice(6,10))==='JFIF'){
      bytes.set([1,1,44,1,44],13);
      return new Blob([bytes],{type:'image/jpeg'});
    }
    return new Blob([bytes.slice(0,2),Uint8Array.of(255,224,0,16,74,70,73,70,0,1,1,1,1,44,1,44,0,0),bytes.slice(2)],{type:'image/jpeg'});
  }
  function sheetOf(single,s){
    const c=canvas(1200,1800),g=c.getContext('2d'),{rows}=arrange(s);
    const sw=Math.min(s.w,s.h*s.pw/s.ph),sh=Math.min(s.h,s.w*s.ph/s.pw);
    g.fillStyle='#fff';g.fillRect(0,0,1200,1800);
    let y=Math.floor((1800-rows.reduce((n,r)=>n+(r?s.pw:s.ph),0))/2);
    for(const turn of rows){
      const w=turn?s.ph:s.pw,h=turn?s.pw:s.ph,n=Math.floor(1200/w);
      const gap=Math.floor((1200-n*w)/2);
      for(let i=0;i<n;i++){
        const x=gap+i*w;
        g.save();g.translate(x+w/2,y+h/2);if(turn)g.rotate(Math.PI/2);
        g.drawImage(single,(s.w-sw)/2,(s.h-sh)/2,sw,sh,-s.pw/2,-s.ph/2,s.pw,s.ph);
        g.restore();
        g.strokeStyle='#90959a';g.lineWidth=1;g.setLineDash([6,5]);g.strokeRect(x-.5,y-.5,w+1,h+1);
      }
      y+=h;
    }
    return c;
  }
  async function exportFile(sheet){
    if(busy||!image||!config)return;
    clearResult();busy=true;
    const controls=id('portrait').querySelectorAll('button, input, select');
    controls.forEach(b=>b.disabled=true);
    const s=config;
    tell(status,'正在生成 JPG…');
    try{
      const c=canvas(s.w,s.h);paint(c.getContext('2d'),s.w,s.h);
      const out=sheet?sheetOf(c,s):c;
      let blob=await bestJpg(out,sheet?0:s.hi);
      if(!blob)throw Error('当前尺寸无法压到所需大小，请换图或放宽自定义上限。');
      blob=await printDensity(blob);
      if(!sheet&&(blob.size<s.lo||(s.hi&&blob.size>s.hi)))throw Error('编码后为 '+kb(blob.size)+'，不符合文件容量或压缩比要求。请使用细节更丰富的原图，或单独生成冲印照。');
      const proof=id('proof'),factor=Math.min(1,440/Math.max(out.width,out.height));
      proof.width=Math.max(1,Math.round(out.width*factor));proof.height=Math.max(1,Math.round(out.height*factor));
      proof.getContext('2d').drawImage(out,0,0,proof.width,proof.height);
      link.download=sheet?'冲印排版-4x6.jpg':'证件照-'+s.w+'x'+s.h+'.jpg';
      link.href=URL.createObjectURL(blob);id('ready').hidden=false;
      tell(status,out.width+' × '+out.height+' px · '+kb(blob.size)+(sheet?' · '+arrange(s).count+' 张':''));
      if(!id('portrait').hidden)link.focus({preventScroll:false});
    }catch(e){tell(status,e.message,true)}
    finally{busy=false;controls.forEach(b=>b.disabled=false);id('sheet').disabled=!arrange(s).count;}
  }
  id('single').onclick=()=>exportFile(false);
  id('sheet').onclick=()=>exportFile(true);
  reset();

  // Batch compression decodes one file at a time and releases its full-size bitmap.
  const batch=[],list=id('list'),summary=id('batchStatus'),target=id('target');
  function emptyBatch(){
    for(const a of list.querySelectorAll('a'))URL.revokeObjectURL(a.href);
    list.replaceChildren();tell(summary,'');
    for(const file of batch){
      const row=node('div',null,'batch-row'),text=node('div');
      text.append(node('strong',file.name),node('p',kb(file.size),'fine'));
      row.append(text);list.append(row);
    }
  }
  id('mode').onchange=()=>{
    const b=id('mode').value==='bytes';
    target.value=b?500:1600;target.min=b?2:1;target.max=b?20000:8000;
    id('unit').textContent=b?'小于（KB）':'最大宽度（px）';
    id('explain').textContent=b?'先调整 JPG 质量，必要时再缩小尺寸。1 KB 按 1000 字节计算。':'保持原比例，小图不会被放大。';emptyBatch();
  };
  target.oninput=emptyBatch;
  id('many').onchange=e=>{batch.push(...e.target.files);e.target.value='';emptyBatch()};
  id('add').onclick=()=>id('many').click();
  id('removeAll').onclick=()=>{batch.length=0;emptyBatch()};
  async function compress(file,row,widthMode,limit){
    const src=await decode(file);
    try{
      let scale=Math.min(1,8000/Math.max(src.width,src.height),Math.sqrt(15000000/(src.width*src.height)));
      if(widthMode)scale=Math.min(scale,limit/src.width);
      while(true){
        const w=Math.max(1,Math.round(src.width*scale)),h=Math.max(1,Math.round(src.height*scale));
        const c=canvas(w,h),g=c.getContext('2d');
        g.fillStyle='white';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';g.drawImage(src,0,0,w,h);
        let blob=await jpg(c,.9);
        const cap=limit*1000-1;
        if(!widthMode && blob.size>cap){
          let low=.46, high=.90;
          const compact=await jpg(c,low);
          if(compact.size>cap){
            c.width=1;
            if(w===1&&h===1)throw Error('limit');
            scale*=clamp(Math.sqrt(cap/compact.size)*.89,.12,.78);
            continue;
          }
          blob=compact;
          for(let i=0;i<4;i++){
            const mid=(low+high)/2, trial=await jpg(c,mid);
            if(trial.size<=cap){blob=trial;low=mid}else high=mid;
          }
        }
        {
          const a=node('a','下载 JPG','button alt');
          a.href=URL.createObjectURL(blob);a.download=file.name.replace(/\.[^.]+$/,'')+'-压缩.jpg';
          row.firstChild.append(node('p',w+' × '+h+' px · '+kb(blob.size)+'（'+blob.size+' 字节）','status'));
          const f=Math.min(1,140/Math.max(w,h)),thumb=canvas(Math.max(1,Math.round(w*f)),Math.max(1,Math.round(h*f)));
          thumb.getContext('2d').drawImage(c,0,0,thumb.width,thumb.height);
          row.prepend(thumb);row.append(a);c.width=1;break;
        }
      }
    }finally{src.close()}
  }
  id('run').onclick=async()=>{
    if(!valid(target)||!batch.length)return tell(summary,'请添加图片并输入有效的目标整数。',true);
    emptyBatch();
    const controls=id('batch').querySelectorAll('button,input,select');
    controls.forEach(b=>b.disabled=true);
    let good=0;
    try{
      for(const [i,f] of batch.entries()){
        const row=list.children[i];tell(summary,'正在处理 '+(i+1)+' / '+batch.length);
        try{await compress(f,row,id('mode').value==='width',+target.value);good++}
        catch{row.append(node('p',readError,'error'))}
      }
      tell(summary,'已完成 '+good+' 张，跳过 '+(batch.length-good)+' 张。');
    }finally{controls.forEach(b=>b.disabled=false)}
  };
})();
