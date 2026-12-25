'use client';
import { useState, useEffect, useMemo } from 'react';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIACS = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const STEM_ELEMENTS = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const BRANCH_ELEMENTS = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
const ELEMENT_ORDER = ['金', '木', '水', '火', '土'];

// 宣紙背景高辨識五行雅色
const ELEMENT_COLOR = {
  木: '#2E6F40',
  火: '#B8332A',
  土: '#8C5A2B',
  金: '#B08018',
  水: '#255C8A',
};

const ELEMENT_BG = {
  木: '#EAF4EC',
  火: '#FBECEB',
  土: '#F6EFE4',
  金: '#FBF5E4',
  水: '#EAF1F8',
};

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

// 藏干權重（計算五行能量百分比用）
const HIDDEN_WEIGHTS = [
  [1.0],
  [0.6, 0.25, 0.15],
  [0.6, 0.25, 0.15],
  [1.0],
  [0.6, 0.25, 0.15],
  [0.6, 0.25, 0.15],
  [0.7, 0.3],
  [0.6, 0.25, 0.15],
  [0.6, 0.25, 0.15],
  [1.0],
  [0.6, 0.25, 0.15],
  [0.7, 0.3],
];

// 十二長生（陽順陰逆、火土同宮）
const LIFE_STAGES = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養'];
const CHANGSHENG_START = [
  { start: 11, dir: 1 }, // 甲: 亥順
  { start: 6, dir: -1 }, // 乙: 午逆
  { start: 2, dir: 1 },  // 丙: 寅順
  { start: 9, dir: -1 }, // 丁: 酉逆
  { start: 2, dir: 1 },  // 戊: 寅順
  { start: 9, dir: -1 }, // 己: 酉逆
  { start: 5, dir: 1 },  // 庚: 巳順
  { start: 0, dir: -1 }, // 辛: 子逆
  { start: 8, dir: 1 },  // 壬: 申順
  { start: 3, dir: -1 }, // 癸: 卯逆
];

// 六十甲子納音（30對）
const NAYIN_PAIRS = [
  '海中金', '爐中火', '大林木', '路旁土', '劍鋒金',
  '山頭火', '澗下水', '城頭土', '白蠟金', '楊柳木',
  '泉中水', '屋上土', '霹靂火', '松柏木', '長流水',
  '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆燈火', '天河水', '大驛土', '釵釧金', '桑柘木',
  '大溪水', '沙中土', '天上火', '石榴木', '大海水',
];

// 月令司令（淵海子平人元用事天數，依十二地支索引 0=子..11=亥）
const SILING_TABLE = [
  [{ stem: '壬', days: 10 }, { stem: '癸', days: 20 }],                          // 子
  [{ stem: '癸', days: 9 }, { stem: '辛', days: 3 }, { stem: '己', days: 18 }],  // 丑
  [{ stem: '戊', days: 7 }, { stem: '丙', days: 7 }, { stem: '甲', days: 16 }],  // 寅
  [{ stem: '甲', days: 10 }, { stem: '乙', days: 20 }],                          // 卯
  [{ stem: '乙', days: 9 }, { stem: '癸', days: 3 }, { stem: '戊', days: 18 }],  // 辰
  [{ stem: '戊', days: 5 }, { stem: '庚', days: 9 }, { stem: '丙', days: 16 }],  // 巳
  [{ stem: '丙', days: 10 }, { stem: '己', days: 9 }, { stem: '丁', days: 11 }], // 午
  [{ stem: '丁', days: 9 }, { stem: '乙', days: 3 }, { stem: '己', days: 18 }],  // 未
  [{ stem: '戊', days: 10 }, { stem: '壬', days: 3 }, { stem: '庚', days: 17 }], // 申
  [{ stem: '庚', days: 10 }, { stem: '辛', days: 20 }],                          // 酉
  [{ stem: '辛', days: 9 }, { stem: '丁', days: 3 }, { stem: '戊', days: 18 }],  // 戌
  [{ stem: '戊', days: 7 }, { stem: '甲', days: 5 }, { stem: '壬', days: 18 }],  // 亥
];

// 十神簡稱（大運流年用）
const TEN_GOD_SHORT = {
  比肩: '比',
  劫財: '劫',
  食神: '食',
  傷官: '傷',
  偏財: '才',
  正財: '財',
  七殺: '殺',
  正官: '官',
  偏印: '梟',
  正印: '印',
};

// 命格主要十神雅緻解析（品心文風）
const TEN_GOD_DESC = {
  比肩: '代表獨立自主、主見分明與穩健的自我立場。重視平等互助，處事踏實重原則，在同儕與合作中能守住底線；若過旺則宜留心避免固執己見。',
  劫財: '象徵果敢的行動力、開拓魄力與重情重義的擔當。處事明快有感染力、能凝聚夥伴，臨事敢於承擔；需留意節奏拿捏與財務界線，避免衝動決策。',
  食神: '主溫潤才華、審美品味與從容舒展的心境。善於思考、表達細膩且重視生活質感，常能以專業與好人緣細水長流；宜維持自律，避免過度安逸。',
  傷官: '代表敏銳悟性、創新思維與突出的專業表現力。領悟速度快、具藝術或策略天分，不喜流於僵化框架；若能以沉穩修養涵養鋒芒，格局更見高遠。',
  偏財: '主靈活的商業嗅覺、人脈資源與大方灑脫的處事格局。善於把握趨勢與跨界整合，執行明快；理財上宜建立穩健配置，讓機會化為長期累積。',
  正財: '象徵踏實務實、重視信用與穩步累積的財富觀。做事條理分明、講求細節與責任感，適合深耕專業或建立可長可久的事業根基。',
  七殺: '主強大的抗壓魄力、決斷力與開創局面的威望。面對挑戰愈挫愈勇，具領袖氣場與突破僵局的能耐；若得印星化育或食神制衡，最易成大器。',
  正官: '代表端正理智、守法守信與統御協調的能力。處事講求章法與名聲，容易獲得長輩、主管或制度信任；宜保有適度彈性，不必給自己過重包袱。',
  偏印: '主深邃洞察力、獨立研究精神與非典型思維。對數理、美學、哲學或冷門專長領悟極深，觀察入微；平時宜多與人交流，保持心境開朗流通。',
  正印: '象徵溫厚仁慈、重視學識涵養與貴人護持之象。心境較為安穩、具長輩緣與學習耐力，善於沉澱累積；適度加強行動落實，更能成就所願。',
};

// 正統神煞白話解析（點擊神煞顯示）
const SHENSHA_DESC = {
  天乙貴人: '八字最尊貴的吉神之一，主逢凶化吉、關鍵時刻常得長輩、專業人士或貴人提攜相助。',
  太極貴人: '主聰慧好學、悟性深遠，對人文哲學、藝術美學或數理學問有天然親和力，處事能善始善終。',
  文昌貴人: '主文思敏捷、舉止溫文、利於學習進修、考試認證、寫作表達與專業知識輸出。',
  祿神: '代表福祿根基與自給自足的衣食之氣，主個人立身穩健、憑真本事獲得相應回報。',
  羊刃: '代表剛強果決的意志力與爆發力，臨事不怯；需配合原局喜忌與修養，化剛猛為果敢開創。',
  驛馬: '主變動、遠行、跨區域發展或事業奔走，象徵在移動與拓展視野中迎來新機遇。',
  桃花: '主審美品味、人際魅力與感性氣質，不僅關乎感情，也利於服務業、美學創作與公眾人緣。',
  華蓋: '主孤高雅緻的藝術與思辨天賦，喜清靜、重精神世界，在專業研究與創作領域易獨樹一幟。',
  將星: '主統率氣場與組織協調力，在團隊中容易展現主心骨的擔當與管理才能。',
  天醫: '主身心調養機緣與對健康、療癒、中醫養生領域的敏銳直覺，利於照護自身與他人。',
  金輿: '古稱富貴車輿之象，主生活品質提升、人際溫和得助，多享安穩清雅之福。',
  天廚貴人: '主食祿豐足、重視生活品味與飲食美學，亦象徵穩定的福報與人緣。',
  劫煞: '主外在環境節奏緊湊或突發考驗，提醒處事留足餘裕；若為喜用反主機敏果斷。',
  亡神: '主思慮深沉、心思縝密；宜保持心境開闊，避免過度內耗或鑽牛角尖。',
  孤辰: '主內在獨立、重精神自主，習慣自己消化情緒；感情與人際上多主動分享會更融洽。',
  寡宿: '主清靜自守、重視私人空間與界線感，懂得與自己相處；在親密關係中宜多表達柔情。',
  魁罡: '主性格剛直、聰明果敢、原則分明且具領導氣魄，最忌心浮氣躁，守正持恆則易成格局。',
  十惡大敗: '古籍提醒對金錢管理與開支節奏需更有章法，不代表無財，而是重視理財紀律與長遠規劃。',
  空亡: '代表該柱地支氣機偏虛、帶淡泊通透之象；逢沖逢合則解空，具體吉凶須合參原局喜忌。',
};

// 五方正色體系（對齊品心美學河圖五行數與畫作）
const FIVE_COLOR_INFO = {
  木: { name: '青綠色系（木）', short: '青綠色', hex: '#2E6F40', desc: '舒展生機、條達思緒', numbers: '3、8', food: '青蔬沙拉、綠茶、毛豆', organ: '肝膽經絡' },
  火: { name: '正紅暖橘（火）', short: '暖紅橘', hex: '#B8332A', desc: '溫潤提氣、點亮格局', numbers: '2、7', food: '紅棗茶、番茄燉湯、溫熱料理', organ: '心脈循環' },
  土: { name: '正黃大地（土）', short: '大地黃', hex: '#A67628', desc: '穩固根基、包容調和', numbers: '5、0', food: '南瓜小米粥、地瓜、根莖溫食', organ: '脾胃消化' },
  金: { name: '純白鎏金（金）', short: '象牙白', hex: '#D8C28C', desc: '清明決斷、收斂定神', numbers: '4、9', food: '白木耳、山藥梨湯、清淡湯品', organ: '肺與呼吸' },
  水: { name: '玄黑深藍（水）', short: '深靛黑', hex: '#255C8A', desc: '沉靜蓄勢、潤澤智慧', numbers: '1、6', food: '黑芝麻、海帶豆腐湯、溫開水', organ: '腎與水液' },
};

// 日干正統方位表（通書正統口訣）
const DAY_STEM_DIRECTIONS = [
  { wealth: '東北', joy: '東北', noble: '西南', fortune: '東南' }, // 甲
  { wealth: '東北', joy: '西北', noble: '正北', fortune: '東南' }, // 乙
  { wealth: '西南', joy: '西南', noble: '西北', fortune: '正東' }, // 丙
  { wealth: '西南', joy: '正南', noble: '正西', fortune: '正東' }, // 丁
  { wealth: '正北', joy: '東南', noble: '東北', fortune: '正北' }, // 戊
  { wealth: '正北', joy: '東北', noble: '西南', fortune: '正南' }, // 己
  { wealth: '正東', joy: '西北', noble: '西南', fortune: '西南' }, // 庚
  { wealth: '正東', joy: '西南', noble: '東北', fortune: '西南' }, // 辛
  { wealth: '正南', joy: '正南', noble: '正東', fortune: '西北' }, // 壬
  { wealth: '正南', joy: '東南', noble: '東南', fortune: '正西' }, // 癸
];

// 十二時辰時間段文字（供吉時顯示）
const BRANCH_TIME_RANGES = [
  '23-01點', '01-03點', '03-05點', '05-07點', '07-09點', '09-11點',
  '11-13點', '13-15點', '15-17點', '17-19點', '19-21點', '21-23點',
];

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
  { label: '早子時（00:00－00:59）', short: '早子時', branchIdx: 0, hour: 0, nextDay: false },
  { label: '丑時（01:00－02:59）', short: '丑時', branchIdx: 1, hour: 2, nextDay: false },
  { label: '寅時（03:00－04:59）', short: '寅時', branchIdx: 2, hour: 4, nextDay: false },
  { label: '卯時（05:00－06:59）', short: '卯時', branchIdx: 3, hour: 6, nextDay: false },
  { label: '辰時（07:00－08:59）', short: '辰時', branchIdx: 4, hour: 8, nextDay: false },
  { label: '巳時（09:00－10:59）', short: '巳時', branchIdx: 5, hour: 10, nextDay: false },
  { label: '午時（11:00－12:59）', short: '午時', branchIdx: 6, hour: 12, nextDay: false },
  { label: '未時（13:00－14:59）', short: '未時', branchIdx: 7, hour: 14, nextDay: false },
  { label: '申時（15:00－16:59）', short: '申時', branchIdx: 8, hour: 16, nextDay: false },
  { label: '酉時（17:00－18:59）', short: '酉時', branchIdx: 9, hour: 18, nextDay: false },
  { label: '戌時（19:00－20:59）', short: '戌時', branchIdx: 10, hour: 20, nextDay: false },
  { label: '亥時（21:00－22:59）', short: '亥時', branchIdx: 11, hour: 22, nextDay: false },
  { label: '晚子時（23:00－23:59，依正統換次日柱）', short: '晚子時', branchIdx: 0, hour: 23, nextDay: true },
];

// 八大付費測算與擇日服務（獨立短網址）
const PAID_SERVICES = [
  {
    id: 'service-divination',
    slug: 'divination',
    name: '數字占卜問事',
    price: 680,
    desc: '單一事項起數推演，備註問題與數字。',
    isDivination: true,
    icon: 'divination',
  },
  {
    id: 'service-annual',
    slug: 'annual',
    name: '流年大運詳批',
    price: 1280,
    desc: '大運流年刑沖會合，掌握近三年節奏。',
    icon: 'annual',
  },
  {
    id: 'service-love',
    slug: 'love',
    name: '一生婚戀批算',
    price: 1280,
    desc: '夫妻宮解析、正緣特質與婚戀年份。',
    icon: 'love',
  },
  {
    id: 'service-career',
    slug: 'career',
    name: '一生事業批算',
    price: 1280,
    desc: '事業格局定位、財路結構與轉換時機。',
    icon: 'career',
  },
  {
    id: 'service-bazi-full',
    slug: 'bazi-full',
    name: '命格全盤批算',
    price: 1880,
    desc: '月令氣候、五行流通與個人喜用吉色。',
    icon: 'full',
  },
  {
    id: 'service-open-date',
    slug: 'open-date',
    name: '八字選開業吉日',
    price: 2680,
    desc: '依負責人八字篩選旺財開業吉日吉時。',
    icon: 'open',
  },
  {
    id: 'service-life-dev',
    slug: 'life-dev',
    name: '人生發展批算',
    price: 2880,
    desc: '全盤總評、十年大運與五行空間調頻。',
    icon: 'life',
  },
  {
    id: 'service-wedding-date',
    slug: 'wedding-date',
    name: '八字選婚嫁吉日',
    price: 3280,
    desc: '合參雙方八字並避父母沖煞精選吉日。',
    icon: 'wedding',
  },
];

