// 品心美學・動態萬年曆八字科學和數全維詳批文案引擎（純確定性・無外部依賴）
// 特色：
// 1. 切身數字長期評估以「本命原局所喜所缺」為唯一大方向，結論穩重一致、不揭露內部合盤公式。
// 2. 萬年曆流年、流月嚴格依干支五行生剋與動態扶抑即時演算，確保跨年度零漏洞、經得起歲月回溯。
// 3. 融合客觀科學結構統計數據與溫潤篤定的現代白話，讓使用者一眼看懂、萬事不求人。

import { getElRelation } from './zimoCalendarEngine';

function stableHash(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickBySeed(list, seed) {
  if (!Array.isArray(list) || list.length === 0) return '';
  return list[stableHash(seed) % list.length];
}

// =====================================================================
// 一、五行動態調頻實務指引（現代生活版：正色・方位・日常節律）
// =====================================================================
const EL_PRACTICAL_GUIDE = {
  木: {
    colorName: '青綠正色（木）',
    dir: '正東、東南',
    tails: '3、8',
    habit: '辦公桌或客廳放一盆常青小植栽，每天抽空散步伸展、多親近自然光與綠意，能幫您把卡住的思緒順開。',
    mindset: '這段時間的關鍵在於「穩步扎根」，不必急著一天看到結果，把專業與人脈一點一滴累積起來，後面自然越走越順。',
  },
  火: {
    colorName: '朱紅暖色（火）',
    dir: '正南',
    tails: '2、7',
    habit: '保持居家與工作環境明亮溫暖，白天多曬點溫和陽光、喝杯溫熱好茶，重要場合可點綴棗紅或暖橘配件提氣。',
    mindset: '這段時間的關鍵在於「主動表達」，把原本放在心裡的好想法大方說出來、做出來，貴人與好機會才會更快看見您。',
  },
  土: {
    colorName: '大地明黃（土）',
    dir: '東北、西南、中宮',
    tails: '5、0',
    habit: '把作息與三餐顧穩，居家與桌面多用溫潤米白、原木大地色系或陶瓷器皿，最能幫您定心聚氣、守住財流。',
    mindset: '這段時間的關鍵在於「固本守信」，先把既有的現金流、核心客戶與生活基本盤穩住，再談向外擴張，心裡最踏實。',
  },
  金: {
    colorName: '月白鎏金（金）',
    dir: '正西、西北',
    tails: '4、9',
    habit: '定期整理桌面、手機訊息與帳目，配件可適度選用銀白、香檳金或俐落金屬質感，讓判斷更果斷清明。',
    mindset: '這段時間的關鍵在於「立明界線」，把消耗時間卻沒有實質回報的瑣事果斷精簡，把精力留給真正重要的目標。',
  },
  水: {
    colorName: '玄青深藍（水）',
    dir: '正北',
    tails: '1、6',
    habit: '每天喝足溫水、替自己留十分鐘安靜獨處，聽點輕柔古琴或流水聲，搭配深藍或墨黑系隨身小物沉澱浮躁。',
    mindset: '這段時間的關鍵在於「以柔克剛」，面對外界催促先沉住氣看清全貌，不急著硬碰硬，靈活借勢往往事半功倍。',
  },
};

// =====================================================================
// 二、切身數字類別寫實場景說明
// =====================================================================
const NUMBER_TYPE_SCENE = {
  phone: {
    field: '日常聯絡、業務洽談與人脈往來',
    goodEffect: '在平時的通話、訊息報價、客戶互動與人脈串聯上，能穩定替您累積信任感，讓好互動更容易轉化成實際成交。',
    warnEffect: '在每天高頻使用下，容易無形中放大溝通落差、無效忙碌或情緒疲憊，談重要條件時更要白紙黑字確認清楚。',
    selfTestTip: '如果您正打算換門號或辦工作專線，可以直接把候選號碼輸入本系統比對，優先鎖定 82 分以上的組合。',
  },
  door: {
    field: '居家休養、家庭氛圍與店鋪來客營運',
    goodEffect: '能為居住或營業空間帶來安穩的聚氣支撐，在家睡得更安穩、存得住錢，店面也更容易留住熟客與好口碑。',
    warnEffect: '代表空間氣場與您的本命結構略有拉扯，居家容易覺得瑣事偏多或睡眠偏淺，店面則要多留意固定開銷控管。',
    selfTestTip: '門牌屬固定空間磁場，先照下方的「五行通關正色與方位」在玄關或客廳微調即可；若未來搬家或展店，可直接先用本系統試算。',
  },
  plate: {
    field: '日常通勤、拜訪客戶與外出拓展',
    goodEffect: '代表外出奔走相對順心，拜訪客戶或跨區跑業務時更容易遇見好契機，把奔波轉成實質收穫。',
    warnEffect: '提醒開車騎車務必預留充裕時間、切忌趕路搶快，外出談事也建議出發前再確認一次時間與細節。',
    selfTestTip: '車內可放一點下方建議的五行正色小物或香氛調和；日後換車選牌時，直接把候選四碼輸入系統就能挑出高分好牌。',
  },
  account: {
    field: '收款結算、存款留存與公司帳務往來',
    goodEffect: '有助於資金流向清楚、利潤留得住，能幫您把辛苦賺進來的錢穩穩存下來，減少莫名的計畫外破費。',
    warnEffect: '提醒這個帳戶或編碼較容易「左手進、右手出」，建議把儲蓄與日常花費分開，大筆轉帳前多核對一次。',
    selfTestTip: '可以把手邊幾個常用帳戶的尾碼輸入系統比對，挑分數最高的那一個當成主力儲蓄專戶。',
  },
  custom: {
    field: '長期陪伴您運作的專屬編號、契約或工作代號',
    goodEffect: '這組切身數字與您的本命結構配合得不錯，能讓相關事務推進得更順手、少走彎路。',
    warnEffect: '這組數字與您的本命氣場略有磨合，處理相關事務放慢半拍、加強細節覆核，並用通關正色柔化即可。',
    selfTestTip: '您隨時可以在本系統切換比對其他切身數字，優先讓高分組合承載最重要的事務。',
  },
};

// =====================================================================
// 三、流月十神引動 × 四維現代白話專業語庫（抉擇・事業・財運・感情）
// =====================================================================
const TENGOD_MONTHLY_NARRATIVE = {
  正印: {
    theme: '貴人護持・穩健打底',
    choice: '這個月思緒特別清楚沉穩，很適合請教資深前輩、簽署正規長約或為接下來半年做規劃。做決定時以「長遠安心」為優先，看見明確好機會就穩穩接住，不必過度猶豫。',
    career: '職場上容易獲得主管、師長或既有制度的照應，非常適合進修補強專業、整理服務流程或累積個人口碑；按部就班把品質做好，最能贏得長久信任。',
    wealth: '正財穩定踏實，多半來自本業專業或過往累積的良性回饋。理財以保本穩健為主，不碰陌生高風險標的，就能安穩累積結餘。',
    lovePaired: '相處氣氛溫厚包容，很適合一起散步吃頓好飯、聊聊未來生活規劃；記得把心裡的感謝說出口，感情會更暖。',
    loveSingle: '容易透過長輩介紹、學習場合或熟人圈認識氣質端方、真誠踏實的新對象，慢慢相處最容易修成正果。',
  },
  偏印: {
    theme: '洞察敏銳・獨立謀劃',
    choice: '這個月直覺非常準，能一眼看出別人沒注意到的細節與隱藏風險，很適合靜下心復盤、調整方向；做決定時提醒自己「看清即可，別反覆猜疑內耗」。',
    career: '極利於深度專業、企劃顧問、文字創作、美學設計或需要獨立攻堅的任務；跟夥伴協作時，記得把您的想法多解釋兩句，大家會更懂您的用心。',
    wealth: '財源偏向專業顧問費、冷門利基或獨特創意變現。面對花俏的投資話術保持冷靜，守緊現金、不隨意替人墊款就是最聰明的做法。',
    lovePaired: '內心細膩敏感，容易因為小細節自己琢磨而話變少；有在意的地方直接溫柔說開，比悶在心裡猜測更能保護感情。',
    loveSingle: '您更看重精神契合與懂您的人，不必勉強參加無趣應酬，專注在自己熱愛的領域裡反而最容易吸引同頻對象。',
  },
  正官: {
    theme: '秩序明朗・履約成事',
    choice: '這個月講求規矩、信用與具體成果，凡事照正道走、把答應的事做到位，就是最穩的致勝之道；任何走捷徑或模糊不清的邀約，直接婉拒最省心。',
    career: '事業能見度與責任感同步提升，非常適合承接核心專案、爭取考核升遷或對接正規大客戶；準時且高品質交付，會直接拉高您的專業身價。',
    wealth: '財運與信用、專業地位緊密相連，屬於「越穩越進」的正財月；適合整理帳目稅務、規劃長期儲蓄。',
    lovePaired: '彼此對家庭責任與未來目標較有共識，適合認真討論現實安排；下班後記得把嚴謹放下，多給彼此一點輕鬆溫柔。',
    loveSingle: '容易遇見言行端正、有責任感且生活自律的對象，展現您真誠可靠的一面最能打動對方。',
  },
  七殺: {
    theme: '破局攻堅・化壓為進',
    choice: '這個月外在節奏較緊、變數或競爭感偏強，考驗的是沉著定力與取捨魄力。大事務必先想好底線與備案，千萬別在情緒被激怒時倉促答應。',
    career: '工作雖有壓力，卻也是展現真本事、突破舊瓶頸的好時機；把精力集中在最重要的一兩件硬仗上，同時保留書面溝通紀錄保護自己。',
    wealth: '財務波動感較明顯，可能有臨時開銷或修繕支出；本月嚴禁高槓桿投機與口頭借貸，把現金守在安全水位就已經贏了一半。',
    lovePaired: '兩個人都容易受工作壓力影響而語氣偏急，遇到意見不合先暫停十分鐘深呼吸，別說傷人的氣話，一起扛過壓力感情反而更深。',
    loveSingle: '身邊容易出現個性鮮明、互動很快的緣分，前期務必放慢腳步多觀察對方品格與情緒穩定度，寧缺勿濫。',
  },
  正財: {
    theme: '務實進帳・落袋為安',
    choice: '這個月頭腦務實清楚，很看重實際效益，非常適合談定價格、盤點資源，把之前想好的計畫真正落實成看得見的成果。',
    career: '工作講求實效與交付品質，業務推廣、老客戶續約與本業營運都容易看到踏實進展；合作前把權責與分潤寫清楚，後面會非常順。',
    wealth: '標準的務實聚財月，本業收入與應收款項流通順暢；建議一進帳就先把固定比例存起來，別因為手頭寬裕就鬆懈花費紀律。',
    lovePaired: '感情踏實溫暖，適合一起打理生活、規劃共同儲蓄或安排一趟質感小旅行，在平實日常裡最能感受彼此的可靠。',
    loveSingle: '感情態度務實真誠，容易在工作往來或日常生活圈中遇見三觀合拍、願意認真經營未來的對象。',
  },
  偏財: {
    theme: '人脈活絡・多元開源',
    choice: '這個月外部機會與商業資訊很活絡，適合跨界交流、試水溫與拓展新客群；面對看起來很誘人的新提案，先設好預算上限再投入最安全。',
    career: '極利於業務拜訪、品牌曝光、跨界合作與開發多元收入，大方展現專業與誠意，很容易收穫意外的轉介紹與好資源。',
    wealth: '進財管道比平時多元，獎金、副業或合作案都有亮點，但「進得快、花得也容易順手」，記得替人情交際與彈性開銷設上限。',
    lovePaired: '社交與聚會邀約變多，在熱鬧往來之餘仍記得把伴侶放在心上、主動分享行程與趣事，最能給對方滿滿安全感。',
    loveSingle: '人緣與桃花明顯升溫，活動與跨界場合都容易認識開朗大方的新朋友，大方互動的同時細心觀察對方的真誠度。',
  },
  食神: {
    theme: '才華舒展・口碑生財',
    choice: '這個月心情與思維相對從容開朗，非常適合做品牌美學升級、發表作品、緩和舊有僵局，也適合替自己安排一段有質感的休養節奏。',
    career: '表達力、審美品味與說服力都在高點，很適合教學分享、內容創作、維護客戶關係與打磨代表作；溫和而堅定的溝通最受青睞。',
    wealth: '屬於「靠好口碑與專業自然把錢吸引過來」的月份，客戶滿意度與回購意願提升；飲食與生活享受開銷略增，量入為出就能安心享受。',
    lovePaired: '相處氣氛輕鬆愉悅，一起喝茶吃飯、看展或散步談心，能自然化解過往疲憊，讓兩人默契更進一步。',
    loveSingle: '您自然散發的溫潤氣質與好品味就是最大魅力，不必刻意迎合，自在參與藝文、品茶或興趣交流就容易遇見良緣。',
  },
  傷官: {
    theme: '銳意革新・才華破框',
    choice: '這個月靈感滿滿，特別容易看出舊做法的毛病，很適合打破僵局、推陳出新；重要表態前先緩三秒、把語氣放軟一點，就能避開無謂摩擦。',
    career: '創意表現、差異化定位與解決難題的能力非常亮眼，適合獨立提案、作品改版與建立個人特色；跟長輩或資深夥伴溝通時多給對方台階，改革更好推動。',
    wealth: '有機會靠專業突破與特色服務拉高客單價，但要留意別因一時追求完美而超額投入成本，算清楚淨利再加碼最穩。',
    lovePaired: '看問題敏銳直率，記得別把挑剔或急躁的口氣帶進親密對話；先肯定對方的好、再溫和提建議，感情立刻回溫。',
    loveSingle: '個人風采與獨立魅力很吸睛，容易吸引欣賞您才華的對象；相處時多給彼此一點柔軟空間，別太快因小細節下定論。',
  },
  比肩: {
    theme: '立場穩固・並肩同行',
    choice: '這個月主見清晰、內心篤定，很適合專心把自己的核心目標一步步落實；同時也多聽聽旁人的實務意見，能讓判斷更全面。',
    career: '夥伴與團隊容易理解您的步調，適合明確分工、平行合作與建立長期戰友關係；利益分配保持公開透明，合作才能走得長久。',
    wealth: '財氣呈現「靠自身實力穩穩賺取」的狀態，同業雖有競爭但各自有客群；專心做好本業、與熟人保持清楚的金錢界線即可。',
    lovePaired: '兩人像並肩前行的好夥伴，重視平等尊重與各自空間；意見不同時各退半步、不比誰更固執，關係就安穩長久。',
    loveSingle: '容易在同業交流、運動社團或共同目標的圈子裡遇見志同道合的朋友，從聊得來的知己慢慢升溫最自然。',
  },
  劫財: {
    theme: '競合考驗・守界防漏',
    choice: '這個月人情往來熱絡，但暗藏資源被分散的風險；凡涉及合夥入股、讓價或他人請託，先看清自己的底線，別因為顧面子而勉強答應。',
    career: '外部連結頻繁，有利於借力打開場面與聯合造勢，但專案主導權、成果歸屬與分潤條款務必事前白紙黑字寫清楚。',
    wealth: '本月財運首重「守緊防線」，容易出現人情請客、臨時分攤或他人邀約投資等漏財口；堅守不借貸、不碰不熟專案，就能穩妥過關。',
    lovePaired: '留意親友閒言、生活瑣事或金錢觀差異對心情的干擾，遇事兩人站在同一陣線先溝通彼此感受，別讓外人影響信任。',
    loveSingle: '社交場合熱鬧但品質參差，認識新對象時別急著投入全部時間與金錢，多給幾個月觀察對方的言行一致度。',
  },
};

// =====================================================================
// 輔助：動態生成「干支五行生剋對本命日主與當下扶抑」的無漏洞說明
// =====================================================================
function describeBranchEffect(dmEl, branchChar, branchEl, fuyi) {
  const rel = getElRelation(dmEl, branchEl);
  const hitPrimary = branchEl === fuyi.primaryNeedEl;
  const hitSecondary = branchEl === fuyi.secondaryNeedEl;
  const hitCaution = branchEl === fuyi.cautionEl;

  let toneText = '整體呈現平和過渡的節奏';
  if (hitPrimary) {
    toneText = `正好補進當下最核心的「${fuyi.primaryNeedEl}」行助力，屬於順風加分的月份`;
  } else if (hitSecondary) {
    toneText = `呼應當下所需的「${fuyi.secondaryNeedEl}」行調和氣場，有助於把事情推得更順`;
  } else if (hitCaution) {
    toneText = `落在當下偏重的「${fuyi.cautionEl}」行上，提醒您凡事多留三分緩衝、切忌硬撐`;
  }

  return `地支「${branchChar}（${branchEl}）」為本月大環境底氣，對您的本命「${dmEl}」屬【${rel.label}（${rel.role}）】，${toneText}。`;
}

// =====================================================================
// 四、產出完整三維詳批報告（供前端展示與圖卡繪製）
// =====================================================================
export function buildPerpetualFullReport(systemData, selectedMonthIdx = null) {
  if (!systemData) return null;
  const { bazi, natalFuyi, numberAnalysis, lifetimeDayun, yearAnalysis } = systemData;
  const { year, yearObj, activeDayun, yearFuyi, yearSynergy, avgScore, bestMonths, cautionMonths, months } = yearAnalysis;
  const baseNatal = natalFuyi || yearFuyi;

  const safeMonthIdx =
    selectedMonthIdx !== null && months[selectedMonthIdx]
      ? selectedMonthIdx
      : Math.min(11, Math.max(0, new Date().getMonth()));
  const activeMonth = months[safeMonthIdx] || months[0];

  const seed = `${systemData.caseId}|${year}|${activeMonth.monthNum}`;
  const typeScene = NUMBER_TYPE_SCENE[numberAnalysis.numberType] || NUMBER_TYPE_SCENE.custom;
  const stats = numberAnalysis.scientificStats;
  const natalGuide = EL_PRACTICAL_GUIDE[yearSynergy.bridgeEl] || EL_PRACTICAL_GUIDE['土'];
  const monthGuide = EL_PRACTICAL_GUIDE[activeMonth.fuyi.primaryNeedEl] || EL_PRACTICAL_GUIDE['土'];

  // 1. 頂部核心方向定調
  const combinedScore = Math.round(avgScore * 0.6 + yearSynergy.score * 0.4);
  let masterDirection = '穩健蓄勢・步步為營';
  if (combinedScore >= 85) masterDirection = '三維共振・順勢成局';
  else if (combinedScore >= 78) masterDirection = '氣場明朗・穩進可成';
  else if (combinedScore >= 71) masterDirection = '動靜兼修・守正避險';
  else masterDirection = '固本調頻・以靜制動';

  const executiveSummary = `結合您的本命「${bazi.dayMaster}${bazi.dayMasterEl}」先天所喜所缺、公開萬年曆 ${year} 歲次「${yearObj.pillar}（${activeDayun.pillar}大運）」之五行生剋，以及您的【${numberAnalysis.typeMeta.label}：${numberAnalysis.cleanDigits}】科學結構統計：這組號碼長期本命契合度為「${yearSynergy.score} 分（${yearSynergy.grade}）」，判語為【${yearSynergy.replaceVerdict.badge}】；${year} 全年度萬年曆綜合運勢均分「${avgScore} 分」。`;

  // 2. 本命原局 ＋ 當年度動態扶抑深度說明（流年干支與本命生剋一清二楚）
  const yearStemRel = getElRelation(bazi.dayMasterEl, yearObj.stemEl);
  const yearBranchRel = getElRelation(bazi.dayMasterEl, yearObj.branchEl);

  const baziDynamicOverview = {
    headline: `${year} 年（${yearObj.pillar}）動態扶抑定調：${yearFuyi.fuyiMode}`,
    natalSummary: `您的本命日主屬「${bazi.dayMaster}${bazi.dayMasterEl}」，出生月令氣候呈「${bazi.seasonClimate}」，原局自身底氣佔 ${bazi.samePartyPct}%（${bazi.strengthRef}），先天最核心的平衡方向在【${baseNatal.primaryNeedEl}】行。`,
    yearShengKe: `依公開萬年曆，${year} 年天干「${yearObj.stem}（${yearObj.stemEl}）」對日主形成【${yearStemRel.label}（${yearObj.tenGod}）】，地支「${yearObj.branch}（${yearObj.branchEl}）」形成【${yearBranchRel.label}（${yearBranchRel.role}）】，與【${activeDayun.pillar}大運】交會後，動態底氣調整為 ${yearFuyi.samePartyPct}%。`,
    dynamicExplain: yearFuyi.fuyiReason,
    actionKey: `今年最省力的順運抓手：優先借重【${yearFuyi.primaryNeedEl}】行（輔以【${yearFuyi.secondaryNeedEl}】行）帶動氣場流通，同時避開【${yearFuyi.cautionEl}】行過重帶來的急躁或消耗。`,
  };

  // 3. 切身數字科學結構統計 × 洛書九宮權威解讀（不揭露合八字公式，只給客觀統計與篤定結論）
  const mainP = numberAnalysis.mainPalaceMeta;
  const frontP = numberAnalysis.frontPalaceMeta;
  const backP = numberAnalysis.backPalaceMeta;

  const oddEvenNote = numberAnalysis.oddCount > numberAnalysis.evenCount
    ? `陽奇佔 ${stats.oddPct}%、陰偶佔 ${stats.evenPct}%（陰陽均衡度 ${stats.yinYangBalance}%），磁場偏主動果斷，推進事情有效率，提醒自己語氣放柔三分更得人和。`
    : numberAnalysis.evenCount > numberAnalysis.oddCount
      ? `陰偶佔 ${stats.evenPct}%、陽奇佔 ${stats.oddPct}%（陰陽均衡度 ${stats.yinYangBalance}%），磁場偏細膩穩健，長於守成維護，看見明確良機時可以更果斷出手。`
      : `陽奇與陰偶各佔 50%（陰陽均衡度 100%），剛柔相濟、動靜合宜，是相當耐用的結構分布。`;

  const numberStructureReport = {
    headline: `總和 ${numberAnalysis.totalSum} → 洛書主定位【${numberAnalysis.digitalRoot}・${mainP.gua}宮（${mainP.dir}）】`,
    synergyVerdict: `${yearSynergy.relationTag}（本命長期評分 ${yearSynergy.score} 分）：${yearSynergy.relationHeadline}。`,
    replaceVerdict: yearSynergy.replaceVerdict,
    helpAreas: yearSynergy.helpAreas,
    watchOutPoint: yearSynergy.watchOutPoint,
    scientificStats: stats,
    palaceBody: `從客觀數列統計來看，這組【${numberAnalysis.typeMeta.label}】共 ${stats.sampleLength} 碼，總和 ${stats.totalSum}、算術平均數 ${stats.meanVal}、離散標準差 ${stats.stdDev}，數列穩定係數達 ${stats.stabilityIndex} 分；五行覆蓋率 ${stats.elCoveragePct}%（涵蓋 ${stats.coveredElCount}/5 行），洛書九宮覆蓋率 ${stats.palaceCoveragePct}%（涵蓋 ${stats.activePalaceCount}/9 宮）。主落位定於【${mainP.num}・${mainP.gua}宮（${mainP.dir}）】，主司「${mainP.domain}」；前段結構落於「${frontP.num}${frontP.gua}」主起勢印象，後段結構落於「${backP.num}${backP.gua}」主最終收尾與成果留存。`,
    sceneImpact: `落在「${typeScene.field}」的日常場景裡，${yearSynergy.score >= 76 ? typeScene.goodEffect : typeScene.warnEffect} ${oddEvenNote}`,
    missingNote: numberAnalysis.missingPalaces.length > 0
      ? `原碼在洛書九宮中未出現的宮位為「${numberAnalysis.missingPalaces.slice(0, 5).join('、')}${numberAnalysis.missingPalaces.length > 5 ? ' 等' : ''}」，此屬正常樣本分布，日常只須依下方建議維持本命核心「${baseNatal.primaryNeedEl}」行的平衡即可。`
      : '原碼涵蓋洛書全部九宮（覆蓋率 100%），氣脈周全流通、沒有單一缺口。',
  };

  // 4. 科學和數合五行通關解法（長期本命定調＋落地可執行）
  const scientificSolution = {
    bridgeEl: yearSynergy.bridgeEl,
    logic: yearSynergy.solutionLogic,
    steps: [
      `【日常正色調頻】在服飾、手機殼、桌面小物或皮夾適量搭配「${natalGuide.colorName}」，用最自然的方式長期溫和補氣。`,
      `【空間與方位借力】重要洽談、辦公座位或日常納氣方位，優先選擇「${natalGuide.dir}」方，放大順風助力。`,
      `【生活輔助尾數】日常設定提醒時間、分批儲蓄金額或挑選臨時編號時，可適量運用河圖「${natalGuide.tails}」尾數強化【${yearSynergy.bridgeEl}】行平衡。`,
      `【身心日常節律】${natalGuide.habit}`,
    ],
    mindset: natalGuide.mindset,
    selfTestTip: typeScene.selfTestTip,
    needManualUpgrade: yearSynergy.needManualUpgrade,
    upgradeNote: yearSynergy.replaceVerdict.desc,
  };

  // 5. 一生八步大運節奏總評
  const sortedDecades = [...lifetimeDayun].sort((a, b) => b.score - a.score);
  const peakDecades = sortedDecades.slice(0, 2);
  const steadyDecade = sortedDecades[sortedDecades.length - 1];
  const currentDecade = lifetimeDayun.find((d) => d.isCurrent) || lifetimeDayun[0];

  const lifetimeDayunOverview = {
    summary: `綜觀您一生八步大運的五行生剋與動態扶抑，人生最舒展、最適合放大格局與累積資產的黃金十年落於【${peakDecades.map((d) => `${d.pillar}運（${d.age}・${d.yearsRange}）`).join('】與【')}】；相對偏向修整與練內功的階段在【${steadyDecade.pillar}運（${steadyDecade.age}・${steadyDecade.yearsRange}）】，貴在提前固本、降槓桿，穩紮穩打就能安然跨越。`,
    currentFocus: currentDecade
      ? `您目前正走在【${currentDecade.pillar}大運（${currentDecade.age}・${currentDecade.yearsRange}）】，這十年的核心策略是「${currentDecade.fuyiMode}」，最宜以【${currentDecade.primaryNeedEl}】行貫穿事業與生活主軸。`
      : '',
  };

  // 6. 年度萬年曆總覽（強調公開天文曆法可回溯查證）
  const yearBranchHits = (yearAnalysis.yearInteractions?.branchItems || [])
    .filter((it) => it.text.includes('流年'))
    .slice(0, 4);

  const isPastYear = year < systemData.currentYear;
  const isFutureYear = year > systemData.currentYear;

  const yearOverview = {
    title: `${year} 歲次「${yearObj.pillar}（肖${yearObj.zodiac}）」公開萬年曆年度定位`,
    modeHint: isPastYear
      ? `【歷史回溯驗證】您正回顧 ${year} 年（${yearObj.pillar}），可以對照當年的真實經歷，親自檢驗萬年曆五行生剋與起伏的吻合度。`
      : isFutureYear
        ? `【未來趨勢超前部署】您正前瞻 ${year} 年（${yearObj.pillar}），可以提前把大事排在旺運月、在留意月先做好風險預留。`
        : `【當年度即時推演】您正檢視 ${year} 當年（${yearObj.pillar}），點選上方萬年曆任一月份，就能立即展開該月四維詳解。`,
    summary: `${year} 年流年天干透出【${yearObj.tenGod}（${yearObj.stemEl}）】、地支【${yearObj.branch}（${yearObj.branchEl}）】承接【${activeDayun.pillar}大運】。全年十二流月平均指數為 ${avgScore} 分，氣場最旺的三個黃金月份是【${bestMonths.map((m) => `${m.monthLabel}${m.pillar}（${m.overallScore}分）`).join('、')}】，最適合安排簽約、擴展、求財與重要決定；節奏偏緊須守成的月份是【${cautionMonths.map((m) => `${m.monthLabel}${m.pillar}（${m.overallScore}分）`).join('、')}】，凡事放慢半拍、避開衝動決策最穩妥。`,
    interactionsNote: yearBranchHits.length > 0
      ? `本年度流年與原局大運產生的重點地支牽動：${yearBranchHits.map((x) => `${x.tag}（${x.text}）`).join('；')}。`
      : '本年度流年與原局地支沒有劇烈沖激，屬於可以按部就班、穩穩推進計畫的平穩年份。',
  };

  // 7. 選定流月：萬年曆無漏洞動態四維深度拆解（天干十神 × 地支生剋 × 當月扶抑 × 夫妻宮合沖）
  const mTG = TENGOD_MONTHLY_NARRATIVE[activeMonth.tenGod] || TENGOD_MONTHLY_NARRATIVE['正印'];
  const mFuyi = activeMonth.fuyi;
  const mStemRel = getElRelation(bazi.dayMasterEl, activeMonth.stemEl);
  const mBranchEffect = describeBranchEffect(bazi.dayMasterEl, activeMonth.branch, activeMonth.branchEl, mFuyi);

  const spouseNote = activeMonth.isSpouseHe
    ? `加上本月地支「${activeMonth.branch}」與您的本命夫妻宮形成【地支六合】，情感溫度與人和默契明顯加分，很適合化解誤會或推進關係共識。`
    : activeMonth.isSpouseChong
      ? `惟本月地支「${activeMonth.branch}」與您的本命夫妻宮呈【地支相沖】，情緒張力比平時明顯，多留三分傾聽與包容、切忌一時衝動說重話。`
      : `本月地支「${activeMonth.branch}」與本命夫妻宮平和無沖，重在維持日常細水長流的真誠互動。`;

  const monthlyFourDomains = {
    monthTitle: `${year} 年 ${activeMonth.monthLabel}（${activeMonth.pillar}・約國曆 ${activeMonth.solarHint}）`,
    monthTheme: `${mTG.theme} ｜ ${activeMonth.posture}`,
    overallScore: activeMonth.overallScore,
    badge: activeMonth.badge,
    fuyiSummary: `依公開萬年曆，本月干支為「${activeMonth.pillar}（天干${activeMonth.stemEl}・${activeMonth.tenGod}／地支${activeMonth.branchEl}）」。天干對本命呈【${mStemRel.label}】，${mBranchEffect} 當月動態扶抑判定為【${mFuyi.fuyiMode}】（底氣 ${mFuyi.samePartyPct}%／外在 ${mFuyi.otherPartyPct}%），最喜「${mFuyi.primaryNeedEl}」行調和、忌「${mFuyi.cautionEl}」行過重。`,
    domains: [
      {
        key: 'choice',
        title: '一、抉擇進退',
        score: activeMonth.choiceScore,
        tag: activeMonth.posture,
        body: `${mTG.choice} 從本月「${activeMonth.pillar}」的五行生剋來看，${mBranchEffect} 面對重要選擇時，請優先挑能讓您「${mFuyi.fuyiCode === 'support' ? '先穩住自身底氣、借力貴人' : mFuyi.fuyiCode === 'restrain' ? '把成果展現出來、順利變現' : '保持平衡、不走極端'}」的方案。`,
      },
      {
        key: 'career',
        title: '二、事業格局',
        score: activeMonth.careerScore,
        tag: activeMonth.careerScore >= 82 ? '利於開展' : activeMonth.careerScore >= 73 ? '穩健深耕' : '守規避鋒',
        body: `${mTG.career} 本月工作上最宜借重「${monthGuide.dir}」方位資源與【${mFuyi.primaryNeedEl}】行特質；${activeMonth.careerScore >= 80 ? '把握中上旬主動對齊關鍵主管或客戶，最容易看到實質突破。' : '核心任務先確保零失誤與書面留痕，不必勉強接下權責不清的額外工作。'}`,
      },
      {
        key: 'wealth',
        title: '三、財運收支',
        score: activeMonth.wealthScore,
        tag: activeMonth.wealthScore >= 82 ? '聚財順暢' : activeMonth.wealthScore >= 73 ? '平穩控管' : '嚴防漏財',
        body: `${mTG.wealth} 結合本月「${activeMonth.pillar}」五行流轉與您長期使用的【${numberAnalysis.typeMeta.label}】，${activeMonth.wealthScore >= 78 ? '本月適合推進報價、回收應收款與檢視穩健理財，並把盈餘留三成以上作長期儲備。' : '本月財務以「守成與核帳」為最高原則，暫緩高風險加碼與人情借貸，把錢留在自己身邊最安心。'}`,
      },
      {
        key: 'love',
        title: '四、愛情感情',
        score: activeMonth.loveScore,
        tag: activeMonth.isSpouseHe ? '六合升溫' : activeMonth.isSpouseChong ? '防沖柔化' : '平和經營',
        body: `【有伴侶者】${mTG.lovePaired}\n【單身者】${mTG.loveSingle}\n【夫妻宮動態】${spouseNote}`,
      },
    ],
    monthActionChecklist: [
      `本月主調：${activeMonth.posture}（綜合指數 ${activeMonth.overallScore} 分・重點落在「${activeMonth.monthFocusTag}」）。`,
      `當月扶抑抓手：本月最喜【${mFuyi.primaryNeedEl}】行，日常善用「${monthGuide.colorName}」與「${monthGuide.dir}」方吉位。`,
      `長期號碼調頻：本組【${numberAnalysis.typeMeta.label}】屬「${yearSynergy.replaceVerdict.badge}」（本命評分 ${yearSynergy.score} 分），本月處理要事時${yearSynergy.score >= 80 ? '放心推進既定目標即可。' : `多留一道確認緩衝，並以「${natalGuide.colorName}」與河圖尾數「${natalGuide.tails}」柔化張力。`}`,
      `身心留白建議：${monthGuide.habit}`,
    ],
  };

  // 8. 分享圖卡精華短句與溫潤定心結語
  const shareTakeaway = `合數 ${numberAnalysis.totalSum} 歸一【${mainP.num}${mainP.gua}】，${yearSynergy.replaceVerdict.badge}（本命 ${yearSynergy.score} 分）；${year} 年喜【${yearFuyi.primaryNeedEl}】調和，把握${bestMonths.slice(0, 2).map((m) => m.monthLabel).join('、')}順勢成局。`;

  const warmClosing = pickBySeed([
    '本命八字看的是天生體質，公開萬年曆看的是四季流轉，而切身數字則是您日日攜帶的長期調頻器；以本命所喜所缺定大方向、以萬年曆看準進退時機，便能真正做到萬事不求人、人生不迷路。',
    '真正的數理智慧從不製造焦慮，而是讓您在每一年、每一個月走進不同節氣之前，先看清腳下的路與手中的籌碼；願這份動態萬年曆全維詳盤，陪您走得篤定、溫潤而長遠。',
    '歲月流轉本有高低起伏，懂得依循本命所喜平衡日常磁場、再配合萬年曆節氣順勢而為，進則有據、守則有度，日日皆是安穩向前的好光景。',
  ], seed);

  return {
    masterDirection,
    combinedScore,
    executiveSummary,
    baziDynamicOverview,
    numberStructureReport,
    scientificSolution,
    lifetimeDayunOverview,
    yearOverview,
    activeMonth,
    monthlyFourDomains,
    shareTakeaway,
    warmClosing,
  };
}

// =====================================================================
// 五、一鍵匯出純文字完整全維詳批底稿
// =====================================================================
export function formatPerpetualTextReport(systemData, report) {
  if (!systemData || !report) return '';
  const { bazi, numberAnalysis, lifetimeDayun, yearAnalysis } = systemData;
  const rv = report.numberStructureReport.replaceVerdict;

  const lines = [
    '【品心美學・動態萬年曆八字科學和數合五行全維詳盤】',
    `陽曆（國曆）：${bazi.solarBirthFull}｜陰曆（農曆）：${bazi.lunarBirthFull}（屬${bazi.zodiac}）`,
    `本命四柱：${bazi.pillars.map((p) => `${p.stem}${p.branch}`).join('  ')}｜日主：${bazi.dayMaster}${bazi.dayMasterEl}`,
    `切身數字：【${numberAnalysis.typeMeta.label}】${numberAnalysis.cleanDigits}（總和 ${numberAnalysis.totalSum} → 洛書 ${numberAnalysis.digitalRoot}${numberAnalysis.mainPalaceMeta.gua}宮）`,
    `檢視年度：${yearAnalysis.year} 年（${yearAnalysis.yearObj.pillar}）｜所屬大運：${yearAnalysis.activeDayun.pillar}（${yearAnalysis.activeDayun.age}）`,
    `三維總定調：${report.masterDirection}（年度均分 ${yearAnalysis.avgScore} 分｜本命契合度 ${yearAnalysis.yearSynergy.score} 分）`,
    `是否需要更換：${rv.badge} — ${rv.title}`,
    '====================================',
    '【一、切身數字具體助力與更換評估（本命長期大方向）】',
    rv.desc,
    ...report.numberStructureReport.helpAreas.map((h) => `・${h.title}：${h.desc}`),
    `・特別留意：${report.numberStructureReport.watchOutPoint}`,
    '',
    '【二、公開萬年曆 × 當下八字動態五行扶抑】',
    report.baziDynamicOverview.headline,
    report.baziDynamicOverview.natalSummary,
    report.baziDynamicOverview.yearShengKe,
    report.baziDynamicOverview.dynamicExplain,
    report.baziDynamicOverview.actionKey,
    '',
    '【三、切身數字科學結構統計與洛書九宮定位】',
    ...numberAnalysis.formulaAudit.map((l) => `・${l}`),
    report.numberStructureReport.palaceBody,
    report.numberStructureReport.sceneImpact,
    '',
    '【四、科學和數合五行通關解法】',
    report.scientificSolution.logic,
    ...report.scientificSolution.steps.map((s) => `・${s}`),
    '',
    '【五、一生八步大運完整五行生剋與動態扶抑總表】',
    report.lifetimeDayunOverview.summary,
    report.lifetimeDayunOverview.currentFocus,
    ...lifetimeDayun.map(
      (d) => `■ ${d.pillar}大運（${d.age}｜${d.yearsRange}｜${d.score}分・${d.decadeTag}）\n  生剋：${d.shengKeLabel}\n  扶抑：${d.fuyiMode}（喜${d.primaryNeedEl}輔${d.secondaryNeedEl}・忌重${d.cautionEl}）\n  詳解：${d.shengKeExplain}${d.fuyiExplain}`
    ),
    '',
    `【六、${yearAnalysis.year} 年度公開萬年曆十二流月速覽】`,
    report.yearOverview.summary,
    ...yearAnalysis.months.map(
      (m) => `・${m.monthLabel}（${m.pillar}・${m.tenGod}）：總${m.overallScore}分｜抉擇${m.choiceScore} 事業${m.careerScore} 財運${m.wealthScore} 感情${m.loveScore}｜${m.posture}（喜${m.fuyi.primaryNeedEl}）`
    ),
    '',
    `【七、選定月份四維詳批：${report.monthlyFourDomains.monthTitle}】`,
    report.monthlyFourDomains.fuyiSummary,
    ...report.monthlyFourDomains.domains.map(
      (dm) => `■ ${dm.title}（${dm.score}分・${dm.tag}）\n${dm.body}`
    ),
    '',
    '【本月落地行動清單】',
    ...report.monthlyFourDomains.monthActionChecklist.map((a, idx) => `${idx + 1}. ${a}`),
    '',
    '【紫墨定心語】',
    report.warmClosing,
    '====================================',
    '※ 品心美學・彭品心（紫墨老師）官方網站｜www.pengpinxin.com/zimo',
  ];

  return lines.join('\n');
}
