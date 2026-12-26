'use client';
import { Suspense, useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ELEMENT_COLOR,
  ELEMENT_BG,
  FIVE_COLOR_INFO,
  calculateFullBazi,
} from '../components/baziProEngine';
import {
  ZIMO_PLANS,
  ZIMO_CATEGORIES,
  getNowTaipeiStamp,
  calculateZimoReading,
  formatZimoTextReport,
} from '../components/zimoEngine';
import {
  HetuSvg,
  LuoshuMatrix,
  HexagramSvg,
  downloadZimoShareCard,
} from '../components/ZimoHeluoCharts';

const STORAGE_ZIMO_LICENSE_KEY = 'px_zimo_license_v1';
const STORAGE_ZIMO_CASES_KEY = 'px_zimo_cases_v1';
const STORAGE_BAZI_PROFILES_KEY = 'px_bazi_profiles_v1';
const STORAGE_BAZI_ACTIVE_KEY = 'px_bazi_active_id_v1';

// 品心美學已核定正規版五行五方參考圖表（與首頁同步）
const REF_CHARTS = [
  { title: '壹・河圖為體', img: '/1797041677387.jpg' },
  { title: '貳・洛書為用', img: '/1797441025812.jpg' },
  { title: '參・正本清源', img: '/1797041693079.jpg' },
  { title: '肆・五方正色', img: '/1797041698916.jpg' },
];

