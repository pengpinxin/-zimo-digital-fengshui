import ServiceLandingPage from '../components/ServiceLandingPage';

const PAGE_DATA = {
  id: 'book-exit',
  path: '/exit',
  category: '學術文學著作 ・ 作者：彭品心',
  name: '生命的出口',
  subtitle: '以文養心 ・ 看清因果脈絡',
  price: 269,
  isBook: true,
  image: '/1792440195898.jpg',
  relatedLink: { href: '/descendant', label: '📖 延伸閱讀：《進階思維的後裔》' },
  lead: '困境從來不是無解的死胡同，而是認知座標尚未對齊現實規律。本書收錄彭品心老師多年對人性結構與處境轉折的冷靜觀察，不談空泛慰藉，而是依循因果邏輯與心理運作原理，帶您看見內耗根源，順理成章走出清晰的出口。',
  suitableFor: [
    '正處於人生轉折或情緒反覆內耗，想重新找回內在秩序者',
    '偏好平實有據、邏輯清晰，不喜口號式心靈雞湯的讀者',
    '想於品茶靜心時反覆翻閱、沉澱心境的收藏者',
  ],
  highlights: [
    '直指問題本質的處世思辨，協助卸下無謂的情緒消耗',
    '從日常細微處還原因果脈絡，建立篤定安穩的生活重心',
    '作者官方直售正版實體書，依法開立紙本統一發票寄出',
  ],
  process: [
    '點擊上方「立即選購前往結帳」，自動加入購物車並開啟結帳欄。',
    '填寫姓名、聯絡方式與收件地址即可完成訂購（全館滿 NT$ 6,000 自動 9 折）。',
  ],
  faqs: [
    {
      q: '這本書與《進階思維的後裔》建議先讀哪一本？',
      a: '若目前想先安頓心緒、梳理處境轉折，建議由《生命的出口》入手；若想進一步鍛鍊理性判斷與格局視角，適合搭配《進階思維的後裔》一同閱讀。',
    },
    {
      q: '下單後如何寄送與開立發票？',
      a: '本站直售之實體書籍與紙本統一發票，皆依您結帳填寫之收件地址寄出。',
    },
  ],
  remarkTemplate: '',
};

export default function BookExitPage() {
  return <ServiceLandingPage data={PAGE_DATA} />;
}
