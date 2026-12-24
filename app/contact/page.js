'use client';

function AntiqueGoldDivider() {
  return (
    <svg viewBox="0 0 320 24" width="245" height="19" fill="none" aria-hidden="true" style={{ display: 'block', width: '245px', maxWidth: '86%', height: 'auto', margin: '8px auto 9px auto' }}>
      <defs>
        <linearGradient id="div-contact-pg" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="320" y2="12">
          <stop offset="0%" stopColor="#9A7234" stopOpacity="0.22" />
          <stop offset="16%" stopColor="#9A7234" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#7A541C" stopOpacity="1" />
          <stop offset="84%" stopColor="#9A7234" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#9A7234" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <polygon points="4,12 11,9.6 18,12 11,14.4" fill="url(#div-contact-pg)" />
      <polygon points="17,11.4 114,11.2 114,12.8 17,12.6" fill="url(#div-contact-pg)" />
      <polygon points="114,12 118.5,10 123,12 118.5,14" fill="#8C621E" />
      <path d="M123,12 C128.5,12 132,6.8 140,8.2 M123,12 C128.5,12 132,17.2 140,15.8" stroke="url(#div-contact-pg)" strokeWidth="1.15" strokeLinecap="round" />
      <polygon points="160,2.5 180,12 160,21.5 140,12" stroke="url(#div-contact-pg)" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M150,7.25 L170,16.75 M170,7.25 L150,16.75" stroke="url(#div-contact-pg)" strokeWidth="0.95" />
      <polygon points="160,6.2 172,12 160,17.8 148,12" stroke="#8C621E" strokeWidth="1" strokeLinejoin="round" />
      <polygon points="160,9.4 164.8,12 160,14.6 155.2,12" fill="#9A3426" />
      <path d="M197,12 C191.5,12 188,6.8 180,8.2 M197,12 C191.5,12 188,17.2 180,15.8" stroke="url(#div-contact-pg)" strokeWidth="1.15" strokeLinecap="round" />
      <polygon points="197,12 201.5,10 206,12 201.5,14" fill="#8C621E" />
      <polygon points="206,11.2 303,11.4 303,12.6 206,12.8" fill="url(#div-contact-pg)" />
      <polygon points="302,12 309,9.6 316,12 309,14.4" fill="url(#div-contact-pg)" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816' }}>
      <style jsx global>{`
        html, body {
          background: #F5EFE6 !important;
          color: #1A1816 !important;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
          line-height: 1.82;
        }
        * { box-sizing: border-box; }
        header {
          background: rgba(252, 249, 243, 0.96);
          border-bottom: 1px solid rgba(140, 106, 62, 0.3);
          padding: 11px 12px;
          position: sticky;
          top: 0;
          z-index: 500;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .wrap { max-width: 680px; margin: 0 auto; padding: 20px 12px 64px 12px; }
        .theme-gold-banner {
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1px solid rgba(140, 106, 62, 0.48);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.96), 0 7px 18px rgba(58,40,29,0.14);
          border-radius: 10px;
          padding: 20px 16px 18px 16px;
          text-align: center;
          margin-bottom: 16px;
        }
        .banner-title {
          font-size: 1.48rem;
          font-weight: 800;
          letter-spacing: 3px;
          color: #241810;
          margin: 0;
          text-shadow: 0 1px 0 #FFFDF8, 1px 2px 0 rgba(196,168,122,0.52), 2px 4px 6px rgba(58,40,29,0.22);
        }
        .card-box {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.3);
          box-shadow: 0 2px 12px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 18px 16px;
          margin-bottom: 14px;
        }
        .info-row {
          padding: 9px 0;
          border-bottom: 1px dashed rgba(140, 106, 62, 0.25);
          font-size: 0.88rem;
        }
        .info-row:last-child { border-bottom: none; }
        .btn-sm {
          padding: 5px 10px;
          border-radius: 15px;
          background: #FCF9F3;
          border: 1.2px solid #9A7234;
          color: #2B1F17;
          font-size: 0.74rem;
          font-weight: 700;
          text-decoration: none;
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
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.45);
          color: #2B1F17;
          font-size: 0.8rem;
          font-weight: 700;
          text-decoration: none;
          display: flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
        }
      `}</style>

      <header>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, border: '1.5px solid #C29543', boxShadow: 'inset 0 0 0 2px #9A3426, inset 0 0 0 3px rgba(252,249,243,0.5)', background: '#9A3426', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FCF9F3', fontWeight: '700', fontSize: '0.94rem' }}>品</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '0.98rem', fontWeight: '700', letterSpacing: '1.2px', lineHeight: 1.15, color: '#241A14' }}>品心美學</span>
            <span style={{ fontSize: '0.66rem', color: '#4A443F', lineHeight: 1.15 }}>彭品心老師官方網站</span>
          </div>
        </a>
        <a href="/" className="btn-sm">回官網首頁</a>
      </header>

      <div className="wrap">
        <div className="theme-gold-banner">
          <h1 className="banner-title">生命值得更好的待遇</h1>
          <AntiqueGoldDivider />
          <p style={{ color: '#855E1E', fontSize: '0.92rem', fontWeight: 700, letterSpacing: '2.2px', margin: 0 }}>專屬預約 ・ 官方聯繫</p>
        </div>

        <div className="card-box">
          <div className="info-row"><strong style={{ color: '#4A3528' }}>服務老師：</strong>彭品心（紫墨老師）</div>
          <div className="info-row"><strong style={{ color: '#4A3528' }}>服務電話：</strong><a href="tel:0228323010" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>02-28323010</a></div>
          <div className="info-row"><strong style={{ color: '#4A3528' }}>預約電話：</strong><a href="tel:0987955906" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>0987-955-906</a></div>
          <div className="info-row">
            <strong style={{ color: '#4A3528' }}>官方 LINE ID：</strong>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText('0987955906');
                alert('已複製官方 LINE ID：0987955906');
              }}
              style={{ background: 'none', border: 'none', color: '#9A3426', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', fontSize: '0.88rem', padding: 0 }}
            >
              0987955906（點擊複製）
            </button>
          </div>
          <div className="info-row"><strong style={{ color: '#4A3528' }}>電子信箱：</strong><a href="mailto:aaa0987955906aaa@gmail.com" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'none' }}>aaa0987955906aaa@gmail.com</a></div>
          <div className="info-row"><strong style={{ color: '#4A3528' }}>官方臉書粉專：</strong><a href="https://www.facebook.com/pengpinxin/" target="_blank" rel="noopener noreferrer" style={{ color: '#855E1E', fontWeight: 700, textDecoration: 'underline', wordBreak: 'break-all' }}>https://www.facebook.com/pengpinxin/</a></div>
          <div className="info-row"><strong style={{ color: '#4A3528' }}>工作時間：</strong>早上 10 點至晚上 10 點</div>
        </div>

        <div className="card-box" style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '0.86rem', fontWeight: 700, color: '#241A14', margin: '0 0 6px 0' }}>快速瀏覽品心美學各主題</p>
          <div className="nav-grid">
            <a href="/" className="nav-grid-btn">🏠 回官網首頁</a>
            <a href="/calendar" className="nav-grid-btn">📅 免費萬年曆排盤</a>
            <a href="/?go=books" className="nav-grid-btn">📚 學術文學著作</a>
            <a href="/?go=services" className="nav-grid-btn">💠 四大數字配置</a>
            <a href="/?go=metaphysics-services" className="nav-grid-btn">🧭 八大測算擇日</a>
            <a href="/?go=art" className="nav-grid-btn">🎨 原創五行美學畫</a>
          </div>
        </div>

        <footer style={{ borderTop: '1px dashed rgba(140, 106, 62, 0.5)', paddingTop: '16px', marginTop: '24px', fontSize: '0.8rem', color: '#4A443F', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ color: '#241A14', fontWeight: '700', margin: 0 }}>營業人名稱：品心美學工作室</p>
          <p style={{ color: '#241A14', fontWeight: '700', margin: 0 }}>統一編號：00704948</p>
          <p style={{ margin: '4px 0 0 0' }}>© 品心美學 ｜ 學術創作 彭品心 ｜ 數字風水 紫墨老師</p>
        </footer>
      </div>
    </div>
  );
}
