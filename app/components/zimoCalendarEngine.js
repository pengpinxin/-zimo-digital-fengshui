// 品心美學・動態萬年曆 × 五行生剋與互補平衡 × 切身數字全維排盤引擎（純確定性）
// 內部核心：五點位交叉推演（生肖五行、年命納音、陽曆生日和數、陰曆生日和數、本命日主），
//           自動判定「相生護身」「我剋為財」「互補平衡通關（不要換）」「我生洩氣」與「相剋受制（建議更換）」。
// 對外原則：保留洛書九宮格（方位與金木水火土依據），僅揭示五行生剋與互補平衡原理，絕不洩漏任何內部公式。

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
  solarToLunarExact,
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

// 洛書九宮標準定位資料（方位與金木水火土公開依據）
export const LUOSHU_PALACE_META = {
  1: { num: 1, gua: '坎', dir: '正北', el: '水', domain: '智慧潛流・事業根基', role: '主思緒謀略、靈活流動與暗中積累' },
  2: { num: 2, gua: '坤', dir: '西南', el: '土', domain: '包容承載・家宅人緣', role: '主關係滋養、務實合作與穩定後盾' },
  3: { num: 3, gua: '震', dir: '正東', el: '木', domain: '行動開創・突破先鋒', role: '主果斷啟動、事業開拓與向上成長' },
  4: { num: 4, gua: '巽', dir: '東南', el: '木', domain: '文昌名聲・柔和財路', role: '主口碑傳播、貴人流通與細水長財' },
  5: { num: 5, gua: '中', dir: '中宮', el: '土', domain: '全局中樞・核心定力', role: '主自我立場、統籌全局與承壓定心' },
  6: { num: 6, gua: '乾', dir: '西北', el: '金', domain: '貴人掌舵・事業格局', role: '主長上提攜、制度威信與高層決策' },
  7: { num: 7, gua: '兌', dir: '正西', el: '金', domain: '口才交際・悅澤成交', role: '主談判收口、情感互動與偏財機會' },
  8: { num: 8, gua: '艮', dir: '東北', el: '土', domain: '守成積累・不動財庫', role: '主資產沉澱、止損盤整與穩步厚積' },
  9: { num: 9, gua: '離', dir: '正南', el: '火', domain: '聲望曝光・熱情開展', role: '主個人品牌、能見度展現與人際熱度' },
};

// 洛書九宮標準排列（上南9下北1、左東3右西7）
export const LUOSHU_GRID_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

// 六十甲子標準五行納音表（內部演算使用，絕不對外揭露）
const NAYIN_30 = [
  { name: '海中金', el: '金' }, { name: '爐中火', el: '火' }, { name: '大林木', el: '木' },
  { name: '路旁土', el: '土' }, { name: '劍鋒金', el: '金' }, { name: '山頭火', el: '火' },
  { name: '澗下水', el: '水' }, { name: '城頭土', el: '土' }, { name: '白蠟金', el: '金' },
  { name: '楊柳木', el: '木' }, { name: '泉中水', el: '水' }, { name: '屋上土', el: '土' },
  { name: '霹靂火', el: '火' }, { name: '松柏木', el: '木' }, { name: '長流水', el: '水' },
  { name: '沙中金', el: '金' }, { name: '山下火', el: '火' }, { name: '平地木', el: '木' },
  { name: '壁上土', el: '土' }, { name: '金箔金', el: '金' }, { name: '覆燈火', el: '火' },
  { name: '天河水', el: '水' }, { name: '大驛土', el: '土' }, { name: '釵釧金', el: '金' },
  { name: '桑柘木', el: '木' }, { name: '大溪水', el: '水' }, { name: '沙中土', el: '土' },
  { name: '天上火', el: '火' }, { name: '石榴木', el: '木' }, { name: '大海水', el: '水' },
];

const EL_CYCLE = ['木', '火', '土', '金', '水'];
const STEM_EL = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const STEM_YANG = [true, false, true, false, true, false, true, false, true, false];
const BRANCH_EL = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

// 河圖先天五行（1,6水 / 2,7火 / 3,8木 / 4,9金 / 5,0土）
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

function mod10(n) {
  return ((n % 10) + 10) % 10;
}

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function calcDigitalRootFromStr(numStr) {
  const digits = String(numStr || '').replace(/[^0-9]/g, '');
  if (!digits) return 5;
  const total = digits.split('').reduce((sum, ch) => sum + Number(ch), 0);
  return total === 0 ? 5 : ((total - 1) % 9) + 1;
}

export function getNayinByPillar(stemIdx, branchIdx) {
  const s = mod10(stemIdx);
  const b = mod12(branchIdx);
  const idx60 = ((s * 6 - b * 5) % 60 + 60) % 60;
  return NAYIN_30[Math.floor(idx60 / 2)] || { name: '海中金', el: '金' };
}

