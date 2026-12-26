// 品心美學・動態萬年曆八字科學和數全維詳批文案引擎（純確定性・無外部依賴）
// 結合：原局八字動態扶抑 × 切身數字科學和數洛書定位 × 萬年曆流年十二流月四維深度解析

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
// 一、五行動態調頻實務指引（正色・方位・生活節律）
// =====================================================================
const EL_PRACTICAL_GUIDE = {
  木: {
    colorName: '青綠正色（木）',
    dir: '正東、東南',
    tails: '3、8',
    habit: '多接觸自然綠植、清晨舒展筋骨、辦公桌或書房擺設常青盆栽與木質器物，有助條達肝氣與打開思維僵局。',
    mindset: '重點在於「向上扎根、循序成長」，遇事不必急於一時見效，持續累積專業與人脈自然枝繁葉茂。',
  },
  火: {
    colorName: '朱紅暖色（火）',
    dir: '正南',
    tails: '2、7',
    habit: '保持居家與工作空間光線明亮溫暖、善用溫茶與適度日照提振陽氣，重要場合可點綴棗紅或暖橘配件。',
    mindset: '重點在於「明朗表達、主動展現」，把原本藏在心裡的好想法化為清楚的溝通與實際行動，貴人更易看見您。',
  },
  土: {
    colorName: '大地明黃（土）',
    dir: '東北、西南、中宮',
    tails: '5、0',
    habit: '重視飲食規律與睡眠安穩，空間佈置選用溫潤米白、原木大地色系與陶瓷器皿，助益思緒沉靜與財氣凝聚。',
    mindset: '重點在於「守信厚積、固本穩盤」，先穩住既有的現金流、人脈與核心基本盤，再談向外擴張。',
  },
  金: {
    colorName: '月白鎏金（金）',
    dir: '正西、西北',
    tails: '4、9',
    habit: '定期斷捨離雜物、保持桌面與帳目井然有序，配件可適度選用銀白、香檳金或簡約金屬質感，強化決斷清明度。',
    mindset: '重點在於「立明規矩、果斷取捨」，把消耗心力卻無實質回報的瑣事果斷精簡，專注於高價值目標。',
  },
  水: {
    colorName: '玄青深藍（水）',
    dir: '正北',
    tails: '1、6',
    habit: '每日保持足量飲水與靜心留白片刻，聽流水或古琴雅樂、以深藍或墨黑系文具飾品沉澱浮躁氣場。',
    mindset: '重點在於「以柔克剛、謀定後動」，面對外界催促與雜音先沉住氣觀察全貌，靈活借勢往往事半功倍。',
  },
};

// =====================================================================
// 二、切身數字類別寫實場景說明
// =====================================================================
const NUMBER_TYPE_SCENE = {
  phone: {
    field: '高頻聯絡、業務洽談與日常人脈往來',
    goodEffect: '在日常通話、訊息溝通、客戶報價與人脈串聯上能持續為您加分，容易把互動轉化為實質信任與成交。',
    warnEffect: '在日常頻繁使用下，容易無形中放大溝通誤解、無效忙碌或情緒耗神，談重要合約時更須白紙黑字覆核。',
    selfTestTip: '若正計畫更換門號或新增工作專線，可直接在本系統輸入候選號碼比對分數，優先鎖定契合度 82 分以上之組合。',
  },
  door: {
    field: '長期居住休養、家宅聚氣與店鋪來客營運',
    goodEffect: '能為日常起居或營業場所提供穩定的氣場支撐，有助於家人心神安頓、累積儲蓄，店面亦較能留住回頭客。',
    warnEffect: '代表空間氣場與當下歲運節奏略帶拉扯，居家易感睡眠淺或瑣事偏雜，店鋪則須特別留意固定開銷與人手穩定度。',
    selfTestTip: '門牌屬固定空間磁場，可先依下方「五行通關正色與方位」於玄關或客廳調頻；若逢租屋、搬遷或展店，可直接用本系統試算候選門牌。',
  },
  plate: {
    field: '日常通勤移動、拜訪客戶與跨區拓展事業',
    goodEffect: '象徵外出奔走順遂、容易在移動與拜訪過程中遇見好契機，跨區業務與外勤行程較能帶回具體成果。',
    warnEffect: '提醒行車通勤務必預留緩衝時間、切忌搶快或疲勞駕駛，外勤洽談也宜事前再三確認地點與約定細節。',
    selfTestTip: '日常車內可搭配下方建議之五行正色飾物或香氛調和；未來換車選牌時，可將候選四碼直接輸入本系統檢核契合度。',
  },
  account: {
    field: '資金進出、收款結算、存款留存與公司營運帳務',
    goodEffect: '利於資金流轉清明與利潤沉澱，能幫助您守住辛苦賺得的結餘，減少莫名的計畫外破耗。',
    warnEffect: '提醒此帳戶或編碼在當下流年較易出現「過路財神」或意外支出，務必落實儲蓄與消費分帳、重大轉帳前再三核對。',
    selfTestTip: '建議將主力長期儲蓄與日常花費分開管理，亦可把手中其他常用帳戶尾碼輸入比對，選擇分數最高者作為核心聚財專戶。',
  },
  custom: {
    field: '長期陪伴您運作的專屬編號、契約或工作代號',
    goodEffect: '這組切身數字與您當下的動態五行形成正向呼應，能讓相關事務推進得更順手且少走彎路。',
    warnEffect: '這組數字在當下時間段與您的動態氣場略有磨合，相關事務宜放緩節奏、加強條款檢核，並善用通關正色柔化阻力。',
    selfTestTip: '您可隨時在本系統切換比對其他切身數字，優先以高契合度組合承載核心事務。',
  },
};

