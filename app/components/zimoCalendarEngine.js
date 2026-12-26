// 品心美學・動態萬年曆 × 八字扶抑 × 切身數字科學和數全維排盤引擎（純確定性）
// 核心原則：
// 1. 切身數字長期評估嚴格以「本命八字原局所喜所缺」為大方向，確保跨年度結論穩定一致。
// 2. 萬年曆大運、流年、流月依公開天文節氣與正統干支推演，供長期回溯與趨勢查證。
// 3. 內部合參演算法不對外揭露，前台僅呈現科學結構統計數據與明確指引。

import {
  STEMS,
  BRANCHES,
  ZODIACS,
  ELEMENT_ORDER,
  FIVE_COLOR_INFO,
  calculateFullBazi,
  analyzeInteractions,
  getLiuyueForYear,
  getYearSolarTermsMap,
  getTongshuAlmanac,
} from './baziProEngine';

// 紫墨全維萬年曆系統四階方案（尊榮旗艦定價，與後端綠界完全同步）
export const ZIMO_PERPETUAL_PLANS = [
  {
    key: 'single',
    title: '單盤深度解鎖',
    duration: '看當下與前後各 1 年（永久保存）',
    scopeLabel: '當下與前後各 1 年（共 3 年）',
    price: 1280,
    badge: '回溯驗證',
    days: -1,
  },
  {
    key: 'month',
    title: '30 天通行',
    duration: '看前後 2 年・不限組數比對',
    scopeLabel: '前後 2 年（共 5 年萬年曆）',
    price: 2280,
    badge: '多組自測',
    days: 30,
  },
  {
    key: 'year',
    title: '年度訂閱通行',
    duration: '看前後 3 年・365 天隨時查',
    scopeLabel: '前後 3 年（共 7 年萬年曆）',
    price: 3880,
    badge: '推薦・$323/月',
    days: 365,
  },
  {
    key: 'lifetime',
    title: '終身全盤萬年曆',
    duration: '一生全盤萬年曆・永久免續費',
    scopeLabel: '一生全盤萬年曆（跨大運無限制）',
    price: 8880,
    badge: '終身旗艦',
    days: 0,
  },
];

// 切身數字類型選項
export const PERSONAL_NUMBER_TYPES = [
  { key: 'phone', label: '手機號碼', short: '手機', desc: '日常高頻聯絡與人脈財流磁場，直接牽動事業溝通、貴人連結與現金進帳節奏。', placeholder: '例如：0912345678 或後四碼' },
  { key: 'door', label: '住家／店鋪門牌', short: '門牌', desc: '長期居住或營業空間的固定聚氣數字，牽動家運安穩、來客與守財底蘊。', placeholder: '例如：168 或 52之3輸入523' },
  { key: 'plate', label: '常用車牌數字', short: '車牌', desc: '日常通勤、拜訪客戶與出外拓展的動態氣場，牽動行旅順遂與外緣機會。', placeholder: '例如：8868 或 3592' },
  { key: 'account', label: '帳號／統編／卡號', short: '帳務', desc: '財務往來、收款結算與公司行號的專屬編碼，牽動資金周轉與利潤留存。', placeholder: '例如：00704948 或常用尾碼' },
  { key: 'custom', label: '其他切身數字', short: '專屬', desc: '員工編號、樓層房號、重要契約編號或長期陪伴您的個人切身數字。', placeholder: '請輸入 1 至 24 位純數字' },
];

// 洛書九宮標準定位資料（嚴格依後天洛書 4-9-2 / 3-5-7 / 8-1-6 排列）
export const LUOSHU_PALACE_META = {
  1: { num: 1, gua: '坎', dir: '正北', el: '水', domain: '事業根基・智慧潛流', role: '主沉澱思考、專業深耕與暗中累積' },
  2: { num: 2, gua: '坤', dir: '西南', el: '土', domain: '感情包容・家宅承載', role: '主關係滋養、務實合作與穩定後盾' },
  3: { num: 3, gua: '震', dir: '正東', el: '木', domain: '行動開創・破局先鋒', role: '主果斷啟動、事業突破與開拓新局' },
  4: { num: 4, gua: '巽', dir: '東南', el: '木', domain: '文昌名聲・柔和財路', role: '主口碑傳播、人脈流通與細水長財' },
  5: { num: 5, gua: '中', dir: '中宮', el: '土', domain: '全局中樞・核心定力', role: '主自我立場、統籌全局與承壓定心' },
  6: { num: 6, gua: '乾', dir: '西北', el: '金', domain: '貴人掌舵・事業格局', role: '主長上提攜、制度威信與高層決策' },
  7: { num: 7, gua: '兌', dir: '正西', el: '金', domain: '口才交際・悅澤人緣', role: '主談判成交、情感互動與偏財機會' },
  8: { num: 8, gua: '艮', dir: '東北', el: '土', domain: '守成積累・不動財庫', role: '主資產沉澱、止損盤整與穩步厚積' },
  9: { num: 9, gua: '離', dir: '正南', el: '火', domain: '聲望曝光・熱情情感', role: '主個人品牌、能見度展現與情感熱度' },
};

export const LUOSHU_GRID_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

const EL_CYCLE = ['木', '火', '土', '金', '水'];
const STEM_EL = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const STEM_YANG = [true, false, true, false, true, false, true, false, true, false];
const BRANCH_EL = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

const HETU_EL_BY_DIGIT = {
  1: '水', 6: '水',
  2: '火', 7: '火',
  3: '木', 8: '木',
  4: '金', 9: '金',
  5: '土', 0: '土',
};

const EL_DIR_MAP = {
  木: '正東・東南',
  火: '正南',
  土: '東北・西南・中央',
  金: '正西・西北',
  水: '正北',
};

const EL_LUCKY_TAILS = {
  水: '1、6',
  火: '2、7',
  木: '3、8',
  金: '4、9',
  土: '5、0',
};