export function getElRelation(baseEl, targetEl) {
  const b = EL_CYCLE.indexOf(baseEl);
  const t = EL_CYCLE.indexOf(targetEl);
  if (b < 0 || t < 0) return { code: 'same', label: '比和', role: '比劫', desc: '同氣相助' };
  const diff = (t - b + 5) % 5;
  if (diff === 0) return { code: 'same', label: '同氣比和', role: '比劫', desc: '增強主體底氣與並行助力' };
  if (diff === 1) return { code: 'output', label: '我生洩氣', role: '食傷', desc: '主才華與心力輸出，過多則易操勞耗神' };
  if (diff === 2) return { code: 'wealth', label: '我剋為財', role: '財星', desc: '主務實掌握資源、推動成交與財務收穫' };
  if (diff === 3) return { code: 'power', label: '相剋受制', role: '官殺', desc: '主外在壓力、小人是非與財務破耗考驗' };
  return { code: 'resource', label: '相生護身', role: '印星', desc: '主貴人護持、思緒清明與長遠根基滋養' };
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
// 內部核心：五點位五行與互補平衡模型（絕不對外洩漏計算來源）
// 五點位：年命納音(0.25) ＋ 生肖(0.22) ＋ 陽曆生日和數(0.19) ＋ 陰曆生日和數(0.19) ＋ 本命日主(0.15)
// 自動偵測陰陽生日不同或五點位內部的五行相剋點，找出精準的「互補通關五行」
// =====================================================================
function computeFivePointOrigin(birthYear, birthMonth, birthDay, bazi) {
  const yearPillar = bazi.pillars?.[0] || { stemIdx: 0, branchIdx: 0 };
  const yearNayin = getNayinByPillar(yearPillar.stemIdx, yearPillar.branchIdx);
  const nayinEl = yearNayin.el;
  const zodiacEl = BRANCH_EL[yearPillar.branchIdx] || bazi.dayMasterEl;
  const dmEl = bazi.dayMasterEl;

  // 陽曆生日全碼和數歸一 → 河圖先天五行（例：19650602 → 29 → 2 → 火）
  const solarStr = `${birthYear}${String(birthMonth).padStart(2, '0')}${String(birthDay).padStart(2, '0')}`;
  const solarRoot = calcDigitalRootFromStr(solarStr);
  const solarEl = HETU_EL_BY_DIGIT[solarRoot] || nayinEl;

  // 陰曆生日全碼和數歸一 → 河圖先天五行（例：19650503 → 29 → 2 → 火）
  const lunarObj = solarToLunarExact(birthYear, birthMonth, birthDay);
  const lunarMonthNum = Number(String(lunarObj?.monthKey || '1-0').split('-')[0]) || 1;
  const lunarStr = `${lunarObj?.lunarYear || birthYear}${String(lunarMonthNum).padStart(2, '0')}${String(lunarObj?.day || 1).padStart(2, '0')}`;
  const lunarRoot = calcDigitalRootFromStr(lunarStr);
  const lunarEl = HETU_EL_BY_DIGIT[lunarRoot] || nayinEl;

  const tracks = [
    { key: 'nayin', el: nayinEl, w: 0.25 },
    { key: 'zodiac', el: zodiacEl, w: 0.22 },
    { key: 'solar', el: solarEl, w: 0.19 },
    { key: 'lunar', el: lunarEl, w: 0.19 },
    { key: 'dm', el: dmEl, w: 0.15 },
  ];

  const weights = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  tracks.forEach((tr) => {
    weights[tr.el] = (weights[tr.el] || 0) + tr.w;
  });

  const sorted = [...ELEMENT_ORDER].sort((a, b) => weights[b] - weights[a]);
  const coreEl = sorted[0];
  const secondaryCoreEl = weights[sorted[1]] > 0 ? sorted[1] : coreEl;
  const distinctEls = ELEMENT_ORDER.filter((el) => weights[el] > 0);
  const isMixedBirth = solarEl !== lunarEl || distinctEls.length >= 3;

  // 偵測五點位內部是否存在五行相剋（例：陽曆水 vs 陰曆火、生肖金 vs 納音木），並算出「通關互補五行」
  const internalClashes = [];
  for (let i = 0; i < distinctEls.length; i += 1) {
    for (let j = 0; j < distinctEls.length; j += 1) {
      if (i === j) continue;
      const attacker = distinctEls[i];
      const victim = distinctEls[j];
      if (getElRelation(victim, attacker).code === 'power') {
        const bridge = getChildEl(attacker); // attacker 生 bridge、bridge 生 victim
        const severity = Number((weights[attacker] + weights[victim]).toFixed(2));
        internalClashes.push({ attacker, victim, bridge, severity });
      }
    }
  }
  internalClashes.sort((a, b) => b.severity - a.severity);

  // 建立通關互補表：若某五行能化解內部相剋，記錄它對應化解的相剋對
  const bridgeMap = {};
  internalClashes.forEach((c) => {
    if (!bridgeMap[c.bridge]) bridgeMap[c.bridge] = c;
  });

  return {
    coreEl,
    secondaryCoreEl,
    distinctEls,
    isMixedBirth,
    weights,
    tracks,
    internalClashes,
    bridgeMap,
  };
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
    label: '尚未解鎖（付款後立即開啟完整解盤、九宮定位與圖卡下載）',
    shortLabel: '未解鎖',
  };
}

export function isYearAllowedByTier(year, planKey, currentYear, birthYear = 1980) {
  if (!planKey || planKey === 'free') return false;
  const win = getCalendarAccessWindow(planKey, currentYear, birthYear);
  const y = Number(year);
  return y >= win.minYear && y <= win.maxYear;
}

