// This page renders Chinese strings at runtime. Keep form values, identifiers and calculations unchanged.
(() => {
  'use strict';
  const labels={
    "洛杉矶": "Los Angeles",
    "芝加哥": "Chicago",
    "丹佛": "Denver",
    "多伦多": "Toronto",
    "伦敦": "London",
    "巴黎": "Paris",
    "东京": "Tokyo",
    "新加坡": "Singapore",
    "新德里": "New Delhi",
    "悉尼": "Sydney",
    "奥克兰": "Auckland",
    "重复时段": "Repeated hour",
    "第一次": "First occurrence",
    "第二次": "Second occurrence",
    "公历转农历": "Gregorian to lunar calendar",
    "公历日期": "Gregorian date",
    "换算农历": "Convert to lunar date",
    "用北京今天": "Today in Beijing",
    "请选择公历日期，支持 1901–2100 年。": "Select a Gregorian date between 1901 and 2100.",
    "按北京时间的日历日期换算，干支和生肖在农历正月初一换年。": "Dates use Beijing time. The Chinese zodiac and the sexagenary year change on Lunar New Year.",
    "农历生日转公历": "Find a lunar birthday on the Gregorian calendar",
    "农历月份": "Lunar month",
    "请选择": "Select",
    "农历日期": "Lunar day",
    "闰月规则": "Leap month rule",
    "普通月生日": "Regular month",
    "闰月生日 · 只过闰月": "Leap month only",
    "闰月生日 · 无闰月改过同名普通月": "Use the regular month if the leap month is missing",
    "查看今年和明年": "Show this year and next",
    "按北京当前公历年和次年分别列出。只过闰月时，缺该闰月的年份会跳过。选择普通月替代时，仅在对应农历年没有该闰月才替代。没有三十的月份不提前过。": "Dates are shown for the current and next Gregorian years in Beijing. A missing leap month is skipped unless you choose the regular month as a fallback. Day 30 is skipped in shorter months.",
    "称呼（选填，请勿填全名）": "Nickname (optional, avoid full names)",
    "加入生日清单": "Save birthday",
    "称呼、农历月日与闰月规则只保存在这台设备上，可在生日清单里清除。": "Your nickname, lunar date and leap month preference stay on this device. You can clear them from the birthday list.",
    "农历生日清单": "Lunar birthdays",
    "只保存在这台设备上。请勿填写全名。倒计时以北京当地日期为准。": "Saved on this device only. Avoid full names. Countdowns follow the date in Beijing.",
    "还没有保存生日。": "No birthdays saved yet.",
    "添加农历生日": "Add a lunar birthday",
    "时间与农历的计算依据 · 2026-12-13": "How dates and times are calculated · 2026-12-13",
    "实时钟读取本机时间，按浏览器的时区规则换算。2024–2031 年的农历按香港天文台月首数据计算，其余日期可使用浏览器的中国历法。浏览器时区或历法数据版本可能有差异，临近午夜的新月尤其需要复核。已用香港天文台对照表检查春节、闰月及跨年日期。最终以官方要求为准。": "Clocks use your device time and browser time zones. Lunar dates for 2024–2031 use Hong Kong Observatory month starts. Other years use the browser’s Chinese calendar where available. Versions can differ, especially near midnight. Lunar New Year, leap months and year boundaries were checked against the Observatory tables. Follow official dates where required.",
    "香港天文台 · 公历与农历对照表": "Hong Kong Observatory · Calendar conversion tables",
    "美国 NIST · 夏令时": "US NIST · Daylight saving time",
    "周日": "Sun",
    "周一": "Mon",
    "周二": "Tue",
    "周三": "Wed",
    "周四": "Thu",
    "周五": "Fri",
    "周六": "Sat",
    "正月": "Month 1",
    "二月": "Month 2",
    "三月": "Month 3",
    "四月": "Month 4",
    "五月": "Month 5",
    "六月": "Month 6",
    "七月": "Month 7",
    "八月": "Month 8",
    "九月": "Month 9",
    "十月": "Month 10",
    "十一月": "Month 11",
    "腊月": "Month 12",
    "初一": "Day 1",
    "初二": "Day 2",
    "初三": "Day 3",
    "初四": "Day 4",
    "初五": "Day 5",
    "初六": "Day 6",
    "初七": "Day 7",
    "初八": "Day 8",
    "初九": "Day 9",
    "初十": "Day 10",
    "十一": "Day 11",
    "十二": "Day 12",
    "十三": "Day 13",
    "十四": "Day 14",
    "十五": "Day 15",
    "十六": "Day 16",
    "十七": "Day 17",
    "十八": "Day 18",
    "十九": "Day 19",
    "二十": "Day 20",
    "廿一": "Day 21",
    "廿二": "Day 22",
    "廿三": "Day 23",
    "廿四": "Day 24",
    "廿五": "Day 25",
    "廿六": "Day 26",
    "廿七": "Day 27",
    "廿八": "Day 28",
    "廿九": "Day 29",
    "三十": "Day 30",
    "未找到未来一年的夏令时变动。": "No daylight saving change found in the next year.",
    "请输入通话时间。": "Enter a call time.",
    "纽约此时已调快时钟，请选择其他时间。": "New York clocks skip this time. Choose another time.",
    "请填写有效的纽约日期和起止时间。": "Enter a valid New York date and time range.",
    "这一天没有共同时间。可以放宽起止时段。": "No overlap on this day. Try wider time ranges.",
    "无法在当前浏览器换算，请查看下方香港天文台对照表。": "This browser cannot convert the date. Check the Hong Kong Observatory tables below.",
    "请填写 1901–2100 年间的有效公历日期。": "Enter a valid Gregorian date between 1901 and 2100.",
    "请先选择农历月份和日期。": "Choose a lunar month and day first.",
    "就是今天": "Today",
    "改过普通月": "Using the regular month",
    "无法读取本机清单，仍可正常换算。": "Could not read the local list. You can still convert dates.",
    "已从清单删除。": "Birthday removed.",
    "本机存储不可用，变更仅在本页生效。旧记录可能仍在设备上。": "Local storage is unavailable. Changes apply only to this page. Older entries may remain on this device.",
    "请填写称呼并选择农历月日。": "Enter a nickname and choose a lunar month and day.",
    "已在清单里。": "Already saved.",
    "已加入生日清单。": "Birthday added.",
    "已清除生日清单。": "Birthday list cleared.",
    "移除": "Remove",
    "删除": "Delete",
    "双方都合适": "Good for both",
    "不在共同时间内": "Outside the shared window",
    "世界时钟": "World clocks",
    "选择其他城市": "Select another city",
    "时间工具": "Time tools",
    "纽约和北京的 24 小时对照": "New York and Beijing hourly comparison",
    "仅保存时填写": "Required only when saving"
  };
  const label=k=>Object.hasOwn(labels,k)?labels[k]:undefined;
  window.tlToolText=(k,lang)=>{
    if(lang!=='en')return;
    if(label(k)!=null)return label(k);
    const dst=k.match(/^纽约 ([\d-]+) (进入|结束)夏令时，北京从快 (\d+) 小时变为快 (\d+) 小时。$/);
    if(dst)return 'Daylight saving time '+(dst[2]==='进入'?'starts':'ends')+' in New York on '+dst[1]+'. Beijing goes from '+dst[3]+' to '+dst[4]+' hours ahead.';
    const hours=k.match(/^纽约当地 (\d+) 小时(（夏令时切换日）)?$/);
    if(hours)return hours[1]+' hours in New York'+(hours[2]?' (daylight saving change)':'');
    if(/^纽约可约 /.test(k))return k.replace('纽约可约 ','New York availability · ').replaceAll('（北京 ',' (Beijing ').replaceAll('）',')').replaceAll('次日 ','next day ').replaceAll('，',', ');
    if(/^纽约 \d\d:/.test(k))return k.replace('纽约 ','New York ').replace('北京 ','Beijing ').replace('，有合适时间',', overlap').replace('，',', ').replace(/周[日一二三四五六]/g,label).replace('双方都合适','Good for both').replace('不在共同时间内','Outside the shared window');
    if(/^\d+ 月 \d+ 日$/.test(k))return k.replace(' 月 ','/').replace(' 日','');
    if(/^移除./.test(k))return 'Remove '+(label(k.slice(2))||k.slice(2));
    if(/^\d+ 年没有对应的农历日期。$/.test(k))return 'No matching lunar date in '+k.split(' ')[0]+'.';
    if(/^(已过|还有) \d+ 天$/.test(k))return k.split(' ')[1]+' days '+(k.startsWith('已过')?'ago':'left');
    const date=k.match(/^(闰?)([^月]+月)([初十廿二三一四五六七八九]+)(（可用普通月）)?$/);
    if(date&&label(date[2])&&label(date[3]))return (date[1]?'Leap ':'')+label(date[2])+', '+label(date[3])+(date[4]?' (regular month fallback)':'');
    const cycle=k.match(/^(.{2})年 · 属(.) · 农历 (\d+) 年$/);
    if(cycle){
      const animal='Rat Ox Tiger Rabbit Dragon Snake Horse Goat Monkey Rooster Dog Pig'.split(' ')['鼠牛虎兔龙蛇马羊猴鸡狗猪'.indexOf(cycle[2])];
      const stem='Jia Yi Bing Ding Wu Ji Geng Xin Ren Gui'.split(' ')['甲乙丙丁戊己庚辛壬癸'.indexOf(cycle[1][0])];
      const branch='Zi Chou Yin Mao Chen Si Wu Wei Shen You Xu Hai'.split(' ')['子丑寅卯辰巳午未申酉戌亥'.indexOf(cycle[1][1])];
      if(animal&&stem&&branch)return stem+'-'+branch+' · Year of the '+animal+' · Lunar year '+cycle[3];
    }
  };
})();