const STORAGE_PROFILES_KEY = 'px_bazi_profiles_v1';
const STORAGE_ACTIVE_ID_KEY = 'px_bazi_active_id_v1';

// =====================================================================
// 天文曆法、陰陽曆雙向精準換算與正統子平演算法
// =====================================================================
function getSunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360;
  const Mrad = (M * Math.PI) / 180;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    (0.000289 * Math.sin(3 * Mrad));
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

function shiftGregorianDate(year, month, day, offsetDays) {
  const d = new Date(Date.UTC(year, month - 1, day + offsetDays));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    weekday: d.getUTCDay(),
  };
}

const LUNAR_DAYS_CN = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];
const LUNAR_MONTHS_CN = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '臘月'];
const CN_MONTH_MAP = {
  正: 1, 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6,
  七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 冬: 11, 十二: 12, 臘: 12, 腊: 12,
};

let cachedChineseEnFmt = null;
const LUNAR_YEAR_CACHE = new Map();

function getRawLunarParts(gy, gm, gd) {
  try {
    if (!cachedChineseEnFmt) {
      cachedChineseEnFmt = new Intl.DateTimeFormat('en-US-u-ca-chinese', {
        month: 'numeric',
        day: 'numeric',
        timeZone: 'Asia/Taipei',
      });
    }
    const d = new Date(Date.UTC(gy, gm - 1, gd, 4, 0, 0));
    const parts = cachedChineseEnFmt.formatToParts(d);
    const rawMonth = parts.find(p => p.type === 'month')?.value || '';
    const rawDay = parts.find(p => p.type === 'day')?.value || '';
    const fullStr = parts.map(p => p.value).join('');

    const isLeapHint = /bis|leap|閏|闰/i.test(rawMonth) || /bis|leap|閏|闰/i.test(fullStr);
    let mNum = parseInt(rawMonth.replace(/[^0-9]/g, ''), 10);
    if (isNaN(mNum)) {
      const cleaned = rawMonth.replace(/[閏闰月\s]/g, '');
      mNum = CN_MONTH_MAP[cleaned] || 1;
    }
    const dNum = parseInt(rawDay.replace(/[^0-9]/g, ''), 10) || 1;
    const lunarYear = (gm <= 2 && mNum >= 11) ? gy - 1 : gy;
    return { lunarYear, month: mNum, day: dNum, isLeapHint };
  } catch (e) {
    return { lunarYear: gy, month: gm, day: gd, isLeapHint: false };
  }
}

// 精準建構單一農曆年的完整月份（自動偵測閏月與大小月天數）與陰陽曆雙向查表
function buildLunarYearData(targetLunarYear) {
  if (LUNAR_YEAR_CACHE.has(targetLunarYear)) {
    return LUNAR_YEAR_CACHE.get(targetLunarYear);
  }
  const months = [];
  const lunarToSolar = {};
  const solarToLunar = {};
  const seenMonthNums = new Set();

  const startMs = Date.UTC(targetLunarYear, 0, 18);
  const endMs = Date.UTC(targetLunarYear + 1, 1, 23);
  let currentMonthObj = null;

  for (let ms = startMs; ms <= endMs; ms += 86400000) {
    const dt = new Date(ms);
    const gy = dt.getUTCFullYear();
    const gm = dt.getUTCMonth() + 1;
    const gd = dt.getUTCDate();
    const info = getRawLunarParts(gy, gm, gd);

    if (info.lunarYear !== targetLunarYear) continue;

    if (!currentMonthObj || info.day === 1) {
      const isLeap = info.isLeapHint || seenMonthNums.has(info.month);
      seenMonthNums.add(info.month);
      const key = `${info.month}-${isLeap ? 1 : 0}`;
      const label = `${isLeap ? '閏' : ''}${LUNAR_MONTHS_CN[info.month - 1] || `${info.month}月`}`;
      currentMonthObj = {
        key,
        month: info.month,
        isLeap,
        label,
        days: 0,
      };
      months.push(currentMonthObj);
    }

    currentMonthObj.days = Math.max(currentMonthObj.days, info.day);
    lunarToSolar[`${currentMonthObj.key}-${info.day}`] = { year: gy, month: gm, day: gd };
    solarToLunar[`${gy}-${gm}-${gd}`] = {
      lunarYear: targetLunarYear,
      monthKey: currentMonthObj.key,
      month: currentMonthObj.month,
      isLeap: currentMonthObj.isLeap,
      monthLabel: currentMonthObj.label,
      day: info.day,
      dayLabel: LUNAR_DAYS_CN[info.day - 1] || `${info.day}日`,
    };
  }

  const result = { months, lunarToSolar, solarToLunar };
  LUNAR_YEAR_CACHE.set(targetLunarYear, result);
  return result;
}

function solarToLunarExact(gy, gm, gd) {
  const rough = getRawLunarParts(gy, gm, gd);
  const yData = buildLunarYearData(rough.lunarYear);
  return yData.solarToLunar[`${gy}-${gm}-${gd}`] || {
    lunarYear: rough.lunarYear,
    monthKey: `${rough.month}-${rough.isLeapHint ? 1 : 0}`,
    month: rough.month,
    isLeap: rough.isLeapHint,
    monthLabel: `${rough.isLeapHint ? '閏' : ''}${LUNAR_MONTHS_CN[rough.month - 1] || `${rough.month}月`}`,
    day: rough.day,
    dayLabel: LUNAR_DAYS_CN[rough.day - 1] || `${rough.day}日`,
  };
}

function lunarToSolarExact(lunarYear, monthKey, lunarDay) {
  const yData = buildLunarYearData(lunarYear);
  const exact = yData.lunarToSolar[`${monthKey}-${lunarDay}`];
  if (exact) return exact;
  const mInfo = yData.months.find(m => m.key === monthKey) || yData.months[0];
  if (mInfo) {
    const clampedDay = Math.min(Math.max(1, lunarDay), mInfo.days);
    const fallback = yData.lunarToSolar[`${mInfo.key}-${clampedDay}`];
    if (fallback) return fallback;
  }
  return { year: lunarYear, month: 6, day: 15 };
}

function getLunarText(year, month, day) {
  const info = solarToLunarExact(year, month, day);
  return {
    lunarYear: info.lunarYear,
    monthStr: info.monthLabel,
    dayStr: info.dayLabel,
    full: `${info.monthLabel}${info.dayLabel}`,
  };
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

function getLifeStage(stemIdx, branchIdx) {
  const rule = CHANGSHENG_START[stemIdx];
  const offset = rule.dir === 1
    ? (branchIdx - rule.start + 12) % 12
    : (rule.start - branchIdx + 12) % 12;
  return LIFE_STAGES[offset];
}

function getKongWang(stemIdx, branchIdx) {
  const xunStart = (branchIdx - stemIdx + 12) % 12;
  const k1 = (xunStart + 10) % 12;
  const k2 = (xunStart + 11) % 12;
  return { text: BRANCHES[k1] + BRANCHES[k2], branches: [k1, k2] };
}

function getNayin(stemIdx, branchIdx) {
  const cycle60 = ((stemIdx * 6 - branchIdx * 5) % 60 + 60) % 60;
  return NAYIN_PAIRS[Math.floor(cycle60 / 2)];
}

// 月令旺相休囚死
function getSeasonStates(monthBranchIdx) {
  if ([2, 3].includes(monthBranchIdx)) return [
    { el: '木', state: '旺' }, { el: '火', state: '相' }, { el: '水', state: '休' }, { el: '金', state: '囚' }, { el: '土', state: '死' },
  ];
  if ([5, 6].includes(monthBranchIdx)) return [
    { el: '火', state: '旺' }, { el: '土', state: '相' }, { el: '木', state: '休' }, { el: '水', state: '囚' }, { el: '金', state: '死' },
  ];
  if ([8, 9].includes(monthBranchIdx)) return [
    { el: '金', state: '旺' }, { el: '水', state: '相' }, { el: '土', state: '休' }, { el: '火', state: '囚' }, { el: '木', state: '死' },
  ];
  if ([11, 0].includes(monthBranchIdx)) return [
    { el: '水', state: '旺' }, { el: '木', state: '相' }, { el: '金', state: '休' }, { el: '土', state: '囚' }, { el: '火', state: '死' },
  ];
  return [
    { el: '土', state: '旺' }, { el: '金', state: '相' }, { el: '火', state: '休' }, { el: '木', state: '囚' }, { el: '水', state: '死' },
  ];
}

// 黃道六吉時（青龍、明堂、金匱、天德、玉堂、司命）
function getAuspiciousHours(dayBranchIdx) {
  const startMap = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6];
  const start = startMap[dayBranchIdx];
  const auspiciousOffsets = [0, 1, 4, 5, 7, 10];
  const branches = auspiciousOffsets.map(o => (start + o) % 12);
  const daytime = branches.filter(b => b >= 4 && b <= 10);
  const picks = (daytime.length >= 2 ? daytime : branches).slice(0, 2);
  return {
    all: branches.map(b => `${BRANCHES[b]}時(${BRANCH_TIME_RANGES[b]})`),
    topTwo: picks.map(b => BRANCH_TIME_RANGES[b]),
  };
}

// 正統神煞計算引擎（逐柱回傳神煞陣列）
function computePillarShensha(pillars) {
  const yS = pillars[0].stemIdx;
  const yB = pillars[0].branchIdx;
  const mB = pillars[1].branchIdx;
  const dS = pillars[2].stemIdx;
  const dB = pillars[2].branchIdx;
  const dayKW = getKongWang(dS, dB).branches;

  const tianYiMap = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  const taiJiMap = [[0, 6], [0, 6], [3, 9], [3, 9], [4, 10, 1, 7], [4, 10, 1, 7], [2, 11], [2, 11], [5, 8], [5, 8]];
  const wenChangMap = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  const luShenMap = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  const yangRenMap = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11];
  const jinYuMap = [4, 5, 7, 8, 7, 8, 10, 11, 1, 2];
  const tianChuMap = [5, 6, 5, 6, 8, 9, 11, 0, 2, 3];

  const sanHeGroup = (b) => {
    if ([8, 0, 4].includes(b)) return 'water';
    if ([2, 6, 10].includes(b)) return 'fire';
    if ([5, 9, 1].includes(b)) return 'metal';
    return 'wood';
  };
  const yiMaTarget = { water: 2, fire: 8, metal: 11, wood: 5 };
  const taoHuaTarget = { water: 9, fire: 3, metal: 6, wood: 0 };
  const huaGaiTarget = { water: 4, fire: 10, metal: 1, wood: 7 };
  const jiangXingTarget = { water: 0, fire: 6, metal: 9, wood: 3 };
  const jieShaTarget = { water: 5, fire: 11, metal: 2, wood: 8 };
  const wangShenTarget = { water: 11, fire: 5, metal: 8, wood: 2 };

  const guChenTarget = (b) => {
    if ([11, 0, 1].includes(b)) return 2;
    if ([2, 3, 4].includes(b)) return 5;
    if ([5, 6, 7].includes(b)) return 8;
    return 11;
  };
  const guaSuTarget = (b) => {
    if ([11, 0, 1].includes(b)) return 10;
    if ([2, 3, 4].includes(b)) return 1;
    if ([5, 6, 7].includes(b)) return 4;
    return 7;
  };

  const tianYiSet = new Set([...tianYiMap[yS], ...tianYiMap[dS]]);
  const taiJiSet = new Set([...taiJiMap[yS], ...taiJiMap[dS]]);
  const wenChangSet = new Set([wenChangMap[yS], wenChangMap[dS]]);
  const jinYuSet = new Set([jinYuMap[yS], jinYuMap[dS]]);
  const tianChuSet = new Set([tianChuMap[yS], tianChuMap[dS]]);
  const yGrp = sanHeGroup(yB);
  const dGrp = sanHeGroup(dB);
  const tianYiDoc = (mB + 11) % 12;

  const KUI_GANG = new Set(['庚辰', '庚戌', '壬辰', '戊戌']);
  const SHI_E = new Set(['甲辰', '乙巳', '丙申', '丁亥', '戊戌', '己丑', '庚辰', '辛巳', '壬申', '癸亥']);

  return pillars.map((p, idx) => {
    const b = p.branchIdx;
    const list = [];
    const add = (name) => { if (!list.includes(name)) list.push(name); };

    if (tianYiSet.has(b)) add('天乙貴人');
    if (taiJiSet.has(b)) add('太極貴人');
    if (wenChangSet.has(b)) add('文昌貴人');
    if (tianChuSet.has(b)) add('天廚貴人');
    if (b === luShenMap[dS]) add('祿神');
    if (b === yangRenMap[dS]) add('羊刃');
    if (jinYuSet.has(b)) add('金輿');
    if (idx !== 1 && b === tianYiDoc) add('天醫');

    if (b === jiangXingTarget[yGrp] || b === jiangXingTarget[dGrp]) add('將星');
    if (b === taoHuaTarget[yGrp] || b === taoHuaTarget[dGrp]) add('桃花');
    if (b === yiMaTarget[yGrp] || b === yiMaTarget[dGrp]) add('驛馬');
    if (b === huaGaiTarget[yGrp] || b === huaGaiTarget[dGrp]) add('華蓋');

    if (idx === 2) {
      const gzStr = p.stem + p.branch;
      if (KUI_GANG.has(gzStr)) add('魁罡');
      if (SHI_E.has(gzStr)) add('十惡大敗');
    }

    if (idx !== 0 && b === guChenTarget(yB)) add('孤辰');
    if (idx !== 0 && b === guaSuTarget(yB)) add('寡宿');
    if (b === jieShaTarget[yGrp] || b === jieShaTarget[dGrp]) add('劫煞');
    if (b === wangShenTarget[yGrp] || b === wangShenTarget[dGrp]) add('亡神');
    if (idx !== 2 && dayKW.includes(b)) add('空亡');

    return list;
  });
}

