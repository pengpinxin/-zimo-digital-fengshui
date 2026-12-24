'use client';
import { useState, useEffect } from 'react';

const META_PIXEL_ID = '2001571467480785';

// 12 項服務完整專屬宣傳文案資料庫（四大數字配置＋八大測算擇日）
const SERVICE_CATALOG = {
  // === 四大紫墨科學數字美學 ===
  phone: {
    id: 'service-phone',
    path: '/phone',
    category: '紫墨科學數字美學',
    name: '手機數字配置',
    subtitle: '以數調氣 ・ 隨身磁場平衡',
    price: 1680,
    isBazi: false,
    lead: '手機號碼是現代人每天聯繫人脈、洽談事業與收發訊息最頻繁的隨身數字。紫墨老師以「科學和數合五行」為核心邏輯，絕非民間單看手機尾數或表面拆字，而是完整解析整串 10 碼數字結構，對照您的生辰五行進行生旺與平衡配置。',
    highlights: [
      '整串數字科學和數結構深層解析，非坊間片面看尾數',
      '嚴密對照您個人的生辰五行屬性，調校專屬正向磁場',
      '輔助思緒清明、人際溝通信任感與日常商務順暢度',
      '由紫墨老師本人人工審核把關，提供明確挑選與配置建議',
    ],
    process: [
      '請先向電信業者查詢並初步挑選出您喜歡的 3～5 組候選號碼。',
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫您的「出生年月日時（國曆／農曆請註明）」、現有門號與候選號碼。',
      '老師完成人工科學和數與五行核對後，將以完整文字報告寄至您的電子信箱（若原生號碼本身已高度契合平衡，無須更換，仍收取專業鑑定分析費用）。',
    ],
    remarkTemplate: '【手機數字配置】生辰：國曆____年__月__日 __時（男/女）｜現有號碼：____ ｜ 候選號碼（3～5組）：____',
  },
  car: {
    id: 'service-car',
    path: '/car',
    category: '紫墨科學數字美學',
    name: '車牌數字配置',
    subtitle: '合五行校準 ・ 出行平順安穩',
    price: 1880,
    isBazi: false,
    lead: '車輛承載著您與家人的日常通勤、商務奔波與旅途平安。紫墨老師跳脫坊間只論諧音忌諱的做法，透過「科學和數合五行」全面檢視車牌英數結構，對照主要駕駛者之自身五行進行精準校準，讓行車磁場沉穩和諧、出入平順。',
    highlights: [
      '兼顧車牌完整數字與編碼和數結構，拒絕流於諧音迷信',
      '對照主要駕駛者生辰五行，挑選生旺、安定心神的理想組合',
      '適用新車領牌、二手車換牌與既有用車車牌磁場體檢',
      '由紫墨老師親自人工核對把關，提供完整文字解析報告',
    ],
    process: [
      '請先至監理服務網或車行初步選出 3～5 組您有意願申請的候選車牌號碼。',
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫主要駕駛者「出生年月日時」與候選車牌。',
      '老師完成人工和數解析後寄出文字報告（若既有車牌本身結構已契合平衡，無須更換，仍收取專業鑑定分析費用）。',
    ],
    remarkTemplate: '【車牌數字配置】主要駕駛生辰：國曆____年__月__日 __時（男/女）｜現有或候選車牌（3～5組）：____',
  },
  address: {
    id: 'service-address',
    path: '/address',
    category: '紫墨科學數字美學',
    name: '住址門牌配置',
    subtitle: '空間數理平衡 ・ 舒心居家氣場',
    price: 3680,
    isBazi: false,
    lead: '家是休養生息、凝聚家運的核心場域。無論是購屋挑戶、租屋選址，或檢視現有住家環境磁場，紫墨老師以「科學和數合五行」解析門牌巷弄樓層與室號結構，結合屋主或核心居住者之五行屬性，替您篩選最能養心聚氣的舒心居所。',
    highlights: [
      '完整核算住址巷、弄、號、樓層與戶別之科學和數氣場',
      '合參主要居住者之自身五行，評估相生相旺與空間安定度',
      '適用買房簽約前把關、租屋多間比較與既有住宅磁場診斷',
      '提供清楚具體的優先排序建議與空間五行色彩調和方向',
    ],
    process: [
      '請整理您目前考慮中的 3～5 處候選完整住址（含巷弄、號、樓層），或提供現有住址進行評估。',
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫主要居住者「出生年月日時」與完整門牌地址。',
      '老師人工深度推演後寄出完整文字報告，依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【住址門牌配置】屋主／居住者生辰：國曆____年__月__日 __時（男/女）｜候選或現有完整地址：____',
  },
  store: {
    id: 'service-store',
    path: '/store',
    category: '紫墨科學數字美學',
    name: '店鋪門牌配置',
    subtitle: '商業磁場佈局 ・ 穩健聚氣格局',
    price: 5680,
    isBazi: false,
    lead: '實體店面、工作室與公司辦公室的門牌數字，直接牽動商業空間的聚氣效應與經營節奏。紫墨老師以「科學和數合五行」深度剖析店鋪完整地址結構，結合負責人八字五行與行業特質，為您挑出最利於穩健發展、客源良性循環的商業據點。',
    highlights: [
      '專為實體門市、工作室、公司與商辦空間打造的深度數理評估',
      '合參負責人自身五行與行業屬性，篩選聚氣穩財之門牌結構',
      '適用創業拓點選址比較、租約簽訂前把關與現有店鋪磁場健檢',
      '附上商業空間五行色彩配置方向，輔助營造高信任感格局',
    ],
    process: [
      '請先整理您初步鎖定的 3～5 處候選店面／商辦完整地址與營業項目。',
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫負責人「出生年月日時」、行業別與候選地址。',
      '老師人工審慎推演後以完整文字報告寄至信箱，亦可備註需要紙本報告寄件。',
    ],
    remarkTemplate: '【店鋪門牌配置】負責人生辰：國曆____年__月__日 __時（男/女）｜行業別：____ ｜候選或現有完整地址：____',
  },

  // === 八大八字批算、數字占卜與正統擇日 ===
  divination: {
    id: 'service-divination',
    slug: 'divination',
    path: '/service/divination',
    category: '紫墨精準測數字',
    name: '數字占卜問事',
    subtitle: '家傳數理推演 ・ 單一事項指引',
    price: 680,
    isBazi: false,
    lead: '面對感情猶豫、工作去留、合作抉擇或突發困擾時，往往只缺一個看清局勢的清晰視角。紫墨老師十歲承襲家祖爺爺「精準測數字」數學推演絕學，透過您靜心默念問題時浮現的一組數字（或一長串數字），推演當下事件走向、潛在盲點與最務實的應對方向。',
    highlights: [
      '承襲家祖「精準測數字」正統數學推演，非坊間隨機抽籤',
      '聚焦您最在意的單一具體事項（感情、事業、合作、抉擇方向）',
      '直指問題核心與發展趨勢，提供清楚可落地的進退提醒',
      '一組數字或憑直覺寫下的一長串數字皆可起數推演',
    ],
    process: [
      '請找一處安靜片刻，心中專注默念「單一具體問題」，再憑直覺想出「一組數字或一長串數字」。',
      '點擊下方「立即選購並前往結帳」，於購物車備註欄寫下「想問什麼事」與「剛浮現的數字」。',
      '完成推演後以完整文字報告寄至信箱（或可備註正確收件地址選擇紙本寄件），並依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【數字占卜問事】問事內容：____ ｜ 數字（一組或長串皆可）：____',
  },
  annual: {
    id: 'service-annual',
    slug: 'annual',
    path: '/service/annual',
    category: '正統八字批算',
    name: '流年大運詳批',
    subtitle: '地支刑沖會合 ・ 掌握進退節奏',
    price: 1280,
    isBazi: true,
    lead: '命局是車，運勢是路；看懂眼前路況，才能該衝則衝、該守則守。本服務深入剖析您當前所行大運與近 1～3 年流年的地支刑沖會合聯動，明確指出事業、財務與人際的順勢發力期與避坑重點，陪您穩健掌握關鍵年份。',
    highlights: [
      '嚴格區分原局、大運與流年權重，非套用罐頭生肖運勢',
      '精細拆解近 1～3 年地支刑、沖、合、害對喜忌神的實際牽動',
      '明確標示年度機會點、財務進出節奏與人際情緒避坑提醒',
      '協助您提前安排轉職、投資、進修與重大計畫的時間軸',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫國曆出生年月日時與性別（若剛於本站排過免費八字將自動帶入）。',
      '亦可於備註補充近 1～3 年您最關注的計畫方向（如轉職、創業、買房等）。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【流年大運詳批】生辰：國曆____年__月__日 __時（男/女）｜近期關注重點：____',
  },
  love: {
    id: 'service-love',
    slug: 'love',
    path: '/service/love',
    category: '正統八字批算',
    name: '一生婚戀批算',
    subtitle: '夫妻宮深解 ・ 感情正緣指引',
    price: 1280,
    isBazi: true,
    lead: '感情的順遂，源於先看懂自己的情感底色與互動模式。本服務從八字原局夫妻宮、配偶星狀態與五行流通切入，深度解析您的正緣特質、感情相處盲點、容易反覆卡關的原因，以及大運流年中的重要婚戀與感情考驗年份。',
    highlights: [
      '深度剖析日支夫妻宮與原局配偶星強弱、喜忌互動關係',
      '梳理理想伴侶特質、適合的相處模式與避開消耗型關係的重點',
      '標示單身者正緣桃花旺年，與有伴侶者須留意的溝通磨合年份',
      '理性客觀、不危言聳聽，陪您經營長久安穩的情感關係',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫國曆出生年月日時與性別。',
      '可於備註簡述目前感情狀態（單身／交往中／已婚）以便報告更貼合現況。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【一生婚戀批算】生辰：國曆____年__月__日 __時（男/女）｜目前感情狀態：____',
  },
  career: {
    id: 'service-career',
    slug: 'career',
    path: '/service/career',
    category: '正統八字批算',
    name: '一生事業批算',
    subtitle: '格局定位 ・ 財路與職場時機',
    price: 1280,
    isBazi: true,
    lead: '選對跑道，努力才會翻倍。本服務依循正統八字格局、月令氣機與正偏財／官殺食傷結構，幫您看清天生最能發揮優勢的職業方向、適合受薪深耕或獨立創業、財富累積模式，以及職涯轉換與升遷佈局的黃金大運。',
    highlights: [
      '精準定位原局才華天賦，解析適合深耕的行業五行與職務角色',
      '拆解正財、偏財與印比結構，釐清最穩健的理財與生財路徑',
      '評估獨立創業、合夥經營或專業受薪的適配度與注意事項',
      '點出職場突破關鍵大運，避開盲目轉職與耗損資源的陷阱',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫國曆出生年月日時與性別。',
      '可於備註填寫目前從事行業或正在考慮的職涯選項。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【一生事業批算】生辰：國曆____年__月__日 __時（男/女）｜目前行業或規劃：____',
  },
  'bazi-full': {
    id: 'service-bazi-full',
    slug: 'bazi-full',
    path: '/service/bazi-full',
    category: '正統八字批算',
    name: '命格全盤批算',
    subtitle: '月令氣候 ・ 五行流通與喜用吉色',
    price: 1880,
    isBazi: true,
    lead: '本站最受歡迎的核心招牌詳批。跳脫坊間「數表面缺幾個五行就補什麼」的淺顯誤區，嚴格依循月令氣候、寒暖燥濕、調候通關與五行流通邏輯，全面剖析您的本命格局、性格底色、事業財運、婚戀情感，並精準定出專屬「個人五行喜用吉色」。',
    highlights: [
      '正統月令氣候、寒暖燥濕與五行流通總評，直探原局真喜用神',
      '一次涵蓋性格優勢盲點、事業財運格局、婚戀情感與健康調養方向',
      '明確提供終身適用的「個人五行生旺吉色」，日後挑畫、穿搭與居家佈置皆可依循',
      '附上近期流年大方向提醒，建立清晰篤定的人生座標',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫國曆出生年月日時與性別。',
      '若不確定準確時辰，可於備註說明大概出生時段以便老師交叉核對。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【命格全盤批算】生辰：國曆____年__月__日 __時（男/女）',
  },
  'open-date': {
    id: 'service-open-date',
    slug: 'open-date',
    path: '/service/open-date',
    category: '正統八字合參擇日',
    name: '八字選開業吉日',
    subtitle: '生旺財氣 ・ 避煞精選吉日吉時',
    price: 2680,
    isBazi: true,
    lead: '好的開始，能為事業定下穩健聚氣的第一步。有別於翻農民曆看通用黃道吉日，本服務以負責人八字原局與喜用五行為核心，嚴格避開沖剋本人年命日柱、歲破、月破與三煞等凶日，為您精選 3～5 個最旺財氣的上等開業吉日與開門吉時。',
    highlights: [
      '以負責人八字原局為本，量身篩選生旺財星與貴人氣場之日課',
      '嚴格避開沖剋負責人日柱、年命、歲破、月破與三煞凶神',
      '精選 3～5 個兼顧建除「開、成、滿」吉格的開業日期與吉時',
      '適用實體門市開幕、公司登記、工作室揭牌與官網正式啟動',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫負責人「國曆出生年月日時與性別」、行業別與「預計開業月份區間」。',
      '若有主要合夥人希望一併避開沖煞，亦可於備註附上合夥人生肖。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【八字選開業吉日】負責人生辰：國曆____年__月__日 __時（男/女）｜預計開業月份：____年__月｜行業別：____',
  },
  'life-dev': {
    id: 'service-life-dev',
    slug: 'life-dev',
    path: '/service/life-dev',
    category: '正統八字高階規劃',
    name: '人生發展批算',
    subtitle: '全盤總評 ・ 十年佈局與空間調頻',
    price: 2880,
    isBazi: true,
    lead: '專為想站高一層、為未來十年做好完整藍圖的貴賓設計。本服務整合「命格全盤深度總評」與「未來十年大運流年佈局」，並進一步結合品心美學獨有的五行色彩與空間環境調頻建議，從個人命格到日常居處，全方位助您穩步升級發展格局。',
    highlights: [
      '完整涵蓋原局月令氣候、五行流通、性格、事業財運與婚戀全盤總評',
      '深度規劃未來十年大運交替與逐年流年重點，明確掌握進退週期',
      '專屬定制「個人五行色彩、生活方位與居家／辦公空間調頻建議」',
      '最適合正值人生轉折點、企業主、創業者或欲進行長期規劃之貴賓',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫國曆出生年月日時與性別。',
      '歡迎於備註簡述您未來 3～10 年最想實現的目標，讓規劃建議更貼近實務。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【人生發展批算】生辰：國曆____年__月__日 __時（男/女）｜未來規劃目標：____',
  },
  'wedding-date': {
    id: 'service-wedding-date',
    slug: 'wedding-date',
    path: '/service/wedding-date',
    category: '正統八字合參擇日',
    name: '八字選婚嫁吉日',
    subtitle: '合參雙方八字 ・ 避父母沖煞吉課',
    price: 3280,
    isBazi: true,
    lead: '婚嫁是兩家喜結良緣的人生大事，絕不可草率只看農民曆「宜嫁娶」便定案。本服務嚴謹合參男女雙方八字，兼顧女命行嫁利月，並嚴格避開沖剋新人夫妻宮與「雙方父母生肖」的日子，為您精選 3～5 個圓滿和合的上等吉日與登記／迎娶吉時。',
    highlights: [
      '合參男女雙方八字原局，挑選合和助旺夫妻感情之良辰日課',
      '嚴格避開沖剋新人年命、夫妻宮，並同步避開「雙方父母生肖」沖煞',
      '兼顧現代需求，可指定優先篩選假日或特定月份區間（3～5 個吉日與吉時）',
      '適用結婚登記、訂婚文定、迎娶進房與宴客吉日規劃',
    ],
    process: [
      '點擊下方「立即選購並前往結帳」，於購物車備註欄填寫男女雙方國曆出生年月日時、預計婚期月份（是否限假日），以及雙方父母生肖。',
      '若希望同時區分「登記吉日」與「宴客／迎娶吉日」，請於備註一併說明。',
      '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。',
    ],
    remarkTemplate: '【八字選婚嫁吉日】男方生辰：____ ｜女方生辰：____ ｜雙方父母生肖：____ ｜預計婚期月份：____（是否限假日）',
  },
};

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

export default function ServiceLandingPage({ slug }) {
  const [cartCount, setCartCount] = useState(0);
  const service = SERVICE_CATALOG[slug];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('z_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCartCount(parsed.length);
      }
    } catch (e) {
      setCartCount(0);
    }

    if (typeof window === 'undefined') return;
    const allowedHosts = ['www.pengpinxin.com', 'pengpinxin.com'];
    if (!allowedHosts.includes(window.location.hostname)) return;

    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      if (!window._fbq) window._fbq = fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      window.fbq = fbq;
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
      window.fbq('init', META_PIXEL_ID);
      window.fbq('track', 'PageView');
    }
  }, []);

  if (!service) {
    return (
      <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
        <h2 style={{ color: '#241810', marginBottom: '10px' }}>找不到對應的服務項目</h2>
        <p style={{ color: '#4A443F', marginBottom: '16px', fontSize: '0.9rem' }}>歡迎回到品心美學官方網站瀏覽完整服務。</p>
        <a href="/" style={{ padding: '10px 22px', borderRadius: '20px', background: '#3A281D', color: '#FCF7EE', textDecoration: 'none', fontWeight: 700 }}>返回品心美學官網</a>
      </div>
    );
  }

  const handleOrderNow = () => {
    try {
      const saved = localStorage.getItem('z_cart');
      const currentCart = saved ? JSON.parse(saved) : [];
      const nextCart = [...(Array.isArray(currentCart) ? currentCart : []), { name: service.name, price: service.price }];
      localStorage.setItem('z_cart', JSON.stringify(nextCart));
      setCartCount(nextCart.length);

      if (service.remarkTemplate) {
        const existingRemark = localStorage.getItem('z_pending_remark') || '';
        const nextRemark = existingRemark.includes(service.remarkTemplate)
          ? existingRemark
          : (existingRemark ? `${existingRemark}\n${service.remarkTemplate}` : service.remarkTemplate);
        localStorage.setItem('z_pending_remark', nextRemark);
      }

      if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
        window.fbq('track', 'AddToCart', {
          content_name: service.name,
          content_ids: [service.id],
          content_type: 'product',
          value: service.price,
          currency: 'TWD',
        });
      }

      window.location.href = '/?openCart=1';
    } catch (e) {
      alert('加入購物車時發生異常，請回首頁選購。');
    }
  };

  const handleCopyCurrentLink = () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}${service.path}`;
    navigator.clipboard.writeText(url);
    alert(`已複製「${service.name}」專屬推廣連結！`);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
          --bg: #F5EFE6;
          --card: #FCF9F3;
          --card-soft: #F7F1E6;
          --wood: #4A3528;
          --border: rgba(140, 106, 62, 0.3);
          --border-strong: rgba(140, 106, 62, 0.58);
          --text: #1A1816;
          --text-muted: #4A443F;
          --gold-dark: #855E1E;
          --cinnabar: #9A3426;
          color-scheme: light;
        }
        html, body {
          background: #F5EFE6 !important;
          color: #1A1816 !important;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
          line-height: 1.82;
          letter-spacing: 0.3px;
          overflow-x: hidden;
        }
        * { box-sizing: border-box; }
        button { -webkit-appearance: none; appearance: none; font-family: inherit; }
        header {
          background: rgba(252, 249, 243, 0.96) !important;
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          padding: 11px 12px;
          position: sticky;
          top: 0;
          z-index: 500;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }
        .wrap {
          max-width: 720px;
          margin: 0 auto;
          padding: 16px 12px 68px 12px;
        }
        .theme-gold-banner {
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1px solid rgba(140, 106, 62, 0.48);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.96),
            inset 0 -2px 0 rgba(140, 106, 62, 0.14),
            0 7px 18px rgba(58, 40, 29, 0.14),
            0 2px 4px rgba(58, 40, 29, 0.08);
          border-radius: 10px;
          padding: 20px 16px 18px 16px;
          text-align: center;
          margin-bottom: 14px;
        }
        .banner-cat {
          display: inline-block;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 1.6px;
          color: #9A3426;
          background: #F4EDE1;
          border: 1px solid rgba(154, 52, 38, 0.28);
          padding: 2px 11px;
          border-radius: 14px;
          margin-bottom: 8px;
        }
        .banner-title {
          display: block;
          font-size: 1.52rem;
          font-weight: 800;
          letter-spacing: 3px;
          line-height: 1.35;
          margin: 0;
          color: #241810;
          text-shadow:
            0 1px 0 rgba(255, 253, 248, 0.95),
            1px 2px 0 rgba(196, 168, 122, 0.52),
            2px 4px 6px rgba(58, 40, 29, 0.24);
        }
        .gold-divider-svg {
          display: block;
          width: 245px;
          max-width: 86%;
          height: auto;
          margin: 8px auto 9px auto;
        }
        .banner-sub {
          color: #855E1E;
          font-size: 0.93rem;
          font-weight: 700;
          letter-spacing: 2.2px;
          margin: 0;
        }
        .card-box {
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: 0 2px 12px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 18px 16px;
          margin-bottom: 14px;
        }
        .card-heading {
          font-size: 0.98rem;
          font-weight: 700;
          color: #241A14;
          margin: 0 0 10px 0;
          padding-left: 10px;
          border-left: 3.5px solid #9A7234;
          line-height: 1.35;
        }
        .price-bar {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          background: #F7F1E6;
          border: 1px solid rgba(168, 124, 50, 0.45);
          border-radius: 10px;
          padding: 14px 12px;
          margin-bottom: 14px;
          text-align: center;
        }
        .price-num {
          font-size: 1.48rem;
          font-weight: 800;
          color: #855E1E;
          letter-spacing: 1px;
        }
        .btn-primary {
          width: 100%;
          padding: 13px 16px;
          border-radius: 22px;
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border: 1.5px solid #B68A3E !important;
          box-shadow: 0 4px 12px rgba(58, 40, 29, 0.22);
          font-size: 0.94rem;
          font-weight: 700;
          letter-spacing: 1px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
        }
        .btn-secondary {
          width: 100%;
          padding: 10px 14px;
          border-radius: 20px;
          background: #FCF9F3 !important;
          color: #2B1F17 !important;
          border: 1.25px solid #9A7234 !important;
          font-size: 0.84rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
        }
        .btn-sm {
          padding: 5px 10px;
          border-radius: 15px;
          background: #FCF9F3 !important;
          border: 1.2px solid #9A7234 !important;
          color: #2B1F17 !important;
          font-size: 0.74rem;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
        }
        .hl-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }
        .hl-list li {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 0.86rem;
          color: #1A1816;
          line-height: 1.72;
        }
        .step-list {
          padding-left: 18px;
          margin: 0;
          font-size: 0.85rem;
          color: #1A1816;
          line-height: 1.82;
        }
        .step-list li {
          margin-bottom: 7px;
        }
      `}</style>

      <header>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, border: '1.5px solid #C29543', boxShadow: 'inset 0 0 0 2px #9A3426, inset 0 0 0 3px rgba(252, 249, 243, 0.5)', background: '#9A3426', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FCF9F3', fontWeight: '700', fontSize: '0.94rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '0.98rem', fontWeight: '700', letterSpacing: '1.2px', lineHeight: 1.15, color: '#241A14' }}>品心美學</span>
            <span style={{ fontSize: '0.66rem', color: '#4A443F', lineHeight: 1.15 }}>彭品心老師官方網站</span>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px' }}>
          <a href="/?openCart=1" className="btn-sm">🛒 購物車({cartCount})</a>
          <a href="/" className="btn-sm">回官網</a>
        </div>
      </header>

      <div className="wrap">
        {/* 主標題立體匾額 */}
        <div className="theme-gold-banner">
          <div className="banner-cat">{service.category}</div>
          <h1 className="banner-title">{service.name}</h1>
          <AntiqueGoldDivider id={`div-svc-${slug}`} />
          <p className="banner-sub">{service.subtitle}</p>
        </div>

        {/* 核心簡介＋定價與立即下單 */}
        <div className="card-box">
          <p style={{ fontSize: '0.88rem', color: '#1A1816', lineHeight: 1.88, margin: '0 0 14px 0' }}>
            {service.lead}
          </p>

          <div className="price-bar">
            <div style={{ fontSize: '0.78rem', color: '#4A443F', fontWeight: 600 }}>正統學術推演定價（單筆滿 6,000 自動享 9 折）</div>
            <div className="price-num">NT$ {service.price.toLocaleString()}</div>
            <div style={{ fontSize: '0.75rem', color: '#5C534B' }}>
              完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button type="button" className="btn-primary" onClick={handleOrderNow}>
              立即選購並前往結帳｜NT$ {service.price.toLocaleString()}
            </button>
            <div style={{ fontSize: '0.74rem', color: '#5C534B', textAlign: 'center' }}>
              點擊後將自動帶入備註格式至購物車，購買後請將內容備註至購物車即可。
            </div>
            <button type="button" className="btn-secondary" onClick={handleCopyCurrentLink}>
              🔗 複製本服務專屬推廣連結
            </button>
            {service.isBazi && (
              <a href="/calendar?tab=bazi" className="btn-secondary">
                📜 還沒排盤？先免費排出四柱八字
              </a>
            )}
          </div>
        </div>

        {/* 服務核心重點 */}
        <div className="card-box">
          <h2 className="card-heading">服務核心與推演特色</h2>
          <ul className="hl-list">
            {service.highlights.map((item, idx) => (
              <li key={idx}>
                <span style={{ color: '#9A3426', fontWeight: 700, flexShrink: 0 }}>◆</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 預約與交付流程 */}
        <div className="card-box">
          <h2 className="card-heading">預約方式與交付流程</h2>
          <ol className="step-list">
            {service.process.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
          <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.32)', fontSize: '0.78rem', color: '#4A443F', lineHeight: 1.75 }}>
            <strong style={{ color: '#9A3426' }}>例外商品聲明：</strong>本服務屬《消費者保護法》依個人資料所為之客製化給付及一經提供即為完成之線上服務，屬「例外商品類別」，不適用 7 天鑑賞期法規；確認啟動後恕不無理由退費。
          </div>
        </div>

        {/* 官方聯絡與快速導覽 */}
        <div className="card-box" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#241A14', margin: '0 0 6px 0' }}>
            預約諮詢或下單前確認，歡迎聯繫紫墨老師
          </p>
          <p style={{ fontSize: '0.81rem', color: '#4A443F', margin: '0 0 12px 0' }}>
            官方 LINE ID：
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText('0987955906');
                alert('已複製官方 LINE ID：0987955906');
              }}
              style={{ background: 'none', border: 'none', color: '#9A3426', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.82rem', padding: 0 }}
            >
              0987955906（點擊複製）
            </button>
            ｜電話：<a href="tel:0987955906" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>0987-955-906</a>
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a href="/#services" className="btn-sm" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>💠 四大數字配置</a>
            <a href="/#metaphysics-services" className="btn-sm" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>🧭 八大測算擇日</a>
            <a href="/#art" className="btn-sm" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>🎨 五行美學畫</a>
          </div>
        </div>

        <footer style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '16px', marginTop: '24px', fontSize: '0.8rem', color: '#4A443F', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px', margin: 0 }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px', margin: 0 }}>統一編號：00704948</p>
          <p style={{ margin: '4px 0 0 0' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
        </footer>
      </div>
    </div>
  );
}
