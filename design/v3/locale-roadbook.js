// Localize controls independently from the original, long-form Chinese travel notes.
(()=>{
 const words={
  "核对晚餐时段和等位时间":"Check dinner hours and wait times",
  "确认午餐时段和室内座位":"Confirm lunch hours and indoor seats",
  "询问首层是否有空位":"Ask about ground-floor seating",
  "核对店名和取消费":"Check the location and cancellation fee",
  "确认营业时间和停车位置":"Verify hours and parking",
  "核对人数和订位时间":"Check party size and time",
  "核对餐厅的年龄要求":"Check the restaurant’s age policy",
  "确认座位类型和当日市价":"Confirm seat type and market prices",
  "核对附加费和停车位置":"Check fees and parking",
  "住宿积分试算（示例）":"Sample hotel points",
  "分":"pts",
  "次晚用示例房券":"Sample award on night two",
  "萨凡纳两晚用积分":"Points for both Savannah nights",
  "查尔斯顿用积分":"Charleston on points",
  "查尔斯顿另付":"Charleston paid separately",
  "萨凡纳次晚用示例房券":"Try a free night in Savannah",
  "查尔斯顿改用积分房":"Use points in Charleston",
  "仅比较假设用量，不代表账户余额、持有房券或已有预订。不会转点或下单。":"These estimates do not indicate any balance, available awards or reservations. Nothing is transferred or booked.",
  "积分和房型仅供试算，尚未预订。切换查尔斯顿的住宿方案，会同步更新日程、导航和导出文件。":"Room types and points are examples. Nothing is booked. Switching hotels in Charleston updates directions, the itinerary and exports.",
  "同一家店可用于不同日期。餐厅和菜品插图为示意，价格与营业时间以当天为准。请单独核实订位和取消条款，选择餐厅不会自动订位。":"A restaurant may appear on several days. Images are illustrative. Check current prices, opening hours and cancellation terms. Selecting a restaurant does not book a table.",
  "预订前核对":"Before booking",
  "以当天条款为准":"Check current terms",
  "两晚总价":"Two-night total",
  "比较同一房型两晚的含税总价，另查早餐、停车和取消期限。":"Compare the same room for two nights including tax. Check breakfast, parking and cancellation deadlines.",
  "餐厅预订":"Restaurant bookings",
  "核对分店、营业时间、押金和取消费。预订入口仅用于查询。":"Check the location, hours, deposit and cancellation fee. Links let you check availability.",
  "行程调整":"Changes of plan",
  "若行程有变，直接联系酒店或餐厅确认。修改路书不会更改预订。":"Contact the hotel or restaurant if plans change. Editing the guide does not change reservations.",
  "备用交通和餐食":"Late arrivals",
  "查好当地交通和附近餐厅的营业时间。若晚到，先确认是否还有车或餐食。":"Check local transport and restaurant hours before arriving late.",
  "停车说明":"Parking details",
  "备选 IHG":"IHG alternative",
  "Whitaker 车库":"Whitaker garage",
  "示例 · 现金 · 两晚":"Example · Cash for two nights",
  "示例 · 20,000 分 · 两晚":"Example · 20,000 pts for two nights",
  "示例 · 20,000 分 · 次晚用示例房券":"Example · 20,000 pts and a free night",
  "已更新住宿和导航 · Hyatt House":"Hotel and directions updated · Hyatt House",
  "已更新住宿和导航 · Holiday Inn Express":"Hotel and directions updated · Holiday Inn Express",
  "按实际入住人数查一间双床房，对照总价、停车和退改。":"Check room capacity, total price, parking and cancellation terms.",
  "连住两晚时，确认房型一致并核对每晚总价。":"Check that both nights have the same room type and verify each nightly total.",
  "比较两晚现金价和积分房，核对可订日期和取消期限。":"Compare two nights on points or cash. Check availability and cancellation deadlines.",
  "查 第3天 老城午餐和 第4天 下午马车，问清上下车台阶与取消规则。":"Check lunch on day 3 and carriage tours on day 4. Ask about steps and cancellations.",
  "萨凡纳两晚都尽量订 17 至 18 点的室内桌，等位太久就用备选。":"Check early dinner reservations in Savannah. Keep a backup if waits are long.",
  "核对节假日和返程周末的特殊营业时间，长途当天不选高额取消费。":"Check holiday and weekend hours. Avoid high cancellation fees on long driving days.",
  "用 NWS 查沿线降水、低温和大风。给长辈带防风外套和抓地力好的鞋。":"Check the NWS forecast for rain, wind and cold. Pack warm layers and shoes with good grip.",
  "带好需要的证件，提前核对各站接受的付款方式。":"Bring the documents you need and check accepted payment methods.",
  "带水、简餐、充电线、常用物品和孩子喜欢的耳机。检查轮胎并试一次直流快充。":"Pack water, snacks, cables, essentials and headphones. Check tires and test fast charging.",
  "把路书存到手机，另存离线地图。设置出发预热，按车机到站电量选超充。":"Save the guide and offline maps. Plan preconditioning and charging stops.",
  "第5天 再查北卡、弗州和新泽西路况。遇冰雪优先改期或调整停靠。":"Recheck road conditions on day 5 and adjust stops for snow or ice.",
  "核对酒店明细和餐厅小票，检查税费和重复收费。":"Check hotel and restaurant receipts for taxes and duplicate charges.",
  "预留 Winterthur 宅邸场次，确认接驳、楼梯及取消条款。":"Check Winterthur house tours, shuttles, stairs and cancellation terms.",
  '导出九案专题':'Export the nine-day guide',
  '保存综合路书、九案对比与原版。地图和出处链接需要联网。':'Save the combined guide, comparison and original itinerary. Maps and sources need internet access.',
  '9 个全天事件，每天带安排、住宿城市和地图。':'Nine all-day events with plans, overnight stops and maps.',
  '按日期整理，包含每日建议与备选。':'Daily plans with alternatives, arranged by date.',
  '81 行，含住宿、驾驶时间、里程和费用估算。':'81 rows of stays, drive times, distances and estimated costs.',
  '离线网页已生成':'Offline guide ready.',
  '未能打包插画，请重新加载后再试，或选择打印。':'Unable to include the illustrations. Reload and try again, or choose Print.',
  '汽水老店':'Soda shop','总督府':'Tryon Palace','第8天上午':'Day 8 morning','第8天晚':'Day 8 evening','第9天预计到家':'Day 9 arrival',
  '上午景点':'Morning stop','最后一晚':'Last night','九天综合路书':'Nine-day guide',
  '卡片视图':'Card view','列表视图':'List view','主要导航':'Route navigation','南行手记首页':'Roadbook home',
  '南行手记 / 冬季特辑':'Winter roadbook','九条路线，怎样选':'Comparing nine routes','综合九天':'Nine days','逐日对照':'By day','小镇与美食':'Towns and food','方案出处':'Sources',
  '先到萨凡纳，再沿老港北返':'Start in Savannah, head north through historic ports','看每天安排':'View itinerary','两条路线并排看':'Compare routes','九天怎么选':'Nine-day options','查看九案的取舍':'Compare trade-offs','沿途值得停的地方':'Stops along the way','查看原稿与核对记录':'Source notes','最后一晚，留在海边还是往北开？':'Last night on the coast or farther north?',
  '导出综合版':'Export guide','路段地图':'Driving map','地点导航':'Directions','打开原版八天':'View eight days','看看其他八份主案':'Eight alternatives','返回原版行程':'Original itinerary',
  '全部行程':'All days','回到总览':'Overview','天气':'Weather','主要路段导航':'Driving directions','切换轻松版':'Slower pace','恢复完整版':'Full day','当天安排':'Daily plan','导航':'Directions','查看官网':'Official site','菜单与营业':'Menu and hours','可选':'Optional','一路聊聊':'Conversation starter','少走一点路':'Less walking','门票':'Tickets','河畔停车':'Riverside parking','今晚住这里':'Overnight stop','酒店官网':'Hotel website','查积分房':'Check award rooms','沿线超充':'Charging stops','Tesla 站点':'Tesla station','查看充电地图':'Charging map','出发前看路况':'Traffic updates','明天':'Next','前一天':'Previous day',
  '先挑想吃的，换店后会同步到当天的路书。标注的是用餐计划，订位要另行确认。':'Changing a restaurant updates that day’s plan. Reservations are separate.',
  '全部日期':'All days','搜索餐馆、地名或菜品':'Find a restaurant, city or dish','搜索城市、菜名或餐厅':'City, dish or restaurant','行程内':'Selected','随心吃':'Other options','预订提示':'Booking tips','已选入行程':'Selected','查看当天安排':'View day','备选':'Alternative','早餐':'Breakfast','午餐':'Lunch','晚餐':'Dinner','早午餐':'Brunch','冬季晚餐':'Winter dinner','查订位':'Reservations','步行导航':'Walking directions','没有符合条件的餐馆':'No restaurants match','清除筛选':'Clear filters',
  '住宿与补给':'Stays and charging','房型按实际入住人数选择。查尔斯顿和萨凡纳各住两晚，充电站仅供参考。':'Choose a room for your group. This example includes two nights each in Charleston and Savannah. Charging stops are suggestions.',
  '按入住顺序':'In order of stay','停车费':'Parking','备选凯悦':'Hyatt alternative','沿途超充备选':'Charging alternatives','特斯拉地图':'Tesla map','冬季驾驶':'Winter driving',
  '逐条勾选，进度保存在此浏览器。出发前可导出一份随身版。':'Check off each task in this browser. Save an offline copy before you go.',
  '准备进度':'Progress','先看住宿':'Accommodation','再看需要预约的项目':'Reservations','出发前两三天':'Two or three days ahead','北返之前':'Before heading north','重置勾选':'Reset checklist','沿途天气':'Weather by day','全家门票估算':'Sample ticket costs',
  '行程收藏':'Saved stops','收好感兴趣的日期和餐馆，方便途中再看。':'Save days and restaurants to revisit here.','想去的地方':'Saved days','想吃的餐馆':'Saved restaurants','还没有收藏':'No saved stops yet','点击日期卡片或餐厅右上角的书签，存到这里。':'Use the bookmark on a day or restaurant to save it here.','逛逛沿途美食':'Browse restaurants','另一个行程版本还有收藏，切换天数后可见。':'Switch the trip length to see your other saved items.',
  '离线网页版':'Offline guide','日历文件':'Calendar file','打印或存为 PDF':'Print or save PDF','保存完整路书与插画。导航、天气和预订仍需要联网。':'Save the illustrated guide. Directions, weather and bookings still require internet access.','按天导出时间表，可导入苹果或 Google 日历。':'Export each day for Apple Calendar or Google Calendar.','每天一页，带时间、餐厅地址、酒店和超充备选。':'Print the daily schedule, restaurants, hotels and charging stops.',
  '离线网页':'Offline copy','综合版日历':'Combined calendar','打印综合路书':'Print combined guide','九案逐日数据':'Daily comparison CSV','使用说明与来源':'Guide and sources','本机记录':'On this device','清除本机记录':'Clear local settings','要清除这份路书里的全部选择、收藏和行前勾选吗？':'Clear all selections, bookmarks and checklist items for this guide?','确定清除':'Clear now','取消':'Cancel','已收藏':'Saved','已取消收藏':'Removed','本机记录已清除':'Local settings cleared',
  '长篇旅行笔记保留中文原文。':'Detailed travel notes are in Chinese.',
  '下载和打印件含中文原文及你选的日期和路线，仅供自用。':'Files and printouts include the Chinese notes and your chosen dates and route. Keep them private.'
 };
 window.tlToolText=(k,lang)=>{
  if(lang!=='en')return;
  if(Object.hasOwn(words,k))return words[k];
  if(/^示例 · [\d,]+ 分$/.test(k))return 'Example · '+k.split(' ')[2]+' pts';
  const summary=k.match(/^综合路书含 9 天，第8天选(总督府|汽水老店)，最后一晚住 (Edenton|Chesapeake)。导出沿用这组选择。$/);
  if(summary)return 'Your nine-day export includes '+words[summary[1]]+' on day 8 and a final night in '+summary[2]+'.';
  const weekday=k.match(/^((?:\d{2}\.\d{2} )?)周([日一二三四五六])$/);
  if(weekday)return weekday[1]+['Sun','Mon','Tue','Wed','Thu','Fri','Sat']['日一二三四五六'.indexOf(weekday[2])];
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