function mod10(n) {
  return ((n % 10) + 10) % 10;
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function getElRelation(baseEl, targetEl) {
  const b = EL_CYCLE.indexOf(baseEl);
  const t = EL_CYCLE.indexOf(targetEl);
  if (b < 0 || t < 0) return { code: 'same', label: '比和', role: '比劫', desc: '同氣相助' };
  const diff = (t - b + 5) % 5;
  if (diff === 0) return { code: 'same', label: '同氣比和', role: '比劫', desc: '增強主體底氣與並行助力' };
  if (diff === 1) return { code: 'output', label: '我生洩秀', role: '食傷', desc: '利才華表達、創意變現，惟輸出偏多須顧元氣' };
  if (diff === 2) return { code: 'wealth', label: '我剋為財', role: '財星', desc: '主務實掌握資源、推動成交與財務收穫' };
  if (diff === 3) return { code: 'power', label: '剋我官殺', role: '官殺', desc: '主外在規範、責任地位或競爭壓力考驗' };
  return { code: 'resource', label: '生我印綬', role: '印星', desc: '主貴人護持、思緒清明與長遠根基滋養' };
}

function getTenGodName(dayMasterIdx, stemIdx) {
  const dmEl = STEM_EL[dayMasterIdx];
  const sEl = STEM_EL[stemIdx];
  const diff = (EL_CYCLE.indexOf(sEl) - EL_CYCLE.indexOf(dmEl) + 5) % 5;
  const same = STEM_YANG[dayMasterIdx] === STEM_YANG[stemIdx];
  if (diff === 0) return same ? '比肩' : '劫財';
  if (diff === 1) return same ? '食神' : '傷官';
  if (diff === 2) return same ? '偏財' : '正財';
  if (diff === 3) return same ? '七殺' : '正官';
  return same ? '偏印' : '正印';
}

function getGeneratingEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 4) % 5];
}

function getChildEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 1) % 5];
}

function getControlledEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 2) % 5];
}

function getControllerEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 3) % 5];
}

// =====================================================================
// 一、四階萬年曆階梯權限規則（前後 1 年 → 前後 2 年 → 前後 3 年 → 終身全盤）
// =====================================================================
export function getCalendarAccessWindow(planKey, currentYear, birthYear = 1980) {
  const cy = Number(currentYear) || new Date().getFullYear();
  const by = Math.max(1910, Number(birthYear) || 1980);

  if (planKey === 'lifetime' || planKey === 'master') {
    return {
      planKey,
      isFullPerpetual: true,
      minYear: by,
      maxYear: Math.min(2099, by + 95),
      label: '終身全盤萬年曆（一生跨大運全開放）',
      shortLabel: '全盤萬年曆',
    };
  }
  if (planKey === 'year') {
    return {
      planKey,
      isFullPerpetual: false,
      minYear: Math.max(by, cy - 3),
      maxYear: cy + 3,
      label: `年度授權權限：可查 ${Math.max(by, cy - 3)}–${cy + 3} 年（前後 3 年）`,
      shortLabel: '前後 3 年',
    };
  }
  if (planKey === 'month') {
    return {
      planKey,
      isFullPerpetual: false,
      minYear: Math.max(by, cy - 2),
      maxYear: cy + 2,
      label: `30 天授權權限：可查 ${Math.max(by, cy - 2)}–${cy + 2} 年（前後 2 年）`,
      shortLabel: '前後 2 年',
    };
  }
  if (planKey === 'single') {
    return {
      planKey,
      isFullPerpetual: false,
      minYear: Math.max(by, cy - 1),
      maxYear: cy + 1,
      label: `單次解鎖權限：可查 ${Math.max(by, cy - 1)}–${cy + 1} 年（當下與前後各 1 年）`,
      shortLabel: '前後各 1 年（3 年）',
    };
  }
  return {
    planKey: 'free',
    isFullPerpetual: false,
    minYear: cy,
    maxYear: cy,
    label: '免費體驗總覽（解鎖後依階梯開放萬年曆詳批）',
    shortLabel: '免費總覽',
  };
}

export function isYearAllowedByTier(year, planKey, currentYear, birthYear = 1980) {
  if (!planKey || planKey === 'free') return false;
  const win = getCalendarAccessWindow(planKey, currentYear, birthYear);
  const y = Number(year);
  return y >= win.minYear && y <= win.maxYear;
}

