import crypto from 'crypto';
import nodemailer from 'nodemailer';

const HashKey = (process.env.ECPAY_HASH_KEY || '').trim();
const HashIV = (process.env.ECPAY_HASH_IV || '').trim();
const BaziSecret = (process.env.BAZI_LICENSE_SECRET || HashKey).trim();
const ZimoSecret = (process.env.ZIMO_LICENSE_SECRET || BaziSecret).trim();
const baseUrl = 'https://www.pengpinxin.com';

const PRO_PLANS = {
  month: { name: '月度授權（30天）', days: 30 },
  quarter: { name: '季度授權（90天）', days: 90 },
  year: { name: '年度授權（365天）', days: 365 },
  lifetime: { name: '終身永久授權', days: 0 },
};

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

function createSignedBaziLicense(planKey, orderNo) {
  const plan = PRO_PLANS[planKey];
  if (!plan || !BaziSecret) return null;
  const expiresAt = plan.days > 0 ? Date.now() + plan.days * 86400000 : 0;
  const payloadStr = JSON.stringify({ p: planKey, o: orderNo, e: expiresAt });
  const payloadB64 = Buffer.from(payloadStr, 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', BaziSecret)
    .update(payloadB64)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
  return {
    key: `PXPRO-${payloadB64}-${sig}`,
    planName: plan.name,
    expiresText: expiresAt === 0
      ? '終身永久有效'
      : new Date(expiresAt + 8 * 3600000).toISOString().slice(0, 10),
  };
}

function createSignedZimoLicense(planKey, orderNo, boundCaseId = '') {
  const plan = ZIMO_PLANS[planKey];
  if (!plan || !ZimoSecret) return null;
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
  return {
    key: `PXZM-${payloadB64}-${sig}`,
    planName: plan.name,
    expiresText: planKey === 'single'
      ? '本組報告永久有效'
      : expiresAt === 0
        ? '終身永久有效'
        : new Date(expiresAt + 8 * 3600000).toISOString().slice(0, 10),
  };
}

export async function POST(request) {
  try {
    if (!HashKey || !HashIV) {
      return new Response('0|Missing Config', { status: 500 });
    }

    const formData = await request.formData();
    const data = Object.fromEntries(formData.entries());

    // 1. 驗證綠界檢查碼，防止偽造訂單
    const expectedMac = generateCheckMacValue(data, HashKey, HashIV);
    if (!data.CheckMacValue || expectedMac !== data.CheckMacValue) {
      return new Response('0|CheckMacValue Error', { status: 400 });
    }

    // 2. 交易成功才發信與簽發憑證
    if (data.RtnCode === '1') {
      const merchantTradeNo = data.MerchantTradeNo || '';
      const totalAmount = data.TradeAmt || '';
      const customerName = data.CustomField1 || '';
      const customerPhone = data.CustomField2 || '';
      const rawField3 = data.CustomField3 || '';
      const customerEmail = data.CustomField4 || '';

      let shippingAddress = rawField3;
      let proLicense = null;
      let zimoLicense = null;
      let unlockUrl = '';

      if (rawField3.startsWith('PRO:')) {
        const parts = rawField3.slice(4).split('|');
        const proPlanKey = parts[0] || '';
        shippingAddress = parts.slice(1).join('|') || '';
        proLicense = proPlanKey ? createSignedBaziLicense(proPlanKey, merchantTradeNo) : null;
        if (proLicense) {
          unlockUrl = `${baseUrl}/calendar?tab=pro&unlock=${encodeURIComponent(proLicense.key)}`;
        }
      } else if (rawField3.startsWith('ZM:')) {
        const parts = rawField3.slice(3).split('|');
        const planKey = ZIMO_CODE_TO_PLAN[parts[0]] || '';
        if (planKey === 'single') {
          const digits = parts[1] || '';
          const stamp = parts[2] || '';
          const cat = ZIMO_CODE_TO_CAT[parts[3]] || 'choice';
          const boundCaseId = digits && stamp ? `${digits}-${stamp}-${cat}` : '';
          shippingAddress = '（請對照同編號之「待付款明細」信件）';
          zimoLicense = createSignedZimoLicense('single', merchantTradeNo, boundCaseId);
          if (zimoLicense) {
            unlockUrl = `${baseUrl}/zimo?n=${encodeURIComponent(digits)}&t=${encodeURIComponent(stamp)}&cat=${encodeURIComponent(cat)}&unlock=${encodeURIComponent(zimoLicense.key)}`;
          }
        } else if (planKey) {
          shippingAddress = parts.slice(1).join('|') || '';
          zimoLicense = createSignedZimoLicense(planKey, merchantTradeNo);
          if (zimoLicense) {
            unlockUrl = `${baseUrl}/zimo?unlock=${encodeURIComponent(zimoLicense.key)}`;
          }
        }
      }

      const activeLicense = proLicense || zimoLicense;
      const productLabel = proLicense
        ? '專業八字細盤'
        : zimoLicense
          ? '紫墨河洛演數'
          : '';

      const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
      if (gmailPass) {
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
          from: '"品心書閣系統" <aaa0987955906aaa@gmail.com>',
          to: 'aaa0987955906aaa@gmail.com',
          subject: `【已付款成功！】${activeLicense ? `${productLabel}已自動開通` : '請出貨'}｜訂單：${merchantTradeNo}`,
          html: `
            <h2>🎉 確認已收到款項！${activeLicense ? `（系統已自動寄發「${productLabel}」授權憑證，請開立紙本發票寄出）` : '請安排出貨／服務'}</h2>
            <p><strong>訂單編號：</strong>${merchantTradeNo}</p>
            <p><strong>實付金額：</strong>NT$ ${totalAmount}</p>
            ${activeLicense ? `<p><strong>開通方案：</strong>${activeLicense.planName}（效期：${activeLicense.expiresText}）</p><p><strong>已簽發憑證：</strong><code>${activeLicense.key}</code></p>` : ''}
            <p style="color:#666;">（完整購買品項、長地址與客人備註，請對照同編號的「待付款明細」信件）</p>
            <hr/>
            <p><strong>姓名：</strong>${customerName}</p>
            <p><strong>電話：</strong>${customerPhone}</p>
            <p><strong>收件地址：</strong><span style="color:red;font-weight:bold;">${shippingAddress}</span></p>
            <p><strong>電子信箱：</strong>${customerEmail}</p>
          `,
        });

        if (customerEmail) {
          const customerHtml = activeLicense
            ? `
              <h2>親愛的 ${customerName} 緣主 您好：</h2>
              <p>感謝您開通「品心美學・${productLabel}系統」，您的款項已透過綠界結帳完成！</p>
              <hr/>
              <p><strong>開通方案：</strong>${activeLicense.planName}</p>
              <p><strong>授權效期：</strong>${activeLicense.expiresText}</p>
              <p><strong>訂單編號：</strong>${merchantTradeNo}（實付 NT$ ${totalAmount}）</p>
              <div style="background:#FAF5EC;border:1.5px solid #B68A3E;border-radius:8px;padding:14px;margin:14px 0;">
                <p style="margin:0 0 8px 0;"><strong>🔑 一鍵自動開通（點此直接進入${productLabel}）：</strong></p>
                <p style="margin:0 0 12px 0;"><a href="${unlockUrl}" style="display:inline-block;padding:10px 18px;background:#4A3528;color:#FCF7EE;text-decoration:none;border-radius:18px;font-weight:bold;">立即開啟${productLabel}</a></p>
                <p style="margin:0 0 4px 0;font-size:13px;color:#555;"><strong>您的專屬授權憑證（更換手機或清除瀏覽器時，貼回「恢復權限」即可）：</strong></p>
                <p style="margin:0;word-break:break-all;font-family:monospace;background:#FFF;padding:8px;border:1px dashed #B68A3E;font-size:12px;">${activeLicense.key}</p>
              </div>
              <p>紙本統一發票將依您填寫的收件地址依法寄出。如有疑問請聯繫官方 LINE：0987955906。</p>
              <p><strong>紫墨老師 彭品心 敬上</strong></p>
            `
            : `
              <h2>親愛的 ${customerName} 緣主 您好：</h2>
              <p>感謝您支持「品心美學 / 品心書閣」，您的款項已透過綠界完成結帳。</p>
              <hr/>
              <p><strong>訂單編號：</strong>${merchantTradeNo}</p>
              <p><strong>付款金額：</strong>NT$ ${totalAmount}</p>
              <p><strong>收件地址：</strong>${shippingAddress}</p>
              <hr/>
              <p>我們將盡快為您安排服務或寄送，如有疑問請聯繫官方 LINE：0987955906。</p>
              <p><strong>紫墨老師 彭品心 敬上</strong></p>
            `;

          await transporter.sendMail({
            from: '"品心美學 · 品心書閣" <aaa0987955906aaa@gmail.com>',
            to: customerEmail,
            subject: activeLicense
              ? `【品心美學】${productLabel}開通憑證（訂單編號：${merchantTradeNo}）`
              : `【品心美學】您的訂單已付款成功（訂單編號：${merchantTradeNo}）`,
            html: customerHtml,
          });
        }
      }
    }

    return new Response('1|OK', { status: 200 });
  } catch (error) {
    console.error('Callback Error:', error);
    return new Response('0|Error', { status: 500 });
  }
}
