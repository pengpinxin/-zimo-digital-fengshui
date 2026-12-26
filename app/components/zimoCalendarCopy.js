// 品心美學・動態萬年曆 × 五行生剋與互補平衡 × 全維詳批文案引擎（純確定性・無外部依賴）
// 原則：
// 1. 對外僅呈現「五行生剋／互補平衡原理」「洛書九宮方位與五行」與「本命性格深度解析」，絕不洩漏任何內部算式與技術來源。
// 2. 流年、流月四維詳批（抉擇・事業・財運・愛情）全面連動底層五點位五行生剋與動態扶抑，跨年度零漏洞。
// 3. 語氣溫潤、現代、篤定、易懂，讓貴賓看完心安、有方向、萬事不求人。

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
// 一、十天干本命性格深度剖析（溫潤寫實・現代白話・直指核心）
// =====================================================================
const DAY_MASTER_PERSONALITY = {
  甲: {
    archetype: '參天棟樑・正直開創型',
    keywords: ['有擔當', '重原則', '志向遠大', '寧折不彎'],
    coreTrait: '您天生帶有一股堂堂正正的棟樑之氣，為人坦蕩、有骨氣，做事喜歡光明正大、不屑走歪門邪道。內心很有主見與責任感，一旦認定目標或答應了別人，就算過程辛苦也會咬牙扛到底，是身邊人最放心託付重任的依靠。',
    strengths: '極具開創力、大局觀與領袖氣質，適合站在前線開拓市場、建立制度或打造個人品牌；越是遇到需要定調與扛責的關鍵時刻，越能顯出您的份量。',
    interpersonal: '對親友與夥伴非常講義氣、願意主動遮風擋雨，但自尊心較強，吃軟不吃硬；您最看重彼此的真誠與尊重，不喜歡虛情假意或背後算計。',
    blindSpot: '有時容易因為太有責任感而把所有壓力都往自己肩上扛，或在原則問題上略顯固執；學會適度放軟身段、把專業分工交給可靠的人，人生會順遂省力許多。',
  },
  乙: {
    archetype: '藤蘿蘭蕙・溫潤韌性型',
    keywords: ['外柔內剛', '洞察人心', '善於協調', '韌性極強'],
    coreTrait: '您表面看起來溫和親切、好相處，其實骨子裡有著極強的韌性與生命力，就像風吹不斷的青藤蘭草。您非常懂得觀察人情世故與環境氛圍，面對阻礙不會硬碰硬，而是能用柔和靈活的智慧繞過難關、默默達成目標。',
    strengths: '協調溝通力、美感品味與資源整合能力出眾，特別擅長經營長期客戶、內容創作、顧問服務與跨界合作，屬於細水長流、後勁十足的實力派。',
    interpersonal: '待人體貼細膩、很會替對方著想，在關係中容易給予滿滿的情緒價值；但也因為太顧慮別人的感受，常把委屈吞進自己肚子裡。',
    blindSpot: '容易因為心軟、顧面子而答應超出自己負荷的請託，或在多方考量下顯得猶豫不決；替自己立下清楚的底線與界線，您的福氣與財氣會立刻凝聚起來。',
  },
  丙: {
    archetype: '朝陽烈日・明朗熱情型',
    keywords: ['光明磊落', '熱情慷慨', '感染力強', '急公好義'],
    coreTrait: '您的內在像太陽一樣明朗坦率，心裡藏不住陰暗彎繞，對待世界總是帶著真誠與熱度。您很有正義感與分享欲，看見別人有困難常忍不住伸出援手，走到哪裡都能自然帶動氣氛、照亮身邊的人。',
    strengths: '個人魅力、舞台表現力與號召力極強，非常適合品牌經營、業務推廣、教學分享與創意引領；只要方向對了，往往能快速打開知名度並吸引貴人與機會。',
    interpersonal: '重情重義、大方不計較，對家人與朋友付出時總是毫不保留；情緒來得快也去得快，過了就不記仇，是最容易交心的真性情。',
    blindSpot: '容易因為一時熱血或太快相信人而吃虧，做事偶爾講求速度、少了點停下來細看條款的耐心；遇大事前先冷靜沉澱一晚，就能避開大半的破財與小人陷阱。',
  },
  丁: {
    archetype: '星火明燈・細膩洞察型',
    keywords: ['外靜內熱', '思慮周密', '重情長情', '直覺敏銳'],
    coreTrait: '您的氣質如黑夜裡溫潤沉靜的明燈，外表看似低調斯文，內心卻有非常鮮明的想法、熱忱與原則。您的觀察力與直覺特別敏銳，別人沒注意到的語氣變化與細節漏洞，往往一眼就能看穿，屬於極有內涵的深思型人才。',
    strengths: '專注力、美學眼光、策劃分析與深耕專業的能力非常出色，能把一門學問或一項事業打磨到極致，是靠真本事與好口碑贏得長久敬重的類型。',
    interpersonal: '慢熱卻非常重情義，一旦把對方放進心裡，便會默默付出、長久守護；您不愛無意義的客套應酬，更看重靈魂同頻與言行一致的真誠。',
    blindSpot: '內心戲偏多、容易替在意的人事物過度操心，有時也因心太軟而被人情綁架；記得把寶貴的心力留給真正珍惜您的人，別替不值得的事反覆內耗。',
  },
  戊: {
    archetype: '巍峨高山・厚重信實型',
    keywords: ['沉穩可靠', '一諾千金', '包容大度', '抗壓極強'],
    coreTrait: '您給人的第一印象就像沉穩厚實的大山，不愛浮誇張揚，卻自帶讓人安心的份量感。您最看重信用與踏實，說出口的話一定算數，面對突發風波時往往比旁人更能沉住氣，是家庭與團隊裡最穩固的壓艙石。',
    strengths: '統籌管理、資產守成、長期佈局與建立口碑的能力極佳，適合實體經營、財務規劃、管理決策與任何需要高度信任的專業領域，越到中晚年越見厚積薄發。',
    interpersonal: '包容度高、不愛斤斤計較，對身邊人展現的是行動上的照顧而非花言巧語；但也因為太習慣默默承擔，常讓人誤以為您永遠不會累。',
    blindSpot: '行事節奏較穩重，面對環境快速變化時偶爾轉身偏慢，且對熟悉的人容易過度信任；保持對新資訊的敏銳度、並在合夥財務上維持書面防線，根基便穩如泰山。',
  },
  己: {
    archetype: '沃野田園・務實滋養型',
    keywords: ['細心務實', '包容圓融', '擅長打理', '內斂有謀'],
    coreTrait: '您的氣質溫潤包容，像能孕育萬物的沃土，懂得照顧細節也善於體貼人心。您不愛搶鋒頭，卻很有自己的盤算與執行力，能把雜亂無章的事情一點一滴理出頭緒，在不動聲色中把生活與事業打理得井井有條。',
    strengths: '精算細節、危機處理、客戶服務、幕後操盤與長期積累的能力非常突出，極具務實生財的本領，懂得把每一分資源都花在刀口上。',
    interpersonal: '溫和好溝通、懂得給別人留台階，是大家遇到煩心事時最愛找來傾訴的對象；在感情與家庭中非常願意付出與包容。',
    blindSpot: '容易因為想得太細、顧慮太多而讓自己精神緊繃，或把太多瑣事全攬在身上；學會抓大放小、該放手時果斷放手，格局會立刻寬廣一個層次。',
  },
  庚: {
    archetype: '精鋼利刃・果斷執行型',
    keywords: ['講義氣', '效率極高', '是非分明', '魄力十足'],
    coreTrait: '您天生帶著精鋼般的俐落與魄力，看事情直指核心、不愛拖泥帶水。您是非分明、極重義氣，朋友有難往往第一個站出來相挺；面對困難與競爭從不退縮，反而越是硬仗越能激發出您驚人的執行力與決斷力。',
    strengths: '危機拆解、談判收口、開疆闢土與制度整頓的能力一流，能快速把混亂局面理清並做出果斷取捨，是非常適合獨當一面的實戰強者。',
    interpersonal: '直來直往、心口如一，對待自己在乎的人其實非常護短且大方；只不過有時講話太過直接，明明是好意提醒，卻容易被心細的人誤解成太嚴厲。',
    blindSpot: '容易因求好心切而給自己和身邊人過大壓力，也忌諱在情緒上頭時說出過重的話；懂得剛中帶柔、在堅定原則之外多添三分溫和語氣，貴人與財運會雙雙倍增。',
  },
  辛: {
    archetype: '珠玉精金・精緻敏銳型',
    keywords: ['品位出眾', '思維精準', '自尊心強', '外雅內剛'],
    coreTrait: '您如經過細細雕琢的珠玉珍寶，對生活質感、專業標準與人品格調都有極高要求，絕不肯將就敷衍。您思維清冷精準、反應極快，能迅速看出人事物的核心價值與潛在瑕疵，自帶一股優雅而不容輕視的氣場。',
    strengths: '精準分析、美學鑑賞、品牌定位、專業顧問與高價值服務能力極強，特別適合走精緻高端路線，靠獨到眼光與高質感作品贏得市場青睞。',
    interpersonal: '重視禮節與邊界感，待人客氣有分寸，不會輕易敞開心扉；但對於真正認可的知己與伴侶，會展現出極度細膩體貼的一面。',
    blindSpot: '自尊心細膩敏感、極在乎口碑與他人評價，有時容易因過度追求完美而對自己過於苛刻；學會接納過程中的不完美、別把旁人的無心之言放在心上，內心會更自在從容。',
  },
  壬: {
    archetype: '江河大海・格局通達型',
    keywords: ['胸懷寬廣', '聰明靈活', '善於借勢', '眼界開闊'],
    coreTrait: '您的氣度宛如奔流不息的江河，眼界開闊、思維跳躍，不喜歡被僵化死板的框框束縛。您天資聰穎、適應力與學習力極強，面對瞬息萬變的環境總能比別人更快嗅到新趨勢，懂得順勢而為、把危機化作轉機。',
    strengths: '跨界整合、商業嗅覺、人脈串聯、企劃佈局與大格局運籌能力非常出色，適合流通貿易、資訊整合、品牌拓展與多元事業經營，越開放的舞台越能發揮長才。',
    interpersonal: '大方隨和、人緣極佳，與三教九流都能自然聊得來，不愛計較小節；在感情裡喜歡輕鬆有趣、彼此都能共同成長的互動節奏。',
    blindSpot: '點子太多時容易分散焦點，或因為太重義氣、手面寬鬆而讓資金不知不覺流出；只要替自己設好明確的核心目標與財務紀律，就能匯聚江海成大財。',
  },
  癸: {
    archetype: '甘霖朝露・靈慧溫柔型',
    keywords: ['心思細膩', '靈感豐富', '善解人意', '謀定後動'],
    coreTrait: '您如滋潤萬物的春雨朝露，氣質沉靜優雅、充滿靈性與想像力。您不愛與人正面爭搶，卻有著極為深沉的洞察力與感受力，總能在安靜觀察之中看懂局勢走向，用最溫柔不著痕跡的方式影響身邊的人。',
    strengths: '深度策劃、文化藝術、療癒陪伴、研發分析與精準預判的能力相當突出，懂得「以柔克剛、謀定後動」，往往能靠獨到智慧在關鍵處四兩撥千斤。',
    interpersonal: '溫柔體貼、同理心極強，很容易讓人卸下心防；但在親密關係裡較缺乏安全感，渴望被真正理解、被穩穩放在心上。',
    blindSpot: '情緒容易受外在環境與他人磁場影響，想太多時容易自我懷疑或拖延行動；多給自己穩定的生活節律、挑對磁場相生的環境與數字，內心定下來後實力會非常驚人。',
  },
};

