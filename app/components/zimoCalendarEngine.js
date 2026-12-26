// 品心美學・動態萬年曆 × 八字扶抑 × 切身數字科學和數全維排盤引擎（純確定性）
// 合參：原局八字月令氣候 × 十年大運流年流月動態扶抑 × 切身數字科學和數洛書九宮定位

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

// 紫墨全維萬年曆系統四階方案（價位與後端綠界同步）
export const ZIMO_PERPETUAL_PLANS = [
  {
    key: 'single',
    title: '單盤深度解鎖',
    duration: '看今年＋過去 1 年（永久保存）',
    scopeLabel: '今年與過去 1 年（共 2 年）',
    price: 880,
    badge: '回溯驗證',
    days: -1,
  },
  {
    key: 'month',
    title: '30 天通行',
    duration: '看前後 2 年・不限組數測算',
    scopeLabel: '前後 2 年（共 5 年萬年曆）',
    price: 1580,
    badge: '多組比對',
    days: 30,
  },
  {
    key: 'year',
    title: '年度訂閱通行',
    duration: '看前後 3 年・365 天隨時查',
    scopeLabel: '前後 3 年（共 7 年萬年曆）',
    price: 2880,
    badge: '推薦・$240/月',
    days: 365,
  },
  {
    key: 'lifetime',
    title: '終身全盤萬年曆',
    duration: '一生全盤萬年曆・永久免續費',
    scopeLabel: '一生全盤萬年曆（跨大運無限制）',
    price: 5880,
    badge: '終身旗艦',
    days: 0,
  },
];

// 切身數字類型選項（寫實具說服力）
export const PERSONAL_NUMBER_TYPES = [
  { key: 'phone', label: '手機號碼', short: '手機', desc: '日常高頻通話與人脈財流磁場，直接牽動事業溝通與現金進帳節奏。', placeholder: '例如：0912345678 或後四碼' },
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

// 洛書九宮視覺排列順序（上南9下北1、左東3右西7）
export const LUOSHU_GRID_ORDER = [4, 9, 2, 3, 5, 7, 8, 1, 6];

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

// 五行關係文字（相對於基準五行 baseEl）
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

// 取得某五行相生／通關五行
function getGeneratingEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 4) % 5]; // 生我者
}

function getChildEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 1) % 5]; // 我生者
}

function getControlledEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 2) % 5]; // 我剋者
}

function getControllerEl(el) {
  return EL_CYCLE[(EL_CYCLE.indexOf(el) + 3) % 5]; // 剋我者
}

