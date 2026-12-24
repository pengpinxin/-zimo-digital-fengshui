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
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                function normalizeRootFont() {
                  try {
                    var html = document.documentElement;
                    html.style.fontSize = '16px';
                    var computed = parseFloat(window.getComputedStyle(html).fontSize);
                    if (computed && computed > 16.2) {
                      html.style.fontSize = ((16 * 16) / computed).toFixed(2) + 'px';
                    }
                  } catch (e) {}
                }

                function lockWeChatFont() {
                  try {
                    if (typeof window.WeixinJSBridge === 'object' && typeof window.WeixinJSBridge.invoke === 'function') {
                      window.WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 });
                      window.WeixinJSBridge.on('menu:setfont', function() {
                        window.WeixinJSBridge.invoke('setFontSizeCallback', { fontSize: 0 });
                        setTimeout(normalizeRootFont, 120);
                      });
                      setTimeout(normalizeRootFont, 150);
                    }
                  } catch (e) {}
                }

                if (typeof window.WeixinJSBridge === 'object' && typeof window.WeixinJSBridge.invoke === 'function') {
                  lockWeChatFont();
                } else {
                  document.addEventListener('WeixinJSBridgeReady', lockWeChatFont, false);
                }

                normalizeRootFont();
                document.addEventListener('DOMContentLoaded', normalizeRootFont);
                window.addEventListener('pageshow', normalizeRootFont);
                setTimeout(normalizeRootFont, 300);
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
