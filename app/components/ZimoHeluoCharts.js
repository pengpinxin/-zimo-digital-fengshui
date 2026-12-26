'use client';
import { ELEMENT_COLOR, ELEMENT_BG } from './baziProEngine';
import { LUOSHU_GRID, TRIGRAMS } from './zimoEngine';

// 舊版手機瀏覽器相容圓角矩形繪製
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// 中文自動換行輔助函式（確保大字指引整齊置中、絕不超出邊框）
function wrapCanvasText(ctx, text, maxWidth, maxLines = 3) {
  const chars = Array.from(String(text || '').trim());
  if (chars.length === 0) return [];
  const lines = [];
  let current = '';
  for (let i = 0; i < chars.length; i += 1) {
    const next = current + chars[i];
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = chars[i];
      if (lines.length >= maxLines - 1) {
        const rest = chars.slice(i).join('');
        if (ctx.measureText(rest).width <= maxWidth) {
          lines.push(rest);
        } else {
          let trimmed = '';
          for (const ch of rest) {
            if (ctx.measureText(`${trimmed}${ch}…`).width > maxWidth) break;
            trimmed += ch;
          }
          lines.push(`${trimmed}…`);
        }
        return lines;
      }
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// 宣紙淡雅品牌浮水印（裁切於內框之中，不干擾主圖閱讀）
function drawBrandWatermark(ctx, W, H, fontFam, alpha = 0.045) {
  ctx.save();
  drawRoundRect(ctx, 64, 64, W - 128, H - 128, 20);
  ctx.clip();
  ctx.translate(W / 2, H / 2);
  ctx.rotate((-26 * Math.PI) / 180);
  ctx.fillStyle = `rgba(122, 84, 28, ${alpha})`;
  ctx.font = `700 32px ${fontFam}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const stepX = 390;
  const stepY = 230;
  for (let y = -H; y <= H; y += stepY) {
    const offset = Math.round(y / stepY) % 2 === 0 ? 0 : stepX / 2;
    for (let x = -W; x <= W; x += stepX) {
      ctx.fillText('品心美學・紫墨老師', x + offset, y);
    }
  }
  ctx.restore();
}

// =====================================================================
// 一、正統河圖（為體・五行相生）SVG 圖盤
// 嚴格依《易學啟蒙》：上南下北、左東右西｜白點奇陽 25、黑點偶陰 30（合 55）
// =====================================================================
export function HetuSvg({ hetuCounts = {} }) {
  const isActive = (el) => (hetuCounts[el] || 0) > 0;
  const dotR = 4.6;

  const south2 = [{ x: 182, y: 78 }, { x: 198, y: 78 }];
  const south7 = [148, 162, 176, 190, 204, 218, 232].map((x) => ({ x, y: 46 }));

  const north1 = [{ x: 190, y: 278 }];
  const north6 = [155, 169, 183, 197, 211, 225].map((x) => ({ x, y: 310 }));

  const east3 = [171, 185, 199].map((y) => ({ x: 96, y }));
  const east8 = [136, 150, 164, 178, 192, 206, 220, 234].map((y) => ({ x: 62, y }));

  const west4 = [164, 178, 192, 206].map((y) => ({ x: 284, y }));
  const west9 = [129, 143, 157, 171, 185, 199, 213, 227, 241].map((y) => ({ x: 318, y }));

  const center5 = [
    { x: 190, y: 185 },
    { x: 190, y: 171 },
    { x: 190, y: 199 },
    { x: 176, y: 185 },
    { x: 204, y: 185 },
  ];
  const center10Top = [162, 176, 190, 204, 218].map((x) => ({ x, y: 146 }));
  const center10Bot = [162, 176, 190, 204, 218].map((x) => ({ x, y: 224 }));

  const renderYang = (pt, key, el) => (
    <circle
      key={key}
      cx={pt.x}
      cy={pt.y}
      r={dotR}
      fill="#FFFDF8"
      stroke={isActive(el) ? ELEMENT_COLOR[el] : '#8C6A3E'}
      strokeWidth={isActive(el) ? 2.2 : 1.5}
    />
  );

  const renderYin = (pt, key, el) => (
    <circle
      key={key}
      cx={pt.x}
      cy={pt.y}
      r={dotR}
      fill={isActive(el) ? ELEMENT_COLOR[el] : '#241810'}
      stroke={isActive(el) ? '#FFFDF8' : 'none'}
      strokeWidth={isActive(el) ? 0.6 : 0}
    />
  );

  return (
    <div style={{ width: '100%' }}>
      <svg viewBox="0 0 380 364" style={{ width: '100%', maxWidth: '380px', height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="正統河圖五行相生圖盤">
        <defs>
          <marker id="hetu-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#9A7234" />
          </marker>
        </defs>

        <rect x="4" y="4" width="372" height="356" rx="14" fill="#FFFDF8" stroke="#C7AC7E" strokeWidth="1.2" />
        <rect x="10" y="10" width="360" height="344" rx="11" fill="none" stroke="rgba(140,106,62,0.22)" strokeDasharray="4 3" strokeWidth="1" />

        {isActive('火') && <rect x="132" y="34" width="116" height="58" rx="10" fill={ELEMENT_BG['火']} stroke={ELEMENT_COLOR['火']} strokeOpacity="0.45" strokeWidth="1.2" />}
        {isActive('水') && <rect x="138" y="264" width="104" height="60" rx="10" fill={ELEMENT_BG['水']} stroke={ELEMENT_COLOR['水']} strokeOpacity="0.45" strokeWidth="1.2" />}
        {isActive('木') && <rect x="48" y="122" width="62" height="126" rx="10" fill={ELEMENT_BG['木']} stroke={ELEMENT_COLOR['木']} strokeOpacity="0.45" strokeWidth="1.2" />}
        {isActive('金') && <rect x="270" y="116" width="62" height="138" rx="10" fill={ELEMENT_BG['金']} stroke={ELEMENT_COLOR['金']} strokeOpacity="0.45" strokeWidth="1.2" />}
        {isActive('土') && <rect x="148" y="133" width="84" height="104" rx="10" fill={ELEMENT_BG['土']} stroke={ELEMENT_COLOR['土']} strokeOpacity="0.45" strokeWidth="1.2" />}

        <path d="M 172 272 Q 118 258 106 218" fill="none" stroke="#9A7234" strokeWidth="1.35" strokeOpacity="0.72" markerEnd="url(#hetu-arrow)" />
        <path d="M 106 152 Q 118 108 164 88" fill="none" stroke="#9A7234" strokeWidth="1.35" strokeOpacity="0.72" markerEnd="url(#hetu-arrow)" />
        <path d="M 190 94 L 190 127" fill="none" stroke="#9A7234" strokeWidth="1.35" strokeOpacity="0.72" markerEnd="url(#hetu-arrow)" />
        <path d="M 234 185 L 266 185" fill="none" stroke="#9A7234" strokeWidth="1.35" strokeOpacity="0.72" markerEnd="url(#hetu-arrow)" />
        <path d="M 274 220 Q 258 258 208 272" fill="none" stroke="#9A7234" strokeWidth="1.35" strokeOpacity="0.72" markerEnd="url(#hetu-arrow)" />

        <line x1="148" y1="46" x2="232" y2="46" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="182" y1="78" x2="198" y2="78" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="155" y1="310" x2="225" y2="310" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="62" y1="136" x2="62" y2="234" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="96" y1="171" x2="96" y2="199" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="284" y1="164" x2="284" y2="206" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="318" y1="129" x2="318" y2="241" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="162" y1="146" x2="218" y2="146" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="162" y1="224" x2="218" y2="224" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="190" y1="171" x2="190" y2="199" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />
        <line x1="176" y1="185" x2="204" y2="185" stroke="rgba(140,106,62,0.4)" strokeWidth="1" />

        {south7.map((p, i) => renderYang(p, `s7-${i}`, '火'))}
        {south2.map((p, i) => renderYin(p, `s2-${i}`, '火'))}
        <text x="190" y="25" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={isActive('火') ? ELEMENT_COLOR['火'] : '#4A3528'}>
          南・火（地二生，天七成）
        </text>

        {north1.map((p, i) => renderYang(p, `n1-${i}`, '水'))}
        {north6.map((p, i) => renderYin(p, `n6-${i}`, '水'))}
        <text x="190" y="340" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={isActive('水') ? ELEMENT_COLOR['水'] : '#4A3528'}>
          北・水（天一生，地六成）
        </text>

        {east8.map((p, i) => renderYin(p, `e8-${i}`, '木'))}
        {east3.map((p, i) => renderYang(p, `e3-${i}`, '木'))}
        <text x="29" y="177" textAnchor="middle" fontSize="11" fontWeight="800" fill={isActive('木') ? ELEMENT_COLOR['木'] : '#4A3528'}>東</text>
        <text x="29" y="192" textAnchor="middle" fontSize="11" fontWeight="800" fill={isActive('木') ? ELEMENT_COLOR['木'] : '#4A3528'}>木</text>
        <text x="29" y="207" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6E6258">三八</text>

        {west4.map((p, i) => renderYin(p, `w4-${i}`, '金'))}
        {west9.map((p, i) => renderYang(p, `w9-${i}`, '金'))}
        <text x="351" y="177" textAnchor="middle" fontSize="11" fontWeight="800" fill={isActive('金') ? ELEMENT_COLOR['金'] : '#4A3528'}>西</text>
        <text x="351" y="192" textAnchor="middle" fontSize="11" fontWeight="800" fill={isActive('金') ? ELEMENT_COLOR['金'] : '#4A3528'}>金</text>
        <text x="351" y="207" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6E6258">四九</text>

        {center10Top.map((p, i) => renderYin(p, `ct-${i}`, '土'))}
        {center5.map((p, i) => renderYang(p, `c5-${i}`, '土'))}
        {center10Bot.map((p, i) => renderYin(p, `cb-${i}`, '土'))}
        <text x="190" y="250" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={isActive('土') ? ELEMENT_COLOR['土'] : '#6E6258'}>
          中宮・土（五與十）
        </text>
      </svg>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '0.73rem', color: '#4A3528', marginTop: '8px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#FFFDF8', border: '1.6px solid #8C6A3E', display: 'inline-block' }} />
          白點：奇數（陽／天數 25）
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: '#241810', display: 'inline-block' }} />
          黑點：偶數（陰／地數 30）
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '5px', marginTop: '8px' }}>
        {[
          { el: '水', nums: '1,6' },
          { el: '木', nums: '3,8' },
          { el: '火', nums: '2,7' },
          { el: '土', nums: '5,0' },
          { el: '金', nums: '4,9' },
        ].map((item) => {
          const cnt = hetuCounts[item.el] || 0;
          return (
            <div
              key={item.el}
              style={{
                background: cnt > 0 ? ELEMENT_BG[item.el] : '#F5EFE6',
                border: `1.2px solid ${cnt > 0 ? ELEMENT_COLOR[item.el] : 'rgba(140,106,62,0.28)'}`,
                borderRadius: '7px',
                padding: '6px 2px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: ELEMENT_COLOR[item.el] }}>{item.el}({item.nums})</div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: cnt > 0 ? '#1A1816' : '#8A7F74' }}>
                {cnt > 0 ? `${cnt} 次` : '缺'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =====================================================================
// 二、正統洛書九宮（為用・後天方位）
// 戴九履一、左三右七、二四為肩、六八為足、五居中宮（橫豎斜相加皆為 15）
// =====================================================================
export function LuoshuMatrix({ luoshuCounts = {}, benUpperNum, benLowerNum }) {
  const upperPos = TRIGRAMS[benUpperNum]?.luoshuPos;
  const lowerPos = TRIGRAMS[benLowerNum]?.luoshuPos;

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px', maxWidth: '380px', margin: '0 auto' }}>
        {LUOSHU_GRID.map((cell) => {
          const cnt = luoshuCounts[cell.num] || 0;
          const isUpper = cell.num === upperPos;
          const isLower = cell.num === lowerPos;
          const highlight = cnt > 0 || isUpper || isLower;

          return (
            <div
              key={cell.num}
              style={{
                background: highlight ? ELEMENT_BG[cell.postEl] : '#F7F1E6',
                border: isUpper || isLower
                  ? '1.8px solid #9A3426'
                  : cnt > 0
                    ? `1.4px solid ${ELEMENT_COLOR[cell.postEl]}`
                    : '1px solid rgba(140,106,62,0.28)',
                borderRadius: '9px',
                padding: '9px 5px 8px 5px',
                textAlign: 'center',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '2px',
              }}
            >
              <div style={{ fontSize: '0.65rem', color: '#6E6258', fontWeight: 700, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{cell.dir}</span>
                <span style={{ color: cnt > 0 ? '#1A1816' : '#9B8F83', fontWeight: 800 }}>
                  {cnt > 0 ? `×${cnt}` : '缺'}
                </span>
              </div>

              <div style={{ fontSize: '1.48rem', fontWeight: 900, lineHeight: 1.15, color: ELEMENT_COLOR[cell.postEl] }}>
                {cell.num}
              </div>

              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#241810', lineHeight: 1.25 }}>
                {cell.bagua}・後天{cell.postEl}
              </div>
              <div style={{ fontSize: '0.61rem', color: '#6E6258', lineHeight: 1.2 }}>
                河圖原屬{cell.hetuEl}
              </div>

              {(isUpper || isLower) && (
                <div style={{ marginTop: '2px', display: 'flex', gap: '3px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {isUpper && (
                    <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '1px 5px', borderRadius: '8px', background: '#9A3426', color: '#FCF9F3' }}>
                      本上卦
                    </span>
                  )}
                  {isLower && (
                    <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '1px 5px', borderRadius: '8px', background: '#4A3528', color: '#FCF9F3' }}>
                      本下卦
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ textAlign: 'center', fontSize: '0.71rem', color: '#6E6258', marginTop: '8px', lineHeight: 1.6 }}>
        橫、直、斜三數相加皆為 <strong style={{ color: '#241810' }}>15</strong>｜上南下北・左東右西｜數「0」歸河圖中宮十數（土），不佔洛書一至九宮。
      </div>
    </div>
  );
}

// =====================================================================
// 三、六爻卦象 SVG 元件（由上爻往下繪至初爻，絕不顛倒）
// =====================================================================
export function HexagramSvg({ hexInfo, movingYao = 0, tiIsUpper = null, width = 104, compact = false }) {
  if (!hexInfo || !Array.isArray(hexInfo.lines)) return null;
  const height = compact ? 74 : 92;
  const barW = 72;
  const barH = compact ? 6.5 : 8;
  const gapY = compact ? 11.2 : 14;
  const startY = compact ? 7 : 8;
  const startX = 12;

  return (
    <svg viewBox={`0 0 112 ${height}`} width={width} height={Math.round((width * height) / 112)} style={{ display: 'block', margin: '0 auto' }} aria-label={`${hexInfo.name}六爻卦象`}>
      {tiIsUpper !== null && (
        <line x1="8" y1={startY + gapY * 2 + barH + (gapY - barH) / 2} x2="90" y2={startY + gapY * 2 + barH + (gapY - barH) / 2} stroke="rgba(140,106,62,0.4)" strokeDasharray="3 2" strokeWidth="1" />
      )}

      {[5, 4, 3, 2, 1, 0].map((lineIdx, drawOrder) => {
        const val = hexInfo.lines[lineIdx];
        const y = startY + drawOrder * gapY;
        const isMoving = movingYao > 0 && lineIdx === movingYao - 1;
        const fill = isMoving ? '#9A3426' : '#241810';

        return (
          <g key={lineIdx}>
            {val === 1 ? (
              <rect x={startX} y={y} width={barW} height={barH} rx="1.8" fill={fill} />
            ) : (
              <>
                <rect x={startX} y={y} width="31" height={barH} rx="1.8" fill={fill} />
                <rect x={startX + 41} y={y} width="31" height={barH} rx="1.8" fill={fill} />
              </>
            )}
            {isMoving && (
              <text x={startX + barW + 10} y={y + barH - 0.5} fontSize={compact ? '9' : '10.5'} fontWeight="900" fill="#9A3426" textAnchor="middle">
                {val === 1 ? '○' : '✕'}
              </text>
            )}
          </g>
        );
      })}

      {tiIsUpper !== null && (
        <>
          <text x="102" y={startY + gapY * 1.45} fontSize="10" fontWeight="800" fill={tiIsUpper ? '#24613B' : '#855E1E'} textAnchor="middle">
            {tiIsUpper ? '體' : '用'}
          </text>
          <text x="102" y={startY + gapY * 4.45} fontSize="10" fontWeight="800" fill={tiIsUpper ? '#855E1E' : '#24613B'} textAnchor="middle">
            {tiIsUpper ? '用' : '體'}
          </text>
        </>
      )}
    </svg>
  );
}

// =====================================================================
// 四、1080×1920 宣紙卦象分享圖卡下載（強化放大底部核心指引・含品牌浮水印與官網）
// =====================================================================
export async function downloadZimoShareCard(result, _shareUrl) {
  if (typeof document === 'undefined' || !result) return false;
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const fontFam = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

  // 宣紙漸層底色
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FCF8F0');
  bg.addColorStop(0.5, '#F5ECE0');
  bg.addColorStop(1, '#EFE2CE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 雙層古銅金外框
  ctx.strokeStyle = '#9A7234';
  ctx.lineWidth = 4;
  drawRoundRect(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.35)';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, 64, 64, W - 128, H - 128, 20);
  ctx.stroke();

  // 底層宣紙淡雅品牌浮水印
  drawBrandWatermark(ctx, W, H, fontFam, 0.055);

  // 品牌朱紅圓印「品」
  ctx.fillStyle = '#9A3426';
  ctx.beginPath();
  ctx.arc(W / 2, 138, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D1A954';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#FCF9F3';
  ctx.font = `800 42px ${fontFam}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('品', W / 2, 140);

  // 標題與正統副標
  ctx.fillStyle = '#241810';
  ctx.font = `800 54px ${fontFam}`;
  ctx.fillText('紫墨河洛演數', W / 2, 226);
  ctx.fillStyle = '#855E1E';
  ctx.font = `700 26px ${fontFam}`;
  ctx.fillText('河圖為體 ・ 洛書為用 ・ 指引方向', W / 2, 276);

  // 起卦資訊卡片
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.45)';
  ctx.lineWidth = 2.5;
  drawRoundRect(ctx, 100, 314, W - 200, 118, 20);
  ctx.fill();
  ctx.stroke();

  const digitFontPx = result.digits.cleanDigits.length > 14 ? 23 : 27;
  ctx.fillStyle = '#9A3426';
  ctx.font = `700 ${digitFontPx}px ${fontFam}`;
  ctx.fillText(`問事類別：${result.narrative.catLabel} ｜ 起數：${result.digits.cleanDigits}`, W / 2, 354);
  ctx.fillStyle = '#4A3528';
  ctx.font = `600 23px ${fontFam}`;
  ctx.fillText(`國曆 ${result.time.solarText}（農曆 ${result.time.lunarText}）`, W / 2, 398);

  // 繪製六爻 Canvas 輔助函式
  const drawCanvasHex = (hex, cx, topY, mov) => {
    const bw = 190;
    const bh = 18;
    const gy = 32;
    [5, 4, 3, 2, 1, 0].forEach((idx, order) => {
      const y = topY + order * gy;
      const isM = mov > 0 && idx === mov - 1;
      ctx.fillStyle = isM ? '#9A3426' : '#241810';
      if (hex.lines[idx] === 1) {
        drawRoundRect(ctx, cx - bw / 2, y, bw, bh, 5);
        ctx.fill();
      } else {
        drawRoundRect(ctx, cx - bw / 2, y, 81, bh, 5);
        ctx.fill();
        drawRoundRect(ctx, cx + 14, y, 81, bh, 5);
        ctx.fill();
      }
      if (isM) {
        ctx.fillStyle = '#9A3426';
        ctx.font = `900 22px ${fontFam}`;
        ctx.fillText(hex.lines[idx] === 1 ? '○' : '✕', cx + bw / 2 + 24, y + 10);
      }
    });
  };

  // 本卦 → 變卦展示框
  ctx.fillStyle = '#FFFDF9';
  drawRoundRect(ctx, 100, 456, W - 200, 376, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#6E6258';
  ctx.font = `700 24px ${fontFam}`;
  ctx.fillText('本卦（起始現況）', 305, 500);
  ctx.fillText('變卦（演進趨勢）', 775, 500);

  drawCanvasHex(result.ben, 305, 534, result.movingYao);
  drawCanvasHex(result.bian, 775, 534, 0);

  ctx.fillStyle = '#9A7234';
  ctx.font = `800 48px ${fontFam}`;
  ctx.fillText('→', W / 2, 622);

  ctx.fillStyle = '#241810';
  ctx.font = `800 40px ${fontFam}`;
  ctx.fillText(result.ben.name, 305, 760);
  ctx.fillText(result.bian.name, 775, 760);

  ctx.fillStyle = '#855E1E';
  ctx.font = `700 24px ${fontFam}`;
  ctx.fillText(`第 ${result.movingYao} 爻動（${result.yaoInfo.name}）｜體卦${result.tiTrigram.el}・${result.relBen.label}`, W / 2, 804);

  // 洛書九宮盤
  ctx.fillStyle = '#241810';
  ctx.font = `800 30px ${fontFam}`;
  ctx.fillText('洛書九宮盤（橫豎斜三數和皆為 15）', W / 2, 878);

  const cellSize = 122;
  const gap = 12;
  const gridW = cellSize * 3 + gap * 2;
  const gx0 = (W - gridW) / 2;
  const gy0 = 912;

  LUOSHU_GRID.forEach((cell) => {
    const x = gx0 + cell.col * (cellSize + gap);
    const y = gy0 + cell.row * (cellSize + gap);
    const cnt = result.digits.luoshuCounts[cell.num] || 0;
    const isHit = cnt > 0;
    ctx.fillStyle = isHit ? ELEMENT_BG[cell.postEl] : '#F7F1E6';
    ctx.strokeStyle = isHit ? ELEMENT_COLOR[cell.postEl] : 'rgba(140, 106, 62, 0.35)';
    ctx.lineWidth = isHit ? 4 : 2;
    drawRoundRect(ctx, x, y, cellSize, cellSize, 15);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6E6258';
    ctx.font = `700 17px ${fontFam}`;
    ctx.fillText(`${cell.dir}・${cell.bagua}`, x + cellSize / 2, y + 26);

    ctx.fillStyle = ELEMENT_COLOR[cell.postEl];
    ctx.font = `900 46px ${fontFam}`;
    ctx.fillText(String(cell.num), x + cellSize / 2, y + 68);

    ctx.fillStyle = isHit ? '#241810' : '#9B8F83';
    ctx.font = `700 17px ${fontFam}`;
    ctx.fillText(isHit ? `出現 ${cnt} 次` : '未見', x + cellSize / 2, y + 102);
  });

  // 底部放大核心方向指引區（整張分享圖卡的視覺重點）
  const boxX = 94;
  const boxY = 1336;
  const boxW = W - 188;
  const boxH = 374;

  const panelBg = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxH);
  panelBg.addColorStop(0, '#503829');
  panelBg.addColorStop(1, '#322117');
  ctx.fillStyle = panelBg;
  drawRoundRect(ctx, boxX, boxY, boxW, boxH, 24);
  ctx.fill();

  ctx.strokeStyle = '#C99E4C';
  ctx.lineWidth = 3.2;
  drawRoundRect(ctx, boxX, boxY, boxW, boxH, 24);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(246, 230, 194, 0.28)';
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, boxX + 12, boxY + 12, boxW - 24, boxH - 24, 16);
  ctx.stroke();

  const directionTag = result.narrative.directionTag || result.narrative.posture;
  const takeawayText = result.narrative.shareTakeaway || result.narrative.summaryAdvice || result.ben.keyAction;

  // 小標題：紫墨核心方向指引
  ctx.fillStyle = '#E5C686';
  ctx.font = `700 25px ${fontFam}`;
  ctx.fillText('紫墨核心方向指引', W / 2, boxY + 46);

  // 超大主定調（50px，一眼看清進退方向）
  ctx.fillStyle = '#FCE6A6';
  ctx.font = `900 50px ${fontFam}`;
  ctx.fillText(directionTag, W / 2, boxY + 108);

  // 本卦與變卦箴言（30px 清晰呈現）
  ctx.fillStyle = '#F2DFB8';
  ctx.font = `700 30px ${fontFam}`;
  ctx.fillText(`本卦「${result.ben.motto}」轉向「${result.bian.motto}」｜${result.narrative.posture}`, W / 2, boxY + 166);

  // 細金分隔線
  ctx.strokeStyle = 'rgba(218, 179, 102, 0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(boxX + 64, boxY + 200);
  ctx.lineTo(boxX + boxW - 64, boxY + 200);
  ctx.stroke();

  // 核心白話指引（36px 大字自動換行，最多 3 行）
  ctx.fillStyle = '#FFFDF9';
  ctx.font = `700 36px ${fontFam}`;
  let takeawayLines = wrapCanvasText(ctx, takeawayText, boxW - 92, 3);
  let lineHeight = 52;
  if (takeawayLines.length >= 3) {
    ctx.font = `700 32px ${fontFam}`;
    takeawayLines = wrapCanvasText(ctx, takeawayText, boxW - 88, 3);
    lineHeight = 46;
  }
  const textAreaTop = boxY + 214;
  const textAreaH = boxH - 228;
  const blockH = (takeawayLines.length - 1) * lineHeight;
  const firstLineY = textAreaTop + (textAreaH - blockH) / 2;
  takeawayLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, firstLineY + idx * lineHeight);
  });

  // 底部正式官網落款（不含電話與 LINE）
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(240, 1744);
  ctx.lineTo(W - 240, 1744);
  ctx.stroke();

  ctx.fillStyle = '#241810';
  ctx.font = `800 30px ${fontFam}`;
  ctx.fillText('品心美學・彭品心老師官方網站', W / 2, 1786);
  ctx.fillStyle = '#855E1E';
  ctx.font = `800 28px ${fontFam}`;
  ctx.fillText('www.pengpinxin.com', W / 2, 1830);

  // 表層極淡保護浮水印（即使局部裁切亦保有品牌標記）
  drawBrandWatermark(ctx, W, H, fontFam, 0.032);

  const link = document.createElement('a');
  link.download = `品心美學-紫墨河洛演數-${result.digits.cleanDigits}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
