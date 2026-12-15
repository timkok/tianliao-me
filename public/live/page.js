'use strict';
(() => {
  const {id,node,tell}=Kit;
  const ny='America/New_York';
  const H=3600000;
  const data={};
  const clock=(t,timeZone,year=false)=>new Intl.DateTimeFormat('zh-CN',{
    timeZone,...(year?{year:'numeric'}:{}),month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).format(t).replaceAll('/','-');
  function tick(){
    const now=Date.now();
    for(const [kind,feed] of Object.entries(data)){
      const t=Date.parse(feed.updatedAt);
      id(kind+'Stamp').textContent='更新于 '+clock(t,ny,true)+'（纽约时间）';
      id(kind+'Old').hidden=now-t<=(kind==='rates'?48:3)*H;
    }
    for(const el of id('weatherBody').querySelectorAll('time')){
      el.dateTime=new Date(now).toISOString();
      el.textContent='当地 '+clock(now,el.dataset.zone);
    }
  }
  // Only the unit setting is persisted. No amounts or calculated values are saved.
  const pref='tianliao.live.temperature';
  let unit='C';
  try{if(localStorage.getItem(pref)==='F')unit='F'}catch{}
  const deg=(c,full=false)=>Math.round(unit==='F'?c*1.8+32:c)+'°'+(full?unit:'');
  const descriptions={0:'晴',1:'晴间多云',2:'多云',3:'阴',45:'雾',48:'冻雾',
    51:'毛毛雨',53:'细雨',55:'浓细雨',56:'冻毛雨',57:'冻毛雨',
    61:'小雨',63:'中雨',65:'大雨',66:'冻雨',67:'冻雨',
    71:'小雪',73:'中雪',75:'大雪',77:'雪粒',80:'阵雨',81:'阵雨',82:'强阵雨',
    85:'阵雪',86:'强阵雪',95:'雷雨',96:'雷雨冰雹',99:'雷雨冰雹'};
  function icon(code,day=true){
    const name=code===0?(day?'sun':'moon'):code<3?(day?'partly':'partly-night'):
      code===3?'cloud':code<=48?'fog':code<=67?'rain':code<80?'snow':
      code<=82?'showers':code<90?'snow':'thunder';
    const img=node('img');
    img.src='/live/icons/'+name+'.svg'; img.alt=descriptions[code]||'天气状况';
    return img;
  }
  function line(cls,...items){
    const el=node('div',null,cls);
    el.append(...items.map(item=>node('span',item)));
    return el;
  }
  const short=d=>d.slice(5).replace('-','/');
  function city(c){
    const w=c.current,t=c.today;
    const box=node('article',null,'city'), sky=node('div',null,'sky'+(w.isDay?'':' night'));
    const place=node('div',null,'place'), local=node('time');
    local.dataset.zone=c.timezone;
    place.append(node('h3',c.name),local);
    const now=node('div',null,'now'), temp=node('div',null,'degrees');
    temp.append(node('strong',deg(w.temperature,true)),node('span',descriptions[w.weatherCode]));
    now.append(temp,icon(w.weatherCode,w.isDay));
    const today=new Intl.DateTimeFormat('sv-SE',{timeZone:c.timezone}).format(new Date());
    sky.append(place,now,line('details-line today',(today===t.date?'今天':short(t.date))+'  '+deg(t.high)+' / '+deg(t.low),'降水概率 '+t.precipitationProbability+'%'),
      line('details-line','体感 '+deg(w.apparentTemperature),'湿度 '+w.humidity+'%','风速 '+w.windSpeed+' km/h'));
    const forecast=node('div',null,'forecast'), stamp=node('div',null,'stamp');
    stamp.append(node('strong','未来 7 天'),node('small','数据时间 '+clock(Date.parse(c.dataTime),c.timezone)));
    forecast.append(stamp,line('forecast-head','日期','天气','降水','高 / 低'));
    for(const d of c.forecast){
      const weekday='日一二三四五六'[new Date(d.date).getUTCDay()];
      const row=node('div',null,'forecast-row'), cond=node('span',null,'condition');
      cond.append(icon(d.weatherCode),node('span',descriptions[d.weatherCode]));
      const range=node('b',deg(d.high)); range.append(node('em',deg(d.low)));
      row.append(node('span',short(d.date)+' 周'+weekday),cond,node('span',d.precipitationProbability+'%','rain'),range);
      forecast.append(row);
    }
    box.append(sky,forecast);
    return box;
  }
  function renderWeather(){
    id('celsius').setAttribute('aria-pressed',String(unit==='C'));
    id('fahrenheit').setAttribute('aria-pressed',String(unit==='F'));
    if(data.weather){
      id('weatherBody').replaceChildren(...data.weather.cities.map(city));
      id('feedCities').textContent=data.weather.cities.map(c=>c.name).join(' · ');
    }
    tick();
  }
  function preference(next,clear=false){
    unit=next;
    try{
      if(clear)localStorage.removeItem(pref);else localStorage.setItem(pref,unit);
      tell(id('prefHint'),clear?'已清除偏好，恢复为摄氏度。':'每小时检查天气。温度偏好只保存在这台设备上。');
    }catch{tell(id('prefHint'),'当前浏览器未允许保存或清除偏好，本页仍可切换温度单位。')}
    renderWeather();
  }
  id('celsius').onclick=()=>preference('C');
  id('fahrenheit').onclick=()=>preference('F');
  id('forget').onclick=()=>preference('C',true);

  const names={USD:'美元',CNY:'人民币',HKD:'港币',EUR:'欧元'};
  const label=code=>names[code]||code;
  const fmt=v=>new Intl.NumberFormat('en-US',{useGrouping:false,
    minimumFractionDigits:4,maximumFractionDigits:Math.max(4,Math.min(10,4-Math.floor(Math.log10(v))))}).format(v);
  let quote,fromBase=true;
  function convert(){
    const a=id(fromBase?'fromAmount':'toAmount'), b=id(fromBase?'toAmount':'fromAmount');
    const raw=a.value.trim().replaceAll('，',',').replaceAll('。','.');
    const valid=/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)$/.test(raw);
    const amount=Number(raw.replaceAll(',',''));
    b.value='';
    if(raw&&(!valid||!Number.isFinite(amount)||amount>1e12)){
      tell(id('amountHint'),'请输入 0 到 1 万亿之间的金额。',true);
      return;
    }
    if(raw){
      const r=data.rates.rates[quote];
      b.value=(fromBase?amount*r:amount/r).toFixed(2);
    }
    tell(id('amountHint'),'两边都可以输入金额，结果四舍五入到分。');
  }
  for(const side of ['from','to'])id(side+'Amount').oninput=()=>{fromBase=side==='from';convert()};
  const svg=(tag,attrs,text)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    if(text!=null)el.textContent=text;
    return el;
  };
  const plot=id('plot'), cursor=id('cursor');
  function draw(){
    if(!data.rates||id('ratesBody').hidden)return;
    const points=data.rates.history, a=points.map(p=>p.rates[quote]), n=a.length-1;
    const min=Math.min(...a),max=Math.max(...a), k=Number(cursor.value);
    const width=Math.max(210,Math.round(plot.getBoundingClientRect().width)), left=9,right=width-9;
    const x=i=>left+(right-left)*i/n, y=i=>max===min?63:114-101*(a[i]-min)/(max-min);
    plot.setAttribute('viewBox','0 0 '+width+' 151');
    plot.setAttribute('aria-label',label(data.rates.base)+'兑'+label(quote)+'近 90 天，最高 '+fmt(max)+'，最低 '+fmt(min)+'，当前 '+fmt(a[n]));
    const grad=svg('linearGradient',{id:'shade',x1:0,y1:0,x2:0,y2:1});
    grad.append(svg('stop',{offset:'0%','stop-color':'#d0deff'}),svg('stop',{offset:'100%','stop-color':'#f9fbff'}));
    const defs=svg('defs',{});defs.append(grad);plot.replaceChildren(defs);
    for(const h of [13,63,114])plot.append(svg('line',{class:'guide',x1:left,x2:right,y1:h,y2:h}));
    const d='M'+a.map((_,i)=>x(i).toFixed(1)+' '+y(i).toFixed(1)).join(' L');
    plot.append(svg('path',{d:d+' L'+right+' 121 L'+left+' 121 Z',fill:'url(#shade)'}),svg('path',{d,class:'line'}));
    for(const [i,anchor] of [[0,'start'],[30,'middle'],[60,'middle'],[n,'end']]){
      plot.append(svg('text',{x:x(i),y:143,'text-anchor':anchor},short(points[i].date)));
    }
    const legend=id('values');legend.replaceChildren();
    for(const [type,name,i,color] of [['high','最高',a.indexOf(max),'#bd5732'],['low','最低',a.indexOf(min),'#0c826e'],['last','当前',n,'#294bc3']]){
      const dot=svg('circle',{cx:x(i),cy:y(i),r:5,fill:color,stroke:'#fff','stroke-width':1.8});
      dot.append(svg('title',{},name+' '+points[i].date+' · '+fmt(a[i])));
      plot.append(dot);
      const item=node('span',name,type);item.append(node('b',fmt(a[i])));legend.append(item);
    }
    plot.append(svg('line',{class:'mark',x1:x(k),x2:x(k),y1:6,y2:122}),
      svg('circle',{cx:x(k),cy:y(k),r:7,fill:'none',stroke:'#294bc3','stroke-width':1.5}));
    const p=points[k];
    id('picked').textContent=short(p.date)+'  '+fmt(a[k])+(p.asOf===p.date?'':' · 沿用 '+short(p.asOf)+' 报价');
    cursor.setAttribute('aria-valuetext',p.date+' '+fmt(a[k])+'，报价日 '+p.asOf);
  }
  const inspect=e=>{
    const rect=plot.getBoundingClientRect();
    cursor.value=String(Math.round((e.clientX-rect.left-9)/(rect.width-18)*Number(cursor.max)));
    draw();
  };
  plot.onpointerdown=inspect;
  plot.onpointermove=e=>{if(e.buttons===1)inspect(e)};
  cursor.oninput=draw;
  window.addEventListener('resize',draw);
  function select(code){
    quote=code;
    const {rates,base,date}=data.rates, r=rates[quote];
    for(const button of id('pair').children)button.setAttribute('aria-pressed',String(button.dataset.code===quote));
    id('start').textContent='1 '+label(base)+' =';
    id('spot').textContent=fmt(r);
    id('end').textContent=label(quote);
    id('cnySource').hidden=base!=='USD'||quote!=='CNY';
    id('inverse').textContent='1 '+label(quote)+' = '+fmt(1/r)+' '+label(base);
    id('fromLabel').textContent=label(base)+' '+base;
    id('toLabel').textContent=label(quote)+' '+quote;
    id('quoteDay').textContent='报价日 '+date;
    convert(); draw();
  }
  function renderRates(){
    const {quotes}=data.rates;
    id('pair').replaceChildren(...quotes.map(code=>{
      const button=node('button',label(code));button.dataset.code=code;
      button.onclick=()=>{fromBase=true;select(code)};
      return button;
    }));
    select(quotes.includes(quote)?quote:quotes[0]);
  }
  const dateOk=d=>typeof d==='string'&&Number.isFinite(Date.parse(d));
  const isDay=d=>d&&dateOk(d.date)&&[d.high,d.low,d.precipitationProbability].every(Number.isFinite)&&descriptions[d.weatherCode];
  function valid(kind,f){
    if(!f||!dateOk(f.updatedAt))return false;
    if(kind==='rates'){
      const ok=r=>r&&f.quotes.every(c=>Number.isFinite(r[c])&&r[c]>0);
      return f.base&&Array.isArray(f.quotes)&&f.quotes.length&&ok(f.rates)&&dateOk(f.date)&&
        Array.isArray(f.history)&&f.history.length===90&&f.history.every(p=>dateOk(p.date)&&dateOk(p.asOf)&&ok(p.rates));
    }
    return Array.isArray(f.cities)&&f.cities.length&&f.cities.every(c=>c.name&&c.timezone&&dateOk(c.dataTime)&&isDay(c.today)&&
      [c.current.temperature,c.current.apparentTemperature,c.current.windSpeed,c.current.humidity].every(Number.isFinite)&&
      descriptions[c.current.weatherCode]&&Array.isArray(c.forecast)&&c.forecast.length===7&&c.forecast.every(isDay)&&clock(Date.now(),c.timezone));
  }
  const busy=new Map(), refresh=id('syncNow'), status=id('syncResult');
  const upstreamFailed=new Set();
  const period=300000;
  let checkedAt=0, timer;
  function report(){
    const active=busy.size>0;
    refresh.disabled=active;
    refresh.querySelector('span').textContent=active?'读取中…':'刷新数据';
    if(active){status.textContent='正在读取最新数据…';return}
    checkedAt=Date.now();
    if(upstreamFailed.size){
      status.textContent='部分数据未能同步。请查看下方提示。';
    }else{
      const hhmm=new Intl.DateTimeFormat('zh-CN',{timeZone:ny,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(checkedAt);
      status.textContent='上次检查 '+hhmm+'（纽约） · 每 5 分钟自动检查';
    }
    schedule();
  }
  function displayIssue(kind,hadValue){
    const state=id(kind+'State'), name=kind==='rates'?'汇率':'天气';
    upstreamFailed.add(kind);
    tell(state,hadValue?name+'暂时未能同步，已保留上次有效数据。':name+'数据暂时无法读取，请稍后再试。',true);
    const retry=node('button','重新读取'+name);
    retry.type='button';retry.onclick=()=>load(kind,true);
    state.append(retry);state.hidden=false;
    id(kind+'Body').hidden=!hadValue;
  }
  function schedule(){
    clearTimeout(timer);
    if(!document.hidden)timer=setTimeout(()=>sync(false),Math.max(0,period-(Date.now()-checkedAt)));
  }
  async function load(kind,force=false){
    if(busy.has(kind))return;
    const state=id(kind+'State'),body=id(kind+'Body'),name=kind==='rates'?'汇率':'天气';
    const previous=data[kind], controller=new AbortController();
    busy.set(kind,controller);report();
    if(!previous){tell(state,'正在读取本站'+name+'…');state.hidden=false}
    else state.hidden=true;
    const deadline=setTimeout(()=>controller.abort(),12000);
    try{
      const res=await fetch('/data/'+kind+'.json',{mode:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
        headers:force?{'X-TL-Refresh':'1'}:{},referrerPolicy:'no-referrer',signal:controller.signal});
      if(!res.ok)throw Error();
      const feed=await res.json();
      if(!valid(kind,feed)||previous&&Date.parse(feed.updatedAt)<Date.parse(previous.updatedAt))throw Error();
      const fallback=res.headers.get('X-TL-Data')==='fallback';
      if(!previous||previous.updatedAt!==feed.updatedAt){
        data[kind]=feed;
        body.hidden=false;
        if(kind==='weather')renderWeather();
        else {
          // Preserve the amount being edited, chosen currency, and inspected date across rollovers.
          if(previous&&+cursor.value<89){
            const selected=previous.history[+cursor.value]?.date;
            cursor.value=String(Math.max(0,feed.history.findIndex(d=>d.date===selected)));
          }
          renderRates();
        }
      }
      if(fallback)displayIssue(kind,true);
      else{upstreamFailed.delete(kind);state.hidden=true}
    }catch{
      if(previous)data[kind]=previous;else delete data[kind];
      displayIssue(kind,Boolean(previous));
    }finally{
      clearTimeout(deadline);busy.delete(kind);tick();report();
    }
  }
  function sync(force){
    clearTimeout(timer);
    load('rates',force); load('weather',force);
  }
  function resume(){
    tick();
    if(document.hidden){clearTimeout(timer);return}
    if(busy.size)return;
    if(Date.now()-checkedAt>=period)sync(false);else schedule();
  }
  refresh.addEventListener('click',()=>sync(true));
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',e=>{if(e.persisted)resume()});
  window.addEventListener('online',()=>{if(!document.hidden&&upstreamFailed.size)sync(true)});
  setInterval(tick,15000);
  sync(false);
})();
