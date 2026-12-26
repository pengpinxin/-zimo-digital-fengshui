// 品心美學・正統正規紫微斗數安星運算引擎（純確定性・無外部依賴）
// 嚴格依循《紫微斗數全書》正統規則：農曆正月初一換年、五虎遁定宮干、納音定五行局、三方四正與生年／大限／流年四化。

import { solarToLunarExact } from './baziProEngine';

export const ZIWEI_PLANS = [
  { key: 'single', title: '單命盤全詳批', duration: '綁定本盤永久保存', price: 880, badge: '單盤解鎖', days: -1 },
  { key: 'month', title: '30 天通行', duration: '30 天不限命盤數', price: 1580, badge: '親友合參', days: 30 },
  { key: 'year', title: '年度通行', duration: '365 天不限次排盤', price: 2880, badge: '推薦・$240/月', days: 365 },
  { key: 'lifetime', title: '終身永久', duration: '永久免續費', price: 5880, badge: '一次買斷', days: 0 },
];

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const ZODIACS = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
export const SHICHEN_SHORT = ['子時', '丑時', '寅時', '卯時', '辰時', '巳時', '午時', '未時', '申時', '酉時', '戌時', '亥時'];

// 正統十二宮名（由命宮起逆時針排列）
export const PALACE_NAMES = [
  '命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄',
  '遷移', '交友', '官祿', '田宅', '福德', '父母',
];

// 十二宮傳統方盤 4×4 座標（巳午未申在頂、辰酉左右、卯戌左右、寅丑子亥在底）
export const PALACE_GRID_POS = [
  { branch: 5, row: 0, col: 0 }, // 巳
  { branch: 6, row: 0, col: 1 }, // 午
  { branch: 7, row: 0, col: 2 }, // 未
  { branch: 8, row: 0, col: 3 }, // 申
  { branch: 4, row: 1, col: 0 }, // 辰
  { branch: 9, row: 1, col: 3 }, // 酉
  { branch: 3, row: 2, col: 0 }, // 卯
  { branch: 10, row: 2, col: 3 }, // 戌
  { branch: 2, row: 3, col: 0 }, // 寅
  { branch: 1, row: 3, col: 1 }, // 丑
  { branch: 0, row: 3, col: 2 }, // 子
  { branch: 11, row: 3, col: 3 }, // 亥
];

// 六十甲子納音五行（每兩干支一組，共 30 組）
const NAYIN_30_EL = [
  '金', '火', '木', '土', '金', '火', '水', '土', '金', '木',
  '水', '土', '火', '木', '水', '金', '火', '木', '土', '金',
  '火', '水', '土', '金', '木', '水', '土', '火', '木', '水',
];

const NAYIN_30_NAME = [
  '海中金', '爐中火', '大林木', '路旁土', '劍鋒金', '山頭火', '澗下水', '城頭土', '白蠟金', '楊柳木',
  '泉中水', '屋上土', '霹靂火', '松柏木', '長流水', '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆燈火', '天河水', '大驛土', '釵釧金', '桑柘木', '大溪水', '沙中土', '天上火', '石榴木', '大海水',
];

const BUREAU_BY_EL = {
  水: { num: 2, name: '水二局', el: '水' },
  木: { num: 3, name: '木三局', el: '木' },
  金: { num: 4, name: '金四局', el: '金' },
  土: { num: 5, name: '土五局', el: '土' },
  火: { num: 6, name: '火六局', el: '火' },
};

// 正統十干四化表（《紫微斗數全書》通行正統版：[化祿, 化權, 化科, 化忌]）
export const SIHUA_TABLE = {
  0: { 祿: '廉貞', 權: '破軍', 科: '武曲', 忌: '太陽' }, // 甲
  1: { 祿: '天機', 權: '天梁', 科: '紫微', 忌: '太陰' }, // 乙
  2: { 祿: '天同', 權: '天機', 科: '文昌', 忌: '廉貞' }, // 丙
  3: { 祿: '太陰', 權: '天同', 科: '天機', 忌: '巨門' }, // 丁
  4: { 祿: '貪狼', 權: '太陰', 科: '右弼', 忌: '天機' }, // 戊
  5: { 祿: '武曲', 權: '貪狼', 科: '天梁', 忌: '文曲' }, // 己
  6: { 祿: '太陽', 權: '武曲', 科: '太陰', 忌: '天同' }, // 庚
  7: { 祿: '巨門', 權: '太陽', 科: '文曲', 忌: '文昌' }, // 辛
  8: { 祿: '天梁', 權: '紫微', 科: '左輔', 忌: '武曲' }, // 壬
  9: { 祿: '破軍', 權: '巨門', 科: '太陰', 忌: '貪狼' }, // 癸
};