// =====================================================================
// 二、切身數字科學結構統計 × 洛書九宮定位解析（不揭露內部合八字權重）
// =====================================================================
export function analyzePersonalNumber(digitsRaw, numberType = 'phone') {
  const cleanDigits = String(digitsRaw || '').replace(/[^0-9]/g, '').slice(0, 24);
  if (!cleanDigits) return null;

  const typeMeta = PERSONAL_NUMBER_TYPES.find((t) => t.key === numberType) || PERSONAL_NUMBER_TYPES[0];
  const arr = cleanDigits.split('').map((c) => Number(c));
  const len = arr.length;
  const totalSum = arr.reduce((a, b) => a + b, 0);

  const digitalRoot = totalSum === 0 ? 5 : ((totalSum - 1) % 9) + 1;
  const tailDigit = totalSum % 10;

  const splitIdx = Math.max(1, Math.floor(len / 2));
  const frontArr = len === 1 ? arr : arr.slice(0, splitIdx);
  const backArr = len === 1 ? arr : arr.slice(splitIdx);
  const frontSum = frontArr.reduce((a, b) => a + b, 0);
  const backSum = backArr.reduce((a, b) => a + b, 0);
  const frontRoot = frontSum === 0 ? 5 : ((frontSum - 1) % 9) + 1;
  const backRoot = backSum === 0 ? 5 : ((backSum - 1) % 9) + 1;

  const hetuElCounts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  let oddCount = 0;
  let evenCount = 0;
  let shengCount = 0;
  let chengCount = 0;
  const luoshuCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };

  arr.forEach((d) => {
    hetuElCounts[HETU_EL_BY_DIGIT[d]] += 1;
    if (d % 2 === 1) oddCount += 1;
    else evenCount += 1;
    if (d >= 1 && d <= 5) shengCount += 1;
    else chengCount += 1;
    const palaceNum = d === 0 ? 5 : d;
    luoshuCounts[palaceNum] += 1;
  });

  const hetuElPct = {};
  let coveredElCount = 0;
  ELEMENT_ORDER.forEach((el) => {
    hetuElPct[el] = Math.round((hetuElCounts[el] / len) * 100);
    if (hetuElCounts[el] > 0) coveredElCount += 1;
  });

  const sumTailEl = HETU_EL_BY_DIGIT[tailDigit];
  const mainPalaceMeta = LUOSHU_PALACE_META[digitalRoot];
  const frontPalaceMeta = LUOSHU_PALACE_META[frontRoot];
  const backPalaceMeta = LUOSHU_PALACE_META[backRoot];

  const elScore = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  elScore[sumTailEl] += 45;
  elScore[mainPalaceMeta.el] += 35;
  ELEMENT_ORDER.forEach((el) => {
    elScore[el] += (hetuElPct[el] || 0) * 0.2;
  });

  const sortedEls = [...ELEMENT_ORDER].sort((a, b) => elScore[b] - elScore[a]);
  const primaryEl = sortedEls[0];
  const secondaryEl = sortedEls[1];

  const luoshuPalaces = LUOSHU_GRID_ORDER.map((num) => {
    const meta = LUOSHU_PALACE_META[num];
    const count = luoshuCounts[num] || 0;
    return {
      ...meta,
      count,
      isMainSumPalace: num === digitalRoot,
      isFrontPalace: num === frontRoot,
      isBackPalace: num === backRoot,
      isMissing: count === 0,
    };
  });

  const missingPalaces = Object.values(LUOSHU_PALACE_META)
    .filter((m) => luoshuCounts[m.num] === 0)
    .map((m) => `${m.num}${m.gua}（${m.el}）`);

  // 科學結構統計指標（客觀可查證之數列統計）
  const oddPct = Math.round((oddCount / len) * 100);
  const evenPct = 100 - oddPct;
  const elCoveragePct = Math.round((coveredElCount / 5) * 100);
  const activePalaceCount = Object.values(luoshuCounts).filter((c) => c > 0).length;
  const palaceCoveragePct = Math.round((activePalaceCount / 9) * 100);
  const yinYangBalance = clamp(100 - Math.abs(oddPct - evenPct), 40, 100);
  const meanVal = (totalSum / len).toFixed(2);
  const variance = arr.reduce((acc, d) => acc + Math.pow(d - totalSum / len, 2), 0) / len;
  const stdDev = Math.sqrt(variance).toFixed(2);
  const stabilityIndex = clamp(Math.round(yinYangBalance * 0.45 + elCoveragePct * 0.35 + (100 - Math.min(40, Number(stdDev) * 10)) * 0.2), 55, 98);

  const scientificStats = {
    sampleLength: len,
    totalSum,
    meanVal,
    stdDev,
    oddPct,
    evenPct,
    yinYangBalance,
    coveredElCount,
    elCoveragePct,
    activePalaceCount,
    palaceCoveragePct,
    stabilityIndex,
  };

  // 前台公開之「科學結構統計摘要」（純客觀統計，不洩漏合八字獨門公式）
  const formulaAudit = [
    `樣本編碼：【${typeMeta.label}】「${cleanDigits}」（有效樣本長度 ${len} 碼）`,
    `數列統計指標：總和 ${totalSum}｜算術平均數 ${meanVal}｜離散標準差 ${stdDev}`,
    `洛書九宮歸位：主定位落於【${mainPalaceMeta.dir}・${mainPalaceMeta.gua}宮（${mainPalaceMeta.el}）】，九宮覆蓋率 ${palaceCoveragePct}%（涵蓋 ${activePalaceCount}/9 宮）`,
    `前後結構分佈：前段和 ${frontSum}（${frontPalaceMeta.gua}）× 後段和 ${backSum}（${backPalaceMeta.gua}）`,
    `陰陽奇偶統計：陽奇 ${oddCount} 碼（${oddPct}%）：陰偶 ${evenCount} 碼（${evenPct}%）｜陰陽均衡度 ${yinYangBalance}%`,
    `五行元素覆蓋：涵蓋 ${coveredElCount}/5 行（覆蓋率 ${elCoveragePct}%）｜數列穩定係數 ${stabilityIndex} 分`,
  ];

  return {
    cleanDigits,
    numberType: typeMeta.key,
    typeMeta,
    len,
    arr,
    totalSum,
    tailDigit,
    digitalRoot,
    frontSum,
    backSum,
    frontRoot,
    backRoot,
    sumTailEl,
    mainPalaceMeta,
    frontPalaceMeta,
    backPalaceMeta,
    primaryEl,
    secondaryEl,
    hetuElCounts,
    hetuElPct,
    luoshuCounts,
    luoshuPalaces,
    missingPalaces,
    oddCount,
    evenCount,
    shengCount,
    chengCount,
    scientificStats,
    formulaAudit,
  };
}

