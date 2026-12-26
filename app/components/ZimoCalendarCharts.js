'use client';
import { ELEMENT_COLOR, ELEMENT_BG, ELEMENT_ORDER } from './baziProEngine';

// 相容各式手機瀏覽器之圓角矩形繪製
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

// 中文自動換行輔助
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

// =====================================================================
// 一、科學和數・洛書九宮定位排盤（以本命大方向標註喜忌，長期穩定一致）
// =====================================================================
export function ScientificLuoshuBoard({ numberAnalysis, fuyi, synergy }) {
  if (!numberAnalysis || !fuyi) return null;

  const getPalaceFuyiBadge = (el) => {
    if (el === fuyi.primaryNeedEl) {
      return { text: '本命喜用', bg: '#24613B', fg: '#FCF9F3' };
    }
    if (el === fuyi.secondaryNeedEl) {
      return { text: '輔益調和', bg: '#855E1E', fg: '#FCF9F3' };
    }
    if (el === fuyi.cautionEl) {
      return { text: '偏重宜防', bg: '#9A3426', fg: '#FCF9F3' };
    }
    return null;
  };

  return (
    <div id="zm-luoshu-board">
      <style jsx global>{`
        #zm-luoshu-board .zlb-header-strip {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
          margin-bottom: 11px;
        }
        #zm-luoshu-board .zlb-stat {
          background: #F7F1E6;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 9px;
          padding: 9px 4px;
          text-align: center;
        }
        #zm-luoshu-board .zlb-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
          background: #E2D4B7;
          border: 1.6px solid #9A7234;
          border-radius: 11px;
          padding: 7px;
          box-shadow: 0 3px 12px rgba(58, 40, 29, 0.1);
        }
        #zm-luoshu-board .zlb-cell {
          position: relative;
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 8px;
          padding: 9px 6px 8px 6px;
          text-align: center;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 112px;
        }
        #zm-luoshu-board .zlb-cell.main-hit {
          background: linear-gradient(180deg, #FFF8EA 0%, #F7E5C4 100%);
          border: 2px solid #9A3426;
          box-shadow: inset 0 0 0 1px rgba(154, 52, 38, 0.2);
        }
        #zm-luoshu-board .zlb-cell.fuyi-good {
          background: linear-gradient(180deg, #FAFDFA 0%, #EEF6F0 100%);
        }
        #zm-luoshu-board .zlb-cell.main-hit.fuyi-good {
          background: linear-gradient(180deg, #FFF8EA 0%, #F5E7CC 100%);
        }
        #zm-luoshu-board .zlb-num {
          font-size: 1.52rem;
          font-weight: 900;
          line-height: 1.05;
          font-variant-numeric: tabular-nums;
        }
        #zm-luoshu-board .zlb-tag-row {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 3px;
          margin-top: 5px;
        }
        #zm-luoshu-board .zlb-pill {
          font-size: 0.62rem;
          font-weight: 800;
          padding: 1px 6px;
          border-radius: 6px;
          line-height: 1.35;
          white-space: nowrap;
        }
      `}</style>

      {/* 頂部三大科學和數指標 */}
      <div className="zlb-header-strip">
        <div className="zlb-stat">
          <div style={{ fontSize: '0.7rem', color: '#6E6258', fontWeight: 700 }}>數列總和</div>
          <div style={{ fontSize: '1.14rem', fontWeight: 900, color: '#241810', marginTop: '2px' }}>
            {numberAnalysis.totalSum}
            <span style={{ fontSize: '0.7rem', color: '#855E1E', marginLeft: '3px' }}>尾{numberAnalysis.tailDigit}</span>
          </div>
        </div>
        <div className="zlb-stat" style={{ borderColor: '#9A3426', background: '#FFF9F0' }}>
          <div style={{ fontSize: '0.7rem', color: '#9A3426', fontWeight: 800 }}>主合數九宮落位</div>
          <div style={{ fontSize: '1.14rem', fontWeight: 900, color: '#9A3426', marginTop: '2px' }}>
            {numberAnalysis.digitalRoot}・{numberAnalysis.mainPalaceMeta.gua}宮
          </div>
        </div>
        <div className="zlb-stat">
          <div style={{ fontSize: '0.7rem', color: '#6E6258', fontWeight: 700 }}>本命長期契合</div>
          <div style={{ fontSize: '1.14rem', fontWeight: 900, color: synergy?.score >= 80 ? '#24613B' : synergy?.score >= 72 ? '#855E1E' : '#9A3426', marginTop: '2px' }}>
            {synergy?.score ?? 75} 分
          </div>
        </div>
      </div>

      {/* 3×3 洛書九宮定位方陣 */}
      <div className="zlb-grid" role="grid" aria-label="科學和數洛書九宮定位盤">
        {numberAnalysis.luoshuPalaces.map((p) => {
          const fuyiBadge = getPalaceFuyiBadge(p.el);
          const elColor = ELEMENT_COLOR[p.el] || '#241810';
          return (
            <div
              key={p.num}
              className={`zlb-cell${p.isMainSumPalace ? ' main-hit' : ''}${p.el === fuyi.primaryNeedEl ? ' fuyi-good' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.66rem', color: '#6E6258', fontWeight: 700 }}>
                <span>{p.dir}</span>
                <span style={{ color: elColor, fontWeight: 800 }}>{p.gua}・{p.el}</span>
              </div>

              <div style={{ margin: '4px 0 2px 0' }}>
                <div className="zlb-num" style={{ color: p.isMainSumPalace ? '#9A3426' : elColor }}>
                  {p.num}
                </div>
                <div style={{ fontSize: '0.67rem', color: '#4A3528', fontWeight: 700, marginTop: '2px', lineHeight: 1.25 }}>
                  {p.domain.split('・')[0]}
                </div>
              </div>

              <div>
                <div className="zlb-tag-row">
                  {p.isMainSumPalace && (
                    <span className="zlb-pill" style={{ background: '#9A3426', color: '#FCF9F3' }}>主合數落位</span>
                  )}
                  {fuyiBadge && (
                    <span className="zlb-pill" style={{ background: fuyiBadge.bg, color: fuyiBadge.fg }}>
                      {fuyiBadge.text}
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.64rem', color: p.count > 0 ? '#241810' : '#9E9388', fontWeight: p.count > 0 ? 800 : 600, marginTop: '4px' }}>
                  {p.count > 0 ? `原碼見 ${p.count} 次` : '原碼未見'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部客觀科學結構統計摘要條 */}
      {numberAnalysis.scientificStats && (
        <div style={{ marginTop: '9px', background: '#F7F1E6', borderRadius: '8px', padding: '8px 10px', fontSize: '0.76rem', color: '#4A3528', lineHeight: 1.65, textAlign: 'center' }}>
          陰陽均衡度 <strong>{numberAnalysis.scientificStats.yinYangBalance}%</strong>
          <span style={{ margin: '0 7px', color: '#B68A3E' }}>｜</span>
          五行覆蓋率 <strong>{numberAnalysis.scientificStats.elCoveragePct}%</strong>
          <span style={{ margin: '0 7px', color: '#B68A3E' }}>｜</span>
          數列穩定係數 <strong style={{ color: '#24613B' }}>{numberAnalysis.scientificStats.stabilityIndex} 分</strong>
        </div>
      )}
    </div>
  );
}

// =====================================================================
// 二、動態萬年曆・十二流月氣場定位盤（支援點擊任一月份連動四維詳解）
// =====================================================================
export function PerpetualTwelveMonthsBoard({
  yearAnalysis,
  selectedMonthIdx,
  onSelectMonth,
  isLockedYear = false,
}) {
  if (!yearAnalysis || !Array.isArray(yearAnalysis.months)) return null;
  const { year, yearObj, activeDayun, avgScore, months } = yearAnalysis;

  const getToneColors = (score) => {
    if (score >= 85) return { bar: '#24613B', badgeBg: '#E6F3EA', badgeFg: '#1E5A34', text: '#1E5A34' };
    if (score >= 78) return { bar: '#9A7234', badgeBg: '#F6EBD4', badgeFg: '#7D5718', text: '#7D5718' };
    if (score >= 70) return { bar: '#8A735B', badgeBg: '#EFE7DA', badgeFg: '#5C4B3B', text: '#4A3528' };
    return { bar: '#9A3426', badgeBg: '#FBEAE8', badgeFg: '#9A3426', text: '#9A3426' };
  };

  return (
    <div id="zm-months-board">
      <style jsx global>{`
        #zm-months-board .zmb-trend-box {
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.34);
          border-radius: 10px;
          padding: 12px 9px 9px 9px;
          margin-bottom: 11px;
        }
        #zm-months-board .zmb-bars {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 3px;
          align-items: end;
          height: 86px;
          padding-top: 10px;
        }
        #zm-months-board .zmb-bar-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          height: 100%;
          cursor: pointer;
          border: none;
          background: transparent;
          padding: 0;
        }
        #zm-months-board .zmb-bar-fill {
          width: 72%;
          max-width: 22px;
          border-radius: 4px 4px 2px 2px;
          transition: 0.18s ease;
        }
        #zm-months-board .zmb-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 7px;
        }
        @media (min-width: 560px) {
          #zm-months-board .zmb-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        #zm-months-board .zmb-card {
          background: #FFFDF9;
          border: 1.2px solid rgba(140, 106, 62, 0.34);
          border-radius: 10px;
          padding: 9px 5px;
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 3px;
          transition: 0.15s ease;
        }
        #zm-months-board .zmb-card.active {
          background: linear-gradient(180deg, #563E2E 0%, #3A281D 100%);
          border: 1.6px solid #C29543;
          color: #FCF7EE;
          box-shadow: 0 4px 12px rgba(58, 40, 29, 0.24);
        }
        #zm-months-board .zmb-card.locked {
          opacity: 0.8;
        }
      `}</style>

      {/* 年度氣場走勢柱狀圖 */}
      <div className="zmb-trend-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '4px', marginBottom: '5px', fontSize: '0.78rem' }}>
          <strong style={{ color: '#241810' }}>
            {year} 年（{yearObj.pillar}・{activeDayun.pillar}大運）全年十二流月氣場走勢
          </strong>
          <span style={{ color: '#855E1E', fontWeight: 800 }}>年度均分 {avgScore} 分</span>
        </div>

        <div className="zmb-bars" aria-label="十二流月運勢走勢圖">
          {months.map((m, idx) => {
            const tone = getToneColors(m.overallScore);
            const isSel = selectedMonthIdx === idx;
            const barH = Math.max(18, Math.round(((m.overallScore - 50) / 48) * 60));
            return (
              <button
                key={m.monthLabel}
                type="button"
                className="zmb-bar-col"
                onClick={() => onSelectMonth && onSelectMonth(idx)}
                title={`${m.monthLabel}（${m.pillar}）：${m.overallScore}分`}
              >
                <span style={{ fontSize: '0.58rem', fontWeight: 800, color: isSel ? '#9A3426' : '#6E6258', marginBottom: '2px', fontVariantNumeric: 'tabular-nums' }}>
                  {m.overallScore}
                </span>
                <div
                  className="zmb-bar-fill"
                  style={{
                    height: `${barH}px`,
                    background: isSel ? '#9A3426' : tone.bar,
                    boxShadow: isSel ? '0 0 0 2px #FCE6A6' : 'none',
                  }}
                />
                <span style={{ fontSize: '0.6rem', fontWeight: isSel ? 900 : 700, color: isSel ? '#9A3426' : '#4A3528', marginTop: '3px', whiteSpace: 'nowrap' }}>
                  {m.monthLabel.replace('月', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 十二流月互動定位卡片 */}
      <div className="zmb-grid">
        {months.map((m, idx) => {
          const isSel = selectedMonthIdx === idx;
          const tone = getToneColors(m.overallScore);
          const cleanSolarHint = String(m.solarHint || '').replace(/^次年/, '翌年');
          return (
            <button
              key={m.monthLabel}
              type="button"
              className={`zmb-card${isSel ? ' active' : ''}${isLockedYear ? ' locked' : ''}`}
              onClick={() => onSelectMonth && onSelectMonth(idx)}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', padding: '0 2px' }}>
                <span style={{ fontWeight: 800, color: isSel ? '#FCE6A6' : '#4A3528' }}>{m.monthLabel}</span>
                <span style={{ fontWeight: 700, color: isSel ? '#E5C686' : '#855E1E' }}>{m.pillar}</span>
              </div>

              <div style={{ fontSize: '1.22rem', fontWeight: 900, color: isSel ? '#FCE6A6' : tone.text, lineHeight: 1.15, margin: '2px 0', fontVariantNumeric: 'tabular-nums' }}>
                {m.overallScore}
                <span style={{ fontSize: '0.68rem', fontWeight: 700, marginLeft: '2px' }}>分</span>
              </div>

              <div style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <span
                  style={{
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: '6px',
                    background: isSel ? 'rgba(252,230,166,0.22)' : tone.badgeBg,
                    color: isSel ? '#FCE6A6' : tone.badgeFg,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {m.monthFocusTag}
                </span>
                <span
                  style={{
                    fontSize: '0.6rem',
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: '6px',
                    background: isSel ? 'rgba(255,255,255,0.14)' : '#F4ECE0',
                    color: isSel ? '#F2DFB8' : '#6E6258',
                    whiteSpace: 'nowrap',
                  }}
                >
                  喜{m.fuyi.primaryNeedEl}
                </span>
              </div>

              <div style={{ fontSize: '0.61rem', color: isSel ? '#E2D0B4' : '#7A6B5C', marginTop: '2px', whiteSpace: 'nowrap' }}>
                約 {cleanSolarHint}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// =====================================================================
// 三、三維五行動態平衡數據儀表板（真正三維連動：原局 → 歲運流月 → 合數字）
// =====================================================================
export function ThreeDimElementDashboard({ fuyi, synergy, labelPrefix = '當下流月' }) {
  if (!fuyi || !synergy) return null;

  const finalSame = synergy.postSamePartyPct ?? fuyi.samePartyPct;
  const finalOther = synergy.postOtherPartyPct ?? fuyi.otherPartyPct;
  const diffFromDynamic = finalSame - fuyi.samePartyPct;

  return (
    <div id="zm-3d-dashboard">
      <style jsx global>{`
        #zm-3d-dashboard .z3d-box {
          background: #FFFDF9;
          border: 1px solid rgba(140, 106, 62, 0.35);
          border-radius: 10px;
          padding: 13px 12px;
        }
        #zm-3d-dashboard .z3d-row {
          display: grid;
          grid-template-columns: 38px 1fr 124px;
          gap: 9px;
          align-items: center;
          padding: 7px 0;
          border-bottom: 1px dashed rgba(140, 106, 62, 0.22);
        }
        #zm-3d-dashboard .z3d-row:last-child { border-bottom: none; }
        #zm-3d-dashboard .z3d-badge-el {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.94rem;
          font-weight: 800;
          border: 1.5px solid currentColor;
        }
        #zm-3d-dashboard .z3d-track {
          height: 9px;
          background: #EDE3D2;
          border-radius: 6px;
          overflow: hidden;
          position: relative;
        }
      `}</style>

      <div className="z3d-box">
        {/* 動態扶抑機制頭條 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          <div>
            <div style={{ fontSize: '0.74rem', color: '#6E6258', fontWeight: 700 }}>{labelPrefix}三維動態扶抑</div>
            <div style={{ fontSize: '1.02rem', fontWeight: 900, color: '#9A3426', marginTop: '2px' }}>{fuyi.fuyiMode}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.7rem', color: '#6E6258' }}>節氣氣候調候</div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#4A3528', marginTop: '2px' }}>{fuyi.climateLabel}</div>
          </div>
        </div>

        {/* 三維合參最終底氣比例條（已含原局＋歲運流月＋切身數字） */}
        <div style={{ background: '#F7F1E6', borderRadius: '9px', padding: '10px 11px', marginBottom: '11px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 800, color: '#241810', marginBottom: '5px' }}>
            <span>
              三維合數後底氣 {finalSame}%
              {diffFromDynamic !== 0 && (
                <span style={{ fontSize: '0.68rem', color: diffFromDynamic > 0 ? '#24613B' : '#9A3426', marginLeft: '4px' }}>
                  ({diffFromDynamic > 0 ? `+${diffFromDynamic}%` : `${diffFromDynamic}%`})
                </span>
              )}
            </span>
            <span>外在動能 {finalOther}%</span>
          </div>
          <div style={{ height: '11px', borderRadius: '7px', overflow: 'hidden', display: 'flex', background: '#E5D9C4' }}>
            <div style={{ width: `${finalSame}%`, background: 'linear-gradient(90deg, #9A3426 0%, #C86C4A 100%)' }} />
            <div style={{ width: `${finalOther}%`, background: 'linear-gradient(90deg, #3D6B99 0%, #244C73 100%)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '7px', fontSize: '0.75rem', fontWeight: 800 }}>
            <span style={{ color: '#24613B' }}>當期核心喜用：{fuyi.primaryNeedEl}</span>
            <span style={{ color: '#855E1E' }}>輔助調和：{fuyi.secondaryNeedEl}</span>
            <span style={{ color: '#9A3426' }}>偏重宜防：{fuyi.cautionEl}</span>
          </div>
        </div>

        {/* 五行三層對照精密數據（原局 → 歲運 → 合數字） */}
        <div style={{ fontSize: '0.74rem', color: '#6E6258', fontWeight: 700, display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
          <span>五行三維能量演變</span>
          <span>原局 → 歲運 → 合數字</span>
        </div>

        {ELEMENT_ORDER.map((el) => {
          const natal = Number(fuyi.natalPct?.[el]) || 0;
          const dyn = Number(fuyi.dynamicPct?.[el]) || 0;
          const post = Number(synergy.postNumberPct?.[el]) || dyn;
          const isNeed = el === fuyi.primaryNeedEl;
          const isWarn = el === fuyi.cautionEl;
          const col = ELEMENT_COLOR[el] || '#4A3528';

          return (
            <div key={el} className="z3d-row">
              <div className="z3d-badge-el" style={{ color: col, background: ELEMENT_BG[el] }}>
                {el}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#241810' }}>合數後 {post}%</span>
                  {isNeed && (
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '1px 6px', borderRadius: '6px', background: '#24613B', color: '#FCF9F3' }}>
                      核心喜用
                    </span>
                  )}
                  {isWarn && (
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, padding: '1px 6px', borderRadius: '6px', background: '#9A3426', color: '#FCF9F3' }}>
                      偏重宜防
                    </span>
                  )}
                </div>
                <div className="z3d-track">
                  <div style={{ width: `${Math.min(100, post * 2)}%`, height: '100%', background: col, borderRadius: '6px' }} />
                </div>
              </div>

              <div style={{ textAlign: 'right', fontSize: '0.73rem', fontWeight: 700, color: '#4A3528', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                {natal}% → {dyn}% → <strong style={{ color: col }}>{post}%</strong>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =====================================================================
// 四、1080×1920 動態萬年曆八字科學和數全維宣紙分享圖卡（只留官網）
// =====================================================================
export async function downloadPerpetualShareCard(systemData, report) {
  if (typeof document === 'undefined' || !systemData || !report) return false;
  const { bazi, natalFuyi, numberAnalysis, yearAnalysis } = systemData;
  const { year, yearObj, activeDayun, yearFuyi, yearSynergy, avgScore, months } = yearAnalysis;
  const baseNatal = natalFuyi || yearFuyi;

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const fontFam = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

  // 1. 宣紙漸層背景與雙層古銅金外框
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FCF8F0');
  bg.addColorStop(0.5, '#F5ECE0');
  bg.addColorStop(1, '#EFE2CE');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#9A7234';
  ctx.lineWidth = 4;
  drawRoundRect(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.35)';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, 64, 64, W - 128, H - 128, 20);
  ctx.stroke();

  drawBrandWatermark(ctx, W, H, fontFam, 0.055);

  // 2. 頂部朱紅圓印「品」與標題
  ctx.fillStyle = '#9A3426';
  ctx.beginPath();
  ctx.arc(W / 2, 126, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D1A954';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = '#FCF9F3';
  ctx.font = `800 36px ${fontFam}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('品', W / 2, 128);

  ctx.fillStyle = '#241810';
  ctx.font = `800 46px ${fontFam}`;
  ctx.fillText('紫墨河洛・動態萬年曆', W / 2, 200);
  ctx.fillStyle = '#855E1E';
  ctx.font = `700 24px ${fontFam}`;
  ctx.fillText('本命八字扶抑 ・ 科學和數 ・ 公開萬年曆全維解盤', W / 2, 244);

  // 3. 基本三維定位資訊卡
  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.48)';
  ctx.lineWidth = 2.5;
  drawRoundRect(ctx, 94, 274, W - 188, 114, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9A3426';
  ctx.font = `800 27px ${fontFam}`;
  ctx.fillText(
    `${numberAnalysis.typeMeta.label}：${numberAnalysis.cleanDigits} ｜ ${yearSynergy.replaceVerdict.badge}`,
    W / 2,
    312
  );
  ctx.fillStyle = '#4A3528';
  ctx.font = `600 23px ${fontFam}`;
  ctx.fillText(
    `本命日主：${bazi.dayMaster}${bazi.dayMasterEl} ｜ ${year} 歲次${yearObj.pillar}（${activeDayun.pillar}大運）｜ 本命評分 ${yearSynergy.score} 分`,
    W / 2,
    356
  );

  // 4. 科學和數・洛書九宮定位盤（3×3）
  ctx.fillStyle = '#241810';
  ctx.font = `800 26px ${fontFam}`;
  ctx.fillText('科學和數・洛書九宮定位盤', W / 2, 424);

  const gridX = 160;
  const gridY = 448;
  const gridW = W - 320;
  const gridPad = 12;
  const gridGap = 10;
  const cellW = (gridW - gridPad * 2 - gridGap * 2) / 3;
  const cellH = 122;
  const gridH = gridPad * 2 + cellH * 3 + gridGap * 2;

  ctx.fillStyle = '#E2D4B7';
  drawRoundRect(ctx, gridX, gridY, gridW, gridH, 18);
  ctx.fill();
  ctx.strokeStyle = '#9A7234';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  numberAnalysis.luoshuPalaces.forEach((p, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const x = gridX + gridPad + col * (cellW + gridGap);
    const y = gridY + gridPad + row * (cellH + gridGap);
    const isMain = p.isMainSumPalace;
    const isNeed = p.el === baseNatal.primaryNeedEl;
    const isWarn = p.el === baseNatal.cautionEl;

    ctx.fillStyle = isMain ? '#FFF5E0' : isNeed ? '#F0F7F2' : '#FFFDF9';
    ctx.strokeStyle = isMain ? '#9A3426' : isNeed ? '#24613B' : 'rgba(140,106,62,0.4)';
    ctx.lineWidth = isMain ? 3.5 : isNeed ? 2.2 : 1.5;
    drawRoundRect(ctx, x, y, cellW, cellH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6E6258';
    ctx.font = `700 18px ${fontFam}`;
    ctx.fillText(p.dir, x + 12, y + 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = ELEMENT_COLOR[p.el] || '#241810';
    ctx.font = `800 19px ${fontFam}`;
    ctx.fillText(`${p.gua}・${p.el}`, x + cellW - 12, y + 22);

    ctx.textAlign = 'center';
    ctx.fillStyle = isMain ? '#9A3426' : (ELEMENT_COLOR[p.el] || '#241810');
    ctx.font = `900 44px ${fontFam}`;
    ctx.fillText(String(p.num), x + cellW / 2, y + 60);

    let subBadge = p.count > 0 ? `原碼見 ${p.count} 次` : '原碼未見';
    let subColor = p.count > 0 ? '#4A3528' : '#8E8277';
    if (isMain) {
      subBadge = '★ 主合數落位';
      subColor = '#9A3426';
    } else if (isNeed) {
      subBadge = '本命喜用宮';
      subColor = '#24613B';
    } else if (isWarn) {
      subBadge = '偏重宜防';
      subColor = '#9A3426';
    }
    ctx.fillStyle = subColor;
    ctx.font = `800 19px ${fontFam}`;
    ctx.fillText(subBadge, x + cellW / 2, y + 101);
  });

  // 5. 年度萬年曆・十二流月氣場走勢定位盤
  const calTitleY = 898;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#241810';
  ctx.font = `800 26px ${fontFam}`;
  ctx.fillText(`${year} 年度公開萬年曆・十二流月氣場走勢（均分 ${avgScore} 分）`, W / 2, calTitleY);

  const chartX = 94;
  const chartY = 924;
  const chartW = W - 188;
  const chartH = 356;

  ctx.fillStyle = '#FFFDF9';
  ctx.strokeStyle = 'rgba(140, 106, 62, 0.45)';
  ctx.lineWidth = 2.2;
  drawRoundRect(ctx, chartX, chartY, chartW, chartH, 18);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(140, 106, 62, 0.22)';
  ctx.lineWidth = 1.2;
  [1030, 1110, 1190].forEach((ly) => {
    ctx.beginPath();
    ctx.moveTo(chartX + 28, ly);
    ctx.lineTo(chartX + chartW - 28, ly);
    ctx.stroke();
  });

  const colW = (chartW - 44) / 12;
  const baseLineY = chartY + 266;
  months.forEach((m, idx) => {
    const cx = chartX + 22 + colW * idx + colW / 2;
    const hPx = Math.max(36, Math.round(((m.overallScore - 50) / 48) * 195));
    const barColor = m.overallScore >= 85 ? '#24613B' : m.overallScore >= 78 ? '#9A7234' : m.overallScore >= 70 ? '#8A735B' : '#9A3426';

    ctx.fillStyle = barColor;
    drawRoundRect(ctx, cx - 19, baseLineY - hPx, 38, hPx, 8);
    ctx.fill();

    ctx.fillStyle = barColor;
    ctx.font = `800 20px ${fontFam}`;
    ctx.fillText(String(m.overallScore), cx, baseLineY - hPx - 16);

    ctx.fillStyle = '#241810';
    ctx.font = `800 20px ${fontFam}`;
    ctx.fillText(m.monthLabel.replace('月', ''), cx, baseLineY + 26);

    ctx.fillStyle = '#855E1E';
    ctx.font = `700 17px ${fontFam}`;
    ctx.fillText(m.pillar, cx, baseLineY + 54);
  });

  // 6. 底部深褐金邊核心指引框
  const boxX = 94;
  const boxY = 1312;
  const boxW = W - 188;
  const boxH = 392;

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
  ctx.fillText('紫墨三維合參核心指引', W / 2, boxY + 46);

  ctx.fillStyle = '#FCE6A6';
  ctx.font = `900 48px ${fontFam}`;
  ctx.fillText(report.masterDirection, W / 2, boxY + 106);

  ctx.fillStyle = '#F2DFB8';
  ctx.font = `700 26px ${fontFam}`;
  ctx.fillText(
    `${yearSynergy.replaceVerdict.badge} ｜ 喜【${yearSynergy.bridgeEl}】通關 ｜ ${yearSynergy.colorInfo.name}`,
    W / 2,
    boxY + 162
  );

  ctx.strokeStyle = 'rgba(218, 179, 102, 0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(boxX + 64, boxY + 196);
  ctx.lineTo(boxX + boxW - 64, boxY + 196);
  ctx.stroke();

  ctx.fillStyle = '#FFFDF9';
  ctx.font = `700 33px ${fontFam}`;
  let lines = wrapCanvasText(ctx, report.shareTakeaway, boxW - 92, 3);
  let lineH = 49;
  if (lines.length >= 3) {
    ctx.font = `700 30px ${fontFam}`;
    lines = wrapCanvasText(ctx, report.shareTakeaway, boxW - 88, 3);
    lineH = 44;
  }
  const textTop = boxY + 212;
  const textAreaH = boxH - 226;
  const blockH = (lines.length - 1) * lineH;
  const startY = textTop + (textAreaH - blockH) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, startY + idx * lineH);
  });

  // 7. 底部正式官網落款（只留官網，無電話與 LINE）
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

  drawBrandWatermark(ctx, W, H, fontFam, 0.03);

  const link = document.createElement('a');
  link.download = `品心美學-動態萬年曆合數解盤-${year}-${numberAnalysis.cleanDigits}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
