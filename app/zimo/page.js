'use client';
import { Suspense, useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ELEMENT_COLOR,
  ELEMENT_BG,
  FIVE_COLOR_INFO,
  SHICHEN_OPTIONS,
  LUNAR_DAYS_CN,
  buildLunarYearData,
  solarToLunarExact,
  lunarToSolarExact,
} from '../components/baziProEngine';
import {
  PERSONAL_NUMBER_TYPES,
  getCalendarAccessWindow,
  isYearAllowedByTier,
  analyzePerpetualDate,
  calculateZimoPerpetualSystem,
} from '../components/zimoCalendarEngine';
import {
  buildPerpetualFullReport,
  formatPerpetualTextReport,
} from '../components/zimoCalendarCopy';
import {
  ScientificLuoshuBoard,
  PerpetualTwelveMonthsBoard,
  ThreeDimElementDashboard,
  downloadPerpetualShareCard,
} from '../components/ZimoCalendarCharts';

const STORAGE_ZIMO_LICENSE_KEY = 'px_zimo_license_v1';
const STORAGE_ZIMO_CASES_KEY = 'px_zimo_cases_v1';
const STORAGE_ZIMO_NUMBERS_KEY = 'px_zimo_saved_nums_v1';
const STORAGE_PROFILES_KEY = 'px_bazi_profiles_v1';
const STORAGE_ACTIVE_ID_KEY = 'px_bazi_active_id_v1';

// 尊榮旗艦四階定價與萬年曆階梯權限（與後端綠界完全同步）
const FLAGSHIP_PLANS = [
  {
    key: 'single',
    title: '單盤深度解鎖',
    duration: '看當下與前後各 1 年（永久保存）',
    scopeShort: '前後 1 年（3 年）',
    price: 1280,
    badge: '回溯驗證',
  },
  {
    key: 'month',
    title: '30 天通行',
    duration: '看前後 2 年・不限組數比對',
    scopeShort: '前後 2 年（5 年）',
    price: 2280,
    badge: '多組自測',
  },
  {
    key: 'year',
    title: '年度訂閱通行',
    duration: '看前後 3 年・365 天隨時查',
    scopeShort: '前後 3 年（7 年）',
    price: 3880,
    badge: '推薦・$323/月',
  },
  {
    key: 'lifetime',
    title: '終身全盤萬年曆',
    duration: '一生全盤萬年曆・永久免續費',
    scopeShort: '一生全盤萬年曆',
    price: 8880,
    badge: '終身旗艦',
  },
];

// 品心美學已核定正規版五行五方參考圖表
const REF_CHARTS = [
  { title: '壹・河圖為體', img: '/1797041677387.jpg' },
  { title: '貳・洛書為用', img: '/1797441025812.jpg' },
  { title: '參・正本清源', img: '/1797041693079.jpg' },
  { title: '肆・五方正色', img: '/1797041698916.jpg' },
];

