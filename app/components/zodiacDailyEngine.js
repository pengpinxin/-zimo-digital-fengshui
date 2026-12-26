// 品心美學・正統十二生肖每日運勢推演引擎（純確定性・無外部依賴）
// 合參：日支刑沖會合害破 × 日干十神引動 × 月令旺相休囚死 × 當日十二時辰黃黑道

const ZODIACS = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const STEM_EL = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
const STEM_YANG = [true, false, true, false, true, false, true, false, true, false];

// 地支本氣五行與正統本氣陰陽（子癸陰、丑己陰、寅甲陽、卯乙陰、辰戊陽、巳丙陽、午丁陰、未己陰、申庚陽、酉辛陰、戌戊陽、亥壬陽）
const BRANCH_EL = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
const BRANCH_MAIN_YANG = [false, false, true, false, true, true, false, false, true, false, true, true];
const EL_CYCLE = ['木', '火', '土', '金', '水'];

const FIVE_COLORS = {
  木: { name: '青綠正色', hex: '#2F6F4E', desc: '舒展生機、條達思緒' },
  火: { name: '朱紅暖色', hex: '#A63A2B', desc: '提振陽氣、增強行動力' },
  土: { name: '大地明黃', hex: '#B68A3E', desc: '厚實穩重、凝聚財氣' },
  金: { name: '月白鎏金', hex: '#C7B89E', desc: '清明決斷、理順秩序' },
  水: { name: '玄青深藍', hex: '#2B4C6F', desc: '沉靜定心、柔化躁氣' },
};

// 地支關係對照表
const LIUHE_MAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
const LIUHE_RESULT = {
  '0-1': '子丑合土', '1-0': '子丑合土',
  '2-11': '寅亥合木', '11-2': '寅亥合木',
  '3-10': '卯戌合火', '10-3': '卯戌合火',
  '4-9': '辰酉合金', '9-4': '辰酉合金',
  '5-8': '巳申合水', '8-5': '巳申合水',
  '6-7': '午未合化', '7-6': '午未合化',
};
const SANHE_GROUPS = [
  { members: [8, 0, 4], name: '申子辰三合水局' },
  { members: [11, 3, 7], name: '亥卯未三合木局' },
  { members: [2, 6, 10], name: '寅午戌三合火局' },
  { members: [5, 9, 1], name: '巳酉丑三合金局' },
];
const HAI_MAP = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
const PO_MAP = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
const SELF_XING = new Set([4, 6, 9, 11]); // 辰午酉亥自刑

function isXingPair(a, b) {
  if (a === b) return SELF_XING.has(a);
  const pair = [a, b].sort((x, y) => x - y).join('-');
  return ['0-3', '1-7', '1-10', '2-5', '2-8', '5-8', '7-10'].includes(pair);
}

function getSanheInfo(a, b) {
  if (a === b) return null;
  for (const g of SANHE_GROUPS) {
    if (g.members.includes(a) && g.members.includes(b)) return g;
  }
  return null;
}

// 十二生肖各自氣質底色（讓每個生肖的建議貼合性情、絕不千篇一律）
const ZODIAC_TRAITS = [
  { role: '機敏靈活、心思細膩', strength: '擅長捕捉細節與資訊', reminder: '莫因想得過多而猶豫失機' },
  { role: '穩健踏實、耐力厚實', strength: '長於按部就班守成落地', reminder: '遇事留一分轉圜彈性、莫硬扛' },
  { role: '果敢有魄、志氣明朗', strength: '利於破局開路與主導定調', reminder: '鋒芒收斂三分更能聚攏人和' },
  { role: '溫潤細心、善體人意', strength: '擅長柔和溝通與美感協調', reminder: '溫和之餘仍須守住心裡底線' },
  { role: '格局寬廣、自帶氣場', strength: '利於統籌全局與向上拓展', reminder: '兼顧落地細節更能長保威信' },
  { role: '沉著內斂、洞察敏銳', strength: '善於深思謀劃與靜觀時機', reminder: '偶爾主動說清心意可省去猜忌' },
  { role: '明快熱忱、行動俐落', strength: '推進迅速且具感染帶動力', reminder: '步調放穩半拍最能減少返工' },
  { role: '溫厚包容、心思周密', strength: '擅於照料全局與維護關係', reminder: '先把自己的心力安頓好再顧他人' },
  { role: '聰慧變通、應變迅速', strength: '善於跨界整合與化解難題', reminder: '收攏重心於一事最易見實績' },
  { role: '講究條理、眼光精準', strength: '擅長核對細節與打磨品質', reminder: '對人放寬一分標準、溝通更順' },
  { role: '忠誠篤實、重情守信', strength: '口碑可靠且具長遠承擔力', reminder: '別把旁人的壓力全往自己肩上攬' },
  { role: '寬厚真誠、福緣溫潤', strength: '容易結識善緣並得人相助', reminder: '關鍵利益與帳目仍須寫明分寸' },
];