// =====================================================================
// 二、五行動態調頻實務指引（現代生活版：正色・方位・日常節律）
// =====================================================================
const EL_PRACTICAL_GUIDE = {
  木: {
    colorName: '青綠正色（木）',
    dir: '正東、東南',
    habit: '辦公桌或客廳放一盆常青小植栽，每天抽空散步伸展、多親近自然光與綠意，能幫您把卡住的思緒與壓力溫和順開。',
    mindset: '重點在於「穩步扎根、向上成長」，不必急著一天看到結果，把專業與可靠人脈一點一滴累積起來，後面自然越走越順。',
  },
  火: {
    colorName: '朱紅暖色（火）',
    dir: '正南',
    habit: '保持居家與工作環境明亮溫暖，白天多曬點溫和陽光、喝杯溫熱好茶，重要場合可點綴棗紅或暖橘配件提振氣場。',
    mindset: '重點在於「明朗表達、主動展現」，把原本放在心裡的好想法大方說出來、做出來，貴人與好機會才會更快看見您。',
  },
  土: {
    colorName: '大地明黃（土）',
    dir: '東北、西南、中宮',
    habit: '把作息與三餐顧穩，居家與桌面多用溫潤米白、原木大地色系或陶瓷器皿，最能幫您定心聚氣、守住財流。',
    mindset: '重點在於「固本守信、穩紮穩打」，先把既有的現金流、核心客戶與生活基本盤穩住，再談向外擴張，心裡最踏實。',
  },
  金: {
    colorName: '月白鎏金（金）',
    dir: '正西、西北',
    habit: '定期整理桌面、手機訊息與帳目，配件可適度選用銀白、香檳金或俐落金屬質感，讓決斷更果斷清明。',
    mindset: '重點在於「立明界線、果斷取捨」，把消耗時間卻沒有實質回報的瑣事果斷精簡，把精力留給真正重要的目標。',
  },
  水: {
    colorName: '玄青深藍（水）',
    dir: '正北',
    habit: '每天喝足溫水、替自己留十分鐘安靜獨處，聽點輕柔古琴或流水聲，搭配深藍或墨黑系隨身小物沉澱浮躁。',
    mindset: '重點在於「以柔克剛、謀定後動」，面對外界催促先沉住氣看清全貌，不急著硬碰硬，靈活借勢往往事半功倍。',
  },
};

