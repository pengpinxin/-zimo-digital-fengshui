import ServiceLandingPage from '../components/ServiceLandingPage';

const PAGE_DATA = {
  id: 'book-descendant',
  path: '/descendant',
  category: '學術文學著作 ・ 作者：彭品心',
  name: '進階思維的後裔',
  subtitle: '理性邏輯 ・ 拓展處世格局',
  price: 269,
  isBook: true,
  image: '/1792450518058.jpg',
  relatedLink: { href: '/exit', label: '📖 延伸閱讀：《生命的出口》' },
  lead: '世間萬象皆有其底層秩序，人之所以反覆受困，往往源於用舊慣性解讀新局勢。本書將自然界「動態平衡、物極必反」的規律轉化為清晰的思維脈絡，引導您跳脫表象干擾，讓冷靜判斷落實於日常抉擇之中。',
  suitableFor: [
    '想突破慣性思考框架、鍛鍊獨立判斷與宏觀視角者',
    '面臨職涯、合作或生活選擇，需要清晰論理依據的實踐者',
    '已讀完《生命的出口》，想進一步延伸思維深度的讀者',
  ],
  highlights: [
    '系統拆解常見認知盲點，建立有據可依的理性觀察方法',
    '結合長年實務沉澱與生活邏輯，文字簡明凝練、易讀易懂',
    '作者官方直售正版實體書，依法開立紙本統一發票寄出',
  ],
  process: [
    '點擊上方「立即選購前往結帳」，自動加入購物車並開啟結帳欄。',
    '填寫收件資訊即可送出訂單（全館單筆滿 NT$ 6,000 自動享 9 折）。',
  ],
  faqs: [
    {
      q: '這本書內容會太艱澀難懂嗎？',
      a: '全書雖具嚴謹的學術思辨底蘊，但皆化繁為簡、緊扣現代生活實際處境，一般讀者都能順暢閱讀並應用於日常。',
    },
    {
      q: '可以兩本書一起合購，或搭配其他服務嗎？',
      a: '可以，點擊加入購物車後可繼續瀏覽官網其他著作、畫作或服務，系統會自動累計金額。',
    },
  ],
  remarkTemplate: '',
};

export default function BookDescendantPage() {
  return <ServiceLandingPage data={PAGE_DATA} />;
}