// =====================================================================
// 三、動態五行扶抑與調候精密運算核心（原局基準 ＋ 大運／流年／流月動態）
// =====================================================================
export function evaluateDynamicFuyi(bazi, { dayun = null, liunian = null, liuyue = null, dayPillar = null } = {}) {
  const dmEl = bazi.dayMasterEl;
  const resourceEl = getGeneratingEl(dmEl);
  const outputEl = getChildEl(dmEl);
  const wealthEl = getControlledEl(dmEl);
  const powerEl = getControllerEl(dmEl);

  const rawScores = {};
  ELEMENT_ORDER.forEach((el) => {
    rawScores[el] = Number(bazi.energyPct?.[el]) || 20;
  });

  if (dayun) {
    rawScores[dayun.stemEl] += 9;
    rawScores[dayun.branchEl] += 13;
  }
  if (liunian) {
    rawScores[liunian.stemEl] += 7;
    rawScores[liunian.branchEl] += 11;
  }
  if (liuyue) {
    rawScores[liuyue.stemEl] += 5;
    rawScores[liuyue.branchEl] += 9;
  }
  if (dayPillar) {
    rawScores[dayPillar.stemEl] += 3;
    rawScores[dayPillar.branchEl] += 5;
  }

  const totalScore = ELEMENT_ORDER.reduce((sum, el) => sum + rawScores[el], 0) || 100;
  const dynamicPct = {};
  ELEMENT_ORDER.forEach((el) => {
    dynamicPct[el] = Math.round((rawScores[el] / totalScore) * 100);
  });

  const samePartyPct = clamp((dynamicPct[dmEl] || 0) + (dynamicPct[resourceEl] || 0), 8, 92);
  const otherPartyPct = 100 - samePartyPct;

  const natalMonthBr = bazi.pillars?.[1]?.branchIdx ?? 0;
  const activeMonthBr = liuyue ? BRANCHES.indexOf(liuyue.branch) : natalMonthBr;
  const isCold = [10, 11, 0, 1].includes(natalMonthBr) || [11, 0, 1].includes(activeMonthBr);
  const isHot = [4, 5, 6, 7].includes(natalMonthBr) || [5, 6, 7].includes(activeMonthBr);

  let climateLabel = '氣候平和';
  let climateNeedEl = null;
  if (isCold && (dynamicPct['火'] || 0) < 22) {
    climateLabel = '氣場偏寒濕・喜火暖局';
    climateNeedEl = '火';
  } else if (isHot && (dynamicPct['水'] || 0) < 22) {
    climateLabel = '氣場偏暖燥・喜水潤局';
    climateNeedEl = '水';
  } else if ((dynamicPct['土'] || 0) >= 34) {
    climateLabel = '土氣偏厚重・喜木疏金洩';
    climateNeedEl = '木';
  } else if ((dynamicPct['金'] || 0) >= 34) {
    climateLabel = '金氣偏肅緊・喜水洩火煉';
    climateNeedEl = '水';
  } else if ((dynamicPct['木'] || 0) >= 34) {
    climateLabel = '木氣偏舒張・喜火洩金修';
    climateNeedEl = '火';
  }

  const sortedDynamic = [...ELEMENT_ORDER].sort((a, b) => dynamicPct[b] - dynamicPct[a]);
  const heaviestEl = sortedDynamic[0];
  const lightestEl = sortedDynamic[sortedDynamic.length - 1];

  const natalSame = Number(bazi.samePartyPct) || 50;
  const supportThreshold = natalSame <= 32 ? 46 : 42;
  const restrainThreshold = natalSame >= 68 ? 54 : 58;

  let fuyiCode = 'balance';
  let fuyiMode = '中和順勢（守正穩進）';
  let primaryNeedEl = climateNeedEl || resourceEl;
  let secondaryNeedEl = dmEl;
  let cautionEl = heaviestEl;

  if (samePartyPct <= supportThreshold) {
    fuyiCode = 'support';
    fuyiMode = '動態扶身（補益印比）';
    if ((dynamicPct[powerEl] || 0) >= 24) {
      primaryNeedEl = resourceEl;
      secondaryNeedEl = dmEl;
      cautionEl = powerEl;
    } else if ((dynamicPct[wealthEl] || 0) >= 24) {
      primaryNeedEl = dmEl;
      secondaryNeedEl = resourceEl;
      cautionEl = wealthEl;
    } else {
      primaryNeedEl = resourceEl;
      secondaryNeedEl = dmEl;
      cautionEl = outputEl;
    }
  } else if (samePartyPct >= restrainThreshold) {
    fuyiCode = 'restrain';
    fuyiMode = '動態抑身（洩秀生財）';
    if ((dynamicPct[dmEl] || 0) >= 32) {
      primaryNeedEl = outputEl;
      secondaryNeedEl = wealthEl;
      cautionEl = resourceEl;
    } else {
      primaryNeedEl = wealthEl;
      secondaryNeedEl = powerEl;
      cautionEl = dmEl;
    }
  } else {
    fuyiCode = 'mediate';
    fuyiMode = climateNeedEl ? '調候通關（寒暖平衡）' : '中和流通（順勢發揮）';
    primaryNeedEl = climateNeedEl || (dynamicPct[wealthEl] < 16 ? wealthEl : outputEl);
    secondaryNeedEl = primaryNeedEl === lightestEl ? resourceEl : lightestEl;
    cautionEl = heaviestEl;
  }

  if (climateNeedEl && climateNeedEl !== primaryNeedEl && climateNeedEl !== cautionEl) {
    secondaryNeedEl = climateNeedEl;
  }

  const shiftDiff = samePartyPct - natalSame;
  const shiftDesc = shiftDiff >= 4
    ? `較原局底氣增旺 +${shiftDiff}%`
    : shiftDiff <= -4
      ? `較原局底氣減弱 ${shiftDiff}%`
      : '與原局強弱比例大體持平';

  const fuyiReason = `您的本命日主屬「${dmEl}」，原局自身底氣佔 ${natalSame}%；結合公開萬年曆當下歲運五行後，動態底氣調整為 ${samePartyPct}%（${shiftDesc}），整體氣候呈「${climateLabel}」。故此階段宜採【${fuyiMode}】：以「${primaryNeedEl}」行作核心助力、輔以「${secondaryNeedEl}」行調和順氣；「${cautionEl}」行佔比偏高（${dynamicPct[cautionEl]}%），凡事避開過度用力即可。`;

  return {
    dmEl,
    resourceEl,
    natalPct: bazi.energyPct,
    dynamicPct,
    samePartyPct,
    otherPartyPct,
    fuyiCode,
    fuyiMode,
    primaryNeedEl,
    secondaryNeedEl,
    cautionEl,
    heaviestEl,
    lightestEl,
    climateLabel,
    fuyiReason,
  };
}

