'use client';
import { useState, useEffect } from 'react';

const META_PIXEL_ID = '2001571467480785';
const ART_CATEGORIES = ['全部畫作', '五行山水', '五行聖像', '開運牡丹', '實境展示'];
const ITEMS_PER_PAGE = 48;

// 💰 單獨定價設定區（日後調整測試價只需改這兩個數字）
const ACADEMIC_PRICE = 188;
const ZODIAC_PRICE = 680;

// 📜 學術專論電子書清單（日後新增第 5、6 本直接往下加即可）
const ACADEMIC_BOOKS = [
  {
    id: 'academic-hetu',
    title: '壹・河圖為體',
    img: '/1797041677387.jpg',
    desc: '天地生成數與順時針相生｜正統數理本體專論（PDF）',
    price: ACADEMIC_PRICE,
  },
  {
    id: 'academic-luoshu',
    title: '貳・洛書為用',
    img: '/1797441025812.jpg',
    desc: '九宮幻方與火金易位｜空間方位動態制衡專論（PDF）',
    price: ACADEMIC_PRICE,
  },
  {
    id: 'academic-origins',
    title: '參・正本清源',
    img: '/1797041693079.jpg',
    desc: '三大數理體系終極對照｜破除諧音與補缺迷思（PDF）',
    price: ACADEMIC_PRICE,
  },
  {
    id: 'academic-colors',
    title: '肆・五方正色',
    img: '/1797041698916.jpg',
    desc: '周禮考工記五方正色｜東方高階美學色彩專論（PDF）',
    price: ACADEMIC_PRICE,
  },
];

// 🐑 2027 丁未年・十二生肖流年全解析（回歸純五行生剋本質，字數對齊保持雙欄齊高）
const ZODIAC_2027 = [
  { id: 'zodiac-rat', branch: '子', name: '鼠', tag: '土剋水・守成', desc: '未土剋子水，受制宜穩守收斂。' },
  { id: 'zodiac-ox', branch: '丑', name: '牛', tag: '雙土疊・調衡', desc: '雙土過重易阻滯，重疏通彈性。' },
  { id: 'zodiac-tiger', branch: '寅', name: '虎', tag: '木剋土・破局', desc: '木剋未土主開拓，須節制耗損。' },
  { id: 'zodiac-rabbit', branch: '卯', name: '兔', tag: '木剋土・破迷', desc: '非三合實為木剋土，量力佈局。' },
  { id: 'zodiac-dragon', branch: '辰', name: '龍', tag: '濕土潤・求和', desc: '濕土調和未年燥氣，利內整合。' },
  { id: 'zodiac-snake', branch: '巳', name: '蛇', tag: '火生土・防勞', desc: '火生流年土，忌過度燃燒透支。' },
  { id: 'zodiac-horse', branch: '午', name: '馬', tag: '火生土・破迷', desc: '非六合實為火生土，付出有度。' },
  { id: 'zodiac-goat', branch: '未', name: '羊', tag: '雙未旺・中和', desc: '雙未燥土疊加，首重降燥平心。' },
  { id: 'zodiac-monkey', branch: '申', name: '猴', tag: '土生金・轉化', desc: '受未土相生，仍防丁火燥脆金。' },
  { id: 'zodiac-rooster', branch: '酉', name: '雞', tag: '土生金・蓄能', desc: '得土生助利深耕，宜穩收勿躁。' },
  { id: 'zodiac-dog', branch: '戌', name: '狗', tag: '燥土疊・化剛', desc: '燥土相疊易摩擦，退步反見寬。' },
  { id: 'zodiac-pig', branch: '亥', name: '豬', tag: '土剋水・破迷', desc: '非三合實為土剋水，宜守忌衝。' },
];