// 十四主星於十二地支（子0..亥11）正統廟旺平陷表
export const MAJOR_BRIGHTNESS = {
  紫微: ['平', '廟', '廟', '旺', '得', '旺', '廟', '廟', '旺', '平', '得', '旺'],
  天機: ['廟', '陷', '得', '旺', '利', '平', '廟', '陷', '得', '旺', '利', '平'],
  太陽: ['陷', '不', '旺', '廟', '旺', '旺', '廟', '得', '得', '平', '陷', '陷'],
  武曲: ['旺', '廟', '得', '利', '廟', '平', '旺', '廟', '得', '利', '廟', '平'],
  天同: ['旺', '不', '利', '平', '平', '廟', '陷', '不', '旺', '平', '平', '廟'],
  廉貞: ['平', '利', '廟', '平', '利', '陷', '平', '利', '廟', '平', '利', '陷'],
  天府: ['廟', '廟', '廟', '得', '廟', '得', '旺', '廟', '得', '旺', '廟', '得'],
  太陰: ['廟', '廟', '旺', '陷', '陷', '陷', '陷', '不', '利', '旺', '旺', '廟'],
  貪狼: ['旺', '廟', '平', '利', '廟', '陷', '旺', '廟', '平', '利', '廟', '陷'],
  巨門: ['旺', '不', '廟', '廟', '陷', '旺', '旺', '不', '廟', '廟', '陷', '旺'],
  天相: ['廟', '廟', '廟', '陷', '得', '得', '廟', '得', '廟', '陷', '得', '得'],
  天梁: ['廟', '旺', '廟', '廟', '旺', '陷', '廟', '旺', '陷', '得', '旺', '陷'],
  七殺: ['旺', '廟', '廟', '旺', '平', '平', '旺', '廟', '廟', '旺', '平', '平'],
  破軍: ['廟', '旺', '得', '陷', '旺', '平', '廟', '旺', '得', '陷', '旺', '平'],
};

export const MAJOR_STAR_EL = {
  紫微: '土', 天機: '木', 太陽: '火', 武曲: '金', 天同: '水', 廉貞: '火',
  天府: '土', 太陰: '水', 貪狼: '木', 巨門: '水', 天相: '水', 天梁: '土', 七殺: '金', 破軍: '水',
};

// 命主（依命宮地支）與身主（依生年地支）正統口訣
const MING_ZHU_TABLE = ['貪狼', '巨門', '祿存', '文曲', '廉貞', '武曲', '破軍', '武曲', '廉貞', '文曲', '祿存', '巨門'];
const SHEN_ZHU_TABLE = ['火星', '天相', '天梁', '天同', '文昌', '天機', '火星', '天相', '天梁', '天同', '文昌', '天機'];

const LUCKY_STARS_SET = new Set(['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞', '祿存', '天馬']);
const SHA_STARS_SET = new Set(['擎羊', '陀羅', '火星', '鈴星', '地空', '地劫']);

function mod12(n) {
  return ((n % 12) + 12) % 12;
}

function mod10(n) {
  return ((n % 10) + 10) % 10;
}

function getJiaziIndex(stemIdx, branchIdx) {
  const diff = mod12(stemIdx - branchIdx);
  return (diff / 2) * 10 + stemIdx;
}

// 正統《全書》安紫微星公式
function getZiweiBranch(lunarDay, bureauNum) {
  const rem = lunarDay % bureauNum;
  const x = rem === 0 ? 0 : bureauNum - rem;
  const q = (lunarDay + x) / bureauNum;
  const basePos = 2 + (q - 1);
  if (x === 0) return mod12(basePos);
  return x % 2 === 1 ? mod12(basePos - x) : mod12(basePos + x);
}

// 取得星曜四化標記（生年／大限／流年）
function getStarSihuaMarks(starName, stemIdx) {
  const tbl = SIHUA_TABLE[stemIdx];
  if (!tbl) return '';
  if (tbl.祿 === starName) return '祿';
  if (tbl.權 === starName) return '權';
  if (tbl.科 === starName) return '科';
  if (tbl.忌 === starName) return '忌';
  return '';
}

