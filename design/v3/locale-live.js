// This page renders Chinese strings at runtime. Keep form values, identifiers and calculations unchanged.
(() => {
  'use strict';
  const labels={
    "每 5 分钟自动检查": "Checks every 5 minutes",
    "按欧洲央行参考价折算，与人民银行中间价、银行牌价略有差异": "Converted using European Central Bank reference rates. These may differ from the PBOC midpoint and bank quotes.",
    "欧洲央行在工作日公布参考价。休市期间沿用上次报价，滑动日期条可查看原始报价日。": "The European Central Bank publishes reference rates on business days. When markets close, the last available quote carries forward. Move the date slider to see the original quote date.",
    "日期": "Date",
    "天气": "Weather",
    "降水": "Rain",
    "高 / 低": "High / low",
    "注明欧洲央行折算口径": "Added the ECB conversion method",
    "新增自动检查与手动刷新。同步失败时保留上一次有效数据并显示提示。": "Automatic checks and manual refresh are available. If a sync fails, a notice appears and the last valid data stays visible.",
    "请输入 0 到 1 万亿之间的金额。": "Enter an amount from 0 to 1 trillion.",
    "两边都可以输入金额，结果四舍五入到分。": "Enter an amount on either side. Results are rounded to the nearest cent.",
    "读取中…": "Loading…",
    "刷新数据": "Refresh",
    "正在读取最新数据…": "Getting the latest data…",
    "部分数据未能同步。请查看下方提示。": "Some data could not be updated. See the notice below.",
    "美元": "US dollar",
    "人民币": "Chinese yuan",
    "港币": "Hong Kong dollar",
    "欧元": "Euro",
    "最高": "High",
    "最低": "Low",
    "当前": "Latest",
    "天气状况": "Weather conditions",
    "晴": "Clear",
    "晴间多云": "Mostly clear",
    "多云": "Partly cloudy",
    "阴": "Overcast",
    "雾": "Fog",
    "冻雾": "Freezing fog",
    "毛毛雨": "Light drizzle",
    "细雨": "Drizzle",
    "浓细雨": "Heavy drizzle",
    "冻毛雨": "Freezing drizzle",
    "小雨": "Light rain",
    "中雨": "Moderate rain",
    "大雨": "Heavy rain",
    "冻雨": "Freezing rain",
    "小雪": "Light snow",
    "中雪": "Moderate snow",
    "大雪": "Heavy snow",
    "雪粒": "Snow grains",
    "阵雨": "Showers",
    "强阵雨": "Heavy showers",
    "阵雪": "Snow showers",
    "强阵雪": "Heavy snow showers",
    "雷雨": "Thunderstorms",
    "雷雨冰雹": "Storms with hail",
    "周日": "Sun",
    "周一": "Mon",
    "周二": "Tue",
    "周三": "Wed",
    "周四": "Thu",
    "周五": "Fri",
    "周六": "Sat",
    "正在读取本站汇率…": "Loading exchange rates…",
    "汇率暂时未能同步，已保留上次有效数据。": "Could not refresh exchange rates. Showing the last available data.",
    "汇率数据暂时无法读取，请稍后再试。": "Could not load exchange rates. Please try again later.",
    "重新读取汇率": "Retry exchange rates",
    "正在读取本站天气…": "Loading weather…",
    "天气暂时未能同步，已保留上次有效数据。": "Could not refresh weather. Showing the last available data.",
    "天气数据暂时无法读取，请稍后再试。": "Could not load weather. Please try again later.",
    "重新读取天气": "Retry weather",
    "选择报价货币": "Choose a currency",
    "温度单位": "Temperature units",
    "已清除偏好，恢复为摄氏度。": "Preference cleared. Temperatures are back in Celsius.",
    "当前浏览器未允许保存或清除偏好，本页仍可切换温度单位。": "This browser blocked preference changes. You can still switch units on this page.",
    "°C 摄氏度": "°C Celsius",
    "°F 华氏度": "°F Fahrenheit",
    "近 90 天汇率曲线": "Exchange rate over 90 days"
  };
  const label=k=>Object.hasOwn(labels,k)?labels[k]:undefined;
  window.tlToolText=(k,lang)=>{
    if(lang!=='en')return;
    if(label(k)!=null)return label(k);
    const codes={'美元':'USD','人民币':'CNY','港币':'HKD','欧元':'EUR'};
    const currencies=x=>x.replace(/美元|人民币|港币|欧元/g,c=>codes[c]);
    if(/^1 \S+ =/.test(k))return currencies(k);
    if(/^.+兑.+近 90 天/.test(k))return currencies(k).replace('兑',' to ').replace('近 90 天，最高 ',' over 90 days, high ').replace('，最低 ',', low ').replace('，当前 ',', latest ');
    if(/^.+ [A-Z]{3}$/.test(k)&&label(k.split(' ')[0]))return label(k.split(' ')[0])+' ('+k.slice(-3)+')';
    if(/^(最高|最低|当前) /.test(k))return k.replace(/^(最高|最低|当前)/,label);
    if(/^沿用 .+ 报价$/.test(k))return 'Using the '+k.split(' ')[1]+' quote';
    if(k.includes('，报价日 '))return k.replace('，报价日 ',', rate date ');
    if(/^数据时间 /.test(k))return k.replace('数据时间 ','As of ');
    if(/^今天 /.test(k))return k.replace('今天 ','Today ');
    if(/^\d+\/\d+ 周./.test(k))return k.replace(/周./,label);
  };
})();
