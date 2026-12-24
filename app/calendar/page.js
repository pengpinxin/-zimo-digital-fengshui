'use client';
import { useState, useEffect } from 'react';
import CalendarBaziWidget from '../components/CalendarBaziWidget';

export default function CalendarStandalonePage() {
  const [cartCount, setCartCount] = useState(0);
  const [addedToast, setAddedToast] = useState('');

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
  }, []);

  const handleAddService = (name, price, contentId, remarkSnippet) => {
    try {
      const saved = localStorage.getItem('z_cart');
      const currentCart = saved ? JSON.parse(saved) : [];
      const nextCart = [...(Array.isArray(currentCart) ? currentCart : []), { name, price }];
      localStorage.setItem('z_cart', JSON.stringify(nextCart));
      setCartCount(nextCart.length);

      if (remarkSnippet) {
        const existingRemark = localStorage.getItem('z_pending_remark') || '';
        const nextRemark = existingRemark.includes(remarkSnippet)
          ? existingRemark
          : (existingRemark ? `${existingRemark}\n${remarkSnippet}` : remarkSnippet);
        localStorage.setItem('z_pending_remark', nextRemark);
      }

      setAddedToast(`已將「${name}」加入購物車，點擊右上角或下方按鈕前往結帳！`);
      setTimeout(() => setAddedToast(''), 4500);
    } catch (e) {
      alert('加入購物車時發生異常，請回首頁選購。');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#120d0b', color: '#d4c9bc' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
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
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
          line-height: 1.8;
          letter-spacing: 0.3px;
          overflow-x: hidden;
        }
        * { box-sizing: border-box; }
        button { -webkit-appearance: none; appearance: none; font-family: inherit; }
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
          gap: 10px;
        }
        .gold-grad-text {
          color: var(--gold-edge);
          background: linear-gradient(180deg, #f3e0b0 0%, #d4ab58 58%, #a87e31 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .btn {
          background: linear-gradient(135deg, #ebd296 0%, #c99c42 52%, #9e7426 100%) !important;
          color: #120d0b !important;
          border: 1.5px solid #f2dca2;
          padding: 7px 14px;
          border-radius: 18px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          text-decoration: none;
        }
        .btn-o {
          background: linear-gradient(180deg, #241913 0%, #100b08 100%) !important;
          border: 1.5px solid var(--gold) !important;
          color: var(--gold-bright) !important;
        }
        .theme-gold-banner {
          background: linear-gradient(155deg, #241914 0%, #17110e 58%, #1d1511 100%);
          border: 1px solid rgba(212, 172, 84, 0.56);
          box-shadow: inset 0 1px 0 rgba(242, 220, 162, 0.2);
          border-radius: 10px;
          padding: 18px 16px;
          text-align: center;
        }
        .banner-title { font-size: 1.24rem; font-weight: 700; letter-spacing: 3px; line-height: 1.35; margin: 0; }
        .gold-divider-svg { display: block; width: 260px; max-width: 88%; height: auto; margin: 8px auto 9px auto; }
        .banner-sub { color: var(--gold-edge); font-size: 0.92rem; font-weight: 600; letter-spacing: 3px; margin: 0; }
        .banner-desc { margin: 12px 0 0 0; padding-top: 11px; border-top: 1px dashed rgba(206, 166, 88, 0.24); font-size: 0.81rem; color: var(--text); line-height: 1.85; text-align: left; }
        .banner-desc-center { text-align: center; text-wrap: balance; color: var(--text-muted); }
        .notice-box { background: var(--card); border: 1px solid var(--border); box-shadow: 0 3px 12px rgba(0, 0, 0, 0.3); border-radius: 10px; padding: 16px; margin: 14px 0; font-size: 0.82rem; color: var(--text); line-height: 1.85; }
        .s-card { background: var(--card); border: 1px solid var(--border); box-shadow: 0 3px 10px rgba(0, 0, 0, 0.28); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; overflow: hidden; }
        .art-btn-group { display: flex; flex-direction: column; gap: 7px; margin-top: 10px; }
        .btn-art-buy { width: 100%; height: 36px; padding: 0 8px; border-radius: 17px; background: linear-gradient(180deg, #2d1f14 0%, #120c08 100%) !important; color: #f4dfa4 !important; border: 1.5px solid #d6ae55 !important; font-size: 0.79rem; font-weight: 700; display: flex; align-items: center; justify-content: center; white-space: nowrap; cursor: pointer; }
        .art-guide-toggle { width: 100%; background: linear-gradient(180deg, #221813 0%, #17110e 100%) !important; border: 1px solid var(--border-strong) !important; color: var(--gold-edge) !important; border-radius: 9px; padding: 10px 14px; margin-bottom: 13px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.81rem; font-weight: 600; text-align: left; cursor: pointer; }
        input { width: 100%; padding: 10px 12px; background: #120d0b !important; border: 1px solid var(--border); color: #d4c9bc !important; border-radius: 7px; font-size: 0.86rem; }
        input::placeholder { color: #7d7064; }
        .wrap { max-width: 780px; margin: 0 auto; padding: 14px 12px 72px 12px; }
      `}</style>

      <header>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, border: '1.5px solid #d9b25a', background: '#0c0806', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f4dfa4', fontWeight: '700', fontSize: '0.92rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span className="gold-grad-text" style={{ fontSize: '0.96rem', fontWeight: '700', letterSpacing: '1.2px', lineHeight: 1.15 }}>品心美學</span>
            <span style={{ fontSize: '0.64rem', color: 'var(--text-muted)', lineHeight: 1.15 }}>正統萬年曆與四柱排盤</span>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px' }}>
          <a href="/?openCart=1" className="btn btn-o" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>🛒 去結帳({cartCount})</a>
          <a href="/" className="btn btn-o" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>回官網</a>
        </div>
      </header>

      <div className="wrap">
        {addedToast && (
          <div style={{ background: '#241913', border: '1.5px solid var(--gold)', borderRadius: '9px', padding: '10px 12px', marginBottom: '12px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--gold-bright)' }}>
            <div>{addedToast}</div>
            <a href="/?openCart=1" className="btn" style={{ marginTop: '8px', padding: '6px 16px' }}>立即前往官網購物車結帳 →</a>
          </div>
        )}

        <CalendarBaziWidget onAddService={handleAddService} standalone={true} />

        <div className="notice-box" style={{ textAlign: 'center', marginTop: '20px' }}>
          <p style={{ color: 'var(--gold-l)', fontWeight: '700', marginBottom: '8px' }}>以文養心 ・ 以畫養眼 ・ 以數調氣</p>
          <p style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
            歡迎前往品心美學官方網站，鑑賞原創科學五行美學畫（4K～16K）、學術著作與手機／車牌／門牌專屬數字配置。
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a href="/#art" className="btn">🎨 鑑賞五行美學畫</a>
            <a href="/#services" className="btn btn-o">💠 紫墨科學數字配置</a>
            {cartCount > 0 && <a href="/?openCart=1" className="btn">🛒 前往結帳（{cartCount}）</a>}
          </div>
        </div>

        <footer style={{ borderTop: '1px dashed var(--border)', paddingTop: '16px', marginTop: '26px', fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: 'var(--gold-l)', fontWeight: '600', letterSpacing: '0.8px' }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: 'var(--gold-l)', fontWeight: '600', letterSpacing: '0.8px' }}>統一編號：00704948</p>
          <p style={{ marginTop: '4px' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
        </footer>
      </div>
    </div>
  );
}
