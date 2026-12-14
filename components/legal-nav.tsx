'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/faq', label: 'FAQ' },
  { href: '/shipping-policy', label: 'Shipping & delivery' },
  { href: '/returns-policy', label: 'Returns & refunds' },
  { href: '/privacy-policy', label: 'Privacy policy' },
  { href: '/terms', label: 'Terms & conditions' },
];

export function LegalNav() {
  const pathname = usePathname();
  return (
    <nav className="legal-nav">
      {LINKS.map((l) => <Link key={l.href} href={l.href} style={pathname === l.href ? { background: 'var(--paper-deep)', color: 'var(--ink)' } : undefined}>{l.label}</Link>)}
    </nav>
  );
}
