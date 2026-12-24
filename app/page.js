'use client';
import { useState, useEffect } from 'react';
import CalendarBaziWidget from './components/CalendarBaziWidget';

const META_PIXEL_ID = '2001571467480785';
const ART_CATEGORIES = ['全部畫作', '五行山水', '五行聖像', '開運牡丹', '實境展示'];
const ITEMS_PER_PAGE = 24;

// 🎨 數位圖檔四檔學術定價與 300 DPI 標準輸出公分（純電子檔）
const ART_SPECS = [
  {
    key: '4K',
    price: 880,
    land: '32 × 18 cm',
    port: '18 × 32 cm',
    farNote: '',
  },
  {
    key: '8K',
    price: 1680,
    land: '64 × 36 cm',
    port: '36 × 64 cm',
    farNote: '',
  },
  {
    key: '12K',
    price: 2480,
    land: '96 × 54 cm',
    port: '54 × 96 cm',
    farNote: '',
  },
  {
    key: '16K',
    price: 3280,
    land: '128 × 72 cm',
    port: '72 × 128 cm',
    farNote: '遠看約 200 × 112／112 × 200 cm',
  },
];

// 📜 五行五方學習參考圖表（品心美學現代完整正確版，僅供學習參考，禁止盜用）
const REFERENCE_CHARTS = [
  {
    id: 'academic-hetu',
    title: '壹・河圖為體',
    img: '/1797041677387.jpg',
    desc: '河圖五行相生・火金方位平衡',
  },
  {
    id: 'academic-luoshu',
    title: '貳・洛書為用',
    img: '/1797441025812.jpg',
    desc: '洛書五行相剋・水木方位平衡',
  },
  {
    id: 'academic-origins',
    title: '參・正本清源',
    img: '/1797041693079.jpg',
    desc: '河圖洛書天干・五行數字區分',
  },
  {
    id: 'academic-colors',
    title: '肆・五方正色',
    img: '/1797041698916.jpg',
    desc: '五方正色體系・五行色彩脈絡',
  },
];

// ✨ 共用對稱雕花金線元件（使用 userSpaceOnUse 與實體多邊形橫條，確保各款手機與瀏覽器皆清晰呈現）
function GoldDivider({ id }) {
  return (
    <svg
      viewBox="0 0 320 24"
      width="260"
      height="20"
      fill="none"
      aria-hidden="true"
      className="gold-divider-svg"
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="320" y2="12">
          <stop offset="0%" stopColor="#a87e31" stopOpacity="0.35" />
          <stop offset="14%" stopColor="#d8b260" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#f6e4b6" stopOpacity="1" />
          <stop offset="86%" stopColor="#d8b260" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#a87e31" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {/* 左側端點菱形與連續實體金線 */}
      <polygon points="4,12 11,9.6 18,12 11,14.4" fill={`url(#${id})`} />
      <polygon points="17,11.4 114,11.15 114,12.85 17,12.6" fill={`url(#${id})`} />
      <polygon points="114,12 118.5,10 123,12 118.5,14" fill="#f3e0b0" />
      <path d="M123,12 C128.5,12 132,6.8 140,8.2 M123,12 C128.5,12 132,17.2 140,15.8" stroke={`url(#${id})`} strokeWidth="1.15" strokeLinecap="round" />

      {/* 中央對稱菱形雕花結 */}
      <polygon points="160,2.5 180,12 160,21.5 140,12" stroke={`url(#${id})`} strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M150,7.25 L170,16.75 M170,7.25 L150,16.75" stroke={`url(#${id})`} strokeWidth="0.95" />
      <polygon points="160,6.2 172,12 160,17.8 148,12" stroke="#f6e4b6" strokeWidth="1" strokeLinejoin="round" />
      <polygon points="160,9.4 164.8,12 160,14.6 155.2,12" fill="#f6e4b6" />

      {/* 右側連續實體金線與端點菱形 */}
      <path d="M197,12 C191.5,12 188,6.8 180,8.2 M197,12 C191.5,12 188,17.2 180,15.8" stroke={`url(#${id})`} strokeWidth="1.15" strokeLinecap="round" />
      <polygon points="197,12 201.5,10 206,12 201.5,14" fill="#f3e0b0" />
      <polygon points="206,11.15 303,11.4 303,12.6 206,12.85" fill={`url(#${id})`} />
      <polygon points="302,12 309,9.6 316,12 309,14.4" fill={`url(#${id})`} />
    </svg>
  );
}