// =====================================================================
// 三、切身數字類別寫實場景說明
// =====================================================================
const NUMBER_TYPE_SCENE = {
  phone: {
    field: '日常聯絡、業務洽談與人脈往來',
    goodEffect: '在平時的通話、訊息報價、客戶互動與人脈串聯上，能穩定替您累積信任感，讓好互動更容易轉化成實際成交。',
    warnEffect: '在每天高頻使用下，容易無形中放大溝通誤解、無效忙碌、是非牽扯或信任錯付，談重要條件與金錢往來更要加倍把關。',
    selfTestTip: '如果您正打算換門號或辦工作專線，可以直接把候選號碼輸入本系統反覆比對，優先鎖定 84 分以上的良善組合。',
  },
  door: {
    field: '居家休養、家庭氛圍與店鋪來客營運',
    goodEffect: '能為居住或營業空間帶來安穩的聚氣支撐，在家睡得更安穩、存得住錢，店面也更容易留住熟客與好口碑。',
    warnEffect: '代表空間五行與您的先天磁場略有拉扯，居家容易覺得瑣事偏雜或睡眠偏淺，店面則要多留意固定開銷控管與人手穩定。',
    selfTestTip: '門牌屬固定空間磁場，先照下方的「五行通關正色與方位」於玄關或客廳微調即可；若未來搬家或展店，可直接先用本系統試算。',
  },
  plate: {
    field: '日常通勤、拜訪客戶與外出拓展',
    goodEffect: '代表外出奔走相對順心，拜訪客戶或跨區跑業務時更容易遇見好契機，把奔波轉成實質收穫。',
    warnEffect: '提醒開車騎車務必預留充裕時間、切忌趕路搶快，外出談事也建議出發前再確認一次約定細節。',
    selfTestTip: '車內可放一點下方建議的五行正色小物或香氛調和；日後換車選牌時，直接把候選四碼輸入系統就能挑出高分好牌。',
  },
  account: {
    field: '收款結算、存款留存與公司帳務往來',
    goodEffect: '有助於資金流向清楚、利潤留得住，能幫您把辛苦賺進來的錢穩穩存下來，減少莫名的計畫外破費。',
    warnEffect: '提醒這個帳戶或編碼較容易「左手進、右手出」或暗藏破耗風險，建議將儲蓄與日常消費分開，大筆轉帳前再三核對。',
    selfTestTip: '可以把手邊幾個常用帳戶的尾碼輸入系統比對，挑分數最高的那一個當成主力儲蓄專戶。',
  },
  custom: {
    field: '長期陪伴您運作的專屬編號、契約或工作代號',
    goodEffect: '這組切身數字與您的先天五行配合得不錯，能讓相關事務推進得更順手、少走彎路。',
    warnEffect: '這組數字與您的先天五行存在磨合，處理相關事務宜放慢半拍、加強條款覆核，並善用通關正色柔化。',
    selfTestTip: '您隨時可以在本系統切換比對其他切身數字，優先讓高分組合承載最重要的事務。',
  },
};

