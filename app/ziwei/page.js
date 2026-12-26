'use client';
import { Suspense, useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  SHICHEN_OPTIONS,
  LUNAR_DAYS_CN,
  buildLunarYearData,
  solarToLunarExact,
  lunarToSolarExact,
} from '../components/baziProEngine';
import {
  ZIWEI_PLANS,
  calculateZiweiChart,
} from '../components/ziweiEngine';
import {
  buildZiweiFullReport,
  formatZiweiTextReport,
} from '../components/ziweiCopyEngine';
import {
  ZiweiSquareChart,
  downloadZiweiShareCard,
} from '../components/ZiweiChartCanvas';

const STORAGE_ZIWEI_LICENSE_KEY = 'px_ziwei_license_v1';
const STORAGE_ZIWEI_CASES_KEY = 'px_ziwei_cases_v1';
const STORAGE_PROFILES_KEY = 'px_bazi_profiles_v1';
const STORAGE_ACTIVE_ID_KEY = 'px_bazi_active_id_v1';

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

const HUA_BADGE_STYLE = {
  祿: { bg: '#EDF6EF', border: '#95C0A0', tagBg: '#24613B', text: '#1D4D2E' },
  權: { bg: '#FCEFED', border: '#DCA7A0', tagBg: '#9A3426', text: '#80251A' },
  科: { bg: '#EDF3F8', border: '#9EBBD4', tagBg: '#2B547E', text: '#1E3D5E' },
  忌: { bg: '#F6EEF5', border: '#C9A8C6', tagBg: '#5D3559', text: '#4B2847' },
};