// =====================================================================
// 二、切身數字洛書九宮定位解析（保留九宮方位與五行，不揭露計算步驟）
// =====================================================================
export function analyzePersonalNumber(digitsRaw, numberType = 'phone') {
  const cleanDigits = String(digitsRaw || '').replace(/[^0-9]/g, '').slice(0, 24);
  if (!cleanDigits) return null;

  const typeMeta = PERSONAL_NUMBER_TYPES.find((t) => t.key === numberType) || PERSONAL_NUMBER_TYPES[0];
  const arr = cleanDigits.split('').map((c) => Number(c));
  const len = arr.length;
  const totalSum = arr.reduce((a, b) => a + b, 0);

  // 內部合數定位（例：0922802338 → 37 → 1坎水；前台僅呈現九宮主落位與五行，絕不外洩算式）
  const digitalRoot = totalSum === 0 ? 5 : ((totalSum - 1) % 9) + 1;
  const mainPalaceMeta = LUOSHU_PALACE_META[digitalRoot];
  const primaryEl = mainPalaceMeta.el;

  const hetuElCounts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  let oddCount = 0;
  let evenCount = 0;
  const activeSet = new Set();

  arr.forEach((d) => {
    hetuElCounts[HETU_EL_BY_DIGIT[d]] += 1;
    if (d % 2 === 1) oddCount += 1;
    else evenCount += 1;
    activeSet.add(d === 0 ? 5 : d);
  });

  const hetuElPct = {};
  let coveredElCount = 0;
  ELEMENT_ORDER.forEach((el) => {
    hetuElPct[el] = Math.round((hetuElCounts[el] / len) * 100);
    if (hetuElCounts[el] > 0) coveredElCount += 1;
  });

  const luoshuPalaces = LUOSHU_GRID_ORDER.map((num) => {
    const meta = LUOSHU_PALACE_META[num];
    return {
      ...meta,
      isMainSumPalace: num === digitalRoot,
    };
  });

  const oddPct = Math.round((oddCount / len) * 100);
  const evenPct = 100 - oddPct;
  const elCoveragePct = Math.round((coveredElCount / 5) * 100);
  const activePalaceCount = activeSet.size;
  const palaceCoveragePct = Math.round((activePalaceCount / 9) * 100);
  const yinYangBalance = clamp(100 - Math.abs(oddPct - evenPct), 40, 100);
  const stabilityIndex = clamp(Math.round(yinYangBalance * 0.55 + elCoveragePct * 0.45), 55, 96);

  return {
    cleanDigits,
    numberType: typeMeta.key,
    typeMeta,
    len,
    digitalRoot,
    mainPalaceMeta,
    primaryEl,
    hetuElPct,
    luoshuPalaces,
    oddCount,
    evenCount,
    scientificStats: {
      sampleLength: len,
      oddPct,
      evenPct,
      yinYangBalance,
      coveredElCount,
      elCoveragePct,
      activePalaceCount,
      palaceCoveragePct,
      stabilityIndex,
    },
  };
}

// =====================================================================
// 三、動態五行扶抑與調候精密運算核心（公開萬年曆大運／流年／流月動態）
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
  };
}

