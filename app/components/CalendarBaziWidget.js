'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  BRANCHES,
  ZODIACS,
  WEEKDAYS,
  BRANCH_ELEMENTS,
  ELEMENT_ORDER,
  ELEMENT_COLOR,
  ELEMENT_BG,
  SHENSHA_DESC,
  SHICHEN_OPTIONS,
  LUNAR_DAYS_CN,
  getYearSolarTermsMap,
  buildLunarYearData,
  solarToLunarExact,
  lunarToSolarExact,
  getLunarText,
  getTongshuAlmanac,
  calculateFullBazi,
  analyzeInteractions,
  getLiuyueForYear,
  formatProTextReport,
} from './baziProEngine';
import { PERSONAL_NUMBER_TYPES, ZIMO_PERPETUAL_PLANS } from './zimoCalendarEngine';
import { ZIWEI_PLANS } from './ziweiEngine';
import { getRichZodiacDailyFortune } from './zodiacDailyEngine';

const STORAGE_PROFILES_KEY = 'px_bazi_profiles_v1';
const STORAGE_ACTIVE_ID_KEY = 'px_bazi_active_id_v1';
const STORAGE_LICENSE_KEY = 'px_bazi_pro_license_v1';

const PRO_PLANS = [
  { key: 'month', title: '月度體驗', duration: '30 天全功能', price: 199, badge: '入門試用' },
  { key: 'quarter', title: '季度進階', duration: '90 天全功能', price: 499, badge: '約 83 折' },
  { key: 'year', title: '年度會員', duration: '365 天全功能', price: 1280, badge: '推薦・$107/月' },
  { key: 'lifetime', title: '終身永久', duration: '永久免續費', price: 2980, badge: '一次買斷' },
];

const PAID_SERVICES = [
  { id: 'service-divination', slug: 'divination', name: '數字占卜問事', price: 680, desc: '單一事項起數推演，備註問題與數字。', isDivination: true, icon: 'divination' },
  { id: 'service-annual', slug: 'annual', name: '流年大運詳批', price: 1280, desc: '大運流年刑沖會合，掌握近三年節奏。', icon: 'annual' },
  { id: 'service-love', slug: 'love', name: '一生婚戀批算', price: 1280, desc: '夫妻宮解析、正緣特質與婚戀年份。', icon: 'love' },
  { id: 'service-career', slug: 'career', name: '一生事業批算', price: 1280, desc: '事業格局定位、財路結構與轉換時機。', icon: 'career' },
  { id: 'service-bazi-full', slug: 'bazi-full', name: '命格全盤批算', price: 1880, desc: '月令氣候、五行流通與個人喜用吉色。', icon: 'full' },
  { id: 'service-open-date', slug: 'open-date', name: '八字選開業吉日', price: 2680, desc: '依負責人八字篩選旺財開業吉日吉時。', icon: 'open' },
  { id: 'service-life-dev', slug: 'life-dev', name: '人生發展批算', price: 2880, desc: '全盤總評、十年大運與五行空間調頻。', icon: 'life' },
  { id: 'service-wedding-date', slug: 'wedding-date', name: '八字選婚嫁吉日', price: 3280, desc: '合參雙方八字並避父母沖煞精選吉日。', icon: 'wedding' },
];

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

function ServiceIcon({ type }) {
  const props = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: '#8C621E',
    strokeWidth: '1.9',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0 },
  };
  if (type === 'divination') return <svg {...props}><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1-1.3 1.9" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>;
  if (type === 'annual') return <svg {...props}><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></svg>;
  if (type === 'love') return <svg {...props}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>;
  if (type === 'career') return <svg {...props}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>;
  if (type === 'open') return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><path d="M9 16l2 2 4-4" /></svg>;
  if (type === 'wedding') return <svg {...props}><circle cx="9" cy="13" r="5" /><circle cx="15" cy="13" r="5" /><path d="M12 4l1.5 2.5h-3L12 4z" /></svg>;
  if (type === 'life') return <svg {...props}><polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.5 9 9 12 2" /></svg>;
  return <svg {...props}><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" /><line x1="12" y1="2" x2="12" y2="22" /></svg>;
}

