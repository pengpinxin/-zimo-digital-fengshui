'use client';
import { useState, useEffect, useMemo } from 'react';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIACS = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const STEM_ELEMENTS = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const BRANCH_ELEMENTS = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

// 正統地支藏干（本氣、中氣、餘氣）
const BRANCH_HIDDEN = [
  ['癸'],
  ['己', '癸', '辛'],
  ['甲', '丙', '戊'],
  ['乙'],
  ['戊', '乙', '癸'],
  ['丙', '庚', '戊'],
  ['丁', '己'],
  ['己', '丁', '乙'],
  ['庚', '壬', '戊'],
  ['辛'],
  ['戊', '辛', '丁'],
  ['壬', '甲'],
];

// 五方正色體系（對齊品心美學五行畫作）
const FIVE_COLOR_INFO = {
  木: { name: '青綠色系（木）', hex: '#3D7A4A', desc: '舒展生機、條達思緒' },
  火: { name: '正紅暖橘（火）', hex: '#B83D2E', desc: '溫潤提氣、點亮格局' },
  土: { name: '正黃大地（土）', hex: '#B8892E', desc: '穩固根基、包容調和' },
  金: { name: '純白鎏金（金）', hex: '#D8C28C', desc: '清明決斷、收斂定神' },
  水: { name: '玄黑深藍（水）', hex: '#2B5178', desc: '沉靜蓄勢、潤澤智慧' },
};

const ELEMENT_ORDER = ['木', '火', '土', '金', '水'];

// 24 節氣表（依太陽黃經對應）
const SOLAR_TERMS = [
  { name: '小寒', lon: 285, isJie: true },
  { name: '大寒', lon: 300, isJie: false },
  { name: '立春', lon: 315, isJie: true },
  { name: '雨水', lon: 330, isJie: false },
  { name: '驚蟄', lon: 345, isJie: true },
  { name: '春分', lon: 0, isJie: false },
  { name: '清明', lon: 15, isJie: true },
  { name: '穀雨', lon: 30, isJie: false },
  { name: '立夏', lon: 45, isJie: true },
  { name: '小滿', lon: 60, isJie: false },
  { name: '芒種', lon: 75, isJie: true },
  { name: '夏至', lon: 90, isJie: false },
  { name: '小暑', lon: 105, isJie: true },
  { name: '大暑', lon: 120, isJie: false },
  { name: '立秋', lon: 135, isJie: true },
  { name: '處暑', lon: 150, isJie: false },
  { name: '白露', lon: 165, isJie: true },
  { name: '秋分', lon: 180, isJie: false },
  { name: '寒露', lon: 195, isJie: true },
  { name: '霜降', lon: 210, isJie: false },
  { name: '立冬', lon: 225, isJie: true },
  { name: '小雪', lon: 240, isJie: false },
  { name: '大雪', lon: 255, isJie: true },
  { name: '冬至', lon: 270, isJie: false },
];

// 正統十二建除與宜忌大方向
const JIAN_CHU_LIST = [
  { name: '建', tag: '萬物初生', yi: '出行、上任、會友、規劃新局', ji: '動土、開倉、貿然大變動' },
  { name: '除', tag: '除舊布新', yi: '整理空間、掃除積弊、療癒調養、結束舊案', ji: '遠行簽大約、嫁娶' },
  { name: '滿', tag: '豐盈聚氣', yi: '祈福、開市、簽約、納財、慶賀', ji: '動土、爭訟、心浮氣躁' },
  { name: '平', tag: '平穩修飾', yi: '修整計畫、日常商務、文書整理、靜心學習', ji: '倉促投資、破土動工' },
  { name: '定', tag: '安定成局', yi: '訂盟、簽約、入學、商談合作、定案', ji: '訴訟、遠行變動' },
  { name: '執', tag: '守成執行', yi: '推進既有計畫、督導落實、盤點帳務', ji: '貿然轉職、搬遷大改' },
  { name: '破', tag: '月破宜靜', yi: '斷捨離、檢修除錯、低調自省', ji: '嫁娶、開業、簽訂重約、搬家' },
  { name: '危', tag: '居安思危', yi: '保守規劃、祈福靜心、核對細節', ji: '登高冒險、高風險投資' },
  { name: '成', tag: '功成圓滿', yi: '開業、簽約、嫁娶、入宅、重要啟動', ji: '訴訟爭執、言而無信' },
  { name: '收', tag: '收穫納福', yi: '收帳入庫、總結成果、簽約納財、學習進修', ji: '喪葬、倉促外借大款' },
  { name: '開', tag: '開通順暢', yi: '開業、啟程、談判、入宅、發表新作', ji: '安葬、消極退縮' },
  { name: '閉', tag: '藏鋒蓄勢', yi: '盤點收尾、閉關思考、補益休養', ji: '開業求財、嫁娶、重大啟動' },
];

// 十二時辰下拉選項
const SHICHEN_OPTIONS = [
  { label: '早子時（00:00－00:59）', branchIdx: 0, hour: 0, nextDay: false },
  { label: '丑時（01:00－02:59）', branchIdx: 1, hour: 2, nextDay: false },
  { label: '寅時（03:00－04:59）', branchIdx: 2, hour: 4, nextDay: false },
  { label: '卯時（05:00－06:59）', branchIdx: 3, hour: 6, nextDay: false },
  { label: '辰時（07:00－08:59）', branchIdx: 4, hour: 8, nextDay: false },
  { label: '巳時（09:00－10:59）', branchIdx: 5, hour: 10, nextDay: false },
  { label: '午時（11:00－12:59）', branchIdx: 6, hour: 12, nextDay: false },
  { label: '未時（13:00－14:59）', branchIdx: 7, hour: 14, nextDay: false },
  { label: '申時（15:00－16:59）', branchIdx: 8, hour: 16, nextDay: false },
  { label: '酉時（17:00－18:59）', branchIdx: 9, hour: 18, nextDay: false },
  { label: '戌時（19:00－20:59）', branchIdx: 10, hour: 20, nextDay: false },
  { label: '亥時（21:00－22:59）', branchIdx: 11, hour: 22, nextDay: false },
  { label: '晚子時（23:00－23:59，依正統換次日柱）', branchIdx: 0, hour: 23, nextDay: true },
];

// 八大付費測算與擇日服務（對齊官網 80 尾數定價）
const PAID_SERVICES = [
  {
    id: 'service-divination',
    name: '數字占卜問事',
    price: 680,
    desc: '單一具體事項起數推演（感情、工作、抉擇方向），請備註問事內容與一組或一長串數字。',
    isDivination: true,
    icon: 'divination',
  },
  {
    id: 'service-annual',
    name: '流年大運詳批',
    price: 1280,
    desc: '深入解析當前大運與近 1～3 年流年地支刑沖會合、關鍵進退節奏與避坑提醒。',
    icon: 'annual',
  },
  {
    id: 'service-love',
    name: '一生婚戀批算',
    price: 1280,
    desc: '夫妻宮結構解析、感情互動盲點、正緣特質與重要婚戀年份指引。',
    icon: 'love',
  },
  {
    id: 'service-career',
    name: '一生事業批算',
    price: 1280,
    desc: '原局格局定位、合適產業與發展路線、正偏財結構與職場轉換時機。',
    icon: 'career',
  },
  {
    id: 'service-bazi-full',
    name: '命格全盤批算',
    price: 1880,
    desc: '月令氣候與五行流通總評、個性、事業財運、婚戀格局及個人喜用五行吉色。',
    icon: 'full',
  },
  {
    id: 'service-open-date',
    name: '八字選開業吉日',
    price: 2680,
    desc: '依負責人八字篩選 3～5 個旺財開業吉日與吉時（請備註預計開業月份）。',
    icon: 'open',
  },
  {
    id: 'service-life-dev',
    name: '人生發展批算',
    price: 2880,
    desc: '全盤命格總評＋未來十年大運流年佈局＋個人五行色彩與空間調頻建議。',
    icon: 'life',
  },
  {
    id: 'service-wedding-date',
    name: '八字選婚嫁吉日',
    price: 3280,
    desc: '合參男女雙方八字並避開雙方父母生肖沖煞，精選 3～5 個良辰吉日（請備註雙方生辰與父母生肖）。',
    icon: 'wedding',
  },
];