function GoldDivider({ id }) {
  return (
    <svg viewBox="0 0 320 24" width="240" height="18" fill="none" aria-hidden="true" style={{ display: 'block', margin: '9px auto 9px auto', maxWidth: '88%' }}>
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

function ZimoPerpetualContent() {
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);

  // 生辰檔案（與免費八字、紫微共用本機儲存）
  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState('');
  const [showBirthForm, setShowBirthForm] = useState(false);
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

  // 切身數字輸入與多組收藏比對
  const [numberType, setNumberType] = useState('phone');
  const [digitsInput, setDigitsInput] = useState('');
  const [savedNumbers, setSavedNumbers] = useState([]);

  // 當前生效排盤組態
  const [activeSetup, setActiveSetup] = useState(null);
  const [targetYear, setTargetYear] = useState(2026);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);
  const [selectedDayunIdx, setSelectedDayunIdx] = useState(0);
  const [isSharedView, setIsSharedView] = useState(false);

  // 指定日期萬年曆擇日狀態
  const [pickMonth, setPickMonth] = useState(1);
  const [pickDay, setPickDay] = useState(1);

  // 介面折疊與互動
  const [showAudit, setShowAudit] = useState(false);
  const [showRefCharts, setShowRefCharts] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [notice, setNotice] = useState('');
  const [cardBusy, setCardBusy] = useState(false);

  // 授權與綠界四階結帳
  const [generalLicense, setGeneralLicense] = useState(null);
  const [unlockedCases, setUnlockedCases] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState('year');
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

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
            const next = exists
              ? prev
              : [{ key: clean, boundCaseId: data.boundCaseId, orderNo: data.orderNo }, ...prev].slice(0, 30);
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
          setNotice(`付款驗證成功，已自動開通「${data.planName}」，加密憑證亦已同步寄至您的信箱。`);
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
    const now = new Date();
    const nowY = now.getFullYear();
    const nowM = now.getMonth() + 1;
    const nowD = now.getDate();
    setCurrentYear(nowY);
    setTargetYear(nowY);
    setSelectedMonthIdx(now.getMonth());
    setPickMonth(nowM);
    setPickDay(nowD);

    let initName = '本命檔案';
    let initY = 1990;
    let initM = 6;
    let initD = 15;
    let initSc = 6;
    let initGd = 'female';
    let hasSavedProfile = false;

    try {
      const savedProfiles = JSON.parse(localStorage.getItem(STORAGE_PROFILES_KEY) || '[]');
      const savedActive = localStorage.getItem(STORAGE_ACTIVE_ID_KEY) || '';
      if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
        setProfiles(savedProfiles);
        const match = savedProfiles.find((p) => p.id === savedActive) || savedProfiles[0];
        setActiveProfileId(match.id);
        initName = match.name || '本命檔案';
        initY = match.year;
        initM = match.month;
        initD = match.day;
        initSc = match.shichen;
        initGd = match.gender;
        hasSavedProfile = true;
      }
    } catch (e) {}

    let cachedNums = [];
    try {
      const parsedNums = JSON.parse(localStorage.getItem(STORAGE_ZIMO_NUMBERS_KEY) || '[]');
      if (Array.isArray(parsedNums)) {
        cachedNums = parsedNums;
        setSavedNumbers(parsedNums);
      }
    } catch (e) {}

    try {
      const cachedCases = JSON.parse(localStorage.getItem(STORAGE_ZIMO_CASES_KEY) || '[]');
      if (Array.isArray(cachedCases)) setUnlockedCases(cachedCases);
      const cachedGen = JSON.parse(localStorage.getItem(STORAGE_ZIMO_LICENSE_KEY) || 'null');
      if (cachedGen?.key) {
        setGeneralLicense(cachedGen);
        verifyLicenseKey(cachedGen.key, false);
      }
    } catch (e) {}

    const urlN = (searchParams.get('n') || '').replace(/[^0-9]/g, '').slice(0, 24);
    const urlT = (searchParams.get('t') || '').replace(/[^0-9]/g, '');
    const urlCat = searchParams.get('cat') || '';
    const urlNt = searchParams.get('nt') || 'phone';
    const validNt = PERSONAL_NUMBER_TYPES.some((t) => t.key === urlNt) ? urlNt : 'phone';
    const fromHome = searchParams.get('from') === 'home';
    const unlockParam = searchParams.get('unlock');
    const payStatus = searchParams.get('pay');

    let parsedBirthFromUrl = false;
    if (urlT.length === 10) {
      const py = Number(urlT.slice(0, 4));
      const pm = Number(urlT.slice(4, 6));
      const pd = Number(urlT.slice(6, 8));
      const psc = Number(urlT.slice(8, 10));
      if (py >= 1910 && py <= nowY && pm >= 1 && pm <= 12 && pd >= 1 && pd <= 31 && psc >= 0 && psc <= 11) {
        initY = py;
        initM = pm;
        initD = pd;
        initSc = psc;
        if (urlCat === 'career' || urlCat === 'm') initGd = 'male';
        else if (urlCat === 'choice' || urlCat === 'f') initGd = 'female';
        parsedBirthFromUrl = true;
      }
    }

    setPName(initName);
    setBYear(initY);
    setBMonth(initM);
    setBDay(initD);
    setBShichen(initSc);
    setBGender(initGd);
    syncLunarFromSolar(initY, initM, initD);
    setNumberType(validNt);

    if (urlN) {
      setDigitsInput(urlN);
      if (parsedBirthFromUrl || hasSavedProfile) {
        setActiveSetup({
          name: parsedBirthFromUrl && !hasSavedProfile ? '檢視命盤' : initName,
          birthYear: initY,
          birthMonth: initM,
          birthDay: initD,
          shichen: initSc,
          gender: initGd,
          digits: urlN,
          numberType: validNt,
        });
        setShowBirthForm(false);
        if (!unlockParam && !fromHome && parsedBirthFromUrl) {
          setIsSharedView(true);
        } else if (fromHome && !unlockParam && typeof window !== 'undefined') {
          const stamp10 = `${initY}${String(initM).padStart(2, '0')}${String(initD).padStart(2, '0')}${String(initSc).padStart(2, '0')}`;
          const gCat = initGd === 'male' ? 'career' : 'choice';
          window.history.replaceState({}, '', `/zimo?n=${encodeURIComponent(urlN)}&t=${stamp10}&cat=${gCat}&nt=${validNt}`);
        }
      } else {
        setShowBirthForm(true);
      }
    } else if (hasSavedProfile && cachedNums.length > 0) {
      const firstNum = cachedNums[0];
      setDigitsInput(firstNum.digits);
      setNumberType(firstNum.type || 'phone');
      setActiveSetup({
        name: initName,
        birthYear: initY,
        birthMonth: initM,
        birthDay: initD,
        shichen: initSc,
        gender: initGd,
        digits: firstNum.digits,
        numberType: firstNum.type || 'phone',
      });
      setShowBirthForm(false);
    } else {
      setShowBirthForm(!hasSavedProfile);
    }

    if (payStatus === 'fail') {
      setNotice('綠界付款未完成或已取消，若已扣款請至官網聯繫頁面或來信洽詢查詢。');
    }

    if (unlockParam) {
      verifyLicenseKey(unlockParam, true).then(() => {
        if (typeof window !== 'undefined') {
          const clean = new URLSearchParams();
          if (urlN) clean.set('n', urlN);
          if (urlT.length === 10) clean.set('t', urlT);
          if (urlCat) clean.set('cat', urlCat);
          clean.set('nt', validNt);
          const qs = clean.toString();
          window.history.replaceState({}, '', `/zimo${qs ? `?${qs}` : ''}`);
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

  // 核心排盤計算
  const systemData = useMemo(() => {
    if (!activeSetup) return null;
    return calculateZimoPerpetualSystem({
      birthYear: activeSetup.birthYear,
      birthMonth: activeSetup.birthMonth,
      birthDay: activeSetup.birthDay,
      shichen: activeSetup.shichen,
      gender: activeSetup.gender,
      digitsRaw: activeSetup.digits,
      numberType: activeSetup.numberType,
      targetYear,
      currentYear,
    });
  }, [activeSetup, targetYear, currentYear]);

  useEffect(() => {
    if (systemData?.lifetimeDayun) {
      const curIdx = systemData.lifetimeDayun.findIndex((d) => d.isCurrent);
      setSelectedDayunIdx(curIdx >= 0 ? curIdx : 0);
    }
  }, [systemData?.caseId]);

  const report = useMemo(() => {
    if (!systemData) return null;
    return buildPerpetualFullReport(systemData, selectedMonthIdx);
  }, [systemData, selectedMonthIdx]);

  const singleBindingInfo = useMemo(() => {
    if (!systemData) return null;
    const bi = systemData.birthInput;
    const stamp10 = `${bi.year}${String(bi.month).padStart(2, '0')}${String(bi.day).padStart(2, '0')}${String(bi.shichen).padStart(2, '0')}`;
    const genderCat = bi.gender === 'male' ? 'career' : 'choice';
    const digits = systemData.numberAnalysis.cleanDigits;
    return {
      digits,
      stamp10,
      genderCat,
      boundCaseId: `${digits}-${stamp10}-${genderCat}`,
    };
  }, [systemData]);

  const effectivePlanKey = useMemo(() => {
    if (generalLicense) {
      if (generalLicense.isMaster) return 'master';
      if (generalLicense.isLifetime) return 'lifetime';
      if (generalLicense.expiresAt > 0 && Date.now() <= generalLicense.expiresAt) {
        return generalLicense.plan || 'month';
      }
    }
    if (singleBindingInfo && unlockedCases.some((c) => c.boundCaseId === singleBindingInfo.boundCaseId)) {
      return 'single';
    }
    return 'free';
  }, [generalLicense, unlockedCases, singleBindingInfo]);

  const isAnyUnlocked = effectivePlanKey !== 'free';

  const accessWindow = useMemo(
    () => getCalendarAccessWindow(effectivePlanKey, currentYear, activeSetup?.birthYear || 1990),
    [effectivePlanKey, currentYear, activeSetup?.birthYear]
  );

  const isTargetYearUnlocked = useMemo(
    () => isYearAllowedByTier(targetYear, effectivePlanKey, currentYear, activeSetup?.birthYear || 1990),
    [targetYear, effectivePlanKey, currentYear, activeSetup?.birthYear]
  );

  const pickedDateAnalysis = useMemo(() => {
    if (!systemData || !isTargetYearUnlocked) return null;
    return analyzePerpetualDate(
      targetYear,
      pickMonth,
      pickDay,
      systemData.bazi,
      systemData.numberAnalysis,
      systemData.fivePointOrigin
    );
  }, [systemData, isTargetYearUnlocked, targetYear, pickMonth, pickDay]);

  const shareUrl = useMemo(() => {
    if (!singleBindingInfo || !systemData) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.pengpinxin.com';
    return `${origin}/zimo?n=${encodeURIComponent(singleBindingInfo.digits)}&t=${singleBindingInfo.stamp10}&cat=${singleBindingInfo.genderCat}&nt=${encodeURIComponent(systemData.numberAnalysis.numberType)}`;
  }, [singleBindingInfo, systemData]);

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

  const persistSavedNumbers = (nextNums) => {
    setSavedNumbers(nextNums);
    try { localStorage.setItem(STORAGE_ZIMO_NUMBERS_KEY, JSON.stringify(nextNums)); } catch (e) {}
  };

  const handleRunSystem = (e) => {
    e.preventDefault();
    const cleaned = digitsInput.replace(/[^0-9]/g, '').slice(0, 24);
    if (!cleaned) {
      alert('請先輸入一組與您切身相關的數字（如手機、門牌、車牌或帳號）');
      return;
    }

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

    const dupPf = profiles.find(
      (p) => p.year === newProfile.year && p.month === newProfile.month && p.day === newProfile.day && p.shichen === newProfile.shichen && p.gender === newProfile.gender
    );
    if (dupPf) {
      const updated = profiles.map((p) => (p.id === dupPf.id ? { ...p, name: cleanName } : p));
      persistProfiles(updated, dupPf.id);
    } else {
      const nextList = [newProfile, ...profiles].slice(0, 12);
      persistProfiles(nextList, newProfile.id);
    }

    const typeObj = PERSONAL_NUMBER_TYPES.find((t) => t.key === numberType) || PERSONAL_NUMBER_TYPES[0];
    const numEntry = {
      id: `${numberType}-${cleaned}`,
      type: numberType,
      digits: cleaned,
      label: `${typeObj.short} ${cleaned}`,
    };
    const nextNums = [numEntry, ...savedNumbers.filter((x) => x.id !== numEntry.id)].slice(0, 10);
    persistSavedNumbers(nextNums);

    setDigitsInput(cleaned);
    setActiveSetup({
      name: cleanName,
      birthYear: finalY,
      birthMonth: finalM,
      birthDay: finalD,
      shichen: Number(bShichen),
      gender: bGender,
      digits: cleaned,
      numberType,
    });
    setShowBirthForm(false);
    setIsSharedView(false);
    setShowAudit(false);

    if (typeof window !== 'undefined') {
      const stamp10 = `${finalY}${String(finalM).padStart(2, '0')}${String(finalD).padStart(2, '0')}${String(Number(bShichen)).padStart(2, '0')}`;
      const gCat = bGender === 'male' ? 'career' : 'choice';
      window.history.replaceState({}, '', `/zimo?n=${encodeURIComponent(cleaned)}&t=${stamp10}&cat=${gCat}&nt=${numberType}`);
      setTimeout(() => {
        document.getElementById('zimo-result-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    setShowBirthForm(false);
    try { localStorage.setItem(STORAGE_ACTIVE_ID_KEY, pf.id); } catch (e) {}

    if (activeSetup?.digits || digitsInput) {
      const useDigits = (digitsInput || activeSetup?.digits || '').replace(/[^0-9]/g, '').slice(0, 24);
      if (useDigits) {
        setActiveSetup({
          name: pf.name,
          birthYear: pf.year,
          birthMonth: pf.month,
          birthDay: pf.day,
          shichen: pf.shichen,
          gender: pf.gender,
          digits: useDigits,
          numberType,
        });
      }
    }
  };

  const handleQuickSwitchNumber = (entry) => {
    setNumberType(entry.type || 'phone');
    setDigitsInput(entry.digits);
    setActiveSetup({
      name: pName || activeSetup?.name || '本命檔案',
      birthYear: bYear,
      birthMonth: bMonth,
      birthDay: safeSolarDay,
      shichen: Number(bShichen),
      gender: bGender,
      digits: entry.digits,
      numberType: entry.type || 'phone',
    });
    setIsSharedView(false);
  };

  const handleRemoveSavedNumber = (id) => {
    persistSavedNumbers(savedNumbers.filter((x) => x.id !== id));
  };

  // 以下分享與下載功能嚴格限定「已解鎖該年度權限」後方可觸發
  const handleCopyShareLink = async () => {
    if (!isTargetYearUnlocked || !systemData || !shareUrl) return;
    const text = `我在品心美學・動態萬年曆測算【${systemData.numberAnalysis.typeMeta.label} ${systemData.numberAnalysis.cleanDigits}】，五行生剋評分 ${systemData.yearAnalysis.yearSynergy.score} 分（${systemData.yearAnalysis.yearSynergy.replaceVerdict.badge}）：\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製專屬解盤分享連結，可直接貼給親友。');
    } catch (e) {
      alert('請手動複製以下連結：\n' + shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (!isTargetYearUnlocked || !systemData || !shareUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `品心美學・動態萬年曆全維解盤`,
          text: `${systemData.numberAnalysis.typeMeta.label} ${systemData.numberAnalysis.cleanDigits}｜${report?.masterDirection || ''}`,
          url: shareUrl,
        });
        return;
      } catch (e) {}
    }
    handleCopyShareLink();
  };

  const handleDownloadCard = async () => {
    if (!isTargetYearUnlocked || !systemData || !report) return;
    setCardBusy(true);
    try {
      await downloadPerpetualShareCard(systemData, report);
    } catch (e) {
      alert('圖卡產生失敗，請稍後再試');
    } finally {
      setCardBusy(false);
    }
  };

  const handleCopyFullReport = async () => {
    if (!isTargetYearUnlocked || !systemData || !report) return;
    const text = formatPerpetualTextReport(systemData, report);
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製完整《動態萬年曆三維科學數理》詳批底稿，可直接貼至備忘錄永久保存。');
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
      setNotice('紫墨授權憑證驗證成功，已為您恢復對應萬年曆權限。');
    } else {
      alert('憑證無效、格式不符或已到期，請確認輸入的是完整的 PXZM-... 憑證或老師管理碼。');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!systemData || !singleBindingInfo) {
      alert('請先確認生辰並輸入切身數字完成排盤後，再選擇方案開通');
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

    const planObj = FLAGSHIP_PLANS.find((p) => p.key === selectedPlan) || FLAGSHIP_PLANS[2];
    setIsPaying(true);
    try {
      const res = await fetch('/api/ecpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          zimoPlan: planObj.key,
          zimoCase: {
            digits: singleBindingInfo.digits,
            stamp: singleBindingInfo.stamp10,
            category: singleBindingInfo.genderCat,
          },
          itemName: `品心美學動態萬年曆科學和數系統（${planObj.title}）`,
          totalAmount: planObj.price,
          customerName: buyerName.trim(),
          customerPhone: buyerPhone.trim(),
          customerEmail: buyerEmail.trim(),
          shippingAddress: buyerAddress.trim(),
          remark: `動態萬年曆和數｜${planObj.title}｜組號:${singleBindingInfo.boundCaseId}`,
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

  const scrollToUpgradeBox = (preferPlan = 'year') => {
    setSelectedPlan(preferPlan);
    setTimeout(() => {
      document.getElementById('zimo-checkout-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const licenseBadgeText = effectivePlanKey === 'master'
    ? '紫墨老師專屬永久管理權限・終身全盤萬年曆全開放'
    : effectivePlanKey === 'lifetime'
      ? '終身全盤萬年曆永久授權・一生跨大運全開放'
      : effectivePlanKey === 'year'
        ? `年度訂閱通行（前後 3 年萬年曆｜效期至 ${new Date(generalLicense.expiresAt + 8 * 3600000).toISOString().slice(0, 10)}）`
        : effectivePlanKey === 'month'
          ? `30 天通行授權（前後 2 年萬年曆｜效期至 ${new Date(generalLicense.expiresAt + 8 * 3600000).toISOString().slice(0, 10)}）`
          : effectivePlanKey === 'single'
            ? '單盤深度報告已永久解鎖（可查當下與前後各 1 年）'
            : '';

  const yearOptions = useMemo(() => {
    const by = activeSetup?.birthYear || 1990;
    if (effectivePlanKey === 'lifetime' || effectivePlanKey === 'master') {
      const startY = Math.max(by, 1950);
      const endY = Math.min(2090, by + 90);
      return Array.from({ length: endY - startY + 1 }, (_, i) => startY + i);
    }
    const startY = Math.max(by, currentYear - 5);
    const endY = currentYear + 5;
    return Array.from({ length: endY - startY + 1 }, (_, i) => startY + i);
  }, [effectivePlanKey, activeSetup?.birthYear, currentYear]);

  const activeDayunDetail = systemData?.lifetimeDayun?.[selectedDayunIdx] || systemData?.lifetimeDayun?.[0] || null;
  const activeTypeObj = PERSONAL_NUMBER_TYPES.find((t) => t.key === numberType) || PERSONAL_NUMBER_TYPES[0];
  const daysInPickMonth = new Date(targetYear, pickMonth, 0).getDate();

  const getScoreBarColor = (val) => {
    if (val >= 84) return 'linear-gradient(90deg, #2D6A44 0%, #3E8B5B 100%)';
    if (val >= 74) return 'linear-gradient(90deg, #9A7234 0%, #C29543 100%)';
    return 'linear-gradient(90deg, #9A3426 0%, #C15948 100%)';
  };

  return (
    <div id="zimo-page" style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816', paddingBottom: '68px' }}>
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
          background: rgba(252, 249, 243, 0.97);
          border-bottom: 1px solid rgba(140, 106, 62, 0.32);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          padding: 12px 14px;
          position: sticky;
          top: 0;
          z-index: 400;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }
        #zimo-page .zm-wrap { max-width: 820px; margin: 0 auto; padding: 16px 13px; }
        #zimo-page .zm-banner {
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1.3px solid rgba(140, 106, 62, 0.52);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.96), 0 8px 20px rgba(58,40,29,0.12);
          border-radius: 13px;
          padding: 20px 16px 17px 16px;
          text-align: center;
          margin-bottom: 14px;
        }
        #zimo-page .zm-title {
          margin: 0;
          font-size: clamp(21px, 5.4vw, 26px);
          font-weight: 900;
          letter-spacing: 2.5px;
          color: #241810;
          text-shadow: 0 1px 0 rgba(255,253,248,0.95), 1px 2px 0 rgba(196,168,122,0.48);
        }
        #zimo-page .zm-sub { margin: 0; font-size: 0.9rem; font-weight: 700; letter-spacing: 1.8px; color: #855E1E; }
        #zimo-page .zm-panel {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.36);
          box-shadow: 0 3px 12px rgba(74, 53, 40, 0.06);
          border-radius: 12px;
          padding: 18px 15px;
          margin-bottom: 16px;
        }
        #zimo-page .zm-sec-title {
          margin: 0 0 10px 0;
          font-size: 1.08rem;
          font-weight: 900;
          color: #241810;
          letter-spacing: 0.5px;
          line-height: 1.35;
        }
        #zimo-page .zm-body {
          font-size: 0.9rem;
          color: #1F1B18;
          line-height: 1.88;
        }
        #zimo-page .zm-stats-4 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin: 12px 0;
        }
        @media (min-width: 560px) {
          #zimo-page .zm-stats-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
        }
        #zimo-page .zm-stat-tile {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.32);
          border-radius: 9px;
          padding: 10px 8px;
          text-align: center;
        }
        #zimo-page .zm-type-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; margin-bottom: 10px; }
        #zimo-page .zm-type-btn {
          padding: 9px 2px;
          border-radius: 8px;
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.38);
          color: #2B1F17;
          font-size: clamp(11.5px, 3vw, 13.5px);
          font-weight: 700;
          cursor: pointer;
          text-align: center;
          white-space: nowrap;
        }
        #zimo-page .zm-type-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border-color: #B68A3E;
        }
        #zimo-page .zm-input,
        #zimo-page .zm-select {
          width: 100%;
          min-height: 46px;
          padding: 10px 12px;
          background: #FFFDF9;
          border: 1.25px solid rgba(140, 106, 62, 0.48);
          border-radius: 9px;
          color: #1A1816;
          font-size: 0.94rem;
          font-weight: 600;
          outline: none;
        }
        #zimo-page .zm-input-digits {
          font-size: 1.28rem;
          font-weight: 800;
          letter-spacing: 2.5px;
          text-align: center;
          min-height: 52px;
        }
        #zimo-page .zm-btn-primary {
          width: 100%;
          min-height: 46px;
          padding: 11px 16px;
          border-radius: 24px;
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border: 1.3px solid #B68A3E;
          font-size: 0.96rem;
          font-weight: 800;
          letter-spacing: 1px;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(58, 40, 29, 0.22);
          white-space: nowrap;
        }
        #zimo-page .zm-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }
        #zimo-page .zm-btn-soft {
          padding: 8px 13px;
          border-radius: 18px;
          background: #F7F1E6;
          border: 1.2px solid #9A7234;
          color: #2B1F17;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
        }
        #zimo-page .zm-pill-bar { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding-bottom: 5px; margin-bottom: 9px; }
        #zimo-page .zm-pill {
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
        #zimo-page .zm-pill.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border-color: #B68A3E;
        }
        #zimo-page .zm-calmode-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 9px;
          padding: 8px 11px;
          margin-bottom: 9px;
        }
        #zimo-page .zm-calmode-pills { display: inline-flex; background: #E8DEC9; border-radius: 18px; padding: 3px; gap: 3px; }
        #zimo-page .zm-calmode-btn {
          padding: 5px 12px;
          border-radius: 14px;
          border: none;
          background: transparent;
          color: #4A3528;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        #zimo-page .zm-calmode-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
        }
        #zimo-page .zm-plan-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin: 11px 0; }
        #zimo-page .zm-plan-card {
          background: #FFFDF9;
          border: 1.3px solid rgba(140, 106, 62, 0.38);
          border-radius: 11px;
          padding: 13px 9px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
        }
        #zimo-page .zm-plan-card.active { background: #FFF8EA; border: 2px solid #9A3426; box-shadow: 0 3px 10px rgba(154, 52, 38, 0.16); }
        #zimo-page .zm-badge { font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 10px; background: #EFE4D1; color: #855E1E; }
        #zimo-page .zm-plan-card.active .zm-badge { background: #9A3426; color: #FCF9F3; }
        #zimo-page .zm-dy-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; margin: 11px 0; }
        @media (min-width: 580px) { #zimo-page .zm-dy-grid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        #zimo-page .zm-dy-btn {
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.34);
          border-radius: 9px;
          padding: 8px 3px;
          text-align: center;
          cursor: pointer;
        }
        #zimo-page .zm-dy-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          border-color: #C29543;
          color: #FCF7EE;
        }
        #zimo-page .zm-ln-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 9px; }
        @media (min-width: 560px) { #zimo-page .zm-ln-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        #zimo-page .zm-ln-tile {
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.3);
          border-radius: 9px;
          padding: 8px 6px;
          text-align: center;
          cursor: pointer;
        }
        #zimo-page .zm-ln-tile.active {
          border: 1.8px solid #9A3426;
          background: #FFF7EC;
        }
        #zimo-page .zm-share-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 11px; }
        #zimo-page .zm-ref-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-top: 9px; }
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
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '9px', textDecoration: 'none', minWidth: 0 }}>
          <div style={{ width: '34px', height: '34px', flexShrink: 0, borderRadius: '50%', background: '#9A3426', border: '1.5px solid #C29543', color: '#FCF9F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.96rem' }}>品</div>
          <div style={{ lineHeight: 1.18 }}>
            <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#241810', letterSpacing: '1px' }}>品心美學</div>
            <div style={{ fontSize: '0.68rem', color: '#6E6258' }}>動態萬年曆・八字科學和數</div>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <a href="/ziwei" className="zm-btn-soft" style={{ padding: '6px 11px', fontSize: '0.76rem' }}>紫微斗數</a>
          <a href="/" className="zm-btn-soft" style={{ padding: '6px 11px', fontSize: '0.76rem' }}>返回首頁</a>
        </div>
      </header>

      <div className="zm-wrap">
        {/* 主標題匾額 */}
        <div className="zm-banner">
          <h1 className="zm-title">動態萬年曆・八字科學和數</h1>
          <GoldDivider id="div-zimo-perpetual" />
          <p className="zm-sub">五行生剋 ・ 洛書方位 ・ 公開萬年曆</p>
        </div>

        <p style={{ fontSize: '0.88rem', color: '#4A443F', lineHeight: 1.88, textAlign: 'center', textWrap: 'balance', margin: '0 4px 14px 4px' }}>
          依正統<strong style={{ color: '#241810' }}>五行生剋與互補平衡原理</strong>，精準剖析您長期使用的<strong style={{ color: '#9A3426' }}>切身真實數字（手機・門牌・車牌・帳務）</strong>、本命性格特點，並結合<strong style={{ color: '#241810' }}>公開萬年曆大運流年流月</strong>，陪您看清進退方向、安心守福避險。
        </p>

        {notice && (
          <div style={{ background: '#FFFDF7', border: '1.5px solid #24613B', color: '#1E5231', borderRadius: '10px', padding: '11px 13px', marginBottom: '13px', fontSize: '0.84rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} style={{ background: 'none', border: 'none', color: '#1E5231', fontWeight: 800, cursor: 'pointer' }}>✕</button>
          </div>
        )}

        {licenseBadgeText && (
          <div style={{ background: '#F7EFE2', border: '1.3px solid #C29543', borderRadius: '9px', padding: '9px 12px', marginBottom: '13px', fontSize: '0.8rem', color: '#24613B', fontWeight: 800, textAlign: 'center' }}>
            {licenseBadgeText}
          </div>
        )}

        {isSharedView && systemData && (
          <div style={{ background: '#FFF8EA', border: '1.2px dashed #B68A3E', borderRadius: '10px', padding: '10px 12px', marginBottom: '13px', fontSize: '0.82rem', color: '#4A3528', lineHeight: 1.7, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>您正在檢視分享的排盤設定（{systemData.numberAnalysis.typeMeta.label}：<strong>{systemData.numberAnalysis.cleanDigits}</strong>）。可隨時改輸您的生辰與切身數字。</span>
            <button type="button" className="zm-btn-soft" onClick={() => setShowBirthForm(true)}>排我的專屬盤</button>
          </div>
        )}

        {/* 步驟一：生辰檔案 × 切身數字輸入卡 */}
        <div className="zm-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '11px' }}>
            <h2 style={{ margin: 0, fontSize: '1.04rem', fontWeight: 900, color: '#241810' }}>
              三維科學和數排盤設定
            </h2>
            <button
              type="button"
              className="zm-btn-soft"
              style={{ padding: '5px 11px', fontSize: '0.75rem' }}
              onClick={() => setShowBirthForm((v) => !v)}
            >
              {showBirthForm ? '收合生辰欄' : '修改／新增生辰'}
            </button>
          </div>

          {profiles.length > 0 && (
            <div className="zm-pill-bar">
              {profiles.map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  className={`zm-pill${pf.id === activeProfileId ? ' active' : ''}`}
                  onClick={() => handleSwitchProfile(pf)}
                >
                  {pf.name}（{pf.year}/{pf.month}/{pf.day}・{pf.gender === 'male' ? '男' : '女'}）
                </button>
              ))}
            </div>
          )}

          {!showBirthForm && (
            <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '9px', padding: '9px 12px', marginBottom: '12px', fontSize: '0.82rem', color: '#241810', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <span>
                <strong>目前排盤生辰：</strong>
                {pName || '本命檔案'}（國曆 {bYear}/{bMonth}/{safeSolarDay}・{SHICHEN_OPTIONS[bShichen]?.label.split(' ')[0]}・{bGender === 'male' ? '乾造' : '坤造'}）
              </span>
              <span style={{ fontSize: '0.74rem', color: '#24613B', fontWeight: 700 }}>與免費八字自動同步</span>
            </div>
          )}

          <form onSubmit={handleRunSystem}>
            {showBirthForm && (
              <div style={{ background: '#FFFDF8', border: '1.2px dashed rgba(168,124,50,0.55)', borderRadius: '10px', padding: '12px 11px', marginBottom: '13px' }}>
                <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#4A3528', marginBottom: '8px' }}>
                  第一步｜設定本命生辰
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '8px', marginBottom: '9px' }}>
                  <input
                    type="text"
                    className="zm-input"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="稱呼（選填，如：自己）"
                  />
                  <select className="zm-select" value={bGender} onChange={(e) => setBGender(e.target.value)}>
                    <option value="female">女命（坤造）</option>
                    <option value="male">男命（乾造）</option>
                  </select>
                </div>

                <div className="zm-calmode-row">
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4A3528' }}>輸入曆法（陰陽曆自動轉換）</span>
                  <div className="zm-calmode-pills">
                    <button type="button" className={`zm-calmode-btn${calMode === 'solar' ? ' active' : ''}`} onClick={() => handleSwitchCalMode('solar')}>
                      陽曆（國曆）
                    </button>
                    <button type="button" className={`zm-calmode-btn${calMode === 'lunar' ? ' active' : ''}`} onClick={() => handleSwitchCalMode('lunar')}>
                      陰曆（農曆）
                    </button>
                  </div>
                </div>

                {calMode === 'solar' ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '7px', marginBottom: '8px' }}>
                    <select className="zm-select" value={bYear} onChange={(e) => handleSolarChange(Number(e.target.value), bMonth, safeSolarDay)}>
                      {Array.from({ length: 110 }, (_, i) => 2026 - i).map((y) => <option key={y} value={y}>{y} 年</option>)}
                    </select>
                    <select className="zm-select" value={bMonth} onChange={(e) => handleSolarChange(bYear, Number(e.target.value), safeSolarDay)}>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m} 月</option>)}
                    </select>
                    <select className="zm-select" value={safeSolarDay} onChange={(e) => handleSolarChange(bYear, bMonth, Number(e.target.value))}>
                      {Array.from({ length: daysInBirthMonth }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d} 日</option>)}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '7px', marginBottom: '8px' }}>
                    <select className="zm-select" value={lYear} onChange={(e) => handleLunarChange(Number(e.target.value), activeLunarMonthObj.key, lDay)}>
                      {Array.from({ length: 110 }, (_, i) => 2026 - i).map((y) => <option key={y} value={y}>農曆 {y} 年</option>)}
                    </select>
                    <select className="zm-select" value={activeLunarMonthObj.key} onChange={(e) => handleLunarChange(lYear, e.target.value, lDay)}>
                      {lunarYearData.months.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
                    </select>
                    <select className="zm-select" value={Math.min(lDay, activeLunarMonthObj.days)} onChange={(e) => handleLunarChange(lYear, activeLunarMonthObj.key, Number(e.target.value))}>
                      {Array.from({ length: activeLunarMonthObj.days }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{LUNAR_DAYS_CN[d - 1]}</option>)}
                    </select>
                  </div>
                )}

                {mounted && (
                  <div style={{ background: '#F7F1E6', borderRadius: '7px', padding: '7px 10px', marginBottom: '8px', fontSize: '0.8rem', textAlign: 'center', color: '#241810' }}>
                    {calMode === 'solar' ? (
                      <>自動換算陰曆：<strong>{liveLunarPreview.lunarYear} 年 {liveLunarPreview.monthLabel}{liveLunarPreview.dayLabel}</strong></>
                    ) : (
                      <>自動換算陽曆：<strong>{bYear} 年 {bMonth} 月 {safeSolarDay} 日</strong></>
                    )}
                  </div>
                )}

                <select className="zm-select" value={bShichen} onChange={(e) => setBShichen(Number(e.target.value))}>
                  {SHICHEN_OPTIONS.map((opt, idx) => <option key={opt.label} value={idx}>{opt.label}</option>)}
                </select>
              </div>
            )}

            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#4A3528', marginBottom: '7px' }}>
              選擇與您切身相關的真實數字類別：
            </div>
            <div className="zm-type-grid" role="tablist" aria-label="切身數字類別">
              {PERSONAL_NUMBER_TYPES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`zm-type-btn${numberType === t.key ? ' active' : ''}`}
                  onClick={() => setNumberType(t.key)}
                >
                  {t.short}
                </button>
              ))}
            </div>

            <div style={{ background: '#F7F1E6', borderLeft: '3.5px solid #9A3426', borderRadius: '8px', padding: '8px 11px', marginBottom: '10px', fontSize: '0.8rem', color: '#4A3528', lineHeight: 1.62 }}>
              <strong>{activeTypeObj.label}：</strong>{activeTypeObj.desc}
            </div>

            <input
              type="text"
              inputMode="numeric"
              className="zm-input zm-input-digits"
              value={digitsInput}
              onChange={(e) => setDigitsInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 24))}
              placeholder={activeTypeObj.placeholder}
            />

            {savedNumbers.length > 0 && (
              <div style={{ marginTop: '9px' }}>
                <div style={{ fontSize: '0.75rem', color: '#6E6258', marginBottom: '5px' }}>
                  已記憶之切身數字（點擊可快速切換比對不同號碼）：
                </div>
                <div className="zm-pill-bar" style={{ marginBottom: 0 }}>
                  {savedNumbers.map((entry) => {
                    const isCur = activeSetup?.digits === entry.digits && activeSetup?.numberType === entry.type;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        className={`zm-pill${isCur ? ' active' : ''}`}
                        onClick={() => handleQuickSwitchNumber(entry)}
                      >
                        <span>{entry.label}</span>
                        <span
                          role="button"
                          aria-label="移除"
                          onClick={(e) => { e.stopPropagation(); handleRemoveSavedNumber(entry.id); }}
                          style={{ marginLeft: '2px', opacity: 0.75, fontSize: '0.7rem' }}
                        >
                          ✕
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button type="submit" className="zm-btn-primary" style={{ marginTop: '12px' }}>
              啟動三維科學和數排盤
            </button>
          </form>
        </div>

        {/* ====================== 排盤結果區 ====================== */}
        {systemData && report && (
          <div id="zimo-result-top" style={{ scrollMarginTop: '72px' }}>
            {/* 視覺總覽區：未付費僅展示基礎四柱、公開洛書框架與公開萬年曆干支，嚴格隱藏一切核心答案 */}
            <div className="zm-panel">
              <div style={{ background: '#F7F1E6', borderRadius: '9px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.82rem', color: '#241810', lineHeight: 1.72 }}>
                <div>
                  <strong>本命四柱：</strong>
                  {systemData.bazi.pillars.map((p) => (
                    <span key={p.label} style={{ marginRight: '8px', fontWeight: 800 }}>
                      <span style={{ color: ELEMENT_COLOR[p.stemEl] }}>{p.stem}</span>
                      <span style={{ color: ELEMENT_COLOR[p.branchEl] }}>{p.branch}</span>
                    </span>
                  ))}
                  <span>｜日主 <strong style={{ color: ELEMENT_COLOR[systemData.bazi.dayMasterEl] }}>{systemData.bazi.dayMaster}{systemData.bazi.dayMasterEl}</strong></span>
                </div>
                <div>
                  <strong>受測數字：</strong>【{systemData.numberAnalysis.typeMeta.label}】{systemData.numberAnalysis.cleanDigits}
                  <span style={{ marginLeft: '8px', color: '#855E1E', fontWeight: 700 }}>
                    所屬大運：{systemData.yearAnalysis.activeDayun.pillar}（{systemData.yearAnalysis.activeDayun.age}）
                  </span>
                </div>
              </div>

              {/* 深色金邊總定調橫幅（未付費嚴格不洩漏分數、判語與方向） */}
              <div style={{ background: 'linear-gradient(180deg, #523A2B 0%, #38261B 100%)', color: '#FCF7EE', borderRadius: '11px', padding: '15px 14px', textAlign: 'center', marginBottom: '14px', border: '1.4px solid #C29543' }}>
                {isTargetYearUnlocked ? (
                  <>
                    <div style={{ fontSize: '0.78rem', color: '#E5C686', letterSpacing: '1.2px' }}>
                      {targetYear} 年度三維科學和數總定調
                    </div>
                    <div style={{ fontSize: '1.36rem', fontWeight: 900, color: '#FCE6A6', letterSpacing: '1.6px', marginTop: '5px' }}>
                      {report.masterDirection}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', fontSize: '0.84rem', color: '#F2DFB8', marginTop: '8px' }}>
                      <div>年度萬年曆均分 <strong>{systemData.yearAnalysis.avgScore} 分</strong></div>
                      <div>{systemData.yearAnalysis.yearSynergy.principleLabel}・<strong>{systemData.yearAnalysis.yearSynergy.replaceVerdict.badge}</strong></div>
                    </div>
                  </>
                ) : isAnyUnlocked ? (
                  <>
                    <div style={{ fontSize: '0.78rem', color: '#E5C686', letterSpacing: '1.2px' }}>
                      切身數字長期五行定調（{targetYear} 年度流月待升階）
                    </div>
                    <div style={{ fontSize: '1.26rem', fontWeight: 900, color: '#FCE6A6', letterSpacing: '1.4px', marginTop: '5px' }}>
                      {systemData.yearAnalysis.yearSynergy.replaceVerdict.badge}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#F2DFB8', marginTop: '7px' }}>
                      {systemData.yearAnalysis.yearSynergy.principleLabel}（評分 <strong>{systemData.yearAnalysis.yearSynergy.score} 分</strong>）
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '0.76rem', color: '#E5C686', letterSpacing: '1.2px' }}>
                      三維科學和數精密演算已完成
                    </div>
                    <div style={{ fontSize: '1.24rem', fontWeight: 900, color: '#FCE6A6', letterSpacing: '1.4px', marginTop: '5px' }}>
                      專屬五行生剋結論・靜待解鎖
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#F2DFB8', marginTop: '7px', lineHeight: 1.6 }}>
                      解鎖後立即揭曉是否需要更換、五行生剋原理、本命性格與全年萬年曆詳批
                    </div>
                  </>
                )}
              </div>

              {/* 圖盤一：洛書九宮方位與五行生剋定位盤（保留九宮格・零公式外洩・未付費上鎖） */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#241810', marginBottom: '8px' }}>
                  一、洛書九宮方位・五行生剋定位盤
                </div>
                <ScientificLuoshuBoard
                  numberAnalysis={systemData.numberAnalysis}
                  synergy={systemData.yearAnalysis.yearSynergy}
                  isUnlocked={isAnyUnlocked}
                />

                {isAnyUnlocked && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowAudit((v) => !v)}
                      style={{ width: '100%', marginTop: '9px', padding: '9px 12px', background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, color: '#4A3528', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span>展開客觀結構統計摘要</span>
                      <span>{showAudit ? '收合' : '展開'}</span>
                    </button>
                    {showAudit && (
                      <div style={{ marginTop: '7px', background: '#FFFDF9', border: '1px dashed rgba(140,106,62,0.45)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.8rem', color: '#2B1F17', lineHeight: 1.82 }}>
                        {report.structureAudit.map((line, i) => <div key={i}>・{line}</div>)}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* 圖盤二：公開萬年曆・十二流月定位盤（未解鎖時只顯示干支與節氣框架） */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#241810' }}>
                      二、公開萬年曆・十二流月定位盤
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#855E1E', fontWeight: 700, marginTop: '2px' }}>
                      {accessWindow.label}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="zm-btn-soft"
                      style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                      onClick={() => setTargetYear((y) => Math.max(activeSetup.birthYear, y - 1))}
                    >
                      前一年
                    </button>
                    <select
                      className="zm-select"
                      style={{ width: 'auto', minHeight: '34px', padding: '3px 9px', fontSize: '0.82rem' }}
                      value={targetYear}
                      onChange={(e) => setTargetYear(Number(e.target.value))}
                    >
                      {yearOptions.map((y) => {
                        const allowed = isYearAllowedByTier(y, effectivePlanKey, currentYear, activeSetup.birthYear);
                        return (
                          <option key={y} value={y}>
                            {y} 年{y === currentYear ? '（今年）' : ''}{isAnyUnlocked && !allowed ? '（需升階）' : ''}
                          </option>
                        );
                      })}
                    </select>
                    <button
                      type="button"
                      className="zm-btn-soft"
                      style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                      onClick={() => setTargetYear((y) => Math.min(2090, y + 1))}
                    >
                      後一年
                    </button>
                  </div>
                </div>

                {/* 歷史回溯／未來前瞻快捷切換按鈕 */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '9px' }}>
                  {[
                    { label: `回溯前年 (${currentYear - 2})`, y: currentYear - 2 },
                    { label: `回溯去年 (${currentYear - 1})`, y: currentYear - 1 },
                    { label: `今年 (${currentYear})`, y: currentYear },
                    { label: `明年 (${currentYear + 1})`, y: currentYear + 1 },
                    { label: `後年 (${currentYear + 2})`, y: currentYear + 2 },
                  ].map((item) => (
                    <button
                      key={item.y}
                      type="button"
                      className={`zm-pill${targetYear === item.y ? ' active' : ''}`}
                      style={{ fontSize: '0.74rem', padding: '5px 10px' }}
                      onClick={() => setTargetYear(item.y)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <PerpetualTwelveMonthsBoard
                  yearAnalysis={systemData.yearAnalysis}
                  selectedMonthIdx={selectedMonthIdx}
                  onSelectMonth={(idx) => setSelectedMonthIdx(idx)}
                  isLockedYear={!isTargetYearUnlocked}
                />
              </div>

              {/* 圖盤三：三維五行動態平衡儀表板（未解鎖時顯示上鎖預覽） */}
              <div>
                <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#241810', marginBottom: '8px' }}>
                  三、當月五行平衡與動態扶抑儀表板（{targetYear} 年 {report.activeMonth.monthLabel}）
                </div>
                <ThreeDimElementDashboard
                  fuyi={report.activeMonth.fuyi}
                  synergy={report.activeMonth.synergy}
                  labelPrefix={`${targetYear} 年 ${report.activeMonth.monthLabel}（${report.activeMonth.pillar}）`}
                  isUnlocked={isTargetYearUnlocked}
                />
              </div>

              {/* 商業把關：分享連結與 9:16 宣紙分享圖卡嚴格限定「付費解鎖後」才會顯示 */}
              {isTargetYearUnlocked ? (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed rgba(140,106,62,0.34)' }}>
                  <div className="zm-share-grid">
                    <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '10px 6px' }} onClick={handleCopyShareLink}>
                      複製解盤分享連結
                    </button>
                    <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '10px 6px' }} onClick={handleNativeShare}>
                      分享給親友
                    </button>
                  </div>
                  <button
                    type="button"
                    className="zm-btn-soft"
                    style={{ width: '100%', marginTop: '8px', padding: '10px 8px', background: '#FFF8EA', borderColor: '#B68A3E', color: '#241810' }}
                    disabled={cardBusy}
                    onClick={handleDownloadCard}
                  >
                    {cardBusy ? '正在繪製宣紙全維圖卡...' : '下載 9:16 宣紙萬年曆與九宮定位分享圖卡'}
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed rgba(140,106,62,0.34)', textAlign: 'center' }}>
                  <button
                    type="button"
                    className="zm-btn-primary"
                    onClick={() => scrollToUpgradeBox(isAnyUnlocked ? 'lifetime' : 'year')}
                  >
                    {isAnyUnlocked ? '升級解鎖此年度與專屬分享圖卡' : '立即解鎖完整詳批與專屬分享圖卡'}
                  </button>
                  <div style={{ fontSize: '0.75rem', color: '#6E6258', marginTop: '6px' }}>
                    ※ 9:16 宣紙萬年曆與九宮定位分享圖卡為付費解鎖貴賓專屬權益
                  </div>
                </div>
              )}
            </div>

            {/* ====================== 權限門檻提示（已付低階但切換至超限年份） ====================== */}
            {isAnyUnlocked && !isTargetYearUnlocked && (
              <div className="zm-panel" style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F7ECDA 100%)', border: '1.6px solid #9A3426', textAlign: 'center' }}>
                <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.75rem', fontWeight: 700, marginBottom: '7px' }}>
                  萬年曆階梯權限提示
                </span>
                <h3 style={{ margin: '0 0 7px 0', fontSize: '1.08rem', fontWeight: 900, color: '#241810' }}>
                  {targetYear} 年度完整萬年曆詳批需升級權限查看
                </h3>
                <p style={{ margin: '0 0 13px 0', fontSize: '0.86rem', color: '#4A3528', lineHeight: 1.78, textWrap: 'balance' }}>
                  您目前的方案為「<strong>{accessWindow.shortLabel}</strong>」（可完整檢視 {accessWindow.minYear} 至 {accessWindow.maxYear} 年）。升級至「<strong>終身全盤萬年曆（NT$ 8,880）</strong>」即可永久開放一生跨大運全年度、全月份與任意日期擇日。
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                  <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '10px 6px' }} onClick={() => setTargetYear(currentYear)}>
                    切回今年（{currentYear}）查看
                  </button>
                  <button type="button" className="zm-btn-primary" style={{ minHeight: '42px', fontSize: '0.86rem' }} onClick={() => scrollToUpgradeBox('lifetime')}>
                    升級終身全盤萬年曆
                  </button>
                </div>
              </div>
            )}

            {/* ====================== 付費解鎖後：完整六大權威詳批模組 ====================== */}
            {isTargetYearUnlocked && (
              <div>
                {/* 模組壹：核心結論 — 五行生剋／互補平衡原理 × 是否更換 × 具體影響 */}
                {(() => {
                  const rv = report.numberStructureReport.replaceVerdict;
                  const st = report.numberStructureReport.scientificStats;
                  return (
                    <div className="zm-panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                        <h3 className="zm-sec-title" style={{ margin: 0 }}>
                          壹、核心結論：五行生剋原理與是否更換
                        </h3>
                        <button type="button" className="zm-btn-soft" onClick={handleCopyFullReport}>複製完整詳盤底稿</button>
                      </div>

                      {/* 醒目大字結論卡（明確標註五行生剋／互補原理） */}
                      <div style={{ background: rv.bg, border: `1.8px solid ${rv.border}`, borderRadius: '11px', padding: '15px 14px', marginBottom: '13px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                          <span style={{ display: 'inline-block', padding: '3px 11px', borderRadius: '14px', background: rv.color, color: '#FCF9F3', fontSize: '0.79rem', fontWeight: 800, letterSpacing: '0.5px' }}>
                            {rv.badge}
                          </span>
                          <span style={{ fontSize: '0.96rem', fontWeight: 900, color: rv.color }}>
                            綜合評分 {systemData.yearAnalysis.yearSynergy.score} 分
                          </span>
                        </div>

                        {/* 五行生剋原理獨立醒目標籤條 */}
                        <div style={{ display: 'inline-block', padding: '4px 11px', borderRadius: '8px', background: 'rgba(255,255,255,0.85)', border: `1.2px solid ${rv.border}`, color: rv.color, fontSize: '0.84rem', fontWeight: 900, marginBottom: '9px' }}>
                          {rv.principleBadge}
                        </div>

                        <div style={{ fontSize: '1.08rem', fontWeight: 900, color: '#241810', lineHeight: 1.48, marginBottom: '7px' }}>
                          {rv.title}
                        </div>
                        <p className="zm-body" style={{ margin: 0, color: '#2B1F17' }}>
                          {rv.desc}
                        </p>
                      </div>

                      {/* 具體幫助或警示面向 */}
                      <div style={{ fontSize: '0.94rem', fontWeight: 900, color: '#241810', marginBottom: '8px' }}>
                        這組【{systemData.numberAnalysis.typeMeta.label}】在生活中的具體影響：
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginBottom: '12px' }}>
                        {report.numberStructureReport.helpAreas.map((area, i) => (
                          <div
                            key={i}
                            style={{
                              background: '#FFFDF9',
                              border: '1px solid rgba(140,106,62,0.34)',
                              borderLeft: `4px solid ${rv.code === 'replace' ? '#9A3426' : '#24613B'}`,
                              borderRadius: '9px',
                              padding: '12px 13px',
                            }}
                          >
                            <div style={{ fontSize: '0.94rem', fontWeight: 800, color: rv.code === 'replace' ? '#9A3426' : '#1E5A34', marginBottom: '4px' }}>
                              {area.title}
                            </div>
                            <div className="zm-body">{area.desc}</div>
                          </div>
                        ))}
                        <div style={{ background: '#FFF9F0', border: '1px solid rgba(182,138,62,0.42)', borderLeft: '4px solid #855E1E', borderRadius: '9px', padding: '12px 13px' }}>
                          <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>
                            紫墨老師實務提醒
                          </div>
                          <div className="zm-body">{report.numberStructureReport.watchOutPoint}</div>
                        </div>
                      </div>

                      {/* 客觀結構統計 4 格數據儀表（零公式外洩） */}
                      {st && (
                        <div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#4A3528', marginBottom: '4px' }}>
                            客觀結構統計指標（受測長度 {st.sampleLength} 碼）
                          </div>
                          <div className="zm-stats-4">
                            <div className="zm-stat-tile">
                              <div style={{ fontSize: '0.72rem', color: '#6E6258' }}>陰陽均衡度</div>
                              <div style={{ fontSize: '1.18rem', fontWeight: 900, color: '#241810', marginTop: '2px' }}>{st.yinYangBalance}%</div>
                              <div style={{ fontSize: '0.68rem', color: '#855E1E' }}>陽{st.oddPct}%：陰{st.evenPct}%</div>
                            </div>
                            <div className="zm-stat-tile">
                              <div style={{ fontSize: '0.72rem', color: '#6E6258' }}>五行覆蓋率</div>
                              <div style={{ fontSize: '1.18rem', fontWeight: 900, color: '#241810', marginTop: '2px' }}>{st.elCoveragePct}%</div>
                              <div style={{ fontSize: '0.68rem', color: '#855E1E' }}>涵蓋 {st.coveredElCount}/5 行</div>
                            </div>
                            <div className="zm-stat-tile">
                              <div style={{ fontSize: '0.72rem', color: '#6E6258' }}>九宮方位覆蓋</div>
                              <div style={{ fontSize: '1.18rem', fontWeight: 900, color: '#241810', marginTop: '2px' }}>{st.palaceCoveragePct}%</div>
                              <div style={{ fontSize: '0.68rem', color: '#855E1E' }}>涵蓋 {st.activePalaceCount}/9 宮</div>
                            </div>
                            <div className="zm-stat-tile">
                              <div style={{ fontSize: '0.72rem', color: '#6E6258' }}>結構穩定係數</div>
                              <div style={{ fontSize: '1.18rem', fontWeight: 900, color: '#24613B', marginTop: '2px' }}>{st.stabilityIndex} 分</div>
                              <div style={{ fontSize: '0.68rem', color: '#855E1E' }}>綜合結構參考</div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="zm-body" style={{ background: '#F7F1E6', borderRadius: '9px', padding: '12px 13px', marginTop: '6px' }}>
                        <p style={{ margin: '0 0 8px 0' }}>{report.numberStructureReport.palaceBody}</p>
                        <p style={{ margin: 0 }}>{report.numberStructureReport.sceneImpact}</p>
                      </div>
                    </div>
                  );
                })()}

                {/* 模組貳：【全新重點】本命性格特點與心性深度解析 */}
                {report.personalityProfile && (
                  <div className="zm-panel">
                    <h3 className="zm-sec-title">貳、本命性格特點與心性深度解析</h3>

                    <div style={{ background: 'linear-gradient(180deg, #FFFDF8 0%, #F7EFE2 100%)', border: '1.3px solid #C29543', borderRadius: '10px', padding: '13px 14px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '1.04rem', fontWeight: 900, color: '#241810', marginBottom: '7px' }}>
                        {report.personalityProfile.headline}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                        {report.personalityProfile.keywords.map((kw) => (
                          <span key={kw} style={{ fontSize: '0.76rem', fontWeight: 800, padding: '3px 10px', borderRadius: '12px', background: '#4A3528', color: '#FCE6A6' }}>
                            {kw}
                          </span>
                        ))}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#6B4812', fontWeight: 700, lineHeight: 1.65 }}>
                        {report.personalityProfile.climateNote}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '9px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#241810', marginBottom: '4px' }}>一、核心性格底蘊</div>
                        <div className="zm-body">{report.personalityProfile.coreTrait}</div>
                      </div>
                      <div style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '9px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#1E5A34', marginBottom: '4px' }}>二、天生優勢與致勝舞台</div>
                        <div className="zm-body">{report.personalityProfile.strengths}</div>
                      </div>
                      <div style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '9px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#855E1E', marginBottom: '4px' }}>三、人際互動與情感特質</div>
                        <div className="zm-body">{report.personalityProfile.interpersonal}</div>
                      </div>
                      <div style={{ background: '#FFF9F0', border: '1px solid rgba(182,138,62,0.42)', borderRadius: '9px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#9A3426', marginBottom: '4px' }}>四、須提防的內在盲點</div>
                        <div className="zm-body">{report.personalityProfile.blindSpot}</div>
                      </div>
                      <div style={{ background: '#F7F1E6', borderLeft: '4px solid #9A3426', borderRadius: '9px', padding: '12px 14px' }}>
                        <div style={{ fontSize: '0.92rem', fontWeight: 900, color: '#4A3528', marginBottom: '4px' }}>五、這組切身數字對您心性的影響</div>
                        <div className="zm-body">{report.personalityProfile.numberInteraction}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 模組參：五行通關調頻解法 */}
                <div className="zm-panel">
                  <h3 className="zm-sec-title">參、五行通關調頻解法</h3>
                  <p className="zm-body" style={{ margin: '0 0 11px 0' }}>
                    {report.scientificSolution.logic}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '9px', flexWrap: 'wrap', padding: '11px', background: '#FFFDF9', border: '1.2px solid rgba(140,106,62,0.36)', borderRadius: '9px', fontSize: '0.88rem', fontWeight: 700, marginBottom: '11px' }}>
                    <span>長期建議通關正色：</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '4px 12px', borderRadius: '16px', background: ELEMENT_BG[report.scientificSolution.bridgeEl], border: `1.2px solid ${ELEMENT_COLOR[report.scientificSolution.bridgeEl]}`, fontWeight: 800, color: ELEMENT_COLOR[report.scientificSolution.bridgeEl] }}>
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: FIVE_COLOR_INFO[report.scientificSolution.bridgeEl]?.hex || '#B68A3E' }} />
                      {FIVE_COLOR_INFO[report.scientificSolution.bridgeEl]?.name}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '11px' }}>
                    {report.scientificSolution.steps.map((st, idx) => (
                      <div key={idx} className="zm-body" style={{ background: '#F7F1E6', borderRadius: '9px', padding: '10px 13px' }}>
                        {st}
                      </div>
                    ))}
                  </div>

                  <div style={{ background: '#FFF8EA', border: '1px dashed #B68A3E', borderRadius: '9px', padding: '10px 13px', fontSize: '0.84rem', color: '#4A3528', lineHeight: 1.75 }}>
                    <strong>【換號自測提醒】</strong>{report.scientificSolution.selfTestTip}
                  </div>
                </div>

                {/* 模組肆：一生八步大運完整五行生剋 × 動態五行扶抑詳解 */}
                <div className="zm-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                    <h3 className="zm-sec-title" style={{ margin: 0 }}>
                      肆、一生八步大運・五行生剋與動態扶抑
                    </h3>
                    <span style={{ fontSize: '0.75rem', color: '#855E1E', fontWeight: 700 }}>點擊切換各步十年大運</span>
                  </div>

                  <p className="zm-body" style={{ margin: '0 0 7px 0' }}>
                    {report.lifetimeDayunOverview.summary}
                  </p>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.88rem', color: '#9A3426', fontWeight: 800, lineHeight: 1.75 }}>
                    {report.lifetimeDayunOverview.currentFocus}
                  </p>

                  <div className="zm-dy-grid">
                    {systemData.lifetimeDayun.map((dy) => {
                      const isSel = selectedDayunIdx === dy.index;
                      return (
                        <button
                          key={dy.index}
                          type="button"
                          className={`zm-dy-btn${isSel ? ' active' : ''}`}
                          onClick={() => setSelectedDayunIdx(dy.index)}
                        >
                          <div style={{ fontSize: '0.66rem', opacity: isSel ? 0.9 : 0.72 }}>{dy.age}</div>
                          <div style={{ fontSize: '1.02rem', fontWeight: 900, margin: '2px 0' }}>{dy.pillar}</div>
                          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: isSel ? '#FCE6A6' : (dy.score >= 82 ? '#24613B' : dy.score >= 73 ? '#855E1E' : '#9A3426') }}>
                            {dy.score}分{dy.isCurrent ? '・現' : ''}
                          </div>
                          <div style={{ fontSize: '0.62rem', opacity: 0.85, marginTop: '1px' }}>
                            喜{dy.primaryNeedEl}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeDayunDetail && (
                    <div style={{ background: '#F7F1E6', border: '1.3px solid #C29543', borderRadius: '10px', padding: '14px 13px', marginTop: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '1.02rem', color: '#241810' }}>
                          【{activeDayunDetail.pillar} 大運】{activeDayunDetail.age}（西元 {activeDayunDetail.yearsRange} 年）
                        </strong>
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, padding: '3px 10px', borderRadius: '12px', background: '#4A3528', color: '#FCE6A6' }}>
                          {activeDayunDetail.score} 分・{activeDayunDetail.decadeTag}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px', fontSize: '0.76rem', fontWeight: 700 }}>
                        <span style={{ padding: '3px 9px', borderRadius: '8px', background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.4)', color: '#4A3528' }}>
                          {activeDayunDetail.shengKeLabel}
                        </span>
                        <span style={{ padding: '3px 9px', borderRadius: '8px', background: '#9A3426', color: '#FCF9F3' }}>
                          {activeDayunDetail.fuyiMode}
                        </span>
                        <span style={{ padding: '3px 9px', borderRadius: '8px', background: '#24613B', color: '#FCF9F3' }}>
                          喜{activeDayunDetail.primaryNeedEl}輔{activeDayunDetail.secondaryNeedEl}
                        </span>
                      </div>

                      <div className="zm-body" style={{ marginBottom: '9px' }}>
                        <strong style={{ color: '#855E1E' }}>【傳統五行生剋說明】</strong>
                        {activeDayunDetail.shengKeExplain}
                      </div>
                      <div className="zm-body" style={{ background: '#FFFDF9', borderRadius: '8px', padding: '10px 12px', marginBottom: '11px' }}>
                        <strong style={{ color: '#9A3426' }}>【進階動態五行扶抑說明】</strong>
                        {activeDayunDetail.fuyiExplain}
                      </div>

                      <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#4A3528', marginBottom: '5px' }}>
                        此十年逐年流年五行生剋與扶抑速覽（點擊年份可連動上方萬年曆）：
                      </div>
                      <div className="zm-ln-grid">
                        {activeDayunDetail.liunianSummaries.map((ln) => {
                          const allowed = isYearAllowedByTier(ln.year, effectivePlanKey, currentYear, activeSetup.birthYear);
                          const isCurTarget = ln.year === targetYear;
                          return (
                            <button
                              key={ln.year}
                              type="button"
                              className={`zm-ln-tile${isCurTarget ? ' active' : ''}`}
                              onClick={() => setTargetYear(ln.year)}
                            >
                              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: ln.year === currentYear ? '#9A3426' : '#6E6258' }}>
                                {ln.year}（{ln.age}歲）
                              </div>
                              <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#241810', margin: '2px 0' }}>
                                {ln.pillar} ・ <span style={{ color: ln.score >= 82 ? '#24613B' : ln.score >= 73 ? '#855E1E' : '#9A3426' }}>{ln.score}分</span>
                              </div>
                              <div style={{ fontSize: '0.68rem', color: '#4A3528', fontWeight: 700 }}>{ln.shengKeShort}</div>
                              <div style={{ fontSize: '0.68rem', color: '#855E1E', fontWeight: 800 }}>{ln.fuyiShort}</div>
                              {!allowed && (
                                <div style={{ fontSize: '0.6rem', color: '#9A3426', marginTop: '2px' }}>需升級查月運</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 模組伍：公開萬年曆年度總覽 × 選定流月「抉擇・事業・財運・感情」四維深度詳批 */}
                <div className="zm-panel">
                  <h3 className="zm-sec-title">伍、{report.yearOverview.title}</h3>
                  <div style={{ background: '#FFF8EA', border: '1px solid rgba(182,138,62,0.5)', borderRadius: '8px', padding: '9px 12px', fontSize: '0.82rem', color: '#6B4812', fontWeight: 700, marginBottom: '10px', lineHeight: 1.68 }}>
                    {report.yearOverview.modeHint}
                  </div>
                  <p className="zm-body" style={{ margin: '0 0 8px 0' }}>
                    {report.baziDynamicOverview.yearShengKe}
                  </p>
                  <p className="zm-body" style={{ margin: '0 0 8px 0' }}>
                    {report.yearOverview.summary}
                  </p>
                  <p style={{ margin: '0 0 14px 0', fontSize: '0.83rem', color: '#5C534B', lineHeight: 1.72 }}>
                    {report.yearOverview.interactionsNote}
                  </p>

                  {/* 選定流月四維一體詳批標題卡 */}
                  <div style={{ background: 'linear-gradient(180deg, #563E2E 0%, #3A281D 100%)', color: '#FCF7EE', borderRadius: '10px', padding: '13px 14px', marginBottom: '11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '0.74rem', color: '#E5C686' }}>目前深度拆解流月（點上方萬年曆可切換任意月份）</div>
                      <div style={{ fontSize: '1.08rem', fontWeight: 900, color: '#FCE6A6', marginTop: '3px' }}>
                        {report.monthlyFourDomains.monthTitle}
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#F2DFB8', marginTop: '2px' }}>
                        {report.monthlyFourDomains.monthTheme}
                      </div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', border: '1px solid #C29543', borderRadius: '9px', padding: '6px 14px' }}>
                      <div style={{ fontSize: '1.38rem', fontWeight: 900, color: '#FCE6A6', lineHeight: 1.1 }}>
                        {report.monthlyFourDomains.overallScore} 分
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#F2DFB8' }}>{report.monthlyFourDomains.badge}</div>
                    </div>
                  </div>

                  <div className="zm-body" style={{ background: '#F7F1E6', borderRadius: '9px', padding: '11px 13px', marginBottom: '13px' }}>
                    {report.monthlyFourDomains.fuyiSummary}
                  </div>

                  {/* 四維一體（抉擇・事業・財運・感情）逐塊大氣詳解 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '14px' }}>
                    {report.monthlyFourDomains.domains.map((dm) => (
                      <div key={dm.key} style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.36)', borderRadius: '10px', padding: '14px 14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                          <strong style={{ fontSize: '1rem', color: '#241810' }}>{dm.title}</strong>
                          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: dm.score >= 82 ? '#24613B' : dm.score >= 73 ? '#855E1E' : '#9A3426' }}>
                            {dm.score} 分・{dm.tag}
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '7px', background: '#E9DFCE', borderRadius: '4px', overflow: 'hidden', marginBottom: '10px' }}>
                          <div style={{ width: `${dm.score}%`, height: '100%', background: getScoreBarColor(dm.score), borderRadius: '4px' }} />
                        </div>
                        <div className="zm-body" style={{ whiteSpace: 'pre-line' }}>
                          {dm.body}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 本月落地行動清單 */}
                  <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.32)', borderRadius: '9px', padding: '12px 14px' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#9A3426', marginBottom: '6px' }}>
                      本月四維落地檢核清單
                    </div>
                    <div className="zm-body" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {report.monthlyFourDomains.monthActionChecklist.map((line, i) => (
                        <div key={i}>{i + 1}. {line}</div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 模組陸：萬年曆指定日期擇日檢核 */}
                <div className="zm-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '11px' }}>
                    <div>
                      <h3 className="zm-sec-title" style={{ margin: 0 }}>
                        陸、萬年曆指定日期・日課擇日檢核
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: '#6E6258', marginTop: '3px' }}>
                        簽約、開工、重要談判或約會前，即時驗算該日吉凶與專屬黃道吉時
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#855E1E' }}>{targetYear}年</span>
                      <select
                        className="zm-select"
                        style={{ width: 'auto', minHeight: '36px', padding: '4px 9px', fontSize: '0.82rem' }}
                        value={pickMonth}
                        onChange={(e) => {
                          const nm = Number(e.target.value);
                          setPickMonth(nm);
                          const maxD = new Date(targetYear, nm, 0).getDate();
                          if (pickDay > maxD) setPickDay(maxD);
                        }}
                      >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m} 月</option>)}
                      </select>
                      <select
                        className="zm-select"
                        style={{ width: 'auto', minHeight: '36px', padding: '4px 9px', fontSize: '0.82rem' }}
                        value={Math.min(pickDay, daysInPickMonth)}
                        onChange={(e) => setPickDay(Number(e.target.value))}
                      >
                        {Array.from({ length: daysInPickMonth }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d} 日</option>)}
                      </select>
                    </div>
                  </div>

                  {pickedDateAnalysis && (
                    <div className="zm-body" style={{ background: '#F7F1E6', border: '1.2px solid #C29543', borderRadius: '10px', padding: '13px 14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '7px' }}>
                        <div>
                          <strong style={{ color: '#241810', fontSize: '0.96rem' }}>{pickedDateAnalysis.dateStr}</strong>
                          <span style={{ marginLeft: '7px', fontSize: '0.8rem', color: '#855E1E', fontWeight: 700 }}>
                            {pickedDateAnalysis.lunarStr}｜{pickedDateAnalysis.dayPillar}日（{pickedDateAnalysis.jianChu?.name}日）
                          </span>
                        </div>
                        <span style={{ fontSize: '0.86rem', fontWeight: 900, padding: '3px 11px', borderRadius: '12px', background: pickedDateAnalysis.dayScore >= 82 ? '#24613B' : pickedDateAnalysis.dayScore >= 72 ? '#855E1E' : '#9A3426', color: '#FCF9F3' }}>
                          {pickedDateAnalysis.dayScore} 分
                        </span>
                      </div>
                      <div style={{ fontWeight: 900, color: '#9A3426', fontSize: '0.94rem', marginBottom: '6px' }}>
                        日課定調：{pickedDateAnalysis.dayVerdict}
                      </div>
                      <div><strong>當日動態扶抑：</strong>{pickedDateAnalysis.fuyi.fuyiMode}（喜【{pickedDateAnalysis.fuyi.primaryNeedEl}】、忌重【{pickedDateAnalysis.fuyi.cautionEl}】）</div>
                      <div><strong>當日專屬黃道吉時（不沖本命）：</strong>{pickedDateAnalysis.bestHours.join('、') || '辰時・巳時'}</div>
                      <div><strong>喜財吉方：</strong>喜神{pickedDateAnalysis.dirs?.joy}・財神{pickedDateAnalysis.dirs?.wealth}・福神{pickedDateAnalysis.dirs?.fortune}</div>
                      {pickedDateAnalysis.clashNatalDay && (
                        <div style={{ color: '#9A3426', fontWeight: 700, marginTop: '4px' }}>
                          提醒：本日地支與您的本命日支（夫妻宮／本位）相沖，重要簽約與情感談判建議另擇他日。
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 定心結語與人工親算銜接 */}
                <div className="zm-panel">
                  <div style={{ background: '#4A3528', color: '#FCE6A6', borderRadius: '10px', padding: '15px 15px', fontSize: '0.88rem', fontWeight: 700, lineHeight: 1.85, textAlign: 'center', marginBottom: '13px' }}>
                    {report.warmClosing}
                  </div>

                  <div style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F5EADA 100%)', border: '1.3px solid #B68A3E', borderRadius: '10px', padding: '14px' }}>
                    <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#241810', marginBottom: '5px' }}>
                      想為手機、車牌或公司門牌做一對一人工定案選吉？
                    </div>
                    <p style={{ fontSize: '0.83rem', color: '#4A443F', lineHeight: 1.75, margin: '0 0 11px 0' }}>
                      您可先透過本系統反覆自測比對候選號碼；若正面臨重大決策或希望由紫墨老師親自一對一把關選號與五行畫作空間調頻，歡迎預約人工親算服務。
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                      <a href="/?go=services" className="zm-btn-soft" style={{ width: '100%', padding: '10px 6px' }}>科學數字磁場選吉</a>
                      <a href="/?go=art" className="zm-btn-soft" style={{ width: '100%', padding: '10px 6px' }}>五行正色原創畫作</a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ====================== 尊榮四階解鎖／升階結帳區塊 ====================== */}
            {effectivePlanKey !== 'lifetime' && effectivePlanKey !== 'master' && (
              <div id="zimo-checkout-section" className="zm-panel" style={{ scrollMarginTop: '72px' }}>
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                  <span style={{ display: 'inline-block', padding: '3px 13px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.75rem', fontWeight: 700, marginBottom: '7px' }}>
                    {isAnyUnlocked ? '升級解鎖更大萬年曆年限' : '解鎖動態萬年曆全維深度詳盤'}
                  </span>
                  <h3 style={{ margin: '0 0 6px 0', fontSize: '1.12rem', fontWeight: 900, color: '#241810' }}>
                    動態萬年曆・三維科學和數永久解盤
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: '#4A443F', lineHeight: 1.75, textWrap: 'balance' }}>
                    系統自助精算較老師人工親算（NT$ 1,680 起）更省時實惠；支援反覆切換切身數字比對，萬事不求人、人生不迷路。
                  </p>
                </div>

                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '9px', padding: '12px 14px', fontSize: '0.84rem', lineHeight: 1.84, color: '#1A1816', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 900, color: '#855E1E', marginBottom: '4px' }}>解鎖後立即完整開啟六大旗艦模組：</div>
                  <div>① <strong>五行生剋與互補原理・明確更換判語</strong>：直接揭曉是否需更換及具體助力警示</div>
                  <div>② <strong>本命性格特點深度解析</strong>：拆解天賦優勢、情感風格、內在盲點與心性影響</div>
                  <div>③ <strong>洛書九宮方位點亮與五行通關調頻法</strong>：附專屬正色、吉方與生活節律建議</div>
                  <div>④ <strong>一生八步大運五行生剋與動態扶抑總表</strong>：看清一生黃金十年與逐年流年節奏</div>
                  <div>⑤ <strong>公開萬年曆逐月四維詳解與日課擇日</strong>：抉擇、事業、財運、愛情一次全解</div>
                  <div>⑥ <strong>專屬 9:16 宣紙分享圖卡下載 ＋ 一鍵複製完整詳批底稿</strong></div>
                </div>

                <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810', marginBottom: '5px' }}>
                  步驟 1：選擇萬年曆階梯授權方案（單次結帳、到期不自動續扣）
                </div>
                <div className="zm-plan-grid">
                  {FLAGSHIP_PLANS.map((plan) => (
                    <button
                      key={plan.key}
                      type="button"
                      className={`zm-plan-card${selectedPlan === plan.key ? ' active' : ''}`}
                      onClick={() => setSelectedPlan(plan.key)}
                    >
                      <span className="zm-badge">{plan.badge}</span>
                      <span style={{ fontSize: '0.92rem', fontWeight: 800, color: '#241810', marginTop: '2px' }}>{plan.title}</span>
                      <span style={{ fontSize: '1.24rem', fontWeight: 900, color: '#9A3426' }}>NT$ {plan.price.toLocaleString()}</span>
                      <span style={{ fontSize: '0.73rem', color: '#4A3528', fontWeight: 700 }}>{plan.scopeShort}</span>
                      <span style={{ fontSize: '0.68rem', color: '#6E6258' }}>{plan.duration}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleCheckout} style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed rgba(140,106,62,0.34)' }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810', marginBottom: '9px' }}>
                    步驟 2：填寫憑證信箱與發票地址（綠界刷卡完成立即自動解鎖）
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="zm-input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="姓名" />
                    <input type="text" className="zm-input" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="聯絡手機" />
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <input type="email" className="zm-input" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="Email（自動寄送加密憑證，換手機也能恢復）" />
                  </div>
                  <div style={{ marginBottom: '11px' }}>
                    <input type="text" className="zm-input" value={buyerAddress} onChange={(e) => setBuyerAddress(e.target.value)} placeholder="紙本統一發票寄送地址" />
                  </div>

                  <div
                    role="checkbox"
                    aria-checked={agreed}
                    tabIndex={0}
                    onClick={() => setAgreed((v) => !v)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAgreed((v) => !v); } }}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', background: '#F7F1E6', border: agreed ? '1.5px solid #4A3528' : '1px solid rgba(140,106,62,0.42)', borderRadius: '9px', padding: '10px 11px', marginBottom: '12px', cursor: 'pointer', userSelect: 'none' }}
                  >
                    <span style={{ width: '19px', height: '19px', marginTop: '2px', flexShrink: 0, borderRadius: '4px', border: '1.5px solid #4A3528', background: agreed ? '#4A3528' : '#FFFDF9', color: '#FCF7EE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 800 }}>
                      {agreed ? '✓' : ''}
                    </span>
                    <span style={{ fontSize: '0.79rem', color: '#1A1816', lineHeight: 1.68 }}>
                      我同意本系統屬《消費者保護法》「非以有形媒介提供之數位內容／一經提供即為完成之線上服務」<strong style={{ color: '#9A3426' }}>例外商品，解鎖後不適用 7 天鑑賞期</strong>。
                    </span>
                  </div>

                  <button type="submit" className="zm-btn-primary" disabled={isPaying}>
                    {isPaying
                      ? '正在跳轉綠界安全刷卡...'
                      : `立即綠界刷卡解鎖｜NT$ ${(FLAGSHIP_PLANS.find((p) => p.key === selectedPlan)?.price || 3880).toLocaleString()}`}
                  </button>
                </form>

                <div style={{ marginTop: '13px', paddingTop: '11px', borderTop: '1px dashed rgba(140,106,62,0.3)', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setShowRestoreBox((v) => !v)}
                    style={{ background: 'none', border: 'none', color: '#855E1E', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {showRestoreBox ? '收合憑證輸入欄' : '已有 PXZM 授權憑證／老師管理碼？點此恢復'}
                  </button>
                  {showRestoreBox && (
                    <form onSubmit={handleRestoreSubmit} style={{ marginTop: '9px', display: 'flex', gap: '7px' }}>
                      <input
                        type="text"
                        className="zm-input"
                        style={{ minHeight: '44px', fontSize: '0.88rem' }}
                        value={restoreInput}
                        onChange={(e) => setRestoreInput(e.target.value)}
                        placeholder="貼上信箱中的 PXZM-... 憑證或老師管理碼"
                      />
                      <button type="submit" className="zm-btn-soft" disabled={isVerifying} style={{ flexShrink: 0, padding: '0 15px' }}>
                        {isVerifying ? '驗證中' : '開通'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 學術對照：連結官網已核定正規版四幅五行五方圖表 */}
        <div className="zm-panel" style={{ marginBottom: '12px' }}>
          <button
            type="button"
            onClick={() => setShowRefCharts((v) => !v)}
            style={{ width: '100%', background: 'none', border: 'none', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '0.88rem', fontWeight: 800, color: '#4A3528', cursor: 'pointer', textAlign: 'left' }}
          >
            <span>正本清源｜官方核定正規版五行五方圖表（4幅）</span>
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
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#241810' }}>{ch.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer style={{ textAlign: 'center', fontSize: '0.78rem', color: '#6E6258', lineHeight: 1.8, paddingTop: '8px' }}>
          <div>※ 本系統依正統五行生剋原理、洛書方位與公開萬年曆推演編寫，屬傳統命理文化與理性思辨參考。</div>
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
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F5EFE6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4A3528', fontWeight: 700 }}>正在載入動態萬年曆八字科學和數系統...</div>}>
      <ZimoPerpetualContent />
    </Suspense>
  );
}
