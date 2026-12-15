// This page renders Chinese strings at runtime. Keep form values, identifiers and calculations unchanged.
(() => {
  'use strict';
  const labels={
    "用一年的保费、公司补贴和预计自付额比较两个假设方案，拖动滑块观察费用差。 下方为示例数据。": "Compare annual premiums, employer contributions and expected out-of-pocket costs for two example plans. Move the slider to see how the difference changes.",
    "调整参数": "Adjust inputs",
    "重置示例": "Reset example",
    "A 每月保费": "Plan A monthly premium",
    "B 每月保费": "Plan B monthly premium",
    "A 年度补贴": "Plan A annual employer contribution",
    "B 年度补贴": "Plan B annual employer contribution",
    "A 预计年度自付": "Plan A estimated annual out-of-pocket costs",
    "B 预计年度自付": "Plan B estimated annual out-of-pocket costs",
    "自付情景": "Out-of-pocket spending",
    "年度净支出相差": "Difference in annual net cost",
    "方案 B 金额更高。": "Plan B costs more.",
    "方案 A": "Plan A",
    "方案 B": "Plan B",
    "计算方法与限制": "How it works and what it leaves out",
    "年度净支出等于每月个人保费乘以 12，减去可用的年度补贴，再加预计自付额乘以情景比例。这里仅演示算法，未纳入网络、免赔额及税务差异。": "Multiply your monthly premium by 12, subtract the annual employer contribution, then add estimated out-of-pocket costs scaled by the slider. This example leaves out differences in provider networks, deductibles and taxes.",
    "计算在当前页面完成。刷新即可清空输入，分享网址只会打开初始示例。": "Calculations stay on this page. Refresh to clear your entries. A shared link opens the original example.",
    "两个福利方案怎么选": "Compare two benefit plans",
    "请在范围内填完所有项目。": "Fill in every field within the allowed range.",
    "两个方案相当。": "The plans cost the same.",
    "方案 A 金额更高。": "Plan A costs more.",
    "美元": "USD"
  };
  const label=k=>Object.hasOwn(labels,k)?labels[k]:undefined;
  window.tlToolText=(k,lang)=>{
    if(lang!=='en')return;
    if(label(k)!=null)return label(k);
    const m=k.match(/^自付支出按预计值的 (\d+)% 计。$/);
    if(m)return 'Out-of-pocket spending is set to '+m[1]+'% of the estimate.';
  };
})();