// =====================================================================
// 四、切身數字長期評估（以本命原局所喜所缺為大方向，不洩漏內部合盤公式）
// =====================================================================
export function evaluateNumberSynergy(periodFuyi, numberAnalysis, natalFuyi = null) {
  if (!periodFuyi || !numberAnalysis) return null;

  // 長期號碼體質一律以「本命八字原局所喜所缺」為準，確保不隨流年搖擺
  const anchorFuyi = natalFuyi || periodFuyi;
  const numPrimary = numberAnalysis.primaryEl;
  const numSecondary = numberAnalysis.secondaryEl;
  const numSumEl = numberAnalysis.sumTailEl;
  const dmEl = anchorFuyi.dmEl;
  const resourceEl = anchorFuyi.resourceEl || getGeneratingEl(dmEl);

  // 1. 計算疊加此組切身數字後的最終三維五行分佈（對照當期歲運）
  const postNumberPct = {};
  const combinedRaw = {};
  ELEMENT_ORDER.forEach((el) => {
    const numBoost = (numberAnalysis.hetuElPct[el] || 0) * 0.1 + (el === numPrimary ? 6 : 0) + (el === numSumEl ? 4 : 0);
    combinedRaw[el] = (periodFuyi.dynamicPct[el] || 20) + numBoost;
  });
  const totalAfter = ELEMENT_ORDER.reduce((a, el) => a + combinedRaw[el], 0) || 100;
  ELEMENT_ORDER.forEach((el) => {
    postNumberPct[el] = Math.round((combinedRaw[el] / totalAfter) * 100);
  });

  const postSamePartyPct = clamp((postNumberPct[dmEl] || 0) + (postNumberPct[resourceEl] || 0), 8, 92);
  const postOtherPartyPct = 100 - postSamePartyPct;

  // 2. 內部以本命所喜所缺精算長期契合分數（58–96），不對外揭露加權規則
  const natalLightest = anchorFuyi.lightestEl;
  let score = 74;
  let relationTag = '平和相安';
  let relationHeadline = '';

  if (numPrimary === anchorFuyi.primaryNeedEl) {
    score += 16;
    relationTag = '本命核心喜用共振';
    relationHeadline = `這組號碼的長期磁場精準補進您本命最需要的「${anchorFuyi.primaryNeedEl}」行底氣，是越用越順的良善配置`;
  } else if (numPrimary === anchorFuyi.secondaryNeedEl || numPrimary === natalLightest) {
    score += 11;
    relationTag = '精準補足本命所缺';
    relationHeadline = `這組號碼有效補足您先天五行結構中相對偏弱的「${numPrimary}」行，有助於拉平長期起伏`;
  } else if (numPrimary === anchorFuyi.cautionEl) {
    score -= 12;
    relationTag = '與本命偏重五行重疊';
    relationHeadline = `這組號碼的能量與您本命原本就偏重的「${anchorFuyi.cautionEl}」行重疊，長期高頻使用較易放大疲憊感`;
  } else {
    const relToNeed = getElRelation(anchorFuyi.primaryNeedEl, numPrimary);
    if (relToNeed.code === 'resource') {
      score += 8;
      relationTag = '暗中生助本命喜用';
      relationHeadline = `這組號碼能默默滋養您本命最需要的「${anchorFuyi.primaryNeedEl}」行，屬於細水長流的穩健助力`;
    } else if (relToNeed.code === 'power') {
      score -= 8;
      relationTag = '略帶牽制宜調頻';
      relationHeadline = `這組號碼與您本命核心喜用略有磨合，建議透過日常五行正色柔化，或於方便時評估換號`;
    } else {
      score += 2;
      relationTag = '結構平和無沖';
      relationHeadline = `這組號碼與您的本命結構平和相安，沒有顯著沖剋，日常可安穩使用`;
    }
  }

  if ((numberAnalysis.hetuElPct[anchorFuyi.primaryNeedEl] || 0) >= 25) score += 4;
  if (numSecondary === anchorFuyi.primaryNeedEl || numSecondary === natalLightest) score += 3;
  score = clamp(score, 58, 96);

  let grade = '平穩可用';
  if (score >= 87) grade = '上佳共振';
  else if (score >= 80) grade = '良性助益';
  else if (score >= 72) grade = '平穩可用';
  else grade = '偏耗宜調';

  // 3. 明確「是否需要更換」三級篤定判語（永遠依據本命大方向，前後一致不反覆）
  let replaceVerdict;
  if (score >= 82) {
    replaceVerdict = {
      code: 'keep',
      badge: '安心沿用・無須更換',
      title: `這組${numberAnalysis.typeMeta.label}與您本命高度契合，請放心長期沿用`,
      desc: `依本命先天所喜所缺綜合評估達 ${score} 分，能長期穩定為您補氣護盤，完全不需要費心換號；日常配合下方建議正色，就能把這份優勢穩穩放大。`,
      color: '#1E5A34',
      bg: '#EDF7F0',
      border: '#8AB999',
    };
  } else if (score >= 72) {
    replaceVerdict = {
      code: 'tune',
      badge: '平穩可用・無須急換',
      title: `這組${numberAnalysis.typeMeta.label}整體平穩可用，無須急著更換`,
      desc: `依本命結構評估為 ${score} 分，屬於安穩無大礙的區間；平時搭配下方的「五行通關正色」與吉方微調即可順手使用。若日後剛好有換門號、搬家或換車的計畫，再趁機挑選 82 分以上的組合即可。`,
      color: '#7D5718',
      bg: '#FCF6E8',
      border: '#D4B475',
    };
  } else {
    replaceVerdict = {
      code: 'replace',
      badge: '建議評估更換或調頻',
      title: `這組${numberAnalysis.typeMeta.label}與本命所需略有落差，建議評估更換`,
      desc: `依本命結構評估為 ${score} 分，長期高頻使用容易覺得事倍功半或思緒偏累。若屬於可更換的手機門號、車牌或新租處，建議直接用本系統多試幾組候選號碼，優先挑出 82 分以上；若暫時不方便更換，請務必落實下方通關調頻法柔化。`,
      color: '#9A3426',
      bg: '#FDF0EE',
      border: '#DCA7A0',
    };
  }

  // 4. 具體說明這組數字「實際幫到我們哪一方面」與「要留意哪一點」
  const numRelToDm = getElRelation(dmEl, numPrimary);
  const palace = numberAnalysis.mainPalaceMeta;
  const helpByRole = {
    resource: { title: '貴人運與內心定力', desc: '在溝通協調與遇到卡關時，較容易遇見明理貴人指點，讓您思緒更清楚、少走冤枉路。' },
    same: { title: '自信氣場與行動底氣', desc: '能幫您穩住個人立場與抗壓性，面對競爭或談判時更有底氣，不容易被旁人牽著走。' },
    output: { title: '口才表達與創意變現', desc: '有助於提升個人魅力、專業說服力與客戶好感度，讓您的才華與服務更容易被看見。' },
    wealth: { title: '務實談判與財流進帳', desc: '強化對金錢與資源的敏銳度，利於業務報價、促成合作成交與累積實質收入。' },
    power: { title: '事業秩序與專業威信', desc: '能為您帶來規律與責任感，利於建立專業形象、管理團隊與對接正規大客戶。' },
  };
  const roleHelp = helpByRole[numRelToDm.code] || helpByRole.same;

  const helpAreas = [
    {
      title: `空間與磁場助力：${palace.domain}`,
      desc: `數列核心落位於洛書「${palace.num}${palace.gua}宮（${palace.dir}）」，在日常生活中特別有助於「${palace.role}」。`,
    },
    {
      title: `長期體質助力：${roleHelp.title}`,
      desc: `號碼主氣對您的本命形成「${numRelToDm.role}」滋養方向，${roleHelp.desc}`,
    },
  ];

  const watchOutPoint = score >= 80
    ? `本組號碼對您本命的長期助力相當鮮明，唯一提醒是在順風階段保持謙和與財務紀律，把累積下來的好運穩穩守住。`
    : numPrimary === anchorFuyi.cautionEl
      ? `因號碼主氣與您本命原本就偏重的五行同頻，日常高頻使用容易放大急躁感或額外花費，談重要合約與大筆金錢往來建議多留一天緩衝再拍板。`
      : `這組號碼雖無明顯沖剋，但對您本命最需要的「${anchorFuyi.primaryNeedEl}」行直接推力偏溫和，遇到重要轉折期宜搭配下方正色與方位借力。`;

  // 5. 科學和數合五行通關解法（依本命大方向定調）
  let bridgeEl = anchorFuyi.primaryNeedEl;
  let solutionLogic = '';
  if (numPrimary === anchorFuyi.cautionEl) {
    bridgeEl = getChildEl(anchorFuyi.cautionEl);
    solutionLogic = `針對這組數字與您本命偏重五行同頻的特性，依五行「相生通關」原理，我們取【${bridgeEl}】作為長期居中轉化的橋樑，把容易消耗心力的張力，溫和導引為推動事業與生活前進的穩健動能。`;
  } else if (score >= 80) {
    bridgeEl = anchorFuyi.primaryNeedEl;
    solutionLogic = `這組切身數字與您的本命結構相當契合，日常只要再以【${bridgeEl}】行正色與吉方輕輕呼應，就能把這份長期順風優勢放大到最大。`;
  } else {
    bridgeEl = anchorFuyi.primaryNeedEl;
    solutionLogic = `建議以您本命最核心的【${bridgeEl}】行作為長期生活調頻主軸，補足這組號碼在「${anchorFuyi.primaryNeedEl}」行上的力道，讓本命體質與切身數字彼此呼應、越用越順。`;
  }

  const colorInfo = FIVE_COLOR_INFO[bridgeEl] || { name: '大地明黃（土）', hex: '#B68A3E', desc: '厚實穩重' };
  const recommendDir = EL_DIR_MAP[bridgeEl] || '正東';
  const luckyTails = EL_LUCKY_TAILS[bridgeEl] || '3、8';
  const needManualUpgrade = score < 72;

  return {
    score,
    grade,
    relationTag,
    relationHeadline,
    postNumberPct,
    postSamePartyPct,
    postOtherPartyPct,
    replaceVerdict,
    helpAreas,
    watchOutPoint,
    bridgeEl,
    colorInfo,
    recommendDir,
    luckyTails,
    solutionLogic,
    needManualUpgrade,
  };
}

