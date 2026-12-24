'use client';
import { useState, useEffect } from 'react';

const META_PIXEL_ID = '2001571467480785';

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

export default function BookDescendantPage() {
  const [cartCount, setCartCount] = useState(0);
  const [activeImage, setActiveImage] = useState(null);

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

  const handleOrderNow = () => {
    try {
      const saved = localStorage.getItem('z_cart');
      const currentCart = saved ? JSON.parse(saved) : [];
      const nextCart = [...(Array.isArray(currentCart) ? currentCart : []), { name: '進階思維的後裔', price: 269 }];
      localStorage.setItem('z_cart', JSON.stringify(nextCart));
      setCartCount(nextCart.length);

      if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
        window.fbq('track', 'AddToCart', {
          content_name: '進階思維的後裔',
          content_ids: ['book-descendant'],
          content_type: 'product',
          value: 269,
          currency: 'TWD',
        });
      }

      window.location.href = '/?openCart=1';
    } catch (e) {
      alert('加入購物車時發生異常，請回首頁選購。');
    }
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(`${window.location.origin}/descendant`);
    alert('已複製《進階思維的後裔》專屬推廣連結！');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
          --bg: #F5EFE6;
          --card: #FCF9F3;
          --border: rgba(140, 106, 62, 0.3);
          --border-strong: rgba(140, 106, 62, 0.58);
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
        .wrap { max-width: 720px; margin: 0 auto; padding: 16px 12px 68px 12px; }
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
          font-size: 1.54rem;
          font-weight: 800;
          letter-spacing: 3.2px;
          line-height: 1.35;
          margin: 0;
          color: #241810;
          text-shadow:
            0 1px 0 rgba(255, 253, 248, 0.95),
            1px 2px 0 rgba(196, 168, 122, 0.52),
            2px 4px 6px rgba(58, 40, 29, 0.24);
        }
        .gold-divider-svg { display: block; width: 245px; max-width: 86%; height: auto; margin: 8px auto 9px auto; }
        .banner-sub { color: #855E1E; font-size: 0.93rem; font-weight: 700; letter-spacing: 2.2px; margin: 0; }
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
        .book-hero-img {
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
        .price-num { font-size: 1.5rem; font-weight: 800; color: #855E1E; letter-spacing: 1px; }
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
        .hl-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 9px; }
        .hl-list li { display: flex; align-items: flex-start; gap: 8px; font-size: 0.86rem; color: #1A1816; line-height: 1.75; }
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
        <div className="theme-gold-banner">
          <div className="banner-cat">學術文學著作 ・ 作者：彭品心</div>
          <h1 className="banner-title">進階思維的後裔</h1>
          <AntiqueGoldDivider id="div-book-descendant" />
          <p className="banner-sub">思維進階 ・ 拓展處世視角</p>
        </div>

        <div className="card-box">
          <img
            src="/1792450518058.jpg"
            alt="進階思維的後裔"
            className="book-hero-img"
            onClick={() => setActiveImage('/1792450518058.jpg')}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          />
          <p style={{ fontSize: '0.88rem', color: '#1A1816', lineHeight: 1.88, margin: '0 0 14px 0' }}>
            《進階思維的後裔》是彭品心老師探討理性思維脈絡與處世視角的系統文字整理。書中引導讀者跳脫慣性框架與表面現象，學會以更開闊、冷靜且有條理的邏輯審視生活與時代課題，讓獨立思考真正落實於日常判斷與格局提升之中。
          </p>

          <div className="price-bar">
            <div style={{ fontSize: '0.78rem', color: '#4A443F', fontWeight: 600 }}>作者官方直售定價（全館單筆滿 6,000 自動享 9 折）</div>
            <div className="price-num">NT$ 269</div>
            <div style={{ fontSize: '0.75rem', color: '#5C534B' }}>
              實體書籍寄送至收件地址，並依法開立紙本統一發票。
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button type="button" className="btn-primary" onClick={handleOrderNow}>
              立即選購並前往結帳｜NT$ 269
            </button>
            <button type="button" className="btn-secondary" onClick={handleCopyLink}>
              🔗 複製《進階思維的後裔》專屬連結
            </button>
            <a href="/exit" className="btn-secondary">
              📖 瀏覽另一本著作：《生命的出口》
            </a>
          </div>
        </div>

        <div className="card-box">
          <h2 className="card-heading">本書特色與閱讀收穫</h2>
          <ul className="hl-list">
            <li><span style={{ color: '#9A3426', fontWeight: 700, flexShrink: 0 }}>◆</span><span>系統梳理理性思維與處世視角，協助跳脫單一慣性的思考盲點。</span></li>
            <li><span style={{ color: '#9A3426', fontWeight: 700, flexShrink: 0 }}>◆</span><span>結合多年實務觀察與嚴謹論理脈絡，文字簡明俐落、易讀易懂。</span></li>
            <li><span style={{ color: '#9A3426', fontWeight: 700, flexShrink: 0 }}>◆</span><span>推薦與《生命的出口》搭配收藏閱讀，兼顧內心安頓與思維升級。</span></li>
          </ul>
          <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.32)', fontSize: '0.78rem', color: '#4A443F', lineHeight: 1.75 }}>
            <strong style={{ color: '#4A3528' }}>著作權聲明：</strong>本書所有文字與圖片均受中華民國著作權法保護，未經書面授權嚴禁翻印、重製、轉載或作商業使用。
          </div>
        </div>

        <div className="card-box" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#241A14', margin: '0 0 6px 0' }}>
            想了解更多著作、五行美學畫與專屬測算服務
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

      {activeImage && (
        <div className="lightbox-overlay" onClick={() => setActiveImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setActiveImage(null)}>✕ 關閉</button>
            <img src={activeImage} alt="進階思維的後裔預覽" onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} />
          </div>
        </div>
      )}
    </div>
  );
}
