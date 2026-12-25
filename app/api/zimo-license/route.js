import { NextResponse } from 'next/server';
import crypto from 'crypto';

const HashKey = (process.env.ECPAY_HASH_KEY || '').trim();
const HashIV = (process.env.ECPAY_HASH_IV || '').trim();
const BaziSecret = (process.env.BAZI_LICENSE_SECRET || HashKey).trim();
const ZimoSecret = (process.env.ZIMO_LICENSE_SECRET || BaziSecret).trim();
const MasterCode = (process.env.PRO_MASTER_CODE || '').trim();
const baseUrl = 'https://www.pengpinxin.com';

const ZIMO_PLANS = {
  single: { name: '單組深度報告（永久保存）', days: -1 },
  month: { name: '30天不限次通行', days: 30 },
  year: { name: '年度通行（365天）', days: 365 },
  lifetime: { name: '終身永久授權', days: 0 },
};

const ZIMO_CODE_TO_PLAN = { s: 'single', m: 'month', y: 'year', l: 'lifetime' };
const ZIMO_CODE_TO_CAT = { 0: 'choice', 1: 'career', 2: 'wealth', 3: 'love' };

function generateCheckMacValue(params, hashKey, hashIV) {
  const sortedKeys = Object.keys(params)
    .filter((key) => key !== 'CheckMacValue')
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

  let queryStr = sortedKeys.map((key) => `${key}=${params[key]}`).join('&');
  queryStr = `HashKey=${hashKey}&${queryStr}&HashIV=${hashIV}`;

  const encoded = encodeURIComponent(queryStr)
    .replace(/%20/g, '+')
    .replace(/'/g, '%27')
    .replace(/~/g, '%7e')
    .toLowerCase();

  return crypto.createHash('sha256').update(encoded).digest('hex').toUpperCase();
}

function createSignedZimoLicense(planKey, orderNo, boundCaseId = '') {
  const plan = ZIMO_PLANS[planKey];
  if (!plan || !ZimoSecret) return '';
  const expiresAt = plan.days > 0 ? Date.now() + plan.days * 86400000 : 0;
  const payloadObj = { t: 'zimo', p: planKey, o: orderNo, e: expiresAt };
  if (planKey === 'single' && boundCaseId) {
    payloadObj.c = boundCaseId;
  }
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', ZimoSecret)
    .update(payloadB64)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
  return `PXZM-${payloadB64}-${sig}`;
}

function verifySignedZimoLicense(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return { valid: false, error: '請輸入紫墨授權憑證' };

  // 1. 老師專屬永久管理碼（直接沿用既有 PRO_MASTER_CODE）
  if (MasterCode && key === MasterCode) {
    return {
      valid: true,
      plan: 'master',
      planName: '紫墨老師專屬永久管理權限',
      orderNo: 'MASTER',
      expiresAt: 0,
      isLifetime: true,
      isMaster: true,
      boundCaseId: '',
    };
  }

  // 2. 驗證加密簽章憑證 PXZM-<payload>-<sig>
  if (!ZimoSecret) {
    return { valid: false, error: '驗證金鑰尚未設定' };
  }
  const parts = key.split('-');
  if (parts.length !== 3 || parts[0] !== 'PXZM') {
    return { valid: false, error: '憑證格式不正確，請複製信箱中的完整 PXZM-... 憑證' };
  }

  const [, payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', ZimoSecret)
    .update(payloadB64)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();

  if (sig.length !== expectedSig.length) {
    return { valid: false, error: '憑證驗證失敗' };
  }
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig));
  if (!ok) {
    return { valid: false, error: '憑證無效或已被更動' };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.t !== 'zimo') {
      return { valid: false, error: '此憑證非紫墨河洛演數專用' };
    }
    const plan = ZIMO_PLANS[payload.p];
    if (!plan) return { valid: false, error: '未知的授權方案' };
    if (payload.p !== 'single' && payload.e > 0 && Date.now() > payload.e) {
      return { valid: false, expired: true, error: '此授權憑證已到期，歡迎續購開通' };
    }
    return {
      valid: true,
      plan: payload.p,
      planName: plan.name,
      orderNo: payload.o || '',
      expiresAt: payload.e || 0,
      isLifetime: payload.p === 'lifetime' || payload.p === 'single',
      isMaster: false,
      boundCaseId: payload.c || '',
    };
  } catch (e) {
    return { valid: false, error: '憑證解析失敗' };
  }
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    // 模式 A：前端 JSON 驗證憑證／老師管理碼
    if (contentType.includes('application/json')) {
      const body = await request.json();
      const result = verifySignedZimoLicense(body?.key);
      return NextResponse.json(result, { status: result.valid ? 200 : 400 });
    }

    // 模式 B：綠界 OrderResultURL 刷卡完成瀏覽器跳轉（即時自動開通）
    const formData = await request.formData();
    const data = Object.fromEntries(formData.entries());

    if (!HashKey || !HashIV) {
      return NextResponse.redirect(`${baseUrl}/zimo?pay=fail`, 303);
    }

    const expectedMac = generateCheckMacValue(data, HashKey, HashIV);
    if (!data.CheckMacValue || expectedMac !== data.CheckMacValue || data.RtnCode !== '1') {
      return NextResponse.redirect(`${baseUrl}/zimo?pay=fail`, 303);
    }

    const rawField3 = data.CustomField3 || '';
    if (!rawField3.startsWith('ZM:')) {
      return NextResponse.redirect(`${baseUrl}/zimo?pay=fail`, 303);
    }

    const parts = rawField3.slice(3).split('|');
    const planKey = ZIMO_CODE_TO_PLAN[parts[0]] || '';

    if (planKey === 'single') {
      const digits = parts[1] || '';
      const stamp = parts[2] || '';
      const cat = ZIMO_CODE_TO_CAT[parts[3]] || 'choice';
      const boundCaseId = digits && stamp ? `${digits}-${stamp}-${cat}` : '';
      const licenseKey = createSignedZimoLicense('single', data.MerchantTradeNo || '', boundCaseId);
      if (!licenseKey) return NextResponse.redirect(`${baseUrl}/zimo?pay=fail`, 303);
      return NextResponse.redirect(
        `${baseUrl}/zimo?n=${encodeURIComponent(digits)}&t=${encodeURIComponent(stamp)}&cat=${encodeURIComponent(cat)}&unlock=${encodeURIComponent(licenseKey)}`,
        303
      );
    }

    const licenseKey = createSignedZimoLicense(planKey, data.MerchantTradeNo || '');
    if (!licenseKey) return NextResponse.redirect(`${baseUrl}/zimo?pay=fail`, 303);
    return NextResponse.redirect(`${baseUrl}/zimo?unlock=${encodeURIComponent(licenseKey)}`, 303);
  } catch (error) {
    console.error('Zimo License Route Error:', error);
    return NextResponse.redirect(`${baseUrl}/zimo?pay=fail`, 303);
  }
}