// 天文太陽視黃經精算（Jean Meeus 演算法，跨百年精確至分鐘級）
function getSunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360;
  const Mrad = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  const trueLon = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const apparentLon = trueLon - 0.00569 - 0.00478 * Math.sin((omega * Math.PI) / 180);
  return ((apparentLon % 360) + 360) % 360;
}

function taipeiToJD(year, month, day, hour = 12, minute = 0) {
  const utcMs = Date.UTC(year, month - 1, day, hour - 8, minute);
  return utcMs / 86400000 + 2440587.5;
}

function jdToTaipeiDate(jd) {
  const ms = (jd - 2440587.5) * 86400000 + 8 * 3600000;
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

function findSolarTermJD(year, targetLon) {
  const degFromXiaoHan = ((targetLon - 285) + 360) % 360;
  const approxMs = Date.UTC(year, 0, 5) + (degFromXiaoHan / 360) * 365.2422 * 86400000;
  let jd = approxMs / 86400000 + 2440587.5;
  for (let i = 0; i < 6; i++) {
    const lon = getSunLongitude(jd);
    const diff = ((targetLon - lon + 540) % 360) - 180;
    jd += (diff * 365.2422) / 360;
  }
  return jd;
}

function getYearSolarTermsMap(year) {
  const map = {};
  for (const term of SOLAR_TERMS) {
    const jd = findSolarTermJD(year, term.lon);
    const dt = jdToTaipeiDate(jd);
    const key = `${dt.year}-${dt.month}-${dt.day}`;
    map[key] = term.name;
  }
  return map;
}

const LUNAR_DAYS_CN = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];
const LUNAR_MONTHS_CN = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '臘月'];

function getLunarText(year, month, day) {
  try {
    const d = new Date(Date.UTC(year, month - 1, day, 4, 0, 0));
    const fmt = new Intl.DateTimeFormat('zh-TW-u-ca-chinese', {
      month: 'numeric',
      day: 'numeric',
      timeZone: 'Asia/Taipei',
    });
    const parts = fmt.formatToParts(d);
    const rawMonth = parts.find(p => p.type === 'month')?.value || '';
    const rawDay = parts.find(p => p.type === 'day')?.value || '';

    let monthStr = rawMonth;
    const isLeap = /閏|bis/i.test(rawMonth);
    const mNum = parseInt(rawMonth.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(mNum) && mNum >= 1 && mNum <= 12) {
      monthStr = (isLeap ? '閏' : '') + LUNAR_MONTHS_CN[mNum - 1];
    }

    let dayStr = rawDay;
    const dNum = parseInt(rawDay.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(dNum) && dNum >= 1 && dNum <= 30) {
      dayStr = LUNAR_DAYS_CN[dNum - 1];
    }
    return { monthStr, dayStr, full: `${monthStr}${dayStr}` };
  } catch (e) {
    return { monthStr: '', dayStr: '', full: '農曆計算中' };
  }
}

function getGanzhiInfo(year, month, day, hour = 12, minute = 0, advanceDayForLateZi = false) {
  const jd = taipeiToJD(year, month, day, hour, minute);
  const liChunJD = findSolarTermJD(year, 315);
  const baziYear = jd < liChunJD ? year - 1 : year;

  const yearStemIdx = ((baziYear - 4) % 10 + 10) % 10;
  const yearBranchIdx = ((baziYear - 4) % 12 + 12) % 12;

  const sunLon = getSunLongitude(jd);
  const shiftedLon = ((sunLon - 315) + 360) % 360;
  const monthOrder = Math.floor(shiftedLon / 30);
  const monthBranchIdx = (monthOrder + 2) % 12;
  const firstMonthStem = ((yearStemIdx % 5) * 2 + 2) % 10;
  const monthStemIdx = (firstMonthStem + monthOrder) % 10;

  // 日柱：基準點 2024-01-01 = 甲子日（索引 0）
  const baseMs = Date.UTC(2024, 0, 1);
  let targetDayMs = Date.UTC(year, month - 1, day);
  if (advanceDayForLateZi) {
    targetDayMs += 86400000;
  }
  const diffDays = Math.round((targetDayMs - baseMs) / 86400000);
  const dayCycle = ((diffDays % 60) + 60) % 60;
  const dayStemIdx = dayCycle % 10;
  const dayBranchIdx = dayCycle % 12;

  const jianChuIdx = (dayBranchIdx - monthBranchIdx + 12) % 12;
  const clashBranchIdx = (dayBranchIdx + 6) % 12;
  const shaDirections = ['煞南', '煞東', '煞北', '煞西'];
  const shaDir = shaDirections[dayBranchIdx % 4];

  return {
    jd,
    baziYear,
    yearStemIdx,
    yearBranchIdx,
    monthStemIdx,
    monthBranchIdx,
    dayStemIdx,
    dayBranchIdx,
    yearPillar: STEMS[yearStemIdx] + BRANCHES[yearBranchIdx],
    monthPillar: STEMS[monthStemIdx] + BRANCHES[monthBranchIdx],
    dayPillar: STEMS[dayStemIdx] + BRANCHES[dayBranchIdx],
    jianChu: JIAN_CHU_LIST[jianChuIdx],
    clashZodiac: ZODIACS[clashBranchIdx],
    clashBranch: BRANCHES[clashBranchIdx],
    shaDir,
  };
}

function getTenGod(dayMasterIdx, targetStemIdx) {
  const dmEl = Math.floor(dayMasterIdx / 2);
  const tEl = Math.floor(targetStemIdx / 2);
  const elDiff = (tEl - dmEl + 5) % 5;
  const samePolarity = (dayMasterIdx % 2) === (targetStemIdx % 2);
  if (elDiff === 0) return samePolarity ? '比肩' : '劫財';
  if (elDiff === 1) return samePolarity ? '食神' : '傷官';
  if (elDiff === 2) return samePolarity ? '偏財' : '正財';
  if (elDiff === 3) return samePolarity ? '七殺' : '正官';
  return samePolarity ? '偏印' : '正印';
}