export default function CalendarBaziWidget({ onBaziCalculated, standalone = false }) {
  const [mounted, setMounted] = useState(false);

  const [coreTab, setCoreTab] = useState('zimo');
  const [freeTab, setFreeTab] = useState('calendar');

  const [zimoNumType, setZimoNumType] = useState('phone');
  const [zimoDigits, setZimoDigits] = useState('');
  const [showZiweiQuickForm, setShowZiweiQuickForm] = useState(false);

  const [todayDate, setTodayDate] = useState({ year: 2026, month: 12, day: 26, hour: 20 });
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(12);
  const [selectedDay, setSelectedDay] = useState(26);
  const [showFullMonth, setShowFullMonth] = useState(false);
  const [selectedHourIdx, setSelectedHourIdx] = useState(null);
  const [selectedZodiac, setSelectedZodiac] = useState(null);

  const [profiles, setProfiles] = useState([]);
  const [activeProfileId, setActiveProfileId] = useState('');
  const [showProfileForm, setShowProfileForm] = useState(true);
  const [calInputMode, setCalInputMode] = useState('solar');
  const [pName, setPName] = useState('');
  const [bYear, setBYear] = useState(1990);
  const [bMonth, setBMonth] = useState(6);
  const [bDay, setBDay] = useState(15);
  const [lYear, setLYear] = useState(1990);
  const [lMonthKey, setLMonthKey] = useState('5-0');
  const [lDay, setLDay] = useState(23);
  const [bShichen, setBShichen] = useState(6);
  const [bGender, setBGender] = useState('female');

  const [selectedDayunIdx, setSelectedDayunIdx] = useState(0);
  const [selectedLiunianIdx, setSelectedLiunianIdx] = useState(0);
  const [interactionScope, setInteractionScope] = useState('dynamic');
  const [energyMode, setEnergyMode] = useState('energy');
  const [activeShensha, setActiveShensha] = useState(null);

  const [proLicense, setProLicense] = useState(null);
  const [proNotice, setProNotice] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('year');
  const [showRestoreBox, setShowRestoreBox] = useState(false);
  const [restoreInput, setRestoreInput] = useState('');
  const [isVerifyingKey, setIsVerifyingKey] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [proAgreed, setProAgreed] = useState(false);
  const [isPayingPro, setIsPayingPro] = useState(false);

  const zimoMinPrice = ZIMO_PERPETUAL_PLANS?.[0]?.price || 1280;
  const ziweiMinPrice = ZIWEI_PLANS?.[0]?.price || 880;

  const syncLunarFromSolar = (sy, sm, sd) => {
    const lv = solarToLunarExact(sy, sm, sd);
    setLYear(lv.lunarYear);
    setLMonthKey(lv.monthKey);
    setLDay(lv.day);
  };

  const verifyLicenseWithServer = async (keyStr, isFromUrl = false) => {
    const clean = String(keyStr || '').trim();
    if (!clean) return false;
    setIsVerifyingKey(true);
    try {
      const res = await fetch('/api/bazi-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: clean }),
      });
      const data = await res.json();
      if (data.valid) {
        const savedObj = {
          key: clean,
          plan: data.plan,
          planName: data.planName,
          orderNo: data.orderNo,
          expiresAt: data.expiresAt,
          isLifetime: data.isLifetime,
          isMaster: data.isMaster,
        };
        setProLicense(savedObj);
        try {
          localStorage.setItem(STORAGE_LICENSE_KEY, JSON.stringify(savedObj));
        } catch (e) {}
        if (isFromUrl) {
          setProNotice(`付款驗證成功，已自動為您開通「${data.planName}」，憑證亦已同步寄至您的信箱。`);
        }
        return true;
      } else {
        if (!isFromUrl && data.expired) {
          setProNotice(data.error || '授權已到期，歡迎續購開通。');
        }
        try {
          localStorage.removeItem(STORAGE_LICENSE_KEY);
        } catch (e) {}
        setProLicense(null);
        return false;
      }
    } catch (e) {
      return false;
    } finally {
      setIsVerifyingKey(false);
    }
  };

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const h = now.getHours();
    setTodayDate({ year: y, month: m, day: d, hour: h });
    setViewYear(y);
    setViewMonth(m);
    setSelectedDay(d);

    let initY = 1990;
    let initM = 6;
    let initD = 15;

    try {
      const savedProfiles = JSON.parse(localStorage.getItem(STORAGE_PROFILES_KEY) || '[]');
      const savedActive = localStorage.getItem(STORAGE_ACTIVE_ID_KEY) || '';
      if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
        setProfiles(savedProfiles);
        const match = savedProfiles.find(p => p.id === savedActive) || savedProfiles[0];
        setActiveProfileId(match.id);
        setPName(match.name);
        setBYear(match.year);
        setBMonth(match.month);
        setBDay(match.day);
        setBShichen(match.shichen);
        setBGender(match.gender);
        setShowProfileForm(false);
        initY = match.year;
        initM = match.month;
        initD = match.day;
      }
    } catch (e) {}

    syncLunarFromSolar(initY, initM, initD);

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      const unlockParam = params.get('unlock');
      const payStatus = params.get('pay');

      if (tab === 'bazi') {
        setFreeTab('bazi');
        setTimeout(() => document.getElementById('calendar-bazi')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 220);
      } else if (tab === 'zodiac') {
        setFreeTab('zodiac');
        setTimeout(() => document.getElementById('calendar-bazi')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 220);
      } else if (tab === 'ziwei') {
        setCoreTab('ziwei');
        setTimeout(() => document.getElementById('zimo-portal')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 220);
      } else if (tab === 'pro' || unlockParam) {
        setCoreTab('pro');
        setTimeout(() => document.getElementById('zimo-portal')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 220);
      }

      if (payStatus === 'fail') {
        setCoreTab('pro');
        setProNotice('綠界付款未完成或已取消，若已扣款請至官網聯繫頁面或來信洽詢查詢。');
      }

      if (unlockParam) {
        verifyLicenseWithServer(unlockParam, true).then(() => {
          const cleanUrl = `${window.location.pathname}?tab=pro`;
          window.history.replaceState({}, '', cleanUrl);
        });
      } else {
        try {
          const cached = JSON.parse(localStorage.getItem(STORAGE_LICENSE_KEY) || 'null');
          if (cached && cached.key) {
            setProLicense(cached);
            verifyLicenseWithServer(cached.key, false);
          }
        } catch (e) {}
      }
    }

    setMounted(true);
  }, []);

  const activeProfile = useMemo(
    () => profiles.find(p => p.id === activeProfileId) || null,
    [profiles, activeProfileId]
  );

  const baziResult = useMemo(() => {
    if (!activeProfile) return null;
    return calculateFullBazi(
      activeProfile.year,
      activeProfile.month,
      activeProfile.day,
      activeProfile.shichen,
      activeProfile.gender,
      todayDate.year
    );
  }, [activeProfile, todayDate.year]);

  useEffect(() => {
    if (baziResult) {
      setSelectedDayunIdx(baziResult.currentDayunIdx);
      const dy = baziResult.dayunList[baziResult.currentDayunIdx];
      const nowLnIdx = dy ? Math.max(0, dy.liunian.findIndex(ln => ln.year === todayDate.year)) : 0;
      setSelectedLiunianIdx(nowLnIdx);
      if (onBaziCalculated) {
        onBaziCalculated(baziResult);
      }
    }
  }, [baziResult, todayDate.year]);

  const solarTermsMap = useMemo(() => getYearSolarTermsMap(viewYear), [viewYear]);

  const almanac = useMemo(
    () => getTongshuAlmanac(viewYear, viewMonth, selectedDay, solarTermsMap),
    [viewYear, viewMonth, selectedDay, solarTermsMap]
  );

  const monthCalendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(viewYear, viewMonth - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const lunar = getLunarText(viewYear, viewMonth, d);
      const term = solarTermsMap[`${viewYear}-${viewMonth}-${d}`] || '';
      cells.push({
        day: d,
        subLabel: term || (lunar.dayStr === '初一' ? lunar.monthStr : lunar.dayStr),
        isTerm: Boolean(term),
      });
    }
    return cells;
  }, [viewYear, viewMonth, solarTermsMap]);

  const selectedZodiacFortune = useMemo(() => {
    if (selectedZodiac === null) return null;
    return getRichZodiacDailyFortune(selectedZodiac, almanac);
  }, [selectedZodiac, almanac]);

  const lunarYearData = useMemo(() => buildLunarYearData(lYear), [lYear]);
  const activeLunarMonthObj = useMemo(
    () => lunarYearData.months.find(m => m.key === lMonthKey) || lunarYearData.months[0] || { key: '1-0', label: '正月', days: 30 },
    [lunarYearData, lMonthKey]
  );
  const daysInBirthMonth = new Date(bYear, bMonth, 0).getDate();
  const safeSolarDay = Math.min(bDay, daysInBirthMonth);
  const liveLunarPreview = useMemo(
    () => solarToLunarExact(bYear, bMonth, safeSolarDay),
    [bYear, bMonth, safeSolarDay]
  );

  const handleStartZimo = (e) => {
    e.preventDefault();
    if (typeof window === 'undefined') return;
    const cleaned = zimoDigits.replace(/[^0-9]/g, '').slice(0, 24);
    const params = new URLSearchParams();
    params.set('nt', zimoNumType);
    if (cleaned) params.set('n', cleaned);
    if (activeProfile) {
      const stamp10 = `${activeProfile.year}${String(activeProfile.month).padStart(2, '0')}${String(activeProfile.day).padStart(2, '0')}${String(activeProfile.shichen).padStart(2, '0')}`;
      params.set('t', stamp10);
      params.set('cat', activeProfile.gender === 'male' ? 'career' : 'choice');
    }
    params.set('from', 'home');
    window.location.href = `/zimo?${params.toString()}`;
  };

  const goToProTab = () => {
    setCoreTab('pro');
    document.getElementById('zimo-portal')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
      yData.months.find(m => m.key === nextMKey) ||
      yData.months.find(m => m.key === mNumFallback) ||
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

  const handleSwitchInputMode = (mode) => {
    if (mode === calInputMode) return;
    if (mode === 'lunar') {
      syncLunarFromSolar(bYear, bMonth, safeSolarDay);
    } else {
      const sv = lunarToSolarExact(lYear, activeLunarMonthObj.key, Math.min(lDay, activeLunarMonthObj.days));
      setBYear(sv.year);
      setBMonth(sv.month);
      setBDay(sv.day);
    }
    setCalInputMode(mode);
  };

  const persistProfiles = (nextList, nextActiveId) => {
    setProfiles(nextList);
    setActiveProfileId(nextActiveId);
    try {
      localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(nextList));
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, nextActiveId);
    } catch (e) {}
  };

  const saveCurrentFormProfile = () => {
    let finalY = Number(bYear);
    let finalM = Number(bMonth);
    let finalD = safeSolarDay;

    if (calInputMode === 'lunar') {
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
      p => p.year === newProfile.year && p.month === newProfile.month && p.day === newProfile.day && p.shichen === newProfile.shichen && p.gender === newProfile.gender
    );
    if (duplicate) {
      const updated = profiles.map(p => (p.id === duplicate.id ? { ...p, name: cleanName } : p));
      persistProfiles(updated, duplicate.id);
    } else {
      const nextList = [newProfile, ...profiles].slice(0, 12);
      persistProfiles(nextList, newProfile.id);
    }
    setShowProfileForm(false);
    setActiveShensha(null);
    return newProfile;
  };

  const handleSaveAndRunBazi = (e) => {
    e.preventDefault();
    saveCurrentFormProfile();
  };

  const handleSaveAndRunZiwei = (e) => {
    e.preventDefault();
    const pf = saveCurrentFormProfile();
    if (typeof window === 'undefined') return;
    const compactD = `${pf.year}${String(pf.month).padStart(2, '0')}${String(pf.day).padStart(2, '0')}`;
    const gCode = pf.gender === 'male' ? 'm' : 'f';
    window.location.href = `/ziwei?d=${compactD}&s=${pf.shichen}&g=${gCode}&from=home`;
  };

  const handleLaunchActiveZiwei = () => {
    if (typeof window === 'undefined') return;
    if (activeProfile) {
      const compactD = `${activeProfile.year}${String(activeProfile.month).padStart(2, '0')}${String(activeProfile.day).padStart(2, '0')}`;
      const gCode = activeProfile.gender === 'male' ? 'm' : 'f';
      window.location.href = `/ziwei?d=${compactD}&s=${activeProfile.shichen}&g=${gCode}&from=home`;
    } else {
      window.location.href = '/ziwei';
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
    setShowProfileForm(false);
    setActiveShensha(null);
    try {
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, pf.id);
    } catch (e) {}
  };

  const handleDeleteProfile = (id) => {
    const nextList = profiles.filter(p => p.id !== id);
    const nextId = nextList[0]?.id || '';
    persistProfiles(nextList, nextId);
    if (nextList.length === 0) setShowProfileForm(true);
  };

  const handleProCheckout = async (e) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || !buyerEmail.trim() || !buyerAddress.trim()) {
      alert('請完整填寫姓名、手機、Email（接收授權憑證）與發票收件地址');
      return;
    }
    if (!proAgreed) {
      alert('請先勾選同意「數位授權不適用 7 天鑑賞期聲明」');
      return;
    }

    const planObj = PRO_PLANS.find(p => p.key === selectedPlan) || PRO_PLANS[2];
    setIsPayingPro(true);
    try {
      const res = await fetch('/api/ecpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proPlan: planObj.key,
          itemName: `品心專業八字細盤（${planObj.title}）`,
          totalAmount: planObj.price,
          customerName: buyerName.trim(),
          customerPhone: buyerPhone.trim(),
          customerEmail: buyerEmail.trim(),
          shippingAddress: buyerAddress.trim(),
          remark: `專業細盤四階方案：${planObj.title}`,
        }),
      });
      const result = await res.json();
      if (result.success && result.gatewayUrl && result.params) {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = result.gatewayUrl;
        Object.entries(result.params).forEach(([k, v]) => {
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
      alert('建立綠界結帳失敗：' + (result.error || '請稍後再試'));
    } catch (err) {
      alert('連線伺服器發生錯誤，請稍後再試');
    } finally {
      setIsPayingPro(false);
    }
  };

  const handleRestoreSubmit = async (e) => {
    e.preventDefault();
    const ok = await verifyLicenseWithServer(restoreInput, false);
    if (ok) {
      setRestoreInput('');
      setShowRestoreBox(false);
      setProNotice('授權憑證驗證成功，已為您恢復專業八字細盤完整權限。');
    } else {
      alert('憑證無效、格式不符或已到期，請複製信箱中的完整授權碼（或確認老師管理碼）。');
    }
  };

  const handlePrevMonth = () => {
    if (viewMonth === 1) { setViewYear(y => Math.max(1901, y - 1)); setViewMonth(12); }
    else setViewMonth(m => m - 1);
    setSelectedDay(1);
    setSelectedHourIdx(null);
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) { setViewYear(y => Math.min(2099, y + 1)); setViewMonth(1); }
    else setViewMonth(m => m + 1);
    setSelectedDay(1);
    setSelectedHourIdx(null);
  };

  const handleShiftSelectedDay = (delta) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth - 1, selectedDay + delta));
    const ny = dt.getUTCFullYear();
    const nm = dt.getUTCMonth() + 1;
    const nd = dt.getUTCDate();
    if (ny < 1901 || ny > 2099) return;
    setViewYear(ny);
    setViewMonth(nm);
    setSelectedDay(nd);
    setSelectedHourIdx(null);
  };

  const handleJumpToday = () => {
    setViewYear(todayDate.year);
    setViewMonth(todayDate.month);
    setSelectedDay(todayDate.day);
    setSelectedHourIdx(null);
  };

  const scrollToPaidServices = () => {
    document.getElementById('metaphysics-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyShareUrl = () => {
    if (typeof window === 'undefined') return;
    const url = window.location.origin + '/calendar';
    navigator.clipboard.writeText(url);
    alert('已複製「品心美學・通書萬年曆與免費八字排盤」專屬分享連結！');
  };

  const activeDayun = baziResult?.dayunList[selectedDayunIdx] || baziResult?.dayunList[0] || null;
  const activeLiunian = activeDayun?.liunian[selectedLiunianIdx] || activeDayun?.liunian[0] || null;

  const liuyueList = useMemo(() => {
    if (!baziResult || !activeLiunian) return [];
    return getLiuyueForYear(activeLiunian.year, baziResult.dayMasterIdx);
  }, [baziResult, activeLiunian]);

  const dynamicInteractions = useMemo(() => {
    if (!baziResult) return { stemItems: [], branchItems: [] };
    if (interactionScope === 'natal' || !activeDayun || !activeLiunian) {
      return baziResult.natalInteractions;
    }
    return analyzeInteractions([
      ...baziResult.pillars,
      { label: '大運', stemIdx: activeDayun.stemIdx, branchIdx: activeDayun.branchIdx, stem: activeDayun.stem, branch: activeDayun.branch },
      { label: '流年', stemIdx: activeLiunian.stemIdx, branchIdx: activeLiunian.branchIdx, stem: activeLiunian.stem, branch: activeLiunian.branch },
    ]);
  }, [baziResult, interactionScope, activeDayun, activeLiunian]);

  const isViewingToday = viewYear === todayDate.year && viewMonth === todayDate.month && selectedDay === todayDate.day;
  const currentLiveHourIdx = Math.floor(((todayDate.hour + 1) % 24) / 2);

  const handleCopyProReport = () => {
    if (!baziResult || !activeProfile) return;
    const text = formatProTextReport(activeProfile.name, activeProfile.gender, baziResult, activeDayun, activeLiunian);
    navigator.clipboard.writeText(text);
    alert('已複製完整專業八字細盤底稿，可直接貼至備忘錄保存！');
  };

  const expiresDisplay = proLicense
    ? (proLicense.isMaster ? '老師永久管理權限' : proLicense.isLifetime ? '終身永久有效' : `效期至 ${new Date(proLicense.expiresAt + 8 * 3600000).toISOString().slice(0, 10)}`)
    : '';

  const selectedNumTypeObj = PERSONAL_NUMBER_TYPES.find(t => t.key === zimoNumType) || PERSONAL_NUMBER_TYPES[0];

  const coreBanner = coreTab === 'ziwei'
    ? { title: '品心美學・紫微斗數', sub: '正統正規 ・ 十二宮三方四正 ・ 指引方向' }
    : coreTab === 'pro'
      ? { title: '專業八字細盤系統', sub: '命理三垣 ・ 全套神煞 ・ 歲運聯動' }
      : { title: '動態萬年曆・八字科學和數', sub: '八字扶抑 ・ 科學和數 ・ 指引方向' };

  const getScoreBarColor = (val) => {
    if (val >= 84) return 'linear-gradient(90deg, #2D6A44 0%, #3E8B5B 100%)';
    if (val >= 74) return 'linear-gradient(90deg, #9A7234 0%, #C29543 100%)';
    return 'linear-gradient(90deg, #9A3426 0%, #C15948 100%)';
  };

  const renderBirthForm = (buttonLabel, onSubmitFn = handleSaveAndRunBazi) => (
    <form onSubmit={onSubmitFn} className="cb-birth-form">
      <div className="cb-top-pair">
        <input
          type="text"
          className="cb-input"
          value={pName}
          onChange={(e) => setPName(e.target.value)}
          placeholder="稱呼（選填，如：自己）"
        />
        <select className="cb-select" value={bGender} onChange={(e) => setBGender(e.target.value)}>
          <option value="female">女命（坤造）</option>
          <option value="male">男命（乾造）</option>
        </select>
      </div>

      <div className="cb-calmode-row">
        <span className="cb-calmode-title">輸入曆法（陰陽曆自動轉換）</span>
        <div className="cb-calmode-pills" role="group" aria-label="切換陽曆或陰曆輸入">
          <button
            type="button"
            className={`cb-calmode-btn${calInputMode === 'solar' ? ' active' : ''}`}
            onClick={() => handleSwitchInputMode('solar')}
          >
            陽曆（國曆）
          </button>
          <button
            type="button"
            className={`cb-calmode-btn${calInputMode === 'lunar' ? ' active' : ''}`}
            onClick={() => handleSwitchInputMode('lunar')}
          >
            陰曆（農曆）
          </button>
        </div>
      </div>

      {calInputMode === 'solar' ? (
        <div className="cb-form-grid">
          <select className="cb-select" value={bYear} onChange={(e) => handleSolarChange(Number(e.target.value), bMonth, safeSolarDay)}>
            {Array.from({ length: 110 }, (_, i) => 2026 - i).map(y => <option key={y} value={y}>{y} 年</option>)}
          </select>
          <select className="cb-select" value={bMonth} onChange={(e) => handleSolarChange(bYear, Number(e.target.value), safeSolarDay)}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{m} 月</option>)}
          </select>
          <select className="cb-select" value={safeSolarDay} onChange={(e) => handleSolarChange(bYear, bMonth, Number(e.target.value))}>
            {Array.from({ length: daysInBirthMonth }, (_, i) => i + 1).map(d => <option key={d} value={d}>{d} 日</option>)}
          </select>
        </div>
      ) : (
        <div className="cb-form-grid">
          <select className="cb-select" value={lYear} onChange={(e) => handleLunarChange(Number(e.target.value), activeLunarMonthObj.key, lDay)}>
            {Array.from({ length: 110 }, (_, i) => 2026 - i).map(y => <option key={y} value={y}>農曆 {y} 年</option>)}
          </select>
          <select className="cb-select" value={activeLunarMonthObj.key} onChange={(e) => handleLunarChange(lYear, e.target.value, lDay)}>
            {lunarYearData.months.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
          <select className="cb-select" value={Math.min(lDay, activeLunarMonthObj.days)} onChange={(e) => handleLunarChange(lYear, activeLunarMonthObj.key, Number(e.target.value))}>
            {Array.from({ length: activeLunarMonthObj.days }, (_, i) => i + 1).map(d => <option key={d} value={d}>{LUNAR_DAYS_CN[d - 1]}</option>)}
          </select>
        </div>
      )}

      {mounted && (
        <div className="cb-conv-hint">
          {calInputMode === 'solar' ? (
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
        <select className="cb-select" value={bShichen} onChange={(e) => setBShichen(Number(e.target.value))}>
          {SHICHEN_OPTIONS.map((opt, idx) => <option key={opt.label} value={idx}>{opt.label}</option>)}
        </select>
      </div>

      <button type="submit" className="btn-art-buy" style={{ height: '42px', fontSize: '0.88rem' }}>{buttonLabel}</button>
      <p style={{ fontSize: '0.73rem', color: '#6E6258', textAlign: 'center', marginTop: '8px', marginBottom: 0 }}>
        生辰僅存於您的手機瀏覽器中，免登入即可切換多組檔案，免費盤、紫墨、紫微與專業細盤同步共用。
      </p>
    </form>
  );

  return (
    <div id="cb-suite">
      <style jsx global>{`
        #cb-suite .cb-tabs-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 5px;
          margin-bottom: 12px;
        }
        #cb-suite .cb-tab-btn {
          min-height: 41px;
          padding: 8px 2px;
          border-radius: 9px;
          background: #FCF9F3 !important;
          border: 1.25px solid rgba(140, 106, 62, 0.42) !important;
          color: #2B1F17 !important;
          font-size: clamp(10.5px, 2.85vw, 13px);
          font-weight: 700;
          letter-spacing: 0.1px;
          white-space: nowrap;
          word-break: keep-all;
          overflow: hidden;
          cursor: pointer;
          transition: 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          line-height: 1.2;
        }
        #cb-suite .cb-tab-btn.cb-tab-flagship {
          border-color: rgba(154, 52, 38, 0.65) !important;
          color: #9A3426 !important;
        }
        #cb-suite .cb-tab-btn.cb-tab-ziwei {
          border-color: rgba(154, 114, 52, 0.72) !important;
          color: #6B4812 !important;
        }
        #cb-suite .cb-tab-btn.pro-tab {
          border-color: #B68A3E !important;
        }
        #cb-suite .cb-tab-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border: 1.3px solid #A87C32 !important;
          box-shadow: 0 3px 10px rgba(58, 40, 29, 0.2);
        }
        #cb-suite .cb-panel {
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.3);
          box-shadow: 0 2px 10px rgba(74, 53, 40, 0.06);
          border-radius: 10px;
          padding: 16px 13px;
          margin-bottom: 12px;
        }

        /* 動態萬年曆科學和數：五大切身數字類型按鈕與說明框 */
        #cb-suite .zm-badge {
          display: inline-block;
          padding: 3px 13px;
          border-radius: 12px;
          background: #9A3426;
          color: #FCF9F3;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.8px;
          margin-bottom: 9px;
        }
        #cb-suite .zm-type-tabs-5 {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 5px;
          margin: 12px 0 9px 0;
        }
        #cb-suite .zm-type-tab {
          min-height: 38px;
          padding: 7px 2px;
          border-radius: 8px;
          background: #F7F1E6 !important;
          border: 1.2px solid rgba(140, 106, 62, 0.42) !important;
          color: #2B1F17 !important;
          font-size: clamp(11px, 2.9vw, 13px);
          font-weight: 700;
          letter-spacing: 0.4px;
          text-align: center;
          white-space: nowrap;
          cursor: pointer;
          transition: 0.16s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        #cb-suite .zm-type-tab.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border: 1.3px solid #A87C32 !important;
          box-shadow: 0 3px 10px rgba(58, 40, 29, 0.2);
        }
        #cb-suite .zm-cat-desc-box {
          background: linear-gradient(180deg, #FFFDF9 0%, #F7EFE2 100%);
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-left: 3.5px solid #9A3426;
          border-radius: 8px;
          padding: 9px 11px;
          margin-bottom: 11px;
          text-align: left;
          line-height: 1.55;
        }
        #cb-suite .zm-cat-desc-title {
          font-size: 0.86rem;
          font-weight: 800;
          color: #241810;
          letter-spacing: 0.4px;
          margin-bottom: 2px;
        }
        #cb-suite .zm-cat-desc-text {
          font-size: 0.77rem;
          color: #4A443F;
        }
        #cb-suite .zm-home-digits {
          text-align: center;
          font-size: 1.16rem !important;
          font-weight: 800 !important;
          letter-spacing: 2.2px;
          min-height: 48px !important;
        }

        /* 傳統通書權威日曆（紅字置左，左右兩欄垂直置中、均衡呼應） */
        #cb-suite .ts-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          color: #FCF7EE;
          border-radius: 8px;
          padding: 8px 11px;
          font-size: 0.77rem;
          font-weight: 700;
          margin-bottom: 10px;
        }
        #cb-suite .ts-hero {
          display: grid;
          grid-template-columns: minmax(0, 1.24fr) minmax(0, 1fr);
          gap: 10px;
          align-items: stretch;
          padding: 8px 4px 12px 4px;
          border-bottom: 1.2px dashed rgba(140, 106, 62, 0.36);
          margin-bottom: 10px;
        }
        #cb-suite .ts-hero-left {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        #cb-suite .ts-big-day {
          box-sizing: border-box;
          flex-shrink: 0;
          width: 72px;
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(180deg, #FFFDF9 0%, #F4E9D6 100%);
          border: 1.6px solid rgba(154, 52, 38, 0.48);
          box-shadow:
            inset 0 0 0 2.5px rgba(255, 253, 249, 0.9),
            inset 0 0 0 3.5px rgba(182, 138, 62, 0.36),
            0 4px 10px rgba(58, 40, 29, 0.12);
          border-radius: 13px;
          font-size: 2.55rem;
          font-weight: 900;
          color: #9A3426;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          text-align: center;
        }
        #cb-suite .ts-weekday-box {
          display: flex;
          flex-direction: column;
          justify-content: center;
          text-align: left;
          gap: 4px;
          min-width: 0;
        }
        #cb-suite .ts-hero-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          justify-content: center;
          text-align: right;
          border-left: 1px dashed rgba(140, 106, 62, 0.34);
          padding-left: 10px;
          gap: 4px;
          min-width: 0;
        }
        #cb-suite .ts-hero-main {
          font-size: clamp(14.5px, 3.8vw, 16.5px);
          font-weight: 800;
          color: #241810;
          line-height: 1.25;
          white-space: nowrap;
        }
        #cb-suite .ts-hero-sub {
          font-size: 0.74rem;
          font-weight: 700;
          color: #4A3528;
          line-height: 1.25;
          white-space: nowrap;
        }
        #cb-suite .ts-hero-note {
          font-size: 0.69rem;
          font-weight: 600;
          color: #855E1E;
          line-height: 1.25;
          white-space: nowrap;
        }
        #cb-suite .ts-badge-row { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: 5px; margin-bottom: 10px; }
        #cb-suite .ts-tag {
          font-size: 0.71rem;
          font-weight: 700;
          padding: 2px 9px;
          border-radius: 12px;
          background: #F4ECE0;
          border: 1px solid rgba(140, 106, 62, 0.35);
          color: #4A3528;
        }
        #cb-suite .ts-tag.red { background: #9A3426; border-color: #9A3426; color: #FCF9F3; }
        #cb-suite .ts-grid-6 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
        #cb-suite .ts-cell {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.28);
          border-radius: 7px;
          padding: 7px 4px;
          text-align: center;
        }
        #cb-suite .ts-cell-lbl { font-size: 0.68rem; color: #6E6258; margin-bottom: 2px; }
        #cb-suite .ts-cell-val { font-size: 0.94rem; font-weight: 800; color: #1A1816; }
        #cb-suite .ts-cell-sub { font-size: 0.67rem; color: #855E1E; font-weight: 700; margin-top: 1px; }
        #cb-suite .ts-dir-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 8px; }
        #cb-suite .ts-info-strip {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.26);
          border-radius: 8px;
          padding: 9px 10px;
          font-size: 0.78rem;
          line-height: 1.72;
          color: #1A1816;
          margin-bottom: 10px;
        }

        /* 每日十二時辰吉凶格 */
        #cb-suite .hr-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 4px;
          margin-top: 6px;
        }
        @media (min-width: 620px) {
          #cb-suite .hr-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); }
        }
        #cb-suite .hr-cell {
          background: #FFFDF9 !important;
          border: 1px solid rgba(140, 106, 62, 0.3) !important;
          border-radius: 7px;
          padding: 5px 1px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1px;
        }
        #cb-suite .hr-cell.active { border: 1.6px solid #3A281D !important; background: #F5ECDC !important; }
        #cb-suite .hr-cell.live { box-shadow: inset 0 0 0 1.4px #B68A3E; }
        #cb-suite .hr-grade { font-size: 0.76rem; font-weight: 900; padding: 1px 6px; border-radius: 6px; line-height: 1.2; }
        #cb-suite .hr-grade.good { background: #E6F3EA; color: #1E6B3A; }
        #cb-suite .hr-grade.mid { background: #F2EBE0; color: #7C5C2E; }
        #cb-suite .hr-grade.bad { background: #FBE9E7; color: #A62C22; }

        /* 共用月曆、升級版十二生肖深度運勢卡、大器表單 */
        #cb-suite .cb-cal-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin: 12px 0 4px 0; flex-wrap: wrap; }
        #cb-suite .cb-cal-btn {
          padding: 6px 12px;
          border-radius: 15px;
          background: #F7F1E6 !important;
          border: 1.2px solid #9A7234 !important;
          color: #2B1F17 !important;
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
        }
        #cb-suite .cb-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; margin-top: 8px; }
        #cb-suite .cb-cal-head { text-align: center; font-size: 0.74rem; color: #4A3528; padding: 4px 0; font-weight: 700; }
        #cb-suite .cb-cal-cell {
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.22) !important;
          border-radius: 7px;
          padding: 5px 2px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 45px;
        }
        #cb-suite .cb-cal-cell.selected {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          border-color: #A87C32 !important;
        }
        #cb-suite .cb-cal-cell.selected .cb-day-num,
        #cb-suite .cb-cal-cell.selected .cb-day-sub { color: #FCF7EE !important; }
        #cb-suite .cb-day-num { font-size: 0.85rem; font-weight: 700; color: #1A1816; line-height: 1.15; }
        #cb-suite .cb-day-sub { font-size: 0.62rem; color: #4A443F; line-height: 1.15; margin-top: 2px; white-space: nowrap; }
        #cb-suite .cb-day-sub.term { color: #9A3426; font-weight: 700; }
        #cb-suite .cb-zodiac-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
        @media (min-width: 560px) { #cb-suite .cb-zodiac-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        #cb-suite .cb-zodiac-btn {
          padding: 8px 4px;
          border-radius: 8px;
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.34) !important;
          color: #1A1816 !important;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
        }
        #cb-suite .cb-zodiac-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #A87C32 !important;
        }
        #cb-suite .cb-fortune-card {
          margin-top: 12px;
          background: #FFFDF9;
          border: 1.4px solid rgba(168, 124, 50, 0.62);
          box-shadow: 0 3px 12px rgba(74, 53, 40, 0.08);
          border-radius: 11px;
          padding: 13px 12px;
          font-size: 0.82rem;
          line-height: 1.76;
          color: #1A1816;
        }
        #cb-suite .zd-top-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding-bottom: 11px;
          margin-bottom: 11px;
          border-bottom: 1.2px dashed rgba(140, 106, 62, 0.36);
        }
        #cb-suite .zd-score-box {
          flex-shrink: 0;
          min-width: 78px;
          padding: 7px 9px;
          border-radius: 10px;
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          border: 1.4px solid #C29543;
          text-align: center;
          color: #FCF7EE;
        }
        #cb-suite .zd-score-num {
          font-size: 1.55rem;
          font-weight: 900;
          line-height: 1.05;
          color: #FCE6A6;
          font-variant-numeric: tabular-nums;
        }
        #cb-suite .zd-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-top: 5px;
        }
        #cb-suite .zd-tag {
          font-size: 0.68rem;
          font-weight: 700;
          padding: 1px 7px;
          border-radius: 10px;
          background: #F4ECE0;
          border: 1px solid rgba(140, 106, 62, 0.35);
          color: #4A3528;
        }
        #cb-suite .zd-tag.accent {
          background: #9A3426;
          border-color: #9A3426;
          color: #FCF9F3;
        }
        #cb-suite .zd-meter-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          margin-bottom: 11px;
        }
        #cb-suite .zd-meter-item {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.26);
          border-radius: 8px;
          padding: 7px 9px;
        }
        #cb-suite .zd-meter-track {
          width: 100%;
          height: 6px;
          border-radius: 4px;
          background: #E6DAC6;
          overflow: hidden;
          margin-top: 5px;
        }
        #cb-suite .zd-info-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 7px;
          margin: 10px 0;
        }
        #cb-suite .zd-info-tile {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.26);
          border-radius: 8px;
          padding: 7px 8px;
          line-height: 1.5;
        }
        #cb-suite .cb-color-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #FCF9F3;
          border: 1px solid rgba(140, 106, 62, 0.42);
          border-radius: 14px;
          padding: 3px 10px;
          font-size: 0.77rem;
          color: #2B1F17;
          font-weight: 700;
        }

        /* 大器滿版表單 */
        #cb-suite .cb-birth-form { width: 100%; }
        #cb-suite .cb-top-pair { display: grid; grid-template-columns: 1.25fr 1fr; gap: 8px; margin-bottom: 10px; }
        #cb-suite .cb-form-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 10px; }
        #cb-suite .cb-select,
        #cb-suite .cb-input {
          width: 100%;
          min-height: 44px;
          padding: 10px 11px;
          background: #FFFDF9 !important;
          border: 1.25px solid rgba(140, 106, 62, 0.48) !important;
          color: #1A1816 !important;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
          line-height: 1.35;
          margin-bottom: 0 !important;
          box-shadow: inset 0 1px 2px rgba(74, 53, 40, 0.04);
        }
        #cb-suite .cb-calmode-row {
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
        #cb-suite .cb-calmode-title { font-size: 0.8rem; font-weight: 700; color: #4A3528; }
        #cb-suite .cb-calmode-pills { display: inline-flex; background: #E8DEC9; border-radius: 18px; padding: 3px; gap: 3px; }
        #cb-suite .cb-calmode-btn {
          padding: 6px 12px;
          border-radius: 15px;
          border: none !important;
          background: transparent !important;
          color: #4A3528 !important;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }
        #cb-suite .cb-calmode-btn.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          box-shadow: 0 2px 6px rgba(58, 40, 29, 0.2);
        }
        #cb-suite .cb-conv-hint {
          background: #FFFDF7;
          border: 1.25px dashed rgba(168, 124, 50, 0.65);
          border-radius: 8px;
          padding: 8px 11px;
          margin-bottom: 10px;
          font-size: 0.82rem;
          color: #241810;
          text-align: center;
        }
        #cb-suite .pf-bar { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 10px; }
        #cb-suite .pf-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 12px;
          border-radius: 16px;
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.4) !important;
          color: #2B1F17 !important;
          font-size: 0.78rem;
          font-weight: 700;
          white-space: nowrap;
          cursor: pointer;
          flex-shrink: 0;
        }
        #cb-suite .pf-pill.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%) !important;
          color: #FCF7EE !important;
          border-color: #B68A3E !important;
        }

        /* 免費版基礎四柱卡片 */
        #cb-suite .free-four { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin: 10px 0; }
        #cb-suite .free-col {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 8px;
          padding: 9px 4px;
          text-align: center;
        }
        #cb-suite .free-col.dm { border: 1.5px solid #9A3426; background: #FFFBF4; }

        /* 專業細盤全表與三垣表 */
        #cb-suite .bz-table {
          width: 100%;
          border: 1px solid rgba(140, 106, 62, 0.4);
          border-radius: 9px;
          overflow: hidden;
          background: #FFFDF9;
          margin: 10px 0 12px 0;
        }
        #cb-suite .bz-row {
          display: grid;
          grid-template-columns: 46px repeat(4, minmax(0, 1fr));
          border-bottom: 1px solid rgba(140, 106, 62, 0.2);
          align-items: stretch;
        }
        #cb-suite .bz-row.cols-3 { grid-template-columns: 46px repeat(3, minmax(0, 1fr)); }
        #cb-suite .bz-row:last-child { border-bottom: none; }
        #cb-suite .bz-row.head { background: linear-gradient(180deg, #5A4030 0%, #3F2C20 100%); color: #FCF7EE; font-weight: 700; font-size: 0.75rem; }
        #cb-suite .bz-row.alt { background: #F9F4EA; }
        #cb-suite .bz-cell {
          padding: 7px 2px;
          text-align: center;
          font-size: 0.74rem;
          line-height: 1.4;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-right: 1px solid rgba(140, 106, 62, 0.14);
          min-width: 0;
        }
        #cb-suite .bz-cell:last-child { border-right: none; }
        #cb-suite .bz-cell.lbl { background: #EFE7D9; color: #4A3528; font-weight: 700; font-size: 0.71rem; }
        #cb-suite .bz-row.head .bz-cell.lbl { background: transparent; color: #F2DFB8; }
        #cb-suite .bz-char { font-size: 1.36rem; font-weight: 800; line-height: 1.25; }
        #cb-suite .bz-dm-mark { background: #FFF8EB; }
        #cb-suite .bz-ss-btn {
          background: #F4ECE0 !important;
          border: 1px solid rgba(140, 106, 62, 0.32) !important;
          color: #2B1F17 !important;
          border-radius: 5px;
          padding: 2px 4px;
          margin: 2px 0;
          font-size: 0.66rem;
          font-weight: 600;
          line-height: 1.22;
          cursor: pointer;
          max-width: 100%;
          word-break: keep-all;
        }

        /* 大運／流年／流月連動列 */
        #cb-suite .dy-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
        @media (min-width: 560px) { #cb-suite .dy-strip { grid-template-columns: repeat(8, minmax(0, 1fr)); } }
        #cb-suite .dy-card {
          background: #F7F1E6 !important;
          border: 1.2px solid rgba(140, 106, 62, 0.3) !important;
          border-radius: 8px;
          padding: 6px 2px;
          text-align: center;
          cursor: pointer;
        }
        #cb-suite .dy-card.active { background: #FFFDF7 !important; border: 1.8px solid #A87C32 !important; box-shadow: 0 2px 8px rgba(168, 124, 50, 0.25); }
        #cb-suite .ln-strip { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
        @media (min-width: 560px) { #cb-suite .ln-strip { grid-template-columns: repeat(10, minmax(0, 1fr)); } }
        #cb-suite .ln-card {
          background: #FFFDF9 !important;
          border: 1px solid rgba(140, 106, 62, 0.28) !important;
          border-radius: 7px;
          padding: 5px 2px;
          text-align: center;
          cursor: pointer;
        }
        #cb-suite .ln-card.active { border: 1.8px solid #9A3426 !important; background: #FFF7F0 !important; }
        #cb-suite .ly-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
        @media (min-width: 560px) { #cb-suite .ly-strip { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        #cb-suite .ly-card { background: #F7F1E6; border: 1px solid rgba(140, 106, 62, 0.25); border-radius: 7px; padding: 5px 3px; text-align: center; }

        /* 五行能量 */
        #cb-suite .en-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px; }
        #cb-suite .en-tab {
          padding: 7px 4px;
          border-radius: 7px;
          background: #F7F1E6 !important;
          border: 1px solid rgba(140, 106, 62, 0.35) !important;
          color: #4A3528 !important;
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
        }
        #cb-suite .en-tab.active { background: #FFFDF9 !important; border: 1.5px solid #3A281D !important; color: #1A1816 !important; }
        #cb-suite .en-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin-bottom: 10px; }
        #cb-suite .en-item { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
        #cb-suite .en-circle {
          width: 38px; height: 38px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; font-size: 0.96rem; border: 1.5px solid currentColor;
        }
        #cb-suite .wx-bar {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.26);
          border-radius: 7px;
          padding: 6px 4px;
          text-align: center;
          font-size: 0.75rem;
          font-weight: 700;
          color: #855E1E;
          margin-bottom: 12px;
        }
        #cb-suite .party-track { height: 11px; border-radius: 8px; overflow: hidden; display: flex; background: #E8DEC9; margin: 8px 0 5px 0; }

        /* 專業細盤四階收費卡片 */
        #cb-suite .plan-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 12px 0; }
        #cb-suite .plan-card {
          background: #FFFDF9 !important;
          border: 1.3px solid rgba(140, 106, 62, 0.38) !important;
          border-radius: 10px;
          padding: 11px 9px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
          transition: 0.15s;
        }
        #cb-suite .plan-card.active { background: #FFF8EA !important; border: 2px solid #9A3426 !important; box-shadow: 0 3px 10px rgba(154, 52, 38, 0.16); }
        #cb-suite .plan-badge { font-size: 0.65rem; font-weight: 700; padding: 1px 7px; border-radius: 10px; background: #EFE4D1; color: #855E1E; }
        #cb-suite .plan-card.active .plan-badge { background: #9A3426; color: #FCF9F3; }
        #cb-suite .cb-share-bar { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
      `}</style>

      {/* 上區：每日免費查詢（置於創立初衷下方，進站即可查詢） */}
      <section id="calendar-bazi" className="section-block" style={{ scrollMarginTop: '72px', marginTop: standalone ? '0' : '28px' }}>
        <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
          <h3 className="banner-title">正統通書萬年曆・免費排盤</h3>
          <AntiqueGoldDivider id={standalone ? 'div-cb-page' : 'div-cb-home'} />
          <p className="banner-sub">天文通書 ・ 12生肖 ・ 免費八字</p>
        </div>

        <p className="section-lead section-lead-center">
          嚴格依循<strong style={{ color: '#2B1F17' }}>立春換年、十二節令交節時刻與正統通書口訣</strong>精算；免費查詢每日通書、十二生肖運勢與<strong style={{ color: '#9A3426' }}>八字排盤</strong>。
        </p>

        <div className="cb-tabs-3" role="tablist" aria-label="每日免費查詢">
          <button
            type="button"
            className={`cb-tab-btn${freeTab === 'calendar' ? ' active' : ''}`}
            onClick={() => setFreeTab('calendar')}
          >
            免費萬年曆
          </button>
          <button
            type="button"
            className={`cb-tab-btn${freeTab === 'zodiac' ? ' active' : ''}`}
            onClick={() => setFreeTab('zodiac')}
          >
            免費生肖運勢
          </button>
          <button
            type="button"
            className={`cb-tab-btn${freeTab === 'bazi' ? ' active' : ''}`}
            onClick={() => setFreeTab('bazi')}
          >
            免費八字排盤
          </button>
        </div>

        {freeTab === 'calendar' && (
          <div className="cb-panel" style={{ marginBottom: 0 }}>
            <div className="ts-header">
              <span>{mounted ? `西元 ${viewYear} 年 ${viewMonth} 月｜民國 ${almanac.rocYear} 年` : '正在校準天文曆法...'}</span>
              <span>歲次 {almanac.yearPillar}【肖{ZODIACS[almanac.yearBranchIdx]}】</span>
            </div>

            <div className="ts-hero">
              <div className="ts-hero-left">
                <div className="ts-big-day" aria-label={`${selectedDay}日`}>
                  {selectedDay}
                </div>
                <div className="ts-weekday-box">
                  <div className="ts-hero-main">星期{almanac.weekday}</div>
                  <div className="ts-hero-sub">日課・{almanac.dayPillar}</div>
                  <div className="ts-hero-note">{almanac.dayNayin}</div>
                </div>
              </div>

              <div className="ts-hero-right">
                <div className="ts-hero-main">{almanac.lunar.monthStr}{almanac.lunar.dayStr}</div>
                <div className="ts-hero-sub">農曆・{almanac.lunar.monthSize}月</div>
                <div className="ts-hero-note">{almanac.monthPillar}月・{almanac.dayPillar}日</div>
              </div>
            </div>

            <div className="ts-badge-row">
              {almanac.solarTerm && <span className="ts-tag red">節氣・{almanac.solarTerm}</span>}
              {almanac.festivals.map(f => <span key={f} className="ts-tag red">{f}</span>)}
              {almanac.nextTerm && <span className="ts-tag">下個節氣：{almanac.nextTerm}</span>}
            </div>

            <div className="ts-grid-6">
              <div className="ts-cell">
                <div className="ts-cell-lbl">日課・五行</div>
                <div className="ts-cell-val">{almanac.dayPillar}</div>
                <div className="ts-cell-sub">{almanac.dayNayin}</div>
              </div>
              <div className="ts-cell">
                <div className="ts-cell-lbl">十二建除</div>
                <div className="ts-cell-val">{almanac.jianChu.name}日</div>
                <div className="ts-cell-sub">{almanac.jianChu.tag}</div>
              </div>
              <div className="ts-cell">
                <div className="ts-cell-lbl">紫白九星</div>
                <div className="ts-cell-val">{almanac.zibai}</div>
                <div className="ts-cell-sub">日飛九星</div>
              </div>
              <div className="ts-cell">
                <div className="ts-cell-lbl">二十八星宿</div>
                <div className="ts-cell-val">{almanac.mansion.name}宿</div>
                <div className="ts-cell-sub">{almanac.mansion.full}({almanac.mansion.luck})</div>
              </div>
              <div className="ts-cell">
                <div className="ts-cell-lbl">日沖・歲煞</div>
                <div className="ts-cell-val" style={{ color: '#9A3426' }}>沖{almanac.clashZodiac} {almanac.clashAge}歲</div>
                <div className="ts-cell-sub">{almanac.shaDir}（{almanac.clashPillar}）</div>
              </div>
              <div className="ts-cell">
                <div className="ts-cell-lbl">每日胎神</div>
                <div className="ts-cell-val" style={{ fontSize: '0.78rem' }}>{almanac.taishen.split(' ')[0]}</div>
                <div className="ts-cell-sub">{almanac.taishen.split(' ')[1] || ''}</div>
              </div>
            </div>

            <div className="ts-dir-strip">
              <div className="ts-cell" style={{ padding: '6px 4px' }}>
                <span style={{ fontSize: '0.7rem', color: '#6E6258' }}>喜神：</span>
                <strong style={{ fontSize: '0.82rem', color: '#9A3426' }}>{almanac.dirs.joy}</strong>
              </div>
              <div className="ts-cell" style={{ padding: '6px 4px' }}>
                <span style={{ fontSize: '0.7rem', color: '#6E6258' }}>財神：</span>
                <strong style={{ fontSize: '0.82rem', color: '#855E1E' }}>{almanac.dirs.wealth}</strong>
              </div>
              <div className="ts-cell" style={{ padding: '6px 4px' }}>
                <span style={{ fontSize: '0.7rem', color: '#6E6258' }}>福神：</span>
                <strong style={{ fontSize: '0.82rem', color: '#24613B' }}>{almanac.dirs.fortune}</strong>
              </div>
            </div>

            <div className="ts-info-strip">
              <div><strong style={{ color: '#24613B' }}>【宜】</strong>{almanac.jianChu.yi}</div>
              <div><strong style={{ color: '#9A3426' }}>【忌】</strong>{almanac.jianChu.ji}</div>
              <div style={{ marginTop: '5px', paddingTop: '5px', borderTop: '1px dashed rgba(140,106,62,0.28)', fontSize: '0.74rem', color: '#4A3528' }}>
                <div><strong>吉神宜趨：</strong>{almanac.jianChu.jiShen} ｜ <strong>凶神宜忌：</strong>{almanac.jianChu.xiongShen}</div>
                <div><strong>彭祖百忌：</strong>{almanac.pengzu}</div>
              </div>
            </div>

            <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '9px 8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', fontSize: '0.76rem' }}>
                <strong style={{ color: '#241810', whiteSpace: 'nowrap' }}>十二時辰吉凶（點擊看詳解）</strong>
                <span style={{ fontSize: '0.68rem', color: '#855E1E', fontWeight: 700, whiteSpace: 'nowrap' }}>五鼠遁・黃黑道</span>
              </div>

              <div className="hr-grid">
                {almanac.twelveHours.map((h) => {
                  const isLive = isViewingToday && h.branchIdx === currentLiveHourIdx;
                  const isDayClash = (h.branchIdx + 6) % 12 === almanac.dayBranchIdx;
                  const displayGrade = isDayClash ? '凶' : (h.grade === '吉' ? '吉' : '中');
                  const gradeCls = displayGrade === '吉' ? 'good' : displayGrade === '凶' ? 'bad' : 'mid';
                  return (
                    <button
                      key={h.branch}
                      type="button"
                      className={`hr-cell${selectedHourIdx === h.branchIdx ? ' active' : ''}${isLive ? ' live' : ''}`}
                      onClick={() => setSelectedHourIdx(selectedHourIdx === h.branchIdx ? null : h.branchIdx)}
                    >
                      <span style={{ fontSize: '0.6rem', color: '#6E6258', lineHeight: 1.1 }}>{h.range}</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#241810', lineHeight: 1.15 }}>
                        {h.pillar}
                      </span>
                      <span className={`hr-grade ${gradeCls}`}>{displayGrade}</span>
                    </button>
                  );
                })}
              </div>

              {selectedHourIdx !== null && almanac.twelveHours[selectedHourIdx] && (
                <div style={{ marginTop: '8px', background: '#FFFDF9', border: '1px solid #C29543', borderRadius: '7px', padding: '8px 10px', fontSize: '0.76rem', color: '#1A1816', lineHeight: 1.65 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: '#855E1E' }}>
                      {almanac.twelveHours[selectedHourIdx].pillar}時（{almanac.twelveHours[selectedHourIdx].range}點）｜{almanac.twelveHours[selectedHourIdx].godName}（{almanac.twelveHours[selectedHourIdx].isYellow ? '黃道' : '黑道'}）
                    </strong>
                    <span style={{ color: '#9A3426', fontWeight: 700 }}>沖{almanac.twelveHours[selectedHourIdx].clashZodiac}</span>
                  </div>
                  <div style={{ marginTop: '2px' }}>{almanac.twelveHours[selectedHourIdx].reason}</div>
                </div>
              )}
            </div>

            <div className="cb-cal-toolbar" style={{ paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.3)', marginTop: '12px' }}>
              <button type="button" className="cb-cal-btn" onClick={() => setShowFullMonth(prev => !prev)}>
                {showFullMonth ? '收合完整月曆' : '展開完整月曆'}
              </button>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="cb-cal-btn" onClick={handleJumpToday}>回到今日</button>
                <button type="button" className="cb-cal-btn" onClick={() => setFreeTab('zodiac')}>看今日生肖</button>
              </div>
            </div>

            {showFullMonth && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '6px', marginTop: '8px' }}>
                  <button type="button" className="cb-cal-btn" onClick={handlePrevMonth}>上月</button>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <select className="cb-select" style={{ width: 'auto', minHeight: '34px', padding: '4px 8px', fontSize: '0.79rem' }} value={viewYear} onChange={(e) => { setViewYear(Number(e.target.value)); setSelectedDay(1); }}>
                      {Array.from({ length: 150 }, (_, idx) => 1930 + idx).map(y => <option key={y} value={y}>{y}年</option>)}
                    </select>
                    <select className="cb-select" style={{ width: 'auto', minHeight: '34px', padding: '4px 8px', fontSize: '0.79rem' }} value={viewMonth} onChange={(e) => { setViewMonth(Number(e.target.value)); setSelectedDay(1); }}>
                      {Array.from({ length: 12 }, (_, idx) => idx + 1).map(m => <option key={m} value={m}>{m}月</option>)}
                    </select>
                  </div>
                  <button type="button" className="cb-cal-btn" onClick={handleNextMonth}>下月</button>
                </div>

                <div className="cb-cal-grid">
                  {WEEKDAYS.map(w => <div key={w} className="cb-cal-head">{w}</div>)}
                  {monthCalendarCells.map((cell, idx) =>
                    cell === null ? <div key={`empty-${idx}`} /> : (
                      <button
                        key={cell.day}
                        type="button"
                        className={`cb-cal-cell${selectedDay === cell.day ? ' selected' : ''}`}
                        onClick={() => { setSelectedDay(cell.day); setSelectedHourIdx(null); }}
                      >
                        <span className="cb-day-num">{cell.day}</span>
                        <span className={`cb-day-sub${cell.isTerm ? ' term' : ''}`}>{cell.subLabel}</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {freeTab === 'zodiac' && (
          <div className="cb-panel" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
              <div>
                <h4 style={{ color: '#2B1F17', fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                  十二生肖每日運勢
                </h4>
                <div style={{ fontSize: '0.74rem', color: '#855E1E', fontWeight: 700, marginTop: '2px' }}>
                  {viewYear}/{viewMonth}/{selectedDay}（星期{almanac.weekday}）｜{almanac.monthPillar}月・{almanac.dayPillar}日
                </div>
              </div>
              <div style={{ display: 'flex', gap: '5px' }}>
                <button type="button" className="cb-cal-btn" style={{ padding: '5px 9px', fontSize: '0.71rem' }} onClick={() => handleShiftSelectedDay(-1)}>前日</button>
                <button type="button" className="cb-cal-btn" style={{ padding: '5px 9px', fontSize: '0.71rem' }} onClick={handleJumpToday}>今日</button>
                <button type="button" className="cb-cal-btn" style={{ padding: '5px 9px', fontSize: '0.71rem' }} onClick={() => handleShiftSelectedDay(1)}>後日</button>
              </div>
            </div>

            <p style={{ fontSize: '0.77rem', color: '#4A443F', marginBottom: '6px', lineHeight: 1.65 }}>
              合參當日「{almanac.dayPillar}日」地支刑沖會合、日干十神引動與月令氣機精算，點選您的生肖查看今日總分與指引：
            </p>

            <div className="cb-zodiac-grid">
              {ZODIACS.map((z, idx) => (
                <button
                  key={z}
                  type="button"
                  className={`cb-zodiac-btn${selectedZodiac === idx ? ' active' : ''}`}
                  onClick={() => setSelectedZodiac(selectedZodiac === idx ? null : idx)}
                >
                  <span>生肖{z}</span>
                  <span style={{ fontSize: '0.66rem', opacity: 0.8 }}>{BRANCHES[idx]}・{BRANCH_ELEMENTS[idx]}</span>
                </button>
              ))}
            </div>

            {selectedZodiac !== null && selectedZodiacFortune ? (
              <div className="cb-fortune-card">
                <div className="zd-top-banner">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.73rem', color: '#855E1E', fontWeight: 700 }}>
                      生肖{selectedZodiacFortune.zodiacName}（{selectedZodiacFortune.zodiacBranch}・{selectedZodiacFortune.zodiacEl}）今日氣場
                    </div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#241810', lineHeight: 1.3, marginTop: '2px' }}>
                      {selectedZodiacFortune.relationHeadline}
                    </div>
                    <div className="zd-tags">
                      <span className="zd-tag accent">{selectedZodiacFortune.branchTag}</span>
                      <span className="zd-tag">{selectedZodiacFortune.tenGodTag}</span>
                      <span className="zd-tag">月令{selectedZodiacFortune.seasonState}</span>
                    </div>
                  </div>
                  <div className="zd-score-box">
                    <div style={{ fontSize: '0.63rem', color: '#E5C686', letterSpacing: '0.5px' }}>今日總分</div>
                    <div className="zd-score-num">
                      {selectedZodiacFortune.overallScore}
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, marginLeft: '2px' }}>分</span>
                    </div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#FCF7EE', marginTop: '2px' }}>
                      {selectedZodiacFortune.level}・{selectedZodiacFortune.stars}
                    </div>
                  </div>
                </div>

                <div className="zd-meter-grid">
                  {selectedZodiacFortune.scores.map((s) => (
                    <div key={s.key} className="zd-meter-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                        <span style={{ fontWeight: 700, color: '#4A3528' }}>{s.label}</span>
                        <strong style={{ color: s.value >= 84 ? '#24613B' : s.value >= 74 ? '#855E1E' : '#9A3426' }}>
                          {s.value} 分
                        </strong>
                      </div>
                      <div className="zd-meter-track">
                        <div style={{ width: `${s.value}%`, height: '100%', background: getScoreBarColor(s.value), borderRadius: '4px' }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: '9px' }}>
                  <div style={{ fontSize: '0.77rem', fontWeight: 800, color: '#855E1E', marginBottom: '2px' }}>
                    【干支氣機詳解】
                  </div>
                  <p style={{ margin: '0 0 8px 0', color: '#1A1816', fontSize: '0.81rem', lineHeight: 1.78 }}>
                    {selectedZodiacFortune.summary}
                  </p>
                  <div style={{ fontSize: '0.77rem', fontWeight: 800, color: '#9A3426', marginBottom: '2px' }}>
                    【紫墨行動指引】
                  </div>
                  <p style={{ margin: 0, color: '#2B1F17', fontSize: '0.81rem', lineHeight: 1.75 }}>
                    {selectedZodiacFortune.tip}
                  </p>
                </div>

                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.28)', borderRadius: '8px', padding: '8px 10px', fontSize: '0.77rem', lineHeight: 1.68 }}>
                  <div><strong style={{ color: '#24613B' }}>【今日宜】</strong>{selectedZodiacFortune.dailyYi}</div>
                  <div style={{ marginTop: '2px' }}><strong style={{ color: '#9A3426' }}>【今日忌】</strong>{selectedZodiacFortune.dailyJi}</div>
                </div>

                <div className="zd-info-grid">
                  <div className="zd-info-tile">
                    <div style={{ fontSize: '0.67rem', color: '#6E6258', fontWeight: 700 }}>今日專屬吉時</div>
                    <div style={{ fontSize: '0.76rem', color: '#241810', fontWeight: 800, marginTop: '2px' }}>
                      {selectedZodiacFortune.luckyHours.join('、') || '辰時・巳時'}
                    </div>
                  </div>
                  <div className="zd-info-tile">
                    <div style={{ fontSize: '0.67rem', color: '#6E6258', fontWeight: 700 }}>貴人與留意對象</div>
                    <div style={{ fontSize: '0.75rem', color: '#241810', fontWeight: 700, marginTop: '2px' }}>
                      <span style={{ color: '#24613B', fontWeight: 800 }}>貴人：</span>{selectedZodiacFortune.nobleZodiacs.join('、')}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#9A3426', fontWeight: 700 }}>
                      留意：{selectedZodiacFortune.cautionZodiac}
                    </div>
                  </div>
                  <div className="zd-info-tile">
                    <div style={{ fontSize: '0.67rem', color: '#6E6258', fontWeight: 700 }}>當日喜財吉方</div>
                    <div style={{ fontSize: '0.75rem', color: '#241810', fontWeight: 700, marginTop: '2px' }}>
                      喜神{selectedZodiacFortune.luckyDirs.joy}・財神{selectedZodiacFortune.luckyDirs.wealth}
                    </div>
                  </div>
                  <div className="zd-info-tile">
                    <div style={{ fontSize: '0.67rem', color: '#6E6258', fontWeight: 700 }}>月令氣機狀態</div>
                    <div style={{ fontSize: '0.74rem', color: '#4A3528', fontWeight: 700, marginTop: '2px' }}>
                      {selectedZodiacFortune.seasonNote}
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px dashed rgba(140, 106, 62, 0.34)', paddingTop: '9px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.77rem', color: '#4A443F', fontWeight: 700 }}>今日五行通關正色：</span>
                    <span className="cb-color-pill">
                      <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: selectedZodiacFortune.luckyColor.hex, border: '1px solid rgba(0,0,0,0.22)' }} />
                      {selectedZodiacFortune.luckyColor.name}（{selectedZodiacFortune.luckyEl}）
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#4A443F', lineHeight: 1.62 }}>
                    {selectedZodiacFortune.colorReason}（{selectedZodiacFortune.luckyColor.desc}）。
                  </div>
                </div>

                <div style={{ marginTop: '10px', background: '#4A3528', color: '#FCE6A6', borderRadius: '8px', padding: '9px 11px', fontSize: '0.78rem', fontWeight: 700, textAlign: 'center', lineHeight: 1.6, textWrap: 'balance' }}>
                  今日定心語：{selectedZodiacFortune.dailyMaxim}
                </div>
              </div>
            ) : (
              <div style={{ marginTop: '10px', background: '#F7F1E6', borderRadius: '8px', padding: '11px 10px', textAlign: 'center', fontSize: '0.76rem', color: '#6E6258', lineHeight: 1.65, textWrap: 'balance' }}>
                點選上方生肖，即可查看今日運勢總分、四維評析、專屬吉時與五行開運正色。
              </div>
            )}

            <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px' }}>
              <button type="button" className="btn-art-link" style={{ height: '33px' }} onClick={() => setFreeTab('calendar')}>
                查看今日通書與月曆
              </button>
              <a href="/zimo" className="btn-art-link" style={{ height: '33px', textDecoration: 'none', color: '#9A3426', borderColor: 'rgba(154,52,38,0.4)' }}>
                進階：動態萬年曆測算
              </a>
            </div>
          </div>
        )}

        {freeTab === 'bazi' && (
          <div className="cb-panel" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '6px' }}>
              <h4 style={{ color: '#2B1F17', fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                {activeProfile ? `${activeProfile.name} 的免費八字排盤` : '免費八字排盤'}
              </h4>
              {profiles.length > 0 && (
                <button type="button" className="cb-cal-btn" onClick={() => { setShowProfileForm(prev => !prev); if (!showProfileForm) setPName(''); }}>
                  {showProfileForm ? '收合表單' : '新增／編輯生辰'}
                </button>
              )}
            </div>

            {profiles.length > 0 && (
              <div className="pf-bar">
                {profiles.map(pf => (
                  <button key={pf.id} type="button" className={`pf-pill${pf.id === activeProfileId ? ' active' : ''}`} onClick={() => handleSwitchProfile(pf)}>
                    <span>{pf.name}（{pf.gender === 'male' ? '男' : '女'}）</span>
                    {profiles.length > 1 && pf.id === activeProfileId && (
                      <span role="button" aria-label="刪除" onClick={(e) => { e.stopPropagation(); handleDeleteProfile(pf.id); }} style={{ marginLeft: '3px', opacity: 0.85, fontSize: '0.72rem' }}>✕</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {showProfileForm && renderBirthForm('立即免費排出八字命盤')}

            {baziResult && (
              <div style={{ marginTop: showProfileForm ? '14px' : '4px' }}>
                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.3)', borderRadius: '8px', padding: '9px 11px', fontSize: '0.78rem', color: '#2B1F17', lineHeight: 1.65 }}>
                  <div><strong>陰曆（農曆）：</strong>{baziResult.lunarBirthFull}（屬{baziResult.zodiac}・{activeProfile.gender === 'male' ? '乾造' : '坤造'}）</div>
                  <div><strong>陽曆（國曆）：</strong>{baziResult.solarBirthFull}</div>
                </div>

                <div className="free-four">
                  {baziResult.pillars.map(p => (
                    <div key={p.label} className={`free-col${p.isDayMaster ? ' dm' : ''}`}>
                      <div style={{ fontSize: '0.7rem', color: '#6E6258' }}>{p.label}</div>
                      <div style={{ fontSize: '0.72rem', color: p.isDayMaster ? '#9A3426' : '#855E1E', fontWeight: 700, margin: '2px 0' }}>{p.tenGod}</div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: ELEMENT_COLOR[p.stemEl], lineHeight: 1.2 }}>{p.stem}</div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: ELEMENT_COLOR[p.branchEl], lineHeight: 1.2 }}>{p.branch}</div>
                      <div style={{ fontSize: '0.67rem', color: '#4A3528', marginTop: '4px' }}>{p.nayin}</div>
                      <div style={{ fontSize: '0.66rem', color: '#6E6258', marginTop: '2px' }}>
                        藏：{p.hidden.map(h => h.stem).join(' ')}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '5px', marginBottom: '10px' }}>
                  {ELEMENT_ORDER.map(el => (
                    <div key={el} style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '7px', padding: '6px 2px', textAlign: 'center', fontSize: '0.76rem' }}>
                      <div style={{ color: ELEMENT_COLOR[el], fontWeight: 800 }}>{el}</div>
                      <div style={{ color: '#1A1816', fontWeight: 700 }}>{baziResult.surfaceCounts[el]} 個</div>
                    </div>
                  ))}
                </div>

                <div style={{ fontSize: '0.79rem', color: '#1A1816', background: '#F7F1E6', borderRadius: '8px', padding: '10px 11px', border: '1px solid rgba(140, 106, 62, 0.28)', marginBottom: '10px', lineHeight: 1.72 }}>
                  <div><strong style={{ color: '#855E1E' }}>月令氣候初判：</strong>{baziResult.seasonClimate}</div>
                  <div style={{ marginTop: '3px', color: '#6E6258', fontSize: '0.74rem' }}>起運：{baziResult.startAgeDetail}</div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.79rem', color: '#4A3528', fontWeight: 800, marginBottom: '4px' }}>基礎八步大運</div>
                  <div className="dy-strip">
                    {baziResult.dayunList.map(dy => (
                      <div key={dy.startYear} className="dy-card" style={{ cursor: 'default' }}>
                        <div style={{ fontSize: '0.64rem', color: '#6E6258' }}>{dy.age}</div>
                        <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#1A1816', margin: '1px 0' }}>{dy.pillar}</div>
                        <div style={{ fontSize: '0.64rem', color: '#855E1E', fontWeight: 700 }}>{dy.tenGod}</div>
                        <div style={{ fontSize: '0.62rem', color: '#6E6258' }}>{dy.startYear}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: 'linear-gradient(180deg, #FFFDF7 0%, #F6ECDA 100%)', border: '1.5px solid #B68A3E', borderRadius: '9px', padding: '12px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#241810', marginBottom: '5px' }}>
                    進階解鎖「專業系統測算」完整細盤功能
                  </div>
                  <div style={{ fontSize: '0.76rem', color: '#4A3528', lineHeight: 1.72, marginBottom: '9px' }}>
                    包含：<strong>命理三垣（胎元・命宮・身宮）</strong>、<strong>30+全套神煞（含學堂・詞館・天月德・國印・紅鸞天喜）</strong>、副星與十二長生空亡、<strong>原局×大運×流年刑沖會合動態盤點</strong>、十二流月＋小運、五行能量％與一鍵複製專業底稿。
                  </div>
                  <button type="button" className="btn-art-buy" onClick={goToProTab}>
                    {proLicense ? '立即切換查看專業八字細盤' : '查看專業八字細盤解鎖方案（NT$ 199 起）'}
                  </button>
                </div>

                <button type="button" className="btn-art-link" style={{ height: '35px', fontSize: '0.78rem' }} onClick={scrollToPaidServices}>
                  已帶入生辰・前往預約老師人工親算批盤與擇日
                </button>
              </div>
            )}
          </div>
        )}

        <div className="cb-share-bar">
          <button type="button" className="btn btn-o" onClick={copyShareUrl} style={{ fontSize: '0.78rem', padding: '7px 14px' }}>
            複製通書萬年曆與排盤連結
          </button>
          {!standalone && (
            <a href="/calendar" className="btn btn-o" style={{ fontSize: '0.78rem', padding: '7px 14px', textDecoration: 'none' }}>
              開啟獨立大畫面版本
            </a>
          )}
        </div>
      </section>

      {/* 下區：進階數理命學（紫墨河洛測算・紫微斗數測算・專業系統測算） */}
      <section id="zimo-portal" className="section-block" style={{ scrollMarginTop: '72px', marginTop: '28px' }}>
        <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
          <h3 className="banner-title">{coreBanner.title}</h3>
          <AntiqueGoldDivider id={standalone ? 'div-zm-page' : 'div-zm-home'} />
          <p className="banner-sub">{coreBanner.sub}</p>
        </div>

        <div className="cb-tabs-3" role="tablist" aria-label="核心數理命學測算">
          <button
            type="button"
            className={`cb-tab-btn cb-tab-flagship${coreTab === 'zimo' ? ' active' : ''}`}
            onClick={() => setCoreTab('zimo')}
          >
            紫墨河洛測算
          </button>
          <button
            type="button"
            className={`cb-tab-btn cb-tab-ziwei${coreTab === 'ziwei' ? ' active' : ''}`}
            onClick={() => setCoreTab('ziwei')}
          >
            紫微斗數測算
          </button>
          <button
            type="button"
            className={`cb-tab-btn pro-tab${coreTab === 'pro' ? ' active' : ''}`}
            onClick={() => setCoreTab('pro')}
          >
            專業系統測算
          </button>
        </div>

        {coreTab === 'zimo' && (
          <div className="cb-panel" style={{ marginBottom: 0 }}>
            <div style={{ textAlign: 'center' }}>
              <span className="zm-badge">旗艦系統・八字動態扶抑 × 科學和數 × 萬年曆</span>
            </div>
            <p style={{ fontSize: '0.83rem', color: '#2B1F17', lineHeight: 1.82, textAlign: 'center', textWrap: 'balance', margin: '0 2px 11px 2px' }}>
              將您的<strong style={{ color: '#241810' }}>生辰八字動態扶抑</strong>、<strong style={{ color: '#9A3426' }}>切身真實數字（手機・門牌・車牌・帳務）</strong>與<strong style={{ color: '#241810' }}>萬年曆流年十二流月</strong>三維合一；一次完整拆解抉擇、事業、財運與感情走向，並附一生大運五行扶抑與通關解法，經得起歲月回溯驗證。
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px', marginBottom: '10px' }}>
              {[
                { title: '科學和數・九宮定位', desc: '精算總合數與洛書落位，直觀對照動態喜忌' },
                { title: '一生大運・動態扶抑', desc: '完整拆解八步大運五行生剋與扶抑策略' },
                { title: '萬年曆・四維逐月查', desc: '抉擇、事業、財運、愛情一次全解不拆頁' },
                { title: '自測比對・萬事不求人', desc: '多組號碼自測比較、歷史驗證與日課擇日' },
              ].map(item => (
                <div key={item.title} style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '9px 9px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '2px' }}>{item.title}</div>
                  <div style={{ fontSize: '0.71rem', color: '#4A443F', lineHeight: 1.48 }}>{item.desc}</div>
                </div>
              ))}
            </div>

            {activeProfile && (
              <div style={{ background: '#FFFDF7', border: '1.2px dashed #B68A3E', borderRadius: '8px', padding: '7px 10px', marginBottom: '8px', fontSize: '0.75rem', color: '#241810', textAlign: 'center', lineHeight: 1.55 }}>
                已自動連結本命生辰：<strong>{activeProfile.name}</strong>（國曆 {activeProfile.year}/{activeProfile.month}/{activeProfile.day}・{activeProfile.gender === 'male' ? '乾造' : '坤造'}）
              </div>
            )}

            <div style={{ fontSize: '0.77rem', fontWeight: 800, color: '#4A3528', textAlign: 'center', marginTop: '6px' }}>
              選擇與您切身相關的真實數字類別
            </div>
            <div className="zm-type-tabs-5" role="tablist" aria-label="選擇切身數字類別">
              {PERSONAL_NUMBER_TYPES.map(item => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={zimoNumType === item.key}
                  className={`zm-type-tab${zimoNumType === item.key ? ' active' : ''}`}
                  onClick={() => setZimoNumType(item.key)}
                >
                  {item.short}
                </button>
              ))}
            </div>

            <div className="zm-cat-desc-box">
              <div className="zm-cat-desc-title">{selectedNumTypeObj.label}</div>
              <div className="zm-cat-desc-text">{selectedNumTypeObj.desc}</div>
            </div>

            <form onSubmit={handleStartZimo} style={{ paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.34)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4A3528', marginBottom: '2px', textAlign: 'center', lineHeight: 1.45 }}>
                輸入與您切身有關的真實數字（1 至 24 位）
              </div>
              <div style={{ fontSize: '0.72rem', color: '#6E6258', marginBottom: '8px', textAlign: 'center', lineHeight: 1.45 }}>
                輸入後立即結合您的生辰八字與動態萬年曆啟動三維排盤
              </div>
              <input
                type="text"
                inputMode="numeric"
                className="cb-input zm-home-digits"
                value={zimoDigits}
                onChange={(e) => setZimoDigits(e.target.value.replace(/[^0-9]/g, '').slice(0, 24))}
                placeholder={selectedNumTypeObj.placeholder}
              />
              <div className="art-btn-group" style={{ marginTop: '10px' }}>
                <button type="submit" className="btn-art-buy" style={{ height: '43px', fontSize: '0.9rem' }}>
                  啟動「{selectedNumTypeObj.label}」萬年曆三維解盤
                </button>
                <button
                  type="button"
                  className="btn-art-link"
                  style={{ height: '33px', fontSize: '0.77rem' }}
                  onClick={() => {
                    const url = `${window.location.origin}/zimo?nt=${encodeURIComponent(zimoNumType)}`;
                    navigator.clipboard.writeText(url);
                    alert('已複製「動態萬年曆・八字科學和數系統」專屬分享連結！');
                  }}
                >
                  複製動態萬年曆測算分享連結
                </button>
              </div>
            </form>

            <div style={{ fontSize: '0.73rem', color: '#5C534B', textAlign: 'center', textWrap: 'balance', marginTop: '9px', lineHeight: 1.62 }}>
              免費排盤即可檢視科學和數九宮定位與全年走勢；深度解鎖 <span style={{ whiteSpace: 'nowrap' }}>NT$ {zimoMinPrice.toLocaleString()} 起</span>（單次看前後各 1 年，終身解鎖全盤萬年曆），付款立即自動開啟。
            </div>
          </div>
        )}

        {coreTab === 'ziwei' && (
          <div className="cb-panel" style={{ marginBottom: 0 }}>
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              <span className="zm-badge" style={{ background: '#855E1E' }}>
                正統正規・《紫微斗數全書》十二宮安星
              </span>
              <h4 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#241810', margin: '0 0 6px 0' }}>
                品心美學・紫微斗數與流年詳批
              </h4>
              <p style={{ fontSize: '0.82rem', color: '#2B1F17', margin: '0 2px', lineHeight: 1.8, textWrap: 'balance' }}>
                嚴格依循<strong style={{ color: '#9A3426' }}>正統正規紫微安星法則</strong>，精算命身十二宮、五行局、十四主星廟旺、生年四化與十年大限流年；以溫潤平實的深度白話，為您看清格局底蘊與人生進退節奏。
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px', marginBottom: '12px' }}>
              {[
                { title: '互動十二宮方盤', desc: '點選任一宮位高亮三方四正與生年四化' },
                { title: '正統格局與評分', desc: '精算五行局、廟旺平陷與十二宮結構評分' },
                { title: '大限流年聯動', desc: '切換十年大限與前後年度流年四化節奏' },
                { title: '溫潤長文詳批', desc: '完整十二宮白話指引，支援一鍵複製底稿' },
              ].map(item => (
                <div key={item.title} style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.3)', borderRadius: '8px', padding: '9px 9px' }}>
                  <div style={{ fontSize: '0.81rem', fontWeight: 800, color: '#241810', marginBottom: '2px' }}>{item.title}</div>
                  <div style={{ fontSize: '0.72rem', color: '#4A443F', lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              ))}
            </div>

            {activeProfile && !showZiweiQuickForm ? (
              <div style={{ paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.34)' }}>
                <div style={{ background: '#FFFDF7', border: '1.2px dashed #B68A3E', borderRadius: '8px', padding: '9px 11px', marginBottom: '10px', fontSize: '0.78rem', color: '#241810', textAlign: 'center', lineHeight: 1.65 }}>
                  已備妥 <strong>{activeProfile.name}</strong> 生辰（國曆 {activeProfile.year}/{activeProfile.month}/{activeProfile.day}・{activeProfile.gender === 'male' ? '男命' : '女命'}），可直接排出正統十二宮命盤
                </div>
                <div className="art-btn-group">
                  <button type="button" className="btn-art-buy" style={{ height: '43px', fontSize: '0.9rem' }} onClick={handleLaunchActiveZiwei}>
                    立即排出「{activeProfile.name}」正統紫微命盤
                  </button>
                  <button
                    type="button"
                    className="btn-art-link"
                    style={{ height: '34px', fontSize: '0.77rem' }}
                    onClick={() => { setShowZiweiQuickForm(true); setPName(''); }}
                  >
                    輸入其他生辰排出紫微命盤
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.34)' }}>
                {activeProfile && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4A3528' }}>輸入生辰即時排出紫微命盤</span>
                    <button type="button" className="cb-cal-btn" style={{ padding: '4px 10px', fontSize: '0.71rem' }} onClick={() => setShowZiweiQuickForm(false)}>
                      改用已存命盤
                    </button>
                  </div>
                )}
                {renderBirthForm('立即排出正統正規紫微命盤', handleSaveAndRunZiwei)}
              </div>
            )}

            <button
              type="button"
              className="btn-art-link"
              style={{ height: '33px', fontSize: '0.77rem', marginTop: '8px' }}
              onClick={() => {
                const url = `${window.location.origin}/ziwei`;
                navigator.clipboard.writeText(url);
                alert('已複製「品心美學・紫微斗數測算」專屬分享連結！');
              }}
            >
              複製紫微斗數測算分享連結
            </button>

            <div style={{ fontSize: '0.73rem', color: '#5C534B', textAlign: 'center', textWrap: 'balance', marginTop: '9px', lineHeight: 1.6 }}>
              免費排盤即可互動檢視正統十二宮方盤與三方四正；全盤深度詳批方案 <span style={{ whiteSpace: 'nowrap' }}>NT$ {ziweiMinPrice.toLocaleString()} 起</span>，付款立即自動解鎖。
            </div>
          </div>
        )}

        {coreTab === 'pro' && (
          <div>
            {proNotice && (
              <div style={{ background: '#FFFDF7', border: '1.5px solid #24613B', color: '#1E5231', borderRadius: '9px', padding: '10px 12px', marginBottom: '10px', fontSize: '0.8rem', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span>{proNotice}</span>
                <button type="button" onClick={() => setProNotice('')} style={{ background: 'none', border: 'none', color: '#1E5231', cursor: 'pointer', fontWeight: 800 }}>✕</button>
              </div>
            )}

            {!proLicense ? (
              <div className="cb-panel" style={{ marginBottom: 0 }}>
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '12px', background: '#9A3426', color: '#FCF9F3', fontSize: '0.71rem', fontWeight: 700, marginBottom: '6px' }}>
                    PRO 進階命理排盤系統
                  </span>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#241810', margin: '0 0 5px 0' }}>
                    品心美學・專業八字細盤授權
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: '#4A443F', margin: 0, lineHeight: 1.7 }}>
                    專為八字自學者、命理進階研究者與常幫親友對照流年流月的貴賓打造；刷卡完成立即自動解鎖，不限排盤次數。
                  </p>
                </div>

                {activeProfile && baziResult && (
                  <div style={{ background: '#FFFDF7', border: '1px dashed #B68A3E', borderRadius: '8px', padding: '8px 10px', marginBottom: '10px', fontSize: '0.77rem', color: '#241810', textAlign: 'center' }}>
                    已備妥 <strong>{activeProfile.name}</strong> 的四柱（{baziResult.pillars.map(p => p.stem + p.branch).join(' ')}），開通後立即展開完整細盤
                  </div>
                )}

                <div style={{ background: '#F7F1E6', border: '1px solid rgba(140,106,62,0.28)', borderRadius: '9px', padding: '11px 12px', fontSize: '0.78rem', lineHeight: 1.75, color: '#1A1816', marginBottom: '10px' }}>
                  <div style={{ fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>解鎖後立即享有六大專業細盤模組：</div>
                  <div>① <strong>命理三垣全盤</strong>：精算胎元、命宮、身宮（含十神、藏干、十二長生與納音）</div>
                  <div>② <strong>30+ 全套正統神煞</strong>：含學堂、詞館、天德、月德、國印、福星、紅鸞、天喜等，點擊看白話解析</div>
                  <div>③ <strong>完整四柱細表</strong>：藏干副星、星運／自坐（十二長生）、四柱空亡、月令司令與精確交運日</div>
                  <div>④ <strong>刑沖會合動態盤點</strong>：即時列出「原局內部」與「原局 × 大運 × 流年」全部合沖刑害破</div>
                  <div>⑤ <strong>三層歲運細盤</strong>：點擊大運切換流年（附小運），點擊任一流年展開正月～臘月十二流月</div>
                  <div>⑥ <strong>五行能量權重與底稿匯出</strong>：含月令旺相休囚死、同黨異黨條、主要十神與一鍵複製底稿</div>
                </div>

                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '4px' }}>
                  步驟 1：選擇授權方案（單次結帳、到期不自動續扣）
                </div>
                <div className="plan-grid">
                  {PRO_PLANS.map(plan => (
                    <button
                      key={plan.key}
                      type="button"
                      className={`plan-card${selectedPlan === plan.key ? ' active' : ''}`}
                      onClick={() => setSelectedPlan(plan.key)}
                    >
                      <span className="plan-badge">{plan.badge}</span>
                      <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#241810', marginTop: '2px' }}>{plan.title}</span>
                      <span style={{ fontSize: '1.18rem', fontWeight: 900, color: '#9A3426' }}>NT$ {plan.price.toLocaleString()}</span>
                      <span style={{ fontSize: '0.7rem', color: '#6E6258' }}>{plan.duration}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleProCheckout} style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.35)' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810', marginBottom: '8px' }}>
                    步驟 2：填寫授權信箱與發票地址（付款完成自動解鎖）
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="cb-input" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="姓名" />
                    <input type="text" className="cb-input" value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="聯絡手機" />
                  </div>
                  <div style={{ marginBottom: '8px' }}>
                    <input type="email" className="cb-input" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} placeholder="Email（自動寄送加密授權憑證，換手機也能恢復）" />
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <input type="text" className="cb-input" value={buyerAddress} onChange={(e) => setBuyerAddress(e.target.value)} placeholder="紙本統一發票寄送地址" />
                  </div>

                  <div
                    role="checkbox"
                    aria-checked={proAgreed}
                    tabIndex={0}
                    onClick={() => setProAgreed(prev => !prev)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setProAgreed(prev => !prev); } }}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '9px',
                      background: '#F7F1E6',
                      border: proAgreed ? '1.5px solid #4A3528' : '1px solid rgba(140, 106, 62, 0.42)',
                      borderRadius: '8px',
                      padding: '9px 11px',
                      marginBottom: '11px',
                      cursor: 'pointer',
                      userSelect: 'none',
                    }}
                  >
                    <span
                      style={{
                        width: '18px',
                        height: '18px',
                        marginTop: '2px',
                        flexShrink: 0,
                        borderRadius: '4px',
                        border: '1.5px solid #4A3528',
                        background: proAgreed ? '#4A3528' : '#FFFDF9',
                        color: '#FCF7EE',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.78rem',
                        fontWeight: 'bold',
                        lineHeight: 1,
                      }}
                    >
                      {proAgreed ? '✓' : ''}
                    </span>
                    <span style={{ fontSize: '0.76rem', color: '#1A1816', lineHeight: 1.65 }}>
                      我同意本系統屬《消費者保護法》「非以有形媒介提供之數位內容／一經提供即為完成之線上服務」<strong style={{ color: '#9A3426' }}>例外商品，開通後不適用 7 天鑑賞期</strong>。
                    </span>
                  </div>

                  <button type="submit" className="btn-art-buy" disabled={isPayingPro} style={{ height: '42px', fontSize: '0.88rem' }}>
                    {isPayingPro
                      ? '正在跳轉綠界安全刷卡...'
                      : `立即綠界刷卡自動開通｜NT$ ${(PRO_PLANS.find(p => p.key === selectedPlan)?.price || 1280).toLocaleString()}`}
                  </button>
                </form>

                <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(140,106,62,0.32)', textAlign: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setShowRestoreBox(prev => !prev)}
                    style={{ background: 'none', border: 'none', color: '#855E1E', fontSize: '0.78rem', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}
                  >
                    {showRestoreBox ? '收合憑證輸入欄' : '已有授權憑證／老師管理碼？點此恢復權限'}
                  </button>

                  {showRestoreBox && (
                    <form onSubmit={handleRestoreSubmit} style={{ marginTop: '9px', display: 'flex', gap: '7px' }}>
                      <input
                        type="text"
                        className="cb-input"
                        value={restoreInput}
                        onChange={(e) => setRestoreInput(e.target.value)}
                        placeholder="貼上信箱中的 PXPRO-... 憑證或老師管理碼"
                      />
                      <button type="submit" className="cb-cal-btn" disabled={isVerifyingKey} style={{ flexShrink: 0, whiteSpace: 'nowrap', padding: '0 16px' }}>
                        {isVerifyingKey ? '驗證中' : '開通'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="cb-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', background: '#F7EFE2', border: '1px solid #C29543', borderRadius: '8px', padding: '7px 10px', marginBottom: '10px', fontSize: '0.75rem' }}>
                    <span style={{ color: '#24613B', fontWeight: 800 }}>已開通・{proLicense.planName}</span>
                    <span style={{ color: '#855E1E', fontWeight: 700 }}>{expiresDisplay}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '6px' }}>
                    <h4 style={{ color: '#2B1F17', fontSize: '0.98rem', fontWeight: 800, margin: 0 }}>
                      {activeProfile ? `${activeProfile.name}｜專業八字細盤` : '請輸入生辰排出專業細盤'}
                    </h4>
                    <button type="button" className="cb-cal-btn" onClick={() => { setShowProfileForm(prev => !prev); if (!showProfileForm) setPName(''); }}>
                      {showProfileForm ? '收合表單' : '新增／編輯生辰'}
                    </button>
                  </div>

                  {profiles.length > 0 && (
                    <div className="pf-bar">
                      {profiles.map(pf => (
                        <button key={pf.id} type="button" className={`pf-pill${pf.id === activeProfileId ? ' active' : ''}`} onClick={() => handleSwitchProfile(pf)}>
                          <span>{pf.name}（{pf.gender === 'male' ? '男' : '女'}）</span>
                          {profiles.length > 1 && pf.id === activeProfileId && (
                            <span role="button" aria-label="刪除" onClick={(e) => { e.stopPropagation(); handleDeleteProfile(pf.id); }} style={{ marginLeft: '3px', opacity: 0.85, fontSize: '0.72rem' }}>✕</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {(showProfileForm || !baziResult) && renderBirthForm('立即排出專業八字細盤')}

                  {baziResult && (
                    <div style={{ marginTop: showProfileForm ? '14px' : '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.3)', borderRadius: '8px', padding: '9px 11px', fontSize: '0.78rem', color: '#2B1F17', lineHeight: 1.65 }}>
                        <div>
                          <div><strong>陰曆（農曆）：</strong>{baziResult.lunarBirthFull}（屬{baziResult.zodiac}・{activeProfile.gender === 'male' ? '乾造' : '坤造'}）</div>
                          <div><strong>陽曆（國曆）：</strong>{baziResult.solarBirthFull}</div>
                        </div>
                        <button type="button" className="cb-cal-btn" onClick={handleCopyProReport}>複製專業底稿</button>
                      </div>

                      <div className="bz-table">
                        <div className="bz-row head">
                          <div className="bz-cell lbl">項目</div>
                          {baziResult.pillars.map(p => <div key={p.label} className="bz-cell">{p.label}</div>)}
                        </div>
                        <div className="bz-row">
                          <div className="bz-cell lbl">主星</div>
                          {baziResult.pillars.map(p => (
                            <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontWeight: 700, color: p.isDayMaster ? '#9A3426' : '#4A3528' }}>{p.tenGod}</div>
                          ))}
                        </div>
                        <div className="bz-row">
                          <div className="bz-cell lbl">天干</div>
                          {baziResult.pillars.map(p => (
                            <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>
                              <span className="bz-char" style={{ color: ELEMENT_COLOR[p.stemEl] }}>{p.stem}</span>
                            </div>
                          ))}
                        </div>
                        <div className="bz-row alt">
                          <div className="bz-cell lbl">地支</div>
                          {baziResult.pillars.map(p => (
                            <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>
                              <span className="bz-char" style={{ color: ELEMENT_COLOR[p.branchEl] }}>{p.branch}</span>
                            </div>
                          ))}
                        </div>
                        <div className="bz-row">
                          <div className="bz-cell lbl">藏干</div>
                          {baziResult.pillars.map(p => (
                            <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>
                              {p.hidden.map((h, hi) => (
                                <div key={hi} style={{ color: ELEMENT_COLOR[h.el], fontWeight: 700, fontSize: '0.73rem' }}>{h.stem}{h.el}</div>
                              ))}
                            </div>
                          ))}
                        </div>
                        <div className="bz-row alt">
                          <div className="bz-cell lbl">副星</div>
                          {baziResult.pillars.map(p => (
                            <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ color: '#4A443F', fontSize: '0.71rem' }}>
                              {p.hidden.map((h, hi) => <div key={hi}>{h.tenGod}</div>)}
                            </div>
                          ))}
                        </div>
                        <div className="bz-row">
                          <div className="bz-cell lbl">星運</div>
                          {baziResult.pillars.map(p => <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontWeight: 600 }}>{p.xingYun}</div>)}
                        </div>
                        <div className="bz-row alt">
                          <div className="bz-cell lbl">自坐</div>
                          {baziResult.pillars.map(p => <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontWeight: 600 }}>{p.ziZuo}</div>)}
                        </div>
                        <div className="bz-row">
                          <div className="bz-cell lbl">空亡</div>
                          {baziResult.pillars.map(p => <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`}>{p.kongWang}</div>)}
                        </div>
                        <div className="bz-row alt">
                          <div className="bz-cell lbl">納音</div>
                          {baziResult.pillars.map(p => <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ fontSize: '0.71rem', color: '#4A3528' }}>{p.nayin}</div>)}
                        </div>
                        <div className="bz-row">
                          <div className="bz-cell lbl">神煞</div>
                          {baziResult.pillars.map(p => (
                            <div key={p.label} className={`bz-cell${p.isDayMaster ? ' bz-dm-mark' : ''}`} style={{ justifyContent: 'flex-start', paddingTop: '6px' }}>
                              {p.shensha.length === 0 ? (
                                <span style={{ color: '#9E9388', fontSize: '0.7rem' }}>—</span>
                              ) : (
                                p.shensha.map(ss => (
                                  <button key={ss} type="button" className="bz-ss-btn" onClick={() => setActiveShensha(activeShensha === ss ? null : ss)}>
                                    {ss}
                                  </button>
                                ))
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div style={{ textAlign: 'center', fontSize: '0.72rem', color: '#9A3426', fontWeight: 600, marginBottom: activeShensha ? '8px' : '12px' }}>
                        已啟用 30+ 全套正統神煞（含學堂・詞館・天月德等）｜點擊任一神煞看白話解析
                      </div>

                      {activeShensha && SHENSHA_DESC[activeShensha] && (
                        <div style={{ background: '#FFFDF7', border: '1.25px solid #A87C32', borderRadius: '8px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.8rem', lineHeight: 1.7 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <strong style={{ color: '#855E1E' }}>【{activeShensha}】</strong>
                            <button type="button" onClick={() => setActiveShensha(null)} style={{ background: 'none', border: 'none', color: '#6E6258', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 700 }}>關閉 ✕</button>
                          </div>
                          <div style={{ color: '#1A1816' }}>{SHENSHA_DESC[activeShensha]}</div>
                        </div>
                      )}

                      <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#4A3528', marginBottom: '4px' }}>命理三垣（胎元・命宮・身宮）</div>
                      <div className="bz-table" style={{ marginTop: 0 }}>
                        <div className="bz-row cols-3 head">
                          <div className="bz-cell lbl">三垣</div>
                          {baziResult.threePalaces.map(p => <div key={p.label} className="bz-cell">{p.label}</div>)}
                        </div>
                        <div className="bz-row cols-3">
                          <div className="bz-cell lbl">干支</div>
                          {baziResult.threePalaces.map(p => (
                            <div key={p.label} className="bz-cell">
                              <span style={{ fontSize: '1.08rem', fontWeight: 800 }}>
                                <span style={{ color: ELEMENT_COLOR[p.stemEl] }}>{p.stem}</span>
                                <span style={{ color: ELEMENT_COLOR[p.branchEl] }}>{p.branch}</span>
                              </span>
                              <span style={{ fontSize: '0.68rem', color: '#855E1E', fontWeight: 700 }}>{p.tenGod}</span>
                            </div>
                          ))}
                        </div>
                        <div className="bz-row cols-3 alt">
                          <div className="bz-cell lbl">納音</div>
                          {baziResult.threePalaces.map(p => <div key={p.label} className="bz-cell" style={{ fontSize: '0.72rem' }}>{p.nayin}</div>)}
                        </div>
                        <div className="bz-row cols-3">
                          <div className="bz-cell lbl">星運</div>
                          {baziResult.threePalaces.map(p => <div key={p.label} className="bz-cell">{p.xingYun}（自坐{p.ziZuo}）</div>)}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: '#F7F1E6', border: '1px solid rgba(140, 106, 62, 0.3)', borderRadius: '8px', padding: '10px 11px', marginBottom: '12px' }}>
                        <div style={{ fontSize: '0.76rem', color: '#1A1816', lineHeight: 1.65 }}>
                          <div><strong style={{ color: '#4A3528' }}>起運：</strong>{baziResult.startAgeDetail}</div>
                          <div><strong style={{ color: '#4A3528' }}>交運：</strong>{baziResult.jiaoDateText}</div>
                        </div>
                        <div style={{ flexShrink: 0, textAlign: 'center', background: '#FFFDF9', border: '1px solid #C29543', borderRadius: '7px', padding: '6px 10px' }}>
                          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#241810' }}>{baziResult.currentXuAge} 歲</div>
                          <div style={{ fontSize: '0.72rem', color: '#855E1E', fontWeight: 700 }}>司令：{baziResult.silingStem}</div>
                        </div>
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#855E1E' }}>大運（點擊切換流年與流月）</span>
                          <span style={{ fontSize: '0.71rem', color: '#6E6258' }}>標示皆為虛歲</span>
                        </div>
                        <div className="dy-strip">
                          {baziResult.dayunList.map((dy, idx) => (
                            <button
                              key={dy.startYear}
                              type="button"
                              className={`dy-card${selectedDayunIdx === idx ? ' active' : ''}`}
                              onClick={() => { setSelectedDayunIdx(idx); setSelectedLiunianIdx(0); }}
                            >
                              <div style={{ fontSize: '0.64rem', color: '#6E6258' }}>{dy.startYear}</div>
                              <div style={{ fontSize: '0.68rem', color: '#4A3528', fontWeight: 700 }}>{dy.age}</div>
                              <div style={{ fontSize: '1.04rem', fontWeight: 800, color: ELEMENT_COLOR[dy.stemEl], lineHeight: 1.2, marginTop: '2px' }}>{dy.stem}</div>
                              <div style={{ fontSize: '1.04rem', fontWeight: 800, color: ELEMENT_COLOR[dy.branchEl], lineHeight: 1.2 }}>{dy.branch}</div>
                              <div style={{ fontSize: '0.64rem', color: '#855E1E', fontWeight: 700, marginTop: '2px' }}>{dy.shortTG}</div>
                            </button>
                          ))}
                        </div>

                        {activeDayun && (
                          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.32)' }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#4A3528' }}>
                              流年（{activeDayun.pillar} 大運・點擊流年展開十二流月與小運）
                            </div>
                            <div className="ln-strip">
                              {activeDayun.liunian.map((ln, lIdx) => (
                                <button
                                  key={ln.year}
                                  type="button"
                                  className={`ln-card${selectedLiunianIdx === lIdx ? ' active' : ''}`}
                                  onClick={() => setSelectedLiunianIdx(lIdx)}
                                >
                                  <div style={{ fontSize: '0.62rem', color: ln.year === todayDate.year ? '#9A3426' : '#6E6258', fontWeight: ln.year === todayDate.year ? 800 : 600 }}>
                                    {ln.year}
                                  </div>
                                  <div style={{ fontSize: '0.94rem', fontWeight: 800, color: ELEMENT_COLOR[ln.stemEl], lineHeight: 1.2 }}>{ln.stem}</div>
                                  <div style={{ fontSize: '0.94rem', fontWeight: 800, color: ELEMENT_COLOR[ln.branchEl], lineHeight: 1.2 }}>{ln.branch}</div>
                                  <div style={{ fontSize: '0.61rem', color: '#6E6258' }}>{ln.shortTG}</div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {activeLiunian && liuyueList.length > 0 && (
                          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed rgba(140, 106, 62, 0.32)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                              <span style={{ fontSize: '0.81rem', fontWeight: 800, color: '#9A3426' }}>
                                {activeLiunian.year} 年（{activeLiunian.stem}{activeLiunian.branch}・{activeLiunian.age}歲）十二流月
                              </span>
                              <span style={{ fontSize: '0.73rem', color: '#855E1E', fontWeight: 700 }}>小運：{activeLiunian.xiaoyun}</span>
                            </div>
                            <div className="ly-strip">
                              {liuyueList.map(ly => (
                                <div key={ly.monthLabel} className="ly-card">
                                  <div style={{ fontSize: '0.64rem', color: '#6E6258' }}>{ly.monthLabel}・{ly.solarHint.slice(0, 2)}</div>
                                  <div style={{ fontSize: '0.92rem', fontWeight: 800 }}>
                                    <span style={{ color: ELEMENT_COLOR[ly.stemEl] }}>{ly.stem}</span>
                                    <span style={{ color: ELEMENT_COLOR[ly.branchEl] }}>{ly.branch}</span>
                                  </div>
                                  <div style={{ fontSize: '0.62rem', color: '#855E1E', fontWeight: 700 }}>{ly.shortTG}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {baziResult && (() => {
                  const toneOrder = { good: 0, caution: 1, warn: 2 };
                  const toneStyle = {
                    good: { bg: '#F1F7F2', border: '#9BC4A6', badgeBg: '#24613B', badgeColor: '#FCF9F3', text: '#1D4D2E' },
                    caution: { bg: '#FCF7EA', border: '#D8BC82', badgeBg: '#8C621E', badgeColor: '#FCF9F3', text: '#6B4812' },
                    warn: { bg: '#FDF1F0', border: '#DFACA6', badgeBg: '#9A3426', badgeColor: '#FCF9F3', text: '#80251A' },
                  };
                  const renderGroup = (title, items, emptyText) => {
                    const sorted = [...items].sort((a, b) => (toneOrder[a.tone] ?? 9) - (toneOrder[b.tone] ?? 9));
                    return (
                      <div style={{ marginTop: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4A3528' }}>{title}</span>
                          <span style={{ fontSize: '0.7rem', color: '#855E1E', fontWeight: 700 }}>共 {sorted.length} 項</span>
                        </div>
                        {sorted.length === 0 ? (
                          <div style={{ fontSize: '0.76rem', color: '#6E6258', background: '#F7F1E6', borderRadius: '7px', padding: '8px 10px' }}>{emptyText}</div>
                        ) : (
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '7px' }}>
                            {sorted.map((it, i) => {
                              const st = toneStyle[it.tone] || toneStyle.caution;
                              const parts = it.text.split('：');
                              const posLabel = parts.length > 1 ? parts[0].replace('與', ' × ') : '全局成象';
                              const mainVal = parts.length > 1 ? parts[1] : it.text;
                              return (
                                <div
                                  key={i}
                                  style={{
                                    background: st.bg,
                                    border: `1px solid ${st.border}`,
                                    borderRadius: '8px',
                                    padding: '8px 9px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                                    <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '1px 6px', borderRadius: '10px', background: st.badgeBg, color: st.badgeColor, whiteSpace: 'nowrap' }}>
                                      {it.tag}
                                    </span>
                                    <span style={{ fontSize: '0.67rem', color: '#6E6258', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                      {posLabel}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: st.text, lineHeight: 1.3 }}>
                                    {mainVal}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  };

                  return (
                    <div className="cb-panel">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                        <h4 style={{ fontSize: '0.94rem', fontWeight: 800, color: '#241810', margin: 0 }}>刑沖會合動態盤點</h4>
                        <div className="cb-calmode-pills">
                          <button type="button" className={`cb-calmode-btn${interactionScope === 'natal' ? ' active' : ''}`} onClick={() => setInteractionScope('natal')}>
                            僅看原局
                          </button>
                          <button type="button" className={`cb-calmode-btn${interactionScope === 'dynamic' ? ' active' : ''}`} onClick={() => setInteractionScope('dynamic')}>
                            原局×大運×流年
                          </button>
                        </div>
                      </div>

                      {interactionScope === 'dynamic' && activeDayun && activeLiunian && (
                        <div style={{ fontSize: '0.75rem', color: '#855E1E', fontWeight: 700, background: '#F7F1E6', borderRadius: '7px', padding: '6px 9px', textAlign: 'center' }}>
                          目前合參：大運【{activeDayun.pillar}】× 流年【{activeLiunian.year} {activeLiunian.stem}{activeLiunian.branch}】
                        </div>
                      )}

                      {renderGroup('天干合沖', dynamicInteractions.stemItems, '無明顯天干五合或相沖')}
                      <div style={{ borderTop: '1px dashed rgba(140, 106, 62, 0.28)', marginTop: '12px', paddingTop: '2px' }}>
                        {renderGroup('地支刑沖會合害破', dynamicInteractions.branchItems, '地支結構平和，無明顯刑沖合害')}
                      </div>
                    </div>
                  );
                })()}

                {baziResult && (
                  <div className="cb-panel" style={{ marginBottom: 0 }}>
                    <div className="en-tabs">
                      <button type="button" className={`en-tab${energyMode === 'energy' ? ' active' : ''}`} onClick={() => setEnergyMode('energy')}>五行能量</button>
                      <button type="button" className={`en-tab${energyMode === 'count' ? ' active' : ''}`} onClick={() => setEnergyMode('count')}>五行個數</button>
                      <button type="button" className={`en-tab${energyMode === 'hidden' ? ' active' : ''}`} onClick={() => setEnergyMode('hidden')}>含藏干數</button>
                    </div>

                    <div className="en-grid">
                      {ELEMENT_ORDER.map(el => {
                        const val = energyMode === 'energy'
                          ? `${baziResult.energyPct[el]}%`
                          : energyMode === 'count'
                            ? `${baziResult.surfaceCounts[el]} 個`
                            : `${baziResult.hiddenCounts[el]} 個`;
                        return (
                          <div key={el} className="en-item">
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: ELEMENT_COLOR[el] }}>{val}</span>
                            <div className="en-circle" style={{ color: ELEMENT_COLOR[el], background: ELEMENT_BG[el] }}>{el}</div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#4A3528' }}>{baziResult.elementRoleLabel[el]}</span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="wx-bar">
                      {baziResult.seasonStates.map(s => <div key={s.el}>{s.el}{s.state}</div>)}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px 10px', fontSize: '0.8rem', color: '#1A1816', marginBottom: '6px' }}>
                      <div>命主屬性：<strong style={{ color: ELEMENT_COLOR[baziResult.dayMasterEl] }}>{baziResult.dayMaster}{baziResult.dayMasterEl}</strong></div>
                      <div>陰陽參考：<strong>{baziResult.yinYangRef}</strong></div>
                      <div>旺衰參考：<strong>{baziResult.strengthRef}</strong></div>
                      <div>格局參考：<strong style={{ color: '#855E1E' }}>{baziResult.patternRef}</strong></div>
                    </div>

                    <div className="party-track">
                      <div style={{ width: `${baziResult.samePartyPct}%`, background: 'linear-gradient(90deg, #B8332A 0%, #D97A54 100%)' }} />
                      <div style={{ width: `${baziResult.otherPartyPct}%`, background: 'linear-gradient(90deg, #4B79A8 0%, #255C8A 100%)' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 700, color: '#2B1F17', marginBottom: '12px' }}>
                      <span>{baziResult.samePartyPct}% 同黨（比劫＋印綬）</span>
                      <span>{baziResult.otherPartyPct}% 異黨（食傷＋財＋官殺）</span>
                    </div>

                    <div style={{ background: '#F7F1E6', border: '1.2px solid rgba(168, 124, 50, 0.5)', borderRadius: '8px', padding: '11px 12px', marginBottom: '14px', fontSize: '0.79rem', lineHeight: 1.75 }}>
                      <div style={{ fontWeight: 800, color: '#855E1E', marginBottom: '4px' }}>正統學術提示｜關於最終喜用神與生旺吉色</div>
                      <div style={{ color: '#1A1816', marginBottom: '4px' }}><strong>月令氣候：</strong>{baziResult.seasonClimate}</div>
                      <div style={{ color: '#4A443F', fontSize: '0.76rem' }}>
                        正統喜用神須合參調候、通關、從格與歲運聯動，絕不機械硬推；如需確認終身生旺吉色與重大決策，歡迎預約下方老師親算詳批。
                      </div>
                    </div>

                    <div style={{ background: '#F4EAE3', borderRadius: '7px', padding: '7px 10px', textAlign: 'center', fontWeight: 800, fontSize: '0.86rem', color: '#9A3426', marginBottom: '10px' }}>
                      命格主要十神特質
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '12px' }}>
                      {baziResult.majorTenGods.map(tg => (
                        <div key={tg.name} style={{ borderBottom: '1px dashed rgba(140, 106, 62, 0.25)', paddingBottom: '9px' }}>
                          <div style={{ fontWeight: 800, color: '#9A3426', fontSize: '0.86rem' }}>{tg.name}星</div>
                          <div style={{ fontWeight: 700, color: '#241810', fontSize: '0.78rem', margin: '2px 0 4px 0' }}>{tg.source}</div>
                          <div style={{ fontSize: '0.8rem', color: '#3B342F', lineHeight: 1.72 }}>{tg.desc}</div>
                        </div>
                      ))}
                    </div>

                    <button type="button" className="btn-art-buy" onClick={scrollToPaidServices}>
                      需要老師人工親算喜用神與流年決策？前往預約
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export function PaidMetaphysicsSection({ onAddService, baziSummary = '', standalone = false }) {
  const [showPaidGuide, setShowPaidGuide] = useState(false);

  const handleBuyPaidService = (svc, e) => {
    let remarkSnippet = '';
    if (svc.isDivination) {
      remarkSnippet = '【數字占卜問事】問事內容：____ ｜ 數字（一組或長串皆可）：____';
    } else if (baziSummary) {
      remarkSnippet = `【${svc.name}】${baziSummary}`;
    } else {
      remarkSnippet = `【${svc.name}】生辰：國曆____年__月__日 __時（男/女）`;
    }

    if (onAddService) {
      onAddService(svc.name, svc.price, svc.id, remarkSnippet, e);
    }
  };

  const handleCopyServiceUrl = (svc) => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/${svc.slug}`;
    navigator.clipboard.writeText(url);
    alert(`已複製「${svc.name}」專屬分頁連結！`);
  };

  return (
    <section id="metaphysics-services" className="section-block" style={{ scrollMarginTop: '72px', marginTop: standalone ? '26px' : '28px' }}>
      <style jsx>{`
        .pm-bazi-badge {
          background: #FCF9F3;
          border: 1px solid rgba(168, 124, 50, 0.5);
          border-radius: 8px;
          padding: 9px 11px;
          margin-bottom: 12px;
          font-size: 0.78rem;
          color: #2B1F17;
          line-height: 1.6;
        }
        .pm-paid-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 6px; }
        .pm-title-link { display: flex; align-items: center; gap: 6px; color: #1A1816; text-decoration: none; }
        .pm-buy-note { font-size: 0.67rem; color: #5C534B; text-align: center; line-height: 1.35; margin-top: 1px; }
      `}</style>

      <div className="theme-gold-banner" style={{ marginBottom: '12px' }}>
        <h3 className="banner-title">八字批算・占卜與擇日</h3>
        <AntiqueGoldDivider id={standalone ? 'div-pm-page' : 'div-pm-home'} />
        <p className="banner-sub">正統推演 ・ 專屬批算 ・ 擇吉避煞</p>
      </div>

      <p className="section-lead">
        依循正統<strong style={{ color: '#2B1F17' }}>月令氣候、寒暖燥濕、五行流通與地支刑沖會合</strong>深度推演，非坊間罐頭程式簡批。所有測算完成後以<strong style={{ color: '#2B1F17' }}>完整文字報告寄至信箱</strong>，或可於結帳備註正確收件地址選擇<strong style={{ color: '#2B1F17' }}>紙本寄件</strong>，並依法開立紙本發票寄出。
      </p>

      <button type="button" className="art-guide-toggle" onClick={() => setShowPaidGuide(prev => !prev)} aria-expanded={showPaidGuide}>
        <span>批算、占卜與擇日交付／發票說明</span>
        <span style={{ flexShrink: 0, color: '#4A3528', fontSize: '0.78rem', fontWeight: 700 }}>{showPaidGuide ? '收合' : '展開'}</span>
      </button>

      {showPaidGuide && (
        <div className="notice-box" style={{ marginTop: '-5px', marginBottom: '12px', fontSize: '0.82rem' }}>
          <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
            <li><strong style={{ color: '#855E1E' }}>1. 交付方式與紙本發票：</strong>完成後以完整文字報告寄至您的電子信箱，或者備註正確收件地址註明需要紙本寄件，均依法開立紙本統一發票寄出。</li>
            <li><strong style={{ color: '#855E1E' }}>2. 數字占卜問事備註：</strong>請靜心默念單一具體問題，購買後於購物車備註欄填寫「想問什麼事」以及憑直覺想到的「一組數字或一長串數字皆可」。</li>
            <li><strong style={{ color: '#855E1E' }}>3. 正統擇日備註：</strong>選購「八字選開業吉日」請於購物車備註預計開業月份；選購「八字選婚嫁吉日」請備註男女雙方生辰、預計婚期與雙方父母生肖。</li>
            <li><strong style={{ color: '#855E1E' }}>4. 客製化服務聲明：</strong>所有批算、占卜與擇日均屬依個人資料推演之客製化線上服務，為《消費者保護法》例外商品類別，不適用 7 天鑑賞期。</li>
          </ul>
        </div>
      )}

      {baziSummary && (
        <div className="pm-bazi-badge">
          <strong style={{ color: '#24613B' }}>已自動記住您剛排出的生辰八字：</strong>
          <span>{baziSummary}</span>
          <div style={{ fontSize: '0.74rem', color: '#4A443F', marginTop: '2px' }}>點選下方任一八字批算或擇日服務時，會自動帶入結帳備註。</div>
        </div>
      )}

      <div className="pm-paid-grid">
        {PAID_SERVICES.map(svc => (
          <div className="s-card" key={svc.id}>
            <div>
              <h4 style={{ fontSize: '0.93rem', fontWeight: 700, marginBottom: '5px' }}>
                <a href={`/${svc.slug}`} className="pm-title-link">
                  <ServiceIcon type={svc.icon} />
                  <span>{svc.name}</span>
                </a>
              </h4>
              <div style={{ color: '#855E1E', fontWeight: '700', fontSize: '0.96rem', marginBottom: '5px' }}>
                NT$ {svc.price.toLocaleString()}
              </div>
              <p style={{ fontSize: '0.77rem', color: '#4A443F', lineHeight: 1.55 }}>{svc.desc}</p>
            </div>
            <div className="art-btn-group">
              <button type="button" className="btn-art-buy" onClick={(e) => handleBuyPaidService(svc, e)}>
                選購｜${svc.price.toLocaleString()}
              </button>
              <button type="button" className="btn-art-link" onClick={() => handleCopyServiceUrl(svc)}>
                複製專屬連結
              </button>
              <div className="pm-buy-note">購買後請將內容備註至購物車</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
