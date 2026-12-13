import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/cart-provider';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Providers } from '@/components/providers';

export const metadata: Metadata = { title: 'Urban Collection — Everyday, Elevated', description: 'Thoughtful everyday streetwear, made for the long way around.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers><CartProvider><div className="announcement">Free shipping on orders above ₹2,499 · Made for everyday movement</div><SiteHeader />{children}<SiteFooter /></CartProvider></Providers></body></html>;
}