// =====================================================================
// 四、核心合盤：五點位五行生剋 ＋ 互補平衡通關判定（零公式外洩）
// 1. 陰陽結構不一致且號碼剛好扮演「互補通關（如水生木、木生火）」→ 互補平衡・無須更換！
// 2. 多數點位一致受剋（如全火遇水→水剋火）→ 五行相剋・強烈建議更換！
// =====================================================================
export function evaluateNumberSynergy(periodFuyi, numberAnalysis, fivePointOrigin) {
  if (!periodFuyi || !numberAnalysis || !fivePointOrigin) return null;

  const numEl = numberAnalysis.primaryEl;
  const mainP = numberAnalysis.mainPalaceMeta;
  const typeLabel = numberAnalysis.typeMeta.label;
  const coreEl = fivePointOrigin.coreEl;

  // 彙整五點位對此號碼五行的生剋權重
  const relWeights = { resource: 0, wealth: 0, same: 0, output: 0, power: 0 };
  let hurtTargetEl = coreEl;
  let maxHurtW = 0;

  fivePointOrigin.tracks.forEach((tr) => {
    const r = getElRelation(tr.el, numEl).code;
    relWeights[r] = (relWeights[r] || 0) + tr.w;
    if (r === 'power' && tr.w >= maxHurtW) {
      maxHurtW = tr.w;
      hurtTargetEl = tr.el;
    }
  });

  const powerW = relWeights.power;
  const goodW = relWeights.resource + relWeights.wealth + relWeights.same;
  const outputW = relWeights.output;

  // 檢查是否命中「互補平衡・通關化解」（化解先天結構內部相剋，且不嚴重反剋核心）
  const matchedBridge = fivePointOrigin.bridgeMap[numEl] || null;
  const isTrueBridgeBalance = Boolean(matchedBridge) && powerW < 0.44;
  // 或屬陰陽多元結構、且號碼無明顯相剋並平衡生助（互補平衡）
  const isSoftComplement = !isTrueBridgeBalance && fivePointOrigin.isMixedBirth && powerW <= 0.19 && goodW >= 0.46 && relWeights.resource >= 0.18 && (relWeights.wealth > 0 || relWeights.same > 0);

  let score = 74;
  if (isTrueBridgeBalance) {
    score = clamp(87 + Math.round((goodW - powerW) * 8), 85, 95);
  } else if (powerW >= 0.50) {
    // 壓倒性相剋（例：1965乙巳火＋陰陽生日皆火 vs 屬水手機 → 100%水剋火）
    score = clamp(58 - Math.round((powerW - 0.50) * 12), 52, 59);
  } else if (powerW >= 0.24) {
    // 明顯偏剋牽制
    score = clamp(68 - Math.round(powerW * 16), 59, 67);
  } else if (isSoftComplement) {
    score = clamp(83 + Math.round(goodW * 10), 83, 92);
  } else if (goodW >= 0.55) {
    score = clamp(82 + Math.round(goodW * 13), 82, 95);
  } else {
    score = clamp(74 - Math.round(outputW * 10), 64, 78);
  }

  // 為洛書九宮格計算各五行的生剋定位標籤（解鎖後顯示在九宮格內，與結論 100% 同步）
  const palaceElStatus = {};
  ELEMENT_ORDER.forEach((el) => {
    let pW = 0;
    let rW = 0;
    let wW = 0;
    let sW = 0;
    fivePointOrigin.tracks.forEach((tr) => {
      const code = getElRelation(tr.el, el).code;
      if (code === 'power') pW += tr.w;
      else if (code === 'resource') rW += tr.w;
      else if (code === 'wealth') wW += tr.w;
      else if (code === 'same') sW += tr.w;
    });
    if (fivePointOrigin.bridgeMap[el] && pW < 0.44) {
      palaceElStatus[el] = { code: 'bridge', label: '互補通關', bg: '#1F6B43', fg: '#FCF9F3' };
    } else if (pW >= 0.34) {
      palaceElStatus[el] = { code: 'clash', label: '相剋宜避', bg: '#9A3426', fg: '#FCF9F3' };
    } else if (rW >= 0.34) {
      palaceElStatus[el] = { code: 'support', label: '相生護身', bg: '#24613B', fg: '#FCF9F3' };
    } else if (wW >= 0.34) {
      palaceElStatus[el] = { code: 'wealth', label: '我剋旺財', bg: '#855E1E', fg: '#FCF9F3' };
    } else if (sW >= 0.45) {
      palaceElStatus[el] = { code: 'same', label: '同氣比和', bg: '#4A3528', fg: '#FCF9F3' };
    } else {
      palaceElStatus[el] = null;
    }
  });

  // 產出對外「五行生剋／互補平衡原理」與「是否需要更換」結論（絕不洩漏計算來源）
  let principleLabel = '';
  let principleExplain = '';
  let bridgeEl = getGeneratingEl(coreEl);
  let solutionLogic = '';
  let helpAreas = [];
  let watchOutPoint = '';
  let replaceVerdict = null;

  if (isTrueBridgeBalance) {
    const { attacker, victim } = matchedBridge;
    bridgeEl = numEl;
    principleLabel = `${attacker}生${numEl}・${numEl}生${victim}（互補平衡）`;
    principleExplain = `依五行生剋與互補平衡原理，您的先天五行結構中原本存在【${attacker}與${victim}】兩股力量的拉扯；而這組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，恰好引進最珍貴的【${numEl}】行居中通關（${attacker}生${numEl}、${numEl}生${victim}），把原本的內耗轉化為生生不息的順暢氣場。這是極難得的「互補平衡」配置，切勿輕易更換！`;
    solutionLogic = `這組號碼已經完美扮演了您先天結構中的「通關貴人」角色；日常只要順著【${numEl}】行正色與「${EL_DIR_MAP[numEl]}」吉方溫和呼應，便能讓這股互補平衡的保護力長久穩定發揮。`;

    replaceVerdict = {
      code: 'keep',
      badge: '互補平衡・無須更換',
      principleBadge: `五行互補原理：${principleLabel}`,
      title: `這組${typeLabel}正好達成「互補平衡・居中通關」，請安心沿用不要換`,
      desc: principleExplain,
      color: '#1E5A34',
      bg: '#EDF7F0',
      border: '#8AB999',
    };

    helpAreas = [
      {
        title: `五行互補助力：${attacker}生${numEl}・${numEl}生${victim}（化解矛盾・轉危為安）`,
        desc: `能替您中和先天的情緒張力與外在磨合，在關鍵洽談、人際合作與家庭相處中發揮極佳的潤滑作用，把原本容易卡關的事順利化開。`,
      },
      {
        title: `洛書方位助力：${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.domain}）`,
        desc: `空間能量特別有助於「${mainP.role}」，讓您在複雜環境中依然能穩住節奏、累積長遠福報。`,
      },
    ];

    watchOutPoint = `屬於難得的互補平衡好號，千萬別因為一時好奇隨便換掉；維持既有節奏與穩健理財習慣，運勢自然越走越平順。`;
  } else if (powerW >= 0.50) {
    bridgeEl = getGeneratingEl(hurtTargetEl); // 如水剋火 → 取木通關（水生木、木生火）
    principleLabel = `${numEl}剋${hurtTargetEl}（相剋受制）`;
    principleExplain = `依五行生剋原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，與您的先天五行格局形成直接的【${numEl}剋${hurtTargetEl}】相剋結構。五行相剋代表磁場長期壓制衝撞，不僅難以聚財，高頻使用更容易招來外在壓力、小人算計、信任錯付與財務破耗。`;
    solutionLogic = `面對【${numEl}剋${hurtTargetEl}】的直接相剋壓力，依正統五行「貪生忘剋」通關原理，必須取【${bridgeEl}】作為居中化解之橋（${numEl}生${bridgeEl}、${bridgeEl}生${hurtTargetEl}），先柔化剋身阻力；並強烈建議儘早規劃更換與您五行相生、互補或我剋為財的良善組合。`;

    replaceVerdict = {
      code: 'replace',
      badge: '五行相剋・強烈建議更換',
      principleBadge: `五行生剋原理：${principleLabel}`,
      title: `這組${typeLabel}構成「${numEl}剋${hurtTargetEl}」相剋受制，強烈建議評估更換`,
      desc: principleExplain,
      color: '#9A3426',
      bg: '#FDF0EE',
      border: '#DCA7A0',
    };

    helpAreas = [
      {
        title: `五行生剋警示：${numEl}剋${hurtTargetEl}（防小人、是非與破財流失）`,
        desc: `號碼五行直接剋制您的本命根基，在人脈往來、合夥投資、借貸擔保與重大財務決策上，特別容易引來暗中掣肘、人情背叛或大額資金破耗，絕非生財之象。`,
      },
      {
        title: `洛書方位解析：${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）`,
        desc: `空間能量雖聚於「${mainP.domain}」，但因底層五行對您形成相剋，原本的動能容易轉化為奔波勞心、付出多而回收少的內耗。`,
      },
    ];

    watchOutPoint = `使用此組相剋號碼期間，務必遠離口頭承諾、盲目合夥、替人作保或大額借貸；建議直接在本系統多輸入幾組候選號碼比對，優先換成「${getGeneratingEl(hurtTargetEl)}生${hurtTargetEl}（相生護身）」或「${hurtTargetEl}剋${getControlledEl(hurtTargetEl)}（我剋為財）」的 84 分以上良善組合。`;
  } else if (powerW >= 0.24) {
    bridgeEl = getGeneratingEl(hurtTargetEl);
    principleLabel = `${numEl}剋${hurtTargetEl}（偏剋牽制）`;
    principleExplain = `依五行生剋原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，對您的先天五行結構存有【${numEl}剋${hurtTargetEl}】的相剋牽制。五行既有相剋缺口，便容易出現「表面熱鬧或看似有機會，實則辛苦難守、暗藏人際摩擦與漏財風險」的狀況。`;
    solutionLogic = `針對【${numEl}剋${hurtTargetEl}】的相剋牽制，依正統五行通關原理取【${bridgeEl}】居中轉化（${numEl}生${bridgeEl}、${bridgeEl}生${hurtTargetEl}），柔化壓制阻力；若屬於可替換的門號或車牌，亦建議擇機換成完全無剋或互補平衡的高分組合。`;

    replaceVerdict = {
      code: 'replace',
      badge: '偏剋牽制・建議調頻或更換',
      principleBadge: `五行生剋原理：${principleLabel}`,
      title: `這組${typeLabel}存有「${numEl}剋${hurtTargetEl}」相剋牽制，建議評估更換`,
      desc: principleExplain,
      color: '#9A3426',
      bg: '#FDF0EE',
      border: '#DCA7A0',
    };

    helpAreas = [
      {
        title: `五行生剋警示：${numEl}剋${hurtTargetEl}（防辛苦漏財與人際內耗）`,
        desc: `號碼五行對您的先天底蘊形成牽制，長期高頻使用容易覺得事倍功半、合作易生變數或錢財過手難留，凡涉及簽約與金錢往來務必多一道把關。`,
      },
      {
        title: `洛書方位解析：${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）`,
        desc: `空間能量落於「${mainP.domain}」，在尚未換號前，務必於日常生活中善用【${bridgeEl}】行正色與吉方居中通關緩衝。`,
      },
    ];

    watchOutPoint = `不建議用此組號碼主導高風險投資或大額合夥；日後換號時可先用本系統測試，鎖定 84 分以上完全無相剋之良善組合。`;
  } else if (isSoftComplement) {
    bridgeEl = numEl;
    principleLabel = `五行互補平衡（相生兼旺財）`;
    principleExplain = `依五行生剋與互補平衡原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，在您多元的先天五行結構中同時發揮了生助與平衡的作用，無顯著相剋拉扯，屬於「互補協調、穩健耐用」的良善配置，完全無須更換。`;
    solutionLogic = `這組號碼已能替您的日常氣場帶來均衡支撐；平時搭配【${bridgeEl}】行正色與「${EL_DIR_MAP[bridgeEl]}」吉方輕輕呼應，即可維持順暢安穩的運勢節奏。`;

    replaceVerdict = {
      code: 'keep',
      badge: '互補平衡・無須更換',
      principleBadge: `五行互補原理：${principleLabel}`,
      title: `這組${typeLabel}與您呈現「互補平衡」，請放心沿用無須更換`,
      desc: principleExplain,
      color: '#1E5A34',
      bg: '#EDF7F0',
      border: '#8AB999',
    };

    helpAreas = [
      {
        title: `五行互補助力：多維協調・穩住生活與財流節奏`,
        desc: `能同時照應貴人緣與實務執行力，減少大起大落的焦慮感，讓工作推進、人際互動與資金留存維持在安穩健康的區間。`,
      },
      {
        title: `洛書方位助力：${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.domain}）`,
        desc: `空間能量有助於「${mainP.role}」，長期使用越見平穩厚實。`,
      },
    ];

    watchOutPoint = `結構協調平穩，無須折騰換號；專注深耕本業並保持規律儲蓄，成果會日積月累顯現。`;
  } else if (getElRelation(coreEl, numEl).code === 'resource' || relWeights.resource >= Math.max(relWeights.wealth, relWeights.same, relWeights.output)) {
    bridgeEl = numEl;
    principleLabel = `${numEl}生${coreEl}（相生護身）`;
    principleExplain = `依五行生剋原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，與您的先天五行構成正統【${numEl}生${coreEl}】的相生護身格局。五行相生主源源不絕的滋養、貴人扶助與避煞護盤，是非常穩健且越用越順的上佳配置。`;
    solutionLogic = `這組號碼與您的先天五行呈現良善相生、毫無相剋之虞；日常只需再搭配【${bridgeEl}】行正色與「${EL_DIR_MAP[bridgeEl]}」吉方輕輕呼應，就能讓貴人運、專業口碑與內心定力持續加乘。`;

    replaceVerdict = {
      code: 'keep',
      badge: '相生護身・安心沿用',
      principleBadge: `五行生剋原理：${principleLabel}`,
      title: `這組${typeLabel}構成「${numEl}生${coreEl}」上佳相生，請放心長期沿用`,
      desc: principleExplain,
      color: '#1E5A34',
      bg: '#EDF7F0',
      border: '#8AB999',
    };

    helpAreas = [
      {
        title: `五行生剋助力：${numEl}生${coreEl}（貴人護持・穩步成事）`,
        desc: `號碼五行持續滋養您的元氣根基，日常聯絡與關鍵決策時更容易遇見明理貴人提點，幫您擋掉無謂干擾，讓事業與家庭根基越走越厚實。`,
      },
      {
        title: `洛書方位助力：${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.domain}）`,
        desc: `空間能量特別有助於「${mainP.role}」，讓好人緣與好口碑自然沉澱為長期資產。`,
      },
    ];

    watchOutPoint = `這組號碼整體結構相當優秀，完全無須更換；順風階段保持謙和與穩健理財紀律，福澤自然長久留存。`;
  } else if (getElRelation(coreEl, numEl).code === 'wealth' || relWeights.wealth >= Math.max(relWeights.same, relWeights.output)) {
    bridgeEl = getGeneratingEl(coreEl);
    principleLabel = `${coreEl}剋${numEl}（我剋為財）`;
    principleExplain = `依五行生剋原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，與您的先天五行構成正統【${coreEl}剋${numEl}・我剋為財】的旺財格局。代表您能穩穩駕馭這股磁場，將日常溝通與人脈往來轉化為具體進帳與資產留存。`;
    solutionLogic = `這組號碼屬於極佳的「我剋為財」招財配置；依五行「身旺方能任大財」之理，日常適量搭配【${bridgeEl}】行正色滋養自身底氣，能讓您賺得輕鬆且把財守得更牢。`;

    replaceVerdict = {
      code: 'keep',
      badge: '我剋為財・安心沿用',
      principleBadge: `五行生剋原理：${principleLabel}`,
      title: `這組${typeLabel}構成「${coreEl}剋${numEl}」旺財格局，請放心長期沿用`,
      desc: principleExplain,
      color: '#1E5A34',
      bg: '#EDF7F0',
      border: '#8AB999',
    };

    helpAreas = [
      {
        title: `五行生剋助力：${coreEl}剋${numEl}（務實招財・成交聚富）`,
        desc: `號碼五行精準對應您的財星維度，能強化商業嗅覺、業務成交力與資金留存度，非常適合商務洽談、客戶報價與事業開源。`,
      },
      {
        title: `洛書方位助力：${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.domain}）`,
        desc: `空間能量特別有助於「${mainP.role}」，讓辛苦付出的努力確實轉化為看得到的現金流。`,
      },
    ];

    watchOutPoint = `旺財磁場難能可貴，無須更換；記得落實儲蓄分帳與作息規律，別因業務忙碌透支體力即可。`;
  } else if (getElRelation(coreEl, numEl).code === 'same' || goodW >= outputW) {
    bridgeEl = coreEl;
    principleLabel = `${numEl}助${coreEl}（同氣比和）`;
    principleExplain = `依五行生剋原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，與您的先天五行構成【同氣比和】的穩健護盤結構。五行同氣無沖無剋，能強化您的個人底氣、立場定力與合作抗壓性，是相當安穩耐用的組合。`;
    solutionLogic = `這組號碼與您的先天五行同氣相安，沒有相剋壓力；日常可搭配【${bridgeEl}】或【${getChildEl(coreEl)}】行正色點綴，讓穩健底氣進一步化為順暢的財流與好人緣。`;

    replaceVerdict = {
      code: 'keep',
      badge: '同氣比和・安心沿用',
      principleBadge: `五行生剋原理：${principleLabel}`,
      title: `這組${typeLabel}與您「同氣比和」安穩護盤，請放心繼續使用`,
      desc: principleExplain,
      color: '#1E5A34',
      bg: '#EDF7F0',
      border: '#8AB999',
    };

    helpAreas = [
      {
        title: `五行生剋助力：同氣比和（穩固立場・增強底氣）`,
        desc: `能幫您穩住內心定力與專業氣場，在談判、管理或面對外界變數時更有主見，也容易凝聚理念合拍的合作夥伴。`,
      },
      {
        title: `洛書方位助力：${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.domain}）`,
        desc: `空間能量有助於「${mainP.role}」，適合穩紮穩打累積長期事業。`,
      },
    ];

    watchOutPoint = `同氣較旺時偶爾容易顯得堅持己見，與合作對象或家人溝通多留三分柔軟空間，就能收穫雙贏。`;
  } else {
    bridgeEl = getGeneratingEl(coreEl);
    principleLabel = `${coreEl}生${numEl}（我生洩氣）`;
    principleExplain = `依五行生剋原理，此組${typeLabel}落於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${numEl}）】，與您的先天五行偏向【${coreEl}生${numEl}・我生洩氣】。此結構沒有惡性相剋，但容易讓您事事親力親為、付出心力較多，屬於「平穩可用、惟須顧好元氣與回收」的類型。`;
    solutionLogic = `因號碼偏向向外輸出消耗元氣，依五行「母旺子相」補益原則，建議日常搭配【${bridgeEl}】行正色補回自身底氣；若未來有換號規劃，可趁機挑選與您五行相生、互補或我剋為財的 84 分以上組合。`;

    const heavyDrain = outputW >= 0.65;
    replaceVerdict = {
      code: heavyDrain ? 'replace' : 'tune',
      badge: heavyDrain ? '我生洩氣・建議調頻或更換' : '平穩可用・無須急換',
      principleBadge: `五行生剋原理：${principleLabel}`,
      title: heavyDrain
        ? `這組${typeLabel}呈「${coreEl}生${numEl}」較耗心力，建議調頻或擇機更換`
        : `這組${typeLabel}無相剋之虞、整體平穩可用，搭配正色補氣即可`,
      desc: principleExplain,
      color: heavyDrain ? '#9A3426' : '#7D5718',
      bg: heavyDrain ? '#FDF0EE' : '#FCF6E8',
      border: heavyDrain ? '#DCA7A0' : '#D4B475',
    };

    helpAreas = [
      {
        title: `五行生剋特徵：${coreEl}生${numEl}（利才華展現・惟防操勞過耗）`,
        desc: `利於專業表現、創意輸出與服務熱忱，但若過度無條件付出，容易出現「忙了很多卻身心俱疲、利潤回收偏慢」的感受。`,
      },
      {
        title: `洛書方位解析：${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.domain}）`,
        desc: `空間能量有助於「${mainP.role}」，做好界線與報價紀律就能轉為正向口碑。`,
      },
    ];

    watchOutPoint = `別把所有責任都往自己身上攬，該收的費用、該留的休息時間都要守住；搭配【${bridgeEl}】行正色補氣會明顯省力許多。`;
  }

  let grade = '平穩可用';
  if (score >= 88) grade = '上佳契合';
  else if (score >= 80) grade = '良性助益';
  else if (score >= 70) grade = '平穩可用';
  else grade = '相剋偏耗';

  // 三維動態能量分佈（供付費後儀表板呈現）
  const postNumberPct = {};
  const combinedRaw = {};
  ELEMENT_ORDER.forEach((el) => {
    const numBoost = (numberAnalysis.hetuElPct[el] || 0) * 0.08 + (el === numEl ? 10 : 0);
    combinedRaw[el] = (periodFuyi.dynamicPct[el] || 20) + numBoost;
  });
  const totalAfter = ELEMENT_ORDER.reduce((a, el) => a + combinedRaw[el], 0) || 100;
  ELEMENT_ORDER.forEach((el) => {
    postNumberPct[el] = Math.round((combinedRaw[el] / totalAfter) * 100);
  });

  const dmEl = periodFuyi.dmEl;
  const resourceEl = periodFuyi.resourceEl || getGeneratingEl(dmEl);
  const postSamePartyPct = clamp((postNumberPct[dmEl] || 0) + (postNumberPct[resourceEl] || 0), 8, 92);
  const postOtherPartyPct = 100 - postSamePartyPct;

  const colorInfo = FIVE_COLOR_INFO[bridgeEl] || { name: '大地明黃（土）', hex: '#B68A3E', desc: '厚實穩重' };
  const recommendDir = EL_DIR_MAP[bridgeEl] || '正東';
  const needManualUpgrade = score < 70;

  return {
    score,
    grade,
    numEl,
    coreEl,
    principleLabel,
    principleExplain,
    palaceElStatus,
    relationTag: principleLabel,
    relationHeadline: replaceVerdict.title,
    postNumberPct,
    postSamePartyPct,
    postOtherPartyPct,
    replaceVerdict,
    helpAreas,
    watchOutPoint,
    bridgeEl,
    colorInfo,
    recommendDir,
    solutionLogic,
    needManualUpgrade,
  };
}