// =====================================================================
// 五、一生八步大運完整五行生剋 × 動態五行扶抑總覽
// =====================================================================
export function buildLifetimeDayunAnalysis(bazi, numberAnalysis, currentYear, natalFuyi = null) {
  const dmEl = bazi.dayMasterEl;
  const dmStem = bazi.dayMaster;
  const baseNatal = natalFuyi || evaluateDynamicFuyi(bazi);

  return bazi.dayunList.map((dy, idx) => {
    const fuyi = evaluateDynamicFuyi(bazi, { dayun: dy });
    const synergy = numberAnalysis ? evaluateNumberSynergy(fuyi, numberAnalysis, baseNatal) : null;

    const stemRel = getElRelation(dmEl, dy.stemEl);
    const branchRel = getElRelation(dmEl, dy.branchEl);

    const inter = analyzeInteractions([
      ...bazi.pillars,
      { label: '大運', stemIdx: dy.stemIdx, branchIdx: dy.branchIdx, stem: dy.stem, branch: dy.branch },
    ]);
    const dyBranchHits = inter.branchItems
      .filter((it) => it.text.includes('大運'))
      .map((it) => `${it.tag}（${it.text.split('：')[1] || it.text}）`);

    let score = 74;
    const isStemNeed = dy.stemEl === fuyi.primaryNeedEl || dy.stemEl === fuyi.secondaryNeedEl;
    const isBranchNeed = dy.branchEl === fuyi.primaryNeedEl || dy.branchEl === fuyi.secondaryNeedEl;
    const isStemCaution = dy.stemEl === fuyi.cautionEl;
    const isBranchCaution = dy.branchEl === fuyi.cautionEl;

    if (isBranchNeed) score += 10;
    if (isStemNeed) score += 6;
    if (isBranchCaution) score -= 7;
    if (isStemCaution) score -= 4;

    const goodHits = inter.branchItems.filter((it) => it.text.includes('大運') && it.tone === 'good').length;
    const warnHits = inter.branchItems.filter((it) => it.text.includes('大運') && it.tone === 'warn').length;
    score += goodHits * 3 - warnHits * 4;
    score = clamp(score, 62, 95);

    let decadeTag = '平穩耕耘運';
    if (score >= 85) decadeTag = '上佳順風運';
    else if (score >= 78) decadeTag = '穩步成局運';
    else if (score >= 70) decadeTag = '修整積累運';
    else decadeTag = '淬鍊守成運';

    const endYear = dy.startYear + 9;
    const isCurrent = currentYear >= dy.startYear && currentYear <= endYear;

    const shengKeLabel = `干「${dy.stem}${dy.stemEl}」${stemRel.role}・支「${dy.branch}${dy.branchEl}」${branchRel.role}`;
    const shengKeExplain = `這十年大運的天干「${dy.stem}（${dy.stemEl}）」對您的本命「${dmStem}${dmEl}」形成【${stemRel.label}（${stemRel.role}）】，${stemRel.desc}；地支「${dy.branch}（${dy.branchEl}）」則是這十年的底層大環境，屬【${branchRel.label}（${branchRel.role}）】，${branchRel.desc}。${dyBranchHits.length > 0 ? `與原局構成「${dyBranchHits.slice(0, 2).join('、')}」，代表這十年生活重心與事業角色容易迎來實質轉變。` : '與原局地支沒有劇烈沖激，十年步調相對平穩有序。'}`;

    const fuyiExplain = `【${fuyi.fuyiMode}】進入「${dy.pillar}」大運後，您的動態底氣佔比為 ${fuyi.samePartyPct}%（異黨 ${fuyi.otherPartyPct}%），氣候偏向「${fuyi.climateLabel}」。這十年最建議以「${fuyi.primaryNeedEl}」行貫穿事業與生活主軸、輔以「${fuyi.secondaryNeedEl}」行調和；「${fuyi.cautionEl}」行偏旺，行事放寬心態、不硬碰硬就最穩妥。`;

    const liunianSummaries = (dy.liunian || []).map((ln) => {
      const lnFuyi = evaluateDynamicFuyi(bazi, { dayun: dy, liunian: ln });
      const lnStemRel = getElRelation(dmEl, ln.stemEl);
      const lnBranchRel = getElRelation(dmEl, ln.branchEl);
      let lnScore = 74;
      if (ln.branchEl === lnFuyi.primaryNeedEl) lnScore += 9;
      else if (ln.branchEl === lnFuyi.secondaryNeedEl) lnScore += 5;
      else if (ln.branchEl === lnFuyi.cautionEl) lnScore -= 7;
      if (ln.stemEl === lnFuyi.primaryNeedEl) lnScore += 5;
      else if (ln.stemEl === lnFuyi.cautionEl) lnScore -= 4;
      lnScore = clamp(lnScore, 60, 96);

      return {
        year: ln.year,
        age: ln.age,
        pillar: `${ln.stem}${ln.branch}`,
        stemEl: ln.stemEl,
        branchEl: ln.branchEl,
        shortTG: ln.shortTG,
        score: lnScore,
        shengKeShort: `${lnStemRel.role}透・${lnBranchRel.role}支`,
        fuyiShort: `${lnFuyi.fuyiCode === 'support' ? '宜扶' : lnFuyi.fuyiCode === 'restrain' ? '宜抑' : '宜調'}・喜${lnFuyi.primaryNeedEl}`,
        primaryNeedEl: lnFuyi.primaryNeedEl,
        cautionEl: lnFuyi.cautionEl,
      };
    });

    return {
      index: idx,
      pillar: dy.pillar,
      stem: dy.stem,
      branch: dy.branch,
      stemEl: dy.stemEl,
      branchEl: dy.branchEl,
      tenGod: dy.tenGod,
      age: dy.age,
      startYear: dy.startYear,
      endYear,
      yearsRange: `${dy.startYear}–${endYear}`,
      isCurrent,
      score,
      decadeTag,
      shengKeLabel,
      shengKeExplain,
      fuyiMode: fuyi.fuyiMode,
      fuyiCode: fuyi.fuyiCode,
      primaryNeedEl: fuyi.primaryNeedEl,
      secondaryNeedEl: fuyi.secondaryNeedEl,
      cautionEl: fuyi.cautionEl,
      samePartyPct: fuyi.samePartyPct,
      fuyiExplain,
      numberFitScore: synergy?.score ?? null,
      numberFitGrade: synergy?.grade ?? '',
      liunianSummaries,
    };
  });
}