export default function Home() {
  const [cart, setCart] = useState([]);
  const [isVip, setIsVip] = useState(false);
  const [artworks, setArtworks] = useState([]);
  const [activeCategory, setActiveCategory] = useState('全部畫作');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAcademicGuide, setShowAcademicGuide] = useState(false);
  const [showServiceGuide, setShowServiceGuide] = useState(false);
  const [showZodiacGuide, setShowZodiacGuide] = useState(false);
  const [showArtGuide, setShowArtGuide] = useState(false);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cAddress, setCAddress] = useState('');
  const [cRemark, setCRemark] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [activeImage, setActiveImage] = useState(null);
  const [highlightedArt, setHighlightedArt] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const allowedHosts = ['www.pengpinxin.com', 'pengpinxin.com'];
    if (!allowedHosts.includes(window.location.hostname)) return;

    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) {
          fbq.callMethod.apply(fbq, arguments);
        } else {
          fbq.queue.push(arguments);
        }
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

  const trackMetaEvent = (eventName, params = {}) => {
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq('track', eventName, params);
    }
  };

  useEffect(() => {
    const c = localStorage.getItem('z_cart');
    if (c) { try { setCart(JSON.parse(c)); } catch (e) { setCart([]); } }

    fetch('/api/artworks')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.artworks && data.artworks.length > 0) {
          setArtworks(data.artworks);
        } else {
          const a = localStorage.getItem('z_art');
          if (a) { try { setArtworks(JSON.parse(a)); } catch (e) { setArtworks([]); } }
        }
      })
      .catch(() => {
        const a = localStorage.getItem('z_art');
        if (a) { try { setArtworks(JSON.parse(a)); } catch (e) { setArtworks([]); } }
      });
  }, []);

  useEffect(() => {
    if (artworks.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const targetArt = params.get('art');
    if (targetArt) {
      const targetIdx = artworks.findIndex(item => item.name === targetArt);
      if (targetIdx !== -1) {
        setActiveCategory('全部畫作');
        setCurrentPage(Math.floor(targetIdx / ITEMS_PER_PAGE) + 1);
        setHighlightedArt(targetArt);
        setTimeout(() => {
          document.getElementById('art-card-' + encodeURIComponent(targetArt))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 350);
      }
    }
  }, [artworks]);

  useEffect(() => {
    localStorage.setItem('z_cart', JSON.stringify(cart));
  }, [cart]);

  const triggerFlyToCart = (e) => {
    try {
      if (typeof window === 'undefined') return;
      const cartBtn = document.getElementById('header-cart-btn');
      const sourceEl = e?.currentTarget;
      if (!cartBtn) return;

      const targetRect = cartBtn.getBoundingClientRect();
      const endX = targetRect.left + targetRect.width / 2;
      const endY = targetRect.top + targetRect.height / 2;

      let startX = window.innerWidth / 2;
      let startY = window.innerHeight / 2;
      if (sourceEl && typeof sourceEl.getBoundingClientRect === 'function') {
        const srcRect = sourceEl.getBoundingClientRect();
        startX = srcRect.left + srcRect.width / 2;
        startY = srcRect.top + srcRect.height / 2;
      }

      const flyer = document.createElement('div');
      flyer.textContent = '🛒';
      flyer.style.cssText = `
        position: fixed;
        left: ${startX - 13}px;
        top: ${startY - 13}px;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: linear-gradient(135deg, #e8cf91 0%, #c89d47 55%, #9e7528 100%);
        color: #120d0b;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 10px rgba(212, 172, 84, 0.65);
        pointer-events: none;
        z-index: 9999;
        transform: translate3d(0, 0, 0) scale(1);
        opacity: 1;
        transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s ease;
      `;
      document.body.appendChild(flyer);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const dx = endX - startX;
          const dy = endY - startY;
          flyer.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.45)`;
          flyer.style.opacity = '0.2';
        });
      });

      setTimeout(() => {
        flyer.remove();
        cartBtn.classList.remove('cart-bump');
        void cartBtn.offsetWidth;
        cartBtn.classList.add('cart-bump');
      }, 650);
    } catch (err) {
      // 動畫效果不影響加入購物車與事件追蹤
    }
  };

  const addToCart = (name, price, contentId = '', e = null) => {
    setCart(prev => [...prev, { name, price }]);

    const eventPayload = {
      content_name: name,
      content_type: 'product',
      value: price,
      currency: 'TWD',
    };
    if (contentId) {
      eventPayload.content_ids = [contentId];
    }
    trackMetaEvent('AddToCart', eventPayload);

    triggerFlyToCart(e);
  };

  const removeFromCart = (index) => {
    setCart(prev => prev.filter((_, idx) => idx !== index));
  };

  const checkPhoneVip = (phone) => {
    const cleanPhone = phone.trim();
    if (!cleanPhone) return;
    const vipPhones = JSON.parse(localStorage.getItem('z_vip_phones') || '[]');
    if (vipPhones.includes(cleanPhone)) {
      setIsVip(true);
      alert('👑 系統自動辨識：此電話已綁定 VIP 880 終身會員，已直接享有全館 9 折優惠！');
    }
  };

  const handleCheckout = async () => {
    if (!cName || !cPhone || !cEmail || !cAddress) {
      alert('請完整填寫收件與聯絡資訊');
      return;
    }
    if (cart.length === 0) {
      alert('購物車是空的');
      return;
    }
    if (!agreedTerms) {
      alert('請先勾選同意「授權條款與例外商品不適用 7 天鑑賞期聲明」再送出訂單');
      return;
    }

    trackMetaEvent('InitiateCheckout', {
      content_name: cart.map(i => i.name).join(', '),
      content_type: 'product',
      num_items: cart.length,
      value: total,
      currency: 'TWD',
    });

    setIsCheckingOut(true);
    try {
      const orderData = {
        itemName: cart.map(i => i.name).join(', '),
        totalAmount: total,
        customerName: cName,
        customerPhone: cPhone,
        customerEmail: cEmail,
        shippingAddress: cAddress,
        remark: cRemark,
        items: cart,
        total: total,
        isVip: isVip || isFullDiscount
      };

      const res = await fetch('/api/ecpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      const result = await res.json();
      if (result.success) {
        const hasVipItem = cart.some(item => item.name.includes('VIP 880'));
        if (hasVipItem || isVip) {
          const vipPhones = JSON.parse(localStorage.getItem('z_vip_phones') || '[]');
          if (!vipPhones.includes(cPhone)) {
            vipPhones.push(cPhone);
            localStorage.setItem('z_vip_phones', JSON.stringify(vipPhones));
          }
        }

        if (result.gatewayUrl && result.params) {
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = result.gatewayUrl;

          for (const key in result.params) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = result.params[key];
            form.appendChild(input);
          }

          document.body.appendChild(form);
          form.submit();
          return;
        }

        if (result.htmlForm) {
          document.open();
          document.write(result.htmlForm);
          document.close();
          return;
        }

        alert('感謝 ' + cName + ' 貴賓！訂單已成功送出。');
        setCart([]);
        setIsVip(false);
        setAgreedTerms(false);
        setCName(''); setCPhone(''); setCEmail(''); setCAddress(''); setCRemark('');
        closeCart();
      } else {
        alert('結帳送出發生異常：' + (result.error || result.message || '請確認後端設定'));
      }
    } catch (error) {
      console.error('結帳連線錯誤:', error);
      alert('連線伺服器發生錯誤，請稍後再試');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const openCart = () => document.getElementById('cart')?.classList.add('open');
  const closeCart = () => document.getElementById('cart')?.classList.remove('open');
  const openMenu = () => document.getElementById('menu')?.classList.add('open');
  const closeMenu = () => document.getElementById('menu')?.classList.remove('open');

  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    document.getElementById('art-gallery-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredArtworks = activeCategory === '全部畫作'
    ? artworks
    : artworks.filter(item => item.category === activeCategory);
  const totalPages = Math.max(1, Math.ceil(filteredArtworks.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedArtworks = filteredArtworks.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const subtotal = cart.reduce((s, i) => s + i.price, 0);
  const isFullDiscount = subtotal >= 5000;
  const hasDiscount = isVip || isFullDiscount;
  const total = hasDiscount ? Math.round(subtotal * 0.9) : subtotal;
  const discountText = isVip ? ' (已享 VIP 9折)' : (isFullDiscount ? ' (已享滿5000九折)' : '');

  return (
    <div style={{ minHeight: '100vh', background: '#120d0b', color: '#d4c9bc' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
          /* 純正深焙咖啡褐底（零發黃霧感、溫潤耐看）＋ 鮮明金屬金邊與濃底按鈕 */
          --bg: #120d0b;
          --card: #1c1512;
          --card-soft: #16100e;
          --card-deep: #0e0a08;
          --border: rgba(206, 166, 88, 0.3);
          --border-strong: rgba(216, 178, 96, 0.62);
          --text: #d4c9bc;
          --text-muted: #a39586;
          --gold: #cfa550;
          --gold-edge: #e2c27a;
          --gold-l: #e8cfa0;
          --gold-bright: #f2dca2;
          color-scheme: dark;
        }
        html, body {
          background: #120d0b !important;
          color: #d4c9bc !important;
          -webkit-text-size-adjust: 100%;
          text-size-adjust: 100%;
          forced-color-adjust: none;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
        }
        body {
          line-height: 1.8;
          letter-spacing: 0.3px;
          padding-bottom: 64px;
          -webkit-touch-callout: none;
          overflow-x: hidden;
        }
        img {
          -webkit-user-drag: none;
          user-select: none;
          pointer-events: auto;
        }
        button {
          -webkit-appearance: none;
          appearance: none;
          font-family: inherit;
          forced-color-adjust: none;
        }
        header {
          background: rgba(18, 13, 11, 0.97) !important;
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--border);
          padding: 12px 14px;
          position: sticky;
          top: 0;
          z-index: 500;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }

        /* ✨ 精品香檳鎏金漸層字（在深咖底上銳利清晰、不刺眼） */
        .gold-grad-text {
          color: var(--gold-edge);
          background: linear-gradient(180deg, #f3e0b0 0%, #d4ab58 58%, #a87e31 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        /* 主漸層金屬金按鈕（VIP／結帳） */
        .btn {
          background: linear-gradient(135deg, #ebd296 0%, #c99c42 52%, #9e7426 100%) !important;
          color: #120d0b !important;
          border: 1.5px solid #f2dca2;
          box-shadow: inset 0 1px 0 rgba(255, 249, 232, 0.42), 0 3px 12px rgba(0, 0, 0, 0.42);
          padding: 8px 16px;
          border-radius: 18px;
          font-size: 0.81rem;
          font-weight: 700;
          letter-spacing: 0.6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1.2;
        }
        .btn-o {
          background: linear-gradient(180deg, #241913 0%, #100b08 100%) !important;
          border: 1.5px solid var(--gold) !important;
          color: var(--gold-bright) !important;
          box-shadow: inset 0 1px 0 rgba(242, 220, 162, 0.2);
        }

        /* 💎 VIP 專屬深咖金框卡（純正深咖底＋立體金框，不發黃） */
        .vip-card {
          scroll-margin-top: 72px;
          background: linear-gradient(155deg, #251a14 0%, #17100d 56%, #1f1611 100%);
          border: 1.5px solid rgba(212, 172, 84, 0.65);
          box-shadow: inset 0 1px 0 rgba(242, 220, 162, 0.24), 0 6px 20px rgba(0, 0, 0, 0.45);
          border-radius: 12px;
          padding: 18px 16px;
          text-align: center;
          margin-bottom: 20px;
        }

        /* 🏛️ 主題深咖金邊橫幅（創立初衷／學術專論總覽／輔導重點） */
        .theme-gold-banner {
          background: linear-gradient(155deg, #241914 0%, #17110e 58%, #1d1511 100%);
          border: 1px solid rgba(212, 172, 84, 0.56);
          box-shadow: inset 0 1px 0 rgba(242, 220, 162, 0.2);
          border-radius: 10px;
          padding: 15px 14px;
          text-align: center;
        }

        .section-block {
          scroll-margin-top: 72px;
          margin-top: 28px;
        }
        .section-title {
          position: relative;
          padding-left: 12px;
          margin: 0 0 8px 0;
          font-weight: 700;
          font-size: 1.14rem;
          letter-spacing: 1.4px;
          line-height: 1.38;
          color: var(--gold-edge);
          background: linear-gradient(180deg, #f3e0b0 0%, #d4ab58 58%, #a87e31 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .section-title::before {
          content: '';
          position: absolute;
          left: 0;
          top: 3px;
          bottom: 3px;
          width: 3.5px;
          border-radius: 2px;
          background: linear-gradient(180deg, #f3e0b0 0%, #cfa550 58%, #8f6823 100%);
          -webkit-background-clip: border-box;
          background-clip: border-box;
        }
        .section-sub {
          font-size: 0.81rem;
          color: var(--text-muted);
          line-height: 1.78;
          margin: 0 0 13px 0;
          padding-left: 4px;
        }
        .nav-link {
          color: var(--gold-bright);
          font-weight: 600;
          font-size: 0.93rem;
          letter-spacing: 0.8px;
          text-decoration: none;
          padding: 7px 2px;
          border-bottom: 1px solid rgba(206, 166, 88, 0.16);
        }
        @keyframes cartBump {
          0% { transform: scale(1); }
          40% { transform: scale(1.14); box-shadow: 0 0 10px rgba(212, 172, 84, 0.6); }
          100% { transform: scale(1); }
        }
        .cart-bump { animation: cartBump 0.35s ease; }

        /* 🛒 全站主要購買按鈕（濃深黑咖底＋加粗 1.5px 顯目金線＋高辨識亮金字） */
        .art-btn-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-top: 10px;
        }
        .btn-art-buy {
          width: 100%;
          height: 36px;
          padding: 0 8px;
          border-radius: 17px;
          background: linear-gradient(180deg, #2d1f14 0%, #120c08 100%) !important;
          color: #f4dfa4 !important;
          border: 1.5px solid #d6ae55 !important;
          box-shadow: inset 0 1px 0 rgba(247, 228, 176, 0.3), 0 2px 8px rgba(0, 0, 0, 0.5);
          font-size: 0.79rem;
          font-weight: 700;
          letter-spacing: 0.6px;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1;
          cursor: pointer;
          transition: transform 0.12s ease, background 0.18s ease;
        }
        .btn-art-buy:active {
          background: linear-gradient(180deg, #3c2a1b 0%, #1c130d 100%) !important;
          transform: scale(0.98);
        }
        .btn-art-link {
          width: 100%;
          height: 29px;
          padding: 0 8px;
          border-radius: 15px;
          background: transparent !important;
          color: var(--text-muted) !important;
          border: 1px solid rgba(206, 166, 88, 0.28) !important;
          font-size: 0.72rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1;
          cursor: pointer;
        }

        /* 展開收合鈕 */
        .art-guide-toggle {
          width: 100%;
          background: linear-gradient(180deg, #221813 0%, #17110e 100%) !important;
          border: 1px solid var(--border-strong) !important;
          color: var(--gold-edge) !important;
          border-radius: 9px;
          padding: 10px 14px;
          margin-bottom: 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 0.81rem;
          font-weight: 600;
          letter-spacing: 0.4px;
          text-align: left;
          cursor: pointer;
        }

        /* 畫區頁籤與分頁 */
        .art-tabs {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 5px;
          margin: 12px 0 10px 0;
        }
        .art-tab {
          padding: 9px 2px;
          border-radius: 8px;
          background: var(--card) !important;
          border: 1px solid var(--border) !important;
          color: var(--gold-edge) !important;
          font-size: clamp(11px, 2.9vw, 13px);
          font-weight: 600;
          text-align: center;
          white-space: nowrap;
          cursor: pointer;
          transition: 0.2s;
        }
        .art-tab.active {
          background: linear-gradient(135deg, #ebd296 0%, #c99c42 52%, #9e7426 100%) !important;
          color: #120d0b !important;
          border-color: #f2dca2 !important;
        }
        .art-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin: 14px 0 24px 0;
        }
        .art-page-btn {
          padding: 7px 16px;
          border-radius: 16px;
          background: var(--card-deep) !important;
          border: 1.5px solid var(--gold) !important;
          color: var(--gold-bright) !important;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
        }
        .art-page-btn:disabled { opacity: 0.35; cursor: not-allowed; }

        .wrap {
          max-width: 780px;
          margin: 0 auto;
          padding: 14px 12px;
        }
        @media (min-width: 600px) {
          .wrap { padding: 16px; }
        }

        /* 📚 書籍＆學術專論：深咖卡片左右平衡 */
        .book-card {
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.32);
          border-radius: 10px;
          padding: 13px;
          margin-bottom: 12px;
          display: grid;
          grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr);
          gap: 12px;
          align-items: stretch;
        }
        .book-left {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 8px;
          min-width: 0;
        }
        .book-left img {
          width: 100%;
          aspect-ratio: 16/9;
          object-fit: cover;
          border-radius: 7px;
          border: 1px solid var(--border);
          display: block;
          cursor: pointer;
        }
        .book-left img.academic-img {
          object-fit: contain;
          background: #0e0a08;
        }
        .book-desc {
          font-size: clamp(11.5px, 2.8vw, 12.5px);
          color: var(--text-muted);
          line-height: 1.55;
          text-align: center;
          text-wrap: balance;
          margin: 0;
        }
        .book-right {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 7px;
          border-left: 1px solid rgba(206, 166, 88, 0.24);
          padding-left: 12px;
          min-width: 0;
        }
        .book-title {
          color: var(--gold-bright);
          font-size: clamp(14px, 3.6vw, 16px);
          font-weight: 700;
          letter-spacing: 0.6px;
          text-align: center;
          line-height: 1.3;
          margin: 0;
        }
        .book-price {
          color: var(--gold-edge);
          font-weight: 700;
          font-size: clamp(14.5px, 3.6vw, 16px);
          text-align: center;
          line-height: 1.2;
          margin-bottom: 3px;
        }
        .book-right .btn-art-buy { height: 35px; font-size: clamp(12px, 3vw, 13px); padding: 0 6px; }
        .book-right .btn-art-link { height: 29px; font-size: clamp(11px, 2.7vw, 12px); padding: 0 6px; }

        /* 2x2 服務網格 */
        .grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 16px;
        }

        /* 🎨 48 畫作：手機 2 欄、電腦 3 欄 */
        .art-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 16px;
        }
        @media (min-width: 600px) {
          .art-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        .s-card {
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.28);
          border-radius: 10px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          overflow: hidden;
        }

        /* 🐑 十二生肖：雙欄並排＋卡內左右平衡＋深濃底色顯目圖標與購買鈕 */
        .zodiac-pair-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 16px;
        }
        @media (min-width: 600px) {
          .zodiac-pair-grid { gap: 11px; }
        }
        .zodiac-duo-card {
          background: linear-gradient(165deg, #201814 0%, #18120f 100%);
          border: 1px solid rgba(206, 166, 88, 0.34);
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
          border-radius: 10px;
          padding: 9px 7px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 7px;
          min-width: 0;
        }
        @media (min-width: 600px) {
          .zodiac-duo-card { padding: 12px 12px; gap: 9px; }
        }
        .zodiac-split {
          display: grid;
          grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
          gap: 6px;
          align-items: center;
        }
        @media (min-width: 600px) {
          .zodiac-split {
            grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
            gap: 10px;
          }
        }
        .zodiac-left {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .zodiac-head {
          display: flex;
          align-items: center;
          gap: 5px;
          min-width: 0;
        }
        /* 加重深咖黑底＋加粗 1.5px 雙金環印章，顯目高級 */
        .zodiac-seal {
          width: clamp(28px, 7.4vw, 36px);
          height: clamp(28px, 7.4vw, 36px);
          flex-shrink: 0;
          border-radius: 50%;
          border: 1.5px solid #d9b25a;
          box-shadow: inset 0 0 0 2px #0c0806, inset 0 0 0 3px rgba(217, 178, 90, 0.52), 0 2px 6px rgba(0, 0, 0, 0.55);
          background: radial-gradient(circle at 35% 30%, #261b13 0%, #0c0806 78%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #f4dfa4;
          font-family: "Noto Serif TC", "Songti TC", "PMingLiU", Georgia, serif;
          font-size: clamp(10px, 2.6vw, 13px);
          font-weight: 700;
          letter-spacing: 0;
          line-height: 1;
        }
        .zodiac-name {
          color: var(--gold-bright);
          font-size: clamp(12.5px, 3.3vw, 15px);
          font-weight: 700;
          letter-spacing: 0.4px;
          line-height: 1.2;
          white-space: nowrap;
          margin: 0;
        }
        .zodiac-tag {
          color: var(--gold-edge);
          font-size: clamp(10px, 2.65vw, 12px);
          font-weight: 600;
          letter-spacing: 0;
          line-height: 1.25;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .zodiac-right {
          border-left: 1px solid rgba(206, 166, 88, 0.24);
          padding-left: 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          min-width: 0;
        }
        @media (min-width: 600px) {
          .zodiac-right { padding-left: 10px; gap: 6px; }
        }
        .zodiac-price {
          color: var(--gold-bright);
          font-weight: 700;
          font-size: clamp(12px, 3.15vw, 14.5px);
          line-height: 1.15;
          white-space: nowrap;
        }
        /* 生肖顯目購買按鈕：濃深底＋1.5px 加粗金框 */
        .btn-zodiac-buy {
          width: 100%;
          height: clamp(27px, 7.2vw, 32px);
          padding: 0 3px;
          border-radius: 15px;
          background: linear-gradient(180deg, #2d1f14 0%, #120c08 100%) !important;
          color: #f4dfa4 !important;
          border: 1.5px solid #d6ae55 !important;
          box-shadow: inset 0 1px 0 rgba(247, 228, 176, 0.3), 0 2px 6px rgba(0, 0, 0, 0.48);
          font-size: clamp(10px, 2.65vw, 12px);
          font-weight: 700;
          letter-spacing: 0.3px;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1;
          cursor: pointer;
          transition: transform 0.12s ease;
        }
        .btn-zodiac-buy:active {
          background: linear-gradient(180deg, #3c2a1b 0%, #1c130d 100%) !important;
          transform: scale(0.97);
        }
        .zodiac-desc {
          border-top: 1px dashed rgba(206, 166, 88, 0.2);
          padding-top: 6px;
          font-size: clamp(10.5px, 2.75vw, 12px);
          color: var(--text-muted);
          line-height: 1.48;
          text-align: center;
          text-wrap: balance;
          margin: 0;
        }

        .drawer {
          position: fixed;
          top: 0;
          right: -100%;
          width: 100%;
          max-width: 330px;
          height: 100%;
          background: var(--card);
          border-left: 1px solid var(--border);
          z-index: 1000;
          padding: 16px;
          transition: 0.3s;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
        }
        .drawer.open { right: 0; }
        input, textarea {
          width: 100%;
          padding: 10px 12px;
          margin-bottom: 9px;
          background: #120d0b !important;
          border: 1px solid var(--border);
          color: #d4c9bc !important;
          border-radius: 7px;
          font-size: 0.88rem;
          -webkit-appearance: none;
          appearance: none;
        }
        input::placeholder, textarea::placeholder {
          color: #7d7064;
        }
        .notice-box {
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.3);
          border-radius: 10px;
          padding: 16px;
          margin: 14px 0;
          font-size: 0.82rem;
          color: var(--text);
          line-height: 1.85;
        }
        .notice-box h4 {
          color: var(--gold-edge);
          margin-bottom: 9px;
          font-size: 0.94rem;
          font-weight: 700;
        }
        .notice-box ul { padding-left: 18px; }
        .notice-box li { margin-bottom: 8px; }
        .lightbox-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(10, 7, 5, 0.92);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(4px);
        }
        .lightbox-content {
          position: relative;
          max-width: 92%;
          max-height: 90%;
          text-align: center;
        }
        .lightbox-content img {
          width: 100%;
          height: auto;
          max-height: 80vh;
          object-fit: contain;
          border-radius: 8px;
          border: 1.5px solid var(--gold);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.65);
        }
        .lightbox-close {
          position: absolute;
          top: -44px;
          right: 0;
          background: var(--card-deep);
          border: 1.5px solid var(--gold);
          color: var(--gold-bright);
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.84rem;
          font-weight: 700;
          cursor: pointer;
        }
      `}</style>

      <header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div style={{ width: '36px', height: '36px', flexShrink: 0, border: '1.5px solid #d9b25a', boxShadow: 'inset 0 0 0 2px #0c0806, inset 0 0 0 3px rgba(217, 178, 90, 0.45)', background: '#0c0806', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f4dfa4', fontWeight: '700', fontSize: '0.96rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
            <h1 className="gold-grad-text" style={{ fontSize: '1.02rem', fontWeight: '700', letterSpacing: '1.6px', whiteSpace: 'nowrap', lineHeight: 1.15, margin: 0 }}>品心美學</h1>
            <p style={{ fontSize: '0.67rem', color: 'var(--text-muted)', letterSpacing: '0.6px', whiteSpace: 'nowrap', lineHeight: 1.15, margin: 0 }}>彭品心老師官方網站</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <button id="header-cart-btn" className="btn btn-o" onClick={openCart}>🛒 購物車({cart.length})</button>
          <button className="btn btn-o" onClick={openMenu}>☰ 選單</button>
        </div>
      </header>

      <div className="drawer" id="menu">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid var(--border)' }}>
          <h3 className="gold-grad-text" style={{ fontWeight: '700', fontSize: '1.04rem', letterSpacing: '1.5px' }}>網站導覽</h3>
          <button onClick={closeMenu} style={{ background: 'none', border: 'none', color: 'var(--gold-bright)', fontSize: '1.25rem', cursor: 'pointer' }}>✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <a href="#vip" onClick={closeMenu} className="nav-link">💎 VIP 880 會員專屬福利</a>
          <a href="#intro" onClick={closeMenu} className="nav-link">📖 創立初衷</a>
          <a href="#books" onClick={closeMenu} className="nav-link">📚 學術文學著作</a>
          <a href="#academic" onClick={closeMenu} className="nav-link">📜 學術專論電子書</a>
          <a href="#services" onClick={closeMenu} className="nav-link">💠 紫墨科學數字美學</a>
          <a href="#zodiac" onClick={closeMenu} className="nav-link">🐑 2027 十二生肖流年全解析</a>
          <a href="#contact" onClick={closeMenu} className="nav-link">📞 聯絡方式</a>
          <a href="#art" onClick={closeMenu} className="nav-link">🎨 原創科學五行美學畫</a>
          <a href="#legal" onClick={closeMenu} className="nav-link">⚖️ 法律責任與聲明</a>
        </div>
      </div>

      <div className="wrap">
        <div style={{ width: '100%', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-strong)', marginBottom: '16px' }}>
          <img src="/1792354723564.png" style={{ width: '100%', display: 'block' }} alt="品心美學首圖" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} />
        </div>

        {/* 💎 VIP 880 深咖金框尊榮區 */}
        <div id="vip" className="vip-card">
          <h3 style={{ fontWeight: '700', fontSize: '1.05rem', letterSpacing: '1.2px', marginBottom: '7px' }}>
            <span style={{ marginRight: '5px' }}>✨</span>
            <span className="gold-grad-text">VIP 880 會員專屬福利</span>
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text)', marginBottom: '13px', textWrap: 'balance', lineHeight: 1.75 }}>
            享有全館著作、學術專論、科學數字配置、流年全解析與原創美學畫作<strong style={{ color: 'var(--gold-bright)' }}>終身九折</strong>禮遇
          </p>
          <button className="btn" onClick={(e) => addToCart('VIP 880 終身會員方案', 880, 'VIP880', e)}>加入 VIP 880 方案 (NT$ 880)</button>
        </div>

        {/* 第一核心：創立初衷 */}
        <section id="intro" className="notice-box" style={{ scrollMarginTop: '72px', padding: '20px 18px' }}>
          <div className="theme-gold-banner" style={{ marginBottom: '16px' }}>
            <h2 className="gold-grad-text" style={{ fontSize: '1.24rem', marginBottom: '5px', fontWeight: '700', letterSpacing: '3px' }}>創立初衷</h2>
            <p style={{ color: 'var(--gold-edge)', fontSize: '0.92rem', fontWeight: '600', margin: 0, letterSpacing: '3px' }}>延續學術 ・ 傳遞美好</p>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--gold-l)', marginBottom: '12px', lineHeight: '1.85', textAlign: 'center' }}>
            喧囂的世間，每個人都在找尋安放靈魂的角落，這裡是集科學數理、舒心療癒、藝術美學與磁場和諧於一體的養心家園，品心 ｜ 紫墨老師歡迎您的到來。
          </p>
          <p style={{ fontSize: '0.82rem', color: 'var(--text)', lineHeight: '1.85', marginBottom: '14px' }}>
            老師十歲承襲家祖爺爺「精準測數字」數學推演絕學，傾注一生對數理邏輯、學術文學、美學架構與跨領域學問的深耕鑽研。歷經數十載的實務驗證與生活沉澱，她將畢生學術研究成果化繁為簡，落實於現代人與空間環境的實際需求；以「以文養心、以畫養眼、以數調氣」為核心系統，陪伴每一位有緣人建立清晰篤定的生活秩序，於日常細微之處滋養身心。
          </p>
          <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.82rem', lineHeight: '1.85', color: 'var(--text)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
              <span style={{ fontSize: '1rem', lineHeight: '1.6', flexShrink: 0 }}>🧭</span>
              <p style={{ margin: 0 }}>
                <strong style={{ color: 'var(--gold-edge)' }}>精準測數字・科學邏輯引導：</strong>以嚴密的數學與科學邏輯推演數字規律，絕不同於民間簡單淺顯的拆字筆畫總和，陪您看清問題核心、建立清晰篤定的方向。
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
              <span style={{ fontSize: '1rem', lineHeight: '1.6', flexShrink: 0 }}>💠</span>
              <p style={{ margin: 0 }}>
                <strong style={{ color: 'var(--gold-edge)' }}>科學和數合五行・全面磁場調頻：</strong>跳脫民間表面僅看手機尾數的做法，完整融合整串數字和數、自身五行與色彩頻率配置，透過科學邏輯溫和調和日常與空間磁場，輔助您穩步提升生活品質與發展格局。
              </p>
            </div>
          </div>
        </section>

        {/* 以文養心：學術文學著作 */}
        <section id="books" className="section-block">
          <h3 className="section-title">學術文學著作</h3>
          <p className="section-sub">以文養心｜彭品心老師深具思維深度與人文底蘊的經典力作，引領讀者建立高維度邏輯視角與生命轉折。</p>

          <div className="book-card">
            <div className="book-left">
              <img
                src="/1792440195898.jpg"
                alt="生命的出口"
                onClick={() => setActiveImage('/1792440195898.jpg')}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
              <p className="book-desc">心靈轉折與思維突圍經典力作。</p>
            </div>
            <div className="book-right">
              <h4 className="book-title">生命的出口</h4>
              <div className="book-price">NT$ 269</div>
              <button type="button" className="btn-art-buy" onClick={(e) => addToCart('生命的出口', 269, 'book-exit', e)}>加入購物車</button>
              <button type="button" className="btn-art-link" onClick={() => {
                const url = window.location.origin + '/exit';
                navigator.clipboard.writeText(url);
                alert('已複製《生命的出口》專屬分頁連結！');
              }}>🔗 複製專屬連結</button>
            </div>
          </div>

          <div className="book-card">
            <div className="book-left">
              <img
                src="/1792450518058.jpg"
                alt="進階思維的後裔"
                onClick={() => setActiveImage('/1792450518058.jpg')}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
              <p className="book-desc">開啟高維度邏輯思維與人生格局。</p>
            </div>
            <div className="book-right">
              <h4 className="book-title">進階思維的後裔</h4>
              <div className="book-price">NT$ 269</div>
              <button type="button" className="btn-art-buy" onClick={(e) => addToCart('進階思維的後裔', 269, 'book-descendant', e)}>加入購物車</button>
              <button type="button" className="btn-art-link" onClick={() => {
                const url = window.location.origin + '/descendant';
                navigator.clipboard.writeText(url);
                alert('已複製《進階思維的後裔》專屬分頁連結！');
              }}>🔗 複製專屬連結</button>
            </div>
          </div>
        </section>

        {/* 📜 學術專論電子書區 */}
        <section id="academic" className="section-block">
          <h3 className="section-title">學術專論電子書</h3>
          <p className="section-sub">正本清源｜嚴考《周易・繫辭》與《周禮・考工記》，還原正統河圖洛書數理法度與五方正色科學美學。</p>

          <div className="theme-gold-banner" style={{ marginBottom: '13px' }}>
            <p style={{ fontSize: '0.74rem', color: 'var(--gold)', letterSpacing: '2px', marginBottom: '4px' }}>品心美學 ・ 東方數理與五行專論系列</p>
            <h4 className="gold-grad-text" style={{ fontSize: '1.05rem', fontWeight: '700', letterSpacing: '1.4px', marginBottom: '6px' }}>正統河圖洛書與五方正色全解析</h4>
            <p style={{ fontSize: '0.79rem', color: 'var(--text-muted)', lineHeight: '1.75', margin: 0, textWrap: 'balance' }}>
              四冊獨立專論皆為完整長篇 PDF 電子典藏版，附清晰數理結構與色票對照；付款後由專人以 Email 寄送，點擊左側圖卡可放大預覽核心總表。
            </p>
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowAcademicGuide(prev => !prev)}
            aria-expanded={showAcademicGuide}
          >
            <span>📌 學術電子書寄送方式與閱讀說明</span>
            <span style={{ flexShrink: 0, color: 'var(--gold-bright)', fontSize: '0.75rem' }}>{showAcademicGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showAcademicGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '14px' }}>
              <ul style={{ listStyle: 'none', paddingLeft: '0', fontSize: '0.8rem', lineHeight: '1.8' }}>
                <li><strong style={{ color: 'var(--gold-edge)' }}>1. 寄送方式：</strong>全系列均為高解析排版 PDF 電子專論，付款確認後將直接寄送至您結帳填寫的電子信箱，手機、平板與電腦皆可永久保存閱讀。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>2. 單冊獨立選購：</strong>每冊皆為完整獨立之學術主題，可依需求單獨購買；日後將持續推出更多東方數理與美學專論。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>3. 版權與鑑賞期聲明：</strong>本電子書屬非以有形媒介提供之數位內容，不適用 7 天鑑賞期法規，檔案一經 Email 寄出恕不退費；限購買者個人閱讀收藏，嚴禁轉傳或商業重製。</li>
              </ul>
            </div>
          )}

          {ACADEMIC_BOOKS.map((book) => (
            <div className="book-card" key={book.id}>
              <div className="book-left">
                <img
                  src={book.img}
                  alt={book.title}
                  className="academic-img"
                  onClick={() => setActiveImage(book.img)}
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />
                <p className="book-desc">{book.desc}</p>
              </div>
              <div className="book-right">
                <h4 className="book-title">{book.title}</h4>
                <div className="book-price">NT$ {book.price}</div>
                <button
                  type="button"
                  className="btn-art-buy"
                  onClick={(e) => addToCart(`學術專論《${book.title}》(PDF電子書)`, book.price, book.id, e)}
                >
                  加入購物車
                </button>
                <button
                  type="button"
                  className="btn-art-link"
                  onClick={() => {
                    const url = window.location.origin + '/#academic';
                    navigator.clipboard.writeText(url);
                    alert(`已複製《${book.title}》學術專論區連結！`);
                  }}
                >
                  🔗 複製專屬連結
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* 第二核心：以數調氣（紫墨科學數字美學） */}
        <section id="services" className="section-block">
          <h3 className="section-title">紫墨科學數字美學</h3>
          <p className="section-sub">以數調氣｜結合嚴謹的科學和數邏輯與五行生旺平衡，量身配置手機、車牌與門牌數字，涵養日常穩健磁場。</p>

          <div className="theme-gold-banner" style={{ marginBottom: '14px', textAlign: 'left', padding: '15px 16px' }}>
            <div style={{ textAlign: 'center', margin: '0 0 8px 0' }}>
              <p style={{ fontSize: '0.79rem', color: 'var(--gold)', fontWeight: '600', letterSpacing: '1.2px', margin: '0 0 3px 0' }}>
                🎯 輔導重點 ｜ 以數調氣
              </p>
              <p className="gold-grad-text" style={{ fontSize: '0.96rem', fontWeight: '700', letterSpacing: '1.2px', margin: 0 }}>
                改變自己，先從改變磁場開始
              </p>
            </div>
            <p style={{ fontSize: '0.81rem', color: 'var(--text)', lineHeight: '1.85', margin: 0 }}>
              以<strong style={{ color: 'var(--gold-edge)' }}>「科學和數合五行」</strong>為核心邏輯，絕不同於民間單看手機尾數或表面拆字筆畫的做法；由老師親自逐一解析整串數字結構，並對照您的<strong style={{ color: 'var(--gold-edge)' }}>自身五行進行生旺與平衡調整</strong>，以養心養眼的正統科學方法，陪您在日常中穩固正向磁場，循序提升生活品質與發展格局。
            </p>
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowServiceGuide(prev => !prev)}
            aria-expanded={showServiceGuide}
          >
            <span>📌 購買服務注意事項與流程說明</span>
            <span style={{ flexShrink: 0, color: 'var(--gold-bright)', fontSize: '0.75rem' }}>{showServiceGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showServiceGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '14px' }}>
              <ul style={{ listStyle: 'none', paddingLeft: '0', fontSize: '0.8rem', lineHeight: '1.8' }}>
                <li><strong style={{ color: 'var(--gold-edge)' }}>1. 預約流程：</strong>手機、車牌、住址、店鋪專屬科學數字配置，須請您先自行向相關單位申請或初步選定您喜歡的 3～5 組候選號碼，再透過預約表單提供給紫墨老師，老師將為您進行人工深度和數解析與最終平衡配置。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>2. 專業鑑定聲明：</strong>經過老師科學和數分析之後，如若您的原生號碼本身即與您的自身五行高度契合、結構平衡，便是最理想的數字配置，無須額外更換；然而，老師同樣會收取您的專業分析費用，還請貴賓尊重正統學術與專業推演的價值。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>3. 服務性質與鑑賞期例外：</strong>本服務屬「例外商品類別」，不適用 7 天鑑賞期法規（依消費者要求所為之客製化給付及一經提供即為完成之線上服務）。確認開始執行後，恕不接受無理由退款。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>4. 理性參考：</strong>所有科學數字配置與磁場調頻旨在輔助提升生活品質、思緒清明與日常狀態，自身踏實努力與正向心念亦為成就之本。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>5. 備註填寫：</strong>購買服務請在備註欄位填寫您的出生年月日時（用以核對個人五行屬性），及現有號碼與欲評估更換的候選號碼。</li>
              </ul>
            </div>
          )}

          <div className="grid">
            <div className="s-card">
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-bright)', fontSize: '0.93rem', marginBottom: '5px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>
                  <span>手機數字配置</span>
                </h4>
                <div style={{ color: 'var(--gold-edge)', fontWeight: '700', fontSize: '0.94rem', marginBottom: '5px' }}>NT$ 1,680</div>
                <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>科學和數調頻，穩固磁場。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e) => addToCart('手機數字配置', 1680, 'service-phone', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={() => {
                  const url = window.location.origin + '/phone';
                  navigator.clipboard.writeText(url);
                  alert('已複製「手機數字配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            <div className="s-card">
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-bright)', fontSize: '0.93rem', marginBottom: '5px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" /><circle cx="7" cy="17" r="2" /><path d="M9 17h6" /><circle cx="17" cy="17" r="2" /></svg>
                  <span>車牌數字配置</span>
                </h4>
                <div style={{ color: 'var(--gold-edge)', fontWeight: '700', fontSize: '0.94rem', marginBottom: '5px' }}>NT$ 1,880</div>
                <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>合五行校準，出行平順。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e) => addToCart('車牌數字配置', 1880, 'service-car', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={() => {
                  const url = window.location.origin + '/car';
                  navigator.clipboard.writeText(url);
                  alert('已複製「車牌數字配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            <div className="s-card">
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-bright)', fontSize: '0.93rem', marginBottom: '5px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                  <span>住址門牌配置</span>
                </h4>
                <div style={{ color: 'var(--gold-edge)', fontWeight: '700', fontSize: '0.94rem', marginBottom: '5px' }}>NT$ 3,680</div>
                <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>空間數理平衡，舒心氣場。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e) => addToCart('住址門牌配置', 3680, 'service-address', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={() => {
                  const url = window.location.origin + '/address';
                  navigator.clipboard.writeText(url);
                  alert('已複製「住址門牌配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            <div className="s-card">
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-bright)', fontSize: '0.93rem', marginBottom: '5px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M3 9l1-5h16l1 5" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" /></svg>
                  <span>店鋪門牌配置</span>
                </h4>
                <div style={{ color: 'var(--gold-edge)', fontWeight: '700', fontSize: '0.94rem', marginBottom: '5px' }}>NT$ 5,680</div>
                <p style={{ fontSize: '0.77rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>商業磁場佈局，穩健格局。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e) => addToCart('店鋪門牌配置', 5680, 'service-store', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={() => {
                  const url = window.location.origin + '/store';
                  navigator.clipboard.writeText(url);
                  alert('已複製「店鋪門牌配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>
          </div>
        </section>

        {/* 🐑 2027 丁未年・十二生肖流年全解析（雙欄對稱並排＋卡內左右平衡） */}
        <section id="zodiac" className="section-block">
          <h3 className="section-title">2027 丁未年・十二生肖流年全解析</h3>
          <p className="section-sub">正本清源｜破除坊間三合六合盲信，回歸正統五行生剋本質，直指 2027 丁未火土之年的真實氣場與進退方向。</p>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowZodiacGuide(prev => !prev)}
            aria-expanded={showZodiacGuide}
          >
            <span>📌 流年全解析五大核心內容、交付方式與說明</span>
            <span style={{ flexShrink: 0, color: 'var(--gold-bright)', fontSize: '0.75rem' }}>{showZodiacGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showZodiacGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '14px' }}>
              <ul style={{ listStyle: 'none', paddingLeft: '0', fontSize: '0.8rem', lineHeight: '1.8' }}>
                <li><strong style={{ color: 'var(--gold-edge)' }}>1. 五行生剋正本清源：</strong>拒絕世俗盲目套用「三合、六合即大吉」的淺說，直從各生肖本氣五行與 2027 丁未火土的真實相生相剋關係推演，點出隱藏的消耗與轉機。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>2. 五大深度維度：</strong>每份專屬 PDF 手冊均包含【五行生剋總格局】【四季事業與財運節奏】【人際與情感避坑】【日常作息與情緒降燥調氣】及【五方正色平衡參考方向】。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>3. 數位交付：</strong>單一生肖獨立編纂為正式電子書（PDF），付款確認後由專人寄送至您的電子信箱。</li>
                <li><strong style={{ color: 'var(--gold-edge)' }}>4. 學術界線與例外聲明：</strong>生肖流年為年度大氣場總綱；個人精準喜忌、手機、門牌數理及綜合磁場評估仍以一對一推演為準。數位電子書不適用 7 天鑑賞期法規，檔案寄出後恕不退費。</li>
              </ul>
            </div>
          )}

          <div className="zodiac-pair-grid">
            {ZODIAC_2027.map((z) => (
              <div className="zodiac-duo-card" key={z.id}>
                <div className="zodiac-split">
                  <div className="zodiac-left">
                    <div className="zodiac-head">
                      <div className="zodiac-seal">{z.branch}{z.name}</div>
                      <h4 className="zodiac-name">肖{z.name}</h4>
                    </div>
                    <span className="zodiac-tag">{z.tag}</span>
                  </div>
                  <div className="zodiac-right">
                    <div className="zodiac-price">NT$ {ZODIAC_PRICE}</div>
                    <button
                      type="button"
                      className="btn-zodiac-buy"
                      onClick={(e) => addToCart(`2027 丁未年肖${z.name}流年全解析 (PDF電子書)`, ZODIAC_PRICE, z.id, e)}
                    >
                      加入購物車
                    </button>
                  </div>
                </div>
                <p className="zodiac-desc">{z.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 📞 聯絡方式區塊 */}
        <section id="contact" className="section-block">
          <h3 className="section-title">生命值得更好地待遇</h3>
          <p className="section-sub">專屬預約與官方聯繫管道</p>
          <div className="notice-box" style={{ marginTop: '0', marginBottom: '12px' }}>
            <h4 style={{ color: 'var(--gold-edge)', marginBottom: '9px' }}>📞 聯絡方式與預約專線</h4>
            <p style={{ fontSize: '0.82rem', margin: '6px 0', color: 'var(--text)' }}><strong style={{ color: 'var(--gold-l)' }}>服務老師：</strong>彭品心（紫墨老師）</p>
            <p style={{ fontSize: '0.82rem', margin: '6px 0', color: 'var(--text)' }}><strong style={{ color: 'var(--gold-l)' }}>服務電話：</strong><a href="tel:0228323010" style={{ color: 'var(--gold-bright)', textDecoration: 'none' }}>02-28323010</a></p>
            <p style={{ fontSize: '0.82rem', margin: '6px 0', color: 'var(--text)' }}><strong style={{ color: 'var(--gold-l)' }}>預約電話：</strong><a href="tel:0987955906" style={{ color: 'var(--gold-bright)', textDecoration: 'none' }}>0987-955-906</a></p>
            <p style={{ fontSize: '0.82rem', margin: '6px 0', color: 'var(--text)' }}>
              <strong style={{ color: 'var(--gold-l)' }}>官方 LINE ID：</strong>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('0987955906');
                  alert('已複製官方 LINE ID：0987955906');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--gold-bright)', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.82rem', padding: 0 }}
              >
                0987955906（點擊複製）
              </button>
            </p>
            <p style={{ fontSize: '0.82rem', margin: '6px 0', color: 'var(--text)' }}><strong style={{ color: 'var(--gold-l)' }}>電子信箱：</strong><a href="mailto:aaa0987955906aaa@gmail.com" style={{ color: 'var(--gold-bright)', textDecoration: 'none' }}>aaa0987955906aaa@gmail.com</a></p>
            <p style={{ fontSize: '0.82rem', margin: '6px 0', color: 'var(--text)' }}><strong style={{ color: 'var(--gold-l)' }}>官方臉書粉專：</strong><a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold-bright)', textDecoration: 'underline', wordBreak: 'break-all' }}>https://www.facebook.com/pengpinxin/</a></p>
            <p style={{ fontSize: '0.82rem', margin: '10px 0 0 0', borderTop: '1px dashed var(--border)', paddingTop: '9px', color: 'var(--text-muted)' }}><strong style={{ color: 'var(--gold-l)' }}>工作時間：</strong>早上 10 點至晚上 10 點</p>
          </div>
        </section>

        {/* 第三核心：以畫養眼（原創科學五行美學畫｜每頁顯示 48 張） */}
        <section id="art" className="section-block">
          <h3 className="section-title">原創科學五行美學畫</h3>
          <p className="section-sub">以畫養眼｜依循科學五行色彩與構圖美學原創設計，調和居家與辦公空間氣場，於賞心悅目間涵養正向能量。</p>

          <div className="theme-gold-banner" style={{ marginBottom: '14px', textAlign: 'left', padding: '15px 16px' }}>
            <div style={{ textAlign: 'center', margin: '0 0 8px 0' }}>
              <p style={{ fontSize: '0.94rem', fontWeight: '700', letterSpacing: '1.2px', margin: 0 }}>
                <span style={{ marginRight: '4px' }}>🌟</span>
                <span className="gold-grad-text">輔導重點 ｜ 以畫養眼</span>
              </p>
            </div>
            <p style={{ fontSize: '0.81rem', color: 'var(--text)', lineHeight: '1.85', margin: 0 }}>
              藝術畫作不只是空間裝飾，更是日常視覺與磁場的溫和調頻。每幅原創畫作皆依循<strong style={{ color: 'var(--gold-edge)' }}>科學邏輯的五行色彩與構圖美學</strong>，結合您的<strong style={{ color: 'var(--gold-edge)' }}>自身五行屬性、色彩喜用與空間方位</strong>進行搭配，在養眼賞心之餘讓舒心氣場自然融入居家與辦公環境，輔助提升生活品質與正向能量。
            </p>
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowArtGuide(prev => !prev)}
            aria-expanded={showArtGuide}
          >
            <span>🎨 空間配置、4K／8K 輸出規格、裝裱與版權說明</span>
            <span style={{ flexShrink: 0, color: 'var(--gold-bright)', fontSize: '0.75rem' }}>{showArtGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showArtGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '14px' }}>
              <p style={{ fontSize: '0.81rem', lineHeight: '1.85', color: 'var(--text)', marginBottom: '10px' }}>
                品心美學科學五行數位藝術畫作，不僅適用於<strong style={{ color: 'var(--gold-edge)' }}>客廳、玄關、房間、餐廳、書房</strong>等居家空間，更是<strong style={{ color: 'var(--gold-edge)' }}>送人首選、豪宅首選</strong>，亦是傳遞心意與情感交流的雅緻之禮。高解析原圖檔購買後可永久保存，享有自由選框搭配的空間優勢，並可透過線上網路輕鬆印製畫作，依空間自由挑選做框規格與大小比例。
              </p>
              <p style={{ fontSize: '0.81rem', lineHeight: '1.85', color: 'var(--text)', marginBottom: '12px' }}>
                全系列提供 <strong style={{ color: 'var(--gold-edge)' }}>4K（5,000 像素以上）</strong> 與 <strong style={{ color: 'var(--gold-edge)' }}>8K（10,000 像素以上）</strong> 稀缺高解析原檔（直式／橫式），遠超一般網路縮圖；除了居家珍藏與禮贈，亦具有廣泛商用價值，適用於<strong style={{ color: 'var(--gold-edge)' }}>總裁與領導辦公室、茶舍、餐廳，以及各行各業開業典禮增彩</strong>，為空間注入溫潤氣場與生生不息的格局。
              </p>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '4px' }}>📩 數位藝術典藏與寄送</p>
                <p style={{ fontSize: '0.8rem', lineHeight: '1.75', color: 'var(--text)' }}>
                  付款確認後，專人將透過電子郵件直接寄送未壓縮超高畫質原圖大檔，請確保填寫正確的 Email 地址以利接收。
                </p>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '6px' }}>🖥️ 稀缺超高像素・科學無損輸出規格指南</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', lineHeight: '1.8', color: 'var(--text)' }}>
                  <li>
                    <strong style={{ color: 'var(--gold-edge)' }}>4K 高清珍藏版（5,000 像素以上）｜NT$ 1,280：</strong>
                    依藝術微噴科學標準實算，300 DPI 微距細節達 <strong style={{ color: 'var(--gold-l)' }}>42 cm</strong>、畫廊級 150 DPI 無損直出約 <strong style={{ color: 'var(--gold-l)' }}>85 cm</strong>，客廳沙發牆觀賞標準（100–120 DPI）最高可無損印製 <strong style={{ color: 'var(--gold-l)' }}>105～127 cm</strong>（適用：居家客廳沙發牆、書房、主臥、玄關）。
                  </li>
                  <li>
                    <strong style={{ color: 'var(--gold-edge)' }}>8K 巨幅大師版（10,000 像素以上）｜NT$ 2,480：</strong>
                    市場罕見萬級像素原檔！300 DPI 微距細節達 <strong style={{ color: 'var(--gold-l)' }}>85 cm</strong>、畫廊級 150 DPI 無損直出高達 <strong style={{ color: 'var(--gold-l)' }}>169 cm</strong>，大廳遠距觀賞標準（100–120 DPI）可無損印製 <strong style={{ color: 'var(--gold-l)' }}>210～254 cm 巨幅主牆</strong>，放大依然筆觸清晰絕不馬賽克（適用：挑高客廳、豪宅、企業辦公室主位、商業空間）。
                  </li>
                  <li>建議選擇<strong style={{ color: 'var(--gold-l)' }}>藝術微噴（Giclée）</strong>輸出以呈現最佳墨韻與層次。</li>
                </ul>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '6px' }}>🖼️ 客製化裝裱與印製建議</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', lineHeight: '1.75', color: 'var(--text)' }}>
                  <li>1. 推薦選擇側邊包邊（Canvas Wrap）的無框畫，展現藝術品完整氣韻。</li>
                  <li>2. 建議選用化纖油畫布（Polyester Canvas）或純棉藝術油畫布（Cotton Canvas）。</li>
                  <li>3. 4K 建議至蝦皮購物平台搜尋「客製化無框畫」服務，並直接將檔案傳給店家詢價與訂製。</li>
                  <li>4. 8K 以上建議 Google 搜尋本地大型印刷廠客製化印製與裝裱服務，並直接將檔案傳給店家詢價與訂製。</li>
                  <li>5. 避免陽光直射與潮濕環境，以保護作品長久保存。</li>
                </ul>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '6px' }}>📜 個人居家使用 vs. 商業空間授權條款</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', lineHeight: '1.8', color: 'var(--text)' }}>
                  <li>
                    <strong style={{ color: 'var(--gold-edge)' }}>個人居家珍藏授權（官網 4K／8K 直接選購適用）：</strong>
                    限購買者本人於居家空間（客廳、玄關、書房、臥室、餐廳）自用輸出裝裱，或作為非營利性質之私人禮贈。嚴禁將原圖檔轉售、重製實體畫作販售、用於商品包裝／廣告投放／品牌商標，或上傳至公開圖庫及 AI 模型訓練。
                  </li>
                  <li>
                    <strong style={{ color: 'var(--gold-edge)' }}>商業空間與企業專案授權（需另行洽詢授權）：</strong>
                    舉凡企業與總裁辦公室、飯店、茶舍、餐廳、診所、商業會館陳列、室內設計專案採購、開業批量印製，或客製化專屬商用圖案，請加入官方 LINE（0987955906）或來信洽詢專案報價與書面授權書。
                  </li>
                  <li>
                    <strong style={{ color: 'var(--gold-edge)' }}>著作權歸屬：</strong>
                    本站所有科學五行美學畫作之完整著作權均永久歸屬「品心美學／彭品心老師」所有；購買僅取得對應範圍之非專屬使用授權，而非買斷完整版權。
                  </li>
                </ul>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '4px' }}>⚠️ 數位商品不適用 7 天鑑賞期聲明</p>
                <p style={{ fontSize: '0.8rem', lineHeight: '1.8', color: 'var(--text)' }}>
                  <strong style={{ color: 'var(--gold-l)' }}>此商品屬「例外商品類別」，不適用 7 天鑑賞期法規。</strong>非以有形媒介提供之數位內容或一經提供即為完成之線上服務，經消費者事先同意始提供。高解析原圖大檔一經 Email 寄出即完成交付，恕不接受退換貨或退款。
                </p>
              </div>
            </div>
          )}

          {/* 畫作分類分頁籤 */}
          <div id="art-gallery-top" style={{ scrollMarginTop: '72px' }}>
            <div className="art-tabs">
              {ART_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`art-tab${activeCategory === cat ? ' active' : ''}`}
                  onClick={() => handleSelectCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.77rem', color: 'var(--text-muted)', marginBottom: '12px', padding: '0 2px' }}>
              <span>{activeCategory}｜共 {filteredArtworks.length} 幅（每頁顯示 {ITEMS_PER_PAGE} 幅）</span>
              {filteredArtworks.length > 0 && <span style={{ color: 'var(--gold-edge)' }}>第 {safePage} / {totalPages} 頁</span>}
            </div>
          </div>

          <div className="art-grid">
            {artworks.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', gridColumn: '1 / -1', textAlign: 'center', padding: '18px' }}>正在從雲端載入畫作或目前尚無畫作...</p>
            ) : filteredArtworks.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '24px 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '10px' }}>
                <p style={{ color: 'var(--text)', fontSize: '0.83rem', marginBottom: '10px' }}>「{activeCategory}」系列作品陸續分類上架中</p>
                <button type="button" className="btn btn-o" onClick={() => handleSelectCategory('全部畫作')}>先瀏覽全部畫作</button>
              </div>
            ) : (
              paginatedArtworks.map((item, idx) => (
                <div
                  className="s-card"
                  key={item.url || item.name + '-' + idx}
                  id={'art-card-' + encodeURIComponent(item.name)}
                  style={highlightedArt === item.name ? { border: '1.5px solid var(--gold)', boxShadow: '0 0 12px rgba(212, 172, 84, 0.38)' } : {}}
                >
                  <div>
                    <div style={{ position: 'relative', marginBottom: '7px' }}>
                      <img
                        src={item.url}
                        loading="lazy"
                        style={{ width: '100%', height: '115px', objectFit: 'cover', borderRadius: '7px', cursor: 'pointer', display: 'block' }}
                        alt={item.name}
                        onClick={() => setActiveImage(item.url)}
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                      />
                      <span style={{ position: 'absolute', bottom: '4px', right: '4px', fontSize: '0.6rem', background: 'rgba(14, 10, 8, 0.82)', color: '#e2c27a', padding: '2px 5px', borderRadius: '4px' }}>品心美學</span>
                    </div>
                    <div style={{ color: '#8a7e71', fontSize: '0.65rem', letterSpacing: '0.4px', marginBottom: '2px', wordBreak: 'break-all' }}>
                      {item.name.replace(/^Screenshot[\s_-]*/i, '')}
                    </div>
                    <h4 style={{ color: 'var(--gold-edge)', fontSize: '0.83rem', fontWeight: '600', letterSpacing: '0.8px' }}>{item.category || '科學五行美學'}</h4>
                  </div>

                  <div className="art-btn-group">
                    <button
                      type="button"
                      className="btn-art-buy"
                      onClick={(e) => addToCart(item.name + ' (4K原圖檔)', 1280, item.name + '-4K', e)}
                    >
                      選購 4K｜$1,280
                    </button>
                    <button
                      type="button"
                      className="btn-art-buy"
                      onClick={(e) => addToCart(item.name + ' (8K原圖檔)', 2480, item.name + '-8K', e)}
                    >
                      選購 8K｜$2,480
                    </button>
                    <button
                      type="button"
                      className="btn-art-link"
                      onClick={() => {
                        const url = window.location.origin + '/?art=' + encodeURIComponent(item.name);
                        navigator.clipboard.writeText(url);
                        alert('已複製「' + item.name + '」專屬直達連結！');
                      }}
                    >
                      🔗 複製專屬連結
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {totalPages > 1 && (
            <div className="art-pagination">
              <button
                type="button"
                className="art-page-btn"
                disabled={safePage <= 1}
                onClick={() => handlePageChange(safePage - 1)}
              >
                上一頁
              </button>
              <span style={{ fontSize: '0.81rem', color: 'var(--gold-bright)', fontWeight: '600' }}>
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                className="art-page-btn"
                disabled={safePage >= totalPages}
                onClick={() => handlePageChange(safePage + 1)}
              >
                下一頁
              </button>
            </div>
          )}
        </section>

        <section id="legal" className="notice-box" style={{ scrollMarginTop: '72px', marginTop: '26px' }}>
          <h4 style={{ fontWeight: '700', fontSize: '0.95rem', letterSpacing: '1px', marginBottom: '10px' }}>
            <span style={{ marginRight: '5px' }}>⚖️</span>
            <span className="gold-grad-text">法律責任、授權與鑑賞期例外聲明</span>
          </h4>
          <ul>
            <li><strong style={{ color: 'var(--gold-edge)' }}>不適用 7 天鑑賞期宣告（例外商品類別）：</strong>本站原創數位畫作原檔、學術專論電子書、十二生肖流年電子書與紫墨科學數字美學客製化配置服務，均屬《消費者保護法》通訊交易解除權合理例外情事之「例外商品類別」，不適用 7 天鑑賞期法規（非以有形媒介提供之數位內容或一經提供即為完成之線上服務，及依消費者要求所為之客製化給付，經消費者事先同意始提供）。檔案寄出或服務啟動後恕不退費。</li>
            <li><strong style={{ color: 'var(--gold-edge)' }}>居家與商業授權界定：</strong>官網直接選購之 4K／8K 數位原檔僅限「個人居家自用與非營利禮贈」；任何商業空間陳列、企業專案、設計公司配合或營利性再製，均須另行簽訂商業授權。</li>
            <li><strong style={{ color: 'var(--gold-edge)' }}>著作權保護與禁止盜用：</strong>本站所有學術文學著作（《生命的出口》、《進階思維的後裔》）、學術專論電子書、流年解析電子書、原創藝術畫作及影音內容，均受中華民國著作權法與國際公約保護。未經書面授權，任何人不得擅自重製、轉載、散布或作商業營利使用，違者必究，將依法追究民刑事法律責任。</li>
            <li><strong style={{ color: 'var(--gold-edge)' }}>免責聲明：</strong>本站提供的科學數字配置、五行色彩搭配、流年解析與學術文學內容，均屬數理邏輯研究、美學調頻與人文哲學探討範疇，不構成任何具體投資、法律或醫療保證。</li>
          </ul>
        </section>

        <footer style={{ borderTop: '1px dashed var(--border)', paddingTop: '16px', marginTop: '30px', fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
          <p>官方臉書粉專：<a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold-bright)', textDecoration: 'underline', marginLeft: '4px' }}>https://www.facebook.com/pengpinxin/</a></p>
        </footer>
      </div>

      {activeImage && (
        <div className="lightbox-overlay" onClick={() => setActiveImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setActiveImage(null)}>✕ 關閉</button>
            <img
              src={activeImage}
              alt="放大預覽"
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            />
          </div>
        </div>
      )}

      <div className="drawer" id="cart">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
          <h3 style={{ fontWeight: '700', fontSize: '1rem', letterSpacing: '0.8px' }}>
            <span style={{ marginRight: '5px' }}>🛒</span>
            <span className="gold-grad-text">購物車與結帳</span>
          </h3>
          <button onClick={closeCart} style={{ background: 'none', border: 'none', color: 'var(--gold-bright)', fontSize: '1.25rem', cursor: 'pointer' }}>✕</button>
        </div>

        {isVip && (
          <div style={{ background: '#140e0a', border: '1px solid var(--border-strong)', borderRadius: '7px', padding: '8px', marginBottom: '10px', textAlign: 'center' }}>
            <span style={{ color: 'var(--gold-bright)', fontSize: '0.81rem', fontWeight: '600' }}>👑 尊榮 VIP 9折會員已認證</span>
          </div>
        )}

        <div style={{ flexGrow: 1, overflowY: 'auto', marginBottom: '10px' }}>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '18px', fontSize: '0.83rem' }}>購物車是空的</p>
          ) : (
            cart.map((i, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '8px 0', borderBottom: '1px solid rgba(206, 166, 88, 0.16)', fontSize: '0.79rem' }}>
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text)' }}>{i.name}</span>
                <span style={{ flexShrink: 0, whiteSpace: 'nowrap', color: 'var(--gold-bright)', fontWeight: '600' }}>
                  NT$ {i.price}
                  <button onClick={() => removeFromCart(idx)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: '6px', fontSize: '0.74rem', textDecoration: 'underline' }}>刪除</button>
                </span>
              </div>
            ))
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
          <div style={{ background: '#140e0a', border: '1px solid var(--border-strong)', borderRadius: '7px', padding: '8px 10px', marginBottom: '8px', textAlign: 'center', fontSize: '0.79rem', color: 'var(--gold-bright)', fontWeight: '600' }}>
            {isFullDiscount ? '🎉 已達滿 5,000，自動享 9 折優惠' : '✨ 滿 5,000 自動打九折'}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.93rem', fontWeight: '700', color: 'var(--gold-bright)', marginBottom: '10px' }}>
            <span>總計：<span>NT$ {total} {discountText}</span></span>
          </div>
          <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="姓名" />
          <input type="text" value={cPhone} onChange={(e) => setCPhone(e.target.value)} onBlur={(e) => checkPhoneVip(e.target.value)} placeholder="已是會員請輸入您的手機號碼即可" />
          <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="Email（電子書與原圖檔寄送信箱）" />
          <input type="text" value={cAddress} onChange={(e) => setCAddress(e.target.value)} placeholder="收件地址" />
          <textarea value={cRemark} onChange={(e) => setCRemark(e.target.value)} rows={2} placeholder="備註（選填）"></textarea>

          <div
            role="checkbox"
            aria-checked={agreedTerms}
            tabIndex={0}
            onClick={() => setAgreedTerms(prev => !prev)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAgreedTerms(prev => !prev); } }}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              background: '#140e0a',
              border: agreedTerms ? '1.5px solid var(--gold)' : '1px solid var(--border)',
              borderRadius: '7px',
              padding: '9px 10px',
              marginBottom: '10px',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span
              style={{
                width: '16px',
                height: '16px',
                marginTop: '2px',
                flexShrink: 0,
                borderRadius: '4px',
                border: '1.5px solid var(--gold)',
                background: agreedTerms ? 'var(--gold)' : '#120d0b',
                color: '#120d0b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.74rem',
                fontWeight: 'bold',
                lineHeight: 1
              }}
            >
              {agreedTerms ? '✓' : ''}
            </span>
            <span style={{ fontSize: '0.74rem', lineHeight: '1.65', color: 'var(--text)' }}>
              我已詳閱並同意<strong style={{ color: 'var(--gold-edge)' }}>個人居家／商業空間授權條款</strong>；並事先同意本訂單所含數位畫作原檔、學術專論及生肖流年電子書（非以有形媒介提供之數位內容），與客製化科學數字配置服務（一經提供即為完成之線上服務），均屬<strong style={{ color: 'var(--gold-edge)' }}>「例外商品類別」，不適用 7 天鑑賞期法規</strong>。
            </span>
          </div>

          <button className="btn" style={{ width: '100%', marginTop: '2px', padding: '11px' }} onClick={handleCheckout} disabled={isCheckingOut}>
            {isCheckingOut ? '正在處理訂單與綠界跳轉...' : '確認送出訂單'}
          </button>
        </div>
      </div>
    </div>
  );
}