// 輔助：計算任一干支元素對五點位本命五行的加權生剋分值（含互補通關加成，用於流年流月精準推算）
function scoreElementAgainstFivePoint(el, fivePointOrigin) {
  const map = { resource: 10, wealth: 8, same: 6, output: -2, power: -11 };
  let delta = 0;
  let pW = 0;
  fivePointOrigin.tracks.forEach((tr) => {
    const code = getElRelation(tr.el, el).code;
    delta += (map[code] || 0) * tr.w;
    if (code === 'power') pW += tr.w;
  });
  // 若該流年／流月五行恰好是先天的「互補通關五行」，給予順運通關加分
  if (fivePointOrigin.bridgeMap[el] && pW < 0.44) {
    delta += 7;
  }
  return delta;
}

// =====================================================================
// 五、一生八步大運完整五行生剋 × 動態五行扶抑總覽（五點位生剋全面貫穿）
// =====================================================================
export function buildLifetimeDayunAnalysis(bazi, numberAnalysis, currentYear, fivePointOrigin) {
  const dmEl = bazi.dayMasterEl;
  const dmStem = bazi.dayMaster;

  return bazi.dayunList.map((dy, idx) => {
    const fuyi = evaluateDynamicFuyi(bazi, { dayun: dy });
    const synergy = numberAnalysis ? evaluateNumberSynergy(fuyi, numberAnalysis, fivePointOrigin) : null;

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
    score += Math.round(scoreElementAgainstFivePoint(dy.branchEl, fivePointOrigin) * 0.85);
    score += Math.round(scoreElementAgainstFivePoint(dy.stemEl, fivePointOrigin) * 0.45);
    if (dy.branchEl === fuyi.primaryNeedEl) score += 5;
    if (dy.branchEl === fuyi.cautionEl) score -= 4;

    const goodHits = inter.branchItems.filter((it) => it.text.includes('大運') && it.tone === 'good').length;
    const warnHits = inter.branchItems.filter((it) => it.text.includes('大運') && it.tone === 'warn').length;
    score += goodHits * 3 - warnHits * 4;
    score = clamp(score, 60, 95);

    let decadeTag = '平穩耕耘運';
    if (score >= 85) decadeTag = '上佳順風運';
    else if (score >= 78) decadeTag = '穩步成局運';
    else if (score >= 70) decadeTag = '修整積累運';
    else decadeTag = '淬鍊守成運';

    const endYear = dy.startYear + 9;
    const isCurrent = currentYear >= dy.startYear && currentYear <= endYear;

    const shengKeLabel = `干「${dy.stem}${dy.stemEl}」${stemRel.role}・支「${dy.branch}${dy.branchEl}」${branchRel.role}`;
    const shengKeExplain = `這十年大運的天干「${dy.stem}（${dy.stemEl}）」對您的本命「${dmStem}${dmEl}」形成【${stemRel.label}（${stemRel.role}）】，${stemRel.desc}；地支「${dy.branch}（${dy.branchEl}）」則是這十年的底層大環境，屬【${branchRel.label}（${branchRel.role}）】，${branchRel.desc}。${dyBranchHits.length > 0 ? `與原局構成「${dyBranchHits.slice(0, 2).join('、')}」，代表這十年生活重心與事業角色容易迎來實質轉變。` : '與原局地支沒有劇烈沖激，十年步調相對平穩有序。'}`;

    const fuyiExplain = `【${fuyi.fuyiMode}】進入「${dy.pillar}」大運後，整體氣候偏向「${fuyi.climateLabel}」。這十年最建議以「${fuyi.primaryNeedEl}」行貫穿事業與生活主軸、輔以「${fuyi.secondaryNeedEl}」行調和；「${fuyi.cautionEl}」行偏旺，行事放寬心態、不硬碰硬就最穩妥。`;

    const liunianSummaries = (dy.liunian || []).map((ln) => {
      const lnFuyi = evaluateDynamicFuyi(bazi, { dayun: dy, liunian: ln });
      const lnStemRel = getElRelation(dmEl, ln.stemEl);
      const lnBranchRel = getElRelation(dmEl, ln.branchEl);

      let lnScore = 74;
      lnScore += Math.round(scoreElementAgainstFivePoint(ln.branchEl, fivePointOrigin) * 0.8);
      lnScore += Math.round(scoreElementAgainstFivePoint(ln.stemEl, fivePointOrigin) * 0.45);
      if (ln.branchEl === lnFuyi.primaryNeedEl) lnScore += 5;
      if (ln.branchEl === lnFuyi.cautionEl) lnScore -= 4;
      lnScore = clamp(lnScore, 58, 96);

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
// 六、公開萬年曆：指定年度＋十二流月全維推演（五點位生剋全面貫穿）
// =====================================================================
function findDayunForYear(bazi, year) {
  const match = bazi.dayunList.find((dy) => year >= dy.startYear && year <= dy.startYear + 9);
  if (match) return match;
  if (year < bazi.dayunList[0].startYear) return bazi.dayunList[0];
  return bazi.dayunList[bazi.dayunList.length - 1];
}

export function buildPerpetualYearAnalysis(bazi, numberAnalysis, targetYear, fivePointOrigin) {
  const year = Number(targetYear) || new Date().getFullYear();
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
  const yearSynergy = evaluateNumberSynergy(yearFuyi, numberAnalysis, fivePointOrigin);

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

  const yearOriginDelta = Math.round(
    scoreElementAgainstFivePoint(yearObj.branchEl, fivePointOrigin) * 0.4 +
    scoreElementAgainstFivePoint(yearObj.stemEl, fivePointOrigin) * 0.25
  );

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
    const synergy = evaluateNumberSynergy(fuyi, numberAnalysis, fivePointOrigin);

    const isSpouseChong = (spouseBranchIdx + 6) % 12 === mBranchIdx;
    const liuhePairs = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
    const isSpouseHe = liuhePairs[spouseBranchIdx] === mBranchIdx;

    const monthOriginDelta = Math.round(
      scoreElementAgainstFivePoint(ly.branchEl, fivePointOrigin) * 0.65 +
      scoreElementAgainstFivePoint(ly.stemEl, fivePointOrigin) * 0.35
    );
    const synScore = synergy?.score ?? 75;
    const baseSynDelta = Math.round((synScore - 75) * 0.22);

    const hitPrimary = ly.branchEl === fuyi.primaryNeedEl || ly.stemEl === fuyi.primaryNeedEl;
    const hitCaution = ly.branchEl === fuyi.cautionEl;

    let choiceScore = 75 + yearOriginDelta + monthOriginDelta + baseSynDelta + (hitPrimary ? 5 : 0) - (hitCaution ? 5 : 0);
    let careerScore = 75 + yearOriginDelta + monthOriginDelta + baseSynDelta + (ly.branchEl === powerEl || ly.branchEl === resourceEl ? 5 : 0) + (hitPrimary ? 4 : 0) - (hitCaution ? 4 : 0);
    let wealthScore = 74 + yearOriginDelta + monthOriginDelta + baseSynDelta + (ly.branchEl === wealthEl || ly.branchEl === outputEl ? 5 : 0) + (hitPrimary ? 4 : 0) - (hitCaution ? 5 : 0);
    let loveScore = 76 + Math.round((yearOriginDelta + monthOriginDelta) * 0.5) + (isSpouseHe ? 10 : 0) - (isSpouseChong ? 9 : 0) + (hitPrimary ? 3 : 0);

    if (synScore < 68) {
      wealthScore -= 6;
      choiceScore -= 5;
    }

    choiceScore = clamp(choiceScore, 52, 96);
    careerScore = clamp(careerScore, 54, 96);
    wealthScore = clamp(wealthScore, 52, 96);
    loveScore = clamp(loveScore, 56, 96);

    const overallScore = clamp(
      choiceScore * 0.26 + careerScore * 0.26 + wealthScore * 0.26 + loveScore * 0.22,
      52,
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
    const monthCoreRel = getElRelation(fivePointOrigin.coreEl, ly.branchEl);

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
      monthCoreRel,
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
export function analyzePerpetualDate(year, month, day, bazi, numberAnalysis, fivePointOrigin = null) {
  const sy = Number(year) || new Date().getFullYear();
  const sm = Math.min(12, Math.max(1, Number(month) || 1));
  const maxD = new Date(Date.UTC(sy, sm, 0)).getUTCDate();
  const sd = Math.min(maxD, Math.max(1, Number(day) || 1));

  const termsMap = getYearSolarTermsMap(sy);
  const almanac = getTongshuAlmanac(sy, sm, sd, termsMap);
  const activeDayun = findDayunForYear(bazi, sy);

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
  const synergy = fivePointOrigin ? evaluateNumberSynergy(fuyi, numberAnalysis, fivePointOrigin) : null;

  const dayBranchMatchesNeed = dayObj.branchEl === fuyi.primaryNeedEl || dayObj.stemEl === fuyi.primaryNeedEl;
  const dayBranchCaution = dayObj.branchEl === fuyi.cautionEl;
  const natalDayBranch = bazi.pillars?.[2]?.branchIdx ?? 0;
  const clashNatalDay = (natalDayBranch + 6) % 12 === dayObj.branchIdx;
  const dayOriginDelta = fivePointOrigin ? Math.round(scoreElementAgainstFivePoint(dayObj.branchEl, fivePointOrigin) * 0.5) : 0;

  let dayScore = 76 + dayOriginDelta + (dayBranchMatchesNeed ? 7 : 0) - (dayBranchCaution ? 5 : 0) - (clashNatalDay ? 9 : 0);
  if (['成', '開', '定', '滿'].includes(almanac.jianChu?.name)) dayScore += 4;
  if (['破', '危', '閉'].includes(almanac.jianChu?.name)) dayScore -= 4;
  dayScore = clamp(dayScore, 54, 96);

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

  // 內部五點位五行與互補平衡模型（不對外揭露計算來源）
  const fivePointOrigin = computeFivePointOrigin(birthYear, birthMonth, birthDay, bazi);
  const natalFuyi = evaluateDynamicFuyi(bazi);
  const lifetimeDayun = buildLifetimeDayunAnalysis(bazi, numberAnalysis, nowY, fivePointOrigin);
  const yearAnalysis = buildPerpetualYearAnalysis(bazi, numberAnalysis, qYear, fivePointOrigin);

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
    fivePointOrigin,
    natalFuyi,
    numberAnalysis,
    lifetimeDayun,
    yearAnalysis,
  };
}
