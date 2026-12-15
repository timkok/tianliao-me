// This page renders English strings at runtime. Keep form values, identifiers and calculations unchanged.
(() => {
  'use strict';
  const labels={
    "Common standard deviation": "共同标准差",
    "Absolute mean difference": "均值差的绝对值",
    "Absolute change (pp)": "绝对变化（百分点）",
    "Formulas and assumptions": "公式与假设",
    "Plan two independent groups with a fixed allocation r = n": "设两个独立组的样本量按固定比例分配，r = n",
    ". For proportions, use the arcsine normal approximation with Cohen’s h = 2 |asin(√p": "。比较比例时，采用反正弦正态近似，效应量为 Cohen’s h = 2 |asin(√p",
    ")|. For means, use a normal test with a known common standard deviation σ and d = |μ": ")|。比较均值时，假设共同标准差 σ 已知，采用正态检验，d = |μ",
    "). For a two-sided test, z = Φ⁻¹(1 − α/2) and power = Φ(λ − z) + Φ(−λ − z). For a one-sided test, z = Φ⁻¹(1 − α) and power = Φ(λ − z). Φ is the standard normal cumulative distribution function. Specify the direction in advance.": ")。双侧检验中，z = Φ⁻¹(1 − α/2)，检验功效为 Φ(λ − z) + Φ(−λ − z)。单侧检验中，z = Φ⁻¹(1 − α)，检验功效为 Φ(λ − z)。Φ 是标准正态分布的累积分布函数。检验方向应事先确定。",
    "Solve for λ numerically. Then n": "通过数值方法求解 λ，再计算 n",
    ". Round each unrounded size up independently, with at least two observations per group. For fixed sizes, solve E = λ√(1/n": "。两组的样本量分别向上取整，每组至少需要两个观测值。样本量固定时，求出 E = λ√(1/n",
    ") and invert the effect transformation. One percentage point (pp) is an absolute change of 0.01. Relative change divides the absolute change by the baseline.": ")，再对效应量做逆变换。1 个百分点对应 0.01 的绝对变化。相对变化等于绝对变化除以基线值。",
    "These estimates assume independent observations and a single planned test. Small samples, rare events or uncertain variance may require a different method. No adjustments are made for attrition, clustering or multiple testing.": "以上估算假设观测值相互独立，且只做一次预先计划的检验。小样本、罕见事件或方差不确定时可能需要其他方法。计算未对样本流失、聚类或多重检验做调整。",
    "statsmodels · normal power": "statsmodels · 正态检验功效",
    "Proportion effect size": "比例的效应量",
    "View resources loaded by this page": "查看此页面加载的资源",
    "Relative change (%)": "相对变化（%）",
    "Minimum effect": "最小可检测效应",
    "Relative change": "相对变化",
    "Standardized d": "标准化效应量 d",
    "Group A": "A 组",
    "Group B": "B 组",
    "Total": "合计",
    "Use α from 0.000001 up to (but below) 0.5, and power above α and at most 99.9999%.": "显著性水平 α 应大于或等于 0.000001 且小于 0.5。检验功效应大于 α，最高为 99.9999%。",
    "Enter a baseline strictly between 0% and 100%.": "请输入大于 0% 且小于 100% 的基线值。",
    "Enter a positive standard deviation.": "请输入大于零的标准差。",
    "Enter whole group sizes from 2 to 1 billion.": "每组样本量应为 2 至 10 亿之间的整数。",
    "Enter a positive B / A allocation ratio.": "请输入大于零的 B / A 分配比例。",
    "The target power is unreachable in this direction. Increase the sample size or change the design.": "在此方向上无法达到目标检验功效。请增加样本量或调整设计。",
    "Enter a positive effect magnitude.": "效应量应大于零。",
    "The implied comparison rate is outside 0–100%. Reduce the effect or change its direction.": "推算出的比较组比例超出 0–100% 的范围。请减小效应量或改变方向。",
    "Outside the supported numerical range. Check the scale and effect size.": "超出可计算的范围，请检查单位和效应量。",
    "Projects": "项目",
    "Group A size": "A 组样本量",
    "Group B size": "B 组样本量",
    "Let E be h or d and λ = E / √(1/n": "设 E 为 h 或 d，λ = E / √(1/n",
    "= (1 + 1/r)(λ/E)² and n": "= (1 + 1/r)(λ/E)²，n",
    "Comparison": "比较对象",
    "Design inputs": "设计参数",
    "Solve for": "求解目标",
    "Results": "结果",
    "(pp)": "（百分点）",
    "Absolute · percentage points": "绝对变化 · 百分点",
    "Relative · % of baseline": "相对变化 · 占基线的百分比"
  };
  const label=k=>Object.hasOwn(labels,k)?labels[k]:undefined;
  window.tlToolText=(k,lang)=>{
    if(lang!=='zh')return;
    if(label(k)!=null)return label(k);
    const point=k.match(/^(Required total sample size at the selected effect\. )?([\d,.e+-]+) (Absolute change \(pp\)|Relative change \(%\)|Absolute mean difference) · ([\d,]+) total$/);
    if(point){
      const [,prefix,n,unit,total]=point;
      const effect=unit==='Absolute change (pp)'?'绝对变化 '+n+' 个百分点':unit==='Relative change (%)'?'相对变化 '+n+'%':'均值差的绝对值为 '+n;
      return (prefix?'所选效应量对应的样本量。':'')+effect+' · 共 '+total+' 人';
    }
    if(/^[\d,]+ total$/.test(k))return '共 '+k.split(' ')[0]+' 人';
    if(/^Absolute difference /.test(k))return k.replace('Absolute difference ','绝对差 ');
    if(/^[\d,.e+-]+ pp/.test(k))return k.replace(' pp',' 个百分点').replace(/\((.+)% relative\)/,'（相对变化 $1%）');
  };
})();
