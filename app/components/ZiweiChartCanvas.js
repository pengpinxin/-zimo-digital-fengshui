'use client';
import { PALACE_GRID_POS } from './ziweiEngine';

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

// 中文自動換行輔助函式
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

// 宣紙淡雅品牌浮水印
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

const HUA_COLOR = {
  祿: { bg: '#24613B', fg: '#FCF9F3' },
  權: { bg: '#9A3426', fg: '#FCF9F3' },
  科: { bg: '#2B547E', fg: '#FCF9F3' },
  忌: { bg: '#5D3559', fg: '#FCF9F3' },
};

// =====================================================================
// 一、高端宣紙互動式十二宮傳統方盤元件
// =====================================================================
export function ZiweiSquareChart({
  chart,
  selectedBranch,
  onSelectBranch,
  activeDayunBranch = null,
}) {
  if (!chart || !Array.isArray(chart.palaces)) return null;

  const focusBranch = typeof selectedBranch === 'number' ? selectedBranch : chart.mingBranch;
  const focusPalace = chart.palaces[focusBranch] || chart.mingPalace;
  const sf = focusPalace.sanfang;
  const dyBranch = typeof activeDayunBranch === 'number' ? activeDayunBranch : chart.currentDayun?.branchIdx;
  const lnBranch = chart.liunian?.branchIdx;

  const getRelRole = (br) => {
    if (br === sf.self) return 'self';
    if (br === sf.opposite) return 'opposite';
    if (br === sf.trineA || br === sf.trineB) return 'trine';
    return 'none';
  };

  return (
    <div id="zw-square-wrap">
      <style jsx global>{`
        #zw-square-wrap .zw-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          grid-template-rows: repeat(4, minmax(112px, auto));
          gap: 4px;
          background: #DECFAF;
          border: 1.8px solid #9A7234;
          border-radius: 10px;
          padding: 4px;
          box-shadow: 0 4px 16px rgba(58, 40, 29, 0.12);
        }
        #zw-square-wrap .zw-cell {
          position: relative;
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.36);
          border-radius: 6px;
          padding: 5px 3px 4px 3px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: left;
          cursor: pointer;
          min-width: 0;
          min-height: 112px;
          transition: 0.15s ease;
        }
        #zw-square-wrap .zw-cell.role-self {
          background: linear-gradient(180deg, #FFF9EE 0%, #F7E8CF 100%);
          border: 1.8px solid #9A3426;
          box-shadow: inset 0 0 0 1px rgba(154, 52, 38, 0.25);
        }
        #zw-square-wrap .zw-cell.role-opposite {
          background: linear-gradient(180deg, #FFFDF7 0%, #F6EFE0 100%);
          border: 1.5px solid #A87C32;
        }
        #zw-square-wrap .zw-cell.role-trine {
          background: linear-gradient(180deg, #FBFDF9 0%, #EEF5EE 100%);
          border: 1.4px solid #3C7852;
        }
        #zw-square-wrap .zw-stars-top {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }
        #zw-square-wrap .zw-major-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 2px;
          line-height: 1.15;
        }
        #zw-square-wrap .zw-major-name {
          font-size: clamp(11px, 3vw, 13px);
          font-weight: 800;
          color: #9A3426;
          letter-spacing: 0.2px;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-bright {
          font-size: 0.58rem;
          font-weight: 700;
          color: #855E1E;
          line-height: 1;
        }
        #zw-square-wrap .zw-hua {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 0.56rem;
          font-weight: 800;
          padding: 1px 3px;
          border-radius: 3px;
          line-height: 1;
        }
        #zw-square-wrap .zw-aux-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 2px 3px;
          margin-top: 3px;
          line-height: 1.2;
        }
        #zw-square-wrap .zw-star-lucky {
          font-size: clamp(9px, 2.3vw, 10.5px);
          font-weight: 700;
          color: #215A39;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-star-sha {
          font-size: clamp(9px, 2.3vw, 10.5px);
          font-weight: 600;
          color: #6B4D42;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-star-misc {
          font-size: clamp(8.5px, 2.1vw, 10px);
          font-weight: 600;
          color: #8A7B6C;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-foot {
          margin-top: 4px;
          padding-top: 3px;
          border-top: 1px dashed rgba(140, 106, 62, 0.25);
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 2px;
        }
        #zw-square-wrap .zw-age {
          font-size: 0.58rem;
          font-weight: 700;
          color: #7A6B5C;
          line-height: 1.1;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-palace-tag {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          line-height: 1.1;
        }
        #zw-square-wrap .zw-palace-name {
          font-size: clamp(10px, 2.6vw, 11.5px);
          font-weight: 800;
          color: #241810;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-gz {
          font-size: 0.58rem;
          font-weight: 700;
          color: #855E1E;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-mini-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 2px;
          margin-top: 2px;
        }
        #zw-square-wrap .zw-mbadge {
          font-size: 0.54rem;
          font-weight: 800;
          padding: 0 3px;
          border-radius: 3px;
          line-height: 1.3;
          white-space: nowrap;
        }
        #zw-square-wrap .zw-center {
          grid-column: 2 / 4;
          grid-row: 2 / 4;
          background: linear-gradient(180deg, #FFFDF8 0%, #F4E9D6 100%);
          border: 1.25px solid rgba(154, 114, 52, 0.6);
          border-radius: 7px;
          padding: 10px 7px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 4px;
          box-shadow: inset 0 0 0 2px rgba(255, 253, 249, 0.85);
        }
        #zw-square-wrap .zw-seal {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #9A3426;
          border: 1.4px solid #D1A954;
          color: #FCF9F3;
          font-size: 0.82rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }
        #zw-square-wrap .zw-legend {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px 10px;
          margin-top: 8px;
          font-size: 0.69rem;
          color: #5C534B;
          line-height: 1.4;
        }
      `}</style>

      <div className="zw-grid" role="grid" aria-label="正統紫微斗數十二宮方盤">
        {/* 中宮 2×2 命盤核心中樞 */}
        <div className="zw-center">
          <div className="zw-seal">品</div>
          <div style={{ fontSize: 'clamp(12px, 3.2vw, 14px)', fontWeight: 800, color: '#241810', letterSpacing: '1.2px', lineHeight: 1.2 }}>
            正統正規紫微命盤
          </div>
          <div style={{ fontSize: 'clamp(10.5px, 2.7vw, 12px)', fontWeight: 800, color: '#9A3426' }}>
            {chart.yinYangGender} ・ {chart.bureau.name}
          </div>
          <div style={{ fontSize: 'clamp(9.5px, 2.4vw, 11px)', color: '#4A3528', lineHeight: 1.4 }}>
            <div>命主：{chart.mingZhu} ｜ 身主：{chart.shenZhu}</div>
            <div>{chart.lunar.yearPillar}年肖{chart.lunar.zodiac}（{chart.mingNayin}）</div>
            <div style={{ color: '#6E6258' }}>流年 {chart.liunian.year}（{chart.liunian.pillar}・{chart.liunian.xuAge}歲）</div>
          </div>
          <div style={{ marginTop: '2px', padding: '2px 7px', borderRadius: '10px', background: '#4A3528', color: '#FCE6A6', fontSize: '0.64rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
            三方四正：{focusPalace.name}（{focusPalace.score}分）
          </div>
        </div>

        {/* 外圍十二宮 */}
        {PALACE_GRID_POS.map((pos) => {
          const p = chart.palaces[pos.branch];
          const role = getRelRole(pos.branch);
          const isCurDy = dyBranch === pos.branch;
          const isCurLn = lnBranch === pos.branch;

          return (
            <button
              key={pos.branch}
              type="button"
              className={`zw-cell role-${role}`}
              style={{ gridColumn: pos.col + 1, gridRow: pos.row + 1 }}
              onClick={() => onSelectBranch && onSelectBranch(pos.branch)}
              aria-pressed={role === 'self'}
            >
              <div className="zw-stars-top">
                {p.majors.length === 0 ? (
                  <div style={{ fontSize: '0.66rem', color: '#8A7B6C', fontWeight: 700 }}>空宮借星</div>
                ) : (
                  p.majors.map((s) => (
                    <div key={s.name} className="zw-major-row">
                      <span className="zw-major-name">{s.name}</span>
                      <span className="zw-bright">{s.brightness}</span>
                      {s.natalHua && (
                        <span
                          className="zw-hua"
                          style={{ background: HUA_COLOR[s.natalHua].bg, color: HUA_COLOR[s.natalHua].fg }}
                        >
                          {s.natalHua}
                        </span>
                      )}
                    </div>
                  ))
                )}

                <div className="zw-aux-wrap">
                  {p.lucky.map((s) => (
                    <span key={s.name} className="zw-star-lucky">
                      {s.name}
                      {s.natalHua ? (
                        <span
                          className="zw-hua"
                          style={{ marginLeft: '1px', background: HUA_COLOR[s.natalHua].bg, color: HUA_COLOR[s.natalHua].fg }}
                        >
                          {s.natalHua}
                        </span>
                      ) : null}
                    </span>
                  ))}
                  {p.sha.map((s) => (
                    <span key={s.name} className="zw-star-sha">{s.name}</span>
                  ))}
                  {p.misc.map((s) => (
                    <span key={s.name} className="zw-star-misc">{s.name}</span>
                  ))}
                </div>
              </div>

              <div>
                <div className="zw-mini-badges">
                  {p.isShen && (
                    <span className="zw-mbadge" style={{ background: '#9A3426', color: '#FCF9F3' }}>身宮</span>
                  )}
                  {isCurDy && (
                    <span className="zw-mbadge" style={{ background: '#855E1E', color: '#FCF9F3' }}>大限</span>
                  )}
                  {isCurLn && (
                    <span className="zw-mbadge" style={{ background: '#24613B', color: '#FCF9F3' }}>流年</span>
                  )}
                  {role === 'opposite' && (
                    <span className="zw-mbadge" style={{ background: '#EFE4D1', color: '#855E1E', border: '1px solid #C29543' }}>對宮</span>
                  )}
                  {role === 'trine' && (
                    <span className="zw-mbadge" style={{ background: '#E6F2E9', color: '#24613B', border: '1px solid #8BB89A' }}>三合</span>
                  )}
                </div>

                <div className="zw-foot">
                  <span className="zw-age">{p.dayunRange}</span>
                  <div className="zw-palace-tag">
                    <span className="zw-palace-name" style={p.isMing ? { color: '#9A3426' } : {}}>
                      {p.name}
                    </span>
                    <span className="zw-gz">{p.ganzhi}</span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 圖例說明 */}
      <div className="zw-legend">
        <span>點選任一宮位高亮三方四正</span>
        <span>｜</span>
        <span>
          生年四化：
          <strong style={{ color: '#24613B', marginLeft: '2px' }}>祿</strong>・
          <strong style={{ color: '#9A3426' }}>權</strong>・
          <strong style={{ color: '#2B547E' }}>科</strong>・
          <strong style={{ color: '#5D3559' }}>忌</strong>
        </span>
      </div>
    </div>
  );
}

// =====================================================================
// 二、1080×1920 正統紫微宣紙命盤分享圖卡下載（含品牌浮水印與正式官網落款）
// =====================================================================
export async function downloadZiweiShareCard(chart, report) {
  if (typeof document === 'undefined' || !chart || !report) return false;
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

  // 底層宣紙品牌浮水印
  drawBrandWatermark(ctx, W, H, fontFam, 0.055);

  // 品牌朱紅圓印「品」
  ctx.fillStyle = '#9A3426';
  ctx.beginPath();
  ctx.arc(W / 2, 134, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D1A954';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#FCF9F3';
  ctx.font = `800 40px ${fontFam}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('品', W / 2, 136);

  // 主標題與副標
  ctx.fillStyle = '#241810';
  ctx.font = `800 52px ${fontFam}`;
  ctx.fillText('紫微斗數命盤', W / 2, 218);
  ctx.fillStyle = '#855E1E';
  ctx.font = `700 25px ${fontFam}`;
  ctx.fillText('正統正規 ・ 十二宮三方四正 ・ 指引方向', W / 2, 266);

  // 基本命盤資訊橫框
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.48)';
  ctx.lineWidth = 2.5;
  drawRoundRect(ctx, 94, 300, W - 188, 114, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9A3426';
  ctx.font = `800 27px ${fontFam}`;
  ctx.fillText(`${chart.yinYangGender} ｜ ${chart.bureau.name}（${chart.mingNayin}）｜ 命主${chart.mingZhu}・身主${chart.shenZhu}`, W / 2, 338);
  ctx.fillStyle = '#4A3528';
  ctx.font = `600 23px ${fontFam}`;
  ctx.fillText(`命宮（${chart.mingPalace.ganzhi}）：${chart.mingMainNames} ｜ 身居${chart.shenPalace.name}`, W / 2, 382);

  // 繪製 4×4 正統十二宮方盤
  const boardX = 94;
  const boardY = 436;
  const boardW = W - 188; // 892
  const boardH = 872;
  const pad = 12;
  const gap = 8;
  const cellW = (boardW - pad * 2 - gap * 3) / 4;
  const cellH = (boardH - pad * 2 - gap * 3) / 4;

  ctx.fillStyle = '#E2D4B7';
  drawRoundRect(ctx, boardX, boardY, boardW, boardH, 20);
  ctx.fill();
  ctx.strokeStyle = '#9A7234';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 中宮 2×2
  const cx = boardX + pad + cellW + gap;
  const cy = boardY + pad + cellH + gap;
  const cw = cellW * 2 + gap;
  const ch = cellH * 2 + gap;
  ctx.fillStyle = '#FFFDF8';
  drawRoundRect(ctx, cx, cy, cw, ch, 14);
  ctx.fill();
  ctx.strokeStyle = '#B68A3E';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#9A3426';
  ctx.font = `800 32px ${fontFam}`;
  ctx.fillText('品心美學・正統正規', cx + cw / 2, cy + 72);

  ctx.fillStyle = '#241810';
  ctx.font = `800 30px ${fontFam}`;
  ctx.fillText(`${chart.patterns[0]?.name || '中正穩健格'}`, cx + cw / 2, cy + 126);

  ctx.fillStyle = '#4A3528';
  ctx.font = `700 22px ${fontFam}`;
  ctx.fillText(`農曆 ${chart.lunar.yearPillar}年（肖${chart.lunar.zodiac}）`, cx + cw / 2, cy + 178);
  ctx.fillText(`大限 ${chart.currentDayun.startAge}-${chart.currentDayun.endAge} 歲（${chart.currentDayun.palaceName}）`, cx + cw / 2, cy + 216);
  ctx.fillText(`${chart.liunian.year} 流年（${chart.liunian.pillar}・${chart.liunian.palace.name}）`, cx + cw / 2, cy + 254);

  // 生年四化摘要列
  ctx.fillStyle = '#855E1E';
  ctx.font = `700 20px ${fontFam}`;
  const shLine1 = chart.natalSihua.slice(0, 2).map((s) => `${s.star}化${s.type}(${s.palaceName})`).join(' ・ ');
  const shLine2 = chart.natalSihua.slice(2, 4).map((s) => `${s.star}化${s.type}(${s.palaceName})`).join(' ・ ');
  ctx.fillText(shLine1, cx + cw / 2, cy + 310);
  ctx.fillText(shLine2, cx + cw / 2, cy + 344);

  // 外圍十二宮格
  const mingSf = chart.mingPalace.sanfang;
  PALACE_GRID_POS.forEach((pos) => {
    const p = chart.palaces[pos.branch];
    const x = boardX + pad + pos.col * (cellW + gap);
    const y = boardY + pad + pos.row * (cellH + gap);
    const isMing = p.isMing;
    const isSf = pos.branch === mingSf.opposite || pos.branch === mingSf.trineA || pos.branch === mingSf.trineB;

    ctx.fillStyle = isMing ? '#FFF6E6' : isSf ? '#FAF6EC' : '#FFFDF9';
    ctx.strokeStyle = isMing ? '#9A3426' : isSf ? '#B68A3E' : 'rgba(140, 106, 62, 0.4)';
    ctx.lineWidth = isMing ? 3.5 : isSf ? 2.2 : 1.5;
    drawRoundRect(ctx, x, y, cellW, cellH, 11);
    ctx.fill();
    ctx.stroke();

    // 主星顯示
    ctx.textAlign = 'left';
    let sy = y + 28;
    if (p.majors.length === 0) {
      ctx.fillStyle = '#8A7B6C';
      ctx.font = `700 20px ${fontFam}`;
      ctx.fillText('空宮借星', x + 12, sy);
      sy += 28;
    } else {
      p.majors.forEach((s) => {
        ctx.fillStyle = '#9A3426';
        ctx.font = `800 24px ${fontFam}`;
        const label = `${s.name}${s.brightness}`;
        ctx.fillText(label, x + 12, sy);
        if (s.natalHua) {
          const w = ctx.measureText(label).width;
          ctx.fillStyle = HUA_COLOR[s.natalHua].bg;
          drawRoundRect(ctx, x + 16 + w, sy - 12, 24, 24, 5);
          ctx.fill();
          ctx.fillStyle = '#FCF9F3';
          ctx.font = `800 16px ${fontFam}`;
          ctx.textAlign = 'center';
          ctx.fillText(s.natalHua, x + 28 + w, sy + 1);
          ctx.textAlign = 'left';
        }
        sy += 30;
      });
    }

    // 吉煞輔星精簡列
    const luckyStr = p.lucky.map((s) => `${s.name}${s.natalHua || ''}`).join(' ');
    const shaStr = p.sha.map((s) => s.name).join(' ');
    if (luckyStr) {
      ctx.fillStyle = '#215A39';
      ctx.font = `700 17px ${fontFam}`;
      ctx.fillText(luckyStr.slice(0, 12), x + 12, sy + 4);
      sy += 24;
    }
    if (shaStr) {
      ctx.fillStyle = '#6B4D42';
      ctx.font = `600 16px ${fontFam}`;
      ctx.fillText(shaStr.slice(0, 12), x + 12, sy + 4);
    }

    // 底部宮名、干支與大限
    ctx.strokeStyle = 'rgba(140, 106, 62, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + cellH - 46);
    ctx.lineTo(x + cellW - 10, y + cellH - 46);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#7A6B5C';
    ctx.font = `700 17px ${fontFam}`;
    ctx.fillText(p.dayunRange, x + 12, y + cellH - 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = isMing ? '#9A3426' : '#241810';
    ctx.font = `800 22px ${fontFam}`;
    ctx.fillText(`${p.name}${p.isShen ? '(身)' : ''}`, x + cellW - 12, y + cellH - 28);
    ctx.fillStyle = '#855E1E';
    ctx.font = `700 16px ${fontFam}`;
    ctx.fillText(p.ganzhi, x + cellW - 12, y + cellH - 10);
  });

  ctx.textAlign = 'center';

  // 底部放大核心指引區（整張分享圖卡的視覺重點）
  const boxX = 94;
  const boxY = 1334;
  const boxW = W - 188;
  const boxH = 376;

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

  ctx.fillStyle = '#E5C686';
  ctx.font = `700 25px ${fontFam}`;
  ctx.fillText('紫墨命盤核心指引', W / 2, boxY + 46);

  ctx.fillStyle = '#FCE6A6';
  ctx.font = `900 48px ${fontFam}`;
  ctx.fillText(report.directionTag, W / 2, boxY + 106);

  ctx.fillStyle = '#F2DFB8';
  ctx.font = `700 28px ${fontFam}`;
  ctx.fillText(`${chart.patterns[0]?.name || '中正穩健格'} ｜ 三方四正均分 ${report.coreAvg} 分`, W / 2, boxY + 162);

  ctx.strokeStyle = 'rgba(218, 179, 102, 0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(boxX + 64, boxY + 196);
  ctx.lineTo(boxX + boxW - 64, boxY + 196);
  ctx.stroke();

  ctx.fillStyle = '#FFFDF9';
  ctx.font = `700 34px ${fontFam}`;
  let takeawayLines = wrapCanvasText(ctx, report.shareTakeaway, boxW - 92, 3);
  let lineHeight = 50;
  if (takeawayLines.length >= 3) {
    ctx.font = `700 31px ${fontFam}`;
    takeawayLines = wrapCanvasText(ctx, report.shareTakeaway, boxW - 88, 3);
    lineHeight = 45;
  }
  const textAreaTop = boxY + 210;
  const textAreaH = boxH - 224;
  const blockH = (takeawayLines.length - 1) * lineHeight;
  const firstLineY = textAreaTop + (textAreaH - blockH) / 2;
  takeawayLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, firstLineY + idx * lineHeight);
  });

  // 底部正式官網落款（只留官網，不含電話與 LINE）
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

  // 表層淡雅浮水印
  drawBrandWatermark(ctx, W, H, fontFam, 0.032);

  const link = document.createElement('a');
  link.download = `品心美學-紫微斗數命盤-${chart.compactDate}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