// 辨識正統紫微經典格局
function detectClassicPatterns(palacesByBranch, mingBranch, yearStemIdx) {
  const patterns = [];
  const mingP = palacesByBranch[mingBranch];
  const oppP = palacesByBranch[mod12(mingBranch + 6)];
  const trine1 = palacesByBranch[mod12(mingBranch + 4)];
  const trine2 = palacesByBranch[mod12(mingBranch + 8)];

  const mingMajors = mingP.majors.map((s) => s.name);
  const effectiveMajors = mingMajors.length > 0 ? mingMajors : oppP.majors.map((s) => s.name);
  const sanfangMajors = [
    ...mingP.majors,
    ...oppP.majors,
    ...trine1.majors,
    ...trine2.majors,
  ].map((s) => s.name);

  const sanfangAux = [
    ...mingP.lucky,
    ...oppP.lucky,
    ...trine1.lucky,
    ...trine2.lucky,
  ].map((s) => s.name);

  const sanfangSihua = [
    ...mingP.majors, ...mingP.lucky,
    ...oppP.majors, ...oppP.lucky,
    ...trine1.majors, ...trine1.lucky,
    ...trine2.majors, ...trine2.lucky,
  ].map((s) => s.natalHua).filter(Boolean);

  if (mingMajors.length === 0) {
    patterns.push({
      name: '命無正曜・借星安宮',
      desc: '命宮無主星而借對宮遷移主星為用，心性彈性大、適應環境力強，出外發展或跨領域歷練往往更能見出格局。',
    });
  }

  if (effectiveMajors.includes('紫微') && effectiveMajors.includes('天府')) {
    patterns.push({
      name: '紫府同宮格',
      desc: '南北斗雙帝星同守命軸，氣度穩重厚實，既有開創統御之力，亦具守成積累之底蘊。',
    });
  } else if (sanfangMajors.includes('紫微') && sanfangMajors.includes('天府')) {
    patterns.push({
      name: '紫府朝垣格',
      desc: '紫微與天府於三方四正呼應相照，主格局端正、貴人運佳，中年後地位與資產多能穩步紮根。',
    });
  }

  if (['七殺', '破軍', '貪狼'].some((n) => effectiveMajors.includes(n))) {
    patterns.push({
      name: '殺破狼動局格',
      desc: '三方匯聚七殺、破軍、貪狼，人生具開創與轉型動能，不甘平淡守舊，善抓時代變局便能大展長才。',
    });
  }

  if (['天機', '太陰', '天同', '天梁'].some((n) => effectiveMajors.includes(n)) &&
      ['天機', '太陰', '天同', '天梁'].filter((n) => sanfangMajors.includes(n)).length >= 3) {
    patterns.push({
      name: '機月同梁格',
      desc: '三方會齊機月同梁，心思細膩、重視條理與人文專業，利於制度體系、專業顧問、教育策劃與穩健長久事業。',
    });
  }

  if (sanfangMajors.includes('天府') && sanfangMajors.includes('天相')) {
    patterns.push({
      name: '府相朝垣格',
      desc: '天府財庫與天相印星於三方拱照，處事得體、重信用與人際分寸，一生衣食豐足、易獲長上信重。',
    });
  }

  if (sanfangMajors.includes('太陽') && sanfangMajors.includes('太陰')) {
    const sunObj = [...mingP.majors, ...oppP.majors, ...trine1.majors, ...trine2.majors].find((s) => s.name === '太陽');
    const moonObj = [...mingP.majors, ...oppP.majors, ...trine1.majors, ...trine2.majors].find((s) => s.name === '太陰');
    if (sunObj && moonObj && ['廟', '旺', '得'].includes(sunObj.brightness) && ['廟', '旺', '得'].includes(moonObj.brightness)) {
      patterns.push({
        name: '日月並明格',
        desc: '太陽與太陰皆得廟旺吉位交輝，明理大度、洞察敏銳，進退有節且具長遠名聲與福澤。',
      });
    }
  }

  if (effectiveMajors.includes('紫微') && (sanfangAux.includes('左輔') || sanfangAux.includes('右弼'))) {
    patterns.push({
      name: '君臣慶會格',
      desc: '帝星得輔弼相佐，代表不孤軍奮戰，能凝聚賢能夥伴共同成事，領導與資源整合力顯著提升。',
    });
  }

  if (sanfangSihua.includes('祿') && sanfangSihua.includes('權') && sanfangSihua.includes('科')) {
    patterns.push({
      name: '三奇嘉會格',
      desc: '生年化祿、化權、化科同會命宮三方四正，為紫微上佳吉格，主才華、名聲與財祿相輔相成。',
    });
  } else if (sanfangAux.includes('祿存') && sanfangSihua.includes('祿')) {
    patterns.push({
      name: '雙祿交流格',
      desc: '祿存與生年化祿於三方會照，財源與機會流通順暢，善於將專業與信用轉化為穩健資產。',
    });
  }

  if (sanfangAux.includes('祿存') && sanfangAux.includes('天馬')) {
    patterns.push({
      name: '祿馬交馳格',
      desc: '祿存會天馬，主動中生財、跨區拓展或多元管道收益佳，越懂得走出去連結市場越見收穫。',
    });
  }

  if (sanfangAux.includes('文昌') && sanfangAux.includes('文曲')) {
    patterns.push({
      name: '昌曲會照格',
      desc: '文昌、文曲雙文星匯聚三方，思維雅致、文字表達與美學品味出眾，利於學術、創作與專業品牌建立。',
    });
  }

  if (patterns.length === 0) {
    const yearSihua = SIHUA_TABLE[yearStemIdx];
    patterns.push({
      name: '中正穩健格',
      desc: `命盤星曜分布平實有序，生年「${yearSihua.祿}化祿、${yearSihua.權}化權」為一生助力重心，踏實深耕本業自有穩健福報。`,
    });
  }

  return patterns.slice(0, 4);
}

