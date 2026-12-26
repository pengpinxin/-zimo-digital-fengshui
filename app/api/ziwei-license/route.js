import { NextResponse } from 'next/server';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const HashKey = (process.env.ECPAY_HASH_KEY || '').trim();
const HashIV = (process.env.ECPAY_HASH_IV || '').trim();
const BaziSecret = (process.env.BAZI_LICENSE_SECRET || HashKey).trim();
const ZiweiSecret = (process.env.ZIWEI_LICENSE_SECRET || BaziSecret).trim();
const MasterCode = (process.env.PRO_MASTER_CODE || '').trim();
const baseUrl = 'https://www.pengpinxin.com';

const ZIWEI_PLANS = {
  single: { name: '單命盤全詳批（永久保存）', days: -1 },
  month: { name: '30天不限命盤通行', days: 30 },
  year: { name: '年度通行（365天）', days: 365 },
  lifetime: { name: '終身永久授權', days: 0 },
};

const ZIWEI_CODE_TO_PLAN = { s: 'single', m: 'month', y: 'year', l: 'lifetime' };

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

function createSignedZiweiLicense(planKey, orderNo, boundCaseId = '') {
  const plan = ZIWEI_PLANS[planKey];
  if (!plan || !ZiweiSecret) return '';
  const expiresAt = plan.days > 0 ? Date.now() + plan.days * 86400000 : 0;
  const payloadObj = { t: 'ziwei', p: planKey, o: orderNo, e: expiresAt };
  if (planKey === 'single' && boundCaseId) {
    payloadObj.c = boundCaseId;
  }
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', ZiweiSecret)
    .update(payloadB64)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
  return `PXZW-${payloadB64}-${sig}`;
}

function verifySignedZiweiLicense(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return { valid: false, error: '請輸入紫微授權憑證' };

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

  // 2. 驗證加密簽章憑證 PXZW-<payload>-<sig>
  if (!ZiweiSecret) {
    return { valid: false, error: '驗證金鑰尚未設定' };
  }
  const parts = key.split('-');
  if (parts.length !== 3 || parts[0] !== 'PXZW') {
    return { valid: false, error: '憑證格式不正確，請複製信箱中的完整 PXZW-... 憑證' };
  }

  const [, payloadB64, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', ZiweiSecret)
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
    if (payload.t !== 'ziwei') {
      return { valid: false, error: '此憑證非紫微斗數系統專用' };
    }
    const plan = ZIWEI_PLANS[payload.p];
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

async function sendZiweiLicenseEmail({ toEmail, customerName, planName, orderNo, licenseKey, restoreUrl }) {
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!gmailPass || !toEmail) return;
  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: 'aaa0987955906aaa@gmail.com',
        pass: gmailPass,
      },
    });

    await transporter.sendMail({
      from: '"品心美學官方系統" <aaa0987955906aaa@gmail.com>',
      to: toEmail,
      bcc: 'aaa0987955906aaa@gmail.com',
      subject: `【品心美學・紫微斗數授權憑證】${planName}（訂單 ${orderNo}）`,
      html: `
        <div style="font-family:'Noto Sans TC',sans-serif;max-width:560px;margin:0 auto;padding:20px;background:#FCF9F3;border:1px solid #C29543;border-radius:10px;color:#241810;line-height:1.8;">
          <h2 style="margin:0 0 10px 0;color:#9A3426;">品心美學・正統正規紫微斗數</h2>
          <p>${customerName ? `${customerName} 貴賓您好：` : '貴賓您好：'}</p>
          <p>感謝您支持品心美學，您的「<strong>${planName}</strong>」已付款完成並自動開通。</p>
          <div style="background:#FFFDF9;border:1.5px dashed #9A7234;border-radius:8px;padding:12px 14px;margin:14px 0;">
            <div style="font-size:13px;color:#6E6258;">您的專屬加密授權憑證（更換手機或瀏覽器時可貼上恢復）：</div>
            <div style="font-size:15px;font-weight:800;color:#9A3426;word-break:break-all;margin-top:6px;">${licenseKey}</div>
          </div>
          <p><a href="${restoreUrl}" style="display:inline-block;padding:10px 20px;background:#4A3528;color:#FCF7EE;text-decoration:none;border-radius:20px;font-weight:700;">點此直接開啟已解鎖命盤</a></p>
          <p style="font-size:12px;color:#6E6258;margin-top:16px;">訂單編號：${orderNo}<br/>品心美學工作室（統編：00704948）｜www.pengpinxin.com</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Ziwei license email error:', err);
  }
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    // 模式 A：前端 JSON 驗證憑證／老師管理碼
    if (contentType.includes('application/json')) {
      const body = await request.json();
      const result = verifySignedZiweiLicense(body?.key);
      return NextResponse.json(result, { status: result.valid ? 200 : 400 });
    }

    // 模式 B：綠界 OrderResultURL 刷卡完成瀏覽器跳轉（即時自動開通）
    const formData = await request.formData();
    const data = Object.fromEntries(formData.entries());

    if (!HashKey || !HashIV) {
      return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);
    }

    const expectedMac = generateCheckMacValue(data, HashKey, HashIV);
    if (!data.CheckMacValue || expectedMac !== data.CheckMacValue || data.RtnCode !== '1') {
      return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);
    }

    const rawField3 = data.CustomField3 || '';
    if (!rawField3.startsWith('ZW:')) {
      return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);
    }

    const parts = rawField3.slice(3).split('|');
    const planKey = ZIWEI_CODE_TO_PLAN[parts[0]] || '';
    const planMeta = ZIWEI_PLANS[planKey];
    if (!planMeta) {
      return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);
    }

    const orderNo = data.MerchantTradeNo || '';
    const buyerEmail = String(data.CustomField4 || '').trim();
    const buyerName = String(data.CustomField1 || '').trim();

    if (planKey === 'single') {
      const compactDate = parts[1] || '';
      const shichen = parts[2] || '6';
      const genderCode = parts[3] === 'm' ? 'm' : 'f';
      const boundCaseId = compactDate ? `${compactDate}-${shichen}-${genderCode}` : '';
      const licenseKey = createSignedZiweiLicense('single', orderNo, boundCaseId);
      if (!licenseKey) return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);

      const redirectUrl = `${baseUrl}/ziwei?d=${encodeURIComponent(compactDate)}&s=${encodeURIComponent(shichen)}&g=${encodeURIComponent(genderCode)}&unlock=${encodeURIComponent(licenseKey)}`;
      await sendZiweiLicenseEmail({
        toEmail: buyerEmail,
        customerName: buyerName,
        planName: planMeta.name,
        orderNo,
        licenseKey,
        restoreUrl: redirectUrl,
      });
      return NextResponse.redirect(redirectUrl, 303);
    }

    const licenseKey = createSignedZiweiLicense(planKey, orderNo);
    if (!licenseKey) return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);

    const redirectUrl = `${baseUrl}/ziwei?unlock=${encodeURIComponent(licenseKey)}`;
    await sendZiweiLicenseEmail({
      toEmail: buyerEmail,
      customerName: buyerName,
      planName: planMeta.name,
      orderNo,
      licenseKey,
      restoreUrl: redirectUrl,
    });
    return NextResponse.redirect(redirectUrl, 303);
  } catch (error) {
    console.error('Ziwei License Route Error:', error);
    return NextResponse.redirect(`${baseUrl}/ziwei?pay=fail`, 303);
  }
}