// =====================================================================
// 三、流月十神引動 × 四維深度專業語庫（抉擇・事業・財運・感情）
// =====================================================================
const TENGOD_MONTHLY_NARRATIVE = {
  正印: {
    theme: '貴人護持・深耕蓄力',
    choice: '本月天干透出「正印」，心神相對清明沉穩，利於聽取資深前輩建議、簽署長期正規合約與為下半年打底；重大抉擇重在「求穩求久」，切忌因過度保守而錯失明確良機。',
    career: '職場易得主管、師長或既有制度照應，非常適合進修取證、整理專業系統、建立個人口碑或申請重要資源；踏實按章辦事最容易贏得長遠信任。',
    wealth: '正財穩定平順、多與專業資歷或穩定薪資相關，偶有來自長輩、退款或過往布局的良性回饋；理財以穩健保本為主，不宜追逐陌生高風險標的。',
    lovePaired: '互動氛圍溫厚包容，適合一起安排靜心散步、拜訪長輩或聊聊未來生活規劃；記得適度主動表達感謝，別把對方的體貼視為理所當然。',
    loveSingle: '容易透過長輩介紹、進修課程或熟人圈子認識氣質端方、真誠踏實的對象，循序漸進相處最容易修成正果。',
  },
  偏印: {
    theme: '洞察獨到・獨立謀劃',
    choice: '本月天干引動「偏印」，直覺敏銳且能一眼看穿旁人忽略的細節與隱藏風險，極適合獨立復盤、調整策略與看懂局勢底牌；惟做決定時須防過度多疑或臨時反悔。',
    career: '利於深度研發、文字創作、企劃顧問、命理美學或需獨力攻堅的專業任務；團隊協作時記得把思考邏輯說清楚，避免旁人誤以為您過於疏離。',
    wealth: '財源偏向冷門利基、專業顧問費或獨特點子變現；本月對花俏的投資話術要保持冷靜清醒，守緊現金流、不輕易替人墊款即為上策。',
    lovePaired: '內心細膩敏銳，容易因小細節暗自琢磨或顯得話少；有在意的事直接溫和說出口，勝過悶在心裡反覆猜測。',
    loveSingle: '偏好精神高度契合、懂您內在世界的對象，不必勉強參與無趣應酬，專注在自己熱愛的專業與雅趣中反而最易吸引同頻之人。',
  },
  正官: {
    theme: '秩序明朗・履約成事',
    choice: '本月天干「正官」當頭，外在重視規範、信用與具體成果，凡事照規矩走、把承諾落實到位就是最穩的致勝之道；切忌心存僥倖或走灰色地帶。',
    career: '事業能見度與責任份量同步提升，非常利於承接核心專案、爭取升遷考核、建立正規合作或對接大客戶；按時高質交付將直接墊高您的專業身價。',
    wealth: '財富與職責地位、合約信譽緊密相連，屬於「名正言順、越穩越進」的正財月；適合做好稅務帳目規劃與長期穩健儲蓄。',
    lovePaired: '雙方對家庭責任與未來藍圖較有共識，適合認真討論現實安排；相處時記得把職場的嚴謹留在門外，多給彼此三分輕鬆溫柔。',
    loveSingle: '容易遇見言行端正、有責任感且生活自律的對象，展現您真誠守信的一面最能打動對方。',
  },
  七殺: {
    theme: '破局攻堅・化壓為進',
    choice: '本月天干見「七殺」引動，外在時限、競爭或突發變數較為鮮明，考驗的是沉著定力與取捨魄力；大事務必先拆解底線與備案，切忌在情緒受激時倉促拍板。',
    career: '業務與專案節奏偏緊，雖有壓力卻也是展現真本事、突破舊瓶頸的絕佳契機；聚焦最重要的一兩件硬仗集中攻破，同時留存完整書面往來紀錄以護身。',
    wealth: '財務波動感偏強，可能有預期外的開銷、設備修繕或競爭讓利壓力；本月嚴禁高槓桿投機與口頭借貸，將現金守在安全水位即已立於不敗。',
    lovePaired: '雙方皆易受外在工作壓力影響而語氣偏急，遇見分歧先暫停十分鐘冷靜，切忌說出傷人的氣話，攜手分擔壓力反而更見真情。',
    loveSingle: '身邊不乏條件鮮明或互動節奏快的緣分，但相處初期務必放慢步伐多觀察對方品格與情緒穩定度，寧缺勿濫。',
  },
  正財: {
    theme: '務實進帳・落袋為安',
    choice: '本月天干透出「正財」，思維務實清楚、極重視投入產出比，非常適合談定具體價格、梳理資產結構與把既有計畫轉為實際成果。',
    career: '工作講求實效與交付品質，業務推廣、既有客戶續約與本業營運皆易見踏實進展；與合作方談妥權責與分潤比例，能讓後續合作長久順暢。',
    wealth: '本月為標準的務實聚財期，本業收入、應收款項與既定營收流通順暢；建議將本月盈餘按比例撥入長期儲備，切忌因手頭寬裕而鬆懈開支紀律。',
    lovePaired: '感情踏實溫暖，適合一起打理居家生活、規劃共同儲蓄或安排質感小旅行，在平實日常裡最能感受彼此的可靠與安心。',
    loveSingle: '感情態度務實真誠，容易在工作往來或日常生活圈中遇見三觀合拍、願意認真經營未來的穩健對象。',
  },
  偏財: {
    theme: '人脈活絡・多元開源',
    choice: '本月天干「偏財」流轉，商業嗅覺與外部機會相當活絡，利於跨界交流、試水溫與拓展新客群；面對看似誘人的新邀約，先設好停損與上限再投入最為明智。',
    career: '極利於業務拜訪、品牌曝光、跨界合作與拓展多元收入渠道，大方展現專業與誠意容易收穫意想不到的轉介紹與資源連結。',
    wealth: '進財管道較平時多元，業績獎金、副業合作或商業資訊皆有亮點，惟「財來得快、花得也容易順手」，務必為人情交際與彈性消費設定明確上限。',
    lovePaired: '社交與聚會邀約增多，記得在熱鬧往來之餘仍把伴侶放在心上、主動報備行程與分享趣事，更能守住關係的安全感。',
    loveSingle: '人緣與異性緣顯著升溫，聚會、活動與跨界場合皆易結識開朗大方的新朋友，大方交流同時細察對方的真誠度。',
  },
  食神: {
    theme: '秀氣吐秀・美譽生財',
    choice: '本月天干「食神」溫潤舒展，心情與思維較為從容開放，適合做品牌美學升級、內容發表、緩和舊有僵局與為自己安排一段有質感的休養節奏。',
    career: '表達力、審美品味與專業說服力俱佳，非常適合教學分享、內容創作、客戶關係維護與打磨代表作；柔和而堅定的溝通方式最能贏得合作方青睞。',
    wealth: '屬於「以才華與好口碑自然引財」之象，服務滿意度與客戶回購意願提升；消費上容易因重視生活品質而多花在飲食美學，量入為出即可安心享受。',
    lovePaired: '相處氣氛輕鬆愉悅、充滿生活情調，一起品茶用餐、欣賞展覽或散步談心，能自然修復過往疲憊並加深彼此默契。',
    loveSingle: '您自然散發的溫潤氣質與好品味正是本月最大魅力，不必刻意迎合，自在參與藝文、品茶或興趣交流便易遇良緣。',
  },
  傷官: {
    theme: '銳意革新・才華破框',
    choice: '本月天干「傷官」透顯，腦中靈感湧現且特別容易看見現狀的不合理處，極利於打破僵化流程與推陳出新；做重大表態前先緩三秒修飾語氣，便能避開無謂樹敵。',
    career: '創意表現、差異化定位與解決棘手難題的能力非常突出，適合獨立提案、作品改版與開創個人特色；與長上或資深夥伴溝通時，多給對方留台階更能推動改革落地。',
    wealth: '具備以專業突破與創意服務拉高客單價的潛力，但容易因一時情緒或追求完美而超額投入成本，務必先算清淨利結構再加碼。',
    lovePaired: '看問題敏銳直率，切忌把挑剔與急躁語氣帶進親密對話；試著先肯定對方的好、再溫和提出建議，感情溫度會立刻回暖。',
    loveSingle: '個人風采與獨立個性十分吸睛，容易吸引欣賞您才華的對象；相處中多給彼此一點柔軟空間，別太快因小細節下定論。',
  },
  比肩: {
    theme: '立場穩固・並肩同行',
    choice: '本月天干「比肩」同氣相助，自身主見清晰、內心篤定，適合專注把自己的核心目標一步步落實；同時也提醒您多傾聽不同角度的實務回饋，避免陷入單一視角。',
    career: '同儕夥伴與團隊成員容易理解您的步調，適合明確分工、平行合作與建立長期戰友關係；在利益分配上維持公開透明，合作方能走得長遠。',
    wealth: '財氣呈現「靠自身實力穩穩賺取」之態勢，同業競爭雖存但各自有客群；本月宜專注深耕既定專業，並與熟人保持清楚的金錢邊界。',
    lovePaired: '雙方像並肩前行的好夥伴，重視平等尊重與各自獨立空間；遇見意見不同時各退半步、不比誰更固執，關係就能安穩長久。',
    loveSingle: '容易在同業交流、運動社團或共同目標的圈子裡遇見志同道合的朋友，從聊得來的知己慢慢升溫最自然。',
  },
  劫財: {
    theme: '競合考驗・守界防漏',
    choice: '本月天干「劫財」浮現，外在人情互動熱絡但暗藏資源分流與同業競逐；凡涉及合夥入股、價格折讓或他人請託，務必先看清自身承擔上限，切忌因面子勉強答應。',
    career: '團隊與外部連結頻繁，有利於借力打開場面與聯合造勢，但在專案主導權、成果歸屬與分潤條款上一定要事前寫明，方能避免辛勞替人作嫁。',
    wealth: '本月為財運最須「守緊防線」之時段，易出現人情請客、臨時分攤或他人邀約投資等資金流失口；嚴格落實只出不借、不碰不熟專案，即可穩妥過關。',
    lovePaired: '留意親友閒言、生活瑣碎或金錢觀差異對兩人心情的干擾，遇事站在同一陣線先溝通彼此感受，莫讓外人意見影響信任。',
    loveSingle: '社交場合熱鬧但魚龍混雜，認識新對象時別急著投入全部時間或金錢，多給幾個月時間檢驗對方的言行一致度。',
  },
};