// 日干十神引動解析（天干表外在機遇與心境）
const TENGOD_DAILY = {
  正印: {
    tag: '正印護持',
    brief: '日干透出正印之氣，長輩、師友或既定制度偏向照顧於您，適合請益、簽核與靜心深耕。',
    bonus: { career: 6, wealth: 2, love: 4, energy: 7 },
    yi: '請益貴人、整理學習筆記、核對文書契約',
    ji: '過度依賴而遲疑不決',
  },
  偏印: {
    tag: '偏印靈動',
    brief: '日干引動偏印，直覺與另闢蹊徑的巧思特別敏銳，適合獨立思考、創作策劃與檢視盲點。',
    bonus: { career: 4, wealth: 1, love: -1, energy: 3 },
    yi: '獨立深度思考、規劃新案、靜心閱讀沉澱',
    ji: '鑽牛角尖或過度敏感多心',
  },
  正官: {
    tag: '正官明朗',
    brief: '日干正官當頭，重視規矩、信用與責任擔當，按章辦事最容易獲得主管與客戶肯定。',
    bonus: { career: 8, wealth: 3, love: 3, energy: 1 },
    yi: '正事洽談、推進專案進度、兌現既定承諾',
    ji: '敷衍細節或臨時爽約',
  },
  七殺: {
    tag: '七殺考驗',
    brief: '日干見七殺迫近，外在時限、競爭或突發要求偏急，宜沉住氣拆解優先次序，化壓為進。',
    bonus: { career: 2, wealth: -2, love: -3, energy: -4 },
    yi: '果斷處理硬仗、留存書面憑證、聚焦核心',
    ji: '正面意氣爭執或貿然硬碰',
  },
  正財: {
    tag: '正財入局',
    brief: '日干透出正財，務實耕耘容易見到實質回饋，非常利於收款、報價、理財盤點與日常營業。',
    bonus: { career: 5, wealth: 8, love: 5, energy: 2 },
    yi: '核對帳務、推動成交報價、規劃穩健儲蓄',
    ji: '好高騖遠而輕忽本業收入',
  },
  偏財: {
    tag: '偏財活絡',
    brief: '日干偏財流轉，人脈往來與商業嗅覺敏銳，利於開拓新客群與交流資訊，惟須控管衝動開銷。',
    bonus: { career: 4, wealth: 6, love: 4, energy: 1 },
    yi: '拜訪客戶人脈、盤點多元財源、大方交流',
    ji: '聽消息跟風投機或超額消費',
  },
  食神: {
    tag: '食神吐秀',
    brief: '日干食神柔和舒展，表達力、品味與人緣俱佳，適合分享作品、款待親友與安心休養身心。',
    bonus: { career: 4, wealth: 5, love: 6, energy: 5 },
    yi: '內容發表、美學佈置、品茶聚會與調整作息',
    ji: '過於安逸而拖延正事期限',
  },
  傷官: {
    tag: '傷官鋒芒',
    brief: '日干傷官透顯，才華點子湧現、看問題特別犀利，但言詞切忌過直傷人，留三分圓融最見格局。',
    bonus: { career: 3, wealth: 2, love: -3, energy: -2 },
    yi: '創意構思、突破舊瓶頸、專注打磨代表作',
    ji: '口直心快頂撞長上或伴侶',
  },
  比肩: {
    tag: '比肩助力',
    brief: '日干比肩並肩，自身立場穩固、同儕夥伴較能體會您的想法，適合分工合作與穩紮穩打。',
    bonus: { career: 4, wealth: 1, love: 2, energy: 5 },
    yi: '團隊對齊分工、穩健推進日常目標、運動舒氣',
    ji: '固執己見而忽略旁人提醒',
  },
  劫財: {
    tag: '劫財競合',
    brief: '日干劫財浮現，人情往來熱絡但也伴隨競爭與分潤考驗，大額花費與借貸務必守緊界線。',
    bonus: { career: 2, wealth: -5, love: -1, energy: 2 },
    yi: '釐清合作分潤、精打細算控管固定預算',
    ji: '為顧面子買單或輕信口頭借貸',
  },
};

