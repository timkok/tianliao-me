// Localize controls independently from the original, long-form Chinese travel notes.
(()=>{
 const words={
  '卡片视图':'Card view','列表视图':'List view','主要导航':'Route navigation','南行手记首页':'Roadbook home',
  '南行手记 / 冬季特辑':'Winter roadbook','九条路线，怎样选':'Comparing nine routes','综合九天':'Nine days','逐日对照':'By day','小镇与美食':'Towns and food','方案出处':'Sources',
  '先到萨凡纳，再沿老港北返':'Start in Savannah, head north through historic ports','看每天安排':'View itinerary','两条路线并排看':'Compare routes','九天怎么选':'Nine-day options','查看九案的取舍':'Compare trade-offs','沿途值得停的地方':'Stops along the way','查看原稿与核对记录':'Source notes','最后一晚，留在海边还是往北开？':'Last night on the coast or farther north?',
  '导出综合版':'Export guide','路段地图':'Driving map','地点导航':'Directions','打开原版八天':'View eight days','看看其他八份主案':'Eight alternatives','返回原版行程':'Original itinerary',
  '全部行程':'All days','回到总览':'Overview','天气':'Weather','主要路段导航':'Driving directions','切换轻松版':'Slower pace','恢复完整版':'Full day','当天安排':'Daily plan','导航':'Directions','查看官网':'Official site','菜单与营业':'Menu and hours','可选':'Optional','一路聊聊':'Conversation starter','少走一点路':'Less walking','门票':'Tickets','河畔停车':'Riverside parking','今晚住这里':'Overnight stop','酒店官网':'Hotel website','查积分房':'Check award rooms','沿线超充':'Charging stops','Tesla 站点':'Tesla station','查看充电地图':'Charging map','出发前看路况':'Traffic updates','明天':'Next','前一天':'Previous day',
  '先挑想吃的，换店后会同步到当天的路书。标注的是用餐计划，订位要另行确认。':'Changing a restaurant updates that day’s plan. Reservations are separate.',
  '全部日期':'All days','搜索餐馆、地名或菜品':'Find a restaurant, city or dish','搜索城市、菜名或餐厅':'City, dish or restaurant','行程内':'Selected','随心吃':'Other options','有刷卡提示':'Card tips','已选入行程':'Selected','查看当天安排':'View day','备选':'Alternative','早餐':'Breakfast','午餐':'Lunch','晚餐':'Dinner','早午餐':'Brunch','冬季晚餐':'Winter dinner','查订位':'Reservations','步行导航':'Walking directions','没有符合条件的餐馆':'No restaurants match','清除筛选':'Clear filters',
  '住宿与补给':'Stays and charging','房型按实际入住人数选择。查尔斯顿和萨凡纳各住两晚，充电站仅供参考。':'Choose a room for your group. This example includes two nights each in Charleston and Savannah. Charging stops are suggestions.',
  '按入住顺序':'In order of stay','停车费':'Parking','备选凯悦':'Hyatt alternative','单查第二晚':'Check second night','凯悦积分试算':'Sample points calculation','萨凡纳第二晚用免房券':'Use an award for the second night in Savannah','查尔斯顿改用凯悦积分':'Use Hyatt points in Charleston','沿途超充备选':'Charging alternatives','特斯拉地图':'Tesla map','冬季驾驶':'Winter driving','刷卡前核对':'Check terms before paying','卡片条款':'Card terms','指定名单':'Participating locations','添加优惠':'Add offer','新季度':'New quarter',
  '逐条勾选，进度保存在此浏览器。出发前可导出一份随身版。':'Check off each task in this browser. Save an offline copy before you go.',
  '准备进度':'Progress','先看住宿':'Accommodation','再看需要预约的项目':'Reservations','出发前两三天':'Two or three days ahead','北返之前':'Before heading north','重置勾选':'Reset checklist','沿途天气':'Weather by day','全家门票估算':'Sample ticket costs','零碎额度顺路用':'Optional credits',
  '行程收藏':'Saved stops','收好感兴趣的日期和餐馆，方便途中再看。':'Save days and restaurants to revisit here.','想去的地方':'Saved days','想吃的餐馆':'Saved restaurants','还没有收藏':'No saved stops yet','点击日期卡片或餐厅右上角的书签，存到这里。':'Use the bookmark on a day or restaurant to save it here.','逛逛沿途美食':'Browse restaurants','另一个行程版本还有收藏，切换天数后可见。':'Switch the trip length to see your other saved items.',
  '离线网页版':'Offline guide','日历文件':'Calendar file','打印或存为 PDF':'Print or save PDF','保存完整路书与插画。导航、天气和预订仍需要联网。':'Save the illustrated guide. Directions, weather and bookings still require internet access.','按天导出时间表，可导入苹果或 Google 日历。':'Export each day for Apple Calendar or Google Calendar.','每天一页，带时间、餐厅地址、酒店和超充备选。':'Print the daily schedule, restaurants, hotels and charging stops.',
  '离线网页':'Offline copy','综合版日历':'Combined calendar','打印综合路书':'Print combined guide','九案逐日数据':'Daily comparison CSV','使用说明与来源':'Guide and sources','本机记录':'On this device','清除本机记录':'Clear local settings','要清除这份路书里的全部选择、收藏和行前勾选吗？':'Clear all selections, bookmarks and checklist items for this guide?','确定清除':'Clear now','取消':'Cancel','已收藏':'Saved','已取消收藏':'Removed','本机记录已清除':'Local settings cleared',
  '长篇旅行笔记保留中文原文。':'Detailed travel notes are in Chinese.',
  '下载和打印件含中文原文及你选的日期和路线，仅供自用。':'Files and printouts include the Chinese notes and your chosen dates and route. Keep them private.'
 };
 window.tlToolText=(k,lang)=>{
  if(lang!=='en')return;
  if(Object.hasOwn(words,k))return words[k];
  const cities={'里士满':'Richmond','威尔逊':'Wilson','查尔斯顿':'Charleston','博福特':'Beaufort','萨凡纳':'Savannah','达勒姆':'Durham','杜克大学':'Duke University','弗雷德里克斯堡':'Fredericksburg','威尔明顿':'Wilmington','回到新泽西':'New Jersey','弗州出发':'Virginia'};
  const card=k.match(/^第\s*(\d+)\s*天，([^，]+)，/);
  if(card&&cities[card[2]])return 'Day '+card[1]+' in '+cities[card[2]]+' — open daily plan';
  const day=k.match(/^第(\d+)天\s+(.+)$/);
  if(day&&cities[day[2]])return 'Day '+day[1]+' · '+cities[day[2]];
  const match=k.match(/^(收藏|取消收藏)(.+)$/);
  if(match)return (match[1]==='收藏'?'Save ':'Unsave ')+(cities[match[2]]||match[2]);
  if(/^换到这顿/.test(k))return 'Choose for '+(words[k.slice(4)]||'this meal').toLowerCase();
  return k.match(/^\d+ 家酒店 · \d+ 晚$/)?k.replace('家酒店','hotels').replace('晚','nights'):
    k.match(/^\d+ 桩 · 最高 \d+ kW$/)?k.replace('桩','stalls').replace('最高','up to'):
    k.match(/^([A-Z]{2}) 路况$/)?k.slice(0,2)+' traffic':
    k.match(/^\d+ 天 \d+ 晚，按你现在选的餐厅和游览节奏生成。$/)?k.split(' ')[0]+' days with your restaurant and pace selections.':undefined;
 };
})();