// =====================================================================
// 四、流月十神引動 × 四維現代白話專業語庫（抉擇・事業・財運・感情）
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
// 輔助：流月五行生剋無漏洞動態說明（連動五點位生剋＋當月動態扶抑）
// =====================================================================
function describeMonthElementFlow(activeMonth, coreEl) {
  const rel = activeMonth.monthCoreRel || getElRelation(coreEl, activeMonth.branchEl);
  const fuyi = activeMonth.fuyi;
  let tone = '整體呈現平和推進的節奏';

  if (rel.code === 'resource') {
    tone = `與您的先天主氣形成「${activeMonth.branchEl}生${coreEl}」的相生滋養，屬於貴人助力充足、辦事順手的月份`;
  } else if (rel.code === 'wealth') {
    tone = `與您的先天主氣構成「${coreEl}剋${activeMonth.branchEl}・我剋為財」格局，非常有利於務實談判與進帳收成`;
  } else if (rel.code === 'same') {
    tone = `與您的先天主氣同氣比和，底氣穩固、適合把既定計畫紮實落地`;
  } else if (rel.code === 'power') {
    tone = `對您的先天主氣形成「${activeMonth.branchEl}剋${coreEl}」的外在壓力，提醒您凡事多留三分緩衝、切忌硬碰硬與衝動簽約`;
  } else {
    tone = `偏向「${coreEl}生${activeMonth.branchEl}」的能量輸出月，利於表現才華，惟須拿捏體力與回收節奏`;
  }

  return `本月地支「${activeMonth.branch}（${activeMonth.branchEl}）」主導大環境氣場，${tone}；當月動態扶抑最喜【${fuyi.primaryNeedEl}】行調和。`;
}

