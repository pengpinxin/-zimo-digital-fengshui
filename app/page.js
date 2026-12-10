'use client';
import { useState, useEffect } from 'react';

const META_PIXEL_ID = '2001571467480785';
const ART_CATEGORIES = ['全部畫作', '五行山水', '五行聖像', '開運牡丹', '實境展示'];
const ITEMS_PER_PAGE = 20;

export default function Home(){
  const [cart, setCart] = useState([]);
  const [isVip, setIsVip] = useState(false);
  const [artworks, setArtworks] = useState([]);
  const [activeCategory, setActiveCategory] = useState('全部畫作');
  const [currentPage, setCurrentPage] = useState(1);
  const [showServiceGuide, setShowServiceGuide] = useState(false);
  const [showDesignGuide, setShowDesignGuide] = useState(false);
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
    if(c){ try{ setCart(JSON.parse(c)); }catch(e){ setCart([]); } }

    fetch('/api/artworks')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.artworks && data.artworks.length > 0) {
          setArtworks(data.artworks);
        } else {
          const a = localStorage.getItem('z_art');
          if(a){ try{ setArtworks(JSON.parse(a)); }catch(e){ setArtworks([]); } }
        }
      })
      .catch(() => {
        const a = localStorage.getItem('z_art');
        if(a){ try{ setArtworks(JSON.parse(a)); }catch(e){ setArtworks([]); } }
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
        background: radial-gradient(circle, #f3e5ab 0%, #d4af37 70%, #b59226 100%);
        color: #1a1714;
        font-size: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 12px rgba(212, 175, 55, 0.9);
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
    if(!cleanPhone) return;
    const vipPhones = JSON.parse(localStorage.getItem('z_vip_phones') || '[]');
    if(vipPhones.includes(cleanPhone)){
      setIsVip(true);
      alert('👑 系統自動辨識：此電話已綁定 VIP 880 終身會員，已直接享有全館 9 折優惠！');
    }
  };

  const handleCheckout = async () => {
    if(!cName || !cPhone || !cEmail || !cAddress){
      alert('請完整填寫收件與聯絡資訊');
      return;
    }
    if(cart.length === 0){
      alert('購物車是空的');
      return;
    }
    if(!agreedTerms){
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
        if(hasVipItem || isVip){
          const vipPhones = JSON.parse(localStorage.getItem('z_vip_phones') || '[]');
          if(!vipPhones.includes(cPhone)){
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
    <div style={{minHeight:'100vh', background:'#1a1714', color:'#e6dfd3'}} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root{--bg:#1a1714;--card:#24201c;--border:#4a3d31;--text:#e6dfd3;--gold:#d4af37;--gold-l:#f3e5ab;--gold-bright:#fceea7;color-scheme:dark;}
        html,body{background:#1a1714 !important;color:#e6dfd3 !important;-webkit-text-size-adjust:100%;text-size-adjust:100%;forced-color-adjust:none;}
        *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans TC",sans-serif;}
        body{line-height:1.6;padding-bottom:60px;-webkit-touch-callout:none;overflow-x:hidden;}
        img{-webkit-user-drag:none;user-select:none;pointer-events:auto;}
        button{-webkit-appearance:none;appearance:none;font-family:inherit;forced-color-adjust:none;}
        header{background:#1a1714 !important;border-bottom:1px solid var(--border);padding:10px 14px;position:sticky;top:0;z-index:500;display:flex;justify-content:space-between;align-items:center;gap:8px;-webkit-transform:translateZ(0);transform:translateZ(0);}
        .btn{background:linear-gradient(135deg,#d4af37,#b59226) !important;color:#1a1714 !important;border:1px solid #e2c15a;padding:7px 12px;border-radius:14px;font-size:0.75rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1.2;}
        .btn-o{background:#24201c !important;border:1px solid var(--gold) !important;color:#f3e5ab !important;}
        .section-title{color:var(--gold-bright);font-weight:800;font-size:1.08rem;letter-spacing:1.2px;border-left:3.5px solid var(--gold);padding-left:9px;margin:22px 0 8px 0;text-shadow:0 0 10px rgba(252,238,167,0.28);}
        .nav-link{color:var(--gold-bright);font-weight:700;font-size:0.96rem;letter-spacing:0.8px;text-decoration:none;text-shadow:0 0 8px rgba(252,238,167,0.22);padding:4px 0;}
        @keyframes cartBump {
          0% { transform: scale(1); }
          40% { transform: scale(1.18); box-shadow: 0 0 12px rgba(212,175,55,0.75); }
          100% { transform: scale(1); }
        }
        .cart-bump { animation: cartBump 0.35s ease; }
        /* 🎨 全站商品購買與連結按鈕（書籍、四大服務、視覺設計、畫作顏色完全統一） */
        .art-btn-group{display:flex;flex-direction:column;gap:6px;margin-top:8px;}
        .btn-art-buy{width:100%;height:34px;padding:0 8px;border-radius:14px;background:#1a1714 !important;color:#f3e5ab !important;border:1px solid #d4af37 !important;font-size:0.75rem;font-weight:700;letter-spacing:0.4px;display:flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1;cursor:pointer;}
        .btn-art-buy:active{background:#2f281f !important;}
        .btn-art-link{width:100%;height:30px;padding:0 8px;border-radius:14px;background:transparent !important;color:#d0c5b4 !important;border:1px solid rgba(212,175,55,0.4) !important;font-size:0.7rem;font-weight:500;display:flex;align-items:center;justify-content:center;white-space:nowrap;line-height:1;cursor:pointer;}
        /* ✨ 五行創意視覺設計專屬精緻卡片與金框徽章圖標 */
        .design-card{background:linear-gradient(180deg, rgba(212,175,55,0.09) 0%, #24201c 38%, #1e1a16 100%);border:1px solid rgba(212,175,55,0.52);border-radius:10px;padding:13px 12px 12px 12px;display:flex;flex-direction:column;justify-content:space-between;min-width:0;overflow:hidden;box-shadow:inset 0 1px 0 rgba(252,238,167,0.22), 0 4px 14px rgba(0,0,0,0.32);}
        .design-card-head{display:flex;align-items:center;gap:8px;margin-bottom:7px;}
        .design-icon-badge{width:32px;height:32px;border-radius:9px;flex-shrink:0;background:radial-gradient(circle at 30% 25%, rgba(252,238,167,0.22), rgba(212,175,55,0.06) 72%);border:1px solid rgba(212,175,55,0.68);display:flex;align-items:center;justify-content:center;box-shadow:0 0 10px rgba(212,175,55,0.18);}
        .design-card-title{color:#fceea7;font-size:0.9rem;font-weight:800;letter-spacing:0.6px;line-height:1.25;margin:0;}
        .design-card-price{color:var(--gold);font-weight:800;font-size:0.96rem;letter-spacing:0.4px;margin-bottom:4px;}
        .design-card-desc{font-size:0.73rem;color:#d0c5b4;line-height:1.45;margin:0;}
        /* 📂 畫區分類頁籤、說明收合與分頁 */
        .art-guide-toggle{width:100%;background:rgba(212,175,55,0.06) !important;border:1px solid var(--border) !important;color:var(--gold-l) !important;border-radius:8px;padding:10px 12px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.78rem;font-weight:700;text-align:left;cursor:pointer;}
        .art-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:10px 0 8px 0;}
        .art-tab{padding:8px 2px;border-radius:8px;background:#24201c !important;border:1px solid rgba(212,175,55,0.45) !important;color:#f3e5ab !important;font-size:clamp(10px,2.9vw,13px);font-weight:700;letter-spacing:0;text-align:center;white-space:nowrap;cursor:pointer;transition:0.2s;}
        .art-tab.active{background:linear-gradient(135deg,#d4af37,#b59226) !important;color:#1a1714 !important;border-color:#fceea7 !important;box-shadow:0 0 10px rgba(212,175,55,0.35);}
        .art-pagination{display:flex;align-items:center;justify-content:center;gap:12px;margin:10px 0 22px 0;}
        .art-page-btn{padding:7px 14px;border-radius:14px;background:#24201c !important;border:1px solid var(--gold) !important;color:#f3e5ab !important;font-size:0.76rem;font-weight:700;cursor:pointer;}
        .art-page-btn:disabled{opacity:0.35;cursor:not-allowed;}
        .wrap{max-width:750px;margin:0 auto;padding:15px;}
        .card{background:var(--card);border:1px solid var(--border);border-radius:8px;padding:15px;margin-bottom:15px;display:flex;gap:15px;align-items:center;}
        .card img{width:140px;aspect-ratio:16/9;object-fit:cover;border-radius:6px;border:1px solid var(--border);}
        /* 📚 書籍專屬左右平衡橫式卡片（各尺寸手機比例固定） */
        .book-card{background:var(--card);border:1px solid var(--border);border-radius:8px;padding:12px;margin-bottom:12px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px;align-items:stretch;}
        .book-left{display:flex;flex-direction:column;justify-content:center;gap:7px;min-width:0;}
        .book-left img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px;border:1px solid var(--border);display:block;cursor:pointer;}
        .book-desc{font-size:clamp(10.5px,2.8vw,12.5px);color:#d0c5b4;line-height:1.45;text-align:center;text-wrap:balance;margin:0;}
        .book-right{display:flex;flex-direction:column;justify-content:center;gap:6px;border-left:1px solid rgba(212,175,55,0.22);padding-left:10px;min-width:0;}
        .book-title{color:#e6dfd3;font-size:clamp(13px,3.6vw,16px);font-weight:700;text-align:center;white-space:nowrap;line-height:1.25;margin:0;}
        .book-price{color:var(--gold);font-weight:800;font-size:clamp(13px,3.5vw,15.5px);text-align:center;line-height:1.2;margin-bottom:2px;}
        .book-right .btn-art-buy{height:32px;font-size:clamp(11px,3vw,12.5px);padding:0 4px;}
        .book-right .btn-art-link{height:28px;font-size:clamp(10px,2.75vw,11.5px);padding:0 4px;}
        .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:20px;}
        .s-card{background:var(--card);border:1px solid var(--border);border-radius:8px;padding:12px;display:flex;flex-direction:column;justify-content:space-between;min-width:0;overflow:hidden;}
        .drawer{position:fixed;top:0;right:-100%;width:100%;max-width:320px;height:100%;background:var(--card);border-left:1px solid var(--border);z-index:1000;padding:15px;transition:0.3s;display:flex;flex-direction:column;overflow-y:auto;}
        .drawer.open{right:0;}
        input,textarea{width:100%;padding:10px;margin-bottom:8px;background:#1a1714 !important;border:1px solid var(--border);color:#e6dfd3 !important;border-radius:6px;font-size:0.9rem;-webkit-appearance:none;appearance:none;}
        .notice-box{background:rgba(212,175,55,0.05);border:1px solid var(--border);border-radius:8px;padding:15px;margin:15px 0;font-size:0.8rem;color:#d0c5b4;}
        .notice-box h4{color:var(--gold-l);margin-bottom:8px;font-size:0.9rem;}
        .notice-box ul{padding-left:18px;}
        .notice-box li{margin-bottom:6px;}
        .lightbox-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.85); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(4px); }
        .lightbox-content { position: relative; max-width: 90%; max-height: 90%; text-align: center; }
        .lightbox-content img { width: 100%; height: auto; max-height: 80vh; object-fit: contain; border-radius: 8px; border: 1px solid var(--gold); box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
        .lightbox-close { position: absolute; top: -45px; right: 0; background: var(--card); border: 1px solid var(--gold); color: var(--gold-l); padding: 6px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: bold; cursor: pointer; }
      `}</style>

      <header>
        <div style={{display:'flex',alignItems:'center',gap:'8px',minWidth:0}}>
          <div style={{width:'34px',height:'34px',flexShrink:0,border:'1px solid var(--gold)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',color:'var(--gold-bright)',fontWeight:'800'}}>品</div>
          <div style={{minWidth:0}}>
            <h1 style={{fontSize:'0.98rem',color:'var(--gold-bright)',fontWeight:'800',letterSpacing:'0.8px',whiteSpace:'nowrap',textShadow:'0 0 8px rgba(252,238,167,0.25)'}}>品心美學</h1>
            <p style={{fontSize:'0.65rem',color:'#d0c5b4',whiteSpace:'nowrap'}}>彭品心老師官方網站</p>
          </div>
        </div>
        <div style={{display:'flex',gap:'6px',flexShrink:0}}>
          <button id="header-cart-btn" className="btn btn-o" onClick={openCart}>🛒 購物車({cart.length})</button>
          <button className="btn btn-o" onClick={openMenu}>☰ 選單</button>
        </div>
      </header>

      <div className="drawer" id="menu">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'15px',paddingBottom:'8px',borderBottom:'1px solid var(--border)'}}>
          <h3 style={{color:'var(--gold-bright)',fontWeight:'800',fontSize:'1.05rem',letterSpacing:'1.5px',textShadow:'0 0 8px rgba(252,238,167,0.28)'}}>導覽</h3>
          <button onClick={closeMenu} style={{background:'none',border:'none',color:'#e6dfd3',fontSize:'1.2rem'}}>✕</button>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          <a href="#vip" onClick={closeMenu} className="nav-link">💎 VIP 880 會員專屬福利</a>
          <a href="#intro" onClick={closeMenu} className="nav-link">📖 創立初衷</a>
          <a href="#books" onClick={closeMenu} className="nav-link">📚 學術文學著作</a>
          <a href="#services" onClick={closeMenu} className="nav-link">💠 紫墨科學數字美學</a>
          <a href="#design" onClick={closeMenu} className="nav-link">✒️ 五行創意視覺設計</a>
          <a href="#contact" onClick={closeMenu} className="nav-link">📞 聯絡方式</a>
          <a href="#art" onClick={closeMenu} className="nav-link">🎨 原創科學五行美學畫</a>
          <a href="#legal" onClick={closeMenu} className="nav-link">⚖️ 法律責任與聲明</a>
        </div>
      </div>

      <div className="wrap">
        <div style={{width:'100%',borderRadius:'8px',overflow:'hidden',border:'1px solid var(--border)',marginBottom:'15px'}}>
          <img src="/1792354723564.png" style={{width:'100%',display:'block'}} alt="b" onContextMenu={(e)=>e.preventDefault()} onDragStart={(e)=>e.preventDefault()} />
        </div>

        <div id="vip" style={{background:'rgba(212,175,55,0.08)',border:'1px solid var(--gold)',borderRadius:'8px',padding:'15px',textAlign:'center',marginBottom:'20px'}}>
          <h3 style={{color:'var(--gold-bright)',fontWeight:'800',letterSpacing:'0.8px',marginBottom:'5px',textShadow:'0 0 8px rgba(252,238,167,0.25)'}}>✨ VIP 880 會員專屬福利</h3>
          <p style={{fontSize:'0.8rem',color:'#d0c5b4',marginBottom:'10px',textWrap:'balance'}}>享有全館著作、科學數字配置、視覺設計與原創美學畫作<strong style={{color:'#e6dfd3'}}>終身九折</strong>禮遇！</p>
          <button className="btn" onClick={(e)=>addToCart('VIP 880 終身會員方案', 880, 'VIP880', e)}>加入 VIP 880 方案 (NT$ 880)</button>
        </div>

        {/* 第一核心：創立初衷（品牌科學系統根基） */}
        <section id="intro" className="notice-box" style={{padding:'20px'}}>
          <div style={{
            border:'2px solid #e5c158',
            boxShadow:'inset 0 0 0 1px rgba(212,175,55,0.4), 0 0 16px rgba(212,175,55,0.22)',
            background:'linear-gradient(180deg, rgba(212,175,55,0.16) 0%, rgba(212,175,55,0.05) 100%)',
            borderRadius:'10px',
            padding:'16px 14px',
            marginBottom:'16px',
            textAlign:'center'
          }}>
            <h2 style={{color:'#fff3b8',fontSize:'1.32rem',marginBottom:'6px',fontWeight:'800',letterSpacing:'3px',textShadow:'0 1px 6px rgba(0,0,0,0.75)'}}>創立初衷</h2>
            <p style={{color:'#ffe78c',fontSize:'1.02rem',fontWeight:'800',margin:0,letterSpacing:'3px',textShadow:'0 1px 5px rgba(0,0,0,0.7)'}}>延續學術 傳遞美好</p>
          </div>
          <p style={{fontSize:'0.85rem',color:'#e6dfd3',marginBottom:'12px',lineHeight:'1.8',textAlign:'center'}}>
            喧囂的世間，每個人都在找尋安放靈魂的角落，這裡是集科學數理、舒心療癒、藝術美學與磁場和諧於一體的養心家園，品心 | 紫墨老師歡迎您的到來！
          </p>
          <p style={{fontSize:'0.8rem',color:'#d0c5b4',lineHeight:'1.8',marginBottom:'14px'}}>
            老師十歲承襲家祖爺爺「精準測數字」數學推演絕學，傾注一生對數理邏輯、學術文學、美學架構與跨領域學問的深耕鑽研。歷經數十載的實務驗證與生活沉澱，她將畢生學術研究成果化繁為簡，落實於現代人與空間環境的實際需求；以「以數調氣、以畫養眼、以文養心」為核心系統，陪伴每一位有緣人建立清晰篤定的生活秩序，於日常細微之處滋養身心。
          </p>
          <div style={{borderTop:'1px dashed var(--border)',paddingTop:'14px',display:'flex',flexDirection:'column',gap:'10px',fontSize:'0.8rem',lineHeight:'1.8',color:'#e6dfd3'}}>
            <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
              <span style={{fontSize:'1rem',lineHeight:'1.5',flexShrink:0}}>🧭</span>
              <p style={{margin:0}}>
                <strong style={{color:'var(--gold-l)'}}>精準測數字・科學邏輯引導：</strong>以嚴密的數學與科學邏輯推演數字規律，絕不同於民間簡單淺顯的拆字筆畫總和，陪您看清問題核心、建立清晰篤定的方向。
              </p>
            </div>
            <div style={{display:'flex',alignItems:'flex-start',gap:'8px'}}>
              <span style={{fontSize:'1rem',lineHeight:'1.5',flexShrink:0}}>💠</span>
              <p style={{margin:0}}>
                <strong style={{color:'var(--gold-l)'}}>科學和數合五行・全面磁場調頻：</strong>跳脫民間表面僅看手機尾數的做法，完整融合整串數字和數、自身五行與色彩頻率配置，透過科學邏輯溫和調和日常與空間磁場，輔助您穩步提升生活品質與發展格局。
              </p>
            </div>
          </div>
        </section>

        {/* 以文養心：學術文學著作 */}
        <section id="books">
          <h3 className="section-title">學術文學著作</h3>
          <p style={{fontSize:'0.75rem',color:'#d0c5b4',marginBottom:'12px',paddingLeft:'4px'}}>以文養心｜彭品心老師深具思維深度與人文底蘊的經典力作，引領讀者建立高維度邏輯視角與生命轉折。</p>

          <div className="book-card">
            <div className="book-left">
              <img
                src="/1792440195898.jpg"
                alt="b1"
                onClick={()=>setActiveImage('/1792440195898.jpg')}
                onContextMenu={(e)=>e.preventDefault()}
                onDragStart={(e)=>e.preventDefault()}
              />
              <p className="book-desc">心靈轉折與思維突圍經典力作。</p>
            </div>
            <div className="book-right">
              <h4 className="book-title">生命的出口</h4>
              <div className="book-price">NT$ 269</div>
              <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('生命的出口', 269, 'book-exit', e)}>加入購物車</button>
              <button type="button" className="btn-art-link" onClick={()=>{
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
                alt="b2"
                onClick={()=>setActiveImage('/1792450518058.jpg')}
                onContextMenu={(e)=>e.preventDefault()}
                onDragStart={(e)=>e.preventDefault()}
              />
              <p className="book-desc">開啟高維度邏輯思維與人生格局。</p>
            </div>
            <div className="book-right">
              <h4 className="book-title">進階思維的後裔</h4>
              <div className="book-price">NT$ 269</div>
              <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('進階思維的後裔', 269, 'book-descendant', e)}>加入購物車</button>
              <button type="button" className="btn-art-link" onClick={()=>{
                const url = window.location.origin + '/descendant';
                navigator.clipboard.writeText(url);
                alert('已複製《進階思維的後裔》專屬分頁連結！');
              }}>🔗 複製專屬連結</button>
            </div>
          </div>
        </section>

        {/* 第二核心：以數調氣（紫墨科學數字美學） */}
        <section id="services">
          <h3 className="section-title">紫墨科學數字美學</h3>
          <p style={{fontSize:'0.75rem',color:'#d0c5b4',marginBottom:'12px',paddingLeft:'4px'}}>以數調氣｜結合嚴謹的科學和數邏輯與五行生旺平衡，量身配置手機、車牌與門牌數字，涵養日常穩健磁場。</p>
          <div className="notice-box" style={{marginTop:'0', marginBottom:'12px', padding:'12px 14px', borderColor:'rgba(212,175,55,0.55)', background:'rgba(212,175,55,0.08)'}}>
            <div style={{textAlign:'center', margin:'0 0 8px 0'}}>
              <p style={{fontSize:'0.82rem', color:'var(--gold-l)', fontWeight:'700', letterSpacing:'1px', margin:'0 0 2px 0'}}>
                🎯 輔導重點 ｜ 以數調氣
              </p>
              <p style={{fontSize:'0.92rem', color:'var(--gold-bright)', fontWeight:'800', letterSpacing:'1px', margin:0}}>
                改變自己，先從改變磁場開始
              </p>
            </div>
            <p style={{fontSize:'0.78rem', color:'#e6dfd3', lineHeight:'1.75', margin:0}}>
              以<strong>「科學和數合五行」</strong>為核心邏輯，絕不同於民間單看手機尾數或表面拆字筆畫的做法；由老師親自逐一解析整串數字結構，並對照您的<strong>自身五行進行生旺與平衡調整</strong>，以養心養眼的正統科學方法，陪您在日常中穩固正向磁場，循序提升生活品質與發展格局。
            </p>
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowServiceGuide(prev => !prev)}
            aria-expanded={showServiceGuide}
          >
            <span>📌 購買服務注意事項與流程說明</span>
            <span style={{flexShrink:0,color:'var(--gold-bright)',fontSize:'0.72rem'}}>{showServiceGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showServiceGuide && (
            <div className="notice-box" style={{marginTop:'-4px', marginBottom:'12px'}}>
              <ul style={{listStyle:'none',paddingLeft:'0',fontSize:'0.75rem',lineHeight:'1.65'}}>
                <li><strong>1. 預約流程：</strong>手機、車牌、住址、店鋪專屬科學數字配置，須請您先自行向相關單位申請或初步選定您喜歡的 3～5 組候選號碼，再透過預約表單提供給紫墨老師，老師將為您進行人工深度和數解析與最終平衡配置！</li>
                <li><strong>2. 專業鑑定聲明：</strong>經過老師科學和數分析之後，如若您的原生號碼本身即與您的自身五行高度契合、結構平衡，便是最理想的數字配置，無須額外更換；然而，老師同樣會收取您的專業分析費用。因為這是耗費大量心力的人工深度諮詢服務，還請貴賓尊重正統學術與專業推演的價值。</li>
                <li><strong>3. 服務性質與鑑賞期例外：</strong>本服務屬「例外商品類別」，不適用 7 天鑑賞期法規（屬依消費者要求所為之客製化給付，及非以有形媒介提供之數位內容或一經提供即為完成之線上服務，經消費者事先同意始提供）。確認開始執行後，恕不接受無理由退款。</li>
                <li><strong>4. 理性參考：</strong>所有科學數字配置與磁場調頻旨在輔助提升生活品質、思緒清明與日常狀態，自身踏實努力與正向心念亦為成就之本。</li>
                <li><strong>5. 備註填寫：</strong>購買服務請在備註欄位填寫您的出生年月日時（用以核對個人五行屬性），及現有號碼與欲評估更換的候選號碼，謝謝您！</li>
              </ul>
            </div>
          )}

          <div className="grid">
            <div className="s-card">
              <div>
                <h4 style={{display:'flex',alignItems:'center',gap:'6px',color:'#e6dfd3'}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
                  <span>手機數字配置</span>
                </h4>
                <div style={{color:'var(--gold)',fontWeight:'bold'}}>NT$ 1,680</div>
                <p style={{fontSize:'0.75rem',color:'#d0c5b4'}}>科學和數調頻，穩固磁場。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('手機數字配置', 1680, 'service-phone', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/phone';
                  navigator.clipboard.writeText(url);
                  alert('已複製「手機數字配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            <div className="s-card">
              <div>
                <h4 style={{display:'flex',alignItems:'center',gap:'6px',color:'#e6dfd3'}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>
                  <span>車牌數字配置</span>
                </h4>
                <div style={{color:'var(--gold)',fontWeight:'bold'}}>NT$ 1,880</div>
                <p style={{fontSize:'0.75rem',color:'#d0c5b4'}}>合五行校準，出行平順。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('車牌數字配置', 1880, 'service-car', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/car';
                  navigator.clipboard.writeText(url);
                  alert('已複製「車牌數字配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            <div className="s-card">
              <div>
                <h4 style={{display:'flex',alignItems:'center',gap:'6px',color:'#e6dfd3'}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                  <span>住址門牌配置</span>
                </h4>
                <div style={{color:'var(--gold)',fontWeight:'bold'}}>NT$ 3,680</div>
                <p style={{fontSize:'0.75rem',color:'#d0c5b4'}}>空間數理平衡，舒心氣場。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('住址門牌配置', 3680, 'service-address', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/address';
                  navigator.clipboard.writeText(url);
                  alert('已複製「住址門牌配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            <div className="s-card">
              <div>
                <h4 style={{display:'flex',alignItems:'center',gap:'6px',color:'#e6dfd3'}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}><path d="M3 9l1-5h16l1 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/></svg>
                  <span>店鋪門牌配置</span>
                </h4>
                <div style={{color:'var(--gold)',fontWeight:'bold'}}>NT$ 5,680</div>
                <p style={{fontSize:'0.75rem',color:'#d0c5b4'}}>商業磁場佈局，穩健格局。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('店鋪門牌配置', 5680, 'service-store', e)}>選購專屬配置</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/store';
                  navigator.clipboard.writeText(url);
                  alert('已複製「店鋪門牌配置」專屬分頁連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>
          </div>
        </section>

        {/* ✨ 新增核心服務：五行創意視覺設計（Logo・海報・名片・DM） */}
        <section id="design" style={{scrollMarginTop:'68px'}}>
          <h3 className="section-title">五行創意視覺設計</h3>
          <p style={{fontSize:'0.75rem',color:'#d0c5b4',marginBottom:'12px',paddingLeft:'4px'}}>
            以象載道｜融合科學五行色彩與東方美學底蘊，量身訂製品牌 Logo、藝術海報、開運名片與宣傳 DM，形塑專屬商業格局。
          </p>

          <div style={{width:'100%',borderRadius:'10px',overflow:'hidden',border:'1px solid rgba(212,175,55,0.55)',marginBottom:'12px',boxShadow:'0 6px 18px rgba(0,0,0,0.4)'}}>
            <img
              src="/1796895973490.png"
              alt="五行創意視覺設計服務"
              style={{width:'100%',display:'block',cursor:'pointer'}}
              onClick={() => setActiveImage('/1796895973490.png')}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            />
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowDesignGuide(prev => !prev)}
            aria-expanded={showDesignGuide}
          >
            <span>📌 視覺設計流程、交付規格與修改說明</span>
            <span style={{flexShrink:0,color:'var(--gold-bright)',fontSize:'0.72rem'}}>{showDesignGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showDesignGuide && (
            <div className="notice-box" style={{marginTop:'-4px', marginBottom:'12px'}}>
              <ul style={{listStyle:'none',paddingLeft:'0',fontSize:'0.75rem',lineHeight:'1.65'}}>
                <li><strong>1. 五行專屬配色：</strong>下單後請於備註欄留下品牌名稱、行業別與主理人出生年月日時（或偏好的五行色系），並加入官方 LINE（0987955906）一對一溝通視覺方向。</li>
                <li><strong>2. 交付規格與修改：</strong>均交付高解析無壓縮數位原檔（Logo 另附透明去背檔），每項服務含 <strong>2 次細節微調修改</strong>，方便您直接交由印刷廠印製或線上宣傳（報價不含實體印刷）。</li>
                <li><strong>3. 客製化服務聲明：</strong>本服務屬依消費者要求所為之客製化給付及數位內容，不適用 7 天鑑賞期法規，確認啟動設計後恕不退費。</li>
              </ul>
            </div>
          )}

          <div className="grid">
            {/* 1. 開運名片設計 */}
            <div className="design-card">
              <div>
                <div className="design-card-head">
                  <div className="design-icon-badge">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fceea7" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2.5" y="5" width="19" height="14" rx="2.5"/>
                      <circle cx="8.5" cy="11" r="2"/>
                      <path d="M5.5 16c.7-1.4 1.8-2 3-2s2.3.6 3 2"/>
                      <line x1="14" y1="9.5" x2="18.5" y2="9.5"/>
                      <line x1="14" y1="13" x2="17.5" y2="13"/>
                    </svg>
                  </div>
                  <h4 className="design-card-title">開運名片設計</h4>
                </div>
                <div className="design-card-price">NT$ 1,280</div>
                <p className="design-card-desc">五行配色排版，個人質感門面。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('開運名片設計', 1280, 'design-card', e)}>選購專屬設計</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/#design';
                  navigator.clipboard.writeText(url);
                  alert('已複製「開運名片設計」專屬連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            {/* 2. 宣傳 DM 設計 */}
            <div className="design-card">
              <div>
                <div className="design-card-head">
                  <div className="design-icon-badge">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fceea7" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6.5l6-2 6 2 6-2v13l-6 2-6-2-6 2v-13z"/>
                      <line x1="9" y1="4.5" x2="9" y2="17.5"/>
                      <line x1="15" y1="6.5" x2="15" y2="19.5"/>
                    </svg>
                  </div>
                  <h4 className="design-card-title">宣傳 DM 設計</h4>
                </div>
                <div className="design-card-price">NT$ 1,880</div>
                <p className="design-card-desc">活動摺頁文宣，清晰吸睛推廣。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('宣傳 DM 設計', 1880, 'design-dm', e)}>選購專屬設計</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/#design';
                  navigator.clipboard.writeText(url);
                  alert('已複製「宣傳 DM 設計」專屬連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            {/* 3. 藝術海報設計 */}
            <div className="design-card">
              <div>
                <div className="design-card-head">
                  <div className="design-icon-badge">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fceea7" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="2.5" width="16" height="19" rx="2"/>
                      <circle cx="9.5" cy="8.5" r="1.6"/>
                      <path d="M4 16.5l4.8-4.5 3.6 3.2 2.6-2.4 5 4.2"/>
                      <line x1="8" y1="18.8" x2="16" y2="18.8"/>
                    </svg>
                  </div>
                  <h4 className="design-card-title">藝術海報設計</h4>
                </div>
                <div className="design-card-price">NT$ 2,480</div>
                <p className="design-card-desc">開業活動主視覺，大氣美學質感。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('藝術海報設計', 2480, 'design-poster', e)}>選購專屬設計</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/#design';
                  navigator.clipboard.writeText(url);
                  alert('已複製「藝術海報設計」專屬連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>

            {/* 4. 品牌 Logo 設計 */}
            <div className="design-card">
              <div>
                <div className="design-card-head">
                  <div className="design-icon-badge">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fceea7" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2.8l7.5 4.2v10L12 21.2 4.5 17V7L12 2.8z"/>
                      <path d="M12 7.2l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4L12 7.2z"/>
                    </svg>
                  </div>
                  <h4 className="design-card-title">品牌 Logo 設計</h4>
                </div>
                <div className="design-card-price">NT$ 3,280</div>
                <p className="design-card-desc">企業店鋪專屬標誌，五行聚氣。</p>
              </div>
              <div className="art-btn-group">
                <button type="button" className="btn-art-buy" onClick={(e)=>addToCart('品牌 Logo 設計', 3280, 'design-logo', e)}>選購專屬設計</button>
                <button type="button" className="btn-art-link" onClick={()=>{
                  const url = window.location.origin + '/#design';
                  navigator.clipboard.writeText(url);
                  alert('已複製「品牌 Logo 設計」專屬連結！');
                }}>🔗 複製專屬連結</button>
              </div>
            </div>
          </div>
        </section>

        {/* 📞 聯絡方式區塊 */}
        <section id="contact">
          <h3 className="section-title">生命值得更好地待遇</h3>
          <p style={{fontSize:'0.75rem',color:'#d0c5b4',marginBottom:'10px',paddingLeft:'4px'}}>專屬預約與官方聯繫管道</p>
          <div className="notice-box" style={{marginTop:'0', marginBottom:'12px'}}>
            <h4 style={{color:'var(--gold-l)',marginBottom:'6px'}}>📞 聯絡方式與預約專線</h4>
            <p style={{fontSize:'0.8rem',margin:'6px 0'}}><strong>服務老師：</strong>彭品心 (紫墨老師)</p>
            <p style={{fontSize:'0.8rem',margin:'6px 0'}}><strong>服務電話：</strong><a href="tel:0228323010" style={{color:'var(--gold-l)',textDecoration:'none'}}>02-28323010</a></p>
            <p style={{fontSize:'0.8rem',margin:'6px 0'}}><strong>預約電話：</strong><a href="tel:0987955906" style={{color:'var(--gold-l)',textDecoration:'none'}}>0987-955-906</a></p>
            <p style={{fontSize:'0.8rem',margin:'6px 0'}}>
              <strong>官方 LINE ID：</strong>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('0987955906');
                  alert('已複製官方 LINE ID：0987955906');
                }}
                style={{background:'none',border:'none',color:'var(--gold-l)',textDecoration:'underline',cursor:'pointer',fontSize:'0.8rem',padding:0}}
              >
                0987955906（點擊複製）
              </button>
            </p>
            <p style={{fontSize:'0.8rem',margin:'6px 0'}}><strong>電子信箱：</strong><a href="mailto:aaa0987955906aaa@gmail.com" style={{color:'var(--gold-l)',textDecoration:'none'}}>aaa0987955906aaa@gmail.com</a></p>
            <p style={{fontSize:'0.8rem',margin:'6px 0'}}><strong>官方臉書粉專：</strong><a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{color:'var(--gold-l)',textDecoration:'underline'}}>https://www.facebook.com/pengpinxin/</a></p>
            <p style={{fontSize:'0.8rem',margin:'8px 0 0 0',borderTop:'1px dashed var(--border)',paddingTop:'8px'}}><strong>工作時間：</strong>早上 10 點至晚上 10 點</p>
          </div>
        </section>

        {/* 第三核心：以畫養眼（原創科學五行美學畫） */}
        <section id="art">
          <h3 className="section-title">原創科學五行美學畫</h3>
          <p style={{fontSize:'0.75rem',color:'#d0c5b4',marginBottom:'12px',paddingLeft:'4px'}}>以畫養眼｜依循科學五行色彩與構圖美學原創設計，調和居家與辦公空間氣場，於賞心悅目間涵養正向能量。</p>

          <div className="notice-box" style={{marginTop:'0', marginBottom:'12px', padding:'12px 14px', borderColor:'rgba(212,175,55,0.55)', background:'rgba(212,175,55,0.08)'}}>
            <div style={{textAlign:'center', margin:'0 0 8px 0'}}>
              <p style={{fontSize:'0.88rem', color:'var(--gold-bright)', fontWeight:'800', letterSpacing:'1px', margin:0}}>
                🌟 輔導重點 ｜ 以畫養眼
              </p>
            </div>
            <p style={{fontSize:'0.78rem', color:'#e6dfd3', lineHeight:'1.75', margin:0}}>
              藝術畫作不只是空間裝飾，更是日常視覺與磁場的溫和調頻。每幅原創畫作皆依循<strong>科學邏輯的五行色彩與構圖美學</strong>，結合您的<strong>自身五行屬性、色彩喜用與空間方位</strong>進行搭配，在養眼賞心之餘讓舒心氣場自然融入居家與辦公環境，輔助提升生活品質與正向能量。
            </p>
          </div>

          <button
            type="button"
            className="art-guide-toggle"
            onClick={() => setShowArtGuide(prev => !prev)}
            aria-expanded={showArtGuide}
          >
            <span>🎨 空間配置、4K／8K 輸出規格、裝裱與版權說明</span>
            <span style={{flexShrink:0,color:'var(--gold-bright)',fontSize:'0.72rem'}}>{showArtGuide ? '收合 ▴' : '展開 ▾'}</span>
          </button>

          {showArtGuide && (
            <div className="notice-box" style={{marginTop:'-4px', marginBottom:'14px'}}>
              <p style={{fontSize:'0.8rem',lineHeight:'1.7',color:'#e6dfd3',marginBottom:'10px'}}>
                品心美學科學五行數位藝術畫作，不僅適用於<strong>客廳、玄關、房間、餐廳、書房</strong>等居家空間，更是<strong>送人首選、豪宅首選</strong>，亦是傳遞心意與情感交流的雅緻之禮。高解析原圖檔購買後可永久保存，享有自由選框搭配的空間優勢，並可透過線上網路輕鬆印製畫作，依空間自由挑選做框規格與大小比例。
              </p>
              <p style={{fontSize:'0.8rem',lineHeight:'1.7',color:'#e6dfd3',marginBottom:'12px'}}>
                全系列提供 <strong>4K（5,000 像素以上）</strong> 與 <strong>8K（10,000 像素以上）</strong> 稀缺高解析原檔（直式／橫式），遠超一般網路縮圖；除了居家珍藏與禮贈，亦具有廣泛商用價值，適用於<strong>總裁與領導辦公室、茶舍、餐廳，以及各行各業開業典禮增彩</strong>，為空間注入溫潤氣場與生生不息的格局。
              </p>

              <div style={{borderTop:'1px dashed var(--border)',paddingTop:'10px',marginBottom:'10px'}}>
                <p style={{fontSize:'0.82rem',fontWeight:'bold',color:'var(--gold-l)',marginBottom:'4px'}}>📩 數位藝術典藏與寄送</p>
                <p style={{fontSize:'0.78rem',lineHeight:'1.6',color:'#d0c5b4'}}>
                  付款確認後，專人將透過電子郵件直接寄送未壓縮超高畫質原圖大檔，請確保填寫正確的 Email 地址以利接收。
                </p>
              </div>

              <div style={{borderTop:'1px dashed var(--border)',paddingTop:'10px',marginBottom:'10px'}}>
                <p style={{fontSize:'0.82rem',fontWeight:'bold',color:'var(--gold-l)',marginBottom:'6px'}}>🖥️ 稀缺超高像素・科學無損輸出規格指南</p>
                <ul style={{paddingLeft:'16px',fontSize:'0.78rem',lineHeight:'1.65',color:'#d0c5b4'}}>
                  <li>
                    <strong style={{color:'var(--gold-l)'}}>4K 高清珍藏版（5,000 像素以上）｜NT$ 1,280：</strong>
                    依藝術微噴科學標準實算，300 DPI 微距細節達 <strong>42 cm</strong>、畫廊級 150 DPI 無損直出約 <strong>85 cm</strong>，客廳沙發牆觀賞標準（100–120 DPI）最高可無損印製 <strong>105～127 cm</strong>（適用：居家客廳沙發牆、書房、主臥、玄關）。
                  </li>
                  <li>
                    <strong style={{color:'var(--gold-l)'}}>8K 巨幅大師版（10,000 像素以上）｜NT$ 2,480：</strong>
                    市場罕見萬級像素原檔！300 DPI 微距細節達 <strong>85 cm</strong>、畫廊級 150 DPI 無損直出高達 <strong>169 cm</strong>，大廳遠距觀賞標準（100–120 DPI）可無損印製 <strong>210～254 cm 巨幅主牆</strong>，放大依然筆觸清晰絕不馬賽克（適用：挑高客廳、豪宅、企業辦公室主位、商業空間）。
                  </li>
                  <li>建議選擇<strong>藝術微噴（Giclée）</strong>輸出以呈現最佳墨韻與層次。</li>
                </ul>
              </div>

              <div style={{borderTop:'1px dashed var(--border)',paddingTop:'10px',marginBottom:'10px'}}>
                <p style={{fontSize:'0.82rem',fontWeight:'bold',color:'var(--gold-l)',marginBottom:'6px'}}>🖼️ 客製化裝裱與印製建議</p>
                <ul style={{paddingLeft:'16px',fontSize:'0.78rem',lineHeight:'1.6',color:'#d0c5b4'}}>
                  <li>1. 推薦選擇側邊包邊（Canvas Wrap）的無框畫，展現藝術品完整氣韻。</li>
                  <li>2. 建議選用化纖油畫布（Polyester Canvas）或純棉藝術油畫布（Cotton Canvas）。</li>
                  <li>3. 4K 建議至蝦皮購物平台搜尋「客製化無框畫」服務，並直接將檔案傳給店家詢價與訂製。</li>
                  <li>4. 8K 以上建議 Google 搜尋本地大型印刷廠客製化印製與裝裱服務，並直接將檔案傳給店家詢價與訂製。</li>
                  <li>5. 避免陽光直射與潮濕環境，以保護作品長久保存。</li>
                </ul>
              </div>

              <div style={{borderTop:'1px dashed var(--border)',paddingTop:'10px',marginBottom:'10px'}}>
                <p style={{fontSize:'0.82rem',fontWeight:'bold',color:'var(--gold-l)',marginBottom:'6px'}}>📜 個人居家使用 vs. 商業空間授權條款</p>
                <ul style={{paddingLeft:'16px',fontSize:'0.78rem',lineHeight:'1.65',color:'#d0c5b4'}}>
                  <li>
                    <strong style={{color:'var(--gold-l)'}}>個人居家珍藏授權（官網 4K／8K 直接選購適用）：</strong>
                    限購買者本人於居家空間（客廳、玄關、書房、臥室、餐廳）自用輸出裝裱，或作為非營利性質之私人禮贈。嚴禁將原圖檔轉售、重製實體畫作販售、用於商品包裝／廣告投放／品牌商標，或上傳至公開圖庫及 AI 模型訓練。
                  </li>
                  <li>
                    <strong style={{color:'var(--gold-l)'}}>商業空間與企業專案授權（需另行洽詢授權）：</strong>
                    舉凡企業與總裁辦公室、飯店、茶舍、餐廳、診所、商業會館陳列、室內設計專案採購、開業批量印製，或客製化專屬商用圖案，請加入官方 LINE（0987955906）或來信洽詢專案報價與書面授權書。
                  </li>
                  <li>
                    <strong style={{color:'var(--gold-l)'}}>著作權歸屬：</strong>
                    本站所有科學五行美學畫作之完整著作權均永久歸屬「品心美學／彭品心老師」所有；購買僅取得對應範圍之非專屬使用授權，而非買斷完整版權。
                  </li>
                </ul>
              </div>

              <div style={{borderTop:'1px dashed var(--border)',paddingTop:'10px'}}>
                <p style={{fontSize:'0.82rem',fontWeight:'bold',color:'var(--gold-l)',marginBottom:'4px'}}>⚠️ 數位商品不適用 7 天鑑賞期聲明</p>
                <p style={{fontSize:'0.78rem',lineHeight:'1.65',color:'#e6dfd3'}}>
                  <strong>此商品屬「例外商品類別」，不適用 7 天鑑賞期法規。</strong>非以有形媒介提供之數位內容或一經提供即為完成之線上服務，經消費者事先同意始提供。高解析原圖大檔一經 Email 寄出即完成交付，恕不接受退換貨或退款。
                </p>
              </div>
            </div>
          )}

          {/* 畫作分類分頁籤 */}
          <div id="art-gallery-top" style={{scrollMarginTop:'68px'}}>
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
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:'0.72rem',color:'#b8ae9e',marginBottom:'10px',padding:'0 2px'}}>
              <span>{activeCategory}｜共 {filteredArtworks.length} 幅</span>
              {filteredArtworks.length > 0 && <span>第 {safePage} / {totalPages} 頁</span>}
            </div>
          </div>

          <div className="grid">
            {artworks.length === 0 ? (
              <p style={{color:'#d0c5b4',gridColumn:'span 2',textAlign:'center',padding:'15px'}}>正在從雲端載入畫作或目前尚無畫作...</p>
            ) : filteredArtworks.length === 0 ? (
              <div style={{gridColumn:'span 2',textAlign:'center',padding:'24px 12px',background:'var(--card)',border:'1px solid var(--border)',borderRadius:'8px'}}>
                <p style={{color:'#d0c5b4',fontSize:'0.82rem',marginBottom:'10px'}}>「{activeCategory}」系列作品陸續分類上架中</p>
                <button type="button" className="btn btn-o" onClick={() => handleSelectCategory('全部畫作')}>先瀏覽全部畫作</button>
              </div>
            ) : (
              paginatedArtworks.map((item, idx) => (
                <div
                  className="s-card"
                  key={item.url || item.name + '-' + idx}
                  id={'art-card-' + encodeURIComponent(item.name)}
                  style={highlightedArt === item.name ? {border:'1.5px solid var(--gold)', boxShadow:'0 0 14px rgba(212,175,55,0.4)'} : {}}
                >
                  <div>
                    <div style={{position:'relative',marginBottom:'6px'}}>
                      <img
                        src={item.url}
                        loading="lazy"
                        style={{width:'100%',height:'110px',objectFit:'cover',borderRadius:'6px',cursor:'pointer',display:'block'}}
                        alt={item.name}
                        onClick={() => setActiveImage(item.url)}
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                      />
                      <span style={{position:'absolute',bottom:'4px',right:'4px',fontSize:'0.55rem',background:'rgba(0,0,0,0.7)',color:'#e6dfd3',padding:'2px 4px',borderRadius:'3px'}}>品心美學</span>
                    </div>
                    <div style={{color:'#8f8474',fontSize:'0.62rem',letterSpacing:'0.5px',marginBottom:'2px',wordBreak:'break-all'}}>
                      {item.name.replace(/^Screenshot[\s_-]*/i, '')}
                    </div>
                    <h4 style={{color:'var(--gold-l)',fontSize:'0.82rem',letterSpacing:'1px'}}>{item.category || '科學五行美學'}</h4>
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
              <span style={{fontSize:'0.78rem',color:'var(--gold-l)',fontWeight:'700'}}>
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

        <section id="legal" className="notice-box">
          <h4 style={{color:'var(--gold-bright)',fontWeight:'800',fontSize:'1rem',letterSpacing:'1px',textShadow:'0 0 8px rgba(252,238,167,0.22)'}}>⚖️ 法律責任、授權與鑑賞期例外聲明</h4>
          <ul>
            <li><strong>不適用 7 天鑑賞期宣告（例外商品類別）：</strong>本站原創數位畫作原檔、五行創意視覺設計與紫墨科學數字美學客製化配置服務，均屬《消費者保護法》通訊交易解除權合理例外情事之「例外商品類別」，不適用 7 天鑑賞期法規（非以有形媒介提供之數位內容或一經提供即為完成之線上服務，及依消費者要求所為之客製化給付，經消費者事先同意始提供）。檔案寄出或服務啟動後恕不退費。</li>
            <li><strong>居家與商業授權界定：</strong>官網直接選購之 4K／8K 數位原檔僅限「個人居家自用與非營利禮贈」；任何商業空間陳列、企業專案、設計公司配合或營利性再製，均須另行簽訂商業授權。</li>
            <li><strong>著作權保護與禁止盜用：</strong>本站所有學術文學著作（《生命的出口》、《進階思維的後裔》）、原創藝術畫作及影音內容，均受中華民國著作權法與國際公約保護。未經書面授權，任何人不得擅自重製、轉載、散布或作商業營利使用，違者必究，將依法追究民刑事法律責任。</li>
            <li><strong>免責聲明：</strong>本站提供的科學數字配置、五行色彩搭配與學術文學內容，均屬數理邏輯研究、美學調頻與人文哲學探討範疇，不構成任何具體投資、法律或醫療保證。</li>
          </ul>
        </section>

        <footer style={{borderTop:'1px dashed var(--border)',paddingTop:'15px',marginTop:'30px',fontSize:'0.75rem',color:'#d0c5b4',textAlign:'center',display:'flex',flexDirection:'column',gap:'6px'}}>
          <p>© 品心美學 ｜ 學術文學創作 彭品心老師</p>
          <p>官方網站與粉專：<a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{color:'var(--gold-l)',textDecoration:'underline',marginLeft:'4px'}}>https://www.facebook.com/pengpinxin/</a></p>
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
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px',borderBottom:'1px solid var(--border)',paddingBottom:'8px'}}>
          <h3 style={{color:'var(--gold-bright)',fontWeight:'800',fontSize:'0.98rem',letterSpacing:'0.8px'}}>🛒 購物車與結帳</h3>
          <button onClick={closeCart} style={{background:'none',border:'none',color:'#e6dfd3',fontSize:'1.2rem'}}>✕</button>
        </div>

        {isVip && (
          <div style={{background:'rgba(212,175,55,0.15)',border:'1px solid var(--gold)',borderRadius:'6px',padding:'8px',marginBottom:'10px',textAlign:'center'}}>
            <span style={{color:'var(--gold-l)',fontSize:'0.8rem',fontWeight:'bold'}}>👑 尊榮 VIP 9折會員已認證</span>
          </div>
        )}

        <div style={{flexGrow:1,overflowY:'auto',marginBottom:'10px'}}>
          {cart.length === 0 ? (
            <p style={{color:'#d0c5b4',textAlign:'center',padding:'15px'}}>購物車是空的</p>
          ) : (
            cart.map((i, idx) => (
              <div key={idx} style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'8px',padding:'6px 0',borderBottom:'1px solid rgba(74,61,49,0.3)',fontSize:'0.75rem'}}>
                <span style={{flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{i.name}</span>
                <span style={{flexShrink:0,whiteSpace:'nowrap'}}>NT$ {i.price} <button onClick={() => removeFromCart(idx)} style={{background:'none',border:'none',color:'var(--gold)',cursor:'pointer',marginLeft:'4px',fontSize:'0.75rem'}}>刪除</button></span>
              </div>
            ))
          )}
        </div>
        <div style={{borderTop:'1px solid var(--border)',paddingTop:'10px'}}>
          <div style={{background:'rgba(212,175,55,0.12)',border:'1px solid var(--gold)',borderRadius:'6px',padding:'8px 10px',marginBottom:'8px',textAlign:'center',fontSize:'0.8rem',color:'var(--gold-l)',fontWeight:'bold'}}>
            {isFullDiscount ? '🎉 已達滿 5,000，自動享 9 折優惠' : '✨ 滿 5,000 自動打九折'}
          </div>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.9rem',fontWeight:'bold',color:'var(--gold-l)',marginBottom:'10px'}}>
            <span>總計：<span>NT$ {total} {discountText}</span></span>
          </div>
          <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="姓名"/>
          <input type="text" value={cPhone} onChange={(e) => setCPhone(e.target.value)} onBlur={(e) => checkPhoneVip(e.target.value)} placeholder="已是會員請輸入您的手機號碼即可"/>
          <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="Email"/>
          <input type="text" value={cAddress} onChange={(e) => setCAddress(e.target.value)} placeholder="收件地址"/>
          <textarea value={cRemark} onChange={(e) => setCRemark(e.target.value)} rows="2" placeholder="備註（選填）"></textarea>

          {/* 結帳前「事先同意」確認框（符合消保法例外商品類別規定） */}
          <div
            role="checkbox"
            aria-checked={agreedTerms}
            tabIndex={0}
            onClick={() => setAgreedTerms(prev => !prev)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAgreedTerms(prev => !prev); } }}
            style={{
              display:'flex',
              alignItems:'flex-start',
              gap:'8px',
              background:'rgba(212,175,55,0.08)',
              border: agreedTerms ? '1px solid var(--gold)' : '1px solid var(--border)',
              borderRadius:'6px',
              padding:'8px 10px',
              marginBottom:'10px',
              cursor:'pointer',
              userSelect:'none'
            }}
          >
            <span
              style={{
                width:'16px',
                height:'16px',
                marginTop:'2px',
                flexShrink:0,
                borderRadius:'4px',
                border:'1.5px solid var(--gold)',
                background: agreedTerms ? 'var(--gold)' : '#1a1714',
                color:'#1a1714',
                display:'flex',
                alignItems:'center',
                justifyContent:'center',
                fontSize:'0.72rem',
                fontWeight:'bold',
                lineHeight:1
              }}
            >
              {agreedTerms ? '✓' : ''}
            </span>
            <span style={{fontSize:'0.7rem',lineHeight:'1.5',color:'#d0c5b4'}}>
              我已詳閱並同意<strong style={{color:'var(--gold-l)'}}>個人居家／商業空間授權條款</strong>；並事先同意本訂單所含數位畫作原檔（非以有形媒介提供之數位內容）及客製化科學數字配置、視覺設計服務（一經提供即為完成之線上服務），均屬<strong style={{color:'var(--gold-l)'}}>「例外商品類別」，不適用 7 天鑑賞期法規</strong>。
            </span>
          </div>

          <button className="btn" style={{width:'100%',marginTop:'2px',padding:'10px'}} onClick={handleCheckout} disabled={isCheckingOut}>
            {isCheckingOut ? '正在處理訂單與綠界跳轉...' : '確認送出訂單'}
          </button>
        </div>
      </div>
    </div>
  );
}