// 完整專業四柱排盤引擎
function calculateFullBazi(year, month, day, shichenIdx, gender, nowYear = 2026) {
  const sc = SHICHEN_OPTIONS[shichenIdx] || SHICHEN_OPTIONS[6];
  const gz = getGanzhiInfo(year, month, day, sc.hour, 30, sc.nextDay);

  const hourBranchIdx = sc.branchIdx;
  const hourStemIdx = (((gz.dayStemIdx % 5) * 2) + hourBranchIdx) % 10;

  const basePillars = [
    { label: '年柱', stemIdx: gz.yearStemIdx, branchIdx: gz.yearBranchIdx },
    { label: '月柱', stemIdx: gz.monthStemIdx, branchIdx: gz.monthBranchIdx },
    { label: '日柱', stemIdx: gz.dayStemIdx, branchIdx: gz.dayBranchIdx, isDayMaster: true },
    { label: '時柱', stemIdx: hourStemIdx, branchIdx: hourBranchIdx },
  ].map(p => {
    const hiddenStems = BRANCH_HIDDEN[p.branchIdx];
    const hidden = hiddenStems.map(st => {
      const sIdx = STEMS.indexOf(st);
      return {
        stem: st,
        el: STEM_ELEMENTS[sIdx],
        tenGod: getTenGod(gz.dayStemIdx, sIdx),
      };
    });
    return {
      ...p,
      stem: STEMS[p.stemIdx],
      branch: BRANCHES[p.branchIdx],
      stemEl: STEM_ELEMENTS[p.stemIdx],
      branchEl: BRANCH_ELEMENTS[p.branchIdx],
      tenGod: p.isDayMaster ? (gender === 'male' ? '元男' : '元女') : getTenGod(gz.dayStemIdx, p.stemIdx),
      hidden,
      xingYun: getLifeStage(gz.dayStemIdx, p.branchIdx),
      ziZuo: getLifeStage(p.stemIdx, p.branchIdx),
      kongWang: getKongWang(p.stemIdx, p.branchIdx).text,
      nayin: getNayin(p.stemIdx, p.branchIdx),
    };
  });

  const shenshaPerPillar = computePillarShensha(basePillars);
  const pillars = basePillars.map((p, i) => ({ ...p, shensha: shenshaPerPillar[i] }));

  const surfaceCounts = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  const hiddenCounts = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  const energyRaw = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };

  const seasonStates = getSeasonStates(gz.monthBranchIdx);
  const seasonBoost = {};
  seasonStates.forEach(s => {
    seasonBoost[s.el] = s.state === '旺' ? 1.45 : s.state === '相' ? 1.2 : s.state === '休' ? 0.95 : s.state === '囚' ? 0.8 : 0.7;
  });

  const posStemWeight = [1.0, 1.2, 1.0, 1.0];
  const posBranchWeight = [1.1, 2.5, 1.4, 1.1];

  pillars.forEach((p, idx) => {
    surfaceCounts[p.stemEl] += 1;
    surfaceCounts[p.branchEl] += 1;

    hiddenCounts[p.stemEl] += 1;
    p.hidden.forEach(h => { hiddenCounts[h.el] += 1; });

    energyRaw[p.stemEl] += posStemWeight[idx] * (seasonBoost[p.stemEl] || 1);
    const wArr = HIDDEN_WEIGHTS[p.branchIdx];
    p.hidden.forEach((h, hIdx) => {
      energyRaw[h.el] += posBranchWeight[idx] * (wArr[hIdx] || 0.2) * (seasonBoost[h.el] || 1);
    });
  });

  const totalEnergy = Object.values(energyRaw).reduce((a, b) => a + b, 0) || 1;
  const energyPct = {};
  ELEMENT_ORDER.forEach(el => {
    energyPct[el] = Math.round((energyRaw[el] / totalEnergy) * 1000) / 10;
  });

  const dmEl = STEM_ELEMENTS[gz.dayStemIdx];
  const cycleOrder = ['木', '火', '土', '金', '水'];
  const dmCycleIdx = cycleOrder.indexOf(dmEl);
  const resourceEl = cycleOrder[(dmCycleIdx + 4) % 5];
  const outputEl = cycleOrder[(dmCycleIdx + 1) % 5];
  const wealthEl = cycleOrder[(dmCycleIdx + 2) % 5];
  const officerEl = cycleOrder[(dmCycleIdx + 3) % 5];

  const elementRoleLabel = {
    [dmEl]: '比劫',
    [resourceEl]: '印綬',
    [outputEl]: '食傷',
    [wealthEl]: '財才',
    [officerEl]: '官殺',
  };

  const samePartyPct = Math.round(energyPct[dmEl] + energyPct[resourceEl]);
  const otherPartyPct = Math.max(0, 100 - samePartyPct);
  const strengthRef = samePartyPct >= 54 ? '偏旺（身強參考）' : samePartyPct <= 44 ? '偏弱（身弱參考）' : '中和平衡參考';

  let yangCount = 0;
  pillars.forEach(p => {
    if (p.stemIdx % 2 === 0) yangCount += 1;
    if (p.branchIdx % 2 === 0) yangCount += 1;
  });
  const yinYangRef = yangCount >= 5 ? `偏陽（${yangCount}陽 ${8 - yangCount}陰）` : yangCount <= 3 ? `偏陰（${yangCount}陽 ${8 - yangCount}陰）` : '陰陽均衡（4陽 4陰）';

  const visibleStems = [pillars[0].stem, pillars[1].stem, pillars[3].stem];
  const monthHidden = pillars[1].hidden;
  let patternTarget = monthHidden[0];
  for (const h of monthHidden) {
    if (visibleStems.includes(h.stem)) {
      patternTarget = h;
      break;
    }
  }
  let patternRef = `${patternTarget.tenGod}格`;
  if (patternTarget.tenGod === '比肩') patternRef = '建祿格';
  if (patternTarget.tenGod === '劫財') patternRef = '月刃格（陽刃）';

  const majorTenGods = [];
  const seenTG = new Set();
  const addTG = (tg, source) => {
    if (!tg || seenTG.has(tg) || !TEN_GOD_DESC[tg]) return;
    seenTG.add(tg);
    majorTenGods.push({ name: tg, source, desc: TEN_GOD_DESC[tg] });
  };
  addTG(pillars[0].tenGod, '年干透出' + pillars[0].tenGod);
  addTG(pillars[1].tenGod, '月干透出' + pillars[1].tenGod);
  addTG(pillars[3].tenGod, '時干透出' + pillars[3].tenGod);
  addTG(monthHidden[0].tenGod, monthHidden[0].tenGod + '正值月令');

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

  const prevJieJD = [...candidateJDs].reverse().find(j => j <= gz.jd) || gz.jd;
  const nextJieJD = candidateJDs.find(j => j > gz.jd) || gz.jd + 15;

  const daysIntoMonth = Math.max(0, Math.floor(gz.jd - prevJieJD));
  const silingEntries = SILING_TABLE[gz.monthBranchIdx];
  let accDays = 0;
  let silingStem = silingEntries[silingEntries.length - 1].stem;
  for (const entry of silingEntries) {
    accDays += entry.days;
    if (daysIntoMonth < accDays) {
      silingStem = entry.stem;
      break;
    }
  }

  const targetJieJD = isForward ? nextJieJD : prevJieJD;
  const diffDays = Math.abs(targetJieJD - gz.jd);
  let startYears = Math.floor(diffDays / 3);
  const remAfterYears = diffDays - startYears * 3;
  let startMonths = Math.floor(remAfterYears * 4);
  let startExtraDays = Math.round((remAfterYears * 4 - startMonths) * 30);
  if (startExtraDays >= 30) {
    startMonths += 1;
    startExtraDays -= 30;
  }
  if (startMonths >= 12) {
    startYears += 1;
    startMonths -= 12;
  }

  const jiaoDate = new Date(Date.UTC(year + startYears, month - 1 + startMonths, day + startExtraDays));
  const jiaoYear = jiaoDate.getUTCFullYear();
  const jiaoMonth = jiaoDate.getUTCMonth() + 1;
  const jiaoDay = jiaoDate.getUTCDate();
  const jiaoLunar = getLunarText(jiaoYear, jiaoMonth, jiaoDay);

  const dayunList = [];
  for (let i = 1; i <= 8; i++) {
    const step = isForward ? i : -i;
    const sIdx = ((gz.monthStemIdx + step) % 10 + 10) % 10;
    const bIdx = ((gz.monthBranchIdx + step) % 12 + 12) % 12;
    const startYear = jiaoYear + (i - 1) * 10;
    const xuAge = startYear - year + 1;
    const branchMainStemIdx = STEMS.indexOf(BRANCH_HIDDEN[bIdx][0]);
    const stemTG = getTenGod(gz.dayStemIdx, sIdx);
    const branchTG = getTenGod(gz.dayStemIdx, branchMainStemIdx);

    const liunian = [];
    for (let k = 0; k < 10; k++) {
      const ly = startYear + k;
      const ls = ((ly - 4) % 10 + 10) % 10;
      const lb = ((ly - 4) % 12 + 12) % 12;
      const lbMain = STEMS.indexOf(BRANCH_HIDDEN[lb][0]);
      liunian.push({
        year: ly,
        age: ly - year + 1,
        stem: STEMS[ls],
        branch: BRANCHES[lb],
        stemEl: STEM_ELEMENTS[ls],
        branchEl: BRANCH_ELEMENTS[lb],
        shortTG: (TEN_GOD_SHORT[getTenGod(gz.dayStemIdx, ls)] || '') + (TEN_GOD_SHORT[getTenGod(gz.dayStemIdx, lbMain)] || ''),
      });
    }

    dayunList.push({
      index: i - 1,
      stem: STEMS[sIdx],
      branch: BRANCHES[bIdx],
      stemEl: STEM_ELEMENTS[sIdx],
      branchEl: BRANCH_ELEMENTS[bIdx],
      pillar: STEMS[sIdx] + BRANCHES[bIdx],
      startYear,
      endYear: startYear + 9,
      age: `${xuAge}歲`,
      tenGod: stemTG,
      shortTG: (TEN_GOD_SHORT[stemTG] || '') + (TEN_GOD_SHORT[branchTG] || ''),
      liunian,
    });
  }

  const currentDayunIdx = Math.max(
    0,
    dayunList.findIndex(d => nowYear >= d.startYear && nowYear <= d.endYear)
  );
  const currentXuAge = Math.max(1, nowYear - year + 1);
  const lunarBirth = solarToLunarExact(year, month, day);

  return {
    pillars,
    surfaceCounts,
    hiddenCounts,
    energyPct,
    seasonStates,
    elementRoleLabel,
    samePartyPct,
    otherPartyPct,
    strengthRef,
    yinYangRef,
    patternRef,
    majorTenGods,
    dayMaster: STEMS[gz.dayStemIdx],
    dayMasterIdx: gz.dayStemIdx,
    dayMasterEl: dmEl,
    dayBranchIdx: gz.dayBranchIdx,
    yearBranchIdx: gz.yearBranchIdx,
    zodiac: ZODIACS[gz.yearBranchIdx],
    lunarBirthFull: `${lunarBirth.lunarYear}年 ${lunarBirth.monthLabel}${lunarBirth.dayLabel} ${sc.short}`,
    solarBirthFull: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${sc.label.split('（')[1]?.replace('）', '') || sc.short}`,
    seasonClimate,
    silingStem,
    currentXuAge,
    isForward,
    startAgeDetail: `出生後 ${startYears > 0 ? `${startYears} 年 ` : ''}${startMonths} 個月${startExtraDays > 0 ? ` ${startExtraDays} 天` : ''}起大運（${isForward ? '順行' : '逆行'}），逢交運年農曆${jiaoLunar.full}前後交運。`,
    jiaoDateText: `${jiaoYear}年${jiaoMonth}月${jiaoDay}日`,
    dayunList,
    currentDayunIdx,
    summaryLine: `國曆 ${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}（農曆 ${lunarBirth.lunarYear}年${lunarBirth.monthLabel}${lunarBirth.dayLabel}）${sc.short}（${gender === 'male' ? '男' : '女'}）｜四柱：${pillars.map(p => p.stem + p.branch).join(' ')}`,
  };
}

// =====================================================================
// 個人化「日／週／月／年」運勢推演引擎（依八字日主對照流日／月／年干支）
// =====================================================================
function calculatePersonalFortune(bazi, targetYear, targetMonth, targetDay, period = 'day') {
  const gz = getGanzhiInfo(targetYear, targetMonth, targetDay, 12, 0, false);
  const dmIdx = bazi.dayMasterIdx;
  const userDayBranch = bazi.dayBranchIdx;
  const userYearBranch = bazi.yearBranchIdx;

  let pStemIdx = gz.dayStemIdx;
  let pBranchIdx = gz.dayBranchIdx;
  let periodTitle = `${targetMonth}/${targetDay} 流日 ${gz.dayPillar}`;
  if (period === 'week') {
    const mid = shiftGregorianDate(targetYear, targetMonth, targetDay, 3);
    const midGz = getGanzhiInfo(mid.year, mid.month, mid.day, 12, 0, false);
    pStemIdx = midGz.dayStemIdx;
    pBranchIdx = gz.monthBranchIdx;
    periodTitle = `本週流氣（${gz.monthPillar}月・${midGz.dayPillar}中氣）`;
  } else if (period === 'month') {
    pStemIdx = gz.monthStemIdx;
    pBranchIdx = gz.monthBranchIdx;
    periodTitle = `${targetYear}年${targetMonth}月 流月 ${gz.monthPillar}`;
  } else if (period === 'year') {
    pStemIdx = gz.yearStemIdx;
    pBranchIdx = gz.yearBranchIdx;
    periodTitle = `${gz.baziYear} 流年 ${gz.yearPillar}`;
  }

  const tenGod = getTenGod(dmIdx, pStemIdx);
  const branchMainIdx = STEMS.indexOf(BRANCH_HIDDEN[pBranchIdx][0]);
  const branchTG = getTenGod(dmIdx, branchMainIdx);

  const isSixHarmony = (userDayBranch + pBranchIdx) % 12 === 1;
  const isThreeHarmony = userDayBranch !== pBranchIdx && (userDayBranch % 4 === pBranchIdx % 4);
  const isDayClash = (userDayBranch + 6) % 12 === pBranchIdx;
  const isYearClash = (userYearBranch + 6) % 12 === pBranchIdx;
  const isHarm = (userDayBranch + pBranchIdx) % 12 === 7;

  const baseScores = {
    比肩: { love: 72, career: 76, wealth: 70, travel: 76, health: 78 },
    劫財: { love: 68, career: 78, wealth: 64, travel: 72, health: 74 },
    食神: { love: 82, career: 78, wealth: 80, travel: 82, health: 84 },
    傷官: { love: 70, career: 80, wealth: 76, travel: 74, health: 72 },
    偏財: { love: 79, career: 80, wealth: 86, travel: 81, health: 75 },
    正財: { love: 83, career: 82, wealth: 85, travel: 77, health: 78 },
    七殺: { love: 67, career: 81, wealth: 73, travel: 69, health: 68 },
    正官: { love: 80, career: 85, wealth: 77, travel: 78, health: 76 },
    偏印: { love: 71, career: 74, wealth: 71, travel: 73, health: 77 },
    正印: { love: 81, career: 79, wealth: 75, travel: 80, health: 85 },
  }[tenGod] || { love: 75, career: 75, wealth: 75, travel: 75, health: 75 };

  let love = baseScores.love;
  let career = baseScores.career;
  let wealth = baseScores.wealth;
  let travel = baseScores.travel;
  let health = baseScores.health;

  if (isSixHarmony) { love += 10; career += 5; wealth += 5; travel += 6; health += 4; }
  if (isThreeHarmony) { love += 6; career += 7; wealth += 6; travel += 7; health += 3; }
  if (isDayClash) { love -= 12; career -= 6; wealth -= 5; travel -= 11; health -= 7; }
  if (isYearClash) { travel -= 8; career -= 4; }
  if (isHarm) { love -= 8; career -= 4; health -= 4; }

  if (['正財', '偏財'].includes(branchTG)) wealth += 5;
  if (['正官', '七殺'].includes(branchTG)) career += 4;
  if (['正印', '食神'].includes(branchTG)) health += 5;
  if (['比肩', '劫財'].includes(branchTG)) wealth -= 4;

  const clamp = (n) => Math.max(52, Math.min(96, Math.round(n)));
  const dims = [
    { key: 'love', label: '感情', score: clamp(love) },
    { key: 'career', label: '事業', score: clamp(career) },
    { key: 'wealth', label: '財運', score: clamp(wealth) },
    { key: 'travel', label: '出行', score: clamp(travel) },
    { key: 'health', label: '健康', score: clamp(health) },
  ];
  const overall = Math.round(dims.reduce((s, d) => s + d.score, 0) / dims.length);

  const cycleOrder = ['木', '火', '土', '金', '水'];
  const dmCycle = cycleOrder.indexOf(bazi.dayMasterEl);
  const pCycle = cycleOrder.indexOf(STEM_ELEMENTS[pStemIdx]);
  const elDiff = (pCycle - dmCycle + 5) % 5;
  let luckyEl = bazi.dayMasterEl;
  if (elDiff === 3) luckyEl = cycleOrder[(dmCycle + 4) % 5];
  else if (elDiff === 2) luckyEl = cycleOrder[(dmCycle + 1) % 5];
  else if (elDiff === 1) luckyEl = cycleOrder[(dmCycle + 4) % 5];
  else if (elDiff === 4) luckyEl = bazi.dayMasterEl;
  else luckyEl = cycleOrder[(dmCycle + 1) % 5];

  const colorObj = FIVE_COLOR_INFO[luckyEl];
  const dirs = DAY_STEM_DIRECTIONS[gz.dayStemIdx];
  const hours = getAuspiciousHours(gz.dayBranchIdx);
  const organTarget = FIVE_COLOR_INFO[BRANCH_ELEMENTS[pBranchIdx]].organ;

  const toneSummary = {
    比肩: `今日流氣臨「比肩」，主觀節奏清晰，適合獨立專注完成核心進度。人際互動宜保留各自空間，少比較、多專注自身手邊事，反而收穫更踏實。`,
    劫財: `今日流氣臨「劫財」，行動力與社交熱度提升，容易遇到需要協作或臨時變動的事務。重要開支與合夥決定建議多停頓三分鐘再拍板，守穩節奏即為上策。`,
    食神: `今日流氣臨「食神」，思緒溫潤舒展、審美與表達狀態俱佳。適合創作、企劃、品味好茶或與好友溫和交流，讓好心情自然帶動順遂磁場。`,
    傷官: `今日流氣臨「傷官」，靈感敏銳且看問題一針見血，利於突破卡關瓶頸與展現專業。與主管或家人溝通時語氣放柔三分，能讓好點子更容易被接納。`,
    偏財: `今日流氣臨「偏財」，對市場脈動與人脈機會特別敏銳，適合業務拓展、報價洽談與資源整合。保持務實評估，不貪快就能把握好機緣。`,
    正財: `今日流氣臨「正財」，氣場踏實有序，付出與回報成正比。最適合推進常規業務、核對帳目與簽署務實合作，穩紮穩打便能累積成果。`,
    七殺: `今日流氣臨「七殺」，外在任務與責任節奏較緊湊，但也正是展現擔當與決斷力的窗口。先處理最核心的一件事，完成後務必適度舒壓放鬆。`,
    正官: `今日流氣臨「正官」，秩序感與可信度提升，利於正式會議、文書審批、制度規劃與長輩溝通。按部就班展現專業，自然贏得信任。`,
    偏印: `今日流氣臨「偏印」，直覺與洞察力特別敏銳，適合靜心閱讀、深度研究、整理靈感或處理細節工作。避免過度反覆思慮，適時起身走動換氣。`,
    正印: `今日流氣臨「正印」，氣場溫厚平和且有貴人照拂感，適合學習進修、休養調整與尋求前輩建議。心定氣順，諸事自然水到渠成。`,
  }[tenGod];

  const branchNote = isSixHarmony
    ? '（且與日支成六合，人緣助力加分）'
    : isThreeHarmony
      ? '（且與日支成三合，團隊協作順暢）'
      : isDayClash
        ? '（提醒：今日與日支相沖，行程留足緩衝、重要決策緩半拍更穩妥）'
        : isHarm
          ? '（提醒：今日地支相害，重要溝通留文字紀錄可避誤會）'
          : '';

  const tryList = isDayClash
    ? `專注整理手邊既有事項、清理桌面空間；重要事務排在吉時（${hours.topTwo.join('／')}）處理更安穩。`
    : `順應今日「${gz.jianChu.name}日（${gz.jianChu.tag}）」氣機，適合${gz.jianChu.yi}；可搭配${colorObj.short}小物提振磁場。`;

  const slowList = isDayClash
    ? `不宜倉促拍板大額消費、遠行或情緒化爭執；遇臨時插曲先深呼吸，以靜制動。`
    : `今日宜避開${gz.jianChu.ji}；重要決定前先寫下關鍵考量，不必急於一時表態。`;

  const workTip = career >= 80
    ? '工作狀態明朗，適合主動推進關鍵議案、主動聯繫重要客戶或將構想落實成具體方案。'
    : '工作節奏宜穩不宜急，把精力集中在最重要的兩件細節核對上，下班前做好隔日清單。';

  return {
    periodTitle,
    tenGod,
    overall,
    dims,
    summary: toneSummary + branchNote,
    tryList,
    slowList,
    workTip,
    jianChu: gz.jianChu,
    dayPillar: gz.dayPillar,
    palace: {
      color: colorObj.short,
      colorHex: colorObj.hex,
      colorFull: colorObj.name,
      numbers: colorObj.numbers,
      food: colorObj.food,
      wealthDir: dirs.wealth,
      hours: hours.topTwo,
      allHours: hours.all,
      organ: organTarget,
      fortuneDir: dirs.fortune,
      nobleDir: dirs.noble,
      joyDir: dirs.joy,
    },
  };
}

// 十二生肖每日運勢
function getZodiacDailyFortune(zodiacIdx, dayStemIdx, dayBranchIdx) {
  const zEl = BRANCH_ELEMENTS[zodiacIdx];
  const dEl = BRANCH_ELEMENTS[dayBranchIdx];
  const sEl = STEM_ELEMENTS[dayStemIdx];
  const cycleOrder = ['木', '火', '土', '金', '水'];
  const zElIdx = cycleOrder.indexOf(zEl);
  const dElIdx = cycleOrder.indexOf(dEl);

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

  const nourishEl = cycleOrder[(zElIdx + 4) % 5];
  const outputEl = cycleOrder[(zElIdx + 1) % 5];
  const bridgeEl = cycleOrder[(dElIdx + 1) % 5];

  if (isSixHarmony) {
    return {
      relation: '今日六合・貴人相助', stars: '★★★★★', level: '大吉',
      summary: `地支與當日成六合局，又得天干「${sEl}」氣場相映，人緣與溝通極為順暢，適合推動合作、拜訪客戶與重要決策。`,
      tip: '把握主動出擊的窗口，重要事項優先排在上午至午後處理。',
      luckyEl: nourishEl, colorReason: `以${nourishEl}氣生旺自身氣場，讓六合助力更穩固持久`,
    };
  }
  if (isThreeHarmony) {
    return {
      relation: '今日三合・合力成事', stars: '★★★★★', level: '上吉',
      summary: '與日支形成三合局，團隊默契與外援運同步走強，原本卡關的事務容易出現轉機或得到有力建議。',
      tip: '多聽取專業夥伴意見，適合簽約、企劃定案與人脈交流。',
      luckyEl: dEl, colorReason: `順應三合局之${dEl}氣場，放大今日順勢格局`,
    };
  }
  if (isClash) {
    return {
      relation: '今日正沖・以靜制動', stars: '★★☆☆☆', level: '宜慎',
      summary: '與當日日支相沖，外在節奏變動較快、情緒易受旁人干擾，臨時狀況或計畫微調的機率偏高。',
      tip: '重大簽約、遠行與大筆支出建議改日；凡事放慢半拍、留足緩衝時間即可平安過關。',
      luckyEl: bridgeEl, colorReason: `逢沖宜「通關化解」，以${bridgeEl}正色緩衝相沖氣機`,
    };
  }
  if (isPunish) {
    return {
      relation: isSelfPunish ? '今日自刑・戒急戒慮' : '今日相刑・留意細節', stars: '★★★☆☆', level: '謹慎',
      summary: isSelfPunish
        ? '今日氣機容易反覆思慮、給自己過多壓力，小事若過度鑽牛角尖反而消耗心力。'
        : '今日人際與文書細節較易生摩擦，溝通時語氣宜柔和，避免因誤會而起無謂爭執。',
      tip: '文件合約多核對一遍，下班後透過靜坐、品茶或整理環境安定心神。',
      luckyEl: nourishEl, colorReason: `以溫潤${nourishEl}色系滋養心氣，平撫相刑的緊繃磁場`,
    };
  }
  if (isHarm) {
    return {
      relation: '今日相害・防範誤會', stars: '★★★☆☆', level: '平慎',
      summary: '今日容易因立場不同或訊息傳達落差而感到委屈，切忌在情緒上頭時倉促表態。',
      tip: '重要交辦事項盡量留文字紀錄，保持界線感與平常心。',
      luckyEl: nourishEl, colorReason: `取${nourishEl}正色穩固自身氣場，減少外界雜訊干擾`,
    };
  }
  if (zodiacIdx === dayBranchIdx) {
    return {
      relation: '今日值日・專注本位', stars: '★★★★☆', level: '平吉',
      summary: '氣場與當日同頻，主觀意識與行動力清晰，適合獨立完成核心任務或整理長遠目標。',
      tip: '避免固執己見，適度傾聽他人觀點會讓成果更圓滿。',
      luckyEl: outputEl, colorReason: `以${outputEl}色系引導能量流通，化專注為具體成果`,
    };
  }

  const diff = (dElIdx - zElIdx + 5) % 5;
  if (diff === 4) {
    return {
      relation: '日氣相生・溫潤順遂', stars: '★★★★☆', level: '吉順',
      summary: `當日「${dEl}」氣生旺本命「${zEl}」氣，身心狀態穩定舒展，適合學習進修、創作發想與規劃未來。`,
      tip: '把精力放在最具價值的兩件事上，效率自然事半功倍。',
      luckyEl: dEl, colorReason: `延續當日生旺之${dEl}正色，順勢接引正向氣場`,
    };
  }
  if (diff === 2) {
    return {
      relation: '財氣臨門・務實進取', stars: '★★★★☆', level: '吉旺',
      summary: `本命「${zEl}」氣制化當日「${dEl}」氣，掌握主動權與執行力佳，利於業績推進、報價商談與財務盤點。`,
      tip: '腳踏實地把細節收尾，今日付出容易轉化為實質回報。',
      luckyEl: outputEl, colorReason: `以${outputEl}正色為橋樑，讓精力順暢化為財氣與收穫`,
    };
  }
  if (diff === 1) {
    return {
      relation: '秀氣外發・展現才華', stars: '★★★★☆', level: '平吉',
      summary: '氣場向外舒展流暢，表達力與靈感活躍，適合公開分享、撰寫內容、美化作品或社交聯誼。',
      tip: '留意體力分配與作息，避免過度操勞。',
      luckyEl: nourishEl, colorReason: `適量補益${nourishEl}正色，展現才華同時守住元氣`,
    };
  }
  if (diff === 3) {
    return {
      relation: '承壓歷練・自律生威', stars: '★★★☆☆', level: '中平',
      summary: `當日「${dEl}」氣帶來一定責任與考驗，雖然節奏稍緊湊，但按部就班處理反而能贏得上司或客戶信任。`,
      tip: '先處理最棘手的任務，完成後記得適度放鬆肩頸與心神。',
      luckyEl: nourishEl, colorReason: `以${nourishEl}正色化壓為助，轉化考驗為成長契機`,
    };
  }
  return {
    relation: '氣機平和・穩步前行', stars: '★★★★☆', level: '平穩',
    summary: '今日磁場清平有序，沒有劇烈起伏，最適合按既定步調累積實力、維護日常秩序與健康作息。',
    tip: '穩中求進即是福，維持清爽空間與愉悅心情。',
    luckyEl: sEl, colorReason: `呼應今日天干${sEl}正色，讓日常節奏和諧順暢`,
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

// 能量圓環（宣紙古銅金）
function EnergyGauge({ score }) {
  const r = 36;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - score / 100);
  return (
    <div style={{ position: 'relative', width: '88px', height: '88px', flexShrink: 0 }}>
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(168,124,50,0.2)" strokeWidth="7" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="#A87C32"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 44 44)"
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: '1.42rem', fontWeight: 800, color: '#241810', lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: '0.64rem', color: '#855E1E', fontWeight: 700, marginTop: '3px' }}>綜合能量</span>
      </div>
    </div>
  );
}

// =====================================================================
// 元件一：旗艦正統萬年曆、個人化專屬運勢與專業四柱排盤
// =====================================================================
export default function CalendarBaziWidget({ onBaziCalculated, standalone = false }) {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('calendar');

  // 萬年曆與日期狀態
  const [todayDate, setTodayDate] = useState({ year: 2026, month: 12, day: 25 });
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(12);
  const [selectedDay, setSelectedDay] = useState(25);
  const [showFullMonth, setShowFullMonth] = useState(standalone);
  const [selectedZodiac, setSelectedZodiac] = useState(null);

  // 個人化運勢分頁狀態
  const [fortunePeriod, setFortunePeriod] = useState('day');
  const [fortuneDayOffset, setFortuneDayOffset] = useState(0);

  // 八字表單與陰陽曆雙向切換狀態
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState('');
  const [showProfileForm, setShowProfileForm] = useState(true);
  const [calInputMode, setCalInputMode] = useState('solar'); // 'solar' | 'lunar'
  const [pName, setPName] = useState('');
  const [bYear, setBYear] = useState(1990);
  const [bMonth, setBMonth] = useState(6);
  const [bDay, setBDay] = useState(15);
  const [lYear, setLYear] = useState(1990);
  const [lMonthKey, setLMonthKey] = useState('5-0');
  const [lDay, setLDay] = useState(23);
  const [bShichen, setBShichen] = useState(6);
  const [bGender, setBGender] = useState('female');

  // 排盤結果互動狀態
  const [selectedDayunIdx, setSelectedDayunIdx] = useState(0);
  const [energyMode, setEnergyMode] = useState('energy');
  const [activeShensha, setActiveShensha] = useState(null);
  const [activePalaceTip, setActivePalaceTip] = useState(null);

  const syncLunarFromSolar = (sy, sm, sd) => {
    const lv = solarToLunarExact(sy, sm, sd);
    setLYear(lv.lunarYear);
    setLMonthKey(lv.monthKey);
    setLDay(lv.day);
  };

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    setTodayDate({ year: y, month: m, day: d });
    setViewYear(y);
    setViewMonth(m);
    setSelectedDay(d);

    let initY = 1990;
    let initM = 6;
    let initD = 15;

    try {
      const savedProfiles = JSON.parse(localStorage.getItem(STORAGE_PROFILES_KEY) || '[]');
      const savedActive = localStorage.getItem(STORAGE_ACTIVE_ID_KEY) || '';
      if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
        setProfiles(savedProfiles);
        const match = savedProfiles.find(p => p.id === savedActive) || savedProfiles[0];
        setActiveProfileId(match.id);
        setPName(match.name);
        setBYear(match.year);
        setBMonth(match.month);
        setBDay(match.day);
        setBShichen(match.shichen);
        setBGender(match.gender);
        setShowProfileForm(false);
        initY = match.year;
        initM = match.month;
        initD = match.day;
      }
    } catch (e) {
      // 忽略本機存取限制
    }

    syncLunarFromSolar(initY, initM, initD);

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab === 'bazi') setActiveTab('bazi');
      if (tab === 'fortune') setActiveTab('fortune');
    }
    setMounted(true);
  }, []);

  const activeProfile = useMemo(
    () => profiles.find(p => p.id === activeProfileId) || null,
    [profiles, activeProfileId]
  );

  const baziResult = useMemo(() => {
    if (!activeProfile) return null;
    return calculateFullBazi(
      activeProfile.year,
      activeProfile.month,
      activeProfile.day,
      activeProfile.shichen,
      activeProfile.gender,
      todayDate.year
    );
  }, [activeProfile, todayDate.year]);

  useEffect(() => {
    if (baziResult) {
      setSelectedDayunIdx(baziResult.currentDayunIdx);
      if (onBaziCalculated) {
        onBaziCalculated(baziResult);
      }
    }
  }, [baziResult, onBaziCalculated]);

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

  const fortuneDateStrip = useMemo(() => {
    return [-1, 0, 1, 2, 3].map(offset => {
      const dt = shiftGregorianDate(todayDate.year, todayDate.month, todayDate.day, offset);
      const topLabel = offset === -1 ? '昨天' : offset === 0 ? '今天' : `週${WEEKDAYS[dt.weekday]}`;
      return { offset, ...dt, topLabel };
    });
  }, [todayDate]);

  const activeFortuneDate = useMemo(
    () => shiftGregorianDate(todayDate.year, todayDate.month, todayDate.day, fortuneDayOffset),
    [todayDate, fortuneDayOffset]
  );

  const personalFortune = useMemo(() => {
    if (!baziResult) return null;
    return calculatePersonalFortune(
      baziResult,
      activeFortuneDate.year,
      activeFortuneDate.month,
      activeFortuneDate.day,
      fortunePeriod
    );
  }, [baziResult, activeFortuneDate, fortunePeriod]);

  // 陰曆下拉選單所需當年度資料（含該年閏月與精準大小月天數）
  const lunarYearData = useMemo(() => buildLunarYearData(lYear), [lYear]);
  const activeLunarMonthObj = useMemo(
    () => lunarYearData.months.find(m => m.key === lMonthKey) || lunarYearData.months[0] || { key: '1-0', label: '正月', days: 30 },
    [lunarYearData, lMonthKey]
  );

  // 即時陰陽曆換算預覽
  const daysInBirthMonth = new Date(bYear, bMonth, 0).getDate();
  const safeSolarDay = Math.min(bDay, daysInBirthMonth);
  const liveLunarPreview = useMemo(
    () => solarToLunarExact(bYear, bMonth, safeSolarDay),
    [bYear, bMonth, safeSolarDay]
  );

  // 陽曆變更 -> 自動同步陰曆
  const handleSolarChange = (nextY, nextM, nextD) => {
    const maxD = new Date(nextY, nextM, 0).getDate();
    const clampedD = Math.min(Math.max(1, nextD), maxD);
    setBYear(nextY);
    setBMonth(nextM);
    setBDay(clampedD);
    syncLunarFromSolar(nextY, nextM, clampedD);
  };

  // 陰曆變更 -> 自動同步陽曆
  const handleLunarChange = (nextLY, nextMKey, nextLD) => {
    const yData = buildLunarYearData(nextLY);
    const mNumFallback = `${String(nextMKey).split('-')[0]}-0`;
    const mObj =
      yData.months.find(m => m.key === nextMKey) ||
      yData.months.find(m => m.key === mNumFallback) ||
      yData.months[0];
    const resolvedKey = mObj ? mObj.key : '1-0';
    const maxLD = mObj ? mObj.days : 29;
    const clampedLD = Math.min(Math.max(1, nextLD), maxLD);

    setLYear(nextLY);
    setLMonthKey(resolvedKey);
    setLDay(clampedLD);

    const sv = lunarToSolarExact(nextLY, resolvedKey, clampedLD);
    setBYear(sv.year);
    setBMonth(sv.month);
    setBDay(sv.day);
  };

  // 切換陽曆／陰曆模式並即時轉換
  const handleSwitchInputMode = (mode) => {
    if (mode === calInputMode) return;
    if (mode === 'lunar') {
      syncLunarFromSolar(bYear, bMonth, safeSolarDay);
    } else {
      const sv = lunarToSolarExact(lYear, activeLunarMonthObj.key, Math.min(lDay, activeLunarMonthObj.days));
      setBYear(sv.year);
      setBMonth(sv.month);
      setBDay(sv.day);
    }
    setCalInputMode(mode);
  };

  const persistProfiles = (nextList, nextActiveId) => {
    setProfiles(nextList);
    setActiveProfileId(nextActiveId);
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(nextList));
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, nextActiveId);
    } catch (e) {}
  };

  const handleSaveAndRunBazi = (e) => {
    e.preventDefault();
    let finalY = Number(bYear);
    let finalM = Number(bMonth);
    let finalD = safeSolarDay;

    if (calInputMode === 'lunar') {
      const sv = lunarToSolarExact(lYear, activeLunarMonthObj.key, Math.min(lDay, activeLunarMonthObj.days));
      finalY = sv.year;
      finalM = sv.month;
      finalD = sv.day;
      setBYear(finalY);
      setBMonth(finalM);
      setBDay(finalD);
    }

    const cleanName = pName.trim() || `命盤${profiles.length + 1}`;
    const newProfile = {
      id: `pf-${Date.now()}`,
      name: cleanName,
      year: finalY,
      month: finalM,
      day: finalD,
      shichen: Number(bShichen),
      gender: bGender,
    };

    const duplicate = profiles.find(
      p => p.year === newProfile.year && p.month === newProfile.month && p.day === newProfile.day && p.shichen === newProfile.shichen && p.gender === newProfile.gender
    );
    if (duplicate) {
      const updated = profiles.map(p => (p.id === duplicate.id ? { ...p, name: cleanName } : p));
      persistProfiles(updated, duplicate.id);
    } else {
      const nextList = [newProfile, ...profiles].slice(0, 12);
      persistProfiles(nextList, newProfile.id);
    }
    setShowProfileForm(false);
    setActiveShensha(null);
  };

  const handleSwitchProfile = (pf) => {
    setActiveProfileId(pf.id);
    setPName(pf.name);
    setBYear(pf.year);
    setBMonth(pf.month);
    setBDay(pf.day);
    syncLunarFromSolar(pf.year, pf.month, pf.day);
    setBShichen(pf.shichen);
    setBGender(pf.gender);
    setShowProfileForm(false);
    setActiveShensha(null);
    try {
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, pf.id);
    } catch (e) {}
  };

  const handleDeleteProfile = (id) => {
    const nextList = profiles.filter(p => p.id !== id);
    const nextId = nextList[0]?.id || '';
    persistProfiles(nextList, nextId);
    if (nextList.length === 0) {
      setShowProfileForm(true);
    }
  };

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
    setViewYear(todayDate.year);
    setViewMonth(todayDate.month);
    setSelectedDay(todayDate.day);
  };

  const scrollToPaidServices = () => {
    document.getElementById('metaphysics-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const url = window.location.origin + '/calendar';
    navigator.clipboard.writeText(url);
    alert('已複製「品心美學・正統萬年曆與四柱排盤」專屬分享連結！');
  };

  const activeDayun = baziResult?.dayunList[selectedDayunIdx] || baziResult?.dayunList[0];

  return (
    <section id="calendar-bazi" className="section-block" style={{ scrollMarginTop: '72px', marginTop: standalone ? '0' : '28px' }}>
      <style jsx>{`
        .cb-tabs-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
          margin-bottom: 12px;
        }
        .cb-tab-btn {
          padding: 10px 4px;
          border-radius: 9px;
          background: #FCF9F3 !important;
          border: 1.25px solid rgba(140, 106, 62, 0.42) !important;
          color: #2B1F17 !important;
          font-size: clamp(12px, 3.2vw, 14px);
          font-weight: 700;
          letter-spacing: 0.6px;
          white-space: nowrap;
          cursor: pointer;
          transition: 0.2s;
        }
        .cb-tab-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #A87C32 !important;
          box-shadow: 0 3px 10px rgba(58, 40, 29, 0.2);
        }
        .cb-panel {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.3);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 15px 12px;
          margin-bottom: 12px;
        }
        .cb-date-hero {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 5px;
          padding-bottom: 12px;
          border-bottom: 1px dashed rgba(140, 106, 62, 0.32);
        }
        .cb-solar-big { font-size: 1.12rem; font-weight: 700; color: #1A1816; letter-spacing: 0.6px; }
        .cb-lunar-line { font-size: 0.88rem; color: #4A3528; font-weight: 700; }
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
        .cb-pillar-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin: 12px 0; }
        .cb-pillar-box {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.3);
          border-radius: 8px;
          padding: 9px 4px;
          text-align: center;
        }
        .cb-pillar-label { font-size: 0.72rem; color: #4A443F; margin-bottom: 3px; white-space: nowrap; }
        .cb-pillar-val { font-size: 1.14rem; font-weight: 700; color: #1A1816; letter-spacing: 1.5px; }
        .cb-pillar-sub { font-size: 0.7rem; color: #855E1E; font-weight: 600; margin-top: 2px; white-space: nowrap; }
        .cb-meta-bar { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-bottom: 10px; }
        .cb-chip {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.3);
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
          background: #F7F1E6;
          border-radius: 8px;
          padding: 10px 11px;
          border: 1px solid rgba(140, 106, 62, 0.24);
          color: #1A1816;
        }
        .cb-cal-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin: 12px 0 4px 0; flex-wrap: wrap; }
        .cb-cal-btn {
          padding: 6px 11px;
          border-radius: 15px;
          background: #F7F1E6 !important;
          border: 1.2px solid #9A7234 !important;
          color: #2B1F17 !important;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
        }
        .cb-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; margin-top: 8px; }
        .cb-cal-head { text-align: center; font-size: 0.74rem; color: #4A3528; padding: 4px 0; font-weight: 700; }
        .cb-cal-cell {
          background: #F7F1E6 !important;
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
        .cb-cal-cell.selected .cb-day-sub { color: #FCF7EE !important; }
        .cb-day-num { font-size: 0.85rem; font-weight: 700; color: #1A1816; line-height: 1.15; }
        .cb-day-sub { font-size: 0.62rem; color: #4A443F; line-height: 1.15; margin-top: 2px; white-space: nowrap; }
        .cb-day-sub.term { color: #9A3426; font-weight: 700; }
        .cb-zodiac-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
        @media (min-width: 560px) { .cb-zodiac-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        .cb-zodiac-btn {
          padding: 8px 4px;
          border-radius: 8px;
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.34) !important;
          color: #1A1816 !important;
          font-size: 0.8rem;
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
          background: #F7F1E6;
          border: 1.25px solid rgba(168, 124, 50, 0.56);
          border-radius: 10px;
          padding: 13px 12px;
          font-size: 0.83rem;
          line-height: 1.76;
          color: #1A1816;
        }
        .cb-color-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.42);
          border-radius: 14px;
          padding: 3px 10px;
          font-size: 0.77rem;
          color: #2B1F17;
          font-weight: 700;
        }
        .cb-form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 7px; }
        .cb-select, .cb-input {
          width: 100%;
          padding: 9px 8px;
          background: #FFFDF9 !important;
          border: 1px solid rgba(140, 106, 62, 0.45);
          color: #1A1816 !important;
          border-radius: 7px;
          font-size: 0.84rem;
          font-weight: 600;
          margin-bottom: 0;
        }

        /* 陰陽曆自動轉換列 */
        .cb-calmode-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.28);
          border-radius: 8px;
          padding: 7px 9px;
          margin-bottom: 8px;
        }
        .cb-calmode-pills {
          display: inline-flex;
          background: #EAE0CF;
          border-radius: 16px;
          padding: 2px;
          gap: 2px;
        }
        .cb-calmode-btn {
          padding: 4px 10px;
          border-radius: 14px;
          border: none !important;
          background: transparent !important;
          color: #4A3528 !important;
          font-size: 0.74rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        .cb-calmode-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
        }
        .cb-conv-hint {
          background: #FFFDF7;
          border: 1px dashed rgba(168, 124, 50, 0.58);
          border-radius: 7px;
          padding: 6px 10px;
          margin-bottom: 8px;
          font-size: 0.76rem;
          color: #241810;
          text-align: center;
        }

        /* 檔案切換列 */
        .pf-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          overflow-x: auto;
          padding-bottom: 6px;
          margin-bottom: 10px;
        }
        .pf-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 16px;
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.4) !important;
          color: #2B1F17 !important;
          font-size: 0.76rem;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
        }
        .pf-pill.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #B68A3E !important;
        }

        /* 專業四柱排盤表 */
        .bz-table {
          width: 100%;
          border: 1px solid rgba(140, 106, 62, 0.4);
          border-radius: 9px;
          overflow: hidden;
          background: #FFFDF9;
          margin: 10px 0 12px 0;
        }
        .bz-row {
          display: grid;
          grid-template-columns: 46px repeat(4, minmax(0, 1fr));
          border-bottom: 1px solid rgba(140, 106, 62, 0.2);
          align-items: stretch;
        }
        .bz-row:last-child { border-bottom: none; }
        .bz-row.head {
          background: linear-gradient(180deg, #5A4030 0%, #3F2C20 100%);
          color: #FCF7EE;
          font-weight: 700;
          font-size: 0.75rem;
        }
        .bz-row.alt { background: #F9F4EA; }
        .bz-cell {
          padding: 7px 2px;
          text-align: center;
          font-size: 0.74rem;
          line-height: 1.4;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-right: 1px solid rgba(140, 106, 62, 0.14);
          min-width: 0;
        }
        .bz-cell:last-child { border-right: none; }
        .bz-cell.lbl {
          background: #EFE7D9;
          color: #4A3528;
          font-weight: 700;
          font-size: 0.71rem;
        }
        .bz-row.head .bz-cell.lbl { background: transparent; color: #F2DFB8; }
        .bz-char { font-size: 1.38rem; font-weight: 800; line-height: 1.25; }
        .bz-dm-mark { background: #FFF8EB; }
        .bz-ss-btn {
          background: #F4ECE0 !important;
          border: 1px solid rgba(140, 106, 62, 0.32) !important;
          color: #2B1F17 !important;
          border-radius: 5px;
          padding: 2px 4px;
          margin: 2px 0;
          font-size: 0.67rem;
          font-weight: 600;
          line-height: 1.25;
          cursor: pointer;
          max-width: 100%;
          word-break: keep-all;
        }
        .bz-ss-btn:active { background: #E9DEC9 !important; }

        /* 大運與流年連動列 */
        .dy-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
        @media (min-width: 560px) { .dy-strip { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        .dy-card {
          background: #F7F1E6 !important;
          border: 1.2px solid rgba(140, 106, 62, 0.3) !important;
          border-radius: 8px;
          padding: 6px 2px;
          text-align: center;
          cursor: pointer;
          transition: 0.15s;
        }
        .dy-card.active {
          background: #FFFDF7 !important;
          border: 1.8px solid #A87C32 !important;
          box-shadow: 0 2px 8px rgba(168, 124, 50, 0.25);
        }
        .ln-strip { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
        @media (min-width: 560px) { .ln-strip { grid-template-columns: repeat(10, minmax(0, 1fr)); } }
        .ln-card {
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.28);
          border-radius: 7px;
          padding: 5px 2px;
          text-align: center;
        }
        .ln-card.now { border: 1.6px solid #9A3426; background: #FFF8F2; }

        /* 五行能量區塊 */
        .en-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px; }
        .en-tab {
          padding: 7px 4px;
          border-radius: 7px;
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.35) !important;
          color: #4A3528 !important;
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
        }
        .en-tab.active {
          background: #FFFDF9 !important;
          border: 1.5px solid #3A281D !important;
          color: #1A1816 !important;
        }
        .en-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
        .en-item { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
        .en-circle {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.96rem;
          border: 1.5px solid currentColor;
        }
        .wx-bar {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.26);
          border-radius: 7px;
          padding: 6px 4px;
          text-align: center;
          font-size: 0.75rem;
          font-weight: 700;
          color: #855E1E;
          margin-bottom: 12px;
        }
        .party-track {
          height: 11px;
          border-radius: 8px;
          overflow: hidden;
          display: flex;
          background: #E8DEC9;
          margin: 8px 0 5px 0;
        }

        /* 個人化運勢儀表板 & 九宮格 */
        .ft-period-pills {
          display: inline-flex;
          background: #EFE7D9;
          border: 1px solid rgba(140, 106, 62, 0.35);
          border-radius: 20px;
          padding: 3px;
          gap: 3px;
        }
        .ft-period-btn {
          padding: 4px 14px;
          border-radius: 16px;
          border: none !important;
          background: transparent !important;
          color: #4A3528 !important;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
        }
        .ft-period-btn.active { background: #3A281D !important; color: #FCF7EE !important; }
        .ft-date-strip { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; margin: 10px 0 12px 0; }
        .ft-date-chip {
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.25) !important;
          border-radius: 8px;
          padding: 6px 2px;
          text-align: center;
          cursor: pointer;
          color: #4A443F !important;
        }
        .ft-date-chip.active {
          background: #FFF9EC !important;
          border: 1.5px solid #A87C32 !important;
          color: #855E1E !important;
        }
        .ft-hero-box {
          background: linear-gradient(180deg, #FFFDF9 0%, #F7EFE2 100%);
          border: 1.2px solid rgba(168, 124, 50, 0.45);
          border-radius: 10px;
          padding: 14px 12px;
          margin-bottom: 12px;
        }
        .ft-dims { flex: 1; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; align-items: end; }
        .ft-dim-col { display: flex; flex-direction: column; align-items: center; gap: 3px; }
        .ft-bar-track {
          width: 9px;
          height: 46px;
          border-radius: 6px;
          background: rgba(168, 124, 50, 0.18);
          display: flex;
          align-items: flex-end;
          overflow: hidden;
        }
        .ft-bar-fill { width: 100%; border-radius: 6px; background: linear-gradient(180deg, #C8973E 0%, #8C621E 100%); }
        .palace-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 8px; }
        .palace-card {
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.28) !important;
          border-radius: 9px;
          padding: 10px 6px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          min-height: 82px;
        }
        .palace-val { font-size: 0.85rem; font-weight: 800; color: #241810; line-height: 1.28; }
        .palace-lbl { font-size: 0.69rem; color: #6E6258; font-weight: 600; }
        .cb-share-bar { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
      `}</style>

      {/* 純粹立體主標題匾額 */}
      <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
        <h3 className="banner-title">正統萬年曆與四柱排盤</h3>
        <AntiqueGoldDivider id={standalone ? 'div-cb-page' : 'div-cb-home'} />
        <p className="banner-sub">天文曆法 ・ 專屬運勢 ・ 旗艦排盤</p>
      </div>

      <p className="section-lead section-lead-center">
        嚴格依循<strong style={{ color: '#2B1F17' }}>立春換年、十二節令交節時刻與儒略日精算</strong>，整合正統萬年曆、專業四柱神煞大運流年，以及依個人日主即時推演之日／週／月／年專屬運勢。
      </p>

      {/* 三頁籤切換 */}
      <div className="cb-tabs-3" role="tablist">
        <button
          type="button"
          className={`cb-tab-btn${activeTab === 'calendar' ? ' active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          萬年曆・生肖
        </button>
        <button
          type="button"
          className={`cb-tab-btn${activeTab === 'bazi' ? ' active' : ''}`}
          onClick={() => setActiveTab('bazi')}
        >
          旗艦四柱排盤
        </button>
        <button
          type="button"
          className={`cb-tab-btn${activeTab === 'fortune' ? ' active' : ''}`}
          onClick={() => setActiveTab('fortune')}
        >
          個人專屬運勢
        </button>
      </div>

      {/* =================================================================
          分頁一：正統萬年曆 ＋ 十二生肖每日運勢
         ================================================================= */}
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
                <div className="cb-pillar-label">年柱・立春</div>
                <div className="cb-pillar-val">{dayInfo.yearPillar}</div>
                <div className="cb-pillar-sub">{ZODIACS[dayInfo.yearBranchIdx]}年・{STEM_ELEMENTS[dayInfo.yearStemIdx]}{BRANCH_ELEMENTS[dayInfo.yearBranchIdx]}</div>
              </div>
              <div className="cb-pillar-box">
                <div className="cb-pillar-label">月柱・節令</div>
                <div className="cb-pillar-val">{dayInfo.monthPillar}</div>
                <div className="cb-pillar-sub">{STEM_ELEMENTS[dayInfo.monthStemIdx]}{BRANCH_ELEMENTS[dayInfo.monthBranchIdx]}月令</div>
              </div>
              <div className="cb-pillar-box">
                <div className="cb-pillar-label">日柱・當日</div>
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
                {showFullMonth ? '收合完整月曆 ▴' : '展開萬年曆切換日期 ▾'}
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
              <h4 style={{ color: '#2B1F17', fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>
                {viewMonth}/{selectedDay} 十二生肖每日運勢
              </h4>
              <button
                type="button"
                onClick={() => setActiveTab('fortune')}
                style={{ background: 'none', border: 'none', color: '#9A3426', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
              >
                看個人八字運勢 →
              </button>
            </div>
            <p style={{ fontSize: '0.77rem', color: '#4A443F', marginBottom: '6px' }}>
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
                  <strong style={{ color: '#2B1F17', fontSize: '0.94rem' }}>
                    生肖{ZODIACS[selectedZodiac]}｜{selectedZodiacFortune.relation}
                  </strong>
                  <span style={{ color: '#9A3426', fontSize: '0.83rem', fontWeight: 700 }}>
                    {selectedZodiacFortune.stars}（{selectedZodiacFortune.level}）
                  </span>
                </div>
                <p style={{ margin: '0 0 6px 0', color: '#1A1816' }}>{selectedZodiacFortune.summary}</p>
                <p style={{ margin: '0 0 9px 0', color: '#2B1F17', fontSize: '0.81rem' }}>
                  <strong style={{ color: '#855E1E' }}>行動建議：</strong>{selectedZodiacFortune.tip}
                </p>
                <div style={{ borderTop: '1px dashed rgba(140, 106, 62, 0.32)', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.78rem', color: '#4A443F', fontWeight: 600 }}>今日五行通關吉色：</span>
                    <span className="cb-color-pill">
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: FIVE_COLOR_INFO[selectedZodiacFortune.luckyEl].hex, border: '1px solid rgba(0,0,0,0.22)' }} />
                      {FIVE_COLOR_INFO[selectedZodiacFortune.luckyEl].name}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#4A443F' }}>
                    {selectedZodiacFortune.colorReason}（{FIVE_COLOR_INFO[selectedZodiacFortune.luckyEl].desc}）。
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================
          分頁二：旗艦正統四柱八字排盤（含陰陽曆自動轉換、神煞、長生、納音、大運流年、五行能量）
         ================================================================= */}
      {activeTab === 'bazi' && (
        <div>
          <div className="cb-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '6px' }}>
              <h4 style={{ color: '#2B1F17', fontSize: '0.94rem', fontWeight: 700, margin: 0 }}>
                {activeProfile ? `${activeProfile.name} 的四柱命盤` : '建立免費四柱生辰檔案'}
              </h4>
              {profiles.length > 0 && (
                <button
                  type="button"
                  className="cb-cal-btn"
                  onClick={() => {
                    setShowProfileForm(prev => !prev);
                    if (!showProfileForm) setPName('');
                  }}
                >
                  {showProfileForm ? '收合表單' : '＋ 新增／編輯生辰'}
                </button>
              )}
            </div>

            {profiles.length > 0 && (
              <div className="pf-bar">
                {profiles.map(pf => (
                  <button
                    key={pf.id}
                    type="button"
                    className={`pf-pill${pf.id === activeProfileId ? ' active' : ''}`}
                    onClick={() => handleSwitchProfile(pf)}
                  >
                    <span>{pf.name}（{pf.gender === 'male' ? '男' : '女'}）</span>
                    {profiles.length > 1 && pf.id === activeProfileId && (
                      <span
                        role="button"
                        aria-label="刪除此檔案"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteProfile(pf.id);
                        }}
                        style={{ marginLeft: '3px', opacity: 0.85, fontSize: '0.72rem' }}
                      >
                        ✕
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {showProfileForm && (
              <form onSubmit={handleSaveAndRunBazi}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '7px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    className="cb-input"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="稱呼（選填，如：自己）"
                  />
                  <select className="cb-select" value={bGender} onChange={(e) => setBGender(e.target.value)}>
                    <option value="female">女命（坤造）</option>
                    <option value="male">男命（乾造）</option>
                  </select>
                </div>

                {/* 陰陽曆選擇提示與自動轉換切換鈕 */}
                <div className="cb-calmode-row">
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4A3528' }}>
                    輸入曆法（陰陽曆自動轉換）
                  </span>
                  <div className="cb-calmode-pills" role="group" aria-label="切換陽曆或陰曆輸入">
                    <button
                      type="button"
                      className={`cb-calmode-btn${calInputMode === 'solar' ? ' active' : ''}`}
                      onClick={() => handleSwitchInputMode('solar')}
                    >
                      陽曆（國曆）
                    </button>
                    <button
                      type="button"
                      className={`cb-calmode-btn${calInputMode === 'lunar' ? ' active' : ''}`}
                      onClick={() => handleSwitchInputMode('lunar')}
                    >
                      陰曆（農曆）
                    </button>
                  </div>
                </div>

                {/* 陽曆／陰曆動態日期下拉選單 */}
                {calInputMode === 'solar' ? (
                  <div className="cb-form-grid">
                    <select className="cb-select" value={bYear} onChange={(e) => handleSolarChange(Number(e.target.value), bMonth, safeSolarDay)}>
                      {Array.from({ length: 110 }, (_, i) => 2026 - i).map(y => (
                        <option key={y} value={y}>{y} 年</option>
                      ))}
                    </select>
                    <select className="cb-select" value={bMonth} onChange={(e) => handleSolarChange(bYear, Number(e.target.value), safeSolarDay)}>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                        <option key={m} value={m}>{m} 月</option>
                      ))}
                    </select>
                    <select className="cb-select" value={safeSolarDay} onChange={(e) => handleSolarChange(bYear, bMonth, Number(e.target.value))}>
                      {Array.from({ length: daysInBirthMonth }, (_, i) => i + 1).map(d => (
                        <option key={d} value={d}>{d} 日</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="cb-form-grid">
                    <select className="cb-select" value={lYear} onChange={(e) => handleLunarChange(Number(e.target.value), activeLunarMonthObj.key, lDay)}>
                      {Array.from({ length: 110 }, (_, i) => 2026 - i).map(y => (
                        <option key={y} value={y}>農曆 {y} 年</option>
                      ))}
                    </select>
                    <select className="cb-select" value={activeLunarMonthObj.key} onChange={(e) => handleLunarChange(lYear, e.target.value, lDay)}>
                      {lunarYearData.months.map(m => (
                        <option key={m.key} value={m.key}>{m.label}</option>
                      ))}
                    </select>
                    <select className="cb-select" value={Math.min(lDay, activeLunarMonthObj.days)} onChange={(e) => handleLunarChange(lYear, activeLunarMonthObj.key, Number(e.target.value))}>
                      {Array.from({ length: activeLunarMonthObj.days }, (_, i) => i + 1).map(d => (
                        <option key={d} value={d}>{LUNAR_DAYS_CN[d - 1]}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* 即時陰陽曆自動換算確認列 */}
                {mounted && (
                  <div className="cb-conv-hint">
                    {calInputMode === 'solar' ? (
                      <>
                        <span style={{ color: '#855E1E', fontWeight: 700 }}>自動換算陰曆（農曆）：</span>
                        <strong>{liveLunarPreview.lunarYear} 年 {liveLunarPreview.monthLabel}{liveLunarPreview.dayLabel}</strong>
                      </>
                    ) : (
                      <>
                        <span style={{ color: '#855E1E', fontWeight: 700 }}>自動換算陽曆（國曆）：</span>
                        <strong>{bYear} 年 {bMonth} 月 {safeSolarDay} 日</strong>
                      </>
                    )}
                  </div>
                )}

                <div style={{ marginBottom: '10px' }}>
                  <select className="cb-select" value={bShichen} onChange={(e) => setBShichen(Number(e.target.value))}>
                    {SHICHEN_OPTIONS.map((opt, idx) => (
                      <option key={opt.label} value={idx}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="btn-art-buy">立即免費排出專業四柱八字</button>
                <p style={{ fontSize: '0.72rem', color: '#6E6258', textAlign: 'center', marginTop: '6px', marginBottom: 0 }}>
                  生辰僅儲存在您的手機瀏覽器中，免登入即可隨時切換並解鎖個人專屬運勢。
                </p>
              </form>
            )}

            {/* 排盤結果主體 */}
            {baziResult && (
              <div style={{ marginTop: showProfileForm ? '14px' : '4px' }}>
                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.3)', borderRadius: '8px', padding: '9px 11px', fontSize: '0.78rem', color: '#2B1F17', lineHeight: 1.65 }}>
                  <div><strong>陰曆（農曆）：</strong>{baziResult.lunarBirthFull}（屬{baziResult.zodiac}・{activeProfile.gender === 'male' ? '乾造' : '坤造'}）</div>
                  <div><strong>陽曆（國曆）：</strong>{baziResult.solarBirthFull}</div>
                </div>

                {/* 正統四柱全表 */}
                <div className="bz-table">
                  <div className="bz-row head">
                    <div className="bz-cell lbl">項目</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className="bz-cell">{p.label}</div>
                    ))}
                  </div>

                  <div className="bz-row">
                    <div className="bz-cell lbl">主星</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontWeight: 700, color: p.isDayMaster ? '#9A3426' : '#4A3528' }}>
                        {p.tenGod}
                      </div>
                    ))}
                  </div>

                  <div className="bz-row">
                    <div className="bz-cell lbl">天干</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>
                        <span className="bz-char" style={{ color: ELEMENT_COLOR[p.stemEl] }}>{p.stem}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bz-row alt">
                    <div className="bz-cell lbl">地支</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>
                        <span className="bz-char" style={{ color: ELEMENT_COLOR[p.branchEl] }}>{p.branch}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bz-row">
                    <div className="bz-cell lbl">藏干</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>
                        {p.hidden.map((h, hi) => (
                          <div key={hi} style={{ color: ELEMENT_COLOR[h.el], fontWeight: 700, fontSize: '0.73rem' }}>
                            {h.stem}{h.el}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div className="bz-row alt">
                    <div className="bz-cell lbl">副星</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ color: '#4A443F', fontSize: '0.71rem' }}>
                        {p.hidden.map((h, hi) => (
                          <div key={hi}>{h.tenGod}</div>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div className="bz-row">
                    <div className="bz-cell lbl">星運</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontWeight: 600 }}>{p.xingYun}</div>
                    ))}
                  </div>

                  <div className="bz-row alt">
                    <div className="bz-cell lbl">自坐</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontWeight: 600 }}>{p.ziZuo}</div>
                    ))}
                  </div>

                  <div className="bz-row">
                    <div className="bz-cell lbl">空亡</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>{p.kongWang}</div>
                    ))}
                  </div>

                  <div className="bz-row alt">
                    <div className="bz-cell lbl">納音</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontSize: '0.71rem', color: '#4A3528' }}>{p.nayin}</div>
                    ))}
                  </div>

                  <div className="bz-row">
                    <div className="bz-cell lbl">神煞</div>
                    {baziResult.pillars.map(p => (
                      <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ justifyContent: 'flex-start', paddingTop: '6px' }}>
                        {p.shensha.length === 0 ? (
                          <span style={{ color: '#9E9388', fontSize: '0.7rem' }}>—</span>
                        ) : (
                          p.shensha.map(ss => (
                            <button
                              key={ss}
                              type="button"
                              className="bz-ss-btn"
                              onClick={() => setActiveShensha(activeShensha === ss ? null : ss)}
                            >
                              {ss}
                            </button>
                          ))
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'center', fontSize: '0.73rem', color: '#9A3426', fontWeight: 600, marginBottom: activeShensha ? '8px' : '12px' }}>
                  點擊上方任一神煞，即可查看正統白話解析
                </div>

                {activeShensha && SHENSHA_DESC[activeShensha] && (
                  <div style={{ background: '#FFFDF7', border: '1.25px solid #A87C32', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.8rem', lineHeight: 1.7 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <strong style={{ color: '#855E1E' }}>【{activeShensha}】</strong>
                      <button type="button" onClick={() => setActiveShensha(null)} style={{ background: 'none', border: 'none', color: '#6E6258', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700 }}>關閉 ✕</button>
                    </div>
                    <div style={{ color: '#1A1816' }}>{SHENSHA_DESC[activeShensha]}</div>
                  </div>
                )}

                {/* 起運與交運資訊＋司令 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.3)', borderRadius: '8px', padding: '10px 11px', marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: '#1A1816', lineHeight: 1.65 }}>
                    <div><strong style={{ color: '#4A3528' }}>起運：</strong>{baziResult.startAgeDetail}</div>
                    <div><strong style={{ color: '#4A3528' }}>交運：</strong>{baziResult.jiaoDateText}</div>
                  </div>
                  <div style={{ flexShrink: 0, textAlign: 'center', background: '#FFFDF9', border: '1px solid #C29543', borderRadius: '7px', padding: '6px 10px' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#241810' }}>{baziResult.currentXuAge} 歲</div>
                    <div style={{ fontSize: '0.72rem', color: '#855E1E', fontWeight: 700 }}>司令：{baziResult.silingStem}</div>
                  </div>
                </div>

                {/* 大運連動流年 */}
                <div style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#855E1E' }}>大運（點擊切換流年）</span>
                    <span style={{ fontSize: '0.72rem', color: '#6E6258' }}>標示皆為虛歲</span>
                  </div>
                  <div className="dy-strip">
                    {baziResult.dayunList.map((dy, idx) => (
                      <button
                        key={dy.startYear}
                        type="button"
                        className={`dy-card${selectedDayunIdx === idx ? ' active' : ''}`}
                        onClick={() => setSelectedDayunIdx(idx)}
                      >
                        <div style={{ fontSize: '0.64rem', color: '#6E6258' }}>{dy.startYear}</div>
                        <div style={{ fontSize: '0.68rem', color: '#4A3528', fontWeight: 700 }}>{dy.age}</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: ELEMENT_COLOR[dy.stemEl], lineHeight: 1.2, marginTop: '2px' }}>{dy.stem}</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: ELEMENT_COLOR[dy.branchEl], lineHeight: 1.2 }}>{dy.branch}</div>
                        <div style={{ fontSize: '0.65rem', color: '#855E1E', fontWeight: 700, marginTop: '2px' }}>{dy.shortTG}</div>
                      </button>
                    ))}
                  </div>

                  {activeDayun && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.32)' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4A3528' }}>
                        流年（{activeDayun.pillar} 大運・{activeDayun.startYear}～{activeDayun.endYear}）
                      </div>
                      <div className="ln-strip">
                        {activeDayun.liunian.map(ln => (
                          <div key={ln.year} className={`ln-card${ln.year === todayDate.year ? ' now' : ''}`}>
                            <div style={{ fontSize: '0.63rem', color: ln.year === todayDate.year ? '#9A3426' : '#6E6258', fontWeight: ln.year === todayDate.year ? 800 : 600 }}>
                              {ln.year}
                            </div>
                            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: ELEMENT_COLOR[ln.stemEl], lineHeight: 1.2 }}>{ln.stem}</div>
                            <div style={{ fontSize: '0.96rem', fontWeight: 800, color: ELEMENT_COLOR[ln.branchEl], lineHeight: 1.2 }}>{ln.branch}</div>
                            <div style={{ fontSize: '0.62rem', color: '#6E6258', marginTop: '1px' }}>{ln.shortTG}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 五行能量與命格結構解析面板 */}
          {baziResult && (
            <div className="cb-panel" style={{ marginBottom: 0 }}>
              <div className="en-tabs">
                <button type="button" className={`en-tab${energyMode === 'energy' ? ' active' : ''}`} onClick={() => setEnergyMode('energy')}>五行能量</button>
                <button type="button" className={`en-tab${energyMode === 'count' ? ' active' : ''}`} onClick={() => setEnergyMode('count')}>五行個數</button>
                <button type="button" className={`en-tab${energyMode === 'hidden' ? ' active' : ''}`} onClick={() => setEnergyMode('hidden')}>含藏干數</button>
              </div>

              <div className="en-grid">
                {ELEMENT_ORDER.map(el => {
                  const val = energyMode === 'energy'
                    ? `${baziResult.energyPct[el]}%`
                    : energyMode === 'count'
                      ? `${baziResult.surfaceCounts[el]} 個`
                      : `${baziResult.hiddenCounts[el]} 個`;
                  return (
                    <div key={el} className="en-item">
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: ELEMENT_COLOR[el] }}>{val}</span>
                      <div className="en-circle" style={{ color: ELEMENT_COLOR[el], background: ELEMENT_BG[el] }}>{el}</div>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4A3528' }}>{baziResult.elementRoleLabel[el]}</span>
                    </div>
                  );
                })}
              </div>

              <div className="wx-bar">
                {baziResult.seasonStates.map(s => (
                  <div key={s.el}>{s.el}{s.state}</div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px 10px', fontSize: '0.8rem', color: '#1A1816', marginBottom: '6px' }}>
                <div>命主屬性：<strong style={{ color: ELEMENT_COLOR[baziResult.dayMasterEl] }}>{baziResult.dayMaster}{baziResult.dayMasterEl}</strong></div>
                <div>陰陽參考：<strong>{baziResult.yinYangRef}</strong></div>
                <div>旺衰參考：<strong>{baziResult.strengthRef}</strong></div>
                <div>格局參考：<strong style={{ color: '#855E1E' }}>{baziResult.patternRef}</strong></div>
              </div>

              <div className="party-track">
                <div style={{ width: `${baziResult.samePartyPct}%`, background: 'linear-gradient(90deg, #B8332A 0%, #D97A54 100%)' }} />
                <div style={{ width: `${baziResult.otherPartyPct}%`, background: 'linear-gradient(90deg, #4B79A8 0%, #255C8A 100%)' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#2B1F17', marginBottom: '12px' }}>
                <span>{baziResult.samePartyPct}% 同黨（比劫＋印綬）</span>
                <span>{baziResult.otherPartyPct}% 異黨（食傷＋財＋官殺）</span>
              </div>

              <div style={{ background: '#F7F1E6', border: '1.2px solid rgba(168, 124, 50, 0.5)', borderRadius: '8px', padding: '11px 12px', marginBottom: '14px', fontSize: '0.8rem', lineHeight: 1.75 }}>
                <div style={{ fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>
                  正統學術提示｜關於精準喜用神與生旺吉色
                </div>
                <div style={{ color: '#1A1816', marginBottom: '5px' }}>
                  <strong>月令氣候：</strong>{baziResult.seasonClimate}
                </div>
                <div style={{ color: '#4A443F', fontSize: '0.77rem' }}>
                  市面程式常僅憑「同黨／異黨分數」機械斷定喜用神，遇上寒暖調候優先、通關或特殊從格極易誤判。品心美學堅持學術嚴謹，<strong>最終喜用神與終身生旺吉色保留由彭品心（紫墨老師）人工親算審定</strong>。
                </div>
              </div>

              <div style={{ background: '#F4EAE3', borderRadius: '7px', padding: '7px 10px', textAlign: 'center', fontWeight: 800, fontSize: '0.86rem', color: '#9A3426', marginBottom: '10px' }}>
                命格主要十神特質
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                {baziResult.majorTenGods.map(tg => (
                  <div key={tg.name} style={{ borderBottom: '1px dashed rgba(140, 106, 62, 0.25)', paddingBottom: '9px' }}>
                    <div style={{ fontWeight: 800, color: '#9A3426', fontSize: '0.86rem' }}>{tg.name}星</div>
                    <div style={{ fontWeight: 700, color: '#241810', fontSize: '0.78rem', margin: '2px 0 4px 0' }}>{tg.source}</div>
                    <div style={{ fontSize: '0.8rem', color: '#3B342F', lineHeight: 1.72 }}>{tg.desc}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                <button type="button" className="btn-art-buy" onClick={() => setActiveTab('fortune')}>
                  ✨ 查看 {activeProfile.name} 的今日個人專屬運勢與方位
                </button>
                <button type="button" className="btn-art-link" style={{ height: '36px', fontSize: '0.8rem' }} onClick={scrollToPaidServices}>
                  已帶入生辰・前往預約老師親算喜用神與深度詳批 ↓
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================
          分頁三：個人化日／週／月／年專屬運勢（能量儀表板 ＋ 九宮指南）
         ================================================================= */}
      {activeTab === 'fortune' && (
        <div>
          {!baziResult || !personalFortune ? (
            <div className="cb-panel" style={{ textAlign: 'center', padding: '24px 16px', marginBottom: 0 }}>
              <h4 style={{ color: '#241810', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
                解鎖您的個人專屬日／週／月／年運勢
              </h4>
              <p style={{ fontSize: '0.82rem', color: '#4A443F', lineHeight: 1.78, marginBottom: '14px' }}>
                先在「旗艦四柱排盤」輸入一次生辰（支援陰陽曆自動轉換，僅存於手機瀏覽器、免登入），即可立即開啟依個人八字日主推算的<strong>五維能量儀表板、財福貴喜方位、黃道吉時與每日實用建議</strong>。
              </p>
              <button
                type="button"
                className="btn-art-buy"
                onClick={() => {
                  setActiveTab('bazi');
                  setShowProfileForm(true);
                }}
              >
                前往輸入生辰・立即免費解鎖
              </button>
            </div>
          ) : (
            <div>
              <div className="cb-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810' }}>
                    👤 {activeProfile.name}
                    <button
                      type="button"
                      onClick={() => setActiveTab('bazi')}
                      style={{ marginLeft: '8px', background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.4)', borderRadius: '12px', padding: '2px 8px', fontSize: '0.7rem', color: '#855E1E', fontWeight: 700, cursor: 'pointer' }}
                    >
                      切換檔案 ▸
                    </button>
                  </div>
                  <div className="ft-period-pills">
                    {[
                      { k: 'day', l: '日' },
                      { k: 'week', l: '週' },
                      { k: 'month', l: '月' },
                      { k: 'year', l: '年' },
                    ].map(p => (
                      <button
                        key={p.k}
                        type="button"
                        className={`ft-period-btn${fortunePeriod === p.k ? ' active' : ''}`}
                        onClick={() => setFortunePeriod(p.k)}
                      >
                        {p.l}
                      </button>
                    ))}
                  </div>
                </div>

                {fortunePeriod === 'day' && (
                  <div className="ft-date-strip">
                    {fortuneDateStrip.map(item => (
                      <button
                        key={item.offset}
                        type="button"
                        className={`ft-date-chip${fortuneDayOffset === item.offset ? ' active' : ''}`}
                        onClick={() => setFortuneDayOffset(item.offset)}
                      >
                        <div style={{ fontSize: '0.7rem', fontWeight: 700 }}>{item.topLabel}</div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 800, marginTop: '2px' }}>{item.day}</div>
                      </button>
                    ))}
                  </div>
                )}

                <div className="ft-hero-box">
                  <div style={{ fontSize: '0.76rem', color: '#855E1E', fontWeight: 700, marginBottom: '10px', textAlign: 'center' }}>
                    {personalFortune.periodTitle} ｜ 日主 {baziResult.dayMaster}{baziResult.dayMasterEl}・逢「{personalFortune.tenGod}」
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    <EnergyGauge score={personalFortune.overall} />
                    <div className="ft-dims">
                      {personalFortune.dims.map(d => (
                        <div key={d.key} className="ft-dim-col">
                          <div className="ft-bar-track">
                            <div className="ft-bar-fill" style={{ height: `${d.score}%` }} />
                          </div>
                          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810' }}>{d.score}</span>
                          <span style={{ fontSize: '0.68rem', color: '#6E6258', fontWeight: 600 }}>{d.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.32)', borderRadius: '8px', padding: '9px 10px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '0.77rem', color: '#2B1F17', lineHeight: 1.55 }}>
                      遇上具體抉擇或關鍵節點？可用家傳數字起數釐清方向。
                    </div>
                    <a
                      href="/divination"
                      style={{ flexShrink: 0, padding: '5px 10px', borderRadius: '14px', background: '#F7EFE2', border: '1px solid #A87C32', color: '#855E1E', fontSize: '0.74rem', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap' }}
                    >
                      去占卜
                    </a>
                  </div>

                  <p style={{ margin: 0, fontSize: '0.83rem', color: '#1A1816', lineHeight: 1.8 }}>
                    {personalFortune.summary}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <h4 style={{ fontSize: '0.94rem', fontWeight: 800, color: '#241810', margin: 0 }}>今日實用建議</h4>
                  <button
                    type="button"
                    onClick={() => setActiveTab('calendar')}
                    style={{ background: 'none', border: 'none', color: '#855E1E', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                  >
                    查看完整黃曆 →
                  </button>
                </div>

                <div className="palace-grid">
                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日五行調和吉色為「${personalFortune.palace.colorFull}」，可運用於穿搭配件、桌墊或日常小物。`)}
                  >
                    <span style={{ width: '16px', height: '16px', borderRadius: '50%', background: personalFortune.palace.colorHex, border: '1.5px solid rgba(0,0,0,0.2)' }} />
                    <span className="palace-val">{personalFortune.palace.color}</span>
                    <span className="palace-lbl">吉祥色 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`依品心河圖五行生旺數理，今日調和幸運數為「${personalFortune.palace.numbers}」。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>🔢</span>
                    <span className="palace-val">{personalFortune.palace.numbers}</span>
                    <span className="palace-lbl">幸運數字 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`順應今日五行流氣，飲食建議偏溫潤清爽：${personalFortune.palace.food}。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>🍵</span>
                    <span className="palace-val" style={{ fontSize: '0.78rem' }}>{personalFortune.palace.food.split('、')[0]}</span>
                    <span className="palace-lbl">飲食建議 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日「${personalFortune.dayPillar}日」正統財神位在【${personalFortune.palace.wealthDir}】，洽談商務或整理帳務可面朝此方位。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>🧭</span>
                    <span className="palace-val">{personalFortune.palace.wealthDir}</span>
                    <span className="palace-lbl">財運位 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日全部黃道六吉時：${personalFortune.palace.allHours.join('、')}。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>⏳</span>
                    <span className="palace-val" style={{ fontSize: '0.76rem' }}>
                      {personalFortune.palace.hours[0]}
                      <br />
                      {personalFortune.palace.hours[1]}
                    </span>
                    <span className="palace-lbl">吉時 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日地支流氣對應「${personalFortune.palace.organ}」，作息規律、適度伸展與多喝溫水最能養氣。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>🌿</span>
                    <span className="palace-val" style={{ fontSize: '0.79rem' }}>{personalFortune.palace.organ}</span>
                    <span className="palace-lbl">養生重點 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日正統福神方位在【${personalFortune.palace.fortuneDir}】，靜心閱讀、品茶或祈福皆宜。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>🪷</span>
                    <span className="palace-val">{personalFortune.palace.fortuneDir}</span>
                    <span className="palace-lbl">福位 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日陽貴神方位在【${personalFortune.palace.nobleDir}】，拜訪前輩、求助專業或洽商合作宜取此方。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>✨</span>
                    <span className="palace-val">{personalFortune.palace.nobleDir}</span>
                    <span className="palace-lbl">貴位 ▸</span>
                  </button>

                  <button
                    type="button"
                    className="palace-card"
                    onClick={() => setActivePalaceTip(`今日喜神方位在【${personalFortune.palace.joyDir}】，聚會、約會與慶賀互動皆有加分。`)}
                  >
                    <span style={{ fontSize: '0.92rem' }}>🏮</span>
                    <span className="palace-val">{personalFortune.palace.joyDir}</span>
                    <span className="palace-lbl">喜位 ▸</span>
                  </button>
                </div>

                {activePalaceTip && (
                  <div style={{ marginTop: '9px', background: '#FFFDF7', border: '1px solid #C29543', borderRadius: '8px', padding: '9px 11px', fontSize: '0.79rem', color: '#241810', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', lineHeight: 1.65 }}>
                    <span>{activePalaceTip}</span>
                    <button type="button" onClick={() => setActivePalaceTip(null)} style={{ background: 'none', border: 'none', color: '#6E6258', cursor: 'pointer', fontWeight: 700, flexShrink: 0 }}>✕</button>
                  </div>
                )}
              </div>

              <div className="cb-panel" style={{ marginBottom: 0 }}>
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ fontWeight: 800, color: '#24613B', fontSize: '0.86rem', marginBottom: '3px' }}>可以試試：</div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#1A1816', lineHeight: 1.75 }}>{personalFortune.tryList}</p>
                </div>
                <div style={{ marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px dashed rgba(140,106,62,0.3)' }}>
                  <div style={{ fontWeight: 800, color: '#9A3426', fontSize: '0.86rem', marginBottom: '3px' }}>稍微緩緩：</div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#1A1816', lineHeight: 1.75 }}>{personalFortune.slowList}</p>
                </div>
                <div>
                  <div style={{ fontWeight: 800, color: '#855E1E', fontSize: '0.86rem', marginBottom: '3px' }}>🔔 工作與日常小提醒</div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#3B342F', lineHeight: 1.75 }}>{personalFortune.workTip}</p>
                </div>
              </div>
            </div>
          )}
        </div>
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
// 元件二：八大付費測算、數字占卜與正統擇日（維持原本介面與購物車串接）
// =====================================================================
export function PaidMetaphysicsSection({ onAddService, baziSummary = '', standalone = false }) {
  const [showPaidGuide, setShowPaidGuide] = useState(false);

  const handleBuyPaidService = (svc, e) => {
    let remarkSnippet = '';
    if (svc.isDivination) {
      remarkSnippet = '【數字占卜問事】問事內容：____ ｜ 數字（一組或長串皆可）：____';
    } else if (baziSummary) {
      remarkSnippet = `【${svc.name}】${baziSummary}`;
    } else {
      remarkSnippet = `【${svc.name}】生辰：國曆____年__月__日 __時（男/女）`;
    }

    if (onAddService) {
      onAddService(svc.name, svc.price, svc.id, remarkSnippet, e);
    }
  };

  const handleCopyServiceUrl = (svc) => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/${svc.slug}`;
    navigator.clipboard.writeText(url);
    alert(`已複製「${svc.name}」專屬分頁連結！`);
  };

  return (
    <section id="metaphysics-services" className="section-block" style={{ scrollMarginTop: '72px', marginTop: standalone ? '26px' : '28px' }}>
      <style jsx>{`
        .pm-bazi-badge {
          background: #FCF9F3;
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
          margin-top: 6px;
        }
        .pm-title-link {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #1A1816;
          text-decoration: none;
        }
        .pm-buy-note {
          font-size: 0.67rem;
          color: #5C534B;
          text-align: center;
          line-height: 1.35;
          margin-top: 1px;
        }
      `}</style>

      <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
        <h3 className="banner-title">八字批算・占卜與擇日</h3>
        <AntiqueGoldDivider id={standalone ? 'div-pm-page' : 'div-pm-home'} />
        <p className="banner-sub">正統推演 ・ 專屬批算 ・ 擇吉避煞</p>
      </div>

      <p className="section-lead">
        依循正統<strong style={{ color: '#2B1F17' }}>月令氣候、寒暖燥濕、五行流通與地支刑沖會合</strong>深度推演，非坊間罐頭程式簡批。所有測算完成後以<strong style={{ color: '#2B1F17' }}>完整文字報告寄至信箱</strong>，或可於結帳備註正確收件地址選擇<strong style={{ color: '#2B1F17' }}>紙本寄件</strong>，並依法開立紙本發票寄出。
      </p>

      <button
        type="button"
        className="art-guide-toggle"
        onClick={() => setShowPaidGuide(prev => !prev)}
        aria-expanded={showPaidGuide}
      >
        <span>📌 批算、占卜與擇日交付／發票說明</span>
        <span style={{ flexShrink: 0, color: '#4A3528', fontSize: '0.78rem', fontWeight: 700 }}>{showPaidGuide ? '收合 ▴' : '展開 ▾'}</span>
      </button>

      {showPaidGuide && (
        <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '12px', fontSize: '0.82rem' }}>
          <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
            <li><strong style={{ color: '#855E1E' }}>1. 交付方式與紙本發票：</strong>完成後以完整文字報告寄至您的電子信箱，或者備註正確收件地址註明需要紙本寄件，均依法開立紙本統一發票寄出。</li>
            <li><strong style={{ color: '#855E1E' }}>2. 數字占卜問事備註：</strong>請靜心默念單一具體問題，購買後於購物車備註欄填寫「想問什麼事」以及憑直覺想到的「一組數字或一長串數字皆可」。</li>
            <li><strong style={{ color: '#855E1E' }}>3. 正統擇日備註：</strong>選購「八字選開業吉日」請於購物車備註預計開業月份；選購「八字選婚嫁吉日」請備註男女雙方生辰、預計婚期與雙方父母生肖。</li>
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

      <div className="pm-paid-grid">
        {PAID_SERVICES.map(svc => (
          <div className="s-card" key={svc.id}>
            <div>
              <h4 style={{ fontSize: '0.93rem', fontWeight: 700, marginBottom: '5px' }}>
                <a href={`/${svc.slug}`} className="pm-title-link">
                  <ServiceIcon type={svc.icon} />
                  <span>{svc.name}</span>
                </a>
              </h4>
              <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.96rem', marginBottom: '5px' }}>
                NT$ {svc.price.toLocaleString()}
              </div>
              <p style={{ fontSize: '0.77rem', color: '#4A443F', lineHeight: 1.55 }}>{svc.desc}</p>
            </div>
            <div className="art-btn-group">
              <button
                type="button"
                className="btn-art-buy"
                onClick={(e) => handleBuyPaidService(svc, e)}
              >
                選購｜${svc.price.toLocaleString()}
              </button>
              <button
                type="button"
                className="btn-art-link"
                onClick={() => handleCopyServiceUrl(svc)}
              >
                🔗 複製專屬連結
              </button>
              <div className="pm-buy-note">購買後請將內容備註至購物車</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
