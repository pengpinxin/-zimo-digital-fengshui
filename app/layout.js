export default function RootLayout({ children }) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#F5EFE6" />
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
                gap: 6px !important;
              }
              header > div:first-child,
              header > a:first-child {
                min-width: 0 !important;
                overflow: hidden !important;
              }
              .banner-title {
                font-size: clamp(1.12rem, 5.4vw, 1.42rem) !important;
                letter-spacing: clamp(1.5px, 0.65vw, 3.2px) !important;
              }
              .banner-sub {
                font-size: clamp(0.76rem, 3.3vw, 0.92rem) !important;
                letter-spacing: clamp(1px, 0.45vw, 2.2px) !important;
              }
              .cb-solar-big {
                font-size: clamp(0.95rem, 4.4vw, 1.15rem) !important;
              }
              .art-tab {
                font-size: clamp(0.66rem, 2.8vw, 0.8rem) !important;
              }
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function lockViewportWidth() {
                  try {
                    if (window.__pxViewportLocked) return;
                    var w = window.innerWidth || document.documentElement.clientWidth || 0;
                    if (w > 0 && w < 385) {
                      var target = 390;
                      var scale = (w / target).toFixed(4);
                      var meta = document.querySelector('meta[name="viewport"]');
                      if (meta) {
                        meta.setAttribute(
                          'content',
                          'width=' + target + ', initial-scale=' + scale + ', minimum-scale=' + scale + ', maximum-scale=' + scale + ', user-scalable=no'
                        );
                        window.__pxViewportLocked = true;
                      }
                    }
                  } catch (e) {}
                }

                function normalizeRootFont() {
                  try {
                    var html = document.documentElement;
                    html.style.fontSize = '16px';
                    if (!document.body) return;
                    var probe = document.createElement('div');
                    probe.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;font-size:100px;line-height:1;font-family:sans-serif;padding:0;margin:0;border:0;white-space:nowrap;';
                    probe.textContent = 'A';
                    document.body.appendChild(probe);
                    var comp = parseFloat(window.getComputedStyle(probe).fontSize) || 100;
                    var boxH = probe.getBoundingClientRect().height || 100;
                    document.body.removeChild(probe);

                    var actual = Math.max(comp, boxH);
                    if (actual > 106) {
                      var adjusted = Math.max(10, (16 * 100) / actual);
                      html.style.fontSize = adjusted.toFixed(2) + 'px';
                    }
                  } catch (e) {}
                }

                function runAll() {
                  lockViewportWidth();
                  normalizeRootFont();
                }

                function lockWeChatFont() {
                  try {
                    if (typeof window.WeixinJSBridge === 'object' && typeof window.WeixinJSBridge.invoke === 'function') {
                      window.WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 });
                      window.WeixinJSBridge.on('menu:setfont', function() {
                        window.WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 });
                        setTimeout(runAll, 150);
                      });
                      setTimeout(runAll, 180);
                    }
                  } catch (e) {}
                }

                if (typeof window.WeixinJSBridge === 'object' && typeof window.WeixinJSBridge.invoke === 'function') {
                  lockWeChatFont();
                } else {
                  document.addEventListener('WeixinJSBridgeReady', lockWeChatFont, false);
                }

                runAll();
                document.addEventListener('DOMContentLoaded', runAll);
                window.addEventListener('load', runAll);
                window.addEventListener('pageshow', runAll);
                setTimeout(runAll, 350);
                setTimeout(runAll, 900);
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