// =====================================================================
// 一、四階萬年曆階梯權限規則（嚴格依老師規定）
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
      maxYear: cy,
      label: `單次解鎖權限：可查 ${Math.max(by, cy - 1)}–${cy} 年（今年與過去 1 年）`,
      shortLabel: '今年與過去 1 年',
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
// 二、切身數字科學和數 × 河圖五行 × 洛書九宮定位解析
// =====================================================================
export function analyzePersonalNumber(digitsRaw, numberType = 'phone') {
  const cleanDigits = String(digitsRaw || '').replace(/[^0-9]/g, '').slice(0, 24);
  if (!cleanDigits) return null;

  const typeMeta = PERSONAL_NUMBER_TYPES.find((t) => t.key === numberType) || PERSONAL_NUMBER_TYPES[0];
  const arr = cleanDigits.split('').map((c) => Number(c));
  const len = arr.length;
  const totalSum = arr.reduce((a, b) => a + b, 0);

  // 數位歸一合數（1..9；全0則歸5中宮）
  const digitalRoot = totalSum === 0 ? 5 : ((totalSum - 1) % 9) + 1;
  const tailDigit = totalSum % 10;

  // 前後段分半科學和數（看內在結構與後段收尾）
  const splitIdx = Math.max(1, Math.floor(len / 2));
  const frontArr = len === 1 ? arr : arr.slice(0, splitIdx);
  const backArr = len === 1 ? arr : arr.slice(splitIdx);
  const frontSum = frontArr.reduce((a, b) => a + b, 0);
  const backSum = backArr.reduce((a, b) => a + b, 0);
  const frontRoot = frontSum === 0 ? 5 : ((frontSum - 1) % 9) + 1;
  const backRoot = backSum === 0 ? 5 : ((backSum - 1) % 9) + 1;

  // 河圖先天五行統計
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
  ELEMENT_ORDER.forEach((el) => {
    hetuElPct[el] = Math.round((hetuElCounts[el] / len) * 100);
  });

  // 總合數尾數五行（河圖定體）與歸一合數洛書宮位（洛書致用）
  const sumTailEl = HETU_EL_BY_DIGIT[tailDigit];
  const mainPalaceMeta = LUOSHU_PALACE_META[digitalRoot];
  const frontPalaceMeta = LUOSHU_PALACE_META[frontRoot];
  const backPalaceMeta = LUOSHU_PALACE_META[backRoot];

  // 綜合權重計算此組數字的主導五行（總合數尾數 45% + 洛書歸一宮五行 35% + 單碼頻率 20%）
  const elScore = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  elScore[sumTailEl] += 45;
  elScore[mainPalaceMeta.el] += 35;
  ELEMENT_ORDER.forEach((el) => {
    elScore[el] += (hetuElPct[el] || 0) * 0.2;
  });

  const sortedEls = [...ELEMENT_ORDER].sort((a, b) => elScore[b] - elScore[a]);
  const primaryEl = sortedEls[0];
  const secondaryEl = sortedEls[1];

  // 九宮完整定位資料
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

  const formulaAudit = [
    `切身數字類別：【${typeMeta.label}】原碼「${cleanDigits}」（共 ${len} 碼）`,
    `科學總合數：${arr.join(' + ')} = ${totalSum}；尾數「${tailDigit}」依河圖歸屬【${sumTailEl}】行`,
    `數位歸一合數：${totalSum} → 歸一得「${digitalRoot}」，精準定位於洛書【${mainPalaceMeta.dir}・${mainPalaceMeta.gua}宮（${mainPalaceMeta.el}）】`,
    `前後段結構：前段和 ${frontSum}（歸一 ${frontRoot}${frontPalaceMeta.gua}）× 後段和 ${backSum}（歸一 ${backRoot}${backPalaceMeta.gua}）`,
    `陰陽奇偶比：陽奇 ${oddCount} ： 陰偶 ${evenCount}｜河圖生數 ${shengCount} ： 成數 ${chengCount}`,
    `綜合數理主導五行：【${primaryEl}】（輔以【${secondaryEl}】）`,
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
    formulaAudit,
  };
}

