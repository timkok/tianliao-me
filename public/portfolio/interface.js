/* The reference lives in this page only. Export just the two validated model rows. */
(() => {
  'use strict';
  if(typeof model!=='function')return;
  const root=document.getElementById('tianv11portfolio');
  const get=key=>root.querySelector('[data-'+key+']');
  const plot=get('chart'), inputs=get('controls'), result=get('volume');
  const labels=[
    ['Fixed cost','固定成本',1000,1,10000],
    ['Unit revenue','每件收入',50,0,200],
    ['Unit variable cost','每件变动成本',30,0,200],
    ['Contribution per unit','每件边际贡献'],
    ['Break-even volume','保本销量'],
    ['Profit at target','达到保本销量时的利润']
  ];
  const fields=labels.slice(0,3),initial=fields.map(row=>row[2]);
  const format=n=>n.toLocaleString('en-US');
  const usd=n=>(n<0?'−$':'$')+format(Math.abs(n));
  const text=(en,zh)=>document.documentElement.lang.startsWith('zh')?zh:en;
  const units=n=>text(format(n)+(n===1?' unit':' units'),format(n)+' 件');
  const noTarget=()=>text('No break-even','无法保本');

  inputs.innerHTML=fields.map(([name,,start,min,max],i)=>{
    const attributes=' min="'+min+'" max="'+max+'" value="'+start+'" step="1" aria-describedby="price-limits-'+i+'"';
    return '<div class="input-row">'+
      '<label for="amount-'+i+'">'+name+'</label>'+
      '<input type="number" inputmode="numeric" required id="amount-'+i+'" data-n'+i+attributes+'>'+
      '<input type="range" aria-label="'+name+' slider" data-s'+i+attributes+'>'+
      '<small id="price-limits-'+i+'">'+usd(min)+' – '+usd(max)+'</small></div>';
  }).join('');
  const numbers=fields.map((_,i)=>get('n'+i)),sliders=fields.map((_,i)=>get('s'+i));

  function scenario(values){
    const [fixed,price,cost]=values;
    const {count,contribution}=model(fixed,price,cost);
    const profit=count===null?null:count*contribution-fixed;
    return {values,count,contribution,profit,metrics:[...values,contribution,count,profit]};
  }
  let reference=scenario(initial),current=null;
  let feedback='';
  function notify(key){
    feedback=key;
    const messages={
      save:text('Reference updated. Change an assumption to compare.','已设为对照。调整假设后即可比较。'),
      restore:text('Reference values restored.','已恢复对照值。'),
      reset:text('Both scenarios have been reset.','两个情景均已重置。'),
      export:text('CSV prepared on this device.','已在本机生成 CSV。'),
      failure:text('Download unavailable. You can still copy the table below.','无法下载，仍可复制下方表格。')
    };
    get('notice').textContent=messages[key]||'';
  }

  function chart(){
    if(!current){
      plot.setAttribute('aria-label',text('Check inputs','请检查输入'));
      plot.replaceChildren();
      return;
    }
    const {values:[fixed,price,cost],count,contribution}=current;
    const maxX=count?Math.ceil(count*1.7/10)*10:100;
    const maxY=Math.max(4,Math.max(price*maxX,cost*maxX+fixed)*1.07);
    const width=Math.max(245,Math.round(plot.clientWidth)||490);
    const x=n=>58+(width-72)*n/maxX,y=n=>199-168*n/maxY;
    const line=(a,b,c,d,color='var(--rule)',stroke=1,dash='')=>
      '<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-width="'+stroke+'" '+dash+'/>';
    const label=(x,y,value,anchor='end')=>
      '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="currentColor" font-size="13">'+value+'</text>';
    const scale=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1});
    let image='';
    for(let i=0;i<=4;i++){
      const tick=Math.round(i*maxY/4);
      image+=line(58,y(tick),width-14,y(tick))+label(52,y(tick)+4,'$'+scale.format(tick));
    }
    const ticks=width<400?2:5;
    for(let i=0;i<=ticks;i++){
      const value=maxX*i/ticks;
      image+=label(x(value),218,format(value),i===ticks?'end':'middle');
    }
    image+=label(width/2,242,text('Units sold','销量'),'middle')+label(5,14,text('USD','美元'),'start');
    image+=line(58,199,width-14,y(price*maxX),'var(--main)',3);
    image+=line(58,y(fixed),width-14,y(fixed+maxX*cost),'var(--amber)',3,'stroke-dasharray="8 4"');
    if(count){
      const exact=fixed/contribution;
      image+=line(x(exact),y(exact*price),x(exact),199,'var(--soft)')+
        '<circle cx="'+x(exact)+'" cy="'+y(exact*price)+'" r="6" fill="currentColor" stroke="var(--paper)" stroke-width="2"/>';
    }
    plot.setAttribute('viewBox','0 0 '+width+' 250');
    plot.setAttribute('aria-label',count?
      text('Break even at '+units(count)+'.','售出 '+units(count)+'时收入覆盖总成本。'):
      text('Revenue never meets cost.','收入无法覆盖总成本。'));
    plot.innerHTML=image;
  }

  function metric(state,i){
    if(!state)return '—';
    const value=state.metrics[i];
    if(i===4)return value===null?noTarget():units(value);
    return value===null?'—':usd(value);
  }
  function comparison(){
    get('table').innerHTML=labels.map((label,i)=>
      '<tr><th scope="row">'+text(...label)+'</th><td>'+metric(reference,i)+'</td><td>'+metric(current,i)+'</td></tr>').join('');
    const unchanged=!!current&&current.values.every((value,i)=>value===reference.values[i]);
    get('save').disabled=!current||unchanged;
    get('restore').disabled=unchanged;
    get('export').disabled=!current;
    if(!current||current.count===null){
      get('delta').textContent='';
      return;
    }
    if(reference.count===null){
      get('delta').textContent=text('The reference has no break-even point.','对照情景无法保本。');
      return;
    }
    const change=current.count-reference.count;
    get('delta').textContent=change===0?
      text('Same volume as the reference.','保本销量与对照相同。'):
      text(units(Math.abs(change))+(change>0?' more':' fewer')+' than the reference.',
        '与对照相比需'+(change>0?'多':'少')+'卖 '+units(Math.abs(change))+'。');
  }

  function update(){
    const invalid=numbers.map((node,i)=>{
      const bad=!node.validity.valid||!Number.isSafeInteger(node.valueAsNumber);
      node.setAttribute('aria-invalid',String(bad));
      if(bad)node.setAttribute('aria-describedby','price-limits-'+i+' model-errors');
      else node.setAttribute('aria-describedby','price-limits-'+i);
      return bad;
    });
    current=invalid.some(Boolean)?null:scenario(numbers.map(n=>n.valueAsNumber));
    get('errors').hidden=!!current;
    get('errors').textContent=current?'':text('Use whole dollars within the ranges shown.','请在标示范围内输入整数美元。');
    result.textContent=current?metric(current,4):text('Check inputs','请检查输入');
    get('answer').textContent='';
    if(current){
      const {values:[fixed],count,contribution,profit}=current;
      get('answer').textContent=count?
        text('Each sale contributes '+usd(contribution)+' toward '+usd(fixed)+' in fixed costs. At '+units(count)+', operating profit is '+usd(profit)+'.',
          '每件贡献 '+usd(contribution)+' 用于覆盖 '+usd(fixed)+' 的固定成本。售出 '+units(count)+'时，营业利润为 '+usd(profit)+'。'):
        contribution===0?
          text('Each sale covers only variable cost. Fixed cost remains unpaid.','每件收入只能覆盖变动成本，无法收回固定成本。'):
          text('Each sale adds '+usd(-contribution)+' to the loss.','每多卖一件，亏损增加 '+usd(-contribution)+'。');
    }
    plot.toggleAttribute('hidden',!current);
    root.querySelector('.result .keys').hidden=!current;
    comparison();
    chart();
    notify(feedback);
  }

  function load(values,key){
    numbers.forEach((n,i)=>{n.value=sliders[i].value=values[i]});
    feedback=key;
    update();
  }
  fields.forEach((_,i)=>{
    numbers[i].addEventListener('input',()=>{
      if(numbers[i].validity.valid)sliders[i].value=numbers[i].value;
      feedback='';
      update();
    });
    sliders[i].addEventListener('input',()=>{
      numbers[i].value=sliders[i].value;
      feedback='';
      update();
    });
  });
  get('reset').addEventListener('click',()=>{reference=scenario(initial);load(initial,'reset')});
  get('save').addEventListener('click',()=>{
    if(!current)return;
    reference=current;
    feedback='save';
    update();
    // Saving disables this button. Return the keyboard to the price control.
    sliders[1].focus();
  });
  get('restore').addEventListener('click',()=>{
    load(reference.values,'restore');
    sliders[1].focus();
  });
  get('export').addEventListener('click',()=>{
    if(!current)return;
    try{
      const record=(name,state)=>[name,...state.metrics.map(v=>v===null?'':v)];
      const rows=[
        [text('Scenario','情景'),...labels.map((label,i)=>text(...label)+(i===4?'':' (USD)'))],
        record(text('Reference','对照'),reference),record(text('Current','当前'),current)
      ];
      // Fields are fixed localized labels or validated integers. An empty quantity
      // means the scenario cannot break even, never a zero-unit target.
      const csv='\ufeff'+rows.map(row=>row.join(',')).join('\r\n')+'\r\n';
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
      const link=document.createElement('a');
      link.href=url;
      link.download='break-even-scenarios.csv';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
      notify('export');
    }catch{notify('failure')}
  });
  document.addEventListener('tl:language',update);
  update();
  root.querySelectorAll('[data-model-live]').forEach(node=>{node.hidden=false});
  get('model-note').hidden=true;
  chart();
  if(typeof ResizeObserver!=='undefined'){
    let width=0,frame;
    new ResizeObserver(([entry])=>{
      const next=Math.round(entry.contentRect.width);
      if(width===next)return;
      width=next;
      // Replacing the SVG changes this box's height. Redraw outside the
      // observer delivery cycle, coalescing rapid viewport changes.
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(chart);
    }).observe(root.querySelector('.result'));
  }
})();