function getZodiacDailyFortune(zodiacIdx, dayStemIdx, dayBranchIdx) {
  const zEl = BRANCH_ELEMENTS[zodiacIdx];
  const dEl = BRANCH_ELEMENTS[dayBranchIdx];
  const sEl = STEM_ELEMENTS[dayStemIdx];
  const zElIdx = ELEMENT_ORDER.indexOf(zEl);
  const dElIdx = ELEMENT_ORDER.indexOf(dEl);

  const isSixHarmony = (zodiacIdx + dayBranchIdx) % 12 === 1;
  const isThreeHarmony = zodiacIdx !== dayBranchIdx && (zodiacIdx % 4 === dayBranchIdx % 4);
  const isClash = (zodiacIdx + 6) % 12 === dayBranchIdx;
  const isHarm = (zodiacIdx + dayBranchIdx) % 12 === 7;
  const isSelfPunish = zodiacIdx === dayBranchIdx && [4, 6, 9, 11].includes(zodiacIdx);
  const isPunish =
    isSelfPunish ||
    (zodiacIdx === 0 && dayBranchIdx === 3) ||
    (zodiacIdx === 3 && dayBranchIdx === 0) ||
    ([2, 5, 8].includes(zodiacIdx) && [2, 5, 8].includes(dayBranchIdx) && zodiacIdx !== dayBranchIdx) ||
    ([1, 10, 7].includes(zodiacIdx) && [1, 10, 7].includes(dayBranchIdx) && zodiacIdx !== dayBranchIdx);

  const nourishEl = ELEMENT_ORDER[(zElIdx + 4) % 5];
  const outputEl = ELEMENT_ORDER[(zElIdx + 1) % 5];
  const bridgeEl = ELEMENT_ORDER[(dElIdx + 1) % 5];

  if (isSixHarmony) {
    return {
      relation: '今日六合・貴人相助',
      stars: '★★★★★',
      level: '大吉',
      summary: `地支與當日成六合局，又得天干「${sEl}」氣場相映，人緣與溝通極為順暢，適合推動合作、拜訪客戶與重要決策。`,
      tip: '把握主動出擊的窗口，重要事項優先排在上午至午後處理。',
      luckyEl: nourishEl,
      colorReason: `以${nourishEl}氣生旺自身氣場，讓六合助力更穩固持久`,
    };
  }
  if (isThreeHarmony) {
    return {
      relation: '今日三合・合力成事',
      stars: '★★★★★',
      level: '上吉',
      summary: '與日支形成三合局，團隊默契與外援運同步走強，原本卡關的事務容易出現轉機或得到有力建議。',
      tip: '多聽取專業夥伴意見，適合簽約、企劃定案與人脈交流。',
      luckyEl: dEl,
      colorReason: `順應三合局之${dEl}氣場，放大今日順勢格局`,
    };
  }
  if (isClash) {
    return {
      relation: '今日正沖・以靜制動',
      stars: '★★☆☆☆',
      level: '宜慎',
      summary: '與當日日支相沖，外在節奏變動較快、情緒易受旁人干擾，臨時狀況或計畫微調的機率偏高。',
      tip: '重大簽約、遠行與大筆支出建議改日；凡事放慢半拍、留足緩衝時間即可平安過關。',
      luckyEl: bridgeEl,
      colorReason: `逢沖宜「通關化解」，以${bridgeEl}正色緩衝相沖氣機`,
    };
  }
  if (isPunish) {
    return {
      relation: isSelfPunish ? '今日自刑・戒急戒慮' : '今日相刑・留意細節',
      stars: '★★★☆☆',
      level: '謹慎',
      summary: isSelfPunish
        ? '今日氣機容易反覆思慮、給自己過多壓力，小事若過度鑽牛角尖反而消耗心力。'
        : '今日人際與文書細節較易生摩擦，溝通時語氣宜柔和，避免因誤會而起無謂爭執。',
      tip: '文件合約多核對一遍，下班後透過靜坐、品茶或整理環境安定心神。',
      luckyEl: nourishEl,
      colorReason: `以溫潤${nourishEl}色系滋養心氣，平撫相刑的緊繃磁場`,
    };
  }
  if (isHarm) {
    return {
      relation: '今日相害・防範誤會',
      stars: '★★★☆☆',
      level: '平慎',
      summary: '今日容易因立場不同或訊息傳達落差而感到委屈，切忌在情緒上頭時倉促表態。',
      tip: '重要交辦事項盡量留文字紀錄，保持界線感與平常心。',
      luckyEl: nourishEl,
      colorReason: `取${nourishEl}正色穩固自身氣場，減少外界雜訊干擾`,
    };
  }
  if (zodiacIdx === dayBranchIdx) {
    return {
      relation: '今日值日・專注本位',
      stars: '★★★★☆',
      level: '平吉',
      summary: '氣場與當日同頻，主觀意識與行動力清晰，適合獨立完成核心任務或整理長遠目標。',
      tip: '避免固執己見，適度傾聽他人觀點會讓成果更圓滿。',
      luckyEl: outputEl,
      colorReason: `以${outputEl}色系引導能量流通，化專注為具體成果`,
    };
  }

  const diff = (dElIdx - zElIdx + 5) % 5;
  if (diff === 4) {
    return {
      relation: '日氣相生・溫潤順遂',
      stars: '★★★★☆',
      level: '吉順',
      summary: `當日「${dEl}」氣生旺本命「${zEl}」氣，身心狀態穩定舒展，適合學習進修、創作發想與規劃未來。`,
      tip: '把精力放在最具價值的兩件事上，效率自然事半功倍。',
      luckyEl: dEl,
      colorReason: `延續當日生旺之${dEl}正色，順勢接引正向氣場`,
    };
  }
  if (diff === 2) {
    return {
      relation: '財氣臨門・務實進取',
      stars: '★★★★☆',
      level: '吉旺',
      summary: `本命「${zEl}」氣制化當日「${dEl}」氣，掌握主動權與執行力佳，利於業績推進、報價商談與財務盤點。`,
      tip: '腳踏實地把細節收尾，今日付出容易轉化為實質回報。',
      luckyEl: outputEl,
      colorReason: `以${outputEl}正色為橋樑，讓精力順暢化為財氣與收穫`,
    };
  }
  if (diff === 1) {
    return {
      relation: '秀氣外發・展現才華',
      stars: '★★★★☆',
      level: '平吉',
      summary: '氣場向外舒展流暢，表達力與靈感活躍，適合公開分享、撰寫內容、美化作品或社交聯誼。',
      tip: '留意體力分配與作息，避免過度操勞。',
      luckyEl: nourishEl,
      colorReason: `適量補益${nourishEl}正色，展現才華同時守住元氣`,
    };
  }
  if (diff === 3) {
    return {
      relation: '承壓歷練・自律生威',
      stars: '★★★☆☆',
      level: '中平',
      summary: `當日「${dEl}」氣帶來一定責任與考驗，雖然節奏稍緊湊，但按部就班處理反而能贏得上司或客戶信任。`,
      tip: '先處理最棘手的任務，完成後記得適度放鬆肩頸與心神。',
      luckyEl: nourishEl,
      colorReason: `以${nourishEl}正色化壓為助，轉化考驗為成長契機`,
    };
  }
  return {
    relation: '氣機平和・穩步前行',
    stars: '★★★★☆',
    level: '平穩',
    summary: '今日磁場清平有序，沒有劇烈起伏，最適合按既定步調累積實力、維護日常秩序與健康作息。',
    tip: '穩中求進即是福，維持清爽空間與愉悅心情。',
    luckyEl: sEl,
    colorReason: `呼應今日天干${sEl}正色，讓日常節奏和諧順暢`,
  };
}