// =====================================================================
// 六、動態萬年曆：指定年度＋十二流月全維（抉擇・事業・財運・感情）推演
// =====================================================================
function findDayunForYear(bazi, year) {
  const match = bazi.dayunList.find((dy) => year >= dy.startYear && year <= dy.startYear + 9);
  if (match) return match;
  if (year < bazi.dayunList[0].startYear) return bazi.dayunList[0];
  return bazi.dayunList[bazi.dayunList.length - 1];
}

export function buildPerpetualYearAnalysis(bazi, numberAnalysis, targetYear, natalFuyi = null) {
  const year = Number(targetYear) || new Date().getFullYear();
  const baseNatal = natalFuyi || evaluateDynamicFuyi(bazi);
  const yStemIdx = mod10(year - 4);
  const yBranchIdx = mod12(year - 4);
  const yearObj = {
    year,
    stemIdx: yStemIdx,
    branchIdx: yBranchIdx,
    stem: STEMS[yStemIdx],
    branch: BRANCHES[yBranchIdx],
    pillar: `${STEMS[yStemIdx]}${BRANCHES[yBranchIdx]}`,
    zodiac: ZODIACS[yBranchIdx],
    stemEl: STEM_EL[yStemIdx],
    branchEl: BRANCH_EL[yBranchIdx],
    tenGod: getTenGodName(bazi.dayMasterIdx, yStemIdx),
  };

  const activeDayun = findDayunForYear(bazi, year);
  const yearFuyi = evaluateDynamicFuyi(bazi, { dayun: activeDayun, liunian: yearObj });
  const yearSynergy = evaluateNumberSynergy(yearFuyi, numberAnalysis, baseNatal);

  const yearInteractions = analyzeInteractions([
    ...bazi.pillars,
    { label: '大運', stemIdx: activeDayun.stemIdx, branchIdx: activeDayun.branchIdx, stem: activeDayun.stem, branch: activeDayun.branch },
    { label: '流年', stemIdx: yStemIdx, branchIdx: yBranchIdx, stem: yearObj.stem, branch: yearObj.branch },
  ]);

  const rawLiuyue = getLiuyueForYear(year, bazi.dayMasterIdx);
  const dmEl = bazi.dayMasterEl;
  const wealthEl = getControlledEl(dmEl);
  const powerEl = getControllerEl(dmEl);
  const outputEl = getChildEl(dmEl);
  const resourceEl = getGeneratingEl(dmEl);
  const spouseBranchIdx = bazi.pillars?.[2]?.branchIdx ?? 0;

  const months = rawLiuyue.map((ly, idx) => {
    const mStemIdx = Math.max(0, STEMS.indexOf(ly.stem));
    const mBranchIdx = Math.max(0, BRANCHES.indexOf(ly.branch));
    const monthObj = {
      ...ly,
      monthNum: idx + 1,
      stemIdx: mStemIdx,
      branchIdx: mBranchIdx,
      pillar: `${ly.stem}${ly.branch}`,
      tenGod: getTenGodName(bazi.dayMasterIdx, mStemIdx),
    };

    const fuyi = evaluateDynamicFuyi(bazi, {
      dayun: activeDayun,
      liunian: yearObj,
      liuyue: monthObj,
    });
    const synergy = evaluateNumberSynergy(fuyi, numberAnalysis, baseNatal);

    const isSpouseChong = (spouseBranchIdx + 6) % 12 === mBranchIdx;
    const liuhePairs = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
    const isSpouseHe = liuhePairs[spouseBranchIdx] === mBranchIdx;

    const baseSynDelta = Math.round(((synergy?.score || 75) - 75) * 0.35);
    const hitPrimary = ly.branchEl === fuyi.primaryNeedEl || ly.stemEl === fuyi.primaryNeedEl;
    const hitSecondary = ly.branchEl === fuyi.secondaryNeedEl || ly.stemEl === fuyi.secondaryNeedEl;
    const hitCaution = ly.branchEl === fuyi.cautionEl;

    let choiceScore = 75 + baseSynDelta + (hitPrimary ? 9 : hitSecondary ? 4 : 0) - (hitCaution ? 8 : 0);
    let careerScore = 75 + baseSynDelta + (ly.branchEl === powerEl || ly.branchEl === resourceEl ? 6 : 0) + (hitPrimary ? 7 : 0) - (hitCaution ? 6 : 0);
    let wealthScore = 74 + baseSynDelta + (ly.branchEl === wealthEl || ly.branchEl === outputEl ? 7 : 0) + (hitPrimary ? 7 : 0) - (hitCaution ? 7 : 0);
    let loveScore = 75 + Math.round(baseSynDelta * 0.6) + (isSpouseHe ? 10 : 0) - (isSpouseChong ? 9 : 0) + (hitPrimary ? 4 : 0) - (hitCaution ? 4 : 0);

    if (numberAnalysis) {
      if (numberAnalysis.primaryEl === wealthEl) wealthScore += 4;
      if (numberAnalysis.primaryEl === powerEl || numberAnalysis.primaryEl === resourceEl) careerScore += 4;
      if (numberAnalysis.oddCount === numberAnalysis.evenCount) loveScore += 3;
    }

    choiceScore = clamp(choiceScore, 58, 96);
    careerScore = clamp(careerScore, 58, 96);
    wealthScore = clamp(wealthScore, 58, 96);
    loveScore = clamp(loveScore, 58, 96);

    const overallScore = clamp(
      choiceScore * 0.26 + careerScore * 0.26 + wealthScore * 0.26 + loveScore * 0.22,
      58,
      96
    );

    let posture = '宜穩・按部就班';
    let badge = '平穩月';
    if (overallScore >= 85) { posture = '宜進・順勢成局'; badge = '旺運月'; }
    else if (overallScore >= 78) { posture = '宜展・穩步推進'; badge = '順遂月'; }
    else if (overallScore >= 70) { posture = '宜緩・審慎核對'; badge = '平實月'; }
    else { posture = '宜守・固本避鋒'; badge = '留意月'; }

    const domainList = [
      { key: 'career', name: '利事業', val: careerScore },
      { key: 'wealth', name: '利財運', val: wealthScore },
      { key: 'love', name: '利感情', val: loveScore },
      { key: 'choice', name: '利抉擇', val: choiceScore },
    ].sort((a, b) => b.val - a.val);

    const monthFocusTag = overallScore < 70 ? '宜守忌急' : domainList[0].name;

    return {
      ...monthObj,
      overallScore,
      choiceScore,
      careerScore,
      wealthScore,
      loveScore,
      posture,
      badge,
      monthFocusTag,
      isSpouseHe,
      isSpouseChong,
      fuyi,
      synergy,
    };
  });

  const avgScore = Math.round(months.reduce((a, m) => a + m.overallScore, 0) / months.length);
  const bestMonths = [...months].sort((a, b) => b.overallScore - a.overallScore).slice(0, 3);
  const cautionMonths = [...months].sort((a, b) => a.overallScore - b.overallScore).slice(0, 2);

  return {
    year,
    yearObj,
    activeDayun,
    yearFuyi,
    yearSynergy,
    yearInteractions,
    avgScore,
    bestMonths,
    cautionMonths,
    months,
  };
}

