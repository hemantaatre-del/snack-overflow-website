import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { CartProvider } from '@/lib/cart';
import { getSettings } from '@/lib/settings';
import { SITE } from '@/lib/format';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppFab from '@/components/WhatsAppFab';


export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Snack Overflow | Healthy chips, banana wafers & khakhra from Nashik', template: '%s | Snack Overflow' },
  description: 'Freshly packed healthy chips, banana wafers, khakhra and roasted chana from Nashik. Order on WhatsApp.',
  openGraph: { siteName: 'Snack Overflow', type: 'website', locale: 'en_IN' },
};
export const viewport: Viewport = { themeColor: '#FFF7E6', width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const ga = process.env.NEXT_PUBLIC_GA_ID, px = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito+Sans:wght@400;600;700;800&display=swap" />
      </head>
      <body>
        <CartProvider>
          {s.announcement && <div className="bg-leaf px-4 py-2 text-center text-sm font-semibold text-white">{s.announcement}</div>}
          <Header whatsapp={s.whatsapp} />
          <main id="main">{children}</main>
          <Footer s={s} />
          <WhatsAppFab number={s.whatsapp} />
        </CartProvider>
        {ga && (<>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>)}
        {px && <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${px}');fbq('track','PageView');`}</Script>}
      </body>
    </html>
  );
}