// =====================================================================
// 五、產出完整三維詳批報告（零技術外洩・性格豐滿・五行生剋篤定清晰）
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
  const stats = numberAnalysis.scientificStats;
  const mainP = numberAnalysis.mainPalaceMeta;
  const natalGuide = EL_PRACTICAL_GUIDE[yearSynergy.bridgeEl] || EL_PRACTICAL_GUIDE['土'];
  const monthGuide = EL_PRACTICAL_GUIDE[activeMonth.fuyi.primaryNeedEl] || EL_PRACTICAL_GUIDE['土'];

  // 1. 頂部核心方向定調
  const combinedScore = Math.round(avgScore * 0.55 + yearSynergy.score * 0.45);
  let masterDirection = '穩健蓄勢・步步為營';
  if (yearSynergy.score < 64) masterDirection = '化剋調頻・守正防損';
  else if (combinedScore >= 85) masterDirection = '五行共振・順勢成局';
  else if (combinedScore >= 78) masterDirection = '氣場明朗・穩進可成';
  else if (combinedScore >= 71) masterDirection = '動靜兼修・守正避險';
  else masterDirection = '固本調頻・以靜制動';

  const executiveSummary = `針對您的【${numberAnalysis.typeMeta.label}：${numberAnalysis.cleanDigits}】，洛書空間定位落於【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${mainP.el}）】，依正統五行生剋原理判定為【${yearSynergy.principleLabel}】，綜合評分「${yearSynergy.score} 分（${yearSynergy.grade}）」，結論為【${yearSynergy.replaceVerdict.badge}】；對照公開萬年曆 ${year} 歲次「${yearObj.pillar}（${activeDayun.pillar}大運）」，全年度萬年曆運勢均分「${avgScore} 分」。`;

  // 2. 新增：本命性格特點深度解析（讓使用者非常有共鳴）
  const dmP = DAY_MASTER_PERSONALITY[bazi.dayMaster] || DAY_MASTER_PERSONALITY['甲'];
  const personalityNumberEffect = yearSynergy.replaceVerdict.code === 'replace'
    ? `對照這組【${numberAnalysis.typeMeta.label}】所帶來的「${yearSynergy.principleLabel}」壓力，特別容易觸發您內在的盲點——讓原本真誠重情的一面反而成為被有心人利用的破口，或讓您陷入過度操勞與莫名損耗，因此及早調頻或更換號碼，對保護您的心性與財富格外重要。`
    : `這組【${numberAnalysis.typeMeta.label}】與您的五行形成「${yearSynergy.principleLabel}」，能溫和托住您的天賦優勢、柔化內在盲點，讓您在處世與決策時更從容篤定，越用越能展現自己的好底蘊。`;

  const personalityProfile = {
    headline: `本命「${bazi.dayMaster}${bazi.dayMasterEl}」氣質：${dmP.archetype}`,
    keywords: dmP.keywords,
    climateNote: `出生月令氣候呈「${bazi.seasonClimate}」，形塑了您獨特的處世溫度與行動節奏。`,
    coreTrait: dmP.coreTrait,
    strengths: dmP.strengths,
    interpersonal: dmP.interpersonal,
    blindSpot: dmP.blindSpot,
    numberInteraction: personalityNumberEffect,
  };

  // 3. 客觀結構統計清單（零公式外洩，僅呈現高層次結構指標與方位）
  const structureAudit = [
    `受測編碼：【${numberAnalysis.typeMeta.label}】「${numberAnalysis.cleanDigits}」（有效樣本 ${stats.sampleLength} 碼）`,
    `洛書方位定位：【${mainP.num}・${mainP.gua}宮（${mainP.dir}・五行屬${mainP.el}）】，主司「${mainP.domain}」`,
    `五行生剋原理：【${yearSynergy.principleLabel}】｜綜合評分 ${yearSynergy.score} 分（${yearSynergy.grade}）`,
    `陰陽結構均衡度：${stats.yinYangBalance}%（陽性頻率 ${stats.oddPct}% ： 陰性頻率 ${stats.evenPct}%）`,
    `五行維度覆蓋率：${stats.elCoveragePct}%（涵蓋 ${stats.coveredElCount}/5 種五行維度）`,
    `九宮空間覆蓋率：${stats.palaceCoveragePct}%（涵蓋 ${stats.activePalaceCount}/9 個方位維度）｜結構穩定係數 ${stats.stabilityIndex} 分`,
  ];

  // 4. 切身數字深度解讀（核心聚焦五行生剋原理、洛書方位與生活場景，絕不洩漏算式）
  const oddEvenNote = numberAnalysis.oddCount > numberAnalysis.evenCount
    ? `整體結構偏主動進取（陰陽均衡度 ${stats.yinYangBalance}%），推進事情明快有效率，提醒自己溝通時語氣放柔三分更得人和。`
    : numberAnalysis.evenCount > numberAnalysis.oddCount
      ? `整體結構偏細膩穩健（陰陽均衡度 ${stats.yinYangBalance}%），長於守成維護，看見明確良機時可以更果斷出手。`
      : `陰陽結構完全均衡（均衡度 100%），剛柔相濟、動靜合宜，是相當耐用的長期配置。`;

  const numberStructureReport = {
    headline: `洛書主定位【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${mainP.el}）】`,
    principleLabel: yearSynergy.principleLabel,
    principleExplain: yearSynergy.principleExplain,
    replaceVerdict: yearSynergy.replaceVerdict,
    helpAreas: yearSynergy.helpAreas,
    watchOutPoint: yearSynergy.watchOutPoint,
    scientificStats: stats,
    palaceBody: `從客觀結構與洛書方位來看，這組【${numberAnalysis.typeMeta.label}】結構穩定係數為 ${stats.stabilityIndex} 分，五行維度覆蓋率 ${stats.elCoveragePct}%、九宮方位覆蓋率 ${stats.palaceCoveragePct}%。其核心氣場聚於洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・屬${mainP.el}）】，主司「${mainP.domain}（${mainP.role}）」。`,
    sceneImpact: `落在「${typeScene.field}」的日常場景裡，${yearSynergy.score >= 76 ? typeScene.goodEffect : typeScene.warnEffect} ${oddEvenNote}`,
  };

  // 5. 五行通關調頻解法（落地可執行，不揭露任何算式）
  const scientificSolution = {
    bridgeEl: yearSynergy.bridgeEl,
    logic: yearSynergy.solutionLogic,
    steps: [
      `【日常正色調頻】在服飾、手機殼、桌面小物或隨身皮夾適量搭配「${natalGuide.colorName}」，用最自然的方式長期溫和調氣。`,
      `【空間與方位借力】重要洽談、辦公座位或日常納氣方位，優先取「${natalGuide.dir}」方，呼應通關與順運磁場。`,
      `【日常節律調養】${natalGuide.habit}`,
      `【心態與行動心法】${natalGuide.mindset}`,
    ],
    selfTestTip: typeScene.selfTestTip,
    needManualUpgrade: yearSynergy.needManualUpgrade,
  };

  // 6. 一生八步大運節奏總評
  const sortedDecades = [...lifetimeDayun].sort((a, b) => b.score - a.score);
  const peakDecades = sortedDecades.slice(0, 2);
  const steadyDecade = sortedDecades[sortedDecades.length - 1];
  const currentDecade = lifetimeDayun.find((d) => d.isCurrent) || lifetimeDayun[0];

  const lifetimeDayunOverview = {
    summary: `綜觀您一生八步大運的五行生剋流轉，人生最舒展、最適合放大格局與累積資產的黃金十年落於【${peakDecades.map((d) => `${d.pillar}運（${d.age}・${d.yearsRange}）`).join('】與【')}】；相對偏向修整與練內功的階段在【${steadyDecade.pillar}運（${steadyDecade.age}・${steadyDecade.yearsRange}）】，貴在提前固本、降槓桿，穩紮穩打就能安然跨越。`,
    currentFocus: currentDecade
      ? `您目前正走在【${currentDecade.pillar}大運（${currentDecade.age}・${currentDecade.yearsRange}）】，這十年的核心節奏是「${currentDecade.fuyiMode}」，最宜以【${currentDecade.primaryNeedEl}】行貫穿事業與生活主軸。`
      : '',
  };

  // 7. 公開萬年曆年度總覽
  const yearStemRel = getElRelation(bazi.dayMasterEl, yearObj.stemEl);
  const yearBranchRel = getElRelation(bazi.dayMasterEl, yearObj.branchEl);
  const yearBranchHits = (yearAnalysis.yearInteractions?.branchItems || [])
    .filter((it) => it.text.includes('流年'))
    .slice(0, 4);

  const isPastYear = year < systemData.currentYear;
  const isFutureYear = year > systemData.currentYear;

  const baziDynamicOverview = {
    headline: `${year} 年（${yearObj.pillar}）公開萬年曆五行定調：${yearFuyi.fuyiMode}`,
    yearShengKe: `依公開萬年曆，${year} 歲次「${yearObj.pillar}（肖${yearObj.zodiac}）」天干「${yearObj.stem}（${yearObj.stemEl}）」對日主形成【${yearStemRel.label}（${yearObj.tenGod}）】，地支「${yearObj.branch}（${yearObj.branchEl}）」形成【${yearBranchRel.label}（${yearBranchRel.role}）】，與【${activeDayun.pillar}大運】交會後，當年度宜採【${yearFuyi.fuyiMode}】，優先借重【${yearFuyi.primaryNeedEl}】行順勢推進。`,
  };

  const yearOverview = {
    title: `${year} 歲次「${yearObj.pillar}（肖${yearObj.zodiac}）」公開萬年曆年度定位`,
    modeHint: isPastYear
      ? `【歷史回溯驗證】您正回顧 ${year} 年（${yearObj.pillar}），可以對照當年的真實經歷，親自檢驗萬年曆五行生剋起伏的準確度。`
      : isFutureYear
        ? `【未來趨勢超前部署】您正前瞻 ${year} 年（${yearObj.pillar}），可以提前把大事排在旺運月、在留意月先做好風險預留。`
        : `【當年度即時推演】您正檢視 ${year} 當年（${yearObj.pillar}），點選上方萬年曆任一月份，就能立即展開該月四維詳解。`,
    summary: `${year} 年流年天干透出【${yearObj.tenGod}（${yearObj.stemEl}）】、地支【${yearObj.branch}（${yearObj.branchEl}）】承接【${activeDayun.pillar}大運】。全年十二流月平均指數為 ${avgScore} 分，氣場最旺的三個黃金月份是【${bestMonths.map((m) => `${m.monthLabel}${m.pillar}（${m.overallScore}分）`).join('、')}】，最適合安排簽約、擴展、求財與重要決定；節奏偏緊須守成的月份是【${cautionMonths.map((m) => `${m.monthLabel}${m.pillar}（${m.overallScore}分）`).join('、')}】，凡事放慢半拍、避開衝動決策最穩妥。`,
    interactionsNote: yearBranchHits.length > 0
      ? `本年度流年與原局大運產生的重點地支牽動：${yearBranchHits.map((x) => `${x.tag}（${x.text}）`).join('；')}。`
      : '本年度流年與原局地支沒有劇烈沖激，屬於可以按部就班、穩穩推進計畫的平穩年份。',
  };

  // 8. 選定流月：四維一體深度拆解（與五點位生剋及號碼狀態完全同步）
  const mTG = TENGOD_MONTHLY_NARRATIVE[activeMonth.tenGod] || TENGOD_MONTHLY_NARRATIVE['正印'];
  const mFuyi = activeMonth.fuyi;
  const mFlowText = describeMonthElementFlow(activeMonth, yearSynergy.coreEl);

  const spouseNote = activeMonth.isSpouseHe
    ? `加上本月地支「${activeMonth.branch}」與您的本命夫妻宮形成【地支六合】，情感溫度與人和默契明顯加分，很適合化解誤會或推進關係共識。`
    : activeMonth.isSpouseChong
      ? `惟本月地支「${activeMonth.branch}」與您的本命夫妻宮呈【地支相沖】，情緒張力比平時明顯，多留三分傾聽與包容、切忌一時衝動說重話。`
      : `本月地支「${activeMonth.branch}」與本命夫妻宮平和無沖，重在維持日常細水長流的真誠互動。`;

  const wealthExtra = yearSynergy.score < 68
    ? `特別提醒：因目前使用的【${numberAnalysis.typeMeta.label}】屬「${yearSynergy.principleLabel}」相剋結構，本月凡涉及合夥投資、借貸擔保或大額支出務必格外謹慎，守住現金流為第一優先。`
    : activeMonth.wealthScore >= 78
      ? `結合本月「${activeMonth.pillar}」五行流轉與您良善的長期配置，適合推進報價、回收應收款與檢視穩健理財，並將盈餘保留三成以上作長期儲備。`
      : `本月財務以「守成與核帳」為最高原則，暫緩高風險加碼與人情借貸，把錢留在自己身邊最安心。`;

  const monthlyFourDomains = {
    monthTitle: `${year} 年 ${activeMonth.monthLabel}（${activeMonth.pillar}・約國曆 ${activeMonth.solarHint}）`,
    monthTheme: `${mTG.theme} ｜ ${activeMonth.posture}`,
    overallScore: activeMonth.overallScore,
    badge: activeMonth.badge,
    fuyiSummary: `依公開萬年曆，本月干支為「${activeMonth.pillar}（天干${activeMonth.stemEl}・${activeMonth.tenGod}／地支${activeMonth.branchEl}）」。${mFlowText}`,
    domains: [
      {
        key: 'choice',
        title: '一、抉擇進退',
        score: activeMonth.choiceScore,
        tag: activeMonth.posture,
        body: `${mTG.choice} ${mFlowText} 面對重要取捨時，請優先挑能讓您「${mFuyi.fuyiCode === 'support' ? '先穩住自身底氣、借力貴人' : mFuyi.fuyiCode === 'restrain' ? '把成果展現出來、順利變現' : '保持平衡、不走極端'}」的方案。`,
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
        tag: activeMonth.wealthScore >= 82 ? '聚財順暢' : activeMonth.wealthScore >= 73 ? '平穩控管' : '嚴防破耗',
        body: `${mTG.wealth} ${wealthExtra}`,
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
      `當月順運抓手：本月最喜【${mFuyi.primaryNeedEl}】行，日常善用「${monthGuide.colorName}」與「${monthGuide.dir}」方吉位。`,
      `切身數字提醒：本組【${numberAnalysis.typeMeta.label}】判定為「${yearSynergy.replaceVerdict.badge}」（${yearSynergy.principleLabel}），本月推進要事時${yearSynergy.score >= 80 ? '放心順勢執行即可。' : `務必多一道書面把關，並以「${natalGuide.colorName}」居中通關柔化。`}`,
      `身心留白建議：${monthGuide.habit}`,
    ],
  };

  // 9. 分享圖卡精華短句（零公式洩漏，僅在付費解鎖後才提供下載）與溫潤定心結語
  const shareTakeaway = `洛書【${mainP.num}・${mainP.gua}宮（${mainP.dir}・${mainP.el}）】，${yearSynergy.principleLabel}・${yearSynergy.replaceVerdict.badge}；${year} 年把握${bestMonths.slice(0, 2).map((m) => m.monthLabel).join('、')}順勢成局。`;

  const warmClosing = pickBySeed([
    '懂自己的性格底蘊，看清五行生剋的大方向，再配合公開萬年曆的四季流轉順勢借力；相生者安心守福、相剋者及早化險，便能真正做到萬事不求人、人生不迷路。',
    '真正的數理智慧從不製造無謂焦慮，而是讓您在每一年、每一個月走進不同節氣之前，先看清腳下的路與身邊磁場的生剋；願這份全維詳盤，陪您走得篤定、溫潤而長遠。',
    '歲月流轉本有高低起伏，懂得替日常磁場做好五行平衡與通關，進則有據、守則有度，日日皆是安穩向前的好光景。',
  ], seed);

  return {
    masterDirection,
    combinedScore,
    executiveSummary,
    personalityProfile,
    structureAudit,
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
// 六、一鍵匯出純文字完整全維詳批底稿（僅供付費解鎖貴賓保存，零公式外洩）
// =====================================================================
export function formatPerpetualTextReport(systemData, report) {
  if (!systemData || !report) return '';
  const { bazi, numberAnalysis, lifetimeDayun, yearAnalysis } = systemData;
  const rv = report.numberStructureReport.replaceVerdict;
  const mainP = numberAnalysis.mainPalaceMeta;
  const pp = report.personalityProfile;

  const lines = [
    '【品心美學・動態萬年曆三維科學數理全維詳盤】',
    `陽曆（國曆）：${bazi.solarBirthFull}｜陰曆（農曆）：${bazi.lunarBirthFull}（屬${bazi.zodiac}）`,
    `本命四柱：${bazi.pillars.map((p) => `${p.stem}${p.branch}`).join('  ')}｜日主：${bazi.dayMaster}${bazi.dayMasterEl}`,
    `受測對象：【${numberAnalysis.typeMeta.label}】${numberAnalysis.cleanDigits}（洛書 ${mainP.num}・${mainP.gua}宮・${mainP.dir}・屬${mainP.el}）`,
    `檢視年度：${yearAnalysis.year} 年（${yearAnalysis.yearObj.pillar}）｜所屬大運：${yearAnalysis.activeDayun.pillar}（${yearAnalysis.activeDayun.age}）`,
    `五行生剋原理：${yearAnalysis.yearSynergy.principleLabel}`,
    `是否需要更換：${rv.badge}（綜合評分 ${yearAnalysis.yearSynergy.score} 分）`,
    '====================================',
    '【一、五行生剋原理・是否更換與具體影響】',
    rv.title,
    rv.desc,
    ...report.numberStructureReport.helpAreas.map((h) => `・${h.title}：${h.desc}`),
    `・特別留意：${report.numberStructureReport.watchOutPoint}`,
    '',
    '【二、本命性格特點深度解析】',
    `${pp.headline}（特質關鍵字：${pp.keywords.join('・')}）`,
    `・核心氣質：${pp.coreTrait}`,
    `・天賦優勢：${pp.strengths}`,
    `・處世情感：${pp.interpersonal}`,
    `・內在盲點：${pp.blindSpot}`,
    `・號碼對心性的影響：${pp.numberInteraction}`,
    '',
    '【三、五行通關調頻解法】',
    report.scientificSolution.logic,
    ...report.scientificSolution.steps.map((s) => `・${s}`),
    '',
    '【四、客觀結構統計與洛書方位摘要】',
    ...report.structureAudit.map((l) => `・${l}`),
    report.numberStructureReport.palaceBody,
    report.numberStructureReport.sceneImpact,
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