export default function Home() {
  const [cart, setCart] = useState([]);
  const [artworks, setArtworks] = useState([]);
  const [activeCategory, setActiveCategory] = useState('全部畫作');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSpecs, setSelectedSpecs] = useState({});
  const [showServiceGuide, setShowServiceGuide] = useState(false);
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

    const pendingRemark = localStorage.getItem('z_pending_remark');
    if (pendingRemark) {
      setCRemark(prev => (prev ? `${prev}\n${pendingRemark}` : pendingRemark));
      localStorage.removeItem('z_pending_remark');
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('openCart') === '1') {
      setTimeout(() => {
        document.getElementById('cart')?.classList.add('open');
      }, 260);
    }

    const targetAcademic = params.get('academic');
    if (targetAcademic && REFERENCE_CHARTS.some(b => b.id === targetAcademic)) {
      setTimeout(() => {
        document.getElementById(targetAcademic)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 250);
    }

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

  const handleSelectSpec = (artKey, specKey) => {
    setSelectedSpecs(prev => ({ ...prev, [artKey]: specKey }));
  };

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

  // 八大測算與數字占卜加入購物車並自動帶入生辰／問事備註
  const handleAddBaziService = (name, price, contentId, remarkSnippet, e) => {
    addToCart(name, price, contentId, e);
    if (remarkSnippet) {
      setCRemark(prev => {
        if (prev.includes(remarkSnippet)) return prev;
        return prev ? `${prev}\n${remarkSnippet}` : remarkSnippet;
      });
    }
  };

  const removeFromCart = (index) => {
    setCart(prev => prev.filter((_, idx) => idx !== index));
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
      alert('請先勾選同意「使用規範與例外商品不適用 7 天鑑賞期聲明」再送出訂單');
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
        isVip: isFullDiscount // 保留欄位名稱以相容既有後端 API
      };

      const res = await fetch('/api/ecpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      const result = await res.json();
      if (result.success) {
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
  const isFullDiscount = subtotal >= 6000;
  const total = isFullDiscount ? Math.round(subtotal * 0.9) : subtotal;
  const discountText = isFullDiscount ? ' (已享滿6000九折)' : '';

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
          padding: 11px 12px;
          position: sticky;
          top: 0;
          z-index: 500;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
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

        /* 主漸層金屬金按鈕（結帳） */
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
        /* 頁首專屬精巧按鈕，確保手機與 FB 瀏覽器開頁時左右留白舒展不擁擠 */
        header .btn {
          padding: 5px 10px;
          border-radius: 15px;
          font-size: 0.72rem;
          letter-spacing: 0.3px;
          border-width: 1.25px !important;
        }

        /* 🏛️ 全站主題統一深咖金邊橫幅 */
        .theme-gold-banner {
          background: linear-gradient(155deg, #241914 0%, #17110e 58%, #1d1511 100%);
          border: 1px solid rgba(212, 172, 84, 0.56);
          box-shadow: inset 0 1px 0 rgba(242, 220, 162, 0.2);
          border-radius: 10px;
          padding: 18px 16px;
          text-align: center;
        }
        .banner-title {
          font-size: 1.24rem;
          font-weight: 700;
          letter-spacing: 3px;
          line-height: 1.35;
          margin: 0;
        }
        .gold-divider-svg {
          display: block;
          width: 260px;
          max-width: 88%;
          height: auto;
          margin: 8px auto 9px auto;
        }
        .banner-sub {
          color: var(--gold-edge);
          font-size: 0.92rem;
          font-weight: 600;
          letter-spacing: 3px;
          line-height: 1.45;
          margin: 0;
        }
        .banner-desc {
          margin: 12px 0 0 0;
          padding-top: 11px;
          border-top: 1px dashed rgba(206, 166, 88, 0.24);
          font-size: 0.81rem;
          color: var(--text);
          line-height: 1.85;
          text-align: left;
        }
        .banner-desc-center {
          text-align: center;
          text-wrap: balance;
          color: var(--text-muted);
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

        /* 🎨 畫作卡片四檔規格切換鈕與尺寸提示 */
        .art-spec-pills {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 4px;
          margin-top: 8px;
        }
        .art-spec-pill {
          padding: 5px 0;
          border-radius: 6px;
          background: var(--card-deep) !important;
          border: 1px solid var(--border) !important;
          color: var(--text-muted) !important;
          font-size: 0.69rem;
          font-weight: 700;
          text-align: center;
          line-height: 1.15;
          cursor: pointer;
          transition: 0.15s;
        }
        .art-spec-pill.active {
          background: linear-gradient(135deg, #ebd296 0%, #c99c42 52%, #9e7426 100%) !important;
          color: #120d0b !important;
          border-color: #f2dca2 !important;
        }
        .art-spec-hint {
          margin-top: 6px;
          padding: 5px 6px;
          border-radius: 6px;
          background: #140e0a;
          border: 1px solid rgba(206, 166, 88, 0.22);
          font-size: 0.66rem;
          line-height: 1.48;
          color: var(--text-muted);
          text-align: center;
        }
        .art-spec-far {
          color: var(--gold-edge);
          margin-top: 2px;
        }

        /* 規格說明表格 */
        .spec-table-wrap {
          width: 100%;
          overflow-x: auto;
          margin: 8px 0 6px 0;
        }
        .spec-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.74rem;
          text-align: center;
          background: #140e0a;
          border: 1px solid var(--border);
        }
        .spec-table th,
        .spec-table td {
          border: 1px solid rgba(206, 166, 88, 0.22);
          padding: 7px 5px;
          line-height: 1.45;
          white-space: nowrap;
        }
        .spec-table th {
          background: #211712;
          color: var(--gold-bright);
          font-weight: 700;
        }
        .spec-table td {
          color: var(--text);
        }
        .spec-table .spec-price {
          color: var(--gold-edge);
          font-weight: 700;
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

        /* 五行五方 2×2 純淨圖鑑牆（圖片完整等比縮放不裁切） */
        .ref-chart-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin: 14px 0 0 0;
        }
        .ref-chart-card {
          background: var(--card-soft);
          border: 1px solid var(--border);
          border-radius: 9px;
          padding: 9px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          min-width: 0;
        }
        .ref-thumb-box {
          width: 100%;
          aspect-ratio: 16 / 10;
          background: #0e0a08;
          border: 1px solid rgba(206, 166, 88, 0.28);
          border-radius: 6px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;
        }
        .ref-thumb-box img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          cursor: pointer;
        }
        .ref-chart-title {
          color: var(--gold-bright);
          font-size: clamp(12.5px, 3.3vw, 14px);
          font-weight: 700;
          letter-spacing: 0.6px;
          line-height: 1.35;
          margin: 0 0 3px 0;
        }
        .ref-chart-desc {
          font-size: clamp(10.5px, 2.7vw, 11.5px);
          color: var(--text-muted);
          line-height: 1.48;
          text-wrap: balance;
          margin: 0;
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

        /* 📚 書籍：深咖卡片左右平衡 */
        .book-card {
          background: var(--card-soft);
          border: 1px solid var(--border);
          border-radius: 9px;
          padding: 13px;
          margin-bottom: 12px;
          display: grid;
          grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr);
          gap: 12px;
          align-items: stretch;
        }
        .book-card:last-of-type {
          margin-bottom: 0;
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

        /* 🎨 24 畫作：手機 2 欄、電腦 3 欄 */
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, border: '1.5px solid #d9b25a', boxShadow: 'inset 0 0 0 2px #0c0806, inset 0 0 0 3px rgba(217, 178, 90, 0.45)', background: '#0c0806', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f4dfa4', fontWeight: '700', fontSize: '0.92rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
            <h1 className="gold-grad-text" style={{ fontSize: '0.98rem', fontWeight: '700', letterSpacing: '1.4px', whiteSpace: 'nowrap', lineHeight: 1.15, margin: 0 }}>品心美學</h1>
            <p style={{ fontSize: '0.64rem', color: 'var(--text-muted)', letterSpacing: '0.3px', whiteSpace: 'nowrap', lineHeight: 1.15, margin: 0 }}>彭品心老師官方網站</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '5px', flexShrink: 0, marginLeft: 'auto' }}>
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
          <a href="#intro" onClick={closeMenu} className="nav-link">📖 創立初衷</a>
          <a href="#calendar-bazi" onClick={closeMenu} className="nav-link">📅 萬年曆・免費排盤與八大測算</a>
          <a href="#books" onClick={closeMenu} className="nav-link">📚 學術文學著作</a>
          <a href="#academic" onClick={closeMenu} className="nav-link">📜 五行五方圖解</a>
          <a href="#services" onClick={closeMenu} className="nav-link">💠 紫墨科學數字美學</a>
          <a href="#contact" onClick={closeMenu} className="nav-link">📞 聯絡方式</a>
          <a href="#art" onClick={closeMenu} className="nav-link">🎨 原創科學五行美學畫</a>
          <a href="#legal" onClick={closeMenu} className="nav-link">⚖️ 法律責任與聲明</a>
        </div>
      </div>

      <div className="wrap">
        <div style={{ width: '100%', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-strong)', marginBottom: '16px' }}>
          <img src="/1792354723564.png" style={{ width: '100%', display: 'block' }} alt="品心美學首圖" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} />
        </div>

        {/* 第一核心：創立初衷 */}
        <section id="intro" className="notice-box" style={{ scrollMarginTop: '72px', padding: '20px 18px' }}>
          <div className="theme-gold-banner" style={{ marginBottom: '16px' }}>
            <h2 className="banner-title gold-grad-text">創立初衷</h2>
            <GoldDivider id="div-intro" />
            <p className="banner-sub">延續學術 ・ 傳遞美好</p>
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

        {/* 📅 正統萬年曆、每日生肖運勢、免費四柱排盤與八大測算 */}
        <CalendarBaziWidget onAddService={handleAddBaziService} />

        {/* 以文養心：學術文學著作 */}
        <section id="books" className="notice-box" style={{ scrollMarginTop: '72px', marginTop: '28px', padding: '20px 18px' }}>
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h3 className="banner-title gold-grad-text">學術文學著作</h3>
            <GoldDivider id="div-books" />
            <p className="banner-sub">以文養心 ・ 思維進階</p>
            <p className="banner-desc banner-desc-center">
              收錄彭品心老師長年思辨與實務觀察之文字整理，期盼以平實嚴謹的論理脈絡，陪伴讀者在日常處境中釐清思緒、拓展思考視角。
            </p>
          </div>

          <div className="book-card">
            <div className="book-left">
              <img
                src="/1792440195898.jpg"
                alt="生命的出口"
                onClick={() => setActiveImage('/1792440195898.jpg')}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              />
              <p className="book-desc">梳理心境轉折與面對困境的思辨筆記。</p>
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
              <p className="book-desc">探討理性思維脈絡與處世視角之文字整理。</p>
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

        {/* 📜 五行五方圖解參考區 */}
        <section id="academic" className="notice-box" style={{ scrollMarginTop: '72px', marginTop: '28px', padding: '20px 18px' }}>
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h3 className="banner-title gold-grad-text">五行五方圖解</h3>
            <GoldDivider id="div-academic" />
            <p className="banner-sub">以圖論數 ・ 河圖洛書</p>
            <p className="banner-desc banner-desc-center">
              此四幅圖表屬<strong style={{ color: 'var(--gold-edge)' }}>品心美學現代完整正確版</strong>，詳列河圖、洛書、五行體系區分與五方正色；<strong style={{ color: 'var(--gold-bright)' }}>僅供學習參考，不可盜用</strong>。點擊圖卡可完整放大檢視。
            </p>
          </div>

          {/* 2×2 純淨圖鑑牆（完整縮放不裁切） */}
          <div className="ref-chart-grid">
            {REFERENCE_CHARTS.map((chart) => (
              <div className="ref-chart-card" key={chart.id} id={chart.id} style={{ scrollMarginTop: '76px' }}>
                <div className="ref-thumb-box">
                  <img
                    src={chart.img}
                    alt={chart.title}
                    onClick={() => setActiveImage(chart.img)}
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                  />
                </div>
                <h4 className="ref-chart-title">{chart.title}</h4>
                <p className="ref-chart-desc">{chart.desc}</p>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px dashed var(--border)', marginTop: '16px' }} />
        </section>

        {/* 第二核心：以數調氣（紫墨科學數字美學） */}
        <section id="services" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h3 className="banner-title gold-grad-text">紫墨科學數字美學</h3>
            <GoldDivider id="div-services" />
            <p className="banner-sub">以數調氣 ・ 磁場平衡</p>
            <p className="banner-desc">
              <strong style={{ color: 'var(--gold-bright)' }}>改變自己，先從改變磁場開始。</strong>以<strong style={{ color: 'var(--gold-edge)' }}>「科學和數合五行」</strong>為核心邏輯，絕不同於民間單看手機尾數或表面拆字筆畫的做法；由老師親自逐一解析整串數字結構，並對照您的<strong style={{ color: 'var(--gold-edge)' }}>自身五行進行生旺與平衡調整</strong>，量身配置手機、車牌與門牌數字，陪您在日常中穩固正向磁場，循序提升生活品質與發展格局。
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

        {/* 📞 聯絡方式區塊 */}
        <section id="contact" className="notice-box" style={{ scrollMarginTop: '72px', marginTop: '28px', padding: '20px 18px' }}>
          <div className="theme-gold-banner" style={{ marginBottom: '16px' }}>
            <h3 className="banner-title gold-grad-text">生命值得更好的待遇</h3>
            <GoldDivider id="div-contact" />
            <p className="banner-sub">專屬預約 ・ 官方聯繫</p>
          </div>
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
        </section>

        {/* 第三核心：以畫養眼（原創科學五行美學畫｜每頁顯示 24 張） */}
        <section id="art" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h3 className="banner-title gold-grad-text">原創科學五行美學畫</h3>
            <GoldDivider id="div-art" />
            <p className="banner-sub">以畫養眼 ・ 五行調頻</p>
            <p className="banner-desc">
              藝術畫作不只是空間擺設，更是對應個人生辰氣場的溫和調頻。每幅原創作品皆依循<strong style={{ color: 'var(--gold-edge)' }}>科學邏輯的五行正色與構圖美學</strong>創作，專為生旺與平衡您的<strong style={{ color: 'var(--gold-edge)' }}>自身五行氣場</strong>，無論居家、辦公或遷居皆終身適用。同步提供 <strong style={{ color: 'var(--gold-bright)' }}>12 生肖「五行八大守護神」</strong>；下單前建議先加官方 LINE 好友確認您的生辰生旺吉色。
            </p>
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowArtGuide(prev => !prev)}
            aria-expanded={showArtGuide}
          >
            <span>🎨 五行畫作規格（4K～16K）、輸出尺寸與使用說明</span>
            <span style={{ flexShrink: 0, color: 'var(--gold-bright)', fontSize: '0.75rem' }}>{showArtGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showArtGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '14px' }}>
              <div style={{ marginBottom: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '5px' }}>1. 選購前提醒</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', lineHeight: '1.8', color: 'var(--text)' }}>
                  <li>
                    <strong style={{ color: 'var(--gold-bright)' }}>建議先加官方 LINE 好友</strong>（ID：
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('0987955906');
                        alert('已複製官方 LINE ID：0987955906');
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--gold-bright)', textDecoration: 'underline', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}
                    >
                      0987955906
                    </button>
                    ），由老師為您確認<strong style={{ color: 'var(--gold-l)' }}>生辰生旺吉色</strong>，選畫更契合自身氣場。
                  </li>
                  <li>本商品為<strong style={{ color: 'var(--gold-l)' }}>純電子圖檔</strong>（不含實體印刷與裱框），依作品原始比例（橫幅 16:9 或直幅 9:16）出貨；如需 <strong style={{ color: 'var(--gold-l)' }}>1:1 或 4:3</strong> 比例規格，亦可加好友洽詢調整。</li>
                  <li>付款確認後寄送至您留下的電子信箱（12K／16K 需另行放大並人工核對細節，約 1～2 個工作天內寄出；4K／8K 依序寄送）。</li>
                </ul>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '4px' }}>2. 學術定價與標準輸出尺寸（依 300 DPI 計算）</p>
                <p style={{ fontSize: '0.78rem', color: 'var(--text)', marginBottom: '6px', lineHeight: '1.7' }}>
                  所有畫作皆按專業印刷標準 <strong style={{ color: 'var(--gold-l)' }}>300 DPI</strong> 計算標準輸出公分；日常懸掛<strong style={{ color: 'var(--gold-bright)' }}>正常目測 150 DPI 即已足夠</strong>（可依觀看距離彈性放大至約兩倍尺寸，16K 遠看可達約 200 × 112／112 × 200 cm）。
                </p>
                <div className="spec-table-wrap">
                  <table className="spec-table">
                    <thead>
                      <tr>
                        <th>規格</th>
                        <th>學術定價</th>
                        <th>橫幅 16:9（300 DPI）</th>
                        <th>直幅 9:16（300 DPI）</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ART_SPECS.map((spec) => (
                        <tr key={spec.key}>
                          <td><strong>{spec.key}</strong></td>
                          <td className="spec-price">NT$ {spec.price.toLocaleString()}</td>
                          <td>約 {spec.land}</td>
                          <td>約 {spec.port}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '10px' }}>
                <p style={{ fontSize: '0.83rem', fontWeight: '700', color: 'var(--gold-edge)', marginBottom: '5px' }}>3. 印製建議與使用規範</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.8rem', lineHeight: '1.8', color: 'var(--text)' }}>
                  <li>可交由專業輸出店或裱框店印製，材質依風格選用宣紙、絲絹布或油畫布，懸掛時避免陽光直射與潮濕。</li>
                  <li>購買之圖檔<strong style={{ color: 'var(--gold-l)' }}>僅限購買者本人自用印製與空間佈置</strong>，嚴禁大量印製、轉售、轉傳他人或作為商業商品開發。</li>
                  <li>本商品屬《消費者保護法》<strong style={{ color: 'var(--gold-l)' }}>「例外商品類別」</strong>（非以有形媒介提供之數位內容），檔案寄出即完成交付，恕不退換或退款。</li>
                </ul>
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
              paginatedArtworks.map((item, idx) => {
                const artKey = item.url || item.name + '-' + idx;
                const selectedSpecKey = selectedSpecs[artKey] || '4K';
                const currentSpec = ART_SPECS.find(s => s.key === selectedSpecKey) || ART_SPECS[0];

                return (
                  <div
                    className="s-card"
                    key={artKey}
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

                      <div className="art-spec-pills" role="group" aria-label="選擇圖檔規格">
                        {ART_SPECS.map((spec) => (
                          <button
                            key={spec.key}
                            type="button"
                            className={`art-spec-pill${currentSpec.key === spec.key ? ' active' : ''}`}
                            onClick={() => handleSelectSpec(artKey, spec.key)}
                          >
                            {spec.key}
                          </button>
                        ))}
                      </div>

                      <div className="art-spec-hint">
                        <div>橫 16:9 約 {currentSpec.land}</div>
                        <div>直 9:16 約 {currentSpec.port}</div>
                        {currentSpec.farNote && <div className="art-spec-far">{currentSpec.farNote}</div>}
                      </div>
                    </div>

                    <div className="art-btn-group">
                      <button
                        type="button"
                        className="btn-art-buy"
                        onClick={(e) => addToCart(`${item.name} (${currentSpec.key}原圖檔)`, currentSpec.price, `${item.name}-${currentSpec.key}`, e)}
                      >
                        選購 {currentSpec.key}｜${currentSpec.price.toLocaleString()}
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
                );
              })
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

        <section id="legal" className="notice-box" style={{ scrollMarginTop: '72px', marginTop: '28px', padding: '20px 18px' }}>
          <div className="theme-gold-banner" style={{ marginBottom: '16px' }}>
            <h3 className="banner-title gold-grad-text">法律責任與聲明</h3>
            <GoldDivider id="div-legal" />
            <p className="banner-sub">使用規範 ・ 例外聲明</p>
          </div>
          <ul>
            <li><strong style={{ color: 'var(--gold-edge)' }}>不適用 7 天鑑賞期宣告（例外商品類別）：</strong>本站原創數位畫作原檔、八字批算與擇日報告、數字占卜問事及紫墨科學數字美學客製化配置服務，均屬《消費者保護法》通訊交易解除權合理例外情事之「例外商品類別」，不適用 7 天鑑賞期法規（非以有形媒介提供之數位內容或一經提供即為完成之線上服務，及依消費者要求所為之客製化給付，經消費者事先同意始提供）。檔案寄出或服務啟動後恕不退費。</li>
            <li><strong style={{ color: 'var(--gold-edge)' }}>數位圖檔使用規範：</strong>官網選購之 4K／8K／12K／16K 數位圖檔僅限購買者本人自用印製與空間佈置，嚴禁大量印製、轉售、轉傳他人或作為商業商品開發。</li>
            <li><strong style={{ color: 'var(--gold-edge)' }}>著作權保護與禁止盜用：</strong>本站所有學術文學著作（《生命的出口》、《進階思維的後裔》）、原創五行五方圖表、原創藝術畫作及影音內容，均受中華民國著作權法與國際公約保護。未經書面授權，任何人不得擅自重製、轉載、散布或作商業營利使用，違者必究，將依法追究民刑事法律責任。</li>
            <li><strong style={{ color: 'var(--gold-edge)' }}>免責聲明：</strong>本站提供的科學數字配置、八字批算擇日、五行色彩搭配與學術文學內容，均屬數理邏輯研究、美學調頻與人文哲學探討範疇，不構成任何具體投資、法律或醫療保證。</li>
          </ul>
        </section>

        <footer style={{ borderTop: '1px dashed var(--border)', paddingTop: '16px', marginTop: '30px', fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: 'var(--gold-l)', fontWeight: '600', letterSpacing: '0.8px' }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: 'var(--gold-l)', fontWeight: '600', letterSpacing: '0.8px' }}>統一編號：00704948</p>
          <p style={{ marginTop: '4px' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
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
            {isFullDiscount ? '🎉 已達滿 6,000，自動享 9 折優惠' : (subtotal > 0 ? `✨ 滿 6,000 自動享 9 折（再差 NT$ ${(6000 - subtotal).toLocaleString()}）` : '✨ 單筆滿 6,000 自動享 9 折')}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.93rem', fontWeight: '700', color: 'var(--gold-bright)', marginBottom: '10px' }}>
            <span>總計：<span>NT$ {total} {discountText}</span></span>
          </div>
          <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="姓名" />
          <input type="text" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="聯絡手機號碼" />
          <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="Email（原圖檔與批算報告寄送信箱）" />
          <input type="text" value={cAddress} onChange={(e) => setCAddress(e.target.value)} placeholder="收件地址（商品、紙本報告與紙本發票寄送地址）" />
          <div style={{ background: '#140e0a', border: '1px solid rgba(206, 166, 88, 0.28)', borderRadius: '7px', padding: '8px 10px', marginBottom: '9px', fontSize: '0.74rem', lineHeight: '1.6', color: 'var(--text)' }}>
            🧾 <strong style={{ color: 'var(--gold-edge)' }}>本站消費均依法開立紙本統一發票</strong>，將寄送至上方收件地址；測算報告預設寄至信箱（如需紙本報告寄件、公司統編／抬頭，或補填問事與生辰資料，請填寫於備註欄）。
          </div>
          <textarea value={cRemark} onChange={(e) => setCRemark(e.target.value)} rows={3} placeholder="備註（選填：問事與數字、生辰資料、紙本報告需求、公司統編／抬頭）"></textarea>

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
              我已詳閱並同意<strong style={{ color: 'var(--gold-edge)' }}>數位圖檔使用規範與授權條款</strong>；並事先同意本訂單所含數位畫作原檔（非以有形媒介提供之數位內容），與客製化批算、擇日、占卜及科學數字配置服務（一經提供即為完成之線上服務），均屬<strong style={{ color: 'var(--gold-edge)' }}>「例外商品類別」，不適用 7 天鑑賞期法規</strong>。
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
