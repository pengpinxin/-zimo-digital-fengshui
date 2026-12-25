import { NextResponse } from 'next/server';
import crypto from 'crypto';

const HashKey = (process.env.ECPAY_HASH_KEY || '').trim();
const HashIV = (process.env.ECPAY_HASH_IV || '').trim();
const LicenseSecret = (process.env.BAZI_LICENSE_SECRET || HashKey).trim();
const MasterCode = (process.env.PRO_MASTER_CODE || '').trim();
const baseUrl = 'https://www.pengpinxin.com';

const PRO_PLANS = {
  month: { name: '月度授權（30天）', days: 30 },
  quarter: { name: '季度授權（90天）', days: 90 },
  year: { name: '年度授權（365天）', days: 365 },
  lifetime: { name: '終身永久授權', days: 0 },
};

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

function createSignedLicense(planKey, orderNo) {
  const plan = PRO_PLANS[planKey];
  if (!plan || !LicenseSecret) return '';
  const expiresAt = plan.days > 0 ? Date.now() + plan.days * 86400000 : 0;
  const payloadStr = JSON.stringify({ p: planKey, o: orderNo, e: expiresAt });
  const payloadB64 = Buffer.from(payloadStr, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', LicenseSecret)
    .update(payloadB64)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
  return `PXPRO-${payloadB64}-${sig}`;
}

function verifySignedLicense(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return { valid: false, error: '請輸入授權憑證' };

  // 1. 老師專屬永久管理碼
  if (MasterCode && key === MasterCode) {
    return {
      valid: true,
      plan: 'master',
      planName: '紫墨老師專屬永久管理權限',
      orderNo: 'MASTER',
      expiresAt: 0,
      isLifetime: true,
      isMaster: true,
    };
  }

  // 2. 驗證加密簽章憑證 PXPRO-<payload>-<sig>
  if (!LicenseSecret) {
    return { valid: false, error: '驗證金鑰尚未設定' };
  }
  const parts = key.split('-');
  if (parts.length !== 3 || parts[0] !== 'PXPRO') {
    return { valid: false, error: '憑證格式不正確，請複製信箱中的完整憑證' };
  }

  const [, payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', LicenseSecret)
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
    const plan = PRO_PLANS[payload.p];
    if (!plan) return { valid: false, error: '未知的授權方案' };
    if (payload.e > 0 && Date.now() > payload.e) {
      return { valid: false, expired: true, error: '此授權憑證已到期，歡迎續購開通' };
    }
    return {
      valid: true,
      plan: payload.p,
      planName: plan.name,
      orderNo: payload.o || '',
      expiresAt: payload.e || 0,
      isLifetime: payload.e === 0,
      isMaster: false,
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
      const result = verifySignedLicense(body?.key);
      return NextResponse.json(result, { status: result.valid ? 200 : 400 });
    }

    // 模式 B：綠界 OrderResultURL 刷卡完成瀏覽器跳轉（即時自動開通）
    const formData = await request.formData();
    const data = Object.fromEntries(formData.entries());

    if (!HashKey || !HashIV) {
      return NextResponse.redirect(`${baseUrl}/calendar?tab=pro&pay=fail`, 303);
    }

    const expectedMac = generateCheckMacValue(data, HashKey, HashIV);
    if (!data.CheckMacValue || expectedMac !== data.CheckMacValue || data.RtnCode !== '1') {
      return NextResponse.redirect(`${baseUrl}/calendar?tab=pro&pay=fail`, 303);
    }

    const rawField3 = data.CustomField3 || '';
    const planKey = rawField3.startsWith('PRO:') ? rawField3.slice(4).split('|')[0] : '';
    const licenseKey = createSignedLicense(planKey, data.MerchantTradeNo || '');

    if (!licenseKey) {
      return NextResponse.redirect(`${baseUrl}/calendar?tab=pro&pay=fail`, 303);
    }

    return NextResponse.redirect(
      `${baseUrl}/calendar?tab=pro&unlock=${encodeURIComponent(licenseKey)}`,
      303
    );
  } catch (error) {
    console.error('License Route Error:', error);
    return NextResponse.redirect(`${baseUrl}/calendar?tab=pro&pay=fail`, 303);
  }
}