function calculateFullBazi(year, month, day, shichenIdx, gender) {
  const sc = SHICHEN_OPTIONS[shichenIdx] || SHICHEN_OPTIONS[6];
  const gz = getGanzhiInfo(year, month, day, sc.hour, 30, sc.nextDay);

  const hourBranchIdx = sc.branchIdx;
  const hourStemIdx = (((gz.dayStemIdx % 5) * 2) + hourBranchIdx) % 10;

  const pillars = [
    { label: '年柱', stemIdx: gz.yearStemIdx, branchIdx: gz.yearBranchIdx },
    { label: '月柱', stemIdx: gz.monthStemIdx, branchIdx: gz.monthBranchIdx },
    { label: '日柱', stemIdx: gz.dayStemIdx, branchIdx: gz.dayBranchIdx, isDayMaster: true },
    { label: '時柱', stemIdx: hourStemIdx, branchIdx: hourBranchIdx },
  ].map(p => ({
    ...p,
    stem: STEMS[p.stemIdx],
    branch: BRANCHES[p.branchIdx],
    stemEl: STEM_ELEMENTS[p.stemIdx],
    branchEl: BRANCH_ELEMENTS[p.branchIdx],
    tenGod: p.isDayMaster ? '日主（元神）' : getTenGod(gz.dayStemIdx, p.stemIdx),
    hidden: BRANCH_HIDDEN[p.branchIdx],
  }));

  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  pillars.forEach(p => {
    counts[p.stemEl] += 1;
    counts[p.branchEl] += 1;
  });

  const monthBranch = BRANCHES[gz.monthBranchIdx];
  let seasonClimate = '';
  if (['寅', '卯', '辰'].includes(monthBranch)) {
    seasonClimate = '生於春季木旺之令，生機漸發而餘寒未退，重木氣舒展與溫潤調候。';
  } else if (['巳', '午', '未'].includes(monthBranch)) {
    seasonClimate = '生於夏季火炎土燥之令，陽氣偏盛，重潤澤降燥與五行流通。';
  } else if (['申', '酉', '戌'].includes(monthBranch)) {
    seasonClimate = '生於秋季金氣肅殺之令，燥氣漸生，重剛柔並濟與清潤相輔。';
  } else {
    seasonClimate = '生於冬季水冷金寒之令，氣機偏寒濕，重暖局調候與氣脈流通。';
  }

  const isYangYear = gz.yearStemIdx % 2 === 0;
  const isForward = (gender === 'male' && isYangYear) || (gender === 'female' && !isYangYear);
  const jieTerms = SOLAR_TERMS.filter(t => t.isJie);
  const candidateJDs = [];
  for (let y = year - 1; y <= year + 1; y++) {
    for (const t of jieTerms) {
      candidateJDs.push(findSolarTermJD(y, t.lon));
    }
  }
  candidateJDs.sort((a, b) => a - b);
  let targetJieJD = gz.jd;
  if (isForward) {
    targetJieJD = candidateJDs.find(j => j > gz.jd) || gz.jd + 15;
  } else {
    const prevs = candidateJDs.filter(j => j < gz.jd);
    targetJieJD = prevs[prevs.length - 1] || gz.jd - 15;
  }
  const diffDays = Math.abs(targetJieJD - gz.jd);
  const totalMonths = Math.max(1, Math.round(diffDays * 4));
  const startAgeYears = Math.floor(totalMonths / 12);
  const startAgeMonths = totalMonths % 12;

  const dayunList = [];
  for (let i = 1; i <= 8; i++) {
    const step = isForward ? i : -i;
    const sIdx = ((gz.monthStemIdx + step) % 10 + 10) % 10;
    const bIdx = ((gz.monthBranchIdx + step) % 12 + 12) % 12;
    const ageStart = startAgeYears + (i - 1) * 10;
    dayunList.push({
      pillar: STEMS[sIdx] + BRANCHES[bIdx],
      age: `${ageStart}歲`,
      year: year + ageStart,
      tenGod: getTenGod(gz.dayStemIdx, sIdx),
    });
  }

  return {
    pillars,
    counts,
    dayMaster: STEMS[gz.dayStemIdx],
    dayMasterEl: STEM_ELEMENTS[gz.dayStemIdx],
    zodiac: ZODIACS[gz.yearBranchIdx],
    seasonClimate,
    isForward,
    startAgeText: `${startAgeYears} 歲 ${startAgeMonths} 個月起運（${isForward ? '順行' : '逆行'}）`,
    dayunList,
    summaryLine: `國曆 ${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${sc.label.split('（')[0]}（${gender === 'male' ? '男' : '女'}）｜四柱：${pillars.map(p => p.stem + p.branch).join(' ')}`,
  };
}

// 宣紙古銅金雕花線
function AntiqueGoldDivider({ id }) {
  return (
    <svg viewBox="0 0 320 24" width="250" height="19" fill="none" aria-hidden="true" className="gold-divider-svg">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="320" y2="12">
          <stop offset="0%" stopColor="#9A7234" stopOpacity="0.22" />
          <stop offset="16%" stopColor="#9A7234" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#7A541C" stopOpacity="1" />
          <stop offset="84%" stopColor="#9A7234" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#9A7234" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <polygon points="4,12 11,9.6 18,12 11,14.4" fill={`url(#${id})`} />
      <polygon points="17,11.4 114,11.2 114,12.8 17,12.6" fill={`url(#${id})`} />
      <polygon points="114,12 118.5,10 123,12 118.5,14" fill="#8C621E" />
      <path d="M123,12 C128.5,12 132,6.8 140,8.2 M123,12 C128.5,12 132,17.2 140,15.8" stroke={`url(#${id})`} strokeWidth="1.15" strokeLinecap="round" />
      <polygon points="160,2.5 180,12 160,21.5 140,12" stroke={`url(#${id})`} strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M150,7.25 L170,16.75 M170,7.25 L150,16.75" stroke={`url(#${id})`} strokeWidth="0.95" />
      <polygon points="160,6.2 172,12 160,17.8 148,12" stroke="#8C621E" strokeWidth="1" strokeLinejoin="round" />
      <polygon points="160,9.4 164.8,12 160,14.6 155.2,12" fill="#9A3426" />
      <path d="M197,12 C191.5,12 188,6.8 180,8.2 M197,12 C191.5,12 188,17.2 180,15.8" stroke={`url(#${id})`} strokeWidth="1.15" strokeLinecap="round" />
      <polygon points="197,12 201.5,10 206,12 201.5,14" fill="#8C621E" />
      <polygon points="206,11.2 303,11.4 303,12.6 206,12.8" fill={`url(#${id})`} />
      <polygon points="302,12 309,9.6 316,12 309,14.4" fill={`url(#${id})`} />
    </svg>
  );
}

// 精簡古銅線條圖示
function ServiceIcon({ type }) {
  const props = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: '#8C621E',
    strokeWidth: '1.9',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0 },
  };
  if (type === 'divination') {
    return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1-1.3 1.9" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
  }
  if (type === 'annual') {
    return <svg {...props}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></svg>;
  }
  if (type === 'love') {
    return <svg {...props}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>;
  }
  if (type === 'career') {
    return <svg {...props}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>;
  }
  if (type === 'open') {
    return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><path d="M9 16l2 2 4-4" /></svg>;
  }
  if (type === 'wedding') {
    return <svg {...props}><circle cx="9" cy="13" r="5" /><circle cx="15" cy="13" r="5" /><path d="M12 4l1.5 2.5h-3L12 4z" /></svg>;
  }
  if (type === 'life') {
    return <svg {...props}><polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9 12 2" /></svg>;
  }
  return <svg {...props}><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" /><line x1="12" y1="2" x2="12" y2="22" /></svg>;
}

