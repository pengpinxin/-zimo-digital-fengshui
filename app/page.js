'use client';
import { useState, useEffect } from 'react';
import CalendarBaziWidget, { PaidMetaphysicsSection } from './components/CalendarBaziWidget';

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

// ✨ 共用對稱古銅金雕花線
function GoldDivider({ id }) {
  return (
    <svg
      viewBox="0 0 320 24"
      width="250"
      height="19"
      fill="none"
      aria-hidden="true"
      className="gold-divider-svg"
    >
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

export default function Home() {
  const [cart, setCart] = useState([]);
  const [artworks, setArtworks] = useState([]);
  const [activeCategory, setActiveCategory] = useState('全部畫作');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSpecs, setSelectedSpecs] = useState({});
  const [showServiceGuide, setShowServiceGuide] = useState(false);
  const [showArtGuide, setShowArtGuide] = useState(false);
  const [latestBaziSummary, setLatestBaziSummary] = useState('');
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

    // 精準處理從其他分頁點回官網各區塊（?go=xxx 或 #xxx），等待圖片載入後對齊主標題匾額
    const scrollToSectionExact = (sectionId) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    };

    const goTarget =
      params.get('go') ||
      (params.get('academic') && REFERENCE_CHARTS.some(b => b.id === params.get('academic')) ? params.get('academic') : '') ||
      (window.location.hash ? window.location.hash.replace('#', '') : '');

    let t1, t2, t3;
    const cancelAutoScroll = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
    const onWindowLoad = () => {
      if (goTarget) scrollToSectionExact(goTarget);
    };

    if (goTarget) {
      t1 = setTimeout(() => scrollToSectionExact(goTarget), 120);
      t2 = setTimeout(() => scrollToSectionExact(goTarget), 500);
      t3 = setTimeout(() => scrollToSectionExact(goTarget), 1000);
      window.addEventListener('load', onWindowLoad, { once: true });
      window.addEventListener('touchstart', cancelAutoScroll, { once: true, passive: true });
      window.addEventListener('wheel', cancelAutoScroll, { once: true, passive: true });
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

    return () => {
      cancelAutoScroll();
      window.removeEventListener('load', onWindowLoad);
      window.removeEventListener('touchstart', cancelAutoScroll);
      window.removeEventListener('wheel', cancelAutoScroll);
    };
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
        background: linear-gradient(135deg, #563E2E 0%, #3A281D 100%);
        color: #FCF7EE;
        border: 1.5px solid #B68A3E;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 10px rgba(58, 40, 29, 0.38);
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
          flyer.style.opacity = '0.25';
        });
      });

      setTimeout(() => {
        flyer.remove();
        cartBtn.classList.remove('cart-bump');
        void cartBtn.offsetWidth;
        cartBtn.classList.add('cart-bump');
      }, 650);
    } catch (err) {
      // 動畫效果不影響加入購物車
    }
  };

  const addToCart = (name, price, contentId = '', e = null) => {
    setCart(prev => [...prev, { name, price }]);
    triggerFlyToCart(e);
  };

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
    <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
          /* 溫潤宣紙米白 × 胡桃沉木 × 松煙墨黑 × 立體浮雕陰影 */
          --bg: #F5EFE6;
          --card: #FCF9F3;
          --card-soft: #F7F1E6;
          --card-deep: #EFE7D9;
          --wood: #4A3528;
          --wood-dark: #33231A;
          --border: rgba(140, 106, 62, 0.3);
          --border-strong: rgba(140, 106, 62, 0.58);
          --text: #1A1816;
          --text-muted: #4A443F;
          --gold: #A87C32;
          --gold-dark: #855E1E;
          --cinnabar: #9A3426;
          color-scheme: light;
        }
        html, body {
          background: #F5EFE6 !important;
          color: #1A1816 !important;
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
          line-height: 1.82;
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
          gap: 12px;
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }

        /* 官網統一立體宣紙米白結帳主按鈕 */
        .btn {
          background: linear-gradient(180deg, #FFFDF9 0%, #F2E7D5 100%) !important;
          color: #241810 !important;
          border: 1.8px solid #9A7234;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.98),
            inset 0 -2px 0 rgba(140, 106, 62, 0.16),
            0 4px 12px rgba(58, 40, 29, 0.16);
          padding: 10px 16px;
          border-radius: 22px;
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 0.8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1.2;
        }
        .btn:active {
          transform: scale(0.98);
          background: #EFE4D1 !important;
        }
        .btn-o {
          background: #FCF9F3 !important;
          border: 1.25px solid #9A7234 !important;
          color: #2B1F17 !important;
          box-shadow: none;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 7px 14px;
          border-radius: 18px;
        }
        header .btn {
          padding: 5px 10px;
          border-radius: 15px;
          font-size: 0.74rem;
          letter-spacing: 0.3px;
          border-width: 1.2px !important;
        }

        /* 🏛️ 全站統一規格：純粹立體主標題匾額（只留主標、雕花線、副標） */
        .theme-gold-banner {
          position: relative;
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1px solid rgba(140, 106, 62, 0.48);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.96),
            inset 0 -2px 0 rgba(140, 106, 62, 0.14),
            0 7px 18px rgba(58, 40, 29, 0.14),
            0 2px 4px rgba(58, 40, 29, 0.08);
          border-radius: 10px;
          padding: 19px 16px 17px 16px;
          text-align: center;
        }
        .banner-title {
          display: inline-block;
          font-size: 1.44rem;
          font-weight: 800;
          letter-spacing: 3.5px;
          line-height: 1.38;
          margin: 0;
          color: #241810;
          text-shadow:
            0 1px 0 rgba(255, 253, 248, 0.95),
            1px 2px 0 rgba(196, 168, 122, 0.52),
            2px 4px 6px rgba(58, 40, 29, 0.24);
        }
        .gold-divider-svg {
          display: block;
          width: 250px;
          max-width: 88%;
          height: auto;
          margin: 8px auto 9px auto;
        }
        .banner-sub {
          color: #855E1E;
          font-size: 0.93rem;
          font-weight: 700;
          letter-spacing: 2.5px;
          line-height: 1.45;
          margin: 0;
        }

        /* 匾額下方柔和導讀文字 */
        .section-lead {
          font-size: 0.84rem;
          color: #4A443F;
          line-height: 1.85;
          margin: 0 2px 13px 2px;
          padding: 0 4px;
          text-align: left;
        }
        .section-lead-center {
          text-align: center;
          text-wrap: balance;
        }

        .section-block {
          scroll-margin-top: 72px;
          margin-top: 28px;
        }
        .nav-link {
          display: block;
          color: #1A1816;
          font-weight: 700;
          font-size: 0.95rem;
          letter-spacing: 0.6px;
          text-decoration: none;
          padding: 9px 2px;
          border-bottom: 1px solid rgba(140, 106, 62, 0.22);
        }

        /* ☯ 紫墨河洛演數・首頁旗艦入口卡片 */
        .zimo-portal-card {
          background: linear-gradient(180deg, #FFFDF8 0%, #F7EFE2 100%);
          border: 1.4px solid #B68A3E;
          box-shadow: 0 4px 14px rgba(58, 40, 29, 0.1);
          border-radius: 11px;
          padding: 16px 14px;
        }
        .zimo-portal-badge {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 12px;
          background: #9A3426;
          color: #FCF9F3;
          font-size: 0.71rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        .zimo-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
          margin: 11px 0 13px 0;
        }
        .zimo-feature-item {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 8px;
          padding: 9px 5px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
        }
        .zimo-feature-title {
          font-size: clamp(11.5px, 3vw, 13px);
          font-weight: 800;
          color: #241810;
          line-height: 1.25;
        }
        .zimo-feature-sub {
          font-size: clamp(10px, 2.5vw, 11.5px);
          color: #6E6258;
          line-height: 1.35;
        }
        .zimo-portal-note {
          font-size: 0.74rem;
          color: #5C534B;
          text-align: center;
          margin-top: 8px;
          line-height: 1.55;
        }

        @keyframes cartBump {
          0% { transform: scale(1); }
          40% { transform: scale(1.14); box-shadow: 0 0 10px rgba(168, 124, 50, 0.45); }
          100% { transform: scale(1); }
        }
        .cart-bump { animation: cartBump 0.35s ease; }

        /* 🛒 卡片選購按鈕 */
        .art-btn-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
          margin-top: 10px;
        }
        .btn-art-buy {
          width: 100%;
          height: 37px;
          padding: 0 8px;
          border-radius: 18px;
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border: 1.25px solid #B68A3E !important;
          box-shadow: 0 2px 7px rgba(58, 40, 29, 0.16);
          font-size: 0.81rem;
          font-weight: 700;
          letter-spacing: 0.6px;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.12s ease, background 0.18s ease;
        }
        .btn-art-buy:active {
          background: linear-gradient(180deg, #3A281D 0%, #261912 100%) !important;
          transform: scale(0.98);
        }
        .btn-art-link {
          width: 100%;
          height: 30px;
          padding: 0 8px;
          border-radius: 15px;
          background: #F7F1E6 !important;
          color: #4A443F !important;
          border: 1px solid rgba(140, 106, 62, 0.35) !important;
          font-size: 0.74rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          line-height: 1;
          cursor: pointer;
          text-decoration: none;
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
          background: #F4EDE1 !important;
          border: 1px solid rgba(140, 106, 62, 0.35) !important;
          color: #2B1F17 !important;
          font-size: 0.71rem;
          font-weight: 700;
          text-align: center;
          line-height: 1.15;
          cursor: pointer;
          transition: 0.15s;
        }
        .art-spec-pill.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #B68A3E !important;
        }
        .art-spec-hint {
          margin-top: 6px;
          padding: 5px 6px;
          border-radius: 6px;
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.25);
          font-size: 0.68rem;
          line-height: 1.5;
          color: #4A443F;
          text-align: center;
        }
        .art-spec-far {
          color: #855E1E;
          font-weight: 700;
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
          font-size: 0.77rem;
          text-align: center;
          background: #FCF9F3;
          border: 1px solid var(--border);
        }
        .spec-table th,
        .spec-table td {
          border: 1px solid rgba(140, 106, 62, 0.28);
          padding: 7px 5px;
          line-height: 1.45;
          white-space: nowrap;
        }
        .spec-table th {
          background: #EFE7D9;
          color: #241A14;
          font-weight: 700;
        }
        .spec-table td {
          color: #1A1816;
        }
        .spec-table .spec-price {
          color: #855E1E;
          font-weight: 700;
        }

        /* 展開收合鈕 */
        .art-guide-toggle {
          width: 100%;
          background: #FCF9F3 !important;
          border: 1px solid var(--border-strong) !important;
          color: #2B1F17 !important;
          border-radius: 9px;
          padding: 10px 13px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          letter-spacing: 0.3px;
          text-align: left;
          cursor: pointer;
        }

        /* 五行五方 2×2 純淨圖鑑牆 */
        .ref-chart-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin: 0;
        }
        .ref-chart-card {
          background: #FCF9F3;
          border: 1px solid var(--border);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          min-width: 0;
        }
        .ref-thumb-box {
          width: 100%;
          aspect-ratio: 16 / 10;
          background: #EFE7D9;
          border: 1px solid rgba(140, 106, 62, 0.32);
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
          color: #1A1816;
          font-size: clamp(13px, 3.3vw, 14.5px);
          font-weight: 700;
          letter-spacing: 0.6px;
          line-height: 1.35;
          margin: 0 0 3px 0;
        }
        .ref-chart-desc {
          font-size: clamp(11px, 2.7vw, 12px);
          color: #4A443F;
          line-height: 1.5;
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
          background: #FCF9F3 !important;
          border: 1px solid rgba(140, 106, 62, 0.38) !important;
          color: #2B1F17 !important;
          font-size: clamp(11px, 2.9vw, 13px);
          font-weight: 700;
          text-align: center;
          white-space: nowrap;
          cursor: pointer;
          transition: 0.2s;
        }
        .art-tab.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #B68A3E !important;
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
          background: #FCF9F3 !important;
          border: 1.25px solid #9A7234 !important;
          color: #2B1F17 !important;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }
        .art-page-btn:disabled { opacity: 0.38; cursor: not-allowed; }

        .wrap {
          max-width: 780px;
          margin: 0 auto;
          padding: 14px 12px;
        }
        @media (min-width: 600px) {
          .wrap { padding: 16px; }
        }

        /* 📚 書籍卡片 */
        .book-card {
          background: #FCF9F3;
          border: 1px solid var(--border);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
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
          font-size: clamp(12px, 2.8vw, 13px);
          color: #4A443F;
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
          border-left: 1px solid rgba(140, 106, 62, 0.28);
          padding-left: 12px;
          min-width: 0;
        }
        .book-title {
          color: #1A1816;
          font-size: clamp(14.5px, 3.6vw, 16.5px);
          font-weight: 700;
          letter-spacing: 0.6px;
          text-align: center;
          line-height: 1.3;
          margin: 0;
        }
        .book-price {
          color: #855E1E;
          font-weight: 700;
          font-size: clamp(15px, 3.6vw, 16.5px);
          text-align: center;
          line-height: 1.2;
          margin-bottom: 3px;
        }
        .book-right .btn-art-buy { height: 36px; font-size: clamp(12px, 3vw, 13.5px); padding: 0 6px; }
        .book-right .btn-art-link { height: 30px; font-size: clamp(11px, 2.7vw, 12.5px); padding: 0 6px; }

        /* 2x2 服務網格 */
        .grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 4px;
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
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-width: 0;
          overflow: hidden;
        }

        /* 側邊欄：整體順暢滾動，商品明細清楚不消失 */
        .drawer {
          position: fixed;
          top: 0;
          right: -100%;
          width: 100%;
          max-width: 345px;
          height: 100%;
          background: #FCF9F3;
          border-left: 1px solid var(--border-strong);
          box-shadow: -6px 0 24px rgba(58, 40, 29, 0.16);
          z-index: 1000;
          padding: 16px 16px 72px 16px;
          transition: 0.3s;
          display: block;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
        .drawer.open { right: 0; }
        .cart-items-box {
          background: #F7F1E6;
          border: 1.25px solid rgba(168, 124, 50, 0.52);
          border-radius: 9px;
          padding: 10px 12px;
          margin-bottom: 12px;
        }
        input, textarea {
          width: 100%;
          padding: 10px 12px;
          margin-bottom: 9px;
          background: #FFFDF9 !important;
          border: 1px solid rgba(140, 106, 62, 0.45);
          color: #1A1816 !important;
          border-radius: 7px;
          font-size: 0.9rem;
          -webkit-appearance: none;
          appearance: none;
        }
        input::placeholder, textarea::placeholder {
          color: #786E65;
        }
        .notice-box {
          background: var(--card);
          border: 1px solid var(--border);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 16px;
          margin: 0;
          font-size: 0.85rem;
          color: var(--text);
          line-height: 1.85;
        }
        .notice-box h4 {
          color: #241A14;
          margin-bottom: 9px;
          font-size: 0.96rem;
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
          background: rgba(24, 18, 14, 0.88);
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
          border: 2px solid #C29543;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, border: '1.5px solid #C29543', boxShadow: 'inset 0 0 0 2px #9A3426, inset 0 0 0 3px rgba(252, 249, 243, 0.5)', background: '#9A3426', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FCF9F3', fontWeight: '700', fontSize: '0.94rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
            <h1 style={{ fontSize: '1.02rem', fontWeight: '700', letterSpacing: '1.4px', whiteSpace: 'nowrap', lineHeight: 1.15, margin: 0, color: '#241A14' }}>品心美學</h1>
            <p style={{ fontSize: '0.67rem', color: '#4A443F', letterSpacing: '0.3px', whiteSpace: 'nowrap', lineHeight: 1.15, margin: 0 }}>彭品心老師官方網站</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '5px', flexShrink: 0, marginLeft: 'auto' }}>
          <button id="header-cart-btn" className="btn btn-o" onClick={openCart}>🛒 購物車({cart.length})</button>
          <button className="btn btn-o" onClick={openMenu}>☰ 選單</button>
        </div>
      </header>

      <div className="drawer" id="menu">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontWeight: '700', fontSize: '1.06rem', letterSpacing: '1.5px', color: '#241A14' }}>網站導覽</h3>
          <button onClick={closeMenu} style={{ background: 'none', border: 'none', color: '#241A14', fontSize: '1.25rem', cursor: 'pointer', fontWeight: 700 }}>✕</button>
        </div>
        <div>
          <a href="#intro" onClick={closeMenu} className="nav-link">📖 創立初衷</a>
          <a href="/zimo" onClick={closeMenu} className="nav-link" style={{ color: '#9A3426' }}>☯ 紫墨河洛演數（新上線）</a>
          <a href="#calendar-bazi" onClick={closeMenu} className="nav-link">📅 萬年曆與免費排盤</a>
          <a href="#books" onClick={closeMenu} className="nav-link">📚 學術文學著作</a>
          <a href="#services" onClick={closeMenu} className="nav-link">💠 紫墨科學數字美學</a>
          <a href="#metaphysics-services" onClick={closeMenu} className="nav-link">🧭 八字批算・占卜與擇日</a>
          <a href="#academic" onClick={closeMenu} className="nav-link">📜 五行五方圖解</a>
          <a href="#contact" onClick={closeMenu} className="nav-link">📞 聯絡方式</a>
          <a href="#art" onClick={closeMenu} className="nav-link">🎨 原創科學五行美學畫</a>
          <a href="#legal" onClick={closeMenu} className="nav-link">⚖️ 法律責任與聲明</a>
        </div>
      </div>

      <div className="wrap">
        <div style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-strong)', boxShadow: '0 4px 16px rgba(74, 53, 40, 0.1)', marginBottom: '22px', background: '#EFE7D9' }}>
          <img src="/1792354723564.png" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} alt="品心美學首圖" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} />
        </div>

        {/* 第一核心：創立初衷 */}
        <section id="intro" className="section-block" style={{ marginTop: 0 }}>
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h2 className="banner-title">創立初衷</h2>
            <GoldDivider id="div-intro" />
            <p className="banner-sub">延續學術 ・ 傳遞美好</p>
          </div>
          <div className="notice-box">
            <p style={{ fontSize: '0.88rem', color: '#2B1F17', fontWeight: '600', marginBottom: '12px', lineHeight: '1.85', textAlign: 'center' }}>
              喧囂的世間，每個人都在找尋安放靈魂的角落，這裡是集科學數理、舒心療癒、藝術美學與磁場和諧於一體的養心家園，品心 ｜ 紫墨老師歡迎您的到來。
            </p>
            <p style={{ fontSize: '0.85rem', color: '#1A1816', lineHeight: '1.88', marginBottom: '14px' }}>
              老師十歲承襲家祖爺爺「精準測數字」數學推演絕學，傾注一生對數理邏輯、學術文學、美學架構與跨領域學問的深耕鑽研。歷經數十載的實務驗證與生活沉澱，她將畢生學術研究成果化繁為簡，落實於現代人與空間環境的實際需求；以「以文養心、以畫養眼、以數調氣」為核心系統，陪伴每一位有緣人建立清晰篤定的生活秩序，於日常細微之處滋養身心。
            </p>
            <div style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', lineHeight: '1.85', color: '#1A1816' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                <span style={{ fontSize: '1rem', lineHeight: '1.6', flexShrink: 0 }}>🧭</span>
                <p style={{ margin: 0 }}>
                  <strong style={{ color: '#4A3528' }}>精準測數字・科學邏輯引導：</strong>以嚴密的數學與科學邏輯推演數字規律，絕不同於民間簡單淺顯的拆字筆畫總和，陪您看清問題核心、建立清晰篤定的方向。
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                <span style={{ fontSize: '1rem', lineHeight: '1.6', flexShrink: 0 }}>💠</span>
                <p style={{ margin: 0 }}>
                  <strong style={{ color: '#4A3528' }}>科學和數合五行・全面磁場調頻：</strong>跳脫民間表面僅看手機尾數的做法，完整融合整串數字和數、自身五行與色彩頻率配置，透過科學邏輯溫和調和日常與空間磁場，輔助您穩步提升生活品質與發展格局。
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ☯ 第一順位旗艦入口：紫墨河洛演數（獨立互動系統 /zimo） */}
        <section id="zimo-portal" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
            <h3 className="banner-title">紫墨河洛演數</h3>
            <GoldDivider id="div-zimo-portal" />
            <p className="banner-sub">河圖為體 ・ 洛書為用 ・ 數理推演</p>
          </div>
          <div className="zimo-portal-card">
            <div style={{ textAlign: 'center' }}>
              <span className="zimo-portal-badge">✦ 旗艦原創・零隨機數理推演儀</span>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#2B1F17', lineHeight: 1.82, textAlign: 'center', margin: '0 2px' }}>
              跳脫隨機抽牌的占卜，嚴格以<strong style={{ color: '#9A3426' }}>「天文立春換年 ＋ 農曆時辰 ＋ 人念數理分半」</strong>確定性演算法排局，公開四則運算可供驗算，並由精準向量程式即時繪製<strong style={{ color: '#2B1F17' }}>河圖 55 點、洛書九宮與六爻卦象</strong>。
            </p>

            <div className="zimo-feature-grid">
              <div className="zimo-feature-item">
                <span style={{ fontSize: '1.08rem' }}>📐</span>
                <span className="zimo-feature-title">零隨機可驗算</span>
                <span className="zimo-feature-sub">同數同時結果一致</span>
              </div>
              <div className="zimo-feature-item">
                <span style={{ fontSize: '1.08rem' }}>🧭</span>
                <span className="zimo-feature-title">正統河洛雙表</span>
                <span className="zimo-feature-sub">先天後天嚴格分離</span>
              </div>
              <div className="zimo-feature-item">
                <span style={{ fontSize: '1.08rem' }}>🖼️</span>
                <span className="zimo-feature-title">自動分享圖卡</span>
                <span className="zimo-feature-sub">專屬網址與 9:16 圖</span>
              </div>
            </div>

            <div className="art-btn-group" style={{ marginTop: 0 }}>
              <a
                href="/zimo"
                className="btn-art-buy"
                style={{ height: '42px', fontSize: '0.89rem' }}
              >
                進入「紫墨河洛演數」免費起局 →
              </a>
              <button
                type="button"
                className="btn-art-link"
                style={{ height: '33px', fontSize: '0.77rem' }}
                onClick={() => {
                  const url = window.location.origin + '/zimo';
                  navigator.clipboard.writeText(url);
                  alert('已複製「紫墨河洛演數」專屬連結！');
                }}
              >
                🔗 複製紫墨河洛演數分享連結
              </button>
            </div>
            <div className="zimo-portal-note">
              免費起局檢視完整河洛圖表、本／互／變卦象與公開算式；四階深度報告 NT$ 199 起，刷卡即自動解鎖。
            </div>
          </div>
        </section>

        {/* 📅 正統萬年曆、每日生肖運勢與免費四柱排盤 */}
        <CalendarBaziWidget onBaziCalculated={(res) => setLatestBaziSummary(res?.summaryLine || '')} />

        {/* 以文養心：學術文學著作 */}
        <section id="books" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
            <h3 className="banner-title">學術文學著作</h3>
            <GoldDivider id="div-books" />
            <p className="banner-sub">以文養心 ・ 思維進階</p>
          </div>
          <p className="section-lead section-lead-center">
            <strong style={{ color: '#2B1F17' }}>見字如人</strong>，文字是心境最真摯的映照。收錄彭品心老師長年沉澱與思辨之作，字句平實溫潤，願陪讀者安頓身心，共養<strong style={{ color: '#2B1F17' }}>重在以道相交、以德相交</strong>的處世格局。
          </p>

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
              <h4 className="book-title">
                <a href="/exit" style={{ color: '#1A1816', textDecoration: 'none' }}>生命的出口</a>
              </h4>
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
              <h4 className="book-title">
                <a href="/descendant" style={{ color: '#1A1816', textDecoration: 'none' }}>進階思維的後裔</a>
              </h4>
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

        {/* 第二核心：以數調氣（紫墨科學數字美學｜四大配置） */}
        <section id="services" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
            <h3 className="banner-title">紫墨科學數字美學</h3>
            <GoldDivider id="div-services" />
            <p className="banner-sub">以數調氣 ・ 磁場平衡</p>
          </div>
          <p className="section-lead">
            <strong style={{ color: '#9A3426' }}>改變自己，先從改變磁場開始。</strong>以<strong style={{ color: '#2B1F17' }}>「科學和數合五行」</strong>為核心邏輯，絕不同於民間單看手機尾數或表面拆字筆畫的做法；由老師親自逐一解析整串數字結構，並對照您的<strong style={{ color: '#2B1F17' }}>自身五行進行生旺與平衡調整</strong>，量身配置手機、車牌與門牌數字，陪您在日常中穩固正向磁場。
          </p>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowServiceGuide(prev => !prev)}
            aria-expanded={showServiceGuide}
          >
            <span>📌 購買服務注意事項與流程說明</span>
            <span style={{ flexShrink: 0, color: '#4A3528', fontSize: '0.78rem', fontWeight: 700 }}>{showServiceGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showServiceGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '12px' }}>
              <ul style={{ listStyle: 'none', paddingLeft: '0', fontSize: '0.82rem', lineHeight: '1.82' }}>
                <li><strong style={{ color: '#855E1E' }}>1. 預約流程：</strong>手機、車牌、住址、店鋪專屬科學數字配置，須請您先自行向相關單位申請或初步選定您喜歡的 3～5 組候選號碼，再透過預約表單提供給紫墨老師，老師將為您進行人工深度和數解析與最終平衡配置。</li>
                <li><strong style={{ color: '#855E1E' }}>2. 專業鑑定聲明：</strong>經過老師科學和數分析之後，如若您的原生號碼本身即與您的自身五行高度契合、結構平衡，便是最理想的數字配置，無須額外更換；然而，老師同樣會收取您的專業分析費用，還請貴賓尊重正統學術與專業推演的價值。</li>
                <li><strong style={{ color: '#855E1E' }}>3. 服務性質與鑑賞期例外：</strong>本服務屬「例外商品類別」，不適用 7 天鑑賞期法規（依消費者要求所為之客製化給付及一經提供即為完成之線上服務）。確認開始執行後，恕不接受無理由退款。</li>
                <li><strong style={{ color: '#855E1E' }}>4. 理性參考：</strong>所有科學數字配置與磁場調頻旨在輔助提升生活品質、思緒清明與日常狀態，自身踏實努力與正向心念亦為成就之本。</li>
                <li><strong style={{ color: '#855E1E' }}>5. 備註填寫：</strong>購買服務請在備註欄位填寫您的出生年月日時（用以核對個人五行屬性），及現有號碼與欲評估更換的候選號碼。</li>
              </ul>
            </div>
          )}

          <div className="grid">
            <div className="s-card">
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '5px' }}>
                  <a href="/phone" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1A1816', textDecoration: 'none' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8C621E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>
                    <span>手機數字配置</span>
                  </a>
                </h4>
                <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.98rem', marginBottom: '5px' }}>NT$ 1,680</div>
                <p style={{ fontSize: '0.79rem', color: '#4A443F', lineHeight: 1.62 }}>科學和數調頻，穩固磁場。</p>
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
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '5px' }}>
                  <a href="/car" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1A1816', textDecoration: 'none' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8C621E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" /><circle cx="7" cy="17" r="2" /><path d="M9 17h6" /><circle cx="17" cy="17" r="2" /></svg>
                    <span>車牌數字配置</span>
                  </a>
                </h4>
                <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.98rem', marginBottom: '5px' }}>NT$ 1,880</div>
                <p style={{ fontSize: '0.79rem', color: '#4A443F', lineHeight: 1.62 }}>合五行校準，出行平順。</p>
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
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '5px' }}>
                  <a href="/address" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1A1816', textDecoration: 'none' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8C621E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                    <span>住址門牌配置</span>
                  </a>
                </h4>
                <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.98rem', marginBottom: '5px' }}>NT$ 3,680</div>
                <p style={{ fontSize: '0.79rem', color: '#4A443F', lineHeight: 1.62 }}>空間數理平衡，舒心氣場。</p>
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
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '5px' }}>
                  <a href="/store" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#1A1816', textDecoration: 'none' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8C621E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d="M3 9l1-5h16l1 5" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8" /></svg>
                    <span>店鋪門牌配置</span>
                  </a>
                </h4>
                <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.98rem', marginBottom: '5px' }}>NT$ 5,680</div>
                <p style={{ fontSize: '0.79rem', color: '#4A443F', lineHeight: 1.62 }}>商業磁場佈局，穩健格局。</p>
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

        {/* 🧭 八大付費服務：八字批算、數字占卜與正統擇日 */}
        <PaidMetaphysicsSection
          onAddService={handleAddBaziService}
          baziSummary={latestBaziSummary}
        />

        {/* 📜 五行五方圖解參考區 */}
        <section id="academic" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
            <h3 className="banner-title">五行五方圖解</h3>
            <GoldDivider id="div-academic" />
            <p className="banner-sub">以圖論數 ・ 河圖洛書</p>
          </div>
          <p className="section-lead section-lead-center">
            此四幅圖表屬<strong style={{ color: '#2B1F17' }}>品心美學現代完整正確版</strong>，詳列河圖、洛書、五行體系區分與五方正色；<strong style={{ color: '#9A3426' }}>僅供學習參考，不可盜用</strong>。點擊圖卡可完整放大檢視。
          </p>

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

          <div style={{ marginTop: '12px', textAlign: 'center' }}>
            <a href="/zimo" className="btn btn-o" style={{ textDecoration: 'none', padding: '8px 18px', fontSize: '0.8rem' }}>
              ☯ 前往體驗互動版「紫墨河洛演數」河圖洛書盤 →
            </a>
          </div>
        </section>

        {/* 📞 聯絡方式區塊 */}
        <section id="contact" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h3 className="banner-title">生命值得更好的待遇</h3>
            <GoldDivider id="div-contact" />
            <p className="banner-sub">專屬預約 ・ 官方聯繫</p>
          </div>
          <div className="notice-box">
            <p style={{ fontSize: '0.86rem', margin: '6px 0', color: '#1A1816' }}><strong style={{ color: '#4A3528' }}>服務老師：</strong>彭品心（紫墨老師）</p>
            <p style={{ fontSize: '0.86rem', margin: '6px 0', color: '#1A1816' }}><strong style={{ color: '#4A3528' }}>服務電話：</strong><a href="tel:0228323010" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>02-28323010</a></p>
            <p style={{ fontSize: '0.86rem', margin: '6px 0', color: '#1A1816' }}><strong style={{ color: '#4A3528' }}>預約電話：</strong><a href="tel:0987955906" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>0987-955-906</a></p>
            <p style={{ fontSize: '0.86rem', margin: '6px 0', color: '#1A1816' }}>
              <strong style={{ color: '#4A3528' }}>官方 LINE ID：</strong>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('0987955906');
                  alert('已複製官方 LINE ID：0987955906');
                }}
                style={{ background: 'none', border: 'none', color: '#9A3426', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.86rem', padding: 0 }}
              >
                0987955906（點擊複製）
              </button>
            </p>
            <p style={{ fontSize: '0.86rem', margin: '6px 0', color: '#1A1816' }}><strong style={{ color: '#4A3528' }}>電子信箱：</strong><a href="mailto:aaa0987955906aaa@gmail.com" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>aaa0987955906aaa@gmail.com</a></p>
            <p style={{ fontSize: '0.86rem', margin: '6px 0', color: '#1A1816' }}><strong style={{ color: '#4A3528' }}>官方臉書粉專：</strong><a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'underline', wordBreak: 'break-all' }}>https://www.facebook.com/pengpinxin/</a></p>
            <p style={{ fontSize: '0.85rem', margin: '10px 0 0 0', borderTop: '1px dashed var(--border-strong)', paddingTop: '9px', color: '#4A443F' }}><strong style={{ color: '#4A3528' }}>工作時間：</strong>早上 10 點至晚上 10 點</p>
          </div>
        </section>

        {/* 第三核心：以畫養眼（原創科學五行美學畫｜每頁顯示 24 張） */}
        <section id="art" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
            <h3 className="banner-title">原創科學五行美學畫</h3>
            <GoldDivider id="div-art" />
            <p className="banner-sub">以畫養眼 ・ 五行調頻</p>
          </div>
          <p className="section-lead">
            藝術畫作不只是空間擺設，更是對應個人生辰氣場的溫和調頻。每幅原創作品皆依循<strong style={{ color: '#2B1F17' }}>科學邏輯的五行正色與構圖美學</strong>創作，專為生旺與平衡您的<strong style={{ color: '#2B1F17' }}>自身五行氣場</strong>，無論居家、辦公或遷居皆終身適用。同步提供 <strong style={{ color: '#9A3426' }}>12 生肖「五行八大守護神」</strong>；下單前建議先加官方 LINE 好友確認您的生辰生旺吉色。
          </p>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowArtGuide(prev => !prev)}
            aria-expanded={showArtGuide}
          >
            <span>🎨 畫作規格（4K～16K）與輸出說明</span>
            <span style={{ flexShrink: 0, color: '#4A3528', fontSize: '0.78rem', fontWeight: 700 }}>{showArtGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showArtGuide && (
            <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '14px' }}>
              <div style={{ marginBottom: '10px' }}>
                <p style={{ fontSize: '0.86rem', fontWeight: '700', color: '#4A3528', marginBottom: '5px' }}>1. 選購前提醒</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.82rem', lineHeight: '1.82', color: '#1A1816' }}>
                  <li>
                    <strong style={{ color: '#9A3426' }}>建議先加官方 LINE 好友</strong>（ID：
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('0987955906');
                        alert('已複製官方 LINE ID：0987955906');
                      }}
                      style={{ background: 'none', border: 'none', color: '#9A3426', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.82rem', padding: 0 }}
                    >
                      0987955906
                    </button>
                    ），由老師為您確認<strong style={{ color: '#4A3528' }}>生辰生旺吉色</strong>，選畫更契合自身氣場。
                  </li>
                  <li>本商品為<strong style={{ color: '#4A3528' }}>純電子圖檔</strong>（不含實體印刷與裱框），依作品原始比例（橫幅 16:9 或直幅 9:16）出貨；如需 <strong style={{ color: '#4A3528' }}>1:1 或 4:3</strong> 比例規格，亦可加好友洽詢調整。</li>
                  <li>付款確認後寄送至您留下的電子信箱（12K／16K 需另行放大並人工核對細節，約 1～2 個工作天內寄出；4K／8K 依序寄送）。</li>
                </ul>
              </div>

              <div style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '0.86rem', fontWeight: '700', color: '#4A3528', marginBottom: '4px' }}>2. 學術定價與標準輸出尺寸（依 300 DPI 計算）</p>
                <p style={{ fontSize: '0.81rem', color: '#1A1816', marginBottom: '6px', lineHeight: '1.72' }}>
                  所有畫作皆按專業印刷標準 <strong style={{ color: '#4A3528' }}>300 DPI</strong> 計算標準輸出公分；日常懸掛<strong style={{ color: '#9A3426' }}>正常目測 150 DPI 即已足夠</strong>（可依觀看距離彈性放大至約兩倍尺寸，16K 遠看可達約 200 × 112／112 × 200 cm）。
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

              <div style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '10px' }}>
                <p style={{ fontSize: '0.86rem', fontWeight: '700', color: '#4A3528', marginBottom: '5px' }}>3. 印製建議與使用規範</p>
                <ul style={{ paddingLeft: '16px', fontSize: '0.82rem', lineHeight: '1.82', color: '#1A1816' }}>
                  <li>可交由專業輸出店或裱框店印製，材質依風格選用宣紙、絲絹布或油畫布，懸掛時避免陽光直射與潮濕。</li>
                  <li>購買之圖檔<strong style={{ color: '#4A3528' }}>僅限購買者本人自用印製與空間佈置</strong>，嚴禁大量印製、轉售、轉傳他人或作為商業商品開發。</li>
                  <li>本商品屬《消費者保護法》<strong style={{ color: '#4A3528' }}>「例外商品類別」</strong>（非以有形媒介提供之數位內容），檔案寄出即完成交付，恕不退換或退款。</li>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#4A443F', marginBottom: '12px', padding: '0 2px' }}>
              <span>{activeCategory}｜共 {filteredArtworks.length} 幅（每頁顯示 {ITEMS_PER_PAGE} 幅）</span>
              {filteredArtworks.length > 0 && <span style={{ color: '#855E1E', fontWeight: 700 }}>第 {safePage} / {totalPages} 頁</span>}
            </div>
          </div>

          <div className="art-grid">
            {artworks.length === 0 ? (
              <p style={{ color: '#4A443F', gridColumn: '1 / -1', textAlign: 'center', padding: '18px' }}>正在從雲端載入畫作或目前尚無畫作...</p>
            ) : filteredArtworks.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '24px 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '10px' }}>
                <p style={{ color: '#1A1816', fontSize: '0.85rem', marginBottom: '10px' }}>「{activeCategory}」系列作品陸續分類上架中</p>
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
                    style={highlightedArt === item.name ? { border: '1.8px solid #9A3426', boxShadow: '0 0 12px rgba(154, 52, 38, 0.25)' } : {}}
                  >
                    <div>
                      <div style={{ position: 'relative', marginBottom: '7px' }}>
                        <img
                          src={item.url}
                          loading="lazy"
                          style={{ width: '100%', height: '118px', objectFit: 'cover', borderRadius: '7px', border: '1px solid rgba(140, 106, 62, 0.25)', cursor: 'pointer', display: 'block' }}
                          alt={item.name}
                          onClick={() => setActiveImage(item.url)}
                          onContextMenu={(e) => e.preventDefault()}
                          onDragStart={(e) => e.preventDefault()}
                        />
                        <span style={{ position: 'absolute', bottom: '4px', right: '4px', fontSize: '0.62rem', background: 'rgba(42, 30, 22, 0.82)', color: '#F6E6C2', padding: '2px 5px', borderRadius: '4px' }}>品心美學</span>
                      </div>
                      <div style={{ color: '#5A524B', fontSize: '0.67rem', letterSpacing: '0.3px', marginBottom: '2px', wordBreak: 'break-all' }}>
                        {item.name.replace(/^Screenshot[\s_-]*/i, '')}
                      </div>
                      <h4 style={{ color: '#1A1816', fontSize: '0.86rem', fontWeight: '700', letterSpacing: '0.6px' }}>{item.category || '科學五行美學'}</h4>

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
              <span style={{ fontSize: '0.84rem', color: '#241A14', fontWeight: '700' }}>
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

        {/* ⚖️ 法律責任與聲明 */}
        <section id="legal" className="section-block">
          <div className="theme-gold-banner" style={{ marginBottom: '14px' }}>
            <h3 className="banner-title">法律責任與聲明</h3>
            <GoldDivider id="div-legal" />
            <p className="banner-sub">使用規範 ・ 例外聲明</p>
          </div>
          <div className="notice-box">
            <ul>
              <li><strong style={{ color: '#4A3528' }}>不適用 7 天鑑賞期宣告（例外商品類別）：</strong>本站原創數位畫作原檔、紫墨河洛演數報告、專業八字細盤、八字批算與擇日報告、數字占卜問事及紫墨科學數字美學客製化配置服務，均屬《消費者保護法》通訊交易解除權合理例外情事之「例外商品類別」，不適用 7 天鑑賞期法規（非以有形媒介提供之數位內容或一經提供即為完成之線上服務，及依消費者要求所為之客製化給付，經消費者事先同意始提供）。檔案寄出或服務啟動後恕不退費。</li>
              <li><strong style={{ color: '#4A3528' }}>數位圖檔使用規範：</strong>官網選購之 4K／8K／12K／16K 數位圖檔僅限購買者本人自用印製與空間佈置，嚴禁大量印製、轉售、轉傳他人或作為商業商品開發。</li>
              <li><strong style={{ color: '#4A3528' }}>著作權保護與禁止盜用：</strong>本站所有學術文學著作（《生命的出口》、《進階思維的後裔》）、原創五行五方圖表、原創藝術畫作及影音內容，均受中華民國著作權法與國際公約保護。未經書面授權，任何人不得擅自重製、轉載、散布或作商業營利使用，違者必究，將依法追究民刑事法律責任。</li>
              <li><strong style={{ color: '#4A3528' }}>免責聲明：</strong>本站提供的科學數字配置、紫墨河洛演數、八字批算擇日、五行色彩搭配與學術文學內容，均屬數理邏輯研究、美學調頻與人文哲學探討範疇，不構成任何具體投資、法律或醫療保證。</li>
            </ul>
          </div>
        </section>

        <footer style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '16px', marginTop: '30px', fontSize: '0.8rem', color: '#4A443F', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px' }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px' }}>統一編號：00704948</p>
          <p style={{ marginTop: '4px' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
          <p>官方臉書粉專：<a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'underline', marginLeft: '4px' }}>https://www.facebook.com/pengpinxin/</a></p>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
          <h3 style={{ fontWeight: '700', fontSize: '1.04rem', letterSpacing: '0.8px', color: '#241A14' }}>
            <span style={{ marginRight: '5px' }}>🛒</span>
            <span>購物車與結帳</span>
          </h3>
          <button onClick={closeCart} style={{ background: 'none', border: 'none', color: '#241A14', fontSize: '1.25rem', fontWeight: 700, cursor: 'pointer' }}>✕</button>
        </div>

        {/* 獨立固定顯示的已選購商品明細區 */}
        <div className="cart-items-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', fontWeight: '700', color: '#4A3528', marginBottom: '6px', paddingBottom: '6px', borderBottom: '1px dashed rgba(140, 106, 62, 0.35)' }}>
            <span>已選購商品明細</span>
            <span style={{ color: '#9A3426' }}>共 {cart.length} 項</span>
          </div>

          {cart.length === 0 ? (
            <p style={{ color: '#4A443F', textAlign: 'center', padding: '12px 0', fontSize: '0.84rem' }}>目前購物車是空的</p>
          ) : (
            <div>
              {cart.map((i, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', padding: '8px 0', borderBottom: idx === cart.length - 1 ? 'none' : '1px solid rgba(140, 106, 62, 0.2)', fontSize: '0.84rem' }}>
                  <span style={{ flex: 1, minWidth: 0, color: '#1A1816', fontWeight: 700, lineHeight: 1.45, wordBreak: 'break-word' }}>{i.name}</span>
                  <span style={{ flexShrink: 0, whiteSpace: 'nowrap', color: '#855E1E', fontWeight: '700' }}>
                    NT$ {i.price.toLocaleString()}
                    <button
                      type="button"
                      onClick={() => removeFromCart(idx)}
                      style={{ background: '#FFFDF9', border: '1px solid rgba(154, 52, 38, 0.45)', borderRadius: '10px', color: '#9A3426', cursor: 'pointer', marginLeft: '7px', padding: '2px 7px', fontSize: '0.73rem', fontWeight: 700 }}
                    >
                      刪除
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ paddingTop: '4px' }}>
          <div style={{ background: '#F7F1E6', border: '1px solid var(--border-strong)', borderRadius: '7px', padding: '8px 10px', marginBottom: '9px', textAlign: 'center', fontSize: '0.81rem', color: '#4A3528', fontWeight: '700' }}>
            {isFullDiscount ? '🎉 已達滿 6,000，自動享 9 折優惠' : (subtotal > 0 ? `✨ 滿 6,000 自動享 9 折（再差 NT$ ${(6000 - subtotal).toLocaleString()}）` : '✨ 單筆滿 6,000 自動享 9 折')}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.98rem', fontWeight: '700', color: '#241A14', marginBottom: '10px' }}>
            <span>總計：<span style={{ color: '#9A3426' }}>NT$ {total.toLocaleString()} {discountText}</span></span>
          </div>
          <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="姓名" />
          <input type="text" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="聯絡手機號碼" />
          <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="Email（原圖檔與批算報告寄送信箱）" />
          <input type="text" value={cAddress} onChange={(e) => setCAddress(e.target.value)} placeholder="收件地址（商品、紙本報告與紙本發票寄送地址）" />
          <div style={{ background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.38)', borderRadius: '7px', padding: '8px 10px', marginBottom: '9px', fontSize: '0.77rem', lineHeight: '1.65', color: '#1A1816' }}>
            🧾 <strong style={{ color: '#4A3528' }}>本站消費均依法開立紙本統一發票</strong>，將寄送至上方收件地址；測算報告預設寄至信箱（如需紙本報告寄件、公司統編／抬頭，或補填問事與生辰資料，請填寫於備註欄）。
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
              background: '#F7F1E6',
              border: agreedTerms ? '1.5px solid #4A3528' : '1px solid rgba(140, 106, 62, 0.42)',
              borderRadius: '7px',
              padding: '9px 10px',
              marginBottom: '12px',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <span
              style={{
                width: '17px',
                height: '17px',
                marginTop: '2px',
                flexShrink: 0,
                borderRadius: '4px',
                border: '1.5px solid #4A3528',
                background: agreedTerms ? '#4A3528' : '#FFFDF9',
                color: '#FCF7EE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.76rem',
                fontWeight: 'bold',
                lineHeight: 1
              }}
            >
              {agreedTerms ? '✓' : ''}
            </span>
            <span style={{ fontSize: '0.76rem', lineHeight: '1.65', color: '#1A1816' }}>
              我已詳閱並同意<strong style={{ color: '#4A3528' }}>數位圖檔使用規範與授權條款</strong>；並事先同意本訂單所含數位畫作原檔（非以有形媒介提供之數位內容），與客製化批算、擇日、占卜及科學數字配置服務（一經提供即為完成之線上服務），均屬<strong style={{ color: '#9A3426' }}>「例外商品類別」，不適用 7 天鑑賞期法規</strong>。
            </span>
          </div>

          <button className="btn" style={{ width: '100%', marginTop: '2px', padding: '12px' }} onClick={handleCheckout} disabled={isCheckingOut}>
            {isCheckingOut ? '正在處理訂單與綠界跳轉...' : '確認送出訂單'}
          </button>
        </div>
      </div>
    </div>
  );
}
