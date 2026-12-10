import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CalmWeb",
  description: "Plain-language letter helper that runs locally on your device.",
};

const PRE_PAINT_SCRIPT = `(function(){var t=null,s=null,m=null,l=null;try{t=localStorage.getItem('calmweb_theme');s=localStorage.getItem('calmweb_scale');m=localStorage.getItem('calmweb_motion');l=localStorage.getItem('calmweb_lang');}catch(e){}try{if(t==='warm-paper'||t==='sage-mist'||t==='calm-slate'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.setAttribute('data-theme','calm-slate');}if(s==='100'||s==='112'||s==='125'||s==='150'){document.documentElement.setAttribute('data-scale',s);}if(m==='gentle'||m==='reduced'){document.documentElement.setAttribute('data-motion',m);}else if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.setAttribute('data-motion','reduced');}if(!l&&navigator&&navigator.language){var n=navigator.language.toLowerCase();l=n.indexOf('zh')===0?'zh-Hant':n.indexOf('ar')===0?'ar':n.indexOf('en')===0?'en':'nl';}if(l==='nl'||l==='en'||l==='zh-Hant'||l==='ar'){document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nl" dir="ltr" data-theme="warm-paper" data-scale="100" data-motion="gentle" suppressHydrationWarning>
      <head>
        <link rel="agent-manifest" href="/agent-manifest.json" type="application/json" />
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
