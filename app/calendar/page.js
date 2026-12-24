'use client';
import { useState, useEffect } from 'react';
import CalendarBaziWidget, { PaidMetaphysicsSection } from '../components/CalendarBaziWidget';

export default function CalendarStandalonePage() {
  const [cartCount, setCartCount] = useState(0);
  const [addedToast, setAddedToast] = useState('');
  const [latestBaziSummary, setLatestBaziSummary] = useState('');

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

      setAddedToast(`已將「${name}」加入購物車，點擊下方按鈕即可前往結帳！`);
      setTimeout(() => setAddedToast(''), 5000);
    } catch (e) {
      alert('加入購物車時發生異常，請回首頁選購。');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816' }} onContextMenu={(e) => e.preventDefault()}>
      <style jsx global>{`
        :root {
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
        /* 官網統一立體宣紙米白結帳主按鈕 */
        .btn {
          background: linear-gradient(180deg, #FFFDF9 0%, #F2E7D5 100%) !important;
          color: #241810 !important;
          border: 1.8px solid #9A7234;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.98),
            inset 0 -2px 0 rgba(140, 106, 62, 0.16),
            0 4px 12px rgba(58, 40, 29, 0.16);
          padding: 9px 16px;
          border-radius: 22px;
          font-size: 0.86rem;
          font-weight: 800;
          letter-spacing: 0.6px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          text-decoration: none;
        }
        .btn-o {
          background: #FCF9F3 !important;
          border: 1.25px solid #9A7234 !important;
          color: #2B1F17 !important;
          box-shadow: none;
          font-size: 0.78rem;
          font-weight: 700;
          border-radius: 18px;
        }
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
        .gold-divider-svg { display: block; width: 250px; max-width: 88%; height: auto; margin: 8px auto 9px auto; }
        .banner-sub { color: #855E1E; font-size: 0.93rem; font-weight: 700; letter-spacing: 2.5px; margin: 0; }
        .section-lead { font-size: 0.84rem; color: #4A443F; line-height: 1.85; margin: 0 2px 13px 2px; padding: 0 4px; text-align: left; }
        .section-lead-center { text-align: center; text-wrap: balance; }
        .section-block { scroll-margin-top: 72px; }
        .notice-box { background: var(--card); border: 1px solid var(--border); box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06); border-radius: 10px; padding: 16px; margin: 0; font-size: 0.84rem; color: var(--text); line-height: 1.85; }
        .s-card { background: var(--card); border: 1px solid var(--border); box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; overflow: hidden; }
        .art-btn-group { display: flex; flex-direction: column; gap: 7px; margin-top: 10px; }
        .btn-art-buy { width: 100%; height: 37px; padding: 0 8px; border-radius: 18px; background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important; color: #FCF7EE !important; border: 1.25px solid #B68A3E !important; font-size: 0.81rem; font-weight: 700; display: flex; align-items: center; justify-content: center; white-space: nowrap; cursor: pointer; }
        .btn-art-link { width: 100%; height: 30px; padding: 0 8px; border-radius: 15px; background: #F7F1E6 !important; color: #4A443F !important; border: 1px solid rgba(140, 106, 62, 0.35) !important; font-size: 0.74rem; font-weight: 600; display: flex; align-items: center; justify-content: center; white-space: nowrap; line-height: 1; cursor: pointer; }
        .art-guide-toggle { width: 100%; background: #FCF9F3 !important; border: 1px solid var(--border-strong) !important; color: #2B1F17 !important; border-radius: 9px; padding: 10px 13px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.82rem; font-weight: 700; text-align: left; cursor: pointer; }
        .nav-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
        .nav-grid-btn { padding: 9px 6px; border-radius: 16px; background: #F7F1E6 !important; border: 1.2px solid rgba(140, 106, 62, 0.45) !important; color: #2B1F17 !important; font-size: 0.8rem; font-weight: 700; text-decoration: none; display: flex; align-items: center; justify-content: center; white-space: nowrap; }
        .wrap { max-width: 780px; margin: 0 auto; padding: 14px 12px 72px 12px; }
      `}</style>

      <header>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', minWidth: 0 }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, border: '1.5px solid #C29543', boxShadow: 'inset 0 0 0 2px #9A3426, inset 0 0 0 3px rgba(252, 249, 243, 0.5)', background: '#9A3426', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FCF9F3', fontWeight: '700', fontSize: '0.94rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
            <span style={{ fontSize: '0.98rem', fontWeight: '700', letterSpacing: '1.2px', lineHeight: 1.15, color: '#241A14', whiteSpace: 'nowrap' }}>品心美學</span>
            <span style={{ fontSize: '0.66rem', color: '#4A443F', lineHeight: 1.15, whiteSpace: 'nowrap' }}>萬年曆與四柱排盤</span>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <a href="/?openCart=1" className="btn btn-o" style={{ padding: '5px 10px', fontSize: '0.74rem' }}>🛒 去結帳({cartCount})</a>
          <a href="/" className="btn btn-o" style={{ padding: '5px 10px', fontSize: '0.74rem' }}>回官網</a>
        </div>
      </header>

      <div className="wrap">
        {addedToast && (
          <div style={{ background: '#FCF9F3', border: '1.5px solid #9A3426', borderRadius: '9px', padding: '11px 12px', marginBottom: '12px', textAlign: 'center', fontSize: '0.83rem', color: '#1A1816' }}>
            <div style={{ fontWeight: 700 }}>{addedToast}</div>
            <a href="/?openCart=1" className="btn" style={{ marginTop: '8px', padding: '7px 16px' }}>立即前往官網購物車結帳 →</a>
          </div>
        )}

        <CalendarBaziWidget
          onBaziCalculated={(res) => setLatestBaziSummary(res?.summaryLine || '')}
          standalone={true}
        />

        <PaidMetaphysicsSection
          onAddService={handleAddService}
          baziSummary={latestBaziSummary}
          standalone={true}
        />

        <div className="notice-box" style={{ textAlign: 'center', marginTop: '24px' }}>
          <p style={{ color: '#241A14', fontWeight: '700', marginBottom: '6px', fontSize: '0.94rem' }}>以文養心 ・ 以畫養眼 ・ 以數調氣</p>
          <p style={{ fontSize: '0.82rem', color: '#4A443F', marginBottom: '4px' }}>
            歡迎前往品心美學官方網站，鑑賞原創科學五行美學畫（4K～16K）、學術著作與手機／車牌／門牌專屬數字配置。
          </p>
          <div className="nav-grid">
            <a href="/" className="nav-grid-btn">🏠 回官網首頁</a>
            <a href="/?go=books" className="nav-grid-btn">📚 學術文學著作</a>
            <a href="/?go=services" className="nav-grid-btn">💠 四大數字配置</a>
            <a href="/?go=art" className="nav-grid-btn">🎨 原創五行美學畫</a>
          </div>
          {cartCount > 0 && (
            <div style={{ marginTop: '10px' }}>
              <a href="/?openCart=1" className="btn" style={{ width: '100%', padding: '10px' }}>🛒 前往官網購物車結帳（{cartCount}）</a>
            </div>
          )}
        </div>

        <footer style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: '16px', marginTop: '26px', fontSize: '0.8rem', color: '#4A443F', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px' }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: '#241A14', fontWeight: '700', letterSpacing: '0.8px' }}>統一編號：00704948</p>
          <p style={{ marginTop: '4px' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
        </footer>
      </div>
    </div>
  );
}
