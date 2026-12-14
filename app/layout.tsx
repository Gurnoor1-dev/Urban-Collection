import type { Metadata } from 'next';
import { DM_Sans, Manrope } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/cart-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Providers } from '@/components/providers';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Urban Collection — Everyday, Elevated', template: '%s · Urban Collection' },
  description: 'Thoughtful everyday streetwear, cut from honest fabric and made for the long way around. Shop new arrivals, seasonal edits and wardrobe staples.',
  metadataBase: new URL('https://urban-collection.example'),
  openGraph: { title: 'Urban Collection — Everyday, Elevated', description: 'Thoughtful everyday streetwear, made for the long way around.', siteName: 'Urban Collection', type: 'website' },
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${manrope.variable}`}>
      <body>
        <Providers>
          <CartProvider>
            <a className="skip-link" href="#main">Skip to content</a>
            <div className="announcement">Free shipping on orders above ₹2,499 · Cash on Delivery available · Easy 7-day returns</div>
            <SiteHeader />
            <div id="main">{children}</div>
            <SiteFooter />
          </CartProvider>
        </Providers>
      </body>
    </html>
  );
}
