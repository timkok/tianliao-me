// Export only published catalog fields, never an address book, queries or private entries.
const downloadLocal=(name,mime,text)=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
 a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
};
function exportRows(){return view==='compare'?[...comparison].map(i=>camps.find(x=>x.id===i)):current}
const useEnglish=()=>document.documentElement.lang==='en';
const exportLabel=s=>useEnglish()?(window.tlToolText?.(s,'en')??s):s;
function exportSource([key,,archive]){
 if(!archive)return links[key];
 return (useEnglish()?'PDF unavailable. Publisher website ':'原 PDF 失效。发布机构网站 ')+links[key]
}
function csvData(rows){
 const cell=v=>{let s=String(v??'');if(/^\s*[+\-=@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const header=useEnglish()?['Activity','City','Dates as listed','Registration status','Ages as listed','Last checked','Sources','Link']:['项目','城市','日期原文','报名状态','适合年龄','资料核对','活动出处','本页'];
 return '\ufeff'+[header,...rows.map(x=>[exportLabel(x.name),exportLabel(x.city),exportLabel(x.time),statusOf(x).split(' · ').map(exportLabel).join(' · '),x.age,'2026-12-13',x.sources.map(exportSource).filter(Boolean).join(' '),location.origin+'/summer/#'+x.id])].map(r=>r.map(cell).join(',')).join('\r\n')
}
function calendarFile(rows){
 const stamp=new Date().toISOString().replaceAll('-','').replaceAll(':','').slice(0,15)+'Z';
 const safe=s=>String(s).replaceAll('\\','\\\\').replaceAll(';','\\;').replaceAll(',','\\,').replace(/\r?\n/g,'\\n');
 function fold(line){let result='',len=0;for(const char of line){let n=new TextEncoder().encode(char).length;if(len+n>73){result+='\r\n ';len=1}result+=char;len+=n}return result}
 let result=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tian Liao//Summer//'+(useEnglish()?'EN':'ZH'),'CALSCALE:GREGORIAN'];
 for(const x of rows){
  if(reference(x))continue;
  for(const [start,end] of eventDates[x.id]||[]){
   result.push('BEGIN:VEVENT','UID:'+x.id+'-'+start+'@tianliao.me','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end,'TRANSP:TRANSPARENT','SUMMARY:'+safe(exportLabel(x.name)+(x.id==='rangers'?(useEnglish()?' (start day only)':'（仅开营日）'):'')),'DESCRIPTION:'+safe((useEnglish()?'Check registration and places with the organizer. ':'日期参考，报名和名额请向主办方核实。')+exportLabel(x.time)),'URL:'+location.origin+'/summer/#'+x.id,'END:VEVENT');
  }
 }
 return result.includes('BEGIN:VEVENT')?[...result,'END:VCALENDAR',''].map(fold).join('\r\n'):''
}
function action(label,handler){
 const b=document.createElement('button');b.textContent=label;b.onclick=handler;options.querySelector('.act-do').append(b);return b
}
action('导出清单 CSV',()=>{const rows=exportRows();if(!rows.length)return notify('当前没有可导出的活动');downloadLocal('summer-2027.csv','text/csv',csvData(rows))});
action('导出日历 ICS',()=>{const content=calendarFile(exportRows());if(!content)return notify('当前没有已确认的 2027 日程');downloadLocal('summer-2027.ics','text/calendar',content)});
$('act-tip').textContent='收藏只保存在这台设备上。导出当前列表或已选对比。日历只包括已公布日期，周营仅记开营日。打印时可选择另存为 PDF。';