// =====================================================================
// 三、動態五行扶抑與調候精密運算核心（原局 × 大運 × 流年 × 流月）
// =====================================================================
export function evaluateDynamicFuyi(bazi, { dayun = null, liunian = null, liuyue = null, dayPillar = null } = {}) {
  const dmEl = bazi.dayMasterEl;
  const resourceEl = getGeneratingEl(dmEl);
  const outputEl = getChildEl(dmEl);
  const wealthEl = getControlledEl(dmEl);
  const powerEl = getControllerEl(dmEl);

  // 1. 取得原局基準能量（總和 100）
  const rawScores = {};
  ELEMENT_ORDER.forEach((el) => {
    rawScores[el] = Number(bazi.energyPct?.[el]) || 20;
  });

  // 2. 動態疊加大運、流年、流月、流日之五行權重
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

  // 3. 計算動態同黨（日主＋印星）與異黨（食傷＋財＋官殺）比例
  const samePartyPct = clamp((dynamicPct[dmEl] || 0) + (dynamicPct[resourceEl] || 0), 8, 92);
  const otherPartyPct = 100 - samePartyPct;

  // 4. 寒暖燥濕調候判斷（合參月令與當下流月）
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

  // 5. 找出當下最旺（過重）與最缺五行
  const sortedDynamic = [...ELEMENT_ORDER].sort((a, b) => dynamicPct[b] - dynamicPct[a]);
  const heaviestEl = sortedDynamic[0];
  const lightestEl = sortedDynamic[sortedDynamic.length - 1];

  // 6. 啟動動態五行扶抑判定
  let fuyiCode = 'balance';
  let fuyiMode = '中和順勢（守正穩進）';
  let primaryNeedEl = climateNeedEl || resourceEl;
  let secondaryNeedEl = dmEl;
  let cautionEl = heaviestEl;

  if (samePartyPct <= 41) {
    // 動態身偏弱 -> 啟動「扶身機制」
    fuyiCode = 'support';
    fuyiMode = '動態扶身（補益印比）';
    // 若官殺特別重，優先以印星化殺生身（通關兼扶身）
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
  } else if (samePartyPct >= 59) {
    // 動態身偏旺 -> 啟動「抑身洩秀機制」
    fuyiCode = 'restrain';
    fuyiMode = '動態抑身（洩秀生財）';
    if ((dynamicPct[dmEl] || 0) >= 32) {
      primaryNeedEl = outputEl; // 旺極宜洩秀
      secondaryNeedEl = wealthEl;
      cautionEl = resourceEl;
    } else {
      primaryNeedEl = wealthEl; // 印重宜財破印或食傷吐秀
      secondaryNeedEl = powerEl;
      cautionEl = dmEl;
    }
  } else {
    // 中和區間 -> 以「調候與通關」為最高原則
    fuyiCode = 'mediate';
    fuyiMode = climateNeedEl ? '調候通關（寒暖平衡）' : '中和流通（順勢發揮）';
    primaryNeedEl = climateNeedEl || (dynamicPct[wealthEl] < 16 ? wealthEl : outputEl);
    secondaryNeedEl = primaryNeedEl === lightestEl ? resourceEl : lightestEl;
    cautionEl = heaviestEl;
  }

  // 若調候非常急迫且與主需不同，置於輔助位
  if (climateNeedEl && climateNeedEl !== primaryNeedEl && climateNeedEl !== cautionEl) {
    secondaryNeedEl = climateNeedEl;
  }

  const natalSame = Number(bazi.samePartyPct) || 50;
  const shiftDiff = samePartyPct - natalSame;
  const shiftDesc = shiftDiff >= 4
    ? `較原局同黨增旺 +${shiftDiff}%`
    : shiftDiff <= -4
      ? `較原局同黨減弱 ${shiftDiff}%`
      : '與原局強弱比例大體持平';

  const fuyiReason = `日主屬「${dmEl}」，原局同黨佔 ${natalSame}%；計入當下歲運五行生剋後，動態同黨比例為 ${samePartyPct}%（${shiftDesc}），且「${climateLabel}」。故此時動態扶抑機制判定為【${fuyiMode}】：最喜「${primaryNeedEl}」行主導調和，輔以「${secondaryNeedEl}」行流通氣脈；當下「${cautionEl}」行佔比偏高（${dynamicPct[cautionEl]}%），凡事宜避其鋒芒。`;

  return {
    dmEl,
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
// 四、科學和數合八字五行共振與通關解法引擎
// =====================================================================
export function evaluateNumberSynergy(fuyi, numberAnalysis) {
  if (!fuyi || !numberAnalysis) return null;

  const numPrimary = numberAnalysis.primaryEl;
  const numSecondary = numberAnalysis.secondaryEl;
  const numSumEl = numberAnalysis.sumTailEl;

  // 計算疊加此組切身數字後的最終三維五行分佈（數字佔約 14% 環境調頻權重）
  const postNumberPct = {};
  const combinedRaw = {};
  ELEMENT_ORDER.forEach((el) => {
    const numBoost = (numberAnalysis.hetuElPct[el] || 0) * 0.1 + (el === numPrimary ? 6 : 0) + (el === numSumEl ? 4 : 0);
    combinedRaw[el] = (fuyi.dynamicPct[el] || 20) + numBoost;
  });
  const totalAfter = ELEMENT_ORDER.reduce((a, el) => a + combinedRaw[el], 0) || 100;
  ELEMENT_ORDER.forEach((el) => {
    postNumberPct[el] = Math.round((combinedRaw[el] / totalAfter) * 100);
  });

  // 評估契合度分數（56–96）
  let score = 74;
  let relationTag = '中性平穩';
  let relationHeadline = '';

  if (numPrimary === fuyi.primaryNeedEl) {
    score += 16;
    relationTag = '核心喜用共振';
    relationHeadline = `和數主導五行【${numPrimary}】精準命中當下第一喜用，形成強力扶助磁場`;
  } else if (numPrimary === fuyi.secondaryNeedEl || numSumEl === fuyi.primaryNeedEl) {
    score += 11;
    relationTag = '良性輔助增益';
    relationHeadline = `和數五行【${numPrimary}】有效呼應當下輔助所需，能為運勢帶來穩健助力`;
  } else if (numPrimary === fuyi.cautionEl) {
    score -= 12;
    relationTag = '偏重宜化通關';
    relationHeadline = `和數五行【${numPrimary}】與當下偏重之「${fuyi.cautionEl}」重疊，易放大該段時間的壓力或耗神`;
  } else {
    const relToNeed = getElRelation(fuyi.primaryNeedEl, numPrimary);
    if (relToNeed.code === 'resource') {
      score += 7;
      relationTag = '暗中生助喜用';
      relationHeadline = `和數五行【${numPrimary}】能生旺當下所需之「${fuyi.primaryNeedEl}」，屬細水長流的間接助力`;
    } else if (relToNeed.code === 'power') {
      score -= 8;
      relationTag = '輕微牽制須調';
      relationHeadline = `和數五行【${numPrimary}】略微牽制當下所需之「${fuyi.primaryNeedEl}」，宜搭配通關正色柔化`;
    } else {
      score += 2;
      relationTag = '平和無沖';
      relationHeadline = `和數五行【${numPrimary}】與當下動態氣場平和相安，無顯著衝突`;
    }
  }

  // 檢視數字中是否含有當下喜用五行作為加分
  const needPresence = numberAnalysis.hetuElPct[fuyi.primaryNeedEl] || 0;
  if (needPresence >= 25) score += 4;
  if (numSecondary === fuyi.primaryNeedEl || numSecondary === fuyi.secondaryNeedEl) score += 3;

  score = clamp(score, 56, 96);

  let grade = '平和適用';
  if (score >= 87) grade = '上佳共振';
  else if (score >= 79) grade = '良性助益';
  else if (score >= 71) grade = '平穩可用';
  else grade = '偏耗宜調';

  // 科學和數合五行通關解法（依主需與忌重精算通關五行）
  let bridgeEl = fuyi.primaryNeedEl;
  let solutionLogic = '';
  if (numPrimary === fuyi.cautionEl) {
    // 取「忌重五行所生」作洩化通關橋樑
    bridgeEl = getChildEl(fuyi.cautionEl);
    solutionLogic = `因原數字【${numPrimary}】與當下偏重五行同頻，依五行生剋「貪生忘剋」通關法則，取【${bridgeEl}】作為居中轉化之橋（${numPrimary}生${bridgeEl}），將多餘阻力導流為正向動能。`;
  } else if (score >= 80) {
    bridgeEl = fuyi.primaryNeedEl;
    solutionLogic = `本組切身數字與您當下動態五行相當契合，宜再以【${bridgeEl}】行正色與方位呼應放大優勢，順勢推進關鍵目標。`;
  } else {
    bridgeEl = fuyi.primaryNeedEl;
    solutionLogic = `建議以當下最需之【${bridgeEl}】行作為平衡主軸，補強原數列在「${fuyi.primaryNeedEl}」行上的不足，使八字與切身數字形成流暢閉環。`;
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
    bridgeEl,
    colorInfo,
    recommendDir,
    luckyTails,
    solutionLogic,
    needManualUpgrade,
  };
}

// =====================================================================
// 五、一生八步大運完整五行生剋 × 動態五行扶抑總覽（新增核心區塊）
// =====================================================================
export function buildLifetimeDayunAnalysis(bazi, numberAnalysis, currentYear) {
  const dmEl = bazi.dayMasterEl;
  const dmStem = bazi.dayMaster;

  return bazi.dayunList.map((dy, idx) => {
    const fuyi = evaluateDynamicFuyi(bazi, { dayun: dy });
    const synergy = numberAnalysis ? evaluateNumberSynergy(fuyi, numberAnalysis) : null;

    const stemRel = getElRelation(dmEl, dy.stemEl);
    const branchRel = getElRelation(dmEl, dy.branchEl);

    // 檢視此大運與原局四柱的刑沖會合
    const inter = analyzeInteractions([
      ...bazi.pillars,
      { label: '大運', stemIdx: dy.stemIdx, branchIdx: dy.branchIdx, stem: dy.stem, branch: dy.branch },
    ]);
    const dyBranchHits = inter.branchItems
      .filter((it) => it.text.includes('大運'))
      .map((it) => `${it.tag}（${it.text.split('：')[1] || it.text}）`);

    // 評定此十年大運分數（62–95）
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
    const shengKeExplain = `此十年大運天干「${dy.stem}（${dy.stemEl}）」對日主「${dmStem}${dmEl}」為【${stemRel.label}（${stemRel.role}）】，${stemRel.desc}；地支「${dy.branch}（${dy.branchEl}）」為根基氣場，屬【${branchRel.label}（${branchRel.role}）】，${branchRel.desc}。${dyBranchHits.length > 0 ? `與原局地支構成「${dyBranchHits.slice(0, 2).join('、')}」，此十年環境與人生角色多見實質牽動。` : '與原局地支無劇烈沖激，十年節奏相對平穩有序。'}`;

    const fuyiExplain = `【${fuyi.fuyiMode}】進入「${dy.pillar}」大運後，同黨動態佔比調整為 ${fuyi.samePartyPct}%（異黨 ${fuyi.otherPartyPct}%），氣候偏向「${fuyi.climateLabel}」。此十年最宜以「${fuyi.primaryNeedEl}」行主導平衡、輔以「${fuyi.secondaryNeedEl}」行流通；「${fuyi.cautionEl}」行偏旺，行事須避過度執著與冒進。`;

    // 該大運內 10 個流年的精簡五行生剋與扶抑摘要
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

export function buildPerpetualYearAnalysis(bazi, numberAnalysis, targetYear) {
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
  const yearSynergy = evaluateNumberSynergy(yearFuyi, numberAnalysis);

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
    const synergy = evaluateNumberSynergy(fuyi, numberAnalysis);

    // 檢視該月地支與日支（夫妻宮）之合沖
    const isSpouseChong = (spouseBranchIdx + 6) % 12 === mBranchIdx;
    const liuhePairs = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
    const isSpouseHe = liuhePairs[spouseBranchIdx] === mBranchIdx;

    // 精算四維獨立評分（抉擇・事業・財運・感情）
    const baseSynDelta = Math.round(((synergy?.score || 75) - 75) * 0.35);
    const hitPrimary = ly.branchEl === fuyi.primaryNeedEl || ly.stemEl === fuyi.primaryNeedEl;
    const hitSecondary = ly.branchEl === fuyi.secondaryNeedEl || ly.stemEl === fuyi.secondaryNeedEl;
    const hitCaution = ly.branchEl === fuyi.cautionEl;

    let choiceScore = 75 + baseSynDelta + (hitPrimary ? 9 : hitSecondary ? 4 : 0) - (hitCaution ? 8 : 0);
    let careerScore = 75 + baseSynDelta + (ly.branchEl === powerEl || ly.branchEl === resourceEl ? 6 : 0) + (hitPrimary ? 7 : 0) - (hitCaution ? 6 : 0);
    let wealthScore = 74 + baseSynDelta + (ly.branchEl === wealthEl || ly.branchEl === outputEl ? 7 : 0) + (hitPrimary ? 7 : 0) - (hitCaution ? 7 : 0);
    let loveScore = 75 + Math.round(baseSynDelta * 0.6) + (isSpouseHe ? 10 : 0) - (isSpouseChong ? 9 : 0) + (hitPrimary ? 4 : 0) - (hitCaution ? 4 : 0);

    // 結合切身數字主導五行之精微加乘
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

    // 該月最突出的單一維度標籤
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
  const synergy = evaluateNumberSynergy(fuyi, numberAnalysis);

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

  // 篩選當日不沖本命日支的 2 個最佳黃道吉時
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

  const lifetimeDayun = buildLifetimeDayunAnalysis(bazi, numberAnalysis, nowY);
  const yearAnalysis = buildPerpetualYearAnalysis(bazi, numberAnalysis, qYear);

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
    numberAnalysis,
    lifetimeDayun,
    yearAnalysis,
  };
}
