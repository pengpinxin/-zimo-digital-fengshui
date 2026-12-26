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

function ZimoPerpetualContent() {
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [currentYear, setCurrentYear] = useState(2026);

  // 生辰八字檔案（與免費八字、紫微共用本機儲存）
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
  const [savedNumbers, setSavedNumbers] = useState([]); // [{ id, type, digits, label }]

  // 當前生效排盤組態
  const [activeSetup, setActiveSetup] = useState(null); // { name, birthYear, birthMonth, birthDay, shichen, gender, digits, numberType }
  const [targetYear, setTargetYear] = useState(2026);
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);
  const [selectedDayunIdx, setSelectedDayunIdx] = useState(0);
  const [isSharedView, setIsSharedView] = useState(false);

  // 指定日期萬年曆三維擇日狀態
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

    // 1. 讀取本機生辰檔案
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

    // 2. 讀取已收藏切身數字清單
    let cachedNums = [];
    try {
      const parsedNums = JSON.parse(localStorage.getItem(STORAGE_ZIMO_NUMBERS_KEY) || '[]');
      if (Array.isArray(parsedNums)) {
        cachedNums = parsedNums;
        setSavedNumbers(parsedNums);
      }
    } catch (e) {}

    // 3. 讀取已存紫墨授權憑證
    try {
      const cachedCases = JSON.parse(localStorage.getItem(STORAGE_ZIMO_CASES_KEY) || '[]');
      if (Array.isArray(cachedCases)) setUnlockedCases(cachedCases);
      const cachedGen = JSON.parse(localStorage.getItem(STORAGE_ZIMO_LICENSE_KEY) || 'null');
      if (cachedGen?.key) {
        setGeneralLicense(cachedGen);
        verifyLicenseKey(cachedGen.key, false);
      }
    } catch (e) {}

    // 4. 解析網址參數（支援新舊格式、首頁帶入與綠界自動解鎖返回）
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

  // 核心三維計算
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

  // 切換命盤時自動對準當前十年大運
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

  // 編碼單組綁定識別碼（與既有 /api/zimo-license 完全相容）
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

  // 判定目前使用者的最高有效權限層級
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

  // 指定日期三維擇日精算（僅於該年度已解鎖時顯示完整結果）
  const pickedDateAnalysis = useMemo(() => {
    if (!systemData || !isTargetYearUnlocked) return null;
    return analyzePerpetualDate(targetYear, pickMonth, pickDay, systemData.bazi, systemData.numberAnalysis);
  }, [systemData, isTargetYearUnlocked, targetYear, pickMonth, pickDay]);

  const shareUrl = useMemo(() => {
    if (!singleBindingInfo || !systemData) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.pengpinxin.com';
    return `${origin}/zimo?n=${encodeURIComponent(singleBindingInfo.digits)}&t=${singleBindingInfo.stamp10}&cat=${singleBindingInfo.genderCat}&nt=${encodeURIComponent(systemData.numberAnalysis.numberType)}`;
  }, [singleBindingInfo, systemData]);

  // 陰陽曆連動操作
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

    // 收藏此組切身數字供日後一鍵比對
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

  const handleCopyShareLink = async () => {
    if (!systemData || !shareUrl) return;
    const text = `我在品心美學・動態萬年曆八字科學和數系統測算【${systemData.numberAnalysis.typeMeta.label} ${systemData.numberAnalysis.cleanDigits}】，合數落於洛書【${systemData.numberAnalysis.digitalRoot}${systemData.numberAnalysis.mainPalaceMeta.gua}宮】，契合度 ${systemData.yearAnalysis.yearSynergy.score} 分：\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製專屬解盤分享連結，可直接貼給親友。');
    } catch (e) {
      alert('請手動複製以下連結：\n' + shareUrl);
    }
  };

  const handleNativeShare = async () => {
    if (!systemData || !shareUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `品心美學・動態萬年曆八字科學和數解盤`,
          text: `${systemData.numberAnalysis.typeMeta.label} ${systemData.numberAnalysis.cleanDigits}｜${report?.masterDirection || ''}`,
          url: shareUrl,
        });
        return;
      } catch (e) {}
    }
    handleCopyShareLink();
  };

  const handleDownloadCard = async () => {
    if (!systemData || !report) return;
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
    if (!systemData || !report) return;
    const text = formatPerpetualTextReport(systemData, report);
    try {
      await navigator.clipboard.writeText(text);
      alert('已複製完整《動態萬年曆八字科學和數合五行》詳批底稿，可直接貼至備忘錄永久保存。');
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

  const scrollToUpgradeBox = (preferPlan = 'lifetime') => {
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

  // 產生年份下拉選單（終身全開一生；其餘顯示前後 5 年方便檢視並標註可查範圍）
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
    <div id="zimo-page" style={{ minHeight: '100vh', background: '#F5EFE6', color: '#1A1816', paddingBottom: '60px' }}>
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
        #zimo-page .zm-wrap { max-width: 800px; margin: 0 auto; padding: 14px 12px; }
        #zimo-page .zm-banner {
          background: linear-gradient(180deg, #FFFDF9 0%, #F5EEE2 100%);
          border: 1.2px solid rgba(140, 106, 62, 0.5);
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.96), 0 7px 18px rgba(58,40,29,0.12);
          border-radius: 11px;
          padding: 18px 14px 15px 14px;
          text-align: center;
          margin-bottom: 12px;
        }
        #zimo-page .zm-title {
          margin: 0;
          font-size: clamp(20px, 5.2vw, 24px);
          font-weight: 800;
          letter-spacing: 2.5px;
          color: #241810;
          text-shadow: 0 1px 0 rgba(255,253,248,0.95), 1px 2px 0 rgba(196,168,122,0.48);
        }
        #zimo-page .zm-sub { margin: 0; font-size: 0.85rem; font-weight: 700; letter-spacing: 1.8px; color: #855E1E; }
        #zimo-page .zm-panel {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.35);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 16px 13px;
          margin-bottom: 14px;
        }
        #zimo-page .zm-type-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; margin-bottom: 9px; }
        #zimo-page .zm-type-btn {
          padding: 8px 2px;
          border-radius: 8px;
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.38);
          color: #2B1F17;
          font-size: clamp(11px, 2.9vw, 13px);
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
        #zimo-page .zm-input-digits {
          font-size: 1.24rem;
          font-weight: 800;
          letter-spacing: 2.5px;
          text-align: center;
          min-height: 50px;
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
          font-size: 0.77rem;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
        }
        #zimo-page .zm-pill-bar { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding-bottom: 5px; margin-bottom: 8px; }
        #zimo-page .zm-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 15px;
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.4);
          color: #2B1F17;
          font-size: 0.75rem;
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
          padding: 7px 10px;
          margin-bottom: 9px;
        }
        #zimo-page .zm-calmode-pills { display: inline-flex; background: #E8DEC9; border-radius: 18px; padding: 3px; gap: 3px; }
        #zimo-page .zm-calmode-btn {
          padding: 5px 11px;
          border-radius: 14px;
          border: none;
          background: transparent;
          color: #4A3528;
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        #zimo-page .zm-calmode-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
        }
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
        #zimo-page .zm-dy-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin: 10px 0; }
        @media (min-width: 580px) { #zimo-page .zm-dy-grid { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        #zimo-page .zm-dy-btn {
          background: #F7F1E6;
          border: 1.2px solid rgba(140, 106, 62, 0.34);
          border-radius: 8px;
          padding: 7px 3px;
          text-align: center;
          cursor: pointer;
        }
        #zimo-page .zm-dy-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          border-color: #C29543;
          color: #FCF7EE;
        }
        #zimo-page .zm-ln-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-top: 8px; }
        @media (min-width: 560px) { #zimo-page .zm-ln-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } }
        #zimo-page .zm-ln-tile {
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.3);
          border-radius: 8px;
          padding: 7px 6px;
          text-align: center;
          cursor: pointer;
        }
        #zimo-page .zm-ln-tile.active {
          border: 1.8px solid #9A3426;
          background: #FFF7EC;
        }
        #zimo-page .zm-share-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; margin-top: 10px; }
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
            <div style={{ fontSize: '0.64rem', color: '#6E6258' }}>動態萬年曆・八字科學和數</div>
          </div>
        </a>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <a href="/ziwei" className="zm-btn-soft" style={{ padding: '5px 10px', fontSize: '0.73rem' }}>紫微斗數</a>
          <a href="/" className="zm-btn-soft" style={{ padding: '5px 10px', fontSize: '0.73rem' }}>返回首頁</a>
        </div>
      </header>

      <div className="zm-wrap">
        {/* 主標題匾額 */}
        <div className="zm-banner">
          <h1 className="zm-title">動態萬年曆・八字科學和數</h1>
          <GoldDivider id="div-zimo-perpetual" />
          <p className="zm-sub">八字動態扶抑 ・ 切身數字和數 ・ 萬事不求人</p>
        </div>

        <p style={{ fontSize: '0.83rem', color: '#4A443F', lineHeight: 1.82, textAlign: 'center', textWrap: 'balance', margin: '0 4px 12px 4px' }}>
          打破死板不變的傳統簡批，將您的<strong style={{ color: '#241810' }}>生辰八字動態扶抑</strong>、<strong style={{ color: '#9A3426' }}>切身真實數字（手機・門牌・車牌・帳務）</strong>與<strong style={{ color: '#241810' }}>萬年曆大運流年流月</strong>三維合一；精確拆解每一年、每一月的抉擇、事業、財運與感情走向，經得起歲月回溯驗證，助您人生不迷路。
        </p>

        {notice && (
          <div style={{ background: '#FFFDF7', border: '1.5px solid #24613B', color: '#1E5231', borderRadius: '9px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.8rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} style={{ background: 'none', border: 'none', color: '#1E5231', fontWeight: 800, cursor: 'pointer' }}>✕</button>
          </div>
        )}

        {licenseBadgeText && (
          <div style={{ background: '#F7EFE2', border: '1.3px solid #C29543', borderRadius: '8px', padding: '8px 11px', marginBottom: '12px', fontSize: '0.76rem', color: '#24613B', fontWeight: 800, textAlign: 'center' }}>
            {licenseBadgeText}
          </div>
        )}

        {isSharedView && systemData && (
          <div style={{ background: '#FFF8EA', border: '1.2px dashed #B68A3E', borderRadius: '9px', padding: '9px 11px', marginBottom: '12px', fontSize: '0.77rem', color: '#4A3528', lineHeight: 1.65, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>您正在檢視分享的三維解盤（{systemData.numberAnalysis.typeMeta.label}：<strong>{systemData.numberAnalysis.cleanDigits}</strong>）。可隨時改輸您的生辰與切身數字。</span>
            <button type="button" className="zm-btn-soft" onClick={() => setShowBirthForm(true)}>排我的專屬盤</button>
          </div>
        )}

        {/* 步驟一：生辰檔案 × 切身數字三維排盤輸入卡 */}
        <div className="zm-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
            <h2 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>
              三維合參設定：本命生辰 × 切身數字
            </h2>
            <button
              type="button"
              className="zm-btn-soft"
              style={{ padding: '4px 10px', fontSize: '0.72rem' }}
              onClick={() => setShowBirthForm((v) => !v)}
            >
              {showBirthForm ? '收合生辰欄' : '修改／新增生辰'}
            </button>
          </div>

          {/* 既有本機生辰快速切換列 */}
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
            <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '8px 11px', marginBottom: '11px', fontSize: '0.77rem', color: '#241810', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <span>
                <strong>目前合參生辰：</strong>
                {pName || '本命檔案'}（國曆 {bYear}/{bMonth}/{safeSolarDay}・{SHICHEN_OPTIONS[bShichen]?.label.split(' ')[0]}・{bGender === 'male' ? '乾造' : '坤造'}）
              </span>
              <span style={{ fontSize: '0.7rem', color: '#24613B', fontWeight: 700 }}>與免費八字自動同步</span>
            </div>
          )}

          <form onSubmit={handleRunSystem}>
            {showBirthForm && (
              <div style={{ background: '#FFFDF8', border: '1.2px dashed rgba(168,124,50,0.55)', borderRadius: '9px', padding: '11px 10px', marginBottom: '12px' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4A3528', marginBottom: '7px' }}>
                  第一步｜設定本命生辰（用於精算一生大運與動態扶抑）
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
                  <span style={{ fontSize: '0.77rem', fontWeight: 700, color: '#4A3528' }}>輸入曆法（陰陽曆自動轉換）</span>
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
                  <div style={{ background: '#F7F1E6', borderRadius: '7px', padding: '6px 9px', marginBottom: '8px', fontSize: '0.76rem', textAlign: 'center', color: '#241810' }}>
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

            {/* 切身數字類型與輸入 */}
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4A3528', marginBottom: '6px' }}>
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

            <div style={{ background: '#F7F1E6', borderLeft: '3px solid #9A3426', borderRadius: '7px', padding: '7px 10px', marginBottom: '9px', fontSize: '0.75rem', color: '#4A3528', lineHeight: 1.55 }}>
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

            {/* 已測過的多組切身數字快捷比對列 */}
            {savedNumbers.length > 0 && (
              <div style={{ marginTop: '8px' }}>
                <div style={{ fontSize: '0.7rem', color: '#6E6258', marginBottom: '4px' }}>
                  已記憶之切身數字（點擊可快速切換比對不同號碼分數）：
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
                          style={{ marginLeft: '2px', opacity: 0.75, fontSize: '0.68rem' }}
                        >
                          ✕
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button type="submit" className="zm-btn-primary" style={{ marginTop: '11px' }}>
              啟動三維排盤（八字動態扶抑 × 科學和數 × 萬年曆）
            </button>
          </form>
        </div>

        {/* ====================== 排盤結果區 ====================== */}
        {systemData && report && (
          <div id="zimo-result-top" style={{ scrollMarginTop: '72px' }}>
            {/* 免費公開視覺總覽：三維核心定調 ＋ 三大精密定位圖盤 */}
            <div className="zm-panel">
              <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '9px 11px', marginBottom: '10px', fontSize: '0.76rem', color: '#241810', lineHeight: 1.68 }}>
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
                  <strong>合參切身數字：</strong>【{systemData.numberAnalysis.typeMeta.label}】{systemData.numberAnalysis.cleanDigits}
                  <span style={{ marginLeft: '8px', color: '#855E1E', fontWeight: 700 }}>
                    所屬大運：{systemData.yearAnalysis.activeDayun.pillar}（{systemData.yearAnalysis.activeDayun.age}）
                  </span>
                </div>
              </div>

              {/* 三維核心方向定調深色金邊橫幅 */}
              <div style={{ background: 'linear-gradient(180deg, #523A2B 0%, #38261B 100%)', color: '#FCF7EE', borderRadius: '10px', padding: '12px 13px', textAlign: 'center', marginBottom: '12px', border: '1.3px solid #C29543' }}>
                <div style={{ fontSize: '0.7rem', color: '#E5C686', letterSpacing: '1.2px' }}>
                  {targetYear} 年度三維合參總定調（八字動態扶抑 × 切身數字）
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#FCE6A6', letterSpacing: '1.4px', marginTop: '3px' }}>
                  {report.masterDirection}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '0.75rem', color: '#F2DFB8', marginTop: '5px' }}>
                  <span>年度萬年曆均分 <strong>{systemData.yearAnalysis.avgScore} 分</strong></span>
                  <span>｜</span>
                  <span>數字契合度 <strong>{systemData.yearAnalysis.yearSynergy.score} 分（{systemData.yearAnalysis.yearSynergy.grade}）</strong></span>
                </div>
              </div>

              {/* 圖盤一：科學和數・洛書九宮定位盤 */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810', marginBottom: '6px' }}>
                  一、科學和數・洛書九宮定位排盤
                </div>
                <ScientificLuoshuBoard
                  numberAnalysis={systemData.numberAnalysis}
                  fuyi={systemData.yearAnalysis.yearFuyi}
                  synergy={systemData.yearAnalysis.yearSynergy}
                />

                <button
                  type="button"
                  onClick={() => setShowAudit((v) => !v)}
                  style={{ width: '100%', marginTop: '8px', padding: '7px 11px', background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '7px', fontSize: '0.75rem', fontWeight: 700, color: '#4A3528', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <span>展開科學和數驗算依據（可供自行覆核）</span>
                  <span>{showAudit ? '收合' : '展開'}</span>
                </button>
                {showAudit && (
                  <div style={{ marginTop: '6px', background: '#FFFDF9', border: '1px dashed rgba(140,106,62,0.45)', borderRadius: '7px', padding: '9px 10px', fontSize: '0.73rem', color: '#2B1F17', lineHeight: 1.75 }}>
                    {systemData.numberAnalysis.formulaAudit.map((line, i) => <div key={i}>・{line}</div>)}
                  </div>
                )}
              </div>

              {/* 圖盤二：三維五行動態平衡數據儀表板 */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810', marginBottom: '6px' }}>
                  二、三維五行動態平衡儀表板（原局 → 歲運 → 合數字）
                </div>
                <ThreeDimElementDashboard
                  fuyi={systemData.yearAnalysis.yearFuyi}
                  synergy={systemData.yearAnalysis.yearSynergy}
                  labelPrefix={`${targetYear} 年度`}
                />
              </div>

              {/* 圖盤三：動態萬年曆年度切換與十二流月定位盤 */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '7px', marginBottom: '7px' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810' }}>
                      三、動態萬年曆・十二流月定位盤
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#855E1E', fontWeight: 700 }}>
                      {accessWindow.label}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="zm-btn-soft"
                      style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                      onClick={() => setTargetYear((y) => Math.max(activeSetup.birthYear, y - 1))}
                    >
                      前一年
                    </button>
                    <select
                      className="zm-select"
                      style={{ width: 'auto', minHeight: '32px', padding: '3px 8px', fontSize: '0.78rem' }}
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
                      style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                      onClick={() => setTargetYear((y) => Math.min(2090, y + 1))}
                    >
                      後一年
                    </button>
                  </div>
                </div>

                {/* 歷史回溯／未來前瞻快捷切換按鈕 */}
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '8px' }}>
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
                      style={{ fontSize: '0.7rem', padding: '4px 9px' }}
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

              {/* 分享連結與 9:16 宣紙全維圖卡下載 */}
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.32)' }}>
                <div className="zm-share-grid">
                  <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }} onClick={handleCopyShareLink}>
                    複製三維解盤連結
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
                  {cardBusy ? '正在繪製宣紙全維圖卡...' : '下載 9:16 宣紙萬年曆與九宮定位分享圖卡'}
                </button>
              </div>
            </div>

            {/* ====================== 權限門檻判斷 ====================== */}
            {/* 情況 A：已解鎖部分方案，但目前選的年份超出階梯權限 */}
            {isAnyUnlocked && !isTargetYearUnlocked && (
              <div className="zm-panel" style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F7ECDA 100%)', border: '1.6px solid #9A3426', textAlign: 'center' }}>
                <span style={{ display: 'inline-block', padding: '2px 11px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.71rem', fontWeight: 700, marginBottom: '6px' }}>
                  萬年曆階梯權限提示
                </span>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem', fontWeight: 800, color: '#241810' }}>
                  {targetYear} 年度完整萬年曆詳批需升級權限查看
                </h3>
                <p style={{ margin: '0 0 11px 0', fontSize: '0.79rem', color: '#4A3528', lineHeight: 1.72, textWrap: 'balance' }}>
                  您目前的方案為「<strong>{accessWindow.shortLabel}</strong>」（可完整檢視 {accessWindow.minYear} 至 {accessWindow.maxYear} 年）。升級至「<strong>終身全盤萬年曆（NT$ 8,880）</strong>」即可永久開放一生跨大運全年度、全月份與任意日期三維擇日。
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
                  <button type="button" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }} onClick={() => setTargetYear(currentYear)}>
                    切回今年（{currentYear}）查看
                  </button>
                  <button type="button" className="zm-btn-primary" style={{ minHeight: '38px', fontSize: '0.82rem' }} onClick={() => scrollToUpgradeBox('lifetime')}>
                    升級終身全盤萬年曆
                  </button>
                </div>
              </div>
            )}

            {/* ====================== 情況 B：在權限範圍內 → 展示完整六大權威詳批 ====================== */}
            {isTargetYearUnlocked && (
              <div>
                {/* 模組一：三維綜合論斷 × 八字動態扶抑 × 切身數字解讀 */}
                <div className="zm-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>
                      壹、八字動態扶抑 × 科學和數全維論斷
                    </h3>
                    <button type="button" className="zm-btn-soft" onClick={handleCopyFullReport}>複製完整詳盤底稿</button>
                  </div>

                  <p style={{ margin: '0 0 10px 0', fontSize: '0.83rem', color: '#1A1816', lineHeight: 1.84 }}>
                    {report.executiveSummary}
                  </p>

                  <div style={{ background: '#F7F1E6', borderLeft: '3.5px solid #9A3426', borderRadius: '8px', padding: '10px 12px', marginBottom: '10px' }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#9A3426', marginBottom: '4px' }}>
                      {report.baziDynamicOverview.headline}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#241810', lineHeight: 1.78 }}>
                      {report.baziDynamicOverview.natalSummary}{report.baziDynamicOverview.dynamicExplain}
                    </div>
                    <div style={{ fontSize: '0.79rem', color: '#4A3528', fontWeight: 700, marginTop: '5px' }}>
                      {report.baziDynamicOverview.actionKey}
                    </div>
                  </div>

                  <div style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.8rem', color: '#1A1816', lineHeight: 1.8 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#241810', marginBottom: '4px' }}>
                      {report.numberStructureReport.headline}
                    </div>
                    <div style={{ color: '#855E1E', fontWeight: 800, marginBottom: '5px' }}>
                      {report.numberStructureReport.synergyVerdict}
                    </div>
                    <p style={{ margin: '0 0 6px 0' }}>{report.numberStructureReport.palaceBody}</p>
                    <p style={{ margin: '0 0 6px 0' }}>{report.numberStructureReport.sceneImpact}</p>
                    <div style={{ fontSize: '0.76rem', color: '#5C534B' }}>{report.numberStructureReport.missingNote}</div>
                  </div>
                </div>

                {/* 模組二：科學和數合五行通關解法 */}
                <div className="zm-panel">
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>
                    貳、科學和數合五行通關解法
                  </h3>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.8 }}>
                    {report.scientificSolution.logic}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '10px' }}>
                    {report.scientificSolution.steps.map((st, idx) => (
                      <div key={idx} style={{ background: '#F7F1E6', borderRadius: '8px', padding: '9px 11px', fontSize: '0.8rem', color: '#1A1816', lineHeight: 1.74 }}>
                        {st}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', padding: '9px', background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.32)', borderRadius: '8px', fontSize: '0.79rem', marginBottom: '9px' }}>
                    <span>建議通關調和正色：</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 10px', borderRadius: '14px', background: ELEMENT_BG[report.scientificSolution.bridgeEl], border: `1px solid ${ELEMENT_COLOR[report.scientificSolution.bridgeEl]}`, fontWeight: 800, color: ELEMENT_COLOR[report.scientificSolution.bridgeEl] }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: FIVE_COLOR_INFO[report.scientificSolution.bridgeEl]?.hex || '#B68A3E' }} />
                      {FIVE_COLOR_INFO[report.scientificSolution.bridgeEl]?.name}
                    </span>
                  </div>
                  <div style={{ background: '#FFF8EA', border: '1px dashed #B68A3E', borderRadius: '8px', padding: '9px 11px', fontSize: '0.78rem', color: '#4A3528', lineHeight: 1.72 }}>
                    <div><strong>【使用與換號評估】</strong>{report.scientificSolution.upgradeNote}</div>
                    <div style={{ marginTop: '4px', color: '#6E6258' }}>{report.scientificSolution.selfTestTip}</div>
                  </div>
                </div>

                {/* 模組三：【新增重點區塊】一生八步大運完整五行生剋 × 動態五行扶抑詳解 */}
                <div className="zm-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>
                      參、一生八步大運・完整五行生剋與動態扶抑
                    </h3>
                    <span style={{ fontSize: '0.71rem', color: '#855E1E', fontWeight: 700 }}>點擊切換各步十年大運</span>
                  </div>

                  <p style={{ margin: '0 0 6px 0', fontSize: '0.8rem', color: '#2B1F17', lineHeight: 1.78 }}>
                    {report.lifetimeDayunOverview.summary}
                  </p>
                  <p style={{ margin: '0 0 8px 0', fontSize: '0.79rem', color: '#9A3426', fontWeight: 700, lineHeight: 1.72 }}>
                    {report.lifetimeDayunOverview.currentFocus}
                  </p>

                  {/* 八步十年大運切換卡 */}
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
                          <div style={{ fontSize: '0.62rem', opacity: isSel ? 0.9 : 0.72 }}>{dy.age}</div>
                          <div style={{ fontSize: '0.96rem', fontWeight: 900, margin: '2px 0' }}>{dy.pillar}</div>
                          <div style={{ fontSize: '0.64rem', fontWeight: 800, color: isSel ? '#FCE6A6' : (dy.score >= 82 ? '#24613B' : dy.score >= 73 ? '#855E1E' : '#9A3426') }}>
                            {dy.score}分{dy.isCurrent ? '・現' : ''}
                          </div>
                          <div style={{ fontSize: '0.58rem', opacity: 0.85, marginTop: '1px' }}>
                            喜{dy.primaryNeedEl}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 選定大運完整五行生剋與動態扶抑詳解卡 */}
                  {activeDayunDetail && (
                    <div style={{ background: '#F7F1E6', border: '1.2px solid #C29543', borderRadius: '9px', padding: '11px 12px', marginTop: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                        <strong style={{ fontSize: '0.92rem', color: '#241810' }}>
                          【{activeDayunDetail.pillar} 大運】{activeDayunDetail.age}（西元 {activeDayunDetail.yearsRange} 年）
                        </strong>
                        <span style={{ fontSize: '0.73rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px', background: '#4A3528', color: '#FCE6A6' }}>
                          {activeDayunDetail.score} 分・{activeDayunDetail.decadeTag}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px', fontSize: '0.71rem', fontWeight: 700 }}>
                        <span style={{ padding: '2px 7px', borderRadius: '8px', background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.4)', color: '#4A3528' }}>
                          {activeDayunDetail.shengKeLabel}
                        </span>
                        <span style={{ padding: '2px 7px', borderRadius: '8px', background: '#9A3426', color: '#FCF9F3' }}>
                          {activeDayunDetail.fuyiMode}
                        </span>
                        <span style={{ padding: '2px 7px', borderRadius: '8px', background: '#24613B', color: '#FCF9F3' }}>
                          喜{activeDayunDetail.primaryNeedEl}輔{activeDayunDetail.secondaryNeedEl}
                        </span>
                        <span style={{ padding: '2px 7px', borderRadius: '8px', background: '#FFF8EA', border: '1px solid #B68A3E', color: '#855E1E' }}>
                          數字契合 {activeDayunDetail.numberFitScore} 分
                        </span>
                      </div>

                      <div style={{ fontSize: '0.8rem', color: '#1A1816', lineHeight: 1.78, marginBottom: '7px' }}>
                        <strong style={{ color: '#855E1E' }}>【傳統五行生剋說明】</strong>
                        {activeDayunDetail.shengKeExplain}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#1A1816', lineHeight: 1.78, background: '#FFFDF9', borderRadius: '7px', padding: '8px 10px', marginBottom: '9px' }}>
                        <strong style={{ color: '#9A3426' }}>【進階動態五行扶抑說明】</strong>
                        {activeDayunDetail.fuyiExplain}
                      </div>

                      {/* 該十年大運內 10 個流年的生剋與動態扶抑一覽（點擊可直接切換萬年曆年份） */}
                      <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4A3528', marginBottom: '4px' }}>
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
                              <div style={{ fontSize: '0.67rem', fontWeight: 800, color: ln.year === currentYear ? '#9A3426' : '#6E6258' }}>
                                {ln.year}（{ln.age}歲）
                              </div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#241810', margin: '1px 0' }}>
                                {ln.pillar} ・ <span style={{ color: ln.score >= 82 ? '#24613B' : ln.score >= 73 ? '#855E1E' : '#9A3426' }}>{ln.score}分</span>
                              </div>
                              <div style={{ fontSize: '0.64rem', color: '#4A3528', fontWeight: 700 }}>{ln.shengKeShort}</div>
                              <div style={{ fontSize: '0.64rem', color: '#855E1E', fontWeight: 800 }}>{ln.fuyiShort}</div>
                              {!allowed && (
                                <div style={{ fontSize: '0.58rem', color: '#9A3426', marginTop: '1px' }}>需升級查月運</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 模組四：動態萬年曆年度總覽 × 選定流月「抉擇・事業・財運・感情」四維一體深度詳批 */}
                <div className="zm-panel">
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '0.98rem', fontWeight: 800, color: '#241810' }}>
                    肆、{report.yearOverview.title}
                  </h3>
                  <div style={{ background: '#FFF8EA', border: '1px solid rgba(182,138,62,0.5)', borderRadius: '7px', padding: '7px 10px', fontSize: '0.76rem', color: '#6B4812', fontWeight: 700, marginBottom: '8px' }}>
                    {report.yearOverview.modeHint}
                  </div>
                  <p style={{ margin: '0 0 6px 0', fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.8 }}>
                    {report.yearOverview.summary}
                  </p>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.77rem', color: '#5C534B', lineHeight: 1.7 }}>
                    {report.yearOverview.interactionsNote}
                  </p>

                  {/* 選定流月四維一體詳批標題卡 */}
                  <div style={{ background: 'linear-gradient(180deg, #563E2E 0%, #3A281D 100%)', color: '#FCF7EE', borderRadius: '9px', padding: '11px 12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#E5C686' }}>目前深度拆解流月（點上方萬年曆可切換任意月份）</div>
                      <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#FCE6A6', marginTop: '2px' }}>
                        {report.monthlyFourDomains.monthTitle}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#F2DFB8', marginTop: '2px' }}>
                        {report.monthlyFourDomains.monthTheme}
                      </div>
                    </div>
                    <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', border: '1px solid #C29543', borderRadius: '8px', padding: '5px 12px' }}>
                      <div style={{ fontSize: '1.28rem', fontWeight: 900, color: '#FCE6A6', lineHeight: 1.1 }}>
                        {report.monthlyFourDomains.overallScore} 分
                      </div>
                      <div style={{ fontSize: '0.67rem', color: '#F2DFB8' }}>{report.monthlyFourDomains.badge}</div>
                    </div>
                  </div>

                  <div style={{ background: '#F7F1E6', borderRadius: '8px', padding: '9px 11px', fontSize: '0.79rem', color: '#241810', lineHeight: 1.75, marginBottom: '11px' }}>
                    {report.monthlyFourDomains.fuyiSummary}
                  </div>

                  {/* 四維一體（抉擇・事業・財運・感情）逐塊深度詳解 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
                    {report.monthlyFourDomains.domains.map((dm) => (
                      <div key={dm.key} style={{ background: '#FFFDF9', border: '1px solid rgba(140,106,62,0.34)', borderRadius: '9px', padding: '11px 12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                          <strong style={{ fontSize: '0.91rem', color: '#241810' }}>{dm.title}</strong>
                          <span style={{ fontSize: '0.76rem', fontWeight: 800, color: dm.score >= 82 ? '#24613B' : dm.score >= 73 ? '#855E1E' : '#9A3426' }}>
                            {dm.score} 分・{dm.tag}
                          </span>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: '#E9DFCE', borderRadius: '4px', overflow: 'hidden', marginBottom: '8px' }}>
                          <div style={{ width: `${dm.score}%`, height: '100%', background: getScoreBarColor(dm.score), borderRadius: '4px' }} />
                        </div>
                        <div style={{ fontSize: '0.81rem', color: '#1A1816', lineHeight: 1.82, whiteSpace: 'pre-line' }}>
                          {dm.body}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 本月落地行動清單 */}
                  <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#9A3426', marginBottom: '5px' }}>
                      本月四維落地檢核清單
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.79rem', color: '#241810', lineHeight: 1.72 }}>
                      {report.monthlyFourDomains.monthActionChecklist.map((line, i) => (
                        <div key={i}>{i + 1}. {line}</div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 模組五：萬年曆指定日期三維擇日檢核 */}
                <div className="zm-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '9px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#241810' }}>
                        伍、萬年曆指定日期・三維日課擇日檢核
                      </h3>
                      <div style={{ fontSize: '0.72rem', color: '#6E6258', marginTop: '2px' }}>
                        簽約、開工、重要談判或約會前，即時驗算該日與您八字及切身數字之契合度
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#855E1E' }}>{targetYear}年</span>
                      <select
                        className="zm-select"
                        style={{ width: 'auto', minHeight: '34px', padding: '4px 8px', fontSize: '0.78rem' }}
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
                        style={{ width: 'auto', minHeight: '34px', padding: '4px 8px', fontSize: '0.78rem' }}
                        value={Math.min(pickDay, daysInPickMonth)}
                        onChange={(e) => setPickDay(Number(e.target.value))}
                      >
                        {Array.from({ length: daysInPickMonth }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d} 日</option>)}
                      </select>
                    </div>
                  </div>

                  {pickedDateAnalysis && (
                    <div style={{ background: '#F7F1E6', border: '1.2px solid #C29543', borderRadius: '9px', padding: '11px 12px', fontSize: '0.8rem', lineHeight: 1.75 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                        <div>
                          <strong style={{ color: '#241810', fontSize: '0.88rem' }}>{pickedDateAnalysis.dateStr}</strong>
                          <span style={{ marginLeft: '6px', fontSize: '0.74rem', color: '#855E1E', fontWeight: 700 }}>
                            {pickedDateAnalysis.lunarStr}｜{pickedDateAnalysis.dayPillar}日（{pickedDateAnalysis.jianChu?.name}日）
                          </span>
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 900, padding: '2px 9px', borderRadius: '10px', background: pickedDateAnalysis.dayScore >= 82 ? '#24613B' : pickedDateAnalysis.dayScore >= 72 ? '#855E1E' : '#9A3426', color: '#FCF9F3' }}>
                          {pickedDateAnalysis.dayScore} 分
                        </span>
                      </div>
                      <div style={{ fontWeight: 800, color: '#9A3426', marginBottom: '5px' }}>
                        日課定調：{pickedDateAnalysis.dayVerdict}
                      </div>
                      <div><strong>當日動態扶抑：</strong>{pickedDateAnalysis.fuyi.fuyiMode}（喜【{pickedDateAnalysis.fuyi.primaryNeedEl}】、忌重【{pickedDateAnalysis.fuyi.cautionEl}】）</div>
                      <div><strong>當日專屬黃道吉時（不沖本命）：</strong>{pickedDateAnalysis.bestHours.join('、') || '辰時・巳時'}</div>
                      <div><strong>喜財吉方：</strong>喜神{pickedDateAnalysis.dirs?.joy}・財神{pickedDateAnalysis.dirs?.wealth}・福神{pickedDateAnalysis.dirs?.fortune}</div>
                      {pickedDateAnalysis.clashNatalDay && (
                        <div style={{ color: '#9A3426', fontWeight: 700, marginTop: '3px' }}>
                          提醒：本日地支與您的本命日支（夫妻宮／本位）相沖，重要簽約與情感談判建議另擇他日。
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 定心結語與人工親算銜接 */}
                <div className="zm-panel">
                  <div style={{ background: '#4A3528', color: '#FCE6A6', borderRadius: '9px', padding: '12px 13px', fontSize: '0.81rem', fontWeight: 700, lineHeight: 1.76, textAlign: 'center', marginBottom: '12px' }}>
                    {report.warmClosing}
                  </div>

                  <div style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F5EADA 100%)', border: '1.3px solid #B68A3E', borderRadius: '9px', padding: '12px' }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810', marginBottom: '4px' }}>
                      想為手機、車牌或公司門牌做一對一人工定案選吉？
                    </div>
                    <p style={{ fontSize: '0.76rem', color: '#4A443F', lineHeight: 1.7, margin: '0 0 9px 0' }}>
                      您可先透過本系統反覆自測比對候選號碼；若正面臨重大決策或希望由紫墨老師親自一對一把關選號與五行畫作空間調頻，歡迎預約人工親算服務。
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px' }}>
                      <a href="/?go=services" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }}>科學數字磁場選吉</a>
                      <a href="/?go=art" className="zm-btn-soft" style={{ width: '100%', padding: '9px 6px' }}>五行正色原創畫作</a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ====================== 尊榮四階解鎖／升階結帳區塊 ====================== */}
            {effectivePlanKey !== 'lifetime' && effectivePlanKey !== 'master' && (
              <div id="zimo-checkout-section" className="zm-panel" style={{ scrollMarginTop: '72px' }}>
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <span style={{ display: 'inline-block', padding: '2px 12px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.71rem', fontWeight: 700, marginBottom: '6px' }}>
                    {isAnyUnlocked ? '升級解鎖更大萬年曆年限' : '解鎖動態萬年曆全維深度詳盤'}
                  </span>
                  <h3 style={{ margin: '0 0 5px 0', fontSize: '1.03rem', fontWeight: 800, color: '#241810' }}>
                    動態萬年曆 × 八字扶抑 × 科學和數合五行永久解盤
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.77rem', color: '#4A443F', lineHeight: 1.7, textWrap: 'balance' }}>
                    系統自助精算較老師人工親算（NT$ 1,680 起）更省時實惠；支援反覆切換切身數字比對，萬事不求人、人生不迷路。
                  </p>
                </div>

                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '8px', padding: '10px 12px', fontSize: '0.77rem', lineHeight: 1.78, color: '#1A1816', marginBottom: '11px' }}>
                  <div style={{ fontWeight: 800, color: '#855E1E', marginBottom: '3px' }}>解鎖後立即完整開啟六大旗艦模組：</div>
                  <div>① <strong>八字動態扶抑機制詳解</strong>：精算當下流年流月該扶、該抑還是調候通關</div>
                  <div>② <strong>一生八步大運五行生剋與扶抑總表</strong>：看清一生黃金十年與各步流年節奏</div>
                  <div>③ <strong>切身數字科學和數 × 洛書九宮定位與解法</strong>：附正色、方位、生活尾數通關法</div>
                  <div>④ <strong>萬年曆逐月「抉擇・事業・財運・感情」四維拆解</strong>：點選任一月份立見詳批</div>
                  <div>⑤ <strong>萬年曆指定日期三維擇日</strong>：簽約、談事、約會即時驗算吉時與沖合</div>
                  <div>⑥ <strong>歷史回溯驗證 ＋ 未來部署 ＋ 一鍵複製全篇底稿</strong></div>
                </div>

                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '4px' }}>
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
                      <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810', marginTop: '2px' }}>{plan.title}</span>
                      <span style={{ fontSize: '1.16rem', fontWeight: 900, color: '#9A3426' }}>NT$ {plan.price.toLocaleString()}</span>
                      <span style={{ fontSize: '0.67rem', color: '#4A3528', fontWeight: 700 }}>{plan.scopeShort}</span>
                      <span style={{ fontSize: '0.64rem', color: '#6E6258' }}>{plan.duration}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleCheckout} style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.34)' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '8px' }}>
                    步驟 2：填寫憑證信箱與發票地址（綠界刷卡完成立即自動解鎖）
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="zm-input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="姓名" />
                    <input type="text" className="zm-input" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="聯絡手機" />
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <input type="email" className="zm-input" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="Email（自動寄送加密憑證，換手機也能恢復）" />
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
                    <span style={{ fontSize: '0.74rem', color: '#1A1816', lineHeight: 1.62 }}>
                      我同意本系統屬《消費者保護法》「非以有形媒介提供之數位內容／一經提供即為完成之線上服務」<strong style={{ color: '#9A3426' }}>例外商品，解鎖後不適用 7 天鑑賞期</strong>。
                    </span>
                  </div>

                  <button type="submit" className="zm-btn-primary" disabled={isPaying}>
                    {isPaying
                      ? '正在跳轉綠界安全刷卡...'
                      : `立即綠界刷卡解鎖｜NT$ ${(FLAGSHIP_PLANS.find((p) => p.key === selectedPlan)?.price || 3880).toLocaleString()}`}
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
            )}
          </div>
        )}

        {/* 學術對照：連結官網已核定正規版四幅五行五方圖表 */}
        <div className="zm-panel" style={{ marginBottom: '12px' }}>
          <button
            type="button"
            onClick={() => setShowRefCharts((v) => !v)}
            style={{ width: '100%', background: 'none', border: 'none', padding: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '0.83rem', fontWeight: 800, color: '#4A3528', cursor: 'pointer', textAlign: 'left' }}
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
                  <div style={{ fontSize: '0.73rem', fontWeight: 700, color: '#241810' }}>{ch.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <footer style={{ textAlign: 'center', fontSize: '0.74rem', color: '#6E6258', lineHeight: 1.75, paddingTop: '8px' }}>
          <div>※ 本系統結合正統八字五行生剋、動態扶抑與河圖洛書科學和數理則編寫，屬傳統命理文化與理性思辨參考。</div>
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