// 計算單一宮位能量分數（62 ~ 96）
function scorePalace(palace, oppPalace) {
  let score = 74;
  const brightWeight = { 廟: 7, 旺: 5, 得: 3, 利: 1.5, 平: 0, 不: -2.5, 陷: -4.5 };

  if (palace.majors.length > 0) {
    const avgB = palace.majors.reduce((acc, s) => acc + (brightWeight[s.brightness] ?? 0), 0) / palace.majors.length;
    score += avgB;
  } else if (oppPalace && oppPalace.majors.length > 0) {
    // 借對宮主星，保留 70% 權重
    const avgB = oppPalace.majors.reduce((acc, s) => acc + (brightWeight[s.brightness] ?? 0), 0) / oppPalace.majors.length;
    score += avgB * 0.7;
  }

  score += Math.min(12, palace.lucky.length * 3.5);
  const shaPenalty = palace.sha.length * 3.2;
  const hasStrongMajor = palace.majors.some((s) => ['廟', '旺'].includes(s.brightness));
  score -= hasStrongMajor ? shaPenalty * 0.65 : shaPenalty;

  const allStars = [...palace.majors, ...palace.lucky];
  allStars.forEach((s) => {
    if (s.natalHua === '祿') score += 6;
    if (s.natalHua === '權') score += 4;
    if (s.natalHua === '科') score += 3.5;
    if (s.natalHua === '忌') score -= 4.5;
  });

  return Math.max(60, Math.min(96, Math.round(score)));
}

/**
 * 計算完整正統紫微斗數命盤
 * @param {object} input
 * @param {number} input.year - 國曆出生年（1910~2026）
 * @param {number} input.month - 國曆出生月（1~12）
 * @param {number} input.day - 國曆出生日（1~31）
 * @param {number} input.shichen - 時辰索引 0=子..11=亥
 * @param {'male'|'female'} input.gender - 性別
 * @param {number} [input.targetYear] - 流年查詢西元年（預設當年）
 */