function ZiweiContent() {
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);

  // 生辰表單與多組命盤管理（與免費八字共用本機檔案）
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState('');
  const [showForm, setShowForm] = useState(true);
  const [calMode, setCalMode] = useState('solar');
  const [pName, setPName] = useState('');
  const [bYear, setBYear] = useState(1990);
  const [bMonth, setBMonth] = useState(6);
  const [bDay, setBDay] = useState(15);
  const [lYear, setLYear] = useState(1990);
  const [lMonthKey, setLMonthKey] = useState('5-0');
  const [lDay, setLDay] = useState(23);
  const [bShichen, setBShichen] = useState(6);
  const [bGender, setBGender] = useState('female');

  // 當前已排盤參數與互動選擇狀態
  const [activeChartInput, setActiveChartInput] = useState(null);
  const [targetYear, setTargetYear] = useState(2026);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedDayunIdx, setSelectedDayunIdx] = useState(null);
  const [palaceFilter, setPalaceFilter] = useState('core'); // 'core' | 'all'
  const [isSharedView, setIsSharedView] = useState(false);

  // 授權與結帳狀態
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
  const [notice, setNotice] = useState('');
  const [cardBusy, setCardBusy] = useState(false);

  const syncLunarFromSolar = (sy, sm, sd) => {
    const lv = solarToLunarExact(sy, sm, sd);
    setLYear(lv.lunarYear);
    setLMonthKey(lv.monthKey);
    setLDay(lv.day);
  };

  const verifyLicenseKey = async (rawKey, isFromUrl = false) => {
    const clean = String(rawKey || '').trim();
    if (!clean) return false;
    setIsVerifying(true);
    try {
      const res = await fetch('/api/ziwei-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: clean }),
      });
      const data = await res.json();
      if (data.valid) {
        if (data.plan === 'single' && data.boundCaseId) {
          setUnlockedCases((prev) => {
            const exists = prev.some((x) => x.boundCaseId === data.boundCaseId);
            const next = exists
              ? prev
              : [{ key: clean, boundCaseId: data.boundCaseId, orderNo: data.orderNo }, ...prev].slice(0, 30);
            try { localStorage.setItem(STORAGE_ZIWEI_CASES_KEY, JSON.stringify(next)); } catch (e) {}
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
          try { localStorage.setItem(STORAGE_ZIWEI_LICENSE_KEY, JSON.stringify(saved)); } catch (e) {}
        }
        if (isFromUrl) {
          setNotice(`付款驗證成功，已自動開通「${data.planName}」，憑證亦已同步寄至您的信箱。`);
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
    const nowY = new Date().getFullYear();
    setTargetYear(nowY);

    let initY = 1990;
    let initM = 6;
    let initD = 15;
    let initSc = 6;
    let initGd = 'female';
    let loadedProfiles = [];
    let matchedProfile = null;

    // 1. 讀取本機生辰檔案
    try {
      const savedProfiles = JSON.parse(localStorage.getItem(STORAGE_PROFILES_KEY) || '[]');
      const savedActive = localStorage.getItem(STORAGE_ACTIVE_ID_KEY) || '';
      if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
        loadedProfiles = savedProfiles;
        setProfiles(savedProfiles);
        matchedProfile = savedProfiles.find((p) => p.id === savedActive) || savedProfiles[0];
        setActiveProfileId(matchedProfile.id);
        setPName(matchedProfile.name);
        initY = matchedProfile.year;
        initM = matchedProfile.month;
        initD = matchedProfile.day;
        initSc = matchedProfile.shichen;
        initGd = matchedProfile.gender;
      }
    } catch (e) {}

    // 2. 讀取已存紫微授權憑證
    try {
      const cachedCases = JSON.parse(localStorage.getItem(STORAGE_ZIWEI_CASES_KEY) || '[]');
      if (Array.isArray(cachedCases)) setUnlockedCases(cachedCases);
      const cachedGen = JSON.parse(localStorage.getItem(STORAGE_ZIWEI_LICENSE_KEY) || 'null');
      if (cachedGen?.key) {
        setGeneralLicense(cachedGen);
        verifyLicenseKey(cachedGen.key, false);
      }
    } catch (e) {}

    // 3. 解析網址參數（支援從首頁帶入、分享網址、綠界付款返回自動解鎖）
    const urlD = (searchParams.get('d') || '').replace(/[^0-9]/g, '');
    const urlS = searchParams.get('s');
    const urlG = searchParams.get('g');
    const fromHome = searchParams.get('from') === 'home';
    const unlockParam = searchParams.get('unlock');
    const payStatus = searchParams.get('pay');

    if (urlD.length === 8) {
      const py = Number(urlD.slice(0, 4));
      const pm = Number(urlD.slice(4, 6));
      const pd = Number(urlD.slice(6, 8));
      const ps = Math.min(11, Math.max(0, Number(urlS ?? 6) || 0));
      const pg = urlG === 'm' || urlG === 'male' ? 'male' : 'female';
      if (py >= 1910 && py <= 2030 && pm >= 1 && pm <= 12 && pd >= 1 && pd <= 31) {
        initY = py;
        initM = pm;
        initD = pd;
        initSc = ps;
        initGd = pg;
        setActiveChartInput({ name: '命盤檢視', year: py, month: pm, day: pd, shichen: ps, gender: pg });
        setShowForm(false);
        if (!unlockParam && !fromHome) {
          setIsSharedView(true);
        } else {
          setIsSharedView(false);
          if (fromHome && !unlockParam && typeof window !== 'undefined') {
            const clean = new URLSearchParams({ d: urlD, s: String(ps), g: pg === 'male' ? 'm' : 'f' });
            window.history.replaceState({}, '', `/ziwei?${clean.toString()}`);
          }
        }
      }
    } else if (matchedProfile) {
      setActiveChartInput({
        name: matchedProfile.name,
        year: matchedProfile.year,
        month: matchedProfile.month,
        day: matchedProfile.day,
        shichen: matchedProfile.shichen,
        gender: matchedProfile.gender,
      });
      setShowForm(false);
    }

    setBYear(initY);
    setBMonth(initM);
    setBDay(initD);
    setBShichen(initSc);
    setBGender(initGd);
    syncLunarFromSolar(initY, initM, initD);

    if (payStatus === 'fail') {
      setNotice('綠界付款未完成或已取消，若已扣款請至官網聯繫頁面或來信洽詢查詢。');
    }

    if (unlockParam) {
      verifyLicenseKey(unlockParam, true).then(() => {
        if (typeof window !== 'undefined') {
          const clean = new URLSearchParams();
          if (urlD.length === 8) {
            clean.set('d', urlD);
            clean.set('s', String(initSc));
            clean.set('g', initGd === 'male' ? 'm' : 'f');
          }
          const qs = clean.toString();
          window.history.replaceState({}, '', `/ziwei${qs ? `?${qs}` : ''}`);
        }
      });
    }

    setMounted(true);
  }, [searchParams]);

  const lunarYearData = useMemo(() => buildLunarYearData(lYear), [lYear]);
  const activeLunarMonthObj = useMemo(
    () => lunarYearData.months.find((m) => m.key === lMonthKey) || lunarYearData.months[0] || { key: '1-0', label: '正月', days: 30 },
    [lunarYearData, lMonthKey]
  );
  const daysInBirthMonth = new Date(bYear, bMonth, 0).getDate();
  const safeSolarDay = Math.min(bDay, daysInBirthMonth);
  const liveLunarPreview = useMemo(
    () => solarToLunarExact(bYear, bMonth, safeSolarDay),
    [bYear, bMonth, safeSolarDay]
  );

  // 計算完整紫微命盤與深度詳批報告
  const chart = useMemo(() => {
    if (!activeChartInput) return null;
    return calculateZiweiChart({
      year: activeChartInput.year,
      month: activeChartInput.month,
      day: activeChartInput.day,
      shichen: activeChartInput.shichen,
      gender: activeChartInput.gender,
      targetYear,
    });
  }, [activeChartInput, targetYear]);

  useEffect(() => {
    if (chart) {
      setSelectedBranch(chart.mingBranch);
      setSelectedDayunIdx(chart.currentDayunIdx);
    }
  }, [chart?.caseId]);

  const report = useMemo(() => {
    if (!chart) return null;
    return buildZiweiFullReport(chart, selectedDayunIdx);
  }, [chart, selectedDayunIdx]);

  const hasValidGeneral = useMemo(() => {
    if (!generalLicense) return false;
    if (generalLicense.isMaster || generalLicense.isLifetime) return true;
    return generalLicense.expiresAt > 0 && Date.now() <= generalLicense.expiresAt;
  }, [generalLicense]);

  const isCaseUnlocked = useMemo(() => {
    if (!chart) return false;
    if (hasValidGeneral) return true;
    return unlockedCases.some((c) => c.boundCaseId === chart.caseId);
  }, [chart, hasValidGeneral, unlockedCases]);

  const shareUrl = useMemo(() => {
    if (!chart) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.pengpinxin.com';
    const gCode = chart.input.gender === 'male' ? 'm' : 'f';
    return `${origin}/ziwei?d=${encodeURIComponent(chart.compactDate)}&s=${encodeURIComponent(chart.input.shichen)}&g=${gCode}`;
  }, [chart]);

  const handleSolarChange = (nextY, nextM, nextD) => {
    const maxD = new Date(nextY, nextM, 0).getDate();
    const clampedD = Math.min(Math.max(1, nextD), maxD);
    setBYear(nextY);
    setBMonth(nextM);
    setBDay(clampedD);
    syncLunarFromSolar(nextY, nextM, clampedD);
  };

  const handleLunarChange = (nextLY, nextMKey, nextLD) => {
    const yData = buildLunarYearData(nextLY);
    const mNumFallback = `${String(nextMKey).split('-')[0]}-0`;
    const mObj =
      yData.months.find((m) => m.key === nextMKey) ||
      yData.months.find((m) => m.key === mNumFallback) ||
      yData.months[0];
    const resolvedKey = mObj ? mObj.key : '1-0';
    const maxLD = mObj ? mObj.days : 29;
    const clampedLD = Math.min(Math.max(1, nextLD), maxLD);

    setLYear(nextLY);
    setLMonthKey(resolvedKey);
    setLDay(clampedLD);

    const sv = lunarToSolarExact(nextLY, resolvedKey, clampedLD);
    setBYear(sv.year);
    setBMonth(sv.month);
    setBDay(sv.day);
  };

  const handleSwitchCalMode = (mode) => {
    if (mode === calMode) return;
    if (mode === 'lunar') {
      syncLunarFromSolar(bYear, bMonth, safeSolarDay);
    } else {
      const sv = lunarToSolarExact(lYear, activeLunarMonthObj.key, Math.min(lDay, activeLunarMonthObj.days));
      setBYear(sv.year);
      setBMonth(sv.month);
      setBDay(sv.day);
    }
    setCalMode(mode);
  };

  const persistProfiles = (nextList, nextActiveId) => {
    setProfiles(nextList);
    setActiveProfileId(nextActiveId);
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(nextList));
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, nextActiveId);
    } catch (e) {}
  };

  const handleRunZiwei = (e) => {
    e.preventDefault();
    let finalY = Number(bYear);
    let finalM = Number(bMonth);
    let finalD = safeSolarDay;

    if (calMode === 'lunar') {
      const sv = lunarToSolarExact(lYear, activeLunarMonthObj.key, Math.min(lDay, activeLunarMonthObj.days));
      finalY = sv.year;
      finalM = sv.month;
      finalD = sv.day;
      setBYear(finalY);
      setBMonth(finalM);
      setBDay(finalD);
    }

    const cleanName = pName.trim() || `命盤${profiles.length + 1}`;
    const newProfile = {
      id: `pf-${Date.now()}`,
      name: cleanName,
      year: finalY,
      month: finalM,
      day: finalD,
      shichen: Number(bShichen),
      gender: bGender,
    };

    const duplicate = profiles.find(
      (p) => p.year === newProfile.year && p.month === newProfile.month && p.day === newProfile.day && p.shichen === newProfile.shichen && p.gender === newProfile.gender
    );
    if (duplicate) {
      const updated = profiles.map((p) => (p.id === duplicate.id ? { ...p, name: cleanName } : p));
      persistProfiles(updated, duplicate.id);
    } else {
      const nextList = [newProfile, ...profiles].slice(0, 12);
      persistProfiles(nextList, newProfile.id);
    }

    setActiveChartInput(newProfile);
    setShowForm(false);
    setIsSharedView(false);

    if (typeof window !== 'undefined') {
      const compactD = `${finalY}${String(finalM).padStart(2, '0')}${String(finalD).padStart(2, '0')}`;
      const gCode = bGender === 'male' ? 'm' : 'f';
      window.history.replaceState({}, '', `/ziwei?d=${compactD}&s=${Number(bShichen)}&g=${gCode}`);
      setTimeout(() => {
        document.getElementById('ziwei-chart-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const handleSwitchProfile = (pf) => {
    setActiveProfileId(pf.id);
    setPName(pf.name);
    setBYear(pf.year);
    setBMonth(pf.month);
    setBDay(pf.day);
    syncLunarFromSolar(pf.year, pf.month, pf.day);
    setBShichen(pf.shichen);
    setBGender(pf.gender);
    setActiveChartInput(pf);
    setShowForm(false);
    setIsSharedView(false);
    try { localStorage.setItem(STORAGE_ACTIVE_ID_KEY, pf.id); } catch (e) {}
    if (typeof window !== 'undefined') {
      const compactD = `${pf.year}${String(pf.month).padStart(2, '0')}${String(pf.day).padStart(2, '0')}`;
      const gCode = pf.gender === 'male' ? 'm' : 'f';
      window.history.replaceState({}, '', `/ziwei?d=${compactD}&s=${pf.shichen}&g=${gCode}`);
    }
  };

  const handleDeleteProfile = (id) => {
    const nextList = profiles.filter((p) => p.id !== id);
    const nextId = nextList[0]?.id || '';
    persistProfiles(nextList, nextId);
    if (nextList.length === 0) {
      setShowForm(true);
    } else {
      handleSwitchProfile(nextList[0]);
    }
  };

  const handleCopyShareLink = async () => {
    if (!chart || !shareUrl) return;
    const text = `我在品心美學排出正統正規紫微斗數命盤【${chart.bureau.name}・${chart.patterns[0]?.name || '中正穩健格'}】，歡迎點開查看十二宮三方四正：\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製紫微斗數專屬分享連結，可直接貼給親友。');
    } catch (e) {
      alert('請手動複製以下連結：\n' + shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (!chart || !shareUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `品心美學・正統正規紫微斗數命盤`,
          text: `${chart.bureau.name}｜${chart.patterns[0]?.name || '中正穩健格'}｜${report?.directionTag || ''}`,
          url: shareUrl,
        });
        return;
      } catch (e) {}
    }
    handleCopyShareLink();
  };

  const handleDownloadCard = async () => {
    if (!chart || !report) return;
    setCardBusy(true);
    try {
      await downloadZiweiShareCard(chart, report);
    } catch (e) {
      alert('圖卡產生失敗，請稍後再試');
    } finally {
      setCardBusy(false);
    }
  };

  const handleCopyFullReport = async () => {
    if (!chart || !report) return;
    const text = formatZiweiTextReport(chart, report);
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製完整《正統正規紫微斗數》全盤詳批底稿，可直接貼至備忘錄保存。');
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
      setNotice('紫微授權憑證驗證成功，已為您恢復對應權限。');
    } else {
      alert('憑證無效、格式不符或已到期，請確認輸入的是完整的 PXZW-... 憑證或老師管理碼。');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!chart) {
      alert('請先排出命盤後再選擇方案開通');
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

    const planObj = ZIWEI_PLANS.find((p) => p.key === selectedPlan) || ZIWEI_PLANS[0];
    setIsPaying(true);
    try {
      const res = await fetch('/api/ecpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ziweiPlan: planObj.key,
          ziweiCase: {
            compactDate: chart.compactDate,
            shichen: chart.input.shichen,
            gender: chart.input.gender,
          },
          itemName: `品心正統正規紫微斗數（${planObj.title}）`,
          totalAmount: planObj.price,
          customerName: buyerName.trim(),
          customerPhone: buyerPhone.trim(),
          customerEmail: buyerEmail.trim(),
          shippingAddress: buyerAddress.trim(),
          remark: `正統紫微斗數｜${planObj.title}｜盤號:${chart.caseId}`,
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
          ? '正統正規紫微斗數・終身永久授權'
          : `${generalLicense.planName}（效期至 ${new Date(generalLicense.expiresAt + 8 * 3600000).toISOString().slice(0, 10)}）`)
    : isCaseUnlocked
      ? '本命盤全詳批已永久解鎖保存'
      : '';

  const focusPalace = chart
    ? (chart.palaces[typeof selectedBranch === 'number' ? selectedBranch : chart.mingBranch] || chart.mingPalace)
    : null;
  const focusPalaceReport = report && focusPalace
    ? report.palaceReports.find((p) => p.branchIdx === focusPalace.branchIdx)
    : null;

  const activeDayunObj = chart
    ? (chart.dayunList[selectedDayunIdx !== null ? selectedDayunIdx : chart.currentDayunIdx] || chart.currentDayun)
    : null;

  const getScoreBarColor = (val) => {
    if (val >= 84) return 'linear-gradient(90deg, #2D6A44 0%, #3E8B5B 100%)';
    if (val >= 74) return 'linear-gradient(90deg, #9A7234 0%, #C29543 100%)';
    return 'linear-gradient(90deg, #9A3426 0%, #C15948 100%)';
  };

  const coreFourPalaces = chart
    ? [
        { label: '本命格局', p: chart.palacesByOrder[0] },
        { label: '官祿事業', p: chart.palacesByOrder[8] },
        { label: '財帛資財', p: chart.palacesByOrder[4] },
        { label: '夫妻情緣', p: chart.palacesByOrder[2] },
      ]
    : [];

  const visiblePalaceReports = report
    ? (palaceFilter === 'core'
        ? report.palaceReports.filter((p) => ['命宮', '官祿', '財帛', '夫妻', '遷移', '福德'].includes(p.name))
        : report.palaceReports)
    : [];

  return (
    <div id="ziwei-page" style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816', paddingBottom: '56px' }}>
      <style jsx global>{`
        html, body {
          background: #F5EFE6 !important;
          color: #1A1816 !important;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans TC", "PingFang TC", sans-serif;
        }
        * { box-sizing: border-box; }
        #ziwei-page header {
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
        #ziwei-page .zw-wrap { max-width: 780px; margin: 0 auto; padding: 14px 12px; }
        #ziwei-page .zw-banner {
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1px solid rgba(140, 106, 62, 0.48);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.96), 0 7px 18px rgba(58,40,29,0.12);
          border-radius: 10px;
          padding: 18px 14px 15px 14px;
          text-align: center;
          margin-bottom: 12px;
        }
        #ziwei-page .zw-title {
          margin: 0;
          font-size: 1.45rem;
          font-weight: 800;
          letter-spacing: 3.5px;
          color: #241810;
          text-shadow: 0 1px 0 rgba(255,253,248,0.95), 1px 2px 0 rgba(196,168,122,0.48);
        }
        #ziwei-page .zw-sub { margin: 0; font-size: 0.88rem; font-weight: 700; letter-spacing: 2px; color: #855E1E; }
        #ziwei-page .zw-panel {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.34);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 16px 13px;
          margin-bottom: 14px;
        }
        #ziwei-page .zw-input,
        #ziwei-page .zw-select {
          width: 100%;
          min-height: 44px;
          padding: 10px 11px;
          background: #FFFDF9;
          border: 1.25px solid rgba(140, 106, 62, 0.48);
          border-radius: 8px;
          color: #1A1816;
          font-size: 0.9rem;
          font-weight: 600;
          outline: none;
        }
        #ziwei-page .zw-btn-primary {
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
        #ziwei-page .zw-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
        #ziwei-page .zw-btn-soft {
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
        #ziwei-page .zw-pf-bar { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 10px; }
        #ziwei-page .zw-pf-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 12px;
          border-radius: 16px;
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.4);
          color: #2B1F17;
          font-size: 0.78rem;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
        }
        #ziwei-page .zw-pf-pill.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border-color: #B68A3E;
        }
        #ziwei-page .zw-calmode-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 9px;
          padding: 8px 11px;
          margin-bottom: 10px;
        }
        #ziwei-page .zw-calmode-pills { display: inline-flex; background: #E8DEC9; border-radius: 18px; padding: 3px; gap: 3px; }
        #ziwei-page .zw-calmode-btn {
          padding: 6px 12px;
          border-radius: 15px;
          border: none;
          background: transparent;
          color: #4A3528;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        #ziwei-page .zw-calmode-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
        }
        #ziwei-page .zw-meter-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 10px 0; }
        #ziwei-page .zw-meter-item {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.28);
          border-radius: 8px;
          padding: 8px 9px;
          cursor: pointer;
        }
        #ziwei-page .zw-meter-track { width: 100%; height: 6px; border-radius: 4px; background: #E6DAC6; overflow: hidden; margin-top: 5px; }
        #ziwei-page .zw-plan-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 10px 0; }
        #ziwei-page .zw-plan-card {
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
        #ziwei-page .zw-plan-card.active { background: #FFF8EA; border: 2px solid #9A3426; box-shadow: 0 3px 10px rgba(154, 52, 38, 0.16); }
        #ziwei-page .zw-badge { font-size: 0.65rem; font-weight: 700; padding: 1px 7px; border-radius: 10px; background: #EFE4D1; color: #855E1E; }
        #ziwei-page .zw-plan-card.active .zw-badge { background: #9A3426; color: #FCF9F3; }
        #ziwei-page .zw-dy-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin: 10px 0; }
        @media (min-width: 560px) { #ziwei-page .zw-dy-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        #ziwei-page .zw-dy-btn {
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.32);
          border-radius: 8px;
          padding: 7px 3px;
          text-align: center;
          cursor: pointer;
        }
        #ziwei-page .zw-dy-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          border-color: #B68A3E;
          color: #FCF7EE;
        }
        #ziwei-page .zw-share-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 10px; }
      `}</style>

      {/* 頂部導覽列 */}
      <header>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', minWidth: 0 }}>
          <div style={{ width: '32px', height: '32px', flexShrink: 0, borderRadius: '50%', background: '#9A3426', border: '1.5px solid #C29543', color: '#FCF9F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.92rem' }}>品</div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#241810', letterSpacing: '1px' }}>品心美學</div>
            <div style={{ fontSize: '0.65rem', color: '#6E6258' }}>正統正規紫微斗數</div>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <a href="/calendar" className="zw-btn-soft" style={{ padding: '5px 10px', fontSize: '0.73rem' }}>免費萬年曆</a>
          <a href="/" className="zw-btn-soft" style={{ padding: '5px 10px', fontSize: '0.73rem' }}>返回首頁</a>
        </div>
      </header>

      <div className="zw-wrap">
        {/* 主標題匾額 */}
        <div className="zw-banner">
          <h1 className="zw-title">紫微斗數測算</h1>
          <GoldDivider id="div-ziwei-main" />
          <p className="zw-sub">正統正規 ・ 十二宮三方四正 ・ 指引方向</p>
        </div>

        <p style={{ fontSize: '0.83rem', color: '#4A443F', lineHeight: 1.82, textAlign: 'center', textWrap: 'balance', margin: '0 4px 12px 4px' }}>
          嚴格依循<strong style={{ color: '#241810' }}>《紫微斗數全書》正統正規安星法則</strong>，精算命身十二宮、五行局、十四主星廟旺、六吉六煞、生年四化與十年大限流年；以溫潤平實的筆觸為您看清格局底蘊與人生進退節奏。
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

        {isSharedView && chart && (
          <div style={{ background: '#FFF8EA', border: '1.2px dashed #B68A3E', borderRadius: '9px', padding: '9px 11px', marginBottom: '12px', fontSize: '0.77rem', color: '#4A3528', lineHeight: 1.65, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>您正在檢視分享的紫微命盤（{chart.yinYangGender}・{chart.bureau.name}）。可點擊十二宮互動查看，或輸入您的生辰排盤。</span>
            <button type="button" className="zw-btn-soft" onClick={() => setShowForm(true)}>排我的命盤</button>
          </div>
        )}

        {/* 生辰輸入與多組命盤管理面板 */}
        <div className="zw-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
            <h2 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>
              {activeChartInput ? `${activeChartInput.name || '當前命盤'}｜正統十二宮排盤` : '輸入生辰・排出正統紫微命盤'}
            </h2>
            {chart && (
              <button
                type="button"
                className="zw-btn-soft"
                style={{ padding: '4px 10px', fontSize: '0.73rem' }}
                onClick={() => { setShowForm((v) => !v); if (!showForm) setPName(''); }}
              >
                {showForm ? '收合表單' : '新增／編輯生辰'}
              </button>
            )}
          </div>

          {profiles.length > 0 && (
            <div className="zw-pf-bar">
              {profiles.map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  className={`zw-pf-pill${pf.id === activeProfileId && !isSharedView ? ' active' : ''}`}
                  onClick={() => handleSwitchProfile(pf)}
                >
                  <span>{pf.name}（{pf.gender === 'male' ? '男' : '女'}）</span>
                  {profiles.length > 1 && pf.id === activeProfileId && !isSharedView && (
                    <span
                      role="button"
                      aria-label="刪除"
                      onClick={(e) => { e.stopPropagation(); handleDeleteProfile(pf.id); }}
                      style={{ marginLeft: '3px', opacity: 0.85, fontSize: '0.72rem' }}
                    >
                      ✕
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {(showForm || !chart) && (
            <form onSubmit={handleRunZiwei}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '8px', marginBottom: '10px' }}>
                <input
                  type="text"
                  className="zw-input"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  placeholder="稱呼（選填，如：自己）"
                />
                <select className="zw-select" value={bGender} onChange={(e) => setBGender(e.target.value)}>
                  <option value="female">女命（坤造）</option>
                  <option value="male">男命（乾造）</option>
                </select>
              </div>

              <div className="zw-calmode-row">
                <span style={{ fontSize: '0.79rem', fontWeight: 700, color: '#4A3528' }}>輸入曆法（陰陽曆自動轉換）</span>
                <div className="zw-calmode-pills" role="group" aria-label="切換陽曆或陰曆">
                  <button
                    type="button"
                    className={`zw-calmode-btn${calMode === 'solar' ? ' active' : ''}`}
                    onClick={() => handleSwitchCalMode('solar')}
                  >
                    陽曆（國曆）
                  </button>
                  <button
                    type="button"
                    className={`zw-calmode-btn${calMode === 'lunar' ? ' active' : ''}`}
                    onClick={() => handleSwitchCalMode('lunar')}
                  >
                    陰曆（農曆）
                  </button>
                </div>
              </div>

              {calMode === 'solar' ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '10px' }}>
                  <select className="zw-select" value={bYear} onChange={(e) => handleSolarChange(Number(e.target.value), bMonth, safeSolarDay)}>
                    {Array.from({ length: 110 }, (_, i) => 2026 - i).map((y) => <option key={y} value={y}>{y} 年</option>)}
                  </select>
                  <select className="zw-select" value={bMonth} onChange={(e) => handleSolarChange(bYear, Number(e.target.value), safeSolarDay)}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m} 月</option>)}
                  </select>
                  <select className="zw-select" value={safeSolarDay} onChange={(e) => handleSolarChange(bYear, bMonth, Number(e.target.value))}>
                    {Array.from({ length: daysInBirthMonth }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d} 日</option>)}
                  </select>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '10px' }}>
                  <select className="zw-select" value={lYear} onChange={(e) => handleLunarChange(Number(e.target.value), activeLunarMonthObj.key, lDay)}>
                    {Array.from({ length: 110 }, (_, i) => 2026 - i).map((y) => <option key={y} value={y}>農曆 {y} 年</option>)}
                  </select>
                  <select className="zw-select" value={activeLunarMonthObj.key} onChange={(e) => handleLunarChange(lYear, e.target.value, lDay)}>
                    {lunarYearData.months.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
                  </select>
                  <select className="zw-select" value={Math.min(lDay, activeLunarMonthObj.days)} onChange={(e) => handleLunarChange(lYear, activeLunarMonthObj.key, Number(e.target.value))}>
                    {Array.from({ length: activeLunarMonthObj.days }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{LUNAR_DAYS_CN[d - 1]}</option>)}
                  </select>
                </div>
              )}

              {mounted && (
                <div style={{ background: '#FFFDF7', border: '1.2px dashed rgba(168, 124, 50, 0.65)', borderRadius: '8px', padding: '7px 10px', marginBottom: '10px', fontSize: '0.8rem', textAlign: 'center', color: '#241810' }}>
                  {calMode === 'solar' ? (
                    <>
                      <span style={{ color: '#855E1E', fontWeight: 700 }}>自動換算陰曆（農曆）：</span>
                      <strong>{liveLunarPreview.lunarYear} 年 {liveLunarPreview.monthLabel}{liveLunarPreview.dayLabel}</strong>
                    </>
                  ) : (
                    <>
                      <span style={{ color: '#855E1E', fontWeight: 700 }}>自動換算陽曆（國曆）：</span>
                      <strong>{bYear} 年 {bMonth} 月 {safeSolarDay} 日</strong>
                    </>
                  )}
                </div>
              )}

              <div style={{ marginBottom: '12px' }}>
                <select className="zw-select" value={bShichen} onChange={(e) => setBShichen(Number(e.target.value))}>
                  {SHICHEN_OPTIONS.map((opt, idx) => <option key={opt.label} value={idx}>{opt.label}</option>)}
                </select>
              </div>

              <button type="submit" className="zw-btn-primary">
                立即排出正統紫微命盤
              </button>
              <p style={{ fontSize: '0.72rem', color: '#6E6258', textAlign: 'center', marginTop: '8px', marginBottom: 0 }}>
                生辰僅存於您的手機瀏覽器，與免費八字排盤自動共用，無須重複輸入。
              </p>
            </form>
          )}
        </div>

        {/* 命盤主視覺區（免費公開層：互動十二宮方盤＋基礎格局＋分享圖卡） */}
        {chart && report && (
          <div id="ziwei-chart-top" style={{ scrollMarginTop: '72px' }}>
            <div className="zw-panel">
              <div style={{ background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.28)', borderRadius: '8px', padding: '9px 11px', marginBottom: '10px', fontSize: '0.77rem', color: '#241810', lineHeight: 1.68 }}>
                <div><strong>陰曆（農曆）：</strong>{chart.lunar.fullText}（屬{chart.lunar.zodiac}・{chart.yinYangGender}）</div>
                <div><strong>陽曆（國曆）：</strong>{chart.solarText} ｜ <strong>五行局：</strong>{chart.bureau.name}（{chart.mingNayin}）</div>
                {chart.lunar.leapNote && (
                  <div style={{ color: '#9A3426', fontSize: '0.73rem', fontWeight: 700 }}>註：{chart.lunar.leapNote}</div>
                )}
              </div>

              {/* 紫墨方向定調橫幅 */}
              <div style={{ background: 'linear-gradient(180deg, #523A2B 0%, #38261B 100%)', color: '#FCF7EE', borderRadius: '9px', padding: '11px 12px', textAlign: 'center', marginBottom: '12px', border: '1px solid #B68A3E' }}>
                <div style={{ fontSize: '0.7rem', color: '#E5C686', letterSpacing: '1.2px' }}>紫墨命盤方向定調</div>
                <div style={{ fontSize: '1.14rem', fontWeight: 800, color: '#FCE6A6', letterSpacing: '1.2px', marginTop: '3px' }}>
                  {report.directionTag}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#F2DFB8', marginTop: '3px' }}>
                  {chart.patterns.map((p) => p.name).join(' ・ ')}
                </div>
              </div>

              {/* 傳統宣紙互動十二宮方盤 */}
              <ZiweiSquareChart
                chart={chart}
                selectedBranch={selectedBranch}
                onSelectBranch={(br) => setSelectedBranch(br)}
                activeDayunBranch={activeDayunObj?.branchIdx}
              />

              {/* 點擊宮位即時摘要卡 */}
              {focusPalace && focusPalaceReport && (
                <div style={{ marginTop: '11px', background: '#F7F1E6', border: '1.2px solid #C29543', borderRadius: '9px', padding: '10px 11px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810' }}>
                      目前檢視：【{focusPalace.name}】（{focusPalace.ganzhi}）
                      {focusPalace.isShen && <span style={{ marginLeft: '5px', fontSize: '0.68rem', padding: '1px 6px', borderRadius: '8px', background: '#9A3426', color: '#FCF9F3' }}>身宮</span>}
                    </div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#9A3426' }}>
                      結構評分：{focusPalace.score} 分（{focusPalaceReport.ratingTag}）
                    </div>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#4A3528', lineHeight: 1.65 }}>
                    <div><strong>主星配置：</strong>{focusPalaceReport.effectiveStarsLabel}</div>
                    <div>
                      <strong>三方四正：</strong>
                      對宮【{chart.palaces[focusPalace.sanfang.opposite].name}】、
                      三合【{chart.palaces[focusPalace.sanfang.trineA].name}】【{chart.palaces[focusPalace.sanfang.trineB].name}】
                    </div>
                    <div><strong>大限區間：</strong>虛歲 {focusPalace.dayunRange} 歲</div>
                  </div>
                  {isCaseUnlocked && (
                    <div style={{ marginTop: '7px', paddingTop: '7px', borderTop: '1px dashed rgba(140,106,62,0.34)', fontSize: '0.8rem', color: '#1A1816', lineHeight: 1.78 }}>
                      {focusPalaceReport.summary}
                    </div>
                  )}
                </div>
              )}

              {/* 四大主宮量化分數條（點擊可連動方盤） */}
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4A3528', marginTop: '12px', marginBottom: '4px' }}>
                四大核心宮位結構評分（點擊連動上方方盤）
              </div>
              <div className="zw-meter-grid">
                {coreFourPalaces.map(({ label, p }) => (
                  <div
                    key={label}
                    className="zw-meter-item"
                    onClick={() => setSelectedBranch(p.branchIdx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedBranch(p.branchIdx); }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
                      <span style={{ fontWeight: 800, color: '#241810' }}>{label}（{p.ganzhi}）</span>
                      <strong style={{ color: p.score >= 84 ? '#24613B' : p.score >= 74 ? '#855E1E' : '#9A3426' }}>
                        {p.score} 分
                      </strong>
                    </div>
                    <div className="zw-meter-track">
                      <div style={{ width: `${p.score}%`, height: '100%', background: getScoreBarColor(p.score), borderRadius: '4px' }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* 分享連結與 9:16 宣紙命盤分享圖卡下載 */}
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.32)' }}>
                <div className="zw-share-grid">
                  <button type="button" className="zw-btn-soft" style={{ width: '100%', padding: '9px 6px' }} onClick={handleCopyShareLink}>
                    複製命盤分享連結
                  </button>
                  <button type="button" className="zw-btn-soft" style={{ width: '100%', padding: '9px 6px' }} onClick={handleNativeShare}>
                    分享給親友
                  </button>
                </div>
                <button
                  type="button"
                  className="zw-btn-soft"
                  style={{ width: '100%', marginTop: '7px', padding: '9px 8px', background: '#FFF8EA', borderColor: '#B68A3E', color: '#241810' }}
                  disabled={cardBusy}
                  onClick={handleDownloadCard}
                >
                  {cardBusy ? '正在繪製宣紙命盤圖卡...' : '下載 9:16 宣紙紫微命盤分享圖卡'}
                </button>
              </div>
            </div>

            {/* ====================== 未解鎖：四階付費解鎖卡片 ====================== */}
            {!isCaseUnlocked ? (
              <div className="zw-panel">
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <span style={{ display: 'inline-block', padding: '2px 12px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.71rem', fontWeight: 700, marginBottom: '6px' }}>
                    正統正規・紫微斗數全盤深度詳批
                  </span>
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '1.04rem', fontWeight: 800, color: '#241810' }}>
                    解鎖【{chart.bureau.name}・{chart.patterns[0]?.name || '正統命盤'}】完整長文詳批
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.77rem', color: '#4A443F', lineHeight: 1.7, textWrap: 'balance' }}>
                    不同於坊間罐頭簡評，完整解鎖後立即呈現十二宮白話深度解析、生年四化、十年大限與流年指引；刷卡完成立即自動開啟。
                  </p>
                </div>

                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '8px', padding: '11px 12px', fontSize: '0.78rem', lineHeight: 1.78, color: '#1A1816', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>解鎖後立即完整呈現六大專業模組：</div>
                  <div>① <strong>命盤總評與正統經典格局</strong>：解析先天格局優勢、命主身主與人生定位</div>
                  <div>② <strong>身宮後天歸宿詳批</strong>：看清中年後的人生重心與成就落點</div>
                  <div>③ <strong>生年四化（祿權科忌）落宮深解</strong>：標定一生資源入口、掌舵處、貴人與功課</div>
                  <div>④ <strong>互動十年大限與流年四化</strong>：點擊切換各步大限與前後年度流年氣機</div>
                  <div>⑤ <strong>正統十二宮完整白話詳批</strong>：命宮、夫妻、財帛、官祿、遷移、福德等十二宮全解析</div>
                  <div>⑥ <strong>五行局調頻建議與底稿匯出</strong>：含日常調和配色與一鍵複製全篇純文字存檔</div>
                </div>

                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '4px' }}>
                  步驟 1：選擇授權方案（單次結帳、到期不自動續扣）
                </div>
                <div className="zw-plan-grid">
                  {ZIWEI_PLANS.map((plan) => (
                    <button
                      key={plan.key}
                      type="button"
                      className={`zw-plan-card${selectedPlan === plan.key ? ' active' : ''}`}
                      onClick={() => setSelectedPlan(plan.key)}
                    >
                      <span className="zw-badge">{plan.badge}</span>
                      <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810', marginTop: '2px' }}>{plan.title}</span>
                      <span style={{ fontSize: '1.16rem', fontWeight: 900, color: '#9A3426' }}>NT$ {plan.price.toLocaleString()}</span>
                      <span style={{ fontSize: '0.68rem', color: '#6E6258' }}>{plan.duration}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleCheckout} style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.34)' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '8px' }}>
                    步驟 2：填寫憑證信箱與發票地址（綠界刷卡完成自動解鎖）
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="zw-input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="姓名" />
                    <input type="text" className="zw-input" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="聯絡手機" />
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <input type="email" className="zw-input" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="Email（自動寄送加密憑證，換手機也能恢復）" />
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <input type="text" className="zw-input" value={buyerAddress} onChange={(e) => setBuyerAddress(e.target.value)} placeholder="紙本統一發票寄送地址" />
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
                    <span style={{ fontSize: '0.74rem', color: '#1A1816', lineHeight: 1.62 }}>
                      我同意本詳批屬《消費者保護法》「非以有形媒介提供之數位內容／一經提供即為完成之線上服務」<strong style={{ color: '#9A3426' }}>例外商品，解鎖後不適用 7 天鑑賞期</strong>。
                    </span>
                  </div>

                  <button type="submit" className="zw-btn-primary" disabled={isPaying}>
                    {isPaying
                      ? '正在跳轉綠界安全刷卡...'
                      : `立即綠界刷卡解鎖｜NT$ ${(ZIWEI_PLANS.find((p) => p.key === selectedPlan)?.price || 299).toLocaleString()}`}
                  </button>
                </form>

                <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.3)', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setShowRestoreBox((v) => !v)}
                    style={{ background: 'none', border: 'none', color: '#855E1E', fontSize: '0.77rem', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {showRestoreBox ? '收合憑證輸入欄' : '已有 PXZW 授權憑證／老師管理碼？點此恢復'}
                  </button>
                  {showRestoreBox && (
                    <form onSubmit={handleRestoreSubmit} style={{ marginTop: '8px', display: 'flex', gap: '7px' }}>
                      <input
                        type="text"
                        className="zw-input"
                        style={{ minHeight: '42px', fontSize: '0.84rem' }}
                        value={restoreInput}
                        onChange={(e) => setRestoreInput(e.target.value)}
                        placeholder="貼上信箱中的 PXZW-... 憑證或老師管理碼"
                      />
                      <button type="submit" className="zw-btn-soft" disabled={isVerifying} style={{ flexShrink: 0, padding: '0 14px' }}>
                        {isVerifying ? '驗證中' : '開通'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              /* ====================== 已解鎖：正統正規紫微斗數全盤詳批 ====================== */
              <div>
                {/* 一、命盤總評、經典格局與身宮歸宿 */}
                <div className="zw-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>一、命盤總評與身宮歸宿</h3>
                    <button type="button" className="zw-btn-soft" onClick={handleCopyFullReport}>複製完整詳批底稿</button>
                  </div>

                  <p style={{ margin: '0 0 10px 0', fontSize: '0.83rem', color: '#1A1816', lineHeight: 1.85 }}>
                    {report.overview}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '11px' }}>
                    {chart.patterns.map((pt) => (
                      <div key={pt.name} style={{ background: '#F7F1E6', borderLeft: '3.5px solid #9A3426', borderRadius: '7px', padding: '9px 11px' }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#9A3426', marginBottom: '2px' }}>{pt.name}</div>
                        <div style={{ fontSize: '0.79rem', color: '#2B1F17', lineHeight: 1.72 }}>{pt.desc}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ background: '#FFFDF7', border: '1.2px solid rgba(168, 124, 50, 0.5)', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>
                      身宮後天歸宿：落於【{chart.shenPalace.name}】（{chart.shenPalace.ganzhi}）
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#241810', lineHeight: 1.78 }}>
                      {report.shenPalaceAnalysis}
                    </div>
                  </div>
                </div>

                {/* 二、生年四化落宮詳解 */}
                <div className="zw-panel">
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>
                    二、生年四化（祿・權・科・忌）落宮深解
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                    {report.natalSihuaList.map((item) => {
                      const st = HUA_BADGE_STYLE[item.type] || HUA_BADGE_STYLE['祿'];
                      return (
                        <div key={item.type} style={{ background: st.bg, border: `1px solid ${st.border}`, borderRadius: '8px', padding: '10px 12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '4px' }}>
                            <strong style={{ fontSize: '0.86rem', color: st.text }}>{item.title}</strong>
                            <span style={{ fontSize: '0.67rem', fontWeight: 700, padding: '1px 7px', borderRadius: '10px', background: st.tagBg, color: '#FCF9F3' }}>
                              化{item.type}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#2B1F17', lineHeight: 1.76 }}>{item.body}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 三、十年大限與流年四化互動詳批 */}
                <div className="zw-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>三、十年大限與流年歲運</h3>
                    <span style={{ fontSize: '0.72rem', color: '#855E1E', fontWeight: 700 }}>點擊切換各步大限</span>
                  </div>

                  <div className="zw-dy-grid">
                    {chart.dayunList.slice(0, 8).map((dy) => {
                      const isActive = (selectedDayunIdx !== null ? selectedDayunIdx : chart.currentDayunIdx) === dy.index;
                      const isCurrent = dy.index === chart.currentDayunIdx;
                      return (
                        <button
                          key={dy.index}
                          type="button"
                          className={`zw-dy-btn${isActive ? ' active' : ''}`}
                          onClick={() => {
                            setSelectedDayunIdx(dy.index);
                            setSelectedBranch(dy.branchIdx);
                          }}
                        >
                          <div style={{ fontSize: '0.64rem', opacity: isActive ? 0.9 : 0.72 }}>{dy.startAge}–{dy.endAge}歲</div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 800, margin: '2px 0' }}>{dy.ganzhi}</div>
                          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: isActive ? '#FCE6A6' : '#855E1E' }}>
                            {dy.palaceName}{isCurrent ? '・現' : ''}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '11px 12px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '4px' }}>
                      <strong style={{ fontSize: '0.86rem', color: '#9A3426' }}>{report.dayunReport.title}</strong>
                      <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#855E1E' }}>
                        {report.dayunReport.yearsText}｜{report.dayunReport.score} 分
                      </span>
                    </div>
                    <p style={{ margin: '0 0 6px 0', fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.78 }}>
                      {report.dayunReport.summary}
                    </p>
                    <div style={{ fontSize: '0.78rem', color: '#4A3528', lineHeight: 1.7, paddingTop: '6px', borderTop: '1px dashed rgba(140,106,62,0.3)' }}>
                      {report.dayunReport.sihuaNote}
                    </div>
                  </div>

                  {/* 流年切換與詳批 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810' }}>
                      流年氣機檢視（{report.liunianReport.year} 年・{report.liunianReport.pillar}）
                    </div>
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                      <button type="button" className="zw-btn-soft" style={{ padding: '4px 10px', fontSize: '0.72rem' }} onClick={() => setTargetYear((y) => Math.max(chart.input.year, y - 1))}>
                        前一年
                      </button>
                      <select
                        className="zw-select"
                        style={{ width: 'auto', minHeight: '32px', padding: '3px 8px', fontSize: '0.78rem' }}
                        value={targetYear}
                        onChange={(e) => setTargetYear(Number(e.target.value))}
                      >
                        {Array.from({ length: 15 }, (_, i) => 2022 + i).map((y) => (
                          <option key={y} value={y}>{y} 年</option>
                        ))}
                      </select>
                      <button type="button" className="zw-btn-soft" style={{ padding: '4px 10px', fontSize: '0.72rem' }} onClick={() => setTargetYear((y) => Math.min(2040, y + 1))}>
                        後一年
                      </button>
                    </div>
                  </div>

                  <div style={{ background: '#FFFDF9', border: '1.2px solid #C29543', borderRadius: '8px', padding: '11px 12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '5px' }}>
                      <strong style={{ fontSize: '0.85rem', color: '#241810' }}>
                        流年命宮：{report.liunianReport.palaceName}（{report.liunianReport.ganzhi}）
                      </strong>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px', background: '#4A3528', color: '#FCE6A6' }}>
                        {report.liunianReport.posture}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 8px 0', fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.78 }}>
                      {report.liunianReport.summary}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.78rem', color: '#2B1F17', lineHeight: 1.68 }}>
                      {report.liunianReport.sihuaDetails.map((line, idx) => (
                        <div key={idx} style={{ background: '#F7F1E6', borderRadius: '6px', padding: '6px 9px' }}>・{line}</div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 四、正統十二宮完整詳批 */}
                <div className="zw-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>四、正統十二宮深度詳批</h3>
                    <div className="zw-calmode-pills">
                      <button type="button" className={`zw-calmode-btn${palaceFilter === 'core' ? ' active' : ''}`} onClick={() => setPalaceFilter('core')}>
                        六大主宮
                      </button>
                      <button type="button" className={`zw-calmode-btn${palaceFilter === 'all' ? ' active' : ''}`} onClick={() => setPalaceFilter('all')}>
                        全部十二宮
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {visiblePalaceReports.map((p) => (
                      <div
                        key={p.name}
                        style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '9px', padding: '11px 12px' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '4px' }}>
                          <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#241810' }}>
                            {p.name}（{p.ganzhi}）
                            {p.isShen && <span style={{ marginLeft: '5px', fontSize: '0.67rem', padding: '1px 6px', borderRadius: '8px', background: '#9A3426', color: '#FCF9F3' }}>身宮</span>}
                          </div>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: p.score >= 84 ? '#24613B' : p.score >= 74 ? '#855E1E' : '#9A3426' }}>
                            {p.score} 分・{p.ratingTag}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#855E1E', fontWeight: 700, marginBottom: '6px' }}>
                          主星：{p.effectiveStarsLabel}
                        </div>
                        <div style={{ fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.82, marginBottom: '7px' }}>
                          {p.summary}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#4A3528', background: '#FFFDF9', borderRadius: '6px', padding: '7px 9px', lineHeight: 1.65 }}>
                          <strong style={{ color: '#9A3426' }}>紫墨建議：</strong>{p.advice}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 五、五行局調頻與定心結語 */}
                <div className="zw-panel">
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>五、五行局日常調頻與定心語</h3>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.8 }}>
                    {report.fiveElementAdvice}
                  </p>
                  <div style={{ background: '#4A3528', color: '#FCE6A6', borderRadius: '9px', padding: '11px 13px', fontSize: '0.81rem', fontWeight: 700, lineHeight: 1.72, textAlign: 'center' }}>
                    {report.warmClosing}
                  </div>
                </div>

                {/* 自然導流至老師人工親算服務 */}
                <div className="zw-panel" style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F5EADA 100%)', border: '1.5px solid #B68A3E' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#241810', marginBottom: '5px' }}>
                    需要紫墨老師一對一合參八字與紫微人工深斷？
                  </div>
                  <p style={{ fontSize: '0.77rem', color: '#4A443F', lineHeight: 1.72, margin: '0 0 10px 0' }}>
                    若您面臨人生重大轉換、合婚擇日、開業布局，或希望搭配手機／門牌科學數字磁場與五行正色原創畫作進行整體調頻，歡迎預約老師人工親算。
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px' }}>
                    <a href="/?go=metaphysics-services" className="zw-btn-soft" style={{ width: '100%', padding: '9px 6px' }}>八字批算・擇日</a>
                    <a href="/?go=services" className="zw-btn-soft" style={{ width: '100%', padding: '9px 6px' }}>科學數字磁場配置</a>
                  </div>
                  <a href="/?go=art" className="zw-btn-soft" style={{ width: '100%', marginTop: '7px', padding: '8px 6px' }}>
                    瀏覽對應五行正色原創畫作
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        <footer style={{ textAlign: 'center', fontSize: '0.74rem', color: '#6E6258', lineHeight: 1.75, paddingTop: '8px' }}>
          <div>※ 本系統嚴格依循正統正規《紫微斗數全書》星曜與四化理則編寫，屬傳統命理文化與人文思辨參考。</div>
          <div style={{ marginTop: '4px', fontWeight: 700, color: '#4A3528' }}>品心美學工作室（統編：00704948）｜www.pengpinxin.com</div>
        </footer>
      </div>
    </div>
  );
}

export default function ZiweiPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F5EFE6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3528', fontWeight: 700 }}>正在載入正統正規紫微斗數系統...</div>}>
      <ZiweiContent />
    </Suspense>
  );
}