// =====================================================================
// 四、產出完整三維詳批報告（供前端展示與圖卡繪製）
// =====================================================================
export function buildPerpetualFullReport(systemData, selectedMonthIdx = null) {
  if (!systemData) return null;
  const { bazi, numberAnalysis, lifetimeDayun, yearAnalysis } = systemData;
  const { year, yearObj, activeDayun, yearFuyi, yearSynergy, avgScore, bestMonths, cautionMonths, months } = yearAnalysis;

  const safeMonthIdx =
    selectedMonthIdx !== null && months[selectedMonthIdx]
      ? selectedMonthIdx
      : Math.min(11, Math.max(0, new Date().getMonth()));
  const activeMonth = months[safeMonthIdx] || months[0];

  const seed = `${systemData.caseId}|${year}|${activeMonth.monthNum}`;
  const typeScene = NUMBER_TYPE_SCENE[numberAnalysis.numberType] || NUMBER_TYPE_SCENE.custom;
  const yearNeedGuide = EL_PRACTICAL_GUIDE[yearSynergy.bridgeEl] || EL_PRACTICAL_GUIDE['土'];
  const monthNeedGuide = EL_PRACTICAL_GUIDE[activeMonth.synergy.bridgeEl] || EL_PRACTICAL_GUIDE['土'];

  // 1. 頂部核心方向定調
  const combinedScore = Math.round(avgScore * 0.6 + yearSynergy.score * 0.4);
  let masterDirection = '穩健蓄勢・步步為營';
  if (combinedScore >= 85) masterDirection = '三維共振・順勢成局';
  else if (combinedScore >= 78) masterDirection = '氣場明朗・穩進可成';
  else if (combinedScore >= 71) masterDirection = '動靜兼修・守正避險';
  else masterDirection = '固本調頻・以靜制動';

  const executiveSummary = `針對您的【${numberAnalysis.typeMeta.label}：${numberAnalysis.cleanDigits}】，合參本命「${bazi.dayMaster}${bazi.dayMasterEl}」日主與 ${year} 歲次「${yearObj.pillar}（${activeDayun.pillar}大運）」之動態五行生剋：本組切身數字總合數為「${numberAnalysis.totalSum}」、數位歸一落於洛書【${numberAnalysis.mainPalaceMeta.dir}・${numberAnalysis.mainPalaceMeta.gua}宮（${numberAnalysis.mainPalaceMeta.el}）】，與您 ${year} 年度動態扶抑需求契合度為「${yearSynergy.score} 分（${yearSynergy.grade}）」，全年度萬年曆綜合運勢均分「${avgScore} 分」。`;

  // 2. 八字動態扶抑深度說明
  const baziDynamicOverview = {
    headline: `${year} 年（${yearObj.pillar}）動態扶抑定調：${yearFuyi.fuyiMode}`,
    natalSummary: `原局日主「${bazi.dayMaster}${bazi.dayMasterEl}」，月令氣候呈「${bazi.seasonClimate}」，原局同黨比例為 ${bazi.samePartyPct}%（${bazi.strengthRef}）。`,
    dynamicExplain: yearFuyi.fuyiReason,
    actionKey: `今年行事的核心抓手在於善用【${yearFuyi.primaryNeedEl}】行（輔以【${yearFuyi.secondaryNeedEl}】行）來引導氣機流通，同時避開【${yearFuyi.cautionEl}】行過重帶來的壓力或躁動。`,
  };

  // 3. 切身數字科學和數 × 洛書九宮權威解讀
  const mainP = numberAnalysis.mainPalaceMeta;
  const frontP = numberAnalysis.frontPalaceMeta;
  const backP = numberAnalysis.backPalaceMeta;

  const oddEvenNote = numberAnalysis.oddCount > numberAnalysis.evenCount
    ? `陽奇數偏多（${numberAnalysis.oddCount} 奇：${numberAnalysis.evenCount} 偶），磁場偏向主動進取、外顯開創，行事果斷但須適度放柔語氣。`
    : numberAnalysis.evenCount > numberAnalysis.oddCount
      ? `陰偶數偏多（${numberAnalysis.oddCount} 奇：${numberAnalysis.evenCount} 偶），磁場偏向細膩守成、溫潤積累，長於安穩維護但遇良機宜更果斷。`
      : `奇偶陰陽完全均衡（${numberAnalysis.oddCount} 奇：${numberAnalysis.evenCount} 偶），剛柔相濟、動靜合宜，是頗為平穩耐用的數理結構。`;

  const numberStructureReport = {
    headline: `總合數 ${numberAnalysis.totalSum} → 歸一【${numberAnalysis.digitalRoot}・${mainP.gua}宮（${mainP.dir}・${mainP.el}）】`,
    synergyVerdict: `${yearSynergy.relationTag}（${yearSynergy.score} 分）：${yearSynergy.relationHeadline}。`,
    palaceBody: `此組【${numberAnalysis.typeMeta.label}】的科學總合數為「${numberAnalysis.totalSum}」，尾數「${numberAnalysis.tailDigit}」依河圖定體屬【${numberAnalysis.sumTailEl}】行；歸一落位於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}）】，主司「${mainP.domain}（${mainP.role}）」。若拆解前後段結構，前段和數 ${numberAnalysis.frontSum}（歸一 ${frontP.num}${frontP.gua}・${frontP.el}）主起勢基調，後段和數 ${numberAnalysis.backSum}（歸一 ${backP.num}${backP.gua}・${backP.el}）主最終收尾與結果留存。`,
    sceneImpact: `在「${typeScene.field}」的真實生活場景裡，${yearSynergy.score >= 76 ? typeScene.goodEffect : typeScene.warnEffect} ${oddEvenNote}`,
    missingNote: numberAnalysis.missingPalaces.length > 0
      ? `本組數字在洛書九宮中未出現之宮位為「${numberAnalysis.missingPalaces.slice(0, 5).join('、')}${numberAnalysis.missingPalaces.length > 5 ? ' 等' : ''}」，此屬正常數列分布，只須確認您當下所需的【${yearFuyi.primaryNeedEl}】行宮位是否獲得足夠支撐即可。`
      : '本組數字涵蓋洛書全部九宮，氣脈周全流通、無單一缺口。',
  };

  // 4. 科學和數合五行通關解法（落地可執行）
  const scientificSolution = {
    bridgeEl: yearSynergy.bridgeEl,
    logic: yearSynergy.solutionLogic,
    steps: [
      `【五行正色調頻】優先於日常服飾、手機殼、桌面配件或常用皮夾適量搭配「${yearNeedGuide.colorName}」，溫和呼應通關氣場。`,
      `【空間與方位借力】重要洽談、辦公座位或日常收財納氣方位可優先取「${yearNeedGuide.dir}」方，放大當下有利磁場。`,
      `【生活輔助尾數】日常設定提醒時間、分批儲蓄金額或挑選臨時編號時，可適量運用河圖「${yearNeedGuide.tails}」尾數強化【${yearSynergy.bridgeEl}】行平衡。`,
      `【日常節律調養】${yearNeedGuide.habit}`,
    ],
    mindset: yearNeedGuide.mindset,
    selfTestTip: typeScene.selfTestTip,
    needManualUpgrade: yearSynergy.needManualUpgrade,
    upgradeNote: yearSynergy.needManualUpgrade
      ? `本組【${numberAnalysis.typeMeta.label}】在 ${year} 年度契合度為 ${yearSynergy.score} 分，偏向「${yearSynergy.grade}」。若您手邊有其他候選號碼，可於 30 天／年度／終身權限內無限次輸入自測挑選；若為長期住家門牌、店鋪或終身主力門號欲徹底調頻，亦可預約紫墨老師人工《科學數字磁場選吉》。`
      : `本組【${numberAnalysis.typeMeta.label}】於 ${year} 年度契合度達 ${yearSynergy.score} 分（${yearSynergy.grade}），屬可用且具助益之良善結構，安心沿用並配合上述【${yearSynergy.bridgeEl}】行正色與方位放大優勢即可。`,
  };

  // 5. 一生八步大運節奏總評（統整新增的一生大運動態扶抑區塊）
  const sortedDecades = [...lifetimeDayun].sort((a, b) => b.score - a.score);
  const peakDecades = sortedDecades.slice(0, 2);
  const steadyDecade = sortedDecades[sortedDecades.length - 1];
  const currentDecade = lifetimeDayun.find((d) => d.isCurrent) || lifetimeDayun[0];

  const lifetimeDayunOverview = {
    summary: `綜觀您一生八步大運的動態五行生剋與扶抑演變，人生氣勢最為舒展的黃金大運落於【${peakDecades.map((d) => `${d.pillar}運（${d.age}・${d.yearsRange}）`).join('】與【')}】，最適合放大格局、累積資產與立定代表作；相對偏向淬鍊修整的階段在【${steadyDecade.pillar}運（${steadyDecade.age}・${steadyDecade.yearsRange}）】，貴在提前固本、降槓桿並修練內功。`,
    currentFocus: currentDecade
      ? `您目前正處於【${currentDecade.pillar}大運（${currentDecade.age}・${currentDecade.yearsRange}）】，當下大運核心扶抑策略為「${currentDecade.fuyiMode}」，最宜以【${currentDecade.primaryNeedEl}】行貫穿這十年的事業與生活主軸。`
      : '',
  };

  // 6. 年度萬年曆總覽（含歷史回溯驗證提示與流年刑沖摘要）
  const yearBranchHits = (yearAnalysis.yearInteractions?.branchItems || [])
    .filter((it) => it.text.includes('流年'))
    .slice(0, 4);

  const isPastYear = year < systemData.currentYear;
  const isFutureYear = year > systemData.currentYear;

  const yearOverview = {
    title: `${year} 歲次「${yearObj.pillar}（肖${yearObj.zodiac}）」年度萬年曆定位`,
    modeHint: isPastYear
      ? `【歷史回溯驗證】您正回顧過去的 ${year} 年（${yearObj.pillar}），可對照當年真實經歷檢驗本系統「八字動態扶抑 × 切身數字」的起伏吻合度。`
      : isFutureYear
        ? `【未來趨勢超前部署】您正前瞻 ${year} 年（${yearObj.pillar}），可提前針對旺運月份排定重大計畫、針對留意月份預先設立風控底線。`
        : `【當年度即時推演】您正檢視 ${year} 當年（${yearObj.pillar}），點選下方任一月份即可即時查閱該月「抉擇・事業・財運・感情」四維詳解。`,
    summary: `${year} 年流年天干「${yearObj.pillar[0]}（${yearObj.stemEl}）」透出【${yearObj.tenGod}】，地支「${yearObj.pillar[1]}（${yearObj.branchEl}）」承接【${activeDayun.pillar}大運】。全年十二流月平均指數為 ${avgScore} 分，氣場最旺的三個黃金月份為【${bestMonths.map((m) => `${m.monthLabel}${m.pillar}（${m.overallScore}分）`).join('、')}】，最適合安排簽約、擴展、求財或重要定調；氣場偏緊須留意守成的月份為【${cautionMonths.map((m) => `${m.monthLabel}${m.pillar}（${m.overallScore}分）`).join('、')}】，凡事宜慢半拍並避開衝動決策。`,
    interactionsNote: yearBranchHits.length > 0
      ? `本年度流年與原局大運產生之重點地支牽動：${yearBranchHits.map((x) => `${x.tag}（${x.text}）`).join('；')}。`
      : '本年度流年與原局地支無劇烈沖激，屬於可以按部就班照計畫推進的平穩結構。',
  };

  // 7. 選定流月：四維一體深度拆解（抉擇・事業・財運・感情）
  const mTG = TENGOD_MONTHLY_NARRATIVE[activeMonth.tenGod] || TENGOD_MONTHLY_NARRATIVE['正印'];
  const mFuyi = activeMonth.fuyi;
  const mSyn = activeMonth.synergy;

  const spouseNote = activeMonth.isSpouseHe
    ? `且本月地支「${activeMonth.branch}」與您本命夫妻宮構成【地支六合】，情感連結與人和契合度顯著升溫，極利於化解舊有誤會或推進關係共識。`
    : activeMonth.isSpouseChong
      ? `惟本月地支「${activeMonth.branch}」與您本命夫妻宮呈【地支相沖】，情緒張力與相處變數較平常鮮明，務必多留三分傾聽與包容，切忌一時衝動說重話。`
      : `本月夫妻宮結構平和無劇烈沖激，重在維持日常細水長流的真誠互動。`;

  const monthNumberNote = mSyn.score >= 80
    ? `切身數字【${numberAnalysis.cleanDigits}（主${numberAnalysis.primaryEl}）】在本月與流月動態五行形成「${mSyn.grade}（${mSyn.score}分）」，能為本月事務提供實質助推力。`
    : mSyn.score >= 71
      ? `切身數字【${numberAnalysis.cleanDigits}（主${numberAnalysis.primaryEl}）】在本月表現平和穩健（${mSyn.score}分），配合「${monthNeedGuide.colorName}」點綴更添順暢。`
      : `切身數字【${numberAnalysis.cleanDigits}（主${numberAnalysis.primaryEl}）】在本月略與偏重五行「${mFuyi.cautionEl}」共振（${mSyn.score}分），本月推進要事務必加強核對，並以「${monthNeedGuide.colorName}」居中通關柔化。`;

  const monthlyFourDomains = {
    monthTitle: `${year} 年 ${activeMonth.monthLabel}（${activeMonth.pillar}・約國曆 ${activeMonth.solarHint}）`,
    monthTheme: `${mTG.theme} ｜ ${activeMonth.posture}`,
    overallScore: activeMonth.overallScore,
    badge: activeMonth.badge,
    fuyiSummary: `本月動態扶抑判定：【${mFuyi.fuyiMode}】（同黨 ${mFuyi.samePartyPct}%／異黨 ${mFuyi.otherPartyPct}%），最喜「${mFuyi.primaryNeedEl}」行調和、忌「${mFuyi.cautionEl}」行過重。${monthNumberNote}`,
    domains: [
      {
        key: 'choice',
        title: '一、抉擇進退',
        score: activeMonth.choiceScore,
        tag: activeMonth.posture,
        body: `${mTG.choice} 結合本月【${mFuyi.fuyiMode}】原則，面對重要取捨時請優先檢視該選項是否符合您當下「${mFuyi.fuyiCode === 'support' ? '先強壯自身與借力貴人' : mFuyi.fuyiCode === 'restrain' ? '順勢輸出成果與落袋變現' : '求穩平衡與避開極端'}」的節奏。`,
      },
      {
        key: 'career',
        title: '二、事業格局',
        score: activeMonth.careerScore,
        tag: activeMonth.careerScore >= 82 ? '利於開展' : activeMonth.careerScore >= 73 ? '穩健深耕' : '守規避鋒',
        body: `${mTG.career} 本月事業推進宜善用「${monthNeedGuide.dir}」方位資源與【${mFuyi.primaryNeedEl}】行特質；${activeMonth.careerScore >= 80 ? '把握中上旬主動對齊關鍵主管或客戶，最易見到突破進展。' : '核心工作先確保零失誤與文件留痕，不宜貿然承接權責不清的額外負荷。'}`,
      },
      {
        key: 'wealth',
        title: '三、財運收支',
        score: activeMonth.wealthScore,
        tag: activeMonth.wealthScore >= 82 ? '聚財順暢' : activeMonth.wealthScore >= 73 ? '平穩控管' : '嚴防漏財',
        body: `${mTG.wealth} 以您【${numberAnalysis.typeMeta.label}】之科學和數（${numberAnalysis.totalSum}・歸一${mainP.num}${mainP.gua}）觀之，${activeMonth.wealthScore >= 78 ? '本月適合推進報價、回收款項與檢視穩健資產配置，並將盈餘保留三成以上作長期儲備。' : '本月財務首重「守成與核帳」，暫緩高風險加碼與人情借貸，把每一筆開支花在真正必要處。'}`,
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
      `動態扶抑抓手：本月最喜【${mFuyi.primaryNeedEl}】行，日常可搭配「${monthNeedGuide.colorName}」與「${monthNeedGuide.dir}」方吉位。`,
      `數字調頻提醒：使用【${numberAnalysis.typeMeta.label} ${numberAnalysis.cleanDigits}】處理本月重要往來時，${mSyn.score >= 78 ? '氣場順遂，可大方推進既定目標。' : `宜多一道覆核緩衝，並以河圖尾數「${monthNeedGuide.tails}」與通關正色柔化張力。`}`,
      `身心留白建議：${monthNeedGuide.habit}`,
    ],
  };

  // 8. 分享圖卡精華短句與溫潤定心結語
  const shareTakeaway = `合數 ${numberAnalysis.totalSum} 歸一【${mainP.num}${mainP.gua}・${mainP.el}】，${year} 年採「${yearFuyi.fuyiMode.split('（')[0]}」，喜【${yearSynergy.bridgeEl}】通關；把握${bestMonths.slice(0, 2).map((m) => m.monthLabel).join('、')}順勢成局。`;

  const warmClosing = pickBySeed([
    '八字看的是天生體質，大運流年看的是四季寒暖，而切身數字則是您日日攜帶的環境調頻器；三者合一、知所扶抑，便能在順境裡擴大福澤，在平緩處安穩守成，真正做到萬事不求人、人生不迷路。',
    '真正的數理智慧從不製造恐懼，而是讓您在每一年、每一個月走進不同節氣之前，先看清腳下的路與手中的籌碼；願這份動態萬年曆全維詳盤，陪您走得篤定、溫潤而長遠。',
    '歲月流轉本有高低起伏，懂得依循動態五行扶抑與科學和數適時調頻，進則有據、守則有度，日日皆是安穩向前的好光景。',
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

  const lines = [
    '【品心美學・動態萬年曆八字科學和數合五行全維詳盤】',
    `陽曆（國曆）：${bazi.solarBirthFull}｜陰曆（農曆）：${bazi.lunarBirthFull}（屬${bazi.zodiac}）`,
    `本命四柱：${bazi.pillars.map((p) => `${p.stem}${p.branch}`).join('  ')}｜日主：${bazi.dayMaster}${bazi.dayMasterEl}`,
    `切身數字：【${numberAnalysis.typeMeta.label}】${numberAnalysis.cleanDigits}（總合數 ${numberAnalysis.totalSum} → 歸一 ${numberAnalysis.digitalRoot}${numberAnalysis.mainPalaceMeta.gua}宮・主${numberAnalysis.primaryEl}）`,
    `檢視年度：${yearAnalysis.year} 年（${yearAnalysis.yearObj.pillar}）｜所屬大運：${yearAnalysis.activeDayun.pillar}（${yearAnalysis.activeDayun.age}）`,
    `三維總定調：${report.masterDirection}（年度均分 ${yearAnalysis.avgScore} 分｜數字契合度 ${yearAnalysis.yearSynergy.score} 分）`,
    '====================================',
    '【一、三維綜合論斷】',
    report.executiveSummary,
    '',
    '【二、當下八字動態五行扶抑機制】',
    report.baziDynamicOverview.headline,
    report.baziDynamicOverview.natalSummary,
    report.baziDynamicOverview.dynamicExplain,
    report.baziDynamicOverview.actionKey,
    '',
    '【三、切身數字科學和數與洛書九宮定位】',
    ...numberAnalysis.formulaAudit.map((l) => `・${l}`),
    report.numberStructureReport.synergyVerdict,
    report.numberStructureReport.palaceBody,
    report.numberStructureReport.sceneImpact,
    '',
    '【四、科學和數合五行通關解法】',
    report.scientificSolution.logic,
    ...report.scientificSolution.steps.map((s) => `・${s}`),
    report.scientificSolution.upgradeNote,
    '',
    '【五、一生八步大運完整五行生剋與動態扶抑總表】',
    report.lifetimeDayunOverview.summary,
    report.lifetimeDayunOverview.currentFocus,
    ...lifetimeDayun.map(
      (d) => `■ ${d.pillar}大運（${d.age}｜${d.yearsRange}｜${d.score}分・${d.decadeTag}）\n  生剋：${d.shengKeLabel}\n  扶抑：${d.fuyiMode}（喜${d.primaryNeedEl}輔${d.secondaryNeedEl}・忌重${d.cautionEl}）\n  詳解：${d.shengKeExplain}${d.fuyiExplain}`
    ),
    '',
    `【六、${yearAnalysis.year} 年度萬年曆十二流月速覽】`,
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