function getTenGodForZodiac(zodiacIdx, stemIdx) {
  const zEl = BRANCH_EL[zodiacIdx];
  const zYang = BRANCH_MAIN_YANG[zodiacIdx];
  const sEl = STEM_EL[stemIdx];
  const sYang = STEM_YANG[stemIdx];
  const diff = (EL_CYCLE.indexOf(sEl) - EL_CYCLE.indexOf(zEl) + 5) % 5;
  const same = zYang === sYang;
  if (diff === 0) return same ? '比肩' : '劫財';
  if (diff === 1) return same ? '食神' : '傷官';
  if (diff === 2) return same ? '偏財' : '正財';
  if (diff === 3) return same ? '七殺' : '正官';
  return same ? '偏印' : '正印';
}

function getMonthSeason(monthBranchIdx, el) {
  let table;
  if ([2, 3].includes(monthBranchIdx)) table = { 木: '旺', 火: '相', 水: '休', 金: '囚', 土: '死' };
  else if ([5, 6].includes(monthBranchIdx)) table = { 火: '旺', 土: '相', 木: '休', 水: '囚', 金: '死' };
  else if ([8, 9].includes(monthBranchIdx)) table = { 金: '旺', 水: '相', 土: '休', 火: '囚', 木: '死' };
  else if ([11, 0].includes(monthBranchIdx)) table = { 水: '旺', 木: '相', 金: '休', 土: '囚', 火: '死' };
  else table = { 土: '旺', 金: '相', 火: '休', 木: '囚', 水: '死' };

  const state = table[el] || '相';
  const scoreMap = { 旺: 4, 相: 3, 休: 0, 囚: -3, 死: -4 };
  const noteMap = {
    旺: '月令當令正旺，自身底氣厚實',
    相: '月令相生護持，氣脈溫潤順暢',
    休: '月令入休收斂，宜從容蓄力',
    囚: '月令偏緊受制，宜守規避險',
    死: '月令氣機沉潛，宜保元固本',
  };
  return { state, bonus: scoreMap[state] ?? 0, note: noteMap[state] || '' };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

/**
 * 計算正統十二生肖每日深度運勢（含總分、四維分數、干支雙重剖析、貴人、專屬吉時與五行正色）
 */
export function getRichZodiacDailyFortune(zodiacIdx, almanac) {
  if (zodiacIdx === null || zodiacIdx === undefined || !almanac) return null;
  const zIdx = Number(zodiacIdx);
  const dStemIdx = Number(almanac.dayStemIdx) || 0;
  const dBranchIdx = Number(almanac.dayBranchIdx) || 0;

  const monthChar = String(almanac.monthPillar || '')[1] || '';
  const mBranchIdx = Math.max(0, BRANCHES.indexOf(monthChar));

  const zName = ZODIACS[zIdx];
  const zBranch = BRANCHES[zIdx];
  const zEl = BRANCH_EL[zIdx];
  const dBranch = BRANCHES[dBranchIdx];
  const dEl = BRANCH_EL[dBranchIdx];
  const dStem = STEMS[dStemIdx];

  const trait = ZODIAC_TRAITS[zIdx];
  const tenGodName = getTenGodForZodiac(zIdx, dStemIdx);
  const tenGod = TENGOD_DAILY[tenGodName];
  const season = getMonthSeason(mBranchIdx, zEl);

  // 1. 地支合沖刑害破與五行生剋核心判定
  const isLiuhe = LIUHE_MAP[zIdx] === dBranchIdx;
  const sanhe = getSanheInfo(zIdx, dBranchIdx);
  const isChong = (zIdx + 6) % 12 === dBranchIdx;
  const isHai = HAI_MAP[zIdx] === dBranchIdx;
  const isXing = isXingPair(zIdx, dBranchIdx);
  const isPo = PO_MAP[zIdx] === dBranchIdx;
  const isSame = zIdx === dBranchIdx;

  const zElIdx = EL_CYCLE.indexOf(zEl);
  const dElIdx = EL_CYCLE.indexOf(dEl);
  const elDiff = (dElIdx - zElIdx + 5) % 5; // 0比和 1我生支 2我剋支 3支剋我 4支生我

  let branchTag = '';
  let relationHeadline = '';
  let branchDetail = '';
  let baseScores = { career: 76, wealth: 75, love: 75, energy: 76 };
  let coreTip = '';
  let extraYi = '';
  let extraJi = '';
  let isConflict = false;

  if (isLiuhe) {
    const heName = LIUHE_RESULT[`${zIdx}-${dBranchIdx}`] || '地支六合';
    if (isXing || isPo) {
      branchTag = `${heName}・合中帶考`;
      relationHeadline = `${heName}・先磨後順`;
      branchDetail = `今日日支「${dBranch}」與您構成「${heName}」，原本人緣與貴人契機頗佳，惟兼帶微刑破之象，合作或情感互動務必先把界線與條件講明白，免得因小誤會折損好局。`;
      baseScores = { career: 83, wealth: 80, love: 78, energy: 78 };
      coreTip = `善用今日合局氣場推進關鍵協調，同時記得${trait.reminder}，凡事落實白紙黑字最妥當。`;
      extraYi = '商談合作、修補人脈、確認合約細節';
      extraJi = '口頭含糊承諾或因急躁傷和氣';
    } else {
      branchTag = `${heName}・貴人臨門`;
      relationHeadline = `${heName}・貴人相助`;
      branchDetail = `今日日支「${dBranch}」與生肖${zName}（${zBranch}）成正統「${heName}」吉象，外在配合度高、洽談容易投契，非常適合推動重要邀約、化解過往隔閡或爭取關鍵支持。`;
      baseScores = { career: 89, wealth: 87, love: 90, energy: 86 };
      coreTip = `今日難得逢六合順氣，憑藉您${trait.strength}的長處主動出擊，莫讓好時機白白滑過。`;
      extraYi = '重要洽談、拜訪貴人、推進感情共識';
      extraJi = '閉門獨行或過度推辭他人善意';
    }
  } else if (sanhe) {
    branchTag = `${sanhe.name.slice(0, 5)}・氣場共振`;
    relationHeadline = `三合貴局・順勢聚合`;
    branchDetail = `今日日支「${dBranch}」與您共成「${sanhe.name}」半合之力，氣脈流通舒暢、團隊與人脈呼應熱絡，適合整合資源、合作分工與展開中長期的良善計畫。`;
    baseScores = { career: 87, wealth: 85, love: 86, energy: 84 };
    coreTip = `三合之日利於眾志成城，主動連結信任的夥伴並肩前行，同時留意${trait.reminder}。`;
    extraYi = '團隊協作、拓展人脈、推動既定計畫';
    extraJi = '單打獨鬥或事事親力親為累壞自己';
  } else if (isChong) {
    isConflict = true;
    branchTag = `${zBranch}${dBranch}六沖・動中求穩`;
    relationHeadline = isXing ? '沖刑並見・靜守為安' : '日支相沖・緩步避鋒';
    branchDetail = `今日日支「${dBranch}」與您呈「${zBranch}${dBranch}相沖」${isXing ? '且兼帶相刑' : ''}，行程易見臨時更動、周遭情緒起伏較大；凡事不宜逆風硬闖，放慢半拍反而能避開無謂波折。`;
    baseScores = { career: 64, wealth: 62, love: 63, energy: 65 };
    coreTip = `相沖之日貴在「以靜制動」，重大簽約、遠行趕時間與情緒爭執一律緩辦，先顧好自身作息與心神安定。`;
    extraYi = '整理舊務、安靜休養、提早出門預留緩衝';
    extraJi = '衝動簽約、意氣爭辯、高風險財務決定';
  } else if (isHai && isXing) {
    isConflict = true;
    branchTag = `${zBranch}${dBranch}刑害・謹言慎行`;
    relationHeadline = '刑害交疊・守禮避嫌';
    branchDetail = `今日日支「${dBranch}」與您構成刑害交疊，容易在溝通細節、人情分寸或期待落差上生出委屈；多聽少急言、做事留紀錄，便能穩穩化解暗處摩擦。`;
    baseScores = { career: 68, wealth: 66, love: 64, energy: 68 };
    coreTip = `今日凡事講求清楚界線與平緩語氣，記得${trait.reminder}，不參與無益是非即為上策。`;
    extraYi = '低調務實、核對往來訊息、早睡養神';
    extraJi = '輕信傳言、幫人作保或情緒化表態';
  } else if (isHai) {
    isConflict = true;
    branchTag = `${zBranch}${dBranch}相害・防微杜漸`;
    relationHeadline = '地支相害・細察人心';
    branchDetail = `今日日支「${dBranch}」與您呈相害之勢，容易覺得好心沒被完全理解，或在瑣碎配合上略感不順；先釐清權責邊界、別把別人的情緒往心裡攬，便能自在度過。`;
    baseScores = { career: 70, wealth: 69, love: 66, energy: 70 };
    coreTip = `遇事多核實一手資訊、少憑臆測下結論，並適度提醒自己${trait.reminder}。`;
    extraYi = '核對細節、獨立完成本分、適度獨處沉澱';
    extraJi = '介入他人紛爭或因心軟過度讓步';
  } else if (isXing) {
    isConflict = true;
    branchTag = isSame ? `${zBranch}${dBranch}自刑・戒躁內省` : `${zBranch}${dBranch}相刑・守規有度`;
    relationHeadline = isSame ? '值日自刑・放寬心結' : '地支相刑・謹守分寸';
    branchDetail = isSame
      ? `今日逢「${zBranch}${dBranch}自刑」，外在並無太大阻礙，考驗多半來自自己對完美的執念或一時急躁；把標準放柔一分，事情反而會順暢許多。`
      : `今日日支「${dBranch}」與您呈相刑格局，互動中易有原則碰撞或臨時卡關，依循規範、語氣平和是最穩妥的應對之道。`;
    baseScores = { career: 70, wealth: 68, love: 67, energy: 69 };
    coreTip = `刑日重在「不與自己或他人較勁」，先處理最急要的一件事，其餘留待明日從容安排。`;
    extraYi = '放慢步調、修身養心、按章複核流程';
    extraJi = '鑽牛角尖、口舌相爭或急躁下決定';
  } else if (isPo) {
    isConflict = true;
    branchTag = `${zBranch}${dBranch}相破・補漏為先`;
    relationHeadline = '微見相破・留意細節';
    branchDetail = `今日日支「${dBranch}」與您略見相破，原訂計畫易出現小插曲或小額預期外開銷；提前預留緩衝並細心檢查隨身物品與帳目，即可大事化小。`;
    baseScores = { career: 72, wealth: 69, love: 71, energy: 72 };
    coreTip = `今日宜查漏補缺、整理收支與備忘清單，憑藉您${trait.strength}的優勢把小破口先補妥。`;
    extraYi = '檢修漏洞、清理待辦、預留時間餘裕';
    extraJi = '粗心大意或臨時變更原訂行程';
  } else if (isSame) {
    branchTag = `${zBranch}日值班・同氣自主`;
    relationHeadline = '值日比和・穩握主軸';
    branchDetail = `今日正是您的本位「${dBranch}日」，氣場與自身高度同頻，主見清晰且行動自在；適合專注推進自身最在意的核心事項，同時留心傾聽旁人建言。`;
    baseScores = { career: 81, wealth: 78, love: 78, energy: 83 };
    coreTip = `本位當日宜善用${trait.strength}，穩步立定節奏，同時記得${trait.reminder}。`;
    extraYi = '定調個人目標、專注核心交付、整理環境';
    extraJi = '過於主觀而忽略團隊回饋';
  } else if (elDiff === 4) {
    branchTag = `日支生助・溫潤護持`;
    relationHeadline = '地支相生・貴氣暗助';
    branchDetail = `今日日支「${dBranch}（${dEl}）」生旺您的「${zBranch}（${zEl}）」，底層氣場宛如潤物無聲的助力，思緒清明、容易得到外界資源或親友體貼照應。`;
    baseScores = { career: 84, wealth: 82, love: 83, energy: 86 };
    coreTip = `氣場受生護持之日，最適合靜心規劃、拜訪長輩師友或推進需要耐心打磨的作品與業務。`;
    extraYi = '進修規劃、主動聯絡貴人、養生調息';
    extraJi = '猶豫觀望而浪費大好平順氣場';
  } else if (elDiff === 1) {
    branchTag = `秀氣外發・才華外顯`;
    relationHeadline = '秀氣舒展・靈感豐沛';
    branchDetail = `今日您的「${zBranch}（${zEl}）」生出日支「${dBranch}（${dEl}）」，屬秀氣外發之象，表達力、創意與親和力十分活絡，極利於發表見解、文字創作與柔和溝通；惟輸出偏多須留意體力。`;
    baseScores = { career: 81, wealth: 80, love: 82, energy: 73 };
    coreTip = `盡情發揮您${trait.strength}的風采，同時為自己留足喝水與小憩的空檔，守住元氣最關鍵。`;
    extraYi = '公開分享、內容創作、美學整理與柔和社交';
    extraJi = '過度操勞透支或為討好他人答應過多';
  } else if (elDiff === 2) {
    branchTag = `我剋為財・務實收穫`;
    relationHeadline = '得財可控・篤行見功';
    branchDetail = `今日您的「${zBranch}（${zEl}）」能制化日支「${dBranch}（${dEl}）」，在傳統命理中主「可控、得財、務實見效」；只要肯花心思一步步推進，談事與理財皆容易收穫實質成果。`;
    baseScores = { career: 82, wealth: 86, love: 79, energy: 77 };
    coreTip = `今日主動權偏向您手裡，適合談定具體數字與執行步驟，並留意${trait.reminder}。`;
    extraYi = '洽談報價、整理收支帳目、落實工作清單';
    extraJi = '見好不知收或過度計較微小枝節';
  } else if (elDiff === 3) {
    isConflict = true;
    branchTag = `日支剋身・守規承壓`;
    relationHeadline = '外境考驗・以柔化壓';
    branchDetail = `今日日支「${dBranch}（${dEl}）」剋制您的「${zBranch}（${zEl}）」，外在規矩、時間節點或他人期待會帶來一定約束感；不必心急抗衡，按部就班守禮履約反而更能贏得敬重。`;
    baseScores = { career: 73, wealth: 71, love: 71, energy: 70 };
    coreTip = `承壓之日宜「化繁為簡」，先將最關鍵的規定事項妥善交差，別把無謂焦慮帶入夜晚。`;
    extraYi = '按章履約、複核重要資料、溫和低調處事';
    extraJi = '硬碰硬爭辯或在高壓下草率承諾';
  } else {
    branchTag = `五行比和・平穩舒泰`;
    relationHeadline = '五行比和・安穩順行';
    branchDetail = `今日日支「${dBranch}（${dEl}）」與您同行比和，氣場節奏平穩和緩、無大起大落，非常適合依既有節律推進日常工作、打理生活與維護穩定人際。`;
    baseScores = { career: 79, wealth: 78, love: 79, energy: 81 };
    coreTip = `平穩即是好日，善用您${trait.role}的特質把眼前基礎顧牢，細水長流自有福報。`;
    extraYi = '穩步推進日常、整理空間、維繫老友客戶';
    extraJi = '好大喜功或無端打亂既定作息';
  }

  // 2. 結合日干十神、月令旺衰與當日十二建除，精算四維分數（58～96）
  const jianName = almanac.jianChu?.name || '';
  const jianDelta = ['成', '開', '定', '滿'].includes(jianName) ? 2 : ['破', '危', '閉'].includes(jianName) ? -2 : 0;

  const careerScore = clamp(baseScores.career + tenGod.bonus.career + Math.round(season.bonus * 0.6) + jianDelta, 58, 96);
  const wealthScore = clamp(baseScores.wealth + tenGod.bonus.wealth + jianDelta, 58, 96);
  const loveScore = clamp(baseScores.love + tenGod.bonus.love, 58, 96);
  const energyScore = clamp(baseScores.energy + tenGod.bonus.energy + season.bonus, 58, 96);

  const overallScore = clamp(
    careerScore * 0.28 + wealthScore * 0.26 + loveScore * 0.22 + energyScore * 0.24,
    58,
    96
  );

  let level = '平穩';
  let stars = '★★★☆☆';
  if (overallScore >= 88) { level = '上吉'; stars = '★★★★★'; }
  else if (overallScore >= 81) { level = '中吉'; stars = '★★★★☆'; }
  else if (overallScore >= 74) { level = '平吉'; stars = '★★★★☆'; }
  else if (overallScore >= 67) { level = '平穩'; stars = '★★★☆☆'; }
  else { level = '宜守'; stars = '★★☆☆☆'; }

  // 3. 正統五行通關吉色推演（合參地支生剋與月令旺衰）
  let luckyEl = EL_CYCLE[(zElIdx + 4) % 5]; // 預設取生我之印星正色
  let colorReason = '';

  if (isConflict && elDiff === 3) {
    // 日支剋我 -> 取日支所生（通關五行，化剋為生）
    luckyEl = EL_CYCLE[(dElIdx + 1) % 5];
    colorReason = `今日日支${dEl}剋${zEl}，依正統五行通關取「${luckyEl}」為橋（${dEl}生${luckyEl}、${luckyEl}生${zEl}），溫和化解外在壓力`;
  } else if (isConflict && elDiff === 2) {
    // 我剋日支又帶刑沖 -> 取我所生通關
    luckyEl = EL_CYCLE[(zElIdx + 1) % 5];
    colorReason = `今日帶沖刑張力，取「${luckyEl}」氣居中通關疏導，柔化稜角並穩住合作與財氣`;
  } else if (isConflict && elDiff === 0) {
    // 同五行相沖刑（如辰戌沖、丑未沖） -> 取洩秀疏通
    luckyEl = EL_CYCLE[(zElIdx + 1) % 5];
    colorReason = `今日同氣相激，適量引入「${luckyEl}」正色疏通鬱滯，助益思緒轉為清明從容`;
  } else if (season.state === '死' || season.state === '囚') {
    luckyEl = EL_CYCLE[(zElIdx + 4) % 5];
    colorReason = `當下月令處「${season.state}」位，補益生扶主體之「${luckyEl}」正色，可溫潤護持自身元氣`;
  } else if (elDiff === 1) {
    luckyEl = EL_CYCLE[(zElIdx + 4) % 5];
    colorReason = `今日秀氣外發耗神較多，適量搭配「${luckyEl}」正色生扶底氣，展露才華同時守住精神`;
  } else {
    luckyEl = isLiuhe || sanhe ? zEl : EL_CYCLE[(zElIdx + 4) % 5];
    colorReason = isLiuhe || sanhe
      ? `今日合局順遂，搭配本位「${luckyEl}」正色更能放大自身氣場與貴人緣分`
      : `搭配「${luckyEl}」正色溫潤呼應今日「${dStem}${dBranch}」氣機，讓日常步調更為安定順暢`;
  }

  // 4. 貴人生肖＆留意生肖（從三合、六合篩選不受日支相沖者）
  const sanheGroup = SANHE_GROUPS.find(g => g.members.includes(zIdx));
  const nobleCandidates = [
    LIUHE_MAP[zIdx],
    ...(sanheGroup ? sanheGroup.members.filter(m => m !== zIdx) : []),
  ];
  const uniqueNobles = [...new Set(nobleCandidates)].filter(m => (m + 6) % 12 !== dBranchIdx);
  const nobleZodiacs = (uniqueNobles.length >= 2 ? uniqueNobles : [...new Set(nobleCandidates)])
    .slice(0, 2)
    .map(idx => `生肖${ZODIACS[idx]}`);

  const cautionIdx = (zIdx + 6) % 12;
  const cautionZodiac = `生肖${ZODIACS[cautionIdx]}`;

  // 5. 今日專屬吉時（從當日十二時辰中，挑出不沖該生肖且最契合的 2 個吉時）
  const hours = Array.isArray(almanac.twelveHours) ? almanac.twelveHours : [];
  const rankedHours = hours
    .filter(h => (h.branchIdx + 6) % 12 !== zIdx)
    .map(h => {
      let s = h.grade === '吉' ? 10 : h.grade === '中' ? 4 : -6;
      if (LIUHE_MAP[zIdx] === h.branchIdx) s += 6;
      if (getSanheInfo(zIdx, h.branchIdx)) s += 5;
      if (HAI_MAP[zIdx] === h.branchIdx) s -= 4;
      if (isXingPair(zIdx, h.branchIdx)) s -= 4;
      if (h.branchIdx >= 4 && h.branchIdx <= 10) s += 1.5; // 日間時段略優便於實用
      return { ...h, rankScore: s };
    })
    .sort((a, b) => b.rankScore - a.rankScore || a.branchIdx - b.branchIdx);

  const luckyHours = rankedHours
    .slice(0, 2)
    .sort((a, b) => a.branchIdx - b.branchIdx)
    .map(h => `${h.branch}時（${h.range}點）`);

  // 6. 綜合今日宜忌與溫潤定心箴言
  const dailyYi = `${extraYi}、${tenGod.yi.split('、')[0]}`;
  const dailyJi = `${extraJi}；${tenGod.ji}`;

  const dailyMaxim = overallScore >= 85
    ? '順風之日貴在謙和落實，把握良機把重要之事穩穩做成。'
    : overallScore >= 76
      ? '氣場平順有序，照著自己的節奏踏實前行，日日皆有收穫。'
      : overallScore >= 68
        ? '穩中帶變之日，凡事多核對一遍、多留三分餘裕便能從容無礙。'
        : '外境微有起伏，退半步安頓心神與生活作息，就是今日最好的護身之道。';

  return {
    zodiacName: zName,
    zodiacBranch: zBranch,
    zodiacEl: zEl,
    overallScore,
    level,
    stars,
    relationHeadline,
    branchTag,
    tenGodTag: tenGod.tag,
    seasonState: season.state,
    seasonNote: season.note,
    scores: [
      { key: 'career', label: '事業決策', value: careerScore },
      { key: 'wealth', label: '財運收支', value: wealthScore },
      { key: 'love', label: '人際感情', value: loveScore },
      { key: 'energy', label: '身心元氣', value: energyScore },
    ],
    summary: `${branchDetail}${tenGod.brief}`,
    tip: coreTip,
    dailyYi,
    dailyJi,
    nobleZodiacs,
    cautionZodiac,
    luckyHours,
    luckyDirs: almanac.dirs || { joy: '東南', wealth: '正東', fortune: '正北' },
    luckyEl,
    luckyColor: FIVE_COLORS[luckyEl],
    colorReason,
    dailyMaxim,
  };
}