export function calculateZiweiChart({ year, month, day, shichen = 6, gender = 'female', targetYear }) {
  const sy = Number(year) || 1990;
  const sm = Number(month) || 6;
  const sd = Number(day) || 15;
  const sc = Math.min(11, Math.max(0, Number(shichen) || 0));
  const gd = gender === 'male' ? 'male' : 'female';
  const curYear = Number(targetYear) || new Date().getFullYear();

  // 1. 精準國曆轉農曆（正統紫微以農曆正月初一換年）
  const lunar = solarToLunarExact(sy, sm, sd);
  const lunarYear = lunar.lunarYear;
  const lunarMonth = lunar.month;
  const lunarDay = lunar.day;
  const isLeapMonth = Boolean(lunar.isLeap);

  // 閏月正統分半法則：初一至十五作本月，十六至月底作次月
  const effMonth = isLeapMonth && lunarDay > 15 ? (lunarMonth % 12) + 1 : lunarMonth;

  const yearStemIdx = mod10(lunarYear - 4);
  const yearBranchIdx = mod12(lunarYear - 4);
  const yearPillar = `${STEMS[yearStemIdx]}${BRANCHES[yearBranchIdx]}`;
  const isYangYear = yearStemIdx % 2 === 0;
  const yinYangGender = `${isYangYear ? '陽' : '陰'}${gd === 'male' ? '男' : '女'}`;

  // 2. 定命宮、身宮地支
  const mingBranch = mod12(2 + (effMonth - 1) - sc);
  const shenBranch = mod12(2 + (effMonth - 1) + sc);

  // 3. 五虎遁定十二宮天干
  const yinStem = ((yearStemIdx % 5) * 2 + 2) % 10;
  const palaceStems = Array.from({ length: 12 }, (_, br) => (yinStem + mod12(br - 2)) % 10);

  // 4. 依命宮干支納音定五行局
  const mingStemIdx = palaceStems[mingBranch];
  const mingJiaziIdx = getJiaziIndex(mingStemIdx, mingBranch);
  const mingNayinIdx = Math.floor(mingJiaziIdx / 2);
  const bureauEl = NAYIN_30_EL[mingNayinIdx];
  const bureau = BUREAU_BY_EL[bureauEl];
  const mingNayin = NAYIN_30_NAME[mingNayinIdx];

  // 5. 初始化十二宮資料結構（索引為地支 0=子..11=亥）
  const palaces = Array.from({ length: 12 }, (_, br) => {
    const palaceNameIdx = mod12(mingBranch - br);
    return {
      branchIdx: br,
      branch: BRANCHES[br],
      stemIdx: palaceStems[br],
      stem: STEMS[palaceStems[br]],
      ganzhi: `${STEMS[palaceStems[br]]}${BRANCHES[br]}`,
      name: PALACE_NAMES[palaceNameIdx],
      palaceOrder: palaceNameIdx,
      isMing: br === mingBranch,
      isShen: br === shenBranch,
      majors: [],
      lucky: [],
      sha: [],
      misc: [],
      dayunRange: '',
      dayunStartAge: 0,
      dayunEndAge: 0,
      sanfang: {
        self: br,
        opposite: mod12(br + 6),
        trineA: mod12(br + 4),
        trineB: mod12(br + 8),
      },
      score: 75,
    };
  });

  // 流年干支與流年命宮
  const targetYearStemIdx = mod10(curYear - 4);
  const targetYearBranchIdx = mod12(curYear - 4);
  const xuAge = Math.max(1, curYear - lunarYear + 1);

  // 6. 十年大限（陽男陰女順行，陰男陽女逆行）
  const dayunDir = (isYangYear && gd === 'male') || (!isYangYear && gd === 'female') ? 1 : -1;
  const dayunList = [];
  for (let k = 0; k < 12; k += 1) {
    const br = mod12(mingBranch + k * dayunDir);
    const startAge = bureau.num + k * 10;
    const endAge = startAge + 9;
    palaces[br].dayunStartAge = startAge;
    palaces[br].dayunEndAge = endAge;
    palaces[br].dayunRange = `${startAge}-${endAge}`;
    dayunList.push({
      index: k,
      branchIdx: br,
      branch: BRANCHES[br],
      stemIdx: palaces[br].stemIdx,
      stem: palaces[br].stem,
      ganzhi: palaces[br].ganzhi,
      palaceName: palaces[br].name,
      startAge,
      endAge,
      startYear: lunarYear + startAge - 1,
      endYear: lunarYear + endAge - 1,
      sihua: SIHUA_TABLE[palaces[br].stemIdx],
    });
  }

  let currentDayunIdx = dayunList.findIndex((d) => xuAge >= d.startAge && xuAge <= d.endAge);
  if (currentDayunIdx < 0) currentDayunIdx = 0;
  const currentDayun = dayunList[currentDayunIdx];

  const makeStarObj = (name, br, type) => ({
    name,
    type,
    brightness: type === 'major' ? (MAJOR_BRIGHTNESS[name]?.[br] || '平') : '',
    el: MAJOR_STAR_EL[name] || '',
    natalHua: getStarSihuaMarks(name, yearStemIdx),
    dayunHua: getStarSihuaMarks(name, currentDayun.stemIdx),
    liunianHua: getStarSihuaMarks(name, targetYearStemIdx),
  });

  // 7. 安紫微與天府十四主星
  const ziweiBr = getZiweiBranch(lunarDay, bureau.num);
  const tianfuBr = mod12(4 - ziweiBr);

  const majorPlacements = [
    ['紫微', ziweiBr],
    ['天機', mod12(ziweiBr - 1)],
    ['太陽', mod12(ziweiBr - 3)],
    ['武曲', mod12(ziweiBr - 4)],
    ['天同', mod12(ziweiBr - 5)],
    ['廉貞', mod12(ziweiBr - 8)],
    ['天府', tianfuBr],
    ['太陰', mod12(tianfuBr + 1)],
    ['貪狼', mod12(tianfuBr + 2)],
    ['巨門', mod12(tianfuBr + 3)],
    ['天相', mod12(tianfuBr + 4)],
    ['天梁', mod12(tianfuBr + 5)],
    ['七殺', mod12(tianfuBr + 6)],
    ['破軍', mod12(tianfuBr + 10)],
  ];

  majorPlacements.forEach(([star, br]) => {
    palaces[br].majors.push(makeStarObj(star, br, 'major'));
  });

  // 8. 安六吉星、祿存、天馬
  const zuofuBr = mod12(4 + effMonth - 1);
  const youbiBr = mod12(10 - (effMonth - 1));
  const wenchangBr = mod12(10 - sc);
  const wenquBr = mod12(4 + sc);

  const kuiYueTable = [
    [1, 7], // 甲
    [0, 8], // 乙
    [11, 9], // 丙
    [11, 9], // 丁
    [1, 7], // 戊
    [0, 8], // 己
    [1, 7], // 庚
    [6, 2], // 辛
    [3, 5], // 壬
    [3, 5], // 癸
  ];
  const [tiankuiBr, tianyueBr] = kuiYueTable[yearStemIdx];

  const lucunTable = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  const lucunBr = lucunTable[yearStemIdx];
  const qingyangBr = mod12(lucunBr + 1);
  const tuoluoBr = mod12(lucunBr - 1);

  const tianmaMap = { 2: 8, 6: 8, 10: 8, 8: 2, 0: 2, 4: 2, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 };
  const tianmaBr = tianmaMap[yearBranchIdx];

  [
    ['左輔', zuofuBr],
    ['右弼', youbiBr],
    ['文昌', wenchangBr],
    ['文曲', wenquBr],
    ['天魁', tiankuiBr],
    ['天鉞', tianyueBr],
    ['祿存', lucunBr],
    ['天馬', tianmaBr],
  ].forEach(([star, br]) => {
    palaces[br].lucky.push(makeStarObj(star, br, 'lucky'));
  });

  // 9. 安六煞星（擎羊、陀羅、火星、鈴星、地空、地劫）
  let huoStart = 2;
  let lingStart = 10;
  if ([2, 6, 10].includes(yearBranchIdx)) { huoStart = 1; lingStart = 3; }
  else if ([8, 0, 4].includes(yearBranchIdx)) { huoStart = 2; lingStart = 10; }
  else if ([5, 9, 1].includes(yearBranchIdx)) { huoStart = 3; lingStart = 10; }
  else { huoStart = 9; lingStart = 10; }

  const huoxingBr = mod12(huoStart + sc);
  const lingxingBr = mod12(lingStart + sc);
  const dikongBr = mod12(11 - sc);
  const dijieBr = mod12(11 + sc);

  [
    ['擎羊', qingyangBr],
    ['陀羅', tuoluoBr],
    ['火星', huoxingBr],
    ['鈴星', lingxingBr],
    ['地空', dikongBr],
    ['地劫', dijieBr],
  ].forEach(([star, br]) => {
    palaces[br].sha.push(makeStarObj(star, br, 'sha'));
  });

  // 10. 雜曜（紅鸞、天喜、天刑、天姚）
  const hongluanBr = mod12(3 - yearBranchIdx);
  const tianxiBr = mod12(hongluanBr + 6);
  const tianxingBr = mod12(9 + effMonth - 1);
  const tianyaoBr = mod12(1 + effMonth - 1);

  [
    ['紅鸞', hongluanBr],
    ['天喜', tianxiBr],
    ['天刑', tianxingBr],
    ['天姚', tianyaoBr],
  ].forEach(([star, br]) => {
    palaces[br].misc.push(makeStarObj(star, br, 'misc'));
  });

  // 11. 計算各宮評分
  palaces.forEach((p) => {
    p.score = scorePalace(p, palaces[p.sanfang.opposite]);
  });

  // 12. 辨識正統經典格局與四化落宮表
  const patterns = detectClassicPatterns(palaces, mingBranch, yearStemIdx);

  const findStarPalace = (starName) => {
    for (const p of palaces) {
      if (p.majors.some((s) => s.name === starName) || p.lucky.some((s) => s.name === starName)) {
        return p;
      }
    }
    return palaces[mingBranch];
  };

  const natalSihuaRaw = SIHUA_TABLE[yearStemIdx];
  const natalSihua = ['祿', '權', '科', '忌'].map((type) => {
    const star = natalSihuaRaw[type];
    const p = findStarPalace(star);
    return { type, star, palaceName: p.name, branch: p.branch, branchIdx: p.branchIdx };
  });

  const liunianSihuaRaw = SIHUA_TABLE[targetYearStemIdx];
  const liunianSihua = ['祿', '權', '科', '忌'].map((type) => {
    const star = liunianSihuaRaw[type];
    const p = findStarPalace(star);
    return { type, star, palaceName: p.name, branch: p.branch, branchIdx: p.branchIdx };
  });

  const mingPalace = palaces[mingBranch];
  const shenPalace = palaces[shenBranch];
  const liunianPalace = palaces[targetYearBranchIdx];

  const mingMainNames = mingPalace.majors.length > 0
    ? mingPalace.majors.map((s) => `${s.name}(${s.brightness})`).join('、')
    : `無主星（借對宮：${palaces[mingPalace.sanfang.opposite].majors.map((s) => s.name).join('、')}）`;

  // 單盤授權唯一識別碼（簡短固定，符合綠界 CustomField3 長度限制）
  const compactDate = `${sy}${String(sm).padStart(2, '0')}${String(sd).padStart(2, '0')}`;
  const caseId = `${compactDate}-${sc}-${gd === 'male' ? 'm' : 'f'}`;

  return {
    caseId,
    compactDate,
    input: {
      year: sy,
      month: sm,
      day: sd,
      shichen: sc,
      shichenLabel: SHICHEN_SHORT[sc],
      gender: gd,
      genderLabel: gd === 'male' ? '男命（乾造）' : '女命（坤造）',
      targetYear: curYear,
    },
    lunar: {
      year: lunarYear,
      month: lunarMonth,
      effMonth,
      day: lunarDay,
      isLeap: isLeapMonth,
      yearStemIdx,
      yearBranchIdx,
      yearPillar,
      zodiac: ZODIACS[yearBranchIdx],
      fullText: `${lunarYear}年（${yearPillar}）${lunar.monthLabel}${lunar.dayLabel} ${SHICHEN_SHORT[sc]}`,
      leapNote: isLeapMonth
        ? (lunarDay > 15 ? '閏月下半月，依正統法作次月論' : '閏月上半月，依正統法作本月論')
        : '',
    },
    solarText: `${sy} 年 ${sm} 月 ${sd} 日 ${SHICHEN_SHORT[sc]}`,
    yinYangGender,
    bureau,
    mingNayin,
    mingZhu: MING_ZHU_TABLE[mingBranch],
    shenZhu: SHEN_ZHU_TABLE[yearBranchIdx],
    mingBranch,
    shenBranch,
    mingPalace,
    shenPalace,
    mingMainNames,
    palaces,
    palacesByOrder: PALACE_NAMES.map((name) => palaces.find((p) => p.name === name)),
    patterns,
    natalSihua,
    dayunDir,
    dayunList,
    currentDayunIdx,
    currentDayun,
    liunian: {
      year: curYear,
      stemIdx: targetYearStemIdx,
      branchIdx: targetYearBranchIdx,
      pillar: `${STEMS[targetYearStemIdx]}${BRANCHES[targetYearBranchIdx]}`,
      zodiac: ZODIACS[targetYearBranchIdx],
      xuAge,
      palace: liunianPalace,
      sihua: liunianSihua,
    },
    starSets: { LUCKY_STARS_SET, SHA_STARS_SET },
  };
}
