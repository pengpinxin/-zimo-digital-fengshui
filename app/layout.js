export default function RootLayout({ children }) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#F5EFE6" />
        <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg?v=2" />
        <title>品心美學 ｜ 彭品心老師官方網站</title>
        <style
          dangerouslySetInnerHTML={{
            __html: `
              html {
                font-size: 16px;
                -webkit-text-size-adjust: 100% !important;
                text-size-adjust: 100% !important;
              }
              body {
                -webkit-text-size-adjust: 100% !important;
                text-size-adjust: 100% !important;
              }
              header {
                padding: 10px 10px !important;
                gap: 6px !important;
              }
              header > div:first-child,
              header > a:first-child {
                min-width: 0 !important;
                gap: 7px !important;
              }
              header > div:first-child > div:first-child,
              header > a:first-child > div:first-child {
                width: 38px !important;
                height: 38px !important;
                background: url('/favicon.svg?v=2') center/contain no-repeat !important;
                border: none !important;
                box-shadow: none !important;
                color: transparent !important;
                font-size: 0 !important;
                overflow: hidden !important;
              }
              header .btn {
                padding: 5px 8px !important;
              }
              .banner-title {
                font-size: 1.44rem !important;
                letter-spacing: 0.22rem !important;
              }
              .banner-sub {
                font-size: 0.93rem !important;
                letter-spacing: 0.155rem !important;
              }
              #intro .notice-box p,
              .section-lead,
              .section-lead-center {
                text-align: justify !important;
                text-justify: inter-ideograph !important;
                text-align-last: left !important;
                text-wrap: wrap !important;
                white-space: normal !important;
              }
              .ref-chart-title {
                font-size: 0.88rem !important;
              }
              .ref-chart-desc {
                font-size: 0.69rem !important;
                letter-spacing: 0 !important;
                text-wrap: nowrap !important;
                white-space: nowrap !important;
              }
              .cb-solar-big {
                font-size: 1.12rem !important;
              }
              .book-title {
                font-size: 0.98rem !important;
                letter-spacing: 0.04rem !important;
                white-space: nowrap !important;
              }
              .art-guide-toggle {
                padding: 10px 11px !important;
                gap: 6px !important;
                font-size: 0.78rem !important;
                letter-spacing: 0 !important;
              }
              .art-guide-toggle > span:first-child {
                white-space: nowrap !important;
              }
              .s-card h4 {
                font-size: 0.88rem !important;
              }
              #services .s-card p {
                font-size: 0.73rem !important;
                letter-spacing: 0 !important;
                white-space: nowrap !important;
              }
              .pm-buy-note {
                font-size: 0.64rem !important;
                white-space: nowrap !important;
              }
              .art-tab {
                font-size: clamp(0.66rem, 2.75vw, 0.8rem) !important;
              }
              .art-spec-hint {
                display: none !important;
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function measureTenCJK(sizeCss) {
                  var s = document.createElement('span');
                  s.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;font-size:' + sizeCss + ';letter-spacing:0;line-height:1;font-weight:400;white-space:nowrap;padding:0;margin:0;border:0;';
                  s.textContent = '品品品品品品品品品品';
                  document.body.appendChild(s);
                  var w = s.getBoundingClientRect().width || 160;
                  document.body.removeChild(s);
                  return w;
                }

                function normalizeRootFont() {
                  try {
                    if (!document.body) return;
                    var html = document.documentElement;
                    var vw = window.innerWidth || html.clientWidth || 412;
                    var isWeChat = /MicroMessenger/i.test(navigator.userAgent || '');
                    var baseInner = isWeChat ? 372 : 344;
                    var curInner = Math.max(240, vw - 58);
                    var widthFactor = (vw > 0 && curInner < baseInner) ? Math.max(0.72, curInner / baseInner) : 1;
                    var desiredRem = 16 * widthFactor;
                    var desiredTenW = desiredRem * 10;

                    var wPx = measureTenCJK('16px');
                    var zoomFactor = wPx > 164 ? (wPx / 160) : 1;

                    var target = Math.max(9.5, desiredRem / zoomFactor);
                    html.style.fontSize = target.toFixed(2) + 'px';

                    var wRem = measureTenCJK('1rem');
                    if (wRem > desiredTenW + 3) {
                      var target2 = Math.max(9.5, (target * desiredTenW) / wRem);
                      html.style.fontSize = target2.toFixed(2) + 'px';
                    }
                  } catch (e) {}
                }

                function lockWeChatFont() {
                  try {
                    if (typeof window.WeixinJSBridge === 'object' && typeof window.WeixinJSBridge.invoke === 'function') {
                      window.WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 });
                      window.WeixinJSBridge.on('menu:setfont', function() {
                        window.WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 });
                        setTimeout(normalizeRootFont, 150);
                      });
                      setTimeout(normalizeRootFont, 180);
                    }
                  } catch (e) {}
                }

                if (typeof window.WeixinJSBridge === 'object' && typeof window.WeixinJSBridge.invoke === 'function') {
                  lockWeChatFont();
                } else {
                  document.addEventListener('WeixinJSBridgeReady', lockWeChatFont, false);
                }

                document.addEventListener('DOMContentLoaded', normalizeRootFont);
                window.addEventListener('load', normalizeRootFont);
                window.addEventListener('pageshow', normalizeRootFont);
                window.addEventListener('resize', normalizeRootFont);
                setTimeout(normalizeRootFont, 250);
                setTimeout(normalizeRootFont, 750);
              })();
            `,
          }}
        />
      </head>
      <body style={{ margin: 0, backgroundColor: '#F5EFE6', color: '#1A1816' }}>
        {children}
      </body>
    </html>
  );
}