// =====================================================================
// 元件一：免費正統萬年曆、每日生肖運勢與免費四柱排盤（置於創立初衷下方）
// =====================================================================
export default function CalendarBaziWidget({ onBaziCalculated, standalone = false }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('calendar');

  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(12);
  const [selectedDay, setSelectedDay] = useState(24);
  const [showFullMonth, setShowFullMonth] = useState(standalone);
  const [selectedZodiac, setSelectedZodiac] = useState(null);

  const [bYear, setBYear] = useState(1990);
  const [bMonth, setBMonth] = useState(6);
  const [bDay, setBDay] = useState(15);
  const [bShichen, setBShichen] = useState(6);
  const [bGender, setBGender] = useState('female');
  const [baziResult, setBaziResult] = useState(null);

  useEffect(() => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth() + 1);
    setSelectedDay(now.getDate());
    setMounted(true);

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'bazi') {
        setActiveTab('bazi');
      }
    }
  }, []);

  const solarTermsMap = useMemo(() => getYearSolarTermsMap(viewYear), [viewYear]);

  const dayInfo = useMemo(() => {
    const gz = getGanzhiInfo(viewYear, viewMonth, selectedDay, 12, 0, false);
    const lunar = getLunarText(viewYear, viewMonth, selectedDay);
    const wd = new Date(Date.UTC(viewYear, viewMonth - 1, selectedDay)).getUTCDay();
    const term = solarTermsMap[`${viewYear}-${viewMonth}-${selectedDay}`] || '';
    return { ...gz, lunar, weekday: WEEKDAYS[wd], solarTerm: term };
  }, [viewYear, viewMonth, selectedDay, solarTermsMap]);

  const monthCalendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const lunar = getLunarText(viewYear, viewMonth, d);
      const term = solarTermsMap[`${viewYear}-${viewMonth}-${d}`] || '';
      cells.push({
        day: d,
        subLabel: term || (lunar.dayStr === '初一' ? lunar.monthStr : lunar.dayStr),
        isTerm: Boolean(term),
      });
    }
    return cells;
  }, [viewYear, viewMonth, solarTermsMap]);

  const selectedZodiacFortune = useMemo(() => {
    if (selectedZodiac === null) return null;
    return getZodiacDailyFortune(selectedZodiac, dayInfo.dayStemIdx, dayInfo.dayBranchIdx);
  }, [selectedZodiac, dayInfo.dayStemIdx, dayInfo.dayBranchIdx]);

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear(y => Math.max(1901, y - 1));
      setViewMonth(12);
    } else {
      setViewMonth(m => m - 1);
    }
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear(y => Math.min(2099, y + 1));
      setViewMonth(1);
    } else {
      setViewMonth(m => m + 1);
    }
    setSelectedDay(1);
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth() + 1);
    setSelectedDay(now.getDate());
  };

  const handleRunBazi = (e) => {
    e.preventDefault();
    const maxDay = new Date(bYear, bMonth, 0).getDate();
    const safeDay = Math.min(Math.max(1, Number(bDay) || 1), maxDay);
    setBDay(safeDay);
    const res = calculateFullBazi(Number(bYear), Number(bMonth), safeDay, Number(bShichen), bGender);
    setBaziResult(res);
    if (onBaziCalculated) {
      onBaziCalculated(res);
    }
  };

  const scrollToPaidServices = () => {
    document.getElementById('metaphysics-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const url = window.location.origin + '/calendar';
    navigator.clipboard.writeText(url);
    alert('已複製「品心美學・萬年曆與免費四柱排盤」專屬分享連結！');
  };

  const daysInBirthMonth = new Date(bYear, bMonth, 0).getDate();

  return (
    <section id="calendar-bazi" className="notice-box cb-section" style={{ scrollMarginTop: '72px', marginTop: standalone ? '0' : '26px', padding: '20px 16px' }}>
      <style jsx>{`
        .cb-tabs {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 14px;
        }
        .cb-tab-btn {
          padding: 10px 6px;
          border-radius: 9px;
          background: #F4EDE1 !important;
          border: 1.25px solid rgba(140, 106, 62, 0.42) !important;
          color: #2B1F17 !important;
          font-size: clamp(13px, 3.6vw, 15px);
          font-weight: 700;
          letter-spacing: 1px;
          white-space: nowrap;
          cursor: pointer;
          transition: 0.2s;
        }
        .cb-tab-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #A87C32 !important;
          box-shadow: 0 3px 10px rgba(58, 40, 29, 0.22);
        }
        .cb-panel {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.3);
          border-radius: 10px;
          padding: 15px 12px;
          margin-bottom: 14px;
        }
        .cb-date-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 6px;
          padding-bottom: 12px;
          border-bottom: 1px dashed rgba(140, 106, 62, 0.32);
        }
        .cb-solar-big {
          font-size: 1.16rem;
          font-weight: 700;
          color: #1A1816;
          letter-spacing: 0.8px;
        }
        .cb-lunar-line {
          font-size: 0.9rem;
          color: #4A3528;
          font-weight: 700;
        }
        .cb-term-badge {
          display: inline-block;
          margin-left: 7px;
          padding: 1px 8px;
          border-radius: 10px;
          background: #9A3426;
          color: #FCF9F3;
          font-size: 0.72rem;
          font-weight: 700;
          vertical-align: middle;
        }
        .cb-pillar-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
          margin: 12px 0;
        }
        .cb-pillar-box {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.32);
          border-radius: 8px;
          padding: 9px 4px;
          text-align: center;
        }
        .cb-pillar-label {
          font-size: 0.7rem;
          color: #4A443F;
          margin-bottom: 2px;
        }
        .cb-pillar-val {
          font-size: 1.12rem;
          font-weight: 700;
          color: #1A1816;
          letter-spacing: 1.5px;
        }
        .cb-pillar-sub {
          font-size: 0.7rem;
          color: #855E1E;
          font-weight: 600;
          margin-top: 2px;
        }
        .cb-meta-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          margin-bottom: 10px;
        }
        .cb-chip {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.32);
          border-radius: 14px;
          padding: 3px 10px;
          font-size: 0.76rem;
          color: #1A1816;
        }
        .cb-yiji-box {
          display: grid;
          grid-template-columns: 1fr;
          gap: 6px;
          font-size: 0.81rem;
          line-height: 1.65;
          background: #FCF9F3;
          border-radius: 8px;
          padding: 10px 11px;
          border: 1px solid rgba(140, 106, 62, 0.25);
          color: #1A1816;
        }
        .cb-cal-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 6px;
          margin: 12px 0 6px 0;
          flex-wrap: wrap;
        }
        .cb-cal-btn {
          padding: 6px 12px;
          border-radius: 15px;
          background: #FCF9F3 !important;
          border: 1.25px solid #9A7234 !important;
          color: #2B1F17 !important;
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
        }
        .cb-cal-grid {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 4px;
          margin-top: 8px;
        }
        .cb-cal-head {
          text-align: center;
          font-size: 0.74rem;
          color: #4A3528;
          padding: 4px 0;
          font-weight: 700;
        }
        .cb-cal-cell {
          background: #FCF9F3 !important;
          border: 1px solid rgba(140, 106, 62, 0.22) !important;
          border-radius: 7px;
          padding: 5px 2px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 45px;
        }
        .cb-cal-cell.selected {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          border-color: #A87C32 !important;
        }
        .cb-cal-cell.selected .cb-day-num,
        .cb-cal-cell.selected .cb-day-sub {
          color: #FCF7EE !important;
        }
        .cb-day-num {
          font-size: 0.85rem;
          font-weight: 700;
          color: #1A1816;
          line-height: 1.15;
        }
        .cb-day-sub {
          font-size: 0.62rem;
          color: #4A443F;
          line-height: 1.15;
          margin-top: 2px;
          white-space: nowrap;
        }
        .cb-day-sub.term {
          color: #9A3426;
          font-weight: 700;
        }
        .cb-zodiac-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 6px;
          margin-top: 10px;
        }
        @media (min-width: 560px) {
          .cb-zodiac-grid {
            grid-template-columns: repeat(6, minmax(0, 1fr));
          }
        }
        .cb-zodiac-btn {
          padding: 8px 4px;
          border-radius: 8px;
          background: #FCF9F3 !important;
          border: 1px solid rgba(140, 106, 62, 0.35) !important;
          color: #1A1816 !important;
          font-size: 0.81rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        .cb-zodiac-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #A87C32 !important;
        }
        .cb-fortune-card {
          margin-top: 12px;
          background: #FCF9F3;
          border: 1.25px solid rgba(168, 124, 50, 0.58);
          border-radius: 10px;
          padding: 14px 13px;
          font-size: 0.84rem;
          line-height: 1.78;
          color: #1A1816;
        }
        .cb-color-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #F4EDE1;
          border: 1px solid rgba(140, 106, 62, 0.42);
          border-radius: 14px;
          padding: 3px 10px;
          font-size: 0.78rem;
          color: #2B1F17;
          font-weight: 700;
        }
        .cb-form-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
          margin-bottom: 8px;
        }
        .cb-select {
          width: 100%;
          padding: 9px 8px;
          background: #FFFDF9 !important;
          border: 1px solid rgba(140, 106, 62, 0.45);
          color: #1A1816 !important;
          border-radius: 7px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .cb-bazi-four {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 6px;
          margin: 12px 0;
        }
        .cb-bazi-col {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.35);
          border-radius: 8px;
          padding: 9px 4px;
          text-align: center;
        }
        .cb-bazi-col.dm {
          border: 1.5px solid #9A3426;
          background: #FFFBF4;
        }
        .cb-dayun-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 6px;
          margin-top: 8px;
        }
        @media (min-width: 560px) {
          .cb-dayun-row {
            grid-template-columns: repeat(8, minmax(0, 1fr));
          }
        }
        .cb-dayun-box {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.28);
          border-radius: 7px;
          padding: 6px 2px;
          text-align: center;
          font-size: 0.74rem;
        }
        .cb-el-bars {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 5px;
          margin: 10px 0;
        }
        .cb-el-chip {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.28);
          border-radius: 7px;
          padding: 6px 2px;
          text-align: center;
          font-size: 0.76rem;
        }
        .cb-share-bar {
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px dashed rgba(140, 106, 62, 0.3);
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;
        }
      `}</style>

      <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
        <h3 className="banner-title">正統萬年曆與四柱排盤</h3>
        <AntiqueGoldDivider id={standalone ? 'div-cb-page' : 'div-cb-home'} />
        <p className="banner-sub">天文曆法 ・ 每日運勢 ・ 免費排盤</p>
        <p className="banner-desc banner-desc-center">
          嚴格依循<strong style={{ color: '#4A3528' }}>立春換年、十二節氣換月與儒略日精算</strong>，絕非坊間亂數拼湊；免費查詢每日宜忌、生肖通關吉色與四柱八字原局。
        </p>
      </div>

      {/* 簡約單行雙頁籤 */}
      <div className="cb-tabs" role="tablist">
        <button
          type="button"
          className={`cb-tab-btn${activeTab === 'calendar' ? ' active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          萬年曆與運勢
        </button>
        <button
          type="button"
          className={`cb-tab-btn${activeTab === 'bazi' ? ' active' : ''}`}
          onClick={() => setActiveTab('bazi')}
        >
          免費四柱排盤
        </button>
      </div>

      {/* 分頁一：正統萬年曆＋每日生肖運勢 */}
      {activeTab === 'calendar' && (
        <div>
          <div className="cb-panel">
            <div className="cb-date-hero">
              <div className="cb-solar-big">
                {mounted ? `${viewYear} 年 ${viewMonth} 月 ${selectedDay} 日（星期${dayInfo.weekday}）` : '正在校準天文曆法...'}
              </div>
              <div className="cb-lunar-line">
                農曆 {dayInfo.lunar.full}
                {dayInfo.solarTerm && <span className="cb-term-badge">節氣・{dayInfo.solarTerm}</span>}
              </div>
            </div>

            <div className="cb-pillar-row">
              <div className="cb-pillar-box">
                <div className="cb-pillar-label">年柱（立春換年）</div>
                <div className="cb-pillar-val">{dayInfo.yearPillar}</div>
                <div className="cb-pillar-sub">{ZODIACS[dayInfo.yearBranchIdx]}年・{STEM_ELEMENTS[dayInfo.yearStemIdx]}{BRANCH_ELEMENTS[dayInfo.yearBranchIdx]}</div>
              </div>
              <div className="cb-pillar-box">
                <div className="cb-pillar-label">月柱（節氣換月）</div>
                <div className="cb-pillar-val">{dayInfo.monthPillar}</div>
                <div className="cb-pillar-sub">{STEM_ELEMENTS[dayInfo.monthStemIdx]}{BRANCH_ELEMENTS[dayInfo.monthBranchIdx]}月令</div>
              </div>
              <div className="cb-pillar-box">
                <div className="cb-pillar-label">日柱（當日氣機）</div>
                <div className="cb-pillar-val">{dayInfo.dayPillar}</div>
                <div className="cb-pillar-sub">{STEM_ELEMENTS[dayInfo.dayStemIdx]}{BRANCH_ELEMENTS[dayInfo.dayBranchIdx]}日</div>
              </div>
            </div>

            <div className="cb-meta-bar">
              <span className="cb-chip"><strong style={{ color: '#855E1E' }}>建除：</strong>{dayInfo.jianChu.name}日（{dayInfo.jianChu.tag}）</span>
              <span className="cb-chip"><strong style={{ color: '#855E1E' }}>日沖：</strong>沖{dayInfo.clashZodiac}（{dayInfo.clashBranch}）</span>
              <span className="cb-chip"><strong style={{ color: '#855E1E' }}>方位：</strong>{dayInfo.shaDir}</span>
            </div>

            <div className="cb-yiji-box">
              <div><strong style={{ color: '#24613B' }}>【宜】</strong>{dayInfo.jianChu.yi}</div>
              <div><strong style={{ color: '#9A3426' }}>【忌】</strong>{dayInfo.jianChu.ji}</div>
            </div>

            <div className="cb-cal-toolbar">
              <button type="button" className="cb-cal-btn" onClick={() => setShowFullMonth(prev => !prev)}>
                {showFullMonth ? '收合完整月曆 ▴' : '展開萬年曆切換任意日期 ▾'}
              </button>
              <button type="button" className="cb-cal-btn" onClick={handleJumpToday}>回到今日</button>
            </div>

            {showFullMonth && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '6px', marginTop: '8px' }}>
                  <button type="button" className="cb-cal-btn" onClick={handlePrevMonth}>◀ 上月</button>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <select
                      className="cb-select"
                      style={{ width: 'auto', padding: '5px 8px', fontSize: '0.79rem' }}
                      value={viewYear}
                      onChange={(e) => { setViewYear(Number(e.target.value)); setSelectedDay(1); }}
                    >
                      {Array.from({ length: 150 }, (_, idx) => 1930 + idx).map(y => (
                        <option key={y} value={y}>{y}年</option>
                      ))}
                    </select>
                    <select
                      className="cb-select"
                      style={{ width: 'auto', padding: '5px 8px', fontSize: '0.79rem' }}
                      value={viewMonth}
                      onChange={(e) => { setViewMonth(Number(e.target.value)); setSelectedDay(1); }}
                    >
                      {Array.from({ length: 12 }, (_, idx) => idx + 1).map(m => (
                        <option key={m} value={m}>{m}月</option>
                      ))}
                    </select>
                  </div>
                  <button type="button" className="cb-cal-btn" onClick={handleNextMonth}>下月 ▶</button>
                </div>

                <div className="cb-cal-grid">
                  {WEEKDAYS.map(w => <div key={w} className="cb-cal-head">{w}</div>)}
                  {monthCalendarCells.map((cell, idx) =>
                    cell === null ? (
                      <div key={`empty-${idx}`} />
                    ) : (
                      <button
                        key={cell.day}
                        type="button"
                        className={`cb-cal-cell${selectedDay === cell.day ? ' selected' : ''}`}
                        onClick={() => setSelectedDay(cell.day)}
                      >
                        <span className="cb-day-num">{cell.day}</span>
                        <span className={`cb-day-sub${cell.isTerm ? ' term' : ''}`}>{cell.subLabel}</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 十二生肖每日運勢 */}
          <div className="cb-panel" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <h4 style={{ color: '#2B1F17', fontSize: '0.96rem', fontWeight: 700, margin: 0 }}>
                {viewMonth}/{selectedDay} 十二生肖每日運勢
              </h4>
              <span style={{ fontSize: '0.74rem', color: '#4A443F' }}>點擊生肖查看</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: '#4A443F', marginBottom: '6px' }}>
              依當日「{dayInfo.dayPillar}日」地支六合、三合、刑沖害與五行通關邏輯即時推演：
            </p>

            <div className="cb-zodiac-grid">
              {ZODIACS.map((z, idx) => (
                <button
                  key={z}
                  type="button"
                  className={`cb-zodiac-btn${selectedZodiac === idx ? ' active' : ''}`}
                  onClick={() => setSelectedZodiac(selectedZodiac === idx ? null : idx)}
                >
                  <span>生肖{z}</span>
                  <span style={{ fontSize: '0.66rem', opacity: 0.8 }}>{BRANCHES[idx]}・{BRANCH_ELEMENTS[idx]}</span>
                </button>
              ))}
            </div>

            {selectedZodiac !== null && selectedZodiacFortune && (
              <div className="cb-fortune-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                  <strong style={{ color: '#2B1F17', fontSize: '0.95rem' }}>
                    生肖{ZODIACS[selectedZodiac]}｜{selectedZodiacFortune.relation}
                  </strong>
                  <span style={{ color: '#9A3426', fontSize: '0.84rem', fontWeight: 700 }}>
                    {selectedZodiacFortune.stars}（{selectedZodiacFortune.level}）
                  </span>
                </div>
                <p style={{ margin: '0 0 6px 0', color: '#1A1816' }}>{selectedZodiacFortune.summary}</p>
                <p style={{ margin: '0 0 9px 0', color: '#2B1F17', fontSize: '0.82rem' }}>
                  <strong style={{ color: '#855E1E' }}>行動建議：</strong>{selectedZodiacFortune.tip}
                </p>
                <div style={{ borderTop: '1px dashed rgba(140, 106, 62, 0.32)', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.79rem', color: '#4A443F', fontWeight: 600 }}>今日五行通關吉色：</span>
                    <span className="cb-color-pill">
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: FIVE_COLOR_INFO[selectedZodiacFortune.luckyEl].hex, border: '1px solid rgba(0,0,0,0.22)' }} />
                      {FIVE_COLOR_INFO[selectedZodiacFortune.luckyEl].name}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.77rem', color: '#4A443F' }}>
                    {selectedZodiacFortune.colorReason}（{FIVE_COLOR_INFO[selectedZodiacFortune.luckyEl].desc}）。想確認個人本命終身生旺吉色，可切換至「免費四柱排盤」或預約下方深度批算。
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 分頁二：免費四柱八字排盤 */}
      {activeTab === 'bazi' && (
        <form className="cb-panel" style={{ marginBottom: 0 }} onSubmit={handleRunBazi}>
          <h4 style={{ color: '#2B1F17', fontSize: '0.96rem', fontWeight: 700, marginBottom: '4px' }}>
            免費正統四柱八字排盤
          </h4>
          <p style={{ fontSize: '0.78rem', color: '#4A443F', marginBottom: '10px' }}>
            輸入國曆出生年月日與時辰，立即排盤；選購下方八字批算或擇日服務時，系統會自動帶入您的生辰。
          </p>

          <div className="cb-form-grid">
            <select className="cb-select" value={bYear} onChange={(e) => setBYear(Number(e.target.value))}>
              {Array.from({ length: 110 }, (_, i) => 2026 - i).map(y => (
                <option key={y} value={y}>{y} 年</option>
              ))}
            </select>
            <select className="cb-select" value={bMonth} onChange={(e) => setBMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{m} 月</option>
              ))}
            </select>
            <select className="cb-select" value={Math.min(bDay, daysInBirthMonth)} onChange={(e) => setBDay(Number(e.target.value))}>
              {Array.from({ length: daysInBirthMonth }, (_, i) => i + 1).map(d => (
                <option key={d} value={d}>{d} 日</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '7px', marginBottom: '10px' }}>
            <select className="cb-select" value={bShichen} onChange={(e) => setBShichen(Number(e.target.value))}>
              {SHICHEN_OPTIONS.map((opt, idx) => (
                <option key={opt.label} value={idx}>{opt.label}</option>
              ))}
            </select>
            <select className="cb-select" value={bGender} onChange={(e) => setBGender(e.target.value)}>
              <option value="female">女命（坤造）</option>
              <option value="male">男命（乾造）</option>
            </select>
          </div>

          <button type="submit" className="btn-art-buy">立即免費排出四柱八字</button>

          {baziResult && (
            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed rgba(140, 106, 62, 0.35)' }}>
              <div style={{ textAlign: 'center', fontSize: '0.86rem', color: '#1A1816', marginBottom: '8px' }}>
                <strong>{bGender === 'male' ? '乾造（男）' : '坤造（女）'}</strong>｜屬{baziResult.zodiac}｜日主元神：<strong style={{ color: '#9A3426' }}>{baziResult.dayMaster}（{baziResult.dayMasterEl}）</strong>
              </div>

              <div className="cb-bazi-four">
                {baziResult.pillars.map(p => (
                  <div key={p.label} className={`cb-bazi-col${p.isDayMaster ? ' dm' : ''}`}>
                    <div style={{ fontSize: '0.7rem', color: '#4A443F' }}>{p.label}</div>
                    <div style={{ fontSize: '0.72rem', color: p.isDayMaster ? '#9A3426' : '#855E1E', fontWeight: 700, margin: '2px 0' }}>{p.tenGod}</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1A1816', lineHeight: 1.25 }}>{p.stem}</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#2B1F17', lineHeight: 1.25 }}>{p.branch}</div>
                    <div style={{ fontSize: '0.68rem', color: '#4A443F', marginTop: '4px' }}>
                      {p.stemEl} / {p.branchEl}
                    </div>
                    <div style={{ fontSize: '0.66rem', color: '#635A52', marginTop: '2px' }}>
                      藏：{p.hidden.join(' ')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cb-el-bars">
                {ELEMENT_ORDER.map(el => (
                  <div key={el} className="cb-el-chip">
                    <div style={{ color: '#855E1E', fontWeight: 700 }}>{el}</div>
                    <div style={{ color: '#1A1816', fontWeight: 600 }}>{baziResult.counts[el]} 個</div>
                  </div>
                ))}
              </div>

              <div style={{ fontSize: '0.8rem', color: '#1A1816', background: '#FCF9F3', borderRadius: '8px', padding: '10px 11px', border: '1px solid rgba(140, 106, 62, 0.28)', marginBottom: '10px', lineHeight: 1.72 }}>
                <div><strong style={{ color: '#855E1E' }}>月令氣候初判：</strong>{baziResult.seasonClimate}</div>
                <div style={{ marginTop: '4px', color: '#4A443F', fontSize: '0.77rem' }}>
                  註：正統喜用神須合參月令寒暖燥濕、通關調候與地支刑沖會合，絕不可僅以表面五行缺什麼就補什麼；完整喜用吉色與格局詳批，請點下方前往預約深度批算。
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', color: '#4A3528', fontWeight: 700 }}>
                  大運走勢：{baziResult.startAgeText}
                </div>
                <div className="cb-dayun-row">
                  {baziResult.dayunList.map((dy, idx) => (
                    <div key={idx} className="cb-dayun-box">
                      <div style={{ fontSize: '0.66rem', color: '#4A443F' }}>{dy.age}</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1A1816', margin: '1px 0' }}>{dy.pillar}</div>
                      <div style={{ fontSize: '0.66rem', color: '#855E1E', fontWeight: 600 }}>{dy.tenGod}</div>
                      <div style={{ fontSize: '0.64rem', color: '#635A52' }}>{dy.year}</div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn-art-buy"
                style={{ marginTop: '12px' }}
                onClick={scrollToPaidServices}
              >
                已記錄生辰・前往選購八大深度批算與擇日 ↓
              </button>
            </div>
          )}
        </form>
      )}

      {/* 專屬宣傳分享按鈕列 */}
      <div className="cb-share-bar">
        <button type="button" className="btn btn-o" onClick={copyShareUrl} style={{ fontSize: '0.78rem', padding: '7px 14px' }}>
          🔗 複製萬年曆與排盤宣傳連結
        </button>
        {!standalone && (
          <a href="/calendar" className="btn btn-o" style={{ fontSize: '0.78rem', padding: '7px 14px', textDecoration: 'none' }}>
            ✨ 開啟獨立大畫面版本
          </a>
        )}
      </div>
    </section>
  );
}

// =====================================================================
// 元件二：八大付費測算、數字占卜與正統擇日（獨立置於四大數字配置正下方）
// =====================================================================
export function PaidMetaphysicsSection({ onAddService, baziSummary = '', standalone = false }) {
  const [divQuestion, setDivQuestion] = useState('');
  const [divNumbers, setDivNumbers] = useState('');
  const [showPaidGuide, setShowPaidGuide] = useState(false);

  const handleBuyPaidService = (svc, e) => {
    let remarkSnippet = '';
    if (svc.isDivination) {
      const q = divQuestion.trim();
      const n = divNumbers.trim();
      if (q || n) {
        remarkSnippet = `【數字占卜問事】問事：${q || '（請於備註補充）'}｜數字：${n || '（請於備註補充）'}`;
      } else {
        remarkSnippet = '【數字占卜問事】問事內容：____ ｜ 數字（一組或長串皆可）：____';
      }
    } else if (baziSummary) {
      remarkSnippet = `【${svc.name}】${baziSummary}`;
    } else {
      remarkSnippet = `【${svc.name}】生辰：國曆____年__月__日 __時（男/女）`;
    }

    if (onAddService) {
      onAddService(svc.name, svc.price, svc.id, remarkSnippet, e);
    }
  };

  return (
    <section id="metaphysics-services" className="section-block" style={{ scrollMarginTop: '72px', marginTop: standalone ? '24px' : '28px' }}>
      <style jsx>{`
        .pm-div-box {
          background: #FCF9F3;
          border: 1.25px solid rgba(168, 124, 50, 0.5);
          border-radius: 10px;
          padding: 14px 13px;
          margin: 12px 0 14px 0;
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
        }
        .pm-bazi-badge {
          background: #F3ECE0;
          border: 1px solid rgba(168, 124, 50, 0.5);
          border-radius: 8px;
          padding: 9px 11px;
          margin-bottom: 12px;
          font-size: 0.78rem;
          color: #2B1F17;
          line-height: 1.6;
        }
        .pm-paid-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-top: 10px;
        }
      `}</style>

      <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
        <h3 className="banner-title">八字批算・占卜與擇日</h3>
        <AntiqueGoldDivider id={standalone ? 'div-pm-page' : 'div-pm-home'} />
        <p className="banner-sub">正統推演 ・ 專屬批算 ・ 擇吉避煞</p>
        <p className="banner-desc">
          依循正統<strong style={{ color: '#4A3528' }}>月令氣候、寒暖燥濕、五行流通與地支刑沖會合</strong>深度推演，非坊間罐頭程式簡批。所有測算完成後以<strong style={{ color: '#4A3528' }}>完整文字報告寄至信箱</strong>，或者可於結帳備註正確收件地址註明需要<strong style={{ color: '#4A3528' }}>紙本寄件</strong>，並依法開立紙本發票寄出。
        </p>
      </div>

      <button
        type="button"
        className="art-guide-toggle"
        onClick={() => setShowPaidGuide(prev => !prev)}
        aria-expanded={showPaidGuide}
      >
        <span>📌 深度批算、數字占卜與正統擇日交付／發票說明</span>
        <span style={{ flexShrink: 0, color: '#4A3528', fontSize: '0.78rem', fontWeight: 700 }}>{showPaidGuide ? '收合 ▴' : '展開 ▾'}</span>
      </button>

      {showPaidGuide && (
        <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '12px', fontSize: '0.82rem' }}>
          <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
            <li><strong style={{ color: '#855E1E' }}>1. 交付方式與紙本發票：</strong>完成後以完整文字報告寄至您的電子信箱，或者備註正確收件地址註明需要紙本寄件，均依法開立紙本統一發票寄出。</li>
            <li><strong style={{ color: '#855E1E' }}>2. 數字占卜問事填寫：</strong>請靜心默念單一具體問題，於下方或結帳備註填寫「想問什麼事」以及憑直覺想到的「一組數字或一長串數字皆可」。</li>
            <li><strong style={{ color: '#855E1E' }}>3. 正統擇日備註：</strong>選購「八字選開業吉日」請備註預計開業月份；選購「八字選婚嫁吉日」請備註男女雙方生辰、預計婚期與雙方父母生肖。</li>
            <li><strong style={{ color: '#855E1E' }}>4. 客製化服務聲明：</strong>所有批算、占卜與擇日均屬依個人資料推演之客製化線上服務，為《消費者保護法》例外商品類別，不適用 7 天鑑賞期。</li>
          </ul>
        </div>
      )}

      {baziSummary && (
        <div className="pm-bazi-badge">
          <strong style={{ color: '#24613B' }}>✓ 已自動記住您剛排出的生辰八字：</strong>
          <span>{baziSummary}</span>
          <div style={{ fontSize: '0.74rem', color: '#4A443F', marginTop: '2px' }}>點選下方任一八字批算或擇日服務時，會自動帶入結帳備註。</div>
        </div>
      )}

      {/* 數字占卜問事專屬填寫區 */}
      <div className="pm-div-box">
        <h4 style={{ color: '#2B1F17', fontSize: '0.92rem', fontWeight: 700, marginBottom: '4px' }}>
          數字占卜問事・專屬備註填寫（選購占卜自動帶入購物車）
        </h4>
        <p style={{ fontSize: '0.78rem', color: '#4A443F', marginBottom: '9px', lineHeight: 1.65 }}>
          請靜心默念您想問的單一具體事項，填寫問題與數字（一組數字或一長串數字皆可），再點下方「數字占卜問事」選購即可：
        </p>
        <input
          type="text"
          value={divQuestion}
          onChange={(e) => setDivQuestion(e.target.value)}
          placeholder="請備註想問什麼事（例如：今年轉換跑道合適嗎？）"
          style={{ marginBottom: '8px' }}
        />
        <input
          type="text"
          value={divNumbers}
          onChange={(e) => setDivNumbers(e.target.value)}
          placeholder="請備註一組數字，或憑直覺輸入一長串數字皆可"
          style={{ marginBottom: '0' }}
        />
      </div>

      {/* 八大付費測算與擇日服務（2×4 工整對稱） */}
      <div className="pm-paid-grid">
        {PAID_SERVICES.map(svc => (
          <div className="s-card" key={svc.id}>
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1A1816', fontSize: '0.93rem', fontWeight: 700, marginBottom: '5px' }}>
                <ServiceIcon type={svc.icon} />
                <span>{svc.name}</span>
              </h4>
              <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.98rem', marginBottom: '6px' }}>
                NT$ {svc.price.toLocaleString()}
              </div>
              <p style={{ fontSize: '0.78rem', color: '#4A443F', lineHeight: 1.65 }}>{svc.desc}</p>
            </div>
            <div className="art-btn-group">
              <button
                type="button"
                className="btn-art-buy"
                onClick={(e) => handleBuyPaidService(svc, e)}
              >
                選購｜${svc.price.toLocaleString()}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