// =====================================================================
// 七、萬年曆指定日期精算（三維日課定位：擇日簽約／談事／約會檢核）
// =====================================================================
export function analyzePerpetualDate(year, month, day, bazi, numberAnalysis) {
  const sy = Number(year) || new Date().getFullYear();
  const sm = Math.min(12, Math.max(1, Number(month) || 1));
  const maxD = new Date(Date.UTC(sy, sm, 0)).getUTCDate();
  const sd = Math.min(maxD, Math.max(1, Number(day) || 1));

  const termsMap = getYearSolarTermsMap(sy);
  const almanac = getTongshuAlmanac(sy, sm, sd, termsMap);
  const activeDayun = findDayunForYear(bazi, sy);
  const baseNatal = evaluateDynamicFuyi(bazi);

  const dayObj = {
    stemIdx: almanac.dayStemIdx,
    branchIdx: almanac.dayBranchIdx,
    stem: STEMS[almanac.dayStemIdx],
    branch: BRANCHES[almanac.dayBranchIdx],
    stemEl: STEM_EL[almanac.dayStemIdx],
    branchEl: BRANCH_EL[almanac.dayBranchIdx],
    pillar: almanac.dayPillar,
  };

  const yStemIdx = mod10(sy - 4);
  const yBranchIdx = mod12(sy - 4);
  const yearObj = { stemEl: STEM_EL[yStemIdx], branchEl: BRANCH_EL[yBranchIdx] };

  const fuyi = evaluateDynamicFuyi(bazi, { dayun: activeDayun, liunian: yearObj, dayPillar: dayObj });
  const synergy = evaluateNumberSynergy(fuyi, numberAnalysis, baseNatal);

  const dayBranchMatchesNeed = dayObj.branchEl === fuyi.primaryNeedEl || dayObj.stemEl === fuyi.primaryNeedEl;
  const dayBranchCaution = dayObj.branchEl === fuyi.cautionEl;
  const natalDayBranch = bazi.pillars?.[2]?.branchIdx ?? 0;
  const clashNatalDay = (natalDayBranch + 6) % 12 === dayObj.branchIdx;

  let dayScore = 76 + (dayBranchMatchesNeed ? 10 : 0) - (dayBranchCaution ? 7 : 0) - (clashNatalDay ? 9 : 0);
  if (['成', '開', '定', '滿'].includes(almanac.jianChu?.name)) dayScore += 4;
  if (['破', '危', '閉'].includes(almanac.jianChu?.name)) dayScore -= 4;
  dayScore = clamp(dayScore, 56, 96);

  const dayVerdict = dayScore >= 84
    ? '上吉良日・利簽約推進與重要決定'
    : dayScore >= 75
      ? '平順吉日・利穩健洽談與日常開展'
      : dayScore >= 67
        ? '中性修整日・宜細核條款與柔和溝通'
        : '沖剋留意日・大事緩辦、以靜制動為宜';

  const bestHours = (almanac.twelveHours || [])
    .filter((h) => h.grade === '吉' && (h.branchIdx + 6) % 12 !== natalDayBranch)
    .slice(0, 2)
    .map((h) => `${h.pillar}時（${h.range}點）`);

  return {
    dateStr: `${sy} 年 ${sm} 月 ${sd} 日（星期${almanac.weekday}）`,
    lunarStr: `農曆 ${almanac.lunar.monthStr}${almanac.lunar.dayStr}`,
    dayPillar: almanac.dayPillar,
    dayEl: `${dayObj.stemEl}${dayObj.branchEl}`,
    jianChu: almanac.jianChu,
    dirs: almanac.dirs,
    clashNatalDay,
    dayScore,
    dayVerdict,
    bestHours,
    fuyi,
    synergy,
  };
}

// =====================================================================
// 八、主入口：一次產出完整三維排盤資料包
// =====================================================================
export function calculateZimoPerpetualSystem({
  birthYear,
  birthMonth,
  birthDay,
  shichen = 6,
  gender = 'female',
  digitsRaw,
  numberType = 'phone',
  targetYear,
  currentYear,
}) {
  const nowY = Number(currentYear) || new Date().getFullYear();
  const qYear = Number(targetYear) || nowY;

  const bazi = calculateFullBazi(birthYear, birthMonth, birthDay, shichen, gender, qYear);
  if (!bazi) return null;

  const numberAnalysis = analyzePersonalNumber(digitsRaw, numberType);
  if (!numberAnalysis) return null;

  // 先算出本命原局所喜所缺，作為整組切身數字長期評估的唯一大方向
  const natalFuyi = evaluateDynamicFuyi(bazi);
  const lifetimeDayun = buildLifetimeDayunAnalysis(bazi, numberAnalysis, nowY, natalFuyi);
  const yearAnalysis = buildPerpetualYearAnalysis(bazi, numberAnalysis, qYear, natalFuyi);

  const compactBirth = `${birthYear}${String(birthMonth).padStart(2, '0')}${String(birthDay).padStart(2, '0')}`;
  const gCode = gender === 'male' ? 'm' : 'f';
  const caseId = `${compactBirth}-${shichen}-${gCode}-${numberAnalysis.cleanDigits}`;

  return {
    caseId,
    compactBirth,
    birthInput: {
      year: Number(birthYear),
      month: Number(birthMonth),
      day: Number(birthDay),
      shichen: Number(shichen),
      gender: gender === 'male' ? 'male' : 'female',
    },
    currentYear: nowY,
    targetYear: qYear,
    bazi,
    natalFuyi,
    numberAnalysis,
    lifetimeDayun,
    yearAnalysis,
  };
}