function GoldDivider({ id }) {
  return (
    <svg viewBox="0 0 320 24" width="240" height="18" fill="none" aria-hidden="true" style={{ display: 'block', margin: '8px auto 8px auto', maxWidth: '88%' }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="320" y2="12">
          <stop offset="0%" stopColor="#9A7234" stopOpacity="0.22" />
          <stop offset="20%" stopColor="#9A7234" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#7A541C" stopOpacity="1" />
          <stop offset="80%" stopColor="#9A7234" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#9A7234" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <polygon points="4,12 11,9.6 18,12 11,14.4" fill={`url(#${id})`} />
      <polygon points="17,11.4 114,11.2 114,12.8 17,12.6" fill={`url(#${id})`} />
      <polygon points="160,2.5 180,12 160,21.5 140,12" stroke={`url(#${id})`} strokeWidth="1.25" />
      <polygon points="160,9.4 164.8,12 160,14.6 155.2,12" fill="#9A3426" />
      <polygon points="206,11.2 303,11.4 303,12.6 206,12.8" fill={`url(#${id})`} />
      <polygon points="302,12 309,9.6 316,12 309,14.4" fill={`url(#${id})`} />
    </svg>
  );
}

function ZimoHeluoContent() {
  const searchParams = useSearchParams();

  // 輸入表單與當局狀態
  const [digitsInput, setDigitsInput] = useState('');
  const [category, setCategory] = useState('choice');
  const [activeCase, setActiveCase] = useState(null);
  const [isSharedView, setIsSharedView] = useState(false);

  // 私密連動本機八字日主（不放進分享連結）
  const [localBaziInfo, setLocalBaziInfo] = useState(null);

  // 介面分區控制
  const [chartTab, setChartTab] = useState('hetu');
  const [showAudit, setShowAudit] = useState(false);
  const [showRefCharts, setShowRefCharts] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [notice, setNotice] = useState('');
  const [cardBusy, setCardBusy] = useState(false);

  // 授權與四階綠界結帳
  const [generalLicense, setGeneralLicense] = useState(null);
  const [unlockedCases, setUnlockedCases] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('single');
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const verifyLicenseKey = async (rawKey, isFromUrl = false) => {
    const clean = String(rawKey || '').trim();
    if (!clean) return false;
    setIsVerifying(true);
    try {
      const res = await fetch('/api/zimo-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: clean }),
      });
      const data = await res.json();
      if (data.valid) {
        if (data.plan === 'single' && data.boundCaseId) {
          setUnlockedCases((prev) => {
            const exists = prev.some((x) => x.boundCaseId === data.boundCaseId);
            const next = exists ? prev : [{ key: clean, boundCaseId: data.boundCaseId, orderNo: data.orderNo }, ...prev].slice(0, 30);
            try { localStorage.setItem(STORAGE_ZIMO_CASES_KEY, JSON.stringify(next)); } catch (e) {}
            return next;
          });
        } else {
          const saved = {
            key: clean,
            plan: data.plan,
            planName: data.planName,
            orderNo: data.orderNo,
            expiresAt: data.expiresAt,
            isLifetime: data.isLifetime,
            isMaster: data.isMaster,
          };
          setGeneralLicense(saved);
          try { localStorage.setItem(STORAGE_ZIMO_LICENSE_KEY, JSON.stringify(saved)); } catch (e) {}
        }
        if (isFromUrl) {
          setNotice(`付款驗證成功，已自動解鎖「${data.planName}」，憑證亦已同步寄至您的信箱。`);
        }
        return true;
      } else {
        if (!isFromUrl && data.expired) {
          setNotice(data.error || '授權憑證已到期，歡迎續購開通。');
        }
        return false;
      }
    } catch (e) {
      return false;
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    // 1. 私密讀取本機已存八字（僅於本機參考）
    try {
      const savedProfiles = JSON.parse(localStorage.getItem(STORAGE_BAZI_PROFILES_KEY) || '[]');
      const activeId = localStorage.getItem(STORAGE_BAZI_ACTIVE_KEY) || '';
      if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
        const pf = savedProfiles.find((p) => p.id === activeId) || savedProfiles[0];
        const bz = calculateFullBazi(pf.year, pf.month, pf.day, pf.shichen, pf.gender);
        if (bz) {
          setLocalBaziInfo({
            name: pf.name,
            dayMaster: bz.dayMaster,
            dayMasterIdx: bz.dayMasterIdx,
            dayMasterEl: bz.dayMasterEl,
          });
        }
      }
    } catch (e) {}

    // 2. 讀取已儲存之紫墨授權憑證
    try {
      const cachedCases = JSON.parse(localStorage.getItem(STORAGE_ZIMO_CASES_KEY) || '[]');
      if (Array.isArray(cachedCases)) setUnlockedCases(cachedCases);
      const cachedGen = JSON.parse(localStorage.getItem(STORAGE_ZIMO_LICENSE_KEY) || 'null');
      if (cachedGen?.key) {
        setGeneralLicense(cachedGen);
        verifyLicenseKey(cachedGen.key, false);
      }
    } catch (e) {}

    // 3. 解析網址參數（從首頁進入不顯示「好友分享」提示）
    const urlN = (searchParams.get('n') || '').replace(/[^0-9]/g, '').slice(0, 24);
    const urlT = (searchParams.get('t') || '').replace(/[^0-9]/g, '');
    const urlCat = searchParams.get('cat') || 'choice';
    const validCat = ZIMO_CATEGORIES.some((c) => c.key === urlCat) ? urlCat : 'choice';
    const fromHome = searchParams.get('from') === 'home';
    const unlockParam = searchParams.get('unlock');
    const payStatus = searchParams.get('pay');

    if (urlN && urlT.length === 10) {
      setDigitsInput(urlN);
      setCategory(validCat);
      setActiveCase({ digits: urlN, stamp: urlT, category: validCat });
      if (!unlockParam && !fromHome) {
        setIsSharedView(true);
      } else {
        setIsSharedView(false);
        if (fromHome && !unlockParam && typeof window !== 'undefined') {
          const clean = new URLSearchParams({ n: urlN, t: urlT, cat: validCat });
          window.history.replaceState({}, '', `/zimo?${clean.toString()}`);
        }
      }
    } else if (searchParams.get('cat')) {
      setCategory(validCat);
    }

    if (payStatus === 'fail') {
      setNotice('綠界付款未完成或已取消，若已扣款請至官網聯繫頁面或來信洽詢查詢。');
    }

    if (unlockParam) {
      verifyLicenseKey(unlockParam, true).then(() => {
        if (typeof window !== 'undefined') {
          const clean = new URLSearchParams();
          if (urlN && urlT.length === 10) {
            clean.set('n', urlN);
            clean.set('t', urlT);
            clean.set('cat', validCat);
          }
          const qs = clean.toString();
          window.history.replaceState({}, '', `/zimo${qs ? `?${qs}` : ''}`);
        }
      });
    }
  }, [searchParams]);

  const result = useMemo(() => {
    if (!activeCase) return null;
    return calculateZimoReading({
      digitsRaw: activeCase.digits,
      timeParam: activeCase.stamp,
      category: activeCase.category,
      baziProfile: localBaziInfo,
    });
  }, [activeCase, localBaziInfo]);

  const hasValidGeneral = useMemo(() => {
    if (!generalLicense) return false;
    if (generalLicense.isMaster || generalLicense.isLifetime) return true;
    return generalLicense.expiresAt > 0 && Date.now() <= generalLicense.expiresAt;
  }, [generalLicense]);

  const isCaseUnlocked = useMemo(() => {
    if (!result) return false;
    if (hasValidGeneral) return true;
    return unlockedCases.some((c) => c.boundCaseId === result.caseId);
  }, [result, hasValidGeneral, unlockedCases]);

  const shareUrl = useMemo(() => {
    if (!result) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.pengpinxin.com';
    return `${origin}/zimo?n=${encodeURIComponent(result.digits.cleanDigits)}&t=${encodeURIComponent(result.time.stamp)}&cat=${encodeURIComponent(result.category)}`;
  }, [result]);

  const handleRunReading = (e) => {
    e.preventDefault();
    const cleaned = digitsInput.replace(/[^0-9]/g, '').slice(0, 24);
    if (!cleaned) {
      alert('請先輸入 1 至 24 位數字（金額、門牌、序號或直覺數字皆可）');
      return;
    }
    const stamp = getNowTaipeiStamp();
    setDigitsInput(cleaned);
    setActiveCase({ digits: cleaned, stamp, category });
    setIsSharedView(false);
    setShowAudit(false);

    if (typeof window !== 'undefined') {
      const qs = `?n=${encodeURIComponent(cleaned)}&t=${encodeURIComponent(stamp)}&cat=${encodeURIComponent(category)}`;
      window.history.replaceState({}, '', `/zimo${qs}`);
      setTimeout(() => {
        document.getElementById('zimo-result-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const handleResetNew = () => {
    setActiveCase(null);
    setDigitsInput('');
    setIsSharedView(false);
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/zimo');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCopyShareLink = async () => {
    if (!result || !shareUrl) return;
    const text = `我在品心美學・紫墨河洛演數排出【${result.ben.name} 轉 ${result.bian.name}】（起數 ${result.digits.cleanDigits}），可查看河圖洛書九宮盤與方向定調：\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製專屬演數分享連結，可直接貼給親友或群組。');
    } catch (e) {
      alert('請手動複製以下連結：\n' + shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (!result || !shareUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `紫墨河洛演數｜${result.ben.name} 轉 ${result.bian.name}`,
          text: `起數 ${result.digits.cleanDigits}（${result.narrative.catLabel}）｜${result.narrative.directionTag || result.narrative.posture}`,
          url: shareUrl,
        });
        return;
      } catch (e) {}
    }
    handleCopyShareLink();
  };

  const handleDownloadCard = async () => {
    if (!result || !shareUrl) return;
    setCardBusy(true);
    try {
      await downloadZimoShareCard(result, shareUrl);
    } catch (e) {
      alert('圖卡產生失敗，請稍後再試');
    } finally {
      setCardBusy(false);
    }
  };

  const handleCopyFullReport = async () => {
    if (!result) return;
    const text = formatZimoTextReport(result);
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製完整《紫墨河洛演數》深度報告底稿，可直接貼至備忘錄保存。');
    } catch (e) {
      alert('複製失敗，請手動選取內容');
    }
  };

  const handleRestoreSubmit = async (e) => {
    e.preventDefault();
    const ok = await verifyLicenseKey(restoreInput, false);
    if (ok) {
      setRestoreInput('');
      setShowRestoreBox(false);
      setNotice('紫墨授權憑證驗證成功，已為您恢復對應權限。');
    } else {
      alert('憑證無效、格式不符或已到期，請確認輸入的是完整的 PXZM-... 憑證或老師管理碼。');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!result) {
      alert('請先輸入數字起局後再選擇方案開通');
      return;
    }
    if (!buyerName.trim() || !buyerPhone.trim() || !buyerEmail.trim() || !buyerAddress.trim()) {
      alert('請完整填寫姓名、手機、Email（接收授權憑證）與發票收件地址');
      return;
    }
    if (!agreed) {
      alert('請先勾選同意「數位授權不適用 7 天鑑賞期聲明」');
      return;
    }

    const planObj = ZIMO_PLANS.find((p) => p.key === selectedPlan) || ZIMO_PLANS[0];
    setIsPaying(true);
    try {
      const res = await fetch('/api/ecpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zimoPlan: planObj.key,
          zimoCase: {
            digits: result.digits.cleanDigits,
            stamp: result.time.stamp,
            category: result.category,
          },
          itemName: `紫墨河洛演數（${planObj.title}）`,
          totalAmount: planObj.price,
          customerName: buyerName.trim(),
          customerPhone: buyerPhone.trim(),
          customerEmail: buyerEmail.trim(),
          shippingAddress: buyerAddress.trim(),
          remark: `紫墨河洛演數｜${planObj.title}｜組號:${result.caseId}`,
        }),
      });
      const data = await res.json();
      if (data.success && data.gatewayUrl && data.params) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = data.gatewayUrl;
        Object.entries(data.params).forEach(([k, v]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = k;
          input.value = v;
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        return;
      }
      alert('建立綠界結帳失敗：' + (data.error || '請稍後再試'));
    } catch (err) {
      alert('連線伺服器發生錯誤，請稍後再試');
    } finally {
      setIsPaying(false);
    }
  };

  const licenseBadgeText = hasValidGeneral
    ? (generalLicense.isMaster
        ? '紫墨老師專屬永久管理權限'
        : generalLicense.isLifetime
          ? '紫墨河洛演數・終身永久授權'
          : `${generalLicense.planName}（效期至 ${new Date(generalLicense.expiresAt + 8 * 3600000).toISOString().slice(0, 10)}）`)
    : isCaseUnlocked
      ? '本組報告已永久解鎖保存'
      : '';

  const relToneColor = (tone) => {
    if (tone === 'good') return { bg: '#EDF6EF', border: '#95C0A0', text: '#1F5B35' };
    if (tone === 'warn') return { bg: '#FCEFED', border: '#DCA7A0', text: '#9A3426' };
    return { bg: '#FBF5E6', border: '#D4B67B', text: '#7C5619' };
  };

  return (
    <div id="zimo-page" style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816', paddingBottom: '56px' }}>
      <style jsx global>{`
        html, body {
          background: #F5EFE6 !important;
          color: #1A1816 !important;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
        }
        * { box-sizing: border-box; }
        #zimo-page header {
          background: rgba(252, 249, 243, 0.96);
          border-bottom: 1px solid rgba(140, 106, 62, 0.32);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          padding: 11px 12px;
          position: sticky;
          top: 0;
          z-index: 400;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }
        #zimo-page .zm-wrap { max-width: 780px; margin: 0 auto; padding: 14px 12px; }
        #zimo-page .zm-banner {
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1px solid rgba(140, 106, 62, 0.48);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.96), 0 7px 18px rgba(58,40,29,0.12);
          border-radius: 10px;
          padding: 18px 14px 15px 14px;
          text-align: center;
          margin-bottom: 12px;
        }
        #zimo-page .zm-title {
          margin: 0;
          font-size: 1.45rem;
          font-weight: 800;
          letter-spacing: 3.5px;
          color: #241810;
          text-shadow: 0 1px 0 rgba(255,253,248,0.95), 1px 2px 0 rgba(196,168,122,0.48);
        }
        #zimo-page .zm-sub { margin: 0; font-size: 0.9rem; font-weight: 700; letter-spacing: 2.2px; color: #855E1E; }
        #zimo-page .zm-panel {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.34);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 16px 13px;
          margin-bottom: 14px;
        }
        #zimo-page .zm-cat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px; }
        #zimo-page .zm-cat-btn {
          padding: 9px 4px;
          border-radius: 8px;
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.38);
          color: #2B1F17;
          font-size: 0.84rem;
          font-weight: 700;
          cursor: pointer;
          text-align: center;
          white-space: nowrap;
        }
        #zimo-page .zm-cat-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border-color: #B68A3E;
        }
        #zimo-page .zm-input {
          width: 100%;
          min-height: 46px;
          padding: 10px 12px;
          background: #FFFDF9;
          border: 1.3px solid rgba(140, 106, 62, 0.5);
          border-radius: 8px;
          color: #1A1816;
          font-size: 0.94rem;
          font-weight: 600;
          outline: none;
        }
        #zimo-page .zm-input-digits {
          font-size: 1.28rem;
          font-weight: 800;
          letter-spacing: 3px;
          text-align: center;
          min-height: 52px;
        }
        #zimo-page .zm-btn-primary {
          width: 100%;
          min-height: 44px;
          padding: 10px 14px;
          border-radius: 22px;
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border: 1.3px solid #B68A3E;
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 0.8px;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(58, 40, 29, 0.2);
        }
        #zimo-page .zm-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
        #zimo-page .zm-btn-soft {
          padding: 7px 12px;
          border-radius: 16px;
          background: #F7F1E6;
          border: 1.2px solid #9A7234;
          color: #2B1F17;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
        }
        #zimo-page .zm-hex-trio { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin: 10px 0; }
        #zimo-page .zm-hex-card {
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.35);
          border-radius: 9px;
          padding: 9px 4px;
          text-align: center;
        }
        #zimo-page .zm-share-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 10px; }
        #zimo-page .zm-plan-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 10px 0; }
        #zimo-page .zm-plan-card {
          background: #FFFDF9;
          border: 1.3px solid rgba(140, 106, 62, 0.38);
          border-radius: 10px;
          padding: 11px 8px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
        }
        #zimo-page .zm-plan-card.active { background: #FFF8EA; border: 2px solid #9A3426; box-shadow: 0 3px 10px rgba(154, 52, 38, 0.16); }
        #zimo-page .zm-badge { font-size: 0.65rem; font-weight: 700; padding: 1px 7px; border-radius: 10px; background: #EFE4D1; color: #855E1E; }
        #zimo-page .zm-plan-card.active .zm-badge { background: #9A3426; color: #FCF9F3; }
        #zimo-page .zm-seg-tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
        #zimo-page .zm-seg-btn {
          padding: 8px 4px;
          border-radius: 8px;
          background: #EFE7D9;
          border: 1px solid rgba(140,106,62,0.3);
          color: #4A3528;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }
        #zimo-page .zm-seg-btn.active { background: #FFFDF9; border: 1.5px solid #3A281D; color: #1A1816; }
        #zimo-page .zm-ref-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
        #zimo-page .zm-lightbox {
          position: fixed;
          inset: 0;
          background: rgba(24,18,14,0.88);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }
      `}</style>

      {/* 頂部導覽列 */}
      <header>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', minWidth: 0 }}>
          <div style={{ width: '32px', height: '32px', flexShrink: 0, borderRadius: '50%', background: '#9A3426', border: '1.5px solid #C29543', color: '#FCF9F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.92rem' }}>品</div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#241810', letterSpacing: '1px' }}>品心美學</div>
            <div style={{ fontSize: '0.65rem', color: '#6E6258' }}>紫墨河洛演數系統</div>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <a href="/calendar" className="zm-btn-soft" style={{ padding: '5px 10px', fontSize: '0.73rem' }}>免費萬年曆</a>
          <a href="/" className="zm-btn-soft" style={{ padding: '5px 10px', fontSize: '0.73rem' }}>返回首頁</a>
        </div>
      </header>

      <div className="zm-wrap">
        {/* 主標題匾額 */}
        <div className="zm-banner">
          <h1 className="zm-title">紫墨河洛演數</h1>
          <GoldDivider id="div-zimo-main" />
          <p className="zm-sub">河圖為體 ・ 洛書為用 ・ 指引方向</p>
        </div>

        <p style={{ fontSize: '0.83rem', color: '#4A443F', lineHeight: 1.82, textAlign: 'center', textWrap: 'balance', margin: '0 4px 12px 4px' }}>
          承襲正統<strong style={{ color: '#241810' }}>河圖洛書數理智慧</strong>，依循天文節令、農曆時辰與當下人念之數推演局勢；同一組數字與時辰無論何時重查，皆可清晰覆核驗證。
        </p>

        {notice && (
          <div style={{ background: '#FFFDF7', border: '1.5px solid #24613B', color: '#1E5231', borderRadius: '9px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.8rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} style={{ background: 'none', border: 'none', color: '#1E5231', fontWeight: 800, cursor: 'pointer' }}>✕</button>
          </div>
        )}

        {licenseBadgeText && (
          <div style={{ background: '#F7EFE2', border: '1.2px solid #C29543', borderRadius: '8px', padding: '8px 11px', marginBottom: '12px', fontSize: '0.77rem', color: '#24613B', fontWeight: 800, textAlign: 'center' }}>
            {licenseBadgeText}
          </div>
        )}

        {isSharedView && result && (
          <div style={{ background: '#FFF8EA', border: '1.2px dashed #B68A3E', borderRadius: '9px', padding: '9px 11px', marginBottom: '12px', fontSize: '0.77rem', color: '#4A3528', lineHeight: 1.65, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>您正在檢視分享的演數盤（起數：<strong>{result.digits.cleanDigits}</strong>）。可先查看河洛圖盤與總覽，或重新起一局。</span>
            <button type="button" className="zm-btn-soft" onClick={handleResetNew}>我也要起一局</button>
          </div>
        )}

        {/* 步驟一：起數輸入面板 */}
        <div className="zm-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>輸入人念之數・即刻排局</h2>
            {result && (
              <button type="button" className="zm-btn-soft" style={{ padding: '4px 10px', fontSize: '0.72rem' }} onClick={handleResetNew}>
                重新起數
              </button>
            )}
          </div>

          <form onSubmit={handleRunReading}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4A3528', marginBottom: '6px' }}>1. 選擇聚焦方向：</div>
            <div className="zm-cat-grid">
              {ZIMO_CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={`zm-cat-btn${category === c.key ? ' active' : ''}`}
                  onClick={() => setCategory(c.key)}
                >
                  {c.short}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4A3528', marginBottom: '2px' }}>
              2. 輸入 1 至 24 位數字：
            </div>
            <div style={{ fontSize: '0.72rem', color: '#6E6258', marginBottom: '7px' }}>
              金額、門牌、序號或當下浮現之直覺數字皆可
            </div>
            <input
              type="text"
              inputMode="numeric"
              className="zm-input zm-input-digits"
              value={digitsInput}
              onChange={(e) => setDigitsInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 24))}
              placeholder="例如：368 或 5289"
            />
            <div style={{ fontSize: '0.72rem', color: '#6E6258', margin: '7px 0 11px 0', textAlign: 'center', textWrap: 'balance', lineHeight: 1.55 }}>
              {ZIMO_CATEGORIES.find((c) => c.key === category)?.desc}｜起數時自動對應天文節令與農曆時柱
            </div>

            <button type="submit" className="zm-btn-primary">
              依河洛數理起局推演
            </button>
          </form>

          {localBaziInfo && (
            <div style={{ marginTop: '10px', padding: '7px 10px', borderRadius: '7px', background: '#F7F1E6', fontSize: '0.73rem', color: '#4A3528', textAlign: 'center', lineHeight: 1.55 }}>
              已偵測本機八字檔案（{localBaziInfo.name}・日主{localBaziInfo.dayMaster}{localBaziInfo.dayMasterEl}）；解鎖後僅於本機私密連動，不會寫入分享連結。
            </div>
          )}
        </div>

        {/* 推演結果區（免費公開層：河洛圖盤＋六爻＋公開算式＋專屬分享） */}
        {result && (
          <div id="zimo-result-top" style={{ scrollMarginTop: '72px' }}>
            {/* 摘要與數字結構 */}
            <div className="zm-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', background: '#F7F1E6', borderRadius: '8px', padding: '8px 11px', marginBottom: '10px', fontSize: '0.76rem', color: '#241810' }}>
                <span><strong>起數：</strong>{result.digits.cleanDigits}（{result.narrative.catLabel}）</span>
                <span style={{ color: '#855E1E', fontWeight: 700 }}>{result.time.solarText}</span>
              </div>
              <div style={{ fontSize: '0.74rem', color: '#4A443F', textAlign: 'center', marginBottom: '10px', lineHeight: 1.65 }}>
                農曆 {result.time.lunarText}｜{result.time.yearPillar}年・{result.time.monthPillar}月・{result.time.dayPillar}日
              </div>

              {/* 四格數字結構分析 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', marginBottom: '12px' }}>
                <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '7px 3px', textAlign: 'center', border: '1px solid rgba(140,106,62,0.25)' }}>
                  <div style={{ fontSize: '0.65rem', color: '#6E6258' }}>位數／總和</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810' }}>{result.digits.len} / {result.digits.sum}</div>
                </div>
                <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '7px 3px', textAlign: 'center', border: '1px solid rgba(140,106,62,0.25)' }}>
                  <div style={{ fontSize: '0.65rem', color: '#6E6258' }}>數位歸一</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#9A3426' }}>{result.digits.digitalRoot}</div>
                </div>
                <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '7px 3px', textAlign: 'center', border: '1px solid rgba(140,106,62,0.25)' }}>
                  <div style={{ fontSize: '0.65rem', color: '#6E6258' }}>奇陽：偶陰</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810' }}>{result.digits.oddCount} : {result.digits.evenCount}</div>
                </div>
                <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '7px 3px', textAlign: 'center', border: '1px solid rgba(140,106,62,0.25)' }}>
                  <div style={{ fontSize: '0.65rem', color: '#6E6258' }}>生數：成數</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#855E1E' }}>{result.digits.shengCount} : {result.digits.chengCount}</div>
                </div>
              </div>

              {/* 方向定調與本/互/變六爻 */}
              <div style={{ background: 'linear-gradient(180deg, #523A2B 0%, #38261B 100%)', color: '#FCF7EE', borderRadius: '9px', padding: '11px 12px', textAlign: 'center', marginBottom: '10px', border: '1px solid #B68A3E' }}>
                <div style={{ fontSize: '0.7rem', color: '#E5C686', letterSpacing: '1.2px' }}>紫墨方向定調</div>
                <div style={{ fontSize: '1.14rem', fontWeight: 800, color: '#FCE6A6', letterSpacing: '1.2px', marginTop: '3px' }}>
                  {result.narrative.directionTag || result.narrative.posture}
                </div>
                <div style={{ fontSize: '0.73rem', color: '#F2DFB8', marginTop: '3px' }}>
                  節奏總評：{result.narrative.posture}
                </div>
              </div>

              <div className="zm-hex-trio">
                <div className="zm-hex-card" style={{ borderColor: '#9A3426', borderWidth: '1.5px' }}>
                  <div style={{ fontSize: '0.66rem', color: '#9A3426', fontWeight: 800, marginBottom: '4px' }}>本卦（現況）</div>
                  <HexagramSvg hexInfo={result.ben} movingYao={result.movingYao} tiIsUpper={result.tiIsUpper} width={92} compact />
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810', marginTop: '4px' }}>{result.ben.name}</div>
                  <div style={{ fontSize: '0.66rem', color: '#855E1E', fontWeight: 700 }}>{result.ben.motto}</div>
                </div>
                <div className="zm-hex-card">
                  <div style={{ fontSize: '0.66rem', color: '#6E6258', fontWeight: 800, marginBottom: '4px' }}>互卦（暗流）</div>
                  <HexagramSvg hexInfo={result.hu} width={92} compact />
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810', marginTop: '4px' }}>{result.hu.name}</div>
                  <div style={{ fontSize: '0.66rem', color: '#855E1E', fontWeight: 700 }}>{result.hu.motto}</div>
                </div>
                <div className="zm-hex-card">
                  <div style={{ fontSize: '0.66rem', color: '#6E6258', fontWeight: 800, marginBottom: '4px' }}>變卦（趨勢）</div>
                  <HexagramSvg hexInfo={result.bian} width={92} compact />
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810', marginTop: '4px' }}>{result.bian.name}</div>
                  <div style={{ fontSize: '0.66rem', color: '#855E1E', fontWeight: 700 }}>{result.bian.motto}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.73rem', color: '#4A3528', marginBottom: '8px' }}>
                <span>動爻：<strong>第 {result.movingYao} 爻（{result.yaoInfo.name}）</strong></span>
                <span>｜</span>
                <span>型態：<strong>{result.digits.patternTag}</strong></span>
                <span>｜</span>
                <span>本卦體用：<strong style={{ color: '#9A3426' }}>{result.relBen.label}</strong></span>
              </div>

              {/* 可覆核之起卦四則算式 */}
              <button
                type="button"
                onClick={() => setShowAudit((v) => !v)}
                style={{ width: '100%', padding: '8px 11px', background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '7px', fontSize: '0.76rem', fontWeight: 700, color: '#4A3528', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}
              >
                <span>展開起卦四則算式（可供自行覆核）</span>
                <span style={{ flexShrink: 0 }}>{showAudit ? '收合' : '展開'}</span>
              </button>
              {showAudit && (
                <div style={{ marginTop: '7px', background: '#FFFDF9', border: '1px dashed rgba(140,106,62,0.45)', borderRadius: '7px', padding: '9px 10px', fontSize: '0.72rem', color: '#2B1F17', lineHeight: 1.75 }}>
                  {result.formulaAudit.map((line, i) => <div key={i}>・{line}</div>)}
                  <div style={{ marginTop: '5px', color: '#6E6258' }}>
                    註：先天八卦起卦數（乾1兌2離3震4巽5坎6艮7坤8）與後天洛書方位數（坎1坤2震3巽4中5乾6兌7艮8離9）嚴格分離，絕不混用。
                  </div>
                </div>
              )}

              {/* 專屬分享連結與圖卡下載 */}
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.32)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#4A3528', marginBottom: '6px' }}>
                  本局專屬分享連結（僅含數字與卦象，保護個人隱私）：
                </div>
                <div style={{ fontSize: '0.69rem', background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '6px', padding: '6px 8px', wordBreak: 'break-all', color: '#4A443F', marginBottom: '8px' }}>
                  {shareUrl}
                </div>
                <div className="zm-share-grid">
                  <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }} onClick={handleCopyShareLink}>
                    複製專屬連結
                  </button>
                  <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }} onClick={handleNativeShare}>
                    分享給親友
                  </button>
                </div>
                <button
                  type="button"
                  className="zm-btn-soft"
                  style={{ width: '100%', marginTop: '7px', padding: '9px 8px', background: '#FFF8EA', borderColor: '#B68A3E', color: '#241810' }}
                  disabled={cardBusy}
                  onClick={handleDownloadCard}
                >
                  {cardBusy ? '正在繪製宣紙圖卡...' : '下載 9:16 宣紙卦象分享圖卡'}
                </button>
              </div>
            </div>

            {/* 互動河圖（體）× 洛書九宮（用）面板 */}
            <div className="zm-panel">
              <div className="zm-seg-tabs">
                <button type="button" className={`zm-seg-btn${chartTab === 'hetu' ? ' active' : ''}`} onClick={() => setChartTab('hetu')}>
                  河圖為體（相生・55點）
                </button>
                <button type="button" className={`zm-seg-btn${chartTab === 'luoshu' ? ' active' : ''}`} onClick={() => setChartTab('luoshu')}>
                  洛書為用（九宮・和15）
                </button>
              </div>
              {chartTab === 'hetu' ? (
                <HetuSvg hetuCounts={result.digits.hetuCounts} />
              ) : (
                <LuoshuMatrix
                  luoshuCounts={result.digits.luoshuCounts}
                  benUpperNum={result.ben.upperNum}
                  benLowerNum={result.ben.lowerNum}
                />
              )}
            </div>

            {/* ====================== 付費解鎖門檻 或 完整深度報告 ====================== */}
            {!isCaseUnlocked ? (
              <div className="zm-panel">
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <span style={{ display: 'inline-block', padding: '2px 11px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.71rem', fontWeight: 700, marginBottom: '6px' }}>
                    解鎖本局深度數理報告
                  </span>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.02rem', fontWeight: 800, color: '#241810' }}>
                    取得【{result.ben.name} 轉 {result.bian.name}】完整演數解析
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.76rem', color: '#4A443F', lineHeight: 1.65 }}>
                    分享給親友僅顯示上方圖盤與總覽；深度詳批需透過專屬憑證解鎖，刷卡完成立即開啟。
                  </p>
                </div>

                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.77rem', lineHeight: 1.75, color: '#1A1816', marginBottom: '10px' }}>
                  <div style={{ fontWeight: 800, color: '#855E1E', marginBottom: '3px' }}>解鎖後完整呈現五大核心模組：</div>
                  <div>① <strong>體用生剋與月令旺衰總盤</strong>（精算當令旺相休囚死與通關五行）</div>
                  <div>② <strong>方向定調與本・互・變三段詳批</strong>（針對「{result.narrative.catLabel}」明確指引進退）</div>
                  <div>③ <strong>數列結構深度剖析</strong>（河圖生數成數、重複焦點與洛書九宮缺位提醒）</div>
                  <div>④ <strong>錯卦（鏡像）與綜卦（換位）</strong>六爻圖與逆向視角</div>
                  <div>⑤ <strong>落地行動方針與五行正色平衡</strong>（含本機八字私密連動與一鍵複製底稿）</div>
                </div>

                <div style={{ fontSize: '0.79rem', fontWeight: 800, color: '#241810', marginBottom: '4px' }}>
                  步驟 1：選擇授權規格（單次結帳、到期不自動續扣）
                </div>
                <div className="zm-plan-grid">
                  {ZIMO_PLANS.map((plan) => (
                    <button
                      key={plan.key}
                      type="button"
                      className={`zm-plan-card${selectedPlan === plan.key ? ' active' : ''}`}
                      onClick={() => setSelectedPlan(plan.key)}
                    >
                      <span className="zm-badge">{plan.badge}</span>
                      <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810', marginTop: '2px' }}>{plan.title}</span>
                      <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#9A3426' }}>NT$ {plan.price.toLocaleString()}</span>
                      <span style={{ fontSize: '0.68rem', color: '#6E6258' }}>{plan.duration}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleCheckout} style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.34)' }}>
                  <div style={{ fontSize: '0.79rem', fontWeight: 800, color: '#241810', marginBottom: '8px' }}>
                    步驟 2：填寫憑證信箱與發票地址（綠界刷卡完自動解鎖）
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="zm-input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="姓名" />
                    <input type="text" className="zm-input" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="聯絡手機" />
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <input type="email" className="zm-input" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="Email（寄送加密憑證，換手機也能恢復）" />
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <input type="text" className="zm-input" value={buyerAddress} onChange={(e) => setBuyerAddress(e.target.value)} placeholder="紙本統一發票寄送地址" />
                  </div>

                  <div
                    role="checkbox"
                    aria-checked={agreed}
                    tabIndex={0}
                    onClick={() => setAgreed((v) => !v)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAgreed((v) => !v); } }}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', background: '#F7F1E6', border: agreed ? '1.5px solid #4A3528' : '1px solid rgba(140,106,62,0.42)', borderRadius: '8px', padding: '9px 10px', marginBottom: '11px', cursor: 'pointer', userSelect: 'none' }}
                  >
                    <span style={{ width: '18px', height: '18px', marginTop: '2px', flexShrink: 0, borderRadius: '4px', border: '1.5px solid #4A3528', background: agreed ? '#4A3528' : '#FFFDF9', color: '#FCF7EE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 800 }}>
                      {agreed ? '✓' : ''}
                    </span>
                    <span style={{ fontSize: '0.74rem', color: '#1A1816', lineHeight: 1.6 }}>
                      我同意本報告屬《消費者保護法》「非以有形媒介提供之數位內容／一經提供即為完成之線上服務」<strong style={{ color: '#9A3426' }}>例外商品，解鎖後不適用 7 天鑑賞期</strong>。
                    </span>
                  </div>

                  <button type="submit" className="zm-btn-primary" disabled={isPaying}>
                    {isPaying
                      ? '正在跳轉綠界安全刷卡...'
                      : `立即綠界刷卡解鎖｜NT$ ${(ZIMO_PLANS.find((p) => p.key === selectedPlan)?.price || 99).toLocaleString()}`}
                  </button>
                </form>

                <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.3)', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setShowRestoreBox((v) => !v)}
                    style={{ background: 'none', border: 'none', color: '#855E1E', fontSize: '0.77rem', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {showRestoreBox ? '收合憑證輸入欄' : '已有 PXZM 授權憑證／老師管理碼？點此恢復'}
                  </button>
                  {showRestoreBox && (
                    <form onSubmit={handleRestoreSubmit} style={{ marginTop: '8px', display: 'flex', gap: '7px' }}>
                      <input
                        type="text"
                        className="zm-input"
                        style={{ minHeight: '42px', fontSize: '0.84rem' }}
                        value={restoreInput}
                        onChange={(e) => setRestoreInput(e.target.value)}
                        placeholder="貼上信箱中的 PXZM-... 憑證或老師管理碼"
                      />
                      <button type="submit" className="zm-btn-soft" disabled={isVerifying} style={{ flexShrink: 0, padding: '0 14px' }}>
                        {isVerifying ? '驗證中' : '開通'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              /* ====================== 已解鎖：完整專業深度報告 ====================== */
              <div>
                <div className="zm-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>體用生剋 × 月令旺衰總盤</h3>
                    <button type="button" className="zm-btn-soft" onClick={handleCopyFullReport}>複製完整報告底稿</button>
                  </div>

                  <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '10px 11px', fontSize: '0.8rem', color: '#1A1816', lineHeight: 1.72, marginBottom: '10px' }}>
                    <div><strong>體卦座標：</strong>{result.narrative.tiRoleText}</div>
                    <div><strong>用卦座標：</strong>{result.narrative.yongRoleText}</div>
                    <div><strong>動爻落點：</strong>{result.yaoInfo.name}（{result.yaoInfo.role}｜{result.yaoInfo.maxim}）</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px', marginBottom: '10px' }}>
                    {[
                      { title: '本卦體用', rel: result.relBen },
                      { title: '互卦關係', rel: result.relHu },
                      { title: '變卦體用', rel: result.relBian },
                    ].map((x) => {
                      const st = relToneColor(x.rel.tone);
                      return (
                        <div key={x.title} style={{ background: st.bg, border: `1px solid ${st.border}`, borderRadius: '8px', padding: '8px 5px', textAlign: 'center' }}>
                          <div style={{ fontSize: '0.67rem', color: '#6E6258', fontWeight: 700 }}>{x.title}</div>
                          <div style={{ fontSize: '0.96rem', fontWeight: 900, color: st.text, margin: '2px 0' }}>{x.rel.label}</div>
                          <div style={{ fontSize: '0.65rem', color: st.text, fontWeight: 700 }}>{x.rel.badge}</div>
                        </div>
                      );
                    })}
                  </div>

                  {result.narrative.baziNote && (
                    <div style={{ background: '#FFFDF7', border: '1px dashed #B68A3E', borderRadius: '8px', padding: '9px 11px', fontSize: '0.78rem', color: '#2B1F17', lineHeight: 1.65 }}>
                      <strong style={{ color: '#855E1E' }}>私密本命連動：</strong>{result.narrative.baziNote}
                    </div>
                  )}
                </div>

                {/* 深度演數詳解（本卦、互卦、變卦、數列結構、錯綜反觀） */}
                <div className="zm-panel">
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>
                    深度演數詳解（聚焦：{result.narrative.catLabel}）
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {result.narrative.stages.map((s) => (
                      <div key={s.stage} style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '8px', padding: '11px 12px' }}>
                        <div style={{ fontSize: '0.74rem', color: '#9A3426', fontWeight: 800 }}>{s.stage}</div>
                        <div style={{ fontSize: '0.92rem', color: '#241810', fontWeight: 800, margin: '2px 0 5px 0' }}>{s.title}</div>
                        <div style={{ fontSize: '0.82rem', color: '#2E2824', lineHeight: 1.82 }}>{s.body}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 錯卦 × 綜卦（高階雙向視角圖盤） */}
                <div className="zm-panel">
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>高階逆向視野：錯卦與綜卦</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                    <div style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '8px', padding: '10px 8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>錯卦（六爻全反・鏡像）</div>
                      <HexagramSvg hexInfo={result.cuo} width={88} compact />
                      <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810', marginTop: '4px' }}>{result.cuo.name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#4A443F', lineHeight: 1.55, marginTop: '4px', textAlign: 'left' }}>
                        提醒從對立角度檢視：{result.cuo.keyAction}
                      </div>
                    </div>
                    <div style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '8px', padding: '10px 8px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>綜卦（上下顛倒・換位）</div>
                      <HexagramSvg hexInfo={result.zong} width={88} compact />
                      <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810', marginTop: '4px' }}>{result.zong.name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#4A443F', lineHeight: 1.55, marginTop: '4px', textAlign: 'left' }}>
                        站在對方或局外立場：{result.zong.keyAction}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 行動方針與五行通關平衡建議 */}
                <div className="zm-panel">
                  <h3 style={{ margin: '0 0 9px 0', fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>行動方針與五行通關檢核</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {result.narrative.actionPlan.map((txt, idx) => (
                      <div key={idx} style={{ background: '#F7F1E6', borderRadius: '8px', padding: '9px 11px', fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.78 }}>
                        {txt}
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', padding: '9px', background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', fontSize: '0.79rem' }}>
                    <span>建議調和參考色：</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '14px', background: ELEMENT_BG[result.bridgeEl], border: `1px solid ${ELEMENT_COLOR[result.bridgeEl]}`, fontWeight: 800, color: ELEMENT_COLOR[result.bridgeEl] }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: FIVE_COLOR_INFO[result.bridgeEl].hex }} />
                      {FIVE_COLOR_INFO[result.bridgeEl].name}
                    </span>
                  </div>
                </div>

                {/* 自然導流至老師人工親算服務 */}
                <div className="zm-panel" style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F5EADA 100%)', border: '1.5px solid #B68A3E' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810', marginBottom: '5px' }}>
                    需要紫墨老師一對一人工深度推演？
                  </div>
                  <p style={{ fontSize: '0.77rem', color: '#4A443F', lineHeight: 1.72, margin: '0 0 10px 0' }}>
                    若您正面臨複雜人事抉擇、手機／車牌／門牌科學數字配置，或希望進一步確認終身喜用吉色與空間調頻，歡迎預約紫墨老師人工親算。
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px' }}>
                    <a href="/?go=metaphysics-services" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }}>數字占卜・八字批算</a>
                    <a href="/?go=services" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }}>科學數字磁場配置</a>
                  </div>
                  <a href="/?go=art" className="zm-btn-soft" style={{ width: '100%', marginTop: '7px', padding: '8px 6px' }}>
                    瀏覽對應五行正色原創畫作
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 學術對照：連結官網已核定正確版四幅五行五方圖表 */}
        <div className="zm-panel" style={{ marginBottom: '12px' }}>
          <button
            type="button"
            onClick={() => setShowRefCharts((v) => !v)}
            style={{ width: '100%', background: 'none', border: 'none', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '0.83rem', fontWeight: 800, color: '#4A3528', cursor: 'pointer', textAlign: 'left' }}
          >
            <span>正本清源｜官方核定五行五方圖表（4幅）</span>
            <span style={{ flexShrink: 0, color: '#855E1E' }}>{showRefCharts ? '收合' : '展開'}</span>
          </button>
          {showRefCharts && (
            <div className="zm-ref-grid">
              {REF_CHARTS.map((ch) => (
                <div key={ch.title} style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '7px', textAlign: 'center' }}>
                  <img
                    src={ch.img}
                    alt={ch.title}
                    onClick={() => setLightboxImg(ch.img)}
                    onContextMenu={(e) => e.preventDefault()}
                    style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'contain', borderRadius: '5px', background: '#EFE7D9', cursor: 'pointer', display: 'block', marginBottom: '4px' }}
                  />
                  <div style={{ fontSize: '0.73rem', fontWeight: 700, color: '#241810' }}>{ch.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer style={{ textAlign: 'center', fontSize: '0.74rem', color: '#6E6258', lineHeight: 1.75, paddingTop: '8px' }}>
          <div>※ 本系統所載內容屬古典數理邏輯推演與人文哲學探討，供理性思辨參考，不構成投資、醫療或法律保證。</div>
          <div style={{ marginTop: '4px', fontWeight: 700, color: '#4A3528' }}>品心美學工作室（統編：00704948）｜www.pengpinxin.com</div>
        </footer>
      </div>

      {lightboxImg && (
        <div className="zm-lightbox" onClick={() => setLightboxImg(null)}>
          <div style={{ maxWidth: '94%', maxHeight: '90%', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="zm-btn-soft" style={{ marginBottom: '10px' }} onClick={() => setLightboxImg(null)}>✕ 關閉預覽</button>
            <img src={lightboxImg} alt="參考圖表放大" style={{ width: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: '8px', border: '2px solid #C29543' }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ZimoPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F5EFE6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3528', fontWeight: 700 }}>正在載入紫墨河洛演數系統...</div>}>
      <ZimoHeluoContent />
    </Suspense>
  );
}
