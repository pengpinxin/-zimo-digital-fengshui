import { NextResponse } from 'next/server';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const MerchantID = (process.env.ECPAY_MERCHANT_ID || '').trim();
const HashKey = (process.env.ECPAY_HASH_KEY || '').trim();
const HashIV = (process.env.ECPAY_HASH_IV || '').trim();
const baseUrl = 'https://www.pengpinxin.com';

// 專業八字細盤四階官方定價（後端鎖定金額，防止前端竄改）
const PRO_PLANS = {
  month: { name: '品心專業八字細盤（月度授權 30天）', price: 199, days: 30 },
  quarter: { name: '品心專業八字細盤（季度授權 90天）', price: 499, days: 90 },
  year: { name: '品心專業八字細盤（年度授權 365天）', price: 1280, days: 365 },
  lifetime: { name: '品心專業八字細盤（終身永久授權）', price: 2980, days: 0 },
};

function generateCheckMacValue(params, hashKey, hashIV) {
  const sortedKeys = Object.keys(params).sort((a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase())
  );

  let queryStr = sortedKeys.map((key) => `${key}=${params[key]}`).join('&');
  queryStr = `HashKey=${hashKey}&${queryStr}&HashIV=${hashIV}`;

  const encoded = encodeURIComponent(queryStr)
    .replace(/%20/g, '+')
    .replace(/'/g, '%27')
    .replace(/~/g, '%7e')
    .toLowerCase();

  return crypto.createHash('sha256').update(encoded).digest('hex').toUpperCase();
}

function getTaiwanDateParts() {
  const tw = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const year = tw.getUTCFullYear();
  const month = String(tw.getUTCMonth() + 1).padStart(2, '0');
  const day = String(tw.getUTCDate()).padStart(2, '0');
  const hours = String(tw.getUTCHours()).padStart(2, '0');
  const minutes = String(tw.getUTCMinutes()).padStart(2, '0');
  const seconds = String(tw.getUTCSeconds()).padStart(2, '0');
  return {
    tradeDate: `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`,
    compactDate: `${year}${month}${day}${hours}${minutes}${seconds}`,
  };
}

function cleanText(val, maxLen) {
  return String(val || '').replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

export async function POST(request) {
  try {
    if (!MerchantID || !HashKey || !HashIV) {
      return NextResponse.json({ success: false, error: '系統尚未完成綠界環境變數設定' }, { status: 500 });
    }

    const body = await request.json();
    const {
      proPlan,
      itemName,
      totalAmount,
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      remark,
      note,
    } = body;

    const selectedPro = proPlan && PRO_PLANS[proPlan] ? PRO_PLANS[proPlan] : null;
    const amount = selectedPro ? selectedPro.price : Math.round(Number(totalAmount) || 0);

    if (amount <= 0) {
      return NextResponse.json({ success: false, error: '訂單金額無效' }, { status: 400 });
    }

    const rawItemName = selectedPro
      ? selectedPro.name
      : cleanText(itemName || '品心美學服務與書籍', 200);
    const rawRemark = String(remark || note || '').trim();
    const safeRemark = cleanText(rawRemark, 100);
    const ecpayItemName = safeRemark
      ? cleanText(`${rawItemName}【備註：${safeRemark}】`, 200)
      : rawItemName;

    const { tradeDate, compactDate } = getTaiwanDateParts();
    const prefix = selectedPro ? 'PB' : 'PX';
    const MerchantTradeNo = prefix + compactDate + Math.floor(100 + Math.random() * 900);

    // 1. 寄待付款明細給老師信箱
    const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
    if (gmailPass) {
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
          from: '"品心書閣系統" <aaa0987955906aaa@gmail.com>',
          to: 'aaa0987955906aaa@gmail.com',
          subject: `【待付款明細】訂單編號：${MerchantTradeNo}`,
          html: `
            <h3>客人已前往綠界刷卡（請以「已付款成功」通知信為準出貨／開立發票）</h3>
            <p><strong>訂單編號：</strong>${MerchantTradeNo}</p>
            <p><strong>購買品項：</strong>${rawItemName}</p>
            <p><strong>實付金額：</strong>NT$ ${amount}</p>
            <hr/>
            <p><strong>姓名：</strong>${customerName || ''}</p>
            <p><strong>電話：</strong>${customerPhone || ''}</p>
            <p><strong>信箱：</strong>${customerEmail || ''}</p>
            <p><strong>完整收件地址：</strong><span style="color:red;font-weight:bold;">${shippingAddress || ''}</span></p>
            <p><strong>客人備註：</strong><span style="color:#b5651d;font-weight:bold;">${rawRemark || '無'}</span></p>
          `,
        });
      } catch (mailErr) {
        console.error('Pre-order email error:', mailErr);
      }
    }

    // 2. 組裝綠界參數（專業細盤自動帶入 PRO 標記與即時跳轉解鎖網址）
    const customField3 = selectedPro
      ? `PRO:${proPlan}|${cleanText(shippingAddress, 34)}`
      : cleanText(shippingAddress, 50);

    const baseParams = {
      MerchantID,
      MerchantTradeNo,
      MerchantTradeDate: tradeDate,
      PaymentType: 'aio',
      TotalAmount: String(amount),
      TradeDesc: selectedPro ? 'PinXinProBazi' : 'PinXinMeixueOrder',
      ItemName: ecpayItemName,
      ReturnURL: `${baseUrl}/api/ecpay/callback`,
      ClientBackURL: selectedPro
        ? `${baseUrl}/calendar?tab=pro`
        : `${baseUrl}/order-success?orderno=${MerchantTradeNo}&amount=${amount}`,
      ChoosePayment: 'Credit',
      EncryptType: '1',
      CustomField1: cleanText(customerName, 50),
      CustomField2: cleanText(customerPhone, 50),
      CustomField3: customField3,
      CustomField4: cleanText(customerEmail, 50),
    };

    if (selectedPro) {
      baseParams.OrderResultURL = `${baseUrl}/api/bazi-license`;
    }

    if (safeRemark) {
      baseParams.Remark = safeRemark;
    }

    const CheckMacValue = generateCheckMacValue(baseParams, HashKey, HashIV);

    return NextResponse.json({
      success: true,
      gatewayUrl: 'https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5',
      params: { ...baseParams, CheckMacValue },
    });
  } catch (error) {
    console.error('ECPay Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
