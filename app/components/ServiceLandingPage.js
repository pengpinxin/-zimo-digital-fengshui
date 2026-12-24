'use client';
import { useState, useEffect } from 'react';

const META_PIXEL_ID = '2001571467480785';

// 既有舊分頁向下相容資料（等待各獨立精品檔陸續升級替換）
const FALLBACK_CATALOG = {
  exit: {
    id: 'book-exit',
    path: '/exit',
    category: '學術文學著作 ・ 作者：彭品心',
    name: '生命的出口',
    subtitle: '以文養心 ・ 梳理心境轉折',
    price: 269,
    isBook: true,
    image: '/1792440195898.jpg',
    relatedLink: { href: '/descendant', label: '📖 瀏覽另一本著作：《進階思維的後裔》' },
    lead: '《生命的出口》收錄彭品心老師長年對人生境遇、內心困惑與處境轉折的沉澱思辨。全書以平實溫潤而直指核心的文字脈絡，陪伴每一位身處低谷、猶豫或渴望安頓身心的讀者，逐步卸下內耗與迷茫，在日常細微處看見清晰篤定的前行出口。',
    suitableFor: [
      '正處於人生轉折、心境迷茫或反覆內耗，想重新找回內在秩序的讀者',
      '偏好平實真誠、有論理脈絡，而非空泛口號式心靈雞湯的閱讀者',
      '想收藏彭品心老師原創紙本著作，於日常品茶靜心時反覆翻閱的貴賓',
    ],
    highlights: [
      '梳理心境轉折與面對困境的思辨筆記，溫和陪伴走出情緒內耗',
      '以長年實務觀察切入問題核心，引導讀者看清處境本質',
      '作者官方直售正版實體書，依法開立紙本統一發票寄出',
    ],
    process: [
      '點擊上方「立即選購並前往結帳」，系統將自動加入購物車並開啟結帳欄。',
      '填寫完整姓名、手機、Email 與實體書籍收件地址即可完成訂購。',
      '全館單筆滿 NT$ 6,000 自動享 9 折優惠，歡迎搭配《進階思維的後裔》一起收藏。',
    ],
    remarkTemplate: '',
  },
  descendant: {
    id: 'book-descendant',
    path: '/descendant',
    category: '學術文學著作 ・ 作者：彭品心',
    name: '進階思維的後裔',
    subtitle: '思維進階 ・ 拓展處世視角',
    price: 269,
    isBook: true,
    image: '/1792450518058.jpg',
    relatedLink: { href: '/exit', label: '📖 瀏覽另一本著作：《生命的出口》' },
    lead: '《進階思維的後裔》是彭品心老師探討理性思維脈絡與處世視角的系統文字整理。書中引導讀者跳脫慣性框架與表面現象，學會以更開闊、冷靜且有條理的邏輯審視生活與時代課題，讓獨立思考真正落實於日常判斷與格局提升之中。',
    suitableFor: [
      '想跳脫慣性思維框架、訓練冷靜判斷與多維度觀察力的讀者',
      '面臨職涯、人際或生活選擇，希望建立清晰處世邏輯的實踐者',
      '已閱讀《生命的出口》，想進一步延伸思維深度的讀者',
    ],
    highlights: [
      '系統梳理理性思維與處世視角，協助看破表面慣性盲點',
      '結合長年實務觀察與嚴謹論理脈絡，文字簡明俐落、易讀易懂',
      '作者官方直售正版實體書，依法開立紙本統一發票寄出',
    ],
    process: [
      '點擊上方「立即選購並前往結帳」，系統將自動加入購物車並開啟結帳欄。',
      '填寫完整姓名、手機、Email 與實體書籍收件地址即可完成訂購。',
      '全館單筆滿 NT$ 6,000 自動享 9 折優惠，歡迎搭配五行畫作或測算服務一同選購。',
    ],
    remarkTemplate: '',
  },
  phone: {
    id: 'service-phone',
    path: '/phone',
    category: '紫墨科學數字美學',
    name: '手機數字配置',
    subtitle: '以數調氣 ・ 隨身磁場平衡',
    price: 1680,
    lead: '手機號碼是現代人每天聯繫人脈、洽談事業與收發訊息最頻繁的隨身數字。紫墨老師以「科學和數合五行」為核心邏輯，絕非民間單看手機尾數或表面拆字，而是完整解析整串 10 碼數字結構，對照您的生辰五行進行生旺與平衡配置。',
    suitableFor: [
      '準備申辦新門號、攜碼換號，或正在多組號碼中猶豫不決者',
      '長期覺得溝通不順、人際耗神，想為現有門號做磁場健檢者',
      '重視業務往來與隨身正向氣場的創業者、業務與專業人士',
    ],
    highlights: [
      '整串 10 碼數字科學和數深層解析，絕非民間片面看尾數',
      '嚴密對照個人生辰五行屬性，調校專屬生旺平衡磁場',
      '紫墨老師本人人工審核把關，提供明確挑選排序與配置解析',
    ],
    process: [
      '請先向電信業者查詢並初步選出 3～5 組您喜歡的候選號碼。',
      '點擊上方「立即選購並前往結帳」，於購物車備註欄填寫「出生年月日時」、現有門號與候選號碼。',
      '完成人工解析後寄出完整文字報告（若原生號碼本身已高度契合平衡，無須更換，仍收取專業鑑定分析費用）。',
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
    lead: '車輛承載著您與家人的日常通勤、商務奔波與旅途平安。紫墨老師跳脫坊間只論諧音忌諱的做法，透過「科學和數合五行」全面檢視車牌英數結構，對照主要駕駛者之自身五行進行精準校準，讓行車磁場沉穩和諧、出入平順。',
    suitableFor: [
      '即將牽新車、購買中古車準備領牌或選號的車主',
      '每日長途通勤、跑業務，重視行車心神安定與出行平順者',
      '想檢視現有愛車車牌是否與自身五行契合平衡的駕駛者',
    ],
    highlights: [
      '完整核算車牌編碼與數字和數結構，拒絕流於諧音迷信',
      '對照主要駕駛者生辰五行，挑選沉穩護持的理想組合',
      '由紫墨老師人工核對把關，提供完整文字鑑定報告',
    ],
    process: [
      '請先至監理服務網或車行初步選出 3～5 組候選車牌號碼。',
      '點擊上方「立即選購並前往結帳」，於購物車備註欄填寫主要駕駛者「出生年月日時」與候選車牌。',
      '老師完成人工和數解析後寄出文字報告（若既有車牌結構已契合平衡，無須更換，仍收取專業鑑定費用）。',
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
    lead: '家是休養生息、凝聚家運的核心場域。無論是購屋挑戶、租屋選址，或檢視現有住家環境磁場，紫墨老師以「科學和數合五行」解析門牌巷弄樓層與室號結構，結合屋主或核心居住者之五行屬性，替您篩選最能養心聚氣的舒心居所。',
    suitableFor: [
      '準備購屋簽約、預售屋挑樓層戶別，希望先做好數理把關的家庭',
      '正在比較多間租屋處，想挑選住起來最安穩順心空間的租屋族',
      '入住現居後想了解空間門牌氣場與五行色彩調和方向者',
    ],
    highlights: [
      '完整核算住址巷、弄、號、樓層與戶別之科學和數結構',
      '合參屋主或主要居住者自身五行，評估空間安定與生旺度',
      '提供優先排序建議與居家五行色彩柔和調頻方向',
    ],
    process: [
      '請整理目前考慮中的 3～5 處候選完整住址（含巷弄、號、樓層），或提供現有住址。',
      '點擊上方「立即選購並前往結帳」，於購物車備註欄填寫主要居住者「出生年月日時」與完整門牌。',
      '老師人工深度推演後寄出完整文字報告（亦可備註需要紙本寄件），均依法開立紙本發票寄出。',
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
    lead: '實體店面、工作室與公司辦公室的門牌數字，直接牽動商業空間的聚氣效應與經營節奏。紫墨老師以「科學和數合五行」深度剖析店鋪完整地址結構，結合負責人八字五行與行業特質，為您挑出最利於穩健發展、客源良性循環的商業據點。',
    suitableFor: [
      '即將創業開店、設立個人工作室或公司搬遷拓點的負責人',
      '手上有多間候選店面／商辦，簽租約前需要專業把關的經營者',
      '希望檢視現有店鋪門牌氣場並搭配五行色彩佈局提升聚氣者',
    ],
    highlights: [
      '專為實體門市、工作室、公司與商辦打造的深度數理評估',
      '合參負責人自身五行與行業屬性，篩選聚氣穩財門牌結構',
      '附上商業空間五行色彩配置方向，營造沉穩高信任感格局',
    ],
    process: [
      '請先整理初步鎖定的 3～5 處候選店面／商辦完整地址與營業項目。',
      '點擊上方「立即選購並前往結帳」，於購物車備註欄填寫負責人「出生年月日時」、行業別與候選地址。',
      '老師人工審慎推演後以完整文字報告寄至信箱，亦可備註正確收件地址選擇紙本寄件。',
    ],
    remarkTemplate: '【店鋪門牌配置】負責人生辰：國曆____年__月__日 __時（男/女）｜行業別：____ ｜候選或現有完整地址：____',
  },
  divination: { id: 'service-divination', path: '/divination', category: '紫墨精準測數字', name: '數字占卜問事', subtitle: '家傳數理推演 ・ 單一事項指引', price: 680, lead: '透過您靜心默念單一具體問題時浮現的一組或一長串數字，以家傳正統數理邏輯推演事件走向與務實建議。', highlights: ['家傳「精準測數字」正統數學推演', '聚焦單一具體事項提供清晰指引'], process: ['點擊上方選購，於購物車備註想問的事與數字即可。'], remarkTemplate: '【數字占卜問事】問事內容：____ ｜ 數字（一組或長串皆可）：____' },
  annual: { id: 'service-annual', path: '/annual', category: '正統八字批算', name: '流年大運詳批', subtitle: '地支刑沖會合 ・ 掌握進退節奏', price: 1280, isBazi: true, lead: '深入解析當前大運與近 1～3 年流年地支刑沖會合、關鍵進退節奏與避坑提醒。', highlights: ['嚴格區分原局、大運與流年權重', '精準標示近三年機會點與避坑提醒'], process: ['點擊上方選購，於購物車備註國曆生辰與性別即可。'], remarkTemplate: '【流年大運詳批】生辰：國曆____年__月__日 __時（男/女）' },
  love: { id: 'service-love', path: '/love', category: '正統八字批算', name: '一生婚戀批算', subtitle: '夫妻宮深解 ・ 感情正緣指引', price: 1280, isBazi: true, lead: '從原局夫妻宮與配偶星結構切入，解析感情互動盲點、正緣特質與重要婚戀年份。', highlights: ['剖析夫妻宮與配偶星喜忌結構', '標示正緣桃花旺年與相處磨合重點'], process: ['點擊上方選購，於購物車備註國曆生辰與性別即可。'], remarkTemplate: '【一生婚戀批算】生辰：國曆____年__月__日 __時（男/女）' },
  career: { id: 'service-career', path: '/career', category: '正統八字批算', name: '一生事業批算', subtitle: '格局定位 ・ 財路與職場時機', price: 1280, isBazi: true, lead: '依原局格局與正偏財結構，幫您看清合適產業路線、財富累積模式與職場轉換黃金期。', highlights: ['定位原局天賦與合適產業五行', '拆解正偏財結構與轉職創業時機'], process: ['點擊上方選購，於購物車備註國曆生辰與性別即可。'], remarkTemplate: '【一生事業批算】生辰：國曆____年__月__日 __時（男/女）' },
  'bazi-full': { id: 'service-bazi-full', path: '/bazi-full', category: '正統八字批算', name: '命格全盤批算', subtitle: '月令氣候 ・ 五行流通與喜用吉色', price: 1880, isBazi: true, lead: '嚴格依月令氣候、寒暖燥濕與五行流通總評原局，完整涵蓋個性、事業財運、婚戀與個人終身喜用吉色。', highlights: ['月令氣候與寒暖燥濕正統定喜用神', '完整提供終身適用個人五行生旺吉色'], process: ['點擊上方選購，於購物車備註國曆生辰與性別即可。'], remarkTemplate: '【命格全盤批算】生辰：國曆____年__月__日 __時（男/女）' },
  'open-date': { id: 'service-open-date', path: '/open-date', category: '正統八字合參擇日', name: '八字選開業吉日', subtitle: '生旺財氣 ・ 避煞精選吉日吉時', price: 2680, isBazi: true, lead: '以負責人八字原局為本，嚴格避開沖剋本人日柱、歲破、月破與三煞，精選 3～5 個旺財開業吉日與吉時。', highlights: ['依負責人八字篩選旺財貴人吉課', '避開歲破、月破、三煞與年命沖剋'], process: ['點擊上方選購，於購物車備註負責人生辰與預計開業月份。'], remarkTemplate: '【八字選開業吉日】負責人生辰：____ ｜預計開業月份：____' },
  'life-dev': { id: 'service-life-dev', path: '/life-dev', category: '正統八字高階規劃', name: '人生發展批算', subtitle: '全盤總評 ・ 十年佈局與空間調頻', price: 2880, isBazi: true, lead: '整合命格全盤總評、未來十年大運流年佈局與個人五行色彩空間調頻建議，全方位規劃長期發展藍圖。', highlights: ['全盤格局總評＋未來十年大運流年佈局', '專屬個人五行色彩與空間環境調頻建議'], process: ['點擊上方選購，於購物車備註國曆生辰、性別與未來目標。'], remarkTemplate: '【人生發展批算】生辰：國曆____年__月__日 __時（男/女）' },
  'wedding-date': { id: 'service-wedding-date', path: '/wedding-date', category: '正統八字合參擇日', name: '八字選婚嫁吉日', subtitle: '合參雙方八字 ・ 避父母沖煞吉課', price: 3280, isBazi: true, lead: '嚴謹合參男女雙方八字並避開雙方父母生肖沖煞，精選 3～5 個合和圓滿之登記／迎娶上等吉日與吉時。', highlights: ['合參男女雙方八字與女命行嫁利月', '嚴格避開夫妻宮與雙方父母生肖沖煞'], process: ['點擊上方選購，於購物車備註雙方生辰、父母生肖與預計婚期。'], remarkTemplate: '【八字選婚嫁吉日】男方生辰：____ ｜女方生辰：____ ｜雙方父母生肖：____' },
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

export default function ServiceLandingPage({ slug, data }) {
  const [cartCount, setCartCount] = useState(0);
  const [activeImage, setActiveImage] = useState(null);
  const service = data || FALLBACK_CATALOG[slug];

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
        <h2 style={{ color: '#241810', marginBottom: '10px' }}>找不到對應的項目頁面</h2>
        <p style={{ color: '#4A443F', marginBottom: '16px', fontSize: '0.9rem' }}>歡迎回到品心美學官方網站瀏覽完整著作與服務。</p>
        <a href="/" style={{ padding: '10px 22px', borderRadius: '20px', background: '#FFFDF9', border: '1.5px solid #9A7234', color: '#241810', textDecoration: 'none', fontWeight: 700 }}>返回品心美學官網</a>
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
    const url = `${window.location.origin}${service.path || window.location.pathname}`;
    navigator.clipboard.writeText(url);
    alert(`已複製「${service.name}」專屬推廣連結！`);
  };

  const dividerId = `div-svc-${service.id || slug || 'item'}`;

  return (
    <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
          --bg: #F5EFE6;
          --card: #FCF9F3;
          --card-soft: #F7F1E6;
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
        img { -webkit-user-drag: none; user-select: none; }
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
          letter-spacing: 1.4px;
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
          margin: 0 0 11px 0;
          padding-left: 10px;
          border-left: 3.5px solid #9A7234;
          line-height: 1.35;
        }
        .hero-cover {
          width: 100%;
          aspect-ratio: 16 / 9;
          object-fit: cover;
          border-radius: 8px;
          border: 1px solid rgba(140, 106, 62, 0.38);
          display: block;
          margin-bottom: 14px;
          cursor: pointer;
        }
        .price-bar {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          background: #F7F1E6;
          border: 1px solid rgba(168, 124, 50, 0.45);
          border-radius: 10px;
          padding: 14px 12px;
          margin-bottom: 14px;
          text-align: center;
        }
        .price-num {
          font-size: 1.5rem;
          font-weight: 800;
          color: #855E1E;
          letter-spacing: 1px;
        }
        /* 官網統一立體宣紙米白結帳主按鈕 */
        .btn-primary {
          width: 100%;
          padding: 13px 14px;
          border-radius: 22px;
          background: linear-gradient(180deg, #FFFDF9 0%, #F2E7D5 100%) !important;
          color: #241810 !important;
          border: 1.8px solid #9A7234 !important;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.98),
            inset 0 -2px 0 rgba(140, 106, 62, 0.16),
            0 4px 12px rgba(58, 40, 29, 0.16);
          font-size: 0.94rem;
          font-weight: 800;
          letter-spacing: 0.8px;
          white-space: nowrap;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
        }
        .btn-primary:active {
          transform: scale(0.98);
          background: #EFE4D1 !important;
        }
        .btn-secondary {
          width: 100%;
          padding: 10px 12px;
          border-radius: 20px;
          background: #F7F1E6 !important;
          color: #2B1F17 !important;
          border: 1.25px solid rgba(140, 106, 62, 0.55) !important;
          font-size: 0.84rem;
          font-weight: 700;
          white-space: nowrap;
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
        .nav-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-top: 10px;
        }
        .nav-grid-btn {
          padding: 9px 6px;
          border-radius: 16px;
          background: #F7F1E6 !important;
          border: 1.2px solid rgba(140, 106, 62, 0.45) !important;
          color: #2B1F17 !important;
          font-size: 0.8rem;
          font-weight: 700;
          text-decoration: none;
          display: flex;
          align-items: center;
          justify-content: center;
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
        .faq-item {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.25);
          border-radius: 8px;
          padding: 11px 12px;
          margin-bottom: 9px;
        }
        .faq-item:last-child {
          margin-bottom: 0;
        }
        .faq-q {
          font-size: 0.85rem;
          font-weight: 700;
          color: #241810;
          margin-bottom: 4px;
        }
        .faq-a {
          font-size: 0.82rem;
          color: #4A443F;
          line-height: 1.72;
        }
        .lightbox-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(24, 18, 14, 0.88);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(4px);
        }
        .lightbox-content { position: relative; max-width: 92%; max-height: 90%; text-align: center; }
        .lightbox-content img {
          width: 100%;
          height: auto;
          max-height: 80vh;
          object-fit: contain;
          border-radius: 8px;
          border: 2px solid #C29543;
        }
        .lightbox-close {
          position: absolute;
          top: -44px;
          right: 0;
          background: #FCF9F3;
          border: 1.5px solid #C29543;
          color: #241A14;
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.84rem;
          font-weight: 700;
          cursor: pointer;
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
          <AntiqueGoldDivider id={dividerId} />
          <p className="banner-sub">{service.subtitle}</p>
        </div>

        {/* 核心簡介＋書封（書籍專用）＋定價與立即下單 */}
        <div className="card-box">
          {service.image && (
            <img
              src={service.image}
              alt={service.name}
              className="hero-cover"
              onClick={() => setActiveImage(service.image)}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            />
          )}

          <p style={{ fontSize: '0.88rem', color: '#1A1816', lineHeight: 1.88, margin: '0 0 14px 0' }}>
            {service.lead}
          </p>

          <div className="price-bar">
            <div style={{ fontSize: '0.78rem', color: '#4A443F', fontWeight: 600 }}>
              {service.isBook ? '作者官方直售定價（全館單筆滿 6,000 自動享 9 折）' : '正統學術推演定價（全館單筆滿 6,000 自動享 9 折）'}
            </div>
            <div className="price-num">NT$ {service.price.toLocaleString()}</div>
            <div style={{ fontSize: '0.75rem', color: '#5C534B' }}>
              {service.isBook
                ? '正版實體書籍寄送至收件地址，並依法開立紙本統一發票。'
                : '完成後以完整文字報告寄至信箱，或可備註正確收件地址選擇紙本寄件，均依法開立紙本發票寄出。'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button type="button" className="btn-primary" onClick={handleOrderNow}>
              立即選購前往結帳｜NT$ {service.price.toLocaleString()}
            </button>
            <div style={{ fontSize: '0.74rem', color: '#5C534B', textAlign: 'center' }}>
              {service.isBook
                ? '點擊後自動加入購物車並開啟結帳欄，填寫收件地址即可完成訂購。'
                : '購買後請將內容備註至購物車，系統會自動帶入對應備註格式。'}
            </div>
            <button type="button" className="btn-secondary" onClick={handleCopyCurrentLink}>
              🔗 複製本頁專屬連結
            </button>
            {service.relatedLink && (
              <a href={service.relatedLink.href} className="btn-secondary">
                {service.relatedLink.label}
              </a>
            )}
            {service.isBazi && (
              <a href="/calendar?tab=bazi" className="btn-secondary">
                📜 還沒排盤？先免費排出四柱八字
              </a>
            )}
          </div>
        </div>

        {/* 適合對象 */}
        {service.suitableFor && service.suitableFor.length > 0 && (
          <div className="card-box">
            <h2 className="card-heading">哪些人最適合這項{service.isBook ? '著作' : '服務'}</h2>
            <ul className="hl-list">
              {service.suitableFor.map((item, idx) => (
                <li key={idx}>
                  <span style={{ color: '#855E1E', fontWeight: 700, flexShrink: 0 }}>✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 服務核心／報告完整包含內容 */}
        {service.highlights && service.highlights.length > 0 && (
          <div className="card-box">
            <h2 className="card-heading">{service.isBook ? '本書特色與閱讀收穫' : '報告核心與推演細項'}</h2>
            <ul className="hl-list">
              {service.highlights.map((item, idx) => (
                <li key={idx}>
                  <span style={{ color: '#9A3426', fontWeight: 700, flexShrink: 0 }}>◆</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 預約與交付流程 */}
        {service.process && service.process.length > 0 && (
          <div className="card-box">
            <h2 className="card-heading">{service.isBook ? '訂購方式與寄送說明' : '預約方式與交付流程'}</h2>
            <ol className="step-list">
              {service.process.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
            <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.32)', fontSize: '0.78rem', color: '#4A443F', lineHeight: 1.75 }}>
              {service.isBook ? (
                <>
                  <strong style={{ color: '#4A3528' }}>著作權聲明：</strong>本書所有文字與圖片均受中華民國著作權法保護，未經書面授權嚴禁翻印、重製、轉載或作商業使用。
                </>
              ) : (
                <>
                  <strong style={{ color: '#9A3426' }}>例外商品聲明：</strong>本服務屬《消費者保護法》依個人資料所為之客製化給付及一經提供即為完成之線上服務，屬「例外商品類別」，不適用 7 天鑑賞期法規；確認啟動後恕不無理由退費。
                </>
              )}
            </div>
          </div>
        )}

        {/* 常見疑問 Q&A */}
        {service.faqs && service.faqs.length > 0 && (
          <div className="card-box">
            <h2 className="card-heading">常見疑問解答</h2>
            <div>
              {service.faqs.map((faq, idx) => (
                <div key={idx} className="faq-item">
                  <div className="faq-q">Q：{faq.q}</div>
                  <div className="faq-a">A：{faq.a}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 官方聯絡與精準官網導覽 */}
        <div className="card-box" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#241A14', margin: '0 0 6px 0' }}>
            預約諮詢或瀏覽官網其他項目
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

          <div className="nav-grid">
            <a href="/" className="nav-grid-btn">🏠 回官網首頁</a>
            <a href="/calendar" className="nav-grid-btn">📅 免費萬年曆排盤</a>
            <a href="/?go=books" className="nav-grid-btn">📚 學術文學著作</a>
            <a href="/?go=services" className="nav-grid-btn">💠 四大數字配置</a>
            <a href="/?go=metaphysics-services" className="nav-grid-btn">🧭 八大測算擇日</a>
            <a href="/?go=art" className="nav-grid-btn">🎨 原創五行美學畫</a>
          </div>
        </div>

        <footer style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '16px', marginTop: '24px', fontSize: '0.8rem', color: '#4A443F', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px', margin: 0 }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px', margin: 0 }}>統一編號：00704948</p>
          <p style={{ margin: '4px 0 0 0' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
        </footer>
      </div>

      {activeImage && (
        <div className="lightbox-overlay" onClick={() => setActiveImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setActiveImage(null)}>✕ 關閉</button>
            <img src={activeImage} alt={service.name} onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} />
          </div>
        </div>
      )}
    </div>
  );
}
